/* ====== Kredit va omonat kalkulyatori ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,addM,dayDiff,num,som,pnum,uid,OYLAR,HK,HKs,cap,fdate,fshort,PAL,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const K='kredit2';
const MSH=['yan','fev','mar','apr','may','iyn','iyl','avg','sen','okt','noy','dek'];

/* ================= HISOB-KITOB (sof funksiyalar) ================= */
/* o: {L, rate(yillik %), n(oy), type:'ann'|'diff', extra(oylik qo‘shimcha), em:'term'|'pay', one, oneM, svc} */
function loanSim(o){const r=(+o.rate||0)/1200,n=Math.max(1,Math.round(o.n)),L=+o.L||0;let B=L;const rows=[];
 const ann=(b,k)=>k<=0?b:(r?b*r/(1-Math.pow(1+r,-k)):b/k);
 let A=ann(B,n),P=B/n;const extra=+o.extra||0,one=+o.one||0,oneM=Math.round(+o.oneM||0),svc=+o.svc||0;
 for(let i=1;i<=n&&B>0.005;i++){
  const I=B*r;let p=o.type=='diff'?P:A-I;
  if(i==n||p>B)p=B;if(p<0)p=0;
  B-=p;let ex=0;
  if(B>0.005&&extra>0)ex=Math.min(extra,B);
  if(one>0&&i==oneM&&B-ex>0.005)ex+=Math.min(one,B-ex);
  B-=ex;if(B<0.005)B=0;
  rows.push({i,p,I,ex,pay:p+I,svc,B});
  if(ex>0&&o.em=='pay'&&B>0&&i<n){A=ann(B,n-i);P=B/(n-i)}}
 return rows}
/* oylik IRR (bisection): t0 da net olinadi, har oy flows[i] to‘lanadi */
function irrM(net,flows){const f=m=>{let v=net,d=1;for(const c of flows){d/=(1+m);v-=c*d}return v};
 if(!(net>0)||!flows.length)return NaN;if(f(0)>=0)return 0;let lo=0,hi=1;if(f(hi)<0)return NaN;
 for(let k=0;k<100;k++){const mid=(lo+hi)/2;if(f(mid)<0)lo=mid;else hi=mid}return(lo+hi)/2}
function loanTot(rows,o){const L=+o.L||0;let pay=0,I=0,ex=0,pr=0;rows.forEach(x=>{pay+=x.pay+x.ex;I+=x.I;ex+=x.ex;pr+=x.p+x.ex});
 const svcT=rows.length*(+o.svc||0),fee=L*(+o.fee||0)/100,total=pay+svcT+fee,over=total-L;
 const m=irrM(L-fee,rows.map(x=>x.pay+x.ex+x.svc));
 return{pay,I,ex,pr,svcT,fee,total,over,overPct:L?over/L*100:0,months:rows.length,irrM:m,eff:isNaN(m)?NaN:(Math.pow(1+m,12)-1)*100,first:rows.length?rows[0].pay:0,last:rows.length?rows[rows.length-1].pay:0}}
/* omonat: o:{D, rate, n, cap:'m'|'q'|'end', top, tax} */
function depSim(o){const r=(+o.rate||0)/1200,n=Math.max(1,Math.round(o.n)),tax=(+o.tax||0)/100,top=+o.top||0;
 let B=+o.D||0,acc=0,contrib=B,gross=0,taxT=0;const rows=[];
 for(let i=1;i<=n;i++){const I=B*r;acc+=I;gross+=I;let capd=0,tx=0;
  const isCap=o.cap=='m'||(o.cap=='q'&&i%3==0)||i==n;
  if(isCap){tx=acc*tax;taxT+=tx;capd=acc-tx;B+=capd;acc=0}
  let tp=0;if(top>0&&i<n){tp=top;B+=tp;contrib+=tp}
  rows.push({i,I,capd,tx,tp,B,acc,contrib})}
 const net=gross-taxT;
 /* pulga nisbatan yillik daromad (money-weighted) */
 const f=m=>{let v=(+o.D||0)*Math.pow(1+m,n);for(let i=1;i<n;i++)v+=top*Math.pow(1+m,n-i);return v-B};
 let ey=NaN;if(contrib>0){if(Math.abs(B-contrib)<1e-6)ey=0;else{let lo=-0.5,hi=1;for(let k=0;k<100;k++){const mid=(lo+hi)/2;if(f(mid)<0)lo=mid;else hi=mid}ey=(Math.pow(1+(lo+hi)/2,12)-1)*100}}
 return{rows,final:B,contrib,gross,taxT,net,eff:ey}}

/* ================= HOLAT ================= */
function defaults(){return{tab:'k',
 k:{mode:'price',price:'120 000 000',dp:'30',dpT:'%',loan:'50 000 000',rate:'24',term:'24',tu:'oy',type:'ann',start:today(),fee:'1',svc:'0',extra:'0',em:'term',one:'0',oneM:'12',inc:''},
 o:{dep:'10 000 000',rate:'20',term:'12',tu:'oy',cap:'m',top:'500 000',tax:'0',start:today()},
 t:{amt:'50 000 000',offers:[{name:'A bank',rate:'24',n:'24',type:'ann',fee:'1',svc:'0'},{name:'B bank',rate:'22',n:'24',type:'ann',fee:'3',svc:'25 000'},{name:'C bank',rate:'26',n:'24',type:'diff',fee:'0',svc:'0'}]}}}
function load(){const d=defaults();let s=S.get(K,null);
 if(!s){s=d;const v1=S.get('kredit',null);if(Array.isArray(v1)&&v1.length>=3){s.k.mode='loan';s.k.loan=num(+v1[0]||0);s.k.rate=String(v1[1]);s.k.term=String(v1[2]);s.k.tu='oy';s.t.amt=num(+v1[0]||0)}return s}
 s.k=Object.assign(d.k,s.k||{});s.o=Object.assign(d.o,s.o||{});s.t=Object.assign(d.t,s.t||{});if(!Array.isArray(s.t.offers)||s.t.offers.length<2)s.t.offers=d.t.offers;if(!s.tab)s.tab='k';return s}
let st,el;const openY=new Set();let yInit=false;
const save=()=>S.set(K,st);
const gp=p=>{const[a,b]=p.split('.');return st[a][b]};
const sp=(p,v)=>{const[a,b]=p.split('.');st[a][b]=v};
const P=v=>{const x=pnum(v);return isNaN(x)?0:x};
const months=(v,u)=>Math.min(600,Math.max(0,Math.round(P(v)*(u=='yil'?12:1))));
const pct=(v,d)=>isNaN(v)?'—':num(v,d==null?2:d)+'%';
const mln=v=>Math.abs(v)>=1e9?num(v/1e9,1)+' mlrd':Math.abs(v)>=1e6?num(v/1e6,1)+' mln':num(Math.round(v/1000))+' ming';

const F=(path,label,o)=>{o=o||{};return`<label class="f">${label}<input data-k="${path}" value="${esc(gp(path))}" inputmode="${o.im||'decimal'}"${o.money?' data-money="1"':''} placeholder="${esc(o.ph||'')}" autocomplete="off">${o.hid?`<span class="hint" id="${o.hid}"></span>`:''}</label>`};
const SEG=(path,opts,lbl)=>`<div class="seg" role="group"${lbl?` aria-label="${lbl}"`:''}>${opts.map(([v,l])=>`<button type="button" data-k="${path}" data-v="${v}" class="${gp(path)==v?'on':''}">${l}</button>`).join('')}</div>`;
const field=(label,inner)=>`<div class="f" style="display:flex;flex-direction:column;gap:4px;font-size:14px;color:var(--mut)">${label}${inner}</div>`;

const CSS=`<style>
#kredit .kr-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;align-items:start}
#kredit .kr-form .seg button{min-height:36px}
#kredit .kr-sec{margin-top:16px}
#kredit .grid:not(.g2){grid-template-columns:repeat(auto-fit,minmax(135px,1fr))}
#kredit .stat b{font-size:clamp(18px,2.2vw,26px)}
#kredit .kr-res{margin-top:20px}
#kredit .kr-note{background:var(--soft);border-radius:var(--r);padding:12px 14px;font-size:14px}
#kredit .kr-ok{border-left:4px solid var(--ok)}#kredit .kr-wr{border-left:4px solid var(--warn)}
#kredit .kr-chart{position:relative;height:190px;margin-top:6px}
#kredit .kr-chart svg{display:block;width:100%;height:100%;overflow:visible}
#kredit .kr-yl{position:absolute;left:0;top:-4px;font-size:12px;color:var(--mut);background:var(--card);padding:0 4px}
#kredit .kr-xl{display:flex;justify-content:space-between;font-size:12px;color:var(--mut);margin-top:4px;gap:8px}
#kredit .kr-cols{display:flex;align-items:flex-end;gap:6px;height:170px}
#kredit .kr-cols>div{flex:1 1 0;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center}
#kredit .kr-cols .st{width:100%;max-width:46px;display:flex;flex-direction:column;justify-content:flex-end;border-radius:4px 4px 0 0;overflow:hidden}
#kredit .kr-cols .st i{display:block;width:100%}
#kredit .kr-cols small{font-size:11px;color:var(--mut);white-space:nowrap}
#kredit .kr-leg{display:flex;gap:14px;flex-wrap:wrap;font-size:13px;color:var(--mut);margin-top:8px}
#kredit .kr-leg b{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:middle}
#kredit table.kr-tab td,#kredit table.kr-tab th{padding:6px 8px;font-size:14px}
#kredit tr.kr-yr td{background:var(--soft);font-weight:600;cursor:pointer}
#kredit tr.kr-yr:hover td{background:var(--soft2)}
#kredit tr.kr-yr svg{transition:transform .2s;vertical-align:-3px;margin-right:4px}
#kredit tr.kr-yr.open svg{transform:rotate(90deg)}
#kredit tr.kr-sub td{font-weight:600;border-bottom:2px solid var(--line)}
#kredit .kr-offers{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
#kredit .kr-offers .box{display:flex;flex-direction:column;gap:10px}
#kredit td.best,#kredit th.best{background:var(--accs)}
#kredit .kr-badge{display:inline-block;background:var(--accb,var(--acc));color:#fff;border-radius:20px;padding:1px 9px;font-size:12px;font-weight:600;margin-left:6px}
</style>`;
const CHEV='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

function init(sec){el=sec;st=load();save();
 el.innerHTML=CSS+`<div class="head"><div><h2>Kredit va omonat</h2><p class="sub">Oylik to‘lov, to‘lov jadvali, muddatidan oldin to‘lash, omonat daromadi va takliflarni taqqoslash.</p></div>
 <div class="seg" id="kr-tabs" role="tablist"><button type="button" data-tab="k">Kredit</button><button type="button" data-tab="o">Omonat</button><button type="button" data-tab="t">Taqqoslash</button></div></div>
 <form id="kr-form" autocomplete="off"></form><div id="kr-res" class="kr-res"></div>`;
 $('kr-tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;st.tab=b.dataset.tab;save();render()};
 const f=$('kr-form');
 f.onsubmit=e=>{e.preventDefault();calc()};
 const dcalc=debounce(calc,150);
 el.addEventListener('input',e=>{const k=e.target.dataset.k;if(k){sp(k,e.target.value);save();dcalc();return}
  const oi=e.target.dataset.of;if(oi!=null){st.t.offers[+oi][e.target.dataset.f]=e.target.value;save();dcalc()}});
 el.addEventListener('change',e=>{const T=e.target;if(T.dataset.money){const v=pnum(T.value);if(!isNaN(v)&&v>=0){T.value=num(v);if(T.dataset.k)sp(T.dataset.k,T.value);else if(T.dataset.of!=null)st.t.offers[+T.dataset.of][T.dataset.f]=T.value;save()}}
  if(T.tagName=='SELECT'&&T.dataset.of!=null){st.t.offers[+T.dataset.of][T.dataset.f]=T.value;save();calc()}
  if(T.tagName=='SELECT'&&T.dataset.k){sp(T.dataset.k,T.value);save();calc()}
  if(T.type=='date'&&T.dataset.k){sp(T.dataset.k,T.value||today());save();calc()}});
 el.addEventListener('click',onClick);
 render()}

function render(){$$('#kr-tabs button').forEach(b=>{b.classList.toggle('on',b.dataset.tab==st.tab);b.setAttribute('aria-selected',b.dataset.tab==st.tab)});
 const f=$('kr-form');
 if(st.tab=='k')f.innerHTML=formK();else if(st.tab=='o')f.innerHTML=formO();else f.innerHTML=formT();
 yInit=false;calc()}

/* ---------- KREDIT ---------- */
function formK(){const k=st.k;return`
 <div class="row" style="margin-bottom:12px">${SEG('k.mode',[['price','Narx va boshlang‘ich to‘lov'],['loan','Kredit summasi']],'Hisoblash usuli')}</div>
 <div class="kr-form">
 ${k.mode=='price'?F('k.price','Mahsulot narxi (so‘m)',{money:1,hid:'kr-h-price'})+
   field('Boshlang‘ich to‘lov',`<div class="row tight"><input data-k="k.dp" value="${esc(k.dp)}" inputmode="decimal" style="flex:1 1 90px;width:auto" aria-label="Boshlang‘ich to‘lov" autocomplete="off"${k.dpT=='sum'?' data-money="1"':''}>${SEG('k.dpT',[['%','%'],['sum','so‘m']])}</div><span class="hint" id="kr-h-dp"></span>`)
  :F('k.loan','Kredit summasi (so‘m)',{money:1,hid:'kr-h-loan'})}
 ${F('k.rate','Yillik foiz stavkasi (%)',{hid:'kr-h-rate'})}
 ${field('Muddat',`<div class="row tight"><input data-k="k.term" value="${esc(k.term)}" inputmode="decimal" style="flex:1 1 80px;width:auto" aria-label="Muddat" autocomplete="off">${SEG('k.tu',[['oy','oy'],['yil','yil']])}</div><span class="hint" id="kr-h-term"></span>`)}
 ${field('To‘lov turi',SEG('k.type',[['ann','Annuitet'],['diff','Differentsial']])+`<span class="hint">${k.type=='ann'?'Har oy bir xil to‘lov':'Asosiy qarz teng, to‘lov kamayib boradi'}</span>`)}
 <label class="f">Kredit olingan sana<input type="date" data-k="k.start" value="${esc(k.start)}"></label>
 ${F('k.fee','Bir martalik komissiya (%)',{hid:'kr-h-fee'})}
 ${F('k.svc','Oylik sug‘urta / xizmat haqi (so‘m)',{money:1})}
 ${F('k.inc','Oylik daromadingiz (ixtiyoriy)',{money:1,ph:'masalan 12 000 000'})}
 </div>
 <details class="kr-sec" ${(P(k.extra)>0||P(k.one)>0)?'open':''}><summary>Muddatidan oldin to‘lash</summary>
 <div class="kr-form" style="padding-bottom:6px">
 ${F('k.extra','Har oy qo‘shimcha to‘lov (so‘m)',{money:1})}
 <label class="f">Qo‘shimcha to‘lov natijasi<select data-k="k.em"><option value="term"${k.em=='term'?' selected':''}>Muddatni qisqartirish</option><option value="pay"${k.em=='pay'?' selected':''}>Oylik to‘lovni kamaytirish</option></select></label>
 ${F('k.one','Bir martalik to‘lov (so‘m)',{money:1})}
 ${F('k.oneM','… nechanchi oyda',{im:'numeric',hid:'kr-h-onem'})}
 </div></details>`}
function kInput(){const k=st.k;let L,dp=0,price=0;
 if(k.mode=='price'){price=P(k.price);dp=k.dpT=='%'?price*P(k.dp)/100:P(k.dp);dp=Math.min(Math.max(0,dp),price);L=price-dp}else L=P(k.loan);
 return{L,price,dp,rate:P(k.rate),n:months(k.term,k.tu),type:k.type,extra:P(k.extra),em:k.em,one:P(k.one),oneM:Math.round(P(k.oneM)),svc:P(k.svc),fee:P(k.fee),start:k.start||today(),inc:P(k.inc)}}
const hint=(id,t)=>{const h=$(id);if(h)h.textContent=t};
function calcK(){const o=kInput(),res=$('kr-res');
 if(o.price)hint('kr-h-price',som(o.price));
 hint('kr-h-dp',o.price?`${som(o.dp)} · ${num(o.price?o.dp/o.price*100:0,1)}% → kredit ${som(o.L)}`:'');
 hint('kr-h-loan',o.L?som(o.L):'');hint('kr-h-rate',o.rate?'oyiga '+num(o.rate/12,3)+'%':'');
 hint('kr-h-term',o.n?`${o.n} oy${o.n>=12?' = '+num(o.n/12,1)+' yil':''}`:'');hint('kr-h-fee',o.fee?som(o.L*o.fee/100):'');
 hint('kr-h-onem',o.one>0?(o.oneM>=1&&o.oneM<=o.n?fdate(addM(pd(o.start),o.oneM)):'1 dan '+o.n+' gacha kiriting'):'');
 if(!(o.L>0)||!(o.n>=1)||o.rate<0||o.rate>500){res.innerHTML='<div class="empty">Kredit summasi, foiz va muddatni to‘g‘ri kiriting.</div>';return}
 const rows=loanSim(o),T=loanTot(rows,o);
 const early=o.extra>0||(o.one>0&&o.oneM>=1&&o.oneM<=o.n);
 const base=early?loanSim(Object.assign({},o,{extra:0,one:0})):rows,BT=early?loanTot(base,o):T;
 const sd=pd(o.start),dOf=i=>addM(sd,i),end=dOf(rows.length);
 const isAnnFlat=o.type=='ann'&&!(early&&o.em=='pay');
 const mp=isAnnFlat?som(T.first):`${som(T.first)} → ${som(T.last)}`;
 const svcN=o.svc>0?`<small>xizmat bilan: ${som(T.first+o.svc)}</small>`:'';
 const dti=o.inc>0?T.first/o.inc*100:null;
 let h=`<div class="grid">
  <div class="stat hi"><small>${isAnnFlat?'Oylik to‘lov':'Oylik to‘lov (birinchi → oxirgi)'}</small><b>${mp}</b>${svcN}</div>
  <div class="stat"><small>Jami to‘lanadi</small><b>${som(T.total)}</b><small>komissiya va xizmat bilan</small></div>
  <div class="stat"><small>Jami foizlar</small><b class="acc">${som(T.I)}</b></div>
  <div class="stat"><small>Ortiqcha to‘lov</small><b>${som(T.over)}</b><small>kredit summasining ${num(T.overPct,1)}%</small></div>
  <div class="stat"><small>Samarali yillik stavka</small><b>${pct(T.eff)}</b><small>barcha to‘lovlar hisobga olingan</small></div>
  <div class="stat"><small>Yopilish sanasi</small><b style="font-size:20px">${fdate(end)}</b><small>${rows.length} oy${rows.length>=12?' ('+num(rows.length/12,1)+' yil)':''}</small></div>
  ${T.fee||T.svcT?`<div class="stat"><small>Komissiya + xizmat haqi</small><b>${som(T.fee+T.svcT)}</b><small>${som(T.fee)} + ${som(T.svcT)}</small></div>`:''}
  ${dti!=null?`<div class="stat"><small>Daromadga nisbatan</small><b class="${dti>50?'bad':dti>35?'warn':'ok'}">${num(dti,1)}%</b><small>${dti>50?'50% dan yuqori — banklar odatda rad etadi':dti>35?'yuklama sezilarli':'me’yorida'}</small></div>`:''}
 </div>`;
 if(early){const sm=base.length-rows.length,si=BT.I-T.I,stot=BT.total-T.total;
  h+=`<div class="kr-note kr-ok" style="margin-top:14px"><b>Muddatidan oldin to‘lash natijasi:</b> foizlardan <b class="ok">${som(si)}</b> tejaladi${sm>0?`, kredit <b class="ok">${sm} oy</b> oldin yopiladi (${fdate(dOf(base.length))} o‘rniga ${fdate(end)})`:''}.
  ${o.em=='pay'&&o.type=='ann'?` Oylik to‘lov ${som(BT.first)} dan oxirida ${som(T.last)} gacha kamayadi.`:''}
  <div class="tiny muted" style="margin-top:4px">Qo‘shimcha to‘lovlarsiz: ${base.length} oy, foizlar ${som(BT.I)}, jami ${som(BT.total)}. Jami farq: ${som(stot)}.</div></div>`}
 /* diagrammalar */
 h+=`<div class="grid g2" style="margin-top:18px"><div class="box"><b>Qarz qoldig‘i</b>${balChart(rows,early?base:null,o.L,sd)}</div><div class="box"><b>Yillar bo‘yicha: asosiy qarz va foiz</b>${yearChart(rows,sd)}</div></div>`;
 /* jadval */
 const hasEx=rows.some(x=>x.ex>0),hasSv=o.svc>0;
 const years={};rows.forEach(x=>{const y=dOf(x.i).getFullYear();(years[y]=years[y]||[]).push(x)});
 const ys=Object.keys(years);if(!yInit){openY.clear();openY.add(ys[0]);yInit=true}
 const cols=2+3+(hasEx?1:0)+(hasSv?1:0)+1;
 const row=x=>{const d=dOf(x.i);return`<tr><td class="n">${x.i}</td><td>${pad(d.getDate())}.${pad(d.getMonth()+1)}.${d.getFullYear()}</td><td class="n"><b>${num(Math.round(x.pay))}</b></td><td class="n">${num(Math.round(x.p))}</td><td class="n">${num(Math.round(x.I))}</td>${hasEx?`<td class="n">${x.ex?num(Math.round(x.ex)):''}</td>`:''}${hasSv?`<td class="n">${num(Math.round(x.svc))}</td>`:''}<td class="n">${num(Math.round(x.B))}</td></tr>`};
 let tb='';ys.forEach(y=>{const R=years[y],s=k=>R.reduce((a,x)=>a+x[k],0),op=openY.has(y);
  tb+=`<tr class="kr-yr${op?' open':''}" data-yr="${y}" tabindex="0" role="button" aria-expanded="${op}"><td colspan="2">${CHEV}${y}-yil · ${R.length} oy</td><td class="n">${num(Math.round(s('pay')))}</td><td class="n">${num(Math.round(s('p')))}</td><td class="n">${num(Math.round(s('I')))}</td>${hasEx?`<td class="n">${num(Math.round(s('ex')))}</td>`:''}${hasSv?`<td class="n">${num(Math.round(s('svc')))}</td>`:''}<td class="n">${num(Math.round(R[R.length-1].B))}</td></tr>`;
  if(op)tb+=R.map(row).join('')});
 h+=`<div class="row between" style="margin-top:22px"><h3 style="margin:0">To‘lov jadvali</h3><div class="row tight"><button type="button" class="ghost sm" data-act="yopen">Hammasini ochish</button><button type="button" class="ghost sm" data-act="yclose">Yopish</button><button type="button" class="sm" data-act="kcsv">CSV nusxa</button></div></div>
 <p class="muted tiny" style="margin:4px 0 8px">Yil qatorini bosib oylarni oching. Yil qatoridagi raqamlar — o‘sha yil jami.</p>
 <div class="scroll"><table class="kr-tab"><thead><tr><th class="n">№</th><th>Sana</th><th class="n">To‘lov</th><th class="n">Asosiy qarz</th><th class="n">Foiz</th>${hasEx?'<th class="n">Qo‘shimcha</th>':''}${hasSv?'<th class="n">Xizmat</th>':''}<th class="n">Qoldiq</th></tr></thead>
 <tbody>${tb}<tr class="kr-sub"><td colspan="2">Jami</td><td class="n">${num(Math.round(T.pay-T.ex))}</td><td class="n">${num(Math.round(T.pr-T.ex))}</td><td class="n">${num(Math.round(T.I))}</td>${hasEx?`<td class="n">${num(Math.round(T.ex))}</td>`:''}${hasSv?`<td class="n">${num(Math.round(T.svcT))}</td>`:''}<td class="n">0</td></tr></tbody></table></div>
 <p class="muted tiny">Hisob taxminiy: banklar foizni kunlar soni bo‘yicha hisoblashi sababli haqiqiy jadval bir necha so‘mga farq qilishi mumkin.</p>`;
 res.innerHTML=h;res._csv=()=>{const lines=['№,Sana,To‘lov,Asosiy qarz,Foiz,Qo‘shimcha,Xizmat,Qoldiq'];rows.forEach(x=>lines.push([x.i,ds(dOf(x.i)),Math.round(x.pay),Math.round(x.p),Math.round(x.I),Math.round(x.ex),Math.round(x.svc),Math.round(x.B)].join(',')));return lines.join('\n')}}

function balChart(rows,base,L,sd){const N=Math.max(rows.length,base?base.length:0);if(!N)return'';
 const W=1000,H=200,pt=(i,B)=>`${(i/N*W).toFixed(1)},${(H-B/L*(H-6)).toFixed(1)}`;
 const line=R=>[pt(0,L)].concat(R.map(x=>pt(x.i,x.B))).join(' ');
 const area=`M0,${H} L${line(rows).split(' ').join(' L')} L${(rows.length/N*W).toFixed(1)},${H} Z`;
 const mid=Math.round(N/2);
 return`<div class="kr-chart"><span class="kr-yl">${mln(L)}</span><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Qarz qoldig‘i grafigi">
  <line x1="0" y1="${H}" x2="${W}" y2="${H}" stroke="var(--line)" vector-effect="non-scaling-stroke"/>
  ${[.25,.5,.75].map(f=>`<line x1="0" x2="${W}" y1="${H-f*(H-6)}" y2="${H-f*(H-6)}" stroke="var(--line)" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>`).join('')}
  ${base?`<polyline points="${line(base)}" fill="none" stroke="var(--mut)" stroke-width="2" stroke-dasharray="6 5" vector-effect="non-scaling-stroke"/>`:''}
  <path d="${area}" fill="var(--acc)" fill-opacity=".16"/><polyline points="${line(rows)}" fill="none" stroke="var(--acc)" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg></div>
  <div class="kr-xl"><span>${fshort(sd)} ${sd.getFullYear()}</span><span>${mid} oy</span><span>${fshort(addM(sd,N))} ${addM(sd,N).getFullYear()}</span></div>
  ${base?'<div class="kr-leg"><span><b style="background:var(--acc)"></b>Qo‘shimcha to‘lov bilan</span><span><b style="background:var(--mut)"></b>Odatiy jadval</span></div>':''}`}
function yearChart(rows,sd){const by={};rows.forEach(x=>{const y=addM(sd,x.i).getFullYear();const o=by[y]=by[y]||{p:0,I:0};o.p+=x.p+x.ex;o.I+=x.I});
 const ys=Object.keys(by),mx=Math.max(1,...ys.map(y=>by[y].p+by[y].I));
 return`<div class="kr-cols" style="margin-top:10px">${ys.map(y=>{const o=by[y],t=o.p+o.I;return`<div title="${y}: asosiy ${som(o.p)}, foiz ${som(o.I)} (${t?Math.round(o.I/t*100):0}%)"><small>${t?Math.round(o.I/t*100):0}%</small><div class="st" style="height:${t/mx*88}%"><i style="height:${t?o.I/t*100:0}%;background:var(--acc)"></i><i style="height:${t?o.p/t*100:0}%;background:var(--ink)"></i></div><small>${ys.length>8?"'"+String(y).slice(2):y}</small></div>`}).join('')}</div>
 <div class="kr-leg"><span><b style="background:var(--ink)"></b>Asosiy qarz</span><span><b style="background:var(--acc)"></b>Foiz (ustidagi raqam — ulushi)</span></div>`}

/* ---------- OMONAT ---------- */
function formO(){const o=st.o;return`<div class="kr-form">
 ${F('o.dep','Boshlang‘ich omonat (so‘m)',{money:1,hid:'kr-h-dep'})}
 ${F('o.rate','Yillik foiz stavkasi (%)',{hid:'kr-h-orate'})}
 ${field('Muddat',`<div class="row tight"><input data-k="o.term" value="${esc(o.term)}" inputmode="decimal" style="flex:1 1 80px;width:auto" aria-label="Muddat" autocomplete="off">${SEG('o.tu',[['oy','oy'],['yil','yil']])}</div><span class="hint" id="kr-h-oterm"></span>`)}
 <label class="f">Foiz kapitallashuvi<select data-k="o.cap"><option value="m"${o.cap=='m'?' selected':''}>Har oy (murakkab foiz)</option><option value="q"${o.cap=='q'?' selected':''}>Har chorakda</option><option value="end"${o.cap=='end'?' selected':''}>Muddat oxirida (oddiy foiz)</option></select></label>
 ${F('o.top','Har oy to‘ldirish (so‘m)',{money:1})}
 ${F('o.tax','Foizdan soliq (%)',{ph:'0'})}
 <label class="f">Ochilgan sana<input type="date" data-k="o.start" value="${esc(o.start)}"></label></div>`}
function calcO(){const o=st.o,inp={D:P(o.dep),rate:P(o.rate),n:months(o.term,o.tu),cap:o.cap,top:P(o.top),tax:P(o.tax)},res=$('kr-res');
 hint('kr-h-dep',inp.D?som(inp.D):'');hint('kr-h-orate',inp.rate?'oyiga '+num(inp.rate/12,3)+'%':'');hint('kr-h-oterm',inp.n?`${inp.n} oy${inp.n>=12?' = '+num(inp.n/12,1)+' yil':''}`:'');
 if(!(inp.D>0||inp.top>0)||!(inp.n>=1)||inp.rate<0||inp.rate>500){res.innerHTML='<div class="empty">Omonat summasi, foiz va muddatni to‘g‘ri kiriting.</div>';return}
 const R=depSim(inp),sd=pd(o.start||today()),dOf=i=>addM(sd,i);
 let h=`<div class="grid">
  <div class="stat hi"><small>Muddat oxirida</small><b>${som(R.final)}</b><small>${fdate(dOf(inp.n))}</small></div>
  <div class="stat"><small>Foiz daromadi${inp.tax?' (soliqdan keyin)':''}</small><b class="ok">+${som(R.net)}</b></div>
  <div class="stat"><small>Jami qo‘yilgan</small><b>${som(R.contrib)}</b><small>${inp.top?som(inp.D)+' + '+(inp.n-1)+' × '+som(inp.top):''}</small></div>
  ${inp.tax?`<div class="stat"><small>Soliq</small><b class="bad">−${som(R.taxT)}</b><small>yalpi foiz: ${som(R.gross)}</small></div>`:''}
  <div class="stat"><small>Samarali yillik daromad</small><b>${pct(R.eff)}</b><small>kapitallashuv hisobga olingan</small></div>
  <div class="stat"><small>O‘rtacha oylik foiz</small><b>${som(R.net/inp.n)}</b></div>
 </div>`;
 /* o‘sish diagrammasi */
 let pts=R.rows;const grp=pts.length>60;let cols;
 if(grp){const by={};pts.forEach(x=>{by[Math.ceil(x.i/12)]=x});cols=Object.entries(by).map(([k,x])=>({l:k+'-y',x}))}else cols=pts.map(x=>({l:String(x.i),x}));
 const mx=Math.max(1,...cols.map(c=>c.x.B+c.x.acc));const step=cols.length>24?Math.ceil(cols.length/12):1;
 h+=`<div class="box" style="margin-top:18px"><div class="row between"><b>Omonat o‘sishi</b><span class="muted tiny">${grp?'yillar kesimida':'oylar kesimida'}</span></div>
 <div class="kr-cols" style="gap:2px;margin-top:10px">${cols.map((c,k)=>{const tot=c.x.B+c.x.acc,int=Math.max(0,tot-c.x.contrib);return`<div title="${c.l}${grp?'':'-oy'}: balans ${som(tot)}, foiz ${som(int)}"><div class="st" style="height:${tot/mx*92}%"><i style="height:${tot?int/tot*100:0}%;background:var(--acc)"></i><i style="height:${tot?c.x.contrib/tot*100:0}%;background:var(--ink)"></i></div><small>${k%step==0||k==cols.length-1?c.l:''}</small></div>`}).join('')}</div>
 <div class="kr-leg"><span><b style="background:var(--ink)"></b>Qo‘yilgan pul</span><span><b style="background:var(--acc)"></b>Foiz daromadi</span></div></div>`;
 h+=`<div class="row between" style="margin-top:22px"><h3 style="margin:0">Oylar bo‘yicha</h3><button type="button" class="sm" data-act="ocsv">CSV nusxa</button></div>
 <div class="scroll" style="margin-top:8px"><table class="kr-tab"><thead><tr><th class="n">Oy</th><th>Sana</th><th class="n">Hisoblangan foiz</th>${inp.tax?'<th class="n">Soliq</th>':''}<th class="n">Kapitallashdi</th>${inp.top?'<th class="n">To‘ldirish</th>':''}<th class="n">Balans</th></tr></thead><tbody>
 ${R.rows.map(x=>{const d=dOf(x.i);return`<tr><td class="n">${x.i}</td><td>${pad(d.getDate())}.${pad(d.getMonth()+1)}.${d.getFullYear()}</td><td class="n">${num(Math.round(x.I))}</td>${inp.tax?`<td class="n">${x.tx?num(Math.round(x.tx)):''}</td>`:''}<td class="n">${x.capd?num(Math.round(x.capd)):'<span class="muted">—</span>'}</td>${inp.top?`<td class="n">${x.tp?num(x.tp):''}</td>`:''}<td class="n"><b>${num(Math.round(x.B))}</b>${x.acc>0.5?`<div class="tiny muted">+${num(Math.round(x.acc))} yig‘ilgan</div>`:''}</td></tr>`}).join('')}
 </tbody></table></div><p class="muted tiny">To‘ldirish har oy oxirida (oxirgi oydan tashqari) qo‘shiladi deb hisoblangan. Bank shartlari farq qilishi mumkin.</p>`;
 res.innerHTML=h;res._csv=()=>['Oy,Sana,Hisoblangan foiz,Soliq,Kapitallashdi,To‘ldirish,Balans'].concat(R.rows.map(x=>[x.i,ds(dOf(x.i)),Math.round(x.I),Math.round(x.tx),Math.round(x.capd),Math.round(x.tp),Math.round(x.B)].join(','))).join('\n')}

/* ---------- TAQQOSLASH ---------- */
function formT(){const t=st.t;return`<div class="row" style="align-items:end">${F('t.amt','Kredit summasi (so‘m)',{money:1})}<button type="button" class="ghost" data-act="fromk" style="flex:none">Kredit bo‘limidan olish</button></div>
 <div class="kr-offers" style="margin-top:14px">${t.offers.map((o,i)=>`<div class="box"><div class="row between"><input data-of="${i}" data-f="name" value="${esc(o.name)}" aria-label="Taklif nomi" style="font-weight:600;flex:1 1 100px;width:auto">${t.offers.length>2?`<button type="button" class="x" data-act="odel" data-i="${i}" aria-label="Taklifni o‘chirish">×</button>`:''}</div>
  <label class="f">Yillik foiz (%)<input data-of="${i}" data-f="rate" value="${esc(o.rate)}" inputmode="decimal"></label>
  <label class="f">Muddat (oy)<input data-of="${i}" data-f="n" value="${esc(o.n)}" inputmode="numeric"></label>
  <label class="f">To‘lov turi<select data-of="${i}" data-f="type"><option value="ann"${o.type=='ann'?' selected':''}>Annuitet</option><option value="diff"${o.type=='diff'?' selected':''}>Differentsial</option></select></label>
  <label class="f">Komissiya (%)<input data-of="${i}" data-f="fee" value="${esc(o.fee)}" inputmode="decimal"></label>
  <label class="f">Oylik xizmat haqi (so‘m)<input data-of="${i}" data-f="svc" value="${esc(o.svc)}" inputmode="decimal" data-money="1"></label></div>`).join('')}
 ${t.offers.length<3?`<button type="button" class="ghost" data-act="oadd" style="min-height:120px">+ Taklif qo‘shish</button>`:''}</div>`}
function calcT(){const t=st.t,L=P(t.amt),res=$('kr-res');
 if(!(L>0)){res.innerHTML='<div class="empty">Kredit summasini kiriting.</div>';return}
 const R=t.offers.map(o=>{const inp={L,rate:P(o.rate),n:Math.min(600,Math.max(1,Math.round(P(o.n)||1))),type:o.type,svc:P(o.svc),fee:P(o.fee)};const rows=loanSim(inp);return{o,inp,T:loanTot(rows,inp)}});
 const best=R.reduce((a,b,i)=>b.T.total<R[a].T.total?i:a,0),lowM=R.reduce((a,b,i)=>b.T.first+b.inp.svc<R[a].T.first+R[a].inp.svc?i:a,0);
 const cell=(i,v)=>`<td class="n${i==best?' best':''}">${v}</td>`;
 const line=(lbl,f)=>`<tr><th>${lbl}</th>${R.map((r,i)=>cell(i,f(r,i))).join('')}</tr>`;
 res.innerHTML=`<div class="scroll"><table class="kr-tab"><thead><tr><th></th>${R.map((r,i)=>`<th class="n${i==best?' best':''}">${esc(r.o.name||('Taklif '+(i+1)))}${i==best?'<span class="kr-badge">Eng arzon</span>':''}</th>`).join('')}</tr></thead><tbody>
 ${line('Yillik foiz',r=>num(r.inp.rate,2)+'%')}
 ${line('Muddat',r=>r.inp.n+' oy')}
 ${line('Oylik to‘lov',(r,i)=>(r.inp.type=='ann'?num(Math.round(r.T.first+r.inp.svc)):num(Math.round(r.T.first+r.inp.svc))+' → '+num(Math.round(r.T.last+r.inp.svc)))+(i==lowM&&R.length>1?' <span class="tag acc">eng past</span>':''))}
 ${line('Jami foizlar',r=>num(Math.round(r.T.I)))}
 ${line('Komissiya',r=>num(Math.round(r.T.fee)))}
 ${line('Xizmat haqi jami',r=>num(Math.round(r.T.svcT)))}
 ${line('Ortiqcha to‘lov',r=>num(Math.round(r.T.over))+' <span class="muted tiny">('+num(r.T.overPct,1)+'%)</span>')}
 ${line('Jami to‘lanadi',r=>'<b>'+num(Math.round(r.T.total))+'</b>')}
 ${line('Samarali yillik stavka',r=>'<b>'+pct(r.T.eff)+'</b>')}
 ${line('Eng arzonidan farq',(r,i)=>i==best?'—':'<span class="bad">+'+num(Math.round(r.T.total-R[best].T.total))+'</span>')}
 </tbody></table></div>
 <div class="kr-note kr-ok" style="margin-top:14px"><b>${esc(R[best].o.name||'Taklif '+(best+1))}</b> eng arzon: jami ${som(R[best].T.total)}, samarali stavka ${pct(R[best].T.eff)}.${lowM!=best?` Oylik to‘lov eng pasti esa — <b>${esc(R[lowM].o.name)}</b> (uzoqroq muddat yoki boshqa shartlar hisobiga).`:''}</div>
 <p class="muted tiny">Samarali stavka komissiya va xizmat haqini ham hisobga oladi — takliflarni aynan shu ko‘rsatkich bo‘yicha solishtirish to‘g‘riroq.</p>
 <div class="row end"><button type="button" class="ghost sm" data-act="tcopy">Natijani nusxalash</button></div>`;
 res._txt=()=>[`Kredit takliflari taqqoslovi — ${som(L)}`].concat(R.map((r,i)=>`${i==best?'[ENG ARZON] ':''}${r.o.name}: ${r.inp.rate}%, ${r.inp.n} oy, ${r.inp.type=='ann'?'annuitet':'differentsial'}; oylik ${som(r.T.first+r.inp.svc)}; jami ${som(r.T.total)}; ortiqcha ${som(r.T.over)}; samarali ${pct(r.T.eff)}`)).join('\n')}

function calc(){if(st.tab=='k')calcK();else if(st.tab=='o')calcO();else calcT()}

function onClick(e){const T=e.target;let b;
 if((b=T.closest('button[data-k][data-v]'))){sp(b.dataset.k,b.dataset.v);
  if(b.dataset.k=='k.dpT'){const pr=P(st.k.price),v=P(st.k.dp);if(pr>0)st.k.dp=b.dataset.v=='%'?num(v/pr*100,1).replace(/\s/g,''):num(Math.round(pr*v/100))}
  if(b.dataset.k=='k.mode'){const o=kInput();if(b.dataset.v=='loan'&&o.L>0)st.k.loan=num(Math.round(o.L))}
  if(b.dataset.k=='k.tu'||b.dataset.k=='o.tu'){const tk=b.dataset.k.replace('tu','term'),n=P(gp(tk));if(n>0)sp(tk,String(b.dataset.v=='yil'?+(n/12).toFixed(2):Math.round(n*12)))}
  save();const f=$('kr-form');f.innerHTML=st.tab=='k'?formK():st.tab=='o'?formO():formT();yInit=false;calc();const nb=$$(`#kr-form button[data-k="${b.dataset.k}"][data-v="${b.dataset.v}"]`)[0];if(nb)nb.focus();return}
 if((b=T.closest('tr.kr-yr'))){const y=b.dataset.yr;openY.has(y)?openY.delete(y):openY.add(y);calc();const nb=$$(`#kr-res tr.kr-yr[data-yr="${y}"]`)[0];if(nb)nb.focus();return}
 if(!(b=T.closest('[data-act]')))return;const a=b.dataset.act;
 if(a=='yopen'){$$('#kr-res tr.kr-yr').forEach(r=>openY.add(r.dataset.yr));calc()}
 else if(a=='yclose'){openY.clear();calc()}
 else if(a=='kcsv'||a=='ocsv'){const r=$('kr-res');if(r._csv)copy(r._csv(),b)}
 else if(a=='tcopy'){const r=$('kr-res');if(r._txt)copy(r._txt(),b)}
 else if(a=='oadd'){const l=st.t.offers[st.t.offers.length-1];st.t.offers.push({name:String.fromCharCode(65+st.t.offers.length)+' bank',rate:l.rate,n:l.n,type:'ann',fee:'0',svc:'0'});save();render()}
 else if(a=='odel'){const i=+b.dataset.i,o=st.t.offers[i];st.t.offers.splice(i,1);save();render();toast('Taklif o‘chirildi',{undo:()=>{st.t.offers.splice(i,0,o);save();render()}})}
 else if(a=='fromk'){const o=kInput();st.t.amt=num(Math.round(o.L));const f0=st.t.offers[0];f0.rate=st.k.rate;f0.n=String(o.n);f0.type=st.k.type;f0.fee=st.k.fee;f0.svc=st.k.svc;save();render();toast('Kredit bo‘limidagi shartlar 1-taklifga qo‘yildi')}}
document.addEventListener('keydown',e=>{if((e.key=='Enter'||e.key==' ')&&e.target.matches&&e.target.matches('#kredit tr.kr-yr')){e.preventDefault();e.target.click()}});

FI.app('kredit',{init,
 onShow(){},
 summary(){const s=load();const k=s.k;let L;if(k.mode=='price'){const pr=P(k.price);const dp=k.dpT=='%'?pr*P(k.dp)/100:P(k.dp);L=pr-Math.min(Math.max(0,dp),pr)}else L=P(k.loan);
  const n=months(k.term,k.tu);if(!(L>0&&n>0))return{value:'—',label:'kredit kalkulyatori'};
  const o={L,rate:P(k.rate),n,type:k.type,extra:P(k.extra),em:k.em,one:P(k.one),oneM:P(k.oneM),svc:P(k.svc),fee:P(k.fee)};const T=loanTot(loanSim(o),o);
  return{value:som(T.first),label:`oylik to‘lov · ${num(L/1e6)} mln, ${num(P(k.rate))}%, ${n} oy`}},
 _t:{loanSim,loanTot,irrM,depSim}});
})();
