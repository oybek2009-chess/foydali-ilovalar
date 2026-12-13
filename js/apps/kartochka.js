/* ====== So‘z kartochkalari — oraliqli takrorlash (SM-2), test, yozish ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,dayDiff,num,pnum,uid,cap,PAL,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const KEY='kartochka';
const LEARNED=21; /* interval ≥ 21 kun — «o‘rganilgan» hisoblanadi */

/* ---------- SM-2 algoritmi ----------
 SuperMemo-2 (P. Wozniak, 1987). Har bir kartochkada: r — ketma-ket muvaffaqiyatli takrorlashlar,
 i — interval (kun), e — osonlik koeffitsienti (EF, boshida 2.5), due — keyingi takrorlash sanasi.
 Baho q (0…5): Bilmadim = 1, Qiyin = 3, Yaxshi = 4, Oson = 5 (ikki tugmali rejimda Bildim = 4).
 q < 3: r = 0, i = 1 (ertaga qayta), EF o‘zgarmaydi, «unutish» (l) soni oshadi; seans ichida karta yana ko‘rsatiladi.
 q ≥ 3: r = 1 → i = 1; r = 2 → i = 6; keyin i = round(i × EF).
        EF' = EF + (0.1 − (5 − q) × (0.08 + (5 − q) × 0.02)), eng kami 1.3.
 Test va Yozish rejimlari jadvalni o‘zgartirmaydi — faqat mashq faolligi (seriya, grafik) sifatida yoziladi. */
function sm2(c,q,td){const n=Object.assign({},c);
 if(q<3){n.r=0;n.i=1;n.l=(n.l||0)+1}
 else{n.r=(n.r||0)+1;n.i=n.r==1?1:n.r==2?6:Math.max(1,Math.round((n.i||1)*(n.e||2.5)));n.e=Math.max(1.3,(n.e||2.5)+.1-(5-q)*(.08+(5-q)*.02))}
 n.e=+(n.e||2.5).toFixed(3);n.due=ds(addD(pd(td),n.i));n.ls=td;return n}
const isNew=c=>!c.ls;
const isDue=(c,td)=>!isNew(c)&&c.due<=td;
const status=c=>isNew(c)?'new':c.i>=LEARNED?'learned':'learning';

/* ---------- javobni solishtirish ---------- */
const APOS=/[‘’ʻʼ`´'′]/g;
function norm(s){return String(s==null?'':s).normalize('NFC').toLowerCase().replace(APOS,"'").replace(/\s+/g,' ').trim().replace(/[.!?;:,]+$/,'').trim()}
function variants(ans){const base=String(ans||'');const set=new Set();const add=s=>{const n=norm(s);if(n)set.add(n)};
 add(base);add(base.replace(/\([^)]*\)/g,' '));base.split(/\s*[,;/]\s*/).forEach(p=>{add(p);add(p.replace(/\([^)]*\)/g,' '))});return set}
function checkAns(typed,ans){const t=norm(typed);if(!t)return false;const v=variants(ans);if(v.has(t))return true;return v.has(t.replace(/\([^)]*\)/g,' ').replace(/\s+/g,' ').trim())}
/* belgilar darajasidagi farq (LCS): [{t:'eq'|'del'|'ins', s}] — del: ortiqcha yozilgan, ins: tushib qolgan */
function diff(a,b){const A=[...a],B=[...b],la=A.map(x=>x.toLowerCase().replace(APOS,"'")),lb=B.map(x=>x.toLowerCase().replace(APOS,"'"));const n=A.length,m=B.length;
 const L=Array.from({length:n+1},()=>new Uint16Array(m+1));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=la[i]==lb[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
 const out=[];const push=(t,s)=>{const p=out[out.length-1];if(p&&p.t==t)p.s+=s;else out.push({t,s})};let i=0,j=0;
 while(i<n&&j<m){if(la[i]==lb[j]){push('eq',B[j]);i++;j++}else if(L[i+1][j]>=L[i][j+1]){push('del',A[i]);i++}else{push('ins',B[j]);j++}}
 while(i<n)push('del',A[i++]);while(j<m)push('ins',B[j++]);return out}
/* bir nechta qatorni import qilish */
const SEPS=[[' - ','Tire « - »'],['\t','Tab (jadvaldan)'],[';','Nuqtali vergul « ; »'],[',','Vergul « , »'],['=','Teng « = »']];
function parseBulk(text,sep){const ok=[],bad=[];String(text||'').split(/\r?\n/).forEach((line,i)=>{const l=line.trim();if(!l)return;let parts;
  if(sep==' - '){parts=l.split(/\s+[-–—]\s+/)}else parts=l.split(sep);parts=parts.map(x=>x.trim());
  if(parts.length<2||!parts[0]||!parts[1]){bad.push(i+1);return}ok.push({f:parts[0],b:parts[1],ex:parts.slice(2).join(sep==' - '?' - ':sep).trim()})});return{ok,bad}}
function streakOf(log,td){let d=pd(td),n=0;if(!(log[td]&&log[td].r>0))d=addD(d,-1);while(log[ds(d)]&&log[ds(d)].r>0){n++;d=addD(d,-1)}return n}
FI._ktTest={sm2,norm,checkAns,diff,parseBulk,streakOf,variants};

/* ---------- namuna ---------- */
const EN=[['water','suv','I drink water every morning.'],['bread','non','Fresh bread smells good.'],['book','kitob','This book is interesting.'],['house','uy',''],['friend','do‘st','She is my best friend.'],
 ['family','oila',''],['mother','ona',''],['father','ota',''],['school','maktab','My school is near my house.'],['teacher','o‘qituvchi',''],['student','talaba',''],['city','shahar','Tashkent is a big city.'],
 ['street','ko‘cha',''],['work','ish',''],['time','vaqt','What time is it?'],['day','kun',''],['night','tun',''],['morning','ertalab',''],['evening','kechqurun',''],['apple','olma',''],
 ['tree','daraxt',''],['flower','gul',''],['sun','quyosh',''],['moon','oy',''],['to read','o‘qimoq','I like to read books.'],['to write','yozmoq',''],['to go','bormoq',''],['beautiful','chiroyli',''],['big','katta',''],['small','kichik','']];
const RU=[['привет','salom',''],['спасибо','rahmat',''],['да','ha',''],['нет','yo‘q',''],['хорошо','yaxshi',''],['вода','suv',''],['хлеб','non',''],['дом','uy',''],['друг','do‘st',''],['книга','kitob',''],['пожалуйста','iltimos',''],['до свидания','xayr','']];
function sample(){const td=today(),T=pd(td),D=n=>ds(addD(T,n));const d1={id:uid(),name:'Inglizcha — 30 ta asosiy so‘z',color:PAL[1],lang:'en-US',created:D(-4)},d2={id:uid(),name:'Ruscha — kundalik so‘zlar',color:PAL[5],lang:'ru-RU',created:D(-4)};
 const mk=(d,[f,b,ex])=>({id:uid(),d:d.id,f,b,ex,c:d.created,r:0,i:0,e:2.5,l:0,due:d.created,ls:''});
 const cards=EN.map(x=>mk(d1,x)).concat(RU.map(x=>mk(d2,x)));
 cards.slice(0,8).forEach(c=>Object.assign(c,{r:2,i:6,e:2.5,ls:D(-2),due:D(4)}));
 cards.slice(8,12).forEach((c,k)=>Object.assign(c,{r:1,i:1,e:k<2?2.36:2.5,ls:D(-1),due:td,l:k<2?1:0}));
 return{decks:[d1,d2],cards,log:{[D(-4)]:{r:10,ok:8,n:8},[D(-2)]:{r:12,ok:10,n:4},[D(-1)]:{r:9,ok:7,n:0}}}}

/* ---------- holat ---------- */
const ODEF={dir:'fb',shuf:true,btn:4,newDay:20,deck:'',mode:'rev',testN:10};
function load(){let s=S.get(KEY,null);if(!s||typeof s!='object'||!Array.isArray(s.decks))s=sample();
 s.decks=s.decks.filter(d=>d&&d.id);s.cards=(s.cards||[]).filter(c=>c&&c.id&&s.decks.some(d=>d.id==c.d));s.log=s.log&&typeof s.log=='object'?s.log:{};
 s.o=Object.assign({},ODEF,s.o||{});if(s.o.deck&&!s.decks.some(d=>d.id==s.o.deck))s.o.deck='';s.tab=['study','cards','stats'].includes(s.tab)?s.tab:'study';s.sel=s.sel||'';return s}
let st=load();
const save=()=>S.set(KEY,{decks:st.decks,cards:st.cards,log:st.log,o:st.o,tab:st.tab,sel:st.sel});
let el,ses=null,keyOn=false;
const deckOf=id=>st.decks.find(d=>d.id==id);
const cardsIn=id=>id?st.cards.filter(c=>c.d==id):st.cards;
const logDay=td=>st.log[td]||(st.log[td]={r:0,ok:0,n:0});
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function queueFor(deck){const td=today();const cs=cardsIn(deck);const due=cs.filter(c=>isDue(c,td)).sort((a,b)=>a.due<b.due?-1:a.due>b.due?1:0);
 const left=Math.max(0,st.o.newDay-((st.log[td]||{}).n||0));const nw=cs.filter(isNew).sort((a,b)=>a.c<b.c?-1:1).slice(0,left);
 return{due,nw,all:st.o.shuf?shuffle(due.concat(nw)):due.concat(nw)}}
function fmtDue(c,td){if(isNew(c))return'yangi';const n=dayDiff(pd(td),pd(c.due));return n<=0?'bugun':n==1?'ertaga':n+' kundan keyin'}

/* ---------- CSS / HTML ---------- */
const CSS=`<style>
#kartochka .kt-tabs{margin-bottom:18px}
#kartochka .kt-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;align-items:end}
#kartochka .kt-ses{max-width:720px;margin:0 auto}
#kartochka .kt-card{perspective:1400px;cursor:pointer;border-radius:18px;outline-offset:4px}
#kartochka .kt-in{position:relative;min-height:260px;transition:transform .5s cubic-bezier(.3,.7,.3,1);transform-style:preserve-3d}
#kartochka .kt-card.fl .kt-in{transform:rotateY(180deg)}
#kartochka .kt-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;padding:24px 20px;border-radius:18px;background:var(--soft);border:1px solid var(--line);text-align:center;overflow:auto}
#kartochka .kt-back{transform:rotateY(180deg);background:var(--card);border-color:var(--acc)}
#kartochka .kt-word{font-size:clamp(26px,5vw,40px);font-weight:700;line-height:1.15;letter-spacing:-.01em;overflow-wrap:anywhere}
#kartochka .kt-sm{font-size:clamp(18px,3vw,22px);color:var(--mut);overflow-wrap:anywhere}
#kartochka .kt-ex{font-size:15px;color:var(--mut);font-style:italic;max-width:46ch}
#kartochka .kt-corner{position:absolute;top:12px;left:14px;font-size:13px;color:var(--mut)}
#kartochka .kt-grades{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin-top:14px}
#kartochka .kt-grades button{display:flex;flex-direction:column;align-items:center;line-height:1.2;min-height:56px}
#kartochka .kt-grades button small{font-weight:500;opacity:.8;font-size:12px}
#kartochka .kt-g1{background:var(--bad)}#kartochka .kt-g2{background:var(--warn)}#kartochka .kt-g3{background:var(--ok)}#kartochka .kt-g4{background:var(--info)}
#kartochka .kt-grades button:hover{filter:brightness(1.08)}
#kartochka .kt-grades button{color:light-dark(#fff,#111214)}
#kartochka .kt-optbtns{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;margin-top:14px}
#kartochka .kt-optbtns button{background:var(--soft);color:var(--ink);text-align:left;white-space:normal;font-weight:500;border:2px solid transparent;display:flex;gap:12px;align-items:center}
#kartochka .kt-optbtns button kbd{flex:none}
#kartochka .kt-optbtns button:hover{background:var(--soft2)}
#kartochka .kt-optbtns button.right{border-color:var(--ok);background:light-dark(#e7f6ed,#173524)}
#kartochka .kt-optbtns button.wrong{border-color:var(--bad);background:light-dark(#fdecec,#3a1c1c)}
#kartochka .kt-prompt{background:var(--soft);border-radius:18px;padding:28px 20px;text-align:center;border:1px solid var(--line)}
#kartochka .kt-diff{font:500 18px/1.6 'Geist Mono',ui-monospace,monospace;overflow-wrap:anywhere}
#kartochka .kt-diff del{color:var(--bad);text-decoration:line-through;background:light-dark(#fdecec,#3a1c1c)}
#kartochka .kt-diff ins{color:var(--ok);text-decoration:underline;background:light-dark(#e7f6ed,#173524)}
#kartochka .kt-decks{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
#kartochka .kt-decks button{width:100%;background:transparent;color:var(--ink);font-weight:500;display:flex;gap:10px;align-items:center;justify-content:space-between;text-align:left;white-space:normal}
#kartochka .kt-decks button:hover{background:var(--soft)}
#kartochka .kt-decks button.on{background:var(--soft2)}
#kartochka .kt-decks button span.n{color:var(--mut);font-size:13px;font-weight:500;flex:none}
#kartochka .kt-decks .nm{display:flex;gap:10px;align-items:center;min-width:0}
#kartochka .kt-cl{list-style:none;margin:0;padding:0}
#kartochka .kt-cl li{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}
#kartochka .kt-cl .f{font-weight:600;overflow-wrap:anywhere}
#kartochka .kt-cl .b{overflow-wrap:anywhere}
#kartochka .kt-cl .ex{display:block;font-size:13px;color:var(--mut);font-style:italic}
#kartochka .kt-cl .a{display:flex;gap:2px;align-items:center}
#kartochka .kt-add{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr) auto;gap:8px;align-items:end}
#kartochka .kt-tag{font-size:12px;border-radius:20px;padding:1px 8px;background:var(--soft);color:var(--mut);white-space:nowrap}
#kartochka .kt-tag.new{background:var(--accs);color:var(--acc2)}#kartochka .kt-tag.learned{color:var(--ok)}
#kartochka .kt-stk{display:flex;height:12px;border-radius:6px;overflow:hidden;background:var(--soft2)}
#kartochka .kt-stk i{display:block;height:100%}
#kartochka .kt-leg{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px;color:var(--mut)}
#kartochka .kt-leg span{display:inline-flex;gap:6px;align-items:center}
#kartochka svg text{fill:var(--mut);font-size:12px;font-family:inherit}
@media(max-width:700px){#kartochka .kt-add{grid-template-columns:minmax(0,1fr)}#kartochka .kt-cl li{grid-template-columns:minmax(0,1fr) auto}#kartochka .kt-cl .b{grid-column:1;grid-row:2}#kartochka .kt-cl .a{grid-row:1/3;grid-column:2}}
@media(prefers-reduced-motion:reduce){#kartochka .kt-in{transition:none}#kartochka .kt-card.fl .kt-in{transform:none}#kartochka .kt-back{transform:none;visibility:hidden}#kartochka .kt-card.fl .kt-back{visibility:visible}#kartochka .kt-card.fl .kt-front{visibility:hidden}}
</style>`;
const deckOpts=(sel,all)=>(all?`<option value="">Barcha to‘plamlar</option>`:'')+st.decks.map(d=>`<option value="${d.id}" ${d.id==sel?'selected':''}>${esc(d.name)}</option>`).join('');
function buildHTML(){el.innerHTML=CSS+`<div class="head"><div><h2>So‘z kartochkalari</h2><p class="sub">So‘z yodlash: oraliqli takrorlash (SM-2), test va yozib mashq qilish. Har bir so‘z unutish arafasida qayta ko‘rsatiladi.</p></div></div>
 <div class="seg kt-tabs" role="tablist" id="kt-tabs"><button type="button" role="tab" data-tab="study">Mashq</button><button type="button" role="tab" data-tab="cards">Kartochkalar</button><button type="button" role="tab" data-tab="stats">Statistika</button></div>
 <div id="kt-p-study"></div><div id="kt-p-cards" hidden></div><div id="kt-p-stats" hidden></div>`}
function setTab(t){if(ses&&t!='study'){endSession(true)}st.tab=t;save();$$('#kt-tabs button',el).forEach(b=>{const on=b.dataset.tab==t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
 ['study','cards','stats'].forEach(k=>$('kt-p-'+k).hidden=k!=t);if(t=='study')renderSetup();if(t=='cards')renderCards();if(t=='stats')renderStats()}

/* ---------- mashq: sozlash ---------- */
const MODES=[['rev','Takrorlash'],['test','Test'],['write','Yozish']];
function renderSetup(){if(ses)return;const o=st.o,td=today();const q=queueFor(o.deck);const cs=cardsIn(o.deck);const lg=st.log[td]||{r:0};
 const lim=Math.max(0,o.newDay-(lg.n||0));
 $('kt-p-study').innerHTML=`<div class="stack">
  <div class="grid">
   <div class="stat hi"><small>Bugun takrorlash</small><b>${q.due.length}</b></div><div class="stat"><small>Yangi (bugungi limit)</small><b>${q.nw.length}</b></div>
   <div class="stat"><small>Bugun javob berildi</small><b>${lg.r||0}</b></div><div class="stat"><small>Seriya</small><b>${streakOf(st.log,td)} kun</b></div></div>
  <div class="kt-opts">
   <label class="f">To‘plam<select id="kt-deck">${deckOpts(o.deck,true)}</select></label>
   <div><div class="small muted" style="margin-bottom:4px">Rejim</div><div class="seg" id="kt-mode">${MODES.map(([k,l])=>`<button type="button" data-mode="${k}" class="${o.mode==k?'on':''}">${l}</button>`).join('')}</div></div>
  </div>
  <div class="kt-opts">
   <label class="f">Yo‘nalish<select id="kt-dir"><option value="fb" ${o.dir=='fb'?'selected':''}>Old → orqa (so‘z → tarjima)</option><option value="bf" ${o.dir=='bf'?'selected':''}>Orqa → old (teskari)</option><option value="mix" ${o.dir=='mix'?'selected':''}>Aralash</option></select></label>
   ${o.mode=='rev'?`<label class="f">Baholash<select id="kt-btn"><option value="4" ${o.btn==4?'selected':''}>4 tugma: Bilmadim / Qiyin / Yaxshi / Oson</option><option value="2" ${o.btn==2?'selected':''}>2 tugma: Bilmadim / Bildim</option></select></label>
   <label class="f">Kuniga yangi kartochka<input type="number" id="kt-newday" min="0" max="500" value="${o.newDay}" inputmode="numeric"></label>`:
   `<label class="f">Savollar soni<select id="kt-testn">${[5,10,20,30,50,0].map(n=>`<option value="${n}" ${o.testN==n?'selected':''}>${n?n+' ta':'Hammasi ('+cs.length+')'}</option>`).join('')}</select></label>`}
   <label class="ck"><input type="checkbox" id="kt-shuf" ${o.shuf?'checked':''}> Aralashtirish</label>
  </div>
  <div class="row"><button type="button" id="kt-start" ${!cs.length?'disabled':''}>${o.mode=='rev'?'Takrorlashni boshlash':o.mode=='test'?'Testni boshlash':'Yozishni boshlash'}</button>
   ${o.mode=='rev'&&q.all.length==0&&cs.length?'<button type="button" class="ghost" id="kt-extra">Baribir mashq qilish (muddatidan oldin)</button>':''}
   <span class="small muted">${!cs.length?'Bu to‘plamda kartochka yo‘q — «Kartochkalar» bo‘limida qo‘shing.':o.mode=='rev'?(q.all.length?`${q.all.length} ta kartochka navbatda`+(lim==0&&cs.some(isNew)?' · bugungi yangi limit tugadi':''):'Bugunga hammasi takrorlangan. Ajoyib!'):o.mode=='test'?'4 ta variantdan to‘g‘risini tanlang. Jadvalga ta’sir qilmaydi.':'Tarjimani yozing: katta-kichik harf va ortiqcha bo‘sh joylar hisobga olinmaydi.'}</span></div>
  <p class="small muted" style="margin:0">Klaviatura: <kbd>Bo‘sh joy</kbd> — aylantirish, <kbd>1</kbd>–<kbd>4</kbd> — baho yoki variant, <kbd>Enter</kbd> — keyingisi, <kbd>Esc</kbd> — tugatish.</p>
 </div>`}

/* ---------- mashq: seans ---------- */
function startSession(extra){const o=st.o;let ids;
 if(o.mode=='rev'){const q=queueFor(o.deck);ids=q.all.map(c=>c.id);if(extra||!ids.length){let cs=cardsIn(o.deck).slice().sort((a,b)=>(a.due||'')<(b.due||'')?-1:1);ids=(o.shuf?shuffle(cs):cs).slice(0,20).map(c=>c.id)}}
 else{let cs=cardsIn(o.deck).slice();if(o.shuf||o.mode=='test')shuffle(cs);if(o.testN)cs=cs.slice(0,o.testN);ids=cs.map(c=>c.id)}
 if(!ids.length){toast('Mashq uchun kartochka yo‘q');return}
 ses={mode:o.mode,q:ids,idx:0,fl:false,ok:0,bad:0,ans:0,t0:Date.now(),dirs:ids.map(()=>o.dir=='mix'?(Math.random()<.5?'fb':'bf'):o.dir),extra:!!extra,wrongIds:new Set(),answered:null};
 drawSession()}
function curCard(){return ses&&st.cards.find(c=>c.id==ses.q[ses.idx])}
function sides(c,dir){return dir=='bf'?{p:c.b,a:c.f,pl:'Tarjima',al:'So‘z'}:{p:c.f,a:c.b,pl:'So‘z',al:'Tarjima'}}
const canSpeak=()=>'speechSynthesis' in window&&typeof SpeechSynthesisUtterance!='undefined';
function speakBtn(c,text,isFront){const d=deckOf(c.d);if(!canSpeak()||!d||!d.lang||!isFront)return'';return`<button type="button" class="ghost sm" data-say="${esc(text)}" data-lang="${esc(d.lang)}">Tinglash</button>`}
function sesHead(){const total=ses.q.length,pos=Math.min(ses.idx+1,total);return`<div class="row between" style="margin-bottom:10px"><span class="small muted">${MODES.find(m=>m[0]==ses.mode)[1]} · ${pos} / ${total}${ses.mode!='rev'?` · <span class="ok">${ses.ok} to‘g‘ri</span> · <span class="bad">${ses.bad} xato</span>`:''}</span><button type="button" class="ghost sm" id="kt-end">Tugatish</button></div><div class="track" style="margin-bottom:16px"><i style="width:${ses.idx/total*100}%"></i></div>`}
function drawSession(){if(!ses)return;const c=curCard();if(ses.idx>=ses.q.length||!c){if(ses.idx<ses.q.length&&!c){ses.q.splice(ses.idx,1);ses.dirs.splice(ses.idx,1);return drawSession()}return finish()}
 const dir=ses.dirs[ses.idx],s=sides(c,dir),d=deckOf(c.d);const P=$('kt-p-study');
 if(ses.mode=='rev'){const fr=dir=='fb';
  P.innerHTML=`<div class="kt-ses">${sesHead()}
   <div class="kt-card${ses.fl?' fl':''}" id="kt-card" tabindex="0" role="button" aria-label="Kartochkani aylantirish" aria-pressed="${ses.fl}">
    <div class="kt-in"><div class="kt-face kt-front"><span class="kt-corner">${esc(d?d.name:'')} · ${esc(s.pl)}</span><div class="kt-word">${esc(s.p)}</div>${speakBtn(c,c.f,fr)}<span class="small muted">Javobni eslang va aylantiring</span></div>
    <div class="kt-face kt-back"><span class="kt-corner">${esc(s.al)}</span><div class="kt-sm">${esc(s.p)}</div><div class="kt-word">${esc(s.a)}</div>${speakBtn(c,c.f,!fr)}${c.ex?`<div class="kt-ex">${esc(c.ex)}</div>`:''}</div></div>
   </div>
   <div id="kt-ctl">${ctlHTML(c)}</div>
   <p class="small muted" style="text-align:center">${isNew(c)?'Yangi kartochka':'Oxirgi takrorlash: '+esc(c.ls)+' · interval '+c.i+' kun'}${c.l?' · '+c.l+' marta unutilgan':''}</p></div>`;
  return}
 if(ses.mode=='test'){if(!ses.opts||ses.opts.idx!==ses.idx){ses.opts={idx:ses.idx,list:makeOptions(c,dir)};ses.answered=null}
  const a=ses.answered;
  P.innerHTML=`<div class="kt-ses">${sesHead()}<div class="kt-prompt"><div class="small muted">${esc(d?d.name:'')} · ${esc(s.pl)}</div><div class="kt-word" style="margin-top:6px">${esc(s.p)}</div>${speakBtn(c,c.f,dir=='fb')}</div>
   <div class="kt-optbtns" id="kt-opts">${ses.opts.list.map((t,i)=>{let cl='';if(a!=null){if(t===s.a)cl='right';else if(i===a)cl='wrong'}return`<button type="button" data-opt="${i}" class="${cl}" ${a!=null?'aria-disabled="true"':''}><kbd>${i+1}</kbd><span>${esc(t)}</span></button>`}).join('')}</div>
   <div class="row" style="margin-top:14px;justify-content:space-between">${a!=null?`<span class="${ses.opts.list[a]===s.a?'ok':'bad'}"><b>${ses.opts.list[a]===s.a?'To‘g‘ri!':'Xato.'}</b>${c.ex?' <span class="muted small">'+esc(c.ex)+'</span>':''}</span><button type="button" id="kt-next">Keyingisi <kbd style="margin-left:6px">Enter</kbd></button>`:'<span class="small muted">Variantni tanlang</span>'}</div></div>`;
  if(a!=null){const b=$('kt-next');if(b)b.focus()}return}
 /* write */
 const a=ses.answered;
 P.innerHTML=`<div class="kt-ses">${sesHead()}<div class="kt-prompt"><div class="small muted">${esc(d?d.name:'')} · ${esc(s.al)}ni yozing</div><div class="kt-word" style="margin-top:6px">${esc(s.p)}</div>${speakBtn(c,c.f,dir=='fb')}</div>
  <div class="stack" style="margin-top:14px">
   <div class="row"><input id="kt-win" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Javobingiz…" aria-label="Javob" ${a?'readonly':''} value="${a?esc(a.typed):''}"><button type="button" id="kt-wchk" ${a?'hidden':''}>Tekshirish</button><button type="button" class="ghost" id="kt-wskip" ${a?'hidden':''}>Bilmayman</button></div>
   ${a?`<div class="box stack"><b class="${a.ok?'ok':'bad'}">${a.ok?'To‘g‘ri!':a.typed?'Xato':'Javob:'}</b>${!a.ok&&a.typed?`<div class="kt-diff" aria-label="Farq">${diff(a.typed,s.a).map(x=>x.t=='eq'?esc(x.s):x.t=='del'?`<del>${esc(x.s)}</del>`:`<ins>${esc(x.s)}</ins>`).join('')}</div><div class="small muted"><del class="bad">qizil</del> — ortiqcha, <ins class="ok">yashil</ins> — tushib qolgan harflar</div>`:''}
    <div>To‘g‘ri javob: <b>${esc(s.a)}</b></div>${c.ex?`<div class="kt-ex muted small"><i>${esc(c.ex)}</i></div>`:''}<div class="row">${!a.ok&&a.typed?'<button type="button" class="ghost sm" id="kt-wacc">Men to‘g‘ri yozdim</button>':''}<button type="button" id="kt-next">Keyingisi <kbd style="margin-left:6px">Enter</kbd></button></div></div>`:''}
  </div></div>`;
 if(a){const b=$('kt-next');if(b)b.focus()}else{const i=$('kt-win');if(i)i.focus()}}
function makeOptions(c,dir){const key=dir=='bf'?'f':'b';const right=c[key];const pool=[...new Set(cardsIn(c.d).filter(x=>x.id!=c.id).map(x=>x[key]).filter(t=>norm(t)!=norm(right)))];
 let pick=shuffle(pool).slice(0,3);if(pick.length<3){const more=[...new Set(st.cards.filter(x=>x.d!=c.d).map(x=>x[key]).filter(t=>norm(t)!=norm(right)&&!pick.includes(t)))];pick=pick.concat(shuffle(more).slice(0,3-pick.length))}
 return shuffle(pick.concat([right]))}
function logAns(ok,wasNew){const L=logDay(today());L.r++;if(ok)L.ok++;if(wasNew)L.n++}
function flip(){if(!ses||ses.mode!='rev')return;ses.fl=!ses.fl;const cd=$('kt-card');if(!cd)return;
 /* animatsiya buzilmasin: faqat sinf va boshqaruv qismini yangilaymiz */
 cd.classList.toggle('fl',ses.fl);cd.setAttribute('aria-pressed',ses.fl);
 $('kt-ctl').innerHTML=ctlHTML(curCard())}
function ctlHTML(c){if(!ses.fl)return`<div class="row" style="justify-content:center;margin-top:14px"><button type="button" class="dark" id="kt-flip">Javobni ko‘rsatish <kbd style="margin-left:6px">Bo‘sh joy</kbd></button></div>`;
 const g=st.o.btn==2?[[1,'Bilmadim','kt-g1'],[4,'Bildim','kt-g3']]:[[1,'Bilmadim','kt-g1'],[3,'Qiyin','kt-g2'],[4,'Yaxshi','kt-g3'],[5,'Oson','kt-g4']];
 const sched=schedOK(c);const nxt=q=>{if(q<3)return'qayta';if(!sched)return'jadval o‘zgarmaydi';const n=sm2(c,q,today());return n.i==1?'1 kun':n.i+' kun'};
 return`<div class="kt-grades">${g.map(([q,l,cl],i)=>`<button type="button" class="${cl}" data-grade="${q}"><span>${l}</span><small>${i+1} · ${nxt(q)}</small></button>`).join('')}</div>`}
/* muddatidan oldingi qo‘shimcha mashqda muvaffaqiyatli javob jadvalni uzaytirmaydi */
function schedOK(c){return!ses.extra||isNew(c)||isDue(c,today())}
function grade(q){if(!ses||ses.mode!='rev'||!ses.fl)return;const c=curCard();if(!c)return;const wasNew=isNew(c);const td=today();
 if(q<3||schedOK(c))Object.assign(c,sm2(c,q,td));
 logAns(q>=3,wasNew);ses.ans++;if(q>=3)ses.ok++;else{ses.bad++;ses.wrongIds.add(c.id);/* seans ichida 3 kartadan keyin qayta */const pos=Math.min(ses.q.length,ses.idx+4);ses.q.splice(pos,0,c.id);ses.dirs.splice(pos,0,ses.dirs[ses.idx])}
 save();ses.idx++;ses.fl=false;drawSession()}
function answerTest(i){if(!ses||ses.mode!='test'||ses.answered!=null)return;const c=curCard();const s=sides(c,ses.dirs[ses.idx]);const t=ses.opts.list[i];if(t==null)return;
 ses.answered=i;const ok=t===s.a;if(ok)ses.ok++;else{ses.bad++;ses.wrongIds.add(c.id)}logAns(ok,false);save();drawSession()}
function answerWrite(skip){if(!ses||ses.mode!='write'||ses.answered)return;const c=curCard();const s=sides(c,ses.dirs[ses.idx]);const typed=skip?'':$('kt-win').value;
 if(!skip&&!typed.trim()){$('kt-win').focus();return}const ok=!skip&&checkAns(typed,s.a);ses.answered={typed,ok};if(ok)ses.ok++;else{ses.bad++;ses.wrongIds.add(c.id)}logAns(ok,false);save();drawSession()}
function next(){if(!ses)return;if(ses.mode!='rev'&&ses.answered==null)return;ses.idx++;ses.answered=null;ses.opts=null;drawSession()}
function finish(){const s=ses;ses=null;const tot=s.ok+s.bad;const pct=tot?Math.round(s.ok/tot*100):0;const sec=Math.round((Date.now()-s.t0)/1000);
 const wrong=[...s.wrongIds].map(id=>st.cards.find(c=>c.id==id)).filter(Boolean);
 $('kt-p-study').innerHTML=`<div class="kt-ses stack"><h3 style="margin-top:0">Mashq tugadi</h3>
  <div class="grid"><div class="stat hi"><small>Natija</small><b>${pct}%</b></div><div class="stat"><small>To‘g‘ri</small><b class="ok">${s.ok}</b></div><div class="stat"><small>Xato</small><b class="bad">${s.bad}</b></div><div class="stat"><small>Vaqt</small><b>${Math.floor(sec/60)}:${pad(sec%60)}</b></div></div>
  ${wrong.length?`<div><h3>Qayta ko‘rib chiqing</h3><ul class="list">${wrong.map(c=>`<li><b>${esc(c.f)}</b><span class="muted">—</span><span>${esc(c.b)}</span></li>`).join('')}</ul></div>`:'<p class="ok"><b>Barcha javoblar to‘g‘ri — zo‘r!</b></p>'}
  <div class="row"><button type="button" id="kt-again">Yana mashq</button>${wrong.length&&s.mode!='rev'?'<button type="button" class="ghost" id="kt-redo">Xatolarni qayta ishlash</button>':''}<button type="button" class="ghost" id="kt-back">Sozlamalarga qaytish</button></div></div>`;
 lastWrong=wrong.map(c=>c.id);lastMode=s.mode;const b=$('kt-again');if(b)b.focus()}
let lastWrong=[],lastMode='test';
function endSession(silent){if(!ses)return;const s=ses;if(silent){ses=null;return}if(s.ok+s.bad>0)finish();else{ses=null;renderSetup()}}

/* ---------- kartochkalar va to‘plamlar ---------- */
function renderCards(){const sel=st.sel&&deckOf(st.sel)?st.sel:'';st.sel=sel;const td=today();const d=deckOf(sel);
 const counts=id=>{const cs=cardsIn(id);return`${cs.length}${cs.filter(c=>isDue(c,td)).length?` · ${cs.filter(c=>isDue(c,td)).length} navbatda`:''}`};
 $('kt-p-cards').innerHTML=`<div class="side">
  <div class="stack"><ul class="kt-decks" id="kt-dl"><li><button type="button" data-sel="" class="${!sel?'on':''}"><span class="nm"><span class="dotc" style="background:var(--mut)"></span>Barcha kartochkalar</span><span class="n">${st.cards.length}</span></button></li>
   ${st.decks.map(x=>`<li><button type="button" data-sel="${x.id}" class="${x.id==sel?'on':''}"><span class="nm"><span class="dotc" style="background:${esc(x.color)}"></span>${esc(x.name)}</span><span class="n">${counts(x.id)}</span></button></li>`).join('')}</ul>
   <button type="button" class="ghost" id="kt-dnew">+ Yangi to‘plam</button></div>
  <div class="stack">
   <div class="row between"><h3 style="margin:0">${d?`<span class="dotc" style="background:${esc(d.color)};margin-right:8px"></span>${esc(d.name)}`:'Barcha kartochkalar'}</h3>
    <div class="row tight">${d?'<button type="button" class="ghost sm" id="kt-dedit">Sozlash</button><button type="button" class="danger sm" id="kt-ddel">O‘chirish</button>':''}<button type="button" class="ghost sm" id="kt-imp">Import</button><button type="button" class="ghost sm" id="kt-exp">Eksport</button></div></div>
   ${st.decks.length?`<form class="kt-add" id="kt-addf" autocomplete="off"><label class="f">Old tomoni<input id="kt-af" required placeholder="so‘z"></label><label class="f">Orqa tomoni<input id="kt-ab" required placeholder="tarjima"></label><label class="f">Misol / izoh<input id="kt-ae" placeholder="ixtiyoriy"></label><button type="submit">Qo‘shish</button>${!d?`<label class="f" style="grid-column:1/-1">To‘plam<select id="kt-ad">${deckOpts(st.decks[0].id)}</select></label>`:''}</form>`:'<div class="empty">Avval to‘plam yarating.</div>'}
   <div class="row"><input type="search" id="kt-q" placeholder="Kartochkalardan qidirish…" aria-label="Qidirish" value="${esc(cardQ)}"><select id="kt-fs" aria-label="Holat bo‘yicha">${[['','Barcha holatlar'],['due','Bugun navbatda'],['new','Yangi'],['learning','O‘rganilmoqda'],['learned','O‘rganilgan'],['hard','Ko‘p unutilgan']].map(([v,l])=>`<option value="${v}" ${cardF==v?'selected':''}>${l}</option>`).join('')}</select></div>
   <ul class="kt-cl" id="kt-cl"></ul>
  </div></div>`;
 renderCardList()}
let cardQ='',cardF='';
function renderCardList(){const td=today();const q=norm(cardQ);let cs=cardsIn(st.sel);
 if(cardF=='due')cs=cs.filter(c=>isDue(c,td));else if(cardF=='hard')cs=cs.filter(c=>c.l>0).sort((a,b)=>b.l-a.l);else if(cardF)cs=cs.filter(c=>status(c)==cardF);
 if(q)cs=cs.filter(c=>norm(c.f+' '+c.b+' '+(c.ex||'')).includes(q));
 const showDeck=!st.sel&&st.decks.length>1;const L=$('kt-cl');if(!L)return;
 L.innerHTML=cs.length?cs.slice(0,500).map(c=>{const d=deckOf(c.d),stt=status(c);return`<li><div class="f">${showDeck&&d?`<span class="dotc" style="background:${esc(d.color)};margin-right:6px" title="${esc(d.name)}"></span>`:''}${esc(c.f)}</div><div class="b">${esc(c.b)}${c.ex?`<span class="ex">${esc(c.ex)}</span>`:''}</div>
  <div class="a"><span class="kt-tag ${stt}" title="Keyingi takrorlash">${stt=='learned'?'o‘rganilgan · ':''}${fmtDue(c,td)}</span><button type="button" class="x" data-cedit="${c.id}" aria-label="Tahrirlash" title="Tahrirlash"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></button><button type="button" class="x" data-cdel="${c.id}" aria-label="O‘chirish" title="O‘chirish">×</button></div></li>`}).join('')+(cs.length>500?`<li class="muted small">… yana ${cs.length-500} ta (qidiruvdan foydalaning)</li>`:'')
  :`<li style="display:block"><div class="empty">${q||cardF?'Hech narsa topilmadi.':'Kartochka yo‘q. Yuqoridagi shakl yoki «Import» orqali qo‘shing.'}</div></li>`}
function addCard(){const f=$('kt-af').value.trim(),b=$('kt-ab').value.trim(),ex=$('kt-ae').value.trim();if(!f||!b){toast('Ikkala tomonni to‘ldiring');(!f?$('kt-af'):$('kt-ab')).focus();return}
 const dId=st.sel||($('kt-ad')&&$('kt-ad').value)||st.decks[0].id;const dup=st.cards.find(c=>c.d==dId&&norm(c.f)==norm(f));
 const td=today();st.cards.push({id:uid(),d:dId,f,b,ex,c:td,r:0,i:0,e:2.5,l:0,due:td,ls:''});save();
 $('kt-af').value=$('kt-ab').value=$('kt-ae').value='';$('kt-af').focus();renderCardsKeep();toast(dup?'Qo‘shildi (bu so‘z to‘plamda allaqachon bor edi)':'Kartochka qo‘shildi')}
function renderCardsKeep(){const a=document.activeElement&&document.activeElement.id;renderCards();if(a&&$(a))$(a).focus()}
async function editCard(id){const c=st.cards.find(x=>x.id==id);if(!c)return;
 const r=await modal('Kartochkani tahrirlash',`<div class="stack"><label class="f">Old tomoni<input id="kt-m-f" value="${esc(c.f)}" autocomplete="off"></label><label class="f">Orqa tomoni<input id="kt-m-b" value="${esc(c.b)}" autocomplete="off"></label><label class="f">Misol / izoh<textarea id="kt-m-e" style="min-height:80px">${esc(c.ex||'')}</textarea></label><label class="f">To‘plam<select id="kt-m-d">${deckOpts(c.d)}</select></label><label class="ck"><input type="checkbox" id="kt-m-r"> O‘rganish natijasini tiklash (yangi kartochka sifatida)</label></div>`,
  [{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>({f:m.querySelector('#kt-m-f').value.trim(),b:m.querySelector('#kt-m-b').value.trim(),ex:m.querySelector('#kt-m-e').value.trim(),d:m.querySelector('#kt-m-d').value,reset:m.querySelector('#kt-m-r').checked})}],{enter:true});
 if(!r)return;if(!r.f||!r.b){toast('Ikkala tomon bo‘sh bo‘lmasligi kerak');return}const old=Object.assign({},c);Object.assign(c,{f:r.f,b:r.b,ex:r.ex,d:r.d});if(r.reset)Object.assign(c,{r:0,i:0,e:2.5,l:0,due:today(),ls:''});save();renderCardsKeep();
 toast('Saqlandi',{undo:()=>{Object.assign(c,old);save();renderCardsKeep()}})}
function delCard(id){const i=st.cards.findIndex(x=>x.id==id);if(i<0)return;const[c]=st.cards.splice(i,1);save();renderCardsKeep();toast('O‘chirildi: '+c.f,{undo:()=>{st.cards.splice(Math.min(i,st.cards.length),0,c);save();renderCardsKeep()}})}
const LANGS=[['','Yo‘q'],['en-US','Inglizcha'],['ru-RU','Ruscha'],['de-DE','Nemischa'],['fr-FR','Fransuzcha'],['tr-TR','Turkcha'],['ko-KR','Koreyscha'],['ar-SA','Arabcha'],['es-ES','Ispancha'],['zh-CN','Xitoycha'],['ja-JP','Yaponcha']];
async function deckDialog(d){const isNew=!d;d=d||{name:'',color:PAL[st.decks.length%PAL.length],lang:''};
 const r=await modal(isNew?'Yangi to‘plam':'To‘plamni sozlash',`<div class="stack"><label class="f">Nomi<input id="kt-m-n" value="${esc(d.name)}" placeholder="Masalan: Inglizcha — sayohat" autocomplete="off"></label>
  <div><div class="small muted" style="margin-bottom:6px">Rangi</div><div class="chips" id="kt-m-c">${PAL.map(c=>`<button type="button" class="chip${c==d.color?' on':''}" data-c="${c}" aria-label="${c}" style="width:44px;min-height:44px;justify-content:center"><span class="dotc" style="background:${c};width:18px;height:18px"></span></button>`).join('')}</div></div>
  <label class="f">Old tomoni tili (ovozli o‘qish uchun)<select id="kt-m-l">${LANGS.map(([v,l])=>`<option value="${v}" ${v==(d.lang||'')?'selected':''}>${l}</option>`).join('')}</select></label></div>`,
  [{label:'Bekor qilish',value:null,cls:'ghost'},{label:isNew?'Yaratish':'Saqlash',value:m=>({name:m.querySelector('#kt-m-n').value.trim(),color:(m.querySelector('#kt-m-c .chip.on')||{}).dataset?.c||d.color,lang:m.querySelector('#kt-m-l').value})}],
  {enter:true,onOpen(m){m.querySelector('#kt-m-c').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;m.querySelectorAll('#kt-m-c .chip').forEach(x=>x.classList.toggle('on',x==b))})}});
 if(!r)return null;if(!r.name){toast('Nomini kiriting');return null}
 if(isNew){const nd={id:uid(),name:r.name.slice(0,80),color:r.color,lang:r.lang,created:today()};st.decks.push(nd);st.sel=nd.id;save();renderCards();toast('To‘plam yaratildi');return nd}
 Object.assign(d,{name:r.name.slice(0,80),color:r.color,lang:r.lang});save();renderCards();return d}
async function delDeck(){const d=deckOf(st.sel);if(!d)return;const cs=cardsIn(d.id);if(!await confirmBox(`«${d.name}» to‘plami va undagi ${cs.length} ta kartochka o‘chirilsinmi?`,'O‘chirish',true))return;
 const di=st.decks.indexOf(d);st.decks.splice(di,1);st.cards=st.cards.filter(c=>c.d!=d.id);st.sel='';if(st.o.deck==d.id)st.o.deck='';save();renderCards();
 toast('To‘plam o‘chirildi',{undo:()=>{st.decks.splice(Math.min(di,st.decks.length),0,d);st.cards=st.cards.concat(cs);st.sel=d.id;save();renderCards()}})}
async function importDlg(){if(!st.decks.length){const nd=await deckDialog();if(!nd)return}const box=document.createElement('div');let sep=' - ';
 box.innerHTML=`<div class="stack"><p class="small muted" style="margin:0">Har qatorda bitta kartochka: <span class="mono">so‘z${'<b> - </b>'}tarjima</span>. Uchinchi qism bo‘lsa — misol sifatida olinadi.</p>
  <textarea id="kt-i-t" placeholder="apple - olma&#10;book - kitob - I read a book." style="min-height:160px"></textarea>
  <div class="grid g2"><label class="f">Ajratuvchi<select id="kt-i-s">${SEPS.map(([v,l])=>`<option value="${esc(v)}">${l}</option>`).join('')}</select></label><label class="f">To‘plam<select id="kt-i-d">${deckOpts(st.sel||st.decks[0].id)}</select></label></div>
  <label class="ck"><input type="checkbox" id="kt-i-u" checked> Takrorlanuvchilarni o‘tkazib yuborish</label><label class="ck"><input type="checkbox" id="kt-i-r"> Tomonlarni almashtirish (tarjima - so‘z)</label>
  <div class="small" id="kt-i-p" aria-live="polite"></div></div>`;
 const prev=()=>{sep=box.querySelector('#kt-i-s').value;const r=parseBulk(box.querySelector('#kt-i-t').value,sep);box.querySelector('#kt-i-p').innerHTML=`<b>${r.ok.length}</b> ta kartochka topildi`+(r.bad.length?` · <span class="warn">${r.bad.length} ta qator tushunilmadi (${r.bad.slice(0,8).join(', ')}${r.bad.length>8?'…':''})</span>`:'')+(r.ok.length?`<br><span class="muted">Masalan: ${esc(r.ok[0].f)} → ${esc(r.ok[0].b)}</span>`:'')};
 box.addEventListener('input',prev);box.addEventListener('change',prev);
 const go=await modal('Bir nechta kartochkani import qilish',box,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Import qilish',value:true}],{onOpen(){prev()}});if(!go)return;
 const r=parseBulk(box.querySelector('#kt-i-t').value,box.querySelector('#kt-i-s').value);const dId=box.querySelector('#kt-i-d').value,uniq=box.querySelector('#kt-i-u').checked,rev=box.querySelector('#kt-i-r').checked;
 const have=new Set(cardsIn(dId).map(c=>norm(c.f)));const td=today();const added=[];
 r.ok.forEach(x=>{let f=x.f,b=x.b;if(rev)[f,b]=[b,f];if(uniq&&have.has(norm(f)))return;have.add(norm(f));const c={id:uid(),d:dId,f,b,ex:x.ex,c:td,r:0,i:0,e:2.5,l:0,due:td,ls:''};st.cards.push(c);added.push(c.id)});
 st.sel=dId;save();renderCards();const ids=new Set(added);toast(`${added.length} ta kartochka qo‘shildi`+(r.ok.length-added.length?`, ${r.ok.length-added.length} ta takror o‘tkazildi`:''),{undo:added.length?()=>{st.cards=st.cards.filter(c=>!ids.has(c.id));save();renderCards()}:null})}
async function exportDlg(){const cs=cardsIn(st.sel);if(!cs.length){toast('Eksport uchun kartochka yo‘q');return}const box=document.createElement('div');
 const txt=sep=>cs.map(c=>[c.f,c.b].concat(c.ex?[c.ex]:[]).map(x=>sep=='\t'?x.replace(/\t/g,' '):x).join(sep)).join('\n');
 box.innerHTML=`<div class="stack"><label class="f">Ajratuvchi<select id="kt-e-s">${SEPS.map(([v,l])=>`<option value="${esc(v)}">${l}</option>`).join('')}</select></label><textarea id="kt-e-t" readonly style="min-height:200px" class="mono"></textarea><div class="row"><button type="button" id="kt-e-c">Nusxalash</button><span class="small muted">${cs.length} ta kartochka</span></div></div>`;
 const upd=()=>{box.querySelector('#kt-e-t').value=txt(box.querySelector('#kt-e-s').value)};box.addEventListener('change',upd);box.addEventListener('click',e=>{if(e.target.id=='kt-e-c')copy(box.querySelector('#kt-e-t').value,e.target)});
 await modal('Eksport (matn ko‘rinishida)',box,[{label:'Yopish',value:null,cls:'ghost'}],{onOpen(){upd()}})}

/* ---------- statistika ---------- */
function barsSVG(vals,labels,opt){opt=opt||{};const W=Math.max(240,Math.round(opt.W||560)),H=170,pl=28,pb=22,pt=10,n=vals.length,mx=Math.max(1,...vals.map(v=>Array.isArray(v)?v[0]:v));const bw=(W-pl-8)/n;const nice=Math.ceil(mx/ (mx>20?10:mx>5?5:1))*(mx>20?10:mx>5?5:1);
 let g='';for(let k=0;k<=2;k++){const v=Math.round(nice*k/2),y=H-pb-(H-pb-pt)*v/nice;g+=`<line x1="${pl}" x2="${W}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${pl-6}" y="${y+4}" text-anchor="end">${v}</text>`}
 vals.forEach((v,i)=>{const tot=Array.isArray(v)?v[0]:v,ok=Array.isArray(v)?v[1]:null;const x=pl+i*bw+bw*.18,w=bw*.64;const h=(H-pb-pt)*tot/nice,y=H-pb-h;
  g+=`<rect x="${x}" y="${y}" width="${w}" height="${Math.max(0,h)}" rx="3" fill="${opt.c||'var(--acc)'}" opacity="${ok!=null?.35:1}"><title>${esc(labels[i])}: ${tot}</title></rect>`;
  if(ok!=null&&ok>0){const h2=(H-pb-pt)*ok/nice;g+=`<rect x="${x}" y="${H-pb-h2}" width="${w}" height="${h2}" rx="3" fill="${opt.c||'var(--acc)'}"><title>${esc(labels[i])}: ${ok} to‘g‘ri</title></rect>`}
  if(n<=14&&(i%(n>10&&W<520?3:n>10?2:1)==0||i==n-1))g+=`<text x="${x+w/2}" y="${H-6}" text-anchor="middle">${esc(labels[i])}</text>`});
 return`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(opt.aria||'Grafik')}" style="display:block;max-width:100%">${g}</svg>`}
function renderStats(){const td=today(),T=pd(td);const cs=st.cards;const due=cs.filter(c=>isDue(c,td)).length,nw=cs.filter(isNew).length,learned=cs.filter(c=>status(c)=='learned').length,learning=cs.length-nw-learned;
 const days=[...Array(14)].map((_,k)=>ds(addD(T,k-13)));const v=days.map(d=>{const L=st.log[d]||{};return[L.r||0,L.ok||0]});const lab=days.map(d=>{const x=pd(d);return x.getDate()+'.'+pad(x.getMonth()+1)});
 const tot14=v.reduce((a,x)=>a+x[0],0),ok14=v.reduce((a,x)=>a+x[1],0);const active=v.filter(x=>x[0]>0).length;
 const fdays=[...Array(7)].map((_,k)=>ds(addD(T,k)));const fv=fdays.map((d,k)=>cs.filter(c=>!isNew(c)&&(k==0?c.due<=d:c.due==d)).length);const flab=fdays.map((d,k)=>k==0?'bugun':k==1?'ertaga':['Ya','Du','Se','Ch','Pa','Ju','Sh'][pd(d).getDay()]);
 let best=0,run=0;Object.keys(st.log).sort().forEach((d,i,a)=>{if(!(st.log[d].r>0)){return}const prev=a[i-1];run=prev&&st.log[prev].r>0&&dayDiff(pd(prev),pd(d))==1?run+1:1;best=Math.max(best,run)});
 const hard=cs.filter(c=>c.l>0).sort((a,b)=>b.l-a.l||a.e-b.e).slice(0,8);
 $('kt-p-stats').innerHTML=`<div class="stack">
  <div class="grid"><div class="stat hi"><small>Bugun takrorlash kerak</small><b>${due}</b></div><div class="stat"><small>O‘rganilgan (${LEARNED}+ kun)</small><b>${learned}</b></div><div class="stat"><small>O‘rganilmoqda</small><b>${learning}</b></div><div class="stat"><small>Yangi</small><b>${nw}</b></div>
   <div class="stat"><small>Seriya</small><b>${streakOf(st.log,td)} kun</b></div><div class="stat"><small>Eng uzun seriya</small><b>${best} kun</b></div><div class="stat"><small>14 kunda javoblar</small><b>${tot14}</b></div><div class="stat"><small>14 kunlik aniqlik</small><b>${tot14?Math.round(ok14/tot14*100)+'%':'—'}</b></div></div>
  <div class="grid g2"><div class="box"><h3 style="margin:0 0 4px">So‘nggi 14 kun</h3><p class="small muted" style="margin:0 0 8px">${active} kun mashq qilingan · to‘q qism — to‘g‘ri javoblar</p>${tot14?'<div data-ch="h"></div>':'<div class="empty">Hali mashq qilinmagan.</div>'}</div>
   <div class="box"><h3 style="margin:0 0 4px">Kelgusi 7 kun</h3><p class="small muted" style="margin:0 0 8px">Takrorlanishi kerak bo‘lgan kartochkalar</p><div data-ch="f"></div></div></div>
  <div class="box"><h3 style="margin:0 0 10px">To‘plamlar bo‘yicha</h3><div class="kt-leg" style="margin-bottom:10px"><span><i class="dotc" style="background:var(--ok)"></i>o‘rganilgan</span><span><i class="dotc" style="background:var(--acc)"></i>o‘rganilmoqda</span><span><i class="dotc" style="background:var(--soft2);border:1px solid var(--line)"></i>yangi</span></div>
   ${st.decks.length?`<div class="stack">${st.decks.map(d=>{const x=cardsIn(d.id),n=x.length||1,l=x.filter(c=>status(c)=='learned').length,g=x.filter(c=>status(c)=='learning').length,du=x.filter(c=>isDue(c,td)).length;
    return`<div><div class="row between small"><span class="row tight"><span class="dotc" style="background:${esc(d.color)}"></span><b>${esc(d.name)}</b></span><span class="muted">${l}/${x.length} o‘rganilgan · ${Math.round(l/n*100)}%${du?` · ${du} navbatda`:''}</span></div><div class="kt-stk" style="margin-top:4px"><i style="width:${l/n*100}%;background:var(--ok)"></i><i style="width:${g/n*100}%;background:var(--acc)"></i></div></div>`}).join('')}</div>`:'<div class="empty">To‘plam yo‘q.</div>'}</div>
  ${hard.length?`<div class="box"><h3 style="margin:0 0 6px">Eng qiyin so‘zlar</h3><ul class="list">${hard.map(c=>`<li><b>${esc(c.f)}</b><span class="muted">—</span><span class="grow">${esc(c.b)}</span><span class="kt-tag">${c.l} marta unutilgan</span></li>`).join('')}</ul></div>`:''}
  <p class="small muted" style="margin:0">Algoritm: SM-2. «Bilmadim» kartani ertaga qaytaradi; to‘g‘ri javoblar ketma-ket 1 → 6 → 6×EF … kun oralig‘ini beradi. Interval ${LEARNED} kundan oshsa — so‘z «o‘rganilgan».</p>
 </div>`;
 const ch=$$('#kt-p-stats [data-ch]',el);ch.forEach(x=>{const W=x.clientWidth||400;x.innerHTML=x.dataset.ch=='h'?barsSVG(v,lab,{W,aria:'So‘nggi 14 kundagi javoblar'}):barsSVG(fv,flab,{W,c:'var(--info)',aria:'Kelgusi 7 kunlik takrorlashlar'})})}

/* ---------- hodisalar ---------- */
function say(text,lang){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=lang;u.rate=.9;speechSynthesis.speak(u)}catch(e){toast('Ovozli o‘qish ishlamadi')}}
function bind(){
 el.addEventListener('click',async e=>{const b=e.target.closest('button');const card=e.target.closest('#kt-card');
  if(b&&b.dataset.say){e.stopPropagation();say(b.dataset.say,b.dataset.lang);return}
  if(!b&&card){flip();return}
  if(!b||!el.contains(b))return;const id=b.id,d=b.dataset;
  if(d.tab){setTab(d.tab);return}
  if(d.mode){st.o.mode=d.mode;save();renderSetup();return}
  if(d.grade){grade(+d.grade);return}
  if(d.opt!=null){answerTest(+d.opt);return}
  if(d.sel!=null){st.sel=d.sel;save();renderCards();return}
  if(d.cedit){editCard(d.cedit);return}if(d.cdel){delCard(d.cdel);return}
  switch(id){case 'kt-start':startSession(false);return;case 'kt-extra':startSession(true);return;case 'kt-flip':flip();return;case 'kt-next':next();return;
   case 'kt-end':endSession(false);return;case 'kt-again':startSession(false);return;case 'kt-back':renderSetup();return;
   case 'kt-redo':{const ids=lastWrong.filter(x=>st.cards.some(c=>c.id==x));if(!ids.length)return;ses={mode:lastMode,q:shuffle(ids.slice()),idx:0,fl:false,ok:0,bad:0,ans:0,t0:Date.now(),dirs:ids.map(()=>st.o.dir=='mix'?(Math.random()<.5?'fb':'bf'):st.o.dir),wrongIds:new Set(),answered:null};drawSession();return}
   case 'kt-wchk':answerWrite(false);return;case 'kt-wskip':answerWrite(true);return;
   case 'kt-wacc':if(ses&&ses.answered&&!ses.answered.ok){ses.answered.ok=true;ses.ok++;ses.bad--;ses.wrongIds.delete(curCard().id);const L=logDay(today());L.ok++;save();drawSession()}return;
   case 'kt-dnew':deckDialog();return;case 'kt-dedit':deckDialog(deckOf(st.sel));return;case 'kt-ddel':delDeck();return;case 'kt-imp':importDlg();return;case 'kt-exp':exportDlg();return}});
 el.addEventListener('submit',e=>{if(e.target.id=='kt-addf'){e.preventDefault();addCard()}});
 el.addEventListener('change',e=>{const t=e.target,id=t.id;const o=st.o;
  if(id=='kt-deck'){o.deck=t.value;save();renderSetup();return}if(id=='kt-dir'){o.dir=t.value;save();return}if(id=='kt-btn'){o.btn=+t.value==2?2:4;save();return}
  if(id=='kt-newday'){o.newDay=Math.max(0,Math.min(500,Math.round(+t.value)||0));t.value=o.newDay;save();renderSetup();return}if(id=='kt-testn'){o.testN=+t.value||0;save();return}
  if(id=='kt-shuf'){o.shuf=t.checked;save();return}if(id=='kt-fs'){cardF=t.value;renderCardList();return}});
 el.addEventListener('input',e=>{if(e.target.id=='kt-q'){cardQ=e.target.value;renderCardList()}});
 el.addEventListener('keydown',e=>{if(e.target.id=='kt-win'&&e.key=='Enter'){e.preventDefault();e.stopPropagation();answerWrite(false)}});
 $('kt-tabs').addEventListener('keydown',e=>{if(e.key!='ArrowRight'&&e.key!='ArrowLeft')return;const T=['study','cards','stats'];let i=(T.indexOf(st.tab)+(e.key=='ArrowRight'?1:2))%3;setTab(T[i]);$$('#kt-tabs button',el)[i].focus()});
}
function onKey(e){if(!el||el.hidden||document.querySelector('.modal'))return;if(st.tab!='study'||!ses)return;if(e.ctrlKey||e.metaKey||e.altKey)return;
 const tg=e.target,typing=/INPUT|TEXTAREA|SELECT/.test(tg.tagName||'');
 if(e.key=='Escape'){e.preventDefault();endSession(false);return}
 if(typing)return;if(tg.tagName=='BUTTON'&&(e.key==' '||e.key=='Enter'))return;
 if(ses.mode=='rev'){if(e.key==' '||e.key=='Enter'){e.preventDefault();flip();return}
  if(ses.fl&&/^[1-4]$/.test(e.key)){const bs=$$('#kt-ctl [data-grade]',el);const b=bs[+e.key-1];if(b){e.preventDefault();grade(+b.dataset.grade)}}return}
 if(ses.mode=='test'){if(/^[1-9]$/.test(e.key)&&ses.answered==null){e.preventDefault();answerTest(+e.key-1);return}if((e.key=='Enter'||e.key==' ')&&ses.answered!=null){e.preventDefault();next()}return}
 if(ses.mode=='write'&&ses.answered&&(e.key=='Enter'||e.key==' ')){e.preventDefault();next()}}

FI.app('kartochka',{
 init(e){el=e;buildHTML();bind();setTab(st.tab)},
 onShow(){if(!keyOn){document.addEventListener('keydown',onKey);keyOn=true}if(!ses){if(st.tab=='study')renderSetup();else if(st.tab=='stats')renderStats()}},
 onHide(){if(keyOn){document.removeEventListener('keydown',onKey);keyOn=false}try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}},
 summary(){let s=S.get(KEY,null);if(!s||!Array.isArray(s.cards))s=sample();const td=today();const due=s.cards.filter(c=>c.ls&&c.due<=td).length;const st2=streakOf(s.log||{},td);
  return{value:due+' ta',label:'Bugun takrorlash · '+s.cards.length+' ta kartochka'+(st2?' · seriya '+st2+' kun':'')}}
});
})();
