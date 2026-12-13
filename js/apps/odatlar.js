/* ====== Odatlar ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,addM,dayDiff,num,uid,OYLAR,HK,HKs,cap,fdate,fshort,PAL,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const KEY='habits2';
const MON=[1,2,3,4,5,6,0]; /* hafta dushanbadan */
const SORT=[['manual','Qo‘lda'],['name','Nomi bo‘yicha'],['streak','Seriya bo‘yicha'],['rate','Bajarilish % bo‘yicha']];
const CHK='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const UP='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
const DN='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

/* ---------- sof mantiq ---------- */
const wkStart=d=>addD(d,-((d.getDay()+6)%7));
const val=(h,k)=>+(h.log[k]||0)||0;
const isDone=(h,k)=>h.type=='count'?val(h,k)>=h.target:val(h,k)>0;
const frac=(h,k)=>h.type=='count'?Math.min(1,val(h,k)/h.target):(val(h,k)>0?1:0);
const isSched=(h,d)=>h.sched.k=='days'?h.sched.days.includes(d.getDay()):true;
function weekCount(h,mon,until){let c=0;for(let i=0;i<7;i++){const d=addD(mon,i);if(until&&ds(d)>until)break;if(isDone(h,ds(d)))c++}return c}
function startDate(h){const ks=Object.keys(h.log).filter(k=>val(h,k)>0).sort();let s=h.created||ks[0]||today();if(ks[0]&&ks[0]<s)s=ks[0];return s}
/* seriya: rejadan tashqari kunlar seriyani uzmaydi; bugun hali tugamagan */
function stats(h,td){const T=pd(td),ks=Object.keys(h.log).filter(k=>k<=td&&isDone(h,k));const total=ks.length;let cur=0,best=0,unit='kun';
  const st=pd(startDate(h));
  if(h.sched.k=='weekly'){unit='hafta';const cw=wkStart(T);let w=wkStart(st),g=0;
    while(w<=cw&&g++<2000){const met=weekCount(h,w,td)>=h.sched.n;if(met){cur++;if(cur>best)best=cur}else if(+w!=+cw)cur=0;w=addD(w,7)}}
  else{let d=st,g=0;while(d<=T&&g++<40000){const k=ds(d);if(isDone(h,k)){cur++;if(cur>best)best=cur}else if(isSched(h,d)&&k!=td)cur=0;d=addD(d,1)}}
  /* so‘nggi 30 kun */
  let from=addD(T,-29);if(pd(h.created||td)>from)from=pd(h.created||td);let sch=0,dn=0,days=0;
  for(let d=from;d<=T;d=addD(d,1)){const k=ds(d),x=isDone(h,k);if(k==td&&!x)continue;days++;if(h.sched.k=='weekly'){if(x)dn++}else if(isSched(h,d)){sch++;if(x)dn++}}
  if(h.sched.k=='weekly')sch=h.sched.n/7*days;
  const rate=sch>0?Math.min(1,dn/sch):null;
  const wk=h.sched.k=='weekly'?{c:weekCount(h,wkStart(T),td),n:h.sched.n}:null;
  return{cur,best,unit,rate,total,wk}}
function dueToday(h,td){const T=pd(td);if(h.sched.k=='days')return isSched(h,T);if(h.sched.k=='weekly')return isDone(h,td)||weekCount(h,wkStart(T),td)<h.sched.n;return true}
function schedText(h){const s=h.sched;if(s.k=='weekly')return'Haftasiga '+s.n+' marta';if(s.k=='days'){const d=MON.filter(x=>s.days.includes(x));
  if(d.length==7)return'Har kuni';if(d.join()=='1,2,3,4,5')return'Ish kunlari';if(d.join()=='6,0')return'Dam olish kunlari';return d.map(x=>HKs[x]).join(', ')}return'Har kuni'}
FI._od={stats,dueToday,isDone,wkStart};

/* ---------- saqlash ---------- */
function norm(h,i){const type=h.type=='count'?'count':'bool';const s=h.sched&&typeof h.sched=='object'?h.sched:{k:'daily'};
  let sched={k:'daily'};if(s.k=='days'){const d=[...new Set((s.days||[]).map(Number).filter(x=>x>=0&&x<=6))];sched=d.length?{k:'days',days:d}:{k:'daily'}}
  else if(s.k=='weekly')sched={k:'weekly',n:Math.max(1,Math.min(7,Math.round(+s.n)||3))};
  const log={};if(h.log&&typeof h.log=='object')for(const[k,v]of Object.entries(h.log))if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&+v>0)log[k]=type=='count'?Math.min(99999,+v):1;
  return{id:h.id?String(h.id):uid(),name:String(h.name||'Odat').slice(0,80),color:h.color||PAL[i%PAL.length],type,target:type=='count'?Math.max(1,Math.round(+h.target)||1):1,
    unit:String(h.unit||'').slice(0,20),sched,note:String(h.note||'').slice(0,200),archived:!!h.archived,created:/^\d{4}-\d{2}-\d{2}$/.test(h.created||'')?h.created:'',log}}
function sample(){const T=new Date();let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const H=[{name:'Ertalab mashq',color:PAL[0],type:'bool',sched:{k:'daily'},note:'Uyg‘ongach 15 daqiqa cho‘zilish',p:.85},
    {name:'Suv ichish',color:PAL[1],type:'count',target:8,unit:'stakan',sched:{k:'daily'},p:.75},
    {name:'Kitob o‘qish',color:PAL[4],type:'count',target:20,unit:'bet',sched:{k:'days',days:[1,2,3,4,5]},p:.8},
    {name:'Sport zal',color:PAL[2],type:'bool',sched:{k:'weekly',n:3},p:.45},
    {name:'Ingliz tili',color:PAL[3],type:'bool',sched:{k:'days',days:[1,3,5]},note:'Duolingo + 10 ta yangi so‘z',p:.7}];
  return H.map(h=>{const log={},cr=ds(addD(T,-75));for(let i=75;i>=1;i--){const d=addD(T,-i),k=ds(d);const sc=h.sched.k!='days'||h.sched.days.includes(d.getDay());
      const p=i<12?Math.min(.97,h.p+.15):h.p;if(sc&&rnd()<p)log[k]=h.type=='count'?h.target+(rnd()<.3?1:0):1;else if(h.type=='count'&&sc&&rnd()<.6)log[k]=Math.ceil(h.target*rnd()*.8)}
    if(h.name=='Ertalab mashq')log[ds(T)]=1;if(h.name=='Suv ichish')log[ds(T)]=3;
    const o=Object.assign({},h,{created:cr,log});delete o.p;return o})}
function load(){let st=S.get(KEY,null),fresh=false;
  if(!st||typeof st!='object'||!Array.isArray(st.habits)){fresh=true;const v1=S.get('habits',null);
    if(Array.isArray(v1)&&v1.length)st={habits:v1.filter(x=>x&&typeof x=='object').map((x,i)=>{const log={};Object.keys(x.days||{}).forEach(k=>{if(x.days[k])log[k]=1});const ks=Object.keys(log).sort();return{id:x.id,name:x.n,color:PAL[i%PAL.length],type:'bool',sched:{k:'daily'},created:ks[0]||today(),log}})};
    else st={habits:sample()}}
  st.habits=st.habits.filter(h=>h&&typeof h=='object').map(norm);
  st.habits.forEach(h=>{if(!h.created)h.created=Object.keys(h.log).sort()[0]||today()});
  st.ui=Object.assign({sort:'manual',onlyToday:false,showArch:false},st.ui&&typeof st.ui=='object'?st.ui:{});
  if(!SORT.some(s=>s[0]==st.ui.sort))st.ui.sort='manual';
  st.v=2;if(fresh)S.set(KEY,st);return st}

let st=null,el=null,wOff=0,reorder=false,lp=null,lpFired=false;
const save=()=>S.set(KEY,st);
const snap=()=>JSON.stringify(st.habits);
const restore=s=>{st.habits=JSON.parse(s);save();render()};
const byId=id=>st.habits.find(h=>h.id==id);
function setVal(h,k,v){v=Math.max(0,Math.round(+v)||0);if(h.type=='bool')v=v?1:0;if(v)h.log[k]=v;else delete h.log[k];save()}

/* ---------- ko‘rinish ---------- */
function ring(done,tot){const r=30,c=2*Math.PI*r,p=tot?done/tot:0;
  return`<svg width="76" height="76" viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="${r}" fill="none" stroke="var(--soft2)" stroke-width="8"/><circle cx="38" cy="38" r="${r}" fill="none" stroke="${p>=1?'var(--ok)':'var(--acc)'}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c*p} ${c}" transform="rotate(-90 38 38)"/><text x="38" y="43" text-anchor="middle" font-size="16" font-weight="700" fill="var(--ink)">${Math.round(p*100)}%</text></svg>`}
function cellHTML(h,d,td){const k=ds(d),fut=k>td,v=val(h,k),dn=isDone(h,k),sc=isSched(h,d),f=frac(h,k);
  const lbl=`${h.name}, ${fdate(d,true)}: ${h.type=='count'?v+' / '+h.target+(h.unit?' '+h.unit:''):dn?'bajarilgan':'bajarilmagan'}${sc?'':' (rejada yo‘q)'}`;
  let inner='';if(dn)inner=CHK;else if(h.type=='count'&&v>0)inner=`<small>${v}/${h.target}</small>`;
  return`<button class="od-c${dn?' on':''}${sc||f>0?'':' off'}${k==td?' td':''}" data-k="${k}" ${fut?'disabled':''} aria-label="${esc(lbl)}" ${h.type=='bool'?`aria-pressed="${dn}"`:''} title="${esc(lbl)}" style="--f:${Math.round(f*100)}%">${inner}</button>`}
function visible(){const td=today();let a=st.habits.filter(h=>!h.archived);if(st.ui.onlyToday)a=a.filter(h=>dueToday(h,td));
  if(st.ui.sort!='manual'){const S2=new Map(a.map(h=>[h,stats(h,td)]));
    const c={name:(x,y)=>x.name.localeCompare(y.name,'uz'),streak:(x,y)=>S2.get(y).cur-S2.get(x).cur,rate:(x,y)=>(S2.get(y).rate||0)-(S2.get(x).rate||0)}[st.ui.sort];a=a.slice().sort(c)}
  return a}
function render(){if(!el)return;const td=today(),T=pd(td),mon=addD(wkStart(T),7*wOff),days=[...Array(7)].map((_,i)=>addD(mon,i));
  /* bugungi xulosa */
  const act=st.habits.filter(h=>!h.archived),due=act.filter(h=>dueToday(h,td)),dn=due.filter(h=>isDone(h,td));
  const left=due.filter(h=>!isDone(h,td));
  $('od-today').innerHTML=act.length?`${ring(dn.length,due.length)}<div><div class="od-tbig">${dn.length} / ${due.length}</div><div class="muted small">${due.length?(dn.length==due.length?'Bugungi barcha odatlar bajarildi!':'bugungi odat bajarildi'):'Bugun rejada odat yo‘q'}</div>
    ${left.length?`<div class="od-left">${left.map(h=>`<button class="chip" data-quick="${esc(h.id)}" title="Bugun uchun belgilash"><i class="dotc" style="background:${esc(h.color)}"></i>${esc(h.name)}${h.type=='count'?` <span class="muted tiny">${val(h,td)}/${h.target}</span>`:''}</button>`).join('')}</div>`:''}</div>`:'<div class="muted">Hali odat qo‘shilmagan.</div>';
  /* hafta navigatsiyasi */
  const e=days[6];$('od-wl').textContent=(mon.getMonth()==e.getMonth()?mon.getDate():fshort(mon))+' – '+fdate(e);
  $('od-wtd').disabled=wOff==0;$('od-wn').disabled=wOff>=0;
  $('od-sort').value=st.ui.sort;$('od-ot').setAttribute('aria-pressed',st.ui.onlyToday);$('od-ot').classList.toggle('on',st.ui.onlyToday);
  $('od-ro').hidden=st.ui.sort!='manual';$('od-ro').classList.toggle('on',reorder);$('od-ro').textContent=reorder?'Tayyor':'Tartiblash';
  /* jadval */
  const list=visible();
  const hdr=`<div class="od-row od-hdr" aria-hidden="true"><div class="od-n"></div><div class="od-cells">${days.map(d=>`<div class="od-dh${ds(d)==td?' td':''}">${HKs[d.getDay()]}<b>${d.getDate()}</b></div>`).join('')}</div><div class="od-sd"></div></div>`;
  $('od-grid').innerHTML=list.length?hdr+list.map((h,i)=>{const s=stats(h,td);
    const sub=[schedText(h)];if(h.type=='count')sub.push(h.target+(h.unit?' '+h.unit:'')+' / kun');if(s.wk)sub.push(`bu hafta ${s.wk.c}/${s.wk.n}`);
    return`<div class="od-row" data-id="${esc(h.id)}" style="--hc:${esc(h.color)}">
     <div class="od-n">${reorder?`<div class="od-ro"><button class="ghost sm od-ib" data-act="up" aria-label="Yuqoriga" ${i==0?'disabled':''}>${UP}</button><button class="ghost sm od-ib" data-act="down" aria-label="Pastga" ${i==list.length-1?'disabled':''}>${DN}</button></div>`:''}
      <button class="od-nm" data-act="detail" aria-label="${esc(h.name)} — batafsil"><span class="od-dot"></span><span><b>${esc(h.name)}</b><small>${esc(sub.join(' · '))}${h.note?'<br><i>'+esc(h.note)+'</i>':''}</small></span></button></div>
     <div class="od-cells">${days.map(d=>cellHTML(h,d,td)).join('')}</div>
     <div class="od-sd"><span class="od-sk${s.cur?' on':''}" title="Joriy seriya"><b>${s.cur}</b> ${s.unit}</span><span class="muted tiny" title="So‘nggi 30 kun">${s.rate==null?'—':Math.round(s.rate*100)+'%'}</span></div></div>`}).join('')
    :`<div class="empty">${act.length?'Bugun rejada odat yo‘q. «Faqat bugungi» filtrini o‘chirib ko‘ring.':'Odat qo‘shish uchun «Yangi odat» tugmasini bosing.'}</div>`;
  /* arxiv */
  const ar=st.habits.filter(h=>h.archived);$('od-arb').hidden=!ar.length;$('od-arb').textContent=(st.ui.showArch?'Arxivni yashirish':'Arxiv')+' ('+ar.length+')';
  $('od-arch').innerHTML=st.ui.showArch&&ar.length?`<h3>Arxivdagi odatlar</h3><ul class="list">${ar.map(h=>`<li data-id="${esc(h.id)}"><span class="dotc" style="background:${esc(h.color)}"></span><span class="grow">${esc(h.name)} <span class="muted tiny">· jami ${stats(h,td).total} marta</span></span><button class="ghost sm" data-act="unarch">Tiklash</button><button class="x" data-act="del" aria-label="O‘chirish">×</button></li>`).join('')}</ul>`:''}

/* ---------- amallar ---------- */
function tap(h,k,dir){const v=val(h,k);if(h.type=='bool')setVal(h,k,v?0:1);else setVal(h,k,Math.max(0,v+(dir||1)));render();
  const b=el.querySelector(`.od-row[data-id="${CSS.escape(h.id)}"] [data-k="${k}"]`);if(b)b.focus();
  if(k==today()&&isDone(h,k)&&(h.type=='bool'||val(h,k)==h.target)){const s=stats(h,k);if(s.cur>1&&h.sched.k!='weekly'&&[3,7,14,21,30,50,100,200,365].includes(s.cur))toast(`${h.name}: ${s.cur} kunlik seriya!`)}}
async function setExact(h,k){const v=val(h,k),b=document.createElement('div');
  b.innerHTML=`<p class="muted small" style="margin-top:0">${esc(fdate(pd(k),true))} · maqsad: ${h.target}${h.unit?' '+esc(h.unit):''}</p>
   <div class="row" style="flex-wrap:nowrap"><button type="button" class="ghost" data-d="-1" aria-label="Kamaytirish" style="width:52px">−</button><input type="number" id="od-sx" min="0" max="99999" inputmode="numeric" value="${v}" style="text-align:center;font-size:22px"><button type="button" class="ghost" data-d="1" aria-label="Ko‘paytirish" style="width:52px">+</button></div>
   <div class="row tight" style="margin-top:10px"><button type="button" class="chip" data-set="0">Tozalash</button><button type="button" class="chip" data-set="${h.target}">Maqsad: ${h.target}</button>${h.target>2?`<button type="button" class="chip" data-set="${Math.ceil(h.target/2)}">Yarmi: ${Math.ceil(h.target/2)}</button>`:''}</div>`;
  b.addEventListener('click',e=>{const i=b.querySelector('#od-sx');const d=e.target.closest('[data-d]');if(d)i.value=Math.max(0,(+i.value||0)+ +d.dataset.d);const s=e.target.closest('[data-set]');if(s)i.value=s.dataset.set});
  const r=await modal(h.name,b,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>m.querySelector('#od-sx').value}],{enter:true});
  if(r==null)return;setVal(h,k,r);render()}
function move(id,dir){const a=visible(),i=a.findIndex(h=>h.id==id),j=i+dir;if(i<0||j<0||j>=a.length)return;const x=st.habits.indexOf(a[i]),y=st.habits.indexOf(a[j]);
  [st.habits[x],st.habits[y]]=[st.habits[y],st.habits[x]];save();render();const b=el.querySelector(`.od-row[data-id="${CSS.escape(id)}"] [data-act="${dir<0?'up':'down'}"]`);if(b&&!b.disabled)b.focus()}
function delHabit(h){const s=snap();st.habits=st.habits.filter(x=>x!==h);save();render();toast('«'+h.name+'» o‘chirildi',{undo:()=>restore(s)})}
function archive(h,on){const s=snap();h.archived=on;save();render();toast(on?'Arxivga olindi':'Arxivdan tiklandi',{undo:()=>restore(s)})}

async function editHabit(h){const isNew=!h;const o=h?JSON.parse(JSON.stringify(h)):{name:'',color:PAL[st.habits.length%PAL.length],type:'bool',target:8,unit:'',sched:{k:'daily'},note:''};
  let col=o.color,days=o.sched.k=='days'?o.sched.days.slice():[1,2,3,4,5];
  const b=document.createElement('div');b.className='stack';
  b.innerHTML=`<label class="f">Nomi<input id="od-f-n" value="${esc(o.name)}" placeholder="Masalan: Ertalab yugurish" autocomplete="off" maxlength="80"></label>
  <div><div class="muted small" style="margin-bottom:6px">Rangi</div><div class="row tight">${PAL.map(c=>`<button type="button" class="od-sw" data-c="${c}" style="background:${c}" aria-label="Rang ${c}" aria-pressed="${c==col}"></button>`).join('')}</div></div>
  <label class="f">Turi<select id="od-f-t"><option value="bool"${o.type=='bool'?' selected':''}>Ha / yo‘q — bajarildi yoki yo‘q</option><option value="count"${o.type=='count'?' selected':''}>Miqdor — kunlik maqsad bilan</option></select></label>
  <div class="grid" id="od-f-cnt" style="grid-template-columns:1fr 1fr"><label class="f">Kunlik maqsad<input type="number" id="od-f-g" min="1" max="99999" inputmode="numeric" value="${o.type=='count'?o.target:8}"></label><label class="f">Birlik<input id="od-f-u" value="${esc(o.unit)}" placeholder="stakan, bet, daqiqa…" maxlength="20"></label></div>
  <label class="f">Jadval<select id="od-f-s"><option value="daily"${o.sched.k=='daily'?' selected':''}>Har kuni</option><option value="days"${o.sched.k=='days'?' selected':''}>Tanlangan hafta kunlari</option><option value="weekly"${o.sched.k=='weekly'?' selected':''}>Haftasiga N marta (istalgan kuni)</option></select></label>
  <div id="od-f-days" class="row tight" role="group" aria-label="Hafta kunlari">${MON.map(x=>`<button type="button" class="chip od-wd" data-wd="${x}" aria-pressed="${days.includes(x)}">${HKs[x]}</button>`).join('')}</div>
  <label class="f" id="od-f-wk">Haftasiga necha marta<input type="number" id="od-f-wn" min="1" max="7" inputmode="numeric" value="${o.sched.k=='weekly'?o.sched.n:3}"></label>
  <label class="f">Eslatma matni (ixtiyoriy)<input id="od-f-no" value="${esc(o.note)}" placeholder="Masalan: nonushtadan keyin" maxlength="200"></label>`;
  const vis=(id,on)=>{b.querySelector('#'+id).style.display=on?'':'none'};const sync=()=>{vis('od-f-cnt',b.querySelector('#od-f-t').value=='count');const s=b.querySelector('#od-f-s').value;vis('od-f-days',s=='days');vis('od-f-wk',s=='weekly');
    $$('.od-wd',b).forEach(x=>{const on=days.includes(+x.dataset.wd);x.setAttribute('aria-pressed',on);x.classList.toggle('on',on)})};
  b.addEventListener('click',e=>{const c=e.target.closest('[data-c]');if(c){col=c.dataset.c;$$('[data-c]',b).forEach(x=>x.setAttribute('aria-pressed',x===c))}
    const w=e.target.closest('[data-wd]');if(w){const n=+w.dataset.wd;days=days.includes(n)?days.filter(x=>x!=n):[...days,n];sync()}});
  b.addEventListener('change',sync);sync();
  const r=await modal(isNew?'Yangi odat':'Odatni tahrirlash',b,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:isNew?'Qo‘shish':'Saqlash',value:m=>{const g=id=>m.querySelector('#'+id).value;
    return{name:g('od-f-n').trim(),type:g('od-f-t'),target:+g('od-f-g'),unit:g('od-f-u').trim(),sk:g('od-f-s'),wn:+g('od-f-wn'),note:g('od-f-no').trim()}}}],{enter:true});
  if(!r)return;if(!r.name){toast('Odat nomini yozing');return editHabit(h&&byId(h.id))}
  const sched=r.sk=='days'?(days.length?{k:'days',days:days.slice().sort()}:{k:'daily'}):r.sk=='weekly'?{k:'weekly',n:r.wn}:{k:'daily'};
  const n=norm({id:o.id,name:r.name,color:col,type:r.type,target:r.target,unit:r.unit,sched,note:r.note,archived:o.archived,created:o.created||today(),log:o.log||{}},0);
  if(isNew){st.habits.push(n);toast('Odat qo‘shildi')}else{const i=st.habits.findIndex(x=>x.id==h.id);if(i<0)return;st.habits[i]=n;toast('Saqlandi')}
  save();render()}

/* ---------- batafsil oyna ---------- */
async function detail(h){let cm=pd(today());cm.setDate(1);const b=document.createElement('div');b.className='od-dt';
  const draw=()=>{h=byId(h.id);if(!h)return;const td=today(),s=stats(h,td),y=cm.getFullYear(),m=cm.getMonth(),first=new Date(y,m,1),nd=new Date(y,m+1,0).getDate(),lead=(first.getDay()+6)%7;
    let monthDone=0;for(let i=1;i<=nd;i++)if(isDone(h,ds(new Date(y,m,i))))monthDone++;
    let cal='';for(let i=0;i<lead;i++)cal+='<span></span>';
    for(let i=1;i<=nd;i++){const d=new Date(y,m,i),k=ds(d),f=frac(h,k),v=val(h,k);cal+=`<button type="button" class="od-cd${isDone(h,k)?' on':''}${isSched(h,d)?'':' off'}${k==td?' td':''}" data-k="${k}" ${k>td?'disabled':''} style="--f:${Math.round(f*100)}%" aria-label="${esc(fdate(d,true))}${h.type=='count'?': '+v+'/'+h.target:isDone(h,k)?': bajarilgan':''}">${i}</button>`}
    /* 12 haftalik issiqlik xaritasi */
    const ws=addD(wkStart(pd(td)),-77);let hm='';for(let w=0;w<12;w++){hm+='<div>';for(let i=0;i<7;i++){const d=addD(ws,w*7+i),k=ds(d);hm+=`<i title="${esc(fshort(d))}" style="opacity:${k>td?0:.12+.88*frac(h,k)}"></i>`}hm+='</div>'}
    b.innerHTML=`<div class="row tight" style="margin-bottom:10px"><span class="dotc" style="background:${esc(h.color)};width:14px;height:14px"></span><span class="muted small">${esc(schedText(h))}${h.type=='count'?' · '+h.target+' '+esc(h.unit||'marta')+' / kun':''}</span></div>
     ${h.note?`<p class="small" style="margin:0 0 10px"><i>${esc(h.note)}</i></p>`:''}
     <div class="od-ds"><div class="stat"><b>${s.cur}</b><small>joriy seriya, ${s.unit}</small></div><div class="stat"><b>${s.best}</b><small>eng uzun, ${s.unit}</small></div><div class="stat"><b>${s.rate==null?'—':Math.round(s.rate*100)+'%'}</b><small>so‘nggi 30 kun</small></div><div class="stat"><b>${s.total}</b><small>jami bajarilgan</small></div></div>
     <div class="row between" style="margin:16px 0 6px"><button type="button" class="ghost sm" data-m="-1" aria-label="Oldingi oy">‹</button><b>${cap(OYLAR[m])} ${y} <span class="muted tiny">· ${monthDone} kun</span></b><button type="button" class="ghost sm" data-m="1" aria-label="Keyingi oy" ${y*12+m>=new Date().getFullYear()*12+new Date().getMonth()?'disabled':''}>›</button></div>
     <div class="od-cal" style="--hc:${esc(h.color)}">${MON.map(x=>`<span class="od-cw">${HKs[x]}</span>`).join('')}${cal}</div>
     <p class="muted tiny" style="margin:6px 0 0">Kunni bosing — belgilash yoki bekor qilish${h.type=='count'?' (miqdorli odatda maqsadga to‘ldiriladi)':''}.</p>
     <div style="margin-top:14px"><b class="small">So‘nggi 12 hafta</b><div class="od-hm" style="--hc:${esc(h.color)}">${hm}</div></div>`};
  b.addEventListener('click',e=>{const mm=e.target.closest('[data-m]');if(mm){cm=addM(cm,+mm.dataset.m);draw();return}
    const c=e.target.closest('[data-k]');if(c&&!c.disabled){const k=c.dataset.k;setVal(h,k,isDone(h,k)?0:h.target);draw();render();const nb=b.querySelector(`[data-k="${k}"]`);if(nb)nb.focus()}});
  draw();
  const r=await modal(h.name,b,[{label:'O‘chirish',value:'del',cls:'danger'},{label:h.archived?'Tiklash':'Arxivlash',value:'arch',cls:'ghost'},{label:'Tahrirlash',value:'edit',cls:'ghost'},{label:'Yopish',value:null}]);
  h=byId(h.id);if(!h)return;
  if(r=='del'){if(await confirmBox(`«${h.name}» odati va uning ${stats(h,today()).total} ta belgisi o‘chirilsinmi?`,'O‘chirish',true))delHabit(h)}
  else if(r=='arch')archive(h,!h.archived);else if(r=='edit')editHabit(h)}

/* ---------- ilova ---------- */
const CSSs=`<style>
#odatlar [hidden]{display:none!important}
#odatlar .od-top{display:flex;flex-wrap:wrap;gap:16px;align-items:center;background:var(--soft);border-radius:var(--r);padding:14px 16px;margin-bottom:16px}
#odatlar #od-today{display:flex;gap:16px;align-items:center;flex:1 1 260px}
#odatlar .od-tbig{font-size:28px;font-weight:700;letter-spacing:-.01em;line-height:1.1}
#odatlar .od-left{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
#odatlar .od-left .chip{background:var(--card);border-color:var(--line)}
#odatlar .od-tb{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}
#odatlar .od-wk{display:flex;align-items:center;gap:4px}
#odatlar .od-wk b{min-width:150px;text-align:center;font-size:15px}
#odatlar .od-tb select{width:auto;flex:0 1 210px}
#odatlar .od-wrap{container-type:inline-size}
#odatlar .od-row{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"n s" "c c";gap:6px 10px;padding:10px 0;border-bottom:1px solid var(--line);align-items:center}
#odatlar .od-hdr{padding:0 0 4px;border:0}#odatlar .od-hdr .od-n,#odatlar .od-hdr .od-sd{display:none}
#odatlar .od-n{grid-area:n;display:flex;gap:6px;align-items:center}
#odatlar .od-cells{grid-area:c;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
#odatlar .od-sd{grid-area:s;display:flex;flex-direction:column;align-items:flex-end;line-height:1.2}
#odatlar .od-dh{text-align:center;font-size:12px;color:var(--mut);line-height:1.2}#odatlar .od-dh b{display:block;font-size:14px;color:var(--ink)}
#odatlar .od-dh.td,#odatlar .od-dh.td b{color:var(--acc2)}
#odatlar .od-nm{background:transparent;color:var(--ink);font-weight:400;text-align:left;white-space:normal;display:flex;gap:10px;align-items:flex-start;padding:6px 8px;flex:1}
#odatlar .od-nm:hover{background:var(--soft)}
#odatlar .od-nm b{display:block;font-weight:600;line-height:1.3}#odatlar .od-nm small{color:var(--mut);font-size:13px;line-height:1.35;display:block}
#odatlar .od-dot{width:12px;height:12px;border-radius:50%;background:var(--hc);flex:none;margin-top:5px}
#odatlar .od-c{height:44px;min-height:44px;padding:0;border-radius:10px;background:linear-gradient(to top,color-mix(in srgb,var(--hc) 45%,transparent) var(--f),var(--soft) var(--f));color:var(--ink);border:2px solid transparent;display:grid;place-items:center;font-weight:600}
#odatlar .od-c:hover:not(:disabled){border-color:var(--hc)}
#odatlar .od-c.on{background:var(--hc);color:#fff}
#odatlar .od-c.off:not(.on){background:repeating-linear-gradient(135deg,var(--soft) 0 5px,transparent 5px 9px);opacity:.8}

#odatlar .od-c.td{box-shadow:0 0 0 2px var(--card),0 0 0 4px var(--acc)}
#odatlar .od-c:disabled{opacity:.35;cursor:default}
#odatlar .od-c small{font-size:11px;font-weight:600;letter-spacing:-.02em}
#odatlar .od-sk{font-size:14px;color:var(--mut);white-space:nowrap}#odatlar .od-sk b{font-size:20px;color:var(--ink)}#odatlar .od-sk.on b{color:var(--acc)}
#odatlar .od-ro{display:flex;flex-direction:column;gap:2px}#odatlar .od-ib{width:36px;padding:0;display:grid;place-items:center}
#odatlar .od-tb .chip.on,#odatlar .od-tb button.on{background:var(--ink);color:var(--bg)}
@container (min-width:680px){
 #odatlar .od-row{grid-template-columns:minmax(180px,1fr) minmax(300px,420px) 88px;grid-template-areas:"n c s"}
 #odatlar .od-hdr .od-n,#odatlar .od-hdr .od-sd{display:block}}
@media(max-width:520px){#odatlar .od-wk b{min-width:0;flex:1}#odatlar .od-wk{flex:1 1 100%}#odatlar .od-c{border-radius:8px}}
.od-sw{width:36px;height:36px;min-height:36px;border-radius:50%;padding:0;border:3px solid transparent}
.od-sw[aria-pressed=true]{border-color:var(--ink);box-shadow:inset 0 0 0 2px var(--card)}
.od-wd[aria-pressed=true]{background:var(--ink);color:var(--bg)}
.od-dt .od-ds{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.od-dt .od-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
.od-dt .od-cw{text-align:center;font-size:12px;color:var(--mut)}
.od-dt .od-cd{min-height:40px;height:40px;padding:0;border-radius:8px;font-weight:500;color:var(--ink);background:linear-gradient(to top,color-mix(in srgb,var(--hc) 45%,transparent) var(--f),var(--soft) var(--f));border:2px solid transparent}
.od-dt .od-cd:hover:not(:disabled){border-color:var(--hc)}
.od-dt .od-cd.on{background:var(--hc);color:#fff}.od-dt .od-cd.off:not(.on){opacity:.55}
.od-dt .od-cd.td{border-color:var(--acc)}.od-dt .od-cd:disabled{opacity:.3;cursor:default}
.od-dt .od-hm{display:flex;gap:3px;margin-top:6px;overflow-x:auto}
.od-dt .od-hm div{display:flex;flex-direction:column;gap:3px}
.od-dt .od-hm i{display:block;width:16px;height:16px;border-radius:3px;background:var(--hc)}
@media(min-width:520px){.od-dt .od-ds{grid-template-columns:repeat(4,minmax(0,1fr))}}
</style>`;

FI.app('odatlar',{
 init(sec){el=sec;st=load();
  sec.innerHTML=CSSs+`<div class="head"><div><h2>Odatlar</h2><p class="sub">Har kungi kichik qadamlar — seriyalar, jadval va statistika.</p></div><button id="od-add">+ Yangi odat</button></div>
  <div class="od-top"><div id="od-today" aria-live="polite"></div></div>
  <div class="od-tb">
   <div class="od-wk"><button class="ghost sm" id="od-wp" aria-label="Oldingi hafta">‹</button><b id="od-wl"></b><button class="ghost sm" id="od-wn" aria-label="Keyingi hafta">›</button><button class="ghost sm" id="od-wtd">Bugun</button></div>
   <span class="grow"></span>
   <button class="chip" id="od-ot" aria-pressed="false">Faqat bugungi</button>
   <select id="od-sort" aria-label="Saralash">${SORT.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select>
   <button class="ghost sm" id="od-ro">Tartiblash</button>
  </div>
  <div class="od-wrap"><div id="od-grid"></div></div>
  <p class="muted tiny" style="margin-top:10px">Katakni bosing — belgilash. Miqdorli odatda har bosish +1; aniq son kiritish uchun uzoq bosing yoki sichqonchaning o‘ng tugmasini bosing (klaviaturada <kbd>−</kbd> kamaytiradi). Chiziqli kataklar — rejada yo‘q kunlar, ular seriyani uzmaydi.</p>
  <div class="row" style="margin-top:8px"><button class="ghost sm" id="od-arb" hidden></button></div><div id="od-arch"></div>`;
  $('od-add').onclick=()=>editHabit(null);
  $('od-wp').onclick=()=>{wOff--;render()};$('od-wn').onclick=()=>{if(wOff<0){wOff++;render()}};$('od-wtd').onclick=()=>{wOff=0;render()};
  $('od-ot').onclick=()=>{st.ui.onlyToday=!st.ui.onlyToday;save();render()};
  $('od-sort').onchange=e=>{st.ui.sort=e.target.value;if(st.ui.sort!='manual')reorder=false;save();render()};
  $('od-ro').onclick=()=>{reorder=!reorder;render()};
  $('od-arb').onclick=()=>{st.ui.showArch=!st.ui.showArch;save();render()};
  const cellOf=e=>{const c=e.target.closest('.od-c');if(!c||c.disabled)return null;const h=byId(c.closest('.od-row').dataset.id);return h?{c,h,k:c.dataset.k}:null};
  sec.addEventListener('click',e=>{const q=e.target.closest('[data-quick]');if(q){const h=byId(q.dataset.quick);if(h)tap(h,today());return}
    const x=cellOf(e);if(x){if(lpFired){lpFired=false;return}tap(x.h,x.k);return}
    const a=e.target.closest('[data-act]');if(!a)return;const r=a.closest('[data-id]'),h=r&&byId(r.dataset.id);if(!h)return;
    switch(a.dataset.act){case'detail':detail(h);break;case'up':move(h.id,-1);break;case'down':move(h.id,1);break;case'unarch':archive(h,false);break;
      case'del':confirmBox(`«${h.name}» butunlay o‘chirilsinmi?`,'O‘chirish',true).then(ok=>{if(ok)delHabit(h)});break}});
  sec.addEventListener('contextmenu',e=>{const x=cellOf(e);if(!x||x.h.type!='count')return;e.preventDefault();clearTimeout(lp);if(lpFired)return;lpFired=true;setExact(x.h,x.k).then(()=>{setTimeout(()=>lpFired=false,50)})});
  sec.addEventListener('pointerdown',e=>{const x=cellOf(e);if(!x||x.h.type!='count'||e.button>0)return;lpFired=false;clearTimeout(lp);lp=setTimeout(()=>{lpFired=true;setExact(x.h,x.k).then(()=>setTimeout(()=>lpFired=false,50))},550)});
  ['pointerup','pointerleave','pointercancel'].forEach(ev=>sec.addEventListener(ev,()=>clearTimeout(lp)));
  sec.addEventListener('keydown',e=>{const x=cellOf(e);if(!x)return;
    if(e.key=='-'||e.key=='Backspace'){e.preventDefault();tap(x.h,x.k,-1)}
    else if(e.key=='ArrowLeft'||e.key=='ArrowRight'){const cs=$$('.od-c',x.c.parentNode),i=cs.indexOf(x.c)+(e.key=='ArrowLeft'?-1:1);if(cs[i]&&!cs[i].disabled){e.preventDefault();cs[i].focus()}}
    else if(e.key=='ArrowUp'||e.key=='ArrowDown'){const rows=$$('.od-row[data-id]',sec),ri=rows.indexOf(x.c.closest('.od-row'))+(e.key=='ArrowUp'?-1:1),col=$$('.od-c',x.c.parentNode).indexOf(x.c);
      if(rows[ri]){const t=$$('.od-c',rows[ri])[col];if(t){e.preventDefault();t.focus()}}}});
  render()},
 onShow(){if(el){st=load();render()}},
 summary(){const s=st||load(),td=today(),due=s.habits.filter(h=>!h.archived&&dueToday(h,td)),dn=due.filter(h=>isDone(h,td)).length;
  if(!s.habits.some(h=>!h.archived))return{value:'—',label:'odat qo‘shilmagan'};
  return{value:dn+' / '+due.length,label:due.length&&dn==due.length?'bugungi odatlar bajarildi':'odat bugun bajarildi'}}
});
})();
