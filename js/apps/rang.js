/* ====== Rang vositalari ====== */
(function(){'use strict';
const {S,$,$$,esc,num,uid,cap,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const K='rang';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const r1=x=>Math.round(x*10)/10;

/* ---------- konvertatsiya ---------- */
function hex2rgb(h){h=String(h||'').trim().replace(/^#/,'');if(/^[0-9a-f]{3,4}$/i.test(h))h=h.split('').map(c=>c+c).join('');if(!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(h))return null;
 return{r:parseInt(h.slice(0,2),16),g:parseInt(h.slice(2,4),16),b:parseInt(h.slice(4,6),16)}}
const rgb2hex=c=>'#'+[c.r,c.g,c.b].map(x=>clamp(Math.round(x),0,255).toString(16).padStart(2,'0')).join('');
function rgb2hsl(c){const r=c.r/255,g=c.g/255,b=c.b/255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,s=0;const l=(mx+mn)/2;
 if(mx!=mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx==r?(g-b)/d+(g<b?6:0):mx==g?(b-r)/d+2:(r-g)/d+4;h*=60}return{h,s:s*100,l:l*100}}
function hsl2rgb(c){const h=((c.h%360)+360)%360,s=clamp(c.s,0,100)/100,l=clamp(c.l,0,100)/100;const a=s*Math.min(l,1-l);
 const f=n=>{const k=(n+h/30)%12;return l-a*Math.max(-1,Math.min(k-3,9-k,1))};return{r:f(0)*255,g:f(8)*255,b:f(4)*255}}
function rgb2cmyk(c){const r=c.r/255,g=c.g/255,b=c.b/255;const k=1-Math.max(r,g,b);if(k>=1)return{c:0,m:0,y:0,k:100};
 return{c:(1-r-k)/(1-k)*100,m:(1-g-k)/(1-k)*100,y:(1-b-k)/(1-k)*100,k:k*100}}
const cmyk2rgb=c=>({r:255*(1-c.c/100)*(1-c.k/100),g:255*(1-c.m/100)*(1-c.k/100),b:255*(1-c.y/100)*(1-c.k/100)});
function rgb2hsv(c){const r=c.r/255,g=c.g/255,b=c.b/255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;const h=rgb2hsl(c).h;return{h,s:mx?d/mx*100:0,v:mx*100}}
const hsl2hex=(h,s,l)=>rgb2hex(hsl2rgb({h,s,l}));
const hexHsl=h=>rgb2hsl(hex2rgb(h));
const norm=h=>{const c=hex2rgb(h);return c?rgb2hex(c):null};
const nums=s=>(String(s).match(/-?\d+(?:\.\d+)?/g)||[]).map(parseFloat);
/* har qanday yozuvni tushunish: #f50, f50, rgb(…), hsl(…), cmyk(…), "255, 79, 0" */
function parseAny(s,hint){s=String(s||'').trim().toLowerCase();if(!s)return null;
 if(/^#?[0-9a-f]{3,8}$/.test(s)&&(s[0]=='#'||!/^\d+$/.test(s)||hint=='hex')){const c=hex2rgb(s);return c?rgb2hex(c):null}
 const n=nums(s);const kind=/hsl/.test(s)?'hsl':/cmyk/.test(s)?'cmyk':/rgb/.test(s)?'rgb':hint||(n.length==4?'cmyk':'rgb');
 if(kind=='hsl'&&n.length>=3){if(n[0]<-360||n[0]>720||n[1]<0||n[1]>100||n[2]<0||n[2]>100)return null;return hsl2hex(n[0],n[1],n[2])}
 if(kind=='cmyk'&&n.length>=4){if(n.slice(0,4).some(x=>x<0||x>100))return null;return rgb2hex(cmyk2rgb({c:n[0],m:n[1],y:n[2],k:n[3]}))}
 if(kind=='rgb'&&n.length>=3){if(n.slice(0,3).some(x=>x<0||x>255))return null;return rgb2hex({r:n[0],g:n[1],b:n[2]})}
 return null}
const fmt={
 hex:h=>h.toUpperCase(),
 rgb:h=>{const c=hex2rgb(h);return`rgb(${c.r}, ${c.g}, ${c.b})`},
 hsl:h=>{const c=hexHsl(h);return`hsl(${Math.round(c.h)}, ${Math.round(c.s)}%, ${Math.round(c.l)}%)`},
 cmyk:h=>{const c=rgb2cmyk(hex2rgb(h));return`cmyk(${Math.round(c.c)}%, ${Math.round(c.m)}%, ${Math.round(c.y)}%, ${Math.round(c.k)}%)`},
 hsv:h=>{const c=rgb2hsv(hex2rgb(h));return`hsv(${Math.round(c.h)}, ${Math.round(c.s)}%, ${Math.round(c.v)}%)`}};
const fieldVal={hex:h=>h.toUpperCase(),rgb:h=>{const c=hex2rgb(h);return`${c.r}, ${c.g}, ${c.b}`},hsl:h=>{const c=hexHsl(h);return`${Math.round(c.h)}, ${Math.round(c.s)}%, ${Math.round(c.l)}%`},cmyk:h=>{const c=rgb2cmyk(hex2rgb(h));return`${Math.round(c.c)}, ${Math.round(c.m)}, ${Math.round(c.y)}, ${Math.round(c.k)}`}};

/* ---------- WCAG ---------- */
const chan=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};
const lum=h=>{const c=hex2rgb(h);return .2126*chan(c.r)+.7152*chan(c.g)+.0722*chan(c.b)};
function ratio(a,b){const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
const LEVELS=[['AA','oddiy matn',4.5],['AA','katta matn',3],['AAA','oddiy matn',7],['AAA','katta matn',4.5],['UI','tugma va belgilar',3]];
const textOn=h=>ratio(h,'#ffffff')>=ratio(h,'#111111')?'#ffffff':'#111111';
/* matn rangining yorug‘ligini surib, talabga yetadigan eng yaqin rangni topish */
function fixContrast(fg,bg,target){if(ratio(fg,bg)>=target)return fg;const c=hexHsl(fg);let best=null;
 for(let d=.5;d<=100;d+=.5){for(const sg of[-1,1]){const l=c.l+sg*d;if(l<0||l>100)continue;const x=hsl2hex(c.h,c.s,l);if(ratio(x,bg)>=target){best=x;break}}if(best)break}
 return best}

/* ---------- rang nomi (o‘zbekcha) ---------- */
function nameUz(h){const c=hexHsl(h);const{s,l}=c,H=c.h;
 if(l<=7)return 'qora';if(l>=96)return 'oq';
 if(s<12||(s<22&&(l<18||l>88)))return l<30?'to‘q kulrang':l>72?'och kulrang':'kulrang';
 let b;
 if(H<12||H>=345)b=l>=76?'pushti':(l<32&&s<70)?'jigarrang':'qizil';
 else if(H<42)b=l<40||(l<52&&s<55)?'jigarrang':'to‘q sariq';
 else if(H<66)b=l<30?'jigarrang':'sariq';
 else if(H<165)b='yashil';
 else if(H<200)b='moviy';
 else if(H<255)b='ko‘k';
 else if(H<290)b='binafsha';
 else b=l<35?'binafsha':'pushti';
 let p='';if(l>=74)p='och ';else if(l<=30&&b!='jigarrang')p='to‘q ';else if(l<=20)p='to‘q ';
 if(b=='to‘q sariq'&&p=='to‘q ')p='quyuq ';
 return(s<30?'xira ':'')+p+b}

/* ---------- palitralar ---------- */
const mix=(a,b,t)=>{const x=hex2rgb(a),y=hex2rgb(b);return rgb2hex({r:x.r+(y.r-x.r)*t,g:x.g+(y.g-x.g)*t,b:x.b+(y.b-x.b)*t})};
const STEPS=[50,100,200,300,400,500,600,700,800,900];
function shades(h){const W=[.92,.8,.62,.42,.2],B=[.16,.32,.48,.64];return STEPS.map((s,i)=>({s,h:i<5?mix(h,'#ffffff',W[i]):i==5?norm(h):mix(h,'#000000',B[i-6])}))}
const SCH=[['komp','Komplementar'],['split','Bo‘lingan komplementar'],['analog','Analog'],['triada','Triada'],['tetrada','Tetrada'],['mono','Monoxrom']];
function harmony(h,kind){const c=hexHsl(h);const H=d=>hsl2hex(c.h+d,c.s,c.l);
 switch(kind){
  case 'komp':return[norm(h),hsl2hex(c.h,c.s,clamp(c.l+22,8,94)),H(180),hsl2hex(c.h+180,c.s,clamp(c.l+22,8,94)),hsl2hex(c.h+180,c.s,clamp(c.l-18,6,94))];
  case 'split':return[norm(h),H(150),H(210),hsl2hex(c.h+150,c.s,clamp(c.l+20,8,94)),hsl2hex(c.h+210,c.s,clamp(c.l-15,6,94))];
  case 'analog':return[H(-60),H(-30),norm(h),H(30),H(60)];
  case 'triada':return[norm(h),H(120),H(240),hsl2hex(c.h+120,c.s,clamp(c.l+20,8,94)),hsl2hex(c.h+240,c.s,clamp(c.l-15,6,94))];
  case 'tetrada':return[norm(h),H(90),H(180),H(270)];
  default:return[-30,-15,0,15,30].map(d=>d?hsl2hex(c.h,c.s,clamp(c.l+d,5,95)):norm(h))}}
let seedR=Date.now()%2147483647;const rnd=()=>(seedR=seedR*16807%2147483647)/2147483647;
const GENS=[['avto','Aralash'],['analog','Analog'],['komp','Komplementar'],['triada','Triada'],['mono','Monoxrom'],['pastel','Pastel'],['toq','To‘q va boy']];
function genPalette(locks,kind,R){R=R||rnd;const n=locks.length;const lk=locks.find(Boolean);const base=lk?hexHsl(lk).h:R()*360;
 let k=kind=='avto'?['analog','komp','triada','mono','pastel'][Math.floor(R()*5)]:kind;
 const off={analog:[-40,-20,0,20,40],komp:[0,0,180,180,30],triada:[0,120,240,0,120],mono:[0,0,0,0,0],pastel:[0,40,80,160,220],toq:[0,30,180,210,330]}[k]||[0,30,60,90,120];
 const out=[];for(let i=0;i<n;i++){if(locks[i]){out.push(locks[i]);continue}
  let s,l;if(k=='pastel'){s=45+R()*30;l=78+R()*12}else if(k=='toq'){s=55+R()*35;l=18+R()*30}else if(k=='mono'){s=35+R()*50;l=15+i*(70/Math.max(1,n-1))+R()*6}else{s=40+R()*50;l=25+R()*55}
  out.push(hsl2hex(base+off[i%off.length]+(R()-.5)*12,s,l))}
 return out}

/* ---------- gradient ---------- */
function gradCss(g){const st=g.stops.slice().sort((a,b)=>a.p-b.p).map(s=>`${s.c} ${Math.round(s.p)}%`).join(', ');
 if(g.type=='radial')return`radial-gradient(${g.shape=='ellipse'?'ellipse':'circle'} at ${g.pos||'center'}, ${st})`;
 if(g.type=='conic')return`conic-gradient(from ${Math.round(g.ang)}deg at ${g.pos||'center'}, ${st})`;
 return`linear-gradient(${Math.round(g.ang)}deg, ${st})`}
const GPRE=[['Quyosh botishi',{type:'linear',ang:135,stops:[{c:'#ff4f00',p:0},{c:'#ff9a3c',p:50},{c:'#ffd27a',p:100}]}],['Dengiz',{type:'linear',ang:180,stops:[{c:'#0f8a8a',p:0},{c:'#1d6fb8',p:100}]}],['Tun',{type:'linear',ang:160,stops:[{c:'#141517',p:0},{c:'#2d1b69',p:60},{c:'#8e44ad',p:100}]}],['Bahor',{type:'linear',ang:90,stops:[{c:'#d4fc79',p:0},{c:'#96e6a1',p:100}]}],['Shirinlik',{type:'linear',ang:45,stops:[{c:'#ff9a9e',p:0},{c:'#fad0c4',p:55},{c:'#fbc2eb',p:100}]}],['Nur',{type:'radial',shape:'circle',pos:'center',ang:0,stops:[{c:'#fff6d5',p:0},{c:'#ffb347',p:45},{c:'#c62828',p:100}]}],['Kamalak',{type:'conic',ang:0,pos:'center',stops:[{c:'#ff0000',p:0},{c:'#ffff00',p:25},{c:'#00ff00',p:50},{c:'#00bfff',p:75},{c:'#ff0000',p:100}]}]];

/* ---------- ma’lumot ---------- */
const PRESET=['#ff4f00','#c62828','#d63384','#8e44ad','#4f46e5','#1d6fb8','#0ea5e9','#0f8a8a','#1f8a4c','#84cc16','#f0b429','#b7791f','#7c4a1e','#6b7280','#111214','#ffffff'];
function base(){return{v:1,cur:'#ff4f00',saved:[],pals:[],con:{fg:'#777777',bg:'#ffffff'},grad:{type:'linear',ang:135,shape:'circle',pos:'center',stops:[{c:'#ff4f00',p:0},{c:'#ffd27a',p:100}]},gen:{n:5,cols:[],locks:[],kind:'avto'},hist:[],ui:{tab:'tanla',harm:'komp'}}}
function seed(){const s=base();s.saved=['#ff4f00','#1d6fb8','#1f8a4c','#f0b429','#8e44ad','#111214'];
 s.pals=[{id:uid(),n:'O‘zbekiston bayrog‘i',cols:['#0099b5','#ffffff','#ce1126','#1eb53a']},{id:uid(),n:'Ilova ranglari',cols:['#ff4f00','#1d6fb8','#1f8a4c','#b7791f','#8e44ad']},{id:uid(),n:'Choyxona',cols:['#2e1f17','#7c4a1e','#c9a26b','#f3e3c3','#1f6f5c']}];
 s.gen.cols=genPalette([null,null,null,null,null],'avto');s.gen.locks=[false,false,false,false,false];return s}
function fix(s){const b=base();if(!s||typeof s!='object')return seed();if(!norm(s.cur))s.cur=b.cur;s.saved=(Array.isArray(s.saved)?s.saved:[]).map(norm).filter(Boolean);
 s.pals=(Array.isArray(s.pals)?s.pals:[]).filter(p=>p&&Array.isArray(p.cols)).map(p=>({id:p.id||uid(),n:p.n||'Palitra',cols:p.cols.map(norm).filter(Boolean)}));
 s.con=Object.assign(b.con,s.con||{});if(!norm(s.con.fg))s.con.fg='#777777';if(!norm(s.con.bg))s.con.bg='#ffffff';
 s.grad=Object.assign(b.grad,s.grad||{});if(!Array.isArray(s.grad.stops)||s.grad.stops.length<2)s.grad.stops=b.grad.stops;s.grad.stops=s.grad.stops.slice(0,5).map(x=>({c:norm(x.c)||'#888888',p:clamp(+x.p||0,0,100)}));
 s.gen=Object.assign(b.gen,s.gen||{});s.gen.n=clamp(+s.gen.n||5,3,8);if(!Array.isArray(s.gen.cols)||s.gen.cols.length!=s.gen.n)s.gen.cols=genPalette(Array(s.gen.n).fill(null),'avto');s.gen.cols=s.gen.cols.map(x=>norm(x)||'#888888');if(!Array.isArray(s.gen.locks)||s.gen.locks.length!=s.gen.n)s.gen.locks=Array(s.gen.n).fill(false);
 if(!Array.isArray(s.hist))s.hist=[];s.ui=Object.assign(b.ui,s.ui||{});return s}
function load(){const s=S.get(K,null);return s&&s.v?fix(s):seed()}

/* ---------- UI ---------- */
const CSS=`<style>
#rang .rg-tabs{margin-bottom:16px}
#rang .rg-top{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:18px;align-items:stretch}
#rang .rg-big{border-radius:16px;min-height:220px;padding:18px;display:flex;flex-direction:column;justify-content:space-between;border:1px solid var(--line)}
#rang .rg-big b{font:700 clamp(30px,5vw,46px)/1 'Geist Mono',ui-monospace,monospace;letter-spacing:-.02em}
#rang .rg-big span{font-size:17px;font-weight:500}
#rang .rg-big small{opacity:.8}
#rang .rg-f{display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:8px;align-items:center;margin-bottom:8px}
#rang .rg-f>span{font-weight:600;font-size:14px;color:var(--mut)}
#rang .rg-f input{font-family:'Geist Mono',ui-monospace,monospace}
#rang .rg-f input[aria-invalid=true]{border-color:var(--bad)}
#rang .rg-sl{display:grid;grid-template-columns:24px minmax(0,1fr) 54px;gap:8px;align-items:center}
#rang .rg-sl input[type=range]{-webkit-appearance:none;appearance:none;height:14px;border-radius:7px;min-height:14px;border:1px solid var(--line);margin:11px 0}
#rang .rg-sl input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;border-radius:50%;background:#fff;border:2px solid #333;box-shadow:0 1px 3px #0005}
#rang .rg-sl input[type=range]::-moz-range-thumb{width:20px;height:20px;border-radius:50%;background:#fff;border:2px solid #333}
#rang .rg-sl output{font-variant-numeric:tabular-nums;text-align:right;font-size:14px;color:var(--mut)}
#rang .rg-pick{width:64px;height:48px}
#rang .rg-sh{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:4px}
#rang .rg-sw{border:0;border-radius:10px;min-height:64px;padding:6px 4px;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;font:500 11px/1.25 'Geist Mono',ui-monospace,monospace;white-space:normal;text-align:left;overflow:hidden;box-shadow:inset 0 0 0 1px #0001}
#rang .rg-sw:hover{filter:brightness(1.04);background:var(--sw)}
#rang .rg-sw.cur{outline:3px solid var(--ink);outline-offset:2px}
#rang .rg-sw b{font-size:12px}
#rang .rg-pal{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,110px),1fr));gap:8px}
#rang .rg-pal .rg-sw{min-height:110px;font-size:13px}
#rang .rg-mini{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:6px}
#rang .rg-mini button{min-height:44px;border-radius:10px;padding:0;box-shadow:inset 0 0 0 1px #0002;background:var(--sw)}
#rang .rg-mini button:hover{background:var(--sw);transform:scale(1.06)}
#rang .rg-strip{display:flex;height:42px;border-radius:10px;overflow:hidden;box-shadow:inset 0 0 0 1px #0002;flex:1 1 180px;min-width:0}
#rang .rg-strip i{flex:1}
#rang .rg-hrow{display:grid;grid-template-columns:150px minmax(0,1fr);gap:10px;align-items:center;margin-bottom:6px}
#rang .rg-hrow .rg-strip{height:34px}
#rang .rg-hrow button{text-align:left;justify-content:flex-start}
#rang .rg-ratio{font:700 clamp(40px,8vw,64px)/1 Geist,sans-serif;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
#rang .rg-lv{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:8px}
#rang .rg-lv>div{border-radius:10px;padding:8px 12px;background:var(--soft);display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px}
#rang .rg-lv .ok b{color:var(--ok)}#rang .rg-lv .no b{color:var(--bad)}
#rang .rg-sample{border-radius:14px;padding:18px;border:1px solid var(--line)}
#rang .rg-sample p{margin:0 0 8px}
#rang .rg-ci{display:grid;grid-template-columns:52px minmax(0,1fr);gap:8px;align-items:center}
#rang .rg-gp{height:220px;border-radius:16px;border:1px solid var(--line)}
#rang .rg-stop{display:grid;grid-template-columns:48px minmax(0,110px) minmax(0,1fr) 52px 40px;gap:8px;align-items:center;margin-bottom:6px}
#rang .rg-stop input[type=color]{width:48px;height:40px}
#rang .rg-css{font-family:'Geist Mono',ui-monospace,monospace;font-size:14px;min-height:76px}
#rang .rg-gen{display:grid;grid-template-columns:repeat(var(--n,5),minmax(0,1fr));gap:8px;min-height:300px}
#rang .rg-gs{border-radius:14px;display:flex;flex-direction:column;justify-content:flex-end;padding:10px;gap:4px;position:relative;box-shadow:inset 0 0 0 1px #0002;min-width:0}
#rang .rg-gs .rg-cp{all:unset;cursor:pointer;font:700 15px/1.2 'Geist Mono',ui-monospace,monospace;overflow-wrap:anywhere;border-radius:6px}
#rang .rg-gs .rg-cp:focus-visible{outline:2px solid currentColor;outline-offset:2px}
#rang .rg-gs small{font-size:12px;opacity:.85;overflow-wrap:anywhere}
#rang .rg-gs .rg-lk{position:absolute;top:8px;right:8px;width:38px;min-height:38px;padding:0;border-radius:10px;background:color-mix(in srgb,currentColor 14%,transparent);color:inherit;font-size:16px}
#rang .rg-gs .rg-lk[aria-pressed=true]{background:color-mix(in srgb,currentColor 30%,transparent)}
#rang .rg-plist{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:10px}
#rang .rg-plist li{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;border:1px solid var(--line);border-radius:var(--r);padding:10px 12px}
#rang .rg-sv{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}
#rang .rg-sv>div{border-radius:12px;overflow:hidden;border:1px solid var(--line);display:flex;flex-direction:column}
#rang .rg-sv>div>button:first-child{min-height:60px;border-radius:0;background:var(--sw)}
#rang .rg-sv .row{padding:4px 4px 4px 8px;justify-content:space-between;font:500 12px 'Geist Mono',monospace}
#rang kbd{font-size:12px}
@media(max-width:820px){#rang .rg-top{grid-template-columns:minmax(0,1fr)}#rang .rg-big{min-height:150px}}
@media(max-width:600px){#rang .rg-sh{grid-template-columns:repeat(5,minmax(0,1fr))}#rang .rg-gen{grid-template-columns:minmax(0,1fr);min-height:0}#rang .rg-gs{min-height:76px;flex-direction:row;align-items:center;justify-content:flex-start;padding-right:56px}#rang .rg-gs .rg-lk{top:50%;transform:translateY(-50%)}#rang .rg-hrow{grid-template-columns:minmax(0,1fr)}#rang .rg-stop{grid-template-columns:44px minmax(0,1fr) 40px;}#rang .rg-stop .rg-sp{grid-column:1/-1;order:5}#rang .rg-stop output{display:none}}
</style>`;
let st=null,el=null;
const save=()=>S.set(K,st);
const saveD=debounce(save,400);
const sw=(h,lbl,extra)=>`<button type="button" class="rg-sw${extra||''}" style="--sw:${h};background:${h};color:${textOn(h)}" data-a="pick" data-h="${h}" title="${esc(fmt.hex(h)+' — '+nameUz(h))}">${lbl||''}</button>`;
const lockI=on=>`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 11h12v10H6z ${on?'M8 11V8a4 4 0 0 1 8 0v3':'M8 11V8a4 4 0 0 1 7.6-1.8'}"/></svg>`;
const strip=cols=>`<div class="rg-strip" aria-hidden="true">${cols.map(c=>`<i style="background:${c}"></i>`).join('')}</div>`;

function init(sec){el=sec;st=load();save();
 el.innerHTML=CSS+`<div class="head"><div><h2>Rang vositalari</h2><p class="sub">Rang tanlash va formatlar (HEX, RGB, HSL, CMYK), palitralar, WCAG kontrast tekshiruvi, gradient va tasodifiy uyg‘un palitra.</p></div></div>
 <div class="seg rg-tabs" role="tablist" aria-label="Bo‘limlar">${[['tanla','Rang'],['garm','Palitra'],['kont','Kontrast'],['grad','Gradient'],['tas','Tasodifiy'],['saql','Saqlanganlar']].map(([k,t])=>`<button type="button" role="tab" data-tab="${k}">${t}</button>`).join('')}</div>
 <div id="rg-body"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('input',onInput);el.addEventListener('change',onChange);
 render()}
function render(){$$('.rg-tabs button',el).forEach(b=>{const on=b.dataset.tab==st.ui.tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
 const b=$('rg-body');if(!b)return;const t=st.ui.tab;
 b.innerHTML=t=='garm'?vGarm():t=='kont'?vKont():t=='grad'?vGrad():t=='tas'?vTas():t=='saql'?vSaql():vTanla();
 if(t=='tanla')paint();if(t=='kont')paintK();if(t=='grad')paintG()}

/* --- Rang --- */
function vTanla(){const ed='EyeDropper' in window;
 return`<div class="rg-top"><div class="rg-big" id="rg-big"><div><span id="rg-nm"></span><br><small id="rg-hint"></small></div><b id="rg-hx"></b></div>
 <div><div class="row" style="margin-bottom:10px"><input type="color" class="rg-pick" id="rg-pick" aria-label="Rang tanlagich"><button type="button" class="ghost" data-a="eye" ${ed?'':'disabled title="Brauzeringiz ekrandan rang olishni qo‘llamaydi (Chrome/Edge kompyuterda ishlaydi)"'}>Ekrandan olish</button><button type="button" class="ghost" data-a="rand1">Tasodifiy</button><button type="button" data-a="savec">Saqlash</button></div>
  ${[['hex','HEX'],['rgb','RGB'],['hsl','HSL'],['cmyk','CMYK']].map(([k,t])=>`<div class="rg-f"><span>${t}</span><input id="rg-${k}" data-fmt="${k}" autocomplete="off" spellcheck="false" aria-label="${t} qiymati"><button type="button" class="ghost sm" data-a="cp" data-f="${k}">Nusxa</button></div>`).join('')}
  <div class="rg-sl"><span title="Ton">T</span><input type="range" id="rg-sh" min="0" max="360" step="1" aria-label="Ton (hue)"><output id="rg-oh"></output></div>
  <div class="rg-sl"><span title="To‘yinganlik">S</span><input type="range" id="rg-ss" min="0" max="100" step="1" aria-label="To‘yinganlik"><output id="rg-os"></output></div>
  <div class="rg-sl"><span title="Yorug‘lik">L</span><input type="range" id="rg-sl2" min="0" max="100" step="1" aria-label="Yorug‘lik"><output id="rg-ol"></output></div>
  <div class="row tight" style="margin-top:6px"><button type="button" class="ghost sm" data-a="cp" data-f="css">CSS o‘zgaruvchi</button><button type="button" class="ghost sm" data-a="cp" data-f="hsv">HSV</button><button type="button" class="ghost sm" data-a="cp" data-f="nohash">HEX (#siz)</button><button type="button" class="ghost sm" data-a="cp" data-f="all">Hammasi</button></div>
 </div></div>
 <h3>Ochroq va to‘qroq tuslar (50–900)</h3><div class="rg-sh" id="rg-shd"></div>
 <div class="row" style="margin-top:8px"><button type="button" class="ghost sm" data-a="cpshades">CSS o‘zgaruvchilar sifatida nusxa</button><span class="muted small">Tusni bossangiz — asosiy rang bo‘ladi.</span></div>
 <h3>Matn bilan o‘qilishi</h3><div class="grid" id="rg-qk"></div>
 <h3>Tayyor ranglar</h3><div class="rg-mini">${PRESET.map(h=>`<button type="button" style="--sw:${h}" data-a="pick" data-h="${h}" aria-label="${esc(nameUz(h)+' '+h)}" title="${esc(h.toUpperCase()+' — '+nameUz(h))}"></button>`).join('')}</div>`}
function paint(from){const h=st.cur,c=hexHsl(h);const big=$('rg-big');if(!big)return;big.style.background=h;big.style.color=textOn(h);
 $('rg-hx').textContent=h.toUpperCase();$('rg-nm').textContent=cap(nameUz(h));$('rg-hint').textContent=fmt.rgb(h)+' · '+fmt.hsl(h);
 if(from!='pick')$('rg-pick').value=h;
 ['hex','rgb','hsl','cmyk'].forEach(k=>{const i=$('rg-'+k);if(i&&from!=k){i.value=fieldVal[k](h);i.removeAttribute('aria-invalid')}});
 if(from!='sl'){$('rg-sh').value=Math.round(c.h);$('rg-ss').value=Math.round(c.s);$('rg-sl2').value=Math.round(c.l)}
 paintSl();
 $('rg-shd').innerHTML=shades(h).map(x=>sw(x.h,`<b>${x.s}</b>${x.h.toUpperCase().slice(1)}`,x.s==500?' cur':'')).join('');
 const w=ratio(h,'#ffffff'),k=ratio(h,'#000000');
 $('rg-qk').innerHTML=[['#ffffff','Oq fonda'],['#000000','Qora fonda']].map(([bg,t])=>{const r=ratio(h,bg);return`<div class="stat" style="background:${bg};color:${h};border:1px solid var(--line)"><small style="color:${bg=='#ffffff'?'#5b6068':'#9ca2aa'}">${t} (rang — matn)</small><b style="color:${h}">${num(r,2)} : 1</b><small style="color:${bg=='#ffffff'?'#5b6068':'#9ca2aa'}">${r>=7?'AAA':r>=4.5?'AA':r>=3?'faqat katta matn':'o‘qish qiyin'}</small></div>`}).join('')+`<div class="stat"><small>Bu rang ustidagi matn</small><b>${w>=k?'Oq':'Qora'}</b><small>${num(Math.max(w,k),2)} : 1 kontrast</small></div>`}
function paintSl(){const h=+$('rg-sh').value,s=+$('rg-ss').value,l=+$('rg-sl2').value;
 $('rg-sh').style.background=`linear-gradient(90deg,${[0,60,120,180,240,300,360].map(x=>hsl2hex(x,s,l)).join(',')})`;
 $('rg-ss').style.background=`linear-gradient(90deg,${hsl2hex(h,0,l)},${hsl2hex(h,100,l)})`;
 $('rg-sl2').style.background=`linear-gradient(90deg,#000,${hsl2hex(h,s,50)},#fff)`;
 $('rg-oh').textContent=h+'°';$('rg-os').textContent=s+'%';$('rg-ol').textContent=l+'%'}
function setCur(h,from){h=norm(h);if(!h)return;st.cur=h;saveD();if(st.ui.tab=='tanla')paint(from)}

/* --- Palitra --- */
function vGarm(){const h=st.cur,k=st.ui.harm;const cols=harmony(h,k);
 return`<div class="row" style="margin-bottom:12px"><input type="color" id="rg-gpick" value="${h}" aria-label="Asosiy rang" style="width:56px;height:44px"><input id="rg-ghex" value="${h.toUpperCase()}" style="max-width:150px;font-family:'Geist Mono',monospace" aria-label="Asosiy rang (HEX)"><span class="muted">${esc(cap(nameUz(h)))}</span></div>
 <div class="seg" role="group" aria-label="Uyg‘unlik turi" style="margin-bottom:12px">${SCH.map(([id,t])=>`<button type="button" data-a="harm" data-k="${id}" class="${k==id?'on':''}">${t}</button>`).join('')}</div>
 <div class="rg-pal">${cols.map(c=>sw(c,`<b>${c.toUpperCase()}</b>${esc(nameUz(c))}`)).join('')}</div>
 <div class="row" style="margin-top:10px"><button type="button" data-a="savepal" data-cols="${cols.join(',')}">Palitrani saqlash</button><button type="button" class="ghost" data-a="cplist" data-cols="${cols.join(',')}">HEX ro‘yxat nusxasi</button><button type="button" class="ghost" data-a="cpvars" data-cols="${cols.join(',')}">CSS o‘zgaruvchilar</button><span class="muted small">Rangni bossangiz — asosiy rang bo‘ladi.</span></div>
 <p class="muted small">${{komp:'Komplementar — rang doirasida qarama-qarshi (180°) ranglar: kuchli kontrast, urg‘u uchun.',split:'Bo‘lingan komplementar — qarama-qarshi rangning ikki qo‘shnisi (150° va 210°): kontrast, lekin yumshoqroq.',analog:'Analog — yonma-yon ranglar (±30°, ±60°): tinch, tabiiy uyg‘unlik.',triada:'Triada — doirada teng uzoqlikdagi uch rang (120°): yorqin va muvozanatli.',tetrada:'Tetrada — to‘rt rang (90° oraliq): boy palitra, bittasini asosiy qilib oling.',mono:'Monoxrom — bitta ton, turli yorug‘lik: sokin, zamonaviy ko‘rinish.'}[k]}</p>
 <h3>Barcha uyg‘unliklar</h3>${SCH.map(([id,t])=>`<div class="rg-hrow"><button type="button" class="ghost sm" data-a="harm" data-k="${id}">${t}</button>${strip(harmony(h,id))}</div>`).join('')}
 <h3>Tuslar shkalasi 50–900</h3><div class="scroll"><table><tr><th>Daraja</th><th>Rang</th><th>HEX</th><th>RGB</th><th class="n">Oq fonda</th></tr>${shades(h).map(x=>`<tr><td><b>${x.s}</b></td><td><span class="dotc" style="background:${x.h};width:28px;height:20px;border-radius:5px;box-shadow:inset 0 0 0 1px #0002"></span></td><td class="mono"><button type="button" class="link mono" data-a="cpx" data-v="${x.h}">${x.h.toUpperCase()}</button></td><td class="mono tiny">${fmt.rgb(x.h)}</td><td class="n">${num(ratio(x.h,'#ffffff'),2)}</td></tr>`).join('')}</table></div>
 <div class="row" style="margin-top:8px"><button type="button" class="ghost sm" data-a="cpshades">CSS o‘zgaruvchilar</button><button type="button" class="ghost sm" data-a="cptw">Tailwind sozlamasi</button><button type="button" class="ghost sm" data-a="saveshades">Shkalani palitra qilib saqlash</button></div>`}

/* --- Kontrast --- */
function vKont(){const c=st.con;const inp=(k,t)=>`<div><div class="muted small" style="margin-bottom:4px">${t}</div><div class="rg-ci"><input type="color" id="rg-k${k}p" value="${c[k]}" aria-label="${t}" style="width:52px;height:44px"><input id="rg-k${k}" value="${c[k].toUpperCase()}" autocomplete="off" spellcheck="false" aria-label="${t} (HEX, RGB yoki HSL)" style="font-family:'Geist Mono',monospace"></div></div>`;
 return`<div class="grid g2" style="align-items:end">${inp('fg','Matn rangi')}${inp('bg','Fon rangi')}</div>
 <div class="row" style="margin:10px 0 16px"><button type="button" class="ghost sm" data-a="kswap">⇄ Almashtirish</button><button type="button" class="ghost sm" data-a="kcur">Joriy rangni matnga</button><button type="button" class="ghost sm" data-a="kcurb">Joriy rangni fonga</button></div>
 <div class="grid g2"><div class="stack"><div><div class="muted small">Kontrast nisbati</div><div class="rg-ratio" id="rg-kr"></div><div class="muted small" id="rg-kv"></div></div><div class="rg-lv" id="rg-kl"></div><div id="rg-kf"></div></div>
 <div class="rg-sample" id="rg-ks"><p style="font-size:16px">Oddiy matn (16 px): Bugun havo ochiq, bog‘da gullar ochildi.</p><p style="font-size:24px;line-height:1.25">Katta matn (24 px)</p><p style="font-size:19px;font-weight:700">Qalin katta matn (19 px)</p><p class="small" style="margin:0">Kichik izoh (14 px) — eng ko‘p tekshiriladigan joy.</p><button type="button" id="rg-kb" tabindex="-1" style="margin-top:10px">Tugma namunasi</button></div></div>
 <p class="muted small">WCAG 2.1: oddiy matn uchun AA — kamida 4,5:1, AAA — 7:1; katta matn (24 px dan yoki 18,7 px qalin) uchun AA — 3:1, AAA — 4,5:1; tugma chegarasi va belgilar — 3:1. Shaffof (alpha) ranglar hisobga olinmaydi.</p>`}
function paintK(){const c=st.con;const r=ratio(c.fg,c.bg);$('rg-kr').textContent=num(r,2)+' : 1';
 $('rg-kv').textContent=r>=7?'A’lo — barcha matnlar uchun':r>=4.5?'Yaxshi — oddiy matn uchun yetarli':r>=3?'Faqat katta matn va belgilar uchun':'Yomon — o‘qish qiyin';
 $('rg-kl').innerHTML=LEVELS.map(([a,b,t])=>`<div class="${r>=t?'ok':'no'}"><span>${a} · ${b}<br><span class="muted tiny">${num(t,1)}:1 kerak</span></span><b>${r>=t?'O‘tdi':'O‘tmadi'}</b></div>`).join('');
 const s=$('rg-ks');s.style.background=c.bg;s.style.color=c.fg;const b=$('rg-kb');b.style.background=c.fg;b.style.color=c.bg;
 const fx=[[4.5,'AA (oddiy matn)'],[7,'AAA (oddiy matn)']].filter(([t])=>r<t).map(([t,lb])=>{const f=fixContrast(c.fg,c.bg,t),g=fixContrast(c.bg,c.fg,t);
  return`<div class="box stack" style="padding:12px"><b class="small">${lb} uchun tavsiya</b>${f?`<div class="row tight"><span class="dotc" style="background:${f};width:22px;height:22px;border-radius:6px;box-shadow:inset 0 0 0 1px #0003"></span><span class="mono small">Matn: ${f.toUpperCase()} (${num(ratio(f,c.bg),2)}:1)</span><button type="button" class="sm" data-a="kfix" data-k="fg" data-v="${f}">Qo‘llash</button></div>`:''}${g?`<div class="row tight"><span class="dotc" style="background:${g};width:22px;height:22px;border-radius:6px;box-shadow:inset 0 0 0 1px #0003"></span><span class="mono small">yoki fon: ${g.toUpperCase()} (${num(ratio(c.fg,g),2)}:1)</span><button type="button" class="ghost sm" data-a="kfix" data-k="bg" data-v="${g}">Qo‘llash</button></div>`:''}${!f&&!g?'<span class="muted small">Faqat yorug‘likni o‘zgartirib yetib bo‘lmaydi — boshqa ton tanlang.</span>':''}</div>`}).join('');
 $('rg-kf').innerHTML=fx||'<div class="box small ok" style="padding:12px">Barcha matn darajalaridan o‘tdi.</div>'}
function setK(k,h,from){h=norm(h);if(!h)return false;st.con[k]=h;saveD();if(from!='p'){const p=$('rg-k'+k+'p');if(p)p.value=h}if(from!='t'){const t=$('rg-k'+k);if(t){t.value=h.toUpperCase();t.removeAttribute('aria-invalid')}}paintK();return true}

/* --- Gradient --- */
function vGrad(){const g=st.grad;
 return`<div class="rg-gp" id="rg-gp" role="img" aria-label="Gradient ko‘rinishi"></div>
 <div class="row" style="margin:12px 0"><div class="seg" role="group" aria-label="Gradient turi">${[['linear','Chiziqli'],['radial','Radial'],['conic','Konussimon']].map(([k,t])=>`<button type="button" data-a="gtype" data-k="${k}" class="${g.type==k?'on':''}">${t}</button>`).join('')}</div>
  ${g.type=='radial'?`<select id="rg-gshape" style="width:auto" aria-label="Shakl"><option value="circle" ${g.shape!='ellipse'?'selected':''}>Doira</option><option value="ellipse" ${g.shape=='ellipse'?'selected':''}>Ellips</option></select>`:''}
  ${g.type!='linear'?`<select id="rg-gpos" style="width:auto" aria-label="Markaz">${[['center','Markazda'],['top','Tepada'],['bottom','Pastda'],['left','Chapda'],['right','O‘ngda'],['top left','Yuqori chapda'],['bottom right','Pastki o‘ngda']].map(([v,t])=>`<option value="${v}" ${g.pos==v?'selected':''}>${t}</option>`).join('')}</select>`:''}</div>
 ${g.type!='radial'?`<div class="rg-sl" style="grid-template-columns:110px minmax(0,1fr) 64px"><span class="small muted">Burchak</span><input type="range" id="rg-gang" min="0" max="360" step="1" value="${Math.round(g.ang)}" aria-label="Burchak"><output id="rg-goa">${Math.round(g.ang)}°</output></div>
  <div class="chips" style="margin:4px 0 12px">${[0,45,90,135,180,225,270,315].map(a=>`<button type="button" class="chip" data-a="gang" data-v="${a}">${a}°</button>`).join('')}</div>`:''}
 <h3 style="margin-top:6px">Rang nuqtalari (${g.stops.length} / 5)</h3>
 <div id="rg-stops">${g.stops.map((s,i)=>`<div class="rg-stop"><input type="color" value="${s.c}" data-gs="c" data-i="${i}" aria-label="${i+1}-rang"><input value="${s.c.toUpperCase()}" data-gs="t" data-i="${i}" aria-label="${i+1}-rang HEX" style="font-family:'Geist Mono',monospace"><input type="range" class="rg-sp" min="0" max="100" value="${Math.round(s.p)}" data-gs="p" data-i="${i}" aria-label="${i+1}-rang joyi"><output>${Math.round(s.p)}%</output><button type="button" class="x" data-a="gdel" data-i="${i}" aria-label="Olib tashlash" ${g.stops.length<=2?'disabled':''}>×</button></div>`).join('')}</div>
 <div class="row"><button type="button" class="ghost sm" data-a="gadd" ${g.stops.length>=5?'disabled':''}>+ Rang qo‘shish</button><button type="button" class="ghost sm" data-a="grev">⇄ Teskari</button><button type="button" class="ghost sm" data-a="geven">Teng taqsimlash</button><button type="button" class="ghost sm" data-a="grand">Tasodifiy</button><button type="button" class="ghost sm" data-a="gcur">Joriy rangdan</button></div>
 <h3>Tayyor gradientlar</h3><div class="chips">${GPRE.map(([n,p],i)=>`<button type="button" class="chip" data-a="gpre" data-i="${i}"><i class="dotc" style="background:${gradCss(p)};width:18px;height:18px"></i>${esc(n)}</button>`).join('')}</div>
 <h3>CSS kodi</h3><textarea class="rg-css" id="rg-gcss" readonly aria-label="CSS kodi"></textarea>
 <div class="row" style="margin-top:8px"><button type="button" data-a="gcopy">CSS nusxa olish</button><button type="button" class="ghost" data-a="gcopy2">Faqat qiymat</button><button type="button" class="ghost" data-a="gsave">Ranglarini palitra qilib saqlash</button></div>`}
function paintG(){const g=st.grad,css=gradCss(g);const p=$('rg-gp');if(p)p.style.background=css;const t=$('rg-gcss');if(t)t.value=`background: ${g.stops[0].c};\nbackground: ${css};`}

/* --- Tasodifiy --- */
function vTas(){const g=st.gen;
 return`<div class="row" style="margin-bottom:12px"><button type="button" data-a="regen">Yangilash <kbd style="background:transparent;color:inherit;border-color:currentColor">Space</kbd></button>
  <select id="rg-gkind" style="width:auto" aria-label="Uslub">${GENS.map(([k,t])=>`<option value="${k}" ${g.kind==k?'selected':''}>${t}</option>`).join('')}</select>
  <select id="rg-gn" style="width:auto" aria-label="Ranglar soni">${[3,4,5,6,7,8].map(n=>`<option value="${n}" ${g.n==n?'selected':''}>${n} ta rang</option>`).join('')}</select>
  <button type="button" class="ghost" data-a="tback" ${st.hist.length?'':'disabled'}>Oldingisi</button><span class="grow"></span><button type="button" class="ghost" data-a="tsave">Saqlash</button><button type="button" class="ghost" data-a="cplist" data-cols="${g.cols.join(',')}">Nusxa</button></div>
 <div class="rg-gen" style="--n:${g.n}">${g.cols.map((c,i)=>{const tc=textOn(c);return`<div class="rg-gs" style="background:${c};color:${tc}"><button type="button" class="rg-lk" data-a="lock" data-i="${i}" aria-pressed="${!!g.locks[i]}" aria-label="${g.locks[i]?'Qulfdan chiqarish':'Qulflash'}" title="${g.locks[i]?'Qulflangan — yangilanganda o‘zgarmaydi':'Qulflash'}">${lockI(g.locks[i])}</button><button type="button" class="rg-cp" data-a="cpx" data-v="${c}" title="Nusxa olish">${c.toUpperCase()}</button><small>${esc(nameUz(c))}</small></div>`}).join('')}</div>
 <p class="muted small">Yoqqan rangni qulflang va <kbd>Space</kbd> (yoki “Yangilash”) bosing — qolganlari unga mos ravishda yangilanadi. Kodni bossangiz nusxa olinadi.</p>
 <div class="row tight">${g.cols.map((c,i)=>`<button type="button" class="ghost sm" data-a="pick" data-h="${c}"><i class="dotc" style="background:${c}"></i> ${i+1}-rangni tahrirlash</button>`).join('')}</div>`}
function regen(){const g=st.gen;st.hist.unshift({cols:g.cols.slice()});if(st.hist.length>15)st.hist.length=15;g.cols=genPalette(g.cols.map((c,i)=>g.locks[i]?c:null),g.kind);save();if(st.ui.tab=='tas')render()}

/* --- Saqlanganlar --- */
function vSaql(){return`<div class="row between"><h3 style="margin:0">Ranglar <span class="muted small">${st.saved.length} ta</span></h3><div class="row tight"><button type="button" class="ghost sm" data-a="cplist" data-cols="${st.saved.join(',')}" ${st.saved.length?'':'disabled'}>Hammasini nusxalash</button><button type="button" class="ghost sm" data-a="savec">+ Joriy rangni qo‘shish</button></div></div>
 ${st.saved.length?`<div class="rg-sv" style="margin-top:10px">${st.saved.map((h,i)=>`<div><button type="button" style="--sw:${h}" data-a="pick" data-h="${h}" aria-label="${esc(h+' — tanlash')}" title="${esc(nameUz(h))}"></button><div class="row"><button type="button" class="link mono" data-a="cpx" data-v="${h}">${h.toUpperCase()}</button><button type="button" class="x" style="width:32px;min-height:32px;font-size:18px" data-a="sdel" data-i="${i}" aria-label="O‘chirish">×</button></div></div>`).join('')}</div>`:`<div class="empty" style="margin-top:10px">Saqlangan rang yo‘q.</div>`}
 <div class="row between" style="margin-top:24px"><h3 style="margin:0">Palitralar <span class="muted small">${st.pals.length} ta</span></h3><button type="button" class="ghost sm" data-a="pimport">Matndan qo‘shish</button></div>
 ${st.pals.length?`<ul class="rg-plist" style="margin-top:10px">${st.pals.map(p=>`<li>${strip(p.cols)}<div style="flex:1 1 160px;min-width:0"><b>${esc(p.n)}</b><div class="muted tiny mono" style="overflow-wrap:anywhere">${p.cols.map(c=>c.toUpperCase()).join(' ')}</div></div><div class="row tight"><button type="button" class="ghost sm" data-a="cplist" data-cols="${p.cols.join(',')}">HEX</button><button type="button" class="ghost sm" data-a="cpvars" data-cols="${p.cols.join(',')}">CSS</button><button type="button" class="ghost sm" data-a="popen" data-id="${p.id}">Ochish</button><button type="button" class="ghost sm" data-a="pren" data-id="${p.id}">Nomi</button><button type="button" class="x" data-a="pdel" data-id="${p.id}" aria-label="O‘chirish">×</button></div></li>`).join('')}</ul>`:`<div class="empty" style="margin-top:10px">Saqlangan palitra yo‘q. “Palitra” yoki “Tasodifiy” bo‘limida saqlang.</div>`}`}

/* --- hodisalar --- */
const vars=cols=>':root {\n'+cols.map((c,i)=>`  --rang-${i+1}: ${c};`).join('\n')+'\n}';
async function savePal(cols,def){const n=await promptBox('Palitra nomi',def||'Palitra '+(st.pals.length+1));if(n==null)return;st.pals.unshift({id:uid(),n:n.trim()||'Palitra',cols:cols.map(norm).filter(Boolean)});save();toast('Palitra saqlandi');if(st.ui.tab=='saql')render()}
async function onClick(e){const tb=e.target.closest('[data-tab]');if(tb){st.ui.tab=tb.dataset.tab;save();render();return}
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;const cols=b.dataset.cols?b.dataset.cols.split(',').filter(Boolean):[];
 if(a=='pick'){st.cur=norm(b.dataset.h)||st.cur;save();if(st.ui.tab=='tanla')paint();else if(st.ui.tab=='garm')render();else{st.ui.tab='tanla';render()}}
 else if(a=='cp'){const h=st.cur,f=b.dataset.f;const v=f=='css'?`--rang: ${h};`:f=='nohash'?h.slice(1).toUpperCase():f=='all'?[fmt.hex(h),fmt.rgb(h),fmt.hsl(h),fmt.cmyk(h),fmt.hsv(h)].join('\n'):fmt[f](h);copy(v,b)}
 else if(a=='cpx')copy(String(b.dataset.v).toUpperCase(),b.classList.contains('rg-cp')?null:b);
 else if(a=='eye'){if(!('EyeDropper' in window)){toast('Brauzeringiz ekrandan rang olishni qo‘llamaydi');return}try{const r=await new window.EyeDropper().open();if(r&&r.sRGBHex){const h=parseAny(r.sRGBHex)||norm(r.sRGBHex);if(h){setCur(h);toast('Rang olindi: '+h.toUpperCase())}}}catch(err){if(err&&err.name!='AbortError')toast('Ekrandan rang olib bo‘lmadi')}}
 else if(a=='rand1')setCur(hsl2hex(rnd()*360,45+rnd()*50,30+rnd()*45));
 else if(a=='savec'){if(st.saved.includes(st.cur)){toast('Bu rang allaqachon saqlangan');return}st.saved.unshift(st.cur);save();toast(st.cur.toUpperCase()+' saqlandi');if(st.ui.tab=='saql')render()}
 else if(a=='cpshades'){copy(':root {\n'+shades(st.cur).map(x=>`  --rang-${x.s}: ${x.h};`).join('\n')+'\n}',b)}
 else if(a=='cptw'){copy(`rang: {\n${shades(st.cur).map(x=>`  ${x.s}: '${x.h}',`).join('\n')}\n}`,b)}
 else if(a=='saveshades')savePal(shades(st.cur).map(x=>x.h),cap(nameUz(st.cur))+' tuslari');
 else if(a=='harm'){st.ui.harm=b.dataset.k;save();render()}
 else if(a=='savepal')savePal(cols);
 else if(a=='cplist')copy(cols.map(c=>c.toUpperCase()).join(', '),b);
 else if(a=='cpvars')copy(vars(cols),b);
 else if(a=='kswap'){const c=st.con;[c.fg,c.bg]=[c.bg,c.fg];save();render()}
 else if(a=='kcur'){st.con.fg=st.cur;save();render()}
 else if(a=='kcurb'){st.con.bg=st.cur;save();render()}
 else if(a=='kfix'){setK(b.dataset.k,b.dataset.v);save();toast('Qo‘llandi')}
 else if(a=='gtype'){st.grad.type=b.dataset.k;save();render()}
 else if(a=='gang'){st.grad.ang=+b.dataset.v;save();const r=$('rg-gang');if(r)r.value=st.grad.ang;const o=$('rg-goa');if(o)o.textContent=st.grad.ang+'°';paintG()}
 else if(a=='gdel'){if(st.grad.stops.length<=2)return;st.grad.stops.splice(+b.dataset.i,1);save();render()}
 else if(a=='gadd'){const s=st.grad.stops;if(s.length>=5)return;const so=s.slice().sort((x,y)=>x.p-y.p);let gi=0,gap=-1;for(let i=0;i<so.length-1;i++){const d=so[i+1].p-so[i].p;if(d>gap){gap=d;gi=i}}s.push({c:mix(so[gi].c,so[gi+1].c,.5),p:Math.round((so[gi].p+so[gi+1].p)/2)});save();render()}
 else if(a=='grev'){st.grad.stops=st.grad.stops.map(s=>({c:s.c,p:100-s.p})).reverse();save();render()}
 else if(a=='geven'){const n=st.grad.stops.length;st.grad.stops.sort((x,y)=>x.p-y.p).forEach((s,i)=>s.p=Math.round(i*100/(n-1)));save();render()}
 else if(a=='grand'){const cols2=genPalette(Array(st.grad.stops.length).fill(null),'analog');st.grad.stops.forEach((s,i)=>s.c=cols2[i]);st.grad.ang=Math.round(rnd()*8)*45;save();render()}
 else if(a=='gcur'){const h=hexHsl(st.cur);st.grad.stops=[{c:st.cur,p:0},{c:hsl2hex(h.h+40,h.s,clamp(h.l+15,5,92)),p:100}];save();render()}
 else if(a=='gpre'){const p=GPRE[+b.dataset.i];if(p){st.grad=Object.assign({shape:'circle',pos:'center'},JSON.parse(JSON.stringify(p[1])));save();render()}}
 else if(a=='gcopy')copy($('rg-gcss').value,b);
 else if(a=='gcopy2')copy(gradCss(st.grad),b);
 else if(a=='gsave')savePal(st.grad.stops.map(s=>s.c),'Gradient ranglari');
 else if(a=='regen')regen();
 else if(a=='lock'){const i=+b.dataset.i;st.gen.locks[i]=!st.gen.locks[i];save();render();const nb=el.querySelector(`[data-a=lock][data-i="${i}"]`);if(nb&&nb.focus)nb.focus()}
 else if(a=='tback'){const h=st.hist.shift();if(h){st.gen.cols=h.cols.slice(0,st.gen.n);while(st.gen.cols.length<st.gen.n)st.gen.cols.push(genPalette([null],'avto')[0]);save();render()}}
 else if(a=='tsave')savePal(st.gen.cols);
 else if(a=='sdel'){const i=+b.dataset.i;const[h]=st.saved.splice(i,1);save();render();toast(h.toUpperCase()+' o‘chirildi',{undo:()=>{st.saved.splice(i,0,h);save();render()}})}
 else if(a=='pdel'){const i=st.pals.findIndex(p=>p.id==b.dataset.id);if(i<0)return;const[p]=st.pals.splice(i,1);save();render();toast('Palitra o‘chirildi',{undo:()=>{st.pals.splice(i,0,p);save();render()}})}
 else if(a=='pren'){const p=st.pals.find(x=>x.id==b.dataset.id);if(!p)return;const n=await promptBox('Palitra nomi',p.n);if(n&&n.trim()){p.n=n.trim();save();render()}}
 else if(a=='popen'){const p=st.pals.find(x=>x.id==b.dataset.id);if(!p)return;const n=clamp(p.cols.length,3,8);st.gen.n=n;st.gen.cols=p.cols.slice(0,n);while(st.gen.cols.length<n)st.gen.cols.push(genPalette([p.cols[0]],'analog')[0]);st.gen.locks=Array(n).fill(false);st.ui.tab='tas';save();render()}
 else if(a=='pimport'){const t=await modal('Palitrani matndan qo‘shish',`<p class="muted small" style="margin-top:0">HEX kodlarni yozing yoki joylang (masalan: #ff4f00, 1d6fb8 #1F8A4C). Boshqa matn e’tiborga olinmaydi.</p><textarea id="rg-imp" style="min-height:100px" placeholder="#ff4f00 #1d6fb8 #1f8a4c"></textarea>`,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Qo‘shish',value:m=>m.querySelector('#rg-imp').value}]);
  if(t==null)return;const found=(String(t).match(/#?\b[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi)||[]).map(norm).filter(Boolean);if(!found.length){toast('HEX kod topilmadi');return}savePal(found.slice(0,12),'Import '+(st.pals.length+1))}}
function onInput(e){const t=e.target;const id=t.id||'';
 if(id=='rg-pick'){setCur(t.value,'pick');return}
 if(t.dataset&&t.dataset.fmt){const h=parseAny(t.value,t.dataset.fmt);t.setAttribute('aria-invalid',h?'false':'true');if(h)setCur(h,t.dataset.fmt);return}
 if(id=='rg-sh'||id=='rg-ss'||id=='rg-sl2'){setCur(hsl2hex(+$('rg-sh').value,+$('rg-ss').value,+$('rg-sl2').value),'sl');return}
 if(id=='rg-gpick'||id=='rg-ghex'){const h=parseAny(t.value,'hex');if(h){st.cur=h;saveD();rerenderSoon(id)}return}
 if(id=='rg-kfgp')setK('fg',t.value,'p');else if(id=='rg-kbgp')setK('bg',t.value,'p');
 else if(id=='rg-kfg'||id=='rg-kbg'){const ok=setK(id.slice(4),parseAny(t.value),'t');t.setAttribute('aria-invalid',ok?'false':'true')}
 else if(id=='rg-gang'){st.grad.ang=+t.value;$('rg-goa').textContent=t.value+'°';saveD();paintG()}
 else if(t.dataset&&t.dataset.gs){const i=+t.dataset.i,s=st.grad.stops[i];if(!s)return;const k=t.dataset.gs;
  if(k=='c'){s.c=t.value;const tx=el.querySelector(`[data-gs=t][data-i="${i}"]`);if(tx)tx.value=t.value.toUpperCase()}
  else if(k=='t'){const h=parseAny(t.value,'hex');if(!h)return;s.c=h;const cp=el.querySelector(`[data-gs=c][data-i="${i}"]`);if(cp)cp.value=h}
  else{s.p=+t.value;const o=t.nextElementSibling;if(o)o.textContent=t.value+'%'}
  saveD();paintG()}}
let rrT=0;function rerenderSoon(id){clearTimeout(rrT);rrT=setTimeout(()=>{const pos=document.activeElement&&document.activeElement.id;render();const x=pos&&$(pos);if(x&&x.focus){x.focus();if(x.setSelectionRange&&x.type!='color')try{x.setSelectionRange(x.value.length,x.value.length)}catch(_){}}},id=='rg-gpick'?60:450)}
function onChange(e){const t=e.target;const id=t.id||'';
 if(t.dataset&&t.dataset.fmt){paint()}
 else if(id=='rg-gkind'){st.gen.kind=t.value;save();regen()}
 else if(id=='rg-gn'){const n=+t.value;const g=st.gen;g.n=n;g.cols=genPalette(Array(n).fill(null).map((_,i)=>g.locks[i]?g.cols[i]:null),g.kind);g.locks=Array(n).fill(false).map((_,i)=>!!g.locks[i]&&!!g.cols[i]);save();render()}
 else if(id=='rg-gshape'){st.grad.shape=t.value;save();paintG()}
 else if(id=='rg-gpos'){st.grad.pos=t.value;save();paintG()}
 else if(id=='rg-kfg'||id=='rg-kbg'){t.value=st.con[id.slice(4)].toUpperCase();t.removeAttribute('aria-invalid')}}
document.addEventListener('keydown',e=>{if(!el||el.hidden||!st||st.ui.tab!='tas'||document.querySelector('.modal'))return;
 const tg=e.target;const tag=tg&&tg.tagName||'';if(/INPUT|TEXTAREA|SELECT|BUTTON|A|SUMMARY/.test(tag)||(tg&&tg.isContentEditable)||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==' '||e.code=='Space'){e.preventDefault();regen()}});

FI.app('rang',{
 init(sec){init(sec)},
 onShow(){if(!el)return;st=load();render()},
 onHide(){clearTimeout(rrT)},
 summary(){const s=load();return{value:s.cur.toUpperCase(),label:cap(nameUz(s.cur))+' · '+s.saved.length+' ta rang, '+s.pals.length+' ta palitra'}},
 _t:{hex2rgb,rgb2hex,rgb2hsl,hsl2rgb,rgb2cmyk,cmyk2rgb,hsl2hex,parseAny,fmt,lum,ratio,fixContrast,nameUz,shades,harmony,genPalette,gradCss,mix,textOn,seed,load}
});
})();
