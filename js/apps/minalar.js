/* ====== Minalar — klassik mina topish jumbog‘i: taxminsiz taxtalar, maslahat, bayroq rejimi, rekordlar ====== */
(function(){'use strict';
const {S,$,$$,esc,num,today,pd,fshort,toast,confirmBox,copy}=FI;
const KEY='minalar';
const TABS=[['oyin','O‘yin'],['nat','Natijalar'],['soz','Sozlamalar'],['qoida','Qoidalar']];
const LV={oson:{n:'Oson',w:9,h:9,m:10},orta:{n:'O‘rta',w:16,h:16,m:40},qiyin:{n:'Qiyin',w:30,h:16,m:99},maxsus:{n:'Maxsus',w:12,h:12,m:24}};
const LVK=['oson','orta','qiyin','maxsus'];
const OPT_DEF={lv:'oson',cw:12,ch:12,cm:24,ng:true,q:false,chord:true,lp:450,rot:true,size:'auto',mode:'och',cursor:true};

/* ---------- dvigatel ---------- */
const NB={};
function nbr(w,h){const k=w+'x'+h;if(NB[k])return NB[k];const a=[];for(let i=0;i<w*h;i++){const x=i%w,y=i/w|0,r=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(nx>=0&&ny>=0&&nx<w&&ny<h)r.push(ny*w+nx)}a.push(r)}return NB[k]=a}
function rngOf(seed){let a=seed>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function genMines(w,h,n,safe,rng){rng=rng||Math.random;const N=nbr(w,h);const ex=new Set([safe]);if(w*h-9>=n)N[safe].forEach(i=>ex.add(i));
 const pool=[];for(let i=0;i<w*h;i++)if(!ex.has(i))pool.push(i);n=Math.min(n,pool.length);
 for(let i=0;i<n;i++){const j=i+Math.floor(rng()*(pool.length-i));const t=pool[i];pool[i]=pool[j];pool[j]=t}
 const m=new Array(w*h).fill(0);for(let i=0;i<n;i++)m[pool[i]]=1;return m}
function counts(m,w,h){const N=nbr(w,h);return m.map((v,i)=>v?-1:N[i].reduce((s,j)=>s+m[j],0))}
/* ochish: flood fill; s: 0 yopiq, 1 ochiq, 2 bayroq, 3 savol */
function openAt(G,i){if(G.s[i]==1||G.s[i]==2)return{boom:false,opened:[]};if(G.mine[i]){G.s[i]=1;return{boom:true,opened:[i]}}
 const N=nbr(G.w,G.h);const out=[];const st=[i];G.s[i]=1;out.push(i);
 while(st.length){const c=st.pop();if(G.cnt[c]!==0)continue;for(const j of N[c]){if(G.s[j]==1||G.s[j]==2||G.mine[j])continue;G.s[j]=1;out.push(j);st.push(j)}}
 return{boom:false,opened:out}}
function chordAt(G,i){if(G.s[i]!=1||!(G.cnt[i]>0))return null;const N=nbr(G.w,G.h)[i];const f=N.filter(j=>G.s[j]==2).length;if(f!=G.cnt[i])return null;
 const hid=N.filter(j=>G.s[j]==0||G.s[j]==3);if(!hid.length)return null;let boom=false,opened=[],bi=-1;
 for(const j of hid){if(G.s[j]==3)G.s[j]=0;const r=openAt(G,j);opened=opened.concat(r.opened);if(r.boom){boom=true;if(bi<0)bi=j}}return{boom,opened,bi}}
const solvedCount=G=>G.s.reduce((a,v,i)=>a+(v==1&&!G.mine[i]?1:0),0);
/* mantiqiy yechuvchi: bitta bosqich xulosalari */
function deduce(w,h,n,open,cnt,mk){const N=nbr(w,h);const safe=new Set(),mines=new Set();const C=[];const byCell=new Map();
 for(let i=0;i<w*h;i++){if(!open[i]||!(cnt[i]>0))continue;let r=cnt[i];const U=[];for(const j of N[i]){if(mk[j])r--;else if(!open[j])U.push(j)}if(!U.length)continue;
  if(r==0)U.forEach(j=>safe.add(j));else if(r==U.length)U.forEach(j=>mines.add(j));else{const c={U,r,set:new Set(U)};C.push(c);U.forEach(j=>{let a=byCell.get(j);if(!a)byCell.set(j,a=[]);a.push(c)})}}
 if(safe.size||mines.size)return{safe:[...safe],mines:[...mines]};
 /* juft cheklovlar: kesishma chegaralari */
 for(const A of C){const seen=new Set();for(const j of A.U)for(const B of byCell.get(j)||[]){if(B===A||seen.has(B))continue;seen.add(B);
  let I=0;for(const x of A.U)if(B.set.has(x))I++;const a=A.U.length-I,b=B.U.length-I;const minI=Math.max(0,A.r-a,B.r-b),maxI=Math.min(A.r,B.r,I);
  if(a>0){if(A.r-minI==0)A.U.forEach(x=>{if(!B.set.has(x))safe.add(x)});else if(A.r-maxI==a)A.U.forEach(x=>{if(!B.set.has(x))mines.add(x)})}
  if(b>0){if(B.r-minI==0)B.U.forEach(x=>{if(!A.set.has(x))safe.add(x)});else if(B.r-maxI==b)B.U.forEach(x=>{if(!A.set.has(x))mines.add(x)})}}
  if(safe.size||mines.size)break}
 if(safe.size||mines.size)return{safe:[...safe],mines:[...mines]};
 /* umumiy mina soni */
 let km=0,unk=[];for(let i=0;i<w*h;i++){if(mk[i])km++;else if(!open[i])unk.push(i)}const rem=n-km;
 if(unk.length&&rem==0)return{safe:unk,mines:[]};if(unk.length&&rem==unk.length)return{safe:[],mines:unk};
 /* cheklovlar bilan bog‘lanmagan kataklar + hamma cheklovlar ajratilgan bo‘lsa: minimal minalar = rem → qolganlari xavfsiz */
 if(C.length){const cons=new Set();C.forEach(c=>c.U.forEach(x=>cons.add(x)));const free=unk.filter(x=>!cons.has(x));
  if(free.length){/* zich cheklovlar orqali minimal minalar bahosi: bir-biriga tegmaydigan cheklovlar yig‘indisi */const used=new Set();let lb=0;C.slice().sort((x,y)=>y.r-x.r).forEach(c=>{if(c.U.some(x=>used.has(x)))return;c.U.forEach(x=>used.add(x));lb+=c.r});
   if(lb==rem)return{safe:free,mines:[]}}}
 return{safe:[],mines:[]}}
/* boshlang‘ich katakdan to‘liq yechib bo‘ladimi (taxminsiz)? */
function solve(w,h,n,mine,start,lim){const cnt=counts(mine,w,h);const open=new Uint8Array(w*h),mk=new Uint8Array(w*h);const N=nbr(w,h);let opened=0;const target=w*h-n;
 const flood=i=>{if(open[i])return true;if(mine[i])return false;const st=[i];open[i]=1;opened++;while(st.length){const c=st.pop();if(cnt[c]!==0)continue;for(const j of N[c])if(!open[j]&&!mine[j]){open[j]=1;opened++;st.push(j)}}return true};
 if(mine[start])return{ok:false,rounds:0};flood(start);let rounds=0;lim=lim||5000;
 while(opened<target&&rounds++<lim){const r=deduce(w,h,n,open,cnt,mk);if(!r.safe.length&&!r.mines.length)break;r.mines.forEach(i=>mk[i]=1);for(const i of r.safe){if(!flood(i))return{ok:false,rounds,err:true}}}
 return{ok:opened>=target,rounds,opened}}
function genNoGuess(w,h,n,safe,rng,tries){rng=rng||Math.random;tries=tries||300;for(let t=1;t<=tries;t++){const m=genMines(w,h,n,safe,rng);if(solve(w,h,n,m,safe).ok)return{mine:m,tries:t,ok:true}}return{mine:null,tries,ok:false}}
/* o‘yinchi bilgan ma’lumot asosida xavfsiz katak */
function hintFor(G){const open=new Uint8Array(G.w*G.h),mk=new Uint8Array(G.w*G.h);G.s.forEach((v,i)=>{if(v==1)open[i]=1});const cnt=G.cnt.map((c,i)=>open[i]?c:0);
 for(let k=0;k<200;k++){const r=deduce(G.w,G.h,G.n,open,cnt,mk);if(!r.safe.length&&!r.mines.length)return{safe:null,mines:[...mk.keys()].filter(i=>mk[i])};
  r.mines.forEach(i=>mk[i]=1);const s=r.safe.filter(i=>!G.mine[i]);if(s.length)return{safe:s,mines:[...mk.keys()].filter(i=>mk[i])}}return{safe:null,mines:[]}}

/* ---------- holat ---------- */
let st=null,el=null,visible=false,keyOn=false,G=null,tickT=null,lastTick=0,paused=false,cur=-1,lp=null,lpDone=false,genJob=null,hintCells=[],cellEls=null;
function load(){let s=S.get(KEY,null);if(!s||typeof s!='object')s={};s.opt=Object.assign({},OPT_DEF,s.opt||{});const o=s.opt;if(!LVK.includes(o.lv))o.lv='oson';
 o.cw=Math.max(5,Math.min(40,+o.cw||12));o.ch=Math.max(5,Math.min(30,+o.ch||12));o.cm=Math.max(1,Math.min(o.cw*o.ch-10,+o.cm||24));if(![300,450,700].includes(+o.lp))o.lp=450;if(!['och','bayroq'].includes(o.mode))o.mode='och';
 s.stat=s.stat&&typeof s.stat=='object'?s.stat:{};s.hist=Array.isArray(s.hist)?s.hist:[];s.ui=Object.assign({tab:'oyin'},s.ui||{});if(!TABS.some(t=>t[0]==s.ui.tab))s.ui.tab='oyin';
 if(s.g&&!(Array.isArray(s.g.s)&&s.g.s.length==s.g.w*s.g.h))s.g=null;return s}
const save=()=>{if(!st)return;st.g=G&&!G.over&&G.started?G:null;S.set(KEY,st)};
const lvKey=g=>g.lv=='maxsus'?'maxsus:'+g.w0+'x'+g.h0+'x'+g.n:g.lv;
function dims(o){const L=LV[o.lv];return o.lv=='maxsus'?{w:o.cw,h:o.ch,n:Math.min(o.cm,o.cw*o.ch-1)}:{w:L.w,h:L.h,n:L.m}}
function availW(){const w=(el&&el.clientWidth)||(window.innerWidth||400)-32;return Math.max(240,w)}
function makeGame(o,preset){const d=dims(o);let w=d.w,h=d.h;let rot=false;
 if(o.rot&&w>h&&availW()/w<24&&availW()/h>=availW()/w){rot=true;const t=w;w=h;h=t}
 const g={lv:o.lv,w,h,w0:d.w,h0:d.h,n:d.n,rot,mine:null,cnt:null,s:new Array(w*h).fill(0),started:false,over:false,won:false,t:0,first:-1,hints:0,ng:!!o.ng,boom:-1,replay:false,clicks:0,flags:0,at:Date.now()};
 if(preset){g.mine=preset.mine.slice();g.cnt=counts(g.mine,w,h);g.replay=true;g.first=preset.first;g.ng=preset.ng}
 return g}
const flagsOf=g=>g.s.reduce((a,v)=>a+(v==2?1:0),0);

/* ---------- CSS ---------- */
const CSS=`<style>
#minalar .mn-tabs{margin-bottom:14px}
#minalar .mn-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-bottom:10px}
#minalar .mn-bar{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:8px;background:var(--soft);border-radius:14px;padding:8px 10px;margin-bottom:10px}
#minalar .mn-ct{display:flex;flex-direction:column;line-height:1.15;min-width:0}
#minalar .mn-ct small{color:var(--mut);font-size:12px}
#minalar .mn-ct b{font:700 22px/1.1 'Geist Mono',ui-monospace,monospace;font-variant-numeric:tabular-nums}
#minalar .mn-ct.r{text-align:right}
#minalar .mn-face{width:52px;height:52px;min-height:52px;padding:0;border-radius:50%;display:grid;place-items:center;background:var(--card);color:var(--ink);border:1px solid var(--line);font-size:22px}
#minalar .mn-face:hover{border-color:var(--acc);background:var(--card)}
#minalar .mn-face svg{width:30px;height:30px}
#minalar .mn-sc{max-width:100%;overflow:auto;border-radius:14px;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
#minalar .mn-b{display:grid;grid-template-columns:repeat(var(--w),var(--cs));grid-auto-rows:var(--cs);gap:2px;padding:6px;background:color-mix(in srgb,var(--ink) 9%,var(--soft));border-radius:14px;width:max-content;margin:0 auto;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;position:relative}
#minalar .mn-c{width:var(--cs);height:var(--cs);min-height:0;padding:0;border-radius:calc(var(--cs)*.22);border:0;display:grid;place-items:center;font:700 calc(var(--cs)*.56)/1 'Geist Mono',ui-monospace,monospace;color:var(--ink);cursor:pointer;touch-action:manipulation;
 background:linear-gradient(160deg,color-mix(in srgb,var(--card) 92%,#fff),color-mix(in srgb,var(--soft2) 85%,var(--card)));box-shadow:inset 0 -2px 0 color-mix(in srgb,var(--ink) 14%,transparent),inset 0 1px 0 color-mix(in srgb,#fff 50%,transparent);transition:background .08s}
#minalar .mn-c:hover{background:color-mix(in srgb,var(--acc) 14%,var(--card))}
#minalar .mn-c.o{background:color-mix(in srgb,var(--soft) 70%,var(--bg));box-shadow:none;cursor:default}
#minalar .mn-c.o.k{cursor:pointer}
#minalar .mn-c.n1{color:var(--info)}#minalar .mn-c.n2{color:var(--ok)}#minalar .mn-c.n3{color:var(--bad)}#minalar .mn-c.n4{color:var(--c5)}#minalar .mn-c.n5{color:var(--warn)}#minalar .mn-c.n6{color:var(--c7)}#minalar .mn-c.n7{color:var(--ink)}#minalar .mn-c.n8{color:var(--mut)}
#minalar .mn-c svg{width:66%;height:66%}
#minalar .mn-c.f svg .fl{fill:var(--bad)}#minalar .mn-c.f svg .po{stroke:var(--ink)}
#minalar .mn-c.q{color:var(--acc2)}
#minalar .mn-c.m{background:color-mix(in srgb,var(--bad) 12%,var(--soft))}
#minalar .mn-c.b{background:var(--bad)!important}#minalar .mn-c.b .mi{fill:#fff}
#minalar .mn-c .mi{fill:var(--ink)}
#minalar .mn-c.x{background:color-mix(in srgb,var(--warn) 25%,var(--soft))}
#minalar .mn-c.h{outline:3px solid var(--ok);outline-offset:-3px;animation:mnP 1s ease-in-out infinite alternate}
#minalar .mn-c.hm{outline:2px dashed var(--bad);outline-offset:-3px}
#minalar .mn-c.cur{outline:3px solid var(--acc);outline-offset:-2px;z-index:1}
#minalar .mn-c:focus-visible{outline:3px solid var(--acc);outline-offset:-2px}
#minalar .mn-b.won .mn-c.f{background:color-mix(in srgb,var(--ok) 18%,var(--card))}
#minalar .mn-b.lost .mn-c:not(.o){filter:saturate(.7)}
#minalar .mn-ov{position:absolute;inset:0;display:grid;place-items:center;background:color-mix(in srgb,var(--card) 86%,transparent);border-radius:14px;text-align:center;padding:12px;z-index:2}
#minalar .mn-ov h3{margin:0 0 6px}
#minalar .mn-ov.solid{background:var(--card)}
#minalar .mn-tools{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:10px}
#minalar .mn-tools button{background:transparent;color:var(--ink);border:1px solid var(--line);font-weight:500;font-size:14px;min-height:44px;padding:4px 6px;white-space:normal;line-height:1.15}
#minalar .mn-tools button:hover{background:var(--soft)}
#minalar .mn-tools button.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}
#minalar .mn-res{margin-top:12px;border-radius:14px;padding:12px 14px;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between}
#minalar .mn-res.w{background:color-mix(in srgb,var(--ok) 14%,transparent)}#minalar .mn-res.l{background:color-mix(in srgb,var(--bad) 11%,transparent)}
#minalar .mn-res b{font-size:18px}
#minalar .mn-lvc{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px}
#minalar .mn-srow{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px 16px;padding:10px 0;border-bottom:1px solid var(--line)}
#minalar .mn-srow>div:first-child{display:flex;flex-direction:column;min-width:0}
#minalar .mn-srow .muted{font-size:13px}
#minalar .mn-cust{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:8px}
@keyframes mnP{from{outline-color:var(--ok)}to{outline-color:transparent}}
html.nomotion #minalar *{transition:none!important;animation:none!important}
@media(max-width:480px){#minalar .mn-tools{grid-template-columns:repeat(2,minmax(0,1fr))}#minalar .mn-ct b{font-size:19px}#minalar .mn-face{width:46px;height:46px;min-height:46px}}
</style>`;
const SV_FLAG='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="po" d="M7 21V4" stroke-width="2.2" stroke-linecap="round" fill="none"/><path class="fl" d="M8 4.5l10 4-10 4z"/><path d="M4.5 21h7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
const SV_MINE='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="mi" d="M12 2.5l1.4 3.6 3.7-1.5-1.5 3.7 3.6 1.4-3.6 1.4 1.5 3.7-3.7-1.5L12 17l-1.4-3.6-3.7 1.5 1.5-3.7L4.8 9.8l3.6-1.4-1.5-3.7 3.7 1.5z" transform="translate(0 2.3)"/><circle cx="12" cy="12" r="3.2" fill="var(--card)" opacity=".55"/></svg>';
const FACE={play:'<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="11.5" cy="13" r="1.8" fill="currentColor"/><circle cx="20.5" cy="13" r="1.8" fill="currentColor"/><path d="M10.5 19.5q5.5 4.5 11 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
 won:'<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="var(--ok)" stroke-width="2"/><path d="M8 12.5h7l-1 3h-5zM17 12.5h7l-1 3h-5z" fill="var(--ok)"/><path d="M10.5 20q5.5 4 11 0" fill="none" stroke="var(--ok)" stroke-width="2" stroke-linecap="round"/></svg>',
 lost:'<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="var(--bad)" stroke-width="2"/><path d="M9.5 11l4 4M13.5 11l-4 4M18.5 11l4 4M22.5 11l-4 4" stroke="var(--bad)" stroke-width="2" stroke-linecap="round"/><path d="M11 22q5-4 10 0" fill="none" stroke="var(--bad)" stroke-width="2" stroke-linecap="round"/></svg>',
 wait:'<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="11.5" cy="13" r="1.8" fill="currentColor"/><circle cx="20.5" cy="13" r="1.8" fill="currentColor"/><circle cx="16" cy="21" r="2.6" fill="none" stroke="currentColor" stroke-width="2"/></svg>'};

/* ---------- chizish ---------- */
function render(){if(!el)return;el.innerHTML=CSS+`<div class="head"><div><h2>Minalar</h2><p class="sub">Raqamlar atrofdagi minalar sonini bildiradi. Barcha xavfsiz kataklarni oching va minalarni bayroq bilan belgilang.</p></div></div>
 <div class="seg mn-tabs" role="tablist" id="mn-tabs" aria-label="Minalar bo‘limlari">${TABS.map(([k,l])=>`<button type="button" role="tab" data-a="tab" data-t="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}">${l}</button>`).join('')}</div><div id="mn-body" role="tabpanel"></div>`;draw()}
function draw(){const B=$('mn-body');if(!B)return;cellEls=null;({oyin:drawGame,nat:drawStats,soz:drawOpts,qoida:drawRules})[st.ui.tab](B)}
function setTab(t){if(!TABS.some(x=>x[0]==t))return;if(t!='oyin')setPaused(true,true);st.ui.tab=t;$$('#mn-tabs button',el).forEach(b=>{const on=b.dataset.t==t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});draw();save()}
const fmt=ms=>{const s=Math.floor(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const fmtP=ms=>{const s=ms/1000;return s<60?num(s,1)+' s':Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')+','+Math.floor(ms%1000/100)};
function csize(){const o=st.opt;const w=G.w;const pad=14+2*(w-1);const fitc=Math.floor((availW()-pad)/w);
 const pref={auto:Math.max(20,Math.min(38,fitc)),kichik:24,orta:32,katta:40}[o.size]||32;return pref}
function drawGame(B){if(!G)G=makeGame(st.opt);const o=st.opt;const d=dims(o);
 B.innerHTML=`<div class="mn-top"><div class="seg" role="group" aria-label="Daraja">${LVK.map(k=>`<button type="button" data-a="lv" data-v="${k}" class="${o.lv==k?'on':''}" aria-pressed="${o.lv==k}" title="${k=='maxsus'?o.cw+'×'+o.ch+', '+o.cm+' mina':LV[k].w+'×'+LV[k].h+', '+LV[k].m+' mina'}">${LV[k].n}</button>`).join('')}</div>
  <div class="row tight"><label class="ck" style="min-height:38px;font-size:14px" title="Har bir taxta mantiq bilan to‘liq yechiladi — tavakkal shart emas"><input type="checkbox" data-ck="ng" ${o.ng?'checked':''}>Taxminsiz</label></div></div>
 ${o.lv=='maxsus'?`<div class="mn-cust" style="margin:-2px 0 10px"><label class="f">Eni<input type="number" min="5" max="40" data-c="cw" value="${o.cw}" inputmode="numeric"></label><label class="f">Bo‘yi<input type="number" min="5" max="30" data-c="ch" value="${o.ch}" inputmode="numeric"></label><label class="f">Minalar<input type="number" min="1" max="${o.cw*o.ch-10}" data-c="cm" value="${o.cm}" inputmode="numeric"></label></div>`:''}
 <div class="mn-bar"><div class="mn-ct"><small>Qolgan minalar</small><b id="mn-left">${G.n-flagsOf(G)}</b></div><button type="button" class="mn-face" data-a="new" id="mn-face" aria-label="Yangi o‘yin" title="Yangi o‘yin (N)">${FACE[G.won?'won':G.over?'lost':genJob?'wait':'play']}</button><div class="mn-ct r"><small>Vaqt</small><b id="mn-time">${fmt(G.t)}</b></div></div>
 <div class="mn-sc scroll" id="mn-sc"><div class="mn-b${G.won?' won':G.over?' lost':''}" id="mn-b" role="grid" aria-label="Minalar maydoni ${G.w} ustun, ${G.h} qator${G.rot?', burilgan':''}" style="--w:${G.w};--cs:${csize()}px">${cellsHtml()}${overlayHtml()}</div></div>
 <div class="mn-tools"><button type="button" data-a="mode" class="${o.mode=='bayroq'?'on':''}" aria-pressed="${o.mode=='bayroq'}" title="Bosish bilan bayroq qo‘yish (telefonda qulay)">${o.mode=='bayroq'?'Bayroq rejimi':'Ochish rejimi'}</button><button type="button" data-a="hint" title="Mantiqan xavfsiz katakni ko‘rsatish (H)">Maslahat${G.hints?' · '+G.hints:''}</button><button type="button" data-a="pause" ${!G.started||G.over?'disabled':''}>${paused?'Davom etish':'Pauza'}</button><button type="button" data-a="replay" ${(G.mine&&G.first>=0)?'':'disabled'} title="Shu minalar joylashuvi bilan qayta">Shu taxtani qayta</button></div>
 <div id="mn-res">${resultHtml()}</div>
 <p class="muted small" style="margin-top:10px">${G.w0}×${G.h0}, ${G.n} mina${G.rot?' · tor ekran uchun burilgan':''}${G.ng?' · taxminsiz':''}${G.replay?' · qayta o‘yin':''}. Kompyuterda: chap tugma — ochish, o‘ng tugma — bayroq, raqamni bosish — atrofini ochish. Telefonda: bosib turish — bayroq.</p>`;
 cellEls=null;updTop()}
function cellHtml(i){const c=cellState(i);return`<button type="button" class="${c.cls}" data-a="c" data-i="${i}" aria-label="${c.lbl}" tabindex="${i==(cur<0?0:cur)?0:-1}">${c.html}</button>`}
function cellState(i){const g=G;const s=g.s[i];const x=i%g.w+1,y=(i/g.w|0)+1;let cls='mn-c',html='',lbl=y+'-qator, '+x+'-ustun: ';
 if(s==1){if(g.mine&&g.mine[i]){cls+=' m o b';html=SV_MINE;lbl+='mina'}else{const n=g.cnt[i];cls+=' o'+(n>0?' n'+n+' k':'');html=n>0?String(n):'';lbl+=n>0?n+' mina atrofda':'bo‘sh'}}
 else if(g.over&&g.mine&&g.mine[i]&&s!=2){cls+=' m';html=SV_MINE;lbl+='mina'}
 else if(s==2){if(g.over&&g.mine&&!g.mine[i]){cls+=' x';html=SV_FLAG;lbl+='noto‘g‘ri bayroq'}else{cls+=' f';html=SV_FLAG;lbl+='bayroq'}}
 else if(s==3){cls+=' q';html='?';lbl+='savol belgisi'}else lbl+='yopiq';
 if(hintCells.includes(i))cls+=' h';if(hintMines.includes(i)&&s!=2&&s!=1)cls+=' hm';if(i==cur&&st.opt.cursor&&kbd)cls+=' cur';if(g.boom==i)cls+=' b';return{cls,html,lbl}}
let hintMines=[],kbd=false;
function cellsHtml(){let h='';for(let i=0;i<G.w*G.h;i++)h+=cellHtml(i);return h}
function overlayHtml(){if(genJob)return`<div class="mn-ov"><div><h3>Taxta tayyorlanmoqda…</h3><p class="muted small" id="mn-gen">Taxminsiz taxta izlanmoqda</p><button type="button" class="ghost sm" data-a="genStop">Oddiy taxta bilan boshlash</button></div></div>`;
 if(paused&&G.started&&!G.over)return`<div class="mn-ov solid"><div><h3>Pauza</h3><p class="muted small">Vaqt to‘xtatildi, maydon yashirildi</p><button type="button" data-a="pause">Davom etish</button></div></div>`;return''}
function resultHtml(){const g=G;if(!g.over)return'';const k=lvKey(g);const s=st.stat[k]||{};
 if(g.won)return`<div class="mn-res w"><span><b>G‘alaba!</b> ${fmtP(g.t)}${g._best?' · <b>yangi rekord!</b>':s.best?' · rekord '+fmtP(s.best):''}${g.hints?' · '+g.hints+' maslahat':''}</span><span class="row tight"><button class="sm" data-a="new">Yangi o‘yin</button><button class="ghost sm" data-a="share">Nusxa</button></span></div>`;
 return`<div class="mn-res l"><span><b>Minaga tegdingiz</b> · ${Math.round(solvedCount(g)/(g.w*g.h-g.n)*100)}% ochilgan · ${fmt(g.t)}</span><span class="row tight"><button class="sm" data-a="new">Yangi o‘yin</button><button class="ghost sm" data-a="replay">Shu taxtani qayta</button></span></div>`}
function updTop(){const L=$('mn-left');if(L)L.textContent=String(G.n-flagsOf(G));const T=$('mn-time');if(T)T.textContent=G.over&&G.won?fmtP(G.t):fmt(G.t);const F=$('mn-face');if(F)F.innerHTML=FACE[G.won?'won':G.over?'lost':genJob?'wait':'play']}
function paintCells(list){const b=$('mn-b');if(!b)return;const kids=b.children;if(!list||!kids||kids.length<G.w*G.h){if(st.ui.tab=='oyin')drawGame($('mn-body'));return}
 for(const i of list){const e=kids[i];if(!e)continue;const c=cellState(i);if(e.className!=c.cls)e.className=c.cls;if(e._mh!==c.html){e.innerHTML=c.html;e._mh=c.html}e.setAttribute('aria-label',c.lbl);e.tabIndex=i==cur?0:-1}
 b.className='mn-b'+(G.won?' won':G.over?' lost':'');updTop()}

/* ---------- o‘yin amallari ---------- */
function startTimer(){stopTimer();if(!G||!G.started||G.over||paused||!visible)return;lastTick=Date.now();tickT=setInterval(()=>{const n=Date.now();G.t+=n-lastTick;lastTick=n;const T=$('mn-time');if(T)T.textContent=fmt(G.t)},250)}
function stopTimer(){if(tickT){clearInterval(tickT);tickT=null;if(G&&G.started&&!G.over&&lastTick){G.t+=Date.now()-lastTick;lastTick=0}}}
function setPaused(v,silent){if(!G||!G.started||G.over){paused=false;return}if(paused==v)return;paused=v;if(v)stopTimer();else startTimer();save();if(!silent&&st.ui.tab=='oyin')drawGame($('mn-body'))}
function newGame(){cancelGen();stopTimer();paused=false;G=makeGame(st.opt);hintCells=[];hintMines=[];cur=-1;save();if(st.ui.tab=='oyin')drawGame($('mn-body'))}
function cancelGen(){if(genJob){genJob.stop=true;genJob=null}}
function firstClick(i){const g=G;g.first=i;
 if(g.ng){const job={stop:false,tries:0,t0:Date.now(),i};genJob=job;drawGame($('mn-body'));const rng=Math.random;const maxT=g.w*g.h>300?2500:900;
  const run=()=>{if(job.stop||G!==g)return;const t1=Date.now();while(Date.now()-t1<40&&job.tries<maxT){job.tries++;const m=genMines(g.w,g.h,g.n,i,rng);if(solve(g.w,g.h,g.n,m,i).ok){genJob=null;begin(m);return}}
   const lbl=$('mn-gen');if(lbl)lbl.textContent=job.tries+' ta taxta tekshirildi…';
   if(job.tries>=maxT||Date.now()-job.t0>9000){genJob=null;toast('Taxminsiz taxta topilmadi — oddiy taxta berildi');begin(genMines(g.w,g.h,g.n,i,rng));return}setTimeout(run,0)};
  setTimeout(run,0);return}
 begin(genMines(g.w,g.h,g.n,i))}
function begin(m){const g=G;g.mine=m;g.cnt=counts(m,g.w,g.h);g.started=true;g.t=0;const r=openAt(g,g.first);g.clicks++;afterOpen(r,g.first);if(!g.over)startTimer();if(st.ui.tab=='oyin')drawGame($('mn-body'))}
function afterOpen(r,i){const g=G;hintCells=hintCells.filter(x=>g.s[x]!=1);if(r.boom){lose(r.bi!=null&&r.bi>=0?r.bi:i);return}
 if(solvedCount(g)>=g.w*g.h-g.n)win();else{paintCells(r.opened.concat(hintCells));save()}}
function reveal(i){const g=G;if(g.over||genJob||paused)return;if(!g.started&&!g.mine){if(g.s[i]==2)return;firstClick(i);return}
 if(!g.started){g.started=true;startTimer()}
 if(g.s[i]==1){if(st.opt.chord)chord(i);return}if(g.s[i]==2)return;if(g.s[i]==3)g.s[i]=0;g.clicks++;const r=openAt(g,i);afterOpen(r,i)}
function chord(i){const g=G;if(g.over||!g.started||paused)return;const r=chordAt(g,i);if(!r){const N=nbr(g.w,g.h)[i];const hid=N.filter(j=>g.s[j]==0||g.s[j]==3);if(hid.length&&g.cnt[i]>0){hintCells=hid;paintCells(hid);setTimeout(()=>{const old=hintCells;hintCells=[];if(G===g)paintCells(old)},300)}return}g.clicks++;afterOpen(r,i)}
function flag(i){const g=G;if(g.over||genJob||paused)return;const s=g.s[i];if(s==1)return;g.s[i]=s==0?2:s==2?(st.opt.q?3:0):0;hintMines=hintMines.filter(x=>x!=i);paintCells([i]);updTop();save()}
function win(){const g=G;stopTimer();g.over=true;g.won=true;g.mine.forEach((m,i)=>{if(m)g.s[i]=2});record(true);drawGame($('mn-body'));toast(g._best?'Yangi rekord: '+fmtP(g.t)+'!':'G‘alaba! '+fmtP(g.t))}
function lose(i){const g=G;stopTimer();g.over=true;g.won=false;g.boom=i;record(false);drawGame($('mn-body'))}
function record(won){const g=G;const k=lvKey(g);const s=st.stat[k]=Object.assign({p:0,w:0,streak:0,maxStreak:0,best:0,tw:0,times:[]},st.stat[k]||{});s.p++;
 if(won){s.w++;s.streak++;s.maxStreak=Math.max(s.maxStreak,s.streak);s.tw+=g.t;if(!g.hints&&!g.replay){g._best=!s.best||g.t<s.best;if(g._best)s.best=g.t;s.times.push({t:g.t,d:today(),ng:g.ng});s.times.sort((a,b)=>a.t-b.t);s.times=s.times.slice(0,5)}}
 else s.streak=0;
 st.hist.push({d:today(),k,lv:g.lv,sz:g.w0+'×'+g.h0,n:g.n,won,t:Math.round(g.t),pct:Math.round(solvedCount(g)/(g.w*g.h-g.n)*100),h:g.hints,ng:g.ng,r:g.replay});if(st.hist.length>80)st.hist=st.hist.slice(-80);
 st.last={mine:g.mine.slice(),first:g.first,ng:g.ng,lv:g.lv,w:g.w,h:g.h,n:g.n,w0:g.w0,h0:g.h0,rot:g.rot};save()}
function replay(){const L=G&&G.mine&&G.first>=0?{mine:G.mine,first:G.first,ng:G.ng,w:G.w,h:G.h,lv:G.lv,n:G.n,w0:G.w0,h0:G.h0,rot:G.rot}:st.last;if(!L)return;cancelGen();stopTimer();paused=false;
 G={lv:L.lv,w:L.w,h:L.h,w0:L.w0||L.w,h0:L.h0||L.h,n:L.n,rot:!!L.rot,mine:L.mine.slice(),cnt:counts(L.mine,L.w,L.h),s:new Array(L.w*L.h).fill(0),started:true,over:false,won:false,t:0,first:L.first,hints:0,ng:L.ng,boom:-1,replay:true,clicks:1,at:Date.now()};
 hintCells=[];hintMines=[];const r=openAt(G,L.first);afterOpen(r,L.first);startTimer();drawGame($('mn-body'));toast('Shu taxta qaytadan — birinchi katak ochildi')}
function hint(){const g=G;if(g.over||genJob)return;if(!g.started){toast('Avval istalgan katakni oching — birinchi bosish doim xavfsiz');return}if(paused)setPaused(false);
 const r=hintFor(g);g.hints++;if(r.safe&&r.safe.length){let best=r.safe[0];if(cur>=0){let bd=1e9;r.safe.forEach(i=>{const d=Math.abs(i%g.w-cur%g.w)+Math.abs((i/g.w|0)-(cur/g.w|0));if(d<bd){bd=d;best=i}})}
  hintCells=[best];hintMines=r.mines.filter(i=>g.s[i]!=2);cur=best;paintCells([best].concat(hintMines));toast('Xavfsiz katak: '+((best/g.w|0)+1)+'-qator, '+(best%g.w+1)+'-ustun'+(hintMines.length?' · aniq minalar punktir bilan':''))}
 else{const safe=[];g.s.forEach((v,i)=>{if(v!=1&&!g.mine[i])safe.push(i)});if(!safe.length)return;const best=safe[Math.floor(Math.random()*safe.length)];hintCells=[best];cur=best;paintCells([best]);toast('Mantiqan aniq katak yo‘q — tasodifiy xavfsiz katak ko‘rsatildi')}
 save();setTimeout(()=>{const o=hintCells;hintCells=[];if(G===g)paintCells(o)},4000)}

/* ---------- boshqa bo‘limlar ---------- */
function drawStats(B){const rows=LVK.map(k=>{const s=st.stat[k];return{k,n:LV[k].n,s}});Object.keys(st.stat).filter(k=>k.startsWith('maxsus:')).forEach(k=>rows.push({k,n:'Maxsus '+k.slice(7).replace(/x/g,'×').replace(/×(\d+)$/,', $1 mina'),s:st.stat[k]}));
 const tot=Object.values(st.stat).reduce((a,s)=>({p:a.p+s.p,w:a.w+s.w}),{p:0,w:0});
 B.innerHTML=`<div class="grid"><div class="stat hi"><small>O‘yinlar</small><b>${tot.p}</b><small>${tot.w} g‘alaba</small></div><div class="stat"><small>G‘alaba ulushi</small><b>${tot.p?Math.round(tot.w/tot.p*100):0}%</b><small>barcha darajalar</small></div><div class="stat"><small>Eng uzun seriya</small><b>${Math.max(0,...Object.values(st.stat).map(s=>s.maxStreak||0))}</b><small>ketma-ket g‘alaba</small></div></div>
 <div class="mn-lvc" style="margin-top:14px">${rows.filter(r=>r.k!='maxsus').map(({k,n,s})=>{s=s||{p:0,w:0,streak:0,maxStreak:0,best:0,tw:0,times:[]};return`<div class="box"><h3 style="margin:0 0 8px">${esc(n)}</h3><div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:8px"><div class="stat"><small>Rekord</small><b style="font-size:20px">${s.best?fmtP(s.best):'—'}</b></div><div class="stat"><small>G‘alaba</small><b style="font-size:20px">${s.w} / ${s.p}</b><small>${s.p?Math.round(s.w/s.p*100):0}%</small></div><div class="stat"><small>Joriy seriya</small><b style="font-size:20px">${s.streak}</b><small>eng uzuni ${s.maxStreak}</small></div><div class="stat"><small>O‘rtacha g‘alaba</small><b style="font-size:20px">${s.w?fmtP(s.tw/s.w):'—'}</b></div></div>
  ${s.times&&s.times.length?`<ol class="small" style="margin:10px 0 0;padding-left:22px">${s.times.map(t=>`<li><b>${fmtP(t.t)}</b> <span class="muted">· ${fshort(pd(t.d))}${t.ng?' · taxminsiz':''}</span></li>`).join('')}</ol>`:'<p class="muted small" style="margin:10px 0 0">Eng yaxshi vaqtlar shu yerda chiqadi (maslahatsiz g‘alabalar).</p>'}</div>`}).join('')}</div>
 <h3>Tarix</h3>${st.hist.length?`<div class="scroll"><table><tr><th>Sana</th><th>Daraja</th><th>Natija</th><th class="n">Vaqt</th><th class="n">Ochilgan</th></tr>${st.hist.slice().reverse().slice(0,40).map(h=>`<tr><td class="small">${fshort(pd(h.d))}</td><td class="small">${esc((LV[h.lv]||{n:h.lv}).n)} · ${esc(h.sz)}${h.ng?' · T':''}${h.r?' · Q':''}</td><td class="${h.won?'ok':'bad'}">${h.won?'G‘alaba':'Mag‘lubiyat'}${h.h?' <span class="muted small">('+h.h+' maslahat)</span>':''}</td><td class="n">${fmtP(h.t)}</td><td class="n">${h.pct}%</td></tr>`).join('')}</table></div><p class="muted tiny">T — taxminsiz taxta, Q — qayta o‘ynalgan taxta.</p>`:'<div class="empty">Hali o‘yinlar yo‘q</div>'}
 <div class="row" style="margin-top:14px"><button class="ghost sm" data-a="copyStats">Nusxa olish</button><button class="danger sm" data-a="reset">Natijalarni tozalash</button></div>`}
function drawOpts(B){const o=st.opt;const seg=(k,arr,cur)=>`<div class="seg">${arr.map(([v,t])=>`<button type="button" data-a="opt" data-o="${k}" data-v="${v}" class="${String(cur)==String(v)?'on':''}" aria-pressed="${String(cur)==String(v)}">${t}</button>`).join('')}</div>`;
 const ck=(k,t,d)=>`<div class="mn-srow"><div><b>${t}</b><span class="muted">${d}</span></div><label class="ck"><input type="checkbox" data-ck="${k}" ${o[k]?'checked':''}>Yoqilgan</label></div>`;
 B.innerHTML=`<div class="box">${ck('ng','Taxminsiz taxtalar','Har bir taxta mantiq bilan oxirigacha yechiladi; yaratish bir necha soniya olishi mumkin')}${ck('chord','Raqamni bosib atrofini ochish','Atrofidagi bayroqlar soni raqamga teng bo‘lsa, qolgan kataklar ochiladi')}${ck('q','Savol belgisi (?)','Bayroqdan keyingi bosishda “?” qo‘yiladi')}${ck('rot','Tor ekranda burish','Qiyin daraja (30×16) telefonda 16×30 ko‘rinishda beriladi')}${ck('cursor','Klaviatura kursori','Strelkalar bilan yurganda tanlangan katak ajratiladi')}
 <div class="mn-srow"><div><b>Katak o‘lchami</b><span class="muted">Avto — ekran eniga moslanadi</span></div>${seg('size',[['auto','Avto'],['kichik','Kichik'],['orta','O‘rta'],['katta','Katta']],o.size)}</div>
 <div class="mn-srow"><div><b>Bosib turish vaqti</b><span class="muted">Telefonda bayroq qo‘yish uchun</span></div>${seg('lp',[[300,'Qisqa'],[450,'O‘rta'],[700,'Uzun']],o.lp)}</div>
 <div class="mn-srow"><div><b>Maxsus daraja</b><span class="muted">Eni 5–40, bo‘yi 5–30, minalar ${'1–'+(o.cw*o.ch-10)}</span></div><div class="mn-cust" style="margin:0;min-width:230px"><label class="f">Eni<input type="number" min="5" max="40" data-c="cw" value="${o.cw}"></label><label class="f">Bo‘yi<input type="number" min="5" max="30" data-c="ch" value="${o.ch}"></label><label class="f">Minalar<input type="number" min="1" data-c="cm" value="${o.cm}"></label></div></div>
 </div><div class="row" style="margin-top:14px"><button type="button" data-a="tab" data-t="oyin">O‘yinga qaytish</button></div>`}
function drawRules(B){B.innerHTML=`<div class="grid g2"><div class="box"><h3 style="margin-top:0">Qoidalar</h3><ul class="small"><li>Maydonda minalar yashirilgan. Katakni ochsangiz, unda atrofdagi 8 ta katakdagi minalar soni chiqadi.</li><li>Birinchi bosish doim xavfsiz va atrofidagi maydonni ochadi.</li><li>Minaligiga ishongan katakka bayroq qo‘ying. Barcha xavfsiz kataklar ochilsa — g‘alaba.</li><li>Raqam atrofida yetarli bayroq bo‘lsa, raqamni bosing — qolgan qo‘shni kataklar birdaniga ochiladi.</li><li><b>Taxminsiz</b> rejimida taxta mantiqiy yechuvchi tomonidan tekshiriladi: tavakkal qilishga to‘g‘ri kelmaydi.</li><li><b>Maslahat</b> mantiqan aniq xavfsiz katakni ko‘rsatadi; maslahat olingan g‘alaba rekordga yozilmaydi.</li></ul>
 <h3>Darajalar</h3><ul class="small">${LVK.filter(k=>k!='maxsus').map(k=>`<li><b>${LV[k].n}</b> — ${LV[k].w}×${LV[k].h}, ${LV[k].m} mina</li>`).join('')}<li><b>Maxsus</b> — o‘lcham va minalar sonini o‘zingiz tanlaysiz</li></ul></div>
 <div class="box"><h3 style="margin-top:0">Boshqarish</h3><table class="keys"><tr><td>Chap tugma</td><td>Ochish</td></tr><tr><td>O‘ng tugma</td><td>Bayroq / savol</td></tr><tr><td>O‘rta tugma yoki raqamni bosish</td><td>Atrofini ochish</td></tr><tr><td>Bosib turish (telefon)</td><td>Bayroq</td></tr><tr><td><kbd>←</kbd> <kbd>↑</kbd> <kbd>→</kbd> <kbd>↓</kbd></td><td>Kursorni yurgizish</td></tr><tr><td><kbd>Space</kbd> <span class="muted small">yoki</span> <kbd>Enter</kbd></td><td>Ochish (raqamda — atrofini ochish)</td></tr><tr><td><kbd>F</kbd></td><td>Bayroq</td></tr><tr><td><kbd>H</kbd></td><td>Maslahat</td></tr><tr><td><kbd>N</kbd> / <kbd>R</kbd></td><td>Yangi o‘yin / shu taxtani qayta</td></tr><tr><td><kbd>P</kbd></td><td>Pauza</td></tr></table>
 <p class="small muted">Tugmalar faqat Minalar ochiq va O‘yin bo‘limida turganda ishlaydi. Boshqa ilovaga o‘tsangiz, vaqt to‘xtaydi. Katta maydon telefonda sig‘masa, uni barmoq bilan suring.</p></div></div>`}

/* ---------- hodisalar ---------- */
async function setOpt(k,v){const o=st.opt;const before=JSON.stringify(dims(o))+o.lv;
 if(k=='lp')o.lp=+v;else if(['ng','q','chord','rot','cursor'].includes(k))o[k]=!!v;else if(k=='cw'||k=='ch'||k=='cm'){const n=Math.round(+v);if(!isFinite(n))return;o[k]=n;o.cw=Math.max(5,Math.min(40,o.cw));o.ch=Math.max(5,Math.min(30,o.ch));o.cm=Math.max(1,Math.min(o.cw*o.ch-10,o.cm))}else o[k]=v;
 const after=JSON.stringify(dims(o))+o.lv;
 if(before!=after||k=='rot'){if(G&&G.started&&!G.over&&solvedCount(G)>0){if(!await confirmBox('Joriy o‘yin tugatilib, yangi sozlama bilan boshlansinmi?','Yangi o‘yin')){o.lv=G.lv;save();draw();return}}newGame()}
 else if(k=='ng'&&G&&!G.started){G.ng=o.ng}
 save();draw()}
async function act(a,d,b){const g=G;
 if(a=='tab'){setTab(d.t);return}
 if(a=='new'){if(g&&g.started&&!g.over&&solvedCount(g)>Math.min(20,g.w*g.h/6)){if(!await confirmBox('Joriy o‘yin tugatilib, yangisi boshlansinmi?','Yangi o‘yin'))return}newGame();return}
 if(a=='lv'){await setOpt('lv',d.v);return}
 if(a=='opt'){await setOpt(d.o,d.v);return}
 if(a=='mode'){st.opt.mode=st.opt.mode=='bayroq'?'och':'bayroq';save();if(b){b.classList.toggle('on',st.opt.mode=='bayroq');b.setAttribute('aria-pressed',st.opt.mode=='bayroq');b.textContent=st.opt.mode=='bayroq'?'Bayroq rejimi':'Ochish rejimi'}toast(st.opt.mode=='bayroq'?'Bosish — bayroq qo‘yadi':'Bosish — katakni ochadi');return}
 if(a=='hint'){hint();return}
 if(a=='pause'){setPaused(!paused);return}
 if(a=='replay'){replay();return}
 if(a=='genStop'){if(!genJob)return;cancelGen();begin(genMines(g.w,g.h,g.n,g.first));return}
 if(a=='share'){copy(`Minalar · ${LV[g.lv].n} ${g.w0}×${g.h0}, ${g.n} mina\n${g.won?'G‘alaba: '+fmtP(g.t):'Mag‘lubiyat'}${g.ng?' · taxminsiz':''}${g.hints?' · '+g.hints+' maslahat':''}`,b);return}
 if(a=='copyStats'){copy('Minalar natijalari\n'+Object.entries(st.stat).map(([k,s])=>`${(LV[k]||{n:k}).n}: ${s.w}/${s.p} g‘alaba, rekord ${s.best?fmtP(s.best):'—'}, eng uzun seriya ${s.maxStreak}`).join('\n'),b);return}
 if(a=='reset'){if(!await confirmBox('Barcha natijalar va tarix o‘chirilsinmi?','Tozalash',true))return;const old=JSON.stringify({stat:st.stat,hist:st.hist});st.stat={};st.hist=[];save();draw();toast('Natijalar tozalandi',{undo:()=>{Object.assign(st,JSON.parse(old));save();draw()}});return}}
function cellOf(e){const c=e.target&&e.target.closest&&e.target.closest('[data-a=c]');return c&&el.contains(c)?c:null}
function onClick(e){const c=cellOf(e);if(c){const i=+c.dataset.i;kbd=false;if(lpDone){lpDone=false;return}cur=i;
  if(G.s[i]==1){reveal(i);return}if(st.opt.mode=='bayroq'&&G.started){flag(i);return}reveal(i);return}
 const b=e.target.closest&&e.target.closest('[data-a]');if(!b||!el.contains(b))return;act(b.dataset.a,b.dataset,b)}
function onCtx(e){const c=cellOf(e);if(!c)return;e.preventDefault();if(lpDone)return;const i=+c.dataset.i;cur=i;if(G.s[i]==1){if(st.opt.chord)chord(i);return}flag(i)}
function onAux(e){if(e.button!=1)return;const c=cellOf(e);if(!c)return;e.preventDefault();chord(+c.dataset.i)}
function onPDown(e){const c=cellOf(e);if(!c)return;lpDone=false;if(e.pointerType=='mouse')return;clearTimeout(lp&&lp.t);const i=+c.dataset.i;
 lp={i,x:e.clientX,y:e.clientY,id:e.pointerId,t:setTimeout(()=>{if(!lp||lp.i!=i)return;lp=null;if(G.s[i]==1){if(st.opt.chord){lpDone=true;chord(i)}return}if(!G.started&&!G.mine){return}lpDone=true;flag(i);try{navigator.vibrate&&navigator.vibrate(18)}catch(err){}},st.opt.lp)}}
function onPMove(e){if(lp&&e.pointerId==lp.id&&Math.hypot(e.clientX-lp.x,e.clientY-lp.y)>10){clearTimeout(lp.t);lp=null}}
function onPUp(){if(lp){clearTimeout(lp.t);lp=null}}
function onChange(e){const t=e.target;if(t.dataset&&t.dataset.c){setOpt(t.dataset.c,t.value);return}if(t.dataset&&t.dataset.ck){setOpt(t.dataset.ck,!!t.checked)}}
function focusCur(){const b=$('mn-b');const k=b&&b.children&&b.children[cur];if(k&&k.focus)try{k.focus({preventScroll:false})}catch(e){}}
function onKey(e){if(!visible||!el||el.hidden||st.ui.tab!='oyin'||!G)return;if(document.querySelector('.modal,.pal'))return;const tg=e.target&&e.target.tagName||'';if(/INPUT|TEXTAREA|SELECT/.test(tg)||(e.target&&e.target.isContentEditable))return;if(e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key,lk=(k||'').toLowerCase();const inBoard=!!(e.target&&e.target.closest&&e.target.closest('#mn-b'));const playing=G.started&&!G.over&&!paused;
 const mv={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[k];
 if(mv){if(!playing&&!inBoard)return;e.preventDefault();kbd=true;const old=cur;if(cur<0)cur=(G.h>>1)*G.w+(G.w>>1);else{const x=Math.max(0,Math.min(G.w-1,cur%G.w+mv[0])),y=Math.max(0,Math.min(G.h-1,(cur/G.w|0)+mv[1]));cur=y*G.w+x}paintCells(old>=0?[old,cur]:[cur]);focusCur();return}
 if((k==' '||k=='Enter')){if(e.target&&e.target.closest&&e.target.closest('button')&&!inBoard)return;if(cur<0||(!playing&&!inBoard))return;e.preventDefault();kbd=true;reveal(cur);focusCur();return}
 if(lk=='f'||lk=='а'){if(cur<0||G.over)return;e.preventDefault();kbd=true;flag(cur);return}
 if(lk=='h'){e.preventDefault();hint();return}
 if(lk=='n'){e.preventDefault();act('new',{});return}
 if(lk=='r'){e.preventDefault();replay();return}
 if(lk=='p'){if(!G.started||G.over)return;e.preventDefault();setPaused(!paused);return}}
function onVis(){if(document.hidden)setPaused(true)}

FI.app('minalar',{
 init(sec){el=sec;st=load();if(st.g){G=st.g;paused=true}render();el.addEventListener('click',onClick);el.addEventListener('contextmenu',onCtx);el.addEventListener('auxclick',onAux);el.addEventListener('change',onChange);
  el.addEventListener('pointerdown',onPDown);el.addEventListener('pointermove',onPMove);el.addEventListener('pointerup',onPUp);el.addEventListener('pointercancel',onPUp);
  el.addEventListener('mousedown',e=>{if(e.button==1&&cellOf(e))e.preventDefault()});
  el.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('#mn-tabs')&&(e.key=='ArrowRight'||e.key=='ArrowLeft')){e.stopPropagation();const ks=TABS.map(x=>x[0]);const i=(ks.indexOf(st.ui.tab)+(e.key=='ArrowRight'?1:ks.length-1))%ks.length;setTab(ks[i]);const bs=$$('#mn-tabs button',el);bs[i]&&bs[i].focus()}})},
 onShow(){visible=true;if(!el)return;if(!keyOn){document.addEventListener('keydown',onKey);document.addEventListener('visibilitychange',onVis);keyOn=true}draw();if(G&&G.started&&!G.over&&!paused)startTimer()},
 onHide(){visible=false;if(G&&G.started&&!G.over)setPaused(true,true);stopTimer();if(keyOn){document.removeEventListener('keydown',onKey);document.removeEventListener('visibilitychange',onVis);keyOn=false}if(lp){clearTimeout(lp.t);lp=null}save()},
 summary(){const s=st||load();const g=G||s.g;if(g&&g.started&&!g.over)return{value:(g.n-flagsOf(g))+' mina',label:'davom etayotgan o‘yin · '+(LV[g.lv]||{n:''}).n};
  const st0=s.stat||{};let best=null,lv='';for(const k of['qiyin','orta','oson'])if(st0[k]&&st0[k].best){best=st0[k].best;lv=LV[k].n;break}
  const w=Object.values(st0).reduce((a,x)=>a+(x.w||0),0);return best?{value:fmtP(best),label:lv+' daraja rekordi · '+w+' g‘alaba'}:{value:'Minalar',label:'xavfsiz kataklarni oching'}},
 _t:{genMines,counts,openAt,chordAt,solve,deduce,genNoGuess,hintFor,nbr,rngOf,solvedCount,LV}
});
})();
