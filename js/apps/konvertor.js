/* ====== Konvertor — birliklar, valyuta, son tizimlari, Rim raqamlari ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,num,pnum,uid,cap,PAL,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const KEY='konv2';

/* ---- birlik turlari: f — chiziqli (asos = v·f), a/b — affin (asos = v·a + b), k — teskari (asos = k / v) ---- */
const L=(id,n,f,s)=>({id,n,f,s});
const A=(id,n,a,b)=>({id,n,a,b});
const I=(id,n,k)=>({id,n,k});
const PI=Math.PI;
const CATS=[
 {id:'len',n:'Uzunlik',def:['km','m','1'],u:[
  L('nm','nanometr',1e-9),L('mkm','mikrometr',1e-6),L('mm','millimetr',.001),L('sm','santimetr',.01),L('dm','detsimetr',.1),L('m','metr',1),L('km','kilometr',1000),
  L('in','dyuym',.0254),L('ft','fut',.3048),L('yd','yard',.9144),L('mi','mil (quruqlik)',1609.344),L('nmi','dengiz mili',1852),
  L('ab','astronomik birlik',149597870700),L('yy','yorug‘lik yili',9460730472580800)]},
 {id:'mass',n:'Og‘irlik',def:['kg','lb','1'],u:[
  L('mg','milligramm',1e-6),L('g','gramm',.001),L('kg','kilogramm',1),L('ts','sentner',100),L('t','tonna',1000),
  L('ct','karat',.0002),L('oz','unsiya',.028349523125),L('lb','funt',.45359237),L('st','stoun',6.35029318),L('pud','pud',16.3804964),L('ust','qisqa tonna (AQSh)',907.18474),L('ukt','uzun tonna (Britaniya)',1016.0469088)]},
 {id:'area',n:'Maydon',def:['sotix','m²','6'],u:[
  L('mm²','kvadrat millimetr',1e-6),L('sm²','kvadrat santimetr',1e-4),L('m²','kvadrat metr',1),L('sotix','sotix (ar, 100 m²)',100),L('ga','gektar',1e4),L('km²','kvadrat kilometr',1e6),
  L('in²','kvadrat dyuym',.00064516),L('ft²','kvadrat fut',.09290304),L('yd²','kvadrat yard',.83612736),L('akr','akr',4046.8564224),L('mi²','kvadrat mil',2589988.110336)]},
 {id:'vol',n:'Hajm',def:['l','stakan','1'],u:[
  L('ml','millilitr',.001),L('sm³','kub santimetr',.001),L('dl','detsilitr',.1),L('l','litr',1),L('m³','kub metr',1000),
  L('ch.q.','choy qoshiq (5 ml)',.005),L('o.q.','osh qoshiq (15 ml)',.015),L('stakan','stakan (250 ml)',.25),L('cup','chashka (AQSh, cup)',.2365882365),
  L('fl oz US','suyuq unsiya (AQSh)',.0295735295625),L('fl oz UK','suyuq unsiya (Britaniya)',.0284130625),
  L('pt US','pint (AQSh)',.473176473),L('pt UK','pint (Britaniya)',.56826125),L('qt US','kvarta (AQSh)',.946352946),
  L('gal US','gallon (AQSh)',3.785411784),L('gal UK','gallon (Britaniya)',4.54609),L('bbl','barrel (neft)',158.987294928),
  L('in³','kub dyuym',.016387064),L('ft³','kub fut',28.316846592)]},
 {id:'temp',n:'Harorat',def:['°C','°F','36,6'],u:[
  A('°C','Selsiy',1,273.15),A('°F','Farengeyt',5/9,273.15-32*5/9),A('K','Kelvin',1,0),A('°R','Renkin',5/9,0),A('°Ré','Reomyur',1.25,273.15)]},
 {id:'speed',n:'Tezlik',def:['km/soat','m/s','60'],u:[
  L('m/s','metr/soniya',1),L('km/soat','kilometr/soat',1/3.6),L('km/s','kilometr/soniya',1000),L('mil/soat','mil/soat',.44704),L('fut/s','fut/soniya',.3048),
  L('uzel','uzel (dengiz mili/soat)',1852/3600),L('Mach','Max (dengiz sathida, 340,3 m/s)',340.29),L('c','yorug‘lik tezligi',299792458)]},
 {id:'time',n:'Vaqt',def:['soat','daq','2'],u:[
  L('ns','nanosoniya',1e-9),L('mks','mikrosoniya',1e-6),L('ms','millisoniya',.001),L('s','soniya',1),L('daq','daqiqa',60),L('soat','soat',3600),
  L('kun','kun',86400),L('hafta','hafta',604800),L('oy','oy (o‘rtacha)',2629746),L('yil','yil (365,2425 kun)',31556952),L('o‘n yil','o‘n yillik',315569520),L('asr','asr',3155695200)]},
 {id:'data',n:'Ma’lumot hajmi',def:['GB','MB','1'],u:[
  L('bit','bit',1),L('B','bayt',8),L('kbit','kilobit',1e3),L('Mbit','megabit',1e6),L('Gbit','gigabit',1e9),
  L('KB','kilobayt (1000)',8e3),L('MB','megabayt',8e6),L('GB','gigabayt',8e9),L('TB','terabayt',8e12),L('PB','petabayt',8e15),
  L('KiB','kibibayt (1024)',8192),L('MiB','mebibayt',8388608),L('GiB','gibibayt',8589934592),L('TiB','tebibayt',8796093022208),L('PiB','pebibayt',9007199254740992)]},
 {id:'press',n:'Bosim',def:['atm','bar','1'],u:[
  L('Pa','paskal',1),L('hPa','gektopaskal',100),L('kPa','kilopaskal',1e3),L('MPa','megapaskal',1e6),L('bar','bar',1e5),L('mbar','millibar',100),
  L('atm','fizik atmosfera',101325),L('kgf/sm²','texnik atmosfera (kgf/sm²)',98066.5),L('mm sim. ust.','simob ustuni millimetri',133.322387415),L('Torr','torr',101325/760),
  L('dyuym sim. ust.','simob ustuni dyuymi',3386.389),L('psi','funt/kvadrat dyuym (psi)',6894.757293168)]},
 {id:'energy',n:'Energiya',def:['kkal','kJ','100'],u:[
  L('J','joul',1),L('kJ','kilojoul',1e3),L('MJ','megajoul',1e6),L('kal','kaloriya',4.184),L('kkal','kilokaloriya',4184),
  L('Wh','vatt-soat',3600),L('kWh','kilovatt-soat',3.6e6),L('eV','elektronvolt',1.602176634e-19),L('BTU','Britaniya issiqlik birligi',1055.05585262),L('ft·lbf','fut-funt kuch',1.3558179483),L('erg','erg',1e-7)]},
 {id:'power',n:'Quvvat',def:['o.k.','kW','150'],u:[
  L('mW','millivatt',.001),L('W','vatt',1),L('kW','kilovatt',1e3),L('MW','megavatt',1e6),L('o.k.','ot kuchi (metrik)',735.49875),L('hp','ot kuchi (mexanik, hp)',745.69987158227),
  L('kkal/soat','kilokaloriya/soat',1.163),L('BTU/soat','BTU/soat',.29307107)]},
 {id:'fuel',n:'Yoqilg‘i sarfi',def:['l/100km','km/l','8'],u:[
  I('l/100km','litr / 100 km',100),L('km/l','km / litr',1),L('mpg US','mil / gallon (AQSh)',1.609344/3.785411784),L('mpg UK','mil / gallon (Britaniya)',1.609344/4.54609),
  I('gal/100mi','gallon (AQSh) / 100 mil',160.9344/3.785411784)]},
 {id:'angle',n:'Burchak',def:['°','rad','90'],u:[
  L('°','gradus',1),L('rad','radian',180/PI),L('mrad','milliradian',.18/PI),L('gon','grad (gon)',.9),L('′','yoy daqiqasi',1/60),L('″','yoy soniyasi',1/3600),L('ayl.','to‘liq aylanish',360)]},
 {id:'cur',n:'Valyuta',def:['USD','UZS','100']},
 {id:'base',n:'Son tizimlari',special:true},
 {id:'rom',n:'Rim raqamlari',special:true}
];
const CAT=Object.fromEntries(CATS.map(c=>[c.id,c]));
const DEFRATES=[['USD','AQSh dollari',12050],['EUR','Yevro',13950],['RUB','Rossiya rubli',150],['KZT','Qozog‘iston tengesi',23.5],['GBP','Angliya funt sterlingi',16000],
 ['CNY','Xitoy yuani',1690],['TRY','Turk lirasi',290],['KRW','Janubiy Koreya voni',8.4],['AED','BAA dirhami',3280],['JPY','Yapon iyenasi',79],['KGS','Qirg‘iz somi',138],['TJS','Tojik somonisi',1300]]
 .map(([c,n,r])=>({c,n,r}));

/* ---- holat + v1 ko‘chirish ---- */
let st=S.get(KEY,null);
if(!st||typeof st!='object'){
 st={cat:'len',vals:{},pairs:{},prec:'auto',rates:DEFRATES.map(r=>({...r})),ratesAt:null,favs:[],hist:[],nb:{v:'2026',b:10,n:36,up:true},rom:'2026'};
 const r1=S.get('rates',null);
 if(r1&&typeof r1=='object'){Object.keys(r1).forEach(k=>{const v=+r1[k];if(!(v>0))return;const e=st.rates.find(r=>r.c==k);if(e)e.r=v;else st.rates.push({c:k,n:k,r:v})})}
 const kt=S.get('ktype',null);const mp={'Uzunlik':'len','Og‘irlik':'mass','Maydon':'area','Hajm':'vol','Harorat':'temp','Valyuta':'cur'};
 if(kt&&mp[kt])st.cat=mp[kt];
 S.set(KEY,st);
}
st.vals=st.vals||{};st.pairs=st.pairs||{};st.favs=st.favs||[];st.hist=st.hist||[];st.nb=st.nb||{v:'2026',b:10,n:36,up:true};if(st.rom==null)st.rom='2026';
if(!Array.isArray(st.rates)||!st.rates.length)st.rates=DEFRATES.map(r=>({...r}));
if(!CAT[st.cat])st.cat='len';
if(st.prec==null)st.prec='auto';
const save=()=>S.set(KEY,st);

/* ---- sof mantiq ---- */
function units(cid){if(cid=='cur')return[{id:'UZS',n:'O‘zbek so‘mi',f:1,s:'so‘m'}].concat(st.rates.map(r=>({id:r.c,n:r.n,f:+r.r||NaN})));return(CAT[cid]&&CAT[cid].u)||[]}
const sym=u=>u.s||u.id;
const toBase=(u,v)=>u.f!=null?v*u.f:u.a!=null?v*u.a+u.b:u.k/v;
const fromBase=(u,b)=>u.f!=null?b/u.f:u.a!=null?(b-u.b)/u.a:u.k/b;
const conv=(f,t,v)=>fromBase(t,toBase(f,v));
const SUP={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','-':'⁻','+':''};
function group(s,sep){let neg=false;if(s[0]=='-'){neg=true;s=s.slice(1)}let[i,f]=s.split('.');i=i.replace(/\B(?=(\d{3})+(?!\d))/g,sep==null?' ':sep);return(neg?'−':'')+i+(f?','+f:'')}
function fmtN(x,p,sep){if(x==null||typeof x!='number'||!isFinite(x))return'—';if(p==null)p=st.prec;const a=Math.abs(x);
 if(p==='auto'){if(x===0)return'0';if(a>=1e15||a<1e-9){let[m,e]=x.toExponential(6).split('e');m=m.replace(/\.?0+$/,'');return(m[0]=='-'?'−'+m.slice(1):m).replace('.',',')+'×10'+e.replace(/./g,c=>SUP[c])}
  const d=Math.min(20,Math.max(0,9-Math.floor(Math.log10(a))));let s=x.toFixed(d);if(s.includes('.'))s=s.replace(/0+$/,'').replace(/\.$/,'');if(s=='-0')s='0';return group(s,sep)}
 if(a>=1e21)return fmtN(x,'auto',sep);let s=x.toFixed(+p);if(/^-0(\.0*)?$/.test(s))s=s.slice(1);return group(s,sep)}
/* oddiy ifoda: 12*3+5, (2+3)^2, 50% */
function evalExpr(src){let s=String(src).replace(/[\s  ]/g,'').replace(/,/g,'.').replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');
 if(!s)return NaN;if(!/^[0-9.+\-*/^()%eE]+$/.test(s))return NaN;let i=0;
 const peek=()=>s[i];
 function numb(){const m=/^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(s.slice(i));if(!m)throw 0;i+=m[0].length;let v=parseFloat(m[0]);if(peek()=='%'){i++;v/=100}return v}
 function atom(){if(peek()=='('){i++;const v=add();if(peek()!=')')throw 0;i++;return v}if(peek()=='-'){i++;return-atom()}if(peek()=='+'){i++;return atom()}return numb()}
 function pow(){const b=atom();if(peek()=='^'){i++;return Math.pow(b,unary())}return b}
 function unary(){if(peek()=='-'){i++;return-unary()}if(peek()=='+'){i++;return unary()}return pow()}
 function mul(){let v=unary();while(peek()=='*'||peek()=='/'){const o=s[i++];const r=unary();v=o=='*'?v*r:v/r}return v}
 function add(){let v=mul();while(peek()=='+'||peek()=='-'){const o=s[i++];const r=mul();v=o=='+'?v+r:v-r}return v}
 try{const v=add();if(i!=s.length)return NaN;return v}catch(e){return NaN}}
function frac(m){for(let d=1;d<=9;d++){const n=Math.round(m*d);if(n&&Math.abs(n/d-m)<1e-12)return d==1?String(n):n+'/'+d}return fmtN(m,'auto')}
function formula(f,t){
 if(f.id==t.id)return'';
 if(f.f!=null&&t.f!=null)return`1 ${sym(f)} = ${fmtN(f.f/t.f,'auto')} ${sym(t)}  ·  1 ${sym(t)} = ${fmtN(t.f/f.f,'auto')} ${sym(f)}`;
 if(f.a!=null&&t.a!=null){const m=f.a/t.a,c=(f.b-t.b)/t.a,c1=(t.b-f.b)/f.a;const one=Math.abs(m-1)<1e-12;const nice=x=>Math.abs(x*100-Math.round(x*100))<1e-7;
  const pm=x=>(x>0?' + ':' − ')+fmtN(Math.abs(x),'auto');
  if(one)return Math.abs(c)<1e-9?`${sym(t)} = ${sym(f)}`:`${sym(t)} = ${sym(f)}${pm(c)}`;
  if(Math.abs(c)<1e-9)return`${sym(t)} = ${sym(f)} × ${frac(m)}`;
  if(nice(c)||!nice(c1))return`${sym(t)} = ${sym(f)} × ${frac(m)}${pm(c)}`;
  return`${sym(t)} = (${sym(f)}${pm(-c1)}) × ${frac(m)}`}
 if(f.k!=null&&t.k!=null)return`1 ${sym(f)} = ${fmtN(t.k/f.k,'auto')} ${sym(t)}`;
 if(f.k!=null)return`${sym(t)} = ${fmtN(f.k/t.f,'auto')} ÷ ${sym(f)}`;
 if(t.k!=null)return`${sym(t)} = ${fmtN(t.k/f.f,'auto')} ÷ ${sym(f)}`;
 return''}
/* son tizimlari */
const DIG='0123456789abcdefghijklmnopqrstuvwxyz';
function parseBig(s,b){s=String(s).trim().replace(/[\s_ ]/g,'');let neg=false;if(s[0]=='-'||s[0]=='−'){neg=true;s=s.slice(1)}
 if(b==16)s=s.replace(/^0x/i,'');else if(b==2)s=s.replace(/^0b/i,'');else if(b==8)s=s.replace(/^0o/i,'');
 if(!s)return null;const B=BigInt(b);let r=0n;for(const ch of s.toLowerCase()){const d=DIG.indexOf(ch);if(d<0||d>=b)return undefined;r=r*B+BigInt(d)}return neg?-r:r}
function bigTo(n,b,up){let s=(n<0n?-n:n).toString(b);if(up)s=s.toUpperCase();return(n<0n?'-':'')+s}
/* Rim raqamlari */
const RN=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
function toRoman(n){if(!Number.isInteger(n)||n<1||n>3999)return null;let s='';const parts=[];for(const[v,r]of RN)while(n>=v){s+=r;n-=v;parts.push(r)}return{s,parts}}
const RV={I:1,V:5,X:10,L:50,C:100,D:500,M:1000};
function fromRoman(s){s=String(s).trim().toUpperCase();if(!s||/[^IVXLCDM]/.test(s))return null;let t=0;for(let i=0;i<s.length;i++){const v=RV[s[i]],nx=RV[s[i+1]]||0;t+=v<nx?-v:v}
 const strict=/^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(s);return{n:t,strict}}
FI._konvTest={units,conv,fmtN,evalExpr,formula,parseBig,bigTo,toRoman,fromRoman,CAT};

/* ---- UI ---- */
let el;
const CSS=`<style>
#konvertor .kv-cats{margin-bottom:16px}
#konvertor .kv-form{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1.4fr) auto minmax(0,1.4fr) minmax(0,.8fr);gap:10px;align-items:end}
#konvertor .kv-sw{width:48px;padding:0;font-size:20px}
#konvertor .kv-res{margin-top:14px}
#konvertor .kv-big{font:700 clamp(28px,5.4vw,54px)/1.1 Geist,system-ui,sans-serif;letter-spacing:-.02em;overflow-wrap:anywhere;font-variant-numeric:tabular-nums;margin:4px 0}
#konvertor .kv-big small{font-size:.45em;color:var(--mut);font-weight:600;margin-left:6px}
#konvertor .kv-cols{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:24px}
#konvertor #kv-all tr[data-u]{cursor:pointer}
#konvertor #kv-all tr[data-u]:hover td{background:var(--soft)}
#konvertor #kv-all td.n{white-space:normal;overflow-wrap:anywhere}
#konvertor .kv-hist li{gap:6px}
#konvertor .kv-hist button.h{flex:1;text-align:left;background:transparent;color:var(--ink);font-weight:500;padding:6px 4px;white-space:normal;overflow-wrap:anywhere;min-height:44px}
#konvertor .kv-hist button.h:hover{background:var(--soft)}
#konvertor .kv-hist small{color:var(--mut);display:block;font-weight:400;font-size:12px}
#konvertor .kv-rates input{min-height:40px;padding:6px 10px}
#konvertor .kv-rates td{padding:4px 6px}
#konvertor .kv-bf{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px}
#konvertor .kv-bf label,#konvertor .kv-fcol{font-weight:600;color:var(--ink)}
#konvertor .kv-fcol{display:flex;flex-direction:column;gap:4px;font-size:14px}
#konvertor .kv-bf input{font-family:'Geist Mono',ui-monospace,monospace}
#konvertor .kv-bf .bad-in{border-color:var(--bad)!important}
#konvertor .kv-in{display:flex;gap:6px}
#konvertor .kv-in input{flex:1}
#konvertor .kv-rbig{font:700 clamp(30px,6vw,60px)/1.1 Geist,system-ui,sans-serif;letter-spacing:.02em;overflow-wrap:anywhere}
#konvertor .kv-parts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
#konvertor .mono-wrap{font-family:'Geist Mono',ui-monospace,monospace;overflow-wrap:anywhere;word-break:break-all}
@media(max-width:820px){#konvertor .kv-form{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)}#konvertor .kv-val,#konvertor .kv-pr{grid-column:1/-1}#konvertor .kv-cols{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){#konvertor .kv-cats{flex-wrap:nowrap;overflow-x:auto;padding-bottom:6px;scrollbar-width:thin}#konvertor .kv-cats .chip{flex:none}}
@media(max-width:480px){#konvertor .kv-form{grid-template-columns:minmax(0,1fr)}#konvertor .kv-sw{justify-self:center;transform:rotate(90deg)}}
</style>`;

function buildHTML(){
 const precOpts='<option value="auto">Avto</option>'+Array.from({length:11},(_,i)=>`<option value="${i}">${i} xona</option>`).join('');
 el.innerHTML=CSS+`<div class="head"><div><h2>Konvertor</h2><p class="sub">Birliklar, valyuta, son tizimlari va Rim raqamlari. Qiymat o‘rniga ifoda ham yozsa bo‘ladi: <span class="mono">12*3+5</span>, <span class="mono">(2+3)^2</span>.</p></div></div>
 <div class="chips kv-cats" id="kv-cats" role="tablist" aria-label="Toifalar">${CATS.map(c=>`<button class="chip" role="tab" data-cat="${c.id}">${esc(c.n)}</button>`).join('')}</div>
 <div id="kv-unit">
  <div class="kv-form">
   <label class="f kv-val">Qiymat<input id="kv-v" inputmode="decimal" autocomplete="off" spellcheck="false"></label>
   <label class="f">Qaysi birlikdan<select id="kv-f"></select></label>
   <button class="ghost kv-sw" id="kv-sw" type="button" aria-label="Birliklarni almashtirish" title="Almashtirish">⇄</button>
   <label class="f">Qaysi birlikka<select id="kv-t"></select></label>
   <label class="f kv-pr">Aniqlik<select id="kv-p">${precOpts}</select></label>
  </div>
  <div class="card kv-res" aria-live="polite">
   <div class="small muted" id="kv-exp"></div>
   <div class="kv-big" id="kv-r">—</div>
   <div class="small mono-wrap" id="kv-fx"></div>
   <div class="row" style="margin-top:12px"><button class="sm" id="kv-cp" type="button">Nusxa olish</button><button class="ghost sm" id="kv-cpf" type="button">To‘liq ifodani nusxalash</button><button class="ghost sm" id="kv-fav" type="button" aria-pressed="false">Sevimlilarga qo‘shish</button></div>
   <p class="tiny" id="kv-note" style="margin:8px 0 0"></p>
  </div>
  <div id="kv-cur" hidden>
   <h3>Valyuta kurslari <span class="tag acc">taxminiy — o‘zingiz yangilang</span></h3>
   <p class="small muted" style="margin:0 0 8px">Internetga ulanmasdan ishlaydi, shuning uchun kurslar avtomatik yangilanmaydi. Bugungi kursni bank yoki Markaziy bank saytidan ko‘rib, quyida kiriting. Oxirgi yangilangan: <b id="kv-rd"></b></p>
   <div class="scroll"><table class="kv-rates" id="kv-rt"></table></div>
   <div class="row" style="margin-top:10px"><button class="sm" id="kv-ra" type="button">Valyuta qo‘shish</button><button class="ghost sm" id="kv-rn" type="button">Bugun yangiladim</button><button class="danger sm" id="kv-rr" type="button">Standart kurslarni tiklash</button></div>
  </div>
  <div class="kv-cols">
   <div><h3>Barcha birliklarda</h3><p class="tiny muted" style="margin:-4px 0 6px">Qatorni bosing — u natija birligi bo‘ladi.</p><div class="scroll"><table id="kv-all"></table></div></div>
   <div>
    <h3>Sevimli juftliklar</h3><div class="chips" id="kv-favs"></div>
    <div class="row between" style="margin-top:14px"><h3 style="margin:8px 0">So‘nggi hisoblar</h3><button class="ghost sm" id="kv-hc" type="button">Tozalash</button></div>
    <ul class="list kv-hist" id="kv-hist"></ul>
   </div>
  </div>
 </div>
 <div id="kv-base" hidden>
  <p class="small muted" style="margin:0 0 12px">Istalgan maydonga yozing — qolganlari darhol yangilanadi. Faqat butun sonlar (manfiy ham bo‘ladi), uzunligi cheklanmagan. <span class="mono">0x</span>, <span class="mono">0b</span>, <span class="mono">0o</span> prefikslari va bo‘sh joylar qabul qilinadi.</p>
  <div class="kv-bf">
   <label class="f">Ikkilik (2)<div class="kv-in"><input id="kv-b2" data-b="2" autocomplete="off" spellcheck="false"><button class="ghost sm" data-cpb="kv-b2" type="button">Nusxa</button></div></label>
   <label class="f">Sakkizlik (8)<div class="kv-in"><input id="kv-b8" data-b="8" autocomplete="off" spellcheck="false"><button class="ghost sm" data-cpb="kv-b8" type="button">Nusxa</button></div></label>
   <label class="f">O‘nlik (10)<div class="kv-in"><input id="kv-b10" data-b="10" inputmode="numeric" autocomplete="off" spellcheck="false"><button class="ghost sm" data-cpb="kv-b10" type="button">Nusxa</button></div></label>
   <label class="f">O‘n oltilik (16)<div class="kv-in"><input id="kv-b16" data-b="16" autocomplete="off" spellcheck="false"><button class="ghost sm" data-cpb="kv-b16" type="button">Nusxa</button></div></label>
   <div class="kv-fcol"><span>Ixtiyoriy asos (2–36)</span><div class="kv-in"><input id="kv-bn" type="number" min="2" max="36" inputmode="numeric" aria-label="Asos" style="flex:0 0 76px"><input id="kv-bc" data-b="c" autocomplete="off" spellcheck="false" aria-label="Ixtiyoriy asosdagi qiymat"><button class="ghost sm" data-cpb="kv-bc" type="button">Nusxa</button></div></div>
  </div>
  <div class="row" style="margin-top:10px"><label class="ck"><input type="checkbox" id="kv-bup"> Harflarni katta yozish (A–Z)</label><span class="small bad" id="kv-berr" role="alert"></span></div>
  <div class="grid" id="kv-binfo" style="margin-top:8px"></div>
  <details><summary>Barcha asoslarda (2–36)</summary><div class="scroll"><table id="kv-ball"></table></div></details>
 </div>
 <div id="kv-rom" hidden>
  <div class="grid g2">
   <label class="f">Arab raqami (1–3999)<input id="kv-ra1" inputmode="numeric" autocomplete="off"></label>
   <label class="f">Rim raqami<input id="kv-rr1" autocomplete="off" spellcheck="false" style="text-transform:uppercase"></label>
  </div>
  <div class="card" style="margin-top:14px"><div class="small muted" id="kv-rlab"></div><div class="kv-rbig" id="kv-rres">—</div><div class="kv-parts" id="kv-rparts"></div><p class="small" id="kv-rmsg" style="margin:8px 0 0"></p><div class="row" style="margin-top:10px"><button class="sm" id="kv-rcp" type="button">Nusxa olish</button></div></div>
  <h3>Belgilar</h3><div class="scroll"><table><tr>${['I','V','X','L','C','D','M'].map(x=>`<th class="n">${x}</th>`).join('')}</tr><tr>${[1,5,10,50,100,500,1000].map(x=>`<td class="n">${num(x)}</td>`).join('')}</tr></table></div>
  <p class="small muted">Ayirish qoidasi: kichik belgi kattasidan oldin kelsa ayiriladi — IV = 4, IX = 9, XL = 40, XC = 90, CD = 400, CM = 900. Bitta belgi ketma-ket ko‘pi bilan 3 marta yoziladi.</p>
 </div>`;
}

let lastRes=null;
function curPair(){const c=st.cat,us=units(c);let p=st.pairs[c];const ids=us.map(u=>u.id);const d=CAT[c].def;
 if(!p||!ids.includes(p.f)||!ids.includes(p.t)){p={f:ids.includes(d[0])?d[0]:ids[0],t:ids.includes(d[1])?d[1]:(ids[1]||ids[0])};st.pairs[c]=p}return p}
const curVal=()=>st.vals[st.cat]!=null?st.vals[st.cat]:CAT[st.cat].def[2];

function renderCat(){const c=st.cat;
 $$('#kv-cats .chip',el).forEach(b=>{const on=b.dataset.cat==c;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
 const sp=CAT[c].special;$('kv-unit').hidden=!!sp;$('kv-base').hidden=c!='base';$('kv-rom').hidden=c!='rom';
 if(c=='base'){renderBase();return}if(c=='rom'){renderRom();return}
 $('kv-cur').hidden=c!='cur';
 const us=units(c),p=curPair();const opts=us.map(u=>`<option value="${esc(u.id)}">${esc(cap(u.n))} (${esc(sym(u))})</option>`).join('');
 $('kv-f').innerHTML=opts;$('kv-t').innerHTML=opts;$('kv-f').value=p.f;$('kv-t').value=p.t;
 $('kv-v').value=curVal();$('kv-p').value=String(st.prec);
 if(c=='cur')renderRates();
 calc(true);renderFavs();renderHist()}

function calc(silent){const c=st.cat;if(CAT[c].special)return;const us=units(c),p=curPair();const f=us.find(u=>u.id==p.f),t=us.find(u=>u.id==p.t);
 const raw=$('kv-v').value;const v=evalExpr(raw);const isExpr=/[+*/^()%×÷]|\d\s*[-−]\s*\d/.test(raw.replace(/^\s*[-−]/,''))&&isFinite(v);
 let note='';
 if(c=='cur')note='Kurslar taxminiy: valyuta kurslari har kuni o‘zgaradi — quyidagi jadvalda o‘zingiz yangilang.';
 if(c=='temp'&&isFinite(v)&&f){const k=toBase(f,v);if(k<0)note='Diqqat: bu absolyut noldan (−273,15 °C) past — fizik jihatdan mumkin emas.'}
 if(c=='fuel')note='Yoqilg‘i sarfi teskari bog‘liq: l/100 km kamaysa, km/l ortadi. Shuning uchun nisbat emas, formula ko‘rsatiladi.';
 if(c=='vol')note='Stakan — 250 ml (o‘zbek oshxonasidagi odatiy stakan), choy qoshiq — 5 ml, osh qoshiq — 15 ml.';
 $('kv-note').textContent=note;$('kv-note').className='tiny '+(c=='cur'||/Diqqat/.test(note)?'warn':'muted');
 if(!f||!t||!raw.trim()||!isFinite(v)){$('kv-r').innerHTML=raw.trim()?'<span class="bad" style="font-size:.5em">Qiymatni tushunmadim</span>':'—';$('kv-exp').textContent='';$('kv-fx').textContent=f&&t?formula(f,t):'';lastRes=null;renderAll(NaN);return}
 const r=conv(f,t,v);lastRes={c,v,f:f.id,t:t.id,r,txt:fmtN(r),fs:sym(f),ts:sym(t)};
 $('kv-r').innerHTML=esc(fmtN(r))+`<small>${esc(sym(t))}</small>`;
 $('kv-exp').textContent=(isExpr?raw.trim()+' = ':'')+fmtN(v,'auto')+' '+f.n+' → '+t.n;
 $('kv-fx').textContent=formula(f,t);
 const fav=st.favs.some(x=>x.c==c&&x.f==f.id&&x.t==t.id);$('kv-fav').textContent=fav?'Sevimlilardan olib tashlash':'Sevimlilarga qo‘shish';$('kv-fav').setAttribute('aria-pressed',fav);
 renderAll(v,f);if(!silent)commitHist()}

function renderAll(v,f){const c=st.cat,us=units(c),p=curPair();
 $('kv-all').innerHTML=`<tr><th>Birlik</th><th class="n">Qiymat</th></tr>`+us.map(u=>{const r=isFinite(v)&&f?conv(f,u,v):NaN;return`<tr data-u="${esc(u.id)}" class="${u.id==p.t?'sel':''}" tabindex="0"><td>${esc(cap(u.n))} <span class="muted small">${esc(sym(u))}</span></td><td class="n mono">${esc(fmtN(r))}</td></tr>`}).join('')}

const commitHist=debounce(()=>{if(!lastRes||lastRes.c!=st.cat||!isFinite(lastRes.r))return;const L0=lastRes;const h=st.hist[0];
 if(h&&h.c==L0.c&&h.f==L0.f&&h.t==L0.t&&h.v==L0.v)return;
 if(h&&h.c==L0.c&&h.f==L0.f&&h.t==L0.t&&Date.now()-h.at<8000)st.hist.shift();
 st.hist.unshift({c:L0.c,v:L0.v,f:L0.f,t:L0.t,fs:L0.fs,ts:L0.ts,r:L0.txt,at:Date.now()});st.hist=st.hist.slice(0,15);save();renderHist()},1400);

function renderHist(){const h=st.hist;$('kv-hc').disabled=!h.length;
 $('kv-hist').innerHTML=h.length?h.map((x,i)=>{const d=new Date(x.at);return`<li><button class="h" data-hi="${i}" type="button">${esc(fmtN(x.v,'auto'))} ${esc(x.fs)} → ${esc(x.r)} ${esc(x.ts)}<small>${esc(CAT[x.c]?CAT[x.c].n:'')} · ${pad(d.getHours())}:${pad(d.getMinutes())}${ds(d)!=today()?' · '+ds(d):''}</small></button></li>`}).join(''):'<li class="muted small">Hali hisob yo‘q. Qiymat kiriting — natija shu yerda saqlanadi.</li>'}
function renderFavs(){const f=st.favs;$('kv-favs').innerHTML=f.length?f.map((x,i)=>`<button class="chip" data-fi="${i}" type="button">${esc(CAT[x.c]?CAT[x.c].n:'')}: ${esc(x.fs||x.f)} → ${esc(x.ts||x.t)}</button>`).join(''):'<span class="muted small">Juftlikni tanlab, «Sevimlilarga qo‘shish» tugmasini bosing.</span>'}

function renderRates(){const rs=st.rates;$('kv-rd').textContent=st.ratesAt?st.ratesAt.split('-').reverse().join('.'):'hali yangilanmagan (namuna kurslar)';
 $('kv-rt').innerHTML=`<tr><th>Kod</th><th>Nomi</th><th class="n">1 birlik = … so‘m</th><th></th></tr>`+rs.map((r,i)=>`<tr><td class="mono"><b>${esc(r.c)}</b></td><td class="small">${esc(r.n)}</td><td><input data-ri="${i}" inputmode="decimal" value="${esc(String(r.r).replace('.',','))}" aria-label="${esc(r.c)} kursi" style="text-align:right"></td><td><button class="x" data-rx="${i}" type="button" aria-label="${esc(r.c)} ni o‘chirish">×</button></td></tr>`).join('')}

/* --- son tizimlari --- */
function renderBase(){const nb=st.nb;$('kv-bn').value=nb.n;$('kv-bup').checked=!!nb.up;const n=parseBig(nb.v,nb.b);fillBase(n,null)}
function fillBase(n,skip){const nb=st.nb;$('kv-berr').textContent='';$$('#kv-base .kv-bf input[data-b]',el).forEach(i=>i.classList.remove('bad-in'));
 const map={'kv-b2':2,'kv-b8':8,'kv-b10':10,'kv-b16':16,'kv-bc':+nb.n};
 for(const id in map){if(id==skip)continue;$(id).value=n==null||n===undefined?'':bigTo(n,map[id],nb.up&&map[id]>10)}
 if(n==null||n===undefined){$('kv-binfo').innerHTML='';$('kv-ball').innerHTML='';return}
 const abs=n<0n?-n:n;const bits=abs==0n?1:abs.toString(2).length;const b2=abs.toString(2);const grp=b2.padStart(Math.ceil(b2.length/4)*4,'0').replace(/(.{4})(?=.)/g,'$1 ');
 const hx=abs.toString(16);const hgrp=hx.padStart(Math.ceil(hx.length/2)*2,'0').replace(/(.{2})(?=.)/g,'$1 ');
 const dg=abs.toString(10).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
 $('kv-binfo').innerHTML=[['Bitlar soni',bits],['Baytlar soni',Math.ceil(bits/8)],['O‘nlik (guruhlangan)',(n<0n?'−':'')+dg],['Ikkilik (4 tadan)',grp],['Baytlar (hex)',nb.up?hgrp.toUpperCase():hgrp]].map(([l,v])=>`<div class="stat"><small>${l}</small><b class="mono-wrap" style="font-size:16px">${esc(String(v))}</b></div>`).join('');
 let rows='<tr><th class="n">Asos</th><th>Qiymat</th></tr>';for(let b=2;b<=36;b++)rows+=`<tr><td class="n">${b}</td><td class="mono-wrap">${esc(bigTo(n,b,nb.up))}</td></tr>`;$('kv-ball').innerHTML=rows}
/* --- Rim --- */
function renderRom(){$('kv-ra1').value=st.rom;romFromArab()}
function romFromArab(){const raw=$('kv-ra1').value.replace(/\s/g,'');const n=+raw;$('kv-rlab').textContent='Rim raqamida';
 if(!raw){$('kv-rres').textContent='—';$('kv-rparts').innerHTML='';$('kv-rmsg').textContent='';$('kv-rr1').value='';return}
 const r=toRoman(n);if(!r){$('kv-rres').textContent='—';$('kv-rparts').innerHTML='';$('kv-rmsg').innerHTML='<span class="bad">Rim raqamlari 1 dan 3999 gacha bo‘lgan butun sonlar uchun.</span>';$('kv-rr1').value='';return}
 $('kv-rres').textContent=r.s;$('kv-rr1').value=r.s;$('kv-rparts').innerHTML=r.parts.map(p=>`<span class="tag">${p} = ${num(RN.find(x=>x[1]==p)[0])}</span>`).join('');$('kv-rmsg').textContent=num(n)+' = '+r.parts.join(' + ')}
function romFromRoman(){const raw=$('kv-rr1').value.trim();$('kv-rlab').textContent='Arab raqamida';
 if(!raw){$('kv-rres').textContent='—';$('kv-rparts').innerHTML='';$('kv-rmsg').textContent='';return}
 const r=fromRoman(raw);if(!r){$('kv-rres').textContent='—';$('kv-rparts').innerHTML='';$('kv-rmsg').innerHTML='<span class="bad">Faqat I, V, X, L, C, D, M belgilari ishlatiladi.</span>';return}
 $('kv-rres').textContent=String(r.n);$('kv-ra1').value=r.n>0?r.n:'';st.rom=String(r.n);save();
 const canon=toRoman(r.n);$('kv-rparts').innerHTML=canon?canon.parts.map(p=>`<span class="tag">${p} = ${num(RN.find(x=>x[1]==p)[0])}</span>`).join(''):'';
 $('kv-rmsg').innerHTML=r.strict?'<span class="ok">To‘g‘ri yozilgan.</span>':canon?`<span class="warn">Nostandart yozuv. To‘g‘ri shakli: <b>${canon.s}</b></span>`:'<span class="bad">Bu son 1–3999 oralig‘idan tashqarida.</span>'}

function setCat(c){if(!CAT[c])return;st.cat=c;save();renderCat()}

function bind(){
 el.addEventListener('click',async e=>{const b=e.target.closest('button,tr[data-u]');if(!b||!el.contains(b))return;
  if(b.dataset.cat){setCat(b.dataset.cat);return}
  if(b.matches('tr[data-u]')){curPair().t=b.dataset.u;$('kv-t').value=b.dataset.u;save();calc();$$('#kv-all tr',el).forEach(r=>r.classList.toggle('sel',r.dataset.u==b.dataset.u));return}
  const id=b.id;
  if(id=='kv-sw'){const p=curPair();[p.f,p.t]=[p.t,p.f];$('kv-f').value=p.f;$('kv-t').value=p.t;save();calc();return}
  if(id=='kv-cp'){if(lastRes)copy(fmtN(lastRes.r,undefined,''),b);return}
  if(id=='kv-cpf'){if(lastRes)copy(`${fmtN(lastRes.v,'auto')} ${lastRes.fs} = ${lastRes.txt} ${lastRes.ts}`.replace(/ /g,' '),b);return}
  if(id=='kv-fav'){const p=curPair(),us=units(st.cat);const i=st.favs.findIndex(x=>x.c==st.cat&&x.f==p.f&&x.t==p.t);
   if(i>=0){st.favs.splice(i,1);toast('Sevimlilardan olib tashlandi')}else{st.favs.unshift({c:st.cat,f:p.f,t:p.t,fs:sym(us.find(u=>u.id==p.f)),ts:sym(us.find(u=>u.id==p.t))});st.favs=st.favs.slice(0,24);toast('Sevimlilarga qo‘shildi')}save();renderFavs();calc(true);return}
  if(b.dataset.fi!=null){const x=st.favs[+b.dataset.fi];if(!x||!CAT[x.c])return;st.cat=x.c;st.pairs[x.c]={f:x.f,t:x.t};save();renderCat();return}
  if(b.dataset.hi!=null){const x=st.hist[+b.dataset.hi];if(!x||!CAT[x.c])return;st.cat=x.c;st.pairs[x.c]={f:x.f,t:x.t};st.vals[x.c]=String(x.v).replace('.',',');save();renderCat();return}
  if(id=='kv-hc'){const old=st.hist;st.hist=[];save();renderHist();toast('Tarix tozalandi',{undo(){st.hist=old;save();renderHist()}});return}
  if(b.dataset.rx!=null){const i=+b.dataset.rx,r=st.rates[i];if(!r)return;if(!await confirmBox(`${r.c} (${r.n}) ro‘yxatdan olib tashlansinmi?`,'O‘chirish',true))return;st.rates.splice(i,1);save();renderCat();return}
  if(id=='kv-ra'){const box=`<div class="stack"><label class="f">Kod (masalan, CHF)<input id="kv-nc" maxlength="8" autocomplete="off" style="text-transform:uppercase"></label><label class="f">Nomi<input id="kv-nn" placeholder="Shveytsariya franki" autocomplete="off"></label><label class="f">1 birlik necha so‘m<input id="kv-nr" inputmode="decimal" autocomplete="off"></label></div>`;
   const res=await modal('Valyuta qo‘shish',box,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Qo‘shish',value:m=>({c:m.querySelector('#kv-nc').value.trim().toUpperCase(),n:m.querySelector('#kv-nn').value.trim(),r:pnum(m.querySelector('#kv-nr').value)})}],{enter:true});
   if(!res)return;if(!/^[A-Z0-9]{2,8}$/.test(res.c)){toast('Kod 2–8 ta lotin harfi yoki raqamdan iborat bo‘lsin');return}if(res.c=='UZS'||st.rates.some(r=>r.c==res.c)){toast('Bu kod allaqachon bor');return}if(!(res.r>0)){toast('Kurs musbat son bo‘lishi kerak');return}
   st.rates.push({c:res.c,n:res.n||res.c,r:res.r});st.ratesAt=today();save();renderCat();toast(res.c+' qo‘shildi');return}
  if(id=='kv-rn'){st.ratesAt=today();save();renderRates();toast('Sana belgilandi');return}
  if(id=='kv-rr'){if(!await confirmBox('Barcha kurslar standart (taxminiy) qiymatlarga qaytariladi, qo‘shgan valyutalaringiz o‘chadi.','Tiklash',true))return;st.rates=DEFRATES.map(r=>({...r}));st.ratesAt=null;save();renderCat();return}
  if(b.dataset.cpb){const v=$(b.dataset.cpb).value;if(v)copy(v,b);return}
  if(id=='kv-rcp'){const t=$('kv-rres').textContent;if(t&&t!='—')copy(t.replace(/\s/g,''),b);return}
 });
 el.addEventListener('keydown',e=>{const tr=e.target.closest&&e.target.closest('tr[data-u]');if(tr&&(e.key=='Enter'||e.key==' ')){e.preventDefault();tr.click()}});
 el.addEventListener('input',e=>{const t=e.target,id=t.id;
  if(id=='kv-v'){st.vals[st.cat]=t.value;save();calc();return}
  if(t.dataset.ri!=null){const r=st.rates[+t.dataset.ri],v=pnum(t.value);if(r&&v>0){r.r=v;st.ratesAt=today();save();$('kv-rd').textContent=st.ratesAt.split('-').reverse().join('.');calc()}return}
  if(t.dataset.b){const b=t.dataset.b=='c'?+st.nb.n:+t.dataset.b;const n=parseBig(t.value,b);
   if(n===undefined){t.classList.add('bad-in');$('kv-berr').textContent=`Bu ${b}-lik sanoq tizimidagi son emas (ruxsat etilgan raqamlar: ${DIG.slice(0,b).toUpperCase().split('').join('')})`;return}
   st.nb.v=t.value;st.nb.b=b;save();fillBase(n,id);return}
  if(id=='kv-bn'){let n=Math.round(+t.value);if(!(n>=2&&n<=36))return;const cur=parseBig(st.nb.v,st.nb.b);st.nb.n=n;save();fillBase(cur===undefined?null:cur,null);return}
  if(id=='kv-ra1'){st.rom=t.value;save();romFromArab();return}
  if(id=='kv-rr1'){romFromRoman();return}
 });
 el.addEventListener('change',e=>{const t=e.target,id=t.id;
  if(id=='kv-f'||id=='kv-t'){const p=curPair();p[id=='kv-f'?'f':'t']=t.value;save();calc();return}
  if(id=='kv-p'){st.prec=t.value;save();calc(true);return}
  if(id=='kv-bup'){st.nb.up=t.checked;save();renderBase();return}
 });
}

FI.app('konvertor',{
 init(e){el=e;buildHTML();bind();renderCat()},
 onShow(){if(el&&st.cat=='cur')renderRates()},
 summary(){const s=S.get(KEY,null);let rates=s&&Array.isArray(s.rates)?s.rates:null;let usd=rates&&rates.find(r=>r.c=='USD');
  if(!usd){const r1=S.get('rates',null);if(r1&&r1.USD)usd={r:r1.USD}}if(!usd)usd=DEFRATES[0];
  return{value:num(Math.round(+usd.r))+' so‘m',label:'1 USD · '+(s&&s.ratesAt?'kurs '+s.ratesAt.split('-').reverse().join('.'):'taxminiy kurs')}}
});
})();
