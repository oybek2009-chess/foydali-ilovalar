/* ====== Foydali ilovalar — umumiy yadro (window.FI) ====== */
(function(){
'use strict';
const PREFIX='fi_';
/* har bir ilova ma’lumoti oxirgi marta qachon o‘zgarganini eslab qolish (zaxiraga kirmaydi) */
const MKEY='fi~meta';let META=null,metaT=0;
const metaGet=()=>{if(!META){try{META=JSON.parse(localStorage.getItem(MKEY)||'{}')||{}}catch(e){META={}}}return META};
function touch(k){const id=String(k).split('_')[0];if(!id||id=='pref'||id=='ui'||id=='zaxira')return;metaGet()[id]=Date.now();if(!metaT)metaT=setTimeout(()=>{metaT=0;try{localStorage.setItem(MKEY,JSON.stringify(META))}catch(e){}},800)}
const S={
  get(k,d){try{const v=localStorage.getItem(PREFIX+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem(PREFIX+k,JSON.stringify(v));touch(k);return true}catch(e){return false}},
  del(k){try{localStorage.removeItem(PREFIX+k)}catch(e){}},
  keys(){const a=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(PREFIX))a.push(k.slice(PREFIX.length))}}catch(e){}return a}
};
const $=(id,root)=>root?root.querySelector('#'+id):document.getElementById(id);
const $$=(sel,root)=>[...(root||document).querySelectorAll(sel)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ds(new Date());
const pd=s=>{const[a,b,c]=String(s).split('-').map(Number);return new Date(a,(b||1)-1,c||1)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const addM=(d,n)=>{const x=new Date(d),day=x.getDate();x.setDate(1);x.setMonth(x.getMonth()+n);x.setDate(Math.min(day,new Date(x.getFullYear(),x.getMonth()+1,0).getDate()));return x};
const dayDiff=(a,b)=>Math.round((new Date(b.getFullYear(),b.getMonth(),b.getDate())-new Date(a.getFullYear(),a.getMonth(),a.getDate()))/864e5);
/* raqam: 1 234 567,89 */
const num=(n,dec)=>{if(n==null||isNaN(n))return '—';const neg=n<0;n=Math.abs(n);const p=dec==null?(Math.round(n*100)/100):(+n.toFixed(dec));let[i,f]=p.toString().split('.');if(/e/.test(i))return(neg?'−':'')+n.toExponential(3);if(dec!=null&&dec>0)f=(f||'').padEnd(dec,'0');return(neg?'−':'')+i.replace(/\B(?=(\d{3})+(?!\d))/g,' ')+(f?','+f:'')};
const som=n=>num(Math.round(n))+' so‘m';
const pnum=v=>{if(typeof v=='number')return v;const x=parseFloat(String(v).replace(/\s/g,'').replace(',','.'));return isNaN(x)?NaN:x};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const OYLAR=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
const HK=['Yakshanba','Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba'];
const HKs=['Ya','Du','Se','Ch','Pa','Ju','Sh'];
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const fdate=(d,wd)=>d.getDate()+'-'+OYLAR[d.getMonth()]+' '+d.getFullYear()+(wd?', '+HK[d.getDay()].toLowerCase():'');
const fshort=d=>d.getDate()+'-'+OYLAR[d.getMonth()].slice(0,3);
const PAL=['#ff4f00','#1d6fb8','#1f8a4c','#b7791f','#8e44ad','#c62828','#0f8a8a','#6b7280','#d63384','#2b9348'];
const debounce=(fn,ms)=>{let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms||250)}};

/* ---- toast ---- */
function toast(msg,opt){opt=opt||{};let box=$('toasts');if(!box){box=document.createElement('div');box.id='toasts';box.setAttribute('role','status');document.body.appendChild(box)}
  const t=document.createElement('div');t.className='toast';const sp=document.createElement('span');sp.textContent=msg;t.appendChild(sp);
  let done=false;const close=()=>{if(done)return;done=true;t.remove()};
  if(opt.undo){const b=document.createElement('button');b.textContent=opt.undoLabel||'Qaytarish';b.onclick=()=>{close();opt.undo()};t.appendChild(b)}
  box.appendChild(t);setTimeout(close,opt.ms||(opt.undo?6000:2600));return close}

/* ---- modal ---- */
function modal(title,body,buttons,opt){opt=opt||{};return new Promise(res=>{
  const m=document.createElement('div');m.className='modal';m.innerHTML=`<div role="dialog" aria-modal="true" aria-label="${esc(title)}"><h3>${esc(title)}</h3><div class="mbody"></div><div class="row end"></div></div>`;
  const bodyEl=m.querySelector('.mbody');if(typeof body=='string')bodyEl.innerHTML=body;else if(body)bodyEl.appendChild(body);
  const prev=document.activeElement;
  const close=v=>{m.remove();document.removeEventListener('keydown',key,true);if(prev&&prev.focus)prev.focus();res(v)};
  (buttons||[{label:'Yopish',value:null}]).forEach(b=>{const el=document.createElement('button');el.textContent=b.label;if(b.cls)el.className=b.cls;el.onclick=()=>close(typeof b.value=='function'?b.value(m):b.value);m.querySelector('.row.end').appendChild(el)});
  const key=e=>{if(e.key=='Escape'){e.stopPropagation();close(null)}if(e.key=='Enter'&&opt.enter&&e.target.tagName!='TEXTAREA'){e.preventDefault();const bs=m.querySelectorAll('.row.end button');bs[bs.length-1].click()}};
  document.addEventListener('keydown',key,true);m.addEventListener('mousedown',e=>{if(e.target==m)close(null)});
  document.body.appendChild(m);if(opt.onOpen)opt.onOpen(m);
  const f=m.querySelector('input,textarea,select')||m.querySelector('.row.end button:last-child');if(f)f.focus();
})}
const confirmBox=(msg,ok,danger)=>modal('Tasdiqlang',`<p>${esc(msg)}</p>`,[{label:'Bekor qilish',value:false,cls:'ghost'},{label:ok||'Ha',value:true,cls:danger?'danger':''}],{enter:true});
const promptBox=(title,value,ph)=>modal(title,`<input id="fi-pr" value="${esc(value||'')}" placeholder="${esc(ph||'')}" autocomplete="off">`,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>m.querySelector('#fi-pr').value}],{enter:true});

/* ---- clipboard ---- */
async function copy(text,btn){let ok=false;try{await navigator.clipboard.writeText(text);ok=true}catch(e){}
  if(!ok){try{const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();ok=document.execCommand('copy');ta.remove()}catch(e){}}
  if(btn){const o=btn.dataset.lbl||btn.textContent;btn.dataset.lbl=o;btn.textContent=ok?'Nusxa olindi':'Nusxa olinmadi';setTimeout(()=>btn.textContent=o,1500)}else toast(ok?'Nusxa olindi':'Nusxa olib bo‘lmadi — matnni belgilab nusxa oling');return ok}

/* ---- ilovalar ro‘yxati ---- */
const APPS=[
 ['bosh','Bosh sahifa'],
 ['vazifalar','Vazifalar'],['odatlar','Odatlar'],['xarajatlar','Moliya'],['pomodoro','Pomodoro'],
 ['konvertor','Konvertor'],['kredit','Kredit va omonat'],['sana','Yosh va sana'],['eslatmalar','Eslatmalar'],
 ['parol','Parol'],['tmi','Salomatlik'],['hisob','Hisobni bo‘lish'],['matn','Matn vositalari'],
 ['kalkulyator','Kalkulyator'],['sekundomer','Sekundomer va taymer'],['tasodif','Tasodifiy tanlov'],['qrkod','QR-kod'],['kartochka','So‘z kartochkalari'],
 ['yozish','Yozish tezligi'],['kundalik','Kundalik'],['jadval','Dars jadvali'],['kommunal','Kommunal to‘lovlar'],['xarid','Xarid ro‘yxati'],
 ['namoz','Namoz vaqtlari'],['tasbeh','Tasbeh va sanagich'],['zakot','Zakot kalkulyatori'],['maosh','Ish haqi'],['qarz','Qarz daftari'],['jamgarma','Jamg‘arma maqsadlari'],['avto','Avtomobil daftari'],['tugilgan','Tug‘ilgan kunlar'],['retsept','Retseptlar'],['dori','Dorilar jadvali'],['uyqu','Uyqu'],['sport','Mashg‘ulotlar'],['kitob','Kitob o‘qish'],['matematika','Og‘zaki hisob'],['shaxmat','Shaxmat soati'],
 ['hujjat','Hujjat namunalari'],['rang','Rang vositalari'],['asboblar','O‘lchov asboblari'],['qurilish','Qurilish kalkulyatori'],['savdo','Savdo daftari'],['suv','Suv ichish'],['homila','Homiladorlik'],['baho','Baholar'],['sudoku','Sudoku'],['xatm','Qur’on xatmi'],
 ['sayohat','Sayohat rejasi'],['toy','To‘y va tadbir'],['ijara','Ijara daftari'],['gul','Gullar parvarishi'],['ishvaqti','Ish vaqti hisobi'],['diktofon','Diktofon'],['metronom','Metronom va tyuner'],['test','Test tuzish'],['xotira','Xotira o‘yini'],['xo','X va O'],
 ['hijriy','Hijriy taqvim'],['nafas','Nafas va xotirjamlik'],['oshxona','Oshxona yordamchisi'],['hayvon','Uy hayvonlari'],['rasm','Rasm vositalari'],['dasturchi','Dasturchi vositalari'],['faktura','Hisob-faktura va chek'],['shajara','Oila shajarasi'],['ilon','Ilon o‘yini'],['minalar','Minalar'],['obuna','Obunalar'],['buyumlar','Uy buyumlari'],['elektr','Elektr sarfi'],['ishqidiruv','Ish qidirish daftari'],['davomat','Davomat jurnali'],['menyu','Haftalik menyu'],['ovozli','Matnni ovozli o‘qish'],['chizish','Rasm chizish'],['pianino','Pianino'],['shashka','Shashka'],
 ['zaxira','Sozlamalar va zaxira']];
const DESC={
 vazifalar:'Ro‘yxatlar, muddatlar, muhimlik, takrorlanuvchi ishlar',odatlar:'Kunlik odatlar, seriyalar va oylik kalendar',
 xarajatlar:'Kirim-chiqim, byudjet, takroriy to‘lovlar',pomodoro:'Diqqat taymeri, tanaffuslar va statistika',
 konvertor:'16 toifa: birliklar, valyuta, son tizimlari',kredit:'Kredit jadvali, omonat foizi, takliflarni taqqoslash',
 sana:'Aniq yosh, sanalar farqi, ish kunlari, kalendar',eslatmalar:'Qadash, rang, teglar, belgilanadigan ro‘yxatlar',
 parol:'Kuchli parol, esda qoladigan ibora, PIN, tekshirish',tmi:'TMI, kaloriya, ideal vazn, suv, vazn jurnali',
 hisob:'Hisobni bo‘lish va guruh xarajatlari',matn:'Lotin↔Kirill, topish-almashtirish, hisoblagich',
 kalkulyator:'Oddiy, ilmiy, foiz, QQS va kasrlar',sekundomer:'Sekundomer, taymerlar, HIIT, dunyo soati',
 tasodif:'G‘ildirak, tanga va zar, g‘olib, jamoalar',qrkod:'QR-kod yaratish va rasmdan o‘qish',
 kartochka:'Takrorlash tizimi bilan so‘z yodlash',yozish:'Yozish tezligi testi va natijalar tarixi',
 kundalik:'Kayfiyat, minnatdorchilik, kalendar va statistika',jadval:'Haftalik jadval, hozirgi dars, uy vazifalari',
 kommunal:'Hisoblagichlar, tariflar, to‘lovlar tarixi',xarid:'Narxli xarid ro‘yxati, byudjet, shablonlar',
 zaxira:'Ko‘rinish, zaxira nusxa va ma’lumotlar',
 hijriy:'Milodiy↔hijriy, oy kalendari, muhim sanalar',nafas:'Nafas mashqlari, tinchlanish, jurnal',oshxona:'Bir nechta taymer, o‘lchovlar, retseptni moslash',hayvon:'Ovqatlantirish, emlash eslatmasi, vazn, xarajat',rasm:'O‘lcham, siqish, kesish, filtr, suv belgisi',dasturchi:'JSON, Base64, hash, regex, diff, UUID',faktura:'Hisob-faktura, taklif, chek, summa so‘z bilan',shajara:'Shajara daraxti, qarindoshlik nomlari',ilon:'Devorli, devorsiz, to‘siqli va vaqtli rejimlar',minalar:'Mantiqiy o‘yin, taxminsiz taxtalar, maslahat',obuna:'To‘lov sanalari, oylik va yillik jami, tejash',buyumlar:'Kafolat muddatlari, joylashuv, kimga berilgan',elektr:'Qurilmalar sarfi, tarif, tejash, hisoblagich',ishqidiruv:'Arizalar bosqichi, suhbatga tayyorgarlik',davomat:'Guruhlar, davomat, baholar, oylik jadval',menyu:'Ovqat rejasi, xarid ro‘yxati, narx',ovozli:'Matnni o‘qib berish va ovozdan yozish',chizish:'Qalam, shakllar, qatlamlar, bo‘yash',pianino:'Ekrandagi pianino, yozib olish, o‘rganish',shashka:'Rus va xalqaro qoidalar, kompyuter bilan',
 sayohat:'Marshrut, yuklar ro‘yxati, byudjet, hujjatlar',toy:'Mehmonlar, stollar, byudjet, osh hisobi, taklifnoma',ijara:'Ijara to‘lovlari, qarzdorlik, hisoblagichlar, daromad',gul:'Sug‘orish, o‘g‘itlash, bugungi ishlar, tarix',ishvaqti:'Taymer, loyihalar, haftalik jadval, hisob-faktura',diktofon:'Ovoz yozish, belgilar, tezlik, saqlash',metronom:'Aniq metronom, ritm, tyuner, mashq jurnali',test:'Savollar, javob turlari, test topshirish, natijalar',xotira:'Juftlik, ketma-ketlik, raqamlar o‘yinlari',xo:'Kompyuter bilan, ikki kishi, katta taxta',
 hujjat:'Ariza, tushuntirish xati, ishonchnoma, tilxat',rang:'HEX/RGB/HSL, palitralar, kontrast, gradient',asboblar:'Chizg‘ich, daraja, kompas, shovqin o‘lchagich',qurilish:'Sotix, g‘isht, beton, kafel, bo‘yoq, smeta',savdo:'Tovarlar, ombor, sotuv, foyda, nasiya',suv:'Kunlik me’yor, stakanlar, eslatma, tarix',homila:'Tug‘ish sanasi, haftalar, tepish va to‘lg‘oq hisobi',baho:'O‘rtacha ball, GPA, chorak va semestr',sudoku:'4 daraja, qalamcha, maslahat, kunlik jumboq',xatm:'O‘qish rejasi, juzlar, kunlik sahifa, guruh xatmi',
 namoz:'Bomdoddan Xuftongacha, keyingi namozgacha sanoq, oylik jadval, qibla',tasbeh:'Zikrlar, 33/99 maqsad, kunlik tarix, sanagichlar',zakot:'Nisob, 2,5 % zakot, fitr sadaqasi, fidya',maosh:'Hisoblangan va qo‘lga tegadigan maosh, soliq, ta’til puli',qarz:'Kim kimga qarzdor, qisman to‘lovlar, muddatlar',jamgarma:'Maqsadlar, oylik reja, 52 haftalik jamg‘arma',avto:'Yoqilg‘i sarfi, servis eslatmalari, xarajatlar',tugilgan:'Yaqinlashayotgan sanalar, sovg‘alar, tabrik matnlari',retsept:'O‘zbek taomlari, porsiyani hisoblash, pishirish rejimi',dori:'Bugungi dozalar, kurs, qoldiq va eslatma',uyqu:'Uyqu sikllari, jurnal, o‘rtacha davomiylik, oq shovqin',sport:'Yondashuvlar, dam olish taymeri, rekordlar, progress',kitob:'O‘qish jurnali, yillik maqsad, iqtiboslar',matematika:'Misollar, sprint, ko‘paytirish jadvali',shaxmat:'Ikki o‘yinchi soati: Fisher, kechikish, nazoratlar',bosh:'Barcha ilovalar va bugungi holat'};
const GROUPS=[
 ['Kundalik ishlar',['vazifalar','odatlar','eslatmalar','kundalik','jadval','xarid','tugilgan','retsept','sayohat','toy','gul','oshxona','menyu','hayvon','buyumlar','shajara','ishqidiruv']],
 ['Pul va hisob-kitob',['xarajatlar','kredit','hisob','kommunal','maosh','qarz','jamgarma','avto','savdo','ijara','faktura','obuna']],
 ['Hisoblagichlar',['kalkulyator','konvertor','sana','qurilish','elektr']],
 ['Salomatlik',['tmi','dori','uyqu','sport','suv','homila','nafas']],
 ['Vaqt',['pomodoro','sekundomer','shaxmat','ishvaqti']],
 ['O‘rganish',['kartochka','yozish','kitob','matematika','baho','test','davomat']],
 ['O‘yinlar',['sudoku','xotira','xo','shashka','minalar','ilon']],
 ['Ijod',['chizish','pianino','metronom']],
 ['Ibodat',['namoz','tasbeh','zakot','xatm','hijriy']],
 ['Vositalar',['matn','parol','qrkod','tasodif','hujjat','rang','asboblar','diktofon','ovozli','rasm','dasturchi']]];
const GCOL=['#ff4f00','#1f8a4c','#1d6fb8','#d63384','#8e44ad','#b7791f','#2b7a4b','#c0392b','#c2410c','#0f8a8a'];
const groupOf=id=>GROUPS.findIndex(g=>g[1].includes(id));
const ICONS={
 bosh:'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
 vazifalar:'M4 4h16v16H4z M8 12l3 3 5-6',
 odatlar:'M21 12a9 9 0 1 1-9-9 M21 4l-9 9-3-3',
 xarajatlar:'M3 7h18v13H3z M3 7l2.5-3h13L21 7 M16 13.5h2',
 pomodoro:'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M12 9v4l3 2 M9 2h6',
 konvertor:'M4 8h15l-4-4 M20 16H5l4 4',
 kredit:'M3 10l9-6 9 6 M5 10v8 M9.5 10v8 M14.5 10v8 M19 10v8 M3 20h18',
 sana:'M4 6h16v14H4z M4 10h16 M8 3v4 M16 3v4 M8 14h2 M14 14h2',
 eslatmalar:'M5 3h10l4 4v14H5z M15 3v4h4 M8 12h8 M8 16h6',
 parol:'M6 11h12v10H6z M8 11V8a4 4 0 0 1 8 0v3 M12 15v2',
 tmi:'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z M8 11h2l1-2 2 4 1-2h2',
 hisob:'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M3 20a6 6 0 0 1 12 0 M17 11a3 3 0 1 0 0-6 M21 20a6 6 0 0 0-4-5.6',
 matn:'M4 7V4h16v3 M12 4v16 M9 20h6',
 kalkulyator:'M6 3h12v18H6z M9 7h6 M9 12h.01 M12 12h.01 M15 12h.01 M9 16h.01 M12 16h.01 M15 16h.01',
 sekundomer:'M12 22a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M12 10v4 M10 2h4 M18 6l1.5-1.5',
 tasodif:'M4 4h16v16H4z M8.5 8.5h.01 M15.5 8.5h.01 M12 12h.01 M8.5 15.5h.01 M15.5 15.5h.01',
 qrkod:'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h2v2h-2z M18 18h2v2h-2z M18 14h2 M14 18h2',
 kartochka:'M8 3h12v14H8z M4 7v14h12',
 yozish:'M3 7h18v10H3z M7 11h.01 M11 11h.01 M15 11h.01 M8 14h8',
 kundalik:'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z M5 17a3 3 0 0 1 3-3h11',
 jadval:'M3 5h18v14H3z M3 10h18 M9 5v14 M15 5v14',
 kommunal:'M13 2L4 14h7l-1 8 9-12h-7z',
 xarid:'M3 4h2l2.5 11h11L21 7H7 M9 20h.01 M18 20h.01',
 namoz:'M12 3a6 6 0 1 0 6 9 7 7 0 1 1-6-9z M18 3v4 M16 5h4',
 tasbeh:'M12 5a2 2 0 1 0 0-.01 M7 7a2 2 0 1 0 0-.01 M17 7a2 2 0 1 0 0-.01 M5 12a2 2 0 1 0 0-.01 M19 12a2 2 0 1 0 0-.01 M7 17a2 2 0 1 0 0-.01 M17 17a2 2 0 1 0 0-.01 M12 19v3 M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
 zakot:'M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z M9 12l2 2 4-4',
 maosh:'M3 6h18v12H3z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M6 9h.01 M18 15h.01',
 qarz:'M4 4h12a2 2 0 0 1 2 2v14H6a2 2 0 0 1-2-2z M8 8h6 M8 12h6 M8 16h3 M20 8v10',
 jamgarma:'M5 11a7 6 0 0 1 13-2h2v4h-2a7 6 0 0 1-3 3v3h-3v-2H9v2H6v-3.5A6 6 0 0 1 5 11z M15 10h.01 M9 6.5a3 3 0 0 1 5-1',
 avto:'M5 16h14 M3 16v-4l2-5h14l2 5v4 M3 12h18 M7 16v2 M17 16v2 M7 14h.01 M17 14h.01',
 tugilgan:'M4 21h16 M5 21v-8h14v8 M5 16c2 1 3-1 4.7 0s2.6 1 4.6 0 3 1 4.7 0 M12 13V9 M12 6a1 1 0 0 1 0-3',
 retsept:'M6 13a6 4 0 0 0 12 0z M4 13h16 M9 21h6 M12 17v4 M9 9c0-2 2-2 2-4 M13 9c0-2 2-2 2-4',
 dori:'M10.5 3.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7z M7 7l10 10',
 uyqu:'M20 14a8 8 0 1 1-10-10 7 7 0 0 0 10 10z M15 4h4l-4 4h4',
 sport:'M3 10v4 M6 7v10 M18 7v10 M21 10v4 M6 12h12',
 kitob:'M2 5h6a4 4 0 0 1 4 4v11a3 3 0 0 0-3-3H2z M22 5h-6a4 4 0 0 0-4 4v11a3 3 0 0 1 3-3h7z',
 matematika:'M5 7h5 M7.5 4.5v5 M14 7h5 M5 16.5l4 4 M9 16.5l-4 4 M14 16h5 M14 19.5h5',
 shaxmat:'M9 20h6 M8 20l1-6h6l1 6 M9 14c-1-2-1-4 0-5h6c1 1 1 3 0 5 M10 9V6h4v3 M12 3v3',
 hujjat:'M6 3h9l4 4v14H6z M14 3v5h5 M9 12h6 M9 16h6 M9 8h2',
 rang:'M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-2 2.5-2H18a3 3 0 0 0 3-3c0-4.5-4-8.5-9-8.5z M7.5 11h.01 M10 7h.01 M15 7.5h.01',
 asboblar:'M3 17l14-14 4 4-14 14z M7 13l2 2 M10 10l2 2 M13 7l2 2',
 qurilish:'M3 21h18 M5 21V11l7-6 7 6v10 M9 21v-6h6v6 M3 12l9-8 9 8',
 savdo:'M3 9l1.5-5h15L21 9 M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z M5 13v8h14v-8 M10 21v-5h4v5',
 suv:'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z M9 14a3 3 0 0 0 3 3',
 homila:'M12 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z M9 22v-6l-1-4a4 4 0 0 1 4-4h0a4 4 0 0 1 3.5 2.2c1.6.6 2.5 2.1 2.5 3.8 0 2.2-1.8 4-4 4h-1v4',
 baho:'M3 9l9-5 9 5-9 5z M7 11.5V16c0 1.5 2.5 3 5 3s5-1.5 5-3v-4.5 M21 9v5',
 sudoku:'M4 4h16v16H4z M9.3 4v16 M14.7 4v16 M4 9.3h16 M4 14.7h16',
 hijriy:'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z M17 4l.6 1.4L19 6l-1.4.6L17 8l-.6-1.4L15 6l1.4-.6z',
 nafas:'M3 8h11a3 3 0 1 0-3-3 M3 12h16a3 3 0 1 1-3 3 M3 16h8',
 oshxona:'M6 3v6a2 2 0 0 0 4 0V3 M8 9v12 M16 21V3c2.5 1 3.5 4 3.5 7H16',
 hayvon:'M12 13c-3 0-6 3.5-6 6 0 1.5 1.5 2 3 2 1.2 0 2-.6 3-.6s1.8.6 3 .6c1.5 0 3-.5 3-2 0-2.5-3-6-6-6z M6 9.5a1.8 2.2 0 1 0 0 .01 M10 6a1.8 2.2 0 1 0 0 .01 M14 6a1.8 2.2 0 1 0 0 .01 M18 9.5a1.8 2.2 0 1 0 0 .01',
 rasm:'M4 5h16v14H4z M4 16l5-5 4 4 3-3 4 4 M15.5 9a1 1 0 1 0 0 .01',
 dasturchi:'M8 8l-4 4 4 4 M16 8l4 4-4 4 M13.5 5l-3 14',
 faktura:'M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6 M9 16h3',
 shajara:'M12 3v5 M12 8H6v4 M12 8h6v4 M6 12a2 2 0 1 0 0 .01 M18 12a2 2 0 1 0 0 .01 M6 14v4 M18 14v4 M4 20h4 M16 20h4',
 ilon:'M4 18c0-3 3-3 5-3s5 0 5-3-3-3-5-3-5 0-5-3 3-3 6-3h5 M19 3.5a.5.5 0 1 0 0 .01',
 minalar:'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M5 19l2-2',
 obuna:'M4 12a8 8 0 0 1 14-5.3L20 9 M20 4v5h-5 M20 12a8 8 0 0 1-14 5.3L4 15 M4 20v-5h5',
 buyumlar:'M3 8l9-5 9 5v8l-9 5-9-5z M3 8l9 5 9-5 M12 13v8',
 elektr:'M13 2L5 13h6l-1 9 8-11h-6z',
 ishqidiruv:'M4 8h16v11H4z M9 8V5h6v3 M4 13h16',
 davomat:'M5 4h14v17H5z M9 2v4 M15 2v4 M8 11l1.5 1.5L12 10 M8 16l1.5 1.5L12 15 M14 11h2 M14 16h2',
 menyu:'M4 4h16v16H4z M4 9h16 M9 9v11 M12 13h5 M12 16h4',
 ovozli:'M4 9v6h4l5 4V5L8 9z M16 9a4 4 0 0 1 0 6 M18.5 6.5a7.5 7.5 0 0 1 0 11',
 chizish:'M4 20l4-1 11-11a2 2 0 0 0-3-3L5 16z M14 7l3 3 M4 20h6',
 pianino:'M3 5h18v14H3z M8 5v14 M13 5v14 M18 5v14 M6.5 5v8 M11.5 5v8 M16.5 5v8',
 shashka:'M12 14a7 3 0 1 0 0 .01 M5 11v3 M19 11v3 M12 8a7 3 0 1 0 0 .01 M5 8v3 M19 8v3',
 sayohat:'M3 20h18 M6 16l3-9 4 5 3-3 3 7 M16 5a2 2 0 1 0 0 .01',
 toy:'M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 11c0 5.5-7 10-7 10z M9 11h6',
 ijara:'M3 11l9-7 9 7 M5 10v10h14V10 M10 20v-5h4v5 M15 8h.01',
 gul:'M12 21v-8 M12 13c-4 0-6-3-6-7 4 0 6 3 6 7z M12 13c4 0 6-3 6-7-4 0-6 3-6 7z M7 21h10',
 ishvaqti:'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M12 9v4l3 2 M10 2h4 M19 5l1.5-1.5',
 diktofon:'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z M5 11a7 7 0 0 0 14 0 M12 18v3 M9 21h6',
 metronom:'M8 3h8l4 18H4z M12 15L17 5 M7 15h10',
 test:'M9 4h6v3H9z M6 5H5v16h14V5h-1 M8 12l2 2 4-4 M8 17h8',
 xotira:'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z M16.5 7.5h.01 M7.5 16.5h.01',
 xo:'M4 4l6 6 M10 4l-6 6 M17 14a3 3 0 1 0 0 .01 M4 14h16 M12 3v18',
 xatm:'M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z M4 19V5 M8 7h6 M8 10h4 M15.5 13l-1.5 1.5 1.5 1.5',
 zaxira:'M4 6h9 M17 6h3 M4 12h3 M11 12h9 M4 18h11 M19 18h1 M15 4v4 M9 10v4 M17 16v4',
 star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
 search:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M21 21l-4.5-4.5',
 key:'M3 7h18v10H3z M7 11h1 M11 11h1 M15 11h1 M7 14h10',
 up:'M12 19V5 M5 12l7-7 7 7',
 clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2',
 info:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 11v5 M12 8h.01',
 link:'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
 copyi:'M9 9h11v11H9z M5 15H4V4h11v1',
 trash:'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13',
 chev:'M9 6l6 6-6 6'};
const icon=(id,sz,cls)=>`<svg class="ic${cls?' '+cls:''}" viewBox="0 0 24 24" width="${sz||20}" height="${sz||20}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[id]||ICONS.bosh}"/></svg>`;
const titleOf=id=>(APPS.find(a=>a[0]==id)||[id,id])[1];
const DEF={};const inited={};let cur=null;
function app(id,def){DEF[id]=def}
const SINGLE=window.FI_SINGLE||null;
const hrefOf=id=>SINGLE?(id=='bosh'?'../':id=='zaxira'?'../#zaxira':'../'+id+'/'):'#'+id;
function go(id){if(SINGLE){if(id==SINGLE)return;location.href=hrefOf(id);return}location.hash=id}

/* ---- ko‘rinish sozlamalari ---- */
const ACCENTS=[['#ff4f00','To‘q sariq'],['#1d6fb8','Ko‘k'],['#1f8a4c','Yashil'],['#8e44ad','Binafsha'],['#c62828','Qizil'],['#0f8a8a','Feruza'],['#d63384','Pushti'],['#4f46e5','Indigo']];
const SCALES=[[.9,'Kichik'],[1,'O‘rta'],[1.1,'Katta'],[1.2,'Juda katta']];
const PREF_DEF={theme:'auto',accent:'#ff4f00',scale:1,motion:true,fav:[],recent:[],closed:{}};
let PREF=Object.assign({},PREF_DEF,S.get('ui',{}));
const savePref=()=>S.set('ui',PREF);
function applyPrefs(){const r=document.documentElement;
  if(PREF.theme!='auto'){r.dataset.theme=PREF.theme;r.dataset.fiTheme='1'}else if(r.dataset.fiTheme){delete r.dataset.theme;delete r.dataset.fiTheme}
  if(PREF.accent&&PREF.accent!='#ff4f00')r.style.setProperty('--acc',PREF.accent);else r.style.removeProperty('--acc');
  r.style.zoom=PREF.scale&&PREF.scale!=1?PREF.scale:'';
  r.classList.toggle('nomotion',!PREF.motion)}
applyPrefs();
function setPref(k,v){PREF[k]=v;savePref();applyPrefs();renderNav()}
function toggleFav(id){const f=PREF.fav.slice();const i=f.indexOf(id);if(i<0)f.push(id);else f.splice(i,1);PREF.fav=f;savePref();renderNav();toast(i<0?`"${titleOf(id)}" sevimlilarga qo‘shildi`:`"${titleOf(id)}" sevimlilardan olindi`);return i<0}
function pushRecent(id){if(id=='bosh'||id=='zaxira')return;PREF.recent=[id].concat(PREF.recent.filter(x=>x!=id)).slice(0,6);const u=Object.assign({},PREF.use||{});u[id]=(u[id]||0)+1;PREF.use=u;const d=Object.assign({},PREF.days||{}),t=ds(new Date());d[t]=(d[t]||0)+1;const ks=Object.keys(d).sort();while(ks.length>60)delete d[ks.shift()];PREF.days=d;savePref()}

/* ---- menyu ---- */
let navQ='';
function renderNav(){const nav=$('nav');if(!nav||SINGLE)return;const q=navQ.toLowerCase().trim();
  const link=id=>`<a href="#${id}" data-id="${id}" class="${id==cur?'on':''}" title="${esc(DESC[id]||'')}">${icon(id,19)}<span class="nt">${esc(titleOf(id))}</span>${PREF.fav.includes(id)?icon('star',14,'fv'):''}</a>`;
  const nApps=APPS.length-2,curT=cur&&cur!='bosh'?titleOf(cur):'Bosh sahifa';
  let h=`<button type="button" class="nmob" id="fi-nm" aria-expanded="${nav.classList.contains('open')}" aria-controls="nav">${icon(cur||'bosh',19)}<span class="nt">${esc(curT)}</span><span class="nmc">${nav.classList.contains('open')?'Yopish':'Barcha ilovalar · '+nApps}</span>${icon('chev',16,'nmchev')}</button>`+link('bosh')+`<div class="nsearch">${icon('search',16)}<input id="fi-nq" placeholder="Menyudan qidirish" value="${esc(navQ)}" autocomplete="off" aria-label="Menyudan qidirish"></div>`;
  if(q){const m=APPS.filter(a=>a[0]!='bosh'&&(a[1].toLowerCase().includes(q)||(DESC[a[0]]||'').toLowerCase().includes(q)));h+=m.length?m.map(a=>link(a[0])).join(''):'<p class="muted small nempty">Topilmadi</p>'}
  else{if(PREF.fav.length)h+=`<div class="grp"><div class="grp-h fixed">${icon('star',14)}Sevimlilar</div>${PREF.fav.filter(id=>DESC[id]).map(link).join('')}</div>`;
    h+=GROUPS.map(([g,ids],gi)=>{const closed=PREF.closed[gi]&&!ids.includes(cur);return`<div class="grp${closed?' closed':''}"><button class="grp-h" data-g="${gi}" aria-expanded="${!closed}"><i class="gdot" style="background:${GCOL[gi]}"></i>${esc(g)}<span class="gc">${ids.length}</span>${icon('chev',14,'gchev')}</button><div class="grp-b">${ids.map(link).join('')}</div></div>`}).join('')}
  h+='<hr>'+link('zaxira')+`<button class="nhelp" id="fi-help">${icon('key',19)}<span class="nt">Klaviatura tugmalari</span><kbd>?</kbd></button>`;
  const had=document.activeElement&&document.activeElement.id=='fi-nq';const pos=had?document.activeElement.selectionStart:0;
  nav.innerHTML=h;if(had){const i=$('fi-nq');i.focus();i.setSelectionRange(pos,pos)}}
function navEvents(){const nav=$('nav');
  nav.addEventListener('input',e=>{if(e.target.id=='fi-nq'){navQ=e.target.value;renderNav()}});
  nav.addEventListener('keydown',e=>{if(e.target.id=='fi-nq'){if(e.key=='Escape'){navQ='';renderNav()}if(e.key=='Enter'){const a=nav.querySelector('a[data-id]:not([data-id=bosh])');if(a){e.preventDefault();navQ='';go(a.dataset.id);renderNav()}}}});
  const setOpen=v=>{nav.classList.toggle('open',v);if(!v)navQ='';renderNav();if(v){const i=$('fi-nq');if(i&&matchMedia('(hover:hover)').matches)i.focus({preventScroll:true})}};
  document.addEventListener('keydown',e=>{if(e.key=='Escape'&&nav.classList.contains('open')&&!document.querySelector('.modal')){setOpen(false);const b=$('fi-nm');b&&b.focus()}});
  document.addEventListener('click',e=>{if(nav.classList.contains('open')&&e.target.isConnected&&!e.target.closest('nav'))setOpen(false)});
  nav.addEventListener('click',e=>{if(e.target.closest('#fi-nm')){setOpen(!nav.classList.contains('open'));return}if(e.target.closest('a[data-id]')&&nav.classList.contains('open')){nav.classList.remove('open');navQ=''}const g=e.target.closest('.grp-h[data-g]');if(g){const gi=g.dataset.g;PREF.closed=Object.assign({},PREF.closed,{[gi]:!PREF.closed[gi]});savePref();renderNav();return}
    if(e.target.closest('#fi-help'))keyHelp()})}

function route(){let h=location.hash.slice(1);if(!APPS.some(a=>a[0]==h))h='bosh';
  if(cur&&cur!=h&&DEF[cur]&&DEF[cur].onHide)try{DEF[cur].onHide()}catch(e){console.error(e)}
  for(const[id]of APPS){const s=$(id);if(s)s.hidden=id!=h}
  const sec=$(h);
  if(!inited[h]){inited[h]=true;const d=DEF[h];if(d&&d.init){try{d.init(sec)}catch(e){console.error(e);sec.innerHTML=`<div class="err"><b>Bu ilovani ochishda xato yuz berdi.</b><br><span class="mono tiny">${esc(e.message)}</span></div>`}}else if(!d)sec.innerHTML='<div class="err">Ilova yuklanmadi.</div>'}
  if(DEF[h]&&DEF[h].onShow)try{DEF[h].onShow()}catch(e){console.error(e)}
  cur=h;pushRecent(h);renderNav();abar(h);related(h);document.title=(h=='bosh'?'':titleOf(h)+' · ')+'Foydali ilovalar';
  const on=$$('nav a.on')[0];if(on&&innerWidth<860)on.scrollIntoView({block:'nearest',inline:'center'});
  if(window.scrollY>200)window.scrollTo(0,0)}

/* ---- bosh sahifa ---- */
let clockT=null;
const summ=id=>{const d=DEF[id];if(d&&d.summary){try{const s=d.summary();if(s)return s}catch(e){}}return{value:'',label:''}};
function card(id){const s=summ(id),gi=groupOf(id),fav=PREF.fav.includes(id);
  return`<div class="dcard" style="--g:${GCOL[gi]||'var(--acc)'}"><a href="${hrefOf(id)}" class="dlink"><span class="dic">${icon(id,22)}</span><b>${esc(titleOf(id))}</b><span class="dd">${esc(DESC[id]||'')}</span><span class="v">${esc(s.value)}</span><span class="l">${esc(s.label)}</span>${changedAt(id)?`<span class="dt">${icon('clock',13)}${esc(ago(changedAt(id)))}</span>`:''}</a>${isNew(id)?'<em class="newb dnew">yangi</em>':''}<button class="dfav${fav?' on':''}" data-fav="${id}" aria-pressed="${fav}" aria-label="${fav?'Sevimlilardan olish':'Sevimlilarga qo‘shish'}" title="${fav?'Sevimlilardan olish':'Sevimlilarga qo‘shish'}">${icon('star',18)}</button></div>`}
app('bosh',{init(el){el.innerHTML=`<div class="hero"><div><h2 id="bosh-hi"></h2><p class="sub" id="bosh-d"></p><div class="today" id="bosh-t" aria-label="Bugungi kun haqida"></div></div><div class="sb-wrap"><div class="clock mono" id="bosh-c" aria-label="Hozirgi vaqt — katta soatni ochish"></div><div class="sb-btns"><button type="button" class="ghost sm" id="sb-big" title="Soatni kattalashtirish">Kattalashtirish</button><button type="button" class="ghost sm" id="sb-set" title="Soat uslubi, shrifti va foni">Soat uslubi</button></div></div></div>
  <div class="dsearch">${icon('search',20)}<input id="bosh-q" placeholder="77 ta ilova ichidan qidiring: masalan, kredit, parol, vaqt…" autocomplete="off" aria-label="Ilova qidirish"><kbd>/</kbd></div>
  <div class="dstats" id="bosh-st" aria-label="Umumiy holat"></div>
  <div class="bosh-fr"><div class="row tight" id="bosh-f"></div><label class="bosh-s"><span class="muted small">Tartib</span><select id="bosh-s" aria-label="Ilovalar tartibi"><option value="g">Guruhlar bo‘yicha</option><option value="az">Alifbo bo‘yicha</option><option value="use">Ko‘p ishlatilgan</option><option value="ch">Oxirgi o‘zgargan</option><option value="new">Yangilari oldin</option></select></label></div>
  <div id="bosh-g"></div>
  <div class="tips"><span>${icon('key',16)} Tez o‘tish: <kbd>Ctrl</kbd>+<kbd>K</kbd></span><span>Barcha tugmalar: <kbd>?</kbd></span><span>Ilovalar orasida: <kbd>Alt</kbd>+<kbd>←</kbd> <kbd>→</kbd></span><span>Ko‘rinishni o‘zgartirish: <a href="#zaxira">Sozlamalar</a></span></div>`;
  this._g=0;
  $('bosh-q').addEventListener('input',()=>this.draw());
  $('bosh-q').addEventListener('keydown',e=>{if(e.key=='Enter'){const a=el.querySelector('#bosh-g .dlink');if(a){e.preventDefault();a.click()}}if(e.key=='Escape'){e.target.value='';this.draw()}});
  $('bosh-f').addEventListener('click',e=>{const b=e.target.closest('[data-gf]');if(b){this._g=+b.dataset.gf;this.draw()}});
  $('bosh-s').value=PREF.sort||'g';$('bosh-s').addEventListener('change',e=>{setPref('sort',e.target.value);this.draw()});
  $('bosh-g').addEventListener('click',e=>{const b=e.target.closest('[data-fav]');if(b){e.preventDefault();toggleFav(b.dataset.fav);this.draw()}})},
 tick(){const n=new Date();const c=$('bosh-c');if(!c)return;if(window.FI&&FI.clock)FI.clock.paint(c,n);else c.textContent=pad(n.getHours())+':'+pad(n.getMinutes())+':'+pad(n.getSeconds())},
 onShow(){const h=new Date().getHours();$('bosh-hi').textContent=h<5?'Xayrli tun':h<11?'Xayrli tong':h<17?'Xayrli kun':'Xayrli kech';$('bosh-d').textContent='Bugun '+fdate(new Date(),true);todayStrip();
  if(window.FI&&FI.clock)FI.clock.home();this.tick();clearInterval(clockT);clockT=setInterval(()=>this.tick(),1000);this.draw()},
 onHide(){clearInterval(clockT)},
 draw(){const q=($('bosh-q').value||'').toLowerCase().trim();const all=APPS.map(a=>a[0]).filter(id=>id!='bosh'&&id!='zaxira');
  {const all2=APPS.length-2,u=PREF.use||{},top=Object.keys(u).filter(id=>DESC[id]&&groupOf(id)>=0).sort((a,b)=>u[b]-u[a]).slice(0,5),dd=PREF.days||{},td=dd[ds(new Date())]||0;let wk=0;for(let k=0;k<7;k++)wk+=dd[ds(addD(new Date(),-k))]||0;const used=Object.keys(u).filter(id=>DESC[id]).length;
   $('bosh-st').innerHTML=`<div class="ds"><b>${all2}</b><span>ilova, ${GROUPS.length} guruh</span></div><div class="ds"><b>${used}</b><span>tasi ishlatilgan</span></div><div class="ds"><b>${td}</b><span title="Bugun ochilgan ilovalar">bugun · 7 kun: ${wk}</span></div><div class="ds"><b>${PREF.fav.length}</b><span>sevimli</span></div><div class="ds"><b>${kb(totalSize())}</b><span>yozuvlar hajmi</span></div>`+(top.length&&!this._g&&!q?`<div class="ds-top"><span class="muted small">Ko‘p ishlatiladi:</span>${top.map(id=>`<a class="chip" href="${hrefOf(id)}" style="--g:${GCOL[groupOf(id)]}">${icon(id,15)}${esc(titleOf(id))}<span class="muted tiny">${u[id]}</span></a>`).join('')}</div>`:'')}
  $('bosh-f').innerHTML=[['Hammasi',0]].concat(GROUPS.map((g,i)=>[g[0],i+1])).map(([t,i])=>`<button class="chip${this._g==i?' on':''}" data-gf="${i}">${i?`<i class="gdot" style="background:${GCOL[i-1]}"></i>`:''}${esc(t)}</button>`).join('');
  let h='';
  if(q){const m=all.filter(id=>(titleOf(id)+' '+(DESC[id]||'')+' '+id).toLowerCase().includes(q));h=m.length?`<div class="dash">${m.map(card).join('')}</div>`:`<div class="empty">"${esc(q)}" bo‘yicha ilova topilmadi</div>`}
  else{const rec=PREF.recent.filter(id=>DESC[id]&&id!='zaxira');
    if(!this._g&&PREF.fav.length)h+=`<h3 class="dh">${icon('star',18)} Sevimlilar</h3><div class="dash">${PREF.fav.filter(id=>DESC[id]).map(card).join('')}</div>`;
    if(!this._g&&rec.length)h+=`<h3 class="dh">So‘nggi ochilganlar</h3><div class="chips recent">${rec.map(id=>`<a class="chip" href="${hrefOf(id)}">${icon(id,16)}${esc(titleOf(id))}</a>`).join('')}</div>`;
    const so=PREF.sort||'g';
    if(so!='g'){const u=PREF.use||{},NI=NEWAPPS.slice().reverse();let ids=this._g?GROUPS[this._g-1][1].slice():ORD();
      const nm=id=>titleOf(id).replace(/[‘’ʻʼ']/g,'');
      if(so=='az')ids.sort((a,b)=>nm(a).localeCompare(nm(b),'uz'));
      else if(so=='use')ids.sort((a,b)=>(u[b]||0)-(u[a]||0)||nm(a).localeCompare(nm(b),'uz'));
      else if(so=='ch')ids.sort((a,b)=>changedAt(b)-changedAt(a)||nm(a).localeCompare(nm(b),'uz'));
      else if(so=='new'){const r=id=>{const k=APPS.findIndex(a=>a[0]==id);return k<0?0:k};ids.sort((a,b)=>r(b)-r(a))}
      const lab={az:'Alifbo bo‘yicha',use:'Ko‘p ishlatilgan',ch:'Oxirgi o‘zgargan',new:'Yangilari oldin'}[so];
      h+=`<h3 class="dh">${esc(this._g?GROUPS[this._g-1][0]:'Barcha ilovalar')} <span class="muted small">${ids.length} ta · ${lab}</span></h3><div class="dash">${ids.map(card).join('')}</div>`;
      $('bosh-g').innerHTML=h;return}
    GROUPS.forEach(([g,ids],gi)=>{if(this._g&&this._g!=gi+1)return;h+=`<h3 class="dh"><i class="gdot" style="background:${GCOL[gi]}"></i>${esc(g)} <span class="muted small">${ids.length} ta</span></h3><div class="dash">${ids.map(card).join('')}</div>`})}
  $('bosh-g').innerHTML=h}});

/* ---- sozlamalar va zaxira ---- */
app('zaxira',{init(el){el.innerHTML=`<div class="head"><div><h2>Sozlamalar va zaxira</h2><p class="sub">Ko‘rinishni o‘zingizga moslang, ma’lumotlarni saqlab qo‘ying yoki boshqa qurilmaga ko‘chiring.</p></div></div>
 <div class="box stack" id="zx-ui"></div>
 <div class="grid g2" style="margin-top:16px">
 <div class="box stack"><h3 style="margin:0">Zaxira nusxa olish</h3><p class="muted small" style="margin:0">Barcha ma’lumot bitta matn (JSON) ko‘rinishida nusxalanadi. Uni xavfsiz joyga (masalan, o‘zingizga xabar qilib) saqlang.</p><div class="row"><button id="zx-c">Nusxa olish</button><button class="ghost" id="zx-dl">Fayl qilib yuklash</button><span class="muted small" id="zx-s"></span></div></div>
 <div class="box stack"><h3 style="margin:0">Zaxiradan tiklash</h3><p class="muted small" style="margin:0">Saqlangan matnni joylang yoki .json faylni tanlang. Hozirgi ma’lumotlar almashtiriladi.</p><textarea id="zx-t" placeholder='{"tasks": …}' style="min-height:90px"></textarea><div class="row"><button id="zx-i">Tiklash</button><label class="chip" style="cursor:pointer">Fayl tanlash<input type="file" id="zx-f" accept=".json,application/json,text/plain" hidden></label></div></div>
 </div>
 <h3>Saqlangan ma’lumotlar</h3><div class="scroll"><table id="zx-l"></table></div>
 <hr><div class="box" style="border-color:var(--bad)"><h3 style="margin:0 0 6px" class="bad">Hammasini o‘chirish</h3><p class="muted small" style="margin:0 0 10px">Barcha ilovalardagi yozuvlar o‘chadi. Avval zaxira nusxa oling.</p><button class="danger" id="zx-d">Barcha ma’lumotni o‘chirish</button></div>`;
  const ui=()=>{$('zx-ui').innerHTML=`<h3 style="margin:0">Ko‘rinish</h3>
   <div class="srow"><div><b>Mavzu</b><span class="muted small">Avto — qurilma sozlamasiga ko‘ra</span></div><div class="seg" data-p="theme">${[['auto','Avto'],['light','Yorug‘'],['dark','Qorong‘i']].map(([v,t])=>`<button data-v="${v}" class="${PREF.theme==v?'on':''}">${t}</button>`).join('')}</div></div>
   <div class="srow"><div><b>Urg‘u rangi</b><span class="muted small">Tugmalar va belgilar rangi</span></div><div class="sw" data-p="accent">${ACCENTS.map(([c,t])=>`<button data-v="${c}" class="${PREF.accent==c?'on':''}" style="--c:${c}" aria-label="${t}" title="${t}"></button>`).join('')}</div></div>
   <div class="srow"><div><b>Shrift o‘lchami</b><span class="muted small">Butun sahifa kattaligi</span></div><div class="seg" data-p="scale">${SCALES.map(([v,t])=>`<button data-v="${v}" class="${PREF.scale==v?'on':''}">${t}</button>`).join('')}</div></div>
   <div class="srow"><div><b>Soat</b><span class="muted small">Bosh sahifadagi soat: uslub, shrift, mayin fon, katta rejim</span></div><div class="row tight"><button class="ghost sm" type="button" onclick="FI.clock&&FI.clock.settings()">Soat sozlamalari</button><button class="ghost sm" type="button" onclick="FI.clock&&FI.clock.open()">Katta soat</button></div></div>
   <div class="srow"><div><b>Animatsiyalar</b><span class="muted small">O‘chirilsa, harakatlar darhol bo‘ladi</span></div><label class="ck"><input type="checkbox" id="zx-mo" ${PREF.motion?'checked':''}>Yoqilgan</label></div>
   <div class="srow"><div><b>Sevimlilar</b><span class="muted small">${PREF.fav.length?PREF.fav.map(titleOf).map(esc).join(', '):'Bosh sahifadagi yulduzcha bilan qo‘shing'}</span></div><div class="row tight"><button class="ghost sm" id="zx-fc" ${PREF.fav.length?'':'disabled'}>Tozalash</button><button class="ghost sm" id="zx-rc">So‘nggilarni tozalash</button></div></div>
   <div class="row"><button class="ghost sm" id="zx-ur">Ko‘rinishni asliga qaytarish</button></div>`};
  ui();
  $('zx-ui').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){const p=b.parentElement.dataset.p;let v=b.dataset.v;if(p=='scale')v=+v;setPref(p,v);ui();return}
    if(e.target.id=='zx-fc'){const old=PREF.fav;setPref('fav',[]);ui();toast('Sevimlilar tozalandi',{undo:()=>{setPref('fav',old);ui()}})}
    if(e.target.id=='zx-rc'){setPref('recent',[]);toast('So‘nggi ochilganlar tozalandi')}
    if(e.target.id=='zx-ur'){const keep={fav:PREF.fav,recent:PREF.recent};PREF=Object.assign({},PREF_DEF,keep);savePref();applyPrefs();renderNav();ui();toast('Ko‘rinish asliga qaytarildi')}});
  $('zx-ui').addEventListener('change',e=>{if(e.target.id=='zx-mo')setPref('motion',e.target.checked)});
  const dump=()=>{const o={};S.keys().forEach(k=>o[k]=S.get(k,null));return o};
  const NAMES={soat:'Soat sozlamalari',soat_rasm:'Soat fon rasmi',tasks:'Vazifalar',tasks2:'Vazifalar',habits:'Odatlar',habits2:'Odatlar',exp:'Moliya (eski)',fin2:'Moliya',pomo:'Pomodoro (eski)',pomo2:'Pomodoro',rates:'Valyuta kurslari (eski)',ktype:'Konvertor (eski)',konv2:'Konvertor',kredit:'Kredit (eski)',kredit2:'Kredit va omonat',birth:'Tug‘ilgan sana',sana2:'Yosh va sana',notes:'Eslatmalar (eski)',notes2:'Eslatmalar',parol2:'Parol sozlamalari',bmi:'TMI (eski)',tmi2:'Salomatlik',hisob2:'Hisobni bo‘lish',text:'Matn (eski)',matn2:'Matn vositalari',kalk:'Kalkulyator',sekund:'Sekundomer',tasodif:'Tasodifiy tanlov',qrkod:'QR-kod',kartochka:'So‘z kartochkalari',yozish:'Yozish tezligi',kundalik:'Kundalik',jadval:'Dars jadvali',kommunal:'Kommunal to‘lovlar',xarid:'Xarid ro‘yxati',ui:'Ko‘rinish sozlamalari'};APPS.forEach(a=>{if(!NAMES[a[0]])NAMES[a[0]]=a[1]});
  const list=()=>{const ks=S.keys().sort((a,b)=>(NAMES[a]||a).localeCompare(NAMES[b]||b));let tot=0;const rows=ks.map(k=>{let n=0;try{n=(localStorage.getItem(PREFIX+k)||'').length}catch(e){}tot+=n;return`<tr><td>${esc(NAMES[k]||k)}<br><span class="mono tiny muted">${esc(k)}</span></td><td class="n">${num(n/1024,1)} KB</td><td><button class="x" data-k="${esc(k)}" aria-label="O‘chirish">×</button></td></tr>`}).join('');$('zx-l').innerHTML=ks.length?`<tr><th>Bo‘lim</th><th class="n">Hajmi</th><th></th></tr>${rows}<tr><td><b>Jami</b></td><td class="n"><b>${num(tot/1024,1)} KB</b></td><td></td></tr>`:'<tr><td class="muted">Hozircha hech narsa saqlanmagan.</td></tr>';$('zx-s').textContent=ks.length+' ta bo‘lim · '+num(tot/1024,1)+' KB'};
  const payload=()=>JSON.stringify({app:'foydali-ilovalar',v:3,at:new Date().toISOString(),data:dump()});
  $('zx-c').onclick=e=>copy(payload(),e.target);
  $('zx-dl').onclick=()=>{try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([payload()],{type:'application/json'}));a.download='foydali-ilovalar-zaxira-'+today()+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);toast('Zaxira fayli yuklanmoqda. Ochilmasa, "Nusxa olish"dan foydalaning.')}catch(e){toast('Yuklab bo‘lmadi — "Nusxa olish"dan foydalaning')}};
  const imp=async txt=>{let o;try{o=JSON.parse(txt)}catch(e){toast('Matn JSON emas — tekshirib ko‘ring');return}const data=o&&o.data?o.data:o;if(!data||typeof data!='object'){toast('Zaxira topilmadi');return}
    if(!await confirmBox(Object.keys(data).length+' ta bo‘lim tiklanadi va hozirgisi almashtiriladi. Davom etamizmi?','Tiklash'))return;Object.entries(data).forEach(([k,v])=>S.set(k,v));toast('Tiklandi — sahifa yangilanmoqda');setTimeout(()=>location.reload(),900)};
  $('zx-i').onclick=()=>imp($('zx-t').value);
  $('zx-f').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>imp(r.result);r.readAsText(f)};
  $('zx-l').onclick=async e=>{const k=e.target.dataset.k;if(!k)return;if(await confirmBox(`"${NAMES[k]||k}" bo‘limi o‘chirilsinmi?`,'O‘chirish',true)){const old=localStorage.getItem(PREFIX+k);S.del(k);list();toast('O‘chirildi',{undo:()=>{try{localStorage.setItem(PREFIX+k,old)}catch(_){}list()}})}};
  $('zx-d').onclick=async()=>{if(await confirmBox('Barcha ilovalardagi ma’lumot butunlay o‘chiriladi. Bu amalni qaytarib bo‘lmaydi.','Hammasini o‘chirish',true)){S.keys().forEach(S.del);toast('Hammasi o‘chirildi');setTimeout(()=>location.reload(),800)}};
  this._list=list;this._ui=ui},
 onShow(){this._list&&this._list();this._ui&&this._ui()}});

/* ---- klaviatura yordami ---- */
function keyHelp(){if(document.querySelector('.modal'))return;const rows=[['Ctrl + K  yoki  /','Ilova yoki buyruq qidirish'],['?','Shu oyna'],['Alt + ←  /  Alt + →','Oldingi / keyingi ilova'],['Alt + H','Bosh sahifa'],['Esc','Oynani yopish, qidiruvni tozalash'],['F  /  S','Katta soatda: to‘liq ekran / sozlamalar'],['Enter','Shakllarni yuborish, qidiruvdagi birinchi natijani ochish']];
  modal('Klaviatura tugmalari',`<table class="keys">${rows.map(([k,t])=>`<tr><td>${k.split('  ').map(x=>x.includes('/')||x.includes('yoki')?`<span class="muted small">${esc(x)}</span>`:x.split(' + ').map(y=>`<kbd>${esc(y)}</kbd>`).join(' + ')).join(' ')}</td><td>${esc(t)}</td></tr>`).join('')}</table><p class="muted small" style="margin-bottom:0">Ko‘p ilovalarning o‘z tugmalari bor: Pomodoro va Sekundomerda <kbd>Space</kbd> — boshlash/pauza, Kalkulyatorda raqamlar va amallar, Kartochkalarda <kbd>1</kbd>–<kbd>4</kbd> baholash.</p>`)}

/* ---- tez o‘tish oynasi (Ctrl+K) ---- */
const COMMANDS=[
 {t:'Mavzu: qorong‘i',d:'Ko‘rinish',run:()=>setPref('theme','dark')},{t:'Mavzu: yorug‘',d:'Ko‘rinish',run:()=>setPref('theme','light')},{t:'Mavzu: avto',d:'Ko‘rinish',run:()=>setPref('theme','auto')},
 {t:'Shriftni kattalashtirish',d:'Ko‘rinish',run:()=>{const i=SCALES.findIndex(s=>s[0]==PREF.scale);setPref('scale',SCALES[Math.min(SCALES.length-1,i+1)][0])}},
 {t:'Shriftni kichraytirish',d:'Ko‘rinish',run:()=>{const i=SCALES.findIndex(s=>s[0]==PREF.scale);setPref('scale',SCALES[Math.max(0,i-1)][0])}},
 {t:'Katta soat',d:'Soat · to‘liq ekran',run:()=>setTimeout(()=>window.FI.clock&&FI.clock.open(),50)},{t:'Soat uslubi va foni',d:'Soat · shrift, fon',run:()=>setTimeout(()=>window.FI.clock&&FI.clock.settings(),50)},
 {t:'Klaviatura tugmalari',d:'Yordam',run:()=>setTimeout(keyHelp,50)}];
function palette(){if(document.querySelector('.modal'))return;const box=document.createElement('div');box.className='pal';box.innerHTML='<input id="fi-pq" placeholder="Ilova yoki buyruq nomini yozing…" autocomplete="off"><ul id="fi-pl"></ul><p class="muted tiny" style="margin:10px 0 0"><kbd>↑</kbd> <kbd>↓</kbd> tanlash · <kbd>Enter</kbd> ochish · <kbd>Esc</kbd> yopish</p>';let sel=0,items=[];
  const draw=()=>{const q=box.querySelector('#fi-pq').value.toLowerCase().trim();
    const apps=APPS.filter(a=>!q||(a[1]+' '+(DESC[a[0]]||'')+' '+a[0]).toLowerCase().includes(q)).map(a=>({id:a[0],t:a[1],d:DESC[a[0]]||''}));
    if(!q){apps.sort((a,b)=>{const ra=PREF.recent.indexOf(a.id),rb=PREF.recent.indexOf(b.id);return(ra<0?99:ra)-(rb<0?99:rb)})}
    const cmds=COMMANDS.filter(c=>q&&(c.t+' '+c.d).toLowerCase().includes(q));
    items=apps.concat(cmds);sel=Math.min(sel,Math.max(0,items.length-1));
    box.querySelector('#fi-pl').innerHTML=items.map((a,i)=>`<li><button data-i="${i}" class="${i==sel?'on':''}">${a.id?icon(a.id,20):icon('key',20)}<span class="pt"><b>${esc(a.t)}</b><span class="muted tiny">${esc(a.d)}</span></span>${i==sel?'<kbd>Enter</kbd>':''}</button></li>`).join('')||'<li class="muted">Topilmadi</li>';
    const on=box.querySelector('button.on');if(on)on.scrollIntoView({block:'nearest'})};
  modal('Tez o‘tish',box,[{label:'Yopish',value:null,cls:'ghost'}]);
  draw();const inp=box.querySelector('#fi-pq');
  inp.addEventListener('input',()=>{sel=0;draw()});
  inp.addEventListener('keydown',e=>{if(e.key=='ArrowDown'){sel=Math.min(items.length-1,sel+1);draw();e.preventDefault()}if(e.key=='ArrowUp'){sel=Math.max(0,sel-1);draw();e.preventDefault()}if(e.key=='Enter'&&items[sel]){e.preventDefault();pick(items[sel])}});
  box.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)pick(items[+b.dataset.i])});
  function pick(it){const m=box.closest('.modal');m.querySelector('.row.end button').click();if(it.id)go(it.id);else{it.run();toast(it.t)}}}
document.addEventListener('keydown',e=>{const tag=(e.target.tagName||'');const typing=/INPUT|TEXTAREA|SELECT/.test(tag)||e.target.isContentEditable;const open=!!document.querySelector('.modal');
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()=='k'){e.preventDefault();palette();return}
  if(typing||open)return;
  if(e.key=='?'){e.preventDefault();keyHelp()}
  else if(e.key=='/'){e.preventDefault();if(cur=='bosh'&&!SINGLE&&$('bosh-q'))$('bosh-q').focus();else palette()}
  else if(e.altKey&&(e.key=='ArrowLeft'||e.key=='ArrowRight')&&!SINGLE){e.preventDefault();const ids=ORD();let i=ids.indexOf(cur);if(i<0)i=e.key=='ArrowRight'?-1:0;go(ids[(i+(e.key=='ArrowRight'?1:-1)+ids.length)%ids.length])}
  else if(e.altKey&&e.key.toLowerCase()=='h'){e.preventDefault();go('bosh')}});

/* ---- yuqoriga tugmasi ---- */
function toTop(){const b=document.createElement('button');b.className='totop';b.id='fi-top';b.setAttribute('aria-label','Yuqoriga');b.innerHTML=icon('up',20);b.hidden=true;b.onclick=()=>window.scrollTo({top:0,behavior:PREF.motion?'smooth':'auto'});document.body.appendChild(b);
  let t=0;addEventListener('scroll',()=>{if(t)return;t=requestAnimationFrame(()=>{t=0;b.hidden=window.scrollY<700})},{passive:true})}

/* ---- boot ---- */
function headerExtras(){const top=document.querySelector('.top');if(!top)return;const kb=$('kbtn');if(kb){kb.onclick=palette;kb.innerHTML=`<span class="row tight">${icon('search',18)}${SINGLE?'Boshqa ilova':'Ilovani topish'}</span><kbd>Ctrl K</kbd>`}
  if(!$('fi-set')){const s=document.createElement('a');s.id='fi-set';s.className='hbtn';s.href=hrefOf('zaxira');s.title='Sozlamalar';s.setAttribute('aria-label','Sozlamalar');s.innerHTML=icon('zaxira',20);const wrap=document.createElement('div');wrap.className='hacts';kb&&kb.parentNode.insertBefore(wrap,kb);wrap.appendChild(kb||document.createElement('span'));wrap.appendChild(s)}}
function bootSingle(id){
  const t=titleOf(id);document.title=t+' · Foydali ilovalar';
  document.body.classList.add('single');pushRecent(id);
  const back=document.querySelector('.top .back');if(back&&!document.querySelector('.crumb'))back.insertAdjacentHTML('afterend',`<span class="crumb" style="--g:${GCOL[groupOf(id)]||'var(--acc)'}"><span class="dic">${icon(id,18)}</span>${esc(t)}</span>`);
  for(const a of $$('.others .chips a')){const m=(a.getAttribute('href')||'').match(/\.\.\/([a-z0-9]+)\//);if(m&&!a.querySelector('svg'))a.insertAdjacentHTML('afterbegin',icon(m[1],16))}
  $('main').innerHTML=`<section class="app" id="${id}"></section>`;
  const sec=$(id),d=DEF[id];inited[id]=true;cur=id;
  if(d&&d.init){try{d.init(sec)}catch(e){console.error(e);sec.innerHTML=`<div class="err"><b>Bu ilovani ochishda xato yuz berdi.</b><br><span class="mono tiny">${esc(e.message)}</span></div>`}}else sec.innerHTML='<div class="err">Ilova yuklanmadi.</div>';
  if(d&&d.onShow)try{d.onShow()}catch(e){console.error(e)}
  abar(id);related(id)}
/* ---- bugungi kun paneli: yil kuni, hafta, hijriy sana (taxminiy), fasl ---- */
const HOY=['Muharram','Safar','Rabi’ul-avval','Rabi’ul-oxir','Jumodul-avval','Jumodul-oxir','Rajab','Sha’bon','Ramazon','Shavvol','Zulqa’da','Zulhijja'];
function hijri(d){const jd=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)+2440588;const l0=jd-1948440+10632,n=Math.floor((l0-1)/10631),l1=l0-10631*n+354;
  const j=Math.floor((10985-l1)/5316)*Math.floor(50*l1/17719)+Math.floor(l1/5670)*Math.floor(43*l1/15238);const l2=l1-Math.floor((30-j)/15)*Math.floor(17719*j/50)-Math.floor(j/16)*Math.floor(15238*j/43)+29;
  const m=Math.floor(24*l2/709),day=l2-Math.floor(709*m/24),y=30*n+j-30;return{y,m,d:day}}
function isoWeek(d){const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const w=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-w);const y0=new Date(Date.UTC(t.getUTCFullYear(),0,1));return Math.ceil(((t-y0)/864e5+1)/7)}
function todayStrip(){const el=$('bosh-t');if(!el)return;const n=new Date(),y=n.getFullYear(),start=new Date(y,0,1),len=(y%4==0&&y%100!=0||y%400==0)?366:365;
  const doy=dayDiff(start,n)+1,pct=Math.round(doy/len*1000)/10,left=len-doy,h=hijri(n),mo=n.getMonth(),fasl=mo<2||mo==11?'Qish':mo<5?'Bahor':mo<8?'Yoz':'Kuz';
  const hf=Math.round((n.getHours()*60+n.getMinutes())/14.4);
  el.innerHTML=`<span class="td-c" title="Yilning ${doy}-kuni, ${len} kundan">${icon('sana',14)}<b>${doy}-kun</b><i class="td-bar"><i style="width:${pct}%"></i></i><span>${String(pct).replace('.',',')}%</span></span>
  <span class="td-c" title="ISO hafta raqami">${isoWeek(n)}-hafta</span>
  <span class="td-c" title="Yil oxirigacha">Yil tugashiga <b>${left}</b> kun</span>
  <span class="td-c" title="Hijriy sana jadval usulida hisoblangan, ±1 kun farq qilishi mumkin">${icon('xatm',14)}${h.d} ${HOY[h.m-1]} ${h.y} h.</span>
  <span class="td-c">${fasl}</span>
  <span class="td-c" title="Kunning qancha qismi o‘tdi">Kunning <b>${hf}%</b> qismi o‘tdi</span>`}
/* ---- nisbiy vaqt: "5 daqiqa oldin", "kecha 09:10" ---- */
function ago(t){if(!t)return'';const d=new Date(t),n=new Date(),s=Math.round((n-d)/1000);const hm=pad(d.getHours())+':'+pad(d.getMinutes());
  if(s<45)return'hozirgina';if(s<3600)return Math.max(1,Math.round(s/60))+' daqiqa oldin';const dd=dayDiff(d,n);
  if(dd==0)return'bugun '+hm;if(dd==1)return'kecha '+hm;if(dd<7)return dd+' kun oldin';return d.getDate()+'-'+OYLAR[d.getMonth()].slice(0,3).toLowerCase()+(d.getFullYear()!=n.getFullYear()?' '+d.getFullYear():'')}
const changedAt=id=>metaGet()[id]||0;
const NEWAPPS=['hijriy','nafas','oshxona','hayvon','rasm','dasturchi','faktura','shajara','ilon','minalar','obuna','buyumlar','elektr','ishqidiruv','davomat','menyu','ovozli','chizish','pianino','shashka'];
const isNew=id=>NEWAPPS.includes(id)&&!((PREF.use||{})[id]);
/* ---- ilova ostida: shu guruhdagi boshqa ilovalar ---- */
function related(id){let r=$('fi-rel');const main=$('main');if(!main)return;
  if(!r){r=document.createElement('section');r.id='fi-rel';r.className='rel';r.setAttribute('aria-label','O‘xshash ilovalar');main.appendChild(r)}
  const gi=groupOf(id);if(id=='bosh'||gi<0){r.hidden=true;return}
  const o=ORD(),i=o.indexOf(id),next=o[(i+1)%o.length],others=GROUPS[gi][1].filter(x=>x!=id);
  r.hidden=false;r.style.setProperty('--g',GCOL[gi]);
  r.innerHTML=`<div class="rel-h"><b><i class="gdot"></i>${esc(GROUPS[gi][0])}</b><span class="muted small">guruhidagi boshqa ilovalar</span></div>
  <div class="rel-g">${others.map(x=>`<a class="rel-c" href="${hrefOf(x)}"><span class="rel-i">${icon(x,18)}</span><span class="rel-t"><b>${esc(titleOf(x))}${isNew(x)?' <em class="newb">yangi</em>':''}</b><span>${esc(DESC[x]||'')}</span></span></a>`).join('')}</div>
  <a class="rel-next" href="${hrefOf(next)}"><span class="muted small">Keyingi ilova</span><b>${icon(next,18)} ${esc(titleOf(next))}</b>${icon('chev',18)}</a>`}
/* ---- ilova paneli: guruh, o‘rni, sevimli, oldingi/keyingi, ma’lumot hajmi ---- */
const ORD=()=>GROUPS.reduce((a,g)=>a.concat(g[1]),[]);
const kb=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1).replace('.',',')+' KB':(n/1048576).toFixed(2).replace('.',',')+' MB';
const keySize=k=>{try{const v=localStorage.getItem(PREFIX+k);return v==null?0:(PREFIX.length+k.length+v.length)*2}catch(e){return 0}};
const appKeys=id=>S.keys().filter(k=>k==id||k.indexOf(id+'_')==0);
const totalSize=()=>S.keys().reduce((s,k)=>s+keySize(k),0);
function abar(id){let b=$('fi-abar');const main=$('main');if(!main)return;
  if(!b){b=document.createElement('div');b.id='fi-abar';b.className='abar';main.prepend(b);
    b.addEventListener('click',e=>{const t=e.target.closest('[data-ab]');if(!t)return;const a=t.dataset.ab,o=ORD(),i=o.indexOf(cur);
      if(a=='prev')go(o[(i-1+o.length)%o.length]);else if(a=='next')go(o[(i+1)%o.length]);else if(a=='fav'){toggleFav(cur);abar(cur)}else if(a=='info')appInfo(cur)})}
  const gi=groupOf(id);if(id=='bosh'||gi<0){b.hidden=true;return}
  const o=ORD(),i=o.indexOf(id),prev=o[(i-1+o.length)%o.length],next=o[(i+1)%o.length],fav=PREF.fav.includes(id),size=appKeys(id).reduce((s,k)=>s+keySize(k),0),uses=(PREF.use||{})[id]||0;
  b.hidden=false;b.style.setProperty('--g',GCOL[gi]);
  b.innerHTML=`<div class="ab-l"><span class="ab-ic">${icon(id,20)}</span><span class="ab-t"><span class="ab-g"><i class="gdot"></i>${esc(GROUPS[gi][0])}<span class="ab-n">${i+1} / ${o.length}</span></span><b>${esc(titleOf(id))}</b>${changedAt(id)?`<span class="ab-ch" title="${esc(new Date(changedAt(id)).toLocaleString('uz'))}">O‘zgargan: ${esc(ago(changedAt(id)))}</span>`:''}</span></div>
  <div class="ab-r"><button type="button" class="ab-b" data-ab="prev" title="Oldingi: ${esc(titleOf(prev))}${SINGLE?'':' (Alt+←)'}" aria-label="Oldingi ilova: ${esc(titleOf(prev))}">${icon('chev',16,'flip')}</button><button type="button" class="ab-b" data-ab="next" title="Keyingi: ${esc(titleOf(next))}${SINGLE?'':' (Alt+→)'}" aria-label="Keyingi ilova: ${esc(titleOf(next))}">${icon('chev',16)}</button><button type="button" class="ab-b${fav?' on':''}" data-ab="fav" aria-pressed="${fav}" title="${fav?'Sevimlilardan olish':'Sevimlilarga qo‘shish'}">${icon('star',16)}<span>${fav?'Sevimlida':'Sevimli'}</span></button><button type="button" class="ab-b" data-ab="info" title="Ilova haqida: ma’lumotlar, havola, tugmalar">${icon('info',16)}<span>${size?kb(size):'Haqida'}</span></button></div>`;
  b.title='';b.dataset.uses=uses}
function appInfo(id){const keys=appKeys(id),size=keys.reduce((s,k)=>s+keySize(k),0),gi=groupOf(id),uses=(PREF.use||{})[id]||0;
  const url=new URL(SINGLE?'../'+id+'/':id+'/',location.href).href.replace(/#.*$/,'');
  modal(titleOf(id),`<div class="ai"><p class="ai-d">${esc(DESC[id]||'')}</p>
   <div class="ai-g"><div><span>Guruh</span><b><i class="gdot" style="background:${GCOL[gi]}"></i> ${esc((GROUPS[gi]||['—'])[0])}</b></div><div><span>Ochilgan</span><b>${uses} marta</b></div><div><span>Ma’lumot hajmi</span><b>${size?kb(size):'yo‘q'}</b></div><div><span>Saqlanadi</span><b>Faqat shu brauzerda</b></div></div>
   <h4>Alohida havola</h4><div class="ai-url"><input readonly value="${esc(url)}" aria-label="Ilova havolasi"><button type="button" class="ghost sm" data-ai="url">${icon('copyi',16)} Nusxa</button></div>
   <p class="muted small" style="margin:6px 0 0">Bu havolani do‘stingizga yuborsangiz, ilova alohida sahifada ochiladi. Sizning yozuvlaringiz unga o‘tmaydi.</p>
   <h4>Ma’lumotlar</h4>${keys.length?`<div class="row tight"><button type="button" class="ghost sm" data-ai="copy">${icon('copyi',16)} Zaxira nusxa olish</button><button type="button" class="ghost sm danger-t" data-ai="del">${icon('trash',16)} Ilova ma’lumotlarini o‘chirish</button></div><p class="muted small" style="margin:6px 0 0">O‘chirilsa, ilova namuna yozuvlar bilan boshidan boshlanadi. Barcha ilovalar zaxirasi uchun <a href="${hrefOf('zaxira')}">Sozlamalar</a> sahifasiga o‘ting.</p>`:'<p class="muted small">Bu ilova hali hech narsa saqlamagan.</p>'}
   <h4>Tugmalar</h4><div class="row tight"><button type="button" class="ghost sm" data-ai="keys">Klaviatura tugmalari</button>${SINGLE?'':'<span class="muted small">Ilovalar orasida: <kbd>Alt</kbd>+<kbd>←</kbd> <kbd>→</kbd></span>'}</div></div>`,null,{onOpen(m){
   m.querySelector('[role=dialog]').classList.add('ai-dlg');
   m.addEventListener('click',async e=>{const t=e.target.closest('[data-ai]');if(!t)return;const a=t.dataset.ai;
    if(a=='url')copy(url,t);
    else if(a=='copy'){const o={};keys.forEach(k=>o[k]=S.get(k,null));copy(JSON.stringify(o),t)}
    else if(a=='keys'){m.querySelector('.row.end button').click();setTimeout(keyHelp,50)}
    else if(a=='del'){if(!await confirmBox('"'+titleOf(id)+'" ilovasidagi barcha yozuvlar o‘chirilsinmi? Sahifa qayta yuklanadi. Avval zaxira nusxa olishni maslahat beramiz.','O‘chirish',true))return;keys.forEach(k=>S.del(k));location.reload()}})}})}
/* ---- muallif va aloqa ---- */
function credits(){if($('fi-credits'))return;const f=document.createElement('footer');f.id='fi-credits';f.className='credits';
  f.innerHTML=`<div><b>© ${Math.max(2026,new Date().getFullYear())} Foydali ilovalar.</b> Barcha huquqlar himoyalangan. Ilovalar kodi va dizaynini muallif ruxsatisiz nusxalash, sotish yoki o‘z nomingizdan tarqatish taqiqlanadi.</div>
  <div class="contacts"><span>Muallif bilan bog‘lanish:</span><a href="https://t.me/x3_stone" target="_blank" rel="noopener">Telegram: @x3_stone</a><a href="tel:+998932838133">+998 93 283 81 33</a><a href="mailto:pb8074485@gmail.com">pb8074485@gmail.com</a></div>`;
  document.body.appendChild(f)}
function boot(){
  credits();headerExtras();toTop();
  if(SINGLE)return bootSingle(SINGLE);
  $('main').innerHTML=APPS.map(([id])=>`<section class="app" id="${id}" hidden></section>`).join('');
  navEvents();renderNav();
  addEventListener('hashchange',route);route()}
if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',boot);else setTimeout(boot,0);

window.FI={S,$,$$,esc,pad,ds,today,pd,addD,addM,dayDiff,num,som,pnum,uid,OYLAR,HK,HKs,cap,fdate,fshort,PAL,debounce,toast,modal,confirmBox,promptBox,copy,app,go,APPS,icon,ICONS,GROUPS,DESC,titleOf,toggleFav,keyHelp,palette};
})();
