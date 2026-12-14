/* ====== Ish qidirish daftari ====== */
(function(){'use strict';
const {S,$,esc,ds,pd,addD,addM,dayDiff,num,som,pnum,uid,fdate,fshort,OYLAR,HKs,PAL,cap,toast,modal,confirmBox,copy}=FI;
const K='ishqidiruv';
const STG=[['saved','Saqlangan','#6b7280'],['sent','Yuborildi','#1d6fb8'],['interview','Suhbat','#8e44ad'],['test','Test topshiriq','#b7791f'],['offer','Taklif','#0f8a8a'],['accepted','Qabul qilindi','#1f8a4c'],['rejected','Rad etildi','#c62828']];
const PIPE=['saved','sent','interview','test','offer','accepted'];
const stg=k=>STG.find(s=>s[0]==k)||STG[0];
const SRC=['Ish e’lonlari sayti','Kompaniya sayti','Telegram kanal','Professional tarmoq (LinkedIn)','Tanish-bilish','Rekruter','Ish yarmarkasi','Boshqa'];
const MODES=[['ofis','Ofisda'],['masofaviy','Masofaviy'],['aralash','Aralash']];
const modeN=k=>(MODES.find(m=>m[0]==k)||MODES[0])[1];
const CHK=['Kompaniya haqida o‘qib chiqdim (mahsulot, mijozlar, yangiliklar)','Vakansiya talablarini qayta o‘qib, tajribamni ularga moslab chiqdim','“O‘zingiz haqingizda” 1–2 daqiqalik javobni mashq qildim','3–5 ta yutuq misolini STAR usulida tayyorladim','Kompaniyaga beradigan 3 ta savolimni yozdim','Maosh kutilmasini aniqladim (bozordagi narxlar)','Rezyume nusxasi va portfolio tayyor','Hujjatlar: pasport, diplom, sertifikatlar','Manzil va yo‘lni tekshirdim / onlayn bo‘lsa — havola, kamera, mikrofon','Kiyim tayyor, 10–15 daqiqa oldin yetib boraman','Suhbatdan keyin minnatdorchilik xati yuborishni rejaladim'];
/* savollar banki: toifa, savol, maslahat */
const QB=[
 ['Umumiy','O‘zingiz haqingizda gapirib bering.','1–2 daqiqa: hozirgi ishingiz, asosiy tajriba va nega aynan shu vakansiya.'],
 ['Umumiy','Nega aynan bizning kompaniyani tanladingiz?','Kompaniya mahsuloti, qadriyatlari yoki yangiliklaridan aniq misol keltiring.'],
 ['Umumiy','Bu lavozim haqida nimalarni bilasiz?','Vakansiyadagi 2–3 asosiy vazifani o‘z so‘zlaringiz bilan ayting.'],
 ['Umumiy','Kuchli tomonlaringiz qanday?','Har bir kuchli tomonga bitta qisqa misol.'],
 ['Umumiy','Zaif tomoningiz nima?','Haqiqiy, lekin ishga xalaqit bermaydigan kamchilik va uning ustida qanday ishlayotganingiz.'],
 ['Umumiy','5 yildan keyin o‘zingizni qayerda ko‘rasiz?','Kompaniya ichida o‘sishni ko‘zlayotganingizni ko‘rsating.'],
 ['Tajriba','Oxirgi ish joyingizda qanday vazifalarni bajargansiz?','Raqamlar bilan: nechta mijoz, qancha loyiha, qanday natija.'],
 ['Tajriba','Eng katta yutug‘ingiz nima?','Vaziyat — vazifa — harakat — natija (STAR).'],
 ['Tajriba','Nega oldingi ishingizdan ketyapsiz?','Oldingi ish beruvchi haqida salbiy gapirmang — o‘sish istagini ayting.'],
 ['Tajriba','Qaysi dasturlar va vositalar bilan ishlay olasiz?','Vakansiyada so‘ralganlarini birinchi ayting.'],
 ['Tajriba','Ish tarixingizdagi tanaffusni qanday izohlaysiz?','Qisqa va halol: o‘qish, oila, kurslar — va hozir tayyorligingiz.'],
 ['Xulq-atvor (STAR)','Qiyin vaziyatni qanday hal qilganingizga misol keltiring.','Vaziyat, vazifa, harakat, natija — har biri 1–2 gap.'],
 ['Xulq-atvor (STAR)','Hamkasbingiz bilan kelishmovchilik bo‘lganmi? Qanday hal qildingiz?','Muloqot va murosani ko‘rsating, aybdor qidirmang.'],
 ['Xulq-atvor (STAR)','Muddat juda qisqa bo‘lgan vazifani qanday uddalagansiz?','Rejalashtirish va ustuvorlikni ko‘rsating.'],
 ['Xulq-atvor (STAR)','Xato qilgan vaziyatingiz va undan nima o‘rgandingiz?','Xatoni tan oling, tuzatganingiz va xulosangizni ayting.'],
 ['Xulq-atvor (STAR)','Jamoani yoki loyihani boshqarganmisiz?','Jamoa hajmi, muddat va natijani ayting.'],
 ['Xulq-atvor (STAR)','Bosim ostida qanday ishlaysiz?','Aniq vaziyat va sizni xotirjam ushlab turgan usul.'],
 ['Motivatsiya','Sizni ishda nima ilhomlantiradi?','Natija, o‘rganish, odamlarga foyda — samimiy bo‘ling.'],
 ['Motivatsiya','Nima uchun sizni ishga olishimiz kerak?','Talablar + sizning tajribangiz + qo‘shimcha qiymat.'],
 ['Motivatsiya','Ideal ish joyi siz uchun qanday?','Kompaniya madaniyatiga mos javob bering.'],
 ['Motivatsiya','Yangi narsani qanday o‘rganasiz?','So‘nggi o‘rgangan ko‘nikmangiz misolida.'],
 ['Maosh va shartlar','Qancha maosh kutyapsiz?','Oraliq ayting va bozordagi narxlarga asoslaning.'],
 ['Maosh va shartlar','Qachondan ishga chiqa olasiz?','Hozirgi ishdan ketish muddatini hisobga oling.'],
 ['Maosh va shartlar','Qo‘shimcha ish soatlari va safarlarga qanday qaraysiz?','Moslashuvchanlik va chegaralaringizni ayting.'],
 ['Maosh va shartlar','Boshqa takliflaringiz bormi?','Halol, lekin tafsilotsiz.'],
 ['Siz beradigan savollar','Bu lavozimda birinchi 3 oyda mendan nima kutiladi?',''],
 ['Siz beradigan savollar','Jamoa qanday tuzilgan, kimga hisobot beraman?',''],
 ['Siz beradigan savollar','Ishdagi muvaffaqiyat qanday baholanadi?',''],
 ['Siz beradigan savollar','Keyingi bosqich qanday va qachon javob kutsam bo‘ladi?',''],
 ['Siz beradigan savollar','O‘qish va rivojlanish imkoniyatlari bormi?','']].map(([c,q,h],i)=>({id:'q'+i,c,q,h}));

/* ---------- sof funksiyalar ---------- */
const T0=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};
const isD=s=>/^\d{4}-\d\d-\d\d$/.test(s||'');
const rank=k=>PIPE.indexOf(k);
/* eng yuqori erishilgan bosqich (rad etilganlar uchun — rad etilgan paytdagi bosqich) */
const maxRank=j=>j.st=='rejected'?Math.max(0,rank(j.rejFrom||'sent')):Math.max(0,rank(j.st));
/* bosqichni o‘zgartirish: sana yoziladi, orqaga qaytilsa keyingi bosqich sanalari tozalanadi */
function move(j,to,d){const x=JSON.parse(JSON.stringify(j));x.dates=x.dates||{};d=d||ds(T0());if(!STG.some(s=>s[0]==to)||to==x.st)return x;
 if(to=='rejected'){x.rejFrom=x.st=='rejected'?x.rejFrom:x.st;x.dates.rejected=d;x.st='rejected';return x}
 const r=rank(to);PIPE.forEach((k,i)=>{if(i>r)delete x.dates[k]});delete x.dates.rejected;x.rejFrom='';
 if(r>1&&!x.dates.sent)x.dates.sent=d;
 x.dates[to]=x.dates[to]||d;x.st=to;return x}
function nextSt(j){if(j.st=='rejected'||j.st=='accepted')return null;const r=rank(j.st);return PIPE[r+1]||null}
function prevSt(j){if(j.st=='rejected')return j.rejFrom||'sent';const r=rank(j.st);return r>0?PIPE[r-1]:null}
const active=j=>j.st!='rejected'&&j.st!='accepted';
/* voronka */
function funnel(jobs){const n=jobs.length;const c=k=>jobs.filter(j=>maxRank(j)>=rank(k)).length;const sent=c('sent'),iv=c('interview'),of=c('offer'),acc=jobs.filter(j=>j.st=='accepted').length;const test=jobs.filter(j=>(j.dates&&j.dates.test)||j.st=='test'||(j.st=='rejected'&&j.rejFrom=='test')).length;
 const pc=(a,b)=>b?a/b*100:0;return{n,sent,iv,test,of,acc,rej:jobs.filter(j=>j.st=='rejected').length,act:jobs.filter(active).length,
 steps:[{k:'sent',l:'Ariza yuborilgan',v:sent,p:pc(sent,n)},{k:'interview',l:'Suhbatga chaqirilgan',v:iv,p:pc(iv,sent)},{k:'offer',l:'Taklif olingan',v:of,p:pc(of,iv)},{k:'accepted',l:'Qabul qilingan',v:acc,p:pc(acc,of)}],
 resp:pc(jobs.filter(j=>maxRank(j)>=1&&(maxRank(j)>=2||j.st=='rejected')).length,sent),total:pc(of,sent)}}
/* yuborilgandan birinchi javobgacha o‘rtacha kun */
function avgResponse(jobs){let s=0,n=0;jobs.forEach(j=>{const d=j.dates||{};if(!isD(d.sent))return;const r=[d.interview,d.test,d.offer,d.rejected].filter(isD).sort()[0];if(!r)return;const x=dayDiff(pd(d.sent),pd(r));if(x>=0){s+=x;n++}});return n?s/n:null}
function bySource(jobs){const o={};jobs.forEach(j=>{const k=j.src||'Boshqa';const e=o[k]=o[k]||{k,n:0,sent:0,iv:0,of:0};e.n++;const r=maxRank(j);if(r>=1)e.sent++;if(r>=2)e.iv++;if(r>=4)e.of++});return Object.values(o).sort((a,b)=>b.n-a.n)}
/* hafta (dushanbadan) */
const weekStart=d=>addD(d,-((d.getDay()+6)%7));
function weekly(jobs,T,n){const w0=weekStart(T);const out=[];for(let i=n-1;i>=0;i--){const a=addD(w0,-7*i),b=addD(a,6);const A=ds(a),B=ds(b);out.push({from:a,to:b,v:jobs.filter(j=>j.dates&&isD(j.dates.sent)&&j.dates.sent>=A&&j.dates.sent<=B).length})}return out}
/* eslatmalar: kechikkan, bugun, yaqin */
function reminders(jobs,T,ahead){const out=[];jobs.forEach(j=>{if(!active(j)||!isD(j.rem))return;const l=dayDiff(T,pd(j.rem));if(l<=(ahead==null?3:ahead))out.push({j,left:l})});return out.sort((a,b)=>a.left-b.left)}
/* javob yo‘q: yuborilganiga N kundan oshgan */
const silent=(jobs,T,n)=>jobs.filter(j=>j.st=='sent'&&isD((j.dates||{}).sent)&&dayDiff(pd(j.dates.sent),T)>=(n||7));
function lastDate(j){const d=j.dates||{};return Object.values(d).filter(isD).sort().pop()||j.created||''}
function fmtSal(j){const a=+j.smin||0,b=+j.smax||0;if(!a&&!b)return'';const f=x=>j.cur=='USD'?num(x)+' $':x>=1e6?num(Math.round(x/1e5)/10)+' mln':num(x);const u=j.cur=='USD'?'':' so‘m';if(a&&b)return a==b?f(a)+u:f(a)+'–'+f(b)+u;return a?f(a)+u+' dan':f(b)+u+' gacha'}
/* qo‘shimcha xat */
function letter(o){o=o||{};const nm=o.name||'[Ismingiz]',co=o.co||'[Kompaniya]',pos=o.pos||'[Lavozim]';const yrs=+o.years>0?num(+o.years):'';const ph=[o.phone,o.email].filter(Boolean).join(', ');
 const L=[];if(o.tone=='qisqa'){L.push('Assalomu alaykum!','',pos+' vakansiyasi bo‘yicha murojaat qilyapman.'+(yrs?' Sohada '+yrs+' yillik tajribam bor.':'')+(o.skills?' Ko‘nikmalarim: '+o.skills+'.':'')+' Rezyumemni ilova qildim, suhbatga tayyorman.','',nm+(ph?', '+ph:''));return L.join('\n')}
 if(o.tone=='samimiy'){L.push('Assalomu alaykum'+(o.contact?', '+o.contact:'')+'!','','Mening ismim '+nm+'. “'+co+'”dagi '+pos+' vakansiyasini ko‘rib, juda qiziqib qoldim.'+(yrs?' '+yrs+' yildan beri shu sohada ishlayman.':''));
  if(o.skills)L.push('','Ishda eng ko‘p tayanadigan ko‘nikmalarim: '+o.skills+'.');if(o.ach)L.push('Bir misol: '+o.ach+'.');if(o.why)L.push('','Sizning jamoangizga qo‘shilmoqchiligimning sababi — '+o.why+'.');
  L.push('','Qisqa suhbatda tajribam haqida batafsil gaplashsak, xursand bo‘lardim. Rezyumemni ilova qildim.','','Hurmat bilan,',nm);if(ph)L.push(ph);return L.join('\n')}
 L.push('Hurmatli '+(o.contact||'“'+co+'” kompaniyasi rahbariyati')+'!','','Men, '+nm+', “'+co+'” kompaniyasidagi '+pos+' lavozimiga o‘z nomzodimni taklif qilaman.'+(yrs?' Ushbu sohada '+yrs+' yillik ish tajribasiga egaman.':''));
 if(o.skills)L.push('','Asosiy ko‘nikmalarim: '+o.skills+'.');if(o.ach)L.push('Oldingi ish joyimdagi natijalarimdan biri: '+o.ach+'.');if(o.why)L.push('','Kompaniyangizni tanlashimga sabab: '+o.why+'.');
 L.push('','Bilim va tajribam jamoangizga foyda keltirishiga ishonaman. Suhbatga taklif qilsangiz, mamnuniyat bilan qatnashaman. Rezyumem ilova qilingan.','','Hurmat bilan,',nm);if(ph)L.push(ph);return L.join('\n')}
function followText(j,T){const d=(j.dates||{}).sent;return'Assalomu alaykum'+(j.contact?', '+j.contact:'')+'! '+(isD(d)?fdate(pd(d))+' kuni':'Yaqinda')+' “'+(j.co||'kompaniya')+'”dagi '+(j.pos||'')+' lavozimiga ariza yuborgan edim. Nomzodim ko‘rib chiqilganmi, keyingi bosqich haqida bilsam bo‘ladimi? Oldindan rahmat!'}
function thanksText(j){return'Assalomu alaykum'+(j.contact?', '+j.contact:'')+'! Bugungi suhbat uchun rahmat. '+(j.pos||'Lavozim')+' va “'+(j.co||'kompaniya')+'” jamoasi haqida ko‘proq bilib, bu ishga qiziqishim yanada ortdi. Qo‘shimcha ma’lumot kerak bo‘lsa, bajonidil yuboraman. Hurmat bilan.'}

/* ---------- ma’lumot ---------- */
function base(){return{v:1,jobs:[],ans:{},goal:5,letter:{name:'',phone:'',email:'',years:'',skills:'',ach:'',why:'',tone:'rasmiy',jid:''},ui:{tab:'kanban',q:'',src:'',st:'',mode:'',sort:'upd',jid:'',open:{saved:true,sent:true,interview:true,test:true,offer:true},prep:'',qc:'',practice:'',show:false}}}
function seed(){const s=base(),T=T0();const d=n=>ds(addD(T,n));
 const A=o=>{const j=Object.assign({id:uid(),src:SRC[0],smin:0,smax:0,cur:'UZS',loc:'Toshkent',mode:'ofis',link:'',contact:'',st:'saved',dates:{},rejFrom:'',next:'',rem:'',note:'',rate:3,prep:{},created:d(-30)},o);j.created=j.dates.saved||Object.values(j.dates).sort()[0]||j.created;s.jobs.push(j);return j};
 A({co:'Raqamli bank',pos:'Ma’lumotlar tahlilchisi',src:SRC[0],smin:9e6,smax:13e6,st:'sent',dates:{saved:d(-6),sent:d(-3)},next:'Javobni kutish, 7 kundan keyin qo‘ng‘iroq',rem:d(4),rate:4,link:'raqamlibank.uz/karyera'});
 A({co:'Kod Studio',pos:'Frontend dasturchi',src:SRC[3],smin:1000,smax:1500,cur:'USD',mode:'aralash',st:'interview',dates:{saved:d(-20),sent:d(-17),interview:d(2)},contact:'Dilnoza (HR)',next:'Texnik suhbat — portfolio bilan',rem:d(2),rate:5,prep:{0:true,1:true,4:true}});
 A({co:'Savdo tarmog‘i',pos:'Loyiha menejeri',src:SRC[2],smin:12e6,smax:15e6,st:'test',dates:{saved:d(-25),sent:d(-22),interview:d(-10),test:d(-4)},next:'Test topshiriqni yuborish',rem:d(1),rate:4,note:'Topshiriq: yangi filial ochish rejasini tuzish'});
 A({co:'Reklama agentligi',pos:'Marketing mutaxassisi',src:SRC[0],smin:8e6,smax:10e6,st:'rejected',rejFrom:'interview',dates:{saved:d(-40),sent:d(-38),interview:d(-30),rejected:d(-26)},rate:3,note:'Ingliz tili darajasi yuqoriroq kerak ekan'});
 A({co:'Qurilish kompaniyasi',pos:'Buxgalter',src:SRC[1],smin:7e6,smax:9e6,st:'saved',dates:{saved:d(-1)},next:'Rezyumeni moslab yuborish',rem:d(0),rate:3});
 A({co:'Kafe tarmog‘i',pos:'SMM menejer',src:SRC[2],smin:6e6,smax:8e6,st:'sent',dates:{saved:d(-14),sent:d(-12)},contact:'Sardor aka',next:'Qo‘ng‘iroq qilib, holatni so‘rash',rem:d(-1),rate:3});
 A({co:'Logistika startapi',pos:'Python dasturchi',src:SRC[4],smin:15e6,smax:18e6,mode:'masofaviy',st:'offer',dates:{saved:d(-35),sent:d(-33),interview:d(-21),test:d(-15),offer:d(-1)},contact:'Jamshid (texnik rahbar)',next:'Taklifga 3 kun ichida javob berish',rem:d(2),rate:5,note:'Taklif: 16 mln so‘m, sinov muddati 2 oy'});
 A({co:'Ta’lim markazi',pos:'Ofis menejeri',src:SRC[0],st:'rejected',rejFrom:'sent',dates:{saved:d(-28),sent:d(-27),rejected:d(-20)},rate:2});
 A({co:'Onlayn nashr',pos:'Kontent muallifi',src:SRC[2],smin:5e6,smax:7e6,mode:'masofaviy',st:'saved',dates:{saved:d(-2)},rate:4,next:'Ish namunalarini tanlash'});
 A({co:'Aloqa kompaniyasi',pos:'Mijozlar bilan ishlash operatori',src:SRC[6],smin:5e6,smax:6e6,st:'sent',dates:{saved:d(-9),sent:d(-8)},rate:2});
 A({co:'Farmatsevtika kompaniyasi',pos:'Tibbiy vakil',src:SRC[5],smin:9e6,smax:12e6,st:'sent',dates:{saved:d(-5),sent:d(-5)},rate:3});
 s.letter=Object.assign(s.letter,{name:'Aziza Karimova',phone:'+998 90 000 00 00',years:'3',skills:'ma’lumotlar tahlili, Excel, SQL, hisobotlar tayyorlash',ach:'oylik hisobot tayyorlash vaqtini 2 kundan 3 soatgacha qisqartirdim',why:'raqamli xizmatlaringiz rivoji va jamoangizdagi o‘rganish imkoniyatlari',jid:s.jobs[0].id});
 return s}
function fix(s){const b=base();if(!s||typeof s!='object')return b;if(!Array.isArray(s.jobs))s.jobs=[];
 s.jobs=s.jobs.filter(j=>j&&typeof j=='object').map(j=>{j.id=j.id||uid();j.co=String(j.co||'');j.pos=String(j.pos||'');if(!STG.some(x=>x[0]==j.st))j.st='saved';if(!j.dates||typeof j.dates!='object')j.dates={};if(!j.prep||typeof j.prep!='object')j.prep={};j.rate=Math.max(0,Math.min(5,+j.rate||0));j.smin=+j.smin||0;j.smax=+j.smax||0;if(j.cur!='USD')j.cur='UZS';return j});
 if(!s.ans||typeof s.ans!='object')s.ans={};s.goal=Math.max(1,+s.goal||5);s.letter=Object.assign(b.letter,s.letter||{});s.ui=Object.assign(b.ui,s.ui||{});if(!s.ui.open||typeof s.ui.open!='object')s.ui.open=b.ui.open;return s}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=seed();S.set(K,n);return n}

/* ---------- ilova ---------- */
let st,el,keyOn=false,dragId='';
const save=()=>S.set(K,st);
const snap=()=>JSON.stringify(st);
const restore=s=>{st=fix(JSON.parse(s));save();render()};
const undoT=(m,sn)=>toast(m,{undo:()=>restore(sn)});
const job=id=>st.jobs.find(j=>j.id==id);
const TABS=[['kanban','Doska'],['royxat','Ro‘yxat'],['tayyor','Suhbatga tayyorlanish'],['xat','Qo‘shimcha xat'],['stat','Statistika']];

const CSS=`<style>
#ishqidiruv .iq-tabs{margin-bottom:14px;overflow-x:auto;max-width:100%;flex-wrap:nowrap}#ishqidiruv .iq-tabs button{flex:none}
#ishqidiruv .iq-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px;margin-bottom:14px}
#ishqidiruv .iq-st .stat b{font-size:clamp(17px,2vw,22px)}
#ishqidiruv .iq-ctl{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}#ishqidiruv .iq-ctl input{flex:2 1 180px;width:auto}#ishqidiruv .iq-ctl select{flex:1 1 130px;width:auto}
#ishqidiruv .iq-rem{border-radius:12px;padding:8px 12px;margin-bottom:12px;background:color-mix(in srgb,var(--warn) 13%,var(--soft));font-size:14px}
#ishqidiruv .iq-rem div{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;padding:4px 0}
#ishqidiruv .iq-board{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(220px,1fr);gap:10px;overflow-x:auto;padding-bottom:6px;align-items:start}
#ishqidiruv .iq-col{background:var(--soft);border-radius:14px;padding:8px;min-width:0;border:2px solid transparent}
#ishqidiruv .iq-col.over{border-color:var(--acc);border-style:dashed}
#ishqidiruv .iq-ch{display:flex;align-items:center;gap:8px;width:100%;background:transparent;color:var(--ink);padding:4px 6px;min-height:36px;font-weight:600;justify-content:flex-start;border-radius:8px}
#ishqidiruv .iq-ch:hover{background:var(--soft2)}#ishqidiruv .iq-ch i{width:10px;height:10px;border-radius:50%;background:var(--c);flex:none}
#ishqidiruv .iq-ch .chev{margin-left:auto;display:none;transition:transform .2s}#ishqidiruv .iq-col.open .iq-ch .chev{transform:rotate(90deg)}
html.nomotion #ishqidiruv .iq-ch .chev{transition:none}
#ishqidiruv .iq-cb{display:flex;flex-direction:column;gap:8px;min-height:40px;padding-top:6px}
#ishqidiruv .iq-card{background:var(--card);border-radius:12px;padding:10px;border-left:4px solid var(--c);box-shadow:0 1px 2px #0001;display:flex;flex-direction:column;gap:4px;font-size:14px}
#ishqidiruv .iq-card[draggable=true]{cursor:grab}#ishqidiruv .iq-card.drag{opacity:.4}
#ishqidiruv .iq-card .t{font-weight:700;background:none;color:var(--ink);padding:0;min-height:0;text-align:left;white-space:normal;font-size:14.5px}
#ishqidiruv .iq-card .t:hover{color:var(--acc2);background:none}
#ishqidiruv .iq-card small{color:var(--mut);font-size:12.5px}
#ishqidiruv .iq-mv{display:flex;gap:4px;flex-wrap:wrap;margin-top:4px}#ishqidiruv .iq-mv button{min-height:32px;padding:3px 9px;font-size:13px}
#ishqidiruv .iq-b{display:inline-block;border-radius:20px;padding:1px 9px;font-size:12px;font-weight:600;background:var(--soft);color:var(--mut);white-space:nowrap}
#ishqidiruv .iq-b.bad{background:color-mix(in srgb,var(--bad) 14%,transparent);color:var(--bad)}#ishqidiruv .iq-b.warn{background:color-mix(in srgb,var(--warn) 18%,transparent);color:var(--warn)}#ishqidiruv .iq-b.ok{background:color-mix(in srgb,var(--ok) 15%,transparent);color:var(--ok)}
#ishqidiruv .iq-sb{display:inline-flex;align-items:center;gap:6px;font-weight:600;font-size:13px;color:var(--c)}#ishqidiruv .iq-sb i{width:8px;height:8px;border-radius:50%;background:var(--c)}
#ishqidiruv .iq-stars{color:var(--warn);letter-spacing:1px;font-size:13px}
#ishqidiruv table td,#ishqidiruv table th{white-space:nowrap}#ishqidiruv table td.w{white-space:normal;min-width:160px}
#ishqidiruv tr[data-a]{cursor:pointer}#ishqidiruv tr[data-a]:hover td{background:var(--soft)}
#ishqidiruv .iq-tl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:8px;margin:8px 0 14px}
#ishqidiruv .iq-tl label{background:var(--soft);border-radius:10px;padding:8px 10px;font-size:13px;color:var(--mut);display:flex;flex-direction:column;gap:4px;border-top:3px solid var(--c)}
#ishqidiruv .iq-tl label.cur{background:color-mix(in srgb,var(--c) 14%,var(--soft))}#ishqidiruv .iq-tl input{padding:6px 8px;min-height:36px}
#ishqidiruv .iq-chk label{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--line);cursor:pointer;min-height:44px}
#ishqidiruv .iq-chk input{margin-top:3px;flex:none}#ishqidiruv .iq-chk label.done span{color:var(--mut);text-decoration:line-through}
#ishqidiruv .iq-prog{height:10px;border-radius:5px;background:var(--soft2);overflow:hidden;margin:6px 0 10px}#ishqidiruv .iq-prog i{display:block;height:100%;background:var(--ok);border-radius:5px}
#ishqidiruv .iq-q{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:8px}
#ishqidiruv .iq-q summary{cursor:pointer;font-weight:600;display:flex;gap:8px;align-items:flex-start}
#ishqidiruv .iq-q summary .ok{flex:none}
#ishqidiruv .iq-q textarea{margin-top:8px;min-height:80px;width:100%}
#ishqidiruv .iq-pr{background:var(--soft);border-radius:14px;padding:16px;margin-bottom:14px}#ishqidiruv .iq-pr .qq{font-size:clamp(18px,2.4vw,22px);font-weight:700;margin:6px 0 10px}
#ishqidiruv .iq-out{white-space:pre-wrap;background:var(--soft);border-radius:12px;padding:14px;font-size:14.5px;overflow-wrap:anywhere;line-height:1.55}
#ishqidiruv .iq-fm{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:10px;margin-bottom:12px}#ishqidiruv .iq-fm .w{grid-column:1/-1}
#ishqidiruv .iq-fn{display:flex;flex-direction:column;gap:6px;margin-bottom:14px}
#ishqidiruv .iq-fn div{display:grid;grid-template-columns:minmax(0,170px) minmax(0,1fr) auto;gap:10px;align-items:center;font-size:14px}
#ishqidiruv .iq-fn span.b{display:block;height:26px;border-radius:8px;background:var(--c);min-width:2px}
#ishqidiruv .iq-hb{display:flex;align-items:flex-end;gap:6px;height:140px;position:relative;padding-top:8px}
#ishqidiruv .iq-hb>div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;min-width:0}
#ishqidiruv .iq-hb i{display:block;width:100%;max-width:36px;border-radius:6px 6px 2px 2px;background:var(--acc);min-height:2px}#ishqidiruv .iq-hb i.ok{background:var(--ok)}
#ishqidiruv .iq-hb span{font-size:11px;color:var(--mut);margin-top:4px;white-space:nowrap}
#ishqidiruv .bar{grid-template-columns:minmax(0,170px) minmax(0,1fr) auto}#ishqidiruv .bar>span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.iq-mf{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px}.iq-mf .iq-w{grid-column:1/-1}
@media(max-width:640px){#ishqidiruv .iq-board{grid-auto-flow:row;grid-auto-columns:auto;overflow:visible}#ishqidiruv .iq-ch .chev{display:block}#ishqidiruv .iq-col:not(.open) .iq-cb{display:none}#ishqidiruv .iq-card[draggable=true]{cursor:default}
 #ishqidiruv .iq-fn div,#ishqidiruv .bar{grid-template-columns:minmax(0,110px) minmax(0,1fr) auto}}
</style>`;
const sBadge=k=>`<span class="iq-sb" style="--c:${stg(k)[2]}"><i></i>${esc(stg(k)[1])}</span>`;
const stars=n=>n?`<span class="iq-stars" aria-label="Baho: ${n} / 5">${'★'.repeat(n)}${'☆'.repeat(5-n)}</span>`:'';
const remB=(j,T)=>{if(!active(j)||!isD(j.rem))return'';const l=dayDiff(T,pd(j.rem));return`<span class="iq-b ${l<0?'bad':l<=1?'warn':''}">${l<0?(-l)+' kun kechikdi':l==0?'bugun':l==1?'ertaga':fshort(pd(j.rem))}</span>`};

function fld(f,v){const id='iq-f-'+f.k;const val=v==null?'':v;let inp;
 if(f.t=='select')inp=`<select id="${id}" name="${f.k}">${f.o.map(([a,b])=>`<option value="${esc(a)}"${String(a)==String(val)?' selected':''}>${esc(b)}</option>`).join('')}</select>`;
 else if(f.t=='area')inp=`<textarea id="${id}" name="${f.k}" placeholder="${esc(f.ph||'')}" style="min-height:64px">${esc(val)}</textarea>`;
 else inp=`<input id="${id}" name="${f.k}" type="${f.t=='num'?'text':f.t||'text'}"${f.t=='num'?' inputmode="decimal"':''}${f.list?` list="${f.list}"`:''} value="${esc(val)}" placeholder="${esc(f.ph||'')}" autocomplete="off">`;
 return`<label class="f${f.w?' iq-w':''}" for="${id}">${esc(f.l)}${inp}</label>`}
function form(title,fields,v,opt){v=v||{};opt=opt||{};const body=`<div class="iq-mf">${fields.map(f=>f.html!=null?f.html:fld(f,v[f.k])).join('')}</div>`;
 const bt=(opt.del?[{label:'O‘chirish',value:'__del',cls:'danger'}]:[]).concat([{label:'Bekor qilish',value:null,cls:'ghost'},{label:opt.ok||'Saqlash',value:m=>{const o={};fields.forEach(f=>{if(!f.k)return;const x=m.querySelector('[name="'+f.k+'"]');if(!x)return;o[f.k]=String(x.value||'').trim()});return o}}]);
 return modal(title,body,bt,{enter:true})}

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Ish qidirish daftari</h2><p class="sub">Arizalar, suhbatlar va takliflar bir joyda: qaysi bosqichda, keyingi qadam nima, qachon eslatish kerak.</p></div><div class="row tight"><button type="button" data-a="add" title="Yangi vakansiya (N)">+ Vakansiya</button></div></div>
 <div class="seg iq-tabs" id="iq-tabs" role="tablist" aria-label="Bo‘limlar"></div><div id="iq-body" role="tabpanel"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);
 el.addEventListener('keydown',e=>{const b=e.target;if(b&&b.dataset&&b.dataset.a=='open'&&(e.key=='Enter'||e.key==' ')&&b.tagName!='BUTTON'){e.preventDefault();b.click();return}
  if(!b||!b.closest||!b.closest('[role=tablist]'))return;if(e.key!='ArrowRight'&&e.key!='ArrowLeft')return;e.preventDefault();const i=TABS.findIndex(t=>t[0]==st.ui.tab);const n=TABS[(i+(e.key=='ArrowRight'?1:-1)+TABS.length)%TABS.length][0];setTab(n);const f=el.querySelector('[data-tab="'+n+'"]');if(f&&f.focus)f.focus()});
 /* sudrab o‘tkazish (kompyuterda) */
 el.addEventListener('dragstart',e=>{const c=e.target.closest&&e.target.closest('[data-drag]');if(!c)return;dragId=c.dataset.drag;c.classList.add('drag');try{e.dataTransfer.setData('text/plain',dragId);e.dataTransfer.effectAllowed='move'}catch(_){}});
 el.addEventListener('dragend',e=>{const c=e.target.closest&&e.target.closest('[data-drag]');if(c)c.classList.remove('drag');dragId='';el.querySelectorAll('.iq-col.over').forEach(x=>x.classList.remove('over'))});
 el.addEventListener('dragover',e=>{const col=e.target.closest&&e.target.closest('[data-col]');if(!col||!dragId)return;e.preventDefault();el.querySelectorAll('.iq-col.over').forEach(x=>{if(x!==col)x.classList.remove('over')});col.classList.add('over')});
 el.addEventListener('drop',e=>{const col=e.target.closest&&e.target.closest('[data-col]');if(!col)return;e.preventDefault();let id=dragId;try{id=e.dataTransfer.getData('text/plain')||id}catch(_){}dragId='';const j=job(id);if(j&&j.st!=col.dataset.col)setStage(j,col.dataset.col);else render()});
 render()}
function setTab(t){st.ui.tab=t;st.ui.jid='';save();render()}
function render(){if(!el)return;const T=T0();const nr=reminders(st.jobs,T,0).length;
 $('iq-tabs').innerHTML=TABS.map(([k,l])=>`<button type="button" role="tab" data-tab="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}" tabindex="${st.ui.tab==k?0:-1}">${l}${k=='kanban'&&nr?` <span class="iq-b warn">${nr}</span>`:''}</button>`).join('');
 const j=st.ui.jid&&job(st.ui.jid);
 $('iq-body').innerHTML=j?vJob(j):({kanban:vBoard,royxat:vList,tayyor:vPrep,xat:vLetter,stat:vStats}[st.ui.tab]||vBoard)()}
function remBox(T){const R=reminders(st.jobs,T,1);const sil=silent(st.jobs,T,10).filter(j=>!isD(j.rem));if(!R.length&&!sil.length)return'';
 return`<div class="iq-rem" role="status"><b>Eslatmalar</b>${R.map(x=>`<div>${remB(x.j,T)}<span><b>${esc(x.j.co)}</b> — ${esc(x.j.next||stg(x.j.st)[1])}</span><button type="button" class="link small" data-a="open" data-id="${x.j.id}">ochish</button><button type="button" class="link small" data-a="remdone" data-id="${x.j.id}">bajarildi</button></div>`).join('')}${sil.map(j=>`<div><span class="iq-b">javob yo‘q</span><span><b>${esc(j.co)}</b>: ariza yuborilganiga ${dayDiff(pd(j.dates.sent),T)} kun bo‘ldi</span><button type="button" class="link small" data-a="follow" data-id="${j.id}">eslatma xati</button></div>`).join('')}</div>`}
function filt(){const u=st.ui,q=(u.q||'').trim().toLowerCase();return st.jobs.filter(j=>(!u.src||j.src==u.src)&&(!u.mode||j.mode==u.mode)&&(!q||(j.co+' '+j.pos+' '+(j.loc||'')+' '+(j.contact||'')+' '+(j.note||'')+' '+(j.next||'')).toLowerCase().includes(q)))}
const ctl=(withSt)=>{const u=st.ui;return`<div class="iq-ctl"><input type="search" data-f="q" value="${esc(u.q)}" placeholder="Kompaniya, lavozim, izoh…" aria-label="Qidirish"><select data-f="src" aria-label="Manba"><option value="">Barcha manbalar</option>${SRC.map(s=>`<option${u.src==s?' selected':''}>${esc(s)}</option>`).join('')}</select><select data-f="mode" aria-label="Ish formati"><option value="">Har qanday format</option>${MODES.map(m=>`<option value="${m[0]}"${u.mode==m[0]?' selected':''}>${m[1]}</option>`).join('')}</select>${withSt?`<select data-f="st" aria-label="Bosqich"><option value="">Barcha bosqichlar</option><option value="act"${u.st=='act'?' selected':''}>Faqat faollari</option>${STG.map(s=>`<option value="${s[0]}"${u.st==s[0]?' selected':''}>${esc(s[1])}</option>`).join('')}</select><select data-f="sort" aria-label="Saralash">${[['upd','Oxirgi o‘zgarish'],['rem','Eslatma sanasi'],['co','Kompaniya'],['sal','Maosh'],['rate','Baho'],['stage','Bosqich']].map(([k,l])=>`<option value="${k}"${u.sort==k?' selected':''}>${l}</option>`).join('')}</select>`:''}</div>`};

/* ---------- Doska ---------- */
function card(j,T){const nx=nextSt(j),pv=prevSt(j);const sal=fmtSal(j);
 return`<div class="iq-card" style="--c:${stg(j.st)[2]}" draggable="true" data-drag="${j.id}"><button type="button" class="t" data-a="open" data-id="${j.id}">${esc(j.pos||'Lavozim')}</button><span>${esc(j.co||'—')}</span>
 <small>${[sal,modeN(j.mode),j.loc].filter(Boolean).map(esc).join(' · ')}</small>${j.next?`<small>→ ${esc(j.next)}</small>`:''}
 <div class="row tight">${remB(j,T)}${stars(j.rate)}${j.st=='rejected'&&j.rejFrom?`<span class="iq-b">${esc(stg(j.rejFrom)[1].toLowerCase())} bosqichida</span>`:''}</div>
 <div class="iq-mv">${pv?`<button type="button" class="ghost" data-a="mv" data-id="${j.id}" data-v="${pv}" aria-label="Oldingi bosqichga: ${esc(stg(pv)[1])}" title="${esc(stg(pv)[1])}">←</button>`:''}${nx?`<button type="button" class="ghost" data-a="mv" data-id="${j.id}" data-v="${nx}" aria-label="Keyingi bosqichga: ${esc(stg(nx)[1])}" title="${esc(stg(nx)[1])}">${esc(stg(nx)[1])} →</button>`:''}${active(j)?`<button type="button" class="ghost" data-a="mv" data-id="${j.id}" data-v="rejected" aria-label="Rad etildi deb belgilash" title="Rad etildi">Rad</button>`:''}</div></div>`}
function vBoard(){const T=T0();const L=filt();const by={};L.forEach(j=>(by[j.st]=by[j.st]||[]).push(j));const op=st.ui.open||{};
 Object.values(by).forEach(a=>a.sort((x,y)=>(isD(x.rem)?x.rem:'9')<(isD(y.rem)?y.rem:'9')?-1:1));const F=funnel(st.jobs);const wk=weekly(st.jobs,T,1)[0].v;
 return`<div class="iq-st"><div class="stat hi"><small>Faol arizalar</small><b>${F.act}</b><small>jami ${F.n}</small></div><div class="stat"><small>Suhbatlar</small><b>${F.iv}</b><small>javob darajasi ${num(F.resp,0)} %</small></div><div class="stat"><small>Takliflar</small><b>${F.of}</b></div><div class="stat"><small>Bu hafta yuborildi</small><b>${wk} / ${st.goal}</b><small>${wk>=st.goal?'maqsad bajarildi':'maqsadgacha '+(st.goal-wk)+' ta'}</small></div></div>
 ${remBox(T)}${ctl(false)}
 <p class="muted small" style="margin:0 0 8px">Kartani tugmalar bilan yoki (kompyuterda) sichqoncha bilan sudrab boshqa ustunga o‘tkazing.</p>
 <div class="iq-board">${STG.map(([k,l,c])=>{const xs=by[k]||[];const open=op[k]!=null?op[k]:k!='rejected';return`<section class="iq-col${open?' open':''}" data-col="${k}" aria-label="${esc(l)}: ${xs.length} ta"><button type="button" class="iq-ch" style="--c:${c}" data-a="col" data-v="${k}" aria-expanded="${open}"><i></i>${esc(l)} <span class="muted small">${xs.length}</span><svg class="chev" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6"/></svg></button><div class="iq-cb">${xs.map(j=>card(j,T)).join('')||'<span class="muted tiny" style="padding:6px">bo‘sh</span>'}</div></section>`}).join('')}</div>`}

/* ---------- Ro‘yxat ---------- */
function vList(){const u=st.ui,T=T0();let L=filt();if(u.st=='act')L=L.filter(active);else if(u.st)L=L.filter(j=>j.st==u.st);
 const salv=j=>{const v=Math.max(+j.smin||0,+j.smax||0);return j.cur=='USD'?v*12700:v};
 const cmp={upd:(a,b)=>lastDate(b).localeCompare(lastDate(a)),rem:(a,b)=>((isD(a.rem)&&active(a))?a.rem:'9').localeCompare((isD(b.rem)&&active(b))?b.rem:'9'),co:(a,b)=>a.co.localeCompare(b.co,'uz'),sal:(a,b)=>salv(b)-salv(a),rate:(a,b)=>b.rate-a.rate,stage:(a,b)=>(STG.findIndex(s=>s[0]==a.st))-(STG.findIndex(s=>s[0]==b.st))}[u.sort]||(()=>0);L=L.slice().sort(cmp);
 return`${ctl(true)}<p class="muted small" style="margin:0 0 8px">${L.length} ta vakansiya${u.q||u.src||u.mode||u.st?` · <button type="button" class="link" data-a="clr">filtrlarni tozalash</button>`:''}</p>
 ${L.length?`<div class="scroll"><table><tr><th>Lavozim / kompaniya</th><th>Bosqich</th><th>Manba</th><th class="n">Maosh</th><th>Oxirgi sana</th><th>Keyingi qadam</th><th>Baho</th></tr>${L.map(j=>`<tr data-a="open" data-id="${j.id}" tabindex="0"><td class="w"><b>${esc(j.pos)}</b><br><span class="muted tiny">${esc(j.co)} · ${esc(modeN(j.mode))}</span></td><td>${sBadge(j.st)}</td><td>${esc(j.src||'—')}</td><td class="n">${esc(fmtSal(j)||'—')}</td><td>${lastDate(j)?fshort(pd(lastDate(j))):'—'}</td><td class="w">${esc(j.next||'—')} ${remB(j,T)}</td><td>${stars(j.rate)||'—'}</td></tr>`).join('')}</table></div>`:`<div class="empty">${st.jobs.length?'Topilmadi.':'Hali vakansiya qo‘shilmagan.'} <button type="button" class="link" data-a="add">Vakansiya qo‘shish</button></div>`}`}

/* ---------- Bitta vakansiya ---------- */
function vJob(j){const T=T0();const nx=nextSt(j),pv=prevSt(j);const d=j.dates||{};const n=Object.keys(j.prep||{}).filter(k=>j.prep[k]).length;
 const tl=PIPE.concat(j.st=='rejected'?['rejected']:[]);
 return`<div class="row" style="margin-bottom:12px"><button type="button" class="ghost sm" data-a="back">← Orqaga</button><span class="grow"></span><button type="button" class="ghost sm" data-a="edit" data-id="${j.id}">Tahrirlash</button><button type="button" class="danger sm" data-a="del" data-id="${j.id}">O‘chirish</button></div>
 <h3 style="margin:0">${esc(j.pos||'Lavozim')}</h3><p class="muted" style="margin:2px 0 10px">${esc(j.co)} · ${esc(modeN(j.mode))}${j.loc?' · '+esc(j.loc):''} · ${esc(j.src||'')}</p>
 <div class="row tight" style="margin-bottom:10px">${sBadge(j.st)}${stars(j.rate)}${fmtSal(j)?`<span class="iq-b">${esc(fmtSal(j))}</span>`:''}${j.link?`<span class="iq-b">${esc(j.link)}</span>`:''}${j.contact?`<span class="iq-b">${esc(j.contact)}</span>`:''}</div>
 <div class="row tight">${pv?`<button type="button" class="ghost sm" data-a="mv" data-id="${j.id}" data-v="${pv}">← ${esc(stg(pv)[1])}</button>`:''}${nx?`<button type="button" class="sm" data-a="mv" data-id="${j.id}" data-v="${nx}">${esc(stg(nx)[1])} →</button>`:''}${j.st=='offer'?`<button type="button" class="sm" data-a="mv" data-id="${j.id}" data-v="accepted">Qabul qildim</button>`:''}${active(j)?`<button type="button" class="ghost sm" data-a="mv" data-id="${j.id}" data-v="rejected">Rad etildi</button>`:''}</div>
 <h3>Bosqichlar sanasi</h3><div class="iq-tl">${tl.map(k=>`<label class="${j.st==k?'cur':''}" style="--c:${stg(k)[2]}">${esc(stg(k)[1])}<input type="date" data-f="sdate" data-id="${j.id}" data-k="${k}" value="${esc(d[k]||'')}" aria-label="${esc(stg(k)[1])} sanasi"></label>`).join('')}</div>
 <div class="iq-fm"><label class="f">Keyingi qadam<input type="text" data-f="jf" data-id="${j.id}" data-k="next" value="${esc(j.next||'')}" placeholder="masalan, HR ga qo‘ng‘iroq qilish"></label><label class="f">Eslatma sanasi<input type="date" data-f="jf" data-id="${j.id}" data-k="rem" value="${esc(j.rem||'')}"></label>
 <label class="f w">Izohlar<textarea data-f="jf" data-id="${j.id}" data-k="note" placeholder="Suhbatda nimalar so‘ralgan, taassurotlar, shartlar…">${esc(j.note||'')}</textarea></label></div>
 <div class="row tight">${j.st=='sent'?`<button type="button" class="ghost sm" data-a="follow" data-id="${j.id}">Javob so‘rash xati</button>`:''}${maxRank(j)>=2?`<button type="button" class="ghost sm" data-a="thanks" data-id="${j.id}">Minnatdorchilik xati</button>`:''}<button type="button" class="ghost sm" data-a="toletter" data-id="${j.id}">Qo‘shimcha xat yozish</button><button type="button" class="ghost sm" data-a="toprep" data-id="${j.id}">Suhbatga tayyorlanish (${n}/${CHK.length})</button></div>`}

/* ---------- Tayyorgarlik ---------- */
function vPrep(){const T=T0();const cand=st.jobs.filter(j=>active(j)).sort((a,b)=>{const p=x=>x.st=='interview'||x.st=='test'?0:1;return p(a)-p(b)||((a.dates||{}).interview||'9').localeCompare((b.dates||{}).interview||'9')});
 const j=job(st.ui.prep)||cand[0];const done=j?CHK.filter((c,i)=>j.prep[i]).length:0;const cats=[...new Set(QB.map(q=>q.c))];const qc=st.ui.qc;const QL=QB.filter(q=>!qc||q.c==qc);const ans=QB.filter(q=>(st.ans[q.id]||'').trim()).length;
 const pq=st.ui.practice&&QB.find(q=>q.id==st.ui.practice);
 return`<div class="grid g2"><div><h3 style="margin-top:0">Tekshiruv ro‘yxati</h3>${st.jobs.length?`<label class="f">Qaysi suhbat uchun<select data-f="prep">${(cand.length?cand:st.jobs).map(x=>`<option value="${x.id}"${j&&j.id==x.id?' selected':''}>${esc(x.co)} — ${esc(x.pos)}${(x.dates||{}).interview?' ('+fshort(pd(x.dates.interview))+')':''}</option>`).join('')}</select></label>`:''}
 ${j?`<div class="iq-prog" role="progressbar" aria-valuemin="0" aria-valuemax="${CHK.length}" aria-valuenow="${done}" aria-label="Tayyorgarlik"><i style="width:${(done/CHK.length*100).toFixed(1)}%"></i></div><p class="muted small" style="margin:0">${done} / ${CHK.length} bajarildi${(j.dates||{}).interview?' · suhbat: '+fdate(pd(j.dates.interview))+(dayDiff(T,pd(j.dates.interview))>=0?' ('+(dayDiff(T,pd(j.dates.interview))==0?'bugun':dayDiff(T,pd(j.dates.interview))+' kundan keyin')+')':''):''}</p>
 <div class="iq-chk">${CHK.map((c,i)=>`<label class="${j.prep[i]?'done':''}"><input type="checkbox" data-f="chk" data-id="${j.id}" data-i="${i}"${j.prep[i]?' checked':''}><span>${esc(c)}</span></label>`).join('')}</div>${done?`<button type="button" class="ghost sm" style="margin-top:8px" data-a="chkclr" data-id="${j.id}">Belgilarni tozalash</button>`:''}`:'<div class="empty">Vakansiya qo‘shing — har bir suhbat uchun alohida ro‘yxat yuritiladi.</div>'}</div>
 <div><h3 style="margin-top:0">Mashq qilish</h3><div class="iq-pr">${pq?`<span class="muted small">${esc(pq.c)}</span><div class="qq">${esc(pq.q)}</div>${st.ui.show?`<div class="iq-out" style="background:var(--card)">${esc((st.ans[pq.id]||'').trim()||'Javob yozilmagan. Pastdagi savollar bankida javobingizni yozing.')}</div>${pq.h?`<p class="muted small">Maslahat: ${esc(pq.h)}</p>`:''}`:'<p class="muted small">Ovoz chiqarib javob bering, keyin yozganingiz bilan solishtiring.</p>'}<div class="row tight">${st.ui.show?'':'<button type="button" class="ghost sm" data-a="pshow">Javobimni ko‘rsatish</button>'}<button type="button" class="sm" data-a="prand">Keyingi savol</button></div>`:`<p style="margin:0 0 10px">Tasodifiy savol oling va ovoz chiqarib javob bering.</p><button type="button" data-a="prand">Savol berish</button>`}</div></div></div>
 <div class="row between"><h3 style="margin:0">Savollar banki</h3><span class="muted small">${ans} / ${QB.length} ta javob yozilgan</span></div>
 <div class="chips" style="margin:10px 0" role="group" aria-label="Toifa"><button type="button" class="chip${!qc?' on':''}" data-a="qc" data-v="" aria-pressed="${!qc}">Hammasi</button>${cats.map(c=>`<button type="button" class="chip${qc==c?' on':''}" data-a="qc" data-v="${esc(c)}" aria-pressed="${qc==c}">${esc(c)}</button>`).join('')}</div>
 ${QL.map(q=>`<details class="iq-q"><summary>${(st.ans[q.id]||'').trim()?'<span class="ok" aria-label="javob yozilgan">✓</span>':''}<span>${esc(q.q)}</span></summary>${q.h?`<p class="muted small" style="margin:6px 0 0">${esc(q.h)}</p>`:''}<textarea data-f="ans" data-q="${q.id}" aria-label="Javobingiz: ${esc(q.q)}" placeholder="Javobingizni yozing…">${esc(st.ans[q.id]||'')}</textarea></details>`).join('')}`}

/* ---------- Qo‘shimcha xat ---------- */
function vLetter(){const o=st.letter;const j=job(o.jid);const txt=letter(Object.assign({},o,j?{co:j.co,pos:j.pos,contact:o.contact||j.contact}:{co:o.co,pos:o.pos}));
 const f=(k,l,ph,w)=>`<label class="f${w?' w':''}">${l}<input type="text" data-f="lt" data-k="${k}" value="${esc(o[k]||'')}" placeholder="${esc(ph||'')}"></label>`;
 return`<p class="muted small" style="margin-top:0">Rezyume bilan birga yuboriladigan qisqa xat (cover letter). Maydonlarni to‘ldiring — matn avtomatik tuziladi.</p>
 <div class="iq-fm"><label class="f w">Vakansiya<select data-f="ljob"><option value="">— qo‘lda kiritish —</option>${st.jobs.map(x=>`<option value="${x.id}"${o.jid==x.id?' selected':''}>${esc(x.co)} — ${esc(x.pos)}</option>`).join('')}</select></label>
 ${j?'':f('co','Kompaniya','masalan, Raqamli bank')+f('pos','Lavozim','masalan, Tahlilchi')}
 ${f('name','Ism-familiyangiz')}${f('phone','Telefon')}${f('email','Elektron pochta')}${f('contact','Kimga murojaat (ixtiyoriy)','masalan, Dilnoza Rustamovna')}${f('years','Tajriba (yil)','3')}
 ${f('skills','Asosiy ko‘nikmalar','vergul bilan',1)}${f('ach','Bitta yutug‘ingiz','masalan, savdoni 20 % oshirdim',1)}${f('why','Nega aynan shu kompaniya','masalan, mahsulotingizni o‘zim ham ishlataman',1)}</div>
 <div class="seg" role="group" aria-label="Uslub" style="margin-bottom:12px">${[['rasmiy','Rasmiy'],['samimiy','Samimiy'],['qisqa','Qisqa (Telegram uchun)']].map(([k,l])=>`<button type="button" data-a="tone" data-v="${k}" class="${o.tone==k?'on':''}" aria-pressed="${o.tone==k}">${l}</button>`).join('')}</div>
 <div class="iq-out" id="iq-lt">${esc(txt)}</div>
 <div class="row tight" style="margin-top:10px"><button type="button" data-a="lcopy">Nusxalash</button><span class="muted small">${txt.length} belgi</span></div>`}

/* ---------- Statistika ---------- */
function vStats(){const T=T0();const F=funnel(st.jobs);const W=weekly(st.jobs,T,8);const mw=Math.max(st.goal,...W.map(w=>w.v),1);const ar=avgResponse(st.jobs);const B=bySource(st.jobs);
 const mf=Math.max(1,F.n);const cols=['#1d6fb8','#8e44ad','#0f8a8a','#1f8a4c'];const cur=W[W.length-1].v;
 const modes={};st.jobs.forEach(j=>modes[j.mode]=(modes[j.mode]||0)+1);
 return`<div class="iq-st"><div class="stat hi"><small>Jami vakansiyalar</small><b>${F.n}</b><small>${F.act} tasi faol</small></div><div class="stat"><small>Javob darajasi</small><b>${num(F.resp,0)} %</b><small>yuborilganlardan</small></div><div class="stat"><small>O‘rtacha javob vaqti</small><b>${ar!=null?num(ar,1)+' kun':'—'}</b></div><div class="stat"><small>Ariza → taklif</small><b>${num(F.total,0)} %</b><small>rad etilgan: ${F.rej}</small></div></div>
 <h3>Voronka</h3><div class="iq-fn">${[{l:'Barcha vakansiyalar',v:F.n,p:null}].concat(F.steps).map((s,i)=>`<div><span>${esc(s.l)}</span><span class="b" style="--c:${i?cols[i-1]:'#6b7280'};width:${(s.v/mf*100).toFixed(1)}%"></span><b>${s.v}${s.p!=null?` <span class="muted small">(${num(s.p,0)} %)</span>`:''}</b></div>`).join('')}</div>
 <p class="muted small">Qavs ichida — oldingi bosqichdan o‘tganlar ulushi. Test topshiriq berilganlar: ${F.test} ta.</p>
 <div class="row between"><h3 style="margin:0">Haftalik maqsad</h3><label class="row tight small">Haftasiga<input type="text" inputmode="numeric" data-f="goal" value="${st.goal}" style="width:70px" aria-label="Haftalik maqsad">ta ariza</label></div>
 <div class="iq-prog" role="progressbar" aria-valuemin="0" aria-valuemax="${st.goal}" aria-valuenow="${cur}" aria-label="Bu haftalik maqsad"><i style="width:${Math.min(100,cur/st.goal*100).toFixed(1)}%"></i></div><p class="muted small" style="margin:0">Bu hafta: ${cur} / ${st.goal}</p>
 <div class="iq-hb" role="img" aria-label="So‘nggi 8 hafta">${W.map(w=>`<div title="${esc(fshort(w.from)+' – '+fshort(w.to)+': '+w.v+' ta')}"><i class="${w.v>=st.goal?'ok':''}" style="height:${(w.v/mw*100).toFixed(1)}%"></i><span>${fshort(w.from)}</span></div>`).join('')}</div>
 <p class="muted small">Yashil — maqsad bajarilgan haftalar.</p>
 <h3>Manbalar bo‘yicha</h3>${B.length?`<div class="scroll"><table><tr><th>Manba</th><th class="n">Jami</th><th class="n">Yuborilgan</th><th class="n">Suhbat</th><th class="n">Taklif</th><th class="n">Samaradorlik</th></tr>${B.map(x=>`<tr><td>${esc(x.k)}</td><td class="n">${x.n}</td><td class="n">${x.sent}</td><td class="n">${x.iv}</td><td class="n">${x.of}</td><td class="n">${x.sent?num(x.iv/x.sent*100,0)+' %':'—'}</td></tr>`).join('')}</table></div><p class="muted small">Samaradorlik — yuborilgan arizalardan suhbatga chaqirilganlar ulushi.</p>`:'<div class="empty">Ma’lumot yo‘q</div>'}
 <h3>Ish formati</h3>${F.n?`<div class="bars">${MODES.map((m,i)=>`<div class="bar"><span>${m[1]}</span><div><i style="width:${((modes[m[0]]||0)/F.n*100).toFixed(1)}%;background:${PAL[i+1]}"></i></div><b>${modes[m[0]]||0}</b></div>`).join('')}</div>`:'<div class="empty">—</div>'}`}

/* ---------- amallar ---------- */
function setStage(j,to){const sn=snap();const x=move(j,to,ds(T0()));Object.assign(j,x);if(to=='rejected'||to=='accepted')j.rem='';save();render();undoT('“'+j.co+'”: '+stg(to)[1].toLowerCase(),sn);if(to=='offer')toast('Tabriklaymiz! Taklif shartlarini diqqat bilan o‘qing.');if(to=='accepted')toast('Tabriklaymiz! Yangi ishingiz muborak!')}
async function edit(id){const j=id?job(id):null;const isNew=!j;const T=T0();const v=j?Object.assign({},j,{smin:j.smin?num(j.smin):'',smax:j.smax?num(j.smax):'',rate:String(j.rate||0)}):{src:SRC[0],cur:'UZS',mode:'ofis',st:'saved',rate:'3',loc:'Toshkent'};
 const r=await form(isNew?'Yangi vakansiya':'Vakansiyani tahrirlash',[
  {k:'pos',l:'Lavozim',ph:'masalan, Buxgalter'},{k:'co',l:'Kompaniya',ph:'masalan, Qurilish kompaniyasi'},
  {k:'src',l:'Qayerdan topildi',t:'select',o:SRC.map(s=>[s,s])},{k:'link',l:'Havola yoki e’lon manbasi',ph:'masalan, kompaniya.uz/vakansiya'},
  {k:'smin',l:'Maosh, dan',t:'num'},{k:'smax',l:'Maosh, gacha',t:'num'},{k:'cur',l:'Valyuta',t:'select',o:[['UZS','so‘m'],['USD','AQSH dollari']]},
  {k:'loc',l:'Shahar / manzil'},{k:'mode',l:'Ish formati',t:'select',o:MODES},
  {k:'contact',l:'Aloqa shaxsi',ph:'ism, lavozim, telefon'},
  ...(isNew?[{k:'st',l:'Bosqich',t:'select',o:STG.filter(s=>s[0]!='rejected').map(s=>[s[0],s[1]])}]:[]),
  {k:'rate',l:'Qanchalik yoqdi',t:'select',o:[['0','Baholanmagan'],['1','★'],['2','★★'],['3','★★★'],['4','★★★★'],['5','★★★★★']]},
  {k:'next',l:'Keyingi qadam',w:1},{k:'rem',l:'Eslatma sanasi',t:'date'},
  {k:'note',l:'Izoh',t:'area',w:1}],v,{del:!isNew});
 if(!r)return;const sn=snap();
 if(r=='__del'){st.jobs=st.jobs.filter(x=>x!==j);st.ui.jid='';save();render();undoT('“'+j.co+'” o‘chirildi',sn);return}
 if(!r.pos&&!r.co){toast('Lavozim yoki kompaniyani kiriting');return}
 const o={pos:r.pos,co:r.co,src:r.src,link:r.link,smin:Math.max(0,pnum(r.smin)||0),smax:Math.max(0,pnum(r.smax)||0),cur:r.cur,loc:r.loc,mode:r.mode,contact:r.contact,rate:+r.rate||0,next:r.next,rem:isD(r.rem)?r.rem:'',note:r.note};
 if(o.smin&&o.smax&&o.smin>o.smax){const t=o.smin;o.smin=o.smax;o.smax=t}
 if(isNew){let x=Object.assign({id:uid(),st:'saved',dates:{saved:ds(T)},rejFrom:'',prep:{},created:ds(T)},o);if(r.st&&r.st!='saved')x=Object.assign(x,move(x,r.st,ds(T)));st.jobs.push(x);toast('“'+(x.co||x.pos)+'” qo‘shildi')}
 else{Object.assign(j,o);undoT('Saqlandi',sn)}save();render()}
function textModal(title,txt){modal(title,`<p style="white-space:pre-wrap;background:var(--soft);border-radius:12px;padding:12px;margin:0">${esc(txt)}</p>`,[{label:'Yopish',value:null,cls:'ghost'},{label:'Nusxalash',value:()=>{copy(txt);return 1}}])}
async function onClick(e){const tb=e.target.closest('[data-tab]');if(tb){setTab(tb.dataset.tab);return}
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id,j=id?job(id):null;const T=T0();
 if(a=='add')return edit();
 if(a=='open'&&j){st.ui.jid=j.id;save();render();if(window.scrollY>300)window.scrollTo(0,0);return}
 if(a=='back'){st.ui.jid='';save();render();return}
 if(a=='edit'&&j)return edit(j.id);
 if(a=='del'&&j){const sn=snap();st.jobs=st.jobs.filter(x=>x!==j);st.ui.jid='';save();render();undoT('“'+(j.co||j.pos)+'” o‘chirildi',sn);return}
 if(a=='mv'&&j)return setStage(j,b.dataset.v);
 if(a=='col'){const k=b.dataset.v;const cur=st.ui.open[k]!=null?st.ui.open[k]:k!='rejected';st.ui.open=Object.assign({},st.ui.open,{[k]:!cur});save();render();const f=el.querySelector('[data-a="col"][data-v="'+k+'"]');if(f&&f.focus)f.focus();return}
 if(a=='remdone'&&j){const sn=snap();j.rem='';save();render();undoT('Eslatma olib tashlandi',sn);return}
 if(a=='follow'&&j)return textModal('Javob so‘rash xati',followText(j,T));
 if(a=='thanks'&&j)return textModal('Minnatdorchilik xati',thanksText(j));
 if(a=='toletter'&&j){st.letter.jid=j.id;st.ui.jid='';st.ui.tab='xat';save();render();return}
 if(a=='toprep'&&j){st.ui.prep=j.id;st.ui.jid='';st.ui.tab='tayyor';save();render();return}
 if(a=='clr'){Object.assign(st.ui,{q:'',src:'',mode:'',st:''});save();render();return}
 if(a=='chkclr'&&j){const sn=snap();j.prep={};save();render();undoT('Belgilar tozalandi',sn);return}
 if(a=='qc'){st.ui.qc=b.dataset.v;save();render();return}
 if(a=='prand'){const pool=QB.filter(q=>q.id!=st.ui.practice&&(!st.ui.qc||q.c==st.ui.qc));const q=pool[Math.floor(Math.random()*pool.length)]||QB[0];st.ui.practice=q.id;st.ui.show=false;save();render();return}
 if(a=='pshow'){st.ui.show=true;save();render();return}
 if(a=='tone'){st.letter.tone=b.dataset.v;save();render();return}
 if(a=='lcopy'){const o=st.letter;const jj=job(o.jid);copy(letter(Object.assign({},o,jj?{co:jj.co,pos:jj.pos,contact:o.contact||jj.contact}:{})));return}}
function onChange(e){const t=e.target,f=t.dataset&&t.dataset.f;if(!f)return;const j=t.dataset.id?job(t.dataset.id):null;
 if(['src','mode','st','sort'].includes(f)){st.ui[f]=t.value;save();render();return}
 if(f=='sdate'&&j){const k=t.dataset.k;const sn=snap();if(isD(t.value))j.dates[k]=t.value;else delete j.dates[k];save();render();undoT('Sana saqlandi',sn);return}
 if(f=='jf'&&j){j[t.dataset.k]=t.dataset.k=='rem'?(isD(t.value)?t.value:''):t.value;save();if(t.dataset.k=='rem')render();return}
 if(f=='chk'&&j){j.prep[t.dataset.i]=!!t.checked;if(!t.checked)delete j.prep[t.dataset.i];save();render();const n=el.querySelector('[data-f="chk"][data-i="'+t.dataset.i+'"]');if(n&&n.focus)n.focus();return}
 if(f=='prep'){st.ui.prep=t.value;save();render();return}
 if(f=='ljob'){st.letter.jid=t.value;save();render();return}
 if(f=='goal'){const v=Math.round(pnum(t.value));if(v>0){st.goal=v;save();render()}else{toast('Maqsadni to‘g‘ri kiriting');render()}return}}
let qT=0,aT=0;
function onInput(e){const t=e.target;const f=t.dataset&&t.dataset.f;if(!f)return;
 if(f=='q'){st.ui.q=t.value;save();clearTimeout(qT);qT=setTimeout(()=>{const pos=t.selectionStart;render();const i=el.querySelector('[data-f="q"]');if(i&&i.focus){i.focus();try{i.setSelectionRange(pos,pos)}catch(_){}}},220);return}
 if(f=='ans'){st.ans[t.dataset.q]=t.value;clearTimeout(aT);aT=setTimeout(save,400);return}
 if(f=='lt'){st.letter[t.dataset.k]=t.value;save();const o=st.letter;const jj=job(o.jid);const out=$('iq-lt');if(out)out.textContent=letter(Object.assign({},o,jj?{co:jj.co,pos:jj.pos,contact:o.contact||jj.contact}:{}));return}
 if(f=='jf'){const j=job(t.dataset.id);if(j&&t.dataset.k!='rem'){j[t.dataset.k]=t.value;clearTimeout(aT);aT=setTimeout(save,400)}}}
function onKey(e){if(!el||el.hidden)return;const tg=e.target||{};if(/INPUT|TEXTAREA|SELECT/.test(tg.tagName||'')||tg.isContentEditable)return;if(document.querySelector('.modal'))return;if(e.ctrlKey||e.metaKey||e.altKey)return;
 const k=(e.key||'').toLowerCase();if(k=='n'||k=='+'){e.preventDefault();edit()}else if(k=='escape'&&st.ui.jid){st.ui.jid='';save();render()}}

FI.app(K,{
 init,
 onShow(){if(!el)return;st=load();render();if(!keyOn){document.addEventListener('keydown',onKey);keyOn=true}},
 onHide(){if(keyOn){document.removeEventListener('keydown',onKey);keyOn=false}clearTimeout(qT);if(aT){clearTimeout(aT);aT=0;if(st)save()}},
 summary(){const s=load();const T=T0();if(!s.jobs.length)return{value:'0',label:'vakansiya qo‘shilmagan'};const F=funnel(s.jobs);const r=reminders(s.jobs,T,0).length;const iv=s.jobs.filter(j=>j.st=='interview'&&isD((j.dates||{}).interview)&&dayDiff(T,pd(j.dates.interview))>=0).length;
  return{value:F.act+' ta faol',label:(F.of?F.of+' ta taklif · ':'')+(iv?iv+' ta suhbat oldinda · ':'')+(r?r+' ta eslatma':'javob darajasi '+num(F.resp,0)+' %')}},
 _t:{move,nextSt,prevSt,maxRank,funnel,avgResponse,bySource,weekly,weekStart,reminders,silent,fmtSal,letter,followText,thanksText,lastDate,seed,fix,QB,CHK}
});
})();
