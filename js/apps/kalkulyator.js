/* ====== Kalkulyator — oddiy, ilmiy, foiz, chegirma va QQS, kasrlar ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,num,pnum,uid,cap,PAL,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const KEY='kalk';
const TABS=[['oddiy','Oddiy'],['ilmiy','Ilmiy'],['foiz','Foiz'],['qqs','Chegirma va QQS'],['kasr','Kasrlar']];

/* ================= sof mantiq: ifoda tahlilchisi (eval ishlatilmaydi) ================= */
function E(msg){const e=new Error(msg);e.calc=true;return e}
const INCOMPLETE='Ifoda to‘liq emas';
/* nomlar: [matn, tur, qiymat] — eng uzunidan boshlab tekshiriladi */
const NAMES=[
 ['sinh⁻¹','fn','asinh'],['cosh⁻¹','fn','acosh'],['tanh⁻¹','fn','atanh'],['sin⁻¹','fn','asin'],['cos⁻¹','fn','acos'],['tan⁻¹','fn','atan'],
 ['asinh','fn','asinh'],['acosh','fn','acosh'],['atanh','fn','atanh'],['asin','fn','asin'],['acos','fn','acos'],['atan','fn','atan'],
 ['sinh','fn','sinh'],['cosh','fn','cosh'],['tanh','fn','tanh'],['sin','fn','sin'],['cos','fn','cos'],['tan','fn','tan'],
 ['log₂','fn','log2'],['log2','fn','log2'],['log','fn','log'],['lg','fn','log'],['ln','fn','ln'],['sqrt','fn','sqrt'],['cbrt','fn','cbrt'],['abs','fn','abs'],['exp','fn','exp'],
 ['√','fn','sqrt'],['∛','fn','cbrt'],['mod','op','mod'],['ans','const','ans'],['pi','const','pi'],['π','const','pi'],
 ['⁻¹','post','inv']].sort((a,b)=>b[0].length-a[0].length);
const SINGLE={'+':['op','+'],'-':['op','-'],'−':['op','-'],'–':['op','-'],'*':['op','*'],'×':['op','*'],'·':['op','*'],'x':['op','*'],'X':['op','*'],'/':['op','/'],'÷':['op','/'],':':['op','/'],'^':['op','^'],
 '(':['('],')':[')'],'!':['post','!'],'%':['post','%'],'²':['post','sq'],'³':['post','cube'],'e':['const','e']};
function tokenize(src){const s=String(src).replace(/\s+/g,'').replace(/,/g,'.');const out=[];let i=0;
 while(i<s.length){const rest=s.slice(i);
  const m=rest.match(/^(\d+\.?\d*|\.\d+)(E[+\-−]?\d+)?/);
  if(m){const nx=s[i+m[0].length];if(nx=='.')throw E('Sonda ortiqcha vergul bor');if(nx=='E')throw E('Daraja (E) noto‘g‘ri yozilgan');out.push({t:'num',v:parseFloat(m[0].replace('−','-'))});i+=m[0].length;continue}
  let hit=null;for(const n of NAMES){const seg=rest.slice(0,n[0].length);if(seg==n[0]||(/^[a-z0-9]+$/.test(n[0])&&seg.toLowerCase()==n[0])){hit=n;break}}
  if(hit){out.push({t:hit[1],v:hit[2]});i+=hit[0].length;continue}
  const c=s[i];if(SINGLE[c]){const d=SINGLE[c];out.push(d.length>1?{t:d[0],v:d[1]}:{t:d[0]});i++;continue}
  throw E('Tanilmagan belgi: '+c)}
 return out}
const D2R=Math.PI/180;
function trig(f,x,deg){
 if(!deg)return Math[f](x);
 const a=((x%360)+360)%360;
 if(f=='sin'){if(a%180===0)return 0;if(a===90)return 1;if(a===270)return-1;if(a===30||a===150)return .5;if(a===210||a===330)return-.5}
 if(f=='cos'){if(a===90||a===270)return 0;if(a===0)return 1;if(a===180)return-1;if(a===60||a===300)return .5;if(a===120||a===240)return-.5}
 if(f=='tan'){if(a===90||a===270)throw E('tan bu burchakda aniqlanmagan');if(a%180===0)return 0;if(a===45||a===225)return 1;if(a===135||a===315)return-1}
 return Math[f](a*D2R)}
/* Gamma: Stirling qatori + rekurrent siljitish (aniqlik ~1e-14) */
function gamma(z){if(z<0.5)return Math.PI/(Math.sin(Math.PI*z)*gamma(1-z));let p=1;while(z<10){p*=z;z++}const z2=z*z;
 const lg=(z-0.5)*Math.log(z)-z+0.5*Math.log(2*Math.PI)+(1/12-(1/360-(1/1260-(1/1680-(1/1188-(691/360360-1/(156*z2))/z2)/z2)/z2)/z2)/z2)/z;return Math.exp(lg)/p}
function fact(n){if(Number.isInteger(n)){if(n<0)throw E('Manfiy butun sonning faktoriali yo‘q');if(n>170)throw E('Natija juda katta');let r=1;for(let i=2;i<=n;i++)r*=i;return r}return gamma(n+1)}
function fnv(f,x,deg){let r;
 switch(f){
  case'sin':case'cos':case'tan':r=trig(f,x,deg);break;
  case'asin':case'acos':case'atan':if(f!='atan'&&(x<-1||x>1))throw E(f.slice(1)+'⁻¹ uchun son −1 va 1 oralig‘ida bo‘lishi kerak');r=Math[f](x);if(deg)r=r/D2R;break;
  case'sinh':case'cosh':case'tanh':case'asinh':r=Math[f](x);break;
  case'acosh':if(x<1)throw E('cosh⁻¹ uchun son 1 dan kichik bo‘lmasin');r=Math.acosh(x);break;
  case'atanh':if(x<=-1||x>=1)throw E('tanh⁻¹ uchun son −1 va 1 orasida bo‘lsin');r=Math.atanh(x);break;
  case'ln':if(x<=0)throw E('Logarifm faqat musbat son uchun');r=Math.log(x);break;
  case'log':if(x<=0)throw E('Logarifm faqat musbat son uchun');r=Math.log10(x);break;
  case'log2':if(x<=0)throw E('Logarifm faqat musbat son uchun');r=Math.log2(x);break;
  case'sqrt':if(x<0)throw E('Manfiy sondan kvadrat ildiz olinmaydi');r=Math.sqrt(x);break;
  case'cbrt':r=Math.cbrt(x);break;case'abs':r=Math.abs(x);break;case'exp':r=Math.exp(x);break;
  default:throw E('Noma’lum funksiya')}
 return r}
function pw(b,e){if(b<0&&!Number.isInteger(e)){const k=Math.round(1/e);if(Math.abs(1/e-k)<1e-9&&k%2)return-Math.pow(-b,e);throw E('Manfiy sonning kasr darajasi aniqlanmagan')}
 if(b===0&&e<0)throw E('Nolga bo‘lib bo‘lmaydi');return Math.pow(b,e)}
function bin(op,a,b){if(op=='*')return a*b;if(op=='/'){if(b===0)throw E('Nolga bo‘lib bo‘lmaydi');return a/b}
 if(op=='mod'){if(b===0)throw E('Nolga bo‘lib bo‘lmaydi');return a-b*Math.floor(a/b)}throw E('Noto‘g‘ri amal')}
function post(p,v){if(p=='!')return fact(v);if(p=='sq')return v*v;if(p=='cube')return v*v*v;if(p=='inv'){if(v===0)throw E('Nolga bo‘lib bo‘lmaydi');return 1/v}return v}
const clean=v=>{if(v===0)return 0;const r=+v.toPrecision(15);return r===0?0:r};
function calc(src,o){o=o||{};const toks=tokenize(src);if(!toks.length)throw E('Ifoda bo‘sh');
 const deg=o.deg!==false,ans=+o.ans||0;let i=0;
 const pk=()=>toks[i];const isOp=(t,...v)=>!!t&&t.t=='op'&&v.includes(t.v);
 const starts=t=>!!t&&(t.t=='num'||t.t=='const'||t.t=='fn'||t.t=='(');
 const need=()=>{if(!pk())throw E(INCOMPLETE)};
 function expr(){let L=term();while(isOp(pk(),'+','-')){const op=toks[i++].v;need();const R=term();const r=R.pct!=null?L.v*R.pct/100:R.v;L={v:op=='+'?L.v+r:L.v-r}}return L}
 function term(){let L=unary();for(;;){const t=pk();if(isOp(t,'*','/','mod')){i++;need();const R=unary();L={v:bin(t.v,L.v,R.v)}}else if(starts(t)){const R=unary();L={v:L.v*R.v}}else break}return L}
 function unary(){const t=pk();if(isOp(t,'-')){i++;need();const r=unary();return{v:-r.v,pct:r.pct!=null?-r.pct:null}}if(isOp(t,'+')){i++;need();return unary()}return power()}
 function power(){const b=postfix();if(isOp(pk(),'^')){i++;need();const e=unary();return{v:pw(b.v,e.v)}}return b}
 function postfix(){let v=primary(),pct=null;while(pk()&&pk().t=='post'){const p=toks[i++].v;pct=null;if(p=='%'){pct=v;v=v/100}else v=post(p,v)}return{v,pct}}
 function group(){/* '(' allaqachon o‘qilgan */if(pk()&&pk().t==')')throw E('Qavs ichi bo‘sh');need();const r=expr();if(pk()&&pk().t==')')i++;else if(pk())throw E('Noto‘g‘ri ifoda');return r.v}
 function primary(){const t=toks[i++];if(!t)throw E(INCOMPLETE);
  if(t.t=='num')return t.v;
  if(t.t=='const')return t.v=='pi'?Math.PI:t.v=='e'?Math.E:ans;
  if(t.t=='(')return group();
  if(t.t=='fn'){need();let a;if(pk().t=='('){i++;a=group()}else a=unary().v;return fnv(t.v,a,deg)}
  if(t.t==')')throw E('Ortiqcha yopuvchi qavs');
  if(t.t=='post')throw E('Belgi noto‘g‘ri joyda');
  throw E('Amal belgisi noto‘g‘ri joyda')}
 const r=expr();if(i<toks.length)throw E(toks[i].t==')'?'Ortiqcha yopuvchi qavs':'Noto‘g‘ri ifoda');
 if(Number.isNaN(r.v))throw E('Natija aniqlanmagan');if(!isFinite(r.v))throw E('Natija juda katta');
 return clean(r.v)}
function isPlainNum(s){return/^\s*[−-]?[\d\s]*[.,]?\d+(E[−+-]?\d+)?\s*$/.test(String(s))}

/* ---- formatlash ---- */
const SUP={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','-':'⁻'};
function grp(s){let neg=s[0]=='-';if(neg)s=s.slice(1);let[a,b]=s.split('.');a=a.replace(/\B(?=(\d{3})+(?!\d))/g,' ');return(neg?'−':'')+a+(b?','+b:'')}
function expo(v){let[m,e]=v.toExponential(9).split('e');m=String(+m);return grp(m)+' × 10'+e.replace('+','').split('').map(c=>SUP[c]||c).join('')}
function fmtD(v,dec){if(v==null||typeof v!='number'||!isFinite(v))return'—';if(v===0)return'0';const a=Math.abs(v);
 if(dec==null||dec=='auto'){if(a>=1e15||a<1e-9)return expo(v);const s=String(clean(v));return/e/.test(s)?expo(v):grp(s)}
 if(a>=1e15)return expo(v);const s=v.toFixed(+dec);return grp(/^-0(\.0*)?$/.test(s)?s.slice(1):s)}
const fx=(v,md)=>{if(v==null||!isFinite(v))return'—';const r=+v.toFixed(md==null?4:md);return fmtD(r===0?0:r)};
function fmtIn(v){return String(clean(v)).replace('e+','E').replace('e','E').replace('.',',').replace(/-/g,'−')}
function fmtExpr(raw){let s=String(raw).replace(/\s+/g,'').replace(/\*/g,'×').replace(/[\/:]/g,'÷').replace(/[-–]/g,'−').replace(/\./g,',');
 s=s.replace(/(E[+−]?)?(?<![,\d])(\d+)(,\d*)?/g,(m,ex,a,f)=>ex?m:a.replace(/\B(?=(\d{3})+(?!\d))/g,' ')+(f||''));
 return s.replace(/mod/g,' mod ')}
/* kursorni bo‘sh joysiz belgilar soni bo‘yicha ko‘chirish */
function mapCaret(raw,pos,fmt){let n=0;for(let k=0;k<pos&&k<raw.length;k++)if(!/\s/.test(raw[k]))n++;if(n===0)return 0;let c=0;for(let k=0;k<fmt.length;k++){if(!/\s/.test(fmt[k])){c++;if(c===n)return k+1}}return fmt.length}

/* ---- foiz ---- */
function foizCalc(id,a,b){const ok=x=>typeof x=='number'&&isFinite(x);if(!ok(a)||!ok(b))return null;
 switch(id){
  case 1:return{v:a*b/100};
  case 2:return b===0?{err:'Y nol bo‘lmasin'}:{v:a/b*100};
  case 3:return a===0?{err:'Boshlang‘ich qiymat nol bo‘lmasin'}:{v:(b-a)/Math.abs(a)*100,d:b-a};
  case 4:return{v:a*(1+b/100),m:a*(1-b/100),d:a*b/100};
  case 5:return b===0?{err:'Foiz nol bo‘lmasin'}:{v:a*100/b};
  case 6:return b<=-100?{err:'Foiz −100 dan katta bo‘lsin'}:{v:a/(1+b/100),d:a-a/(1+b/100)}}
 return null}

/* ---- chegirma va QQS ---- */
function qqsCalc(o){const price=o.price,qty=o.qty>0?o.qty:1;if(!(price>=0))return null;const base=price*qty;
 let d1=0;if(o.d1>0)d1=o.d1t=='sum'?Math.min(base,o.d1):base*Math.min(100,o.d1)/100;
 const after1=base-d1;const d2=o.d2>0?after1*Math.min(100,o.d2)/100:0;const after2=after1-d2;
 const r=o.vat>0?o.vat:0;let net,vat,gross,origGross;
 if(o.vm=='add'){net=after2;vat=net*r/100;gross=net+vat;origGross=base*(1+r/100)}
 else if(o.vm=='ext'){gross=after2;net=gross/(1+r/100);vat=gross-net;origGross=base}
 else{net=gross=after2;vat=0;origGross=base}
 return{base,d1,after1,d2,after2,disc:d1+d2,eff:base?(1-after2/base)*100:0,net,vat,gross,saved:origGross-gross,origGross,per:gross/qty,qty}}

/* ---- kasrlar ---- */
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t}return a}
function fr(n,d){if(d===0)throw E('Maxraj nol bo‘lishi mumkin emas');if(!Number.isSafeInteger(n)||!Number.isSafeInteger(d))throw E('Sonlar juda katta');if(d<0){n=-n;d=-d}const g=gcd(n,d)||1;return{n:n/g||0,d:d/g}}
function mixedIn(w,n,d){[w,n,d]=[w||0,n||0,d];if(!Number.isInteger(w)||!Number.isInteger(n)||!Number.isInteger(d))throw E('Faqat butun sonlar kiriting');if(d===0)throw E('Maxraj nol bo‘lishi mumkin emas');
 const sign=(w<0?-1:1)*(w===0&&n<0?-1:1)*(d<0?-1:1);return fr(sign*(Math.abs(w)*Math.abs(d)+Math.abs(n)),Math.abs(d))}
function fop(a,b,op){
 if(op=='+'||op=='-'){const l=a.d/gcd(a.d,b.d)*b.d;const n1=a.n*(l/a.d),n2=b.n*(l/b.d);return{r:fr(op=='+'?n1+n2:n1-n2,l),l,n1,n2}}
 if(op=='÷'){if(b.n===0)throw E('Nolga bo‘lib bo‘lmaydi');b={n:b.d*(b.n<0?-1:1),d:Math.abs(b.n)}}
 const g1=gcd(a.n,b.d)||1,g2=gcd(b.n,a.d)||1;return{r:fr((a.n/g1)*(b.n/g2),(a.d/g2)*(b.d/g1)),b}}
function toMixed(f){if(f.d===1||Math.abs(f.n)<f.d)return null;const w=Math.trunc(f.n/f.d),r=Math.abs(f.n%f.d);return{w,n:r,d:f.d}}
function dec2frac(s){s=String(s).replace(/\s+/g,'').replace(/,/g,'.').replace(/−/g,'-');
 const m=s.match(/^([+-]?)(\d*)(?:\.(\d*)(?:\((\d+)\))?)?$/);if(!m||(!m[2]&&!m[3]&&!m[4]))throw E('Son noto‘g‘ri: masalan 0,75 yoki 0,1(6)');
 const sg=m[1]=='-'?-1:1,I=m[2]||'0',B=m[3]||'',C=m[4]||'';if(I.length+B.length+C.length>15)throw E('Juda ko‘p raqam (15 tagacha)');
 const pb=Math.pow(10,B.length);let n,d;
 if(C){const pc=Math.pow(10,C.length)-1;n=(+I*pb+(+B||0))*pc+ +C;d=pb*pc}else{n=+I*pb+(+B||0);d=pb}
 return fr(sg*n,d)}
function frac2dec(n,d,maxDig){maxDig=maxDig||300;if(d===0)throw E('Maxraj nol bo‘lishi mumkin emas');const neg=(n<0)!==(d<0)&&n!==0;n=Math.abs(n);d=Math.abs(d);
 const ip=Math.floor(n/d);let r=n%d;if(!r)return{s:(neg?'−':'')+grp(String(ip)),rep:false,fin:true};
 const seen=new Map();let digits='';while(r&&!seen.has(r)&&digits.length<maxDig){seen.set(r,digits.length);r*=10;digits+=Math.floor(r/d);r%=d}
 let out;let rep=false;if(r&&seen.has(r)){const k=seen.get(r);out=digits.slice(0,k)+'('+digits.slice(k)+')';rep=true}else out=digits+(r?'…':'');
 return{s:(neg?'−':'')+grp(String(ip))+','+out,rep,fin:!r}}
function approx(x,maxD){const sg=x<0?-1:1;x=Math.abs(x);let h0=0,h1=1,k0=1,k1=0,b=x;
 for(let i=0;i<64;i++){const a=Math.floor(b);const h2=a*h1+h0,k2=a*k1+k0;if(k2>maxD)break;h0=h1;h1=h2;k0=k1;k1=k2;if(Math.abs(b-a)<1e-12)break;b=1/(b-a)}
 return{n:sg*h1,d:k1||1}}
function lcm(a,b){return a&&b?Math.abs(a/gcd(a,b)*b):0}

/* ================= holat ================= */
const DEFF={a1:'250 000',b1:'15',a2:'45',b2:'60',a3:'80 000',b3:'92 000',a4:'1 200 000',b4:'12',a5:'3 600',b5:'18',a6:'1 120 000',b6:'12'};
const DEFQ={price:'1 250 000',qty:'1',d1:'10',d1t:'pct',d2:'5',vat:'12',vm:'add',rf:'960 000',rp:'20'};
const DEFK={w1:'1',n1:'1',d1:'2',op:'+',w2:'0',n2:'2',d2:'3',sn:'84',sd:'126',dec:'0,1(6)',maxd:'1000',fn:'5',fd:'12',ek:'12, 18, 30'};
function sampleHist(){const t=Date.now();return[['(45 + 55) ÷ 4',25],['√144 + 2³',20],['1 250 000 × 12%',150000]].map((x,i)=>({e:x[0],r:x[1],t:t-(i+1)*3600e3}))}
function load(){let s=S.get(KEY,null);if(!s||typeof s!='object')s={hist:sampleHist()};
 s=Object.assign({tab:'oddiy',deg:true,inv:false,expr:'',mem:0,ans:0,dec:'auto',hist:[],keyhelp:true},s);
 s.foiz=Object.assign({},DEFF,s.foiz||{});s.qqs=Object.assign({},DEFQ,s.qqs||{});s.kasr=Object.assign({},DEFK,s.kasr||{});
 if(!Array.isArray(s.hist))s.hist=[];if(!TABS.some(t=>t[0]==s.tab))s.tab='oddiy';if(!isFinite(s.mem))s.mem=0;if(!isFinite(s.ans))s.ans=0;return s}

let st=null,el=null,visible=false,done=false;
const save=()=>S.set(KEY,st);const saveSoon=debounce(save,400);
const val=s=>{s=String(s==null?'':s).trim();if(!s)return NaN;try{return calc(s,{deg:true})}catch(e){return NaN}};
const intv=s=>{const v=val(s);return Number.isInteger(v)?v:(String(s).trim()===''?0:NaN)};

/* ================= UI ================= */
function css(){return`<style>
#kalkulyator .kl-tabs{margin:0 0 18px}
#kalkulyator .kl-main{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,330px);gap:24px;align-items:start}
#kalkulyator .kl-calc{max-width:560px;width:100%;display:flex;flex-direction:column;gap:10px}
#kalkulyator .kl-disp{background:var(--soft);border:1px solid var(--line);border-radius:14px;padding:10px 14px 8px}
#kalkulyator .kl-disp:focus-within{border-color:var(--acc);box-shadow:0 0 0 3px var(--accs)}
#kalkulyator .kl-ind{display:flex;gap:6px;align-items:center;min-height:24px;font-size:13px}
#kalkulyator #kl-prev{flex:1;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px}
#kalkulyator #kl-in{background:transparent;border:0;box-shadow:none;padding:0;min-height:56px;font:600 clamp(26px,6vw,36px)/1.2 Geist,sans-serif;text-align:right;letter-spacing:-.01em;font-variant-numeric:tabular-nums;color:var(--ink)}
#kalkulyator #kl-in:focus{box-shadow:none;border:0}
#kalkulyator .kl-pv{min-height:26px;text-align:right;color:var(--mut);font-size:18px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
#kalkulyator .kl-pv.bad{color:var(--bad);font-size:15px}
#kalkulyator .kl-keys{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
#kalkulyator .kl-sci{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
#kalkulyator .kl-keys button,#kalkulyator .kl-sci button{background:var(--soft);color:var(--ink);font-weight:500;padding:4px 2px;border-radius:12px;font-variant-numeric:tabular-nums}
#kalkulyator .kl-keys button{min-height:54px;font-size:21px}
#kalkulyator .kl-sci button{min-height:46px;font-size:15px}
#kalkulyator .kl-keys button:hover,#kalkulyator .kl-sci button:hover{background:var(--soft2)}
#kalkulyator .kl-keys button.kl-op{color:var(--acc2);background:var(--soft2);font-size:24px}
#kalkulyator .kl-keys button.kl-op:hover{background:var(--line)}
#kalkulyator .kl-keys button.kl-eq{background:var(--accb,var(--acc));color:#fff;font-size:26px}
#kalkulyator .kl-keys button.kl-eq:hover{background:var(--acc2)}
#kalkulyator .kl-keys button.kl-m{min-height:44px;font-size:15px;background:transparent;border:1px solid var(--line);color:var(--mut)}
#kalkulyator .kl-keys button.kl-c{color:var(--bad)}
#kalkulyator .kl-sci button.on{background:var(--ink);color:var(--bg)}
#kalkulyator .kl-sci button.kl-f{color:var(--info)}
#kalkulyator .kl-side{display:flex;flex-direction:column;gap:14px}
#kalkulyator .kl-hist{list-style:none;margin:0;padding:0;max-height:420px;overflow:auto}
#kalkulyator .kl-hist li{border-bottom:1px solid var(--line);padding:6px 0;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 6px;align-items:center}
#kalkulyator .kl-hist .kl-he{grid-column:1;background:none;color:var(--mut);text-align:right;font-weight:400;font-size:14px;min-height:32px;padding:2px 6px;white-space:normal;overflow-wrap:anywhere;justify-self:stretch}
#kalkulyator .kl-hist .kl-hr{grid-column:1;background:none;color:var(--ink);text-align:right;font-size:20px;font-weight:600;min-height:36px;padding:2px 6px;white-space:normal;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
#kalkulyator .kl-hist .kl-he:hover,#kalkulyator .kl-hist .kl-hr:hover{background:var(--soft)}
#kalkulyator .kl-hist .kl-hc{grid-column:2;grid-row:1 / span 2}
#kalkulyator .kl-fz{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:14px}
#kalkulyator .kl-fz .box{display:flex;flex-direction:column;gap:10px}
#kalkulyator .kl-fz h4,#kalkulyator .kl-k h4{margin:0;font-size:16px}
#kalkulyator .kl-in2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
#kalkulyator .kl-res{font-size:clamp(22px,4vw,28px);font-weight:700;letter-spacing:-.01em;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;line-height:1.2}
#kalkulyator .kl-res small{font-size:14px;font-weight:500;color:var(--mut)}
#kalkulyator .kl-ex{font-size:13px;color:var(--mut);overflow-wrap:anywhere}
#kalkulyator .kl-rrow{display:flex;gap:8px;align-items:flex-start;justify-content:space-between}
#kalkulyator .kl-q{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:22px;align-items:start}
#kalkulyator .kl-qf{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}
#kalkulyator .kl-qt td{font-variant-numeric:tabular-nums}
#kalkulyator .kl-qt tr.kl-tot td{font-weight:700;font-size:18px;border-bottom:0}
#kalkulyator .kl-stk{display:flex;height:16px;border-radius:8px;overflow:hidden;background:var(--soft2)}
#kalkulyator .kl-stk i{display:block;height:100%}
#kalkulyator .kl-lg{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px;color:var(--mut)}
#kalkulyator .kl-lg span{display:inline-flex;gap:6px;align-items:center}
#kalkulyator .kl-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:14px}
#kalkulyator .kl-k .box{display:flex;flex-direction:column;gap:10px}
#kalkulyator .kl-mx{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);grid-template-rows:auto auto;gap:4px 6px;width:150px;align-items:center}
#kalkulyator .kl-mx input{text-align:center;padding:6px 4px}
#kalkulyator .kl-mx .kl-w{grid-row:1 / span 2}
#kalkulyator .kl-mx .kl-n{border-bottom:2px solid var(--ink)!important}
#kalkulyator .kl-ops{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
#kalkulyator .kl-ops .seg button{min-width:44px;font-size:20px}
#kalkulyator .kl-fr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.1;margin:0 3px}
#kalkulyator .kl-fr>span:first-child{border-bottom:2px solid currentColor;padding:0 4px}
#kalkulyator .kl-fr>span:last-child{padding:0 4px}
#kalkulyator .kl-big{font-size:28px;font-weight:700;font-variant-numeric:tabular-nums;display:flex;align-items:center;flex-wrap:wrap;gap:6px}
#kalkulyator .kl-pie{width:72px;height:72px;flex:none}
#kalkulyator .kl-mini{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#kalkulyator .kl-mini input{width:96px;flex:none}
#kalkulyator .kl-mini .kl-sl{font-size:22px;color:var(--mut)}
@media(max-width:1000px){#kalkulyator .kl-main,#kalkulyator .kl-q{grid-template-columns:minmax(0,1fr)}#kalkulyator .kl-calc{max-width:none}}
@media(max-width:400px){#kalkulyator .kl-keys{gap:6px}#kalkulyator .kl-keys button{min-height:50px;font-size:19px}#kalkulyator .kl-sci{gap:4px}#kalkulyator .kl-sci button{font-size:14px;border-radius:10px}#kalkulyator .kl-in2{grid-template-columns:minmax(0,1fr)}}
.kl-help table{font-size:14px}.kl-help td:first-child{white-space:nowrap}
</style>`}

const KEYS=[
 ['MC','mc','kl-m','Xotirani tozalash'],['MR','mr','kl-m','Xotiradagi sonni qo‘yish'],['M+','mp','kl-m','Xotiraga qo‘shish'],['M−','mm','kl-m','Xotiradan ayirish'],
 ['C','clr','kl-c','Tozalash (Esc)'],['⌫','bs','','O‘chirish (Backspace)'],['(','k:(','',''],[')','k:)','',''],
 ['%','k:%','',''],['√','k:√','','Kvadrat ildiz'],['x²','k:²','','Kvadrat'],['÷','k:÷','kl-op','Bo‘lish'],
 ['7','k:7'],['8','k:8'],['9','k:9'],['×','k:×','kl-op','Ko‘paytirish'],
 ['4','k:4'],['5','k:5'],['6','k:6'],['−','k:−','kl-op','Ayirish'],
 ['1','k:1'],['2','k:2'],['3','k:3'],['+','k:+','kl-op','Qo‘shish'],
 ['±','neg','','Ishorani almashtirish'],['0','k:0'],[',','k:,','','O‘nli vergul'],['=','eq','kl-eq','Hisoblash (Enter)']];
function sciKeys(inv){const I=inv;return[
 ['2nd','inv',I?'on':'','Teskari funksiyalar'],['ang','ang','',''],[I?'sin⁻¹':'sin','k:'+(I?'sin⁻¹(':'sin('),'kl-f'],[I?'cos⁻¹':'cos','k:'+(I?'cos⁻¹(':'cos('),'kl-f'],[I?'tan⁻¹':'tan','k:'+(I?'tan⁻¹(':'tan('),'kl-f'],
 [I?'sinh⁻¹':'sinh','k:'+(I?'sinh⁻¹(':'sinh('),'kl-f'],[I?'cosh⁻¹':'cosh','k:'+(I?'cosh⁻¹(':'cosh('),'kl-f'],[I?'tanh⁻¹':'tanh','k:'+(I?'tanh⁻¹(':'tanh('),'kl-f'],['π','k:π'],['e','k:e'],
 ['x²','k:²'],['x³','k:³'],['xʸ','k:^','','Daraja'],['√x','k:√'],['∛x','k:∛'],
 ['1/x','k:⁻¹','','Teskari son'],['n!','k:!','','Faktorial'],[I?'eˣ':'ln','k:'+(I?'e^':'ln(')],[I?'10ˣ':'log','k:'+(I?'10^':'log(')],[I?'2ˣ':'log₂','k:'+(I?'2^':'log₂(')],
 ['|x|','k:abs(','','Modul'],['mod','k:mod','','Bo‘linma qoldig‘i'],['EXP','k:E','','×10 ning darajasi'],['Ans','k:Ans','','Oxirgi natija'],['Rnd','rnd','','Tasodifiy son 0…1']]}
const keyBtn=k=>{const[l,a,c,t]=k;return`<button type="button" data-a="${esc(a)}"${c?` class="${c}"`:''}${t?` title="${esc(t)}" aria-label="${esc(t)}"`:''}>${l=='ang'?'DEG':esc(l)}</button>`};

const FZ=[
 [1,'X ning Y% i','Son (X)','Foiz (Y)','Masalan: 250 000 ning 15% i'],
 [2,'X soni Y ning necha foizi','Qism (X)','Butun (Y)','Masalan: 45 ball 60 ning necha foizi'],
 [3,'X dan Y ga o‘zgarish','Eski qiymat (X)','Yangi qiymat (Y)','Narx, maosh, ko‘rsatkich qanchaga o‘zgardi'],
 [4,'X ga Y% qo‘shish yoki ayirish','Son (X)','Foiz (Y)','Ustama yoki chegirma qo‘llash'],
 [5,'Y% i X bo‘lsa, butuni','Qism qiymati (X)','Foiz (Y)','Masalan: 18% i 3 600 bo‘lsa, butuni nechchi'],
 [6,'Y% qo‘shilgan X dan asl qiymat','Yakuniy son (X)','Qo‘shilgan foiz (Y)','Masalan: QQS bilan narxdan QQSsizini topish']];

function panelCalc(){return`<div id="kl-p-calc" class="kl-main" role="tabpanel">
 <div class="kl-calc">
  <div class="kl-disp" id="kl-disp">
   <div class="kl-ind"><span class="tag" id="kl-angi" title="Burchak birligi"></span><span class="tag acc" id="kl-memi" hidden></span><span class="muted mono" id="kl-prev"></span></div>
   <input id="kl-in" inputmode="none" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Ifoda: klaviaturadan yozing yoki tugmalarni bosing" placeholder="0">
   <div class="kl-pv" id="kl-pv" aria-live="polite"></div>
  </div>
  <div class="kl-sci" id="kl-sci" role="group" aria-label="Ilmiy funksiyalar"></div>
  <div class="kl-keys" role="group" aria-label="Tugmalar">${KEYS.map(keyBtn).join('')}</div>
  <p class="muted tiny" style="margin:4px 0 0">Klaviatura: raqamlar, <kbd>+</kbd> <kbd>-</kbd> <kbd>*</kbd> <kbd>/</kbd> <kbd>^</kbd> <kbd>(</kbd> <kbd>)</kbd> <kbd>%</kbd> <kbd>!</kbd>, <kbd>Enter</kbd> hisoblash, <kbd>Backspace</kbd> o‘chirish, <kbd>Esc</kbd> tozalash. Vergul ham, nuqta ham o‘nli belgi.</p>
 </div>
 <div class="kl-side">
  <div class="box"><div class="row between"><b>Tarix</b><span class="row tight"><button class="ghost sm" id="kl-hcopy" type="button">Nusxa</button><button class="danger sm" id="kl-hclr" type="button">Tozalash</button></span></div>
   <p class="muted tiny" style="margin:4px 0 6px">Ifodani bossangiz — qayta tahrirlash, natijani bossangiz — qo‘yish.</p>
   <ul class="kl-hist" id="kl-hist"></ul></div>
  <div class="box stack"><b>Sozlamalar</b>
   <label class="f">Natijadagi kasr xonalari<select id="kl-dec"><option value="auto">Avtomatik (15 xonali aniqlik)</option>${[0,1,2,3,4,6,8,10].map(n=>`<option value="${n}">${n} ta xona</option>`).join('')}</select></label>
   <div class="seg" id="kl-angs" role="group" aria-label="Burchak birligi"><button type="button" data-ang="deg">Gradus (DEG)</button><button type="button" data-ang="rad">Radian (RAD)</button></div>
   <div class="row"><span class="small muted grow" id="kl-memv"></span></div>
  </div>
 </div>
</div>`}
function panelFoiz(){return`<div id="kl-p-foiz" role="tabpanel" hidden>
 <p class="muted small" style="margin:0 0 12px">Maydonlarga oddiy son yoki ifoda yozish mumkin (masalan, <span class="mono">1 500 × 3</span>). Natija yozish bilan darhol hisoblanadi.</p>
 <div class="kl-fz">${FZ.map(([id,t,la,lb,h])=>`<div class="box"><h4>${esc(t)}</h4><span class="muted tiny">${esc(h)}</span>
  <div class="kl-in2"><label class="f">${esc(la)}<input inputmode="decimal" data-fz="a${id}" id="kl-fa${id}" autocomplete="off"></label><label class="f">${esc(lb)}<input inputmode="decimal" data-fz="b${id}" id="kl-fb${id}" autocomplete="off"></label></div>
  <div class="kl-rrow"><div id="kl-fr${id}" class="grow"></div><button class="ghost sm" type="button" data-fcopy="${id}">Nusxa</button></div></div>`).join('')}</div>
</div>`}
function panelQqs(){return`<div id="kl-p-qqs" role="tabpanel" hidden>
 <div class="kl-q">
  <div class="stack">
   <div class="kl-qf">
    <label class="f">Narx (so‘m)<input inputmode="decimal" id="kl-q-price" data-q="price" autocomplete="off"></label>
    <label class="f">Soni<input inputmode="decimal" id="kl-q-qty" data-q="qty" autocomplete="off"></label>
   </div>
   <div class="kl-qf">
    <label class="f">1-chegirma<input inputmode="decimal" id="kl-q-d1" data-q="d1" autocomplete="off"></label>
    <label class="f">Turi<select id="kl-q-d1t" data-q="d1t"><option value="pct">Foiz (%)</option><option value="sum">Summa (so‘m, jami)</option></select></label>
   </div>
   <div class="chips" id="kl-q-dch">${[5,10,15,20,25,30,40,50,70].map(n=>`<button type="button" class="chip" data-dch="${n}">${n}%</button>`).join('')}</div>
   <label class="f">2-chegirma, % (ustma-ust, ixtiyoriy)<input inputmode="decimal" id="kl-q-d2" data-q="d2" autocomplete="off" placeholder="0"><span class="hint">Birinchi chegirmadan keyin qolgan narxga qo‘llanadi.</span></label>
   <div class="kl-qf">
    <label class="f">QQS stavkasi, %<input inputmode="decimal" id="kl-q-vat" data-q="vat" autocomplete="off"></label>
    <div class="f" style="display:flex;flex-direction:column;gap:4px;font-size:14px;color:var(--mut)">Tez tanlash<div class="chips">${[0,12,15,20].map(n=>`<button type="button" class="chip" data-vch="${n}">${n}%</button>`).join('')}</div></div>
   </div>
   <div class="seg" id="kl-q-vm" role="group" aria-label="QQS hisoblash usuli"><button type="button" data-vm="add">QQS qo‘shish</button><button type="button" data-vm="ext">QQSni ajratish</button><button type="button" data-vm="none">QQSsiz</button></div>
   <p class="muted tiny" id="kl-q-vmh" style="margin:0"></p>
  </div>
  <div class="stack">
   <div class="stat hi"><small>Jami to‘lov</small><b id="kl-q-tot">—</b><small id="kl-q-tots"></small></div>
   <div class="stk-w"><div class="kl-stk" id="kl-q-stk"></div><div class="kl-lg" id="kl-q-lg" style="margin-top:6px"></div></div>
   <div class="scroll"><table class="kl-qt" id="kl-q-tab"></table></div>
   <div class="row"><button class="ghost sm" type="button" id="kl-q-copy">Hisobni nusxalash</button><button class="ghost sm" type="button" id="kl-q-reset">Namuna qiymatlar</button></div>
  </div>
 </div>
 <h3>Teskari hisob: asl narx qancha edi?</h3>
 <div class="box stack"><div class="kl-qf"><label class="f">Chegirmadan keyingi narx<input inputmode="decimal" id="kl-q-rf" data-q="rf" autocomplete="off"></label><label class="f">Chegirma, %<input inputmode="decimal" id="kl-q-rp" data-q="rp" autocomplete="off"></label></div><div id="kl-q-rr"></div></div>
</div>`}
const mx=(p)=>`<div class="kl-mx"><input class="kl-w" inputmode="numeric" data-k="w${p}" id="kl-k-w${p}" aria-label="Butun qism" autocomplete="off"><input class="kl-n" inputmode="numeric" data-k="n${p}" id="kl-k-n${p}" aria-label="Surat" autocomplete="off"><input inputmode="numeric" data-k="d${p}" id="kl-k-d${p}" aria-label="Maxraj" autocomplete="off"></div>`;
function panelKasr(){return`<div id="kl-p-kasr" role="tabpanel" hidden>
 <div class="kl-k">
  <div class="box" style="grid-column:1 / -1"><h4>Kasrlar ustida amallar</h4><span class="muted tiny">Aralash son: chapda butun qism, o‘ngda surat va maxraj. Butun qism bo‘sh yoki 0 bo‘lsa — oddiy kasr.</span>
   <div class="kl-ops">${mx(1)}<div class="seg" id="kl-k-op" role="group" aria-label="Amal">${['+','−','×','÷'].map(o=>`<button type="button" data-op="${o}">${o}</button>`).join('')}</div>${mx(2)}<button class="ghost sm" type="button" id="kl-k-swap" title="Joyini almashtirish">⇄ Almashtirish</button></div>
   <div id="kl-k-res"></div></div>
  <div class="box"><h4>Kasrni qisqartirish</h4>
   <div class="kl-mini"><input inputmode="numeric" data-k="sn" id="kl-k-sn" aria-label="Surat" autocomplete="off"><span class="kl-sl">/</span><input inputmode="numeric" data-k="sd" id="kl-k-sd" aria-label="Maxraj" autocomplete="off"></div>
   <div id="kl-k-sres"></div></div>
  <div class="box"><h4>O‘nli kasr → oddiy kasr</h4>
   <label class="f">O‘nli kasr<input inputmode="decimal" data-k="dec" id="kl-k-dec" autocomplete="off" placeholder="0,75"><span class="hint">Davriy kasrni qavsda yozing: 0,(3) = 1/3, 0,1(6) = 1/6</span></label>
   <label class="f">Taxminiy kasr uchun eng katta maxraj<input inputmode="numeric" data-k="maxd" id="kl-k-maxd" autocomplete="off"></label>
   <div id="kl-k-dres"></div></div>
  <div class="box"><h4>Oddiy kasr → o‘nli kasr</h4>
   <div class="kl-mini"><input inputmode="numeric" data-k="fn" id="kl-k-fn" aria-label="Surat" autocomplete="off"><span class="kl-sl">/</span><input inputmode="numeric" data-k="fd" id="kl-k-fd" aria-label="Maxraj" autocomplete="off"></div>
   <div id="kl-k-fres"></div></div>
  <div class="box"><h4>EKUB va EKUK</h4>
   <label class="f">Butun sonlar (vergul yoki bo‘sh joy bilan)<input inputmode="numeric" data-k="ek" id="kl-k-ek" autocomplete="off"></label>
   <div id="kl-k-eres"></div></div>
 </div>
</div>`}

/* ---- kalkulyator ekrani ---- */
const inp=()=>$('kl-in');
function setExpr(raw,caret){const f=fmtExpr(raw);const c=caret==null?f.length:mapCaret(raw,caret,f);const i=inp();i.value=f;try{i.setSelectionRange(c,c)}catch(e){}st.expr=done?'':f;saveSoon();preview();
 if(document.activeElement==i){/* kursor ko‘rinsin */const w=i.scrollWidth;if(c>=f.length)i.scrollLeft=w}}
function insert(txt){const i=inp();let v=i.value,s=i.selectionStart==null?v.length:i.selectionStart,e=i.selectionEnd==null?v.length:i.selectionEnd;
 if(done){done=false;$('kl-prev').textContent='';if(/^([+−×÷^%²³!]|⁻¹|mod|E)/.test(txt)){s=e=v.length}else{v='';s=e=0}}
 if(txt=='mod')txt=' mod ';
 v=v.slice(0,s)+txt+v.slice(e);setExpr(v,s+txt.length)}
function backspace(){const i=inp();let v=i.value;if(done){done=false;$('kl-prev').textContent='';setExpr('',0);return}
 const s=i.selectionStart==null?v.length:i.selectionStart,e=i.selectionEnd==null?v.length:i.selectionEnd;
 if(s!==e){setExpr(v.slice(0,s)+v.slice(e),s);return}if(s===0)return;
 let before=v.slice(0,s).replace(/\s+$/,'');const m=before.match(/((?:sin|cos|tan)h?⁻¹\(|[a-zA-Z₂]+\(|Ans|mod|⁻¹)$/);const cut=m?m[0].length:1;
 setExpr(before.slice(0,before.length-cut)+v.slice(s),before.length-cut)}
function clearAll(){done=false;$('kl-prev').textContent='';setExpr('',0)}
function negate(){const i=inp();let v=i.value;
 if(done){done=false;$('kl-prev').textContent='';v=v.startsWith('−')?v.slice(1):'−'+v;setExpr(v,v.length);return}
 const s=i.selectionStart==null?v.length:i.selectionStart;let j=s;while(j>0&&/[\d, E]/.test(v[j-1]))j--;
 while(j<s&&v[j]==' ')j++;
 if(j<s&&v[j-1]=='−'&&(j-1===0||/[(+−×÷^E\s]/.test(v[j-2]))){setExpr(v.slice(0,j-1)+v.slice(j),s-1);return}
 if(j===s){insert('−');return}
 setExpr(v.slice(0,j)+'−'+v.slice(j),s+1)}
function curValue(){if(done)return st.ans;const v=inp().value;if(!v.trim())return null;try{return calc(v,{deg:st.deg,ans:st.ans})}catch(e){return null}}
function equals(){const raw=inp().value.trim();if(!raw||done)return;
 try{const r=calc(raw,{deg:st.deg,ans:st.ans});
  if(!isPlainNum(raw)){st.hist.unshift({e:raw,r,t:Date.now()});st.hist=st.hist.slice(0,50)}
  st.ans=r;$('kl-prev').textContent=raw+' =';done=true;const f=fmtExpr(fmtIn(r));const i=inp();i.value=f;try{i.setSelectionRange(f.length,f.length)}catch(e){}
  st.expr='';save();preview();renderHist()}
 catch(e){const pv=$('kl-pv');pv.className='kl-pv bad';pv.textContent=e.calc?e.message:'Hisoblab bo‘lmadi';
  const d=$('kl-disp');if(d.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)d.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:220})}}
function preview(){const pv=$('kl-pv');if(!pv)return;pv.className='kl-pv';const v=inp().value;
 if(done){pv.textContent=st.dec=='auto'?'':'≈ '+fmtD(st.ans,st.dec);return}
 if(!v.trim()||isPlainNum(v)){pv.textContent='';return}
 try{const r=calc(v,{deg:st.deg,ans:st.ans});pv.textContent='= '+fmtD(r,st.dec)}
 catch(e){if(e.calc&&e.message!=INCOMPLETE&&!/Tanilmagan|noto‘g‘ri joyda|Noto‘g‘ri ifoda/.test(e.message)){pv.className='kl-pv bad';pv.textContent=e.message}else pv.textContent=''}}
function memOp(a){if(a=='mc'){st.mem=0;toast('Xotira tozalandi')}
 else if(a=='mr'){const m=fmtIn(st.mem);insert(st.mem<0?'('+m+')':m);return}
 else{const v=curValue();if(v==null){toast('Avval to‘g‘ri ifoda kiriting');return}st.mem=clean(st.mem+(a=='mp'?v:-v));toast('Xotirada: '+fmtD(st.mem))}
 save();renderMem()}
function renderMem(){const m=$('kl-memi');m.hidden=!st.mem;m.textContent='M';m.title='Xotira: '+fmtD(st.mem);$('kl-memv').textContent='Xotirada: '+fmtD(st.mem)+(st.ans?' · Ans = '+fmtD(st.ans):'')}
function renderAng(){$('kl-angi').textContent=st.deg?'DEG':'RAD';$$('#kl-angs button',el).forEach(b=>b.classList.toggle('on',(b.dataset.ang=='deg')==st.deg));const a=$$('#kl-sci [data-a=ang]',el)[0];if(a)a.textContent=st.deg?'DEG':'RAD'}
function renderSci(){$('kl-sci').innerHTML=sciKeys(st.inv).map(keyBtn).join('');renderAng()}
function renderHist(){const h=st.hist;$('kl-hist').innerHTML=h.length?h.map((x,i)=>`<li><button type="button" class="kl-he" data-he="${i}" title="Ifodani qayta tahrirlash">${esc(x.e)} =</button><button type="button" class="kl-hr" data-hr="${i}" title="Natijani ifodaga qo‘yish">${esc(fmtD(x.r,st.dec))}</button><button type="button" class="x kl-hc" data-hc="${i}" aria-label="Natijadan nusxa olish" title="Nusxa olish"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg></button></li>`).join(''):'<li class="muted small" style="display:block;border:0">Hali hisoblar yo‘q.</li>'}

/* ---- foiz ---- */
function renderFoiz(){FZ.forEach(([id])=>{const a=val(st.foiz['a'+id]),b=val(st.foiz['b'+id]);const r=foizCalc(id,a,b);const o=$('kl-fr'+id);
 if(!r){o.innerHTML='<span class="muted small">Ikkala maydonni to‘ldiring</span>';o.dataset.txt='';return}
 if(r.err){o.innerHTML=`<span class="bad small">${esc(r.err)}</span>`;o.dataset.txt='';return}
 let h='',t='';const A=fx(a,6),B=fx(b,6);
 if(id==1){t=fx(r.v);h=`<div class="kl-res">${t}</div><div class="kl-ex">${A} × ${B} ÷ 100 = ${t}</div>`}
 if(id==2){t=fx(r.v)+'%';h=`<div class="kl-res">${t}</div><div class="kl-ex">${A} ÷ ${B} × 100 = ${t}</div>`}
 if(id==3){const up=r.v>0,dn=r.v<0;t=(up?'+':'')+fx(r.v)+'%';h=`<div class="kl-res ${up?'ok':dn?'bad':''}">${t} <small>${up?'oshdi':dn?'kamaydi':'o‘zgarmadi'}</small></div><div class="kl-ex">Farq: ${(r.d>0?'+':'')+fx(r.d)} · (${B} − ${A}) ÷ ${fx(Math.abs(a),6)} × 100</div>`}
 if(id==4){t=fx(r.v);h=`<div class="kl-res">+${B}%: ${t}</div><div class="kl-res" style="font-size:20px">−${B}%: ${fx(r.m)}</div><div class="kl-ex">${B}% = ${fx(r.d)} · ${A} × (1 ± ${B} ÷ 100)</div>`;t='+'+B+'%: '+fx(r.v)+'; −'+B+'%: '+fx(r.m)}
 if(id==5){t=fx(r.v);h=`<div class="kl-res">${t}</div><div class="kl-ex">${A} × 100 ÷ ${B} = ${t}</div>`}
 if(id==6){t=fx(r.v);h=`<div class="kl-res">${t}</div><div class="kl-ex">${A} ÷ (1 + ${B} ÷ 100) = ${t} · qo‘shilgan qism: ${fx(r.d)}</div>`}
 o.innerHTML=h;o.dataset.txt=t})}

/* ---- QQS ---- */
function qIn(){const q=st.qqs;return{price:val(q.price),qty:val(q.qty)||1,d1:val(q.d1)||0,d1t:q.d1t,d2:val(q.d2)||0,vat:val(q.vat)||0,vm:q.vm}}
function renderQqs(){const q=st.qqs;$$('#kl-q-vm button',el).forEach(b=>b.classList.toggle('on',b.dataset.vm==q.vm));
 $('kl-q-vmh').textContent=q.vm=='add'?'Narx QQSsiz ko‘rsatilgan — QQS ustiga qo‘shiladi.':q.vm=='ext'?'Narx QQS bilan birga — ichidagi QQS ajratib ko‘rsatiladi.':'QQS hisobga olinmaydi.';
 const o=qIn();const vatOn=q.vm!='none';$('kl-q-vat').disabled=!vatOn;
 $$('#kl-q-dch .chip',el).forEach(b=>b.classList.toggle('on',q.d1t=='pct'&&+b.dataset.dch===o.d1));
 $$('[data-vch]',el).forEach(b=>b.classList.toggle('on',+b.dataset.vch===o.vat));
 const r=qqsCalc(o);if(!r||!isFinite(r.base)){$('kl-q-tot').textContent='—';$('kl-q-tots').textContent='Narxni kiriting';$('kl-q-tab').innerHTML='';$('kl-q-stk').innerHTML='';$('kl-q-lg').innerHTML='';renderRev();return}
 const s=v=>fx(v,2)+' so‘m';
 $('kl-q-tot').textContent=s(r.gross);$('kl-q-tots').textContent=(r.qty>1?'1 dona: '+s(r.per)+' · ':'')+(r.saved>0.004?'Tejaldi: '+s(r.saved):'Chegirma yo‘q');
 const rows=[['Asl narx'+(r.qty>1?` (${fx(r.qty)} dona)`:''),r.base]];
 if(r.d1>0)rows.push([`1-chegirma${q.d1t=='pct'?' ('+fx(o.d1)+'%)':''}`,-r.d1]);
 if(r.d2>0)rows.push([`2-chegirma (${fx(o.d2)}%)`,-r.d2]);
 if(r.disc>0)rows.push(['Chegirmadan keyin',r.after2,'b'],['Jami chegirma ('+fx(r.eff,2)+'%)',r.disc]);
 if(vatOn){rows.push(['QQSsiz summa',r.net],[`QQS (${fx(o.vat)}%)`,r.vat])}
 rows.push(['Jami to‘lov',r.gross,'t']);if(r.saved>0.004)rows.push(['Tejalgan pul',r.saved,'ok']);
 $('kl-q-tab').innerHTML=rows.map(([l,v,c])=>`<tr class="${c=='t'?'kl-tot':''}"><td>${esc(l)}</td><td class="n ${c=='ok'?'ok':v<0?'bad':''}">${v<0?'−':''}${esc(s(Math.abs(v)))}</td></tr>`).join('');
 const tot=Math.max(r.origGross,r.gross+r.saved)||1;const parts=[['Mahsulot',r.net,'var(--ink)'],['QQS',r.vat,'var(--info)'],['Tejaldi',r.saved,'var(--ok)']].filter(p=>p[1]>0.004);
 $('kl-q-stk').innerHTML=parts.map(p=>`<i style="width:${p[1]/tot*100}%;background:${p[2]}" title="${esc(p[0])}: ${esc(s(p[1]))}"></i>`).join('');
 $('kl-q-lg').innerHTML=parts.map(p=>`<span><i class="dotc" style="background:${p[2]}"></i>${esc(p[0])} ${Math.round(p[1]/tot*100)}%</span>`).join('');
 renderRev()}
function renderRev(){const f=val(st.qqs.rf),p=val(st.qqs.rp);const o=$('kl-q-rr');
 if(!isFinite(f)||!isFinite(p)){o.innerHTML='<span class="muted small">Ikkala maydonni to‘ldiring</span>';return}
 if(p>=100){o.innerHTML='<span class="bad small">Chegirma 100% dan kam bo‘lsin</span>';return}
 const orig=f/(1-p/100);o.innerHTML=`<div class="kl-res">${fx(orig,2)} so‘m</div><div class="kl-ex">${fx(f,2)} ÷ (1 − ${fx(p)} ÷ 100) · chegirma summasi: ${fx(orig-f,2)} so‘m</div>`}
function qqsText(){const o=qIn(),r=qqsCalc(o);if(!r)return'';const s=v=>fx(v,2)+' so‘m';const L=[`Asl narx: ${s(r.base)}`];
 if(r.d1>0)L.push(`1-chegirma: −${s(r.d1)}`);if(r.d2>0)L.push(`2-chegirma (${fx(o.d2)}%): −${s(r.d2)}`);
 if(st.qqs.vm!='none')L.push(`QQSsiz: ${s(r.net)}`,`QQS (${fx(o.vat)}%): ${s(r.vat)}`);L.push(`Jami: ${s(r.gross)}`);if(r.saved>0.004)L.push(`Tejaldi: ${s(r.saved)}`);return L.join('\n')}

/* ---- kasrlar ---- */
const frH=(f,cls)=>f.d===1?`<span class="${cls||''}">${f.n<0?'−':''}${grp(String(Math.abs(f.n)))}</span>`:`<span class="${cls||''}" style="display:inline-flex;align-items:center">${f.n<0?'−':''}<span class="kl-fr"><span>${grp(String(Math.abs(f.n)))}</span><span>${grp(String(f.d))}</span></span></span>`;
const mixH=m=>`<span style="display:inline-flex;align-items:center">${m.w<0?'−':''}${grp(String(Math.abs(m.w)))}<span class="kl-fr"><span>${m.n}</span><span>${m.d}</span></span></span>`;
const frT=f=>f.d===1?String(f.n):f.n+'/'+f.d;
function pie(f){const v=Math.abs(f.n)/f.d;const frac=v-Math.floor(v);const whole=Math.floor(v);const R=30,C=36;
 if(f.d>24||whole>3)return'';const parts=[];const mk=(fill,k,segs)=>{let s='';for(let i=0;i<segs;i++){const a0=i/segs*2*Math.PI-Math.PI/2,a1=(i+1)/segs*2*Math.PI-Math.PI/2;const x0=C+R*Math.cos(a0),y0=C+R*Math.sin(a0),x1=C+R*Math.cos(a1),y1=C+R*Math.sin(a1);
  s+=segs==1?`<circle cx="${C}" cy="${C}" r="${R}" style="fill:${i<fill?'var(--acc)':'var(--soft2)'};stroke:var(--card);stroke-width:1.5"/>`:`<path d="M${C},${C}L${x0.toFixed(2)},${y0.toFixed(2)}A${R},${R} 0 0 1 ${x1.toFixed(2)},${y1.toFixed(2)}Z" style="fill:${i<fill?'var(--acc)':'var(--soft2)'};stroke:var(--card);stroke-width:1.5"/>`}return`<svg class="kl-pie" viewBox="0 0 72 72" role="img" aria-label="Kasr tasviri">${s}</svg>`};
 for(let i=0;i<whole;i++)parts.push(mk(f.d,0,f.d));const rem=Math.round(frac*f.d);if(rem)parts.push(mk(rem,0,f.d));return`<div class="row tight">${parts.join('')}</div>`}
function renderKasr(){const k=st.kasr;$$('#kl-k-op button',el).forEach(b=>b.classList.toggle('on',b.dataset.op==k.op));
 const out=(id,h)=>{$(id).innerHTML=h};const err=m=>`<span class="bad small">${esc(m)}</span>`;
 try{const a=mixedIn(intv(k.w1),intv(k.n1),intv(k.d1)),b=mixedIn(intv(k.w2),intv(k.n2),intv(k.d2));const op=k.op=='−'?'-':k.op=='+'?'+':k.op;
  const R=fop(a,b,op);const r=R.r;const m=toMixed(r);let steps='';
  if(op=='+'||op=='-')steps=`Umumiy maxraj: ${R.l}. ${frT({n:R.n1,d:R.l})} ${op=='+'?'+':'−'} ${frT({n:R.n2,d:R.l})} = ${frT({n:op=='+'?R.n1+R.n2:R.n1-R.n2,d:R.l})}`;
  else if(op=='×')steps=`${frT(a)} × ${frT(b)} — suratlar va maxrajlar ko‘paytiriladi, so‘ng qisqartiriladi`;
  else steps=`${frT(a)} ÷ ${frT(b)} = ${frT(a)} × ${frT(R.b)} (ikkinchi kasr ag‘dariladi)`;
  out('kl-k-res',`<div class="row" style="gap:16px;align-items:center;margin-top:6px"><div class="kl-big">${frH(a)} ${esc(k.op)} ${frH(b)} = ${frH(r,'acc')}${m?' = '+mixH(m):''}</div>${pie(r)}</div>
   <div class="kl-ex">O‘nli ko‘rinishi: <b>${esc(frac2dec(r.n,r.d,60).s)}</b> · ${esc(steps)}</div>
   <div class="row" style="margin-top:6px"><button class="ghost sm" type="button" data-kcopy="${esc(frT(r))}">Nusxa: ${esc(frT(r))}</button>${m?`<button class="ghost sm" type="button" data-kcopy="${esc(m.w+' '+m.n+'/'+m.d)}">Nusxa: ${esc(m.w+' '+m.n+'/'+m.d)}</button>`:''}</div>`)}
 catch(e){out('kl-k-res',err(e.calc?e.message:'Hisoblab bo‘lmadi'))}
 try{const n=intv(k.sn),d=intv(k.sd);if(!Number.isInteger(n)||!Number.isInteger(d))throw E('Butun son kiriting');const r=fr(n,d);const g=gcd(n,d);const m=toMixed(r);
  out('kl-k-sres',`<div class="kl-big">${frH(r,'acc')}${m?' = '+mixH(m):''}</div><div class="kl-ex">EKUB(${grp(String(Math.abs(n)))}; ${grp(String(Math.abs(d)))}) = ${g||'—'}${g>1?` — surat va maxraj ${g} ga bo‘lindi`:' — kasr allaqachon qisqargan'}</div>`)}
 catch(e){out('kl-k-sres',err(e.calc?e.message:'Hisoblab bo‘lmadi'))}
 try{const s=String(k.dec).trim();if(!s)throw E('O‘nli kasr kiriting');const r=dec2frac(s);const m=toMixed(r);const md=Math.max(1,Math.min(1e9,Math.round(val(k.maxd))||1000));const ap=approx(r.n/r.d,md);
  const same=ap.n===r.n&&ap.d===r.d;
  out('kl-k-dres',`<div class="kl-big">${frH(r,'acc')}${m?' = '+mixH(m):''}</div><div class="kl-ex">Aniq kasr${r.d>1?' · maxraj '+grp(String(r.d)):''}${same?'':` · taxminan <b>${esc(frT(ap))}</b> (maxraj ≤ ${grp(String(md))}, xato ${fmtD(Math.abs(ap.n/ap.d-r.n/r.d))})`}</div><div class="row" style="margin-top:4px"><button class="ghost sm" type="button" data-kcopy="${esc(frT(r))}">Nusxa</button></div>`)}
 catch(e){out('kl-k-dres',err(e.calc?e.message:'Hisoblab bo‘lmadi'))}
 try{const n=intv(k.fn),d=intv(k.fd);if(!Number.isInteger(n)||!Number.isInteger(d))throw E('Butun son kiriting');const r=frac2dec(n,d);
  out('kl-k-fres',`<div class="kl-big acc" style="overflow-wrap:anywhere;word-break:break-all">${esc(r.s)}</div><div class="kl-ex">${r.rep?'Davriy kasr — qavs ichidagi raqamlar cheksiz takrorlanadi. ':r.fin?'Chekli o‘nli kasr. ':''}Foizda: ${fmtD(clean(n/d*100))}%</div><div class="row" style="margin-top:4px"><button class="ghost sm" type="button" data-kcopy="${esc(r.s)}">Nusxa</button></div>`)}
 catch(e){out('kl-k-fres',err(e.calc?e.message:'Hisoblab bo‘lmadi'))}
 {const a=String(k.ek).split(/[\s,;]+/).filter(Boolean).map(x=>Number(x.replace(/[−]/,'-')));
  if(a.length<2||a.some(x=>!Number.isSafeInteger(x)||x===0))out('kl-k-eres',err('Kamida ikkita noldan farqli butun son kiriting'));
  else{const g=a.reduce(gcd);let l=1,big=false;for(const x of a){l=lcm(l,x);if(!Number.isSafeInteger(l)){big=true;break}}
   out('kl-k-eres',`<div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="stat"><small>EKUB</small><b>${grp(String(g))}</b></div><div class="stat"><small>EKUK</small><b>${big?'juda katta':grp(String(l))}</b></div></div>`)}}}

/* ---- umumiy ---- */
function setTab(k){st.tab=k;save();$$('#kl-tabs button',el).forEach(b=>{const on=b.dataset.tab==k;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
 const calcTab=k=='oddiy'||k=='ilmiy';$('kl-p-calc').hidden=!calcTab;$('kl-sci').hidden=k!='ilmiy';
 ['foiz','qqs','kasr'].forEach(t=>$('kl-p-'+t).hidden=t!=k);
 if(k=='foiz')renderFoiz();if(k=='qqs')renderQqs();if(k=='kasr')renderKasr();
 if(calcTab)focusIn()}
function focusIn(){if(visible&&matchMedia('(pointer:fine)').matches&&!document.querySelector('.modal')){const i=inp();i.focus({preventScroll:true});const n=i.value.length;try{i.setSelectionRange(n,n)}catch(e){}}}
function fillInputs(){Object.keys(st.foiz).forEach(k=>{const i=el.querySelector(`[data-fz="${k}"]`);if(i)i.value=st.foiz[k]});
 Object.keys(st.qqs).forEach(k=>{const i=$('kl-q-'+k);if(i)i.value=st.qqs[k]});
 Object.keys(st.kasr).forEach(k=>{const i=$('kl-k-'+k);if(i)i.value=st.kasr[k]});$('kl-dec').value=st.dec}
function help(){modal('Kalkulyator tugmalari',`<div class="kl-help scroll"><table>
 <tr><td><kbd>0</kbd>–<kbd>9</kbd> <kbd>,</kbd> <kbd>.</kbd></td><td>Raqamlar va o‘nli vergul</td></tr>
 <tr><td><kbd>+</kbd> <kbd>-</kbd> <kbd>*</kbd> <kbd>/</kbd></td><td>Qo‘shish, ayirish, ko‘paytirish, bo‘lish</td></tr>
 <tr><td><kbd>^</kbd></td><td>Daraja: 2^10</td></tr><tr><td><kbd>%</kbd></td><td>Foiz: 200 + 10% = 220, 200 × 10% = 20</td></tr>
 <tr><td><kbd>!</kbd></td><td>Faktorial: 5! = 120</td></tr><tr><td><kbd>(</kbd> <kbd>)</kbd></td><td>Qavslar (oxiridagi yopilmagan qavs avtomatik yopiladi)</td></tr>
 <tr><td><kbd>Enter</kbd> <kbd>=</kbd></td><td>Hisoblash</td></tr><tr><td><kbd>Backspace</kbd></td><td>Oxirgi belgini (yoki funksiyani) o‘chirish</td></tr><tr><td><kbd>Esc</kbd> <kbd>Delete</kbd></td><td>Tozalash</td></tr>
 <tr><td><kbd>p</kbd></td><td>π soni</td></tr>
 <tr><td>sin cos tan ln log sqrt abs</td><td>Funksiya nomlarini yozish ham mumkin: sin(30), sqrt(2)</td></tr>
 <tr><td>Ans</td><td>Oxirgi natija; «=» dan keyin amal belgisini bossangiz hisob shu natijadan davom etadi</td></tr>
 <tr><td>2π, 3(4+1)</td><td>Yashirin ko‘paytirish qo‘llab-quvvatlanadi</td></tr></table></div>`)}

function init(root){el=root;st=load();
 el.innerHTML=css()+`<div class="head"><div><h2>Kalkulyator</h2><p class="sub">Oddiy va ilmiy hisob, foizlar, chegirma va QQS, kasrlar — barchasi bir joyda.</p></div><div class="row"><button class="ghost" type="button" id="kl-help">Tugmalar va yorliqlar</button></div></div>
 <div class="seg kl-tabs" role="tablist" id="kl-tabs" aria-label="Bo‘limlar">${TABS.map(([k,n])=>`<button type="button" role="tab" data-tab="${k}">${n}</button>`).join('')}</div>
 ${panelCalc()}${panelFoiz()}${panelQqs()}${panelKasr()}`;
 renderSci();fillInputs();renderHist();renderMem();
 const i=inp();i.value=st.expr||'';preview();setTab(st.tab);

 el.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||!el.contains(b))return;
  if(b.dataset.tab){setTab(b.dataset.tab);return}
  const a=b.dataset.a;
  if(a){if(a.startsWith('k:'))insert(a.slice(2));
   else if(a=='eq')equals();else if(a=='clr')clearAll();else if(a=='bs')backspace();else if(a=='neg')negate();
   else if(a=='mc'||a=='mr'||a=='mp'||a=='mm')memOp(a);
   else if(a=='inv'){st.inv=!st.inv;save();renderSci()}
   else if(a=='ang'){st.deg=!st.deg;save();renderAng();preview()}
   else if(a=='rnd'){const u=new Uint32Array(1);crypto.getRandomValues(u);insert(fmtIn(+(u[0]/4294967296).toFixed(6)))}
   if(matchMedia('(pointer:fine)').matches&&b.closest('.kl-calc'))inp().focus({preventScroll:true});return}
  if(b.dataset.ang){st.deg=b.dataset.ang=='deg';save();renderAng();preview();renderHist();return}
  if(b.dataset.he){const h=st.hist[+b.dataset.he];if(!h)return;done=false;$('kl-prev').textContent='';setExpr(h.e);focusIn();return}
  if(b.dataset.hr){const h=st.hist[+b.dataset.hr];if(!h)return;const m=fmtIn(h.r);insert(h.r<0&&inp().value&&!done?'('+m+')':m);focusIn();return}
  if(b.dataset.hc){const h=st.hist[+b.dataset.hc];if(h)copy(String(h.r).replace('.',','));return}
  if(b.id=='kl-hcopy'){if(!st.hist.length){toast('Tarix bo‘sh');return}copy(st.hist.map(h=>h.e+' = '+fmtD(h.r,st.dec)).join('\n'),b);return}
  if(b.id=='kl-hclr'){if(!st.hist.length){toast('Tarix allaqachon bo‘sh');return}const old=st.hist;st.hist=[];save();renderHist();toast(old.length+' ta yozuv o‘chirildi',{undo(){st.hist=old.concat(st.hist).slice(0,50);save();renderHist()}});return}
  if(b.id=='kl-help'){help();return}
  if(b.dataset.fcopy){const t=$('kl-fr'+b.dataset.fcopy).dataset.txt;if(t)copy(t,b);else toast('Natija yo‘q');return}
  if(b.dataset.dch){st.qqs.d1=b.dataset.dch;st.qqs.d1t='pct';$('kl-q-d1').value=st.qqs.d1;$('kl-q-d1t').value='pct';save();renderQqs();return}
  if(b.dataset.vch){st.qqs.vat=b.dataset.vch;if(st.qqs.vm=='none')st.qqs.vm='add';$('kl-q-vat').value=st.qqs.vat;save();renderQqs();return}
  if(b.dataset.vm){st.qqs.vm=b.dataset.vm;save();renderQqs();return}
  if(b.id=='kl-q-copy'){const t=qqsText();if(t)copy(t,b);return}
  if(b.id=='kl-q-reset'){const old=Object.assign({},st.qqs);st.qqs=Object.assign({},DEFQ);fillInputs();save();renderQqs();toast('Namuna qiymatlar qo‘yildi',{undo(){st.qqs=old;fillInputs();save();renderQqs()}});return}
  if(b.dataset.op){st.kasr.op=b.dataset.op;save();renderKasr();return}
  if(b.id=='kl-k-swap'){const k=st.kasr;[k.w1,k.n1,k.d1,k.w2,k.n2,k.d2]=[k.w2,k.n2,k.d2,k.w1,k.n1,k.d1];fillInputs();save();renderKasr();return}
  if(b.dataset.kcopy){copy(b.dataset.kcopy,b);return}});
 el.addEventListener('input',e=>{const t=e.target;
  if(t.id=='kl-in'){if(done){done=false;$('kl-prev').textContent=''}const s=t.selectionStart;setExpr(t.value,s);return}
  if(t.dataset.fz){st.foiz[t.dataset.fz]=t.value;saveSoon();renderFoiz();return}
  if(t.dataset.q){st.qqs[t.dataset.q]=t.value;saveSoon();renderQqs();return}
  if(t.dataset.k){st.kasr[t.dataset.k]=t.value;saveSoon();renderKasr();return}});
 el.addEventListener('change',e=>{const t=e.target;if(t.id=='kl-dec'){st.dec=t.value;save();preview();renderHist()}if(t.dataset.q=='d1t'){st.qqs.d1t=t.value;save();renderQqs()}});
 /* klaviatura: capture bosqichida — «/» bosilganda umumiy qidiruv oynasi ochilmasin */
 window.addEventListener('keydown',e=>{if(!visible||el.hidden||!(st.tab=='oddiy'||st.tab=='ilmiy'))return;if(document.querySelector('.modal,.pal'))return;if(e.ctrlKey||e.metaKey||e.altKey)return;
  const t=e.target,k=e.key;
  if(t.id=='kl-in'){if(k=='Enter'||k=='='){e.preventDefault();equals()}else if(k=='Escape'){e.preventDefault();clearAll()}
   else if(done&&k.length==1&&!/[\s]/.test(k)){/* natijadan keyin yozish */e.preventDefault();insert(k=='*'?'×':k=='/'?'÷':k=='-'?'−':k=='.'?',':k=='p'?'π':k)}
   else if(done&&k=='Backspace'){e.preventDefault();backspace()}
   else if(k=='p'){e.preventDefault();insert('π')}
   if(k=='/')e.stopPropagation();return}
  if(/INPUT|TEXTAREA|SELECT/.test(t.tagName||'')||t.isContentEditable)return;
  let ins=null;
  if(/^[0-9]$/.test(k))ins=k;else if(k=='.'||k==',')ins=',';else if(k=='+')ins='+';else if(k=='-')ins='−';else if(k=='*'||k=='x'||k=='X')ins='×';else if(k=='/'||k==':')ins='÷';
  else if(k=='^'||k=='('||k==')'||k=='%'||k=='!')ins=k;else if(k=='p')ins='π';
  if(ins){e.preventDefault();e.stopPropagation();insert(ins);return}
  if(k=='Enter'||k=='='){if(/BUTTON|A|SUMMARY/.test(t.tagName||'')&&k=='Enter')return;e.preventDefault();equals()}
  else if(k=='Backspace'){e.preventDefault();backspace()}
  else if(k=='Escape'||k=='Delete'){e.preventDefault();clearAll()}},true);
}

FI.app('kalkulyator',{init,
 onShow(){visible=true;if(st&&(st.tab=='oddiy'||st.tab=='ilmiy'))setTimeout(focusIn,0)},
 onHide(){visible=false;if(st)save()},
 summary(){const s=st||S.get(KEY,null);const h=s?(Array.isArray(s.hist)?s.hist:[]):sampleHist();
  if(!h.length)return{value:'0',label:'hisoblar tarixi bo‘sh'};const x=h[0];const v=fmtD(x.r);return{value:v.length>14?v.slice(0,13)+'…':v,label:(String(x.e).length>28?String(x.e).slice(0,27)+'…':x.e)+' · '+h.length+' ta hisob'}},
 _t:{tokenize,calc,fmtD,fmtIn,fmtExpr,mapCaret,foizCalc,qqsCalc,gcd,fr,mixedIn,fop,toMixed,dec2frac,frac2dec,approx,lcm,isPlainNum,fx}});
})();
