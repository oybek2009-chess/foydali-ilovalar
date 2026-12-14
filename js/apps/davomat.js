/* ====== Davomat jurnali ====== */
(function(){'use strict';
const {S,$,esc,pad,ds,today,pd,addD,addM,dayDiff,num,som,pnum,uid,OYLAR,HK,HKs,cap,fdate,fshort,PAL,toast,modal,confirmBox,promptBox,copy}=FI;
const K='davomat';

/* ---------- holatlar ---------- */
/* k — keldi, y — kelmadi (sababsiz), l — kechikdi, s — sababli */
const ST={k:{t:'Keldi',sh:'✓',c:'ok'},y:{t:'Kelmadi',sh:'✗',c:'bad'},l:{t:'Kechikdi',sh:'K',c:'warn'},s:{t:'Sababli',sh:'S',c:'info'}};
const CYCLE=['','k','y','l','s'];
const nextSt=s=>CYCLE[(CYCLE.indexOf(s||'')+1)%CYCLE.length];
const stT=s=>s&&ST[s]?ST[s].t:'Belgilanmagan';
const DAYS=[1,2,3,4,5,6,0];/* Dushanbadan boshlab */

/* ---------- sof funksiyalar ---------- */
const T0=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
const ymOf=d=>String(d).slice(0,7);
const shiftYm=(k,n)=>{const[a,b]=k.split('-').map(Number);const d=new Date(a,b-1+n,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)};
const ymT=k=>{const[a,b]=k.split('-').map(Number);return cap(OYLAR[b-1])+' '+a};
const ymFirst=k=>k+'-01';
const ymLast=k=>{const[a,b]=k.split('-').map(Number);return ds(new Date(a,b,0))};
const dShort=d=>{const x=pd(d);return x.getDate()+'-'+OYLAR[x.getMonth()].slice(0,3)};
/* dars sanalari: jadvaldagi kunlar (guruh ochilganidan, “upto”gacha) + yozuv bor kunlar, “dars bo‘lmadi” kunlarsiz */
function lessonDates(g,from,to,upto){const out=new Set();const days=g.days||[];const start=g.created&&g.created>from?g.created:from;const lim=upto&&upto<to?upto:to;
 if(days.length&&start<=lim){let d=pd(start);const end=pd(lim);let guard=0;while(d<=end&&guard++<4000){if(days.includes(d.getDay()))out.add(ds(d));d=addD(d,1)}}
 Object.keys(g.att||{}).forEach(d=>{if(d>=from&&d<=to&&Object.keys(g.att[d]||{}).length)out.add(d)});
 Object.keys(g.off||{}).forEach(d=>{if(g.off[d])out.delete(d)});
 return[...out].sort()}
const inRange=(s,d)=>(!s.joined||d>=s.joined)&&(!s.left||d<=s.left);
/* bitta o‘quvchi statistikasi. opt.late — kechikish og‘irligi (1 yoki 0,5); opt.exc — sababli: skip | present | absent */
function stats(g,sid,from,to,opt,upto){opt=opt||{};const late=opt.late==null?1:+opt.late,exc=opt.exc||'skip';const s=(g.students||[]).find(x=>x.id==sid)||{};
 const L=lessonDates(g,from,to,upto).filter(d=>inRange(s,d));const r={k:0,y:0,l:0,s:0,u:0,n:L.length,dates:L,missed:[],lateD:[],excD:[],pct:null,pts:[],avg:null};
 L.forEach(d=>{const v=((g.att||{})[d]||{})[sid]||'';if(v)r[v]++;else r.u++;if(v=='y')r.missed.push(d);if(v=='l')r.lateD.push(d);if(v=='s')r.excD.push(d);
  const p=((g.pts||{})[d]||{})[sid];if(p!=null&&p!==''&&!isNaN(+p))r.pts.push(+p)});
 let pres=r.k+r.l*late,base=r.k+r.y+r.l;if(exc=='present'){pres+=r.s;base+=r.s}else if(exc=='absent')base+=r.s;
 r.pres=r.k+r.l;r.pct=base?pres/base*100:null;r.avg=r.pts.length?r.pts.reduce((a,b)=>a+b,0)/r.pts.length:null;return r}
/* seriya: oxirgi darslardan orqaga — keldi/kechikdi ketma-ketligi (sababli va belgilanmagan o‘tkazib yuboriladi) */
function streak(g,sid,upto){const s=(g.students||[]).find(x=>x.id==sid)||{};const L=lessonDates(g,'2000-01-01',upto||ds(T0()),upto||ds(T0())).filter(d=>inRange(s,d));let cur=0,best=0,run=0,curDone=false;
 for(let i=L.length-1;i>=0;i--){const v=((g.att||{})[L[i]]||{})[sid];if(!v||v=='s')continue;if(v=='k'||v=='l'){if(!curDone)cur++}else curDone=true}
 L.forEach(d=>{const v=((g.att||{})[d]||{})[sid];if(!v||v=='s')return;if(v=='k'||v=='l'){run++;if(run>best)best=run}else run=0});return{cur,best}}
/* oylik jadval */
function monthGrid(g,ym,opt,upto){const from=ymFirst(ym),to=ymLast(ym);const dates=lessonDates(g,from,to,upto);
 const studs=(g.students||[]).filter(s=>!s.arch||dates.some(d=>((g.att||{})[d]||{})[s.id])).filter(s=>(!s.joined||s.joined<=to)&&(!s.left||s.left>=from));
 const rows=studs.map(s=>{const cells=dates.map(d=>inRange(s,d)?(((g.att||{})[d]||{})[s.id]||''):'-');return{s,cells,tot:stats(g,s.id,from,to,opt,upto)}});
 const col=dates.map((d,i)=>{let p=0,m=0;rows.forEach(r=>{const v=r.cells[i];if(v=='k'||v=='l')p++;if(v&&v!='-')m++});return{p,m}});
 let P=0,B=0;rows.forEach(r=>{if(r.tot.pct!=null){P+=r.tot.pct;B++}});return{dates,rows,col,avg:B?P/B:null}}
/* nomlarni joylashtirish: qatorlar, raqamlash, telefon */
function parseNames(text,existing){const have=new Set((existing||[]).map(n=>String(n).trim().toLowerCase()));const out=[];
 String(text||'').split(/\r?\n|;/).forEach(line=>{let l=line.replace(/ /g,' ').trim();if(!l)return;l=l.replace(/^\s*(?:№\s*)?\d{1,3}\s*[.)\-–:]\s*/,'').replace(/^[•·*\-–]\s*/,'');
  let phone='';const m=l.match(/(\+?\d[\d\s()\-]{6,}\d)/);if(m){phone=m[1].replace(/\s+/g,' ').trim();l=(l.slice(0,m.index)+' '+l.slice(m.index+m[1].length))}
  const parts=l.split(/\t|,|\s[—–-]\s/).map(x=>x.trim()).filter(Boolean);let name=(parts[0]||'').replace(/\s+/g,' ').replace(/[.,;:]+$/,'').trim();const note=parts.slice(1).join(', ');
  if(!name||name.length<2||/^\d+$/.test(name))return;name=name.split(' ').map(w=>w?w[0].toUpperCase()+w.slice(1):w).join(' ').slice(0,60);
  const key=name.toLowerCase();if(have.has(key))return;have.add(key);out.push({name,phone,note})});return out}
/* to‘lovlar */
const feeOf=(g,s)=>s&&s.fee!=null&&s.fee!==''?+s.fee:+g.fee||0;
function payOf(g,s,ym){const fee=feeOf(g,s);const p=+(((g.pay||{})[ym]||{})[s.id]||0);return{fee,paid:p,left:Math.max(0,fee-p),st:!fee?'none':p>=fee?'ok':p>0?'part':'no'}}
function debts(g,s,curYm){if(!(+g.fee)&&!(s&&s.fee))return{months:[],sum:0};const start=ymOf(s.joined||g.created||ds(T0()));const end=s.left&&ymOf(s.left)<curYm?ymOf(s.left):curYm;const months=[];let sum=0,k=start,guard=0;
 while(k<=end&&guard++<240){const p=payOf(g,s,k);if(p.left>0){months.push({ym:k,left:p.left});sum+=p.left}k=shiftYm(k,1)}return{months,sum}}
/* reyting */
function ranking(g,from,to,opt,upto){return(g.students||[]).filter(s=>!s.arch).map(s=>{const r=stats(g,s.id,from,to,opt,upto);return{s,r,st:streak(g,s.id,upto)}}).sort((a,b)=>(b.r.pct==null?-1:b.r.pct)-(a.r.pct==null?-1:a.r.pct)||(b.r.avg||0)-(a.r.avg||0)||b.st.cur-a.st.cur||a.s.name.localeCompare(b.s.name,'uz'))}
const pctT=p=>p==null?'—':num(p,p>=99.95||p<0.05?0:1)+' %';
const listD=L=>L.map(dShort).join(', ');
function parentText(g,s,from,to,opt,label){const r=stats(g,s.id,from,to,opt,ds(T0()));const ln=['Assalomu alaykum, hurmatli ota-ona!',`${s.name}ning ${label} davomida “${g.name}” mashg‘ulotlaridagi qatnashuvi haqida ma’lumot beramiz:`,
 `• O‘tilgan darslar: ${r.n-r.u}`,`• Qatnashdi: ${r.pres} ta${r.pct!=null?' (davomat '+pctT(r.pct)+')':''}`];
 if(r.l)ln.push(`• Kechikdi: ${r.l} marta (${listD(r.lateD)})`);if(r.s)ln.push(`• Sababli qoldirdi: ${r.s} ta (${listD(r.excD)})`);ln.push(r.y?`• Sababsiz qoldirdi: ${r.y} ta (${listD(r.missed)})`:'• Sababsiz qoldirilgan dars yo‘q');
 if(g.grades&&r.avg!=null)ln.push(`• O‘rtacha ball: ${num(r.avg,1)}${g.max?' / '+g.max:''}`);
 if(+g.fee||s.fee){const ym=ymOf(to>ds(T0())?ds(T0()):to);const p=payOf(g,s,ym);if(p.fee)ln.push(p.left?`• ${ymT(ym)} oyi uchun to‘lov: ${som(p.paid)} to‘langan, qoldiq ${som(p.left)}`:`• ${ymT(ym)} oyi uchun to‘lov qabul qilingan — rahmat!`)}
 ln.push('');ln.push(r.pct==null?'Bu davrda hali davomat belgilanmagan.':r.pct>=90?'Farzandingiz darslarga muntazam qatnashmoqda — bunday mas’uliyat uchun rahmat!':r.pct>=75?'Davomat yaxshi, ammo darslarga yanada muntazam qatnashishini so‘rab qolamiz.':'Qoldirilgan darslar ko‘paygan. Iltimos, farzandingizning darslarga muntazam qatnashishiga e’tibor qarating. Savollar bo‘lsa, bemalol bog‘laning.');
 ln.push('');ln.push('Hurmat bilan, '+(opt&&opt.teacher?opt.teacher:'ustoz')+'.');return ln.join('\n')}

/* ---------- ma’lumot ---------- */
function base(){return{v:1,groups:[],opt:{teacher:'',late:1,exc:'skip',mode:'tap'},ui:{tab:'bugun',gid:'',date:ds(T0()),ym:ymOf(ds(T0())),sid:'',per:'oy'}}}
function newGroup(o){return Object.assign({id:uid(),name:'',col:PAL[1],days:[1,3,5],time:'15:00',place:'',fee:0,grades:false,max:5,created:ds(T0()),students:[],att:{},pts:{},pay:{},les:{},off:{}},o||{})}
function newStud(o){return Object.assign({id:uid(),name:'',phone:'',parent:'',note:'',joined:'',left:'',arch:false,fee:''},o||{})}
function rng(seed){let x=seed>>>0||1;return()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296}}
function seed(){const s=base(),T=T0(),td=ds(T);const r=rng(20261214);
 const A=newGroup({name:'Ingliz tili · 5-«A»',col:PAL[1],days:[1,3,5],time:'15:00',place:'12-xona',fee:350000,grades:true,max:5,created:ds(addD(T,-63))});
 [['Azizbek Karimov','+998 90 123 45 67','Onasi: Gulnora opa'],['Madina Rahimova','+998 91 234 56 78',''],['Jasur Toshmatov','+998 93 345 67 89','Otasi: Akmal aka'],['Sevara Yo‘ldosheva','+998 94 456 78 90','Ko‘zoynak taqadi — oldingi partaga'],['Bekzod Ergashev','+998 97 567 89 01',''],['Dilnoza Qodirova','+998 99 678 90 12',''],['Otabek Nurmatov','+998 88 789 01 23','Shanba kunlari futbolda'],['Shahzoda Islomova','+998 95 890 12 34','']].forEach(([n,p,nt])=>A.students.push(newStud({name:n,phone:p,note:nt,joined:A.created})));
 A.students[7].joined=ds(addD(T,-30));
 const B=newGroup({name:'Shaxmat to‘garagi',col:PAL[2],days:[2,4],time:'17:00',place:'Faollar zali',fee:0,grades:false,created:ds(addD(T,-45))});
 ['Temur Aliyev','Mohinur Saidova','Sardor Xolmatov','Zarina Abdullayeva','Ibrohim Mirzayev'].forEach((n,i)=>B.students.push(newStud({name:n,phone:'+998 90 55'+i+' 1'+i+' 2'+i,joined:B.created})));
 const TOP=['Present simple','Raqamlar 1–100','Oila a’zolari','Kasblar','Hayvonlar','Ob-havo','Kun tartibi','Sinov ishi','Fe’llar','Ranglar','Sport','Uy-joy'];
 [A,B].forEach((g,gi)=>{const L=lessonDates(g,g.created,td,ds(addD(T,-1)));const bias=g.students.map(()=>r()*0.12);
  L.forEach((d,li)=>{const a={},p={};g.students.forEach((st,i)=>{if(!inRange(st,d))return;const x=r();const b=bias[i];const v=x<0.80-b?'k':x<0.87-b/2?'l':x<0.94?'y':'s';a[st.id]=v;if(g.grades&&(v=='k'||v=='l'))p[st.id]=3+Math.floor(r()*3)});
   g.att[d]=a;if(g.grades)g.pts[d]=p;if(gi==0)g.les[d]={topic:TOP[li%TOP.length]}})});
 const cur=ymOf(td);for(let k=ymOf(A.created);k<=cur;k=shiftYm(k,1)){const m=A.pay[k]={};A.students.forEach((st,i)=>{if(ymOf(st.joined)>k)return;if(k<cur||i%3)m[st.id]=k==cur&&i==4?150000:A.fee})}
 s.groups=[A,B];s.ui.gid=A.id;return s}
function fix(s){const b=base();if(!s||typeof s!='object')return b;if(!Array.isArray(s.groups))s.groups=[];
 s.groups=s.groups.filter(g=>g&&g.id).map(g=>{const x=Object.assign(newGroup(),g);['att','pts','pay','les','off'].forEach(k=>{if(!x[k]||typeof x[k]!='object')x[k]={}});if(!Array.isArray(x.days))x.days=[];if(!Array.isArray(x.students))x.students=[];x.students=x.students.filter(t=>t&&t.id).map(t=>Object.assign(newStud(),t));return x});
 s.opt=Object.assign(b.opt,s.opt||{});s.ui=Object.assign(b.ui,s.ui||{});if(!/^\d{4}-\d{2}$/.test(s.ui.ym))s.ui.ym=b.ui.ym;if(!/^\d{4}-\d{2}-\d{2}$/.test(s.ui.date))s.ui.date=b.ui.date;return s}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=seed();S.set(K,n);return n}

/* ---------- ilova holati ---------- */
let st=null,el=null;
const save=()=>S.set(K,st);
const snap=()=>JSON.stringify(st);
const undoT=(m,sn)=>toast(m,{undo:()=>{st=fix(JSON.parse(sn));save();render()}});
const grp=()=>st.groups.find(g=>g.id==st.ui.gid)||st.groups[0]||null;
const stud=(g,id)=>g?g.students.find(s=>s.id==id):null;
const active=g=>g?g.students.filter(s=>!s.arch):[];
const TABS=[['bugun','Davomat'],['oy','Oylik jadval'],['oquvchi','O‘quvchilar'],['tolov','To‘lovlar'],['hisobot','Hisobot'],['guruh','Guruhlar']];
const PER=[['oy','Shu oy'],['otgan','O‘tgan oy'],['30','30 kun'],['hammasi','Hammasi']];
function period(k){const T=T0(),td=ds(T),cur=ymOf(td);if(k=='otgan'){const p=shiftYm(cur,-1);return{from:ymFirst(p),to:ymLast(p),label:ymT(p).toLowerCase()+' oyi'}}
 if(k=='30')return{from:ds(addD(T,-29)),to:td,label:'so‘nggi 30 kun'};if(k=='hammasi')return{from:'2000-01-01',to:td,label:'butun o‘quv davri'};return{from:ymFirst(cur),to:td,label:ymT(cur).toLowerCase()+' oyi'}}

const CSS=`<style>
#davomat .dv-tabs{margin-bottom:12px;overflow-x:auto;max-width:100%;flex-wrap:nowrap}#davomat .dv-tabs button{flex:none}
#davomat .dv-gs{display:flex;gap:6px;overflow-x:auto;max-width:100%;padding-bottom:4px;margin-bottom:12px}#davomat .dv-gs .chip{flex:none}
#davomat .dv-gs .chip i{width:10px;height:10px;border-radius:50%;background:var(--c);display:inline-block}
#davomat .dv-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,118px),1fr));gap:8px;margin-bottom:12px}
#davomat .dv-st .stat{padding:10px 12px}#davomat .dv-st .stat b{font-size:clamp(18px,2.2vw,24px)}
#davomat .dv-date{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}#davomat .dv-date input{width:auto;flex:0 1 170px}
#davomat .dv-info{font-size:14px;color:var(--mut);margin:0 0 10px}#davomat .dv-info.warn{color:var(--warn)}
#davomat .dv-rows{display:flex;flex-direction:column;gap:6px}
#davomat .dv-r{display:grid;grid-template-columns:28px minmax(0,1fr) auto;gap:6px 10px;align-items:center;padding:6px 8px;border:1px solid var(--line);border-radius:12px;background:var(--card)}
#davomat .dv-r .nm{min-width:0}#davomat .dv-r .nm b{display:block;overflow-wrap:anywhere;font-weight:600}#davomat .dv-r .nm small{color:var(--mut);font-size:12px}
#davomat .dv-r .no{color:var(--mut);font-size:13px;text-align:right;font-variant-numeric:tabular-nums}
#davomat .dv-r .ac{display:flex;gap:6px;align-items:center;justify-content:flex-end;flex-wrap:wrap}
#davomat .dv-r .ac input{width:62px;min-height:40px;padding:6px 8px;text-align:center}
#davomat .dv-pill{min-width:116px;min-height:44px;border-radius:12px;font-weight:600;background:var(--soft);color:var(--mut);border:2px dashed var(--line)}
#davomat .dv-pill.ok,#davomat .dv-b.ok{background:color-mix(in srgb,var(--ok) 16%,transparent);color:var(--ok);border:2px solid var(--ok)}
#davomat .dv-pill.bad,#davomat .dv-b.bad{background:color-mix(in srgb,var(--bad) 14%,transparent);color:var(--bad);border:2px solid var(--bad)}
#davomat .dv-pill.warn,#davomat .dv-b.warn{background:color-mix(in srgb,var(--warn) 18%,transparent);color:var(--warn);border:2px solid var(--warn)}
#davomat .dv-pill.info,#davomat .dv-b.info{background:color-mix(in srgb,var(--info) 15%,transparent);color:var(--info);border:2px solid var(--info)}
#davomat .dv-four{display:flex;gap:4px}#davomat .dv-four button{min-width:44px;min-height:40px;padding:4px 8px;background:var(--soft);color:var(--mut);border:2px solid transparent;font-weight:700}
#davomat .dv-four button[aria-pressed=true].ok{background:var(--ok);color:#fff}#davomat .dv-four button[aria-pressed=true].bad{background:var(--bad);color:#fff}#davomat .dv-four button[aria-pressed=true].warn{background:var(--warn);color:#fff}#davomat .dv-four button[aria-pressed=true].info{background:var(--info);color:#fff}
#davomat .dv-bulk{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 12px}
#davomat .dv-grid{border-collapse:separate;border-spacing:0;font-size:13px;width:auto;min-width:100%}
#davomat .dv-grid th,#davomat .dv-grid td{padding:0;border-bottom:1px solid var(--line);text-align:center;white-space:nowrap}
#davomat .dv-grid th{padding:4px 2px;font-size:11px;line-height:1.2}#davomat .dv-grid th.nm,#davomat .dv-grid td.nm{text-align:left;padding:4px 8px;position:sticky;left:0;background:var(--card);z-index:1;max-width:150px;overflow:hidden;text-overflow:ellipsis}
#davomat .dv-grid td.t{padding:4px 6px;font-variant-numeric:tabular-nums}#davomat .dv-grid tr.tot td{font-weight:600;color:var(--mut)}
#davomat .dv-c{width:30px;height:30px;min-height:30px;padding:0;margin:2px;border-radius:7px;font-size:13px;font-weight:700;background:var(--soft);color:var(--mut);border:0}
#davomat .dv-c.ok{background:color-mix(in srgb,var(--ok) 20%,transparent);color:var(--ok)}#davomat .dv-c.bad{background:color-mix(in srgb,var(--bad) 18%,transparent);color:var(--bad)}#davomat .dv-c.warn{background:color-mix(in srgb,var(--warn) 22%,transparent);color:var(--warn)}#davomat .dv-c.info{background:color-mix(in srgb,var(--info) 18%,transparent);color:var(--info)}
#davomat .dv-c.na{background:transparent;color:var(--line)}
#davomat .dv-leg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;color:var(--mut);margin:8px 0}#davomat .dv-leg span{display:inline-flex;align-items:center;gap:6px}#davomat .dv-leg .dv-c{width:22px;height:22px;min-height:22px;display:inline-grid;place-items:center;margin:0}
#davomat .dv-b{display:inline-block;border-radius:20px;padding:1px 9px;font-size:12px;font-weight:600;white-space:nowrap;background:var(--soft2);color:var(--mut);border:0!important}
#davomat .dv-sl{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:8px}
#davomat .dv-sc{display:flex;flex-direction:column;gap:6px;border:1px solid var(--line);border-radius:14px;padding:10px 12px;background:var(--card);color:var(--ink);text-align:left;font-weight:400;white-space:normal;min-height:0;cursor:pointer}
#davomat .dv-sc:hover{background:var(--soft)}#davomat .dv-sc .top{display:flex;justify-content:space-between;gap:8px;align-items:baseline}#davomat .dv-sc b{overflow-wrap:anywhere}#davomat .dv-sc small{color:var(--mut);font-size:13px}
#davomat .dv-sc.arch{opacity:.6}
#davomat .dv-strip{display:flex;flex-wrap:wrap;gap:3px;margin:6px 0}#davomat .dv-strip i{width:16px;height:16px;border-radius:4px;background:var(--soft2);display:inline-block}
#davomat .dv-strip i.ok{background:var(--ok)}#davomat .dv-strip i.bad{background:var(--bad)}#davomat .dv-strip i.warn{background:var(--warn)}#davomat .dv-strip i.info{background:var(--info)}
#davomat .dv-dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 12px;margin:0;font-size:14px}#davomat .dv-dl dt{color:var(--mut)}#davomat .dv-dl dd{margin:0;overflow-wrap:anywhere}
#davomat .dv-chips{display:flex;flex-wrap:wrap;gap:4px}
#davomat .dv-sec{margin:14px 0 6px;font-size:16px}
#davomat .dv-pre{white-space:pre-wrap;background:var(--soft);border-radius:12px;padding:12px;font-size:14px;overflow-wrap:anywhere;margin:0}
#davomat .dv-pay{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}
#davomat .dv-pay small{display:block;color:var(--mut);font-size:13px}#davomat .dv-pay .ac{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}
#davomat .dv-rank td,#davomat .dv-rank th{white-space:nowrap}#davomat .dv-rank td.nm{white-space:normal;min-width:130px}
#davomat .dv-bar{height:8px;border-radius:4px;background:var(--soft2);overflow:hidden;margin-top:4px}#davomat .dv-bar i{display:block;height:100%;border-radius:4px;background:var(--ok)}
#davomat .dv-gl{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr));gap:10px}
#davomat .dv-gc{border:1px solid var(--line);border-left:6px solid var(--c);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:6px}
#davomat .dv-gc h4{margin:0;font-size:17px;overflow-wrap:anywhere}#davomat .dv-gc small{color:var(--mut)}
#davomat .dv-set{display:grid;gap:10px}
#davomat .dv-set .srow{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 16px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}
#davomat .dv-set .srow>div:first-child{flex:1 1 220px}#davomat .dv-set .srow span{display:block;color:var(--mut);font-size:13px}
#davomat .dv-topic{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin:6px 0 10px}
.dv-fm{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px}.dv-fm .w{grid-column:1/-1}
.dv-days{display:flex;flex-wrap:wrap;gap:4px}.dv-days label{display:inline-flex;align-items:center;gap:4px;background:var(--soft);border-radius:10px;padding:6px 10px;font-size:14px;color:var(--ink);cursor:pointer}
.dv-cols{display:flex;flex-wrap:wrap;gap:6px}.dv-cols label{display:inline-flex;position:relative}.dv-cols input{position:absolute;opacity:0;width:1px;height:1px}
.dv-cols span{width:30px;height:30px;border-radius:50%;background:var(--c);display:inline-block;border:3px solid var(--card);box-shadow:0 0 0 1px var(--line);cursor:pointer}
.dv-cols input:checked+span{box-shadow:0 0 0 3px var(--ink)}.dv-cols input:focus-visible+span{outline:3px solid var(--acc);outline-offset:2px}
.dv-imp textarea{min-height:170px;font-size:15px}
@media(max-width:560px){#davomat .dv-r{grid-template-columns:24px minmax(0,1fr)}#davomat .dv-r .ac{grid-column:1/-1;justify-content:flex-start}#davomat .dv-pill{flex:1 1 auto}#davomat .dv-four{flex:1 1 auto}#davomat .dv-four button{flex:1 1 0}}
html.nomotion #davomat *{transition:none!important}
</style>`;

/* ---------- formalar ---------- */
function fld(f,v){const id='dv-f-'+f.k;const val=v==null?'':v;let inp;
 if(f.t=='select')inp=`<select id="${id}" name="${f.k}">${f.o.map(([a,b])=>`<option value="${esc(a)}"${String(a)==String(val)?' selected':''}>${esc(b)}</option>`).join('')}</select>`;
 else if(f.t=='area')inp=`<textarea id="${id}" name="${f.k}" placeholder="${esc(f.ph||'')}" style="min-height:64px">${esc(val)}</textarea>`;
 else if(f.t=='check')return`<label class="ck${f.w?' w':''}"><input type="checkbox" id="${id}" name="${f.k}"${val?' checked':''}> ${esc(f.l)}</label>`;
 else inp=`<input id="${id}" name="${f.k}" type="${f.t=='num'?'text':f.t||'text'}"${f.t=='num'?' inputmode="decimal"':''}${f.t=='tel'?' inputmode="tel"':''} value="${esc(val)}" placeholder="${esc(f.ph||'')}" autocomplete="off">`;
 return`<label class="f${f.w?' w':''}" for="${id}">${esc(f.l)}${inp}</label>`}
function form(title,fields,v,opt){v=v||{};opt=opt||{};const body=`<div class="dv-fm">${fields.map(f=>f.html!=null?f.html:fld(f,v[f.k])).join('')}</div>`;
 const bt=(opt.del?[{label:opt.delLabel||'O‘chirish',value:'__del',cls:'danger'}]:[]).concat([{label:'Bekor qilish',value:null,cls:'ghost'},{label:opt.ok||'Saqlash',value:m=>{const o={};fields.forEach(f=>{if(!f.k)return;const x=m.querySelector('[name="'+f.k+'"]');if(!x)return;o[f.k]=f.t=='check'?!!x.checked:String(x.value||'').trim()});
  if(opt.days){o.days=DAYS.filter(d=>{const x=m.querySelector('[name="day'+d+'"]');return x&&x.checked})}const c=m.querySelector('input[name="col"]:checked');if(c&&c.value)o.col=c.value;return o}}]);
 return modal(title,body,bt,{enter:true})}

/* ---------- chizish ---------- */
function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Davomat jurnali</h2><p class="sub">O‘qituvchi, murabbiy va repetitorlar uchun: bir bosishda davomat, oylik jadval, o‘quvchi kartochkasi, to‘lovlar, reyting va ota-onalarga xabar.</p></div><div class="row tight"><button type="button" data-a="addstud">+ O‘quvchi</button><button type="button" class="ghost" data-a="addgroup">+ Guruh</button></div></div>
 <div class="seg dv-tabs" id="dv-tabs" role="tablist" aria-label="Bo‘limlar"></div><div id="dv-gs"></div><div id="dv-body" role="tabpanel"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);
 el.addEventListener('keydown',e=>{const b=e.target;if(b&&b.dataset&&b.dataset.enter&&e.key=='Enter'){e.preventDefault();const x=el.querySelector('[data-a="'+b.dataset.enter+'"]');if(x&&x.click)x.click();return}
  if(!b||!b.closest||!b.closest('[role=tablist]'))return;if(e.key!='ArrowRight'&&e.key!='ArrowLeft')return;e.preventDefault();const i=TABS.findIndex(t=>t[0]==st.ui.tab);const n=TABS[(i+(e.key=='ArrowRight'?1:-1)+TABS.length)%TABS.length][0];setTab(n);const f=el.querySelector('[data-tab="'+n+'"]');if(f&&f.focus)f.focus()});
 render()}
function setTab(n){st.ui.tab=n;if(n!='oquvchi')st.ui.sid='';save();render()}
function render(){if(!el)return;const g=grp();if(g&&st.ui.gid!=g.id)st.ui.gid=g.id;
 $('dv-tabs').innerHTML=TABS.map(([k,l])=>`<button type="button" role="tab" data-a="tab" data-tab="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}" tabindex="${st.ui.tab==k?0:-1}">${l}</button>`).join('');
 $('dv-gs').innerHTML=st.groups.length>1&&st.ui.tab!='guruh'?`<div class="dv-gs" role="group" aria-label="Guruh tanlash">${st.groups.map(x=>`<button type="button" class="chip${g&&x.id==g.id?' on':''}" data-a="gsel" data-v="${x.id}" aria-pressed="${!!(g&&x.id==g.id)}" style="--c:${esc(x.col)}"><i></i>${esc(x.name)}</button>`).join('')}</div>`:'';
 const t=st.ui.tab;$('dv-body').innerHTML=!g&&t!='guruh'?vEmpty():({bugun:vToday,oy:vMonth,oquvchi:vStud,tolov:vPay,hisobot:vReport,guruh:vGroups}[t]||vToday)(g)}
function vEmpty(){return`<div class="empty">Hali guruh yo‘q.<br><button type="button" data-a="addgroup" style="margin-top:10px">+ Birinchi guruhni yaratish</button> <button type="button" class="ghost" data-a="sample" style="margin-top:10px">Namuna sinf</button></div>`}
const daysT=g=>(g.days||[]).length?DAYS.filter(d=>g.days.includes(d)).map(d=>HKs[d]).join(', '):'jadval yo‘q';
const pctB=p=>`<span class="dv-b ${p==null?'':p>=90?'ok':p>=75?'warn':'bad'}">${pctT(p)}</span>`;

/* --- Davomat (bugun) --- */
function nearLesson(g,d,dir){let x=pd(d);for(let i=0;i<120;i++){x=addD(x,dir);const k=ds(x);if(((g.days||[]).includes(x.getDay())&&!g.off[k])||Object.keys(g.att[k]||{}).length)return k}return ds(addD(pd(d),dir))}
function vToday(g){const d=st.ui.date,dt=pd(d),td=ds(T0());const S2=active(g).filter(s=>inRange(s,d));const a=g.att[d]||{},P=g.pts[d]||{};const cnt={k:0,y:0,l:0,s:0,u:0};S2.forEach(s=>{const v=a[s.id];if(v)cnt[v]++;else cnt.u++});
 const sched=(g.days||[]).includes(dt.getDay()),off=!!g.off[d];const les=g.les[d]||{};
 let info=`${HK[dt.getDay()]}, ${fdate(dt)}${d==td?' — bugun':''}. `;info+=off?'Bu kun “dars bo‘lmadi” deb belgilangan.':sched?`Jadval bo‘yicha dars kuni${g.time?' · '+esc(g.time):''}${g.place?' · '+esc(g.place):''}.`:'Jadvalda bu kun dars yo‘q — baribir belgilash mumkin.';
 const mode=st.opt.mode;const tot=S2.length;
 let h=`<div class="dv-date"><button type="button" class="ghost sm" data-a="dprev" aria-label="Oldingi dars kuni" title="Oldingi dars kuni">‹</button><input type="date" data-f="date" value="${d}" aria-label="Sana"><button type="button" class="ghost sm" data-a="dnext" aria-label="Keyingi dars kuni" title="Keyingi dars kuni">›</button>${d!=td?'<button type="button" class="ghost sm" data-a="dtoday">Bugun</button>':''}<span class="grow"></span><label class="ck" style="min-height:36px"><input type="checkbox" data-f="off"${off?' checked':''}> Dars bo‘lmadi</label></div>
 <p class="dv-info${sched||off?'':' warn'}">${info}</p>`;
 if(off)return h+`<div class="empty">Bu kun davomat hisobga olinmaydi (bayram, kasallik yoki ko‘chirilgan dars).</div>`;
 if(d>td)h+=`<p class="dv-info warn">Diqqat: kelajakdagi sana tanlangan.</p>`;
 h+=`<div class="dv-st"><div class="stat hi"><b>${cnt.k+cnt.l}/${tot}</b><small>qatnashdi</small></div><div class="stat"><b class="ok">${cnt.k}</b><small>keldi</small></div><div class="stat"><b class="bad">${cnt.y}</b><small>kelmadi</small></div><div class="stat"><b class="warn">${cnt.l}</b><small>kechikdi</small></div><div class="stat"><b style="color:var(--info)">${cnt.s}</b><small>sababli</small></div><div class="stat"><b>${cnt.u}</b><small>belgilanmagan</small></div></div>
 <div class="dv-topic"><input data-f="topic" value="${esc(les.topic||'')}" placeholder="Dars mavzusi yoki izoh (ixtiyoriy)" aria-label="Dars mavzusi"><div class="seg" role="group" aria-label="Belgilash usuli"><button type="button" data-a="mode" data-v="tap" class="${mode=='tap'?'on':''}" aria-pressed="${mode=='tap'}" title="Bir tugma — bosib aylantirish">Bosish</button><button type="button" data-a="mode" data-v="btn" class="${mode=='btn'?'on':''}" aria-pressed="${mode=='btn'}" title="To‘rtta tugma">4 tugma</button></div></div>
 <div class="dv-bulk"><button type="button" class="sm" data-a="allk">Hammasi keldi</button><button type="button" class="ghost sm" data-a="resty" ${cnt.u?'':'disabled'}>Qolganlar — kelmadi</button><button type="button" class="ghost sm" data-a="clearday" ${cnt.u==tot?'disabled':''}>Tozalash</button><button type="button" class="ghost sm" data-a="copyday">Nusxa olish</button>${tot>10?`<input data-f="q" placeholder="Ism bo‘yicha qidirish" aria-label="O‘quvchi qidirish" style="flex:1 1 160px;width:auto;min-height:36px;padding:5px 10px">`:''}</div>`;
 if(!S2.length)return h+`<div class="empty">Bu guruhda o‘quvchi yo‘q.<br><div class="row" style="justify-content:center;margin-top:10px"><button type="button" data-a="addstud">+ O‘quvchi</button><button type="button" class="ghost" data-a="import">Ro‘yxatni joylash</button></div></div>`;
 h+=`<div class="dv-rows" id="dv-rows">${rowsHtml(g,S2,d,a,P,mode)}</div><p class="muted tiny" style="margin-top:10px">Bosish rejimida har bosishda holat almashadi: belgilanmagan → keldi → kelmadi → kechikdi → sababli. Tugmalar klaviatura bilan ham ishlaydi (Tab, Enter).</p>`;return h}
function rowsHtml(g,L,d,a,P,mode,q){q=(q||'').toLowerCase();return L.map((s,i)=>{if(q&&!s.name.toLowerCase().includes(q))return'';const v=a[s.id]||'';const c=v?ST[v].c:'';
 const ctl=mode=='btn'?`<div class="dv-four" role="group" aria-label="${esc(s.name)} holati">${['k','y','l','s'].map(k=>`<button type="button" class="${ST[k].c}" data-a="set" data-sid="${s.id}" data-v="${k}" aria-pressed="${v==k}" title="${ST[k].t}" aria-label="${ST[k].t}">${ST[k].sh}</button>`).join('')}</div>`
  :`<button type="button" class="dv-pill ${c}" data-a="cyc" data-sid="${s.id}" aria-label="${esc(s.name)}: ${stT(v)}. Almashtirish uchun bosing">${v?ST[v].sh+' '+ST[v].t:'Belgilash'}</button>`;
 const pt=g.grades?`<input data-f="pt" data-sid="${s.id}" inputmode="decimal" value="${P[s.id]!=null?esc(String(P[s.id]).replace('.',',')):''}" placeholder="ball" aria-label="${esc(s.name)} bahosi"${v=='y'||v=='s'?' disabled':''}>`:'';
 return`<div class="dv-r"><span class="no">${i+1}</span><div class="nm"><b>${esc(s.name)}</b>${s.note?`<small>${esc(s.note)}</small>`:''}</div><div class="ac">${pt}${ctl}</div></div>`}).join('')}

/* --- Oylik jadval --- */
function vMonth(g){const ym=st.ui.ym,td=ds(T0());const M=monthGrid(g,ym,st.opt,td);
 let h=`<div class="dv-date"><button type="button" class="ghost sm" data-a="ymp" aria-label="Oldingi oy">‹</button><b style="min-width:130px;text-align:center">${ymT(ym)}</b><button type="button" class="ghost sm" data-a="ymn" aria-label="Keyingi oy">›</button>${ym!=ymOf(td)?'<button type="button" class="ghost sm" data-a="ymnow">Shu oy</button>':''}<span class="grow"></span><button type="button" class="ghost sm" data-a="copytsv" ${M.dates.length?'':'disabled'}>Excel uchun nusxa</button></div>`;
 if(!M.dates.length)return h+`<div class="empty">Bu oyda dars kunlari yo‘q. Guruh jadvali: ${esc(daysT(g))}.</div>`;
 const tk=M.rows.reduce((a,r)=>{a.k+=r.tot.k;a.y+=r.tot.y;a.l+=r.tot.l;a.s+=r.tot.s;return a},{k:0,y:0,l:0,s:0});
 h+=`<div class="dv-st"><div class="stat hi"><b>${pctT(M.avg)}</b><small>o‘rtacha davomat</small></div><div class="stat"><b>${M.dates.length}</b><small>dars kuni</small></div><div class="stat"><b class="bad">${tk.y}</b><small>sababsiz qoldirish</small></div><div class="stat"><b class="warn">${tk.l}</b><small>kechikish</small></div></div>
 <div class="scroll"><table class="dv-grid" aria-label="${esc(ymT(ym))} davomat jadvali"><thead><tr><th class="nm">O‘quvchi</th>${M.dates.map(d=>{const x=pd(d);return`<th scope="col" title="${esc(fdate(x,true))}">${x.getDate()}<br><span class="muted">${HKs[x.getDay()]}</span></th>`}).join('')}<th>✓</th><th>✗</th><th>K</th><th>S</th><th>%</th></tr></thead><tbody>
 ${M.rows.map(r=>`<tr><td class="nm" title="${esc(r.s.name)}">${esc(r.s.name)}</td>${r.cells.map((v,i)=>v=='-'?'<td><span class="dv-c na" aria-hidden="true">·</span></td>':`<td><button type="button" class="dv-c ${v?ST[v].c:''}" data-a="gcyc" data-sid="${r.s.id}" data-d="${M.dates[i]}" aria-label="${esc(r.s.name)}, ${esc(dShort(M.dates[i]))}: ${stT(v)}">${v?ST[v].sh:''}</button></td>`).join('')}<td class="t">${r.tot.k}</td><td class="t">${r.tot.y}</td><td class="t">${r.tot.l}</td><td class="t">${r.tot.s}</td><td class="t">${pctT(r.tot.pct)}</td></tr>`).join('')}
 <tr class="tot"><td class="nm">Qatnashdi</td>${M.col.map(c=>`<td class="t">${c.m?c.p:'—'}</td>`).join('')}<td class="t">${tk.k}</td><td class="t">${tk.y}</td><td class="t">${tk.l}</td><td class="t">${tk.s}</td><td class="t">${pctT(M.avg)}</td></tr></tbody></table></div>
 <div class="dv-leg">${['k','y','l','s'].map(k=>`<span><i class="dv-c ${ST[k].c}">${ST[k].sh}</i>${ST[k].t}</span>`).join('')}<span><i class="dv-c"></i>Belgilanmagan</span></div><p class="muted tiny">Katakchani bosib holatni o‘zgartirish mumkin. Foiz: ${st.opt.late==1?'kechikish — qatnashgan':'kechikish — yarim dars'}, sababli — ${{skip:'hisobga olinmaydi',present:'qatnashgan',absent:'qoldirilgan'}[st.opt.exc]}.</p>`;return h}

/* --- O‘quvchilar --- */
function strip(g,s,n){const L=lessonDates(g,'2000-01-01',ds(T0()),ds(T0())).filter(d=>inRange(s,d)).slice(-n);return`<div class="dv-strip" aria-label="So‘nggi darslar">${L.map(d=>{const v=(g.att[d]||{})[s.id];return`<i class="${v?ST[v].c:''}" title="${esc(dShort(d))}: ${stT(v)}"></i>`}).join('')}</div>`}
function vStud(g){if(st.ui.sid&&stud(g,st.ui.sid))return vCard(g,stud(g,st.ui.sid));const P=period(st.ui.per);const td=ds(T0());
 const L=g.students.slice().sort((a,b)=>(a.arch-b.arch)||a.name.localeCompare(b.name,'uz'));
 let h=`<div class="row" style="margin-bottom:10px"><div class="seg" role="group" aria-label="Davr">${PER.map(([k,l])=>`<button type="button" data-a="per" data-v="${k}" class="${st.ui.per==k?'on':''}" aria-pressed="${st.ui.per==k}">${l}</button>`).join('')}</div><span class="grow"></span><button type="button" class="ghost sm" data-a="import">Ro‘yxatni joylash</button><button type="button" class="sm" data-a="addstud">+ O‘quvchi</button></div>`;
 if(!L.length)return h+`<div class="empty">O‘quvchilar yo‘q. Ism-familiyalarni bittadan qatorga yozib, “Ro‘yxatni joylash” orqali tez qo‘shing.</div>`;
 h+=`<div class="dv-sl">${L.map(s=>{const r=stats(g,s.id,P.from,P.to,st.opt,td),sk=streak(g,s.id,td);return`<button type="button" class="dv-sc${s.arch?' arch':''}" data-a="opens" data-sid="${s.id}"><span class="top"><b>${esc(s.name)}</b>${pctB(r.pct)}</span><span class="dv-bar" aria-hidden="true"><i style="width:${r.pct==null?0:Math.round(r.pct)}%"></i></span><small>${r.pres}/${r.n-r.u} dars${r.y?' · '+r.y+' ta sababsiz':''}${r.l?' · '+r.l+' kechikish':''}${sk.cur>1?' · seriya '+sk.cur:''}${g.grades&&r.avg!=null?' · ball '+num(r.avg,1):''}${s.arch?' · arxivda':''}</small></button>`}).join('')}</div>`;return h}
function vCard(g,s){const P=period(st.ui.per),td=ds(T0());const r=stats(g,s.id,P.from,P.to,st.opt,td),sk=streak(g,s.id,td),all=stats(g,s.id,'2000-01-01',td,st.opt,td);const dbt=debts(g,s,ymOf(td));
 let h=`<div class="row" style="margin-bottom:10px"><button type="button" class="ghost sm" data-a="back">‹ Ro‘yxat</button><span class="grow"></span><button type="button" class="ghost sm" data-a="edits" data-sid="${s.id}">Tahrirlash</button><button type="button" class="sm" data-a="ptext" data-sid="${s.id}">Ota-onaga xabar</button></div>
 <h3 style="margin:4px 0 2px">${esc(s.name)}${s.arch?' <span class="dv-b">arxivda</span>':''}</h3><p class="muted small" style="margin:0 0 10px">${esc(g.name)}${s.joined?' · '+esc(fdate(pd(s.joined)))+' dan':''}${s.phone?` · <a href="tel:${esc(s.phone.replace(/[^\d+]/g,''))}">${esc(s.phone)}</a>`:''}${s.parent?' · '+esc(s.parent):''}</p>
 <div class="seg" role="group" aria-label="Davr" style="margin-bottom:10px">${PER.map(([k,l])=>`<button type="button" data-a="per" data-v="${k}" class="${st.ui.per==k?'on':''}" aria-pressed="${st.ui.per==k}">${l}</button>`).join('')}</div>
 <div class="dv-st"><div class="stat hi"><b>${pctT(r.pct)}</b><small>davomat · ${esc(P.label)}</small></div><div class="stat"><b>${r.pres}/${r.n-r.u}</b><small>qatnashgan dars</small></div><div class="stat"><b>${sk.cur}</b><small>joriy seriya · eng uzun ${sk.best}</small></div><div class="stat"><b class="bad">${r.y}</b><small>sababsiz</small></div><div class="stat"><b class="warn">${r.l}</b><small>kechikish</small></div><div class="stat"><b style="color:var(--info)">${r.s}</b><small>sababli</small></div>${g.grades?`<div class="stat"><b>${r.avg==null?'—':num(r.avg,1)}</b><small>o‘rtacha ball${r.pts.length?' · '+r.pts.length+' ta baho':''}</small></div>`:''}${dbt.months.length||+g.fee?`<div class="stat"><b class="${dbt.sum?'bad':'ok'}">${dbt.sum?som(dbt.sum):'Qarz yo‘q'}</b><small>to‘lov qoldig‘i</small></div>`:''}</div>
 <h4 class="dv-sec">So‘nggi 30 dars</h4>${strip(g,s,30)}
 <h4 class="dv-sec">Sababsiz qoldirilgan kunlar</h4>${r.missed.length?`<div class="dv-chips">${r.missed.map(d=>`<span class="dv-b bad">${esc(dShort(d))}</span>`).join('')}</div>`:'<p class="muted small" style="margin:0">Yo‘q — barakalla!</p>'}
 ${r.lateD.length?`<h4 class="dv-sec">Kechikkan kunlar</h4><div class="dv-chips">${r.lateD.map(d=>`<span class="dv-b warn">${esc(dShort(d))}</span>`).join('')}</div>`:''}
 ${r.excD.length?`<h4 class="dv-sec">Sababli kunlar</h4><div class="dv-chips">${r.excD.map(d=>`<span class="dv-b info">${esc(dShort(d))}</span>`).join('')}</div>`:''}
 ${dbt.months.length?`<h4 class="dv-sec">To‘lanmagan oylar</h4><div class="dv-chips">${dbt.months.map(m=>`<span class="dv-b bad">${esc(ymT(m.ym))}: ${esc(som(m.left))}</span>`).join('')}</div>`:''}
 <h4 class="dv-sec">Butun davr</h4><dl class="dv-dl"><dt>Darslar</dt><dd>${all.n-all.u} ta (${all.pres} qatnashgan)</dd><dt>Davomat</dt><dd>${pctT(all.pct)}</dd>${s.note?`<dt>Izoh</dt><dd>${esc(s.note)}</dd>`:''}</dl>
 <div class="row" style="margin-top:14px"><button type="button" class="ghost sm" data-a="arch" data-sid="${s.id}">${s.arch?'Arxivdan qaytarish':'Arxivlash (ketdi)'}</button><button type="button" class="ghost sm danger-t" data-a="dels" data-sid="${s.id}">O‘chirish</button></div>`;return h}

/* --- To‘lovlar --- */
function vPay(g){const ym=st.ui.ym,td=ds(T0());
 if(!(+g.fee)&&!g.students.some(s=>+s.fee))return`<div class="empty">Bu guruh uchun oylik to‘lov yoqilmagan.<br>Repetitorlik yoki pullik to‘garak bo‘lsa, oylik narxni kiriting.<br><button type="button" data-a="editg" data-gid="${g.id}" style="margin-top:10px">Oylik to‘lovni sozlash</button></div>`;
 const L=g.students.filter(s=>(!s.arch||(g.pay[ym]||{})[s.id])&&(!s.joined||ymOf(s.joined)<=ym)&&(!s.left||ymOf(s.left)>=ym));let exp=0,got=0,deb=0;const rows=L.map(s=>{const p=payOf(g,s,ym);exp+=p.fee;got+=Math.min(p.paid,p.fee||p.paid);if(p.left)deb++;return{s,p}});
 let h=`<div class="dv-date"><button type="button" class="ghost sm" data-a="ymp" aria-label="Oldingi oy">‹</button><b style="min-width:130px;text-align:center">${ymT(ym)}</b><button type="button" class="ghost sm" data-a="ymn" aria-label="Keyingi oy">›</button>${ym!=ymOf(td)?'<button type="button" class="ghost sm" data-a="ymnow">Shu oy</button>':''}</div>
 <div class="dv-st"><div class="stat hi"><b>${som(got)}</b><small>yig‘ildi</small></div><div class="stat"><b>${som(exp)}</b><small>kutilgan</small></div><div class="stat"><b class="${exp-got>0?'bad':'ok'}">${som(Math.max(0,exp-got))}</b><small>qoldiq</small></div><div class="stat"><b>${deb}</b><small>to‘lamagan</small></div></div>
 <div class="track" style="margin-bottom:12px" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${exp?Math.round(got/exp*100):0}" aria-label="Yig‘ilgan ulush"><i style="width:${exp?Math.min(100,Math.round(got/exp*100)):0}%;background:var(--ok)"></i></div>
 <div class="row tight" style="margin-bottom:8px"><button type="button" class="ghost sm" data-a="payall" ${deb?'':'disabled'}>Hammasi to‘ladi</button><button type="button" class="ghost sm" data-a="paytext" ${deb?'':'disabled'}>Eslatma matni (qarzdorlar)</button></div>
 ${rows.map(({s,p})=>`<div class="dv-pay"><div><b>${esc(s.name)}</b><small>${p.st=='ok'?'To‘langan: '+som(p.paid):p.st=='part'?'Qisman: '+som(p.paid)+' · qoldiq '+som(p.left):'To‘lanmagan · '+som(p.fee)}${s.fee!==''&&s.fee!=null?' · alohida narx':''}</small></div><div class="ac"><span class="dv-b ${p.st=='ok'?'ok':p.st=='part'?'warn':'bad'}">${p.st=='ok'?'To‘landi':p.st=='part'?'Qisman':'Qarz'}</span><button type="button" class="${p.st=='ok'?'ghost ':''}sm" data-a="paytog" data-sid="${s.id}">${p.st=='ok'?'Bekor qilish':'To‘landi'}</button><button type="button" class="ghost sm" data-a="paysum" data-sid="${s.id}">Summa</button></div></div>`).join('')}`;
 const D=g.students.filter(s=>!s.arch).map(s=>({s,d:debts(g,s,ymOf(td))})).filter(x=>x.d.sum>0);
 h+=`<h4 class="dv-sec">Umumiy qarzdorlik (bugungacha)</h4>${D.length?`<ul class="list">${D.map(x=>`<li><span class="grow">${esc(x.s.name)}<br><span class="muted tiny">${x.d.months.map(m=>esc(ymT(m.ym))).join(', ')}</span></span><b class="bad">${esc(som(x.d.sum))}</b></li>`).join('')}</ul>`:'<p class="muted small">Qarzdorlik yo‘q.</p>'}`;return h}

/* --- Hisobot --- */
function vReport(g){const P=period(st.ui.per),td=ds(T0());const R=ranking(g,P.from,P.to,st.opt,td);const L=lessonDates(g,P.from,P.to,td);const marked=L.filter(d=>Object.keys(g.att[d]||{}).length).length;
 const ps=R.filter(x=>x.r.pct!=null);const avg=ps.length?ps.reduce((a,x)=>a+x.r.pct,0)/ps.length:null;const most=R.slice().sort((a,b)=>b.r.y-a.r.y)[0];
 let h=`<div class="row" style="margin-bottom:10px"><div class="seg" role="group" aria-label="Davr">${PER.map(([k,l])=>`<button type="button" data-a="per" data-v="${k}" class="${st.ui.per==k?'on':''}" aria-pressed="${st.ui.per==k}">${l}</button>`).join('')}</div><span class="grow"></span><button type="button" class="ghost sm" data-a="reptext">Hisobotni nusxalash</button><button type="button" class="ghost sm" data-a="allpar">Barcha ota-onalarga</button></div>
 <div class="dv-st"><div class="stat hi"><b>${pctT(avg)}</b><small>o‘rtacha davomat</small></div><div class="stat"><b>${marked}/${L.length}</b><small>dars belgilangan</small></div><div class="stat"><b>${R.length}</b><small>faol o‘quvchi</small></div><div class="stat"><b style="font-size:16px">${ps.length?esc(ps[0].s.name):'—'}</b><small>eng yaxshi davomat</small></div><div class="stat"><b style="font-size:16px">${most&&most.r.y?esc(most.s.name)+' ('+most.r.y+')':'—'}</b><small>ko‘p qoldirgan</small></div></div>`;
 if(!R.length)return h+'<div class="empty">O‘quvchilar yo‘q.</div>';
 h+=`<div class="scroll"><table class="dv-rank"><thead><tr><th>#</th><th>O‘quvchi</th><th class="n">✓</th><th class="n">✗</th><th class="n">K</th><th class="n">S</th><th class="n">Davomat</th>${g.grades?'<th class="n">Ball</th>':''}<th class="n">Seriya</th></tr></thead><tbody>
 ${R.map((x,i)=>`<tr><td>${i+1}${i<3&&x.r.pct!=null?' '+['🥇','🥈','🥉'][i]:''}</td><td class="nm"><button type="button" class="link" data-a="opens" data-sid="${x.s.id}">${esc(x.s.name)}</button><div class="dv-bar" aria-hidden="true"><i style="width:${x.r.pct==null?0:Math.round(x.r.pct)}%;background:${x.r.pct==null?'var(--line)':x.r.pct>=90?'var(--ok)':x.r.pct>=75?'var(--warn)':'var(--bad)'}"></i></div></td><td class="n">${x.r.k}</td><td class="n">${x.r.y}</td><td class="n">${x.r.l}</td><td class="n">${x.r.s}</td><td class="n">${pctT(x.r.pct)}</td>${g.grades?`<td class="n">${x.r.avg==null?'—':num(x.r.avg,1)}</td>`:''}<td class="n">${x.st.cur}</td></tr>`).join('')}</tbody></table></div>`;
 /* hafta kunlari bo‘yicha */
 const wd={};L.forEach(d=>{const a=g.att[d]||{};const v=Object.values(a);if(!v.length)return;const k=pd(d).getDay();const o=wd[k]=wd[k]||{p:0,n:0};v.forEach(x=>{if(x=='s')return;o.n++;if(x=='k'||x=='l')o.p++})});
 const wk=DAYS.filter(k=>wd[k]&&wd[k].n);if(wk.length)h+=`<h4 class="dv-sec">Hafta kunlari bo‘yicha</h4><div class="bars">${wk.map(k=>{const p=wd[k].p/wd[k].n*100;return`<div class="bar"><span>${HK[k]}</span><div><i style="width:${Math.round(p)}%;background:var(--ok)"></i></div><span>${pctT(p)}</span></div>`}).join('')}</div>`;
 return h}
function reportText(g,P){const td=ds(T0());const R=ranking(g,P.from,P.to,st.opt,td);const ln=[`“${g.name}” — davomat hisoboti (${P.label})`,''];R.forEach((x,i)=>ln.push(`${i+1}. ${x.s.name} — ${pctT(x.r.pct)} (${x.r.pres}/${x.r.n-x.r.u}${x.r.y?', sababsiz '+x.r.y:''}${x.r.s?', sababli '+x.r.s:''}${x.r.l?', kechikish '+x.r.l:''}${g.grades&&x.r.avg!=null?', ball '+num(x.r.avg,1):''})`));
 const ps=R.filter(x=>x.r.pct!=null);ln.push('');ln.push('O‘rtacha davomat: '+pctT(ps.length?ps.reduce((a,x)=>a+x.r.pct,0)/ps.length:null));return ln.join('\n')}

/* --- Guruhlar va sozlamalar --- */
function vGroups(){const td=ds(T0()),P=period('oy');let h=`<div class="dv-gl">${st.groups.map(g=>{const R=ranking(g,P.from,P.to,st.opt,td).filter(x=>x.r.pct!=null);const avg=R.length?R.reduce((a,x)=>a+x.r.pct,0)/R.length:null;
  return`<div class="dv-gc" style="--c:${esc(g.col)}"><h4>${esc(g.name)}</h4><small>${esc(daysT(g))}${g.time?' · '+esc(g.time):''}${g.place?' · '+esc(g.place):''}</small><small>${active(g).length} o‘quvchi · shu oy ${pctT(avg)}${+g.fee?' · '+esc(som(+g.fee))+' / oy':''}${g.grades?' · baholar':''}</small><div class="row tight"><button type="button" class="sm" data-a="gopen" data-gid="${g.id}">Ochish</button><button type="button" class="ghost sm" data-a="editg" data-gid="${g.id}">Sozlash</button><button type="button" class="ghost sm" data-a="dupg" data-gid="${g.id}">Nusxa</button><button type="button" class="ghost sm danger-t" data-a="delg" data-gid="${g.id}">O‘chirish</button></div></div>`}).join('')}</div>
 <div class="row" style="margin:10px 0 0"><button type="button" data-a="addgroup">+ Yangi guruh</button><button type="button" class="ghost" data-a="sample">Namuna sinf qo‘shish</button></div>
 <h3>Umumiy sozlamalar</h3><div class="dv-set">
 <div class="srow"><div><b>O‘qituvchi ismi</b><span>Ota-onalarga xabar oxirida yoziladi</span></div><input data-f="teacher" value="${esc(st.opt.teacher)}" placeholder="Masalan, Nodira Saidovna" style="flex:1 1 200px;width:auto" aria-label="O‘qituvchi ismi"></div>
 <div class="srow"><div><b>Kechikish</b><span>Davomat foizida qanday hisoblanadi</span></div><div class="seg" role="group" aria-label="Kechikish">${[[1,'Qatnashgan'],[0.5,'Yarim dars']].map(([v,l])=>`<button type="button" data-a="optlate" data-v="${v}" class="${+st.opt.late==v?'on':''}" aria-pressed="${+st.opt.late==v}">${l}</button>`).join('')}</div></div>
 <div class="srow"><div><b>Sababli qoldirish</b><span>Kasallik, musobaqa va h.k.</span></div><div class="seg" role="group" aria-label="Sababli">${[['skip','Hisobga olinmaydi'],['present','Qatnashgan'],['absent','Qoldirilgan']].map(([v,l])=>`<button type="button" data-a="optexc" data-v="${v}" class="${st.opt.exc==v?'on':''}" aria-pressed="${st.opt.exc==v}">${l}</button>`).join('')}</div></div>
 <div class="srow"><div><b>Belgilash usuli</b><span>Bir tugma (bosib aylantirish) yoki to‘rtta tugma</span></div><div class="seg" role="group" aria-label="Belgilash usuli">${[['tap','Bosish'],['btn','4 tugma']].map(([v,l])=>`<button type="button" data-a="mode" data-v="${v}" class="${st.opt.mode==v?'on':''}" aria-pressed="${st.opt.mode==v}">${l}</button>`).join('')}</div></div>
 <div class="srow"><div><b>Zaxira</b><span>Barcha guruhlar JSON ko‘rinishida</span></div><button type="button" class="ghost sm" data-a="backup">Nusxa olish</button></div></div>`;return h}

/* ---------- amallar ---------- */
const FIELDS_S=[{k:'name',l:'Ism-familiya',w:1,ph:'Masalan, Azizbek Karimov'},{k:'phone',l:'Ota-ona telefoni',t:'tel',ph:'+998 90 123 45 67'},{k:'parent',l:'Ota-ona ismi',ph:'Masalan, Gulnora opa'},{k:'joined',l:'Qo‘shilgan sana',t:'date'},{k:'fee',l:'Alohida oylik narx (ixtiyoriy)',t:'num',ph:'guruh narxi'},{k:'note',l:'Izoh',t:'area',w:1,ph:'Masalan, oldingi partaga o‘tqazish'}];
async function editStud(g,s){const v=s?Object.assign({},s,{fee:s.fee===''||s.fee==null?'':String(s.fee)}):{joined:ds(T0())};const r=await form(s?'O‘quvchini tahrirlash':'Yangi o‘quvchi · '+g.name,FIELDS_S,v,{del:!!s});if(r==null)return;
 if(r=='__del'){delStud(g,s);return}if(!r.name){toast('Ismni yozing');return}const fee=r.fee?pnum(r.fee):'';if(r.fee&&(isNaN(fee)||fee<0)){toast('Narx noto‘g‘ri');return}
 const sn=snap();const o={name:r.name.slice(0,60),phone:r.phone.slice(0,30),parent:r.parent.slice(0,60),note:r.note.slice(0,500),joined:/^\d{4}-\d{2}-\d{2}$/.test(r.joined)?r.joined:'',fee:fee===''?'':Math.round(fee)};
 if(s)Object.assign(s,o);else g.students.push(newStud(o));save();render();undoT(s?'Saqlandi':o.name+' qo‘shildi',sn)}
function delStud(g,s){const sn=snap();g.students=g.students.filter(x=>x.id!=s.id);[g.att,g.pts].forEach(M=>Object.values(M).forEach(m=>{delete m[s.id]}));Object.values(g.pay).forEach(m=>{delete m[s.id]});if(st.ui.sid==s.id)st.ui.sid='';save();render();undoT(s.name+' o‘chirildi',sn)}
async function editGroup(g){const v=g?Object.assign({},g,{fee:g.fee?String(g.fee):''}):{time:'15:00',max:5};
 const cols=`<div class="w"><span class="muted small">Rang</span><div class="dv-cols" role="radiogroup" aria-label="Rang">${PAL.slice(0,8).map((c,i)=>`<label><input type="radio" name="col" value="${c}"${(v.col||PAL[1])==c?' checked':''} aria-label="Rang ${i+1}"><span style="--c:${c}"></span></label>`).join('')}</div></div>`;
 const days=`<div class="w"><span class="muted small">Dars kunlari</span><div class="dv-days">${DAYS.map(d=>`<label><input type="checkbox" name="day${d}"${(v.days||[1,3,5]).includes(d)?' checked':''}>${HKs[d]}</label>`).join('')}</div></div>`;
 const r=await form(g?'Guruhni sozlash':'Yangi guruh',[{k:'name',l:'Guruh yoki sinf nomi',w:1,ph:'Masalan, Matematika · 7-«B»'},{html:days},{k:'time',l:'Vaqti',t:'time'},{k:'place',l:'Joyi',ph:'Xona, zal'},{k:'fee',l:'Oylik to‘lov (0 — yo‘q)',t:'num',ph:'Masalan, 300 000'},{k:'max',l:'Eng yuqori ball',t:'num'},{k:'grades',l:'Har dars uchun ball/baho qo‘yish',t:'check',w:1},{html:cols}],v,{del:!!g,days:true});
 if(r==null)return;if(r=='__del'){delGroup(g);return}if(!r.name){toast('Nomini yozing');return}const fee=r.fee?pnum(r.fee):0,max=r.max?pnum(r.max):5;if(isNaN(fee)||fee<0){toast('To‘lov summasi noto‘g‘ri');return}
 const sn=snap();const o={name:r.name.slice(0,60),days:r.days||[],time:r.time||'',place:(r.place||'').slice(0,40),fee:Math.round(fee),max:isNaN(max)||max<=0?5:max,grades:!!r.grades};if(r.col)o.col=r.col;
 if(g)Object.assign(g,o);else{const n=newGroup(o);st.groups.push(n);st.ui.gid=n.id;st.ui.tab='oquvchi'}save();render();undoT(g?'Guruh saqlandi':'Guruh yaratildi',sn)}
async function delGroup(g){if(!await confirmBox(`“${g.name}” guruhi va undagi barcha davomat yozuvlari o‘chirilsinmi?`,'O‘chirish',true))return;const sn=snap();st.groups=st.groups.filter(x=>x.id!=g.id);if(st.ui.gid==g.id)st.ui.gid=(st.groups[0]||{}).id||'';save();render();undoT('Guruh o‘chirildi',sn)}
async function importNames(g){const body=`<div class="dv-imp"><p class="muted small" style="margin-top:0">Har qatorga bitta o‘quvchi. Raqamlar (1., 2)) avtomatik olib tashlanadi. Vergul yoki tabdan keyin izoh, telefon raqami ham yozilishi mumkin. Excel yoki Word ro‘yxatidan nusxa olib joylang.</p><textarea id="dv-imp" name="imp" placeholder="1. Azizbek Karimov, +998 90 123 45 67&#10;2. Madina Rahimova&#10;3. Jasur Toshmatov — otasi Akmal aka"></textarea></div>`;
 const r=await modal('Ro‘yxatni joylash · '+g.name,body,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Qo‘shish',value:m=>{const x=m.querySelector('[name="imp"]');return x?x.value:''}}]);if(!r)return;
 const L=parseNames(r,g.students.map(s=>s.name));if(!L.length){toast('Yangi ism topilmadi (takrorlar o‘tkazib yuborildi)');return}const sn=snap();L.forEach(x=>g.students.push(newStud({name:x.name,phone:x.phone,note:x.note,joined:ds(T0())})));save();render();undoT(L.length+' ta o‘quvchi qo‘shildi',sn)}
function setAtt(g,d,sid,v){const a=g.att[d]=g.att[d]||{};if(v)a[sid]=v;else delete a[sid];if(!Object.keys(a).length)delete g.att[d];if(v=='y'||v=='s'||!v){if(g.pts[d])delete g.pts[d][sid]}}
function dayText(g,d){const a=g.att[d]||{};const L=active(g).filter(s=>inRange(s,d));const by=k=>L.filter(s=>a[s.id]==k).map(s=>s.name);const ln=[`“${g.name}” — ${fdate(pd(d),true)}`];const les=g.les[d];if(les&&les.topic)ln.push('Mavzu: '+les.topic);
 ln.push(`Qatnashdi: ${by('k').length+by('l').length}/${L.length}`);[['y','Kelmadi'],['l','Kechikdi'],['s','Sababli']].forEach(([k,t])=>{const n=by(k);if(n.length)ln.push(t+': '+n.join(', '))});const u=L.filter(s=>!a[s.id]).map(s=>s.name);if(u.length)ln.push('Belgilanmagan: '+u.join(', '));return ln.join('\n')}
function payText(g,ym){const L=g.students.filter(s=>!s.arch).map(s=>({s,p:payOf(g,s,ym)})).filter(x=>x.p.left>0);return L.map(x=>`Assalomu alaykum! “${g.name}” mashg‘ulotlari uchun ${ymT(ym).toLowerCase()} oyi to‘lovi bo‘yicha eslatma: ${x.s.name} — ${som(x.p.left)} qoldi. Imkon bo‘lganda to‘lab qo‘yishingizni so‘raymiz. Rahmat!${st.opt.teacher?' — '+st.opt.teacher:''}`).join('\n\n')}

async function onClick(e){const b=e.target.closest('[data-a]');if(!b)return;if(b.dataset.a=='tab'){setTab(b.dataset.tab);return}const a=b.dataset.a,g=grp();const s=g?stud(g,b.dataset.sid):null;const d=st.ui.date;
 switch(a){
 case 'gsel':st.ui.gid=b.dataset.v;st.ui.sid='';save();render();break;
 case 'gopen':st.ui.gid=b.dataset.gid;st.ui.tab='bugun';save();render();break;
 case 'addgroup':editGroup(null);break;
 case 'editg':{const x=st.groups.find(y=>y.id==b.dataset.gid);if(x)editGroup(x);break}
 case 'delg':{const x=st.groups.find(y=>y.id==b.dataset.gid);if(x)delGroup(x);break}
 case 'dupg':{const x=st.groups.find(y=>y.id==b.dataset.gid);if(!x)break;const sn=snap();const n=newGroup({name:x.name+' (nusxa)',col:x.col,days:x.days.slice(),time:x.time,place:x.place,fee:x.fee,grades:x.grades,max:x.max});n.students=x.students.filter(t=>!t.arch).map(t=>newStud({name:t.name,phone:t.phone,parent:t.parent,note:t.note,joined:ds(T0())}));st.groups.push(n);save();render();undoT('Nusxa yaratildi (o‘quvchilar bilan, davomatsiz)',sn);break}
 case 'sample':{const sn=snap();const x=seed().groups[0];x.id=uid();st.groups.push(x);st.ui.gid=x.id;st.ui.tab='bugun';save();render();undoT('Namuna sinf qo‘shildi',sn);break}
 case 'addstud':if(!g){editGroup(null);break}editStud(g,null);break;
 case 'edits':if(s)editStud(g,s);break;
 case 'dels':if(s){if(await confirmBox(`${s.name} va uning barcha yozuvlari o‘chirilsinmi? Ketgan o‘quvchini arxivlash ma’qulroq.`,'O‘chirish',true))delStud(g,s)}break;
 case 'arch':if(s){const sn=snap();s.arch=!s.arch;s.left=s.arch?ds(T0()):'';save();render();undoT(s.arch?s.name+' arxivlandi':s.name+' qaytarildi',sn)}break;
 case 'import':if(g)importNames(g);break;
 case 'cyc':if(s){setAtt(g,d,s.id,nextSt((g.att[d]||{})[s.id]));save();render()}break;
 case 'set':if(s){const cur=(g.att[d]||{})[s.id];setAtt(g,d,s.id,cur==b.dataset.v?'':b.dataset.v);save();render()}break;
 case 'gcyc':if(s){const dd=b.dataset.d;setAtt(g,dd,s.id,nextSt((g.att[dd]||{})[s.id]));save();render()}break;
 case 'allk':{const sn=snap();active(g).filter(x=>inRange(x,d)).forEach(x=>{if((g.att[d]||{})[x.id]!='s')setAtt(g,d,x.id,'k')});delete g.off[d];save();render();undoT('Hammasi “keldi” deb belgilandi',sn);break}
 case 'resty':{const sn=snap();active(g).filter(x=>inRange(x,d)&&!(g.att[d]||{})[x.id]).forEach(x=>setAtt(g,d,x.id,'y'));save();render();undoT('Qolganlar “kelmadi” deb belgilandi',sn);break}
 case 'clearday':{const sn=snap();delete g.att[d];delete g.pts[d];save();render();undoT('Kun tozalandi',sn);break}
 case 'copyday':copy(dayText(g,d));break;
 case 'mode':st.opt.mode=b.dataset.v;save();render();break;
 case 'dprev':st.ui.date=nearLesson(g,d,-1);save();render();break;
 case 'dnext':st.ui.date=nearLesson(g,d,1);save();render();break;
 case 'dtoday':st.ui.date=ds(T0());save();render();break;
 case 'ymp':st.ui.ym=shiftYm(st.ui.ym,-1);save();render();break;
 case 'ymn':st.ui.ym=shiftYm(st.ui.ym,1);save();render();break;
 case 'ymnow':st.ui.ym=ymOf(ds(T0()));save();render();break;
 case 'copytsv':{const M=monthGrid(g,st.ui.ym,st.opt,ds(T0()));const rows=[['O‘quvchi'].concat(M.dates.map(dShort),['Keldi','Kelmadi','Kechikdi','Sababli','%'])];M.rows.forEach(r=>rows.push([r.s.name].concat(r.cells.map(v=>v=='-'?'':v?ST[v].sh:''),[r.tot.k,r.tot.y,r.tot.l,r.tot.s,r.tot.pct==null?'':num(r.tot.pct,1)])));copy(rows.map(r=>r.join('\t')).join('\n'));break}
 case 'per':st.ui.per=b.dataset.v;save();render();break;
 case 'opens':st.ui.sid=b.dataset.sid;st.ui.tab='oquvchi';save();render();break;
 case 'back':st.ui.sid='';save();render();break;
 case 'ptext':if(s){const P=period(st.ui.per);const txt=parentText(g,s,P.from,P.to,st.opt,P.label);modal('Ota-onaga xabar · '+s.name,`<pre class="dv-pre" style="white-space:pre-wrap;background:var(--soft);border-radius:12px;padding:12px;font:inherit;font-size:14px;margin:0">${esc(txt)}</pre>`,[{label:'Yopish',value:null,cls:'ghost'},{label:'Nusxa olish',value:'c'}]).then(v=>{if(v=='c')copy(txt)})}break;
 case 'reptext':copy(reportText(g,period(st.ui.per)));break;
 case 'allpar':{const P=period(st.ui.per);copy(active(g).map(x=>parentText(g,x,P.from,P.to,st.opt,P.label)).join('\n\n— — —\n\n'));break}
 case 'paytog':if(s){const sn=snap();const m=g.pay[st.ui.ym]=g.pay[st.ui.ym]||{};const p=payOf(g,s,st.ui.ym);if(p.st=='ok')delete m[s.id];else m[s.id]=p.fee;save();render();undoT(p.st=='ok'?'To‘lov bekor qilindi':s.name+': to‘landi',sn)}break;
 case 'paysum':if(s){const p=payOf(g,s,st.ui.ym);const v=await promptBox(s.name+' · '+ymT(st.ui.ym)+' to‘lovi (so‘m)',p.paid?String(p.paid):'',String(p.fee));if(v==null)break;const x=v.trim()===''?0:pnum(v);if(isNaN(x)||x<0){toast('Summa noto‘g‘ri');break}const sn=snap();const m=g.pay[st.ui.ym]=g.pay[st.ui.ym]||{};if(x)m[s.id]=Math.round(x);else delete m[s.id];save();render();undoT('Saqlandi',sn)}break;
 case 'payall':{const sn=snap();const m=g.pay[st.ui.ym]=g.pay[st.ui.ym]||{};g.students.filter(x=>!x.arch&&(!x.joined||ymOf(x.joined)<=st.ui.ym)).forEach(x=>{const p=payOf(g,x,st.ui.ym);if(p.fee)m[x.id]=p.fee});save();render();undoT('Hammasi to‘ladi deb belgilandi',sn);break}
 case 'paytext':copy(payText(g,st.ui.ym));break;
 case 'optlate':st.opt.late=+b.dataset.v;save();render();break;
 case 'optexc':st.opt.exc=b.dataset.v;save();render();break;
 case 'backup':copy(JSON.stringify(st));break;
 }}
function onChange(e){const t=e.target,f=t.dataset&&t.dataset.f;if(!f)return;const g=grp();
 if(f=='date'){if(/^\d{4}-\d{2}-\d{2}$/.test(t.value)){st.ui.date=t.value;save();render()}}
 else if(f=='off'&&g){const sn=snap();if(t.checked)g.off[st.ui.date]=1;else delete g.off[st.ui.date];save();render();if(t.checked)undoT('Bu kun “dars bo‘lmadi” deb belgilandi',sn)}
 else if(f=='topic'&&g){const v=String(t.value||'').trim().slice(0,200);if(v)g.les[st.ui.date]={topic:v};else delete g.les[st.ui.date];save()}
 else if(f=='pt'&&g){const sid=t.dataset.sid,d=st.ui.date;const raw=String(t.value||'').trim();const P=g.pts[d]=g.pts[d]||{};if(!raw){delete P[sid];save();return}const v=pnum(raw);if(isNaN(v)||v<0||(g.max&&v>g.max*1.0001)){toast('Ball 0 dan '+num(g.max||5)+' gacha bo‘lsin');t.value='';delete P[sid];save();return}P[sid]=v;
  if(!(g.att[d]||{})[sid])setAtt(g,d,sid,'k');save();render()}
 else if(f=='teacher'){st.opt.teacher=String(t.value||'').trim().slice(0,60);save()}}
function onInput(e){const t=e.target;if(t.dataset&&t.dataset.f=='q'){const g=grp();if(!g)return;const box=$('dv-rows');if(box)box.innerHTML=rowsHtml(g,active(g).filter(s=>inRange(s,st.ui.date)),st.ui.date,g.att[st.ui.date]||{},g.pts[st.ui.date]||{},st.opt.mode,t.value)}}

FI.app(K,{
 init(sec){init(sec)},
 onShow(){if(!el)return;st=load();render()},
 summary(){const s=load(),td=ds(T0()),wd=T0().getDay();if(!s.groups.length)return{value:'—',label:'guruh qo‘shing'};const P=period('oy');let sum=0,n=0;s.groups.forEach(g=>ranking(g,P.from,P.to,s.opt,td).forEach(x=>{if(x.r.pct!=null){sum+=x.r.pct;n++}}));
  const today=s.groups.filter(g=>(g.days||[]).includes(wd)&&!g.off[td]);const unm=today.filter(g=>active(g).some(x=>inRange(x,td)&&!(g.att[td]||{})[x.id])).length;
  return{value:n?pctT(sum/n):s.groups.length+' guruh',label:[n?'davomat shu oy':'',today.length?(unm?'bugun '+unm+' guruh belgilanmagan':'bugungi davomat tayyor'):'bugun dars yo‘q'].filter(Boolean).join(' · ')}},
 onHide(){},
 _t:{ST,CYCLE,nextSt,lessonDates,stats,streak,monthGrid,parseNames,payOf,debts,ranking,parentText,seed,fix,newGroup,newStud,shiftYm,dayText,payText,reportText:(g,p)=>{const o=st;st=st||load();const r=reportText(g,p);st=o;return r}}
});
})();
