/* ====== Homiladorlik kalkulyatori ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,addM,dayDiff,num,pnum,uid,OYLAR,cap,fdate,fshort,toast,modal,confirmBox,copy}=FI;
const K='homila';
const METH={lmp:'Oxirgi hayz',conc:'Urug‘lanish sanasi',ivf:'EKU (embrion ko‘chirish)',usg:'UTT bo‘yicha'};
const TRI=['1-trimestr','2-trimestr','3-trimestr'];
/* haftalar: [taqqoslash, bo‘yi, vazni, chaqaloq, ona uchun] — umumiy, taxminiy ma’lumot */
const WK={
4:['ko‘knori urug‘i','~1 mm','—','Urug‘langan hujayra bachadon devoriga joylashdi; homila pardalari va yo‘ldosh shakllana boshlaydi.','Hayz kechikishi va test natijasi ko‘pincha birinchi belgilar. Foliy kislotasi haqida shifokor bilan maslahatlashing.'],
5:['kunjut urug‘i','~2 mm','—','Asab nayi, yurak va qon tomirlarining boshlang‘ich tuzilmasi paydo bo‘ladi.','Charchoq va ko‘krak sezgirligi paydo bo‘lishi mumkin. Ko‘proq dam oling.'],
6:['yasmiq doni','~5 mm','—','Yurak ura boshlaydi; qo‘l va oyoq kurtaklari ko‘rinadi.','Ko‘ngil aynishi boshlanishi mumkin — oz-ozdan, tez-tez ovqatlaning.'],
7:['qoraqat donasi','~1 sm','<1 g','Miya tez rivojlanmoqda; yuz qismlari shakllanmoqda.','Tez-tez siyish va hidlarga sezgirlik odatiy hol.'],
8:['malina','~1,6 sm','~1 g','Barmoqlar shakllanmoqda, homila harakat qila boshlaydi (hali sezilmaydi).','Birinchi tashrif va tahlillar uchun shifokorga yoziling.'],
9:['gilos','~2,3 sm','~2 g','Asosiy a’zolar shakllanib bo‘lmoqda.','Kayfiyat o‘zgarishlari bo‘lishi mumkin — yaqinlaringiz bilan gaplashing.'],
10:['qulupnay','~3 sm','~4 g','Embrion endi homila deb ataladi; tirnoq va tish kurtaklari paydo bo‘ladi.','Suyuqlikni yetarli iching, qulay kiyim tanlang.'],
11:['anjir','~4 sm','~7 g','Bosh tananing qariyb yarmini tashkil qiladi; suyaklar qattiqlasha boshlaydi.','Birinchi skrining vaqti yaqinlashmoqda (11–14 hafta).'],
12:['olxo‘ri','~5 sm','~14 g','Reflekslar paydo bo‘ladi: barmoqlarni bukish, so‘rish harakatlari.','Ko‘ngil aynishi ko‘pincha kamaya boshlaydi.'],
13:['limon','~7 sm','~23 g','Ovoz paylari va ichak shakllanmoqda; barmoq izlari paydo bo‘ladi.','Birinchi trimestrning so‘nggi haftasi. Yengil jismoniy faollik foydali.'],
14:['shaftoli','~8,7 sm','~43 g','Yuz mimikasi paydo bo‘ladi: qosh chimirish, ko‘z qisish.','Ikkinchi trimestr — ko‘pchilik o‘zini yaxshiroq his qiladi.'],
15:['olma','~10 sm','~70 g','Suyaklar mustahkamlanmoqda; yorug‘likni his qila boshlaydi.','Ishtaha ortishi mumkin — sog‘lom tamaddilarni tanlang.'],
16:['avokado','~11,6 sm','~100 g','Bosh tikroq turadi, ko‘zlar harakatlana boshlaydi.','Qorin sezila boshlaydi; qulay kiyimlar vaqti keldi.'],
17:['anor','~13 sm','~140 g','Teri ostida yog‘ to‘qimasi to‘plana boshlaydi.','Belga yukni kamaytiring; yonboshlab uxlash qulayroq bo‘lishi mumkin.'],
18:['shirin qalampir','~14 sm','~190 g','Quloq shakllandi — tovushlarni eshita boshlaydi.','Ilk harakatlar kapalak qanoti kabi yengil sezilishi mumkin.'],
19:['pomidor','~15 sm','~240 g','Terini himoya qiluvchi moysimon qatlam paydo bo‘ladi.','Ikkinchi skrining (18–21 hafta) vaqti.'],
20:['banan','~25 sm','~300 g','Muddatning yarmi! Uyqu va bedorlik davrlari shakllanadi.','Harakatlar aniqroq seziladi. Temir va kalsiy haqida shifokordan so‘rang.'],
21:['sabzi','~27 sm','~360 g','Ta’m bilish rivojlanmoqda — qog‘onoq suvini yutadi.','Oyoqlar shishishi mumkin: dam olganda oyoqlarni biroz ko‘tarib qo‘ying.'],
22:['qovoqcha','~28 sm','~430 g','Qosh va kipriklar ko‘rinadi; ushlash refleksi kuchaymoqda.','Yengil yurish va cho‘zilish mashqlari foydali.'],
23:['greyfrut','~29 sm','~500 g','O‘pka nafas olishga tayyorlanmoqda.','Bel og‘rig‘ini kamaytirish uchun to‘g‘ri o‘tiring, past poshnali poyabzal kiying.'],
24:['makkajo‘xori so‘tasi','~30 sm','~600 g','Yuz deyarli to‘liq shakllangan; teri hali ingichka.','Glukoza testi (24–28 hafta) vaqti yaqin.'],
25:['gulkaram','~34 sm','~660 g','Qo‘llar faol: mushtini tugadi, oyoqlarini ushlaydi.','Uyqu qiyinlashishi mumkin — qo‘shimcha yostiqlar yordam beradi.'],
26:['salat karam','~35 sm','~760 g','Ko‘zlarini ocha boshlaydi.','Bosim va vaznni muntazam tekshirib boring.'],
27:['brokkoli','~36 sm','~875 g','Ikkinchi trimestrning so‘nggi haftasi; miya faol rivojlanmoqda.','Kichik va tez-tez ovqatlanish qorin achishishini kamaytiradi.'],
28:['baqlajon','~37 sm','~1 kg','Ko‘zlarini ochib-yumadi; uyqu sikllari aniqroq.','Uchinchi trimestr. Harakatlarni sanashni boshlash mumkin.'],
29:['kichik oshqovoq','~38 sm','~1,15 kg','Suyaklar to‘liq rivojlangan, lekin hali yumshoq.','Tez charchash tabiiy — kunduzi qisqa dam oling.'],
30:['karam','~39 sm','~1,3 kg','Miya burmalari ko‘paymoqda; tana harorati boshqaruvi yaxshilanmoqda.','Tug‘ruqqa tayyorlov mashg‘ulotlari haqida o‘ylab ko‘ring.'],
31:['kokos yong‘og‘i','~41 sm','~1,5 kg','Besh sezgi ishlaydi; tez vazn yig‘moqda.','Nafas qisishi bachadon kattalashgani bilan bog‘liq bo‘lishi mumkin.'],
32:['sholg‘om','~42 sm','~1,7 kg','Ko‘pincha boshi pastga qaragan holatga o‘tadi.','KTG va UTT shifokor rejasiga ko‘ra o‘tkaziladi.'],
33:['ananas','~43 sm','~1,9 kg','Immunitet uchun antitelolar onadan o‘tmoqda.','Yonboshlab, ayniqsa chap tomonga yotib dam olish qulay.'],
34:['qovun','~45 sm','~2,1 kg','O‘pka va asab tizimi yetilmoqda.','Tug‘ruqxona sumkasini tayyorlashni boshlang.'],
35:['asal qovun','~46 sm','~2,4 kg','Joy torayib, harakatlar tepishdan ko‘ra aylanishga o‘xshaydi.','Ko‘riklar tez-tez bo‘lishi mumkin.'],
36:['papayya','~47 sm','~2,6 kg','Yog‘ qatlami ko‘paymoqda; yuzi to‘lishmoqda.','Mashq to‘lg‘oqlari (Brekston-Xiks) bo‘lishi mumkin — bu odatiy.'],
37:['katta qovoqcha','~48 sm','~2,9 kg','Erta to‘liq muddat — tug‘ilishga deyarli tayyor.','Haqiqiy to‘lg‘oq belgilarini bilib oling: muntazam va kuchayib boruvchi.'],
38:['kichik tarvuz','~49 sm','~3,1 kg','Ushlash refleksi kuchli; a’zolar tayyor.','Dam oling, yengil yuring. Hujjatlarni tayyorlab qo‘ying.'],
39:['katta qovun','~50 sm','~3,3 kg','Miya o‘sishda davom etmoqda.','To‘lg‘oq taymeridan foydalaning va shifokor ko‘rsatmalariga amal qiling.'],
40:['tarvuz','~51 sm','~3,4 kg','Taxminiy tug‘ilish haftasi! Aynan shu kuni kam sonli chaqaloqlar tug‘iladi.','Muddat o‘tsa, keyingi reja haqida shifokoringiz bilan gaplashing.']};
const CHECKS=[[6,10,'Birinchi tashrif','Homiladorlikni tasdiqlash, ro‘yxatga turish, umumiy qon va siydik tahlillari, qon guruhi va rezus-omil.'],
 [11,14,'Birinchi skrining','UTT (yoqa sohasi) va qon biokimyoviy skriningi.'],
 [15,20,'Muntazam ko‘rik','Bosim, vazn, siydik tahlili; shifokor tavsiyasiga ko‘ra qo‘shimcha tahlillar.'],
 [18,21,'Ikkinchi skrining','Chaqaloq a’zolarining batafsil (anatomik) ultratovush tekshiruvi.'],
 [24,28,'Glukoza testi','Glukozaga tolerantlik testi — homiladorlik qandli diabetini aniqlash uchun.'],
 [28,28,'Rezus-manfiy bo‘lsa','Shifokor ko‘rsatmasiga ko‘ra antitelolar tahlili va profilaktika.'],
 [30,34,'Uchinchi UTT va doppler','O‘sish, yo‘ldosh va suv miqdorini baholash — shifokor tavsiyasiga ko‘ra.'],
 [32,40,'KTG','Chaqaloq yurak urishini kuzatish — odatda 32-haftadan keyin, belgilangan tartibda.'],
 [35,37,'B guruh streptokokk tahlili','Ba’zi klinikalarda o‘tkaziladi.'],
 [36,40,'Haftalik ko‘riklar','Tug‘ruqqa tayyorgarlik, tug‘ruqxona va sumka.'],
 [41,42,'Muddatdan o‘tganda','Shifokor bilan keyingi rejani kelishish.']];
/* IOM (2009) tavsiyalari: TMI bo‘yicha umumiy vazn ortishi, kg */
const IOM=[['Vazn yetishmaydi',0,18.5,12.5,18,.44,.58,null],['Me’yoriy vazn',18.5,25,11.5,16,.35,.5,[17,25]],['Ortiqcha vazn',25,30,7,11.5,.23,.33,[14,23]],['Semizlik',30,99,5,9,.17,.27,[11,19]]];

/* ---------- hisob-kitob (sof funksiyalar) ---------- */
const DS=d=>typeof d=='string'?d:ds(d);
const valid=s=>/^\d{4}-\d{2}-\d{2}$/.test(String(s||''))&&!isNaN(pd(s).getTime());
/* Negele qoidasi: oxirgi hayzning 1-kuni + 280 kun; sikl 28 kundan farq qilsa, farq qo‘shiladi */
function dueFromLmp(lmp,cyc){return ds(addD(pd(lmp),280+((+cyc||28)-28)))}
const dueFromConc=c=>ds(addD(pd(c),266));
/* EKU: 5 kunlik embrion — ko‘chirish + 261 kun, 3 kunlik — + 263 kun */
const dueFromIvf=(t,day)=>ds(addD(pd(t),266-(+day||5)));
const dueFromUsg=(d,w,dd)=>ds(addD(pd(d),280-((+w||0)*7+(+dd||0))));
const startOf=due=>ds(addD(pd(due),-280));
function calcFrom(c){let due;
 if(c.m=='lmp'){if(!valid(c.lmp))return{err:'Oxirgi hayzning birinchi kunini kiriting'};const y=+c.cyc;if(!(y>=20&&y<=45))return{err:'Sikl davomiyligi 20–45 kun bo‘lsin'};due=dueFromLmp(c.lmp,y)}
 else if(c.m=='conc'){if(!valid(c.conc))return{err:'Urug‘lanish sanasini kiriting'};due=dueFromConc(c.conc)}
 else if(c.m=='ivf'){if(!valid(c.ivf))return{err:'Embrion ko‘chirilgan sanani kiriting'};due=dueFromIvf(c.ivf,c.ivd)}
 else{if(!valid(c.usd))return{err:'UTT sanasini kiriting'};const w=+c.usw,d=+c.usdd||0;if(!(w>=4&&w<=42)||d<0||d>6)return{err:'UTT bo‘yicha muddat: 4–42 hafta, 0–6 kun'};due=dueFromUsg(c.usd,w,d)}
 const start=startOf(due);return{due,start,conc:ds(addD(pd(start),14))}}
function ga(start,t){const days=dayDiff(pd(start),pd(DS(t)));return{days,w:Math.floor(days/7),d:((days%7)+7)%7}}
const triOf=w=>w<14?0:w<28?1:2;
const bmiOf=(kg,cm)=>kg>0&&cm>0?kg/Math.pow(cm/100,2):NaN;
function wgRange(bmi,tw){if(!(bmi>0))return null;const r=IOM.find(x=>bmi>=x[1]&&bmi<x[2])||IOM[3];const lo=tw?(r[7]?r[7][0]:null):r[3],hi=tw?(r[7]?r[7][1]:null):r[4];
 return{cat:r[0],lo,hi,rate:[r[5],r[6]],t1:[.5,2]}}
/* haftaga ko‘ra tavsiya etilgan oraliq: 1-trimestrda 0,5–2 kg, keyin 40-haftagacha chiziqli */
function wgExpect(w,R){if(!R||R.lo==null)return null;w=Math.max(0,Math.min(42,w));if(w<=13)return[R.t1[0]*w/13,R.t1[1]*w/13];const k=(w-13)/27;return[R.t1[0]+k*(R.lo-R.t1[0]),R.t1[1]+k*(R.hi-R.t1[1])]}
/* 5-1-1: to‘lg‘oqlar har ≤5 daqiqada, har biri ≥1 daqiqa, kamida 1 soat davomida */
function check511(list,now){const done=list.filter(c=>c.e).sort((a,b)=>a.s-b.s),W=done.filter(c=>c.s>=now-60*6e4);
 const R={n:W.length,avgDur:0,avgInt:0,span:0,ok:false};if(!W.length)return R;R.avgDur=W.reduce((a,c)=>a+(c.e-c.s),0)/W.length/1000;
 if(W.length>1){let s=0;for(let i=1;i<W.length;i++)s+=W[i].s-W[i-1].s;R.avgInt=s/(W.length-1)/1000}
 R.span=(now-W[0].s)/6e4;
 R.ok=W.length>=6&&R.avgInt>0&&R.avgInt<=300&&R.avgDur>=60&&R.span>=55;return R}
/* sikl: keyingi hayzlar, ovulyatsiya (keyingi hayzdan 14 kun oldin), unumdor oyna (ovulyatsiyadan 5 kun oldin — 1 kun keyin) */
function cycleCalc(last,len,per,n,t0){len=+len||28;per=+per||5;const L=pd(last),T=pd(t0||today());let k=Math.max(0,Math.floor(dayDiff(L,T)/len));const R=[];
 for(let i=0;i<(n||3);i++,k++){const s=addD(L,k*len),nx=addD(s,len),ov=addD(nx,-14);R.push({start:ds(s),pend:ds(addD(s,per-1)),ov:ds(ov),f1:ds(addD(ov,-5)),f2:ds(addD(ov,1)),next:ds(nx)})}return R}
function dayKind(C,d){for(const c of C){if(d>=c.start&&d<=c.pend)return'p';if(d==c.ov)return'o';if(d>=c.f1&&d<=c.f2)return'f'}return''}
const fmtDur=sec=>{sec=Math.max(0,Math.round(sec));const m=Math.floor(sec/60),s=sec%60;return m?m+' daq '+pad(s)+' s':s+' s'};
const clock=ms=>{const s=Math.max(0,Math.floor(ms/1000));return pad(Math.floor(s/60))+':'+pad(s%60)};
const hm=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())};

/* ---------- ma’lumot ---------- */
function base(){return{v:1,preg:null,calc:{m:'lmp',lmp:'',cyc:28,conc:'',ivf:'',ivd:5,usd:'',usw:'',usdd:0},kick:null,kicks:[],conA:null,con:[],wt:{pre:'',h:'',tw:false,log:[]},notes:[],cyc:{last:'',len:28,per:5},ui:{tab:'hisob',wk:0,ntag:''}}}
function fix(st){const b=base();st.calc=Object.assign(b.calc,st.calc||{});st.wt=Object.assign(b.wt,st.wt||{});if(!Array.isArray(st.wt.log))st.wt.log=[];st.cyc=Object.assign(b.cyc,st.cyc||{});st.ui=Object.assign(b.ui,st.ui||{});
 ['kicks','con','notes'].forEach(k=>{if(!Array.isArray(st[k]))st[k]=[]});if(st.preg&&!(valid(st.preg.due)&&valid(st.preg.start)))st.preg=null;return st}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=base();S.set(K,n);return n}

/* ---------- holat ---------- */
let st=null,el=null,tickT=null;
const save=()=>S.set(K,st);
const cur=()=>st.preg?ga(st.preg.start,today()):null;
const dt=s=>fdate(pd(s));
const wkTxt=g=>`${g.w} hafta ${g.d} kun`;

const CSS=`<style>
#homila .hm-disc{border-left:4px solid var(--info);background:color-mix(in srgb,var(--info) 10%,transparent);border-radius:10px;padding:10px 14px;font-size:14px;margin-bottom:14px}
#homila .hm-hero{border-radius:16px;padding:18px;background:linear-gradient(135deg,color-mix(in srgb,#d63384 14%,var(--card)),color-mix(in srgb,var(--info) 12%,var(--card)));border:1px solid var(--line)}
#homila .hm-hero .big2{font-size:clamp(30px,6vw,46px);font-weight:700;letter-spacing:-.02em;line-height:1.05;font-variant-numeric:tabular-nums}
#homila .hm-pb{position:relative;height:14px;border-radius:7px;background:var(--soft2);overflow:hidden;margin:14px 0 4px}
#homila .hm-pb i{display:block;height:100%;background:linear-gradient(90deg,#d63384,var(--acc));border-radius:7px;transition:width .6s}
#homila .hm-pb b{position:absolute;top:0;bottom:0;width:2px;background:var(--card)}
#homila .hm-pbl{display:flex;justify-content:space-between;font-size:12px;color:var(--mut)}
#homila .hm-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:12px 0}
#homila .hm-fruit{display:flex;gap:14px;align-items:center}
#homila .hm-fruit .ic2{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,#2b9348 16%,var(--soft));font-size:13px;font-weight:700;color:var(--ok);flex:none;text-align:center;line-height:1.1}
#homila .hm-wk{display:grid;grid-template-columns:repeat(auto-fill,minmax(36px,1fr));gap:4px}
#homila .hm-wk button{min-width:0;min-height:40px;padding:0 6px;background:var(--soft);color:var(--ink);font-weight:500}
#homila .hm-wk button.on{background:var(--ink);color:var(--bg)}
#homila .hm-wk button.now{box-shadow:inset 0 0 0 2px #d63384}
#homila .hm-tl{list-style:none;margin:0;padding:0}
#homila .hm-tl li{display:grid;grid-template-columns:92px minmax(0,1fr);gap:4px 12px;padding:10px 0;border-bottom:1px solid var(--line)}
#homila .hm-tl li.now{background:var(--accs);border-radius:10px;padding-left:8px}
#homila .hm-tl li.past{opacity:.6}
#homila .hm-tl .w{font-weight:700;font-variant-numeric:tabular-nums}
#homila .hm-btn{width:min(260px,100%);aspect-ratio:1;border-radius:50%;font-size:22px;display:grid;place-items:center;margin:10px auto;white-space:normal;text-align:center;line-height:1.2;transition:transform .1s}
#homila .hm-btn:active{transform:scale(.96)}
#homila .hm-btn.on{background:#d63384}
#homila .hm-btn small{display:block;font-size:14px;font-weight:500;opacity:.85}
#homila .hm-cnt{font-size:56px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1}
#homila .hm-dots{display:flex;gap:6px;justify-content:center;margin:8px 0}
#homila .hm-dots i{width:16px;height:16px;border-radius:50%;background:var(--soft2)}
#homila .hm-dots i.on{background:#d63384}
#homila .hm-alert{border:2px solid var(--bad);border-radius:12px;padding:12px 14px;background:color-mix(in srgb,var(--bad) 8%,transparent)}
#homila .hm-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
#homila .hm-cal span{aspect-ratio:1;display:grid;place-items:center;border-radius:9px;font-size:14px;background:var(--soft)}
#homila .hm-cal span.h{background:none;color:var(--mut);font-size:12px;aspect-ratio:auto}
#homila .hm-cal span.e{background:none}
#homila .hm-cal span.p{background:color-mix(in srgb,var(--bad) 70%,var(--soft));color:#fff}
#homila .hm-cal span.f{background:color-mix(in srgb,var(--ok) 30%,var(--soft))}
#homila .hm-cal span.o{background:var(--ok);color:#fff;font-weight:700}
#homila .hm-cal span.td{outline:2px solid var(--acc);outline-offset:-2px}
#homila .hm-lg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;color:var(--mut);margin-top:6px}
#homila .hm-lg i{display:inline-block;width:12px;height:12px;border-radius:4px;margin-right:5px;vertical-align:-1px}
#homila .hm-note{border:1px solid var(--line);border-radius:12px;padding:10px 12px}
#homila .hm-note p{margin:4px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}
#homila svg.hm-ch{width:100%;height:auto;display:block}
#homila svg.hm-ch text{fill:var(--mut);font-size:10px}
@media(max-width:520px){#homila .hm-tl li{grid-template-columns:minmax(0,1fr)}#homila .hm-cnt{font-size:46px}}
</style>`;
const TABS=[['hisob','Kalkulyator'],['hafta','Haftama-hafta'],['tekshiruv','Tekshiruvlar'],['harakat','Harakatlar'],['tolgoq','To‘lg‘oq'],['vazn','Vazn'],['qayd','Qaydlar'],['sikl','Sikl va ovulyatsiya']];

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Homiladorlik kalkulyatori</h2><p class="sub">Taxminiy tug‘ish sanasi, haftalik ma’lumot, harakat va to‘lg‘oq hisoblagichlari, vazn, sikl.</p></div></div>
 <div class="hm-disc" role="note"><b>Diqqat:</b> bu yerdagi hisob-kitoblar va matnlar <b>umumiy ma’lumot</b> bo‘lib, tibbiy maslahat emas. Har bir homiladorlik o‘ziga xos — tekshiruvlar va har qanday savol bo‘yicha <b>shifokoringiz bilan maslahatlashing</b>. Qon ketishi, kuchli og‘riq, suv ketishi yoki harakatlar sezilarli kamaysa, darhol tibbiy yordamga murojaat qiling.</div>
 <div class="seg" id="hm-tabs" role="tablist" aria-label="Bo‘limlar" style="margin-bottom:14px">${TABS.map(([k,l])=>`<button type="button" role="tab" data-tab="${k}">${l}</button>`).join('')}</div>
 <div id="hm-body"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);
 render()}
function render(){if(!el)return;$$('#hm-tabs button').forEach(b=>{const on=b.dataset.tab==st.ui.tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
 const b=$('hm-body');if(b)b.innerHTML=({hisob:vCalc,hafta:vWeek,tekshiruv:vChecks,harakat:vKick,tolgoq:vCon,vazn:vWeight,qayd:vNotes,sikl:vCycle}[st.ui.tab]||vCalc)();tickSync()}

/* ---------- Kalkulyator ---------- */
function statusH(){const p=st.preg,g=cur(),left=dayDiff(pd(today()),pd(p.due)),pr=Math.max(0,Math.min(1,g.days/280));
 const w=Math.max(4,Math.min(40,g.w)),info=WK[w];let head;
 if(g.days<0)head=`<div class="big2">Hali boshlanmagan</div>`;else if(g.w>=43)head=`<div class="big2">Muddat tugagan</div><p class="muted">Taxminiy sana ${esc(dt(p.due))} edi. Yangi ma’lumot kiritish yoki kuzatishni yakunlash mumkin.</p>`;
 else head=`<div class="muted small">Hozirgi muddat</div><div class="big2">${esc(wkTxt(g))}</div><div class="row tight" style="margin-top:6px"><span class="tag acc">${TRI[triOf(g.w)]}</span><span class="tag">${g.w+1}-hafta davom etmoqda</span>${g.w>=37?'<span class="tag acc">To‘liq muddat</span>':''}</div>`;
 return`<div class="hm-hero">${head}
 <div class="hm-pb" role="progressbar" aria-valuemin="0" aria-valuemax="280" aria-valuenow="${Math.max(0,g.days)}" aria-label="Homiladorlik jarayoni"><i style="width:${pr*100}%"></i><b style="left:${91/280*100}%"></b><b style="left:${189/280*100}%"></b></div>
 <div class="hm-pbl"><span>0</span><span>13 h</span><span>27 h</span><span>40 h</span></div>
 <div class="hm-st"><div class="stat"><small>Taxminiy tug‘ish sanasi</small><b>${esc(fshort(pd(p.due)))} ${pd(p.due).getFullYear()}</b></div><div class="stat"><small>${left>=0?'Qolgan kunlar':'Muddatdan o‘tdi'}</small><b>${Math.abs(left)} kun</b></div><div class="stat"><small>O‘tgan qism</small><b>${Math.round(pr*100)} %</b></div><div class="stat"><small>Taxminiy urug‘lanish</small><b>${esc(fshort(pd(p.conc||ds(addD(pd(p.start),14)))))}</b></div></div>
 ${g.days>=0&&g.w<43?`<div class="hm-fruit"><span class="ic2">${esc(info[1])}</span><div><b>Chaqaloq taxminan ${esc(info[0])} kattaligida</b><br><span class="small muted">${esc(info[3])}</span><br><button type="button" class="link" data-a="towk" data-w="${w}">Bu hafta haqida batafsil ›</button></div></div>`:''}
 <p class="muted tiny" style="margin:10px 0 0">Hisoblash usuli: ${esc(METH[p.m]||'—')}. Tug‘ish sanasi taxminiy — ko‘pchilik chaqaloqlar 37–42 haftalar orasida tug‘iladi (${esc(fshort(addD(pd(p.start),259)))} – ${esc(fshort(addD(pd(p.start),293)))}).</p>
 <div class="row tight" style="margin-top:8px"><button type="button" class="ghost sm" data-a="pcopy">Ma’lumotni nusxalash</button><button type="button" class="danger sm" data-a="pdel">Kuzatishni o‘chirish</button></div></div>`}
function calcForm(){const c=st.calc;const inp=(id,v,t,extra)=>`<input id="${id}" type="${t||'date'}" value="${esc(v)}" ${extra||''}>`;
 let f='';if(c.m=='lmp')f=`<label class="f">Oxirgi hayzning birinchi kuni${inp('hm-lmp',c.lmp,'date',`max="${today()}"`)}</label><label class="f">O‘rtacha sikl davomiyligi, kun<input id="hm-cyc" type="number" inputmode="numeric" min="20" max="45" value="${esc(c.cyc)}"><span class="hint">Odatda 28 kun. Uzunroq sikl sanani kechroqqa suradi.</span></label>`;
 else if(c.m=='conc')f=`<label class="f">Urug‘lanish (ovulyatsiya) sanasi${inp('hm-conc',c.conc)}</label>`;
 else if(c.m=='ivf')f=`<label class="f">Embrion ko‘chirilgan sana${inp('hm-ivf',c.ivf)}</label><div><span class="small muted">Embrion yoshi</span><div class="seg" style="margin-top:4px">${[3,5,6].map(d=>`<button type="button" data-a="ivd" data-d="${d}" class="${+c.ivd==d?'on':''}">${d} kunlik</button>`).join('')}</div></div>`;
 else f=`<label class="f">UTT o‘tkazilgan sana${inp('hm-usd',c.usd)}</label><div class="grid"><label class="f">O‘sha kundagi muddat: hafta<input id="hm-usw" type="number" inputmode="numeric" min="4" max="42" value="${esc(c.usw)}"></label><label class="f">kun<input id="hm-usdd" type="number" inputmode="numeric" min="0" max="6" value="${esc(c.usdd)}"></label></div><span class="hint muted small">Erta (1-trimestr) UTT eng aniq hisoblanadi.</span>`;
 return`<div class="box stack"><h3 style="margin:0">${st.preg?'Qayta hisoblash':'Taxminiy tug‘ish sanasini hisoblang'}</h3><div class="seg" role="group" aria-label="Hisoblash usuli">${Object.entries(METH).map(([k,l])=>`<button type="button" data-a="meth" data-m="${k}" class="${c.m==k?'on':''}">${l}</button>`).join('')}</div>${f}
 <div id="hm-res" aria-live="polite">${resH()}</div></div>`}
function resH(){const r=calcFrom(st.calc);if(r.err)return`<p class="muted small" style="margin:0">${esc(r.err)}.</p>`;const g=ga(r.start,today()),ago=dayDiff(pd(r.due),pd(today()));
 return`<div class="card"><div class="muted small">Taxminiy tug‘ish sanasi</div><div style="font-size:26px;font-weight:700">${esc(fdate(pd(r.due),true))}</div>
 <p class="small" style="margin:6px 0 0">${g.days<0?'Sana hali kelmagan — ma’lumotni tekshiring.':ago>14?`Bu sana bo‘yicha muddat ${ago} kun oldin tugagan.`:`Bugun: <b>${esc(wkTxt(g))}</b> (${TRI[triOf(g.w)]}), ${dayDiff(pd(today()),pd(r.due))>=0?dayDiff(pd(today()),pd(r.due))+' kun qoldi':'muddat o‘tdi'}.`}</p>
 <ul class="small" style="margin:8px 0 0;padding-left:18px"><li>Taxminiy urug‘lanish: ${esc(dt(r.conc))}</li><li>2-trimestr boshlanishi: ${esc(dt(ds(addD(pd(r.start),91))))}</li><li>3-trimestr boshlanishi: ${esc(dt(ds(addD(pd(r.start),189))))}</li><li>To‘liq muddat (37 hafta): ${esc(dt(ds(addD(pd(r.start),259))))}</li></ul>
 <div class="row" style="margin-top:10px"><button type="button" data-a="psave">${st.preg?'Shu natijani saqlash':'Kuzatishni boshlash'}</button></div></div>`}
function vCalc(){return st.preg?statusH()+'<div style="margin-top:16px">'+calcForm()+'</div>':`<div class="empty" style="text-align:left;border-style:solid;margin-bottom:14px"><b style="color:var(--ink);font-size:18px">Xush kelibsiz!</b><br>Oxirgi hayz, urug‘lanish sanasi, EKU yoki UTT natijasi bo‘yicha taxminiy tug‘ish sanasini hisoblang. Saqlasangiz, bu yerda haftama-hafta holat, tekshiruvlar jadvali va vazn kuzatuvi chiqadi. Ma’lumotlar faqat shu qurilmada saqlanadi.</div>`+calcForm()}

/* ---------- Haftama-hafta ---------- */
function vWeek(){const g=cur(),nowW=g&&g.days>=0?Math.max(4,Math.min(40,g.w)):0,w=st.ui.wk||nowW||12,I=WK[w];
 const ds0=st.preg?addD(pd(st.preg.start),w*7):null;
 return`<div class="hm-wk" role="group" aria-label="Hafta tanlash">${Object.keys(WK).map(k=>`<button type="button" data-a="wk" data-w="${k}" class="${+k==w?'on':''}${+k==nowW?' now':''}" aria-pressed="${+k==w}" ${+k==nowW?'aria-label="'+k+', hozirgi hafta"':''}>${k}</button>`).join('')}</div>
 <div class="row between" style="margin-top:8px"><button type="button" class="ghost sm" data-a="wk" data-w="${Math.max(4,w-1)}" ${w<=4?'disabled':''}>‹ Oldingi</button><b>${w}-hafta · ${TRI[triOf(w)]}</b><button type="button" class="ghost sm" data-a="wk" data-w="${Math.min(40,w+1)}" ${w>=40?'disabled':''}>Keyingi ›</button></div>
 ${ds0?`<p class="muted small" style="text-align:center;margin:4px 0 0">${esc(fshort(ds0))} – ${esc(fshort(addD(ds0,6)))}${w==nowW?' · hozirgi hafta':''}</p>`:''}
 <div class="grid g2" style="margin-top:14px"><div class="card hm-fruit" style="align-items:flex-start"><span class="ic2">${esc(I[1])}</span><div><div class="muted small">Kattaligi</div><b style="font-size:20px">${esc(cap(I[0]))}</b><div class="small">Bo‘yi ${esc(I[1])}${I[2]!='—'?', vazni '+esc(I[2]):''}</div></div></div>
 <div class="card"><div class="muted small">Chaqaloq rivojlanishi</div><p style="margin:4px 0 0">${esc(I[3])}</p></div><div class="card"><div class="muted small">Ona uchun</div><p style="margin:4px 0 0">${esc(I[4])}</p></div>
 <div class="card"><div class="muted small">Shu davr tekshiruvlari (umumiy)</div><p class="small" style="margin:4px 0 0">${CHECKS.filter(c=>w>=c[0]-1&&w<=c[1]).map(c=>esc(c[2])+' ('+c[0]+(c[1]!=c[0]?'–'+c[1]:'')+' h)').join(', ')||'Rejadagi ko‘riklar shifokoringiz tavsiyasiga ko‘ra.'}</p></div></div>
 <p class="muted tiny">O‘lchamlar o‘rtacha va taxminiy: 20-haftagacha boshdan dumg‘azagacha, keyin to‘liq bo‘yi. Har bir chaqaloq o‘z sur’atida o‘sadi.</p>`}

/* ---------- Tekshiruvlar ---------- */
function vChecks(){const g=cur(),w=g?g.w:-1,s=st.preg?pd(st.preg.start):null;
 return`<p class="muted small" style="margin-top:0">Bu <b>umumiy jadval</b>. Sizning shifokoringiz va klinikangiz rejasi farq qilishi mumkin — uni asos qilib oling.</p>
 <ul class="hm-tl">${CHECKS.map(c=>{const now=w>=c[0]&&w<=c[1],past=w>c[1];return`<li class="${now?'now':past?'past':''}"><span class="w">${c[0]}${c[1]!=c[0]?'–'+c[1]:''} hafta${s?`<br><span class="muted tiny" style="font-weight:400">${esc(fshort(addD(s,c[0]*7)))}${c[1]!=c[0]?' – '+esc(fshort(addD(s,c[1]*7+6))):''}</span>`:''}</span><span><b>${esc(c[2])}</b>${now?' <span class="tag acc">hozir</span>':''}<br><span class="small muted">${esc(c[3])}</span></span></li>`}).join('')}</ul>
 ${s?'<div class="row" style="margin-top:12px"><button type="button" class="ghost sm" data-a="ccopy">Jadvalni sanalar bilan nusxalash</button></div>':'<p class="small">Sanalar bilan ko‘rish uchun avval Kalkulyatorda tug‘ish sanasini saqlang.</p>'}`}

/* ---------- Harakatlar (tepinish) hisoblagichi ---------- */
function vKick(){const k=st.kick,n=k?k.times.length:0,L=st.kicks.slice().sort((a,b)=>b.s-a.s),done=L.filter(x=>x.n>=10),avg=done.length?done.reduce((a,x)=>a+(x.e-x.s),0)/done.length:0;
 return`<p class="muted small" style="margin-top:0">Odatda 28-haftadan boshlab, chaqaloq faol bo‘lgan vaqtda (masalan, ovqatdan keyin) yonboshlab yotib sanash tavsiya etiladi. Har bir tepish, aylanish yoki siljishni bosing; 10 ta harakatga ketgan vaqt yoziladi.</p>
 <div style="text-align:center"><div class="hm-cnt" aria-live="polite" id="hm-kc">${n} / 10</div><div class="hm-dots" aria-hidden="true">${Array.from({length:10},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div><div class="muted" id="hm-kt">${k?'Vaqt: '+clock(Date.now()-k.s):'Sanash boshlanmagan'}</div>
 <button type="button" class="hm-btn${k?' on':''}" data-a="kick">${k?'Harakat!<small>bosing yoki Probel</small>':'Sanashni boshlash<small>Probel tugmasi ham ishlaydi</small>'}</button>
 ${k?`<div class="row" style="justify-content:center"><button type="button" class="ghost sm" data-a="kundo" ${n?'':'disabled'}>Oxirgisini olib tashlash</button><button type="button" class="ghost sm" data-a="kstop">Yakunlash</button><button type="button" class="danger sm" data-a="kcancel">Bekor qilish</button></div>`:''}</div>
 <div class="hm-alert small" style="margin-top:14px;border-color:var(--warn);background:color-mix(in srgb,var(--warn) 8%,transparent)">Umumiy tavsiya: 2 soat ichida 10 ta harakat sezilmasa yoki harakatlar odatdagidan sezilarli kamaysa, kutib o‘tirmasdan shifokoringizga murojaat qiling.</div>
 <h3>Tarix</h3>${L.length?`<p class="small muted">10 ta harakatga o‘rtacha: ${done.length?esc(fmtDur(avg/1000)):'—'}</p><div class="scroll"><table><thead><tr><th>Sana</th><th>Boshlanish</th><th class="n">Harakat</th><th class="n">Davomiylik</th><th></th></tr></thead><tbody>${L.slice(0,40).map(x=>`<tr><td>${esc(fshort(new Date(x.s)))}</td><td>${hm(x.s)}</td><td class="n">${x.n}</td><td class="n">${esc(fmtDur((x.e-x.s)/1000))}</td><td><button type="button" class="x" data-a="kdel" data-id="${x.id}" aria-label="O‘chirish">×</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Hali sanash yozuvlari yo‘q.</div>'}`}
function kickTap(){if(!st.kick){st.kick={s:Date.now(),times:[]};save();render();return}st.kick.times.push(Date.now());if(st.kick.times.length>=10){kickStop();return}save();render()}
function kickStop(){const k=st.kick;if(!k)return;if(!k.times.length){st.kick=null;save();render();return}const e=k.times[k.times.length-1],x={id:uid(),s:k.s,e,n:k.times.length};st.kicks.push(x);st.kick=null;save();render();
 toast(x.n>=10?`10 ta harakat — ${fmtDur((e-k.s)/1000)} ichida. Saqlandi.`:`${x.n} ta harakat saqlandi`)}

/* ---------- To‘lg‘oq taymeri ---------- */
function vCon(){const a=st.conA,L=st.con.slice().sort((x,y)=>y.s-x.s),now=Date.now(),R=check511(st.con,now),last=L[0];
 return`<p class="muted small" style="margin-top:0">To‘lg‘oq boshlanganda <b>Boshlandi</b>, tugaganda <b>Tugadi</b> tugmasini bosing. Davomiylik va oraliq (bir to‘lg‘oq boshidan keyingisi boshigacha) avtomatik hisoblanadi.</p>
 <div style="text-align:center"><div class="hm-cnt" id="hm-ct" aria-live="off">${a?clock(now-a.s):last?clock(now-last.s):'00:00'}</div><div class="muted small" id="hm-cst">${a?'To‘lg‘oq davom etmoqda':last?'Oxirgi to‘lg‘oq boshidan beri':'Hali yozuv yo‘q'}</div>
 <button type="button" class="hm-btn${a?' on':''}" data-a="con">${a?'Tugadi<small>bosing yoki Probel</small>':'Boshlandi<small>Probel tugmasi ham ishlaydi</small>'}</button>
 ${a?'<button type="button" class="ghost sm" data-a="conx">Bekor qilish</button>':''}</div>
 <div class="hm-st"><div class="stat"><small>So‘nggi 1 soatda</small><b>${R.n} ta</b></div><div class="stat"><small>O‘rtacha davomiylik</small><b>${R.n?esc(fmtDur(R.avgDur)):'—'}</b></div><div class="stat"><small>O‘rtacha oraliq</small><b>${R.avgInt?esc(fmtDur(R.avgInt)):'—'}</b></div></div>
 ${R.ok?`<div class="hm-alert" role="alert"><b>5-1-1 qoidasiga mos keldi:</b> to‘lg‘oqlar taxminan har 5 daqiqada yoki tez-tez, har biri 1 daqiqa va undan uzoq, kamida 1 soat davom etmoqda. Shifokoringiz yoki tug‘ruqxonaga qo‘ng‘iroq qiling.</div>`
 :`<p class="small muted">Umumiy mo‘ljal (5-1-1): to‘lg‘oqlar har 5 daqiqada, har biri 1 daqiqa davom etib, 1 soat davomida takrorlansa — shifokor yoki tug‘ruqxonaga murojaat qilish vaqti. Suv ketsa, qon ketsa yoki kuchli og‘riq bo‘lsa — darhol murojaat qiling. Shifokoringiz boshqacha ko‘rsatma bergan bo‘lsa, unga amal qiling.</p>`}
 <div class="row between"><h3>Yozuvlar</h3>${L.length?'<div class="row tight"><button type="button" class="ghost sm" data-a="concopy">Nusxalash</button><button type="button" class="danger sm" data-a="conclr">Tozalash</button></div>':''}</div>
 ${L.length?`<div class="scroll"><table><thead><tr><th>Boshlanish</th><th class="n">Davomiylik</th><th class="n">Oraliq</th><th></th></tr></thead><tbody>${conRows(L).slice(0,40).map(r=>`<tr><td>${esc(fshort(new Date(r.s)))} ${hm(r.s)}</td><td class="n">${r.e?esc(fmtDur((r.e-r.s)/1000)):'…'}</td><td class="n">${r.int?esc(fmtDur(r.int/1000)):'—'}</td><td><button type="button" class="x" data-a="cdel" data-id="${r.id}" aria-label="O‘chirish">×</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Yozuvlar yo‘q.</div>'}`}
function conRows(L){const asc=L.slice().sort((a,b)=>a.s-b.s);return asc.map((c,i)=>({...c,int:i?c.s-asc[i-1].s:0})).reverse()}
function conText(){return'To‘lg‘oqlar\n'+conRows(st.con).map(r=>`${fshort(new Date(r.s))} ${hm(r.s)} — davomiylik ${r.e?fmtDur((r.e-r.s)/1000):'…'}, oraliq ${r.int?fmtDur(r.int/1000):'—'}`).join('\n')}

/* ---------- Vazn ---------- */
function vWeight(){const W=st.wt,b=bmiOf(+W.pre,+W.h),R=wgRange(b,W.tw),p=st.preg,L=W.log.slice().sort((a,c)=>a.d.localeCompare(c.d));
 const last=L[L.length-1],g=p&&last?ga(p.start,last.d):null,gain=last&&+W.pre?last.kg-W.pre:null,ex=g&&R?wgExpect(g.w+g.d/7,R):null;
 let msg='';if(ex&&gain!=null){msg=gain<ex[0]-0.3?'tavsiya etilgan oraliqdan biroz past':gain>ex[1]+0.3?'tavsiya etilgan oraliqdan biroz yuqori':'tavsiya etilgan oraliqda'}
 return`<div class="grid g2"><div class="box stack"><h3 style="margin:0">Homiladorlikdan oldingi ko‘rsatkichlar</h3>
 <div class="grid"><label class="f">Vazn, kg<input id="hm-pre" type="number" inputmode="decimal" min="30" max="200" step="0.1" value="${esc(W.pre)}"></label><label class="f">Bo‘y, sm<input id="hm-h" type="number" inputmode="numeric" min="120" max="210" value="${esc(W.h)}"></label></div>
 <label class="ck"><input type="checkbox" id="hm-tw" ${W.tw?'checked':''}>Egizaklar</label>
 ${b>0?`<div class="card"><div class="muted small">Tana massasi indeksi (TMI)</div><b style="font-size:22px">${esc(num(b,1))}</b> — ${esc(R.cat)}<br>${R.lo!=null?`<span>Butun homiladorlik uchun tavsiya: <b>${esc(num(R.lo,1))}–${esc(num(R.hi,1))} kg</b>${W.tw?'':`; 2–3-trimestrda haftasiga ~${esc(num(R.rate[0],2))}–${esc(num(R.rate[1],2))} kg`}</span>`:'<span class="small">Egizaklar va vazn yetishmasligida umumiy tavsiya yo‘q — shifokor individual belgilaydi.</span>'}</div>`:'<p class="muted small" style="margin:0">Tavsiya etilgan oraliqni ko‘rish uchun vazn va bo‘yni kiriting.</p>'}
 <p class="muted tiny" style="margin:0">Oraliqlar AQSh Tibbiyot instituti (IOM, 2009) umumiy tavsiyalariga asoslangan. Shaxsiy me’yorni shifokoringiz belgilaydi.</p></div>
 <div class="box stack"><h3 style="margin:0">Vaznni yozish</h3><div class="grid"><label class="f">Sana<input id="hm-wd" type="date" value="${today()}" max="${today()}"></label><label class="f">Vazn, kg<input id="hm-wk" type="number" inputmode="decimal" min="30" max="250" step="0.1" placeholder="${esc(last?last.kg:W.pre||'')}"></label></div><button type="button" data-a="wadd">Qo‘shish</button>
 ${last?`<div class="card small">Oxirgi: <b>${esc(num(last.kg,1))} kg</b> (${esc(fshort(pd(last.d)))})${gain!=null?` · ortish: <b>${gain>=0?'+':'−'}${esc(num(Math.abs(gain),1))} kg</b>`:''}${ex?`<br>${g.w}-haftada tavsiya: ${esc(num(ex[0],1))}–${esc(num(ex[1],1))} kg — siz ${msg}.`:''}</div>`:''}</div></div>
 ${L.length&&p&&R&&R.lo!=null&&+W.pre?chartH(L,R):''}
 ${L.length?`<h3>Yozuvlar</h3><div class="scroll"><table><thead><tr><th>Sana</th><th>Muddat</th><th class="n">Vazn</th><th class="n">Ortish</th><th></th></tr></thead><tbody>${L.slice().reverse().map(x=>{const gg=p?ga(p.start,x.d):null;return`<tr><td>${esc(fshort(pd(x.d)))} ${pd(x.d).getFullYear()}</td><td>${gg&&gg.days>=0?esc(gg.w+' h '+gg.d+' k'):'—'}</td><td class="n">${esc(num(x.kg,1))} kg</td><td class="n">${+W.pre?(x.kg-W.pre>=0?'+':'−')+esc(num(Math.abs(x.kg-W.pre),1)):'—'}</td><td><button type="button" class="x" data-a="wdel" data-id="${x.id}" aria-label="O‘chirish">×</button></td></tr>`}).join('')}</tbody></table></div>`:''}`}
function chartH(L,R){const X=w=>30+w/42*360,maxY=Math.max(R.hi+2,...L.map(x=>x.kg-st.wt.pre+1)),minY=Math.min(-2,...L.map(x=>x.kg-st.wt.pre-1)),Y=v=>190-(v-minY)/(maxY-minY)*170;
 let up='',dn='';for(let w=0;w<=42;w+=1){const e=wgExpect(w,R);up+=`${X(w).toFixed(1)},${Y(e[1]).toFixed(1)} `;dn=`${X(w).toFixed(1)},${Y(e[0]).toFixed(1)} `+dn}
 const pts=L.map(x=>{const g=ga(st.preg.start,x.d);return g.days>=0?[X(g.days/7),Y(x.kg-st.wt.pre)]:null}).filter(Boolean);
 const grid=[0,10,20,30,40].map(w=>`<line x1="${X(w)}" x2="${X(w)}" y1="15" y2="190" stroke="var(--line)"/><text x="${X(w)}" y="204" text-anchor="middle">${w} h</text>`).join('')+[0,5,10,15,20].filter(v=>v<=maxY&&v>=minY).map(v=>`<line x1="30" x2="390" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)" stroke-dasharray="2 3"/><text x="24" y="${Y(v)+3}" text-anchor="end">${v}</text>`).join('');
 return`<h3>Vazn ortishi grafigi</h3><svg class="hm-ch" viewBox="0 0 400 210" role="img" aria-label="Vazn ortishi va tavsiya etilgan oraliq">${grid}<polygon points="${up}${dn}" fill="color-mix(in srgb,var(--ok) 20%,transparent)" stroke="var(--ok)" stroke-width="1"/>
 ${pts.length>1?`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#d63384" stroke-width="2"/>`:''}${pts.map(p=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" fill="#d63384"/>`).join('')}</svg>
 <p class="muted tiny">Yashil soha — tavsiya etilgan oraliq (kg, homiladorlikdan oldingi vaznga nisbatan); pushti nuqtalar — sizning yozuvlaringiz.</p>`}

/* ---------- Qaydlar ---------- */
const NTAGS={savol:'Shifokorga savol',his:'His-tuyg‘u',tahlil:'Tahlil natijasi',xarid:'Xarid',boshqa:'Boshqa'};
function vNotes(){const u=st.ui,L=st.notes.filter(n=>!u.ntag||n.tag==u.ntag).sort((a,b)=>b.at-a.at);
 return`<div class="box stack"><textarea id="hm-nt" placeholder="Masalan: keyingi ko‘rikda so‘raladigan savollar, UTT natijalari, yangi his-tuyg‘ular…" style="min-height:90px" aria-label="Qayd matni"></textarea><div class="row"><select id="hm-ntag" aria-label="Qayd turi" style="flex:0 1 220px">${Object.entries(NTAGS).map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select><button type="button" data-a="nadd">Saqlash</button></div></div>
 <div class="chips" style="margin:14px 0">${[['','Hammasi']].concat(Object.entries(NTAGS)).map(([k,l])=>`<button type="button" class="chip${u.ntag==k?' on':''}" data-a="ntag" data-k="${k}">${l} <small class="muted">${k?st.notes.filter(n=>n.tag==k).length:st.notes.length}</small></button>`).join('')}</div>
 <div class="stack">${L.map(n=>{const g=st.preg?ga(st.preg.start,ds(new Date(n.at))):null;return`<div class="hm-note"><div class="row between"><span class="small muted">${esc(fdate(new Date(n.at)))} ${hm(n.at)}${g&&g.days>=0&&g.w<43?' · '+esc(g.w+' h '+g.d+' k'):''} · <span class="tag">${esc(NTAGS[n.tag]||'Boshqa')}</span></span><span class="row tight">${n.tag=='savol'?`<button type="button" class="ghost sm" data-a="ndone" data-id="${n.id}" aria-pressed="${!!n.done}">${n.done?'Javob olindi':'Javob olinmadi'}</button>`:''}<button type="button" class="x" data-a="ndel" data-id="${n.id}" aria-label="O‘chirish">×</button></span></div><p${n.done?' style="text-decoration:line-through;opacity:.7"':''}>${esc(n.t)}</p></div>`}).join('')||'<div class="empty">Qaydlar yo‘q.</div>'}</div>
 ${st.notes.some(n=>n.tag=='savol'&&!n.done)?'<div class="row" style="margin-top:12px"><button type="button" class="ghost sm" data-a="qcopy">Shifokorga savollarni nusxalash</button></div>':''}`}

/* ---------- Sikl va ovulyatsiya ---------- */
function vCycle(){const c=st.cyc,ok=valid(c.last);let out='';
 if(ok){const C=cycleCalc(c.last,c.len,c.per,4,today()),t=today(),nx=C.find(x=>x.next>t)||C[0],cc=C[0];
  const kind=dayKind(C,t),kt={p:'hayz kunlari',f:'unumdor kunlar',o:'taxminiy ovulyatsiya kuni'}[kind];
  const m0=new Date(pd(t).getFullYear(),pd(t).getMonth(),1),months=[m0,addM(m0,1)];
  out=`<div class="hm-st"><div class="stat hi"><small>Keyingi hayz (taxminan)</small><b>${esc(fshort(pd(nx.next)))}</b></div><div class="stat"><small>Ovulyatsiya</small><b>${esc(fshort(pd(cc.ov>=t?cc.ov:C[1].ov)))}</b></div><div class="stat"><small>Unumdor oyna</small><b>${esc(fshort(pd(cc.f2>=t?cc.f1:C[1].f1)))} – ${esc(fshort(pd(cc.f2>=t?cc.f2:C[1].f2)))}</b></div><div class="stat"><small>Bugun</small><b style="font-size:18px">${kt?esc(cap(kt)):'Sikl kuni '+(dayDiff(pd(cc.start),pd(t))+1)}</b></div></div>
  <div class="grid g2">${months.map(m=>calH(m,C)).join('')}</div>
  <div class="hm-lg"><span><i style="background:color-mix(in srgb,var(--bad) 70%,var(--soft))"></i>Hayz (taxminiy)</span><span><i style="background:color-mix(in srgb,var(--ok) 30%,var(--soft))"></i>Unumdor kunlar</span><span><i style="background:var(--ok)"></i>Ovulyatsiya</span></div>
  <h3>Keyingi sikllar</h3><div class="scroll"><table><thead><tr><th>Hayz</th><th>Unumdor oyna</th><th>Ovulyatsiya</th></tr></thead><tbody>${C.map(x=>`<tr><td>${esc(fshort(pd(x.start)))}</td><td>${esc(fshort(pd(x.f1)))} – ${esc(fshort(pd(x.f2)))}</td><td>${esc(fshort(pd(x.ov)))}</td></tr>`).join('')}</tbody></table></div>
  <div class="row" style="margin-top:12px"><button type="button" class="ghost sm" data-a="cyc2preg">Shu hayz bo‘yicha tug‘ish sanasini hisoblash</button></div>`}
 return`<div class="box stack"><h3 style="margin:0">Rejalashtirish uchun sikl kalkulyatori</h3><div class="grid"><label class="f">Oxirgi hayzning 1-kuni<input id="hm-cl" type="date" value="${esc(c.last)}" max="${today()}"></label><label class="f">Sikl davomiyligi, kun<input id="hm-clen" type="number" inputmode="numeric" min="20" max="45" value="${esc(c.len)}"></label><label class="f">Hayz davomiyligi, kun<input id="hm-cper" type="number" inputmode="numeric" min="2" max="10" value="${esc(c.per)}"></label></div></div>
 ${ok?out:'<div class="empty" style="margin-top:14px">Oxirgi hayz sanasini kiriting — keyingi hayz, ovulyatsiya va unumdor kunlar hisoblanadi.</div>'}
 <p class="muted tiny" style="margin-top:14px">Hisob ovulyatsiya keyingi hayzdan taxminan 14 kun oldin bo‘lishiga asoslangan. Sikl tartibsiz bo‘lsa, aniqlik past bo‘ladi. Bu usul homiladorlikdan himoyalanish vositasi emas.</p>`}
function calH(m,C){const dim=new Date(m.getFullYear(),m.getMonth()+1,0).getDate(),lead=(m.getDay()+6)%7,t=today();let h=['Du','Se','Ch','Pa','Ju','Sh','Ya'].map(x=>`<span class="h">${x}</span>`).join('')+'<span class="e"></span>'.repeat(lead);
 for(let i=1;i<=dim;i++){const d=ds(new Date(m.getFullYear(),m.getMonth(),i)),k=dayKind(C,d);h+=`<span class="${k}${d==t?' td':''}">${i}</span>`}
 return`<div><b>${cap(OYLAR[m.getMonth()])} ${m.getFullYear()}</b><div class="hm-cal" style="margin-top:6px">${h}</div></div>`}

/* ---------- takt (faqat ilova ko‘rinib turganda) ---------- */
function tick(){if(!el||el.hidden)return;const now=Date.now();
 if(st.ui.tab=='harakat'&&st.kick){const t=$('hm-kt');if(t)t.textContent='Vaqt: '+clock(now-st.kick.s)}
 if(st.ui.tab=='tolgoq'){const t=$('hm-ct'),last=st.con.slice().sort((a,b)=>b.s-a.s)[0];if(t)t.textContent=st.conA?clock(now-st.conA.s):last?clock(now-last.s):'00:00'}}
function tickSync(){const need=el&&!el.hidden&&((st.ui.tab=='harakat'&&st.kick)||(st.ui.tab=='tolgoq'&&(st.conA||st.con.length)));if(need&&!tickT)tickT=setInterval(tick,1000);else if(!need&&tickT){clearInterval(tickT);tickT=null}}

/* ---------- hodisalar ---------- */
function conToggle(){if(st.conA){st.con.push({id:uid(),s:st.conA.s,e:Date.now()});st.conA=null}else st.conA={s:Date.now()};save();render()}
async function onClick(e){const u=st.ui;const tb=e.target.closest('#hm-tabs [data-tab]');if(tb){u.tab=tb.dataset.tab;save();render();return}
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id;
 if(a=='meth'){st.calc.m=b.dataset.m;save();render();return}
 if(a=='ivd'){st.calc.ivd=+b.dataset.d;save();render();return}
 if(a=='psave'){const r=calcFrom(st.calc);if(r.err){toast(r.err);return}const old=st.preg;st.preg=Object.assign({m:st.calc.m},r);save();render();toast(old?'Yangilandi':'Kuzatish boshlandi — omad tilaymiz!',old?{undo:()=>{st.preg=old;save();render()}}:undefined);return}
 if(a=='pdel'){if(!await confirmBox('Homiladorlik kuzatuvi (sana) o‘chirilsinmi? Harakat, to‘lg‘oq, vazn va qaydlar saqlanadi.','O‘chirish',true))return;const old=st.preg;st.preg=null;save();render();toast('O‘chirildi',{undo:()=>{st.preg=old;save();render()}});return}
 if(a=='pcopy'){const p=st.preg,g=cur();copy([`Taxminiy tug‘ish sanasi: ${dt(p.due)}`,g&&g.days>=0?`Hozirgi muddat: ${wkTxt(g)} (${TRI[triOf(g.w)]})`:'',`Taxminiy urug‘lanish: ${dt(p.conc||ds(addD(pd(p.start),14)))}`,`Hisoblash usuli: ${METH[p.m]||'—'}`,'Bu taxminiy hisob; shifokor ko‘rsatmasi asosiy.'].filter(Boolean).join('\n'),b);return}
 if(a=='towk'||a=='wk'){u.wk=+b.dataset.w;if(a=='towk')u.tab='hafta';save();render();return}
 if(a=='ccopy'){const s=pd(st.preg.start);copy('Tekshiruvlar (umumiy jadval):\n'+CHECKS.map(c=>`${c[0]}${c[1]!=c[0]?'–'+c[1]:''} h (${fshort(addD(s,c[0]*7))}${c[1]!=c[0]?' – '+fshort(addD(s,c[1]*7+6)):''}): ${c[2]}`).join('\n'),b);return}
 if(a=='kick'){kickTap();return}
 if(a=='kundo'){if(st.kick&&st.kick.times.length){st.kick.times.pop();save();render()}return}
 if(a=='kstop'){kickStop();return}
 if(a=='kcancel'){const old=st.kick;st.kick=null;save();render();toast('Sanash bekor qilindi',{undo:()=>{st.kick=old;save();render()}});return}
 if(a=='kdel'){const i=st.kicks.findIndex(x=>x.id==id),x=st.kicks[i];if(i<0)return;st.kicks.splice(i,1);save();render();toast('O‘chirildi',{undo:()=>{st.kicks.splice(i,0,x);save();render()}});return}
 if(a=='con'){conToggle();return}
 if(a=='conx'){st.conA=null;save();render();return}
 if(a=='cdel'){const i=st.con.findIndex(x=>x.id==id),x=st.con[i];if(i<0)return;st.con.splice(i,1);save();render();toast('O‘chirildi',{undo:()=>{st.con.splice(i,0,x);save();render()}});return}
 if(a=='conclr'){if(!await confirmBox('Barcha to‘lg‘oq yozuvlari o‘chirilsinmi?','Tozalash',true))return;const old=st.con;st.con=[];st.conA=null;save();render();toast('Tozalandi',{undo:()=>{st.con=old;save();render()}});return}
 if(a=='concopy'){copy(conText(),b);return}
 if(a=='wadd'){const d=($('hm-wd')||{}).value||today(),kg=pnum(($('hm-wk')||{}).value);if(!valid(d)||!(kg>=30&&kg<=250)){toast('Sana va vaznni (30–250 kg) kiriting');return}const ex=st.wt.log.find(x=>x.d==d);if(ex)ex.kg=Math.round(kg*10)/10;else st.wt.log.push({id:uid(),d,kg:Math.round(kg*10)/10});save();render();toast(ex?'Shu kungi vazn yangilandi':'Vazn yozildi');return}
 if(a=='wdel'){const i=st.wt.log.findIndex(x=>x.id==id),x=st.wt.log[i];if(i<0)return;st.wt.log.splice(i,1);save();render();toast('O‘chirildi',{undo:()=>{st.wt.log.splice(i,0,x);save();render()}});return}
 if(a=='nadd'){const t=(($('hm-nt')||{}).value||'').trim();if(!t){toast('Qayd matnini yozing');return}st.notes.push({id:uid(),at:Date.now(),t,tag:($('hm-ntag')||{}).value||'boshqa',done:false});save();render();toast('Qayd saqlandi');return}
 if(a=='ntag'){u.ntag=b.dataset.k||'';save();render();return}
 if(a=='ndone'){const n=st.notes.find(x=>x.id==id);if(n){n.done=!n.done;save();render()}return}
 if(a=='ndel'){const i=st.notes.findIndex(x=>x.id==id),n=st.notes[i];if(i<0)return;st.notes.splice(i,1);save();render();toast('Qayd o‘chirildi',{undo:()=>{st.notes.splice(i,0,n);save();render()}});return}
 if(a=='qcopy'){copy('Shifokorga savollar:\n'+st.notes.filter(n=>n.tag=='savol'&&!n.done).sort((x,y)=>x.at-y.at).map((n,i)=>`${i+1}. ${n.t}`).join('\n'),b);return}
 if(a=='cyc2preg'){Object.assign(st.calc,{m:'lmp',lmp:st.cyc.last,cyc:st.cyc.len});u.tab='hisob';save();render();return}}
function onChange(e){const T=e.target,c=st.calc,W=st.wt,y=st.cyc;
 const map={'hm-lmp':'lmp','hm-cyc':'cyc','hm-conc':'conc','hm-ivf':'ivf','hm-usd':'usd','hm-usw':'usw','hm-usdd':'usdd'};
 if(map[T.id]){c[map[T.id]]=T.value;save();const r=$('hm-res');if(r)r.innerHTML=resH();return}
 if(T.id=='hm-pre'||T.id=='hm-h'){const v=pnum(T.value);W[T.id=='hm-pre'?'pre':'h']=isNaN(v)?'':v;save();render();return}
 if(T.id=='hm-tw'){W.tw=T.checked;save();render();return}
 if(T.id=='hm-cl'){y.last=T.value;save();render();return}
 if(T.id=='hm-clen'||T.id=='hm-cper'){const v=Math.round(pnum(T.value)),k=T.id=='hm-clen'?'len':'per',ok=k=='len'?v>=20&&v<=45:v>=2&&v<=10;if(ok){y[k]=v;save();render()}else toast(k=='len'?'Sikl 20–45 kun bo‘lsin':'Hayz 2–10 kun bo‘lsin');return}}
function onInput(e){const T=e.target;const map={'hm-cyc':'cyc','hm-usw':'usw','hm-usdd':'usdd'};if(map[T.id]){st.calc[map[T.id]]=T.value;save();const r=$('hm-res');if(r)r.innerHTML=resH()}}
/* Probel: Harakatlar bo‘limida — harakatni sanash, To‘lg‘oq bo‘limida — boshlash/tugatish.
   Faqat ilova ko‘rinib turganda, oyna ochiq bo‘lmaganda va matn yozilmayotganda ishlaydi. */
document.addEventListener('keydown',e=>{if(!el||el.hidden||!st||document.querySelector('.modal'))return;const t=e.target||{};if(/INPUT|TEXTAREA|SELECT|BUTTON/.test(t.tagName||'')||t.isContentEditable)return;
 if(e.key!=' '&&e.code!='Space')return;if(st.ui.tab=='harakat'){e.preventDefault();kickTap()}else if(st.ui.tab=='tolgoq'){e.preventDefault();conToggle()}});

FI.app('homila',{
 init(sec){init(sec)},
 onShow(){if(!el)return;st=load();render()},
 /* soniya takti faqat ilova ko‘rinib turganda ishlaydi; sanash holati vaqt belgilari bilan saqlanadi, shuning uchun qaytganda davom etadi */
 onHide(){clearInterval(tickT);tickT=null},
 summary(){const s=load();if(!s.preg)return{value:'—',label:'Taxminiy tug‘ish sanasini hisoblang'};const g=ga(s.preg.start,today()),left=dayDiff(pd(today()),pd(s.preg.due));
  if(g.days<0)return{value:'—',label:'Sana: '+fshort(pd(s.preg.due))};
  return{value:g.w+' h '+g.d+' k',label:`Taxminiy sana: ${fshort(pd(s.preg.due))} · `+(left>=0?left+' kun qoldi':'muddat o‘tdi')}},
 _t:{dueFromLmp,dueFromConc,dueFromIvf,dueFromUsg,startOf,calcFrom,ga,triOf,bmiOf,wgRange,wgExpect,check511,cycleCalc,dayKind,fmtDur,WK,CHECKS}
});
})();
