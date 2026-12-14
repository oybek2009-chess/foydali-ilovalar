/* ====== Yozish tezligi — WPM test, statistika, tarix ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,dayDiff,num,pnum,uid,cap,PAL,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const KEY='yozish';
const HMAX=50;
const W_UZ=[...new Set(`va bu bir men sen u biz siz ular nima kim qayer qachon nega qanday qancha ha yo‘q bor emas katta kichik yaxshi yomon yangi eski uzun qisqa issiq sovuq oq qora qizil sariq yashil ko‘k
kun tun ertalab kechqurun bugun ertaga kecha hafta oy yil soat daqiqa vaqt hozir keyin oldin doim ba’zan hech hamma har ko‘p oz juda eng yana faqat ham lekin ammo chunki agar uchun bilan kabi haqida qadar orqali
ichida ustida oldida yonida uy xona eshik deraza stol stul kitob daftar qalam maktab dars ustoz o‘quvchi talaba ona ota aka uka opa singil bola oila do‘st odam inson xalq yurt vatan shahar qishloq ko‘cha yo‘l
bozor do‘kon ish mehnat pul non suv choy osh go‘sht meva olma uzum qovun tarvuz gul daraxt bog‘ dala tog‘ daryo dengiz ko‘l osmon quyosh yulduz bulut yomg‘ir qor shamol havo yer tosh olov bahor yoz kuz qish
bosh ko‘z quloq og‘iz til qo‘l oyoq yurak so‘z gap savol javob fikr bilim ilm keldi ketdi bordi ko‘rdi dedi oldi berdi qildi bo‘ldi yozdi o‘qidi bildi qaradi kuldi yurdi turdi o‘tirdi yedi ichdi ishladi o‘ynadi
kel ket bor ko‘r ol ber qil yoz o‘qi bil ayt so‘ra o‘yla tingla gapir kut yur tur o‘tir uxla yugur sev o‘rgan o‘rgat yordam chiroyli aqlli kuchli tez sekin oson qiyin muhim kerak mumkin zarur to‘g‘ri noto‘g‘ri
baland past keng tor toza shirin achchiq mazali quvnoq xursand g‘amgin tinch sog‘ kasal boy yosh qari birinchi ikkinchi oxirgi butun yarim ikki uch to‘rt besh olti yetti sakkiz to‘qqiz o‘n yigirma yuz ming
telefon kompyuter mashina avtobus poyezd samolyot rasm kino musiqa qo‘shiq o‘yin sport futbol kasb shifokor muhandis haydovchi dehqon sabr baxt sevgi umid orzu maqsad natija reja vazifa masala muammo yechim sabab
hayot dunyo tabiat hayvon qush baliq it mushuk ot sigir qo‘y tovuq ta’lim ma’no ma’lumot san’at e’tibor mas’uliyat ta’til jur’at qal’a a’lo ma’qul she’r mo‘jiza g‘alaba g‘oya g‘isht o‘g‘il qiz mehmon dasturxon
taom nonushta tushlik ovqat sut qatiq asal shakar tuz guruch sabzi piyoz kartoshka pomidor bodring yong‘oq o‘rik shaftoli anor nok gilos oshxona hovli ko‘prik bino xiyobon maydon bekat shifoxona dorixona kutubxona
universitet sinf imtihon baho mashq sahifa harf raqam endi shu o‘sha mana ana yoki balki albatta rahmat salom xayr iltimos kechirasiz marhamat meni seni uni bizni mening sening uning bizning sizning o‘zim o‘zi o‘z
dushanba seshanba chorshanba payshanba juma shanba yakshanba bayram tabrik sovg‘a mehr do‘stlik vafo hurmat qadr qadriyat an’ana madaniyat tarix kelajak o‘tmish bugungi yangilik xabar maqola gazeta jurnal
qo‘shni mahalla ko‘chat ekin hosil bug‘doy paxta sholi o‘tin ko‘mir chiroq kalit qulf eshikdan ochiq yopiq bo‘sh to‘la yengil og‘ir qattiq yumshoq chuqur sayoz uzoq yaqin tashqarida yuqori pastda o‘ng chap`.split(/\s+/).filter(w=>w&&!/‘$/.test(w)))];
const W_EN=[...new Set(`the be to of and a in that have it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us
is are was were has had been being did does said made went got took came saw knew thought told found gave asked seemed felt tried left called kept let began showed heard played ran moved lived believed brought happened wrote provided sat stood lost paid met included continued set learned changed led understood watched followed stopped created spoke read allowed added spent grew opened walked won offered remembered loved considered appeared bought waited served died sent expected built stayed fell cut reached killed remained
man woman child world life hand part place case week company system program question government number night point home water room mother area money story fact month lot right study book eye job word business issue side kind head house service friend father power hour game line end member law car city community name president team minute idea kid body information school face others level office door health person art war history party result change morning reason research girl guy moment air teacher force education
great little own old big high different small large next early young important few public bad same able last long best better sure free real full special easy clear recent certain personal open red difficult available likely short single medical current wrong private past foreign fine common poor natural significant similar hot dead central happy serious ready simple left physical general environmental financial blue democratic dark various entire close legal religious cold final main green nice huge popular traditional cultural
very often however too usually really early never always sometimes together likely simply generally instead actually already enough both each few many much several such through during before under around among against between without within along following across behind beyond plus except up down off above near`.split(/\s+/).filter(Boolean))];
const PUNCT_END=['.','.','.','?','!'],PUNCT_MID=[',',',',',',';',':'];

/* ---------- sof mantiq ---------- */
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}}
const capW=w=>w?w[0].toUpperCase()+w.slice(1):w;
function numTok(r,lang){const k=Math.floor(r()*16),n=(a,b)=>a+Math.floor(r()*(b-a+1));
 switch(k){case 0:return String(n(0,9));case 1:return String(n(10,99));case 2:return String(n(100,9999));case 3:return n(1,99)+'.'+n(0,9);case 4:return n(1,100)+'%';case 5:return '+998';case 6:return '('+n(1,99)+')';
  case 7:return n(1,9)+'+'+n(1,9)+'='+0;case 8:return '#'+n(1,99);case 9:return '$'+n(1,500);case 10:return n(1990,2030)+(lang=='uz'?'-yil':'');case 11:return pad(n(0,23))+':'+pad(n(0,59));case 12:return n(1,9)+'/'+n(2,9);
  case 13:return ['@','&','*','-','_','='][n(0,5)];case 14:return n(1,31)+'.'+pad(n(1,12));default:return String(n(1,1000))}}
function fixMath(t){return t.replace(/^(\d)\+(\d)=0$/,(m,a,b)=>a+'+'+b+'='+(+a + +b))}
/* so‘zlar ro‘yxatini yaratish; o — sozlamalar, r — tasodif manbai */
function genWords(n,o,r){const list=o.lang=='en'?W_EN:W_UZ;const out=[];let start=true,prev='';
 for(let i=0;i<n;i++){let w;
  if(o.lang=='num'){w=fixMath(numTok(r,'uz'));out.push(w);continue}
  do{w=list[Math.floor(r()*list.length)]}while(w==prev&&list.length>1);prev=w;
  if(o.nums&&r()<.12)w=fixMath(numTok(r,o.lang));
  if(o.caps&&(o.punct?start:(i==0||r()<.2)))w=capW(w);
  start=false;
  if(o.punct&&/\p{L}/u.test(w)){const x=r();if(x<.1){w+=PUNCT_END[Math.floor(r()*PUNCT_END.length)];start=true}else if(x<.19)w+=PUNCT_MID[Math.floor(r()*PUNCT_MID.length)];else if(x<.21)w='"'+w+'"';else if(x<.225)w='('+w+')';else if(x<.24&&i>0&&i<n-1)w='-'}
  out.push(w)}
 if(o.punct&&out.length&&o.lang!='num'&&!/[.?!]$/.test(out[out.length-1]))out[out.length-1]=out[out.length-1].replace(/[,;:]$/,'')+'.';
 return out}
const APOS=new Set(['‘','’','\'','`','ʻ','ʼ','´']);
const eqc=(a,b,apos)=>a===b||(apos&&APOS.has(a)&&APOS.has(b));
function wordOk(t,w,apos){const A=[...t],B=[...w];if(A.length!=B.length)return false;for(let i=0;i<A.length;i++)if(!eqc(A[i],B[i],apos))return false;return true}
function prefixOk(t,w,apos){const A=[...t],B=[...w];if(A.length>B.length)return false;for(let i=0;i<A.length;i++)if(!eqc(A[i],B[i],apos))return false;return true}
/* yakuniy natija: so‘zlar, yozilganlar, tugmalar va vaqt (s) bo‘yicha */
function calc(words,typed,cur,keys,errs,dur,apos,sec){let correct=0,inc=0,extra=0,missed=0,cw=0;
 typed.forEach((t,i)=>{const w=words[i]||'';const A=[...t],B=[...w];const ok=wordOk(t,w,apos);if(ok){correct+=B.length+1;cw++}
  for(let k=0;k<Math.max(A.length,B.length);k++){if(k>=A.length)missed++;else if(k>=B.length)extra++;else if(!eqc(A[k],B[k],apos))inc++}});
 if(cur&&prefixOk(cur,words[typed.length]||'',apos))correct+=[...cur].length;
 if(typed.length&&typed.length==words.length&&wordOk(typed[typed.length-1],words[words.length-1],apos))correct-=1; /* oxirgi so‘zdan keyin bo‘sh joy yo‘q */
 const m=Math.max(dur,.5)/60;const wpm=correct/5/m,raw=keys/5/m,acc=keys?Math.max(0,(keys-errs)/keys*100):0;
 const ws=(sec||[]).map(s=>s.k*12);let cons=0;if(ws.length>=2){const mean=ws.reduce((a,b)=>a+b,0)/ws.length;if(mean>0){const sd=Math.sqrt(ws.reduce((a,b)=>a+(b-mean)*(b-mean),0)/ws.length);cons=Math.max(0,Math.min(100,100*(1-sd/mean)))}}
 return{wpm,raw,acc,cpm:correct/m,correct,inc,extra,missed,cw,cons,errs,keys}}
FI._yzTest={genWords,rng,eqc,wordOk,prefixOk,calc,W_UZ,W_EN};

/* ---------- holat ---------- */
const ODEF={mode:'time',time:30,words:25,lang:'uz',punct:false,caps:false,nums:false,apos:true,stop:false,live:true,fs:'m',custom:'Ilm — aql chirog‘i. Kitob o‘qigan odam hech qachon yolg‘iz qolmaydi. Bugungi ishni ertaga qo‘yma.'};
const TIMES=[15,30,60,120],WCOUNTS=[10,25,50,100];
const LANGS=[['uz','O‘zbekcha (lotin)'],['en','Inglizcha'],['num','Raqamlar va belgilar'],['custom','O‘z matnim']];
function sampleHist(){const now=Date.now(),D=864e5;const mk=(d,wpm,acc,mode,param)=>({id:uid(),at:now-d*D,mode,param,lang:'uz',fl:'000',wpm,raw:wpm+3.2,acc,cpm:wpm*5,errs:Math.round((100-acc)/2),cons:72,dur:mode=='time'?param:Math.round(param*60/wpm),chars:0});
 return[mk(1,38.4,96.1,'time',30),mk(3,35.2,94.8,'time',30),mk(5,33.9,95.5,'words',25),mk(6,31.6,93.2,'time',30)]}
function load(){let s=S.get(KEY,null);if(!s||typeof s!='object')s={hist:sampleHist()};s.o=Object.assign({},ODEF,s.o||{});
 if(!TIMES.includes(s.o.time))s.o.time=30;if(!WCOUNTS.includes(s.o.words))s.o.words=25;if(!LANGS.some(l=>l[0]==s.o.lang))s.o.lang='uz';
 s.hist=Array.isArray(s.hist)?s.hist.filter(h=>h&&isFinite(h.wpm)):[];s.tab=s.tab=='hist'?'hist':'test';return s}
let st=load();
const save=()=>S.set(KEY,{o:st.o,hist:st.hist,tab:st.tab});
let el,T=null,tick=null,keyOn=false,lineH=0;

const modeKey=(h)=>h.mode+'|'+h.param+'|'+h.lang+'|'+(h.fl||'000');
const flagsOf=o=>(o.punct?1:0)+''+(o.caps?1:0)+(o.nums?1:0);
function modeName(h){const L=(LANGS.find(l=>l[0]==h.lang)||['',''])[1];const f=h.fl||'000';const x=[f[0]=='1'&&'tinish belgilari',f[1]=='1'&&'katta harflar',f[2]=='1'&&'raqamlar'].filter(Boolean);
 return(h.mode=='time'?h.param+' soniya':h.mode=='words'?h.param+' so‘z':'matn')+' · '+L+(x.length?' · '+x.join(', '):'')}

/* ---------- CSS / HTML ---------- */
const CSS=`<style>
#yozish .yz-tabs{margin-bottom:18px}
#yozish .yz-cfg{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;margin-bottom:14px}
#yozish .yz-cfg .seg button{min-height:40px}
#yozish .yz-live{display:flex;flex-wrap:wrap;gap:6px 22px;align-items:baseline;min-height:44px;font-variant-numeric:tabular-nums}
#yozish .yz-live b{font-size:28px;color:var(--acc);letter-spacing:-.01em}
#yozish .yz-live span{color:var(--mut);font-size:14px}
#yozish .yz-live span b{font-size:20px;color:var(--ink);margin-right:3px}
#yozish .yz-area{position:relative;border-radius:14px;background:var(--soft);padding:18px 18px;cursor:text;border:1px solid var(--line)}
#yozish .yz-area.focus{border-color:var(--acc)}
#yozish .yz-text{overflow:hidden;position:relative}
#yozish .yz-inner{position:relative;display:flex;flex-wrap:wrap;gap:0 .55em;font:500 var(--yzfs,24px)/1.6 'Geist Mono',ui-monospace,monospace;color:var(--mut);transition:transform .15s}
#yozish .yz-w{position:relative;white-space:nowrap;border-radius:4px}
#yozish .yz-w.cur{background:var(--soft2)}
#yozish .yz-w.err{text-decoration:underline wavy var(--bad);text-underline-offset:6px;text-decoration-thickness:1px}
#yozish .yz-w i{font-style:normal}
#yozish .yz-w i.o{color:var(--ink)}
#yozish .yz-w i.x{color:var(--bad);background:light-dark(#fde4e4,#4a1f1f);border-radius:2px}
#yozish .yz-w i.e{color:var(--bad);opacity:.75}
#yozish .yz-caret{position:absolute;width:2px;background:var(--acc);border-radius:1px;left:0;top:0;transition:left .08s,top .08s;animation:yzblink 1s step-end infinite;pointer-events:none}
#yozish .yz-area.typing .yz-caret{animation:none}
@keyframes yzblink{50%{opacity:0}}
#yozish .yz-in{position:absolute;inset:0;width:100%;height:100%;opacity:0;font-size:16px;border:0;padding:0;margin:0;background:transparent;color:transparent;caret-color:transparent;resize:none;z-index:2;cursor:text}
#yozish .yz-ov{position:absolute;inset:0;display:grid;place-items:center;background:color-mix(in srgb,var(--soft) 70%,transparent);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);border-radius:14px;color:var(--ink);font-weight:600;z-index:1;pointer-events:none;text-align:center;padding:10px}
#yozish .yz-keys{font-size:13px;color:var(--mut);margin-top:10px}
#yozish .yz-res .big{color:var(--acc)}
#yozish .yz-rgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}
#yozish .yz-pb{display:inline-block;background:var(--accb,var(--acc));color:#fff;border-radius:20px;padding:2px 12px;font-weight:700;font-size:14px}
#yozish svg text{fill:var(--mut);font-size:11px;font-family:inherit}
#yozish .yz-leg{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:13px;color:var(--mut)}
#yozish .yz-leg i{display:inline-block;width:14px;height:3px;border-radius:2px;vertical-align:middle;margin-right:6px}
#yozish .yz-mis{display:flex;flex-wrap:wrap;gap:6px}
#yozish .yz-mis span{background:var(--soft);border-radius:8px;padding:4px 10px;font:500 15px 'Geist Mono',ui-monospace,monospace}
#yozish .yz-mis span b{color:var(--bad);margin-left:6px;font-family:Geist,system-ui,sans-serif;font-size:13px}
@media(max-width:600px){#yozish .yz-area{padding:14px 12px}#yozish .yz-inner{--yzfs:20px}}
@media(prefers-reduced-motion:reduce){#yozish .yz-caret{animation:none;transition:none}#yozish .yz-inner{transition:none}}
</style>`;
const FS={s:'20px',m:'24px',l:'30px'};
function buildHTML(){el.innerHTML=CSS+`<div class="head"><div><h2>Yozish tezligi</h2><p class="sub">Klaviaturada tez va xatosiz yozishni o‘lchang: daqiqasiga so‘z (WPM), aniqlik, barqarorlik va eng ko‘p adashilgan harflar.</p></div></div>
 <div class="seg yz-tabs" role="tablist" id="yz-tabs"><button type="button" role="tab" data-tab="test">Test</button><button type="button" role="tab" data-tab="hist">Tarix va natijalar</button></div>
 <div id="yz-p-test"></div><div id="yz-p-hist" hidden></div>`}
function setTab(t){if(t!='test'&&T&&T.started&&!T.ended)reset(false);st.tab=t;save();$$('#yz-tabs button',el).forEach(b=>{const on=b.dataset.tab==t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
 $('yz-p-test').hidden=t!='test';$('yz-p-hist').hidden=t!='hist';if(t=='hist')renderHist();else if(!T||T.ended&&!$('yz-res'))renderTest()}
function cfgHTML(){const o=st.o;const tg=(id,on,l)=>`<button type="button" class="chip${on?' on':''}" data-tg="${id}" aria-pressed="${on}">${l}</button>`;
 return`<div class="yz-cfg" id="yz-cfg">
  <div class="seg" role="group" aria-label="Rejim">${[['time','Vaqt'],['words','So‘zlar']].map(([k,l])=>`<button type="button" data-mode="${k}" class="${o.mode==k?'on':''}">${l}</button>`).join('')}</div>
  <div class="seg" role="group" aria-label="Davomiylik">${(o.mode=='time'?TIMES:WCOUNTS).map(v=>`<button type="button" data-param="${v}" class="${(o.mode=='time'?o.time:o.words)==v?'on':''}">${v}${o.mode=='time'?' s':''}</button>`).join('')}</div>
  <select id="yz-lang" aria-label="Til" style="width:auto;flex:0 1 220px">${LANGS.map(([k,l])=>`<option value="${k}" ${o.lang==k?'selected':''}>${l}</option>`).join('')}</select>
 </div>
 <div class="chips" style="margin-bottom:14px">${tg('punct',o.punct,'Tinish belgilari')}${tg('caps',o.caps,'Katta harflar')}${tg('nums',o.nums,'Raqamlar')}${tg('apos',o.apos,'‘ = \' = ` tenglashtirish')}${tg('stop',o.stop,'Xatoda to‘xtash')}${tg('live',o.live,'Jonli statistika')}
  <span class="seg" role="group" aria-label="Shrift o‘lchami" style="padding:2px">${[['s','A−'],['m','A'],['l','A+']].map(([k,l])=>`<button type="button" data-fs="${k}" class="${o.fs==k?'on':''}" style="min-height:30px;padding:2px 10px" aria-label="Shrift ${k=='s'?'kichik':k=='m'?'o‘rta':'katta'}">${l}</button>`).join('')}</span></div>
 ${o.lang=='custom'?`<label class="f" style="margin-bottom:14px">O‘z matningiz (so‘zlar oralig‘idagi bo‘sh joylar bo‘yicha bo‘linadi)<textarea id="yz-custom" style="min-height:90px">${esc(o.custom)}</textarea><span class="hint">«So‘zlar» rejimida butun matn yoziladi, «Vaqt» rejimida matn kerak bo‘lsa takrorlanadi.</span></label>`:''}`}
function renderTest(){stopTick();const P=$('yz-p-test');P.innerHTML=cfgHTML()+`
 <div class="yz-live" id="yz-live" aria-live="off"></div>
 <div class="yz-area" id="yz-area" style="--yzfs:${FS[st.o.fs]}"><div class="yz-text" id="yz-text"><div class="yz-inner" id="yz-inner"></div><div class="yz-caret" id="yz-caret"></div></div>
  <textarea class="yz-in" id="yz-in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" rows="1" aria-label="Matnni shu yerga yozing"></textarea>
  <div class="yz-ov" id="yz-ov" hidden>Yozishni boshlash uchun shu yerni bosing yoki istalgan harfni bosing</div></div>
 <div class="row between yz-keys"><span><kbd>Tab</kbd> — yangi matn · <kbd>Esc</kbd> — qaytadan · <kbd>Backspace</kbd> — xato so‘zga qaytish</span><span class="row tight"><button type="button" class="ghost sm" id="yz-restart">Qaytadan</button><button type="button" class="sm" id="yz-new">Yangi matn</button></span></div>`;
 newTest(false)}
/* ---------- test ---------- */
function customWords(){return String(st.o.custom||'').split(/\s+/).filter(Boolean)}
function newTest(same){const o=st.o;let words;
 if(same&&T&&T.base)words=T.base.slice();
 else if(o.lang=='custom'){const cw=customWords();if(!cw.length){words=['Matn','kiriting']}else if(o.mode=='words')words=cw.slice();else{words=[];while(words.length<160)words=words.concat(cw)}}
 else words=genWords(o.mode=='words'?o.words:140,o,rng(Date.now()^Math.floor(Math.random()*1e9)));
 stopTick();T={base:words.slice(),words,typed:[],cur:'',started:0,ended:0,keys:0,errs:0,missed:{},badWords:{},sec:[],mode:o.lang=='custom'&&o.mode=='words'?'words':o.mode,param:o.lang=='custom'&&o.mode=='words'?words.length:(o.mode=='time'?o.time:o.words),lang:o.lang,fl:flagsOf(o),apos:o.apos};
 const inner=$('yz-inner');if(!inner)return;inner.style.transform='';inner.innerHTML=words.map((w,i)=>wordHTML(i)).join('');
 const inp=$('yz-in');inp.value='';lineH=0;updWord(0);caret();live();
 if(st.tab=='test'&&!el.hidden&&matchMedia('(pointer:fine)').matches){inp.focus({preventScroll:true})}focusState()}
function wordHTML(i){return`<span class="yz-w" data-i="${i}">${letters(i)}</span>`}
function letters(i){const w=[...T.words[i]],t=[...(i<T.typed.length?T.typed[i]:i==T.typed.length?T.cur:'')];let h='';
 for(let k=0;k<w.length;k++){const c=t[k];h+=`<i class="${c==null?'':eqc(c,w[k],T.apos)?'o':'x'}">${esc(w[k])}</i>`}
 for(let k=w.length;k<t.length;k++)h+=`<i class="e">${esc(t[k])}</i>`;return h}
function wEl(i){return $('yz-inner').children[i]}
function updWord(i){const e=wEl(i);if(!e)return;e.innerHTML=letters(i);e.classList.toggle('cur',i==T.typed.length&&!T.ended);e.classList.toggle('err',i<T.typed.length&&!wordOk(T.typed[i],T.words[i],T.apos))}
function caret(){const c=$('yz-caret'),inner=$('yz-inner');if(!c||!T)return;const i=T.typed.length;const w=wEl(i);if(!w){c.hidden=true;return}c.hidden=false;
 if(!lineH){lineH=w.offsetHeight||36}
 const n=[...T.cur].length,ls=w.children;let x,y=w.offsetTop;
 if(n<ls.length){x=w.offsetLeft+ls[n].offsetLeft}else{const last=ls[ls.length-1];x=w.offsetLeft+(last?last.offsetLeft+last.offsetWidth:0)}
 /* 3 qatorlik oynada joriy qator yuqoridan ikkinchi bo‘lib turadi */
 const shift=Math.max(0,y-lineH);inner.style.transform=shift?`translateY(${-shift}px)`:'';$('yz-text').style.height=lineH*3+'px';
 c.style.left=x+'px';c.style.top=(y-shift+lineH*.15)+'px';c.style.height=lineH*.7+'px'}
function focusState(){const a=$('yz-area'),inp=$('yz-in');if(!a)return;const f=document.activeElement==inp;a.classList.toggle('focus',f);$('yz-ov').hidden=f||!!(T&&T.ended)}
function elapsed(){return T&&T.started?((T.ended||performance.now())-T.started)/1000:0}
function live(){const L=$('yz-live');if(!L||!T)return;const e=elapsed();const left=T.mode=='time'?Math.max(0,Math.ceil(T.param-e)):null;
 const head=T.mode=='time'?`<b>${T.started?left:T.param}</b><span>soniya qoldi</span>`:`<b>${T.typed.length}/${T.words.length}</b><span>so‘z</span>`;
 if(!st.o.live||!T.started){L.innerHTML=head+(T.started?'':'<span>— yozishni boshlang, vaqt birinchi harfdan hisoblanadi</span>');return}
 const r=calc(T.words,T.typed,T.cur,T.keys,T.errs,Math.max(e,1),T.apos);
 L.innerHTML=head+`<span><b>${Math.round(r.wpm)}</b>WPM</span><span><b>${Math.round(r.cpm)}</b>CPM</span><span><b>${r.keys?Math.round(r.acc):100}%</b>aniqlik</span>`}
function stopTick(){if(tick){clearInterval(tick);tick=null}}
function start(){T.started=performance.now();stopTick();tick=setInterval(()=>{if(!T||T.ended){stopTick();return}if(T.mode=='time'&&elapsed()>=T.param){finish();return}live()},200);$('yz-area').classList.add('typing')}
function key(ch,ok,tch){if(!T.started)start();T.keys++;const s=Math.floor(elapsed());while(T.sec.length<=s)T.sec.push({k:0,e:0});T.sec[s].k++;
 if(!ok){T.errs++;T.sec[s].e++;const m=tch==null?'ortiqcha':tch==' '?'bo‘sh joy':tch;T.missed[m]=(T.missed[m]||0)+1}}
function commit(){const i=T.typed.length;T.typed.push(T.cur);if(!wordOk(T.cur,T.words[i],T.apos))T.badWords[T.words[i]]=(T.badWords[T.words[i]]||0)+1;T.cur='';updWord(i);
 if(T.mode=='time'&&T.words.length-T.typed.length<40){const o=st.o;let more;if(T.lang=='custom'){more=customWords()}else more=genWords(60,o,rng(Date.now()));if(!more.length)more=['matn'];const from=T.words.length;T.words=T.words.concat(more);$('yz-inner').insertAdjacentHTML('beforeend',more.map((_,k)=>wordHTML(from+k)).join(''))}
 if(T.typed.length>=T.words.length){finish();return}updWord(T.typed.length)}
function onInput(){if(!T||T.ended)return;const inp=$('yz-in');const v=inp.value.replace(/\r/g,'');const prev=T.cur;
 if(v.length>200){inp.value=prev;return}
 const A=[...prev],B=[...v];let p=0;while(p<A.length&&p<B.length&&A[p]===B[p])p++;
 let cur=A.slice(0,p).join('');const add=B.slice(p);const i0=T.typed.length;
 for(const ch of add){if(T.ended)break;const w=T.words[T.typed.length];
  if(ch==' '||ch=='\n'||ch=='\t'){if(!cur.length)continue;T.cur=cur;key(' ',[...cur].length>=[...w].length,' ');commit();cur='';continue}
  const pos=[...cur].length,tch=[...w][pos];const ok=tch!=null&&eqc(ch,tch,T.apos);key(ch,ok,tch);
  if(!ok&&st.o.stop)continue;cur+=ch;
  if(T.mode!='time'&&T.typed.length==T.words.length-1&&wordOk(cur,w,T.apos)){T.cur=cur;commit();cur='';break}}
 if(T.ended)return;T.cur=cur;if(inp.value!==cur)inp.value=cur;
 for(let i=i0;i<=T.typed.length;i++)updWord(i);caret();if(st.o.live&&T.keys<3)live()}
function onKeyDown(e){if(!T||T.ended)return;
 if(e.key=='Backspace'&&$('yz-in').value===''&&T.typed.length>0){const i=T.typed.length-1;if(!wordOk(T.typed[i],T.words[i],T.apos)){e.preventDefault();T.cur=e.ctrlKey||e.altKey?'':T.typed.pop();if(e.ctrlKey||e.altKey)T.typed.pop();$('yz-in').value=T.cur;updWord(i+1);updWord(i);caret()}}}
function reset(same){stopTick();if(!$('yz-inner')){renderTest();return}$('yz-area').classList.remove('typing');newTest(same)}
function finish(){if(!T||T.ended)return;T.ended=performance.now();stopTick();const dur=T.mode=='time'?Math.min(T.param,elapsed()):elapsed();
 const r=calc(T.words,T.typed,T.cur,T.keys,T.errs,dur,T.apos,T.sec.slice(0,Math.max(1,Math.ceil(dur))));
 const valid=T.keys>=5&&dur>=1;let pb=false,prevBest=0;
 const h={id:uid(),at:Date.now(),mode:T.mode,param:T.param,lang:T.lang,fl:T.fl,wpm:+r.wpm.toFixed(2),raw:+r.raw.toFixed(2),acc:+r.acc.toFixed(2),cpm:Math.round(r.cpm),errs:r.errs,cons:+r.cons.toFixed(1),dur:+dur.toFixed(2),chars:r.correct};
 if(valid){const same=st.hist.filter(x=>modeKey(x)==modeKey(h));prevBest=same.reduce((m,x)=>Math.max(m,x.wpm),0);pb=same.length>0&&h.wpm>prevBest;
  st.hist.unshift(h);st.hist=st.hist.slice(0,HMAX);save()}
 renderResult(r,h,{valid,pb,prevBest,first:valid&&!prevBest})}
function chartSVG(sec,dur,Wd){const n=Math.max(1,Math.ceil(dur));const s=sec.slice(0,n);while(s.length<n)s.push({k:0,e:0});
 let ck=0,ce=0;const raw=s.map(x=>x.k*12),net=s.map((x,i)=>{ck+=x.k;ce+=x.e;return Math.max(0,(ck-ce)*12/(i+1))});
 const W=Math.max(260,Math.round(Wd||600)),H=200,pl=34,pr=10,pt=12,pb=24,mx=Math.max(10,...raw,...net);const top=Math.ceil(mx/20)*20;
 const X=i=>pl+(n==1?(W-pl-pr)/2:i*(W-pl-pr)/(n-1)),Y=v=>H-pb-(H-pb-pt)*v/top;
 let g='';for(let k=0;k<=4;k++){const v=top*k/4,y=Y(v);g+=`<line x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${pl-6}" y="${y+4}" text-anchor="end">${Math.round(v)}</text>`}
 const step=Math.max(1,Math.ceil(n/Math.max(4,Math.floor(W/50))));for(let i=0;i<n;i+=step)g+=`<text x="${X(i)}" y="${H-6}" text-anchor="middle">${i+1}</text>`;
 const path=a=>a.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('');
 g+=`<path d="${path(raw)}" fill="none" stroke="var(--mut)" stroke-width="1.5" stroke-linejoin="round" opacity=".7"/><path d="${path(net)}" fill="none" stroke="var(--acc)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
 s.forEach((x,i)=>{if(x.e){const y=Y(Math.min(top,raw[i]))-8;g+=`<g stroke="var(--bad)" stroke-width="2"><line x1="${X(i)-4}" y1="${y-4}" x2="${X(i)+4}" y2="${y+4}"/><line x1="${X(i)-4}" y1="${y+4}" x2="${X(i)+4}" y2="${y-4}"/></g><title>${i+1}-soniya: ${x.e} xato</title>`}});
 return`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Har soniyadagi tezlik grafigi" style="display:block">${g}</svg>`}
function renderResult(r,h,f){const P=$('yz-p-test');const mis=Object.entries(T.missed).sort((a,b)=>b[1]-a[1]).slice(0,12);const bw=Object.entries(T.badWords).sort((a,b)=>b[1]-a[1]).slice(0,10);
 P.innerHTML=`<div class="yz-res stack" id="yz-res">
  <div class="row between"><div><div class="small muted">${esc(modeName(h))}</div><div class="row" style="align-items:baseline;gap:6px 16px"><span class="big">${Math.round(r.wpm)}</span><span class="muted">WPM</span>${f.pb?`<span class="yz-pb">Shaxsiy rekord!</span><span class="small muted">oldingi: ${num(f.prevBest,1)}</span>`:f.first?'<span class="tag acc">Bu rejimdagi birinchi natija</span>':''}</div></div>
   <div class="row"><button type="button" id="yz-next">Keyingi test <kbd style="margin-left:6px;background:transparent;color:inherit">Tab</kbd></button><button type="button" class="ghost" id="yz-again">Shu matnni qayta</button></div></div>
  ${f.valid?'':'<div class="err small">Test juda qisqa bo‘ldi — natija tarixga yozilmadi.</div>'}
  <div class="yz-rgrid">
   <div class="stat hi"><small>Aniqlik</small><b>${num(r.acc,1)}%</b></div><div class="stat"><small>Xom tezlik (raw)</small><b>${num(r.raw,1)}</b></div><div class="stat"><small>Belgi/daqiqa (CPM)</small><b>${Math.round(r.cpm)}</b></div>
   <div class="stat"><small>Xatolar</small><b class="${r.errs?'bad':''}">${r.errs}</b></div><div class="stat"><small>Barqarorlik</small><b>${r.cons?Math.round(r.cons)+'%':'—'}</b></div><div class="stat"><small>Vaqt</small><b>${num(h.dur,1)} s</b></div>
   <div class="stat"><small>To‘g‘ri so‘zlar</small><b>${r.cw} / ${T.typed.length}</b></div><div class="stat" title="to‘g‘ri / xato / ortiqcha / tushib qolgan"><small>Harflar: to‘g‘ri/xato/ort./tush.</small><b class="mono" style="font-size:18px">${r.correct}/${r.inc}/${r.extra}/${r.missed}</b></div>
  </div>
  <div class="box"><div class="row between"><h3 style="margin:0">Har soniyadagi tezlik</h3><div class="yz-leg"><span><i style="background:var(--acc)"></i>WPM (o‘rtacha)</span><span><i style="background:var(--mut)"></i>xom</span><span><i style="background:var(--bad)"></i>xato</span></div></div><div id="yz-ch"></div></div>
  <div class="grid g2"><div class="box"><h3 style="margin:0 0 8px">Ko‘p adashilgan harflar</h3>${mis.length?`<div class="yz-mis">${mis.map(([c,n])=>`<span>${c.length>1?`<span style="font-family:Geist,system-ui">${esc(c)}</span>`:esc(c)}<b>×${n}</b></span>`).join('')}</div>`:'<p class="ok" style="margin:0">Birorta ham xato yo‘q!</p>'}</div>
   <div class="box"><h3 style="margin:0 0 8px">Xato yozilgan so‘zlar</h3>${bw.length?`<div class="yz-mis">${bw.map(([w,n])=>`<span>${esc(w)}${n>1?`<b>×${n}</b>`:''}</span>`).join('')}</div>`:'<p class="muted" style="margin:0">Yo‘q.</p>'}</div></div>
  <p class="small muted" style="margin:0">WPM — faqat to‘g‘ri yozilgan so‘zlar (bo‘sh joylar bilan) belgilari ÷ 5 ÷ daqiqa. Xom tezlik — barcha bosilgan tugmalar. Aniqlik — to‘g‘ri bosishlar ulushi. Barqarorlik — soniyalar bo‘yicha tezlik qanchalik bir tekis.</p>
 </div>`;
 const ch=$('yz-ch');ch.innerHTML=chartSVG(T.sec,h.dur,ch.clientWidth);const b=$('yz-next');if(b)b.focus()}

/* ---------- tarix ---------- */
function fdt(ms){const d=new Date(ms);return d.getDate()+'.'+pad(d.getMonth()+1)+'.'+String(d.getFullYear()).slice(2)+' '+pad(d.getHours())+':'+pad(d.getMinutes())}
function progSVG(list,Wd){const a=list.slice().reverse();const n=a.length;if(n<2)return'<div class="empty">Grafik uchun kamida 2 ta test kerak.</div>';
 const W=Math.max(260,Math.round(Wd||600)),H=190,pl=34,pr=10,pt=12,pb=22;const mx=Math.max(10,...a.map(h=>h.wpm));const top=Math.ceil(mx/20)*20;const X=i=>pl+i*(W-pl-pr)/(n-1),Y=v=>H-pb-(H-pb-pt)*v/top;
 let g='';for(let k=0;k<=4;k++){const v=top*k/4;g+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${pl-6}" y="${Y(v)+4}" text-anchor="end">${Math.round(v)}</text>`}
 const avg=a.map((_,i)=>{const s=a.slice(Math.max(0,i-4),i+1);return s.reduce((x,h)=>x+h.wpm,0)/s.length});
 g+=`<path d="${a.map((h,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(h.wpm).toFixed(1)).join('')}" fill="none" stroke="var(--mut)" stroke-width="1.5" opacity=".6"/>`;
 g+=`<path d="${avg.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('')}" fill="none" stroke="var(--acc)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
 a.forEach((h,i)=>{g+=`<circle cx="${X(i)}" cy="${Y(h.wpm)}" r="3.5" fill="var(--card)" stroke="var(--acc)" stroke-width="2"><title>${esc(fdt(h.at))} · ${num(h.wpm,1)} WPM · ${num(h.acc,1)}%</title></circle>`});
 g+=`<text x="${pl}" y="${H-5}">eski</text><text x="${W-pr}" y="${H-5}" text-anchor="end">yangi</text>`;
 return`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="WPM o‘sish grafigi" style="display:block">${g}</svg>`}
function renderHist(){const P=$('yz-p-hist');const H=st.hist;
 if(!H.length){P.innerHTML='<div class="empty">Hali test topshirilmagan. «Test» bo‘limida boshlang.</div>';return}
 const best=H.reduce((m,h)=>h.wpm>m.wpm?h:m,H[0]);const l10=H.slice(0,10);const avg=a=>a.reduce((x,h)=>x+h.wpm,0)/a.length;const time=H.reduce((x,h)=>x+(h.dur||0),0);
 const by={};H.forEach(h=>{const k=modeKey(h);if(!by[k]||h.wpm>by[k].wpm)by[k]=h});const cnt={};H.forEach(h=>{const k=modeKey(h);cnt[k]=(cnt[k]||0)+1});
 P.innerHTML=`<div class="stack">
  <div class="grid"><div class="stat hi"><small>Eng yaxshi</small><b>${num(best.wpm,1)} WPM</b></div><div class="stat"><small>Oxirgi 10 ta o‘rtacha</small><b>${num(avg(l10),1)}</b></div><div class="stat"><small>Umumiy o‘rtacha</small><b>${num(avg(H),1)}</b></div>
   <div class="stat"><small>O‘rtacha aniqlik</small><b>${num(H.reduce((x,h)=>x+h.acc,0)/H.length,1)}%</b></div><div class="stat"><small>Testlar</small><b>${H.length}</b></div><div class="stat"><small>Jami vaqt</small><b>${Math.floor(time/60)} daq ${Math.round(time%60)} s</b></div></div>
  <div class="box"><div class="row between"><h3 style="margin:0">O‘sish</h3><div class="yz-leg"><span><i style="background:var(--acc)"></i>5 ta test bo‘yicha o‘rtacha</span><span><i style="background:var(--mut)"></i>har bir test</span></div></div><div id="yz-pg"></div></div>
  <div class="box"><h3 style="margin:0 0 8px">Har bir rejimdagi rekord</h3><div class="scroll"><table><tr><th>Rejim</th><th class="n">WPM</th><th class="n">Aniqlik</th><th class="n">Testlar</th><th>Sana</th></tr>${Object.entries(by).sort((a,b)=>b[1].wpm-a[1].wpm).map(([k,h])=>`<tr><td class="small">${esc(modeName(h))}</td><td class="n"><b>${num(h.wpm,1)}</b></td><td class="n">${num(h.acc,1)}%</td><td class="n">${cnt[k]}</td><td class="small muted">${esc(fdt(h.at))}</td></tr>`).join('')}</table></div></div>
  <div class="box"><div class="row between"><h3 style="margin:0">Oxirgi ${H.length} ta test</h3><button type="button" class="danger sm" id="yz-hclr">Tarixni tozalash</button></div>
   <div class="scroll"><table><tr><th>Sana</th><th>Rejim</th><th class="n">WPM</th><th class="n">Raw</th><th class="n">Aniqlik</th><th class="n">Xato</th><th></th></tr>${H.map(h=>`<tr class="${h.id==best.id?'sel':''}"><td class="small muted">${esc(fdt(h.at))}</td><td class="small">${esc(modeName(h))}</td><td class="n"><b>${num(h.wpm,1)}</b></td><td class="n">${num(h.raw,1)}</td><td class="n">${num(h.acc,1)}%</td><td class="n">${h.errs}</td><td><button type="button" class="x" data-hdel="${h.id}" aria-label="O‘chirish">×</button></td></tr>`).join('')}</table></div></div>
 </div>`;const pg=$('yz-pg');pg.innerHTML=progSVG(H,pg.clientWidth)}

/* ---------- hodisalar ---------- */
function bind(){
 el.addEventListener('click',async e=>{const b=e.target.closest('button');
  if(!b){if(e.target.closest('#yz-area')){const i=$('yz-in');if(i)i.focus()}return}if(!el.contains(b))return;const d=b.dataset,o=st.o;
  if(d.tab){setTab(d.tab);return}
  if(d.mode){o.mode=d.mode;save();renderTest();return}
  if(d.param){if(o.mode=='time')o.time=+d.param;else o.words=+d.param;save();renderTest();return}
  if(d.tg){o[d.tg]=!o[d.tg];save();if(d.tg=='live'){b.classList.toggle('on',o.live);b.setAttribute('aria-pressed',o.live);live();$('yz-in').focus();return}renderTest();return}
  if(d.fs){o.fs=d.fs;save();$$('[data-fs]',el).forEach(x=>x.classList.toggle('on',x.dataset.fs==o.fs));const a=$('yz-area');if(a){a.style.setProperty('--yzfs',FS[o.fs]);lineH=0;caret()}$('yz-in').focus();return}
  if(d.hdel){const i=st.hist.findIndex(h=>h.id==d.hdel);if(i<0)return;const[h]=st.hist.splice(i,1);save();renderHist();toast('Natija o‘chirildi',{undo:()=>{st.hist.splice(Math.min(i,st.hist.length),0,h);save();renderHist()}});return}
  switch(b.id){case 'yz-restart':reset(true);return;case 'yz-new':reset(false);return;case 'yz-next':renderTest();return;
   case 'yz-again':{const base=T&&T.base;renderTest();if(base){T.base=base;reset(true)}return}
   case 'yz-hclr':{if(!await confirmBox(`Barcha ${st.hist.length} ta natija o‘chirilsinmi?`,'Tozalash',true))return;const old=st.hist;st.hist=[];save();renderHist();toast('Tarix tozalandi',{undo:()=>{st.hist=old;save();renderHist()}});return}}});
 el.addEventListener('input',e=>{if(e.target.id=='yz-in'){onInput();return}if(e.target.id=='yz-custom'){st.o.custom=e.target.value;saveCustom()}});
 el.addEventListener('change',e=>{if(e.target.id=='yz-lang'){st.o.lang=e.target.value;save();renderTest()}if(e.target.id=='yz-custom'){st.o.custom=e.target.value;save();reset(false)}});
 el.addEventListener('keydown',e=>{if(e.target.id=='yz-in')onKeyDown(e)});
 el.addEventListener('focusin',e=>{if(e.target.id=='yz-in')focusState()});el.addEventListener('focusout',e=>{if(e.target.id=='yz-in')setTimeout(focusState,0)});
 $('yz-tabs').addEventListener('keydown',e=>{if(e.key=='ArrowRight'||e.key=='ArrowLeft'){const t=st.tab=='test'?'hist':'test';setTab(t);$$('#yz-tabs button',el)[t=='test'?0:1].focus()}});
}
const saveCustom=debounce(()=>save(),400);
function onDocKey(e){if(!el||el.hidden||document.querySelector('.modal')||st.tab!='test')return;const a=document.activeElement,inp=$('yz-in');
 const res=$('yz-res');const inApp=!a||a==document.body||a==inp||el.contains(a);if(!inApp)return;
 const formCtl=a&&a!=inp&&/INPUT|TEXTAREA|SELECT/.test(a.tagName);
 if(e.key=='Tab'&&!e.shiftKey&&!e.ctrlKey&&!e.altKey&&(a==inp||(res&&(a==document.body||res.contains(a))))){e.preventDefault();if(res)renderTest();else reset(false);return}
 if(e.key=='Escape'&&!formCtl){e.preventDefault();if(res)renderTest();else reset(true);return}
 if(e.key=='Enter'&&res&&a==document.body){e.preventDefault();renderTest();return}
 if(!res&&inp&&a!=inp&&!formCtl&&a.tagName!='BUTTON'&&e.key.length==1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){inp.focus()}}

FI.app('yozish',{
 init(e){el=e;buildHTML();bind();renderTest();setTab(st.tab)},
 onShow(){if(!keyOn){document.addEventListener('keydown',onDocKey);keyOn=true}if(st.tab=='test'&&T&&!T.ended){lineH=0;caret();const i=$('yz-in');if(i&&matchMedia('(pointer:fine)').matches)setTimeout(()=>i.focus({preventScroll:true}),0)}if(st.tab=='hist')renderHist()},
 onHide(){if(keyOn){document.removeEventListener('keydown',onDocKey);keyOn=false}if(T&&T.started&&!T.ended)reset(false);stopTick()},
 summary(){const s=S.get(KEY,null);const H=s&&Array.isArray(s.hist)?s.hist:sampleHist();if(!H.length)return{value:'—',label:'Hali test topshirilmagan'};
  const b=H.reduce((m,h)=>Math.max(m,h.wpm||0),0);return{value:Math.round(b)+' WPM',label:'Eng yaxshi natija · '+H.length+' ta test'}}
});
})();
