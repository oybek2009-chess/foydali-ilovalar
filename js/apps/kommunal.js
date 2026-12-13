/* ====== Kommunal to‘lovlar ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,addM,dayDiff,num,som,pnum,uid,OYLAR,cap,fdate,fshort,PAL,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const K='kommunal';
const MSH=['yan','fev','mar','apr','may','iyn','iyl','avg','sen','okt','noy','dek'];
const ymOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1);
const ymAdd=(k,n)=>{let[y,m]=k.split('-').map(Number);m=m-1+n;y+=Math.floor(m/12);m=((m%12)+12)%12;return y+'-'+pad(m+1)};
const ymT=k=>{const[y,m]=k.split('-').map(Number);return cap(OYLAR[m-1])+' '+y};
const ymS=k=>{const[y,m]=k.split('-').map(Number);return MSH[m-1]+' '+String(y).slice(2)};
const isYm=k=>/^\d{4}-(0[1-9]|1[0-2])$/.test(String(k||''));
const curYm=()=>ymOf(new Date());
const clone=o=>JSON.parse(JSON.stringify(o));
const r3=x=>Math.round(x*1000)/1000;
const KINDS={meter:'Hisoblagich bo‘yicha',fixed:'Qat’iy oylik to‘lov',person:'Kishi boshiga',area:'Maydon bo‘yicha (m²)'};
const METHODS=['Click','Payme','Uzum','Karta','Naqd','Bank','Boshqa'];
const NAMUNA='Namuna tarif — o‘z hisob-fakturangizdan tekshiring';
const PRE={
 elektr:{name:'Elektr',kind:'meter',unit:'kVt·soat',dig:6,col:'#b7791f',tar:{mode:'tier',p:0,tiers:[{to:200,p:600},{to:null,p:1000}],pp:false,fee:0}},
 gaz:{name:'Gaz',kind:'meter',unit:'m³',dig:5,col:'#1d6fb8',tar:{mode:'tier',p:0,tiers:[{to:100,p:1000},{to:null,p:1500}],pp:false,fee:0}},
 sovuq:{name:'Sovuq suv',kind:'meter',unit:'m³',dig:5,col:'#0f8a8a',tar:{mode:'flat',p:2800,tiers:[],pp:false,fee:0}},
 issiq:{name:'Issiq suv',kind:'meter',unit:'m³',dig:5,col:'#c62828',tar:{mode:'flat',p:11000,tiers:[],pp:false,fee:0}},
 issiqlik:{name:'Issiqlik',kind:'area',unit:'m²',col:'#d63384',months:[1,2,3,11,12],tar:{mode:'flat',p:3900,tiers:[],pp:false,fee:0}},
 chiqindi:{name:'Chiqindi',kind:'person',unit:'kishi',col:'#6b7280',tar:{mode:'flat',p:6500,tiers:[],pp:false,fee:0}},
 internet:{name:'Internet va telefon',kind:'fixed',unit:'oy',col:'#8e44ad',tar:{mode:'flat',p:0,tiers:[],pp:false,fee:99000}},
 boshqa:{name:'Boshqa xizmat',kind:'fixed',unit:'oy',col:'#2b9348',tar:{mode:'flat',p:0,tiers:[],pp:false,fee:0}}};
const PREN={elektr:'Elektr',gaz:'Gaz',sovuq:'Sovuq suv',issiq:'Issiq suv',issiqlik:'Issiqlik',chiqindi:'Chiqindi',internet:'Internet / telefon',boshqa:'Boshqa (o‘zingiz sozlaysiz)'};

/* ---------- hisob-kitob ---------- */
function home(st,id){return st.homes.find(h=>h.id==id)||st.homes[0]||{id:'',name:'—',people:1,area:0}}
function tarFor(s,k){const T=(s.tar||[]).slice().sort((a,b)=>a.from.localeCompare(b.from));let t=T[0];for(const x of T)if(x.from<=k)t=x;return t||{mode:'flat',p:0,tiers:[],fee:0,from:k}}
const activeM=(s,k)=>s.kind=='meter'||!s.months||!s.months.length||s.months.includes(+k.slice(5));
const live=(s,k)=>(!s.start||k>=s.start)&&(!s.end||k<=s.end);
function prevRd(st,s,k){const R=st.rd[s.id]||{};let best=null;for(const kk in R)if(kk<k&&R[kk]&&R[kk].v!=null&&(!best||kk>best))best=kk;return best?{k:best,v:R[best].v}:null}
/* sarf: joriy − oldingi; aylanish va almashtirishni hisobga oladi */
function cons(st,s,k){const e=(st.rd[s.id]||{})[k];if(!e||e.v==null)return null;
 const pr=prevRd(st,s,k);let prev=e.prev!=null?e.prev:pr?pr.v:s.init;
 const r={cur:e.v,prev,q:null,raw:null,warn:''};
 if(prev==null||prev===''){r.warn='prev';return r}
 let q;
 if(e.repl){if(e.repl.old<prev||e.v<e.repl.start){r.warn='repl';return r}q=(e.repl.old-prev)+(e.v-e.repl.start)}
 else if(e.roll){const max=Math.pow(10,+s.dig||5);if(e.v>=prev){q=e.v-prev}else q=(max-prev)+e.v}
 else{q=e.v-prev;if(q<0){r.warn='neg';return r}}
 r.raw=r3(q);r.q=r3(q*(+s.k||1));return r}
/* pog‘onali yoki bir xil narx */
function tierCost(q,t,ppl){const lines=[];let cost=0;
 if(t.mode!='tier'){const p=+t.p||0;cost=q*p;lines.push({q,p,a:cost});return{cost,lines}}
 const m=t.pp?Math.max(1,+ppl||1):1;
 const T=(t.tiers||[]).filter(x=>x&&!isNaN(+x.p)).slice().sort((a,b)=>(a.to==null?Infinity:+a.to)-(b.to==null?Infinity:+b.to));
 let lo=0,rest=q;
 for(let i=0;i<T.length&&rest>1e-9;i++){const hi=(i==T.length-1||T[i].to==null)?Infinity:(+T[i].to)*m;const take=Math.min(rest,Math.max(0,hi-lo));
  if(take>0){const p=+T[i].p||0;lines.push({q:r3(take),p,a:take*p,lo,hi});cost+=take*p;rest-=take}lo=hi}
 return{cost,lines}}
function charge(st,s,k){if(!live(s,k))return null;const t=tarFor(s,k),h=home(st,s.home),fee=+t.fee||0;
 if(s.kind=='meter'){const c=cons(st,s,k);if(!c)return null;if(c.q==null)return{a:null,c,fee,lines:[],t};const tc=tierCost(c.q,t,h.people);return{a:Math.round(tc.cost+fee),c,lines:tc.lines,fee,t}}
 if(!activeM(s,k))return null;
 if(s.kind=='fixed')return{a:Math.round(fee),fee,lines:[],t};
 const qty=s.kind=='person'?(+h.people||0):(+h.area||0),p=+t.p||0;
 return{a:Math.round(qty*p+fee),qty,lines:[{q:qty,p,a:qty*p}],fee,t}}
/* qarz/ortiqcha zanjiri: oy boshidagi qoldiq + hisoblangan − to‘langan */
function ledger(st,s,upto){const pays=st.pay.filter(p=>p.svc==s.id);const R=st.rd[s.id]||{};
 let first=s.start||upto;for(const k in R)if(k<first)first=k;for(const p of pays)if(p.ym<first)first=p.ym;
 let bal=+s.open||0;const out={};let g=0;
 for(let k=first;k<=upto&&g<900;k=ymAdd(k,1),g++){const c=charge(st,s,k);const ch=c&&c.a!=null?c.a:0;
  const paid=pays.filter(p=>p.ym==k).reduce((a,p)=>a+(+p.a||0),0);
  const before=bal,due=before+ch;bal=due-paid;out[k]={c,ch,before,due,paid,rem:bal}}
 return out}
function monthSum(st,hid,k){let ch=0,before=0,paid=0,toPay=0,over=0,miss=0;const rows=[];
 st.svc.filter(s=>s.home==hid&&live(s,k)).forEach(s=>{const L=ledger(st,s,k)[k];const c=L?L.c:null;
  if(s.kind=='meter'&&(!c||c.a==null))miss++;
  if(!L)return;rows.push({s,L});ch+=L.ch;before+=L.before;paid+=L.paid;if(L.rem>0)toPay+=L.rem;else over-=L.rem});
 return{ch,before,paid,toPay,over,miss,rows}}
/* to‘lov muddati: to‘lov kuni ko‘rsatkich kunidan keyin bo‘lsa — shu oy, aks holda keyingi oy */
function dueDate(st,k){const r=st.rem;const[y,m]=k.split('-').map(Number);const off=(+r.pay>+r.read)?0:1;const d=new Date(y,m-1+off,1);d.setDate(Math.min(+r.pay||10,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return d}
function readDate(st,k){const[y,m]=k.split('-').map(Number);const last=new Date(y,m,0).getDate();return new Date(y,m-1,Math.min(+st.rem.read||25,last))}
function alerts(st){const out=[];if(!st.rem||!st.rem.on)return out;const now=new Date(),t0=new Date(now.getFullYear(),now.getMonth(),now.getDate()),cur=ymOf(now),ah=+st.rem.ahead||0;
 st.homes.forEach(h=>{
  const rd=readDate(st,cur),dl=dayDiff(t0,rd);
  if(dl<=ah){const miss=st.svc.filter(s=>s.home==h.id&&s.kind=='meter'&&live(s,cur)&&!((st.rd[s.id]||{})[cur]||{}).v&&((st.rd[s.id]||{})[cur]||{}).v!==0);
   if(miss.length)out.push({type:'read',h,k:cur,days:dl,n:miss.length,names:miss.map(s=>s.name)})}
  for(let i=0;i<=2;i++){const k=ymAdd(cur,-i),dd=dueDate(st,k),dl2=dayDiff(t0,dd);if(dl2>ah)continue;
   const ms=monthSum(st,h.id,k);if(ms.toPay>0){out.push({type:'pay',h,k,days:dl2,a:ms.toPay,date:dd});break}}});
 return out}
const daysTxt=d=>d==0?'bugun':d>0?d+' kundan keyin':Math.abs(d)+' kun o‘tdi';

/* ---------- ma’lumot ---------- */
function base(){return{v:1,homes:[],svc:[],rd:{},pay:[],rem:{on:true,read:25,pay:10,ahead:3},ui:{tab:'oy',home:'',ym:curYm(),hr:12,hs:'',yc:''}}}
function mkSvc(key,hid,start,extra){const p=PRE[key]||PRE.boshqa;return Object.assign({id:uid(),home:hid,name:p.name,kind:p.kind,unit:p.unit,col:p.col,dig:p.dig||5,k:1,init:null,acct:'',start,end:'',months:(p.months||[]).slice(),open:0,note:'',tar:[Object.assign({from:start},clone(p.tar))]},extra||{})}
function seed(){const st=base(),cur=curYm(),start=ymAdd(cur,-14);
 const h1={id:uid(),name:'Uy',people:4,area:65,note:'Asosiy xonadon'},h2={id:uid(),name:'Dacha',people:2,area:40,note:''};st.homes=[h1,h2];st.ui.home=h1.id;
 const add=s=>{st.svc.push(s);return s};
 const el=add(mkSvc('elektr',h1.id,start,{init:18420,acct:'0012345678'}));
 el.tar=[{from:start,mode:'tier',p:0,tiers:[{to:200,p:450},{to:null,p:900}],pp:false,fee:0},{from:ymAdd(cur,-8),mode:'tier',p:0,tiers:[{to:200,p:600},{to:null,p:1000}],pp:false,fee:0}];
 const gz=add(mkSvc('gaz',h1.id,start,{init:5210})),sv=add(mkSvc('sovuq',h1.id,start,{init:812})),is=add(mkSvc('issiq',h1.id,start,{init:264}));
 add(mkSvc('issiqlik',h1.id,start));const ch=add(mkSvc('chiqindi',h1.id,start));add(mkSvc('internet',h1.id,start));
 const de=add(mkSvc('elektr',h2.id,start,{init:3105,tar:[{from:start,mode:'flat',p:1000,tiers:[],pp:false,fee:0}]}));add(mkSvc('chiqindi',h2.id,start));
 let sd=7;const R=()=>(sd=(sd*9301+49297)%233280)/233280;
 const W=[0,1,.9,.6,.25,.1,.05,.05,.05,.1,.35,.75,1];
 const val={};[el,gz,sv,is,de].forEach(s=>val[s.id]=s.init);
 const put=(s,k,q)=>{val[s.id]+=q;(st.rd[s.id]=st.rd[s.id]||{})[k]={v:val[s.id]}};
 for(let k=start;k<cur;k=ymAdd(k,1)){const m=+k.slice(5),w=W[m];
  put(el,k,Math.round(170+w*140+R()*60));put(gz,k,Math.round(25+w*330+R()*30));put(sv,k,Math.round(9+R()*4));put(is,k,Math.round(3+w*2+R()*2));
  put(de,k,Math.round(m>=5&&m<=9?90+R()*60:15+R()*15))}
 const last=ymAdd(cur,-1),prev2=ymAdd(cur,-2);
 st.svc.forEach(s=>{for(let k=start;k<cur;k=ymAdd(k,1)){if(k==last&&(s.id==gz.id||s.id==ch.id))continue;
  const c=charge(st,s,k);if(!c||!(c.a>0))continue;let a=c.a;if(s.id==ch.id&&k==prev2)a=40000;
  const[y,m]=k.split('-').map(Number);st.pay.push({id:uid(),svc:s.id,ym:k,a,d:ds(new Date(y,m,3+Math.floor(R()*6))),m:METHODS[Math.floor(R()*4)],note:''})}});
 return st}
function fix(st){const b=base();['homes','svc','pay'].forEach(k=>{if(!Array.isArray(st[k]))st[k]=[]});if(!st.rd||typeof st.rd!='object')st.rd={};
 st.rem=Object.assign(b.rem,st.rem||{});st.ui=Object.assign(b.ui,st.ui||{});
 if(!st.homes.length)st.homes.push({id:uid(),name:'Uy',people:1,area:0,note:''});
 if(!st.homes.some(h=>h.id==st.ui.home))st.ui.home=st.homes[0].id;if(!isYm(st.ui.ym))st.ui.ym=curYm();
 st.svc.forEach(s=>{if(!Array.isArray(s.tar)||!s.tar.length)s.tar=[{from:s.start||curYm(),mode:'flat',p:0,tiers:[],pp:false,fee:0}];if(!Array.isArray(s.months))s.months=[];if(!KINDS[s.kind])s.kind='fixed'});
 return st}
function load(){const st=S.get(K,null);if(st&&st.v==1)return fix(st);const n=seed();S.set(K,n);return n}

/* ---------- ilova ---------- */
let st,el;
const save=()=>S.set(K,st);
const snap=()=>JSON.stringify(st);
const restore=s=>{st=fix(JSON.parse(s));save();render()};
const qn=(x,u)=>num(x)+(u?' '+u:'');
const tagSt=(cls,t)=>`<span class="km-st ${cls}">${t}</span>`;
function tarTxt(s,t){t=t||tarFor(s,curYm());const fee=+t.fee?` + ${som(t.fee)} oylik`:'';
 if(s.kind=='fixed')return som(t.fee||0)+' / oy';
 if(s.kind=='person')return som(t.p)+' × kishi'+fee;if(s.kind=='area')return som(t.p)+' × m²'+fee;
 if(t.mode!='tier')return som(t.p)+' / '+s.unit+fee;
 const T=(t.tiers||[]).slice().sort((a,b)=>(a.to==null?Infinity:+a.to)-(b.to==null?Infinity:+b.to));let lo=0;
 return T.map((x,i)=>{const last=i==T.length-1||x.to==null;const r=last?(lo?num(lo)+' dan yuqori':'hammasi'):num(lo)+'–'+num(x.to);lo=+x.to||lo;return r+': '+som(x.p)}).join(' · ')+' / '+s.unit+(t.pp?' (chegaralar × kishi)':'')+fee}

const CSS=`<style>
#kommunal .km-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-bottom:14px}
#kommunal .km-tabs{margin-bottom:16px}
#kommunal .km-ban{display:flex;flex-direction:column;gap:8px;margin-bottom:14px}
#kommunal .km-ban>div{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;justify-content:space-between;border:1px solid var(--warn);border-left-width:5px;border-radius:var(--r);padding:10px 14px}
#kommunal .km-ban>div.bad{border-color:var(--bad)}
#kommunal .km-mnav{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
#kommunal .km-mnav b{min-width:140px;text-align:center;font-size:18px}
#kommunal .km-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:12px 0}
#kommunal .km-stats .stat b{font-size:clamp(18px,2.2vw,24px)}
#kommunal .km-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:12px;margin-top:12px}
#kommunal .km-card{border:1px solid var(--line);border-top:4px solid var(--c);border-radius:var(--r);padding:12px 14px;display:flex;flex-direction:column;gap:8px}
#kommunal .km-ch{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#kommunal .km-ch b{font-size:17px}
#kommunal .km-in{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#kommunal .km-in input{font-variant-numeric:tabular-nums;font-weight:600}
#kommunal .km-in input[data-f=v]{border-color:var(--c)}
#kommunal .km-q{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:baseline}
#kommunal .km-q b{font-size:20px;font-variant-numeric:tabular-nums}
#kommunal .km-ln{font-size:13px;color:var(--mut);display:flex;justify-content:space-between;gap:8px;font-variant-numeric:tabular-nums}
#kommunal .km-mon{border-top:1px dashed var(--line);padding-top:6px;display:flex;flex-direction:column;gap:2px}
#kommunal .km-mon div{display:flex;justify-content:space-between;gap:8px;font-size:14px;font-variant-numeric:tabular-nums}
#kommunal .km-mon .tot{font-weight:700;font-size:16px}
#kommunal .km-st{display:inline-block;border-radius:20px;padding:2px 10px;font-size:13px;font-weight:600;background:var(--soft);color:var(--mut)}
#kommunal .km-st.ok{background:color-mix(in srgb,var(--ok) 16%,transparent);color:var(--ok)}
#kommunal .km-st.bad{background:color-mix(in srgb,var(--bad) 14%,transparent);color:var(--bad)}
#kommunal .km-st.warn{background:color-mix(in srgb,var(--warn) 18%,transparent);color:var(--warn)}
#kommunal .km-st.info{background:color-mix(in srgb,var(--info) 15%,transparent);color:var(--info)}
#kommunal .km-wr{font-size:13px;border-radius:8px;padding:6px 10px;background:color-mix(in srgb,var(--warn) 14%,transparent)}
#kommunal .km-card details{margin-top:0;border-top:1px dashed var(--line)}
#kommunal .km-card summary{min-height:40px;font-weight:500;font-size:14px;color:var(--mut)}
#kommunal .km-card details .km-in{margin-bottom:6px}
#kommunal .km-note{font-size:13px;color:var(--mut);border:1px dashed var(--warn);border-radius:10px;padding:8px 12px;margin:0 0 12px}
#kommunal .km-chart{position:relative}
#kommunal .km-chart svg{display:block;width:100%;height:200px;background:linear-gradient(var(--line) 1px,transparent 1px) 0 0/100% 25%}
#kommunal .km-chart rect,#kommunal .km-chart .km-col{cursor:pointer}
#kommunal .km-ax{display:flex;font-size:11px;color:var(--mut);margin-top:4px}
#kommunal .km-ax span{flex:1 1 0;text-align:center;overflow:hidden;white-space:nowrap}
#kommunal .km-leg{display:flex;gap:6px 14px;flex-wrap:wrap;font-size:13px;color:var(--mut);margin-top:8px}
#kommunal .km-leg span{display:inline-flex;align-items:center;gap:5px}
#kommunal .km-leg i{display:inline-block;width:10px;height:10px;border-radius:2px}
#kommunal table tr.km-cl{cursor:pointer}#kommunal table tr.km-cl:hover td{background:var(--soft)}
#kommunal .km-svc{border:1px solid var(--line);border-left:5px solid var(--c);border-radius:var(--r);padding:12px 14px;margin-bottom:10px}
#kommunal .km-svc .km-tv{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;padding:6px 0;border-top:1px dashed var(--line);font-size:14px}
#kommunal .km-svc .km-tv span.grow{min-width:160px}
#kommunal .km-off{opacity:.55}
#kommunal .km-home{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--line)}
#kommunal .km-rem{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
#kommunal .km-cal li{flex-wrap:wrap;justify-content:space-between}
@media(max-width:420px){#kommunal .km-mnav b{min-width:0;font-size:16px}}
.km-m .km-tr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 40px;gap:6px;align-items:end;margin-bottom:6px}
.km-m .km-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.km-m .km-sec{border-top:1px solid var(--line);margin-top:14px;padding-top:10px}
.km-m .km-mo{display:flex;flex-wrap:wrap;gap:6px}
.km-m .km-mo label{display:inline-flex;align-items:center;gap:4px;background:var(--soft);border-radius:16px;padding:4px 10px;min-height:36px;font-size:14px;cursor:pointer}
.km-m .km-cols{display:flex;flex-wrap:wrap;gap:6px}
.km-m .km-cols button{width:36px;height:36px;min-height:36px;padding:0;border-radius:50%;border:2px solid var(--card)}
.km-m .km-cols button.on{outline:3px solid var(--ink)}
.km-m[data-kind=fixed] .km-pr,.km-m:not([data-kind=meter]) .km-om,.km-m[data-kind=meter] .km-nm{display:none}
.km-m[data-kind=meter][data-mode=tier] .km-flat,.km-m:not([data-mode=tier]) .km-tier,.km-m:not([data-kind=meter]) .km-tier,.km-m:not([data-kind=meter]) .km-modew{display:none}
.km-m .warn{color:var(--warn)}
.km-m .km-pl li{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
</style>`;

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Kommunal to‘lovlar</h2><p class="sub">Hisoblagich ko‘rsatkichlari, pog‘onali tariflar, qarz va to‘lovlar, oylik tarix.</p></div>
  <div class="row tight"><button class="ghost sm" id="km-rep" type="button">Hisobot nusxa</button></div></div>
 <div class="km-top"><div class="chips" id="km-homes" role="group" aria-label="Xonadon"></div></div>
 <div class="km-ban" id="km-ban"></div>
 <div class="seg km-tabs" id="km-tabs" role="tablist">${[['oy','Oylik hisob'],['tarix','Tarix'],['tarif','Tariflar'],['esl','Eslatmalar']].map(([k,l])=>`<button type="button" data-tab="${k}">${l}</button>`).join('')}</div>
 <div id="km-body"></div>`;
 $('km-tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;st.ui.tab=b.dataset.tab;save();render()};
 $('km-homes').onclick=e=>{const b=e.target.closest('[data-h]');if(!b)return;if(b.dataset.h=='+'){editHome(null);return}st.ui.home=b.dataset.h;save();render()};
 $('km-rep').onclick=e=>copy(report(st.ui.home,st.ui.ym),e.target);
 $('km-ban').onclick=e=>{const b=e.target.closest('[data-go]');if(!b)return;st.ui.home=b.dataset.h;st.ui.ym=b.dataset.go;st.ui.tab='oy';save();render()};
 const body=$('km-body');
 body.addEventListener('click',onClick);
 body.addEventListener('change',onChange);
 body.addEventListener('keydown',e=>{const T=e.target;if(e.key=='Enter'&&T.matches('input[data-f]')){e.preventDefault();const all=$$('#km-body input[data-f=v]');const i=all.indexOf(T);T.blur();setTimeout(()=>{const nx=$$('#km-body input[data-f=v]')[i+1];if(nx)nx.focus()},10)}});
 render()}

function render(){if(!el)return;const u=st.ui;
 $$('#km-tabs button').forEach(b=>{b.classList.toggle('on',b.dataset.tab==u.tab);b.setAttribute('aria-selected',b.dataset.tab==u.tab)});
 $('km-homes').innerHTML=st.homes.map(h=>`<button type="button" class="chip${h.id==u.home?' on':''}" data-h="${h.id}">${esc(h.name)}</button>`).join('')+`<button type="button" class="chip" data-h="+">+ Xonadon</button>`;
 const A=alerts(st);
 $('km-ban').innerHTML=A.map(a=>a.type=='read'?`<div><span><b>${esc(a.h.name)}:</b> ${a.n} ta hisoblagich ko‘rsatkichi kiritilmagan (${esc(a.names.join(', '))}). Ko‘rsatkich kuni — ${a.days==0?'bugun':a.days>0?a.days+' kundan keyin':Math.abs(a.days)+' kun oldin o‘tdi'}.</span><button type="button" class="sm" data-go="${a.k}" data-h="${a.h.id}">Kiritish</button></div>`
  :`<div class="${a.days<0?'bad':''}"><span><b>${esc(a.h.name)}:</b> ${ymT(a.k)} uchun ${som(a.a)} to‘lanmagan. Muddat: ${fdate(a.date)} (${daysTxt(a.days)}).</span><button type="button" class="sm" data-go="${a.k}" data-h="${a.h.id}">Ko‘rish</button></div>`).join('');
 const ae=document.activeElement,key=ae&&ae.dataset?ae.dataset.key:null;
 const v={oy:vMonth,tarix:vHist,tarif:vTar,esl:vRem}[u.tab]||vMonth;$('km-body').innerHTML=v();
 if(key){const n=$$('#km-body [data-key]').find(x=>x.dataset.key==key);if(n){n.focus();if(n.select)try{n.select()}catch(e){}}}}
const rerender=()=>setTimeout(render,0);

/* ---------- Oylik hisob ---------- */
function vMonth(){const u=st.ui,h=home(st,u.home),k=u.ym,cur=curYm();
 const L=st.svc.filter(s=>s.home==h.id&&live(s,k));const M=monthSum(st,h.id,k);
 const nav=`<div class="row between"><div class="km-mnav"><button type="button" class="ghost sm" data-a="mprev" aria-label="Oldingi oy">‹</button><b>${ymT(k)}</b><button type="button" class="ghost sm" data-a="mnext" aria-label="Keyingi oy">›</button>${k!=cur?'<button type="button" class="link" data-a="mcur">Joriy oy</button>':''}</div>
  <div class="row tight">${M.toPay>0?'<button type="button" class="sm" data-a="payall">Hammasini to‘lash</button>':''}<button type="button" class="ghost sm" data-a="hedit">${esc(h.name)}: ${h.people} kishi, ${num(h.area)} m²</button></div></div>`;
 if(!L.length)return nav+`<div class="empty" style="margin-top:14px">Bu oyda xizmatlar yo‘q. <button type="button" class="link" data-a="totar">Tariflar</button> bo‘limida xizmat qo‘shing.</div>`;
 const stats=`<div class="km-stats"><div class="stat"><small>Bu oy hisoblangan</small><b>${som(M.ch)}</b></div>
  <div class="stat"><small>${M.before<0?'Oldingi ortiqcha':'Oldingi qarz'}</small><b class="${M.before>0?'bad':M.before<0?'ok':''}">${som(Math.abs(M.before))}</b></div>
  <div class="stat"><small>To‘langan</small><b>${som(M.paid)}</b></div>
  <div class="stat hi"><small>To‘lash kerak</small><b>${som(M.toPay)}</b>${M.over?`<small>ortiqcha: ${som(M.over)}</small>`:''}</div></div>
  ${M.miss?`<p class="muted small" style="margin:0">${M.miss} ta hisoblagich ko‘rsatkichi kiritilmagan — summa to‘liq emas. Muddat: ${fdate(dueDate(st,k))}.</p>`:`<p class="muted small" style="margin:0">To‘lov muddati: ${fdate(dueDate(st,k))}.</p>`}`;
 return nav+stats+`<div class="km-cards">${L.map(s=>card(s,k,h)).join('')}</div>`}
function avgCons(s,k,n){const a=[];for(let i=1;i<=n;i++){const c=cons(st,s,ymAdd(k,-i));if(c&&c.q!=null)a.push(c.q)}return a.length?a.reduce((x,y)=>x+y,0)/a.length:null}
function card(s,k,h){const lg=ledger(st,s,k)[k]||{c:charge(st,s,k),ch:0,before:0,due:0,paid:0,rem:0};const c=lg.c;
 const np=st.pay.filter(p=>p.svc==s.id&&p.ym==k).length;
 let stt;
 if(s.kind=='meter'&&(!c||c.a==null)&&lg.paid==0)stt=tagSt('warn','Ko‘rsatkich kutilmoqda');
 else if(lg.rem<0)stt=tagSt('info','Ortiqcha '+num(-lg.rem));
 else if(lg.rem==0&&(lg.due>0||lg.paid>0))stt=tagSt('ok','To‘langan');
 else if(lg.rem>0&&lg.paid>0)stt=tagSt('warn','Qisman');
 else if(lg.rem>0)stt=tagSt('bad','To‘lanmagan');else stt=tagSt('','—');
 let mid='';const t=c&&c.t||tarFor(s,k);
 if(s.kind=='meter'){const e=(st.rd[s.id]||{})[k]||{},pr=prevRd(st,s,k),pa=pr?pr.v:s.init;const co=c&&c.c;
  const mode=e.repl?'repl':e.roll?'roll':'';
  mid=`<div class="km-in"><label class="f">Oldingi${pr?' ('+ymS(pr.k)+')':''}<input data-key="${s.id}:prev" data-f="prev" data-s="${s.id}" inputmode="decimal" value="${e.prev!=null?e.prev:(pa!=null?pa:'')}" placeholder="kiriting" aria-label="${esc(s.name)} oldingi ko‘rsatkich"></label>
   <label class="f">Joriy (${ymS(k)})<input data-key="${s.id}:v" data-f="v" data-s="${s.id}" inputmode="decimal" enterkeyhint="next" value="${e.v!=null?e.v:''}" placeholder="${pa!=null?esc(num(pa)):'0'}" aria-label="${esc(s.name)} joriy ko‘rsatkich"></label></div>`;
  if(e.prev!=null&&pa!=null&&e.prev!=pa)mid+=`<div class="km-wr">Oldingi ko‘rsatkich qo‘lda o‘zgartirilgan (avtomatik: ${num(pa)}). <button type="button" class="link" data-a="prevreset" data-s="${s.id}">Qaytarish</button></div>`;
  if(co&&co.warn=='neg')mid+=`<div class="km-wr">Joriy ko‘rsatkich oldingisidan kichik. Hisoblagich aylanib o‘tgan yoki almashtirilgan bo‘lsa, quyida belgilang.</div>`;
  if(co&&co.warn=='prev')mid+=`<div class="km-wr">Oldingi ko‘rsatkich yo‘q — uni kiriting.</div>`;
  if(co&&co.warn=='repl')mid+=`<div class="km-wr">Almashtirish ma’lumotini tekshiring: eski hisoblagichning oxirgi ko‘rsatkichi oldingidan, joriy esa yangi boshlang‘ichdan kichik bo‘lmasligi kerak.</div>`;
  mid+=`<details${mode||(co&&co.warn=='neg')?' open':''}><summary>Hisoblagich aylandi / almashtirildi</summary>
   <label class="f">Holat<select data-f="mode" data-s="${s.id}" data-key="${s.id}:mode"><option value="">Oddiy</option><option value="roll"${mode=='roll'?' selected':''}>Hisoblagich aylanib o‘tdi (${'9'.repeat(+s.dig||5)} dan keyin 0)</option><option value="repl"${mode=='repl'?' selected':''}>Hisoblagich almashtirildi</option></select></label>
   ${mode=='repl'?`<div class="km-in" style="margin-top:8px"><label class="f">Eskisining oxirgisi<input data-f="rold" data-s="${s.id}" data-key="${s.id}:rold" inputmode="decimal" value="${e.repl.old}"></label><label class="f">Yangisining boshi<input data-f="rstart" data-s="${s.id}" data-key="${s.id}:rstart" inputmode="decimal" value="${e.repl.start}"></label></div>`:''}</details>`;
  if(co&&co.q!=null){const av=avgCons(s,k,6),ly=cons(st,s,ymAdd(k,-12));
   let cmp='';if(av&&co.q>av*1.8&&co.q-av>5)cmp=`<div class="km-wr">Odatdagidan ancha ko‘p: 6 oylik o‘rtacha ${num(av,1)} ${esc(s.unit)}.</div>`;
   mid+=`<div class="km-q"><span class="muted small">Sarf${+s.k!=1?' (×'+num(s.k)+')':''}</span><b>${qn(co.q,esc(s.unit))}</b></div>`+
    (ly&&ly.q!=null?`<div class="km-ln"><span>O‘tgan yil shu oy</span><span>${qn(ly.q,esc(s.unit))} (${co.q>=ly.q?'+':'−'}${ly.q?Math.round(Math.abs(co.q-ly.q)/ly.q*100):0}%)</span></div>`:'')+
    c.lines.map(l=>`<div class="km-ln"><span>${num(l.q)} × ${num(l.p)}${l.hi!=null?' <span class="tiny">('+(l.hi==Infinity?(l.lo?num(l.lo)+' dan yuqori':'barcha'):num(l.lo)+'–'+num(l.hi))+')</span>':''}</span><span>${som(l.a)}</span></div>`).join('')+cmp}}
 else{const fee=c?c.fee:0;
  if(!c)mid=`<div class="muted small">Bu oyda hisoblanmaydi (mavsumiy xizmat).</div>`;
  else mid=`<div class="km-q"><span class="muted small">${s.kind=='fixed'?'Oylik to‘lov':s.kind=='person'?num(h.people)+' kishi':num(h.area)+' m²'}</span><b>${som(c.a)}</b></div>`+(c.lines||[]).map(l=>`<div class="km-ln"><span>${num(l.q)} × ${num(l.p)}</span><span>${som(l.a)}</span></div>`).join('')}
 if(c&&c.fee&&s.kind!='fixed')mid+=`<div class="km-ln"><span>Abonent to‘lovi</span><span>${som(c.fee)}</span></div>`;
 const mon=`<div class="km-mon"><div><span>Hisoblangan</span><span>${som(lg.ch)}</span></div>
  ${lg.before?`<div class="${lg.before>0?'bad':'ok'}"><span>${lg.before>0?'Oldingi qarz':'Oldingi ortiqcha'}</span><span>${lg.before>0?'+':'−'}${som(Math.abs(lg.before))}</span></div>`:''}
  ${lg.paid?`<div class="ok"><span>To‘langan</span><span>−${som(lg.paid)}</span></div>`:''}
  <div class="tot"><span>${lg.rem<0?'Ortiqcha (keyingi oyga)':'Qoldiq'}</span><span>${som(Math.abs(lg.rem))}</span></div></div>`;
 return `<article class="km-card" style="--c:${esc(s.col)}"><div class="km-ch"><span class="dotc" style="background:${esc(s.col)}"></span><b>${esc(s.name)}</b><span class="grow"></span>${stt}</div>
  <div class="tiny muted">${esc(tarTxt(s,t))}${s.acct?' · h/r '+esc(s.acct):''}</div>${mid}${mon}
  <div class="row tight"><button type="button" class="sm${lg.rem>0?'':' ghost'}" data-a="pay" data-s="${s.id}">${lg.rem>0?'To‘lash':'To‘lov qo‘shish'}</button>${np?`<button type="button" class="ghost sm" data-a="pays" data-s="${s.id}">To‘lovlar (${np})</button>`:''}${s.kind=='meter'&&((st.rd[s.id]||{})[k])?`<button type="button" class="ghost sm" data-a="rdel" data-s="${s.id}">Tozalash</button>`:''}</div></article>`}

/* ---------- Tarix ---------- */
function vHist(){const u=st.ui,h=home(st,u.home),cur=curYm(),n=+u.hr||12;const ks=[];for(let i=n-1;i>=0;i--)ks.push(ymAdd(cur,-i));
 const L=st.svc.filter(s=>s.home==h.id);if(!L.length)return'<div class="empty">Xizmatlar yo‘q.</div>';
 const LG=L.map(s=>({s,lg:ledger(st,s,cur)}));
 const D=ks.map(k=>{const parts=LG.map(({s,lg})=>({s,a:lg[k]?lg[k].ch:0,p:lg[k]?lg[k].paid:0}));return{k,parts,tot:parts.reduce((a,x)=>a+x.a,0),paid:parts.reduce((a,x)=>a+x.p,0)}});
 const mx=Math.max(1,...D.map(d=>d.tot)),W=10;const withData=D.filter(d=>d.tot>0),avg=withData.length?withData.reduce((a,d)=>a+d.tot,0)/withData.length:0;
 let bars='';D.forEach((d,i)=>{let y=100;d.parts.forEach(p=>{if(!p.a)return;const hh=p.a/mx*96;y-=hh;bars+=`<rect x="${i*W+1.5}" y="${y}" width="${W-3}" height="${hh}" fill="${esc(p.s.col)}" data-k="${d.k}"><title>${ymT(d.k)} — ${esc(p.s.name)}: ${som(p.a)}</title></rect>`});
  bars+=`<rect class="km-col" x="${i*W}" y="0" width="${W}" height="100" fill="transparent" data-k="${d.k}"><title>${ymT(d.k)}: ${som(d.tot)}</title></rect>`});
 const avgY=100-avg/mx*96;
 const chart=`<div class="km-chart"><svg viewBox="0 0 ${n*W} 100" preserveAspectRatio="none" role="img" aria-label="Oylik xarajat diagrammasi">${bars}${avg?`<line x1="0" x2="${n*W}" y1="${avgY}" y2="${avgY}" stroke="var(--ink)" stroke-dasharray="2 2" vector-effect="non-scaling-stroke" opacity=".5"/>`:''}</svg>
  <div class="km-ax">${ks.map((k,i)=>`<span>${n>12&&i%2?'':MSH[+k.slice(5)-1]}</span>`).join('')}</div>
  <div class="km-leg">${L.map(s=>`<span><i style="background:${esc(s.col)}"></i>${esc(s.name)}</span>`).join('')}<span>- - - o‘rtacha ${som(avg)}</span></div></div>`;
 const tot=D.reduce((a,d)=>a+d.tot,0),pd_=D.reduce((a,d)=>a+d.paid,0);
 const table=`<div class="scroll"><table><tr><th>Oy</th>${L.map(s=>`<th class="n">${esc(s.name)}</th>`).join('')}<th class="n">Jami</th><th class="n">To‘langan</th></tr>
  ${D.slice().reverse().map(d=>`<tr class="km-cl" data-k="${d.k}"><td>${ymT(d.k)}</td>${d.parts.map(p=>`<td class="n">${p.a?num(p.a):'<span class="muted">—</span>'}</td>`).join('')}<td class="n"><b>${num(d.tot)}</b></td><td class="n ${d.paid>=d.tot?'ok':''}">${num(d.paid)}</td></tr>`).join('')}
  <tr><td><b>Jami</b></td>${L.map((s,j)=>`<td class="n">${num(D.reduce((a,d)=>a+d.parts[j].a,0))}</td>`).join('')}<td class="n"><b>${num(tot)}</b></td><td class="n">${num(pd_)}</td></tr></table></div>`;
 /* sarf dinamikasi */
 const MS=L.filter(s=>s.kind=='meter');let trend='';
 if(MS.length){const s=MS.find(x=>x.id==u.hs)||MS[0];
  const Q=ks.map(k=>{const c=cons(st,s,k),l=cons(st,s,ymAdd(k,-12));return{k,q:c&&c.q!=null?c.q:null,l:l&&l.q!=null?l.q:null}});
  const qm=Math.max(1,...Q.map(x=>Math.max(x.q||0,x.l||0)));
  const tb=Q.map((x,i)=>x.q!=null?`<rect x="${i*W+2}" y="${100-x.q/qm*96}" width="${W-4}" height="${x.q/qm*96}" fill="${esc(s.col)}"><title>${ymT(x.k)}: ${num(x.q)} ${esc(s.unit)}</title></rect>`:'').join('');
  const pts=Q.map((x,i)=>x.l!=null?`${i*W+W/2},${100-x.l/qm*96}`:null);let path='',seg=[];pts.forEach(p=>{if(p)seg.push(p);else{if(seg.length>1)path+=`<polyline points="${seg.join(' ')}" fill="none" stroke="var(--ink)" stroke-width="2" vector-effect="non-scaling-stroke" opacity=".6"/>`;seg=[]}});if(seg.length>1)path+=`<polyline points="${seg.join(' ')}" fill="none" stroke="var(--ink)" stroke-width="2" vector-effect="non-scaling-stroke" opacity=".6"/>`;
  const vals=Q.filter(x=>x.q!=null).map(x=>x.q),av=vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:0;
  const lastQ=Q.slice().reverse().find(x=>x.q!=null);
  trend=`<div class="box" style="margin-top:14px"><div class="row between"><b>Sarf dinamikasi</b><select data-f="hs" style="width:auto;flex:0 1 220px" aria-label="Xizmat">${MS.map(x=>`<option value="${x.id}"${x.id==s.id?' selected':''}>${esc(x.name)} (${esc(x.unit)})</option>`).join('')}</select></div>
   <div class="km-stats"><div class="stat"><small>O‘rtacha oylik</small><b>${num(av,1)}</b></div><div class="stat"><small>Eng kam</small><b>${vals.length?num(Math.min(...vals)):'—'}</b></div><div class="stat"><small>Eng ko‘p</small><b>${vals.length?num(Math.max(...vals)):'—'}</b></div>
   <div class="stat"><small>${lastQ?ymT(lastQ.k)+' / o‘tgan yil':'O‘tgan yil'}</small><b>${lastQ&&lastQ.l?(lastQ.q>=lastQ.l?'+':'−')+Math.round(Math.abs(lastQ.q-lastQ.l)/lastQ.l*100)+'%':'—'}</b></div></div>
   <div class="km-chart"><svg viewBox="0 0 ${n*W} 100" preserveAspectRatio="none" role="img" aria-label="Sarf diagrammasi">${tb}${path}</svg><div class="km-ax">${ks.map((k,i)=>`<span>${n>12&&i%2?'':MSH[+k.slice(5)-1]}</span>`).join('')}</div>
   <div class="km-leg"><span><i style="background:${esc(s.col)}"></i>Shu yil</span><span><i style="background:var(--ink);height:2px"></i>O‘tgan yil shu oylar</span></div></div></div>`}
 /* yillik taqqoslash */
 const yr=+cur.slice(0,4);const ys=L.find(x=>x.id==u.yc)||null;
 const yrow=m=>{const k=yr+'-'+pad(m),k0=(yr-1)+'-'+pad(m);const f=kk=>ys?((LG.find(z=>z.s.id==ys.id).lg[kk]||{}).ch||0):LG.reduce((a,z)=>a+((z.lg[kk]||{}).ch||0),0);
  const a=f(k),b=f(k0);const qa=ys&&ys.kind=='meter'?cons(st,ys,k):null,qb=ys&&ys.kind=='meter'?cons(st,ys,k0):null;
  return`<tr><td>${cap(OYLAR[m-1])}</td>${ys&&ys.kind=='meter'?`<td class="n">${qb&&qb.q!=null?num(qb.q):'—'}</td><td class="n">${qa&&qa.q!=null?num(qa.q):'—'}</td>`:''}<td class="n">${b?num(b):'—'}</td><td class="n">${a?num(a):'—'}</td><td class="n ${a&&b?(a>b?'bad':'ok'):''}">${a&&b?(a>=b?'+':'−')+Math.round(Math.abs(a-b)/b*100)+'%':''}</td></tr>`};
 const ycmp=`<div class="box" style="margin-top:14px"><div class="row between"><b>${yr-1} va ${yr} taqqoslash</b><select data-f="yc" style="width:auto;flex:0 1 220px" aria-label="Taqqoslash"><option value="">Barcha xizmatlar (summa)</option>${L.map(x=>`<option value="${x.id}"${ys&&x.id==ys.id?' selected':''}>${esc(x.name)}</option>`).join('')}</select></div>
  <div class="scroll" style="margin-top:8px"><table><tr><th>Oy</th>${ys&&ys.kind=='meter'?`<th class="n">Sarf ${yr-1}</th><th class="n">Sarf ${yr}</th>`:''}<th class="n">${yr-1}, so‘m</th><th class="n">${yr}, so‘m</th><th class="n">Farq</th></tr>${[1,2,3,4,5,6,7,8,9,10,11,12].map(yrow).join('')}</table></div></div>`;
 return`<div class="row between"><div class="seg" role="group" aria-label="Davr">${[6,12,24].map(x=>`<button type="button" data-a="hr" data-n="${x}" class="${x==n?'on':''}">${x} oy</button>`).join('')}</div><span class="muted small">Jami ${som(tot)} · o‘rtacha ${som(avg)} / oy</span></div>
  <div class="box" style="margin-top:12px"><b>Oylik xarajat (xizmatlar bo‘yicha)</b><p class="muted tiny" style="margin:2px 0 10px">Ustunni bosing — o‘sha oy hisobiga o‘tasiz.</p>${chart}</div>
  ${trend}${ycmp}<h3>Oylar jadvali</h3>${table}`}

/* ---------- Tariflar ---------- */
function vTar(){const h=home(st,st.ui.home);const L=st.svc.filter(s=>s.home==h.id);const cur=curYm();
 const homes=`<div class="box"><div class="row between"><b>Xonadonlar</b><button type="button" class="ghost sm" data-a="hadd">+ Xonadon</button></div>${st.homes.map(x=>`<div class="km-home"><span><b>${esc(x.name)}</b> <span class="muted small">· ${x.people} kishi · ${num(x.area)} m²${x.note?' · '+esc(x.note):''}</span></span><span class="row tight"><button type="button" class="ghost sm" data-a="hed" data-h="${x.id}">Tahrirlash</button>${st.homes.length>1?`<button type="button" class="danger sm" data-a="hdel" data-h="${x.id}">O‘chirish</button>`:''}</span></div>`).join('')}</div>`;
 const svc=L.map(s=>{const T=s.tar.slice().sort((a,b)=>a.from.localeCompare(b.from));const act=tarFor(s,cur);const ended=s.end&&s.end<cur;
  return`<div class="km-svc${ended?' km-off':''}" style="--c:${esc(s.col)}"><div class="row between"><div><b>${esc(s.name)}</b> <span class="tag">${KINDS[s.kind]}</span>${ended?' <span class="tag">to‘xtatilgan</span>':''}<div class="muted tiny">${s.kind=='meter'?'Birlik: '+esc(s.unit)+' · xonalar: '+(s.dig||5)+(+s.k!=1?' · koef. '+num(s.k):''):''}${s.months&&s.months.length&&s.kind!='meter'?' Faol oylar: '+s.months.map(m=>MSH[m-1]).join(', '):''}${s.acct?' · h/r '+esc(s.acct):''}${+s.open?' · boshlang‘ich '+(s.open>0?'qarz ':'ortiqcha ')+som(Math.abs(s.open)):''}</div></div>
   <div class="row tight"><button type="button" class="ghost sm" data-a="sed" data-s="${s.id}">Tahrirlash</button><button type="button" class="ghost sm" data-a="tnew" data-s="${s.id}">Tarif o‘zgardi</button><button type="button" class="x" data-a="sdel" data-s="${s.id}" aria-label="O‘chirish">×</button></div></div>
   ${T.slice().reverse().map(t=>{const i=s.tar.indexOf(t);return`<div class="km-tv"><span class="tag${t===act?' acc':''}">${t===act?'amalda':t.from>cur?'kelajakda':'eski'}</span><span class="small">${ymT(t.from)} dan</span><span class="grow">${esc(tarTxt(s,t))}</span><button type="button" class="link" data-a="ted" data-s="${s.id}" data-i="${i}">Tahrirlash</button>${s.tar.length>1?`<button type="button" class="link" data-a="tdel" data-s="${s.id}" data-i="${i}">O‘chirish</button>`:''}</div>`}).join('')}</div>`}).join('');
 return`<p class="km-note"><b>Diqqat:</b> ilovadagi narxlar — namuna tarif, rasmiy joriy narx emas. Tariflar vaqti-vaqti bilan o‘zgaradi: o‘z hisob-fakturangiz yoki ta’minotchi ma’lumotidan tekshirib, shu yerda tahrirlang. Tarif o‘zgarsa, “Tarif o‘zgardi” tugmasi bilan yangi versiya qo‘shing — eski oylar hisobi saqlanib qoladi.</p>
  ${homes}<div class="row between" style="margin:18px 0 10px"><h3 style="margin:0">${esc(h.name)} — xizmatlar</h3><div class="row tight"><select id="km-pre" aria-label="Namuna xizmat" style="width:auto;flex:0 1 220px">${Object.entries(PREN).map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select><button type="button" class="sm" data-a="sadd">+ Xizmat</button></div></div>
  ${svc||'<div class="empty">Xizmat qo‘shing.</div>'}`}

/* ---------- Eslatmalar ---------- */
function vRem(){const r=st.rem,cur=curYm(),now=new Date(),t0=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 const ev=[];for(let i=-1;i<3;i++){const k=ymAdd(cur,i);ev.push({d:readDate(st,k),t:'Ko‘rsatkich kuni — '+ymT(k)});ev.push({d:dueDate(st,k),t:'To‘lov muddati — '+ymT(k)+' hisobi'})}
 const up=ev.filter(e=>e.d>=addD(t0,-10)).sort((a,b)=>a.d-b.d).slice(0,7);
 const A=alerts(Object.assign({},st,{rem:Object.assign({},r,{on:true,ahead:31})}));
 const per=st.homes.map(h=>{const M=monthSum(st,h.id,cur),P=monthSum(st,h.id,ymAdd(cur,-1));return`<tr><td>${esc(h.name)}</td><td class="n">${M.miss||'—'}</td><td class="n">${som(P.toPay)}</td><td class="n">${som(M.toPay)}</td></tr>`}).join('');
 return`<div class="km-rem"><label class="ck"><input type="checkbox" data-f="ron" ${r.on?'checked':''}> Eslatmalar yoqilgan</label>
  <label class="f">Ko‘rsatkich kuni (har oy)<input data-f="rread" inputmode="numeric" value="${r.read}" data-key="rread"></label>
  <label class="f">To‘lov kuni<input data-f="rpay" inputmode="numeric" value="${r.pay}" data-key="rpay"></label>
  <label class="f">Necha kun oldin ogohlantirish<input data-f="rahead" inputmode="numeric" value="${r.ahead}" data-key="rahead"></label></div>
  <p class="muted small">To‘lov kuni ko‘rsatkich kunidan oldin bo‘lsa (masalan, 25-da ko‘rsatkich, 10-da to‘lov), to‘lov keyingi oyning shu kunida deb hisoblanadi. Eslatma ilova ochilganda yuqorida chiqadi; brauzer bildirishnomasi yuborilmaydi.</p>
  <h3>Yaqin sanalar</h3><ul class="list km-cal">${up.map(e=>{const d=dayDiff(t0,e.d);return`<li><span>${e.t}</span><span class="${d<0?'muted':d<=r.ahead?'warn':''}"><b>${fdate(e.d,true)}</b> · ${daysTxt(d)}</span></li>`}).join('')}</ul>
  <h3>Holat</h3><div class="scroll"><table><tr><th>Xonadon</th><th class="n">Kiritilmagan ko‘rsatkich (bu oy)</th><th class="n">O‘tgan oy qoldig‘i</th><th class="n">Hozirgi qoldiq</th></tr>${per}</table></div>
  ${A.length?`<h3>Diqqat talab qiladi</h3><ul class="list">${A.map(a=>`<li style="justify-content:space-between;flex-wrap:wrap"><span><b>${esc(a.h.name)}</b> — ${a.type=='read'?a.n+' ta ko‘rsatkich ('+esc(a.names.join(', '))+')':ymT(a.k)+': '+som(a.a)}</span><button type="button" class="ghost sm" data-a="goto" data-k="${a.k}" data-h="${a.h.id}">Ochish</button></li>`).join('')}</ul>`:'<p class="ok">Hammasi joyida: qarz yo‘q.</p>'}`}

/* ---------- hodisalar ---------- */
function onClick(e){const b=e.target.closest('[data-a]');
 if(!b){const r=e.target.closest('[data-k]');if(r&&(r.closest('.km-chart')||r.matches('tr.km-cl'))){st.ui.ym=r.dataset.k;st.ui.tab='oy';save();render()}return}
 const a=b.dataset.a,s=st.svc.find(x=>x.id==b.dataset.s),u=st.ui;
 if(a=='mprev'){u.ym=ymAdd(u.ym,-1);save();render()}
 else if(a=='mnext'){u.ym=ymAdd(u.ym,1);save();render()}
 else if(a=='mcur'){u.ym=curYm();save();render()}
 else if(a=='totar'){u.tab='tarif';save();render()}
 else if(a=='hedit')editHome(home(st,u.home));
 else if(a=='hadd')editHome(null);
 else if(a=='hed')editHome(st.homes.find(h=>h.id==b.dataset.h));
 else if(a=='hdel')delHome(b.dataset.h);
 else if(a=='pay'&&s)payDlg(s,u.ym);
 else if(a=='pays'&&s)paysDlg(s,u.ym);
 else if(a=='payall')payAll();
 else if(a=='rdel'&&s){const sn=snap();delete(st.rd[s.id]||{})[u.ym];save();render();toast(s.name+': ko‘rsatkich tozalandi',{undo:()=>restore(sn)})}
 else if(a=='prevreset'&&s){const e2=(st.rd[s.id]||{})[u.ym];if(e2){delete e2.prev;save();render()}}
 else if(a=='hr'){u.hr=+b.dataset.n;save();render()}
 else if(a=='sadd')editSvc(null,$('km-pre').value);
 else if(a=='sed'&&s)editSvc(s);
 else if(a=='sdel'&&s){const sn=snap();st.svc=st.svc.filter(x=>x.id!=s.id);delete st.rd[s.id];st.pay=st.pay.filter(p=>p.svc!=s.id);save();render();toast(s.name+' o‘chirildi',{undo:()=>restore(sn)})}
 else if(a=='tnew'&&s)editTar(s,-1);
 else if(a=='ted'&&s)editTar(s,+b.dataset.i);
 else if(a=='tdel'&&s){const sn=snap();s.tar.splice(+b.dataset.i,1);save();render();toast('Tarif versiyasi o‘chirildi',{undo:()=>restore(sn)})}
 else if(a=='goto'){u.home=b.dataset.h;u.ym=b.dataset.k;u.tab='oy';save();render()}}
function onChange(e){const T=e.target,f=T.dataset.f;if(!f)return;const s=st.svc.find(x=>x.id==T.dataset.s),k=st.ui.ym;
 if(s&&['v','prev','mode','rold','rstart'].includes(f)){const R=st.rd[s.id]=st.rd[s.id]||{};const ent=R[k]||{};
  if(f=='v'){const v=pnum(T.value);if(T.value.trim()===''){delete ent.v}else if(isNaN(v)||v<0){toast('Ko‘rsatkich — musbat son bo‘lishi kerak');T.value=ent.v!=null?ent.v:'';return}else ent.v=v}
  if(f=='prev'){const v=pnum(T.value),pr=prevRd(st,s,k),pa=pr?pr.v:s.init;if(T.value.trim()===''||v===pa)delete ent.prev;else if(isNaN(v)||v<0){toast('Son kiriting');return}else ent.prev=v}
  if(f=='mode'){delete ent.roll;delete ent.repl;if(T.value=='roll')ent.roll=true;if(T.value=='repl'){const pr=prevRd(st,s,k);const pv=ent.prev!=null?ent.prev:pr?pr.v:(s.init||0);ent.repl={old:pv||0,start:0}}}
  if(f=='rold'||f=='rstart'){const v=pnum(T.value);if(!isNaN(v)&&v>=0&&ent.repl)ent.repl[f=='rold'?'old':'start']=v}
  if(ent.v==null&&ent.prev==null&&!ent.roll&&!ent.repl)delete R[k];else R[k]=ent;
  save();rerender();return}
 if(f=='hs'){st.ui.hs=T.value;save();render();return}
 if(f=='yc'){st.ui.yc=T.value;save();render();return}
 if(f=='ron'){st.rem.on=T.checked;save();render();return}
 if(f=='rread'||f=='rpay'||f=='rahead'){const v=Math.round(pnum(T.value));const key={rread:'read',rpay:'pay',rahead:'ahead'}[f];
  if(isNaN(v)||v<(key=='ahead'?0:1)||v>(key=='ahead'?15:31)){toast(key=='ahead'?'0–15 oralig‘ida kiriting':'1–31 oralig‘ida kiriting');T.value=st.rem[key];return}st.rem[key]=v;save();rerender()}}

/* ---------- dialoglar ---------- */
async function editHome(h){const isNew=!h;h=h||{name:'',people:2,area:50,note:''};
 const r=await modal(isNew?'Yangi xonadon':'Xonadonni tahrirlash',`<div class="km-m stack"><label class="f">Nomi<input id="km-hn" value="${esc(h.name)}" placeholder="Masalan: Dacha, Ota-onamnikida"></label>
  <div class="km-grid"><label class="f">Yashovchilar soni<input id="km-hp" inputmode="numeric" value="${h.people}"></label><label class="f">Isitiladigan maydon, m²<input id="km-ha" inputmode="decimal" value="${h.area}"></label></div>
  <p class="muted tiny" style="margin:0">Kishilar soni “kishi boshiga” xizmatlar va ijtimoiy me’yor chegaralarida, maydon — issiqlik kabi xizmatlarda ishlatiladi.</p>
  <label class="f">Izoh<input id="km-hno" value="${esc(h.note||'')}"></label>${isNew?'<label class="ck"><input type="checkbox" id="km-hd" checked> Asosiy xizmatlarni namuna tarif bilan qo‘shish</label>':''}</div>`,
  [{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>({n:m.querySelector('#km-hn').value.trim(),p:pnum(m.querySelector('#km-hp').value),a:pnum(m.querySelector('#km-ha').value),no:m.querySelector('#km-hno').value.trim(),d:m.querySelector('#km-hd')&&m.querySelector('#km-hd').checked})}],{enter:true});
 if(!r)return;if(!r.n){toast('Nomini kiriting');return}
 const x=isNew?{id:uid()}:h;x.name=r.n;x.people=r.p>=0?Math.round(r.p):1;x.area=r.a>=0?r.a:0;x.note=r.no;
 if(isNew){st.homes.push(x);st.ui.home=x.id;if(r.d){const start=curYm();['elektr','gaz','sovuq','chiqindi'].forEach(k=>st.svc.push(mkSvc(k,x.id,start)))}}
 save();render();toast(isNew?'Xonadon qo‘shildi':'Saqlandi')}
async function delHome(id){const h=st.homes.find(x=>x.id==id);if(!h)return;const n=st.svc.filter(s=>s.home==id).length;
 if(!await confirmBox(`“${h.name}” va undagi ${n} ta xizmat (ko‘rsatkichlar, to‘lovlar bilan) o‘chirilsinmi?`,'O‘chirish',true))return;
 const sn=snap();const ids=st.svc.filter(s=>s.home==id).map(s=>s.id);st.homes=st.homes.filter(x=>x.id!=id);st.svc=st.svc.filter(s=>s.home!=id);ids.forEach(i=>delete st.rd[i]);st.pay=st.pay.filter(p=>!ids.includes(p.svc));
 if(st.ui.home==id)st.ui.home=st.homes[0].id;save();render();toast(h.name+' o‘chirildi',{undo:()=>restore(sn)})}
function tarFields(kind,t,unit,from,showFrom){t=t||{mode:'flat',p:0,tiers:[],fee:0,pp:false};const tiers=(t.tiers&&t.tiers.length?t.tiers:[{to:200,p:0},{to:null,p:0}]);
 return`<div class="km-sec"><b>Tarif</b> <span class="muted tiny">${NAMUNA}</span>
  <div class="km-grid" style="margin-top:8px"><label class="f km-modew">Hisoblash usuli<select id="km-tm"><option value="flat"${t.mode!='tier'?' selected':''}>Bir xil narx</option><option value="tier"${t.mode=='tier'?' selected':''}>Pog‘onali (ijtimoiy me’yor)</option></select></label>
  <label class="f km-pr km-flat">Narx, so‘m <span class="km-un">${kind=='person'?'/ kishi':kind=='area'?'/ m²':'/ '+esc(unit||'birlik')}</span><input id="km-tp" inputmode="decimal" value="${t.p||''}" placeholder="0"></label>
  <label class="f">${kind=='fixed'?'Oylik to‘lov, so‘m':'Abonent / qat’iy oylik to‘lov, so‘m'}<input id="km-tf" inputmode="decimal" value="${t.fee||''}" placeholder="0"></label>
  ${showFrom?`<label class="f">Amal qilish boshlanishi<input type="month" id="km-tfrom" value="${from}" placeholder="YYYY-MM"></label>`:''}</div>
  <div class="km-tier" style="margin-top:10px"><div class="muted tiny" style="margin-bottom:6px">Pog‘onalar: har biri “… gacha” miqdor va narx. Oxirgi pog‘ona — qolgan hammasi.</div><div id="km-trs">${tiers.map((x,i)=>tierRow(x,i==tiers.length-1)).join('')}</div>
   <div class="row tight"><button type="button" class="ghost sm" id="km-tadd">+ Pog‘ona</button></div>
   <label class="ck"><input type="checkbox" id="km-tpp" ${t.pp?'checked':''}> Chegaralar har bir kishiga (me’yor × yashovchilar soni)</label></div></div>`}
function tierRow(x,last){return`<div class="km-tr"><label class="f">${last?'Qolgan hammasi':'… gacha'}<input class="km-tto" inputmode="decimal" value="${last?'':(x.to==null?'':x.to)}" ${last?'disabled placeholder="∞"':'placeholder="200"'}></label><label class="f">Narx, so‘m<input class="km-tpr" inputmode="decimal" value="${x.p||''}"></label><button type="button" class="x km-trx" aria-label="Pog‘onani o‘chirish">×</button></div>`}
function wireTar(m){const box=m.querySelector('.km-m');const sync=()=>{box.dataset.mode=m.querySelector('#km-tm').value};sync();m.querySelector('#km-tm').onchange=sync;
 const fixRows=()=>{const rows=[...m.querySelectorAll('.km-tr')];rows.forEach((r,i)=>{const last=i==rows.length-1,inp=r.querySelector('.km-tto');inp.disabled=last;inp.placeholder=last?'∞':'200';if(last)inp.value='';r.querySelector('label').firstChild.textContent=last?'Qolgan hammasi':'… gacha'})};
 m.querySelector('#km-tadd').onclick=()=>{const w=m.querySelector('#km-trs');const rows=w.querySelectorAll('.km-tr');const prevTo=rows.length>1?pnum(rows[rows.length-2].querySelector('.km-tto').value):0;w.lastElementChild.insertAdjacentHTML('beforebegin',tierRow({to:(prevTo||0)+100,p:''},false));fixRows()};
 m.querySelector('#km-trs').onclick=e=>{const x=e.target.closest('.km-trx');if(!x)return;if(m.querySelectorAll('.km-tr').length<=1){toast('Kamida bitta pog‘ona kerak');return}x.closest('.km-tr').remove();fixRows()}}
function readTar(m,kind){const g=id=>m.querySelector(id);const mode=kind=='meter'?g('#km-tm').value:'flat';const t={mode,p:0,tiers:[],pp:false,fee:0};
 const fee=g('#km-tf').value.trim()?pnum(g('#km-tf').value):0;if(isNaN(fee)||fee<0)return'Oylik to‘lov noto‘g‘ri';t.fee=fee;
 if(kind!='fixed'&&mode=='flat'){const p=g('#km-tp').value.trim()?pnum(g('#km-tp').value):0;if(isNaN(p)||p<0)return'Narx noto‘g‘ri';t.p=p}
 if(mode=='tier'){const rows=[...m.querySelectorAll('.km-tr')];let lo=0;
  for(let i=0;i<rows.length;i++){const last=i==rows.length-1;const to=last?null:pnum(rows[i].querySelector('.km-tto').value),p=pnum(rows[i].querySelector('.km-tpr').value);
   if(isNaN(p)||p<0)return(i+1)+'-pog‘ona narxini kiriting';if(!last&&(isNaN(to)||to<=lo))return(i+1)+'-pog‘ona chegarasi oldingisidan katta bo‘lishi kerak';t.tiers.push({to,p});if(!last)lo=to}
  t.pp=g('#km-tpp').checked}
 const fr=g('#km-tfrom');if(fr){if(!isYm(fr.value))return'Boshlanish oyini YYYY-MM ko‘rinishida kiriting';t.from=fr.value}
 return t}
async function editSvc(s,preKey){const isNew=!s;const cur=curYm();
 if(isNew){s=mkSvc(preKey||'boshqa',st.ui.home,cur);s.id=''}
 const t=tarFor(s,cur);const ti=s.tar.indexOf(t);
 const body=`<div class="km-m" data-kind="${s.kind}" data-mode="${t.mode}"><div class="km-grid"><label class="f">Nomi<input id="km-sn" value="${esc(s.name)}"></label>
  <label class="f">Hisoblash turi<select id="km-sk">${Object.entries(KINDS).map(([k,l])=>`<option value="${k}"${k==s.kind?' selected':''}>${l}</option>`).join('')}</select></label>
  <label class="f km-om">O‘lchov birligi<input id="km-su" value="${esc(s.unit)}" list="km-units"><datalist id="km-units"><option>kVt·soat</option><option>m³</option><option>Gkal</option><option>litr</option></datalist></label>
  <label class="f">Shaxsiy hisob raqami<input id="km-sa" value="${esc(s.acct||'')}" placeholder="ixtiyoriy" autocomplete="off"></label></div>
  <div class="km-grid km-om" style="margin-top:10px"><label class="f">Boshlang‘ich ko‘rsatkich<input id="km-si" inputmode="decimal" value="${s.init!=null?s.init:''}" placeholder="birinchi oy uchun"></label>
   <label class="f">Hisoblagich xonalari<input id="km-sd" inputmode="numeric" value="${s.dig||5}"></label><label class="f">Koeffitsient<input id="km-sx" inputmode="decimal" value="${s.k||1}"></label></div>
  <div class="km-sec km-nm"><span class="muted small">Faol oylar (belgilanmasa — har oy):</span><div class="km-mo" style="margin-top:6px">${MSH.map((m,i)=>`<label><input type="checkbox" class="km-smo" value="${i+1}" ${s.months.includes(i+1)?'checked':''}>${m}</label>`).join('')}</div></div>
  <div class="km-grid" style="margin-top:10px"><label class="f">Boshlanish oyi<input type="month" id="km-ss" value="${s.start||cur}" placeholder="YYYY-MM"></label><label class="f">Tugash oyi<input type="month" id="km-se" value="${s.end||''}" placeholder="ixtiyoriy"></label>
   <label class="f">Boshlang‘ich qarz (+) / ortiqcha (−)<input id="km-so" inputmode="decimal" value="${+s.open||''}" placeholder="0"></label></div>
  <div class="km-sec"><span class="muted small">Rang</span><div class="km-cols" style="margin-top:6px">${PAL.map(c=>`<button type="button" data-col="${c}" style="background:${c}" class="${c==s.col?'on':''}" aria-label="Rang ${c}"></button>`).join('')}</div></div>
  ${tarFields(s.kind,t,s.unit,t.from,false)}
  ${!isNew&&s.tar.length>1?`<p class="muted tiny">Bu yerda amaldagi tarif (${ymT(t.from)} dan) tahrirlanadi. Boshqa versiyalar — Tariflar ro‘yxatida.</p>`:''}</div>`;
 let col=s.col;
 const res=await modal(isNew?'Yangi xizmat':'Xizmatni tahrirlash',body,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>{
   const g=id=>m.querySelector(id);const kind=g('#km-sk').value;const tt=readTar(m,kind);if(typeof tt=='string')return{err:tt};
   const o={name:g('#km-sn').value.trim(),kind,unit:g('#km-su').value.trim()||(kind=='meter'?'birlik':kind=='person'?'kishi':kind=='area'?'m²':'oy'),acct:g('#km-sa').value.trim(),
    init:g('#km-si').value.trim()===''?null:pnum(g('#km-si').value),dig:Math.round(pnum(g('#km-sd').value))||5,k:pnum(g('#km-sx').value)||1,
    months:[...m.querySelectorAll('.km-smo:checked')].map(x=>+x.value),start:g('#km-ss').value,end:g('#km-se').value,open:g('#km-so').value.trim()?pnum(g('#km-so').value):0,col,tar:tt};
   if(!o.name)return{err:'Nomini kiriting'};if(!isYm(o.start))return{err:'Boshlanish oyini YYYY-MM ko‘rinishida kiriting'};if(o.end&&!isYm(o.end))return{err:'Tugash oyi noto‘g‘ri'};if(o.end&&o.end<o.start)return{err:'Tugash oyi boshlanishdan oldin'};
   if(o.init!=null&&(isNaN(o.init)||o.init<0))return{err:'Boshlang‘ich ko‘rsatkich noto‘g‘ri'};if(isNaN(o.open))return{err:'Boshlang‘ich qarz noto‘g‘ri'};if(o.dig<1||o.dig>9)o.dig=5;return o}}],
  {onOpen(m){const box=m.querySelector('.km-m');wireTar(m);m.querySelector('#km-sk').onchange=e=>{box.dataset.kind=e.target.value;const un=m.querySelector('.km-un');if(un)un.textContent=e.target.value=='person'?'/ kishi':e.target.value=='area'?'/ m²':'/ '+(m.querySelector('#km-su').value||'birlik')};
   m.querySelector('.km-cols').onclick=e=>{const b=e.target.closest('[data-col]');if(!b)return;col=b.dataset.col;m.querySelectorAll('.km-cols button').forEach(x=>x.classList.toggle('on',x==b))}}});
 if(!res)return;if(res.err){toast(res.err);return}
 const tt=res.tar;delete res.tar;
 if(isNew){Object.assign(s,res,{id:uid(),home:st.ui.home});tt.from=s.start;s.tar=[tt];st.svc.push(s);toast(s.name+' qo‘shildi')}
 else{const sn=snap();Object.assign(s,res);tt.from=t.from;if(s.tar.length==1&&t.from>s.start)tt.from=s.start;s.tar[ti]=tt;toast('Saqlandi',{undo:()=>restore(sn)})}
 save();render()}
async function editTar(s,i){const cur=curYm();const isNew=i<0;const base_=isNew?clone(tarFor(s,cur)):s.tar[i];if(!base_)return;
 const from=isNew?cur:base_.from;
 const res=await modal(isNew?s.name+': yangi tarif':s.name+': tarifni tahrirlash',`<div class="km-m" data-kind="${s.kind}" data-mode="${base_.mode}">${isNew?'<p class="muted small" style="margin:0">Yangi tarif tanlangan oydan boshlab qo‘llanadi; oldingi oylar eski tarif bilan hisoblanaveradi.</p>':''}${tarFields(s.kind,base_,s.unit,from,true)}</div>`,
  [{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>readTar(m,s.kind)}],{onOpen:wireTar});
 if(!res)return;if(typeof res=='string'){toast(res);return}
 const dup=s.tar.findIndex((x,j)=>x.from==res.from&&j!==i);const sn=snap();
 if(dup>=0){if(!await confirmBox(`${ymT(res.from)} dan boshlanadigan tarif allaqachon bor. Almashtirilsinmi?`,'Almashtirish'))return;s.tar.splice(dup,1);if(!isNew&&dup<i)i--}
 if(isNew)s.tar.push(res);else s.tar[i]=res;
 s.tar.sort((a,b)=>a.from.localeCompare(b.from));save();render();toast(isNew?'Yangi tarif qo‘shildi':'Tarif saqlandi',{undo:()=>restore(sn)})}
async function payDlg(s,k,pre){const lg=ledger(st,s,k)[k]||{rem:0};const amt=pre!=null?pre:Math.max(0,lg.rem);
 const r=await modal(`${s.name}: to‘lov`,`<div class="km-m stack"><p class="muted small" style="margin:0">${ymT(k)} hisobi uchun. Qoldiq: <b>${som(Math.max(0,lg.rem))}</b></p>
  <div class="km-grid"><label class="f">Summa, so‘m<input id="km-pa" inputmode="decimal" value="${amt||''}" placeholder="0"></label><label class="f">Sana<input type="date" id="km-pd" value="${today()}"></label>
  <label class="f">Usul<select id="km-pm">${METHODS.map(x=>`<option${x==(st.ui.lastM||'Click')?' selected':''}>${x}</option>`).join('')}</select></label></div>
  <label class="f">Izoh (chek raqami va h.k.)<input id="km-pn" autocomplete="off"></label></div>`,
  [{label:'Bekor qilish',value:null,cls:'ghost'},{label:'To‘lovni saqlash',value:m=>({a:pnum(m.querySelector('#km-pa').value),d:m.querySelector('#km-pd').value||today(),m:m.querySelector('#km-pm').value,n:m.querySelector('#km-pn').value.trim()})}],{enter:true});
 if(!r)return;if(!(r.a>0)){toast('Summani kiriting');return}
 const p={id:uid(),svc:s.id,ym:k,a:Math.round(r.a*100)/100,d:r.d,m:r.m,note:r.n};st.pay.push(p);st.ui.lastM=r.m;save();render();
 toast(`${s.name}: ${som(p.a)} to‘landi`,{undo:()=>{st.pay=st.pay.filter(x=>x.id!=p.id);save();render()}})}
async function paysDlg(s,k){const L=()=>st.pay.filter(p=>p.svc==s.id&&p.ym==k).sort((a,b)=>a.d.localeCompare(b.d));
 const html=()=>`<ul class="list km-pl">${L().map(p=>`<li><span><b>${som(p.a)}</b> <span class="muted small">${fdate(pd(p.d))} · ${esc(p.m)}${p.note?' · '+esc(p.note):''}</span></span><button type="button" class="x" data-pid="${p.id}" aria-label="O‘chirish">×</button></li>`).join('')||'<li class="muted">To‘lov yo‘q</li>'}</ul>`;
 await modal(`${s.name} — ${ymT(k)} to‘lovlari`,`<div class="km-m" id="km-plw">${html()}</div>`,[{label:'Yopish',value:null}],{onOpen(m){m.querySelector('#km-plw').onclick=e=>{const b=e.target.closest('[data-pid]');if(!b)return;const sn=snap();const p=st.pay.find(x=>x.id==b.dataset.pid);st.pay=st.pay.filter(x=>x.id!=b.dataset.pid);save();m.querySelector('#km-plw').innerHTML=html();render();toast('To‘lov o‘chirildi: '+som(p.a),{undo:()=>{restore(sn)}})}}})}
async function payAll(){const k=st.ui.ym,h=home(st,st.ui.home),M=monthSum(st,h.id,k);const rows=M.rows.filter(r=>r.L.rem>0);if(!rows.length)return;
 const r=await modal(`${h.name}: hammasini to‘lash`,`<div class="km-m stack"><ul class="list">${rows.map(x=>`<li><label class="ck" style="flex:1"><input type="checkbox" class="km-pak" value="${x.s.id}" checked>${esc(x.s.name)}</label><b>${som(x.L.rem)}</b></li>`).join('')}</ul>
  <div class="km-grid"><label class="f">Sana<input type="date" id="km-pd" value="${today()}"></label><label class="f">Usul<select id="km-pm">${METHODS.map(x=>`<option${x==(st.ui.lastM||'Click')?' selected':''}>${x}</option>`).join('')}</select></label></div></div>`,
  [{label:'Bekor qilish',value:null,cls:'ghost'},{label:'To‘landi deb belgilash',value:m=>({ids:[...m.querySelectorAll('.km-pak:checked')].map(x=>x.value),d:m.querySelector('#km-pd').value||today(),m:m.querySelector('#km-pm').value})}]);
 if(!r||!r.ids.length)return;const sn=snap();let tot=0;
 rows.filter(x=>r.ids.includes(x.s.id)).forEach(x=>{st.pay.push({id:uid(),svc:x.s.id,ym:k,a:x.L.rem,d:r.d,m:r.m,note:''});tot+=x.L.rem});
 st.ui.lastM=r.m;save();render();toast(`${som(tot)} to‘landi deb belgilandi`,{undo:()=>restore(sn)})}

/* ---------- hisobot ---------- */
function report(hid,k){const h=home(st,hid),M=monthSum(st,h.id,k);
 const lines=[`Kommunal to‘lovlar — ${h.name}, ${ymT(k)}`,`(${h.people} kishi, ${num(h.area)} m²)`,''];
 M.rows.forEach(({s,L})=>{const c=L.c;let t=s.name+': ';
  if(s.kind=='meter'){if(c&&c.c&&c.c.q!=null)t+=`${num(c.c.prev)} → ${num(c.c.cur)} = ${num(c.c.q)} ${s.unit} — ${som(L.ch)}`;else t+='ko‘rsatkich kiritilmagan'}
  else t+=c?som(L.ch):'bu oyda yo‘q';
  const stt=L.rem<0?'ortiqcha '+som(-L.rem):L.rem==0&&(L.due>0||L.paid>0)?'to‘langan':L.paid>0?'qisman, qoldiq '+som(L.rem):L.rem>0?'to‘lanmagan, '+som(L.rem):'';
  lines.push(t+(L.before?` (oldingi ${L.before>0?'qarz':'ortiqcha'} ${som(Math.abs(L.before))})`:'')+(stt?' ['+stt+']':''))});
 lines.push('',`Hisoblangan: ${som(M.ch)}`);if(M.before)lines.push(`${M.before>0?'Oldingi qarz':'Oldingi ortiqcha'}: ${som(Math.abs(M.before))}`);
 lines.push(`To‘langan: ${som(M.paid)}`,`To‘lash kerak: ${som(M.toPay)}`);if(M.over)lines.push(`Ortiqcha to‘lov: ${som(M.over)}`);
 lines.push(`To‘lov muddati: ${fdate(dueDate(st,k))}`);if(M.miss)lines.push(`Diqqat: ${M.miss} ta ko‘rsatkich kiritilmagan.`);
 return lines.join('\n')}

FI.app('kommunal',{
 init,
 onShow(){if(!el)return;st=load();render()},
 summary(){const s=load(),cur=curYm();let pay=0,miss=0;s.homes.forEach(h=>{const M=monthSum(s,h.id,cur);pay+=M.toPay;miss+=M.miss});
  const A=alerts(s).filter(a=>a.type=='pay'&&a.days<0).length;
  return{value:som(pay),label:'to‘lash kerak'+(miss?' · '+miss+' ta ko‘rsatkich kutilmoqda':'')+(A?' · muddati o‘tgan':'')}},
 _t:{tierCost,cons,charge,ledger,ymAdd,monthSum,dueDate,tarFor,seed,fix}
});
})();
