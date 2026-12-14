/* ====== Haftalik menyu ====== */
(function(){'use strict';
const {S,$,esc,pad,ds,today,pd,addD,dayDiff,num,som,pnum,uid,OYLAR,HK,HKs,cap,fdate,fshort,toast,modal,confirmBox,promptBox,copy}=FI;
const K='menyu';

/* ---------- ovqat vaqtlari, toifalar, guruhlar ---------- */
const SLOTS=[['n','Nonushta'],['t','Tushlik'],['k','Kechki ovqat'],['y','Yengil tamaddi']];
const slotT=s=>(SLOTS.find(x=>x[0]==s)||['',''])[1];
const CATS=[['nonushta','Nonushta'],['asosiy','Asosiy taom'],['shorva','Suyuq ovqat'],['xamir','Xamirli taom'],['salat','Salat'],['tamaddi','Tamaddi']];
const catT=c=>(CATS.find(x=>x[0]==c)||['','Boshqa'])[1];
const GRPS=[['g','Go‘sht va baliq'],['v','Sabzavot va ko‘kat'],['m','Meva va yong‘oq'],['d','Don, yorma va un'],['s','Sut mahsulotlari va tuxum'],['o','Yog‘ va souslar'],['n','Non va pishiriq'],['z','Ziravor, shakar va boshqa']];
const grpT=g=>(GRPS.find(x=>x[0]==g)||GRPS[7])[1];
const UNITS=['kg','g','l','ml','dona','bog‘','paket'];

/* ---------- tayyor taomlar (4 kishi uchun, taxminiy) ---------- */
/* [id, nomi, vaqtlar, go‘shtli(1/0), toifa, “nomi=miqdor birlik guruh;…”] */
const RAW=[
['tuxum','Tuxum-qovurma (pomidor bilan)','n',0,'nonushta','Tuxum=8 dona s;Pomidor=0.3 kg v;Piyoz=0.1 kg v;O‘simlik yog‘i=30 ml o;Non=1 dona n'],
['omlet','Omlet ko‘kat bilan','n',0,'nonushta','Tuxum=8 dona s;Sut=0.2 l s;Sariyog‘=20 g s;Ko‘kat=1 bog‘ v;Non=1 dona n'],
['manniy','Manniy bo‘tqa','n',0,'nonushta','Manka yormasi=0.15 kg d;Sut=1 l s;Shakar=40 g z;Sariyog‘=30 g s'],
['suli','Suli bo‘tqasi olma bilan','n',0,'nonushta','Suli yormasi=0.25 kg d;Sut=0.8 l s;Olma=0.3 kg m;Asal=40 g z'],
['shirguruch','Shirguruch','n',0,'nonushta','Guruch=0.3 kg d;Sut=1 l s;Sariyog‘=40 g s;Shakar=30 g z'],
['quymoq','Quymoq qaymoq bilan','ny',0,'nonushta','Un=0.3 kg d;Tuxum=3 dona s;Sut=0.5 l s;Shakar=30 g z;O‘simlik yog‘i=50 ml o;Qaymoq=0.2 kg s'],
['sirniki','Sirniki (tvorogli quymoq)','n',0,'nonushta','Tvorog=0.5 kg s;Tuxum=2 dona s;Un=0.1 kg d;Shakar=50 g z;O‘simlik yog‘i=50 ml o;Qaymoq=0.2 kg s'],
['qaymoq','Qaymoq, asal va issiq non','n',0,'nonushta','Non=2 dona n;Qaymoq=0.3 kg s;Asal=0.1 kg z;Choy=15 g z'],
['buterbrod','Pishloqli buterbrod','ny',0,'nonushta','Non=1 dona n;Pishloq=0.2 kg s;Sariyog‘=50 g s;Bodring=0.2 kg v;Pomidor=0.2 kg v'],
['sendvich','Kolbasali sendvich','ny',1,'nonushta','Non=1 dona n;Kolbasa=0.25 kg g;Pishloq=0.15 kg s;Pomidor=0.2 kg v'],
['tvorog','Tvorog murabbo bilan','ny',0,'nonushta','Tvorog=0.5 kg s;Qaymoq=0.2 kg s;Murabbo=0.1 kg z'],
['osh','Osh (palov)','tk',1,'asosiy','Guruch=0.6 kg d;Mol go‘shti=0.5 kg g;Sabzi=0.6 kg v;Piyoz=0.2 kg v;O‘simlik yog‘i=150 ml o;No‘xat=0.1 kg d;Sarimsoq=2 dona v;Zira=5 g z'],
['lagmon','Lag‘mon','tk',1,'xamir','Un=0.5 kg d;Mol go‘shti=0.4 kg g;Bulg‘or qalampiri=2 dona v;Pomidor=0.3 kg v;Piyoz=0.15 kg v;Turp=0.2 kg v;Sarimsoq=1 dona v;O‘simlik yog‘i=80 ml o'],
['qlagmon','Qovurma lag‘mon','tk',1,'xamir','Un=0.5 kg d;Mol go‘shti=0.4 kg g;Bulg‘or qalampiri=2 dona v;Pomidor=0.3 kg v;Piyoz=0.15 kg v;Karam=0.2 kg v;Tuxum=2 dona s;O‘simlik yog‘i=100 ml o'],
['shorva','Sho‘rva','tk',1,'shorva','Qo‘y go‘shti=0.6 kg g;Kartoshka=0.6 kg v;Sabzi=0.3 kg v;Piyoz=0.15 kg v;Pomidor=0.2 kg v;Bulg‘or qalampiri=1 dona v;Ko‘kat=1 bog‘ v'],
['mastava','Mastava','tk',1,'shorva','Mol go‘shti=0.3 kg g;Guruch=0.2 kg d;Kartoshka=0.3 kg v;Sabzi=0.2 kg v;Piyoz=0.1 kg v;Pomidor=0.2 kg v;Qatiq=0.2 l s;Ko‘kat=1 bog‘ v'],
['manti','Manti','tk',1,'xamir','Un=0.6 kg d;Qiyma=0.6 kg g;Piyoz=0.6 kg v;Dumba=0.1 kg g;Qatiq=0.2 l s;Zira=3 g z'],
['chuchvara','Chuchvara','tk',1,'xamir','Un=0.5 kg d;Qiyma=0.4 kg g;Piyoz=0.2 kg v;Tuxum=1 dona s;Qatiq=0.3 l s;Ko‘kat=1 bog‘ v'],
['dimlama','Dimlama','tk',1,'asosiy','Mol go‘shti=0.6 kg g;Kartoshka=0.6 kg v;Karam=0.5 kg v;Sabzi=0.3 kg v;Piyoz=0.2 kg v;Bulg‘or qalampiri=2 dona v;Pomidor=0.3 kg v;Baqlajon=0.3 kg v'],
['norin','Norin','tk',1,'xamir','Mol go‘shti=0.6 kg g;Un=0.5 kg d;Piyoz=0.2 kg v;Tuxum=1 dona s;Qora murch=3 g z'],
['somsa','Tandir somsa','ty',1,'xamir','Un=0.6 kg d;Qo‘y go‘shti=0.5 kg g;Piyoz=0.4 kg v;Dumba=0.1 kg g;Tuxum=1 dona s;Sariyog‘=0.1 kg s;Kunjut=10 g z'],
['moshxorda','Moshxo‘rda','tk',1,'shorva','Mosh=0.25 kg d;Guruch=0.15 kg d;Mol go‘shti=0.3 kg g;Kartoshka=0.3 kg v;Sabzi=0.2 kg v;Piyoz=0.1 kg v;Qatiq=0.2 l s'],
['moshkichiri','Moshkichiri','tk',0,'asosiy','Mosh=0.25 kg d;Guruch=0.35 kg d;Piyoz=0.15 kg v;O‘simlik yog‘i=80 ml o;Qatiq=0.3 l s'],
['kqovurma','Kartoshka qovurma go‘sht bilan','tk',1,'asosiy','Mol go‘shti=0.5 kg g;Kartoshka=0.9 kg v;Piyoz=0.2 kg v;O‘simlik yog‘i=100 ml o;Ko‘kat=1 bog‘ v'],
['tshorva','Tovuq sho‘rva','tk',1,'shorva','Tovuq=1 kg g;Kartoshka=0.5 kg v;Sabzi=0.2 kg v;Piyoz=0.1 kg v;Vermishel=0.1 kg d;Ko‘kat=1 bog‘ v'],
['tovuq','Pechda pishgan tovuq','k',1,'asosiy','Tovuq=1.4 kg g;Kartoshka=0.8 kg v;Sarimsoq=1 dona v;Smetana=0.15 kg s;O‘simlik yog‘i=40 ml o'],
['grechka','Grechka go‘sht bilan','tk',1,'asosiy','Grechka=0.4 kg d;Mol go‘shti=0.4 kg g;Piyoz=0.15 kg v;Sabzi=0.15 kg v;O‘simlik yog‘i=50 ml o'],
['makaron','Makaron va kotlet','tk',1,'asosiy','Makaron=0.5 kg d;Qiyma=0.5 kg g;Piyoz=0.15 kg v;Tuxum=1 dona s;Non=0.5 dona n;O‘simlik yog‘i=60 ml o'],
['pyure','Kartoshka pyure va kotlet','tk',1,'asosiy','Kartoshka=1 kg v;Qiyma=0.6 kg g;Sut=0.2 l s;Sariyog‘=50 g s;Piyoz=0.1 kg v;Tuxum=1 dona s'],
['baliq','Qovurilgan baliq','tk',1,'asosiy','Baliq=1 kg g;Un=0.1 kg d;O‘simlik yog‘i=100 ml o;Limon=1 dona m;Kartoshka=0.6 kg v'],
['dolma','Karam do‘lma','tk',1,'asosiy','Karam=1.2 kg v;Qiyma=0.5 kg g;Guruch=0.15 kg d;Piyoz=0.15 kg v;Pomidor=0.3 kg v;Qatiq=0.2 l s'],
['barak','Barak (tuxumli chuchvara)','tk',0,'xamir','Un=0.5 kg d;Tuxum=8 dona s;Piyoz=0.1 kg v;Sariyog‘=60 g s;Qatiq=0.3 l s'],
['koksomsa','Ko‘k somsa','ty',0,'xamir','Un=0.5 kg d;Ko‘kat=5 bog‘ v;Piyoz=0.2 kg v;Sariyog‘=80 g s;O‘simlik yog‘i=40 ml o'],
['sshorva','Sabzavotli sho‘rva','tk',0,'shorva','Kartoshka=0.5 kg v;Sabzi=0.2 kg v;Karam=0.3 kg v;Piyoz=0.1 kg v;Pomidor=0.2 kg v;Bulg‘or qalampiri=1 dona v;Ko‘kat=1 bog‘ v;O‘simlik yog‘i=40 ml o'],
['xonim','Qovoqli xonim','tk',0,'xamir','Un=0.5 kg d;Qovoq=0.8 kg v;Piyoz=0.3 kg v;O‘simlik yog‘i=80 ml o;Qatiq=0.3 l s'],
['kmanti','Kartoshkali manti','tk',0,'xamir','Un=0.6 kg d;Kartoshka=0.7 kg v;Piyoz=0.4 kg v;Sariyog‘=60 g s;Qatiq=0.2 l s'],
['achchiq','Achchiq-chuchuk','tky',0,'salat','Pomidor=0.5 kg v;Piyoz=0.15 kg v;Rayhon=1 bog‘ v'],
['vinegret','Vinegret','tky',0,'salat','Lavlagi=0.4 kg v;Kartoshka=0.3 kg v;Sabzi=0.2 kg v;Tuzlangan bodring=0.2 kg v;O‘simlik yog‘i=40 ml o'],
['olivye','Olivye','tky',1,'salat','Kartoshka=0.4 kg v;Sabzi=0.15 kg v;Tuxum=4 dona s;Kolbasa=0.3 kg g;Tuzlangan bodring=0.2 kg v;Mayonez=0.2 kg o'],
['bodring','Bodring-pomidor salati','tky',0,'salat','Bodring=0.4 kg v;Pomidor=0.4 kg v;Ko‘kat=1 bog‘ v;Smetana=0.1 kg s'],
['toshkent','Toshkent salati','tky',1,'salat','Turp=0.5 kg v;Mol go‘shti=0.3 kg g;Tuxum=2 dona s;Piyoz=0.1 kg v;Mayonez=0.15 kg o'],
['karam','Karam salati','tky',0,'salat','Karam=0.5 kg v;Sabzi=0.2 kg v;O‘simlik yog‘i=30 ml o;Ko‘kat=1 bog‘ v'],
['meva','Meva tarelkasi','y',0,'tamaddi','Olma=0.5 kg m;Banan=0.5 kg m;Uzum=0.4 kg m'],
['qatiq','Qatiq va yong‘oq','y',0,'tamaddi','Qatiq=0.6 l s;Yong‘oq=80 g m'],
['pishiriq','Choy va pishiriq','y',0,'tamaddi','Pechenye=0.3 kg n;Choy=15 g z;Shakar=40 g z'],
['quruqmeva','Yong‘oq va quruq mevalar','y',0,'tamaddi','Yong‘oq=0.12 kg m;Mayiz=0.12 kg m;O‘rik qoqi=0.12 kg m'],
['yogurt','Yogurt va banan','y',0,'tamaddi','Yogurt=0.5 kg s;Banan=0.4 kg m']];
const parseIngStr=s=>s.split(';').map(x=>{const[n,r]=x.split('=');const[q,u,g]=r.split(' ');return{name:n,qty:+q,unit:u,grp:g}});
const BUILTIN=RAW.map(([id,name,sl,meat,cat,ing])=>({id,name,slots:sl.split(''),meat:!!meat,cat,ing:parseIngStr(ing),b:true}));
/* ma’lum masalliqlar → guruh (o‘z taomlaringiz uchun avtomatik aniqlash) */
const KNOWN={};BUILTIN.forEach(d=>d.ing.forEach(i=>{KNOWN[i.name.toLowerCase()]=i.grp}));
Object.assign(KNOWN,{'qo‘y go‘shti':'g','qazi':'g','kurka':'g','jigar':'g','sosiska':'g','tuz':'z','qora murch':'z','qalampir':'z','limon':'m','nok':'m','apelsin':'m','mandarin':'m','anor':'m','xurmo':'m','sabzavot':'v','loviya':'d','yasmiq':'d','bug‘doy':'d','non':'n','lavash':'n','sut':'s','kefir':'s','suzma':'s','brinza':'s','sariyog‘':'s','ketchup':'o','tomat pastasi':'o','sirka':'z','asal':'z','shakar':'z','choy':'z','kofe':'z','kakao':'z'});
function guessGrp(name){const n=String(name).toLowerCase().trim();if(KNOWN[n])return KNOWN[n];
 if(/go‘sht|qiyma|tovuq|baliq|kolbasa|dumba|qazi|jigar/.test(n))return'g';if(/sut|qatiq|qaymoq|tvorog|pishloq|tuxum|smetana|yogurt|kefir|suzma|sariyog‘/.test(n))return's';
 if(/guruch|un$|^un\b|yorma|makaron|vermishel|mosh|no‘xat|grechka|loviya|yasmiq/.test(n))return'd';if(/yog‘|mayonez|ketchup|sous/.test(n))return'o';
 if(/olma|banan|uzum|meva|yong‘oq|mayiz|qoqi|anor|limon|nok|o‘rik|shaftoli|qovun|tarvuz/.test(n))return'm';if(/non|pechenye|pishiriq|lavash|tort/.test(n))return'n';
 if(/kartoshka|sabzi|piyoz|pomidor|bodring|karam|qalampir|sarimsoq|ko‘kat|rayhon|turp|lavlagi|qovoq|baqlajon|kashnich|ukrop|shivit|jambil/.test(n))return'v';return'z'}

/* ---------- taxminiy narxlar (so‘m, asosiy birlik uchun) ---------- */
const PRICES={'mol go‘shti|kg':115000,'qo‘y go‘shti|kg':125000,'qiyma|kg':105000,'tovuq|kg':38000,'baliq|kg':45000,'kolbasa|kg':80000,'dumba|kg':60000,
 'guruch|kg':22000,'un|kg':7500,'makaron|kg':14000,'grechka|kg':22000,'mosh|kg':18000,'no‘xat|kg':20000,'suli yormasi|kg':18000,'manka yormasi|kg':12000,'vermishel|kg':13000,
 'kartoshka|kg':6000,'sabzi|kg':5000,'piyoz|kg':4500,'pomidor|kg':15000,'bodring|kg':12000,'tuzlangan bodring|kg':25000,'karam|kg':4000,'bulg‘or qalampiri|dona':2500,'sarimsoq|dona':3000,'ko‘kat|bog‘':3000,'rayhon|bog‘':3000,'lavlagi|kg':5000,'turp|kg':5000,'qovoq|kg':4000,'baqlajon|kg':10000,
 'olma|kg':15000,'banan|kg':25000,'uzum|kg':20000,'limon|dona':4000,'mayiz|kg':60000,'yong‘oq|kg':90000,'o‘rik qoqi|kg':70000,
 'sut|l':12000,'qatiq|l':12000,'qaymoq|kg':40000,'tvorog|kg':45000,'sariyog‘|kg':110000,'pishloq|kg':90000,'tuxum|dona':1600,'smetana|kg':30000,'yogurt|kg':28000,
 'o‘simlik yog‘i|l':22000,'mayonez|kg':30000,'shakar|kg':12000,'asal|kg':80000,'zira|kg':150000,'qora murch|kg':120000,'kunjut|kg':45000,'choy|kg':80000,'murabbo|kg':40000,'non|dona':4000,'pechenye|kg':35000};

/* ---------- sof funksiyalar ---------- */
const FAM={kg:['kg',1],g:['kg',.001],l:['l',1],ml:['l',.001]};
const normU=u=>{u=String(u||'').toLowerCase().trim().replace(/[’']/g,'‘');if(u=='gr'||u=='gramm')return'g';if(u=='litr')return'l';if(u=='ta'||u=='dona'||u=='shtuk')return'dona';if(u=='bog'||u=='bog‘lam'||u=='bog‘')return'bog‘';return u};
const keyOf=(name,bu)=>String(name).toLowerCase().trim().replace(/\s+/g,' ')+'|'+bu;
/* bitta masalliqni asosiy birlikka o‘tkazish */
function toBase(qty,unit){const u=normU(unit);const f=FAM[u];return f?{q:qty*f[1],u:f[0]}:{q:qty,u}}
/* yig‘ish: [{name,qty,unit,grp}] → birliklar birlashtirilgan ro‘yxat */
function aggregate(items){const m=new Map();items.forEach(it=>{if(!it||!it.name||!(+it.qty>0))return;const b=toBase(+it.qty,it.unit);const k=keyOf(it.name,b.u);const x=m.get(k);
 if(x){x.q+=b.q;x.n++;if(it.from&&!x.from.includes(it.from))x.from.push(it.from)}else m.set(k,{key:k,name:it.name,grp:it.grp||guessGrp(it.name),u:b.u,q:b.q,n:1,from:it.from?[it.from]:[]})});
 return[...m.values()].sort((a,b)=>GRPS.findIndex(g=>g[0]==a.grp)-GRPS.findIndex(g=>g[0]==b.grp)||a.name.localeCompare(b.name,'uz'))}
/* chiroyli miqdor: 0,35 kg → 350 g; dona va bog‘ — yuqoriga yaxlitlanadi */
function fmtQty(q,u){if(u=='kg'){if(q<1)return num(Math.max(10,Math.round(q*1000/10)*10))+' g';return num(Math.round(q*100)/100)+' kg'}
 if(u=='l'){if(q<1)return num(Math.max(10,Math.round(q*1000/10)*10))+' ml';return num(Math.round(q*100)/100)+' l'}
 if(u=='dona'||u=='bog‘'||u=='paket')return num(Math.ceil(q-1e-9))+' '+u;return num(Math.round(q*100)/100)+' '+u}
const billQ=(q,u)=>u=='dona'||u=='bog‘'||u=='paket'?Math.ceil(q-1e-9):q;
/* masalliq qatori: “Mol go‘shti 0,5 kg”, “Tuxum 8 dona”, ixtiyoriy “| guruh” */
function parseIng(line){let l=String(line||'').trim().replace(/^[•\-*]\s*/,'');if(!l)return null;let grp='';const p=l.split('|');if(p.length>1){l=p[0].trim();const gq=p[1].trim().toLowerCase();const G=GRPS.find(g=>g[0]==gq||g[1].toLowerCase().startsWith(gq));if(G)grp=G[0]}
 const m=l.match(/^(.*?)[\s:—–-]+(\d+(?:[.,]\d+)?)\s*([^\d\s][^\s]*)?$/);if(!m){return{name:l.slice(0,50),qty:1,unit:'dona',grp:grp||guessGrp(l)}}
 const name=m[1].trim().replace(/[:—–-]+$/,'').trim();const qty=parseFloat(m[2].replace(',','.'));const unit=normU(m[3]||'dona');if(!name||!(qty>0))return null;return{name:name.slice(0,50),qty,unit:UNITS.includes(unit)?unit:unit.slice(0,10),grp:grp||guessGrp(name)}}
const ingLine=i=>`${i.name} ${num(i.qty)} ${i.unit}`;
/* tasodifiy son generatori (test uchun urug‘li) */
function rngOf(seed){let x=(seed>>>0)||1;return()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296}}
/* hafta tuzish.
   pool — taomlar; opt: {meals:['n','t','k'], norep:N, meatless:[hafta kuni 0–6], salad:'none'|'t'|'k'|'tk', favs:[id], start:'YYYY-MM-DD'}
   locked — {[i+':'+slot]:[id,…]} qulflangan kataklar saqlanadi */
function genWeek(pool,opt,rng,locked){rng=rng||Math.random;locked=locked||{};const N=Math.max(1,+opt.norep||1);const start=pd(opt.start||ds(new Date()));const favs=new Set(opt.favs||[]);
 /* pos[id] — taom qo‘yilgan kunlar; far — N kunlik oraliq saqlanganmi; avval go‘shtsiz kunlar to‘ldiriladi (tanlov tor bo‘lgani uchun) */
 const pos={};const put=(id,i)=>{(pos[id]=pos[id]||[]).push(i)};const gap=(id,i)=>(pos[id]||[]).reduce((m,p)=>Math.min(m,Math.abs(p-i)),99);const far=(id,i)=>gap(id,i)>=N;
 Object.entries(locked).forEach(([k,ids])=>{const i=+k.split(':')[0];(ids||[]).forEach(id=>put(id,i))});
 const pick=(cands,i,usedToday,cat2)=>{if(!cands.length)return null;let C=cands.filter(d=>!usedToday.has(d.id)&&far(d.id,i));
  if(!C.length){C=cands.filter(d=>!usedToday.has(d.id));if(!C.length)C=cands;const mx=Math.max(...C.map(d=>gap(d.id,i)));C=C.filter(d=>gap(d.id,i)==mx)}
  const w=C.map(d=>(favs.has(d.id)?3:1)*(cat2&&cat2.has(d.cat)?0.35:1));const tot=w.reduce((a,b)=>a+b,0);let r=rng()*tot;for(let j=0;j<C.length;j++){r-=w[j];if(r<=0)return C[j]}return C[C.length-1]};
 const isML=i=>(opt.meatless||[]).includes(addD(start,i).getDay());const order=[0,1,2,3,4,5,6].sort((a,b)=>(isML(b)-isML(a))||a-b);const days=[];
 order.forEach(i=>{const meatless=isML(i);const usedToday=new Set(),cats=new Set();const m={};
  SLOTS.forEach(([s])=>{const lk=locked[i+':'+s];if(lk){m[s]=lk.slice();lk.forEach(id=>usedToday.add(id));return}m[s]=[];if(!(opt.meals||[]).includes(s))return;
   const ok=d=>d.slots.includes(s)&&(!meatless||!d.meat)&&!d.off;const mains=pool.filter(d=>ok(d)&&(s=='y'||d.cat!='salat'||(s!='t'&&s!='k')));
   const d=pick(mains,i,usedToday,(s=='t'||s=='k')?cats:null);if(d){m[s].push(d.id);usedToday.add(d.id);put(d.id,i);cats.add(d.cat)}
   if((s=='t'||s=='k')&&String(opt.salad||'').includes(s)){const sl=pick(pool.filter(x=>x.cat=='salat'&&(!meatless||!x.meat)&&!x.off),i,usedToday);if(sl){m[s].push(sl.id);usedToday.add(sl.id);put(sl.id,i)}}});
  days[i]={m,srv:null}});
 return days}
/* hafta bo‘yicha masalliqlar: har kun o‘z porsiyasi bilan */
function weekItems(week,dishes,defSrv,from){const out=[];const byId=id=>dishes.find(d=>d.id==id);(week.days||[]).forEach((d,i)=>{if(from!=null&&i<from)return;const srv=d.srv||defSrv||4;const f=srv/4;
 SLOTS.forEach(([s])=>((d.m||{})[s]||[]).forEach(id=>{const x=byId(id);if(!x)return;x.ing.forEach(it=>out.push({name:it.name,qty:it.qty*f,unit:it.unit,grp:it.grp,from:x.name}))}))});return out}
function costOf(list,prices){let tot=0,known=0,miss=0;list.forEach(it=>{const p=prices[it.key]!=null?prices[it.key]:PRICES[it.key];if(p!=null&&!isNaN(p)){it.price=+p;it.cost=billQ(it.q,it.u)*p;tot+=it.cost;known++}else{it.price=null;it.cost=null;miss++}});return{tot,known,miss}}
const monday=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());const wd=(x.getDay()+6)%7;return addD(x,-wd)};

/* ---------- ma’lumot ---------- */
function base(){return{v:1,own:[],edits:{},off:{},favs:['osh','manti','sirniki'],week:null,hist:[],chk:{},prices:{},opt:{srv:4,meals:['n','t','k'],norep:3,meatless:[],salad:'none',favw:true},ui:{tab:'hafta',q:'',cat:'',from:'all',hide:false,sel:''}}}
function seed(){const s=base();const st0=ds(monday(new Date()));const pool=BUILTIN;s.opt.meatless=[3];s.opt.salad='k';
 s.week={id:uid(),start:st0,days:genWeek(pool,Object.assign({},s.opt,{start:st0,favs:s.favs}),rngOf(20261214))};
 const p0=ds(addD(pd(st0),-7));s.hist=[{id:uid(),start:p0,days:genWeek(pool,Object.assign({},s.opt,{start:p0}),rngOf(77)),fav:false,at:Date.now()-6048e5}];return s}
function fix(s){const b=base();if(!s||typeof s!='object')return b;['own','hist','favs'].forEach(k=>{if(!Array.isArray(s[k]))s[k]=b[k]});['edits','off','chk','prices'].forEach(k=>{if(!s[k]||typeof s[k]!='object')s[k]={}});
 s.opt=Object.assign(b.opt,s.opt||{});s.ui=Object.assign(b.ui,s.ui||{});if(!Array.isArray(s.opt.meals))s.opt.meals=['n','t','k'];if(!Array.isArray(s.opt.meatless))s.opt.meatless=[];
 if(s.week&&(!Array.isArray(s.week.days)||s.week.days.length!=7))s.week=null;if(s.week)s.week.days.forEach(d=>{if(!d.m)d.m={};SLOTS.forEach(([k])=>{if(!Array.isArray(d.m[k]))d.m[k]=[]});if(!d.lock)d.lock={}});
 s.own=s.own.filter(d=>d&&d.id&&Array.isArray(d.ing));return s}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=seed();S.set(K,n);return n}
/* taomlar: tayyorlari (tahrirlar bilan) + o‘ziniki */
function allDishes(s){return BUILTIN.map(d=>{const e=s.edits[d.id];const x=e?Object.assign({},d,e,{edited:true}):Object.assign({},d);x.off=!!s.off[d.id];return x}).concat(s.own.map(d=>Object.assign({},d,{b:false,off:!!s.off[d.id]})))}

/* ---------- ilova holati ---------- */
let st=null,el=null,dragKey='';
const save=()=>S.set(K,st);
const snap=()=>JSON.stringify(st);
const undoT=(m,sn)=>toast(m,{undo:()=>{st=fix(JSON.parse(sn));save();render()}});
const dishes=()=>allDishes(st);
const dish=id=>dishes().find(d=>d.id==id);
const TABS=[['hafta','Hafta menyusi'],['xarid','Xarid ro‘yxati'],['taomlar','Taomlar'],['tarix','Tarix va sevimlilar'],['sozlama','Sozlamalar']];
const genOpt=start=>Object.assign({},st.opt,{start,favs:st.opt.favw?st.favs:[]});
function ensureWeek(){if(!st.week){const s0=ds(monday(new Date()));st.week={id:uid(),start:s0,days:genWeek(dishes(),genOpt(s0))};save()}}
const dayDate=i=>addD(pd(st.week.start),i);
const todayIdx=()=>{if(!st.week)return-1;const i=dayDiff(pd(st.week.start),new Date());return i>=0&&i<7?i:-1};

const CSS=`<style>
#menyu .mn-tabs{margin-bottom:12px;overflow-x:auto;max-width:100%;flex-wrap:nowrap}#menyu .mn-tabs button{flex:none}
#menyu .mn-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}
#menyu .mn-wk{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:10px}
#menyu .mn-day{border:1px solid var(--line);border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:6px;background:var(--card)}
#menyu .mn-day.td{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc)}
#menyu .mn-dh{display:flex;align-items:center;gap:6px;flex-wrap:wrap}#menyu .mn-dh b{font-size:16px}#menyu .mn-dh small{color:var(--mut)}
#menyu .mn-srv{display:inline-flex;align-items:center;gap:2px;margin-left:auto;background:var(--soft);border-radius:10px;padding:2px}
#menyu .mn-srv button{min-height:30px;min-width:30px;padding:0 6px;background:transparent;color:var(--ink);font-weight:700}#menyu .mn-srv span{font-size:13px;min-width:50px;text-align:center;font-variant-numeric:tabular-nums}
#menyu .mn-cell{border-radius:10px;background:var(--soft);padding:6px 8px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 6px;align-items:center;border:2px solid transparent}
#menyu .mn-cell.sel{border-color:var(--acc)}#menyu .mn-cell.drop{border-style:dashed;border-color:var(--acc)}#menyu .mn-cell.lk{background:color-mix(in srgb,var(--info) 10%,var(--soft))}
#menyu .mn-cell .sl{font-size:11px;color:var(--mut);text-transform:uppercase;letter-spacing:.04em;grid-column:1/-1}
#menyu .mn-cell .ds{display:flex;flex-direction:column;gap:2px;min-width:0}#menyu .mn-cell .ds button{background:none;color:var(--ink);padding:0;min-height:26px;font-weight:600;text-align:left;white-space:normal;overflow-wrap:anywhere}
#menyu .mn-cell .ds button.sd{font-weight:400;font-size:14px;color:var(--mut)}#menyu .mn-cell .ds .em{color:var(--mut);font-size:14px;font-style:italic}
#menyu .mn-ic{display:flex;gap:2px}#menyu .mn-ic button{min-height:32px;min-width:32px;padding:0;background:transparent;color:var(--mut);font-size:15px;font-weight:600;border-radius:8px}
#menyu .mn-ic button:hover{background:var(--soft2);color:var(--ink)}#menyu .mn-ic button[aria-pressed=true]{color:var(--acc)}
#menyu .mn-b{display:inline-block;border-radius:20px;padding:1px 8px;font-size:12px;font-weight:600;background:var(--soft2);color:var(--mut);white-space:nowrap}
#menyu .mn-b.ok{background:color-mix(in srgb,var(--ok) 15%,transparent);color:var(--ok)}#menyu .mn-b.acc{background:var(--accs);color:var(--acc2)}
#menyu .mn-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:8px;margin-bottom:12px}#menyu .mn-st .stat b{font-size:clamp(18px,2.2vw,24px)}
#menyu .mn-g h4{margin:14px 0 4px;font-size:15px;display:flex;justify-content:space-between;gap:8px}#menyu .mn-g h4 span{color:var(--mut);font-weight:500;font-size:13px}
#menyu .mn-it{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 10px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line)}
#menyu .mn-it.on .nm{text-decoration:line-through;color:var(--mut)}#menyu .mn-it .nm b{font-weight:600}#menyu .mn-it .nm small{display:block;color:var(--mut);font-size:12px;overflow-wrap:anywhere}
#menyu .mn-it .pr{display:flex;align-items:center;gap:6px;justify-content:flex-end;flex-wrap:wrap;font-size:14px;font-variant-numeric:tabular-nums}
#menyu .mn-it .pr input{width:96px;min-height:36px;padding:4px 8px;text-align:right;font-size:14px}
#menyu .mn-dl{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:8px}
#menyu .mn-dc{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 8px;border:1px solid var(--line);border-radius:12px;padding:10px 12px;align-items:start}
#menyu .mn-dc.off{opacity:.55}#menyu .mn-dc b{overflow-wrap:anywhere}#menyu .mn-dc small{color:var(--mut);font-size:13px;grid-column:1/-1;overflow-wrap:anywhere}
#menyu .mn-dc .tg{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:4px}
#menyu .mn-star{background:none;color:var(--mut);min-height:34px;min-width:34px;padding:0;font-size:19px}#menyu .mn-star[aria-pressed=true]{color:var(--warn)}
#menyu .mn-h{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:8px}#menyu .mn-h .top{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center}
#menyu .mn-h p{margin:6px 0 0;font-size:14px;color:var(--mut);overflow-wrap:anywhere}
#menyu .mn-set .srow{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 16px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
#menyu .mn-set .srow>div:first-child{flex:1 1 220px}#menyu .mn-set .srow span.h{display:block;color:var(--mut);font-size:13px}
#menyu .mn-note{font-size:13px;color:var(--mut);background:var(--soft);border-radius:12px;padding:10px 12px;margin:12px 0 0;border-left:4px solid var(--warn)}
#menyu .mn-ponly{display:none}
.mn-fm{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px}.mn-fm .w{grid-column:1/-1}.mn-fm textarea{min-height:150px;font-size:15px}
.mn-sl{display:flex;flex-wrap:wrap;gap:4px}.mn-sl label{display:inline-flex;align-items:center;gap:6px;background:var(--soft);border-radius:10px;padding:6px 10px;font-size:14px;color:var(--ink);cursor:pointer}
.mn-pick{max-height:50vh;overflow:auto;display:flex;flex-direction:column;gap:4px;margin-top:8px}.mn-pick button{background:var(--soft);color:var(--ink);text-align:left;font-weight:500;white-space:normal}.mn-pick button:hover{background:var(--soft2)}
.mn-ing{margin:0;padding-left:18px}.mn-ing li{margin:2px 0}
@media print{
 html.mn-pr body *{visibility:hidden!important}
 html.mn-pr #mn-print,html.mn-pr #mn-print *{visibility:visible!important}
 html.mn-pr #mn-print{display:block!important;position:absolute;left:0;top:0;width:100%;color:#000;background:#fff;font-size:11pt}
 html.mn-pr #mn-print table{width:100%;border-collapse:collapse}html.mn-pr #mn-print th,html.mn-pr #mn-print td{border:1px solid #999;padding:4px 6px;vertical-align:top;color:#000}
 html.mn-pr #mn-print h2{font-size:16pt;margin:0 0 8px}html.mn-pr #mn-print h4{margin:10px 0 2px}
}
@media(max-width:560px){#menyu .mn-it{grid-template-columns:auto minmax(0,1fr)}#menyu .mn-it .pr{grid-column:2;justify-content:flex-start}}
html.nomotion #menyu *{transition:none!important}
</style>`;

/* ---------- chizish ---------- */
function init(sec){el=sec;st=load();ensureWeek();
 el.innerHTML=CSS+`<div class="head"><div><h2>Haftalik menyu</h2><p class="sub">Bir haftalik ovqatlanish rejasi: o‘zbek va kundalik taomlar, avtomatik xilma-xil menyu, go‘shtsiz kunlar, umumiy xarid ro‘yxati va taxminiy xarajat.</p></div><div class="row tight"><button type="button" data-a="regen">Menyuni yangilash</button><button type="button" class="ghost" data-a="print">Chop etish</button></div></div>
 <div class="seg mn-tabs" id="mn-tabs" role="tablist" aria-label="Bo‘limlar"></div><div id="mn-body" role="tabpanel"></div><div id="mn-print" class="mn-ponly" aria-hidden="true"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);
 el.addEventListener('dragstart',e=>{const c=e.target.closest&&e.target.closest('[data-cell]');if(!c)return;dragKey=c.dataset.cell;try{e.dataTransfer.setData('text/plain',dragKey);e.dataTransfer.effectAllowed='move'}catch(_){}});
 el.addEventListener('dragover',e=>{const c=e.target.closest&&e.target.closest('[data-cell]');if(c&&dragKey){e.preventDefault();c.classList.add('drop')}});
 el.addEventListener('dragleave',e=>{const c=e.target.closest&&e.target.closest('[data-cell]');if(c)c.classList.remove('drop')});
 el.addEventListener('drop',e=>{const c=e.target.closest&&e.target.closest('[data-cell]');if(!c||!dragKey)return;e.preventDefault();const from=dragKey;dragKey='';if(from!=c.dataset.cell)swapCells(from,c.dataset.cell);else render()});
 el.addEventListener('dragend',()=>{dragKey=''});
 el.addEventListener('keydown',e=>{const b=e.target;if(b&&b.dataset&&b.dataset.enter&&e.key=='Enter'){e.preventDefault();const x=el.querySelector('[data-a="'+b.dataset.enter+'"]');if(x&&x.click)x.click();return}
  if(!b||!b.closest||!b.closest('[role=tablist]'))return;if(e.key!='ArrowRight'&&e.key!='ArrowLeft')return;e.preventDefault();const i=TABS.findIndex(t=>t[0]==st.ui.tab);const n=TABS[(i+(e.key=='ArrowRight'?1:-1)+TABS.length)%TABS.length][0];setTab(n);const f=el.querySelector('[data-tab="'+n+'"]');if(f&&f.focus)f.focus()});
 render()}
function setTab(n){st.ui.tab=n;st.ui.sel='';save();render()}
function render(){if(!el)return;ensureWeek();
 $('mn-tabs').innerHTML=TABS.map(([k,l])=>`<button type="button" role="tab" data-a="tab" data-tab="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}" tabindex="${st.ui.tab==k?0:-1}">${l}</button>`).join('');
 $('mn-body').innerHTML=({hafta:vWeek,xarid:vList,taomlar:vDishes,tarix:vHist,sozlama:vSet}[st.ui.tab]||vWeek)()}
const wkRange=w=>{const a=pd(w.start),b=addD(a,6);return a.getMonth()==b.getMonth()?`${a.getDate()}–${b.getDate()}-${OYLAR[a.getMonth()]}`:`${fshort(a)} – ${fshort(b)}`};
const srvOf=d=>d.srv||st.opt.srv||4;

/* --- Hafta --- */
function vWeek(){const w=st.week,ti=todayIdx();const sel=st.ui.sel;const meals=SLOTS.filter(([s])=>st.opt.meals.includes(s)||w.days.some(d=>(d.m[s]||[]).length));
 const L=aggregate(weekItems(w,dishes(),st.opt.srv));const C=costOf(L,st.prices);const nD=new Set();w.days.forEach(d=>SLOTS.forEach(([s])=>(d.m[s]||[]).forEach(id=>nD.add(id))));
 let h=`<div class="mn-bar"><b>${esc(wkRange(w))}</b><span class="muted small">${HK[1]} – ${HK[0].toLowerCase()}</span><span class="grow"></span><button type="button" class="ghost sm" data-a="copyweek">Matn sifatida nusxa</button><button type="button" class="ghost sm" data-a="newweek">Yangi hafta</button></div>
 <div class="mn-st"><div class="stat hi"><b>${nD.size}</b><small>xil taom</small></div><div class="stat"><b>${L.length}</b><small>masalliq</small></div><div class="stat"><b>${C.known?'≈ '+esc(som(C.tot)):'—'}</b><small>taxminiy xarajat</small></div><div class="stat"><b>${(st.opt.meatless||[]).length?esc(st.opt.meatless.map(d=>HKs[d]).join(', ')):'yo‘q'}</b><small>go‘shtsiz kun</small></div></div>
 ${sel?`<p class="mn-note" style="margin:0 0 10px;border-left-color:var(--acc)">Almashtirish uchun boshqa katakdagi ⇄ tugmasini bosing yoki <button type="button" class="link" data-a="unsel">bekor qiling</button>.</p>`:''}
 <div class="mn-wk">${w.days.map((d,i)=>{const dt=dayDate(i);const ml=(st.opt.meatless||[]).includes(dt.getDay());return`<section class="mn-day${i==ti?' td':''}" aria-label="${esc(HK[dt.getDay()])}"><div class="mn-dh"><b>${HK[dt.getDay()]}</b><small>${esc(fshort(dt))}</small>${i==ti?'<span class="mn-b acc">bugun</span>':''}${ml?'<span class="mn-b ok">go‘shtsiz</span>':''}<span class="mn-srv" role="group" aria-label="Porsiya"><button type="button" data-a="srv" data-i="${i}" data-v="-1" aria-label="Kamroq kishi">−</button><span>${srvOf(d)} kishi</span><button type="button" data-a="srv" data-i="${i}" data-v="1" aria-label="Ko‘proq kishi">+</button></span></div>
  ${meals.map(([s,t])=>{const k=i+':'+s;const ids=d.m[s]||[];const lk=!!(d.lock||{})[s];return`<div class="mn-cell${sel==k?' sel':''}${lk?' lk':''}" data-cell="${k}" draggable="true"><span class="sl">${t}</span><div class="ds">${ids.length?ids.map((id,j)=>{const x=dish(id);return`<button type="button" class="${j?'sd':''}" data-a="info" data-id="${esc(id)}">${esc(x?x.name:'(o‘chirilgan taom)')}</button>`}).join(''):'<span class="em">bo‘sh</span>'}</div>
   <div class="mn-ic"><button type="button" data-a="reroll" data-k="${k}" title="Boshqa taom" aria-label="${t}: boshqa taom">↻</button><button type="button" data-a="choose" data-k="${k}" title="O‘zim tanlayman" aria-label="${t}: taom tanlash">✎</button><button type="button" data-a="swap" data-k="${k}" aria-pressed="${sel==k}" title="Joyini almashtirish" aria-label="${t}: joyini almashtirish">⇄</button><button type="button" data-a="lock" data-k="${k}" aria-pressed="${lk}" title="${lk?'Qulfni ochish':'Qulflash — yangilashda saqlanadi'}" aria-label="${t}: ${lk?'qulfni ochish':'qulflash'}">${lk?'■':'□'}</button></div></div>`}).join('')}</section>`}).join('')}</div>
 <p class="mn-note">Masalliqlar miqdori 4 kishilik odatiy retseptlar asosida <b>taxminiy</b> hisoblangan va har kunning porsiyasiga moslashtiriladi. Taomlarni sichqoncha bilan sudrab yoki ⇄ tugmasi bilan almashtiring; ■ qulflangan kataklar “Menyuni yangilash”da o‘zgarmaydi.</p>`;return h}
function weekText(w){const ln=[`Haftalik menyu: ${wkRange(w)}`];w.days.forEach((d,i)=>{const dt=dayDate(i);ln.push('');ln.push(`${HK[dt.getDay()]} (${fshort(dt)}) — ${srvOf(d)} kishi`);SLOTS.forEach(([s,t])=>{const ids=d.m[s]||[];if(ids.length)ln.push(`  ${t}: ${ids.map(id=>(dish(id)||{name:'—'}).name).join(' + ')}`)})});return ln.join('\n')}
function printHtml(kind){const w=st.week;if(kind=='list'){const L=aggregate(weekItems(w,dishes(),st.opt.srv,st.ui.from=='today'&&todayIdx()>0?todayIdx():null));return`<h2>Xarid ro‘yxati · ${esc(wkRange(w))}</h2>${GRPS.map(([g,t])=>{const I=L.filter(x=>x.grp==g);return I.length?`<h4>${esc(t)}</h4>${I.map(x=>`<div>☐ ${esc(x.name)} — ${esc(fmtQty(x.q,x.u))}</div>`).join('')}`:''}).join('')}`}
 const meals=SLOTS.filter(([s])=>w.days.some(d=>(d.m[s]||[]).length));
 return`<h2>Haftalik menyu · ${esc(wkRange(w))}</h2><table><tr><th></th>${meals.map(([,t])=>`<th>${t}</th>`).join('')}</tr>${w.days.map((d,i)=>{const dt=dayDate(i);return`<tr><th>${HK[dt.getDay()]}<br>${esc(fshort(dt))}<br>${srvOf(d)} kishi</th>${meals.map(([s])=>`<td>${(d.m[s]||[]).map(id=>esc((dish(id)||{name:'—'}).name)).join('<br>')}</td>`).join('')}</tr>`}).join('')}</table>`}
function doPrint(kind){const p=$('mn-print');if(p)p.innerHTML=printHtml(kind);const r=document.documentElement;r.classList.add('mn-pr');let ok=true;try{window.print()}catch(e){ok=false}setTimeout(()=>r.classList.remove('mn-pr'),1500);if(!ok)toast('Chop etish oynasi ochilmadi — “Matn sifatida nusxa”dan foydalaning')}

/* --- Xarid ro‘yxati --- */
function vList(){const w=st.week,ti=todayIdx();const from=st.ui.from=='today'&&ti>0?ti:null;const L=aggregate(weekItems(w,dishes(),st.opt.srv,from));const C=costOf(L,st.prices);
 const done=L.filter(x=>st.chk[x.key]);const left=L.filter(x=>!st.chk[x.key]);const leftCost=left.reduce((a,x)=>a+(x.cost||0),0);const people=w.days.reduce((a,d,i)=>from!=null&&i<from?a:a+srvOf(d),0);
 let h=`<div class="mn-bar"><div class="seg" role="group" aria-label="Davr"><button type="button" data-a="from" data-v="all" class="${st.ui.from!='today'?'on':''}" aria-pressed="${st.ui.from!='today'}">Butun hafta</button><button type="button" data-a="from" data-v="today" class="${st.ui.from=='today'?'on':''}" aria-pressed="${st.ui.from=='today'}"${ti<0?' disabled':''}>Bugundan boshlab</button></div><label class="ck" style="min-height:36px"><input type="checkbox" data-f="hide"${st.ui.hide?' checked':''}> Olinganlarni yashirish</label><span class="grow"></span><button type="button" class="ghost sm" data-a="copylist">Nusxa olish</button><button type="button" class="ghost sm" data-a="printlist">Chop etish</button><button type="button" class="ghost sm" data-a="unchk" ${done.length?'':'disabled'}>Belgilarni tozalash</button></div>
 <div class="mn-st"><div class="stat hi"><b>${done.length}/${L.length}</b><small>olindi</small></div><div class="stat"><b>${C.known?'≈ '+esc(som(C.tot)):'—'}</b><small>jami taxminiy narx</small></div><div class="stat"><b>${C.known?'≈ '+esc(som(leftCost)):'—'}</b><small>hali olinmagan</small></div><div class="stat"><b>${C.known&&people?'≈ '+esc(som(C.tot/people)):'—'}</b><small>bir kishilik kun</small></div></div>
 <div class="track" role="progressbar" aria-label="Xarid holati" aria-valuemin="0" aria-valuemax="${L.length}" aria-valuenow="${done.length}" style="margin-bottom:6px"><i style="width:${L.length?Math.round(done.length/L.length*100):0}%;background:var(--ok)"></i></div>`;
 if(!L.length)return h+'<div class="empty">Menyuda taom yo‘q — avval haftani to‘ldiring.</div>';
 h+=`<div class="mn-g">${GRPS.map(([g,t])=>{const I=L.filter(x=>x.grp==g&&(!st.ui.hide||!st.chk[x.key]));if(!I.length)return'';const sub=I.reduce((a,x)=>a+(x.cost||0),0);
  return`<h4>${esc(t)}<span>${I.length} ta${sub?' · ≈ '+esc(som(sub)):''}</span></h4>${I.map(x=>{const on=!!st.chk[x.key];return`<div class="mn-it${on?' on':''}"><input type="checkbox" data-f="chk" data-k="${esc(x.key)}"${on?' checked':''} aria-label="${esc(x.name)} olindi"><div class="nm"><b>${esc(x.name)}</b> — ${esc(fmtQty(x.q,x.u))}<small>${esc(x.from.slice(0,4).join(', '))}${x.from.length>4?' va yana '+(x.from.length-4):''}</small></div><div class="pr"><input data-f="price" data-k="${esc(x.key)}" inputmode="numeric" value="${x.price!=null?esc(num(x.price)):''}" placeholder="narx" aria-label="${esc(x.name)}: 1 ${esc(x.u)} narxi"><span class="muted tiny">/${esc(x.u)}</span><b>${x.cost!=null?esc(som(x.cost)):'—'}</b></div></div>`}).join('')}`}).join('')}</div>
 <p class="mn-note">Narxlar — Toshkent bozorlari uchun taxminiy qiymat (so‘m, 1 kg / 1 l / 1 dona). O‘zingiz o‘zgartiring — keyingi haftalarda ham eslab qolinadi. Tuz, suv kabi mayda narsalar hisobga olinmagan.</p>`;return h}
function listText(){const ti=todayIdx();const L=aggregate(weekItems(st.week,dishes(),st.opt.srv,st.ui.from=='today'&&ti>0?ti:null));costOf(L,st.prices);const ln=[`Xarid ro‘yxati (${wkRange(st.week)})`];
 GRPS.forEach(([g,t])=>{const I=L.filter(x=>x.grp==g);if(!I.length)return;ln.push('');ln.push(t+':');I.forEach(x=>ln.push(`${st.chk[x.key]?'✓':'•'} ${x.name} — ${fmtQty(x.q,x.u)}`))});const C=costOf(L,st.prices);if(C.known){ln.push('');ln.push('Taxminiy narx: '+som(C.tot))}return ln.join('\n')}

/* --- Taomlar --- */
function vDishes(){const q=(st.ui.q||'').toLowerCase().trim();const c=st.ui.cat;const used={};st.week.days.forEach(d=>SLOTS.forEach(([s])=>(d.m[s]||[]).forEach(id=>used[id]=(used[id]||0)+1)));
 const L=dishes().filter(d=>(!c||(c=='fav'?st.favs.includes(d.id):c=='own'?!d.b:c=='veg'?!d.meat:d.cat==c))&&(!q||(d.name+' '+d.ing.map(i=>i.name).join(' ')).toLowerCase().includes(q)));
 let h=`<div class="mn-bar"><input data-f="q" value="${esc(st.ui.q||'')}" placeholder="Taom yoki masalliq bo‘yicha qidirish" aria-label="Taom qidirish" style="flex:1 1 200px;width:auto"><button type="button" data-a="adddish">+ O‘z taomim</button></div>
 <div class="chips" role="group" aria-label="Toifa" style="margin-bottom:12px">${[['','Hammasi'],['fav','★ Sevimli'],['veg','Go‘shtsiz'],['own','O‘zimniki']].concat(CATS).map(([k,t])=>`<button type="button" class="chip${c==k?' on':''}" data-a="cat" data-v="${k}" aria-pressed="${c==k}">${esc(t)}</button>`).join('')}</div>
 <p class="muted small" style="margin:0 0 8px">${L.length} ta taom · nomini bosing — masalliqlarni ko‘rish va tahrirlash.</p>`;
 if(!L.length)return h+'<div class="empty">Topilmadi.</div>';
 h+=`<div class="mn-dl">${L.map(d=>{const fav=st.favs.includes(d.id);return`<div class="mn-dc${d.off?' off':''}"><button type="button" class="link" style="text-align:left;white-space:normal;font-weight:600;color:var(--ink);padding:0" data-a="info" data-id="${esc(d.id)}">${esc(d.name)}</button><button type="button" class="mn-star" data-a="fav" data-id="${esc(d.id)}" aria-pressed="${fav}" aria-label="${fav?'Sevimlilardan olish':'Sevimlilarga qo‘shish'}" title="${fav?'Sevimlilardan olish':'Sevimlilarga qo‘shish'}">${fav?'★':'☆'}</button>
  <div class="tg"><span class="mn-b">${esc(catT(d.cat))}</span>${d.meat?'':'<span class="mn-b ok">go‘shtsiz</span>'}${d.b?'':'<span class="mn-b acc">o‘zimniki</span>'}${d.edited?'<span class="mn-b">tahrirlangan</span>':''}${d.off?'<span class="mn-b">menyuga kirmaydi</span>':''}${used[d.id]?`<span class="mn-b acc">bu hafta ${used[d.id]}×</span>`:''}</div>
  <small>${esc(d.slots.map(slotT).join(', '))} · ${esc(d.ing.slice(0,5).map(i=>i.name).join(', '))}${d.ing.length>5?'…':''}</small></div>`}).join('')}</div>`;return h}
function infoHtml(d){const f=st.opt.srv/4;return`<p class="muted small" style="margin-top:0">${esc(catT(d.cat))} · ${esc(d.slots.map(slotT).join(', '))}${d.meat?'':' · go‘shtsiz'}</p><p style="margin:0 0 4px"><b>${st.opt.srv} kishi uchun (taxminiy):</b></p><ul class="mn-ing">${d.ing.map(i=>{const b=toBase(i.qty*f,i.unit);return`<li>${esc(i.name)} — ${esc(fmtQty(b.q,b.u))}</li>`}).join('')}</ul>${d.note?`<p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(d.note)}</p>`:''}`}
async function showInfo(d){const r=await modal(d.name,infoHtml(d),[{label:'Tahrirlash',value:'edit',cls:'ghost'},{label:'Yopish',value:null}]);if(r=='edit')editDish(d)}
async function editDish(d){const isNew=!d;d=d||{name:'',slots:['t','k'],cat:'asosiy',meat:true,ing:[],note:''};
 const slots=`<div class="w"><span class="muted small">Qaysi ovqatga mos</span><div class="mn-sl">${SLOTS.map(([s,t])=>`<label><input type="checkbox" name="sl${s}"${d.slots.includes(s)?' checked':''}>${t}</label>`).join('')}</div></div>`;
 const body=`<div class="mn-fm"><label class="f w" for="mn-dn">Taom nomi<input id="mn-dn" name="name" value="${esc(d.name)}" placeholder="Masalan, Jarkop" autocomplete="off"></label>${slots}
 <label class="f" for="mn-dc">Toifa<select id="mn-dc" name="cat">${CATS.map(([k,t])=>`<option value="${k}"${d.cat==k?' selected':''}>${t}</option>`).join('')}</select></label><label class="ck"><input type="checkbox" name="meat"${d.meat?' checked':''}> Go‘shtli taom</label>
 <label class="f w" for="mn-di">Masalliqlar — 4 kishi uchun, har qatorga bittadan<textarea id="mn-di" name="ing" placeholder="Mol go‘shti 0,5 kg&#10;Kartoshka 600 g&#10;Tuxum 2 dona&#10;Ko‘kat 1 bog‘">${esc(d.ing.map(ingLine).join('\n'))}</textarea><span class="hint">Birliklar: kg, g, l, ml, dona, bog‘. Guruhni qo‘lda berish: “Qatiq 0,3 l | sut”.</span></label>
 <label class="f w" for="mn-dt">Izoh yoki retsept (ixtiyoriy)<textarea id="mn-dt" name="note" style="min-height:70px">${esc(d.note||'')}</textarea></label>
 ${d.b?`<label class="ck w"><input type="checkbox" name="off"${st.off[d.id]?' checked':''}> Avtomatik menyuga kiritilmasin</label>`:''}</div>`;
 const btn=[];if(!isNew&&!d.b)btn.push({label:'O‘chirish',value:'__del',cls:'danger'});if(!isNew&&d.b&&d.edited)btn.push({label:'Asliga qaytarish',value:'__reset',cls:'ghost'});
 btn.push({label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>{const g=n=>m.querySelector('[name="'+n+'"]');return{name:String((g('name')||{}).value||'').trim(),cat:(g('cat')||{}).value||'asosiy',meat:!!(g('meat')||{}).checked,ing:String((g('ing')||{}).value||''),note:String((g('note')||{}).value||'').trim(),off:!!(g('off')||{}).checked,slots:SLOTS.map(([s])=>s).filter(s=>{const x=g('sl'+s);return x&&x.checked})}}});
 const r=await modal(isNew?'Yangi taom':'Taomni tahrirlash',body,btn);if(r==null)return;const sn=snap();
 if(r=='__del'){st.own=st.own.filter(x=>x.id!=d.id);st.favs=st.favs.filter(x=>x!=d.id);save();render();undoT('“'+d.name+'” o‘chirildi',sn);return}
 if(r=='__reset'){delete st.edits[d.id];save();render();undoT('Asl retsept tiklandi',sn);return}
 if(!r.name){toast('Taom nomini yozing');return}const ing=r.ing.split(/\r?\n/).map(parseIng).filter(Boolean);if(!ing.length){toast('Kamida bitta masalliq yozing');return}const slots2=r.slots.length?r.slots:['t','k'];
 const o={name:r.name.slice(0,60),cat:CATS.some(c=>c[0]==r.cat)?r.cat:'asosiy',meat:r.meat,ing,note:r.note.slice(0,2000),slots:slots2};
 if(isNew)st.own.push(Object.assign({id:'u'+uid()},o));else if(d.b){st.edits[d.id]=o;if(r.off)st.off[d.id]=1;else delete st.off[d.id]}else{const x=st.own.find(y=>y.id==d.id);if(x)Object.assign(x,o)}
 save();render();undoT(isNew?'Taom qo‘shildi':'Saqlandi',sn)}

/* --- Tarix --- */
function vHist(){const favD=dishes().filter(d=>st.favs.includes(d.id));const H=st.hist.slice().sort((a,b)=>(b.fav-a.fav)||b.start.localeCompare(a.start));
 let h=`<h3 style="margin-top:0">Sevimli taomlar</h3>${favD.length?`<div class="chips">${favD.map(d=>`<button type="button" class="chip" data-a="info" data-id="${esc(d.id)}">★ ${esc(d.name)}</button>`).join('')}</div><p class="muted small">Sozlamalarda yoqilgan bo‘lsa, avtomatik menyuda sevimlilar ko‘proq chiqadi.</p>`:'<p class="muted small">Taomlar bo‘limida ☆ belgisini bosing.</p>'}
 <h3>O‘tgan haftalar</h3><div class="row tight" style="margin-bottom:10px"><button type="button" class="ghost sm" data-a="archive">Joriy haftani tarixga saqlash</button></div>`;
 if(!H.length)return h+'<div class="empty">Hali saqlangan hafta yo‘q. “Yangi hafta” bosilganda joriy menyu shu yerga tushadi.</div>';
 h+=H.map(x=>{const mains=[];x.days.forEach(d=>['t','k'].forEach(s=>((d.m||{})[s]||[]).slice(0,1).forEach(id=>{const n=(dish(id)||{}).name;if(n&&!mains.includes(n))mains.push(n)})));
  return`<div class="mn-h"><div class="top"><button type="button" class="mn-star" data-a="hfav" data-id="${x.id}" aria-pressed="${!!x.fav}" aria-label="${x.fav?'Sevimli haftadan olish':'Sevimli hafta'}" title="${x.fav?'Sevimli haftadan olish':'Sevimli hafta — o‘chib ketmaydi'}">${x.fav?'★':'☆'}</button><b>${esc(wkRange(x))} ${esc(String(pd(x.start).getFullYear()))}</b><span class="grow"></span><button type="button" class="sm" data-a="reuse" data-id="${x.id}">Qayta ishlatish</button><button type="button" class="ghost sm danger-t" data-a="hdel" data-id="${x.id}" aria-label="O‘chirish">O‘chirish</button></div><p>${esc(mains.slice(0,10).join(', '))||'—'}</p></div>`}).join('');return h}

/* --- Sozlamalar --- */
function vSet(){const o=st.opt;return`<div class="mn-set">
 <div class="srow"><div><b>Odatiy porsiya</b><span class="h">Necha kishi ovqatlanadi (har kun alohida ham o‘zgartiriladi)</span></div><div class="mn-srv" role="group" aria-label="Odatiy porsiya" style="margin:0"><button type="button" data-a="dsrv" data-v="-1" aria-label="Kamroq">−</button><span>${o.srv} kishi</span><button type="button" data-a="dsrv" data-v="1" aria-label="Ko‘proq">+</button></div></div>
 <div class="srow"><div><b>Ovqatlar</b><span class="h">Avtomatik menyuga kiradigan ovqat vaqtlari</span></div><div class="chips">${SLOTS.map(([s,t])=>`<button type="button" class="chip${o.meals.includes(s)?' on':''}" data-a="meal" data-v="${s}" aria-pressed="${o.meals.includes(s)}">${t}</button>`).join('')}</div></div>
 <div class="srow"><div><b>Takrorlanmaslik</b><span class="h">Bir taom necha kun ichida qayta chiqmasin</span></div><select data-f="norep" aria-label="Takrorlanmaslik" style="width:auto">${[1,2,3,4,5,6,7].map(n=>`<option value="${n}"${+o.norep==n?' selected':''}>${n==1?'Faqat bir kunda takrorlanmasin':n==7?'Hafta davomida takrorlanmasin':n+' kun ichida'}</option>`).join('')}</select></div>
 <div class="srow"><div><b>Go‘shtsiz kunlar</b><span class="h">Bu kunlarda faqat go‘shtsiz taomlar tanlanadi</span></div><div class="chips">${[1,2,3,4,5,6,0].map(d=>`<button type="button" class="chip${o.meatless.includes(d)?' on':''}" data-a="ml" data-v="${d}" aria-pressed="${o.meatless.includes(d)}" aria-label="${HK[d]}">${HKs[d]}</button>`).join('')}</div></div>
 <div class="srow"><div><b>Salat qo‘shish</b><span class="h">Asosiy taomga qo‘shimcha salat</span></div><div class="seg" role="group" aria-label="Salat">${[['none','Yo‘q'],['t','Tushlikka'],['k','Kechkiga'],['tk','Ikkalasiga']].map(([v,t])=>`<button type="button" data-a="salad" data-v="${v}" class="${o.salad==v?'on':''}" aria-pressed="${o.salad==v}">${t}</button>`).join('')}</div></div>
 <div class="srow"><div><b>Sevimlilarga ustunlik</b><span class="h">★ taomlar avtomatik menyuda ko‘proq chiqadi</span></div><label class="ck"><input type="checkbox" data-f="favw"${o.favw?' checked':''}> Yoqilgan</label></div>
 <div class="srow"><div><b>Narxlar</b><span class="h">${Object.keys(st.prices).length} ta narx o‘zgartirilgan</span></div><button type="button" class="ghost sm" data-a="resetprice" ${Object.keys(st.prices).length?'':'disabled'}>Taxminiy narxlarga qaytarish</button></div>
 <div class="srow"><div><b>Zaxira</b><span class="h">O‘z taomlaringiz, tarix va sozlamalar (JSON)</span></div><button type="button" class="ghost sm" data-a="backup">Nusxa olish</button></div></div>
 <p class="mn-note">Taomlar ro‘yxati va miqdorlar — umumiy maslahat. Parhez, allergiya yoki kasallik bo‘lsa, menyuni shifokor tavsiyasi bilan tuzing.</p>`}

/* ---------- amallar ---------- */
function cellOf(k){const[i,s]=k.split(':');const d=st.week.days[+i];return d?{d,s,i:+i}:null}
function swapCells(a,b){const A=cellOf(a),B=cellOf(b);if(!A||!B)return;const sn=snap();const x=A.d.m[A.s];A.d.m[A.s]=B.d.m[B.s];B.d.m[B.s]=x;const la=!!A.d.lock[A.s],lb=!!B.d.lock[B.s];if(lb)A.d.lock[A.s]=1;else delete A.d.lock[A.s];if(la)B.d.lock[B.s]=1;else delete B.d.lock[B.s];st.ui.sel='';save();render();undoT('Taomlar almashtirildi',sn)}
function lockedMap(){const L={};st.week.days.forEach((d,i)=>Object.keys(d.lock||{}).forEach(s=>{if(d.lock[s])L[i+':'+s]=(d.m[s]||[]).slice()}));return L}
function regen(){const sn=snap();const L=lockedMap();const days=genWeek(dishes(),genOpt(st.week.start),null,L);st.week.days=days.map((d,i)=>({m:d.m,srv:st.week.days[i].srv,lock:st.week.days[i].lock||{}}));st.chk={};save();render();undoT('Yangi menyu tuzildi',sn)}
function reroll(k){const c=cellOf(k);if(!c)return;const all=dishes();const meatless=(st.opt.meatless||[]).includes(dayDate(c.i).getDay());const cur=c.d.m[c.s]||[];
 const near=new Set();st.week.days.forEach((d,j)=>{if(Math.abs(j-c.i)<(+st.opt.norep||1))SLOTS.forEach(([s])=>(d.m[s]||[]).forEach(id=>near.add(id)))});
 let C=all.filter(d=>d.slots.includes(c.s)&&(!meatless||!d.meat)&&!d.off&&(c.s=='y'||d.cat!='salat')&&!cur.includes(d.id));const C2=C.filter(d=>!near.has(d.id));if(C2.length)C=C2;if(!C.length){toast('Mos taom topilmadi');return}
 const sn=snap();const n=C[Math.floor(Math.random()*C.length)];c.d.m[c.s]=[n.id].concat(cur.slice(1));save();render();undoT(slotT(c.s)+': '+n.name,sn)}
async function choose(k){const c=cellOf(k);if(!c)return;const all=dishes().filter(d=>d.slots.includes(c.s)||c.s=='y').sort((a,b)=>(b.slots.includes(c.s)-a.slots.includes(c.s))||a.name.localeCompare(b.name,'uz'));const rest=dishes().filter(d=>!all.includes(d));
 const body=`<p class="muted small" style="margin:0">${esc(HK[dayDate(c.i).getDay()])}, ${esc(slotT(c.s).toLowerCase())}. Birinchi tanlov asosiy taom bo‘ladi; “+ salat” qo‘shimcha sifatida qo‘shadi.</p><div class="mn-pick">${all.concat(rest).map(d=>`<button type="button" data-pick="${esc(d.id)}">${esc(d.name)} <span class="muted tiny">${esc(catT(d.cat))}${d.meat?'':' · go‘shtsiz'}</span></button>`).join('')}</div>`;
 let picked=null,add=false;const r=await modal('Taom tanlash',body,[{label:'Bo‘shatish',value:'__clear',cls:'danger'},{label:'Bekor qilish',value:null,cls:'ghost'}],{onOpen(m){m.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pick]');if(!b)return;picked=b.dataset.pick;add=e.shiftKey;const bs=m.querySelectorAll('.row.end button');if(bs[1])bs[1].click()})}});
 const sn=snap();if(r=='__clear'){c.d.m[c.s]=[];save();render();undoT('Katak bo‘shatildi',sn);return}if(!picked)return;const d=dish(picked);if(!d)return;
 const cur=c.d.m[c.s]||[];if(d.cat=='salat'&&cur.length&&(c.s=='t'||c.s=='k'))c.d.m[c.s]=[cur[0],d.id];else if(add)c.d.m[c.s]=cur.concat(d.id).slice(0,3);else c.d.m[c.s]=[d.id].concat(cur.slice(1));save();render();undoT(slotT(c.s)+': '+d.name,sn)}
function newWeek(){const sn=snap();archive(true);const s0=ds(addD(pd(st.week.start),7));const cur=ds(monday(new Date()));const start=s0<cur?cur:s0;st.week={id:uid(),start,days:genWeek(dishes(),genOpt(start))};st.chk={};save();render();undoT('Yangi hafta: '+wkRange(st.week),sn)}
function archive(silent){const w=st.week;if(!w)return;const has=w.days.some(d=>SLOTS.some(([s])=>(d.m[s]||[]).length));if(!has)return;st.hist=st.hist.filter(x=>x.id!=w.id);st.hist.push({id:w.id,start:w.start,days:JSON.parse(JSON.stringify(w.days)),fav:false,at:Date.now()});
 const fav=st.hist.filter(x=>x.fav),oth=st.hist.filter(x=>!x.fav).sort((a,b)=>b.start.localeCompare(a.start)).slice(0,20);st.hist=fav.concat(oth);if(!silent){save();render();toast('Hafta tarixga saqlandi')}}

async function onClick(e){const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 switch(a){
 case 'tab':setTab(b.dataset.tab);break;
 case 'regen':regen();break;
 case 'print':doPrint(st.ui.tab=='xarid'?'list':'week');break;
 case 'printlist':doPrint('list');break;
 case 'copyweek':copy(weekText(st.week));break;
 case 'newweek':if(await confirmBox('Joriy hafta tarixga saqlanadi va keyingi hafta uchun yangi menyu tuziladi. Davom etamizmi?','Yangi hafta'))newWeek();break;
 case 'srv':{const d=st.week.days[+b.dataset.i];if(!d)break;const v=Math.max(1,Math.min(40,srvOf(d)+(+b.dataset.v)));d.srv=v==st.opt.srv?null:v;save();render();break}
 case 'dsrv':st.opt.srv=Math.max(1,Math.min(40,st.opt.srv+(+b.dataset.v)));save();render();break;
 case 'reroll':reroll(b.dataset.k);break;
 case 'choose':choose(b.dataset.k);break;
 case 'swap':{const k=b.dataset.k;if(!st.ui.sel){st.ui.sel=k;render()}else if(st.ui.sel==k){st.ui.sel='';render()}else swapCells(st.ui.sel,k);break}
 case 'unsel':st.ui.sel='';render();break;
 case 'lock':{const c=cellOf(b.dataset.k);if(!c)break;if(c.d.lock[c.s])delete c.d.lock[c.s];else c.d.lock[c.s]=1;save();render();break}
 case 'info':{const d=dish(b.dataset.id);if(d)showInfo(d);break}
 case 'from':st.ui.from=b.dataset.v;save();render();break;
 case 'copylist':copy(listText());break;
 case 'unchk':{const sn=snap();st.chk={};save();render();undoT('Belgilar tozalandi',sn);break}
 case 'cat':st.ui.cat=b.dataset.v;save();render();break;
 case 'adddish':editDish(null);break;
 case 'fav':{const id=b.dataset.id;const i=st.favs.indexOf(id);if(i<0)st.favs.push(id);else st.favs.splice(i,1);save();render();break}
 case 'archive':archive(false);break;
 case 'hfav':{const x=st.hist.find(y=>y.id==b.dataset.id);if(x){x.fav=!x.fav;save();render()}break}
 case 'hdel':{const sn=snap();st.hist=st.hist.filter(y=>y.id!=b.dataset.id);save();render();undoT('Hafta tarixdan o‘chirildi',sn);break}
 case 'reuse':{const x=st.hist.find(y=>y.id==b.dataset.id);if(!x)break;const sn=snap();st.week.days=JSON.parse(JSON.stringify(x.days)).map(d=>Object.assign({srv:null,lock:{}},d));st.chk={};st.ui.tab='hafta';save();render();undoT('Menyu joriy haftaga ko‘chirildi',sn);break}
 case 'meal':{const v=b.dataset.v;const m=st.opt.meals;const i=m.indexOf(v);if(i<0)m.push(v);else if(m.length>1)m.splice(i,1);else{toast('Kamida bitta ovqat qolsin');break}save();render();break}
 case 'ml':{const v=+b.dataset.v;const m=st.opt.meatless;const i=m.indexOf(v);if(i<0)m.push(v);else m.splice(i,1);save();render();break}
 case 'salad':st.opt.salad=b.dataset.v;save();render();break;
 case 'resetprice':{const sn=snap();st.prices={};save();render();undoT('Narxlar asliga qaytdi',sn);break}
 case 'backup':copy(JSON.stringify({own:st.own,edits:st.edits,favs:st.favs,hist:st.hist,prices:st.prices,opt:st.opt}));break;
 }}
function onChange(e){const t=e.target,f=t.dataset&&t.dataset.f;if(!f)return;
 if(f=='chk'){const k=t.dataset.k;if(t.checked)st.chk[k]=1;else delete st.chk[k];save();render()}
 else if(f=='price'){const k=t.dataset.k;const raw=String(t.value||'').trim();if(!raw){delete st.prices[k];save();render();return}const v=pnum(raw);if(isNaN(v)||v<0){toast('Narx noto‘g‘ri');render();return}st.prices[k]=Math.round(v);save();render()}
 else if(f=='hide'){st.ui.hide=!!t.checked;save();render()}
 else if(f=='norep'){st.opt.norep=Math.max(1,Math.min(7,+t.value||3));save();render()}
 else if(f=='favw'){st.opt.favw=!!t.checked;save()}}
const qRender=debounce2(()=>{const box=$('mn-body');if(!box||st.ui.tab!='taomlar')return;const inp=document.activeElement;const had=inp&&inp.dataset&&inp.dataset.f=='q';const pos=had?inp.selectionStart:0;render();if(had){const i=el.querySelector('[data-f="q"]');if(i&&i.focus){i.focus();try{i.setSelectionRange(pos,pos)}catch(_){}}}},200);
function debounce2(fn,ms){let t;return()=>{clearTimeout(t);t=setTimeout(fn,ms)}}
function onInput(e){const t=e.target;if(t.dataset&&t.dataset.f=='q'){st.ui.q=t.value;save();qRender()}}

FI.app(K,{
 init(sec){init(sec)},
 onShow(){if(!el)return;st=load();render()},
 onHide(){st&&(st.ui.sel='');document.documentElement.classList.remove('mn-pr')},
 summary(){const s=load();const w=s.week;if(!w)return{value:'—',label:'menyu tuzing'};const i=dayDiff(pd(w.start),new Date());const all=allDishes(s);const nm=id=>(all.find(d=>d.id==id)||{}).name;
  if(i<0)return{value:'Keyingi hafta',label:wkRange(w)+' menyusi tayyor'};if(i>6)return{value:'Yangi hafta',label:'menyuni yangilang'};const d=w.days[i];const h=new Date().getHours();const s1=h<11?'n':h<16?'t':'k';const ord=[s1].concat(['t','k','n','y'].filter(x=>x!=s1));const sl=ord.find(x=>(d.m[x]||[]).length);
  const L=aggregate(weekItems(w,all,s.opt.srv));const done=L.filter(x=>s.chk[x.key]).length;
  return{value:sl?nm(d.m[sl][0])||'—':'Bo‘sh kun',label:(sl?'bugun '+slotT(sl).toLowerCase()+'ga':'bugun')+' · xarid '+done+'/'+L.length}},
 _t:{BUILTIN,SLOTS,GRPS,PRICES,toBase,aggregate,fmtQty,parseIng,genWeek,weekItems,costOf,rngOf,guessGrp,monday,seed,fix,allDishes,billQ}
});
})();
