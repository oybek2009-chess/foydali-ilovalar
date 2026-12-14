/* ====== Sudoku — yagona yechimli jumboqlar, 4 daraja, qalamcha, statistika, kunlik o‘yin ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,dayDiff,num,OYLAR,cap,fdate,fshort,toast,modal,confirmBox,copy}=FI;
const KEY='sudoku';
/* [kalit, nom, maqsad (ochiq kataklar), mantiq: 1 — faqat yakka nomzod, 2 — yashirin yakka ham, 3/4 — erkin] */
const LV=[['oson','Oson',38,1],['orta','O‘rta',31,2],['qiyin','Qiyin',27,3],['ekspert','Ekspert',22,4]];
const LVD=['Yangi boshlovchilar uchun: har qadamda bitta aniq javob bor.','Yashirin yakka raqamlarni topish kerak bo‘ladi.','Kam ochiq katak, qalamcha ishlatish tavsiya etiladi.','Eng kam ochiq katak — chuqur mulohaza talab qiladi.'];
const TABS=[['oyin','O‘yin'],['stat','Statistika'],['soz','Sozlamalar'],['qoida','Qoidalar']];
const OPT_DEF={hl:true,rc:true,conf:true,err:false,auto:true,timer:true,cnt:true,hideDone:false,sym:true};
const OPTS=[['hl','Bir xil raqamlarni ajratish','Tanlangan raqam boshqa kataklarda va qalamchalarda ham ajratiladi'],['rc','Qator, ustun va blokni ajratish','Tanlangan katak bilan bog‘liq kataklar och fon bilan ko‘rinadi'],['conf','Ziddiyatlarni qizil bilan ko‘rsatish','Bir qator, ustun yoki blokda takrorlangan raqamlar'],['err','Noto‘g‘ri raqamni darhol belgilash','Yechimga mos kelmagan raqam qizil bo‘ladi va xato sifatida sanaladi'],['auto','Qalamchalarni avtomatik tozalash','Raqam qo‘yilganda qator, ustun va blokdagi shu raqamli qalamchalar o‘chadi'],['timer','Taymerni ko‘rsatish','O‘chirilsa ham vaqt statistika uchun hisoblanadi'],['cnt','Raqamlar panelida qoldiqni ko‘rsatish','Har raqamdan yana nechtasi qo‘yilishi kerakligi'],['hideDone','To‘ldirilgan raqamlarni panelda xiralashtirish','9 tasi qo‘yilgan raqam tugmasi faol bo‘lmaydi'],['sym','Simmetrik jumboqlar','Ochiq kataklar markazga nisbatan simmetrik joylashadi']];

/* ---------- dvigatel ---------- */
const RC=[],CC=[],BC=[],PEERS=[],UNITS=[];
for(let i=0;i<81;i++){const r=i/9|0,c=i%9;RC[i]=r;CC[i]=c;BC[i]=(r/3|0)*3+(c/3|0)}
for(let u=0;u<9;u++){const R=[],C=[],B=[];for(let k=0;k<9;k++){R.push(u*9+k);C.push(k*9+u);B.push(((u/3|0)*3+(k/3|0))*9+(u%3)*3+k%3)}UNITS.push(R,C,B)}
for(let i=0;i<81;i++){const p=[];for(let j=0;j<81;j++)if(j!=i&&(RC[j]==RC[i]||CC[j]==CC[i]||BC[j]==BC[i]))p.push(j);PEERS[i]=p}
const BITS=new Uint8Array(1024);for(let m=1;m<1024;m++)BITS[m]=BITS[m>>1]+(m&1);
const LOW=m=>{for(let d=1;d<=9;d++)if(m&(1<<d))return d;return 0};
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
function shuffle(a,R){for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));const t=a[i];a[i]=a[j];a[j]=t}return a}
/* yechimlar sonini sanash (limit gacha), MRV + bit niqoblar. R berilsa — tasodifiy tartib (to‘liq panjara yaratish uchun) */
function solveCount(g,limit,R){const a=Array.from(g,x=>+x||0);const rm=new Int32Array(9),cm=new Int32Array(9),bm=new Int32Array(9);
 for(let i=0;i<81;i++){const v=a[i];if(v){const m=1<<v;if((rm[RC[i]]|cm[CC[i]]|bm[BC[i]])&m)return{n:0,sol:null};rm[RC[i]]|=m;cm[CC[i]]|=m;bm[BC[i]]|=m}}
 const E=[];for(let i=0;i<81;i++)if(!a[i])E.push(i);
 let n=0,sol=null;limit=limit||2;
 const rec=left=>{if(!left){n++;if(!sol)sol=a.slice();return n>=limit}
  let best=-1,bmask=0,bc=10;
  for(let k=0;k<E.length;k++){const i=E[k];if(a[i])continue;const m=~(rm[RC[i]]|cm[CC[i]]|bm[BC[i]])&1022;const c=BITS[m];if(c<bc){bc=c;best=i;bmask=m;if(c<2)break}}
  if(!bc)return false;
  const dd=[];for(let d=1;d<=9;d++)if(bmask&(1<<d))dd.push(d);if(R)shuffle(dd,R);
  const r=RC[best],c=CC[best],b=BC[best];
  for(const d of dd){const m=1<<d;a[best]=d;rm[r]|=m;cm[c]|=m;bm[b]|=m;if(rec(left-1))return true;rm[r]&=~m;cm[c]&=~m;bm[b]&=~m}
  a[best]=0;return false};
 rec(E.length);return{n,sol}}
/* mantiqiy yechuvchi: yakka nomzod (va ixtiyoriy yashirin yakka). Yechilsa true */
function logicSolve(g,hidden){const a=Array.from(g,x=>+x||0);const cand=i=>{let m=1022;const P=PEERS[i];for(let k=0;k<20;k++){const v=a[P[k]];if(v)m&=~(1<<v)}return m};
 for(;;){let empty=0,prog=false;
  for(let i=0;i<81;i++)if(!a[i]){empty++;const m=cand(i);if(!m)return false;if(BITS[m]==1){a[i]=LOW(m);prog=true}}
  if(!empty)return true;
  if(!prog&&hidden){for(const U of UNITS){for(let d=1;d<=9;d++){const bit=1<<d;let pos=-1,cnt=0,has=false;for(const i of U){if(a[i]==d){has=true;break}if(!a[i]&&(cand(i)&bit)){cnt++;pos=i}}if(!has&&cnt==1){a[pos]=d;prog=true}}}}
  if(!prog)return false}}
function carve(lv,seed,sym){const L=LV[lv];const R=rng(seed);const sol=solveCount(new Array(81).fill(0),1,R).sol;const p=sol.slice();let clues=81;
 const tryRm=cells=>{const old=cells.map(i=>p[i]);cells.forEach(i=>p[i]=0);let ok=solveCount(p,2).n==1;if(ok&&L[3]<=2)ok=logicSolve(p,L[3]==2);if(ok){clues-=cells.length;return true}cells.forEach((i,k)=>p[i]=old[k]);return false};
 if(sym){const ord=shuffle([...Array(41).keys()],R);for(const i of ord){if(clues<=L[2])break;if(clues-L[2]<2&&i!=40)continue;tryRm(i==40?[40]:[i,80-i])}}
 const o2=shuffle([...Array(81).keys()],R);for(const i of o2){if(clues<=L[2])break;if(p[i])tryRm([i])}
 return{p,sol,clues}}
/* daraja uchun jumboq: Qiyin va Ekspertda faqat yakka usullar bilan yechilmaydiganini afzal ko‘radi */
function generate(lv,seed,sym){sym=sym!==false;let r=null,s=seed>>>0;
 for(let k=0;k<(lv>=2?4:1);k++){r=carve(lv,s,sym);if(lv<2||!logicSolve(r.p,true))break;s=(s+0x9E3779B9)>>>0}
 r.seed=seed>>>0;return r}
function conflicts(v){const bad=new Set();for(let i=0;i<81;i++){const x=v[i];if(!x)continue;for(const j of PEERS[i])if(v[j]==x){bad.add(i);break}}return bad}
function candOf(v,i){let m=1022;for(const j of PEERS[i])if(v[j])m&=~(1<<v[j]);return m}
const dailyLevel=d=>[3,0,0,1,1,2,2][pd(d).getDay()];
const fmtT=ms=>{const s=Math.max(0,Math.floor(ms/1000));const h=Math.floor(s/3600);return(h?h+':'+pad(Math.floor(s%3600/60)):Math.floor(s/60))+':'+pad(s%60)};
const toStr=a=>a.map(x=>x||0).join('');const fromStr=s=>String(s||'').split('').map(Number);

/* ---------- holat ---------- */
let st,el=null,visible=false,keyOn=false,tickT=null,runAt=0,G=null,sel=-1,chk=false,winFx=false;
const blankStats=()=>{const o={};LV.forEach(l=>o[l[0]]={pl:0,won:0,best:0,tot:0,cs:0,bs:0});return o};
function load(){let s=S.get(KEY,null);if(!s||typeof s!='object')s={};
 s.opt=Object.assign({},OPT_DEF,s.opt||{});s.stats=Object.assign(blankStats(),s.stats||{});LV.forEach(l=>s.stats[l[0]]=Object.assign({pl:0,won:0,best:0,tot:0,cs:0,bs:0},s.stats[l[0]]));
 s.daily=s.daily&&typeof s.daily=='object'?s.daily:{};s.hist=Array.isArray(s.hist)?s.hist:[];s.lv=LV[s.lv]?s.lv:1;
 s.ui=Object.assign({tab:'oyin',cm:today().slice(0,7)},s.ui||{});if(!TABS.some(t=>t[0]==s.ui.tab))s.ui.tab='oyin';
 if(s.g&&!(s.g.p&&s.g.p.length==81&&s.g.s&&s.g.s.length==81&&Array.isArray(s.g.v)&&s.g.v.length==81))s.g=null;
 if(s.g){s.g.n=Array.isArray(s.g.n)&&s.g.n.length==81?s.g.n:new Array(81).fill(0);s.g.und=Array.isArray(s.g.und)?s.g.und:[];s.g.red=Array.isArray(s.g.red)?s.g.red:[];s.g.hc=Array.isArray(s.g.hc)?s.g.hc:[]}
 return s}
function flush(){if(G&&runAt){const n=Date.now();G.t+=n-runAt;runAt=n}}
const save=()=>{flush();S.set(KEY,st)};
const elapsed=()=>G?G.t+(runAt?Date.now()-runAt:0):0;
const running=()=>!!(G&&!G.done&&!G.pz&&visible&&st.ui.tab=='oyin'&&!(typeof document!='undefined'&&document.hidden));
function syncClock(){if(running()){if(!runAt)runAt=Date.now();if(!tickT)tickT=setInterval(tick,1000)}else{if(runAt){G.t+=Date.now()-runAt;runAt=0}if(tickT){clearInterval(tickT);tickT=null}}}
function tick(){const t=$('su-tm');if(t&&G)t.textContent=fmtT(elapsed())}
const giv=i=>G&&G.p[i]!='0';
const sv=i=>+G.s[i];
const left=()=>G?G.v.reduce((a,x,i)=>a+(x==sv(i)?0:1),0):0;

/* ---------- CSS ---------- */
const CSS=`<style>
#sudoku .su-tabs{margin-bottom:16px}
#sudoku .su-wrap{display:grid;grid-template-columns:minmax(0,470px) minmax(0,1fr);gap:22px;align-items:start}
#sudoku .su-top{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;max-width:470px;margin:0 auto 8px}
#sudoku .su-top .su-tm{font:600 22px/1 'Geist Mono',ui-monospace,monospace;font-variant-numeric:tabular-nums;min-width:64px;text-align:right}
#sudoku .su-bd{position:relative;width:100%;max-width:470px;aspect-ratio:1;margin:0 auto;container-type:inline-size}
#sudoku .su-g{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));grid-template-rows:repeat(9,minmax(0,1fr));width:100%;height:100%;border:2px solid var(--ink);border-radius:10px;overflow:hidden;background:var(--card);user-select:none;-webkit-user-select:none;touch-action:manipulation}
#sudoku .su-c{background:var(--card);color:var(--ink);border:0;border-right:1px solid var(--line);border-bottom:1px solid var(--line);border-radius:0;padding:0;margin:0;min-height:0;min-width:0;width:100%;height:100%;font-weight:500;font-size:clamp(16px,5.2vw,30px);font-size:6.3cqw;line-height:1;display:grid;place-items:center;position:relative;cursor:pointer;white-space:normal;transition:background .12s}
#sudoku .su-c:hover{background:var(--soft)}
#sudoku .su-c.br{border-right:2px solid var(--ink)}#sudoku .su-c.bb{border-bottom:2px solid var(--ink)}
#sudoku .su-c.lr{border-right:0}#sudoku .su-c.lb{border-bottom:0}
#sudoku .su-c.g{font-weight:700}
#sudoku .su-c.u{color:var(--info)}
#sudoku .su-c.h{color:var(--ok)}
#sudoku .su-c.rel{background:var(--soft)}
#sudoku .su-c.same{background:color-mix(in srgb,var(--acc) 20%,var(--card))}
#sudoku .su-c.sel{background:color-mix(in srgb,var(--acc) 34%,var(--card));box-shadow:inset 0 0 0 2px var(--acc)}
#sudoku .su-c.bad{color:var(--bad);background:color-mix(in srgb,var(--bad) 14%,var(--card))}
#sudoku .su-c.bad.sel{background:color-mix(in srgb,var(--bad) 26%,var(--card))}
#sudoku .su-c:focus-visible{outline:3px solid var(--acc);outline-offset:-3px;z-index:1}
#sudoku .su-n{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);width:100%;height:100%;padding:1px}
#sudoku .su-n i{font-style:normal;font-size:clamp(8px,1.9vw,12px);font-size:2.1cqw;line-height:1;display:grid;place-items:center;color:var(--mut);font-weight:500}
#sudoku .su-n i.on{color:#fff;background:var(--acc);border-radius:3px}
#sudoku .su-ov{position:absolute;inset:0;display:grid;place-items:center;text-align:center;background:var(--card);border:2px solid var(--ink);border-radius:10px;padding:16px}
#sudoku .su-ov b{display:block;font-size:24px;margin-bottom:6px}
#sudoku .su-bd.pz .su-g{visibility:hidden}
#sudoku .su-pad{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:4px;max-width:470px;margin:10px auto 0}
#sudoku .su-pad button{background:var(--soft);color:var(--ink);padding:0;min-height:54px;font-size:24px;font-weight:600;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;line-height:1.1;border-radius:9px}
#sudoku .su-pad button:hover{background:var(--soft2)}
#sudoku .su-pad button.on{background:var(--accb,var(--acc));color:#fff}
#sudoku .su-pad button small{font-size:11px;font-weight:500;color:var(--mut)}
#sudoku .su-pad button.on small{color:#fff}
#sudoku .su-pad.nt button{color:var(--info)}
#sudoku .su-tools{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;max-width:470px;margin:8px auto 0}
#sudoku .su-tools button{background:transparent;color:var(--ink);border:1px solid var(--line);padding:4px 2px;min-height:52px;font-size:12px;font-weight:500;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;white-space:normal;line-height:1.15;position:relative}
#sudoku .su-tools button:hover{background:var(--soft)}
#sudoku .su-tools button.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}
#sudoku .su-tools svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#sudoku .su-tools .bdg{position:absolute;top:3px;right:5px;font-size:10px;background:var(--accb,var(--acc));color:#fff;border-radius:8px;padding:0 5px;line-height:15px}
#sudoku .su-lv{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
#sudoku .su-lv button{background:var(--soft);color:var(--ink);font-weight:600;display:flex;flex-direction:column;align-items:flex-start;text-align:left;white-space:normal;line-height:1.2;padding:8px 12px}
#sudoku .su-lv button small{font-weight:400;font-size:12px;color:var(--mut)}
#sudoku .su-lv button:hover{background:var(--soft2)}
#sudoku .su-lv button.on{box-shadow:inset 0 0 0 2px var(--acc)}
#sudoku .su-dots{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;max-width:340px}
#sudoku .su-dots span{text-align:center;font-size:12px;color:var(--mut)}
#sudoku .su-dots div{aspect-ratio:1;border-radius:7px;background:var(--soft);display:grid;place-items:center;font-size:12px;color:var(--mut)}
#sudoku .su-dots div.ok{background:var(--ok);color:#fff}
#sudoku .su-dots div.td{box-shadow:inset 0 0 0 2px var(--ink)}
#sudoku .su-win .su-c{animation:suWin .5s ease-out both;animation-delay:calc(var(--d)*18ms)}
@keyframes suWin{0%{background:color-mix(in srgb,var(--ok) 45%,var(--card))}100%{background:var(--card)}}
html.nomotion #sudoku .su-c,html.nomotion #sudoku .su-win .su-c{animation:none!important;transition:none!important}
#sudoku .su-tbl td,#sudoku .su-tbl th{padding:7px 6px}
@media(max-width:900px){#sudoku .su-wrap{grid-template-columns:minmax(0,1fr)}}
@media(max-width:420px){#sudoku .su-pad{gap:3px}#sudoku .su-pad button{min-height:50px;font-size:21px}#sudoku .su-tools{gap:4px}#sudoku .su-tools button{font-size:11px;min-height:50px}#sudoku .su-g{border-radius:8px}}
</style>`;
const SVG={undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',erase:'<path d="M20 20H8l-4-4L15 5l6 6-8 9"/><path d="M9 10l6 6"/>',pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',hint:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${SVG[k]}</svg>`;

/* ---------- chizish ---------- */
function render(){if(!el)return;el.innerHTML=CSS+`<div class="head"><div><h2>Sudoku</h2><p class="sub">Har bir qator, ustun va 3×3 blokda 1 dan 9 gacha raqamlar bittadan bo‘lishi kerak. Barcha jumboqlarning yechimi yagona.</p></div></div>
 <div class="seg su-tabs" role="tablist" id="su-tabs">${TABS.map(([k,l])=>`<button type="button" role="tab" data-a="tab" data-t="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}">${l}</button>`).join('')}</div><div id="su-body"></div>`;draw()}
function draw(){const B=$('su-body');if(!B)return;({oyin:drawGame,stat:drawStats,soz:drawOpts,qoida:drawRules})[st.ui.tab](B);syncClock()}
function setTab(t){st.ui.tab=t;$$('#su-tabs button',el).forEach(b=>{const on=b.dataset.t==t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});draw();save()}
function drawGame(B){const td=today();const dl=dailyLevel(td);const dDone=!!st.daily[td];
 B.innerHTML=`<div class="su-wrap"><div>
  <div class="su-top" id="su-top"></div>
  <div class="su-bd" id="su-bd"></div>
  <div class="su-pad" id="su-pad" role="group" aria-label="Raqamlar"></div>
  <div class="su-tools" id="su-tools" role="group" aria-label="Asboblar"></div>
 </div><div class="stack">
  <div class="box stack"><b>Yangi o‘yin</b><div class="su-lv" role="group" aria-label="Daraja">${LV.map((l,i)=>`<button type="button" data-a="new" data-l="${i}" class="${st.lv==i?'on':''}">${l[1]}<small>${l[2]==22?'≈ 22–26':'≈ '+l[2]} ochiq katak</small></button>`).join('')}</div>
   <div class="row between"><span class="small"><b>Kunlik sudoku</b><br><span class="muted">${fdate(pd(td))} · ${LV[dl][1]}${dDone?' · yechildi ('+fmtT(st.daily[td])+')':''}</span></span><button type="button" class="${dDone?'ghost ':''}sm" data-a="daily">${G&&G.dy==td&&!G.done?'Davom etish':dDone?'Qayta o‘ynash':'Boshlash'}</button></div></div>
  <div class="box stack" id="su-info"></div>
 </div></div>`;
 drawBoard();drawPad();drawTop();drawInfo()}
function drawTop(){const T=$('su-top');if(!T)return;if(!G){T.innerHTML='';return}
 T.innerHTML=`<span class="row tight"><span class="tag acc">${G.dy?'Kunlik · ':''}${LV[G.lv][1]}</span>${st.opt.err?`<span class="tag" title="Xatolar soni">Xato: ${G.mi||0}</span>`:''}</span><span class="row tight">${st.opt.timer?`<span class="su-tm" id="su-tm" role="timer" aria-label="O‘tgan vaqt">${fmtT(elapsed())}</span>`:''}${G.done?'':`<button type="button" class="ghost sm" data-a="pause" aria-label="${G.pz?'Davom etish':'Pauza'}">${G.pz?'Davom':'Pauza'}</button>`}</span>`}
function cellState(){const v=G.v;const s=sel>=0?v[sel]:0;const bad=st.opt.conf?conflicts(v):new Set();
 if(st.opt.err||chk)for(let i=0;i<81;i++)if(v[i]&&v[i]!=sv(i))bad.add(i);return{s,bad}}
function drawBoard(){const Bd=$('su-bd');if(!Bd)return;
 if(!G){Bd.className='su-bd';Bd.innerHTML=`<div class="su-ov"><div><b>Sudoku</b><p class="muted" style="margin:0 0 12px">Darajani tanlang va o‘yinni boshlang.</p><button type="button" data-a="new" data-l="${st.lv}">${LV[st.lv][1]} o‘yin boshlash</button></div></div>`;return}
 const {s,bad}=cellState();const hs=new Set(G.hc);
 let h='';for(let i=0;i<81;i++){const r=RC[i],c=CC[i],x=G.v[i];const cls=['su-c'];
  if(c%3==2&&c<8)cls.push('br');if(c==8)cls.push('lr');if(r%3==2&&r<8)cls.push('bb');if(r==8)cls.push('lb');
  if(giv(i))cls.push('g');else if(x)cls.push(hs.has(i)?'h':'u');
  if(i==sel)cls.push('sel');else if(sel>=0&&st.opt.hl&&s&&x==s)cls.push('same');else if(sel>=0&&st.opt.rc&&(RC[sel]==r||CC[sel]==c||BC[sel]==BC[i]))cls.push('rel');
  if(bad.has(i))cls.push('bad');
  let inner='';if(x)inner=x;else if(G.n[i]){inner='<span class="su-n" aria-hidden="true">';for(let d=1;d<=9;d++)inner+=`<i class="${st.opt.hl&&s==d&&G.n[i]&(1<<d)?'on':''}">${G.n[i]&(1<<d)?d:''}</i>`;inner+='</span>'}
  const lab=`${r+1}-qator, ${c+1}-ustun: ${x?x+(giv(i)?', berilgan':''):'bo‘sh'+(G.n[i]?', qalamcha '+[1,2,3,4,5,6,7,8,9].filter(d=>G.n[i]&(1<<d)).join(' '):'')}`;
  h+=`<button type="button" class="${cls.join(' ')}" data-a="cell" data-i="${i}" style="--d:${r+c}" aria-label="${lab}" tabindex="${i==(sel<0?0:sel)?0:-1}">${inner}</button>`}
 Bd.className='su-bd'+(G.pz?' pz':'')+(winFx?' su-win':'');
 Bd.innerHTML=`<div class="su-g" role="grid" aria-label="Sudoku taxtasi">${h}</div>`+(G.pz?`<div class="su-ov"><div><b>Pauza</b><p class="muted" style="margin:0 0 12px">Taxta yashirildi, vaqt to‘xtatildi.</p><button type="button" data-a="pause">Davom etish</button></div></div>`:'')}
function drawPad(){const P=$('su-pad'),T=$('su-tools');if(!P||!T)return;if(!G){P.innerHTML='';T.innerHTML='';return}
 const cnt=Array(10).fill(0);G.v.forEach(x=>{if(x)cnt[x]++});const s=sel>=0?G.v[sel]:0;const dis=G.done||G.pz;
 P.className='su-pad'+(G.nm?' nt':'');
 P.innerHTML=[1,2,3,4,5,6,7,8,9].map(d=>{const rem=Math.max(0,9-cnt[d]);const off=st.opt.hideDone&&rem==0;return`<button type="button" data-a="num" data-n="${d}" class="${st.opt.hl&&s==d?'on':''}" ${dis||off?'disabled':''} aria-label="${d}${st.opt.cnt?', yana '+rem+' ta':''}">${d}${st.opt.cnt?`<small>${rem}</small>`:''}</button>`}).join('');
 T.innerHTML=`<button type="button" data-a="undo" ${dis||!G.und.length?'disabled':''} aria-label="Bekor qilish (Ctrl+Z)" title="Bekor qilish (Ctrl+Z)">${svg('undo')}Bekor</button>
  <button type="button" data-a="redo" ${dis||!G.red.length?'disabled':''} aria-label="Qaytarish (Ctrl+Y)" title="Qaytarish (Ctrl+Y)">${svg('redo')}Qaytar</button>
  <button type="button" data-a="erase" ${dis?'disabled':''} aria-label="O‘chirish (Backspace)" title="O‘chirish (Backspace)">${svg('erase')}O‘chir</button>
  <button type="button" data-a="notes" class="${G.nm?'on':''}" ${dis?'disabled':''} aria-pressed="${!!G.nm}" aria-label="Qalamcha rejimi (N)" title="Qalamcha rejimi (N)">${svg('pen')}Qalam${G.nm?'cha':''}</button>
  <button type="button" data-a="hint" ${dis?'disabled':''} aria-label="Yordam: bitta katakni ochish (H)" title="Yordam: bitta katakni ochish (H)">${svg('hint')}Yordam${G.hi?`<span class="bdg">${G.hi}</span>`:''}</button>`}
function drawInfo(){const I=$('su-info');if(!I)return;if(!G){I.innerHTML=`<b>Qanday o‘ynaladi</b><p class="small muted" style="margin:0">Katakni tanlang va pastdagi raqamni bosing. Qalamcha rejimida taxminiy raqamlarni kichik qilib yozib qo‘yish mumkin. Klaviatura: <kbd>1</kbd>–<kbd>9</kbd>, strelkalar, <kbd>N</kbd>, <kbd>Ctrl</kbd>+<kbd>Z</kbd>.</p>`;return}
 const k=LV[G.lv][0];const S2=st.stats[k];const empt=G.v.filter(x=>!x).length;
 if(G.done){I.innerHTML=`<b class="ok" style="font-size:20px">Tabriklaymiz! Jumboq yechildi</b><div class="grid"><div class="stat hi"><small>Vaqt</small><b>${fmtT(G.t)}</b></div><div class="stat"><small>Yordamlar</small><b>${G.hi||0}</b></div></div>
  <p class="small muted" style="margin:0">${LV[G.lv][1]} darajadagi eng yaxshi vaqt: <b>${S2.best?fmtT(S2.best):'—'}</b>${G.rec?' — <b class="ok">yangi rekord!</b>':''} · seriya: ${S2.cs}</p>
  <div class="row"><button type="button" data-a="new" data-l="${G.lv}">Yana ${LV[G.lv][1].toLowerCase()}</button><button type="button" class="ghost sm" data-a="share">Natijani nusxalash</button></div>`;return}
 I.innerHTML=`<div class="row between"><b>Joriy o‘yin</b><span class="muted small">${G.dy?'kunlik · ':''}${G.cl} ta ochiq katak</span></div>
  <div class="grid" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="stat"><small>Bo‘sh</small><b>${empt}</b></div><div class="stat"><small>Yordam</small><b>${G.hi||0}</b></div><div class="stat"><small>Yurishlar</small><b>${G.mv||0}</b></div></div>
  <div class="track" role="progressbar" aria-label="To‘ldirilgan" aria-valuemin="0" aria-valuemax="81" aria-valuenow="${81-empt}"><i style="width:${(81-empt)/81*100}%"></i></div>
  <div class="row tight"><button type="button" class="ghost sm" data-a="check">Tekshirish</button><button type="button" class="ghost sm" data-a="fill">Nomzodlarni yozish</button><button type="button" class="ghost sm" data-a="clrn">Qalamchalarni tozalash</button><button type="button" class="ghost sm" data-a="restart">Qayta boshlash</button><button type="button" class="ghost sm" data-a="ctext">Matn qilib nusxalash</button></div>
  <p class="tiny muted" style="margin:0">${LVD[G.lv]}</p>`}
function refresh(){drawBoard();drawPad();drawTop();drawInfo()}

/* ---------- harakatlar ---------- */
function applyAct(a,back){a.c.forEach(([i,ov,on,nv,nn])=>{G.v[i]=back?ov:nv;G.n[i]=back?on:nn})}
function commit(ch){ch=ch.filter(x=>x[1]!=x[3]||x[2]!=x[4]);if(!ch.length)return false;const a={c:ch};applyAct(a,false);G.und.push(a);if(G.und.length>400)G.und.shift();G.red=[];G.mv=(G.mv||0)+1;chk=false;return true}
function place(i,d){if(!G||G.done||G.pz||i<0||giv(i))return;
 if(G.nm){if(G.v[i])return;const nn=G.n[i]^(1<<d);commit([[i,0,G.n[i],0,nn]]);after();return}
 const nv=G.v[i]==d?0:d;const ch=[[i,G.v[i],G.n[i],nv,0]];
 if(nv&&st.opt.auto)PEERS[i].forEach(j=>{if(!G.v[j]&&G.n[j]&(1<<nv))ch.push([j,0,G.n[j],0,G.n[j]&~(1<<nv)])});
 if(commit(ch)){if(nv&&nv!=sv(i)&&st.opt.err)G.mi=(G.mi||0)+1;after()}}
function erase(i){if(!G||G.done||G.pz||i<0||giv(i))return;if(commit([[i,G.v[i],G.n[i],0,0]]))after()}
function hint(){if(!G||G.done||G.pz)return;let i=sel>=0&&!giv(sel)&&G.v[sel]!=sv(sel)?sel:-1;
 if(i<0){const L=[];for(let k=0;k<81;k++)if(G.v[k]!=sv(k))L.push(k);if(!L.length)return;let best=L[0],bc=10;L.forEach(k=>{const c=BITS[candOf(G.v.map((x,j)=>j==k?0:x),k)];if(c<bc){bc=c;best=k}});i=best}
 const d=sv(i);const ch=[[i,G.v[i],G.n[i],d,0]];if(st.opt.auto)PEERS[i].forEach(j=>{if(!G.v[j]&&G.n[j]&(1<<d))ch.push([j,0,G.n[j],0,G.n[j]&~(1<<d)])});
 commit(ch);G.hi=(G.hi||0)+1;if(!G.hc.includes(i))G.hc.push(i);sel=i;toast(`Yordam: ${RC[i]+1}-qator, ${CC[i]+1}-ustunga ${d} qo‘yildi`);after()}
function undo(){if(!G||G.done||G.pz||!G.und.length)return;const a=G.und.pop();applyAct(a,true);G.red.push(a);G.mv=(G.mv||0)+1;after()}
function redo(){if(!G||G.done||G.pz||!G.red.length)return;const a=G.red.pop();applyAct(a,false);G.und.push(a);G.mv=(G.mv||0)+1;after()}
function fillCands(){if(!G||G.done||G.pz)return;const ch=[];for(let i=0;i<81;i++)if(!G.v[i]){const m=candOf(G.v,i);if(m!=G.n[i])ch.push([i,0,G.n[i],0,m])}if(commit(ch)){after();toast('Barcha bo‘sh kataklarga nomzodlar yozildi')}else toast('Nomzodlar allaqachon yozilgan')}
function clearNotes(){if(!G||G.done||G.pz)return;const ch=[];for(let i=0;i<81;i++)if(G.n[i])ch.push([i,G.v[i],G.n[i],G.v[i],0]);if(commit(ch)){after();toast('Qalamchalar tozalandi',{undo:()=>{undo()}})}}
function after(){if(G.v.every((x,i)=>x==sv(i)))return win();save();refresh()}
function win(){flush();runAt=0;G.done=true;G.pz=false;const k=LV[G.lv][0];const s=st.stats[k];s.won++;s.tot+=G.t;s.cs++;s.bs=Math.max(s.bs,s.cs);G.rec=!s.best||G.t<s.best;if(G.rec)s.best=G.t;
 if(G.dy&&!st.daily[G.dy])st.daily[G.dy]=G.t;
 st.hist.push({d:today(),lv:G.lv,t:G.t,w:1,h:G.hi||0,m:G.mi||0,dy:G.dy?1:0});if(st.hist.length>200)st.hist=st.hist.slice(-200);
 sel=-1;winFx=true;S.set(KEY,st);syncClock();refresh();winFx=false;toast(`Jumboq yechildi: ${fmtT(G.t)}${G.rec?' — yangi rekord!':''}`)}
function abandon(){if(!G||G.done)return;flush();const k=LV[G.lv][0];st.stats[k].cs=0;st.hist.push({d:today(),lv:G.lv,t:G.t,w:0,h:G.hi||0,m:G.mi||0,dy:G.dy?1:0});if(st.hist.length>200)st.hist=st.hist.slice(-200)}
async function newGame(lv,daily){if(G&&!G.done&&(G.mv||0)>0){if(!await confirmBox('Joriy o‘yin tugallanmagan. Yangi o‘yin boshlansa, u yutqazilgan deb hisoblanadi va seriya uziladi.','Yangi o‘yin'))return}
 if(G&&!G.done&&(G.mv||0)>0)abandon();else if(G&&!G.done)st.stats[LV[G.lv][0]].pl=Math.max(0,st.stats[LV[G.lv][0]].pl-1);
 const td=today();const seed=daily?hashStr('sudoku-kunlik-'+td):((Date.now()^Math.floor(Math.random()*4294967296))>>>0);if(daily)lv=dailyLevel(td);
 const r=generate(lv,seed,daily?true:st.opt.sym);runAt=0;
 G={p:toStr(r.p),s:toStr(r.sol),v:r.p.slice(),n:new Array(81).fill(0),lv,t:0,mi:0,hi:0,mv:0,und:[],red:[],hc:[],dy:daily?td:'',done:false,pz:false,nm:false,cl:r.clues,at:Date.now()};
 st.g=G;if(!daily)st.lv=lv;st.stats[LV[lv][0]].pl++;sel=-1;chk=false;st.ui.tab='oyin';save();render();
 const f=el&&el.querySelector('.su-c');if(f&&f.focus)try{f.focus()}catch(e){}}
function moveSel(dr,dc){if(sel<0){sel=40;return}let r=(RC[sel]+dr+9)%9,c=(CC[sel]+dc+9)%9;sel=r*9+c}
function focusSel(){const b=el&&el.querySelector(`.su-c[data-i="${sel}"]`);if(b&&b.focus)try{b.focus({preventScroll:true})}catch(e){}}

/* ---------- statistika ---------- */
function drawStats(B){const td=today();const cm=st.ui.cm;const f=pd(cm+'-01');const mo=f.getMonth(),yy=f.getFullYear();const nd=new Date(yy,mo+1,0).getDate();const lead=(f.getDay()+6)%7;
 let cal=['Du','Se','Ch','Pa','Ju','Sh','Ya'].map(x=>`<span>${x}</span>`).join('');for(let i=0;i<lead;i++)cal+='<span></span>';let md=0;
 for(let d=1;d<=nd;d++){const k=ds(new Date(yy,mo,d));const ok=!!st.daily[k];if(ok)md++;cal+=`<div class="${ok?'ok':''}${k==td?' td':''}" title="${fdate(pd(k))}${ok?': '+fmtT(st.daily[k]):''}" role="img" aria-label="${fdate(pd(k))}${ok?': yechilgan, '+fmtT(st.daily[k]):': yechilmagan'}">${d}</div>`}
 let dStreak=0;{let d=pd(td);if(!st.daily[td])d=addD(d,-1);while(st.daily[ds(d)]){dStreak++;d=addD(d,-1)}}
 const tot=LV.reduce((a,l)=>{const s=st.stats[l[0]];a.pl+=s.pl;a.won+=s.won;a.tm+=s.tot;return a},{pl:0,won:0,tm:0});
 const H=st.hist.slice(-15).reverse();
 B.innerHTML=`<div class="grid" style="margin-bottom:14px"><div class="stat hi"><small>Jami yutuqlar</small><b>${tot.won}</b><small>${tot.pl} ta o‘yindan</small></div><div class="stat"><small>Yutuq ulushi</small><b>${tot.pl?Math.round(tot.won/tot.pl*100):0}%</b></div><div class="stat"><small>Jami vaqt</small><b>${fmtT(tot.tm)}</b><small>yechilgan o‘yinlarda</small></div><div class="stat"><small>Kunlik seriya</small><b>${dStreak} kun</b><small>${Object.keys(st.daily).length} ta kunlik yechilgan</small></div></div>
 <div class="scroll"><table class="su-tbl"><tr><th>Daraja</th><th class="n">O‘ynalgan</th><th class="n">Yutilgan</th><th class="n">%</th><th class="n">Eng yaxshi</th><th class="n">O‘rtacha</th><th class="n">Seriya</th><th class="n">Eng uzun</th></tr>
 ${LV.map(([k,l])=>{const s=st.stats[k];return`<tr><td><b>${l}</b></td><td class="n">${s.pl}</td><td class="n">${s.won}</td><td class="n">${s.pl?Math.round(s.won/s.pl*100):0}</td><td class="n">${s.best?fmtT(s.best):'—'}</td><td class="n">${s.won?fmtT(s.tot/s.won):'—'}</td><td class="n">${s.cs}</td><td class="n">${s.bs}</td></tr>`}).join('')}</table></div>
 <h3>Eng yaxshi vaqtlar</h3><div class="bars">${(()=>{const mx=Math.max(1,...LV.map(l=>st.stats[l[0]].best||0));return LV.map(([k,l])=>{const b=st.stats[k].best;return`<div class="bar"><span>${l}</span><div><i style="width:${b?b/mx*100:0}%"></i></div><span class="mono">${b?fmtT(b):'—'}</span></div>`}).join('')})()}</div>
 <div class="split" style="margin-top:8px"><div><h3>Kunlik sudoku</h3><div class="row between" style="max-width:340px;margin-bottom:8px"><button type="button" class="ghost sm" data-a="cm" data-n="-1" aria-label="Oldingi oy">‹</button><b>${cap(OYLAR[mo])} ${yy}</b><button type="button" class="ghost sm" data-a="cm" data-n="1" aria-label="Keyingi oy">›</button></div><div class="su-dots">${cal}</div><p class="small muted">${md} kun yechildi. Kunlik daraja: Du–Se — Oson, Ch–Pa — O‘rta, Ju–Sh — Qiyin, Ya — Ekspert.</p></div>
 <div><h3>So‘nggi o‘yinlar</h3>${H.length?`<ul class="list">${H.map(h=>`<li><span class="dotc" style="background:${h.w?'var(--ok)':'var(--mut)'}"></span><span class="grow">${LV[h.lv]?LV[h.lv][1]:''}${h.dy?' · kunlik':''} <span class="muted small">· ${fshort(pd(h.d))}${h.h?' · '+h.h+' yordam':''}</span></span><span class="mono small">${h.w?fmtT(h.t):'tashlab ketilgan'}</span></li>`).join('')}</ul>`:'<p class="muted">Hali o‘yinlar yo‘q.</p>'}</div></div>
 <div class="row" style="margin-top:16px"><button type="button" class="ghost sm" data-a="scopy">Statistikani nusxalash</button><button type="button" class="danger sm" data-a="sreset">Statistikani tozalash</button></div>`}
function drawOpts(B){B.innerHTML=`<div class="box">${OPTS.map(([k,t,d])=>`<div class="srow"><div><b>${t}</b><span class="muted small">${d}</span></div><label class="ck"><input type="checkbox" data-o="${k}" ${st.opt[k]?'checked':''} aria-label="${t}">${st.opt[k]?'Yoqilgan':'O‘chirilgan'}</label></div>`).join('')}</div>
 <p class="muted small">Animatsiyalarni umumiy “Sozlamalar” bo‘limida o‘chirish mumkin — unda g‘alaba effekti ham ko‘rsatilmaydi.</p>`}
function drawRules(B){const K=[['1 – 9','Raqam qo‘yish (qalamcha rejimida — belgilash)'],['← ↑ → ↓','Katakni tanlash'],['Backspace / Delete / 0','Katakni tozalash'],['N','Qalamcha rejimini yoqish / o‘chirish'],['H','Yordam — bitta katakni ochish'],['P','Pauza / davom etish'],['Ctrl + Z','Bekor qilish'],['Ctrl + Y  yoki  Ctrl + Shift + Z','Qaytarish']];
 B.innerHTML=`<div class="split"><div><h3 style="margin-top:0">Qoidalar</h3><ol style="padding-left:20px;margin:0" class="stack"><li>Taxta 9×9 katakdan iborat va 3×3 o‘lchamdagi 9 ta blokka bo‘lingan.</li><li>Har bir qator, har bir ustun va har bir blokda 1 dan 9 gacha bo‘lgan raqamlar faqat bir martadan uchrashi kerak.</li><li>Boshida berilgan (qalin) raqamlarni o‘zgartirib bo‘lmaydi.</li><li>Har bir jumboqning faqat bitta to‘g‘ri yechimi bor — uni taxmin qilmasdan, mantiq bilan topish mumkin.</li></ol>
 <h3>Foydali usullar</h3><ul style="padding-left:20px;margin:0" class="stack"><li><b>Yakka nomzod:</b> katakka faqat bitta raqam sig‘sa, o‘sha raqam yoziladi.</li><li><b>Yashirin yakka:</b> qator, ustun yoki blokda biror raqam faqat bitta katakka sig‘sa, u o‘sha yerda.</li><li><b>Qalamcha:</b> taxminiy raqamlarni kichik qilib yozing; “Nomzodlarni yozish” tugmasi hammasini bir bosishda to‘ldiradi.</li></ul>
 <h3>Darajalar</h3><ul class="list">${LV.map((l,i)=>`<li><b style="min-width:80px">${l[1]}</b><span class="small muted">${LVD[i]}</span></li>`).join('')}</ul></div>
 <div><h3 style="margin-top:0">Klaviatura</h3><table class="keys">${K.map(([k,t])=>`<tr><td>${k.split('  ').map(x=>x=='yoki'?'<span class="muted small">yoki</span>':x.split(' / ').map(y=>y.split(' + ').map(z=>`<kbd>${esc(z)}</kbd>`).join(' + ')).join(' / ')).join(' ')}</td><td>${esc(t)}</td></tr>`).join('')}</table>
 <p class="small muted">Tugmalar faqat Sudoku ochiq turganda va matn maydonida yozmayotganingizda ishlaydi. Boshqa ilovaga o‘tsangiz yoki brauzer oynasini yashirsangiz, taymer avtomatik to‘xtaydi, o‘yin esa saqlanib qoladi.</p></div></div>`}

/* ---------- hodisalar ---------- */
async function onClick(e){const b=e.target.closest&&e.target.closest('[data-a]');if(!b||!el.contains(b))return;const a=b.dataset.a,d=b.dataset;
 if(a=='tab'){setTab(d.t);return}
 if(a=='new'){await newGame(+d.l||0,false);return}
 if(a=='daily'){const td=today();if(G&&G.dy==td&&!G.done){st.ui.tab='oyin';render();return}if(st.daily[td]&&!await confirmBox('Bugungi kunlik sudoku allaqachon yechilgan. Yana o‘ynaysizmi? Natija kunlik statistikaga qayta yozilmaydi.','O‘ynash'))return;await newGame(0,true);return}
 if(a=='cell'){if(!G||G.pz)return;sel=+d.i;drawBoard();drawPad();focusSel();return}
 if(a=='num'){if(sel<0){toast('Avval katakni tanlang');return}place(sel,+d.n);focusSel();return}
 if(a=='erase'){erase(sel);return}
 if(a=='notes'){if(!G)return;G.nm=!G.nm;save();drawPad();return}
 if(a=='hint'){hint();return}
 if(a=='undo'){undo();return}
 if(a=='redo'){redo();return}
 if(a=='pause'){if(!G||G.done)return;flush();G.pz=!G.pz;save();syncClock();refresh();return}
 if(a=='check'){if(!G)return;chk=true;const w=G.v.reduce((n,x,i)=>n+(x&&x!=sv(i)?1:0),0);drawBoard();toast(w?`${w} ta katakda xato bor — ular qizil bilan belgilandi`:'Hozircha hammasi to‘g‘ri');return}
 if(a=='fill'){fillCands();return}
 if(a=='clrn'){clearNotes();return}
 if(a=='restart'){if(!G||G.done)return;if(!await confirmBox('Barcha kiritilgan raqamlar va qalamchalar o‘chiriladi. Vaqt davom etadi.','Qayta boshlash',true))return;G.v=fromStr(G.p);G.n=new Array(81).fill(0);G.und=[];G.red=[];G.hc=[];sel=-1;save();refresh();return}
 if(a=='ctext'){if(!G)return;const rows=[];for(let r=0;r<9;r++){let s='';for(let c=0;c<9;c++){s+=(G.p[r*9+c]=='0'?'.':G.p[r*9+c])+(c%3==2&&c<8?' | ':' ')}rows.push(s.trim());if(r%3==2&&r<8)rows.push('------+-------+------')}copy(`Sudoku · ${LV[G.lv][1]}\n`+rows.join('\n')+`\n\nQator ko‘rinishida: ${G.p.replace(/0/g,'.')}`,b);return}
 if(a=='share'){if(!G)return;copy(`Sudoku${G.dy?' (kunlik, '+fdate(pd(G.dy))+')':''} · ${LV[G.lv][1]} · ${fmtT(G.t)}${G.hi?' · '+G.hi+' yordam bilan':' · yordamsiz'}`,b);return}
 if(a=='cm'){const x=pd(st.ui.cm+'-01');x.setMonth(x.getMonth()+ +d.n);st.ui.cm=ds(x).slice(0,7);save();draw();return}
 if(a=='scopy'){copy('Sudoku statistikasi\n'+LV.map(([k,l])=>{const s=st.stats[k];return`${l}: ${s.won}/${s.pl} yutuq, eng yaxshi ${s.best?fmtT(s.best):'—'}, o‘rtacha ${s.won?fmtT(s.tot/s.won):'—'}, eng uzun seriya ${s.bs}`}).join('\n')+`\nKunlik yechilgan: ${Object.keys(st.daily).length}`,b);return}
 if(a=='sreset'){if(!await confirmBox('Barcha darajalar statistikasi, tarix va kunlik natijalar o‘chirilsinmi?','Tozalash',true))return;const old={s:st.stats,h:st.hist,d:st.daily};st.stats=blankStats();st.hist=[];st.daily={};save();draw();toast('Statistika tozalandi',{undo:()=>{st.stats=old.s;st.hist=old.h;st.daily=old.d;save();draw()}});return}}
function onChange(e){const t=e.target;if(t.dataset&&t.dataset.o){st.opt[t.dataset.o]=!!t.checked;save();drawOpts($('su-body'))}}
function onKey(e){if(!visible||!el||el.hidden||st.ui.tab!='oyin'||!G)return;if(document.querySelector('.modal,.pal'))return;
 const tg=e.target&&e.target.tagName||'';if(/INPUT|TEXTAREA|SELECT/.test(tg)||(e.target&&e.target.isContentEditable))return;
 const k=e.key,lk=(k||'').toLowerCase();
 if(e.ctrlKey||e.metaKey){if(lk=='z'&&!e.shiftKey){e.preventDefault();undo()}else if(lk=='y'||(lk=='z'&&e.shiftKey)){e.preventDefault();redo()}return}
 if(e.altKey)return;
 if(lk=='p'){e.preventDefault();if(!G.done){flush();G.pz=!G.pz;save();syncClock();refresh()}return}
 if(G.done||G.pz)return;
 const mv={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[k];
 if(mv){e.preventDefault();moveSel(mv[0],mv[1]);drawBoard();drawPad();focusSel();return}
 if(/^[1-9]$/.test(k)){e.preventDefault();if(sel<0){sel=40;drawBoard()}place(sel,+k);focusSel();return}
 if(k=='Backspace'||k=='Delete'||k=='0'){e.preventDefault();erase(sel);focusSel();return}
 if(lk=='n'){e.preventDefault();G.nm=!G.nm;save();drawPad();return}
 if(lk=='h'){e.preventDefault();hint();focusSel()}}
function onVis(){if(!G)return;syncClock();if(document.hidden&&G&&!G.done)S.set(KEY,st)}

FI.app('sudoku',{
 init(sec){el=sec;st=load();G=st.g;render();el.addEventListener('click',onClick);el.addEventListener('change',onChange);
  el.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('#su-tabs')&&(e.key=='ArrowRight'||e.key=='ArrowLeft')){const ks=TABS.map(x=>x[0]);const i=(ks.indexOf(st.ui.tab)+(e.key=='ArrowRight'?1:ks.length-1))%ks.length;setTab(ks[i]);const bs=$$('#su-tabs button',el);bs[i]&&bs[i].focus()}});
  document.addEventListener('visibilitychange',onVis)},
 onShow(){visible=true;if(!el)return;if(!keyOn){document.addEventListener('keydown',onKey);keyOn=true}if(!G){st=load();G=st.g}render()},
 onHide(){visible=false;if(keyOn){document.removeEventListener('keydown',onKey);keyOn=false}syncClock();if(st)S.set(KEY,st)},
 summary(){const s=st||load();const g=s.g;if(g&&!g.done){const v=Array.isArray(g.v)?g.v:[];const e=v.filter(x=>!x).length;return{value:fmtT(g===G?elapsed():g.t),label:`davom etayotgan o‘yin · ${LV[g.lv]?LV[g.lv][1]:''} · ${e} ta bo‘sh katak`}}
  const w=LV.reduce((a,l)=>a+(s.stats[l[0]]?s.stats[l[0]].won:0),0);return{value:w+' ta yutuq',label:s.daily[today()]?'bugungi kunlik sudoku yechilgan':'bugungi kunlik sudoku sizni kutmoqda'}},
 _t:{solveCount,logicSolve,generate,carve,conflicts,candOf,rng,hashStr,dailyLevel,fmtT,LV,PEERS,UNITS}
});
})();
