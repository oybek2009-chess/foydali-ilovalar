/* ====== Baholar va o‘rtacha ball — maktab (chorak, yillik), universitet (kredit, GPA), kalkulyator ====== */
(function(){'use strict';
const {S,$,$$,esc,ds,today,pd,addD,num,pnum,uid,OYLAR,fshort,fdate,debounce,toast,modal,confirmBox,promptBox,copy,PAL}=FI;
const KEY='baho';
const TABS=[['mak','Maktab'],['uni','Universitet'],['reja','Maqsad'],['calc','Kalkulyator'],['stat','Statistika'],['soz','Sozlamalar']];
const GT=[['j','Joriy'],['n','Nazorat ishi'],['ch','Chorak nazorati']];
const gtN=t=>(GT.find(x=>x[0]==t)||GT[0])[1];
const CT=[['100','100 ball'],['L','Harf (A, B…)'],['5','5 ballik']];
const GCOL={5:'var(--ok)',4:'var(--info)',3:'var(--warn)',2:'var(--bad)'};
const SC_DEF=[{min:86,five:5,L:'A',gp:4},{min:71,five:4,L:'B',gp:3},{min:55,five:3,L:'C',gp:2},{min:0,five:2,L:'F',gp:0}];
const SC_DET=[{min:90,five:5,L:'A',gp:4},{min:85,five:5,L:'A-',gp:3.67},{min:80,five:4,L:'B+',gp:3.33},{min:75,five:4,L:'B',gp:3},{min:70,five:4,L:'B-',gp:2.67},{min:65,five:3,L:'C+',gp:2.33},{min:60,five:3,L:'C',gp:2},{min:55,five:3,L:'C-',gp:1.67},{min:50,five:2,L:'D',gp:1},{min:0,five:2,L:'F',gp:0}];
const SC_US=[{min:93,five:5,L:'A',gp:4},{min:90,five:5,L:'A-',gp:3.7},{min:87,five:4,L:'B+',gp:3.3},{min:83,five:4,L:'B',gp:3},{min:80,five:4,L:'B-',gp:2.7},{min:77,five:3,L:'C+',gp:2.3},{min:73,five:3,L:'C',gp:2},{min:70,five:3,L:'C-',gp:1.7},{min:67,five:2,L:'D+',gp:1.3},{min:60,five:2,L:'D',gp:1},{min:0,five:2,L:'F',gp:0}];
const PRESETS=[['def','O‘zbekiston (86/71/55)',SC_DEF],['det','Kredit-modul, batafsil',SC_DET],['us','Xalqaro (A–F, 93/90/87…)',SC_US]];

/* ---------- sof funksiyalar ---------- */
function wavg(rows){let s=0,w=0;rows.forEach(r=>{const v=+r.v,k=+r.w;if(isFinite(v)&&isFinite(k)&&k>0){s+=v*k;w+=k}});return w?s/w:NaN}
const gw=(g,W)=>{const k=+(W||{})[g.t];return isFinite(k)&&k>0?k:1};
function avgGrades(gs,W){return wavg(gs.map(g=>({v:g.v,w:gw(g,W)})))}
function roundGrade(a,thr){if(!isFinite(a))return NaN;thr=thr==null?.5:+thr;const f=Math.floor(a+1e-9);return Math.min(5,a-f>=thr-1e-9?f+1:f)}
/* kerakli baholar soni: maqsad o‘rtachaga (masalan, 4,5) yetish uchun g bahodan (vazni wt) nechta kerak */
function needed(gs,W,target,g,wt){g=g==null?5:g;wt=wt||1;let S_=0,Wt=0;gs.forEach(x=>{const k=gw(x,W);S_+=x.v*k;Wt+=k});
 if(Wt&&S_/Wt>=target-1e-9)return 0;if(g<=target+1e-9)return Infinity;if(!Wt)return 1;return Math.max(1,Math.ceil((target*Wt-S_)/((g-target)*wt)-1e-9))}
function chorakOf(d){const m=+String(d).slice(5,7);return m>=9&&m<=10?1:m>=11?2:m<=3?3:4}
function schoolYear(td){const y=+td.slice(0,4),m=+td.slice(5,7);return m>=8?y:y-1}
function subQ(sub,q){return(sub.g||[]).filter(g=>(g.q||chorakOf(g.d))==q)}
function subStats(sub,W,thr){const r={q:{},yr:NaN,yrAvg:NaN};const qs=[];for(let q=1;q<=4;q++){const gs=subQ(sub,q);const a=avgGrades(gs,W);r.q[q]={n:gs.length,avg:a,g:roundGrade(a,thr)};if(gs.length)qs.push(r.q[q].g)}
 if(qs.length){r.yrAvg=qs.reduce((a,b)=>a+b,0)/qs.length;r.yr=roundGrade(r.yrAvg,thr)}const all=avgGrades(sub.g||[],W);r.all=all;return r}
function dist(gs){const d={2:0,3:0,4:0,5:0};gs.forEach(g=>{if(d[g.v]!=null)d[g.v]++});return d}
function sortSc(sc){return(sc||[]).slice().filter(r=>isFinite(+r.min)).sort((a,b)=>b.min-a.min)}
function resolve(c,sc){const S_=sortSc(sc);const s=String(c.s==null?'':c.s).trim();if(!s)return null;
 if(c.gt=='L'){const r=S_.find(x=>String(x.L).toUpperCase()==s.toUpperCase());return r?{gp:+r.gp,five:+r.five,L:r.L,score:null}:null}
 if(c.gt=='5'){const v=Math.round(pnum(s));const r=S_.find(x=>+x.five==v);return r?{gp:+r.gp,five:v,L:r.L,score:null}:null}
 const v=pnum(s);if(!isFinite(v)||v<0||v>100)return null;const r=S_.find(x=>v>=+x.min-1e-9);return r?{gp:+r.gp,five:+r.five,L:r.L,score:v}:null}
function gpaOf(courses,sc){let gp=0,cr=0,sc100=0,cr100=0,f5=0,crAll=0,n=0;courses.forEach(c=>{const k=+c.cr;const r=resolve(c,sc);if(!r||!(k>0))return;n++;gp+=r.gp*k;cr+=k;f5+=r.five*k;crAll+=k;if(r.score!=null){sc100+=r.score*k;cr100+=k}});
 return{gpa:cr?gp/cr:NaN,cr,qp:gp,avg100:cr100?sc100/cr100:NaN,avg5:crAll?f5/crAll:NaN,n}}
function cumGPA(sems,sc){return gpaOf([].concat(...sems.map(s=>s.c||[])),sc)}
function targetNeed(cur,cr,target,rem){if(!(rem>0))return NaN;return(target*(cr+rem)-(isFinite(cur)?cur:0)*cr)/rem}
function creditsAtMax(cur,cr,target,max){max=max||4;if(!isFinite(cur)||cur>=target)return 0;if(target>=max)return Infinity;return Math.ceil(cr*(target-cur)/(max-target)-1e-9)}
const maxGP=sc=>Math.max(0,...sortSc(sc).map(r=>+r.gp||0));

/* ---------- namuna ---------- */
function seed(){const td=today();const y=schoolYear(td);const curQ=chorakOf(td);
 const subs=[['Matematika','#1d6fb8',[5,4,5,5,4,5,3,5]],['Ona tili va adabiyot','#c62828',[4,4,5,4,3,4,5,4]],['Ingliz tili','#1f8a4c',[5,5,4,5,5,5,4,5]],['Fizika','#8e44ad',[4,3,4,5,4,4,3,4]],['Tarix','#b7791f',[5,4,5,4,5,5,5,4]],['Informatika','#0f8a8a',[5,5,5,4,5,5,5,5]]];
 const G=[];const mk=(n,col,vals)=>{const g=[];const qs=[];for(let q=1;q<=Math.min(4,curQ);q++)qs.push(q);
  qs.forEach(q=>{const base=q==1?new Date(y,8,6):q==2?new Date(y,10,12):q==3?new Date(y+1,0,12):new Date(y+1,3,3);vals.forEach((v,k)=>{const d=addD(base,k*5+(n.length%3));if(ds(d)>td)return;const t=k==3?'n':k==7?'ch':'j';g.push({id:uid(),v:q==1?v:vals[(k+q)%vals.length],d:ds(d),t,q})})});return{id:uid(),n,col,g}};
 subs.forEach(s=>G.push(mk(...s)));
 const C=(n,cr,s,gt)=>({id:uid(),n,cr,s:String(s),gt:gt||'100'});
 const sems=[{id:uid(),n:'1-semestr',c:[C('Oliy matematika',6,88),C('Dasturlash asoslari',6,92),C('Fizika',4,74),C('Ingliz tili',4,'A','L'),C('O‘zbekiston tarixi',2,5,'5')]},
  {id:uid(),n:'2-semestr',c:[C('Chiziqli algebra',5,79),C('Ma’lumotlar tuzilmasi',6,90),C('Diskret matematika',4,68),C('Ingliz tili',4,'B','L'),C('Falsafa',3,4,'5')]},
  {id:uid(),n:'3-semestr',c:[C('Algoritmlar',6,86),C('Ehtimollar nazariyasi',5,81),C('Ma’lumotlar bazasi',5,94),C('Iqtisodiyot asoslari',3,72)]}];
 return{sch:{subs:G,w:{j:1,n:2,ch:3},thr:.5},uni:{sems,sc:SC_DEF.map(r=>Object.assign({},r)),tg:3.5,rem:60,wf:[]},calc:{rows:[{v:'86',w:'6'},{v:'74',w:'4'},{v:'91',w:'5'},{v:'',w:''}],m:'k'},ui:{tab:'mak',sub:'',q:curQ,rs:'',rt:5,rw:'j',ts:''}}}
function load(){let s=S.get(KEY,null);if(!s||typeof s!='object'||!s.sch||!s.uni)s=seed();
 s.sch.subs=Array.isArray(s.sch.subs)?s.sch.subs:[];s.sch.subs.forEach(x=>{x.g=Array.isArray(x.g)?x.g:[]});s.sch.w=Object.assign({j:1,n:2,ch:3},s.sch.w||{});if(s.sch.thr==null)s.sch.thr=.5;
 s.uni.sems=Array.isArray(s.uni.sems)?s.uni.sems:[];s.uni.sems.forEach(x=>{x.c=Array.isArray(x.c)?x.c:[]});if(!Array.isArray(s.uni.sc)||!s.uni.sc.length)s.uni.sc=SC_DEF.map(r=>Object.assign({},r));s.uni.wf=Array.isArray(s.uni.wf)?s.uni.wf:[];if(s.uni.tg==null)s.uni.tg=3.5;if(s.uni.rem==null)s.uni.rem=60;
 s.calc=s.calc&&Array.isArray(s.calc.rows)?s.calc:{rows:[{v:'',w:''},{v:'',w:''}],m:'k'};
 s.ui=Object.assign({tab:'mak',sub:'',q:chorakOf(today()),rs:'',rt:5,rw:'j',ts:''},s.ui||{});if(!TABS.some(t=>t[0]==s.ui.tab))s.ui.tab='mak';return s}
let st,el=null;
const save=()=>S.set(KEY,st);const saveD=debounce(save,400);
const W=()=>st.sch.w;const THR=()=>st.sch.thr;
const f2=v=>isFinite(v)?num(v,2):'—';const f1=v=>isFinite(v)?num(v,1):'—';
const subOf=id=>st.sch.subs.find(s=>s.id==id);
const gChip=(v,extra)=>`<span class="bh-g g${v}"${extra||''}>${v}</span>`;

/* ---------- CSS ---------- */
const CSS=`<style>
#baho .bh-tabs{margin-bottom:16px}
#baho .bh-g{display:inline-grid;place-items:center;min-width:28px;height:28px;border-radius:8px;font-weight:700;font-size:15px;color:#fff;padding:0 6px;font-variant-numeric:tabular-nums}
#baho .bh-g.g5{background:var(--ok)}#baho .bh-g.g4{background:var(--info)}#baho .bh-g.g3{background:var(--warn)}#baho .bh-g.g2{background:var(--bad)}
#baho .bh-g.n{outline:2px solid var(--ink);outline-offset:1px}#baho .bh-g.ch{outline:2px dashed var(--ink);outline-offset:1px}
#baho .bh-subs{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}
#baho .bh-sub{border:1px solid var(--line);border-left:5px solid var(--c,var(--acc));border-radius:var(--r);padding:12px 14px;display:flex;flex-direction:column;gap:8px}
#baho .bh-sub h4{margin:0;font-size:17px;overflow-wrap:anywhere}
#baho .bh-big{font-size:34px;font-weight:700;line-height:1;font-variant-numeric:tabular-nums}
#baho .bh-gs{display:flex;flex-wrap:wrap;gap:4px}
#baho .bh-qa{display:flex;gap:4px}
#baho .bh-qa button{min-height:36px;width:40px;padding:0;font-size:15px}
#baho .bh-qa button.g5{background:var(--ok)}#baho .bh-qa button.g4{background:var(--info)}#baho .bh-qa button.g3{background:var(--warn)}#baho .bh-qa button.g2{background:var(--bad)}
#baho .bh-pick{display:flex;gap:6px;flex-wrap:wrap}
#baho .bh-pick button{width:56px;min-height:52px;font-size:22px;padding:0}
#baho .bh-pick button.g5{background:var(--ok)}#baho .bh-pick button.g4{background:var(--info)}#baho .bh-pick button.g3{background:var(--warn)}#baho .bh-pick button.g2{background:var(--bad)}
#baho .bh-in{min-height:38px!important;padding:5px 8px!important;font-size:15px!important}
#baho td .bh-in{width:100%}
#baho .bh-ct td,#baho .bh-ct th{padding:5px 4px}
#baho .bh-ct td:first-child{min-width:130px}
#baho .bh-sem{border:1px solid var(--line);border-radius:var(--r);padding:12px 14px;margin-bottom:14px}
#baho .bh-res{background:var(--soft);border-radius:var(--r);padding:14px 16px}
#baho .bh-res b.v{font-size:32px;display:block;line-height:1.1;font-variant-numeric:tabular-nums}
#baho .bh-ch{display:block;width:100%;height:150px;background:linear-gradient(var(--line) 1px,transparent 1px) 0 0/100% 33.33%;border-bottom:1px solid var(--line)}
#baho .bh-q{display:inline-flex}
#baho .bh-yt td,#baho .bh-yt th{text-align:center}#baho .bh-yt td:first-child,#baho .bh-yt th:first-child{text-align:left}
#baho .bh-ok{color:var(--ok)}#baho .bh-bad{color:var(--bad)}
#baho .bh-leg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;color:var(--mut)}
@media(max-width:600px){#baho .bh-subs{grid-template-columns:minmax(0,1fr)}#baho .bh-big{font-size:28px}#baho .bh-pick button{width:48px;min-height:48px}}
</style>`;

/* ---------- asosiy ---------- */
function render(){if(!el)return;el.innerHTML=CSS+`<div class="head"><div><h2>Baholar va o‘rtacha ball</h2><p class="sub">Maktab: chorak va yillik baholar, “5 uchun nechta 5 kerak”. Universitet: kreditlar, GPA, maqsad. Vaznli o‘rtacha kalkulyatori.</p></div></div>
 <div class="seg bh-tabs" role="tablist" id="bh-tabs">${TABS.map(([k,l])=>`<button type="button" role="tab" data-a="tab" data-t="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}">${l}</button>`).join('')}</div><div id="bh-body"></div>`;draw()}
function draw(){const B=$('bh-body');if(!B)return;({mak:drawSchool,uni:drawUni,reja:drawPlan,calc:drawCalc,stat:drawStat,soz:drawSet})[st.ui.tab](B)}
function setTab(t){st.ui.tab=t;if(t!='mak')st.ui.sub='';$$('#bh-tabs button',el).forEach(b=>{const on=b.dataset.t==t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});save();draw()}

/* ---------- maktab ---------- */
function schoolOverview(q){const subs=st.sch.subs;const rows=subs.map(s=>{const r=subStats(s,W(),THR());return{s,r,g:q=='y'?r.yr:r.q[q].g,a:q=='y'?r.yrAvg:r.q[q].avg}}).filter(x=>isFinite(x.g));
 const avg=rows.length?rows.reduce((a,x)=>a+x.a,0)/rows.length:NaN;const gs=rows.map(x=>x.g);
 const lvl=!rows.length?'':gs.every(g=>g==5)?'A’lochi':gs.every(g=>g>=4)?'Yaxshi o‘quvchi':gs.some(g=>g<=2)?'Qoniqarsiz baholar bor':'O‘rtacha';return{rows,avg,lvl,n5:gs.filter(g=>g==5).length,n3:gs.filter(g=>g<=3).length}}
function drawSchool(B){if(st.ui.sub&&subOf(st.ui.sub))return drawSubject(B,subOf(st.ui.sub));st.ui.sub='';const q=st.ui.q;const O=schoolOverview(q);const thr=THR();
 const qSeg=`<div class="seg bh-q" role="group" aria-label="Chorak">${[1,2,3,4].map(k=>`<button type="button" data-a="q" data-q="${k}" class="${q==k?'on':''}" aria-pressed="${q==k}">${k}-chorak</button>`).join('')}<button type="button" data-a="q" data-q="y" class="${q=='y'?'on':''}" aria-pressed="${q=='y'}">Yillik</button></div>`;
 let body='';
 if(!st.sch.subs.length)body=`<div class="empty">Hali fan qo‘shilmagan. “+ Fan” tugmasi bilan boshlang yoki sozlamalardan namuna ma’lumotlarni yuklang.</div>`;
 else if(q=='y'){body=`<div class="scroll"><table class="bh-yt"><tr><th>Fan</th><th>1</th><th>2</th><th>3</th><th>4</th><th>Yillik</th><th class="n">O‘rtacha</th></tr>${st.sch.subs.map(s=>{const r=subStats(s,W(),thr);return`<tr><td><button type="button" class="link" data-a="open" data-id="${s.id}">${esc(s.n)}</button></td>${[1,2,3,4].map(k=>`<td>${isFinite(r.q[k].g)?gChip(r.q[k].g,` title="${f2(r.q[k].avg)}"`):'<span class="muted">—</span>'}</td>`).join('')}<td>${isFinite(r.yr)?gChip(r.yr):'—'}</td><td class="n">${f2(r.yrAvg)}</td></tr>`}).join('')}</table></div>
  <p class="small muted">Yillik baho — choraklar baholarining o‘rtachasi, ${num(thr*10)}/10 qoidasi bilan yaxlitlanadi (masalan, ${num(4+thr,1)} → 5).</p>`}
 else body=`<div class="bh-subs">${st.sch.subs.map(s=>{const gs=subQ(s,q);const a=avgGrades(gs,W());const g=roundGrade(a,thr);const n5=needed(gs,W(),4+thr,5,1);const nx=g<4?needed(gs,W(),3+thr,5,1):null;
  return`<div class="bh-sub" style="--c:${esc(s.col||'var(--acc)')}"><div class="row between" style="flex-wrap:nowrap;align-items:flex-start"><div style="min-width:0"><h4>${esc(s.n)}</h4><span class="muted small">${gs.length} ta baho · o‘rtacha ${f2(a)}</span></div><span class="bh-big" style="color:${isFinite(g)?GCOL[g]:'var(--mut)'}" aria-label="Chorak bahosi">${isFinite(g)?g:'—'}</span></div>
   <div class="bh-gs">${gs.length?gs.slice(-14).map(x=>`<span class="bh-g g${x.v}${x.t!='j'?' '+x.t:''}" title="${esc(fshort(pd(x.d))+' · '+gtN(x.t))}">${x.v}</span>`).join(''):'<span class="muted small">Bu chorakda baho yo‘q</span>'}</div>
   <div class="small">${!gs.length?'':n5===0?'<span class="bh-ok">5 chiqyapti</span>':n5===Infinity?'5 chiqishi uchun yetarli emas':`5 chiqishi uchun yana <b>${n5}</b> ta “5” kerak`}${nx&&nx!==Infinity?` · 4 uchun: ${nx} ta “5”`:''}</div>
   <div class="row between"><div class="bh-qa" role="group" aria-label="${esc(s.n)}: tezkor baho qo‘shish">${[5,4,3,2].map(v=>`<button type="button" class="g${v}" data-a="qadd" data-id="${s.id}" data-v="${v}" aria-label="Bugun ${v} qo‘shish">${v}</button>`).join('')}</div><button type="button" class="ghost sm" data-a="open" data-id="${s.id}">Batafsil</button></div></div>`}).join('')}</div>`;
 B.innerHTML=`<div class="row between" style="margin-bottom:12px">${qSeg}<button type="button" data-a="addsub">+ Fan</button></div>
 ${O.rows.length?`<div class="grid" style="margin-bottom:14px"><div class="stat hi"><small>${q=='y'?'Yillik':q+'-chorak'} o‘rtacha</small><b>${f2(O.avg)}</b><small>${O.rows.length} ta fan</small></div><div class="stat"><small>Holat</small><b style="font-size:20px">${esc(O.lvl)}</b></div><div class="stat"><small>“5” baholi fanlar</small><b>${O.n5}</b></div><div class="stat"><small>“3” va past</small><b class="${O.n3?'bh-bad':''}">${O.n3}</b></div></div>`:''}
 ${body}
 <div class="bh-leg" style="margin-top:12px"><span>${gChip(5)} joriy</span><span><span class="bh-g g5 n">5</span> nazorat ishi (×${W().n})</span><span><span class="bh-g g5 ch">5</span> chorak nazorati (×${W().ch})</span><span>Vaznlar va yaxlitlashni “Sozlamalar”da o‘zgartirish mumkin.</span></div>`}
function drawSubject(B,s){const thr=THR();const r=subStats(s,W(),thr);const q=st.ui.q=='y'?chorakOf(today()):st.ui.q;const gs=subQ(s,q);const a=avgGrades(gs,W());
 const n5=needed(gs,W(),4+thr,5,1),n5n=needed(gs,W(),4+thr,5,W().n),n4=needed(gs,W(),3+thr,5,1),n44=needed(gs,W(),3+thr,4,1);
 const all=s.g.slice().sort((x,y)=>x.d<y.d?1:x.d>y.d?-1:0);
 const wi=[5,4,3,2].map(v=>{const na=avgGrades(gs.concat([{v,t:'j'}]),W());return`<li><span>Keyingi baho ${gChip(v)} bo‘lsa</span><span class="grow"></span><b>${f2(na)}</b> → ${gChip(roundGrade(na,thr))}</li>`}).join('');
 B.innerHTML=`<button type="button" class="ghost sm" data-a="back" style="margin-bottom:12px">← Barcha fanlar</button>
 <div class="row between"><h3 style="margin:0;font-size:24px"><span class="dotc" style="background:${esc(s.col||'var(--acc)')};width:14px;height:14px"></span> ${esc(s.n)}</h3><span class="row tight"><button type="button" class="ghost sm" data-a="rensub">Nomini o‘zgartirish</button><button type="button" class="danger sm" data-a="delsub">O‘chirish</button></span></div>
 <div class="grid" style="margin:14px 0"><div class="stat hi"><small>${q}-chorak</small><b>${isFinite(r.q[q].g)?r.q[q].g:'—'}</b><small>o‘rtacha ${f2(a)}</small></div>${[1,2,3,4].filter(k=>k!=q).map(k=>`<div class="stat"><small>${k}-chorak</small><b>${isFinite(r.q[k].g)?r.q[k].g:'—'}</b><small>${r.q[k].n} ta baho</small></div>`).join('')}<div class="stat"><small>Yillik (taxminiy)</small><b>${isFinite(r.yr)?r.yr:'—'}</b><small>${f2(r.yrAvg)}</small></div></div>
 <div class="box stack"><b>Baho qo‘shish</b><div class="grid"><label class="f">Turi<select id="bh-gt">${GT.map(([k,l])=>`<option value="${k}" ${st.ui.rw==k?'selected':''}>${l} (×${W()[k]})</option>`).join('')}</select></label><label class="f">Sana<input type="date" id="bh-gd" value="${today()}"></label><label class="f">Chorak<select id="bh-gq">${[1,2,3,4].map(k=>`<option value="${k}" ${k==q?'selected':''}>${k}-chorak</option>`).join('')}</select></label></div>
  <div class="bh-pick" role="group" aria-label="Baho">${[5,4,3,2].map(v=>`<button type="button" class="g${v}" data-a="addg" data-v="${v}" aria-label="${v} qo‘shish">${v}</button>`).join('')}</div></div>
 <div class="grid g2" style="margin-top:14px"><div class="bh-res"><b>${q}-chorakda 5 chiqishi uchun</b><div class="small" style="margin-top:6px">${n5===0?'<span class="bh-ok">Hozir 5 chiqyapti. Barakalla!</span>':`<b class="v">${n5===Infinity?'—':n5}</b> ta joriy “5” kerak${n5n!==Infinity&&n5n>0?` yoki ${n5n} ta nazorat ishida “5”`:''}`}</div><div class="small muted" style="margin-top:6px">4 uchun: ${n4===0?'yetarli':n4+' ta “5”'+(n44!==Infinity&&n44>0?' yoki '+n44+' ta “4”':'')}</div></div>
  <div><b>Agar keyingi baho…</b><ul class="list">${wi}</ul></div></div>
 <h3>Barcha baholar <span class="muted small">${all.length} ta</span></h3>${all.length?`<div class="scroll"><table><tr><th>Sana</th><th>Baho</th><th>Turi</th><th>Chorak</th><th></th></tr>${all.map(g=>`<tr><td>${fshort(pd(g.d))}</td><td>${gChip(g.v)}</td><td class="small">${gtN(g.t)}</td><td>${g.q||chorakOf(g.d)}</td><td><button type="button" class="x" data-a="delg" data-id="${g.id}" aria-label="Bahoni o‘chirish">×</button></td></tr>`).join('')}</table></div>`:'<p class="muted">Hali baho yo‘q.</p>'}`}

/* ---------- universitet ---------- */
function courseRow(sm,c){const r=resolve(c,st.uni.sc);return`<tr><td><input class="bh-in" data-cf="n" data-s="${sm.id}" data-c="${c.id}" value="${esc(c.n)}" aria-label="Fan nomi" autocomplete="off"></td><td style="width:70px"><input class="bh-in" data-cf="cr" data-s="${sm.id}" data-c="${c.id}" value="${esc(c.cr)}" inputmode="decimal" aria-label="Kredit" autocomplete="off"></td>
 <td style="width:120px"><div class="row tight" style="flex-wrap:nowrap"><input class="bh-in" data-cf="s" data-s="${sm.id}" data-c="${c.id}" value="${esc(c.s)}" aria-label="Baho" autocomplete="off" style="width:56px"><select class="bh-in" data-cf="gt" data-s="${sm.id}" data-c="${c.id}" aria-label="Baho turi" style="width:auto">${CT.map(([k,l])=>`<option value="${k}" ${c.gt==k?'selected':''}>${k=='100'?'ball':k=='L'?'harf':'5'}</option>`).join('')}</select></div></td>
 <td class="n">${r?`${gChip(r.five)} <b>${esc(r.L)}</b>`:'<span class="muted">—</span>'}</td><td class="n"><b>${r?num(r.gp,2):'—'}</b></td><td><button type="button" class="x" data-a="delc" data-s="${sm.id}" data-c="${c.id}" aria-label="Fanni o‘chirish">×</button></td></tr>`}
function drawUni(B){const U=st.uni;const cum=cumGPA(U.sems,U.sc);const mx=maxGP(U.sc);
 B.innerHTML=`<div class="grid" style="margin-bottom:14px"><div class="stat hi"><small>Umumiy GPA</small><b>${f2(cum.gpa)}</b><small>${num(mx,1)} shkalada</small></div><div class="stat"><small>Kreditlar</small><b>${num(cum.cr)}</b><small>${cum.n} ta fan</small></div><div class="stat"><small>O‘rtacha ball (100)</small><b>${f1(cum.avg100)}</b></div><div class="stat"><small>5 ballik o‘rtacha</small><b>${f2(cum.avg5)}</b></div></div>
 ${U.sems.map((sm,i)=>{const g=gpaOf(sm.c,U.sc);return`<div class="bh-sem"><div class="row between"><div><b style="font-size:18px">${esc(sm.n)}</b> <span class="muted small">· ${num(g.cr)} kredit · GPA <b style="color:var(--ink)">${f2(g.gpa)}</b>${isFinite(g.avg100)?' · '+f1(g.avg100)+' ball':''}</span></div><span class="row tight"><button type="button" class="ghost sm" data-a="rensem" data-s="${sm.id}">Nomi</button><button type="button" class="x" data-a="delsem" data-s="${sm.id}" aria-label="Semestrni o‘chirish">×</button></span></div>
  <div class="scroll"><table class="bh-ct"><tr><th>Fan</th><th>Kredit</th><th>Baho</th><th class="n">Natija</th><th class="n">GP</th><th></th></tr>${sm.c.map(c=>courseRow(sm,c)).join('')}</table></div>
  <div class="row tight" style="margin-top:8px"><button type="button" class="ghost sm" data-a="addc" data-s="${sm.id}">+ Fan qo‘shish</button></div></div>`}).join('')||'<div class="empty">Semestr yo‘q. “+ Semestr” tugmasi bilan boshlang.</div>'}
 <div class="row"><button type="button" data-a="addsem">+ Semestr</button><button type="button" class="ghost sm" data-a="report">Hisobotni nusxalash</button><button type="button" class="ghost sm" data-a="tab" data-t="soz">Shkalani sozlash</button></div>
 <p class="tiny muted">Baho turi: <b>ball</b> — 0–100, <b>harf</b> — A, B, C… (shkaladagi kabi), <b>5</b> — 2–5. GPA = Σ(GP × kredit) / Σ kredit.</p>`}

/* ---------- maqsad ---------- */
function drawPlan(B){const thr=THR();const subs=st.sch.subs;const s=subOf(st.ui.rs)||subs[0];const q=st.ui.q=='y'?chorakOf(today()):st.ui.q;
 let sch='<p class="muted">Avval “Maktab” bo‘limida fan qo‘shing.</p>';
 if(s){const gs=subQ(s,q);const a=avgGrades(gs,W());const tg=+st.ui.rt==4?3+thr:4+thr;const rows=[5,4].filter(g=>g>tg).flatMap(g=>GT.map(([k,l])=>{const n=needed(gs,W(),tg,g,W()[k]);return`<tr><td>${gChip(g)} — ${l}</td><td class="n"><b>${n===Infinity?'—':n}</b></td></tr>`})).join('');
  sch=`<div class="grid"><label class="f">Fan<select id="bh-rs">${subs.map(x=>`<option value="${x.id}" ${x.id==s.id?'selected':''}>${esc(x.n)}</option>`).join('')}</select></label><label class="f">Maqsad<select id="bh-rt"><option value="5" ${+st.ui.rt!=4?'selected':''}>5 olish (≥ ${num(4+thr,1)})</option><option value="4" ${+st.ui.rt==4?'selected':''}>4 olish (≥ ${num(3+thr,1)})</option></select></label></div>
  <p class="small">${q}-chorak: ${gs.length} ta baho, o‘rtacha <b>${f2(a)}</b> → ${isFinite(a)?gChip(roundGrade(a,thr)):'—'}</p>
  ${needed(gs,W(),tg,5,1)===0?'<div class="bh-res bh-ok"><b>Maqsadga yetilgan.</b> Shu holatni saqlang!</div>':`<div class="scroll"><table><tr><th>Qanday baho</th><th class="n">Nechta kerak</th></tr>${rows}</table></div>`}`}
 const U=st.uni;const cum=cumGPA(U.sems,U.sc);const mx=maxGP(U.sc);const need=targetNeed(cum.gpa,cum.cr,+U.tg,+U.rem);const cam=creditsAtMax(cum.gpa,cum.cr,+U.tg,mx);
 const near=isFinite(need)?sortSc(U.sc).slice().reverse().find(r=>+r.gp>=need-1e-9):null;
 const wf=gpaOf([].concat(...U.sems.map(x=>x.c),U.wf),U.sc);
 B.innerHTML=`<div class="grid g2"><div class="box stack"><h3 style="margin:0">Maktab: nechta “5” kerak?</h3>${sch}<p class="tiny muted" style="margin:0">Hisob joriy chorak baholari va vaznlari (joriy ×${W().j}, nazorat ×${W().n}, chorak nazorati ×${W().ch}) asosida.</p></div>
 <div class="box stack"><h3 style="margin:0">Universitet: maqsad GPA</h3>
  <div class="grid"><label class="f">Maqsad GPA<input id="bh-tg" inputmode="decimal" value="${esc(U.tg)}" autocomplete="off"></label><label class="f">Qolgan kreditlar<input id="bh-rem" inputmode="numeric" value="${esc(U.rem)}" autocomplete="off"></label></div>
  <p class="small" style="margin:0">Hozir: GPA <b>${f2(cum.gpa)}</b>, ${num(cum.cr)} kredit.</p>
  <div class="bh-res">${!isFinite(need)?'Qolgan kreditlarni kiriting.':need<=0?'<b class="bh-ok">Maqsad allaqachon ta’minlangan</b> — qolgan fanlar 0 bo‘lsa ham.':need>mx+1e-9?`<b class="bh-bad">Erishib bo‘lmaydi</b><div class="small">Qolgan ${num(+U.rem)} kreditda o‘rtacha ${f2(need)} kerak — bu shkaladagi maksimal ${num(mx,2)} dan yuqori.</div>`:`Qolgan fanlarda o‘rtacha<b class="v">${f2(need)}</b><span class="small">kerak${near?` — taxminan “${esc(near.L)}” (${near.min}+ ball)`:''}.</span>`}</div>
  <p class="small muted" style="margin:0">${cam===0?'':cam===Infinity?'Maqsad maksimal GPA ga teng — barcha fanlar eng yuqori baho bo‘lishi kerak.':`Faqat eng yuqori baho (${num(mx,1)}) olinsa, maqsadga ${num(cam)} kreditdan keyin yetiladi.`}</p></div></div>
 <div class="box stack" style="margin-top:14px"><h3 style="margin:0">“Agar…” rejalashtiruvchi</h3><p class="small muted" style="margin:0">Kelgusi fanlarni taxminiy baholari bilan qo‘shing — umumiy GPA qanday o‘zgarishini ko‘ring. Bu yozuvlar semestrlarga qo‘shilmaydi.</p>
  ${U.wf.length?`<div class="scroll"><table class="bh-ct"><tr><th>Fan</th><th>Kredit</th><th>Baho</th><th class="n">GP</th><th></th></tr>${U.wf.map(c=>{const r=resolve(c,U.sc);return`<tr><td><input class="bh-in" data-wf="n" data-c="${c.id}" value="${esc(c.n)}" aria-label="Fan nomi" autocomplete="off"></td><td style="width:70px"><input class="bh-in" data-wf="cr" data-c="${c.id}" value="${esc(c.cr)}" inputmode="decimal" aria-label="Kredit" autocomplete="off"></td><td style="width:120px"><div class="row tight" style="flex-wrap:nowrap"><input class="bh-in" data-wf="s" data-c="${c.id}" value="${esc(c.s)}" aria-label="Baho" style="width:56px" autocomplete="off"><select class="bh-in" data-wf="gt" data-c="${c.id}" aria-label="Baho turi" style="width:auto">${CT.map(([k])=>`<option value="${k}" ${c.gt==k?'selected':''}>${k=='100'?'ball':k=='L'?'harf':'5'}</option>`).join('')}</select></div></td><td class="n">${r?num(r.gp,2):'—'}</td><td><button type="button" class="x" data-a="delwf" data-c="${c.id}" aria-label="O‘chirish">×</button></td></tr>`}).join('')}</table></div>`:''}
  <div class="row"><button type="button" class="ghost sm" data-a="addwf">+ Taxminiy fan</button>${U.wf.length?`<span class="small">Natija: GPA <b>${f2(cum.gpa)}</b> → <b class="${wf.gpa>=cum.gpa?'bh-ok':'bh-bad'}">${f2(wf.gpa)}</b> (${num(wf.cr)} kredit)</span><button type="button" class="ghost sm" data-a="clrwf">Tozalash</button>`:''}</div></div>`}

/* ---------- kalkulyator ---------- */
function drawCalc(B){const C=st.calc;const rows=C.rows;const ok=rows.filter(r=>isFinite(pnum(r.v))&&r.v!=='');const res=wavg(ok.map(r=>({v:pnum(r.v),w:r.w===''?1:pnum(r.w)})));const simple=ok.length?ok.reduce((a,r)=>a+pnum(r.v),0)/ok.length:NaN;const sw=ok.reduce((a,r)=>a+(r.w===''?1:(pnum(r.w)||0)),0);
 const lbl={k:['Baho / ball','Kredit'],f:['Natija, %','Ulushi, %'],o:['Qiymat','Vazn']}[C.m]||['Qiymat','Vazn'];
 B.innerHTML=`<div class="split"><div><div class="seg" role="group" aria-label="Rejim" style="margin-bottom:12px">${[['k','Ball × kredit'],['f','Foiz × ulush'],['o','Umumiy']].map(([k,l])=>`<button type="button" data-a="cm" data-m="${k}" class="${C.m==k?'on':''}" aria-pressed="${C.m==k}">${l}</button>`).join('')}</div>
  <div class="scroll"><table class="bh-ct"><tr><th>#</th><th>${lbl[0]}</th><th>${lbl[1]}</th><th class="n">Ko‘paytma</th><th></th></tr>${rows.map((r,i)=>{const v=pnum(r.v),w=r.w===''?1:pnum(r.w);return`<tr><td class="muted">${i+1}</td><td><input class="bh-in" data-cv="${i}" value="${esc(r.v)}" inputmode="decimal" aria-label="${lbl[0]} ${i+1}" autocomplete="off"></td><td><input class="bh-in" data-cw="${i}" value="${esc(r.w)}" inputmode="decimal" placeholder="1" aria-label="${lbl[1]} ${i+1}" autocomplete="off"></td><td class="n">${isFinite(v)&&isFinite(w)&&r.v!==''?num(v*w,2):'—'}</td><td><button type="button" class="x" data-a="cdel" data-i="${i}" aria-label="Qatorni o‘chirish">×</button></td></tr>`}).join('')}</table></div>
  <div class="row" style="margin-top:8px"><button type="button" class="ghost sm" data-a="cadd">+ Qator</button><button type="button" class="ghost sm" data-a="cpaste">Ro‘yxatdan joylash</button><button type="button" class="ghost sm" data-a="cclr">Tozalash</button></div></div>
  <div class="stack"><div class="bh-res" id="bh-cres"><small class="muted">Vaznli o‘rtacha</small><b class="v">${f2(res)}</b><span class="small muted">${ok.length} ta qiymat · Σ vazn ${num(sw,2)}</span></div>
  <div class="grid"><div class="stat"><small>Oddiy o‘rtacha</small><b>${f2(simple)}</b></div><div class="stat"><small>Eng katta / kichik</small><b>${ok.length?num(Math.max(...ok.map(r=>pnum(r.v))),2)+' / '+num(Math.min(...ok.map(r=>pnum(r.v))),2):'—'}</b></div></div>
  ${C.m=='k'&&isFinite(res)?(()=>{const r=resolve({s:res,gt:res<=5?'5':'100'},st.uni.sc);return r?`<p class="small">Shkala bo‘yicha: ${gChip(r.five)} <b>${esc(r.L)}</b>, GP ${num(r.gp,2)}</p>`:''})():''}
  ${C.m=='f'&&sw?`<p class="small muted">Ulushlar yig‘indisi: ${num(sw,2)}%${Math.abs(sw-100)>.01?' — 100% emas, natija mavjud ulushlarga nisbatan hisoblandi.':'.'}</p>`:''}
  <button type="button" class="ghost sm" data-a="ccopy">Natijani nusxalash</button>
  <p class="tiny muted">Formula: Σ(qiymat × vazn) / Σ vazn. Vazn bo‘sh qoldirilsa — 1.</p></div></div>`}

/* ---------- statistika ---------- */
function trendSvg(pts,lo,hi,lab){if(pts.length<2)return'<p class="muted small">Grafik uchun kamida ikkita nuqta kerak.</p>';const n=pts.length;const P=pts.map((v,i)=>`${(i/(n-1)*100).toFixed(2)},${(100-(v-lo)/(hi-lo)*100).toFixed(2)}`).join(' ');
 return`<svg class="bh-ch" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="${esc(lab)}"><polyline points="${P}" fill="none" stroke="var(--acc)" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg><div class="row between tiny muted"><span>${num(lo,1)}</span><span>${esc(lab)}</span><span>${num(hi,1)}</span></div>`}
function drawStat(B){const subs=st.sch.subs;const fs=st.ui.ts;const pool=fs?(subOf(fs)?subOf(fs).g:[]):[].concat(...subs.map(s=>s.g));const d=dist(pool);const tot=pool.length;const mx=Math.max(1,...Object.values(d));
 const sorted=pool.slice().sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);const run=[];let S_=0,Wt=0;sorted.forEach(g=>{const k=gw(g,W());S_+=g.v*k;Wt+=k;run.push(S_/Wt)});
 const sa=subs.map(s=>({s,a:avgGrades(s.g,W())})).filter(x=>isFinite(x.a)).sort((a,b)=>b.a-a.a);
 const months={};sorted.forEach(g=>{const k=g.d.slice(0,7);(months[k]=months[k]||[]).push(g)});const mk=Object.keys(months).sort();
 const U=st.uni;const semG=U.sems.map(s=>({n:s.n,g:gpaOf(s.c,U.sc)})).filter(x=>isFinite(x.g.gpa));const mxg=maxGP(U.sc)||4;let cr=0,qp=0;const cumL=semG.map(x=>{cr+=x.g.cr;qp+=x.g.qp;return qp/cr});
 B.innerHTML=`<div class="split"><div><div class="row between"><h3 style="margin-top:0">Baholar taqsimoti</h3><select id="bh-ts" aria-label="Fan" style="flex:0 1 220px"><option value="">Barcha fanlar</option>${subs.map(s=>`<option value="${s.id}" ${fs==s.id?'selected':''}>${esc(s.n)}</option>`).join('')}</select></div>
  <div class="bars">${[5,4,3,2].map(v=>`<div class="bar"><span>${gChip(v)} ${tot?Math.round(d[v]/tot*100):0}%</span><div><i style="width:${d[v]/mx*100}%;background:${GCOL[v]}"></i></div><span>${d[v]}</span></div>`).join('')}</div>
  <p class="small muted">Jami ${tot} ta baho · vaznli o‘rtacha ${f2(avgGrades(pool,W()))}</p>
  <h3>O‘rtacha ball dinamikasi</h3>${trendSvg(run,2,5,'Har bir bahodan keyingi umumiy o‘rtacha')}
  ${mk.length?`<h3>Oylar bo‘yicha</h3><div class="bars">${mk.map(k=>{const a=avgGrades(months[k],W());return`<div class="bar"><span>${OYLAR[+k.slice(5,7)-1]} ${k.slice(2,4)}</span><div><i style="width:${(a-2)/3*100}%"></i></div><span>${f2(a)} · ${months[k].length}</span></div>`}).join('')}</div>`:''}</div>
 <div><h3 style="margin-top:0">Fanlar reytingi</h3>${sa.length?`<div class="bars">${sa.map(x=>`<div class="bar"><span>${esc(x.s.n)}</span><div><i style="width:${(x.a-2)/3*100}%;background:${esc(x.s.col||'var(--acc)')}"></i></div><span>${f2(x.a)}</span></div>`).join('')}</div>`:'<p class="muted">Ma’lumot yo‘q.</p>'}
  <h3>GPA semestrlar bo‘yicha</h3>${semG.length?`<div class="bars">${semG.map((x,i)=>`<div class="bar"><span>${esc(x.n)}</span><div><i style="width:${x.g.gpa/mxg*100}%;background:${PAL[i%PAL.length]}"></i></div><span>${f2(x.g.gpa)}</span></div>`).join('')}</div>
  <h3>Umumiy GPA o‘zgarishi</h3>${trendSvg(cumL,0,mxg,'Har semestrdan keyingi umumiy GPA')}`:'<p class="muted">Universitet ma’lumoti yo‘q.</p>'}</div></div>
 <div class="row" style="margin-top:16px"><button type="button" data-a="report">To‘liq hisobotni nusxalash</button></div>`}
function report(){const thr=THR();const L=['Baholar hisoboti — '+fdate(new Date())];
 if(st.sch.subs.length){L.push('','MAKTAB');st.sch.subs.forEach(s=>{const r=subStats(s,W(),thr);L.push(`${s.n}: ${[1,2,3,4].map(k=>isFinite(r.q[k].g)?k+'-ch. '+r.q[k].g+' ('+f2(r.q[k].avg)+')':'').filter(Boolean).join(', ')}${isFinite(r.yr)?' · yillik '+r.yr:''}`)});
  const O=schoolOverview(st.ui.q);if(O.rows.length)L.push(`O‘rtacha (${st.ui.q=='y'?'yillik':st.ui.q+'-chorak'}): ${f2(O.avg)} — ${O.lvl}`)}
 const U=st.uni;if(U.sems.length){L.push('','UNIVERSITET');U.sems.forEach(sm=>{const g=gpaOf(sm.c,U.sc);L.push(`${sm.n}: GPA ${f2(g.gpa)}, ${num(g.cr)} kredit`);sm.c.forEach(c=>{const r=resolve(c,U.sc);L.push(`  • ${c.n} — ${c.cr} kr, ${c.s}${r?' → '+r.L+' / '+num(r.gp,2):''}`)})});const cu=cumGPA(U.sems,U.sc);L.push(`Umumiy GPA: ${f2(cu.gpa)} (${num(cu.cr)} kredit)`)}
 return L.join('\n')}

/* ---------- sozlamalar ---------- */
function drawSet(B){const w=W();const sc=st.uni.sc;
 B.innerHTML=`<div class="grid g2"><div class="box stack"><h3 style="margin:0">Maktab</h3><p class="small muted" style="margin:0">Baho turlari vazni: o‘rtacha hisoblanganda har bir baho shu songa ko‘paytiriladi.</p>
  <div class="grid">${GT.map(([k,l])=>`<label class="f">${l}<input data-w="${k}" inputmode="decimal" value="${esc(w[k])}" autocomplete="off"></label>`).join('')}</div>
  <label class="f">Chorak bahosini yaxlitlash<select id="bh-thr">${[[.5,'4,5 dan — 5 (oddiy)'],[.6,'4,6 dan — 5'],[.7,'4,7 dan — 5'],[.75,'4,75 dan — 5']].map(([v,l])=>`<option value="${v}" ${+st.sch.thr==v?'selected':''}>${l}</option>`).join('')}</select></label>
  <p class="tiny muted" style="margin:0">Chorak sanalari taxminan: 1-chorak — sentabr–oktabr, 2 — noyabr–dekabr, 3 — yanvar–mart, 4 — aprel–may. Har bir bahoda chorakni qo‘lda tanlash mumkin.</p></div>
 <div class="box stack"><h3 style="margin:0">Universitet shkalasi</h3><div class="row tight">${PRESETS.map(([k,l])=>`<button type="button" class="ghost sm" data-a="preset" data-k="${k}">${l}</button>`).join('')}</div>
  <div class="scroll"><table class="bh-ct"><tr><th>Ball, dan</th><th>5 ballik</th><th>Harf</th><th>GP</th><th></th></tr>${sc.map((r,i)=>`<tr><td><input class="bh-in" data-sc="min" data-i="${i}" value="${esc(r.min)}" inputmode="decimal" aria-label="Minimal ball" autocomplete="off"></td><td><input class="bh-in" data-sc="five" data-i="${i}" value="${esc(r.five)}" inputmode="numeric" aria-label="5 ballik baho" autocomplete="off"></td><td><input class="bh-in" data-sc="L" data-i="${i}" value="${esc(r.L)}" aria-label="Harf" autocomplete="off"></td><td><input class="bh-in" data-sc="gp" data-i="${i}" value="${esc(r.gp)}" inputmode="decimal" aria-label="GPA qiymati" autocomplete="off"></td><td><button type="button" class="x" data-a="scdel" data-i="${i}" aria-label="Qatorni o‘chirish">×</button></td></tr>`).join('')}</table></div>
  <div class="row tight"><button type="button" class="ghost sm" data-a="scadd">+ Qator</button></div>
  <p class="tiny muted" style="margin:0">Har bir qator: “shu balldan boshlab” qaysi baho. Masalan, 86–100 → 5 / A / 4,0. Sizning OTM jadvalingiz boshqacha bo‘lsa, qiymatlarni o‘zgartiring.</p></div></div>
 <div class="row" style="margin-top:16px"><button type="button" class="ghost sm" data-a="sample">Namuna ma’lumotlarni yuklash</button><button type="button" class="danger sm" data-a="wipe">Barcha baholarni o‘chirish</button></div>`}

/* ---------- hodisalar ---------- */
function addGrade(s,v,t,d,q){const g={id:uid(),v,t:t||'j',d:d||today(),q:+q||chorakOf(d||today())};s.g.push(g);save();toast(`${s.n}: ${v} qo‘shildi`,{undo:()=>{s.g=s.g.filter(x=>x!==g);save();draw()}});return g}
async function subForm(){const r=await modal('Yangi fan',`<label class="f">Fan nomi<input id="bhs-n" autocomplete="off" placeholder="Masalan, Kimyo"></label>`,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Qo‘shish',value:m=>m.querySelector('#bhs-n').value.trim()}],{enter:true});
 if(!r)return;st.sch.subs.push({id:uid(),n:r,col:PAL[st.sch.subs.length%PAL.length],g:[]});save();draw();toast('“'+r+'” qo‘shildi')}
async function onClick(e){const b=e.target.closest&&e.target.closest('[data-a]');if(!b||!el.contains(b))return;const a=b.dataset.a,d=b.dataset;const U=st.uni;
 if(a=='tab'){setTab(d.t);return}
 if(a=='q'){st.ui.q=d.q=='y'?'y':+d.q;save();draw();return}
 if(a=='addsub'){await subForm();return}
 if(a=='open'){st.ui.tab='mak';st.ui.sub=d.id;save();render();return}
 if(a=='back'){st.ui.sub='';save();draw();return}
 if(a=='qadd'){const s=subOf(d.id);if(!s)return;const q=st.ui.q=='y'?chorakOf(today()):st.ui.q;addGrade(s,+d.v,'j',today(),q);draw();return}
 if(a=='addg'){const s=subOf(st.ui.sub);if(!s)return;const t=($('bh-gt')||{}).value||'j';const dd=($('bh-gd')||{}).value||today();const q=+(($('bh-gq')||{}).value)||chorakOf(dd);st.ui.rw=t;addGrade(s,+d.v,t,dd,q);draw();return}
 if(a=='delg'){const s=subOf(st.ui.sub);if(!s)return;const i=s.g.findIndex(g=>g.id==d.id);if(i<0)return;const old=s.g.splice(i,1)[0];save();draw();toast('Baho o‘chirildi',{undo:()=>{s.g.splice(i,0,old);save();draw()}});return}
 if(a=='rensub'){const s=subOf(st.ui.sub);if(!s)return;const v=await promptBox('Fan nomi',s.n);if(v&&v.trim()){s.n=v.trim();save();draw()}return}
 if(a=='delsub'){const s=subOf(st.ui.sub);if(!s)return;if(!await confirmBox(`“${s.n}” fani va uning ${s.g.length} ta bahosi o‘chirilsinmi?`,'O‘chirish',true))return;const i=st.sch.subs.indexOf(s);st.sch.subs.splice(i,1);st.ui.sub='';save();draw();toast('Fan o‘chirildi',{undo:()=>{st.sch.subs.splice(i,0,s);save();draw()}});return}
 if(a=='addsem'){U.sems.push({id:uid(),n:(U.sems.length+1)+'-semestr',c:[{id:uid(),n:'',cr:'',s:'',gt:'100'}]});save();draw();return}
 if(a=='rensem'){const sm=U.sems.find(x=>x.id==d.s);if(!sm)return;const v=await promptBox('Semestr nomi',sm.n);if(v&&v.trim()){sm.n=v.trim();save();draw()}return}
 if(a=='delsem'){const i=U.sems.findIndex(x=>x.id==d.s);if(i<0)return;const sm=U.sems[i];if(sm.c.some(c=>c.n||c.s)&&!await confirmBox(`“${sm.n}” va undagi ${sm.c.length} ta fan o‘chirilsinmi?`,'O‘chirish',true))return;U.sems.splice(i,1);save();draw();toast('Semestr o‘chirildi',{undo:()=>{U.sems.splice(i,0,sm);save();draw()}});return}
 if(a=='addc'){const sm=U.sems.find(x=>x.id==d.s);if(!sm)return;const last=sm.c[sm.c.length-1];sm.c.push({id:uid(),n:'',cr:'',s:'',gt:last?last.gt:'100'});save();draw();const ins=el.querySelectorAll&&el.querySelectorAll(`[data-s="${sm.id}"][data-cf="n"]`);if(ins&&ins.length&&ins[ins.length-1].focus)ins[ins.length-1].focus();return}
 if(a=='delc'){const sm=U.sems.find(x=>x.id==d.s);if(!sm)return;const i=sm.c.findIndex(c=>c.id==d.c);if(i<0)return;const old=sm.c.splice(i,1)[0];save();draw();toast('Fan o‘chirildi',{undo:()=>{sm.c.splice(i,0,old);save();draw()}});return}
 if(a=='report'){copy(report(),b);return}
 if(a=='addwf'){U.wf.push({id:uid(),n:'Kelgusi fan',cr:'5',s:'90',gt:'100'});save();draw();return}
 if(a=='delwf'){U.wf=U.wf.filter(c=>c.id!=d.c);save();draw();return}
 if(a=='clrwf'){U.wf=[];save();draw();return}
 if(a=='cm'){st.calc.m=d.m;save();draw();return}
 if(a=='cadd'){st.calc.rows.push({v:'',w:''});save();draw();return}
 if(a=='cdel'){st.calc.rows.splice(+d.i,1);if(!st.calc.rows.length)st.calc.rows.push({v:'',w:''});save();draw();return}
 if(a=='cclr'){const old=st.calc.rows;st.calc.rows=[{v:'',w:''},{v:'',w:''}];save();draw();toast('Tozalandi',{undo:()=>{st.calc.rows=old;save();draw()}});return}
 if(a=='cpaste'){const r=await modal('Ro‘yxatdan joylash',`<p class="small muted" style="margin-top:0">Har qatorda: qiymat va vazn (bo‘sh joy, nuqtali vergul yoki tab bilan). Masalan: <span class="mono">86 6</span></p><textarea id="bhp-t" style="min-height:150px" placeholder="86 6\n74 4\n91 5"></textarea>`,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Joylash',value:m=>m.querySelector('#bhp-t').value}]);
  if(!r)return;const rows=r.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const p=l.split(/[\s;\t|]+/).filter(Boolean);return{v:(p[0]||'').replace(',','.'),w:(p[1]||'').replace(',','.')}}).filter(x=>isFinite(pnum(x.v)));if(!rows.length){toast('Raqamlar topilmadi');return}st.calc.rows=rows;save();draw();toast(rows.length+' ta qator joylandi');return}
 if(a=='ccopy'){const ok=st.calc.rows.filter(r=>r.v!==''&&isFinite(pnum(r.v)));const res=wavg(ok.map(r=>({v:pnum(r.v),w:r.w===''?1:pnum(r.w)})));copy(ok.map(r=>`${r.v} × ${r.w===''?1:r.w}`).join('\n')+`\nVaznli o‘rtacha: ${f2(res)}`,b);return}
 if(a=='preset'){const p=PRESETS.find(x=>x[0]==d.k);if(!p)return;const old=U.sc;U.sc=p[2].map(r=>Object.assign({},r));save();draw();toast('Shkala: '+p[1],{undo:()=>{U.sc=old;save();draw()}});return}
 if(a=='scadd'){U.sc.push({min:0,five:2,L:'F',gp:0});save();draw();return}
 if(a=='scdel'){if(U.sc.length<=1){toast('Kamida bitta qator bo‘lishi kerak');return}U.sc.splice(+d.i,1);save();draw();return}
 if(a=='sample'){if(!await confirmBox('Hozirgi ma’lumotlar namuna bilan almashtiriladi. Davom etamizmi?','Yuklash',true))return;const old=JSON.parse(JSON.stringify(st));st=seed();st.ui.tab='mak';save();render();toast('Namuna yuklandi',{undo:()=>{st=old;save();render()}});return}
 if(a=='wipe'){if(!await confirmBox('Barcha fanlar, baholar, semestrlar va kalkulyator qatorlari o‘chiriladi.','O‘chirish',true))return;const old=JSON.parse(JSON.stringify(st));st.sch.subs=[];U.sems=[];U.wf=[];st.calc.rows=[{v:'',w:''},{v:'',w:''}];save();draw();toast('O‘chirildi',{undo:()=>{st=old;save();render()}})}}
function onChange(e){const t=e.target;const d=t.dataset||{};const U=st.uni;
 if(d.cf){const sm=U.sems.find(x=>x.id==d.s);const c=sm&&sm.c.find(x=>x.id==d.c);if(!c)return;c[d.cf]=d.cf=='cr'?String(t.value).replace(',','.').trim():t.value.trim();if(d.cf=='gt'&&c.s){const r=resolve(c,U.sc);if(!r)toast('Bu baho tanlangan turga mos emas — qiymatni tekshiring')}save();draw();return}
 if(d.wf){const c=U.wf.find(x=>x.id==d.c);if(!c)return;c[d.wf]=t.value.trim();save();draw();return}
 if(d.sc){const r=U.sc[+d.i];if(!r)return;r[d.sc]=d.sc=='L'?t.value.trim():(isFinite(pnum(t.value))?pnum(t.value):0);save();return}
 if(d.w){const v=pnum(t.value);st.sch.w[d.w]=isFinite(v)&&v>0?v:1;save();return}
 if(t.id=='bh-thr'){st.sch.thr=+t.value;save();draw();return}
 if(t.id=='bh-rs'){st.ui.rs=t.value;save();draw();return}
 if(t.id=='bh-rt'){st.ui.rt=+t.value;save();draw();return}
 if(t.id=='bh-ts'){st.ui.ts=t.value;save();draw();return}
 if(t.id=='bh-tg'){const v=pnum(t.value);U.tg=isFinite(v)?v:U.tg;save();draw();return}
 if(t.id=='bh-rem'){const v=pnum(t.value);U.rem=isFinite(v)&&v>=0?v:U.rem;save();draw();return}
 if(t.id=='bh-gt'){st.ui.rw=t.value;saveD()}}
const recalc=debounce(()=>{if(st.ui.tab!='calc')return;const B=$('bh-body');const ae=document.activeElement;const key=ae&&ae.dataset?(ae.dataset.cv!=null?'cv'+ae.dataset.cv:ae.dataset.cw!=null?'cw'+ae.dataset.cw:''):'';const pos=ae&&ae.selectionStart;drawCalc(B);if(key){const n=el.querySelector(`[data-${key.slice(0,2)}="${key.slice(2)}"]`);if(n&&n.focus){n.focus();try{n.setSelectionRange(pos,pos)}catch(_){}}}},350);
function onInput(e){const t=e.target;const d=t.dataset||{};
 if(d.cv!=null){const r=st.calc.rows[+d.cv];if(r){r.v=t.value.replace(',','.').trim();saveD();recalc()}return}
 if(d.cw!=null){const r=st.calc.rows[+d.cw];if(r){r.w=t.value.replace(',','.').trim();saveD();recalc()}return}}
function onKey(e){const t=e.target;if(e.key!='Enter')return;const d=t.dataset||{};
 if(d.cv!=null||d.cw!=null){e.preventDefault();const i=+(d.cv!=null?d.cv:d.cw);if(d.cv!=null){const n=el.querySelector(`[data-cw="${i}"]`);n&&n.focus&&n.focus();return}if(i==st.calc.rows.length-1){st.calc.rows.push({v:'',w:''});save()}drawCalc($('bh-body'));const n=el.querySelector(`[data-cv="${i+1}"]`);n&&n.focus&&n.focus();return}
 if(d.cf||d.wf||t.id=='bh-tg'||t.id=='bh-rem'){e.preventDefault();t.blur&&t.blur()}}

FI.app('baho',{
 init(sec){el=sec;st=load();save();render();el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);el.addEventListener('keydown',onKey);
  el.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('#bh-tabs')&&(e.key=='ArrowRight'||e.key=='ArrowLeft')){const ks=TABS.map(x=>x[0]);const i=(ks.indexOf(st.ui.tab)+(e.key=='ArrowRight'?1:ks.length-1))%ks.length;setTab(ks[i]);const bs=$$('#bh-tabs button',el);bs[i]&&bs[i].focus()}})},
 onShow(){if(!el)return;st=load();render()},
 onHide(){if(st)save()},
 summary(){const s=st||load();const q=chorakOf(today());const thr=s.sch.thr;const W_=s.sch.w;const rows=s.sch.subs.map(x=>avgGrades(subQ(x,q),W_)).filter(isFinite);const g=cumGPA(s.uni.sems,s.uni.sc);
  if(rows.length){const a=rows.reduce((x,y)=>x+y,0)/rows.length;return{value:num(a,2),label:`${q}-chorak o‘rtacha bahosi · ${rows.length} fan${isFinite(g.gpa)?' · GPA '+num(g.gpa,2):''}`}}
  if(isFinite(g.gpa))return{value:'GPA '+num(g.gpa,2),label:num(g.cr)+' kredit'};return{value:'—',label:'baholarni kiriting'}},
 _t:{wavg,avgGrades,roundGrade,needed,chorakOf,subStats,dist,resolve,gpaOf,cumGPA,targetNeed,creditsAtMax,maxGP,seed,report:()=>report(),SC_DEF,SC_DET}
});
})();
