/* ====== Uy buyumlari va kafolatlar ====== */
(function(){'use strict';
const {S,$,esc,ds,pd,addD,addM,dayDiff,num,som,pnum,uid,fdate,fshort,OYLAR,PAL,cap,toast,modal,confirmBox,copy}=FI;
const K='buyumlar';
const ROOMS=['Mehmonxona','Yotoqxona','Oshxona','Bolalar xonasi','Hammom','Dahliz','Balkon','Ishxona','Garaj','Ombor','Hovli'];
/* toifa: kalit, nomi, odatiy xizmat muddati (yil), rang */
const CATS=[['maishiy','Maishiy texnika',10,'#1d6fb8'],['elektronika','Elektronika (TV, audio)',7,'#8e44ad'],['komp','Kompyuter va telefon',4,'#4f46e5'],['mebel','Mebel',12,'#b7791f'],['oshxona','Oshxona jihozlari',6,'#c62828'],['asbob','Asbob-uskunalar',10,'#6b7280'],['kiyim','Kiyim va poyabzal',3,'#d63384'],['sport','Sport anjomlari',6,'#1f8a4c'],['zargar','Zargarlik buyumlari',30,'#f0b429'],['kitob','Kitoblar',20,'#0f8a8a'],['bola','Bolalar buyumlari',4,'#ff4f00'],['avto','Avto anjomlari',6,'#2b9348'],['boshqa','Boshqa',5,'#868e96']];
const catOf=k=>CATS.find(c=>c[0]==k)||CATS[CATS.length-1];
const COND=[['yangi','Yangi','ok'],['alo','A’lo','ok'],['yaxshi','Yaxshi','ok'],['orta','O‘rtacha','warn'],['yomon','Yomon','bad'],['buzuq','Buzuq / ta’mirda','bad']];
const condOf=k=>COND.find(c=>c[0]==k)||COND[2];
const STORES=['Do‘kon','Bozor','Onlayn do‘kon','Rasmiy diler','Sovg‘a','Qo‘ldan (ishlatilgan)'];

/* ---------- sof funksiyalar ---------- */
const T0=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
const isD=s=>/^\d{4}-\d\d-\d\d$/.test(s||'');
/* kafolat tugash sanasi: xarid + N oy (oy oxiri to‘g‘rilanadi) */
function wEnd(it){if(!(+it.wm>0)||!isD(it.buy))return null;return addM(pd(it.buy),+it.wm)}
/* kafolat holati: none | ok | soon | exp */
function wStatus(it,T,soon){T=T||T0();soon=soon==null?60:soon;const end=wEnd(it);if(!end)return{k:'none',end:null,left:null};const left=dayDiff(T,end);return{k:left<0?'exp':left<=soon?'soon':'ok',end,left}}
const WST={none:['Kafolatsiz',''],ok:['Kafolatda','ok'],soon:['Kafolat tugayapti','warn'],exp:['Kafolat tugagan','bad']};
/* yoshi */
function age(it,T){T=T||T0();if(!isD(it.buy))return null;const b=pd(it.buy);let m=(T.getFullYear()-b.getFullYear())*12+T.getMonth()-b.getMonth();if(T.getDate()<b.getDate())m--;m=Math.max(0,m);return{m,y:Math.floor(m/12),rm:m%12,days:Math.max(0,dayDiff(b,T)),yrs:Math.max(0,dayDiff(b,T))/365.25}}
const ageT=a=>!a?'—':a.m<1?a.days+' kun':a.y?a.y+' yil'+(a.rm?' '+a.rm+' oy':''):a.m+' oy';
const lifeOf=it=>+it.life>0?+it.life:catOf(it.cat)[2];
/* xizmat muddati: ulush, qolgan yil, holat */
function lifeInfo(it,T){const a=age(it,T);const L=lifeOf(it);if(!a)return{life:L,pct:0,left:L,k:'ok'};const pct=a.yrs/L;return{life:L,pct,left:L-a.yrs,k:pct>=1?'over':pct>=.75?'old':'ok'}}
/* taxminiy qoldiq qiymat: chiziqli eskirish, 10 % dan past tushmaydi */
function estValue(it,T){const v=(+it.price||0)*Math.max(1,+it.qty||1);if(it.cat=='zargar')return v;const li=lifeInfo(it,T);return v*Math.max(.1,1-li.pct)}
const value=it=>(+it.price||0)*Math.max(1,+it.qty||1);
function totalsBy(items,key,T){const o={};items.forEach(it=>{const k=(key=='cat'?it.cat:it.room)||'Ko‘rsatilmagan';const x=o[k]=o[k]||{k,n:0,v:0,e:0};x.n+=Math.max(1,+it.qty||1);x.v+=value(it);x.e+=estValue(it,T)});return Object.values(o).sort((a,b)=>b.v-a.v)}
function totals(items,T){let v=0,e=0,n=0,svc=0,w=0;items.forEach(it=>{v+=value(it);e+=estValue(it,T);n+=Math.max(1,+it.qty||1);svc+=svcTotal(it);const s=wStatus(it,T).k;if(s=='ok'||s=='soon')w++});return{v,e,n,svc,w,items:items.length}}
const svcTotal=it=>(it.svc||[]).reduce((a,x)=>a+(+x.cost||0),0);
/* qarzga berilgan holati */
function lentState(it,T){if(!it.lent||!it.lent.to)return null;T=T||T0();const since=isD(it.lent.d)?dayDiff(pd(it.lent.d),T):0;if(!isD(it.lent.ret))return{k:'ok',since,left:null};const left=dayDiff(T,pd(it.lent.ret));return{k:left<0?'over':left<=3?'soon':'ok',since,left}}
/* qidiruv va filtrlar */
function filterItems(items,u,T){const q=(u.q||'').trim().toLowerCase();return items.filter(it=>{
 if(u.room&&it.room!=u.room)return false;if(u.cat&&it.cat!=u.cat)return false;if(u.cond&&it.cond!=u.cond)return false;
 if(u.wst&&wStatus(it,T,+u.soon||60).k!=u.wst)return false;if(u.lentOnly&&!it.lent)return false;
 if(q&&!(it.name+' '+(it.brand||'')+' '+(it.model||'')+' '+(it.serial||'')+' '+(it.store||'')+' '+(it.note||'')+' '+(it.receipt||'')+' '+(it.room||'')+' '+catOf(it.cat)[1]).toLowerCase().includes(q))return false;return true})}
function sortItems(L,by,T){const we=it=>{const e=wEnd(it);return e&&e>=T?+e:9e15};const c={name:(a,b)=>a.name.localeCompare(b.name,'uz'),price:(a,b)=>value(b)-value(a),buy:(a,b)=>(b.buy||'').localeCompare(a.buy||''),old:(a,b)=>(a.buy||'9').localeCompare(b.buy||'9'),warranty:(a,b)=>we(a)-we(b),room:(a,b)=>(a.room||'').localeCompare(b.room||'','uz')||a.name.localeCompare(b.name,'uz')}[by]||((a,b)=>a.name.localeCompare(b.name,'uz'));return L.slice().sort(c)}
/* sug‘urta / inventar ro‘yxati matni */
function inventoryText(items,T,o){o=o||{};const g={};items.forEach(it=>{const k=o.group=='cat'?catOf(it.cat)[1]:(it.room||'Ko‘rsatilmagan');(g[k]=g[k]||[]).push(it)});let i=0,sum=0,est=0;
 const lines=['UY BUYUMLARI RO‘YXATI','Tuzilgan sana: '+fdate(T),''];
 Object.keys(g).sort((a,b)=>a.localeCompare(b,'uz')).forEach(k=>{lines.push(k.toUpperCase()+':');g[k].forEach(it=>{i++;sum+=value(it);est+=estValue(it,T);const ws=wStatus(it,T);
  lines.push(i+'. '+it.name+((+it.qty||1)>1?' × '+it.qty:'')+(it.brand||it.model?' — '+[it.brand,it.model].filter(Boolean).join(' '):'')+(o.serial!==false&&it.serial?', seriya raqami: '+it.serial:'')+(isD(it.buy)?', sotib olingan: '+fdate(pd(it.buy)):'')+(o.price!==false&&+it.price>0?', narxi: '+som(value(it)):'')+(o.store&&it.store?', '+it.store:'')+', holati: '+condOf(it.cond)[1].toLowerCase()+(ws.end?', kafolat: '+fdate(ws.end)+' gacha'+(ws.k=='exp'?' (tugagan)':''):'')+(o.receipt&&it.receipt?', chek: '+it.receipt:''))});lines.push('')});
 lines.push('Jami: '+i+' ta yozuv'+(o.price!==false?', xarid qiymati '+som(sum)+', taxminiy hozirgi qiymati '+som(est):''));return lines.join('\n')}
function tsv(items,T){const h=['Nomi','Soni','Xona','Toifa','Brend','Model','Seriya raqami','Sotib olingan','Narxi','Do‘kon','Kafolat (oy)','Kafolat tugashi','Holati','Taxminiy qiymati','Izoh'];
 const cl=s=>String(s==null?'':s).replace(/[\t\n\r]+/g,' ');return[h.join('\t')].concat(items.map(it=>{const e=wEnd(it);return[it.name,Math.max(1,+it.qty||1),it.room,catOf(it.cat)[1],it.brand,it.model,it.serial,it.buy,Math.round(value(it)),it.store,+it.wm||0,e?ds(e):'',condOf(it.cond)[1],Math.round(estValue(it,T)),it.note].map(cl).join('\t')})).join('\n')}
function lendText(it,T){const L=it.lent;if(!L)return'';const ls=lentState(it,T);return'Assalomu alaykum, '+L.to+'! '+(isD(L.d)?fdate(pd(L.d))+' kuni':'Avval')+' olgan “'+it.name+'”ni '+(ls&&ls.left!=null?(ls.left<0?'qaytarish muddati '+fdate(pd(L.ret))+' edi':fdate(pd(L.ret))+' gacha qaytarishingizni'):'imkon bo‘lganda qaytarishingizni')+(ls&&ls.left!=null&&ls.left<0?'. Iltimos, imkon bo‘lganda qaytarib bering':' eslatib qo‘yaman')+'. Rahmat!'}

/* ---------- ma’lumot ---------- */
function base(){return{v:1,items:[],ui:{tab:'royxat',q:'',room:'',cat:'',cond:'',wst:'',lentOnly:false,sort:'name',iid:'',soon:60,view:'card',grp:'room',oSerial:true,oPrice:true,oStore:false,oReceipt:false}}}
function seed(){const s=base(),T=T0();const mo=(m,d)=>ds(addD(addM(T,m),d||0));
 const A=o=>{const x=Object.assign({id:uid(),qty:1,cond:'yaxshi',wm:0,life:0,serial:'',brand:'',model:'',store:'Do‘kon',receipt:'',note:'',lent:null,lentLog:[],svc:[],added:ds(T)},o);s.items.push(x);return x};
 A({name:'Muzlatgich',room:'Oshxona',cat:'maishiy',brand:'Sovuq',model:'NF-350',serial:'SV350-22-0187',buy:mo(-26,-4),price:6900000,wm:36,store:'Rasmiy diler',receipt:'Chek va kafolat taloni — “Hujjatlar” papkasida',cond:'alo'});
 A({name:'Kir yuvish mashinasi',room:'Hammom',cat:'maishiy',brand:'Toza',model:'WM-7',serial:'TZ7-1123-554',buy:mo(-23,-20),price:4200000,wm:24,store:'Onlayn do‘kon',receipt:'Elektron chek pochtada',cond:'yaxshi',svc:[{id:uid(),d:mo(-6),what:'Suv nasosi almashtirildi',cost:0,who:'Rasmiy servis markazi',wcase:true}]});
 A({name:'Televizor 55 dyuym',room:'Mehmonxona',cat:'elektronika',brand:'Ekran',model:'55UQ',serial:'EK55-77821',buy:mo(-13,-5),price:5600000,wm:12,store:'Do‘kon',cond:'alo'});
 const nb=A({name:'Noutbuk',room:'Ishxona',cat:'komp',brand:'Tezkor',model:'Pro 14',serial:'TZP14-8890X',buy:mo(-5),price:9800000,wm:12,store:'Rasmiy diler',receipt:'Chek rasmi telefonda',cond:'alo'});nb.lent={to:'Akmal (ukam)',d:mo(0,-12),ret:mo(0,-2),note:'Imtihonga tayyorlanish uchun'};
 A({name:'Smartfon',room:'Yotoqxona',cat:'komp',brand:'Mobi',model:'X12',serial:'IMEI 356789104455667',buy:mo(-8),price:3900000,wm:12,store:'Onlayn do‘kon',cond:'yaxshi'});
 A({name:'Konditsioner',room:'Yotoqxona',cat:'maishiy',brand:'Shamol',model:'AC-12',serial:'SH12-55410',buy:mo(-40),price:4800000,wm:36,store:'Rasmiy diler',cond:'yaxshi',svc:[{id:uid(),d:mo(-17),what:'Freon to‘ldirildi, filtr tozalandi',cost:350000,who:'Usta Rustam',wcase:false},{id:uid(),d:mo(-5),what:'Mavsumiy tozalash',cost:150000,who:'Usta Rustam',wcase:false}]});
 A({name:'Changyutgich',room:'Dahliz',cat:'maishiy',brand:'Toza',model:'VC-2000',buy:mo(-14),price:1450000,wm:24,cond:'yaxshi'});
 A({name:'Divan',room:'Mehmonxona',cat:'mebel',brand:'Qulay',buy:mo(-60),price:7500000,store:'Bozor',cond:'orta',note:'Burchak divan, yig‘ma'});
 const dr=A({name:'Perforator',room:'Garaj',cat:'asbob',brand:'Kuch',model:'PR-26',serial:'KC26-0091',buy:mo(-30),price:1100000,wm:12,cond:'yaxshi'});dr.lent={to:'Qo‘shni Bahodir',d:mo(0,-2),ret:mo(0,5),note:'Javon o‘rnatish uchun'};dr.lentLog=[{to:'Qayin akam',d:mo(-9,0),ret:mo(-9,7),back:mo(-9,6)}];
 A({name:'Mikroto‘lqinli pech',room:'Oshxona',cat:'oshxona',brand:'Issiq',model:'MW-20',buy:mo(-100),price:900000,cond:'orta',life:7});
 A({name:'Velosiped',room:'Balkon',cat:'sport',brand:'Yo‘l',model:'26 dyuym',buy:mo(-20),price:2300000,cond:'yaxshi'});
 A({name:'Oltin uzuk',room:'Yotoqxona',cat:'zargar',buy:mo(-48),price:5200000,store:'Zargarlik do‘koni',receipt:'Sertifikat seyfda',cond:'alo',note:'585-proba, 3,2 g'});
 A({name:'Gaz plita',room:'Oshxona',cat:'oshxona',brand:'Olov',model:'GP-4',serial:'OL4-2231',buy:mo(-12,25),price:3100000,wm:12,cond:'yaxshi'});
 A({name:'Oshxona stullari',room:'Oshxona',cat:'mebel',qty:6,buy:mo(-36),price:450000,cond:'yaxshi'});
 return s}
function fix(s){const b=base();if(!s||typeof s!='object')return b;if(!Array.isArray(s.items))s.items=[];
 s.items=s.items.filter(x=>x&&typeof x=='object').map(x=>{x.id=x.id||uid();x.name=String(x.name||'Buyum');x.price=+x.price>=0?+x.price:0;x.qty=Math.max(1,Math.round(+x.qty||1));x.wm=Math.max(0,Math.round(+x.wm||0));x.life=Math.max(0,+x.life||0);
  if(!CATS.some(c=>c[0]==x.cat))x.cat='boshqa';if(!COND.some(c=>c[0]==x.cond))x.cond='yaxshi';if(!Array.isArray(x.svc))x.svc=[];if(!Array.isArray(x.lentLog))x.lentLog=[];if(x.lent&&!x.lent.to)x.lent=null;return x});
 s.ui=Object.assign(b.ui,s.ui||{});return s}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=seed();S.set(K,n);return n}

/* ---------- ilova ---------- */
let st,el,keyOn=false;
const save=()=>S.set(K,st);
const snap=()=>JSON.stringify(st);
const restore=s=>{st=fix(JSON.parse(s));save();render()};
const undoT=(m,sn)=>toast(m,{undo:()=>restore(sn)});
const item=id=>st.items.find(x=>x.id==id);
const TABS=[['royxat','Buyumlar'],['kafolat','Kafolatlar'],['qarz','Qarzga berilgan'],['tamir','Ta’mir tarixi'],['hisobot','Qiymat va hisobot'],['sugurta','Sug‘urta ro‘yxati']];

const CSS=`<style>
#buyumlar .bu-tabs{margin-bottom:14px;overflow-x:auto;max-width:100%;flex-wrap:nowrap}#buyumlar .bu-tabs button{flex:none}
#buyumlar .bu-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px;margin-bottom:14px}
#buyumlar .bu-st .stat b{font-size:clamp(17px,2vw,22px)}
#buyumlar .bu-ctl{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}#buyumlar .bu-ctl input[type=search]{flex:2 1 200px;width:auto}#buyumlar .bu-ctl select{flex:1 1 130px;width:auto}
#buyumlar .bu-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:10px}
#buyumlar .bu-card{border:1px solid var(--line);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:6px;background:var(--card);text-align:left;color:var(--ink);font-weight:400;white-space:normal;cursor:pointer;min-height:0;position:relative;overflow:hidden}
#buyumlar .bu-card:before{content:'';position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--c)}
#buyumlar .bu-card:hover{background:var(--soft)}
#buyumlar .bu-ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;flex:none;color:var(--c);background:color-mix(in srgb,var(--c) 15%,transparent)}
#buyumlar .bu-ic.lg{width:56px;height:56px;border-radius:16px}
#buyumlar .bu-b{display:inline-block;border-radius:20px;padding:1px 9px;font-size:12.5px;font-weight:600;background:var(--soft);color:var(--mut);white-space:nowrap}
#buyumlar .bu-b.bad{background:color-mix(in srgb,var(--bad) 14%,transparent);color:var(--bad)}#buyumlar .bu-b.warn{background:color-mix(in srgb,var(--warn) 18%,transparent);color:var(--warn)}#buyumlar .bu-b.ok{background:color-mix(in srgb,var(--ok) 15%,transparent);color:var(--ok)}
#buyumlar .bu-r{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:6px 12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
#buyumlar .bu-r small{display:block;color:var(--mut);font-size:13px}
#buyumlar .bu-ta{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}
#buyumlar .bu-info{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:8px;margin-bottom:12px}
#buyumlar .bu-info div{background:var(--soft);border-radius:10px;padding:8px 10px;font-size:14px;overflow-wrap:anywhere}#buyumlar .bu-info small{display:block;color:var(--mut);font-size:12px}
#buyumlar .bu-prog{height:10px;border-radius:5px;background:var(--soft2);overflow:hidden;margin:6px 0}#buyumlar .bu-prog i{display:block;height:100%;background:var(--k,var(--acc));border-radius:5px}
html:not(.nomotion) #buyumlar .bu-prog i{transition:width .3s}
#buyumlar .bu-tl{border-left:3px solid var(--line);margin-left:8px;padding-left:14px}
#buyumlar .bu-tl>div{position:relative;padding:6px 0;font-size:14px}
#buyumlar .bu-tl>div:before{content:'';position:absolute;left:-21px;top:12px;width:11px;height:11px;border-radius:50%;background:var(--acc);border:2px solid var(--card)}
#buyumlar .bu-tl small{color:var(--mut)}
#buyumlar .bu-out{white-space:pre-wrap;background:var(--soft);border-radius:12px;padding:12px;font-size:14px;overflow-wrap:anywhere;max-height:460px;overflow:auto;font-family:inherit;margin:0}
#buyumlar .bu-sec{margin:16px 0 4px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#buyumlar .bar{grid-template-columns:minmax(0,150px) minmax(0,1fr) auto}#buyumlar .bar>span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#buyumlar table td,#buyumlar table th{white-space:nowrap}#buyumlar table td.w{white-space:normal;min-width:140px}
#buyumlar tr[data-a]{cursor:pointer}#buyumlar tr[data-a]:hover td{background:var(--soft)}
.bu-fm{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px}.bu-fm .bu-w{grid-column:1/-1}
@media(max-width:520px){#buyumlar .bu-r{grid-template-columns:auto minmax(0,1fr)}#buyumlar .bu-r .bu-ta{grid-column:1/-1;justify-content:flex-start}#buyumlar .bar{grid-template-columns:minmax(0,96px) minmax(0,1fr) auto}}
@media print{body.bu-printing *{visibility:hidden!important}body.bu-printing #bu-print,body.bu-printing #bu-print *{visibility:visible!important}body.bu-printing #bu-print{position:absolute;left:0;top:0;width:100%;max-height:none;overflow:visible;background:#fff;color:#000}}
</style>`;
const CICO={maishiy:'M6 3h12v18H6z M6 9h12 M9 6h.01 M9 13v3',elektronika:'M3 5h18v12H3z M8 21h8 M12 17v4',komp:'M4 5h16v11H4z M2 19h20',mebel:'M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3 M3 11h18v5H3z M5 16v3 M19 16v3',oshxona:'M5 11h14v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z M3 11h18 M9 7c0-2 2-2 2-4 M13 7c0-2 2-2 2-4',asbob:'M14 6l4 4 M3 21l9-9 M12 12l3-3 4 4-3 3z',kiyim:'M8 3l4 3 4-3 5 4-3 3v11H6V10L3 7z',sport:'M5 18a3 3 0 1 0 0-.01 M19 18a3 3 0 1 0 0-.01 M5 18l4-8h6l4 8 M9 10l3 8',zargar:'M12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12z M9 9l3-5 3 5',kitob:'M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z M20 4h-5a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h5z',bola:'M12 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M6 21v-6a6 6 0 0 1 12 0v6',avto:'M5 16h14 M3 16v-4l2-5h14l2 5v4 M7 16v2 M17 16v2',boshqa:'M4 7l8-4 8 4v10l-8 4-8-4z M4 7l8 4 8-4 M12 11v10'};
const ico=(it,lg)=>`<span class="bu-ic${lg?' lg':''}" style="--c:${catOf(it.cat)[3]}" aria-hidden="true"><svg viewBox="0 0 24 24" width="${lg?28:22}" height="${lg?28:22}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${CICO[it.cat]||CICO.boshqa}"/></svg></span>`;
const wBadge=(it,T)=>{const w=wStatus(it,T,+st.ui.soon||60);if(w.k=='none')return'';return`<span class="bu-b ${WST[w.k][1]}">${w.k=='exp'?'Kafolat tugagan':w.k=='soon'?(w.left==0?'Kafolat bugun tugaydi':'Kafolat: '+w.left+' kun qoldi'):'Kafolat '+fshort(w.end)+' gacha'}</span>`};
const lBadge=(it,T)=>{const l=lentState(it,T);if(!l)return'';return`<span class="bu-b ${l.k=='over'?'bad':l.k=='soon'?'warn':''}">${esc(it.lent.to)}da${l.k=='over'?' · '+(-l.left)+' kun kechikdi':''}</span>`};

function fld(f,v){const id='bu-f-'+f.k;const val=v==null?'':v;let inp;
 if(f.t=='select')inp=`<select id="${id}" name="${f.k}">${f.o.map(([a,b])=>`<option value="${esc(a)}"${String(a)==String(val)?' selected':''}>${esc(b)}</option>`).join('')}</select>`;
 else if(f.t=='area')inp=`<textarea id="${id}" name="${f.k}" placeholder="${esc(f.ph||'')}" style="min-height:60px">${esc(val)}</textarea>`;
 else if(f.t=='check')return`<label class="ck${f.w?' bu-w':''}"><input type="checkbox" id="${id}" name="${f.k}"${val?' checked':''}>${esc(f.l)}</label>`;
 else inp=`<input id="${id}" name="${f.k}" type="${f.t=='num'?'text':f.t||'text'}"${f.t=='num'?' inputmode="decimal"':''}${f.list?` list="${f.list}"`:''} value="${esc(val)}" placeholder="${esc(f.ph||'')}" autocomplete="off">`;
 return`<label class="f${f.w?' bu-w':''}" for="${id}">${esc(f.l)}${f.hint?`<span class="hint">${esc(f.hint)}</span>`:''}${inp}</label>`}
function form(title,fields,v,opt){v=v||{};opt=opt||{};const body=`<div class="bu-fm">${fields.map(f=>f.html!=null?f.html:fld(f,v[f.k])).join('')}</div>`;
 const bt=(opt.del?[{label:'O‘chirish',value:'__del',cls:'danger'}]:[]).concat([{label:'Bekor qilish',value:null,cls:'ghost'},{label:opt.ok||'Saqlash',value:m=>{const o={};fields.forEach(f=>{if(!f.k)return;const x=m.querySelector('[name="'+f.k+'"]');if(!x)return;o[f.k]=f.t=='check'?!!x.checked:String(x.value||'').trim()});return o}}]);
 return modal(title,body,bt,{enter:true})}

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Uy buyumlari va kafolatlar</h2><p class="sub">Nima qayerda, qachon va qanchaga olingan, kafolati qachon tugaydi, kimga qarzga berilgan — hammasi bir joyda.</p></div><div class="row tight"><button type="button" data-a="add" title="Yangi buyum (N)">+ Buyum</button></div></div>
 <div class="seg bu-tabs" id="bu-tabs" role="tablist" aria-label="Bo‘limlar"></div><div id="bu-body" role="tabpanel"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);
 el.addEventListener('keydown',e=>{const b=e.target;if(b&&b.dataset&&b.dataset.a=='open'&&(e.key=='Enter'||e.key==' ')&&b.tagName!='BUTTON'){e.preventDefault();b.click();return}
  if(!b||!b.closest||!b.closest('[role=tablist]'))return;if(e.key!='ArrowRight'&&e.key!='ArrowLeft')return;e.preventDefault();const i=TABS.findIndex(t=>t[0]==st.ui.tab);const n=TABS[(i+(e.key=='ArrowRight'?1:-1)+TABS.length)%TABS.length][0];setTab(n);const f=el.querySelector('[data-tab="'+n+'"]');if(f&&f.focus)f.focus()});
 render()}
function setTab(t){st.ui.tab=t;st.ui.iid='';save();render()}
function render(){if(!el)return;const T=T0(),soon=+st.ui.soon||60;const nW=st.items.filter(it=>wStatus(it,T,soon).k=='soon').length,nL=st.items.filter(it=>it.lent).length,nO=st.items.filter(it=>{const l=lentState(it,T);return l&&l.k=='over'}).length;
 $('bu-tabs').innerHTML=TABS.map(([k,l])=>`<button type="button" role="tab" data-tab="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}" tabindex="${st.ui.tab==k?0:-1}">${l}${k=='kafolat'&&nW?` <span class="bu-b warn">${nW}</span>`:''}${k=='qarz'&&nL?` <span class="bu-b ${nO?'bad':''}">${nL}</span>`:''}</button>`).join('');
 const it=st.ui.iid&&item(st.ui.iid);
 $('bu-body').innerHTML=it?vItem(it):({royxat:vList,kafolat:vWarr,qarz:vLent,tamir:vSvc,hisobot:vReport,sugurta:vIns}[st.ui.tab]||vList)()}

/* ---------- Ro‘yxat ---------- */
function vList(){const u=st.ui,T=T0();const L=sortItems(filterItems(st.items,u,T),u.sort,T);const t=totals(L,T);const rooms=[...new Set(ROOMS.concat(st.items.map(i=>i.room).filter(Boolean)))];const any=u.q||u.room||u.cat||u.cond||u.wst||u.lentOnly;
 return`<div class="bu-st"><div class="stat hi"><small>Buyumlar</small><b>${t.n}</b><small>${t.items} ta yozuv</small></div><div class="stat"><small>Xarid qiymati</small><b>${som(t.v)}</b></div><div class="stat"><small>Taxminiy hozirgi qiymati</small><b>${som(t.e)}</b></div><div class="stat"><small>Kafolatda</small><b>${t.w}</b></div></div>
 <div class="bu-ctl"><input type="search" data-f="q" value="${esc(u.q)}" placeholder="Nomi, brend, model, seriya raqami…" aria-label="Qidirish">
  <select data-f="room" aria-label="Xona"><option value="">Barcha xonalar</option>${rooms.map(r=>`<option${u.room==r?' selected':''}>${esc(r)}</option>`).join('')}</select>
  <select data-f="cat" aria-label="Toifa"><option value="">Barcha toifalar</option>${CATS.map(c=>`<option value="${c[0]}"${u.cat==c[0]?' selected':''}>${esc(c[1])}</option>`).join('')}</select></div>
 <div class="bu-ctl"><select data-f="wst" aria-label="Kafolat holati"><option value="">Kafolat: hammasi</option>${Object.entries(WST).map(([k,v])=>`<option value="${k}"${u.wst==k?' selected':''}>${v[0]}</option>`).join('')}</select>
  <select data-f="cond" aria-label="Holati"><option value="">Holati: hammasi</option>${COND.map(c=>`<option value="${c[0]}"${u.cond==c[0]?' selected':''}>${esc(c[1])}</option>`).join('')}</select>
  <select data-f="sort" aria-label="Saralash">${[['name','Nomi'],['room','Xona'],['price','Qimmatroq'],['buy','Yangi xaridlar'],['old','Eski xaridlar'],['warranty','Kafolati tez tugaydigan']].map(([k,l])=>`<option value="${k}"${u.sort==k?' selected':''}>${l}</option>`).join('')}</select>
  <label class="ck" style="min-height:40px"><input type="checkbox" data-f="lentOnly"${u.lentOnly?' checked':''}>Faqat qarzdagilar</label></div>
 <div class="row between" style="margin-bottom:10px"><span class="muted small">${L.length} ta topildi${any?` · <button type="button" class="link" data-a="clr">filtrlarni tozalash</button>`:''}</span><div class="seg" role="group" aria-label="Ko‘rinish"><button type="button" data-a="view" data-v="card" class="${u.view!='table'?'on':''}" aria-pressed="${u.view!='table'}">Kartalar</button><button type="button" data-a="view" data-v="table" class="${u.view=='table'?'on':''}" aria-pressed="${u.view=='table'}">Jadval</button></div></div>
 ${!L.length?`<div class="empty">${st.items.length?'Hech narsa topilmadi.':'Hali buyum qo‘shilmagan.'} <button type="button" class="link" data-a="add">Buyum qo‘shish</button></div>`:u.view=='table'?
 `<div class="scroll"><table><tr><th>Nomi</th><th>Xona</th><th>Brend / model</th><th>Sotib olingan</th><th class="n">Narxi</th><th>Kafolat</th><th>Holati</th></tr>${L.map(it=>{const w=wStatus(it,T,+u.soon||60);return`<tr data-a="open" data-id="${it.id}" tabindex="0"><td class="w"><b>${esc(it.name)}</b>${it.qty>1?' × '+it.qty:''}${it.lent?' <span class="bu-b warn">qarzda</span>':''}</td><td>${esc(it.room||'—')}</td><td>${esc([it.brand,it.model].filter(Boolean).join(' ')||'—')}</td><td>${isD(it.buy)?fshort(pd(it.buy))+' '+it.buy.slice(0,4):'—'}</td><td class="n">${+it.price>0?som(value(it)):'—'}</td><td class="${WST[w.k][1]}">${w.end?fshort(w.end)+' '+w.end.getFullYear():'—'}</td><td>${esc(condOf(it.cond)[1])}</td></tr>`}).join('')}</table></div>`:
 `<div class="bu-grid">${L.map(it=>{const a=age(it,T);return`<div class="bu-card" style="--c:${catOf(it.cat)[3]}" data-a="open" data-id="${it.id}" role="button" tabindex="0" aria-label="${esc(it.name)} — batafsil">
  <div class="row" style="flex-wrap:nowrap">${ico(it)}<div style="min-width:0"><b>${esc(it.name)}</b>${it.qty>1?' <span class="muted small">× '+it.qty+'</span>':''}<br><span class="muted tiny">${esc(it.room||'—')} · ${esc([it.brand,it.model].filter(Boolean).join(' ')||catOf(it.cat)[1])}</span></div></div>
  <div class="row between"><b>${+it.price>0?som(value(it)):'—'}</b><span class="muted tiny">${a?ageT(a)+' oldin':''}</span></div>
  <div class="row tight">${wBadge(it,T)}${lBadge(it,T)}<span class="bu-b ${condOf(it.cond)[2]=='bad'?'bad':''}">${esc(condOf(it.cond)[1])}</span>${it.svc.length?`<span class="bu-b">ta’mir: ${it.svc.length}</span>`:''}</div></div>`}).join('')}</div>`}`}

/* ---------- Bitta buyum ---------- */
function vItem(it){const T=T0();const w=wStatus(it,T,+st.ui.soon||60);const a=age(it,T);const li=lifeInfo(it,T);const ls=lentState(it,T);const svc=it.svc.slice().sort((x,y)=>(y.d||'').localeCompare(x.d||''));
 const wPct=w.end?Math.min(100,Math.max(0,dayDiff(pd(it.buy),T)/Math.max(1,dayDiff(pd(it.buy),w.end))*100)):0;
 return`<div class="row" style="margin-bottom:12px"><button type="button" class="ghost sm" data-a="back">← Orqaga</button><span class="grow"></span><button type="button" class="ghost sm" data-a="edit" data-id="${it.id}">Tahrirlash</button><button type="button" class="ghost sm" data-a="dup" data-id="${it.id}">Nusxa yaratish</button><button type="button" class="danger sm" data-a="del" data-id="${it.id}">O‘chirish</button></div>
 <div class="row" style="flex-wrap:nowrap;margin-bottom:12px">${ico(it,1)}<div style="min-width:0"><h3 style="margin:0">${esc(it.name)}${it.qty>1?' × '+it.qty:''}</h3><span class="muted small">${esc(catOf(it.cat)[1])} · ${esc(it.room||'xona ko‘rsatilmagan')}</span></div></div>
 <div class="bu-info"><div><small>Brend / model</small>${esc([it.brand,it.model].filter(Boolean).join(' ')||'—')}</div><div><small>Seriya raqami</small><span class="mono">${esc(it.serial||'—')}</span></div><div><small>Sotib olingan</small>${isD(it.buy)?fdate(pd(it.buy)):'—'}</div><div><small>Narxi</small>${+it.price>0?som(it.price)+(it.qty>1?' × '+it.qty+' = '+som(value(it)):''):'—'}</div><div><small>Qayerdan</small>${esc(it.store||'—')}</div><div><small>Holati</small><span class="${condOf(it.cond)[2]}">${esc(condOf(it.cond)[1])}</span></div><div><small>Yoshi</small>${ageT(a)}</div><div><small>Taxminiy hozirgi qiymati</small>${som(estValue(it,T))}</div></div>
 ${it.receipt?`<p class="small"><b>Chek / hujjat:</b> ${esc(it.receipt)}</p>`:''}${it.note?`<p class="small">${esc(it.note)}</p>`:''}
 <div class="grid g2"><div class="box"><h3 style="margin:0 0 4px">Kafolat</h3>${w.end?`<p class="small" style="margin:0">${+it.wm} oy · <b class="${WST[w.k][1]}">${w.k=='exp'?fdate(w.end)+' da tugagan ('+(-w.left)+' kun oldin)':fdate(w.end)+' gacha ('+(w.left==0?'bugun tugaydi':w.left+' kun qoldi')+')'}</b></p><div class="bu-prog" style="--k:var(--${w.k=='exp'?'bad':w.k=='soon'?'warn':'ok'})"><i style="width:${wPct.toFixed(1)}%"></i></div>${w.k=='soon'?'<p class="muted small" style="margin:0">Kamchilik bo‘lsa, kafolat tugashidan oldin servisga murojaat qiling.</p>':''}`:'<p class="muted small" style="margin:0">Kafolat kiritilmagan.</p>'}</div>
 <div class="box"><h3 style="margin:0 0 4px">Xizmat muddati</h3><p class="small" style="margin:0">Odatda ${num(li.life,1)} yil · ${li.k=='over'?'<b class="bad">muddati o‘tgan</b> — almashtirishni rejalashtiring':li.left>0?'taxminan '+num(li.left,1)+' yil qoldi':''}</p><div class="bu-prog" style="--k:var(--${li.k=='over'?'bad':li.k=='old'?'warn':'ok'})"><i style="width:${Math.min(100,li.pct*100).toFixed(1)}%"></i></div><p class="muted small" style="margin:0">Taxminiy, toifa bo‘yicha o‘rtacha qiymat.</p></div></div>
 <div class="bu-sec"><h3 style="margin:0">Qarzga berish</h3><span class="grow"></span>${it.lent?`<button type="button" class="sm" data-a="back1" data-id="${it.id}">Qaytarildi</button><button type="button" class="ghost sm" data-a="lend" data-id="${it.id}">O‘zgartirish</button><button type="button" class="ghost sm" data-a="ltext" data-id="${it.id}">Eslatma matni</button>`:`<button type="button" class="ghost sm" data-a="lend" data-id="${it.id}">Qarzga berish</button>`}</div>
 ${it.lent?`<p class="small" style="margin:4px 0"><b>${esc(it.lent.to)}</b> — ${isD(it.lent.d)?fdate(pd(it.lent.d))+' dan beri':''}${ls&&ls.left!=null?' · qaytarish: '+fdate(pd(it.lent.ret))+' <b class="'+(ls.k=='over'?'bad':ls.k=='soon'?'warn':'')+'">('+(ls.left<0?(-ls.left)+' kun kechikdi':ls.left==0?'bugun':ls.left+' kun qoldi')+')</b>':''}${it.lent.note?' · '+esc(it.lent.note):''}</p>`:'<p class="muted small" style="margin:4px 0">Hozir uyda.</p>'}
 ${it.lentLog.length?`<details><summary class="small">Oldin kimlarga berilgan (${it.lentLog.length})</summary><ul class="list small">${it.lentLog.slice().reverse().map(l=>`<li><span class="grow">${esc(l.to)}</span><span class="muted">${isD(l.d)?fshort(pd(l.d)):''} → ${isD(l.back)?fshort(pd(l.back))+' '+l.back.slice(0,4):'—'}</span></li>`).join('')}</ul></details>`:''}
 <div class="bu-sec"><h3 style="margin:0">Ta’mir va xizmat</h3><span class="muted small">${svc.length?'jami '+som(svcTotal(it)):''}</span><span class="grow"></span><button type="button" class="ghost sm" data-a="sadd" data-id="${it.id}">+ Yozuv</button></div>
 ${svc.length?`<div class="bu-tl">${svc.map(x=>`<div><b>${esc(x.what||'Ta’mir')}</b> <span class="muted small">${isD(x.d)?fdate(pd(x.d)):''}</span><br><small>${+x.cost>0?som(x.cost):'bepul'}${x.wcase?' · kafolat bo‘yicha':''}${x.who?' · '+esc(x.who):''}</small> <button type="button" class="link small" data-a="sedit" data-id="${it.id}" data-s="${x.id}">tahrirlash</button></div>`).join('')}</div>`:'<p class="muted small">Ta’mir yozuvlari yo‘q.</p>'}
 ${+it.price>0&&svcTotal(it)>0?`<p class="muted small">Ta’mir xarajati narxining ${num(svcTotal(it)/value(it)*100,1)} foizini tashkil qiladi.${svcTotal(it)/value(it)>.5?' Yangisini olish arzonroq bo‘lishi mumkin.':''}</p>`:''}`}

/* ---------- Kafolatlar ---------- */
function vWarr(){const T=T0(),soon=+st.ui.soon||60;const W=st.items.map(it=>({it,w:wStatus(it,T,soon)}));
 const g=k=>W.filter(x=>x.w.k==k).sort((a,b)=>k=='exp'?b.w.left-a.w.left:(a.w.left==null?0:a.w.left)-(b.w.left==null?0:b.w.left));const so=g('soon'),ok=g('ok'),ex=g('exp').filter(x=>x.w.left>=-365),no=g('none');
 const row=x=>`<div class="bu-r">${ico(x.it)}<div><b>${esc(x.it.name)}</b> <span class="muted small">${esc(x.it.room||'')}</span><small>${x.w.end?(x.w.k=='exp'?'Tugagan: '+fdate(x.w.end)+' · '+(-x.w.left)+' kun oldin':'Tugaydi: '+fdate(x.w.end)+' · '+(x.w.left==0?'bugun':x.w.left+' kun qoldi')):'Kafolat kiritilmagan'}${x.it.receipt?' · '+esc(x.it.receipt):''}</small></div><div class="bu-ta"><button type="button" class="ghost sm" data-a="open" data-id="${x.it.id}">Ochish</button></div></div>`;
 return`<div class="row between" style="margin-bottom:10px"><span class="muted small">Ogohlantirish muddati:</span><div class="seg" role="group" aria-label="Ogohlantirish muddati">${[30,60,90,180].map(d=>`<button type="button" data-a="soon" data-v="${d}" class="${soon==d?'on':''}" aria-pressed="${soon==d}">${d} kun</button>`).join('')}</div></div>
 <div class="bu-st"><div class="stat${so.length?' hi':''}"><small>Tugayotganlar</small><b>${so.length}</b><small>${soon} kun ichida</small></div><div class="stat"><small>Amalda</small><b>${ok.length+so.length}</b></div><div class="stat"><small>Yil ichida tugagan</small><b>${ex.length}</b></div><div class="stat"><small>Kafolatsiz</small><b>${no.length}</b></div></div>
 <h3>Kafolati tugayotganlar</h3>${so.length?so.map(row).join('')+'<p class="muted small">Maslahat: kafolat tugashidan oldin buyumni tekshirib ko‘ring — shovqin, qizish, oqish kabi kamchiliklarni bepul tuzattirish mumkin.</p>':'<div class="empty">Yaqin '+soon+' kunda kafolati tugaydigan buyum yo‘q.</div>'}
 ${ok.length?`<h3>Amaldagi kafolatlar</h3>${ok.map(row).join('')}`:''}
 ${ex.length?`<h3>So‘nggi bir yilda tugaganlar</h3>${ex.map(row).join('')}`:''}
 ${no.length?`<details style="margin-top:14px"><summary>Kafolat kiritilmagan buyumlar (${no.length})</summary>${no.map(row).join('')}</details>`:''}`}

/* ---------- Qarzga berilganlar ---------- */
function vLent(){const T=T0();const L=st.items.filter(it=>it.lent).map(it=>({it,l:lentState(it,T)})).sort((a,b)=>(a.l.left==null?999:a.l.left)-(b.l.left==null?999:b.l.left));
 const hist=[];st.items.forEach(it=>it.lentLog.forEach(l=>hist.push({it,l})));hist.sort((a,b)=>(b.l.back||'').localeCompare(a.l.back||''));
 const who={};L.forEach(x=>{who[x.it.lent.to]=(who[x.it.lent.to]||0)+1});
 return`<div class="bu-st"><div class="stat${L.some(x=>x.l.k=='over')?' hi':''}"><small>Hozir qarzda</small><b>${L.length}</b><small>${L.filter(x=>x.l.k=='over').length} tasi kechikkan</small></div><div class="stat"><small>Qiymati</small><b>${som(L.reduce((a,x)=>a+value(x.it),0))}</b></div><div class="stat"><small>Kimlarda</small><b>${Object.keys(who).length}</b><small>kishi</small></div></div>
 ${L.length?L.map(x=>`<div class="bu-r">${ico(x.it)}<div><b>${esc(x.it.name)}</b> → <b>${esc(x.it.lent.to)}</b><small>${isD(x.it.lent.d)?'Berilgan: '+fdate(pd(x.it.lent.d))+' ('+x.l.since+' kun)':''}${x.l.left!=null?' · Qaytarish: '+fdate(pd(x.it.lent.ret))+' · <span class="'+(x.l.k=='over'?'bad':x.l.k=='soon'?'warn':'')+'">'+(x.l.left<0?(-x.l.left)+' kun kechikdi':x.l.left==0?'bugun':x.l.left+' kun qoldi')+'</span>':' · muddat belgilanmagan'}${x.it.lent.note?' · '+esc(x.it.lent.note):''}</small></div>
  <div class="bu-ta"><button type="button" class="sm" data-a="back1" data-id="${x.it.id}">Qaytarildi</button><button type="button" class="ghost sm" data-a="ltext" data-id="${x.it.id}">Eslatma</button><button type="button" class="ghost sm" data-a="open" data-id="${x.it.id}">Ochish</button></div></div>`).join(''):'<div class="empty">Hozir hech narsa qarzga berilmagan. Buyumni ochib, “Qarzga berish” tugmasini bosing.</div>'}
 ${hist.length?`<h3>Qaytarilganlar tarixi</h3><ul class="list small">${hist.slice(0,30).map(x=>`<li><span class="grow"><b>${esc(x.it.name)}</b> — ${esc(x.l.to)}</span><span class="muted">${isD(x.l.d)?fshort(pd(x.l.d)):''} → ${isD(x.l.back)?fshort(pd(x.l.back))+' '+x.l.back.slice(0,4):'—'}${isD(x.l.ret)&&isD(x.l.back)&&x.l.back>x.l.ret?' · <span class="warn">kechikib</span>':''}</span></li>`).join('')}</ul>`:''}`}

/* ---------- Ta’mir tarixi ---------- */
function vSvc(){const T=T0();const L=[];st.items.forEach(it=>it.svc.forEach(x=>L.push({it,x})));L.sort((a,b)=>(b.x.d||'').localeCompare(a.x.d||''));
 let tot=0,yr=0,wc=0;const y0=String(T.getFullYear());L.forEach(e=>{tot+=+e.x.cost||0;if((e.x.d||'').startsWith(y0))yr+=+e.x.cost||0;if(e.x.wcase)wc++});
 const byIt={};L.forEach(e=>{byIt[e.it.id]=byIt[e.it.id]||{it:e.it,v:0,n:0};byIt[e.it.id].v+=+e.x.cost||0;byIt[e.it.id].n++});const top=Object.values(byIt).sort((a,b)=>b.v-a.v);const mx=Math.max(1,...top.map(x=>x.v));
 const who={};L.forEach(e=>{if(e.x.who)who[e.x.who]=(who[e.x.who]||0)+1});
 return`<div class="bu-st"><div class="stat hi"><small>Jami ta’mir xarajati</small><b>${som(tot)}</b><small>${L.length} ta yozuv</small></div><div class="stat"><small>Shu yil</small><b>${som(yr)}</b></div><div class="stat"><small>Kafolat bo‘yicha</small><b>${wc}</b><small>bepul ta’mir</small></div></div>
 ${top.length?`<h3>Buyumlar bo‘yicha</h3><div class="bars">${top.map(x=>`<div class="bar"><span>${esc(x.it.name)}</span><div><i style="width:${(x.v/mx*100).toFixed(1)}%;background:${catOf(x.it.cat)[3]}"></i></div><b>${x.v?som(x.v):'bepul'}</b></div>`).join('')}</div>`:''}
 <h3>Barcha yozuvlar</h3>${L.length?`<div class="bu-tl">${L.map(e=>`<div><b>${esc(e.it.name)}</b>: ${esc(e.x.what||'Ta’mir')} <span class="muted small">${isD(e.x.d)?fdate(pd(e.x.d)):''}</span><br><small>${+e.x.cost>0?som(e.x.cost):'bepul'}${e.x.wcase?' · kafolat bo‘yicha':''}${e.x.who?' · '+esc(e.x.who):''}</small> <button type="button" class="link small" data-a="sedit" data-id="${e.it.id}" data-s="${e.x.id}">tahrirlash</button></div>`).join('')}</div>`:'<div class="empty">Ta’mir yozuvlari yo‘q. Buyumni ochib, “+ Yozuv” tugmasini bosing.</div>'}
 ${Object.keys(who).length?`<h3>Ustalar va servislar</h3><div class="chips">${Object.entries(who).sort((a,b)=>b[1]-a[1]).map(([w,n])=>`<span class="chip">${esc(w)} <span class="muted tiny">${n}</span></span>`).join('')}</div>`:''}`}

/* ---------- Hisobot ---------- */
function vReport(){const T=T0();const t=totals(st.items,T);const R=totalsBy(st.items,'room',T),C=totalsBy(st.items,'cat',T);const mr=Math.max(1,...R.map(x=>x.v)),mc=Math.max(1,...C.map(x=>x.v));
 const yrs={};st.items.forEach(it=>{if(isD(it.buy)){const y=it.buy.slice(0,4);yrs[y]=(yrs[y]||0)+value(it)}});const yk=Object.keys(yrs).sort().slice(-8);const my=Math.max(1,...yk.map(k=>yrs[k]));
 const old=st.items.map(it=>({it,li:lifeInfo(it,T)})).filter(x=>x.li.k!='ok'&&x.it.cat!='zargar').sort((a,b)=>b.li.pct-a.li.pct);
 const exp=st.items.slice().sort((a,b)=>value(b)-value(a)).slice(0,5);
 return`<div class="bu-st"><div class="stat hi"><small>Xarid qiymati</small><b>${som(t.v)}</b><small>${t.n} ta buyum</small></div><div class="stat"><small>Taxminiy hozirgi qiymati</small><b>${som(t.e)}</b><small>${t.v?num(t.e/t.v*100,0):0} % saqlangan</small></div><div class="stat"><small>Ta’mirga sarflangan</small><b>${som(t.svc)}</b></div><div class="stat"><small>Kafolatda</small><b>${t.w}</b><small>ta yozuv</small></div></div>
 <p class="muted small">Hozirgi qiymat taxminiy: toifaning o‘rtacha xizmat muddati bo‘yicha chiziqli eskirish (eng kami 10 %), zargarlik buyumlari eskirmaydi deb olinadi.</p>
 <div class="grid g2"><div><h3>Xonalar bo‘yicha</h3>${R.length?`<div class="bars">${R.map((x,i)=>`<div class="bar"><span>${esc(x.k)} <span class="muted tiny">${x.n}</span></span><div><i style="width:${(x.v/mr*100).toFixed(1)}%;background:${PAL[i%PAL.length]}"></i></div><b>${som(x.v)}</b></div>`).join('')}</div>`:'<div class="empty">—</div>'}</div>
 <div><h3>Toifalar bo‘yicha</h3>${C.length?`<div class="bars">${C.map(x=>`<div class="bar"><span>${esc(catOf(x.k)[1])} <span class="muted tiny">${x.n}</span></span><div><i style="width:${(x.v/mc*100).toFixed(1)}%;background:${catOf(x.k)[3]}"></i></div><b>${som(x.v)}</b></div>`).join('')}</div>`:'<div class="empty">—</div>'}</div></div>
 ${yk.length?`<h3>Yillar bo‘yicha xaridlar</h3><div class="bars">${yk.map(k=>`<div class="bar"><span>${k}</span><div><i style="width:${(yrs[k]/my*100).toFixed(1)}%"></i></div><b>${som(yrs[k])}</b></div>`).join('')}</div>`:''}
 <h3>Eng qimmat buyumlar</h3>${exp.length?`<ul class="list">${exp.map((it,i)=>`<li><span class="muted" style="width:22px">${i+1}</span><button type="button" class="link grow" style="text-align:left" data-a="open" data-id="${it.id}">${esc(it.name)}</button><b>${som(value(it))}</b></li>`).join('')}</ul>`:'<div class="empty">—</div>'}
 <h3>Almashtirish vaqti yaqinlashganlar</h3>${old.length?old.map(x=>`<div class="bu-r">${ico(x.it)}<div><b>${esc(x.it.name)}</b><small>${ageT(age(x.it,T))} · odatiy muddat ${num(x.li.life,1)} yil</small><div class="bu-prog" style="--k:var(--${x.li.k=='over'?'bad':'warn'})"><i style="width:${Math.min(100,x.li.pct*100).toFixed(1)}%"></i></div></div><span class="bu-b ${x.li.k=='over'?'bad':'warn'}">${x.li.k=='over'?'muddati o‘tgan':num(x.li.pct*100,0)+' %'}</span></div>`).join(''):'<div class="empty">Hamma buyumlar xizmat muddatining dastlabki qismida.</div>'}`}

/* ---------- Sug‘urta ro‘yxati ---------- */
function vIns(){const u=st.ui,T=T0();const L=sortItems(filterItems(st.items,{room:u.room,cat:u.cat},T),'room',T);const txt=inventoryText(L,T,{group:u.grp,serial:u.oSerial,price:u.oPrice,store:u.oStore,receipt:u.oReceipt});const rooms=[...new Set(st.items.map(i=>i.room).filter(Boolean))].sort();
 return`<p class="muted small" style="margin-top:0">Sug‘urta, ko‘chish yoki o‘g‘irlik/yong‘in holatida kerak bo‘ladigan ro‘yxat. Nusxa olib, xavfsiz joyda (masalan, o‘zingizga xabar qilib) saqlang.</p>
 <div class="bu-ctl"><select data-f="room" aria-label="Xona"><option value="">Barcha xonalar</option>${rooms.map(r=>`<option${u.room==r?' selected':''}>${esc(r)}</option>`).join('')}</select><select data-f="cat" aria-label="Toifa"><option value="">Barcha toifalar</option>${CATS.map(c=>`<option value="${c[0]}"${u.cat==c[0]?' selected':''}>${esc(c[1])}</option>`).join('')}</select><select data-f="grp" aria-label="Guruhlash"><option value="room"${u.grp!='cat'?' selected':''}>Xonalar bo‘yicha</option><option value="cat"${u.grp=='cat'?' selected':''}>Toifalar bo‘yicha</option></select></div>
 <div class="row tight" style="margin-bottom:10px">${[['oSerial','Seriya raqami'],['oPrice','Narxlar'],['oStore','Do‘kon'],['oReceipt','Chek izohi']].map(([k,l])=>`<label class="ck" style="min-height:36px"><input type="checkbox" data-f="${k}"${u[k]?' checked':''}>${l}</label>`).join('')}</div>
 <div class="row tight" style="margin-bottom:10px"><button type="button" data-a="icopy">Matnni nusxalash</button><button type="button" class="ghost" data-a="tsv">Jadval (Excel uchun)</button><button type="button" class="ghost" data-a="print">Chop etish</button></div>
 <pre class="bu-out" id="bu-print">${esc(txt)}</pre>`}

/* ---------- amallar ---------- */
async function edit(id,copyFrom){const it=id?item(id):null;const isNew=!it;const T=T0();const src=it||copyFrom;
 const v=src?Object.assign({},src,{price:src.price?num(src.price):'',qty:String(src.qty||1),wm:String(src.wm||0),life:src.life?String(src.life):''}):{room:'Mehmonxona',cat:'maishiy',buy:ds(T),qty:'1',wm:'12',cond:'yangi',store:'Do‘kon'};
 if(copyFrom){v.name=copyFrom.name+' (nusxa)';v.serial=''}
 const rooms=[...new Set(ROOMS.concat(st.items.map(i=>i.room).filter(Boolean)))];
 const r=await form(isNew?'Yangi buyum':'Buyumni tahrirlash',[
  {html:`<datalist id="bu-dl-r">${rooms.map(n=>`<option value="${esc(n)}">`).join('')}</datalist><datalist id="bu-dl-s">${STORES.map(n=>`<option value="${esc(n)}">`).join('')}</datalist>`},
  {k:'name',l:'Nomi',ph:'masalan, Muzlatgich',w:1},
  {k:'room',l:'Xona / joy',list:'bu-dl-r'},{k:'cat',l:'Toifa',t:'select',o:CATS.map(c=>[c[0],c[1]])},
  {k:'brand',l:'Brend'},{k:'model',l:'Model'},{k:'serial',l:'Seriya raqami / IMEI',w:1},
  {k:'buy',l:'Sotib olingan sana',t:'date'},{k:'price',l:'Narxi (bittasi), so‘m',t:'num'},{k:'qty',l:'Soni',t:'num'},
  {k:'store',l:'Qayerdan olingan',list:'bu-dl-s'},
  {k:'wm',l:'Kafolat (oy)',t:'select',o:[['0','Yo‘q'],['3','3 oy'],['6','6 oy'],['12','1 yil'],['18','1,5 yil'],['24','2 yil'],['36','3 yil'],['60','5 yil'],['120','10 yil']].concat(v.wm&&![0,3,6,12,18,24,36,60,120].includes(+v.wm)?[[String(v.wm),v.wm+' oy']]:[])},
  {k:'cond',l:'Holati',t:'select',o:COND.map(c=>[c[0],c[1]])},
  {k:'life',l:'Xizmat muddati (yil)',t:'num',ph:'bo‘sh — toifa bo‘yicha',hint:''},
  {k:'receipt',l:'Chek / kafolat taloni qayerda',ph:'masalan, “Hujjatlar” papkasi, telefon rasmlari',w:1},
  {k:'note',l:'Izoh',t:'area',w:1}],v,{del:!isNew});
 if(!r)return;const sn=snap();
 if(r=='__del'){st.items=st.items.filter(x=>x!==it);st.ui.iid='';save();render();undoT('“'+it.name+'” o‘chirildi',sn);return}
 if(!r.name){toast('Nomini kiriting');return}const price=r.price===''?0:pnum(r.price);if(!(price>=0)){toast('Narxni to‘g‘ri kiriting');return}
 const o={name:r.name,room:r.room,cat:r.cat,brand:r.brand,model:r.model,serial:r.serial,buy:isD(r.buy)?r.buy:'',price,qty:Math.max(1,Math.round(pnum(r.qty))||1),store:r.store,wm:Math.max(0,Math.round(pnum(r.wm))||0),cond:r.cond,life:pnum(r.life)>0?pnum(r.life):0,receipt:r.receipt,note:r.note};
 if(isNew){const x=Object.assign({id:uid(),svc:[],lent:null,lentLog:[],added:ds(T)},o);st.items.push(x);st.ui.iid=x.id;toast('“'+x.name+'” qo‘shildi')}else{Object.assign(it,o);undoT('Saqlandi',sn)}
 save();render()}
async function lend(it){const T=T0();const v=it.lent?Object.assign({},it.lent):{d:ds(T),ret:ds(addD(T,14))};
 const r=await form('Qarzga berish — '+it.name,[{k:'to',l:'Kimga',ph:'masalan, qo‘shni Bahodir',w:1},{k:'d',l:'Qachon berildi',t:'date'},{k:'ret',l:'Qaytarish sanasi',t:'date',hint:'Bo‘sh — muddatsiz'},{k:'note',l:'Izoh',w:1}],v,{del:!!it.lent,ok:'Saqlash'});
 if(!r)return;const sn=snap();if(r=='__del'){it.lent=null;save();render();undoT('Qarz yozuvi olib tashlandi',sn);return}
 if(!r.to){toast('Kimga berilganini yozing');return}it.lent={to:r.to,d:isD(r.d)?r.d:ds(T),ret:isD(r.ret)?r.ret:'',note:r.note};save();render();undoT('“'+it.name+'” '+r.to+'ga berildi',sn)}
async function svcEdit(it,sid){const x=sid?it.svc.find(s=>s.id==sid):null;const T=T0();const v=x?Object.assign({},x,{cost:x.cost?num(x.cost):''}):{d:ds(T),wcase:wStatus(it,T).k=='ok'||wStatus(it,T).k=='soon'};
 const r=await form((x?'Ta’mir yozuvi':'Yangi ta’mir yozuvi')+' — '+it.name,[{k:'d',l:'Sana',t:'date'},{k:'cost',l:'Narxi, so‘m',t:'num',ph:'0 — bepul'},{k:'what',l:'Nima qilindi',ph:'masalan, nasos almashtirildi',w:1},{k:'who',l:'Kim / qaysi servis',w:1},{k:'wcase',l:'Kafolat bo‘yicha',t:'check',w:1}],v,{del:!!x});
 if(!r)return;const sn=snap();if(r=='__del'){it.svc=it.svc.filter(s=>s!==x);save();render();undoT('Yozuv o‘chirildi',sn);return}
 const o={d:isD(r.d)?r.d:ds(T),cost:r.cost===''?0:Math.max(0,pnum(r.cost)||0),what:r.what,who:r.who,wcase:!!r.wcase};if(x)Object.assign(x,o);else it.svc.push(Object.assign({id:uid()},o));save();render();undoT('Ta’mir yozildi',sn)}
function doPrint(){try{document.body.classList.add('bu-printing');window.print();setTimeout(()=>document.body.classList.remove('bu-printing'),500)}catch(e){document.body.classList.remove('bu-printing');toast('Chop etib bo‘lmadi — matnni nusxalang')}}

async function onClick(e){const tb=e.target.closest('[data-tab]');if(tb){setTab(tb.dataset.tab);return}
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id,it=id?item(id):null;const T=T0();
 if(a=='add')return edit();
 if(a=='open'&&it){st.ui.iid=it.id;save();render();if(window.scrollY>300)window.scrollTo(0,0);return}
 if(a=='back'){st.ui.iid='';save();render();return}
 if(a=='edit'&&it)return edit(it.id);
 if(a=='dup'&&it)return edit(null,it);
 if(a=='del'&&it){const sn=snap();st.items=st.items.filter(x=>x!==it);st.ui.iid='';save();render();undoT('“'+it.name+'” o‘chirildi',sn);return}
 if(a=='view'){st.ui.view=b.dataset.v;save();render();return}
 if(a=='clr'){Object.assign(st.ui,{q:'',room:'',cat:'',cond:'',wst:'',lentOnly:false});save();render();return}
 if(a=='soon'){st.ui.soon=+b.dataset.v;save();render();return}
 if(a=='lend'&&it)return lend(it);
 if(a=='back1'&&it&&it.lent){const sn=snap();it.lentLog.push(Object.assign({},it.lent,{back:ds(T)}));const who=it.lent.to;it.lent=null;save();render();undoT('“'+it.name+'” qaytarildi ('+who+')',sn);return}
 if(a=='ltext'&&it&&it.lent){const txt=lendText(it,T);modal('Eslatma matni',`<p style="white-space:pre-wrap;background:var(--soft);border-radius:12px;padding:12px;margin:0">${esc(txt)}</p>`,[{label:'Yopish',value:null,cls:'ghost'},{label:'Nusxalash',value:()=>{copy(txt);return 1}}]);return}
 if(a=='sadd'&&it)return svcEdit(it);
 if(a=='sedit'&&it)return svcEdit(it,b.dataset.s);
 if(a=='icopy'||a=='tsv'){const u=st.ui;const L=sortItems(filterItems(st.items,{room:u.room,cat:u.cat},T),'room',T);copy(a=='tsv'?tsv(L,T):inventoryText(L,T,{group:u.grp,serial:u.oSerial,price:u.oPrice,store:u.oStore,receipt:u.oReceipt}));if(a=='tsv')toast('Jadvalni Excel yoki Google Sheets ga joylashtiring');return}
 if(a=='print')return doPrint()}
function onChange(e){const t=e.target,f=t.dataset&&t.dataset.f;if(!f)return;
 if(['room','cat','cond','wst','sort','grp'].includes(f)){st.ui[f]=t.value;save();render();return}
 if(['lentOnly','oSerial','oPrice','oStore','oReceipt'].includes(f)){st.ui[f]=!!t.checked;save();render();return}}
let qT=0;
function onInput(e){const t=e.target;if(t.dataset&&t.dataset.f=='q'){st.ui.q=t.value;save();clearTimeout(qT);qT=setTimeout(()=>{const pos=t.selectionStart;render();const i=el.querySelector('[data-f="q"]');if(i&&i.focus){i.focus();try{i.setSelectionRange(pos,pos)}catch(_){}}},220)}}
function onKey(e){if(!el||el.hidden)return;const tg=e.target||{};if(/INPUT|TEXTAREA|SELECT/.test(tg.tagName||'')||tg.isContentEditable)return;if(document.querySelector('.modal'))return;if(e.ctrlKey||e.metaKey||e.altKey)return;
 const k=(e.key||'').toLowerCase();if(k=='n'||k=='+'){e.preventDefault();edit()}else if(k=='escape'&&st.ui.iid){st.ui.iid='';save();render()}
 else if(k=='f'&&st.ui.tab=='royxat'&&!st.ui.iid){const i=el.querySelector('[data-f="q"]');if(i&&i.focus){e.preventDefault();i.focus()}}}

FI.app(K,{
 init,
 onShow(){if(!el)return;st=load();render();if(!keyOn){document.addEventListener('keydown',onKey);keyOn=true}},
 onHide(){if(keyOn){document.removeEventListener('keydown',onKey);keyOn=false}clearTimeout(qT)},
 summary(){const s=load();const T=T0();if(!s.items.length)return{value:'0',label:'buyum kiritilmagan'};const t=totals(s.items,T);const soon=s.items.filter(it=>wStatus(it,T,+s.ui.soon||60).k=='soon').length;const over=s.items.filter(it=>{const l=lentState(it,T);return l&&l.k=='over'}).length;
  return{value:t.n+' ta buyum',label:som(t.v)+(soon?' · '+soon+' ta kafolat tugayapti':'')+(over?' · '+over+' ta qarz qaytmagan':'')}},
 _t:{wEnd,wStatus,age,lifeInfo,estValue,value,totalsBy,totals,svcTotal,lentState,filterItems,sortItems,inventoryText,tsv,lendText,seed,fix}
});
})();
