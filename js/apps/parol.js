/* ====== Parol generatori — tasodifiy parol, ibora, PIN, tekshirish ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,num,pnum,uid,cap,PAL,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const KEY='parol2'; /* faqat sozlamalar saqlanadi — parollarning o‘zi hech qachon saqlanmaydi */

const UP='ABCDEFGHIJKLMNOPQRSTUVWXYZ',LO='abcdefghijklmnopqrstuvwxyz',DG='0123456789';
const SYM_DEF='!@#$%^&*()-_=+[]{};:,.<>?/~';
const AMB='Il1O0o';
const WORDS=[...new Set(`olma anor uzum nok behi shaftoli gilos olcha qovun tarvuz limon banan xurmo anjir mayiz bodom pista yongoq jiyda
non choy suv sut qatiq asal shakar tuz guruch sabzi piyoz kartoshka karam bodring pomidor qalampir sarimsoq osh somsa manti kabob palov chuchvara halva pishiriq
tandir qozon piyola choynak kosa qoshiq pichoq stol stul eshik deraza uy xona ayvon hovli tom devor gilam yostiq kitob daftar qalam ruchka sumka
maktab sinf dars ustoz talaba kutubxona shahar qishloq bozor masjid minora maydon park bekat poyezd avtobus mashina velosiped samolyot kema qayiq
daryo dengiz buloq tosh qum sahro osmon quyosh yulduz bulut qor shamol chaqmoq kamalak bahor yoz kuz qish tong kun tun kecha ertaga bugun hafta yil soat vaqt lahza
sher tulki quyon ayiq kiyik ot eshak tuya sigir echki mushuk sichqon baliq qush burgut laylak kaptar chumchuq tovus asalari kapalak chumoli ilon toshbaqa fil zebra jirafa maymun delfin
gul lola atirgul rayhon chinor tol terak archa qizil sariq yashil moviy qora oq kulrang pushti binafsha jigarrang
katta kichik uzun qisqa baland past tez sekin issiq sovuq yangi eski chiroyli shirin achchiq nordon yumshoq qattiq yengil toza quvnoq dono botir mard halol kuchli aqlli
alifbo harf raqam kompyuter telefon ekran klaviatura xabar maktub rasm kino musiqa nay dutor doira rubob surnay karnay tanbur raqs qoshiqchi
toshkent samarqand buxoro xiva termiz nukus andijon namangan jizzax navoiy qarshi guliston urganch zomin chimyon
shifokor muhandis haydovchi oshpaz dehqon quruvchi rassom shoir yozuvchi sotuvchi uchuvchi dengizchi sportchi futbol kurash shaxmat tennis suzish yugurish
oltin kumush temir mis olmos marvarid yoqut zumrad chiroq kalit qulf soyabon kiyim shim etik tufli shapka doppi chopon uzuk sirga marjon oyna taroq sovun sochiq beshik
bola ota ona aka uka opa singil buva buvi amaki xola oila mehmon olim hikoya ertak doston qissa
bosh oyoq yurak qosh kiprik burun quloq til tish lab barmoq olov tuproq havo muz chashma vodiy orol dala paxta arpa sholi beda uzumzor olmazor
bir ikki uch besh olti yetti sakkiz yuz ming million sayohat bayram tabrik orzu umid baxt sevgi tinchlik zafar omad ilm hunar mehnat sabr
kamon nayza qilich qalqon qasr saroy darvoza karvon sandiq bayroq gumbaz ravon zarafshon farhod lochin humo tulpor`.split(/\s+/).filter(w=>/^[a-z]{2,12}$/.test(w)))];
/* ko‘p tarqalgan parollar (kichik harfda) */
const COMMON=new Set(('123456 123456789 12345678 12345 1234567 1234567890 1234 12345678910 111111 11111111 000000 0000 1111 123123 123321 654321 666666 777777 888888 999999 112233 121212 987654321 '+
 'qwerty qwerty123 qwertyuiop qwe123 asdfgh asdfghjkl zxcvbnm 1q2w3e4r 1q2w3e 1qaz2wsx zaq12wsx qazwsx password password1 password123 passw0rd p@ssw0rd parol parol123 parolim '+
 'abc123 iloveyou admin admin123 welcome letmein dragon monkey football sunshine princess master shadow superman batman michael login test test123 user root guest secret '+
 'salom salom123 toshkent tashkent uzbekistan uzbekiston samarqand samarkand muhammad mohammed alisher dilnoza azizbek jasur sardor anvar 2000 2020 2023 2024 2025 2026 love lovely '+
 'internet google telegram instagram facebook youtube computer kompyuter changeme default 7777777 1111111 123qwe qwerty1 q1w2e3r4 aaaaaa abcdef abcd1234').split(' '));
const DICT=[...new Set([...COMMON].filter(w=>/^[a-z]{4,}$/.test(w)).concat(WORDS.filter(w=>w.length>=4)))];
const SEQS=['abcdefghijklmnopqrstuvwxyz','qwertyuiop','asdfghjkl','zxcvbnm','qazwsxedcrfvtgbyhnujmikolp','01234567890','1qaz2wsx3edc4rfv5tgb6yhn7ujm8ik9ol0p','йцукенгшщзхъ','фывапролджэ','ячсмитьбю','абвгдеёжзийклмнопрстуфхцчшщъыьэюя'];
const LEET={'@':'a','4':'a','0':'o','1':'i','!':'i','3':'e','$':'s','5':'s','7':'t','8':'b','9':'g','|':'l','+':'t'};
const PIN_COMMON=new Set('0000 1111 2222 3333 4444 5555 6666 7777 8888 9999 1234 4321 1212 1122 1313 1004 2000 2001 2580 6969 1010 0852 1230 0123 7410 9876 123456 654321 111111 000000 121212 112233 696969 159753 147258 123123'.split(' '));
const SPEEDS=[[1e2,'Onlayn hujum (100 urinish/s)'],[1e4,'Sekin xesh, bcrypt (10 ming/s)'],[1e10,'Kuchli videokartalar (10 mlrd/s)'],[1e12,'Ulkan klaster (1 trln/s)']];
const LOG2_10=Math.log2(10);

/* ---- tasodif: crypto + rad etish (modul siljishisiz) ---- */
const rbuf=new Uint32Array(64);let rpos=64;
function r32(){if(rpos>=64){crypto.getRandomValues(rbuf);rpos=0}return rbuf[rpos++]}
function rint(n){if(!(n>=1))throw new Error('n');if(n==1)return 0;const lim=Math.floor(4294967296/n)*n;let x;do{x=r32()}while(x>=lim);return x%n}
const pick=a=>a[rint(a.length)];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rint(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}

/* ---- tasodifiy parol ---- */
function poolsOf(o){const rm=new Set((o.amb?AMB:'')+(o.excl||''));const f=s=>[...new Set([...s])].filter(c=>!rm.has(c)&&c.trim()!=='').join('');
 const sets=[];if(o.U)sets.push({k:'U',c:f(UP)});if(o.L)sets.push({k:'L',c:f(LO)});if(o.D)sets.push({k:'D',c:f(DG)});if(o.Y)sets.push({k:'Y',c:f(o.sym||'')});
 const ne=sets.filter(s=>s.c.length);const all=[...new Set(ne.map(s=>s.c).join(''))];return{sets:ne,all,letters:all.filter(c=>/[A-Za-z]/.test(c))}}
function genRand(o){const P=poolsOf(o);if(!P.all.length)return null;const len=o.len;const req=o.req&&P.sets.length<=len?P.sets:[];
 const one=()=>{const out=[];for(let i=0;i<len;i++){const pool=i==0&&o.letter&&P.letters.length?P.letters:P.all;let ch,g=0;do{ch=pick(pool)}while(o.norep&&i>0&&ch==out[i-1]&&pool.length>1&&++g<200);out.push(ch)}return out};
 for(let t=0;t<3000;t++){const out=one();if(req.every(s=>out.some(ch=>s.c.includes(ch))))return out.join('')}
 /* juda kam ehtimolli holat: majburiy belgilarni joylab qo‘yamiz */
 const out=one();const pos=shuffle([...Array(len).keys()].filter(i=>!(i==0&&o.letter)));req.forEach((s,i)=>{if(pos[i]!=null)out[pos[i]]=pick([...s.c])});return out.join('')}
function entRand(o){const P=poolsOf(o);const n=P.all.length;if(!n)return 0;let b=0;for(let i=0;i<o.len;i++){const m=i==0&&o.letter&&P.letters.length?P.letters.length:(o.norep&&i>0?Math.max(1,n-1):n);b+=Math.log2(m)}return b}

/* ---- esda qoladigan ibora ---- */
const PSYM='!@#$%&*?';
function genPhrase(o){const n=o.n;let ws=[];for(let i=0;i<n;i++)ws.push(pick(WORDS));
 const C=w=>w[0].toUpperCase()+w.slice(1);
 if(o.capm=='first')ws=ws.map(C);else if(o.capm=='upper')ws=ws.map(w=>w.toUpperCase());else if(o.capm=='one'){const k=rint(n);ws[k]=ws[k].toUpperCase()}else if(o.capm=='random')ws=ws.map(w=>rint(2)?C(w):w);
 let s='';ws.forEach((w,i)=>{if(i)s+=o.sep=='digit'?String(rint(10)):o.sep;s+=w});
 const tail=(o.num?String(rint(100)).padStart(2,'0'):'')+(o.sym?pick([...PSYM]):'');if(tail)s+=(o.sep=='digit'||o.sep==''?'':o.sep)+tail;return s}
function entPhrase(o){let b=o.n*Math.log2(WORDS.length);if(o.sep=='digit')b+=(o.n-1)*LOG2_10;if(o.capm=='one')b+=Math.log2(o.n);if(o.capm=='random')b+=o.n;if(o.num)b+=Math.log2(100);if(o.sym)b+=Math.log2(PSYM.length);return b}

/* ---- PIN ---- */
function pinBad(p){if(/^(\d)\1+$/.test(p))return true;if(PIN_COMMON.has(p))return true;if(/(\d)\1\1/.test(p))return true;
 for(let i=0;i+2<p.length;i++){const a=+p[i],b=+p[i+1],c=+p[i+2];if((b-a==1&&c-b==1)||(a-b==1&&b-c==1))return true}
 if(p.length%2==0&&p.slice(0,p.length/2)==p.slice(p.length/2))return true;
 if(p.length==4&&/^(19|20)\d\d$/.test(p))return true;
 if(/^(\d\d)\1+/.test(p)&&p.length>=6)return true;return false}
function genPin(o){for(let t=0;t<5000;t++){let p='';for(let i=0;i<o.len;i++)p+=rint(10);if(!o.avoid||!pinBad(p))return p}let p='';for(let i=0;i<o.len;i++)p+=rint(10);return p}
function entPin(o){let b=o.len*LOG2_10;if(o.avoid){/* taxminan: chetlatilganlar ulushi */let bad=0;const N=4000;for(let i=0;i<N;i++){let p='';for(let j=0;j<o.len;j++)p+=rint(10);if(pinBad(p))bad++}b+=Math.log2(Math.max(.01,1-bad/N))}return b}

/* ---- tekshirish ---- */
function analyze(pw){const ch=[...pw],len=ch.length;const low=pw.toLowerCase();const dl=[...low].map(c=>LEET[c]||c).join('');
 const has={l:/[a-z]/.test(pw),u:/[A-Z]/.test(pw),d:/\d/.test(pw),s:/[^\p{L}\p{N}]/u.test(pw),o:/[^\x00-\x7f]/.test(pw)&&/\p{L}/u.test(pw)};
 const pool=(has.l?26:0)+(has.u?26:0)+(has.d?10:0)+(has.s?33:0)+(has.o?66:0);
 const weak=new Array(len).fill(false);const lc=[...low],dc=[...dl];
 let rep=false,seq=false,dict=[],year=false;
 for(let i=1;i<len;i++)if(ch[i]==ch[i-1]){weak[i]=true;if(i>=2&&ch[i-1]==ch[i-2])rep=true}
 for(const s0 of SEQS){for(const s of[s0,[...s0].reverse().join('')]){for(let i=0;i+2<len;i++){let k=0;while(i+k<len&&s.includes(lc.slice(i,i+k+1).join('')))k++;if(k>=3){seq=true;for(let j=i+1;j<i+k;j++)weak[j]=true}}}}
 const dstr=dc.join('');for(const w of DICT){let p=dstr.indexOf(w);if(p<0)p=lc.join('').indexOf(w);if(p>=0){dict.push(w);for(let j=p;j<p+[...w].length&&j<len;j++)weak[j]=true}}
 dict=dict.filter(w=>!dict.some(x=>x!=w&&x.includes(w)));
 const ym=low.match(/(19|20)\d\d/g);if(ym){year=true;const p=low.search(/(19|20)\d\d/);for(let j=p+1;j<p+4;j++)weak[j]=true}
 const unit=pool?Math.log2(pool):0;let bits=0;for(let i=0;i<len;i++)bits+=weak[i]?1:unit;
 bits+=dict.length*Math.log2(DICT.length);if(year)bits+=Math.log2(130);
 const m=/^(.+?)\1+$/.exec(pw);if(m&&len>1){const ub=[...m[1]].length*unit;bits=Math.min(bits,ub+Math.log2(len/[...m[1]].length))}
 const common=COMMON.has(low)||COMMON.has(dl);if(common)bits=Math.min(bits,Math.log2(COMMON.size)+1);
 if(!len)bits=0;bits=Math.max(0,bits);
 return{len,has,pool,bits,rep,seq,dict,year,common}}

/* ---- buzish vaqti ---- */
const SUPD={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
function crack(bits,speed){/* o‘rtacha: kombinatsiyalarning yarmi */const l=bits*Math.log10(2)-Math.log10(2)-Math.log10(speed);
 if(bits<=0||l<0)return'bir zumda';const Y=31556952;
 if(l<15){const s=Math.pow(10,l);
  if(s<60)return Math.max(1,Math.round(s))+' soniya';if(s<3600)return Math.round(s/60)+' daqiqa';if(s<86400)return Math.round(s/3600)+' soat';
  if(s<2629746)return Math.round(s/86400)+' kun';if(s<Y)return Math.round(s/2629746)+' oy'}
 const ly=l-Math.log10(Y);const y=Math.pow(10,ly);
 if(ly<3)return Math.round(y)+' yil';if(ly<6)return num(y/1e3,y<1e4?1:0)+' ming yil';if(ly<9)return num(y/1e6,y<1e7?1:0)+' million yil';
 if(ly<12)return num(y/1e9,y<1e10?1:0)+' milliard yil'+(y>1.38e10?' (koinot yoshidan ko‘p)':'');if(ly<15)return num(y/1e12,y<1e13?1:0)+' trillion yil (koinot yoshidan ko‘p)';
 return'10'+String(Math.floor(ly)).replace(/./g,c=>SUPD[c])+' yildan ortiq (koinot yoshidan ko‘p)'}
function level(b){return b<28?['Juda zaif','bad',1]:b<36?['Zaif','bad',2]:b<60?['O‘rtacha','warn',3]:b<80?['Kuchli','ok',4]:['Juda kuchli','ok',5]}
FI._parolTest={rint,genRand,entRand,genPhrase,entPhrase,genPin,pinBad,analyze,crack,level,WORDS,poolsOf};

/* ---- holat ---- */
const DEF={mode:'rand',speed:1e10,hide:false,
 r:{len:16,U:true,L:true,D:true,Y:true,sym:SYM_DEF,amb:false,excl:'',req:true,norep:false,letter:false,cnt:5},
 w:{n:4,sep:'-',capm:'first',num:true,sym:false,cnt:5},
 p:{len:6,avoid:true,cnt:5}};
let st=S.get(KEY,null);if(!st||typeof st!='object')st={};
st=Object.assign({},DEF,st);st.r=Object.assign({},DEF.r,st.r);st.w=Object.assign({},DEF.w,st.w);st.p=Object.assign({},DEF.p,st.p);
if(!['rand','phrase','pin','check'].includes(st.mode))st.mode='rand';
const save=()=>S.set(KEY,{mode:st.mode,speed:st.speed,hide:st.hide,r:st.r,w:st.w,p:st.p});
const clamp=(v,a,b,d)=>{v=Math.round(+v);return isNaN(v)?d:Math.max(a,Math.min(b,v))};
let el;const cur={rand:[],phrase:[],pin:[]};let hist=[];/* faqat xotirada */

const PRESETS={wifi:['Wi-Fi',{len:16,U:true,L:true,D:true,Y:false,amb:true,excl:'',req:true,norep:true,letter:true}],
 bank:['Bank',{len:14,U:true,L:true,D:true,Y:true,sym:'!@#$%&*?-_',amb:true,req:true,norep:true,letter:false}],
 site:['Oddiy sayt',{len:12,U:true,L:true,D:true,Y:true,sym:'!@#$%&*?',amb:false,req:true,norep:false,letter:false}],
 max:['Maksimal',{len:64,U:true,L:true,D:true,Y:true,sym:SYM_DEF+'|\\\'"`',amb:false,excl:'',req:true,norep:false,letter:false}]};

const CSS=`<style>
#parol .pw-tabs{margin-bottom:16px}
#parol .pw-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:24px}
#parol .pw-len{display:grid;grid-template-columns:minmax(0,1fr) 90px;gap:12px;align-items:center}
#parol .pw-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
#parol .pw-list li{display:flex;gap:8px;align-items:center;background:var(--soft);border-radius:10px;padding:6px 6px 6px 12px}
#parol .pw-out{flex:1;font:500 17px/1.4 'Geist Mono',ui-monospace,monospace;overflow-wrap:anywhere;word-break:break-all;user-select:all}
#parol .pw-out .d{color:var(--info)}#parol .pw-out .y{color:var(--acc2)}
#parol .pw-meter{margin-top:6px}
#parol .pw-meter .track{height:12px}
#parol .pw-meter .track i{transition:width .25s}
#parol .pw-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-top:10px}
#parol .pw-k .stat b{font-size:18px}
#parol .pw-cl{list-style:none;padding:0;margin:0}
#parol .pw-cl li{display:flex;gap:10px;align-items:flex-start;padding:6px 0;border-bottom:1px solid var(--line)}
#parol .pw-cl li i{font-style:normal;font-weight:700;width:22px;flex:none;text-align:center}
#parol .pw-chk{display:flex;gap:8px}
#parol .pw-chk input{flex:1;font-family:'Geist Mono',ui-monospace,monospace}
#parol .pw-sets{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:0 12px}
@media(max-width:900px){#parol .pw-grid{grid-template-columns:minmax(0,1fr)}#parol .pw-grid:not(#pw-p-check)>div:last-child{order:-1}}
</style>`;

const meterHTML=p=>`<div class="pw-meter" id="${p}-m"><div class="row between"><b id="${p}-ml">—</b><span class="small muted" id="${p}-mb"></span></div><div class="track" style="margin-top:6px"><i id="${p}-mi"></i></div><div class="small" style="margin-top:6px">Buzish uchun o‘rtacha vaqt: <b id="${p}-mt">—</b></div></div>`;
const cntOpts=(mx,v)=>Array.from({length:mx},(_,i)=>i+1).filter(n=>n<=10||n%5==0).map(n=>`<option value="${n}" ${n==v?'selected':''}>${n}</option>`).join('');

function buildHTML(){const r=st.r,w=st.w,p=st.p;
 el.innerHTML=CSS+`<div class="head"><div><h2>Parol generatori</h2><p class="sub">Parollar shu qurilmada, brauzerning kriptografik tasodif manbai bilan yaratiladi. Ular hech qayerga yuborilmaydi va saqlanmaydi.</p></div>
 <div class="row tight"><button class="ghost" id="pw-hide" type="button" aria-pressed="${st.hide}">${st.hide?'Ko‘rsatish':'Yashirish'}</button></div></div>
 <div class="seg pw-tabs" role="tablist" id="pw-tabs"><button data-m="rand" role="tab" type="button">Tasodifiy parol</button><button data-m="phrase" role="tab" type="button">Esda qoladigan ibora</button><button data-m="pin" role="tab" type="button">PIN-kod</button><button data-m="check" role="tab" type="button">Tekshirish</button></div>
 <div class="row" style="margin:-6px 0 14px"><label class="f" style="flex:1 1 260px;max-width:420px">Buzish vaqtini hisoblash ssenariysi<select id="pw-speed">${SPEEDS.map(([v,l])=>`<option value="${v}" ${v==st.speed?'selected':''}>${l}</option>`).join('')}</select></label></div>

 <div id="pw-p-rand" class="pw-grid">
  <div class="stack">
   <div><div class="small muted" style="margin-bottom:6px">Tayyor sozlamalar</div><div class="chips">${Object.entries(PRESETS).map(([k,[n]])=>`<button class="chip" data-pre="${k}" type="button">${n}</button>`).join('')}</div></div>
   <div><label class="small muted" for="pw-len">Uzunlik: <b id="pw-lenb" style="color:var(--ink)">${r.len}</b> belgi</label><div class="pw-len"><input type="range" id="pw-len" min="4" max="128" value="${r.len}"><input id="pw-lenn" type="number" min="4" max="128" value="${r.len}" aria-label="Uzunlik"></div></div>
   <div class="pw-sets">
    <label class="ck"><input type="checkbox" data-o="U" ${r.U?'checked':''}> Katta harflar A–Z</label>
    <label class="ck"><input type="checkbox" data-o="L" ${r.L?'checked':''}> Kichik harflar a–z</label>
    <label class="ck"><input type="checkbox" data-o="D" ${r.D?'checked':''}> Raqamlar 0–9</label>
    <label class="ck"><input type="checkbox" data-o="Y" ${r.Y?'checked':''}> Belgilar</label>
   </div>
   <label class="f">Belgilar to‘plami (tahrirlash mumkin)<div class="pw-chk"><input id="pw-sym" value="${esc(r.sym)}" autocomplete="off" spellcheck="false"><button class="ghost sm" id="pw-symr" type="button">Standart</button></div></label>
   <label class="f">Ishlatilmasin (bu belgilar chiqarib tashlanadi)<input id="pw-excl" value="${esc(r.excl)}" autocomplete="off" spellcheck="false" placeholder="masalan: {}[]"></label>
   <div>
    <label class="ck"><input type="checkbox" data-o="amb" ${r.amb?'checked':''}> Adashtiradigan belgilarsiz (I l 1 O 0 o)</label>
    <label class="ck"><input type="checkbox" data-o="req" ${r.req?'checked':''}> Har bir tanlangan turdan kamida bittadan</label>
    <label class="ck"><input type="checkbox" data-o="norep" ${r.norep?'checked':''}> Bir xil belgi ketma-ket kelmasin</label>
    <label class="ck"><input type="checkbox" data-o="letter" ${r.letter?'checked':''}> Harf bilan boshlansin</label>
   </div>
   <label class="f" style="max-width:200px">Nechta parol<select id="pw-cnt">${cntOpts(50,r.cnt)}</select></label>
  </div>
  <div class="stack">
   ${meterHTML('pw-r')}
   <div class="small muted" id="pw-r-info"></div>
   <div class="row"><button id="pw-gen" type="button">Yangi parol</button><button class="ghost" id="pw-cpa" type="button">Hammasini nusxalash</button></div>
   <ul class="pw-list" id="pw-r-list" aria-live="polite"></ul>
  </div>
 </div>

 <div id="pw-p-phrase" class="pw-grid" hidden>
  <div class="stack">
   <div><label class="small muted" for="pw-wn">So‘zlar soni: <b id="pw-wnb" style="color:var(--ink)">${w.n}</b></label><input type="range" id="pw-wn" min="3" max="10" value="${w.n}"></div>
   <label class="f">Ajratuvchi<select id="pw-wsep">${[['-','Chiziqcha  ( - )'],['.','Nuqta  ( . )'],['_','Pastki chiziq  ( _ )'],[' ','Bo‘sh joy'],[',','Vergul  ( , )'],['digit','Tasodifiy raqam'],['','Ajratuvchisiz']].map(([v,l])=>`<option value="${esc(v)}" ${v==w.sep?'selected':''}>${l}</option>`).join('')}</select></label>
   <label class="f">Harf registri<select id="pw-wcap">${[['none','hammasi kichik'],['first','Har So‘z Bosh Harf Bilan'],['random','Tasodifiy so‘zlar bosh harf bilan'],['one','bitta so‘z KATTA'],['upper','HAMMASI KATTA']].map(([v,l])=>`<option value="${v}" ${v==w.capm?'selected':''}>${l}</option>`).join('')}</select></label>
   <label class="ck"><input type="checkbox" id="pw-wnum" ${w.num?'checked':''}> Oxiriga ikki xonali son qo‘shish</label>
   <label class="ck"><input type="checkbox" id="pw-wsym" ${w.sym?'checked':''}> Oxiriga belgi qo‘shish (!@#$%&amp;*?)</label>
   <label class="f" style="max-width:200px">Nechta ibora<select id="pw-wcnt">${cntOpts(20,w.cnt)}</select></label>
   <p class="small muted" style="margin:0">Lug‘atda ${WORDS.length} ta oddiy o‘zbekcha so‘z bor (tutuq belgisisiz — har qanday klaviaturada yozish oson). Kuch so‘zlarning tasodifiy tanlanishidan keladi, shuning uchun iborani o‘zingiz o‘zgartirmang.</p>
  </div>
  <div class="stack">
   ${meterHTML('pw-w')}
   <div class="row"><button id="pw-wgen" type="button">Yangi ibora</button><button class="ghost" id="pw-wcpa" type="button">Hammasini nusxalash</button></div>
   <ul class="pw-list" id="pw-w-list" aria-live="polite"></ul>
  </div>
 </div>

 <div id="pw-p-pin" class="pw-grid" hidden>
  <div class="stack">
   <div><label class="small muted" for="pw-pl">Uzunlik: <b id="pw-plb" style="color:var(--ink)">${p.len}</b> raqam</label><input type="range" id="pw-pl" min="4" max="12" value="${p.len}"></div>
   <label class="ck"><input type="checkbox" id="pw-pav" ${p.avoid?'checked':''}> Oson topiladiganlarini chiqarib tashlash</label>
   <p class="small muted" style="margin:0">Chetlatiladi: bir xil raqamlar (0000), ketma-ketliklar (123, 987), uchta bir xil raqam, takrorlanuvchi yarimlar (1212), 19xx/20xx yillar, mashhur PIN-kodlar (1234, 2580…).</p>
   <label class="f" style="max-width:200px">Nechta PIN<select id="pw-pcnt">${cntOpts(20,p.cnt)}</select></label>
  </div>
  <div class="stack">
   ${meterHTML('pw-p')}
   <div class="row"><button id="pw-pgen" type="button">Yangi PIN</button><button class="ghost" id="pw-pcpa" type="button">Hammasini nusxalash</button></div>
   <ul class="pw-list" id="pw-p-list" aria-live="polite"></ul>
   <p class="small muted" style="margin:0">PIN-kod faqat urinishlar soni cheklangan joyda (karta, telefon) xavfsiz: 3–10 marta xato kiritilsa bloklanadi.</p>
  </div>
 </div>

 <div id="pw-p-check" class="pw-grid" hidden>
  <div class="stack">
   <label class="f">Parolni kiriting<div class="pw-chk"><input type="password" id="pw-chi" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Parol hech qayerga yuborilmaydi"><button class="ghost sm" id="pw-shw" type="button" aria-pressed="false">Ko‘rsatish</button></div></label>
   ${meterHTML('pw-c')}
   <div class="pw-k" id="pw-c-k"></div>
   <h3 style="margin-bottom:4px">Hujum turlari bo‘yicha</h3><div class="scroll"><table id="pw-c-sp"></table></div>
  </div>
  <div>
   <h3 style="margin-top:0">Tekshiruv ro‘yxati</h3><ul class="pw-cl" id="pw-c-list"></ul>
   <h3>Tavsiyalar</h3><ul class="small" id="pw-c-sug" style="padding-left:20px;margin:0"></ul>
  </div>
 </div>

 <details id="pw-hd"><summary>Shu seansdagi tarix (<span id="pw-hn">0</span>)</summary>
  <p class="small muted" style="margin:0 0 8px">«Yangi» tugmasi bilan yaratilgan va nusxa olingan oxirgi 10 ta qiymat. Faqat xotirada turadi — sahifa yangilansa o‘chadi.</p>
  <ul class="pw-list" id="pw-hl"></ul><div class="row" style="margin-top:8px"><button class="ghost sm" id="pw-hc" type="button">Tarixni tozalash</button></div>
 </details>`;
}

function colorize(s){if(st.hide)return'•'.repeat(Math.min(40,[...s].length));return[...s].map(c=>/\d/.test(c)?`<span class="d">${c}</span>`:/[A-Za-z]/.test(c)?esc(c):`<span class="y">${esc(c)}</span>`).join('')}
function listHTML(arr,src){return arr.map((p,i)=>`<li><span class="pw-out">${colorize(p)}</span><button class="ghost sm" type="button" data-cp="${src}:${i}">Nusxa</button></li>`).join('')}
function meter(p,bits,extra){const lv=level(bits);const ml=$(p+'-ml');ml.textContent=lv[0];ml.className=lv[1];$(p+'-mb').textContent=`≈ ${Math.round(bits)} bit entropiya`+(extra||'');
 const i=$(p+'-mi');i.style.width=Math.max(4,Math.min(100,bits/128*100))+'%';i.style.background=`var(--${lv[1]})`;$(p+'-mt').textContent=crack(bits,st.speed)}

function genR(push){const r=st.r;const P=poolsOf(r);const info=$('pw-r-info');
 if(!P.all.length){cur.rand=[];$('pw-r-list').innerHTML='<li class="bad">Kamida bitta belgi turini tanlang (yoki chiqarib tashlanganlarni kamaytiring).</li>';meter('pw-r',0);info.textContent='';return}
 cur.rand=Array.from({length:r.cnt},()=>genRand(r));$('pw-r-list').innerHTML=listHTML(cur.rand,'rand');
 meter('pw-r',entRand(r));
 info.textContent=`Belgilar havzasi: ${P.all.length} ta belgi`+(r.req&&P.sets.length>r.len?' · Uzunlik turlar sonidan kam — «har turdan bittadan» talabi bajarilmaydi':'');
 if(push)addHist(cur.rand)}
function genW(push){cur.phrase=Array.from({length:st.w.cnt},()=>genPhrase(st.w));$('pw-w-list').innerHTML=listHTML(cur.phrase,'phrase');meter('pw-w',entPhrase(st.w),` · ${st.w.n} so‘z`);if(push)addHist(cur.phrase)}
let pinEnt={};
function genP(push){cur.pin=Array.from({length:st.p.cnt},()=>genPin(st.p));$('pw-p-list').innerHTML=listHTML(cur.pin,'pin');const k=st.p.len+':'+st.p.avoid;if(pinEnt[k]==null)pinEnt[k]=entPin(st.p);meter('pw-p',pinEnt[k]);if(push)addHist(cur.pin)}
function addHist(a){a.forEach(p=>{hist=hist.filter(x=>x!==p);hist.unshift(p)});hist=hist.slice(0,10);renderHist()}
function renderHist(){$('pw-hn').textContent=hist.length;$('pw-hl').innerHTML=hist.length?listHTML(hist,'hist'):'<li class="muted small" style="background:none">Hali yo‘q.</li>';$('pw-hc').disabled=!hist.length}

function check(){const pw=$('pw-chi').value;const a=analyze(pw);
 if(!pw){$('pw-c-ml').textContent='Parol kiriting';$('pw-c-ml').className='muted';$('pw-c-mb').textContent='';$('pw-c-mi').style.width='0';$('pw-c-mt').textContent='—';$('pw-c-k').innerHTML='';$('pw-c-list').innerHTML='';$('pw-c-sug').innerHTML='<li>Tekshirish uchun yuqoriga parol yozing. U hech qayerga yuborilmaydi.</li>';$('pw-c-sp').innerHTML='';return}
 meter('pw-c',a.bits);
 const sets=[a.has.l&&'kichik',a.has.u&&'KATTA',a.has.d&&'raqam',a.has.s&&'belgi',a.has.o&&'boshqa alifbo'].filter(Boolean);
 $('pw-c-k').innerHTML=[['Uzunlik',a.len+' belgi'],['Belgi turlari',sets.length+' ta'],['Havza',a.pool+' belgi'],['Entropiya',Math.round(a.bits)+' bit']].map(([l,v])=>`<div class="stat"><small>${l}</small><b>${esc(v)}</b></div>`).join('');
 const items=[[a.len>=12,`Kamida 12 ta belgi (hozir ${a.len})`+(a.len>=12&&a.len<16?' — 16+ yanada yaxshi':'')],[a.has.l,'Kichik harflar bor'],[a.has.u,'Katta harflar bor'],[a.has.d,'Raqamlar bor'],[a.has.s,'Maxsus belgilar bor'],
  [!a.rep,'Bir xil belgi ketma-ket 3 marta takrorlanmagan'],[!a.seq,'Klaviatura yoki alifbo ketma-ketligi yo‘q (qwerty, 1234, abc)'],[!a.common,'Mashhur parollar ro‘yxatida yo‘q'],
  [!a.dict.length,a.dict.length?`Oddiy so‘z topildi: ${a.dict.slice(0,4).join(', ')}`:'Oddiy so‘z yoki ism emas'],[!a.year,'Yil yoki sana yo‘q']];
 $('pw-c-list').innerHTML=items.map(([ok,t])=>`<li><i class="${ok?'ok':'bad'}" aria-label="${ok?'bajarildi':'bajarilmadi'}">${ok?'✓':'✕'}</i><span>${esc(t)}</span></li>`).join('');
 const sg=[];if(a.common)sg.push('Bu parol eng ko‘p ishlatiladiganlar qatorida — darhol almashtiring.');if(a.len<12)sg.push('Uzunlikni kamida 12–16 belgiga yetkazing: uzunlik eng katta ta’sir qiladi.');
 if(sets.length<3)sg.push('Harf, raqam va belgilarni aralashtiring.');if(a.seq)sg.push('«qwerty», «1234», «abcd» kabi ketma-ketliklardan voz keching.');if(a.rep)sg.push('Bir xil belgilarni ketma-ket yozmang (aaa, 111).');
 if(a.dict.length)sg.push('Lug‘atdagi so‘z va ismlar birinchi navbatda sinab ko‘riladi; harflarni raqamga almashtirish (a → @, o → 0) ham yordam bermaydi.');if(a.year)sg.push('Tug‘ilgan yil yoki sanani ishlatmang — ular oson topiladi.');
 if(a.bits<60)sg.push('Eng osoni: «Tasodifiy parol» yoki «Esda qoladigan ibora» bo‘limida yangisini yarating.');
 sg.push('Har bir sayt uchun alohida parol ishlating va imkon bo‘lsa ikki bosqichli tasdiqlashni yoqing.');
 $('pw-c-sug').innerHTML=sg.map(s=>`<li>${esc(s)}</li>`).join('');
 $('pw-c-sp').innerHTML='<tr><th>Ssenariy</th><th class="n">O‘rtacha vaqt</th></tr>'+SPEEDS.map(([v,l])=>`<tr class="${v==st.speed?'sel':''}"><td class="small">${l}</td><td class="n small" style="white-space:normal">${esc(crack(a.bits,v))}</td></tr>`).join('')}

function setMode(m){st.mode=m;save();$$('#pw-tabs button',el).forEach(b=>{const on=b.dataset.m==m;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
 ['rand','phrase','pin','check'].forEach(k=>$('pw-p-'+k).hidden=k!=m);
 if(m=='rand'&&!cur.rand.length)genR();if(m=='phrase'&&!cur.phrase.length)genW();if(m=='pin'&&!cur.pin.length)genP();if(m=='check')check()}
function rerenderLists(){$('pw-r-list').innerHTML=cur.rand.length?listHTML(cur.rand,'rand'):$('pw-r-list').innerHTML;$('pw-w-list').innerHTML=listHTML(cur.phrase,'phrase');$('pw-p-list').innerHTML=listHTML(cur.pin,'pin');renderHist()}
function syncLen(v){st.r.len=clamp(v,4,128,16);$('pw-len').value=st.r.len;$('pw-lenb').textContent=st.r.len;save();genR()}

function bind(){
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!el.contains(b))return;const id=b.id;
  if(b.dataset.m){setMode(b.dataset.m);return}
  if(b.dataset.cp){const[src,i]=b.dataset.cp.split(':');const arr=src=='hist'?hist:cur[src];const v=arr&&arr[+i];if(v){copy(v,b);if(src!='hist')addHist([v])}return}
  if(b.dataset.pre){const pr=PRESETS[b.dataset.pre];Object.assign(st.r,{excl:'',sym:SYM_DEF},pr[1]);save();
   $('pw-len').value=$('pw-lenn').value=st.r.len;$('pw-lenb').textContent=st.r.len;$('pw-sym').value=st.r.sym;$('pw-excl').value=st.r.excl;
   $$('#pw-p-rand input[data-o]',el).forEach(c=>c.checked=!!st.r[c.dataset.o]);genR(true);toast(pr[0]+' sozlamasi qo‘llandi');return}
  if(id=='pw-gen'){genR(true);return}if(id=='pw-wgen'){genW(true);return}if(id=='pw-pgen'){genP(true);return}
  if(id=='pw-cpa'){if(cur.rand.length){copy(cur.rand.join('\n'),b);addHist(cur.rand)}return}
  if(id=='pw-wcpa'){if(cur.phrase.length){copy(cur.phrase.join('\n'),b);addHist(cur.phrase)}return}
  if(id=='pw-pcpa'){if(cur.pin.length){copy(cur.pin.join('\n'),b);addHist(cur.pin)}return}
  if(id=='pw-symr'){st.r.sym=SYM_DEF;$('pw-sym').value=SYM_DEF;save();genR();return}
  if(id=='pw-hide'){st.hide=!st.hide;save();b.textContent=st.hide?'Ko‘rsatish':'Yashirish';b.setAttribute('aria-pressed',st.hide);rerenderLists();return}
  if(id=='pw-shw'){const i=$('pw-chi');const show=i.type=='password';i.type=show?'text':'password';b.textContent=show?'Yashirish':'Ko‘rsatish';b.setAttribute('aria-pressed',show);return}
  if(id=='pw-hc'){hist=[];renderHist();toast('Tarix tozalandi');return}
 });
 el.addEventListener('input',e=>{const t=e.target,id=t.id;
  if(id=='pw-len'){$('pw-lenn').value=t.value;syncLen(t.value);return}
  if(id=='pw-lenn'){const v=+t.value;if(v>=4&&v<=128){$('pw-len').value=v;syncLen(v)}return}
  if(id=='pw-sym'){st.r.sym=t.value;save();genR();return}
  if(id=='pw-excl'){st.r.excl=t.value;save();genR();return}
  if(id=='pw-wn'){st.w.n=clamp(t.value,3,10,4);$('pw-wnb').textContent=st.w.n;save();genW();return}
  if(id=='pw-pl'){st.p.len=clamp(t.value,4,12,6);$('pw-plb').textContent=st.p.len;save();genP();return}
  if(id=='pw-chi'){check();return}
 });
 el.addEventListener('change',e=>{const t=e.target,id=t.id;
  if(t.dataset.o){st.r[t.dataset.o]=t.checked;save();genR();return}
  if(id=='pw-lenn'){syncLen(t.value);$('pw-lenn').value=st.r.len;return}
  if(id=='pw-cnt'){st.r.cnt=clamp(t.value,1,50,5);save();genR();return}
  if(id=='pw-wsep'){st.w.sep=t.value;save();genW();return}
  if(id=='pw-wcap'){st.w.capm=t.value;save();genW();return}
  if(id=='pw-wnum'){st.w.num=t.checked;save();genW();return}
  if(id=='pw-wsym'){st.w.sym=t.checked;save();genW();return}
  if(id=='pw-wcnt'){st.w.cnt=clamp(t.value,1,20,5);save();genW();return}
  if(id=='pw-pav'){st.p.avoid=t.checked;save();genP();return}
  if(id=='pw-pcnt'){st.p.cnt=clamp(t.value,1,20,5);save();genP();return}
  if(id=='pw-speed'){st.speed=+t.value;save();if(cur.rand.length)meter('pw-r',entRand(st.r));if(cur.phrase.length)meter('pw-w',entPhrase(st.w),` · ${st.w.n} so‘z`);if(cur.pin.length)genP();check();return}
 });
}

FI.app('parol',{
 init(e){el=e;buildHTML();bind();renderHist();setMode(st.mode)},
 onHide(){const i=$('pw-chi');if(i){i.type='password';const b=$('pw-shw');if(b){b.textContent='Ko‘rsatish';b.setAttribute('aria-pressed','false')}}},
 summary(){const s=S.get(KEY,null)||{};const r=Object.assign({},DEF.r,s.r||{});const b=entRand(r);
  return{value:r.len+' belgi',label:'Tasodifiy parol · ≈'+Math.round(b)+' bit, '+level(b)[0].toLowerCase()}}
});
})();
