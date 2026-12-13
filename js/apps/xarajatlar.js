/* ====== Moliya va byudjet (xarajatlar) ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,addM,dayDiff,num,som,pnum,uid,OYLAR,HK,HKs,cap,fdate,fshort,PAL,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const K='fin2';
const METHODS=[['naqd','Naqd'],['karta','Karta'],['click','Click/Payme'],['boshqa','Boshqa']];
const mName=k=>(METHODS.find(m=>m[0]==k)||METHODS[3])[1];
const MSH=['yan','fev','mar','apr','may','iyn','iyl','avg','sen','okt','noy','dek'];
const TN={out:'Chiqim',in:'Kirim'};
const ym=d=>d.getFullYear()+'-'+pad(d.getMonth()+1);
const dim=(y,m)=>new Date(y,m+1,0).getDate();
const r1000=x=>Math.round(x/1000)*1000;
const IC={
 edit:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
 dup:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
 del:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg>'};
/* "12 000+3 500" kabi yig‘indini ham qabul qiladi */
const parseAmt=s=>{const p=String(s||'').split('+').map(x=>x.trim()).filter(Boolean);if(!p.length)return NaN;let t=0;for(const x of p){const v=pnum(x);if(isNaN(v))return NaN;t+=v}return Math.round(t*100)/100};
const parseTags=s=>String(s||'').split(/[,#]/).map(x=>x.trim()).filter(Boolean).slice(0,8);

/* ---------- ma’lumot ---------- */
function base(){const mk=(a)=>a.map(([name,c])=>({id:uid(),name,col:PAL[c]}));
 return{v:2,tx:[],cats:{
   out:mk([['Oziq-ovqat',0],['Transport',1],['Uy-joy va kommunal',2],['Aloqa va internet',6],['Kafe va restoran',3],['Ko‘ngilochar',4],['Sog‘liq',5],['Kiyim',8],['Ta’lim',9],['Boshqa',7]]),
   in:mk([['Maosh',2],['Qo‘shimcha ish',1],['Sovg‘a',8],['Boshqa daromad',7]])},
  bud:{total:0,cat:{},warn:80},rec:[],
  ui:{tab:'ov',type:'out',lastCat:{},lastM:'karta',view:'month',ym:ym(new Date()),y:new Date().getFullYear(),from:'',to:'',q:'',ft:'all',fc:'',fm:'',sort:'dd',cv:'out'}}}
function seed(st){
 const c=n=>st.cats.out.find(x=>x.name==n).id,ci=n=>st.cats.in.find(x=>x.name==n).id;
 const t=new Date();let s=11;const R=()=>(s=(s*9301+49297)%233280)/233280;
 for(let k=5;k>=0;k--){const m0=addM(new Date(t.getFullYear(),t.getMonth(),1),-k),Y=m0.getFullYear(),M=m0.getMonth(),last=k==0?t.getDate():dim(Y,M);
  const add=(day,tt,a,cat,n,m,tags,r)=>{if(day<=last){const x={id:uid(),t:tt,a,c:cat,n,d:Y+'-'+pad(M+1)+'-'+pad(Math.min(day,dim(Y,M))),m,tags:tags||[]};if(r)x.r=r;st.tx.push(x)}};
  add(5,'in',8500000+Math.round(R()*6)*100000,ci('Maosh'),'Oylik maosh','karta');
  if(R()>.45)add(19,'in',r1000(900000+R()*1600000),ci('Qo‘shimcha ish'),'Frilans loyiha','click');
  add(3,'out',2500000,c('Uy-joy va kommunal'),'Kvartira ijarasi','naqd',['uy'],'s1');
  add(10,'out',99000,c('Aloqa va internet'),'Uy interneti','click',[],'s2');
  add(12,'out',r1000(280000+R()*220000),c('Uy-joy va kommunal'),'Gaz, svet va suv','click',['uy']);
  add(14,'out',r1000(40000+R()*30000),c('Aloqa va internet'),'Telefon balansi','click');
  for(let d=1;d<=last;d+=2+Math.floor(R()*3))add(d,'out',r1000(55000+R()*230000),c('Oziq-ovqat'),R()>.5?'Korzinka':'Bozor',R()>.4?'karta':'naqd');
  for(let d=2;d<=last;d+=3+Math.floor(R()*4))add(d,'out',r1000(14000+R()*36000),c('Transport'),R()>.5?'Yandex Go':'Metro va avtobus','click');
  add(7+Math.floor(R()*15),'out',r1000(180000+R()*260000),c('Kafe va restoran'),'Do‘stlar bilan kechki ovqat','karta',['do‘stlar']);
  if(R()>.4)add(16,'out',r1000(60000+R()*90000),c('Ko‘ngilochar'),'Kino','karta');
  if(R()>.55)add(18,'out',r1000(40000+R()*120000),c('Sog‘liq'),'Dorixona','naqd');
  if(R()>.6)add(22,'out',r1000(250000+R()*600000),c('Kiyim'),R()>.5?'Kurtka':'Krossovka','karta');
  add(25,'out',450000,c('Ta’lim'),'Ingliz tili kursi','click',['o‘qish'],'s3');
 }
 const cur=ym(t),td=t.getDate();
 const rec=(id,tt,a,cat,n,m,day)=>({id,t:tt,a,c:cat,n,m,day,on:true,start:cur,done:td>=day?{[cur]:'seed'}:{}});
 st.rec=[rec('s1','out',2500000,c('Uy-joy va kommunal'),'Kvartira ijarasi','naqd',3),rec('s2','out',99000,c('Aloqa va internet'),'Uy interneti','click',10),rec('s3','out',450000,c('Ta’lim'),'Ingliz tili kursi','click',25)];
 st.bud={total:9500000,warn:80,cat:{[c('Oziq-ovqat')]:2600000,[c('Transport')]:450000,[c('Kafe va restoran')]:500000,[c('Ko‘ngilochar')]:300000,[c('Uy-joy va kommunal')]:3000000}};
 st.ui.lastCat={out:c('Oziq-ovqat'),in:ci('Maosh')};
}
function fix(st){const b=base();
 if(!Array.isArray(st.tx))st.tx=[];if(!st.cats||!st.cats.out||!st.cats.in)st.cats=b.cats;
 st.bud=Object.assign({total:0,cat:{},warn:80},st.bud||{});if(!st.bud.cat)st.bud.cat={};
 if(!Array.isArray(st.rec))st.rec=[];st.rec.forEach(r=>{if(!r.done)r.done={}});
 st.ui=Object.assign(b.ui,st.ui||{});if(!st.ui.lastCat)st.ui.lastCat={};
 st.tx.forEach(x=>{x.a=+x.a||0;if(!Array.isArray(x.tags))x.tags=[];if(x.t!='in')x.t='out';if(!x.m)x.m='naqd'});
 return st}
function load(){let st=S.get(K,null);
 if(st&&st.v==2)return fix(st);
 st=base();
 const v1=S.get('exp',null);
 if(Array.isArray(v1)&&v1.length){
  v1.forEach(x=>{if(!x)return;const name=String(x.c||'Boshqa').trim()||'Boshqa';let c=st.cats.out.find(k=>k.name.toLowerCase()==name.toLowerCase());
   if(!c){c={id:uid(),name,col:PAL[st.cats.out.length%PAL.length]};st.cats.out.push(c)}
   st.tx.push({id:x.id||uid(),t:'out',a:+x.a||0,c:c.id,n:String(x.n||''),d:/^\d{4}-\d\d-\d\d$/.test(x.d)?x.d:today(),m:'naqd',tags:[]})});
  st.migrated=1}
 else seed(st);
 S.set(K,st);return st}

/* ---------- hisob-kitob yordamchilari ---------- */
function period(u){const t=new Date();
 if(u.view=='year'){const y=+u.y||t.getFullYear();return{from:y+'-01-01',to:y+'-12-31',title:y+'-yil',kind:'year'}}
 if(u.view=='range'){let f=u.from||ds(addD(t,-29)),e=u.to||today();if(f>e)[f,e]=[e,f];return{from:f,to:e,title:fshort(pd(f))+' '+pd(f).getFullYear()+' – '+fshort(pd(e))+' '+pd(e).getFullYear(),kind:'range'}}
 const [Y,M]=(u.ym||ym(t)).split('-').map(Number);return{from:Y+'-'+pad(M)+'-01',to:Y+'-'+pad(M)+'-'+pad(dim(Y,M-1)),title:cap(OYLAR[M-1])+' '+Y,kind:'month',Y,M}}
const inP=(x,p)=>x.d>=p.from&&x.d<=p.to;
const totDays=p=>dayDiff(pd(p.from),pd(p.to))+1;
const elapsed=p=>{const t=today();if(p.from>t)return 0;return dayDiff(pd(p.from),pd(p.to<t?p.to:t))+1};
function sums(list){let i=0,o=0;list.forEach(x=>x.t=='in'?i+=x.a:o+=x.a);return{i,o}}
/* takroriy: kutilayotgan (muddati kelgan) va shu oydagi yaqinlashayotganlar */
function recQueue(st){const now=new Date(),cur=ym(now),t=today(),res=[];
 const lim=addM(new Date(now.getFullYear(),now.getMonth(),1),-2);
 st.rec.forEach(r=>{if(!r.on)return;let m=pd((r.start||cur)+'-01');if(m<lim)m=lim;
  for(let g=0;ym(m)<=cur&&g<4;m=addM(m,1),g++){const k=ym(m);if(r.done[k])continue;const day=Math.min(+r.day||1,dim(m.getFullYear(),m.getMonth()));const date=k+'-'+pad(day);res.push({r,k,date,due:date<=t})}});
 return res.sort((a,b)=>a.date.localeCompare(b.date))}

/* ---------- ilova ---------- */
let st,el;
const save=()=>S.set(K,st);
const cats=t=>st.cats[t]||[];
const catOf=(x)=>{const c=(st.cats[x.t]||[]).find(k=>k.id==x.c)||st.cats.out.concat(st.cats.in).find(k=>k.id==x.c);return c||{id:'',name:'Kategoriyasiz',col:'#6b7280'}};
const catOpts=(t,sel)=>cats(t).map(c=>`<option value="${esc(c.id)}"${c.id==sel?' selected':''}>${esc(c.name)}</option>`).join('');
const methOpts=sel=>METHODS.map(([k,l])=>`<option value="${k}"${k==sel?' selected':''}>${l}</option>`).join('');
const amtTxt=x=>(x.t=='in'?'+':'−')+num(x.a);

const CSS=`<style>
#xarajatlar .xr-quick{margin-bottom:18px}
#xarajatlar .grid:not(.g2){grid-template-columns:repeat(auto-fit,minmax(140px,1fr))}
#xarajatlar #xr-stats .stat b{font-size:clamp(18px,2.2vw,26px)}
#xarajatlar .xr-qgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin:12px 0}
#xarajatlar #xr-a{font-size:22px!important;font-weight:700;font-variant-numeric:tabular-nums}
#xarajatlar .xr-out{color:var(--ink)}#xarajatlar .xr-in{color:var(--ok)}
#xarajatlar .xr-tabs{margin:4px 0 16px}
#xarajatlar .xr-per{margin-bottom:14px}
#xarajatlar .xr-pt{min-width:150px;text-align:center;font-size:17px}
#xarajatlar .xr-due{border:1px solid var(--warn);border-radius:var(--r);padding:12px 14px;margin-bottom:16px}
#xarajatlar .xr-due li{flex-wrap:wrap}
#xarajatlar .xr-chart{display:flex;align-items:flex-end;gap:2px;height:130px;position:relative;padding-top:6px}
#xarajatlar .xr-chart>div{flex:1 1 0;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;cursor:default}
#xarajatlar .xr-chart i{display:block;width:100%;max-width:26px;border-radius:3px 3px 0 0;background:var(--ink);opacity:.55;min-height:1px}
#xarajatlar .xr-chart .on i{background:var(--acc);opacity:1}
#xarajatlar .xr-chart .fut i{opacity:.15}
#xarajatlar .xr-chart>.xr-avg{position:absolute;left:0;right:0;height:0;flex:none;border-top:1px dashed var(--acc);pointer-events:none}
#xarajatlar .xr-chart>.xr-avg span{position:absolute;right:0;top:-18px;font-size:12px;color:var(--acc2);background:var(--soft);padding:0 4px;border-radius:4px}
#xarajatlar .xr-axis{display:flex;gap:2px;font-size:11px;color:var(--mut);margin-top:4px}
#xarajatlar .xr-axis span{flex:1 1 0;text-align:center;overflow:hidden;white-space:nowrap}
#xarajatlar .xr-cmp{display:flex;align-items:flex-end;gap:10px;height:150px}
#xarajatlar .xr-cmp>div{flex:1 1 0;height:100%;display:flex;align-items:flex-end;justify-content:center;gap:3px}
#xarajatlar .xr-cmp i{display:block;width:42%;max-width:22px;border-radius:3px 3px 0 0;min-height:1px}
#xarajatlar .xr-cmp i.k{background:var(--ok)}#xarajatlar .xr-cmp i.c{background:var(--acc)}
#xarajatlar .xr-leg{display:flex;gap:14px;flex-wrap:wrap;font-size:13px;color:var(--mut);margin-top:8px}
#xarajatlar .xr-leg b{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:middle}
#xarajatlar .xr-cb{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;align-items:center;padding:6px 4px;border-radius:8px;cursor:pointer;width:100%;background:transparent;color:var(--ink);font-weight:400;text-align:left;min-height:44px;white-space:normal}
#xarajatlar .xr-cb:hover{background:var(--soft2)}
#xarajatlar .xr-cb .track{grid-column:1/-1;height:8px}
#xarajatlar .xr-filters{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}
#xarajatlar .xr-filters>input{flex:3 1 260px;width:auto}#xarajatlar .xr-filters>select{flex:1 1 130px;width:auto}
#xarajatlar .xr-cn{display:flex;gap:8px;align-items:center;min-width:0}
#xarajatlar .xr-day{display:flex;justify-content:space-between;gap:8px;align-items:baseline;padding:14px 4px 4px;border-bottom:2px solid var(--line);font-size:14px;color:var(--mut);flex-wrap:wrap}
#xarajatlar .xr-day b{color:var(--ink)}
#xarajatlar .xr-tx{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;gap:4px 10px;align-items:center;padding:7px 4px;border-bottom:1px solid var(--line);cursor:pointer;border-radius:6px}
#xarajatlar .xr-tx:hover{background:var(--soft)}
#xarajatlar .xr-tx .nm{overflow:hidden;text-overflow:ellipsis}
#xarajatlar .xr-tx .amt{font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap;text-align:right}
#xarajatlar .xr-act{display:flex}
@media(max-width:600px){#xarajatlar .xr-act{display:none}#xarajatlar .xr-tx{grid-template-columns:auto minmax(0,1fr) auto}}
#xarajatlar .xr-brow{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(110px,.8fr) minmax(0,1.6fr);gap:6px 14px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
@media(max-width:640px){#xarajatlar .xr-brow{grid-template-columns:minmax(0,1fr) 130px}#xarajatlar .xr-brow>.bx{grid-column:1/-1}}
#xarajatlar .xr-brow input{min-height:40px!important;padding:6px 10px!important;text-align:right}
#xarajatlar .track{position:relative}
#xarajatlar .track .pace{position:absolute;top:-3px;bottom:-3px;width:2px;background:var(--ink);opacity:.6}
#xarajatlar .xr-crow{display:grid;grid-template-columns:44px minmax(0,1fr) auto 40px;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line)}
#xarajatlar .xr-sw{width:44px;height:44px;border-radius:10px;border:1px solid var(--line);padding:0;min-height:44px}
#xarajatlar .xr-crow input{min-height:40px!important}
#xarajatlar .xr-reas{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:var(--soft);padding:8px;border-radius:10px}
#xarajatlar .xr-reas select{flex:1 1 160px;width:auto}
#xarajatlar .xr-pal{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px}
#xarajatlar .xr-pal button{width:36px;height:36px;min-height:36px;padding:0;border-radius:50%;border:2px solid var(--card)}
#xarajatlar .xr-pal button.on{outline:3px solid var(--ink)}
#xarajatlar .xr-rrow{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:6px 10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}
#xarajatlar .xr-rrow .bt{grid-column:2/-1;display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
#xarajatlar .xr-off{opacity:.5}
</style>`;

function init(sec){el=sec;st=load();const u=st.ui;
 el.innerHTML=CSS+`<div class="head"><div><h2>Moliya va byudjet</h2><p class="sub">Kirim va chiqimlar, oylik byudjet, takroriy to‘lovlar va hisobotlar.</p></div>
 <div class="row tight"><button class="ghost sm" id="xr-csv" type="button">CSV nusxa</button><button class="ghost sm" id="xr-rep" type="button">Hisobot nusxa</button></div></div>
 <form class="box xr-quick" id="xr-f" autocomplete="off">
  <div class="row between"><div class="seg" id="xr-ft" role="group" aria-label="Turi"><button type="button" data-t="out">Chiqim</button><button type="button" data-t="in">Kirim</button></div><span class="muted tiny">Enter — qo‘shish · “25000+3000” ham bo‘ladi</span></div>
  <div class="xr-qgrid">
   <label class="f">Summa (so‘m)<input id="xr-a" inputmode="decimal" placeholder="0" enterkeyhint="done"></label>
   <label class="f">Kategoriya<select id="xr-c"></select></label>
   <label class="f">To‘lov usuli<select id="xr-m">${methOpts(u.lastM)}</select></label>
   <label class="f">Sana<input type="date" id="xr-d" value="${today()}"></label>
   <label class="f">Izoh<input id="xr-n" placeholder="Masalan: Korzinka"></label>
   <label class="f">Teglar<input id="xr-tg" placeholder="vergul bilan: uy, sayohat"></label>
  </div>
  <div class="row between"><div class="chips" id="xr-qa">${[5000,10000,20000,50000,100000].map(v=>`<button type="button" class="chip" data-q="${v}">+${num(v)}</button>`).join('')}<button type="button" class="chip" data-q="0">Tozalash</button></div><button type="submit" id="xr-add">Qo‘shish</button></div>
 </form>
 <div id="xr-due"></div>
 <div class="seg xr-tabs" id="xr-tabs" role="tablist">${[['ov','Ko‘rinish'],['bud','Byudjet'],['rec','Takroriy'],['cat','Kategoriyalar']].map(([k,l])=>`<button type="button" data-tab="${k}">${l}</button>`).join('')}</div>
 <div id="xr-body"></div>`;
 setType(u.type||'out');
 /* tez qo‘shish */
 $('xr-ft').onclick=e=>{const b=e.target.closest('[data-t]');if(b){setType(b.dataset.t);$('xr-a').focus()}};
 $('xr-qa').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;const a=$('xr-a');const v=+b.dataset.q;if(!v)a.value='';else{const cur=parseAmt(a.value);a.value=num((isNaN(cur)?0:cur)+v)}a.focus()};
 $('xr-c').onchange=e=>{st.ui.lastCat[st.ui.type]=e.target.value;save()};
 $('xr-m').onchange=e=>{st.ui.lastM=e.target.value;save()};
 $('xr-f').onsubmit=e=>{e.preventDefault();const a=parseAmt($('xr-a').value);
  if(!(a>0)){toast('Summani kiriting (0 dan katta)');$('xr-a').focus();return}
  const d=$('xr-d').value||today();
  const x={id:uid(),t:st.ui.type,a,c:$('xr-c').value,n:$('xr-n').value.trim(),d,m:$('xr-m').value,tags:parseTags($('xr-tg').value)};
  st.tx.push(x);st.ui.lastCat[x.t]=x.c;st.ui.lastM=x.m;save();
  $('xr-a').value='';$('xr-n').value='';$('xr-tg').value='';
  const p=period(st.ui);if(!inP(x,p)&&st.ui.view=='month'){st.ui.ym=x.d.slice(0,7);save()}
  refresh();toast(`${TN[x.t]} qo‘shildi: ${som(a)}`,{undo:()=>{st.tx=st.tx.filter(y=>y.id!=x.id);save();refresh()}});$('xr-a').focus()};
 /* yorliqlar */
 $('xr-tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;st.ui.tab=b.dataset.tab;save();renderTab()};
 $('xr-csv').onclick=e=>copy(csv(),e.target);
 $('xr-rep').onclick=e=>copy(report(),e.target);
 $('xr-due').onclick=e=>{const b=e.target.closest('[data-due]');if(b)dueAct(b.dataset.due,b.dataset.k,b.dataset.rid)};
 /* asosiy delegatsiya */
 const body=$('xr-body');
 body.addEventListener('click',onClick);
 body.addEventListener('change',onChange);
 body.addEventListener('input',debounce(e=>{if(e.target.id=='xr-q'){st.ui.q=e.target.value;save();rList()}},200));
 body.addEventListener('keydown',e=>{if((e.key=='Enter'||e.key==' ')&&e.target.classList.contains('xr-tx')){e.preventDefault();editTx(e.target.dataset.id);return}if(e.key=='Enter'&&e.target.dataset.enter){e.preventDefault();const b=$(e.target.dataset.enter);if(b)b.click()}});
 renderTab()}

function setType(t){st.ui.type=t;save();$$('#xr-ft button').forEach(b=>b.classList.toggle('on',b.dataset.t==t));
 const sel=st.ui.lastCat[t];$('xr-c').innerHTML=catOpts(t,sel&&cats(t).some(c=>c.id==sel)?sel:(cats(t)[0]||{}).id);
 $('xr-add').textContent=t=='in'?'Kirim qo‘shish':'Chiqim qo‘shish'}

function refresh(){rDue();const t=st.ui.tab;if(t=='ov')rOverview();else if(t=='bud')rBudget();else if(t=='rec')rRec();else rCats()}

function renderTab(){const t=st.ui.tab;$$('#xr-tabs button').forEach(b=>{b.classList.toggle('on',b.dataset.tab==t);b.setAttribute('aria-selected',b.dataset.tab==t)});
 const body=$('xr-body');
 if(t=='ov'){const u=st.ui;body.innerHTML=`<div id="xr-per"></div><div class="grid" id="xr-stats"></div><div id="xr-bmini"></div>
  <div class="grid g2" style="margin-top:18px"><div class="box"><div class="row between"><b id="xr-dct">Kunlik chiqim</b><span class="muted tiny" id="xr-dcs"></span></div><div id="xr-dc" style="margin-top:10px"></div></div>
  <div class="box"><div class="row between"><b>Kategoriyalar</b><div class="seg" id="xr-cv"><button type="button" data-cv="out" class="sm">Chiqim</button><button type="button" data-cv="in" class="sm">Kirim</button></div></div><div id="xr-cb" style="margin-top:8px"></div></div></div>
  <div class="box" style="margin-top:12px"><div class="row between"><b>6 oylik taqqoslash</b><span class="muted tiny" id="xr-6s"></span></div><div id="xr-6" style="margin-top:12px"></div></div>
  <h3 id="xr-lh">Yozuvlar</h3>
  <div class="xr-filters"><input id="xr-q" type="search" placeholder="Qidirish: izoh, kategoriya, teg, summa" value="${esc(u.q)}" aria-label="Qidirish">
   <select id="xr-fft" aria-label="Turi"><option value="all">Barcha turlar</option><option value="out">Chiqim</option><option value="in">Kirim</option></select>
   <select id="xr-ffc" aria-label="Kategoriya"></select>
   <select id="xr-ffm" aria-label="To‘lov usuli"><option value="">Barcha usullar</option>${methOpts('')}</select>
   <select id="xr-fs" aria-label="Saralash"><option value="dd">Yangi avval</option><option value="da">Eski avval</option><option value="ad">Katta summa avval</option><option value="aa">Kichik summa avval</option></select></div>
  <div class="row between" style="margin-bottom:6px"><span class="muted small" id="xr-lc"></span><button type="button" class="link" id="xr-fclr">Filtrlarni tozalash</button></div>
  <div id="xr-list"></div>`;
  $('xr-fft').value=u.ft;$('xr-ffm').value=u.fm;$('xr-fs').value=u.sort}
 else if(t=='bud')body.innerHTML=`<div id="xr-per"></div><div id="xr-bud"></div>`;
 else if(t=='rec')body.innerHTML=`<div id="xr-recb"></div>`;
 else body.innerHTML=`<div id="xr-catb"></div>`;
 refresh()}

/* ---------- davr boshqaruvi ---------- */
function rPer(onlyMonth){const u=st.ui,p=period(onlyMonth?Object.assign({},u,{view:'month'}):u);
 const vw=onlyMonth?'month':u.view;
 let nav='';
 if(vw=='range')nav=`<input type="date" id="xr-rf" value="${p.from}" aria-label="Boshlanish" style="flex:1 1 140px;width:auto"><span>–</span><input type="date" id="xr-rt" value="${p.to}" aria-label="Tugash" style="flex:1 1 140px;width:auto">`;
 else nav=`<button type="button" class="ghost sm" data-pn="-1" aria-label="Oldingi">‹</button><b class="xr-pt">${esc(p.title)}</b><button type="button" class="ghost sm" data-pn="1" aria-label="Keyingi">›</button><button type="button" class="ghost sm" data-pn="0">Bugun</button>`;
 $('xr-per').innerHTML=`<div class="row between xr-per">${onlyMonth?'<span class="muted small">Byudjet oylik hisoblanadi</span>':`<div class="seg" id="xr-pv">${[['month','Oy'],['year','Yil'],['range','Oraliq']].map(([k,l])=>`<button type="button" data-pv="${k}" class="${u.view==k?'on':''}">${l}</button>`).join('')}</div>`}<div class="row tight">${nav}</div></div>`+
 (vw=='range'?`<div class="chips" style="margin:-6px 0 14px">${[['w','Shu hafta'],['7','Oxirgi 7 kun'],['30','Oxirgi 30 kun'],['90','Oxirgi 90 kun'],['ytd','Yil boshidan']].map(([k,l])=>`<button type="button" class="chip" data-rp="${k}">${l}</button>`).join('')}</div>`:'')}

/* ---------- ko‘rinish ---------- */
function rOverview(){rPer();const u=st.ui,p=period(u),L=st.tx.filter(x=>inP(x,p)),{i,o}=sums(L);
 const el_=elapsed(p),td=totDays(p),avg=el_?o/el_:0;
 let fc='—',fl='Prognoz';
 const t=today();
 if(p.to<t){fc=som(o);fl='Davr yakuni (haqiqiy)'}
 else if(p.from<=t){const nonrec=L.filter(x=>x.t=='out'&&!x.r).reduce((s,x)=>s+x.a,0);let up=0;
  recQueue(st).forEach(q=>{if(q.r.t=='out'&&q.date>=p.from&&q.date<=p.to)up+=+q.r.a||0});
  fc=som(o+(el_?nonrec/el_:0)*(td-el_)+up);fl=p.kind=='month'?'Oy oxirigacha prognoz':p.kind=='year'?'Yil oxirigacha prognoz':'Davr oxirigacha prognoz'}
 const bal=i-o,rate=i>0?Math.round(bal/i*100):null;
 $('xr-stats').innerHTML=[
  ['Kirim',som(i),'ok'],['Chiqim',som(o),''],['Balans',(bal>0?'+':'')+som(bal),bal<0?'bad':'ok',true],
  ['Kunlik o‘rtacha chiqim',som(avg),'',false,el_?el_+' kun bo‘yicha':'davr boshlanmagan'],[fl,fc,''],['Jamg‘arma ulushi',rate==null?'—':rate+'%',rate!=null&&rate<0?'bad':'',false,'kirimdan qolgan qism']
 ].map(([l,v,c,hi,h])=>`<div class="stat${hi?' hi':''}"><small>${l}</small><b class="${c}">${v}</b>${h?`<small>${h}</small>`:''}</div>`).join('');
 /* byudjet qisqacha */
 const bm=$('xr-bmini');
 if(p.kind=='month'&&(st.bud.total>0||Object.keys(st.bud.cat).length)){const rows=budRows(p);const tot=rows.tot,warn=rows.list.filter(r=>r.pct>=st.bud.warn);
  bm.innerHTML=`<div class="box" style="margin-top:12px">${tot?bar('Umumiy oylik byudjet',tot.spent,tot.lim,rows.pace):''}${warn.length?`<p class="small" style="margin:8px 0 0">${warn.map(r=>`<span class="${r.pct>=100?'bad':'warn'}"><b>${esc(r.c.name)}</b>: ${r.pct}%</span>`).join(' · ')}</p>`:'<p class="small muted" style="margin:8px 0 0">Barcha kategoriyalar byudjet doirasida.</p>'}<button type="button" class="link small" data-goto="bud" style="margin-top:6px">Byudjetni ochish</button></div>`}
 else bm.innerHTML='';
 rDaily(p,L);rCatBreak(L,o,i);r6(p);rFilterCats();rList()}

function rDaily(p,L){const box=$('xr-dc'),t=today();
 if(p.kind=='year'){const arr=Array(12).fill(0);L.forEach(x=>{if(x.t=='out')arr[+x.d.slice(5,7)-1]+=x.a});const mx=Math.max(...arr,1);const cm=t.slice(0,7);
  $('xr-dct').textContent='Oylik chiqim';$('xr-dcs').textContent='eng ko‘p: '+som(Math.max(...arr));
  const nz=arr.filter((v,k)=>v>0&&(p.from.slice(0,4)+'-'+pad(k+1))<=cm);const av=nz.length?nz.reduce((a,b)=>a+b,0)/nz.length:0;
  box.innerHTML=`<div class="xr-chart">${arr.map((v,k)=>{const key=p.from.slice(0,4)+'-'+pad(k+1);return`<div class="${key==cm?'on':key>cm?'fut':''}" title="${cap(OYLAR[k])}: ${som(v)}"><i style="height:${v/mx*100}%"></i></div>`}).join('')}${av?`<div class="xr-avg" style="bottom:${av/mx*124}px"><span>o‘rtacha ${num(Math.round(av/1000))} ming</span></div>`:''}</div><div class="xr-axis">${MSH.map(m=>`<span>${m}</span>`).join('')}</div>`;return}
 const n=totDays(p);
 if(n>62){$('xr-dct').textContent='Kunlik chiqim';$('xr-dcs').textContent='';box.innerHTML='<p class="muted small">Kunlik diagramma 62 kungacha bo‘lgan davr uchun ko‘rsatiladi.</p>';return}
 const days=[];for(let k=0;k<n;k++){const d=ds(addD(pd(p.from),k));days.push({d,v:0})}
 const ix={};days.forEach((x,k)=>ix[x.d]=k);L.forEach(x=>{if(x.t=='out'&&ix[x.d]!=null)days[ix[x.d]].v+=x.a});
 const mx=Math.max(...days.map(x=>x.v),1),past=days.filter(x=>x.d<=t),av=past.length?past.reduce((s,x)=>s+x.v,0)/past.length:0;
 const top=days.reduce((a,b)=>b.v>a.v?b:a,days[0]);
 $('xr-dct').textContent='Kunlik chiqim';$('xr-dcs').textContent=top&&top.v?'eng ko‘p: '+fshort(pd(top.d))+' — '+som(top.v):'';
 const step=n>20?5:n>10?2:1;
 box.innerHTML=`<div class="xr-chart">${days.map(x=>`<div class="${x.d==t?'on':x.d>t?'fut':''}" title="${fdate(pd(x.d),true)}: ${som(x.v)}"><i style="height:${x.v/mx*100}%"></i></div>`).join('')}${av?`<div class="xr-avg" style="bottom:${av/mx*124}px"><span>o‘rtacha ${num(Math.round(av/1000))} ming</span></div>`:''}</div>
 <div class="xr-axis">${days.map((x,k)=>{const dd=pd(x.d).getDate();return`<span>${(k%step==0||x.d==t)?dd:''}</span>`}).join('')}</div>`}

function rCatBreak(L,o,i){const cv=st.ui.cv||'out';$$('#xr-cv button').forEach(b=>b.classList.toggle('on',b.dataset.cv==cv));
 const by={};L.forEach(x=>{if(x.t==cv)by[x.c]=(by[x.c]||0)+x.a});const tot=cv=='out'?o:i;
 const arr=Object.entries(by).sort((a,b)=>b[1]-a[1]);
 $('xr-cb').innerHTML=arr.length?arr.map(([cid,v])=>{const c=catOf({t:cv,c:cid});return`<button type="button" class="xr-cb" data-fc="${esc(cid)}" data-ft="${cv}" title="Faqat shu kategoriya yozuvlarini ko‘rsatish"><span class="xr-cn"><span class="dotc" style="background:${c.col}"></span><span>${esc(c.name)}</span></span><span class="small" style="white-space:nowrap"><b>${num(v)}</b> <span class="muted">· ${tot?Math.round(v/tot*100):0}%</span></span><span class="track"><i style="width:${tot?v/tot*100:0}%;background:${c.col}"></i></span></button>`}).join(''):`<p class="muted small">Bu davrda ${cv=='out'?'chiqim':'kirim'} yo‘q.</p>`}

function r6(p){const end=pd(p.kind=='year'?(p.to<today()?p.to:today()):p.to);const ms=[];
 for(let k=5;k>=0;k--){const m=addM(new Date(end.getFullYear(),end.getMonth(),1),-k);const key=ym(m);let i=0,o=0;st.tx.forEach(x=>{if(x.d.startsWith(key))x.t=='in'?i+=x.a:o+=x.a});ms.push({m,key,i,o})}
 const mx=Math.max(1,...ms.map(x=>Math.max(x.i,x.o)));const ti=ms.reduce((s,x)=>s+x.i,0),to=ms.reduce((s,x)=>s+x.o,0);
 $('xr-6s').textContent='o‘rtacha: kirim '+num(Math.round(ti/6))+' · chiqim '+num(Math.round(to/6));
 $('xr-6').innerHTML=`<div class="xr-cmp">${ms.map(x=>`<div title="${cap(OYLAR[x.m.getMonth()])} ${x.m.getFullYear()}: kirim ${som(x.i)}, chiqim ${som(x.o)}, farq ${som(x.i-x.o)}"><i class="k" style="height:${x.i/mx*100}%"></i><i class="c" style="height:${x.o/mx*100}%"></i></div>`).join('')}</div>
 <div class="xr-axis" style="gap:10px">${ms.map(x=>`<span>${MSH[x.m.getMonth()]}<br><b class="${x.i-x.o<0?'bad':'ok'}" style="font-size:11px">${x.i-x.o<0?'−':'+'}${num(Math.round(Math.abs(x.i-x.o)/1000))}k</b></span>`).join('')}</div>
 <div class="xr-leg"><span><b style="background:var(--ok)"></b>Kirim</span><span><b style="background:var(--acc)"></b>Chiqim</span><span>pastdagi raqam — oy balansi (ming so‘m)</span></div>`}

function rFilterCats(){const s=$('xr-ffc');if(!s)return;const u=st.ui;const grp=t=>cats(t).length?`<optgroup label="${TN[t]}">${cats(t).map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}</optgroup>`:'';
 s.innerHTML=`<option value="">Barcha kategoriyalar</option>${grp('out')}${grp('in')}`;s.value=u.fc;if(s.value!=u.fc){u.fc='';s.value=''}}

function filtered(){const u=st.ui,p=period(u),q=(u.q||'').toLowerCase().trim();
 let L=st.tx.filter(x=>inP(x,p)&&(u.ft=='all'||x.t==u.ft)&&(!u.fc||x.c==u.fc)&&(!u.fm||x.m==u.fm));
 if(q){const qn=q.replace(/\s/g,'');L=L.filter(x=>(x.n+' '+catOf(x).name+' '+x.tags.join(' ')+' '+mName(x.m)).toLowerCase().includes(q)||(qn&&/^\d+$/.test(qn)&&String(Math.round(x.a)).includes(qn)))}
 const s=u.sort;L.sort((a,b)=>s=='da'?a.d.localeCompare(b.d):s=='ad'?b.a-a.a:s=='aa'?a.a-b.a:b.d.localeCompare(a.d)||0);
 return L}

function txRow(x){const c=catOf(x);return`<div class="xr-tx" data-id="${esc(x.id)}" role="button" tabindex="0" aria-label="${esc(c.name)} ${esc(amtTxt(x))} so‘m — tahrirlash">
 <span class="dotc" style="background:${c.col}"></span>
 <div class="nm"><b>${esc(c.name)}</b>${x.n?` <span class="muted">· ${esc(x.n)}</span>`:''}<div class="tiny muted">${mName(x.m)}${x.r?' · takroriy':''}${x.tags.map(g=>' · #'+esc(g)).join('')}${st.ui.sort=='ad'||st.ui.sort=='aa'?' · '+fshort(pd(x.d)):''}</div></div>
 <span class="amt ${x.t=='in'?'xr-in':'xr-out'}">${amtTxt(x)}</span>
 <span class="xr-act"><button type="button" class="x" data-a="dup" title="Bugungi sanaga nusxa" aria-label="Nusxa">${IC.dup}</button><button type="button" class="x" data-a="del" title="O‘chirish" aria-label="O‘chirish">${IC.del}</button></span></div>`}

let shown=150;
function rList(){const L=filtered(),u=st.ui;const {i,o}=sums(L);
 $('xr-lc').textContent=L.length?`${L.length} ta yozuv · chiqim ${num(o)} · kirim ${num(i)}`:'';
 const box=$('xr-list');if(!L.length){box.innerHTML=`<div class="empty">${st.tx.length?'Bu davr va filtrlar bo‘yicha yozuv topilmadi.':'Hali yozuv yo‘q — yuqoridagi formadan qo‘shing.'}</div>`;return}
 const part=L.slice(0,shown);let h='';
 if(u.sort=='dd'||u.sort=='da'){let cur='';const dayT={};L.forEach(x=>{const d=dayT[x.d]||(dayT[x.d]={i:0,o:0});x.t=='in'?d.i+=x.a:d.o+=x.a});
  part.forEach(x=>{if(x.d!=cur){cur=x.d;const dd=pd(x.d),dt=dayT[x.d],t=today();const rel=x.d==t?'Bugun, ':x.d==ds(addD(new Date(),-1))?'Kecha, ':'';h+=`<div class="xr-day"><span><b>${rel}${fdate(dd)}</b> · ${HK[dd.getDay()].toLowerCase()}</span><span>${dt.o?'chiqim <b>'+num(dt.o)+'</b>':''}${dt.o&&dt.i?' · ':''}${dt.i?'kirim <b class="ok">'+num(dt.i)+'</b>':''}</span></div>`}h+=txRow(x)})}
 else h=part.map(txRow).join('');
 if(L.length>shown)h+=`<div class="row" style="justify-content:center;margin-top:12px"><button type="button" class="ghost" id="xr-more">Yana ko‘rsatish (${L.length-shown} ta qoldi)</button></div>`;
 box.innerHTML=h}

/* ---------- byudjet ---------- */
function budRows(p){const L=st.tx.filter(x=>x.t=='out'&&inP(x,p));const by={};L.forEach(x=>by[x.c]=(by[x.c]||0)+x.a);
 const t=today();const pace=p.to<t?1:p.from>t?0:elapsed(p)/totDays(p);
 const list=cats('out').map(c=>{const lim=+st.bud.cat[c.id]||0,spent=by[c.id]||0;return{c,lim,spent,pct:lim?Math.round(spent/lim*100):0}});
 const spent=L.reduce((s,x)=>s+x.a,0);
 return{list,pace,spent,tot:st.bud.total>0?{lim:st.bud.total,spent}:null}}
function bcol(pct){return pct>=100?'var(--bad)':pct>=st.bud.warn?'var(--warn)':'var(--ok)'}
function bar(label,spent,lim,pace){const pct=lim?Math.round(spent/lim*100):0,left=lim-spent;
 return`<div class="row between small"><b>${esc(label)}</b><span><b>${num(spent)}</b> / ${num(lim)} · <b style="color:${bcol(pct)}">${pct}%</b></span></div>
 <div class="track" style="margin:6px 0 4px;height:12px"><i style="width:${Math.min(100,pct)}%;background:${bcol(pct)}"></i>${pace>0&&pace<1?`<span class="pace" style="left:${pace*100}%" title="Oyning o‘tgan qismi"></span>`:''}</div>
 <div class="tiny ${left<0?'bad':'muted'}">${left<0?'Byudjetdan '+som(-left)+' oshib ketdi':'Qoldi: '+som(left)}</div>`}
function rBudget(){rPer(true);const u=st.ui,p=period(Object.assign({},u,{view:'month'})),R=budRows(p),t=today();
 const daysLeft=p.to<t?0:p.from>t?totDays(p):totDays(p)-elapsed(p)+1;
 const sumCat=R.list.reduce((s,r)=>s+r.lim,0);
 let h=`<div class="grid g2"><div class="box stack"><label class="f">Umumiy oylik byudjet (so‘m)<input id="xr-bt" inputmode="decimal" value="${st.bud.total?num(st.bud.total):''}" placeholder="masalan 9 000 000" data-enter="xr-bsave"></label>
  <label class="f">Ogohlantirish chegarasi (%)<input id="xr-bw" inputmode="decimal" value="${st.bud.warn}" data-enter="xr-bsave"></label>
  <div class="row"><button type="button" id="xr-bsave">Saqlash</button><button type="button" class="ghost" id="xr-bauto" title="Kategoriyalar yig‘indisini umumiy byudjet qilish">Kategoriyalar yig‘indisi: ${num(sumCat)}</button></div></div>
  <div class="box">${R.tot?bar('Umumiy',R.tot.spent,R.tot.lim,R.pace)+(daysLeft&&R.tot.lim>R.tot.spent?`<p class="small" style="margin:10px 0 0">Qolgan ${daysLeft} kun uchun kuniga <b>${som((R.tot.lim-R.tot.spent)/daysLeft)}</b> sarflash mumkin.</p>`:''):`<p class="muted small" style="margin:0">Umumiy byudjet belgilanmagan. Bu oy jami chiqim: <b>${som(R.spent)}</b>.</p>`}
  <p class="tiny muted" style="margin:10px 0 0">Qora chiziq — oyning qancha qismi o‘tgani. Chiziq rangli qismdan oldinda bo‘lsa, sarf me’yordan tez.</p></div></div>
 <h3>Kategoriyalar bo‘yicha</h3><p class="muted small" style="margin-top:-6px">Oylik limitni kiriting (bo‘sh — limitsiz). O‘zgarish darhol saqlanadi.</p>`;
 h+=R.list.map(r=>`<div class="xr-brow"><span class="row tight"><span class="dotc" style="background:${r.c.col}"></span><b>${esc(r.c.name)}</b></span>
  <input inputmode="decimal" data-bud="${esc(r.c.id)}" value="${r.lim?num(r.lim):''}" placeholder="limit" aria-label="${esc(r.c.name)} limiti">
  <div class="bx">${r.lim?`<div class="track" style="height:10px"><i style="width:${Math.min(100,r.pct)}%;background:${bcol(r.pct)}"></i>${R.pace>0&&R.pace<1?`<span class="pace" style="left:${R.pace*100}%"></span>`:''}</div><div class="tiny" style="margin-top:3px"><span class="${r.pct>=100?'bad':r.pct>=st.bud.warn?'warn':'muted'}">${num(r.spent)} · ${r.pct}% · ${r.lim-r.spent<0?'oshdi '+num(r.spent-r.lim):'qoldi '+num(r.lim-r.spent)}</span></div>`:`<span class="tiny muted">Sarflandi: ${num(r.spent)}</span>`}</div></div>`).join('');
 $('xr-bud').innerHTML=h}

/* ---------- takroriy ---------- */
function rDue(){const q=recQueue(st).filter(x=>x.due),box=$('xr-due');
 if(!q.length){box.innerHTML='';return}
 box.innerHTML=`<div class="xr-due"><div class="row between"><b class="warn">Kutilayotgan takroriy to‘lovlar: ${q.length} ta</b><span class="muted tiny">Tasdiqlamaguningizcha qo‘shilmaydi</span></div>
 <ul class="list">${q.map(x=>{const c=catOf(x.r);return`<li><span class="dotc" style="background:${c.col}"></span><span class="grow"><b>${esc(x.r.n||c.name)}</b> <span class="muted small">· ${fdate(pd(x.date))} · ${esc(c.name)}</span></span><b class="${x.r.t=='in'?'ok':''}">${x.r.t=='in'?'+':'−'}${num(x.r.a)}</b>
 <span class="row tight"><button type="button" class="sm" data-due="add" data-k="${x.k}" data-rid="${esc(x.r.id)}">Qo‘shish</button><button type="button" class="sm ghost" data-due="edit" data-k="${x.k}" data-rid="${esc(x.r.id)}">Tahrirlab</button><button type="button" class="sm ghost" data-due="skip" data-k="${x.k}" data-rid="${esc(x.r.id)}">O‘tkazib yuborish</button></span></li>`}).join('')}</ul></div>`}
async function dueAct(a,k,rid){const r=st.rec.find(x=>x.id==rid);if(!r)return;
 const [Y,M]=k.split('-').map(Number);const d=k+'-'+pad(Math.min(+r.day||1,dim(Y,M-1)));
 if(a=='skip'){r.done[k]='skip';save();refresh();toast('O‘tkazib yuborildi',{undo:()=>{delete r.done[k];save();refresh()}});return}
 let x={id:uid(),t:r.t,a:+r.a,c:r.c,n:r.n,d,m:r.m,tags:[],r:r.id};
 if(a=='edit'){const v=await txModal(x,true,'Takroriy to‘lovni qo‘shish');if(!v||typeof v!='object')return;Object.assign(x,v)}
 st.tx.push(x);r.done[k]=x.id;save();refresh();
 toast(`Qo‘shildi: ${x.n||catOf(x).name} — ${som(x.a)}`,{undo:()=>{st.tx=st.tx.filter(y=>y.id!=x.id);delete r.done[k];save();refresh()}})}
function rRec(){const q=recQueue(st);const box=$('xr-recb');const mo=st.rec.filter(r=>r.on);
 const mOut=mo.filter(r=>r.t=='out').reduce((s,r)=>s+(+r.a||0),0),mIn=mo.filter(r=>r.t=='in').reduce((s,r)=>s+(+r.a||0),0);
 const up=q.filter(x=>!x.due);
 box.innerHTML=`<div class="grid"><div class="stat"><small>Har oy chiqim</small><b>${som(mOut)}</b></div><div class="stat"><small>Har oy kirim</small><b class="ok">${som(mIn)}</b></div><div class="stat"><small>Faol / jami</small><b>${mo.length} / ${st.rec.length}</b></div></div>
 <form class="box" id="xr-rf2" style="margin-top:14px" autocomplete="off"><b>Yangi takroriy to‘lov</b>
  <div class="xr-qgrid"><label class="f">Turi<select id="xr-rt2"><option value="out">Chiqim</option><option value="in">Kirim</option></select></label>
  <label class="f">Nomi<input id="xr-rn" placeholder="Masalan: Ijara, internet"></label>
  <label class="f">Summa (so‘m)<input id="xr-ra" inputmode="decimal" placeholder="0"></label>
  <label class="f">Kategoriya<select id="xr-rc">${catOpts('out',st.ui.lastCat.out)}</select></label>
  <label class="f">To‘lov usuli<select id="xr-rm">${methOpts(st.ui.lastM)}</select></label>
  <label class="f">Har oy, sanasi<input id="xr-rd" inputmode="numeric" value="1" placeholder="1–31"></label></div>
  <div class="row end"><button type="submit">Qo‘shish</button></div></form>
 ${up.length?`<h3>Shu oyda yaqinlashayotganlar</h3><ul class="list">${up.map(x=>`<li><span class="grow"><b>${esc(x.r.n||catOf(x.r).name)}</b> <span class="muted small">· ${fdate(pd(x.date),true)} · ${dayDiff(new Date(),pd(x.date))} kundan so‘ng</span></span><b>${x.r.t=='in'?'+':'−'}${num(x.r.a)}</b><button type="button" class="sm ghost" data-due2="add" data-k="${x.k}" data-rid="${esc(x.r.id)}" title="Muddatidan oldin qo‘shish">Hozir qo‘shish</button></li>`).join('')}</ul>`:''}
 <h3>Barcha takroriy to‘lovlar</h3>
 ${st.rec.length?st.rec.slice().sort((a,b)=>(+a.day)-(+b.day)).map(r=>{const c=catOf(r);const last=Object.keys(r.done).sort().pop();return`<div class="xr-rrow${r.on?'':' xr-off'}"><span class="dotc" style="background:${c.col}"></span>
  <div><b>${esc(r.n||c.name)}</b> <span class="muted small">· har oy ${r.day}-sanada · ${esc(c.name)} · ${mName(r.m)}</span><div class="tiny muted">${last?'Oxirgi: '+cap(OYLAR[+last.slice(5,7)-1])+' '+last.slice(0,4)+(r.done[last]=='skip'?' (o‘tkazilgan)':''):'Hali qo‘shilmagan'}</div></div>
  <b class="${r.t=='in'?'ok':''}">${r.t=='in'?'+':'−'}${num(r.a)}</b>
  <div class="bt"><label class="ck small" style="min-height:36px"><input type="checkbox" data-ron="${esc(r.id)}"${r.on?' checked':''}>Faol</label><button type="button" class="sm ghost" data-redit="${esc(r.id)}">Tahrirlash</button><button type="button" class="sm danger" data-rdel="${esc(r.id)}">O‘chirish</button></div></div>`}).join(''):'<div class="empty">Takroriy to‘lovlar yo‘q. Ijara, internet, kurs to‘lovi kabi har oy takrorlanadiganlarni qo‘shing — vaqti kelganda eslatiladi.</div>'}`;
 const rt=$('xr-rt2');rt.onchange=()=>{$('xr-rc').innerHTML=catOpts(rt.value,st.ui.lastCat[rt.value])};
 $('xr-rf2').onsubmit=e=>{e.preventDefault();const a=parseAmt($('xr-ra').value),day=Math.round(pnum($('xr-rd').value));
  if(!(a>0)){toast('Summani kiriting');$('xr-ra').focus();return}if(!(day>=1&&day<=31)){toast('Sana 1 dan 31 gacha bo‘lsin');$('xr-rd').focus();return}
  const r={id:uid(),t:rt.value,a,c:$('xr-rc').value,n:$('xr-rn').value.trim(),m:$('xr-rm').value,day,on:true,start:ym(new Date()),done:{}};
  st.rec.push(r);save();refresh();toast('Takroriy to‘lov qo‘shildi',{undo:()=>{st.rec=st.rec.filter(x=>x.id!=r.id);save();refresh()}})}}
async function recModal(r){const body=`<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">
 <label class="f">Turi<select id="xr-mrt"><option value="out"${r.t=='out'?' selected':''}>Chiqim</option><option value="in"${r.t=='in'?' selected':''}>Kirim</option></select></label>
 <label class="f">Summa<input id="xr-mra" inputmode="decimal" value="${num(r.a)}"></label>
 <label class="f">Kategoriya<select id="xr-mrc">${catOpts(r.t,r.c)}</select></label>
 <label class="f">To‘lov usuli<select id="xr-mrm">${methOpts(r.m)}</select></label>
 <label class="f">Har oy, sanasi<input id="xr-mrd" inputmode="numeric" value="${r.day}"></label>
 <label class="f">Nomi<input id="xr-mrn" value="${esc(r.n)}"></label></div>`;
 const v=await modal('Takroriy to‘lovni tahrirlash',body,[{label:'Bekor',value:null,cls:'ghost'},{label:'Saqlash',value:m=>({t:m.querySelector('#xr-mrt').value,a:parseAmt(m.querySelector('#xr-mra').value),c:m.querySelector('#xr-mrc').value,m:m.querySelector('#xr-mrm').value,day:Math.round(pnum(m.querySelector('#xr-mrd').value)),n:m.querySelector('#xr-mrn').value.trim()})}],
  {enter:true,onOpen(m){const s=m.querySelector('#xr-mrt');s.onchange=()=>{m.querySelector('#xr-mrc').innerHTML=catOpts(s.value)}}});
 if(!v)return;if(!(v.a>0)||!(v.day>=1&&v.day<=31)){toast('Summa yoki sana noto‘g‘ri — o‘zgarish saqlanmadi');return}
 Object.assign(r,v);save();refresh();toast('Saqlandi')}

/* ---------- kategoriyalar ---------- */
let reasId=null,palId=null;
function rCats(){const box=$('xr-catb');const cnt={};st.tx.forEach(x=>cnt[x.c]=(cnt[x.c]||0)+1);
 const col=t=>`<div class="box"><div class="row between"><h3 style="margin:0">${TN[t]} kategoriyalari</h3><span class="muted small">${cats(t).length} ta</span></div>
 ${cats(t).map(c=>`<div class="xr-crow"><button type="button" class="xr-sw" style="background:${c.col}" data-pal="${esc(c.id)}" aria-label="Rangni tanlash" title="Rangni tanlash"></button>
  <input value="${esc(c.name)}" data-ren="${esc(c.id)}" data-t="${t}" aria-label="Kategoriya nomi">
  <span class="tiny muted">${cnt[c.id]||0} ta</span>
  <button type="button" class="x" data-cdel="${esc(c.id)}" data-t="${t}" aria-label="O‘chirish" title="O‘chirish">${IC.del}</button>
  ${palId==c.id?`<div class="xr-pal">${PAL.map(p=>`<button type="button" style="background:${p}" data-pc="${p}" data-cid="${esc(c.id)}" data-t="${t}" class="${p==c.col?'on':''}" aria-label="Rang ${p}"></button>`).join('')}</div>`:''}
  ${reasId==c.id?`<div class="xr-reas"><span class="small">${cnt[c.id]||0} ta yozuvni ko‘chirish:</span><select id="xr-reas-to">${cats(t).filter(k=>k.id!=c.id).map(k=>`<option value="${esc(k.id)}">${esc(k.name)}</option>`).join('')}</select><button type="button" class="sm danger" data-cdo="${esc(c.id)}" data-t="${t}">O‘chirish</button><button type="button" class="sm ghost" data-cno="1">Bekor</button></div>`:''}
 </div>`).join('')}
 <form class="row" data-cadd="${t}" style="margin-top:12px" autocomplete="off"><input name="nm" placeholder="Yangi ${t=='out'?'chiqim':'kirim'} kategoriyasi" aria-label="Yangi kategoriya nomi"><button type="submit">Qo‘shish</button></form></div>`;
 box.innerHTML=`<div class="grid g2">${col('out')}${col('in')}</div><p class="muted small">Rangli doirachani bosib rangni, nomni bosib nomini o‘zgartiring. O‘chirishda yozuvlar boshqa kategoriyaga ko‘chiriladi.</p>`;
 $$('form[data-cadd]',box).forEach(f=>f.onsubmit=e=>{e.preventDefault();const t=f.dataset.cadd,nm=f.nm.value.trim();if(!nm)return;
  if(cats(t).some(c=>c.name.toLowerCase()==nm.toLowerCase())){toast('Bunday kategoriya bor');return}
  const used=cats(t).map(c=>c.col);const col=PAL.find(p=>!used.includes(p))||PAL[cats(t).length%PAL.length];
  st.cats[t].push({id:uid(),name:nm,col});save();rCats();setType(st.ui.type);toast('Kategoriya qo‘shildi');const nf=$$('form[data-cadd="'+t+'"] input',box)[0];if(nf)nf.focus()})}
function delCat(id,t,to){const snap=JSON.stringify(st);const c=cats(t).find(k=>k.id==id);
 st.tx.forEach(x=>{if(x.c==id)x.c=to});st.rec.forEach(r=>{if(r.c==id)r.c=to});
 if(st.bud.cat[id]){st.bud.cat[to]=(+st.bud.cat[to]||0)+(+st.bud.cat[id]);delete st.bud.cat[id]}
 st.cats[t]=cats(t).filter(k=>k.id!=id);Object.keys(st.ui.lastCat).forEach(k=>{if(st.ui.lastCat[k]==id)st.ui.lastCat[k]=to});if(st.ui.fc==id)st.ui.fc='';
 reasId=null;save();rCats();setType(st.ui.type);
 toast(`“${c?c.name:''}” o‘chirildi`,{undo:()=>{st=JSON.parse(snap);save();rCats();setType(st.ui.type)}})}

/* ---------- tahrirlash oynasi ---------- */
function txModal(x,isNew,title){let t=x.t;
 const body=`<div class="seg" data-mt style="margin-bottom:12px">${['out','in'].map(k=>`<button type="button" data-t="${k}" class="${t==k?'on':''}">${TN[k]}</button>`).join('')}</div>
 <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">
 <label class="f">Summa (so‘m)<input id="xr-ma" inputmode="decimal" value="${x.a?num(x.a):''}"></label>
 <label class="f">Kategoriya<select id="xr-mc">${catOpts(t,x.c)}</select></label>
 <label class="f">To‘lov usuli<select id="xr-mm">${methOpts(x.m)}</select></label>
 <label class="f">Sana<input type="date" id="xr-md" value="${esc(x.d)}"></label>
 <label class="f" style="grid-column:1/-1">Izoh<input id="xr-mn" value="${esc(x.n)}"></label>
 <label class="f" style="grid-column:1/-1">Teglar (vergul bilan)<input id="xr-mg" value="${esc((x.tags||[]).join(', '))}"></label></div>`;
 const btns=[];if(!isNew)btns.push({label:'O‘chirish',value:'del',cls:'danger'},{label:'Nusxa',value:'dup',cls:'ghost'});
 btns.push({label:'Bekor',value:null,cls:'ghost'},{label:'Saqlash',value:m=>{const q=s=>m.querySelector(s);return{t,a:parseAmt(q('#xr-ma').value),c:q('#xr-mc').value,m:q('#xr-mm').value,d:q('#xr-md').value||x.d,n:q('#xr-mn').value.trim(),tags:parseTags(q('#xr-mg').value)}}});
 return modal(title,body,btns,{enter:true,onOpen(m){const sg=m.querySelector('[data-mt]');sg.onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;t=b.dataset.t;$$('button',sg).forEach(z=>z.classList.toggle('on',z==b));m.querySelector('#xr-mc').innerHTML=catOpts(t,st.ui.lastCat[t])}}}).then(v=>{if(v&&typeof v=='object'&&!(v.a>0)){toast('Summa noto‘g‘ri — o‘zgarish saqlanmadi');return null}return v})}
function delTx(id){const k=st.tx.findIndex(x=>x.id==id);if(k<0)return;const x=st.tx[k];st.tx.splice(k,1);
 const rs=[];st.rec.forEach(r=>Object.keys(r.done).forEach(m=>{if(r.done[m]==id){rs.push([r,m]);delete r.done[m]}}));
 save();refresh();toast(`O‘chirildi: ${som(x.a)}`,{undo:()=>{st.tx.splice(k,0,x);rs.forEach(([r,m])=>r.done[m]=id);save();refresh()}})}
function dupTx(id){const x=st.tx.find(y=>y.id==id);if(!x)return;const n=Object.assign({},x,{id:uid(),d:today(),tags:x.tags.slice()});delete n.r;st.tx.push(n);save();refresh();
 toast('Nusxa bugungi sanaga qo‘shildi',{undo:()=>{st.tx=st.tx.filter(y=>y.id!=n.id);save();refresh()}})}
async function editTx(id){const x=st.tx.find(y=>y.id==id);if(!x)return;const v=await txModal(Object.assign({},x),false,'Yozuvni tahrirlash');
 if(v=='del')return delTx(id);if(v=='dup')return dupTx(id);if(!v)return;
 const old=Object.assign({},x);Object.assign(x,v);save();refresh();toast('Saqlandi',{undo:()=>{Object.assign(x,old);save();refresh()}})}

/* ---------- hodisalar ---------- */
function onClick(e){const T=e.target,u=st.ui;let b;
 if((b=T.closest('[data-pv]'))){u.view=b.dataset.pv;if(u.view=='range'&&!u.from){u.from=ds(addD(new Date(),-29));u.to=today()}save();shown=150;refresh();return}
 if((b=T.closest('[data-pn]'))){const n=+b.dataset.pn;const now=new Date();
  if(st.ui.tab=='bud'||u.view=='month')u.ym=n?ym(addM(pd(u.ym+'-01'),n)):ym(now);else if(u.view=='year')u.y=n?(+u.y)+n:now.getFullYear();save();shown=150;refresh();return}
 if((b=T.closest('[data-rp]'))){const k=b.dataset.rp,now=new Date();let f;
  if(k=='w'){const wd=(now.getDay()+6)%7;f=addD(now,-wd)}else if(k=='ytd')f=new Date(now.getFullYear(),0,1);else f=addD(now,-(+k-1));
  u.from=ds(f);u.to=today();save();refresh();return}
 if((b=T.closest('[data-cv]'))){u.cv=b.dataset.cv;save();const p=period(u),L=st.tx.filter(x=>inP(x,p)),s=sums(L);rCatBreak(L,s.o,s.i);return}
 if((b=T.closest('[data-fc]'))){u.fc=b.dataset.fc;u.ft=b.dataset.ft;save();$('xr-fft').value=u.ft;rFilterCats();rList();$('xr-lh').scrollIntoView({behavior:'smooth',block:'start'});return}
 if((b=T.closest('[data-goto]'))){u.tab=b.dataset.goto;save();renderTab();return}
 if(T.id=='xr-fclr'){Object.assign(u,{q:'',ft:'all',fc:'',fm:'',sort:'dd'});save();$('xr-q').value='';$('xr-fft').value='all';$('xr-ffm').value='';$('xr-fs').value='dd';rFilterCats();rList();return}
 if(T.id=='xr-more'){shown+=300;rList();return}
 if((b=T.closest('.xr-tx'))){const a=T.closest('[data-a]');if(a){e.stopPropagation();a.dataset.a=='del'?delTx(b.dataset.id):dupTx(b.dataset.id)}else editTx(b.dataset.id);return}
 /* byudjet */
 if(T.id=='xr-bsave'){const v=pnum($('xr-bt').value),w=pnum($('xr-bw').value);st.bud.total=v>0?Math.round(v):0;if(w>0&&w<=100)st.bud.warn=Math.round(w);save();refresh();toast('Byudjet saqlandi');return}
 if(T.id=='xr-bauto'){const s=cats('out').reduce((a,c)=>a+(+st.bud.cat[c.id]||0),0);if(!s){toast('Avval kategoriyalarga limit kiriting');return}const old=st.bud.total;st.bud.total=s;save();refresh();toast('Umumiy byudjet: '+som(s),{undo:()=>{st.bud.total=old;save();refresh()}});return}
 /* takroriy */
 if((b=T.closest('[data-due2]'))){dueAct('add',b.dataset.k,b.dataset.rid);return}
 if((b=T.closest('[data-redit]'))){const r=st.rec.find(x=>x.id==b.dataset.redit);if(r)recModal(r);return}
 if((b=T.closest('[data-rdel]'))){const k=st.rec.findIndex(x=>x.id==b.dataset.rdel);if(k<0)return;const r=st.rec[k];st.rec.splice(k,1);save();refresh();toast('Takroriy to‘lov o‘chirildi',{undo:()=>{st.rec.splice(k,0,r);save();refresh()}});return}
 /* kategoriyalar */
 if((b=T.closest('[data-pal]'))){palId=palId==b.dataset.pal?null:b.dataset.pal;reasId=null;rCats();return}
 if((b=T.closest('[data-pc]'))){const c=cats(b.dataset.t).find(k=>k.id==b.dataset.cid);if(c){c.col=b.dataset.pc;save()}palId=null;rCats();return}
 if((b=T.closest('[data-cdel]'))){const t=b.dataset.t,id=b.dataset.cdel;if(cats(t).length<2){toast('Kamida bitta kategoriya qolishi kerak');return}
  const used=st.tx.some(x=>x.c==id)||st.rec.some(r=>r.c==id)||st.bud.cat[id];
  if(!used){delCat(id,t,cats(t).find(k=>k.id!=id).id);return}reasId=id;palId=null;rCats();return}
 if((b=T.closest('[data-cdo]'))){delCat(b.dataset.cdo,b.dataset.t,$('xr-reas-to').value);return}
 if(T.closest('[data-cno]')){reasId=null;rCats();return}}
function onChange(e){const T=e.target,u=st.ui;
 if(T.id=='xr-fft'){u.ft=T.value;save();rList();return}
 if(T.id=='xr-ffc'){u.fc=T.value;save();rList();return}
 if(T.id=='xr-ffm'){u.fm=T.value;save();rList();return}
 if(T.id=='xr-fs'){u.sort=T.value;save();rList();return}
 if(T.id=='xr-rf'||T.id=='xr-rt'){if(T.value){u[T.id=='xr-rf'?'from':'to']=T.value;save();refresh()}return}
 if(T.dataset.bud){const v=pnum(T.value);if(v>0)st.bud.cat[T.dataset.bud]=Math.round(v);else delete st.bud.cat[T.dataset.bud];save();setTimeout(()=>{const ae=document.activeElement,k=ae&&ae.dataset?ae.dataset.bud:null;rBudget();if(k){const n=$$('#xr-bud [data-bud]').find(z=>z.dataset.bud==k);if(n)n.focus()}},0);return}
 if(T.dataset.ron){const r=st.rec.find(x=>x.id==T.dataset.ron);if(r){r.on=T.checked;if(r.on){const cur=ym(new Date());if(r.start<cur)r.start=cur}save();refresh()}return}
 if(T.dataset.ren){const c=cats(T.dataset.t).find(k=>k.id==T.dataset.ren),nm=T.value.trim();if(!c)return;if(!nm){T.value=c.name;return}c.name=nm;save();setType(st.ui.type);toast('Nomi o‘zgartirildi');return}}

/* ---------- eksport ---------- */
function csv(){const q=s=>{s=String(s==null?'':s);return/[",\n;]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
 const L=filtered().slice().sort((a,b)=>a.d.localeCompare(b.d));
 return['Sana,Turi,Summa,Kategoriya,To‘lov usuli,Izoh,Teglar'].concat(L.map(x=>[x.d,TN[x.t],x.t=='in'?x.a:-x.a,catOf(x).name,mName(x.m),x.n,x.tags.join(' ')].map(q).join(','))).join('\n')}
function report(){const u=st.ui,p=period(u),L=st.tx.filter(x=>inP(x,p)),{i,o}=sums(L),e=elapsed(p);
 const lines=[`Moliya hisoboti — ${p.title}`,`Davr: ${fdate(pd(p.from))} – ${fdate(pd(p.to))}`,'',`Kirim: ${som(i)}`,`Chiqim: ${som(o)}`,`Balans: ${som(i-o)}`];
 if(e)lines.push(`Kunlik o‘rtacha chiqim: ${som(o/e)}`);
 const grp=t=>{const by={};L.forEach(x=>{if(x.t==t)by[x.c]=(by[x.c]||0)+x.a});const tot=t=='out'?o:i;return Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([c,v])=>`  • ${catOf({t,c}).name}: ${som(v)} (${tot?Math.round(v/tot*100):0}%)`)};
 const go=grp('out'),gi=grp('in');if(go.length)lines.push('','Chiqim kategoriyalari:',...go);if(gi.length)lines.push('','Kirim manbalari:',...gi);
 const bm={};L.forEach(x=>{if(x.t=='out')bm[x.m]=(bm[x.m]||0)+x.a});if(Object.keys(bm).length)lines.push('','To‘lov usullari:',...Object.entries(bm).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`  • ${mName(k)}: ${som(v)}`));
 if(p.kind=='month'){const R=budRows(p),bl=R.list.filter(r=>r.lim);if(R.tot||bl.length){lines.push('','Byudjet:');if(R.tot)lines.push(`  • Umumiy: ${som(R.tot.spent)} / ${som(R.tot.lim)} (${Math.round(R.tot.spent/R.tot.lim*100)}%)`);bl.forEach(r=>lines.push(`  • ${r.c.name}: ${som(r.spent)} / ${som(r.lim)} (${r.pct}%)${r.pct>=100?' — oshib ketgan':''}`))}}
 const big=L.filter(x=>x.t=='out').sort((a,b)=>b.a-a.a).slice(0,5);if(big.length)lines.push('','Eng katta chiqimlar:',...big.map(x=>`  • ${fshort(pd(x.d))}: ${catOf(x).name}${x.n?' — '+x.n:''} — ${som(x.a)}`));
 return lines.join('\n')}

FI.app('xarajatlar',{
 init,
 onShow(){if(!st)return;st=load();setType(st.ui.type);if($('xr-d')&&!$('xr-a').value)$('xr-d').value=today();refresh()},
 summary(){const s=load(),k=ym(new Date());let i=0,o=0;s.tx.forEach(x=>{if(x.d.startsWith(k))x.t=='in'?i+=x.a:o+=x.a});
  const due=recQueue(s).filter(x=>x.due).length;
  return{value:som(o),label:'bu oy chiqim'+(i?' · balans '+(i-o<0?'−':'+')+num(Math.abs(i-o)):'')+(due?' · '+due+' ta to‘lov kutilmoqda':'')}},
 _t:{parseAmt,period,recQueue,sums,load}
});
})();
