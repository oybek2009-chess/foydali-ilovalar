/* ====== Kitob o‘qish — kutubxona, o‘qish seanslari, maqsad, iqtiboslar, statistika ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,dayDiff,num,pnum,uid,OYLAR,cap,fdate,fshort,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const KEY='kitob';
const ST=[['want','O‘qimoqchiman','#1d6fb8'],['now','O‘qiyapman','#ff4f00'],['done','O‘qib bo‘ldim','#1f8a4c'],['drop','Tashlab qo‘ydim','#6b7280']];
const stOf=k=>ST.find(s=>s[0]==k)||ST[0];
const FMT={p:'Qog‘oz',e:'Elektron',a:'Audio'};
const GEN=['Roman','Qissa','Hikoyalar','She’riyat','Tarixiy','Bolalar adabiyoti','Sarguzasht','Ilmiy-ommabop','Shaxsiy rivojlanish','Biznes va iqtisod','Psixologiya','Diniy-ma’rifiy','Fantastika','Detektiv','Biografiya','Darslik','Boshqa'];
const COLS=['#8e2c2c','#1d6fb8','#1f8a4c','#b7791f','#8e44ad','#0f8a8a','#d63384','#374151','#ff4f00','#4f46e5'];
const SORTS=[['upd','So‘nggi faollik'],['t','Nomi bo‘yicha'],['a','Muallif bo‘yicha'],['rate','Baho bo‘yicha'],['pct','Jarayon bo‘yicha']];
const TABS=[['now','O‘qish'],['lib','Kutubxona'],['q','Iqtiboslar'],['stats','Statistika']];
const U=b=>b&&b.fmt=='a'?'daq':'bet';

/* ---------- sof funksiyalar ---------- */
const unitsOf=(s,b)=>b&&b.fmt=='a'?Math.max(0,+s.min||0):Math.max(0,(+s.to||0)-(+s.from||0));
function posOf(b,ses){const L=ses.filter(s=>s.b==b.id);return b.fmt=='a'?L.reduce((a,s)=>a+(+s.min||0),0):L.reduce((m,s)=>Math.max(m,+s.to||0),0)}
function progress(b,ses){const tot=Math.max(0,+b.tot||0);let pos=posOf(b,ses);if(tot)pos=Math.min(tot,pos);if(b.st=='done'&&tot)pos=tot;return{pos,tot,pct:tot?Math.min(100,pos/tot*100):0}}
/* temp: boshlangan kundan bugungacha o‘rtacha; tugash sanasi = bugun + qolgan / temp */
function pace(b,ses,td){const L=ses.filter(s=>s.b==b.id);if(!L.length)return null;let first=L.reduce((m,s)=>s.d<m?s.d:m,L[0].d);if(b.start&&b.start<first)first=b.start;
 const days=Math.max(1,dayDiff(pd(first),pd(td))+1);const read=L.reduce((a,s)=>a+unitsOf(s,b),0);const per=read/days;const {pos,tot}=progress(b,ses);const left=Math.max(0,tot-pos);
 let fin=null,dl=null;if(tot&&left<=0){fin=td;dl=0}else if(per>0&&tot){dl=Math.ceil(left/per);fin=ds(addD(pd(td),dl))}return{per,days,read,left,fin,dl}}
function streak(ses,td){const set=new Set(ses.map(s=>s.d));let d=pd(td),n=0;if(!set.has(td))d=addD(d,-1);while(set.has(ds(d))){n++;d=addD(d,-1)}return n}
function longest(ses){const ds_=[...new Set(ses.map(s=>s.d))].sort();let best=0,run=0,prev=null;ds_.forEach(d=>{run=prev&&dayDiff(pd(prev),pd(d))==1?run+1:1;best=Math.max(best,run);prev=d});return best}
function dayMap(ses,books){const bm={};books.forEach(b=>bm[b.id]=b);const m={};ses.forEach(s=>{const b=bm[s.b];const x=m[s.d]||(m[s.d]={p:0,m:0});if(b&&b.fmt=='a')x.m+=+s.min||0;else{x.p+=unitsOf(s,b);x.m+=+s.min||0}});return m}
function yearStats(books,ses,y){y=String(y);const bm={};books.forEach(b=>bm[b.id]=b);const r={done:0,pages:0,mins:0,audio:0,mon:Array(12).fill(0),dmon:Array(12).fill(0),list:[]};
 books.forEach(b=>{if(b.st=='done'&&b.fin&&b.fin.slice(0,4)==y){r.done++;r.dmon[+b.fin.slice(5,7)-1]++;r.list.push(b)}});
 ses.forEach(s=>{if(s.d.slice(0,4)!=y)return;const b=bm[s.b];if(!b)return;if(b.fmt=='a')r.audio+=+s.min||0;else{const u=unitsOf(s,b);r.pages+=u;r.mon[+s.d.slice(5,7)-1]+=u}r.mins+=+s.min||0});return r}

/* ---------- holat ---------- */
let st,el=null,visible=false,tmT=null;
function seed(){const td=pd(today());const D=n=>ds(addD(td,-n));
 const mk=(t,a,g,fmt,tot,stt,col,o)=>Object.assign({id:uid(),t,a,g,fmt,tot,st:stt,col,rate:0,rev:'',add:D(90),start:'',fin:'',q:[]},o||{});
 const B=[mk('O‘tkan kunlar','Abdulla Qodiriy','Roman','p',384,'now','#8e2c2c',{start:D(12)}),
  mk('Mehrobdan chayon','Abdulla Qodiriy','Roman','a',720,'now','#0f8a8a',{start:D(14)}),
  mk('Kecha va kunduz','Cho‘lpon','Roman','e',320,'want','#1d6fb8'),
  mk('Sariq devni minib','Xudoyberdi To‘xtaboyev','Sarguzasht','p',256,'done','#b7791f',{start:D(36),fin:D(20),rate:5,rev:'Bolalikni eslatadigan quvnoq va hayajonli sarguzasht. Qayta o‘qishga arziydi.'}),
  mk('Shum bola','G‘afur G‘ulom','Qissa','p',200,'done','#8e44ad',{start:D(75),fin:D(62),rate:4,rev:'Yengil, kulgili va xalqona tilda yozilgan.'}),
  mk('Ufq','Said Ahmad','Roman','p',600,'want','#1f8a4c'),
  mk('Yulduzli tunlar','Pirimqul Qodirov','Tarixiy','p',560,'drop','#374151',{start:D(50)})];
 const ses=[];const add=(b,back,from,to,min)=>ses.push({id:uid(),b:B[b].id,d:D(back),from,to,min});
 [[12,0,24,35],[11,24,50,40],[9,50,78,45],[8,78,101,30],[6,101,130,50],[4,130,152,35],[3,152,170,25],[1,170,196,40]].forEach(x=>add(0,...x));
 [[14,45],[10,35],[7,50],[5,30],[2,60]].forEach(([b,m])=>ses.push({id:uid(),b:B[1].id,d:D(b),min:m}));
 [[36,0,40,50],[33,40,95,60],[30,95,150,55],[27,150,200,45],[23,200,240,40],[20,240,256,20]].forEach(x=>add(3,...x));
 [[75,0,45,40],[71,45,110,55],[67,110,160,45],[62,160,200,40]].forEach(x=>add(4,...x));
 [[50,0,60,50],[46,60,120,55]].forEach(x=>add(6,...x));
 const y=today().slice(0,4);return{books:B,ses,goals:{[y]:{b:12,p:4000}},tmr:null,ui:{tab:'now',f:'all',q:'',sort:'upd',view:'',cm:today().slice(0,7),y:+y,qq:'',qb:''}}}
function load(){let s=S.get(KEY,null);if(!s||typeof s!='object'||!Array.isArray(s.books))s=seed();s.ses=Array.isArray(s.ses)?s.ses:[];s.goals=s.goals||{};
 s.books.forEach(b=>{b.q=Array.isArray(b.q)?b.q:[];if(!FMT[b.fmt])b.fmt='p';if(!ST.some(x=>x[0]==b.st))b.st='want'});
 s.ui=Object.assign({tab:'now',f:'all',q:'',sort:'upd',view:'',cm:today().slice(0,7),y:+today().slice(0,4),qq:'',qb:''},s.ui||{});if(!TABS.some(t=>t[0]==s.ui.tab))s.ui.tab='now';return s}
const save=()=>S.set(KEY,st);const saveD=debounce(save,500);
const goalOf=y=>st.goals[y]||{b:12,p:4000};
const bookOf=id=>st.books.find(b=>b.id==id);
const lastAct=b=>st.ses.filter(s=>s.b==b.id).reduce((m,s)=>s.d>m?s.d:m,b.fin||b.start||b.add||'');
const fmtMin=m=>{m=Math.round(m);return m>=60?Math.floor(m/60)+' soat'+(m%60?' '+m%60+' daq':''):m+' daq'};
const clock=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600);return(h?h+':'+pad(Math.floor(s%3600/60)):Math.floor(s/60))+':'+pad(s%60)};

/* ---------- CSS ---------- */
const CSS=`<style>
#kitob .kb-tabs{margin-bottom:16px}
#kitob .kb-cov{--c:#8e2c2c;background:linear-gradient(155deg,color-mix(in srgb,var(--c) 82%,#fff) 0%,var(--c) 55%,color-mix(in srgb,var(--c) 70%,#000) 100%);color:#fff;border-radius:6px 10px 10px 6px;padding:10px 10px 10px 14px;display:flex;flex-direction:column;justify-content:space-between;aspect-ratio:2/3;position:relative;box-shadow:inset 4px 0 0 #0003,0 4px 12px #0002;overflow:hidden}
#kitob .kb-cov b{font-size:15px;line-height:1.2;overflow-wrap:anywhere}
#kitob .kb-cov span{font-size:11px;opacity:.85}
#kitob .kb-cov i{position:absolute;right:6px;top:6px;font-style:normal;font-size:10px;background:#0004;border-radius:8px;padding:0 6px}
#kitob .kb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:14px}
#kitob .kb-card{background:none;color:var(--ink);padding:0;text-align:left;display:flex;flex-direction:column;gap:6px;font-weight:500;white-space:normal;min-height:0}
#kitob .kb-card:hover{background:none}#kitob .kb-card:hover .kb-cov{transform:translateY(-3px)}
#kitob .kb-cov{transition:transform .15s}
#kitob .kb-card .muted{font-size:13px}
#kitob .kb-now{display:grid;grid-template-columns:88px minmax(0,1fr);gap:14px;border:1px solid var(--line);border-radius:var(--r);padding:12px}
#kitob .kb-now .kb-cov{padding:6px 6px 6px 9px}#kitob .kb-now .kb-cov b{font-size:12px}
#kitob .kb-now h3{margin:0;font-size:18px}
#kitob .kb-stars{display:inline-flex;gap:2px}
#kitob .kb-stars button{background:none;color:var(--line);font-size:24px;min-height:36px;width:32px;padding:0;line-height:1}
#kitob .kb-stars button.on{color:var(--warn)}
#kitob .kb-st{color:var(--warn);letter-spacing:1px}
#kitob .kb-tm{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;background:var(--accs);border-radius:14px;padding:10px 14px;margin-bottom:14px}
#kitob .kb-tm b.mono{font-size:26px;color:var(--acc2)}
#kitob .kb-dh{display:grid;grid-template-columns:150px minmax(0,1fr);gap:18px;align-items:start}
#kitob .kb-q{border-left:4px solid var(--c,var(--acc));background:var(--soft);border-radius:0 var(--r) var(--r) 0;padding:12px 14px;margin-bottom:10px}
#kitob .kb-q p{margin:0 0 6px;font-size:16px;line-height:1.5;white-space:pre-wrap}
#kitob .kb-hm{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;max-width:400px}
#kitob .kb-hm span{text-align:center;font-size:12px;color:var(--mut)}
#kitob .kb-hm div{aspect-ratio:1;border-radius:7px;background:var(--soft);display:grid;place-items:center;font-size:12px;color:var(--mut)}
#kitob .kb-hm div.l1{background:color-mix(in srgb,var(--ok) 25%,var(--soft))}
#kitob .kb-hm div.l2{background:color-mix(in srgb,var(--ok) 50%,var(--soft));color:var(--ink)}
#kitob .kb-hm div.l3{background:color-mix(in srgb,var(--ok) 75%,var(--soft));color:#fff}
#kitob .kb-hm div.l4{background:var(--ok);color:#fff}
#kitob .kb-hm div.td{box-shadow:inset 0 0 0 2px var(--ink)}
#kitob .kb-leg{display:flex;gap:4px;align-items:center;font-size:12px;color:var(--mut)}
#kitob .kb-leg i{width:14px;height:14px;border-radius:4px;display:inline-block}
.kb-cols{display:flex;flex-wrap:wrap;gap:8px}
.kb-cols label{position:relative;cursor:pointer}
.kb-cols input{position:absolute;opacity:0;width:1px;height:1px}
.kb-cols span{display:block;width:32px;height:32px;border-radius:50%;border:3px solid var(--card);box-shadow:0 0 0 1px var(--line)}
.kb-cols input:checked+span{box-shadow:0 0 0 2px var(--ink)}
.kb-cols input:focus-visible+span{outline:3px solid var(--acc);outline-offset:2px}
@media(max-width:600px){#kitob .kb-dh{grid-template-columns:100px minmax(0,1fr);gap:12px}#kitob .kb-now{grid-template-columns:64px minmax(0,1fr);gap:10px}#kitob .kb-grid{grid-template-columns:repeat(auto-fill,minmax(105px,1fr));gap:10px}#kitob .kb-cov b{font-size:13px}}
</style>`;
const cover=b=>`<div class="kb-cov" style="--c:${esc(b.col||'#8e2c2c')}" aria-hidden="true"><i>${b.fmt=='a'?'audio':b.fmt=='e'?'e-kitob':''}</i><b>${esc(b.t)}</b><span>${esc(b.a||'')}</span></div>`;
const stars=n=>n?`<span class="kb-st" aria-label="${n} yulduz">${'★'.repeat(n)}${'☆'.repeat(5-n)}</span>`:'';

/* ---------- asosiy ---------- */
function render(){if(!el)return;el.innerHTML=CSS+`<div class="head"><div><h2>Kitob o‘qish</h2><p class="sub">Kutubxonangiz, o‘qish jarayoni, yillik maqsad, iqtiboslar va o‘qish odati — bir joyda.</p></div><button type="button" id="kb-add">+ Kitob qo‘shish</button></div>
 <div id="kb-tm"></div><div class="seg kb-tabs" role="tablist" id="kb-tabs">${TABS.map(([k,l])=>`<button type="button" role="tab" data-tab="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}">${l}</button>`).join('')}</div><div id="kb-p"></div>`;draw()}
function draw(){({now:drawNow,lib:drawLib,q:drawQ,stats:drawStats})[st.ui.tab]();drawTimer()}
function setTab(t){st.ui.tab=t;if(t!='lib')st.ui.view='';save();$$('#kb-tabs button',el).forEach(b=>{const on=b.dataset.tab==t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});draw()}
function drawTimer(){const T=$('kb-tm');if(!T)return;const tm=st.tmr;const b=tm&&bookOf(tm.b);if(!b){T.hidden=true;T.innerHTML='';return}T.hidden=false;const sec=(Date.now()-tm.at)/1000;
 const o=T.querySelector('b.mono');if(o&&T.dataset.b==b.id){o.textContent=clock(sec);return}T.dataset.b=b.id;
 T.innerHTML=`<div><div class="muted tiny">O‘qilmoqda: ${esc(b.t)}</div><b class="mono" role="timer" aria-label="O‘qish vaqti">${clock(sec)}</b></div><div class="row tight"><button type="button" class="ghost sm" data-tm="x">Bekor qilish</button><button type="button" class="sm" data-tm="stop">To‘xtatish va yozish</button></div>`}
function startTick(){stopTick();if(st.tmr)tmT=setInterval(drawTimer,1000)}
function stopTick(){if(tmT){clearInterval(tmT);tmT=null}}
function paceTxt(b){const p=pace(b,st.ses,today());if(!p)return'Hali seans yozilmagan';if(b.st=='done')return'O‘rtacha kuniga '+num(p.per,1)+' '+U(b);
 return'Kuniga ~'+num(p.per,1)+' '+U(b)+(p.fin?(p.dl?` · taxminan ${fdate(pd(p.fin))} tugaydi (${p.dl} kun)`:' · tugatish arafasida'):'')}
function logSession(b,o){const pr=progress(b,st.ses);const s={id:uid(),b:b.id,d:o.d||today(),min:Math.max(0,Math.round(+o.min||0))};
 if(b.fmt=='a'){if(!(s.min>0)){toast('Daqiqalarni kiriting');return false}}else{s.from=o.from!=null?Math.max(0,+o.from):pr.pos;s.to=+o.to;if(b.tot&&s.to>b.tot)s.to=b.tot;if(!(s.to>s.from)){toast(b.tot&&s.from>=b.tot?'Kitob oxirigacha o‘qilgan':'Tugagan sahifa boshlangan sahifadan katta bo‘lishi kerak');return false}}
 st.ses.push(s);if(b.st=='want'||b.st=='drop'){b.st='now';if(!b.start)b.start=s.d}save();
 const np=progress(b,st.ses);toast(`Yozildi: ${unitsOf(s,b)} ${U(b)} · ${Math.round(np.pct)}%`,{undo:()=>{st.ses=st.ses.filter(x=>x!==s);save();draw()}});
 if(b.tot&&np.pos>=b.tot&&b.st!='done')setTimeout(async()=>{if(await confirmBox(`“${b.t}” kitobini tugatdingizmi? Tabriklaymiz!`,'Ha, o‘qib bo‘ldim')){b.st='done';b.fin=today();save();draw();toast('Kitob “O‘qib bo‘ldim” ro‘yxatiga o‘tdi. Baho qo‘yishni unutmang!')}},300);return true}

/* ---------- o‘qish ---------- */
function drawNow(){const P=$('kb-p');const td=today();const y=td.slice(0,4);const ys=yearStats(st.books,st.ses,y);const g=goalOf(y);const dm=dayMap(st.ses,st.books)[td]||{p:0,m:0};
 const now=st.books.filter(b=>b.st=='now').sort((a,b)=>lastAct(b)<lastAct(a)?-1:1);const want=st.books.filter(b=>b.st=='want');
 P.innerHTML=`<div class="grid" style="margin-bottom:16px"><div class="stat hi"><small>Seriya</small><b>${streak(st.ses,td)} kun</b><small>ketma-ket o‘qish</small></div><div class="stat"><small>Bugun</small><b>${dm.p} bet</b><small>${dm.m?fmtMin(dm.m):'hali o‘qilmadi'}</small></div><div class="stat"><small>${y}-yil maqsadi</small><b>${ys.done} / ${g.b}</b><small>kitob</small></div><div class="stat"><small>Sahifalar (${y})</small><b>${num(ys.pages)}</b><small>maqsad ${num(g.p)}</small></div></div>
 <h3>Hozir o‘qilayotganlar <span class="muted small">${now.length} ta</span></h3>
 ${now.length?`<div class="grid g2">${now.map(b=>{const p=progress(b,st.ses);return`<div class="kb-now"><button type="button" class="kb-card" data-open="${b.id}" aria-label="${esc(b.t)} — batafsil">${cover(b)}</button><div class="stack" style="min-width:0"><div><h3>${esc(b.t)}</h3><span class="muted small">${esc(b.a)} · ${FMT[b.fmt]}</span></div>
  <div><div class="row between small"><span>${num(p.pos)} / ${num(p.tot)} ${U(b)}</span><b>${Math.round(p.pct)}%</b></div><div class="track" role="progressbar" aria-valuenow="${Math.round(p.pct)}" aria-valuemin="0" aria-valuemax="100" aria-label="Jarayon"><i style="width:${p.pct}%"></i></div><div class="muted tiny" style="margin-top:4px">${paceTxt(b)}</div></div>
  <div class="row tight"><input inputmode="numeric" data-ql="${b.id}" placeholder="${b.fmt=='a'?'Necha daqiqa?':'Qaysi betgacha?'}" aria-label="${b.fmt=='a'?'Tinglangan daqiqalar':'To‘xtagan sahifa'}" style="flex:1 1 110px;min-height:40px" autocomplete="off"><button type="button" class="sm" data-qlog="${b.id}">Yozish</button></div>
  <div class="row tight">${(b.fmt=='a'?[15,30,60]:[10,20,50]).map(n=>`<button type="button" class="chip" data-plus="${b.id}" data-n="${n}">+${n} ${U(b)}</button>`).join('')}<button type="button" class="chip" data-tstart="${b.id}" ${st.tmr?'disabled':''}>Taymer</button></div></div></div>`}).join('')}</div>`:'<div class="empty">Hozir hech narsa o‘qilmayapti. Pastdagi ro‘yxatdan kitob tanlang yoki yangisini qo‘shing.</div>'}
 <h3>Navbatda <span class="muted small">${want.length} ta</span></h3>
 ${want.length?`<ul class="list">${want.map(b=>`<li><span class="dotc" style="background:${esc(b.col)}"></span><span class="grow"><b>${esc(b.t)}</b> <span class="muted small">— ${esc(b.a)} · ${num(b.tot)} ${U(b)}</span></span><button type="button" class="ghost sm" data-open="${b.id}">Batafsil</button><button type="button" class="sm" data-begin="${b.id}">Boshlash</button></li>`).join('')}</ul>`:'<p class="muted">Navbat bo‘sh. “O‘qimoqchiman” ro‘yxatiga kitob qo‘shing.</p>'}`}

/* ---------- kutubxona ---------- */
function drawLib(){if(st.ui.view&&bookOf(st.ui.view))return drawBook(bookOf(st.ui.view));st.ui.view='';const P=$('kb-p');const q=st.ui.q.toLowerCase().trim();
 const cnt=k=>st.books.filter(b=>k=='all'||b.st==k).length;
 let L=st.books.filter(b=>(st.ui.f=='all'||b.st==st.ui.f)&&(!q||(b.t+' '+b.a+' '+(b.g||'')).toLowerCase().includes(q)));
 const s=st.ui.sort;L.sort((a,b)=>s=='t'?a.t.localeCompare(b.t):s=='a'?(a.a||'').localeCompare(b.a||''):s=='rate'?(b.rate||0)-(a.rate||0):s=='pct'?progress(b,st.ses).pct-progress(a,st.ses).pct:(lastAct(b)>lastAct(a)?1:-1));
 P.innerHTML=`<div class="row" style="margin-bottom:10px"><input id="kb-q" placeholder="Nomi, muallif yoki janr…" value="${esc(st.ui.q)}" aria-label="Kutubxonadan qidirish" autocomplete="off"><select id="kb-sort" aria-label="Saralash" style="flex:0 1 200px">${SORTS.map(([k,l])=>`<option value="${k}" ${s==k?'selected':''}>${l}</option>`).join('')}</select></div>
 <div class="chips" style="margin-bottom:14px">${[['all','Hammasi','']].concat(ST).map(([k,l,c])=>`<button type="button" class="chip${st.ui.f==k?' on':''}" data-f="${k}" aria-pressed="${st.ui.f==k}">${c?`<span class="dotc" style="background:${c}"></span>`:''}${l} <span class="muted">${cnt(k)}</span></button>`).join('')}</div>
 ${L.length?`<div class="kb-grid">${L.map(b=>{const p=progress(b,st.ses);return`<button type="button" class="kb-card" data-open="${b.id}">${cover(b)}<span><b style="display:block;line-height:1.25">${esc(b.t)}</b><span class="muted">${esc(b.a)}</span></span>${b.st=='now'?`<span class="track" style="height:6px"><i style="width:${p.pct}%"></i></span><span class="muted">${Math.round(p.pct)}%</span>`:`<span class="tag" style="color:${stOf(b.st)[2]}">${stOf(b.st)[1]}</span>`}${stars(b.rate)}</button>`}).join('')}</div>`:`<div class="empty">${st.books.length?'Hech narsa topilmadi.':'Kutubxona bo‘sh — birinchi kitobni qo‘shing.'}</div>`}
 <div class="row" style="margin-top:16px"><button type="button" class="ghost sm" id="kb-exp">Ro‘yxatni matn qilib nusxalash</button></div>`}
function drawBook(b){const P=$('kb-p');const p=progress(b,st.ses);const L=st.ses.filter(s=>s.b==b.id).sort((x,y)=>x.d<y.d?1:x.d>y.d?-1:(+y.to||0)-(+x.to||0));const totMin=L.reduce((a,s)=>a+(+s.min||0),0);
 P.innerHTML=`<button type="button" class="ghost sm" data-back="1" style="margin-bottom:14px">← Kutubxona</button>
 <div class="kb-dh">${cover(b)}<div class="stack"><div><h3 style="margin:0;font-size:24px">${esc(b.t)}</h3><span class="muted">${esc(b.a)}</span></div>
  <div class="chips"><span class="tag">${FMT[b.fmt]}</span>${b.g?`<span class="tag">${esc(b.g)}</span>`:''}<span class="tag">${num(b.tot)} ${b.fmt=='a'?'daqiqa':'bet'}</span>${b.start?`<span class="tag">boshlangan: ${fshort(pd(b.start))}</span>`:''}${b.fin?`<span class="tag acc">tugatilgan: ${fdate(pd(b.fin))}</span>`:''}</div>
  <div class="seg" role="group" aria-label="Holati">${ST.map(([k,l])=>`<button type="button" data-setst="${k}" class="${b.st==k?'on':''}" aria-pressed="${b.st==k}">${l}</button>`).join('')}</div>
  <div class="kb-stars" role="group" aria-label="Baho">${[1,2,3,4,5].map(n=>`<button type="button" data-rate="${n}" class="${n<=(b.rate||0)?'on':''}" aria-label="${n} yulduz" aria-pressed="${n<=(b.rate||0)}">★</button>`).join('')}</div>
  <div class="row tight"><button type="button" class="ghost sm" data-edit="${b.id}">Tahrirlash</button>${b.st!='done'?`<button type="button" class="ghost sm" data-tstart="${b.id}" ${st.tmr?'disabled':''}>Taymerni boshlash</button>`:''}<button type="button" class="danger sm" data-bdel="${b.id}">O‘chirish</button></div></div></div>
 <div class="box" style="margin-top:16px"><div class="row between small"><span>${num(p.pos)} / ${num(p.tot)} ${U(b)}</span><b>${Math.round(p.pct)}%</b></div><div class="track" style="margin:6px 0"><i style="width:${p.pct}%"></i></div><div class="muted small">${paceTxt(b)}${totMin?' · jami vaqt: '+fmtMin(totMin):''}</div></div>
 <h3>O‘qish seansini qo‘shish</h3><div class="grid">${b.fmt=='a'?'':`<label class="f">Boshlangan bet<input inputmode="numeric" id="kb-sf" value="${p.pos}" autocomplete="off"></label><label class="f">Tugagan bet<input inputmode="numeric" id="kb-stto" autocomplete="off"></label>`}<label class="f">${b.fmt=='a'?'Tinglangan daqiqa':'Sarflangan vaqt, daq (ixtiyoriy)'}<input inputmode="numeric" id="kb-sm" autocomplete="off"></label><label class="f">Sana<input type="date" id="kb-sd" value="${today()}" max="${today()}"></label></div>
 <div class="row" style="margin-top:10px"><button type="button" id="kb-slog">Seansni yozish</button></div>
 ${L.length?`<details open><summary>Seanslar (${L.length})</summary><div class="scroll"><table><tr><th>Sana</th><th>${b.fmt=='a'?'Daqiqa':'Betlar'}</th><th class="n">${U(b)}</th><th class="n">Vaqt</th><th></th></tr>${L.map(s=>`<tr><td>${fshort(pd(s.d))}</td><td>${b.fmt=='a'?'—':s.from+'–'+s.to}</td><td class="n">${unitsOf(s,b)}</td><td class="n">${s.min?fmtMin(s.min):'—'}</td><td><button type="button" class="x" data-sdel="${s.id}" aria-label="Seansni o‘chirish">×</button></td></tr>`).join('')}</table></div></details>`:''}
 <h3>Taqriz</h3><textarea id="kb-rev" style="min-height:90px" placeholder="Kitob haqida fikringiz, nimasi yoqdi, kimga tavsiya qilasiz…">${esc(b.rev||'')}</textarea>
 <h3>Iqtiboslar <span class="muted small">${b.q.length} ta</span></h3>
 <div class="row"><textarea id="kb-qt" style="min-height:70px;flex:1 1 260px" placeholder="Yoqqan jumlani yozing…" aria-label="Iqtibos matni"></textarea><input id="kb-qp" inputmode="numeric" placeholder="Bet" aria-label="Sahifa raqami" style="flex:0 1 90px" autocomplete="off"><button type="button" id="kb-qadd">Qo‘shish</button></div>
 <div style="margin-top:12px">${b.q.slice().reverse().map(x=>quoteHTML(b,x)).join('')}</div>`}
function quoteHTML(b,x){return`<div class="kb-q" style="--c:${esc(b.col)}"><p>“${esc(x.tx)}”</p><div class="row between"><span class="muted small">— ${esc(b.a)}, “${esc(b.t)}”${x.p?', '+x.p+'-bet':''}</span><span class="row tight"><button type="button" class="ghost sm" data-qc="${b.id}|${x.id}">Nusxa</button><button type="button" class="x" data-qd="${b.id}|${x.id}" aria-label="Iqtibosni o‘chirish">×</button></span></div></div>`}
const quoteText=(b,x)=>`“${x.tx}” — ${b.a}, “${b.t}”${x.p?', '+x.p+'-bet':''}`;

/* ---------- kitob shakli ---------- */
async function bookForm(b){const n=!b;b=b||{t:'',a:'',st:'want',fmt:'p',tot:'',g:'Roman',col:COLS[Math.floor(Math.random()*COLS.length)],rate:0};
 const html=`<div class="stack"><label class="f">Kitob nomi<input id="kbf-t" value="${esc(b.t)}" autocomplete="off"></label><label class="f">Muallif<input id="kbf-a" value="${esc(b.a)}" autocomplete="off"></label>
 <div class="grid"><label class="f">Holati<select id="kbf-st">${ST.map(([k,l])=>`<option value="${k}" ${b.st==k?'selected':''}>${l}</option>`).join('')}</select></label><label class="f">Format<select id="kbf-fmt">${Object.entries(FMT).map(([k,l])=>`<option value="${k}" ${b.fmt==k?'selected':''}>${l}</option>`).join('')}</select></label>
 <label class="f">Hajmi (bet; audio — daqiqa)<input id="kbf-tot" inputmode="numeric" value="${esc(b.tot)}" autocomplete="off"></label><label class="f">Janr<select id="kbf-g">${GEN.concat(b.g&&!GEN.includes(b.g)?[b.g]:[]).map(g=>`<option ${b.g==g?'selected':''}>${esc(g)}</option>`).join('')}</select></label></div>
 <div class="f" style="font-size:14px;color:var(--mut)">Muqova rangi<div class="kb-cols" role="radiogroup" aria-label="Muqova rangi" style="margin-top:4px">${COLS.map(c=>`<label><input type="radio" name="kbf-col" value="${c}" ${b.col==c?'checked':''} aria-label="Rang ${c}"><span style="background:${c}"></span></label>`).join('')}</div></div></div>`;
 const r=await modal(n?'Yangi kitob':'Kitobni tahrirlash',html,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>({t:m.querySelector('#kbf-t').value.trim(),a:m.querySelector('#kbf-a').value.trim(),st:m.querySelector('#kbf-st').value,fmt:m.querySelector('#kbf-fmt').value,tot:Math.max(0,Math.round(pnum(m.querySelector('#kbf-tot').value)||0)),g:m.querySelector('#kbf-g').value,col:(m.querySelector('[name=kbf-col]:checked')||{}).value||b.col})}]);
 if(!r)return null;if(!r.t){toast('Kitob nomini yozing');return null}
 if(n){const nb=Object.assign({id:uid(),rate:0,rev:'',add:today(),start:'',fin:'',q:[]},r);applySt(nb,r.st);st.books.push(nb);save();toast('“'+nb.t+'” qo‘shildi');return nb}
 const ost=b.st;Object.assign(b,r);b.st=ost;applySt(b,r.st);save();toast('Saqlandi');return b}
function applySt(b,s){b.st=s;if(s=='now'&&!b.start)b.start=today();if(s=='done'){if(!b.fin)b.fin=today();if(!b.start)b.start=b.fin}if(s!='done')b.fin=''}

/* ---------- iqtiboslar ---------- */
function drawQ(){const P=$('kb-p');const q=st.ui.qq.toLowerCase().trim();const all=[];st.books.forEach(b=>b.q.forEach(x=>all.push([b,x])));
 const L=all.filter(([b,x])=>(!st.ui.qb||b.id==st.ui.qb)&&(!q||(x.tx+' '+b.t+' '+b.a).toLowerCase().includes(q))).sort((a,b)=>(b[1].at||0)-(a[1].at||0));
 P.innerHTML=`<div class="box stack" style="margin-bottom:14px"><b>Yangi iqtibos</b><select id="kb-qbk" aria-label="Kitob">${st.books.map(b=>`<option value="${b.id}" ${b.id==(st.ui.qb||(st.books.find(x=>x.st=='now')||{}).id)?'selected':''}>${esc(b.t)} — ${esc(b.a)}</option>`).join('')}</select>
  <textarea id="kb-qt" style="min-height:80px" placeholder="Yoqqan jumla yoki fikr…" aria-label="Iqtibos matni"></textarea><div class="row"><input id="kb-qp" inputmode="numeric" placeholder="Sahifa (ixtiyoriy)" aria-label="Sahifa raqami" style="flex:0 1 180px" autocomplete="off"><button type="button" id="kb-qadd2">Saqlash</button></div></div>
 <div class="row" style="margin-bottom:12px"><input id="kb-qq" placeholder="Iqtiboslardan qidirish…" value="${esc(st.ui.qq)}" aria-label="Iqtiboslardan qidirish" autocomplete="off"><select id="kb-qf" aria-label="Kitob bo‘yicha" style="flex:0 1 220px"><option value="">Barcha kitoblar</option>${st.books.filter(b=>b.q.length).map(b=>`<option value="${b.id}" ${st.ui.qb==b.id?'selected':''}>${esc(b.t)} (${b.q.length})</option>`).join('')}</select></div>
 ${L.length?L.map(([b,x])=>quoteHTML(b,x)).join('')+(L.length>1?`<div class="row"><button type="button" class="ghost sm" id="kb-qall">Hammasini nusxalash (${L.length})</button></div>`:''):`<div class="empty">${all.length?'Topilmadi.':'Hali iqtibos yo‘q. Kitob o‘qiyotganda yoqqan jumlalarni shu yerga yozib boring.'}</div>`}`}
function addQuote(bid,tx,p){const b=bookOf(bid);tx=(tx||'').trim();if(!b||!tx){toast('Iqtibos matnini yozing');return false}b.q.push({id:uid(),tx,p:Math.max(0,Math.round(pnum(p)||0))||'',at:Date.now()});save();toast('Iqtibos saqlandi');return true}

/* ---------- statistika ---------- */
function drawStats(){const P=$('kb-p');const y=st.ui.y;const td=today();const ys=yearStats(st.books,st.ses,y);const g=goalOf(y);const cy=+td.slice(0,4);
 const dayN=y==cy?dayDiff(new Date(y,0,1),pd(td))+1:(y<cy?(new Date(y,11,31)-new Date(y,0,1))/864e5+1:0);const yLen=(new Date(y,11,31)-new Date(y,0,1))/864e5+1;const exp=g.b*dayN/yLen;const diff=ys.done-exp;
 const cm=st.ui.cm;const f=pd(cm+'-01');const mo=f.getMonth(),yy=f.getFullYear();const nd=new Date(yy,mo+1,0).getDate();const lead=(f.getDay()+6)%7;const dm=dayMap(st.ses,st.books);
 let hm=['Du','Se','Ch','Pa','Ju','Sh','Ya'].map(x=>`<span>${x}</span>`).join('');for(let i=0;i<lead;i++)hm+='<span></span>';let mDays=0,mP=0;
 for(let i=1;i<=nd;i++){const k=ds(new Date(yy,mo,i));const x=dm[k]||{p:0,m:0};const v=x.p+(x.m&&!x.p?x.m:0);if(v)mDays++;mP+=x.p;const l=!v?0:v<15?1:v<30?2:v<50?3:4;hm+=`<div class="${l?'l'+l:''}${k==td?' td':''}" title="${fdate(pd(k))}: ${x.p} bet${x.m?', '+fmtMin(x.m):''}" role="img" aria-label="${fdate(pd(k))}: ${x.p} bet${x.m?', '+fmtMin(x.m):''}">${i}</div>`}
 const mx=Math.max(1,...ys.mon);const gen={};st.books.filter(b=>b.st!='want').forEach(b=>gen[b.g||'Boshqa']=(gen[b.g||'Boshqa']||0)+1);const ge=Object.entries(gen).sort((a,b)=>b[1]-a[1]);const gmx=Math.max(1,...ge.map(x=>x[1]));
 const rated=st.books.filter(b=>b.rate);let totP=0,totA=0;st.ses.forEach(s=>{const b=bookOf(s.b);if(!b)return;if(b.fmt=='a')totA+=+s.min||0;else totP+=unitsOf(s,b)});
 P.innerHTML=`<div class="row between" style="margin-bottom:10px"><div class="row tight"><button type="button" class="ghost sm" data-y="-1" aria-label="Oldingi yil">‹</button><b style="font-size:20px">${y}-yil</b><button type="button" class="ghost sm" data-y="1" aria-label="Keyingi yil" ${y>=cy?'disabled':''}>›</button></div><button type="button" class="ghost sm" id="kb-goal">Maqsadni o‘zgartirish</button></div>
 <div class="grid g2"><div class="box"><div class="row between"><b>Kitoblar</b><span>${ys.done} / ${g.b}</span></div><div class="track" style="margin:8px 0"><i style="width:${Math.min(100,ys.done/Math.max(1,g.b)*100)}%"></i></div><div class="small ${diff>=0?'ok':'warn'}">${y==cy?(Math.abs(diff)<.5?'Reja bo‘yicha ketyapsiz':diff>0?`Rejadan ${num(diff,1)} kitob oldindasiz`:`Rejadan ${num(-diff,1)} kitob ortdasiz`):ys.done>=g.b?'Maqsad bajarilgan':''}</div></div>
  <div class="box"><div class="row between"><b>Sahifalar</b><span>${num(ys.pages)} / ${num(g.p)}</span></div><div class="track" style="margin:8px 0"><i style="width:${Math.min(100,ys.pages/Math.max(1,g.p)*100)}%"></i></div><div class="small muted">${dayN?'Kuniga o‘rtacha '+num(ys.pages/dayN,1)+' bet':''}${ys.audio?' · audio: '+fmtMin(ys.audio):''}</div></div></div>
 <div class="grid" style="margin:14px 0"><div class="stat hi"><small>Joriy seriya</small><b>${streak(st.ses,td)} kun</b></div><div class="stat"><small>Eng uzun seriya</small><b>${longest(st.ses)} kun</b></div><div class="stat"><small>Jami o‘qilgan</small><b>${num(totP)} bet</b><small>${totA?fmtMin(totA)+' audio':''}</small></div><div class="stat"><small>O‘rtacha baho</small><b>${rated.length?num(rated.reduce((a,b)=>a+b.rate,0)/rated.length,1)+' ★':'—'}</b><small>${rated.length} ta kitob</small></div></div>
 <div class="split"><div><div class="row between" style="max-width:400px;margin-bottom:8px"><button type="button" class="ghost sm" data-cm="-1" aria-label="Oldingi oy">‹</button><b>${cap(OYLAR[mo])} ${yy}</b><button type="button" class="ghost sm" data-cm="1" aria-label="Keyingi oy">›</button></div><div class="kb-hm">${hm}</div>
  <div class="row between" style="max-width:400px;margin-top:8px"><span class="small muted">${mDays} kun o‘qildi · ${num(mP)} bet</span><span class="kb-leg">kam <i style="background:var(--soft)"></i><i style="background:color-mix(in srgb,var(--ok) 25%,var(--soft))"></i><i style="background:color-mix(in srgb,var(--ok) 50%,var(--soft))"></i><i style="background:color-mix(in srgb,var(--ok) 75%,var(--soft))"></i><i style="background:var(--ok)"></i> ko‘p</span></div></div>
  <div><h3 style="margin-top:0">Janrlar bo‘yicha</h3>${ge.length?`<div class="bars">${ge.map(([k,v])=>`<div class="bar"><span>${esc(k)}</span><div><i style="width:${v/gmx*100}%"></i></div><span>${v}</span></div>`).join('')}</div>`:'<p class="muted">Ma’lumot yo‘q</p>'}</div></div>
 <h3>Oylar bo‘yicha sahifalar (${y})</h3><div class="bars">${ys.mon.map((v,i)=>`<div class="bar"><span>${cap(OYLAR[i])}${ys.dmon[i]?' · '+ys.dmon[i]+' kitob':''}</span><div><i style="width:${v/mx*100}%"></i></div><span>${num(v)}</span></div>`).join('')}</div>
 <h3>Holatlar</h3><div class="chips">${ST.map(([k,l,c])=>`<span class="chip"><span class="dotc" style="background:${c}"></span>${l}: ${st.books.filter(b=>b.st==k).length}</span>`).join('')}</div>
 <h3>${y}-yilda o‘qilganlar</h3>${ys.list.length?`<ul class="list">${ys.list.sort((a,b)=>a.fin<b.fin?1:-1).map(b=>`<li><span class="dotc" style="background:${esc(b.col)}"></span><span class="grow"><b>${esc(b.t)}</b> <span class="muted small">— ${esc(b.a)}</span></span>${stars(b.rate)}<span class="muted small">${fshort(pd(b.fin))}</span></li>`).join('')}</ul>`:'<p class="muted">Bu yil hali kitob tugatilmagan.</p>'}`}

/* ---------- hodisalar ---------- */
async function onClick(e){const t=e.target.closest('button');if(!t||!el.contains(t))return;const d=t.dataset;
 if(d.tab){setTab(d.tab);return}
 if(t.id=='kb-add'){const b=await bookForm(null);if(b){st.ui.tab='lib';st.ui.view=b.id;save();render()}return}
 if(d.open){st.ui.tab='lib';st.ui.view=d.open;save();render();window.scrollTo&&window.scrollTo(0,0);return}
 if(d.back){st.ui.view='';save();draw();return}
 if(d.f){st.ui.f=d.f;save();drawLib();return}
 if(d.begin){const b=bookOf(d.begin);applySt(b,'now');save();drawNow();toast('“'+b.t+'” o‘qilmoqda. Yoqimli mutolaa!');return}
 if(d.qlog){const b=bookOf(d.qlog);const inp=el.querySelector(`[data-ql="${d.qlog}"]`);const v=pnum(inp.value);if(!(v>0)){toast(b.fmt=='a'?'Daqiqani kiriting':'Sahifa raqamini kiriting');inp.focus();return}
  if(logSession(b,b.fmt=='a'?{min:v}:{to:v}))draw();return}
 if(d.plus){const b=bookOf(d.plus);const n=+d.n;const p=progress(b,st.ses);if(logSession(b,b.fmt=='a'?{min:n}:{from:p.pos,to:p.pos+n}))draw();return}
 if(d.tstart){if(st.tmr)return;st.tmr={b:d.tstart,at:Date.now()};save();draw();startTick();toast('Taymer boshlandi');return}
 if(d.tm=='x'){if(await confirmBox('Taymer bekor qilinsinmi? Vaqt yozilmaydi.','Bekor qilish',true)){st.tmr=null;save();stopTick();draw()}return}
 if(d.tm=='stop'){const tm=st.tmr;const b=tm&&bookOf(tm.b);if(!b){st.tmr=null;save();draw();return}const mins=Math.max(1,Math.round((Date.now()-tm.at)/60000));const p=progress(b,st.ses);
  const r=await modal('O‘qish seansi',`<p class="muted" style="margin-top:0">“${esc(b.t)}” — ${fmtMin(mins)}</p>${b.fmt=='a'?`<label class="f">Tinglangan daqiqa<input id="kbt-m" inputmode="numeric" value="${mins}"></label>`:`<div class="grid"><label class="f">Boshlangan bet<input id="kbt-f" inputmode="numeric" value="${p.pos}"></label><label class="f">Qaysi betda to‘xtadingiz?<input id="kbt-t" inputmode="numeric" value=""></label></div>`}`,
   [{label:'Davom etish',value:null,cls:'ghost'},{label:'Yozish',value:m=>b.fmt=='a'?{min:pnum(m.querySelector('#kbt-m').value)}:{from:pnum(m.querySelector('#kbt-f').value),to:pnum(m.querySelector('#kbt-t').value),min:mins}}],{enter:true,onOpen:m=>{const i=m.querySelector('#kbt-t');if(i)setTimeout(()=>i.focus(),0)}});
  if(!r)return;if(logSession(b,r)){st.tmr=null;save();stopTick();draw()}return}
 if(d.setst){const b=bookOf(st.ui.view);if(!b)return;applySt(b,d.setst);save();drawBook(b);toast('Holat: '+stOf(d.setst)[1]);return}
 if(d.rate){const b=bookOf(st.ui.view);if(!b)return;b.rate=b.rate==+d.rate?0:+d.rate;save();drawBook(b);return}
 if(d.edit){const b=bookOf(d.edit);if(await bookForm(b))drawBook(b);return}
 if(d.bdel){const i=st.books.findIndex(b=>b.id==d.bdel);if(i<0)return;const b=st.books[i];if(!await confirmBox(`“${b.t}” va uning barcha seanslari, iqtiboslari o‘chirilsinmi?`,'O‘chirish',true))return;
  const ses=st.ses.filter(s=>s.b==b.id);st.books.splice(i,1);st.ses=st.ses.filter(s=>s.b!=b.id);if(st.tmr&&st.tmr.b==b.id){st.tmr=null;stopTick()}st.ui.view='';save();draw();
  toast('Kitob o‘chirildi',{undo:()=>{st.books.splice(i,0,b);st.ses=st.ses.concat(ses);save();draw()}});return}
 if(t.id=='kb-slog'){const b=bookOf(st.ui.view);if(!b)return;const o={min:pnum($('kb-sm').value)||0,d:$('kb-sd').value||today()};if(b.fmt!='a'){o.from=pnum($('kb-sf').value)||0;o.to=pnum($('kb-stto').value)}if(logSession(b,o))drawBook(b);return}
 if(d.sdel){const i=st.ses.findIndex(s=>s.id==d.sdel);if(i<0)return;const old=st.ses.splice(i,1)[0];save();draw();toast('Seans o‘chirildi',{undo:()=>{st.ses.splice(i,0,old);save();draw()}});return}
 if(t.id=='kb-qadd'){if(addQuote(st.ui.view,$('kb-qt').value,$('kb-qp').value))drawBook(bookOf(st.ui.view));return}
 if(t.id=='kb-qadd2'){if(addQuote($('kb-qbk').value,$('kb-qt').value,$('kb-qp').value))drawQ();return}
 if(d.qc){const[bid,qid]=d.qc.split('|');const b=bookOf(bid);const x=b&&b.q.find(q=>q.id==qid);if(x)copy(quoteText(b,x),t);return}
 if(d.qd){const[bid,qid]=d.qd.split('|');const b=bookOf(bid);if(!b)return;const i=b.q.findIndex(q=>q.id==qid);if(i<0)return;const old=b.q.splice(i,1)[0];save();draw();toast('Iqtibos o‘chirildi',{undo:()=>{b.q.splice(i,0,old);save();draw()}});return}
 if(t.id=='kb-qall'){const all=[];st.books.forEach(b=>b.q.forEach(x=>{if(!st.ui.qb||b.id==st.ui.qb)all.push(quoteText(b,x))}));copy(all.join('\n\n'),t);return}
 if(t.id=='kb-exp'){const txt=ST.map(([k,l])=>{const L=st.books.filter(b=>b.st==k);return L.length?l+':\n'+L.map(b=>`• ${b.t} — ${b.a}${b.rate?' ('+'★'.repeat(b.rate)+')':''}${k=='now'?' — '+Math.round(progress(b,st.ses).pct)+'%':''}`).join('\n'):''}).filter(Boolean).join('\n\n');copy(txt,t);return}
 if(d.y){st.ui.y+= +d.y;save();drawStats();return}
 if(d.cm){const x=pd(st.ui.cm+'-01');x.setMonth(x.getMonth()+ +d.cm);st.ui.cm=ds(x).slice(0,7);save();drawStats();return}
 if(t.id=='kb-goal'){const y=st.ui.y;const g=goalOf(y);const r=await modal(y+'-yil maqsadi',`<div class="grid"><label class="f">Kitoblar soni<input id="kbg-b" inputmode="numeric" value="${g.b}"></label><label class="f">Sahifalar soni<input id="kbg-p" inputmode="numeric" value="${g.p}"></label></div><p class="muted small">Masalan, oyiga bitta kitob — yiliga 12 ta.</p>`,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>({b:Math.max(1,Math.round(pnum(m.querySelector('#kbg-b').value)||1)),p:Math.max(1,Math.round(pnum(m.querySelector('#kbg-p').value)||1))})}],{enter:true});
  if(r){st.goals[y]=r;save();drawStats();toast('Maqsad saqlandi')}}}
function onInput(e){const t=e.target;
 if(t.id=='kb-q'){st.ui.q=t.value;const p=t.selectionStart;drawLib();const n=$('kb-q');n.focus();n.setSelectionRange(p,p);saveD();return}
 if(t.id=='kb-qq'){st.ui.qq=t.value;const p=t.selectionStart;drawQ();const n=$('kb-qq');n.focus();n.setSelectionRange(p,p);return}
 if(t.id=='kb-rev'){const b=bookOf(st.ui.view);if(b){b.rev=t.value;saveD()}}}
function onChange(e){const t=e.target;if(t.id=='kb-sort'){st.ui.sort=t.value;save();drawLib()}if(t.id=='kb-qf'){st.ui.qb=t.value;save();drawQ()}}
function onKey(e){const t=e.target;if(e.key!='Enter')return;
 if(t.dataset&&t.dataset.ql){e.preventDefault();const b=el.querySelector(`[data-qlog="${t.dataset.ql}"]`);b&&b.click()}
 else if(t.id=='kb-stto'||t.id=='kb-sm'||t.id=='kb-sf'){e.preventDefault();$('kb-slog').click()}
 else if(t.id=='kb-qp'){e.preventDefault();($('kb-qadd')||$('kb-qadd2')).click()}
 else if(t.id=='kb-qt'&&(e.ctrlKey||e.metaKey)){e.preventDefault();($('kb-qadd')||$('kb-qadd2')).click()}}

FI.app('kitob',{
 init(sec){el=sec;st=load();save();render();el.addEventListener('click',onClick);el.addEventListener('input',onInput);el.addEventListener('change',onChange);el.addEventListener('keydown',onKey);
  el.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('#kb-tabs')&&(e.key=='ArrowRight'||e.key=='ArrowLeft')){const ks=TABS.map(x=>x[0]);const i=(ks.indexOf(st.ui.tab)+(e.key=='ArrowRight'?1:ks.length-1))%ks.length;setTab(ks[i]);$$('#kb-tabs button',el)[i].focus()}})},
 onShow(){visible=true;if(!el)return;st=load();render();startTick()},
 onHide(){visible=false;stopTick();if(st)save()},
 summary(){const s=st||load();if(s.tmr){const b=s.books.find(x=>x.id==s.tmr.b);if(b)return{value:clock((Date.now()-s.tmr.at)/1000),label:'O‘qilmoqda: '+b.t}}
  const y=today().slice(0,4);const ys=yearStats(s.books,s.ses,y);const g=s.goals[y]||{b:12};const n=s.books.filter(b=>b.st=='now').length;
  return{value:ys.done+' / '+g.b,label:'bu yil o‘qilgan kitob · '+n+' ta o‘qilmoqda · seriya '+streak(s.ses,today())+' kun'}},
 _t:{unitsOf,posOf,progress,pace,streak,longest,dayMap,yearStats,seed}
});
})();
