/* ====== Gullar parvarishi ====== */
(function(){'use strict';
const {S,$,esc,ds,pd,addD,addM,dayDiff,num,uid,fdate,fshort,OYLAR,HKs,PAL,toast,modal,confirmBox,copy}=FI;
const K='gul';
/* turlar: k, nomi, lotincha, yozda sug‘orish (kun), qishda, o‘g‘it (kun, mart–sentabr), purkash (kun, 0 — kerak emas), ko‘chirish (oy), yorug‘lik, namlik, belgi, maslahat */
const SP=[
 ['fikus','Fikus Benjamin','Ficus benjamina',7,12,14,5,24,'Yorug‘, tarqoq','O‘rta','barg','Joyini tez-tez o‘zgartirmang — barg to‘kadi. Sovuq shamoldan saqlang.'],
 ['elastika','Fikus elastika (rezina fikus)','Ficus elastica',7,14,21,0,24,'Yorug‘, tarqoq','O‘rta','barg','Katta barglarini haftada bir nam latta bilan arting.'],
 ['monstera','Monstera','Monstera deliciosa',7,12,14,4,24,'Yorug‘, tarqoq','Yuqori','barg','Havo ildizlarini kesmang — tuvakka yo‘naltiring. Tayanch qoziq qo‘ying.'],
 ['sansev','Sansevieriya (qaynona tili)','Sansevieria trifasciata',14,30,30,0,36,'Har qanday, soyaga chidamli','Past','nihol','Ortiqcha suv — asosiy dushman. Tuproq to‘liq quriganda sug‘oring.'],
 ['spatif','Spatifillum (ayol baxti)','Spathiphyllum wallisii',4,7,14,3,12,'Yarim soya','Yuqori','gul','Barglari so‘lsa — suv kerak, tez tiklanadi. To‘g‘ri quyosh bargni kuydiradi.'],
 ['aloe','Aloe (sabur)','Aloe vera',14,28,30,0,36,'Quyoshli','Past','kaktus','Quyoshli deraza yoqadi. Qishda deyarli sug‘ormang.'],
 ['kaktus','Kaktus','Cactaceae',14,35,30,0,36,'Quyoshli','Past','kaktus','Qishda salqin va quruq saqlansa, bahorda gullaydi.'],
 ['orxideya','Orxideya (falenopsis)','Phalaenopsis',7,12,14,0,24,'Yorug‘, tarqoq','Yuqori','gul','Botirib sug‘oring: tuvakni 15 daqiqa suvda ushlang, keyin suvini to‘liq oqizing.'],
 ['fialka','Binafsha (fialka)','Saintpaulia ionantha',4,7,14,0,12,'Yorug‘, tarqoq','O‘rta','gul','Bargiga suv tegmasin — tagidan (likopchadan) sug‘oring. Iliq suv ishlating.'],
 ['geran','Geran (pelargoniya)','Pelargonium',4,10,14,0,12,'Quyoshli','Past','gul','Qurigan gullarni olib tashlang — yangisi tezroq chiqadi. Purkamang.'],
 ['xloro','Xlorofitum','Chlorophytum comosum',4,8,21,7,12,'Yorug‘ yoki yarim soya','O‘rta','nihol','Bolachalarini suvga qo‘yib ko‘paytirish oson. Havoni yaxshi tozalaydi.'],
 ['zamio','Zamiokulkas (dollar daraxti)','Zamioculcas zamiifolia',12,25,30,0,24,'Yarim soya','Past','barg','Ildizida suv to‘playdi — kam sug‘oring. Sharbati zaharli.'],
 ['diffen','Diffenbaxiya','Dieffenbachia',5,9,14,4,12,'Yorug‘, tarqoq','Yuqori','barg','Sharbati zaharli — bolalar va hayvonlardan uzoqroq qo‘ying.'],
 ['begoniya','Begoniya','Begonia',4,8,14,0,12,'Yorug‘, tarqoq','Yuqori','gul','Bargiga purkamang — dog‘ tushadi. Namlikni suvli toshli patnis bilan oshiring.'],
 ['limon','Limon (sitrus)','Citrus limon',4,8,14,5,24,'Quyoshli','O‘rta','barg','Qishda salqinroq (12–15 °C) va yorug‘ joy. Sitrus uchun maxsus o‘g‘it bering.'],
 ['dratsena','Dratsena','Dracaena marginata',7,14,21,7,24,'Yorug‘, tarqoq','O‘rta','palma','Barg uchlari qurisa — havo quruq yoki suv qattiq. Tindirilgan suv ishlating.'],
 ['potos','Epipremnum (potos)','Epipremnum aureum',7,12,21,7,12,'Yarim soya','O‘rta','barg','Uzun novdalarini qirqib, suvda ildiz otdiring.'],
 ['yukka','Yukka','Yucca elephantipes',10,21,30,0,24,'Quyoshli','Past','palma','Yozda balkonga chiqarish mumkin. Tuvak tagida suv qolmasin.'],
 ['xamedoreya','Xamedoreya palmasi','Chamaedorea elegans',5,10,21,3,24,'Yarim soya','Yuqori','palma','Isitgich yonidan uzoqroq qo‘ying, tez-tez purkang.'],
 ['krassula','Krassula (pul daraxti)','Crassula ovata',12,25,30,0,24,'Quyoshli','Past','kaktus','Sukkulent — kam suv, ko‘p yorug‘lik. Og‘ir tuvak tanlang.'],
 ['kalanxoe','Kalanxoe','Kalanchoe blossfeldiana',7,14,21,0,12,'Quyoshli','Past','gul','Gullagandan keyin kesib, 1 oy kam sug‘orsangiz, qayta gullaydi.'],
 ['anturium','Anturium','Anthurium andraeanum',5,9,14,3,24,'Yorug‘, tarqoq','Yuqori','gul','Iliq (18–25 °C) va nam havoni yaxshi ko‘radi.'],
 ['gibiskus','Gibiskus (xitoy atirguli)','Hibiscus rosa-sinensis',3,7,14,5,12,'Quyoshli','O‘rta','gul','G‘unchalash davrida joyini o‘zgartirmang — g‘unchani to‘kadi.'],
 ['paporotnik','Paporotnik (qirqquloq)','Nephrolepis exaltata',3,6,21,2,12,'Yarim soya','Yuqori','barg','Tuproq doim biroz nam bo‘lsin, havo quruq bo‘lsa har kuni purkang.'],
 ['shefflera','Shefflera','Schefflera arboricola',7,12,21,5,24,'Yorug‘, tarqoq','O‘rta','barg','Bahorda uchlarini chimdisangiz, shoxlab qalinlashadi.'],
 ['aglaonema','Aglaonema','Aglaonema',6,10,21,5,24,'Yarim soya','Yuqori','barg','Soyaga chidamli, ofis uchun qulay. Sharbati zaharli.'],
 ['kliviya','Kliviya','Clivia miniata',7,14,14,0,36,'Yorug‘, tarqoq','O‘rta','gul','Kuz-qishda 2 oy salqin va kam suvda tursa, bahorda gullaydi.'],
 ['tradeskansiya','Tradeskansiya','Tradescantia zebrina',4,8,21,0,12,'Yorug‘, tarqoq','O‘rta','nihol','Tez o‘sadi — uchlarini chimdib turing.'],
 ['peperomiya','Peperomiya','Peperomia obtusifolia',7,14,30,0,24,'Yarim soya','O‘rta','nihol','Etli barglari suv to‘playdi — oz-ozdan sug‘oring.'],
 ['atirgul','Xona atirguli','Rosa chinensis (mini)',3,7,10,0,12,'Quyoshli','O‘rta','gul','Havo aylanib tursin, o‘rgimchakkanadan ehtiyot bo‘ling.'],
 ['rayhon','Rayhon (deraza tokchasida)','Ocimum basilicum',2,4,14,0,0,'Quyoshli','O‘rta','nihol','Gul tugunlarini chimdib olsangiz, barg ko‘proq bo‘ladi.'],
 ['boshqa','Boshqa o‘simlik','—',7,14,30,0,24,'Yorug‘, tarqoq','O‘rta','barg','Intervallarni o‘zingiz moslang.']
].map(([k,n,lat,ws,ww,fert,spray,repot,light,hum,ic,tip])=>({k,n,lat,ws,ww,fert,spray,repot,light,hum,ic,tip}));
const sp=k=>SP.find(s=>s.k==k)||SP[SP.length-1];
const ICO={barg:'M5 19c0-8 6-14 14-14 0 8-6 14-14 14z M5 19l9-9',gul:'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M12 9V4 M12 15v5 M9 12H4 M15 12h5 M8.5 8.5 6 6 M15.5 8.5 18 6 M8.5 15.5 6 18 M15.5 15.5 18 18',
 kaktus:'M10 21V6a2 2 0 0 1 4 0v15 M7 21h10 M14 13h2a2 2 0 0 0 2-2V8 M10 15H8a2 2 0 0 1-2-2v-2',palma:'M12 21V10 M12 10C10 6 6 5 3 6 M12 10c2-4 6-5 9-4 M12 10c-3-1-6 1-7 4 M12 10c3-1 6 1 7 4',nihol:'M12 21v-9 M12 12c0-4-3-6-7-6 0 4 3 6 7 6z M12 10c0-3 3-5 6-5 0 3-3 5-6 5z M8 21h8'};
const ico=(k,sz)=>`<svg viewBox="0 0 24 24" width="${sz||22}" height="${sz||22}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${ICO[k]||ICO.barg}"/></svg>`;
const KIND={w:'Sug‘orish',f:'O‘g‘itlash',s:'Purkash',r:'Ko‘chirib o‘tqazish',p:'Kesish / shakl berish',n:'Izoh'};
const KDONE={w:'Sug‘orildi',f:'O‘g‘itlandi',s:'Purkaldi',r:'Ko‘chirildi',p:'Kesildi',n:'Izoh'};
const KCOL={w:'#1d6fb8',f:'#1f8a4c',s:'#0f8a8a',r:'#b7791f',p:'#8e44ad',n:'#6b7280'};
const LOCS=['Deraza tokchasi','Mehmonxona','Yotoqxona','Oshxona','Balkon','Hammom','Dahliz','Ofis','Bolalar xonasi'];
/* mavsum: 0 — yozgi rejim, 1 — qishki rejim */
const SEAS=[1,1,.75,.5,.2,0,0,0,.2,.5,.75,1];
const GROW=m=>m>=2&&m<=8;
const SEASN=m=>SEAS[m]>=.75?'qishki tinim':SEAS[m]==0?'yozgi o‘sish':m<6?'bahor':'kuz';

/* ---------- sof funksiyalar ---------- */
const T0=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
const ivals=p=>{const s=sp(p.sp);return{ws:+p.ws>0?+p.ws:s.ws,ww:+p.ww>0?+p.ww:s.ww,fert:p.fert!=null&&p.fert!==''?+p.fert:s.fert,spray:p.spray!=null&&p.spray!==''?+p.spray:s.spray,repot:p.repot!=null&&p.repot!==''?+p.repot:s.repot}};
/* oyga qarab sug‘orish oralig‘i */
function waterInt(p,d){const v=ivals(p);const k=SEAS[(d||T0()).getMonth()];return Math.max(1,Math.round(v.ws+(v.ww-v.ws)*k))}
function lastOf(p,k){let l='';(p.log||[]).forEach(x=>{if(x.k==k&&x.d>l)l=x.d});return l}
/* keyingi sana: {next, int, last, over (kechikkan kunlar, 0 — bugun, manfiy — hali bor)} yoki null */
function nextTask(p,k,T){T=T||T0();const v=ivals(p);const has=!!lastOf(p,k);const last=lastOf(p,k)||(k=='r'?(p.potD||p.added):p.added)||ds(T);const L=pd(last);let next,int;
 if(k=='w'){int=waterInt(p,L);next=addD(L,int)}
 else if(k=='f'){if(!(v.fert>0))return null;int=v.fert;next=addD(L,int);if(!has&&next<T)next=new Date(T);if(!GROW(next.getMonth())){const y=next.getMonth()>8?next.getFullYear()+1:next.getFullYear();next=new Date(y,2,1)}}
 else if(k=='s'){if(!(v.spray>0))return null;int=v.spray;next=addD(L,int)}
 else if(k=='r'){if(!(v.repot>0))return null;int=v.repot;next=addM(L,int)}
 else return null;
 /* tarixi yo‘q ish uchun yillab kechikish ko‘rsatilmaydi — bugundan boshlanadi */
 if(!has&&next<T)next=new Date(T);
 const sn=(p.snooze||{})[k];if(sn&&pd(sn)>next)next=pd(sn);
 return{k,next:ds(next),int,last,over:dayDiff(next,T)}}
/* bugungi vazifalar (kechikkanlar bilan) */
function todayList(plants,T,ahead){T=T||T0();ahead=ahead||0;const out=[];plants.forEach(p=>{if(p.paused)return;['w','f','s','r'].forEach(k=>{const n=nextTask(p,k,T);if(n&&n.over>=-ahead)out.push(Object.assign({p},n))})});
 return out.sort((a,b)=>b.over-a.over||a.p.name.localeCompare(b.p.name,'uz'))}
/* kelgusi kunlar uchun reja (takrorlanuvchi) */
function project(plants,from,days,kinds){kinds=kinds||['w','f','s','r'];const end=addD(from,days);const out={};
 plants.forEach(p=>{if(p.paused)return;kinds.forEach(k=>{const n=nextTask(p,k,from);if(!n)return;let d=pd(n.next);if(d<from)d=new Date(from);let guard=0;
  while(d<=end&&guard++<400){const key=ds(d);(out[key]=out[key]||[]).push({p,k});let step;if(k=='w')step=waterInt(p,d);else if(k=='r')break;else step=n.int;let nd=addD(d,step);if(k=='f'&&!GROW(nd.getMonth())){const y=nd.getMonth()>8?nd.getFullYear()+1:nd.getFullYear();nd=new Date(y,2,1)}d=nd}})});
 return out}
/* ta’til rejasi: qaysi o‘simlikni qachon sug‘orish */
function vacPlan(plants,from,to){const a=pd(from),b=pd(to);const days=Math.max(0,dayDiff(a,b));const P=project(plants,a,days,['w']);const by={};
 Object.keys(P).sort().forEach(d=>P[d].forEach(x=>{(by[x.p.id]=by[x.p.id]||{p:x.p,dates:[]}).dates.push(d)}));
 const need=Object.values(by);const ok=plants.filter(p=>!p.paused&&!by[p.id]);return{dates:P,need,ok}}
/* statistika */
function stats(plants,T){T=T||T0();const from=ds(addD(T,-30));let w30=0,f30=0,on=0,tot=0;const per=[];
 plants.forEach(p=>{const W=(p.log||[]).filter(x=>x.k=='w').map(x=>x.d).sort();w30+=W.filter(d=>d>=from).length;f30+=(p.log||[]).filter(x=>x.k=='f'&&x.d>=from).length;let gs=0,gn=0;
  for(let i=1;i<W.length;i++){const g=dayDiff(pd(W[i-1]),pd(W[i]));const need=waterInt(p,pd(W[i-1]));tot++;if(g<=need+1)on++;gs+=g;gn++}
  per.push({p,avg:gn?gs/gn:0,rec:waterInt(p,T),n:W.length})});
 return{w30,f30,onTime:tot?Math.round(on/tot*100):100,tot,per}}

/* ---------- ma’lumot ---------- */
function base(){return{v:1,plants:[],vac:{from:'',to:'',who:'',phone:'',note:''},ui:{tab:'bugun',pid:'',loc:'',q:'',sort:'next',spq:''}}}
function seed(){const s=base(),T=T0();const D=n=>ds(addD(T,n));
 const P=(name,spk,loc,col,addedAgo,logs,extra)=>{const p=Object.assign({id:uid(),name,sp:spk,loc,col,ic:sp(spk).ic,added:D(-addedAgo),potD:D(-addedAgo),note:'',ws:'',ww:'',fert:'',spray:'',repot:'',paused:false,snooze:{},log:[]},extra||{});
  logs.forEach(([k,ago,note])=>p.log.push({id:uid(),k,d:D(-ago),note:note||''}));s.plants.push(p);return p};
 P('Monstera','monstera','Mehmonxona',PAL[2],400,[['w',30],['w',20],['w',11],['f',80],['s',2],['r',200,'Kattaroq tuvakka']]);
 P('Qaynona tili','sansev','Yotoqxona',PAL[3],700,[['w',50],['w',22],['f',90]]);
 P('Ayol baxti','spatif','Oshxona',PAL[1],300,[['w',14],['w',9],['w',4],['s',5],['f',75],['n',20,'Yangi gul chiqardi']]);
 P('Oq orxideya','orxideya','Deraza tokchasi',PAL[4],250,[['w',24],['w',13],['f',70]],{note:'Sovg‘a — 8-mart'});
 P('Aloe','aloe','Balkon',PAL[6],900,[['w',40],['w',15],['f',100]]);
 P('Fikus Benjamin','fikus','Mehmonxona',PAL[0],500,[['w',12],['w',8],['s',3],['f',85],['p',90,'Shakl berildi']]);
 P('Binafsha','fialka','Deraza tokchasi',PAL[8],120,[['w',8],['w',3],['f',70]]);
 return s}
function fix(s){const b=base();if(!s||typeof s!='object')return b;if(!Array.isArray(s.plants))s.plants=[];s.plants=s.plants.filter(Boolean).map(p=>{p.id=p.id||uid();p.name=p.name||sp(p.sp).n;if(!Array.isArray(p.log))p.log=[];if(!p.snooze||typeof p.snooze!='object')p.snooze={};p.added=p.added||ds(T0());return p});
 s.vac=Object.assign(b.vac,s.vac||{});s.ui=Object.assign(b.ui,s.ui||{});return s}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=seed();S.set(K,n);return n}

/* ---------- ilova ---------- */
let st,el;
const save=()=>S.set(K,st);
const snap=()=>JSON.stringify(st);
const restore=s=>{st=fix(JSON.parse(s));save();render()};
const undoT=(m,sn)=>toast(m,{undo:()=>restore(sn)});
const plant=id=>st.plants.find(p=>p.id==id);
const TABS=[['bugun','Bugun'],['gullar','O‘simliklar'],['kalendar','Kalendar'],['tatil','Ta’til rejimi'],['stat','Statistika'],['qollanma','Qo‘llanma']];
const overT=n=>n>0?n+' kun kechikdi':n==0?'bugun':n==-1?'ertaga':(-n)+' kundan keyin';

const CSS=`<style>
#gul .gl-tabs{margin-bottom:14px;overflow-x:auto;max-width:100%;flex-wrap:nowrap}#gul .gl-tabs button{flex:none}
#gul .gl-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px;margin-bottom:14px}
#gul .gl-st .stat b{font-size:clamp(17px,2vw,22px)}
#gul .gl-av{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;flex:none;color:var(--c);background:color-mix(in srgb,var(--c) 16%,transparent)}
#gul .gl-av.lg{width:60px;height:60px;border-radius:16px}
#gul .gl-t{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:6px 12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
#gul .gl-t small{display:block;color:var(--mut);font-size:13px}
#gul .gl-t .gl-ta{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}
#gul .gl-k{display:inline-flex;align-items:center;gap:6px;font-weight:600}
#gul .gl-k i{width:10px;height:10px;border-radius:50%;background:var(--k);display:inline-block}
#gul .gl-b{display:inline-block;border-radius:20px;padding:1px 9px;font-size:12.5px;font-weight:600;background:var(--soft);color:var(--mut);white-space:nowrap}
#gul .gl-b.bad{background:color-mix(in srgb,var(--bad) 14%,transparent);color:var(--bad)}#gul .gl-b.warn{background:color-mix(in srgb,var(--warn) 18%,transparent);color:var(--warn)}#gul .gl-b.ok{background:color-mix(in srgb,var(--ok) 15%,transparent);color:var(--ok)}
#gul .gl-season{border-radius:14px;padding:10px 14px;background:linear-gradient(110deg,color-mix(in srgb,var(--ok) 14%,var(--soft)),var(--soft));margin-bottom:14px;font-size:14px}
#gul .gl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:10px}
#gul .gl-card{border:1px solid var(--line);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px;background:var(--card);text-align:left;color:var(--ink);font-weight:400;white-space:normal;cursor:pointer;min-height:0}
#gul .gl-card:hover{background:var(--soft)}
#gul .gl-card.paused{opacity:.6}
#gul .gl-nx{display:flex;flex-wrap:wrap;gap:4px}
#gul .gl-ctl{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}#gul .gl-ctl input{flex:2 1 180px;width:auto}#gul .gl-ctl select{flex:1 1 140px;width:auto}
#gul .gl-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin-bottom:14px}
#gul .gl-cal .h{font-size:12px;color:var(--mut);text-align:center}
#gul .gl-cal .d{border-radius:10px;background:var(--soft);min-height:52px;padding:4px;font-size:12px;display:flex;flex-direction:column;gap:2px;align-items:center}
#gul .gl-cal .d.t{outline:2px solid var(--acc)}#gul .gl-cal .d.e{background:transparent}
#gul .gl-cal .dots{display:flex;flex-wrap:wrap;gap:2px;justify-content:center}
#gul .gl-cal .dots i{width:7px;height:7px;border-radius:50%;background:var(--k)}
#gul .gl-day{margin-bottom:10px}#gul .gl-day h4{margin:10px 0 4px;font-size:14px;color:var(--mut)}
#gul .gl-tl{border-left:3px solid var(--line);margin-left:8px;padding-left:14px}
#gul .gl-tl div{position:relative;padding:6px 0;font-size:14px}
#gul .gl-tl div:before{content:'';position:absolute;left:-21px;top:12px;width:11px;height:11px;border-radius:50%;background:var(--k);border:2px solid var(--card)}
#gul .gl-tl small{color:var(--mut)}
#gul .gl-care{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:8px}
#gul .gl-care div{background:var(--soft);border-radius:10px;padding:8px 10px;font-size:14px}#gul .gl-care small{display:block;color:var(--mut);font-size:12px}
#gul .gl-out{white-space:pre-wrap;background:var(--soft);border-radius:12px;padding:12px;font-size:14.5px;overflow-wrap:anywhere}
#gul .gl-sp{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 12px;padding:10px 0;border-bottom:1px solid var(--line)}
#gul .gl-sp small{color:var(--mut)}
.gl-fm{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px}.gl-fm .gl-w{grid-column:1/-1}
.gl-cols{display:flex;flex-wrap:wrap;gap:6px}.gl-cols label{display:inline-flex}
.gl-cols input{position:absolute;opacity:0;width:1px;height:1px}
.gl-cols span{width:34px;height:34px;border-radius:50%;background:var(--c);display:inline-block;border:3px solid var(--card);box-shadow:0 0 0 1px var(--line);cursor:pointer}
.gl-cols input:checked+span{box-shadow:0 0 0 3px var(--ink)}
.gl-cols input:focus-visible+span{outline:3px solid var(--acc);outline-offset:2px}
@media(max-width:520px){#gul .gl-t{grid-template-columns:auto minmax(0,1fr)}#gul .gl-t .gl-ta{grid-column:1/-1;justify-content:flex-start}#gul .gl-cal .d{min-height:44px;font-size:11px}}
</style>`;

function fld(f,v){const id='gl-f-'+f.k;const val=v==null?'':v;let inp;
 if(f.t=='select')inp=`<select id="${id}" name="${f.k}">${f.o.map(([a,b])=>`<option value="${esc(a)}"${String(a)==String(val)?' selected':''}>${esc(b)}</option>`).join('')}</select>`;
 else if(f.t=='area')inp=`<textarea id="${id}" name="${f.k}" placeholder="${esc(f.ph||'')}" style="min-height:70px">${esc(val)}</textarea>`;
 else if(f.t=='check')return`<label class="ck${f.w?' gl-w':''}"><input type="checkbox" id="${id}" name="${f.k}"${val?' checked':''}>${esc(f.l)}</label>`;
 else inp=`<input id="${id}" name="${f.k}" type="${f.t=='num'?'text':f.t||'text'}"${f.t=='num'?' inputmode="numeric"':''}${f.list?` list="${f.list}"`:''} value="${esc(val)}" placeholder="${esc(f.ph||'')}" autocomplete="off">`;
 return`<label class="f${f.w?' gl-w':''}" for="${id}">${esc(f.l)}${inp}</label>`}
function form(title,fields,v,opt){v=v||{};opt=opt||{};const body=`<div class="gl-fm">${fields.map(f=>f.html!=null?f.html:fld(f,v[f.k])).join('')}</div>`;
 const bt=(opt.del?[{label:'O‘chirish',value:'__del',cls:'danger'}]:[]).concat([{label:'Bekor qilish',value:null,cls:'ghost'},{label:opt.ok||'Saqlash',value:m=>{const o={__m:m};fields.forEach(f=>{if(!f.k)return;const x=m.querySelector('[name="'+f.k+'"]');if(!x)return;o[f.k]=f.t=='check'?!!x.checked:String(x.value||'').trim()});const c=m.querySelector('input[name="col"]:checked');if(c)o.col=c.value;return o}}]);
 return modal(title,body,bt,{enter:true})}

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Gullar parvarishi</h2><p class="sub">Qachon sug‘orish, o‘g‘itlash, purkash va ko‘chirish kerak — mavsumga qarab avtomatik hisoblanadi.</p></div><div class="row tight"><button type="button" data-a="add">+ O‘simlik</button></div></div>
 <div class="seg gl-tabs" id="gl-tabs" role="tablist" aria-label="Bo‘limlar"></div><div id="gl-body" role="tabpanel"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);
 el.addEventListener('keydown',e=>{const b=e.target;if(b&&b.dataset&&b.dataset.a=='open'&&(e.key=='Enter'||e.key==' ')&&b.tagName!='BUTTON'){e.preventDefault();b.click();return}
  if(!b||!b.closest||!b.closest('[role=tablist]'))return;if(e.key!='ArrowRight'&&e.key!='ArrowLeft')return;e.preventDefault();const i=TABS.findIndex(t=>t[0]==st.ui.tab);const n=TABS[(i+(e.key=='ArrowRight'?1:-1)+TABS.length)%TABS.length][0];st.ui.tab=n;st.ui.pid='';save();render();const f=el.querySelector('[data-tab="'+n+'"]');if(f&&f.focus)f.focus()});
 render()}
function render(){if(!el)return;const n=todayList(st.plants,T0()).length;
 $('gl-tabs').innerHTML=TABS.map(([k,l])=>`<button type="button" role="tab" data-tab="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}" tabindex="${st.ui.tab==k?0:-1}">${l}${k=='bugun'&&n?` <span class="gl-b bad">${n}</span>`:''}</button>`).join('');
 $('gl-body').innerHTML=st.ui.tab=='gullar'&&st.ui.pid&&plant(st.ui.pid)?vPlant(plant(st.ui.pid)):({bugun:vToday,gullar:vPlants,kalendar:vCal,tatil:vVac,stat:vStat,qollanma:vGuide}[st.ui.tab]||vToday)()}
const av=(p,lg)=>`<span class="gl-av${lg?' lg':''}" style="--c:${esc(p.col||PAL[2])}">${ico(p.ic||sp(p.sp).ic,lg?32:22)}</span>`;
const kTag=k=>`<span class="gl-k" style="--k:${KCOL[k]}"><i></i>${KIND[k]}</span>`;

/* ---------- Bugun ---------- */
function vToday(){const T=T0(),m=T.getMonth();const L=todayList(st.plants,T);const tm=todayList(st.plants,addD(T,1)).filter(x=>x.over==0);const vac=st.vac;const onVac=vac.from&&vac.to&&ds(T)>=vac.from&&ds(T)<=vac.to;
 const row=x=>`<div class="gl-t">${av(x.p)}<div><b>${esc(x.p.name)}</b> <span class="muted small">${esc(x.p.loc||'')}</span><small>${kTag(x.k)} · <span class="${x.over>0?'bad':''}">${esc(overT(x.over))}</span>${x.k=='w'?' · har '+x.int+' kunda':''}${x.last&&lastOf(x.p,x.k)?' · oxirgisi '+fshort(pd(x.last)):''}</small></div>
  <div class="gl-ta"><button type="button" class="sm" data-a="log" data-id="${x.p.id}" data-k="${x.k}">${KDONE[x.k]}</button><button type="button" class="ghost sm" data-a="snooze" data-id="${x.p.id}" data-k="${x.k}" title="Ertaga eslatish">Ertaga</button></div></div>`;
 const wN=L.filter(x=>x.k=='w').length;
 return`<div class="gl-season">${esc(OYLAR[m][0].toUpperCase()+OYLAR[m].slice(1))} — <b>${SEASN(m)}</b>. ${SEAS[m]>=.75?'Sug‘orish kamaytirildi, o‘g‘itlash bahorgacha to‘xtatilgan. Isitgich havoni quritadi — namlikni sevuvchilarni purkang.':SEAS[m]==0?'O‘sish davri: suv va o‘g‘it ko‘proq kerak. Quyosh kuydirmasligiga qarang.':GROW(m)?'O‘tish davri: sug‘orish oralig‘i asta o‘zgaradi, o‘g‘itlash davom etadi.':'O‘tish davri: sug‘orish oralig‘i asta uzayadi, o‘g‘itlash to‘xtatildi.'}</div>
 ${onVac?`<p class="gl-b warn" style="display:block;padding:8px 12px;margin:0 0 12px;font-size:14px">Siz ta’tildasiz (${fshort(pd(vac.from))}–${fshort(pd(vac.to))}). Gullarga ${esc(vac.who||'yordamchi')} qaraydi.</p>`:''}
 <div class="gl-st"><div class="stat${L.length?' hi':''}"><small>Bugungi ishlar</small><b>${L.length}</b><small>${wN} ta sug‘orish</small></div><div class="stat"><small>Kechikkan</small><b class="${L.some(x=>x.over>0)?'bad':''}">${L.filter(x=>x.over>0).length}</b></div><div class="stat"><small>Ertaga</small><b>${tm.length}</b></div><div class="stat"><small>O‘simliklar</small><b>${st.plants.length}</b></div></div>
 ${L.length?`<div class="row between"><h3 style="margin:0">Bugun qilinadi</h3>${wN>1?'<button type="button" class="ghost sm" data-a="logall" data-k="w">Hammasi sug‘orildi</button>':''}</div>${L.map(row).join('')}`:`<div class="empty">Bugun hamma o‘simlik parvarishda. Dam oling!</div>`}
 ${tm.length?`<h3>Ertaga</h3>${tm.map(x=>`<div class="gl-t">${av(x.p)}<div><b>${esc(x.p.name)}</b><small>${kTag(x.k)}</small></div><div class="gl-ta"><button type="button" class="ghost sm" data-a="log" data-id="${x.p.id}" data-k="${x.k}">Hozir bajarish</button></div></div>`).join('')}`:''}`}

/* ---------- O‘simliklar ---------- */
function vPlants(){const u=st.ui,T=T0();const locs=[...new Set(st.plants.map(p=>p.loc).filter(Boolean))].sort();const q=(u.q||'').trim().toLowerCase();
 let L=st.plants.filter(p=>(!u.loc||p.loc==u.loc)&&(!q||(p.name+' '+sp(p.sp).n+' '+sp(p.sp).lat+' '+p.loc).toLowerCase().includes(q)));
 const nw=p=>{const n=nextTask(p,'w',T);return n?n.over:-999};L=L.slice().sort(u.sort=='name'?(a,b)=>a.name.localeCompare(b.name,'uz'):u.sort=='loc'?(a,b)=>(a.loc||'').localeCompare(b.loc||'')||a.name.localeCompare(b.name,'uz'):(a,b)=>nw(b)-nw(a));
 return`<div class="gl-ctl"><input type="search" data-f="q" value="${esc(u.q)}" placeholder="Nomi yoki turi" aria-label="Qidirish"><select data-f="loc" aria-label="Joylashuv"><option value="">Barcha joylar</option>${locs.map(l=>`<option${u.loc==l?' selected':''}>${esc(l)}</option>`).join('')}</select>
  <select data-f="sort" aria-label="Saralash">${[['next','Sug‘orish navbati'],['name','Nomi'],['loc','Joyi']].map(([k,t])=>`<option value="${k}"${u.sort==k?' selected':''}>${t}</option>`).join('')}</select></div>
 ${L.length?`<div class="gl-grid">${L.map(p=>{const s=sp(p.sp);const tasks=['w','f','s'].map(k=>nextTask(p,k,T)).filter(Boolean);return`<div class="gl-card${p.paused?' paused':''}" data-a="open" data-id="${p.id}" role="button" tabindex="0" aria-label="${esc(p.name)} — batafsil"><div class="row" style="flex-wrap:nowrap">${av(p)}<div style="min-width:0"><b>${esc(p.name)}</b><br><span class="muted tiny">${esc(s.n)}${p.loc?' · '+esc(p.loc):''}</span></div></div>
  <div class="gl-nx">${p.paused?'<span class="gl-b">To‘xtatilgan</span>':tasks.map(n=>`<span class="gl-b ${n.over>0?'bad':n.over==0?'warn':''}">${KIND[n.k]}: ${esc(overT(n.over))}</span>`).join('')}</div></div>`}).join('')}</div>`:`<div class="empty">${st.plants.length?'Topilmadi.':'O‘simlik qo‘shilmagan.'} <button type="button" class="link" data-a="add">O‘simlik qo‘shish</button></div>`}`}
function vPlant(p){const s=sp(p.sp),v=ivals(p),T=T0();const N=['w','f','s','r'].map(k=>nextTask(p,k,T)).filter(Boolean);const log=(p.log||[]).slice().sort((a,b)=>b.d.localeCompare(a.d));
 const months={};log.forEach(x=>{const k=x.d.slice(0,7);(months[k]=months[k]||[]).push(x)});const age=dayDiff(pd(p.added),T);
 return`<div class="row" style="margin-bottom:12px"><button type="button" class="ghost sm" data-a="back">← Ro‘yxatga</button><span class="grow"></span><button type="button" class="ghost sm" data-a="edit" data-id="${p.id}">Tahrirlash</button><button type="button" class="ghost sm" data-a="pause" data-id="${p.id}">${p.paused?'Davom ettirish':'To‘xtatish'}</button></div>
 <div class="row" style="flex-wrap:nowrap;margin-bottom:10px">${av(p,1)}<div style="min-width:0"><h3 style="margin:0">${esc(p.name)}</h3><span class="muted small">${esc(s.n)} · <i>${esc(s.lat)}</i>${p.loc?' · '+esc(p.loc):''} · ${age>=0?age+' kundan beri sizda':''}</span></div></div>
 ${p.note?`<p class="small">${esc(p.note)}</p>`:''}
 <div class="gl-care"><div><small>Sug‘orish (yoz / qish)</small>har ${v.ws} / ${v.ww} kunda<br><small>hozir: har ${waterInt(p,T)} kunda</small></div><div><small>O‘g‘itlash (mart–sentabr)</small>${v.fert?'har '+v.fert+' kunda':'kerak emas'}</div><div><small>Purkash</small>${v.spray?'har '+v.spray+' kunda':'kerak emas'}</div><div><small>Ko‘chirish</small>${v.repot?'har '+v.repot+' oyda':'—'}</div><div><small>Yorug‘lik</small>${esc(s.light)}</div><div><small>Havo namligi</small>${esc(s.hum)}</div></div>
 <p class="muted small">${esc(s.tip)}</p>
 <h3>Navbatdagi ishlar</h3>${N.map(n=>`<div class="gl-t"><span class="gl-k" style="--k:${KCOL[n.k]}"><i></i></span><div><b>${KIND[n.k]}</b><small>${fdate(pd(n.next))} · ${esc(overT(n.over))}${n.last?' · oxirgisi '+fdate(pd(n.last)):''}</small></div><div class="gl-ta"><button type="button" class="sm" data-a="log" data-id="${p.id}" data-k="${n.k}">${KDONE[n.k]}</button></div></div>`).join('')||'<p class="muted">Rejada ish yo‘q.</p>'}
 <div class="row" style="margin:12px 0"><button type="button" class="ghost sm" data-a="logpast" data-id="${p.id}">Boshqa sanaga yozish</button><button type="button" class="ghost sm" data-a="logp" data-id="${p.id}">Kesish yozish</button><button type="button" class="ghost sm" data-a="note" data-id="${p.id}">Izoh yozish</button></div>
 <h3>Tarix</h3>${log.length?Object.keys(months).sort().reverse().map(k=>`<h4 class="muted small" style="margin:10px 0 4px">${esc(OYLAR[+k.slice(5)-1]+' '+k.slice(0,4))} · ${months[k].length} ta</h4><div class="gl-tl">${months[k].map(x=>`<div style="--k:${KCOL[x.k]||'#6b7280'}"><b>${KDONE[x.k]||x.k}</b> <small>${fdate(pd(x.d))}${x.note?' · '+esc(x.note):''}</small> <button type="button" class="x" data-a="ldel" data-id="${p.id}" data-l="${x.id}" aria-label="Yozuvni o‘chirish" style="min-height:28px;width:28px;font-size:16px">×</button></div>`).join('')}</div>`).join(''):'<p class="muted">Hali yozuv yo‘q.</p>'}`}

/* ---------- Kalendar ---------- */
function vCal(){const T=T0();const days=35;const P=project(st.plants,T,days);const start=addD(T,-((T.getDay()+6)%7));const cells=[];
 for(let i=0;i<42;i++){const d=addD(start,i);if(dayDiff(T,d)>days)break;cells.push(d)}
 const keys=Object.keys(P).sort();
 return`<p class="muted small" style="margin-top:0">Keyingi 5 hafta. Mavsumga qarab sug‘orish oralig‘i o‘zgaradi; o‘g‘itlash faqat mart–sentabrda.</p>
 <div class="chips" style="margin-bottom:8px">${['w','f','s','r'].map(k=>`<span class="tag" style="--k:${KCOL[k]}"><span class="gl-k"><i></i>${KIND[k]}</span></span>`).join('')}</div>
 <div class="gl-cal" role="grid" aria-label="Parvarish kalendari">${['Du','Se','Ch','Pa','Ju','Sh','Ya'].map(h=>`<div class="h" role="columnheader">${h}</div>`).join('')}
 ${cells.map(d=>{const k=ds(d),L=d<T?[]:(P[k]||[]);return`<div class="d${k==ds(T)?' t':''}${d<T?' e':''}" role="gridcell" aria-label="${esc(fdate(d))}: ${L.length} ta ish"><span>${d.getDate()}</span><span class="dots">${L.slice(0,8).map(x=>`<i style="--k:${KCOL[x.k]}"></i>`).join('')}</span></div>`}).join('')}</div>
 ${keys.length?keys.map(k=>{const d=pd(k),dd=dayDiff(T,d);return`<div class="gl-day"><h4>${esc(fdate(d,true))}${dd==0?' · bugun':dd==1?' · ertaga':''}</h4>${P[k].map(x=>`<div class="gl-t">${av(x.p)}<div><b>${esc(x.p.name)}</b><small>${kTag(x.k)}${x.p.loc?' · '+esc(x.p.loc):''}</small></div></div>`).join('')}</div>`}).join(''):'<div class="empty">Rejada ish yo‘q.</div>'}`}

/* ---------- Ta’til ---------- */
function vacText(){const v=st.vac;if(!v.from||!v.to)return'';const R=vacPlan(st.plants,v.from,v.to);const L=[];
 L.push(`Assalomu alaykum${v.who?', '+v.who:''}! ${fdate(pd(v.from))} dan ${fdate(pd(v.to))} gacha uyda bo‘lmayman. Gullarimga qarab tursangiz, juda minnatdor bo‘lardim.`);
 L.push('');Object.keys(R.dates).sort().forEach(d=>{L.push(fdate(pd(d),true)+':');R.dates[d].forEach(x=>{const s=sp(x.p.sp);L.push('  • '+x.p.name+(x.p.loc?' ('+x.p.loc+')':'')+(x.p.sp=='orxideya'?' — tuvakni 15 daqiqa suvga botiring':x.p.sp=='fialka'?' — likopchadan sug‘oring, bargiga tegmasin':s.ws>=12?' — ozgina suv':''))})});
 if(R.ok.length){L.push('');L.push('Sug‘orish shart emas: '+R.ok.map(p=>p.name).join(', ')+'.')}
 if(v.note){L.push('');L.push(v.note)}L.push('');L.push('Rahmat!');return L.join('\n')}
function vVac(){const v=st.vac,T=T0();const R=v.from&&v.to&&v.to>=v.from?vacPlan(st.plants,v.from,v.to):null;
 return`<p class="muted small" style="margin-top:0">Ketish va qaytish sanasini kiriting — kim, qachon, qaysi gulni sug‘orishi kerakligi hisoblanadi. Matnni nusxalab yordamchiga yuboring.</p>
 <div class="gl-fm" style="margin-bottom:12px"><label class="f">Ketish<input type="date" data-f="vac" data-k="from" value="${esc(v.from)}"></label><label class="f">Qaytish<input type="date" data-f="vac" data-k="to" value="${esc(v.to)}"></label><label class="f">Kim qaraydi<input data-f="vac" data-k="who" value="${esc(v.who)}" placeholder="Masalan, qo‘shni Nodira opa" autocomplete="off"></label><label class="f">Telefoni<input type="tel" data-f="vac" data-k="phone" value="${esc(v.phone)}" autocomplete="off"></label><label class="f gl-w">Qo‘shimcha ko‘rsatma<input data-f="vac" data-k="note" value="${esc(v.note)}" placeholder="Masalan, kalit qo‘shnida, suv idishi oshxonada" autocomplete="off"></label></div>
 ${v.from&&v.to&&v.to<v.from?'<p class="bad">Qaytish sanasi ketishdan keyin bo‘lsin.</p>':''}
 ${R?`<div class="gl-st"><div class="stat hi"><small>Yordam kerak</small><b>${R.need.length} ta gul</b><small>${Object.values(R.dates).reduce((a,x)=>a+x.length,0)} marta sug‘orish</small></div><div class="stat"><small>Bardosh beradi</small><b>${R.ok.length} ta</b></div><div class="stat"><small>Ta’til</small><b>${dayDiff(pd(v.from),pd(v.to))+1} kun</b></div></div>
  ${dayDiff(T,pd(v.from))>=0&&dayDiff(T,pd(v.from))<=3?'<p class="small">Ketishdan oldin: hamma gulni yaxshilab sug‘oring, quyoshli derazadagilarni biroz ichkariga suring.</p>':''}
  <h3>Kunlar bo‘yicha</h3>${Object.keys(R.dates).sort().map(d=>`<div class="gl-day"><h4>${esc(fdate(pd(d),true))}</h4>${R.dates[d].map(x=>`<div class="gl-t">${av(x.p)}<div><b>${esc(x.p.name)}</b><small>${esc(x.p.loc||'')}</small></div></div>`).join('')}</div>`).join('')||'<p class="muted">Ta’til davomida sug‘orish kerak emas.</p>'}
  <h3>Yordamchi uchun matn</h3><div class="gl-out">${esc(vacText())}</div><div class="row" style="margin-top:10px"><button type="button" class="sm" data-a="vaccopy">Nusxalash</button><button type="button" class="ghost sm" data-a="vacclear">Ta’tilni bekor qilish</button></div>`:'<div class="empty">Sanalarni kiriting.</div>'}`}

/* ---------- Statistika ---------- */
function vStat(){const T=T0(),S2=stats(st.plants,T);const byLoc={};st.plants.forEach(p=>{const l=p.loc||'Belgilanmagan';byLoc[l]=(byLoc[l]||0)+1});const lm=Math.max(1,...Object.values(byLoc));
 const kinds={};const from=ds(addD(T,-90));st.plants.forEach(p=>(p.log||[]).forEach(x=>{if(x.d>=from)kinds[x.k]=(kinds[x.k]||0)+1}));const km=Math.max(1,...Object.values(kinds));
 const wk=[];for(let i=11;i>=0;i--){const a=addD(T,-7*i-6),b=addD(T,-7*i);let n=0;st.plants.forEach(p=>(p.log||[]).forEach(x=>{if(x.k=='w'&&x.d>=ds(a)&&x.d<=ds(b))n++}));wk.push([a,n])}const wm=Math.max(1,...wk.map(x=>x[1]));
 return`<div class="gl-st"><div class="stat hi"><small>O‘z vaqtida sug‘orish</small><b>${S2.onTime} %</b><small>${S2.tot} ta oraliq bo‘yicha</small></div><div class="stat"><small>30 kunda sug‘orildi</small><b>${S2.w30} marta</b></div><div class="stat"><small>30 kunda o‘g‘itlandi</small><b>${S2.f30} marta</b></div><div class="stat"><small>O‘simliklar</small><b>${st.plants.length}</b><small>${st.plants.filter(p=>p.paused).length} tasi to‘xtatilgan</small></div></div>
 <h3>Haftalar bo‘yicha sug‘orish</h3><div class="bars">${wk.map(([a,n])=>`<div class="bar"><span>${esc(fshort(a))}</span><div><i style="width:${n/wm*100}%;background:${KCOL.w}"></i></div><span>${n}</span></div>`).join('')}</div>
 <div class="grid g2" style="margin-top:12px"><div><h3>90 kunlik ishlar</h3><div class="bars">${Object.keys(KIND).filter(k=>kinds[k]).map(k=>`<div class="bar"><span>${KIND[k]}</span><div><i style="width:${kinds[k]/km*100}%;background:${KCOL[k]}"></i></div><span>${kinds[k]}</span></div>`).join('')||'<p class="muted">Yozuv yo‘q.</p>'}</div></div>
 <div><h3>Joylar bo‘yicha</h3><div class="bars">${Object.keys(byLoc).sort().map(l=>`<div class="bar"><span>${esc(l)}</span><div><i style="width:${byLoc[l]/lm*100}%"></i></div><span>${byLoc[l]}</span></div>`).join('')||'<p class="muted">O‘simlik yo‘q.</p>'}</div></div></div>
 <h3>Har bir o‘simlik</h3><div class="scroll"><table><tr><th>O‘simlik</th><th class="n">Sug‘orish</th><th class="n">O‘rtacha oraliq</th><th class="n">Tavsiya (hozir)</th></tr>${S2.per.map(x=>`<tr><td>${esc(x.p.name)}</td><td class="n">${x.n}</td><td class="n">${x.avg?num(x.avg,1)+' kun':'—'}</td><td class="n">${x.rec} kun</td></tr>`).join('')}</table></div>`}

/* ---------- Qo‘llanma ---------- */
function vGuide(){const q=(st.ui.spq||'').trim().toLowerCase();const L=SP.filter(s=>s.k!='boshqa'&&(!q||(s.n+' '+s.lat).toLowerCase().includes(q)));
 return`<div class="gl-ctl"><input type="search" data-f="spq" value="${esc(st.ui.spq)}" placeholder="Masalan, fikus yoki Ficus" aria-label="Turlarni qidirish"></div><p class="muted small">${L.length} ta keng tarqalgan xona o‘simligi. Oraliqlar o‘rtacha — tuproq namligini barmoq bilan tekshirib turing.</p>
 ${L.map((s,i)=>`<div class="gl-sp"><span class="gl-av" style="--c:${PAL[i%PAL.length]}">${ico(s.ic)}</span><div><b>${esc(s.n)}</b> <i class="muted small">${esc(s.lat)}</i><br><small>Sug‘orish: yozda ${s.ws}, qishda ${s.ww} kunda · o‘g‘it: ${s.fert?s.fert+' kunda':'—'} · purkash: ${s.spray?s.spray+' kunda':'kerak emas'} · ko‘chirish: ${s.repot?s.repot+' oyda':'—'} · ${esc(s.light.toLowerCase())}, namlik ${esc(s.hum.toLowerCase())}</small><div class="small">${esc(s.tip)}</div><button type="button" class="link" data-a="addsp" data-k="${s.k}" style="padding:0">+ Shu turdagi o‘simlik qo‘shish</button></div></div>`).join('')||'<div class="empty">Topilmadi.</div>'}`}

/* ---------- hodisalar ---------- */
function addLog(p,k,d,note){p.log.push({id:uid(),k,d:d||ds(T0()),note:note||''});if(p.snooze)delete p.snooze[k];if(k=='r')p.potD=d||ds(T0())}
function onClick(e){const b=e.target.closest('[data-a],[data-tab]');if(!b)return;
 if(b.dataset.tab&&!b.dataset.a){st.ui.tab=b.dataset.tab;st.ui.pid='';save();render();return}
 const a=b.dataset.a,id=b.dataset.id,p=id?plant(id):null;const sn=snap();
 switch(a){
 case 'add':editPlant(null);break;
 case 'addsp':editPlant(null,b.dataset.k);break;
 case 'open':if(p){st.ui.tab='gullar';st.ui.pid=p.id;save();render()}break;
 case 'back':st.ui.pid='';save();render();break;
 case 'edit':editPlant(p);break;
 case 'pause':if(p){p.paused=!p.paused;save();render();undoT(p.paused?p.name+' eslatmalari to‘xtatildi':p.name+' eslatmalari qayta yoqildi',sn)}break;
 case 'log':if(p){addLog(p,b.dataset.k);save();render();undoT(p.name+': '+KDONE[b.dataset.k].toLowerCase(),sn)}break;
 case 'logall':{const L=todayList(st.plants,T0()).filter(x=>x.k==b.dataset.k);L.forEach(x=>addLog(x.p,x.k));save();render();undoT(L.length+' ta o‘simlik: '+KDONE[b.dataset.k].toLowerCase(),sn);break}
 case 'snooze':if(p){p.snooze=p.snooze||{};p.snooze[b.dataset.k]=ds(addD(T0(),1));save();render();undoT(p.name+' — ertaga eslatiladi',sn)}break;
 case 'logpast':pastDlg(p);break;
 case 'logp':if(p){addLog(p,'p');save();render();undoT('Kesish yozildi',sn)}break;
 case 'note':if(p)FI.promptBox('Izoh — '+p.name,'','Masalan, yangi barg chiqardi').then(v=>{if(!v||!v.trim())return;addLog(p,'n',ds(T0()),v.trim());save();render()});break;
 case 'ldel':if(p){p.log=p.log.filter(x=>x.id!=b.dataset.l);save();render();undoT('Yozuv o‘chirildi',sn)}break;
 case 'vaccopy':copy(vacText());break;
 case 'vacclear':st.vac={from:'',to:'',who:st.vac.who,phone:st.vac.phone,note:''};save();render();undoT('Ta’til bekor qilindi',sn);break;
 }}
function onChange(e){const t=e.target,f=t.dataset&&t.dataset.f;if(!f)return;
 if(f=='loc'||f=='sort'){st.ui[f]=t.value;save();render()}
 else if(f=='vac'){st.vac[t.dataset.k]=t.value;save();if(t.dataset.k=='from'||t.dataset.k=='to'||e.type=='change')render()}}
function onInput(e){const t=e.target,f=t.dataset&&t.dataset.f;if(f!='q'&&f!='spq')return;st.ui[f]=t.value;save();clearTimeout(onInput._t);onInput._t=setTimeout(()=>{render();const x=el.querySelector('[data-f="'+f+'"]');if(x&&x.focus){x.focus();try{x.setSelectionRange(x.value.length,x.value.length)}catch(_){}}},250)}

/* ---------- dialoglar ---------- */
async function editPlant(p,spk){const isNew=!p;const s0=sp(p?p.sp:spk||'monstera');const v=p?Object.assign({},p):{name:spk?s0.n.replace(/ \(.*\)$/,''):'',sp:s0.k,loc:'',col:PAL[st.plants.length%PAL.length],ic:s0.ic,added:ds(T0()),lastw:'',note:'',ws:'',ww:'',fert:'',spray:'',repot:''};
 const cols=`<div class="gl-w"><span class="muted small">Rangi</span><div class="gl-cols" role="radiogroup" aria-label="Rang">${PAL.map((c,i)=>`<label title="${i+1}-rang"><input type="radio" name="col" value="${c}"${c==v.col?' checked':''} aria-label="${i+1}-rang"><span style="--c:${c}"></span></label>`).join('')}</div></div>`;
 const r=await form(isNew?'Yangi o‘simlik':'O‘simlikni tahrirlash',[{k:'name',l:'Nomi',ph:'Masalan, Katta monstera'},{k:'sp',l:'Turi',t:'select',o:SP.map(s=>[s.k,s.n])},{k:'loc',l:'Joyi',list:'gl-locs',ph:'Deraza tokchasi'},{k:'ic',l:'Belgisi',t:'select',o:[['barg','Barg'],['gul','Gul'],['kaktus','Kaktus'],['palma','Palma'],['nihol','Nihol']]},{html:cols},
  ...(isNew?[{k:'lastw',l:'Oxirgi sug‘orilgan sana',t:'date'}]:[]),{k:'added',l:'Uyga kelgan sana',t:'date'},
  {html:`<p class="muted small gl-w" style="margin:0">O‘z oraliqlaringiz (bo‘sh qoldirsangiz, tur bo‘yicha olinadi):</p>`},{k:'ws',l:'Yozda sug‘orish, kun',t:'num',ph:String(s0.ws)},{k:'ww',l:'Qishda sug‘orish, kun',t:'num',ph:String(s0.ww)},{k:'fert',l:'O‘g‘it, kun (0 — yo‘q)',t:'num',ph:String(s0.fert)},{k:'spray',l:'Purkash, kun (0 — yo‘q)',t:'num',ph:String(s0.spray)},{k:'repot',l:'Ko‘chirish, oy',t:'num',ph:String(s0.repot)},{k:'note',l:'Izoh',t:'area',w:1},
  {html:`<datalist id="gl-locs">${[...new Set(LOCS.concat(st.plants.map(x=>x.loc).filter(Boolean)))].map(l=>`<option value="${esc(l)}">`).join('')}</datalist>`}],v,{del:!isNew});
 if(!r)return;const sn=snap();if(r=='__del'){st.plants=st.plants.filter(x=>x!==p);st.ui.pid='';save();render();undoT(p.name+' o‘chirildi',sn);return}
 const int=x=>{const n=parseInt(String(x).replace(/\s/g,''),10);return isNaN(n)||n<0?'':Math.min(n,999)};const s=sp(r.sp);
 const o={name:r.name||s.n,sp:r.sp,loc:r.loc,ic:r.ic||s.ic,col:r.col||v.col,added:r.added||ds(T0()),note:r.note,ws:int(r.ws)||'',ww:int(r.ww)||'',fert:int(r.fert),spray:int(r.spray),repot:int(r.repot)};
 if(isNew){const x=Object.assign({id:uid(),potD:o.added,paused:false,snooze:{},log:[]},o);if(r.lastw)x.log.push({id:uid(),k:'w',d:r.lastw,note:''});st.plants.push(x)}else{if(p.sp!=o.sp&&o.ic==p.ic)o.ic=s.ic;Object.assign(p,o)}
 save();render();undoT(isNew?o.name+' qo‘shildi':'Saqlandi',sn)}
async function pastDlg(p){if(!p)return;const r=await form('Yozuv — '+p.name,[{k:'k',l:'Ish',t:'select',o:Object.keys(KIND).map(k=>[k,KIND[k]])},{k:'d',l:'Sana',t:'date'},{k:'note',l:'Izoh',w:1}],{k:'w',d:ds(addD(T0(),-1)),note:''});
 if(!r||r=='__del')return;if(!r.d||r.d>ds(T0())){toast('Bugun yoki o‘tgan sanani tanlang');return}const sn=snap();addLog(p,r.k,r.d,r.note);save();render();undoT('Yozildi',sn)}

FI.app(K,{
 init,
 onShow(){if(!el)return;st=load();render()},
 summary(){const s=load();const L=todayList(s.plants,T0());const w=L.filter(x=>x.k=='w').length;
  if(!s.plants.length)return{value:'0',label:'o‘simlik qo‘shing'};
  return L.length?{value:L.length+' ta ish',label:(w?w+' ta sug‘orish':'sug‘orish yo‘q')+(L.some(x=>x.over>0)?' · '+L.filter(x=>x.over>0).length+' tasi kechikkan':'')+' · '+s.plants.length+' o‘simlik'}:{value:'Hammasi joyida',label:s.plants.length+' o‘simlik · bugun ish yo‘q'}},
 _t:{SP,SEAS,waterInt,nextTask,todayList,project,vacPlan,stats,ivals,seed,fix}
});
})();
