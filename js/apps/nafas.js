/* ====== Nafas va xotirjamlik ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,dayDiff,num,uid,OYLAR,HKs,fdate,fshort,toast,modal,confirmBox,copy}=FI;
const K='nafas';
/* naqshlar: kalit, nomi, [olish, ushlash, chiqarish, ushlash], izoh */
const PAT=[
 ['478','4-7-8 — uyqu oldidan',[4,7,8,0],'Burun orqali 4 soniya nafas oling, 7 soniya ushlang, og‘iz orqali 8 soniya sekin chiqaring. Uxlashdan oldin va hayajonda qulay. Boshida 4 sikldan oshirmang.'],
 ['kvadrat','Kvadrat — 4-4-4-4',[4,4,4,4],'Olish, ushlash, chiqarish, ushlash — har biri 4 soniya. Diqqatni jamlash va stressni pasaytirish uchun.'],
 ['tinch','4-6 — tinchlanish',[4,0,6,0],'Chiqarish olishdan uzunroq — asab tizimi tinchlanadi. Har qanday vaziyatda, istalgan vaqt.'],
 ['muvozanat','5-5 — muvozanat',[5,0,5,0],'Teng olish va chiqarish. Bir tekis, sokin ritm.'],
 ['rezonans','Rezonans — 5,5-5,5',[5.5,0,5.5,0],'Daqiqasiga taxminan 5,5 marta nafas. Uzoqroq (5–15 daqiqa) mashq uchun.'],
 ['uchburchak','Uchburchak — 4-4-4',[4,4,4,0],'Olish, ushlash, chiqarish. Kvadratning yengilroq turi.'],
 ['custom','O‘zim sozlayman',null,'To‘rt bosqich uzunligini o‘zingiz belgilang. 0 — bosqich o‘tkazib yuboriladi.']];
const patOf=k=>PAT.find(p=>p[0]==k)||PAT[0];
const PH={in:{n:'Nafas oling',s:'burun orqali, sekin',c:'var(--info)'},h1:{n:'Ushlab turing',s:'yelkalar bo‘sh',c:'var(--warn)'},out:{n:'Nafas chiqaring',s:'sekin, to‘liq',c:'var(--ok)'},h2:{n:'Ushlab turing',s:'xotirjam kuting',c:'var(--warn)'}};
const PHK=['in','h1','out','h2'];
const MOOD=['','Juda yomon','Yomon','O‘rtacha','Yaxshi','Juda yaxshi'];
const MOODC=['','#c62828','#b7791f','#6b7280','#1f8a4c','#1d6fb8'];
const SHAPES=[['doira','Doira'],['kvadrat','Kvadrat'],['ustun','Ustun']];
const TONES=[['qongiroq','Qo‘ng‘iroq'],['yumshoq','Yumshoq'],['past','Past ohang']];
/* tinchlantiruvchi mashqlar: kalit, nomi, qadam (soniya), izoh, qadamlar [sarlavha, matn] */
const EX={
 g:{n:'5-4-3-2-1 — hozirga qaytish',step:40,d:'Hayajon yoki xavotir paytida diqqatni sezgilarga qaratib, “hozir va shu yerda”ga qaytaradi.',steps:[
  ['5 narsani ko‘ring','Atrofga qarang va ko‘zingizga tushgan 5 ta narsani ichingizda nomlang: rangi, shakli, qayerda turgani.'],
  ['4 narsani his qiling','Tanangizga tegib turgan 4 narsani sezing: kiyim matosi, stul, oyoq ostidagi pol, havoning iliqligi.'],
  ['3 tovushni eshiting','Quloq soling: uzoqdagi va yaqindagi 3 ta tovushni ajrating — soat, shamol, mashina, o‘z nafasingiz.'],
  ['2 hidni his qiling','2 ta hidni toping. Sezilmasa — yoqtirgan hidlaringizni eslang: choy, non, yomg‘irdan keyingi tuproq.'],
  ['1 ta’mni his qiling','Og‘zingizdagi ta’mni sezing yoki bir qultum suv iching. Shoshilmang.'],
  ['Chuqur nafas','Bir marta sekin chuqur nafas oling va undan ham sekinroq chiqaring. Siz shu yerdasiz, hozir xavfsizsiz.']]},
 b:{n:'Tana bo‘ylab diqqat (body scan)',step:25,d:'Diqqatni tananing har bir qismiga navbat bilan qaratib, taranglikni bo‘shatish. Uyqu oldidan qulay.',steps:[
  ['Qulay joylashing','O‘tiring yoki yoting. Ko‘zingizni yuming yoki nigohni pastga qarating. Bir necha marta sekin nafas oling.'],
  ['Oyoq barmoqlari','Oyoq barmoqlaringizni his qiling. Iliqmi, sovuqmi? Hech narsani o‘zgartirmang — faqat kuzating.'],
  ['Oyoq panjalari va tovon','Tovon va panjalardagi bosimni sezing. Nafas chiqarganda ular og‘irlashib, bo‘shashayotganini tasavvur qiling.'],
  ['Boldirlar va tizzalar','Boldirdagi mushaklarni sezing. Taranglik bo‘lsa, nafas chiqarish bilan qo‘yib yuboring.'],
  ['Sonlar va bel','Sonlar va belning tayanchga tegib turgan joyini sezing. Og‘irlikni yerga topshiring.'],
  ['Qorin','Nafas olganda qorin ko‘tarilishi, chiqarganda tushishini kuzating.'],
  ['Ko‘krak va yurak','Ko‘krak qafasining kengayishini his qiling. Yurak urishini sezsangiz — shunchaki kuzating.'],
  ['Qo‘llar','Barmoqlar, kaftlar, bilaklar. Qo‘llar og‘ir va iliq bo‘lib bormoqda.'],
  ['Yelkalar va bo‘yin','Ko‘pchilik tarangligi shu yerda yig‘iladi. Yelkalarni quloqdan pastga tushiring, bo‘yinni bo‘shating.'],
  ['Yuz','Jag‘ni bo‘shating, tishlar tegmasin. Qosh, peshona va ko‘z atrofi yumshasin.'],
  ['Bosh tepasi','Butun boshingizni his qiling. Endi butun tanani birga, bir butun sifatida sezing.'],
  ['Yakun','Bir necha marta chuqur nafas oling. Barmoqlarni qimirlating, shoshilmasdan ko‘zingizni oching.']]},
 p:{n:'Mushaklarni bo‘shatish (navbatma-navbat)',step:15,d:'Har bir mushak guruhini 5 soniya taranglab, 10 soniya bo‘shatish. Farqni his qilish — asosiy maqsad.',steps:[
  ['Mushtlar','Ikkala mushtni qattiq siqing… endi qo‘yib yuboring va bo‘shashishni sezing.'],
  ['Bilaklar','Bilakni bukib, mushakni taranglang… bo‘shating.'],
  ['Yelkalar','Yelkalarni quloqqa qarab ko‘taring… tushiring, og‘irligini his qiling.'],
  ['Peshona','Qoshlarni yuqoriga ko‘taring… bo‘shating, peshona silliqlansin.'],
  ['Ko‘z va yonoqlar','Ko‘zni qattiq yuming… bo‘shating.'],
  ['Jag‘','Tishlarni yengil qising… jag‘ni bo‘shating, og‘iz biroz ochilsin.'],
  ['Bo‘yin','Iyakni ko‘krakka yaqinlashtiring… asta qaytaring.'],
  ['Ko‘krak va kuraklar','Kuraklarni bir-biriga yaqinlashtiring… bo‘shating.'],
  ['Qorin','Qorin mushaklarini taranglang… bo‘shating, nafas erkin bo‘lsin.'],
  ['Sonlar','Sonlarni taranglang… bo‘shating.'],
  ['Boldirlar','Oyoq uchini o‘zingizga torting… bo‘shating.'],
  ['Oyoq panjalari','Barmoqlarni pastga bukiring… bo‘shating. Butun tana og‘ir va iliq.']]}};
const KINDN={n:'Nafas',g:'5-4-3-2-1',b:'Tana bo‘ylab',p:'Mushaklar'};

/* ---------- sof funksiyalar ---------- */
const clampN=(v,a,b,d)=>{const x=parseFloat(String(v).replace(',','.'));return isNaN(x)?d:Math.max(a,Math.min(b,Math.round(x*2)/2))};
function arrOf(s){const p=patOf(s.pat);if(p[2])return p[2].slice();const c=s.custom||{};return[clampN(c.in,1,30,4),clampN(c.h1,0,30,0),clampN(c.out,1,30,6),clampN(c.h2,0,30,0)]}
function phases(arr){return PHK.map((k,i)=>({k,sec:+arr[i]||0})).filter(p=>p.sec>0)}
/* reja: bosqichlar, sikl uzunligi, sikllar soni, umumiy soniya */
function plan(arr,mode,min,cyc){const P=phases(arr);const cl=P.reduce((s,p)=>s+p.sec,0);if(!cl)return null;const n=mode=='cyc'?Math.max(1,Math.round(+cyc||1)):Math.max(1,Math.round((+min||1)*60/cl));return{P,cl,n,total:n*cl}}
/* t soniyada qaysi bosqich */
function at(pl,t){if(t<0)t=0;if(t>=pl.total-1e-9)return{done:true,cycle:pl.n,pi:pl.P.length-1,k:pl.P[pl.P.length-1].k,left:0,frac:1,el:pl.total,remain:0};
 const c=Math.floor(t/pl.cl+1e-9);let r=t-c*pl.cl;for(let i=0;i<pl.P.length;i++){const p=pl.P[i];if(r<p.sec-1e-9)return{done:false,cycle:c,pi:i,k:p.k,sec:p.sec,el:r,left:p.sec-r,frac:r/p.sec,remain:pl.total-t};r-=p.sec}
 return{done:false,cycle:c,pi:pl.P.length-1,k:pl.P[pl.P.length-1].k,sec:pl.P[pl.P.length-1].sec,el:pl.P[pl.P.length-1].sec,left:0,frac:1,remain:pl.total-t}}
/* bosqichdagi shakl kattaligi (0,45–1) */
const LO=.45;
function scaleAt(k,frac){frac=Math.max(0,Math.min(1,frac||0));return k=='in'?LO+(1-LO)*frac:k=='out'?1-(1-LO)*frac:k=='h1'?1:LO}
const bpm=arr=>{const c=arr.reduce((a,b)=>a+(+b||0),0);return c?60/c:0};
const fmt=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+pad(s%60)};
const minT=s=>s<60?Math.round(s)+' soniya':num(s/60,s<600?1:0)+' daqiqa';
/* statistika */
function stats(log,T){T=T||new Date();const td=ds(T);const days={};log.forEach(e=>{days[e.d]=(days[e.d]||0)+(+e.sec||0)});
 let streak=0;let d=new Date(T.getFullYear(),T.getMonth(),T.getDate());if(!days[ds(d)])d=addD(d,-1);while(days[ds(d)]){streak++;d=addD(d,-1)}
 const keys=Object.keys(days).sort();let best=0,run=0,prev=null;keys.forEach(k=>{run=prev&&dayDiff(pd(prev),pd(k))==1?run+1:1;best=Math.max(best,run);prev=k});
 const week=[];for(let i=6;i>=0;i--){const x=addD(T,-i);week.push([ds(x),days[ds(x)]||0])}
 const weeks=[];const mon=addD(T,-((T.getDay()+6)%7));for(let w=7;w>=0;w--){const a=addD(mon,-7*w);let s=0;for(let i=0;i<7;i++)s+=days[ds(addD(a,i))]||0;weeks.push([ds(a),s])}
 const md=log.filter(e=>e.mb>0&&e.ma>0);const avgD=md.length?md.reduce((s,e)=>s+(e.ma-e.mb),0)/md.length:null;
 const byP={};log.forEach(e=>{const k=e.k=='n'?(e.pat||'?'):e.k;const o=byP[k]=byP[k]||{n:0,sec:0,dn:0,ds:0,name:e.k=='n'?(e.name||patOf(e.pat)[1]):KINDN[e.k]};o.n++;o.sec+=+e.sec||0;if(e.mb>0&&e.ma>0){o.dn++;o.ds+=e.ma-e.mb}});
 return{today:days[td]||0,streak,best,n:log.length,sec:log.reduce((s,e)=>s+(+e.sec||0),0),week,weeks,avgD,md:md.length,byP,activeDays:keys.length}}

/* ---------- ma’lumot ---------- */
function base(){return{v:1,pat:'tinch',custom:{in:4,h1:2,out:6,h2:0},mode:'min',min:3,cyc:6,shape:'doira',snd:true,tone:'qongiroq',vol:45,vib:true,prep:true,goal:5,mb:0,log:[],ex:{k:'g',step:0,auto:true},ui:{tab:'nafas',jf:''}}}
function seed(){const s=base();const T=new Date();const E=(ago,t,k,pat,sec,mb,ma,note)=>{const p=patOf(pat);s.log.push({id:uid(),d:ds(addD(T,-ago)),t,k,pat:k=='n'?pat:'',name:k=='n'?p[1]:EX[k].n,sec,cyc:k=='n'?Math.round(sec/p[2].reduce((a,b)=>a+b,0)):0,mb,ma,note:note||'',sample:true})};
 E(6,'22:40','n','478',114,2,4,'Uyqudan oldin');E(5,'08:10','n','kvadrat',192,3,4,'');E(4,'13:30','g','',240,2,3,'Ish joyida, majlisdan oldin');E(3,'22:15','n','478',95,3,4,'');E(2,'18:05','n','rezonans',330,2,4,'Charchoq kamaydi');E(1,'21:50','b','',300,3,5,'');E(1,'09:00','n','tinch',180,3,4,'');
 return s}
function fix(s){const b=base();if(!s||typeof s!='object')return b;if(!Array.isArray(s.log))s.log=[];s.log=s.log.filter(e=>e&&e.d).map(e=>Object.assign({id:uid(),k:'n',sec:0,mb:0,ma:0,note:''},e));
 if(!PAT.some(p=>p[0]==s.pat))s.pat=b.pat;s.custom=Object.assign(b.custom,s.custom||{});s.ex=Object.assign(b.ex,s.ex||{});if(!EX[s.ex.k])s.ex.k='g';s.ui=Object.assign(b.ui,s.ui||{});
 ['mode','min','cyc','shape','snd','tone','vol','vib','prep','goal','mb'].forEach(k=>{if(s[k]==null)s[k]=b[k]});return s}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=seed();S.set(K,n);return n}

/* ---------- ovoz, tebranish, ekran ---------- */
let ac=null,master=null,wake=null;
function ensureAC(){try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C();master=ac.createGain();master.connect(ac.destination)}if(ac.state=='suspended')ac.resume()}catch(e){return null}return ac}
function tone(f1,f2,dur,type,g){if(!ac||ac.state=='closed'||!st||!st.snd)return;const v=Math.max(0,Math.min(1,(+st.vol||0)/100))*.22*(g||1);if(v<=0)return;try{const t=ac.currentTime+.02;const o=ac.createOscillator(),a=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f1,t);if(f2&&f2!=f1)o.frequency.exponentialRampToValueAtTime(f2,t+dur*.9);
 a.gain.setValueAtTime(0.0001,t);a.gain.exponentialRampToValueAtTime(v,t+Math.min(.25,dur/3));a.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(a);a.connect(master);o.start(t);o.stop(t+dur+.05)}catch(e){}}
function cue(k){const tn=st.tone;const base=tn=='past'?196:tn=='yumshoq'?262:392;const ty=tn=='yumshoq'?'triangle':'sine';
 if(k=='in')tone(base,base*1.5,.9,ty);else if(k=='out')tone(base*1.5,base,.9,ty);else if(k=='end'){tone(base*1.5,0,1.4,'sine');setTimeout(()=>tone(base*2,0,1.6,'sine',.8),380)}else tone(base*1.25,0,.35,'sine',.7)}
function vib(k){if(!st||!st.vib)return;try{if(navigator.vibrate)navigator.vibrate(k=='in'?[70]:k=='out'?[35,60,35]:k=='end'?[120,80,120]:[25])}catch(e){}}
async function wakeOn(){try{if(!wake&&navigator.wakeLock&&!document.hidden){wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>{wake=null})}}catch(e){wake=null}}
function wakeOff(){try{if(wake)wake.release()}catch(e){}wake=null}
const reduced=()=>{try{return document.documentElement.classList.contains('nomotion')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}};

/* ---------- ilova holati ---------- */
let st,el,vis=false;
let run=null,tmr=null;   /* nafas mashqi */
let gx=null,gtmr=null;   /* tinchlantiruvchi mashq */
const save=()=>S.set(K,st);
const snap=()=>JSON.stringify(st);
const undoT=(m,sn)=>toast(m,{undo:()=>{st=fix(JSON.parse(sn));save();render()}});
const TABS=[['nafas','Nafas mashqi'],['tinch','Tinchlanish'],['jurnal','Jurnal'],['stat','Statistika'],['haqida','Yo‘riqnoma']];
const DISC=`<p class="nf-disc" role="note"><b>Tibbiy vosita emas.</b> Mashqlar umumiy tinchlanish uchun. Bosh aylansa yoki nafas yetishmasa — to‘xtating va odatdagidek nafas oling. Homiladorlik, yurak, bosim yoki nafas yo‘li kasalliklarida nafasni ushlab turish mashqlaridan oldin shifokor bilan maslahatlashing.</p>`;

const CSS=`<style>
#nafas .nf-tabs{margin-bottom:14px;overflow-x:auto;max-width:100%;flex-wrap:nowrap}#nafas .nf-tabs button{flex:none}
#nafas .nf-main{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px;align-items:start}
#nafas .nf-stage{border-radius:20px;background:radial-gradient(circle at 50% 45%,color-mix(in srgb,var(--ph,var(--info)) 10%,var(--card)),var(--soft));border:1px solid var(--line);padding:16px;display:flex;flex-direction:column;align-items:center;gap:10px;min-height:400px;justify-content:center;text-align:center}
#nafas .nf-wrap{position:relative;width:min(280px,72vw);aspect-ratio:1;display:grid;place-items:center}
#nafas .nf-ring{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
#nafas .nf-ring circle{fill:none;stroke-width:4}
#nafas .nf-shape{width:78%;height:78%;border-radius:50%;background:radial-gradient(circle at 40% 35%,color-mix(in srgb,var(--ph,var(--info)) 55%,#fff),var(--ph,var(--info)));opacity:.88;transform:scale(.45);box-shadow:0 0 40px color-mix(in srgb,var(--ph,var(--info)) 40%,transparent);will-change:transform}
#nafas .nf-shape.kvadrat{border-radius:22%}
#nafas .nf-shape.ustun{width:34%;border-radius:18px;transform-origin:50% 100%;transform:scaleY(.45)}
#nafas .nf-in{position:absolute;inset:0;display:grid;place-items:center;align-content:center;pointer-events:none;color:var(--ink)}
#nafas .nf-ph{font-size:clamp(20px,4vw,26px);font-weight:700;line-height:1.15}
#nafas .nf-n{font-size:clamp(44px,10vw,64px);font-weight:700;line-height:1;font-variant-numeric:tabular-nums}
#nafas .nf-sub{font-size:13px;color:var(--mut)}
#nafas .nf-meta{display:flex;flex-wrap:wrap;gap:6px 16px;justify-content:center;font-size:14px;color:var(--mut)}
#nafas .nf-meta b{color:var(--ink)}
#nafas .nf-ctl{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
#nafas .nf-ctl button{min-width:120px}
#nafas .nf-txt{display:none;font-size:15px}
html.nomotion #nafas .nf-shape{transition:none!important;transform:none!important;opacity:.18}
html.nomotion #nafas .nf-txt{display:block}
@media(prefers-reduced-motion:reduce){#nafas .nf-shape{transition:none!important;transform:none!important;opacity:.18}#nafas .nf-txt{display:block}}
#nafas .nf-pats{display:grid;gap:6px}
#nafas .nf-pat{display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 10px;align-items:start;text-align:left;background:var(--soft);color:var(--ink);font-weight:400;border-radius:12px;padding:8px 12px;white-space:normal;border:2px solid transparent;min-height:0}
#nafas .nf-pat:hover{background:var(--soft2)}
#nafas .nf-pat.on{border-color:var(--acc);background:var(--accs)}
#nafas .nf-pat b{font-weight:600}#nafas .nf-pat small{grid-column:2;color:var(--mut);font-size:12.5px}
#nafas .nf-pat .r{width:18px;height:18px;border-radius:50%;border:2px solid var(--mut);margin-top:3px}#nafas .nf-pat.on .r{border:6px solid var(--acc)}
#nafas .nf-cust{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:8px}
#nafas .nf-cust label{font-size:12.5px}
#nafas .nf-set{display:grid;gap:10px}
#nafas .nf-set .srow2{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px}
#nafas .nf-set .srow2>span{min-width:110px;font-size:14px;color:var(--mut)}
#nafas .nf-set input.sm{width:84px}
#nafas .nf-mood{display:flex;flex-wrap:wrap;gap:6px}
#nafas .nf-mood button{min-width:44px;padding:6px 10px}
#nafas .nf-mood button.on{background:var(--mc,var(--acc));color:#fff}
#nafas .nf-disc{font-size:13px;color:var(--mut);background:var(--soft);border-radius:12px;padding:10px 12px;margin:14px 0 0;border-left:4px solid var(--warn)}
#nafas .nf-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px;margin-bottom:14px}
#nafas .nf-st .stat b{display:block;font-size:clamp(18px,2.4vw,24px)}#nafas .nf-st .stat small{display:block;color:var(--mut)}
#nafas .nf-cols{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;align-items:end;height:170px;padding:8px 0 0}
#nafas .nf-cols div{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:4px;font-size:12px;color:var(--mut)}
#nafas .nf-cols i{display:block;width:70%;max-width:40px;border-radius:8px 8px 3px 3px;background:var(--acc);min-height:3px}
#nafas .nf-cols i.g{background:var(--ok)}#nafas .nf-cols div.td{color:var(--ink);font-weight:700}
#nafas .nf-goal{position:relative}
#nafas .nf-lg{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
#nafas .nf-lg small{display:block;color:var(--mut);font-size:13px}
#nafas .nf-lg .ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--soft);font-weight:700;font-size:13px;color:var(--acc2)}
#nafas .nf-md{display:inline-flex;align-items:center;gap:4px;font-size:13px}
#nafas .nf-md i{width:10px;height:10px;border-radius:50%;background:var(--mc);display:inline-block}
#nafas .nf-b{display:inline-block;border-radius:20px;padding:1px 9px;font-size:12px;font-weight:600;background:var(--soft2);color:var(--mut);white-space:nowrap}
#nafas .nf-ex{border-radius:18px;background:var(--soft);padding:18px;text-align:center;display:grid;gap:10px;justify-items:center}
#nafas .nf-ex h3{margin:0;font-size:clamp(22px,4vw,30px)}
#nafas .nf-ex p{margin:0;max-width:560px;font-size:16px}
#nafas .nf-steps{display:flex;flex-wrap:wrap;gap:5px;justify-content:center}
#nafas .nf-steps i{width:10px;height:10px;border-radius:50%;background:var(--soft2);border:1px solid var(--line)}
#nafas .nf-steps i.d{background:var(--ok)}#nafas .nf-steps i.c{background:var(--acc);border-color:var(--acc)}
#nafas .nf-exl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:10px;margin-bottom:12px}
#nafas .nf-exl button{text-align:left;white-space:normal;font-weight:400;background:var(--soft);color:var(--ink);border:2px solid transparent;border-radius:14px;padding:10px 12px;display:block;min-height:0}
#nafas .nf-exl button.on{border-color:var(--acc);background:var(--accs)}#nafas .nf-exl button b{display:block}#nafas .nf-exl small{color:var(--mut)}
.nf-mf .nf-mood{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 12px}.nf-mf .nf-mood label{display:inline-flex;align-items:center;gap:4px;background:var(--soft);border-radius:10px;padding:6px 10px;cursor:pointer;font-size:14px}
.nf-mf textarea{width:100%;min-height:70px}
@media(max-width:760px){#nafas .nf-main{grid-template-columns:minmax(0,1fr)}#nafas .nf-stage{min-height:340px}}
@media(max-width:420px){#nafas .nf-cust{grid-template-columns:repeat(2,minmax(0,1fr))}#nafas .nf-ctl button{min-width:0;flex:1 1 120px}#nafas .nf-lg{grid-template-columns:auto minmax(0,1fr)}#nafas .nf-lg .ac{grid-column:2}}
</style>`;

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Nafas va xotirjamlik</h2><p class="sub">Yo‘naltirilgan nafas mashqlari (4-7-8, kvadrat, tinchlanish), 5-4-3-2-1 va tana bo‘ylab diqqat mashqlari, kayfiyat jurnali va seriyalar.</p></div></div>
 <div class="seg nf-tabs" id="nf-tabs" role="tablist" aria-label="Bo‘limlar"></div><div id="nf-body" role="tabpanel"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);
 el.addEventListener('keydown',e=>{const b=e.target;if(!b||!b.closest||!b.closest('[role=tablist]'))return;if(e.key!='ArrowRight'&&e.key!='ArrowLeft')return;e.preventDefault();const i=TABS.findIndex(t=>t[0]==st.ui.tab);const n=TABS[(i+(e.key=='ArrowRight'?1:-1)+TABS.length)%TABS.length][0];setTab(n);const f=el.querySelector('[data-tab="'+n+'"]');if(f&&f.focus)f.focus()});
 render()}
function setTab(n){if(n==st.ui.tab)return;if(run&&n!='nafas')stopRun(false);if(gx&&n!='tinch')stopEx(false);st.ui.tab=n;save();render()}
function render(){if(!el)return;
 $('nf-tabs').innerHTML=TABS.map(([k,l])=>`<button type="button" role="tab" data-tab="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}" tabindex="${st.ui.tab==k?0:-1}">${l}</button>`).join('');
 $('nf-body').innerHTML=({nafas:vBreath,tinch:vEx,jurnal:vLog,stat:vStat,haqida:vGuide}[st.ui.tab]||vBreath)();
 if(st.ui.tab=='nafas')paint(true);if(st.ui.tab=='tinch')paintEx()}

/* ---------- Nafas mashqi ---------- */
const moodRow=(cur,a)=>`<div class="nf-mood" role="group" aria-label="Kayfiyat">${[1,2,3,4,5].map(i=>`<button type="button" class="ghost sm${cur==i?' on':''}" style="--mc:${MOODC[i]}" data-a="${a}" data-v="${i}" aria-pressed="${cur==i}" title="${MOOD[i]}">${i}</button>`).join('')}<span class="muted small" style="align-self:center">${cur?MOOD[cur]:'tanlanmagan'}</span></div>`;
function vBreath(){const arr=arrOf(st),pl=plan(arr,st.mode,st.min,st.cyc);const S2=stats(st.log);const p=patOf(st.pat);
 const ring=2*Math.PI*48;
 return`<div class="nf-main"><div><div class="nf-stage" id="nf-stage" style="--ph:var(--info)">
  <div class="nf-wrap"><svg class="nf-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" stroke="var(--soft2)"/><circle id="nf-rg" cx="50" cy="50" r="48" stroke="var(--acc)" stroke-dasharray="${ring.toFixed(1)}" stroke-dashoffset="${ring.toFixed(1)}" stroke-linecap="round"/></svg>
  <div class="nf-shape ${esc(st.shape)}" id="nf-shape"></div><div class="nf-in" aria-live="polite"><div class="nf-ph" id="nf-ph">Tayyor</div><div class="nf-n" id="nf-n">${pl?fmt(pl.total):'—'}</div><div class="nf-sub" id="nf-sub">${esc(p[1])}</div></div></div>
  <div class="nf-txt" id="nf-txt" aria-hidden="true"></div>
  <div class="nf-meta"><span>Sikl: <b id="nf-cy">${pl?'0 / '+pl.n:'—'}</b></span><span>Qoldi: <b id="nf-tot">${pl?fmt(pl.total):'—'}</b></span><span>Ritm: <b>${arr.map(x=>num(x)).join('-')}</b></span></div>
  <div class="nf-ctl" id="nf-ctl"></div>
  <div class="muted tiny">Tugmalar: <kbd>Space</kbd> boshlash / pauza, <kbd>Esc</kbd> to‘xtatish</div></div>
  <div class="box" style="margin-top:12px"><b>Hozirgi kayfiyatingiz</b> <span class="muted small">(ixtiyoriy, mashqdan oldin)</span>${moodRow(st.mb,'mb')}</div></div>
 <div class="stack"><div><h3 style="margin-top:0">Naqsh</h3><div class="nf-pats" role="radiogroup" aria-label="Nafas naqshi">${PAT.map(x=>`<button type="button" role="radio" aria-checked="${st.pat==x[0]}" class="nf-pat${st.pat==x[0]?' on':''}" data-a="pat" data-v="${x[0]}"${run?' disabled':''}><span class="r" aria-hidden="true"></span><b>${esc(x[1])}</b><small>${esc(x[3])}</small></button>`).join('')}</div>
  ${st.pat=='custom'?`<div class="nf-cust">${PHK.map((k,i)=>`<label class="f" for="nf-c-${k}">${['Olish','Ushlash','Chiqarish','Ushlash'][i]}, s<input id="nf-c-${k}" data-c="${k}" inputmode="decimal" value="${esc(st.custom[k])}" autocomplete="off"${run?' disabled':''}></label>`).join('')}</div>`:''}</div>
  <div class="box nf-set"><div class="srow2"><span>Davomiylik</span><div class="seg" role="group" aria-label="Davomiylik turi"><button type="button" data-a="mode" data-v="min" class="${st.mode=='min'?'on':''}" aria-pressed="${st.mode=='min'}">Daqiqa</button><button type="button" data-a="mode" data-v="cyc" class="${st.mode=='cyc'?'on':''}" aria-pressed="${st.mode=='cyc'}">Sikl</button></div></div>
   <div class="srow2"><span>${st.mode=='min'?'Daqiqa':'Sikllar soni'}</span><div class="chips">${(st.mode=='min'?[1,2,3,5,10,15]:[3,4,6,8,10,20]).map(v=>`<button type="button" class="chip${(st.mode=='min'?st.min:st.cyc)==v?' on':''}" data-a="dur" data-v="${v}">${v}</button>`).join('')}</div><input class="sm" data-f="${st.mode=='min'?'min':'cyc'}" inputmode="numeric" value="${esc(st.mode=='min'?st.min:st.cyc)}" aria-label="${st.mode=='min'?'Daqiqa':'Sikllar soni'}" autocomplete="off"></div>
   <div class="srow2"><span>Jami</span><b>${pl?fmt(pl.total)+' · '+pl.n+' sikl · daqiqasiga '+num(bpm(arr),1)+' nafas':'bosqichlarni kiriting'}</b></div>
   <div class="srow2"><span>Shakl</span><div class="seg" role="group" aria-label="Shakl">${SHAPES.map(([k,n])=>`<button type="button" data-a="shape" data-v="${k}" class="${st.shape==k?'on':''}" aria-pressed="${st.shape==k}">${n}</button>`).join('')}</div></div>
   <div class="srow2"><span>Ovoz</span><label class="ck"><input type="checkbox" data-f="snd" ${st.snd?'checked':''}> Yoqilgan</label><select data-f="tone" aria-label="Ovoz turi">${TONES.map(([k,n])=>`<option value="${k}"${st.tone==k?' selected':''}>${n}</option>`).join('')}</select><input type="range" min="0" max="100" data-f="vol" value="${+st.vol}" aria-label="Ovoz balandligi" style="width:110px"></div>
   <div class="srow2"><span>Boshqa</span><label class="ck"><input type="checkbox" data-f="vib" ${st.vib?'checked':''}> Tebranish</label><label class="ck"><input type="checkbox" data-f="prep" ${st.prep?'checked':''}> 3 soniya tayyorlanish</label></div>
   <div class="srow2"><span>Kunlik maqsad</span><input class="sm" data-f="goal" inputmode="numeric" value="${esc(st.goal)}" aria-label="Kunlik maqsad, daqiqa" autocomplete="off"><span class="muted small" style="min-width:0">daqiqa · bugun ${minT(S2.today)}</span></div></div></div></div>
 ${DISC}`}
function ctlHtml(){if(!run)return`<button type="button" data-a="start">Boshlash</button>`;return`${run.paused?'<button type="button" data-a="resume">Davom etish</button>':'<button type="button" data-a="pause">Pauza</button>'}<button type="button" class="ghost" data-a="stop">To‘xtatish</button>`}
function elapsed(now){if(!run)return 0;const n=run.paused?run.pauseAt:now;return(n-run.start-run.pausedMs)/1000-(run.prep||0)}
function paint(full){if(!el||st.ui.tab!='nafas')return;const c=$('nf-ctl');if(full&&c)c.innerHTML=ctlHtml();if(!run){return}
 const t=elapsed(Date.now()),pl=run.pl;const ph=$('nf-ph'),n=$('nf-n'),sub=$('nf-sub'),cy=$('nf-cy'),tot=$('nf-tot'),rg=$('nf-rg'),sh=$('nf-shape'),stg=$('nf-stage'),tx=$('nf-txt');
 if(t<0){if(ph)ph.textContent='Tayyorlaning';if(n)n.textContent=String(Math.ceil(-t));if(sub)sub.textContent='qulay o‘tiring, yelkalarni bo‘shating';if(tx)tx.textContent='Tayyorlaning: '+Math.ceil(-t);return}
 const x=at(pl,t);if(x.done)return;const P=PH[x.k];
 if(ph)ph.textContent=P.n;if(n)n.textContent=String(Math.max(1,Math.ceil(x.left-1e-6)));if(sub)sub.textContent=run.paused?'pauza':P.s;
 if(cy)cy.textContent=(x.cycle+1)+' / '+pl.n;if(tot)tot.textContent=fmt(x.remain);
 if(tx)tx.textContent=P.n+': '+Math.max(1,Math.ceil(x.left-1e-6));
 if(rg){const L=2*Math.PI*48;rg.setAttribute('stroke-dashoffset',(L*(1-t/pl.total)).toFixed(1))}
 if(stg&&stg.style)stg.style.setProperty('--ph',P.c);
 const key=x.cycle+':'+x.pi;if(sh&&sh.style&&(full||key!=run.key||run.paused!=run.wasP)){run.key=key;run.wasP=run.paused;const tf=v=>st.shape=='ustun'?'scaleY('+v.toFixed(3)+')':'scale('+v.toFixed(3)+')';
  if(reduced()){sh.style.transition='none';sh.style.transform=tf(scaleAt(x.k,x.frac))}
  else if(run.paused){sh.style.transition='none';sh.style.transform=tf(scaleAt(x.k,x.frac))}
  else{sh.style.transition='transform '+Math.max(.05,x.left).toFixed(2)+'s ease-in-out';sh.style.transform=tf(scaleAt(x.k,1))}}}
function tick(){if(!run)return;const t=elapsed(Date.now());if(t<0){paint(false);return}const x=at(run.pl,t);
 if(x.done){finishRun(true);return}
 const key=x.cycle+':'+x.pi;if(key!=run.cueKey){run.cueKey=key;cue(x.k);vib(x.k)}paint(false)}
function startRun(){const arr=arrOf(st),pl=plan(arr,st.mode,st.min,st.cyc);if(!pl){toast('Nafas olish va chiqarish uzunligini kiriting');return}
 ensureAC();run={pl,arr,start:Date.now(),pausedMs:0,paused:false,prep:st.prep?3:0,key:'',cueKey:'',pat:st.pat,name:patOf(st.pat)[1]+(st.pat=='custom'?' ('+arr.join('-')+')':'')};
 wakeOn();clearInterval(tmr);tmr=setInterval(tick,100);render();paint(true)}
function pauseRun(){if(!run||run.paused)return;run.paused=true;run.pauseAt=Date.now();paint(true)}
function resumeRun(){if(!run||!run.paused)return;run.pausedMs+=Date.now()-run.pauseAt;run.paused=false;run.key='';ensureAC();paint(true)}
function stopRun(ask){if(!run)return;const t=Math.max(0,elapsed(Date.now()));const r=run;run=null;clearInterval(tmr);tmr=null;wakeOff();
 const sec=Math.min(r.pl.total,t);if(sec<15){if(ask)toast('Mashq to‘xtatildi (15 soniyadan qisqa — jurnalga yozilmadi)');if(vis&&el)render();return}
 const e=logIt('n',sec,Math.floor(sec/r.pl.cl),r.pat,r.name);if(vis&&el)render();if(ask)afterDlg(e,'Mashq to‘xtatildi')}
function finishRun(){if(!run)return;const r=run;run=null;clearInterval(tmr);tmr=null;wakeOff();cue('end');vib('end');
 const e=logIt('n',r.pl.total,r.pl.n,r.pat,r.name);if(vis&&el){render();afterDlg(e,'Mashq tugadi')}}
function logIt(k,sec,cyc,pat,name){const n=new Date();const e={id:uid(),d:ds(n),t:pad(n.getHours())+':'+pad(n.getMinutes()),k,pat:pat||'',name:name||'',sec:Math.round(sec),cyc:cyc||0,mb:+st.mb||0,ma:0,note:''};st.log.push(e);st.mb=0;save();return e}
function afterDlg(e,title){const body=`<div class="nf-mf"><p style="margin:0 0 6px">${esc(KINDN[e.k]||'')}: <b>${minT(e.sec)}</b>${e.cyc?' · '+e.cyc+' sikl':''}. Endi o‘zingizni qanday his qilyapsiz?</p>
 <div class="nf-mood" role="radiogroup" aria-label="Kayfiyat mashqdan keyin">${[1,2,3,4,5].map(i=>`<label><input type="radio" name="nf-ma" value="${i}"${i==4?' checked':''}> ${i} — ${MOOD[i]}</label>`).join('')}</div>
 <label class="f" for="nf-mn">Izoh (ixtiyoriy)<textarea id="nf-mn" placeholder="Masalan, yelkalar bo‘shashdi, uyqu keldi"></textarea></label>${e.mb?`<p class="muted small" style="margin:6px 0 0">Mashqdan oldin: ${e.mb} — ${MOOD[e.mb]}</p>`:''}</div>`;
 modal(title,body,[{label:'O‘tkazib yuborish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>{const r=m.querySelector('input[name="nf-ma"]:checked');return{ma:r?+r.value:0,note:(m.querySelector('#nf-mn').value||'').trim()}}}]).then(v=>{if(!v)return;const x=st.log.find(y=>y.id==e.id);if(!x)return;x.ma=v.ma;x.note=v.note;save();if(el&&vis)render();toast('Jurnalga yozildi')})}

/* ---------- Tinchlanish mashqlari ---------- */
function vEx(){const k=st.ex.k,E=EX[k];
 return`<div class="nf-exl" role="radiogroup" aria-label="Mashq turi">${Object.keys(EX).map(x=>`<button type="button" role="radio" aria-checked="${k==x}" class="${k==x?'on':''}" data-a="exk" data-v="${x}"${gx?' disabled':''}><b>${esc(EX[x].n)}</b><small>${EX[x].steps.length} qadam · ~${Math.round(EX[x].steps.length*(+st.ex['s_'+x]||EX[x].step)/60)} daqiqa. ${esc(EX[x].d)}</small></button>`).join('')}</div>
 <div class="nf-ex" id="nf-ex"></div>
 <div class="box nf-set" style="margin-top:12px"><div class="srow2"><span>Har qadam</span><div class="chips">${[10,15,20,30,40,60,90].map(v=>`<button type="button" class="chip${(+st.ex['s_'+k]||E.step)==v?' on':''}" data-a="exs" data-v="${v}">${v} s</button>`).join('')}</div></div>
 <div class="srow2"><span>O‘tish</span><label class="ck"><input type="checkbox" data-f="exauto" ${st.ex.auto?'checked':''}> Vaqt tugasa, keyingi qadamga avtomatik o‘tish</label></div>
 <div class="srow2"><span>Kayfiyat (oldin)</span>${moodRow(st.mb,'mb')}</div></div>
 <details style="margin-top:12px"><summary>Barcha qadamlar matni</summary><ol class="small">${E.steps.map(s=>`<li><b>${esc(s[0])}.</b> ${esc(s[1])}</li>`).join('')}</ol></details>${DISC}`}
const exStep=()=>+st.ex['s_'+(gx?gx.k:st.ex.k)]||EX[gx?gx.k:st.ex.k].step;
function exLeft(now){if(!gx)return 0;const n=gx.paused?gx.pauseAt:now;return Math.max(0,gx.dur-(n-gx.t0-gx.pausedMs)/1000)}
function paintEx(){const box=$('nf-ex');if(!box||st.ui.tab!='tinch')return;const k=gx?gx.k:st.ex.k,E=EX[k];
 if(!gx){box.innerHTML=`<h3>${esc(E.n)}</h3><p>${esc(E.d)}</p><p class="muted small">${E.steps.length} qadam, har biri ${exStep()} soniya. Matnni o‘qing va ko‘rsatmaga amal qiling — shoshilmang.</p><div class="nf-ctl"><button type="button" data-a="exstart">Boshlash</button></div>`;return}
 const s=E.steps[gx.i],left=exLeft(Date.now());
 box.innerHTML=`<div class="nf-steps" aria-hidden="true">${E.steps.map((_,i)=>`<i class="${i<gx.i?'d':i==gx.i?'c':''}"></i>`).join('')}</div><div class="muted small">${gx.i+1} / ${E.steps.length}-qadam</div><h3>${esc(s[0])}</h3><p>${esc(s[1])}</p>
 <div class="nf-n" id="nf-exn" aria-live="off">${fmt(left)}</div><div class="track" style="width:min(320px,80%)" aria-hidden="true"><i id="nf-exb" style="width:${Math.round((1-left/gx.dur)*100)}%;transition:none"></i></div>
 <div class="nf-ctl"><button type="button" class="ghost" data-a="exprev"${gx.i?'':' disabled'}>‹ Orqaga</button>${gx.paused?'<button type="button" data-a="exres">Davom etish</button>':'<button type="button" class="ghost" data-a="expause">Pauza</button>'}<button type="button" data-a="exnext">${gx.i==E.steps.length-1?'Yakunlash':'Keyingi ›'}</button><button type="button" class="ghost" data-a="exstop">To‘xtatish</button></div>`}
function exTick(){if(!gx||gx.paused)return;const left=exLeft(Date.now());const n=$('nf-exn'),b=$('nf-exb');if(n)n.textContent=fmt(left);if(b&&b.style)b.style.width=Math.round((1-left/gx.dur)*100)+'%';
 if(left<=0&&!gx.rang){gx.rang=true;cue('h1');vib('h1');if(st.ex.auto)exGo(1)}}
function exGo(d){if(!gx)return;const E=EX[gx.k];const ni=gx.i+d;gx.acc+=Math.min(gx.dur,(Date.now()-gx.t0-gx.pausedMs)/1000);if(ni>=E.steps.length){finishEx();return}if(ni<0)return;gx.i=ni;gx.t0=Date.now();gx.pausedMs=0;gx.paused=false;gx.rang=false;gx.dur=exStep();paintEx()}
function exPause(){if(gx&&!gx.paused){gx.paused=true;gx.pauseAt=Date.now();paintEx()}}
function exRes(){if(gx&&gx.paused){gx.pausedMs+=Date.now()-gx.pauseAt;gx.paused=false;ensureAC();paintEx()}}
function startEx(){ensureAC();gx={k:st.ex.k,i:0,t0:Date.now(),pausedMs:0,paused:false,dur:exStep(),acc:0,start:Date.now()};wakeOn();clearInterval(gtmr);gtmr=setInterval(exTick,250);render()}
function stopEx(ask){if(!gx)return;const g=gx;gx=null;clearInterval(gtmr);gtmr=null;wakeOff();const sec=g.acc+Math.min(g.dur,(Date.now()-g.t0-g.pausedMs)/1000);
 if(sec>=20){const e=logIt(g.k,sec,0,'',EX[g.k].n);if(vis&&el){render();if(ask)afterDlg(e,'Mashq to‘xtatildi')}}else{if(vis&&el)render();if(ask)toast('Mashq to‘xtatildi')}}
function finishEx(){if(!gx)return;const g=gx;gx=null;clearInterval(gtmr);gtmr=null;wakeOff();cue('end');vib('end');const e=logIt(g.k,g.acc,0,'',EX[g.k].n);if(vis&&el){render();afterDlg(e,'Mashq tugadi')}}

/* ---------- Jurnal ---------- */
function vLog(){const f=st.ui.jf||'';const L=st.log.filter(e=>!f||e.k==f).slice().sort((a,b)=>(b.d+b.t).localeCompare(a.d+a.t));const smp=st.log.some(e=>e.sample);
 const by={};L.forEach(e=>{(by[e.d]=by[e.d]||[]).push(e)});const td=today(),yd=ds(addD(new Date(),-1));
 const md=(v,l)=>v?`<span class="nf-md" style="--mc:${MOODC[v]}" title="${l}: ${MOOD[v]}"><i></i>${v}</span>`:'<span class="nf-md muted">—</span>';
 return`<div class="row between" style="margin-bottom:8px"><div class="seg" role="group" aria-label="Turi bo‘yicha">${[['','Hammasi']].concat(Object.entries(KINDN)).map(([k,n])=>`<button type="button" data-a="jf" data-v="${k}" class="${f==k?'on':''}" aria-pressed="${f==k}">${esc(n)}</button>`).join('')}</div>
 <div class="row tight"><button type="button" class="ghost sm" data-a="addlog">+ Qo‘lda yozish</button><button type="button" class="ghost sm" data-a="copylog"${st.log.length?'':' disabled'}>Nusxalash</button></div></div>
 ${smp?`<p class="muted small">Namuna yozuvlar ko‘rsatilgan. <button type="button" class="link" data-a="clrsample">Namunalarni o‘chirish</button></p>`:''}
 ${L.length?Object.keys(by).map(d=>`<h4 style="margin:14px 0 2px;color:var(--mut)">${d==td?'Bugun':d==yd?'Kecha':esc(fdate(pd(d),true))} · ${minT(by[d].reduce((s,e)=>s+e.sec,0))}</h4>${by[d].map(e=>`<div class="nf-lg"><span class="ic" aria-hidden="true">${esc(e.t||'')}</span><div><b>${esc(e.k=='n'?e.name||patOf(e.pat)[1]:EX[e.k]?EX[e.k].n:'Mashq')}</b>${e.sample?' <span class="nf-b">namuna</span>':''}<small>${minT(e.sec)}${e.cyc?' · '+e.cyc+' sikl':''} · kayfiyat ${md(e.mb,'Oldin')} → ${md(e.ma,'Keyin')}${e.mb&&e.ma?` <b class="${e.ma>e.mb?'ok':e.ma<e.mb?'bad':''}">${e.ma>e.mb?'+':''}${e.ma-e.mb}</b>`:''}</small>${e.note?`<small>${esc(e.note)}</small>`:''}</div>
  <div class="ac row tight"><button type="button" class="ghost sm" data-a="editlog" data-id="${e.id}" aria-label="Yozuvni tahrirlash">Tahrir</button><button type="button" class="x" data-a="dellog" data-id="${e.id}" aria-label="Yozuvni o‘chirish">×</button></div></div>`).join('')}`).join(''):'<div class="empty">Jurnal bo‘sh. Birinchi mashqni boshlang!</div>'}`}
function logText(){return st.log.slice().sort((a,b)=>(a.d+a.t).localeCompare(b.d+b.t)).map(e=>`${e.d} ${e.t} — ${e.k=='n'?e.name||patOf(e.pat)[1]:EX[e.k].n}, ${minT(e.sec)}${e.mb||e.ma?`, kayfiyat ${e.mb||'—'} → ${e.ma||'—'}`:''}${e.note?'. '+e.note:''}`).join('\n')}
async function editLog(e){const isNew=!e;const v=e?Object.assign({},e):{d:today(),t:pad(new Date().getHours())+':'+pad(new Date().getMinutes()),k:'n',pat:'tinch',min:'3',mb:'',ma:'',note:''};if(e)v.min=num(e.sec/60,1);
 const sel=(n,o,c)=>`<select name="${n}" id="nf-e-${n}">${o.map(([a,b])=>`<option value="${esc(a)}"${String(a)==String(c)?' selected':''}>${esc(b)}</option>`).join('')}</select>`;
 const mo=[['','—']].concat([1,2,3,4,5].map(i=>[i,i+' — '+MOOD[i]]));
 const body=`<div class="nf-mf" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px">
 <label class="f" for="nf-e-d">Sana<input type="date" name="d" id="nf-e-d" value="${esc(v.d)}"></label><label class="f" for="nf-e-t">Vaqt<input type="time" name="t" id="nf-e-t" value="${esc(v.t)}"></label>
 <label class="f" for="nf-e-k">Turi${sel('k',Object.entries(KINDN),v.k)}</label><label class="f" for="nf-e-pat">Naqsh (nafas uchun)${sel('pat',PAT.filter(p=>p[2]).map(p=>[p[0],p[1]]),v.pat||'tinch')}</label>
 <label class="f" for="nf-e-min">Davomiylik, daqiqa<input name="min" id="nf-e-min" inputmode="decimal" value="${esc(v.min)}" autocomplete="off"></label>
 <label class="f" for="nf-e-mb">Kayfiyat oldin${sel('mb',mo,v.mb||'')}</label><label class="f" for="nf-e-ma">Kayfiyat keyin${sel('ma',mo,v.ma||'')}</label>
 <label class="f" for="nf-e-note" style="grid-column:1/-1">Izoh<textarea name="note" id="nf-e-note">${esc(v.note)}</textarea></label></div>`;
 const r=await modal(isNew?'Mashqni qo‘lda yozish':'Yozuvni tahrirlash',body,(isNew?[]:[{label:'O‘chirish',value:'__del',cls:'danger'}]).concat([{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>{const o={};['d','t','k','pat','min','mb','ma','note'].forEach(k=>{const x=m.querySelector('[name="'+k+'"]');o[k]=x?String(x.value||'').trim():''});return o}}]),{enter:true});
 if(!r)return;const sn=snap();if(r=='__del'){st.log=st.log.filter(x=>x!==e);save();render();undoT('Yozuv o‘chirildi',sn);return}
 const mins=parseFloat(String(r.min).replace(',','.'));if(!r.d||!(mins>0)){toast('Sana va davomiylikni kiriting');return}
 const o={d:r.d,t:r.t||'00:00',k:r.k in KINDN?r.k:'n',sec:Math.round(Math.min(mins,600)*60),mb:+r.mb||0,ma:+r.ma||0,note:r.note};o.pat=o.k=='n'?r.pat:'';o.name=o.k=='n'?patOf(r.pat)[1]:EX[o.k].n;if(o.k=='n'){const p=patOf(r.pat);o.cyc=p[2]?Math.round(o.sec/p[2].reduce((a,b)=>a+b,0)):0}else o.cyc=0;
 if(isNew)st.log.push(Object.assign({id:uid()},o));else{Object.assign(e,o);delete e.sample}save();render();undoT(isNew?'Yozildi':'Saqlandi',sn)}

/* ---------- Statistika ---------- */
function vStat(){const s=stats(st.log,new Date());const g=Math.max(1,+st.goal||5)*60;const wm=Math.max(g,...s.week.map(x=>x[1]));const km=Math.max(1,...s.weeks.map(x=>x[1]));
 const P=Object.values(s.byP).sort((a,b)=>b.sec-a.sec);const td=today();
 const md=st.log.filter(e=>e.mb>0&&e.ma>0).slice(-14);
 return`<div class="nf-st"><div class="stat hi"><small>Bugun</small><b>${minT(s.today)}</b><small>maqsad: ${+st.goal||5} daqiqa · ${Math.min(100,Math.round(s.today/g*100))} %</small><div class="track" style="margin-top:6px" aria-hidden="true"><i style="width:${Math.min(100,Math.round(s.today/g*100))}%"></i></div></div>
 <div class="stat"><small>Seriya</small><b>${s.streak} kun</b><small>eng uzuni: ${s.best} kun</small></div>
 <div class="stat"><small>Jami mashqlar</small><b>${s.n}</b><small>${minT(s.sec)} · ${s.activeDays} kun</small></div>
 <div class="stat"><small>Kayfiyat o‘zgarishi</small><b class="${s.avgD>0?'ok':s.avgD<0?'bad':''}">${s.avgD==null?'—':(s.avgD>0?'+':'')+num(s.avgD,1)}</b><small>${s.md} ta baholangan mashq bo‘yicha</small></div></div>
 <div class="grid g2"><div class="box"><h3 style="margin-top:0">So‘nggi 7 kun (daqiqa)</h3><div class="nf-cols" role="img" aria-label="So‘nggi 7 kun: ${s.week.map(([d,v])=>fshort(pd(d))+' '+num(v/60,1)+' daqiqa').join(', ')}">${s.week.map(([d,v])=>{const D=pd(d);return`<div class="${d==td?'td':''}"><span>${v?num(v/60,1):''}</span><i class="${v>=g?'g':''}" style="height:${Math.round(v/wm*120)}px"></i><span>${HKs[D.getDay()]}</span></div>`}).join('')}</div><p class="muted tiny" style="margin:6px 0 0">Yashil — kunlik maqsad bajarilgan.</p></div>
 <div class="box"><h3 style="margin-top:0">Haftalar bo‘yicha</h3><div class="bars">${s.weeks.map(([d,v])=>`<div class="bar"><span>${esc(fshort(pd(d)))}</span><div><i style="width:${v/km*100}%"></i></div><span>${num(v/60,0)} daq</span></div>`).join('')}</div></div></div>
 <h3>Naqshlar bo‘yicha</h3>${P.length?`<div class="scroll"><table><tr><th>Mashq</th><th class="n">Soni</th><th class="n">Daqiqa</th><th class="n">Kayfiyat Δ</th></tr>${P.map(o=>`<tr><td>${esc(o.name)}</td><td class="n">${o.n}</td><td class="n">${num(o.sec/60,1)}</td><td class="n">${o.dn?(o.ds/o.dn>0?'+':'')+num(o.ds/o.dn,1):'—'}</td></tr>`).join('')}</table></div>`:'<div class="empty">Hali mashq yo‘q.</div>'}
 <h3>Kayfiyat: oldin → keyin</h3>${md.length?`<div class="bars">${md.map(e=>`<div class="bar"><span>${esc(fshort(pd(e.d)))} ${esc(e.t||'')}</span><div style="position:relative"><i style="width:${e.ma*20}%;background:${MOODC[e.ma]}"></i></div><span>${e.mb} → ${e.ma}</span></div>`).join('')}</div>`:'<p class="muted small">Mashqdan oldin va keyin kayfiyatni belgilasangiz, bu yerda farq ko‘rinadi.</p>'}`}

/* ---------- Yo‘riqnoma ---------- */
function vGuide(){return`<div class="grid g2"><div><h3 style="margin-top:0">Qanday bajariladi</h3><ol class="small"><li>Qulay o‘tiring, oyoqlar yerda, yelkalar bo‘sh. Yotib ham bajarish mumkin.</li><li>Nafasni iloji boricha burun orqali, qorin bilan oling — ko‘krak emas, qorin ko‘tarilsin.</li><li>Chiqarishni shoshirmang. Shakl kattalashsa — oling, kichraysa — chiqaring, to‘xtasa — ushlab turing.</li><li>Ushlab turish noqulay bo‘lsa, “4-6 tinchlanish” yoki “5-5 muvozanat”ni tanlang — ularda ushlash yo‘q.</li><li>Boshlash uchun 2–3 daqiqa yetarli. Har kuni bir vaqtda bajarish odatni mustahkamlaydi.</li></ol>
 <h3>Naqshlar</h3>${PAT.map(p=>`<p class="small" style="margin:6px 0"><b>${esc(p[1])}.</b> ${esc(p[3])}</p>`).join('')}</div>
 <div><h3 style="margin-top:0">Tinchlanish mashqlari</h3>${Object.values(EX).map(x=>`<p class="small" style="margin:6px 0"><b>${esc(x.n)}.</b> ${esc(x.d)}</p>`).join('')}
 <h3>Imkoniyatlar</h3><ul class="small"><li>Ekran mashq vaqtida o‘chmaydi (brauzer qo‘llasa).</li><li>Har bosqich almashganda yumshoq ovoz va tebranish (telefonlarda).</li><li>“Animatsiyalar” sozlamasi o‘chirilgan bo‘lsa, shakl harakatlanmaydi — faqat matn va raqamli sanoq ko‘rsatiladi.</li><li>Boshqa ilovaga o‘tsangiz, mashq to‘xtaydi va jurnalga yoziladi.</li><li>Ma’lumotlar faqat shu brauzerda saqlanadi.</li></ul>
 <h3>Qachon to‘xtatish kerak</h3><ul class="small"><li>Bosh aylanishi, quloq shang‘illashi, barmoqlar uvishishi — nafasni juda chuqur yoki tez olyapsiz. Odatdagidek nafas oling.</li><li>Ko‘krakda og‘riq yoki kuchli nafas qisishi bo‘lsa — darhol to‘xtating va shifokorga murojaat qiling.</li></ul></div></div>${DISC}`}

/* ---------- hodisalar ---------- */
function onClick(e){const b=e.target.closest('[data-a],[data-tab]');if(!b||b.disabled)return;
 if(b.dataset.tab&&!b.dataset.a){setTab(b.dataset.tab);return}
 const a=b.dataset.a,v=b.dataset.v;const sn=snap();
 switch(a){
 case 'start':startRun();break;case 'pause':pauseRun();break;case 'resume':resumeRun();break;case 'stop':stopRun(true);break;
 case 'pat':if(run)return;st.pat=v;save();render();break;
 case 'mode':st.mode=v;save();render();break;
 case 'dur':if(st.mode=='min')st.min=+v;else st.cyc=+v;save();render();break;
 case 'shape':st.shape=v;save();render();break;
 case 'mb':st.mb=st.mb==+v?0:+v;save();render();break;
 case 'exk':if(gx)return;st.ex.k=v;save();render();break;
 case 'exs':st.ex['s_'+st.ex.k]=+v;if(gx)gx.dur=+v;save();render();break;
 case 'exstart':startEx();break;case 'exnext':exGo(1);break;case 'exprev':exGo(-1);break;case 'exstop':stopEx(true);break;
 case 'expause':exPause();break;case 'exres':exRes();break;
 case 'jf':st.ui.jf=v;save();render();break;
 case 'copylog':copy(logText());break;
 case 'addlog':editLog(null);break;
 case 'editlog':{const x=st.log.find(y=>y.id==b.dataset.id);if(x)editLog(x);break}
 case 'dellog':{st.log=st.log.filter(y=>y.id!=b.dataset.id);save();render();undoT('Yozuv o‘chirildi',sn);break}
 case 'clrsample':{const n=st.log.filter(y=>y.sample).length;st.log=st.log.filter(y=>!y.sample);save();render();undoT(n+' ta namuna o‘chirildi',sn);break}
 }}
function onChange(e){const t=e.target,f=t.dataset&&t.dataset.f;
 if(t.dataset&&t.dataset.c){st.custom[t.dataset.c]=clampN(t.value,t.dataset.c=='in'||t.dataset.c=='out'?1:0,30,0);save();render();return}
 if(!f)return;
 if(f=='snd'||f=='vib'||f=='prep'){st[f]=!!t.checked;save();if(f=='snd'&&t.checked){ensureAC();cue('in')}if(f=='vib'&&t.checked)vib('in');return}
 if(f=='exauto'){st.ex.auto=!!t.checked;save();return}
 if(f=='tone'){st.tone=t.value;save();ensureAC();cue('in');return}
 if(f=='vol'){st.vol=+t.value||0;save();ensureAC();cue('h1');return}
 if(f=='min'||f=='cyc'||f=='goal'){const n=parseInt(String(t.value).replace(/\s/g,''),10);const mx=f=='min'?120:f=='cyc'?500:240;st[f]=isNaN(n)||n<1?(f=='goal'?5:1):Math.min(n,mx);save();render()}}
function onInput(e){const t=e.target;if(t.dataset&&t.dataset.f=='vol'){st.vol=+t.value||0;save()}}
function onKey(e){if(!vis||!el||el.hidden||document.querySelector('.modal,.pal'))return;const tg=e.target||{},tag=String(tg.tagName||'').toUpperCase();
 if(/^(INPUT|TEXTAREA|SELECT)$/.test(tag)||tg.isContentEditable||e.ctrlKey||e.metaKey||e.altKey)return;if(/^(BUTTON|A|SUMMARY)$/.test(tag)&&(e.key==' '||e.key=='Enter'))return;
 if(e.key==' '||e.code=='Space'){if(e.repeat)return;e.preventDefault();if(st.ui.tab=='nafas'){if(!run)startRun();else if(run.paused)resumeRun();else pauseRun()}else if(st.ui.tab=='tinch'){if(!gx)startEx();else if(gx.paused)exRes();else exPause()}}
 else if(e.key=='Escape'){if(run){e.preventDefault();stopRun(true)}else if(gx){e.preventDefault();stopEx(true)}}
 else if(e.key=='ArrowRight'&&gx&&st.ui.tab=='tinch'){e.preventDefault();exGo(1)}}
function onVis(){if(document.hidden)return;if(run||gx)wakeOn()}

FI.app(K,{
 init,
 onShow(){vis=true;if(!el)return;st=load();render();document.addEventListener('keydown',onKey);document.addEventListener('visibilitychange',onVis)},
 onHide(){vis=false;document.removeEventListener('keydown',onKey);document.removeEventListener('visibilitychange',onVis);stopRun(false);stopEx(false);wakeOff();if(ac&&ac.state=='running'){try{ac.suspend()}catch(e){}}},
 summary(){if(run)return{value:'Mashq davom etmoqda',label:run.name};const s=load(),x=stats(s.log,new Date());
  return x.today?{value:minT(x.today),label:'bugun · seriya '+x.streak+' kun · '+x.n+' mashq'}:{value:x.streak?x.streak+' kunlik seriya':x.n+' mashq',label:x.streak?'bugun hali mashq qilinmadi':'2–3 daqiqalik nafas mashqi'}},
 _t:{PAT,EX,arrOf,phases,plan,at,scaleAt,bpm,fmt,stats,seed,fix,clampN}
});
})();
