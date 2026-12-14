/* ====== Retseptlar ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,dayDiff,num,pnum,uid,cap,fdate,fshort,debounce,toast,modal,confirmBox,copy}=FI;
const K='retsept';
const CATS=['Birinchi taom','Ikkinchi taom','Salat','Shirinlik','Non va pishiriq','Ichimlik'];
const CCOL=['#c62828','#ff4f00','#1f8a4c','#d63384','#b7791f','#1d6fb8'];
const TB='ta’bga ko‘ra';
const UNITS=['g','kg','ml','l','dona','osh qoshiq','choy qoshiq','stakan','chimdim','bosh','bog‘',TB];
const UA={gr:'g',gramm:'g',gram:'g',kilogramm:'kg',kilo:'kg',litr:'l',ltr:'l',millilitr:'ml',ta:'dona',dona:'dona',sht:'dona','osh qoshiq':'osh qoshiq','o.q.':'osh qoshiq','choy qoshiq':'choy qoshiq','ch.q.':'choy qoshiq',stakan:'stakan',chimdim:'chimdim',bosh:'bosh',bog:'bog‘','bog‘':'bog‘'};
const normU=u=>{u=String(u||'').trim().toLowerCase().replace(/[‘’'`]/g,'‘');if(!u)return'';return UNITS.find(x=>x==u)||UA[u]||UA[u.replace(/‘/g,'')]||u};
const nkey=s=>String(s||'').toLowerCase().replace(/[‘’'`ʻʼ]/g,'‘').replace(/\(.*?\)/g,'').replace(/\s+/g,' ').trim();
const STAPLE=/^(tuz|suv|iliq suv|qora murch|murch|zira|ziravor|shakar)\b/;

/* ---------- miqdor ---------- */
const rnd=(x,s)=>Math.round(x/s)*s;
function normQ(q,u){if(u=='g'&&q>=1000)return[q/1000,'kg'];if(u=='ml'&&q>=1000)return[q/1000,'l'];if(u=='kg'&&q<1)return[q*1000,'g'];if(u=='l'&&q<1)return[q*1000,'ml'];return[q,u]}
function fmtQ(q,u){if(!(q>0)||u==TB)return u==TB||!u?TB:'';[q,u]=normQ(q,u);
 if(u=='g'||u=='ml')q=q>=100?rnd(q,10):q>=20?rnd(q,5):Math.max(1,Math.round(q));
 else if(u=='kg'||u=='l')q=Math.round(q*100)/100;
 else if(['dona','bosh','bog‘'].includes(u))q=Math.max(.5,rnd(q,.5));
 else q=Math.max(.25,rnd(q,.25));
 return num(q)+' '+u}
const scale=(q,from,to)=>q>0&&from>0?q*to/from:q;
function scaleIngs(r,por){return r.ings.map(i=>Object.assign({},i,{q:scale(i.q,r.por,por)}))}
/* qatorlar: "Guruch — 1 kg", "Tuz — ta’bga ko‘ra" */
function parseIng(line){line=String(line||'').trim().replace(/^[-•*]\s*/,'');if(!line)return null;
 const m=line.match(/^(.+?)\s*(?:\s[—–-]\s|:)\s*(.*)$/);let n=line,rest='';if(m){n=m[1].trim();rest=m[2].trim()}
 else{const t=line.match(/^(.+?)\s+(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?\s*[^\d]*)$/);if(t){n=t[1].trim();rest=t[2].trim()}}
 const r=rest.match(/^(\d+(?:[.,]\d+)?)(?:\s*\/\s*(\d+))?\s*(.*)$/);
 if(r){let q=pnum(r[1]);if(r[2])q=q/(+r[2]||1);return{n,q,u:normU(r[3])||'dona'}}
 return{n,q:0,u:TB}}
const ingLine=i=>i.n+' — '+(i.q>0?num(Math.round(i.q*1000)/1000)+' '+i.u:TB);
function parseStep(line){line=String(line||'').trim().replace(/^\d+[.)]\s*/,'');if(!line)return null;
 const m=line.match(/^(.*?)\s*\|\s*(\d+(?:[.,]\d+)?)\s*(?:daq\w*)?$/);if(m)return{t:m[1].trim(),min:pnum(m[2])||0};return{t:line,min:0}}
const stepLine=s=>s.t+(s.min?' | '+s.min:'');
/* uyda bor masalliqlar bo‘yicha moslik */
function matchScore(r,have,skipStaple){const H=have.map(nkey).filter(Boolean);const L=r.ings.filter(i=>!(skipStaple&&STAPLE.test(nkey(i.n))));
 if(!L.length)return{p:0,has:[],miss:[]};const has=[],miss=[];
 L.forEach(i=>{const k=nkey(i.n),w=k.split(' ');const ok=H.some(h=>k.includes(h)||(w[0].length>2&&h.includes(w[0]))||w.some(x=>x.length>3&&h.length>3&&x.slice(0,5)==h.slice(0,5)));(ok?has:miss).push(i.n)});
 return{p:has.length/L.length,has,miss}}
/* bir nechta retsept uchun umumiy xarid ro‘yxati */
function shopList(items,skipStaple){const M=new Map();
 items.forEach(({r,por})=>scaleIngs(r,por).forEach(i=>{if(skipStaple&&STAPLE.test(nkey(i.n)))return;let q=i.q,u=i.u;if(u=='kg'){q*=1000;u='g'}if(u=='l'){q*=1000;u='ml'}
  const k=nkey(i.n)+'|'+u;const x=M.get(k)||{n:i.n,q:0,u};x.q+=q>0?q:0;M.set(k,x)}));
 return[...M.values()]}

/* ---------- namuna retseptlar ---------- */
const I=(s)=>s.split('\n').map(parseIng).filter(Boolean),ST=(s)=>s.split('\n').map(parseStep).filter(Boolean);
function seed(){const R=(n,cat,por,time,tags,ings,steps,o)=>Object.assign({id:uid(),n,cat,por,time,tags,ings:I(ings),steps:ST(steps),fav:false,rate:0,last:'',cooked:[],note:''},o||{});
 const d=k=>ds(new Date(Date.now()-k*864e5));
 return{v:1,ui:{tab:'list',q:'',cat:'',sort:'name',fav:false,sel:'',have:'',skip:true,shop:{},snd:true},
 recipes:[
 R('Osh (palov)','Ikkinchi taom',6,150,['milliy','bayram','go‘shtli'],`Guruch (devzira) — 1 kg
Mol yoki qo‘y go‘shti — 1 kg
Sabzi — 1 kg
Piyoz — 2 dona
O‘simlik yog‘i — 250 ml
Sarimsoq — 2 bosh
No‘xat (ivitilgan) — 150 g
Quruq qizil qalampir — 1 dona
Zira — 1 choy qoshiq
Tuz — 1,5 osh qoshiq
Suv — 1,5 l`,`Guruchni bir necha marta yuvib, iliq tuzli suvda ivitib qo‘ying. No‘xatni oldindan ivitib qo‘ygan bo‘ling. | 60
Go‘shtni yirik bo‘laklarga, piyozni yarim halqa, sabzini somoncha shaklida to‘g‘rang.
Qozonda yog‘ni tutun chiqquncha qizdiring, go‘shtni solib qizarguncha qovuring. | 10
Piyozni qo‘shib, oltinrang tusga kirguncha qovuring. | 5
Sabzini soling va yumshaguncha vaqti-vaqti bilan aralashtirib qovuring. | 10
Masalliqni yopguncha suv quying, no‘xat, butun sarimsoq, qalampir, zira va tuzni soling. Past olovda zirvakni damlang. | 40
Guruch suvini to‘kib, zirvak ustiga tekis yoying. Guruchdan 1,5–2 sm baland qilib qaynoq suv quying va suv singguncha baland olovda qaynating. | 15
Guruchni o‘rtaga to‘plab, cho‘p bilan teshiklar oching, qopqog‘ini yopib past olovda dimlang. | 25
Oshni aralashtirib, go‘sht va sarimsoqni ustiga qo‘yib suzing. Achchiq-chuchuk bilan torting.`,{fav:true,rate:5,last:d(6),cooked:[d(34),d(20),d(6)],note:'Juma kunlari mehmonlar uchun. Guruchni devzira olgan ma’qul.'}),
 R('Mastava','Birinchi taom',6,75,['milliy','suyuq','go‘shtli'],`Mol go‘shti — 400 g
Guruch — 200 g
Kartoshka — 3 dona
Sabzi — 2 dona
Piyoz — 2 dona
Pomidor — 2 dona
Bulg‘or qalampiri — 1 dona
O‘simlik yog‘i — 80 ml
Suv — 2,5 l
Tuz — 1 osh qoshiq
Zira — 1 chimdim
Qatiq — 200 ml
Ko‘kat — 1 bog‘`,`Go‘shtni mayda bo‘laklarga, sabzavotlarni kubik shaklida to‘g‘rang. Guruchni yuvib qo‘ying.
Qozonda yog‘ni qizdirib, go‘shtni qizarguncha qovuring. | 8
Piyoz, sabzi, bulg‘or qalampiri va pomidorni ketma-ket qo‘shib qovuring. | 10
Suv quying, qaynagach ko‘pigini olib, past olovda qaynating. | 25
Kartoshka va guruchni soling, tuz va zira qo‘shib, guruch pishguncha qaynating. | 20
Olovni o‘chirib, qopqog‘ini yopib dam bering. | 10
Kosaga suzib, qatiq va maydalangan ko‘kat bilan torting.`,{rate:4,last:d(13),cooked:[d(13)]}),
 R('Achchiq-chuchuk','Salat',4,15,['tez','yengil','oshga'],`Pomidor — 4 dona
Piyoz — 1 dona
Achchiq qalampir — 1 dona
Tuz — 0,5 choy qoshiq
Qora murch — 1 chimdim
Rayhon — 1 bog‘`,`Piyozni juda yupqa halqa qilib to‘g‘rang, ozgina tuz sepib ezing va achchig‘i ketishi uchun sovuq suvda chayib oling. | 5
Pomidorni yupqa yarim halqa qilib to‘g‘rang.
Achchiq qalampirni mayda to‘g‘rang (achchiq yoqmasa, urug‘ini oling).
Hammasini aralashtiring, tuz va murch qo‘shing.
Rayhon bilan bezab, darhol torting.`,{rate:4}),
 R('Chuchvara','Ikkinchi taom',6,90,['milliy','xamirli','go‘shtli'],`Un — 500 g
Iliq suv — 200 ml
Tuxum — 1 dona
Tuz (xamirga) — 1 choy qoshiq
Mol go‘shti qiymasi — 500 g
Piyoz — 3 dona
Qora murch — 0,5 choy qoshiq
Zira — 0,5 choy qoshiq
Tuz (qiymaga) — 1 choy qoshiq
Qatiq — 300 ml
Ko‘kat — 1 bog‘`,`Un, tuxum va iliq tuzli suvdan qattiqroq xamir qoring, ustini yopib dam bering. | 30
Qiymaga mayda to‘g‘ralgan piyoz, tuz, murch, zira va 2–3 osh qoshiq suv qo‘shib aralashtiring.
Xamirni yupqa yoyib, 3×3 sm kvadratlarga kesing.
Har bir kvadratga ozgina qiyma qo‘yib, uchburchak qilib yoping va uchlarini birlashtiring.
Chuchvarani qaynab turgan tuzli suvga solib, yuzaga chiqqanidan keyin pishiring. | 7
Qatiq yoki sho‘rva bilan, ko‘kat sepib torting.`,{fav:true,rate:5,last:d(27),cooked:[d(27)]}),
 R('Somsa','Non va pishiriq',12,120,['milliy','duxovka','go‘shtli'],`Un — 600 g
Iliq suv — 300 ml
Tuz (xamirga) — 1 choy qoshiq
Sariyog‘ — 100 g
Qo‘y go‘shti — 500 g
Dumba — 100 g
Piyoz — 500 g
Zira — 1 choy qoshiq
Qora murch — 0,5 choy qoshiq
Tuz (qiymaga) — 1,5 choy qoshiq
Tuxum sarig‘i — 1 dona
Kunjut — 1 osh qoshiq`,`Un, iliq suv va tuzdan qattiq xamir qoring, yopib dam bering. | 20
Go‘sht va dumbani mayda kubik qilib to‘g‘rang (qiymalamang), piyoz va ziravorlar bilan aralashtiring.
Xamirni yupqa yoyib, eritilgan sariyog‘ surting, rulet qilib o‘rang va muzlatkichda tindiring. | 30
Ruletni 12 bo‘lakka kesib, har birini yoying, qiymadan soling va uchburchak shaklda yoping.
Ustiga tuxum sarig‘i surtib, kunjut seping.
200 °C gacha qizdirilgan duxovkada qizarguncha pishiring. | 35`,{rate:5,note:'Porsiya — 12 dona somsa.'}),
 R('Olma kompoti','Ichimlik',8,30,['sovuq','vitamin'],`Olma — 6 dona
Suv — 3 l
Shakar — 200 g
Limon — 0,5 dona
Doljin — 1 chimdim`,`Olmani yuvib, urug‘idan tozalab bo‘laklarga kesing.
Suv va shakarni qaynating. | 5
Olmani solib, past olovda qaynating. | 10
Limon sharbati va doljin qo‘shib, olovdan oling va sovuting. | 60`)]}}
function fix(st){const b={tab:'list',q:'',cat:'',sort:'name',fav:false,sel:'',have:'',skip:true,shop:{},snd:true};st.ui=Object.assign(b,st.ui||{});if(!Array.isArray(st.recipes))st.recipes=[];
 st.recipes.forEach(r=>{['ings','steps','tags','cooked'].forEach(k=>{if(!Array.isArray(r[k]))r[k]=[]});r.por=+r.por||1;r.time=+r.time||0;if(!CATS.includes(r.cat))r.cat=CATS[1]});return st}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=seed();S.set(K,n);return n}

/* ---------- holat ---------- */
let st,el,por=null,checked=new Set(),cook=null,wake=null,tick=null,ac=null;
const TM={};/* "rid:si" → {end,left,dur,run,done} */
const save=()=>S.set(K,st);
const byId=id=>st.recipes.find(r=>r.id==id);
const agoTxt=s=>{if(!s)return'hali pishirilmagan';const n=dayDiff(pd(s),pd(today()));return n<=0?'bugun':n==1?'kecha':n+' kun oldin'};
const stars=(n,act)=>[1,2,3,4,5].map(i=>act?`<button type="button" class="rt-star${i<=n?' on':''}" data-a="rate" data-v="${i}" aria-label="${i} yulduz" aria-pressed="${i<=n}">★</button>`:`<span class="rt-s${i<=n?' on':''}" aria-hidden="true">★</span>`).join('');
const mmss=s=>{s=Math.max(0,Math.ceil(s));return(s>=3600?Math.floor(s/3600)+':'+pad(Math.floor(s/60)%60):Math.floor(s/60))+':'+pad(s%60)};
const timeTxt=m=>m>=60?Math.floor(m/60)+' soat'+(m%60?' '+m%60+' daq':''):m+' daq';

/* ---------- ovoz va ekran ---------- */
function ensureAC(){try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C()}if(ac.state=='suspended')ac.resume()}catch(e){return null}return ac}
function beep(){if(!st.ui.snd||!ensureAC())return;try{const t=ac.currentTime+.02;[0,.35,.7,1.4,1.75,2.1].forEach(x=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=880;g.gain.setValueAtTime(.0001,t+x);g.gain.exponentialRampToValueAtTime(.3,t+x+.02);g.gain.exponentialRampToValueAtTime(.0001,t+x+.28);o.connect(g);g.connect(ac.destination);o.start(t+x);o.stop(t+x+.3)})}catch(e){}
 try{navigator.vibrate&&navigator.vibrate([300,150,300])}catch(e){}}
async function lockOn(){try{if(navigator.wakeLock&&!wake){wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>{wake=null})}}catch(e){wake=null}}
function lockOff(){if(wake){try{wake.release()}catch(e){}wake=null}}
document.addEventListener('visibilitychange',()=>{if(cook&&document.visibilityState=='visible')lockOn()});

/* ---------- taymerlar ---------- */
const tmLeft=(t,now)=>t.run?(t.end-now)/1000:t.left;
function tmToggle(k,min){ensureAC();const now=Date.now();let t=TM[k];
 if(!t||t.done){t=TM[k]={dur:min*60,left:min*60,run:false,done:false}}
 if(t.run){t.left=Math.max(0,(t.end-now)/1000);t.run=false}else{t.end=now+t.left*1000;t.run=true}
 runTick();paintTimers()}
function tmReset(k){delete TM[k];paintTimers()}
function runTick(){if(tick)return;tick=setInterval(()=>{const now=Date.now();let any=false;
 for(const k in TM){const t=TM[k];if(t.run){any=true;if(t.end<=now){t.run=false;t.done=true;t.left=0;const[rid,si]=k.split(':');const r=byId(rid);beep();toast(`Vaqt tugadi: ${r?r.n+', ':''}${+si+1}-qadam`,{ms:6000})}}}
 paintTimers();if(!any){clearInterval(tick);tick=null}},250)}
function paintTimers(){const now=Date.now();$$('[data-tk]',el).forEach(b=>{const k=b.dataset.tk,t=TM[k],min=+b.dataset.min;
 b.classList.toggle('run',!!(t&&t.run));b.classList.toggle('done',!!(t&&t.done));
 b.textContent=!t?'Taymer '+timeTxt(min):t.done?'Vaqt tugadi!':(t.run?'⏸ ':'▶ ')+mmss(tmLeft(t,now));
 b.setAttribute('aria-label',!t?`${min} daqiqalik taymerni boshlash`:t.run?'Taymerni to‘xtatish':'Taymerni davom ettirish');
 const rs=b.nextElementSibling;if(rs&&rs.dataset.a=='treset')rs.hidden=!t})}
const tmBtn=(rid,si,min)=>min?`<span class="rt-tmw"><button type="button" class="rt-tm" data-a="tm" data-tk="${rid}:${si}" data-min="${min}"></button><button type="button" class="x" data-a="treset" data-tk="${rid}:${si}" aria-label="Taymerni bekor qilish" hidden>×</button></span>`:'';

const CSS=`<style>
#retsept .rt-fl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}
#retsept .rt-fl input[type=search]{flex:2 1 220px;width:auto}#retsept .rt-fl select{flex:1 1 150px;width:auto}
#retsept .rt-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px;margin-top:12px}
#retsept .rt-card{background:var(--soft);border-radius:14px;padding:14px;cursor:pointer;display:flex;flex-direction:column;gap:6px;border:1px solid transparent;text-align:left;color:var(--ink);font-weight:400;white-space:normal;min-height:150px}
#retsept .rt-card:hover{border-color:var(--c);background:var(--soft)}
#retsept .rt-card b{font-size:18px}
#retsept .rt-card .rt-cat{font-size:13px;color:var(--c);font-weight:600}
#retsept .rt-card .rt-meta{font-size:13px;color:var(--mut);margin-top:auto}
#retsept .rt-s{color:var(--line);font-size:15px}#retsept .rt-s.on{color:var(--warn)}
#retsept .rt-star{background:transparent;color:var(--line);font-size:26px;padding:0 2px;min-height:40px;width:36px}
#retsept .rt-star.on{color:var(--warn)}#retsept .rt-star:hover{background:var(--soft)}
#retsept .rt-fav{background:transparent;color:var(--mut);font-size:22px;width:44px;padding:0}
#retsept .rt-fav.on{color:var(--warn)}#retsept .rt-fav:hover{background:var(--soft)}
#retsept .rt-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;margin:12px 0}
#retsept .rt-por{display:flex;align-items:center;gap:6px}
#retsept .rt-por input{width:80px!important;text-align:center;font-weight:700;font-size:18px}
#retsept .rt-por button{width:44px;padding:0}
#retsept .rt-ing li{gap:10px;min-height:44px}
#retsept .rt-ing li label{display:flex;gap:10px;align-items:center;flex:1;cursor:pointer}
#retsept .rt-ing li.ck span{text-decoration:line-through;color:var(--mut)}
#retsept .rt-ing .q{margin-left:auto;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
#retsept .rt-steps{list-style:none;padding:0;margin:0;counter-reset:s}
#retsept .rt-steps li{display:grid;grid-template-columns:34px minmax(0,1fr);gap:4px 10px;padding:10px 0;border-bottom:1px solid var(--line)}
#retsept .rt-steps li::before{counter-increment:s;content:counter(s);width:30px;height:30px;border-radius:50%;background:var(--accs);color:var(--acc2);display:grid;place-items:center;font-weight:700;font-size:14px}
#retsept .rt-steps .rt-tmw{grid-column:2}
#retsept .rt-tmw{display:inline-flex;align-items:center;gap:2px}
#retsept .rt-tm{background:var(--soft);color:var(--ink);border:1px solid var(--line);min-height:38px;padding:4px 12px;font-variant-numeric:tabular-nums}
#retsept .rt-tm.run{background:var(--accb,var(--acc));color:#fff;border-color:var(--acc)}
#retsept .rt-tm.done{background:var(--bad);color:#fff;border-color:var(--bad)}
#retsept .rt-bar{display:grid;grid-template-columns:minmax(0,1fr) 60px;gap:10px;align-items:center}
#retsept .rt-hv{border-bottom:1px solid var(--line);padding:10px 0}
#retsept .rt-hv .miss{color:var(--bad);font-size:14px}
#retsept .rt-cook{position:fixed;inset:0;z-index:40;background:var(--card);display:flex;flex-direction:column;padding:max(16px,3vw);gap:14px;overflow:auto}
#retsept .rt-cook .rt-ct{font-size:clamp(24px,4.6vw,42px);line-height:1.35;font-weight:500;flex:1;display:flex;align-items:center;overflow-wrap:anywhere}
#retsept .rt-cook .rt-cn{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#retsept .rt-cook .rt-cn button{min-height:64px;font-size:20px}
#retsept .rt-cook .rt-tm{font-size:22px;min-height:56px;padding:8px 20px}
#retsept .rt-cook details{border:0;margin:0}
#retsept .rt-shop{font-family:'Geist Mono',ui-monospace,monospace;font-size:14px;min-height:220px}
#retsept .rt-sl li{gap:8px;flex-wrap:wrap}
#retsept .rt-sl input[type=number]{width:80px!important;min-height:38px!important}
.rt-m textarea{min-height:150px;font-size:15px}.rt-m .rt-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px}
</style>`;

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Retseptlar</h2><p class="sub">Taomlar kitobi: masalliqlar, qadamlar, taymerlar, porsiya hisobi va pishirish rejimi.</p></div><div class="row tight"><button type="button" class="sm" data-a="new">+ Retsept</button></div></div>
 <div class="seg" id="rt-tabs" role="tablist" aria-label="Bo‘limlar" style="margin-bottom:14px">${[['list','Retseptlar'],['have','Uyda bor'],['shop','Xarid ro‘yxati']].map(([k,l])=>`<button type="button" role="tab" data-tab="${k}">${l}</button>`).join('')}</div>
 <div id="rt-body"></div><div id="rt-cookw"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);
 document.addEventListener('keydown',e=>{if(!cook||document.querySelector('.modal'))return;if(e.key=='ArrowRight'||e.key=='PageDown'){e.preventDefault();cookGo(1)}else if(e.key=='ArrowLeft'||e.key=='PageUp'){e.preventDefault();cookGo(-1)}else if(e.key=='Escape'){e.preventDefault();cookOff()}});
 render()}
const later=debounce(()=>rBody(),160);
function render(){if(!el)return;$$('#rt-tabs button').forEach(b=>{const on=!st.ui.sel&&b.dataset.tab==st.ui.tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});rBody()}
function rBody(){const u=st.ui,r=byId(u.sel);$('rt-body').innerHTML=r?vRec(r):({list:vList,have:vHave,shop:vShop}[u.tab]||vList)();paintTimers();if(u.tab=='shop'&&!r)shopTxt()}

function filtered(){const u=st.ui,q=nkey(u.q);let L=st.recipes.filter(r=>(!u.cat||r.cat==u.cat)&&(!u.fav||r.fav)&&(!q||nkey(r.n+' '+r.tags.join(' ')+' '+r.ings.map(i=>i.n).join(' ')).includes(q)));
 const so={name:(a,b)=>a.n.localeCompare(b.n),rate:(a,b)=>b.rate-a.rate||a.n.localeCompare(b.n),last:(a,b)=>(b.last||'').localeCompare(a.last||''),time:(a,b)=>a.time-b.time,old:(a,b)=>(a.last||'0').localeCompare(b.last||'0')}[u.sort];return L.sort(so||undefined)}
function vList(){const u=st.ui,L=filtered();
 return`<div class="rt-fl"><input type="search" id="rt-q" placeholder="Nomi, masallig‘i yoki tegi bo‘yicha qidirish" value="${esc(u.q)}" aria-label="Qidirish">
 <select id="rt-sort" aria-label="Saralash">${[['name','Nomi bo‘yicha'],['rate','Reyting'],['last','Yaqinda pishirilgan'],['old','Ancha pishirilmagan'],['time','Tayyorlash vaqti']].map(([k,l])=>`<option value="${k}"${u.sort==k?' selected':''}>${l}</option>`).join('')}</select>
 <label class="ck"><input type="checkbox" id="rt-favf" ${u.fav?'checked':''}> Faqat sevimlilar</label></div>
 <div class="chips" role="group" aria-label="Toifa"><button type="button" class="chip${u.cat?'':' on'}" data-a="cat" data-c="">Hammasi ${st.recipes.length}</button>${CATS.map((c,i)=>`<button type="button" class="chip${u.cat==c?' on':''}" data-a="cat" data-c="${c}"><i class="dotc" style="background:${CCOL[i]}"></i>${c} <small class="muted">${st.recipes.filter(r=>r.cat==c).length}</small></button>`).join('')}</div>
 ${L.length?`<div class="rt-cards">${L.map(r=>`<button type="button" class="rt-card" data-a="open" data-id="${r.id}" style="--c:${CCOL[CATS.indexOf(r.cat)]}"><span class="rt-cat">${r.cat}${r.fav?' · ★ sevimli':''}</span><b>${esc(r.n)}</b><span>${stars(r.rate)}</span><span class="small muted">${r.ings.length} ta masalliq · ${r.steps.length} qadam${r.tags.length?' · '+r.tags.map(esc).join(', '):''}</span><span class="rt-meta">${timeTxt(r.time)} · ${r.por} porsiya · ${agoTxt(r.last)}</span></button>`).join('')}</div>`:'<div class="empty" style="margin-top:12px">Retsept topilmadi.</div>'}`}
function vRec(r){const p=por||r.por,ings=scaleIngs(r,p),ci=CATS.indexOf(r.cat);
 return`<div class="row between" style="margin-bottom:10px"><button type="button" class="ghost sm" data-a="back">‹ Orqaga</button><div class="row tight"><button type="button" class="sm" data-a="cook" ${r.steps.length?'':'disabled'}>Pishirish rejimi</button><button type="button" class="ghost sm" data-a="edit">Tahrirlash</button><button type="button" class="danger sm" data-a="del">O‘chirish</button></div></div>
 <div class="row" style="gap:4px 10px"><h3 style="margin:0;font-size:28px">${esc(r.n)}</h3><button type="button" class="rt-fav${r.fav?' on':''}" data-a="fav" aria-pressed="${r.fav}" aria-label="${r.fav?'Sevimlilardan olish':'Sevimlilarga qo‘shish'}">★</button></div>
 <p class="muted" style="margin:4px 0 0"><span style="color:${CCOL[ci]};font-weight:600">${r.cat}</span>${r.tags.length?' · '+r.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join(' '):''}</p>
 <div class="rt-st"><div class="stat"><small>Tayyorlash</small><b>${timeTxt(r.time)}</b></div><div class="stat"><small>Oxirgi marta</small><b>${agoTxt(r.last)}</b><small>${r.last?fdate(pd(r.last)):''}</small></div><div class="stat"><small>Necha marta</small><b>${r.cooked.length}</b></div><div class="stat"><small>Reyting</small><div class="row tight" style="flex-wrap:nowrap" role="group" aria-label="Reyting">${stars(r.rate,true)}</div></div></div>
 <div class="row" style="margin-bottom:12px"><button type="button" data-a="did">Bugun pishirdim</button><label class="ck small"><input type="checkbox" id="rt-snd" ${st.ui.snd?'checked':''}> Taymer ovozi</label></div>
 <div class="split"><div><div class="row between"><h3 style="margin:8px 0">Masalliqlar</h3><div class="rt-por" role="group" aria-label="Porsiyalar soni"><button type="button" class="ghost" data-a="por" data-d="-1" aria-label="Porsiyani kamaytirish">−</button><input id="rt-por" type="number" min="1" max="200" value="${p}" inputmode="numeric" aria-label="Porsiya"><button type="button" class="ghost" data-a="por" data-d="1" aria-label="Porsiyani ko‘paytirish">+</button></div></div>
 ${p!=r.por?`<p class="small" style="margin:0 0 6px">Asl retsept ${r.por} porsiyaga, hozir <b>${p}</b> porsiyaga hisoblangan. <button type="button" class="link" data-a="por0">Asliga qaytarish</button></p>`:`<p class="muted small" style="margin:0 0 6px">${r.por} porsiya. Porsiya o‘zgarsa, miqdorlar qayta hisoblanadi.</p>`}
 <ul class="list rt-ing">${ings.map((i,k)=>`<li class="${checked.has(k)?'ck':''}"><label><input type="checkbox" data-a="ick" data-k="${k}" ${checked.has(k)?'checked':''}><span>${esc(i.n)}</span></label><span class="q">${fmtQ(i.q,i.u)}</span></li>`).join('')}</ul>
 <div class="row" style="margin-top:10px"><button type="button" class="ghost sm" data-a="shopcopy">Xarid ro‘yxatini nusxalash</button><button type="button" class="ghost sm" data-a="toshop">Umumiy ro‘yxatga qo‘shish</button></div></div>
 <div><h3 style="margin:8px 0">Tayyorlash</h3><ol class="rt-steps">${r.steps.map((s,i)=>`<li><span>${esc(s.t)}</span>${tmBtn(r.id,i,s.min)}</li>`).join('')}</ol>
 ${r.note?`<div class="card" style="margin-top:12px"><b>Izoh:</b> ${esc(r.note)}</div>`:''}</div></div>`}
function vHave(){const u=st.ui,have=u.have.split(/[,;\n]+/).map(s=>s.trim()).filter(Boolean);
 const L=have.length?st.recipes.map(r=>({r,m:matchScore(r,have,u.skip)})).sort((a,b)=>b.m.p-a.m.p||a.m.miss.length-b.m.miss.length):[];
 return`<label class="f">Uyda nima bor? Vergul bilan yozing<textarea id="rt-have" style="min-height:80px" placeholder="guruch, go‘sht, sabzi, piyoz, pomidor">${esc(u.have)}</textarea></label>
 <label class="ck"><input type="checkbox" id="rt-skip" ${u.skip?'checked':''}> Tuz, suv, shakar va ziravorlar uyda bor deb hisoblansin</label>
 ${!have.length?'<div class="empty">Masalliqlarni yozing — qaysi taomni pishirish mumkinligini ko‘rsataman.</div>':L.map(({r,m})=>`<div class="rt-hv"><div class="row between"><button type="button" class="link" data-a="open" data-id="${r.id}" style="font-size:17px;font-weight:600">${esc(r.n)}</button><b class="${m.p==1?'ok':m.p>=.6?'warn':'muted'}">${Math.round(m.p*100)}%</b></div>
 <div class="track" style="margin:6px 0"><i style="width:${Math.round(m.p*100)}%;background:${m.p==1?'var(--ok)':m.p>=.6?'var(--warn)':'var(--mut)'}"></i></div>
 <div class="small">${m.miss.length?`<span class="miss">Yetishmaydi: ${m.miss.map(esc).join(', ')}</span>`:'<span class="ok">Hamma masalliq bor — pishirish mumkin!</span>'}</div></div>`).join('')}`}
function vShop(){const u=st.ui;
 return`<p class="muted small" style="margin-top:0">Retseptlarni belgilang va porsiyasini kiriting — bir xil masalliqlar qo‘shib hisoblanadi.</p>
 <ul class="list rt-sl">${st.recipes.map(r=>{const s=u.shop[r.id];return`<li><label class="ck" style="flex:1"><input type="checkbox" data-a="sh" data-id="${r.id}" ${s?'checked':''}>${esc(r.n)}</label><input type="number" min="1" max="200" data-a="shp" data-id="${r.id}" value="${s||r.por}" aria-label="${esc(r.n)} porsiyasi" inputmode="numeric"><span class="muted small">porsiya</span></li>`}).join('')}</ul>
 <label class="ck"><input type="checkbox" id="rt-skip2" ${u.skip?'checked':''}> Tuz, suv, shakar va ziravorlarni chiqarib tashlash</label>
 <textarea id="rt-shopt" class="rt-shop" aria-label="Xarid ro‘yxati matni" readonly></textarea>
 <div class="row" style="margin-top:8px"><button type="button" data-a="shopall">Nusxa olish</button><button type="button" class="ghost" data-a="shopclr">Tozalash</button></div>`}
function shopTxt(){const u=st.ui,items=Object.entries(u.shop).map(([id,p])=>({r:byId(id),por:+p})).filter(x=>x.r);const T=$('rt-shopt');if(!T)return'';
 const txt=items.length?'Xarid ro‘yxati — '+items.map(x=>`${x.r.n} (${x.por} porsiya)`).join(', ')+'\n\n'+shopList(items,u.skip).map(i=>'☐ '+i.n+(i.q>0?': '+fmtQ(i.q,i.u):'')).join('\n'):'';T.value=txt;return txt}
function oneShop(r,p){return`${r.n} — ${p} porsiya uchun:\n`+shopList([{r,por:p}],false).map(i=>'☐ '+i.n+(i.q>0?': '+fmtQ(i.q,i.u):'')).join('\n')}

/* ---------- pishirish rejimi ---------- */
function cookOn(r){cook={id:r.id,i:0,ing:false};lockOn();ensureAC();drawCook();document.body.style.overflow='hidden';const c=$('rt-cnext');c&&c.focus()}
function cookOff(){cook=null;lockOff();$('rt-cookw').innerHTML='';document.body.style.overflow='';rBody()}
function cookGo(d){const r=byId(cook.id);if(!r)return cookOff();cook.i=Math.max(0,Math.min(r.steps.length-1,cook.i+d));drawCook()}
function drawCook(){const r=byId(cook.id);if(!r)return;const n=r.steps.length,i=cook.i,s=r.steps[i],p=por||r.por;
 $('rt-cookw').innerHTML=`<div class="rt-cook" role="dialog" aria-modal="true" aria-label="Pishirish rejimi: ${esc(r.n)}">
 <div class="row between"><b style="font-size:18px">${esc(r.n)} · ${p} porsiya</b><button type="button" class="ghost sm" data-a="cookx">Chiqish (Esc)</button></div>
 <div><div class="row between small muted"><span>${i+1}-qadam / ${n}</span><span>${wake?'Ekran o‘chmaydi':'Ekran qulfi boshqarilmaydi'}</span></div><div class="track"><i style="width:${(i+1)/n*100}%"></i></div></div>
 <div class="rt-ct" aria-live="polite">${esc(s.t)}</div>
 ${s.min?`<div>${tmBtn(r.id,i,s.min)}</div>`:''}
 <details ${cook.ing?'open':''} id="rt-cing"><summary>Masalliqlar</summary><ul class="list">${scaleIngs(r,p).map(x=>`<li><span style="flex:1">${esc(x.n)}</span><b>${fmtQ(x.q,x.u)}</b></li>`).join('')}</ul></details>
 <div class="rt-cn"><button type="button" class="ghost" data-a="cprev" ${i?'':'disabled'}>‹ Oldingi</button>${i<n-1?'<button type="button" id="rt-cnext" data-a="cnext">Keyingi ›</button>':'<button type="button" id="rt-cnext" data-a="cdone">Tayyor!</button>'}</div></div>`;
 const d=$('rt-cing');d&&d.addEventListener('toggle',()=>{if(cook)cook.ing=d.open});paintTimers();setTimeout(()=>{if(cook&&wake)drawStatus()},600)}
function drawStatus(){const sp=el.querySelector('.rt-cook .small.muted span:last-child');if(sp)sp.textContent=wake?'Ekran o‘chmaydi':'Ekran qulfi boshqarilmaydi'}

/* ---------- tahrirlash ---------- */
async function edit(r){const isNew=!r;r=r||{n:'',cat:st.ui.cat||CATS[1],por:4,time:30,tags:[],ings:[],steps:[],note:''};
 const v=await modal(isNew?'Yangi retsept':'Retseptni tahrirlash',`<div class="rt-m stack"><label class="f">Nomi<input id="rtm-n" value="${esc(r.n)}" placeholder="Masalan: Lag‘mon"></label>
 <div class="rt-g"><label class="f">Toifa<select id="rtm-c">${CATS.map(c=>`<option${c==r.cat?' selected':''}>${c}</option>`).join('')}</select></label><label class="f">Porsiya<input id="rtm-p" type="number" min="1" value="${r.por}" inputmode="numeric"></label><label class="f">Vaqt, daqiqa<input id="rtm-t" type="number" min="0" value="${r.time}" inputmode="numeric"></label></div>
 <label class="f">Teglar (vergul bilan)<input id="rtm-g" value="${esc(r.tags.join(', '))}" placeholder="milliy, tez, bayram"></label>
 <label class="f">Masalliqlar — har qatorda bittadan<span class="hint">Masalan: “Guruch — 1 kg”, “Tuxum — 2 dona”, “Tuz — ${TB}”. Birliklar: ${UNITS.slice(0,-1).join(', ')}.</span><textarea id="rtm-i">${esc(r.ings.map(ingLine).join('\n'))}</textarea></label>
 <label class="f">Qadamlar — har qatorda bittadan<span class="hint">Taymer kerak bo‘lsa, oxiriga “| daqiqa” yozing: “Dimlang | 25”.</span><textarea id="rtm-s">${esc(r.steps.map(stepLine).join('\n'))}</textarea></label>
 <label class="f">Izoh<input id="rtm-o" value="${esc(r.note)}"></label></div>`,
 [{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>{const g=id=>m.querySelector(id).value;return{n:g('#rtm-n').trim(),cat:g('#rtm-c'),por:Math.max(1,+g('#rtm-p')||1),time:Math.max(0,+g('#rtm-t')||0),tags:g('#rtm-g').split(',').map(s=>s.trim()).filter(Boolean),ings:g('#rtm-i').split('\n').map(parseIng).filter(Boolean),steps:g('#rtm-s').split('\n').map(parseStep).filter(Boolean),note:g('#rtm-o').trim()}}}]);
 if(!v)return;if(!v.n||!v.ings.length){toast(!v.n?'Nomini kiriting':'Kamida bitta masalliq yozing');return edit(Object.assign({},r,v))}
 if(isNew){const n=Object.assign({id:uid(),fav:false,rate:0,last:'',cooked:[]},v);st.recipes.push(n);st.ui.sel=n.id;toast('Retsept qo‘shildi')}else{Object.assign(byId(r.id),v);toast('Saqlandi')}
 por=null;checked.clear();save();render()}

/* ---------- hodisalar ---------- */
async function onClick(e){const u=st.ui;const tb=e.target.closest('#rt-tabs [data-tab]');if(tb){u.tab=tb.dataset.tab;u.sel='';save();render();return}
 const b=e.target.closest('[data-a]');if(!b||b.tagName=='INPUT')return;const a=b.dataset.a,r=byId(u.sel)||(cook&&byId(cook.id));
 if(a=='new')return edit(null);
 if(a=='open'){u.sel=b.dataset.id;por=null;checked.clear();save();render();el.scrollIntoView({block:'start'});return}
 if(a=='back'){u.sel='';save();render();return}
 if(a=='cat'){u.cat=b.dataset.c;save();rBody();return}
 if(a=='tm'){tmToggle(b.dataset.tk,+b.dataset.min);return}
 if(a=='treset'){tmReset(b.dataset.tk);return}
 if(a=='cookx'){cookOff();return}if(a=='cnext'){cookGo(1);return}if(a=='cprev'){cookGo(-1);return}
 if(a=='cdone'&&r){markDone(r);cookOff();return}
 if(a=='shopall'){const t=shopTxt();if(!t){toast('Avval retsept belgilang');return}copy(t,b);return}
 if(a=='shopclr'){u.shop={};save();rBody();return}
 if(!r)return;
 if(a=='edit')return edit(r);
 if(a=='del'){if(!await confirmBox(`“${r.n}” retsepti o‘chirilsinmi?`,'O‘chirish',true))return;const i=st.recipes.indexOf(r);st.recipes.splice(i,1);u.sel='';delete u.shop[r.id];save();render();toast('O‘chirildi',{undo:()=>{st.recipes.splice(i,0,r);save();render()}});return}
 if(a=='fav'){r.fav=!r.fav;save();rBody();toast(r.fav?'Sevimlilarga qo‘shildi':'Sevimlilardan olindi');return}
 if(a=='rate'){const v=+b.dataset.v;r.rate=r.rate==v?0:v;save();rBody();return}
 if(a=='did'){markDone(r);return}
 if(a=='por'){por=Math.max(1,Math.min(200,(por||r.por)+ +b.dataset.d));rBody();return}
 if(a=='por0'){por=null;rBody();return}
 if(a=='cook'){cookOn(r);return}
 if(a=='shopcopy'){copy(oneShop(r,por||r.por),b);return}
 if(a=='toshop'){u.shop[r.id]=por||r.por;save();toast('“Xarid ro‘yxati” bo‘limiga qo‘shildi');return}}
function markDone(r){const t=today();if(r.last!=t){r.cooked.push(t);r.last=t;save();rBody();toast('Belgilandi: bugun pishirildi',{undo:()=>{r.cooked.pop();r.last=r.cooked[r.cooked.length-1]||'';save();rBody()}})}else toast('Bugun allaqachon belgilangan')}
function onChange(e){const T=e.target,u=st.ui,a=T.dataset.a;
 if(T.id=='rt-sort'){u.sort=T.value;save();rBody()}else if(T.id=='rt-favf'){u.fav=T.checked;save();rBody()}
 else if(T.id=='rt-snd'){u.snd=T.checked;save()}
 else if(T.id=='rt-skip'||T.id=='rt-skip2'){u.skip=T.checked;save();rBody()}
 else if(T.id=='rt-por'){const r=byId(u.sel);if(r){por=Math.max(1,Math.min(200,Math.round(+T.value)||r.por));if(por==r.por)por=null;rBody()}}
 else if(a=='ick'){const k=+T.dataset.k;T.checked?checked.add(k):checked.delete(k);T.closest('li').classList.toggle('ck',T.checked)}
 else if(a=='sh'){if(T.checked)u.shop[T.dataset.id]=+T.closest('li').querySelector('[data-a=shp]').value||1;else delete u.shop[T.dataset.id];save();shopTxt()}
 else if(a=='shp'){const v=Math.max(1,+T.value||1);if(u.shop[T.dataset.id]){u.shop[T.dataset.id]=v;save();shopTxt()}}}
function onInput(e){const T=e.target,u=st.ui;if(T.id=='rt-q'){u.q=T.value;later()}else if(T.id=='rt-have'){u.have=T.value;save();debHave()}}
const debHave=debounce(()=>{const a=document.activeElement,pos=a&&a.id=='rt-have'?a.selectionStart:null;rBody();if(pos!=null){const t=$('rt-have');t.focus();t.setSelectionRange(pos,pos)}},400);

FI.app('retsept',{
 init(sec){init(sec)},
 onShow(){if(!el)return;st=load();render();if(Object.values(TM).some(t=>t.run))runTick()},
 /* sahifadan chiqilganda: pishirish rejimi yopiladi, ekran qulfi bo‘shatiladi, taymer takti to‘xtaydi (taymer tugash vaqti saqlanadi va qaytganda tekshiriladi) */
 onHide(){if(cook){cook=null;$('rt-cookw').innerHTML='';document.body.style.overflow=''}lockOff();clearInterval(tick);tick=null},
 summary(){const s=load(),R=s.recipes;if(!R.length)return{value:'0',label:'Retsept qo‘shilmagan'};const l=R.filter(r=>r.last).sort((a,b)=>b.last.localeCompare(a.last))[0];
  return{value:R.length+' ta',label:l?`Oxirgi: ${l.n} · ${agoTxt(l.last)}`:R.filter(r=>r.fav).length+' ta sevimli retsept'}},
 _t:{fmtQ,normQ,scale,scaleIngs,parseIng,ingLine,parseStep,matchScore,shopList,seed,fix,nkey}
});
})();
