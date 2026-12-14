/* ====== Shashka — rus shashkasi va ingliz uslubi, sun’iy raqib, notatsiya, durang qoidalari, soat, tarix ====== */
(function(){'use strict';
const {S,$,$$,esc,num,today,fshort,pd,toast,confirmBox,copy}=FI;
const KEY='shashka';
const TABS=[['oyin','O‘yin'],['soz','Sozlamalar'],['nat','Natijalar'],['qoida','Qoidalar']];
const RULES={
 rus:{id:'rus',name:'Rus shashkasi',short:'Rus',fly:true,back:true,promoCont:true,kingV:300},
 xalq:{id:'xalq',name:'Ingliz uslubi (soddalashtirilgan)',short:'Ingliz',fly:false,back:false,promoCont:false,kingV:230}};
const LVL=[['oson','Oson','Istalgan to‘g‘ri yurishni tasodifan tanlaydi'],['orta','O‘rta','Eng ko‘p dona yutadigan yurishni tanlaydi, ochiq qoldirmaslikka harakat qiladi'],['qiyin','Qiyin','Chuqur tahlil (alfa-beta, 6–8 yurish oldinga), ~0,3 soniyada']];
const CLOCKS=[[0,'Soatsiz'],[1,'1 daq'],[3,'3 daq'],[5,'5 daq'],[10,'10 daq'],[15,'15 daq']];
const INCS=[0,2,5,10];
const OPT_DEF={rules:'rus',mode:'ai',lvl:'orta',side:1,mand:true,maxCap:false,drawN:25,rep:true,clock:0,inc:0,hints:true,coords:true,last:true,autoFlip:false,flip:false,names:['Oq','Qora'],confirmNew:true,theme:'yogoch'};
const THEMES=[['yogoch','Yog‘och','#e9d3ac','#9a6a3f'],['yashil','Yashil','#e8ecd6','#4c7a55'],['kok','Ko‘k','#dfe7f0','#4a6c91'],['kulrang','Kulrang','#e6e6e6','#6b6f76']];
const FILES='abcdefgh';

/* ---------- dvigatel ----------
 taxta: 64 katak, i=r*8+c, r=0 — yuqori qator (8-qator), c=0 — "a" ustun.
 dona: 1 oq oddiy, 2 oq damka, -1 qora oddiy, -2 qora damka. Oq yuqoriga (r kamayadi) yuradi. */
const DIRS=[[-1,-1],[-1,1],[1,-1],[1,1]];
const onB=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
const dark=i=>(((i>>3)+(i&7))&1)==1;
const fwd=side=>side>0?-1:1;
const promoRow=side=>side>0?0:7;
const sqName=i=>FILES[i&7]+(8-(i>>3));
const sqIdx=s=>{const m=/^([a-h])([1-8])$/.exec(String(s).trim().toLowerCase());return m?(8-+m[2])*8+FILES.indexOf(m[1]):-1};
function initBoard(){const b=new Array(64).fill(0);for(let i=0;i<64;i++){if(!dark(i))continue;const r=i>>3;if(r<3)b[i]=-1;else if(r>4)b[i]=1}return b}
const rulesOf=(id,o)=>Object.assign({},RULES[id]||RULES.rus,{mand:o?o.mand!==false:true,maxCap:o?!!o.maxCap:false});
/* i dan (dona olib qo‘yilgan holda) urish bormi */
function canCap(b,pos,king,side,R,caps){const r=pos>>3,c=pos&7;
 for(const[dr,dc]of DIRS){
  if(king&&R.fly){let rr=r+dr,cc=c+dc;while(onB(rr,cc)&&b[rr*8+cc]==0){rr+=dr;cc+=dc}
   if(!onB(rr,cc))continue;const j=rr*8+cc;if(b[j]*side>=0||caps.includes(j))continue;const lr=rr+dr,lc=cc+dc;if(onB(lr,lc)&&b[lr*8+lc]==0)return true}
  else{if(!king&&!R.back&&dr!=fwd(side))continue;const lr=r+2*dr,lc=c+2*dc;if(!onB(lr,lc))continue;const j=(r+dr)*8+c+dc;if(b[j]*side<0&&!caps.includes(j)&&b[lr*8+lc]==0)return true}}
 return false}
function dfs(b,pos,king,side,R,path,caps,prom,out){const r=pos>>3,c=pos&7;let found=false;
 for(const[dr,dc]of DIRS){
  if(king&&R.fly){let rr=r+dr,cc=c+dc;while(onB(rr,cc)&&b[rr*8+cc]==0){rr+=dr;cc+=dc}
   if(!onB(rr,cc))continue;const j=rr*8+cc;if(b[j]*side>=0||caps.includes(j))continue;
   const lands=[];let lr=rr+dr,lc=cc+dc;while(onB(lr,lc)&&b[lr*8+lc]==0){lands.push(lr*8+lc);lr+=dr;lc+=dc}
   if(!lands.length)continue;found=true;const nc=caps.concat(j);
   const cont=lands.filter(L=>canCap(b,L,true,side,R,nc));
   if(cont.length)for(const L of cont)dfs(b,L,true,side,R,path.concat(L),nc,prom,out);
   else for(const L of lands)out.push({f:path[0],p:path.concat(L),c:nc,pr:prom})}
  else{if(!king&&!R.back&&dr!=fwd(side))continue;const lr=r+2*dr,lc=c+2*dc;if(!onB(lr,lc))continue;
   const j=(r+dr)*8+c+dc,L=lr*8+lc;if(!(b[j]*side<0)||caps.includes(j)||b[L]!=0)continue;
   found=true;const nc=caps.concat(j),np=path.concat(L);let nk=king,np2=prom,stop=false;
   if(!king&&lr==promoRow(side)){np2=true;if(R.promoCont)nk=true;else stop=true}
   if(stop||!dfs(b,L,nk,side,R,np,nc,np2,out))out.push({f:path[0],p:np,c:nc,pr:np2})}}
 return found}
function capturesOf(b,i,side,R,out){const p=b[i];b[i]=0;dfs(b,i,Math.abs(p)==2,side,R,[i],[],false,out);b[i]=p}
function quietsOf(b,i,side,R,out){const p=b[i],king=Math.abs(p)==2,r=i>>3,c=i&7;
 for(const[dr,dc]of DIRS){if(!king&&dr!=fwd(side))continue;let rr=r+dr,cc=c+dc;
  while(onB(rr,cc)&&b[rr*8+cc]==0){const t=rr*8+cc;out.push({f:i,p:[i,t],c:[],pr:!king&&rr==promoRow(side)});if(!(king&&R.fly))break;rr+=dr;cc+=dc}}}
/* barcha qonuniy yurishlar */
function genMoves(b,side,R){const caps=[];for(let i=0;i<64;i++)if(b[i]*side>0)capturesOf(b,i,side,R,caps);
 const seen=new Set();let cs=caps.filter(m=>{const k=m.p.join('.');if(seen.has(k))return false;seen.add(k);return true});
 if(cs.length&&R.maxCap){const mx=Math.max(...cs.map(m=>m.c.length));cs=cs.filter(m=>m.c.length==mx)}
 if(cs.length&&R.mand!==false)return cs;
 const q=[];for(let i=0;i<64;i++)if(b[i]*side>0)quietsOf(b,i,side,R,q);return cs.concat(q)}
function applyMove(b,m){const nb=b.slice();const p=nb[m.f];nb[m.f]=0;for(const j of m.c)nb[j]=0;const t=m.p[m.p.length-1];nb[t]=m.pr&&Math.abs(p)==1?2*Math.sign(p):p;return nb}
const moveStr=m=>m.c.length?m.p.map(sqName).join(':'):sqName(m.p[0])+'-'+sqName(m.p[1]);
const sameMove=(a,b)=>a&&b&&a.p.join('.')==b.p.join('.');
const posKey=(b,side)=>(side>0?'w':'b')+b.map(x=>x<0?'xyz'[-x]:x>0?'abc'[x]:'0').join('');
function count(b){const o={wm:0,wk:0,bm:0,bk:0};for(const x of b){if(x==1)o.wm++;else if(x==2)o.wk++;else if(x==-1)o.bm++;else if(x==-2)o.bk++}return o}
/* durang: bir xil holat 3 marta yoki N to‘liq yurish (2N yarim yurish) urishsiz */
function drawCheck(keys,quiet,o){o=o||{};const N=o.drawN==null?25:o.drawN;
 if(o.rep!==false&&keys.length){const last=keys[keys.length-1];let n=0;for(const k of keys)if(k==last)n++;if(n>=3)return'rep'}
 if(N>0&&quiet>=2*N)return'quiet';return null}
/* baholash: navbatdagi tomon nuqtai nazaridan */
const CENTER=new Set([27,28,35,36,26,29,34,37]);
function evaluate(b,side,R){let s=0;const kv=R.kingV||300;let wn=0,bn=0;
 for(let i=0;i<64;i++){const p=b[i];if(!p)continue;const r=i>>3,c=i&7;let v;
  if(p==1){v=100+(7-r)*4+(r==7?6:0);wn++}else if(p==-1){v=100+r*4+(r==0?6:0);bn++}else{v=kv;p>0?wn++:bn++}
  if(CENTER.has(i))v+=6;if(c==0||c==7)v-=3;
  s+=p>0?v:-v}
 if(!wn)s=-50000;if(!bn)s=50000;
 return s*side}
/* sun’iy raqib */
function orderMoves(ms,killer,hist){return ms.map(m=>{let sc=m.c.length*1000+(m.pr?500:0);if(killer&&sameMove(m,killer))sc+=800;if(hist)sc+=hist[m.f*64+m.p[m.p.length-1]]||0;return[m,sc]}).sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
function search(ctx,b,side,depth,alpha,beta,ply){
 if((++ctx.nodes&511)==0&&Date.now()>ctx.dl){ctx.stop=true}
 if(ctx.stop)return 0;
 const ms=genMoves(b,side,ctx.R);
 if(!ms.length)return-100000+ply;
 const capt=ms[0].c.length>0&&ctx.R.mand!==false;
 if(depth<=0){if(!capt||ply>ctx.maxPly)return evaluate(b,side,ctx.R);}
 const om=orderMoves(ms,ctx.killers[ply],ctx.hist);let best=-Infinity;
 for(const m of om){const v=-search(ctx,applyMove(b,m),-side,depth-1,-beta,-alpha,ply+1);if(ctx.stop)return 0;
  if(v>best)best=v;if(v>alpha)alpha=v;if(alpha>=beta){if(!m.c.length){ctx.killers[ply]=m;const k=m.f*64+m.p[m.p.length-1];ctx.hist[k]=(ctx.hist[k]||0)+depth*depth}break}}
 return best}
function bestMove(b,side,R,o){o=o||{};const ms=genMoves(b,side,R);if(!ms.length)return null;if(ms.length==1)return{m:ms[0],v:0,d:0};
 const ctx={R,dl:Date.now()+(o.ms||300),stop:false,nodes:0,killers:[],hist:{},maxPly:40};const maxD=o.depth||8;
 let best=orderMoves(ms)[0],bestV=-Infinity,reached=0;let order=orderMoves(ms);
 for(let d=1;d<=maxD;d++){let a=-Infinity,cur=null,curV=-Infinity;const scored=[];
  for(const m of order){const v=-search(ctx,applyMove(b,m),-side,d-1,-Infinity,-a,1);if(ctx.stop)break;scored.push([m,v]);if(v>curV){curV=v;cur=m}if(v>a)a=v}
  if(ctx.stop){if(cur&&curV>bestV&&scored.length){best=cur;bestV=curV}break}
  best=cur;bestV=curV;reached=d;order=scored.sort((x,y)=>y[1]-x[1]).map(x=>x[0]);
  if(Math.abs(bestV)>90000)break}
 return{m:best,v:bestV,d:reached,n:ctx.nodes}}
function aiMove(b,side,R,lvl,o){o=o||{};const rnd=o.rnd||Math.random;const ms=genMoves(b,side,R);if(!ms.length)return null;
 if(lvl=='oson')return ms[Math.floor(rnd()*ms.length)];
 if(lvl=='orta'){let best=-Infinity,cand=[];
  for(const m of ms){const nb=applyMove(b,m);let v=evaluate(nb,side,R)+m.c.length*20;
   /* raqib eng yaxshi javobi (1 yarim yurish) */
   const rs=genMoves(nb,-side,R);if(!rs.length)v+=80000;else{let worst=Infinity;for(const r of rs){const v2=evaluate(applyMove(nb,r),side,R);if(v2<worst)worst=v2}v=v*0.3+worst*0.7}
   v+=rnd()*12;if(v>best){best=v;cand=[m]}}
  return cand[0]}
 const r=bestMove(b,side,R,{ms:o.ms||300,depth:o.depth||8});return r?r.m:ms[0]}

/* ---------- holat ---------- */
let st=null,el=null,visible=false,keyOn=false,aiT=null,tickT=null,sel=-1,pathSel=[],hint=null,cur=-1,kbd=false,thinking=false;
function load(){let s=S.get(KEY,null);if(!s||typeof s!='object')s={};
 s.opt=Object.assign({},OPT_DEF,s.opt||{});const o=s.opt;if(!RULES[o.rules])o.rules='rus';if(!LVL.some(l=>l[0]==o.lvl))o.lvl='orta';if(o.side!=1&&o.side!=-1)o.side=1;
 if(!Array.isArray(o.names)||o.names.length<2)o.names=OPT_DEF.names.slice();if(!CLOCKS.some(c=>c[0]==o.clock))o.clock=0;if(!INCS.includes(o.inc))o.inc=0;
 if(![0,15,25,40,50].includes(o.drawN))o.drawN=25;if(!THEMES.some(t=>t[0]==o.theme))o.theme='yogoch';
 s.tot=s.tot&&typeof s.tot=='object'?s.tot:{};s.hist=Array.isArray(s.hist)?s.hist:[];
 s.ui=Object.assign({tab:'oyin'},s.ui||{});if(!TABS.some(t=>t[0]==s.ui.tab))s.ui.tab='oyin';
 if(s.g&&!(Array.isArray(s.g.b)&&s.g.b.length==64&&Array.isArray(s.g.h)&&Array.isArray(s.g.keys)))s.g=null;
 return s}
const save=()=>{if(st)S.set(KEY,st)};
const G=()=>st.g;
const RG=()=>rulesOf(G().rules,G());
const cfgKey=g=>g.rules+'|'+(g.mode=='ai'?'ai|'+g.lvl:'2p');
const sideName=s=>s>0?'Oq':'Qora';
function nameOf(side){const g=G()||st.opt;if(g.mode=='ai')return side==g.side?'Siz':'Kompyuter';return(side>0?st.opt.names[0]:st.opt.names[1])||sideName(side)}
const aiTurn=()=>{const g=G();return!!(g&&!g.done&&g.mode=='ai'&&g.turn!=g.side)};
function newGame(){clearTimeout(aiT);aiT=null;thinking=false;sel=-1;pathSel=[];hint=null;const o=st.opt;const b=initBoard();
 const ms=o.clock*60000;
 st.g={b,turn:1,rules:o.rules,mand:o.mand,maxCap:o.maxCap,drawN:o.drawN,rep:o.rep,mode:o.mode,lvl:o.lvl,side:o.side,h:[],keys:[posKey(b,1)],q:0,mv:[],last:null,done:false,res:null,why:'',hints:0,t0:Date.now(),
  clk:o.clock?{w:ms,b:ms,inc:o.inc*1000,base:o.clock,run:false,at:0}:null};
 cur=-1;save();drawGameAll();schedAI();startTick()}
function legal(){const g=G();return g&&!g.done?genMoves(g.b,g.turn,RG()):[]}
function play(m){const g=G();if(!g||g.done)return false;
 stopClock();
 g.h.push({b:g.b,turn:g.turn,q:g.q,last:g.last,clk:g.clk?{w:g.clk.w,b:g.clk.b}:null});
 g.b=applyMove(g.b,m);g.q=m.c.length?0:g.q+1;g.mv.push(moveStr(m));g.last={p:m.p.slice(),c:m.c.slice(),s:g.turn};
 if(g.clk&&g.mv.length>1){if(g.turn>0)g.clk.w+=g.clk.inc;else g.clk.b+=g.clk.inc}
 g.turn=-g.turn;g.keys.push(posKey(g.b,g.turn));sel=-1;pathSel=[];hint=null;
 const nx=genMoves(g.b,g.turn,RG());
 if(!nx.length){finish(-g.turn,count(g.b)[g.turn>0?'wm':'bm']+count(g.b)[g.turn>0?'wk':'bk']?'blok':'dona');return true}
 const dr=drawCheck(g.keys,g.q,g);if(dr){finish(0,dr);return true}
 save();drawGameAll();schedAI();startTick();return true}
function finish(winSide,why){const g=G();stopClock();g.done=true;g.res=winSide>0?'w':winSide<0?'b':'d';g.why=why;g.dur=Date.now()-g.t0;
 const k=cfgKey(g);const t=st.tot[k]=Object.assign({g:0,w:0,l:0,d:0,mv:0},st.tot[k]||{});t.g++;t.mv+=g.mv.length;
 let rp;if(g.mode=='ai')rp=winSide==0?'d':winSide==g.side?'w':'l';else rp=winSide==0?'d':winSide>0?'w':'l';
 t[rp]++;
 st.hist.push({at:Date.now(),d:today(),rules:g.rules,mode:g.mode,lvl:g.lvl,side:g.side,res:g.res,why,mv:g.mv.slice(),hints:g.hints,names:[nameOf(1),nameOf(-1)],dur:g.dur});
 if(st.hist.length>50)st.hist=st.hist.slice(-50);save();drawGameAll();
 const msg=winSide==0?'Durang: '+WHY[why]:(g.mode=='ai'?(winSide==g.side?'Siz yutdingiz!':'Kompyuter yutdi'):nameOf(winSide)+' yutdi')+' — '+WHY[why];toast(msg)}
const WHY={dona:'raqibda dona qolmadi',blok:'raqibning yurishi qolmadi',vaqt:'vaqt tugadi',taslim:'taslim bo‘ldi',rep:'bir xil holat 3 marta takrorlandi',quiet:'uzoq vaqt urishsiz o‘ynaldi',kelishuv:'kelishuv bo‘yicha'};
function undo(){const g=G();if(!g||!g.h.length||thinking){toast('Qaytariladigan yurish yo‘q');return}
 if(g.done){/* tugagan o‘yinda statistikani o‘zgartirmaymiz — faqat ko‘rib chiqish */toast('O‘yin tugagan — yangi o‘yin boshlang');return}
 clearTimeout(aiT);aiT=null;stopClock();
 let n=1;if(g.mode=='ai'){if(g.turn==g.side)n=2;if(g.h.length<n)n=g.h.length}
 for(let i=0;i<n;i++){const h=g.h.pop();g.b=h.b;g.turn=h.turn;g.q=h.q;g.last=h.last;if(g.clk&&h.clk){g.clk.w=h.clk.w;g.clk.b=h.clk.b}g.mv.pop();g.keys.pop()}
 sel=-1;pathSel=[];hint=null;save();drawGameAll();schedAI();startTick()}
function doHint(){const g=G();if(!g||g.done||aiTurn())return;const r=bestMove(g.b,g.turn,RG(),{ms:250,depth:8});if(!r)return;hint=r.m;g.hints++;save();drawBoard();
 toast('Maslahat: '+moveStr(r.m))}
async function resign(){const g=G();if(!g||g.done)return;if(!await confirmBox(g.mode=='ai'?'Taslim bo‘lasizmi?':nameOf(g.turn)+' taslim bo‘ladimi?','Taslim',true))return;
 finish(g.mode=='ai'?-g.side:-g.turn,'taslim')}
async function offerDraw(){const g=G();if(!g||g.done)return;
 if(g.mode=='ai'){const e=evaluate(g.b,-g.side,RG());if(e<=40&&g.mv.length>=20){finish(0,'kelishuv')}else toast('Kompyuter durangga rozi emas');return}
 if(await confirmBox('Ikkala o‘yinchi durangga rozimi?','Durang'))finish(0,'kelishuv')}
async function askNew(){const g=G();if(st.opt.confirmNew&&g&&!g.done&&g.mv.length>2){if(!await confirmBox('Joriy o‘yin to‘xtatilib, yangisi boshlansinmi? (Natija hisobga olinmaydi)','Yangi o‘yin'))return}newGame()}
function schedAI(){clearTimeout(aiT);aiT=null;if(!aiTurn()||!visible)return;thinking=true;setStatus();
 aiT=setTimeout(()=>{aiT=null;const g=G();if(!aiTurn()){thinking=false;return}const m=aiMove(g.b,g.turn,RG(),g.lvl,{ms:300});thinking=false;if(m)play(m)},st.opt.lvl=='qiyin'?120:420)}
/* soat */
function stopClock(){const g=G();if(!g||!g.clk||!g.clk.run)return;const k=g.turn>0?'w':'b';g.clk[k]-=Date.now()-g.clk.at;g.clk.run=false}
function startTick(){clearInterval(tickT);tickT=null;const g=G();if(!g||!g.clk||g.done||!visible||!g.mv.length)return;
 g.clk.run=true;g.clk.at=Date.now();tickT=setInterval(()=>{const g=G();if(!g||!g.clk||g.done){clearInterval(tickT);return}const k=g.turn>0?'w':'b';const left=g.clk[k]-(Date.now()-g.clk.at);
  if(left<=0){g.clk[k]=0;g.clk.run=false;clearInterval(tickT);clearTimeout(aiT);thinking=false;finish(-g.turn,'vaqt');return}drawClocks()},200)}
const fmtClk=ms=>{ms=Math.max(0,ms);const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function clkLeft(side){const g=G();if(!g||!g.clk)return 0;const k=side>0?'w':'b';return g.clk[k]-(g.clk.run&&g.turn==side?Date.now()-g.clk.at:0)}

/* ---------- ko‘rinish ---------- */
const CSS=`<style>
#shashka .sh-tabs{margin-bottom:16px}
#shashka .sh-wrap{display:grid;grid-template-columns:minmax(0,520px) minmax(0,1fr);gap:22px;align-items:start}
#shashka .sh-pls{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;max-width:520px;margin:0 auto 8px}
#shashka .sh-pl{background:var(--soft);border-radius:12px;padding:7px 10px;display:flex;align-items:center;gap:8px;border:2px solid transparent;min-width:0}
#shashka .sh-pl.on{border-color:var(--acc)}
#shashka .sh-pl .nm{display:flex;flex-direction:column;min-width:0;line-height:1.2;flex:1}
#shashka .sh-pl .nm b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px}
#shashka .sh-pl .nm small{color:var(--mut);font-size:12px}
#shashka .sh-pl .ck{font:700 18px/1 'Geist Mono',ui-monospace,monospace;font-variant-numeric:tabular-nums}
#shashka .sh-pl .ck.low{color:var(--bad)}
#shashka .sh-dot{width:22px;height:22px;border-radius:50%;flex:none;box-shadow:inset 0 -3px 0 #0003,0 0 0 1px #0004}
#shashka .sh-dot.w{background:#f6f1e6}#shashka .sh-dot.b{background:#2a2b2e}
#shashka .sh-st{text-align:center;min-height:26px;font-weight:600;max-width:520px;margin:0 auto 8px}
#shashka .sh-bd{position:relative;width:100%;max-width:520px;aspect-ratio:1;margin:0 auto;border-radius:10px;overflow:hidden;box-shadow:0 0 0 3px var(--sh-d),var(--shadow);user-select:none;-webkit-user-select:none;touch-action:manipulation}
#shashka .sh-g{display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);width:100%;height:100%}
#shashka .sh-c{position:relative;background:var(--sh-l);border:0;border-radius:0;padding:0;margin:0;min-height:0;min-width:0;display:grid;place-items:center;color:inherit}
#shashka button.sh-c{background:var(--sh-d);cursor:pointer}
#shashka button.sh-c:hover{background:var(--sh-d)}
#shashka .sh-c .co{position:absolute;font:600 9px/1 'Geist Mono',monospace;opacity:.75;pointer-events:none}
#shashka .sh-c .cf{left:3px;bottom:2px}#shashka .sh-c .cr{left:3px;top:2px}
#shashka .sh-c.l .co{color:var(--sh-d)}#shashka button.sh-c .co{color:var(--sh-l)}
#shashka .sh-c.lst::before{content:'';position:absolute;inset:0;background:color-mix(in srgb,#f0c419 38%,transparent)}
#shashka .sh-c.cap::after{content:'';position:absolute;width:24%;height:24%;border-radius:50%;border:2px dashed #ff6b6b}
#shashka .sh-c.sel::before{content:'';position:absolute;inset:0;background:color-mix(in srgb,var(--acc) 45%,transparent)}
#shashka .sh-c.can .pc{box-shadow:0 0 0 3px color-mix(in srgb,var(--acc) 80%,#fff),inset 0 -4px 0 #0003}
#shashka .sh-c.tg::after{content:'';position:absolute;width:30%;height:30%;border-radius:50%;background:color-mix(in srgb,var(--acc) 75%,transparent)}
#shashka .sh-c.hn::before{content:'';position:absolute;inset:0;background:color-mix(in srgb,#2ecc71 45%,transparent);animation:shP 1s ease-in-out infinite alternate}
#shashka .sh-c.cur{outline:3px solid var(--acc);outline-offset:-3px;z-index:2}
#shashka .sh-c:focus-visible{outline:3px solid var(--acc);outline-offset:-3px;z-index:2}
#shashka .pc{position:relative;width:78%;height:78%;border-radius:50%;display:grid;place-items:center;z-index:1;animation:shIn .16s ease-out}
#shashka .pc.w{background:radial-gradient(circle at 35% 30%,#fff,#e9e1cf 60%,#cfc3a8);box-shadow:inset 0 -4px 0 #0002,0 2px 3px #0006}
#shashka .pc.b{background:radial-gradient(circle at 35% 30%,#5a5c62,#2a2b2e 60%,#141517);box-shadow:inset 0 -4px 0 #0006,0 2px 3px #0008}
#shashka .pc::before{content:'';position:absolute;inset:16%;border-radius:50%;border:2px solid #0002}
#shashka .pc.b::before{border-color:#fff2}
#shashka .pc svg{width:56%;height:56%;position:relative}
#shashka .pc.w svg{fill:#c8961e}#shashka .pc.b svg{fill:#f0c419}
#shashka .sh-tools{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;max-width:520px;margin:10px auto 0}
#shashka .sh-tools button{background:transparent;color:var(--ink);border:1px solid var(--line);padding:4px 2px;min-height:50px;font-size:13px;font-weight:500;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;white-space:normal;line-height:1.15}
#shashka .sh-tools button:hover{background:var(--soft)}
#shashka .sh-tools svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#shashka .sh-side{display:flex;flex-direction:column;gap:12px}
#shashka .sh-mv{max-height:260px;overflow:auto;font:500 14px/1.5 'Geist Mono',ui-monospace,monospace;display:grid;grid-template-columns:auto 1fr 1fr;gap:2px 10px;padding:8px 10px;background:var(--soft);border-radius:12px}
#shashka .sh-mv span.n{color:var(--mut)}
#shashka .sh-mv span.lt{color:var(--acc);font-weight:700}
#shashka .sh-cnt{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#shashka .sh-set .lbl{font-size:13px;color:var(--mut);margin:14px 0 5px;display:block}
#shashka .sh-set .lbl:first-child{margin-top:0}
#shashka .sh-set .seg{display:flex}
#shashka .sh-set .seg button{flex:1 1 auto;padding:6px 10px}
#shashka .sh-th{display:flex;gap:6px;flex-wrap:wrap}
#shashka .sh-th button{background:var(--soft);color:var(--ink);border:2px solid transparent;display:flex;align-items:center;gap:8px;padding:6px 10px;font-weight:500;min-height:40px}
#shashka .sh-th button.on{border-color:var(--acc)}
#shashka .sh-th i{width:22px;height:22px;border-radius:4px;display:block;background:linear-gradient(135deg,var(--a) 50%,var(--b) 50%)}
#shashka .sh-rule li{margin:4px 0}
#shashka .sh-tbl td,#shashka .sh-tbl th{padding:7px 6px}
#shashka .sh-res{max-width:520px;margin:10px auto 0;text-align:center;padding:12px;border-radius:12px;background:var(--soft)}
#shashka .sh-res b{display:block;font-size:20px}
@keyframes shIn{from{transform:scale(.5);opacity:.3}to{transform:none;opacity:1}}
@keyframes shP{from{opacity:.55}to{opacity:1}}
html.nomotion #shashka .pc,html.nomotion #shashka .sh-c.hn::before{animation:none!important}
@media(max-width:900px){#shashka .sh-wrap{grid-template-columns:minmax(0,1fr)}}
@media(max-width:420px){#shashka .sh-tools button{font-size:12px;min-height:48px}#shashka .sh-pl{padding:6px 7px;gap:6px}#shashka .sh-pl .ck{font-size:16px}#shashka .sh-c .co{font-size:8px}}
</style>`;
const SVG={undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',hint:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',nw:'<path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.7"/><path d="M4 4v4.7h4.7"/>',flag:'<path d="M5 21V4h11l-2 4 2 4H5"/>',flip:'<path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3"/>',hand:'<path d="M8 12h8M12 8v8"/><circle cx="12" cy="12" r="9"/>',copy:'<path d="M9 9h11v11H9z M5 15H4V4h11v1"/>',set:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>'};
const ico=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${SVG[k]}</svg>`;
const CROWN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18h18l-1.5-10-4.5 4-3-7-3 7-4.5-4z"/></svg>';
const pieceHtml=p=>p?`<span class="pc ${p>0?'w':'b'}${Math.abs(p)==2?' k':''}">${Math.abs(p)==2?CROWN:''}</span>`:'';
const pieceLbl=p=>p?(p>0?'oq':'qora')+(Math.abs(p)==2?' damka':' dona'):'bo‘sh';
function flipped(){const g=G()||{};const o=st.opt;let f=o.flip;if(g.mode=='ai'&&g.side<0)f=!f;if(g.mode=='2p'&&o.autoFlip&&g.turn<0&&!g.done)f=!f;return f}
function render(){if(!el)return;el.innerHTML=CSS+`<div class="head"><div><h2>Shashka</h2><p class="sub">Rus shashkasi yoki ingliz uslubi. Kompyuterga (3 daraja) yoki do‘stingizga qarshi, majburiy urish, notatsiya, soat va natijalar bilan.</p></div></div>
 <div class="seg sh-tabs" role="tablist" id="sh-tabs" aria-label="Shashka bo‘limlari">${TABS.map(([k,l])=>`<button type="button" role="tab" data-a="tab" data-t="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}">${l}</button>`).join('')}</div><div id="sh-body" role="tabpanel"></div>`;draw()}
function draw(){const B=$('sh-body');if(!B)return;({oyin:drawGame,soz:drawOpts,nat:drawStats,qoida:drawRules})[st.ui.tab](B)}
function setTab(t){if(!TABS.some(x=>x[0]==t))return;st.ui.tab=t;save();render()}
function drawGameAll(){if(!el||st.ui.tab!='oyin')return;const B=$('sh-body');if(!B)return;if(!$('sh-g'))drawGame(B);else{drawBoard();drawPlayers();setStatus();drawSide();drawRes()}}
function drawGame(B){if(!G())newGame();const g=G();const th=THEMES.find(t=>t[0]==st.opt.theme)||THEMES[0];
 B.innerHTML=`<div class="sh-wrap"><div>
  <div class="sh-pls" id="sh-pls"></div>
  <div class="sh-st" id="sh-st" aria-live="polite"></div>
  <div class="sh-bd" style="--sh-l:${th[2]};--sh-d:${th[3]}"><div class="sh-g" id="sh-g" role="grid" aria-label="Shashka taxtasi"></div></div>
  <div class="sh-res" id="sh-res" hidden></div>
  <div class="sh-tools"><button type="button" data-a="undo" title="Yurishni qaytarish (Ctrl+Z)">${ico('undo')}Qaytarish</button><button type="button" data-a="hint" title="Maslahat (H)">${ico('hint')}Maslahat</button><button type="button" data-a="flip" title="Taxtani aylantirish (F)">${ico('flip')}Aylantirish</button><button type="button" data-a="new" title="Yangi o‘yin (N)">${ico('nw')}Yangi</button></div>
  <div class="row tight" style="justify-content:center;margin-top:8px"><button type="button" class="ghost sm" data-a="draw">Durang taklifi</button><button type="button" class="ghost sm" data-a="resign">${ico('flag').replace('<svg','<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"')} Taslim</button></div>
 </div><div class="sh-side" id="sh-side"></div></div>`;
 drawBoard();drawPlayers();setStatus();drawSide();drawRes()}
function targetsFor(from){const ms=legal().filter(m=>m.f==from&&pathSel.every((s,i)=>m.p[i]==s));const nx=new Set(),fin=new Set();
 for(const m of ms){if(m.p.length>pathSel.length)nx.add(m.p[pathSel.length]);fin.add(m.p[m.p.length-1])}return{ms,nx,fin}}
function drawBoard(){const G0=$('sh-g');if(!G0)return;const g=G();const f=flipped();const o=st.opt;
 const ms=g.done||aiTurn()?[]:legal();const movable=new Set(ms.map(m=>m.f));const t=sel>=0?targetsFor(sel):null;
 const lp=o.last&&g.last?new Set(g.last.p):new Set(),lc=o.last&&g.last?new Set(g.last.c):new Set();
 let h='';for(let k=0;k<64;k++){const i=f?63-k:k;const r=i>>3,c=i&7;const vr=k>>3,vc=k&7;
  const co=o.coords?(vc==0?`<span class="co cr">${8-r}</span>`:'')+(vr==7?`<span class="co cf" style="left:auto;right:3px">${FILES[c]}</span>`:''):'';
  if(!dark(i)){h+=`<div class="sh-c l" aria-hidden="true">${co}</div>`;continue}
  const p=g.b[i];const cls=['sh-c'];
  if(lp.has(i))cls.push('lst');if(lc.has(i)&&!p)cls.push('cap');
  if(i==sel)cls.push('sel');else if(pathSel.includes(i))cls.push('sel');
  if(o.hints&&sel<0&&movable.has(i)&&!g.done)cls.push('can');
  if(t&&t.nx.has(i))cls.push('tg');
  if(hint&&(hint.f==i||hint.p[hint.p.length-1]==i))cls.push('hn');
  if(kbd&&i==cur)cls.push('cur');
  h+=`<button type="button" class="${cls.join(' ')}" data-a="sq" data-i="${i}" role="gridcell" aria-label="${sqName(i)}: ${pieceLbl(p)}${t&&t.nx.has(i)?', yurish mumkin':''}" tabindex="${(kbd?i==cur:i==(sel>=0?sel:movable.values().next().value))?0:-1}">${co}${pieceHtml(p)}</button>`}
 G0.innerHTML=h}
function drawPlayers(){const P=$('sh-pls');if(!P)return;const g=G();const f=flipped();const sides=f?[1,-1]:[-1,1];
 /* yuqorida — taxtaning yuqori tomonidagi o‘yinchi */
 P.innerHTML=sides.map(s=>{const c=count(g.b);const n=s>0?c.wm+c.wk:c.bm+c.bk,kk=s>0?c.wk:c.bk;const ck=g.clk?clkLeft(s):0;
  return`<div class="sh-pl${g.turn==s&&!g.done?' on':''}"><span class="sh-dot ${s>0?'w':'b'}"></span><span class="nm"><b>${esc(nameOf(s))}</b><small>${n} dona${kk?' · '+kk+' damka':''}</small></span>${g.clk?`<span class="ck${ck<20000?' low':''}" data-ck="${s}">${fmtClk(ck)}</span>`:''}</div>`}).join('')}
function drawClocks(){const g=G();if(!g||!g.clk)return;$$('#sh-pls [data-ck]',el).forEach(x=>{const s=+x.dataset.ck;const v=clkLeft(s);x.textContent=fmtClk(v);x.classList.toggle('low',v<20000)})}
function setStatus(){const E=$('sh-st');if(!E)return;const g=G();if(!g)return;let t;
 if(g.done)t=g.res=='d'?'Durang':(g.mode=='ai'?((g.res=='w')==(g.side>0)?'Siz yutdingiz!':'Kompyuter yutdi'):nameOf(g.res=='w'?1:-1)+' yutdi');
 else if(aiTurn())t='Kompyuter o‘ylamoqda…';
 else{const ms=legal();const cap=ms.length&&ms[0].c.length;t=(g.mode=='ai'?'Sizning navbatingiz':nameOf(g.turn)+' yuradi')+` (${sideName(g.turn).toLowerCase()})`+(cap&&RG().mand?' — urish majburiy!':'');if(sel>=0&&pathSel.length>1)t='Urishni davom ettiring: keyingi katakni tanlang'}
 E.textContent=t}
function drawRes(){const R0=$('sh-res');if(!R0)return;const g=G();if(!g.done){R0.hidden=true;return}R0.hidden=false;
 const head=g.res=='d'?'Durang':(g.mode=='ai'?((g.res=='w')==(g.side>0)?'Siz yutdingiz!':'Kompyuter yutdi'):esc(nameOf(g.res=='w'?1:-1))+' yutdi');
 R0.innerHTML=`<b>${head}</b><span class="muted small">${esc(WHY[g.why]||'')} · ${g.mv.length} yarim yurish${g.dur?' · '+Math.max(1,Math.round(g.dur/60000))+' daq':''}</span><div class="row tight" style="justify-content:center;margin-top:8px"><button type="button" data-a="new">Yangi o‘yin</button><button type="button" class="ghost" data-a="copy">Notatsiyani nusxalash</button></div>`}
function drawSide(){const E=$('sh-side');if(!E)return;const g=G();const c=count(g.b);const R=RULES[g.rules];
 let rows='';for(let i=0;i<g.mv.length;i+=2)rows+=`<span class="n">${i/2+1}.</span><span class="${i==g.mv.length-1?'lt':''}">${esc(g.mv[i])}</span><span class="${i+1==g.mv.length-1?'lt':''}">${esc(g.mv[i+1]||'')}</span>`;
 E.innerHTML=`<div class="box"><div class="row between"><b>${esc(R.name)}</b><span class="muted small">${g.mode=='ai'?'Kompyuter · '+esc(LVL.find(l=>l[0]==g.lvl)[1]):'2 o‘yinchi'}</span></div>
  <div class="muted small" style="margin-top:4px">${g.mand?'Urish majburiy':'Urish ixtiyoriy'}${g.maxCap?' · eng ko‘p urish':''}${g.drawN?' · '+g.drawN+' yurish urishsiz — durang':''}</div></div>
 <div class="sh-cnt"><div class="stat"><small>Oq</small><b>${c.wm+c.wk}</b><small>${c.wk} damka</small></div><div class="stat"><small>Qora</small><b>${c.bm+c.bk}</b><small>${c.bk} damka</small></div></div>
 <div><div class="row between"><b>Yurishlar</b><span class="muted small">${g.mv.length} · urishsiz ${g.q}</span></div>
 ${g.mv.length?`<div class="sh-mv" id="sh-mv">${rows}</div>`:'<p class="muted small">Hali yurish qilinmagan. Oq boshlaydi.</p>'}
 <div class="row tight" style="margin-top:8px"><button type="button" class="ghost sm" data-a="copy" ${g.mv.length?'':'disabled'}>Nusxalash</button><button type="button" class="ghost sm" data-a="tab" data-t="soz">Sozlamalar</button></div></div>
 <p class="muted tiny" style="margin:0">Tugmalar: <kbd>←</kbd><kbd>↑</kbd><kbd>→</kbd><kbd>↓</kbd> katak tanlash, <kbd>Enter</kbd> yurish, <kbd>Esc</kbd> bekor, <kbd>Ctrl</kbd>+<kbd>Z</kbd> qaytarish, <kbd>H</kbd> maslahat, <kbd>F</kbd> aylantirish, <kbd>N</kbd> yangi o‘yin.</p>`;
 const mv=$('sh-mv');if(mv)mv.scrollTop=mv.scrollHeight}
function segH(k,opts,v){return`<div class="seg" role="radiogroup">${opts.map(([val,l])=>`<button type="button" role="radio" aria-checked="${String(val)==String(v)}" data-a="opt" data-k="${k}" data-v="${val}" class="${String(val)==String(v)?'on':''}">${esc(l)}</button>`).join('')}</div>`}
function drawOpts(B){const o=st.opt;
 B.innerHTML=`<div class="grid g2 sh-set"><div class="box">
  <span class="lbl">Qoidalar</span>${segH('rules',[['rus','Rus shashkasi'],['xalq','Ingliz uslubi']],o.rules)}
  <p class="muted small" style="margin:6px 0 0">${o.rules=='rus'?'Oddiy donalar orqaga ham uradi, damka uzoqqa yuradi va uradi, urish paytida damkaga aylangan dona damka bo‘lib urishni davom ettiradi.':'Donalar faqat oldinga yuradi va uradi, damka bir katak yuradi (har tomonga), oxirgi qatorga yetgan dona to‘xtab damka bo‘ladi.'}</p>
  <span class="lbl">Raqib</span>${segH('mode',[['ai','Kompyuter'],['2p','2 o‘yinchi']],o.mode)}
  ${o.mode=='ai'?`<span class="lbl">Daraja</span>${segH('lvl',LVL.map(l=>[l[0],l[1]]),o.lvl)}<p class="muted small" style="margin:6px 0 0">${esc(LVL.find(l=>l[0]==o.lvl)[2])}</p>
  <span class="lbl">Siz qaysi rangda o‘ynaysiz</span>${segH('side',[[1,'Oq (birinchi)'],[-1,'Qora']],o.side)}`:`<span class="lbl">O‘yinchilar ismi</span><div class="grid g2"><input id="sh-n1" data-k="n1" value="${esc(o.names[0])}" aria-label="Oq o‘yinchi ismi" maxlength="20"><input id="sh-n2" data-k="n2" value="${esc(o.names[1])}" aria-label="Qora o‘yinchi ismi" maxlength="20"></div>
  <label class="ck"><input type="checkbox" data-k="autoFlip" ${o.autoFlip?'checked':''}>Har yurishda taxtani navbatdagi o‘yinchiga burish</label>`}
 </div><div class="box">
  <span class="lbl">Urish</span>
  <label class="ck"><input type="checkbox" data-k="mand" ${o.mand?'checked':''}>Urish majburiy (tavsiya etiladi)</label>
  <label class="ck"><input type="checkbox" data-k="maxCap" ${o.maxCap?'checked':''}>Eng ko‘p dona uradigan yo‘lni tanlash shart</label>
  <span class="lbl">Durang</span>${segH('drawN',[[0,'Yo‘q'],[15,'15'],[25,'25'],[40,'40'],[50,'50']],o.drawN)}
  <p class="muted small" style="margin:6px 0 0">Shuncha to‘liq yurish davomida hech kim urmasa — durang.</p>
  <label class="ck"><input type="checkbox" data-k="rep" ${o.rep?'checked':''}>Bir xil holat 3 marta takrorlansa — durang</label>
  <span class="lbl">Soat (har bir o‘yinchiga)</span>${segH('clock',CLOCKS,o.clock)}
  ${o.clock?`<span class="lbl">Har yurishdan keyin qo‘shiladi</span>${segH('inc',INCS.map(x=>[x,x?'+'+x+' s':'Yo‘q']),o.inc)}`:''}
 </div><div class="box">
  <span class="lbl">Taxta ko‘rinishi</span><div class="sh-th">${THEMES.map(t=>`<button type="button" data-a="opt" data-k="theme" data-v="${t[0]}" class="${o.theme==t[0]?'on':''}" style="--a:${t[2]};--b:${t[3]}" aria-pressed="${o.theme==t[0]}"><i></i>${t[1]}</button>`).join('')}</div>
  <label class="ck"><input type="checkbox" data-k="hints" ${o.hints?'checked':''}>Yura oladigan donalar va kataklarni ko‘rsatish</label>
  <label class="ck"><input type="checkbox" data-k="last" ${o.last?'checked':''}>Oxirgi yurish va urilgan donalarni belgilash</label>
  <label class="ck"><input type="checkbox" data-k="coords" ${o.coords?'checked':''}>Koordinatalar (a–h, 1–8)</label>
  <label class="ck"><input type="checkbox" data-k="flip" ${o.flip?'checked':''}>Taxtani aylantirilgan holda ko‘rsatish</label>
  <label class="ck"><input type="checkbox" data-k="confirmNew" ${o.confirmNew?'checked':''}>Yangi o‘yindan oldin so‘rash</label>
 </div><div class="box"><b>O‘zgarishlar qachon kuchga kiradi?</b><p class="muted small">Qoida, raqib, daraja, rang va soat — yangi o‘yindan boshlab. Ko‘rinish sozlamalari darhol qo‘llanadi.</p><button type="button" data-a="new">Yangi o‘yin boshlash</button></div></div>`}
function drawStats(B){const tot=st.tot;const keys=Object.keys(tot);const all=keys.reduce((a,k)=>{const t=tot[k];a.g+=t.g;a.w+=t.w;a.l+=t.l;a.d+=t.d;return a},{g:0,w:0,l:0,d:0});
 const lab=k=>{const[r,m,l]=k.split('|');return(RULES[r]?RULES[r].short:r)+' · '+(m=='ai'?'Kompyuter, '+((LVL.find(x=>x[0]==l)||[0,l])[1]).toLowerCase():'2 o‘yinchi')};
 const hist=st.hist.slice().reverse();
 B.innerHTML=`<div class="grid g3"><div class="stat hi"><small>Jami o‘yinlar</small><b>${all.g}</b></div><div class="stat"><small>G‘alaba / mag‘lubiyat</small><b>${all.w} / ${all.l}</b></div><div class="stat"><small>Durang</small><b>${all.d}</b></div></div>
 <h3>Turlar bo‘yicha</h3>${keys.length?`<div class="scroll"><table class="sh-tbl"><tr><th>Tur</th><th class="n">O‘yin</th><th class="n">G‘</th><th class="n">M</th><th class="n">D</th><th class="n">Foiz</th></tr>${keys.map(k=>{const t=tot[k];return`<tr><td>${esc(lab(k))}</td><td class="n">${t.g}</td><td class="n">${t.w}</td><td class="n">${t.l}</td><td class="n">${t.d}</td><td class="n">${t.g?Math.round((t.w+t.d/2)/t.g*100):0} %</td></tr>`}).join('')}</table></div><p class="muted tiny">2 o‘yinchi rejimida G‘ — oq, M — qora g‘alabasi.</p>`:'<div class="empty">Hali o‘yin tugatilmagan</div>'}
 <h3>Tarix <span class="muted small">oxirgi ${hist.length} ta</span></h3>
 ${hist.length?`<ul class="list">${hist.map((h,i)=>{const res=h.res=='d'?'Durang':(h.mode=='ai'?((h.res=='w')==(h.side>0)?'G‘alaba':'Mag‘lubiyat'):(h.res=='w'?esc(h.names[0]):esc(h.names[1]))+' yutdi');
  return`<li><div class="grow"><b>${res}</b> <span class="muted small">· ${esc(RULES[h.rules]?RULES[h.rules].short:'')} · ${esc(WHY[h.why]||'')}</span><br><span class="muted tiny">${esc(fshort(pd(h.d)))} · ${h.mv.length} yarim yurish${h.hints?' · '+h.hints+' maslahat':''}</span></div><button type="button" class="ghost sm" data-a="hcopy" data-i="${st.hist.length-1-i}">Notatsiya</button></li>`}).join('')}</ul>
 <div class="row" style="margin-top:12px"><button type="button" class="danger sm" data-a="clr">Statistikani tozalash</button></div>`:'<div class="empty">Tarix bo‘sh</div>'}`}
function drawRules(B){B.innerHTML=`<div class="grid g2 sh-rule"><div class="box"><h3 style="margin-top:0">Umumiy</h3><ul>
 <li>Taxta 8×8, faqat qora kataklardan foydalaniladi. Har tomonda 12 tadan dona. Oq birinchi yuradi.</li>
 <li>Oddiy dona diagonal bo‘yicha bir katak oldinga yuradi.</li>
 <li>Raqib donasi yonida bo‘lsa va uning ortidagi katak bo‘sh bo‘lsa — ustidan sakrab uriladi. Bir yurishda bir nechta dona ketma-ket urilishi mumkin.</li>
 <li>Urish majburiy (sozlamada o‘chirish mumkin). Bir necha yo‘l bo‘lsa, istalganini tanlaysiz; “eng ko‘p urish” yoqilsa — eng ko‘p dona uradiganini.</li>
 <li>Urilgan donalar yurish tugagach olinadi: bitta donani ikki marta urib bo‘lmaydi va urilgan dona ustidan o‘tib bo‘lmaydi.</li>
 <li>Oxirgi qatorga yetgan dona damkaga aylanadi.</li>
 <li>Yurishi qolmagan yoki donasi tugagan tomon yutqazadi.</li></ul></div>
 <div class="box"><h3 style="margin-top:0">Rus shashkasi</h3><ul><li>Oddiy dona oldinga ham, orqaga ham uradi (yurish — faqat oldinga).</li><li>Damka “uchuvchi”: diagonal bo‘ylab istalgan masofaga yuradi va uzoqdan uradi, urilgan dona ortidagi istalgan bo‘sh katakka tushadi (davomi bo‘lsa — davom etadigan katakka).</li><li>Urish paytida oxirgi qatorga yetgan dona shu zahoti damka bo‘ladi va urishni damka sifatida davom ettiradi.</li></ul>
 <h3>Ingliz uslubi (soddalashtirilgan)</h3><ul><li>Oddiy dona faqat oldinga yuradi va faqat oldinga uradi.</li><li>Damka bir katak yuradi va qisqa sakrash bilan uradi, lekin har to‘rt tomonga.</li><li>Oxirgi qatorga yetgan dona yurishni tugatadi va damka bo‘ladi.</li><li>Soddalashtirish: bu ilovada ham oq birinchi yuradi.</li></ul></div>
 <div class="box"><h3 style="margin-top:0">Durang</h3><ul><li>Bir xil holat (navbat bilan birga) 3 marta takrorlansa.</li><li>Sozlamadagi N to‘liq yurish davomida hech kim urmasa.</li><li>O‘yinchilar kelishsa (“Durang taklifi”). Kompyuter faqat holat teng bo‘lsa rozi bo‘ladi.</li></ul></div>
 <div class="box"><h3 style="margin-top:0">Notatsiya</h3><p class="small">Ustunlar a–h (chapdan o‘ngga), qatorlar 1–8 (oqlar tomonidan). Oddiy yurish: <span class="mono">c3-d4</span>. Urish: <span class="mono">c3:e5:g3</span> — sakrab tushilgan kataklar ketma-ketligi.</p>
 <p class="small">Klaviatura: strelkalar bilan katakni tanlang, <kbd>Enter</kbd> — donani olish yoki yurish, <kbd>Esc</kbd> — tanlovni bekor qilish.</p></div></div>`}

/* ---------- hodisalar ---------- */
const capKey=m=>m.c.slice().sort((x,y)=>x-y).join();
function clickSq(i){const g=G();if(!g||g.done||aiTurn())return;const p=g.b[i];
 if(sel>=0){const t=targetsFor(sel);
  if(t.nx.has(i)){pathSel.push(i);const t2=targetsFor(sel);const m0=t2.ms[0];
   if(m0&&t2.ms.every(m=>m.p.length==pathSel.length||(capKey(m)==capKey(m0)&&m.p[m.p.length-1]==m0.p[m0.p.length-1]))){play(m0);return}
   drawBoard();setStatus();return}
  const fin=t.ms.filter(m=>m.p[m.p.length-1]==i);
  if(fin.length&&fin.every(m=>capKey(m)==capKey(fin[0]))){play(fin[0]);return}
  if(fin.length){toast('Bu katakka bir necha yo‘l bilan borish mumkin — yo‘lni bosqichma-bosqich tanlang');return}
  if(p*g.turn>0&&pathSel.length<=1){if(i==sel){sel=-1;pathSel=[]}else{sel=i;pathSel=[i]}drawBoard();setStatus();return}
  if(pathSel.length>1){toast('Urishni davom ettiring yoki Esc bilan bekor qiling');return}
  sel=-1;pathSel=[];drawBoard();setStatus();return}
 if(p*g.turn>0){const ms=legal().filter(m=>m.f==i);if(!ms.length){const any=legal();toast(any.length&&any[0].c.length&&RG().mand?'Urish majburiy — boshqa dona bilan urishingiz kerak':'Bu dona yura olmaydi');return}
  sel=i;pathSel=[i];drawBoard();setStatus()}}
function onClick(e){const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 if(a=='tab')return setTab(b.dataset.t);
 if(a=='sq'){kbd=false;cur=+b.dataset.i;return clickSq(+b.dataset.i)}
 if(a=='undo')return undo();
 if(a=='hint')return doHint();
 if(a=='flip'){st.opt.flip=!st.opt.flip;save();drawBoard();drawPlayers();return}
 if(a=='new')return st.ui.tab=='oyin'?askNew():(newGame(),setTab('oyin'));
 if(a=='resign')return resign();
 if(a=='draw')return offerDraw();
 if(a=='copy'){const g=G();return copy(notation(g.mv,g.rules),b)}
 if(a=='hcopy'){const h=st.hist[+b.dataset.i];if(h)copy(notation(h.mv,h.rules),b);return}
 if(a=='clr')return(async()=>{if(!await confirmBox('Barcha natijalar va tarix o‘chirilsinmi?','O‘chirish',true))return;const old={tot:st.tot,hist:st.hist};st.tot={};st.hist=[];save();draw();toast('Tozalandi',{undo:()=>{st.tot=old.tot;st.hist=old.hist;save();draw()}})})();
 if(a=='opt'){const k=b.dataset.k;let v=b.dataset.v;if(['side','drawN','clock','inc'].includes(k))v=+v;st.opt[k]=v;save();
  if(k=='theme'){draw();return}draw()}}
function notation(mv,rules){let s=(RULES[rules]||RULES.rus).name+'\n';for(let i=0;i<mv.length;i+=2)s+=(i/2+1)+'. '+mv[i]+(mv[i+1]?' '+mv[i+1]:'')+'\n';return s.trim()}
function onChange(e){const t=e.target;const k=t.dataset&&t.dataset.k;if(!k)return;
 if(t.type=='checkbox'){st.opt[k]=t.checked;save();if(['flip','hints','last','coords','autoFlip'].includes(k)&&G()){/* darhol */}draw();return}
 if(k=='n1'||k=='n2'){st.opt.names[k=='n1'?0:1]=t.value.trim().slice(0,20)||(k=='n1'?'Oq':'Qora');save()}}
function onKey(e){if(!visible||!el||el.hidden||st.ui.tab!='oyin'||!G())return;if(document.querySelector('.modal,.pal'))return;
 const tg=e.target&&e.target.tagName||'';if(/INPUT|TEXTAREA|SELECT/.test(tg)||(e.target&&e.target.isContentEditable))return;
 const k=e.key,lk=(k||'').toLowerCase();
 if(e.ctrlKey||e.metaKey){if(lk=='z'){e.preventDefault();undo()}return}
 if(e.altKey)return;
 if(lk=='n'){e.preventDefault();askNew();return}
 if(lk=='h'){e.preventDefault();doHint();return}
 if(lk=='f'){e.preventDefault();st.opt.flip=!st.opt.flip;save();drawBoard();drawPlayers();return}
 if(lk=='u'){e.preventDefault();undo();return}
 if(k=='Escape'){if(sel>=0){e.preventDefault();sel=-1;pathSel=[];drawBoard();setStatus()}return}
 const f=flipped();const mv={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[k];
 if(mv){e.preventDefault();kbd=true;if(cur<0){const ms=legal();cur=ms.length?ms[0].f:(f?2:61)}else{const dr=f?-mv[0]:mv[0],dc=f?-mv[1]:mv[1];let r=(cur>>3)+dr,c=(cur&7)+dc;
   /* faqat qora kataklar: gorizontal/vertikal harakatda diagonal qo‘shnisiga o‘tamiz */
   if(!onB(r,c)){r=Math.max(0,Math.min(7,r));c=Math.max(0,Math.min(7,c))}
   if(!dark(r*8+c)){if(dr){c+=(c<7?1:-1)}else{r+=(r<7?1:-1)}}
   if(onB(r,c)&&dark(r*8+c))cur=r*8+c}
  drawBoard();focusCur();return}
 if(k=='Enter'||k==' '){if(e.target&&e.target.closest&&e.target.closest('button')&&!e.target.closest('.sh-c'))return;e.preventDefault();if(cur>=0){clickSq(cur);focusCur()}}}
function focusCur(){const b=el&&el.querySelector(`.sh-c[data-i="${cur}"]`);if(b&&b.focus)b.focus()}

FI.app('shashka',{
 init(sec){el=sec;st=load();render();el.addEventListener('click',onClick);el.addEventListener('change',onChange);
  el.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('#sh-tabs')&&(e.key=='ArrowRight'||e.key=='ArrowLeft')){const ks=TABS.map(x=>x[0]);const i=(ks.indexOf(st.ui.tab)+(e.key=='ArrowRight'?1:ks.length-1))%ks.length;setTab(ks[i]);const bs=$$('#sh-tabs button',el);bs[i]&&bs[i].focus()}})},
 onShow(){visible=true;if(!el)return;if(!keyOn){document.addEventListener('keydown',onKey);keyOn=true}render();schedAI();startTick()},
 onHide(){visible=false;if(keyOn){document.removeEventListener('keydown',onKey);keyOn=false}clearTimeout(aiT);aiT=null;thinking=false;stopClock();clearInterval(tickT);tickT=null;hint=null;save()},
 summary(){const s=st||load();const g=s.g;const all=Object.values(s.tot||{}).reduce((a,t)=>{a.g+=t.g||0;a.w+=t.w||0;return a},{g:0,w:0});
  if(g&&!g.done&&g.mv&&g.mv.length){const c=count(g.b);return{value:(c.wm+c.wk)+' : '+(c.bm+c.bk),label:'davom etayotgan o‘yin · '+g.mv.length+' yurish'}}
  if(all.g)return{value:all.w+' / '+all.g,label:'g‘alaba / o‘yin'};return{value:'8×8',label:'rus va ingliz shashkasi'}},
 _t:{initBoard,genMoves,applyMove,rulesOf,RULES,moveStr,sqName,sqIdx,posKey,drawCheck,evaluate,bestMove,aiMove,count,dark,notation,load}
});
})();
