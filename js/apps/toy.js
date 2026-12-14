/* ====== To‘y va tadbir rejasi ====== */
(function(){'use strict';
const {S,$,esc,ds,pd,addD,dayDiff,num,som,pnum,uid,fdate,HK,PAL,toast,modal,confirmBox,copy}=FI;
const K='toy';
const TYPES=[['toy','Nikoh to‘yi'],['nikoh','Nikoh oqshomi'],['fotiha','Fotiha to‘yi'],['beshik','Beshik to‘yi'],['sunnat','Sunnat to‘yi'],['tugilgan','Tug‘ilgan kun'],['yubiley','Yubiley'],['maraka','Ma’raka (xotira)'],['boshqa','Boshqa tadbir']];
const tname=k=>(TYPES.find(t=>t[0]==k)||TYPES[TYPES.length-1])[1];
const BIG=['toy','nikoh','fotiha','beshik','sunnat'];
const GRPS=[['qarindosh','Qarindosh'],['dost','Do‘st'],['hamkasb','Hamkasb'],['qoshni','Qo‘shni'],['mahalla','Mahalla'],['boshqa','Boshqa']];
const gname=k=>(GRPS.find(g=>g[0]==k)||GRPS[GRPS.length-1])[1];
const SIDES=[['','—'],['kuyov','Kuyov tomoni'],['kelin','Kelin tomoni']];
const RSVP=[['ha','Keladi'],['?','Noaniq'],['yoq','Kelmaydi']];
const rname=k=>(RSVP.find(r=>r[0]==k)||RSVP[1])[1];
const BCATS=[['toyxona','To‘yxona'],['osh','Nahorgi osh / oshxona'],['dasturxon','Dasturxon va ichimliklar'],['kiyim','Kiyim-kechak va libos'],['sartarosh','Sartarosh va vizajist'],['musiqa','Musiqa, xonanda, karnay-surnay'],['foto','Foto va video'],['mashina','Mashina (kortej)'],['sarpo','Sarpo va sep'],['sovga','Sovg‘alar'],['taklif','Taklifnomalar'],['bezak','Gul va bezak'],['boshqa','Boshqa']];
const bname=k=>(BCATS.find(b=>b[0]==k)||BCATS[BCATS.length-1])[1];
const OFFL={180:'6 oy oldin',120:'4 oy oldin',90:'3 oy oldin',60:'2 oy oldin',30:'1 oy oldin',21:'3 hafta oldin',14:'2 hafta oldin',7:'1 hafta oldin',3:'3 kun oldin',1:'1 kun oldin',0:'Tadbir kuni'};
const offLabel=o=>OFFL[o]||(o>0?o+' kun oldin':o<0?(-o)+' kun keyin':'Tadbir kuni');
const TASKS_BIG=[[180,'Sanani belgilash va oila bilan kelishish'],[180,'Byudjetni tuzish'],[180,'Mehmonlar ro‘yxatining birinchi varianti'],[120,'To‘yxonani tanlash va avans berish'],[120,'Fotograf va videografni band qilish'],[120,'Xonanda va musiqachilar bilan kelishish'],[90,'Libos va kostyum tanlash'],[90,'Sarpo va sovg‘alarni tayyorlash'],[90,'Taklifnoma dizaynini tanlash'],
 [60,'Taklifnomalarni chop etish'],[60,'Mashina (kortej)ni band qilish'],[60,'Sartarosh va vizajist bilan kelishish'],[30,'Taklifnomalarni tarqatish'],[30,'Nahorgi osh uchun oshpaz bilan kelishish'],[30,'Menyu bo‘yicha to‘yxona bilan kelishish'],[14,'Mehmonlardan javob yig‘ish'],[14,'Mehmonlarni stollarga joylashtirish'],
 [7,'Libosni oxirgi marta kiyib ko‘rish'],[7,'To‘yxona bilan yakuniy kelishuv'],[7,'Osh mahsulotlari ro‘yxatini tuzish'],[3,'Osh mahsulotlarini sotib olish'],[3,'Qolgan to‘lovlarni tayyorlash'],[1,'Kiyimlarni tayyorlab qo‘yish'],[1,'Kortej yo‘nalishini tasdiqlash'],[0,'To‘yona daftari uchun mas’ul tayinlash']];
const TASKS_SMALL=[[30,'Sana va joyni belgilash'],[30,'Mehmonlar ro‘yxatini tuzish'],[21,'Joy yoki restoranni band qilish'],[14,'Taklifnomalarni yuborish'],[14,'Menyuni kelishish'],[7,'Sovg‘a va bezaklarni xarid qilish'],[7,'Mehmonlardan javob yig‘ish'],[3,'Tort yoki dasturxonga buyurtma'],[1,'Joyni bezatish'],[0,'Surat va videoga mas’ul tayinlash']];
/* osh me’yorlari: 1 kishiga */
const NORMS=[['guruch','Guruch (devzira)','g',100,24000],['gosht','Go‘sht (mol yoki qo‘y)','g',80,115000],['sabzi','Sabzi','g',100,5000],['yog','Paxta yog‘i','ml',30,26000],['piyoz','Piyoz','g',20,4000],['noxat','No‘xat','g',12,22000],['mayiz','Mayiz','g',5,45000],['sarimsoq','Sarimsoq','bosh',0.08,2500],['zira','Zira','g',0.6,160000],['tuz','Tuz','g',3,3000],['non','Non','dona',0.5,4000]];
const UNIT={g:'kg',ml:'l',bosh:'bosh',dona:'dona'};

/* ---------- sof funksiyalar ---------- */
const T0=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
function countdown(ev,T){T=T||T0();if(!ev.date)return{k:'none',days:null,t:'Sana belgilanmagan'};const d=dayDiff(T,pd(ev.date));
 return d>0?{k:'before',days:d,t:d==1?'Ertaga':d+' kun qoldi'}:d==0?{k:'today',days:0,t:'Bugun!'}:{k:'after',days:-d,t:(-d)+' kun oldin bo‘lib o‘tdi'}}
const pn=g=>Math.max(1,Math.round(+g.n||1));
function guestTotals(G){const o={parties:G.length,people:0,inv:0,ha:0,yoq:0,nan:0,expected:0,gifts:0,giftN:0,byGrp:{},bySide:{kuyov:0,kelin:0,'':0},giftGrp:{},giftSide:{kuyov:0,kelin:0,'':0}};
 G.forEach(g=>{const n=pn(g);o.people+=n;if(g.inv)o.inv+=n;if(g.rsvp=='ha')o.ha+=n;else if(g.rsvp=='yoq')o.yoq+=n;else o.nan+=n;
  o.byGrp[g.grp]=(o.byGrp[g.grp]||0)+n;const sd=g.side||'';o.bySide[sd]=(o.bySide[sd]||0)+n;const gf=+g.gift||0;if(gf>0){o.gifts+=gf;o.giftN++;o.giftGrp[g.grp]=(o.giftGrp[g.grp]||0)+gf;o.giftSide[sd]=(o.giftSide[sd]||0)+gf}});
 o.expected=o.ha+o.nan;return o}
/* stollar bandligi (kelmaydiganlar hisobga olinmaydi) */
function tableLoad(ev){const n=Math.max(0,Math.round(+ev.tables.n||0)),cap=Math.max(1,Math.round(+ev.tables.seats||1));const T=[];for(let i=1;i<=n;i++)T.push({no:i,cap,used:0,guests:[],name:(ev.tables.names||{})[i]||''});
 const un=[];ev.guests.forEach(g=>{if(g.rsvp=='yoq')return;const t=T[(+g.table||0)-1];if(t){t.used+=pn(g);t.guests.push(g)}else un.push(g)});return{tables:T,un,free:T.reduce((a,t)=>a+Math.max(0,t.cap-t.used),0),over:T.filter(t=>t.used>t.cap).length}}
/* avtomatik joylashtirish: tomon va guruh bo‘yicha, kattalari avval */
function autoSeat(ev){const L=tableLoad(ev);const key=g=>(g.side||'')+'|'+g.grp;const un=L.un.slice().sort((a,b)=>key(a).localeCompare(key(b))||pn(b)-pn(a));let placed=0;const left=[];
 un.forEach(g=>{const n=pn(g);let t=L.tables.find(t=>t.guests.some(x=>key(x)==key(g))&&t.cap-t.used>=n)||L.tables.find(t=>t.used==0&&t.cap>=n)||L.tables.find(t=>t.cap-t.used>=n);
  if(t){g.table=t.no;t.used+=n;t.guests.push(g);placed++}else left.push(g)});return{placed,left:left.length}}
function budRow(b){const plan=+b.plan||0,cost=+b.cost||0,paid=+b.paid||0,base=cost||plan;return{plan,cost,paid,base,left:base-paid,over:plan>0&&base>plan?base-plan:0}}
function budTotals(B){const o={plan:0,base:0,paid:0,left:0};B.forEach(b=>{const r=budRow(b);o.plan+=r.plan;o.base+=r.base;o.paid+=r.paid;o.left+=Math.max(0,r.left)});return o}
function taskDue(ev,t){return ev.date?ds(addD(pd(ev.date),-(+t.off||0))):''}
function taskState(ev,t,T){T=T||T0();if(t.done)return'done';const d=taskDue(ev,t);if(!d)return'';const x=dayDiff(T,pd(d));return x<0?'over':x<=7?'soon':'ok'}
function oshCalc(n,norms,res){n=Math.max(0,+n||0);const k=1+(Math.max(0,+res||0)/100);let cost=0;
 const rows=norms.map(r=>{const raw=(+r.v||0)*n*k;let amt,unit=UNIT[r.u]||r.u;if(r.u=='g'||r.u=='ml')amt=raw/1000;else amt=Math.ceil(raw);const c=amt*(+r.p||0);cost+=c;return{k:r.k,name:r.n,unit,amt,cost:c}});
 return{rows,cost,per:n?cost/n:0}}
const fAmt=(a,u)=>u=='kg'||u=='l'?(a<10?num(Math.round(a*10)/10):num(Math.round(a*2)/2)):num(Math.round(a));
function report(ev){const g=guestTotals(ev.guests),b=budTotals(ev.bud);return{gifts:g.gifts,giftN:g.giftN,paid:b.paid,base:b.base,plan:b.plan,left:b.left,net:g.gifts-b.paid,netAll:g.gifts-b.base,g,b}}
function invText(ev,o){o=o||{};const guest=o.guest||'mehmon';const d=ev.date?pd(ev.date):null;const when=d?fdate(d)+', '+HK[d.getDay()].toLowerCase()+' kuni':'';const at=ev.time?' soat '+ev.time+' da':'';
 const place=ev.place||'';const host=ev.hosts||'Oilamiz';const w1=ev.who1||'',w2=ev.who2||'';const age=ev.age?ev.age:'';const tone=o.tone||'rasmiy';
 const what={toy:`farzandlarimiz ${w1}${w2?' va '+w2:''}ning nikoh to‘yi`,nikoh:`farzandlarimiz ${w1}${w2?' va '+w2:''}ning nikoh oqshomi`,fotiha:`farzandimiz ${w1}${w2?' va '+w2:''}ning fotiha to‘yi`,beshik:`nevaramiz ${w1}ning beshik to‘yi`,sunnat:`o‘g‘limiz ${w1}ning sunnat to‘yi`,
  tugilgan:`${w1}ning ${age?age+' yoshga to‘lishi munosabati bilan ':''}tug‘ilgan kuni`,yubiley:`${w1}ning ${age?age+' yoshlik ':''}yubileyi`,maraka:`marhum ${w1} xotirasiga bag‘ishlangan ma’raka`,boshqa:ev.name||'tadbirimiz'}[ev.type]||ev.name;
 const addr=ev.addr?'\nManzil: '+ev.addr+'.':'';const osh=ev.oshTime&&BIG.includes(ev.type)?`\nNahorgi osh: o‘sha kuni ertalab soat ${ev.oshTime} da${ev.oshPlace?', '+ev.oshPlace:''}.`:'';
 if(ev.type=='maraka'){
  if(tone=='qisqa')return`Assalomu alaykum. ${when}${at} ${place?place+'da ':''}${what} bo‘ladi. Duoi xayrga tashrif buyurishingizni so‘raymiz. ${host}`.replace(/\s+/g,' ').trim();
  return`Assalomu alaykum, hurmatli ${guest}!\n\n${when}${at} ${place?place+'da ':''}${what} (Qur’on tilovati va duoi xayr) bo‘lib o‘tadi. Ushbu kunda bizni yolg‘iz qoldirmay, duoi xayrda ishtirok etishingizni so‘raymiz.${addr}\n\nHurmat bilan, ${host}.`}
 if(tone=='qisqa')return`Assalomu alaykum! ${host} sizni ${when}${at} ${place?place+'da ':''}${what}ga taklif qiladi.${ev.oshTime&&BIG.includes(ev.type)?' Nahorgi osh soat '+ev.oshTime+' da.':''} Kutib qolamiz!`.replace(/\s+/g,' ').trim();
 if(tone=='samimiy')return`Aziz ${guest}!\n\nHayotimizdagi eng quvonchli kunlardan birida — ${what}da yonimizda bo‘lishingizni chin dildan istaymiz. Bazm ${when}${at} ${place?place+'da':''} bo‘ladi.${osh}${addr}\n\nSizni intiqlik bilan kutamiz!\n${host}`;
 return`Assalomu alaykum, hurmatli ${guest}!\n\nSizni ${what} munosabati bilan ${when}${at} ${place?place+'da ':''}bo‘lib o‘tadigan tantanali marosimga lutfan taklif etamiz.${osh}${addr}\n\nTashrifingiz bizga katta quvonch bag‘ishlaydi.\n\nHurmat bilan, ${host}.`}

/* ---------- ma’lumot ---------- */
function base(){return{v:1,evs:[],cur:'',ui:{tab:'umumiy',q:'',grp:'',rsvp:'',side:'',sort:'name',sel:'',tone:'rasmiy',ig:'',tflt:'all'}}}
const mkTasks=type=>(BIG.includes(type)?TASKS_BIG:TASKS_SMALL).map(([off,t])=>({id:uid(),off,t,done:false}));
const mkNorms=()=>NORMS.map(([k,n,u,v,p])=>({k,n,u,v,p}));
function newEvent(o){return fixEv(Object.assign({id:uid(),type:'toy',name:'',date:'',time:'18:00',place:'',addr:'',hosts:'',who1:'',who2:'',age:'',oshTime:'',oshPlace:'',note:'',guests:[],tables:{n:10,seats:10,names:{}},bud:[],tasks:mkTasks(o.type||'toy'),osh:{n:200,res:10,perQ:200,norms:mkNorms()}},o))}
function sampleEvent(){const T=T0();const date=ds(addD(T,75));
 const ev=newEvent({type:'toy',name:'Aziz va Madina to‘yi',date,time:'18:00',place:'“Navro‘z” to‘yxonasi',addr:'Toshkent, Chilonzor tumani, Bunyodkor ko‘chasi',hosts:'Karimovlar oilasi',who1:'Aziz',who2:'Madina',oshTime:'06:00',oshPlace:'Chilonzor, 9-mavze, 14-uy',note:'Kelin tomoni bilan mehmonlar sonini 15-kungacha kelishish.'});
 const G=(name,grp,side,n,inv,rsvp,table,gift,phone,giftNote)=>ev.guests.push({id:uid(),name,grp,side,n,inv,rsvp,table,gift:gift||0,giftNote:giftNote||'',phone:phone||'',note:''});
 G('Rustam amaki oilasi','qarindosh','kuyov',5,true,'ha',1,1000000,'+998 90 111 22 33','Naqd');G('Dilfuza xola','qarindosh','kuyov',3,true,'ha',1,500000);G('Sherzod tog‘a','qarindosh','kelin',4,true,'ha',2,0);G('Nilufar opa','qarindosh','kelin',2,true,'?',0);
 G('Jasur (sinfdosh)','dost','kuyov',2,true,'ha',3,300000,'','Click');G('Bobur va Kamola','dost','kuyov',2,false,'?',0);G('Ofis jamoasi','hamkasb','kuyov',8,true,'ha',4,2000000,'','Jamoa nomidan');G('Madina dugonalari','dost','kelin',6,true,'ha',0);
 G('Akmal aka (qo‘shni)','qoshni','',3,true,'ha',5,200000);G('Mahalla oqsoqollari','mahalla','',6,false,'?',0);G('Farhod (Rossiyadan)','dost','kuyov',1,true,'yoq',0,1280000,'','100 USD, kartaga');G('Gulnora xola','qarindosh','kelin',4,true,'ha',2);
 ev.tables={n:12,seats:10,names:{1:'Kuyov tomoni qarindoshlar',2:'Kelin tomoni qarindoshlar'}};
 const B=(cat,vendor,phone,plan,cost,paid,note,due)=>ev.bud.push({id:uid(),cat,vendor,phone:phone||'',plan,cost,paid,note:note||'',due:due==null?'':ds(addD(T,due))});
 B('toyxona','“Navro‘z” to‘yxonasi','+998 71 200 00 00',60000000,58000000,10000000,'Avans berildi, qolgani to‘y kuni',70);B('osh','Oshpaz Hamid aka','+998 93 333 44 55',15000000,0,0,'Mahsulotlar alohida');B('kiyim','Libos saloni','',12000000,11500000,4000000,'Kelin libosi ijarasi');B('musiqa','Xonanda va ansambl','',10000000,9000000,2000000);
 B('foto','Foto-video studiya','+998 97 777 88 99',8000000,8000000,1000000,'Klip + albom');B('mashina','Kortej (4 mashina)','',3000000,0,0);B('sartarosh','Vizajist','',2500000,0,0);B('sarpo','Sarpo','',15000000,0,6000000);B('taklif','Bosmaxona','',1200000,1100000,1100000,'300 dona');
 ev.tasks.forEach(t=>{if(t.off>=90)t.done=true});ev.osh.n=250;return ev}
function seed(){const s=base();const e=sampleEvent();s.evs.push(e);s.cur=e.id;return s}
function fixEv(e){e.id=e.id||uid();['guests','bud','tasks'].forEach(k=>{if(!Array.isArray(e[k]))e[k]=[]});e.tables=Object.assign({n:10,seats:10,names:{}},e.tables||{});if(!e.tables.names||typeof e.tables.names!='object')e.tables.names={};
 e.osh=Object.assign({n:200,res:10,perQ:200},e.osh||{});if(!Array.isArray(e.osh.norms)||!e.osh.norms.length)e.osh.norms=mkNorms();
 e.guests.forEach(g=>{g.n=pn(g);if(!RSVP.some(r=>r[0]==g.rsvp))g.rsvp='?';if(!GRPS.some(x=>x[0]==g.grp))g.grp='boshqa';g.table=+g.table||0;g.gift=+g.gift||0});return e}
function fix(s){const b=base();if(!s||typeof s!='object')return b;if(!Array.isArray(s.evs))s.evs=[];s.evs=s.evs.filter(Boolean).map(fixEv);s.ui=Object.assign(b.ui,s.ui||{});if(!s.evs.some(e=>e.id==s.cur))s.cur=s.evs[0]?s.evs[0].id:'';return s}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=seed();S.set(K,n);return n}

/* ---------- ilova ---------- */
let st,el;
const save=()=>S.set(K,st);
const snap=()=>JSON.stringify(st);
const restore=s=>{st=fix(JSON.parse(s));save();render()};
const evt=()=>st.evs.find(e=>e.id==st.cur)||null;
const undoT=(m,sn)=>toast(m,{undo:()=>restore(sn)});
const TABS=[['umumiy','Umumiy'],['mehmon','Mehmonlar'],['stol','Stollar'],['pul','Byudjet'],['vazifa','Vazifalar'],['osh','Osh hisobi'],['taklif','Taklifnoma'],['hisobot','Hisobot']];

const CSS=`<style>
#toy .ty-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}
#toy .ty-bar select{flex:1 1 200px;width:auto}
#toy .ty-hero{border-radius:16px;padding:16px 18px;background:linear-gradient(120deg,color-mix(in srgb,#d63384 14%,var(--soft)),var(--soft));display:flex;flex-wrap:wrap;gap:10px 20px;justify-content:space-between;align-items:center;margin-bottom:14px}
#toy .ty-hero h3{margin:0;font-size:21px}
#toy .ty-cd{text-align:right}#toy .ty-cd b{display:block;font-size:clamp(26px,5vw,40px);line-height:1;color:var(--acc2);font-variant-numeric:tabular-nums}
#toy .ty-tabs{margin-bottom:14px;overflow-x:auto;max-width:100%;flex-wrap:nowrap}#toy .ty-tabs button{flex:none}
#toy .ty-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px;margin-bottom:14px}
#toy .ty-st .stat b{font-size:clamp(17px,2vw,22px)}
#toy .ty-ctl{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}#toy .ty-ctl input{flex:2 1 180px;width:auto}#toy .ty-ctl select{flex:1 1 130px;width:auto}
#toy .ty-g{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 10px;padding:10px 0;border-bottom:1px solid var(--line)}
#toy .ty-g .ty-gn b{font-size:16px}#toy .ty-g small{color:var(--mut);font-size:13px}
#toy .ty-g .ty-gr{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:flex-end}
#toy .ty-g .ty-ga{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;align-items:center}
#toy .ty-g .ty-ga select{width:auto;min-height:36px!important;padding:4px 8px!important;font-size:14px}
#toy .ty-rs{display:inline-flex;background:var(--soft);border-radius:10px;padding:3px;gap:2px}
#toy .ty-rs button{min-height:32px;padding:3px 10px;font-size:13px;background:transparent;color:var(--ink);font-weight:500}
#toy .ty-rs button.on.ha{background:var(--ok);color:#fff}#toy .ty-rs button.on.yoq{background:var(--bad);color:#fff}#toy .ty-rs button.on.q{background:var(--warn);color:#fff}
#toy .ty-b{display:inline-block;border-radius:20px;padding:1px 9px;font-size:12.5px;font-weight:600;background:var(--soft);color:var(--mut)}
#toy .ty-b.ok{background:color-mix(in srgb,var(--ok) 15%,transparent);color:var(--ok)}#toy .ty-b.bad{background:color-mix(in srgb,var(--bad) 14%,transparent);color:var(--bad)}#toy .ty-b.warn{background:color-mix(in srgb,var(--warn) 18%,transparent);color:var(--warn)}
#toy .ty-tg{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,190px),1fr));gap:10px}
#toy .ty-tb{border:2px solid var(--line);border-radius:14px;padding:10px;min-height:110px;background:var(--card);cursor:pointer;text-align:left;color:var(--ink);font-weight:400;white-space:normal;display:flex;flex-direction:column;gap:6px}
#toy .ty-tb:hover{background:var(--soft)}#toy .ty-tb.drop{border-color:var(--acc);background:var(--accs)}
#toy .ty-tb.full{border-color:var(--ok)}#toy .ty-tb.over{border-color:var(--bad)}
#toy .ty-tb .track{height:6px}#toy .ty-tb.over .track i{background:var(--bad)}#toy .ty-tb.full .track i{background:var(--ok)}
#toy .ty-ch{display:inline-flex;align-items:center;gap:4px;background:var(--soft);border-radius:16px;padding:2px 4px 2px 10px;font-size:13px;margin:2px;cursor:grab;border:2px solid transparent}
#toy .ty-ch.sel{border-color:var(--acc);background:var(--accs)}
#toy .ty-ch button{min-height:26px;width:26px;font-size:15px}
#toy .ty-un{border:1px dashed var(--line);border-radius:12px;padding:10px;margin-bottom:12px}
#toy .ty-bu{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:8px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px}
#toy .ty-bu small{color:var(--mut);font-size:13px}#toy .ty-bu .track{grid-column:1/-1;height:7px}#toy .ty-bu .track i{background:var(--ok)}
#toy .ty-bu .ty-am{text-align:right;font-variant-numeric:tabular-nums}
#toy .ty-bu .ty-ba{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px}
#toy .ty-tk{display:flex;align-items:center;gap:10px;min-height:46px;border-bottom:1px solid var(--line)}
#toy .ty-tk label{flex:1;display:flex;gap:10px;align-items:center;cursor:pointer;min-height:44px}
#toy .ty-tk.done label span{text-decoration:line-through;color:var(--mut)}
#toy .ty-tk small{color:var(--mut)}
#toy .ty-tkh{margin:16px 0 4px;font-size:14px;color:var(--mut);display:flex;justify-content:space-between}
#toy .ty-osh input{min-height:38px!important;padding:6px 8px!important;text-align:right}
#toy .ty-osh td input{max-width:110px}
#toy .ty-out{white-space:pre-wrap;background:var(--soft);border-radius:12px;padding:14px;font-size:15px;line-height:1.55;overflow-wrap:anywhere}
#toy .ty-warn{border-left:4px solid var(--warn);background:var(--soft);border-radius:10px;padding:8px 12px;margin:0 0 8px;font-size:14px}
#toy .ty-warn.bad{border-color:var(--bad)}
.ty-fm{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px}.ty-fm .ty-w{grid-column:1/-1}
@media(max-width:520px){#toy .ty-g{grid-template-columns:minmax(0,1fr)}#toy .ty-g .ty-gr{justify-content:flex-start}#toy .ty-cd{text-align:left}}
</style>`;

function fld(f,v){const id='ty-f-'+f.k;const val=v==null?'':v;let inp;
 if(f.t=='select')inp=`<select id="${id}" name="${f.k}">${f.o.map(([a,b])=>`<option value="${esc(a)}"${String(a)==String(val)?' selected':''}>${esc(b)}</option>`).join('')}</select>`;
 else if(f.t=='area')inp=`<textarea id="${id}" name="${f.k}" placeholder="${esc(f.ph||'')}" style="min-height:${f.h||80}px">${esc(val)}</textarea>`;
 else if(f.t=='check')return`<label class="ck${f.w?' ty-w':''}"><input type="checkbox" id="${id}" name="${f.k}"${val?' checked':''}>${esc(f.l)}</label>`;
 else inp=`<input id="${id}" name="${f.k}" type="${f.t=='num'?'text':f.t||'text'}"${f.t=='num'?' inputmode="decimal"':''} value="${esc(val)}" placeholder="${esc(f.ph||'')}" autocomplete="off">`;
 return`<label class="f${f.w?' ty-w':''}" for="${id}">${esc(f.l)}${inp}</label>`}
function form(title,fields,v,opt){v=v||{};opt=opt||{};const body=`<div class="ty-fm">${fields.map(f=>f.html!=null?f.html:fld(f,v[f.k])).join('')}</div>`;
 const bt=(opt.del?[{label:'O‘chirish',value:'__del',cls:'danger'}]:[]).concat([{label:'Bekor qilish',value:null,cls:'ghost'},{label:opt.ok||'Saqlash',value:m=>{const o={};fields.forEach(f=>{if(!f.k)return;const x=m.querySelector('[name="'+f.k+'"]');if(!x)return;o[f.k]=f.t=='check'?!!x.checked:f.t=='num'?pnum(x.value):String(x.value||'').trim()});return o}}]);
 return modal(title,body,bt,{enter:!opt.noEnter})}
const nz=v=>isNaN(v)||v<0?0:v;

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>To‘y va tadbir rejasi</h2><p class="sub">Mehmonlar, stollar, byudjet, vazifalar, osh hisobi, taklifnoma va to‘yona hisoboti.</p></div><div class="row tight"><button type="button" data-a="enew">+ Yangi tadbir</button></div></div>
 <div class="ty-bar" id="ty-bar"></div><div id="ty-hero"></div>
 <div class="seg ty-tabs" id="ty-tabs" role="tablist" aria-label="Bo‘limlar"></div><div id="ty-body" role="tabpanel"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);
 el.addEventListener('keydown',e=>{const b=e.target;if(b&&b.dataset&&b.dataset.a=='tpick'&&(e.key=='Enter'||e.key==' ')){e.preventDefault();b.click();return}if(!b||!b.closest||!b.closest('[role=tablist]'))return;if(e.key!='ArrowRight'&&e.key!='ArrowLeft')return;e.preventDefault();const i=TABS.findIndex(t=>t[0]==st.ui.tab);const n=TABS[(i+(e.key=='ArrowRight'?1:-1)+TABS.length)%TABS.length][0];st.ui.tab=n;save();render();const f=el.querySelector('[data-tab="'+n+'"]');if(f&&f.focus)f.focus()});
 /* sudrab joylashtirish */
 el.addEventListener('dragstart',e=>{const c=e.target.closest&&e.target.closest('[data-gid]');if(!c)return;try{e.dataTransfer.setData('text/plain',c.dataset.gid);e.dataTransfer.effectAllowed='move'}catch(_){}});
 el.addEventListener('dragover',e=>{const t=e.target.closest&&e.target.closest('[data-drop]');if(!t)return;e.preventDefault();t.classList.add('drop')});
 el.addEventListener('dragleave',e=>{const t=e.target.closest&&e.target.closest('[data-drop]');if(t)t.classList.remove('drop')});
 el.addEventListener('drop',e=>{const t=e.target.closest&&e.target.closest('[data-drop]');if(!t)return;e.preventDefault();let gid='';try{gid=e.dataTransfer.getData('text/plain')}catch(_){}seat(gid,+t.dataset.drop)});
 render()}
function seat(gid,no){const ev=evt();if(!ev)return;const g=ev.guests.find(x=>x.id==gid);if(!g)return;const sn=snap();g.table=no;st.ui.sel='';save();render();
 const L=tableLoad(ev).tables[no-1];if(L&&L.used>L.cap)toast(`${no}-stol to‘lib ketdi: ${L.used}/${L.cap}`,{undo:()=>restore(sn)});else toast(no?`${g.name} → ${no}-stol`:`${g.name} stoldan olindi`,{undo:()=>restore(sn)})}

function render(){if(!el)return;const ev=evt();
 $('ty-bar').innerHTML=st.evs.length?`<select data-f="cur" aria-label="Tadbirni tanlash">${st.evs.map(e=>`<option value="${e.id}"${e.id==st.cur?' selected':''}>${esc(e.name||tname(e.type))}${e.date?' · '+esc(fdate(pd(e.date))):''}</option>`).join('')}</select><button type="button" class="ghost sm" data-a="eedit">Tahrirlash</button><button type="button" class="danger sm" data-a="edel">O‘chirish</button>`:'';
 if(!ev){$('ty-hero').innerHTML='';$('ty-tabs').innerHTML='';$('ty-body').innerHTML=`<div class="empty">Tadbir yo‘q. <button type="button" class="link" data-a="enew">Yangi tadbir</button> yoki <button type="button" class="link" data-a="sample">namunani yuklash</button>.</div>`;return}
 const cd=countdown(ev);
 $('ty-hero').innerHTML=`<div class="ty-hero"><div><span class="tag">${esc(tname(ev.type))}</span><h3>${esc(ev.name||tname(ev.type))}</h3><div class="muted small">${ev.date?fdate(pd(ev.date),true):'sana belgilanmagan'}${ev.time?' · soat '+esc(ev.time):''}${ev.place?' · '+esc(ev.place):''}</div></div>
  <div class="ty-cd" aria-live="polite"><b>${cd.k=='before'?cd.days:cd.k=='today'?'Bugun':cd.k=='after'?'✓':'—'}</b><span class="muted small">${cd.k=='before'?'kun qoldi':esc(cd.t)}</span></div></div>`;
 $('ty-tabs').innerHTML=TABS.map(([k,l])=>`<button type="button" role="tab" data-tab="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}" tabindex="${st.ui.tab==k?0:-1}">${l}</button>`).join('');
 $('ty-body').innerHTML=({umumiy:vMain,mehmon:vGuests,stol:vTables,pul:vBudget,vazifa:vTasks,osh:vOsh,taklif:vInv,hisobot:vReport}[st.ui.tab]||vMain)(ev)}

/* ---------- Umumiy ---------- */
function vMain(ev){const g=guestTotals(ev.guests),b=budTotals(ev.bud),T=T0();const L=tableLoad(ev);
 const tk=ev.tasks.filter(t=>!t.done).sort((a,b)=>b.off-a.off);const over=tk.filter(t=>taskState(ev,t,T)=='over');const soon=tk.filter(t=>taskState(ev,t,T)=='soon');
 const doneN=ev.tasks.filter(t=>t.done).length,pc=ev.tasks.length?Math.round(doneN/ev.tasks.length*100):0;
 return`<div class="ty-st"><div class="stat hi"><small>Kutilayotgan mehmon</small><b>${g.expected} kishi</b><small>aniq ${g.ha} · noaniq ${g.nan}</small></div>
  <div class="stat"><small>Taklif qilingan</small><b>${g.people} kishi</b><small>${g.parties} oila/guruh · taklifnoma ${g.inv} kishiga</small></div>
  <div class="stat"><small>Byudjet</small><b>${som(b.base)}</b><small>to‘langan ${som(b.paid)} · qoldi ${som(b.left)}</small></div>
  <div class="stat"><small>Vazifalar</small><b>${pc} %</b><small>${doneN}/${ev.tasks.length} bajarildi</small></div>
  <div class="stat"><small>Stollar</small><b>${L.tables.length} × ${ev.tables.seats}</b><small>${L.un.length?L.un.length+' guruh joylashmagan':'hamma joylashgan'}</small></div></div>
 ${over.length?`<p class="ty-warn bad"><b>Muddati o‘tgan vazifalar: ${over.length} ta.</b> ${over.slice(0,3).map(t=>esc(t.t)).join(' · ')}</p>`:''}
 ${L.over?`<p class="ty-warn bad">${L.over} ta stolda o‘rin yetmaydi.</p>`:''}
 ${g.expected>L.tables.length*(+ev.tables.seats||0)?`<p class="ty-warn">Kutilayotgan mehmonlar (${g.expected}) stollardagi o‘rinlardan (${L.tables.length*(+ev.tables.seats||0)}) ko‘p.</p>`:''}
 <div class="grid g2"><div class="box"><h3 style="margin-top:0">Yaqin vazifalar</h3>${over.concat(soon).slice(0,6).map(t=>`<div class="ty-tk"><label><input type="checkbox" data-ck="task" data-id="${t.id}"><span>${esc(t.t)}</span></label><span class="ty-b ${taskState(ev,t,T)=='over'?'bad':'warn'}">${ev.date?esc(fdate(pd(taskDue(ev,t)))):''}</span></div>`).join('')||'<p class="muted">Shoshilinch vazifa yo‘q.</p>'}
  <div class="row" style="margin-top:8px"><button type="button" class="ghost sm" data-tab="vazifa">Barcha vazifalar</button></div></div>
 <div class="box"><h3 style="margin-top:0">Tadbir haqida</h3><ul class="list">
  <li><span class="muted">Turi</span><span class="grow"></span><b>${esc(tname(ev.type))}</b></li>
  ${ev.who1?`<li><span class="muted">${ev.type=='maraka'?'Marhum':ev.type=='toy'||ev.type=='nikoh'||ev.type=='fotiha'?'Kuyov / kelin':'Kim uchun'}</span><span class="grow"></span><b>${esc(ev.who1)}${ev.who2?' va '+esc(ev.who2):''}</b></li>`:''}
  <li><span class="muted">Sana</span><span class="grow"></span><b>${ev.date?fdate(pd(ev.date),true):'—'}</b></li>
  ${ev.oshTime?`<li><span class="muted">Nahorgi osh</span><span class="grow"></span><b>soat ${esc(ev.oshTime)}</b></li>`:''}
  <li><span class="muted">Joy</span><span class="grow"></span><b>${esc(ev.place||'—')}</b></li>
  <li><span class="muted">Mezbonlar</span><span class="grow"></span><b>${esc(ev.hosts||'—')}</b></li></ul>
  ${ev.note?`<p class="small">${esc(ev.note)}</p>`:''}<div class="row" style="margin-top:8px"><button type="button" class="ghost sm" data-a="eedit">Tahrirlash</button><button type="button" class="ghost sm" data-tab="taklif">Taklifnoma matni</button></div></div></div>`}

/* ---------- Mehmonlar ---------- */
function filtered(ev){const u=st.ui,q=(u.q||'').trim().toLowerCase();let L=ev.guests.filter(g=>(!u.grp||g.grp==u.grp)&&(!u.rsvp||g.rsvp==u.rsvp||(u.rsvp=='noinv'&&!g.inv)||(u.rsvp=='notab'&&!g.table&&g.rsvp!='yoq'))&&(!u.side||g.side==u.side||(u.side=='-'&&!g.side)));
 if(q)L=L.filter(g=>(g.name+' '+g.phone+' '+g.note+' '+g.giftNote).toLowerCase().includes(q));
 const f={name:(a,b)=>a.name.localeCompare(b.name,'uz'),n:(a,b)=>pn(b)-pn(a),gift:(a,b)=>(+b.gift||0)-(+a.gift||0),table:(a,b)=>(a.table||999)-(b.table||999),grp:(a,b)=>a.grp.localeCompare(b.grp)||a.name.localeCompare(b.name,'uz')}[u.sort]||(()=>0);return L.slice().sort(f)}
function vGuests(ev){const g=guestTotals(ev.guests),u=st.ui,L=filtered(ev),n=+ev.tables.n||0;const side=BIG.slice(0,3).includes(ev.type);
 return`<div class="ty-st"><div class="stat"><small>Jami taklif</small><b>${g.people}</b><small>${g.parties} ta yozuv</small></div><div class="stat"><small>Keladi</small><b class="ok">${g.ha}</b></div><div class="stat"><small>Noaniq</small><b class="warn">${g.nan}</b></div><div class="stat"><small>Kelmaydi</small><b class="bad">${g.yoq}</b></div><div class="stat hi"><small>Kutilmoqda</small><b>${g.expected}</b></div></div>
 <div class="row between" style="margin-bottom:10px"><div class="row tight"><button type="button" class="sm" data-a="gadd">+ Mehmon</button><button type="button" class="ghost sm" data-a="gimport">Ro‘yxatdan qo‘shish</button></div><div class="row tight"><button type="button" class="ghost sm" data-a="ginvall">Hammasiga yuborildi</button><button type="button" class="ghost sm" data-a="gcopy">Ro‘yxatni nusxalash</button></div></div>
 <div class="ty-ctl"><input type="search" data-f="q" value="${esc(u.q)}" placeholder="Ism, telefon yoki izoh" aria-label="Mehmon qidirish">
  <select data-f="grp" aria-label="Guruh"><option value="">Barcha guruhlar</option>${GRPS.map(([k,t])=>`<option value="${k}"${u.grp==k?' selected':''}>${t} (${g.byGrp[k]||0})</option>`).join('')}</select>
  <select data-f="rsvp" aria-label="Javob"><option value="">Barcha javoblar</option>${RSVP.map(([k,t])=>`<option value="${k}"${u.rsvp==k?' selected':''}>${t}</option>`).join('')}<option value="noinv"${u.rsvp=='noinv'?' selected':''}>Taklifnoma yuborilmagan</option><option value="notab"${u.rsvp=='notab'?' selected':''}>Stolsiz</option></select>
  ${side?`<select data-f="side" aria-label="Tomon"><option value="">Ikkala tomon</option><option value="kuyov"${u.side=='kuyov'?' selected':''}>Kuyov tomoni</option><option value="kelin"${u.side=='kelin'?' selected':''}>Kelin tomoni</option><option value="-"${u.side=='-'?' selected':''}>Tomonsiz</option></select>`:''}
  <select data-f="sort" aria-label="Saralash">${[['name','Ism bo‘yicha'],['grp','Guruh bo‘yicha'],['n','Kishi soni'],['table','Stol raqami'],['gift','To‘yona']].map(([k,t])=>`<option value="${k}"${u.sort==k?' selected':''}>${t}</option>`).join('')}</select></div>
 <p class="muted small" style="margin:0 0 6px">Ko‘rsatilmoqda: ${L.length} ta yozuv, ${L.reduce((a,x)=>a+pn(x),0)} kishi</p>
 ${L.length?L.map(x=>`<div class="ty-g" data-id="${x.id}"><div class="ty-gn"><b>${esc(x.name)}</b> <span class="tag">${pn(x)} kishi</span><br><small>${esc(gname(x.grp))}${x.side?' · '+(x.side=='kuyov'?'kuyov tomoni':'kelin tomoni'):''}${x.phone?' · '+esc(x.phone):''}${x.gift?' · to‘yona: '+som(x.gift):''}${x.giftNote?' ('+esc(x.giftNote)+')':''}${x.note?' · '+esc(x.note):''}</small></div>
  <div class="ty-gr"><div class="ty-rs" role="group" aria-label="${esc(x.name)} — javob">${RSVP.map(([k,t])=>`<button type="button" data-a="rsvp" data-id="${x.id}" data-v="${k}" class="${x.rsvp==k?'on '+(k=='?'?'q':k):''}" aria-pressed="${x.rsvp==k}">${t}</button>`).join('')}</div></div>
  <div class="ty-ga"><label class="ck" style="min-height:36px"><input type="checkbox" data-ck="inv" data-id="${x.id}"${x.inv?' checked':''}>Taklifnoma berildi</label>
   <select data-f="gtable" data-id="${x.id}" aria-label="${esc(x.name)} — stol"${x.rsvp=='yoq'?' disabled':''}><option value="0">Stolsiz</option>${Array.from({length:n},(_,i)=>`<option value="${i+1}"${x.table==i+1?' selected':''}>${i+1}-stol</option>`).join('')}</select>
   <span class="grow"></span><button type="button" class="ghost sm" data-a="ggift" data-id="${x.id}">To‘yona</button><button type="button" class="ghost sm" data-a="gedit" data-id="${x.id}">Tahrirlash</button><button type="button" class="x" data-a="gdel" data-id="${x.id}" aria-label="${esc(x.name)} — o‘chirish">×</button></div></div>`).join(''):`<div class="empty">${ev.guests.length?'Filtr bo‘yicha mehmon topilmadi.':'Mehmonlar ro‘yxati bo‘sh.'}</div>`}`}

/* ---------- Stollar ---------- */
function vTables(ev){const L=tableLoad(ev),sel=st.ui.sel;const tot=L.tables.length*(+ev.tables.seats||0),used=L.tables.reduce((a,t)=>a+t.used,0);
 const chip=(g,inT)=>`<span class="ty-ch${sel==g.id?' sel':''}" draggable="true" data-gid="${g.id}"><button type="button" class="link" data-a="gsel" data-id="${g.id}" style="padding:0;min-height:26px;font-size:13px" aria-pressed="${sel==g.id}">${esc(g.name)} · ${pn(g)}</button>${inT?`<button type="button" class="x" data-a="unseat" data-id="${g.id}" aria-label="${esc(g.name)} — stoldan olish">×</button>`:''}</span>`;
 return`<div class="row" style="margin-bottom:10px"><label class="f" style="flex:0 1 130px">Stollar soni<input data-f="tn" inputmode="numeric" value="${esc(ev.tables.n)}"></label><label class="f" style="flex:0 1 130px">Har stolda o‘rin<input data-f="ts" inputmode="numeric" value="${esc(ev.tables.seats)}"></label>
  <span class="grow"></span><button type="button" class="sm" data-a="autoseat">Avtomatik joylash</button><button type="button" class="ghost sm" data-a="seatclear">Hammasini bo‘shatish</button><button type="button" class="ghost sm" data-a="tcopy">Ro‘yxatni nusxalash</button></div>
 <div class="ty-st"><div class="stat"><small>O‘rinlar</small><b>${used} / ${tot}</b></div><div class="stat"><small>Bo‘sh o‘rin</small><b>${L.free}</b></div><div class="stat${L.over?' hi':''}"><small>To‘lib ketgan stol</small><b>${L.over}</b></div><div class="stat"><small>Joylashmagan</small><b>${L.un.reduce((a,g)=>a+pn(g),0)} kishi</b></div></div>
 <div class="ty-un"><b>Joylashmagan mehmonlar</b> <span class="muted small">— ismni tanlab stolni bosing yoki sudrab olib boring</span><div style="margin-top:6px">${L.un.map(g=>chip(g,false)).join('')||'<span class="muted small">Hamma joylashgan.</span>'}</div></div>
 ${sel?`<p class="ty-warn">Tanlandi: <b>${esc((ev.guests.find(g=>g.id==sel)||{}).name||'')}</b>. Endi stolni bosing. <button type="button" class="link" data-a="gsel" data-id="">Bekor qilish</button></p>`:''}
 <div class="ty-tg">${L.tables.map(t=>`<div class="ty-tb${t.used>t.cap?' over':t.used==t.cap?' full':''}" data-drop="${t.no}" data-a="tpick" data-no="${t.no}" role="button" tabindex="0" aria-label="${t.no}-stol, ${t.used} dan ${t.cap} o‘rin band"><div class="row between"><b>${t.no}-stol</b><span class="muted small">${t.used}/${t.cap}</span></div>${t.name?`<span class="muted tiny">${esc(t.name)}</span>`:''}
  <div class="track"><i style="width:${Math.min(100,t.used/t.cap*100)}%"></i></div><div>${t.guests.map(g=>chip(g,true)).join('')}</div><div class="row tight" style="margin-top:auto"><button type="button" class="link" data-a="tname" data-no="${t.no}" style="font-size:13px">Nom berish</button></div></div>`).join('')}</div>`}

/* ---------- Byudjet ---------- */
function vBudget(ev){const B=budTotals(ev.bud);const by={};ev.bud.forEach(b=>{(by[b.cat]=by[b.cat]||[]).push(b)});
 return`<div class="ty-st"><div class="stat"><small>Reja</small><b>${som(B.plan)}</b></div><div class="stat"><small>Kelishilgan narx</small><b>${som(B.base)}</b></div><div class="stat"><small>To‘langan</small><b class="ok">${som(B.paid)}</b></div><div class="stat hi"><small>Qolgan to‘lov</small><b>${som(B.left)}</b></div></div>
 ${B.base?`<div class="track" role="progressbar" aria-valuenow="${Math.round(B.paid/B.base*100)}" aria-valuemin="0" aria-valuemax="100" aria-label="To‘langan qism" style="margin-bottom:14px"><i style="width:${Math.min(100,B.paid/B.base*100)}%;background:var(--ok)"></i></div>`:''}
 <div class="row between" style="margin-bottom:10px"><span class="muted small">Kelishilgan narx kiritilmasa, rejadagi summa olinadi. Avans va qisman to‘lovlar “to‘langan”ga qo‘shiladi.</span><div class="row tight"><button type="button" class="sm" data-a="badd">+ Xarajat</button>${ev.bud.length?'':'<button type="button" class="ghost sm" data-a="bdef">Andoza toifalar</button>'}</div></div>
 ${ev.bud.length?BCATS.filter(([k])=>by[k]).map(([k,t])=>by[k].map(b=>{const r=budRow(b);const pc=r.base?Math.min(100,r.paid/r.base*100):0;const dd=b.due?dayDiff(T0(),pd(b.due)):null;return`<div class="ty-bu"><div><b>${esc(t)}</b>${b.vendor?' · '+esc(b.vendor):''}<br><small>${b.phone?`<a href="tel:${esc(b.phone.replace(/[^\d+]/g,''))}">${esc(b.phone)}</a> · `:''}reja ${som(r.plan)}${r.cost?' · kelishilgan '+som(r.cost):''}${r.over?` · <span class="bad">rejadan ${som(r.over)} oshdi</span>`:''}${b.note?' · '+esc(b.note):''}</small></div>
  <div class="ty-am"><b>${r.left>0?som(r.left):'To‘langan'}</b><br><small>${r.left>0?'qoldi':''}${r.left<0?'ortiqcha '+som(-r.left):''}</small></div>
  <div class="track"><i style="width:${pc}%"></i></div>
  <div class="ty-ba"><span class="muted small">to‘langan ${som(r.paid)}</span>${b.due&&r.left>0?`<span class="ty-b ${dd<0?'bad':dd<=7?'warn':''}">to‘lov: ${esc(fdate(pd(b.due)))}</span>`:''}<span class="grow"></span><button type="button" class="ghost sm" data-a="bpay" data-id="${b.id}">To‘lov qo‘shish</button><button type="button" class="ghost sm" data-a="bedit" data-id="${b.id}">Tahrirlash</button><button type="button" class="x" data-a="bdel" data-id="${b.id}" aria-label="O‘chirish">×</button></div></div>`}).join('')).join(''):'<div class="empty">Xarajatlar yo‘q.</div>'}`}

/* ---------- Vazifalar ---------- */
function vTasks(ev){const T=T0(),f=st.ui.tflt;const offs=[...new Set(ev.tasks.map(t=>+t.off||0))].sort((a,b)=>b-a);const dn=ev.tasks.filter(t=>t.done).length;
 const ok=t=>f=='all'||(f=='open'&&!t.done)||(f=='over'&&taskState(ev,t,T)=='over');
 return`<div class="row between" style="margin-bottom:8px"><div class="chips" role="group" aria-label="Filtr">${[['all','Hammasi'],['open','Bajarilmagan'],['over','Muddati o‘tgan']].map(([k,t])=>`<button type="button" class="chip${f==k?' on':''}" data-a="tflt" data-v="${k}" aria-pressed="${f==k}">${t}</button>`).join('')}</div><div class="row tight"><button type="button" class="sm" data-a="tadd">+ Vazifa</button><button type="button" class="ghost sm" data-a="ttpl">Andoza qo‘shish</button></div></div>
 <div class="row"><b>${dn}/${ev.tasks.length}</b><span class="muted small">bajarildi</span></div><div class="track" style="margin:6px 0 10px"><i style="width:${ev.tasks.length?dn/ev.tasks.length*100:0}%"></i></div>
 ${offs.map(o=>{const L=ev.tasks.filter(t=>(+t.off||0)==o&&ok(t));if(!L.length)return'';const due=ev.date?fdate(addD(pd(ev.date),-o)):'';return`<div class="ty-tkh"><b>${esc(offLabel(o))}</b><span>${esc(due)}</span></div>${L.map(t=>{const s=taskState(ev,t,T);return`<div class="ty-tk${t.done?' done':''}"><label><input type="checkbox" data-ck="task" data-id="${t.id}"${t.done?' checked':''}><span>${esc(t.t)}</span></label>${s=='over'?'<span class="ty-b bad">kechikdi</span>':s=='soon'?'<span class="ty-b warn">yaqin</span>':''}<button type="button" class="ghost sm" data-a="tedit" data-id="${t.id}" aria-label="Tahrirlash">✎</button><button type="button" class="x" data-a="tdel" data-id="${t.id}" aria-label="O‘chirish">×</button></div>`}).join('')}`}).join('')||'<div class="empty">Vazifa yo‘q.</div>'}`}

/* ---------- Osh ---------- */
function vOsh(ev){const o=ev.osh,g=guestTotals(ev.guests);const R=oshCalc(o.n,o.norms,o.res);const q=Math.ceil((+o.n||0)/Math.max(1,+o.perQ||1));
 return`<p class="muted small" style="margin-top:0">Nahorgi osh yoki to‘y oshi uchun mahsulotlar. Me’yor — 1 kishiga; o‘zingizning oshpazingiz me’yoriga moslang. Narxlar taxminiy.</p>
 <div class="row ty-osh"><label class="f" style="flex:1 1 140px">Kishi soni<input data-f="on" inputmode="numeric" value="${esc(o.n)}"></label><label class="f" style="flex:1 1 140px">Zaxira, %<input data-f="ores" inputmode="decimal" value="${esc(o.res)}"></label><label class="f" style="flex:1 1 140px">Bir qozon necha kishiga<input data-f="operq" inputmode="numeric" value="${esc(o.perQ)}"></label></div>
 <div class="chips" style="margin:10px 0"><button type="button" class="chip" data-a="oset" data-v="${g.expected}">Kutilayotgan: ${g.expected}</button><button type="button" class="chip" data-a="oset" data-v="${g.people}">Barcha taklif: ${g.people}</button>${[100,200,300,500].map(v=>`<button type="button" class="chip" data-a="oset" data-v="${v}">${v}</button>`).join('')}</div>
 <div class="ty-st"><div class="stat hi"><small>Guruch</small><b>${fAmt(R.rows.find(r=>r.k=='guruch')?R.rows.find(r=>r.k=='guruch').amt:0,'kg')} kg</b></div><div class="stat"><small>Qozonlar</small><b>${q} ta</b></div><div class="stat"><small>Taxminiy narx</small><b>${som(R.cost)}</b><small>1 kishiga ${som(R.per)}</small></div></div>
 <div class="scroll ty-osh"><table><tr><th>Mahsulot</th><th class="n">1 kishiga</th><th class="n">Kerak</th><th class="n">Narx (1 kg / l / dona)</th><th class="n">Summa</th></tr>
 ${R.rows.map((r,i)=>{const n=o.norms[i];return`<tr><td>${esc(r.name)}</td><td class="n"><input data-f="norm" data-i="${i}" inputmode="decimal" value="${esc(num(n.v))}" aria-label="${esc(r.name)} — me’yor"> <span class="muted tiny">${esc(n.u=='g'?'g':n.u=='ml'?'ml':n.u)}</span></td><td class="n"><b>${fAmt(r.amt,r.unit)} ${esc(r.unit)}</b></td><td class="n"><input data-f="price" data-i="${i}" inputmode="decimal" value="${esc(num(n.p))}" aria-label="${esc(r.name)} — narx"></td><td class="n">${som(r.cost)}</td></tr>`}).join('')}
 <tr><td colspan="4"><b>Jami</b></td><td class="n"><b>${som(R.cost)}</b></td></tr></table></div>
 <div class="row" style="margin-top:12px"><button type="button" class="sm" data-a="ocopy">Xarid ro‘yxatini nusxalash</button><button type="button" class="ghost sm" data-a="oreset">Me’yorlarni asliga qaytarish</button></div>`}

/* ---------- Taklifnoma ---------- */
function vInv(ev){const u=st.ui;const gs=ev.guests.slice().sort((a,b)=>a.name.localeCompare(b.name,'uz'));const g=gs.find(x=>x.id==u.ig);const txt=invText(ev,{tone:u.tone,guest:g?g.name:'mehmon'});
 return`<div class="row" style="margin-bottom:10px"><div class="seg" role="group" aria-label="Uslub">${[['rasmiy','Rasmiy'],['samimiy','Samimiy'],['qisqa','Qisqa (SMS)']].map(([k,t])=>`<button type="button" data-a="tone" data-v="${k}" class="${u.tone==k?'on':''}" aria-pressed="${u.tone==k}">${t}</button>`).join('')}</div>
  <select data-f="ig" aria-label="Kimga" style="flex:1 1 200px;width:auto"><option value="">Umumiy (hurmatli mehmon)</option>${gs.map(x=>`<option value="${x.id}"${u.ig==x.id?' selected':''}>${esc(x.name)}</option>`).join('')}</select></div>
 <div class="ty-out" id="ty-inv">${esc(txt)}</div>
 <div class="row" style="margin-top:10px"><button type="button" class="sm" data-a="invcopy">Nusxalash</button>${g?'<button type="button" class="ghost sm" data-a="invsent">Nusxalash va “yuborildi” deb belgilash</button>':''}<button type="button" class="ghost sm" data-a="eedit">Ma’lumotlarni o‘zgartirish</button></div>
 <p class="muted small">Matnga tadbir turi, ismlar, sana, vaqt, joy, manzil va mezbonlar avtomatik qo‘yiladi${BIG.includes(ev.type)?', nahorgi osh vaqti ko‘rsatilsa u ham qo‘shiladi':''}.</p>`}

/* ---------- Hisobot ---------- */
function reportText(ev){const r=report(ev),g=r.g;const L=[(ev.name||tname(ev.type))+' — hisobot',ev.date?fdate(pd(ev.date)):''];
 L.push('','Mehmonlar: taklif '+g.people+' kishi, keladi '+g.ha+', noaniq '+g.nan+', kelmaydi '+g.yoq+'.');
 L.push('To‘yona: '+som(r.gifts)+' ('+r.giftN+' ta)');GRPS.forEach(([k,t])=>{if(g.giftGrp[k])L.push('  '+t+': '+som(g.giftGrp[k]))});
 L.push('','Xarajatlar (to‘langan): '+som(r.paid));BCATS.forEach(([k,t])=>{const s=ev.bud.filter(b=>b.cat==k).reduce((a,b)=>a+(+b.paid||0),0);if(s)L.push('  '+t+': '+som(s))});
 L.push('Kelishilgan jami: '+som(r.base)+', qolgan to‘lov: '+som(r.left));L.push('','Sof natija (to‘yona − to‘langan): '+(r.net<0?'−':'')+som(Math.abs(r.net)));return L.filter(x=>x!=null).join('\n')}
function vReport(ev){const r=report(ev),g=r.g;const mx=Math.max(1,...Object.values(g.giftGrp));const gifts=ev.guests.filter(x=>+x.gift>0).sort((a,b)=>b.gift-a.gift);
 const cats=BCATS.map(([k,t])=>[t,ev.bud.filter(b=>b.cat==k).reduce((a,b)=>a+budRow(b).base,0),ev.bud.filter(b=>b.cat==k).reduce((a,b)=>a+(+b.paid||0),0)]).filter(x=>x[1]||x[2]);const cm=Math.max(1,...cats.map(c=>c[1]));
 return`<div class="ty-st"><div class="stat"><small>To‘yona jami</small><b class="ok">${som(r.gifts)}</b><small>${r.giftN} ta mehmondan</small></div><div class="stat"><small>To‘langan xarajat</small><b class="bad">${som(r.paid)}</b><small>kelishilgan ${som(r.base)}</small></div>
  <div class="stat hi"><small>Sof natija</small><b>${r.net<0?'−':'+'}${som(Math.abs(r.net))}</b><small>to‘yona − to‘langan</small></div><div class="stat"><small>Hammasi to‘langach</small><b>${r.netAll<0?'−':'+'}${som(Math.abs(r.netAll))}</b></div></div>
 <div class="grid g2"><div><h3 style="margin-top:0">To‘yona guruhlar bo‘yicha</h3><div class="bars">${GRPS.filter(([k])=>g.giftGrp[k]).map(([k,t])=>`<div class="bar"><span>${esc(t)}</span><div><i style="width:${g.giftGrp[k]/mx*100}%;background:var(--ok)"></i></div><span>${som(g.giftGrp[k])}</span></div>`).join('')||'<p class="muted">To‘yona hali yozilmagan.</p>'}</div>
  ${g.giftSide.kuyov||g.giftSide.kelin?`<p class="small">Kuyov tomoni: <b>${som(g.giftSide.kuyov)}</b> · Kelin tomoni: <b>${som(g.giftSide.kelin)}</b></p>`:''}</div>
 <div><h3 style="margin-top:0">Xarajat toifalari</h3><div class="bars">${cats.map(([t,b,p])=>`<div class="bar"><span>${esc(t)}</span><div><i style="width:${b/cm*100}%"></i></div><span>${som(b)}</span></div>`).join('')||'<p class="muted">Xarajat yo‘q.</p>'}</div></div></div>
 <h3>To‘yona daftari</h3>${gifts.length?`<div class="scroll"><table><tr><th>Mehmon</th><th>Guruh</th><th>Izoh</th><th class="n">Summa</th></tr>${gifts.map(x=>`<tr><td>${esc(x.name)}</td><td>${esc(gname(x.grp))}</td><td>${esc(x.giftNote||'')}</td><td class="n">${som(x.gift)}</td></tr>`).join('')}<tr><td colspan="3"><b>Jami</b></td><td class="n"><b>${som(r.gifts)}</b></td></tr></table></div>`:'<div class="empty">To‘yona yozilmagan. Mehmonlar bo‘limida “To‘yona” tugmasini bosing.</div>'}
 <div class="row" style="margin-top:12px"><button type="button" class="sm" data-a="rcopy">Hisobotni nusxalash</button></div>`}

/* ---------- hodisalar ---------- */
function onClick(e){const b=e.target.closest('[data-a],[data-tab]');if(!b)return;
 if(b.dataset.tab&&!b.dataset.a){st.ui.tab=b.dataset.tab;save();render();return}
 const a=b.dataset.a,id=b.dataset.id,ev=evt();
 if(a=='enew'){editEvent(null);return}
 if(a=='sample'){const sn=snap();const x=sampleEvent();st.evs.push(x);st.cur=x.id;save();render();undoT('Namuna tadbir qo‘shildi',sn);return}
 if(!ev)return;const sn=snap();const G=()=>ev.guests.find(x=>x.id==id);
 switch(a){
 case 'eedit':editEvent(ev);break;
 case 'edel':confirmBox(`"${ev.name||tname(ev.type)}" va undagi barcha ma’lumot o‘chirilsinmi?`,'O‘chirish',true).then(ok=>{if(!ok)return;st.evs=st.evs.filter(x=>x.id!=ev.id);st.cur=st.evs[0]?st.evs[0].id:'';save();render();undoT('Tadbir o‘chirildi',sn)});break;
 case 'gadd':editGuest(ev,null);break;
 case 'gedit':editGuest(ev,G());break;
 case 'ggift':giftDlg(ev,G());break;
 case 'gdel':{const g=G();if(!g)break;ev.guests=ev.guests.filter(x=>x!==g);save();render();undoT(g.name+' o‘chirildi',sn);break}
 case 'rsvp':{const g=G();if(!g)break;g.rsvp=b.dataset.v;if(g.rsvp=='yoq')g.table=0;save();render();break}
 case 'gimport':importDlg(ev);break;
 case 'ginvall':ev.guests.forEach(g=>g.inv=true);save();render();undoT('Hammasiga taklifnoma berildi deb belgilandi',sn);break;
 case 'gcopy':copy((ev.name||'')+' — mehmonlar\n'+filtered(ev).map((g,i)=>(i+1)+'. '+g.name+' — '+pn(g)+' kishi, '+gname(g.grp)+', '+rname(g.rsvp).toLowerCase()+(g.table?', '+g.table+'-stol':'')+(g.phone?', '+g.phone:'')).join('\n'));break;
 case 'gsel':st.ui.sel=st.ui.sel==id?'':(id||'');render();break;
 case 'tpick':{if(e.target.closest('.ty-ch'))break;const no=+b.dataset.no;if(st.ui.sel)seat(st.ui.sel,no);else toast('Avval joylashmagan mehmonni tanlang');break}
 case 'unseat':seat(id,0);break;
 case 'tname':FI.promptBox((b.dataset.no)+'-stol nomi',(ev.tables.names||{})[b.dataset.no]||'','Masalan, Kuyov tomoni yoshlar').then(v=>{if(v==null)return;ev.tables.names[b.dataset.no]=v.trim();save();render()});break;
 case 'autoseat':{const r=autoSeat(ev);save();render();undoT(r.placed+' guruh joylashtirildi'+(r.left?', '+r.left+' tasiga joy yetmadi':''),sn);break}
 case 'seatclear':ev.guests.forEach(g=>g.table=0);save();render();undoT('Stollar bo‘shatildi',sn);break;
 case 'tcopy':{const L=tableLoad(ev);copy(L.tables.filter(t=>t.guests.length).map(t=>t.no+'-stol'+(t.name?' ('+t.name+')':'')+' — '+t.used+'/'+t.cap+'\n'+t.guests.map(g=>'  '+g.name+' ('+pn(g)+')').join('\n')).join('\n\n')+(L.un.length?'\n\nJoylashmagan: '+L.un.map(g=>g.name).join(', '):''));break}
 case 'badd':editBud(ev,null);break;
 case 'bedit':editBud(ev,ev.bud.find(x=>x.id==id));break;
 case 'bpay':payDlg(ev,ev.bud.find(x=>x.id==id));break;
 case 'bdel':ev.bud=ev.bud.filter(x=>x.id!=id);save();render();undoT('Xarajat o‘chirildi',sn);break;
 case 'bdef':BCATS.forEach(([k])=>ev.bud.push({id:uid(),cat:k,vendor:'',phone:'',plan:0,cost:0,paid:0,note:'',due:''}));save();render();undoT('Toifalar qo‘shildi',sn);break;
 case 'tflt':st.ui.tflt=b.dataset.v;save();render();break;
 case 'tadd':editTask(ev,null);break;
 case 'tedit':editTask(ev,ev.tasks.find(x=>x.id==id));break;
 case 'tdel':ev.tasks=ev.tasks.filter(x=>x.id!=id);save();render();undoT('Vazifa o‘chirildi',sn);break;
 case 'ttpl':{const have=new Set(ev.tasks.map(t=>t.t.toLowerCase()));const add=mkTasks(ev.type).filter(t=>!have.has(t.t.toLowerCase()));ev.tasks=ev.tasks.concat(add);save();render();undoT(add.length?add.length+' ta vazifa qo‘shildi':'Andozadagi barcha vazifalar bor',sn);break}
 case 'oset':ev.osh.n=+b.dataset.v||0;save();render();break;
 case 'oreset':ev.osh.norms=mkNorms();save();render();undoT('Me’yorlar asliga qaytdi',sn);break;
 case 'ocopy':{const R=oshCalc(ev.osh.n,ev.osh.norms,ev.osh.res);copy('Osh — '+ev.osh.n+' kishi (zaxira '+ev.osh.res+' %)\n'+R.rows.map(r=>'• '+r.name+': '+fAmt(r.amt,r.unit)+' '+r.unit).join('\n')+'\nTaxminiy narx: '+som(R.cost));break}
 case 'tone':st.ui.tone=b.dataset.v;save();render();break;
 case 'invcopy':{const g=ev.guests.find(x=>x.id==st.ui.ig);copy(invText(ev,{tone:st.ui.tone,guest:g?g.name:'mehmon'}));break}
 case 'invsent':{const g=ev.guests.find(x=>x.id==st.ui.ig);if(!g)break;copy(invText(ev,{tone:st.ui.tone,guest:g.name}));g.inv=true;save();render();break}
 case 'rcopy':copy(reportText(ev));break;
 }}
function onChange(e){const t=e.target,f=t.dataset&&t.dataset.f,ck=t.dataset&&t.dataset.ck,ev=evt();
 if(f=='cur'){st.cur=t.value;save();render();return}
 if(!ev)return;
 if(ck=='task'){const x=ev.tasks.find(i=>i.id==t.dataset.id);if(x){x.done=!!t.checked;save();render()}return}
 if(ck=='inv'){const x=ev.guests.find(i=>i.id==t.dataset.id);if(x){x.inv=!!t.checked;save();render()}return}
 if(['grp','rsvp','side','sort','ig'].includes(f)){st.ui[f]=t.value;save();render();return}
 if(f=='gtable'){seat(t.dataset.id,+t.value||0);return}
 if(f=='tn'){ev.tables.n=Math.min(300,Math.max(0,Math.round(pnum(t.value))||0));save();render();return}
 if(f=='ts'){ev.tables.seats=Math.min(100,Math.max(1,Math.round(pnum(t.value))||1));save();render();return}
 if(f=='on'){ev.osh.n=Math.max(0,Math.round(pnum(t.value))||0);save();render();return}
 if(f=='ores'){ev.osh.res=Math.min(100,nz(pnum(t.value)));save();render();return}
 if(f=='operq'){ev.osh.perQ=Math.max(1,Math.round(pnum(t.value))||1);save();render();return}
 if(f=='norm'||f=='price'){const n=ev.osh.norms[+t.dataset.i];if(n){n[f=='norm'?'v':'p']=nz(pnum(t.value));save();render()}}}
function onInput(e){const t=e.target;if(t.dataset&&t.dataset.f=='q'){st.ui.q=t.value;save();clearTimeout(onInput._t);onInput._t=setTimeout(()=>{render();const f=el.querySelector('[data-f="q"]');if(f&&f.focus){f.focus();try{f.setSelectionRange(f.value.length,f.value.length)}catch(_){}}},250)}}

/* ---------- dialoglar ---------- */
async function editEvent(ev){const isNew=!ev;const v=ev||{type:'toy',name:'',date:ds(addD(T0(),60)),time:'18:00',place:'',addr:'',hosts:'',who1:'',who2:'',age:'',oshTime:'',oshPlace:'',note:''};
 const r=await form(isNew?'Yangi tadbir':'Tadbirni tahrirlash',[{k:'type',l:'Turi',t:'select',o:TYPES},{k:'name',l:'Nomi',ph:'Masalan, Aziz va Madina to‘yi'},{k:'date',l:'Sana',t:'date'},{k:'time',l:'Vaqt',t:'time'},
  {k:'who1',l:'Kim uchun (kuyov / farzand / yubilyar / marhum)',w:1},{k:'who2',l:'Kelin ismi (to‘y uchun)'},{k:'age',l:'Yoshi (yubiley, tug‘ilgan kun)',t:'num'},{k:'place',l:'Joy (to‘yxona, restoran)',w:1},{k:'addr',l:'Manzil',w:1},{k:'hosts',l:'Mezbonlar (imzo)',ph:'Masalan, Karimovlar oilasi',w:1},
  {k:'oshTime',l:'Nahorgi osh vaqti',t:'time'},{k:'oshPlace',l:'Nahorgi osh joyi'},{k:'note',l:'Izoh',t:'area',w:1}],Object.assign({},v,{age:v.age||''}));
 if(!r||r=='__del')return;if(!r.date){toast('Sanani belgilang');return}
 const sn=snap();const o={type:r.type,name:r.name||tname(r.type),date:r.date,time:r.time,place:r.place,addr:r.addr,hosts:r.hosts,who1:r.who1,who2:r.who2,age:isNaN(r.age)?'':Math.round(r.age)||'',oshTime:r.oshTime,oshPlace:r.oshPlace,note:r.note};
 if(isNew){const x=newEvent(o);st.evs.push(x);st.cur=x.id;st.ui.tab='umumiy'}else Object.assign(ev,o);save();render();undoT(isNew?'Tadbir yaratildi':'Saqlandi',sn)}
async function editGuest(ev,g){const isNew=!g;const v=g||{name:'',grp:'qarindosh',side:'',n:2,inv:false,rsvp:'?',phone:'',note:'',gift:'',giftNote:''};
 const r=await form(isNew?'Yangi mehmon':'Mehmonni tahrirlash',[{k:'name',l:'Ism yoki oila',ph:'Masalan, Rustam aka oilasi',w:1},{k:'n',l:'Necha kishi',t:'num'},{k:'grp',l:'Guruh',t:'select',o:GRPS},{k:'side',l:'Tomon',t:'select',o:SIDES},{k:'rsvp',l:'Javob',t:'select',o:RSVP},{k:'phone',l:'Telefon',t:'tel'},{k:'gift',l:'To‘yona (so‘m)',t:'num'},{k:'giftNote',l:'To‘yona izohi',ph:'Naqd, karta, sovg‘a…'},{k:'note',l:'Izoh',w:1},{k:'inv',l:'Taklifnoma berildi',t:'check',w:1}],Object.assign({},v,{gift:v.gift?num(v.gift):''}),{del:!isNew});
 if(!r)return;const sn=snap();if(r=='__del'){ev.guests=ev.guests.filter(x=>x!==g);save();render();undoT('Mehmon o‘chirildi',sn);return}
 if(!r.name){toast('Ismni yozing');return}const o={name:r.name,n:Math.max(1,Math.round(r.n)||1),grp:r.grp,side:r.side,rsvp:r.rsvp,phone:r.phone,gift:nz(r.gift),giftNote:r.giftNote,note:r.note,inv:r.inv};if(o.rsvp=='yoq')o.table=0;
 if(isNew)ev.guests.push(Object.assign({id:uid(),table:0},o));else Object.assign(g,o);save();render();undoT('Saqlandi',sn)}
async function giftDlg(ev,g){if(!g)return;const r=await form('To‘yona — '+g.name,[{k:'gift',l:'Summa (so‘m)',t:'num'},{k:'giftNote',l:'Izoh',ph:'Naqd, karta, sovg‘a…'}],{gift:g.gift?num(g.gift):'',giftNote:g.giftNote});if(!r||r=='__del')return;
 const sn=snap();g.gift=nz(r.gift);g.giftNote=r.giftNote;save();render();undoT('To‘yona yozildi: '+som(g.gift),sn)}
async function importDlg(ev){const r=await form('Ro‘yxatdan qo‘shish',[{k:'txt',l:'Har qatorda bitta mehmon: “Ism, kishi soni”',t:'area',ph:'Rustam aka, 4\nDilfuza xola, 2\nJasur',w:1,h:160},{k:'grp',l:'Guruh',t:'select',o:GRPS},{k:'side',l:'Tomon',t:'select',o:SIDES}],{grp:'qarindosh'},{noEnter:true,ok:'Qo‘shish'});
 if(!r||r=='__del')return;const sn=snap();let n=0;String(r.txt||'').split(/\n/).forEach(line=>{const m=line.trim();if(!m)return;const p=m.split(/[,;\t]/);const name=p[0].trim();if(!name)return;const k=Math.max(1,Math.round(pnum(p[1]||'1'))||1);ev.guests.push({id:uid(),name,grp:r.grp,side:r.side,n:k,inv:false,rsvp:'?',table:0,gift:0,giftNote:'',phone:(p[2]||'').trim(),note:''});n++});
 save();render();undoT(n+' ta mehmon qo‘shildi',sn)}
async function editBud(ev,b){const isNew=!b;const v=b||{cat:'toyxona',vendor:'',phone:'',plan:'',cost:'',paid:'',note:'',due:''};
 const r=await form(isNew?'Yangi xarajat':'Xarajatni tahrirlash',[{k:'cat',l:'Toifa',t:'select',o:BCATS},{k:'vendor',l:'Ijrochi / sotuvchi'},{k:'phone',l:'Telefon',t:'tel'},{k:'plan',l:'Reja (so‘m)',t:'num'},{k:'cost',l:'Kelishilgan narx',t:'num'},{k:'paid',l:'To‘langan (avans bilan)',t:'num'},{k:'due',l:'Keyingi to‘lov sanasi',t:'date'},{k:'note',l:'Izoh',w:1}],
  Object.assign({},v,{plan:v.plan?num(v.plan):'',cost:v.cost?num(v.cost):'',paid:v.paid?num(v.paid):''}),{del:!isNew});
 if(!r)return;const sn=snap();if(r=='__del'){ev.bud=ev.bud.filter(x=>x!==b);save();render();undoT('O‘chirildi',sn);return}
 const o={cat:r.cat,vendor:r.vendor,phone:r.phone,plan:nz(r.plan),cost:nz(r.cost),paid:nz(r.paid),due:r.due,note:r.note};if(isNew)ev.bud.push(Object.assign({id:uid()},o));else Object.assign(b,o);save();render();undoT('Saqlandi',sn)}
async function payDlg(ev,b){if(!b)return;const r0=budRow(b);const r=await form('To‘lov — '+bname(b.cat),[{k:'a',l:'Summa (so‘m)',t:'num'}],{a:r0.left>0?num(r0.left):''},{ok:'Qo‘shish'});if(!r||r=='__del')return;
 if(!(r.a>0)){toast('Summani kiriting');return}const sn=snap();b.paid=(+b.paid||0)+r.a;save();render();undoT(som(r.a)+' to‘lov yozildi',sn)}
async function editTask(ev,t){const isNew=!t;const v=t||{t:'',off:7};const offs=Object.keys(OFFL).map(Number).sort((a,b)=>b-a);if(!offs.includes(+v.off))offs.push(+v.off);
 const r=await form(isNew?'Yangi vazifa':'Vazifani tahrirlash',[{k:'t',l:'Vazifa',w:1},{k:'off',l:'Qachon',t:'select',o:offs.map(o=>[o,offLabel(o)])}],v,{del:!isNew});
 if(!r)return;const sn=snap();if(r=='__del'){ev.tasks=ev.tasks.filter(x=>x!==t);save();render();undoT('O‘chirildi',sn);return}
 if(!r.t){toast('Vazifani yozing');return}if(isNew)ev.tasks.push({id:uid(),t:r.t,off:+r.off||0,done:false});else Object.assign(t,{t:r.t,off:+r.off||0});save();render()}

FI.app(K,{
 init,
 onShow(){if(!el)return;st=load();render()},
 summary(){const s=load();const T=T0();const up=s.evs.map(e=>({e,c:countdown(e,T)})).filter(x=>x.c.k=='before'||x.c.k=='today').sort((a,b)=>a.c.days-b.c.days)[0];
  if(up){const g=guestTotals(up.e.guests);return{value:up.c.k=='today'?'Bugun':up.c.days+' kun',label:(up.e.name||tname(up.e.type))+' · '+g.expected+' mehmon kutilmoqda'}}
  return{value:s.evs.length+' ta',label:s.evs.length?'tadbir · yaqinlari yo‘q':'tadbir rejasini tuzing'}},
 _t:{countdown,guestTotals,tableLoad,autoSeat,budRow,budTotals,taskDue,taskState,oshCalc,fAmt,report,invText,reportText,seed,fix,newEvent,NORMS}
});
})();
