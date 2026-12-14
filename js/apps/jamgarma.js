/* ====== Jamg‘arma maqsadlari ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,addM,dayDiff,num,som,pnum,uid,OYLAR,fdate,fshort,PAL,toast,modal,confirmBox,copy}=FI;
const K='jamgarma';
const EMO=['📱','💻','🏖️','🏠','🚗','🎓','💍','🎁','🚲','✈️','🕋','🛋️','👶','💰','🎮','⌚','📷','🩺'];
const MSH=['yan','fev','mar','apr','may','iyn','iyl','avg','sen','okt','noy','dek'];
const P=v=>{const x=pnum(v);return isNaN(x)?0:x};
const t0=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
const nomo=()=>document.documentElement.classList.contains('nomotion')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------- hisob-kitob (sof funksiyalar) ---------- */
const savedOf=g=>(g.tx||[]).reduce((a,x)=>a+(+x.a||0),0);
/* muddatgacha to‘liq oylar soni (oylik badallar soni) */
function monthsTo(from,to){let n=(to.getFullYear()-from.getFullYear())*12+(to.getMonth()-from.getMonth());if(to.getDate()<from.getDate())n--;return n}
/* oylik badal: maqsad, hozirgi summa, yillik %, oylar soni, murakkab foizmi (oy oxirida qo‘yiladi) */
function pmt(target,pv,rate,n,comp){if(n<=0)return Math.max(0,target-pv);const r=(+rate||0)/1200;
 if(!r)return Math.max(0,(target-pv)/n);
 if(comp!==false){const f=Math.pow(1+r,n);const left=target-pv*f;return left<=0?0:left*r/(f-1)}
 const left=target-pv*(1+r*n);return left<=0?0:left/(n+r*n*(n-1)/2)}
/* prognoz: har oy oxirida P qo‘yiladi */
function project(pv,P_,rate,n,comp){const r=(+rate||0)/1200;const out=[];let b=pv,simpleBase=pv,interest=0;
 for(let i=1;i<=n;i++){if(comp!==false){b=b*(1+r)+P_}else{interest+=simpleBase*r;simpleBase+=P_;b=simpleBase+interest}out.push(b)}return out}
function reachIn(pv,P_,rate,target,comp){if(pv>=target)return 0;const pr=project(pv,P_,rate,600,comp);const i=pr.findIndex(b=>b>=target-0.5);return i<0?null:i+1}
function need(g,now){now=now||t0();const sv=savedOf(g),left=Math.max(0,(+g.target||0)-sv);
 if(!g.deadline)return{sv,left,days:null,months:null};const dl=pd(g.deadline),days=dayDiff(now,dl),months=monthsTo(now,dl);
 const w=Math.max(1,Math.ceil(days/7)),d=Math.max(1,days),m=Math.max(1,months);
 return{sv,left,days,months,perDay:left/d,perWeek:left/w,perMonth:left/m,perMonthI:+g.rate>0?pmt(+g.target,sv,g.rate,m,g.comp):left/m}}
/* 52 haftalik jamg‘arma */
const chAmt=(base,i,rev)=>base*(rev?53-i:i);
const chTotal=base=>base*1378;

/* ---------- ma’lumot ---------- */
function base(){return{v:1,goals:[],ch:{start:today(),base:10000,rev:false,goal:'',done:[]},env:{inc:0,pct:{}},ui:{tab:'goals',sel:'',pm:{}}}}
function seed(){const st=base(),t=new Date();const D=n=>ds(addD(t,n));let sd=3;const R=()=>(sd=(sd*9301+49297)%233280)/233280;
 const G=(name,emoji,col,target,dl,rate,txs,o)=>{const g=Object.assign({id:uid(),name,emoji,col,target,deadline:dl?ds(dl):'',rate:rate||0,comp:true,created:D(-120),tx:txs.map(([a,d,n])=>({id:uid(),a,d:D(d),note:n||''})),done:false,doneD:'',note:''},o||{});st.goals.push(g);return g};
 G('Yangi telefon','📱','#1d6fb8',6000000,addM(t,4),0,[[1000000,-100,'Boshlang‘ich'],[800000,-70],[800000,-40],[-300000,-30,'Shoshilinch xarajat'],[900000,-10]]);
 G('Ta’til','🏖️','#0f8a8a',15000000,addM(t,10),0,[[2000000,-60],[1500000,-30],[1500000,-2]]);
 G('Uy uchun','🏠','#b7791f',200000000,addM(t,60),20,[[25000000,-110,'Omonatga'],[3000000,-80],[3000000,-50],[3000000,-20]],{note:'Bank omonati, yillik 20 %'});
 G('Velosiped','🚲','#2b9348',2500000,addM(t,-1),0,[[1000000,-150],[1000000,-110],[500000,-75]],{done:true,doneD:D(-75)});
 st.ch.start=ds(addD(t,-7*10));st.ch.done=Array.from({length:52},(_,i)=>i<8&&R()>.1);
 st.env.inc=8000000;st.env.pct={};const act=st.goals.filter(g=>!g.done);[10,8,7].forEach((p,i)=>{if(act[i])st.env.pct[act[i].id]=p});
 st.ui.sel=st.goals[0].id;return st}
function fix(st){const b=base();if(!Array.isArray(st.goals))st.goals=[];st.ch=Object.assign(b.ch,st.ch||{});if(!Array.isArray(st.ch.done))st.ch.done=[];
 st.env=Object.assign(b.env,st.env||{});if(!st.env.pct||typeof st.env.pct!='object')st.env.pct={};st.ui=Object.assign(b.ui,st.ui||{});
 st.goals.forEach(g=>{if(!Array.isArray(g.tx))g.tx=[];g.target=+g.target||0;g.rate=+g.rate||0;if(g.comp==null)g.comp=true;if(!g.col)g.col=PAL[0];if(!g.emoji)g.emoji='💰'});return st}
function load(){const st=S.get(K,null);if(st&&st.v==1)return fix(st);const n=seed();S.set(K,n);return n}

/* ---------- ilova ---------- */
let st,el;
const save=()=>S.set(K,st);
const snap=()=>JSON.stringify(st);
const restore=s=>{st=fix(JSON.parse(s));save();render()};
const active=()=>st.goals.filter(g=>!g.done);
const goal=id=>st.goals.find(g=>g.id==id);
const C=2*Math.PI*42;
const ring=(p,col,inner,sz)=>`<svg class="jm-ring" viewBox="0 0 100 100" width="${sz||92}" height="${sz||92}" role="img" aria-label="${Math.round(p*100)} % bajarildi"><circle cx="50" cy="50" r="42" fill="none" stroke="var(--soft2)" stroke-width="9"/><circle cx="50" cy="50" r="42" fill="none" stroke="${esc(col)}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${(C*(1-Math.min(1,p))).toFixed(2)}" transform="rotate(-90 50 50)"/><text x="50" y="${inner?47:57}" text-anchor="middle" font-size="${inner?26:22}">${inner||''}</text>${inner?`<text x="50" y="72" text-anchor="middle" font-size="15" font-weight="700" fill="currentColor">${Math.round(p*100)}%</text>`:""}</svg>`;
const daysTxt=d=>d==null?'muddatsiz':d<0?Math.abs(d)+' kun o‘tdi':d==0?'bugun':d+' kun qoldi';
const chWeek=()=>Math.floor(dayDiff(pd(st.ch.start),t0())/7)+1;

const CSS=`<style>
#jamgarma .jm-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px;margin-bottom:14px}
#jamgarma .jm-stats .stat b{font-size:clamp(18px,2.2vw,24px)}
#jamgarma .jm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:12px}
#jamgarma .jm-card{border:1px solid var(--line);border-radius:14px;padding:12px;display:grid;grid-template-columns:92px minmax(0,1fr);gap:4px 12px;align-items:center;cursor:pointer;background:var(--card);transition:border-color .15s,transform .15s}
#jamgarma .jm-card:hover{border-color:var(--gc)}
#jamgarma .jm-card.sel{border-color:var(--gc);box-shadow:0 0 0 2px var(--gc)}
#jamgarma .jm-card h4{margin:0;font-size:17px;overflow-wrap:anywhere}
#jamgarma .jm-card .jm-a{font-variant-numeric:tabular-nums;font-size:14px}
#jamgarma .jm-card .jm-a b{font-size:16px}
#jamgarma .jm-card .jm-n{font-size:13px;color:var(--mut)}
#jamgarma .jm-card .jm-b{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
#jamgarma .jm-ring circle{transition:stroke-dashoffset .6s ease}
#jamgarma .jm-ring text{fill:currentColor}
#jamgarma .jm-new{border:2px dashed var(--line);border-radius:14px;min-height:130px;background:transparent;color:var(--mut);font-size:16px;white-space:normal}
#jamgarma .jm-new:hover{border-color:var(--acc);color:var(--acc2);background:transparent}
#jamgarma .jm-det{border:1px solid var(--line);border-top:5px solid var(--gc);border-radius:var(--r);padding:14px;margin-top:16px}
#jamgarma .jm-dh{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;justify-content:space-between}
#jamgarma .jm-dh h3{margin:0;display:flex;align-items:center;gap:8px}
#jamgarma .jm-need{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,130px),1fr));gap:10px;margin:12px 0}
#jamgarma .jm-need .stat b{font-size:clamp(16px,2vw,21px)}
#jamgarma .jm-chart svg{display:block;width:100%;height:170px;background:linear-gradient(var(--line) 1px,transparent 1px) 0 0/100% 25%}
#jamgarma .jm-ax{display:flex;justify-content:space-between;font-size:11px;color:var(--mut);margin-top:3px}
#jamgarma .jm-pi{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px;align-items:end}
#jamgarma .jm-tx li{justify-content:space-between;flex-wrap:wrap}
#jamgarma .jm-tx .p{color:var(--ok);font-weight:600}#jamgarma .jm-tx .m{color:var(--bad);font-weight:600}
#jamgarma .jm-ex{font-size:13px;color:var(--mut);background:var(--soft);border-radius:10px;padding:8px 12px;margin:8px 0 0}
#jamgarma .jm-wk{display:grid;grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:6px;margin-top:12px}
#jamgarma .jm-wk button{display:flex;flex-direction:column;align-items:flex-start;gap:0;min-height:52px;padding:6px 8px;background:var(--soft);color:var(--ink);font-weight:500;font-size:12px;border:2px solid transparent;text-align:left}
#jamgarma .jm-wk button b{font-size:14px;font-variant-numeric:tabular-nums}
#jamgarma .jm-wk button:hover{background:var(--soft2)}
#jamgarma .jm-wk button.on{background:color-mix(in srgb,var(--ok) 20%,var(--card));border-color:var(--ok)}
#jamgarma .jm-wk button.now{border-color:var(--acc)}
#jamgarma .jm-wk button.late:not(.on){border-color:color-mix(in srgb,var(--bad) 45%,transparent)}
#jamgarma .jm-env{display:grid;grid-template-columns:minmax(0,1fr) 96px minmax(100px,auto);gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line)}
#jamgarma .jm-env input{text-align:right}
#jamgarma .jm-env .n{text-align:right;font-variant-numeric:tabular-nums;font-weight:600}
#jamgarma .jm-ar{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--line)}
#jamgarma .jm-ar .em{font-size:28px}
#jamgarma .jm-note{font-size:13px;color:var(--mut);margin:-4px 0 12px}
@media(max-width:420px){#jamgarma .jm-card{grid-template-columns:72px minmax(0,1fr)}#jamgarma .jm-card .jm-ring{width:72px;height:72px}#jamgarma .jm-env{grid-template-columns:minmax(0,1fr) 76px}#jamgarma .jm-env .n{grid-column:1/-1}}
.jm-m .jm-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px}
.jm-m .jm-emo{display:flex;flex-wrap:wrap;gap:4px}
.jm-m .jm-emo button{width:42px;min-height:42px;padding:0;font-size:22px;background:var(--soft);border:2px solid transparent}
.jm-m .jm-emo button.on{border-color:var(--acc)}
.jm-m .jm-cols{display:flex;flex-wrap:wrap;gap:6px}
.jm-m .jm-cols button{width:36px;height:36px;min-height:36px;padding:0;border-radius:50%;border:3px solid var(--card);box-shadow:0 0 0 1px var(--line)}
.jm-m .jm-cols button.on{box-shadow:0 0 0 2px var(--ink)}
.jm-cel{position:relative;text-align:center;overflow:hidden;padding:10px 0}
.jm-cel .big{font-size:64px;line-height:1.1}
.jm-cel i{position:absolute;top:-12px;width:8px;height:14px;border-radius:2px;opacity:.9;animation:jmFall 2.4s linear infinite}
@keyframes jmFall{to{transform:translateY(260px) rotate(540deg);opacity:0}}
html.nomotion .jm-cel i{display:none}
@media(prefers-reduced-motion:reduce){.jm-cel i{display:none}}
</style>`;

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Jamg‘arma maqsadlari</h2><p class="sub">Maqsad qo‘ying, har oy qancha qo‘yishni biling, omonat foizi bilan prognoz qiling.</p></div>
  <div class="row tight"><button type="button" data-a="gnew">+ Maqsad</button></div></div>
 <div class="jm-stats" id="jm-st"></div>
 <div class="seg" id="jm-tabs" role="tablist" style="margin-bottom:14px"></div>
 <div id="jm-body"></div>`;
 $('jm-tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;st.ui.tab=b.dataset.tab;save();render()};
 el.addEventListener('click',onClick);
 const body=$('jm-body');body.addEventListener('input',onInput);body.addEventListener('change',onChange);
 render()}

function render(){if(!el)return;const u=st.ui,A=active();
 const sv=A.reduce((a,g)=>a+savedOf(g),0),tg=A.reduce((a,g)=>a+g.target,0);const ym=today().slice(0,7);
 const mon=A.reduce((a,g)=>a+g.tx.filter(x=>x.d.startsWith(ym)&&x.a>0).reduce((s,x)=>s+x.a,0),0);
 const needM=A.reduce((a,g)=>{const n=need(g);return a+(n.perMonthI||0)},0);
 $('jm-st').innerHTML=`<div class="stat hi"><small>Jamg‘arilgan</small><b>${som(sv)}</b><small>${A.length} ta faol maqsad</small></div><div class="stat"><small>Maqsadlar jami</small><b>${som(tg)}</b><small>${tg?Math.round(sv/tg*100):0} % bajarildi</small></div>
  <div class="stat"><small>Bu oy qo‘yilgan</small><b>${som(mon)}</b></div><div class="stat"><small>Oyiga kerak (jami)</small><b>${som(needM)}</b><small>muddatlarga ulgurish uchun</small></div>`;
 $('jm-tabs').innerHTML=[['goals','Maqsadlar'],['ch','52 hafta'],['env','Taqsimlash'],['arch','Erishilganlar']].map(([k,l])=>`<button type="button" role="tab" data-tab="${k}" class="${u.tab==k?'on':''}" aria-selected="${u.tab==k}">${l}${k=='arch'?` <small>${st.goals.filter(g=>g.done).length}</small>`:''}</button>`).join('');
 $('jm-body').innerHTML=({goals:vGoals,ch:vCh,env:vEnv,arch:vArch}[u.tab]||vGoals)();
 if(u.tab=='goals')rProj()}

/* ---------- Maqsadlar ---------- */
function vGoals(){const A=active();if(A.length&&!A.some(g=>g.id==st.ui.sel))st.ui.sel=A[0].id;
 const cards=A.map(g=>{const n=need(g),p=g.target?n.sv/g.target:0;
  return`<article class="jm-card${g.id==st.ui.sel?' sel':''}" style="--gc:${esc(g.col)}" data-sel="${g.id}" tabindex="0" role="button" aria-label="${esc(g.name)} — batafsil" aria-pressed="${g.id==st.ui.sel}">${ring(p,g.col,g.emoji)}
   <div><h4>${esc(g.name)}</h4><div class="jm-a"><b>${som(n.sv)}</b> / ${num(g.target)}</div><div class="jm-n">${g.deadline?fdate(pd(g.deadline))+' · '+daysTxt(n.days):'Muddatsiz'}</div>
   ${n.left>0&&n.days!=null?`<div class="jm-n">${n.days>0?`Oyiga <b>${som(n.perMonthI)}</b>`:'<span class="bad">Muddat o‘tdi</span>'}</div>`:n.left<=0?'<div class="jm-n ok"><b>Maqsadga yetildi!</b></div>':''}</div>
   <div class="jm-b"><button type="button" class="sm" data-a="dep" data-g="${g.id}">+ Qo‘yish</button><button type="button" class="ghost sm" data-a="wd" data-g="${g.id}">− Olish</button></div></article>`}).join('');
 const g=goal(st.ui.sel);
 return`<div class="jm-grid">${cards}<button type="button" class="jm-new" data-a="gnew">+ Yangi maqsad<br><span class="tiny">Telefon, ta’til, uy uchun…</span></button></div>${g&&!g.done?detail(g):''}`}
function detail(g){const n=need(g);const pm=st.ui.pm[g.id]!=null?st.ui.pm[g.id]:Math.round(n.perMonthI||0);const tx=g.tx.slice().sort((a,b)=>b.d.localeCompare(a.d));
 return`<section class="jm-det" style="--gc:${esc(g.col)}" aria-label="${esc(g.name)} tafsilotlari"><div class="jm-dh"><h3><span aria-hidden="true">${g.emoji}</span>${esc(g.name)}</h3>
  <div class="row tight"><button type="button" class="ghost sm" data-a="gedit" data-g="${g.id}">Tahrirlash</button>${n.left<=0?`<button type="button" class="sm" data-a="achieve" data-g="${g.id}">Erishildi deb belgilash</button>`:''}<button type="button" class="ghost sm" data-a="gcopy" data-g="${g.id}">Nusxa</button><button type="button" class="danger sm" data-a="gdel" data-g="${g.id}">O‘chirish</button></div></div>
  ${g.note?`<p class="muted small" style="margin:6px 0 0">${esc(g.note)}</p>`:''}
  <div class="jm-need"><div class="stat"><small>Qoldi</small><b>${som(n.left)}</b></div>
   ${n.days!=null&&n.days>0&&n.left>0?`<div class="stat"><small>Kuniga</small><b>${som(n.perDay)}</b></div><div class="stat"><small>Haftasiga</small><b>${som(n.perWeek)}</b></div><div class="stat hi"><small>Oyiga${+g.rate?' (foiz bilan)':''}</small><b>${som(n.perMonthI)}</b>${+g.rate?`<small>foizsiz: ${som(n.perMonth)}</small>`:''}</div>`:`<div class="stat"><small>Muddat</small><b>${n.days==null?'Yo‘q':daysTxt(n.days)}</b></div>`}</div>
  ${n.days!=null&&n.left>0?`<p class="jm-ex">Muddatgacha ${n.days>0?n.days+' kun, ~'+Math.max(1,Math.ceil(n.days/7))+' hafta, '+Math.max(1,n.months)+' oylik badal':'vaqt qolmadi'}. ${+g.rate?`Yillik ${num(g.rate)} % (${g.comp?'har oy kapitallashadi — murakkab foiz':'oddiy foiz'}) hisobga olingan: badal oy oxirida qo‘yiladi deb hisoblanadi.`:'Omonat foizi kiritilmagan — Tahrirlash orqali qo‘shishingiz mumkin.'}</p>`:''}
  <h3 style="font-size:17px">Prognoz</h3>
  <div class="jm-pi"><label class="f">Oyiga qo‘yaman, so‘m<input id="jm-pm" data-g="${g.id}" inputmode="decimal" value="${pm||''}"></label><label class="f">Yillik foiz, %<input id="jm-pr" data-g="${g.id}" inputmode="decimal" value="${g.rate||''}" placeholder="0"></label>
   <label class="ck"><input type="checkbox" id="jm-pc" data-g="${g.id}" ${g.comp?'checked':''}> Murakkab foiz</label></div>
  <div id="jm-proj"></div>
  <h3 style="font-size:17px">Tarix</h3>${tx.length?`<ul class="list jm-tx">${tx.map(x=>`<li><span><span class="${x.a>=0?'p':'m'}">${x.a>=0?'+':'−'}${som(Math.abs(x.a))}</span> <span class="muted small">${fdate(pd(x.d))}${x.note?' · '+esc(x.note):''}</span></span><button type="button" class="x" data-a="txdel" data-g="${g.id}" data-t="${x.id}" aria-label="Yozuvni o‘chirish">×</button></li>`).join('')}</ul>`:'<p class="muted">Hali yozuv yo‘q.</p>'}</section>`}
function rProj(){const box=$('jm-proj');if(!box)return;const g=goal(st.ui.sel);if(!g)return;const n=need(g);const pm=st.ui.pm[g.id]!=null?st.ui.pm[g.id]:Math.round(n.perMonthI||0);
 const reach=reachIn(n.sv,pm,g.rate,g.target,g.comp);const months=Math.min(240,Math.max(n.months>0?n.months:0,reach||0,6));
 const pr=[n.sv].concat(project(n.sv,pm,g.rate,months,g.comp));const mx=Math.max(g.target,...pr)*1.05||1;const W=100/months;
 const pts=pr.map((b,i)=>`${(i*W).toFixed(2)},${(100-b/mx*100).toFixed(2)}`).join(' ');const ty=100-g.target/mx*100;
 const dlX=n.months>0&&n.months<=months?n.months*W:null;const now=t0();
 const deposits=pm*months,interest=pr[pr.length-1]-n.sv-deposits;
 let msg;if(reach==null)msg=`<span class="bad">Bu summa bilan maqsadga 50 yilda ham yetib bo‘lmaydi.</span>`;
 else if(reach==0)msg='<span class="ok">Maqsadga allaqachon yetilgan.</span>';
 else{const dt=addM(now,reach);const late=g.deadline&&ds(dt)>g.deadline;msg=`Oyiga ${som(pm)} qo‘ysangiz, maqsadga <b>${reach} oyda</b> (${OYLAR[dt.getMonth()]} ${dt.getFullYear()}) yetasiz${g.deadline?late?` — <span class="bad">muddatdan ${monthsTo(pd(g.deadline),dt)||1} oy kech</span>`:' — <span class="ok">muddatga ulgurasiz</span>':''}.`}
 box.innerHTML=`<p style="margin:10px 0">${msg}</p><div class="jm-chart"><svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Jamg‘arma prognozi diagrammasi">
  <line x1="0" x2="100" y1="${ty}" y2="${ty}" stroke="var(--ok)" stroke-dasharray="3 2" vector-effect="non-scaling-stroke"/>${dlX!=null?`<line x1="${dlX}" x2="${dlX}" y1="0" y2="100" stroke="var(--bad)" stroke-dasharray="2 2" vector-effect="non-scaling-stroke"/>`:''}
  <polyline points="${pts} 100,100 0,100" fill="${esc(g.col)}" opacity=".15"/><polyline points="${pts}" fill="none" stroke="${esc(g.col)}" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>
  <div class="jm-ax"><span>Bugun</span><span>${months} oy</span></div>
  <div class="row tight tiny muted" style="margin-top:6px;gap:4px 14px"><span><span class="dotc" style="background:${esc(g.col)}"></span> jamg‘arma</span><span style="color:var(--ok)">- - maqsad ${som(g.target)}</span>${dlX!=null?'<span style="color:var(--bad)">┆ muddat</span>':''}</div></div>
  <p class="muted small">${months} oyda: badallar ${som(deposits)}${+g.rate?`, foiz daromadi ≈ ${som(Math.max(0,interest))}`:''}, jami ≈ ${som(pr[pr.length-1])}.</p>`}

/* ---------- 52 hafta ---------- */
function vCh(){const c=st.ch,wk=chWeek(),A=active();const sum=c.done.reduce((a,v,i)=>a+(v?chAmt(c.base,i+1,c.rev):0),0),tot=chTotal(c.base);const n=c.done.filter(Boolean).length;
 const exp=Math.max(0,Math.min(52,wk));let should=0;for(let i=1;i<=exp;i++)should+=chAmt(c.base,i,c.rev);
 const behind=Array.from({length:exp},(_,i)=>i).filter(i=>!c.done[i]).length;
 return`<p class="jm-note">Har hafta oldingisidan bir “qadam” ko‘p qo‘yasiz: 1-hafta ${som(c.base)}, 2-hafta ${som(c.base*2)} … 52-hafta ${som(c.base*52)}. Yil oxirida jami ${som(tot)}. Kamayuvchi tartibda boshlash osonroq tuyulishi mumkin.</p>
 <div class="jm-pi"><label class="f">Qadam (1-hafta), so‘m<input id="jm-cb" inputmode="decimal" value="${c.base}"></label><label class="f">Boshlanish sanasi<input type="date" id="jm-cs" value="${c.start}"></label>
  <label class="f">Tartib<select id="jm-cr"><option value="0"${c.rev?'':' selected'}>O‘suvchi (1 → 52)</option><option value="1"${c.rev?' selected':''}>Kamayuvchi (52 → 1)</option></select></label>
  <label class="f">Maqsadga qo‘shish<select id="jm-cg"><option value="">— bog‘lanmagan —</option>${A.map(g=>`<option value="${g.id}"${c.goal==g.id?' selected':''}>${g.emoji} ${esc(g.name)}</option>`).join('')}</select></label></div>
 <div class="jm-stats" style="margin-top:12px"><div class="stat hi"><small>Jamg‘arildi</small><b>${som(sum)}</b><small>${n} / 52 hafta</small></div><div class="stat"><small>Qoldi</small><b>${som(tot-sum)}</b></div>
  <div class="stat"><small>Joriy hafta</small><b>${wk<1?'boshlanmagan':wk>52?'tugagan':wk+'-hafta'}</b>${wk>=1&&wk<=52?`<small>bu hafta: ${som(chAmt(c.base,wk,c.rev))}</small>`:''}</div>
  <div class="stat"><small>Reja bo‘yicha</small><b class="${sum>=should?'ok':'bad'}">${sum>=should?'Jadvaldasiz':behind+' hafta ortda'}</b><small>shu paytgacha ${som(should)}</small></div></div>
 <div class="track" style="margin-top:4px" role="progressbar" aria-valuenow="${Math.round(sum/tot*100)}" aria-valuemin="0" aria-valuemax="100" aria-label="52 hafta jarayoni"><i style="width:${sum/tot*100}%;background:var(--ok)"></i></div>
 <div class="jm-wk" role="group" aria-label="Haftalar">${Array.from({length:52},(_,i)=>{const on=!!c.done[i],a=chAmt(c.base,i+1,c.rev);const d=addD(pd(c.start),i*7);
  return`<button type="button" data-a="chk" data-i="${i}" class="${on?'on':''}${i+1==wk?' now':''}${i+1<wk?' late':''}" aria-pressed="${on}" title="${fdate(d)} dan boshlanadigan hafta">${i+1}-hafta · ${fshort(d)}<b>${num(a)}</b></button>`}).join('')}</div>
 <div class="row tight" style="margin-top:12px"><button type="button" class="ghost sm" data-a="chreset">Belgilarni tozalash</button></div>`}

/* ---------- Taqsimlash (konvert usuli) ---------- */
function vEnv(){const A=active(),e=st.env;const sumP=A.reduce((a,g)=>a+(+e.pct[g.id]||0),0);const inc=+e.inc||0;
 return`<p class="jm-note">Oylik daromadingizni maqsadlar bo‘yicha foizda “konvertlarga” bo‘ling. “Yozib qo‘yish” har bir maqsadga shu summani qo‘shadi.</p>
 <div class="jm-pi"><label class="f">Oylik daromad, so‘m<input id="jm-ei" inputmode="decimal" value="${inc||''}" placeholder="0"></label><div class="row tight"><button type="button" class="ghost sm" data-a="eeq">Teng bo‘lish (jami 20 %)</button><button type="button" class="ghost sm" data-a="eneed">Ehtiyojga ko‘ra</button></div></div>
 <div style="margin-top:10px">${A.map(g=>{const p=+e.pct[g.id]||0,n=need(g);return`<div class="jm-env"><span><span aria-hidden="true">${g.emoji}</span> <b>${esc(g.name)}</b><br><span class="muted tiny">kerak: ${som(n.perMonthI||0)}/oy</span></span><input data-ep="${g.id}" inputmode="decimal" value="${p||''}" placeholder="0" aria-label="${esc(g.name)} foizi"><span class="n" id="jm-ea-${g.id}">${som(inc*p/100)}</span></div>`}).join('')||'<div class="empty">Faol maqsad yo‘q.</div>'}</div>
 <div id="jm-esum"></div>
 <div class="row tight" style="margin-top:12px"><button type="button" data-a="eapply">Yozib qo‘yish</button></div>`}
function rEnvSum(){const box=$('jm-esum');if(!box)return;const A=active(),e=st.env,inc=+e.inc||0;const sumP=A.reduce((a,g)=>a+(+e.pct[g.id]||0),0);
 A.forEach(g=>{const s=$('jm-ea-'+g.id);if(s)s.textContent=som(inc*(+e.pct[g.id]||0)/100)});
 box.innerHTML=`<div class="jm-stats" style="margin-top:12px"><div class="stat"><small>Maqsadlarga</small><b>${num(sumP)} %</b><small>${som(inc*sumP/100)}</small></div><div class="stat${sumP>100?'':' hi'}"><small>${sumP>100?'Ortiqcha':'Erkin qoladi'}</small><b class="${sumP>100?'bad':''}">${som(Math.abs(inc*(100-sumP)/100))}</b><small>${num(Math.abs(100-sumP))} %</small></div></div>
  <div class="jm-bar" style="display:flex;height:12px;border-radius:6px;overflow:hidden;background:var(--soft2)" aria-hidden="true">${A.map(g=>`<i style="display:block;width:${Math.min(100,+e.pct[g.id]||0)}%;background:${esc(g.col)}"></i>`).join('')}</div>`}

/* ---------- Erishilganlar ---------- */
function vArch(){const L=st.goals.filter(g=>g.done).sort((a,b)=>(b.doneD||'').localeCompare(a.doneD||''));
 return L.length?`<p class="jm-note">Erishilgan maqsadlar — ${L.length} ta, jami ${som(L.reduce((a,g)=>a+savedOf(g),0))}.</p>${L.map(g=>{const first=g.tx.length?g.tx.map(x=>x.d).sort()[0]:g.created;const days=g.doneD&&first?dayDiff(pd(first),pd(g.doneD)):null;
  return`<div class="jm-ar"><span class="row tight"><span class="em" aria-hidden="true">${g.emoji}</span><span><b>${esc(g.name)}</b><br><span class="muted small">${som(savedOf(g))} · ${g.doneD?fdate(pd(g.doneD)):''}${days!=null?' · '+days+' kunda':''}</span></span></span>
  <span class="row tight"><button type="button" class="ghost sm" data-a="reopen" data-g="${g.id}">Qayta faollashtirish</button><button type="button" class="x" data-a="gdel" data-g="${g.id}" aria-label="O‘chirish">×</button></span></div>`}).join('')}`:'<div class="empty">Hali erishilgan maqsad yo‘q. Birinchisi yaqin!</div>'}

/* ---------- hodisalar ---------- */
function onClick(e){const b=e.target.closest('[data-a]');
 if(!b){const c=e.target.closest('[data-sel]');if(c&&el.contains(c)){st.ui.sel=c.dataset.sel;save();render()}return}
 if(!el.contains(b))return;const a=b.dataset.a,g=goal(b.dataset.g);
 if(a=='gnew')editGoal(null);
 else if(a=='gedit'&&g)editGoal(g);
 else if((a=='dep'||a=='wd')&&g)txDlg(g,a=='wd');
 else if(a=='txdel'&&g){const sn=snap();g.tx=g.tx.filter(x=>x.id!=b.dataset.t);save();render();toast('Yozuv o‘chirildi',{undo:()=>restore(sn)})}
 else if(a=='gdel'&&g){const sn=snap();st.goals=st.goals.filter(x=>x.id!=g.id);delete st.env.pct[g.id];if(st.ch.goal==g.id)st.ch.goal='';save();render();toast(`“${g.name}” o‘chirildi`,{undo:()=>restore(sn)})}
 else if(a=='achieve'&&g)celebrate(g,true);
 else if(a=='reopen'&&g){const sn=snap();g.done=false;g.doneD='';st.ui.tab='goals';st.ui.sel=g.id;save();render();toast('Maqsad qayta faollashtirildi',{undo:()=>restore(sn)})}
 else if(a=='gcopy'&&g){const n=need(g);copy([`${g.emoji} ${g.name}`,`Maqsad: ${som(g.target)}${g.deadline?' — '+fdate(pd(g.deadline))+' gacha':''}`,`Jamg‘arildi: ${som(n.sv)} (${g.target?Math.round(n.sv/g.target*100):0} %)`,`Qoldi: ${som(n.left)}`,n.days>0&&n.left>0?`Oyiga kerak: ${som(n.perMonthI)}, haftasiga: ${som(n.perWeek)}`:''].filter(Boolean).join('\n'),b)}
 else if(a=='chk'){const i=+b.dataset.i,c=st.ch,sn=snap();c.done[i]=!c.done[i];const amt=chAmt(c.base,i+1,c.rev);const lg=goal(c.goal);
  if(lg&&!lg.done){if(c.done[i])lg.tx.push({id:uid(),a:amt,d:today(),note:`52 hafta: ${i+1}-hafta`,ch:i});else{const j=lg.tx.findIndex(x=>x.ch===i);if(j>=0)lg.tx.splice(j,1)}}
  save();render();if(c.done[i]){toast(`${i+1}-hafta: +${som(amt)}${lg?' → '+lg.name:''}`,{undo:()=>restore(sn)});if(lg&&!lg.done&&savedOf(lg)>=lg.target)celebrate(lg)}}
 else if(a=='chreset'){const sn=snap();st.ch.done=[];save();render();toast('Belgilar tozalandi (maqsaddagi yozuvlar saqlanadi)',{undo:()=>restore(sn)})}
 else if(a=='eeq'){const A=active();if(!A.length)return;const p=Math.floor(20/A.length*10)/10;A.forEach(g=>st.env.pct[g.id]=p);save();render()}
 else if(a=='eneed'){const A=active(),inc=+st.env.inc||0;if(!inc){toast('Avval oylik daromadni kiriting');return}A.forEach(g=>{const n=need(g);st.env.pct[g.id]=Math.min(100,Math.round((n.perMonthI||0)/inc*1000)/10)});save();render();
  const s=A.reduce((x,g)=>x+st.env.pct[g.id],0);if(s>100)toast('Barcha muddatlarga ulgurish uchun daromad yetmaydi: '+num(s)+' % kerak')}
 else if(a=='eapply')applyEnv()}
function onInput(e){const T=e.target;
 if(T.id=='jm-pm'){st.ui.pm[T.dataset.g]=P(T.value);save();rProj()}
 else if(T.id=='jm-pr'){const g=goal(T.dataset.g);const v=P(T.value);if(g&&v>=0&&v<=100){g.rate=v;save();rProj()}}
 else if(T.id=='jm-ei'){st.env.inc=P(T.value);save();rEnvSum()}
 else if(T.dataset.ep){st.env.pct[T.dataset.ep]=Math.max(0,P(T.value));save();rEnvSum()}}
function onChange(e){const T=e.target,c=st.ch;
 if(T.id=='jm-pc'){const g=goal(T.dataset.g);if(g){g.comp=T.checked;save();rProj()}}
 else if(T.id=='jm-pr'){render()}
 else if(T.id=='jm-cb'){const v=P(T.value);if(!(v>0)){toast('Qadam summasini kiriting');T.value=c.base;return}c.base=Math.round(v);save();render()}
 else if(T.id=='jm-cs'){if(T.value){c.start=T.value;save();render()}}
 else if(T.id=='jm-cr'){c.rev=T.value=='1';save();render()}
 else if(T.id=='jm-cg'){c.goal=T.value;save();toast(T.value?'Belgilangan haftalar shu maqsadga qo‘shiladi':'Bog‘lanish olib tashlandi')}
 else if(T.id=='jm-ei'||T.dataset.ep)render()}
document.addEventListener('keydown',e=>{if(!el||el.hidden)return;const t=e.target;if((e.key=='Enter'||e.key==' ')&&t.matches&&t.matches('#jamgarma .jm-card')){e.preventDefault();t.click()}});

/* ---------- dialoglar ---------- */
async function editGoal(g){const isNew=!g;const v=g?Object.assign({},g):{name:'',emoji:'📱',col:PAL[st.goals.length%PAL.length],target:'',deadline:ds(addM(new Date(),6)),rate:0,comp:true,note:''};let emo=v.emoji,col=v.col;
 const r=await modal(isNew?'Yangi maqsad':'Maqsadni tahrirlash',`<div class="jm-m stack"><label class="f">Nomi<input id="jm-gn" value="${esc(v.name)}" placeholder="masalan: Yangi telefon" autocomplete="off"></label>
  <div><span class="muted small">Belgi</span><div class="jm-emo" id="jm-ge" style="margin-top:4px">${EMO.map(x=>`<button type="button" data-e="${x}" class="${x==emo?'on':''}" aria-label="Belgi ${x}" aria-pressed="${x==emo}">${x}</button>`).join('')}</div></div>
  <div><span class="muted small">Rang</span><div class="jm-cols" id="jm-gc" style="margin-top:4px">${PAL.map(c=>`<button type="button" data-c="${c}" style="background:${c}" class="${c==col?'on':''}" aria-label="Rang ${c}"></button>`).join('')}</div></div>
  <div class="jm-g"><label class="f">Maqsad summasi, so‘m<input id="jm-gt" inputmode="decimal" value="${v.target}"></label><label class="f">Muddat<input type="date" id="jm-gd" value="${v.deadline||''}"></label></div>
  <div class="jm-g"><label class="f">Omonat foizi (yillik), %<input id="jm-gr" inputmode="decimal" value="${v.rate||''}" placeholder="0 — foizsiz"></label><label class="ck"><input type="checkbox" id="jm-gcp" ${v.comp?'checked':''}> Har oy kapitallashadi</label></div>
  ${isNew?`<label class="f">Hozir bor summa (ixtiyoriy)<input id="jm-g0" inputmode="decimal" placeholder="0"></label>`:''}
  <label class="f">Izoh<input id="jm-gno" value="${esc(v.note||'')}" autocomplete="off"></label></div>`,
  [{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>{const q=s=>m.querySelector(s);return{n:q('#jm-gn').value.trim(),t:P(q('#jm-gt').value),d:q('#jm-gd').value,r:P(q('#jm-gr').value),c:q('#jm-gcp').checked,z:q('#jm-g0')?P(q('#jm-g0').value):0,no:q('#jm-gno').value.trim()}}}],
  {enter:true,onOpen(m){m.querySelector('#jm-ge').onclick=e=>{const b=e.target.closest('[data-e]');if(!b)return;emo=b.dataset.e;m.querySelectorAll('#jm-ge button').forEach(x=>{x.classList.toggle('on',x==b);x.setAttribute('aria-pressed',x==b)})};
   m.querySelector('#jm-gc').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;col=b.dataset.c;m.querySelectorAll('#jm-gc button').forEach(x=>x.classList.toggle('on',x==b))}}});
 if(!r)return;if(!r.n){toast('Nomini kiriting');return}if(!(r.t>0)){toast('Maqsad summasini kiriting');return}if(r.r<0||r.r>100){toast('Foiz 0–100 oralig‘ida bo‘lsin');return}
 const sn=snap();
 if(isNew){const x={id:uid(),name:r.n,emoji:emo,col,target:Math.round(r.t),deadline:r.d,rate:r.r,comp:r.c,created:today(),tx:[],done:false,doneD:'',note:r.no};if(r.z>0)x.tx.push({id:uid(),a:Math.round(r.z),d:today(),note:'Boshlang‘ich summa'});st.goals.push(x);st.ui.sel=x.id;st.ui.tab='goals'}
 else Object.assign(g,{name:r.n,emoji:emo,col,target:Math.round(r.t),deadline:r.d,rate:r.r,comp:r.c,note:r.no});
 save();render();toast(isNew?'Maqsad qo‘shildi':'Saqlandi',{undo:()=>restore(sn)})}
async function txDlg(g,wd){const n=need(g);const sug=wd?[]:[Math.round(n.perMonthI||0),Math.round(n.perWeek||0),100000,500000].filter((x,i,a)=>x>0&&a.indexOf(x)==i);
 const r=await modal(`${g.emoji} ${g.name}: ${wd?'pul olish':'pul qo‘yish'}`,`<div class="jm-m stack"><p class="muted small" style="margin:0">Hozir: <b>${som(n.sv)}</b> · qoldi ${som(n.left)}</p>
  <div class="jm-g"><label class="f">Summa, so‘m<input id="jm-ta" inputmode="decimal" placeholder="0"></label><label class="f">Sana<input type="date" id="jm-td" value="${today()}"></label></div>
  ${sug.length?`<div class="chips">${sug.map(x=>`<button type="button" class="chip" data-s="${x}">${num(x)}</button>`).join('')}</div>`:''}
  <label class="f">Izoh<input id="jm-tn" autocomplete="off" placeholder="${wd?'masalan: shoshilinch xarajat':'masalan: oylikdan'}"></label></div>`,
  [{label:'Bekor qilish',value:null,cls:'ghost'},{label:wd?'Olish':'Qo‘yish',value:m=>({a:P(m.querySelector('#jm-ta').value),d:m.querySelector('#jm-td').value||today(),n:m.querySelector('#jm-tn').value.trim()})}],
  {enter:true,onOpen(m){const c=m.querySelector('.chips');if(c)c.onclick=e=>{const b=e.target.closest('[data-s]');if(b)m.querySelector('#jm-ta').value=b.dataset.s}}});
 if(!r)return;if(!(r.a>0)){toast('Summani kiriting');return}if(wd&&r.a>n.sv){toast('Jamg‘armadan ko‘p olib bo‘lmaydi: '+som(n.sv));return}
 const sn=snap();const was=savedOf(g)>=g.target;g.tx.push({id:uid(),a:Math.round(wd?-r.a:r.a),d:r.d,note:r.n});save();render();
 toast(`${wd?'−':'+'}${som(r.a)} · ${g.name}`,{undo:()=>restore(sn)});if(!wd&&!was&&savedOf(g)>=g.target)celebrate(g)}
async function celebrate(g,manual){const conf=nomo()?'':Array.from({length:28},(_,i)=>`<i style="left:${(i*37)%100}%;background:${PAL[i%PAL.length]};animation-delay:${(i%7)*.25}s"></i>`).join('');
 const r=await modal('Tabriklaymiz!',`<div class="jm-cel" role="status">${conf}<div class="big" aria-hidden="true">${g.emoji}</div><p style="font-size:18px;margin:8px 0"><b>“${esc(g.name)}”</b> maqsadiga erishdingiz!</p><p class="muted">${som(savedOf(g))} jamg‘arildi${manual?'':'. Maqsadni “Erishilganlar”ga o‘tkazamizmi?'}</p></div>`,
  [{label:'Keyinroq',value:null,cls:'ghost'},{label:'Erishilganlarga o‘tkazish',value:true}]);
 if(!r)return;const sn=snap();g.done=true;g.doneD=today();save();render();toast(`“${g.name}” erishilganlarga o‘tdi`,{undo:()=>restore(sn)})}
async function applyEnv(){const A=active(),inc=+st.env.inc||0;const rows=A.map(g=>({g,a:Math.round(inc*(+st.env.pct[g.id]||0)/100)})).filter(x=>x.a>0);
 if(!rows.length){toast('Daromad va foizlarni kiriting');return}
 if(!await confirmBox(`${rows.length} ta maqsadga jami ${som(rows.reduce((s,x)=>s+x.a,0))} yozilsinmi?`,'Yozib qo‘yish'))return;
 const sn=snap();const hit=[];rows.forEach(({g,a})=>{const was=savedOf(g)>=g.target;g.tx.push({id:uid(),a,d:today(),note:'Taqsimlash'});if(!was&&savedOf(g)>=g.target)hit.push(g)});
 save();render();toast('Taqsimlandi',{undo:()=>restore(sn)});if(hit.length)celebrate(hit[0])}

FI.app('jamgarma',{
 init,
 onShow(){if(!el)return;st=load();render()},
 summary(){const s=load(),A=s.goals.filter(g=>!g.done);const sv=A.reduce((a,g)=>a+savedOf(g),0),tg=A.reduce((a,g)=>a+(+g.target||0),0);
  return{value:som(sv),label:A.length?`${A.length} ta maqsad · ${tg?Math.round(sv/tg*100):0} % bajarildi`:'faol maqsad yo‘q'}},
 _t:{savedOf,monthsTo,pmt,project,reachIn,need,chAmt,chTotal,seed,fix}
});
})();
