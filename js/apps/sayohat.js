/* ====== Sayohat rejasi ====== */
(function(){'use strict';
const {S,$,esc,ds,pd,addD,dayDiff,num,som,pnum,uid,fdate,fshort,PAL,toast,modal,confirmBox,copy}=FI;
const K='sayohat';
const r2=x=>Math.round(x*100)/100;
const CURS=['UZS','USD','EUR','RUB','TRY','KZT','KGS','AED','SAR','CNY','GBP'];
const CNAME={UZS:'so‘m',USD:'AQSH dollari',EUR:'yevro',RUB:'rubl',TRY:'turk lirasi',KZT:'tenge',KGS:'som (Qirg‘iz)',AED:'dirham (BAA)',SAR:'riyol (Saudiya)',CNY:'yuan',GBP:'funt sterling'};
const RATES0={USD:12800,EUR:13900,RUB:145,TRY:380,KZT:25,KGS:147,AED:3490,SAR:3410,CNY:1780,GBP:16300};
const fmtC=(a,c)=>!c||c=='UZS'?som(a):num(r2(a))+' '+c;
const toSom=(a,c,R)=>!c||c=='UZS'?(+a||0):(+a||0)*(+((R||{})[c])||0);
const fromSom=(a,c,R)=>!c||c=='UZS'?a:((R||{})[c]?a/R[c]:0);
const BCATS=[['yol','Yo‘l va chiptalar'],['joy','Turar joy'],['ovqat','Ovqatlanish'],['trans','Mahalliy transport'],['eksk','Ekskursiya va kirish'],['sovga','Sovg‘a va xaridlar'],['aloqa','Aloqa va internet'],['boshqa','Boshqa']];
const BCOL={yol:'#1d6fb8',joy:'#8e44ad',ovqat:'#ff4f00',trans:'#0f8a8a',eksk:'#1f8a4c',sovga:'#d63384',aloqa:'#b7791f',boshqa:'#6b7280'};
const bcat=k=>(BCATS.find(c=>c[0]==k)||BCATS[BCATS.length-1])[1];
const PCATS=[['hujjat','Hujjatlar va pul'],['kiyim','Kiyim-kechak'],['gig','Gigiyena'],['elek','Elektronika'],['dori','Dori-darmon'],['ibodat','Ibodat'],['bola','Bola uchun'],['oziq','Yo‘l uchun ovqat'],['boshqa','Boshqa']];
const pcat=k=>(PCATS.find(c=>c[0]==k)||PCATS[PCATS.length-1])[1];
/* yuk shablonlari: 'toifa:nomi:soni' */
const TPL={
 asosiy:{t:'Asosiy',i:['hujjat:Pasport yoki ID-karta','hujjat:Chiptalar (elektron nusxa)','hujjat:Bank kartasi','hujjat:Naqd pul','kiyim:Ichki kiyim:3','kiyim:Paypoq:3','kiyim:Futbolka:2','kiyim:Shim','kiyim:Uy kiyimi','kiyim:Qulay poyabzal','gig:Tish cho‘tkasi va pasta','gig:Sovun / shampun','gig:Dezodorant','gig:Taroq','gig:Sochiq','elek:Telefon zaryadlovchisi','elek:Powerbank','elek:Quloqchin','dori:Shaxsiy dorilar','dori:Og‘riq qoldiruvchi','dori:Plastir','boshqa:Suv idishi','boshqa:Kichik ryukzak']},
 dengiz:{t:'Dengiz',i:['kiyim:Cho‘milish kiyimi:2','kiyim:Shippak','kiyim:Yengil ko‘ylak:2','kiyim:Shlyapa yoki kepka','gig:Quyoshdan himoya kremi','gig:Quyoshdan keyingi krem','boshqa:Quyosh ko‘zoynagi','boshqa:Plyaj sochig‘i','boshqa:Suv o‘tkazmaydigan telefon g‘ilofi','dori:Ichak buzilishiga qarshi dori']},
 tog:{t:'Tog‘',i:['kiyim:Issiq kurtka','kiyim:Trekking botinkasi','kiyim:Termo ichki kiyim','kiyim:Issiq paypoq:2','kiyim:Qo‘lqop','kiyim:Bosh kiyim','boshqa:Termos','boshqa:Fonar va zaxira batareya','boshqa:Yomg‘irpo‘sh','boshqa:Katta ryukzak','dori:Elastik bint','dori:Allergiyaga qarshi dori','oziq:Quruq meva va yong‘oq']},
 shahar:{t:'Shahar',i:['kiyim:Qulay krossovka','kiyim:Kechki chiqish uchun kiyim','boshqa:Soyabon','boshqa:Shahar xaritasi (oflayn)','elek:Kamera yoki fotoapparat','hujjat:Muzey chiptalari','boshqa:Kichik sumka']},
 xorij:{t:'Xorij',i:['hujjat:Xorijga chiqish pasporti','hujjat:Viza','hujjat:Sug‘urta polisi','hujjat:Mehmonxona broni (nusxa)','hujjat:Hujjatlar nusxasi (qog‘oz)','hujjat:Xorijiy valyuta','hujjat:Xalqaro bank kartasi','elek:Rozetka adapteri','elek:Roming yoki mahalliy SIM-karta','boshqa:Tarjimon ilovasi (oflayn)']},
 umra:{t:'Umra / Haj',i:['ibodat:Ehrom (2 qism):2','ibodat:Ehrom kamari','ibodat:Joynamoz','ibodat:Tasbeh','ibodat:Duo va manosik kitobchasi','ibodat:Qur’oni karim (kichik)','kiyim:Oq kiyim:2','kiyim:Ochiq shippak (ehrom uchun)','kiyim:Ro‘mol (ayollar uchun):2','gig:Hidsiz sovun va shampun','gig:Hidsiz nam salfetka','gig:Kichik qaychi va tirnoq olgich','boshqa:Zamzam uchun idish','boshqa:Ko‘krak sumkasi (hujjatlar uchun)','dori:Oyoq uchun krem','dori:Tomoq uchun pastilka','hujjat:Meningit emlash guvohnomasi']},
 bola:{t:'Bolali sayohat',i:['bola:Taglik','bola:Nam salfetka','bola:Bolalar ozuqasi','bola:Shisha va so‘rg‘ich','bola:Sevimli o‘yinchoq','bola:Almashtirish uchun kiyim:3','bola:Bolalar dorilari','bola:Termometr','bola:Aravacha yoki kenguru','bola:Planshet va multfilmlar','bola:Bolaning tug‘ilganlik guvohnomasi']},
 issiq:{t:'Issiq havo',i:['kiyim:Yengil kiyim:3','kiyim:Bosh kiyim','gig:Quyoshdan himoya kremi','boshqa:Quyosh ko‘zoynagi','boshqa:Yelpig‘ich']},
 sovuq:{t:'Sovuq havo',i:['kiyim:Qishki kurtka','kiyim:Sharf','kiyim:Qo‘lqop','kiyim:Issiq bosh kiyim','kiyim:Issiq paypoq:2','gig:Lab va qo‘l kremi']},
 yomgir:{t:'Yomg‘irli',i:['boshqa:Soyabon','kiyim:Yomg‘irpo‘sh','kiyim:Suv o‘tkazmaydigan poyabzal','boshqa:Hujjatlar uchun suvga chidamli papka']}};
const DOCT=[['pasport','Pasport / ID-karta'],['zagran','Xorijga chiqish pasporti'],['viza','Viza'],['chipta','Chipta'],['sugurta','Sug‘urta polisi'],['bron','Mehmonxona broni'],['guvoh','Haydovchilik guvohnomasi'],['tibbiy','Tibbiy ma’lumotnoma / emlash'],['boshqa','Boshqa hujjat']];
const doct=k=>(DOCT.find(c=>c[0]==k)||DOCT[DOCT.length-1])[1];
const CKIND=[['mehmonxona','Mehmonxona'],['gid','Gid'],['taksi','Taksi / haydovchi'],['qarindosh','Tanish / qarindosh'],['elchixona','Elchixona / konsullik'],['shoshilinch','Shoshilinch xizmat'],['boshqa','Boshqa']];
const ckind=k=>(CKIND.find(c=>c[0]==k)||CKIND[CKIND.length-1])[1];
const TABS=[['umumiy','Umumiy'],['reja','Kunlik reja'],['yuk','Yuk ro‘yxati'],['pul','Byudjet'],['hisob','Hisob-kitob'],['hujjat','Hujjat va aloqa']];

/* ---------- sof funksiyalar ---------- */
const T0=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
/* safar kunlari ro‘yxati (ko‘pi bilan 90 kun) */
function tripDays(tr){if(!tr.from)return[];const a=pd(tr.from),b=pd(tr.to||tr.from);const n=Math.min(90,Math.max(0,dayDiff(a,b)));const out=[];for(let i=0;i<=n;i++)out.push(ds(addD(a,i)));return out}
/* sanagich: before / during / after */
function countdown(tr,T){T=T||T0();if(!tr.from)return{k:'none',t:'Sana belgilanmagan',days:null};const a=pd(tr.from),b=pd(tr.to||tr.from);const da=dayDiff(T,a),db=dayDiff(T,b);
 if(da>0)return{k:'before',days:da,t:da==1?'Ertaga yo‘lga chiqasiz':da+' kun qoldi'};
 if(db>=0){const n=1-da;return{k:'during',days:n,t:'Safarning '+n+'-kuni',left:db}}
 return{k:'after',days:-db,t:'Safar tugagan ('+(-db)+' kun oldin)'}}
/* yuk ro‘yxati: tayyorlik */
function packProgress(pack,mode){const L=mode=='back'?pack.filter(i=>i.done):pack;const tot=L.length;const done=L.filter(i=>mode=='back'?i.back:i.done).length;return{tot,done,left:tot-done,pct:tot?Math.round(done/tot*100):0}}
/* shablonlarni qo‘shish (nomi bo‘yicha takrorlanmaydi) */
function mergePack(pack,keys){const have=new Set(pack.map(i=>i.name.trim().toLowerCase()));let added=0;const out=pack.slice();
 keys.forEach(k=>(TPL[k]?TPL[k].i:[]).forEach(s=>{const [cat,name,q]=s.split(':');const lk=name.toLowerCase();if(have.has(lk))return;have.add(lk);out.push({id:uid(),cat,name,qty:+q||1,done:false,back:false});added++}));return{pack:out,added}}
/* byudjet: toifalar bo‘yicha reja va sarf (so‘mda) */
function budget(tr,R){const o={};BCATS.forEach(([k])=>o[k]={plan:toSom((tr.plan||{})[k]||0,tr.cur,R),spent:0,n:0});
 (tr.exp||[]).forEach(e=>{const k=o[e.cat]?e.cat:'boshqa';o[k].spent+=toSom(e.a,e.cur,R);o[k].n++});
 let plan=0,spent=0;Object.values(o).forEach(x=>{plan+=x.plan;spent+=x.spent});return{cats:o,plan,spent,left:plan-spent}}
/* sayohatchilar balansi (so‘mda): musbat — unga qaytarilishi kerak */
function balances(tr,R){const ids=(tr.people||[]).map(p=>p.id);const b={},paid={},owe={};ids.forEach(id=>{b[id]=0;paid[id]=0;owe[id]=0});
 (tr.exp||[]).forEach(e=>{const a=Math.round(toSom(e.a,e.cur,R));if(!a)return;const w=(e.split||[]).filter(id=>ids.includes(id));const who=w.length?w:ids;if(!who.length)return;
  if(b[e.payer]!=null){b[e.payer]+=a;paid[e.payer]+=a}
  const base=Math.floor(a/who.length);let rest=a-base*who.length;who.forEach(id=>{const s=base+(rest>0?1:0);if(rest>0)rest--;b[id]-=s;owe[id]+=s})});
 (tr.tr||[]).forEach(t=>{const a=Math.round(toSom(t.a,t.cur,R));if(b[t.from]!=null)b[t.from]+=a;if(b[t.to]!=null)b[t.to]-=a});
 return{b,paid,owe}}
function settle(b){const cr=[],db=[];Object.keys(b).forEach(id=>{if(b[id]>0)cr.push([id,b[id]]);else if(b[id]<0)db.push([id,-b[id]])});const out=[];
 const srt=()=>{cr.sort((x,y)=>y[1]-x[1]);db.sort((x,y)=>y[1]-x[1])};srt();
 while(cr.length&&db.length){const c=cr[0],d=db[0],x=Math.min(c[1],d[1]);out.push({from:d[0],to:c[0],a:x});c[1]-=x;d[1]-=x;if(!c[1])cr.shift();if(!d[1])db.shift();srt()}return out}
/* hujjat muddati */
function docStatus(doc,tr,T){T=T||T0();if(!doc.exp)return{k:'none',t:''};const e=pd(doc.exp),d=dayDiff(T,e);
 if(d<0)return{k:'bad',t:'Muddati o‘tgan'};
 if(tr&&tr.to&&e<pd(tr.to))return{k:'bad',t:'Safar tugashidan oldin tugaydi'};
 if(tr&&tr.abroad&&(doc.type=='zagran'||doc.type=='pasport')&&tr.to&&dayDiff(pd(tr.to),e)<183)return{k:'warn',t:'Qaytgandan keyin 6 oydan kam qoladi'};
 if(d<=30)return{k:'warn',t:d+' kunda tugaydi'};return{k:'ok',t:'Amal qiladi'}}
/* reja matni */
function itinText(tr){const days=tripDays(tr);const L=[];L.push(tr.name+(tr.dest?' — '+tr.dest:''));if(tr.from)L.push(fdate(pd(tr.from))+(tr.to&&tr.to!=tr.from?' – '+fdate(pd(tr.to)):''));
 if((tr.people||[]).length)L.push('Sayohatchilar: '+tr.people.map(p=>p.name).join(', '));
 days.forEach((d,i)=>{const it=(tr.itin||[]).filter(x=>x.d==d).sort((a,b)=>(a.t||'99').localeCompare(b.t||'99'));L.push('');L.push((i+1)+'-kun, '+fdate(pd(d),true)+':');
  if(!it.length)L.push('  — bo‘sh kun');it.forEach(x=>L.push('  '+(x.t?x.t+' ':'')+x.place+(x.addr?' ('+x.addr+')':'')+(x.note?' — '+x.note:'')))});
 const C=(tr.contacts||[]);if(C.length){L.push('');L.push('Muhim aloqalar:');C.forEach(c=>L.push('  '+c.name+(c.phone?': '+c.phone:'')+(c.addr?', '+c.addr:'')))}
 return L.join('\n')}

/* ---------- ma’lumot ---------- */
function base(){return{v:1,trips:[],cur:'',rates:Object.assign({},RATES0),ui:{tab:'umumiy',pmode:'pack',hide:false,tpl:[],pq:''}}}
function sampleTrip(){const T=T0(),D=n=>ds(addD(T,n));const st=12;
 const P=['Men','Dilshod','Malika'].map(name=>({id:uid(),name}));const [m,d,k]=P.map(p=>p.id);
 const tr={id:uid(),name:'Samarqand–Buxoro',dest:'Samarqand, Buxoro',from:D(st),to:D(st+2),cur:'UZS',abroad:false,people:P,note:'Poyezd chiptalari olingan. Buxoroda mehmonxona eski shahar ichida.',itin:[],pack:[],plan:{yol:2400000,joy:1800000,ovqat:1200000,trans:300000,eksk:600000,sovga:500000},exp:[],tr:[],docs:[],contacts:[]};
 const I=(n,t,place,note,addr)=>tr.itin.push({id:uid(),d:D(st+n),t,place,note:note||'',addr:addr||'',done:false});
 I(0,'07:28','Afrosiyob poyezdi: Toshkent → Samarqand','Vagon 4, o‘rinlar 12–14');I(0,'10:00','Registon maydoni','Chipta kassada, gid bilan');I(0,'13:00','Tushlik: Samarqand oshi','');I(0,'15:00','Shohi Zinda majmuasi','Qulay poyabzal kiying');I(0,'17:30','Bibixonim masjidi va Siyob bozori','Non va holva olish');
 I(1,'09:00','Go‘ri Amir maqbarasi','');I(1,'11:00','Ulug‘bek rasadxonasi','');I(1,'16:10','Poyezd: Samarqand → Buxoro','');I(1,'19:30','Labi hovuz atrofida kechki ovqat','');
 I(2,'09:00','Ark qal’asi','');I(2,'11:00','Poi Kalon majmuasi','Minorani suratga olish');I(2,'13:00','Toqi Zargaron — hunarmandlar rastasi','Sovg‘alar');I(2,'16:00','Sitorai Mohi Xossa saroyi','Taksi kerak');I(2,'18:40','Poyezd: Buxoro → Toshkent','');
 tr.pack=mergePack([],['asosiy','shahar']).pack;tr.pack.slice(0,9).forEach(i=>i.done=true);
 const E=(name,cat,a,cur,payer,daysAgo,split)=>tr.exp.push({id:uid(),name,cat,a,cur,payer,d:D(-daysAgo),split:split||[]});
 E('Afrosiyob chiptalari (3 kishi)','yol',1350000,'UZS',m,10);E('Buxoro mehmonxonasi — avans','joy',50,'USD',d,6);E('Qaytish poyezdi chiptalari','yol',870000,'UZS',k,4);E('Gid xizmati (oldindan)','eksk',200000,'UZS',m,2,[m,k]);
 tr.docs=[{id:uid(),type:'pasport',name:'ID-karta',who:m,exp:D(900),done:true,note:''},{id:uid(),type:'pasport',name:'ID-karta',who:d,exp:D(400),done:true,note:''},{id:uid(),type:'pasport',name:'Pasport',who:k,exp:D(25),done:false,note:'Muddati tugayapti — yangilash kerak'},
  {id:uid(),type:'chipta',name:'Poyezd chiptalari',who:'',exp:'',done:true,note:'Telegramda saqlangan'},{id:uid(),type:'bron',name:'Mehmonxona broni (Buxoro)',who:'',exp:'',done:true,note:'Bron raqami: BX-2041'},{id:uid(),type:'sugurta',name:'Yo‘l sug‘urtasi',who:'',exp:'',done:false,note:''}];
 tr.contacts=[{id:uid(),kind:'mehmonxona',name:'Buxoro mehmonxonasi',phone:'+998 65 221 00 00',addr:'Eski shahar, Labi hovuz yaqini',note:'Kirish 14:00 dan'},{id:uid(),kind:'gid',name:'Anvar aka (gid)',phone:'+998 90 555 12 34',addr:'',note:'Registonda kutadi'},{id:uid(),kind:'shoshilinch',name:'Tez yordam',phone:'103',addr:'',note:''}];
 return tr}
function seed(){const s=base();const tr=sampleTrip();s.trips.push(tr);s.cur=tr.id;return s}
function fixTrip(t){t.id=t.id||uid();t.name=t.name||'Safar';['people','itin','pack','exp','tr','docs','contacts'].forEach(k=>{if(!Array.isArray(t[k]))t[k]=[]});t.plan=t.plan&&typeof t.plan=='object'?t.plan:{};t.cur=CURS.includes(t.cur)?t.cur:'UZS';if(!t.people.length)t.people.push({id:uid(),name:'Men'});return t}
function fix(s){const b=base();if(!s||typeof s!='object')return b;if(!Array.isArray(s.trips))s.trips=[];s.trips=s.trips.filter(Boolean).map(fixTrip);s.rates=Object.assign({},RATES0,s.rates||{});s.ui=Object.assign(b.ui,s.ui||{});if(!Array.isArray(s.ui.tpl))s.ui.tpl=[];
 if(!s.trips.some(t=>t.id==s.cur))s.cur=s.trips[0]?s.trips[0].id:'';return s}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=seed();S.set(K,n);return n}

/* ---------- ilova ---------- */
let st,el;
const save=()=>S.set(K,st);
const snap=()=>JSON.stringify(st);
const restore=s=>{st=fix(JSON.parse(s));save();render()};
const trip=()=>st.trips.find(t=>t.id==st.cur)||null;
const pName=(tr,id)=>((tr.people||[]).find(p=>p.id==id)||{name:'—'}).name;
const undoT=(msg,sn)=>toast(msg,{undo:()=>restore(sn)});

const CSS=`<style>
#sayohat .sy-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}
#sayohat .sy-bar select{flex:1 1 200px;width:auto}
#sayohat .sy-hero{border-radius:16px;padding:16px 18px;background:linear-gradient(120deg,color-mix(in srgb,var(--acc) 16%,var(--soft)),var(--soft));display:flex;flex-wrap:wrap;gap:10px 20px;justify-content:space-between;align-items:center;margin-bottom:14px}
#sayohat .sy-hero h3{margin:0;font-size:21px}
#sayohat .sy-cd{text-align:right}
#sayohat .sy-cd b{display:block;font-size:clamp(26px,5vw,38px);line-height:1;font-variant-numeric:tabular-nums;color:var(--acc2)}
#sayohat .sy-tabs{margin-bottom:14px;overflow-x:auto;max-width:100%;flex-wrap:nowrap}
#sayohat .sy-tabs button{flex:none}
#sayohat .sy-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px;margin-bottom:14px}
#sayohat .sy-st .stat b{font-size:clamp(17px,2vw,22px)}
#sayohat .sy-day{border:1px solid var(--line);border-radius:var(--r);margin-bottom:12px;overflow:hidden}
#sayohat .sy-dh{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;justify-content:space-between;background:var(--soft);padding:8px 12px}
#sayohat .sy-dh b{font-size:16px}
#sayohat .sy-dh.now{background:var(--accs)}
#sayohat .sy-it{display:grid;grid-template-columns:auto 58px minmax(0,1fr) auto;gap:4px 10px;align-items:start;padding:8px 12px;border-top:1px solid var(--line)}
#sayohat .sy-it .sy-t{font-variant-numeric:tabular-nums;font-weight:600;padding-top:1px}
#sayohat .sy-it.done .sy-pl{text-decoration:line-through;color:var(--mut)}
#sayohat .sy-pl{overflow-wrap:anywhere}
#sayohat .sy-pl small{display:block;color:var(--mut);font-size:13px}
#sayohat .sy-pk{columns:2 300px;column-gap:18px}
#sayohat .sy-pg{break-inside:avoid;margin-bottom:12px}
#sayohat .sy-pg h4{margin:4px 0;font-size:14px;color:var(--mut);display:flex;justify-content:space-between;gap:8px}
#sayohat .sy-pi{display:flex;align-items:center;gap:8px;border-bottom:1px solid var(--line);min-height:44px}
#sayohat .sy-pi label{flex:1;display:flex;align-items:center;gap:10px;min-height:44px;cursor:pointer;overflow-wrap:anywhere}
#sayohat .sy-pi.on label span{text-decoration:line-through;color:var(--mut)}
#sayohat .sy-q{font-size:13px;color:var(--mut);white-space:nowrap}
#sayohat .sy-add{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
#sayohat .sy-add input{flex:2 1 180px;width:auto}
#sayohat .sy-add select{flex:1 1 130px;width:auto}
#sayohat .sy-bc{display:grid;grid-template-columns:minmax(0,1fr) 130px;gap:6px 12px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}
#sayohat .sy-bc .track{grid-column:1/-1;height:8px}
#sayohat .sy-bc .track i{background:var(--c,var(--acc))}
#sayohat .sy-bc.over .track i{background:var(--bad)}
#sayohat .sy-bc input{min-height:38px!important;padding:6px 10px!important;text-align:right}
#sayohat .sy-ex{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)}
#sayohat .sy-ex .sy-exn{flex:1 1 200px;min-width:0}
#sayohat .sy-ex small{color:var(--mut);display:block;font-size:13px}
#sayohat .sy-am{font-variant-numeric:tabular-nums;font-weight:700;text-align:right}
#sayohat .sy-am small{font-weight:400}
#sayohat .sy-pp{display:inline-flex;align-items:center;gap:4px;background:var(--soft);border-radius:20px;padding:2px 4px 2px 12px;font-size:14px}
#sayohat .sy-pp button{min-height:30px;width:30px;font-size:17px}
#sayohat .sy-tr{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;padding:10px 12px;border-radius:12px;background:var(--soft);margin-bottom:8px}
#sayohat .sy-tr b{font-variant-numeric:tabular-nums}
#sayohat .sy-doc{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}
#sayohat .sy-doc small{display:block;font-size:13px;color:var(--mut)}
#sayohat .sy-b{display:inline-block;border-radius:20px;padding:1px 9px;font-size:12.5px;font-weight:600;background:var(--soft);color:var(--mut)}
#sayohat .sy-b.bad{background:color-mix(in srgb,var(--bad) 14%,transparent);color:var(--bad)}
#sayohat .sy-b.warn{background:color-mix(in srgb,var(--warn) 18%,transparent);color:var(--warn)}
#sayohat .sy-b.ok{background:color-mix(in srgb,var(--ok) 15%,transparent);color:var(--ok)}
#sayohat .sy-ct{border:1px solid var(--line);border-radius:12px;padding:10px 12px}
#sayohat .sy-ct a{font-weight:600}
#sayohat .sy-tl{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)}
#sayohat .sy-tl.on b{color:var(--acc2)}
#sayohat .sy-rt{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,150px),1fr));gap:8px}
#sayohat .sy-rt label{font-size:13px}
#sayohat .sy-warn{border-left:4px solid var(--warn);background:var(--soft);border-radius:10px;padding:8px 12px;margin:0 0 8px;font-size:14px}
#sayohat .sy-warn.bad{border-color:var(--bad)}
.sy-fm{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px}
.sy-fm .sy-w{grid-column:1/-1}
.sy-fm .sy-cks{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:4px 16px}
@media(max-width:520px){#sayohat .sy-it{grid-template-columns:auto 48px minmax(0,1fr)}#sayohat .sy-it .sy-ia{grid-column:2/-1}#sayohat .sy-bc{grid-template-columns:minmax(0,1fr) 110px}#sayohat .sy-cd{text-align:left}}
</style>`;

/* umumiy forma yordamchisi */
function fld(f,v){const id='sy-f-'+f.k;const val=v==null?'':v;let inp;
 if(f.t=='select')inp=`<select id="${id}" name="${f.k}">${f.o.map(([a,b])=>`<option value="${esc(a)}"${String(a)==String(val)?' selected':''}>${esc(b)}</option>`).join('')}</select>`;
 else if(f.t=='area')inp=`<textarea id="${id}" name="${f.k}" placeholder="${esc(f.ph||'')}" style="min-height:80px">${esc(val)}</textarea>`;
 else if(f.t=='check')return`<label class="ck${f.w?' sy-w':''}"><input type="checkbox" id="${id}" name="${f.k}"${val?' checked':''}>${esc(f.l)}</label>`;
 else inp=`<input id="${id}" name="${f.k}" type="${f.t=='num'?'text':f.t||'text'}"${f.t=='num'?' inputmode="decimal"':''} value="${esc(val)}" placeholder="${esc(f.ph||'')}" autocomplete="off">`;
 return`<label class="f${f.w?' sy-w':''}" for="${id}">${esc(f.l)}${inp}</label>`}
async function form(title,fields,v,opt){v=v||{};opt=opt||{};const body=`<div class="sy-fm">${fields.map(f=>f.html!=null?f.html:fld(f,v[f.k])).join('')}</div>`;
 const bt=(opt.del?[{label:'O‘chirish',value:'__del',cls:'danger'}]:[]).concat([{label:'Bekor qilish',value:null,cls:'ghost'},{label:opt.ok||'Saqlash',value:m=>{const o={__m:m};fields.forEach(f=>{if(!f.k)return;const x=m.querySelector('[name="'+f.k+'"]');if(!x)return;o[f.k]=f.t=='check'?!!x.checked:f.t=='num'?pnum(x.value):String(x.value||'').trim()});return o}}]);
 return modal(title,body,bt,{enter:true})}
const curOpts=()=>CURS.map(c=>[c,c+' — '+CNAME[c]]);

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Sayohat rejasi</h2><p class="sub">Kunlik reja, yuk ro‘yxati, byudjet, hisob-kitob, hujjatlar va muhim aloqalar — bitta joyda.</p></div>
  <div class="row tight"><button type="button" data-a="tnew">+ Yangi safar</button></div></div>
 <div class="sy-bar" id="sy-bar"></div><div id="sy-hero"></div>
 <div class="seg sy-tabs" id="sy-tabs" role="tablist" aria-label="Bo‘limlar"></div>
 <div id="sy-body" role="tabpanel"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);
 el.addEventListener('keydown',e=>{const b=e.target;if(!b||!b.closest||!b.closest('[role=tablist]'))return;if(e.key!='ArrowRight'&&e.key!='ArrowLeft')return;e.preventDefault();const i=TABS.findIndex(t=>t[0]==st.ui.tab);const n=TABS[(i+(e.key=='ArrowRight'?1:-1)+TABS.length)%TABS.length][0];st.ui.tab=n;save();render();const f=el.querySelector('[data-tab="'+n+'"]');if(f&&f.focus)f.focus()});
 render()}

function render(){if(!el)return;const tr=trip();
 $('sy-bar').innerHTML=st.trips.length?`<select data-f="cur" aria-label="Safarni tanlash">${st.trips.map(t=>`<option value="${t.id}"${t.id==st.cur?' selected':''}>${esc(t.name)}${t.from?' · '+esc(fshort(pd(t.from))):''}</option>`).join('')}</select>
  <button type="button" class="ghost sm" data-a="tedit">Tahrirlash</button><button type="button" class="ghost sm" data-a="tdup">Nusxa safar</button><button type="button" class="danger sm" data-a="tdel">O‘chirish</button>`:'';
 if(!tr){$('sy-hero').innerHTML='';$('sy-tabs').innerHTML='';$('sy-body').innerHTML=`<div class="empty">Hali safar yo‘q. <button type="button" class="link" data-a="tnew">Birinchi safarni qo‘shing</button> yoki <button type="button" class="link" data-a="sample">namunani yuklang</button>.</div>`;return}
 const cd=countdown(tr);
 $('sy-hero').innerHTML=`<div class="sy-hero"><div><h3>${esc(tr.name)}</h3><div class="muted small">${tr.dest?esc(tr.dest)+' · ':''}${tr.from?fdate(pd(tr.from))+(tr.to&&tr.to!=tr.from?' – '+fdate(pd(tr.to)):''):'sana belgilanmagan'}${tr.from?' · '+tripDays(tr).length+' kun':''}${tr.abroad?' · xorij':''}</div>
  <div class="chips" style="margin-top:8px">${tr.people.map((p,i)=>`<span class="tag" style="border-left:4px solid ${PAL[i%PAL.length]}">${esc(p.name)}</span>`).join('')}</div></div>
  <div class="sy-cd" aria-live="polite"><b>${cd.k=='before'?cd.days:cd.k=='during'?cd.days+'-kun':cd.k=='after'?'✓':'—'}</b><span class="muted small">${esc(cd.k=='before'?(cd.days==1?'kun — ertaga yo‘lga':'kun qoldi'):cd.t)}</span></div></div>`;
 $('sy-tabs').innerHTML=TABS.map(([k,l])=>`<button type="button" role="tab" data-tab="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}" tabindex="${st.ui.tab==k?0:-1}">${l}</button>`).join('');
 const V={umumiy:vMain,reja:vPlan,yuk:vPack,pul:vBudget,hisob:vSplit,hujjat:vDocs}[st.ui.tab]||vMain;
 $('sy-body').innerHTML=V(tr)}

/* ---------- Umumiy ---------- */
function vMain(tr){const R=st.rates,cd=countdown(tr),pp=packProgress(tr.pack,'pack'),B=budget(tr,R);const T=T0();
 const docs=tr.docs.map(d=>({d,s:docStatus(d,tr,T)}));const warn=docs.filter(x=>x.s.k=='bad'||x.s.k=='warn');const notReady=tr.docs.filter(d=>!d.done).length;
 const days=tripDays(tr);const todayS=ds(T);const nextDay=cd.k=='during'?todayS:cd.k=='before'?tr.from:'';
 const nx=nextDay?tr.itin.filter(i=>i.d==nextDay).sort((a,b)=>(a.t||'99').localeCompare(b.t||'99')):[];
 return`<div class="sy-st"><div class="stat hi"><small>Sanagich</small><b>${esc(cd.t)}</b></div>
  <div class="stat"><small>Yuk tayyor</small><b>${pp.pct} %</b><small>${pp.done} / ${pp.tot} ta narsa</small></div>
  <div class="stat"><small>Sarflandi / reja</small><b>${som(B.spent)}</b><small>reja ${som(B.plan)}${tr.cur!='UZS'?' · '+fmtC(fromSom(B.spent,tr.cur,R),tr.cur):''}</small></div>
  <div class="stat"><small>Hujjatlar</small><b>${tr.docs.length-notReady} / ${tr.docs.length}</b><small>${notReady?notReady+' tasi tayyor emas':'hammasi tayyor'}</small></div>
  <div class="stat"><small>Reja bandlari</small><b>${tr.itin.length} ta</b><small>${days.length} kun ichida</small></div></div>
 ${warn.map(x=>`<p class="sy-warn ${x.s.k}"><b>${esc(x.d.name||doct(x.d.type))}</b>${x.d.who?' ('+esc(pName(tr,x.d.who))+')':''}: ${esc(x.s.t)}</p>`).join('')}
 ${B.plan&&B.spent>B.plan?`<p class="sy-warn bad">Byudjetdan ${som(B.spent-B.plan)} oshib ketdi.</p>`:''}
 <div class="grid g2"><div class="box"><h3 style="margin-top:0">${cd.k=='during'?'Bugungi reja':'Birinchi kun rejasi'}</h3>
  ${nx.length?`<ul class="list">${nx.map(i=>`<li><b class="mono">${esc(i.t||'—')}</b><span>${esc(i.place)}</span></li>`).join('')}</ul>`:'<p class="muted">Reja hali yozilmagan.</p>'}
  <div class="row" style="margin-top:10px"><button type="button" class="ghost sm" data-tab="reja">Butun reja</button><button type="button" class="ghost sm" data-a="itcopy">Matnni nusxalash</button></div></div>
 <div class="box"><h3 style="margin-top:0">Sayohatchilar</h3><div class="chips">${tr.people.map(p=>`<span class="sy-pp">${esc(p.name)}<button type="button" class="x" data-a="prm" data-id="${p.id}" aria-label="${esc(p.name)} — olib tashlash">×</button></span>`).join('')}</div>
  <div class="sy-add"><input id="sy-pn" placeholder="Ism, masalan, Aziz" aria-label="Yangi sayohatchi ismi" autocomplete="off"><button type="button" class="sm" data-a="padd">Qo‘shish</button></div>
  <p class="muted small" style="margin:0">Xarajatlar shu odamlar orasida bo‘linadi.</p></div></div>
 ${tr.note?`<div class="card" style="margin-top:12px"><b>Izoh:</b> ${esc(tr.note)}</div>`:''}
 <h3>Barcha safarlar</h3>${st.trips.slice().sort((a,b)=>(b.from||'').localeCompare(a.from||'')).map(t=>{const c=countdown(t);return`<div class="sy-tl${t.id==st.cur?' on':''}"><div><b>${esc(t.name)}</b><br><span class="muted tiny">${t.from?fdate(pd(t.from)):'sanasiz'}${t.dest?' · '+esc(t.dest):''}</span></div><span class="sy-b ${c.k=='after'?'':c.k=='during'?'ok':'warn'}">${esc(c.t)}</span>${t.id==st.cur?'':`<button type="button" class="ghost sm" data-a="tpick" data-id="${t.id}">Ochish</button>`}</div>`}).join('')}`}

/* ---------- Kunlik reja ---------- */
function vPlan(tr){const days=tripDays(tr);const T=ds(T0());const out=tr.itin.filter(i=>!days.includes(i.d));
 const item=i=>`<div class="sy-it${i.done?' done':''}" data-id="${i.id}"><input type="checkbox" data-ck="it" data-id="${i.id}"${i.done?' checked':''} aria-label="${esc(i.place)} — bajarildi"><span class="sy-t">${esc(i.t||'—')}</span><span class="sy-pl">${esc(i.place)}${i.addr?`<small>${esc(i.addr)}</small>`:''}${i.note?`<small>${esc(i.note)}</small>`:''}</span>
  <span class="row tight sy-ia"><button type="button" class="ghost sm" data-a="iedit" data-id="${i.id}">Tahrirlash</button><button type="button" class="x" data-a="idel" data-id="${i.id}" aria-label="O‘chirish">×</button></span></div>`;
 const sorted=L=>L.slice().sort((a,b)=>(a.t||'99').localeCompare(b.t||'99'));
 return`<div class="row between" style="margin-bottom:10px"><span class="muted small">Har kun uchun vaqt, joy, manzil va izoh. Bajarilganini belgilab boring.</span>
  <div class="row tight"><button type="button" class="ghost sm" data-a="itcopy">Matnni nusxalash</button><button type="button" class="ghost sm" data-a="itclear">Belgilarni tozalash</button></div></div>
 ${days.length?days.map((d,n)=>{const L=sorted(tr.itin.filter(i=>i.d==d));return`<section class="sy-day"><div class="sy-dh${d==T?' now':''}"><b>${n+1}-kun · ${esc(fdate(pd(d),true))}</b><span class="row tight"><span class="muted tiny">${L.length} ta band</span><button type="button" class="sm" data-a="iadd" data-d="${d}">+ Band</button></span></div>${L.map(item).join('')||'<p class="muted small" style="margin:8px 12px">Bo‘sh kun — dam olish yoki erkin sayr.</p>'}</section>`}).join(''):'<div class="empty">Avval safar sanalarini belgilang.</div>'}
 ${out.length?`<section class="sy-day"><div class="sy-dh"><b>Safar sanalaridan tashqarida</b><span class="muted tiny">Sanani tahrirlang</span></div>${sorted(out).map(item).join('')}</section>`:''}`}

/* ---------- Yuk ro‘yxati ---------- */
function vPack(tr){const u=st.ui,mode=u.pmode,pp=packProgress(tr.pack,mode);const q=(u.pq||'').trim().toLowerCase();
 let L=mode=='back'?tr.pack.filter(i=>i.done):tr.pack;if(q)L=L.filter(i=>i.name.toLowerCase().includes(q));if(u.hide)L=L.filter(i=>!(mode=='back'?i.back:i.done));
 const groups=PCATS.map(([k,t])=>({k,t,L:L.filter(i=>(PCATS.some(c=>c[0]==i.cat)?i.cat:'boshqa')==k)})).filter(g=>g.L.length);
 return`<div class="row between" style="margin-bottom:10px"><div class="seg" role="group" aria-label="Rejim"><button type="button" data-a="pmode" data-v="pack" class="${mode=='pack'?'on':''}" aria-pressed="${mode=='pack'}">Yig‘ish</button><button type="button" data-a="pmode" data-v="back" class="${mode=='back'?'on':''}" aria-pressed="${mode=='back'}">Qaytishda: olib keldim</button></div>
  <label class="ck"><input type="checkbox" data-f="hide"${u.hide?' checked':''}>Belgilanganlarni yashirish</label></div>
 <div class="row" style="margin-bottom:6px"><b>${pp.done} / ${pp.tot}</b><span class="muted small">${mode=='back'?'narsa qaytib olib kelindi':'narsa joylandi'} · ${pp.pct} %</span></div>
 <div class="track" role="progressbar" aria-valuenow="${pp.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Tayyorlik"><i style="width:${pp.pct}%"></i></div>
 ${mode=='pack'?`<details${tr.pack.length?'':' open'}><summary>Aqlli shablonlar</summary><p class="muted small" style="margin-top:0">Safar turini va ob-havoni tanlang — mos narsalar qo‘shiladi (borlari takrorlanmaydi).</p>
  <div class="chips">${Object.entries(TPL).map(([k,v])=>`<button type="button" class="chip${u.tpl.includes(k)?' on':''}" data-a="tpl" data-k="${k}" aria-pressed="${u.tpl.includes(k)}">${esc(v.t)} <span class="muted tiny">${v.i.length}</span></button>`).join('')}</div>
  <div class="row" style="margin:10px 0"><button type="button" class="sm" data-a="tplapply"${u.tpl.length?'':' disabled'}>Tanlanganlarni qo‘shish</button></div></details>
 <div class="sy-add"><input id="sy-pin" placeholder="Narsa nomi, masalan, Zaryadlovchi" aria-label="Yangi narsa" autocomplete="off"><select id="sy-pc" aria-label="Toifa">${PCATS.map(([k,t])=>`<option value="${k}">${t}</option>`).join('')}</select><button type="button" class="sm" data-a="pinadd">Qo‘shish</button></div>`:'<p class="muted small">Qaytishdan oldin olib ketilgan narsalarni tekshiring — hech narsa mehmonxonada qolmasin.</p>'}
 <div class="sy-add"><input type="search" data-f="pq" value="${esc(u.pq||'')}" placeholder="Ro‘yxatdan qidirish" aria-label="Ro‘yxatdan qidirish"></div>
 ${groups.length?`<div class="sy-pk">${groups.map(g=>{const dn=g.L.filter(i=>mode=='back'?i.back:i.done).length;return`<div class="sy-pg"><h4><span>${esc(g.t)}</span><span>${dn}/${g.L.length}</span></h4>${g.L.map(i=>{const on=mode=='back'?i.back:i.done;return`<div class="sy-pi${on?' on':''}"><label><input type="checkbox" data-ck="${mode=='back'?'back':'pk'}" data-id="${i.id}"${on?' checked':''}><span>${esc(i.name)}</span></label>${i.qty>1?`<span class="sy-q">× ${i.qty}</span>`:''}${mode=='pack'?`<button type="button" class="ghost sm" data-a="pedit" data-id="${i.id}" aria-label="${esc(i.name)} — tahrirlash">✎</button><button type="button" class="x" data-a="pdel" data-id="${i.id}" aria-label="${esc(i.name)} — o‘chirish">×</button>`:''}</div>`}).join('')}</div>`}).join('')}</div>`:`<div class="empty">${mode=='back'?'Hali hech narsa joylanmagan.':'Ro‘yxat bo‘sh. Shablon tanlang yoki narsa qo‘shing.'}</div>`}
 <div class="row" style="margin-top:12px"><button type="button" class="ghost sm" data-a="preset">Belgilarni tozalash</button><button type="button" class="ghost sm" data-a="pcopy">Ro‘yxatni nusxalash</button>${mode=='pack'?'<button type="button" class="danger sm" data-a="pclear">Ro‘yxatni o‘chirish</button>':''}</div>`}

/* ---------- Byudjet ---------- */
function vBudget(tr){const R=st.rates,B=budget(tr,R),n=Math.max(1,tr.people.length);const other=tr.cur!='UZS';
 const ex=tr.exp.slice().sort((a,b)=>(b.d||'').localeCompare(a.d||''));
 return`<div class="sy-st"><div class="stat"><small>Reja</small><b>${som(B.plan)}</b>${other?`<small>${fmtC(fromSom(B.plan,tr.cur,R),tr.cur)}</small>`:''}</div>
  <div class="stat"><small>Sarflandi</small><b>${som(B.spent)}</b>${other?`<small>${fmtC(fromSom(B.spent,tr.cur,R),tr.cur)}</small>`:''}</div>
  <div class="stat${B.left<0?' hi':''}"><small>${B.left<0?'Oshib ketdi':'Qoldi'}</small><b>${som(Math.abs(B.left))}</b></div>
  <div class="stat"><small>Bir kishiga</small><b>${som(B.spent/n)}</b><small>${n} kishi · kuniga ${som(B.spent/n/Math.max(1,tripDays(tr).length))}</small></div></div>
 <h3 style="margin-top:4px">Toifalar bo‘yicha${other?` <span class="muted small">(reja ${esc(tr.cur)} da kiritiladi)</span>`:''}</h3>
 ${BCATS.map(([k,t])=>{const c=B.cats[k];const pc=c.plan?Math.min(100,c.spent/c.plan*100):c.spent?100:0;const pv=(tr.plan||{})[k]||'';return`<div class="sy-bc${c.plan&&c.spent>c.plan?' over':''}" style="--c:${BCOL[k]}"><div><b>${esc(t)}</b><br><span class="muted tiny">${som(c.spent)}${c.plan?' / '+som(c.plan):''}${c.n?' · '+c.n+' ta xarajat':''}</span></div>
  <input data-f="plan" data-k="${k}" inputmode="decimal" value="${pv?esc(num(pv)):''}" placeholder="Reja" aria-label="${esc(t)} — reja"><div class="track"><i style="width:${pc}%"></i></div></div>`}).join('')}
 <div class="row between" style="margin-top:18px"><h3 style="margin:0">Xarajatlar</h3><button type="button" class="sm" data-a="eadd">+ Xarajat</button></div>
 ${ex.length?ex.map(e=>{const w=(e.split||[]).length&&e.split.length<tr.people.length?e.split.map(id=>pName(tr,id)).join(', '):'hammaga';return`<div class="sy-ex"><div class="sy-exn"><b>${esc(e.name||bcat(e.cat))}</b><small>${esc(bcat(e.cat))} · ${e.d?fshort(pd(e.d)):''} · to‘ladi: ${esc(pName(tr,e.payer))} · ${esc(w)}</small></div>
  <div class="sy-am">${fmtC(e.a,e.cur)}${e.cur!='UZS'?`<small class="muted"><br>≈ ${som(toSom(e.a,e.cur,R))}</small>`:''}</div><span class="row tight"><button type="button" class="ghost sm" data-a="eedit" data-id="${e.id}">Tahrirlash</button><button type="button" class="x" data-a="edel" data-id="${e.id}" aria-label="O‘chirish">×</button></span></div>`}).join(''):'<div class="empty">Xarajat yo‘q. Chipta, mehmonxona, ovqat — hammasini shu yerga yozing.</div>'}
 <details><summary>Valyuta kurslari (1 birlik = so‘m)</summary><p class="muted small" style="margin-top:0">Taxminiy kurslar. Bank kursiga qarab o‘zgartiring — barcha hisoblar so‘mga shu kurs bilan o‘tkaziladi.</p>
  <div class="sy-rt">${CURS.filter(c=>c!='UZS').map(c=>`<label class="f">${c} · ${esc(CNAME[c])}<input data-f="rate" data-k="${c}" inputmode="decimal" value="${esc(num(st.rates[c]))}"></label>`).join('')}</div>
  <div class="row" style="margin:10px 0"><button type="button" class="ghost sm" data-a="rreset">Kurslarni asliga qaytarish</button></div></details>`}

/* ---------- Hisob-kitob ---------- */
function splitText(tr){const R=st.rates,{b,paid,owe}=balances(tr,R),pl=settle(b);const L=[tr.name+' — hisob-kitob'];
 tr.people.forEach(p=>L.push(p.name+': to‘ladi '+som(paid[p.id]||0)+', ulushi '+som(owe[p.id]||0)+', '+((b[p.id]||0)>0?'oladi '+som(b[p.id]):(b[p.id]||0)<0?'beradi '+som(-b[p.id]):'teng')));
 if((tr.tr||[]).length){L.push('');L.push('Qilingan o‘tkazmalar (hisobga olingan):');tr.tr.forEach(t=>L.push(pName(tr,t.from)+' → '+pName(tr,t.to)+': '+fmtC(t.a,t.cur)))}
 L.push('');L.push(pl.length?'Kim kimga:':'Hamma teng — o‘tkazma kerak emas.');pl.forEach(t=>L.push(pName(tr,t.from)+' → '+pName(tr,t.to)+': '+som(t.a)));return L.join('\n')}
function vSplit(tr){const R=st.rates,{b,paid,owe}=balances(tr,R),pl=settle(b);const mx=Math.max(1,...Object.values(b).map(Math.abs));
 return`<p class="muted small" style="margin-top:0">Har bir xarajat kim to‘lagani va kimlar orasida bo‘linishi bilan yoziladi. Chet el valyutasi so‘mga joriy kurs bilan o‘tkaziladi.</p>
 <div class="scroll"><table><tr><th>Sayohatchi</th><th class="n">To‘ladi</th><th class="n">Ulushi</th><th class="n">Balans</th></tr>
 ${tr.people.map(p=>{const v=b[p.id]||0;return`<tr><td>${esc(p.name)}</td><td class="n">${som(paid[p.id]||0)}</td><td class="n">${som(owe[p.id]||0)}</td><td class="n ${v>0?'ok':v<0?'bad':''}">${v>0?'+':v<0?'−':''}${som(Math.abs(v))}</td></tr>`}).join('')}</table></div>
 <div class="bars" style="margin:14px 0">${tr.people.map(p=>{const v=b[p.id]||0;return`<div class="bar"><span>${esc(p.name)}</span><div><i style="width:${Math.abs(v)/mx*100}%;background:${v<0?'var(--bad)':'var(--ok)'}"></i></div><span class="${v<0?'bad':'ok'}">${v<0?'beradi':v>0?'oladi':'teng'}</span></div>`}).join('')}</div>
 <h3>Kim kimga to‘laydi</h3>${pl.length?pl.map((t,i)=>`<div class="sy-tr"><b>${esc(pName(tr,t.from))}</b><span aria-hidden="true">→</span><b>${esc(pName(tr,t.to))}</b><span class="grow"></span><b>${som(t.a)}</b><button type="button" class="ghost sm" data-a="trdone" data-i="${i}">To‘landi deb belgilash</button></div>`).join(''):'<div class="empty">Hamma teng — hech kim hech kimga qarzdor emas.</div>'}
 ${tr.tr.length?`<h3>Qilingan o‘tkazmalar</h3><ul class="list">${tr.tr.map(t=>`<li><span class="grow">${esc(pName(tr,t.from))} → ${esc(pName(tr,t.to))} · ${t.d?fshort(pd(t.d)):''}</span><b>${fmtC(t.a,t.cur)}</b><button type="button" class="x" data-a="trdel" data-id="${t.id}" aria-label="O‘chirish">×</button></li>`).join('')}</ul>`:''}
 <div class="row" style="margin-top:12px"><button type="button" class="sm" data-a="splitcopy">Hisobni nusxalash</button></div>`}

/* ---------- Hujjat va aloqa ---------- */
function vDocs(tr){const T=T0();const ready=tr.docs.filter(d=>d.done).length;
 return`<div class="row between"><h3 style="margin:0">Hujjatlar <span class="muted small">${ready}/${tr.docs.length} tayyor</span></h3><button type="button" class="sm" data-a="dadd">+ Hujjat</button></div>
 <div class="chips" style="margin:10px 0" aria-label="Tez qo‘shish">${DOCT.slice(0,8).map(([k,t])=>`<button type="button" class="chip" data-a="dquick" data-k="${k}">+ ${esc(t)}</button>`).join('')}</div>
 <label class="ck"><input type="checkbox" data-f="abroad"${tr.abroad?' checked':''}>Xorijga safar (pasport 6 oylik qoidasi tekshiriladi)</label>
 ${tr.docs.length?tr.docs.map(d=>{const s=docStatus(d,tr,T);return`<div class="sy-doc"><input type="checkbox" data-ck="doc" data-id="${d.id}"${d.done?' checked':''} aria-label="${esc(d.name||doct(d.type))} — tayyor"><div><b>${esc(d.name||doct(d.type))}</b>${s.t?` <span class="sy-b ${s.k}">${esc(s.t)}</span>`:''}<small>${esc(doct(d.type))}${d.who?' · '+esc(pName(tr,d.who)):''}${d.exp?' · amal qilish muddati: '+fdate(pd(d.exp)):''}${d.note?' · '+esc(d.note):''}</small></div>
  <span class="row tight"><button type="button" class="ghost sm" data-a="dedit" data-id="${d.id}">Tahrirlash</button><button type="button" class="x" data-a="ddel" data-id="${d.id}" aria-label="O‘chirish">×</button></span></div>`}).join(''):'<div class="empty" style="margin-top:10px">Hujjat yo‘q.</div>'}
 <div class="row between" style="margin-top:22px"><h3 style="margin:0">Muhim aloqalar va manzillar</h3><button type="button" class="sm" data-a="cadd">+ Aloqa</button></div>
 ${tr.contacts.length?`<div class="grid g2" style="margin-top:10px">${tr.contacts.map(c=>`<div class="sy-ct"><div class="row between"><b>${esc(c.name)}</b><span class="tag">${esc(ckind(c.kind))}</span></div>${c.phone?`<a href="tel:${esc(c.phone.replace(/[^\d+]/g,''))}">${esc(c.phone)}</a>`:''}${c.addr?`<div class="small">${esc(c.addr)}</div>`:''}${c.note?`<div class="muted small">${esc(c.note)}</div>`:''}
  <div class="row tight" style="margin-top:6px"><button type="button" class="ghost sm" data-a="ccopy" data-id="${c.id}">Nusxalash</button><button type="button" class="ghost sm" data-a="cedit" data-id="${c.id}">Tahrirlash</button><button type="button" class="x" data-a="cdel" data-id="${c.id}" aria-label="O‘chirish">×</button></div></div>`).join('')}</div>`:'<div class="empty" style="margin-top:10px">Mehmonxona, gid, taksi va elchixona raqamlarini shu yerga yozing.</div>'}`}

/* ---------- hodisalar ---------- */
function onClick(e){const b=e.target.closest('[data-a],[data-tab]');if(!b)return;
 if(b.dataset.tab&&!b.dataset.a){st.ui.tab=b.dataset.tab;save();render();return}
 const a=b.dataset.a,id=b.dataset.id,tr=trip();
 if(a=='tnew'){editTrip(null);return}if(a=='sample'){const sn=snap();const t=sampleTrip();st.trips.push(t);st.cur=t.id;save();render();undoT('Namuna safar qo‘shildi',sn);return}
 if(!tr)return;
 const sn=snap();
 switch(a){
 case 'tedit':editTrip(tr);break;
 case 'tpick':st.cur=id;save();render();break;
 case 'tdup':{const c=JSON.parse(JSON.stringify(tr));c.id=uid();c.name=tr.name+' (nusxa)';c.exp=[];c.tr=[];c.pack.forEach(i=>{i.id=uid();i.done=false;i.back=false});c.itin.forEach(i=>{i.id=uid();i.done=false});c.docs.forEach(d=>{d.id=uid();d.done=false});st.trips.push(c);st.cur=c.id;save();render();undoT('Safar nusxalandi (xarajatlarsiz)',sn);break}
 case 'tdel':confirmBox(`"${tr.name}" safari va undagi barcha ma’lumot o‘chirilsinmi?`,'O‘chirish',true).then(ok=>{if(!ok)return;st.trips=st.trips.filter(t=>t.id!=tr.id);st.cur=st.trips[0]?st.trips[0].id:'';save();render();undoT('Safar o‘chirildi',sn)});break;
 case 'padd':{const i=$('sy-pn');const n=(i&&i.value||'').trim();if(!n){toast('Ismni yozing');break}if(tr.people.some(p=>p.name.toLowerCase()==n.toLowerCase())){toast('Bu ism bor');break}tr.people.push({id:uid(),name:n});save();render();break}
 case 'prm':{if(tr.people.length<2){toast('Kamida bitta sayohatchi qolishi kerak');break}if(tr.exp.some(x=>x.payer==id||(x.split||[]).includes(id))||tr.tr.some(t=>t.from==id||t.to==id)){toast('Bu odam xarajatlarda bor — avval xarajatlarni o‘zgartiring');break}tr.people=tr.people.filter(p=>p.id!=id);save();render();undoT('Olib tashlandi',sn);break}
 case 'iadd':editItem(tr,null,b.dataset.d);break;
 case 'iedit':editItem(tr,tr.itin.find(x=>x.id==id));break;
 case 'idel':tr.itin=tr.itin.filter(x=>x.id!=id);save();render();undoT('Band o‘chirildi',sn);break;
 case 'itcopy':copy(itinText(tr));break;
 case 'itclear':tr.itin.forEach(i=>i.done=false);save();render();break;
 case 'pmode':st.ui.pmode=b.dataset.v;save();render();break;
 case 'tpl':{const k=b.dataset.k;st.ui.tpl=st.ui.tpl.includes(k)?st.ui.tpl.filter(x=>x!=k):st.ui.tpl.concat(k);save();render();break}
 case 'tplapply':{const r=mergePack(tr.pack,st.ui.tpl);tr.pack=r.pack;st.ui.tpl=[];save();render();undoT(r.added?r.added+' ta narsa qo‘shildi':'Yangi narsa yo‘q — hammasi ro‘yxatda bor',sn);break}
 case 'pinadd':{const i=$('sy-pin'),c=$('sy-pc');const n=(i&&i.value||'').trim();if(!n){toast('Narsa nomini yozing');break}tr.pack.push({id:uid(),cat:(c&&c.value)||'boshqa',name:n,qty:1,done:false,back:false});save();render();const f=$('sy-pin');if(f&&f.focus)f.focus();break}
 case 'pedit':editPack(tr,tr.pack.find(x=>x.id==id));break;
 case 'pdel':tr.pack=tr.pack.filter(x=>x.id!=id);save();render();undoT('O‘chirildi',sn);break;
 case 'preset':tr.pack.forEach(i=>{if(st.ui.pmode=='back')i.back=false;else{i.done=false;i.back=false}});save();render();undoT('Belgilar tozalandi',sn);break;
 case 'pclear':confirmBox('Butun yuk ro‘yxati o‘chirilsinmi?','O‘chirish',true).then(ok=>{if(!ok)return;tr.pack=[];save();render();undoT('Ro‘yxat o‘chirildi',sn)});break;
 case 'pcopy':copy(tr.name+' — yuk ro‘yxati\n'+PCATS.map(([k,t])=>{const L=tr.pack.filter(i=>(PCATS.some(c=>c[0]==i.cat)?i.cat:'boshqa')==k);return L.length?t+':\n'+L.map(i=>(i.done?'[x] ':'[ ] ')+i.name+(i.qty>1?' × '+i.qty:'')).join('\n'):''}).filter(Boolean).join('\n\n'));break;
 case 'eadd':editExp(tr,null);break;
 case 'eedit':editExp(tr,tr.exp.find(x=>x.id==id));break;
 case 'edel':tr.exp=tr.exp.filter(x=>x.id!=id);save();render();undoT('Xarajat o‘chirildi',sn);break;
 case 'rreset':st.rates=Object.assign({},RATES0);save();render();undoT('Kurslar asliga qaytdi',sn);break;
 case 'trdone':{const pl=settle(balances(tr,st.rates).b);const t=pl[+b.dataset.i];if(!t)break;tr.tr.push({id:uid(),from:t.from,to:t.to,a:t.a,cur:'UZS',d:ds(T0())});save();render();undoT(pName(tr,t.from)+' → '+pName(tr,t.to)+': '+som(t.a)+' yozildi',sn);break}
 case 'trdel':tr.tr=tr.tr.filter(t=>t.id!=id);save();render();undoT('O‘tkazma o‘chirildi',sn);break;
 case 'splitcopy':copy(splitText(tr));break;
 case 'dadd':editDoc(tr,null);break;
 case 'dquick':{const k=b.dataset.k;tr.docs.push({id:uid(),type:k,name:doct(k),who:'',exp:'',done:false,note:''});save();render();undoT(doct(k)+' qo‘shildi',sn);break}
 case 'dedit':editDoc(tr,tr.docs.find(x=>x.id==id));break;
 case 'ddel':tr.docs=tr.docs.filter(x=>x.id!=id);save();render();undoT('Hujjat o‘chirildi',sn);break;
 case 'cadd':editContact(tr,null);break;
 case 'cedit':editContact(tr,tr.contacts.find(x=>x.id==id));break;
 case 'cdel':tr.contacts=tr.contacts.filter(x=>x.id!=id);save();render();undoT('Aloqa o‘chirildi',sn);break;
 case 'ccopy':{const c=tr.contacts.find(x=>x.id==id);if(c)copy([c.name,c.phone,c.addr,c.note].filter(Boolean).join('\n'));break}
 }}
function onChange(e){const t=e.target,f=t.dataset&&t.dataset.f,ck=t.dataset&&t.dataset.ck,tr=trip();
 if(f=='cur'){st.cur=t.value;save();render();return}
 if(!tr)return;
 if(ck){const id=t.dataset.id;const L=ck=='it'?tr.itin:ck=='doc'?tr.docs:tr.pack;const x=L.find(i=>i.id==id);if(!x)return;
  if(ck=='back')x.back=!!t.checked;else x.done=!!t.checked;if(ck=='pk'&&!x.done)x.back=false;save();render();return}
 if(f=='hide'){st.ui.hide=!!t.checked;save();render()}
 else if(f=='abroad'){tr.abroad=!!t.checked;save();render()}
 else if(f=='plan'){const v=pnum(t.value);tr.plan[t.dataset.k]=isNaN(v)||v<0?0:v;save();render()}
 else if(f=='rate'){const v=pnum(t.value);if(isNaN(v)||v<=0){toast('Kurs musbat son bo‘lishi kerak');render();return}st.rates[t.dataset.k]=v;save();render()}}
function onInput(e){const t=e.target;if(t.dataset&&t.dataset.f=='pq'){st.ui.pq=t.value;save();clearTimeout(onInput._t);onInput._t=setTimeout(()=>{render();const f=el.querySelector('[data-f="pq"]');if(f&&f.focus){f.focus();try{f.setSelectionRange(f.value.length,f.value.length)}catch(_){}}},250)}}

/* ---------- dialoglar ---------- */
async function editTrip(tr){const isNew=!tr;const v=tr?Object.assign({},tr,{people:tr.people.map(p=>p.name).join(', ')}):{name:'',dest:'',from:ds(addD(T0(),14)),to:ds(addD(T0(),17)),cur:'UZS',abroad:false,people:'Men',note:''};
 const r=await form(isNew?'Yangi safar':'Safarni tahrirlash',[{k:'name',l:'Nomi',ph:'Masalan, Istanbul sayohati',w:1},{k:'dest',l:'Manzil',ph:'Shahar, mamlakat'},{k:'cur',l:'Asosiy valyuta',t:'select',o:curOpts()},{k:'from',l:'Ketish sanasi',t:'date'},{k:'to',l:'Qaytish sanasi',t:'date'},
  ...(isNew?[{k:'people',l:'Sayohatchilar (vergul bilan)',ph:'Men, Aziz, Laylo',w:1}]:[]),{k:'abroad',l:'Xorijga safar',t:'check',w:1},{k:'note',l:'Izoh',t:'area',w:1}],v);
 if(!r||r=='__del')return;if(!r.name){toast('Safar nomini yozing');return}if(r.from&&r.to&&r.to<r.from){toast('Qaytish sanasi ketishdan oldin bo‘lmasin');return}
 const sn=snap();
 if(isNew){const ppl=(r.people||'Men').split(',').map(s=>s.trim()).filter(Boolean).filter((s,i,a)=>a.findIndex(x=>x.toLowerCase()==s.toLowerCase())==i).map(name=>({id:uid(),name}));
  const t=fixTrip({id:uid(),name:r.name,dest:r.dest,from:r.from,to:r.to||r.from,cur:r.cur,abroad:r.abroad,note:r.note,people:ppl});st.trips.push(t);st.cur=t.id;st.ui.tab='umumiy'}
 else Object.assign(tr,{name:r.name,dest:r.dest,from:r.from,to:r.to||r.from,cur:r.cur,abroad:r.abroad,note:r.note});
 save();render();undoT(isNew?'Safar yaratildi':'Saqlandi',sn)}
async function editItem(tr,it,d){const isNew=!it;const days=tripDays(tr);if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))d='';const v=it||{d:d||days[0]||'',t:'',place:'',addr:'',note:''};
 const dOpts=days.map((x,i)=>[x,(i+1)+'-kun · '+fdate(pd(x))]);if(v.d&&!days.includes(v.d))dOpts.push([v.d,fdate(pd(v.d))]);
 const r=await form(isNew?'Yangi band':'Bandni tahrirlash',[{k:'d',l:'Kun',t:'select',o:dOpts.length?dOpts:[['','—']]},{k:'t',l:'Vaqt',t:'time'},{k:'place',l:'Joy yoki ish',ph:'Masalan, Registon maydoni',w:1},{k:'addr',l:'Manzil',ph:'Ixtiyoriy',w:1},{k:'note',l:'Izoh',ph:'Chipta, kiyim, uchrashuv…',w:1}],v,{del:!isNew});
 if(!r)return;const sn=snap();if(r=='__del'){tr.itin=tr.itin.filter(x=>x!==it);save();render();undoT('Band o‘chirildi',sn);return}
 if(!r.place){toast('Joy yoki ishni yozing');return}
 if(isNew)tr.itin.push({id:uid(),d:r.d,t:r.t,place:r.place,addr:r.addr,note:r.note,done:false});else Object.assign(it,{d:r.d,t:r.t,place:r.place,addr:r.addr,note:r.note});save();render();undoT('Saqlandi',sn)}
async function editPack(tr,it){if(!it)return;const r=await form('Narsani tahrirlash',[{k:'name',l:'Nomi',w:1},{k:'cat',l:'Toifa',t:'select',o:PCATS},{k:'qty',l:'Soni',t:'num'}],it,{del:true});
 if(!r)return;const sn=snap();if(r=='__del'){tr.pack=tr.pack.filter(x=>x!==it);save();render();undoT('O‘chirildi',sn);return}
 if(!r.name){toast('Nomini yozing');return}Object.assign(it,{name:r.name,cat:r.cat,qty:Math.max(1,Math.round(r.qty)||1)});save();render()}
async function editExp(tr,e){const isNew=!e;const v=e||{name:'',cat:'ovqat',a:'',cur:tr.cur,payer:tr.people[0].id,d:ds(T0()),split:[]};
 const sp=(v.split||[]).length?v.split:tr.people.map(p=>p.id);
 const r=await form(isNew?'Yangi xarajat':'Xarajatni tahrirlash',[{k:'name',l:'Nima uchun',ph:'Masalan, Kechki ovqat',w:1},{k:'a',l:'Summa',t:'num'},{k:'cur',l:'Valyuta',t:'select',o:curOpts()},{k:'cat',l:'Toifa',t:'select',o:BCATS},{k:'d',l:'Sana',t:'date'},{k:'payer',l:'Kim to‘ladi',t:'select',o:tr.people.map(p=>[p.id,p.name])},
  {html:`<fieldset class="sy-cks" style="border:0;padding:0;margin:0"><legend class="muted small">Kimlar orasida bo‘linadi</legend>${tr.people.map(p=>`<label class="ck"><input type="checkbox" name="sp" value="${p.id}"${sp.includes(p.id)?' checked':''}>${esc(p.name)}</label>`).join('')}</fieldset>`}],Object.assign({},v,{a:v.a===''?'':num(v.a)}),{del:!isNew});
 if(!r)return;const sn=snap();if(r=='__del'){tr.exp=tr.exp.filter(x=>x!==e);save();render();undoT('Xarajat o‘chirildi',sn);return}
 if(!(r.a>0)){toast('Summani to‘g‘ri kiriting');return}
 const boxes=[...(r.__m.querySelectorAll('input[name="sp"]')||[])];let split=boxes.filter(x=>x.checked).map(x=>x.value);if(boxes.length&&!split.length){toast('Kamida bitta odamni tanlang');return}if(split.length==tr.people.length)split=[];
 const o={name:r.name,a:r.a,cur:r.cur,cat:r.cat,d:r.d,payer:r.payer,split};if(isNew)tr.exp.push(Object.assign({id:uid()},o));else Object.assign(e,o);save();render();undoT('Saqlandi',sn)}
async function editDoc(tr,d){const isNew=!d;const v=d||{type:'pasport',name:'',who:'',exp:'',done:false,note:''};
 const r=await form(isNew?'Yangi hujjat':'Hujjatni tahrirlash',[{k:'type',l:'Turi',t:'select',o:DOCT},{k:'name',l:'Nomi',ph:'Masalan, Turkiya vizasi'},{k:'who',l:'Kimniki',t:'select',o:[['','Umumiy']].concat(tr.people.map(p=>[p.id,p.name]))},{k:'exp',l:'Amal qilish muddati',t:'date'},{k:'note',l:'Izoh (raqam, joyi)',w:1},{k:'done',l:'Tayyor',t:'check',w:1}],v,{del:!isNew});
 if(!r)return;const sn=snap();if(r=='__del'){tr.docs=tr.docs.filter(x=>x!==d);save();render();undoT('Hujjat o‘chirildi',sn);return}
 const o={type:r.type,name:r.name||doct(r.type),who:r.who,exp:r.exp,note:r.note,done:r.done};if(isNew)tr.docs.push(Object.assign({id:uid()},o));else Object.assign(d,o);save();render();undoT('Saqlandi',sn)}
async function editContact(tr,c){const isNew=!c;const v=c||{kind:'mehmonxona',name:'',phone:'',addr:'',note:''};
 const r=await form(isNew?'Yangi aloqa':'Aloqani tahrirlash',[{k:'name',l:'Nomi yoki ism',w:1},{k:'kind',l:'Turi',t:'select',o:CKIND},{k:'phone',l:'Telefon',t:'tel'},{k:'addr',l:'Manzil',w:1},{k:'note',l:'Izoh',w:1}],v,{del:!isNew});
 if(!r)return;const sn=snap();if(r=='__del'){tr.contacts=tr.contacts.filter(x=>x!==c);save();render();undoT('Aloqa o‘chirildi',sn);return}
 if(!r.name){toast('Nomini yozing');return}const o={kind:r.kind,name:r.name,phone:r.phone,addr:r.addr,note:r.note};if(isNew)tr.contacts.push(Object.assign({id:uid()},o));else Object.assign(c,o);save();render();undoT('Saqlandi',sn)}

FI.app(K,{
 init,
 onShow(){if(!el)return;st=load();render()},
 summary(){const s=load();const T=T0();const up=s.trips.map(t=>({t,c:countdown(t,T)})).filter(x=>x.c.k=='before'||x.c.k=='during').sort((a,b)=>(a.c.k=='during'?-1:0)-(b.c.k=='during'?-1:0)||a.c.days-b.c.days)[0];
  if(up){const pp=packProgress(up.t.pack,'pack');return up.c.k=='during'?{value:up.c.days+'-kun',label:up.t.name+' · safardasiz'}:{value:up.c.days+' kun',label:up.t.name+' safarigacha · yuk '+pp.pct+' % tayyor'}}
  return{value:s.trips.length+' ta',label:s.trips.length?'safar · yaqin rejalar yo‘q':'safar rejasi tuzing'}},
 _t:{tripDays,countdown,packProgress,mergePack,budget,balances,settle,docStatus,itinText,toSom,fromSom,fmtC,seed,fix,TPL,RATES0}
});
})();
