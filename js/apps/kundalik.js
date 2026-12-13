/* ====== Kundalik ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,addM,dayDiff,num,uid,OYLAR,HK,HKs,cap,fdate,fshort,PAL,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const KEY='kundalik';
const MOODS=['Belgilanmagan','Juda yomon','Yomon','O‘rtacha','Yaxshi','Ajoyib'];
const MC=['#8b9099','#c62828','#e8590c','#b7791f','#2b9348','#1d6fb8'];
const ENER=['Belgilanmagan','Juda past','Past','O‘rtacha','Yuqori','Juda yuqori'];
const WEA=[['quyosh','Quyoshli'],['bulut','Bulutli'],['yomgir','Yomg‘irli'],['qor','Qorli'],['shamol','Shamolli'],['issiq','Jazirama'],['sovuq','Sovuq'],['tuman','Tumanli']];
const DEFTAGS=['oila','ish','o‘qish','sport','do‘stlar','sayohat','kasallik','dam olish','kitob','ijod','uy ishlari','xarid'];
const PROMPTS=['Bugun sizni nima eng ko‘p quvontirdi?','Bugun nimani o‘rgandingiz?','Bugun kimga yordam berdingiz yoki kim sizga yordam berdi?','Agar bugunni qaytadan boshlasangiz, nimani boshqacha qilardingiz?','Hozir sizni nima tashvishlantiryapti va buni qanday yengillatish mumkin?','Bugungi kunning eng yaxshi lahzasi qaysi bo‘ldi?','Ertaga nimaga erishmoqchisiz?','So‘nggi paytda o‘zingizda qanday o‘zgarishni sezdingiz?','Kim bilan ko‘proq vaqt o‘tkazishni istardingiz?','Bugun o‘zingizga qanday g‘amxo‘rlik qildingiz?','Sizni nima ilhomlantiradi?','Qaysi odatingizdan voz kechmoqchisiz?','Bir yildan keyin o‘zingizni qayerda ko‘rasiz?','Bugun qaysi qo‘rquvingizni yengdingiz?','Yaqinda o‘qigan yoki eshitgan qaysi fikr yodingizda qoldi?','Bugun sizni nima charchatdi?','Qaysi kichik g‘alabangiz bilan faxrlanasiz?','Bolaligingizdan qaysi xotira bugun yodingizga tushdi?','O‘n yil oldingi o‘zingizga qanday maslahat bergan bo‘lardingiz?','Bugun vaqtingiz asosan nimaga ketdi?','Qaysi ishni uzoq vaqtdan beri orqaga surib kelyapsiz?','Bugun kimdan minnatdorsiz va nega?','Sizni nima tinchlantiradi?','Bu hafta o‘zingiz uchun nima qildingiz?','Qaysi orzuingizga bir qadam yaqinlashdingiz?','Bugun qanday his-tuyg‘ularni boshdan kechirdingiz?','Hayotingizda nimani soddalashtirish mumkin?','Bugun sizni nima kuldirdi?','Qaysi munosabatlaringizga ko‘proq e’tibor kerak?','Bugungi kunni uch so‘z bilan ta’riflang.','Ertangi kunni qanday boshlamoqchisiz?'];
const VIEWS=[['yoz','Yozish'],['lenta','Lenta'],['kal','Kalendar'],['stat','Statistika'],['soz','Sozlamalar']];
const HKM=['Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba','Yakshanba'];
const HKMs=['Du','Se','Ch','Pa','Ju','Sh','Ya'];

/* ---------- sof mantiq ---------- */
const hm=d=>pad(d.getHours())+':'+pad(d.getMinutes());
const words=s=>(String(s||'').match(/\S+/g)||[]).length;
const wdM=d=>(d.getDay()+6)%7;
const doy=d=>dayDiff(new Date(d.getFullYear(),0,1),d);
const okD=s=>typeof s=='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(pd(s));
const r1=x=>Math.round(x*10)/10;
function pinHash(p){let x=5381;for(const c of 'kd-pin:'+p)x=((x<<5)+x+c.charCodeAt(0))|0;return(x>>>0).toString(36)}
function isEmpty(e){return!e.mood&&!e.energy&&!e.text.trim()&&!e.tags.length&&!e.grat.some(g=>g.trim())&&e.sleep==null&&!e.weather&&!(e.pa||'').trim()}
function norm(e){const g=Array.isArray(e.grat)?e.grat.map(x=>String(x||'')):[];while(g.length<3)g.push('');
  const now=Date.now();return{id:e.id?String(e.id):uid(),date:okD(e.date)?e.date:today(),time:/^\d{2}:\d{2}$/.test(e.time)?e.time:'12:00',
    mood:Math.max(0,Math.min(5,Math.round(+e.mood||0))),energy:Math.max(0,Math.min(5,Math.round(+e.energy||0))),
    tags:Array.isArray(e.tags)?[...new Set(e.tags.map(t=>String(t).trim().toLowerCase()).filter(Boolean))]:[],text:String(e.text||''),grat:g.slice(0,3),
    sleep:e.sleep==null||e.sleep===''||isNaN(+e.sleep)?null:Math.max(0,Math.min(24,+e.sleep)),weather:WEA.some(w=>w[0]==e.weather)?e.weather:'',
    prompt:String(e.prompt||''),pa:String(e.pa||''),created:+e.created||now,updated:+e.updated||+e.created||now}}
const sortE=(a,b)=>a.date<b.date?-1:a.date>b.date?1:a.time<b.time?-1:a.time>b.time?1:0;
function byDate(list){const m={};list.forEach(e=>{(m[e.date]=m[e.date]||[]).push(e)});return m}
function dayMood(arr){const v=arr.filter(e=>e.mood).map(e=>e.mood);return v.length?v.reduce((a,b)=>a+b,0)/v.length:0}
function streaks(dates,t){const set=new Set(dates);let cur=0,d=pd(t);if(!set.has(ds(d)))d=addD(d,-1);while(set.has(ds(d))){cur++;d=addD(d,-1)}
  const s=[...set].sort();let best=0,run=0,prev=null;s.forEach(x=>{run=prev&&dayDiff(pd(prev),pd(x))==1?run+1:1;best=Math.max(best,run);prev=x});return{cur,best}}
function avg(a){return a.length?a.reduce((x,y)=>x+y,0)/a.length:0}
function stats(list,from,to){const L=list.filter(e=>(!from||e.date>=from)&&(!to||e.date<=to));const md=L.filter(e=>e.mood);const all=avg(md.map(e=>e.mood));
  const wd=[0,0,0,0,0,0,0].map(()=>[]);md.forEach(e=>wd[wdM(pd(e.date))].push(e.mood));
  const dist=[0,0,0,0,0,0];L.forEach(e=>dist[e.mood]++);
  const tg={};md.forEach(e=>e.tags.forEach(t=>(tg[t]=tg[t]||[]).push(e.mood)));
  const tags=Object.keys(tg).filter(t=>tg[t].length>=2).map(t=>({t,n:tg[t].length,a:avg(tg[t]),d:avg(tg[t])-all})).sort((a,b)=>b.d-a.d);
  const sl=L.filter(e=>e.sleep!=null&&e.mood);const good=sl.filter(e=>e.sleep>=7),bad=sl.filter(e=>e.sleep<7);
  const we={};md.forEach(e=>{if(e.weather)(we[e.weather]=we[e.weather]||[]).push(e.mood)});
  const en=L.filter(e=>e.energy);
  return{n:L.length,days:new Set(L.map(e=>e.date)).size,words:L.reduce((s,e)=>s+words(e.text)+words(e.pa)+e.grat.reduce((a,g)=>a+words(g),0),0),
    mood:all,energy:avg(en.map(e=>e.energy)),sleep:avg(L.filter(e=>e.sleep!=null).map(e=>e.sleep)),
    wd:wd.map(a=>({a:avg(a),n:a.length})),dist,tags,sleepGood:{a:avg(good.map(e=>e.mood)),n:good.length},sleepBad:{a:avg(bad.map(e=>e.mood)),n:bad.length},
    weather:WEA.filter(w=>we[w[0]]).map(w=>({k:w[0],l:w[1],a:avg(we[w[0]]),n:we[w[0]].length}))}}
function series(list,from,n){const m=byDate(list);const out=[];for(let i=0;i<n;i++){const d=ds(addD(pd(from),i));const a=m[d];out.push(a?dayMood(a)||null:null)}return out}
function movAvg(v,w){return v.map((_,i)=>{const s=v.slice(Math.max(0,i-w+1),i+1).filter(x=>x!=null);return s.length?avg(s):null})}
function memories(list,date){const d=pd(date);return list.filter(e=>{const x=pd(e.date);return x.getFullYear()<d.getFullYear()&&x.getMonth()==d.getMonth()&&x.getDate()==d.getDate()}).sort(sortE).reverse()}
function entryText(e){const d=pd(e.date);const L=[fdate(d,true)+' · '+e.time];const meta=[];
  if(e.mood)meta.push('Kayfiyat: '+MOODS[e.mood]+' ('+e.mood+'/5)');if(e.energy)meta.push('Energiya: '+e.energy+'/5');if(e.sleep!=null)meta.push('Uyqu: '+num(e.sleep)+' soat');
  if(e.weather)meta.push('Ob-havo: '+WEA.find(w=>w[0]==e.weather)[1]);if(meta.length)L.push(meta.join(' · '));if(e.tags.length)L.push('Teglar: '+e.tags.join(', '));
  if(e.prompt&&e.pa.trim())L.push('Savol: '+e.prompt,'Javob: '+e.pa.trim());if(e.text.trim())L.push('',e.text.trim());
  const g=e.grat.filter(x=>x.trim());if(g.length){L.push('','Shukr qilganlarim:');g.forEach((x,i)=>L.push((i+1)+'. '+x.trim()))}return L.join('\n')}
FI._kd={pinHash,isEmpty,norm,streaks,stats,series,movAvg,memories,entryText,dayMood,words};

/* ---------- namuna ---------- */
const STX=['Ertalab erta turdim, choy ichib kitob o‘qidim. Ishda yangi loyiha boshlandi — biroz hayajonliman.','Kun og‘irroq o‘tdi: ishda kelishmovchilik bo‘ldi. Kechqurun oilam bilan suhbatlashib, ko‘nglim ancha ko‘tarildi.','Sport zaliga bordim, yugurish yo‘lakchasida 5 km yugurdim. Tanam charchagan, lekin ruhim tetik.','Do‘stlarim bilan choyxonada o‘tirdik. Ko‘p kuldik, eski xotiralarni esladik.','Tomog‘im og‘riyapti, kun bo‘yi uyda dam oldim. Onam issiq sho‘rva qilib berdi.','Kutubxonada uch soat o‘qidim. Imtihonga tayyorgarlik yaxshi ketyapti.','Bozorga borib, uy uchun kerakli narsalarni oldim. Kechqurun uyni yig‘ishtirdik.','Bugun hech narsaga ulgurmadim, vaqtimni telefonga sarfladim. Ertaga rejani aniqroq tuzaman.','Ota-onamnikiga bordim, birga palov qildik. Shunday kunlar uchun shukr.','Yangi rasm chizishni boshladim. Hali uzoq yo‘l bor, lekin jarayon yoqyapti.','Hamkasbim bilan muhim ishni tugatdik, rahbar maqtadi.','Chorvoqqa qisqa sayohat qildik. Tog‘ havosi, tiniq suv — ajoyib kun!'];
const SGR=['Sog‘ligim uchun','Oilamning yonimda ekani uchun','Issiq choy va tinch tong uchun','Yaxshi do‘stlarim uchun','Ishimdagi imkoniyatlar uchun','Quyoshli kun uchun','Mazali tushlik uchun','Onamning duosi uchun','Yangi bilimlar uchun','Kitob o‘qishga vaqt topganim uchun'];
function sample(){let seed=20261213;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;const pick=a=>a[Math.floor(R()*a.length)];
  const T=pd(today()),out=[];const mk=(d,i)=>{const tags=[];const n=1+Math.floor(R()*3);while(tags.length<n){const t=pick(['oila','ish','ish','o‘qish','sport','do‘stlar','dam olish','kitob','uy ishlari','sayohat','kasallik','ijod','xarid']);if(!tags.includes(t))tags.push(t)}
    let m=3.2+(R()-.5)*1.8;if(tags.includes('sport'))m+=.8;if(tags.includes('do‘stlar')||tags.includes('sayohat'))m+=.9;if(tags.includes('oila'))m+=.4;if(tags.includes('kasallik'))m-=1.8;if(tags.includes('ish'))m-=.4;if(wdM(d)>=5)m+=.5;
    const mood=Math.max(1,Math.min(5,Math.round(m)));const ti=tags.includes('sport')?2:tags.includes('kasallik')?4:tags.includes('do‘stlar')?3:tags.includes('sayohat')?11:tags.includes('o‘qish')?5:tags.includes('oila')?8:Math.floor(R()*STX.length);
    const g=[pick(SGR),pick(SGR),R()>.5?pick(SGR):''];if(g[1]==g[0])g[1]='';
    const tm=pad(19+Math.floor(R()*4))+':'+pad(Math.floor(R()*12)*5);const c=new Date(d);c.setHours(+tm.slice(0,2),+tm.slice(3));
    const e={date:ds(d),time:tm,mood,energy:Math.max(1,Math.min(5,mood+Math.round((R()-.5)*2))),tags,text:STX[ti],grat:g,sleep:Math.round((5.5+R()*3)*2)/2,weather:pick(WEA)[0],created:+c,updated:+c};
    if(i%5==0){e.prompt=PROMPTS[(doy(d))%PROMPTS.length];e.pa=pick(['Oilam bilan o‘tgan vaqt.','Yangi narsa o‘rganganim.','Kun oxirida tinch o‘tirib choy ichganim.','Do‘stimning qo‘ng‘irog‘i.'])}return e};
  for(let i=45;i>=1;i--){if(i>6&&R()<.2)continue;out.push(mk(addD(T,-i),i))}
  const y=new Date(T.getFullYear()-1,T.getMonth(),T.getDate());out.push({date:ds(y),time:'21:30',mood:5,energy:4,tags:['sayohat','oila'],text:'Butun oila bilan Samarqandga bordik. Registon kechasi juda go‘zal ekan, uzoq yurdik va ko‘p suratga tushdik.',grat:['Oilam bilan birga ekanim uchun','Sog‘-salomat yetib kelganimiz uchun',''],sleep:7,weather:'sovuq'});
  out.push({date:ds(addD(T,-2)),time:'08:10',mood:4,energy:4,tags:['sport'],text:'Ertalabki mashq: 20 daqiqa cho‘zilish va qisqa yugurish.',grat:['','',''],sleep:7.5,weather:'quyosh'});
  return out.map(norm).sort(sortE)}

/* ---------- holat ---------- */
function load(){let s=S.get(KEY,null),fresh=false;if(!s||typeof s!='object'||!Array.isArray(s.entries)){fresh=true;s={entries:sample()}}
  s.entries=s.entries.filter(e=>e&&typeof e=='object').map(norm);
  if(!Array.isArray(s.tags))s.tags=DEFTAGS.slice();s.tags=[...new Set(s.tags.map(t=>String(t).trim().toLowerCase()).filter(Boolean))];
  s.pin=typeof s.pin=='string'?s.pin:'';s.opt=Object.assign({prompts:true,relock:true,grat:true,extra:true},s.opt&&typeof s.opt=='object'?s.opt:{});
  s.ui=Object.assign({view:'yoz',range:30,ma:true,calMode:'oy'},s.ui&&typeof s.ui=='object'?s.ui:{});if(!VIEWS.some(v=>v[0]==s.ui.view))s.ui.view='yoz';
  s.v=1;if(fresh)S.set(KEY,s);return s}

let st=null,el=null,locked=false,selDate=today(),selId=null,pShift=0,savedAt=0;
let lf={q:'',mood:0,tag:'',month:'',sort:'new',show:25},cal=null,yearV=new Date().getFullYear();
const save=()=>{S.set(KEY,st);savedAt=Date.now()};
const saveSoon=debounce(save,350);
const byId=id=>st.entries.find(e=>e.id==id);
const curE=()=>selId?byId(selId):null;
const dayList=d=>st.entries.filter(e=>e.date==d).sort(sortE);
function cleanup(){const b=st.entries.length;st.entries=st.entries.filter(e=>!isEmpty(e));if(b!=st.entries.length){if(selId&&!byId(selId))selId=null;save()}}

/* ---------- SVG va kichik bo‘laklar ---------- */
function face(m,sz){m=+m||0;const c=MC[m],f=m?'#fff':'currentColor';
  const k=[0,-3.4,-1.8,0,2,3.6][m];const mouth=m==3||!m?'M8.4 16h7.2':`M7.8 ${(16-k*.35).toFixed(2)}Q12 ${(16+k).toFixed(2)} 16.2 ${(16-k*.35).toFixed(2)}`;
  const brows=m==1?'<path d="M7.2 7.4l3 1.3M16.8 7.4l-3 1.3"/>':'';
  const eyes=m==5?'<path d="M7.4 10.6q1.4-1.8 2.8 0M13.8 10.6q1.4-1.8 2.8 0"/>':'';
  return`<svg class="kd-face" width="${sz||28}" height="${sz||28}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="${m?11:10.2}" fill="${m?c:'none'}" stroke="${m?'none':'currentColor'}" stroke-width="1.4" ${m?'':'stroke-dasharray="2.6 2.2"'}/><g fill="none" stroke="${f}" stroke-width="1.7" stroke-linecap="round">${brows}${eyes}<path d="${mouth}"/></g>${m==5?'':`<circle cx="8.8" cy="10.2" r="1.3" fill="${f}"/><circle cx="15.2" cy="10.2" r="1.3" fill="${f}"/>`}</svg>`}
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function hl(t,q){t=String(t);if(!q)return esc(t);return t.split(new RegExp('('+reEsc(q)+')','gi')).map((p,i)=>i%2?`<mark>${esc(p)}</mark>`:esc(p)).join('')}
const weaL=k=>(WEA.find(w=>w[0]==k)||['',''])[1];
function dayTitle(d){const x=pd(d),n=dayDiff(x,pd(today()));return(n==0?'Bugun, ':n==1?'Kecha, ':'')+fdate(x,true)}
function card(e,q,acts){const g=e.grat.filter(x=>x.trim());const long=e.text.length>320||e.text.split('\n').length>6;
  return`<article class="kd-card" style="--mc:${MC[e.mood]}" data-id="${esc(e.id)}">
   <div class="kd-ch">${face(e.mood,34)}<div class="grow"><b>${esc(MOODS[e.mood])}</b> <span class="muted small">· ${esc(e.time)}</span>
    <div class="kd-meta">${e.energy?`<span class="tag">Energiya ${e.energy}/5</span>`:''}${e.sleep!=null?`<span class="tag">Uyqu ${num(e.sleep)} soat</span>`:''}${e.weather?`<span class="tag">${esc(weaL(e.weather))}</span>`:''}${e.tags.map(t=>`<span class="tag acc">${hl(t,q)}</span>`).join('')}</div></div></div>
   ${e.prompt&&e.pa.trim()?`<div class="kd-q"><span class="muted small">${esc(e.prompt)}</span><div>${hl(e.pa,q)}</div></div>`:''}
   ${e.text.trim()?`<div class="kd-tx${long?' cut':''}">${hl(e.text,q)}</div>${long?`<button class="link small" data-more>Davomini o‘qish</button>`:''}`:''}
   ${g.length?`<div class="kd-gr"><span class="muted small">Shukr qildim:</span><ol>${g.map(x=>`<li>${hl(x,q)}</li>`).join('')}</ol></div>`:''}
   ${acts?`<div class="row tight kd-acts"><button class="ghost sm" data-edit="${esc(e.id)}">Tahrirlash</button><button class="ghost sm" data-cp="${esc(e.id)}">Nusxalash</button><button class="danger sm" data-del="${esc(e.id)}">O‘chirish</button></div>`:''}</article>`}

/* ---------- asosiy chizish ---------- */
function render(){if(!el)return;$('kd-lockb').hidden=!st.pin||locked;$('kd-exp').hidden=locked;$('kd-tabs').hidden=locked;
  if(locked){renderLock();return}
  $('kd-tabs').innerHTML=VIEWS.map(([k,l])=>`<button data-view="${k}" class="${st.ui.view==k?'on':''}" aria-pressed="${st.ui.view==k}">${l}</button>`).join('');
  ({yoz:renderYoz,lenta:renderLenta,kal:renderKal,stat:renderStat,soz:renderSoz})[st.ui.view]()}
const V=()=>$('kd-v');

/* --- qulf --- */
function renderLock(){V().innerHTML=`<div class="kd-lock box"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>
  <h3>Kundalik qulflangan</h3><p class="muted small">Davom etish uchun PIN kodni kiriting.</p>
  <form id="kd-unf" class="row" autocomplete="off"><input id="kd-unp" type="password" inputmode="numeric" maxlength="12" placeholder="PIN" aria-label="PIN kod"><button>Ochish</button></form>
  <p class="bad small" id="kd-une" aria-live="assertive"></p><button class="link small" id="kd-forgot">PINni unutdingizmi?</button></div>`;
  setTimeout(()=>{const i=$('kd-unp');if(i&&!el.hidden)i.focus()},30)}
let tries=0;
async function unlock(){const i=$('kd-unp');if(pinHash(i.value)==st.pin){locked=false;tries=0;render();toast('Kundalik ochildi')}else{tries++;i.value='';$('kd-une').textContent='Noto‘g‘ri PIN'+(tries>2?` (${tries}-urinish)`:'');i.focus()}}
async function forgot(){const r=await modal('PINni unutdingizmi?',`<p>PIN kodni tiklashning yagona yo‘li — kundalikdagi <b>barcha yozuvlarni o‘chirish</b>. Avval «Zaxira va sozlamalar» bo‘limidan nusxa olgan bo‘lsangiz, uni keyin tiklashingiz mumkin.</p><p class="muted small">Eslatma: PIN faqat begona ko‘zlardan himoya qiladi, yozuvlar shifrlanmaydi.</p>`,[{label:'Bekor qilish',value:false,cls:'ghost'},{label:'Hammasini o‘chirib, PINni olib tashlash',value:true,cls:'danger'}]);
  if(!r)return;st.entries=[];st.pin='';locked=false;save();render();toast('Kundalik tozalandi, PIN olib tashlandi')}

/* --- Yozish --- */
function renderYoz(){const e=curE();const t=today();if(e&&e.date!=selDate)selId=null;
  const list=dayList(selDate);if(!selId&&list.length&&!renderYoz.fresh)selId=list[list.length-1].id;renderYoz.fresh=false;
  const E=curE()||norm({date:selDate,time:selDate==t?hm(new Date()):'21:00'});
  const qi=(doy(pd(selDate))+pShift)%PROMPTS.length,q=E.prompt||PROMPTS[qi];
  V().innerHTML=`<div class="kd-yoz"><div class="kd-main">
   <div class="row between kd-dn"><div class="row tight"><button class="ghost sm" data-nav="-1" aria-label="Oldingi kun" title="Oldingi kun (Alt+←)">‹</button><input type="date" id="kd-date" value="${selDate}" max="${t}" aria-label="Sana"><button class="ghost sm" data-nav="1" aria-label="Keyingi kun" title="Keyingi kun (Alt+→)" ${selDate>=t?'disabled':''}>›</button>${selDate!=t?'<button class="ghost sm" data-nav="0">Bugun</button>':''}</div>
    <span class="muted small" id="kd-saved" aria-live="polite"></span></div>
   <h3 class="kd-dt">${esc(dayTitle(selDate))}</h3>
   <div class="chips" id="kd-ents" aria-label="Shu kundagi yozuvlar"></div>
   <div class="kd-ed">
    <div class="row between"><b>Kayfiyatingiz qanday?</b><label class="row tight muted small">Vaqt <input type="time" id="kd-time" value="${E.time}" style="width:auto"></label></div>
    <div class="kd-moods" role="radiogroup" aria-label="Kayfiyat">${[1,2,3,4,5].map(m=>`<button role="radio" data-mood="${m}" aria-checked="${E.mood==m}" class="${E.mood==m?'on':''}" style="--mc:${MC[m]}" tabindex="${(E.mood||3)==m?0:-1}">${face(m,40)}<span>${MOODS[m]}</span></button>`).join('')}</div>
    <b>Energiya</b><div class="seg kd-en" role="radiogroup" aria-label="Energiya darajasi">${[1,2,3,4,5].map(m=>`<button role="radio" data-en="${m}" aria-checked="${E.energy==m}" class="${E.energy==m?'on':''}" title="${ENER[m]}" tabindex="${(E.energy||3)==m?0:-1}"><span class="kd-eb">${'<i></i>'.repeat(m)}</span>${m}</button>`).join('')}</div><span class="muted tiny" id="kd-enl">${E.energy?ENER[E.energy]:'Belgilanmagan'}</span>
    <b>Bugun nimalar bo‘ldi?</b><div class="chips" id="kd-tg">${tagChips(E)}</div>
    ${st.opt.prompts?`<div class="kd-pr"><span class="muted tiny">KUN SAVOLI</span><div class="kd-prq">${esc(q)}</div>${E.prompt?`<textarea id="kd-pa" class="kd-pa" placeholder="Javobingiz…" aria-label="Savolga javob">${esc(E.pa)}</textarea><div class="row tight"><button class="link small" data-pr="rm">Savolni olib tashlash</button></div>`:`<div class="row tight"><button class="ghost sm" data-pr="ans">Javob yozish</button><button class="ghost sm" data-pr="next">Boshqa savol</button></div>`}</div>`:''}
    <label class="f">Kundalik<textarea id="kd-txt" placeholder="Bugun nima bo‘ldi? Nimalarni his qildingiz?">${esc(E.text)}</textarea></label>
    <div class="muted tiny" id="kd-wc"></div>
    ${st.opt.grat?`<b>Bugun nimaga shukr qildim</b><div class="kd-grat">${[0,1,2].map(i=>`<label><span>${i+1}</span><input id="kd-g${i}" data-g="${i}" value="${esc(E.grat[i])}" placeholder="${['Masalan: sog‘ligim uchun','Masalan: yaqinlarim uchun','Masalan: tinch tong uchun'][i]}" aria-label="Shukr ${i+1}"></label>`).join('')}</div>`:''}
    ${st.opt.extra?`<div class="kd-ex"><label class="f">Uyqu (soat)<div class="row tight"><button class="ghost sm" data-sl="-0.5" aria-label="Uyquni kamaytirish">−</button><input id="kd-sleep" type="number" inputmode="decimal" min="0" max="24" step="0.5" value="${E.sleep==null?'':E.sleep}" placeholder="7,5" style="width:90px;text-align:center"><button class="ghost sm" data-sl="0.5" aria-label="Uyquni ko‘paytirish">+</button></div></label>
     <div class="f"><span class="muted small">Ob-havo</span><div class="chips" id="kd-wea">${WEA.map(([k,l])=>`<button class="chip${E.weather==k?' on':''}" data-wea="${k}" aria-pressed="${E.weather==k}">${l}</button>`).join('')}</div></div></div>`:''}
    <div class="row tight kd-acts"><button class="ghost sm" id="kd-cpe">Nusxalash</button><button class="danger sm" id="kd-dele">O‘chirish</button></div>
   </div></div>
   <aside class="kd-side">${sideHTML()}</aside></div>`;
  drawEnts();meta();if(!curE()){$('kd-dele').disabled=true;$('kd-cpe').disabled=true}}
function tagChips(E){return st.tags.concat(E.tags.filter(t=>!st.tags.includes(t))).map(t=>`<button class="chip${E.tags.includes(t)?' on':''}" data-tg="${esc(t)}" aria-pressed="${E.tags.includes(t)}">${esc(t)}</button>`).join('')+`<input id="kd-ntag" class="kd-ntag" placeholder="+ teg" aria-label="Yangi teg qo‘shish" autocomplete="off">`}
function drawEnts(){const list=dayList(selDate);const b=$('kd-ents');if(!b)return;
  b.innerHTML=list.map(e=>`<button class="chip${e.id==selId?' on':''}" data-ent="${esc(e.id)}" aria-pressed="${e.id==selId}">${face(e.mood,18)} ${esc(e.time)}</button>`).join('')+`<button class="chip" data-newent>+ ${list.length?'Yana yozuv':'Yangi yozuv'}</button>`;
  b.hidden=!list.length}
function meta(){const e=curE(),s=$('kd-saved'),w=$('kd-wc');if(!s)return;
  s.textContent=e?(Date.now()-savedAt<4000?'Saqlandi '+hm(new Date()):'Avtomatik saqlanadi'):'Yozishni boshlang — avtomatik saqlanadi';
  if(w){const tx=$('kd-txt').value;w.textContent=num(words(tx))+' so‘z · '+num(tx.length)+' belgi'}
  if($('kd-dele')){$('kd-dele').disabled=!e;$('kd-cpe').disabled=!e}}
/* yozuvni o‘zgartirish (kerak bo‘lsa yaratadi) */
function touch(fn){let e=curE();if(!e){e=norm({date:selDate,time:$('kd-time')?$('kd-time').value:'12:00'});st.entries.push(e);selId=e.id;fn(e);e.updated=Date.now();save();drawEnts();meta();refreshSide();return e}
  fn(e);e.updated=Date.now();saveSoon();setTimeout(meta,400);return e}
const refreshSide=debounce(()=>{const a=el&&el.querySelector('.kd-side');if(a&&st.ui.view=='yoz')a.innerHTML=sideHTML()},500);
function sideHTML(){const mem=memories(st.entries,selDate);const now=pd(selDate);const m=byDate(st.entries);
  const wk=[];for(let i=6;i>=0;i--){const d=ds(addD(now,-i));wk.push({d,m:m[d]?dayMood(m[d]):-1})}
  const sk=streaks(Object.keys(m),today());const todayN=(m[today()]||[]).length;
  return`<div class="kd-mem box"><b>${mem.length?'Bir yil oldin shu kuni':'Xotiralar'}</b>${mem.length?mem.slice(0,3).map(e=>{const y=now.getFullYear()-pd(e.date).getFullYear();return`<div class="kd-memi" style="--mc:${MC[e.mood]}"><div class="row tight">${face(e.mood,22)}<span class="small"><b>${y==1?'1 yil':y+' yil'} oldin</b> · ${esc(MOODS[e.mood])}</span></div>${e.text.trim()?`<p class="small">${esc(e.text.slice(0,220))}${e.text.length>220?'…':''}</p>`:''}<button class="link small" data-goentry="${esc(e.id)}">To‘liq ochish</button></div>`}).join(''):`<p class="muted small">O‘tgan yillarda ${esc(fshort(now))} kuni yozuv yo‘q. Bir yildan so‘ng shu yerda bugungi yozuvingiz paydo bo‘ladi.</p>`}</div>
   <div class="box"><b>So‘nggi 7 kun</b><div class="kd-wk">${wk.map(x=>`<button class="kd-wkd${x.d==selDate?' on':''}" data-goday="${x.d}" aria-label="${esc(fdate(pd(x.d)))}: ${x.m<0?'yozuv yo‘q':MOODS[Math.round(x.m)]}">${x.m<0?face(0,26):face(Math.round(x.m),26)}<span>${HKs[pd(x.d).getDay()]}</span></button>`).join('')}</div></div>
   <div class="grid kd-mini"><div class="stat"><small>Ketma-ket</small><b>${sk.cur} kun</b></div><div class="stat"><small>Eng uzun</small><b>${sk.best} kun</b></div></div>
   <p class="muted tiny">${todayN?'Bugun '+todayN+' ta yozuv qoldirdingiz.':'Bugun hali yozmadingiz.'} <kbd>Alt</kbd>+<kbd>←</kbd>/<kbd>→</kbd> — kunlar orasida yurish.</p>`}
function gotoDate(d,id){if(d>today())d=today();cleanup();selDate=d;selId=id||null;if(!id)renderYoz.fresh=false;st.ui.view='yoz';save();render()}
function newEntry(){cleanup();selId=null;renderYoz.fresh=true;render();const b=el.querySelector('[data-mood="3"]');if(b)b.focus()}
function delEntry(id){const e=byId(id);if(!e)return;const snap=JSON.stringify(st.entries);st.entries=st.entries.filter(x=>x.id!=id);if(selId==id)selId=null;save();render();
  toast('Yozuv o‘chirildi',{undo:()=>{st.entries=JSON.parse(snap);save();render()}})}
function moveRadio(e,attr){if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;const b=e.target.closest(`[${attr}]`);if(!b)return;e.preventDefault();
  const v=Math.max(1,Math.min(5,+b.getAttribute(attr)+(e.key=='ArrowLeft'||e.key=='ArrowUp'?-1:1)));const n=el.querySelector(`[${attr}="${v}"]`);n.click();n.focus()}

/* --- Lenta --- */
function renderLenta(){const all=st.entries.slice().sort(sortE).reverse();const tagsUsed=[...new Set(all.flatMap(e=>e.tags))].sort();
  const months={};all.forEach(e=>{const k=e.date.slice(0,7);months[k]=(months[k]||0)+1});
  V().innerHTML=`<div class="kd-filt"><input type="search" id="kd-q" placeholder="Qidirish: matn, teg, shukr…" value="${esc(lf.q)}" aria-label="Qidirish">
   <select id="kd-ftag" aria-label="Teg bo‘yicha"><option value="">Barcha teglar</option>${tagsUsed.map(t=>`<option${lf.tag==t?' selected':''}>${esc(t)}</option>`).join('')}</select>
   <select id="kd-fmon" aria-label="Oyga o‘tish"><option value="">Barcha oylar</option>${Object.keys(months).map(k=>`<option value="${k}"${lf.month==k?' selected':''}>${cap(OYLAR[+k.slice(5)-1])} ${k.slice(0,4)} (${months[k]})</option>`).join('')}</select>
   <select id="kd-fsort" aria-label="Tartib"><option value="new"${lf.sort=='new'?' selected':''}>Avval yangilari</option><option value="old"${lf.sort=='old'?' selected':''}>Avval eskilari</option><option value="best"${lf.sort=='best'?' selected':''}>Eng yaxshi kayfiyat</option><option value="worst"${lf.sort=='worst'?' selected':''}>Eng yomon kayfiyat</option></select></div>
   <div class="chips kd-mf" role="group" aria-label="Kayfiyat bo‘yicha"><button class="chip${!lf.mood?' on':''}" data-fm="0" aria-pressed="${!lf.mood}">Hammasi</button>${[5,4,3,2,1].map(m=>`<button class="chip${lf.mood==m?' on':''}" data-fm="${m}" aria-pressed="${lf.mood==m}">${face(m,20)} ${MOODS[m]}</button>`).join('')}</div>
   <div class="row between"><span class="muted small" id="kd-lc" aria-live="polite"></span><button class="ghost sm" id="kd-cpf">Topilganlarni nusxalash</button></div><div id="kd-feed"></div>`;
  drawFeed()}
function filtered(){const q=lf.q.toLowerCase();let L=st.entries.filter(e=>(!lf.mood||e.mood==lf.mood)&&(!lf.tag||e.tags.includes(lf.tag))&&(!lf.month||e.date.startsWith(lf.month))&&
   (!q||[e.text,e.pa,e.prompt,...e.grat,...e.tags,weaL(e.weather),MOODS[e.mood]].join('\n').toLowerCase().includes(q)));
  L.sort(sortE);if(lf.sort=='new')L.reverse();else if(lf.sort=='best')L.sort((a,b)=>b.mood-a.mood||(a.date<b.date?1:-1));else if(lf.sort=='worst')L.sort((a,b)=>(a.mood||9)-(b.mood||9)||(a.date<b.date?1:-1));return L}
function drawFeed(){const L=filtered();const box=$('kd-feed');$('kd-lc').textContent=L.length+' ta yozuv'+(L.length?' · '+num(L.reduce((s,e)=>s+words(e.text),0))+' so‘z':'');$('kd-cpf').disabled=!L.length;
  if(!L.length){box.innerHTML=`<div class="empty">${st.entries.length?'Hech narsa topilmadi. Filtrlarni o‘zgartirib ko‘ring.':'Hali yozuv yo‘q. «Yozish» bo‘limidan boshlang.'}</div>`;return}
  const chron=lf.sort=='new'||lf.sort=='old';let h='',last='';L.slice(0,lf.show).forEach(e=>{if(chron&&e.date!=last){last=e.date;h+=`<h4 class="kd-dh">${esc(dayTitle(e.date))}</h4>`}else if(!chron)h+=`<h4 class="kd-dh">${esc(fdate(pd(e.date),true))}</h4>`;h+=card(e,lf.q,true)});
  if(L.length>lf.show)h+=`<div class="row" style="justify-content:center;margin-top:14px"><button class="ghost" id="kd-more">Yana ko‘rsatish (${L.length-lf.show})</button></div>`;box.innerHTML=h}

/* --- Kalendar --- */
function renderKal(){if(!cal){const t=pd(today());cal={y:t.getFullYear(),m:t.getMonth()}}const mode=st.ui.calMode;
  V().innerHTML=`<div class="row between" style="margin-bottom:12px"><div class="seg" role="group" aria-label="Ko‘rinish"><button data-cm="oy" class="${mode=='oy'?'on':''}" aria-pressed="${mode=='oy'}">Oy</button><button data-cm="yil" class="${mode=='yil'?'on':''}" aria-pressed="${mode=='yil'}">Yil (piksellar)</button></div>
   <div class="row tight"><button class="ghost sm" data-cnav="-1" aria-label="Oldingi">‹</button><b id="kd-ct" class="kd-ct"></b><button class="ghost sm" data-cnav="1" aria-label="Keyingi">›</button><button class="ghost sm" data-cnav="0">Bugun</button></div></div><div id="kd-cal"></div>
   <div class="kd-leg muted small">${[1,2,3,4,5].map(m=>`<span><i style="background:${MC[m]}"></i>${MOODS[m]}</span>`).join('')}<span><i class="kd-none"></i>Yozuv yo‘q</span></div>`;
  mode=='oy'?drawMonth():drawYear()}
function drawMonth(){const{y,m}=cal;$('kd-ct').textContent=cap(OYLAR[m])+' '+y;const first=new Date(y,m,1),n=new Date(y,m+1,0).getDate(),off=wdM(first),bd=byDate(st.entries),t=today();
  let h=HKMs.map(d=>`<div class="kd-cwh">${d}</div>`).join('')+'<div></div>'.repeat(off);
  for(let d=1;d<=n;d++){const k=ds(new Date(y,m,d)),a=bd[k],mo=a?dayMood(a):0,r=Math.round(mo);
    h+=`<button class="kd-cd${k==t?' td':''}${a?' has':''}" data-cday="${k}" ${k>t?'disabled':''} style="${a&&r?`--mc:${MC[r]}`:''}" aria-label="${d}-${OYLAR[m]}: ${a?a.length+' ta yozuv, '+(r?MOODS[r]:'kayfiyat belgilanmagan'):'yozuv yo‘q'}"><span class="kd-cn">${d}</span>${a?face(r,22):''}${a&&a.length>1?`<span class="kd-cc">${a.length}</span>`:''}</button>`}
  const ms=Object.keys(bd).filter(k=>k.startsWith(y+'-'+pad(m+1))),ent=ms.flatMap(k=>bd[k]),s=stats(ent);
  const best=ms.filter(k=>dayMood(bd[k])).sort((a,b)=>dayMood(bd[b])-dayMood(bd[a]))[0];
  $('kd-cal').innerHTML=`<div class="kd-grid">${h}</div><div class="grid kd-ms"><div class="stat"><small>Yozilgan kunlar</small><b>${ms.length} / ${n}</b></div><div class="stat"><small>Yozuvlar</small><b>${ent.length}</b></div><div class="stat"><small>O‘rtacha kayfiyat</small><b>${s.mood?num(r1(s.mood)):'—'}</b></div><div class="stat"><small>Eng yaxshi kun</small><b>${best?fshort(pd(best)):'—'}</b></div></div>`}
function drawYear(){const y=yearV;$('kd-ct').textContent=y+'-yil';const bd=byDate(st.entries),t=today();let h='<div></div>'+Array.from({length:31},(_,i)=>`<span class="kd-yn">${(i+1)%5==0||i==0?i+1:''}</span>`).join('');
  for(let m=0;m<12;m++){h+=`<span class="kd-ym">${cap(OYLAR[m]).slice(0,3)}</span>`;const n=new Date(y,m+1,0).getDate();
    for(let d=1;d<=31;d++){if(d>n){h+='<span></span>';continue}const k=ds(new Date(y,m,d)),a=bd[k],r=a?Math.round(dayMood(a)):0;
      h+=a?`<button class="kd-px" data-cday="${k}" style="background:${MC[r]}" title="${d}-${OYLAR[m]}: ${MOODS[r]}" aria-label="${d}-${OYLAR[m]}: ${MOODS[r]}"></button>`:`<span class="kd-px e${k==t?' td':''}${k>t?' f':''}"></span>`}}
  const ent=st.entries.filter(e=>e.date.startsWith(y+'-')),s=stats(ent);
  $('kd-cal').innerHTML=`<div class="scroll"><div class="kd-year">${h}</div></div><div class="grid kd-ms"><div class="stat"><small>Yozilgan kunlar</small><b>${s.days}</b></div><div class="stat"><small>Yozuvlar</small><b>${s.n}</b></div><div class="stat"><small>O‘rtacha kayfiyat</small><b>${s.mood?num(r1(s.mood)):'—'}</b></div><div class="stat"><small>So‘zlar</small><b>${num(s.words)}</b></div></div>`}
async function dayModal(k){const a=dayList(k);if(!a.length){gotoDate(k);return}
  const r=await modal(cap(fdate(pd(k),true)),`<div class="kd-mod">${a.map(e=>card(e,'',false)).join('')}</div>`,[{label:'Yopish',value:null,cls:'ghost'},{label:'Shu kunni ochish',value:'go'}]);
  if(r=='go')gotoDate(k,a[a.length-1].id)}

/* --- Statistika --- */
function renderStat(){const R=st.ui.range,t=pd(today());let from=R?ds(addD(t,-(R-1))):null;
  if(!R){const f=st.entries.slice().sort(sortE)[0];from=f?f.date:today()}const n=dayDiff(pd(from),t)+1;
  const s=stats(st.entries,from,today()),sAll=stats(st.entries),sk=streaks(st.entries.map(e=>e.date),today());
  const v=series(st.entries,from,n),ma=movAvg(v,7);
  V().innerHTML=`<div class="row between" style="margin-bottom:14px"><div class="seg" role="group" aria-label="Davr">${[[30,'30 kun'],[90,'90 kun'],[365,'1 yil'],[0,'Hammasi']].map(([k,l])=>`<button data-rg="${k}" class="${R==k?'on':''}" aria-pressed="${R==k}">${l}</button>`).join('')}</div>
   <label class="ck small"><input type="checkbox" id="kd-ma" ${st.ui.ma?'checked':''}> 7 kunlik o‘rtacha chiziq</label></div>
   <div class="grid kd-tiles">${[['Yozuvlar',num(s.n)],['Yozilgan kunlar',num(s.days)+' / '+num(n)],['O‘rtacha kayfiyat',s.mood?num(r1(s.mood))+' — '+MOODS[Math.round(s.mood)]:'—',1],['O‘rtacha energiya',s.energy?num(r1(s.energy))+' / 5':'—'],['Joriy ketma-ketlik',sk.cur+' kun'],['Eng uzun ketma-ketlik',sk.best+' kun'],['Jami so‘zlar',num(s.words)],['O‘rtacha uyqu',s.sleep?num(r1(s.sleep))+' soat':'—']].map(([a,b,hi])=>`<div class="stat${hi?' hi':''}"><small>${a}</small><b>${b}</b></div>`).join('')}</div>
   <h3>Kayfiyat dinamikasi</h3>${chart(v,st.ui.ma?ma:null,from,n)}
   <div class="grid g2 kd-sg"><div><h3>Hafta kunlari bo‘yicha</h3><div class="bars">${s.wd.map((x,i)=>`<div class="bar"><span>${HKM[i]}</span><div><i style="width:${x.a/5*100}%;background:${MC[Math.round(x.a)]}"></i></div><span class="small">${x.n?num(r1(x.a)):'—'}</span></div>`).join('')}</div>
    ${bestWd(s.wd)}</div>
    <div><h3>Kayfiyat taqsimoti</h3><div class="bars kd-bars">${[5,4,3,2,1].map(m=>{const mx=Math.max(1,...s.dist.slice(1));return`<div class="bar"><span class="row tight">${face(m,18)}${MOODS[m]}</span><div><i style="width:${s.dist[m]/mx*100}%;background:${MC[m]}"></i></div><span class="small">${s.dist[m]}</span></div>`}).join('')}</div></div></div>
   <h3>Teglar va kayfiyat</h3>${tagCorr(s)}
   <div class="grid g2 kd-sg"><div><h3>Uyqu va kayfiyat</h3>${s.sleepGood.n+s.sleepBad.n?`<div class="bars"><div class="bar"><span>7+ soat</span><div><i style="width:${s.sleepGood.a/5*100}%;background:${MC[Math.round(s.sleepGood.a)]}"></i></div><span class="small">${s.sleepGood.n?num(r1(s.sleepGood.a)):'—'}</span></div><div class="bar"><span>7 soatdan kam</span><div><i style="width:${s.sleepBad.a/5*100}%;background:${MC[Math.round(s.sleepBad.a)]}"></i></div><span class="small">${s.sleepBad.n?num(r1(s.sleepBad.a)):'—'}</span></div></div><p class="muted small">${s.sleepGood.n&&s.sleepBad.n?(s.sleepGood.a>s.sleepBad.a+.2?'Yaxshi uxlagan kunlaringiz kayfiyatingiz yuqoriroq.':s.sleepBad.a>s.sleepGood.a+.2?'Qizig‘i, kam uxlagan kunlaringizda kayfiyat yuqoriroq.':'Uyqu davomiyligi kayfiyatga sezilarli ta’sir qilmayapti.'):'Taqqoslash uchun ma’lumot yetarli emas.'}</p>`:'<p class="muted small">Uyqu soatlari kiritilmagan.</p>'}</div>
    <div><h3>Ob-havo va kayfiyat</h3>${s.weather.length?`<div class="bars">${s.weather.map(w=>`<div class="bar"><span>${w.l}</span><div><i style="width:${w.a/5*100}%;background:${MC[Math.round(w.a)]}"></i></div><span class="small">${num(r1(w.a))} <span class="muted">(${w.n})</span></span></div>`).join('')}</div>`:'<p class="muted small">Ob-havo belgilanmagan.</p>'}</div></div>
   <p class="muted small" style="margin-top:18px">Butun davr: ${num(sAll.n)} ta yozuv, ${num(sAll.days)} kun, ${num(sAll.words)} so‘z${sAll.n?', o‘rtacha '+num(Math.round(sAll.words/sAll.n))+' so‘z yozuv boshiga':''}.</p>`}
function bestWd(wd){const ok=wd.map((x,i)=>({...x,i})).filter(x=>x.n);if(ok.length<2)return'';const b=ok.reduce((a,c)=>c.a>a.a?c:a),w=ok.reduce((a,c)=>c.a<a.a?c:a);
  return`<p class="muted small">Eng yaxshi kun — <b>${HKM[b.i].toLowerCase()}</b>, eng og‘ir kun — <b>${HKM[w.i].toLowerCase()}</b>.</p>`}
function tagCorr(s){if(!s.tags.length)return'<p class="muted small">Kamida ikki marta ishlatilgan teglar bo‘lsa, ular kayfiyatga qanday bog‘liqligi shu yerda ko‘rinadi.</p>';
  const mx=Math.max(.5,...s.tags.map(t=>Math.abs(t.d)));
  return`<p class="muted small" style="margin-top:0">Teg bor kunlardagi o‘rtacha kayfiyat umumiy o‘rtachadan (${num(r1(s.mood))}) qanchaga farq qiladi.</p><div class="kd-corr">${s.tags.map(t=>`<div class="kd-cr"><span class="kd-crl">${esc(t.t)} <span class="muted tiny">${t.n}×</span></span><div class="kd-crb"><i class="${t.d>=0?'p':'n'}" style="width:${Math.abs(t.d)/mx*50}%"></i></div><span class="small ${t.d>=.15?'ok':t.d<=-.15?'bad':'muted'}">${r1(t.d)>0?'+':r1(t.d)<0?'−':'±'}${num(Math.abs(r1(t.d)))}</span></div>`).join('')}</div>`}
function chart(v,ma,from,n){if(!v.some(x=>x!=null))return'<div class="empty">Bu davrda kayfiyat belgilangan yozuv yo‘q.</div>';const W=1000,X=i=>n<2?W/2:i/(n-1)*W,Y=m=>4+(5-m)*23;
  let line='',dots='';v.forEach((m,i)=>{if(m==null)return;const p=`${X(i).toFixed(1)} ${Y(m).toFixed(1)}`;line+=(i&&v[i-1]!=null?'L':'M')+p;dots+=`<path d="M${p}h0" stroke="${MC[Math.round(m)]}"/>`});
  let mal='';if(ma)ma.forEach((m,i)=>{if(m==null)return;mal+=(i&&ma[i-1]!=null?'L':'M')+X(i).toFixed(1)+' '+Y(m).toFixed(1)});
  const d0=pd(from),mid=addD(d0,Math.floor((n-1)/2)),end=addD(d0,n-1);const vals=v.filter(x=>x!=null);
  return`<div class="kd-chart" role="img" aria-label="Kayfiyat grafigi: ${vals.length} kunlik ma’lumot, o‘rtacha ${num(r1(avg(vals)))}"><div class="kd-yax">${[5,4,3,2,1].map(m=>face(m,18)).join('')}</div>
   <div class="kd-plot"><svg viewBox="0 0 ${W} 100" preserveAspectRatio="none" aria-hidden="true">${[1,2,3,4,5].map(m=>`<line x1="0" x2="${W}" y1="${Y(m)}" y2="${Y(m)}" class="kd-gl"/>`).join('')}
    ${mal?`<path d="${mal}" class="kd-ma"/>`:''}<path d="${line}" class="kd-ln"/><g class="kd-dots">${dots}</g></svg>
    <div class="kd-xax muted tiny"><span>${fshort(d0)}</span><span>${fshort(mid)}</span><span>${fshort(end)}</span></div></div></div>`}

/* --- Sozlamalar --- */
function renderSoz(){const cnt={};st.entries.forEach(e=>e.tags.forEach(t=>cnt[t]=(cnt[t]||0)+1));
  V().innerHTML=`<div class="grid g2 kd-soz">
   <div class="box stack"><h3 style="margin:0">Qulf (PIN kod)</h3>
    <p class="small kd-note">PIN — faqat kundalikni ochganda begona ko‘zlardan yashirish uchun. <b>Bu shifrlash emas</b>: yozuvlar brauzer xotirasida ochiq saqlanadi va zaxira nusxada ham o‘qiladigan bo‘ladi.</p>
    ${st.pin?`<p class="ok small" style="margin:0">PIN o‘rnatilgan.</p><label class="ck"><input type="checkbox" id="kd-relock" ${st.opt.relock?'checked':''}> Boshqa ilovaga o‘tganda qayta qulflash</label>
     <div class="row tight"><button class="ghost" id="kd-lnow">Hozir qulflash</button><button class="ghost" id="kd-pchg">PINni o‘zgartirish</button><button class="danger" id="kd-poff">PINni olib tashlash</button></div>`
    :`<div class="row"><input id="kd-p1" type="password" inputmode="numeric" maxlength="12" placeholder="Yangi PIN (4–12 raqam)" aria-label="Yangi PIN"><input id="kd-p2" type="password" inputmode="numeric" maxlength="12" placeholder="PINni takrorlang" aria-label="PINni takrorlang"></div><button id="kd-pset">PIN o‘rnatish</button>`}</div>
   <div class="box stack"><h3 style="margin:0">Yozish oynasi</h3>
    <label class="ck"><input type="checkbox" data-opt="prompts" ${st.opt.prompts?'checked':''}> Kun savolini ko‘rsatish (${PROMPTS.length} ta savol navbat bilan)</label>
    <label class="ck"><input type="checkbox" data-opt="grat" ${st.opt.grat?'checked':''}> «Nimaga shukr qildim» qatorlari</label>
    <label class="ck"><input type="checkbox" data-opt="extra" ${st.opt.extra?'checked':''}> Uyqu va ob-havo maydonlari</label></div>
   <div class="box stack"><h3 style="margin:0">Teglar</h3><p class="muted small" style="margin:0">Bosib nomini o‘zgartiring; × — ro‘yxatdan olib tashlash (yozuvlardagi teglar saqlanib qoladi).</p>
    <div class="chips">${st.tags.map(t=>`<span class="chip kd-tc"><button class="link" data-rtag="${esc(t)}" title="Nomini o‘zgartirish">${esc(t)}</button><span class="muted tiny">${cnt[t]||0}</span><button class="kd-tdel" data-xtag="${esc(t)}" aria-label="«${esc(t)}» tegini olib tashlash">×</button></span>`).join('')||'<span class="muted small">Teg yo‘q</span>'}</div>
    <form class="row" id="kd-tagf"><input id="kd-tagn" placeholder="Yangi teg" aria-label="Yangi teg" autocomplete="off"><button class="ghost">Qo‘shish</button></form><button class="link small" id="kd-tagdef" style="align-self:flex-start">Standart teglarni qaytarish</button></div>
   <div class="box stack"><h3 style="margin:0">Eksport</h3><p class="muted small" style="margin:0">Yozuvlarni oddiy matn ko‘rinishida nusxalab, xohlagan joyga saqlang.</p>
    <select id="kd-exr" aria-label="Davr"><option value="all">Barcha yozuvlar (${st.entries.length})</option><option value="month">Joriy oy</option><option value="30">So‘nggi 30 kun</option><option value="year">Joriy yil</option></select>
    <button id="kd-exb">Matn sifatida nusxalash</button></div>
  </div>
  <div class="box kd-dz"><h3 style="margin:0 0 6px" class="bad">Barcha yozuvlarni o‘chirish</h3><p class="muted small" style="margin:0 0 10px">${st.entries.length} ta yozuv o‘chadi. Bir necha soniya ichida qaytarish mumkin.</p><button class="danger" id="kd-wipe" ${st.entries.length?'':'disabled'}>Hammasini o‘chirish</button></div>`}
function exportText(range){let L=st.entries.slice().sort(sortE);const t=today();
  if(range=='month')L=L.filter(e=>e.date.startsWith(t.slice(0,7)));else if(range=='year')L=L.filter(e=>e.date.startsWith(t.slice(0,4)));else if(range=='30'){const f=ds(addD(pd(t),-29));L=L.filter(e=>e.date>=f)}
  return L.length?'KUNDALIK\n'+'='.repeat(30)+'\n\n'+L.map(entryText).join('\n\n'+'—'.repeat(12)+'\n\n'):''}
async function setPin(){const a=$('kd-p1').value.trim(),b=$('kd-p2').value.trim();if(!/^\d{4,12}$/.test(a)){toast('PIN 4–12 ta raqamdan iborat bo‘lsin');$('kd-p1').focus();return}if(a!=b){toast('PINlar mos kelmadi');$('kd-p2').focus();return}
  st.pin=pinHash(a);save();render();toast('PIN o‘rnatildi. Keyingi safar ochganda so‘raladi.')}
async function askPin(title){const v=await modal(title,`<input id="kd-mp" type="password" inputmode="numeric" maxlength="12" placeholder="Joriy PIN" aria-label="Joriy PIN" autocomplete="off">`,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Davom etish',value:m=>m.querySelector('#kd-mp').value}],{enter:true});
  if(v==null)return false;if(pinHash(v.trim())!=st.pin){toast('Noto‘g‘ri PIN');return false}return true}

/* ---------- uslublar ---------- */
const CSS=`<style>
#kundalik .kd-face{flex:none;display:block}
#kundalik .kd-yoz{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:22px;align-items:start}
#kundalik .kd-dn>.row{flex-wrap:nowrap}#kundalik .kd-dn input[type=date]{width:auto;flex:0 1 170px}
#kundalik .kd-dt{margin:12px 0 8px}
#kundalik #kd-ents{margin-bottom:10px}#kundalik #kd-ents .chip{min-height:38px}
#kundalik .kd-ed{display:flex;flex-direction:column;gap:10px}
#kundalik .kd-moods{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
#kundalik .kd-moods button{display:flex;flex-direction:column;align-items:center;gap:4px;background:var(--soft);color:var(--ink);border:2px solid transparent;padding:10px 2px 8px;min-height:84px;font-weight:500;font-size:13px;white-space:normal;line-height:1.2;text-align:center}
#kundalik .kd-moods button:hover{background:var(--soft2)}
#kundalik .kd-moods button .kd-face{opacity:.55;transition:transform .15s,opacity .15s}
#kundalik .kd-moods button.on{border-color:var(--mc);background:color-mix(in srgb,var(--mc) 14%,var(--card))}
#kundalik .kd-moods button.on .kd-face{opacity:1;transform:scale(1.12)}
#kundalik .kd-en{display:flex;width:100%}#kundalik .kd-en button{flex:1;display:flex;align-items:center;justify-content:center;gap:6px}
#kundalik .kd-eb{display:inline-flex;gap:2px;align-items:flex-end;height:14px}#kundalik .kd-eb i{width:3px;background:currentColor;border-radius:1px;opacity:.7}
#kundalik .kd-eb i:nth-child(1){height:4px}#kundalik .kd-eb i:nth-child(2){height:6px}#kundalik .kd-eb i:nth-child(3){height:9px}#kundalik .kd-eb i:nth-child(4){height:11px}#kundalik .kd-eb i:nth-child(5){height:14px}
#kundalik .kd-en button.on .kd-eb i{background:var(--acc);opacity:1}
#kundalik .kd-ntag{width:110px!important;min-height:34px!important;padding:4px 12px!important;border-radius:20px!important}
#kundalik .kd-pr{background:var(--accs);border-radius:var(--r);padding:12px 14px;display:flex;flex-direction:column;gap:6px}
#kundalik .kd-pr .muted{letter-spacing:.06em;font-weight:600}
#kundalik .kd-prq{font-weight:600;font-size:17px;line-height:1.35}
#kundalik .kd-pa{min-height:80px;background:var(--card)!important}
#kundalik #kd-txt{min-height:200px}
#kundalik .kd-grat{display:flex;flex-direction:column;gap:6px}
#kundalik .kd-grat label{display:flex;align-items:center;gap:8px}#kundalik .kd-grat label>span{width:26px;height:26px;border-radius:50%;background:var(--soft2);display:grid;place-items:center;font-size:13px;font-weight:600;flex:none}
#kundalik .kd-ex{display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px;align-items:start}
#kundalik .kd-acts{margin-top:6px}
#kundalik .kd-side{display:flex;flex-direction:column;gap:12px;position:sticky;top:12px}
#kundalik .kd-side .box{padding:14px}
#kundalik .kd-mem{border-left:4px solid var(--acc)}
#kundalik .kd-memi{border-top:1px solid var(--line);padding-top:8px;margin-top:8px}#kundalik .kd-memi p{margin:6px 0 2px}
#kundalik .kd-wk{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px;margin-top:8px}
#kundalik .kd-wkd{background:transparent;color:var(--mut);display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px 0;min-height:52px;font-size:12px;font-weight:500}
#kundalik .kd-wkd:hover,#kundalik .kd-wkd.on{background:var(--soft)}#kundalik .kd-wkd.on{color:var(--ink);outline:1px solid var(--line)}
#kundalik .kd-mini{grid-template-columns:1fr 1fr}
#kundalik .kd-lock{max-width:420px;margin:30px auto;text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px;padding:28px 20px}
#kundalik .kd-lock h3{margin:6px 0 0}#kundalik .kd-lock p{margin:0}#kundalik .kd-lock form{width:100%;max-width:300px;margin-top:8px}
#kundalik .kd-lock input{text-align:center;letter-spacing:.3em}
#kundalik .kd-filt{display:grid;grid-template-columns:minmax(0,2fr) repeat(3,minmax(0,1fr));gap:8px;margin-bottom:10px}
#kundalik .kd-mf{margin-bottom:10px}
#kundalik .kd-dh{margin:18px 0 8px;font-size:14px;color:var(--mut);font-weight:600}
#kundalik .kd-card,.kd-mod .kd-card{background:var(--soft);border-radius:var(--r);padding:14px 16px;border-left:4px solid var(--mc);margin-bottom:10px}
#kundalik .kd-ch,.kd-mod .kd-ch{display:flex;gap:12px;align-items:flex-start}
#kundalik .kd-meta,.kd-mod .kd-meta{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
#kundalik .kd-q,.kd-mod .kd-q{margin-top:10px;padding:8px 12px;background:var(--card);border-radius:10px}
#kundalik .kd-tx,.kd-mod .kd-tx{white-space:pre-wrap;margin-top:10px;overflow-wrap:anywhere}
#kundalik .kd-tx.cut{display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden}
#kundalik .kd-card.full .kd-tx.cut{display:block}
#kundalik .kd-gr ol,.kd-mod .kd-gr ol{margin:2px 0 0;padding-left:22px}#kundalik .kd-gr,.kd-mod .kd-gr{margin-top:8px}
#kundalik .kd-card mark{background:var(--accs);color:var(--acc2);border-radius:3px}
#kundalik .kd-ct{min-width:130px;text-align:center}
#kundalik .kd-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
#kundalik .kd-cwh{text-align:center;color:var(--mut);font-size:13px;font-weight:500}
#kundalik .kd-cd{position:relative;background:var(--soft);color:var(--ink);min-height:68px;padding:6px 4px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:4px;font-weight:500;border:2px solid transparent}
#kundalik .kd-cd.has{background:color-mix(in srgb,var(--mc,var(--mut)) 22%,var(--card))}
#kundalik .kd-cd:hover:not(:disabled){border-color:var(--mc,var(--line))}
#kundalik .kd-cd.td{border-color:var(--acc)}
#kundalik .kd-cd:disabled{opacity:.4;cursor:default}
#kundalik .kd-cc{position:absolute;top:3px;right:5px;font-size:11px;color:var(--mut)}
#kundalik .kd-ms{margin-top:14px}
#kundalik .kd-leg{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:12px}#kundalik .kd-leg span{display:inline-flex;align-items:center;gap:6px}
#kundalik .kd-leg i{width:12px;height:12px;border-radius:3px;display:inline-block}#kundalik .kd-leg i.kd-none,#kundalik .kd-px.e{background:var(--soft2)}
#kundalik .kd-year{display:grid;grid-template-columns:34px repeat(31,minmax(12px,1fr));gap:3px;min-width:460px;align-items:center}
#kundalik .kd-px{display:block;aspect-ratio:1;border-radius:3px;padding:0;min-height:0;width:100%}
#kundalik button.kd-px:hover{outline:2px solid var(--ink)}
#kundalik .kd-px.f{opacity:.35}#kundalik .kd-px.td{outline:2px solid var(--acc)}
#kundalik .kd-ym,#kundalik .kd-yn{font-size:11px;color:var(--mut);text-align:center}
#kundalik .kd-tiles,#kundalik .kd-ms{grid-template-columns:repeat(auto-fit,minmax(125px,1fr))}
#kundalik .kd-chart{display:grid;grid-template-columns:24px minmax(0,1fr);gap:8px}
#kundalik .kd-yax{display:flex;flex-direction:column;justify-content:space-between;height:200px;padding:0}
#kundalik .kd-plot svg{display:block;width:100%;height:200px;background:var(--soft);border-radius:10px;overflow:visible}
#kundalik .kd-gl{stroke:var(--line);stroke-width:1;vector-effect:non-scaling-stroke}
#kundalik .kd-ln{fill:none;stroke:var(--ink);stroke-width:2;vector-effect:non-scaling-stroke;stroke-linejoin:round;opacity:.75}
#kundalik .kd-ma{fill:none;stroke:var(--acc);stroke-width:3;vector-effect:non-scaling-stroke;stroke-dasharray:6 4;stroke-linejoin:round}
#kundalik .kd-dots path{stroke-width:9;stroke-linecap:round;vector-effect:non-scaling-stroke}
#kundalik .kd-xax{display:flex;justify-content:space-between;margin-top:4px}
#kundalik .kd-sg h3{margin-top:22px}#kundalik .kd-bars .bar{grid-template-columns:122px minmax(0,1fr) auto}#kundalik .kd-bars .bar>span.row{flex-wrap:nowrap;white-space:nowrap}
#kundalik .kd-corr{display:flex;flex-direction:column;gap:6px;max-width:640px}
#kundalik .kd-cr{display:grid;grid-template-columns:130px minmax(0,1fr) 48px;gap:10px;align-items:center}
#kundalik .kd-crb{position:relative;height:12px;background:var(--soft);border-radius:6px}
#kundalik .kd-crb::after{content:"";position:absolute;left:50%;top:-3px;bottom:-3px;width:1px;background:var(--mut)}
#kundalik .kd-crb i{position:absolute;top:0;bottom:0;border-radius:6px}#kundalik .kd-crb i.p{left:50%;background:var(--ok)}#kundalik .kd-crb i.n{right:50%;background:var(--bad)}
#kundalik .kd-cr>span:last-child{text-align:right;font-variant-numeric:tabular-nums}
#kundalik .kd-note{margin:0;background:var(--accs);padding:10px 12px;border-radius:10px}
#kundalik .kd-tc{padding-right:4px;gap:4px}#kundalik .kd-tc .link{color:var(--ink);font-size:14px;min-height:30px}
#kundalik .kd-tdel{background:none;color:var(--mut);border:0;width:30px;min-height:30px;padding:0;font-size:18px;border-radius:50%}#kundalik .kd-tdel:hover{background:var(--soft2);color:var(--bad)}
#kundalik .kd-dz{border-color:var(--bad);margin-top:16px}
.kd-mod .kd-card{background:var(--soft);border-radius:12px;padding:12px 14px;border-left:4px solid var(--mc);margin-bottom:10px}
.kd-mod .kd-face{flex:none}.kd-mod ol{padding-left:22px}
@media(max-width:1000px){#kundalik .kd-yoz{grid-template-columns:minmax(0,1fr)}#kundalik .kd-side{position:static}}
@media(max-width:640px){#kundalik .kd-filt{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}#kundalik #kd-q{grid-column:1/-1}
 #kundalik .kd-moods button{font-size:11px;min-height:76px;padding:8px 1px 6px}#kundalik .kd-moods .kd-face{width:32px;height:32px}
 #kundalik .kd-ex{grid-template-columns:minmax(0,1fr)}#kundalik .kd-cd{min-height:50px;padding:4px 2px}#kundalik .kd-cd .kd-face{width:18px;height:18px}#kundalik .kd-grid{gap:3px}
 #kundalik .kd-cr{grid-template-columns:96px minmax(0,1fr) 42px}#kundalik .kd-en button{padding:6px 4px}}
</style>`;

/* ---------- ilova ---------- */
FI.app('kundalik',{
 init(sec){el=sec;st=load();locked=!!st.pin;
  sec.innerHTML=CSS+`<div class="head"><div><h2>Kundalik</h2><p class="sub">Kayfiyat, o‘ylar va shukronalar — har kuni bir necha daqiqa.</p></div>
   <div class="row tight"><button class="ghost" id="kd-lockb" hidden>Qulflash</button><button class="ghost" id="kd-exp">Hammasini nusxalash</button></div></div>
   <div class="seg" id="kd-tabs" role="group" aria-label="Bo‘lim" style="margin-bottom:16px"></div><div id="kd-v"></div>`;
  $('kd-lockb').onclick=()=>{cleanup();locked=true;render()};
  $('kd-exp').onclick=e=>{const t=exportText('all');if(t)copy(t,e.currentTarget);else toast('Hali yozuv yo‘q')};
  sec.addEventListener('submit',e=>{e.preventDefault();if(e.target.id=='kd-unf')unlock();else if(e.target.id=='kd-tagf'){const v=$('kd-tagn').value.trim().toLowerCase();if(!v)return;if(!st.tags.includes(v))st.tags.push(v);save();render();$('kd-tagn').focus()}});
  sec.addEventListener('click',async e=>{const T=e.target,c=s=>T.closest(s);let b;
    if(c('#kd-forgot'))return forgot();
    if(b=c('[data-view]')){if(st.ui.view=='yoz')cleanup();st.ui.view=b.dataset.view;save();render();return}
    /* yozish */
    if(b=c('[data-nav]')){const n=+b.dataset.nav;gotoDate(n?ds(addD(pd(selDate),n)):today());return}
    if(b=c('[data-mood]')){const m=+b.dataset.mood;const E=touch(x=>x.mood=x.mood==m?0:m);$$('[data-mood]',sec).forEach(x=>{const on=+x.dataset.mood==E.mood;x.classList.toggle('on',on);x.setAttribute('aria-checked',on);x.tabIndex=(E.mood||3)==+x.dataset.mood?0:-1});drawEnts();refreshSide();return}
    if(b=c('[data-en]')){const m=+b.dataset.en;const E=touch(x=>x.energy=x.energy==m?0:m);$$('[data-en]',sec).forEach(x=>{const on=+x.dataset.en==E.energy;x.classList.toggle('on',on);x.setAttribute('aria-checked',on);x.tabIndex=(E.energy||3)==+x.dataset.en?0:-1});$('kd-enl').textContent=ENER[E.energy];return}
    if(b=c('[data-tg]')){const t=b.dataset.tg;const E=touch(x=>x.tags=x.tags.includes(t)?x.tags.filter(y=>y!=t):x.tags.concat(t));const on=E.tags.includes(t);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);return}
    if(b=c('[data-wea]')){const k=b.dataset.wea;const E=touch(x=>x.weather=x.weather==k?'':k);$$('[data-wea]',sec).forEach(x=>{const on=x.dataset.wea==E.weather;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});return}
    if(b=c('[data-sl]')){const i=$('kd-sleep');const v=Math.max(0,Math.min(24,(i.value===''?7:+i.value)+(i.value===''?0:+b.dataset.sl)));i.value=v;touch(x=>x.sleep=v);return}
    if(b=c('[data-pr]')){const a=b.dataset.pr;if(a=='next'){pShift++;renderYoz.fresh=!selId;render();return}
      if(a=='ans'){const q=el.querySelector('.kd-prq').textContent;touch(x=>x.prompt=q);save();render();const p=$('kd-pa');if(p)p.focus();return}
      if(a=='rm'){const E=curE();if(E){const o={p:E.prompt,a:E.pa};E.prompt='';E.pa='';save();render();if(o.a.trim())toast('Javob olib tashlandi',{undo:()=>{const x=byId(E.id);if(x){x.prompt=o.p;x.pa=o.a;save();render()}}})}return}}
    if(b=c('[data-ent]')){cleanup();selId=b.dataset.ent;render();return}
    if(c('[data-newent]'))return newEntry();
    if(c('#kd-dele')){const E=curE();if(E)delEntry(E.id);return}
    if(b=c('#kd-cpe')){const E=curE();if(E)copy(entryText(E),b);return}
    if(b=c('[data-goday]'))return gotoDate(b.dataset.goday);
    if(b=c('[data-goentry]')){const E=byId(b.dataset.goentry);if(E)gotoDate(E.date,E.id);return}
    /* lenta */
    if(b=c('[data-fm]')){lf.mood=+b.dataset.fm;lf.show=25;renderLenta();return}
    if(c('#kd-more')){lf.show+=25;drawFeed();return}
    if(b=c('[data-more]')){const a=b.closest('.kd-card');a.classList.toggle('full');b.textContent=a.classList.contains('full')?'Qisqartirish':'Davomini o‘qish';return}
    if(b=c('[data-edit]')){const E=byId(b.dataset.edit);if(E)gotoDate(E.date,E.id);return}
    if(b=c('[data-cp]')){const E=byId(b.dataset.cp);if(E)copy(entryText(E),b);return}
    if(b=c('[data-del]')){delEntry(b.dataset.del);return}
    if(b=c('#kd-cpf')){copy(filtered().sort(sortE).map(entryText).join('\n\n'+'—'.repeat(12)+'\n\n'),b);return}
    /* kalendar */
    if(b=c('[data-cm]')){st.ui.calMode=b.dataset.cm;save();renderKal();return}
    if(b=c('[data-cnav]')){const n=+b.dataset.cnav;if(st.ui.calMode=='yil')yearV=n?yearV+n:new Date().getFullYear();else{const t=pd(today());if(!n)cal={y:t.getFullYear(),m:t.getMonth()};else{const d=new Date(cal.y,cal.m+n,1);cal={y:d.getFullYear(),m:d.getMonth()}}}renderKal();return}
    if(b=c('[data-cday]'))return dayModal(b.dataset.cday);
    /* statistika */
    if(b=c('[data-rg]')){st.ui.range=+b.dataset.rg;save();renderStat();return}
    /* sozlamalar */
    if(c('#kd-pset'))return setPin();
    if(c('#kd-lnow')){locked=true;render();return}
    if(c('#kd-pchg')){if(!await askPin('PINni o‘zgartirish'))return;st.pin='';save();render();toast('Endi yangi PIN kiriting');$('kd-p1').focus();return}
    if(c('#kd-poff')){if(!await askPin('PINni olib tashlash'))return;st.pin='';save();render();toast('PIN olib tashlandi');return}
    if(b=c('[data-rtag]')){const o=b.dataset.rtag;const n=await promptBox('Teg nomini o‘zgartirish',o);if(n==null)return;const v=n.trim().toLowerCase();if(!v||v==o)return;
      st.tags=[...new Set(st.tags.map(t=>t==o?v:t))];st.entries.forEach(x=>{if(x.tags.includes(o))x.tags=[...new Set(x.tags.map(t=>t==o?v:t))]});save();render();toast('Teg yangilandi: '+v);return}
    if(b=c('[data-xtag]')){const o=b.dataset.xtag,prev=st.tags.slice();st.tags=st.tags.filter(t=>t!=o);save();render();toast('«'+o+'» ro‘yxatdan olindi',{undo:()=>{st.tags=prev;save();render()}});return}
    if(c('#kd-tagdef')){st.tags=[...new Set(st.tags.concat(DEFTAGS))];save();render();return}
    if(b=c('#kd-exb')){const t=exportText($('kd-exr').value);if(t)copy(t,b);else toast('Bu davrda yozuv yo‘q');return}
    if(c('#kd-wipe')){if(!await confirmBox(`Barcha ${st.entries.length} ta yozuv o‘chirilsinmi?`,'O‘chirish',true))return;const snap=JSON.stringify(st.entries);st.entries=[];selId=null;save();render();
      toast('Barcha yozuvlar o‘chirildi',{undo:()=>{st.entries=JSON.parse(snap);save();render()},ms:9000});return}});
  sec.addEventListener('input',e=>{const T=e.target;
    if(T.id=='kd-txt'){touch(x=>x.text=T.value);meta();return}
    if(T.id=='kd-pa'){touch(x=>x.pa=T.value);return}
    if(T.dataset.g!=null){const i=+T.dataset.g;touch(x=>x.grat[i]=T.value);return}
    if(T.id=='kd-q'){lf.q=T.value.trim();lf.show=25;debDraw();return}});
  const debDraw=debounce(()=>drawFeed(),180);
  sec.addEventListener('change',e=>{const T=e.target;
    if(T.id=='kd-date'){if(okD(T.value))gotoDate(T.value);return}
    if(T.id=='kd-time'){if(/^\d{2}:\d{2}$/.test(T.value)&&curE()){touch(x=>x.time=T.value);save();drawEnts()}return}
    if(T.id=='kd-sleep'){const v=T.value===''?null:Math.max(0,Math.min(24,+T.value));touch(x=>x.sleep=v);return}
    if(T.id=='kd-ftag'){lf.tag=T.value;lf.show=25;drawFeed();return}
    if(T.id=='kd-fmon'){lf.month=T.value;lf.show=25;drawFeed();return}
    if(T.id=='kd-fsort'){lf.sort=T.value;drawFeed();return}
    if(T.id=='kd-ma'){st.ui.ma=T.checked;save();renderStat();return}
    if(T.id=='kd-relock'){st.opt.relock=T.checked;save();return}
    if(T.dataset.opt){st.opt[T.dataset.opt]=T.checked;save();return}});
  sec.addEventListener('keydown',e=>{const T=e.target;
    if(T.id=='kd-ntag'&&(e.key=='Enter'||e.key==',')){e.preventDefault();const v=T.value.trim().toLowerCase();if(!v)return;if(!st.tags.includes(v))st.tags.push(v);touch(x=>{if(!x.tags.includes(v))x.tags.push(v)});save();$('kd-tg').innerHTML=tagChips(curE());$('kd-ntag').focus();return}
    if(T.closest('[data-mood]'))return moveRadio(e,'data-mood');
    if(T.closest('[data-en]'))return moveRadio(e,'data-en');
    if(e.altKey&&st.ui.view=='yoz'&&!locked&&(e.key=='ArrowLeft'||e.key=='ArrowRight')){e.preventDefault();const d=ds(addD(pd(selDate),e.key=='ArrowLeft'?-1:1));if(d<=today())gotoDate(d)}});
  render()},
 onShow(){if(!el)return;if(st.ui.view!='yoz'||locked)render();else{const a=el.querySelector('.kd-side');if(a)a.innerHTML=sideHTML()}},
 onHide(){if(!st)return;save();cleanup();if(st.pin&&st.opt.relock&&!locked){locked=true;if(el)render()}},
 summary(){const s=S.get(KEY,null);const E=s&&Array.isArray(s.entries)?s.entries:(st?st.entries:sample());
  const dates=E.map(e=>e.date),sk=streaks(dates,today()),td=E.filter(e=>e.date==today());
  if(!E.length)return{value:'0 yozuv',label:'kundalikni bugun boshlang'};
  const priv=s&&s.pin;const m=td.filter(e=>e.mood).map(e=>e.mood);
  return{value:sk.cur?sk.cur+' kun':E.length+' yozuv',label:(sk.cur?'ketma-ket yozildi':'jami yozuvlar')+' · '+(td.length?(priv||!m.length?'bugun yozildi':'bugun: '+MOODS[Math.round(avg(m))].toLowerCase()):'bugun hali yozilmagan')}}
});
})();
