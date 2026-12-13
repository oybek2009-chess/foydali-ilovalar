/* ====== Foydali ilovalar — umumiy yadro (window.FI) ====== */
(function(){
'use strict';
const PREFIX='fi_';
const S={
  get(k,d){try{const v=localStorage.getItem(PREFIX+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem(PREFIX+k,JSON.stringify(v));return true}catch(e){return false}},
  del(k){try{localStorage.removeItem(PREFIX+k)}catch(e){}},
  keys(){const a=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(PREFIX))a.push(k.slice(PREFIX.length))}}catch(e){}return a}
};
const $=(id,root)=>root?root.querySelector('#'+id):document.getElementById(id);
const $$=(sel,root)=>[...(root||document).querySelectorAll(sel)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ds(new Date());
const pd=s=>{const[a,b,c]=String(s).split('-').map(Number);return new Date(a,(b||1)-1,c||1)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const addM=(d,n)=>{const x=new Date(d),day=x.getDate();x.setDate(1);x.setMonth(x.getMonth()+n);x.setDate(Math.min(day,new Date(x.getFullYear(),x.getMonth()+1,0).getDate()));return x};
const dayDiff=(a,b)=>Math.round((new Date(b.getFullYear(),b.getMonth(),b.getDate())-new Date(a.getFullYear(),a.getMonth(),a.getDate()))/864e5);
/* raqam: 1 234 567,89 */
const num=(n,dec)=>{if(n==null||isNaN(n))return '—';const neg=n<0;n=Math.abs(n);const p=dec==null?(Math.round(n*100)/100):(+n.toFixed(dec));let[i,f]=p.toString().split('.');if(/e/.test(i))return(neg?'−':'')+n.toExponential(3);if(dec!=null&&dec>0)f=(f||'').padEnd(dec,'0');return(neg?'−':'')+i.replace(/\B(?=(\d{3})+(?!\d))/g,' ')+(f?','+f:'')};
const som=n=>num(Math.round(n))+' so‘m';
const pnum=v=>{if(typeof v=='number')return v;const x=parseFloat(String(v).replace(/\s/g,'').replace(',','.'));return isNaN(x)?NaN:x};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const OYLAR=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
const HK=['Yakshanba','Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba'];
const HKs=['Ya','Du','Se','Ch','Pa','Ju','Sh'];
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const fdate=(d,wd)=>d.getDate()+'-'+OYLAR[d.getMonth()]+' '+d.getFullYear()+(wd?', '+HK[d.getDay()].toLowerCase():'');
const fshort=d=>d.getDate()+'-'+OYLAR[d.getMonth()].slice(0,3);
const PAL=['#ff4f00','#1d6fb8','#1f8a4c','#b7791f','#8e44ad','#c62828','#0f8a8a','#6b7280','#d63384','#2b9348'];
const debounce=(fn,ms)=>{let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms||250)}};

/* ---- toast ---- */
function toast(msg,opt){opt=opt||{};let box=$('toasts');if(!box){box=document.createElement('div');box.id='toasts';box.setAttribute('role','status');document.body.appendChild(box)}
  const t=document.createElement('div');t.className='toast';const sp=document.createElement('span');sp.textContent=msg;t.appendChild(sp);
  let done=false;const close=()=>{if(done)return;done=true;t.remove()};
  if(opt.undo){const b=document.createElement('button');b.textContent=opt.undoLabel||'Qaytarish';b.onclick=()=>{close();opt.undo()};t.appendChild(b)}
  box.appendChild(t);setTimeout(close,opt.ms||(opt.undo?6000:2600));return close}

/* ---- modal ---- */
function modal(title,body,buttons,opt){opt=opt||{};return new Promise(res=>{
  const m=document.createElement('div');m.className='modal';m.innerHTML=`<div role="dialog" aria-modal="true" aria-label="${esc(title)}"><h3>${esc(title)}</h3><div class="mbody"></div><div class="row end"></div></div>`;
  const bodyEl=m.querySelector('.mbody');if(typeof body=='string')bodyEl.innerHTML=body;else if(body)bodyEl.appendChild(body);
  const prev=document.activeElement;
  const close=v=>{m.remove();document.removeEventListener('keydown',key,true);if(prev&&prev.focus)prev.focus();res(v)};
  (buttons||[{label:'Yopish',value:null}]).forEach(b=>{const el=document.createElement('button');el.textContent=b.label;if(b.cls)el.className=b.cls;el.onclick=()=>close(typeof b.value=='function'?b.value(m):b.value);m.querySelector('.row.end').appendChild(el)});
  const key=e=>{if(e.key=='Escape'){e.stopPropagation();close(null)}if(e.key=='Enter'&&opt.enter&&e.target.tagName!='TEXTAREA'){e.preventDefault();const bs=m.querySelectorAll('.row.end button');bs[bs.length-1].click()}};
  document.addEventListener('keydown',key,true);m.addEventListener('mousedown',e=>{if(e.target==m)close(null)});
  document.body.appendChild(m);if(opt.onOpen)opt.onOpen(m);
  const f=m.querySelector('input,textarea,select')||m.querySelector('.row.end button:last-child');if(f)f.focus();
})}
const confirmBox=(msg,ok,danger)=>modal('Tasdiqlang',`<p>${esc(msg)}</p>`,[{label:'Bekor qilish',value:false,cls:'ghost'},{label:ok||'Ha',value:true,cls:danger?'danger':''}],{enter:true});
const promptBox=(title,value,ph)=>modal(title,`<input id="fi-pr" value="${esc(value||'')}" placeholder="${esc(ph||'')}" autocomplete="off">`,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>m.querySelector('#fi-pr').value}],{enter:true});

/* ---- clipboard ---- */
async function copy(text,btn){let ok=false;try{await navigator.clipboard.writeText(text);ok=true}catch(e){}
  if(!ok){try{const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();ok=document.execCommand('copy');ta.remove()}catch(e){}}
  if(btn){const o=btn.dataset.lbl||btn.textContent;btn.dataset.lbl=o;btn.textContent=ok?'Nusxa olindi':'Nusxa olinmadi';setTimeout(()=>btn.textContent=o,1500)}else toast(ok?'Nusxa olindi':'Nusxa olib bo‘lmadi — matnni belgilab nusxa oling');return ok}

/* ---- ilovalar ro‘yxati ---- */
const APPS=[
 ['bosh','Bosh sahifa'],
 ['vazifalar','Vazifalar'],['odatlar','Odatlar'],['xarajatlar','Moliya'],['pomodoro','Pomodoro'],
 ['konvertor','Konvertor'],['kredit','Kredit va omonat'],['sana','Yosh va sana'],['eslatmalar','Eslatmalar'],
 ['parol','Parol'],['tmi','Salomatlik'],['hisob','Hisobni bo‘lish'],['matn','Matn vositalari'],
 ['kalkulyator','Kalkulyator'],['sekundomer','Sekundomer va taymer'],['tasodif','Tasodifiy tanlov'],['qrkod','QR-kod'],['kartochka','So‘z kartochkalari'],
 ['yozish','Yozish tezligi'],['kundalik','Kundalik'],['jadval','Dars jadvali'],['kommunal','Kommunal to‘lovlar'],['xarid','Xarid ro‘yxati'],
 ['zaxira','Zaxira va sozlamalar']];
const DEF={};const inited={};let cur=null;
function app(id,def){DEF[id]=def}
const SINGLE=window.FI_SINGLE||null;
function go(id){if(SINGLE){if(id==SINGLE)return;location.href=id=='bosh'?'../':id=='zaxira'?'../#zaxira':'../'+id+'/';return}location.hash=id}

function route(){let h=location.hash.slice(1);if(!APPS.some(a=>a[0]==h))h='bosh';
  if(cur&&cur!=h&&DEF[cur]&&DEF[cur].onHide)try{DEF[cur].onHide()}catch(e){console.error(e)}
  for(const[id]of APPS){const s=$(id);if(s)s.hidden=id!=h}
  for(const a of $$('nav a'))a.classList.toggle('on',a.dataset.id==h);
  const sec=$(h);
  if(!inited[h]){inited[h]=true;const d=DEF[h];if(d&&d.init){try{d.init(sec)}catch(e){console.error(e);sec.innerHTML=`<div class="err"><b>Bu ilovani ochishda xato yuz berdi.</b><br><span class="mono tiny">${esc(e.message)}</span></div>`}}else if(!d)sec.innerHTML='<div class="err">Ilova yuklanmadi.</div>'}
  if(DEF[h]&&DEF[h].onShow)try{DEF[h].onShow()}catch(e){console.error(e)}
  cur=h;const t=APPS.find(a=>a[0]==h)[1];document.title=(h=='bosh'?'':t+' · ')+'Foydali ilovalar';
  const on=$$('nav a.on')[0];if(on&&innerWidth<860)on.scrollIntoView({block:'nearest',inline:'center'});
  if(window.scrollY>200)window.scrollTo(0,0)}

/* ---- bosh sahifa ---- */
app('bosh',{init(el){el.innerHTML=`<div class="head"><div><h2 id="bosh-hi"></h2><p class="sub" id="bosh-d"></p></div><button class="ghost" id="bosh-r">Yangilash</button></div><div class="dash" id="bosh-g"></div><p class="muted small" style="margin-top:20px">Tez o‘tish: <kbd>Ctrl</kbd> + <kbd>K</kbd> yoki <kbd>/</kbd> — istalgan ilovani nomi bilan toping.</p>`;
  $('bosh-r').onclick=()=>this.onShow()},
 onShow(){const h=new Date().getHours();$('bosh-hi').textContent=h<5?'Xayrli tun':h<11?'Xayrli tong':h<17?'Xayrli kun':'Xayrli kech';$('bosh-d').textContent='Bugun '+fdate(new Date(),true);
  $('bosh-g').innerHTML=APPS.filter(a=>a[0]!='bosh'&&a[0]!='zaxira').map(([id,t],i)=>{let v='',l='';const d=DEF[id];if(d&&d.summary){try{const s=d.summary();if(s){v=s.value;l=s.label}}catch(e){}}return`<a href="#${id}"><b>${esc(t)}</b><div class="v">${esc(v)}</div><div class="l">${esc(l)}</div></a>`}).join('')}});

/* ---- zaxira ---- */
app('zaxira',{init(el){el.innerHTML=`<div class="head"><div><h2>Zaxira va sozlamalar</h2><p class="sub">Barcha ilovalar ma’lumotini saqlab qo‘ying yoki boshqa qurilmaga ko‘chiring.</p></div></div>
 <div class="grid g2">
 <div class="box stack"><h3 style="margin:0">Zaxira nusxa olish</h3><p class="muted small" style="margin:0">Barcha ma’lumot bitta matn (JSON) ko‘rinishida nusxalanadi. Uni xavfsiz joyga (masalan, o‘zingizga xabar qilib) saqlang.</p><div class="row"><button id="zx-c">Nusxa olish</button><span class="muted small" id="zx-s"></span></div></div>
 <div class="box stack"><h3 style="margin:0">Zaxiradan tiklash</h3><p class="muted small" style="margin:0">Saqlangan matnni joylang yoki .json faylni tanlang. Hozirgi ma’lumotlar almashtiriladi.</p><textarea id="zx-t" placeholder='{"tasks": …}' style="min-height:90px"></textarea><div class="row"><button id="zx-i">Tiklash</button><label class="chip" style="cursor:pointer">Fayl tanlash<input type="file" id="zx-f" accept=".json,application/json,text/plain" hidden></label></div></div>
 </div>
 <h3>Saqlangan ma’lumotlar</h3><div class="scroll"><table id="zx-l"></table></div>
 <hr><div class="box" style="border-color:var(--bad)"><h3 style="margin:0 0 6px" class="bad">Hammasini o‘chirish</h3><p class="muted small" style="margin:0 0 10px">Barcha ilovalardagi yozuvlar o‘chadi. Avval zaxira nusxa oling.</p><button class="danger" id="zx-d">Barcha ma’lumotni o‘chirish</button></div>`;
  const dump=()=>{const o={};S.keys().forEach(k=>o[k]=S.get(k,null));return o};
  const list=()=>{const ks=S.keys().sort();let tot=0;const rows=ks.map(k=>{let n=0;try{n=(localStorage.getItem(PREFIX+k)||'').length}catch(e){}tot+=n;return`<tr><td class="mono small">${esc(k)}</td><td class="n">${num(n/1024,1)} KB</td><td><button class="x" data-k="${esc(k)}" aria-label="O‘chirish">×</button></td></tr>`}).join('');$('zx-l').innerHTML=ks.length?`<tr><th>Kalit</th><th class="n">Hajmi</th><th></th></tr>${rows}<tr><td><b>Jami</b></td><td class="n"><b>${num(tot/1024,1)} KB</b></td><td></td></tr>`:'<tr><td class="muted">Hozircha hech narsa saqlanmagan.</td></tr>';$('zx-s').textContent=ks.length+' ta bo‘lim'};
  $('zx-c').onclick=e=>copy(JSON.stringify({app:'foydali-ilovalar',v:2,at:new Date().toISOString(),data:dump()}),e.target);
  const imp=async txt=>{let o;try{o=JSON.parse(txt)}catch(e){toast('Matn JSON emas — tekshirib ko‘ring');return}const data=o&&o.data?o.data:o;if(!data||typeof data!='object'){toast('Zaxira topilmadi');return}
    if(!await confirmBox(Object.keys(data).length+' ta bo‘lim tiklanadi va hozirgisi almashtiriladi. Davom etamizmi?','Tiklash'))return;Object.entries(data).forEach(([k,v])=>S.set(k,v));toast('Tiklandi — sahifa yangilanmoqda');setTimeout(()=>location.reload(),900)};
  $('zx-i').onclick=()=>imp($('zx-t').value);
  $('zx-f').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>imp(r.result);r.readAsText(f)};
  $('zx-l').onclick=async e=>{const k=e.target.dataset.k;if(!k)return;if(await confirmBox(`"${k}" bo‘limi o‘chirilsinmi?`,'O‘chirish',true)){S.del(k);list();toast('O‘chirildi')}};
  $('zx-d').onclick=async()=>{if(await confirmBox('Barcha ilovalardagi ma’lumot butunlay o‘chiriladi. Bu amalni qaytarib bo‘lmaydi.','Hammasini o‘chirish',true)){S.keys().forEach(S.del);toast('Hammasi o‘chirildi');setTimeout(()=>location.reload(),800)}};
  this._list=list},
 onShow(){this._list&&this._list()}});

/* ---- tez o‘tish oynasi (Ctrl+K) ---- */
function palette(){if(document.querySelector('.modal'))return;const box=document.createElement('div');box.className='pal';box.innerHTML='<input id="fi-pq" placeholder="Ilova nomini yozing…" autocomplete="off"><ul id="fi-pl"></ul>';let sel=0,items=[];
  const draw=()=>{const q=box.querySelector('#fi-pq').value.toLowerCase().trim();items=APPS.filter(a=>!q||a[1].toLowerCase().includes(q)||a[0].includes(q));sel=Math.min(sel,Math.max(0,items.length-1));box.querySelector('#fi-pl').innerHTML=items.map((a,i)=>`<li><button data-id="${a[0]}" class="${i==sel?'on':''}">${esc(a[1])}<span class="muted tiny">${i<9?'Enter':''}</span></button></li>`).join('')||'<li class="muted">Topilmadi</li>'};
  let closeFn;const p=modal('Tez o‘tish',box,[{label:'Yopish',value:null,cls:'ghost'}],{onOpen(m){closeFn=v=>{m.remove()};}});
  draw();const inp=box.querySelector('#fi-pq');
  inp.addEventListener('input',()=>{sel=0;draw()});
  inp.addEventListener('keydown',e=>{if(e.key=='ArrowDown'){sel=Math.min(items.length-1,sel+1);draw();e.preventDefault()}if(e.key=='ArrowUp'){sel=Math.max(0,sel-1);draw();e.preventDefault()}if(e.key=='Enter'&&items[sel]){e.preventDefault();pick(items[sel][0])}});
  box.addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(b)pick(b.dataset.id)});
  function pick(id){const m=box.closest('.modal');m.querySelector('.row.end button').click();go(id)}
  return p}
document.addEventListener('keydown',e=>{const tag=(e.target.tagName||'');const typing=/INPUT|TEXTAREA|SELECT/.test(tag)||e.target.isContentEditable;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()=='k'){e.preventDefault();palette()}
  else if(e.key=='/'&&!typing&&!document.querySelector('.modal')){e.preventDefault();palette()}});

/* ---- boot ---- */
function bootSingle(id){
  const t=(APPS.find(a=>a[0]==id)||[id,id])[1];document.title=t+' · Foydali ilovalar';
  document.body.classList.add('single');
  $('main').innerHTML=`<section class="app" id="${id}"></section>`;
  const kb=$('kbtn');if(kb)kb.onclick=palette;
  const sec=$(id),d=DEF[id];inited[id]=true;cur=id;
  if(d&&d.init){try{d.init(sec)}catch(e){console.error(e);sec.innerHTML=`<div class="err"><b>Bu ilovani ochishda xato yuz berdi.</b><br><span class="mono tiny">${esc(e.message)}</span></div>`}}else sec.innerHTML='<div class="err">Ilova yuklanmadi.</div>';
  if(d&&d.onShow)try{d.onShow()}catch(e){console.error(e)}}
/* ---- muallif va aloqa ---- */
function credits(){if($('fi-credits'))return;const f=document.createElement('footer');f.id='fi-credits';f.className='credits';
  f.innerHTML=`<div><b>© ${Math.max(2026,new Date().getFullYear())} Foydali ilovalar.</b> Barcha huquqlar himoyalangan. Ilovalar kodi va dizaynini muallif ruxsatisiz nusxalash, sotish yoki o‘z nomingizdan tarqatish taqiqlanadi.</div>
  <div class="contacts"><span>Muallif bilan bog‘lanish:</span><a href="https://t.me/x3_stone" target="_blank" rel="noopener">Telegram: @x3_stone</a><a href="tel:+998932838133">+998 93 283 81 33</a><a href="mailto:pb8074485@gmail.com">pb8074485@gmail.com</a></div>`;
  document.body.appendChild(f)}
function boot(){
  credits();
  if(SINGLE)return bootSingle(SINGLE);
  $('nav').innerHTML=APPS.map(([id,t],i)=>(id=='zaxira'?'<hr>':'')+`<a href="#${id}" data-id="${id}"><span>${id=='bosh'?'··':id=='zaxira'?'··':pad(i)}</span>${esc(t)}</a>`).join('');
  $('main').innerHTML=APPS.map(([id])=>`<section class="app" id="${id}" hidden></section>`).join('');
  const kb=$('kbtn');if(kb)kb.onclick=palette;
  addEventListener('hashchange',route);route()}
if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',boot);else setTimeout(boot,0);

window.FI={S,$,$$,esc,pad,ds,today,pd,addD,addM,dayDiff,num,som,pnum,uid,OYLAR,HK,HKs,cap,fdate,fshort,PAL,debounce,toast,modal,confirmBox,promptBox,copy,app,go,APPS};
})();
