/* ====== Eslatmalar ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,addM,dayDiff,num,uid,OYLAR,HK,HKs,cap,fdate,fshort,PAL,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const KEY='notes2',TRASH_DAYS=30,DAY=864e5;
const COL=[['','Oddiy'],['sariq','Sariq'],['yashil','Yashil'],['kok','Ko‘k'],['pushti','Pushti'],['binafsha','Binafsha'],['kul','Kulrang']];
const VIEWS=[['all','Hammasi'],['pin','Qadalgan'],['arch','Arxiv'],['trash','Savat']];
const SORT=[['upd','Yangilangan vaqti'],['cre','Yaratilgan vaqti'],['name','Nomi (A–Z)']];
const I=(p,w)=>`<svg width="${w||16}" height="${w||16}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC={pin:I('<path d="M12 17v5"/><path d="M9 3h6l-1 6 4 4v2H6v-2l4-4z"/>'),back:I('<path d="M15 18l-6-6 6-6"/>',20),
  grid:I('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
  list:I('<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>'),
  check:I('<rect x="3" y="4" width="7" height="7" rx="1.5"/><path d="M4.8 7.5l1.4 1.4 2.4-2.6"/><path d="M13 7h8M13 17h8"/><rect x="3" y="13" width="7" height="7" rx="1.5"/>')};

/* ---------- sof mantiq ---------- */
function inline(s){return esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/(^|[^*\w])\*(?!\s)([^*]+?)\*(?!\w)/g,'$1<i>$2</i>').replace(/~~(.+?)~~/g,'<s>$1</s>')}
function md(src){const L=String(src).split('\n');let h='',cur=null;const TAG={ul:['<ul>','</ul>'],ol:['<ol>','</ol>'],cl:['<ul class="es-cl">','</ul>']};
  const close=()=>{if(cur){h+=TAG[cur][1];cur=null}},open=t=>{if(cur!=t){close();h+=TAG[t][0];cur=t}};
  L.forEach((ln,i)=>{let m;
    if((m=ln.match(/^\s*[-*]\s+\[( |x|X)\]\s?(.*)$/))){open('cl');const on=m[1]!=' ';h+=`<li class="${on?'on':''}"><label><input type="checkbox" data-line="${i}"${on?' checked':''}> <span>${inline(m[2])}</span></label></li>`}
    else if((m=ln.match(/^(#{1,3})\s+(.*)$/))){close();h+=`<div class="es-h es-h${m[1].length}">${inline(m[2])}</div>`}
    else if((m=ln.match(/^\s*[-*•]\s+(.*)$/))){open('ul');h+=`<li>${inline(m[1])}</li>`}
    else if((m=ln.match(/^\s*\d+[.)]\s+(.*)$/))){open('ol');h+=`<li>${inline(m[1])}</li>`}
    else if(/^\s*(-{3,}|\*{3,})\s*$/.test(ln)){close();h+='<hr>'}
    else if((m=ln.match(/^>\s?(.*)$/))){close();h+=`<blockquote>${inline(m[1])}</blockquote>`}
    else if(!ln.trim()){close();h+='<div class="es-gap"></div>'}
    else{close();h+=`<p>${inline(ln)}</p>`}});
  close();return h}
function toggleLine(body,i){const L=body.split('\n');if(L[i]==null)return body;L[i]=L[i].replace(/\[( |x|X)\]/,(m,c)=>c==' '?'[x]':'[ ]');return L.join('\n')}
function checkStat(body){const a=body.match(/^\s*[-*]\s+\[( |x|X)\]/gm)||[];return{n:a.length,d:a.filter(x=>/\[[xX]\]/.test(x)).length}}
function plain(body){return body.split('\n').map(l=>l.replace(/^\s*[-*]\s+\[[xX]\]\s?/,'● ').replace(/^\s*[-*]\s+\[ \]\s?/,'○ ').replace(/^#{1,3}\s+/,'').replace(/^\s*[-*•]\s+/,'– ').replace(/\*\*(.+?)\*\*/g,'$1').replace(/~~(.+?)~~/g,'$1')).join('\n').replace(/\n{3,}/g,'\n\n').trim()}
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function hl(text,q){text=String(text);if(!q)return esc(text);const re=new RegExp('('+reEsc(q)+')','gi');return text.split(re).map((p,i)=>i%2?`<mark>${esc(p)}</mark>`:esc(p)).join('')}
const words=s=>(s.match(/\S+/g)||[]).length;
FI._es={md,toggleLine,checkStat,plain,hl};

/* ---------- saqlash ---------- */
function norm(n){const now=Date.now();const c=+n.created||+n.updated||now;
  return{id:n.id?String(n.id):uid(),title:String(n.title||''),body:String(n.body||''),color:COL.some(x=>x[0]==n.color)?n.color:'',pinned:!!n.pinned,
    tags:Array.isArray(n.tags)?[...new Set(n.tags.map(t=>String(t).trim().toLowerCase().replace(/^#/,'')).filter(Boolean))]:[],
    created:c,updated:+n.updated||c,archived:!!n.archived,trashed:n.trashed?+n.trashed||now:null}}
function sample(){const now=Date.now(),h=3600e3;return[
  {title:'Xarid ro‘yxati',color:'sariq',pinned:true,tags:['uy'],created:now-3*DAY,updated:now-2*h,body:'# Bozor\n- [ ] Non\n- [x] Sut, qatiq\n- [ ] Pomidor, bodring\n- [ ] Guruch 2 kg\n- [x] Choy\n\n# Dorixona\n- [ ] Vitamin D'},
  {title:'Uchrashuv qaydlari',color:'kok',tags:['ish'],created:now-DAY,updated:now-5*h,body:'## Haftalik yig‘ilish\n**Qatnashchilar:** Aziz, Dilnoza, Sardor\n\n1. Yangi mijozlar bo‘yicha hisobot\n2. Dekabr rejasi\n3. Bayram tadbiri\n\n**Kelishildi:**\n- Hisobot juma kuni tayyor bo‘ladi\n- Tadbir *28-dekabr* kuni\n\n> Keyingi yig‘ilish — dushanba, soat 10:00'},
  {title:'G‘oyalar',color:'binafsha',tags:['shaxsiy'],created:now-6*DAY,updated:now-DAY,body:'- Hafta oxiri oilaviy sayohat — Chorvoq?\n- Yangi kitob: kutubxonadan olish\n- Balkonni ko‘kalamzorlashtirish\n- Har kuni 15 daqiqa yurish'},
  {title:'O‘qiladigan kitoblar',color:'yashil',tags:['o‘qish','shaxsiy'],created:now-20*DAY,updated:now-4*DAY,body:'- [x] Abdulla Qodiriy — «O‘tkan kunlar»\n- [ ] Cho‘lpon — «Kecha va kunduz»\n- [ ] O‘tkir Hoshimov — «Dunyoning ishlari»\n- [ ] Tohir Malik — «Shaytanat»'},
  {title:'Foydali telefon raqamlari',color:'',pinned:true,tags:['uy'],created:now-40*DAY,updated:now-10*DAY,body:'- Yong‘in xizmati — **101**\n- Ichki ishlar — **102**\n- Tez tibbiy yordam — **103**\n- Gaz xizmati — **104**'},
  {title:'Yozgi ta’til rejasi',color:'pushti',tags:['shaxsiy'],archived:true,created:now-120*DAY,updated:now-90*DAY,body:'Samarqand — 3 kun\nBuxoro — 2 kun\nXiva — 2 kun'}
  ].map(norm)}
function load(){let st=S.get(KEY,null),fresh=false;
  if(!st||typeof st!='object'||!Array.isArray(st.notes)){fresh=true;const v1=S.get('notes',null);
    st={notes:Array.isArray(v1)&&v1.length?v1.filter(x=>x&&typeof x=='object').map(x=>({id:x.id,title:x.t,body:x.b,created:x.u,updated:x.u})):sample()}}
  st.notes=st.notes.filter(n=>n&&typeof n=='object').map(norm);
  const lim=Date.now()-TRASH_DAYS*DAY,b=st.notes.length;st.notes=st.notes.filter(n=>!n.trashed||n.trashed>lim);
  st.ui=Object.assign({view:'all',layout:'grid',sort:'upd',tag:'',sel:null,preview:false},st.ui&&typeof st.ui=='object'?st.ui:{});
  if(!VIEWS.some(v=>v[0]==st.ui.view))st.ui.view='all';if(!SORT.some(v=>v[0]==st.ui.sort))st.ui.sort='upd';
  if(st.ui.sel&&!st.notes.some(n=>n.id==st.ui.sel))st.ui.sel=null;
  st.v=2;if(fresh||b!=st.notes.length)S.set(KEY,st);return st}

let st=null,el=null,q='',open=false;
const save=()=>S.set(KEY,st);
const snap=()=>JSON.stringify(st.notes);
const restore=s=>{st.notes=JSON.parse(s);if(st.ui.sel&&!byId(st.ui.sel))st.ui.sel=null;save();renderList();fillEditor()};
const byId=id=>st.notes.find(n=>n.id==id);
const cur=()=>st.ui.sel?byId(st.ui.sel):null;
const wide=()=>matchMedia('(min-width:1100px)').matches;
const hm=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())};
function when(t){const d=new Date(t),n=dayDiff(d,new Date());if(n==0)return'bugun '+hm(t);if(n==1)return'kecha '+hm(t);return fshort(d)+(d.getFullYear()!=new Date().getFullYear()?' '+d.getFullYear():'')}

/* ---------- ro‘yxat ---------- */
function inView(n,v){if(v=='trash')return!!n.trashed;if(n.trashed)return false;if(v=='arch')return n.archived;if(n.archived)return false;return v=='pin'?n.pinned:true}
function matches(n){if(st.ui.tag&&!n.tags.includes(st.ui.tag))return false;if(!q)return true;const s=q.toLowerCase();return n.title.toLowerCase().includes(s)||n.body.toLowerCase().includes(s)||n.tags.some(t=>t.includes(s.replace(/^#/,'')))}
const CMP={upd:(a,b)=>b.updated-a.updated,cre:(a,b)=>b.created-a.created,name:(a,b)=>(!a.title)-(!b.title)||a.title.localeCompare(b.title,'uz',{sensitivity:'base'})};
function snippet(n){let p=plain(n.body);if(q){const i=p.toLowerCase().indexOf(q.toLowerCase());if(i>160){const s=p.lastIndexOf('\n',i)+1;p='… '+p.slice(Math.max(s,i-60))}}return p.slice(0,300)}
function cardHTML(n){const cs=checkStat(n.body),tr=st.ui.view=='trash';
  const left=tr?Math.max(0,Math.ceil((n.trashed+TRASH_DAYS*DAY-Date.now())/DAY)):0;
  return`<div class="es-card es-c-${n.color||'x'}${n.id==st.ui.sel?' sel':''}" data-open="${esc(n.id)}" tabindex="0" role="button" aria-label="${esc(n.title||'Nomsiz eslatma')}">
   <div class="es-ch"><b>${n.title?hl(n.title,q):'<span class="muted">Nomsiz</span>'}</b>${tr?'':`<button class="es-pin${n.pinned?' on':''}" data-act="pin" aria-pressed="${n.pinned}" aria-label="${n.pinned?'Qadashni bekor qilish':'Qadash'}" title="${n.pinned?'Qadalgan':'Qadash'}">${IC.pin}</button>`}</div>
   ${n.body.trim()?`<div class="es-cb">${hl(snippet(n),q)}</div>`:''}
   ${cs.n?`<div class="es-cp"><span class="es-bar"><i style="width:${cs.d/cs.n*100}%"></i></span>${cs.d}/${cs.n}</div>`:''}
   <div class="es-cf">${n.tags.map(t=>`<span class="es-tg">#${hl(t,q)}</span>`).join('')}<span class="es-dt">${tr?left+' kundan so‘ng o‘chadi':when(n.updated)}</span></div>
   ${tr?`<div class="es-ta"><button class="ghost sm" data-act="restore">Tiklash</button><button class="danger sm" data-act="purge">Butunlay o‘chirish</button></div>`:''}</div>`}
function renderList(){if(!el)return;const v=st.ui.view;
  const cnt={all:0,pin:0,arch:0,trash:0};st.notes.forEach(n=>VIEWS.forEach(([k])=>{if(inView(n,k))cnt[k]++}));
  $('es-views').innerHTML=VIEWS.map(([k,l])=>`<button class="${v==k?'on':''}" data-view="${k}" aria-pressed="${v==k}">${l} <span class="es-n">${cnt[k]}</span></button>`).join('');
  const pool=st.notes.filter(n=>inView(n,v));const tg={};pool.forEach(n=>n.tags.forEach(t=>tg[t]=(tg[t]||0)+1));
  if(st.ui.tag&&!tg[st.ui.tag])st.ui.tag='';
  $('es-tags').innerHTML=Object.keys(tg).length?Object.keys(tg).sort().map(t=>`<button class="chip${st.ui.tag==t?' on':''}" data-tag="${esc(t)}" aria-pressed="${st.ui.tag==t}">#${esc(t)} <span class="muted tiny">${tg[t]}</span></button>`).join(''):'';
  const list=pool.filter(matches).sort(CMP[st.ui.sort]);
  $('es-sort').value=st.ui.sort;
  $$('[data-lay]',el).forEach(b=>{const on=b.dataset.lay==st.ui.layout;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  $('es-empty-tr').hidden=v!='trash'||!cnt.trash;
  const wrap=a=>`<div class="es-${st.ui.layout=='list'?'rows':'grid'}">${a.map(cardHTML).join('')}</div>`;
  let h='';
  if(!list.length)h=`<div class="empty">${q||st.ui.tag?'Hech narsa topilmadi.':{all:'Hali eslatma yo‘q. «Yangi eslatma» tugmasini bosing.',pin:'Qadalgan eslatma yo‘q. Muhim eslatmani qadab qo‘ying.',arch:'Arxiv bo‘sh.',trash:'Savat bo‘sh.'}[v]}</div>`;
  else if(v=='all'&&list.some(n=>n.pinned)&&list.some(n=>!n.pinned))h=`<h4 class="es-sh">Qadalgan</h4>${wrap(list.filter(n=>n.pinned))}<h4 class="es-sh">Boshqalar</h4>${wrap(list.filter(n=>!n.pinned))}`;
  else h=wrap(list);
  if(v=='trash'&&list.length)h=`<p class="muted small" style="margin:0 0 10px">Savatdagi eslatmalar ${TRASH_DAYS} kundan so‘ng avtomatik o‘chiriladi.</p>`+h;
  $('es-list').innerHTML=h;
  $('es-count').textContent=q||st.ui.tag?list.length+' ta topildi':''}

/* ---------- muharrir ---------- */
function setOpen(on){open=on;$('es-ed').classList.toggle('open',on);el.classList.toggle('es-lock',on&&!wide())}
function selectNote(id,focus){const prev=cur();if(prev&&prev.id!=id)dropIfEmpty(prev);st.ui.sel=id;save();fillEditor();renderList();setOpen(!!id);
  if(id&&focus)setTimeout(()=>{const n=cur();(n&&!n.title&&!n.body?$('es-t'):st.ui.preview?$('es-pv'):$('es-b')).focus()},30)}
function dropIfEmpty(n){if(n&&!n.title.trim()&&!n.body.trim()&&!n.tags.length&&!n.trashed){st.notes=st.notes.filter(x=>x!==n);save()}}
function closeEditor(){const n=cur();dropIfEmpty(n);if(!wide())st.ui.sel=null;else if(n&&!byId(n.id))st.ui.sel=null;save();setOpen(false);fillEditor();renderList();
  const c=n&&el.querySelector(`[data-open="${CSS.escape(n.id)}"]`);if(c)c.focus()}
function fillEditor(){const n=cur(),ed=$('es-ed');ed.classList.toggle('none',!n);if(!n)return;
  const tr=!!n.trashed;$('es-t').value=n.title;$('es-b').value=n.body;$('es-t').readOnly=$('es-b').readOnly=tr;
  ed.className=ed.className.replace(/\bes-c-\S+/g,'').trim()+' es-c-'+(n.color||'x');ed.classList.toggle('tr',tr);ed.classList.toggle('open',open);
  $('es-trn').hidden=!tr;setPreview(st.ui.preview&&!tr?true:false,true);meta();
  $('es-cols').innerHTML=COL.map(([k,l])=>`<button class="es-sw es-c-${k||'x'}" data-col="${k}" aria-pressed="${n.color==k}" aria-label="Rang: ${l}" title="${l}"></button>`).join('');
  tagsUI()}
function meta(){const n=cur();if(!n)return;const t=n.title+' '+n.body;
  $('es-st').textContent=(n.trashed?'Savatda · ':n.archived?'Arxivda · ':'')+'Saqlandi '+(dayDiff(new Date(n.updated),new Date())?when(n.updated):hm(n.updated));
  $('es-wc').textContent=`${num(words(t))} so‘z · ${num(n.body.length+n.title.length)} belgi · yaratilgan ${fdate(new Date(n.created))}`;
  const p=$('es-pinb');p.classList.toggle('on',n.pinned);p.setAttribute('aria-pressed',n.pinned);p.title=n.pinned?'Qadashni bekor qilish':'Qadash';
  $('es-arb').textContent=n.archived?'Arxivdan chiqarish':'Arxivlash'}
function tagsUI(){const n=cur();if(!n)return;$('es-tl').innerHTML=n.tags.map(t=>`<span class="chip es-tc">#${esc(t)}${n.trashed?'':`<button class="es-tx" data-rmtag="${esc(t)}" aria-label="«${esc(t)}» tegini olib tashlash">×</button>`}</span>`).join('')}
const relist=debounce(renderList,300);
function commit(){const n=cur();if(!n||n.trashed)return;n.title=$('es-t').value;n.body=$('es-b').value;n.updated=Date.now();save();meta();relist()}
function setPreview(on,silent){st.ui.preview=on;if(!silent)save();const n=cur();$('es-pv').hidden=!on;$('es-b').hidden=on;
  const b=$('es-pvb');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.textContent=on?'Tahrirlash':'Ko‘rish';
  if(on&&n)$('es-pv').innerHTML=n.body.trim()?md(n.body):'<p class="muted">Matn yo‘q.</p>'}
/* matn kiritish — imkon bo‘lsa brauzerning «bekor qilish» tarixini saqlaydi */
function rep(s,e,text,cs,ce){const ta=$('es-b');ta.focus();ta.setSelectionRange(s,e);let ok=false;
  try{ok=text===''?document.execCommand('delete'):document.execCommand('insertText',false,text)}catch(x){}
  if(!ok||ta.value.slice(s,s+text.length)!==text){ta.setRangeText(text,s,e,'end');commit()}
  if(cs!=null)ta.setSelectionRange(cs,ce==null?cs:ce)}
function prefix(p){if(st.ui.preview)setPreview(false);const ta=$('es-b'),v=ta.value,s=ta.selectionStart,e=ta.selectionEnd;
  const ls=v.lastIndexOf('\n',s-1)+1;let le=v.indexOf('\n',e);if(le<0)le=v.length;
  const lines=v.slice(ls,le).split('\n'),strip=l=>l.replace(/^(\s*[-*]\s+\[[ xX]\]\s?|#{1,3}\s+|\s*[-*•]\s+|\s*\d+[.)]\s+)/,'');
  const type=l=>/^\s*[-*]\s+\[[ xX]\]/.test(l)?'cl':/^#{1,3}\s/.test(l)?'h':/^\s*[-*•]\s+/.test(l)?'ul':/^\s*\d+[.)]\s+/.test(l)?'ol':'';
  const want=p.startsWith('- [')?'cl':p.startsWith('#')?'h':'ul',all=lines.every(l=>type(l)==want);
  const out=lines.map(l=>all?strip(l):p+strip(l)).join('\n');rep(ls,le,out,ls+out.length)}
function wrapSel(m,ph){if(st.ui.preview)setPreview(false);const ta=$('es-b'),s=ta.selectionStart,e=ta.selectionEnd,sel=ta.value.slice(s,e)||ph;
  rep(s,e,m+sel+m,s+m.length,s+m.length+sel.length)}
function insertAt(text){if(st.ui.preview)setPreview(false);const ta=$('es-b'),s=ta.selectionStart,e=ta.selectionEnd;rep(s,e,text,s+text.length)}
function addTag(raw){const n=cur();if(!n||n.trashed)return;const ts=raw.split(/[,\s]+/).map(t=>t.replace(/^#/,'').trim().toLowerCase()).filter(Boolean);if(!ts.length)return;
  ts.forEach(t=>{if(!n.tags.includes(t))n.tags.push(t.slice(0,30))});n.updated=Date.now();save();tagsUI();meta();renderList()}

/* ---------- amallar ---------- */
function newNote(){const prev=cur();if(prev)dropIfEmpty(prev);const now=Date.now();
  const n=norm({id:uid(),created:now,updated:now,tags:st.ui.tag?[st.ui.tag]:[]});if(st.ui.view=='trash'||st.ui.view=='arch')st.ui.view='all';if(st.ui.view=='pin')n.pinned=true;
  st.notes.unshift(n);st.ui.preview=false;q='';$('es-q').value='';selectNote(n.id,true)}
function act(a,n){if(!n)return;const s=snap();
  switch(a){
  case'pin':n.pinned=!n.pinned;save();renderList();if(n.id==st.ui.sel)meta();toast(n.pinned?'Qadab qo‘yildi':'Qadash bekor qilindi');break;
  case'arch':n.archived=!n.archived;if(n.archived)n.pinned=false;save();if(n.id==st.ui.sel&&n.archived&&st.ui.view!='arch'){st.ui.sel=null;setOpen(false)}renderList();fillEditor();toast(n.archived?'Arxivga olindi':'Arxivdan chiqarildi',{undo:()=>restore(s)});break;
  case'del':n.trashed=Date.now();save();if(n.id==st.ui.sel){st.ui.sel=null;setOpen(false)}renderList();fillEditor();toast('Savatga tashlandi',{undo:()=>restore(s)});break;
  case'restore':n.trashed=null;save();renderList();fillEditor();toast('Tiklandi',{undo:()=>restore(s)});break;
  case'purge':confirmBox(`«${n.title||'Nomsiz'}» butunlay o‘chirilsinmi? Uni savatdan ham tiklab bo‘lmaydi.`,'O‘chirish',true).then(ok=>{if(!ok)return;st.notes=st.notes.filter(x=>x!==n);if(st.ui.sel==n.id){st.ui.sel=null;setOpen(false)}save();renderList();fillEditor();toast('Butunlay o‘chirildi',{undo:()=>restore(s)})});break;
  case'dup':{const c=norm(Object.assign({},n,{id:uid(),title:(n.title||'Nomsiz')+' (nusxa)',pinned:false,created:Date.now(),updated:Date.now(),archived:false,trashed:null,tags:n.tags.slice()}));
    st.notes.splice(st.notes.indexOf(n),0,c);if(st.ui.view!='all'&&st.ui.view!='pin')st.ui.view='all';save();selectNote(c.id,true);toast('Nusxa yaratildi',{undo:()=>restore(s)});break}
  case'copy':copy((n.title?n.title+'\n\n':'')+n.body+(n.tags.length?'\n\n'+n.tags.map(t=>'#'+t).join(' '):''),$('es-cpb'));break}}
async function emptyTrash(){const t=st.notes.filter(n=>n.trashed);if(!t.length)return;
  if(!await confirmBox(`Savatdagi ${t.length} ta eslatma butunlay o‘chiriladi.`,'Savatni bo‘shatish',true))return;
  const s=snap();st.notes=st.notes.filter(n=>!n.trashed);if(st.ui.sel&&!byId(st.ui.sel)){st.ui.sel=null;setOpen(false)}save();renderList();fillEditor();toast('Savat bo‘shatildi',{undo:()=>restore(s)})}
function exportAll(btn){const a=st.notes.filter(n=>!n.trashed).sort(CMP[st.ui.sort]);if(!a.length){toast('Nusxalash uchun eslatma yo‘q');return}
  copy(`Eslatmalar — ${a.length} ta (${fdate(new Date())})\n\n`+a.map(n=>`=== ${n.title||'Nomsiz'}${n.pinned?' [qadalgan]':''}${n.archived?' [arxiv]':''} ===\n${n.body}${n.tags.length?'\n'+n.tags.map(t=>'#'+t).join(' '):''}\n(${fdate(new Date(n.updated))})`).join('\n\n'),btn)}

/* ---------- uslublar ---------- */
const CSSs=`<style>
#eslatmalar [hidden]{display:none!important}
#eslatmalar{--nb:var(--soft)}
#eslatmalar .es-c-x{--nb:var(--soft)}
#eslatmalar .es-c-sariq{--nb:light-dark(#fff3c4,#3a331c)}
#eslatmalar .es-c-yashil{--nb:light-dark(#dff3e4,#1c3326)}
#eslatmalar .es-c-kok{--nb:light-dark(#dde9f8,#1b2a3c)}
#eslatmalar .es-c-pushti{--nb:light-dark(#fbe1ec,#3b1f2d)}
#eslatmalar .es-c-binafsha{--nb:light-dark(#ece2fa,#2b2140)}
#eslatmalar .es-c-kul{--nb:light-dark(#e4e6e9,#2c2f34)}
#eslatmalar .es-tb{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}
#eslatmalar .es-tb input{flex:1 1 200px;width:auto}#eslatmalar .es-tb select{flex:0 1 200px;width:auto}
#eslatmalar .es-n{font:500 12px 'Geist Mono',monospace;color:var(--mut);margin-left:2px}
#eslatmalar .seg button.on .es-n{color:var(--acc2)}
#eslatmalar .es-lay{display:inline-flex;gap:4px;background:var(--soft);padding:4px;border-radius:12px}
#eslatmalar .es-lay button{background:transparent;color:var(--mut);min-height:38px;width:42px;padding:0;display:grid;place-items:center}
#eslatmalar .es-lay button.on{background:var(--card);color:var(--ink);box-shadow:0 1px 3px #0002}
#eslatmalar #es-tags{margin-bottom:12px}
#eslatmalar .es-main{display:grid;grid-template-columns:minmax(0,1fr);gap:20px;align-items:start}
@media(min-width:1100px){#eslatmalar .es-main{grid-template-columns:minmax(0,1fr) minmax(0,1.15fr)}#eslatmalar .es-ed{position:sticky;top:12px}#eslatmalar .es-back{display:none}}
#eslatmalar .es-sh{font-size:13px;text-transform:uppercase;letter-spacing:.05em;color:var(--mut);margin:14px 0 8px}
#eslatmalar .es-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px}
#eslatmalar .es-rows{display:flex;flex-direction:column;gap:6px}
#eslatmalar .es-card{background:var(--nb);border-radius:var(--r);padding:12px 12px 10px 14px;cursor:pointer;border:2px solid transparent;display:flex;flex-direction:column;gap:6px;min-height:64px}
#eslatmalar .es-card:hover{border-color:var(--line)}#eslatmalar .es-card.sel{border-color:var(--acc)}
#eslatmalar .es-ch{display:flex;gap:6px;align-items:flex-start;justify-content:space-between}
#eslatmalar .es-ch b{overflow-wrap:anywhere;line-height:1.3;padding-top:4px}
#eslatmalar .es-pin{background:transparent;color:var(--mut);min-height:34px;width:34px;padding:0;display:grid;place-items:center;flex:none;opacity:.55}
#eslatmalar .es-pin:hover{background:color-mix(in srgb,var(--ink) 8%,transparent);opacity:1}#eslatmalar .es-pin.on{color:var(--acc2);opacity:1}
#eslatmalar .es-cb{font-size:14px;color:color-mix(in srgb,var(--ink) 80%,transparent);white-space:pre-line;overflow:hidden;display:-webkit-box;-webkit-line-clamp:7;-webkit-box-orient:vertical;overflow-wrap:anywhere;line-height:1.45}
#eslatmalar .es-rows .es-cb{-webkit-line-clamp:2}
#eslatmalar .es-cp{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--mut)}
#eslatmalar .es-bar{flex:1;max-width:90px;height:5px;border-radius:3px;background:color-mix(in srgb,var(--ink) 12%,transparent);overflow:hidden}#eslatmalar .es-bar i{display:block;height:100%;background:var(--ok)}
#eslatmalar .es-cf{display:flex;flex-wrap:wrap;gap:4px 8px;font-size:12px;color:var(--mut);align-items:center;margin-top:auto}
#eslatmalar .es-tg{color:var(--info)}#eslatmalar .es-dt{margin-left:auto}
#eslatmalar .es-ta{display:flex;gap:6px;flex-wrap:wrap}
#eslatmalar mark{background:light-dark(#ffe08a,#7a5d00);color:inherit;border-radius:3px;padding:0 1px}
#eslatmalar .es-ed{background:var(--nb);border-radius:16px;padding:14px;border:1px solid var(--line);display:flex;flex-direction:column;gap:10px}
#eslatmalar .es-ed.none>*{display:none}#eslatmalar .es-ed.none>.es-ph{display:block}#eslatmalar .es-ph{display:none;color:var(--mut);text-align:center;padding:60px 10px}
@media(max-width:1099.98px){#eslatmalar .es-ed{display:none}
 #eslatmalar .es-ed.open{display:flex;position:fixed;inset:0;z-index:45;border-radius:0;border:0;overflow:auto;padding:12px max(12px,calc((100vw - 760px)/2)) 24px}
 #eslatmalar .es-ed.open::before{content:'';position:fixed;inset:0;background:var(--card);z-index:-2}
 #eslatmalar .es-ed.open::after{content:'';position:fixed;inset:0;background:var(--nb);z-index:-1}}
#eslatmalar .es-eh{display:flex;align-items:center;gap:8px}
#eslatmalar .es-back{background:transparent;color:var(--ink);padding:0 10px 0 4px;display:flex;align-items:center;gap:2px}
#eslatmalar .es-back:hover,#eslatmalar .es-ib:hover{background:color-mix(in srgb,var(--ink) 8%,transparent)}
#eslatmalar #es-st{font-size:13px;color:var(--mut);flex:1}
#eslatmalar .es-ib{background:transparent;color:var(--ink);border:1px solid color-mix(in srgb,var(--ink) 18%,transparent);font-weight:500}
#eslatmalar .es-ib.on{background:var(--ink);color:var(--bg)}
#eslatmalar #es-pinb{width:44px;padding:0;display:grid;place-items:center}
#eslatmalar .es-ti{font-size:22px!important;font-weight:700;background:transparent!important;border-color:transparent!important;padding:6px 4px!important}
#eslatmalar .es-ti:focus{border-color:var(--acc)!important}
#eslatmalar .es-tool{display:flex;flex-wrap:wrap;gap:4px}
#eslatmalar .es-tool button{min-height:36px;padding:4px 10px;font-size:14px}
#eslatmalar #es-b{min-height:300px;background:color-mix(in srgb,var(--card) 55%,transparent);font-size:16px}
#eslatmalar .es-pv{min-height:300px;background:color-mix(in srgb,var(--card) 55%,transparent);border-radius:10px;padding:10px 14px;border:1px solid var(--line);overflow-wrap:anywhere}
#eslatmalar .es-pv p{margin:0 0 2px}#eslatmalar .es-pv .es-gap{height:10px}
#eslatmalar .es-pv .es-h{font-weight:700;margin:8px 0 4px;line-height:1.25}#eslatmalar .es-h1{font-size:22px}#eslatmalar .es-h2{font-size:18px}#eslatmalar .es-h3{font-size:16px}
#eslatmalar .es-pv ul,#eslatmalar .es-pv ol{margin:2px 0;padding-left:24px}
#eslatmalar .es-pv ul.es-cl{list-style:none;padding-left:0}
#eslatmalar .es-cl label{display:flex;gap:10px;align-items:center;min-height:40px;cursor:pointer}
#eslatmalar .es-cl li.on span{text-decoration:line-through;color:var(--mut)}
#eslatmalar .es-pv blockquote{margin:4px 0;padding:4px 12px;border-left:3px solid var(--acc);color:var(--mut)}
#eslatmalar .es-pv code{font-family:'Geist Mono',monospace;font-size:14px;background:var(--soft2);padding:1px 5px;border-radius:5px}
#eslatmalar .es-pv hr{margin:10px 0}
#eslatmalar .es-tagrow{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
#eslatmalar .es-tc{background:color-mix(in srgb,var(--card) 70%,transparent);padding-right:4px;cursor:default}
#eslatmalar .es-tx{background:transparent;color:var(--mut);min-height:28px;width:28px;padding:0;font-size:17px;border-radius:50%}
#eslatmalar .es-tx:hover{color:var(--bad);background:var(--soft2)}
#eslatmalar #es-tg{flex:1 1 140px;width:auto;min-height:38px;padding:6px 10px;background:color-mix(in srgb,var(--card) 55%,transparent)}
#eslatmalar .es-sws{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
#eslatmalar .es-sw{width:34px;height:34px;min-height:34px;border-radius:50%;padding:0;background:var(--nb);border:2px solid var(--line)}
#eslatmalar .es-sw[aria-pressed=true]{border-color:var(--ink);box-shadow:inset 0 0 0 2px var(--card)}
#eslatmalar .es-acts{display:flex;flex-wrap:wrap;gap:6px}
#eslatmalar #es-wc{font-size:13px;color:var(--mut);margin:0}
#eslatmalar .es-ed.tr .es-tool,#eslatmalar .es-ed.tr .es-sws,#eslatmalar .es-ed.tr .es-acts,#eslatmalar .es-ed.tr #es-tg,#eslatmalar .es-ed.tr #es-pinb,#eslatmalar .es-ed.tr #es-pvb{display:none}
#eslatmalar #es-trn{background:var(--card);border-radius:10px;padding:10px 12px}
@media(max-width:600px){#eslatmalar .es-grid{grid-template-columns:repeat(auto-fill,minmax(min(100%,128px),1fr));gap:8px}#eslatmalar .es-card{padding:10px}#eslatmalar .es-views button{padding:6px 10px}}
</style>`;

FI.app('eslatmalar',{
 init(sec){el=sec;st=load();
  sec.innerHTML=CSSs+`<div class="head"><div><h2>Eslatmalar</h2><p class="sub">Qaydlar, ro‘yxatlar va g‘oyalar — avtomatik saqlanadi.</p></div>
   <div class="row tight"><button class="ghost" id="es-exp">Hammasini nusxalash</button><button id="es-new">+ Yangi eslatma</button></div></div>
  <div class="es-tb"><div class="seg es-views" id="es-views" role="group" aria-label="Bo‘lim"></div><span class="grow"></span>
   <div class="es-lay" role="group" aria-label="Ko‘rinish"><button data-lay="grid" aria-label="Kartalar" title="Kartalar">${IC.grid}</button><button data-lay="list" aria-label="Ro‘yxat" title="Ro‘yxat">${IC.list}</button></div></div>
  <div class="es-tb"><input type="search" id="es-q" placeholder="Qidirish: sarlavha, matn, teg…" aria-label="Qidirish"><select id="es-sort" aria-label="Saralash">${SORT.map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></div>
  <div class="chips" id="es-tags"></div>
  <div class="row between" style="margin-bottom:6px"><span class="muted small" id="es-count" aria-live="polite"></span><button class="danger sm" id="es-empty-tr" hidden>Savatni bo‘shatish</button></div>
  <div class="es-main">
   <div id="es-list"></div>
   <div class="es-ed none" id="es-ed" role="region" aria-label="Eslatma muharriri">
    <div class="es-ph">Eslatmani tanlang yoki yangisini yarating.<br><span class="tiny"><kbd>N</kbd> — yangi eslatma</span></div>
    <div class="es-eh"><button class="es-back" id="es-back" aria-label="Orqaga">${IC.back}Orqaga</button><span id="es-st" aria-live="polite"></span>
     <button class="es-ib" id="es-pinb" aria-pressed="false">${IC.pin}</button><button class="es-ib" id="es-pvb" aria-pressed="false" title="Ctrl+Enter">Ko‘rish</button></div>
    <div id="es-trn" hidden><p class="small" style="margin:0 0 8px">Bu eslatma savatda. Tahrirlash uchun avval tiklang.</p><div class="row tight"><button class="sm" data-eact="restore">Tiklash</button><button class="danger sm" data-eact="purge">Butunlay o‘chirish</button></div></div>
    <input id="es-t" class="es-ti" placeholder="Sarlavha" aria-label="Sarlavha" autocomplete="off">
    <div class="es-tool" role="toolbar" aria-label="Formatlash"><button class="es-ib" data-ins="- [ ] " title="Belgilash ro‘yxati">${IC.check} Ro‘yxat-belgi</button><button class="es-ib" data-ins="- ">• Ro‘yxat</button><button class="es-ib" data-ins="# ">Sarlavha</button><button class="es-ib" data-wrap="**" title="Qalin"><b>Q</b></button><button class="es-ib" data-wrap="*" title="Kursiv"><i>K</i></button><button class="es-ib" data-stamp>Sana</button></div>
    <textarea id="es-b" placeholder="Matn… (# sarlavha, - ro‘yxat, - [ ] belgilash, **qalin**, *kursiv*)" aria-label="Eslatma matni"></textarea>
    <div class="es-pv" id="es-pv" hidden tabindex="-1"></div>
    <div class="es-tagrow"><span id="es-tl" class="chips"></span><input id="es-tg" placeholder="Teg qo‘shish…" aria-label="Teg qo‘shish" autocomplete="off"></div>
    <div class="es-sws"><span class="muted tiny">Rang:</span><span class="es-sws" id="es-cols"></span></div>
    <div class="es-acts"><button class="ghost sm" data-eact="dup">Nusxa yaratish</button><button class="ghost sm" id="es-cpb" data-eact="copy">Matnni nusxalash</button><button class="ghost sm" id="es-arb" data-eact="arch">Arxivlash</button><button class="danger sm" data-eact="del">O‘chirish</button></div>
    <p id="es-wc"></p>
   </div></div>`;
  /* ro‘yxat hodisalari */
  $('es-new').onclick=newNote;$('es-exp').onclick=e=>exportAll(e.currentTarget);$('es-empty-tr').onclick=emptyTrash;
  $('es-q').addEventListener('input',debounce(e=>{q=e.target.value.trim();renderList()},150));
  $('es-sort').onchange=e=>{st.ui.sort=e.target.value;save();renderList()};
  sec.addEventListener('click',e=>{
    const v=e.target.closest('[data-view]');if(v){st.ui.view=v.dataset.view;st.ui.tag='';save();renderList();return}
    const ly=e.target.closest('[data-lay]');if(ly){st.ui.layout=ly.dataset.lay;save();renderList();return}
    const tg=e.target.closest('[data-tag]');if(tg){st.ui.tag=st.ui.tag==tg.dataset.tag?'':tg.dataset.tag;save();renderList();return}
    const a=e.target.closest('[data-act]');if(a){const c=a.closest('[data-open]');e.stopPropagation();act(a.dataset.act,c&&byId(c.dataset.open));return}
    const c=e.target.closest('[data-open]');if(c){selectNote(c.dataset.open,true);return}
    const ea=e.target.closest('[data-eact]');if(ea){act(ea.dataset.eact,cur());return}
    const col=e.target.closest('[data-col]');if(col){const n=cur();if(!n)return;n.color=col.dataset.col;n.updated=Date.now();save();fillEditor();renderList();return}
    const rt=e.target.closest('[data-rmtag]');if(rt){const n=cur();if(!n)return;n.tags=n.tags.filter(t=>t!=rt.dataset.rmtag);n.updated=Date.now();save();tagsUI();meta();renderList();$('es-tg').focus();return}
    const ins=e.target.closest('[data-ins]');if(ins){prefix(ins.dataset.ins);return}
    const wr=e.target.closest('[data-wrap]');if(wr){wrapSel(wr.dataset.wrap,wr.dataset.wrap=='**'?'qalin matn':'kursiv matn');return}
    if(e.target.closest('[data-stamp]')){const d=new Date();insertAt(fdate(d,true)+', '+hm(d));return}});
  $('es-list').addEventListener('keydown',e=>{const c=e.target.closest('[data-open]');if(!c||e.target!==c)return;
    if(e.key=='Enter'||e.key==' '){e.preventDefault();selectNote(c.dataset.open,true)}
    else if(e.key=='Delete'){e.preventDefault();const n=byId(c.dataset.open);if(n&&!n.trashed)act('del',n)}});
  /* muharrir */
  $('es-t').addEventListener('input',commit);$('es-b').addEventListener('input',commit);
  $('es-t').addEventListener('keydown',e=>{if(e.key=='Enter'){e.preventDefault();if(st.ui.preview)setPreview(false);const b=$('es-b');b.focus();b.setSelectionRange(0,0)}});
  $('es-b').addEventListener('keydown',e=>{if(e.key!='Enter'||e.shiftKey||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;const ta=e.target,v=ta.value,s=ta.selectionStart;if(s!=ta.selectionEnd)return;
    const ls=v.lastIndexOf('\n',s-1)+1,m=v.slice(ls,s).match(/^(\s*)([-*]\s+\[[ xX]\]\s|[-*•]\s+|(\d+)([.)])\s+)(.*)$/);if(!m)return;e.preventDefault();
    if(!m[5].trim()){rep(ls,s,'',ls);return}
    let p=m[2];if(/\[/.test(p))p='- [ ] ';else if(m[3])p=(+m[3]+1)+m[4]+' ';rep(s,s,'\n'+m[1]+p)});
  $('es-pinb').onclick=()=>act('pin',cur());
  $('es-pvb').onclick=()=>setPreview(!st.ui.preview);
  $('es-back').onclick=closeEditor;
  $('es-pv').addEventListener('change',e=>{const i=e.target.dataset.line;const n=cur();if(i==null||!n||n.trashed)return;n.body=toggleLine(n.body,+i);n.updated=Date.now();$('es-b').value=n.body;save();setPreview(true,true);meta();renderList();
    const nb=$('es-pv').querySelector(`[data-line="${i}"]`);if(nb)nb.focus()});
  $('es-pv').addEventListener('dblclick',e=>{if(!e.target.closest('label'))setPreview(false)});
  $('es-tg').addEventListener('keydown',e=>{const i=e.target;if(e.key=='Enter'||e.key==','){e.preventDefault();addTag(i.value);i.value=''}
    else if(e.key=='Backspace'&&!i.value){const n=cur();if(n&&n.tags.length){n.tags.pop();n.updated=Date.now();save();tagsUI();renderList()}}});
  $('es-tg').addEventListener('blur',e=>{if(e.target.value.trim()){addTag(e.target.value);e.target.value=''}});
  $('es-ed').addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key=='Enter'){e.preventDefault();const n=cur();if(n&&!n.trashed){setPreview(!st.ui.preview);(st.ui.preview?$('es-pv'):$('es-b')).focus()}}
    else if(e.key=='Escape'&&open&&!wide()&&!document.querySelector('.modal')){e.preventDefault();closeEditor()}});
  document.addEventListener('keydown',e=>{if(sec.hidden||document.querySelector('.modal'))return;const t=e.target.tagName||'';if(/INPUT|TEXTAREA|SELECT/.test(t)||e.target.isContentEditable||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key=='n'||e.key=='N'||e.key=='т'){e.preventDefault();newNote()}});
  addEventListener('resize',debounce(()=>{if(!el)return;el.classList.toggle('es-lock',open&&!wide());if(wide()&&st.ui.sel&&!open)setOpen(true)},200));
  renderList();if(wide()&&st.ui.sel){setOpen(true);fillEditor()}else{st.ui.sel=wide()?st.ui.sel:null;fillEditor()}},
 onShow(){if(el)renderList()},
 onHide(){const n=st&&cur();if(n&&!n.title.trim()&&!n.body.trim()&&!n.tags.length){dropIfEmpty(n);st.ui.sel=null;save();if(el){setOpen(false);fillEditor();renderList()}}},
 summary(){const s=st||load(),a=s.notes.filter(n=>!n.trashed&&!n.archived),p=a.filter(n=>n.pinned).length;
  return{value:a.length+' ta',label:a.length?(p?`eslatma, ${p} tasi qadalgan`:'eslatma'):'hali eslatma yo‘q'}}
});
})();
