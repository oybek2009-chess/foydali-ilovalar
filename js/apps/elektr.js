/* ====== Elektr sarfi ====== */
(function(){'use strict';
const {S,$,esc,ds,pd,addD,addM,dayDiff,num,som,pnum,uid,fdate,fshort,OYLAR,PAL,cap,toast,modal,confirmBox,copy}=FI;
const K='elektr';
const MD=365/12;
/* namunalar: kalit, nomi, quvvat (Vt), soat/kun, kun/hafta, kutish rejimi (Vt), guruh */
const PRE=[
 ['muzlatgich','Muzlatgich',150,9,7,0,'sov'],['muzxona','Muzxona (alohida)',120,10,7,0,'sov'],
 ['konditsioner','Konditsioner (12 000 BTU)',1100,6,7,3,'sov'],['ventilyator','Ventilyator',55,6,7,0,'sov'],
 ['isitgich','Elektr isitgich (moyli radiator)',2000,5,7,0,'isit'],['suvisitgich','Elektr suv isitgich (bak)',2000,3,7,0,'isit'],['issiqpol','Elektr issiq pol (10 m²)',1500,4,7,0,'isit'],
 ['kir','Kir yuvish mashinasi',500,1.5,3,1,'uy'],['quritgich','Kir quritish mashinasi',2500,1,2,1,'uy'],['idish','Idish yuvish mashinasi',800,1.5,5,1,'uy'],
 ['dazmol','Dazmol',1200,0.5,3,0,'uy'],['changyutgich','Changyutgich',1600,0.3,3,0,'uy'],['fen','Soch quritgich (fen)',1500,0.15,7,0,'uy'],['nasos','Suv nasosi',750,1,7,0,'uy'],
 ['choynak','Elektr choynak',2000,0.3,7,0,'osh'],['mikro','Mikroto‘lqinli pech',1200,0.2,7,2,'osh'],['duxovka','Elektr duxovka',2500,1,2,0,'osh'],['plita','Elektr plita (1 konforka)',1500,1,7,0,'osh'],
 ['multivarka','Multivarka',700,1,5,1,'osh'],['kofe','Kofe mashinasi',1200,0.2,7,2,'osh'],['blender','Blender',400,0.1,4,0,'osh'],
 ['televizor','Televizor (LED, 43–55 dyuym)',100,5,7,0.5,'el'],['tvbox','TV pristavka / tyuner',10,5,7,6,'el'],['oyin','O‘yin pristavkasi',150,2,5,1,'el'],
 ['kompyuter','Stol kompyuteri',200,6,5,2,'el'],['monitor','Monitor',30,6,5,0.5,'el'],['noutbuk','Noutbuk',60,5,7,1,'el'],['telefon','Telefon zaryadlash',10,2,7,0.3,'el'],
 ['router','Wi-Fi router',10,24,7,0,'el'],['printer','Printer',30,0.2,3,3,'el'],
 ['led','LED lampa (9 Vt)',9,5,7,0,'yor'],['chog','Cho‘g‘lanma lampa (75 Vt)',75,5,7,0,'yor'],['chog100','Cho‘g‘lanma lampa (100 Vt)',100,5,7,0,'yor'],['galogen','Galogen lampa (50 Vt)',50,4,7,0,'yor'],['kll','Tejamkor lampa (KLL 15 Vt)',15,5,7,0,'yor']
].map(([k,n,w,h,dw,sb,g])=>({k,n,w,h,dw,sb,g}));
const GRP={sov:'Sovutish',isit:'Isitish',uy:'Uy-ro‘zg‘or',osh:'Oshxona',el:'Elektronika',yor:'Yoritish',boshqa:'Boshqa'};
const pre=k=>PRE.find(p=>p.k==k);
/* LED muqobili (Vt) */
const LEDEQ={chog:9,chog100:13,galogen:6,kll:9};
/* quyosh: oylar bo‘yicha nisbiy quyosh soatlari (O‘rta Osiyo uchun taxminiy, o‘rtachasi 1) */
const SUNF=(()=>{const a=[.45,.58,.75,.9,1.05,1.18,1.2,1.12,.98,.75,.52,.42];const m=a.reduce((x,y)=>x+y,0)/12;return a.map(x=>x/m)})();

/* ---------- sof funksiyalar ---------- */
const T0=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
/* kunlik o‘rtacha: faol + kutish rejimi (kVt·soat) */
function dayParts(a){if(!a||a.on===false)return{act:0,sb:0};const q=Math.max(0,+a.qty||0),w=Math.max(0,+a.w||0),h=clamp(+a.h||0,0,24),dw=clamp(+a.dw||0,0,7),sb=Math.max(0,+a.sb||0);
 return{act:w*q*h*dw/7/1000,sb:sb*q*((24-h)*dw/7+24*(7-dw)/7)/1000}}
const dayKwh=a=>{const p=dayParts(a);return p.act+p.sb};
function sums(apps){let d=0,act=0,sb=0;apps.forEach(a=>{const p=dayParts(a);act+=p.act;sb+=p.sb});d=act+sb;return{d,m:d*MD,y:d*365,act,sb,sbM:sb*MD}}
/* tarif: flat yoki blokli (pog‘onali). whole=true — butun sarf yetgan blok narxida */
function cost(kwh,t){kwh=Math.max(0,+kwh||0);t=t||{};const fee=Math.max(0,+t.fee||0);
 if(t.mode!='tier')return kwh*Math.max(0,+t.flat||0)+fee;
 const tiers=(t.tiers||[]).filter(x=>+x.upto>0).slice().sort((a,b)=>a.upto-b.upto);const last=Math.max(0,+t.last||0);
 if(t.whole){for(const x of tiers)if(kwh<=+x.upto)return kwh*(+x.p||0)+fee;return kwh*last+fee}
 let prev=0,c=0;for(const x of tiers){if(kwh<=prev)break;const part=Math.min(kwh,+x.upto)-prev;if(part>0)c+=part*(+x.p||0);prev=+x.upto}if(kwh>prev)c+=(kwh-prev)*last;return c+fee}
/* sarfni bloklarga bo‘lish (ko‘rsatish uchun) */
function tierBreak(kwh,t){const out=[];if(t.mode!='tier')return[{from:0,to:kwh,kwh,p:+t.flat||0,c:kwh*(+t.flat||0)}];const tiers=(t.tiers||[]).filter(x=>+x.upto>0).slice().sort((a,b)=>a.upto-b.upto);
 if(t.whole){let p=+t.last||0,i=-1;for(let j=0;j<tiers.length;j++)if(kwh<=tiers[j].upto){p=+tiers[j].p||0;i=j;break}return[{from:0,to:kwh,kwh,p,c:kwh*p,i}]}
 let prev=0;tiers.forEach(x=>{if(kwh>prev){const part=Math.min(kwh,x.upto)-prev;out.push({from:prev,to:Math.min(kwh,x.upto),kwh:part,p:+x.p||0,c:part*(+x.p||0)})}prev=+x.upto});if(kwh>prev)out.push({from:prev,to:kwh,kwh:kwh-prev,p:+t.last||0,c:(kwh-prev)*(+t.last||0)});return out}
/* chegaraviy tejam: sarf kamaysa qancha arzonlashadi */
const marginal=(total,saved,t)=>cost(total,t)-cost(Math.max(0,total-saved),t);
/* jihozlar bo‘yicha taqsimot (o‘zgaruvchan qismi ulush bo‘yicha) */
function breakdown(apps,t){const s=sums(apps);const var_=cost(s.m,t)-cost(0,t);return apps.filter(a=>a.on!==false).map(a=>{const p=dayParts(a);const m=(p.act+p.sb)*MD;return{a,m,sbM:p.sb*MD,pct:s.m?m/s.m*100:0,c:s.m?var_*m/s.m:0}}).sort((x,y)=>y.m-x.m)}
/* tejash ssenariylari (oylik kVt·soat) */
function scenarios(apps,t,o){o=o||{};const s=sums(apps);const out=[];const act=a=>dayParts(a).act*MD;
 const on=apps.filter(a=>a.on!==false);
 const lamps=on.filter(a=>LEDEQ[a.k]!=null&&+a.w>LEDEQ[a.k]);let led=0,nl=0;lamps.forEach(a=>{const ratio=LEDEQ[a.k]/(+a.w);led+=act(a)*(1-ratio);nl+=Math.max(0,+a.qty||0)});
 out.push({k:'led',t:'Lampalarni LED ga almashtirish',d:nl?nl+' ta eski lampa LED muqobiliga almashtirilsa (75 Vt → 9 Vt kabi).':'Ro‘yxatda cho‘g‘lanma, galogen yoki KLL lampa yo‘q.',kwh:led,inv:nl*(+o.ledPrice||0)});
 out.push({k:'sb',t:'Kutish rejimini o‘chirish',d:'Ishlatilmayotgan televizor, pristavka, kompyuter va zaryadlagichlarni rozetkadan uzish yoki o‘chirgichli uzaytirgich ishlatish.',kwh:s.sbM,inv:0});
 const deg=clamp(+o.acDeg||1,1,4);let ac=0;on.filter(a=>a.k=='konditsioner').forEach(a=>ac+=act(a));
 out.push({k:'ac',t:'Konditsionerni '+deg+' °C yuqoriroq qo‘yish',d:ac?'Har 1 °C taxminan 6 % tejaydi (24 °C o‘rniga 25 °C kabi).':'Ro‘yxatda konditsioner yo‘q.',kwh:ac*(1-Math.pow(.94,deg)),inv:0});
 let wm=0;on.filter(a=>a.k=='kir').forEach(a=>wm+=act(a));out.push({k:'kir',t:'Kirni 30–40 °C da yuvish',d:wm?'Kir yuvishda energiyaning katta qismi suvni isitishga ketadi — 60 °C o‘rniga 30 °C taxminan 40 % tejaydi.':'Ro‘yxatda kir yuvish mashinasi yo‘q.',kwh:wm*.4,inv:0});
 let ch=0;on.filter(a=>a.k=='choynak').forEach(a=>ch+=act(a));out.push({k:'choynak',t:'Choynakka faqat kerakli suvni quyish',d:ch?'To‘la choynak o‘rniga kerakli miqdor — taxminan 30 % kam.':'Ro‘yxatda elektr choynak yo‘q.',kwh:ch*.3,inv:0});
 let wh=0;on.filter(a=>a.k=='suvisitgich').forEach(a=>wh+=act(a));out.push({k:'boyler',t:'Suv isitgich haroratini 55–60 °C ga tushirish',d:wh?'Issiqlik yo‘qotilishi kamayadi — taxminan 10 %.':'Ro‘yxatda suv isitgich yo‘q.',kwh:wh*.1,inv:0});
 const top=on.filter(a=>+a.h>=1&&LEDEQ[a.k]==null&&a.k!='muzlatgich'&&a.k!='muzxona'&&a.k!='router').map(a=>({a,v:act(a)/Math.max(1,+a.h)})).sort((x,y)=>y.v-x.v)[0];
 out.push({k:'hour',t:top?'“'+(top.a.name||'Jihoz')+'” ni kuniga 1 soat kam ishlatish':'Eng ko‘p sarflovchini kamroq ishlatish',d:top?'Eng ko‘p quvvat oladigan jihozlardan biri — har soati muhim.':'Ro‘yxatda mos jihoz yo‘q.',kwh:top?top.v:0,inv:0});
 out.forEach(x=>{x.som=marginal(s.m,x.kwh,t);x.y=x.som*12;x.pb=x.inv>0&&x.som>0?x.inv/x.som:null});
 return out}
function allScen(apps,t,o){const L=scenarios(apps,t,o);const s=sums(apps);const kwh=Math.min(s.m,L.reduce((a,x)=>a+x.kwh,0));return{kwh,som:marginal(s.m,kwh,t),pct:s.m?kwh/s.m*100:0}}
/* hisoblagich: oraliqlar */
function intervals(meters){const L=(meters||[]).filter(m=>/^\d{4}-\d\d-\d\d$/.test(m.d)&&+m.v>=0).slice().sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);const out=[];
 for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i];const days=dayDiff(pd(a.d),pd(b.d));const kwh=+b.v-+a.v;if(days<=0)continue;out.push({from:a.d,to:b.d,days,kwh,perDay:kwh/days,perMonth:kwh/days*MD,bad:kwh<0})}return out}
/* oraliqlarni kalendar oylariga teng taqsimlash */
function byMonth(meters){const o={};intervals(meters).forEach(x=>{if(x.bad)return;let d=pd(x.from);for(let i=0;i<x.days;i++){const k=ds(d).slice(0,7);const e=o[k]=o[k]||{ym:k,kwh:0,days:0};e.kwh+=x.perDay;e.days++;d=addD(d,1)}});
 return Object.values(o).sort((a,b)=>a.ym<b.ym?-1:1).map(e=>{const [y,m]=e.ym.split('-').map(Number);const dim=new Date(y,m,0).getDate();return Object.assign(e,{full:e.days>=dim,dim,est:e.kwh/e.days*dim})})}
function readAvg(meters,n){const L=intervals(meters).filter(x=>!x.bad).slice(-(n||3));let k=0,d=0;L.forEach(x=>{k+=x.kwh;d+=x.days});return d?k/d*MD:null}
/* quyosh paneli */
function solar(o,estM,t){const kwp=Math.max(0,+o.n||0)*Math.max(0,+o.pw||0)/1000;const day=kwp*Math.max(0,+o.sun||0)*clamp(+o.eff||0,0,100)/100;const m=day*MD;const use=Math.min(m,estM);const sav=marginal(estM,use,t);
 const sys=kwp*1000*Math.max(0,+o.ppw||0);return{kwp,day,m,y:day*365,cover:estM?Math.min(100,m/estM*100):0,extra:Math.max(0,m-estM),sav,savY:sav*12,sys,pb:sav>0&&sys>0?sys/(sav*12):null,months:SUNF.map(f=>m*f)}}
const kw=x=>num(x,x<10?2:1)+' kVt·soat';

/* ---------- ma’lumot ---------- */
function base(){return{v:1,apps:[],tariff:{mode:'tier',flat:1000,tiers:[{upto:200,p:600},{upto:1000,p:1000}],last:1500,whole:false,fee:0,sample:true},meters:[],solar:{pw:450,n:6,sun:5,eff:80,ppw:5000},ui:{tab:'jihozlar',acDeg:1,ledPrice:25000,grp:'',sort:'m',add:'muzlatgich'}}}
function mk(k,o){const p=pre(k)||{n:'Jihoz',w:100,h:1,dw:7,sb:0};return Object.assign({id:uid(),k:p.k||'custom',name:p.n,w:p.w,qty:1,h:p.h,dw:p.dw,sb:p.sb,on:true},o||{})}
function seed(){const s=base(),T=T0();
 [['muzlatgich'],['konditsioner',{h:3}],['kir'],['choynak'],['dazmol'],['televizor',{qty:2,h:4}],['tvbox'],['kompyuter'],['noutbuk'],['router'],['telefon',{qty:3}],['chog',{qty:4,h:4}],['led',{qty:6}],['mikro'],['changyutgich'],['suvisitgich',{h:2}]].forEach(([k,o])=>s.apps.push(mk(k,o)));
 let v=12480;const inc=[318,296,342,405,452,431,356,301];for(let i=8;i>=0;i--){const d=addM(new Date(T.getFullYear(),T.getMonth(),1),-i);d.setDate(i==0?Math.min(T.getDate(),2):2);s.meters.push({id:uid(),d:ds(d),v});v+=inc[8-i]||330}
 return s}
function fix(s){const b=base();if(!s||typeof s!='object')return b;if(!Array.isArray(s.apps))s.apps=[];
 s.apps=s.apps.filter(a=>a&&typeof a=='object').map(a=>{a.id=a.id||uid();a.name=String(a.name||'Jihoz');['w','qty','h','dw','sb'].forEach(k=>{a[k]=+a[k];if(!(a[k]>=0))a[k]=0});a.h=clamp(a.h,0,24);a.dw=clamp(a.dw,0,7);a.on=a.on!==false;a.k=a.k||'custom';return a});
 s.tariff=Object.assign({},b.tariff,s.tariff||{});if(!Array.isArray(s.tariff.tiers))s.tariff.tiers=[];if(!Array.isArray(s.meters))s.meters=[];s.meters=s.meters.filter(m=>m&&/^\d{4}-\d\d-\d\d$/.test(m.d)&&+m.v>=0).map(m=>(m.id=m.id||uid(),m.v=+m.v,m));
 s.solar=Object.assign({},b.solar,s.solar||{});s.ui=Object.assign(b.ui,s.ui||{});return s}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=seed();S.set(K,n);return n}

/* ---------- ilova ---------- */
let st,el,keyOn=false;
const save=()=>S.set(K,st);
const snap=()=>JSON.stringify(st);
const restore=s=>{st=fix(JSON.parse(s));save();render()};
const undoT=(m,sn)=>toast(m,{undo:()=>restore(sn)});
const app_=id=>st.apps.find(a=>a.id==id);
const TABS=[['jihozlar','Jihozlar'],['hisob','Sarf va narx'],['tejash','Tejash'],['tarif','Tarif'],['hisoblagich','Hisoblagich'],['quyosh','Quyosh paneli']];
const GCOL={sov:'#1d6fb8',isit:'#c62828',uy:'#8e44ad',osh:'#ff4f00',el:'#0f8a8a',yor:'#b7791f',boshqa:'#6b7280'};
const grpOf=a=>(pre(a.k)||{g:'boshqa'}).g;

const CSS=`<style>
#elektr .el-tabs{margin-bottom:14px;overflow-x:auto;max-width:100%;flex-wrap:nowrap}#elektr .el-tabs button{flex:none}
#elektr .el-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px;margin-bottom:14px}
#elektr .el-st .stat b{font-size:clamp(17px,2vw,22px)}
#elektr .el-add{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}#elektr .el-add select{flex:2 1 220px;width:auto}
#elektr .el-row{display:grid;grid-template-columns:28px minmax(0,1.6fr) repeat(5,minmax(0,.7fr)) minmax(0,1fr) 40px;gap:6px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}
#elektr .el-row.hd{font-size:12px;color:var(--mut);padding:4px 0}
#elektr .el-row input:not([type=checkbox]){padding:6px 8px;min-height:38px;font-size:14px;width:100%}
#elektr .el-row .res{font-size:13px;text-align:right;font-variant-numeric:tabular-nums}
#elektr .el-row.off{opacity:.55}
#elektr .el-row .lb{display:none}
#elektr .el-gh{margin:14px 0 2px;font-size:14px;color:var(--mut);display:flex;align-items:center;gap:8px}#elektr .el-gh i{width:10px;height:10px;border-radius:50%;background:var(--c);display:inline-block}
#elektr .el-stack{display:flex;height:18px;border-radius:9px;overflow:hidden;background:var(--soft2);margin:8px 0}
#elektr .el-stack i{display:block;height:100%;background:var(--c)}
#elektr .el-leg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;color:var(--mut)}#elektr .el-leg span{display:inline-flex;align-items:center;gap:6px}#elektr .el-leg i{width:10px;height:10px;border-radius:3px;background:var(--c)}
#elektr .bar{grid-template-columns:minmax(0,170px) minmax(0,1fr) auto}#elektr .bar>span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#elektr .el-sc{border:1px solid var(--line);border-radius:14px;padding:12px 14px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 14px;align-items:center;margin-bottom:10px}
#elektr .el-sc.no{opacity:.55}#elektr .el-sc p{margin:2px 0 0;font-size:13.5px;color:var(--mut)}#elektr .el-sc .v{text-align:right;font-variant-numeric:tabular-nums}
#elektr .el-big{font-size:clamp(24px,4vw,34px);font-weight:700;color:var(--ok);font-variant-numeric:tabular-nums}
#elektr .el-hb{display:flex;align-items:flex-end;gap:4px;height:170px;padding-top:8px;position:relative}
#elektr .el-hb>div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;min-width:0;position:relative}
#elektr .el-hb i{display:block;width:100%;max-width:34px;border-radius:6px 6px 2px 2px;background:var(--acc);min-height:2px}
#elektr .el-hb i.part{opacity:.45}
#elektr .el-hb span{font-size:11px;color:var(--mut);margin-top:4px;white-space:nowrap}
#elektr .el-hb .ln{position:absolute;left:0;right:0;border-top:2px dashed var(--info);pointer-events:none}
#elektr .el-tier{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 40px;gap:8px;align-items:end;margin-bottom:8px}
#elektr .el-note{border-radius:12px;padding:10px 14px;background:color-mix(in srgb,var(--warn) 14%,var(--soft));font-size:14px;margin-bottom:12px}
#elektr .el-fm{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px;margin-bottom:12px}
#elektr table td,#elektr table th{white-space:nowrap}
@media(max-width:760px){#elektr .el-row{display:flex;flex-wrap:wrap;gap:6px 8px}#elektr .el-row.hd{display:none}#elektr .el-row>input[type=checkbox]{order:-3}#elektr .el-row input.nm{order:-2;flex:1 1 150px;width:auto}#elektr .el-row .x{order:-1}
 #elektr .el-row .cell{flex:1 1 calc(33% - 8px);min-width:84px}#elektr .el-row .lb{display:block;font-size:11px;color:var(--mut)}#elektr .el-row .res{flex:1 1 100%;text-align:left}}
@media(max-width:520px){#elektr .el-sc{grid-template-columns:minmax(0,1fr)}#elektr .el-sc .v{text-align:left}#elektr .bar{grid-template-columns:minmax(0,100px) minmax(0,1fr) auto}}
</style>`;

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Elektr sarfi</h2><p class="sub">Uydagi jihozlar qancha elektr yeydi, oyiga qancha pul to‘laysiz va qayerda tejash mumkin.</p></div><div class="row tight"><button type="button" class="ghost" data-a="tab" data-v="hisoblagich">Ko‘rsatkich yozish</button></div></div>
 <div class="seg el-tabs" id="el-tabs" role="tablist" aria-label="Bo‘limlar"></div><div class="el-st" id="el-sum" aria-live="polite"></div><div id="el-body" role="tabpanel"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);
 el.addEventListener('keydown',e=>{const b=e.target;if(!b||!b.closest||!b.closest('[role=tablist]'))return;if(e.key!='ArrowRight'&&e.key!='ArrowLeft')return;e.preventDefault();const i=TABS.findIndex(t=>t[0]==st.ui.tab);const n=TABS[(i+(e.key=='ArrowRight'?1:-1)+TABS.length)%TABS.length][0];setTab(n);const f=el.querySelector('[data-tab="'+n+'"]');if(f&&f.focus)f.focus()});
 render()}
function setTab(t){st.ui.tab=t;save();render()}
function render(){if(!el)return;
 $('el-tabs').innerHTML=TABS.map(([k,l])=>`<button type="button" role="tab" data-tab="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}" tabindex="${st.ui.tab==k?0:-1}">${l}</button>`).join('');
 sumBar();$('el-body').innerHTML=({jihozlar:vApps,hisob:vCalc,tejash:vSave,tarif:vTariff,hisoblagich:vMeter,quyosh:vSolar}[st.ui.tab]||vApps)()}
function sumBar(){const s=sums(st.apps);const c=cost(s.m,st.tariff);const r=readAvg(st.meters,3);
 $('el-sum').innerHTML=`<div class="stat hi"><small>Oyiga (hisob bo‘yicha)</small><b>${kw(s.m)}</b><small>${som(c)}</small></div><div class="stat"><small>Kuniga</small><b>${kw(s.d)}</b><small>${som(c/MD)}</small></div><div class="stat"><small>Yiliga</small><b>${num(s.y,0)} kVt·soat</b><small>≈ ${som(c*12)}</small></div><div class="stat"><small>Hisoblagich bo‘yicha</small><b>${r!=null?kw(r):'—'}</b><small>${r!=null?'oxirgi oylar o‘rtachasi':'ko‘rsatkich kiriting'}</small></div>`}

/* ---------- Jihozlar ---------- */
function resTxt(a){const m=dayKwh(a)*MD;const s=sums(st.apps);const c=s.m?(cost(s.m,st.tariff)-cost(0,st.tariff))*m/s.m:0;return a.on===false?'hisobga olinmaydi':kw(m)+'/oy · '+som(c)}
function vApps(){const u=st.ui;const groups={};st.apps.forEach(a=>{const g=grpOf(a);(groups[g]=groups[g]||[]).push(a)});
 const inp=(a,k,lbl,ph)=>`<label class="cell"><span class="lb">${lbl}</span><input type="text" inputmode="decimal" data-f="ap" data-id="${a.id}" data-k="${k}" value="${esc(num(+a[k]))}" aria-label="${esc(a.name)}: ${lbl}"${ph?` placeholder="${ph}"`:''}></label>`;
 const row=a=>`<div class="el-row${a.on===false?' off':''}"><input type="checkbox" data-f="on" data-id="${a.id}"${a.on!==false?' checked':''} aria-label="${esc(a.name)} hisobga olinsin"><input class="nm" type="text" data-f="ap" data-id="${a.id}" data-k="name" value="${esc(a.name)}" aria-label="Jihoz nomi">${inp(a,'w','Quvvat, Vt')}${inp(a,'qty','Soni')}${inp(a,'h','Soat/kun')}${inp(a,'dw','Kun/hafta')}${inp(a,'sb','Kutish, Vt')}<span class="res" id="el-r-${a.id}">${esc(resTxt(a))}</span><button type="button" class="x" data-a="del" data-id="${a.id}" aria-label="${esc(a.name)} — o‘chirish">×</button></div>`;
 return`<div class="el-add"><select data-f="add" aria-label="Namuna jihoz">${Object.entries(GRP).filter(([g])=>g!='boshqa').map(([g,n])=>`<optgroup label="${esc(n)}">${PRE.filter(p=>p.g==g).map(p=>`<option value="${p.k}"${u.add==p.k?' selected':''}>${esc(p.n)} — ${num(p.w)} Vt</option>`).join('')}</optgroup>`).join('')}</select><button type="button" data-a="padd">Qo‘shish</button><button type="button" class="ghost" data-a="cadd">Boshqa jihoz</button></div>
 <p class="muted small" style="margin-top:0">Quvvat — o‘rtacha ishlash quvvati (namunalardagi qiymatlar taxminiy, jihoz yorlig‘idan aniqlang). Muzlatgich uchun soat — kompressorning ishlash vaqti. “Kutish” — o‘chiq turganda rozetkadan oladigan quvvat.</p>
 <div class="el-row hd" aria-hidden="true"><span></span><span>Nomi</span><span>Vt</span><span>Soni</span><span>Soat/kun</span><span>Kun/hafta</span><span>Kutish, Vt</span><span style="text-align:right">Oyiga</span><span></span></div>
 ${st.apps.length?Object.keys(GRP).filter(g=>groups[g]).map(g=>`<div class="el-gh" style="--c:${GCOL[g]}"><i></i>${GRP[g]} <span class="tiny">${kw(groups[g].reduce((x,a)=>x+dayKwh(a)*MD,0))}/oy</span></div>${groups[g].map(row).join('')}`).join(''):'<div class="empty">Jihoz qo‘shilmagan. Yuqoridagi ro‘yxatdan tanlang.</div>'}
 ${st.apps.length?`<div class="row tight" style="margin-top:12px"><button type="button" class="ghost sm" data-a="allon">Hammasini yoqish</button><button type="button" class="danger sm" data-a="clear">Ro‘yxatni tozalash</button></div>`:''}`}

/* ---------- Sarf va narx ---------- */
function vCalc(){const s=sums(st.apps);const t=st.tariff;const c=cost(s.m,t);const B=breakdown(st.apps,t);const mx=Math.max(1e-9,...B.map(x=>x.m));const tb=tierBreak(s.m,t);
 const gs={};B.forEach(x=>{const g=grpOf(x.a);gs[g]=(gs[g]||0)+x.m});const GL=Object.entries(gs).sort((a,b)=>b[1]-a[1]);
 return`<h3 style="margin-top:0">Taqsimot</h3>${s.m?`<div class="el-stack" role="img" aria-label="Guruhlar bo‘yicha ulush">${GL.map(([g,v])=>`<i style="--c:${GCOL[g]};width:${(v/s.m*100).toFixed(2)}%" title="${esc(GRP[g])}: ${num(v/s.m*100,1)} %"></i>`).join('')}</div><div class="el-leg">${GL.map(([g,v])=>`<span style="--c:${GCOL[g]}"><i></i>${esc(GRP[g])} ${num(v/s.m*100,0)} %</span>`).join('')}</div>`:'<div class="empty">Sarf yo‘q</div>'}
 <h3>Eng ko‘p sarflovchilar</h3>${B.length?`<div class="bars">${B.slice(0,12).map(x=>`<div class="bar"><span title="${esc(x.a.name)}">${esc(x.a.name)}${x.a.qty>1?' ×'+x.a.qty:''}</span><div><i style="width:${(x.m/mx*100).toFixed(1)}%;background:${GCOL[grpOf(x.a)]}"></i></div><b>${num(x.m,1)} · ${num(x.pct,0)} %</b></div>`).join('')}</div><p class="muted small">kVt·soat oyiga · umumiy sarfdagi ulush</p>`:'<div class="empty">Jihoz yo‘q</div>'}
 ${B.length?`<div class="scroll"><table><tr><th>Jihoz</th><th class="n">Kuniga</th><th class="n">Oyiga</th><th class="n">Yiliga</th><th class="n">Oyiga, so‘m</th><th class="n">Kutish</th></tr>${B.map(x=>`<tr><td>${esc(x.a.name)}${x.a.qty>1?' ×'+x.a.qty:''}</td><td class="n">${num(x.m/MD,2)}</td><td class="n">${num(x.m,1)}</td><td class="n">${num(x.m*12,0)}</td><td class="n">${som(x.c)}</td><td class="n">${x.sbM?num(x.sbM,1):'—'}</td></tr>`).join('')}<tr><td><b>Jami</b></td><td class="n"><b>${num(s.d,2)}</b></td><td class="n"><b>${num(s.m,1)}</b></td><td class="n"><b>${num(s.y,0)}</b></td><td class="n"><b>${som(c-cost(0,t))}</b></td><td class="n"><b>${num(s.sbM,1)}</b></td></tr></table></div>`:''}
 <h3>Narx hisobi (oyiga)</h3><div class="scroll"><table><tr><th>Blok</th><th class="n">kVt·soat</th><th class="n">Narx</th><th class="n">Summa</th></tr>${tb.map(x=>`<tr><td>${t.mode!='tier'?'Yagona narx':t.whole?'Butun sarf shu blokda':num(x.from,0)+'–'+num(x.to,0)}</td><td class="n">${num(x.kwh,1)}</td><td class="n">${som(x.p)}</td><td class="n">${som(x.c)}</td></tr>`).join('')}${+t.fee>0?`<tr><td>Qat’iy oylik to‘lov</td><td></td><td></td><td class="n">${som(t.fee)}</td></tr>`:''}<tr><td><b>Jami</b></td><td class="n"><b>${num(s.m,1)}</b></td><td class="n">${s.m?som((c)/s.m)+' o‘rtacha':''}</td><td class="n"><b>${som(c)}</b></td></tr></table></div>
 <p class="muted small">Kutish rejimi oyiga ${kw(s.sbM)} (${s.m?num(s.sbM/s.m*100,1):0} %) — hech narsa qilmayotgan jihozlar uchun to‘lov.</p>`}

/* ---------- Tejash ---------- */
function vSave(){const s=sums(st.apps);const L=scenarios(st.apps,st.tariff,st.ui);const A=allScen(st.apps,st.tariff,st.ui);
 return`<div class="box" style="margin-bottom:14px"><span class="muted small">Agar quyidagi hamma maslahatga amal qilsangiz, taxminan tejaysiz:</span><div class="el-big">${som(A.som)} / oy</div><div class="small">${kw(A.kwh)} oyiga · ${num(A.pct,0)} % kam sarf · yiliga ${som(A.som*12)}</div></div>
 <div class="el-fm"><label class="f">Konditsioner harorati necha gradus oshirilsin<select data-f="acDeg">${[1,2,3,4].map(d=>`<option value="${d}"${+st.ui.acDeg==d?' selected':''}>+${d} °C</option>`).join('')}</select></label><label class="f">Bitta LED lampa narxi (namuna)<input type="text" inputmode="decimal" data-f="ledPrice" value="${esc(num(+st.ui.ledPrice||0))}"></label></div>
 ${L.map(x=>`<div class="el-sc${x.kwh>0?'':' no'}"><div><b>${esc(x.t)}</b><p>${esc(x.d)}</p></div><div class="v">${x.kwh>0?`<span class="muted tiny">tejaysiz</span><br><b class="ok">${som(x.som)}/oy</b><br><span class="muted tiny">${kw(x.kwh)} · yiliga ${som(x.y)}</span>${x.pb!=null?`<br><span class="muted tiny">${som(x.inv)} xarajat ${x.pb<1?'1 oy ichida':num(x.pb,1)+' oyda'} qoplanadi</span>`:''}`:'<span class="muted small">mos emas</span>'}</div></div>`).join('')}
 <p class="muted small">Blokli tarifda tejam eng qimmat blokdan boshlab hisoblanadi, shuning uchun so‘mdagi tejam kVt·soatga mutanosib bo‘lmasligi mumkin. Barcha foizlar taxminiy.</p>
 <h3>Qo‘shimcha maslahatlar</h3><ul class="small" style="padding-left:18px"><li>Muzlatgichni issiq pech va quyoshdan uzoqroq qo‘ying, orqa panjarasini changdan tozalang.</li><li>Muzlatgichga issiq ovqat qo‘ymang, eshigini uzoq ochiq qoldirmang.</li><li>Kir va idish yuvish mashinasini to‘la yuklab ishlating.</li><li>Konditsioner filtrini oyida bir yuving — iflos filtr sarfni 5–15 % oshiradi.</li><li>Isitgich ishlayotganda xona eshigi va derazalarini yoping.</li></ul>`}

/* ---------- Tarif ---------- */
function vTariff(){const t=st.tariff;const s=sums(st.apps);const tiers=(t.tiers||[]).slice();
 const ex=[50,100,150,200,250,300,400,500,800,1000,1200].filter((x,i,a)=>a.indexOf(x)==i);
 return`${t.sample?'<div class="el-note"><b>Namuna qiymatlar.</b> Narxlar va bloklar chegarasi taxminiy — o‘zingiz kiriting (hisob-varaq yoki ta’minotchi saytidan oling). O‘zgartirsangiz, bu ogohlantirish yo‘qoladi.</div>':''}
 <div class="seg" role="group" aria-label="Tarif turi" style="margin-bottom:12px"><button type="button" data-a="tmode" data-v="flat" class="${t.mode!='tier'?'on':''}" aria-pressed="${t.mode!='tier'}">Yagona narx</button><button type="button" data-a="tmode" data-v="tier" class="${t.mode=='tier'?'on':''}" aria-pressed="${t.mode=='tier'}">Blokli (pog‘onali)</button></div>
 ${t.mode!='tier'?`<div class="el-fm"><label class="f">1 kVt·soat narxi, so‘m<input type="text" inputmode="decimal" data-f="tar" data-k="flat" value="${esc(num(+t.flat))}"></label><label class="f">Qat’iy oylik to‘lov, so‘m<input type="text" inputmode="decimal" data-f="tar" data-k="fee" value="${esc(num(+t.fee||0))}"></label></div>`:
 `<p class="muted small" style="margin-top:0">Har bir blok: “shu miqdorgacha” (kVt·soat oyiga) va narxi. Oxirgi blokdan ortig‘i — “undan ko‘pi” narxida.</p>
 ${tiers.map((x,i)=>`<div class="el-tier"><label class="f">${i+1}-blok: ${i?num(+tiers[i-1].upto)+' dan ':'0 dan '} … gacha, kVt·soat<input type="text" inputmode="decimal" data-f="tier" data-i="${i}" data-k="upto" value="${esc(num(+x.upto))}"></label><label class="f">Narxi, so‘m<input type="text" inputmode="decimal" data-f="tier" data-i="${i}" data-k="p" value="${esc(num(+x.p))}"></label><button type="button" class="x" data-a="tdel" data-i="${i}" aria-label="${i+1}-blokni o‘chirish">×</button></div>`).join('')}
 <div class="el-tier"><label class="f">${tiers.length?num(+tiers[tiers.length-1].upto)+' dan ko‘pi':'Har qanday sarf'}<input type="text" disabled value="—" aria-label="Chegara yo‘q"></label><label class="f">Narxi, so‘m<input type="text" inputmode="decimal" data-f="tar" data-k="last" value="${esc(num(+t.last))}"></label><span></span></div>
 <div class="row tight" style="margin-bottom:12px"><button type="button" class="ghost sm" data-a="tadd">+ Blok</button><label class="ck" style="min-height:36px"><input type="checkbox" data-f="whole"${t.whole?' checked':''}>Butun sarf yetgan blok narxida hisoblansin</label></div>
 <div class="el-fm"><label class="f">Qat’iy oylik to‘lov, so‘m<input type="text" inputmode="decimal" data-f="tar" data-k="fee" value="${esc(num(+t.fee||0))}"></label></div>`}
 <h3>Turli sarfda oylik to‘lov</h3><div class="scroll"><table><tr><th class="n">kVt·soat/oy</th><th class="n">To‘lov</th><th class="n">O‘rtacha 1 kVt·soat</th></tr>${ex.map(k=>{const c=cost(k,t);return`<tr><td class="n">${num(k)}</td><td class="n">${som(c)}</td><td class="n">${som(c/k)}</td></tr>`}).join('')}<tr><td class="n"><b>${num(s.m,1)}</b> (sizniki)</td><td class="n"><b>${som(cost(s.m,t))}</b></td><td class="n">${s.m?som(cost(s.m,t)/s.m):'—'}</td></tr></table></div>
 <div class="row tight" style="margin-top:12px"><button type="button" class="ghost sm" data-a="treset">Namuna qiymatlarga qaytarish</button></div>`}

/* ---------- Hisoblagich ---------- */
function vMeter(){const T=T0();const M=st.meters.slice().sort((a,b)=>a.d<b.d?-1:1);const I=intervals(M);const BM=byMonth(M).slice(-12);const s=sums(st.apps);const r=readAvg(M,3);
 const mx=Math.max(1,s.m,...BM.map(x=>x.full?x.kwh:x.est));const last=M[M.length-1];
 const diff=r!=null&&s.m?(r-s.m)/s.m*100:null;
 return`<div class="box" style="margin-bottom:14px"><h3 style="margin:0 0 8px">Yangi ko‘rsatkich</h3><div class="row"><label class="f" style="flex:1 1 140px">Sana<input type="date" id="el-md" value="${ds(T)}"></label><label class="f" style="flex:1 1 160px">Hisoblagichdagi son, kVt·soat<input type="text" inputmode="decimal" id="el-mv" placeholder="${last?esc(num(last.v)):'masalan, 12 480'}"></label><button type="button" data-a="madd" style="align-self:flex-end">Yozish</button></div>${last?`<p class="muted small" style="margin:6px 0 0">Oxirgisi: ${num(last.v)} (${fdate(pd(last.d))}, ${dayDiff(pd(last.d),T)} kun oldin)</p>`:''}</div>
 ${diff!=null?`<div class="${Math.abs(diff)>20?'el-note':'box'}" style="margin-bottom:14px">Hisoblagich bo‘yicha o‘rtacha <b>${kw(r)}</b>/oy, ro‘yxat bo‘yicha hisob <b>${kw(s.m)}</b>/oy — farq <b>${(diff>0?'+':'')+num(diff,0)} %</b>. ${diff>20?'Ro‘yxatda hisobga olinmagan jihozlar bor yoki ishlash soatlari kam ko‘rsatilgan bo‘lishi mumkin.':diff<-20?'Ehtimol, ba’zi jihozlarning soatlari ko‘p ko‘rsatilgan yoki mavsumiy farq (konditsioner, isitgich).':'Hisob haqiqatga yaqin.'}</div>`:''}
 ${BM.length?`<h3>Oylar bo‘yicha sarf</h3><div class="el-hb" role="img" aria-label="Oylik sarf diagrammasi">${s.m?`<div class="ln" style="bottom:calc(${(s.m/mx*100).toFixed(1)}% * (150/170) + 20px)" title="Hisob: ${esc(kw(s.m))}"></div>`:''}${BM.map(x=>{const v=x.full?x.kwh:x.est;return`<div title="${esc(cap(OYLAR[+x.ym.slice(5)-1])+' '+x.ym.slice(0,4)+': '+kw(x.kwh)+(x.full?'':' ('+x.days+' kunlik, oyga keltirilsa '+kw(x.est)+')'))}"><i class="${x.full?'':'part'}" style="height:${(v/mx*100*150/170).toFixed(1)}%"></i><span>${OYLAR[+x.ym.slice(5)-1].slice(0,3)}</span></div>`}).join('')}</div><p class="muted small">Ko‘rsatkichlar orasidagi sarf kunlarga teng taqsimlangan. Och ustun — oy to‘liq emas (oyga keltirilgan). Uzuq chiziq — ro‘yxat bo‘yicha hisob.</p>`:''}
 <h3>Ko‘rsatkichlar</h3>${M.length?`<div class="scroll"><table><tr><th>Sana</th><th class="n">Ko‘rsatkich</th><th class="n">Sarf</th><th class="n">Kunlar</th><th class="n">Kuniga</th><th class="n">To‘lov (taxminiy)</th><th></th></tr>${M.slice().reverse().map(m=>{const x=I.find(i=>i.to==m.d);return`<tr><td>${fdate(pd(m.d))}</td><td class="n">${num(m.v)}</td><td class="n ${x&&x.bad?'bad':''}">${x?num(x.kwh,1):'—'}</td><td class="n">${x?x.days:'—'}</td><td class="n">${x&&!x.bad?num(x.perDay,2):'—'}</td><td class="n">${x&&!x.bad?som(cost(x.perMonth,st.tariff)*x.days/MD):'—'}</td><td><button type="button" class="x" data-a="mdel" data-id="${m.id}" aria-label="${fdate(pd(m.d))} ko‘rsatkichini o‘chirish">×</button></td></tr>`}).join('')}</table></div>`:'<div class="empty">Hali ko‘rsatkich yo‘q. Har oy bir xil kunda hisoblagichdagi sonni yozib boring.</div>'}`}

/* ---------- Quyosh paneli ---------- */
function vSolar(){const o=st.solar;const s=sums(st.apps);const r=solar(o,s.m,st.tariff);const mx=Math.max(1,...r.months,s.m);
 const f=(k,l,h)=>`<label class="f">${l}${h?`<span class="hint">${h}</span>`:''}<input type="text" inputmode="decimal" data-f="sol" data-k="${k}" value="${esc(num(+o[k]))}"></label>`;
 return`<div class="el-note"><b>Taxminiy hisob.</b> Haqiqiy ishlab chiqarish panel yo‘nalishi, soya, chang, harorat va inverterga bog‘liq. Aniq loyiha uchun mutaxassisga murojaat qiling.</div>
 <div class="el-fm">${f('pw','Bitta panel quvvati, Vt')}${f('n','Panellar soni')}${f('sun','Quyosh soatlari (kuniga, o‘rtacha)','O‘zbekistonda yillik o‘rtacha 4–6')}${f('eff','Tizim samaradorligi, %','Odatda 75–85')}${f('ppw','1 Vt tizim narxi, so‘m','Namuna — o‘zingiz kiriting')}</div>
 <div class="el-st"><div class="stat hi"><small>Tizim quvvati</small><b>${num(r.kwp,2)} kVt</b><small>${num(+o.n||0)} × ${num(+o.pw||0)} Vt</small></div><div class="stat"><small>Ishlab chiqarish</small><b>${kw(r.m)}</b><small>oyiga · kuniga ${kw(r.day)}</small></div><div class="stat"><small>Sarfingizni qoplaydi</small><b>${num(r.cover,0)} %</b><small>${r.extra>0?'ortiqcha '+kw(r.extra):'hisob: '+kw(s.m)}</small></div><div class="stat"><small>Tejam</small><b>${som(r.sav)}</b><small>oyiga · yiliga ${som(r.savY)}</small></div></div>
 <p class="small">Tizim narxi (taxminan): <b>${som(r.sys)}</b>${r.pb!=null?` · o‘zini qoplash muddati: <b>${num(r.pb,1)} yil</b>`:''}.${r.extra>0?' Ortiqcha elektrni tarmoqqa sotish imkoniyati bu hisobga kiritilmagan.':''}</p>
 <h3>Oylar bo‘yicha (taxminiy)</h3><div class="el-hb" role="img" aria-label="Oylar bo‘yicha quyosh energiyasi">${r.months.map((v,i)=>`<div title="${esc(cap(OYLAR[i])+': '+kw(v))}"><i style="height:${(v/mx*100*150/170).toFixed(1)}%;background:var(--warn)"></i><span>${OYLAR[i].slice(0,3)}</span></div>`).join('')}</div>
 <p class="muted small">Yozda qishga qaraganda 2–3 baravar ko‘p ishlab chiqaradi.</p>`}

/* ---------- amallar ---------- */
function liveUpd(id){const a=app_(id);const r=$('el-r-'+id);if(a&&r)r.textContent=resTxt(a);sumBar()}
async function customAdd(){const r=await modal('Boshqa jihoz',`<div class="el-fm" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px"><label class="f">Nomi<input name="n" placeholder="masalan, Akvarium nasosi"></label><label class="f">Quvvat, Vt<input name="w" inputmode="decimal" value="100"></label><label class="f">Soni<input name="q" inputmode="decimal" value="1"></label><label class="f">Soat/kun<input name="h" inputmode="decimal" value="1"></label><label class="f">Kun/hafta<input name="dw" inputmode="decimal" value="7"></label><label class="f">Kutish, Vt<input name="sb" inputmode="decimal" value="0"></label></div>`,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Qo‘shish',value:m=>{const g=k=>m.querySelector('[name="'+k+'"]').value;return{n:g('n'),w:g('w'),q:g('q'),h:g('h'),dw:g('dw'),sb:g('sb')}}}],{enter:true});
 if(!r)return;const w=pnum(r.w);if(!r.n||!(w>=0)){toast('Nomi va quvvatini kiriting');return}const sn=snap();st.apps.push(mk('',{k:'custom',name:r.n,w,qty:Math.max(0,pnum(r.q)||1),h:clamp(pnum(r.h)||0,0,24),dw:clamp(pnum(r.dw)||0,0,7),sb:Math.max(0,pnum(r.sb)||0)}));save();render();undoT('“'+r.n+'” qo‘shildi',sn)}
async function onClick(e){const tb=e.target.closest('[data-tab]');if(tb){setTab(tb.dataset.tab);return}
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;const T=T0();
 if(a=='tab'){setTab(b.dataset.v);const i=$('el-mv');if(i&&i.focus)i.focus();return}
 if(a=='padd'){const k=st.ui.add||'muzlatgich';const sn=snap();const x=mk(k);st.apps.push(x);save();render();undoT('“'+x.name+'” qo‘shildi',sn);return}
 if(a=='cadd')return customAdd();
 if(a=='del'){const x=app_(b.dataset.id);if(!x)return;const sn=snap();st.apps=st.apps.filter(y=>y!==x);save();render();undoT('“'+x.name+'” o‘chirildi',sn);return}
 if(a=='allon'){const sn=snap();st.apps.forEach(x=>x.on=true);save();render();undoT('Hammasi hisobga olindi',sn);return}
 if(a=='clear'){if(!await confirmBox('Barcha jihozlar ro‘yxatdan o‘chirilsinmi?','Tozalash',true))return;const sn=snap();st.apps=[];save();render();undoT('Ro‘yxat tozalandi',sn);return}
 if(a=='tmode'){const sn=snap();st.tariff.mode=b.dataset.v;st.tariff.sample=false;save();render();undoT('Tarif turi o‘zgardi',sn);return}
 if(a=='tadd'){const t=st.tariff;const lastU=t.tiers.length?+t.tiers[t.tiers.length-1].upto:0;t.tiers.push({upto:lastU+200,p:+t.last||1000});t.sample=false;save();render();return}
 if(a=='tdel'){const sn=snap();st.tariff.tiers.splice(+b.dataset.i,1);st.tariff.sample=false;save();render();undoT('Blok o‘chirildi',sn);return}
 if(a=='treset'){const sn=snap();st.tariff=base().tariff;save();render();undoT('Namuna tarif tiklandi',sn);return}
 if(a=='madd'){const d=($('el-md')||{}).value||ds(T);const v=pnum(($('el-mv')||{}).value);if(!/^\d{4}-\d\d-\d\d$/.test(d)||!(v>=0)){toast('Sana va ko‘rsatkichni to‘g‘ri kiriting');return}
  const M=st.meters.slice().sort((x,y)=>x.d<y.d?-1:1);const prev=M.filter(m=>m.d<d).pop(),next=M.find(m=>m.d>d);if(prev&&v<prev.v){toast('Ko‘rsatkich oldingisidan ('+num(prev.v)+') kichik bo‘lmasligi kerak');return}if(next&&v>next.v){toast('Ko‘rsatkich keyingisidan ('+num(next.v)+') katta bo‘lmasligi kerak');return}
  const sn=snap();st.meters=st.meters.filter(m=>m.d!=d);st.meters.push({id:uid(),d,v});save();render();const x=intervals(st.meters).find(i=>i.to==d);undoT(x?'Yozildi: '+kw(x.kwh)+' ('+num(x.days)+' kunda)':'Ko‘rsatkich yozildi',sn);return}
 if(a=='mdel'){const sn=snap();st.meters=st.meters.filter(m=>m.id!=b.dataset.id);save();render();undoT('Ko‘rsatkich o‘chirildi',sn);return}}
/* qayta chizishda fokusni saqlash (Tab bilan keyingi maydonga o‘tganda) */
function keepRender(){setTimeout(()=>{const ae=document.activeElement;const d=ae&&ae.dataset&&el.contains(ae)?Object.assign({},ae.dataset):null;render();if(d&&d.f){let q='[data-f="'+d.f+'"]';['id','k','i'].forEach(k=>{if(d[k]!=null)q+='[data-'+k+'="'+d[k]+'"]'});const n=el.querySelector(q);if(n&&n.focus)n.focus()}},0)}
function onChange(e){const t=e.target,f=t.dataset&&t.dataset.f;if(!f)return;
 if(f=='add'){st.ui.add=t.value;save();return}
 if(f=='on'){const a=app_(t.dataset.id);if(a){a.on=!!t.checked;save();keepRender()}return}
 if(f=='ap'){keepRender();return}
 if(f=='acDeg'){st.ui.acDeg=+t.value||1;save();render();return}
 if(f=='ledPrice'){st.ui.ledPrice=Math.max(0,pnum(t.value)||0);save();render();return}
 if(f=='tar'){const v=pnum(t.value);if(!(v>=0)){toast('Qiymatni to‘g‘ri kiriting');render();return}st.tariff[t.dataset.k]=v;st.tariff.sample=false;save();keepRender();return}
 if(f=='tier'){const v=pnum(t.value);const x=st.tariff.tiers[+t.dataset.i];if(!x)return;if(!(v>=0)){toast('Qiymatni to‘g‘ri kiriting');render();return}x[t.dataset.k]=v;st.tariff.tiers.sort((p,q)=>p.upto-q.upto);st.tariff.sample=false;save();keepRender();return}
 if(f=='whole'){st.tariff.whole=!!t.checked;st.tariff.sample=false;save();render();return}
 if(f=='sol'){const v=pnum(t.value);if(v>=0){st.solar[t.dataset.k]=t.dataset.k=='eff'?clamp(v,0,100):v;save();keepRender()}else{toast('Qiymatni to‘g‘ri kiriting');render()}return}}
function onInput(e){const t=e.target;if(!t.dataset||t.dataset.f!='ap')return;const a=app_(t.dataset.id);if(!a)return;const k=t.dataset.k;
 if(k=='name'){a.name=t.value;save();return}const v=pnum(t.value);if(!(v>=0))return;a[k]=k=='h'?clamp(v,0,24):k=='dw'?clamp(v,0,7):v;save();liveUpd(a.id)}
function onKey(e){if(!el||el.hidden)return;const tg=e.target||{};if(/INPUT|TEXTAREA|SELECT/.test(tg.tagName||'')||tg.isContentEditable)return;if(document.querySelector('.modal'))return;if(e.ctrlKey||e.metaKey||e.altKey)return;
 const k=(e.key||'').toLowerCase();if(k=='n'||k=='+'){e.preventDefault();customAdd()}else if(k=='m'){e.preventDefault();setTab('hisoblagich');const i=$('el-mv');if(i&&i.focus)i.focus()}}

FI.app(K,{
 init,
 onShow(){if(!el)return;st=load();render();if(!keyOn){document.addEventListener('keydown',onKey);keyOn=true}},
 onHide(){if(keyOn){document.removeEventListener('keydown',onKey);keyOn=false}},
 summary(){const s=load();const m=sums(s.apps).m;if(!s.apps.length)return{value:'—',label:'jihoz qo‘shilmagan'};const r=readAvg(s.meters,3);
  return{value:som(cost(m,s.tariff))+' / oy',label:kw(m)+' oyiga'+(r!=null?' · hisoblagich: '+kw(r):'')}},
 _t:{dayParts,dayKwh,sums,cost,tierBreak,marginal,breakdown,scenarios,allScen,intervals,byMonth,readAvg,solar,PRE,LEDEQ,SUNF,seed,fix,MD}
});
})();
