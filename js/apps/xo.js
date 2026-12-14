/* ====== X va O — 3×3 klassik va katta taxtalar (4 yoki 5 tasini qatorga), sun’iy raqib, seriyalar, tarix ====== */
(function(){'use strict';
const {S,$,$$,esc,num,today,pd,fshort,toast,confirmBox,copy}=FI;
const KEY='xo';
const LVL=[['oson','Oson','Tasodifiy yurishlar — yangi boshlovchilar uchun'],['orta','O‘rta','Yutuqni ko‘radi va to‘sadi, lekin “vilka”larni sezmaydi'],['qiyin','Qiyin','3×3 da yengilmas (minimaks), katta taxtada chuqur tahlil']];
const SIZES=[3,5,7,9];
const TABS=[['oyin','O‘yin'],['soz','Sozlamalar'],['nat','Natijalar'],['qoida','Qoidalar']];
const SYM=['','X','O'];
const kDef=n=>n==3?3:n==9?5:4;
const kOpts=n=>n==3?[3]:[4,5];
const OPT_DEF={mode:'ai',lvl:'orta',n:3,k:3,p1:1,first:'alt',series:3,names:['1-o‘yinchi','2-o‘yinchi'],pad:'numpad',coords:false,fast:false,hints:true,last:true,confirmNew:true};
const NUMPAD={'7':0,'8':1,'9':2,'4':3,'5':4,'6':5,'1':6,'2':7,'3':8};
const PHONE={'1':0,'2':1,'3':2,'4':3,'5':4,'6':5,'7':6,'8':7,'9':8};

/* ---------- dvigatel ---------- */
const DIRS=[[0,1],[1,0],[1,1],[1,-1]];
const WC={};
function wins(n,k){const key=n+'_'+k;if(WC[key])return WC[key];const W=[];
 for(let r=0;r<n;r++)for(let c=0;c<n;c++)for(const[dr,dc]of DIRS){const er=r+dr*(k-1),ec=c+dc*(k-1);if(er<0||er>=n||ec<0||ec>=n)continue;const w=[];for(let t=0;t<k;t++)w.push((r+dr*t)*n+c+dc*t);W.push(w)}
 const by=Array.from({length:n*n},()=>[]);W.forEach((w,j)=>w.forEach(i=>by[i].push(j)));return WC[key]={W,by}}
/* i katakdagi tosh orqali k tasi qatorga tushganmi — chiziq kataklarini qaytaradi */
function winAt(b,n,k,i){const p=b[i];if(!p)return null;const r=i/n|0,c=i%n;
 for(const[dr,dc]of DIRS){const cells=[i];let rr=r+dr,cc=c+dc;while(rr>=0&&rr<n&&cc>=0&&cc<n&&b[rr*n+cc]==p){cells.push(rr*n+cc);rr+=dr;cc+=dc}
  rr=r-dr;cc=c-dc;while(rr>=0&&rr<n&&cc>=0&&cc<n&&b[rr*n+cc]==p){cells.unshift(rr*n+cc);rr-=dr;cc-=dc}
  if(cells.length>=k)return{p,cells}}return null}
function winner(b,n,k){for(let i=0;i<b.length;i++)if(b[i]){const w=winAt(b,n,k,i);if(w)return w}return null}
const full=b=>b.every(x=>x);
const empties=b=>{const a=[];for(let i=0;i<b.length;i++)if(!b[i])a.push(i);return a};
const pick=(a,R)=>a[Math.floor((R||Math.random)()*a.length)];
/* 3×3 minimaks: navbatdagi o‘yinchi p uchun qiymat (tezroq yutuq — kattaroq) */
const MM=new Map();
function mm(b,p){const key=b.join('')+p;if(MM.has(key))return MM.get(key);let best=-99,any=false;
 for(let i=0;i<9;i++)if(!b[i]){any=true;b[i]=p;let v;if(winAt(b,3,3,i))v=1+empties(b).length;else if(full(b))v=0;else v=-mm(b,3-p);b[i]=0;if(v>best)best=v}
 if(!any)best=0;MM.set(key,best);return best}
function bestMoves3(b,p){let best=-99,mv=[];for(let i=0;i<9;i++)if(!b[i]){b[i]=p;let v;if(winAt(b,3,3,i))v=1+empties(b).length;else if(full(b))v=0;else v=-mm(b,3-p);b[i]=0;if(v>best){best=v;mv=[i]}else if(v==best)mv.push(i)}return{v:best,mv}}
/* bitta yurishda yutuq beradigan kataklar */
function winningCells(b,n,k,p){const out=[];for(let i=0;i<b.length;i++)if(!b[i]){b[i]=p;if(winAt(b,n,k,i))out.push(i);b[i]=0}return out}
/* katta taxta uchun baholash */
const V=c=>c<=0?0:Math.pow(9,c);
function evalCell(b,n,k,i,p){const{W,by}=wins(n,k);const o=3-p;let a=0,d=0;
 for(const j of by[i]){let cp=0,co=0;for(const x of W[j]){if(b[x]==p)cp++;else if(b[x]==o)co++}
  if(!co)a+=cp+1>=k?1e9:V(cp+1);if(!cp)d+=co+1>=k?5e8:V(co+1)}
 return a+d*0.9}
function evalBoard(b,n,k,p){const{W}=wins(n,k);const o=3-p;let s=0;
 for(const w of W){let cp=0,co=0;for(const x of w){if(b[x]==p)cp++;else if(b[x]==o)co++}if(cp&&co)continue;if(cp)s+=V(cp)*1.25;else if(co)s-=V(co)}return s}
function cands(b,n,dist){const out=[];let any=false;
 for(let i=0;i<b.length;i++){if(b[i]){any=true;continue}const r=i/n|0,c=i%n;let near=false;
  for(let dr=-dist;dr<=dist&&!near;dr++)for(let dc=-dist;dc<=dist;dc++){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<n&&cc>=0&&cc<n&&b[rr*n+cc]){near=true;break}}
  if(near)out.push(i)}
 if(!any){const m=(n>>1)*n+(n>>1);return[m]}return out.length?out:empties(b)}
function topCands(b,n,k,p,m){return cands(b,n,2).map(i=>[i,evalCell(b,n,k,i,p)]).sort((x,y)=>y[1]-x[1]).slice(0,m).map(x=>x[0])}
function search(b,n,k,p,depth,alpha,beta,last,M){
 if(last>=0&&winAt(b,n,k,last))return-1e12-depth;
 if(full(b))return 0;
 if(depth<=0)return evalBoard(b,n,k,p);
 const cs=topCands(b,n,k,p,M);let best=-Infinity;
 for(const c of cs){b[c]=p;const v=-search(b,n,k,3-p,depth-1,-beta,-alpha,c,M);b[c]=0;if(v>best)best=v;if(v>alpha)alpha=v;if(alpha>=beta)break}
 return best}
/* sun’iy raqib: b — taxta (0/1/2), me — kompyuter belgisi */
function aiMove(b,n,k,me,lvl,R){R=R||Math.random;const E=empties(b);if(!E.length)return-1;const op=3-me;
 if(n==3&&k==3){
  if(lvl=='oson')return pick(E,R);
  if(lvl=='orta'){const w=winningCells(b,3,3,me);if(w.length)return pick(w,R);const bl=winningCells(b,3,3,op);if(bl.length)return pick(bl,R);
   if(!b[4]&&R()<0.8)return 4;const co=[0,2,6,8].filter(i=>!b[i]);if(co.length&&R()<0.7)return pick(co,R);return pick(E,R)}
  return pick(bestMoves3(b.slice(),me).mv,R)}
 const w=winningCells(b,n,k,me);if(w.length)return pick(w,R);
 const bl=winningCells(b,n,k,op);
 if(lvl=='oson'){if(bl.length&&R()<0.5)return pick(bl,R);const cs=cands(b,n,1);return pick(cs,R)}
 if(bl.length){let bi=bl[0],bv=-1;for(const i of bl){const v=evalCell(b,n,k,i,me);if(v>bv){bv=v;bi=i}}return bi}
 if(lvl=='orta'){const cs=cands(b,n,2).map(i=>[i,evalCell(b,n,k,i,me)*(0.85+R()*0.3)]).sort((x,y)=>y[1]-x[1]);return cs[0][0]}
 const bb=b.slice();const M=n>=9?8:10;const depth=E.length>n*n-4?2:3;const cs=topCands(bb,n,k,me,M);let best=-Infinity,bi=cs[0];
 for(const c of cs){bb[c]=me;const v=-search(bb,n,k,op,depth-1,-Infinity,Infinity,c,M)+R()*0.01;bb[c]=0;if(v>best){best=v;bi=c}}
 return bi}
/* maslahat: navbatdagi o‘yinchi uchun eng yaxshi yurish */
const hintMove=(b,n,k,p)=>aiMove(b,n,k,p,'qiyin',()=>0.5);
const cellName=(i,n)=>'ABCDEFGHI'[i%n]+(n-(i/n|0));

/* ---------- holat ---------- */
let st=null,el=null,visible=false,keyOn=false,aiT=null,hintT=null,hintCell=-1,cur=-1,kbd=false;
const cfgKey=o=>(o.mode=='ai'?'ai|'+o.lvl:'2p')+'|'+o.n+'|'+o.k;
function load(){let s=S.get(KEY,null);if(!s||typeof s!='object')s={};
 s.opt=Object.assign({},OPT_DEF,s.opt||{});const o=s.opt;if(!SIZES.includes(o.n))o.n=3;if(!kOpts(o.n).includes(o.k))o.k=kDef(o.n);if(!LVL.some(l=>l[0]==o.lvl))o.lvl='orta';if(o.p1!=1&&o.p1!=2)o.p1=1;if(![1,3,5].includes(o.series))o.series=3;
 if(!Array.isArray(o.names)||o.names.length<2)o.names=OPT_DEF.names.slice();
 s.tot=s.tot&&typeof s.tot=='object'?s.tot:{};s.hist=Array.isArray(s.hist)?s.hist:[];
 s.ui=Object.assign({tab:'oyin',rv:-1},s.ui||{});if(!TABS.some(t=>t[0]==s.ui.tab))s.ui.tab='oyin';
 s.ser=s.ser&&typeof s.ser=='object'?s.ser:null;
 if(s.g&&!(Array.isArray(s.g.b)&&s.g.b.length==s.g.n*s.g.n&&Array.isArray(s.g.mv)))s.g=null;
 return s}
const save=()=>{if(st)S.set(KEY,st)};
function newSeries(){const o=st.opt;st.ser={cfg:cfgKey(o)+'|'+o.series,w1:0,w2:0,d:0,g:0,over:false,last:null}}
function nameOf(p){const o=st.opt;if(o.mode=='ai')return p=='p1'?'Siz':'Kompyuter';return(p=='p1'?o.names[0]:o.names[1])||(p=='p1'?'1-o‘yinchi':'2-o‘yinchi')}
const G=()=>st.g;
const symP=(g,s)=>s==g.p1?'p1':'p2';
const aiTurn=()=>{const g=G();return!!(g&&!g.done&&g.mode=='ai'&&symP(g,g.turn)=='p2')};
function newGame(){clearTimeout(aiT);aiT=null;hintCell=-1;const o=st.opt;
 if(!st.ser||st.ser.over||st.ser.cfg!=cfgKey(o)+'|'+o.series)newSeries();
 const ser=st.ser;let starter=o.first=='p1'?'p1':o.first=='p2'?'p2':(ser.last=='p1'?'p2':'p1');
 if(o.first=='alt'&&!ser.last&&st.g&&st.g.starter&&st.g.done&&st.g.cfg==cfgKey(o))starter=st.g.starter=='p1'?'p2':'p1';
 ser.last=starter;
 const p1=o.p1,p2=3-p1;st.g={b:new Array(o.n*o.n).fill(0),n:o.n,k:o.k,mode:o.mode,lvl:o.lvl,p1,cfg:cfgKey(o),starter,turn:starter=='p1'?p1:p2,mv:[],done:false,win:null,res:null,hints:0,t0:Date.now()};
 cur=(o.n>>1)*o.n+(o.n>>1);save();drawGameAll();schedAI()}
function play(i){const g=G();if(!g||g.done||g.b[i])return false;g.b[i]=g.turn;g.mv.push(i);hintCell=-1;
 const w=winAt(g.b,g.n,g.k,i);if(w){finish(symP(g,g.turn),w);return true}
 if(full(g.b)){finish('d',null);return true}
 g.turn=3-g.turn;save();drawGameAll();schedAI();return true}
function finish(res,w){const g=G();g.done=true;g.win=w;g.res=res;g.dur=Date.now()-g.t0;
 const ser=st.ser||(newSeries(),st.ser);ser.g++;if(res=='p1')ser.w1++;else if(res=='p2')ser.w2++;else ser.d++;
 const need=Math.ceil(st.opt.series/2);if(ser.w1>=need||ser.w2>=need||(st.opt.series==1))ser.over=true;
 const k=g.cfg;const t=st.tot[k]=Object.assign({g:0,w:0,l:0,d:0,mv:0},st.tot[k]||{});t.g++;t.mv+=g.mv.length;if(res=='p1')t.w++;else if(res=='p2')t.l++;else t.d++;
 st.hist.push({d:today(),at:Date.now(),n:g.n,k:g.k,mode:g.mode,lvl:g.lvl,p1:g.p1,starter:g.starter,res,mv:g.mv.slice(),hints:g.hints,names:[nameOf('p1'),nameOf('p2')],w:w?w.cells:null});
 if(st.hist.length>60)st.hist=st.hist.slice(-60);st.ui.rv=-1;
 save();drawGameAll();
 const msg=res=='d'?'Durrang':(nameOf(res)+(st.opt.mode=='ai'&&res=='p1'?' yutdingiz!':st.opt.mode=='ai'?' yutdi':' g‘olib!'));
 toast(ser.over&&st.opt.series>1?msg+' · seriya yakunlandi':msg)}
function schedAI(){clearTimeout(aiT);aiT=null;if(!aiTurn()||!visible)return;
 aiT=setTimeout(()=>{aiT=null;if(!aiTurn()||!visible)return;const g=G();const i=aiMove(g.b.slice(),g.n,g.k,g.turn,g.lvl);if(i>=0){cur=i;play(i)}},st.opt.fast?120:G().n>3?380:330)}
function undo(){const gm=G();if(!gm||gm.done||!gm.mv.length){toast('Bekor qilinadigan yurish yo‘q');return}clearTimeout(aiT);aiT=null;
 const pop=()=>{const i=gm.mv.pop();gm.b[i]=0;gm.turn=3-gm.turn};
 if(gm.mode=='ai'){pop();while(gm.mv.length&&symP(gm,gm.turn)=='p2')pop()}else pop();
 hintCell=-1;save();drawGameAll();schedAI()}
function hint(){const gm=G();if(!gm||gm.done||aiTurn())return;if(!st.opt.hints){toast('Maslahatlar sozlamalarda o‘chirilgan');return}
 const i=hintMove(gm.b.slice(),gm.n,gm.k,gm.turn);if(i<0)return;gm.hints++;hintCell=i;cur=i;save();drawBoard();focusCur();
 toast('Maslahat: '+cellName(i,gm.n)+' katagi');clearTimeout(hintT);hintT=setTimeout(()=>{hintCell=-1;drawBoard()},2500)}
async function resign(){const gm=G();if(!gm||gm.done||!gm.mv.length)return;if(!await confirmBox(gm.mode=='ai'?'Taslim bo‘lasizmi? O‘yin mag‘lubiyat sifatida yoziladi.':nameOf(symP(gm,gm.turn))+' taslim bo‘ladimi?','Taslim bo‘lish',true))return;
 clearTimeout(aiT);finish(symP(gm,gm.turn)=='p1'?'p2':'p1',null)}

/* ---------- CSS ---------- */
const CSS=`<style>
#xo .xo-tabs{margin-bottom:16px}
#xo .xo-wrap{display:grid;grid-template-columns:minmax(0,480px) minmax(0,1fr);gap:22px;align-items:start}
#xo .xo-sc{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:8px;align-items:center;max-width:480px;margin:0 auto 10px}
#xo .xo-pl{background:var(--soft);border-radius:12px;padding:8px 10px;display:flex;align-items:center;gap:8px;min-width:0;border:2px solid transparent}
#xo .xo-pl.on{border-color:var(--acc)}
#xo .xo-pl.r{flex-direction:row-reverse;text-align:right}
#xo .xo-pl .nm{display:flex;flex-direction:column;min-width:0;line-height:1.2}
#xo .xo-pl .nm b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px}
#xo .xo-pl .nm small{color:var(--mut);font-size:12px}
#xo .xo-pl .pt{font:700 24px/1 'Geist Mono',ui-monospace,monospace;margin-left:auto}
#xo .xo-pl.r .pt{margin-left:0;margin-right:auto}
#xo .xo-mid{text-align:center;font-size:12px;color:var(--mut);line-height:1.3}
#xo .xo-mid b{display:block;font-size:15px;color:var(--ink)}
#xo .sx{font-weight:800;font-family:'Geist Mono',ui-monospace,monospace}
#xo .sx1{color:var(--acc)}#xo .sx2{color:var(--info)}
#xo .xo-badge{width:30px;height:30px;border-radius:8px;display:grid;place-items:center;background:var(--card);font-size:18px;flex:none}
#xo .xo-st{text-align:center;min-height:28px;font-weight:600;max-width:480px;margin:0 auto 8px}
#xo .xo-bd{position:relative;width:100%;max-width:480px;aspect-ratio:1;margin:0 auto;container-type:inline-size}
#xo .xo-g{display:grid;width:100%;height:100%;gap:var(--gp,6px);background:var(--line);padding:var(--gp,6px);border-radius:14px;user-select:none;-webkit-user-select:none;touch-action:manipulation}
#xo .xo-c{background:var(--card);color:var(--ink);border:0;border-radius:var(--cr,10px);padding:0;margin:0;min-height:0;min-width:0;width:100%;height:100%;display:grid;place-items:center;position:relative;cursor:pointer;font-weight:800;font-family:'Geist Mono',ui-monospace,monospace;line-height:1;transition:background .12s}
#xo .xo-c:hover{background:var(--soft)}
#xo .xo-c:disabled{opacity:1;cursor:default}
#xo .xo-c svg{width:72%;height:72%;fill:none;stroke-width:var(--sw,11);stroke-linecap:round}
#xo .xo-c.p1 svg,#xo .xo-c.p2 svg{animation:xoIn .18s ease-out}
#xo .xo-c .xs{stroke:var(--acc)}#xo .xo-c .os{stroke:var(--info)}
#xo .xo-c.w{background:color-mix(in srgb,var(--ok) 24%,var(--card))}
#xo .xo-c.lst{box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--ink) 30%,transparent)}
#xo .xo-c.hint{background:color-mix(in srgb,var(--warn) 30%,var(--card));animation:xoPulse 1s ease-in-out infinite alternate}
#xo .xo-c.cur{box-shadow:inset 0 0 0 3px var(--acc)}
#xo .xo-c:focus-visible{outline:3px solid var(--acc);outline-offset:-3px;z-index:1}
#xo .xo-c .co{position:absolute;left:3px;top:2px;font:500 9px/1 'Geist Mono',monospace;color:var(--mut)}
#xo .xo-c .mn{position:absolute;right:3px;bottom:2px;font:600 10px/1 'Geist Mono',monospace;color:var(--mut)}
#xo .xo-ln{position:absolute;inset:0;pointer-events:none}
#xo .xo-ln line{stroke:var(--ok);stroke-width:2.2;stroke-linecap:round;opacity:.85;stroke-dasharray:200;stroke-dashoffset:0;animation:xoLn .4s ease-out}
#xo .xo-tools{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;max-width:480px;margin:10px auto 0}
#xo .xo-tools button{background:transparent;color:var(--ink);border:1px solid var(--line);padding:4px 2px;min-height:50px;font-size:13px;font-weight:500;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;white-space:normal;line-height:1.15}
#xo .xo-tools button:hover{background:var(--soft)}
#xo .xo-tools svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#xo .xo-res{max-width:480px;margin:10px auto 0;text-align:center}
#xo .xo-dots{display:flex;gap:4px;justify-content:center;margin-top:4px;flex-wrap:wrap}
#xo .xo-dots i{width:10px;height:10px;border-radius:50%;background:var(--soft2);display:block}
#xo .xo-dots i.a{background:var(--acc)}#xo .xo-dots i.b{background:var(--info)}#xo .xo-dots i.d{background:var(--mut)}
#xo .xo-set .lbl{font-size:13px;color:var(--mut);margin:12px 0 4px;display:block}
#xo .xo-set .lbl:first-child{margin-top:0}
#xo .xo-set .seg{display:flex}
#xo .xo-set .seg button{flex:1 1 auto;padding:6px 10px}
#xo .xo-mini{display:grid;gap:3px;max-width:320px;background:var(--line);padding:3px;border-radius:10px}
#xo .xo-mini span{background:var(--card);aspect-ratio:1;display:grid;place-items:center;font:700 13px/1 'Geist Mono',monospace;border-radius:5px;position:relative}
#xo .xo-mini span small{position:absolute;right:2px;bottom:1px;font-size:8px;color:var(--mut);font-weight:500}
#xo .xo-mini span.w{background:color-mix(in srgb,var(--ok) 24%,var(--card))}
#xo .xo-tbl td,#xo .xo-tbl th{padding:7px 6px}
@keyframes xoIn{from{transform:scale(.4);opacity:0}to{transform:none;opacity:1}}
@keyframes xoPulse{from{filter:brightness(1)}to{filter:brightness(1.12)}}
@keyframes xoLn{from{stroke-dashoffset:200}to{stroke-dashoffset:0}}
html.nomotion #xo .xo-c,html.nomotion #xo .xo-c svg,html.nomotion #xo .xo-c.hint,html.nomotion #xo .xo-ln line{animation:none!important;transition:none!important}
@media(max-width:900px){#xo .xo-wrap{grid-template-columns:minmax(0,1fr)}}
@media(max-width:420px){#xo .xo-tools button{font-size:12px;min-height:48px}#xo .xo-pl{padding:6px 7px;gap:6px}#xo .xo-pl .pt{font-size:20px}#xo .xo-badge{width:26px;height:26px}#xo .xo-sc{gap:5px}}
</style>`;
const SVG={undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',hint:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',nw:'<path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.7"/><path d="M4 4v4.7h4.7"/>',flag:'<path d="M5 21V4h11l-2 4 2 4H5"/>'};
const ico=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${SVG[k]}</svg>`;
const mark=s=>s==1?'<svg viewBox="0 0 100 100" aria-hidden="true"><path class="xs" d="M22 22L78 78M78 22L22 78"/></svg>':s==2?'<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="os" cx="50" cy="50" r="29"/></svg>':'';
const symHtml=s=>`<span class="sx sx${s}">${SYM[s]}</span>`;

/* ---------- chizish ---------- */
function render(){if(!el)return;el.innerHTML=CSS+`<div class="head"><div><h2>X va O</h2><p class="sub">Klassik 3×3 yoki katta taxtada 4–5 tasini bir qatorga tizish. Kompyuterga yoki do‘stingizga qarshi, seriyalar va tarix bilan.</p></div></div>
 <div class="seg xo-tabs" role="tablist" id="xo-tabs" aria-label="X va O bo‘limlari">${TABS.map(([k,l])=>`<button type="button" role="tab" data-a="tab" data-t="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}">${l}</button>`).join('')}</div><div id="xo-body" role="tabpanel"></div>`;draw()}
function draw(){const B=$('xo-body');if(!B)return;({oyin:drawGame,soz:drawOpts,nat:drawStats,qoida:drawRules})[st.ui.tab](B)}
function setTab(t){if(!TABS.some(x=>x[0]==t))return;st.ui.tab=t;$$('#xo-tabs button',el).forEach(b=>{const on=b.dataset.t==t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});draw();save();if(t=='oyin')schedAI()}
function drawGame(B){if(!st.g)newGameSilent();
 B.innerHTML=`<div class="xo-wrap"><div><div class="xo-sc" id="xo-sc"></div><div class="xo-st" id="xo-st" aria-live="polite"></div><div class="xo-bd" id="xo-bd"></div><div class="xo-tools" id="xo-tools"></div><div class="xo-res" id="xo-res"></div></div>
 <div class="box xo-set" id="xo-set"></div></div>`;drawGameAll()}
function newGameSilent(){const o=st.opt;if(!st.ser||st.ser.cfg!=cfgKey(o)+'|'+o.series)newSeries();const starter=o.first=='p2'?'p2':'p1';st.ser.last=starter;
 st.g={b:new Array(o.n*o.n).fill(0),n:o.n,k:o.k,mode:o.mode,lvl:o.lvl,p1:o.p1,cfg:cfgKey(o),starter,turn:starter=='p1'?o.p1:3-o.p1,mv:[],done:false,win:null,res:null,hints:0,t0:Date.now()};cur=(o.n>>1)*o.n+(o.n>>1)}
function drawGameAll(){if(st.ui.tab!='oyin'||!$('xo-bd'))return;drawScore();drawBoard();drawTools();drawSetup()}
function drawScore(){const gm=G(),ser=st.ser||{w1:0,w2:0,d:0,g:0};const o=st.opt;const s1=gm.p1,s2=3-gm.p1;const turnP=gm.done?'':symP(gm,gm.turn);
 const need=Math.ceil(o.series/2);
 $('xo-sc').innerHTML=`<div class="xo-pl${turnP=='p1'?' on':''}"><span class="xo-badge">${symHtml(s1)}</span><span class="nm"><b>${esc(nameOf('p1'))}</b><small>${gm.starter=='p1'?'boshlaydi':'ikkinchi'}</small></span><span class="pt">${ser.w1}</span></div>
 <div class="xo-mid"><b>${ser.d}</b>durrang${o.series>1?`<br>${need} yutuqqacha`:''}</div>
 <div class="xo-pl r${turnP=='p2'?' on':''}"><span class="xo-badge">${symHtml(s2)}</span><span class="nm"><b>${esc(nameOf('p2'))}</b><small>${gm.mode=='ai'?LVL.find(l=>l[0]==gm.lvl)[1]:gm.starter=='p2'?'boshlaydi':'ikkinchi'}</small></span><span class="pt">${ser.w2}</span></div>`;
 let s;if(gm.done){s=gm.res=='d'?'Durrang — hech kim yutmadi':`${symHtml(gm.res=='p1'?gm.p1:3-gm.p1)} ${esc(nameOf(gm.res))} ${gm.mode=='ai'&&gm.res=='p1'?'— siz yutdingiz!':'g‘olib!'}`}
 else if(aiTurn())s=`Kompyuter o‘ylamoqda… ${symHtml(gm.turn)}`;
 else s=`Navbat: ${symHtml(gm.turn)} ${esc(nameOf(symP(gm,gm.turn)))} · ${gm.mv.length+1}-yurish`;
 $('xo-st').innerHTML=s}
function drawBoard(){const gm=G();const B=$('xo-bd');if(!B||!gm)return;const n=gm.n;const W=gm.win?new Set(gm.win.cells):null;const last=gm.mv[gm.mv.length-1];const lock=gm.done||aiTurn();
 const gp=n==3?8:n==5?5:n==7?4:3,cr=n==3?12:n==5?8:6,sw=n==3?11:n==5?12:13;
 let h=`<div class="xo-g" role="grid" aria-label="${n}×${n} taxta" style="grid-template-columns:repeat(${n},minmax(0,1fr));grid-template-rows:repeat(${n},minmax(0,1fr));--gp:${gp}px;--cr:${cr}px;--sw:${sw}">`;
 for(let i=0;i<n*n;i++){const v=gm.b[i];const cls=['xo-c'];if(v)cls.push('p'+(symP(gm,v)=='p1'?1:2));if(W&&W.has(i))cls.push('w');if(st.opt.last&&i===last&&!gm.done)cls.push('lst');if(i==hintCell)cls.push('hint');if(kbd&&i==cur&&!gm.done)cls.push('cur');
  const nm=cellName(i,n);const mi=gm.mv.indexOf(i);
  h+=`<button type="button" class="${cls.join(' ')}" data-a="cell" data-i="${i}" ${v||lock?'aria-disabled="true"':''} tabindex="${i==cur?0:-1}" aria-label="${nm}: ${v?SYM[v]:'bo‘sh'}">${st.opt.coords?`<span class="co">${nm}</span>`:''}${mark(v)}${gm.done&&mi>=0&&n>3?`<span class="mn">${mi+1}</span>`:''}</button>`}
 h+='</div>';
 if(gm.win){const a=gm.win.cells[0],z=gm.win.cells[gm.win.cells.length-1];const cx=i=>((i%n)+0.5)/n*100,cy=i=>((i/n|0)+0.5)/n*100;
  h+=`<svg class="xo-ln" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="${cx(a)}" y1="${cy(a)}" x2="${cx(z)}" y2="${cy(z)}"/></svg>`}
 B.innerHTML=h}
function drawTools(){const gm=G();const o=st.opt;const T=$('xo-tools');if(!T)return;
 T.innerHTML=`<button type="button" data-a="new" title="Yangi o‘yin (N)">${ico('nw')}Yangi o‘yin</button>
 <button type="button" data-a="undo" ${gm.mv.length&&!gm.done?'':'disabled'} title="Bekor qilish (U yoki Ctrl+Z)">${ico('undo')}Bekor qilish</button>
 <button type="button" data-a="hint" ${!gm.done&&o.hints?'':'disabled'} title="Maslahat (H)">${ico('hint')}Maslahat${gm.hints?' · '+gm.hints:''}</button>
 <button type="button" data-a="resign" ${!gm.done&&gm.mv.length?'':'disabled'} title="Taslim bo‘lish">${ico('flag')}Taslim</button>`;
 const R=$('xo-res');const ser=st.ser;
 if(R){let h='';const hs=st.hist.slice(-Math.max(1,ser?ser.g:0));
  if(ser&&o.series>1){const dots=ser&&ser.g?hs.map(x=>`<i class="${x.res=='p1'?'a':x.res=='p2'?'b':'d'}" title="${x.res=='d'?'durrang':esc(x.names[x.res=='p1'?0:1])}"></i>`).join(''):'';
   h+=`<div class="small muted">${o.series} o‘yinlik seriya · ${ser.g}-o‘yin${ser.g?' o‘ynaldi':''}</div><div class="xo-dots">${dots}</div>`}
  if(gm.done){const over=ser&&ser.over&&o.series>1;const sw=over?(ser.w1>ser.w2?'p1':ser.w2>ser.w1?'p2':null):null;
   h+=`<div class="row" style="justify-content:center;margin-top:10px">${over?`<b>${sw?esc(nameOf(sw))+' seriyani yutdi!':'Seriya durrang bilan tugadi'}</b><button type="button" data-a="next">Yangi seriya</button>`:`<button type="button" data-a="next">Keyingi o‘yin</button>`}<button type="button" class="ghost" data-a="copyg">Natijani nusxalash</button></div>`}
  R.innerHTML=h}}
function seg(name,items,curv){return`<div class="seg" role="radiogroup" aria-label="${esc(name)}">${items.map(([v,l])=>`<button type="button" role="radio" aria-checked="${String(curv)==String(v)}" class="${String(curv)==String(v)?'on':''}" data-a="opt" data-o="${name}" data-v="${v}">${l}</button>`).join('')}</div>`}
function drawSetup(){const S2=$('xo-set');if(!S2)return;const o=st.opt;
 S2.innerHTML=`<span class="lbl">Rejim</span>${seg('mode',[['ai','Kompyuterga qarshi'],['2p','Ikki kishi']],o.mode)}
 ${o.mode=='ai'?`<span class="lbl">Qiyinlik</span>${seg('lvl',LVL.map(l=>[l[0],l[1]]),o.lvl)}<p class="tiny muted" style="margin:4px 0 0">${esc(LVL.find(l=>l[0]==o.lvl)[2])}</p>`:''}
 <span class="lbl">Taxta</span>${seg('n',SIZES.map(n=>[n,n+'×'+n]),o.n)}
 ${o.n>3?`<span class="lbl">G‘alaba uchun qatorda</span>${seg('k',kOpts(o.n).map(k=>[k,k+' ta']),o.k)}`:''}
 <span class="lbl">${o.mode=='ai'?'Sizning belgingiz':'1-o‘yinchi belgisi'}</span>${seg('p1',[[1,'X'],[2,'O']],o.p1)}
 <span class="lbl">Kim boshlaydi</span>${seg('first',[['p1',o.mode=='ai'?'Men':'1-o‘yinchi'],['p2',o.mode=='ai'?'Kompyuter':'2-o‘yinchi'],['alt','Navbat bilan']],o.first)}
 <span class="lbl">Seriya</span>${seg('series',[[1,'1 o‘yin'],[3,'3 tadan 2'],[5,'5 tadan 3']],o.series)}
 <p class="tiny muted" style="margin:10px 0 0">Rejim, taxta yoki seriya o‘zgarsa, yangi seriya boshlanadi. Belgi va navbat keyingi o‘yindan qo‘llanadi.</p>`}
function drawOpts(B){const o=st.opt;const ck=(k,t,d)=>`<div class="srow"><div><b>${t}</b><span class="muted small">${d}</span></div><label class="ck"><input type="checkbox" data-c="${k}" ${o[k]?'checked':''} aria-label="${t}">${o[k]?'Yoqilgan':'O‘chirilgan'}</label></div>`;
 B.innerHTML=`<div class="grid g2"><div class="box"><h3 style="margin-top:0">O‘yinchilar ismlari</h3><p class="muted small" style="margin-top:0">Ikki kishilik rejimda ko‘rsatiladi.</p>
 <label class="f">1-o‘yinchi<input id="xo-n1" data-nm="0" value="${esc(o.names[0])}" maxlength="24" autocomplete="off"></label>
 <label class="f" style="margin-top:10px">2-o‘yinchi<input id="xo-n2" data-nm="1" value="${esc(o.names[1])}" maxlength="24" autocomplete="off"></label>
 <div class="row" style="margin-top:12px"><button type="button" class="ghost sm" data-a="swap">Ismlarni almashtirish</button></div></div>
 <div class="box"><h3 style="margin-top:0">Raqam tugmalari (3×3)</h3><p class="muted small" style="margin-top:0">1–9 tugmalari qaysi katakka mos kelishi.</p>${seg('pad',[['numpad','Numpad (7 — yuqori chap)'],['phone','Telefon (1 — yuqori chap)']],o.pad)}
 <div class="row" style="margin-top:12px">${['numpad','phone'].map(m=>`<div style="text-align:center"><div class="xo-mini" style="grid-template-columns:repeat(3,28px);width:auto">${[0,1,2,3,4,5,6,7,8].map(i=>`<span>${Object.keys(m=='numpad'?NUMPAD:PHONE).find(k=>(m=='numpad'?NUMPAD:PHONE)[k]==i)}</span>`).join('')}</div><span class="tiny muted">${m=='numpad'?'Numpad':'Telefon'}</span></div>`).join('')}</div></div></div>
 <div class="box" style="margin-top:16px">${ck('hints','Maslahat tugmasi','Eng kuchli yurish qisqa vaqt sariq rangda ko‘rsatiladi')}${ck('last','Oxirgi yurishni ajratish','Raqibning so‘nggi yurishi ramka bilan belgilanadi')}${ck('coords','Katak nomlarini ko‘rsatish','A1, B2 kabi koordinatalar (shaxmatdagi kabi)')}${ck('fast','Kompyuter tez yursin','Kutish vaqti qisqaradi')}${ck('confirmNew','Yangi o‘yinni tasdiqlash','O‘yin davom etayotganda yangisini boshlashdan oldin so‘raladi')}</div>
 <div class="row" style="margin-top:16px"><button type="button" class="ghost" data-a="sreset2">Joriy seriyani tozalash</button><button type="button" class="danger" data-a="sreset">Barcha natijalarni tozalash</button></div>`}
function totRows(){return Object.entries(st.tot).map(([k,t])=>{const[a,b,c,d]=k.split('|');const isAi=a=='ai';return{k,t,isAi,lvl:isAi?b:'',n:+(isAi?c:b),kk:+(isAi?d:c)}}).sort((x,y)=>(x.isAi===y.isAi?0:x.isAi?-1:1)||x.n-y.n||x.kk-y.kk||LVL.findIndex(l=>l[0]==x.lvl)-LVL.findIndex(l=>l[0]==y.lvl))}
function drawStats(B){const rows=totRows();const all=rows.reduce((a,r)=>{a.g+=r.t.g;if(r.isAi){a.ag+=r.t.g;a.aw+=r.t.w;a.al+=r.t.l;a.ad+=r.t.d}return a},{g:0,ag:0,aw:0,al:0,ad:0});
 const H=st.hist.slice().reverse().slice(0,30);const rv=st.ui.rv;
 const lvN=l=>(LVL.find(x=>x[0]==l)||['','—'])[1];
 B.innerHTML=`<div class="grid" style="margin-bottom:14px"><div class="stat hi"><small>Jami o‘yinlar</small><b>${all.g}</b></div><div class="stat"><small>Kompyuterga qarshi</small><b>${all.aw} – ${all.al}</b><small>yutuq – mag‘lubiyat, ${all.ad} durrang</small></div><div class="stat"><small>Yutuq ulushi</small><b>${all.ag?Math.round(all.aw/all.ag*100):0}%</b><small>kompyuterga qarshi</small></div>${(()=>{const q=Object.assign({g:0,w:0,l:0,d:0},st.tot['ai|qiyin|3|3']||{});return`<div class="stat"><small>Qiyin kompyuter · 3×3</small><b>${q.d} durrang</b><small>${q.g} o‘yindan · ${q.l} mag‘lubiyat</small></div>`})()}</div>
 ${rows.length?`<div class="scroll"><table class="xo-tbl"><tr><th>Rejim</th><th>Taxta</th><th class="n">O‘yin</th><th class="n">${'1-o‘yinchi / Siz'}</th><th class="n">Raqib</th><th class="n">Durrang</th><th class="n">O‘rt. yurish</th></tr>
 ${rows.map(r=>`<tr><td>${r.isAi?'Kompyuter · '+lvN(r.lvl):'Ikki kishi'}</td><td>${r.n}×${r.n}${r.n>3?' · '+r.kk+' qatorda':''}</td><td class="n">${r.t.g}</td><td class="n">${r.t.w}</td><td class="n">${r.t.l}</td><td class="n">${r.t.d}</td><td class="n">${r.t.g?num(r.t.mv/r.t.g,1):'—'}</td></tr>`).join('')}</table></div>
 <h3>Natijalar ulushi</h3><div class="bars">${rows.map(r=>{const p=r.t.g?Math.round(r.t.w/r.t.g*100):0;return`<div class="bar"><span>${r.isAi?lvN(r.lvl):'2 kishi'} ${r.n}×${r.n}</span><div><i style="width:${p}%"></i></div><span class="mono">${p}%</span></div>`}).join('')}</div>`:'<div class="empty">Hali o‘yinlar yo‘q. Birinchi o‘yinni boshlang!</div>'}
 <div class="split" style="margin-top:8px"><div><h3>So‘nggi o‘yinlar</h3>${H.length?`<ul class="list">${H.map((h,j)=>{const idx=st.hist.length-1-j;const rs=h.res=='d'?'Durrang':esc(h.names[h.res=='p1'?0:1])+' yutdi';const col=h.res=='d'?'var(--mut)':h.res=='p1'?'var(--acc)':'var(--info)';
  return`<li><span class="dotc" style="background:${col}"></span><span class="grow">${rs} <span class="muted small">· ${h.n}×${h.n}${h.mode=='ai'?' · '+lvN(h.lvl):' · 2 kishi'} · ${h.mv.length} yurish · ${fshort(pd(h.d))}</span></span><button type="button" class="ghost sm" data-a="rv" data-i="${idx}" aria-pressed="${rv==idx}">${rv==idx?'Yopish':'Ko‘rish'}</button></li>`}).join('')}</ul>`:'<p class="muted">Tarix bo‘sh.</p>'}</div>
 <div>${rv>=0&&st.hist[rv]?replay(st.hist[rv]):'<h3>O‘yinni ko‘rish</h3><p class="muted small">Ro‘yxatdan “Ko‘rish” tugmasini bosing — taxtada yurishlar tartib raqami bilan ko‘rsatiladi.</p>'}</div></div>
 <div class="row" style="margin-top:16px"><button type="button" class="ghost sm" data-a="scopy">Natijalarni nusxalash</button></div>`}
function replay(h){const n=h.n;const b=new Array(n*n).fill(0);let s=h.starter=='p1'?h.p1:3-h.p1;const ord={};h.mv.forEach((i,j)=>{b[i]=s;ord[i]=j+1;s=3-s});const W=new Set(h.w||[]);
 return`<h3>O‘yinni ko‘rish</h3><p class="small muted" style="margin-top:0">${esc(h.names[0])} — ${SYM[h.p1]}, ${esc(h.names[1])} — ${SYM[3-h.p1]}. Raqamlar — yurish tartibi.</p><div class="xo-mini" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${b.map((v,i)=>`<span class="${W.has(i)?'w':''}">${v?symHtml(v):''}${ord[i]?`<small>${ord[i]}</small>`:''}</span>`).join('')}</div>
 <p class="small muted">Yurishlar: ${h.mv.map((i,j)=>(j+1)+'. '+cellName(i,n)).join(', ')}</p>`}
function drawRules(B){const K=[['← ↑ → ↓','Katakni tanlash'],['Enter / Space','Belgi qo‘yish'],['1 – 9','3×3 da katakka to‘g‘ridan-to‘g‘ri yurish'],['U / Ctrl + Z','Bekor qilish'],['H','Maslahat'],['N','Yangi o‘yin']];
 B.innerHTML=`<div class="split"><div><h3 style="margin-top:0">Qoidalar</h3><ol style="padding-left:20px;margin:0" class="stack"><li>O‘yinchilar navbat bilan bo‘sh katakka o‘z belgisini (X yoki O) qo‘yadi.</li><li>3×3 taxtada uchta belgini gorizontal, vertikal yoki diagonal bo‘yicha birinchi bo‘lib tizgan o‘yinchi yutadi.</li><li>Katta taxtalarda (5×5, 7×7, 9×9) tanlangan soni — 4 yoki 5 ta belgini bir qatorga tizish kerak.</li><li>Barcha kataklar to‘lib, hech kim yutmasa — durrang.</li><li>Seriyada belgilangan yutuqlar soniga birinchi yetgan o‘yinchi seriyani yutadi. Durranglar hisobga olinmaydi.</li></ol>
 <h3>Maslahatlar</h3><ul style="padding-left:20px;margin:0" class="stack"><li><b>Markaz va burchaklar</b> 3×3 da eng kuchli kataklar.</li><li><b>Vilka</b> — bir yurishda ikki tahdid yaratish: raqib ikkalasini birdan to‘sa olmaydi.</li><li>Katta taxtada <b>ikki tomoni ochiq</b> qator xavfli: 5 tasini tizishda ochiq to‘rtlikni to‘sib bo‘lmaydi.</li><li>Qiyin darajadagi kompyuter 3×3 da hech qachon yutqazmaydi — eng yaxshi natija durrang.</li></ul></div>
 <div><h3 style="margin-top:0">Klaviatura</h3><table class="keys">${K.map(([k,t])=>`<tr><td>${k.split(' / ').map(y=>y.split(' + ').map(z=>`<kbd>${esc(z)}</kbd>`).join(' + ')).join(' <span class="muted small">yoki</span> ')}</td><td>${esc(t)}</td></tr>`).join('')}</table>
 <p class="small muted">Tugmalar faqat X va O ochiq turganda va matn maydonida yozmayotganingizda ishlaydi. Raqamlar joylashuvini (numpad yoki telefon) sozlamalarda tanlang.</p></div></div>`}

/* ---------- hodisalar ---------- */
function focusCur(){const b=el&&el.querySelector(`.xo-c[data-i="${cur}"]`);if(b&&b.focus)try{b.focus({preventScroll:true})}catch(e){}}
async function askNew(){const gm=G();if(st.opt.confirmNew&&gm&&!gm.done&&gm.mv.length>1){if(!await confirmBox('Joriy o‘yin tugamagan. Yangi o‘yin boshlansinmi? Joriy o‘yin hisobga olinmaydi.','Yangi o‘yin'))return}newGame()}
function setOpt(k,v){const o=st.opt;const before=cfgKey(o)+'|'+o.series;
 if(k=='n'){o.n=+v;o.k=kDef(o.n)}else if(k=='k'||k=='p1'||k=='series')o[k]=+v;else o[k]=v;
 const gm=G();const changed=before!=cfgKey(o)+'|'+o.series;
 if(changed&&(!gm||gm.done||gm.mv.length==0)){newSeries();newGame();return}
 if(changed){save();drawSetup();toast('Yangi sozlama keyingi o‘yindan boshlab qo‘llanadi');return}
 if((k=='p1'||k=='first')&&gm&&!gm.done&&gm.mv.length==0){newGame();return}
 save();drawSetup();drawScore()}
async function onClick(e){const b=e.target.closest&&e.target.closest('[data-a]');if(!b||!el.contains(b))return;const a=b.dataset.a,d=b.dataset;
 if(a=='tab'){setTab(d.t);return}
 if(a=='cell'){const gm=G();const i=+d.i;cur=i;kbd=false;if(!gm||gm.done||aiTurn()||gm.b[i])return;play(i);focusCur();return}
 if(a=='new'){await askNew();return}
 if(a=='next'){newGame();return}
 if(a=='undo'){undo();return}
 if(a=='hint'){hint();return}
 if(a=='resign'){await resign();return}
 if(a=='opt'){setOpt(d.o,d.v);if(st.ui.tab=='soz')drawOpts($('xo-body'));return}
 if(a=='swap'){st.opt.names=[st.opt.names[1],st.opt.names[0]];save();draw();return}
 if(a=='copyg'){const gm=G();const n=gm.n;const rows=[];for(let r=0;r<n;r++)rows.push(gm.b.slice(r*n,r*n+n).map(v=>v?SYM[v]:'·').join(' '));
  copy(`X va O · ${n}×${n}${n>3?' · '+gm.k+' qatorda':''}\n${gm.res=='d'?'Durrang':nameOf(gm.res)+' yutdi'} · ${gm.mv.length} yurish\n\n${rows.join('\n')}`,b);return}
 if(a=='rv'){st.ui.rv=st.ui.rv==+d.i?-1:+d.i;save();draw();return}
 if(a=='scopy'){const rows=totRows();copy('X va O natijalari\n'+(rows.length?rows.map(r=>`${r.isAi?'Kompyuter ('+(LVL.find(l=>l[0]==r.lvl)||['',''])[1]+')':'Ikki kishi'}, ${r.n}×${r.n}${r.n>3?' ('+r.kk+' qatorda)':''}: ${r.t.g} o‘yin, ${r.t.w} yutuq, ${r.t.l} mag‘lubiyat, ${r.t.d} durrang`).join('\n'):'Hali o‘yinlar yo‘q'),b);return}
 if(a=='sreset2'){newSeries();save();toast('Joriy seriya tozalandi');return}
 if(a=='sreset'){if(!await confirmBox('Barcha natijalar, seriya va o‘yinlar tarixi o‘chirilsinmi?','Tozalash',true))return;const old={t:st.tot,h:st.hist,s:st.ser};st.tot={};st.hist=[];newSeries();st.ui.rv=-1;save();draw();toast('Natijalar tozalandi',{undo:()=>{st.tot=old.t;st.hist=old.h;st.ser=old.s;save();draw()}});return}}
function onChange(e){const t=e.target;if(t.dataset&&t.dataset.c){st.opt[t.dataset.c]=!!t.checked;save();drawOpts($('xo-body'))}}
function onInput(e){const t=e.target;if(t.dataset&&t.dataset.nm!=null&&t.dataset.nm!==''){st.opt.names[+t.dataset.nm]=String(t.value||'').slice(0,24);save()}}
function onKey(e){if(!visible||!el||el.hidden||st.ui.tab!='oyin'||!st.g)return;if(document.querySelector('.modal,.pal'))return;
 const tg=e.target&&e.target.tagName||'';if(/INPUT|TEXTAREA|SELECT/.test(tg)||(e.target&&e.target.isContentEditable))return;
 const k=e.key,lk=(k||'').toLowerCase();const gm=G();const n=gm.n;
 if(e.ctrlKey||e.metaKey){if(lk=='z'){e.preventDefault();undo()}return}
 if(e.altKey)return;
 if(lk=='n'){e.preventDefault();askNew();return}
 if(lk=='u'){e.preventDefault();undo();return}
 if(lk=='h'){e.preventDefault();hint();return}
 const mv={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[k];
 if(mv){e.preventDefault();kbd=true;if(cur<0||cur>=n*n)cur=(n>>1)*n+(n>>1);else{const r=((cur/n|0)+mv[0]+n)%n,c=(cur%n+mv[1]+n)%n;cur=r*n+c}drawBoard();focusCur();return}
 if(k=='Enter'||k==' '){if(e.target&&e.target.closest&&e.target.closest('button')&&!e.target.closest('.xo-c'))return;e.preventDefault();if(gm.done||aiTurn())return;if(cur>=0&&!gm.b[cur]){play(cur);focusCur()}return}
 if(n==3&&/^[1-9]$/.test(k)){e.preventDefault();const i=(st.opt.pad=='phone'?PHONE:NUMPAD)[k];cur=i;if(gm.done||aiTurn()||gm.b[i])return;play(i);focusCur()}}

FI.app('xo',{
 init(sec){el=sec;st=load();render();el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);
  el.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('#xo-tabs')&&(e.key=='ArrowRight'||e.key=='ArrowLeft')){const ks=TABS.map(x=>x[0]);const i=(ks.indexOf(st.ui.tab)+(e.key=='ArrowRight'?1:ks.length-1))%ks.length;setTab(ks[i]);const bs=$$('#xo-tabs button',el);bs[i]&&bs[i].focus()}})},
 onShow(){visible=true;if(!el)return;if(!keyOn){document.addEventListener('keydown',onKey);keyOn=true}render();schedAI()},
 onHide(){visible=false;if(keyOn){document.removeEventListener('keydown',onKey);keyOn=false}clearTimeout(aiT);aiT=null;clearTimeout(hintT);hintT=null;hintCell=-1;save()},
 summary(){const s=st||load();const gm=s.g;if(gm&&!gm.done&&gm.mv&&gm.mv.length)return{value:gm.n+'×'+gm.n,label:`davom etayotgan o‘yin · ${gm.mv.length} yurish`};
  let w=0,g=0;Object.values(s.tot||{}).forEach(t=>{g+=t.g||0;w+=t.w||0});return{value:g?w+' / '+g:'X va O',label:g?'yutuqlar / o‘yinlar':'kompyuterga yoki do‘stingizga qarshi'}},
 _t:{winAt,winner,wins,mm,bestMoves3,aiMove,winningCells,evalCell,evalBoard,cands,hintMove,cellName,kDef,kOpts,NUMPAD,PHONE}
});
})();
