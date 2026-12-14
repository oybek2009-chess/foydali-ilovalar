/* ====== Ijara daftari ====== */
(function(){'use strict';
const {S,$,esc,pad,ds,pd,addD,addM,dayDiff,num,som,pnum,uid,fdate,fshort,OYLAR,PAL,toast,modal,confirmBox,copy}=FI;
const K='ijara';
const r2=x=>Math.round(x*100)/100;
const CURS=['UZS','USD','EUR'];
const RATES0={USD:12800,EUR:13900};
const fmtC=(a,c)=>!c||c=='UZS'?som(a):num(r2(a))+' '+c;
const toSom=(a,c,R)=>!c||c=='UZS'?(+a||0):(+a||0)*(+((R||{})[c])||0);
const PTYPES=[['kvartira','Kvartira'],['uy','Hovli / uy'],['xona','Xona'],['dokon','Do‘kon'],['ofis','Ofis'],['ombor','Ombor / garaj'],['boshqa','Boshqa']];
const ptname=k=>(PTYPES.find(p=>p[0]==k)||PTYPES[PTYPES.length-1])[1];
const UTIL=[['tenant','Ijarachi o‘zi to‘laydi'],['incl','Ijara haqiga kiritilgan'],['meter','Hisoblagich bo‘yicha (men hisoblayman)']];
const utname=k=>(UTIL.find(u=>u[0]==k)||UTIL[0])[1];
const MKIND=[['svet','Elektr','kVt·soat'],['gaz','Gaz','m³'],['suv','Sovuq suv','m³'],['issiq','Issiq suv / isitish','m³'],['chiqindi','Chiqindi','oy'],['boshqa','Boshqa','birlik']];
const mk=k=>MKIND.find(m=>m[0]==k)||MKIND[MKIND.length-1];
const ECATS=[['tamir','Ta’mir'],['soliq','Soliq'],['kommunal','Kommunal (o‘zim to‘ladim)'],['jihoz','Jihoz va mebel'],['sugurta','Sug‘urta'],['vositachi','Rieltor / vositachi'],['boshqa','Boshqa']];
const ecname=k=>(ECATS.find(c=>c[0]==k)||ECATS[ECATS.length-1])[1];
const ST={paid:'To‘langan',part:'Qisman',over:'Muddati o‘tgan',wait:'Kutilmoqda'};
const ym=d=>d.getFullYear()+'-'+pad(d.getMonth()+1);
const ymName=s=>{const [y,m]=s.split('-').map(Number);return OYLAR[m-1]+' '+y};

/* ---------- sof funksiyalar ---------- */
const T0=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
/* oylik hisoblar: har oy to‘lov kunida (31 → oy oxiri), birinchi oy — boshlanish sanasidan oldin emas */
/* ijara narxi tarixi: hist=[{to:'YYYY-MM',rent}] — shu oygacha (shu oy ham) eski narx */
function rentAt(ls,ym){const h=(ls.hist||[]).slice().sort((a,b)=>a.to<b.to?-1:1);for(const x of h)if(ym<=x.to)return+x.rent;return+ls.rent}
function charges(ls,upto){if(!ls||!ls.start||!(+ls.rent>0))return[];const s=pd(ls.start);const end=ls.end?pd(ls.end):null;const out=[];let y=s.getFullYear(),m=s.getMonth();const day=Math.min(31,Math.max(1,Math.round(+ls.due||1)));
 for(let i=0;i<600;i++){const dim=new Date(y,m+1,0).getDate();let due=new Date(y,m,Math.min(day,dim));if(i==0&&due<s)due=new Date(s);
  if(due>upto||(end&&due>end))break;out.push({ym:y+'-'+pad(m+1),due:ds(due),amt:rentAt(ls,y+'-'+pad(m+1))});m++;if(m>11){m=0;y++}}
 return out}
/* to‘lovlarni eng eski qarzdan boshlab taqsimlash */
function allocate(chs,pays,T){T=T||T0();const pool=(pays||[]).filter(p=>(p.kind||'rent')=='rent').slice().sort((a,b)=>a.d.localeCompare(b.d)).map(p=>({d:p.d,left:+p.a||0}));
 const rows=chs.map(c=>{let need=c.amt,paid=0,last='';for(const p of pool){if(need<=0.004)break;if(p.left<=0.004)continue;const x=Math.min(need,p.left);p.left=r2(p.left-x);need=r2(need-x);paid=r2(paid+x);last=p.d}
  const due=pd(c.due);let st,late=0;
  if(need<=0.004){st='paid';late=Math.max(0,dayDiff(due,pd(last)))}
  else if(due<T){st=paid>0?'part':'over';late=dayDiff(due,T)}
  else st=paid>0?'part':'wait';
  return Object.assign({},c,{paid,left:need<=0.004?0:need,st,late,last,over:need>0.004&&due<T})});
 const debt=r2(rows.filter(r=>r.over).reduce((a,r)=>a+r.left,0));const credit=r2(pool.reduce((a,p)=>a+p.left,0));
 return{rows,debt,credit,overN:rows.filter(r=>r.over).length,maxLate:rows.filter(r=>r.over).reduce((a,r)=>Math.max(a,r.late),0)}}
/* shartnoma holati */
function leaseState(ls,T){T=T||T0();if(ls.closed)return{k:'closed',t:'Yopilgan'};if(!ls.end)return{k:'ok',t:'Muddatsiz'};const d=dayDiff(T,pd(ls.end));
 return d<0?{k:'bad',t:'Shartnoma '+(-d)+' kun oldin tugagan',d}:d<=30?{k:'warn',t:'Shartnoma '+d+' kunda tugaydi',d}:{k:'ok',t:d+' kun qoldi',d}}
/* keyingi to‘lov */
function nextDue(ls,pays,T){T=T||T0();const A=allocate(charges(ls,addM(T,2)),pays,T);const r=A.rows.find(x=>x.left>0&&pd(x.due)>=T);return{row:r||null,debt:A.debt,credit:A.credit}}
/* hisoblagich summasi */
const meterAmt=m=>r2(Math.max(0,(+m.cur||0)-(+m.prev||0))*(+m.tariff||0)+(+m.fixed||0));
/* bandlik: yil ichida ijarada bo‘lgan kunlar ulushi */
function occupancy(leases,pid,year,T){T=T||T0();const a=new Date(year,0,1),b0=new Date(year,11,31);const b=b0<T?b0:T;if(b<a)return{days:0,tot:0,pct:0};
 const iv=leases.filter(l=>l.pid==pid&&l.start).map(l=>{const s=pd(l.start);let e=l.end?pd(l.end):b;if(l.closed&&l.closedD)e=pd(l.closedD)<e?pd(l.closedD):e;return[s<a?a:s,e>b?b:e]}).filter(x=>x[0]<=x[1]).sort((x,y)=>x[0]-y[0]);
 let days=0,cs=null,ce=null;iv.forEach(([s,e])=>{if(!cs){cs=s;ce=e;return}if(s<=addD(ce,1)){if(e>ce)ce=e}else{days+=dayDiff(cs,ce)+1;cs=s;ce=e}});if(cs)days+=dayDiff(cs,ce)+1;
 const tot=dayDiff(a,b)+1;return{days,tot,pct:tot?Math.round(days/tot*100):0}}
/* yillik hisobot (so‘mda) */
function yearReport(st,year,R,T){R=R||st.rates;const y=String(year);const out=st.props.map(p=>{const L=st.leases.filter(l=>l.pid==p.id).map(l=>l.id);
  const inc=st.pays.filter(x=>L.includes(x.lid)&&x.d.slice(0,4)==y&&x.kind!='dep').reduce((a,x)=>{const l=st.leases.find(q=>q.id==x.lid);return a+toSom(x.a,l?l.cur:'UZS',R)},0);
  const util=st.meters.filter(m=>L.includes(m.lid)&&m.paid&&(m.paidD||m.d).slice(0,4)==y).reduce((a,m)=>a+meterAmt(m),0);
  const exp=st.exps.filter(e=>e.pid==p.id&&e.d.slice(0,4)==y).reduce((a,e)=>a+(+e.a||0),0);
  return{p,inc,util,exp,net:inc+util-exp,occ:occupancy(st.leases,p.id,year,T)}});
 const tot=out.reduce((a,x)=>({inc:a.inc+x.inc,util:a.util+x.util,exp:a.exp+x.exp,net:a.net+x.net}),{inc:0,util:0,exp:0,net:0});return{rows:out,tot}}
function monthly(st,year,R){const m=Array(12).fill(0);st.pays.forEach(x=>{if(x.kind=='dep'||x.d.slice(0,4)!=String(year))return;const l=st.leases.find(q=>q.id==x.lid);m[+x.d.slice(5,7)-1]+=toSom(x.a,l?l.cur:'UZS',R)});return m}
/* eslatma matni */
function remindText(o){const{name,rows,cur,tone,pay}=o;const L=rows.filter(r=>r.left>0);const sum=L.reduce((a,r)=>a+r.left,0);const months=L.map(r=>ymName(r.ym)).join(', ');
 const first=L[0];const late=first?Math.max(0,first.late):0;const amt=fmtC(sum,cur);const how=pay?' To‘lov uchun: '+pay+'.':'';
 if(!L.length)return`Assalomu alaykum, ${name}! Ijara bo‘yicha qarzdorlik yo‘q. O‘z vaqtida to‘laganingiz uchun rahmat!`;
 if(tone=='qisqa')return`${name}, salom! Ijara haqi: ${amt} (${months}).${how} Rahmat!`;
 if(tone=='rasmiy')return`Hurmatli ${name}! Ijara shartnomasi bo‘yicha ${months} uchun ${amt} miqdorida to‘lanmagan summa mavjud${late?' (to‘lov muddati '+late+' kun o‘tgan)':''}. Iltimos, to‘lovni yaqin kunlarda amalga oshiring.${how} Hurmat bilan.`;
 return`Assalomu alaykum, ${name}! Yaxshimisiz? Bezovta qilganim uchun uzr. ${months} uchun ijara haqi — ${amt} hali tushmaganini eslatib qo‘ymoqchi edim${late?' (muddat '+fdate(pd(first.due))+' edi)':''}. Imkoniyatingiz bo‘lganda to‘lab qo‘ysangiz, minnatdor bo‘lardim.${how} Rahmat!`}

/* ---------- ma’lumot ---------- */
function base(){return{v:1,mode:'land',rates:Object.assign({},RATES0),props:[],leases:[],pays:[],meters:[],exps:[],ten:{landlord:'',phone:'',addr:'',rent:0,cur:'UZS',due:1,start:'',end:'',dep:0,util:'tenant',note:'',card:'',pays:[]},ui:{tab:'umumiy',ttab:'ijaram',lid:'',year:new Date().getFullYear(),tone:'muloyim',pay:''}}}
function seed(){const s=base(),T=T0();const P=(name,type,addr,note)=>{const p={id:uid(),name,type,addr,note:note||''};s.props.push(p);return p.id};
 const p1=P('Chilonzor, 2 xonali kvartira','kvartira','Chilonzor 9-mavze, 14-uy, 23-xonadon','3-qavat, mebel bilan'),p2=P('Bozor yonidagi do‘kon','dokon','Farhod bozori, 2-qator','18 m²'),p3=P('Yunusobod hovli','uy','Yunusobod 4-mavze','Hozir bo‘sh');
 const L=(pid,tenant,phone,start,end,rent,cur,dep,due,util,note,closed)=>{const l={id:uid(),pid,tenant,phone,start:ds(start),end:end?ds(end):'',rent,cur,dep,depSt:closed?'returned':'held',due,util,note:note||'',closed:!!closed,closedD:closed&&end?ds(end):''};s.leases.push(l);return l};
 const s1=new Date(T.getFullYear(),T.getMonth()-8,10);const l1=L(p1,'Sardor Aliyev','+998 90 123 45 67',s1,addD(addM(s1,12),-1),4000000,'UZS',4000000,10,'tenant','Oila, 3 kishi');
 const s2=new Date(T.getFullYear(),T.getMonth()-13,1);const l2=L(p2,'Gulnora Karimova (YaTT)','+998 93 765 43 21',s2,addD(T,20),300,'USD',300,31,'meter','Kiyim do‘koni');
 const s3=new Date(T.getFullYear()-1,T.getMonth()-3,5);L(p3,'Bekzod Rasulov','+998 97 111 00 22',s3,new Date(T.getFullYear(),T.getMonth()-2,4),5500000,'UZS',5000000,5,'incl','',true);
 const l3=s.leases[2];
 const payAll=(l,skipLast,lateF)=>{const ch=charges(l,T);ch.forEach((c,i)=>{const n=ch.length;if(i>=n-skipLast)return;const lt=lateF?lateF(i):0;s.pays.push({id:uid(),lid:l.id,d:ds(addD(pd(c.due),lt)),a:c.amt,kind:'rent',note:i%3==0?'Click orqali':'Naqd'})})};
 payAll(l1,2,i=>i==3?6:0);const ch1=charges(l1,T);if(ch1.length>=2)s.pays.push({id:uid(),lid:l1.id,d:ds(addD(pd(ch1[ch1.length-2].due),3)),a:2000000,kind:'rent',note:'Qisman, qolganini keyinroq'});
 payAll(l2,0,i=>i%4==1?4:0);payAll(l3,0);s.pays.push({id:uid(),lid:l1.id,d:ds(s1),a:4000000,kind:'dep',note:'Zalog'});
 const M=(l,kind,d,prev,cur,tariff,paid)=>s.meters.push({id:uid(),lid:l.id,kind,d:ds(d),prev,cur,tariff,fixed:0,paid,paidD:paid?ds(addD(d,3)):''});
 M(l2,'svet',addM(T,-2),12400,12730,1000,true);M(l2,'svet',addM(T,-1),12730,13105,1000,true);M(l2,'svet',addD(T,-3),13105,13490,1000,false);
 const E=(pid,cat,a,d,note)=>s.exps.push({id:uid(),pid,cat,a,d:ds(d),note:note||''});
 E(p1,'tamir',1500000,addM(T,-5),'Oshxona krani va rozetkalar');E(p1,'soliq',1200000,addM(T,-3),'Ijara daromadidan soliq');E(p3,'tamir',3800000,addM(T,-1),'Bo‘yoq, yangi ijarachiga tayyorlash');E(p2,'soliq',900000,addM(T,-4),'');
 s.ten={landlord:'Rustam aka',phone:'+998 90 000 11 22',addr:'Mirzo Ulug‘bek, Buyuk Ipak yo‘li 120-uy, 45-xonadon',rent:3500000,cur:'UZS',due:5,start:ds(new Date(T.getFullYear(),T.getMonth()-4,5)),end:ds(new Date(T.getFullYear(),T.getMonth()+8,4)),dep:3500000,util:'tenant',note:'Kommunalni o‘zim to‘layman',card:'',pays:[]};
 charges(s.ten,T).forEach((c,i,a)=>{if(i<a.length-1)s.ten.pays.push({id:uid(),d:ds(addD(pd(c.due),i==1?2:0)),a:c.amt,kind:'rent',rec:i!=2,note:i==2?'Kvitansiya olinmadi':'Karta orqali'})});
 s.ui.lid=l1.id;return s}
function fix(s){const b=base();if(!s||typeof s!='object')return b;['props','leases','pays','meters','exps'].forEach(k=>{if(!Array.isArray(s[k]))s[k]=[]});s.rates=Object.assign({},RATES0,s.rates||{});s.ten=Object.assign(b.ten,s.ten||{});if(!Array.isArray(s.ten.pays))s.ten.pays=[];s.ui=Object.assign(b.ui,s.ui||{});s.mode=s.mode=='ten'?'ten':'land';
 s.leases.forEach(l=>{l.cur=CURS.includes(l.cur)?l.cur:'UZS';l.rent=+l.rent||0;l.due=Math.min(31,Math.max(1,Math.round(+l.due||1)))});s.pays=s.pays.filter(p=>p&&p.d);
 if(!s.leases.some(l=>l.id==s.ui.lid))s.ui.lid=(s.leases.find(l=>!l.closed)||s.leases[0]||{}).id||'';return s}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=seed();S.set(K,n);return n}

/* ---------- ilova ---------- */
let st,el;
const save=()=>S.set(K,st);
const snap=()=>JSON.stringify(st);
const restore=s=>{st=fix(JSON.parse(s));save();render()};
const undoT=(m,sn)=>toast(m,{undo:()=>restore(sn)});
const prop=id=>st.props.find(p=>p.id==id)||{id,name:'Noma’lum mulk',type:'boshqa'};
const lease=id=>st.leases.find(l=>l.id==id);
const lpays=l=>st.pays.filter(p=>p.lid==l.id);
const statusOf=(l,T)=>allocate(charges(l,addM(T||T0(),1)),lpays(l),T);
const TABS_L=[['umumiy','Umumiy'],['mulk','Mulk va ijarachilar'],['tolov','To‘lovlar'],['kommunal','Kommunal'],['xarajat','Xarajatlar'],['hisobot','Hisobot']];
const TABS_T=[['ijaram','Mening ijaram'],['tolovlar','To‘lovlarim'],['shartnoma','Shartnoma va uy egasi']];

const CSS=`<style>
#ijara .ij-top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:12px}
#ijara .ij-tabs{margin-bottom:14px;flex-wrap:wrap;max-width:100%}#ijara .ij-tabs button{flex:none}
#ijara .ij-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px;margin-bottom:14px}
#ijara .ij-st .stat b{font-size:clamp(17px,2vw,22px)}
#ijara .ij-b{display:inline-block;border-radius:20px;padding:1px 9px;font-size:12.5px;font-weight:600;background:var(--soft);color:var(--mut);white-space:nowrap}
#ijara .ij-b.paid,#ijara .ij-b.ok{background:color-mix(in srgb,var(--ok) 15%,transparent);color:var(--ok)}
#ijara .ij-b.over,#ijara .ij-b.bad{background:color-mix(in srgb,var(--bad) 14%,transparent);color:var(--bad)}
#ijara .ij-b.part,#ijara .ij-b.warn{background:color-mix(in srgb,var(--warn) 18%,transparent);color:var(--warn)}
#ijara .ij-warn{border-left:4px solid var(--warn);background:var(--soft);border-radius:10px;padding:8px 12px;margin:0 0 8px;font-size:14px;display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;justify-content:space-between}
#ijara .ij-warn.bad{border-color:var(--bad)}
#ijara .ij-pr{border:1px solid var(--line);border-left:6px solid var(--pc,var(--acc));border-radius:var(--r);padding:12px 14px;margin-bottom:12px}
#ijara .ij-pr h3{margin:0;font-size:18px}
#ijara .ij-ls{background:var(--soft);border-radius:12px;padding:10px 12px;margin-top:10px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px}
#ijara .ij-ls small{color:var(--mut);font-size:13px}
#ijara .ij-ls .ij-la{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px}
#ijara .ij-am{text-align:right;font-variant-numeric:tabular-nums}
#ijara .ij-row{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)}
#ijara .ij-row .ij-rn{flex:1 1 200px;min-width:0}#ijara .ij-row small{color:var(--mut);display:block;font-size:13px}
#ijara .ij-sel{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}#ijara .ij-sel select{flex:1 1 220px;width:auto}
#ijara .ij-out{white-space:pre-wrap;background:var(--soft);border-radius:12px;padding:12px;font-size:15px;overflow-wrap:anywhere}
#ijara .ij-big{font-size:clamp(28px,6vw,44px);font-weight:700;line-height:1.05;font-variant-numeric:tabular-nums;color:var(--acc2)}
#ijara tr.ij-over td{background:color-mix(in srgb,var(--bad) 7%,transparent)}
#ijara .ij-rt{display:flex;flex-wrap:wrap;gap:10px}#ijara .ij-rt label{flex:1 1 140px}
.ij-fm{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px}.ij-fm .ij-w{grid-column:1/-1}
</style>`;

function fld(f,v){const id='ij-f-'+f.k;const val=v==null?'':v;let inp;
 if(f.t=='select')inp=`<select id="${id}" name="${f.k}">${f.o.map(([a,b])=>`<option value="${esc(a)}"${String(a)==String(val)?' selected':''}>${esc(b)}</option>`).join('')}</select>`;
 else if(f.t=='area')inp=`<textarea id="${id}" name="${f.k}" placeholder="${esc(f.ph||'')}" style="min-height:80px">${esc(val)}</textarea>`;
 else if(f.t=='check')return`<label class="ck${f.w?' ij-w':''}"><input type="checkbox" id="${id}" name="${f.k}"${val?' checked':''}>${esc(f.l)}</label>`;
 else inp=`<input id="${id}" name="${f.k}" type="${f.t=='num'?'text':f.t||'text'}"${f.t=='num'?' inputmode="decimal"':''} value="${esc(val)}" placeholder="${esc(f.ph||'')}" autocomplete="off">`;
 return`<label class="f${f.w?' ij-w':''}" for="${id}">${esc(f.l)}${inp}</label>`}
function form(title,fields,v,opt){v=v||{};opt=opt||{};const body=`${opt.pre||''}<div class="ij-fm">${fields.map(f=>f.html!=null?f.html:fld(f,v[f.k])).join('')}</div>`;
 const bt=(opt.del?[{label:'O‘chirish',value:'__del',cls:'danger'}]:[]).concat([{label:'Bekor qilish',value:null,cls:'ghost'},{label:opt.ok||'Saqlash',value:m=>{const o={};fields.forEach(f=>{if(!f.k)return;const x=m.querySelector('[name="'+f.k+'"]');if(!x)return;o[f.k]=f.t=='check'?!!x.checked:f.t=='num'?pnum(x.value):String(x.value||'').trim()});return o}}]);
 return modal(title,body,bt,{enter:true})}
const nz=v=>isNaN(v)||v<0?0:v;
const fmtN=v=>v?num(v):'';
const badge=r=>r.st=='paid'?`<span class="ij-b paid">To‘langan${r.late>0?' · '+r.late+' kun kech':''}</span>`:r.over?`<span class="ij-b over">${r.paid>0?'Qisman · ':''}${r.late} kun kechikdi</span>`:r.st=='part'?'<span class="ij-b part">Qisman</span>':'<span class="ij-b">Kutilmoqda</span>';

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Ijara daftari</h2><p class="sub">Uy egalari uchun: mulklar, ijarachilar, oylik to‘lovlar, kommunal, daromad hisoboti. Ijarachilar uchun: o‘z to‘lovlaringiz va kvitansiyalar.</p></div></div>
 <div class="ij-top"><div class="seg" role="group" aria-label="Rejim" id="ij-mode"></div><div class="row tight" id="ij-acts"></div></div>
 <div class="seg ij-tabs" id="ij-tabs" role="tablist" aria-label="Bo‘limlar"></div><div id="ij-body" role="tabpanel"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);
 el.addEventListener('keydown',e=>{const b=e.target;if(!b||!b.closest||!b.closest('[role=tablist]'))return;if(e.key!='ArrowRight'&&e.key!='ArrowLeft')return;e.preventDefault();const TB=st.mode=='ten'?TABS_T:TABS_L,key=st.mode=='ten'?'ttab':'tab';const i=TB.findIndex(t=>t[0]==st.ui[key]);const n=TB[(i+(e.key=='ArrowRight'?1:-1)+TB.length)%TB.length][0];st.ui[key]=n;save();render();const f=el.querySelector('[data-tab="'+n+'"]');if(f&&f.focus)f.focus()});
 render()}
function render(){if(!el)return;const ten=st.mode=='ten';
 $('ij-mode').innerHTML=[['land','Men — uy egasiman'],['ten','Men — ijarachiman']].map(([k,t])=>`<button type="button" data-a="mode" data-v="${k}" class="${st.mode==k?'on':''}" aria-pressed="${st.mode==k}">${t}</button>`).join('');
 $('ij-acts').innerHTML=ten?`<button type="button" class="sm" data-a="tpay">+ To‘lov</button>`:`<button type="button" class="sm" data-a="pay">+ To‘lov qabul qilish</button><button type="button" class="ghost sm" data-a="padd">+ Mulk</button>`;
 const TB=ten?TABS_T:TABS_L,cur=ten?st.ui.ttab:st.ui.tab;
 $('ij-tabs').innerHTML=TB.map(([k,l])=>`<button type="button" role="tab" data-tab="${k}" class="${cur==k?'on':''}" aria-selected="${cur==k}" tabindex="${cur==k?0:-1}">${l}</button>`).join('');
 const V=ten?{ijaram:vTen,tolovlar:vTenPays,shartnoma:vTenInfo}:{umumiy:vMain,mulk:vProps,tolov:vPays,kommunal:vUtil,xarajat:vExp,hisobot:vReport};
 $('ij-body').innerHTML=(V[cur]||Object.values(V)[0])()}

/* ---------- Umumiy ---------- */
function vMain(){const T=T0(),R=st.rates;const act=st.leases.filter(l=>!l.closed);
 const S=act.map(l=>({l,a:statusOf(l,T),s:leaseState(l,T),n:nextDue(l,lpays(l),T)}));
 const debt=S.reduce((a,x)=>a+toSom(x.a.debt,x.l.cur,R),0);const monthly=act.reduce((a,l)=>a+toSom(l.rent,l.cur,R),0);
 const utilDue=st.meters.filter(m=>!m.paid&&act.some(l=>l.id==m.lid)).reduce((a,m)=>a+meterAmt(m),0);
 const yr=yearReport(st,T.getFullYear(),R,T);const occ=st.props.length?Math.round(st.props.filter(p=>act.some(l=>l.pid==p.id)).length/st.props.length*100):0;
 const upc=S.filter(x=>x.n.row).sort((a,b)=>a.n.row.due.localeCompare(b.n.row.due));
 return`<div class="ij-st"><div class="stat hi"><small>Qarzdorlik</small><b>${som(debt)}</b><small>${S.filter(x=>x.a.debt>0).length} ta ijarachida</small></div>
  <div class="stat"><small>Oylik ijara jami</small><b>${som(monthly)}</b><small>${act.length} ta faol shartnoma</small></div>
  <div class="stat"><small>${T.getFullYear()}-yil sof daromad</small><b>${som(yr.tot.net)}</b><small>tushum ${som(yr.tot.inc+yr.tot.util)}</small></div>
  <div class="stat"><small>Bandlik hozir</small><b>${occ} %</b><small>${st.props.length} ta mulkdan ${st.props.filter(p=>act.some(l=>l.pid==p.id)).length} tasi ijarada</small></div>
  ${utilDue?`<div class="stat"><small>Kommunal undirilmagan</small><b>${som(utilDue)}</b></div>`:''}</div>
 ${S.filter(x=>x.a.debt>0).map(x=>`<div class="ij-warn bad"><span><b>${esc(x.l.tenant)}</b> (${esc(prop(x.l.pid).name)}): ${fmtC(x.a.debt,x.l.cur)} · ${x.a.overN} oy, eng uzog‘i ${x.a.maxLate} kun</span><span class="row tight"><button type="button" class="ghost sm" data-a="rem" data-id="${x.l.id}">Eslatma</button><button type="button" class="sm" data-a="pay" data-id="${x.l.id}">To‘lov</button></span></div>`).join('')}
 ${S.filter(x=>x.s.k=='warn'||x.s.k=='bad').map(x=>`<div class="ij-warn ${x.s.k}"><span><b>${esc(x.l.tenant)}</b> (${esc(prop(x.l.pid).name)}): ${esc(x.s.t)} — ${fdate(pd(x.l.end))}</span><span class="row tight"><button type="button" class="ghost sm" data-a="extend" data-id="${x.l.id}">Uzaytirish</button><button type="button" class="ghost sm" data-a="lclose" data-id="${x.l.id}">Yopish</button></span></div>`).join('')}
 <h3>Yaqin to‘lovlar</h3>${upc.length?upc.map(x=>{const d=dayDiff(T,pd(x.n.row.due));return`<div class="ij-row"><div class="ij-rn"><b>${esc(x.l.tenant)}</b><small>${esc(prop(x.l.pid).name)} · ${ymName(x.n.row.ym)}</small></div><div class="ij-am"><b>${fmtC(x.n.row.left,x.l.cur)}</b><small class="muted"><br>${fdate(pd(x.n.row.due))} · ${d==0?'bugun':d+' kundan keyin'}</small></div></div>`}).join(''):'<div class="empty">Faol shartnoma yo‘q.</div>'}`}

/* ---------- Mulk va ijarachilar ---------- */
function vProps(){const T=T0();
 return`${st.props.length?st.props.map((p,i)=>{const L=st.leases.filter(l=>l.pid==p.id).sort((a,b)=>(a.closed-b.closed)||b.start.localeCompare(a.start));const actL=L.filter(l=>!l.closed);
  return`<div class="ij-pr" style="--pc:${PAL[i%PAL.length]}"><div class="row between"><div><h3>${esc(p.name)}</h3><span class="muted small">${esc(ptname(p.type))}${p.addr?' · '+esc(p.addr):''}${p.note?' · '+esc(p.note):''}</span></div>
   <div class="row tight">${actL.length?'<span class="ij-b ok">Ijarada</span>':'<span class="ij-b warn">Bo‘sh</span>'}<button type="button" class="ghost sm" data-a="pedit" data-id="${p.id}">Tahrirlash</button><button type="button" class="sm" data-a="ladd" data-id="${p.id}">+ Ijarachi</button></div></div>
   ${L.map(l=>{const a=statusOf(l,T),s=leaseState(l,T);return`<div class="ij-ls"><div><b>${esc(l.tenant)}</b>${l.phone?` · <a href="tel:${esc(l.phone.replace(/[^\d+]/g,''))}">${esc(l.phone)}</a>`:''}<br><small>${fdate(pd(l.start))} – ${l.end?fdate(pd(l.end)):'muddatsiz'} · har oyning ${l.due}-kuni${l.due>=29?' (qisqa oylarda oy oxiri)':''} · kommunal: ${esc(utname(l.util).toLowerCase())}${l.dep?' · zalog '+fmtC(l.dep,l.cur)+(l.depSt=='returned'?' (qaytarilgan)':''):''}</small></div>
    <div class="ij-am"><b>${fmtC(l.rent,l.cur)}</b><small class="muted"><br>oyiga</small></div>
    <div class="ij-la"><span class="ij-b ${s.k=='closed'?'':s.k}">${esc(s.t)}</span>${!l.closed&&a.debt>0?`<span class="ij-b over">qarz ${fmtC(a.debt,l.cur)}</span>`:''}${!l.closed&&a.credit>0?`<span class="ij-b ok">oldindan ${fmtC(a.credit,l.cur)}</span>`:''}<span class="grow"></span>
     <button type="button" class="ghost sm" data-a="lview" data-id="${l.id}">To‘lovlar</button>${l.closed?'':`<button type="button" class="ghost sm" data-a="extend" data-id="${l.id}">Uzaytirish</button><button type="button" class="ghost sm" data-a="lclose" data-id="${l.id}">Yopish</button>`}<button type="button" class="ghost sm" data-a="ledit" data-id="${l.id}">Tahrirlash</button></div></div>`}).join('')||'<p class="muted small" style="margin:8px 0 0">Ijarachi yo‘q.</p>'}</div>`}).join(''):'<div class="empty">Mulk qo‘shilmagan. <button type="button" class="link" data-a="padd">Mulk qo‘shish</button></div>'}`}

/* ---------- To‘lovlar ---------- */
function leaseSel(){return`<div class="ij-sel"><select data-f="lid" aria-label="Ijarachini tanlash">${st.leases.map(l=>`<option value="${l.id}"${l.id==st.ui.lid?' selected':''}>${esc(l.tenant)} — ${esc(prop(l.pid).name)}${l.closed?' (yopilgan)':''}</option>`).join('')}</select></div>`}
function vPays(){const l=lease(st.ui.lid);if(!l)return'<div class="empty">Avval ijarachi qo‘shing.</div>';const T=T0();const A=statusOf(l,T);const P=lpays(l).sort((a,b)=>b.d.localeCompare(a.d));
 const paidTot=P.filter(p=>p.kind!='dep').reduce((a,p)=>a+(+p.a||0),0);const onTime=A.rows.filter(r=>r.st=='paid'&&r.late==0).length,paidN=A.rows.filter(r=>r.st=='paid').length;
 return leaseSel()+`<div class="ij-st"><div class="stat${A.debt>0?' hi':''}"><small>Qarz</small><b>${fmtC(A.debt,l.cur)}</b><small>${A.overN} oy</small></div><div class="stat"><small>Jami to‘langan</small><b>${fmtC(paidTot,l.cur)}</b></div>
  <div class="stat"><small>O‘z vaqtida</small><b>${paidN?Math.round(onTime/paidN*100):0} %</b><small>${onTime}/${paidN} oy</small></div>${A.credit>0?`<div class="stat"><small>Oldindan to‘langan</small><b class="ok">${fmtC(A.credit,l.cur)}</b></div>`:''}</div>
 <div class="row" style="margin-bottom:10px"><button type="button" class="sm" data-a="pay" data-id="${l.id}">+ To‘lov</button><button type="button" class="ghost sm" data-a="payfull" data-id="${l.id}">Eng eski oyni to‘liq yopish</button><button type="button" class="ghost sm" data-a="rem" data-id="${l.id}">Eslatma matni</button><button type="button" class="ghost sm" data-a="lcopy" data-id="${l.id}">Hisobni nusxalash</button></div>
 <h3 style="margin-top:4px">Oylar bo‘yicha</h3><div class="scroll"><table><tr><th>Oy</th><th>Muddat</th><th class="n">Summa</th><th class="n">To‘landi</th><th class="n">Qoldi</th><th>Holat</th></tr>
 ${A.rows.slice().reverse().map(r=>`<tr class="${r.over?'ij-over':''}"><td>${esc(ymName(r.ym))}</td><td>${esc(fshort(pd(r.due)))}</td><td class="n">${fmtC(r.amt,l.cur)}</td><td class="n">${fmtC(r.paid,l.cur)}</td><td class="n">${r.left?fmtC(r.left,l.cur):'—'}</td><td>${badge(r)}</td></tr>`).join('')||'<tr><td colspan="6" class="muted">Hisob yo‘q.</td></tr>'}</table></div>
 <h3>To‘lovlar tarixi</h3>${P.length?P.map(p=>`<div class="ij-row"><div class="ij-rn"><b>${fmtC(p.a,l.cur)}</b> ${p.kind=='dep'?'<span class="ij-b">zalog</span>':''}<small>${fdate(pd(p.d))}${p.note?' · '+esc(p.note):''}</small></div><span class="row tight"><button type="button" class="ghost sm" data-a="pedit2" data-id="${p.id}">Tahrirlash</button><button type="button" class="x" data-a="pdel" data-id="${p.id}" aria-label="O‘chirish">×</button></span></div>`).join(''):'<div class="empty">To‘lov yo‘q.</div>'}`}

/* ---------- Kommunal ---------- */
function vUtil(){const l=lease(st.ui.lid);if(!l)return'<div class="empty">Avval ijarachi qo‘shing.</div>';const M=st.meters.filter(m=>m.lid==l.id).sort((a,b)=>b.d.localeCompare(a.d));
 const unpaid=M.filter(m=>!m.paid).reduce((a,m)=>a+meterAmt(m),0);
 return leaseSel()+`<div class="ij-sel" role="group" aria-label="Kommunal tartibi">${UTIL.map(([k,t])=>`<button type="button" class="chip${l.util==k?' on':''}" data-a="util" data-v="${k}" aria-pressed="${l.util==k}">${t}</button>`).join('')}</div>
 ${l.util=='tenant'?'<p class="muted">Ijarachi kommunal to‘lovlarni o‘zi to‘laydi. Ko‘rsatkichlarni nazorat uchun yozib borishingiz mumkin.</p>':l.util=='incl'?'<p class="muted">Kommunal ijara haqiga kiritilgan — siz to‘laysiz. Xarajatlarni “Xarajatlar” bo‘limiga “Kommunal” toifasida yozing.</p>':'<p class="muted">Hisoblagich ko‘rsatkichi bo‘yicha: (joriy − oldingi) × tarif + qat’iy summa. Har oy ijarachidan undiriladi.</p>'}
 <div class="ij-st"><div class="stat${unpaid?' hi':''}"><small>Undirilmagan</small><b>${som(unpaid)}</b></div><div class="stat"><small>Yozuvlar</small><b>${M.length}</b></div></div>
 <div class="row" style="margin-bottom:8px"><button type="button" class="sm" data-a="madd" data-id="${l.id}">+ Ko‘rsatkich</button>${unpaid?`<button type="button" class="ghost sm" data-a="mremind" data-id="${l.id}">Kommunal eslatmasi</button>`:''}</div>
 ${M.length?`<div class="scroll"><table><tr><th>Sana</th><th>Turi</th><th class="n">Oldingi</th><th class="n">Joriy</th><th class="n">Sarf</th><th class="n">Summa</th><th>Holat</th><th></th></tr>${M.map(m=>{const k=mk(m.kind);return`<tr><td>${esc(fshort(pd(m.d)))}</td><td>${esc(k[1])}</td><td class="n">${num(m.prev)}</td><td class="n">${num(m.cur)}</td><td class="n">${num(Math.max(0,m.cur-m.prev))} ${esc(k[2])}</td><td class="n">${som(meterAmt(m))}</td>
  <td><label class="ck" style="min-height:36px"><input type="checkbox" data-ck="mpaid" data-id="${m.id}"${m.paid?' checked':''}>${m.paid?'olindi':'kutilmoqda'}</label></td><td><button type="button" class="x" data-a="mdel" data-id="${m.id}" aria-label="O‘chirish">×</button></td></tr>`}).join('')}</table></div>`:'<div class="empty">Ko‘rsatkich yozilmagan.</div>'}`}

/* ---------- Xarajatlar ---------- */
function vExp(){const E=st.exps.slice().sort((a,b)=>b.d.localeCompare(a.d));const y=String(T0().getFullYear());const tot=E.filter(e=>e.d.slice(0,4)==y).reduce((a,e)=>a+(+e.a||0),0);
 return`<div class="row between" style="margin-bottom:10px"><span class="muted small">Ta’mir, soliq, jihoz va boshqa xarajatlar sof daromaddan ayiriladi. Bu yil: <b>${som(tot)}</b></span><button type="button" class="sm" data-a="eadd">+ Xarajat</button></div>
 ${E.length?E.map(e=>`<div class="ij-row"><div class="ij-rn"><b>${esc(ecname(e.cat))}</b> · ${esc(prop(e.pid).name)}<small>${fdate(pd(e.d))}${e.note?' · '+esc(e.note):''}</small></div><b class="ij-am">${som(e.a)}</b><span class="row tight"><button type="button" class="ghost sm" data-a="eedit" data-id="${e.id}">Tahrirlash</button><button type="button" class="x" data-a="edel" data-id="${e.id}" aria-label="O‘chirish">×</button></span></div>`).join(''):'<div class="empty">Xarajat yo‘q.</div>'}`}

/* ---------- Hisobot ---------- */
function vReport(){const T=T0(),R=st.rates;const years=[...new Set(st.pays.map(p=>+p.d.slice(0,4)).concat(st.exps.map(e=>+e.d.slice(0,4)),[T.getFullYear()]))].filter(Boolean).sort((a,b)=>b-a);const y=st.ui.year||T.getFullYear();
 const Y=yearReport(st,y,R,T),M=monthly(st,y,R);const mx=Math.max(1,...M);
 return`<div class="row" style="margin-bottom:12px"><label class="f" style="flex:0 1 160px">Yil<select data-f="year">${years.map(v=>`<option value="${v}"${v==y?' selected':''}>${v}</option>`).join('')}</select></label><span class="grow"></span><button type="button" class="ghost sm" data-a="repcopy">Hisobotni nusxalash</button></div>
 <div class="ij-st"><div class="stat"><small>Ijara tushumi</small><b>${som(Y.tot.inc)}</b></div><div class="stat"><small>Kommunal undirilgan</small><b>${som(Y.tot.util)}</b></div><div class="stat"><small>Xarajatlar</small><b class="bad">${som(Y.tot.exp)}</b></div><div class="stat hi"><small>Sof daromad</small><b>${som(Y.tot.net)}</b></div></div>
 <div class="scroll"><table><tr><th>Mulk</th><th class="n">Tushum</th><th class="n">Xarajat</th><th class="n">Sof</th><th class="n">Bandlik</th></tr>${Y.rows.map(x=>`<tr><td>${esc(x.p.name)}</td><td class="n">${som(x.inc+x.util)}</td><td class="n">${som(x.exp)}</td><td class="n ${x.net<0?'bad':''}">${x.net<0?'−':''}${som(Math.abs(x.net))}</td><td class="n">${x.occ.pct} %</td></tr>`).join('')}</table></div>
 <h3>Oylar bo‘yicha tushum</h3><div class="bars">${M.map((v,i)=>`<div class="bar"><span>${esc(OYLAR[i])}</span><div><i style="width:${v/mx*100}%"></i></div><span>${v?som(v):'—'}</span></div>`).join('')}</div>
 <details><summary>Valyuta kurslari (1 birlik = so‘m)</summary><div class="ij-rt">${CURS.filter(c=>c!='UZS').map(c=>`<label class="f">${c}<input data-f="rate" data-k="${c}" inputmode="decimal" value="${esc(num(st.rates[c]))}"></label>`).join('')}</div></details>`}
function repText(){const T=T0(),y=st.ui.year||T.getFullYear();const Y=yearReport(st,y,st.rates,T);return[y+'-yil ijara hisoboti',...Y.rows.map(x=>x.p.name+': tushum '+som(x.inc+x.util)+', xarajat '+som(x.exp)+', sof '+(x.net<0?'−':'')+som(Math.abs(x.net))+', bandlik '+x.occ.pct+' %'),'','Jami sof daromad: '+som(Y.tot.net)].join('\n')}

/* ---------- Ijarachi rejimi ---------- */
const tenL=()=>Object.assign({},st.ten,{tenant:'Men'});
function vTen(){const t=st.ten,T=T0();if(!t.start||!(+t.rent>0))return`<div class="empty">Ijara ma’lumotlarini kiriting. <button type="button" class="link" data-tab="shartnoma">Shartnoma</button></div>`;
 const A=allocate(charges(tenL(),addM(T,1)),t.pays,T);const n=nextDue(tenL(),t.pays,T);const s=leaseState(t,T);const dd=n.row?dayDiff(T,pd(n.row.due)):null;
 return`<div class="grid g2"><div class="box"><span class="muted small">Keyingi to‘lov</span><div class="ij-big">${n.row?fmtC(n.row.left,t.cur):'—'}</div><div class="muted">${n.row?fdate(pd(n.row.due),true)+' · '+(dd==0?'bugun':dd+' kun qoldi'):'Rejadagi to‘lov yo‘q'}</div>
  ${A.debt>0?`<p class="ij-warn bad" style="margin-top:10px">Qarzingiz: <b>${fmtC(A.debt,t.cur)}</b> (${A.overN} oy, ${A.maxLate} kun kechikish)</p>`:'<p class="ok" style="margin:10px 0 0">Qarz yo‘q</p>'}
  <div class="row" style="margin-top:10px"><button type="button" class="sm" data-a="tpay">To‘lov qo‘shish</button></div></div>
 <div class="box"><span class="muted small">Uy egasi</span><h3 style="margin:2px 0">${esc(t.landlord||'—')}</h3>${t.phone?`<a href="tel:${esc(t.phone.replace(/[^\d+]/g,''))}">${esc(t.phone)}</a>`:''}<div class="small">${esc(t.addr||'')}</div>
  <div class="muted small" style="margin-top:6px">Ijara: ${fmtC(t.rent,t.cur)} · har oyning ${t.due}-kuni · <span class="ij-b ${s.k}">${esc(s.t)}</span>${t.dep?' · zalog '+fmtC(t.dep,t.cur):''}</div></div></div>
 <h3>Oylar bo‘yicha</h3><div class="scroll"><table><tr><th>Oy</th><th>Muddat</th><th class="n">Summa</th><th class="n">To‘landi</th><th>Holat</th></tr>${A.rows.slice().reverse().map(r=>`<tr class="${r.over?'ij-over':''}"><td>${esc(ymName(r.ym))}</td><td>${esc(fshort(pd(r.due)))}</td><td class="n">${fmtC(r.amt,t.cur)}</td><td class="n">${fmtC(r.paid,t.cur)}</td><td>${badge(r)}</td></tr>`).join('')}</table></div>`}
function vTenPays(){const t=st.ten;const P=t.pays.slice().sort((a,b)=>b.d.localeCompare(a.d));const tot=P.reduce((a,p)=>a+(+p.a||0),0);const noRec=P.filter(p=>!p.rec).length;
 return`<div class="ij-st"><div class="stat"><small>Jami to‘langan</small><b>${fmtC(tot,t.cur)}</b><small>${P.length} ta to‘lov</small></div><div class="stat${noRec?' hi':''}"><small>Kvitansiyasiz</small><b>${noRec} ta</b><small>chek yoki skrinshotni saqlang</small></div></div>
 <div class="row" style="margin-bottom:8px"><button type="button" class="sm" data-a="tpay">+ To‘lov</button></div>
 ${P.length?P.map(p=>`<div class="ij-row"><div class="ij-rn"><b>${fmtC(p.a,t.cur)}</b> ${p.rec?'<span class="ij-b ok">kvitansiya bor</span>':'<span class="ij-b warn">kvitansiya yo‘q</span>'}<small>${fdate(pd(p.d))}${p.note?' · '+esc(p.note):''}</small></div>
  <span class="row tight"><label class="ck" style="min-height:36px"><input type="checkbox" data-ck="rec" data-id="${p.id}"${p.rec?' checked':''}>Kvitansiya</label><button type="button" class="ghost sm" data-a="tmsg" data-id="${p.id}">Uy egasiga xabar</button><button type="button" class="ghost sm" data-a="tpedit" data-id="${p.id}">Tahrirlash</button><button type="button" class="x" data-a="tpdel" data-id="${p.id}" aria-label="O‘chirish">×</button></span></div>`).join(''):'<div class="empty">To‘lov yozilmagan.</div>'}`}
function vTenInfo(){const t=st.ten;return`<div class="box stack"><div class="ij-fm">
 ${[['landlord','Uy egasi','text'],['phone','Telefon','tel'],['addr','Manzil','text',1],['rent','Oylik ijara','num'],['cur','Valyuta','select'],['due','To‘lov kuni (1–31)','num'],['start','Boshlangan sana','date'],['end','Tugash sanasi','date'],['dep','Zalog','num'],['util','Kommunal','select'],['card','To‘lov usuli (karta egasi, ilova)','text',1],['note','Izoh','text',1]].map(([k,l,tp,w])=>{const id='ij-t-'+k;const v=t[k];
  const inp=tp=='select'?`<select id="${id}" data-f="ten" data-k="${k}">${(k=='cur'?CURS.map(c=>[c,c]):UTIL).map(([a,b])=>`<option value="${a}"${a==v?' selected':''}>${esc(b)}</option>`).join('')}</select>`:`<input id="${id}" data-f="ten" data-k="${k}" type="${tp=='num'?'text':tp}"${tp=='num'?' inputmode="decimal"':''} value="${esc(tp=='num'?fmtN(v):v||'')}" autocomplete="off">`;
  return`<label class="f${w?' ij-w':''}" for="${id}">${esc(l)}${inp}</label>`}).join('')}</div><p class="muted small" style="margin:0">O‘zgarishlar darhol saqlanadi. To‘lov kuni 29–31 bo‘lsa, qisqa oylarda oyning oxirgi kuni olinadi.</p></div>`}

/* ---------- hodisalar ---------- */
function onClick(e){const b=e.target.closest('[data-a],[data-tab]');if(!b)return;
 if(b.dataset.tab&&!b.dataset.a){st.ui[st.mode=='ten'?'ttab':'tab']=b.dataset.tab;save();render();return}
 const a=b.dataset.a,id=b.dataset.id;const sn=snap();const T=T0();
 switch(a){
 case 'mode':st.mode=b.dataset.v;save();render();break;
 case 'padd':editProp(null);break;
 case 'pedit':editProp(st.props.find(p=>p.id==id));break;
 case 'ladd':editLease(null,id);break;
 case 'ledit':editLease(lease(id));break;
 case 'lview':st.ui.lid=id;st.ui.tab='tolov';save();render();break;
 case 'extend':{const l=lease(id);if(!l)break;const base=l.end?pd(l.end):T;l.end=ds(addD(addM(addD(base,1),12),-1));save();render();undoT('Shartnoma 12 oyga uzaytirildi: '+fdate(pd(l.end)),sn);break}
 case 'lclose':closeLease(lease(id));break;
 case 'pay':payDlg(lease(id||st.ui.lid)||st.leases.find(l=>!l.closed));break;
 case 'payfull':{const l=lease(id);if(!l)break;const A=statusOf(l,T);const r=A.rows.find(x=>x.left>0);if(!r){toast('Ochiq oy yo‘q');break}st.pays.push({id:uid(),lid:l.id,d:ds(T),a:r.left,kind:'rent',note:ymName(r.ym)+' uchun'});save();render();undoT(ymName(r.ym)+': '+fmtC(r.left,l.cur)+' qabul qilindi',sn);break}
 case 'pedit2':{const p=st.pays.find(x=>x.id==id);if(p)payDlg(lease(p.lid),p);break}
 case 'pdel':st.pays=st.pays.filter(x=>x.id!=id);save();render();undoT('To‘lov o‘chirildi',sn);break;
 case 'rem':remDlg(lease(id));break;
 case 'lcopy':{const l=lease(id);if(!l)break;const A=statusOf(l,T);copy(l.tenant+' — '+prop(l.pid).name+'\n'+A.rows.map(r=>ymName(r.ym)+': '+fmtC(r.amt,l.cur)+' — '+(r.st=='paid'?'to‘langan':r.over?'qarz '+fmtC(r.left,l.cur):r.paid?'qisman':'kutilmoqda')).join('\n')+'\n\nJami qarz: '+fmtC(A.debt,l.cur));break}
 case 'util':{const l=lease(st.ui.lid);if(!l)break;l.util=b.dataset.v;save();render();break}
 case 'madd':meterDlg(lease(id));break;
 case 'mdel':st.meters=st.meters.filter(m=>m.id!=id);save();render();undoT('O‘chirildi',sn);break;
 case 'mremind':{const l=lease(id);if(!l)break;const M=st.meters.filter(m=>m.lid==l.id&&!m.paid);copy(`Assalomu alaykum, ${l.tenant}! Kommunal to‘lovlar bo‘yicha: `+M.map(m=>mk(m.kind)[1]+' — '+num(Math.max(0,m.cur-m.prev))+' '+mk(m.kind)[2]+', '+som(meterAmt(m))).join('; ')+'. Jami: '+som(M.reduce((x,m)=>x+meterAmt(m),0))+'. Rahmat!');break}
 case 'eadd':editExp(null);break;
 case 'eedit':editExp(st.exps.find(x=>x.id==id));break;
 case 'edel':st.exps=st.exps.filter(x=>x.id!=id);save();render();undoT('Xarajat o‘chirildi',sn);break;
 case 'repcopy':copy(repText());break;
 case 'tpay':tenPayDlg(null);break;
 case 'tpedit':tenPayDlg(st.ten.pays.find(p=>p.id==id));break;
 case 'tpdel':st.ten.pays=st.ten.pays.filter(p=>p.id!=id);save();render();undoT('To‘lov o‘chirildi',sn);break;
 case 'tmsg':{const p=st.ten.pays.find(x=>x.id==id);if(!p)break;copy(`Assalomu alaykum${st.ten.landlord?', '+st.ten.landlord:''}! ${fdate(pd(p.d))} kuni ijara haqi ${fmtC(p.a,st.ten.cur)} to‘landi${p.note?' ('+p.note+')':''}. Tekshirib, tasdiqlab yuborsangiz. Rahmat!`);break}
 }}
function onChange(e){const t=e.target,f=t.dataset&&t.dataset.f,ck=t.dataset&&t.dataset.ck;
 if(ck=='mpaid'){const m=st.meters.find(x=>x.id==t.dataset.id);if(m){m.paid=!!t.checked;m.paidD=m.paid?ds(T0()):'';save();render()}return}
 if(ck=='rec'){const p=st.ten.pays.find(x=>x.id==t.dataset.id);if(p){p.rec=!!t.checked;save();render()}return}
 if(f=='lid'){st.ui.lid=t.value;save();render()}
 else if(f=='year'){st.ui.year=+t.value;save();render()}
 else if(f=='rate'){const v=pnum(t.value);if(!(v>0)){toast('Kurs musbat son bo‘lishi kerak');render();return}st.rates[t.dataset.k]=v;save();render()}
 else if(f=='ten'){const k=t.dataset.k;let v=t.value;if(['rent','dep'].includes(k))v=nz(pnum(v));if(k=='due')v=Math.min(31,Math.max(1,Math.round(pnum(v))||1));st.ten[k]=v;save();if(['rent','dep','due'].includes(k))t.value=k=='due'?v:fmtN(v);toast('Saqlandi')}}

/* ---------- dialoglar ---------- */
async function editProp(p){const isNew=!p;const r=await form(isNew?'Yangi mulk':'Mulkni tahrirlash',[{k:'name',l:'Nomi',ph:'Masalan, Chilonzor kvartira',w:1},{k:'type',l:'Turi',t:'select',o:PTYPES},{k:'addr',l:'Manzil'},{k:'note',l:'Izoh',w:1}],p||{type:'kvartira'},{del:!isNew});
 if(!r)return;const sn=snap();if(r=='__del'){const ids=st.leases.filter(l=>l.pid==p.id).map(l=>l.id);if(ids.length&&!await confirmBox('Mulk bilan birga '+ids.length+' ta shartnoma va to‘lovlari o‘chiriladi. Davom etamizmi?','O‘chirish',true))return;
  st.props=st.props.filter(x=>x!==p);st.leases=st.leases.filter(l=>l.pid!=p.id);st.pays=st.pays.filter(x=>!ids.includes(x.lid));st.meters=st.meters.filter(x=>!ids.includes(x.lid));st.exps=st.exps.filter(x=>x.pid!=p.id);save();render();undoT('Mulk o‘chirildi',sn);return}
 if(!r.name){toast('Nomini yozing');return}const o={name:r.name,type:r.type,addr:r.addr,note:r.note};if(isNew)st.props.push(Object.assign({id:uid()},o));else Object.assign(p,o);save();render();undoT('Saqlandi',sn)}
async function editLease(l,pid){const isNew=!l;const T=T0();const v=l?Object.assign({},l,{rent:fmtN(l.rent),dep:fmtN(l.dep)}):{pid,tenant:'',phone:'',start:ds(T),end:ds(addD(addM(T,12),-1)),rent:'',cur:'UZS',dep:'',due:T.getDate(),util:'tenant',note:''};
 const r=await form(isNew?'Yangi ijarachi':'Shartnomani tahrirlash',[{k:'tenant',l:'Ijarachi',w:1},{k:'phone',l:'Telefon',t:'tel'},{k:'pid',l:'Mulk',t:'select',o:st.props.map(p=>[p.id,p.name])},{k:'start',l:'Boshlanish',t:'date'},{k:'end',l:'Tugash (bo‘sh — muddatsiz)',t:'date'},{k:'rent',l:'Oylik ijara',t:'num'},{k:'cur',l:'Valyuta',t:'select',o:CURS.map(c=>[c,c=='UZS'?'so‘m':c])},{k:'due',l:'To‘lov kuni (1–31)',t:'num'},{k:'dep',l:'Zalog (depozit)',t:'num'},{k:'util',l:'Kommunal',t:'select',o:UTIL},{k:'note',l:'Izoh',w:1}],v,{del:!isNew});
 if(!r)return;const sn=snap();if(r=='__del'){st.leases=st.leases.filter(x=>x!==l);st.pays=st.pays.filter(x=>x.lid!=l.id);st.meters=st.meters.filter(x=>x.lid!=l.id);save();render();undoT('Shartnoma o‘chirildi',sn);return}
 if(!r.tenant){toast('Ijarachi ismini yozing');return}if(!r.start){toast('Boshlanish sanasini kiriting');return}if(!(r.rent>0)){toast('Ijara summasini kiriting');return}if(r.end&&r.end<r.start){toast('Tugash sanasi boshlanishdan oldin bo‘lmasin');return}
 const o={tenant:r.tenant,phone:r.phone,pid:r.pid,start:r.start,end:r.end,rent:r.rent,cur:r.cur,due:Math.min(31,Math.max(1,Math.round(r.due)||1)),dep:nz(r.dep),util:r.util,note:r.note};
 if(!isNew&&+l.rent>0&&+r.rent!==+l.rent){const T=T0();const prev=new Date(T.getFullYear(),T.getMonth()-1,1);const pym=prev.getFullYear()+'-'+pad(prev.getMonth()+1);
  if(pym>=String(l.start).slice(0,7)&&await confirmBox('Ijara summasi o‘zgardi. Yangi summa faqat shu oydan boshlab qo‘llansinmi? O‘tgan oylar eski summada ('+fmtC(l.rent,l.cur)+') qoladi. «Yo‘q» desangiz, barcha oylar yangi summa bilan qayta hisoblanadi.','Shu oydan boshlab'))o.hist=(l.hist||[]).filter(x=>x.to<pym).concat([{to:pym,rent:+l.rent}]);else o.hist=[]}
 if(isNew){const x=Object.assign({id:uid(),depSt:'held',closed:false,closedD:''},o);st.leases.push(x);st.ui.lid=x.id}else Object.assign(l,o);save();render();undoT('Saqlandi',sn)}
async function closeLease(l){if(!l)return;const r=await form('Shartnomani yopish — '+l.tenant,[{k:'d',l:'Chiqib ketgan sana',t:'date'},{k:'ded',l:'Zalogdan ushlab qolinadi',t:'num'},{k:'note',l:'Izoh (sabab, holat)',w:1}],{d:ds(T0()),ded:''},{ok:'Yopish'});
 if(!r||r=='__del')return;const sn=snap();l.closed=true;l.closedD=r.d||ds(T0());if(!l.end||l.end>l.closedD)l.end=l.closedD;l.depSt='returned';l.depDed=nz(r.ded);if(r.note)l.note=(l.note?l.note+'. ':'')+r.note;save();render();
 undoT('Shartnoma yopildi'+(l.dep?'. Qaytariladigan zalog: '+fmtC(Math.max(0,l.dep-l.depDed),l.cur):''),sn)}
async function payDlg(l,p){if(!l){toast('Avval ijarachi qo‘shing');return}const isNew=!p;const A=statusOf(l,T0());const first=A.rows.find(x=>x.left>0);
 const v=p?{a:fmtN(p.a),d:p.d,note:p.note,kind:p.kind||'rent'}:{a:first?fmtN(first.left):fmtN(l.rent),d:ds(T0()),note:'',kind:'rent'};
 const r=await form((isNew?'To‘lov — ':'To‘lovni tahrirlash — ')+l.tenant,[{k:'a',l:'Summa ('+(l.cur=='UZS'?'so‘m':l.cur)+')',t:'num'},{k:'d',l:'Sana',t:'date'},{k:'kind',l:'Turi',t:'select',o:[['rent','Ijara haqi'],['dep','Zalog (depozit)']]},{k:'note',l:'Izoh',ph:'Naqd, Click, karta…',w:1}],v,{pre:A.debt>0?`<p class="small">Qarz: <b>${fmtC(A.debt,l.cur)}</b>. To‘lov eng eski oydan boshlab yopiladi.</p>`:'',del:!isNew});
 if(!r)return;const sn=snap();if(r=='__del'){st.pays=st.pays.filter(x=>x!==p);save();render();undoT('To‘lov o‘chirildi',sn);return}
 if(!(r.a>0)){toast('Summani kiriting');return}const o={a:r.a,d:r.d||ds(T0()),note:r.note,kind:r.kind};if(isNew)st.pays.push(Object.assign({id:uid(),lid:l.id},o));else Object.assign(p,o);st.ui.lid=l.id;save();render();undoT(fmtC(r.a,l.cur)+' yozildi',sn)}
async function remDlg(l){if(!l)return;const A=statusOf(l,T0());const rows=A.rows.filter(r=>r.over);const tones=[['muloyim','Muloyim'],['rasmiy','Rasmiy'],['qisqa','Qisqa']];
 const body=`<div class="stack"><div class="chips" id="ij-rt">${tones.map(([k,t])=>`<button type="button" class="chip${st.ui.tone==k?' on':''}" data-t="${k}">${t}</button>`).join('')}</div><label class="f">To‘lov usuli (ixtiyoriy)<input id="ij-rp" value="${esc(st.ui.pay||'')}" placeholder="Masalan, Click yoki karta egasi ismi" autocomplete="off"></label><textarea id="ij-rx" style="min-height:150px" aria-label="Eslatma matni"></textarea></div>`;
 const draw=m=>{const x=m.querySelector('#ij-rx');if(x)x.value=remindText({name:l.tenant,rows,cur:l.cur,tone:st.ui.tone,pay:st.ui.pay})};
 const r=await modal('Eslatma — '+l.tenant,body,[{label:'Yopish',value:null,cls:'ghost'},{label:'Nusxalash',value:m=>m.querySelector('#ij-rx').value}],{onOpen:m=>{draw(m);m.querySelector('#ij-rt').addEventListener('click',e=>{const c=e.target.closest('[data-t]');if(!c)return;st.ui.tone=c.dataset.t;save();m.querySelectorAll('#ij-rt .chip').forEach(x=>x.classList.toggle('on',x==c));draw(m)});m.querySelector('#ij-rp').addEventListener('input',e=>{st.ui.pay=e.target.value;save();draw(m)})}});
 if(r)copy(r)}
async function meterDlg(l){if(!l)return;const last=k=>st.meters.filter(m=>m.lid==l.id&&m.kind==k).sort((a,b)=>b.d.localeCompare(a.d))[0];const L0=last('svet');
 const r=await form('Hisoblagich ko‘rsatkichi',[{k:'kind',l:'Turi',t:'select',o:MKIND.map(m=>[m[0],m[1]])},{k:'d',l:'Sana',t:'date'},{k:'prev',l:'Oldingi ko‘rsatkich (bo‘sh — oxirgisi)',t:'num'},{k:'cur',l:'Joriy ko‘rsatkich',t:'num'},{k:'tariff',l:'Tarif (1 birlik, so‘m)',t:'num'},{k:'fixed',l:'Qat’iy summa (abonent to‘lovi)',t:'num'}],{kind:'svet',d:ds(T0()),prev:'',cur:'',tariff:L0?num(L0.tariff):'',fixed:''});
 if(!r||r=='__del')return;const lp=last(r.kind);const prev=isNaN(r.prev)?(lp?+lp.cur:0):r.prev;if(isNaN(r.cur)||r.cur<prev){toast('Joriy ko‘rsatkich oldingisidan kam bo‘lmasin');return}
 const sn=snap();st.meters.push({id:uid(),lid:l.id,kind:r.kind,d:r.d||ds(T0()),prev,cur:r.cur,tariff:nz(r.tariff),fixed:nz(r.fixed),paid:false,paidD:''});save();render();undoT('Ko‘rsatkich yozildi: '+som(meterAmt({prev,cur:r.cur,tariff:nz(r.tariff),fixed:nz(r.fixed)})),sn)}
async function editExp(x){const isNew=!x;if(!st.props.length){toast('Avval mulk qo‘shing');return}const v=x?Object.assign({},x,{a:fmtN(x.a)}):{pid:st.props[0].id,cat:'tamir',a:'',d:ds(T0()),note:''};
 const r=await form(isNew?'Yangi xarajat':'Xarajatni tahrirlash',[{k:'pid',l:'Mulk',t:'select',o:st.props.map(p=>[p.id,p.name])},{k:'cat',l:'Toifa',t:'select',o:ECATS},{k:'a',l:'Summa (so‘m)',t:'num'},{k:'d',l:'Sana',t:'date'},{k:'note',l:'Izoh',w:1}],v,{del:!isNew});
 if(!r)return;const sn=snap();if(r=='__del'){st.exps=st.exps.filter(e=>e!==x);save();render();undoT('O‘chirildi',sn);return}
 if(!(r.a>0)){toast('Summani kiriting');return}const o={pid:r.pid,cat:r.cat,a:r.a,d:r.d||ds(T0()),note:r.note};if(isNew)st.exps.push(Object.assign({id:uid()},o));else Object.assign(x,o);save();render();undoT('Saqlandi',sn)}
async function tenPayDlg(p){const t=st.ten;const isNew=!p;const A=allocate(charges(tenL(),addM(T0(),1)),t.pays,T0());const first=A.rows.find(x=>x.left>0);
 const v=p?{a:fmtN(p.a),d:p.d,note:p.note,rec:p.rec}:{a:first?fmtN(first.left):fmtN(t.rent),d:ds(T0()),note:'',rec:true};
 const r=await form(isNew?'Ijara to‘lovi':'To‘lovni tahrirlash',[{k:'a',l:'Summa ('+(t.cur=='UZS'?'so‘m':t.cur)+')',t:'num'},{k:'d',l:'Sana',t:'date'},{k:'note',l:'Izoh',ph:'Karta, naqd, kvitansiya raqami',w:1},{k:'rec',l:'Kvitansiya / chek bor',t:'check',w:1}],v,{del:!isNew});
 if(!r)return;const sn=snap();if(r=='__del'){t.pays=t.pays.filter(x=>x!==p);save();render();undoT('O‘chirildi',sn);return}
 if(!(r.a>0)){toast('Summani kiriting');return}const o={a:r.a,d:r.d||ds(T0()),note:r.note,rec:r.rec,kind:'rent'};if(isNew)t.pays.push(Object.assign({id:uid()},o));else Object.assign(p,o);save();render();undoT('To‘lov yozildi',sn)}

FI.app(K,{
 init,
 onShow(){if(!el)return;st=load();render()},
 summary(){const s=load();const T=T0();
  if(s.mode=='ten'){const t=s.ten;if(!t.start||!(+t.rent>0))return{value:'—',label:'ijara ma’lumotini kiriting'};const L=Object.assign({},t,{tenant:'Men'});const n=nextDue(L,t.pays,T);
   if(n.debt>0)return{value:fmtC(n.debt,t.cur),label:'ijara qarzingiz'};return n.row?{value:fmtC(n.row.left,t.cur),label:'keyingi to‘lov · '+fshort(pd(n.row.due))}:{value:'0',label:'to‘lov rejasi yo‘q'}}
  const act=s.leases.filter(l=>!l.closed);let debt=0,n=0;act.forEach(l=>{const A=allocate(charges(l,T),s.pays.filter(p=>p.lid==l.id),T);if(A.debt>0){n++;debt+=toSom(A.debt,l.cur,s.rates)}});
  const exp=act.filter(l=>{const k=leaseState(l,T).k;return k=='warn'||k=='bad'}).length;
  return{value:debt?som(debt):act.length+' ta',label:(debt?'ijara qarzi · '+n+' ijarachida':'faol shartnoma · qarz yo‘q')+(exp?' · '+exp+' ta shartnoma tugayapti':'')}},
 _t:{rentAt,charges,allocate,leaseState,nextDue,meterAmt,occupancy,yearReport,monthly,remindText,toSom,fmtC,seed,fix}
});
})();
