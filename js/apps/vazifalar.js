/* ====== Vazifalar ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,addM,dayDiff,num,uid,OYLAR,HK,HKs,cap,fdate,fshort,PAL,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const KEY='tasks2';
const PRI=[{n:'Yo‘q',c:'var(--mut)'},{n:'Past',c:'var(--info)'},{n:'O‘rta',c:'var(--warn)'},{n:'Yuqori',c:'var(--bad)'}];
const REP={'':'Takrorlanmaydi',d:'Har kuni',wd:'Ish kunlari (Du–Ju)',w:'Har hafta',m:'Har oy'};
const REPs={d:'har kuni',wd:'ish kunlari',w:'har hafta',m:'har oy'};
const FILT=[['all','Hammasi'],['today','Bugun'],['up','Rejada'],['over','Muddati o‘tgan'],['done','Bajarilgan']];
const SORT=[['manual','Qo‘lda'],['due','Muddat bo‘yicha'],['pri','Muhimlik bo‘yicha'],['name','Nomi bo‘yicha'],['created','Yaratilgan vaqti']];
const WD=HK.map(s=>s.toLowerCase());
const SVG={
 check:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 up:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>',
 down:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
 rep:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 013-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 01-3 3H3"/></svg>',
 note:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
 grip:'<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>'
};

/* ---------- sof mantiq ---------- */
const nowHM=()=>{const n=new Date();return pad(n.getHours())+':'+pad(n.getMinutes())};
function step(d,rep){if(rep=='d')return addD(d,1);if(rep=='w')return addD(d,7);if(rep=='m')return addM(d,1);
  if(rep=='wd'){let x=addD(d,1);while(x.getDay()==0||x.getDay()==6)x=addD(x,1);return x}return null}
/* keyingi takror sanasi: muddatdan bir qadam, lekin bugundan oldin bo‘lmasin */
function nextDue(due,rep,td){const T=pd(td);let d=step(pd(due||td),rep),g=0;while(d<T&&g++<5000)d=step(d,rep);return ds(d)}
/* tezkor qo‘shish matnini tahlil qilish */
function parseQuick(s,td){let title=' '+s+' ',pri=null,due='',time='',rep='',tags=[],list=null;const T=pd(td);
  const rm=(re,fn)=>{title=title.replace(re,function(){const m=[...arguments];return fn(...m)===false?m[0]:' '})};
  rm(/(\s)!([1-3])(?=\s)/g,(m,p,n)=>{pri=4-(+n)});
  rm(/(\s)#([^\s#@!]+)/g,(m,p,tg)=>{tg=tg.toLowerCase();if(!tags.includes(tg))tags.push(tg)});
  rm(/(\s)@([^\s#@!]+)/g,(m,p,nm)=>{list=nm});
  rm(/(\s)har\s+(kuni|hafta|oy)(?=\s)/gi,(m,p,w)=>{rep={kuni:'d',hafta:'w',oy:'m'}[w.toLowerCase()]});
  rm(/(\s)ish\s+kunlari(?=\s)/gi,()=>{rep='wd'});
  rm(/(\s)(\d{1,2})\.(\d{1,2})(?:\.(\d{4}|\d{2}))?(?=\s)/g,(m,p,dd,mm,yy)=>{const y=yy?(yy.length==2?2000+ +yy:+yy):T.getFullYear();const x=new Date(y,+mm-1,+dd);if(+mm<1||+mm>12||x.getMonth()!=+mm-1)return false;if(!yy&&x<T)x.setFullYear(y+1);due=ds(x)});
  rm(/(\s)(?:soat\s+)?([01]?\d|2[0-3]):([0-5]\d)(?=\s)/gi,(m,p,h,mi)=>{time=pad(+h)+':'+mi});
  rm(/(\s)(bugun|ertaga|indinga)(?=\s)/gi,(m,p,w)=>{due=ds(addD(T,{bugun:0,ertaga:1,indinga:2}[w.toLowerCase()]))});
  rm(/(\s)(\d{1,3})\s+kun(?:dan)?\s+keyin(?=\s)/gi,(m,p,n)=>{due=ds(addD(T,+n))});
  rm(/(\s)keyingi\s+hafta(?=\s)/gi,()=>{due=ds(addD(T,((8-T.getDay())%7)||7))});
  rm(new RegExp('(\\s)('+WD.join('|')+')(?=\\s)','gi'),(m,p,w)=>{const i=WD.indexOf(w.toLowerCase());due=ds(addD(T,(i-T.getDay()+7)%7))});
  if(time&&!due)due=td;
  return{title:title.replace(/\s+/g,' ').trim(),pri,due,time,rep,tags,list}}
function bucket(t,td){if(!t.due)return'none';if(isOver(t,td))return'over';if(t.due==td)return'today';
  const T=pd(td);if(t.due==ds(addD(T,1)))return'tom';if(t.due<=ds(addD(T,(7-T.getDay())%7)))return'week';return'later'}
function isOver(t,td){if(t.done||!t.due)return false;if(t.due<td)return true;return t.due==td&&!!t.time&&t.time<nowHM()}
function dueLabel(t,td){if(!t.due)return'';const n=dayDiff(pd(td),pd(t.due));
  if(n==0)return'Bugun';if(n==1)return'Ertaga';if(n==-1)return'Kecha';if(n==2)return'Indinga';
  if(n>2&&n<7)return HK[pd(t.due).getDay()];if(n<0)return Math.abs(n)+' kun oldin';
  const d=pd(t.due);return fshort(d)+(d.getFullYear()!=pd(td).getFullYear()?' '+d.getFullYear():'')}
FI._vz={parseQuick,nextDue,bucket,isOver,dueLabel,step};

/* ---------- saqlash ---------- */
function defLists(){return[{id:'l-shaxsiy',name:'Shaxsiy',color:PAL[0]},{id:'l-ish',name:'Ish',color:PAL[1]},{id:'l-xarid',name:'Xaridlar',color:PAL[2]}]}
function sample(L){const t=new Date(),d=n=>ds(addD(t,n)),now=Date.now(),[a,b,c]=L.map(l=>l.id);let k=0;
  const sb=(...x)=>x.map(([s,dn])=>({id:uid(),t:s,d:!!dn}));
  const T=o=>Object.assign({id:uid(),created:now-(k++)*3600e3,tags:[],subs:[],note:'',pri:0,due:'',time:'',rep:'',done:false},o);
  return[
  T({list:b,title:'Oylik hisobotni tayyorlash',pri:3,due:d(0),time:'17:00',tags:['hisobot'],note:'Sotuv bo‘limidan oxirgi raqamlarni so‘rash kerak.',subs:sb(['Sotuv raqamlarini yig‘ish',1],['Grafiklarni chizish'],['Rahbarga yuborish'])}),
  T({list:a,title:'Kommunal to‘lovlarni to‘lash',pri:2,due:d(-1),tags:['uy'],rep:'m'}),
  T({list:c,title:'Non, sut va tuxum olish',due:d(0),tags:['bozor']}),
  T({list:a,title:'Onamga qo‘ng‘iroq qilish',pri:2,due:d(0),rep:'w'}),
  T({list:a,title:'Ingliz tili: 20 ta yangi so‘z',pri:1,due:d(0),tags:['o‘qish'],rep:'d'}),
  T({list:b,title:'Jamoa yig‘ilishi',due:d(1),time:'10:00',tags:['uchrashuv'],rep:'wd'}),
  T({list:b,title:'Mijozga taklif xatini yozish',pri:3,due:d(2),note:'Narxlar jadvalini ilova qilish.'}),
  T({list:a,title:'«O‘tkan kunlar» romanidan 50 bet o‘qish',pri:1,due:d(5),tags:['o‘qish']}),
  T({list:c,title:'Bolalar uchun qishki kiyim',subs:sb(['Kurtka'],['Qo‘lqop',1],['Etik'])}),
  T({list:a,title:'Avtomobilni texnik ko‘rikdan o‘tkazish',due:d(12),tags:['mashina']}),
  T({list:b,title:'Eski hujjatlarni arxivlash',done:true,doneAt:now-864e5}),
  T({list:a,title:'Dorixonadan vitamin olish',done:true,doneAt:now-2*864e5,tags:['sog‘liq']})]}
function normTask(t,lists){const done=!!(t.done);return{id:t.id?String(t.id):uid(),list:lists.some(l=>l.id==t.list)?t.list:lists[0].id,
  title:String(t.title==null?'':t.title).trim()||'Nomsiz vazifa',done,pri:[0,1,2,3].includes(+t.pri)?+t.pri:0,
  due:/^\d{4}-\d{2}-\d{2}$/.test(t.due||'')?t.due:'',time:/^\d{2}:\d{2}$/.test(t.time||'')?t.time:'',
  tags:Array.isArray(t.tags)?[...new Set(t.tags.filter(Boolean).map(x=>String(x).toLowerCase()))]:[],note:String(t.note||''),
  subs:Array.isArray(t.subs)?t.subs.filter(s=>s&&s.t).map(s=>({id:s.id||uid(),t:String(s.t),d:!!s.d})):[],
  rep:Object.prototype.hasOwnProperty.call(REP,t.rep||'')?(t.rep||''):'',created:+t.created||Date.now(),doneAt:done?(+t.doneAt||Date.now()):null}}
function load(){let st=S.get(KEY,null),fresh=false;
  if(!st||typeof st!='object'||!Array.isArray(st.tasks)){fresh=true;const v1=S.get('tasks',null),lists=defLists();
    if(Array.isArray(v1)&&v1.length){const now=Date.now();st={lists,tasks:v1.filter(x=>x&&x.t!=null).map((x,i)=>({id:x.id,list:lists[0].id,title:x.t,done:!!x.d,created:now-i*1000,doneAt:x.d?now:null}))}}
    else st={lists,tasks:sample(lists)}}
  if(!Array.isArray(st.lists)||!st.lists.length)st.lists=defLists();
  st.lists=st.lists.filter(l=>l&&typeof l=='object').map((l,i)=>({id:l.id?String(l.id):uid(),name:String(l.name||'Ro‘yxat'),color:l.color||PAL[i%PAL.length]}));
  st.tasks=st.tasks.filter(t=>t&&typeof t=='object').map(t=>normTask(t,st.lists));
  st.ui=Object.assign({list:'all',filter:'all',sort:'manual',tag:'',showDone:false},st.ui&&typeof st.ui=='object'?st.ui:{});
  if(st.ui.list!='all'&&!st.lists.some(l=>l.id==st.ui.list))st.ui.list='all';
  if(!FILT.some(f=>f[0]==st.ui.filter))st.ui.filter='all';if(!SORT.some(f=>f[0]==st.ui.sort))st.ui.sort='manual';
  st.v=2;if(fresh)S.set(KEY,st);return st}

let st=null,el=null,q='',dragId=null;
const save=()=>S.set(KEY,st);
const snap=()=>JSON.stringify({lists:st.lists,tasks:st.tasks});
const restore=s=>{const o=JSON.parse(s);st.lists=o.lists;st.tasks=o.tasks;if(st.ui.list!='all'&&!st.lists.some(l=>l.id==st.ui.list))st.ui.list='all';save();render()};
const listOf=id=>st.lists.find(l=>l.id==id)||st.lists[0];
const findT=id=>st.tasks.find(t=>t.id==id);
const doneToday=t=>t.doneAt&&ds(new Date(t.doneAt))==today();

/* ---------- ko‘rinish ---------- */
function scope(){return st.ui.list=='all'?st.tasks:st.tasks.filter(t=>t.list==st.ui.list)}
function inFilter(t,f,td){switch(f){
  case'today':return!!t.due&&t.due<=td&&(!t.done||t.due==td||doneToday(t));
  case'up':return!!t.due&&t.due>td;
  case'over':return isOver(t,td);
  case'done':return t.done;
  default:return true}}
function matchQ(t,s){if(!s)return true;s=s.toLowerCase();return t.title.toLowerCase().includes(s)||t.note.toLowerCase().includes(s)||t.tags.some(x=>x.includes(s.replace(/^#/,'')))||t.subs.some(x=>x.t.toLowerCase().includes(s))}
const dueKey=t=>t.due?t.due+' '+(t.time||'99:99'):'9999';
const CMP={due:(a,b)=>dueKey(a).localeCompare(dueKey(b))||b.pri-a.pri,pri:(a,b)=>b.pri-a.pri||dueKey(a).localeCompare(dueKey(b)),
  name:(a,b)=>a.title.localeCompare(b.title,'uz',{sensitivity:'base'}),created:(a,b)=>b.created-a.created};
function compute(){const td=today(),f=st.ui.filter;let a=scope().filter(t=>matchQ(t,q));if(st.ui.tag)a=a.filter(t=>t.tags.includes(st.ui.tag));
  const base=a.filter(t=>inFilter(t,f,td));let act=base.filter(t=>!t.done),dn=base.filter(t=>t.done);
  if(CMP[st.ui.sort])act=act.slice().sort(CMP[st.ui.sort]);dn=dn.slice().sort((x,y)=>(y.doneAt||0)-(x.doneAt||0));return{td,base,act,dn}}

function metaHTML(t,td){const m=[];
  if(st.ui.list=='all'){const l=listOf(t.list);m.push(`<span class="vz-l"><i class="dotc" style="background:${esc(l.color)}"></i>${esc(l.name)}</span>`)}
  if(t.pri)m.push(`<span style="color:${PRI[t.pri].c};font-weight:600">${PRI[t.pri].n}</span>`);
  if(t.due){const o=isOver(t,td);m.push(`<span class="${o?'over':t.due==td&&!t.done?'tod':''}">${esc(dueLabel(t,td))}${t.time?' · '+t.time:''}</span>`)}
  if(t.rep)m.push(`<span class="vz-ic" title="Takrorlanadi">${SVG.rep}${REPs[t.rep]}</span>`);
  if(t.subs.length){const d=t.subs.filter(s=>s.d).length;m.push(`<span class="vz-ic"><span class="vz-sp"><i style="width:${Math.round(d/t.subs.length*100)}%"></i></span>${d}/${t.subs.length}</span>`)}
  if(t.note)m.push(`<span class="vz-ic" title="Izoh bor">${SVG.note}izoh</span>`);
  t.tags.forEach(x=>m.push(`<span class="vz-tg">#${esc(x)}</span>`));
  return m.length?`<div class="vz-meta">${m.join('')}</div>`:''}
function rowHTML(t,td,manual){const o=isOver(t,td);
  return`<li class="vz-t${t.done?' done':''}${o?' over':''}" data-id="${esc(t.id)}"${manual?' draggable="true"':''} style="--pc:${PRI[t.pri].c}">
  <button class="vz-ck" data-act="toggle" role="checkbox" aria-checked="${t.done}" aria-label="${esc(t.title)} — ${t.done?'bajarilgan':'bajarilmagan'}"><span>${SVG.check}</span></button>
  <div class="vz-body" data-act="edit" tabindex="0" role="button" aria-label="Tahrirlash: ${esc(t.title)}"><div class="vz-ti">${esc(t.title)}</div>${metaHTML(t,td)}</div>
  <div class="vz-acts">${manual?`<span class="vz-grip" title="Sudrab joyini o‘zgartiring">${SVG.grip}</span><button class="ghost sm vz-ib" data-act="up" aria-label="Yuqoriga">${SVG.up}</button><button class="ghost sm vz-ib" data-act="down" aria-label="Pastga">${SVG.down}</button>`:''}<button class="x" data-act="del" aria-label="O‘chirish">×</button></div></li>`}
const GRP=[['over','Muddati o‘tgan'],['today','Bugun'],['tom','Ertaga'],['week','Shu hafta'],['later','Keyinroq'],['none','Muddatsiz']];
function doneGroup(t,td){if(!t.doneAt)return'Ilgari';const d=ds(new Date(t.doneAt)),n=dayDiff(pd(d),pd(td));return n==0?'Bugun':n==1?'Kecha':n<7?HK[pd(d).getDay()]:fdate(pd(d))}

function render(){if(!el)return;const td=today(),sc=scope(),wk=addD(pd(td),-6).getTime();
  const actAll=sc.filter(t=>!t.done);
  const stats=[['all','Qolgan',actAll.length],['today','Bugun',actAll.filter(t=>t.due==td).length],['over','Muddati o‘tgan',actAll.filter(t=>isOver(t,td)).length],['done','Bajarilgan (7 kun)',sc.filter(t=>t.done&&t.doneAt>=wk).length]];
  $('vz-stats').innerHTML=stats.map(([f,l,n])=>`<button class="stat vz-st${f=='over'&&n?' bad':''}${st.ui.filter==f?' on':''}" data-f="${f}"><b>${n}</b><small>${l}</small></button>`).join('');
  /* ro‘yxatlar */
  const cnt=id=>st.tasks.filter(t=>!t.done&&(id=='all'||t.list==id)).length;
  $('vz-lists').innerHTML=`<button class="vz-li${st.ui.list=='all'?' on':''}" data-list="all"><i class="dotc" style="background:var(--ink)"></i>Barchasi<span class="n">${cnt('all')}</span></button>`+
    st.lists.map(l=>`<button class="vz-li${st.ui.list==l.id?' on':''}" data-list="${esc(l.id)}"><i class="dotc" style="background:${esc(l.color)}"></i><span class="vz-ln">${esc(l.name)}</span><span class="n">${cnt(l.id)}</span></button>`).join('')+
    `<button class="vz-li vz-add" data-act="addlist">+ Yangi ro‘yxat</button>`;
  const cur=st.ui.list=='all'?null:listOf(st.ui.list);
  $('vz-lt').innerHTML=cur?`<i class="dotc" style="background:${esc(cur.color)};width:12px;height:12px"></i>${esc(cur.name)}`:'Barcha ro‘yxatlar';
  $('vz-lact').hidden=!cur;
  /* filtrlar */
  $('vz-filt').innerHTML=FILT.map(([f,l])=>`<button class="${st.ui.filter==f?'on':''}" data-f="${f}" aria-pressed="${st.ui.filter==f}">${l}</button>`).join('');
  $('vz-sort').value=st.ui.sort;
  /* teglar */
  const tg={};sc.forEach(t=>t.tags.forEach(x=>tg[x]=(tg[x]||0)+1));const tk=Object.keys(tg).sort((a,b)=>tg[b]-tg[a]||a.localeCompare(b));
  if(st.ui.tag&&!tg[st.ui.tag])st.ui.tag='';
  $('vz-tags').innerHTML=tk.length?`<span class="muted tiny">Teglar:</span>`+tk.map(x=>`<button class="chip${st.ui.tag==x?' on':''}" data-tag="${esc(x)}" aria-pressed="${st.ui.tag==x}">#${esc(x)} <span class="muted tiny">${tg[x]}</span></button>`).join(''):'';
  /* ro‘yxat */
  const {act,dn,base}=compute(),f=st.ui.filter,manual=st.ui.sort=='manual'&&f!='done'&&!q&&!st.ui.tag;
  const tot=base.length,dc=dn.length;
  $('vz-prog').innerHTML=tot?`<div class="row between tiny muted"><span>${f=='done'?'Bajarilgan vazifalar':'Joriy ko‘rinish'}: <b style="color:var(--ink)">${dc} / ${tot}</b> bajarildi</span><span>${Math.round(dc/tot*100)}%</span></div><div class="track"><i style="width:${dc/tot*100}%;background:${dc==tot?'var(--ok)':'var(--acc)'}"></i></div>`:'';
  let h='';
  if(f=='done'){const g={};dn.forEach(t=>{const k=doneGroup(t,td);(g[k]=g[k]||[]).push(t)});
    h=Object.entries(g).map(([k,a])=>`<h4 class="vz-gh">${esc(k)} <span>${a.length}</span></h4><ul class="vz-ul">${a.map(t=>rowHTML(t,td,false)).join('')}</ul>`).join('')}
  else{
    if(st.ui.sort=='due'){const g={};act.forEach(t=>{const b=bucket(t,td);(g[b]=g[b]||[]).push(t)});
      h=GRP.filter(([k])=>g[k]).map(([k,l])=>`<h4 class="vz-gh${k=='over'?' bad':''}">${l} <span>${g[k].length}</span></h4><ul class="vz-ul">${g[k].map(t=>rowHTML(t,td,false)).join('')}</ul>`).join('')}
    else if(act.length)h=`<ul class="vz-ul" id="vz-main">${act.map(t=>rowHTML(t,td,manual)).join('')}</ul>`;
    if(dn.length)h+=`<button class="link vz-dt" data-act="showdone" aria-expanded="${!!st.ui.showDone}">${st.ui.showDone?'Bajarilganlarni yashirish':'Bajarilganlarni ko‘rsatish'} (${dn.length})</button>`+(st.ui.showDone?`<ul class="vz-ul vz-dl">${dn.map(t=>rowHTML(t,td,false)).join('')}</ul>`:'')}
  if(!act.length&&f!='done'){const msg=q||st.ui.tag?'Qidiruvga mos vazifa topilmadi.':{all:'Bu yerda faol vazifa yo‘q. Yuqoridagi maydonga yozib qo‘shing.',today:'Bugunga vazifa qolmadi. Ajoyib!',up:'Rejalashtirilgan vazifa yo‘q.',over:'Muddati o‘tgan vazifa yo‘q.'}[f];
    h=`<div class="empty">${msg}</div>`+h}
  if(f=='done'&&!dn.length)h=`<div class="empty">Hozircha bajarilgan vazifa yo‘q.</div>`;
  $('vz-out').innerHTML=h;
  $('vz-alldone').disabled=!act.length;$('vz-clr').disabled=!scope().some(t=>t.done);
  hint()}

/* ---------- amallar ---------- */
function setDone(t,val){if(!!val==t.done)return null;t.done=!!val;t.doneAt=val?Date.now():null;let nt=null;
  if(val&&t.rep){nt=JSON.parse(JSON.stringify(t));Object.assign(nt,{id:uid(),done:false,doneAt:null,created:Date.now(),due:nextDue(t.due,t.rep,today())});
    nt.subs.forEach(s=>{s.d=false;s.id=uid()});st.tasks.splice(st.tasks.indexOf(t)+1,0,nt);t.rep=''}
  return nt}
function toggle(id){const t=findT(id);if(!t)return;const s=snap(),nt=setDone(t,!t.done);save();render();
  if(nt)toast('Keyingi takror: '+fdate(pd(nt.due),true),{undo:()=>restore(s)});
  else if(t.done&&st.ui.filter!='done'&&!st.ui.showDone)toast('Bajarildi: '+t.title,{undo:()=>restore(s),ms:3500})}
function delTask(id){const t=findT(id);if(!t)return;const s=snap();st.tasks=st.tasks.filter(x=>x!==t);save();render();toast('Vazifa o‘chirildi',{undo:()=>restore(s)})}
function move(id,dir){const {act}=compute(),i=act.findIndex(t=>t.id==id),j=i+dir;if(i<0||j<0||j>=act.length)return;
  const a=st.tasks.indexOf(act[i]),b=st.tasks.indexOf(act[j]);[st.tasks[a],st.tasks[b]]=[st.tasks[b],st.tasks[a]];save();render();
  const btn=el.querySelector(`.vz-t[data-id="${CSS.escape(id)}"] [data-act="${dir<0?'up':'down'}"]`);if(btn)btn.focus()}
function dropOn(srcId,tgtId,after){if(srcId==tgtId)return;const s=findT(srcId),t=findT(tgtId);if(!s||!t)return;
  st.tasks.splice(st.tasks.indexOf(s),1);st.tasks.splice(st.tasks.indexOf(t)+(after?1:0),0,s);save();render()}

function addQuick(){const inp=$('vz-q'),raw=inp.value.trim();if(!raw)return;const p=parseQuick(raw,today());
  if(!p.title){toast('Vazifa nomini yozing');return}
  let list=st.ui.list=='all'?st.lists[0].id:st.ui.list;
  if(p.list){const l=st.lists.find(l=>l.name.toLowerCase()==p.list.toLowerCase())||st.lists.find(l=>l.name.toLowerCase().startsWith(p.list.toLowerCase()));if(l)list=l.id;else p.tags.push(p.list.toLowerCase())}
  let due=p.due;if(!due&&st.ui.filter=='today')due=today();
  const t=normTask({title:p.title,list,pri:p.pri||0,due,time:p.time,rep:p.rep,tags:p.tags,created:Date.now()},st.lists);
  st.tasks.unshift(t);if(st.ui.filter=='done'||st.ui.filter=='over'||(st.ui.filter=='up'&&!(t.due>today())))st.ui.filter='all';
  inp.value='';save();render();
  const l=listOf(list);if(st.ui.list!='all'&&st.ui.list!=list)toast('«'+l.name+'» ro‘yxatiga qo‘shildi')}
function hint(){const v=$('vz-q').value.trim(),h=$('vz-hint');if(!v){h.innerHTML='Tezkor yozuv: <b>ertaga</b>, <b>juma</b>, <b>25.12</b>, <b>14:00</b>, <b>!1</b> muhim, <b>#teg</b>, <b>@Ish</b>, <b>har kuni</b>';return}
  const p=parseQuick(v,today()),td=today(),c=[];
  if(p.due)c.push('Muddat: '+dueLabel({due:p.due},td)+(dueLabel({due:p.due},td).includes('-')?'':' ('+fshort(pd(p.due))+')'));
  if(p.time)c.push('Soat '+p.time);if(p.pri)c.push('Muhimlik: '+PRI[p.pri].n.toLowerCase());if(p.rep)c.push('Takror: '+REPs[p.rep]);
  if(p.list){const l=st.lists.find(l=>l.name.toLowerCase().startsWith(p.list.toLowerCase()));c.push(l?'Ro‘yxat: '+l.name:'#'+p.list.toLowerCase())}
  p.tags.forEach(x=>c.push('#'+x));
  h.innerHTML=c.length?c.map(x=>`<span class="tag acc">${esc(x)}</span>`).join(' '):'<span>Enter — qo‘shish</span>'}

/* ---------- tahrirlash oynasi ---------- */
function subRow(s){return`<li data-sid="${esc(s.id)}"><input type="checkbox" ${s.d?'checked':''} aria-label="Bajarildi"><input type="text" value="${esc(s.t)}" aria-label="Kichik vazifa"><button type="button" class="x" data-sdel aria-label="O‘chirish">×</button></li>`}
async function editTask(id){const t=findT(id);if(!t)return;
  const b=document.createElement('div');b.className='vz-ed stack';
  b.innerHTML=`<label class="f">Nomi<input id="vz-e-t" value="${esc(t.title)}" autocomplete="off"></label>
  <label class="ck"><input type="checkbox" id="vz-e-d" ${t.done?'checked':''}> Bajarildi</label>
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">
   <label class="f">Ro‘yxat<select id="vz-e-l">${st.lists.map(l=>`<option value="${esc(l.id)}"${l.id==t.list?' selected':''}>${esc(l.name)}</option>`).join('')}</select></label>
   <label class="f">Muhimlik<select id="vz-e-p">${PRI.map((p,i)=>`<option value="${i}"${i==t.pri?' selected':''}>${p.n}</option>`).join('')}</select></label>
   <label class="f">Muddat<input type="date" id="vz-e-due" value="${esc(t.due)}"></label>
   <label class="f">Soat (ixtiyoriy)<input type="time" id="vz-e-tm" value="${esc(t.time)}"></label>
  </div>
  <div class="row tight"><span class="muted tiny">Tez:</span>${[['Bugun',0],['Ertaga',1],['Keyingi hafta',7],['Muddatsiz',null]].map(([l,n])=>`<button type="button" class="chip" data-qd="${n==null?'':n}">${l}</button>`).join('')}</div>
  <label class="f">Takrorlash<select id="vz-e-r">${Object.entries(REP).map(([k,v])=>`<option value="${k}"${k==t.rep?' selected':''}>${v}</option>`).join('')}</select><span class="hint">Bajarilganda keyingisi avtomatik yaratiladi.</span></label>
  <label class="f">Teglar (vergul bilan)<input id="vz-e-tg" value="${esc(t.tags.join(', '))}" placeholder="masalan: uy, muhim" autocomplete="off"></label>
  <div><div class="row between"><b style="font-size:15px">Kichik vazifalar</b><span class="muted tiny" id="vz-e-sc"></span></div>
   <ul class="vz-subs" id="vz-e-subs">${t.subs.map(subRow).join('')}</ul>
   <div class="row" style="flex-wrap:nowrap"><input id="vz-e-sadd" placeholder="Kichik vazifa qo‘shish…" autocomplete="off"><button type="button" class="ghost" id="vz-e-sb">Qo‘shish</button></div></div>
  <label class="f">Izoh<textarea id="vz-e-n" style="min-height:90px" placeholder="Qo‘shimcha ma’lumot…">${esc(t.note)}</textarea></label>
  <p class="muted tiny" style="margin:0">Yaratilgan: ${fdate(new Date(t.created))}${t.doneAt?' · Bajarilgan: '+fdate(new Date(t.doneAt)):''}</p>`;
  const subs=b.querySelector('#vz-e-subs'),sc=()=>{const a=$$('li',subs),d=a.filter(li=>li.querySelector('input[type=checkbox]').checked).length;b.querySelector('#vz-e-sc').textContent=a.length?d+' / '+a.length+' bajarildi':''};
  const addSub=()=>{const i=b.querySelector('#vz-e-sadd'),v=i.value.trim();if(!v)return;subs.insertAdjacentHTML('beforeend',subRow({id:uid(),t:v,d:false}));i.value='';sc();i.focus()};
  b.addEventListener('click',e=>{const x=e.target.closest('[data-sdel]');if(x){x.closest('li').remove();sc();return}
    const q=e.target.closest('[data-qd]');if(q){b.querySelector('#vz-e-due').value=q.dataset.qd===''?'':ds(addD(new Date(),+q.dataset.qd));if(q.dataset.qd==='')b.querySelector('#vz-e-tm').value=''}
    if(e.target.id=='vz-e-sb')addSub()});
  b.addEventListener('change',sc);
  b.addEventListener('keydown',e=>{if(e.key!='Enter'||e.target.tagName=='TEXTAREA')return;e.preventDefault();
    if(e.target.id=='vz-e-sadd'){addSub();return}if(e.target.tagName=='INPUT'&&e.target.type=='text'&&e.target.closest('#vz-e-subs')){b.querySelector('#vz-e-sadd').focus();return}
    if(e.target.tagName=='BUTTON'){e.target.click();return}
    const bs=b.closest('.modal').querySelectorAll('.row.end button');bs[bs.length-1].click()});
  sc();
  const r=await modal('Vazifani tahrirlash',b,[{label:'O‘chirish',value:'del',cls:'danger'},{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>({
    title:m.querySelector('#vz-e-t').value.trim(),done:m.querySelector('#vz-e-d').checked,list:m.querySelector('#vz-e-l').value,pri:+m.querySelector('#vz-e-p').value,
    due:m.querySelector('#vz-e-due').value,time:m.querySelector('#vz-e-tm').value,rep:m.querySelector('#vz-e-r').value,
    tags:m.querySelector('#vz-e-tg').value.split(/[,\s]+/).map(x=>x.replace(/^#/,'').trim().toLowerCase()).filter(Boolean),
    note:m.querySelector('#vz-e-n').value,subs:$$('#vz-e-subs li',m).map(li=>({id:li.dataset.sid,t:li.querySelector('input[type=text]').value.trim(),d:li.querySelector('input[type=checkbox]').checked})).filter(s=>s.t)})}]);
  if(r=='del'){delTask(id);return}if(!r||!findT(id))return;
  const s=snap();const wantDone=r.done;delete r.done;if(!r.title)r.title=t.title;if(!r.due)r.time='';r.tags=[...new Set(r.tags)];
  Object.assign(t,r);const nt=setDone(t,wantDone);save();render();
  if(nt)toast('Keyingi takror: '+fdate(pd(nt.due),true),{undo:()=>restore(s)});else toast('Saqlandi')}

/* ---------- ro‘yxatlarni boshqarish ---------- */
async function addList(){const n=await promptBox('Yangi ro‘yxat','','Masalan: Uy ishlari');if(n==null||!n.trim())return;
  const l={id:uid(),name:n.trim().slice(0,40),color:PAL[st.lists.length%PAL.length]};st.lists.push(l);st.ui.list=l.id;save();render();toast('«'+l.name+'» ro‘yxati yaratildi')}
async function editList(){const l=st.lists.find(x=>x.id==st.ui.list);if(!l)return;let col=l.color;
  const b=document.createElement('div');b.className='stack';
  b.innerHTML=`<label class="f">Nomi<input id="vz-le-n" value="${esc(l.name)}" autocomplete="off"></label><div><div class="muted small" style="margin-bottom:6px">Rangi</div><div class="row tight" id="vz-le-c">${PAL.map(c=>`<button type="button" class="vz-sw" data-c="${c}" style="background:${c}" aria-label="Rang ${c}" aria-pressed="${c==col}"></button>`).join('')}</div></div>`;
  b.addEventListener('click',e=>{const s=e.target.closest('[data-c]');if(!s)return;col=s.dataset.c;$$('[data-c]',b).forEach(x=>x.setAttribute('aria-pressed',x===s))});
  const r=await modal('Ro‘yxatni tahrirlash',b,[{label:'O‘chirish',value:'del',cls:'danger'},{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>m.querySelector('#vz-le-n').value}],{enter:true});
  if(r=='del'){delList(l);return}if(r==null)return;if(r.trim())l.name=r.trim().slice(0,40);l.color=col;save();render()}
async function delList(l){if(st.lists.length<2){toast('Kamida bitta ro‘yxat qolishi kerak');return}
  const n=st.tasks.filter(t=>t.list==l.id).length;
  if(n&&!await confirmBox(`«${l.name}» ro‘yxati va undagi ${n} ta vazifa o‘chiriladi.`,'O‘chirish',true))return;
  const s=snap();st.lists=st.lists.filter(x=>x!==l);st.tasks=st.tasks.filter(t=>t.list!=l.id);st.ui.list='all';save();render();
  toast('Ro‘yxat o‘chirildi',{undo:()=>{restore(s);st.ui.list=l.id;save();render()}})}

/* ---------- ommaviy amallar ---------- */
function markAll(){const {act}=compute();if(!act.length)return;const s=snap();act.forEach(t=>setDone(t,true));save();render();toast(act.length+' ta vazifa bajarildi',{undo:()=>restore(s)})}
async function clearDone(){const d=scope().filter(t=>t.done);if(!d.length)return;const s=snap();st.tasks=st.tasks.filter(t=>!d.includes(t));save();render();toast(d.length+' ta bajarilgan vazifa tozalandi',{undo:()=>restore(s)})}
function copyText(btn){const {act,dn}=compute(),td=today(),cur=st.ui.list=='all'?'Barcha ro‘yxatlar':listOf(st.ui.list).name;
  const line=t=>{const x=[];if(t.pri)x.push(PRI[t.pri].n.toLowerCase());if(t.due)x.push(fshort(pd(t.due))+(t.time?' '+t.time:''));if(t.rep)x.push(REPs[t.rep]);t.tags.forEach(g=>x.push('#'+g));
    return`[${t.done?'x':' '}] ${t.title}${x.length?' ('+x.join(', ')+')':''}`+t.subs.map(s=>`\n    [${s.d?'x':' '}] ${s.t}`).join('')+(t.note?'\n    '+t.note.replace(/\n/g,'\n    '):'')};
  const all=[...act,...dn];if(!all.length){toast('Nusxalash uchun vazifa yo‘q');return}
  copy(`Vazifalar — ${cur} · ${FILT.find(f=>f[0]==st.ui.filter)[1]} (${fdate(pd(td))})\n\n`+all.map(line).join('\n'),btn)}

/* ---------- ilova ---------- */
const CSSs=`<style>
#vazifalar [hidden]{display:none!important}
#vazifalar .vz-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:18px}
#vazifalar .vz-st{background:var(--soft);color:var(--ink);font-weight:400;text-align:left;white-space:normal;border:2px solid transparent;display:block;padding:10px 14px}
#vazifalar .vz-st:hover{background:var(--soft2)}#vazifalar .vz-st.on{border-color:var(--acc)}#vazifalar .vz-st.bad b{color:var(--bad)}
#vazifalar .vz-lists{display:flex;flex-direction:column;gap:2px}
#vazifalar .vz-li{display:flex;align-items:center;gap:10px;background:transparent;color:var(--ink);font-weight:500;text-align:left;width:100%;padding:8px 12px}
#vazifalar .vz-li:hover{background:var(--soft)}#vazifalar .vz-li.on{background:var(--soft2)}
#vazifalar .vz-li .n{margin-left:auto;color:var(--mut);font:500 13px 'Geist Mono',monospace;padding-left:6px}
#vazifalar .vz-li .vz-ln{overflow:hidden;text-overflow:ellipsis}
#vazifalar .vz-add{color:var(--acc2)}
#vazifalar .vz-lt{display:flex;align-items:center;gap:8px;font-size:19px;font-weight:700;margin:0}
#vazifalar .vz-qf{display:flex;gap:8px}#vazifalar .vz-qf input{flex:1}
#vazifalar .vz-hint{font-size:13px;color:var(--mut);margin:6px 0 14px;min-height:22px;line-height:1.9}#vazifalar .vz-hint .tag{margin-right:2px}
#vazifalar .vz-hint b{color:var(--ink);font-weight:600}
#vazifalar .vz-tb{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:10px}
#vazifalar .vz-tb .seg{flex:0 1 auto}
#vazifalar .vz-tb2{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:10px}
#vazifalar .vz-tb2 input{flex:1 1 180px;width:auto}#vazifalar .vz-tb2 select{flex:0 1 200px;width:auto}
#vazifalar #vz-tags{margin-bottom:10px;align-items:center}
#vazifalar #vz-prog{margin:4px 0 8px}#vazifalar #vz-prog .track{margin-top:4px}
#vazifalar .vz-ul{list-style:none;margin:0;padding:0}
#vazifalar .vz-t{display:flex;gap:4px;align-items:flex-start;padding:4px 0;border-bottom:1px solid var(--line);background:var(--card)}
#vazifalar .vz-ck{width:44px;height:44px;min-height:44px;padding:0;background:transparent;display:grid;place-items:center;flex:none;border-radius:50%}
#vazifalar .vz-ck>span{width:24px;height:24px;border-radius:50%;border:2px solid var(--pc);display:grid;place-items:center;transition:background .15s,transform .15s;color:transparent}
#vazifalar .vz-ck:hover{background:transparent}#vazifalar .vz-ck:hover>span{background:var(--soft2);color:var(--mut)}
#vazifalar .vz-t.done .vz-ck>span{background:var(--ok);border-color:var(--ok);color:#fff;transform:scale(.95)}
#vazifalar .vz-body{flex:1;padding:10px 6px;cursor:pointer;border-radius:8px;min-height:44px}
#vazifalar .vz-body:hover{background:var(--soft)}
#vazifalar .vz-ti{font-weight:500;overflow-wrap:anywhere;line-height:1.35}
#vazifalar .vz-t.done .vz-ti{text-decoration:line-through;text-decoration-thickness:1.5px;color:var(--mut)}
#vazifalar .vz-t.done .vz-meta{opacity:.7}
#vazifalar .vz-meta{display:flex;flex-wrap:wrap;gap:2px 12px;font-size:13px;color:var(--mut);margin-top:3px;align-items:center}
#vazifalar .vz-meta .over{color:var(--bad);font-weight:600}#vazifalar .vz-meta .tod{color:var(--acc2);font-weight:600}
#vazifalar .vz-ic,#vazifalar .vz-l{display:inline-flex;align-items:center;gap:4px}
#vazifalar .vz-tg{color:var(--info)}
#vazifalar .vz-sp{display:inline-block;width:34px;height:5px;border-radius:3px;background:var(--soft2);overflow:hidden}#vazifalar .vz-sp i{display:block;height:100%;background:var(--ok)}
#vazifalar .vz-acts{display:flex;align-items:center;flex:none;gap:2px;padding-top:2px}
#vazifalar .vz-ib{width:36px;padding:0;display:grid;place-items:center}
#vazifalar .vz-grip{color:var(--mut);cursor:grab;padding:0 4px;display:none}
@media(pointer:fine){#vazifalar .vz-grip{display:inline-flex}}
#vazifalar .vz-t.drag{opacity:.4}#vazifalar .vz-t.dropb{box-shadow:inset 0 3px 0 var(--acc)}#vazifalar .vz-t.dropa{box-shadow:inset 0 -3px 0 var(--acc)}
#vazifalar .vz-gh{font-size:13px;text-transform:uppercase;letter-spacing:.05em;color:var(--mut);margin:18px 0 2px;display:flex;gap:8px;align-items:center}
#vazifalar .vz-gh span{font-family:'Geist Mono',monospace;background:var(--soft);border-radius:10px;padding:0 7px}
#vazifalar .vz-gh.bad{color:var(--bad)}
#vazifalar .vz-dt{margin:14px 0 4px;min-height:44px}
#vazifalar .vz-bulk{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px;padding-top:14px;border-top:1px solid var(--line)}
#vazifalar .vz-kb{margin-top:12px}
#vazifalar .vz-wrap{container-type:inline-size}
#vazifalar .vz-side{display:grid;grid-template-columns:210px minmax(0,1fr);gap:20px}
@container (max-width:760px){#vazifalar .vz-side{grid-template-columns:minmax(0,1fr);gap:12px}#vazifalar .vz-lists{flex-direction:row;overflow-x:auto;padding-bottom:4px;scrollbar-width:thin}#vazifalar .vz-li{width:auto;flex:none}#vazifalar .vz-li.on{background:var(--ink);color:var(--bg)}#vazifalar .vz-li.on .n{color:inherit}}
@container (max-width:560px){#vazifalar .vz-tb .seg button{padding:6px 10px}#vazifalar .vz-qf button{padding:9px 12px}#vazifalar .vz-acts .vz-ib{width:32px}}
@media(max-width:600px){#vazifalar .vz-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
.vz-ed .vz-subs{list-style:none;padding:0;margin:6px 0}
.vz-ed .vz-subs li{display:flex;gap:8px;align-items:center;margin-bottom:6px}
.vz-ed .vz-subs li input[type=text]{flex:1}
.vz-sw{width:36px;height:36px;min-height:36px;border-radius:50%;padding:0;border:3px solid transparent}
.vz-sw[aria-pressed=true]{border-color:var(--ink);box-shadow:inset 0 0 0 2px var(--card)}
</style>`;

FI.app('vazifalar',{
 init(sec){el=sec;st=load();
  sec.innerHTML=CSSs+`<div class="head"><div><h2>Vazifalar</h2><p class="sub">Ro‘yxatlar, muddatlar, takrorlanuvchi ishlar va kichik vazifalar.</p></div>
   <div class="row tight"><button class="ghost" id="vz-copy">Matn sifatida nusxalash</button></div></div>
  <div class="vz-stats" id="vz-stats"></div>
  <div class="vz-wrap"><div class="vz-side">
   <aside><nav class="vz-lists" id="vz-lists" aria-label="Ro‘yxatlar"></nav></aside>
   <div>
    <div class="row between" style="margin-bottom:10px"><h3 class="vz-lt" id="vz-lt"></h3><div class="row tight" id="vz-lact"><button class="ghost sm" id="vz-led">Ro‘yxatni tahrirlash</button></div></div>
    <form class="vz-qf" id="vz-qf" autocomplete="off"><input id="vz-q" placeholder="Yangi vazifa… masalan: hisobot ertaga 15:00 !1 #ish" aria-label="Yangi vazifa" aria-describedby="vz-hint"><button type="submit">Qo‘shish</button></form>
    <div class="vz-hint" id="vz-hint" aria-live="polite"></div>
    <div class="vz-tb"><div class="seg" id="vz-filt" role="group" aria-label="Filtr"></div></div>
    <div class="vz-tb2"><input type="search" id="vz-s" placeholder="Qidirish: nom, izoh, teg…" aria-label="Qidirish"><select id="vz-sort" aria-label="Saralash">${SORT.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></div>
    <div class="chips" id="vz-tags"></div>
    <div id="vz-prog"></div>
    <div id="vz-out"></div>
    <div class="vz-bulk"><button class="ghost sm" id="vz-alldone">Ko‘rinayotganlarni bajarildi deb belgilash</button><button class="danger sm" id="vz-clr">Bajarilganlarni tozalash</button></div>
    <p class="muted tiny vz-kb"><kbd>N</kbd> — yangi vazifa maydoni. Vazifani bosing — batafsil tahrirlash. <kbd>Delete</kbd> — tanlangan vazifani o‘chirish, <kbd>Alt</kbd> + <kbd>↑</kbd>/<kbd>↓</kbd> — joyini o‘zgartirish.</p>
   </div></div></div>`;
  $('vz-qf').addEventListener('submit',e=>{e.preventDefault();addQuick()});
  $('vz-q').addEventListener('input',hint);
  $('vz-s').addEventListener('input',debounce(e=>{q=e.target.value.trim();render()},150));
  $('vz-sort').addEventListener('change',e=>{st.ui.sort=e.target.value;save();render()});
  $('vz-copy').onclick=e=>copyText(e.currentTarget);
  $('vz-alldone').onclick=markAll;$('vz-clr').onclick=clearDone;$('vz-led').onclick=editList;
  sec.addEventListener('click',e=>{
    const f=e.target.closest('[data-f]');if(f&&sec.contains(f)&&(f.closest('#vz-filt')||f.closest('#vz-stats'))){st.ui.filter=f.dataset.f;save();render();return}
    const li=e.target.closest('[data-list]');if(li){st.ui.list=li.dataset.list;st.ui.tag='';save();render();return}
    const tg=e.target.closest('[data-tag]');if(tg){st.ui.tag=st.ui.tag==tg.dataset.tag?'':tg.dataset.tag;save();render();return}
    const a=e.target.closest('[data-act]');if(!a)return;const row=a.closest('.vz-t'),id=row&&row.dataset.id;
    switch(a.dataset.act){case'toggle':toggle(id);{const b=el.querySelector(`.vz-t[data-id="${CSS.escape(id)}"] .vz-ck`);if(b)b.focus()}break;
      case'edit':editTask(id);break;case'del':delTask(id);break;case'up':move(id,-1);break;case'down':move(id,1);break;
      case'addlist':addList();break;case'showdone':st.ui.showDone=!st.ui.showDone;save();render();break}});
  sec.addEventListener('keydown',e=>{const b=e.target.closest&&e.target.closest('.vz-body');if(!b)return;const id=b.closest('.vz-t').dataset.id;
    if(e.key=='Enter'||e.key==' '){e.preventDefault();editTask(id)}else if(e.key=='Delete'){e.preventDefault();delTask(id)}
    else if(e.altKey&&(e.key=='ArrowUp'||e.key=='ArrowDown')&&st.ui.sort=='manual'){e.preventDefault();move(id,e.key=='ArrowUp'?-1:1);const nb=el.querySelector(`.vz-t[data-id="${CSS.escape(id)}"] .vz-body`);if(nb)nb.focus()}});
  /* sudrab tartiblash */
  const out=$('vz-out'),clr=()=>$$('.dropa,.dropb',out).forEach(x=>x.classList.remove('dropa','dropb'));
  out.addEventListener('dragstart',e=>{const r=e.target.closest('.vz-t[draggable]');if(!r)return;dragId=r.dataset.id;r.classList.add('drag');e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',dragId)}catch(x){}});
  out.addEventListener('dragend',e=>{dragId=null;$$('.drag',out).forEach(x=>x.classList.remove('drag'));clr()});
  out.addEventListener('dragover',e=>{const r=e.target.closest('.vz-t[draggable]');if(!r||!dragId)return;e.preventDefault();clr();const bx=r.getBoundingClientRect();r.classList.add(e.clientY>bx.top+bx.height/2?'dropa':'dropb')});
  out.addEventListener('drop',e=>{const r=e.target.closest('.vz-t[draggable]');if(!r||!dragId)return;e.preventDefault();const bx=r.getBoundingClientRect();const id=dragId;dragId=null;dropOn(id,r.dataset.id,e.clientY>bx.top+bx.height/2)});
  document.addEventListener('keydown',e=>{if(sec.hidden||document.querySelector('.modal'))return;const t=e.target.tagName||'';if(/INPUT|TEXTAREA|SELECT/.test(t)||e.target.isContentEditable||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key=='n'||e.key=='N'||e.key=='т'){e.preventDefault();$('vz-q').focus()}});
  render()},
 onShow(){if(el)render()},
 summary(){const s=st||load(),td=today(),a=s.tasks.filter(t=>!t.done),n=a.filter(t=>t.due&&t.due<=td).length;
  if(n)return{value:n+' ta',label:'bugun bajarilishi kerak'};
  return a.length?{value:a.length+' ta',label:'faol vazifa, bugunga ish yo‘q'}:{value:'0',label:'barcha vazifalar bajarilgan'}}
});
})();
