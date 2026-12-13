/* ====== Xarid ro‘yxati ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,addM,dayDiff,num,som,pnum,uid,OYLAR,cap,fdate,fshort,PAL,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const K='xarid';
const UNITS=['dona','kg','g','l','ml','qadoq','bog‘','quti','shisha'];
const UF={g:.001,ml:.001};/* g va ml narxi 1 kg / 1 l uchun */
const pUnit=u=>u=='g'?'kg':u=='ml'?'l':u;
const UA={dona:'dona',ta:'dona',x:'dona',shtuk:'dona',sht:'dona',kg:'kg',kilo:'kg',kilogramm:'kg',kilogram:'kg',g:'g',gr:'g',gramm:'g',gram:'g',l:'l',litr:'l',ltr:'l',ml:'ml',qadoq:'qadoq',pachka:'qadoq',paket:'qadoq',upakovka:'qadoq','bog‘':'bog‘',bog:'bog‘',"bog'":'bog‘','bog`':'bog‘','bog’':'bog‘',boglam:'bog‘',quti:'quti',karobka:'quti',shisha:'shisha',butilka:'shisha'};
const normU=t=>UA[String(t||'').toLowerCase().replace(/[.,;]$/,'')]||null;
const MSH=['yan','fev','mar','apr','may','iyn','iyl','avg','sen','okt','noy','dek'];
const PRI={1:'Muhim','0':'Oddiy','-1':'Bo‘lsa olamiz'};
const key=n=>String(n||'').trim().toLowerCase().replace(/[‘’'`]/g,'‘').replace(/\s+/g,' ');
const r2=x=>Math.round(x*100)/100;
const DEFCATS=[['Sabzavot va meva','#1f8a4c'],['Go‘sht','#c62828'],['Sut mahsulotlari','#1d6fb8'],['Non','#b7791f'],['Shirinlik','#d63384'],['Ichimlik','#0f8a8a'],['Ro‘zg‘or','#8e44ad'],['Gigiyena','#2b9348'],['Boshqa','#6b7280']];
/* nomdan kategoriya va birlikni taxmin qilish */
const GUESS=[
 ['Ichimlik',/suv|choy|qahva|kofe|sharbat|kola(?!b)|cola|pepsi|fanta|limonad|kompot|ichimlik/],
 ['Sabzavot va meva',/kartosh|piyoz|sabzi|pomidor|bodring|karam|olma|nok|uzum|banan|apelsin|mandarin|limon|qovun|tarvuz|sarimsoq|ko‘k|ukrop|petrushka|kashnich|rayhon|qalampir|baqlajon|qovoq|lavlagi|turp|shaftoli|o‘rik|anor|xurmo|behi|gilos|qulupnay|kivi|meva|sabzavot|salat|zamburug‘|loviya|no‘xat|mosh/],
 ['Go‘sht',/go‘sht|gosht|tovuq|qiyma|kolbasa|sosiska|baliq|jigar|qo‘y|mol |file|kabob|dumba|qazi/],
 ['Sut mahsulotlari',/sut|qatiq|kefir|pishloq|tvorog|suzma|smetana|qaymoq|sariyog‘|yogurt|ayron|brinza/],
 ['Non',/non|lavash|bulochka|baton|patir|somsa|lepyoshka/],
 ['Shirinlik',/shokolad|konfet|pechen|tort|vafli|shirinlik|halva|asal|murabbo|muzqaymoq|keks|pishiriq|shakar/],
 ['Gigiyena',/sovun|shampun|tish|pasta|cho‘tka|gel|krem|dezodorant|tagliq|pampers|gigiyen|ustara|paxta|salfetka/],
 ['Ro‘zg‘or',/kukun|poroshok|idish|yuvish|tozala|paket|qog‘oz|folga|lampochka|batareya|gubka|xlor|oqartir|musor|chiqindi/]];
const UGUESS=[[/kola(?!b)|cola|pepsi|fanta|limonad/,'shisha'],[/tuxum|non|lavash|banan|limon|shokolad|sovun|tish|baton|patir|somsa/,'dona'],[/sut|kefir|ayron|sharbat|suv|yog‘(?!ur)|moy/,'l'],[/ko‘k|ukrop|petrushka|kashnich|rayhon|ko‘kat/,'bog‘'],[/choy|qahva|kukun|poroshok|makaron|guruch|un |tuz|shakar|pechen/,'qadoq']];

/* ---------- tez qo‘shish tahlili: "2 kg kartoshka 8000" ---------- */
const isN=t=>/^\d+(?:[.,]\d+)?$/.test(t);
const pN=t=>parseFloat(String(t).replace(',','.'));
function parseQuick(str){let s=' '+String(str||'').trim()+' ';
 s=s.replace(/(\d)[  ](?=\d{3}(?!\d))/g,'$1');
 s=s.replace(/(\d)([A-Za-z‘’'`]+)(?=\s)/g,(m,d,u)=>normU(u)||/^(k|ming|so[‘’'`]?m|sum)$/i.test(u)?d+' '+u:m);
 let T=s.trim().split(/\s+/).filter(Boolean);
 while(T.length&&/^(so[‘’'`]?m|sum|som|сум)$/i.test(T[T.length-1]))T.pop();
 let p=null,total=false,q=null,u=null;
 if(T.length>=2){let i=T.length-1,mult=1;
  if(/^(k|ming)$/i.test(T[i])&&i>0&&/^[=@]?\d/.test(T[i-1])){mult=1000;i--}
  let tk=T[i],pre='';if(/^[=@]/.test(tk)){pre=tk[0];tk=tk.slice(1)}
  if(isN(tk)&&i>0){const v=pN(tk)*mult;
   if(pre||mult>1||v>=100){p=v;total=pre=='=';T.splice(i)}}}
 if(T.length>=2&&isN(T[0])){q=pN(T.shift());if(T.length>=2&&normU(T[0])){u=normU(T.shift())}}
 else{const j=T.findIndex((t,k)=>k<T.length-1&&isN(t)&&normU(T[k+1]));
  if(j>=0&&T.length>2){q=pN(T[j]);u=normU(T[j+1]);T.splice(j,2)}
  else if(T.length>=2&&isN(T[T.length-1])){q=pN(T.pop())}
  else if(T.length>=3&&normU(T[T.length-1])&&isN(T[T.length-2])){u=normU(T.pop());q=pN(T.pop())}}
 const n=T.join(' ').trim();
 if(total&&p!=null){const f=UF[u||'dona']||1;p=q?r2(p/(q*f)):p}
 return{n:n?n[0].toUpperCase()+n.slice(1):'',q,u,p}}
const itTot=it=>(+it.p>0?(+it.q||0)*it.p*(UF[it.u]||1):0);

/* ---------- ma’lumot ---------- */
function base(){return{v:1,lists:[],cats:DEFCATS.map(([name,col])=>({id:uid(),name,col})),hist:{},prices:{},tpl:[],arch:[],ui:{cur:'',tab:'list',group:true,sort:'added',q:'',shop:false,hide:false,ptq:'',psort:'n',tq:''}}}
const catBy=(st,n)=>(st.cats.find(c=>c.name==n)||st.cats[st.cats.length-1]).id;
function guess(st,name){const k=key(name),h=st.hist[k];if(h)return{c:st.cats.some(c=>c.id==h.c)?h.c:catBy(st,'Boshqa'),u:h.u,p:h.p};
 const kk=' '+k+' ';let c=null,u='dona';for(const[cn,re]of GUESS)if(re.test(kk)){c=catBy(st,cn);break}
 for(const[re,uu]of UGUESS)if(re.test(kk)){u=uu;break}
 if(!c)c=catBy(st,'Boshqa');if(c==catBy(st,'Sabzavot va meva')&&u=='dona'&&!/banan|limon/.test(k))u='kg';if(c==catBy(st,'Go‘sht')&&u=='dona')u='kg';
 return{c,u,p:0}}
function remember(st,it,date){const k=key(it.n);if(!k)return;const h=st.hist[k]||{n:it.n,cnt:0,fav:false};h.n=it.n;h.c=it.c;h.u=it.u;if(+it.p>0)h.p=+it.p;h.cnt=(h.cnt||0)+1;h.d=date||today();st.hist[k]=h}
function mkItem(st,o){const g=guess(st,o.n);return{id:uid(),n:o.n,q:o.q!=null&&o.q>0?o.q:1,u:o.u||g.u||'dona',c:o.c||g.c,p:o.p!=null?o.p:(g.p||0),note:o.note||'',pr:o.pr||0,ck:false,t:Date.now()}}
function seed(){const st=base(),t=new Date();let sd=5;const R=()=>(sd=(sd*9301+49297)%233280)/233280;
 const L=(name,budget,lines)=>{const l={id:uid(),name,budget,items:[],created:today()};lines.forEach(([n,q,u,p,o],i)=>{const it=mkItem(st,{n,q,u,p});it.t=Date.now()-1e5+i;Object.assign(it,o||{});l.items.push(it)});st.lists.push(l);return l};
 const b=L('Bozor',400000,[['Kartoshka',3,'kg',7000],['Piyoz',2,'kg',5000],['Sabzi',2,'kg',6000],['Pomidor',1,'kg',18000],['Bodring',1,'kg',14000],['Olma',2,'kg',15000],['Ko‘k piyoz',2,'bog‘',3000],['Mol go‘shti',1.5,'kg',110000,{pr:1,note:'Yog‘sizroq qismidan'}],['Anor',1,'kg',20000,{pr:-1}]]);
 L('Supermarket',300000,[['Sut',2,'l',13000,{ck:true}],['Qatiq',1,'l',12000],['Non',4,'dona',4000,{ck:true}],['Tuxum',10,'dona',1600],['Pishloq',300,'g',90000],['Shokolad',1,'dona',15000,{pr:-1}],['Ko‘k choy',1,'qadoq',25000],['Kir yuvish kukuni',1,'qadoq',45000,{pr:1}],['Tish pastasi',1,'dona',22000],['Suv',2,'shisha',4000]]);
 L('Hafta uchun',0,[['Guruch',2,'kg',22000],['Makaron',2,'qadoq',9000],['Kungaboqar yog‘i',1,'l',24000],['Shakar',1,'kg',13000]]);
 st.ui.cur=b.id;
 st.tpl=[{id:uid(),name:'Haftalik asosiy',items:[['Non',7,'dona',4000],['Sut',3,'l',13000],['Tuxum',10,'dona',1600],['Kartoshka',3,'kg',7000],['Piyoz',2,'kg',5000],['Pomidor',1,'kg',18000],['Qatiq',2,'l',12000],['Olma',2,'kg',15000]].map(([n,q,u,p])=>({n,q,u,p,c:guess(st,n).c,note:''}))},
  {id:uid(),name:'Osh uchun',items:[['Guruch',1,'kg',22000],['Mol go‘shti',1,'kg',110000],['Sabzi',1,'kg',6000],['Piyoz',.5,'kg',5000],['Kungaboqar yog‘i',.3,'l',24000],['Sarimsoq',2,'dona',2000],['Zira',1,'qadoq',5000]].map(([n,q,u,p])=>({n,q,u,p,c:guess(st,n).c,note:''}))}];
 /* arxiv va narx tarixi */
 const PB={Kartoshka:6500,Piyoz:4500,Sabzi:5500,Pomidor:16000,Sut:12500,Non:3500,Tuxum:1500,'Mol go‘shti':105000,Olma:14000,Qatiq:11000,Guruch:21000,'Kungaboqar yog‘i':23000};
 for(let w=9;w>=1;w--){const d=ds(addD(t,-w*6-Math.floor(R()*3)));const names=Object.keys(PB).filter(()=>R()>.4);if(!names.length)continue;
  const items=names.map(n=>{const g=guess(st,n);const p=Math.round(PB[n]*(1+(9-w)*.012+(R()-.5)*.08)/100)*100;const q=g.u=='dona'?(n=='Tuxum'?10:4):g.u=='l'?2:2;return{n,q,u:g.u,c:g.c,p}});
  const planned=items.reduce((a,x)=>a+itTot(x),0),total=Math.round(planned*(.97+R()*.08)/1000)*1000;
  st.arch.push({id:uid(),name:R()>.5?'Bozor':'Supermarket',date:d,total,planned,budget:400000,items,left:Math.floor(R()*3),shop:R()>.5?'Chorsu bozori':'Korzinka'});
  items.forEach(x=>{(st.prices[key(x.n)]=st.prices[key(x.n)]||[]).push({d,p:x.p,u:x.u,l:'Bozor'});remember(st,x,d)})}
 st.lists.forEach(l=>l.items.forEach(it=>{const k=key(it.n);if(!st.hist[k])remember(st,it)}));
 ['non','sut','tuxum','kartoshka','piyoz'].forEach(k=>{if(st.hist[k])st.hist[k].fav=true});
 return st}
function fix(st){const b=base();['lists','cats','tpl','arch'].forEach(k=>{if(!Array.isArray(st[k]))st[k]=[]});if(!st.cats.length)st.cats=b.cats;
 ['hist','prices'].forEach(k=>{if(!st[k]||typeof st[k]!='object')st[k]={}});st.ui=Object.assign(b.ui,st.ui||{});
 if(!st.lists.length)st.lists.push({id:uid(),name:'Xaridlar',budget:0,items:[],created:today()});
 st.lists.forEach(l=>{if(!Array.isArray(l.items))l.items=[];l.items.forEach(it=>{it.q=+it.q||1;it.p=+it.p||0;if(!UNITS.includes(it.u))it.u='dona';if(!st.cats.some(c=>c.id==it.c))it.c=st.cats[st.cats.length-1].id})});
 if(!st.lists.some(l=>l.id==st.ui.cur))st.ui.cur=st.lists[0].id;return st}
function load(){const st=S.get(K,null);if(st&&st.v==1)return fix(st);const n=seed();S.set(K,n);return n}
function totals(l){let plan=0,cart=0,rest=0,np=0,nc=0;l.items.forEach(it=>{const v=itTot(it);plan+=v;if(it.ck){cart+=v;nc++}else rest+=v;if(!(+it.p>0))np++});return{plan,cart,rest,np,nc,n:l.items.length}}
function pstats(arr){if(!arr||!arr.length)return null;const ps=arr.map(x=>x.p),last=arr.slice().sort((a,b)=>a.d.localeCompare(b.d)).pop();
 return{min:Math.min(...ps),max:Math.max(...ps),avg:ps.reduce((a,b)=>a+b,0)/ps.length,last:last.p,ld:last.d,n:ps.length}}

/* ---------- ilova ---------- */
let st,el,wake=null;
const save=()=>S.set(K,st);
const snap=()=>JSON.stringify(st);
const restore=s=>{st=fix(JSON.parse(s));save();render()};
const curL=()=>st.lists.find(l=>l.id==st.ui.cur)||st.lists[0];
const catOf=id=>st.cats.find(c=>c.id==id)||{id:'',name:'Boshqa',col:'#6b7280'};
const qtyTxt=it=>num(it.q)+' '+it.u;
const catOpts=sel=>st.cats.map(c=>`<option value="${c.id}"${c.id==sel?' selected':''}>${esc(c.name)}</option>`).join('');
const unitOpts=sel=>UNITS.map(u=>`<option${u==sel?' selected':''}>${u}</option>`).join('');

const CSS=`<style>
#xarid .xd-lists{margin-bottom:12px}
#xarid .xd-lists .chip small{opacity:.7;font-weight:500}
#xarid .xd-add{display:flex;gap:8px}
#xarid .xd-add input{font-size:18px!important;flex:1 1 auto}
#xarid .xd-prev{min-height:22px;font-size:14px;color:var(--mut);margin:6px 2px 0}
#xarid .xd-favs{margin-top:8px}
#xarid .xd-favs .chip{min-height:36px}
#xarid .xd-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:14px 0 8px}
#xarid .xd-stats .stat b{font-size:clamp(18px,2.2vw,24px)}
#xarid .xd-bw{border-radius:10px;padding:8px 12px;font-size:14px;margin-bottom:8px;background:color-mix(in srgb,var(--warn) 15%,transparent)}
#xarid .xd-bw.bad{background:color-mix(in srgb,var(--bad) 14%,transparent);color:var(--bad)}
#xarid .xd-ctl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}
#xarid .xd-ctl input[type=search]{flex:2 1 200px;width:auto}
#xarid .xd-ctl select{flex:1 1 150px;width:auto}
#xarid .xd-gh{display:flex;align-items:center;gap:8px;padding:14px 2px 4px;border-bottom:2px solid var(--line);font-size:14px;font-weight:600}
#xarid .xd-gh span.grow{flex:1}
#xarid .xd-gh .muted{font-weight:500}
#xarid .xd-it{display:grid;grid-template-columns:44px minmax(0,1fr) auto auto;gap:4px 8px;align-items:center;padding:4px 0;border-bottom:1px solid var(--line)}
#xarid .xd-ck{width:44px;height:44px;min-height:44px;padding:0;background:transparent;border:0;display:grid;place-items:center;cursor:pointer}
#xarid .xd-ck i{width:24px;height:24px;border:2px solid var(--mut);border-radius:7px;display:grid;place-items:center}
#xarid .xd-ck:hover{background:var(--soft)}
#xarid .xd-it.ck .xd-ck i{background:var(--ok);border-color:var(--ok)}
#xarid .xd-it.ck .xd-ck i::after{content:'';width:6px;height:12px;border:solid #fff;border-width:0 3px 3px 0;transform:translateY(-2px) rotate(45deg)}
#xarid .xd-nm{cursor:pointer;min-height:44px;display:flex;flex-direction:column;justify-content:center;border-radius:8px;padding:2px 4px}
#xarid .xd-nm:hover{background:var(--soft)}
#xarid .xd-nm b{font-weight:600;overflow-wrap:anywhere}
#xarid .xd-nm small{color:var(--mut);font-size:13px}
#xarid .xd-it.ck .xd-nm b{text-decoration:line-through;color:var(--mut);font-weight:500}
#xarid .xd-pr{font-variant-numeric:tabular-nums;font-weight:600;text-align:right;white-space:nowrap}
#xarid .xd-pr.np{color:var(--mut);font-weight:400;font-size:13px}
#xarid .xd-pri1{color:var(--bad);font-weight:700}
#xarid .xd-qb{display:flex;gap:2px}
#xarid .xd-qb button{width:36px;min-height:36px;padding:0}
#xarid .xd-ia{display:flex;align-items:center}
@media(max-width:600px){#xarid .xd-qb{display:none}}
#xarid .xd-more{margin-top:10px}
#xarid .xd-more>div{display:flex;flex-wrap:wrap;gap:8px;padding-bottom:10px}
#xarid .xd-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-top:16px}
/* do‘konda rejimi */
#xarid.xd-shop .xd-hide,#xarid.xd-shop .xd-stats{display:none!important}
#xarid.xd-shop .xd-it{grid-template-columns:56px minmax(0,1fr) auto;min-height:64px;cursor:pointer}
#xarid.xd-shop .xd-ia{display:none}
#xarid.xd-shop .xd-ck{width:56px;height:56px}
#xarid.xd-shop .xd-ck i{width:30px;height:30px}
#xarid.xd-shop .xd-nm b{font-size:20px}
#xarid.xd-shop .xd-nm small{font-size:15px}
#xarid.xd-shop .xd-pr{font-size:17px;min-height:48px;display:flex;align-items:center;justify-content:flex-end;border-radius:8px;padding:0 6px}
#xarid .xd-sb{display:none}
#xarid.xd-shop .xd-sb{display:flex;position:sticky;bottom:0;z-index:5;background:var(--ink);color:var(--bg);border-radius:14px;padding:10px 12px;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-top:14px;box-shadow:var(--shadow)}
#xarid .xd-sb b{font-size:22px;color:var(--acc);font-variant-numeric:tabular-nums}
#xarid .xd-sb small{color:light-dark(#b8bcc2,#5b6068);display:block;font-size:13px}
#xarid .xd-sb button.ghost{color:var(--bg);border-color:#fff4}
#xarid .xd-shead{display:none}
#xarid.xd-shop .xd-shead{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:8px}
#xarid .xd-tcard{border:1px solid var(--line);border-radius:var(--r);padding:12px 14px}
#xarid .xd-tcard p{margin:4px 0 10px;font-size:14px;color:var(--mut)}
#xarid .xd-arow{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;padding:10px 6px;border-bottom:1px solid var(--line);cursor:pointer;border-radius:6px}
#xarid .xd-arow:hover{background:var(--soft)}
#xarid .xd-arow b.n{font-variant-numeric:tabular-nums;text-align:right}
#xarid .xd-mb{display:flex;align-items:flex-end;gap:8px;height:120px}
#xarid .xd-mb>div{flex:1 1 0;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px;font-size:12px;color:var(--mut)}
#xarid .xd-mb i{display:block;width:70%;max-width:36px;background:var(--acc);border-radius:4px 4px 0 0;min-height:2px}
#xarid tr.xd-cl{cursor:pointer}#xarid tr.xd-cl:hover td{background:var(--soft)}
#xarid .xd-crow{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line)}
#xarid .xd-crow input[type=color]{width:44px;height:44px}
#xarid .xd-crow .row{flex-wrap:nowrap}
#xarid .xd-star{background:transparent;color:var(--mut);min-height:36px;width:36px;padding:0;font-size:18px}
#xarid .xd-star.on{color:var(--acc)}
.xd-m .xd-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}
.xd-m textarea{min-height:200px;font-family:'Geist Mono',ui-monospace,monospace;font-size:14px}
.xd-m .xd-h li{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.xd-m .xd-spark{display:block;width:100%;height:70px;margin:6px 0}
.xd-m .xd-opts{display:flex;flex-wrap:wrap;gap:4px 16px}
</style>`;

const IC_STAR='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="currentColor"/></svg>';

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head xd-hide"><div><h2>Xarid ro‘yxati</h2><p class="sub">Ro‘yxatlar, narxlar, byudjet, shablonlar va do‘kon rejimi.</p></div>
  <div class="row tight"><button type="button" class="sm" id="xd-shopbtn">Do‘konda rejimi</button></div></div>
 <div class="seg xd-hide" id="xd-tabs" role="tablist" style="margin-bottom:14px">${[['list','Ro‘yxat'],['tpl','Shablonlar'],['price','Narxlar'],['arch','Arxiv'],['cat','Kategoriyalar']].map(([k,l])=>`<button type="button" data-tab="${k}">${l}</button>`).join('')}</div>
 <div id="xd-body"></div>`;
 $('xd-tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;st.ui.tab=b.dataset.tab;save();render()};
 $('xd-shopbtn').onclick=()=>setShop(true);
 const body=$('xd-body');
 body.addEventListener('click',onClick);
 body.addEventListener('change',onChange);
 body.addEventListener('submit',e=>{if(e.target.id=='xd-f'){e.preventDefault();quickAdd()}});
 body.addEventListener('input',e=>{const T=e.target;if(T.id=='xd-qi')preview();else if(T.id=='xd-q'||T.id=='xd-pq'||T.id=='xd-tq')searchLater(T)});
 render()}
const searchLater=debounce(T=>{const k={'xd-q':'q','xd-pq':'ptq','xd-tq':'tq'}[T.id];st.ui[k]=T.value;save();if(T.id=='xd-q')rItems();else render()},180);

function setShop(on){st.ui.shop=on;if(on){st.ui.tab='list';st.ui.hide=true}save();render();
 if(on){try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(w=>wake=w).catch(()=>{})}catch(e){}window.scrollTo(0,el.getBoundingClientRect().top+window.scrollY-8)}
 else if(wake){try{wake.release()}catch(e){}wake=null}}

function render(){if(!el)return;const u=st.ui;el.classList.toggle('xd-shop',!!u.shop&&u.tab=='list');
 $$('#xd-tabs button').forEach(b=>{b.classList.toggle('on',b.dataset.tab==u.tab);b.setAttribute('aria-selected',b.dataset.tab==u.tab)});
 const v={list:vList,tpl:vTpl,price:vPrice,arch:vArch,cat:vCat}[u.tab]||vList;$('xd-body').innerHTML=v();
 if(u.tab=='list'){rItems();preview()}}

/* ---------- Ro‘yxat ---------- */
function vList(){const u=st.ui,l=curL();
 const lists=st.lists.map(x=>{const left=x.items.filter(i=>!i.ck).length;return`<button type="button" class="chip${x.id==l.id?' on':''}" data-a="lsel" data-l="${x.id}">${esc(x.name)} <small>${left}</small></button>`}).join('')+`<button type="button" class="chip" data-a="lnew">+ Ro‘yxat</button>`;
 const favs=Object.values(st.hist).filter(h=>h.fav&&!l.items.some(i=>!i.ck&&key(i.n)==key(h.n))).sort((a,b)=>b.cnt-a.cnt).slice(0,14);
 const dl=Object.values(st.hist).sort((a,b)=>b.cnt-a.cnt).slice(0,300).map(h=>`<option value="${esc(h.n)}">`).join('');
 return`<div class="chips xd-lists xd-hide" role="group" aria-label="Ro‘yxatlar">${lists}</div>
 <div class="xd-shead"><div><b style="font-size:22px">${esc(l.name)}</b> <span class="muted small" id="xd-shc"></span></div><div class="row tight"><label class="ck"><input type="checkbox" data-f="hide" ${u.hide?'checked':''}> Olinganlarni yashirish</label><button type="button" class="ghost sm" data-a="shopoff">Chiqish</button></div></div>
 <form id="xd-f" class="xd-hide" autocomplete="off"><div class="xd-add"><input id="xd-qi" list="xd-dl" placeholder="2 kg kartoshka 8000" aria-label="Mahsulot qo‘shish" enterkeyhint="done"><datalist id="xd-dl">${dl}</datalist><button type="submit">Qo‘shish</button></div>
  <div class="xd-prev" id="xd-pv">Yozing: miqdor, birlik, nom va narx — masalan “1,5 kg go‘sht 110000”, “non 4”, “sut 2 l =26000” (= jami narx), “12k” = 12 000.</div>
  ${favs.length?`<div class="chips xd-favs"><span class="muted tiny" style="align-self:center">Sevimlilar:</span>${favs.map(h=>`<button type="button" class="chip" data-a="fadd" data-k="${esc(key(h.n))}">+ ${esc(h.n)}</button>`).join('')}</div>`:''}</form>
 <div id="xd-tot"></div>
 <div class="xd-ctl xd-hide"><input type="search" id="xd-q" placeholder="Ro‘yxatdan qidirish" value="${esc(u.q)}" aria-label="Qidirish">
  <select data-f="sort" aria-label="Saralash">${[['added','Qo‘shilgan tartibda'],['name','Nomi bo‘yicha'],['price','Qimmati avval'],['pri','Muhimlari avval']].map(([k,t])=>`<option value="${k}"${u.sort==k?' selected':''}>${t}</option>`).join('')}</select>
  <label class="ck"><input type="checkbox" data-f="group" ${u.group?'checked':''}> Kategoriya bo‘yicha</label><label class="ck"><input type="checkbox" data-f="hide" ${u.hide?'checked':''}> Olinganlarni yashirish</label></div>
 <div id="xd-items"></div>
 <div class="xd-bar xd-hide"><div class="row tight"><button type="button" data-a="finish">Xaridni yakunlash</button><button type="button" class="ghost sm" data-a="copy">Matn sifatida nusxa</button></div>
  <div class="row tight"><button type="button" class="ghost sm" data-a="ledit">Ro‘yxat va byudjet</button><button type="button" class="ghost sm" data-a="tplpick">Shablondan qo‘shish</button></div></div>
 <details class="xd-more xd-hide"><summary>Boshqa amallar</summary><div>
  <button type="button" class="ghost sm" data-a="clrck">Olinganlarni olib tashlash</button><button type="button" class="ghost sm" data-a="unck">Belgilarni bekor qilish</button>
  <button type="button" class="ghost sm" data-a="totpl">Shablon sifatida saqlash</button><button type="button" class="ghost sm" data-a="ldup">Ro‘yxat nusxasi</button>
  <button type="button" class="ghost sm" data-a="noprice">Narxlarni tarixdan to‘ldirish</button>
  <button type="button" class="danger sm" data-a="lclr">Ro‘yxatni tozalash</button><button type="button" class="danger sm" data-a="ldel">Ro‘yxatni o‘chirish</button></div></details>
 <div class="xd-sb"><div><small>Savatda</small><b id="xd-sbc"></b></div><div><small>Qoldi</small><span id="xd-sbr"></span></div><div class="row tight"><button type="button" data-a="finish">Yakunlash</button><button type="button" class="ghost sm" data-a="shopoff">Chiqish</button></div></div>`}
function preview(){const pv=$('xd-pv'),inp=$('xd-qi');if(!pv||!inp)return;const v=inp.value.trim();if(!v){pv.textContent='Yozing: miqdor, birlik, nom va narx — masalan “1,5 kg go‘sht 110000”, “non 4”, “sut 2 l =26000” (= jami narx), “12k” = 12 000.';return}
 const r=parseQuick(v);if(!r.n){pv.textContent='Mahsulot nomini yozing';return}const g=guess(st,r.n);const it={q:r.q||1,u:r.u||g.u,p:r.p!=null?r.p:g.p};const h=st.hist[key(r.n)];
 pv.innerHTML=`<b>${esc(r.n)}</b> — ${num(it.q)} ${esc(it.u)}${it.p?` × ${num(it.p)}/${pUnit(it.u)} = <b>${som(itTot(it))}</b>`:''} · ${esc(catOf(g.c).name)}${h&&r.p==null&&h.p?' · oxirgi narx':''}`}
function rItems(){const box=$('xd-items');if(!box)return;const u=st.ui,l=curL(),T=totals(l);
 const q=key(u.q);let L=l.items.filter(it=>!q||key(it.n).includes(q)||key(it.note).includes(q)||key(catOf(it.c).name).includes(q));
 const sorter={added:(a,b)=>a.t-b.t,name:(a,b)=>a.n.localeCompare(b.n,'uz'),price:(a,b)=>itTot(b)-itTot(a),pri:(a,b)=>(b.pr||0)-(a.pr||0)||a.t-b.t}[u.sort]||((a,b)=>a.t-b.t);
 const un=L.filter(i=>!i.ck).sort(sorter),ck=L.filter(i=>i.ck).sort((a,b)=>(b.ckT||0)-(a.ckT||0));
 let h='';
 if(!l.items.length)h=`<div class="empty">Ro‘yxat bo‘sh. Yuqoriga yozing yoki <button type="button" class="link" data-a="tplpick">shablondan qo‘shing</button>.</div>`;
 else if(!L.length)h=`<div class="empty">“${esc(u.q)}” bo‘yicha topilmadi.</div>`;
 else{if(u.group){const ord=st.cats.map(c=>c.id);const grp={};un.forEach(i=>(grp[i.c]=grp[i.c]||[]).push(i));
   Object.keys(grp).sort((a,b)=>ord.indexOf(a)-ord.indexOf(b)).forEach(cid=>{const c=catOf(cid),g=grp[cid],s=g.reduce((a,i)=>a+itTot(i),0);
    h+=`<div class="xd-gh"><span class="dotc" style="background:${esc(c.col)}"></span>${esc(c.name)}<span class="grow"></span><span class="muted">${g.length} ta${s?' · '+num(s):''}</span></div>`+g.map(row).join('')})}
  else h+=un.map(row).join('');
  if(!un.length&&l.items.length)h+=`<div class="empty" style="margin-top:10px">Hammasi olindi. <button type="button" class="link" data-a="finish">Xaridni yakunlash</button></div>`;
  if(ck.length&&!u.hide)h+=`<div class="xd-gh"><span class="dotc" style="background:var(--ok)"></span>Savatda<span class="grow"></span><span class="muted">${ck.length} ta · ${num(T.cart)}</span></div>`+ck.map(row).join('');
  else if(ck.length)h+=`<p class="muted small" style="text-align:center">Savatda ${ck.length} ta mahsulot yashirilgan. <button type="button" class="link" data-a="showck">Ko‘rsatish</button></p>`}
 box.innerHTML=h;
 /* jami */
 const B=+l.budget||0;let warn='';
 if(B&&T.cart>B)warn=`<div class="xd-bw bad">Savatdagi summa byudjetdan ${som(T.cart-B)} ga oshdi.</div>`;
 else if(B&&T.plan>B)warn=`<div class="xd-bw">Rejadagi xarid byudjetdan ${som(T.plan-B)} ga ko‘p. “Bo‘lsa olamiz” belgilanganlarni qoldirish mumkin.</div>`;
 else if(B&&T.plan>B*.9)warn=`<div class="xd-bw">Reja byudjetning ${Math.round(T.plan/B*100)}% ini tashkil qiladi.</div>`;
 $('xd-tot').innerHTML=`<div class="xd-stats"><div class="stat"><small>Reja (jami)</small><b>${som(T.plan)}</b></div><div class="stat"><small>Savatda · ${T.nc}/${T.n}</small><b class="ok">${som(T.cart)}</b></div><div class="stat"><small>Qoldi</small><b>${som(T.rest)}</b></div>
  <div class="stat${B?'':' xd-hide'}"><small>Byudjet</small><b class="${B&&T.plan>B?'bad':''}">${B?som(B-T.plan):'—'}</b>${B?`<small>${T.plan<=B?'qoladi':'yetmaydi'} · ${som(B)} dan</small><div class="track" style="margin-top:6px"><i style="width:${Math.min(100,T.plan/B*100)}%;background:${T.plan>B?'var(--bad)':'var(--acc)'}"></i></div>`:`<small><button type="button" class="link" data-a="ledit">belgilash</button></small>`}</div></div>
  ${warn}${T.np?`<p class="muted tiny xd-hide" style="margin:0 0 6px">${T.np} ta mahsulot narxsiz — jami summaga kirmagan.</p>`:''}`;
 if($('xd-sbc')){$('xd-sbc').textContent=som(T.cart);$('xd-sbr').textContent=(T.n-T.nc)+' ta · '+som(T.rest);$('xd-shc').textContent=T.nc+' / '+T.n+' olindi'}}
function row(it){const c=catOf(it.c),t=itTot(it);
 return`<div class="xd-it${it.ck?' ck':''}" data-id="${it.id}"><button type="button" class="xd-ck" data-a="ck" aria-pressed="${it.ck}" aria-label="${esc(it.n)} — ${it.ck?'olindi':'olinmadi'}"><i></i></button>
  <div class="xd-nm" data-a="ed" role="button" tabindex="0"><b>${it.pr==1?'<span class="xd-pri1">! </span>':''}${esc(it.n)}</b><small>${qtyTxt(it)}${+it.p>0?' · '+num(it.p)+'/'+pUnit(it.u):''}${it.pr==-1?' · bo‘lsa olamiz':''}${it.note?' · '+esc(it.note):''}${st.ui.group?'':' · <span style="color:'+esc(c.col)+'">'+esc(c.name)+'</span>'}</small></div>
  <div class="xd-pr${t?'':' np'}" data-a="price" title="Narxni o‘zgartirish">${t?num(t):'narx?'}</div>
  <div class="xd-ia"><span class="xd-qb"><button type="button" class="ghost sm" data-a="qm" aria-label="Kamaytirish">−</button><button type="button" class="ghost sm" data-a="qp" aria-label="Ko‘paytirish">+</button></span><button type="button" class="x" data-a="del" aria-label="O‘chirish">×</button></div></div>`}
function addItems(l,arr,opt){let added=0,merged=0;arr.forEach(o=>{if(!o.n)return;const ex=l.items.find(i=>!i.ck&&key(i.n)==key(o.n)&&(!o.u||i.u==o.u));
  if(ex&&opt&&opt.merge){ex.q=r2(ex.q+(o.q||1));if(o.p)ex.p=o.p;merged++;return}
  if(ex&&opt&&opt.skip){merged++;return}
  const it=mkItem(st,o);l.items.push(it);remember(st,it);added++});return{added,merged}}
function quickAdd(){const inp=$('xd-qi'),v=inp.value.trim();if(!v){inp.focus();return}
 const parts=v.split(/\s*[;\n]\s*/).filter(Boolean);const l=curL(),sn=snap();let n=0,m=0;
 parts.forEach(p=>{const r=parseQuick(p);if(!r.n)return;const res=addItems(l,[{n:r.n,q:r.q,u:r.u,p:r.p}],{merge:true});n+=res.added;m+=res.merged});
 if(!n&&!m){toast('Mahsulot nomini yozing');return}
 save();inp.value='';rItems();preview();refreshChips();inp.focus();
 toast(n&&!m?(n==1?'Qo‘shildi':n+' ta qo‘shildi'):m&&!n?'Ro‘yxatda bor edi — miqdori oshirildi':`${n} ta qo‘shildi, ${m} ta miqdori oshirildi`,{undo:()=>restore(sn)})}
function refreshChips(){const box=el.querySelector('.xd-lists');if(!box)return;box.querySelectorAll('[data-l]').forEach(b=>{const x=st.lists.find(l=>l.id==b.dataset.l);if(x)b.querySelector('small').textContent=x.items.filter(i=>!i.ck).length})}

/* ---------- Shablonlar ---------- */
function vTpl(){const l=curL();const favs=Object.values(st.hist).filter(h=>h.fav).sort((a,b)=>a.n.localeCompare(b.n,'uz'));
 return`<div class="row between" style="margin-bottom:12px"><span class="muted small">Shablonni bir bosishda “${esc(l.name)}” ro‘yxatiga qo‘shing. Bor mahsulotlar takrorlanmaydi.</span><div class="row tight"><button type="button" class="ghost sm" data-a="totpl">Joriy ro‘yxatdan</button><button type="button" class="sm" data-a="tnew">+ Shablon</button></div></div>
 <div class="grid g2">${st.tpl.map(t=>{const s=t.items.reduce((a,i)=>a+itTot(i),0);return`<div class="xd-tcard"><div class="row between"><b>${esc(t.name)}</b><span class="muted small">${t.items.length} ta · ~${som(s)}</span></div><p>${esc(t.items.map(i=>i.n).join(', '))}</p>
  <div class="row tight"><button type="button" class="sm" data-a="tadd" data-t="${t.id}">Ro‘yxatga qo‘shish</button><button type="button" class="ghost sm" data-a="ted" data-t="${t.id}">Tahrirlash</button><button type="button" class="x" data-a="tdel" data-t="${t.id}" aria-label="O‘chirish">×</button></div></div>`}).join('')||'<div class="empty">Shablon yo‘q.</div>'}</div>
 <h3>Sevimli mahsulotlar</h3><p class="muted small" style="margin-top:-4px">Sevimlilar ro‘yxat ostida tez qo‘shish tugmasi bo‘lib chiqadi. Yulduzcha — mahsulotni tahrirlash oynasida yoki Narxlar bo‘limida.</p>
 <div class="chips">${favs.map(h=>`<span class="chip">${esc(h.n)}<button type="button" class="link" data-a="unfav" data-k="${esc(key(h.n))}" aria-label="Sevimlilardan olib tashlash">×</button></span>`).join('')||'<span class="muted">Hozircha yo‘q.</span>'}</div>`}
const tplText=t=>t.items.map(i=>`${num(i.q).replace(/\s/g,'')} ${i.u} ${i.n}${i.p?' '+Math.round(i.p):''}`).join('\n');
async function editTpl(t){const isNew=!t;t=t||{name:'',items:[]};
 const r=await modal(isNew?'Yangi shablon':'Shablonni tahrirlash',`<div class="xd-m stack"><label class="f">Nomi<input id="xd-tn" value="${esc(t.name)}" placeholder="Masalan: Haftalik asosiy"></label>
  <label class="f">Mahsulotlar — har qatorda bittadan (“2 kg kartoshka 8000”)<textarea id="xd-tt" placeholder="7 dona non 4000&#10;3 l sut 13000">${esc(tplText(t))}</textarea></label></div>`,
  [{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>({n:m.querySelector('#xd-tn').value.trim(),t:m.querySelector('#xd-tt').value})}]);
 if(!r)return;if(!r.n){toast('Nomini kiriting');return}
 const items=r.t.split('\n').map(x=>parseQuick(x)).filter(x=>x.n).map(x=>{const g=guess(st,x.n);const old=t.items.find(i=>key(i.n)==key(x.n));return{n:x.n,q:x.q||1,u:x.u||g.u,p:x.p!=null?x.p:g.p,c:old?old.c:g.c,note:old?old.note:''}});
 if(!items.length){toast('Kamida bitta mahsulot yozing');return}const sn=snap();
 if(isNew)st.tpl.push({id:uid(),name:r.n,items});else{t.name=r.n;t.items=items}save();render();toast('Shablon saqlandi',{undo:()=>restore(sn)})}
function addTpl(tid){const t=st.tpl.find(x=>x.id==tid);if(!t)return;const l=curL(),sn=snap();const r=addItems(l,t.items.map(i=>Object.assign({},i)),{skip:true});save();
 st.ui.tab='list';save();render();toast(`“${t.name}”: ${r.added} ta qo‘shildi${r.merged?', '+r.merged+' tasi allaqachon bor':''}`,{undo:()=>restore(sn)})}

/* ---------- Narxlar ---------- */
function vPrice(){const u=st.ui,q=key(u.ptq);
 let rows=Object.entries(st.prices).map(([k,a])=>({k,n:(st.hist[k]||{}).n||a[0]&&cap(k),s:pstats(a),u:(a[a.length-1]||{}).u})).filter(r=>r.s&&(!q||r.k.includes(q)));
 const srt={n:(a,b)=>a.n.localeCompare(b.n,'uz'),last:(a,b)=>b.s.last-a.s.last,cnt:(a,b)=>b.s.n-a.s.n,ch:(a,b)=>(b.s.last/b.s.avg)-(a.s.last/a.s.avg)}[u.psort]||((a,b)=>0);rows.sort(srt);
 return`<p class="muted small" style="margin-top:0">Narxlar yakunlangan xaridlardan (“Xaridni yakunlash”) yig‘iladi. Ro‘yxatga qo‘shganda oxirgi narx avtomatik qo‘yiladi.</p>
 <div class="xd-ctl"><input type="search" id="xd-pq" placeholder="Mahsulotni qidirish" value="${esc(u.ptq)}" aria-label="Qidirish"><select data-f="psort" aria-label="Saralash">${[['n','Nomi bo‘yicha'],['last','Oxirgi narx'],['cnt','Ko‘p olinadigan'],['ch','Qimmatlashgan avval']].map(([k,t])=>`<option value="${k}"${u.psort==k?' selected':''}>${t}</option>`).join('')}</select></div>
 ${rows.length?`<div class="scroll"><table><tr><th></th><th>Mahsulot</th><th class="n">Oxirgi</th><th class="n">Eng arzon</th><th class="n">O‘rtacha</th><th class="n">Eng qimmat</th><th class="n">Marta</th><th class="n">Sana</th></tr>
 ${rows.map(r=>{const h=st.hist[r.k];const d=r.s.avg?Math.round((r.s.last-r.s.avg)/r.s.avg*100):0;return`<tr class="xd-cl" data-pk="${esc(r.k)}"><td><button type="button" class="xd-star${h&&h.fav?' on':''}" data-a="fav" data-k="${esc(r.k)}" aria-label="Sevimli">${IC_STAR}</button></td><td><b>${esc(r.n)}</b> <span class="muted tiny">/${esc(pUnit(r.u||'dona'))}</span></td><td class="n"><b>${num(r.s.last)}</b> ${d?`<span class="tiny ${d>0?'bad':'ok'}">${d>0?'+':'−'}${Math.abs(d)}%</span>`:''}</td><td class="n ok">${num(r.s.min)}</td><td class="n">${num(Math.round(r.s.avg))}</td><td class="n">${num(r.s.max)}</td><td class="n">${r.s.n}</td><td class="n">${fshort(pd(r.s.ld))}</td></tr>`}).join('')}</table></div>`:'<div class="empty">Narx tarixi hali yo‘q.</div>'}`}
async function priceDlg(k){const a=st.prices[k];if(!a)return;const h=st.hist[k]||{n:k};
 const draw=()=>{const A=(st.prices[k]||[]).slice().sort((x,y)=>x.d.localeCompare(y.d)),s=pstats(A);if(!s)return'<p class="muted">Yozuv qolmadi.</p>';
  const mx=s.max,mn=s.min,W=Math.max(1,A.length-1);const pts=A.map((x,i)=>`${A.length==1?50:i/W*100},${mx==mn?50:90-(x.p-mn)/(mx-mn)*80}`).join(' ');
  return`<div class="xd-g"><div class="stat"><small>Oxirgi</small><b>${num(s.last)}</b></div><div class="stat"><small>Eng arzon</small><b>${num(s.min)}</b></div><div class="stat"><small>O‘rtacha</small><b>${num(Math.round(s.avg))}</b></div></div>
   <svg class="xd-spark" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="var(--acc)" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>
   <ul class="list xd-h">${A.slice().reverse().map(x=>`<li><span>${fdate(pd(x.d))}${x.l?' · <span class="muted">'+esc(x.l)+'</span>':''}</span><span><b>${num(x.p)}</b> /${esc(pUnit(x.u||'dona'))} <button type="button" class="x" data-pd="${x.d}" data-pp="${x.p}" aria-label="O‘chirish">×</button></span></li>`).join('')}</ul>`};
 await modal(h.n+' — narx tarixi',`<div class="xd-m" id="xd-phw">${draw()}</div>`,[{label:'Yopish',value:null}],{onOpen(m){m.querySelector('#xd-phw').onclick=e=>{const b=e.target.closest('[data-pd]');if(!b)return;const sn=snap();const arr=st.prices[k];const i=arr.findIndex(x=>x.d==b.dataset.pd&&String(x.p)==b.dataset.pp);if(i<0)return;arr.splice(i,1);if(!arr.length)delete st.prices[k];save();m.querySelector('#xd-phw').innerHTML=draw();render();toast('Narx yozuvi o‘chirildi',{undo:()=>restore(sn)})}}})}

/* ---------- Arxiv ---------- */
function vArch(){const A=st.arch.slice().sort((a,b)=>b.date.localeCompare(a.date));const now=new Date(),ym=now.getFullYear()+'-'+pad(now.getMonth()+1);
 const thisM=A.filter(a=>a.date.startsWith(ym)),d30=ds(addD(now,-29)),last30=A.filter(a=>a.date>=d30);
 const sum=x=>x.reduce((s,a)=>s+(+a.total||0),0);
 const months=[];for(let i=5;i>=0;i--){const d=addM(new Date(now.getFullYear(),now.getMonth(),1),-i),k=d.getFullYear()+'-'+pad(d.getMonth()+1);months.push({k,l:MSH[d.getMonth()],v:sum(A.filter(a=>a.date.startsWith(k)))})}
 const mx=Math.max(1,...months.map(m=>m.v));
 const byC={};A.filter(a=>a.date>=d30).forEach(a=>a.items.forEach(i=>{byC[i.c]=(byC[i.c]||0)+itTot(i)}));const ct=Object.values(byC).reduce((a,b)=>a+b,0);
 return`<div class="xd-stats"><div class="stat"><small>Bu oy</small><b>${som(sum(thisM))}</b><small>${thisM.length} ta xarid</small></div><div class="stat"><small>Oxirgi 30 kun</small><b>${som(sum(last30))}</b></div>
  <div class="stat"><small>O‘rtacha xarid</small><b>${A.length?som(sum(A)/A.length):'—'}</b></div><div class="stat"><small>Jami xaridlar</small><b>${A.length}</b></div></div>
 ${A.length?`<div class="grid g2"><div class="box"><b>Oylar bo‘yicha</b><div class="xd-mb" style="margin-top:10px">${months.map(m=>`<div title="${m.l}: ${som(m.v)}"><span>${m.v?num(Math.round(m.v/1000))+'k':''}</span><i style="height:${m.v/mx*85}%"></i>${m.l}</div>`).join('')}</div></div>
  <div class="box"><b>Kategoriyalar (30 kun, rejadagi narxda)</b><div class="bars" style="margin-top:10px">${Object.entries(byC).sort((a,b)=>b[1]-a[1]).map(([c,v])=>`<div class="bar"><span>${esc(catOf(c).name)}</span><div><i style="width:${ct?v/ct*100:0}%;background:${esc(catOf(c).col)}"></i></div><span class="small">${num(Math.round(v))}</span></div>`).join('')||'<span class="muted small">Ma’lumot yo‘q</span>'}</div></div></div>`:''}
 <h3>Yakunlangan xaridlar</h3>${A.map(a=>{const df=a.planned?a.total-a.planned:0;return`<div class="xd-arow" data-aid="${a.id}" role="button" tabindex="0"><span><b>${esc(a.name)}</b>${a.shop?' · '+esc(a.shop):''}<br><span class="muted small">${fdate(pd(a.date))} · ${a.items.length} ta mahsulot${a.left?' · '+a.left+' tasi olinmadi':''}</span></span><span style="text-align:right"><b class="n">${som(a.total)}</b><br><span class="tiny ${df>0?'bad':df<0?'ok':'muted'}">${a.planned?(df>0?'+':df<0?'−':'')+num(Math.abs(df))+' rejaga nisbatan':''}</span>${a.budget&&a.total>a.budget?'<br><span class="tiny bad">byudjetdan oshgan</span>':''}</span></div>`}).join('')||'<div class="empty">Hali yakunlangan xarid yo‘q. Ro‘yxatda “Xaridni yakunlash” tugmasini bosing.</div>'}`}
async function archDlg(id){const a=st.arch.find(x=>x.id==id);if(!a)return;
 const r=await modal(`${a.name} — ${fdate(pd(a.date))}`,`<div class="xd-m"><p class="muted small" style="margin-top:0">${a.shop?esc(a.shop)+' · ':''}Haqiqiy summa: <b>${som(a.total)}</b> · Reja: ${som(a.planned)}</p>
  <div class="scroll"><table><tr><th>Mahsulot</th><th class="n">Miqdor</th><th class="n">Narx</th><th class="n">Jami</th></tr>${a.items.map(i=>`<tr><td>${esc(i.n)}</td><td class="n">${num(i.q)} ${esc(i.u)}</td><td class="n">${i.p?num(i.p):'—'}</td><td class="n">${itTot(i)?num(itTot(i)):'—'}</td></tr>`).join('')}</table></div></div>`,
  [{label:'O‘chirish',value:'del',cls:'danger'},{label:'Matn nusxa',value:'copy',cls:'ghost'},{label:'Ro‘yxatga qayta qo‘shish',value:'re'}]);
 if(r=='del'){const sn=snap();st.arch=st.arch.filter(x=>x.id!=id);save();render();toast('Arxivdan o‘chirildi (narx tarixi saqlanadi)',{undo:()=>restore(sn)})}
 if(r=='copy')copy([`${a.name} — ${fdate(pd(a.date))}${a.shop?' ('+a.shop+')':''}`,...a.items.map(i=>`[x] ${i.n} — ${num(i.q)} ${i.u}${itTot(i)?' — '+som(itTot(i)):''}`),`Jami: ${som(a.total)}`].join('\n'));
 if(r=='re'){const l=curL(),sn=snap();const res=addItems(l,a.items.map(i=>({n:i.n,q:i.q,u:i.u,c:i.c,p:i.p})),{skip:true});save();st.ui.tab='list';save();render();toast(`“${l.name}”: ${res.added} ta qo‘shildi`,{undo:()=>restore(sn)})}}

/* ---------- Kategoriyalar ---------- */
function vCat(){const cnt={};st.lists.forEach(l=>l.items.forEach(i=>cnt[i.c]=(cnt[i.c]||0)+1));
 return`<p class="muted small" style="margin-top:0">Tartib — ro‘yxatdagi guruhlar tartibi (do‘kondagi yo‘lak tartibiga moslang). O‘chirilgan kategoriya mahsulotlari “${esc(st.cats[st.cats.length-1].name)}”ga o‘tadi.</p>
 ${st.cats.map((c,i)=>`<div class="xd-crow"><input type="color" value="${esc(c.col)}" data-f="ccol" data-c="${c.id}" aria-label="Rang"><input value="${esc(c.name)}" data-f="cname" data-c="${c.id}" aria-label="Kategoriya nomi">
  <div class="row tight"><span class="muted tiny">${cnt[c.id]||0}</span><button type="button" class="ghost sm" data-a="cup" data-c="${c.id}" ${i?'':'disabled'} aria-label="Yuqoriga">↑</button><button type="button" class="ghost sm" data-a="cdn" data-c="${c.id}" ${i<st.cats.length-1?'':'disabled'} aria-label="Pastga">↓</button>${st.cats.length>1?`<button type="button" class="x" data-a="cdel" data-c="${c.id}" aria-label="O‘chirish">×</button>`:''}</div></div>`).join('')}
 <div class="row" style="margin-top:12px"><button type="button" class="sm" data-a="cadd">+ Kategoriya</button></div>`}

/* ---------- hodisalar ---------- */
function onClick(e){const b=e.target.closest('[data-a]');
 if(!b){const r=e.target.closest('[data-aid]');if(r){archDlg(r.dataset.aid);return}const p=e.target.closest('[data-pk]');if(p){priceDlg(p.dataset.pk);return}
  const it=e.target.closest('.xd-it');if(it&&st.ui.shop){toggle(it.dataset.id)}return}
 const a=b.dataset.a,l=curL(),rowEl=b.closest('.xd-it'),it=rowEl?l.items.find(x=>x.id==rowEl.dataset.id):null;
 if(a=='ck'&&it)toggle(it.id);
 else if(a=='ed'&&it){if(st.ui.shop)toggle(it.id);else editItem(it)}
 else if(a=='price'&&it)setPrice(it);
 else if(a=='del'&&it){const sn=snap();l.items=l.items.filter(x=>x.id!=it.id);save();rItems();refreshChips();toast(it.n+' o‘chirildi',{undo:()=>restore(sn)})}
 else if((a=='qm'||a=='qp')&&it){const stp=it.u=='g'||it.u=='ml'?100:it.u=='kg'||it.u=='l'?.5:1;it.q=r2(Math.max(stp,it.q+(a=='qp'?stp:-stp)));save();rItems()}
 else if(a=='lsel'){st.ui.cur=b.dataset.l;st.ui.q='';save();render()}
 else if(a=='lnew')editList(null);
 else if(a=='ledit')editList(l);
 else if(a=='fadd'){const h=st.hist[b.dataset.k];if(h){const sn=snap();addItems(l,[{n:h.n,u:h.u,c:h.c,p:h.p}],{merge:true});save();render();toast(h.n+' qo‘shildi',{undo:()=>restore(sn)})}}
 else if(a=='shopoff')setShop(false);
 else if(a=='showck'){st.ui.hide=false;save();render()}
 else if(a=='finish')finish();
 else if(a=='copy')copyDlg();
 else if(a=='tplpick')tplPick();
 else if(a=='clrck'){const n=l.items.filter(i=>i.ck).length;if(!n){toast('Olingan mahsulot yo‘q');return}const sn=snap();l.items=l.items.filter(i=>!i.ck);save();render();toast(n+' ta olingan mahsulot olib tashlandi',{undo:()=>restore(sn)})}
 else if(a=='unck'){const sn=snap();l.items.forEach(i=>{i.ck=false});save();render();toast('Belgilar bekor qilindi',{undo:()=>restore(sn)})}
 else if(a=='totpl'){if(!l.items.length){toast('Ro‘yxat bo‘sh');return}promptBox('Shablon nomi',l.name).then(n=>{if(n==null)return;n=n.trim()||l.name;st.tpl.push({id:uid(),name:n,items:l.items.map(i=>({n:i.n,q:i.q,u:i.u,p:i.p,c:i.c,note:i.note}))});save();render();toast('“'+n+'” shabloni saqlandi')})}
 else if(a=='ldup'){const sn=snap();const c={id:uid(),name:l.name+' (nusxa)',budget:l.budget,created:today(),items:l.items.map(i=>Object.assign({},i,{id:uid(),ck:false}))};st.lists.push(c);st.ui.cur=c.id;save();render();toast('Nusxa yaratildi',{undo:()=>restore(sn)})}
 else if(a=='noprice'){let n=0;l.items.forEach(i=>{if(!(+i.p>0)){const h=st.hist[key(i.n)];if(h&&h.p){i.p=h.p;n++}}});save();rItems();toast(n?n+' ta narx to‘ldirildi':'Tarixda mos narx topilmadi')}
 else if(a=='lclr'){if(!l.items.length)return;const sn=snap();l.items=[];save();render();toast('“'+l.name+'” tozalandi',{undo:()=>restore(sn)})}
 else if(a=='ldel')delList(l);
 else if(a=='tnew')editTpl(null);
 else if(a=='ted')editTpl(st.tpl.find(t=>t.id==b.dataset.t));
 else if(a=='tdel'){const t=st.tpl.find(x=>x.id==b.dataset.t);if(!t)return;const sn=snap();st.tpl=st.tpl.filter(x=>x.id!=t.id);save();render();toast('“'+t.name+'” o‘chirildi',{undo:()=>restore(sn)})}
 else if(a=='tadd')addTpl(b.dataset.t);
 else if(a=='unfav'||a=='fav'){e.stopPropagation();const h=st.hist[b.dataset.k];if(h){h.fav=a=='fav'?!h.fav:false;save();render()}}
 else if(a=='cadd'){promptBox('Yangi kategoriya','').then(n=>{n=(n||'').trim();if(!n)return;st.cats.splice(st.cats.length-1,0,{id:uid(),name:n,col:PAL[st.cats.length%PAL.length]});save();render()})}
 else if(a=='cup'||a=='cdn'){const i=st.cats.findIndex(c=>c.id==b.dataset.c),j=i+(a=='cup'?-1:1);if(i<0||j<0||j>=st.cats.length)return;[st.cats[i],st.cats[j]]=[st.cats[j],st.cats[i]];save();render()}
 else if(a=='cdel'){const c=st.cats.find(x=>x.id==b.dataset.c);if(!c||st.cats.length<2)return;const sn=snap();st.cats=st.cats.filter(x=>x.id!=c.id);const to=st.cats.find(x=>x.name=='Boshqa')||st.cats[st.cats.length-1];
  st.lists.forEach(l2=>l2.items.forEach(i=>{if(i.c==c.id)i.c=to.id}));st.tpl.forEach(t=>t.items.forEach(i=>{if(i.c==c.id)i.c=to.id}));Object.values(st.hist).forEach(h=>{if(h.c==c.id)h.c=to.id});
  save();render();toast('“'+c.name+'” o‘chirildi',{undo:()=>restore(sn)})}}
function onChange(e){const T=e.target,f=T.dataset.f;if(!f)return;const u=st.ui;
 if(f=='sort'){u.sort=T.value;save();rItems()}
 else if(f=='group'){u.group=T.checked;save();rItems()}
 else if(f=='hide'){u.hide=T.checked;save();$$('#xd-body [data-f=hide]').forEach(x=>x.checked=T.checked);rItems()}
 else if(f=='psort'){u.psort=T.value;save();render()}
 else if(f=='ccol'){const c=st.cats.find(x=>x.id==T.dataset.c);if(c){c.col=T.value;save()}}
 else if(f=='cname'){const c=st.cats.find(x=>x.id==T.dataset.c),n=T.value.trim();if(!c)return;if(!n){T.value=c.name;return}c.name=n;save();toast('Saqlandi')}}
document.addEventListener('keydown',e=>{if(!el||el.hidden)return;const t=e.target;if((e.key=='Enter'||e.key==' ')&&t.closest&&el.contains(t)){if(t.classList.contains('xd-nm')||t.classList.contains('xd-arow')){e.preventDefault();t.click()}}});

function toggle(id){const l=curL(),it=l.items.find(x=>x.id==id);if(!it)return;it.ck=!it.ck;it.ckT=it.ck?Date.now():0;save();rItems();refreshChips();
 if(it.ck&&st.ui.shop&&l.items.every(i=>i.ck))toast('Hammasi olindi!',{undo:null})}
async function setPrice(it){const v=await promptBox(`${it.n}: narx (1 ${pUnit(it.u)} uchun)`,it.p?String(it.p):'','masalan 8000');if(v==null)return;const p=pnum(v.replace(/k$/i,'000'));if(v.trim()===''){it.p=0}else if(isNaN(p)||p<0){toast('Narx noto‘g‘ri');return}else it.p=p;
 const sn=snap();save();rItems();if(it.p)toast(`${it.n}: ${som(itTot(it))}`,{undo:()=>restore(sn)})}
async function editItem(it){const l=curL();const h=st.hist[key(it.n)];const ps=pstats(st.prices[key(it.n)]);
 const body=`<div class="xd-m stack"><label class="f">Nomi<input id="xd-en" value="${esc(it.n)}" list="xd-dl" autocomplete="off"></label>
  <div class="xd-g"><label class="f">Miqdor<input id="xd-eq" inputmode="decimal" value="${it.q}"></label><label class="f">Birlik<select id="xd-eu">${unitOpts(it.u)}</select></label>
   <label class="f"><span id="xd-epl">Narx (1 ${pUnit(it.u)})</span><input id="xd-ep" inputmode="decimal" value="${it.p||''}" placeholder="0"></label><label class="f">Jami, so‘m<input id="xd-et" inputmode="decimal" value="${itTot(it)?r2(itTot(it)):''}" placeholder="0"></label></div>
  ${ps?`<p class="muted tiny" style="margin:0">Narx tarixi: oxirgi ${num(ps.last)}, eng arzon ${num(ps.min)}, o‘rtacha ${num(Math.round(ps.avg))} (${ps.n} marta)</p>`:''}
  <div class="xd-g"><label class="f">Kategoriya<select id="xd-ec">${catOpts(it.c)}</select></label><label class="f">Muhimlik<select id="xd-epr">${[1,0,-1].map(p=>`<option value="${p}"${(it.pr||0)==p?' selected':''}>${PRI[p]}</option>`).join('')}</select></label>
   <label class="f">Ro‘yxat<select id="xd-el">${st.lists.map(x=>`<option value="${x.id}"${x.id==l.id?' selected':''}>${esc(x.name)}</option>`).join('')}</select></label></div>
  <label class="f">Izoh<input id="xd-eno" value="${esc(it.note||'')}" placeholder="masalan: yangi uzilgan, 2,5% yog‘li"></label>
  <div class="row"><label class="ck"><input type="checkbox" id="xd-eck" ${it.ck?'checked':''}> Olindi</label><label class="ck"><input type="checkbox" id="xd-efav" ${h&&h.fav?'checked':''}> Sevimli</label></div></div>`;
 const r=await modal('Mahsulot',body,[{label:'O‘chirish',value:'del',cls:'danger'},{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>{const g=s=>m.querySelector(s);return{n:g('#xd-en').value.trim(),q:pnum(g('#xd-eq').value),u:g('#xd-eu').value,p:g('#xd-ep').value.trim()?pnum(g('#xd-ep').value):0,c:g('#xd-ec').value,pr:+g('#xd-epr').value,l:g('#xd-el').value,note:g('#xd-eno').value.trim(),ck:g('#xd-eck').checked,fav:g('#xd-efav').checked}}}],
  {enter:true,onOpen(m){const g=s=>m.querySelector(s);const ft=()=>{const p=pnum(g('#xd-ep').value),q=pnum(g('#xd-eq').value);g('#xd-et').value=p>0&&q>0?r2(q*p*(UF[g('#xd-eu').value]||1)):''};
   g('#xd-ep').addEventListener('input',ft);g('#xd-eq').addEventListener('input',ft);g('#xd-eu').addEventListener('change',()=>{g('#xd-epl').textContent='Narx (1 '+pUnit(g('#xd-eu').value)+')';ft()});
   g('#xd-et').addEventListener('input',()=>{const t=pnum(g('#xd-et').value),q=pnum(g('#xd-eq').value);if(t>0&&q>0)g('#xd-ep').value=r2(t/(q*(UF[g('#xd-eu').value]||1)))})}});
 if(!r)return;const sn=snap();
 if(r=='del'){l.items=l.items.filter(x=>x.id!=it.id);save();rItems();refreshChips();toast(it.n+' o‘chirildi',{undo:()=>restore(sn)});return}
 if(!r.n){toast('Nomini kiriting');return}if(!(r.q>0)){toast('Miqdor 0 dan katta bo‘lsin');return}if(isNaN(r.p)||r.p<0){toast('Narx noto‘g‘ri');return}
 Object.assign(it,{n:r.n,q:r.q,u:r.u,p:r.p,c:r.c,pr:r.pr,note:r.note});if(it.ck!=r.ck){it.ck=r.ck;it.ckT=r.ck?Date.now():0}
 remember(st,it);st.hist[key(it.n)].cnt--;st.hist[key(it.n)].fav=r.fav;
 if(r.l!=l.id){const to=st.lists.find(x=>x.id==r.l);if(to){l.items=l.items.filter(x=>x.id!=it.id);to.items.push(it)}}
 save();render();toast(r.l!=l.id?'Boshqa ro‘yxatga ko‘chirildi':'Saqlandi',{undo:()=>restore(sn)})}
async function editList(l){const isNew=!l;l=l||{name:'',budget:0};
 const r=await modal(isNew?'Yangi ro‘yxat':'Ro‘yxat',`<div class="xd-m stack"><label class="f">Nomi<input id="xd-ln" value="${esc(l.name)}" placeholder="Masalan: Bozor, To‘y uchun"></label>
  <label class="f">Byudjet, so‘m (ixtiyoriy)<input id="xd-lb" inputmode="numeric" value="${l.budget||''}" placeholder="0 — cheklovsiz"></label>${isNew&&st.tpl.length?`<label class="f">Shablondan boshlash<select id="xd-lt"><option value="">— bo‘sh —</option>${st.tpl.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select></label>`:''}</div>`,
  [{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>({n:m.querySelector('#xd-ln').value.trim(),b:m.querySelector('#xd-lb').value.trim()?pnum(m.querySelector('#xd-lb').value):0,t:m.querySelector('#xd-lt')?m.querySelector('#xd-lt').value:''})}],{enter:true});
 if(!r)return;if(!r.n){toast('Nomini kiriting');return}if(isNaN(r.b)||r.b<0){toast('Byudjet noto‘g‘ri');return}
 if(isNew){const x={id:uid(),name:r.n,budget:Math.round(r.b),items:[],created:today()};st.lists.push(x);st.ui.cur=x.id;if(r.t){const t=st.tpl.find(y=>y.id==r.t);if(t)addItems(x,t.items.map(i=>Object.assign({},i)),{skip:true})}}
 else{l.name=r.n;l.budget=Math.round(r.b)}save();render();toast(isNew?'Ro‘yxat yaratildi':'Saqlandi')}
async function delList(l){if(st.lists.length<2){toast('Oxirgi ro‘yxatni o‘chirib bo‘lmaydi — tozalang');return}
 if(l.items.length&&!await confirmBox(`“${l.name}” (${l.items.length} ta mahsulot) o‘chirilsinmi?`,'O‘chirish',true))return;
 const sn=snap();st.lists=st.lists.filter(x=>x.id!=l.id);st.ui.cur=st.lists[0].id;save();render();toast('“'+l.name+'” o‘chirildi',{undo:()=>restore(sn)})}
async function finish(){const l=curL(),T=totals(l),ck=l.items.filter(i=>i.ck);
 if(!ck.length){toast('Avval olingan mahsulotlarni belgilang');return}
 const left=l.items.length-ck.length;
 const r=await modal('Xaridni yakunlash',`<div class="xd-m stack"><p style="margin:0">${ck.length} ta mahsulot olindi${left?`, ${left} tasi olinmadi`:''}. Savatdagi hisob: <b>${som(T.cart)}</b>.</p>
  <div class="xd-g"><label class="f">Haqiqiy to‘langan summa<input id="xd-ft" inputmode="decimal" value="${Math.round(T.cart)||''}"></label><label class="f">Sana<input type="date" id="xd-fd" value="${today()}"></label></div>
  <label class="f">Do‘kon / bozor (ixtiyoriy)<input id="xd-fs" placeholder="masalan: Chorsu bozori"></label>
  ${left?`<div class="xd-opts"><label class="ck"><input type="radio" name="xd-fl" value="keep" checked> Olinmaganlar ro‘yxatda qolsin</label><label class="ck"><input type="radio" name="xd-fl" value="drop"> Ularni ham olib tashlash</label></div>`:''}
  <p class="muted tiny" style="margin:0">Narxlar narx tarixiga yoziladi, ro‘yxat esa arxivga tushadi.</p></div>`,
  [{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Yakunlash',value:m=>({t:pnum(m.querySelector('#xd-ft').value),d:m.querySelector('#xd-fd').value||today(),s:m.querySelector('#xd-fs').value.trim(),drop:(m.querySelector('input[name=xd-fl]:checked')||{}).value=='drop'})}]);
 if(!r)return;const total=isNaN(r.t)||r.t<0?T.cart:r.t;const sn=snap();
 st.arch.push({id:uid(),lid:l.id,name:l.name,date:r.d,total:Math.round(total),planned:Math.round(T.cart),budget:l.budget||0,items:ck.map(i=>({n:i.n,q:i.q,u:i.u,c:i.c,p:i.p})),left,shop:r.s});
 ck.forEach(i=>{if(+i.p>0)(st.prices[key(i.n)]=st.prices[key(i.n)]||[]).push({d:r.d,p:+i.p,u:i.u,l:r.s||l.name});remember(st,i,r.d)});
 l.items=r.drop?[]:l.items.filter(i=>!i.ck);if(st.ui.shop)setShop(false);save();render();
 toast(`Xarid yakunlandi: ${som(total)}`,{undo:()=>restore(sn)})}
function listText(l,o){const lines=[`${l.name} — ${fdate(new Date())}`,''];const items=l.items.filter(i=>o.all||!i.ck);
 const fmt=i=>`${i.ck?'[x]':'[ ]'} ${i.n} — ${num(i.q)} ${i.u}${o.price&&itTot(i)?' ('+som(itTot(i))+')':''}${i.note?' — '+i.note:''}`;
 if(o.group){st.cats.forEach(c=>{const g=items.filter(i=>i.c==c.id);if(g.length){lines.push(c.name+':');g.forEach(i=>lines.push(fmt(i)));lines.push('')}})}else{items.forEach(i=>lines.push(fmt(i)));lines.push('')}
 if(o.price){const s=items.reduce((a,i)=>a+itTot(i),0);lines.push(`Jami: ${som(s)}`);if(l.budget)lines.push(`Byudjet: ${som(l.budget)}`)}
 return lines.join('\n').trim()}
async function copyDlg(){const l=curL();const o={all:false,price:true,group:true};
 await modal('Ro‘yxatni ulashish',`<div class="xd-m stack"><div class="xd-opts"><label class="ck"><input type="checkbox" id="xd-co1"> Olinganlarni ham</label><label class="ck"><input type="checkbox" id="xd-co2" checked> Narxlar bilan</label><label class="ck"><input type="checkbox" id="xd-co3" checked> Kategoriyalar bo‘yicha</label></div>
  <textarea id="xd-ctx" readonly aria-label="Matn"></textarea><button type="button" id="xd-cbtn">Nusxa olish</button></div>`,[{label:'Yopish',value:null,cls:'ghost'}],
  {onOpen(m){const g=s=>m.querySelector(s);const up=()=>{o.all=g('#xd-co1').checked;o.price=g('#xd-co2').checked;o.group=g('#xd-co3').checked;g('#xd-ctx').value=listText(l,o)};up();
   m.querySelector('.xd-opts').addEventListener('change',up);g('#xd-cbtn').onclick=e=>copy(g('#xd-ctx').value,e.target)}})}

async function tplPick(){if(!st.tpl.length){toast('Shablon yo‘q — Shablonlar bo‘limida yarating');return}
 let pick=null;await modal('Shablondan qo‘shish',`<div class="xd-m"><ul class="list">${st.tpl.map(t=>`<li><button type="button" class="ghost" style="width:100%;text-align:left;white-space:normal;justify-content:flex-start" data-tp="${t.id}"><b>${esc(t.name)}</b>&nbsp;<span class="muted small">· ${t.items.length} ta</span></button></li>`).join('')}</ul></div>`,[{label:'Bekor qilish',value:null,cls:'ghost'}],
  {onOpen(m){m.querySelector('.xd-m').onclick=e=>{const b=e.target.closest('[data-tp]');if(b){pick=b.dataset.tp;m.querySelector('.row.end button').click()}}}});
 if(pick)addTpl(pick)}

FI.app('xarid',{
 init(sec){init(sec)},
 onShow(){if(!el)return;st=load();render()},
 onHide(){if(st&&st.ui.shop&&wake){try{wake.release()}catch(e){}wake=null}},
 summary(){const s=load();const l=s.lists.find(x=>x.id==s.ui.cur)||s.lists[0];const left=l.items.filter(i=>!i.ck).length;const T=totals(l);
  return{value:left+' ta',label:`“${l.name}” · ${som(T.rest)} qoldi`+(l.budget&&T.plan>l.budget?' · byudjetdan oshgan':'')}},
 _t:{parseQuick,itTot,totals,pstats,seed,fix,guess:n=>{const s=seed(),g=guess(s,n);return{cat:(s.cats.find(c=>c.id==g.c)||{}).name,u:g.u}}}
});
})();
