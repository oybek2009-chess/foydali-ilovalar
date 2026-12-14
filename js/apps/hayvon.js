/* ====== Uy hayvonlari ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,addM,dayDiff,num,som,pnum,uid,OYLAR,HK,cap,fdate,fshort,PAL,toast,modal,confirmBox,copy}=FI;
const K='hayvon';
/* turlar: kalit, nomi, belgi yo‘li, vazn birligi, standart parvarish ishlari [nomi, kun] */
const KINDS=[
 ['mushuk','Mushuk','M5 10V4l4 3h6l4-3v6c0 5-3 8-7 8s-7-3-7-8z M9.5 11.5h.01 M14.5 11.5h.01 M11 14.5h2l-1 1z','kg',[['Tirnoq olish',14],['Lotok qumini to‘liq almashtirish',7],['Junini tarash',3],['Quloq va ko‘zni tekshirish',14]]],
 ['it','It','M8 4L4 7v5l3 1 M16 4l4 3v5l-3 1 M8 4h8 M7 9v5c0 3 2 6 5 6s5-3 5-6V9 M10 11h.01 M14 11h.01 M11 15h2l-1 1.5z','kg',[['Cho‘miltirish',30],['Tirnoq olish',21],['Junini tarash',3],['Tish tozalash',7]]],
 ['qush','Qush','M16 7a3 3 0 1 0-6 0v4l-6 6h8a6 6 0 0 0 6-6V9l3-1-3-1 M14 7h.01 M9 17l-2 4 M12 17l1 4','g',[['Qafasni tozalash',7],['Suv va idishlarni yuvish',1],['To‘shamani almashtirish',3]]],
 ['baliq','Baliq','M3 12c3-5 9-6 14-3l4-3v12l-4-3c-5 3-11 2-14-3z M7 11h.01','g',[['Suvning 25 % ini almashtirish',7],['Filtrni yuvish',30],['Akvarium oynasini tozalash',14]]],
 ['quyon','Quyon','M9 10V4a1.5 1.5 0 0 1 3 0v5 M13 9V4a1.5 1.5 0 0 1 3 0v6 M6 15a6 5 0 0 0 12 0 6 5 0 0 0-12 0z M10 14h.01 M14 14h.01','kg',[['Qafasni tozalash',3],['Tirnoq olish',30],['Junini tarash',7]]],
 ['boshqa','Boshqa','M12 21c-3 0-5-2-5-4s2-4 5-4 5 2 5 4-2 4-5 4z M6 11a1.8 2.2 0 1 0 0-.01 M18 11a1.8 2.2 0 1 0 0-.01 M9.5 7a1.8 2.2 0 1 0 0-.01 M14.5 7a1.8 2.2 0 1 0 0-.01','g',[['Joyini tozalash',7]]]];
const kindOf=k=>KINDS.find(x=>x[0]==k)||KINDS[KINDS.length-1];
const MED=[['emlash','Emlash','#1d6fb8'],['gijja','Gijjaga qarshi','#1f8a4c'],['burga','Burga va kanaga qarshi','#b7791f'],['vet','Veterinar ko‘rigi','#8e44ad'],['tahlil','Tahlil','#0f8a8a'],['oper','Operatsiya / sterilizatsiya','#c62828'],['dori','Dori kursi','#d63384'],['boshqa','Boshqa','#6b7280']];
const medOf=k=>MED.find(x=>x[0]==k)||MED[MED.length-1];
const EXC=[['ozuqa','Ozuqa','#ff4f00'],['vet','Veterinar','#8e44ad'],['dori','Dori va emlash','#d63384'],['aks','Aksessuar va o‘yinchoq','#1d6fb8'],['gig','Gigiyena','#0f8a8a'],['qum','Qum va to‘shama','#b7791f'],['groom','Parvarish (grooming)','#1f8a4c'],['boshqa','Boshqa','#6b7280']];
const excOf=k=>EXC.find(x=>x[0]==k)||EXC[EXC.length-1];
const NTAG=[['','—'],['xulq','Xulq'],['sogliq','Sog‘liq'],['ovqat','Ovqatlanish'],['yutuq','Yutuq'],['boshqa','Boshqa']];
const ico=(k,sz)=>`<svg viewBox="0 0 24 24" width="${sz||22}" height="${sz||22}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${kindOf(k)[2]}"/></svg>`;

/* ---------- sof funksiyalar ---------- */
const T0=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
function ageOf(birth,T){if(!birth)return null;const b=pd(birth);T=T||T0();if(isNaN(b)||b>T)return null;let y=T.getFullYear()-b.getFullYear(),m=T.getMonth()-b.getMonth(),d=T.getDate()-b.getDate();if(d<0){m--;d+=new Date(T.getFullYear(),T.getMonth(),0).getDate()}if(m<0){y--;m+=12}
 const days=dayDiff(b,T);const text=y?y+' yosh'+(m?' '+m+' oy':''):m?m+' oylik'+(d&&m<3?' '+d+' kun':''):days+' kunlik';return{y,m,d,days,text}}
function nextBday(birth,T){if(!birth)return null;T=T||T0();const b=pd(birth);if(isNaN(b))return null;let n=new Date(T.getFullYear(),b.getMonth(),Math.min(b.getDate(),new Date(T.getFullYear(),b.getMonth()+1,0).getDate()));if(n<T)n=new Date(T.getFullYear()+1,b.getMonth(),Math.min(b.getDate(),new Date(T.getFullYear()+1,b.getMonth()+1,0).getDate()));return{date:n,left:dayDiff(T,n),age:n.getFullYear()-b.getFullYear()}}
const mkey=r=>(r.type||'')+'|'+String(r.name||'').trim().toLowerCase();
/* sog‘liq: har tur+nom bo‘yicha oxirgi yozuv, keyingi muddat foydalanuvchi kiritgan sana */
function medDue(p,T){T=T||T0();const last={};(p.med||[]).forEach(r=>{const k=mkey(r);if(!last[k]||r.d>last[k].d||(r.d==last[k].d&&(r.next||'')>(last[k].next||'')))last[k]=r});
 return Object.values(last).filter(r=>r.next).map(r=>({p,kind:'med',r,name:r.name||medOf(r.type)[1],next:r.next,left:dayDiff(T,pd(r.next))})).sort((a,b)=>a.left-b.left)}
/* parvarish ishi: oxirgisi + oraliq; hech qachon bajarilmagan bo‘lsa — bugun */
function careNext(c,T){T=T||T0();const int=Math.max(1,+c.int||1);if(!c.last)return{next:ds(T),left:0,never:true,int};const n=addD(pd(c.last),int);return{next:ds(n),left:dayDiff(T,n),never:false,int}}
function careDue(p,T){T=T||T0();return(p.care||[]).map(c=>Object.assign({p,kind:'care',c,name:c.name},careNext(c,T))).sort((a,b)=>a.left-b.left)}
function allDue(pets,T,ahead){T=T||T0();ahead=ahead==null?7:ahead;const out=[];pets.forEach(p=>{if(p.gone)return;medDue(p,T).forEach(x=>{if(x.left<=ahead)out.push(x)});careDue(p,T).forEach(x=>{if(x.left<=ahead)out.push(x)})});return out.sort((a,b)=>a.left-b.left||(a.kind=='med'?-1:1))}
function feedState(p,d){const done=(p.fed||{})[d]||[];const L=(p.feed||[]).slice().sort((a,b)=>String(a.t).localeCompare(String(b.t)));return{list:L.map(f=>({f,done:done.includes(f.id)})),n:L.length,done:L.filter(f=>done.includes(f.id)).length}}
const ym=d=>String(d).slice(0,7);
function monthTotals(pets,pid){const m={};pets.forEach(p=>{if(pid&&p.id!=pid)return;(p.exp||[]).forEach(e=>{const k=ym(e.d);m[k]=(m[k]||0)+(+e.amt||0)})});return m}
function monthCats(pets,pid,key){const c={};pets.forEach(p=>{if(pid&&p.id!=pid)return;(p.exp||[]).forEach(e=>{if(ym(e.d)==key)c[e.cat]=(c[e.cat]||0)+(+e.amt||0)})});return c}
function wStats(p,T){T=T||T0();const W=(p.w||[]).slice().sort((a,b)=>a.d.localeCompare(b.d));if(!W.length)return null;const last=W[W.length-1];const from=ds(addD(T,-30));const prev=W.filter(x=>x.d<=from).pop()||W[0];
 const vs=W.map(x=>+x.v);return{W,last,prev,delta:+last.v-+prev.v,pct:+prev.v?(+last.v-+prev.v)/+prev.v*100:0,min:Math.min(...vs),max:Math.max(...vs)}}
const leftT=n=>n<0?(-n)+' kun o‘tdi':n==0?'bugun':n==1?'ertaga':n+' kundan keyin';
const ymT=k=>{const[a,b]=k.split('-').map(Number);return cap(OYLAR[b-1])+' '+a};
const shiftYm=(k,n)=>{const[a,b]=k.split('-').map(Number);const d=new Date(a,b-1+n,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)};
const wFmt=(v,u)=>num(u=='g'?Math.round(+v):Math.round(+v*100)/100)+' '+u;

/* ---------- ma’lumot ---------- */
function base(){return{v:1,pets:[],ui:{tab:'bugun',pid:'',pf:'',ym:ym(today()),vp:''}}}
function newPet(o){const k=kindOf(o.kind||'mushuk');return Object.assign({id:uid(),name:'',kind:k[0],breed:'',sex:'',birth:'',col:PAL[0],chip:'',note:'',wunit:k[3],feed:[],care:k[4].map(([n,i])=>({id:uid(),name:n,int:i,last:'',hist:[]})),med:[],w:[],exp:[],notes:[],fed:{},gone:false},o)}
function seed(){const s=base(),T=T0();const D=n=>ds(addD(T,n));const M=n=>ds(addM(T,n));
 const a=newPet({name:'Momiq',kind:'mushuk',breed:'Britaniya kalta junli',sex:'urg‘ochi',birth:ds(addD(addM(T,-38),-9)),col:PAL[7],chip:'643 094 100 245 118',note:'Sterilizatsiya qilingan. Tovuqli ozuqani yaxshi ko‘radi.'});
 a.feed=[{id:uid(),t:'08:00',what:'Quruq ozuqa',amt:'30 g'},{id:uid(),t:'14:00',what:'Nam ozuqa (paket)',amt:'½ paket'},{id:uid(),t:'20:00',what:'Quruq ozuqa',amt:'30 g'}];
 a.care[0].last=D(-12);a.care[1].last=D(-6);a.care[2].last=D(-1);a.care[3].last=D(-13);
 a.med=[{id:uid(),type:'emlash',name:'Kompleks vaksina (yillik)',d:D(-300),next:D(65),clinic:'“Doktor Vet” klinikasi',cost:180000,note:'Veterinar tavsiyasi: yiliga bir marta'},{id:uid(),type:'gijja',name:'Gijjaga qarshi tabletka',d:D(-95),next:D(-5),clinic:'',cost:45000,note:''},{id:uid(),type:'vet',name:'Profilaktik ko‘rik',d:D(-300),next:'',clinic:'“Doktor Vet” klinikasi',cost:100000,note:'Hammasi joyida'}];
 a.w=[[-170,4.1],[-140,4.2],[-110,4.25],[-80,4.3],[-50,4.4],[-20,4.45],[-3,4.5]].map(([n,v])=>({id:uid(),d:D(n),v}));
 a.notes=[{id:uid(),d:D(-6),tag:'xulq',text:'Yangi tirnoq taxtachasini yoqtirdi, divanni tirnamay qo‘ydi.'},{id:uid(),d:D(-40),tag:'sogliq',text:'Ikki kun kam ovqat yedi, keyin tiklandi.'}];
 const b=newPet({name:'Bars',kind:'it',breed:'O‘rta Osiyo cho‘pon iti (alabay)',sex:'erkak',birth:ds(addD(addM(T,-61),12)),col:PAL[3],note:'Hovlida yashaydi. Kuniga 2 marta sayr.'});
 b.feed=[{id:uid(),t:'07:30',what:'Bo‘tqa go‘sht bilan',amt:'1,2 kg'},{id:uid(),t:'19:00',what:'Quruq ozuqa',amt:'500 g'}];
 b.care[0].last=D(-27);b.care[1].last=D(-10);b.care[2].last=D(-2);b.care[3].last=D(-6);
 b.med=[{id:uid(),type:'emlash',name:'Quturishga qarshi emlash',d:D(-345),next:D(20),clinic:'Tuman veterinariya stansiyasi',cost:60000,note:'Guvohnoma olingan'},{id:uid(),type:'burga',name:'Kanaga qarshi tomchi',d:D(-27),next:D(3),clinic:'',cost:85000,note:''},{id:uid(),type:'gijja',name:'Gijjaga qarshi tabletka',d:D(-60),next:D(30),clinic:'',cost:40000,note:''}];
 b.w=[[-150,52],[-90,53.1],[-30,53.6],[-2,54]].map(([n,v])=>({id:uid(),d:D(n),v}));
 const c=newPet({name:'Kesha',kind:'qush',breed:'To‘lqinsimon to‘tiqush',sex:'erkak',birth:ds(addM(T,-16)),col:PAL[2],note:'“Salom” va “Kesha yaxshi” deydi.'});
 c.feed=[{id:uid(),t:'09:00',what:'Don aralashmasi',amt:'2 choy qoshiq'},{id:uid(),t:'15:00',what:'Meva yoki ko‘kat',amt:'bir bo‘lak'}];c.care[0].last=D(-8);c.care[1].last=D(-1);c.care[2].last=D(-2);
 c.w=[[-120,36],[-60,37],[-7,38]].map(([n,v])=>({id:uid(),d:D(n),v}));c.notes=[{id:uid(),d:D(-15),tag:'yutuq',text:'Yangi so‘z o‘rgandi: “choy”.'}];
 const E=(p,ago,cat,amt,note)=>p.exp.push({id:uid(),d:ds(addD(T,-ago)),cat,amt,note:note||''});
 for(let i=0;i<6;i++){E(a,i*30+2,'ozuqa',185000+i%2*15000,'Quruq va nam ozuqa');E(a,i*30+10,'qum',62000,'Silikagel qum');E(b,i*30+4,'ozuqa',320000,'Go‘sht, yorma, quruq ozuqa');E(c,i*30+6,'ozuqa',28000,'Don aralashmasi')}
 E(a,95,'dori',45000,'Gijjaga qarshi');E(a,300,'vet',100000,'Ko‘rik');E(a,12,'aks',75000,'Tirnoq taxtachasi');E(b,27,'dori',85000,'Kanaga qarshi tomchi');E(b,60,'dori',40000,'Gijjaga qarshi');E(c,40,'aks',55000,'Yangi o‘yinchoq va oyna');E(a,3,'gig',38000,'Shampun');
 const td=today();a.fed[td]=[a.feed[0].id];b.fed[td]=[b.feed[0].id];
 s.pets=[a,b,c];s.ui.vp=a.id;return s}
function fix(s){const b=base();if(!s||typeof s!='object')return b;if(!Array.isArray(s.pets))s.pets=[];
 s.pets=s.pets.filter(p=>p&&p.id).map(p=>{const x=Object.assign(newPet({kind:p.kind}),p);['feed','care','med','w','exp','notes'].forEach(k=>{if(!Array.isArray(x[k]))x[k]=[]});if(!x.fed||typeof x.fed!='object')x.fed={};x.care.forEach(c=>{if(!Array.isArray(c.hist))c.hist=[]});return x});
 s.ui=Object.assign(b.ui,s.ui||{});if(!/^\d{4}-\d{2}$/.test(s.ui.ym))s.ui.ym=b.ui.ym;return s}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=seed();S.set(K,n);return n}

/* ---------- ilova ---------- */
let st,el;
function trimFed(){const lim=ds(addD(T0(),-60));st.pets.forEach(p=>{Object.keys(p.fed).forEach(k=>{if(k<lim)delete p.fed[k]})})}
const save=()=>{trimFed();S.set(K,st)};
const snap=()=>JSON.stringify(st);
const undoT=(m,sn)=>toast(m,{undo:()=>{st=fix(JSON.parse(sn));save();render()}});
const pet=id=>st.pets.find(p=>p.id==id);
const alive=()=>st.pets.filter(p=>!p.gone);
const TABS=[['bugun','Bugun'],['hayvon','Hayvonlar'],['sogliq','Sog‘liq'],['vazn','Vazn'],['xarajat','Xarajatlar'],['parvarish','Parvarish'],['kundalik','Kundalik'],['umumiy','Umumiy']];
const DISC=`<p class="hv-disc" role="note"><b>Veterinar maslahati asosida.</b> Ilovada tayyor emlash yoki davolash jadvali yo‘q — sanalar va keyingi muddatlarni veterinaringiz tavsiyasiga ko‘ra o‘zingiz kiritasiz. Ilova tibbiy maslahat bermaydi; hayvoningiz betob bo‘lsa, veterinarga murojaat qiling.</p>`;

const CSS=`<style>
#hayvon .hv-tabs{margin-bottom:12px;overflow-x:auto;max-width:100%;flex-wrap:nowrap}#hayvon .hv-tabs button{flex:none}
#hayvon .hv-pf{display:flex;gap:6px;overflow-x:auto;max-width:100%;padding-bottom:4px;margin-bottom:12px}#hayvon .hv-pf .chip{flex:none;display:inline-flex;align-items:center;gap:6px}
#hayvon .hv-av{width:42px;height:42px;border-radius:13px;display:grid;place-items:center;flex:none;color:var(--c);background:color-mix(in srgb,var(--c) 17%,transparent)}
#hayvon .hv-av.sm{width:26px;height:26px;border-radius:8px}#hayvon .hv-av.lg{width:64px;height:64px;border-radius:18px}
#hayvon .hv-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px;margin-bottom:14px}
#hayvon .hv-st .stat b{display:block;font-size:clamp(18px,2.4vw,24px)}#hayvon .hv-st .stat small{display:block;color:var(--mut)}
#hayvon .hv-r{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 12px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line)}
#hayvon .hv-r small{display:block;color:var(--mut);font-size:13px}#hayvon .hv-r .ac{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end;align-items:center}
#hayvon .hv-b{display:inline-block;border-radius:20px;padding:1px 9px;font-size:12px;font-weight:600;background:var(--soft2);color:var(--mut);white-space:nowrap}
#hayvon .hv-b.bad{background:color-mix(in srgb,var(--bad) 14%,transparent);color:var(--bad)}#hayvon .hv-b.warn{background:color-mix(in srgb,var(--warn) 18%,transparent);color:var(--warn)}#hayvon .hv-b.ok{background:color-mix(in srgb,var(--ok) 15%,transparent);color:var(--ok)}
#hayvon .hv-k{display:inline-flex;align-items:center;gap:5px;font-weight:600;font-size:13px}#hayvon .hv-k i{width:9px;height:9px;border-radius:50%;background:var(--k);display:inline-block}
#hayvon .hv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:10px}
#hayvon .hv-card{border:1px solid var(--line);border-radius:16px;padding:12px;background:var(--card);color:var(--ink);text-align:left;font-weight:400;white-space:normal;display:flex;flex-direction:column;gap:8px;min-height:0;cursor:pointer}
#hayvon .hv-card:hover{background:var(--soft)}#hayvon .hv-card.gone{opacity:.6}
#hayvon .hv-card .top{display:flex;gap:10px;align-items:center}#hayvon .hv-card small{color:var(--mut);font-size:13px}
#hayvon .hv-feed{display:flex;flex-wrap:wrap;gap:6px}
#hayvon .hv-fb{display:inline-flex;align-items:center;gap:8px;background:var(--soft);color:var(--ink);font-weight:400;border-radius:12px;padding:6px 12px;border:2px solid transparent;min-height:40px;white-space:normal;text-align:left}
#hayvon .hv-fb .bx{width:20px;height:20px;border-radius:6px;border:2px solid var(--mut);display:grid;place-items:center;flex:none;font-size:13px;line-height:1}
#hayvon .hv-fb.on{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 10%,var(--soft))}#hayvon .hv-fb.on .bx{background:var(--ok);border-color:var(--ok);color:#fff}
#hayvon .hv-fb small{color:var(--mut)}
#hayvon .hv-pg{margin-bottom:12px}#hayvon .hv-pg h4{margin:10px 0 6px;display:flex;align-items:center;gap:8px;font-size:15px}
#hayvon .hv-head{display:flex;flex-wrap:wrap;gap:12px 16px;align-items:center;margin-bottom:12px}
#hayvon .hv-head h3{margin:0;font-size:22px}#hayvon .hv-head .grow{flex:1 1 200px}
#hayvon .hv-info{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:8px;margin-bottom:12px}
#hayvon .hv-info div{background:var(--soft);border-radius:12px;padding:8px 12px;font-size:14px}#hayvon .hv-info span{display:block;color:var(--mut);font-size:12px}
#hayvon .hv-chart{width:100%;height:auto;display:block;background:var(--soft);border-radius:14px}
#hayvon .hv-chart text{font-size:11px;fill:var(--mut)}
#hayvon .hv-wf{display:flex;flex-wrap:wrap;gap:8px;align-items:end;margin:10px 0}#hayvon .hv-wf label{font-size:13px}#hayvon .hv-wf input{width:140px}
#hayvon .hv-disc{font-size:13px;color:var(--mut);background:var(--soft);border-radius:12px;padding:10px 12px;margin:14px 0 0;border-left:4px solid var(--warn)}
#hayvon .hv-note{padding:10px 0;border-bottom:1px solid var(--line)}#hayvon .hv-note p{margin:4px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}
#hayvon .hv-nf{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end;margin-bottom:10px}#hayvon .hv-nf textarea{min-height:60px}
#hayvon .hv-sum{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:12px}
#hayvon .hv-sum .box{display:grid;gap:8px}
#hayvon .hv-sum dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 10px;margin:0;font-size:14px}#hayvon .hv-sum dt{color:var(--mut)}#hayvon .hv-sum dd{margin:0;overflow-wrap:anywhere}
.hv-fm{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px}.hv-fm .hv-w{grid-column:1/-1}
.hv-cols{display:flex;flex-wrap:wrap;gap:6px}.hv-cols label{display:inline-flex}.hv-cols input{position:absolute;opacity:0;width:1px;height:1px}
.hv-cols span{width:32px;height:32px;border-radius:50%;background:var(--c);display:inline-block;border:3px solid var(--card);box-shadow:0 0 0 1px var(--line);cursor:pointer}
.hv-cols input:checked+span{box-shadow:0 0 0 3px var(--ink)}.hv-cols input:focus-visible+span{outline:3px solid var(--acc);outline-offset:2px}
.hv-qd{display:flex;flex-wrap:wrap;gap:6px}
@media(max-width:560px){#hayvon .hv-r{grid-template-columns:auto minmax(0,1fr)}#hayvon .hv-r .ac{grid-column:1/-1;justify-content:flex-start}#hayvon .hv-nf{grid-template-columns:minmax(0,1fr)}#hayvon .hv-wf input{width:120px}}
</style>`;

function fld(f,v){const id='hv-f-'+f.k;const val=v==null?'':v;let inp;
 if(f.t=='select')inp=`<select id="${id}" name="${f.k}">${f.o.map(([a,b])=>`<option value="${esc(a)}"${String(a)==String(val)?' selected':''}>${esc(b)}</option>`).join('')}</select>`;
 else if(f.t=='area')inp=`<textarea id="${id}" name="${f.k}" placeholder="${esc(f.ph||'')}" style="min-height:64px">${esc(val)}</textarea>`;
 else if(f.t=='check')return`<label class="ck${f.w?' hv-w':''}"><input type="checkbox" id="${id}" name="${f.k}"${val?' checked':''}> ${esc(f.l)}</label>`;
 else inp=`<input id="${id}" name="${f.k}" type="${f.t=='num'?'text':f.t||'text'}"${f.t=='num'?' inputmode="decimal"':''}${f.list?` list="${f.list}"`:''} value="${esc(val)}" placeholder="${esc(f.ph||'')}" autocomplete="off">`;
 return`<label class="f${f.w?' hv-w':''}" for="${id}">${esc(f.l)}${inp}</label>`}
function form(title,fields,v,opt){v=v||{};opt=opt||{};const body=`<div class="hv-fm">${fields.map(f=>f.html!=null?f.html:fld(f,v[f.k])).join('')}</div>`;
 const bt=(opt.del?[{label:opt.delLabel||'O‘chirish',value:'__del',cls:'danger'}]:[]).concat([{label:'Bekor qilish',value:null,cls:'ghost'},{label:opt.ok||'Saqlash',value:m=>{const o={};fields.forEach(f=>{if(!f.k)return;const x=m.querySelector('[name="'+f.k+'"]');if(!x)return;o[f.k]=f.t=='check'?!!x.checked:String(x.value||'').trim()});const c=m.querySelector('input[name="col"]:checked');if(c)o.col=c.value;return o}}]);
 return modal(title,body,bt,{enter:true,onOpen:opt.onOpen})}
const P2=v=>{const x=pnum(v);return isNaN(x)?NaN:x};

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Uy hayvonlari</h2><p class="sub">Mushuk, it, qush, baliq va boshqalar: ovqatlanish jadvali, emlash va veterinar sanalari, vazn grafigi, xarajatlar, parvarish ishlari va kundalik.</p></div><div class="row tight"><button type="button" data-a="addpet">+ Hayvon</button></div></div>
 <div class="seg hv-tabs" id="hv-tabs" role="tablist" aria-label="Bo‘limlar"></div><div id="hv-pf"></div><div id="hv-body" role="tabpanel"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);
 el.addEventListener('keydown',e=>{const b=e.target;if(b&&b.dataset&&b.dataset.enter&&e.key=='Enter'&&b.tagName!='TEXTAREA'){e.preventDefault();const x=el.querySelector('[data-a="'+b.dataset.enter+'"]');if(x)x.click();return}
  if(b&&b.tagName=='TEXTAREA'&&b.dataset.enter&&e.key=='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();const x=el.querySelector('[data-a="'+b.dataset.enter+'"]');if(x)x.click();return}
  if(!b||!b.closest||!b.closest('[role=tablist]'))return;if(e.key!='ArrowRight'&&e.key!='ArrowLeft')return;e.preventDefault();const i=TABS.findIndex(t=>t[0]==st.ui.tab);const n=TABS[(i+(e.key=='ArrowRight'?1:-1)+TABS.length)%TABS.length][0];setTab(n);const f=el.querySelector('[data-tab="'+n+'"]');if(f&&f.focus)f.focus()});
 render()}
function setTab(n){st.ui.tab=n;st.ui.pid='';save();render()}
const PFTABS=['sogliq','xarajat','parvarish','kundalik','vazn'];
function render(){if(!el)return;const T=T0();const due=allDue(st.pets,T,0).length;
 $('hv-tabs').innerHTML=TABS.map(([k,l])=>`<button type="button" role="tab" data-tab="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}" tabindex="${st.ui.tab==k?0:-1}">${l}${k=='bugun'&&due?` <span class="hv-b bad">${due}</span>`:''}</button>`).join('');
 const t=st.ui.tab;const showPf=PFTABS.includes(t)&&st.pets.length>1;
 if(t=='vazn'&&!pet(st.ui.vp))st.ui.vp=(alive()[0]||st.pets[0]||{}).id||'';
 $('hv-pf').innerHTML=showPf?`<div class="hv-pf" role="group" aria-label="Hayvon bo‘yicha">${t=='vazn'?'':`<button type="button" class="chip${!st.ui.pf?' on':''}" data-a="pf" data-v="" aria-pressed="${!st.ui.pf}">Hammasi</button>`}${st.pets.map(p=>{const on=t=='vazn'?st.ui.vp==p.id:st.ui.pf==p.id;return`<button type="button" class="chip${on?' on':''}" data-a="pf" data-v="${p.id}" aria-pressed="${on}"><span class="hv-av sm" style="--c:${esc(p.col)}">${ico(p.kind,16)}</span>${esc(p.name)}</button>`}).join('')}</div>`:'';
 if(st.ui.pf&&!pet(st.ui.pf))st.ui.pf='';
 $('hv-body').innerHTML=!st.pets.length&&t!='umumiy'?vEmpty():t=='hayvon'&&st.ui.pid&&pet(st.ui.pid)?vPet(pet(st.ui.pid)):({bugun:vToday,hayvon:vPets,sogliq:vHealth,vazn:vWeight,xarajat:vExp,parvarish:vCare,kundalik:vNotes,umumiy:vSum}[t]||vToday)()}
const av=(p,c)=>`<span class="hv-av${c?' '+c:''}" style="--c:${esc(p.col)}">${ico(p.kind,c=='lg'?34:c=='sm'?16:22)}</span>`;
const pfList=()=>st.ui.pf&&pet(st.ui.pf)?[pet(st.ui.pf)]:st.pets;
const leftB=n=>`<span class="hv-b ${n<0?'bad':n==0?'warn':n<=7?'ok':''}">${leftT(n)}</span>`;
function vEmpty(){return`<div class="empty">Hali hayvon qo‘shilmagan.<br><button type="button" data-a="addpet" style="margin-top:10px">+ Birinchi hayvonni qo‘shish</button></div>${DISC}`}

/* ---------- Bugun ---------- */
function dueRow(x,showPet){const isMed=x.kind=='med';const col=isMed?medOf(x.r.type)[2]:'var(--acc)';
 return`<div class="hv-r">${av(x.p)}<div><b>${esc(x.name)}</b>${showPet?' <span class="muted small">'+esc(x.p.name)+'</span>':''}<small><span class="hv-k" style="--k:${col}"><i></i>${isMed?esc(medOf(x.r.type)[1]):'Parvarish · har '+x.int+' kunda'}</span> · ${isMed?'muddat '+esc(fshort(pd(x.next))):x.never?'hali bajarilmagan':'oxirgisi '+esc(fshort(pd(x.c.last)))}</small></div>
 <div class="ac">${leftB(x.left)}${isMed?`<button type="button" class="sm" data-a="meddone" data-id="${x.p.id}" data-r="${x.r.id}">Bajarildi…</button>`:`<button type="button" class="sm" data-a="caredone" data-id="${x.p.id}" data-c="${x.c.id}">Bajarildi</button>`}</div></div>`}
function feedBlock(p,d){const F=feedState(p,d);if(!F.n)return`<p class="muted small" style="margin:0">Ovqatlanish jadvali yo‘q. <button type="button" class="link" data-a="open" data-id="${p.id}">Qo‘shish</button></p>`;
 return`<div class="hv-feed">${F.list.map(({f,done})=>`<button type="button" class="hv-fb${done?' on':''}" data-a="feed" data-id="${p.id}" data-f="${f.id}" aria-pressed="${done}"><span class="bx" aria-hidden="true">${done?'✓':''}</span><span><b>${esc(f.t)}</b> ${esc(f.what)}${f.amt?` <small>${esc(f.amt)}</small>`:''}</span></button>`).join('')}</div>`}
function vToday(){const T=T0(),td=ds(T),P=alive();let fn=0,fd=0;P.forEach(p=>{const F=feedState(p,td);fn+=F.n;fd+=F.done});
 const D=allDue(st.pets,T,7);const over=D.filter(x=>x.left<0).length;const bd=P.map(p=>({p,b:nextBday(p.birth,T)})).filter(x=>x.b&&x.b.left<=30).sort((a,b)=>a.b.left-b.b.left);
 const now=new Date(),hm=pad(now.getHours())+':'+pad(now.getMinutes());const nx=[];P.forEach(p=>feedState(p,td).list.forEach(x=>{if(!x.done&&x.f.t>=hm)nx.push({p,f:x.f})}));nx.sort((a,b)=>a.f.t.localeCompare(b.f.t));
 const mon=monthTotals(st.pets,'')[ym(td)]||0;
 return`<div class="hv-st"><div class="stat${fd<fn?' hi':''}"><small>Bugungi ovqat</small><b>${fd} / ${fn}</b><small>${nx.length?'keyingisi '+esc(nx[0].f.t)+' — '+esc(nx[0].p.name):fn&&fd==fn?'hammasi berildi':'jadval yo‘q'}</small></div>
 <div class="stat"><small>Muddati o‘tgan</small><b class="${over?'bad':''}">${over}</b><small>sog‘liq va parvarish</small></div><div class="stat"><small>7 kun ichida</small><b>${D.filter(x=>x.left>=0).length}</b><small>ish va muddat</small></div><div class="stat"><small>Shu oy xarajat</small><b>${som(mon)}</b></div></div>
 <div class="row between"><h3 style="margin:0">Ovqatlanish — bugun</h3>${fn>fd?'<button type="button" class="ghost sm" data-a="feedall">Hammasi berildi</button>':''}</div>
 ${P.map(p=>`<div class="hv-pg"><h4>${av(p,'sm')}${esc(p.name)} <span class="muted small">${feedState(p,td).done}/${feedState(p,td).n}</span></h4>${feedBlock(p,td)}</div>`).join('')}
 <h3>Muddatlar va parvarish (7 kun)</h3>${D.length?D.map(x=>dueRow(x,true)).join(''):'<div class="empty">Yaqin 7 kunda ish yo‘q.</div>'}
 ${bd.length?`<h3>Tug‘ilgan kunlar</h3>${bd.map(x=>`<div class="hv-r">${av(x.p)}<div><b>${esc(x.p.name)}</b><small>${x.b.age} yoshga to‘ladi · ${esc(fdate(x.b.date,true))}</small></div><div class="ac">${leftB(x.b.left)}</div></div>`).join('')}`:''}${DISC}`}

/* ---------- Hayvonlar ---------- */
function vPets(){const T=T0(),td=ds(T);return`<div class="hv-grid">${st.pets.map(p=>{const a=ageOf(p.birth,T),w=wStats(p,T),d=allDue([Object.assign({},p,{gone:false})],T,30)[0],F=feedState(p,td);
 return`<div class="hv-card${p.gone?' gone':''}" role="button" tabindex="0" data-a="open" data-id="${p.id}" aria-label="${esc(p.name)} — batafsil"><div class="top">${av(p)}<div><b>${esc(p.name)}</b>${p.gone?' <span class="hv-b">xotirada</span>':''}<br><small>${esc(kindOf(p.kind)[1])}${p.breed?' · '+esc(p.breed):''}</small></div></div>
 <small>${a?esc(a.text):'yoshi kiritilmagan'}${p.sex?' · '+esc(p.sex):''}${w?' · '+wFmt(w.last.v,p.wunit):''}</small>
 ${F.n?`<small>Bugun ovqat: ${F.done}/${F.n}</small>`:''}${d?`<small>${esc(d.name)}: <span class="${d.left<0?'bad':''}">${leftT(d.left)}</span></small>`:''}</div>`}).join('')}</div>
 <div class="row" style="margin-top:12px"><button type="button" data-a="addpet">+ Hayvon qo‘shish</button></div>`}
function vPet(p){const T=T0(),td=ds(T),a=ageOf(p.birth,T),b=nextBday(p.birth,T),w=wStats(p,T),D=allDue([Object.assign({},p,{gone:false})],T,30),mon=monthTotals(st.pets,p.id),tot=Object.values(mon).reduce((s,v)=>s+v,0);
 return`<div class="row" style="margin-bottom:10px"><button type="button" class="ghost sm" data-a="back">‹ Barcha hayvonlar</button></div>
 <div class="hv-head">${av(p,'lg')}<div class="grow"><h3>${esc(p.name)}</h3><div class="muted">${esc(kindOf(p.kind)[1])}${p.breed?' · '+esc(p.breed):''}${p.sex?' · '+esc(p.sex):''}</div></div><div class="row tight"><button type="button" class="ghost sm" data-a="editpet" data-id="${p.id}">Tahrirlash</button><button type="button" class="ghost sm" data-a="vetcopy" data-id="${p.id}">Veterinar uchun nusxa</button></div></div>
 <div class="hv-info"><div><span>Yoshi</span>${a?esc(a.text):'—'}</div><div><span>Tug‘ilgan</span>${p.birth?esc(fdate(pd(p.birth))):'—'}</div><div><span>Tug‘ilgan kunigacha</span>${b?leftT(b.left):'—'}</div><div><span>Oxirgi vazn</span>${w?wFmt(w.last.v,p.wunit)+' <small class="muted">'+esc(fshort(pd(w.last.d)))+'</small>':'—'}</div><div><span>Shu oy xarajat</span>${som(mon[ym(td)]||0)}</div><div><span>Jami xarajat</span>${som(tot)}</div>${p.chip?`<div><span>Chip raqami</span>${esc(p.chip)}</div>`:''}</div>
 ${p.note?`<p class="small" style="white-space:pre-wrap">${esc(p.note)}</p>`:''}
 <div class="grid g2"><div><div class="row between"><h3 style="margin:0">Ovqatlanish jadvali</h3><button type="button" class="ghost sm" data-a="addfeed" data-id="${p.id}">+ Ovqat vaqti</button></div>
 ${(p.feed||[]).length?feedState(p,td).list.map(({f,done})=>`<div class="hv-r"><span class="hv-b ${done?'ok':''}">${esc(f.t)}</span><div><b>${esc(f.what)}</b><small>${esc(f.amt||'')}${done?' · bugun berildi':''}</small></div><div class="ac"><button type="button" class="ghost sm" data-a="editfeed" data-id="${p.id}" data-f="${f.id}">Tahrir</button></div></div>`).join(''):'<p class="muted small">Ovqat vaqtlarini qo‘shing — bugungi ro‘yxatda belgilanadi.</p>'}</div>
 <div><h3 style="margin:0 0 4px">Yaqin 30 kun</h3>${D.length?D.map(x=>dueRow(x,false)).join(''):'<p class="muted small">Muddatli ish yo‘q.</p>'}</div></div>
 <div class="row" style="margin-top:12px">${PFTABS.map(t=>`<button type="button" class="ghost sm" data-a="goto" data-v="${t}" data-id="${p.id}">${esc(TABS.find(x=>x[0]==t)[1])} →</button>`).join('')}</div>`}

/* ---------- Sog‘liq ---------- */
function vHealth(){const T=T0(),L=pfList();const D=[];L.forEach(p=>medDue(p,T).forEach(x=>D.push(x)));D.sort((a,b)=>a.left-b.left);
 const R=[];L.forEach(p=>(p.med||[]).forEach(r=>R.push({p,r})));R.sort((a,b)=>b.r.d.localeCompare(a.r.d));const sum=R.reduce((s,x)=>s+(+x.r.cost||0),0);
 return`<div class="row between" style="margin-bottom:8px"><h3 style="margin:0">Keyingi muddatlar</h3><button type="button" data-a="addmed">+ Yozuv qo‘shish</button></div>
 ${D.length?D.map(x=>dueRow(x,L.length>1)).join(''):'<p class="muted small">Keyingi muddat kiritilgan yozuv yo‘q. Emlash yoki dori yozuvida “Keyingi muddat” sanasini kiriting.</p>'}
 <h3>Tarix <span class="muted small">${R.length} ta yozuv · ${som(sum)}</span></h3>
 ${R.length?R.map(({p,r})=>{const m=medOf(r.type);return`<div class="hv-r">${av(p)}<div><b>${esc(r.name||m[1])}</b>${L.length>1?' <span class="muted small">'+esc(p.name)+'</span>':''}<small><span class="hv-k" style="--k:${m[2]}"><i></i>${esc(m[1])}</span> · ${esc(fdate(pd(r.d)))}${r.next?' · keyingisi '+esc(fshort(pd(r.next))):''}${r.clinic?' · '+esc(r.clinic):''}${+r.cost?' · '+som(r.cost):''}</small>${r.note?`<small>${esc(r.note)}</small>`:''}</div><div class="ac"><button type="button" class="ghost sm" data-a="editmed" data-id="${p.id}" data-r="${r.id}">Tahrir</button></div></div>`}).join(''):'<div class="empty">Yozuv yo‘q.</div>'}${DISC}`}
async function editMed(p,r,pre){const isNew=!r;const P=alive().length?alive():st.pets;if(!P.length)return;p=p||pet(st.ui.pf)||P[0];
 const v=r?Object.assign({pid:p.id},r,{cost:r.cost?String(r.cost):''}):Object.assign({pid:p.id,type:'emlash',name:'',d:today(),next:'',clinic:'',cost:'',note:'',toexp:true},pre||{});
 const names=[...new Set(st.pets.flatMap(x=>(x.med||[]).map(y=>y.name)).filter(Boolean))];const clin=[...new Set(st.pets.flatMap(x=>(x.med||[]).map(y=>y.clinic)).filter(Boolean))];
 const res=await form(isNew?'Sog‘liq yozuvi':'Yozuvni tahrirlash',[{k:'pid',l:'Hayvon',t:'select',o:st.pets.map(x=>[x.id,x.name])},{k:'type',l:'Turi',t:'select',o:MED.map(m=>[m[0],m[1]])},{k:'name',l:'Nomi (vaksina, dori)',ph:'Masalan, Quturishga qarshi',list:'hv-mn',w:1},
  {k:'d',l:'Bajarilgan sana',t:'date'},{k:'next',l:'Keyingi muddat (veterinar aytgan)',t:'date'},{html:`<div class="hv-w hv-qd"><span class="muted small">Tez to‘ldirish:</span>${[[1,'+1 oy'],[3,'+3 oy'],[6,'+6 oy'],[12,'+1 yil']].map(([n,l])=>`<button type="button" class="chip" data-qn="${n}">${l}</button>`).join('')}<button type="button" class="chip" data-qn="0">Tozalash</button></div>`},
  {k:'clinic',l:'Klinika / shifokor',list:'hv-cl'},{k:'cost',l:'Narxi, so‘m',t:'num'},{k:'note',l:'Izoh (doza, partiya raqami…)',t:'area',w:1},...(isNew?[{k:'toexp',l:'Narxini xarajatlarga ham yozish',t:'check',w:1}]:[]),
  {html:`<datalist id="hv-mn">${names.map(n=>`<option value="${esc(n)}">`).join('')}</datalist><datalist id="hv-cl">${clin.map(n=>`<option value="${esc(n)}">`).join('')}</datalist><p class="muted tiny hv-w" style="margin:0">Keyingi muddatni veterinaringiz tavsiyasiga ko‘ra kiriting — ilova o‘zi hisoblamaydi.</p>`}],v,{del:!isNew,onOpen:m=>{m.addEventListener('click',e=>{const b=e.target.closest('[data-qn]');if(!b)return;const n=+b.dataset.qn,d=m.querySelector('[name=d]'),x=m.querySelector('[name=next]');if(!x)return;x.value=n?ds(addM(pd(d&&d.value?d.value:today()),n)):''})}});
 if(!res)return;const sn=snap();if(res=='__del'){p.med=p.med.filter(x=>x!==r);save();render();undoT('Yozuv o‘chirildi',sn);return}
 if(!res.d){toast('Sanani kiriting');return}if(res.next&&res.next<res.d){toast('Keyingi muddat bajarilgan sanadan keyin bo‘lsin');return}
 const tp=pet(res.pid)||p;const cost=Math.max(0,Math.round(P2(res.cost)||0));const o={type:res.type,name:res.name||medOf(res.type)[1],d:res.d,next:res.next||'',clinic:res.clinic,cost,note:res.note};
 if(isNew){tp.med.push(Object.assign({id:uid()},o));if(res.toexp&&cost>0)tp.exp.push({id:uid(),d:o.d,cat:['emlash','gijja','burga','dori'].includes(o.type)?'dori':'vet',amt:cost,note:o.name})}
 else{Object.assign(r,o);if(tp!==p){p.med=p.med.filter(x=>x!==r);tp.med.push(r)}}save();render();undoT(isNew?'Yozildi: '+o.name:'Saqlandi',sn)}

/* ---------- Vazn ---------- */
function chart(p){const W=(p.w||[]).slice().sort((a,b)=>a.d.localeCompare(b.d));if(W.length<2)return'<p class="muted small">Grafik uchun kamida 2 ta o‘lchov kerak.</p>';
 const w=600,h=210,l=46,r=14,t=14,b=30;const x0=pd(W[0].d).getTime(),x1=pd(W[W.length-1].d).getTime()||x0+1;const vs=W.map(x=>+x.v);let lo=Math.min(...vs),hi=Math.max(...vs);if(hi-lo<1e-9){hi+=1;lo-=1}const pad2=(hi-lo)*.15;lo-=pad2;hi+=pad2;
 const X=d=>l+(x1==x0?0:(pd(d).getTime()-x0)/(x1-x0))*(w-l-r),Y=v=>t+(1-(v-lo)/(hi-lo))*(h-t-b);const pts=W.map(x=>X(x.d).toFixed(1)+','+Y(+x.v).toFixed(1)).join(' ');
 const ticks=[lo+pad2,(lo+hi)/2,hi-pad2];
 return`<svg class="hv-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(p.name)} vazni: ${W.map(x=>fshort(pd(x.d))+' '+wFmt(x.v,p.wunit)).join(', ')}">
 ${ticks.map(v=>`<line x1="${l}" x2="${w-r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="var(--line)" stroke-dasharray="3 4"/><text x="${l-6}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end">${num(v,p.wunit=='g'?0:1)}</text>`).join('')}
 <polyline points="${pts}" fill="none" stroke="${esc(p.col)}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
 ${W.map(x=>`<circle cx="${X(x.d).toFixed(1)}" cy="${Y(+x.v).toFixed(1)}" r="4" fill="var(--card)" stroke="${esc(p.col)}" stroke-width="2"/>`).join('')}
 <text x="${l}" y="${h-8}">${esc(fshort(pd(W[0].d)))}</text><text x="${w-r}" y="${h-8}" text-anchor="end">${esc(fshort(pd(W[W.length-1].d)))}</text></svg>`}
function vWeight(){const p=pet(st.ui.vp);if(!p)return'<div class="empty">Hayvon tanlang.</div>';const s=wStats(p,T0());const W=(p.w||[]).slice().sort((a,b)=>b.d.localeCompare(a.d));
 return`<div class="hv-st"><div class="stat hi"><small>Oxirgi vazn</small><b>${s?wFmt(s.last.v,p.wunit):'—'}</b><small>${s?esc(fdate(pd(s.last.d))):'o‘lchov yo‘q'}</small></div><div class="stat"><small>30 kunda o‘zgarish</small><b class="${s&&Math.abs(s.pct)>=10?'bad':''}">${s?(s.delta>0?'+':s.delta<0?'−':'')+wFmt(Math.abs(s.delta),p.wunit):'—'}</b><small>${s?num(s.pct,1)+' %':''}</small></div><div class="stat"><small>Eng kam / ko‘p</small><b>${s?num(s.min,p.wunit=='g'?0:2)+' / '+num(s.max,p.wunit=='g'?0:2):'—'}</b><small>${p.wunit}</small></div><div class="stat"><small>O‘lchovlar</small><b>${W.length}</b></div></div>
 ${chart(p)}
 <div class="hv-wf"><label class="f" for="hv-wd">Sana<input type="date" id="hv-wd" value="${today()}"></label><label class="f" for="hv-wv">Vazn, ${p.wunit}<input id="hv-wv" inputmode="decimal" placeholder="${p.wunit=='g'?'38':'4,5'}" data-enter="addw" autocomplete="off"></label><button type="button" data-a="addw" data-id="${p.id}">Qo‘shish</button>
 <label class="f" for="hv-wu">Birlik<select id="hv-wu" data-f="wunit" data-id="${p.id}"><option value="kg"${p.wunit=='kg'?' selected':''}>kg</option><option value="g"${p.wunit=='g'?' selected':''}>g</option></select></label></div>
 ${s&&Math.abs(s.pct)>=10?'<p class="small bad">Bir oyda vazn 10 % dan ko‘p o‘zgargan — veterinar bilan maslahatlashing.</p>':''}
 ${W.length?`<div class="scroll"><table><tr><th>Sana</th><th class="n">Vazn</th><th class="n">O‘zgarish</th><th></th></tr>${W.map((x,i)=>{const pr=W[i+1];const d=pr?+x.v-+pr.v:null;return`<tr><td>${esc(fdate(pd(x.d)))}</td><td class="n">${wFmt(x.v,p.wunit)}</td><td class="n">${d==null?'—':(d>0?'+':d<0?'−':'')+num(Math.abs(d),p.wunit=='g'?0:2)}</td><td><button type="button" class="x" data-a="delw" data-id="${p.id}" data-w="${x.id}" aria-label="O‘lchovni o‘chirish">×</button></td></tr>`}).join('')}</table></div>`:''}`}

/* ---------- Xarajatlar ---------- */
function vExp(){const L=pfList(),pid=st.ui.pf&&pet(st.ui.pf)?st.ui.pf:'',k=st.ui.ym;const mt=monthTotals(st.pets,pid),cats=monthCats(st.pets,pid,k);const cur=mt[k]||0,prev=mt[shiftYm(k,-1)]||0;
 const last6=[];for(let i=5;i>=0;i--)last6.push(mt[shiftYm(k,-i)]||0);const avg6=last6.reduce((a,b)=>a+b,0)/6;const cm=Math.max(1,...Object.values(cats));
 const byPet=st.pets.map(p=>({p,v:(p.exp||[]).filter(e=>ym(e.d)==k).reduce((s,e)=>s+(+e.amt||0),0)})).filter(x=>x.v>0);const pm=Math.max(1,...byPet.map(x=>x.v));
 const E=[];L.forEach(p=>(p.exp||[]).forEach(e=>{if(ym(e.d)==k)E.push({p,e})}));E.sort((a,b)=>b.e.d.localeCompare(a.e.d));
 const months=[];for(let i=11;i>=0;i--)months.push(shiftYm(k,-i));const mm=Math.max(1,...months.map(m=>mt[m]||0));
 return`<div class="row between" style="margin-bottom:10px"><div class="row tight"><button type="button" class="ghost sm" data-a="ymp" aria-label="Oldingi oy">‹</button><h3 style="margin:0">${esc(ymT(k))}</h3><button type="button" class="ghost sm" data-a="ymn" aria-label="Keyingi oy">›</button></div><button type="button" data-a="addexp">+ Xarajat</button></div>
 <div class="hv-st"><div class="stat hi"><small>Shu oy</small><b>${som(cur)}</b><small>${E.length} ta yozuv</small></div><div class="stat"><small>O‘tgan oy</small><b>${som(prev)}</b><small>${prev?(cur>=prev?'+':'−')+num(Math.abs(cur-prev)/prev*100,0)+' %':''}</small></div><div class="stat"><small>6 oy o‘rtachasi</small><b>${som(avg6)}</b></div><div class="stat"><small>Yil davomida</small><b>${som(months.reduce((s,m)=>s+(mt[m]||0),0))}</b><small>so‘nggi 12 oy</small></div></div>
 <div class="grid g2"><div><h3 style="margin-top:0">Toifalar</h3>${Object.keys(cats).length?`<div class="bars">${EXC.filter(c=>cats[c[0]]).map(c=>`<div class="bar"><span>${esc(c[1])}</span><div><i style="width:${cats[c[0]]/cm*100}%;background:${c[2]}"></i></div><span>${som(cats[c[0]])}</span></div>`).join('')}</div>`:'<p class="muted small">Bu oyda xarajat yo‘q.</p>'}</div>
 <div><h3 style="margin-top:0">Hayvonlar bo‘yicha</h3>${byPet.length?`<div class="bars">${byPet.map(x=>`<div class="bar"><span>${esc(x.p.name)}</span><div><i style="width:${x.v/pm*100}%;background:${esc(x.p.col)}"></i></div><span>${som(x.v)}</span></div>`).join('')}</div>`:'<p class="muted small">—</p>'}</div></div>
 <h3>Yozuvlar</h3>${E.length?E.map(({p,e})=>{const c=excOf(e.cat);return`<div class="hv-r">${av(p)}<div><b>${som(e.amt)}</b> <span class="hv-k" style="--k:${c[2]}"><i></i>${esc(c[1])}</span><small>${esc(fdate(pd(e.d)))} · ${esc(p.name)}${e.note?' · '+esc(e.note):''}</small></div><div class="ac"><button type="button" class="ghost sm" data-a="editexp" data-id="${p.id}" data-e="${e.id}">Tahrir</button></div></div>`}).join(''):'<div class="empty">Bu oyda yozuv yo‘q.</div>'}
 <h3>Oylar bo‘yicha${pid?' — '+esc(pet(pid).name):''}</h3><div class="bars">${months.map(m=>`<div class="bar"><span>${esc(ymT(m).replace(/ \d+$/,'').slice(0,3))} ${m.slice(2,4)}</span><div><i style="width:${(mt[m]||0)/mm*100}%"></i></div><span>${som(mt[m]||0)}</span></div>`).join('')}</div>`}
async function editExp(p,e){const isNew=!e;if(!st.pets.length)return;p=p||pet(st.ui.pf)||alive()[0]||st.pets[0];const v=e?Object.assign({pid:p.id},e,{amt:String(e.amt)}):{pid:p.id,d:today(),cat:'ozuqa',amt:'',note:''};
 const r=await form(isNew?'Yangi xarajat':'Xarajatni tahrirlash',[{k:'pid',l:'Hayvon',t:'select',o:st.pets.map(x=>[x.id,x.name])},{k:'cat',l:'Toifa',t:'select',o:EXC.map(c=>[c[0],c[1]])},{k:'amt',l:'Summa, so‘m',t:'num',ph:'150 000'},{k:'d',l:'Sana',t:'date'},{k:'note',l:'Izoh',w:1}],v,{del:!isNew});
 if(!r)return;const sn=snap();if(r=='__del'){p.exp=p.exp.filter(x=>x!==e);save();render();undoT('Xarajat o‘chirildi',sn);return}
 const amt=Math.round(P2(r.amt));if(!(amt>0)||!r.d){toast('Summa va sanani kiriting');return}const tp=pet(r.pid)||p;const o={d:r.d,cat:r.cat,amt,note:r.note};
 if(isNew)tp.exp.push(Object.assign({id:uid()},o));else{Object.assign(e,o);if(tp!==p){p.exp=p.exp.filter(x=>x!==e);tp.exp.push(e)}}st.ui.ym=ym(o.d);save();render();undoT(isNew?'Qo‘shildi: '+som(amt):'Saqlandi',sn)}

/* ---------- Parvarish ---------- */
function vCare(){const T=T0(),L=pfList();return`${L.map(p=>{const C=careDue(p,T);return`<div class="hv-pg"><div class="row between"><h4>${av(p,'sm')}${esc(p.name)}</h4><button type="button" class="ghost sm" data-a="addcare" data-id="${p.id}">+ Ish</button></div>
 ${C.length?C.map(x=>`<div class="hv-r"><span class="hv-b ${x.left<0?'bad':x.left==0?'warn':''}">${x.left<0?'kechikdi':x.left==0?'bugun':esc(fshort(pd(x.next)))}</span><div><b>${esc(x.c.name)}</b><small>har ${x.int} kunda · ${x.never?'hali bajarilmagan':'oxirgisi '+esc(fdate(pd(x.c.last)))} · ${leftT(x.left)}</small>${(x.c.hist||[]).length>1?`<small>Tarix: ${x.c.hist.slice(-5).reverse().map(d=>esc(fshort(pd(d)))).join(', ')}</small>`:''}</div>
 <div class="ac"><button type="button" class="sm" data-a="caredone" data-id="${p.id}" data-c="${x.c.id}">Bajarildi</button><button type="button" class="ghost sm" data-a="editcare" data-id="${p.id}" data-c="${x.c.id}">Tahrir</button></div></div>`).join(''):'<p class="muted small">Parvarish ishi yo‘q.</p>'}</div>`}).join('')}
 <p class="muted small">Oraliqlar umumiy parvarish uchun taxminiy — hayvoningizga qarab o‘zgartiring. Muddati o‘tgan ishlar “Bugun” bo‘limida ko‘rinadi.</p>`}
async function editCare(p,c){const isNew=!c;const v=c?Object.assign({},c):{name:'',int:'7',last:''};
 const r=await form(isNew?'Parvarish ishi — '+p.name:'Ishni tahrirlash',[{k:'name',l:'Nomi',ph:'Masalan, Tirnoq olish',w:1},{k:'int',l:'Har necha kunda',t:'num'},{k:'last',l:'Oxirgi marta',t:'date'}],v,{del:!isNew});
 if(!r)return;const sn=snap();if(r=='__del'){p.care=p.care.filter(x=>x!==c);save();render();undoT('Ish o‘chirildi',sn);return}
 const int=Math.round(P2(r.int));if(!r.name||!(int>=1&&int<=3650)){toast('Nom va oraliqni (1–3650 kun) kiriting');return}
 if(isNew)p.care.push({id:uid(),name:r.name,int,last:r.last,hist:r.last?[r.last]:[]});else{Object.assign(c,{name:r.name,int,last:r.last});if(r.last&&!c.hist.includes(r.last))c.hist.push(r.last)}save();render();undoT(isNew?'Qo‘shildi':'Saqlandi',sn)}

/* ---------- Kundalik ---------- */
function vNotes(){const L=pfList();const N=[];L.forEach(p=>(p.notes||[]).forEach(n=>N.push({p,n})));N.sort((a,b)=>b.n.d.localeCompare(a.n.d));const P0=pet(st.ui.pf)||alive()[0]||st.pets[0];
 return`<div class="box"><div class="hv-nf"><label class="f" for="hv-nt">Yangi yozuv${L.length>1?'':' — '+esc(P0.name)}<textarea id="hv-nt" data-enter="addnote" placeholder="Bugun nima bo‘ldi? (Ctrl+Enter — saqlash)"></textarea></label><div class="stack">
 ${L.length>1?`<select id="hv-np" aria-label="Hayvon">${st.pets.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select>`:''}<select id="hv-ng" aria-label="Teg">${NTAG.map(([k,n])=>`<option value="${k}">${esc(n)}</option>`).join('')}</select><button type="button" data-a="addnote">Saqlash</button></div></div></div>
 ${N.length?N.map(({p,n})=>`<div class="hv-note"><div class="row between"><span>${av(p,'sm')} <b>${esc(p.name)}</b> <span class="muted small">${esc(fdate(pd(n.d),true))}</span>${n.tag?' <span class="hv-b">'+esc((NTAG.find(t=>t[0]==n.tag)||['',''])[1])+'</span>':''}</span><button type="button" class="x" data-a="delnote" data-id="${p.id}" data-n="${n.id}" aria-label="Yozuvni o‘chirish">×</button></div><p>${esc(n.text)}</p></div>`).join(''):'<div class="empty">Kundalik bo‘sh.</div>'}`}

/* ---------- Umumiy ---------- */
function vetText(p){const T=T0(),a=ageOf(p.birth,T),w=wStats(p,T);const last={};(p.med||[]).slice().sort((x,y)=>x.d.localeCompare(y.d)).forEach(r=>{last[mkey(r)]=r});
 return[`${p.name} — ${kindOf(p.kind)[1].toLowerCase()}${p.breed?', '+p.breed:''}${p.sex?', '+p.sex:''}`,p.birth?`Tug‘ilgan: ${fdate(pd(p.birth))}${a?' ('+a.text+')':''}`:'',w?`Vazn: ${wFmt(w.last.v,p.wunit)} (${fdate(pd(w.last.d))})`:'',p.chip?`Chip: ${p.chip}`:'',
  Object.values(last).length?'Oxirgi muolajalar:':'',...Object.values(last).map(r=>`— ${medOf(r.type)[1]}: ${r.name}, ${fdate(pd(r.d))}${r.next?', keyingisi '+fdate(pd(r.next)):''}`),p.note?'Izoh: '+p.note:''].filter(Boolean).join('\n')}
function vSum(){const T=T0(),td=ds(T),k=ym(td);const tot=st.pets.reduce((s,p)=>s+(p.exp||[]).reduce((a,e)=>a+(+e.amt||0),0),0);const mon=monthTotals(st.pets,'')[k]||0;const D=allDue(st.pets,T,0);
 return`<div class="hv-st"><div class="stat hi"><small>Hayvonlar</small><b>${alive().length}</b><small>${KINDS.filter(x=>alive().some(p=>p.kind==x[0])).map(x=>x[1].toLowerCase()+': '+alive().filter(p=>p.kind==x[0]).length).join(', ')||'—'}</small></div><div class="stat"><small>Shu oy xarajat</small><b>${som(mon)}</b></div><div class="stat"><small>Jami xarajat</small><b>${som(tot)}</b></div><div class="stat"><small>Bugun / kechikkan ishlar</small><b class="${D.some(x=>x.left<0)?'bad':''}">${D.length}</b></div></div>
 ${st.pets.length?`<div class="hv-sum">${st.pets.map(p=>{const a=ageOf(p.birth,T),b=nextBday(p.birth,T),w=wStats(p,T),md=medDue(p,T)[0],cd=careDue(p,T).filter(x=>x.left<0).length,F=feedState(p,td),pm=(p.exp||[]).filter(e=>ym(e.d)==k).reduce((s,e)=>s+(+e.amt||0),0),pt=(p.exp||[]).reduce((s,e)=>s+(+e.amt||0),0);
 return`<div class="box"><div class="row">${av(p)}<div class="grow"><b>${esc(p.name)}</b>${p.gone?' <span class="hv-b">xotirada</span>':''}<br><span class="muted small">${esc(kindOf(p.kind)[1])}${p.breed?' · '+esc(p.breed):''}</span></div></div>
 <dl><dt>Yoshi</dt><dd>${a?esc(a.text):'—'}${b?' · tug‘ilgan kunigacha '+b.left+' kun':''}</dd><dt>Vazn</dt><dd>${w?wFmt(w.last.v,p.wunit)+' ('+(w.delta>=0?'+':'−')+num(Math.abs(w.delta),p.wunit=='g'?0:2)+' / 30 kun)':'—'}</dd><dt>Keyingi muddat</dt><dd>${md?esc(md.name)+' — '+leftT(md.left):'—'}</dd><dt>Parvarish</dt><dd>${cd?'<span class="bad">'+cd+' ta kechikkan</span>':'joyida'}</dd><dt>Bugun ovqat</dt><dd>${F.n?F.done+' / '+F.n:'—'}</dd><dt>Xarajat</dt><dd>shu oy ${som(pm)} · jami ${som(pt)}</dd><dt>Yozuvlar</dt><dd>${(p.med||[]).length} sog‘liq · ${(p.w||[]).length} vazn · ${(p.notes||[]).length} kundalik</dd></dl>
 <div class="row tight"><button type="button" class="ghost sm" data-a="open" data-id="${p.id}">Ochish</button><button type="button" class="ghost sm" data-a="vetcopy" data-id="${p.id}">Veterinar uchun nusxa</button></div></div>`}).join('')}</div>`:'<div class="empty">Hayvon yo‘q.</div>'}
 <div class="row" style="margin-top:12px"><button type="button" class="ghost" data-a="copyall"${st.pets.length?'':' disabled'}>Hammasini matn qilib nusxalash</button></div>${DISC}`}

/* ---------- hayvon va ovqat dialoglari ---------- */
async function editPet(p){const isNew=!p;const v=p?Object.assign({},p):{name:'',kind:'mushuk',breed:'',sex:'',birth:'',col:PAL[st.pets.length%PAL.length],chip:'',note:'',gone:false};
 const cols=`<div class="hv-w"><span class="muted small">Rangi</span><div class="hv-cols" role="radiogroup" aria-label="Rang">${PAL.map((c,i)=>`<label title="${i+1}-rang"><input type="radio" name="col" value="${c}"${c==v.col?' checked':''} aria-label="${i+1}-rang"><span style="--c:${c}"></span></label>`).join('')}</div></div>`;
 const r=await form(isNew?'Yangi hayvon':'Tahrirlash — '+p.name,[{k:'name',l:'Ismi',ph:'Masalan, Momiq'},{k:'kind',l:'Turi',t:'select',o:KINDS.map(x=>[x[0],x[1]])},{k:'breed',l:'Zoti',ph:'Masalan, Shotland'},{k:'sex',l:'Jinsi',t:'select',o:[['','—'],['erkak','erkak'],['urg‘ochi','urg‘ochi']]},{k:'birth',l:'Tug‘ilgan sana (taxminiy bo‘lsa ham)',t:'date'},{k:'chip',l:'Chip yoki pasport raqami'},{html:cols},{k:'note',l:'Izoh (xarakteri, allergiya…)',t:'area',w:1},
  ...(isNew?[{html:'<p class="muted tiny hv-w" style="margin:0">Turiga qarab umumiy parvarish ishlari (tirnoq, tozalash) qo‘shiladi — keyin o‘zgartirishingiz mumkin.</p>'}]:[{k:'gone',l:'Xotirada (endi biz bilan emas) — eslatmalar to‘xtatiladi',t:'check',w:1}])],v,{del:!isNew});
 if(!r)return;const sn=snap();
 if(r=='__del'){const ok=await confirmBox(p.name+' va uning barcha yozuvlari (sog‘liq, vazn, xarajat) o‘chirilsinmi?','O‘chirish',true);if(!ok)return;st.pets=st.pets.filter(x=>x!==p);st.ui.pid='';if(st.ui.pf==p.id)st.ui.pf='';save();render();undoT(p.name+' o‘chirildi',sn);return}
 if(!r.name){toast('Ismini kiriting');return}if(r.birth&&r.birth>today()){toast('Tug‘ilgan sana kelajakda bo‘lmasin');return}
 const o={name:r.name.slice(0,40),kind:r.kind,breed:r.breed,sex:r.sex,birth:r.birth,col:r.col||v.col,chip:r.chip,note:r.note};
 if(isNew){const x=newPet(o);st.pets.push(x);st.ui.tab='hayvon';st.ui.pid=x.id;if(!st.ui.vp)st.ui.vp=x.id}else{if(o.kind!=p.kind&&!(p.w||[]).length)o.wunit=kindOf(o.kind)[3];Object.assign(p,o,{gone:!!r.gone})}save();render();undoT(isNew?o.name+' qo‘shildi':'Saqlandi',sn)}
async function editFeed(p,f){const isNew=!f;const v=f?Object.assign({},f):{t:'08:00',what:'',amt:''};
 const r=await form(isNew?'Ovqat vaqti — '+p.name:'Ovqat vaqtini tahrirlash',[{k:'t',l:'Vaqti',t:'time'},{k:'what',l:'Nima',ph:'Masalan, Quruq ozuqa'},{k:'amt',l:'Miqdori',ph:'30 g'}],v,{del:!isNew});
 if(!r)return;const sn=snap();if(r=='__del'){p.feed=p.feed.filter(x=>x!==f);save();render();undoT('O‘chirildi',sn);return}
 if(!/^\d{2}:\d{2}$/.test(r.t)||!r.what){toast('Vaqt va nomni kiriting');return}if(isNew)p.feed.push({id:uid(),t:r.t,what:r.what,amt:r.amt});else Object.assign(f,{t:r.t,what:r.what,amt:r.amt});save();render();undoT(isNew?'Qo‘shildi':'Saqlandi',sn)}

/* ---------- hodisalar ---------- */
function onClick(e){const b=e.target.closest('[data-a],[data-tab]');if(!b||b.disabled)return;
 if(b.dataset.tab&&!b.dataset.a){setTab(b.dataset.tab);return}
 const a=b.dataset.a,p=b.dataset.id?pet(b.dataset.id):null,T=T0(),td=ds(T);const sn=snap();
 switch(a){
 case 'addpet':editPet(null);break;
 case 'open':if(p){st.ui.tab='hayvon';st.ui.pid=p.id;save();render()}break;
 case 'back':st.ui.pid='';save();render();break;
 case 'editpet':if(p)editPet(p);break;
 case 'goto':if(p){st.ui.tab=b.dataset.v;st.ui.pid='';if(b.dataset.v=='vazn')st.ui.vp=p.id;else st.ui.pf=p.id;save();render()}break;
 case 'pf':if(st.ui.tab=='vazn')st.ui.vp=b.dataset.v;else st.ui.pf=b.dataset.v;save();render();break;
 case 'feed':if(p){const f=b.dataset.f;const L=p.fed[td]=(p.fed[td]||[]).slice();const i=L.indexOf(f);if(i<0)L.push(f);else L.splice(i,1);save();render()}break;
 case 'feedall':{alive().forEach(x=>{x.fed[td]=(x.feed||[]).map(f=>f.id)});save();render();undoT('Barcha ovqatlar belgilandi',sn);break}
 case 'addfeed':if(p)editFeed(p,null);break;
 case 'editfeed':if(p){const f=p.feed.find(x=>x.id==b.dataset.f);if(f)editFeed(p,f)}break;
 case 'caredone':if(p){const c=p.care.find(x=>x.id==b.dataset.c);if(c){c.last=td;c.hist=(c.hist||[]).filter(d=>d!=td).concat(td).slice(-30);save();render();undoT(p.name+': '+c.name.toLowerCase()+' — bajarildi',sn)}}break;
 case 'addcare':if(p)editCare(p,null);break;
 case 'editcare':if(p){const c=p.care.find(x=>x.id==b.dataset.c);if(c)editCare(p,c)}break;
 case 'addmed':editMed(null,null);break;
 case 'meddone':if(p){const r=p.med.find(x=>x.id==b.dataset.r);if(r)editMed(p,null,{type:r.type,name:r.name,clinic:r.clinic,d:td,next:'',cost:r.cost?String(r.cost):''})}break;
 case 'editmed':if(p){const r=p.med.find(x=>x.id==b.dataset.r);if(r)editMed(p,r)}break;
 case 'addw':{const P=pet(b.dataset.id);const dv=$('hv-wd'),vv=$('hv-wv');if(!P||!vv)return;const v=P2(vv.value),d=dv&&dv.value?dv.value:td;if(!(v>0)||v>(P.wunit=='g'?100000:500)){toast('Vaznni to‘g‘ri kiriting');return}if(d>td){toast('Kelajakdagi sana bo‘lmaydi');return}
  P.w=P.w.filter(x=>x.d!=d);P.w.push({id:uid(),d,v:Math.round(v*1000)/1000});save();render();undoT('Vazn yozildi: '+wFmt(v,P.wunit),sn);break}
 case 'delw':if(p){p.w=p.w.filter(x=>x.id!=b.dataset.w);save();render();undoT('O‘lchov o‘chirildi',sn)}break;
 case 'ymp':st.ui.ym=shiftYm(st.ui.ym,-1);save();render();break;case 'ymn':st.ui.ym=shiftYm(st.ui.ym,1);save();render();break;
 case 'addexp':editExp(null,null);break;
 case 'editexp':if(p){const x=p.exp.find(y=>y.id==b.dataset.e);if(x)editExp(p,x)}break;
 case 'addnote':{const t=$('hv-nt');const txt=t?String(t.value||'').trim():'';if(!txt){toast('Matn yozing');return}const np=$('hv-np');const P=(np&&np.value&&pet(np.value))||pet(st.ui.pf)||alive()[0]||st.pets[0];if(!P)return;const g=$('hv-ng');P.notes.push({id:uid(),d:td,tag:g?g.value:'',text:txt.slice(0,2000)});save();render();undoT('Yozildi',sn);break}
 case 'delnote':if(p){p.notes=p.notes.filter(x=>x.id!=b.dataset.n);save();render();undoT('Yozuv o‘chirildi',sn)}break;
 case 'vetcopy':if(p)copy(vetText(p));break;
 case 'copyall':copy(st.pets.map(vetText).join('\n\n'));break;
 }}
function onChange(e){const t=e.target;if(t.dataset&&t.dataset.f=='wunit'){const p=pet(t.dataset.id);if(!p)return;const nu=t.value;if(nu==p.wunit)return;const k=nu=='g'?1000:.001;p.w.forEach(x=>{x.v=Math.round(x.v*k*1000)/1000});p.wunit=nu;save();render()}}
/* klaviatura: kartochkani Enter/Space bilan ochish */
function onKeyCard(e){const b=e.target;if(b&&b.classList&&b.classList.contains('hv-card')&&(e.key=='Enter'||e.key==' ')){e.preventDefault();b.click()}}

FI.app(K,{
 init(sec){init(sec);el.addEventListener('keydown',onKeyCard)},
 onShow(){if(!el)return;st=load();render()},
 summary(){const s=load(),T=T0(),td=ds(T);const P=s.pets.filter(p=>!p.gone);if(!P.length)return{value:'0',label:'hayvon qo‘shing'};const D=allDue(s.pets,T,0);let fn=0,fd=0;P.forEach(p=>{const F=feedState(p,td);fn+=F.n;fd+=F.done});
  const over=D.filter(x=>x.left<0).length;return{value:D.length?D.length+' ta ish':P.length+' ta hayvon',label:[over?over+' tasi muddati o‘tgan':'',fn?'bugun ovqat '+fd+'/'+fn:'',D.length?P.length+' hayvon':'hammasi joyida'].filter(Boolean).join(' · ')}},
 _t:{KINDS,MED,EXC,ageOf,nextBday,medDue,careNext,careDue,allDue,feedState,monthTotals,monthCats,wStats,shiftYm,seed,fix,newPet,vetText}
});
})();
