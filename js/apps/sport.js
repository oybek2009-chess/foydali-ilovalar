/* ====== Mashg‘ulotlar jurnali — mashqlar, setlar, dam olish taymeri, rekordlar, o‘lchamlar ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,dayDiff,num,pnum,uid,OYLAR,HKs,cap,fdate,fshort,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const KEY='sport';
const MUS=[['kokrak','Ko‘krak','#ff4f00'],['orqa','Orqa','#1d6fb8'],['oyoq','Oyoq','#1f8a4c'],['yelka','Yelka','#b7791f'],['qol','Qo‘l','#8e44ad'],['qorin','Qorin','#0f8a8a'],['kardio','Kardio','#c62828']];
const musOf=k=>MUS.find(m=>m[0]==k)||MUS[0];
const TYPES={wr:'Og‘irlik × takror',r:'Faqat takror',t:'Vaqt',dt:'Masofa + vaqt'};
const BASE=[
 ['kokrak',[['Shtanga bilan yotib siqish','wr'],['Gantel bilan yotib siqish','wr'],['Qiya skameykada siqish','wr'],['Gantel bilan qo‘l yoyish','wr'],['Otjimaniya','r'],['Brusda otjimaniya','r'],['Krossoverda qo‘l birlashtirish','wr']]],
 ['orqa',[['Turnik (tortilish)','r'],['Shtanga bilan egilib tortish','wr'],['Yuqori blokni ko‘krakka tortish','wr'],['Gantel bilan bir qo‘lda tortish','wr'],['O‘tirib gorizontal tortish','wr'],['Giperekstenziya','r']]],
 ['oyoq',[['O‘tirib-turish shtanga bilan (prisedaniya)','wr'],['Stanovaya tortish','wr'],['Oyoq bilan platforma itarish','wr'],['Hamla (vipad)','wr'],['Rumincha stanovaya','wr'],['Oyoqni yozish (trenajyor)','wr'],['Oyoqni bukish (trenajyor)','wr'],['Boldirni ko‘tarish','wr'],['Og‘irliksiz o‘tirib-turish','r']]],
 ['yelka',[['Shtangani tik turib siqish','wr'],['Gantelni o‘tirib siqish','wr'],['Gantelni yon tomonga ko‘tarish','wr'],['Gantelni oldinga ko‘tarish','wr'],['Shtangani iyakka tortish','wr'],['Yuzga tortish (face pull)','wr']]],
 ['qol',[['Shtanga bilan bitseps','wr'],['Gantel bilan bitseps','wr'],['Bolg‘a bukish','wr'],['Fransuzcha siqish','wr'],['Blokda tritseps yozish','wr'],['Tor ushlab yotib siqish','wr']]],
 ['qorin',[['Planka','t'],['Yon planka','t'],['Qorin presi (skruchivaniya)','r'],['Osilib oyoq ko‘tarish','r'],['Velosiped mashqi','r']]],
 ['kardio',[['Yugurish','dt'],['Velosiped','dt'],['Tez yurish','dt'],['Eshkak eshish trenajyori','dt'],['Arqon sakrash','t'],['Berpi','r']]]];
const BEX=[];BASE.forEach(([m,l])=>l.forEach(([n,t])=>BEX.push({id:'e'+(BEX.length+1),n,m,t})));
const FIELDS={wr:[['w','kg'],['r','takror']],r:[['r','takror']],t:[['s','soniya']],dt:[['km','km'],['mn','daqiqa']]};
const BODY=[['vazn','Vazn','kg'],['bel','Bel','sm'],['kokrak','Ko‘krak','sm'],['son','Son','sm'],['bilak','Bilak (bitseps)','sm'],['yog','Yog‘ ulushi','%']];
const RESTS=[30,45,60,90,120,180,240],STEPS=[1,1.25,2.5,5];
const ODEF={rest:90,snd:true,auto:true,step:2.5,goal:3};
const TABS=[['run','Mashg‘ulot'],['hist','Tarix'],['prog','Taraqqiyot'],['lib','Mashqlar'],['body','O‘lchamlar']];

/* ---------- sof funksiyalar ---------- */
const e1rm=(w,r)=>{w=+w||0;r=+r||0;if(w<=0||r<=0)return 0;return r==1?w:w*(1+r/30)};
const r1=x=>Math.round(x*10)/10;
function itemBest(it,t){const b={w:0,e1:0,r:0,tr:0,v:0,s:0,km:0,kt:0,pace:0,n:0};
 (it&&it.sets||[]).forEach(s=>{const w=+s.w||0,r=+s.r||0,sec=+s.s||0,km=+s.km||0;
  if(t=='wr'){if(r<=0)return;b.w=Math.max(b.w,w);b.e1=Math.max(b.e1,e1rm(w,r));b.v+=w*r;b.r=Math.max(b.r,r);b.tr+=r}
  else if(t=='r'){if(r<=0)return;b.r=Math.max(b.r,r);b.tr+=r}
  else if(t=='t'){if(sec<=0)return;b.s=Math.max(b.s,sec)}
  else{if(km<=0&&sec<=0)return;b.km=Math.max(b.km,km);b.kt+=km;b.s+=sec;if(km>0&&sec>0){const p=sec/km;if(!b.pace||p<b.pace)b.pace=p}}
  b.n++});return b}
const PRK={wr:[['w','Eng og‘ir vazn','kg'],['e1','Taxminiy 1RM','kg'],['v','Seans hajmi','kg']],r:[['r','Bir setda ko‘p takror','ta'],['tr','Seansda jami takror','ta']],t:[['s','Eng uzoq vaqt','sek']],dt:[['km','Eng uzoq masofa','km'],['pace','Eng tez temp','']]};
const better=(k,a,b)=>k=='pace'?a>0&&(!b||a<b):a>(b||0);
/* oldingi eng yaxshi natijalar bilan solishtirish — faqat avval natija bo‘lgan bo‘lsa rekord */
function prCheck(prev,b,t){const out=[];(PRK[t]||[]).forEach(([k])=>{const v=b[k],p=prev&&prev[k];if(v>0&&p>0&&better(k,v,p))out.push(k)});return out}
const wSort=(a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.st||0)-(b.st||0);
function prEvents(ws,exMap){const best={},ev=[];ws.slice().sort(wSort).forEach(w=>(w.items||[]).forEach(it=>{const e=exMap[it.ex];if(!e)return;const b=itemBest(it,e.t);if(!b.n)return;
  const pb=best[it.ex]||(best[it.ex]={});prCheck(pb,b,e.t).forEach(k=>ev.push({w:w.id,d:w.d,ex:it.ex,k,val:b[k],prev:pb[k]}));
  (PRK[e.t]||[]).forEach(([k])=>{if(b[k]>0&&(!pb[k]||better(k,b[k],pb[k]))){pb[k]=b[k];pb[k+'D']=w.d}})}));return{best,ev}}
const wkStart=s=>{const x=pd(s);return ds(addD(x,-((x.getDay()+6)%7)))};
const wDur=w=>w&&w.en&&w.st?Math.max(0,(w.en-w.st)/1000):0;
function wVol(w,exMap){let v=0,n=0;(w.items||[]).forEach(it=>{const e=exMap[it.ex];if(!e)return;const b=itemBest(it,e.t);v+=b.v;n+=b.n});return{v,n}}
function weekSum(ws,start,exMap){const end=ds(addD(pd(start),6));const r={n:0,v:0,sets:0,min:0,mus:{}};
 ws.forEach(w=>{if(w.d<start||w.d>end)return;r.n++;r.min+=wDur(w)/60;(w.items||[]).forEach(it=>{const e=exMap[it.ex];if(!e)return;const b=itemBest(it,e.t);r.v+=b.v;r.sets+=b.n;if(b.n)r.mus[e.m]=(r.mus[e.m]||0)+b.n})});return r}
function weekStreak(ws,td,goal){const c={};ws.forEach(w=>{const k=wkStart(w.d);c[k]=(c[k]||0)+1});let k=wkStart(td),n=0;goal=Math.max(1,goal|0);
 if((c[k]||0)<goal)k=ds(addD(pd(k),-7));while((c[k]||0)>=goal){n++;k=ds(addD(pd(k),-7))}return n}
function dayStreak(ws,td){const set=new Set(ws.map(w=>w.d));let d=pd(td),n=0;if(!set.has(td))d=addD(d,-1);while(set.has(ds(d))){n++;d=addD(d,-1)}return n}
const fmtSec=s=>{s=Math.round(+s||0);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?h+':'+pad(m)+':'+pad(x):m?m+':'+pad(x):x+' s'};
const fmtClock=s=>{s=Math.max(0,Math.round(+s||0));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+pad(m):m)+':'+pad(x)};
const fmtPace=p=>p>0?Math.floor(p/60)+':'+pad(Math.round(p%60))+' /km':'—';
function fmtSet(s,t){const w=+s.w||0,r=+s.r||0;if(t=='wr')return(w?num(w):'0')+'×'+r;if(t=='r')return r+' ta';if(t=='t')return fmtSec(s.s);return num(+s.km||0,2)+' km · '+fmtSec(s.s)}
function fmtPR(k,v){if(k=='pace')return fmtPace(v);if(k=='s')return fmtSec(v);if(k=='km')return num(v,2)+' km';if(k=='r'||k=='tr')return num(v)+' ta';return num(r1(v))+' kg'}

/* ---------- holat ---------- */
let st,el=null,visible=false,tickT=null,beeped=-1,ac=null;
const exMapOf=s=>{const m={};BEX.concat(s.ex||[]).forEach(e=>m[e.id]=e);return m};
let EXM={};
const byName=n=>(BEX.find(e=>e.n==n)||{}).id;
function seed(){const td=pd(today());const tpl=[['Push (itarish)',['Shtanga bilan yotib siqish','Qiya skameykada siqish','Shtangani tik turib siqish','Gantelni yon tomonga ko‘tarish','Blokda tritseps yozish']],
  ['Pull (tortish)',['Turnik (tortilish)','Shtanga bilan egilib tortish','Yuqori blokni ko‘krakka tortish','Yuzga tortish (face pull)','Shtanga bilan bitseps']],
  ['Oyoq kuni',['O‘tirib-turish shtanga bilan (prisedaniya)','Rumincha stanovaya','Oyoq bilan platforma itarish','Boldirni ko‘tarish','Planka']],
  ['Uyda jihozsiz',['Otjimaniya','Og‘irliksiz o‘tirib-turish','Qorin presi (skruchivaniya)','Planka','Berpi','Yon planka']],
  ['Kardio kuni',['Yugurish','Arqon sakrash']]].map(([n,x])=>({id:uid(),n,x:x.map(byName).filter(Boolean)}));
const ws=[];const days=[19,17,15,12,10,8,5,3,1];
 days.forEach((back,k)=>{const t=tpl[k%3];const d=addD(td,-back);d.setHours(18,30,0,0);const prog=Math.floor(k/3);
  const items=t.x.map((id,j)=>{const e=BEX.find(x=>x.id==id);const base=[60,40,35,50,25][j]+(e.m=='oyoq'?20:0);const sets=[];
   for(let i=0;i<(e.t=='t'?2:3);i++){if(e.t=='wr')sets.push({w:base+prog*2.5,r:i==2?7:8,ok:true});else if(e.t=='r')sets.push({r:8+prog+(i?-1:0),ok:true});else sets.push({s:45+prog*15,ok:true})}return{ex:id,sets}});
  ws.push({id:uid(),d:ds(d),st:+d,en:+d+(52+k*2)*60000,n:t.n,items})});
 const run=addD(td,-6);run.setHours(7,0,0,0);ws.push({id:uid(),d:ds(run),st:+run,en:+run+32*60000,n:'Ertalabki yugurish',items:[{ex:byName('Yugurish'),sets:[{km:5,s:1710,ok:true}]}]});
 const body=[[21,78.4,86],[11,77.6,85],[2,76.9,84]].map(([b,v,bel])=>({id:uid(),d:ds(addD(td,-b)),v:{vazn:v,bel}}));
 return{ex:[],w:ws,tpl,body,cur:null,o:Object.assign({},ODEF),ui:{tab:'run',cm:today().slice(0,7),pe:'',pm:'',bm:'vazn',mf:'',day:''}}}
function load(){let s=S.get(KEY,null);if(!s||typeof s!='object'||!Array.isArray(s.w))s=seed();
 s.ex=Array.isArray(s.ex)?s.ex:[];s.tpl=Array.isArray(s.tpl)?s.tpl:[];s.body=Array.isArray(s.body)?s.body:[];s.o=Object.assign({},ODEF,s.o||{});
 s.ui=Object.assign({tab:'run',cm:today().slice(0,7),pe:'',pm:'',bm:'vazn',mf:'',day:''},s.ui||{});if(!TABS.some(t=>t[0]==s.ui.tab))s.ui.tab='run';return s}
const save=()=>S.set(KEY,st);const saveD=debounce(save,400);

/* ---------- ovoz ---------- */
function ensureAC(){try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C()}if(ac.state=='suspended')ac.resume()}catch(e){return null}return ac}
function tone(f,t0,d,g){const o=ac.createOscillator(),gn=ac.createGain();o.type='sine';o.frequency.value=f;gn.gain.setValueAtTime(.0001,t0);gn.gain.exponentialRampToValueAtTime(g,t0+.01);gn.gain.exponentialRampToValueAtTime(.0001,t0+d);o.connect(gn);gn.connect(ac.destination);o.start(t0);o.stop(t0+d+.05)}
function beep(kind){if(!st.o.snd||!ac||ac.state!='running')return;const t=ac.currentTime+.01;try{if(kind=='c')tone(660,t,.12,.2);else{tone(880,t,.25,.3);tone(1175,t+.28,.45,.3)}}catch(e){}}

/* ---------- CSS ---------- */
const CSS=`<style>
#sport .sp-tabs{margin-bottom:18px}
#sport .sp-it{border:1px solid var(--line);border-radius:var(--r);padding:12px;margin-bottom:12px}
#sport .sp-it.done{border-color:color-mix(in srgb,var(--ok) 50%,var(--line))}
#sport .sp-ih{display:flex;gap:8px;align-items:flex-start;justify-content:space-between}
#sport .sp-ih b{font-size:17px;line-height:1.3}
#sport .sp-sets{display:flex;flex-direction:column;gap:6px;margin-top:8px}
#sport .sp-row{display:grid;grid-template-columns:20px repeat(var(--nf),minmax(0,1fr)) 40px 30px;gap:5px;align-items:center}
#sport .sp-row.hd{font-size:12px;color:var(--mut);text-align:center}
#sport .sp-row .sn{font-size:13px;color:var(--mut);text-align:center;font-variant-numeric:tabular-nums}
#sport .sp-num{display:flex;align-items:center;background:var(--soft);border:1px solid var(--line);border-radius:10px;overflow:hidden}
#sport .sp-num button{background:transparent;color:var(--ink);min-height:40px;width:30px;padding:0;flex:none;font-size:18px;border-radius:0}
#sport .sp-num button:hover{background:var(--soft2)}
#sport .sp-num input{border:0!important;background:transparent!important;box-shadow:none!important;min-height:40px!important;padding:0 2px!important;text-align:center;font-variant-numeric:tabular-nums;font-size:15px;flex:1;width:100%}
#sport .sp-num:focus-within{border-color:var(--acc)}
#sport .sp-ok{width:40px;min-height:40px;padding:0;background:var(--soft);color:var(--mut);border:1px solid var(--line);font-size:18px}
#sport .sp-ok.on{background:var(--ok);color:#fff;border-color:var(--ok)}
#sport .sp-row.ok .sp-num{background:color-mix(in srgb,var(--ok) 12%,var(--soft))}
#sport .sp-row button.x{width:30px;min-height:36px;font-size:18px}
#sport .sp-hint{font-size:13px;color:var(--mut);margin-top:2px}
#sport .sp-bar{position:sticky;top:6px;z-index:5;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 12px;margin-bottom:12px;box-shadow:0 4px 14px light-dark(#0001,#0005)}
#sport .sp-dur{font:600 24px 'Geist Mono',ui-monospace,monospace;font-variant-numeric:tabular-nums}
#sport .sp-rest{border-radius:14px;padding:12px;margin-bottom:12px;background:var(--accs);display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between}
#sport .sp-rest .sp-rt{font:700 34px/1 'Geist Mono',ui-monospace,monospace;color:var(--acc2);font-variant-numeric:tabular-nums}
#sport .sp-rest .track{flex:1 1 100%;order:3}
#sport .sp-rest.end{background:light-dark(#e3f4e9,#1d3b2a)}
#sport .sp-tpl{display:flex;flex-direction:column;gap:8px}
#sport .sp-tpl p{margin:0;font-size:13px;color:var(--mut)}
.sp-pr{display:inline-flex;align-items:center;gap:4px;background:light-dark(#fff1c7,#4a3a0c);color:light-dark(#7a5300,#ffd76a);border-radius:20px;padding:1px 9px;font-size:12px;font-weight:700}
#sport .sp-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;max-width:420px}
#sport .sp-cal span{text-align:center;font-size:12px;color:var(--mut)}
#sport .sp-cal button{min-height:40px;padding:0;background:var(--soft);color:var(--ink);font-weight:500;border-radius:9px;position:relative}
#sport .sp-cal button.on{background:var(--accb,var(--acc));color:#fff}
#sport .sp-cal button.td{box-shadow:inset 0 0 0 2px var(--ink)}
#sport .sp-cal button.sel{outline:3px solid var(--info);outline-offset:1px}
#sport .sp-cal button:disabled{opacity:.4}
#sport .sp-wc{border:1px solid var(--line);border-radius:var(--r);padding:12px;margin-bottom:10px}
#sport .sp-wc ul{margin:8px 0 0;padding-left:18px;font-size:14px}
#sport .sp-mus{display:flex;flex-wrap:wrap;gap:6px}
#sport .sp-mus span{border-radius:20px;padding:3px 10px;font-size:13px;font-weight:600;color:#fff}
#sport svg text{fill:var(--mut);font-size:11px;font-family:inherit}
#sport .sp-lib li{gap:10px;flex-wrap:wrap}
#sport .sp-lib li .grow{min-width:150px}
.sp-pk button{justify-content:space-between;display:flex;gap:8px;text-align:left;background:var(--soft);color:var(--ink);font-weight:500;white-space:normal}
.sp-pk button.on{background:var(--accs);box-shadow:inset 0 0 0 2px var(--acc)}
.sp-pk{max-height:min(50vh,420px);overflow:auto;margin-top:10px;display:flex;flex-direction:column;gap:4px}
@media(max-width:520px){#sport .sp-num button{width:26px}#sport .sp-dur{font-size:20px}}
</style>`;

/* ---------- umumiy ---------- */
const tabsHTML=()=>`<div class="seg sp-tabs" role="tablist" id="sp-tabs">${TABS.map(([k,l])=>`<button type="button" role="tab" data-tab="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}">${l}${k=='run'&&st.cur?' •':''}</button>`).join('')}</div>`;
function render(){if(!el)return;EXM=exMapOf(st);el.innerHTML=CSS+`<div class="head"><div><h2>Mashg‘ulotlar jurnali</h2><p class="sub">Setlarni tez yozing, dam olish taymeri, rekordlar, taraqqiyot grafigi va haftalik hisobot.</p></div></div>${tabsHTML()}<div id="sp-p"></div>`;draw()}
function draw(){const t=st.ui.tab;({run:drawRun,hist:drawHist,prog:drawProg,lib:drawLib,body:drawBody})[t]();tickNow()}
function setTab(t){st.ui.tab=t;save();$$('#sp-tabs button',el).forEach(b=>{const on=b.dataset.tab==t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});draw()}
const exName=id=>(EXM[id]||{n:'O‘chirilgan mashq'}).n;
function lastItem(exId,skipId){const ws=st.w.slice().sort(wSort).reverse();for(const w of ws){if(w.id==skipId)continue;const it=(w.items||[]).find(i=>i.ex==exId);if(it&&it.sets.length)return{it,d:w.d}}return null}
const musChips=mus=>`<div class="sp-mus">${MUS.filter(m=>mus[m[0]]).map(m=>`<span style="background:${m[2]}">${m[1]} · ${mus[m[0]]} set</span>`).join('')||'<span class="muted small" style="color:var(--mut);padding:0">Hali mashq qilinmagan</span>'}</div>`;

/* ---------- mashg‘ulot (boshlash) ---------- */
function drawRun(){const P=$('sp-p');if(st.cur)return drawSession();
 const td=today(),wk=weekSum(st.w,wkStart(td),EXM),sk=weekStreak(st.w,td,st.o.goal),last=st.w.slice().sort(wSort).pop();
 P.innerHTML=`<div class="grid" style="margin-bottom:12px"><div class="stat hi"><small>Bu hafta</small><b>${wk.n} / ${st.o.goal}</b><small>mashg‘ulot</small></div><div class="stat"><small>Hajm (bu hafta)</small><b>${num(Math.round(wk.v))} kg</b><small>${wk.sets} ta set · ${Math.round(wk.min)} daq</small></div><div class="stat"><small>Seriya</small><b>${sk} hafta</b><small>haftasiga ${st.o.goal}+ mashg‘ulot</small></div><div class="stat"><small>Oxirgi mashg‘ulot</small><b>${last?(dayDiff(pd(last.d),pd(td))==0?'Bugun':dayDiff(pd(last.d),pd(td))+' kun oldin'):'—'}</b><small>${last?esc(last.n):'hali yo‘q'}</small></div></div>
 <p class="small muted" style="margin:0 0 6px">Bu hafta ishlagan mushaklar:</p>${musChips(wk.mus)}
 <h3>Boshlash</h3><div class="row"><button type="button" id="sp-empty">Bo‘sh mashg‘ulot boshlash</button>${last?`<button type="button" class="ghost" data-rep="${last.id}">Oxirgisini takrorlash: ${esc(last.n)}</button>`:''}</div>
 <h3>Shablonlar va dasturlar</h3><div class="grid g2">${st.tpl.map(t=>`<div class="card sp-tpl"><b>${esc(t.n)}</b><p>${t.x.map(id=>esc(exName(id))).join(' · ')||'Mashq yo‘q'}</p><div class="row tight"><button type="button" class="sm" data-tst="${t.id}">Boshlash</button><button type="button" class="ghost sm" data-ted="${t.id}">Tahrirlash</button><button type="button" class="x" data-tdel="${t.id}" aria-label="“${esc(t.n)}” shablonini o‘chirish">×</button></div></div>`).join('')}</div>
 <div class="row" style="margin-top:10px"><button type="button" class="ghost" id="sp-tnew">+ Yangi shablon</button></div>
 <details><summary>Sozlamalar</summary><div class="stack" style="padding-bottom:10px">
  <div class="srow"><div><b>Dam olish vaqti</b><span class="muted small">Set belgilangach boshlanadi</span></div><div class="seg" data-o="rest">${RESTS.map(v=>`<button type="button" data-v="${v}" class="${st.o.rest==v?'on':''}">${v<60?v+' s':v/60+' daq'}</button>`).join('')}</div></div>
  <div class="srow"><div><b>Og‘irlik qadami</b><span class="muted small">− / + tugmalari uchun</span></div><div class="seg" data-o="step">${STEPS.map(v=>`<button type="button" data-v="${v}" class="${st.o.step==v?'on':''}">${num(v)} kg</button>`).join('')}</div></div>
  <div class="srow"><div><b>Haftalik maqsad</b><span class="muted small">Seriya shu bo‘yicha hisoblanadi</span></div><div class="seg" data-o="goal">${[1,2,3,4,5,6].map(v=>`<button type="button" data-v="${v}" class="${st.o.goal==v?'on':''}">${v}</button>`).join('')}</div></div>
  <div class="srow"><div><b>Avtomatik dam olish</b><span class="muted small">Set bajarilganda taymer o‘zi boshlansin</span></div><label class="ck"><input type="checkbox" id="sp-auto" ${st.o.auto?'checked':''}>Yoqilgan</label></div>
  <div class="srow"><div><b>Ovozli signal</b><span class="muted small">Dam olish tugashidan oldin va tugaganda</span></div><label class="ck"><input type="checkbox" id="sp-snd" ${st.o.snd?'checked':''}>Yoqilgan</label></div>
 </div></details>`}
function mkItem(exId,nSets){const e=EXM[exId];const prev=lastItem(exId);let sets;
 if(prev)sets=prev.it.sets.map(s=>({w:s.w,r:s.r,s:s.s,km:s.km,ok:false}));else sets=Array.from({length:nSets||(e&&(e.t=='dt'||e.t=='t')?1:3)},()=>({w:e&&e.t=='wr'?20:undefined,r:e&&(e.t=='wr'||e.t=='r')?10:undefined,s:e&&e.t=='t'?30:e&&e.t=='dt'?1200:undefined,km:e&&e.t=='dt'?3:undefined,ok:false}));
 return{ex:exId,sets}}
function startSession(name,exIds){ensureAC();st.cur={id:uid(),n:name||'Mashg‘ulot',st:Date.now(),d:today(),items:(exIds||[]).filter(id=>EXM[id]).map(id=>mkItem(id)),rest:null};st.ui.tab='run';save();render();toast('Mashg‘ulot boshlandi — omad!')}

/* ---------- faol mashg‘ulot ---------- */
const fval=(s,f)=>f=='mn'?(s.s?r1(s.s/60):''):(s[f]==null||s[f]===''?'':s[f]);
const fset=(s,f,v)=>{if(f=='mn')s.s=isNaN(v)?0:Math.round(v*60);else s[f]=isNaN(v)?0:v};
const fstep=f=>f=='w'?+st.o.step:f=='r'?1:f=='s'?5:f=='mn'?1:.5;
function itemHTML(it,i){const e=EXM[it.ex]||{n:'?',t:'wr',m:'kokrak'};const F=FIELDS[e.t];const prev=lastItem(it.ex,st.cur.id);const pb=prEvents(st.w,EXM).best[it.ex];const m=musOf(e.m);const allOk=it.sets.length&&it.sets.every(s=>s.ok);
 return`<div class="sp-it${allOk?' done':''}" data-i="${i}"><div class="sp-ih"><div><b>${esc(e.n)}</b><div class="sp-hint"><span class="dotc" style="background:${m[2]}"></span> ${m[1]} · ${TYPES[e.t]}</div></div>
  <div class="row tight" style="flex-wrap:nowrap"><button type="button" class="x" data-a="up" aria-label="Yuqoriga" ${i?'':'disabled'}>↑</button><button type="button" class="x" data-a="rm" aria-label="Mashqni olib tashlash">×</button></div></div>
  ${prev?`<div class="sp-hint">Oldingi (${fshort(pd(prev.d))}): ${prev.it.sets.map(s=>fmtSet(s,e.t)).join(', ')}</div>`:'<div class="sp-hint">Bu mashq birinchi marta</div>'}
  ${pb?`<div class="sp-hint">Rekord: ${(PRK[e.t]||[]).filter(([k])=>pb[k]).map(([k,l])=>l.toLowerCase()+' '+fmtPR(k,pb[k])).join(' · ')}</div>`:''}
  <div class="sp-sets" style="--nf:${F.length}"><div class="sp-row hd" aria-hidden="true"><span>#</span>${F.map(f=>`<span>${f[1]}</span>`).join('')}<span>✓</span><span></span></div>
  ${it.sets.map((s,j)=>`<div class="sp-row${s.ok?' ok':''}"><span class="sn">${j+1}</span>${F.map(([f,u])=>`<div class="sp-num"><button type="button" data-a="dec" data-j="${j}" data-f="${f}" aria-label="${u} kamaytirish" tabindex="-1">−</button><input inputmode="decimal" autocomplete="off" data-j="${j}" data-f="${f}" value="${esc(fval(s,f))}" aria-label="${j+1}-set, ${u}"><button type="button" data-a="inc" data-j="${j}" data-f="${f}" aria-label="${u} oshirish" tabindex="-1">+</button></div>`).join('')}
   <button type="button" class="sp-ok${s.ok?' on':''}" data-a="ok" data-j="${j}" aria-pressed="${!!s.ok}" aria-label="${j+1}-set bajarildi">✓</button><button type="button" class="x" data-a="del" data-j="${j}" aria-label="${j+1}-setni o‘chirish">×</button></div>`).join('')}</div>
  <div class="row tight" style="margin-top:8px"><button type="button" class="ghost sm" data-a="add">+ Set (oldingisidan nusxa)</button>${e.t=='wr'&&it.sets.length?`<span class="muted tiny">1RM ≈ ${num(r1(Math.max(...it.sets.map(s=>e1rm(s.w,s.r)))))} kg</span>`:''}</div></div>`}
function drawSession(){const c=st.cur;const P=$('sp-p');let sets=0,done=0;c.items.forEach(it=>it.sets.forEach(s=>{sets++;if(s.ok)done++}));
 P.innerHTML=`<div class="sp-bar"><div><div class="muted tiny">${esc(c.n)} · ${done}/${sets} set</div><div class="sp-dur" id="sp-dur" aria-label="Mashg‘ulot davomiyligi">0:00</div></div><div class="row tight"><button type="button" class="ghost sm" id="sp-rest0">Dam olish</button><button type="button" class="sm" id="sp-fin">Tugatish</button></div></div>
 <div id="sp-rest" aria-live="polite"></div>
 <label class="f" style="margin-bottom:12px">Mashg‘ulot nomi<input id="sp-name" value="${esc(c.n)}" autocomplete="off"></label>
 <div id="sp-items">${c.items.map(itemHTML).join('')||'<div class="empty">Hali mashq qo‘shilmagan. Pastdagi tugma bilan qo‘shing.</div>'}</div>
 <div class="row"><button type="button" id="sp-addex">+ Mashq qo‘shish</button><button type="button" class="ghost" id="sp-tsave">Shablon sifatida saqlash</button><button type="button" class="danger" id="sp-cancel">Bekor qilish</button></div>
 <label class="f" style="margin-top:14px">Izoh (ixtiyoriy)<textarea id="sp-note" style="min-height:70px" placeholder="Kayfiyat, og‘riq, uyqu…">${esc(c.note||'')}</textarea></label>
 <p class="muted tiny"><kbd>Enter</kbd> — setni bajarilgan deb belgilash va keyingisiga o‘tish.</p>`;tickNow()}
function redrawKeep(){const a=document.activeElement;let sel=null;if(a&&el.contains(a)&&a.dataset){const it=a.closest('[data-i]');if(it)sel=`[data-i="${it.dataset.i}"] ${a.tagName.toLowerCase()}`+['a','j','f'].map(k=>a.dataset[k]!=null?`[data-${k}="${a.dataset[k]}"]`:'').join('')}
 drawSession();if(sel){const n=el.querySelector(sel);if(n)n.focus()}}
function startRest(sec){ensureAC();st.cur.rest={end:Date.now()+sec*1000,total:sec};beeped=-1;save();tickNow()}
function tickNow(){const c=st&&st.cur;const d=el&&$('sp-dur');if(d&&c)d.textContent=fmtClock((Date.now()-c.st)/1000);
 const R=el&&$('sp-rest');if(!R||!c)return;const r=c.rest;if(!r){R.innerHTML='';return}
 const left=Math.ceil((r.end-Date.now())/1000);
 if(left<=0){if(beeped!=0&&left>-2){beeped=0;beep('d');toast('Dam olish tugadi — keyingi set!')}
  if(left<-120){c.rest=null;saveD();R.innerHTML='';return}
  const oe=R.querySelector('.sp-rest.end .sp-rt');if(oe){oe.textContent='+'+fmtClock(-left);return}
  R.innerHTML=`<div class="sp-rest end"><div><div class="muted tiny">Dam olish tugadi</div><div class="sp-rt" style="color:var(--ok)">+${fmtClock(-left)}</div></div><button type="button" class="ghost sm" data-r="x">Yopish</button></div>`;return}
 if(left<=3&&beeped!=left){beeped=left;beep('c')}
 const pct=Math.max(0,Math.min(100,100-(r.end-Date.now())/(r.total*10)));
 const old=R.querySelector('.sp-rt');if(old&&R.querySelector('.sp-rest:not(.end)')){old.textContent=fmtClock(left);R.querySelector('.track i').style.width=pct+'%';return}
 R.innerHTML=`<div class="sp-rest"><div><div class="muted tiny">Dam olish</div><div class="sp-rt" role="timer">${fmtClock(left)}</div></div><div class="row tight"><button type="button" class="ghost sm" data-r="-15" aria-label="15 soniya kamaytirish">−15</button><button type="button" class="ghost sm" data-r="15" aria-label="15 soniya qo‘shish">+15</button><button type="button" class="sm" data-r="x">O‘tkazib yuborish</button></div><div class="track"><i style="width:${pct}%"></i></div></div>`}
function startTick(){stopTick();if(st.cur)tickT=setInterval(tickNow,250)}
function stopTick(){if(tickT){clearInterval(tickT);tickT=null}}
async function finishSession(){const c=st.cur;c.items.forEach(it=>{const e=EXM[it.ex];const F=e?FIELDS[e.t]:[];it.sets=it.sets.filter(s=>s.ok||F.some(([f])=>(+fval(s,f)||0)>0&&f!='w'));it.sets.forEach(s=>s.ok=true)});
 const items=c.items.filter(it=>it.sets.length);
 if(!items.length){if(await confirmBox('Hech bir set yozilmagan. Mashg‘ulotni saqlamasdan yopamizmi?','Yopish',true)){st.cur=null;save();stopTick();render()}return}
 const nd=c.items.reduce((a,it)=>a+it.sets.length,0);
 const {best}=prEvents(st.w,EXM);const prs=[];items.forEach(it=>{const e=EXM[it.ex];if(!e)return;prCheck(best[it.ex],itemBest(it,e.t),e.t).forEach(k=>prs.push({ex:it.ex,k,v:itemBest(it,e.t)[k]}))});
 const w={id:c.id,d:c.d||today(),st:c.st,en:Date.now(),n:($('sp-name')&&$('sp-name').value.trim())||c.n,items,note:c.note||''};
 st.w.push(w);st.cur=null;save();stopTick();render();const V=wVol(w,EXM);
 modal('Mashg‘ulot yakunlandi',`<div class="grid"><div class="stat"><small>Davomiylik</small><b>${fmtSec(wDur(w))}</b></div><div class="stat"><small>Setlar</small><b>${nd}</b></div><div class="stat"><small>Hajm</small><b>${num(Math.round(V.v))} kg</b></div></div>
  ${prs.length?`<h3>Yangi rekordlar</h3><ul class="list">${prs.map(p=>`<li><span class="sp-pr">PR</span> <span class="grow">${esc(exName(p.ex))}: ${(PRK[EXM[p.ex].t].find(x=>x[0]==p.k)||['',''])[1].toLowerCase()}</span><b>${fmtPR(p.k,p.v)}</b></li>`).join('')}</ul>`:'<p class="muted">Bu safar rekord yo‘q — lekin har bir mashg‘ulot natijaga yaqinlashtiradi.</p>'}`,[{label:'Nusxa olish',value:'c',cls:'ghost'},{label:'Zo‘r!',value:null}]).then(v=>{if(v=='c')copy(wText(w))})}
function wText(w){return`${w.n} — ${fdate(pd(w.d))}${wDur(w)?' ('+fmtSec(wDur(w))+')':''}\n`+w.items.map(it=>{const e=EXM[it.ex]||{t:'wr'};return'• '+exName(it.ex)+': '+it.sets.map(s=>fmtSet(s,e.t)).join(', ')}).join('\n')+(w.note?'\nIzoh: '+w.note:'')}

/* ---------- mashq tanlash oynasi ---------- */
function pickEx(title,pre){const chosen=(pre||[]).slice();let q='',mf='';const box=document.createElement('div');let okBtn=null;
 const draw=()=>{const list=BEX.concat(st.ex).filter(e=>(!mf||e.m==mf)&&(!q||e.n.toLowerCase().includes(q)));
  box.querySelector('.sp-pk').innerHTML=list.map(e=>{const i=chosen.indexOf(e.id);return`<button type="button" data-id="${e.id}" class="${i>=0?'on':''}" aria-pressed="${i>=0}"><span>${esc(e.n)}<br><span class="muted tiny">${musOf(e.m)[1]} · ${TYPES[e.t]}</span></span>${i>=0?`<b>${i+1}</b>`:''}</button>`}).join('')||'<p class="muted">Topilmadi. Yangi mashqni “Mashqlar” bo‘limida qo‘shing.</p>';
  box.querySelector('.chips').innerHTML=[['','Hammasi']].concat(MUS.map(m=>[m[0],m[1]])).map(([k,l])=>`<button type="button" class="chip${mf==k?' on':''}" data-m="${k}">${l}</button>`).join('');
  if(okBtn)okBtn.textContent='Tanlash ('+chosen.length+')'};
 box.innerHTML='<input placeholder="Mashq nomini qidiring…" aria-label="Mashq qidirish" autocomplete="off"><div class="chips" style="margin-top:8px"></div><div class="sp-pk"></div>';
 box.querySelector('input').addEventListener('input',e=>{q=e.target.value.toLowerCase().trim();draw()});
 box.addEventListener('click',e=>{const m=e.target.closest('[data-m]');if(m){mf=m.dataset.m;draw();return}const b=e.target.closest('[data-id]');if(b){const i=chosen.indexOf(b.dataset.id);if(i<0)chosen.push(b.dataset.id);else chosen.splice(i,1);draw()}});
 draw();return modal(title,box,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Tanlash',value:()=>chosen.slice()}],{onOpen:m=>{okBtn=m.querySelector('.row.end button:last-child');draw()}})}

/* ---------- tarix ---------- */
function drawHist(){const P=$('sp-p');const td=today();const cm=st.ui.cm;const first=pd(cm+'-01');const y=first.getFullYear(),mo=first.getMonth();const nd=new Date(y,mo+1,0).getDate();const lead=(first.getDay()+6)%7;
 const byD={};st.w.forEach(w=>(byD[w.d]=byD[w.d]||[]).push(w));const {ev}=prEvents(st.w,EXM);const prW={};ev.forEach(e=>prW[e.w]=(prW[e.w]||0)+1);
 let cal=['Du','Se','Ch','Pa','Ju','Sh','Ya'].map(x=>`<span>${x}</span>`).join('');for(let i=0;i<lead;i++)cal+='<span></span>';
 let mc=0;for(let i=1;i<=nd;i++){const k=ds(new Date(y,mo,i));const n=(byD[k]||[]).length;if(n)mc++;cal+=`<button type="button" data-day="${k}" class="${n?'on':''}${k==td?' td':''}${st.ui.day==k?' sel':''}" ${k>td?'disabled':''} aria-label="${fdate(pd(k))}${n?': '+n+' ta mashg‘ulot':''}">${i}</button>`}
 const weeks=[];for(let i=7;i>=0;i--){const s=ds(addD(pd(wkStart(td)),-7*i));weeks.push([s,weekSum(st.w,s,EXM)])}const mx=Math.max(1,...weeks.map(w=>w[1].v));
 const list=st.w.slice().sort(wSort).reverse().filter(w=>!st.ui.day||w.d==st.ui.day);
 P.innerHTML=`<div class="grid" style="margin-bottom:14px"><div class="stat hi"><small>Haftalik seriya</small><b>${weekStreak(st.w,td,st.o.goal)} hafta</b><small>maqsad: ${st.o.goal} ta/hafta</small></div><div class="stat"><small>Kunlik seriya</small><b>${dayStreak(st.w,td)} kun</b></div><div class="stat"><small>${cap(OYLAR[mo])}da</small><b>${mc} kun</b><small>mashg‘ulot</small></div><div class="stat"><small>Jami</small><b>${st.w.length} ta</b><small>${num(Math.round(st.w.reduce((a,w)=>a+wDur(w),0)/3600))} soat</small></div></div>
 <div class="split"><div><div class="row between" style="max-width:420px;margin-bottom:8px"><button type="button" class="ghost sm" data-cm="-1" aria-label="Oldingi oy">‹</button><b>${cap(OYLAR[mo])} ${y}</b><button type="button" class="ghost sm" data-cm="1" aria-label="Keyingi oy">›</button></div><div class="sp-cal">${cal}</div>${st.ui.day?`<p class="small"><button type="button" class="link" data-day="">Kun filtrini olib tashlash (${fshort(pd(st.ui.day))})</button></p>`:''}</div>
 <div><h3 style="margin-top:0">So‘nggi 8 hafta hajmi</h3><div class="bars">${weeks.map(([s,w])=>`<div class="bar"><span>${fshort(pd(s))}</span><div><i style="width:${w.v/mx*100}%"></i></div><span class="tiny">${w.n} ta · ${num(Math.round(w.v/1000*10)/10)} t</span></div>`).join('')}</div></div></div>
 <h3>Mashg‘ulotlar ${st.ui.day?'— '+fdate(pd(st.ui.day)):''}</h3>
 ${list.length?list.slice(0,40).map(w=>{const V=wVol(w,EXM);return`<div class="sp-wc"><div class="row between"><div><b>${esc(w.n)}</b> ${prW[w.id]?`<span class="sp-pr">PR × ${prW[w.id]}</span>`:''}<div class="muted tiny">${fdate(pd(w.d),true)}${wDur(w)?' · '+fmtSec(wDur(w)):''} · ${V.n} set${V.v?' · '+num(Math.round(V.v))+' kg':''}</div></div>
  <div class="row tight"><button type="button" class="ghost sm" data-wc="${w.id}">Nusxa</button><button type="button" class="ghost sm" data-rep="${w.id}">Takrorlash</button><button type="button" class="ghost sm" data-wt="${w.id}">Shablon qilish</button><button type="button" class="x" data-wd="${w.id}" aria-label="Mashg‘ulotni o‘chirish">×</button></div></div>
  <ul>${w.items.map(it=>{const e=EXM[it.ex]||{t:'wr'};return`<li>${esc(exName(it.ex))}: <span class="muted">${it.sets.map(s=>fmtSet(s,e.t)).join(', ')}</span></li>`}).join('')}</ul>${w.note?`<p class="small muted" style="margin:6px 0 0">${esc(w.note)}</p>`:''}</div>`}).join(''):'<div class="empty">Bu kunda mashg‘ulot yo‘q.</div>'}`}

/* ---------- taraqqiyot ---------- */
function exHist(exId){const e=EXM[exId];if(!e)return[];return st.w.slice().sort(wSort).map(w=>{const it=(w.items||[]).find(i=>i.ex==exId);if(!it)return null;const b=itemBest(it,e.t);return b.n?Object.assign({d:w.d,sets:it.sets},b):null}).filter(Boolean)}
function chart(pts,fmt,lab){if(pts.length<2)return'<div class="empty">Grafik uchun kamida 2 ta mashg‘ulot kerak.</div>';const W=600,H=210,L=50,R=14,T=14,B=28;
 let mn=Math.min(...pts.map(p=>p.v)),mx=Math.max(...pts.map(p=>p.v));if(mx==mn){mx+=1;mn=Math.max(0,mn-1)}const padv=(mx-mn)*.12;mn=Math.max(0,mn-padv);mx+=padv;
 const x=i=>L+i*(W-L-R)/(pts.length-1),y=v=>T+(1-(v-mn)/(mx-mn))*(H-T-B);let g='';
 for(let k=0;k<=3;k++){const v=mn+(mx-mn)*k/3;g+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end">${esc(fmt(v))}</text>`}
 const bi=pts.reduce((b,p,i)=>p.best?i:b,-1);
 g+=`<polyline fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round" points="${pts.map((p,i)=>x(i)+','+y(p.v)).join(' ')}"/>`+pts.map((p,i)=>`<circle cx="${x(i)}" cy="${y(p.v)}" r="${i==bi?6:3.5}" fill="${i==bi?'var(--warn)':'var(--acc)'}"><title>${fshort(pd(p.d))}: ${esc(fmt(p.v))}</title></circle>`).join('');
 [0,Math.floor((pts.length-1)/2),pts.length-1].filter((v,i,a)=>a.indexOf(v)==i).forEach(i=>g+=`<text x="${x(i)}" y="${H-8}" text-anchor="middle">${fshort(pd(pts[i].d))}</text>`);
 return`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(lab)}" style="display:block">${g}</svg>`}
const METRICS={wr:[['e1','Taxminiy 1RM (Epley)'],['w','Eng og‘ir vazn'],['v','Seans hajmi'],['r','Eng ko‘p takror']],r:[['r','Bir setda takror'],['tr','Jami takror']],t:[['s','Eng uzoq vaqt']],dt:[['km','Masofa'],['pace','Temp (min/km)']]};
function drawProg(){const P=$('sp-p');const used={};st.w.forEach(w=>w.items.forEach(it=>used[it.ex]=(used[it.ex]||0)+1));const ids=Object.keys(used).filter(id=>EXM[id]).sort((a,b)=>used[b]-used[a]);
 if(!ids.length){P.innerHTML='<div class="empty">Taraqqiyotni ko‘rish uchun birinchi mashg‘ulotni yakunlang.</div>';return}
 if(!ids.includes(st.ui.pe))st.ui.pe=ids[0];const e=EXM[st.ui.pe];const MS=METRICS[e.t];if(!MS.some(m=>m[0]==st.ui.pm))st.ui.pm=MS[0][0];const mk=st.ui.pm;
 const H=exHist(e.id);let run=null;const pts=H.filter(h=>h[mk]>0).map(h=>{const b=run==null||better(mk,h[mk],run);if(b)run=h[mk];return{d:h.d,v:mk=='pace'?h[mk]/60:h[mk],best:false}});
 if(pts.length){let bi=0;pts.forEach((p,i)=>{if(mk=='pace'?p.v<pts[bi].v:p.v>pts[bi].v)bi=i});pts[bi].best=true}
 const fmt=mk=='pace'?v=>fmtPace(v*60).replace(' /km',''):mk=='s'?v=>fmtSec(v):mk=='km'?v=>num(v,1):mk=='r'||mk=='tr'?v=>num(Math.round(v)):v=>num(Math.round(v));
 const {best,ev}=prEvents(st.w,EXM);const pb=best[e.id]||{};const fst=H[0],lst=H[H.length-1];
 const gain=fst&&lst&&fst!==lst&&fst[mk]>0?(mk=='pace'?(fst[mk]-lst[mk])/fst[mk]:(lst[mk]-fst[mk])/fst[mk])*100:null;
 P.innerHTML=`<div class="row" style="margin-bottom:12px"><select id="sp-pe" aria-label="Mashq" style="flex:1 1 260px">${ids.map(id=>`<option value="${id}" ${id==e.id?'selected':''}>${esc(EXM[id].n)} (${used[id]})</option>`).join('')}</select></div>
 <div class="seg" id="sp-pm" style="margin-bottom:12px">${MS.map(([k,l])=>`<button type="button" data-pm="${k}" class="${k==mk?'on':''}">${l}</button>`).join('')}</div>
 ${chart(pts,fmt,e.n+' — '+(MS.find(m=>m[0]==mk)||['',''])[1])}
 <div class="grid" style="margin-top:12px">${(PRK[e.t]||[]).map(([k,l])=>`<div class="stat"><small>${l} <span class="sp-pr">PR</span></small><b>${pb[k]?fmtPR(k,pb[k]):'—'}</b><small>${pb[k+'D']?fdate(pd(pb[k+'D'])):''}</small></div>`).join('')}${gain!=null?`<div class="stat"><small>O‘zgarish (birinchi → oxirgi)</small><b class="${gain>=0?'ok':'bad'}">${gain>=0?'+':''}${num(gain,1)}%</b><small>${H.length} ta mashg‘ulot</small></div>`:''}</div>
 ${e.t=='wr'&&pb.e1?`<details><summary>1RM foizlari jadvali</summary><p class="muted small">Taxminiy 1RM ${num(r1(pb.e1))} kg asosida (Epley: vazn × (1 + takror/30)).</p><div class="scroll"><table><tr><th>Foiz</th><th class="n">Vazn</th><th class="n">≈ takror</th></tr>${[95,90,85,80,75,70,65,60].map(p=>{const w=pb.e1*p/100;return`<tr><td>${p}%</td><td class="n">${num(Math.round(w/st.o.step)*st.o.step)} kg</td><td class="n">${Math.max(1,Math.round(30*(100/p-1)))}</td></tr>`}).join('')}</table></div></details>`:''}
 <h3>Mashg‘ulotlar bo‘yicha</h3><div class="scroll"><table><tr><th>Sana</th><th>Setlar</th>${e.t=='wr'?'<th class="n">1RM</th><th class="n">Hajm</th>':''}</tr>${H.slice().reverse().slice(0,20).map(h=>`<tr><td>${fshort(pd(h.d))}</td><td class="small">${h.sets.map(s=>fmtSet(s,e.t)).join(', ')}</td>${e.t=='wr'?`<td class="n">${num(r1(h.e1))}</td><td class="n">${num(Math.round(h.v))}</td>`:''}</tr>`).join('')}</table></div>
 <h3>Rekordlar devori</h3>${ev.length?`<ul class="list">${ev.slice().reverse().slice(0,12).map(p=>`<li><span class="sp-pr">PR</span><span class="grow">${esc(exName(p.ex))} <span class="muted small">· ${(PRK[EXM[p.ex].t].find(x=>x[0]==p.k)||['',''])[1].toLowerCase()}</span></span><span class="small muted">${fshort(pd(p.d))}</span><b>${fmtPR(p.k,p.val)}</b></li>`).join('')}</ul>`:'<div class="empty">Hali rekord yo‘q — bir mashqni ikki marta bajaring.</div>'}`}

/* ---------- mashqlar kutubxonasi ---------- */
function drawLib(){const P=$('sp-p');const q=(st.ui.lq||'').toLowerCase();const mf=st.ui.mf;const {best}=prEvents(st.w,EXM);
 const all=BEX.concat(st.ex).filter(e=>(!mf||e.m==mf)&&(!q||e.n.toLowerCase().includes(q)));
 P.innerHTML=`<div class="box stack" style="margin-bottom:14px"><b>Yangi mashq qo‘shish</b><div class="row"><input id="sp-nn" placeholder="Masalan: Gantel bilan pullover" aria-label="Mashq nomi" autocomplete="off"><select id="sp-nm" aria-label="Mushak guruhi" style="flex:0 1 160px">${MUS.map(m=>`<option value="${m[0]}">${m[1]}</option>`).join('')}</select><select id="sp-nt" aria-label="Turi" style="flex:0 1 200px">${Object.entries(TYPES).map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select><button type="button" id="sp-nadd">Qo‘shish</button></div></div>
 <div class="row" style="margin-bottom:8px"><input id="sp-lq" placeholder="Qidirish…" value="${esc(st.ui.lq||'')}" aria-label="Mashqlardan qidirish" autocomplete="off"></div>
 <div class="chips" id="sp-mf" style="margin-bottom:10px">${[['','Hammasi']].concat(MUS.map(m=>[m[0],m[1]])).map(([k,l])=>`<button type="button" class="chip${mf==k?' on':''}" data-mf="${k}">${l}</button>`).join('')}</div>
 ${MUS.filter(m=>all.some(e=>e.m==m[0])).map(m=>`<h3><span class="dotc" style="background:${m[2]}"></span> ${m[1]} <span class="muted small">${all.filter(e=>e.m==m[0]).length} ta</span></h3><ul class="list sp-lib">${all.filter(e=>e.m==m[0]).map(e=>{const b=best[e.id];const k=(PRK[e.t]||[])[0];return`<li><span class="grow">${esc(e.n)} ${e.c?'<span class="tag acc">o‘zim</span>':''}<br><span class="muted tiny">${TYPES[e.t]}${b&&k&&b[k[0]]?' · rekord: '+fmtPR(k[0],b[k[0]]):''}</span></span>${b?`<button type="button" class="ghost sm" data-pg="${e.id}">Grafik</button>`:''}${e.c?`<button type="button" class="ghost sm" data-ren="${e.id}">Nomi</button><button type="button" class="x" data-exd="${e.id}" aria-label="O‘chirish">×</button>`:''}</li>`}).join('')}</ul>`).join('')||'<div class="empty">Topilmadi.</div>'}`}

/* ---------- tana o‘lchamlari ---------- */
function drawBody(){const P=$('sp-p');const L=st.body.slice().sort((a,b)=>a.d<b.d?-1:1);const bm=BODY.some(b=>b[0]==st.ui.bm)?st.ui.bm:'vazn';const B=BODY.find(b=>b[0]==bm);
 const pts=L.filter(x=>x.v[bm]>0).map(x=>({d:x.d,v:x.v[bm]}));const lastOf=k=>{for(let i=L.length-1;i>=0;i--)if(L[i].v[k]>0)return L[i].v[k];return null};const firstOf=k=>{const f=L.find(x=>x.v[k]>0);return f?f.v[k]:null};
 P.innerHTML=`<div class="box stack" style="margin-bottom:14px"><b>Yangi o‘lchov</b><div class="grid">${'<label class="f">Sana<input type="date" id="sp-bd" value="'+today()+'" max="'+today()+'"></label>'+BODY.map(([k,l,u])=>`<label class="f">${l}, ${u}<input inputmode="decimal" data-bk="${k}" placeholder="${lastOf(k)!=null?num(lastOf(k)):''}" autocomplete="off"></label>`).join('')}</div><div class="row"><button type="button" id="sp-badd">Saqlash</button><span class="muted small">Faqat o‘lchagan maydonlaringizni to‘ldiring.</span></div></div>
 <div class="grid" style="margin-bottom:12px">${BODY.map(([k,l,u])=>{const a=firstOf(k),b=lastOf(k);if(b==null)return'';const d=b-a;return`<div class="stat"><small>${l}</small><b>${num(b)} ${u}</b><small class="${d<0?'ok':d>0?'warn':''}">${d?(d>0?'+':'−')+num(Math.abs(r1(d)))+' '+u+' boshidan':'o‘zgarishsiz'}</small></div>`}).join('')}</div>
 <div class="seg" id="sp-bm" style="margin-bottom:10px">${BODY.map(([k,l])=>`<button type="button" data-bm="${k}" class="${k==bm?'on':''}">${l}</button>`).join('')}</div>
 ${chart(pts,v=>num(r1(v)),B[1]+' o‘zgarishi')}
 <h3>Yozuvlar</h3>${L.length?`<div class="scroll"><table><tr><th>Sana</th>${BODY.map(b=>`<th class="n">${b[1]}</th>`).join('')}<th></th></tr>${L.slice().reverse().map(x=>`<tr><td>${fshort(pd(x.d))} ${pd(x.d).getFullYear()}</td>${BODY.map(([k])=>`<td class="n">${x.v[k]>0?num(x.v[k]):'—'}</td>`).join('')}<td><button type="button" class="x" data-bdel="${x.id}" aria-label="O‘chirish">×</button></td></tr>`).join('')}</table></div>`:'<div class="empty">Hali o‘lchov yo‘q.</div>'}`}

/* ---------- hodisalar ---------- */
function curItem(t){const n=t.closest('[data-i]');return n?{i:+n.dataset.i,it:st.cur.items[+n.dataset.i]}:null}
async function onClick(e){const t=e.target.closest('button');if(!t||!el.contains(t))return;const d=t.dataset;
 if(d.tab){setTab(d.tab);return}
 const so=t.closest('[data-o]');if(so&&d.v!=null){st.o[so.dataset.o]=+d.v;save();drawRun();return}
 if(t.id=='sp-empty'){startSession('Mashg‘ulot',[]);return}
 if(d.tst){const tp=st.tpl.find(x=>x.id==d.tst);if(tp)startSession(tp.n,tp.x);return}
 if(d.rep){const w=st.w.find(x=>x.id==d.rep);if(!w)return;if(st.cur){toast('Avval joriy mashg‘ulotni tugating');return}startSession(w.n,w.items.map(i=>i.ex));return}
 if(d.tdel){const i=st.tpl.findIndex(x=>x.id==d.tdel);if(i<0)return;const old=st.tpl[i];if(!await confirmBox(`“${old.n}” shabloni o‘chirilsinmi?`,'O‘chirish',true))return;st.tpl.splice(i,1);save();drawRun();toast('Shablon o‘chirildi',{undo:()=>{st.tpl.splice(i,0,old);save();drawRun()}});return}
 if(d.ted||t.id=='sp-tnew'){const tp=d.ted?st.tpl.find(x=>x.id==d.ted):null;const n=await promptBox(tp?'Shablon nomi':'Yangi shablon nomi',tp?tp.n:'','Masalan: Yuqori tana');if(n==null)return;const x=await pickEx('Shablon mashqlari',tp?tp.x:[]);if(!x)return;
  if(tp){tp.n=n.trim()||tp.n;tp.x=x}else st.tpl.push({id:uid(),n:n.trim()||'Yangi shablon',x});save();drawRun();toast('Shablon saqlandi');return}
 /* faol mashg‘ulot */
 if(st.cur&&st.ui.tab=='run'){const c=st.cur;
  if(t.id=='sp-fin'){finishSession();return}
  if(t.id=='sp-cancel'){if(await confirmBox('Mashg‘ulot bekor qilinsinmi? Yozilgan setlar saqlanmaydi.','Bekor qilish',true)){const old=st.cur;st.cur=null;save();stopTick();render();toast('Mashg‘ulot bekor qilindi',{undo:()=>{st.cur=old;save();render();startTick()}})}return}
  if(t.id=='sp-addex'){const x=await pickEx('Mashq qo‘shish',[]);if(x&&x.length){x.forEach(id=>c.items.push(mkItem(id)));save();drawSession();const its=$$('.sp-it',el);its[its.length-1]&&its[its.length-1].scrollIntoView({block:'nearest'})}return}
  if(t.id=='sp-tsave'){const n=await promptBox('Shablon nomi',c.n);if(n==null)return;st.tpl.push({id:uid(),n:n.trim()||c.n,x:c.items.map(i=>i.ex)});save();toast('Shablon saqlandi');return}
  if(t.id=='sp-rest0'){startRest(st.o.rest);return}
  if(d.r){if(d.r=='x')c.rest=null;else if(c.rest){c.rest.end+=+d.r*1000;c.rest.total=Math.max(1,c.rest.total+ +d.r)}save();$('sp-rest').innerHTML='';tickNow();return}
  const ci=curItem(t);if(!ci||!d.a)return;const {i,it}=ci;const ex=EXM[it.ex]||{t:'wr'};
  if(d.a=='up'&&i>0){c.items.splice(i-1,0,c.items.splice(i,1)[0])}
  else if(d.a=='rm'){const old=c.items.splice(i,1)[0];save();drawSession();toast('Mashq olib tashlandi',{undo:()=>{c.items.splice(i,0,old);save();drawSession()}});return}
  else if(d.a=='add'){const p=it.sets[it.sets.length-1];it.sets.push(p?{w:p.w,r:p.r,s:p.s,km:p.km,ok:false}:mkItem(it.ex,1).sets[0])}
  else if(d.a=='del'){it.sets.splice(+d.j,1)}
  else if(d.a=='ok'){const s=it.sets[+d.j];s.ok=!s.ok;if(s.ok){const F=FIELDS[ex.t];F.forEach(([f])=>{if(fval(s,f)==='')fset(s,f,0)});if(st.o.auto)startRest(st.o.rest);const b=itemBest({sets:[s]},ex.t);const pb=prEvents(st.w,EXM).best[it.ex];const pr=prCheck(pb,b,ex.t).filter(k=>k!='v'&&k!='tr');if(pr.length)toast('Yangi rekord: '+fmtPR(pr[0],b[pr[0]])+' — '+exName(it.ex))}}
  else if(d.a=='inc'||d.a=='dec'){const s=it.sets[+d.j];const f=d.f;const cur=+fval(s,f)||0;let v=Math.max(0,Math.round((cur+(d.a=='inc'?1:-1)*fstep(f))*100)/100);fset(s,f,v)}
  save();redrawKeep();return}
 /* tarix */
 if(d.cm){const x=pd(st.ui.cm+'-01');x.setMonth(x.getMonth()+ +d.cm);st.ui.cm=ds(x).slice(0,7);save();drawHist();return}
 if(d.day!=null){st.ui.day=st.ui.day==d.day?'':d.day;save();drawHist();return}
 if(d.wc){const w=st.w.find(x=>x.id==d.wc);if(w)copy(wText(w),t);return}
 if(d.wt){const w=st.w.find(x=>x.id==d.wt);if(!w)return;const n=await promptBox('Shablon nomi',w.n);if(n==null)return;st.tpl.push({id:uid(),n:n.trim()||w.n,x:w.items.map(i=>i.ex)});save();toast('Shablon yaratildi');return}
 if(d.wd){const i=st.w.findIndex(x=>x.id==d.wd);if(i<0)return;const old=st.w[i];if(!await confirmBox(`${fdate(pd(old.d))} dagi “${old.n}” mashg‘uloti o‘chirilsinmi?`,'O‘chirish',true))return;st.w.splice(i,1);save();drawHist();toast('O‘chirildi',{undo:()=>{st.w.splice(i,0,old);save();drawHist()}});return}
 /* taraqqiyot */
 if(d.pm){st.ui.pm=d.pm;save();drawProg();return}
 if(d.pg){st.ui.pe=d.pg;st.ui.pm='';setTab('prog');return}
 /* kutubxona */
 if(d.mf!=null){st.ui.mf=d.mf;save();drawLib();return}
 if(t.id=='sp-nadd'){const n=$('sp-nn').value.trim();if(!n){toast('Mashq nomini yozing');$('sp-nn').focus();return}if(BEX.concat(st.ex).some(x=>x.n.toLowerCase()==n.toLowerCase())){toast('Bunday mashq allaqachon bor');return}
  st.ex.push({id:'c'+uid(),n,m:$('sp-nm').value,t:$('sp-nt').value,c:1});save();EXM=exMapOf(st);drawLib();toast('“'+n+'” qo‘shildi');return}
 if(d.ren){const x=st.ex.find(e=>e.id==d.ren);if(!x)return;const n=await promptBox('Mashq nomi',x.n);if(n&&n.trim()){x.n=n.trim();save();EXM=exMapOf(st);drawLib()}return}
 if(d.exd){const x=st.ex.find(e=>e.id==d.exd);if(!x)return;const used=st.w.some(w=>w.items.some(i=>i.ex==x.id));if(!await confirmBox(`“${x.n}” o‘chirilsinmi?${used?' Tarixdagi yozuvlarda u “O‘chirilgan mashq” bo‘lib ko‘rinadi.':''}`,'O‘chirish',true))return;st.ex=st.ex.filter(e=>e!==x);save();EXM=exMapOf(st);drawLib();return}
 /* o‘lchamlar */
 if(d.bm){st.ui.bm=d.bm;save();drawBody();return}
 if(t.id=='sp-badd'){const v={};$$('[data-bk]',el).forEach(i=>{const x=pnum(i.value);if(x>0)v[i.dataset.bk]=x});if(!Object.keys(v).length){toast('Kamida bitta o‘lchovni kiriting');return}
  const dd=$('sp-bd').value||today();const ex=st.body.find(b=>b.d==dd);if(ex)Object.assign(ex.v,v);else st.body.push({id:uid(),d:dd,v});save();drawBody();toast('O‘lchov saqlandi');return}
 if(d.bdel){const i=st.body.findIndex(b=>b.id==d.bdel);if(i<0)return;const old=st.body.splice(i,1)[0];save();drawBody();toast('O‘chirildi',{undo:()=>{st.body.splice(i,0,old);save();drawBody()}})}}
function onInput(e){const t=e.target;
 if(t.id=='sp-name'&&st.cur){st.cur.n=t.value;saveD();return}
 if(t.id=='sp-note'&&st.cur){st.cur.note=t.value;saveD();return}
 if(t.id=='sp-lq'){st.ui.lq=t.value;const p=t.selectionStart;drawLib();const n=$('sp-lq');n.focus();n.setSelectionRange(p,p);return}
 if(t.dataset.f&&st.cur){const ci=curItem(t);if(!ci)return;const s=ci.it.sets[+t.dataset.j];if(!s)return;const v=pnum(t.value);fset(s,t.dataset.f,t.value.trim()===''?NaN:v);saveD()}}
function onChange(e){const t=e.target;
 if(t.id=='sp-auto'){st.o.auto=t.checked;save()}
 if(t.id=='sp-snd'){st.o.snd=t.checked;save();if(t.checked){ensureAC();setTimeout(()=>beep('d'),50)}}
 if(t.id=='sp-pe'){st.ui.pe=t.value;st.ui.pm='';save();drawProg()}}
function onKey(e){const t=e.target;
 if(e.key=='Enter'&&t.dataset&&t.dataset.f&&st.cur){e.preventDefault();const ci=curItem(t);if(!ci)return;const j=+t.dataset.j;const s=ci.it.sets[j];if(!s.ok){const b=t.closest('.sp-row').querySelector('[data-a="ok"]');b.click()}
  const nx=el.querySelector(`[data-i="${ci.i}"] input[data-j="${j+1}"]`)||el.querySelector(`[data-i="${ci.i+1}"] input[data-j="0"]`);if(nx){nx.focus();nx.select()}return}
 if(e.key=='Enter'&&t.id=='sp-nn'){e.preventDefault();$('sp-nadd').click()}
 if(t.closest&&t.closest('#sp-tabs')&&(e.key=='ArrowRight'||e.key=='ArrowLeft')){const ks=TABS.map(x=>x[0]);const i=(ks.indexOf(st.ui.tab)+(e.key=='ArrowRight'?1:ks.length-1))%ks.length;setTab(ks[i]);$$('#sp-tabs button',el)[i].focus()}}

FI.app('sport',{
 init(sec){el=sec;st=load();save();EXM=exMapOf(st);render();
  el.addEventListener('click',onClick);el.addEventListener('input',onInput);el.addEventListener('change',onChange);el.addEventListener('keydown',onKey);
  el.addEventListener('focusin',e=>{if(e.target.dataset&&e.target.dataset.f)try{e.target.select()}catch(_){}})},
 onShow(){visible=true;if(!el)return;st=load();EXM=exMapOf(st);render();startTick()},
 onHide(){visible=false;stopTick();if(st)save()},
 summary(){const s=st||load();const m=exMapOf(s);if(s.cur)return{value:fmtSec((Date.now()-s.cur.st)/1000),label:'“'+s.cur.n+'” davom etmoqda'};
  const td=today(),wk=weekSum(s.w,wkStart(td),m);return{value:wk.n+' / '+s.o.goal,label:'bu hafta mashg‘ulot · seriya '+weekStreak(s.w,td,s.o.goal)+' hafta'}},
 _t:{e1rm,itemBest,prCheck,prEvents,weekSum,weekStreak,dayStreak,wkStart,fmtSet,fmtSec,fmtPace,seed,BEX,exMapOf}
});
})();
