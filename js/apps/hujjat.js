/* ====== Hujjat namunalari ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,dayDiff,num,pnum,uid,OYLAR,cap,fdate,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const K='hujjat';
const clone=o=>JSON.parse(JSON.stringify(o));

/* ---------- lotin → kirill ---------- */
const OQ=c=>c=='‘'||c=='ʻ'||c=="'"||c=='`';
const LAT='abdefghijklmnopqrstuvxyz';
const MAP={a:'а',b:'б',c:'с',d:'д',e:'е',f:'ф',g:'г',h:'ҳ',i:'и',j:'ж',k:'к',l:'л',m:'м',n:'н',o:'о',p:'п',q:'қ',r:'р',s:'с',t:'т',u:'у',v:'в',w:'в',x:'х',y:'й',z:'з'};
const isL=c=>!!c&&/[A-Za-z‘ʻ]/.test(c);
function toCyr(src){const s=String(src==null?'':src);let o='';const n=s.length;
 for(let i=0;i<n;i++){const c=s[i],lc=c.toLowerCase(),up=c!=lc,nx=s[i+1]||'',nl=nx.toLowerCase();
  const U=x=>up?x.toUpperCase():x;
  if(!MAP[lc]){if(c=='’'||c=='ʼ'||c=="'"){o+=isL(s[i-1])?'ъ':c;continue}o+=c;continue}
  if((lc=='o'||lc=='g')&&OQ(nx)){o+=U(lc=='o'?'ў':'ғ');i++;continue}
  if(lc=='s'&&nl=='h'){o+=U('ш');i++;continue}
  if(lc=='c'&&nl=='h'){o+=U('ч');i++;continue}
  if(lc=='y'){const n2=s[i+2]||'';
   if(nl=='o'&&!OQ(n2)){o+=U('ё');i++;continue}
   if(nl=='u'){o+=U('ю');i++;continue}
   if(nl=='a'){o+=U('я');i++;continue}
   if(nl=='e'){o+=U('е');i++;continue}
   o+=U('й');continue}
  if(lc=='e'){const p=s[i-1]||'';const start=!isL(p);const vow=/[aeiouAEIOU‘ʻ]/.test(p);o+=U(start||vow?'э':'е');continue}
  o+=U(MAP[lc])}
 return o}

/* ---------- son → so‘z ---------- */
const BIR=['','bir','ikki','uch','to‘rt','besh','olti','yetti','sakkiz','to‘qqiz'];
const ON=['','o‘n','yigirma','o‘ttiz','qirq','ellik','oltmish','yetmish','sakson','to‘qson'];
const DAR=['','ming','million','milliard','trillion'];
function words(x){x=Math.floor(Math.abs(+x||0));if(!x)return 'nol';const g=[];while(x>0){g.push(x%1000);x=Math.floor(x/1000)}
 const tri=n=>{const a=[];const h=Math.floor(n/100),t=Math.floor(n%100/10),u=n%10;if(h)a.push(BIR[h]+' yuz');if(t)a.push(ON[t]);if(u)a.push(BIR[u]);return a.join(' ')};
 const out=[];for(let i=g.length-1;i>=0;i--){if(!g[i])continue;out.push(tri(g[i])+(DAR[i]?' '+DAR[i]:''))}return out.join(' ')}

/* ---------- qo‘shimchalar ---------- */
const fmtD=s=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(String(s||'')))return String(s||'');const d=pd(s);return d.getFullYear()+'-yil '+d.getDate()+'-'+OYLAR[d.getMonth()]};
const lastL=x=>{const m=String(x).toLowerCase().match(/[a-z‘’]+$/i);return m?m[0].slice(-1):''};
const gaS=x=>{const l=lastL(x);return l=='k'?'ka':l=='q'?'qa':'ga'};
function qisqa(s){const w=String(s).trim().split(/\s+/).filter(Boolean);if(w.length<2)return w.join(' ');return w.slice(1,3).map(x=>x[0].toUpperCase()+'.').join('')+' '+w[0]}
const FILT={ga:x=>x+gaS(x),dan:x=>x+'dan',da:x=>x+'da',ning:x=>x+'ning',ni:x=>x+'ni',gacha:x=>x+'gacha',qisqa:qisqa,katta:x=>x.toUpperCase(),kichik:x=>x.toLowerCase(),bosh:x=>cap(x),
 soz:(x,raw)=>{const n=pnum(String(raw).replace(/\s/g,''));return isNaN(n)?x:words(n)},sana:x=>fmtD(x)};

/* ---------- maydonlar lug‘ati: [nomi, turi, namuna, guruh, variantlar] ----------
 turi: t matn, d sana, n son, m pul, a ko‘p qatorli, s tanlov (o‘zingiz ham yozishingiz mumkin) */
const GR=[['s','Siz haqingizda'],['o','Tashkilot va rahbar'],['t','O‘quv yurti'],['i','Ishonchli shaxs'],['a','Avtomobil'],['q','Pul va qarz'],['h','Hujjat mazmuni']];
const FD={
 fio:['F.I.Sh. (to‘liq)','t','Aliyev Vali Karimovich','s'],
 lavozim:['Lavozimingiz','t','buxgalter','s'],
 bolim:['Bo‘lim','t','moliya bo‘limi','s'],
 manzil:['Yashash manzili','t','Toshkent sh., Chilonzor t., 9-mavze, 12-uy, 34-xonadon','s'],
 tel:['Telefon','t','+998 90 123 45 67','s'],
 email:['E-pochta','t','vali.aliyev@pochta.uz','s'],
 pasport:['Pasport seriyasi va raqami','t','AA 1234567','s'],
 pas_berilgan:['Pasport kim tomonidan berilgan','t','Chilonzor tumani IIB','s'],
 pas_sana:['Pasport berilgan sana','d','2018-05-21','s'],
 tug_sana:['Tug‘ilgan sana','d','1995-03-08','s'],
 tug_yil:['Tug‘ilgan yili','n','1995','s'],
 malumot:['Ma’lumoti','t','oliy (iqtisodchi)','s'],
 tashkilot:['Tashkilot nomi','t','“Yangi Avlod” MChJ','o'],
 rahbar_lav:['Rahbar lavozimi (…i shaklida)','t','direktori','o',['direktori','bosh direktori','rektori','boshlig‘i','mudirasi','raisi','hokimi','bosh shifokori']],
 rahbar:['Rahbar F.I.Sh.','t','Karimov Anvar Hasanovich','o'],
 ish_bosh:['Ishga kirgan sana','d','2019-09-02','o'],
 oquv_yurti:['O‘quv yurti nomi','t','Toshkent davlat iqtisodiyot universiteti','t'],
 rektor:['Rektor F.I.Sh.','t','Sharipov Kongratbay Avezimbetovich','t'],
 fakultet:['Fakultet','t','Buxgalteriya hisobi','t'],
 yonalish:['Ta’lim yo‘nalishi','t','Buxgalteriya hisobi va audit','t'],
 kurs:['Kurs','n','2','t'],
 talim_shakli:['Ta’lim shakli','s','sirtqi','t',['kunduzgi','sirtqi','kechki','masofaviy']],
 oqish_maqsad:['Ariza maqsadi','s','o‘qishga qabul qilishingizni','t',['o‘qishga qabul qilishingizni','o‘qishga qayta tiklashingizni','boshqa oliy ta’lim muassasasidan ko‘chirish yo‘li bilan qabul qilishingizni']],
 ishonchli:['Ishonchli shaxs F.I.Sh.','t','Aliyev Sardor Valiyevich','i'],
 ish_pasport:['Ishonchli shaxs pasporti','t','AB 7654321','i'],
 avto_marka:['Avtomobil rusumi','t','Chevrolet Cobalt','a'],
 avto_raqam:['Davlat raqami','t','01 A 123 BC','a'],
 avto_yil:['Ishlab chiqarilgan yili','n','2021','a'],
 avto_rang:['Rangi','t','oq','a'],
 avto_kuzov:['Kuzov (VIN) raqami','t','','a'],
 tex_pasport:['Texnik pasport raqami','t','AAF 1234567','a'],
 summa:['Summa (raqamda)','m','5000000','q'],
 valyuta:['Valyuta','s','so‘m','q',['so‘m','AQSH dollari','yevro','rubl']],
 qarz_beruvchi:['Qarz beruvchi F.I.Sh.','t','Rahimov Botir Olimovich','q'],
 qb_pasport:['Qarz beruvchi pasporti','t','AC 1112233','q'],
 qaytarish:['Qaytarish sanasi','d','','q'],
 qaytarish_tartib:['Qaytarish tartibi','t','har oyning 10-sanasigacha teng qismlarda','q'],
 pul_joy:['Pul olinadigan joy','t','“Yangi Avlod” MChJ buxgalteriyasi','q'],
 pul_tur:['Nima olinadi','s','ish haqi','q',['ish haqi','pensiya','stipendiya','nafaqa','pul o‘tkazmasi','ta’til puli']],
 guvoh1:['1-guvoh F.I.Sh.','t','','q'],
 guvoh2:['2-guvoh F.I.Sh.','t','','q'],
 shahar:['Shahar / tuman','t','Toshkent shahri','h'],
 sana:['Hujjat sanasi','d','','h'],
 boshlanish:['Boshlanish sanasi','d','','h'],
 tugash:['Tugash sanasi','d','','h'],
 kunlar:['Kunlar soni (bo‘sh qolsa — avto)','n','','h'],
 muddat:['Amal qilish muddati (…gacha)','d','','h'],
 shart:['Ishga qabul sharti','s','asosiy ish joyi sifatida','h',['asosiy ish joyi sifatida','o‘rindoshlik asosida','sinov muddati bilan','muddatli mehnat shartnomasi asosida']],
 tatil_turi:['Ta’til turi','s','yillik asosiy mehnat ta’tilini','h',['yillik asosiy mehnat ta’tilini','yillik asosiy va qo‘shimcha mehnat ta’tilini','haq to‘lanmaydigan ta’tilni','o‘quv ta’tilini']],
 sabab:['Sabab (ixtiyoriy)','a','oilaviy sharoitimga ko‘ra','h'],
 ilova:['Ilova (ixtiyoriy)','a','pasport nusxasi, diplom nusxasi, mehnat daftarchasi, 3×4 rasm (2 dona)','h'],
 kimga:['Kimga (har qator alohida)','a','Chilonzor tumani hokimi\nB.B. Rahimovga','h'],
 matn_ariza:['Ariza matni','a','Menga uy-joy sharoitimni yaxshilash maqsadida ko‘p qavatli uydan imtiyozli shartlarda xonadon ajratilishi bo‘yicha amaliy yordam ko‘rsatishingizni so‘rayman.','h'],
 hodisa_sana:['Hodisa sanasi','d','','h'],
 hodisa:['Nima bo‘ldi','a','ish joyiga 1 soat 20 daqiqa kechikib keldim','h'],
 sabab_t:['Sababi','a','yo‘lda jamoat transporti buzilib qoldi; bu haqda bo‘lim boshlig‘ini telefon orqali ogohlantirdim','h'],
 vakolat:['Vakolatlar','a','mening nomimdan davlat xizmatlari markazida hujjatlarni topshirish va olish, arizalarni imzolash','h'],
 qoshimcha_vakolat:['Qo‘shimcha vakolatlar (ixtiyoriy)','t','sug‘urta polisini rasmiylashtirish','h'],
 beruvchi:['Kimdan olindi','t','“Yangi Avlod” MChJ omborxonasi','h'],
 narsa:['Nimalar olindi','a','noutbuk HP ProBook 450 (seriya raqami 5CD1234XYZ) — 1 dona, zaryadlovchi qurilma — 1 dona','h'],
 tavsif:['Tavsif matni','a','Ish davomida o‘zini mas’uliyatli, intizomli va tashabbuskor xodim sifatida ko‘rsatdi. Kasbiy bilimlari yuqori, zimmasiga yuklatilgan vazifalarni o‘z vaqtida va sifatli bajaradi. Jamoada hurmatga sazovor, hamkasblari bilan yaxshi munosabatda. Intizomiy jazoga tortilmagan.','h'],
 talab:['Tavsifnoma kimga / nima uchun','t','talab qilingan joyga taqdim etish','h'],
 mavzu:['Xat mavzusi','t','Ofis jihozlarini yangilash to‘g‘risida','h'],
 matn_xat:['Xat matni','a','Moliya bo‘limida foydalanilayotgan 3 ta kompyuter eskirganligi sababli ish unumdorligi pasaymoqda. Ularni 2027-yilning I choragida yangilash uchun mablag‘ ajratilishini so‘rayman. Taxminiy narxlar ro‘yxati ilova qilinadi.','h'],
 maqsad:['Maqsad','a','Moliya sohasida tajribamni qo‘llay oladigan buxgalter lavozimida ishlash.','h'],
 tajriba:['Ish tajribasi (har qator alohida)','a','2019 — hozirgacha: “Yangi Avlod” MChJ, buxgalter\n2017 — 2019: “Ishonch” savdo uyi, kassir-operator','h'],
 talim:['Ta’lim (har qator alohida)','a','2013 — 2017: Toshkent davlat iqtisodiyot universiteti, bakalavr','h'],
 konikma:['Ko‘nikmalar','a','1C: Buxgalteriya, Excel (yuqori daraja), soliq hisobotlari, Didox','h'],
 tillar:['Tillar','t','o‘zbek (ona tili), rus (erkin), ingliz (B1)','h'],
 qoshimcha:['Qo‘shimcha ma’lumot (ixtiyoriy)','a','','h']};
const CALC={kunlar:v=>{if(!/^\d{4}-/.test(v.boshlanish||'')||!/^\d{4}-/.test(v.tugash||''))return '';const n=dayDiff(pd(v.boshlanish),pd(v.tugash))+1;return n>0?String(n):''}};
function guessF(k){const l=k.replace(/_/g,' ');const lab=cap(l);if(/sana|muddat|kun$/.test(k))return[lab,'d','','h'];if(/summa|narx|miqdor|pul/.test(k))return[lab,'m','','h'];if(/matn|sabab|tavsif|izoh|mazmun/.test(k))return[lab,'a','','h'];return[lab,'t','','h']}
const FDof=k=>FD[k]||guessF(k);

/* ---------- namunalar ---------- */
const KX='{{tashkilot}} {{rahbar_lav}}\n{{rahbar|qisqa|ga}}\n[[{{bolim|da}} ]]{{lavozim}} lavozimida ishlovchi\n{{fio|dan}}';
const KN='{{tashkilot}} {{rahbar_lav}}\n{{rahbar|qisqa|ga}}\n{{fio|dan}}\n[[Manzil: {{manzil}}]]\n[[Tel.: {{tel}}]]';
const PAS='[[ (pasport: {{pasport}}[[, {{pas_berilgan}} tomonidan {{pas_sana|da}} berilgan]])]]';
const CATS=[['ariza','Arizalar'],['xat','Xatlar'],['ish','Ishonchnomalar'],['tilxat','Tilxatlar'],['boshqa','Boshqa'],['men','Mening namunalarim']];
const T=[
 {id:'ariza_ish',c:'ariza',n:'Ishga qabul qilish',kimga:KN,title:'ARIZA',
  body:'Meni {{boshlanish|dan}} boshlab {{tashkilot}}[[ {{bolim|ga}}]] {{lavozim}} lavozimiga {{shart}} ishga qabul qilishingizni so‘rayman.\n\n[[Ma’lumotim: {{malumot}}.]]\n\n[[Ilova: {{ilova}}.]]',
  note:'Odatda ariza bilan birga pasport, diplom, mehnat daftarchasi (yoki elektron mehnat daftarchasidan ko‘chirma) va rasm topshiriladi.'},
 {id:'ariza_tatil',c:'ariza',n:'Ta’til so‘rash',kimga:KX,title:'ARIZA',
  body:'Menga {{boshlanish|dan}} {{tugash|gacha}} {{kunlar}} kalendar kunlik {{tatil_turi}} berishingizni so‘rayman.\n\n[[Sabab: {{sabab}}.]]',
  note:'Kunlar soni bo‘sh qoldirilsa, boshlanish va tugash sanalaridan avtomatik hisoblanadi (ikkala kun ham kiradi).'},
 {id:'ariza_boshash',c:'ariza',n:'Ishdan bo‘shash',kimga:KX,title:'ARIZA',
  body:'Meni {{tugash|dan}} boshlab o‘z xohishimga ko‘ra egallab turgan {{lavozim}} lavozimimdan ozod qilishingizni so‘rayman.\n\n[[Sabab: {{sabab}}.]]\n\nZimmamdagi ishlar va moddiy boyliklarni belgilangan tartibda topshirishga tayyorman.',
  note:'O‘z xohishi bilan ishdan bo‘shashda ish beruvchini oldindan yozma ogohlantirish talab etiladi — muddatni kadrlar bo‘limidan aniqlang.'},
 {id:'ariza_oqish',c:'ariza',n:'O‘qishga',kimga:'{{oquv_yurti}} rektori\n{{rektor|qisqa|ga}}\n{{fio|dan}}\n[[Manzil: {{manzil}}]]\n[[Tel.: {{tel}}]]',title:'ARIZA',
  body:'Meni {{oquv_yurti}}ning {{fakultet}} fakulteti {{yonalish}} ta’lim yo‘nalishi {{kurs}}-kursiga ({{talim_shakli}} ta’lim shakli) {{oqish_maqsad}} so‘rayman.\n\n[[Ilova: {{ilova}}.]]',
  note:'Qabul, tiklash va ko‘chirish bo‘yicha arizalar ko‘pincha onlayn tizim orqali topshiriladi — o‘quv yurti talablarini tekshiring.'},
 {id:'ariza_umumiy',c:'ariza',n:'Umumiy ariza',kimga:'{{kimga}}\n{{fio|dan}}\n[[Manzil: {{manzil}}]]\n[[Tel.: {{tel}}]]',title:'ARIZA',
  body:'{{matn_ariza}}\n\n[[Ilova: {{ilova}}.]]'},
 {id:'tushuntirish',c:'xat',n:'Tushuntirish xati',kimga:KX,title:'TUSHUNTIRISH XATI',
  body:'Men, {{fio}}, {{hodisa_sana}} kuni {{hodisa}}.\n\nBunga quyidagilar sabab bo‘ldi: {{sabab_t}}.\n\nKelgusida bunday holat takrorlanmasligi uchun choralar ko‘raman.'},
 {id:'xizmat_xati',c:'xat',n:'Xizmat xati',kimga:'{{tashkilot}} {{rahbar_lav}}\n{{rahbar|qisqa|ga}}',title:'XIZMAT XATI',
  body:'>Mavzu: {{mavzu}}\n\n{{matn_xat}}',imzoL:'[[{{bolim}} ]]{{lavozim}}'},
 {id:'ish_avto',c:'ish',n:'Avtomobil boshqarish',kimga:'',title:'ISHONCHNOMA',fdate:false,
  body:'>{{shahar}}, {{sana}}\n\nMen, {{fio}}'+PAS+', {{manzil|da}} istiqomat qiluvchi, ushbu ishonchnoma bilan o‘zimga tegishli {{avto_marka}} rusumli, davlat raqami {{avto_raqam}}[[, {{avto_yil}}-yilda ishlab chiqarilgan]][[, {{avto_rang}} rangli]][[, kuzov raqami {{avto_kuzov}}]][[, texnik pasporti {{tex_pasport}}]] avtotransport vositasini boshqarish huquqini {{ishonchli|ga}}[[ (pasport: {{ish_pasport}})]] beraman.\n\nIshonchli shaxs ushbu avtotransport vositasini boshqarish, uni texnik ko‘rikdan o‘tkazish[[, {{qoshimcha_vakolat}}]] va shu bilan bog‘liq hujjatlarni imzolash huquqiga ega.\n\nIshonchnoma {{muddat|gacha}} amal qiladi va boshqa shaxslarga o‘tkazish huquqisiz berildi.',
  note:'Avtomobil ishonchnomasi ko‘pincha notarial tasdiqlanishi talab qilinadi; bu matn qoralama sifatida foydali.'},
 {id:'ish_pul',c:'ish',n:'Pul olish',kimga:'',title:'ISHONCHNOMA',fdate:false,
  body:'>{{shahar}}, {{sana}}\n\nMen, {{fio}}'+PAS+', ushbu ishonchnoma bilan {{ishonchli|ga}}[[ (pasport: {{ish_pasport}})]] {{pul_joy|dan}} mening nomimga hisoblangan {{pul_tur|ni}} olish va buning uchun imzo qo‘yish huquqini beraman.\n\n[[Olinadigan summa: {{summa}} ({{summa|soz}}) {{valyuta}}.]]\n\nIshonchnoma {{muddat|gacha}} amal qiladi.',
  note:'Ayrim tashkilotlar va banklar faqat o‘z shaklidagi yoki notarial tasdiqlangan ishonchnomani qabul qiladi.'},
 {id:'ish_umumiy',c:'ish',n:'Umumiy ishonchnoma',kimga:'',title:'ISHONCHNOMA',fdate:false,
  body:'>{{shahar}}, {{sana}}\n\nMen, {{fio}}'+PAS+', {{manzil|da}} istiqomat qiluvchi, ushbu ishonchnoma bilan {{ishonchli|ga}}[[ (pasport: {{ish_pasport}})]] quyidagi ishlarni bajarish huquqini beraman: {{vakolat}}.\n\nIshonchnoma {{muddat|gacha}} amal qiladi.'},
 {id:'tilxat_qarz',c:'tilxat',n:'Qarz tilxati (raspiska)',kimga:'',title:'TILXAT',fdate:false,
  body:'>{{shahar}}, {{sana}}\n\nMen, {{fio}}'+PAS+', {{manzil|da}} istiqomat qiluvchi, {{qarz_beruvchi|dan}}[[ (pasport: {{qb_pasport}})]] {{summa}} ({{summa|soz}}) {{valyuta}} miqdoridagi pulni qarzga oldim.\n\nOlingan pulni {{qaytarish|gacha}} to‘liq qaytarish majburiyatini olaman.[[ Qaytarish tartibi: {{qaytarish_tartib}}.]]\n\nPul to‘liq miqdorda qo‘limga topshirildi.\n\n[[>Guvoh: {{guvoh1}} ________________]]\n\n[[>Guvoh: {{guvoh2}} ________________]]',
  note:'Summani raqam va so‘z bilan yozing, tilxatni qarz oluvchi o‘z qo‘li bilan imzolasin. Katta summalar uchun notarial shartnoma ishonchliroq.'},
 {id:'tilxat_olish',c:'tilxat',n:'Narsa / hujjat olganlik',kimga:'',title:'TILXAT',fdate:false,
  body:'>{{shahar}}, {{sana}}\n\nMen, {{fio}}'+PAS+', {{beruvchi|dan}} quyidagilarni to‘liq va butun holda qabul qilib oldim: {{narsa}}.\n\n[[Ularni {{qaytarish|gacha}} qaytarish majburiyatini olaman.]]\n\nE’tirozlarim yo‘q.'},
 {id:'tavsifnoma',c:'boshqa',n:'Tavsifnoma',kimga:'',title:'TAVSIFNOMA',muhr:true,
  body:'{{fio}}, {{tug_yil}}-yilda tug‘ilgan[[, ma’lumoti — {{malumot}}]], {{ish_bosh|dan}} buyon {{tashkilot|da}} {{lavozim}} lavozimida ishlab kelmoqda.\n\n{{tavsif}}\n\nTavsifnoma {{talab}} uchun berildi.',
  imzoL:'{{tashkilot}} {{rahbar_lav}}',imzo:'{{rahbar|qisqa}}'},
 {id:'rezyume',c:'boshqa',n:'Rezyume',kimga:'',title:'REZYUME',foot:false,
  body:'^{{fio}}\n\n>[[Tug‘ilgan sana: {{tug_sana}}\n]]Manzil: {{manzil}}\nTelefon: {{tel}}[[\nE-pochta: {{email}}]]\n\n#Maqsad\n\n>{{maqsad}}\n\n#Ish tajribasi\n\n>{{tajriba}}\n\n#Ma’lumoti\n\n>{{talim}}\n\n#Ko‘nikmalar\n\n>{{konikma}}\n\n#Tillar\n\n>{{tillar}}[[\n\n#Qo‘shimcha ma’lumot\n\n>{{qoshimcha}}]]',
  note:'Rezyume 1 sahifadan oshmagani ma’qul. Rasm qo‘shish kerak bo‘lsa, chop etilgan nusxaga yopishtiring yoki Word’da qo‘shing.'}];
const DISC='Namunalar umumiy xarakterda; rasmiy talablar (shakl, rekvizitlar, notarial tasdiq) tashkilotga qarab farq qiladi — topshirishdan oldin aniqlang.';

/* ---------- shablon mexanizmi ---------- */
const RX=/\{\{\s*([^}|]+?)\s*((?:\|[^}|]*)*)\}\}/g;
const phs=s=>[...String(s||'').matchAll(RX)].map(m=>m[1].trim());
function val(v,k){let x=v?v[k]:'';if((x==null||String(x).trim()==='')&&CALC[k])x=CALC[k](v||{});return x==null?'':String(x).trim()}
function cond(src,v){let s=String(src||''),g=0;const re=/\[\[((?:(?!\[\[)[\s\S])*?)\]\]/;let m;
 while((m=re.exec(s))&&g++<400){const inner=m[1];const ok=phs(inner).every(k=>val(v,k)!=='');s=s.slice(0,m.index)+(ok?inner:'')+s.slice(m.index+m[0].length)}return s}
function fmtV(k,x){const t=FDof(k)[1];if(t=='d')return fmtD(x);if(t=='m'){const n=pnum(String(x).replace(/\s/g,''));return isNaN(n)?x:num(n)}return x}
function fill(str,v,o){let out='',last=0;const tr=o.cyr?toCyr:(x=>x);
 const lit=s=>o.text?tr(s):esc(tr(s)).replace(/\n/g,'<br>');
 String(str).replace(RX,(m,k,fs,idx)=>{out+=lit(str.slice(last,idx));last=idx+m.length;k=k.trim();const raw=val(v,k);
  if(raw===''){out+=o.text?'________':`<mark class="hj-e" data-f="${esc(k)}" title="Bosib to‘ldiring">${esc(tr(FDof(k)[0].replace(/\s*\(.*\)$/,'')))}</mark>`}
  else{let x=fmtV(k,raw);fs.split('|').map(f=>f.trim()).filter(Boolean).forEach(f=>{if(FILT[f])x=FILT[f](x,raw)});out+=o.text?tr(x):`<span class="hj-v" data-f="${esc(k)}">${esc(tr(x)).replace(/\n/g,'<br>')}</span>`}
  return m});
 out+=lit(str.slice(last));return out}
const paras=s=>String(s||'').split(/\n[ \t]*\n/).map(p=>p.replace(/^\n+|\n+$/g,'')).filter(p=>p.trim());
function fieldsOf(t){const src=[t.kimga,t.title,t.body,t.imzoL,t.imzo==null?'{{fio}}':t.imzo].join('\n');const ks=[];phs(src).forEach(k=>{if(!ks.includes(k))ks.push(k)});
 if(t.foot!==false&&t.fdate!==false&&!ks.includes('sana'))ks.push('sana');if(ks.includes('kunlar')){/* kunlar sanalardan keyin */}
 const strip=s=>{let x=String(s||''),g=0;const re=/\[\[((?:(?!\[\[)[\s\S])*?)\]\]/;while(re.test(x)&&g++<400)x=x.replace(re,'');return x};
 const req=new Set(phs(strip(src)));if(t.foot!==false&&t.fdate!==false)req.add('sana');
 return ks.map(k=>({k,req:req.has(k),f:FDof(k)}))}
function docParts(t,v,o){const kim=cond(t.kimga,v).split('\n').filter(l=>l.trim());
 const title=fill(cond(t.title,v),v,o);
 const body=paras(cond(t.body,v)).map(p=>{const c=p[0];const typ=c=='#'?'h':c=='^'?'c':c=='>'?'n':'p';return{typ,s:fill(typ=='p'?p:p.slice(1),v,o)}});
 const foot=t.foot===false?null:{date:t.fdate===false?'':fill('{{sana}}',v,o),L:t.imzoL?fill(cond(t.imzoL,v),v,o):'',imzo:fill(cond(t.imzo==null?'{{fio|qisqa}}':t.imzo,v),v,o),muhr:!!t.muhr};
 return{kim:kim.map(l=>fill(l,v,o)),title,body,foot}}
function docHTML(t,v,o){o=Object.assign({},o,{text:false});const d=docParts(t,v,o);const tr=o.cyr?toCyr:(x=>x);let h='';
 if(d.kim.length)h+=`<div class="hj-kim">${d.kim.map(l=>`<div>${l}</div>`).join('')}</div>`;
 if(d.title)h+=`<div class="hj-ti">${d.title}</div>`;
 h+=d.body.map(p=>p.typ=='h'?`<div class="hj-h">${p.s}</div>`:`<p class="${p.typ=='c'?'hj-c':p.typ=='n'?'hj-ni':''}">${p.s}</p>`).join('');
 if(d.foot)h+=`<div class="hj-ft"><div>${d.foot.date}</div><div class="hj-sg">${d.foot.L?`<span>${d.foot.L}</span>`:''}<span class="hj-ln" aria-hidden="true"></span><span>${d.foot.imzo}</span></div></div>${d.foot.muhr?`<div class="hj-mo">${esc(tr('M.O‘.'))}</div>`:''}`;
 return h}
function docText(t,v,o){o=Object.assign({},o,{text:true});const d=docParts(t,v,o);const W=72,L=[];const tr=o.cyr?toCyr:(x=>x);
 if(d.kim.length){d.kim.forEach(l=>L.push(' '.repeat(36)+l));L.push('')}
 if(d.title){L.push(' '.repeat(Math.max(0,Math.floor((W-d.title.length)/2)))+d.title);L.push('')}
 d.body.forEach(p=>{if(p.typ=='h'){L.push('');L.push(p.s.toUpperCase())}else if(p.typ=='c')L.push(' '.repeat(Math.max(0,Math.floor((W-p.s.length)/2)))+p.s);else if(p.typ=='n')L.push(p.s);else L.push('    '+p.s);L.push('')});
 if(d.foot){L.push('');const r=(d.foot.L?d.foot.L+'  ':'')+'________ '+d.foot.imzo;const l=d.foot.date;L.push(l+' '.repeat(Math.max(3,W-l.length-r.length))+r);if(d.foot.muhr)L.push(' '.repeat(Math.max(0,W-6))+tr('M.O‘.'))}
 return L.join('\n').replace(/\n{3,}/g,'\n\n').replace(/^\n+|\s+$/g,'')}

/* ---------- ma’lumot ---------- */
function sampleVals(){const v={};Object.keys(FD).forEach(k=>{if(FD[k][2])v[k]=FD[k][2]});const t=new Date();
 v.sana=today();v.boshlanish=ds(addD(t,7));v.tugash=ds(addD(t,27));v.muddat=ds(addD(t,365));v.qaytarish=ds(addD(t,180));v.hodisa_sana=ds(addD(t,-1));return v}
function base(){return{v:1,tpl:'ariza_tatil',cat:'ariza',vals:{},drafts:[],custom:[],ui:{tab:'yoz',cyr:false,mark:true,pt:14,ced:''}}}
function seed(){const st=base();st.vals=sampleVals();
 st.custom.push({id:uid(),n:'Ma’lumotnoma so‘rash',kimga:'{{tashkilot}} {{rahbar_lav}}\n{{rahbar|qisqa|ga}}\n{{lavozim}} lavozimida ishlovchi\n{{fio|dan}}',title:'ARIZA',body:'Menga {{qayerga}} taqdim etish uchun ish joyim, lavozimim va oxirgi {{oylar_soni}} oylik o‘rtacha ish haqim to‘g‘risida ma’lumotnoma berishingizni so‘rayman.',imzoL:'',imzo:'{{fio|qisqa}}',note:'O‘zingiz yaratgan namuna: {{qayerga}} kabi yangi maydonlar avtomatik topiladi.'});
 st.vals.qayerga='bankka';st.vals.oylar_soni='6';
 const t=T.find(x=>x.id=='ariza_tatil');const dv={};fieldsOf(t).forEach(f=>{dv[f.k]=st.vals[f.k]||''});
 st.drafts.push({id:uid(),name:'Ta’til arizasi — namuna',tpl:'ariza_tatil',vals:dv,t:Date.now()-864e5});
 return st}
function fix(st){const b=base();if(!st||typeof st!='object')return seed();['drafts','custom'].forEach(k=>{if(!Array.isArray(st[k]))st[k]=[]});if(!st.vals||typeof st.vals!='object')st.vals={};
 st.ui=Object.assign(b.ui,st.ui||{});if(!tplBy(st,st.tpl))st.tpl='ariza_tatil';if(!CATS.some(c=>c[0]==st.cat))st.cat='ariza';return st}
function load(){const s=S.get(K,null);return s&&s.v?fix(s):seed()}
function tplBy(s,id){if(!id)return null;if(String(id).startsWith('c:')){const c=(s.custom||[]).find(x=>'c:'+x.id==id);return c?Object.assign({c:'men'},c,{id:'c:'+c.id}):null}return T.find(x=>x.id==id)||null}

/* ---------- UI ---------- */
const CSS=`<style>
#hujjat .hj-tabs{margin-bottom:16px}
#hujjat .hj-cats{margin-bottom:10px}
#hujjat .hj-tp{margin-bottom:16px}
#hujjat .hj-wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:22px;align-items:start}
#hujjat .hj-fs{border:1px solid var(--line);border-radius:var(--r);padding:10px 14px 14px;margin:0 0 12px}
#hujjat .hj-fs legend{font-weight:600;padding:0 6px;font-size:15px}
#hujjat .hj-fg{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:10px}
#hujjat .hj-fg label.f.w{grid-column:1/-1}
#hujjat .hj-fg textarea{min-height:76px}
#hujjat .hj-fg label.f b{color:var(--acc2);font-weight:600}
#hujjat .hj-fg label.f.emp input,#hujjat .hj-fg label.f.emp textarea{border-color:color-mix(in srgb,var(--warn) 60%,var(--line))}
#hujjat .hj-side{position:sticky;top:12px}
#hujjat .hj-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}
#hujjat .hj-pw{container-type:inline-size;background:var(--soft2);border-radius:var(--r);padding:12px}
#hujjat .hj-note{font-size:13px;color:var(--mut);margin:10px 0 0}
#hujjat .hj-warn{background:var(--accs);color:var(--acc2);border-radius:10px;padding:8px 12px;font-size:14px;margin-top:10px}
.hj-page{background:#fff;color:#111;font-family:"Times New Roman",Times,"Liberation Serif",serif;font-size:15px;font-size:max(10.5px,2.35cqw);line-height:1.5;padding:9.5cqw 7cqw 9.5cqw 14cqw;aspect-ratio:210/297;box-shadow:0 2px 14px #0003;border-radius:3px;text-align:justify;overflow-wrap:anywhere;color-scheme:light}
.hj-page.pt12{font-size:max(9.5px,2cqw)}.hj-page.pt13{font-size:max(10px,2.18cqw)}
.hj-page p{margin:0 0 .35em;text-indent:2.5em}
.hj-page p.hj-ni{text-indent:0}
.hj-page p.hj-c{text-indent:0;text-align:center;font-weight:700;font-size:1.25em;margin-bottom:.6em}
.hj-page .hj-h{font-weight:700;margin:.9em 0 .2em;text-transform:uppercase;letter-spacing:.04em;font-size:.95em;border-bottom:1px solid #999}
.hj-page .hj-kim{margin:0 0 2.2em 50%;text-align:left}
.hj-page .hj-ti{text-align:center;font-weight:700;letter-spacing:.14em;margin:0 0 1em;text-indent:0}
.hj-page .hj-ft{display:flex;justify-content:space-between;align-items:flex-end;gap:1em;margin-top:2.6em;flex-wrap:wrap}
.hj-page .hj-sg{display:flex;align-items:flex-end;gap:.5em;flex-wrap:wrap;margin-left:auto;text-align:right}
.hj-page .hj-ln{display:inline-block;width:6em;border-bottom:1px solid #111;height:1.1em}
.hj-page .hj-mo{text-align:right;margin-top:.4em;font-size:.9em}
.hj-page .hj-e{background:#ffe9a8;color:#7a4b00;border-radius:3px;padding:0 .2em;cursor:pointer;font-style:italic}
.hj-page .hj-v{cursor:pointer}
.hj-page.nomk .hj-e{background:none;color:transparent;border-bottom:1px solid #111;border-radius:0}
#hujjat .hj-dl{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:8px}
#hujjat .hj-dl li{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;justify-content:space-between;border:1px solid var(--line);border-radius:var(--r);padding:10px 12px}
#hujjat .hj-dl .hj-dn{display:flex;flex-direction:column;min-width:0;flex:1 1 220px}
#hujjat .hj-dl .hj-dn b{overflow-wrap:anywhere}
#hujjat .hj-ce{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:start}
#hujjat .hj-ce textarea.hj-big{min-height:220px;font-family:'Geist Mono',ui-monospace,monospace;font-size:14px}
#hujjat .hj-help code{background:var(--soft);border-radius:5px;padding:0 5px;font-size:13px}
#hujjat .hj-help li{margin:3px 0}
@media(max-width:1000px){#hujjat .hj-wrap,#hujjat .hj-ce{grid-template-columns:minmax(0,1fr)}#hujjat .hj-side{position:static}}
@media print{
 html.hj-pr body *{visibility:hidden!important}
 html.hj-pr #hj-page,html.hj-pr #hj-page *{visibility:visible!important}
 html.hj-pr body{background:#fff!important}
 html.hj-pr #hujjat .hj-side{position:static}
 html.hj-pr #hujjat .hj-pw{container-type:normal;padding:0;background:none}
 html.hj-pr #hj-page{position:absolute;left:0;top:0;width:100%;margin:0;padding:0;box-shadow:none;border-radius:0;aspect-ratio:auto;font-size:var(--hj-pt,14pt)!important}
 html.hj-pr #hj-page .hj-e{background:none!important;color:transparent!important;border-bottom:1px solid #000}
 html.hj-pr .totop,html.hj-pr #toasts{display:none!important}
}
</style>`;
let st=null,el=null;
const save=()=>S.set(K,st);
const saveD=debounce(save,350);
const curT=()=>tplBy(st,st.tpl)||T[1];
const opts=()=>({cyr:st.ui.cyr});

function init(sec){el=sec;st=load();save();
 el.innerHTML=CSS+`<div class="head"><div><h2>Hujjat namunalari</h2><p class="sub">Ariza, ishonchnoma, tilxat, tavsifnoma va rezyume — maydonlarni to‘ldiring, A4 ko‘rinishini tekshiring, nusxa oling yoki chop eting.</p></div></div>
 <div class="seg hj-tabs" role="tablist" aria-label="Bo‘limlar">${[['yoz','Hujjat yozish'],['saql','Saqlanganlar'],['men','Mening namunalarim']].map(([k,t])=>`<button type="button" role="tab" data-tab="${k}">${t}</button>`).join('')}</div>
 <div id="hj-body"></div>`;
 el.addEventListener('click',onClick);
 el.addEventListener('input',onInput);
 el.addEventListener('change',onChange);
 render()}
function render(){$$('.hj-tabs button',el).forEach(b=>{const on=b.dataset.tab==st.ui.tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
 const b=$('hj-body');if(!b)return;
 b.innerHTML=st.ui.tab=='saql'?vSaql():st.ui.tab=='men'?vMen():vYoz();
 if(st.ui.tab=='yoz')upd();if(st.ui.tab=='men')updCe()}

/* --- yozish --- */
function inputFor(f,v){const [lab,typ,smp,,opt]=f.f;const id='hj-f-'+f.k;const x=v[f.k]==null?'':v[f.k];
 const ph=CALC[f.k]?(CALC[f.k](v)?'avto: '+CALC[f.k](v):'avto'):(smp?'masalan: '+String(smp).split('\n')[0]:'');
 const req=f.req?'':' <span class="muted tiny">(ixtiyoriy)</span>';
 const L=`${esc(lab)}${req}`;
 if(typ=='a')return`<label class="f w" data-l="${esc(f.k)}">${L}<textarea id="${id}" data-f="${esc(f.k)}" rows="3" placeholder="${esc(ph)}">${esc(x)}</textarea></label>`;
 if(typ=='d')return`<label class="f" data-l="${esc(f.k)}">${L}<input type="date" id="${id}" data-f="${esc(f.k)}" value="${esc(x)}"></label>`;
 if(typ=='s'||opt)return`<label class="f" data-l="${esc(f.k)}">${L}<input id="${id}" data-f="${esc(f.k)}" value="${esc(x)}" list="${id}-dl" placeholder="${esc(ph)}" autocomplete="off"><datalist id="${id}-dl">${(opt||[]).map(o=>`<option value="${esc(o)}">`).join('')}</datalist></label>`;
 const im=typ=='n'?' inputmode="numeric"':typ=='m'?' inputmode="decimal"':'';
 return`<label class="f" data-l="${esc(f.k)}">${L}<input id="${id}" data-f="${esc(f.k)}" value="${esc(x)}"${im} placeholder="${esc(ph)}" autocomplete="off">${typ=='m'?`<span class="hint muted" id="${id}-w"></span>`:''}</label>`}
function vYoz(){const t=curT();const cat=st.cat;const list=cat=='men'?st.custom.map(c=>tplBy(st,'c:'+c.id)):T.filter(x=>x.c==cat);
 const fs=fieldsOf(t);const v=st.vals;
 const groups=GR.map(([g,gt])=>{const f=fs.filter(x=>(x.f[3]||'h')==g);return f.length?`<fieldset class="hj-fs"><legend>${esc(gt)}</legend><div class="hj-fg">${f.map(x=>inputFor(x,v)).join('')}</div></fieldset>`:''}).join('');
 return`<div class="chips hj-cats" role="group" aria-label="Turkum">${CATS.map(([k,n])=>`<button type="button" class="chip${cat==k?' on':''}" data-a="cat" data-c="${k}">${esc(n)}${k=='men'?` <span class="muted">${st.custom.length}</span>`:''}</button>`).join('')}</div>
 <div class="chips hj-tp" role="group" aria-label="Namuna">${list.length?list.map(x=>`<button type="button" class="chip${x.id==t.id?' on':''}" data-a="tpl" data-id="${esc(x.id)}">${esc(x.n)}</button>`).join(''):`<span class="muted small">Hali o‘z namunangiz yo‘q. <button type="button" class="link" data-a="tab" data-t="men">Yaratish</button></span>`}</div>
 <div class="hj-wrap"><div>
  <div class="row between" style="margin-bottom:10px"><b>${esc(t.n)}</b><span class="muted small" id="hj-cnt"></span></div>
  ${groups}
  <div class="row"><button type="button" class="ghost sm" data-a="sample">Bo‘shlarini namuna bilan to‘ldirish</button><button type="button" class="ghost sm" data-a="clear">Maydonlarni tozalash</button>${t.c=='men'?`<button type="button" class="ghost sm" data-a="editc" data-id="${esc(t.id)}">Namunani tahrirlash</button>`:`<button type="button" class="ghost sm" data-a="tocustom">O‘z namunam sifatida nusxalash</button>`}</div>
  <p class="hj-note">Shaxsiy ma’lumotlar (F.I.Sh., manzil, tashkilot…) barcha namunalarda qayta ishlatiladi — bir marta yozish kifoya. Hammasi faqat shu brauzerda saqlanadi.</p>
 </div><div class="hj-side">
  <div class="hj-bar"><div class="seg" role="group" aria-label="Yozuv"><button type="button" data-a="cyr" data-v="0" class="${st.ui.cyr?'':'on'}">Lotin</button><button type="button" data-a="cyr" data-v="1" class="${st.ui.cyr?'on':''}">Кирилл</button></div>
   <button type="button" data-a="copy">Matndan nusxa olish</button><button type="button" class="ghost" data-a="print">Chop etish</button><button type="button" class="ghost" data-a="save">Saqlash</button></div>
  <div class="hj-bar"><label class="ck small"><input type="checkbox" id="hj-mk" ${st.ui.mark?'checked':''}> Bo‘sh joylarni belgilash</label>
   <select id="hj-pt" aria-label="Shrift o‘lchami" style="width:auto;min-height:36px;padding:4px 8px">${[12,13,14].map(p=>`<option value="${p}" ${st.ui.pt==p?'selected':''}>${p} pt</option>`).join('')}</select>
   <button type="button" class="ghost sm" data-a="doc">Word (.doc) yuklash</button></div>
  <div class="hj-pw"><div class="hj-page pt${st.ui.pt}${st.ui.mark?'':' nomk'}" id="hj-page" style="--hj-pt:${st.ui.pt}pt" lang="uz" aria-label="Hujjat ko‘rinishi"></div></div>
  <div id="hj-miss"></div>
  ${t.note?`<p class="hj-note">${esc(t.note.replace(/\{\{|\}\}/g,''))}</p>`:''}
  <p class="hj-note"><b>Eslatma:</b> ${esc(DISC)}</p>
 </div></div>`}
function upd(){const t=curT();const p=$('hj-page');if(!p)return;p.innerHTML=docHTML(t,st.vals,opts());
 const fs=fieldsOf(t);const miss=fs.filter(f=>f.req&&val(st.vals,f.k)==='');
 $$('label.f[data-l]',el).forEach(l=>{const f=fs.find(x=>x.k==l.dataset.l);l.classList.toggle('emp',!!(f&&f.req&&val(st.vals,f.k)===''))});
 const c=$('hj-cnt');if(c)c.textContent=`${fs.length-miss.length} / ${fs.length} maydon`;
 const m=$('hj-miss');if(m)m.innerHTML=miss.length?`<div class="hj-warn">To‘ldirilmagan: ${miss.map(f=>`<button type="button" class="link" data-a="focus" data-f="${esc(f.k)}">${esc(f.f[0].replace(/\s*\(.*\)$/,''))}</button>`).join(', ')}</div>`:'';
 fs.filter(f=>f.f[1]=='m').forEach(f=>{const w=$('hj-f-'+f.k+'-w');if(w){const n=pnum(String(st.vals[f.k]||'').replace(/\s/g,''));w.textContent=isNaN(n)?'':words(n)}});
 fs.filter(f=>CALC[f.k]).forEach(f=>{const i=$('hj-f-'+f.k);if(i){const c2=CALC[f.k](st.vals);i.placeholder=c2?'avto: '+c2:'avto'}})}
const text=()=>docText(curT(),st.vals,opts());
function doPrint(){const r=document.documentElement;let fired=false;const bp=()=>{fired=true};
 r.classList.add('hj-pr');let pg=document.getElementById('hj-pgs');if(!pg){pg=document.createElement('style');pg.id='hj-pgs';pg.textContent='@page{size:A4;margin:20mm 15mm 20mm 30mm}';document.head&&document.head.appendChild(pg)}addEventListener('beforeprint',bp);const t0=Date.now();let ok=true;
 const done=()=>{r.classList.remove('hj-pr');const x=document.getElementById('hj-pgs');if(x)x.remove();removeEventListener('beforeprint',bp);removeEventListener('afterprint',done)};
 addEventListener('afterprint',done);
 try{if(typeof window.print!='function')throw new Error('no');window.print()}catch(e){ok=false}
 setTimeout(()=>{if(!ok||(!fired&&Date.now()-t0<400)){done();printFail()}else setTimeout(done,1500)},300)}
function printFail(){modal('Chop etish oynasi ochilmadi',`<p>Brauzer yoki ushbu sahifa joylashgan muhit chop etishni bloklagan bo‘lishi mumkin.</p><ul><li>Matndan nusxa olib, Word yoki Google Docs’ga joylang va o‘sha yerdan chop eting.</li><li>Yoki <b>Word (.doc) yuklash</b> tugmasini sinab ko‘ring.</li><li>Sahifani alohida oynada ochib, <kbd>Ctrl</kbd>+<kbd>P</kbd> bosing.</li></ul>`,[{label:'Yopish',value:null,cls:'ghost'},{label:'Matndan nusxa olish',value:'c'}]).then(r=>{if(r=='c')copy(text())})}
function docFile(){const t=curT();const body=docHTML(t,st.vals,opts()).replace(/<mark[^>]*>[\s\S]*?<\/mark>/g,'________').replace(/<span class="hj-v"[^>]*>([\s\S]*?)<\/span>/g,'$1');
 const html=`<html><head><meta charset="utf-8"><title>${esc(t.n)}</title><style>body{font-family:'Times New Roman',serif;font-size:${st.ui.pt}pt;line-height:1.5}p{margin:0 0 4pt;text-indent:1.25cm;text-align:justify}p.hj-ni{text-indent:0}p.hj-c{text-indent:0;text-align:center;font-weight:bold;font-size:1.2em}.hj-kim{margin-left:50%;margin-bottom:24pt}.hj-ti{text-align:center;font-weight:bold;letter-spacing:2pt;margin-bottom:12pt}.hj-h{font-weight:bold;margin-top:10pt;text-transform:uppercase;border-bottom:1px solid #999}.hj-ft{margin-top:30pt}.hj-sg{text-align:right}.hj-ln{display:inline-block;width:3cm;border-bottom:1px solid #000}.hj-mo{text-align:right}</style></head><body>${body}</body></html>`;
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+html],{type:'application/msword'}));a.download=t.n.replace(/[^\wА-яЁёЎўҚқҒғҲҳ‘’ -]+/g,'').trim().replace(/\s+/g,'-')+'.doc';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);toast('Fayl yuklanmoqda. Ochilmasa, “Matndan nusxa olish”dan foydalaning.')}catch(e){toast('Yuklab bo‘lmadi — matndan nusxa oling')}}
async function saveDraft(){const t=curT();const fio=val(st.vals,'fio');const def=t.n+(fio?' — '+qisqa(fio):'')+' — '+fdate(new Date());
 const name=await promptBox('Qoralamani saqlash',def,'Nomi');if(name==null)return;const dv={};fieldsOf(t).forEach(f=>{dv[f.k]=st.vals[f.k]==null?'':st.vals[f.k]});
 st.drafts.unshift({id:uid(),name:name.trim()||def,tpl:t.id,vals:dv,t:Date.now()});if(st.drafts.length>100)st.drafts.length=100;save();toast('Saqlandi — “Saqlanganlar” bo‘limida')}

/* --- saqlanganlar --- */
function vSaql(){const d=st.drafts;
 return`<div class="row between" style="margin-bottom:12px"><span class="muted">${d.length} ta saqlangan hujjat</span>${d.length?`<button type="button" class="danger sm" data-a="dclear">Hammasini o‘chirish</button>`:''}</div>
 ${d.length?`<ul class="hj-dl">${d.map(x=>{const t=tplBy(st,x.tpl);return`<li><div class="hj-dn"><b>${esc(x.name)}</b><span class="muted small">${t?esc(t.n):'O‘chirilgan namuna'} · ${fdate(new Date(x.t))}, ${pad(new Date(x.t).getHours())}:${pad(new Date(x.t).getMinutes())}</span></div><div class="row tight">${t?`<button type="button" class="sm" data-a="dopen" data-id="${x.id}">Ochish</button><button type="button" class="ghost sm" data-a="dcopy" data-id="${x.id}">Nusxa</button>`:''}<button type="button" class="ghost sm" data-a="dren" data-id="${x.id}">Nomi</button><button type="button" class="x" data-a="ddel" data-id="${x.id}" aria-label="O‘chirish" title="O‘chirish">×</button></div></li>`}).join('')}</ul>`:`<div class="empty">Hali saqlangan hujjat yo‘q. “Hujjat yozish” bo‘limida <b>Saqlash</b> tugmasini bosing.</div>`}`}

/* --- o‘z namunalari --- */
function curCe(){return st.custom.find(c=>c.id==st.ui.ced)||null}
function vMen(){const c=curCe()||{n:'',kimga:'',title:'ARIZA',body:'',imzoL:'',imzo:'{{fio|qisqa}}',note:''};
 return`<div class="row" style="margin-bottom:12px"><div class="chips grow">${st.custom.map(x=>`<button type="button" class="chip${x.id==st.ui.ced?' on':''}" data-a="cedit" data-id="${x.id}">${esc(x.n||'Nomsiz')}</button>`).join('')||'<span class="muted small">Namunalar yo‘q</span>'}</div><button type="button" class="ghost sm" data-a="cnew">+ Yangi namuna</button>
  <select id="hj-from" aria-label="Tayyor namunadan nusxalash" style="width:auto;min-height:36px;padding:4px 8px"><option value="">Tayyor namunadan…</option>${CATS.filter(x=>x[0]!='men').map(([k,n])=>`<optgroup label="${esc(n)}">${T.filter(t=>t.c==k).map(t=>`<option value="${t.id}">${esc(t.n)}</option>`).join('')}</optgroup>`).join('')}</select></div>
 <div class="hj-ce"><div class="stack">
  <label class="f">Namuna nomi<input id="hj-cn" value="${esc(c.n)}" maxlength="80" placeholder="masalan: Ma’lumotnoma so‘rash"></label>
  <label class="f">Kimga bloki (o‘ng tomonda, har qator alohida)<textarea id="hj-ck" class="hj-big" style="min-height:100px" placeholder="{{tashkilot}} {{rahbar_lav}}&#10;{{rahbar|qisqa|ga}}&#10;{{fio|dan}}">${esc(c.kimga)}</textarea></label>
  <label class="f">Sarlavha<input id="hj-ct" value="${esc(c.title)}" placeholder="ARIZA"></label>
  <label class="f">Asosiy matn (xatboshilar orasida bo‘sh qator)<textarea id="hj-cb" class="hj-big" placeholder="Menga {{boshlanish|dan}} … berishingizni so‘rayman.">${esc(c.body)}</textarea></label>
  <div class="grid"><label class="f">Imzo oldidagi yozuv (ixtiyoriy)<input id="hj-cl" value="${esc(c.imzoL||'')}" placeholder="{{lavozim}}"></label><label class="f">Imzo egasi<input id="hj-ci" value="${esc(c.imzo==null?'{{fio|qisqa}}':c.imzo)}"></label></div>
  <label class="f">Izoh (ixtiyoriy)<input id="hj-co" value="${esc(c.note||'')}" placeholder="Qachon ishlatiladi, nimaga e’tibor berish kerak"></label>
  <div class="row"><button type="button" data-a="csave">${curCe()?'Saqlash':'Namuna yaratish'}</button>${curCe()?`<button type="button" class="ghost" data-a="cuse">Ishlatish</button><button type="button" class="danger" data-a="cdel">O‘chirish</button>`:''}</div>
 </div><div class="stack">
  <div class="box"><b>Topilgan maydonlar</b><div class="chips" id="hj-cf" style="margin-top:8px"></div></div>
  <div class="box hj-help small"><b>Qanday yoziladi</b><ul style="padding-left:18px;margin:6px 0 0">
   <li><code>{{maydon}}</code> — to‘ldiriladigan joy. Nomi lotin harflarida, bo‘shliqsiz (<code>{{qayerga}}</code>, <code>{{oylar_soni}}</code>).</li>
   <li>Tayyor maydonlar: <code>fio</code>, <code>lavozim</code>, <code>tashkilot</code>, <code>rahbar</code>, <code>rahbar_lav</code>, <code>manzil</code>, <code>tel</code>, <code>pasport</code>, <code>sana</code>, <code>boshlanish</code>, <code>tugash</code>, <code>summa</code> va boshqalar.</li>
   <li>Qo‘shimchalar: <code>{{fio|dan}}</code>, <code>{{rahbar|qisqa|ga}}</code> → “A.H. Karimovga”, <code>|da</code>, <code>|ni</code>, <code>|ning</code>, <code>|gacha</code>, <code>|katta</code>, <code>{{summa|soz}}</code> → so‘z bilan.</li>
   <li><code>[[ … ]]</code> — ixtiyoriy bo‘lak: ichidagi maydon bo‘sh bo‘lsa, butunlay tushib qoladi.</li>
   <li>Xatbosh boshida <code>#</code> — bo‘lim sarlavhasi, <code>^</code> — markazda, <code>&gt;</code> — xatboshisiz.</li>
   <li>Nomi “sana” yoki “muddat” bilan tugagan maydonlar sana sifatida, “summa” — pul sifatida ko‘rsatiladi.</li></ul></div>
 </div></div>`}
function ceRead(){const g=id=>{const x=$(id);return x?x.value:''};return{n:g('hj-cn').trim(),kimga:g('hj-ck'),title:g('hj-ct'),body:g('hj-cb'),imzoL:g('hj-cl'),imzo:g('hj-ci'),note:g('hj-co')}}
function updCe(){const c=ceRead();const f=fieldsOf(c);const box=$('hj-cf');if(box)box.innerHTML=f.length?f.map(x=>`<span class="tag${FD[x.k]?'':' acc'}" title="${esc(x.f[0])}">${esc(x.k)}${x.req?'':' ?'}</span>`).join(''):'<span class="muted small">Matnga {{maydon}} yozing</span>'}

/* --- hodisalar --- */
async function onClick(e){const tb=e.target.closest('[data-tab]');if(tb){st.ui.tab=tb.dataset.tab;save();render();return}
 const mk=e.target.closest('#hj-page [data-f]');if(mk){focusF(mk.dataset.f);return}
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id;
 if(a=='tab'){st.ui.tab=b.dataset.t;save();render()}
 else if(a=='cat'){st.cat=b.dataset.c;const l=st.cat=='men'?st.custom.map(c=>'c:'+c.id):T.filter(x=>x.c==st.cat).map(x=>x.id);if(l.length&&!l.includes(st.tpl))st.tpl=l[0];save();render()}
 else if(a=='tpl'){st.tpl=id;save();render()}
 else if(a=='cyr'){st.ui.cyr=b.dataset.v=='1';save();$$('[data-a=cyr]',el).forEach(x=>x.classList.toggle('on',x.dataset.v==(st.ui.cyr?'1':'0')));upd()}
 else if(a=='copy')copy(text(),b);
 else if(a=='print')doPrint();
 else if(a=='doc')docFile();
 else if(a=='save')saveDraft();
 else if(a=='focus')focusF(b.dataset.f);
 else if(a=='sample'){const sv=sampleVals();let n=0;fieldsOf(curT()).forEach(f=>{if(val(st.vals,f.k)===''&&!CALC[f.k]&&sv[f.k]){st.vals[f.k]=sv[f.k];n++}});save();render();toast(n?n+' ta maydon namuna bilan to‘ldirildi':'Bo‘sh maydon qolmagan')}
 else if(a=='clear'){const old=clone(st.vals);fieldsOf(curT()).forEach(f=>{st.vals[f.k]=''});save();render();toast('Maydonlar tozalandi',{undo:()=>{st.vals=old;save();render()}})}
 else if(a=='tocustom'){const t=curT();const c={id:uid(),n:t.n+' (mening)',kimga:t.kimga||'',title:t.title||'',body:t.body||'',imzoL:t.imzoL||'',imzo:t.imzo==null?'{{fio|qisqa}}':t.imzo,note:''};st.custom.push(c);st.ui.ced=c.id;st.ui.tab='men';save();render();toast('Nusxa olindi — endi o‘zgartirishingiz mumkin')}
 else if(a=='editc'){st.ui.ced=String(id).slice(2);st.ui.tab='men';save();render()}
 else if(a=='dopen'){const d=st.drafts.find(x=>x.id==id);if(!d)return;const t=tplBy(st,d.tpl);if(!t){toast('Namuna topilmadi');return}Object.assign(st.vals,d.vals);st.tpl=d.tpl;st.cat=t.c||'men';st.ui.tab='yoz';save();render();toast('“'+d.name+'” ochildi')}
 else if(a=='dcopy'){const d=st.drafts.find(x=>x.id==id);const t=d&&tplBy(st,d.tpl);if(t)copy(docText(t,Object.assign({},st.vals,d.vals),opts()),b)}
 else if(a=='dren'){const d=st.drafts.find(x=>x.id==id);if(!d)return;const n=await promptBox('Nomini o‘zgartirish',d.name);if(n&&n.trim()){d.name=n.trim();save();render()}}
 else if(a=='ddel'){const i=st.drafts.findIndex(x=>x.id==id);if(i<0)return;const[d]=st.drafts.splice(i,1);save();render();toast('O‘chirildi',{undo:()=>{st.drafts.splice(i,0,d);save();render()}})}
 else if(a=='dclear'){if(!await confirmBox(`${st.drafts.length} ta saqlangan hujjat o‘chirilsinmi?`,'O‘chirish',true))return;const old=st.drafts;st.drafts=[];save();render();toast('Hammasi o‘chirildi',{undo:()=>{st.drafts=old;save();render()}})}
 else if(a=='cedit'){st.ui.ced=id;save();render()}
 else if(a=='cnew'){st.ui.ced='';save();render();const n=$('hj-cn');if(n)n.focus()}
 else if(a=='csave'){const c=ceRead();if(!c.n){toast('Namunaga nom bering');$('hj-cn').focus();return}if(!c.body.trim()&&!c.kimga.trim()){toast('Matn bo‘sh');return}
  const ex=curCe();if(ex)Object.assign(ex,c);else{const nc=Object.assign({id:uid()},c);st.custom.push(nc);st.ui.ced=nc.id}save();render();toast('Namuna saqlandi')}
 else if(a=='cuse'){const c=curCe();if(!c)return;st.tpl='c:'+c.id;st.cat='men';st.ui.tab='yoz';save();render()}
 else if(a=='cdel'){const c=curCe();if(!c)return;if(!await confirmBox(`“${c.n}” namunasi o‘chirilsinmi? Unga tegishli qoralamalar ochilmay qoladi.`,'O‘chirish',true))return;const i=st.custom.indexOf(c);st.custom.splice(i,1);st.ui.ced='';if(st.tpl=='c:'+c.id){st.tpl='ariza_tatil';st.cat='ariza'}save();render();toast('Namuna o‘chirildi',{undo:()=>{st.custom.splice(i,0,c);st.ui.ced=c.id;save();render()}})}}
function focusF(k){const i=$('hj-f-'+k);if(i){i.focus();if(i.scrollIntoView)i.scrollIntoView({block:'center'})}}
function onInput(e){const t=e.target;if(t.dataset&&t.dataset.f&&t.closest('.hj-fg')){st.vals[t.dataset.f]=t.value;saveD();upd();return}
 if(/^hj-c[nktblio]$/.test(t.id||''))updCe()}
function onChange(e){const t=e.target;
 if(t.id=='hj-mk'){st.ui.mark=t.checked;save();const p=$('hj-page');if(p)p.classList.toggle('nomk',!t.checked)}
 else if(t.id=='hj-pt'){st.ui.pt=+t.value||14;save();const p=$('hj-page');if(p){p.className='hj-page pt'+st.ui.pt+(st.ui.mark?'':' nomk');p.style.setProperty('--hj-pt',st.ui.pt+'pt')}}
 else if(t.id=='hj-from'&&t.value){const s=T.find(x=>x.id==t.value);if(s){const set=(id,v)=>{const x=$(id);if(x)x.value=v};set('hj-cn',s.n+' (mening)');set('hj-ck',s.kimga||'');set('hj-ct',s.title||'');set('hj-cb',s.body||'');set('hj-cl',s.imzoL||'');set('hj-ci',s.imzo==null?'{{fio|qisqa}}':s.imzo);updCe();toast('Matn ko‘chirildi — saqlashni unutmang')}t.value=''}}
document.addEventListener('keydown',e=>{if(!el||el.hidden||!st||st.ui.tab!='yoz'||document.querySelector('.modal'))return;
 if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()=='p'){e.preventDefault();doPrint()}});

FI.app('hujjat',{
 init(sec){init(sec)},
 onShow(){if(!el)return;st=load();render()},
 onHide(){document.documentElement.classList.remove('hj-pr')},
 summary(){const s=load();const n=s.drafts.length;return n?{value:n+' ta',label:'saqlangan hujjat · '+(T.length+s.custom.length)+' ta namuna'}:{value:(T.length+s.custom.length)+' ta',label:'tayyor namuna: ariza, ishonchnoma, tilxat'}},
 _t:{toCyr,words,fmtD,qisqa,gaS,cond,fill,fieldsOf,docText,docHTML,T,FD,seed,load,sampleVals,tplBy}
});
})();
