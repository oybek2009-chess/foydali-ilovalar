/* ====== Dorilar jadvali ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,dayDiff,num,pnum,uid,OYLAR,HK,HKs,cap,fdate,fshort,PAL,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const K='dori';
const FORMS={tabletka:['Tabletka','tabletka'],kapsula:['Kapsula','kapsula'],sirop:['Sirop','ml'],tomchi:['Tomchi','tomchi'],ukol:['Ukol (in’eksiya)','ukol'],surtma:['Surtma (malham)','marta']};
const FOOD={oldin:'ovqatdan oldin',keyin:'ovqatdan keyin',vaqtida:'ovqat vaqtida',farqsiz:'ovqatga bog‘liq emas'};
const WD=[1,2,3,4,5,6,0];/* Du…Ya */
const DUE=30;/* daqiqa: shu vaqt ichida “hozir”, keyin “kechikkan” */
const t2m=t=>{const m=String(t||'').match(/^(\d{1,2}):(\d{2})$/);return m&&+m[1]<24&&+m[2]<60?+m[1]*60+ +m[2]:null};
const m2t=m=>pad(Math.floor(m/60)%24)+':'+pad(m%60);
const unitOf=m=>(FORMS[m.form]||FORMS.tabletka)[1];

/* ---------- jadval mantig‘i ---------- */
function activeOn(m,d){if(m.pause||!m.start||d<m.start)return false;const e=m.end||{};
 if(e.type=='date'&&e.date&&d>e.date)return false;if(e.type=='days'&&e.days>0&&dayDiff(pd(m.start),pd(d))>=e.days)return false;return true}
function timesFor(m,d){if(!activeOn(m,d))return[];const s=m.sch||{};let L=[];
 if(s.type=='hours'){const ev=Math.max(1,Math.min(24,+s.every||8))*60;let t=t2m(s.first);if(t==null)t=480;for(;t<1440;t+=ev)L.push(m2t(t))}
 else{if(s.type=='week'&&!(s.days||[]).includes(pd(d).getDay()))return[];L=(s.times||[]).filter(x=>t2m(x)!=null)}
 return[...new Set(L)].sort()}
function dosesOn(meds,d){const R=[];meds.forEach(m=>timesFor(m,d).forEach(t=>R.push({m,t,d,key:m.id+'|'+d+'|'+t})));return R.sort((a,b)=>a.t.localeCompare(b.t)||a.m.n.localeCompare(b.m.n))}
const dueAt=x=>{const d=pd(x.d);d.setMinutes(t2m(x.t));return d.getTime()};
function status(x,log,now){const l=log[x.key];if(l&&(l.s=='ok'||l.s=='skip'))return l.s;if(l&&l.s=='snz'&&l.until>now)return'snz';
 const at=l&&l.s=='snz'?l.until:dueAt(x);return at>now?'kel':now-at<=DUE*6e4?'vaqt':'kech'}
function perDay(m){const s=m.sch||{};if(s.type=='hours'){const ev=Math.max(1,Math.min(24,+s.every||8))*60;let t=t2m(s.first);if(t==null)t=480;return Math.ceil((1440-t)/ev)}
 const n=(s.times||[]).filter(x=>t2m(x)!=null).length;return s.type=='week'?n*(s.days||[]).length/7:n}
function courseLeft(m,from){const e=m.end||{};if(e.type!='date'&&e.type!='days')return null;let n=0,d=pd(from);for(let i=0;i<400;i++){const k=ds(d);if(e.type=='date'&&k>e.date)break;if(e.type=='days'&&dayDiff(pd(m.start),d)>=e.days)break;n+=timesFor(m,k).length;d=addD(d,1)}return n}
function stockInfo(m,d){if(m.stock==null||m.stock==='')return null;const pd_=perDay(m)*(+m.per||1);const days=pd_>0?Math.floor(m.stock/pd_):Infinity;const need=courseLeft(m,d);
 const enough=need!=null&&m.stock>=need*(+m.per||1);return{days,low:!enough&&days<=(+m.low||5),enough,need}}
function adherence(meds,log,n,now){const end=new Date(now),R={exp:0,ok:0,skip:0,by:{}};
 for(let i=n-1;i>=0;i--){const d=ds(addD(end,-i));dosesOn(meds,d).forEach(x=>{if(dueAt(x)>now)return;const b=R.by[x.m.id]=R.by[x.m.id]||{exp:0,ok:0,skip:0};const s=(log[x.key]||{}).s;
  b.exp++;R.exp++;if(s=='ok'){b.ok++;R.ok++}else if(s=='skip'){b.skip++;R.skip++}})}
 R.pct=R.exp?R.ok/R.exp:null;Object.values(R.by).forEach(b=>b.pct=b.exp?b.ok/b.exp:null);return R}
function schTxt(m){const s=m.sch||{};if(s.type=='hours')return`har ${s.every} soatda, ${s.first} dan`;const t=(s.times||[]).join(', ');
 if(s.type=='week')return WD.filter(w=>(s.days||[]).includes(w)).map(w=>HKs[w]).join(', ')+' · '+t;return(s.times||[]).length==1?'kuniga 1 marta · '+t:`kuniga ${(s.times||[]).length} marta · ${t}`}
function courseTxt(m,d){const e=m.end||{};if(e.type=='days'){const k=dayDiff(pd(m.start),pd(d))+1;return k<1?`${fshort(pd(m.start))} dan boshlanadi`:k>e.days?'kurs tugagan':`${k}/${e.days}-kun`}
 if(e.type=='date'&&e.date)return d>e.date?'kurs tugagan':`${fshort(pd(e.date))} gacha`;return'doimiy'}

/* ---------- ma’lumot ---------- */
function base(){return{v:1,prof:[],cur:'',meds:[],log:{},set:{remind:false,notify:false,beep:true,snooze:15},ui:{tab:'bugun',day:'',per:7}}}
function seed(){const st=base(),t=pd(today()),D=k=>ds(addD(t,k));
 const a={id:uid(),n:'Men',col:PAL[1]},b={id:uid(),n:'Onam',col:PAL[8]};st.prof=[a,b];st.cur=a.id;
 const M=(pid,n,form,dose,food,sch,start,end,stock,o)=>Object.assign({id:uid(),pid,n,form,dose,per:dose,food,sch,start,end:end||{type:'none'},stock,low:5,note:'',pause:false},o||{});
 st.meds=[M(a.id,'Vitamin D3','kapsula',1,'vaqtida',{type:'times',times:['09:00']},D(-20),null,40),
  M(a.id,'Antibiotik (namuna)','kapsula',1,'keyin',{type:'hours',every:8,first:'07:00'},D(-3),{type:'days',days:7},9,{note:'Kursni oxirigacha ichish kerak'}),
  M(a.id,'Burun tomchisi','tomchi',2,'farqsiz',{type:'times',times:['08:00','20:00']},D(-1),{type:'days',days:5},null),
  M(b.id,'Qon bosimi dorisi','tabletka',1,'farqsiz',{type:'times',times:['08:00']},D(-60),null,6,{note:'Shifokor tayinlagan tartibda'}),
  M(b.id,'Omega-3','kapsula',1,'vaqtida',{type:'week',days:[1,3,5],times:['13:00']},D(-30),null,25),
  M(b.id,'Sirop (yo‘tal uchun)','sirop',5,'keyin',{type:'times',times:['09:00','14:00','21:00']},D(-2),{type:'date',date:D(4)},120)];
 let sd=7;const R=()=>(sd=(sd*9301+49297)%233280)/233280;const now=Date.now();
 for(let i=14;i>=0;i--){const d=D(-i);dosesOn(st.meds,d).forEach(x=>{if(dueAt(x)>now-35*6e4)return;const r=R();st.log[x.key]=r<.86?{s:'ok',at:dueAt(x)+Math.round(R()*20)*6e4}:r<.93?{s:'skip',at:dueAt(x)}:undefined;if(!st.log[x.key])delete st.log[x.key]})}
 return st}
function fix(st){const b=base();if(!Array.isArray(st.prof)||!st.prof.length)st.prof=[{id:uid(),n:'Men',col:PAL[1]}];if(!Array.isArray(st.meds))st.meds=[];if(!st.log||typeof st.log!='object')st.log={};
 st.set=Object.assign(b.set,st.set||{});st.ui=Object.assign(b.ui,st.ui||{});if(!st.prof.some(p=>p.id==st.cur))st.cur=st.prof[0].id;
 st.meds.forEach(m=>{if(!FORMS[m.form])m.form='tabletka';if(!FOOD[m.food])m.food='farqsiz';m.sch=Object.assign({type:'times',times:['08:00'],every:8,first:'08:00',days:[1,2,3,4,5]},m.sch||{});m.end=m.end||{type:'none'};if(!st.prof.some(p=>p.id==m.pid))m.pid=st.prof[0].id});return st}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=seed();S.set(K,n);return n}

/* ---------- holat ---------- */
let st=null,el=null,viewT=null,remT=null,ac=null,per=7;const fired=new Set();
const save=()=>S.set(K,st);
const prof=()=>st.prof.find(p=>p.id==st.cur)||st.prof[0];
const medsOf=pid=>st.meds.filter(m=>m.pid==pid);
const byId=id=>st.meds.find(m=>m.id==id);
const dayStr=()=>st.ui.day||today();
const doseTxt=m=>num(+m.dose||1)+' '+unitOf(m);
const pctTxt=p=>p==null?'—':Math.round(p*100)+'%';
const pctCol=p=>p==null?'var(--mut)':p>=.9?'var(--ok)':p>=.7?'var(--warn)':'var(--bad)';
const ST={ok:['Ichildi','ok'],skip:['O‘tkazib yuborildi','bad'],snz:['Kechiktirildi','warn'],kel:['Kutilmoqda','muted'],vaqt:['Vaqti keldi','acc'],kech:['Kechikdi','bad']};

/* ---------- ovoz va eslatma ---------- */
function ensureAC(){try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C()}if(ac.state=='suspended')ac.resume()}catch(e){return null}return ac}
function beep(){if(!ac||ac.state!='running')return;try{const t=ac.currentTime+.02;[[660,0],[880,.22],[660,.6],[880,.82]].forEach(([f,x])=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t+x);g.gain.exponentialRampToValueAtTime(.25,t+x+.02);g.gain.exponentialRampToValueAtTime(.0001,t+x+.2);o.connect(g);g.connect(ac.destination);o.start(t+x);o.stop(t+x+.22)})}catch(e){}}
/* Eslatma takti: foydalanuvchi eslatmani yoqqan bo‘lsa, sahifa ochiq turgan butun vaqt davomida (boshqa ilovaga o‘tilganda ham) har 20 soniyada yengil tekshiruv bajariladi. Sahifa yopilsa, eslatmalar ishlamaydi. */
function remCheck(){const s=st||S.get(K,null);if(!s||!s.set||!s.set.remind){remStop();return}const now=Date.now(),d=today(),log=s.log||{};let hit=false;
 (s.meds||[]).forEach(m=>{if(m.pause)return;timesFor(m,d).forEach(t=>{const x={m,t,d,key:m.id+'|'+d+'|'+t};const stt=status(x,log,now);if(stt!='vaqt')return;
  const l=log[x.key],fk=x.key+'|'+(l&&l.until||0);if(fired.has(fk))return;fired.add(fk);hit=true;
  const p=(s.prof||[]).find(p=>p.id==m.pid),title=(p&&s.prof.length>1?p.n+': ':'')+m.n,body=`${t} · ${doseTxt(m)}, ${FOOD[m.food]}`;let shown=false;
  if(s.set.notify&&window.Notification&&Notification.permission=='granted'&&document.visibilityState!='visible'){try{const n=new Notification('Dori vaqti: '+title,{body,tag:fk});n.onclick=()=>{window.focus();n.close()};shown=true}catch(e){}}
  if(!shown||document.visibilityState=='visible')toast(`Dori vaqti: ${title} — ${body}`,{ms:9000});if(s.set.beep)beep()})});
 if(hit&&el&&!el.hidden&&st&&st.ui.tab=='bugun'&&!document.querySelector('.modal'))rBody()}
function remStart(){if(!remT){remT=setInterval(remCheck,20000);setTimeout(remCheck,1500)}}
function remStop(){clearInterval(remT);remT=null}
/* brauzer ovozni faqat foydalanuvchi harakatidan keyin ruxsat beradi */
document.addEventListener('pointerdown',()=>{if(remT)ensureAC()},{passive:true});
(function(){const s=S.get(K,null);if(s&&s.set&&s.set.remind)remStart()})();

const CSS=`<style>
#dori .dr-disc{border-left:4px solid var(--warn);background:color-mix(in srgb,var(--warn) 11%,transparent);border-radius:10px;padding:10px 14px;font-size:14px;margin-bottom:14px}
#dori .dr-rem{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;border:1px solid var(--line);border-radius:12px;padding:10px 14px;margin-bottom:14px;font-size:14px}
#dori .dr-rem.on{border-color:var(--ok)}
#dori .dr-pf .chip i{width:10px;height:10px;border-radius:50%;display:inline-block}
#dori .dr-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:12px 0}
#dori .dr-dn{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:8px}
#dori .dr-dn b{min-width:150px;text-align:center}
#dori .dr-tl{list-style:none;padding:0;margin:0}
#dori .dr-ds{display:grid;grid-template-columns:62px minmax(0,1fr);gap:4px 12px;padding:10px 4px;border-bottom:1px solid var(--line);align-items:start}
#dori .dr-ds .t{font:600 20px/1.2 'Geist Mono',ui-monospace,monospace;font-variant-numeric:tabular-nums;padding-top:2px}
#dori .dr-ds .nm{border-left:4px solid var(--c);padding-left:10px}
#dori .dr-ds .nm b{display:block;font-size:17px;overflow-wrap:anywhere}
#dori .dr-ds .nm small{color:var(--mut);font-size:13px}
#dori .dr-ds .ac{grid-column:2;display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding-left:14px}
#dori .dr-ds.ok .t,#dori .dr-ds.skip .t{color:var(--mut)}
#dori .dr-ds.vaqt{background:var(--accs);border-radius:10px}
#dori .dr-b{font-size:13px;font-weight:600;border-radius:20px;padding:2px 10px;background:var(--soft)}
#dori .dr-b.ok{color:var(--ok)}#dori .dr-b.bad{color:var(--bad)}#dori .dr-b.warn{color:var(--warn)}#dori .dr-b.acc{background:var(--accb,var(--acc));color:#fff}
#dori .dr-mc{border:1px solid var(--line);border-left:5px solid var(--c);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:6px}
#dori .dr-mc.ps{opacity:.6}
#dori .dr-mc .row{gap:6px}
#dori .dr-low{color:var(--bad);font-weight:600}
#dori .dr-hm{display:grid;grid-template-columns:repeat(auto-fill,minmax(28px,1fr));gap:4px}
#dori .dr-hm i{aspect-ratio:1;border-radius:6px;display:grid;place-items:center;font-style:normal;font-size:11px;color:#fff}
@media(max-width:520px){#dori .dr-ds{grid-template-columns:52px minmax(0,1fr)}#dori .dr-ds .t{font-size:17px}#dori .dr-ds .ac{grid-column:1/-1;padding-left:0}}
.dr-m .dr-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}
.dr-m .dr-wd{display:flex;flex-wrap:wrap;gap:4px 12px}
</style>`;

function init(sec){el=sec;st=load();per=st.ui.per||7;
 el.innerHTML=CSS+`<div class="head"><div><h2>Dorilar jadvali</h2><p class="sub">Oila a’zolarining dorilari, qabul vaqtlari, zaxira va intizom.</p></div><div class="row tight"><button type="button" class="sm" data-a="new">+ Dori</button></div></div>
 <div class="dr-disc" role="note"><b>Diqqat:</b> bu ilova tibbiy maslahat bermaydi va faqat eslatma vositasi. Dori turi, dozasi va qabul tartibini faqat shifokor belgilaydi — har doim shifokor ko‘rsatmasiga amal qiling.</div>
 <div id="dr-rem"></div>
 <div class="chips dr-pf" id="dr-pf" role="group" aria-label="Oila a’zosi"></div>
 <div class="seg" id="dr-tabs" role="tablist" aria-label="Bo‘limlar" style="margin:14px 0">${[['bugun','Bugun'],['dori','Dorilar'],['hisobot','Hisobot']].map(([k,l])=>`<button type="button" role="tab" data-tab="${k}">${l}</button>`).join('')}</div>
 <div id="dr-body"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);
 render()}
function render(){if(!el)return;$$('#dr-tabs button').forEach(b=>{const on=b.dataset.tab==st.ui.tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});rRem();rProf();rBody()}
function rRem(){const s=st.set,np=window.Notification?Notification.permission:'none';
 $('dr-rem').innerHTML=`<div class="dr-rem${s.remind?' on':''}" role="status"><span>${s.remind?`<b class="ok">Eslatmalar yoqilgan</b> — ${s.notify&&np=='granted'?'bildirishnoma, ':''}${s.beep?'ovoz va ':''}xabar orqali.`:'<b>Eslatmalar o‘chiq.</b>'} <span class="muted">Eslatmalar faqat shu sahifa ochiq turganda ishlaydi.</span></span>
 <span class="row tight">${s.remind?`${np=='default'?'<button type="button" class="ghost sm" data-a="perm">Bildirishnomaga ruxsat</button>':''}<button type="button" class="ghost sm" data-a="remoff">O‘chirish</button>`:'<button type="button" class="sm" data-a="remon">Yoqish</button>'}</span></div>`}
function rProf(){$('dr-pf').innerHTML=st.prof.map(p=>`<button type="button" class="chip${p.id==st.cur?' on':''}" data-a="pf" data-id="${p.id}" aria-pressed="${p.id==st.cur}"><i style="background:${p.col}"></i>${esc(p.n)} <small class="muted">${medsOf(p.id).filter(m=>!m.pause).length}</small></button>`).join('')+`<button type="button" class="chip" data-a="padd">+ A’zo</button><button type="button" class="chip" data-a="pman" aria-label="A’zolarni boshqarish">Boshqarish</button>`}
function rBody(){const b=$('dr-body');if(!b)return;b.innerHTML=({bugun:vToday,dori:vMeds,hisobot:vRep}[st.ui.tab]||vToday)()}

function vToday(){const p=prof(),M=medsOf(p.id),d=dayStr(),now=Date.now(),L=dosesOn(M,d),isT=d==today();
 const S2=L.map(x=>status(x,st.log,now)),ok=S2.filter(s=>s=='ok').length,nx=L.find((x,i)=>S2[i]=='kel'||S2[i]=='vaqt'||S2[i]=='snz'),a7=adherence(M,st.log,7,now),low=M.filter(m=>{const s=stockInfo(m,today());return s&&s.low&&!m.pause});
 const dt=pd(d);
 return`<div class="dr-dn"><button type="button" class="ghost sm" data-a="day" data-n="-1" aria-label="Oldingi kun">‹</button><b>${isT?'Bugun, ':''}${fdate(dt)}</b><button type="button" class="ghost sm" data-a="day" data-n="1" aria-label="Keyingi kun">›</button>${isT?'':'<button type="button" class="ghost sm" data-a="day" data-n="0">Bugun</button>'}<span class="muted small">${HK[dt.getDay()]}</span></div>
 <div class="dr-st"><div class="stat hi"><small>${isT?'Bugun ichildi':'Ichilgan'}</small><b>${ok} / ${L.length}</b></div><div class="stat"><small>Keyingi doza</small><b>${nx?nx.t:'—'}</b><small>${nx?esc(nx.m.n):isT&&L.length?'bugungilar tugadi':''}</small></div>
 <div class="stat"><small>7 kunlik intizom</small><b style="color:${pctCol(a7.pct)}">${pctTxt(a7.pct)}</b><small>${a7.ok} / ${a7.exp} doza</small></div><div class="stat"><small>Tugayotgan dorilar</small><b class="${low.length?'bad':''}">${low.length}</b><small>${low.map(m=>esc(m.n)).join(', ')}</small></div></div>
 ${low.length?`<div class="dr-disc" style="border-color:var(--bad)">${low.map(m=>{const s=stockInfo(m,today());return`<b>${esc(m.n)}</b> tugayapti: ${num(m.stock)} ${unitOf(m)} qoldi (~${s.days} kunga). <button type="button" class="link" data-a="restock" data-id="${m.id}">Zaxira qo‘shish</button>`}).join('<br>')}</div>`:''}
 ${L.length?`<ul class="dr-tl" aria-label="Dozalar">${L.map((x,i)=>dRow(x,S2[i],now)).join('')}</ul>`:`<div class="empty">${M.length?'Bu kunda doza yo‘q.':`${esc(p.n)} uchun hali dori qo‘shilmagan. “+ Dori” tugmasini bosing.`}</div>`}`}
function dRow(x,s,now){const m=x.m,l=st.log[x.key],bd=ST[s];const fut=s=='kel'&&dueAt(x)-now>3*3600e3;
 const info=l&&l.at&&(s=='ok'||s=='skip')?` · ${new Date(l.at).toTimeString().slice(0,5)} da`:s=='snz'?` · ${new Date(l.until).toTimeString().slice(0,5)} gacha`:'';
 return`<li class="dr-ds ${s}" style="--c:${PAL[st.meds.indexOf(m)%PAL.length]}"><span class="t">${x.t}</span><div class="nm"><b>${esc(m.n)}</b><small>${doseTxt(m)} · ${FOOD[m.food]}${m.note?' · '+esc(m.note):''}</small></div>
 <div class="ac"><span class="dr-b ${bd[1]}">${bd[0]}${info}</span>${x.d>today()?'':s=='ok'||s=='skip'?`<button type="button" class="link" data-a="undo" data-k="${x.key}">Bekor qilish</button>`:
 `<button type="button" class="sm" data-a="take" data-k="${x.key}" data-id="${m.id}" ${fut?'title="Hali erta"':''}>Ichdim</button><button type="button" class="ghost sm" data-a="skip" data-k="${x.key}">O‘tkazib yubordim</button>${s=='vaqt'||s=='kech'||s=='snz'?`<button type="button" class="ghost sm" data-a="snz" data-k="${x.key}">Kechiktirish ${st.set.snooze} daq</button>`:''}`}</div></li>`}
function vMeds(){const p=prof(),M=medsOf(p.id),now=Date.now(),a30=adherence(M,st.log,30,now),d=today();
 return(M.length?`<div class="grid g2">${M.map(m=>{const si=stockInfo(m,d),b=a30.by[m.id];return`<div class="dr-mc${m.pause?' ps':''}" style="--c:${PAL[st.meds.indexOf(m)%PAL.length]}"><div class="row between"><b style="font-size:18px">${esc(m.n)}</b>${m.pause?'<span class="tag">to‘xtatilgan</span>':`<span class="tag acc">${courseTxt(m,d)}</span>`}</div>
 <span class="small">${FORMS[m.form][0]} · ${doseTxt(m)} · ${FOOD[m.food]}</span><span class="small muted">${schTxt(m)}</span>
 <span class="small">${si?`Zaxira: <b>${num(m.stock)} ${unitOf(m)}</b> · ${si.enough?'<span class="ok">kurs oxirigacha yetadi</span>':si.days==Infinity?'':`<span class="${si.low?'dr-low':''}">~${si.days} kunga yetadi${si.low?' — tugayapti!':''}</span>`}`:'<span class="muted">Zaxira hisoblanmaydi</span>'}</span>
 <span class="small">30 kunlik intizom: <b style="color:${pctCol(b&&b.pct)}">${pctTxt(b&&b.pct)}</b>${b?` <span class="muted">(${b.ok}/${b.exp})</span>`:''}</span>${m.note?`<span class="small muted">${esc(m.note)}</span>`:''}
 <div class="row"><button type="button" class="ghost sm" data-a="edit" data-id="${m.id}">Tahrirlash</button>${si?`<button type="button" class="ghost sm" data-a="restock" data-id="${m.id}">+ Zaxira</button>`:''}<button type="button" class="ghost sm" data-a="pause" data-id="${m.id}">${m.pause?'Davom ettirish':'To‘xtatish'}</button><button type="button" class="danger sm" data-a="del" data-id="${m.id}">O‘chirish</button></div></div>`}).join('')}</div>`:`<div class="empty">${esc(p.n)} uchun dori yo‘q.</div>`)+
 `<h3>Eslatma sozlamalari</h3><div class="grid g2"><label class="f">Kechiktirish, daqiqa<select id="dr-snz">${[5,10,15,30,60].map(v=>`<option${st.set.snooze==v?' selected':''}>${v}</option>`).join('')}</select></label>
 <div class="stack"><label class="ck"><input type="checkbox" id="dr-beep" ${st.set.beep?'checked':''}> Ovozli signal</label><label class="ck"><input type="checkbox" id="dr-ntf" ${st.set.notify?'checked':''}> Brauzer bildirishnomasi (ruxsat kerak)</label></div></div>
 <p class="muted small">Eslatmalar faqat sahifa ochiq turganda ishlaydi: brauzer yoki tab yopilsa, xabar kelmaydi. Muhim dorilar uchun telefon budilnigidan ham foydalaning.</p>`}
function vRep(){const p=prof(),M=medsOf(p.id),now=Date.now(),A=adherence(M,st.log,per,now);
 let hm='';for(let i=per-1;i>=0;i--){const d=ds(addD(new Date(now),-i)),L=dosesOn(M,d).filter(x=>dueAt(x)<=now),o=L.filter(x=>(st.log[x.key]||{}).s=='ok').length,pc=L.length?o/L.length:null;
  hm+=`<i style="background:${pc==null?'var(--soft2)':pctCol(pc)}" title="${fshort(pd(d))}: ${L.length?o+'/'+L.length:'doza yo‘q'}" aria-label="${fshort(pd(d))}: ${L.length?o+' / '+L.length:'doza yo‘q'}">${pd(d).getDate()}</i>`}
 return`<div class="seg" role="group" aria-label="Davr">${[7,14,30].map(n=>`<button type="button" data-a="per" data-n="${n}" class="${per==n?'on':''}">${n} kun</button>`).join('')}</div>
 <div class="dr-st"><div class="stat hi"><small>Umumiy intizom</small><b>${pctTxt(A.pct)}</b></div><div class="stat"><small>Ichilgan</small><b class="ok">${A.ok}</b></div><div class="stat"><small>O‘tkazilgan</small><b class="bad">${A.skip}</b></div><div class="stat"><small>Belgilanmagan</small><b>${A.exp-A.ok-A.skip}</b></div></div>
 <h3>Kunlar bo‘yicha</h3><div class="dr-hm">${hm}</div>
 <h3>Dorilar bo‘yicha</h3><div class="bars">${M.map(m=>{const b=A.by[m.id];return`<div class="bar"><span>${esc(m.n)}</span><div><i style="width:${b&&b.pct!=null?Math.round(b.pct*100):0}%;background:${pctCol(b&&b.pct)}"></i></div><b>${pctTxt(b&&b.pct)}</b></div>`}).join('')||'<p class="muted">Ma’lumot yo‘q.</p>'}</div>
 <div class="row" style="margin-top:16px"><button type="button" class="ghost" data-a="rcopy">Shifokor uchun hisobotni nusxalash</button></div>`}
function repText(){const p=prof(),M=medsOf(p.id),now=Date.now(),A=adherence(M,st.log,per,now);
 return`Dori qabul qilish hisoboti — ${p.n}\nDavr: so‘nggi ${per} kun (${fdate(addD(new Date(now),-(per-1)))} — ${fdate(new Date(now))})\nUmumiy intizom: ${pctTxt(A.pct)} (${A.ok}/${A.exp}, o‘tkazilgan: ${A.skip})\n\n`+
 M.map(m=>{const b=A.by[m.id];return`• ${m.n}: ${doseTxt(m)}, ${schTxt(m)}, ${FOOD[m.food]} — ${pctTxt(b&&b.pct)}${b?` (${b.ok}/${b.exp})`:''}${m.pause?' [to‘xtatilgan]':''}`}).join('\n')}

/* ---------- tahrirlash ---------- */
async function edit(m){const isNew=!m;m=m||{n:'',pid:st.cur,form:'tabletka',dose:1,per:1,food:'keyin',sch:{type:'times',times:['08:00','20:00'],every:8,first:'08:00',days:[1,3,5]},start:today(),end:{type:'none',date:'',days:7},stock:'',low:5,note:''};const s=m.sch,e=m.end;
 const v=await modal(isNew?'Yangi dori':'Dorini tahrirlash',`<div class="dr-m stack"><label class="f">Dori nomi<input id="drm-n" value="${esc(m.n)}" placeholder="Shifokor yozganidek"></label>
 <div class="dr-g"><label class="f">Kim uchun<select id="drm-p">${st.prof.map(p=>`<option value="${p.id}"${p.id==m.pid?' selected':''}>${esc(p.n)}</option>`).join('')}</select></label><label class="f">Shakli<select id="drm-f">${Object.entries(FORMS).map(([k,v])=>`<option value="${k}"${k==m.form?' selected':''}>${v[0]}</option>`).join('')}</select></label>
 <label class="f">Bir martalik doza<input id="drm-d" value="${esc(num(+m.dose||1))}" inputmode="decimal"></label><label class="f">Ovqatga nisbatan<select id="drm-o">${Object.entries(FOOD).map(([k,v])=>`<option value="${k}"${k==m.food?' selected':''}>${cap(v)}</option>`).join('')}</select></label></div>
 <label class="f">Qabul jadvali<select id="drm-t"><option value="times"${s.type=='times'?' selected':''}>Har kuni, aniq vaqtlarda</option><option value="hours"${s.type=='hours'?' selected':''}>Har N soatda</option><option value="week"${s.type=='week'?' selected':''}>Haftaning ma’lum kunlarida</option></select></label>
 <label class="f" id="drm-tw">Vaqtlar (vergul bilan)<input id="drm-ts" value="${esc((s.times||[]).join(', '))}" placeholder="08:00, 14:00, 20:00"></label>
 <div class="dr-g" id="drm-hw"><label class="f">Har necha soatda<input id="drm-ev" type="number" min="1" max="24" value="${s.every||8}" inputmode="numeric"></label><label class="f">Birinchi doza<input id="drm-fi" type="time" value="${s.first||'08:00'}"></label><span class="muted small" style="grid-column:1/-1">Har kuni birinchi dozadan boshlab yarim tungacha hisoblanadi (masalan, 8 soatda: 07:00, 15:00, 23:00).</span></div>
 <div id="drm-ww"><span class="muted small">Hafta kunlari</span><div class="dr-wd">${WD.map(w=>`<label class="ck"><input type="checkbox" data-wd="${w}" ${(s.days||[]).includes(w)?'checked':''}>${HKs[w]}</label>`).join('')}</div></div>
 <div class="dr-g"><label class="f">Boshlanish<input id="drm-s" type="date" value="${m.start}"></label><label class="f">Davomiyligi<select id="drm-e"><option value="none"${e.type=='none'?' selected':''}>Doimiy</option><option value="days"${e.type=='days'?' selected':''}>Necha kun</option><option value="date"${e.type=='date'?' selected':''}>Sanagacha</option></select></label>
 <label class="f" id="drm-ew1">Kunlar soni<input id="drm-ed" type="number" min="1" value="${e.days||7}" inputmode="numeric"></label><label class="f" id="drm-ew2">Tugash sanasi<input id="drm-et" type="date" value="${e.date||''}"></label></div>
 <div class="dr-g"><label class="f">Zaxira (ixtiyoriy)<input id="drm-k" value="${m.stock==null?'':esc(m.stock)}" inputmode="decimal" placeholder="masalan, 20"></label><label class="f">Ogohlantirish, kun<input id="drm-l" type="number" min="1" value="${m.low||5}" inputmode="numeric"></label></div>
 <label class="f">Izoh<input id="drm-x" value="${esc(m.note)}" placeholder="Masalan: suv bilan ichish"></label></div>`,
 [{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:M=>{const g=id=>M.querySelector(id).value;const k=g('#drm-k').trim();const dose=pnum(g('#drm-d'));
  return{n:g('#drm-n').trim(),pid:g('#drm-p'),form:g('#drm-f'),dose:dose>0?dose:1,per:dose>0?dose:1,food:g('#drm-o'),sch:{type:g('#drm-t'),times:g('#drm-ts').split(/[,;\s]+/).map(x=>x.replace('.',':')).filter(Boolean).map(x=>t2m(x)!=null?m2t(t2m(x)):x),every:+g('#drm-ev')||8,first:g('#drm-fi')||'08:00',days:[...M.querySelectorAll('[data-wd]:checked')].map(c=>+c.dataset.wd)},
   start:g('#drm-s')||today(),end:{type:g('#drm-e'),days:Math.max(1,+g('#drm-ed')||1),date:g('#drm-et')},stock:k===''?null:Math.max(0,pnum(k)||0),low:Math.max(1,+g('#drm-l')||5),note:g('#drm-x').trim()}}}],
 {onOpen(M){const sw=()=>{const t=M.querySelector('#drm-t').value,e=M.querySelector('#drm-e').value;M.querySelector('#drm-tw').hidden=t=='hours';M.querySelector('#drm-hw').hidden=t!='hours';M.querySelector('#drm-ww').hidden=t!='week';M.querySelector('#drm-ew1').hidden=e!='days';M.querySelector('#drm-ew2').hidden=e!='date'};
  M.querySelector('#drm-t').onchange=sw;M.querySelector('#drm-e').onchange=sw;sw()}});
 if(!v)return;const bad=v.sch.times.find(x=>t2m(x)==null);
 const err=!v.n?'Dori nomini kiriting':v.sch.type!='hours'&&(bad||!v.sch.times.length)?`Vaqt noto‘g‘ri: “${bad||''}”. Masalan: 08:00, 20:00`:v.sch.type=='week'&&!v.sch.days.length?'Kamida bitta hafta kunini tanlang':v.sch.type=='hours'&&!(v.sch.every>=1&&v.sch.every<=24)?'Soat oralig‘i 1 dan 24 gacha bo‘lsin':v.end.type=='date'&&(!v.end.date||v.end.date<v.start)?'Tugash sanasi boshlanishdan keyin bo‘lsin':'';
 if(err){toast(err,{ms:4000});return edit(Object.assign({},m,v,{id:m.id}))}
 if(isNew){st.meds.push(Object.assign({id:uid(),pause:false},v));toast('Dori qo‘shildi')}else{Object.assign(byId(m.id),v);toast('Saqlandi')}
 st.cur=v.pid;save();render()}
async function manProf(){await modal('Oila a’zolari',`<div class="dr-m"><ul class="list">${st.prof.map(p=>`<li><i class="dotc" style="background:${p.col}"></i><span style="flex:1">${esc(p.n)} <small class="muted">${medsOf(p.id).length} ta dori</small></span><button type="button" class="ghost sm" data-ren="${p.id}">Nomini o‘zgartirish</button>${st.prof.length>1?`<button type="button" class="x" data-pd="${p.id}" aria-label="${esc(p.n)}ni o‘chirish">×</button>`:''}</li>`).join('')}</ul><p class="muted small">A’zo o‘chirilsa, uning dorilari ham o‘chadi.</p></div>`,null,
 {onOpen(M){M.querySelector('.dr-m').onclick=async e=>{const r=e.target.closest('[data-ren]'),d=e.target.closest('[data-pd]');
  if(r){const p=st.prof.find(x=>x.id==r.dataset.ren);M.querySelector('.row.end button').click();const n=await promptBox('Yangi nom',p.n);if(n&&n.trim()){p.n=n.trim();save();render()}}
  if(d){const id=d.dataset.pd;st.meds=st.meds.filter(m=>m.pid!=id);st.prof=st.prof.filter(p=>p.id!=id);if(st.cur==id)st.cur=st.prof[0].id;save();d.closest('li').remove();render()}}}})}

/* ---------- hodisalar ---------- */
function setLog(k,v){const old=st.log[k],m=byId(k.split('|')[0]);const was=old&&old.s=='ok',now=v&&v.s=='ok';
 if(m&&m.stock!=null){if(now&&!was)m.stock=Math.max(0,+m.stock-(+m.per||1));if(was&&!now)m.stock=+m.stock+(+m.per||1)}
 if(v)st.log[k]=v;else delete st.log[k];save();return old}
async function onClick(e){ensureAC();const u=st.ui;const tb=e.target.closest('#dr-tabs [data-tab]');if(tb){u.tab=tb.dataset.tab;save();render();return}
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,k=b.dataset.k;
 if(a=='new')return edit(null);
 if(a=='pf'){st.cur=b.dataset.id;save();rProf();rBody();return}
 if(a=='padd'){const n=await promptBox('Yangi oila a’zosi','','Masalan: Otam');if(n&&n.trim()){const p={id:uid(),n:n.trim(),col:PAL[st.prof.length*3%PAL.length]};st.prof.push(p);st.cur=p.id;save();render()}return}
 if(a=='pman')return manProf();
 if(a=='day'){const n=+b.dataset.n;u.day=n?ds(addD(pd(dayStr()),n)):'';if(u.day==today())u.day='';rBody();return}
 if(a=='take'||a=='skip'){const old=setLog(k,{s:a=='take'?'ok':'skip',at:Date.now()});rBody();rProf();toast(a=='take'?'Belgilandi: ichildi':'O‘tkazib yuborildi deb belgilandi',{undo:()=>{setLog(k,old);rBody()}});return}
 if(a=='undo'){const old=setLog(k,null);rBody();toast('Belgi olib tashlandi',{undo:()=>{setLog(k,old);rBody()}});return}
 if(a=='snz'){setLog(k,{s:'snz',until:Date.now()+st.set.snooze*6e4});rBody();toast(`${st.set.snooze} daqiqadan keyin yana eslatiladi`+(st.set.remind?'':' (eslatmalar yoqilgan bo‘lsa)'));return}
 if(a=='remon'){st.set.remind=true;save();remStart();if(window.Notification&&Notification.permission=='default')await askPerm();else rRem();beep();toast('Eslatmalar yoqildi. Sahifani ochiq qoldiring.');return}
 if(a=='remoff'){st.set.remind=false;save();remStop();rRem();return}
 if(a=='perm'){await askPerm();return}
 if(a=='per'){per=u.per=+b.dataset.n;save();rBody();return}
 if(a=='rcopy'){copy(repText(),b);return}
 const m=byId(b.dataset.id);if(!m)return;
 if(a=='edit')return edit(m);
 if(a=='pause'){m.pause=!m.pause;save();rBody();rProf();toast(m.pause?'Dori to‘xtatildi':'Dori davom ettirildi');return}
 if(a=='restock'){const n=await promptBox(`${m.n}: qancha qo‘shildi (${unitOf(m)})?`,'','masalan, 20');const v=pnum(n);if(v>0){m.stock=(+m.stock||0)+v;save();rBody();toast(`Zaxira: ${num(m.stock)} ${unitOf(m)}`)}return}
 if(a=='del'){if(!await confirmBox(`“${m.n}” va uning tarixi o‘chirilsinmi?`,'O‘chirish',true))return;const i=st.meds.indexOf(m),lg={};Object.keys(st.log).forEach(x=>{if(x.startsWith(m.id+'|')){lg[x]=st.log[x];delete st.log[x]}});
  st.meds.splice(i,1);save();render();toast('O‘chirildi',{undo:()=>{st.meds.splice(i,0,m);Object.assign(st.log,lg);save();render()}})}}
async function askPerm(){if(!window.Notification){toast('Bu brauzer bildirishnomani qo‘llamaydi — ovoz va xabar ishlatiladi');return}
 try{const r=await Notification.requestPermission();st.set.notify=r=='granted';save();toast(r=='granted'?'Bildirishnomalar yoqildi':'Ruxsat berilmadi — ovoz va xabar ishlatiladi')}catch(e){}rRem();if(st.ui.tab=='dori')rBody()}
function onChange(e){const T=e.target;if(T.id=='dr-snz'){st.set.snooze=+T.value;save()}else if(T.id=='dr-beep'){st.set.beep=T.checked;save();rRem()}
 else if(T.id=='dr-ntf'){if(T.checked&&window.Notification&&Notification.permission!='granted'){askPerm();return}st.set.notify=T.checked&&!!window.Notification;save();rRem()}}
/* ma’lumotni tashqaridan o‘zgarishlarga moslash */
function prune(){const lim=ds(addD(new Date(),-120));let ch=false;Object.keys(st.log).forEach(k=>{if(k.split('|')[1]<lim){delete st.log[k];ch=true}});if(ch)save()}

FI.app('dori',{
 init(sec){init(sec);prune()},
 onShow(){if(!el)return;st=load();render();clearInterval(viewT);viewT=setInterval(()=>{if(st.ui.tab=='bugun'&&!document.querySelector('.modal')&&!(document.activeElement&&el.contains(document.activeElement)&&/INPUT|SELECT/.test(document.activeElement.tagName)))rBody()},60000)},
 /* ko‘rinish yangilash takti to‘xtaydi; eslatma takti (yoqilgan bo‘lsa) sahifa ochiq ekan ishlashda davom etadi */
 onHide(){clearInterval(viewT);viewT=null},
 summary(){const s=load(),p=s.prof.find(x=>x.id==s.cur)||s.prof[0],M=s.meds.filter(m=>m.pid==p.id),d=today(),now=Date.now(),L=dosesOn(M,d);
  const low=M.filter(m=>{const i=stockInfo(m,d);return i&&i.low&&!m.pause}).length;if(!L.length)return{value:'—',label:`${p.n}: bugun doza yo‘q`+(low?` · ${low} ta dori tugayapti`:'')};
  const S2=L.map(x=>status(x,s.log,now)),ok=S2.filter(x=>x=='ok').length,nx=L.find((x,i)=>['kel','vaqt','snz'].includes(S2[i]));
  return{value:ok+' / '+L.length,label:(s.prof.length>1?p.n+' · ':'')+(nx?`keyingisi ${nx.t} — ${nx.m.n}`:'bugungi dozalar tugadi')+(low?` · ${low} ta dori tugayapti`:'')}},
 _t:{t2m,m2t,activeOn,timesFor,dosesOn,status,perDay,courseLeft,stockInfo,adherence,schTxt,courseTxt,seed,fix,dueAt}
});
})();
