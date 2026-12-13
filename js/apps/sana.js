/* ====== Yosh va sana ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,addM,dayDiff,num,pnum,uid,OYLAR,HK,HKs,cap,fdate,fshort,toast,modal,confirmBox}=FI;
const KEY='sana2';
const TABS=[['yosh','Yosh'],['farq','Farq'],['qosh','Qo‘shish'],['ish','Ish kunlari'],['sanoq','Sanoq'],['kal','Kalendar']];
const FIXED=[[1,1,'Yangi yil'],[3,8,'Xalqaro xotin-qizlar kuni'],[3,21,'Navro‘z bayrami'],[5,9,'Xotira va qadrlash kuni'],[9,1,'Mustaqillik kuni'],[10,1,'O‘qituvchi va murabbiylar kuni'],[12,8,'Konstitutsiya kuni']];
const BURJ=[[1,20,'Qovg‘a','Dalv'],[2,19,'Baliqlar','Hut'],[3,21,'Qo‘y','Hamal'],[4,20,'Buzoq','Savr'],[5,21,'Egizaklar','Javzo'],[6,21,'Qisqichbaqa','Saraton'],[7,23,'Arslon','Asad'],[8,23,'Parizod','Sunbula'],[9,23,'Tarozi','Mezon'],[10,23,'Chayon','Aqrab'],[11,22,'O‘qotar','Qavs'],[12,22,'Tog‘ echkisi','Jaddi']];
const MUCHAL=['Sichqon','Sigir','Yo‘lbars','Quyon','Baliq (Ajdar)','Ilon','Ot','Qo‘y','Maymun','Tovuq','It','To‘ng‘iz'];
const UNITS=[['d','kun'],['w','hafta'],['m','oy'],['y','yil'],['wd','ish kuni']];
const PRESET_EV=[['Yangi yil','01-01'],['Navro‘z','03-21'],['Xotin-qizlar kuni','03-08'],['Xotira va qadrlash kuni','05-09'],['Mustaqillik kuni','09-01'],['O‘qituvchilar kuni','10-01'],['Konstitutsiya kuni','12-08']];

/* ---------- sof mantiq ---------- */
const dim=(y,m)=>new Date(y,m+1,0).getDate();
const isLeap=y=>(y%4==0&&y%100!=0)||y%400==0;
const okD=s=>typeof s=='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(pd(s));
const okT=s=>typeof s=='string'&&/^\d{2}:\d{2}$/.test(s);
function dt(s,t){const d=pd(s);if(okT(t)){const[h,m]=t.split(':').map(Number);d.setHours(h,m,0,0)}return d}
/* a<=b; kalendar bo‘yicha yil/oy/kun (+ qolgan ms) */
function ymd(a,b){let k=(b.getFullYear()-a.getFullYear())*12+(b.getMonth()-a.getMonth());if(addM(a,k)>b)k--;
  const M=addM(a,k);let d=dayDiff(M,b);let X=addD(M,d);if(X>b){d--;X=addD(M,d)}
  return{y:Math.floor(k/12),m:k%12,d,months:k,rest:b-X}}
function burj(m,d){let r=BURJ[11];for(const z of BURJ)if(m>z[0]||(m==z[0]&&d>=z[1]))r=z;return r}
const muchal=y=>MUCHAL[((y-2020)%12+12)%12];
function isoWeek(d){const t=new Date(d.getFullYear(),d.getMonth(),d.getDate());const mon=addD(t,-((t.getDay()+6)%7));const thu=addD(mon,3);const fy=thu.getFullYear();
  const j4=new Date(fy,0,4);const m1=addD(j4,-((j4.getDay()+6)%7));return{w:1+Math.round(dayDiff(m1,mon)/7),y:fy}}
const doy=d=>dayDiff(new Date(d.getFullYear(),0,1),d)+1;
function atYear(d,Y){return new Date(Y,d.getMonth(),Math.min(d.getDate(),dim(Y,d.getMonth())))}
function nextOcc(ev,t){const d0=pd(ev.d);if(!ev.y)return d0;let x=atYear(d0,t.getFullYear());if(dayDiff(t,x)<0)x=atYear(d0,t.getFullYear()+1);return x}
/* bayramlar: Map ds -> [nomlar] */
function holMap(y1,y2,cust,useFixed){const m=new Map();const add=(k,n)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(n)};
  for(let y=y1;y<=y2;y++){if(useFixed)FIXED.forEach(([mo,d,n])=>add(ds(new Date(y,mo-1,d)),n));
    (cust||[]).forEach(c=>{if(!okD(c.d))return;if(c.y)add(ds(atYear(pd(c.d),y)),c.n);else if(pd(c.d).getFullYear()==y)add(c.d,c.n)})}
  return m}
const isWeekend=(d,six)=>d.getDay()==0||(!six&&d.getDay()==6);
function workDays(a,b,opt){if(b<a){const t=a;a=b;b=t}let work=0,we=0,hd=0,total=0;const list=[],months=[];let mo=null;
  for(let d=new Date(a.getFullYear(),a.getMonth(),a.getDate());d<=b;d=addD(d,1)){total++;const k=ds(d);const h=opt.hol&&opt.hol.get(k);const w=isWeekend(d,opt.six);
    const mk=k.slice(0,7);if(!mo||mo.k!=mk){mo={k:mk,total:0,work:0};months.push(mo)}mo.total++;
    if(h)list.push({d:k,n:h,weekend:w});if(w)we++;else if(h)hd++;else{work++;mo.work++}}
  return{total,work,weekend:we,hol:hd,list,months}}
function addWork(date,n,opt){let d=new Date(date.getFullYear(),date.getMonth(),date.getDate());const step=n<0?-1:1;let c=0,guard=0;
  while(c<Math.abs(n)&&guard<200000){d=addD(d,step);guard++;if(!isWeekend(d,opt.six)&&!(opt.hol&&opt.hol.has(ds(d))))c++}return d}
function addUnit(d,n,u,opt){if(u=='d')return addD(d,n);if(u=='w')return addD(d,n*7);if(u=='m')return addM(d,n);if(u=='y')return addM(d,n*12);return addWork(d,n,opt)}

/* ---------- holat ---------- */
function defaults(){const t=pd(today());const y=t.getFullYear();
  return{tab:'yosh',b:S.get('birth',null)||'1995-05-14',bt:'',fa:today(),fta:'',fb:ds(new Date(y+1,0,1)),ftb:'',incl:false,
    qb:today(),qs:1,qn:30,qu:'d',wa:ds(new Date(y,t.getMonth(),1)),wb:ds(new Date(y,t.getMonth()+1,0)),six:false,wx:true,wh:8,
    cust:[{id:uid(),d:'2026-03-20',n:'Ramazon hayiti (taxminiy)',y:false},{id:uid(),d:'2026-05-27',n:'Qurbon hayiti (taxminiy)',y:false},{id:uid(),d:'2027-03-10',n:'Ramazon hayiti (taxminiy)',y:false},{id:uid(),d:'2027-05-16',n:'Qurbon hayiti (taxminiy)',y:false}],
    ev:[{id:uid(),n:'Yangi yil',d:y+'-01-01',y:true,p:true},{id:uid(),n:'Navro‘z',d:y+'-03-21',y:true,p:true},{id:uid(),n:'Ta’til',d:ds(addD(t,45)),y:false}],past:false,cy:y,cm:t.getMonth(),sel:today()}}
function load(){const d=defaults();const s=S.get(KEY,null);if(!s)return d;const st=Object.assign(d,s);
  if(!Array.isArray(st.cust))st.cust=[];if(!Array.isArray(st.ev))st.ev=[];if(!TABS.some(x=>x[0]==st.tab))st.tab='yosh';return st}

let st=null,el=null,live=null,visible=false;
const save=()=>S.set(KEY,st);
const hol=(y1,y2)=>holMap(y1,y2,st.cust,true);
const wopt=(y1,y2)=>({six:st.six,hol:st.wx?hol(y1,y2):null});
const fd=(d,wd)=>fdate(d,wd);
const daysTxt=n=>n==0?'bugun':n>0?num(n)+' kundan keyin':num(-n)+' kun oldin';
const fmtHM=ms=>{const h=Math.floor(ms/3.6e6),m=Math.floor(ms%3.6e6/6e4);return(h?h+' soat ':'')+(m||!h?m+' daqiqa':'')};

/* ---------- Yosh ---------- */
function rYosh(){const o=$('sn-yo');if(!okD(st.b)){o.innerHTML='<div class="empty">Tug‘ilgan sanangizni kiriting.</div>';return}
  const b=pd(st.b),now=new Date(),t=pd(today());
  if(b>t){o.innerHTML=`<div class="err">Tug‘ilgan sana kelajakda bo‘lishi mumkin emas. Tug‘ilishiga ${num(dayDiff(t,b))} kun qoldi.</div>`;return}
  const a=ymd(b,t),days=dayDiff(b,t);const bd=dt(st.b,st.bt);const isBd=a.m==0&&a.d==0;
  const nb=addM(b,12*(a.y+1)),left=dayDiff(t,nb),last=addM(b,12*a.y),span=dayDiff(last,nb);
  const z=burj(b.getMonth()+1,b.getDate()),my=b.getFullYear();
  const preNav=b.getMonth()<2||(b.getMonth()==2&&b.getDate()<21);
  const ms=[[1000,'d'],[5000,'d'],[10000,'d'],[15000,'d'],[20000,'d'],[25000,'d'],[30000,'d'],[1000,'w'],[2000,'w'],[3000,'w'],[500,'m'],[1e9,'s'],[2e9,'s']].map(([n,u])=>{
    const d=u=='d'?addD(b,n):u=='w'?addD(b,n*7):u=='m'?addM(b,n):new Date(bd.getTime()+n*1000);
    return{n,u,d,l:u=='d'?num(n)+' kun':u=='w'?num(n)+' hafta':u=='m'?num(n)+' oy':(n/1e9)+' milliard soniya'}}).sort((x,y)=>x.d-y.d);
  const nx=ms.find(m=>dayDiff(t,m.d)>=0);
  o.innerHTML=`${isBd?`<div class="sn-bd">Bugun tug‘ilgan kuningiz! ${a.y} yoshga to‘ldingiz — tabriklaymiz!</div>`:''}
  <div class="grid">
   <div class="stat hi" style="grid-column:1/-1"><small>Aniq yoshingiz</small><b class="sn-age">${a.y} yil ${a.m} oy ${a.d} kun</b></div>
   <div class="stat"><small>Jami oylar</small><b>${num(a.months)}</b><small>${a.d} kun ortiq</small></div>
   <div class="stat"><small>Jami haftalar</small><b>${num(Math.floor(days/7))}</b><small>${days%7} kun ortiq</small></div>
   <div class="stat"><small>Jami kunlar</small><b>${num(days)}</b></div>
   <div class="stat"><small>Jami soatlar</small><b id="sn-lh">—</b></div>
   <div class="stat"><small>Jami daqiqalar</small><b id="sn-lm">—</b></div>
   <div class="stat"><small>Jami soniyalar</small><b id="sn-ls">—</b><small>${st.bt?'jonli':'vaqt kiritilmagan — 00:00 deb olindi'}</small></div>
  </div>
  <div class="box stack" style="margin-top:14px"><div class="row between"><b>Keyingi tug‘ilgan kun</b><span class="tag acc">${a.y+1} yoshga to‘lasiz</span></div>
   <div class="row between"><span class="sn-l">${esc(fd(nb,true))}</span><span class="sn-l"><b>${left}</b> kun qoldi</span></div>
   <div class="track"><i style="width:${(span-left)/span*100}%"></i></div>
   <span class="muted tiny">Oxirgi tug‘ilgan kundan beri ${num(span-left)} kun o‘tdi (${Math.round((span-left)/span*100)}%).${b.getMonth()==1&&b.getDate()==29?' 29-fevralda tug‘ilganlar uchun kabisa bo‘lmagan yillarda 28-fevral olinadi (ba’zi hujjatlarda 1-mart).':''}</span>
   <button class="ghost sm" id="sn-bd2ev" type="button" style="align-self:flex-start">Sanoqqa «Tug‘ilgan kunim» sifatida qo‘shish</button></div>
  <div class="grid" style="margin-top:14px">
   <div class="stat"><small>Tug‘ilgan hafta kuni</small><b>${HK[b.getDay()]}</b><small>yilning ${doy(b)}-kuni, ${isoWeek(b).w}-hafta</small></div>
   <div class="stat"><small>Burj</small><b>${z[2]}</b><small>${z[3]}</small></div>
   <div class="stat"><small>Muchal yili</small><b>${muchal(my)}</b><small>${my}-yil</small></div>
   <div class="stat"><small>Tug‘ilgan yil</small><b>${my}</b><small>${isLeap(my)?'kabisa yili (366 kun)':'oddiy yil (365 kun)'}</small></div>
  </div>
  <p class="muted tiny">Muchal yili soddalashtirilgan holda kalendar yili bo‘yicha olindi. An’anaga ko‘ra u Navro‘zda (21-mart), Sharq taqvimida esa oy yangi yilida (yanvar oxiri – fevral) almashadi.${preNav?` Siz yilning boshida tug‘ilgansiz, shuning uchun muchalingiz <b>${muchal(my-1)}</b> deb ham hisoblanishi mumkin.`:''}</p>
  <h3>Yubileylar</h3>
  ${nx?`<p class="small">Keyingi yubiley: <b>${esc(nx.l)}</b> — ${esc(fd(nx.d,true))} (${daysTxt(dayDiff(t,nx.d))}).</p>`:''}
  <div class="scroll"><table><tr><th>Yubiley</th><th>Sana</th><th class="n">Bugundan</th></tr>${ms.map(m=>{const dd=dayDiff(t,m.d);return`<tr class="${m==nx?'sel':''}${dd<0?' sn-past':''}"><td>${esc(m.l)}</td><td>${esc(fd(m.d,true))}</td><td class="n">${dd<0?'o‘tgan':dd==0?'bugun':num(dd)+' kun'}</td></tr>`}).join('')}</table></div>`;
  liveTick()}
function liveTick(){if(!el||st.tab!='yosh'||!okD(st.b))return;const h=$('sn-lh');if(!h)return;const ms=Date.now()-dt(st.b,st.bt).getTime();if(ms<0)return;
  h.textContent=num(Math.floor(ms/3.6e6));$('sn-lm').textContent=num(Math.floor(ms/6e4));$('sn-ls').textContent=num(Math.floor(ms/1000))}

/* ---------- Farq ---------- */
function rFarq(){const o=$('sn-fo');if(!okD(st.fa)||!okD(st.fb)){o.innerHTML='<div class="empty">Ikkala sanani kiriting.</div>';return}
  let A=dt(st.fa,st.fta),B=dt(st.fb,st.ftb),neg=false;if(B<A){const x=A;A=B;B=x;neg=true}
  if(st.incl)B=addD(B,1);const r=ymd(A,B);const timed=okT(st.fta)||okT(st.ftb);
  const days=dayDiff(A,B),ms=B-A,whole=timed?Math.floor(ms/864e5):days;
  o.innerHTML=`${neg?'<p class="warn small">Ikkinchi sana birinchisidan oldin — farq musbat ko‘rinishda ko‘rsatildi.</p>':''}
  <div class="grid">
   <div class="stat hi" style="grid-column:1/-1"><small>Farq</small><b>${r.y?r.y+' yil ':''}${r.m||r.y?r.m+' oy ':''}${r.d} kun${timed&&r.rest?' '+fmtHM(r.rest):''}</b></div>
   <div class="stat"><small>Kunlar</small><b>${num(whole)}</b>${timed?`<small>${num(ms/864e5,2)} sutka</small>`:''}</div>
   <div class="stat"><small>Hafta va kun</small><b>${num(Math.floor(whole/7))} hf ${whole%7} kun</b></div>
   <div class="stat"><small>Oy va kun</small><b>${num(r.months)} oy ${r.d} kun</b></div>
   <div class="stat"><small>Soatlar</small><b>${num(Math.floor(ms/3.6e6))}</b></div>
   <div class="stat"><small>Daqiqalar</small><b>${num(Math.floor(ms/6e4))}</b></div>
   <div class="stat"><small>Soniyalar</small><b>${num(Math.floor(ms/1000))}</b></div>
  </div>
  <p class="small">${esc(fd(pd(st.fa),true))} → ${esc(fd(pd(st.fb),true))}${st.incl?' (oxirgi kun ham hisobga olingan)':''}.</p>
  <div class="row"><button class="ghost sm" id="sn-f2w" type="button">Shu oraliqdagi ish kunlari</button><button class="ghost sm" id="sn-fcp" type="button">Natijani nusxalash</button></div>`}

/* ---------- Qo‘shish ---------- */
function rQosh(){const o=$('sn-qo');$$('#sn-qs button',el).forEach(b=>b.classList.toggle('on',+b.dataset.s==st.qs));
  const n=Math.trunc(pnum(st.qn));if(!okD(st.qb)||!isFinite(n)){o.innerHTML='<div class="empty">Sana va sonni kiriting.</div>';return}
  if(Math.abs(n)>100000){o.innerHTML='<div class="err">Son juda katta.</div>';return}
  const base=pd(st.qb),y=base.getFullYear();const span=st.qu=='wd'?Math.ceil(Math.abs(n)/4/52)+2:0;
  const r=addUnit(base,st.qs*n,st.qu,wopt(y-span,y+span));const t=pd(today());const u=UNITS.find(x=>x[0]==st.qu);
  const clamp=(st.qu=='m'||st.qu=='y')&&r.getDate()!=base.getDate();
  o.innerHTML=`<div class="stat hi"><small>${esc(fd(base))} ${st.qs>0?'+':'−'} ${num(Math.abs(n))} ${u[1]}</small><b class="sn-age">${esc(fd(r))}</b><small>${HK[r.getDay()]} · yilning ${doy(r)}-kuni · ${isoWeek(r).w}-hafta</small></div>
  <p class="small">Bugundan: <b>${daysTxt(dayDiff(t,r))}</b>. Oraliq: ${num(Math.abs(dayDiff(base,r)))} kalendar kun.${clamp?' Oyda bunday kun yo‘qligi sababli oyning oxirgi kuni olindi.':''}${st.qu=='wd'?` Ish kunlari ${st.six?'6':'5'} kunlik hafta${st.wx?' va bayramlar':''} bo‘yicha («Ish kunlari» bo‘limi sozlamalari).`:''}</p>
  <div class="row"><button class="ghost sm" id="sn-q2b" type="button">Natijani boshlang‘ich sana qilish</button><button class="ghost sm" id="sn-q2ev" type="button">Sanoqqa qo‘shish</button></div>`}

/* ---------- Ish kunlari ---------- */
function rIsh(){const o=$('sn-io');$$('#sn-six button',el).forEach(b=>b.classList.toggle('on',(b.dataset.v=='6')==!!st.six));
  if(!okD(st.wa)||!okD(st.wb)){o.innerHTML='<div class="empty">Ikkala sanani kiriting.</div>';return}
  let a=pd(st.wa),b=pd(st.wb);if(b<a){const x=a;a=b;b=x}if(dayDiff(a,b)>366*60){o.innerHTML='<div class="err">Oraliq juda katta (60 yildan ortiq).</div>';return}
  const r=workDays(a,b,wopt(a.getFullYear(),b.getFullYear()));const wh=pnum(st.wh)>0?pnum(st.wh):8;
  o.innerHTML=`<div class="grid">
   <div class="stat hi"><small>Ish kunlari</small><b>${num(r.work)}</b><small>${num(r.work*wh)} ish soati</small></div>
   <div class="stat"><small>Jami kunlar</small><b>${num(r.total)}</b><small>ikkala chekka kun bilan</small></div>
   <div class="stat"><small>Dam olish kunlari</small><b>${num(r.weekend)}</b><small>${st.six?'yakshanba':'shanba va yakshanba'}</small></div>
   <div class="stat"><small>Bayram (ish kuniga to‘g‘ri kelgan)</small><b>${num(r.hol)}</b></div>
  </div>
  ${r.months.length>1?`<h3>Oylar bo‘yicha</h3><div class="scroll"><table><tr><th>Oy</th><th class="n">Kunlar</th><th class="n">Ish kunlari</th><th class="n">Soat</th></tr>${r.months.map(m=>{const[y,mm]=m.k.split('-').map(Number);return`<tr><td>${cap(OYLAR[mm-1])} ${y}</td><td class="n">${m.total}</td><td class="n">${m.work}</td><td class="n">${num(m.work*wh)}</td></tr>`}).join('')}</table></div>`:''}
  <h3>Oraliqdagi bayramlar</h3>${st.wx?(r.list.length?`<ul class="list">${r.list.map(h=>`<li><span class="sn-hd">${esc(fd(pd(h.d)))}</span><span class="grow">${h.n.map(esc).join(', ')}</span><span class="tag${h.weekend?'':' acc'}">${h.weekend?'dam olish kuniga to‘g‘ri keldi':HKs[pd(h.d).getDay()]}</span></li>`).join('')}</ul>`:'<p class="muted small">Bu oraliqda bayram yo‘q.</p>'):'<p class="muted small">Bayramlar hisobga olinmayapti.</p>'}`;
  rCust()}
function rCust(){const c=st.cust.slice().sort((x,y)=>x.d.localeCompare(y.d));
  $('sn-cl').innerHTML=c.length?c.map(h=>`<li><span class="sn-hd">${okD(h.d)?esc(h.y?fshort(pd(h.d))+' (har yili)':fd(pd(h.d))):'—'}</span><span class="grow">${esc(h.n)}</span><button class="x" data-cdel="${esc(h.id)}" aria-label="Bayramni o‘chirish">×</button></li>`).join(''):'<li class="muted small">Qo‘shimcha bayram yo‘q.</li>'}

/* ---------- Sanoq ---------- */
function evInfo(e,t){const x=nextOcc(e,t);const n=dayDiff(t,x);const age=e.y?x.getFullYear()-pd(e.d).getFullYear():0;return{x,n,age}}
function rSanoq(){const t=pd(today());$('sn-past').checked=!!st.past;
  const arr=st.ev.filter(e=>okD(e.d)).map(e=>Object.assign({e},evInfo(e,t))).filter(o=>st.past||o.n>=0).sort((a,b)=>(a.n<0)-(b.n<0)||(a.n>=0?a.n-b.n:b.n-a.n));
  const hidden=st.ev.filter(e=>okD(e.d)&&evInfo(e,t).n<0).length;
  $('sn-el').innerHTML=arr.length?arr.map(o=>{const n=o.n;const w=Math.floor(Math.abs(n)/7);
    return`<div class="sn-ev${n==0?' today':''}${n<0?' sn-past':''}"><div class="sn-evn"><b>${n==0?'Bugun':num(Math.abs(n))}</b><small>${n==0?'':n>0?'kun qoldi':'kun o‘tdi'}</small></div>
    <div class="grow"><b class="sn-evt">${esc(o.e.n)}</b><div class="muted small">${esc(fd(o.x,true))}${o.e.y?' · har yili'+(o.age>0&&!o.e.p?' · '+o.age+'-marta':''):''}</div>${Math.abs(n)>=7?`<div class="muted tiny">${w} hafta ${Math.abs(n)%7} kun${Math.abs(n)>=60?' · ≈ '+num(Math.abs(n)/30.44,1)+' oy':''}</div>`:''}</div>
    <button class="x" data-eed="${esc(o.e.id)}" aria-label="Tahrirlash" title="Tahrirlash"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round"/></svg></button><button class="x" data-edel="${esc(o.e.id)}" aria-label="O‘chirish">×</button></div>`}).join(''):`<div class="empty">${st.ev.length?'Kelgusi sanalar yo‘q.':'Hali sanoq yo‘q — yuqoridan qo‘shing.'}</div>`;
  $('sn-pastn').textContent=hidden?`(${hidden} ta)`:''}
async function evEdit(e,pre){const isNew=!e;e=e||{n:'',d:pre||today(),y:false};const box=document.createElement('div');box.className='stack';
  box.innerHTML=`<label class="f">Nomi<input id="sn-me-n" value="${esc(e.n)}" maxlength="80" autocomplete="off"></label><label class="f">Sana<input type="date" id="sn-me-d" value="${esc(e.d)}"></label><label class="ck"><input type="checkbox" id="sn-me-y" ${e.y?'checked':''}>Har yili takrorlansin</label>`;
  const r=await modal(isNew?'Yangi sanoq':'Sanoqni tahrirlash',box,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>({n:m.querySelector('#sn-me-n').value.trim(),d:m.querySelector('#sn-me-d').value,y:m.querySelector('#sn-me-y').checked})}],{enter:true});
  if(!r)return;if(!r.n||!okD(r.d)){toast('Nom va sanani to‘g‘ri kiriting');return}
  if(isNew)st.ev.push({id:uid(),n:r.n.slice(0,80),d:r.d,y:r.y});else Object.assign(e,{n:r.n.slice(0,80),d:r.d,y:r.y});save();rSanoq();toast(isNew?'Qo‘shildi':'Saqlandi')}
function addEv(n,d,y,p){if(st.ev.some(e=>e.n==n&&(e.d==d||(e.y&&y&&e.d.slice(5)==d.slice(5))))){toast('Bu sanoq allaqachon bor');return}st.ev.push({id:uid(),n,d,y,p:!!p});save();toast(`«${n}» sanoqqa qo‘shildi`);if(st.tab=='sanoq')rSanoq()}

/* ---------- Kalendar ---------- */
function rKal(){const y=st.cy,m=st.cm;$('sn-km').value=m;$('sn-ky').value=y;const t=today();
  const H=hol(y,y);const first=new Date(y,m,1);const off=(first.getDay()+6)%7;const start=addD(first,-off);
  const evs=new Map();st.ev.filter(e=>okD(e.d)).forEach(e=>{const d0=pd(e.d);const x=e.y?atYear(d0,y):d0;const k=ds(x);if(!evs.has(k))evs.set(k,[]);evs.get(k).push(e.n)});
  /* oy chegarasida yillik voqealar */
  if(m==11||m==0)st.ev.filter(e=>okD(e.d)&&e.y).forEach(e=>{[y-1,y+1].forEach(Y=>{const k=ds(atYear(pd(e.d),Y));if(!evs.has(k))evs.set(k,[]);if(!evs.get(k).includes(e.n))evs.get(k).push(e.n)})});
  const Hx=hol(y-1,y+1);
  let h='<div class="sn-cal" role="grid"><div class="sn-wk sn-hh">Hf</div>'+['Du','Se','Ch','Pa','Ju','Sh','Ya'].map((d,i)=>`<div class="sn-hh${i>4?' we':''}">${d}</div>`).join('');
  const rows=Math.ceil((off+dim(y,m))/7);
  for(let r=0;r<rows;r++){const mon=addD(start,r*7);h+=`<div class="sn-wk">${isoWeek(mon).w}</div>`;
    for(let i=0;i<7;i++){const d=addD(mon,i);const k=ds(d);const hn=Hx.get(k),en=evs.get(k);const out=d.getMonth()!=m;
      const cls=['sn-d',out?'out':'',k==t?'now':'',k==st.sel?'sel':'',isWeekend(d,false)?'we':'',hn?'hol':''].filter(Boolean).join(' ');
      h+=`<button type="button" class="${cls}" data-day="${k}" aria-label="${esc(fd(d,true))}${hn?', '+esc(hn.join(', ')):''}${en?', '+esc(en.join(', ')):''}"><span>${d.getDate()}</span>${en?'<i class="ev"></i>':''}</button>`}}
  h+='</div>';$('sn-kg').innerHTML=h;
  const list=[...H.entries()].filter(([k])=>+k.slice(5,7)==m+1).sort();
  const el2=[...evs.entries()].filter(([k])=>k.slice(0,7)==y+'-'+pad(m+1)).sort();
  $('sn-kl').innerHTML=(list.length||el2.length)?`<ul class="list">${list.map(([k,n])=>`<li><span class="dotc" style="background:var(--acc)"></span><span class="sn-hd">${pd(k).getDate()}-${OYLAR[m]}</span><span class="grow">${n.map(esc).join(', ')}</span></li>`).join('')}${el2.map(([k,n])=>`<li><span class="dotc" style="background:var(--info)"></span><span class="sn-hd">${pd(k).getDate()}-${OYLAR[m]}</span><span class="grow">${n.map(esc).join(', ')}</span></li>`).join('')}</ul>`:'<p class="muted small">Bu oyda bayram yoki saqlangan sana yo‘q.</p>';
  rDay()}
function rDay(){const o=$('sn-ki');if(!okD(st.sel)){o.innerHTML='';return}const d=pd(st.sel),t=pd(today());const y=d.getFullYear();const H=hol(y,y).get(st.sel);
  const ev=st.ev.filter(e=>okD(e.d)&&ds(e.y?atYear(pd(e.d),y):pd(e.d))==st.sel);const iw=isoWeek(d);const n=dayDiff(t,d);const left=(isLeap(y)?366:365)-doy(d);
  o.innerHTML=`<div class="box stack"><b class="sn-l">${esc(fd(d))}</b><div class="muted">${HK[d.getDay()]}${isWeekend(d,false)?' · dam olish kuni':''}</div>
   <div class="grid sn-mini"><div><small class="muted">Yilning kuni</small><br><b>${doy(d)}</b> <span class="muted tiny">(${left} kun qoldi)</span></div><div><small class="muted">ISO hafta</small><br><b>${iw.w}</b>${iw.y!=y?` <span class="muted tiny">(${iw.y})</span>`:''}</div><div><small class="muted">Bugundan</small><br><b>${n==0?'bugun':(n>0?'+':'−')+num(Math.abs(n))+' kun'}</b></div><div><small class="muted">Chorak</small><br><b>${Math.floor(d.getMonth()/3)+1}-chorak</b></div></div>
   ${H?`<div><span class="tag acc">Bayram</span> ${H.map(esc).join(', ')}</div>`:''}${ev.length?`<div><span class="tag">Sanoq</span> ${ev.map(e=>esc(e.n)).join(', ')}</div>`:''}
   <div class="row tight"><button class="ghost sm" id="sn-k2ev" type="button">Sanoqqa qo‘shish</button><button class="ghost sm" id="sn-k2f" type="button">Farqda ishlatish</button><button class="ghost sm" id="sn-k2q" type="button">Qo‘shishda ishlatish</button></div></div>`}

/* ---------- umumiy ---------- */
function showTab(){$$('#sn-tabs button',el).forEach(b=>{b.classList.toggle('on',b.dataset.t==st.tab);b.setAttribute('aria-selected',b.dataset.t==st.tab)});
  TABS.forEach(([k])=>{$('sn-p-'+k).hidden=k!=st.tab});render()}
function render(){({yosh:rYosh,farq:rFarq,qosh:rQosh,ish:rIsh,sanoq:rSanoq,kal:rKal})[st.tab]()}
function fill(){const v={'sn-b':st.b,'sn-bt':st.bt,'sn-fa':st.fa,'sn-fta':st.fta,'sn-fb':st.fb,'sn-ftb':st.ftb,'sn-qb':st.qb,'sn-qn':st.qn,'sn-qu':st.qu,'sn-wa':st.wa,'sn-wb':st.wb,'sn-wh':st.wh};
  for(const k in v){const i=$(k);if(i)i.value=v[k]==null?'':v[k]}$('sn-incl').checked=!!st.incl;$('sn-wx').checked=!!st.wx}
const BIND={'sn-b':'b','sn-bt':'bt','sn-fa':'fa','sn-fta':'fta','sn-fb':'fb','sn-ftb':'ftb','sn-qb':'qb','sn-qn':'qn','sn-qu':'qu','sn-wa':'wa','sn-wb':'wb','sn-wh':'wh'};

function css(){return`<style>
#sana .sn-tabs{margin-bottom:18px}
#sana .sn-in{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;align-items:end;margin-bottom:16px}
#sana .sn-age{font-size:clamp(22px,4vw,34px)}
#sana .sn-l{font-size:18px}
#sana .sn-bd{background:var(--accs);color:var(--acc2);border-radius:var(--r);padding:12px 16px;font-weight:600;margin-bottom:12px}
#sana tr.sn-past td{color:var(--mut)}
#sana .sn-hd{min-width:110px;font-variant-numeric:tabular-nums}
#sana .sn-ev{display:flex;gap:12px;align-items:center;border:1px solid var(--line);border-radius:var(--r);padding:10px 8px 10px 12px;margin-bottom:8px}
#sana .sn-ev.today{border-color:var(--acc);background:var(--accs)}
#sana .sn-ev.sn-past{opacity:.65}
#sana .sn-evn{min-width:74px;text-align:center;display:flex;flex-direction:column}
#sana .sn-evn b{font-size:26px;line-height:1.1;font-variant-numeric:tabular-nums}
#sana .sn-evn small{color:var(--mut);font-size:12px}
#sana .sn-evt{overflow-wrap:anywhere}
#sana .sn-kwrap{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:18px;align-items:start}
#sana .sn-cal{display:grid;grid-template-columns:28px repeat(7,minmax(0,1fr));gap:3px}
#sana .sn-hh{font-size:12px;color:var(--mut);text-align:center;padding:4px 0;font-weight:600}
#sana .sn-hh.we{color:var(--bad)}
#sana .sn-wk{font-size:11px;color:var(--mut);display:flex;align-items:center;justify-content:center;font-variant-numeric:tabular-nums}
#sana .sn-d{position:relative;background:var(--soft);color:var(--ink);font-weight:500;min-height:44px;padding:0;border-radius:8px;display:flex;align-items:center;justify-content:center;font-variant-numeric:tabular-nums;border:2px solid transparent}
#sana .sn-d:hover{background:var(--soft2)}
#sana .sn-d.out{opacity:.4}
#sana .sn-d.we span{color:var(--bad)}
#sana .sn-d.hol{background:var(--accs)}
#sana .sn-d.hol span{color:var(--acc2);font-weight:700}
#sana .sn-d.now{background:var(--ink)}
#sana .sn-d.now span{color:var(--bg)}
#sana .sn-d.sel{border-color:var(--acc)}
#sana .sn-d i.ev{position:absolute;bottom:5px;left:50%;width:6px;height:6px;margin-left:-3px;border-radius:50%;background:var(--info)}
#sana .sn-knav{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:12px}
#sana .sn-knav select{width:auto;flex:1 1 120px}
#sana .sn-knav input{width:96px;flex:0 0 96px}
#sana .sn-knav button.ghost{min-width:44px;padding:9px 10px}
#sana .sn-mini{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#sana .sn-leg{display:flex;flex-wrap:wrap;gap:12px;font-size:13px;color:var(--mut);margin-top:10px}
#sana .sn-leg span{display:inline-flex;gap:6px;align-items:center}
@media(max-width:900px){#sana .sn-kwrap{grid-template-columns:minmax(0,1fr)}}
@media(max-width:420px){#sana .sn-cal{grid-template-columns:22px repeat(7,minmax(0,1fr));gap:2px}#sana .sn-d{min-height:40px}#sana .sn-hd{min-width:90px}}
</style>`}

function init(root){el=root;st=load();const t=today();
  el.innerHTML=css()+`<div class="head"><div><h2>Yosh va sana</h2><p class="sub">Aniq yosh, sanalar farqi, ish kunlari, sanoqlar va kalendar — hammasi bir joyda.</p></div><button class="ghost" id="sn-now" type="button">Bugun: ${esc(fshort(pd(t)))}</button></div>
  <div class="seg sn-tabs" id="sn-tabs" role="tablist">${TABS.map(([k,n])=>`<button type="button" role="tab" data-t="${k}">${n}</button>`).join('')}</div>

  <div id="sn-p-yosh" role="tabpanel"><div class="sn-in"><label class="f">Tug‘ilgan sana<input type="date" id="sn-b" max="${t}"></label><label class="f">Tug‘ilgan vaqt (ixtiyoriy)<input type="time" id="sn-bt"></label></div><div id="sn-yo"></div></div>

  <div id="sn-p-farq" role="tabpanel" hidden>
   <div class="sn-in"><label class="f">Boshlanish sanasi<input type="date" id="sn-fa"></label><label class="f">Vaqt (ixtiyoriy)<input type="time" id="sn-fta"></label><button class="ghost" id="sn-fa-t" type="button">Bugun</button></div>
   <div class="sn-in"><label class="f">Tugash sanasi<input type="date" id="sn-fb"></label><label class="f">Vaqt (ixtiyoriy)<input type="time" id="sn-ftb"></label><button class="ghost" id="sn-fb-t" type="button">Bugun</button></div>
   <div class="row" style="margin-bottom:14px"><button class="ghost" id="sn-swap" type="button">Sanalarni almashtirish</button><label class="ck"><input type="checkbox" id="sn-incl">Oxirgi kunni ham qo‘shish</label><button class="ghost sm" id="sn-fclr" type="button">Vaqtlarni tozalash</button></div>
   <div id="sn-fo"></div></div>

  <div id="sn-p-qosh" role="tabpanel" hidden>
   <div class="sn-in"><label class="f">Boshlang‘ich sana<input type="date" id="sn-qb"></label><button class="ghost" id="sn-qb-t" type="button">Bugun</button></div>
   <div class="row" style="margin-bottom:12px"><div class="seg" id="sn-qs"><button type="button" data-s="1">+ Qo‘shish</button><button type="button" data-s="-1">− Ayirish</button></div>
    <input type="number" inputmode="decimal" id="sn-qn" aria-label="Son" style="flex:1 1 100px;max-width:160px"><select id="sn-qu" aria-label="Birlik" style="flex:1 1 140px;max-width:200px">${UNITS.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></div>
   <div class="chips" id="sn-qp" style="margin-bottom:14px">${[[7,'d'],[10,'d'],[30,'d'],[45,'d'],[90,'d'],[100,'d'],[2,'w'],[3,'m'],[6,'m'],[1,'y'],[5,'wd'],[20,'wd']].map(([n,u])=>`<button class="chip" type="button" data-qn="${n}" data-qu="${u}">${n} ${UNITS.find(x=>x[0]==u)[1]}</button>`).join('')}</div>
   <div id="sn-qo"></div></div>

  <div id="sn-p-ish" role="tabpanel" hidden>
   <div class="sn-in"><label class="f">Boshlanish<input type="date" id="sn-wa"></label><label class="f">Tugash<input type="date" id="sn-wb"></label><label class="f">Kunlik ish soati<input type="number" inputmode="decimal" id="sn-wh" min="1" max="24"></label></div>
   <div class="row" style="margin-bottom:8px"><div class="seg" id="sn-six"><button type="button" data-v="5">5 kunlik hafta</button><button type="button" data-v="6">6 kunlik hafta</button></div><label class="ck"><input type="checkbox" id="sn-wx">Bayramlarni chiqarib tashlash</label></div>
   <div class="chips" id="sn-wp" style="margin-bottom:14px"><button class="chip" type="button" data-wp="m0">Shu oy</button><button class="chip" type="button" data-wp="m1">Keyingi oy</button><button class="chip" type="button" data-wp="q">Shu chorak</button><button class="chip" type="button" data-wp="y">Shu yil</button><button class="chip" type="button" data-wp="ye">Yil oxirigacha</button></div>
   <div id="sn-io"></div>
   <details><summary>Bayramlar ro‘yxati va qo‘shimcha dam olish kunlari</summary>
    <p class="small">Doimiy bayramlar: ${FIXED.map(f=>f[1]+'-'+OYLAR[f[0]-1]+' ('+f[2]+')').join(', ')}.</p>
    <p class="muted small">Ramazon va Qurbon hayiti sanalari har yili oy taqvimi bo‘yicha o‘zgaradi — ularni rasmiy e’lon qilinganidan keyin qo‘shing. Hukumat qarori bilan ko‘chirilgan qo‘shimcha dam olish kunlarini ham shu yerga kiriting. Dam olish kuniga to‘g‘ri kelgan bayramning ko‘chirilishi avtomatik hisoblanmaydi.</p>
    <div class="sn-in"><label class="f">Sana<input type="date" id="sn-cd" value="${t}"></label><label class="f">Nomi<input id="sn-cn" maxlength="60" placeholder="Masalan: Ramazon hayiti" autocomplete="off"></label><label class="ck"><input type="checkbox" id="sn-cy">Har yili</label><button id="sn-cadd" type="button">Qo‘shish</button></div>
    <ul class="list" id="sn-cl"></ul></details></div>

  <div id="sn-p-sanoq" role="tabpanel" hidden>
   <div class="sn-in"><label class="f">Voqea nomi<input id="sn-en" maxlength="80" placeholder="Masalan: To‘y, imtihon, safar" autocomplete="off"></label><label class="f">Sana<input type="date" id="sn-ed" value="${ds(addD(pd(t),30))}"></label><label class="ck"><input type="checkbox" id="sn-ey">Har yili</label><button id="sn-eadd" type="button">Qo‘shish</button></div>
   <div class="row" style="margin-bottom:14px"><span class="small muted">Tayyor:</span><div class="chips">${PRESET_EV.map((p,i)=>`<button class="chip" type="button" data-pe="${i}">${p[0]}</button>`).join('')}</div></div>
   <label class="ck"><input type="checkbox" id="sn-past">O‘tgan sanalarni ham ko‘rsatish <span class="muted small" id="sn-pastn"></span></label>
   <div id="sn-el"></div></div>

  <div id="sn-p-kal" role="tabpanel" hidden>
   <div class="sn-kwrap"><div>
    <div class="sn-knav"><button class="ghost" id="sn-kpy" type="button" aria-label="Oldingi yil">«</button><button class="ghost" id="sn-kpm" type="button" aria-label="Oldingi oy">‹</button>
     <select id="sn-km" aria-label="Oy">${OYLAR.map((o,i)=>`<option value="${i}">${cap(o)}</option>`).join('')}</select><input type="number" inputmode="decimal" id="sn-ky" aria-label="Yil" min="1" max="9999">
     <button class="ghost" id="sn-knm" type="button" aria-label="Keyingi oy">›</button><button class="ghost" id="sn-kny" type="button" aria-label="Keyingi yil">»</button><button class="ghost" id="sn-kt" type="button">Bugun</button></div>
    <div id="sn-kg"></div>
    <div class="sn-leg"><span><span class="dotc" style="background:var(--ink)"></span>bugun</span><span><span class="dotc" style="background:var(--accs);border:1px solid var(--acc)"></span>bayram</span><span><span class="dotc" style="background:var(--info)"></span>saqlangan sana</span><span>Hf — ISO hafta raqami</span></div>
   </div><div class="stack"><div id="sn-ki"></div><div><b>Bu oyda</b><div id="sn-kl"></div></div></div></div></div>`;
  fill();showTab();

  el.addEventListener('input',e=>{const k=BIND[e.target.id];if(!k)return;st[k]=e.target.value;save();
    if(k=='b'){try{S.set('birth',st.b)}catch(x){}}render()});
  el.addEventListener('change',e=>{const t=e.target,id=t.id;
    if(id=='sn-incl'){st.incl=t.checked;save();rFarq()}else if(id=='sn-wx'){st.wx=t.checked;save();rIsh()}
    else if(id=='sn-past'){st.past=t.checked;save();rSanoq()}
    else if(id=='sn-km'){st.cm=+t.value;save();rKal()}else if(id=='sn-ky'){const y=Math.trunc(pnum(t.value));if(y>=1&&y<=9999){st.cy=y;save()}rKal()}
    else if(BIND[id]){fill()}});
  el.addEventListener('keydown',e=>{if(e.key=='Enter'&&(e.target.id=='sn-en'||e.target.id=='sn-ed')){e.preventDefault();$('sn-eadd').click()}if(e.key=='Enter'&&e.target.id=='sn-cn'){e.preventDefault();$('sn-cadd').click()}});
  el.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||!el.contains(b))return;const id=b.id,D=b.dataset;
    if(D.t&&b.closest('#sn-tabs')){st.tab=D.t;save();showTab();return}
    if(id=='sn-now'){st.tab='kal';st.cy=pd(today()).getFullYear();st.cm=pd(today()).getMonth();st.sel=today();save();showTab();return}
    if(id=='sn-fa-t'){st.fa=today();fill();save();rFarq()}else if(id=='sn-fb-t'){st.fb=today();fill();save();rFarq()}
    else if(id=='sn-swap'){[st.fa,st.fb]=[st.fb,st.fa];[st.fta,st.ftb]=[st.ftb,st.fta];fill();save();rFarq()}
    else if(id=='sn-fclr'){st.fta='';st.ftb='';fill();save();rFarq()}
    else if(id=='sn-f2w'){st.wa=st.fa<st.fb?st.fa:st.fb;st.wb=st.fa<st.fb?st.fb:st.fa;st.tab='ish';fill();save();showTab()}
    else if(id=='sn-fcp'){const o=$('sn-fo').querySelector('.stat.hi b');FI.copy(`${st.fa} → ${st.fb}: ${o?o.textContent:''}`,b)}
    else if(id=='sn-qb-t'){st.qb=today();fill();save();rQosh()}
    else if(D.s&&b.closest('#sn-qs')){st.qs=+D.s;save();rQosh()}
    else if(D.qn){st.qn=+D.qn;st.qu=D.qu;fill();save();rQosh()}
    else if(id=='sn-q2b'){const n=Math.trunc(pnum(st.qn));const base=pd(st.qb),y=base.getFullYear();const sp=st.qu=='wd'?Math.ceil(Math.abs(n)/4/52)+2:0;st.qb=ds(addUnit(base,st.qs*n,st.qu,wopt(y-sp,y+sp)));fill();save();rQosh()}
    else if(id=='sn-q2ev'){const n=Math.trunc(pnum(st.qn));const base=pd(st.qb),y=base.getFullYear();const sp=st.qu=='wd'?Math.ceil(Math.abs(n)/4/52)+2:0;evEdit(null,ds(addUnit(base,st.qs*n,st.qu,wopt(y-sp,y+sp))))}
    else if(D.v&&b.closest('#sn-six')){st.six=D.v=='6';save();rIsh()}
    else if(D.wp){const n=pd(today()),y=n.getFullYear(),m=n.getMonth();let a,z;
      if(D.wp=='m0'){a=new Date(y,m,1);z=new Date(y,m+1,0)}else if(D.wp=='m1'){a=new Date(y,m+1,1);z=new Date(y,m+2,0)}else if(D.wp=='q'){const q=Math.floor(m/3)*3;a=new Date(y,q,1);z=new Date(y,q+3,0)}else if(D.wp=='y'){a=new Date(y,0,1);z=new Date(y,11,31)}else{a=n;z=new Date(y,11,31)}
      st.wa=ds(a);st.wb=ds(z);fill();save();rIsh()}
    else if(id=='sn-cadd'){const d=$('sn-cd').value,n=$('sn-cn').value.trim();if(!okD(d)||!n){toast('Sana va nomni kiriting');return}st.cust.push({id:uid(),d,n:n.slice(0,60),y:$('sn-cy').checked});$('sn-cn').value='';save();rIsh();toast('Bayram qo‘shildi')}
    else if(D.cdel){const i=st.cust.findIndex(x=>x.id==D.cdel);if(i<0)return;const[it]=st.cust.splice(i,1);save();rIsh();toast(`«${it.n}» o‘chirildi`,{undo(){st.cust.splice(i,0,it);save();if(st.tab=='ish')rIsh()}})}
    else if(id=='sn-eadd'){const n=$('sn-en').value.trim(),d=$('sn-ed').value;if(!n||!okD(d)){toast('Nom va sanani kiriting');$('sn-en').focus();return}st.ev.push({id:uid(),n:n.slice(0,80),d,y:$('sn-ey').checked});$('sn-en').value='';save();rSanoq();toast('Sanoq qo‘shildi')}
    else if(D.pe){const p=PRESET_EV[+D.pe];addEv(p[0],pd(today()).getFullYear()+'-'+p[1],true,true)}
    else if(D.eed){const ev=st.ev.find(x=>x.id==D.eed);if(ev)evEdit(ev)}
    else if(D.edel){const i=st.ev.findIndex(x=>x.id==D.edel);if(i<0)return;const[it]=st.ev.splice(i,1);save();rSanoq();toast(`«${it.n}» o‘chirildi`,{undo(){st.ev.splice(i,0,it);save();if(st.tab=='sanoq')rSanoq()}})}
    else if(id=='sn-bd2ev'){addEv('Tug‘ilgan kunim',st.b,true)}
    else if(id=='sn-kpm'||id=='sn-knm'){const d=new Date(st.cy,st.cm+(id=='sn-kpm'?-1:1),1);st.cy=d.getFullYear();st.cm=d.getMonth();save();rKal()}
    else if(id=='sn-kpy'||id=='sn-kny'){st.cy=Math.min(9999,Math.max(1,st.cy+(id=='sn-kpy'?-1:1)));save();rKal()}
    else if(id=='sn-kt'){const n=pd(today());st.cy=n.getFullYear();st.cm=n.getMonth();st.sel=today();save();rKal()}
    else if(D.day){st.sel=D.day;const d=pd(D.day);if(d.getMonth()!=st.cm||d.getFullYear()!=st.cy){st.cy=d.getFullYear();st.cm=d.getMonth()}save();rKal();const s=el.querySelector(`.sn-d[data-day="${D.day}"]`);if(s)s.focus()}
    else if(id=='sn-k2ev'){evEdit(null,st.sel)}
    else if(id=='sn-k2f'){st.fb=st.sel;st.fa=today();st.tab='farq';fill();save();showTab()}
    else if(id=='sn-k2q'){st.qb=st.sel;st.tab='qosh';fill();save();showTab()}
  });
  el.addEventListener('keydown',e=>{const b=e.target.closest&&e.target.closest('.sn-d');if(!b)return;const map={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7};if(!(e.key in map))return;e.preventDefault();
    const d=addD(pd(b.dataset.day),map[e.key]);st.sel=ds(d);st.cy=d.getFullYear();st.cm=d.getMonth();save();rKal();const s=el.querySelector(`.sn-d[data-day="${st.sel}"]`);if(s)s.focus()});
}

FI.app('sana',{init,
  onShow(){visible=true;if(!st)return;render();clearInterval(live);live=setInterval(()=>{if(visible&&st.tab=='yosh'&&!document.hidden)liveTick()},1000)},
  onHide(){visible=false;clearInterval(live);live=null},
  summary(){const s=st||S.get(KEY,null);const b=(s&&s.b)||S.get('birth',null);const t=pd(today());
    const ev=s&&Array.isArray(s.ev)?s.ev.filter(e=>okD(e.d)).map(e=>({n:e.n,k:dayDiff(t,nextOcc(e,t))})).filter(x=>x.k>=0).sort((a,c)=>a.k-c.k)[0]:null;
    if(okD(b)&&pd(b)<=t){const a=ymd(pd(b),t);const left=dayDiff(t,addM(pd(b),12*(a.y+1)));return{value:a.y+' yosh',label:(a.m==0&&a.d==0?'bugun tug‘ilgan kuningiz!':'tug‘ilgan kungacha '+left+' kun')+(ev?' · '+ev.n+': '+ev.k+' kun':'')}}
    if(ev)return{value:ev.k+' kun',label:ev.n+' gacha'};return{value:'—',label:'tug‘ilgan sanani kiriting'}},
  _t:{ymd,burj,muchal,isoWeek,doy,nextOcc,holMap,workDays,addWork,addUnit,isLeap,atYear}});
})();
