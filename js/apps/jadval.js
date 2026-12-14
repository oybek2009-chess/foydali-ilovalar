/* ====== Dars jadvali ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,addM,dayDiff,num,uid,OYLAR,HK,HKs,cap,fdate,fshort,PAL,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const KEY='jadval';
const TYPES=[['maruza','Ma’ruza'],['amaliyot','Amaliyot'],['seminar','Seminar'],['lab','Laboratoriya'],['dars','Dars']];
const VIEWS=[['bugun','Bugun'],['hafta','Hafta'],['fanlar','Fanlar'],['vazifa','Vazifalar'],['soz','Sozlamalar']];
const ORDER=[1,2,3,4,5,6,0];
const WN={toq:['Toq hafta','Juft hafta'],surat:['Surat','Maxraj'],raqam:['1-hafta','2-hafta']};
const HWF=[['open','Bajarilmagan'],['late','Muddati o‘tgan'],['done','Bajarilgan'],['all','Hammasi']];

/* ---------- sof mantiq ---------- */
const toMin=s=>{const[h,m]=String(s).split(':').map(Number);return h*60+(m||0)};
const fromMin=m=>{m=((Math.round(m)%1440)+1440)%1440;return pad(Math.floor(m/60))+':'+pad(m%60)};
const okT=s=>typeof s=='string'&&/^\d{2}:\d{2}$/.test(s);
const okD=s=>typeof s=='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(pd(s));
const wdM=d=>(d.getDay()+6)%7;
const monday=d=>addD(new Date(d.getFullYear(),d.getMonth(),d.getDate()),-wdM(d));
const typeL=k=>(TYPES.find(t=>t[0]==k)||['',''])[1];
function genPeriods(start,len,brk,count,bigAfter,bigLen){const out=[];let t=toMin(start);for(let i=0;i<count;i++){out.push({s:fromMin(t),e:fromMin(t+len)});t+=len+(bigAfter&&i+1==bigAfter?bigLen:brk)}return out}
const PRESET={school:{periods:()=>genPeriods('08:00',45,5,7,3,20),days:[1,2,3,4,5,6],weeks:1,type:'dars'},
  uni:{periods:()=>[['08:30','09:50'],['10:00','11:20'],['11:30','12:50'],['13:30','14:50'],['15:00','16:20'],['16:30','17:50']].map(([s,e])=>({s,e})),days:[1,2,3,4,5,6],weeks:2,type:'maruza'}};
function weekIdx(tt,date){if(tt.weeks!=2)return 0;const n=Math.floor(dayDiff(monday(pd(tt.ref)),monday(date))/7);return((n%2)+2)%2}
const ck=(w,d,p)=>w+'-'+d+'-'+p;
const subOf=(tt,id)=>tt.subjects.find(s=>s.id==id);
function lessonsOn(tt,date){if(!tt.days.includes(date.getDay()))return[];const w=weekIdx(tt,date),d=date.getDay();const out=[];
  tt.periods.forEach((p,i)=>{const c=tt.cells[ck(w,d,i)];const sub=c&&subOf(tt,c.sid);if(sub)out.push({i,s:p.s,e:p.e,sm:toMin(p.s),em:toMin(p.e),sub,c,room:c.room||sub.room,type:c.type||sub.type,teacher:sub.teacher})});return out}
function findNext(tt,now,skipToday){const t0=new Date(now.getFullYear(),now.getMonth(),now.getDate()),mins=now.getHours()*60+now.getMinutes()+now.getSeconds()/60;
  for(let k=skipToday?1:0;k<=21;k++){const d=addD(t0,k);const L=lessonsOn(tt,d).filter(l=>k>0||l.sm>mins);if(L.length)return{date:d,l:L[0],k}}return null}
function nowState(tt,now){const L=lessonsOn(tt,now),t=now.getHours()*60+now.getMinutes()+now.getSeconds()/60;
  if(!L.length)return{state:'free',L,next:findNext(tt,now,true)};
  for(let j=0;j<L.length;j++){const l=L[j];
    if(t>=l.sm&&t<l.em)return{state:'lesson',L,cur:l,j,next:L[j+1]||null,prog:(t-l.sm)/(l.em-l.sm),left:(l.em-t)*60};
    if(t<l.sm){const prev=L[j-1];return{state:prev?'break':'before',L,next:l,j,left:(l.sm-t)*60,prog:prev?(t-prev.em)/Math.max(1,l.sm-prev.em):0}}}
  return{state:'done',L,next:findNext(tt,now,true)}}
function weekHours(tt){const r={};tt.subjects.forEach(s=>r[s.id]={w:[0,0],min:[0,0]});const W=tt.weeks==2?[0,1]:[0];
  W.forEach(w=>tt.days.forEach(d=>tt.periods.forEach((p,i)=>{const c=tt.cells[ck(w,d,i)];if(c&&r[c.sid]){r[c.sid].w[w]++;r[c.sid].min[w]+=Math.max(0,toMin(p.e)-toMin(p.s))}})));
  Object.values(r).forEach(x=>{x.avg=tt.weeks==2?(x.w[0]+x.w[1])/2:x.w[0];x.avgMin=tt.weeks==2?(x.min[0]+x.min[1])/2:x.min[0]});return r}
function nextLessonDate(tt,sid,from){for(let k=1;k<=28;k++){const d=addD(from,k);if(lessonsOn(tt,d).some(l=>l.sub.id==sid))return ds(d)}return ds(addD(from,1))}
const fmtLeft=sec=>{sec=Math.max(0,Math.round(sec));const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return h?h+' soat '+m+' daqiqa':pad(m)+':'+pad(s)};
const fmtMin=m=>{m=Math.round(m);const h=Math.floor(m/60);return(h?h+' soat ':'')+(m%60||!h?m%60+' daqiqa':'')};
function dueLabel(d,t){const n=dayDiff(pd(t||today()),pd(d));return n==0?'bugun':n==1?'ertaga':n==-1?'kecha':n>1?n+' kundan so‘ng':(-n)+' kun oldin'}
function ttText(tt){const L=[tt.name.toUpperCase(),''];const W=tt.weeks==2?[0,1]:[0];const wn=WN[tt.wn]||WN.toq;
  W.forEach(w=>{if(tt.weeks==2)L.push('== '+wn[w]+' ==');ORDER.filter(d=>tt.days.includes(d)).forEach(d=>{const rows=[];tt.periods.forEach((p,i)=>{const c=tt.cells[ck(w,d,i)],s=c&&subOf(tt,c.sid);if(!s)return;
    const ex=[typeL(c.type||s.type),c.room||s.room,s.teacher].filter(Boolean).join(', ');rows.push(`  ${i+1}. ${p.s}–${p.e}  ${s.name}${ex?' ('+ex+')':''}${c.note?' — '+c.note:''}`)});
    L.push(HK[d]+':');L.push(...(rows.length?rows:['  dars yo‘q']));L.push('')})});return L.join('\n').trim()}
FI._jd={toMin,fromMin,genPeriods,weekIdx,lessonsOn,findNext,nowState,weekHours,nextLessonDate,fmtLeft,dueLabel,ttText,monday};

/* ---------- namuna ---------- */
function mkTT(name,kind,o){const P=PRESET[kind]||PRESET.school;return Object.assign({id:uid(),name,kind,days:P.days.slice(),periods:P.periods(),weeks:P.weeks,ref:ds(monday(pd(today()))),wn:kind=='uni'?'surat':'toq',
  subjects:[],cells:{},hw:[],show:{teacher:kind=='uni',room:true,type:kind=='uni'}},o||{})}
function sample(){const t=pd(today());
  const sch=mkTT('Maktab (9-sinf)','school');const S1=[['Ona tili','Ona t.','Karimova D.','12'],['Adabiyot','Adab.','Karimova D.','12'],['Algebra','Alg.','Rahimov B.','21'],['Geometriya','Geom.','Rahimov B.','21'],['Ingliz tili','Ingl.','Yusupova M.','31'],['Rus tili','Rus t.','Petrova A.','33'],['Fizika','Fiz.','Toshmatov S.','24'],['Kimyo','Kim.','Aliyeva N.','26'],['Biologiya','Bio.','Aliyeva N.','26'],['Tarix','Tar.','Nazarov O.','15'],['Geografiya','Geog.','Nazarov O.','15'],['Informatika','Inf.','Saidov J.','Kompyuter xonasi'],['Jismoniy tarbiya','Jis. t.','Qodirov U.','Sport zal']];
  sch.subjects=S1.map(([name,short,teacher,room],i)=>({id:'s'+i,name,short,teacher,room:room.length<4?room+'-xona':room,type:'dars',color:PAL[i%PAL.length]}));
  const plan={1:[0,2,4,6,9,12],2:[1,3,5,7,11],3:[0,2,8,4,10,6],4:[1,2,6,9,12],5:[0,3,4,7,11,8],6:[2,5,10,1]};
  Object.entries(plan).forEach(([d,a])=>a.forEach((si,p)=>sch.cells[ck(0,d,p)]={sid:'s'+si,room:'',note:'',type:''}));
  sch.cells[ck(0,3,5)].note='Laboratoriya ishi';
  const nx=sid=>nextLessonDate(sch,sid,t);
  sch.hw=[{sid:'s2',text:'§12, 245–250-misollar',date:nx('s2')},{sid:'s4',text:'Unit 5: yangi so‘zlarni yodlash, 3-mashq',date:nx('s4')},{sid:'s1',text:'«O‘tkan kunlar» 5–7-boblarni o‘qish',date:nx('s1')},{sid:'s6',text:'Laboratoriya hisobotini yozish',date:ds(addD(t,-1)),done:false},{sid:'s9',text:'Amir Temur davri bo‘yicha taqdimot',date:ds(addD(t,-3)),done:true}]
   .map(h=>Object.assign({id:uid(),done:false,created:Date.now()},h));
  const uni=mkTT('Universitet (2-kurs)','uni');const S2=[['Oliy matematika','Oliy mat.','prof. Xasanov R.','A-305','maruza'],['Dasturlash asoslari','Dastur.','Ismoilov T.','B-210','lab'],['Fizika','Fizika','dots. Umarova L.','A-112','maruza'],['Ingliz tili','Ingliz','Smith J.','C-404','amaliyot'],['Falsafa','Falsafa','Mirzayev A.','A-201','seminar'],['Ma’lumotlar bazasi','MB','Ergashev K.','B-215','lab'],['Diskret matematika','Diskret','Hamidova S.','A-307','maruza']];
  uni.subjects=S2.map(([name,short,teacher,room,type],i)=>({id:'u'+i,name,short,teacher,room,type,color:PAL[(i+1)%PAL.length]}));
  const up=[[1,0,'u0'],[1,1,'u0','amaliyot'],[1,2,'u3'],[2,0,'u1'],[2,1,'u1'],[2,2,'u2'],[3,1,'u6'],[3,2,'u4'],[4,0,'u2','lab','B-101'],[4,1,'u5'],[4,2,'u5'],[5,0,'u0'],[5,1,'u3'],[6,0,'u4']];
  up.forEach(([d,p,sid,type,room])=>{uni.cells[ck(0,d,p)]={sid,type:type||'',room:room||'',note:''};uni.cells[ck(1,d,p)]={sid,type:type||'',room:room||'',note:''}});
  delete uni.cells[ck(1,4,0)];uni.cells[ck(1,3,0)]={sid:'u6',type:'amaliyot',room:'',note:''};uni.cells[ck(1,6,0)]={sid:'u0',type:'seminar',room:'',note:'Nazorat ishi'};delete uni.cells[ck(1,5,1)];
  uni.hw=[{id:uid(),sid:'u1',text:'3-laboratoriya: massivlar bilan ishlash',date:nextLessonDate(uni,'u1',t),done:false,created:Date.now()}];
  return{cur:sch.id,tts:[sch,uni]}}

/* ---------- holat ---------- */
function normTT(x){const tt=mkTT(String(x.name||'Jadval'),x.kind=='uni'?'uni':'school');tt.id=x.id?String(x.id):tt.id;
  if(Array.isArray(x.days))tt.days=[...new Set(x.days.map(Number).filter(d=>d>=0&&d<=6))];
  if(Array.isArray(x.periods))tt.periods=x.periods.filter(p=>p&&okT(p.s)&&okT(p.e));tt.weeks=x.weeks==2?2:1;if(okD(x.ref))tt.ref=x.ref;if(WN[x.wn])tt.wn=x.wn;
  tt.subjects=Array.isArray(x.subjects)?x.subjects.filter(s=>s&&s.name).map(s=>({id:String(s.id||uid()),name:String(s.name),short:String(s.short||''),teacher:String(s.teacher||''),room:String(s.room||''),type:TYPES.some(t=>t[0]==s.type)?s.type:'dars',color:/^#[0-9a-f]{6}$/i.test(s.color)?s.color:PAL[0]})):[];
  tt.cells={};if(x.cells&&typeof x.cells=='object')Object.entries(x.cells).forEach(([k,c])=>{if(c&&c.sid&&/^\d-\d-\d+$/.test(k))tt.cells[k]={sid:String(c.sid),room:String(c.room||''),note:String(c.note||''),type:TYPES.some(t=>t[0]==c.type)?c.type:''}});
  tt.hw=Array.isArray(x.hw)?x.hw.filter(h=>h&&okD(h.date)).map(h=>({id:String(h.id||uid()),sid:String(h.sid||''),text:String(h.text||''),date:h.date,done:!!h.done,created:+h.created||Date.now()})):[];
  tt.show=Object.assign({teacher:true,room:true,type:true},x.show||{});return tt}
function load(){let s=S.get(KEY,null),fresh=false;if(!s||!Array.isArray(s.tts)||!s.tts.length){s=sample();fresh=true}
  s.tts=s.tts.filter(x=>x&&typeof x=='object').map(normTT);if(!s.tts.length)s=sample();if(!s.tts.some(t=>t.id==s.cur))s.cur=s.tts[0].id;
  s.ui=Object.assign({view:'bugun',hwf:'open',hws:''},s.ui&&typeof s.ui=='object'?s.ui:{});if(!VIEWS.some(v=>v[0]==s.ui.view))s.ui.view='bugun';s.v=1;if(fresh)S.set(KEY,s);return s}

let st=null,el=null,timer=null,wkOff=0,mDay=null,sig='',shown=false;
const save=()=>S.set(KEY,st);
const T=()=>st.tts.find(t=>t.id==st.cur);
const wn=tt=>WN[tt.wn]||WN.toq;
const daysOf=tt=>ORDER.filter(d=>tt.days.includes(d));
const snap=()=>JSON.stringify(T());
const restore=s=>{const o=normTT(JSON.parse(s));const i=st.tts.findIndex(t=>t.id==o.id);if(i>=0)st.tts[i]=o;else st.tts.push(o);save();render()};
const sw=c=>`<span class="dotc" style="background:${esc(c)}"></span>`;

/* ---------- chizish ---------- */
function render(){if(!el)return;const tt=T();
  $('jd-tt').innerHTML=st.tts.map(t=>`<option value="${esc(t.id)}"${t.id==st.cur?' selected':''}>${esc(t.name)}</option>`).join('');
  $('jd-tabs').innerHTML=VIEWS.map(([k,l])=>`<button data-view="${k}" class="${st.ui.view==k?'on':''}" aria-pressed="${st.ui.view==k}">${l}${k=='vazifa'?hwBadge(tt):''}</button>`).join('');
  ({bugun:renderBugun,hafta:renderHafta,fanlar:renderFanlar,vazifa:renderVazifa,soz:renderSoz})[st.ui.view](tt);sig=sigOf()}
function hwBadge(tt){const n=tt.hw.filter(h=>!h.done).length;return n?` <span class="jd-bd">${n}</span>`:''}
const V=()=>$('jd-v');
function sigOf(){const tt=T(),ns=nowState(tt,new Date());return today()+'|'+ns.state+'|'+(ns.cur?ns.cur.i:'')+'|'+(ns.next&&ns.next.i!=null?ns.next.i:'')}
function lessonLine(l){return[typeL(l.type),l.room,T().show.teacher&&l.teacher].filter(Boolean).map(esc).join(' · ')}
function hwFor(tt,sid,date){return tt.hw.filter(h=>h.sid==sid&&h.date==date)}

/* --- Bugun --- */
function renderBugun(tt){const now=new Date();const ns=nowState(tt,now);const L=ns.L,t=today();
  const soon=tt.hw.filter(h=>!h.done&&dayDiff(pd(t),pd(h.date))<=3).sort((a,b)=>a.date<b.date?-1:1);
  V().innerHTML=`<div class="jd-bg"><div><div id="jd-now" class="jd-now" aria-live="polite">${nowCard(tt,ns,now)}</div>
   <h3>${L.length?`Bugungi darslar <span class="muted small">· ${L.length} ta · ${L[0].s}–${L[L.length-1].e}</span>`:'Bugungi darslar'}</h3>
   ${L.length?`<ol class="jd-tl">${L.map(l=>{const stt=ns.state=='done'||(now.getHours()*60+now.getMinutes())>=l.em?'past':ns.cur&&ns.cur.i==l.i?'cur':'fut';const hw=hwFor(tt,l.sub.id,t);
     return`<li class="${stt}" style="--c:${esc(l.sub.color)}"><span class="jd-tt2"><b>${l.s}</b><span>${l.e}</span></span><div class="grow"><b>${esc(l.sub.name)}</b> ${stt=='cur'?'<span class="tag acc">hozir</span>':stt=='past'?'<span class="tag">o‘tdi</span>':''}<div class="muted small">${l.i+1}-dars · ${lessonLine(l)}${l.c.note?' · <i>'+esc(l.c.note)+'</i>':''}</div>${hw.map(h=>hwRow(tt,h,true)).join('')}</div></li>`}).join('')}</ol>`
    :`<div class="empty">Bugun (${HK[now.getDay()].toLowerCase()}) jadvalda dars yo‘q.</div>`}</div>
   <aside><h3 style="margin-top:0">Yaqin vazifalar</h3>${soon.length?`<div class="jd-hl">${soon.map(h=>hwRow(tt,h)).join('')}</div>`:'<p class="muted small">Yaqin 3 kunda topshiriladigan vazifa yo‘q.</p>'}
    <button class="ghost sm" data-view="vazifa" style="margin-top:8px">Barcha vazifalar</button>
    <div class="grid jd-mst">${(()=>{const wk=weekHours(tt);const tot=Object.values(wk).reduce((a,x)=>a+x.avg,0),mins=Object.values(wk).reduce((a,x)=>a+x.avgMin,0);return`<div class="stat"><small>Haftada</small><b>${num(tot)} dars</b></div><div class="stat"><small>Jami vaqt</small><b>${num(Math.round(mins/60*10)/10)} soat</b></div>`})()}</div>
    ${tt.weeks==2?`<p class="small">Bu hafta: <b>${esc(wn(tt)[weekIdx(tt,now)])}</b></p>`:''}</aside></div>`}
function nowCard(tt,ns,now){const nx=ns.next;const nl=l=>`<b>${esc(l.sub.name)}</b> · ${l.s}${l.room?' · '+esc(l.room):''}`;
  const dayName=d=>{const k=dayDiff(pd(today()),d);return k==1?'ertaga':k==2?'indinga':HK[d.getDay()].toLowerCase()+' ('+fshort(d)+')'};
  if(ns.state=='lesson'){const l=ns.cur;return`<div class="jd-nc" style="--c:${esc(l.sub.color)}"><span class="jd-k">HOZIR · ${l.i+1}-DARS · ${l.s}–${l.e}</span><div class="jd-nn">${esc(l.sub.name)}</div><div class="muted">${lessonLine(l)}</div>
    <div class="jd-pb"><i style="width:${(ns.prog*100).toFixed(1)}%"></i></div><div class="row between"><span><b class="jd-big">${fmtLeft(ns.left)}</b> <span class="muted">qoldi</span></span><span class="muted small">${Math.round(ns.prog*100)}% o‘tdi</span></div>
    <p class="small jd-nx">${ns.next?'Keyingi: '+nl(ns.next):'Bu bugungi oxirgi dars.'}</p></div>`}
  if(ns.state=='break')return`<div class="jd-nc" style="--c:var(--info)"><span class="jd-k">TANAFFUS</span><div class="jd-nn">Keyingi dars <b class="jd-big">${fmtLeft(ns.left)}</b> dan so‘ng</div><div class="jd-pb"><i style="width:${(ns.prog*100).toFixed(1)}%"></i></div><p class="small jd-nx">${nl(nx)} · ${lessonLine(nx)}</p></div>`;
  if(ns.state=='before')return`<div class="jd-nc" style="--c:var(--ok)"><span class="jd-k">DARSLAR HALI BOSHLANMAGAN</span><div class="jd-nn">Birinchi dars <b class="jd-big">${fmtLeft(ns.left)}</b> dan so‘ng</div><p class="small jd-nx">${nl(nx)} · ${lessonLine(nx)}</p></div>`;
  const tail=nx?`<p class="small jd-nx">Keyingi dars — ${dayName(nx.date)}: ${nl(nx.l)}</p>`:'<p class="small jd-nx muted">Yaqin uch haftada dars topilmadi. «Hafta» bo‘limida jadvalni to‘ldiring.</p>';
  if(ns.state=='done')return`<div class="jd-nc" style="--c:var(--mut)"><span class="jd-k">BUGUN</span><div class="jd-nn">Bugungi darslar tugadi</div>${tail}</div>`;
  return`<div class="jd-nc" style="--c:var(--mut)"><span class="jd-k">BUGUN · ${HK[now.getDay()].toUpperCase()}</span><div class="jd-nn">Bugun dars yo‘q</div>${tail}</div>`}
function hwRow(tt,h,mini){const s=subOf(tt,h.sid);const late=!h.done&&h.date<today();
  return`<div class="jd-hw${h.done?' done':''}${mini?' mini':''}" data-hw="${esc(h.id)}"><label class="ck"><input type="checkbox" data-hwt="${esc(h.id)}" ${h.done?'checked':''} aria-label="Bajarildi: ${esc(h.text)}"><span class="grow"><span class="jd-hwt">${esc(h.text)}</span>${mini?'':`<span class="muted tiny">${s?sw(s.color)+' '+esc(s.name)+' · ':''}<span class="${late?'bad':''}">${esc(dueLabel(h.date))}${late?' — muddati o‘tdi':''}</span></span>`}</span></label>${mini?'':`<button class="x" data-hwdel="${esc(h.id)}" aria-label="Vazifani o‘chirish">×</button>`}</div>`}

/* --- Hafta --- */
function renderHafta(tt){const mon=addD(monday(pd(today())),wkOff*7),w=weekIdx(tt,mon),days=daysOf(tt);const end=addD(mon,6);const now=new Date(),t=today();
  const ns=nowState(tt,now),curI=ns.state=='lesson'?ns.cur.i:-1;
  const rng=mon.getMonth()==end.getMonth()?`${mon.getDate()}–${end.getDate()}-${OYLAR[end.getMonth()]}`:`${fshort(mon)} – ${fshort(end)}`;
  const dateOf=d=>addD(mon,(d+6)%7);
  if(mDay==null||!days.includes(mDay)){const td=new Date().getDay();mDay=wkOff==0&&days.includes(td)?td:days[0]}
  const cell=(d,p)=>{const date=ds(dateOf(d)),c=tt.cells[ck(w,d,p)],s=c&&subOf(tt,c.sid);const isNow=date==t&&p==curI;
    if(!s)return`<button class="jd-c empty${isNow?' now':''}" data-cell="${d}|${p}" aria-label="${HK[d]}, ${p+1}-dars: bo‘sh. Qo‘shish"><span>+</span></button>`;
    const hw=hwFor(tt,s.id,date).filter(h=>!h.done).length;const room=c.room||s.room,type=c.type||s.type;
    return`<button class="jd-c${isNow?' now':''}" style="--c:${esc(s.color)}" data-cell="${d}|${p}" aria-label="${HK[d]}, ${p+1}-dars: ${esc(s.name)}${isNow?' (hozir)':''}"><b>${esc(s.name)}</b>${tt.show.type&&type?`<span class="jd-ty">${esc(typeL(type))}</span>`:''}${tt.show.room&&room?`<span>${esc(room)}</span>`:''}${tt.show.teacher&&s.teacher?`<span>${esc(s.teacher)}</span>`:''}${c.note?`<span class="jd-note">${esc(c.note)}</span>`:''}${hw?`<span class="jd-hwb" title="Vazifa">${hw} vazifa</span>`:''}</button>`};
  const tbl=`<div class="scroll jd-tw"><table class="jd-tbl"><thead><tr><th class="jd-pc"></th>${days.map(d=>{const dt=dateOf(d);return`<th class="${ds(dt)==t?'td':''}"><div class="row between" style="flex-wrap:nowrap"><span><b>${HK[d]}</b><br><span class="muted tiny">${fshort(dt)}</span></span><button class="x jd-dm" data-dayact="${d}" aria-label="${HK[d]} amallari" title="Kunni nusxalash yoki tozalash">⋯</button></div></th>`}).join('')}</tr></thead>
   <tbody>${tt.periods.map((p,i)=>`<tr class="${i==curI&&days.includes(now.getDay())&&wkOff==0?'curr':''}"><th class="jd-pc"><b>${i+1}</b><span class="muted tiny">${p.s}<br>${p.e}</span></th>${days.map(d=>`<td class="${ds(dateOf(d))==t?'td':''}">${cell(d,i)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const md=dateOf(mDay),mL=tt.periods.map((p,i)=>({p,i}));
  const list=`<div class="jd-ml" id="jd-ml"><div class="jd-dch" role="group" aria-label="Hafta kuni">${days.map(d=>`<button class="${d==mDay?'on':''}${ds(dateOf(d))==t?' td':''}" data-mday="${d}" aria-pressed="${d==mDay}">${HKs[d]}<span>${dateOf(d).getDate()}</span></button>`).join('')}</div>
   <div class="row between jd-mh"><button class="ghost sm" data-mstep="-1" aria-label="Oldingi kun">‹</button><b>${HK[mDay]}, ${fshort(md)}${ds(md)==t?' · bugun':''}</b><button class="ghost sm" data-mstep="1" aria-label="Keyingi kun">›</button></div>
   <div class="jd-mlist">${mL.map(({p,i})=>{const c=tt.cells[ck(w,mDay,i)],s=c&&subOf(tt,c.sid);const isNow=ds(md)==t&&i==curI;const date=ds(md);
     if(!s)return`<div class="jd-mr empty"><span class="jd-tt2"><b>${p.s}</b><span>${p.e}</span></span><button class="link small" data-cell="${mDay}|${i}">+ ${i+1}-dars qo‘shish</button></div>`;
     return`<div class="jd-mr${isNow?' now':''}" style="--c:${esc(s.color)}"><span class="jd-tt2"><b>${p.s}</b><span>${p.e}</span></span><button class="jd-mb" data-cell="${mDay}|${i}"><b>${esc(s.name)}</b>${isNow?' <span class="tag acc">hozir</span>':''}<span class="muted small">${i+1}-dars · ${esc([tt.show.type&&typeL(c.type||s.type),tt.show.room&&(c.room||s.room),tt.show.teacher&&s.teacher].filter(Boolean).join(' · '))}</span>${c.note?`<span class="small"><i>${esc(c.note)}</i></span>`:''}</button>${hwFor(tt,s.id,date).map(h=>hwRow(tt,h,true)).join('')}</div>`}).join('')}</div>
   <div class="row tight" style="margin-top:10px"><button class="ghost sm" data-dayact="${mDay}">Kun amallari</button></div></div>`;
  V().innerHTML=`<div class="row between jd-wn"><div class="row tight"><button class="ghost sm" data-wk="-1" aria-label="Oldingi hafta">‹</button><div class="jd-wl"><b>${rng}</b><span class="muted small">${wkOff==0?'bu hafta':wkOff==1?'keyingi hafta':wkOff==-1?'o‘tgan hafta':(wkOff>0?'+':'')+wkOff+' hafta'}${tt.weeks==2?' · <b class="acc">'+esc(wn(tt)[w])+'</b>':''}</span></div><button class="ghost sm" data-wk="1" aria-label="Keyingi hafta">›</button>${wkOff?'<button class="ghost sm" data-wk="0">Bu hafta</button>':''}</div>
   <button class="ghost sm" id="jd-cpw">Haftani matn sifatida nusxalash</button></div>
   ${tt.periods.length&&days.length?tbl+list:`<div class="empty">Avval «Sozlamalar»da hafta kunlari va dars vaqtlarini belgilang.</div>`}
   <p class="muted tiny jd-hint">Katakni bosib fan tanlang. ${tt.weeks==2?'Ikki haftalik jadval: o‘zgarish ko‘rsatilgan hafta turiga ('+esc(wn(tt)[w])+') yoziladi.':''} Telefonda kunlarni surish yoki ‹ › bilan almashtiring.</p>`}
async function editCell(d,p){const tt=T(),mon=addD(monday(pd(today())),wkOff*7),w=weekIdx(tt,mon),k=ck(w,d,p),c=tt.cells[k]||{sid:'',room:'',note:'',type:''};const per=tt.periods[p];
  const b=document.createElement('div');b.className='jd-mf';
  b.innerHTML=`<p class="muted small" style="margin:0 0 10px">${HK[d]}, ${p+1}-dars · ${per.s}–${per.e}${tt.weeks==2?' · '+esc(wn(tt)[w]):''}</p>
   <label class="f">Fan<select id="jd-ms">${'<option value="">— Bo‘sh —</option>'+tt.subjects.map(s=>`<option value="${esc(s.id)}"${s.id==c.sid?' selected':''}>${esc(s.name)}</option>`).join('')}</select></label>
   <label class="f">yoki yangi fan nomi<input id="jd-mn" placeholder="Masalan: Astronomiya" autocomplete="off"></label>
   <div class="jd-m2"><label class="f">Xona (ixtiyoriy)<input id="jd-mr" value="${esc(c.room)}" placeholder="Fan xonasi" autocomplete="off"></label>
   <label class="f">Turi<select id="jd-mt"><option value="">Fan bo‘yicha</option>${TYPES.map(([k2,l])=>`<option value="${k2}"${c.type==k2?' selected':''}>${l}</option>`).join('')}</select></label></div>
   <label class="f">Izoh<input id="jd-mo" value="${esc(c.note)}" placeholder="Masalan: nazorat ishi" autocomplete="off"></label>
   ${tt.weeks==2?`<label class="ck"><input type="checkbox" id="jd-mb"> Ikkala haftaga ham yozish</label>`:''}`;
  const btns=[{label:'Bekor qilish',value:null,cls:'ghost'}];if(c.sid)btns.push({label:'Tozalash',value:'clear',cls:'danger'});
  btns.push({label:'Saqlash',value:m=>({sid:m.querySelector('#jd-ms').value,nn:m.querySelector('#jd-mn').value.trim(),room:m.querySelector('#jd-mr').value.trim(),type:m.querySelector('#jd-mt').value,note:m.querySelector('#jd-mo').value.trim(),both:!!(m.querySelector('#jd-mb')||{}).checked})});
  const r=await modal('Darsni tahrirlash',b,btns,{enter:true});if(r==null)return;const sn=snap();const W=r.both?[0,1]:[w];
  if(r=='clear'||(!r.sid&&!r.nn)){if(!tt.cells[k])return;delete tt.cells[k];save();render();toast('Dars olib tashlandi',{undo:()=>restore(sn)});return}
  let sid=r.sid;if(r.nn){const ex=tt.subjects.find(s=>s.name.toLowerCase()==r.nn.toLowerCase());if(ex)sid=ex.id;else{const ns={id:uid(),name:r.nn,short:'',teacher:'',room:'',type:PRESET[tt.kind]?PRESET[tt.kind].type:'dars',color:PAL[tt.subjects.length%PAL.length]};tt.subjects.push(ns);sid=ns.id}}
  W.forEach(x=>tt.cells[ck(x,d,p)]={sid,room:r.room,note:r.note,type:r.type});save();render()}
async function dayAct(d){const tt=T(),mon=addD(monday(pd(today())),wkOff*7),w=weekIdx(tt,mon),days=daysOf(tt).filter(x=>x!=d);
  const n=tt.periods.filter((_,i)=>tt.cells[ck(w,d,i)]).length;const b=document.createElement('div');
  b.innerHTML=`<p class="small" style="margin-top:0">${HK[d]}da ${n} ta dars${tt.weeks==2?' ('+esc(wn(tt)[w])+')':''}.</p>
   <label class="f">Qaysi kunga nusxalash<select id="jd-dto">${days.map(x=>`<option value="${x}">${HK[x]}</option>`).join('')}</select></label>
   ${tt.weeks==2?`<label class="f" style="margin-top:8px">Hafta turi<select id="jd-dtw"><option value="${w}">${esc(wn(tt)[w])}</option><option value="${1-w}">${esc(wn(tt)[1-w])}</option><option value="b">Ikkalasi</option></select></label>`:''}
   <p class="muted tiny">Nusxalashda maqsad kundagi darslar almashtiriladi. Har ikkala amalni «Qaytarish» bilan bekor qilish mumkin.</p>`;
  const r=await modal(HK[d]+' — amallar',b,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Kunni tozalash',value:'clear',cls:'danger'},{label:'Nusxalash',value:m=>({to:+m.querySelector('#jd-dto').value,w:m.querySelector('#jd-dtw')?m.querySelector('#jd-dtw').value:String(w)})}]);
  if(r==null)return;const sn=snap();
  if(r=='clear'){if(!n){toast('Bu kun allaqachon bo‘sh');return}tt.periods.forEach((_,i)=>delete tt.cells[ck(w,d,i)]);save();render();toast(HK[d]+' tozalandi',{undo:()=>restore(sn)});return}
  if(isNaN(r.to))return;const W=r.w=='b'?[0,1]:[+r.w];W.forEach(x=>tt.periods.forEach((_,i)=>{const c=tt.cells[ck(w,d,i)];if(c)tt.cells[ck(x,r.to,i)]=Object.assign({},c);else delete tt.cells[ck(x,r.to,i)]}));
  save();render();toast(HK[d]+' → '+HK[r.to]+' nusxalandi',{undo:()=>restore(sn)})}

/* --- Fanlar --- */
function renderFanlar(tt){const wh=weekHours(tt),two=tt.weeks==2;const L=tt.subjects.slice().sort((a,b)=>wh[b.id].avg-wh[a.id].avg||a.name.localeCompare(b.name,'uz'));
  const tot=L.reduce((a,s)=>a+wh[s.id].avg,0),tmin=L.reduce((a,s)=>a+wh[s.id].avgMin,0),mx=Math.max(1,...L.map(s=>wh[s.id].avg));
  V().innerHTML=`<div class="row between" style="margin-bottom:12px"><p class="muted small" style="margin:0">${L.length} ta fan · haftasiga ${num(tot)} dars (${fmtMin(tmin)})${two?' — ikki hafta o‘rtachasi':''}</p><button id="jd-adds">+ Fan qo‘shish</button></div>
   ${L.length?`<div class="scroll"><table class="jd-ft"><thead><tr><th>Fan</th><th>Turi</th><th>O‘qituvchi</th><th>Xona</th><th class="n">${two?esc(wn(tt)[0])+' / '+esc(wn(tt)[1]):'Haftada'}</th><th style="min-width:110px">Ulush</th><th></th></tr></thead><tbody>
    ${L.map(s=>{const x=wh[s.id];const pend=tt.hw.filter(h=>h.sid==s.id&&!h.done).length;return`<tr><td><div class="row tight" style="flex-wrap:nowrap">${sw(s.color)}<span><b>${esc(s.name)}</b>${s.short?` <span class="muted tiny">${esc(s.short)}</span>`:''}${pend?`<br><span class="tag acc">${pend} vazifa</span>`:''}</span></div></td><td>${esc(typeL(s.type))}</td><td>${esc(s.teacher)||'<span class="muted">—</span>'}</td><td>${esc(s.room)||'<span class="muted">—</span>'}</td>
     <td class="n">${two?x.w[0]+' / '+x.w[1]:x.w[0]} <span class="muted tiny">(${fmtMin(x.avgMin)})</span></td><td><div class="track"><i style="width:${x.avg/mx*100}%;background:${esc(s.color)}"></i></div></td>
     <td><div class="row tight" style="flex-wrap:nowrap"><button class="ghost sm" data-sedit="${esc(s.id)}">Tahrirlash</button><button class="x" data-sdel="${esc(s.id)}" aria-label="${esc(s.name)} fanini o‘chirish">×</button></div></td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">Fanlar ro‘yxati bo‘sh. «+ Fan qo‘shish» tugmasini bosing.</div>'}
   <h3>Turlar bo‘yicha</h3><div class="bars">${TYPES.map(([k,l])=>{let n=0;const W=two?[0,1]:[0];W.forEach(w=>tt.days.forEach(d=>tt.periods.forEach((_,i)=>{const c=tt.cells[ck(w,d,i)],s=c&&subOf(tt,c.sid);if(s&&(c.type||s.type)==k)n++})));n/=W.length;return n?`<div class="bar"><span>${l}</span><div><i style="width:${n/Math.max(1,tot)*100}%"></i></div><span class="small">${num(n)}</span></div>`:''}).join('')||'<p class="muted small">Jadval bo‘sh.</p>'}</div>`}
async function editSub(id){const tt=T(),s=id?subOf(tt,id):{name:'',short:'',teacher:'',room:'',type:PRESET[tt.kind]?PRESET[tt.kind].type:'dars',color:PAL[tt.subjects.length%PAL.length]};if(!s)return;
  const b=document.createElement('div');b.className='jd-mf';
  b.innerHTML=`<label class="f">Nomi<input id="jd-sn" value="${esc(s.name)}" placeholder="Masalan: Matematika" autocomplete="off"></label>
   <div class="jd-m2"><label class="f">Qisqa nomi<input id="jd-ss" value="${esc(s.short)}" placeholder="Mat." maxlength="12" autocomplete="off"></label><label class="f">Turi<select id="jd-sy">${TYPES.map(([k,l])=>`<option value="${k}"${s.type==k?' selected':''}>${l}</option>`).join('')}</select></label></div>
   <div class="jd-m2"><label class="f">O‘qituvchi<input id="jd-st" value="${esc(s.teacher)}" autocomplete="off"></label><label class="f">Xona<input id="jd-sr" value="${esc(s.room)}" autocomplete="off"></label></div>
   <fieldset class="jd-pal"><legend class="muted small">Rang</legend>${PAL.map((c,i)=>`<label title="${c}"><input type="radio" name="jd-sc" value="${c}"${s.color==c?' checked':''} aria-label="Rang ${i+1}"><span style="background:${c}"></span></label>`).join('')}</fieldset>`;
  const r=await modal(id?'Fanni tahrirlash':'Yangi fan',b,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>({name:m.querySelector('#jd-sn').value.trim(),short:m.querySelector('#jd-ss').value.trim(),type:m.querySelector('#jd-sy').value,teacher:m.querySelector('#jd-st').value.trim(),room:m.querySelector('#jd-sr').value.trim(),color:(m.querySelector('[name=jd-sc]:checked')||{}).value||s.color})}],{enter:true});
  if(!r)return;if(!r.name){toast('Fan nomini kiriting');return}
  if(id)Object.assign(s,r);else tt.subjects.push(Object.assign({id:uid()},r));save();render();toast(id?'Fan yangilandi':'Fan qo‘shildi')}
async function delSub(id){const tt=T(),s=subOf(tt,id);if(!s)return;const n=Object.values(tt.cells).filter(c=>c.sid==id).length;
  if(n&&!await confirmBox(`«${s.name}» jadvaldagi ${n} ta darsdan ham olib tashlanadi. Davom etamizmi?`,'O‘chirish',true))return;
  const sn=snap();tt.subjects=tt.subjects.filter(x=>x.id!=id);Object.keys(tt.cells).forEach(k=>{if(tt.cells[k].sid==id)delete tt.cells[k]});save();render();toast('«'+s.name+'» o‘chirildi',{undo:()=>restore(sn)})}

/* --- Vazifalar --- */
function renderVazifa(tt){const t=today();const f=st.ui.hwf,fs=st.ui.hws;
  let L=tt.hw.filter(h=>(!fs||h.sid==fs)&&(f=='all'||(f=='open'&&!h.done)||(f=='done'&&h.done)||(f=='late'&&!h.done&&h.date<t)));
  L.sort((a,b)=>f=='done'?(a.date<b.date?1:-1):(a.date<b.date?-1:a.date>b.date?1:0));
  const cnt={open:tt.hw.filter(h=>!h.done).length,late:tt.hw.filter(h=>!h.done&&h.date<t).length,done:tt.hw.filter(h=>h.done).length,all:tt.hw.length};
  const s0=tt.subjects[0];const groups={};L.forEach(h=>(groups[h.date]=groups[h.date]||[]).push(h));
  V().innerHTML=`<form id="jd-hwf" class="jd-hwf box"><b>Yangi vazifa</b><div class="jd-hwg"><select id="jd-hs" aria-label="Fan">${tt.subjects.map(s=>`<option value="${esc(s.id)}"${(fs||'')==s.id?' selected':''}>${esc(s.name)}</option>`).join('')}</select>
    <input type="date" id="jd-hd" value="${tt.subjects.length?nextLessonDate(tt,fs||s0.id,pd(t)):t}" aria-label="Topshirish sanasi"></div>
    <div class="row"><input id="jd-ht" placeholder="Vazifa matni, masalan: 25-mashq" aria-label="Vazifa matni" autocomplete="off"><button ${tt.subjects.length?'':'disabled'}>Qo‘shish</button></div><span class="muted tiny" id="jd-hhint">Sana avtomatik ravishda fanning keyingi darsiga qo‘yiladi.</span></form>
   <div class="row between" style="margin:14px 0 8px"><div class="chips" role="group" aria-label="Holat">${HWF.map(([k,l])=>`<button class="chip${f==k?' on':''}" data-hwf="${k}" aria-pressed="${f==k}">${l} <span class="tiny">${cnt[k]}</span></button>`).join('')}</div>
    <select id="jd-hfs" aria-label="Fan bo‘yicha" style="width:auto;flex:0 1 220px"><option value="">Barcha fanlar</option>${tt.subjects.map(s=>`<option value="${esc(s.id)}"${fs==s.id?' selected':''}>${esc(s.name)}</option>`).join('')}</select></div>
   ${L.length?Object.keys(groups).map(d=>`<h4 class="jd-gh${d<t?' bad':''}">${esc(cap(fdate(pd(d),true)))} <span class="muted small">· ${esc(dueLabel(d))}</span></h4><div class="jd-hl">${groups[d].map(h=>hwRow(tt,h)).join('')}</div>`).join('')
    :`<div class="empty">${f=='late'?'Muddati o‘tgan vazifa yo‘q.':f=='done'?'Hali bajarilgan vazifa yo‘q.':'Vazifa yo‘q.'}</div>`}
   ${cnt.done?`<div class="row end" style="margin-top:12px"><button class="ghost sm" id="jd-hclr">Bajarilganlarni tozalash (${cnt.done})</button></div>`:''}`}

/* --- Sozlamalar --- */
function renderSoz(tt){const now=new Date(),w=weekIdx(tt,now);
  V().innerHTML=`<div class="grid g2 jd-soz">
   <div class="box stack"><h3 style="margin:0">Jadval</h3><label class="f">Nomi<input id="jd-name" value="${esc(tt.name)}" autocomplete="off"></label>
    <div class="row tight"><button class="ghost sm" id="jd-dup">Nusxa yaratish</button><button class="danger sm" id="jd-del" ${st.tts.length<2?'disabled title="Kamida bitta jadval bo‘lishi kerak"':''}>Jadvalni o‘chirish</button></div>
    <h4 class="jd-h4">Hafta kunlari</h4><div class="chips">${ORDER.map(d=>`<button class="chip${tt.days.includes(d)?' on':''}" data-day="${d}" aria-pressed="${tt.days.includes(d)}">${HK[d]}</button>`).join('')}</div>
    <h4 class="jd-h4">Ko‘rinish</h4><label class="ck"><input type="checkbox" data-show="room" ${tt.show.room?'checked':''}> Xona raqami</label><label class="ck"><input type="checkbox" data-show="teacher" ${tt.show.teacher?'checked':''}> O‘qituvchi</label><label class="ck"><input type="checkbox" data-show="type" ${tt.show.type?'checked':''}> Mashg‘ulot turi</label></div>
   <div class="box stack"><h3 style="margin:0">Haftalar</h3><div class="seg" role="group" aria-label="Haftalar soni"><button data-weeks="1" class="${tt.weeks==1?'on':''}" aria-pressed="${tt.weeks==1}">Har hafta bir xil</button><button data-weeks="2" class="${tt.weeks==2?'on':''}" aria-pressed="${tt.weeks==2}">2 haftalik (almashinadi)</button></div>
    ${tt.weeks==2?`<label class="f">Nomlanishi<select id="jd-wn">${Object.entries(WN).map(([k,v])=>`<option value="${k}"${tt.wn==k?' selected':''}>${v.join(' / ')}</option>`).join('')}</select></label>
     <label class="f">«${esc(wn(tt)[0])}» boshlangan hafta (istalgan kun)<input type="date" id="jd-ref" value="${tt.ref}"></label>
     <p class="small" style="margin:0">Bu hafta — <b class="acc">${esc(wn(tt)[w])}</b>. <button class="link small" id="jd-flip">Almashtirish</button></p>
     <button class="ghost sm" id="jd-cpw2" style="align-self:flex-start;white-space:normal;text-align:left">${esc(wn(tt)[0])} jadvalini ${esc(wn(tt)[1].toLowerCase())}ga nusxalash</button>`:'<p class="muted small" style="margin:0">Universitetlarda ko‘pincha toq/juft (surat/maxraj) haftalar almashinadi — kerak bo‘lsa yoqing.</p>'}
    <h4 class="jd-h4">Tayyor shablonlar</h4><div class="row tight"><button class="ghost sm" data-preset="school">Maktab: 45 daqiqa, 7 dars</button><button class="ghost sm" data-preset="uni">Universitet: 80 daqiqa, 6 para</button></div><p class="muted tiny" style="margin:0">Shablon faqat vaqtlar, kunlar va haftalar sonini o‘zgartiradi; fanlar saqlanadi.</p></div>
   <div class="box stack"><h3 style="margin:0">Dars vaqtlari</h3><div class="jd-pl">${tt.periods.map((p,i)=>{const len=toMin(p.e)-toMin(p.s),gap=i?toMin(p.s)-toMin(tt.periods[i-1].e):null;return`${gap!=null?`<div class="jd-gap muted tiny">${gap<0?'<span class="bad">vaqtlar ustma-ust tushgan</span>':'tanaffus '+gap+' daqiqa'}</div>`:''}<div class="jd-pr"><b>${i+1}</b><input type="time" data-ps="${i}" value="${p.s}" aria-label="${i+1}-dars boshlanishi"><span>–</span><input type="time" data-pe="${i}" value="${p.e}" aria-label="${i+1}-dars tugashi"><span class="muted tiny jd-len ${len<=0?'bad':''}">${len} daq</span><button class="x" data-pdel="${i}" aria-label="${i+1}-darsni o‘chirish">×</button></div>`}).join('')||'<p class="muted small">Dars vaqtlari yo‘q.</p>'}</div>
    <button class="ghost sm" id="jd-padd" style="align-self:flex-start">+ Dars vaqti qo‘shish</button></div>
   <div class="box stack"><h3 style="margin:0">Vaqtlarni avtomatik yaratish</h3><div class="jd-gen">
    <label class="f">Boshlanishi<input type="time" id="jd-g1" value="${tt.periods[0]?tt.periods[0].s:'08:00'}"></label><label class="f">Davomiyligi (daq)<input type="number" id="jd-g2" value="${tt.periods[0]?toMin(tt.periods[0].e)-toMin(tt.periods[0].s):45}" min="5" max="240"></label>
    <label class="f">Tanaffus (daq)<input type="number" id="jd-g3" value="${tt.kind=='uni'?10:5}" min="0" max="120"></label><label class="f">Darslar soni<input type="number" id="jd-g4" value="${tt.periods.length||6}" min="1" max="14"></label>
    <label class="f">Katta tanaffus …dan keyin<input type="number" id="jd-g5" value="${tt.kind=='uni'?3:3}" min="0" max="14"></label><label class="f">Katta tanaffus (daq)<input type="number" id="jd-g6" value="${tt.kind=='uni'?40:20}" min="0" max="180"></label></div>
    <p class="muted tiny" id="jd-gp" style="margin:0"></p><button id="jd-gen" style="align-self:flex-start">Vaqtlarni yaratish</button></div>
  </div>
  <div class="box jd-dz"><h3 style="margin:0 0 6px" class="bad">Jadvalni tozalash</h3><p class="muted small" style="margin:0 0 10px">Barcha darslar kataklardan olib tashlanadi (fanlar va vazifalar qoladi).</p><button class="danger" id="jd-wipe">Barcha darslarni tozalash</button></div>`;
  genPreview()}
function genVals(){const g=i=>$('jd-g'+i).value;return[g(1)||'08:00',Math.max(5,+g(2)||45),Math.max(0,+g(3)||0),Math.max(1,Math.min(14,+g(4)||1)),Math.max(0,+g(5)||0),Math.max(0,+g(6)||0)]}
function genPreview(){const p=$('jd-gp');if(!p)return;const P=genPeriods(...genVals());p.textContent=P.map((x,i)=>(i+1)+') '+x.s+'–'+x.e).join(' · ')}
async function newTT(){const b=document.createElement('div');b.className='jd-mf';
  b.innerHTML=`<label class="f">Nomi<input id="jd-nn" placeholder="Masalan: Kurs, Repetitor" autocomplete="off"></label><fieldset class="jd-kind"><legend class="muted small">Shablon</legend>
   <label class="ck"><input type="radio" name="jd-nk" value="school" checked> Maktab — 45 daqiqalik 7 dars, Du–Sh</label><label class="ck"><input type="radio" name="jd-nk" value="uni"> Universitet — 80 daqiqalik 6 para, 2 haftalik</label>
   <label class="ck"><input type="radio" name="jd-nk" value="copy"> Joriy jadvaldan nusxa</label></fieldset>`;
  const r=await modal('Yangi jadval',b,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Yaratish',value:m=>({name:m.querySelector('#jd-nn').value.trim(),k:m.querySelector('[name=jd-nk]:checked').value})}],{enter:true});
  if(!r)return;let tt;if(r.k=='copy'){tt=normTT(JSON.parse(snap()));tt.id=uid();tt.name=r.name||T().name+' (nusxa)'}else tt=mkTT(r.name||(r.k=='uni'?'Universitet':'Maktab'),r.k);
  st.tts.push(tt);st.cur=tt.id;st.ui.view=tt.subjects.length?'hafta':'fanlar';save();render();toast('«'+tt.name+'» yaratildi'+(tt.subjects.length?'':' — fanlarni qo‘shing'))}

/* ---------- jonli yangilash ---------- */
function tick(){if(!el||el.hidden||!shown)return;const tt=T();if(st.ui.view=='bugun'){const ns=nowState(tt,new Date());const n=$('jd-now');if(n)n.innerHTML=nowCard(tt,ns,new Date())}
  const s=sigOf();if(s!=sig){sig=s;if(st.ui.view=='bugun'||st.ui.view=='hafta')render()}}
function startTick(){stopTick();timer=setInterval(tick,1000)}
function stopTick(){if(timer){clearInterval(timer);timer=null}}

/* ---------- uslublar ---------- */
const CSS=`<style>
#jadval .jd-hd{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
#jadval #jd-tt{width:auto;flex:1 1 200px;max-width:280px;font-weight:600}
#jadval .jd-bd{display:inline-block;background:var(--accb,var(--acc));color:#fff;border-radius:10px;font-size:12px;padding:0 7px;margin-left:4px;line-height:18px}
#jadval .jd-bg{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:24px;align-items:start}
#jadval .jd-nc{background:var(--soft);border-radius:16px;padding:18px 20px;border-left:6px solid var(--c)}
#jadval .jd-k{font-size:12px;letter-spacing:.08em;font-weight:600;color:var(--mut)}
#jadval .jd-nn{font-size:clamp(22px,3vw,30px);font-weight:700;line-height:1.15;margin:4px 0;letter-spacing:-.01em;overflow-wrap:anywhere}
#jadval .jd-big{font-variant-numeric:tabular-nums;font-size:1.25em}
#jadval .jd-pb{height:10px;background:var(--soft2);border-radius:5px;overflow:hidden;margin:12px 0 8px}#jadval .jd-pb i{display:block;height:100%;background:var(--c);border-radius:5px}
#jadval .jd-nx{margin:8px 0 0}
#jadval .jd-tl{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:6px}
#jadval .jd-tl li{display:flex;gap:12px;padding:10px 12px;border-radius:12px;background:var(--soft);border-left:4px solid var(--c)}
#jadval .jd-tl li.past{opacity:.55}#jadval .jd-tl li.cur{background:color-mix(in srgb,var(--c) 16%,var(--card));box-shadow:0 0 0 2px var(--c)}
#jadval .jd-tt2{display:flex;flex-direction:column;font-variant-numeric:tabular-nums;min-width:48px;font-size:14px;line-height:1.3}#jadval .jd-tt2 span{color:var(--mut);font-size:13px}
#jadval .jd-mst{grid-template-columns:1fr 1fr;margin-top:16px}
#jadval .jd-hl{display:flex;flex-direction:column;gap:4px}
#jadval .jd-hw{display:flex;align-items:center;gap:4px;border-bottom:1px solid var(--line)}
#jadval .jd-hw .ck{flex:1;align-items:flex-start;padding:8px 0;min-height:44px}#jadval .jd-hw .ck input{margin-top:3px}
#jadval .jd-hw .grow{display:flex;flex-direction:column}#jadval .jd-hw.done .jd-hwt{text-decoration:line-through;color:var(--mut)}
#jadval .jd-hw.mini{border:0;margin-top:2px}#jadval .jd-hw.mini .ck{min-height:36px;padding:4px 0;font-size:14px}
#jadval .jd-wn{margin-bottom:12px}#jadval .jd-wl{display:flex;flex-direction:column;align-items:center;min-width:150px;text-align:center;line-height:1.25}
#jadval .jd-tbl{table-layout:fixed;min-width:640px}
#jadval .jd-tbl th,#jadval .jd-tbl td{padding:3px;border:0;vertical-align:top}
#jadval .jd-tbl thead th{color:var(--ink);font-size:14px;padding:6px 6px 8px;border-radius:10px 10px 0 0}
#jadval .jd-tbl th.td,#jadval .jd-tbl td.td{background:var(--accs)}
#jadval .jd-pc{width:64px;text-align:center}#jadval tbody .jd-pc{display:table-cell;vertical-align:middle}#jadval tbody .jd-pc b{display:block;font-size:16px}
#jadval tr.curr .jd-pc b{color:var(--acc)}
#jadval .jd-dm{width:36px;min-height:36px;font-size:18px}
#jadval .jd-c{width:100%;min-height:78px;display:flex;flex-direction:column;align-items:flex-start;gap:1px;text-align:left;white-space:normal;background:color-mix(in srgb,var(--c) 13%,var(--card));color:var(--ink);border-left:4px solid var(--c);border-radius:10px;padding:7px 8px;font-weight:400;font-size:12.5px;line-height:1.3;overflow:hidden}
#jadval .jd-c:hover{background:color-mix(in srgb,var(--c) 22%,var(--card))}
#jadval .jd-c b{font-size:14px;line-height:1.2;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#jadval .jd-c span{color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
#jadval .jd-c .jd-ty{color:var(--ink);font-weight:500}
#jadval .jd-c .jd-note{color:var(--acc2);font-style:italic}
#jadval .jd-c .jd-hwb{background:var(--accb,var(--acc));color:#fff;border-radius:8px;padding:0 6px;font-size:11px;margin-top:2px}
#jadval .jd-c.empty{background:transparent;border:1px dashed var(--line);align-items:center;justify-content:center;color:var(--mut)}
#jadval .jd-c.empty span{font-size:20px;opacity:0;transition:opacity .15s}#jadval .jd-c.empty:hover span,#jadval .jd-c.empty:focus-visible span{opacity:1}
#jadval .jd-c.now{box-shadow:0 0 0 3px var(--acc)}
#jadval .jd-ml{display:none}
#jadval .jd-dch{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:4px;margin-bottom:8px}
#jadval .jd-dch button{background:var(--soft);color:var(--ink);display:flex;flex-direction:column;align-items:center;padding:4px 0;font-weight:500;font-size:13px;line-height:1.2;min-height:48px}
#jadval .jd-dch button span{font-size:16px;font-weight:700}#jadval .jd-dch button.td{box-shadow:inset 0 -3px 0 var(--acc)}#jadval .jd-dch button.on{background:var(--ink);color:var(--bg)}
#jadval .jd-mh{margin:4px 0 8px}
#jadval .jd-mlist{display:flex;flex-direction:column;gap:6px}
#jadval .jd-mr{display:grid;grid-template-columns:52px minmax(0,1fr);gap:4px 10px;align-items:start;padding:8px 10px;border-radius:12px;background:var(--soft);border-left:4px solid var(--c,var(--line))}
#jadval .jd-mr .jd-hw{grid-column:2}
#jadval .jd-mr.empty{background:transparent;border:1px dashed var(--line);align-items:center;padding:4px 10px}
#jadval .jd-mr.now{box-shadow:0 0 0 2px var(--acc)}
#jadval .jd-mb{background:none;color:var(--ink);text-align:left;padding:0;min-height:44px;display:flex;flex-direction:column;align-items:flex-start;white-space:normal;font-weight:400}
#jadval .jd-mb:hover{background:none}#jadval .jd-mb b{font-size:16px}
#jadval .jd-hint{margin-top:10px}
#jadval .jd-ft td{font-size:14px}#jadval .jd-ft .track{height:8px}
#jadval .jd-hwf{display:flex;flex-direction:column;gap:8px}
#jadval .jd-hwg{display:grid;grid-template-columns:minmax(0,1fr) 180px;gap:8px}
#jadval .jd-gh{margin:16px 0 4px;font-size:15px}
#jadval .jd-h4{margin:10px 0 0;font-size:15px}
#jadval .jd-pl{display:flex;flex-direction:column;gap:2px}
#jadval .jd-pr{display:grid;grid-template-columns:24px minmax(0,1fr) 10px minmax(0,1fr) 52px 40px;gap:6px;align-items:center}
#jadval .jd-gap{padding-left:30px}#jadval .jd-pr input{padding:8px 6px!important}#jadval .jd-pr input::-webkit-calendar-picker-indicator{margin:0;padding:0}
#jadval .jd-gen{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#jadval .jd-dz{border-color:var(--bad);margin-top:16px}
.jd-mf{display:flex;flex-direction:column;gap:10px}
.jd-m2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.jd-pal{border:0;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:6px}.jd-pal legend{margin-bottom:6px}
.jd-pal label{cursor:pointer;position:relative}.jd-pal input{position:absolute;opacity:0}
.jd-pal span{display:block;width:36px;height:36px;border-radius:50%;border:3px solid transparent}
.jd-pal input:checked+span{border-color:var(--ink);box-shadow:inset 0 0 0 3px var(--card)}.jd-pal input:focus-visible+span{outline:3px solid var(--acc);outline-offset:2px}
.jd-kind{border:0;padding:0;margin:0}
@media(max-width:1000px){#jadval .jd-bg{grid-template-columns:minmax(0,1fr)}}
@media(max-width:700px){#jadval .jd-tw{display:none}#jadval .jd-ml{display:block}#jadval .jd-hwg{grid-template-columns:minmax(0,1fr)}#jadval .jd-wn>button{width:100%}}
@media(max-width:420px){.jd-m2{grid-template-columns:minmax(0,1fr)}#jadval .jd-gen{grid-template-columns:minmax(0,1fr)}#jadval .jd-pr{grid-template-columns:16px minmax(0,1fr) 6px minmax(0,1fr) 36px;gap:4px}#jadval .jd-pr .x{width:36px}#jadval .jd-len{display:none}#jadval .jd-soz .box{padding:12px}}
</style>`;

/* ---------- ilova ---------- */
FI.app('jadval',{
 init(sec){el=sec;st=load();
  sec.innerHTML=CSS+`<div class="head"><div><h2>Dars jadvali</h2><p class="sub">Haftalik jadval, hozirgi dars, vazifalar — maktab va universitet uchun.</p></div>
   <div class="jd-hd"><select id="jd-tt" aria-label="Jadvalni tanlash"></select><button class="ghost" id="jd-new">+ Jadval</button><button class="ghost" id="jd-cp">Matn nusxasi</button></div></div>
   <div class="seg" id="jd-tabs" role="group" aria-label="Bo‘lim" style="margin-bottom:16px"></div><div id="jd-v"></div>`;
  $('jd-tt').onchange=e=>{st.cur=e.target.value;wkOff=0;mDay=null;save();render()};
  $('jd-new').onclick=newTT;
  $('jd-cp').onclick=e=>copy(ttText(T()),e.currentTarget);
  sec.addEventListener('click',async e=>{const c=s=>e.target.closest(s);let b;const tt=T();
    if(b=c('[data-view]')){st.ui.view=b.dataset.view;save();render();return}
    if(b=c('[data-wk]')){const n=+b.dataset.wk;wkOff=n?wkOff+n:0;render();return}
    if(b=c('[data-cell]')){const[d,p]=b.dataset.cell.split('|').map(Number);editCell(d,p);return}
    if(b=c('[data-dayact]'))return dayAct(+b.dataset.dayact);
    if(b=c('[data-mday]')){mDay=+b.dataset.mday;render();const x=el.querySelector(`[data-mday="${mDay}"]`);if(x)x.focus();return}
    if(b=c('[data-mstep]')){stepDay(+b.dataset.mstep);return}
    if(c('#jd-cpw')){const mon=addD(monday(pd(today())),wkOff*7),w=weekIdx(tt,mon);const tmp=JSON.parse(snap());tmp.weeks=1;tmp.cells={};Object.entries(tt.cells).forEach(([k,v])=>{if(+k[0]==w)tmp.cells['0'+k.slice(1)]=v});
      tmp.name=tt.name+(tt.weeks==2?' — '+wn(tt)[w]:'');copy(ttText(tmp),c('#jd-cpw'));return}
    if(b=c('[data-hwt]')){if(e.target.tagName!='INPUT')return;const h=tt.hw.find(x=>x.id==b.dataset.hwt);if(h){h.done=e.target.checked;save();if(st.ui.view=='vazifa')setTimeout(render,250);else{const r=e.target.closest('.jd-hw');r.classList.toggle('done',h.done)}$('jd-tabs').innerHTML=VIEWS.map(([k,l])=>`<button data-view="${k}" class="${st.ui.view==k?'on':''}" aria-pressed="${st.ui.view==k}">${l}${k=='vazifa'?hwBadge(tt):''}</button>`).join('')}return}
    if(b=c('[data-hwdel]')){const sn=snap();const h=tt.hw.find(x=>x.id==b.dataset.hwdel);tt.hw=tt.hw.filter(x=>x.id!=b.dataset.hwdel);save();render();toast('Vazifa o‘chirildi'+(h?': '+h.text.slice(0,30):''),{undo:()=>restore(sn)});return}
    if(b=c('[data-hwf]')){st.ui.hwf=b.dataset.hwf;save();render();return}
    if(c('#jd-hclr')){const sn=snap();const n=tt.hw.filter(h=>h.done).length;tt.hw=tt.hw.filter(h=>!h.done);save();render();toast(n+' ta bajarilgan vazifa tozalandi',{undo:()=>restore(sn)});return}
    if(c('#jd-adds'))return editSub(null);
    if(b=c('[data-sedit]'))return editSub(b.dataset.sedit);
    if(b=c('[data-sdel]'))return delSub(b.dataset.sdel);
    /* sozlamalar */
    if(b=c('[data-day]')){const d=+b.dataset.day;tt.days=tt.days.includes(d)?tt.days.filter(x=>x!=d):tt.days.concat(d);save();render();const x=el.querySelector(`[data-day="${d}"]`);if(x)x.focus();return}
    if(b=c('[data-weeks]')){const n=+b.dataset.weeks;if(n==tt.weeks)return;const sn=snap();
      if(n==2){Object.keys(tt.cells).forEach(k=>{if(k[0]=='0'&&!tt.cells['1'+k.slice(1)])tt.cells['1'+k.slice(1)]=Object.assign({},tt.cells[k])});tt.weeks=2;toast('Ikkinchi hafta birinchisidan nusxa olindi — farqlarini o‘zgartiring')}
      else{const has=Object.keys(tt.cells).some(k=>k[0]=='1');tt.weeks=1;Object.keys(tt.cells).forEach(k=>{if(k[0]=='1')delete tt.cells[k]});if(has)toast('Ikkinchi hafta darslari olib tashlandi',{undo:()=>restore(sn)})}
      save();render();return}
    if(c('#jd-flip')){const r=pd(tt.ref);tt.ref=ds(addD(monday(r),7));save();render();return}
    if(c('#jd-cpw2')){if(!await confirmBox(`${wn(tt)[1]} jadvali ${wn(tt)[0].toLowerCase()} bilan almashtiriladi.`,'Nusxalash'))return;const sn=snap();Object.keys(tt.cells).forEach(k=>{if(k[0]=='1')delete tt.cells[k]});Object.keys(tt.cells).forEach(k=>{if(k[0]=='0')tt.cells['1'+k.slice(1)]=Object.assign({},tt.cells[k])});save();render();toast('Nusxalandi',{undo:()=>restore(sn)});return}
    if(b=c('[data-preset]')){const P=PRESET[b.dataset.preset];if(!await confirmBox('Dars vaqtlari, hafta kunlari va haftalar soni shablon bo‘yicha o‘zgaradi. Davom etamizmi?','Qo‘llash'))return;const sn=snap();
      tt.periods=P.periods();tt.days=P.days.slice();if(P.weeks==2&&tt.weeks!=2){Object.keys(tt.cells).forEach(k=>{if(k[0]=='0')tt.cells['1'+k.slice(1)]=Object.assign({},tt.cells[k])})}tt.weeks=P.weeks;tt.kind=b.dataset.preset;
      Object.keys(tt.cells).forEach(k=>{if(+k.split('-')[2]>=tt.periods.length)delete tt.cells[k]});save();render();toast('Shablon qo‘llandi',{undo:()=>restore(sn)});return}
    if(b=c('[data-pdel]')){const i=+b.dataset.pdel,sn=snap();const nc={};Object.entries(tt.cells).forEach(([k,v])=>{const[w,d,p]=k.split('-').map(Number);if(p<i)nc[k]=v;else if(p>i)nc[ck(w,d,p-1)]=v});tt.cells=nc;tt.periods.splice(i,1);save();render();toast((i+1)+'-dars vaqti o‘chirildi',{undo:()=>restore(sn)});return}
    if(c('#jd-padd')){const l=tt.periods[tt.periods.length-1];const len=l?toMin(l.e)-toMin(l.s):45;const s=l?toMin(l.e)+10:480;tt.periods.push({s:fromMin(s),e:fromMin(s+len)});save();render();return}
    if(c('#jd-gen')){const P=genPeriods(...genVals());if(!await confirmBox(`${P.length} ta dars vaqti yaratiladi (${P[0].s}–${P[P.length-1].e}). Hozirgi vaqtlar almashtiriladi.`,'Yaratish'))return;const sn=snap();tt.periods=P;Object.keys(tt.cells).forEach(k=>{if(+k.split('-')[2]>=P.length)delete tt.cells[k]});save();render();toast('Dars vaqtlari yangilandi',{undo:()=>restore(sn)});return}
    if(c('#jd-dup')){const x=normTT(JSON.parse(snap()));x.id=uid();x.name=tt.name+' (nusxa)';x.hw=x.hw.map(h=>Object.assign(h,{id:uid()}));st.tts.push(x);st.cur=x.id;save();render();toast('Nusxa yaratildi');return}
    if(c('#jd-del')){if(st.tts.length<2)return;if(!await confirmBox(`«${tt.name}» jadvali o‘chirilsinmi?`,'O‘chirish',true))return;const all=JSON.stringify(st.tts),cur=st.cur;st.tts=st.tts.filter(x=>x.id!=tt.id);st.cur=st.tts[0].id;save();render();
      toast('Jadval o‘chirildi',{undo:()=>{st.tts=JSON.parse(all).map(normTT);st.cur=cur;save();render()}});return}
    if(c('#jd-wipe')){const sn=snap();if(!Object.keys(tt.cells).length){toast('Jadval allaqachon bo‘sh');return}tt.cells={};save();render();toast('Barcha darslar tozalandi',{undo:()=>restore(sn)});return}});
  sec.addEventListener('change',e=>{const t=e.target,tt=T();
    if(t.id=='jd-name'){const v=t.value.trim();if(v){tt.name=v;save();$('jd-tt').innerHTML=st.tts.map(x=>`<option value="${esc(x.id)}"${x.id==st.cur?' selected':''}>${esc(x.name)}</option>`).join('')}return}
    if(t.dataset.show){tt.show[t.dataset.show]=t.checked;save();return}
    if(t.id=='jd-wn'){tt.wn=t.value;save();render();return}
    if(t.id=='jd-ref'){if(okD(t.value)){tt.ref=t.value;save();render()}return}
    if(t.dataset.ps!=null||t.dataset.pe!=null){const i=+(t.dataset.ps??t.dataset.pe);if(!okT(t.value))return;tt.periods[i][t.dataset.ps!=null?'s':'e']=t.value;
      if(t.dataset.ps!=null&&toMin(tt.periods[i].e)<=toMin(t.value)){const len=i&&tt.periods[i-1]?toMin(tt.periods[i-1].e)-toMin(tt.periods[i-1].s):45;tt.periods[i].e=fromMin(toMin(t.value)+len)}save();render();const x=el.querySelector(`[data-${t.dataset.ps!=null?'ps':'pe'}="${i}"]`);if(x)x.focus();return}
    if(t.id=='jd-hs'){$('jd-hd').value=nextLessonDate(tt,t.value,pd(today()));return}
    if(t.id=='jd-hfs'){st.ui.hws=t.value;save();render();return}});
  sec.addEventListener('input',e=>{if(/^jd-g\d$/.test(e.target.id))genPreview()});
  sec.addEventListener('submit',e=>{e.preventDefault();if(e.target.id!='jd-hwf')return;const tt=T(),tx=$('jd-ht').value.trim(),sid=$('jd-hs').value,d=$('jd-hd').value;
    if(!tx){$('jd-ht').focus();toast('Vazifa matnini yozing');return}if(!okD(d)){toast('Sanani tanlang');return}
    tt.hw.push({id:uid(),sid,text:tx,date:d,done:false,created:Date.now()});save();render();toast('Vazifa qo‘shildi — '+dueLabel(d));const i=$('jd-ht');if(i)i.focus()});
  const stepDay=n=>{const days=daysOf(T());let i=days.indexOf(mDay)+n;if(i<0){wkOff--;i=days.length-1}else if(i>=days.length){wkOff++;i=0}mDay=days[i];render()};
  let tx=null;sec.addEventListener('touchstart',e=>{if(e.target.closest('.jd-mlist'))tx=[e.touches[0].clientX,e.touches[0].clientY];else tx=null},{passive:true});
  sec.addEventListener('touchend',e=>{if(!tx)return;const dx=e.changedTouches[0].clientX-tx[0],dy=e.changedTouches[0].clientY-tx[1];tx=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)stepDay(dx<0?1:-1)});
  sec.addEventListener('keydown',e=>{if(st.ui.view!='hafta'||!e.target.closest('#jd-ml')||!['ArrowLeft','ArrowRight'].includes(e.key)||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;e.preventDefault();stepDay(e.key=='ArrowLeft'?-1:1);const x=el.querySelector('.jd-dch button.on');if(x)x.focus()});
  render()},
 onShow(){shown=true;if(el){render();startTick()}},
 onHide(){shown=false;stopTick()},
 summary(){const s=S.get(KEY,null);const tts=s&&Array.isArray(s.tts)&&s.tts.length?s.tts.map(normTT):(st?st.tts:sample().tts);const tt=tts.find(t=>t.id==(s&&s.cur))||tts[0];
  const ns=nowState(tt,new Date());const pend=tt.hw.filter(h=>!h.done).length,pl=pend?` · ${pend} vazifa`:'';
  if(ns.state=='lesson')return{value:ns.cur.sub.short||ns.cur.sub.name,label:`hozir · ${Math.ceil(ns.left/60)} daqiqa qoldi${pl}`};
  if(ns.state=='break'||ns.state=='before')return{value:ns.next.sub.short||ns.next.sub.name,label:`keyingi dars ${ns.next.s} da${pl}`};
  if(ns.state=='done')return{value:'Tugadi',label:`bugungi ${ns.L.length} ta dars o‘tdi${pl}`};
  return{value:'Dars yo‘q',label:(ns.next?'keyingi: '+HK[ns.next.date.getDay()].toLowerCase()+' '+ns.next.l.s:'bugun bo‘sh kun')+pl}}
});
})();
