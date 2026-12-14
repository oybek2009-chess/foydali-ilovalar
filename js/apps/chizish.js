/* ====== Rasm chizish — qatlamlar, 12 asbob, bo‘yash, bekor qilish, masshtab, bolalar uchun konturlar, galereya ====== */
(function(){'use strict';
const {S,$,$$,esc,num,uid,fshort,toast,confirmBox,promptBox,copy}=FI;
const KEY='chizish';
const TABS=[['chiz','Chizish'],['namuna','Bo‘yash uchun'],['gal','Galereya'],['soz','Sozlamalar']];
const TOOLS=[
 ['qalam','Qalam','P','M4 20l4-1 11-11-3-3L5 16z M14 6l3 3'],
 ['marker','Marker','M','M9 15l6-10 4 2-6 10z M9 15l-3 5h4l3-3'],
 ['chotka','Cho‘tka','B','M4 20c3 0 5-2 5-4l-2-2c-2 0-3 2-3 6z M9 14L19 4l1 1L10 16'],
 ['ochir','O‘chirg‘ich','E','M4 15l8-8 6 6-6 6H8z M9 20h11'],
 ['chiziq','Chiziq','L','M5 19L19 5'],
 ['tort','To‘rtburchak','R','M4 6h16v12H4z'],
 ['doira','Doira','O','M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16z'],
 ['strelka','Strelka','A','M5 19L19 5 M10 5h9v9'],
 ['matn','Matn','T','M5 6V4h14v2 M12 4v16 M9 20h6'],
 ['boya','Bo‘yash','G','M5 11l7-7 7 7-7 7z M19 15c0 2 1 3 1 4a1 1 0 0 1-2 0c0-1 1-2 1-4'],
 ['pipetka','Pipetka','I','M14 4l6 6-2 2-6-6z M13 7l-8 8v4h4l8-8'],
 ['qol','Qo‘l (surish)','H','M8 12V6a1.5 1.5 0 0 1 3 0v5 M11 11V4.5a1.5 1.5 0 0 1 3 0V11 M14 11V6a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-7 7c-3 0-4-2-6-5l-1.5-2.5a1.5 1.5 0 0 1 2.5-1.5L8 13']];
const FREE=['qalam','marker','chotka','ochir'],SHAPES=['chiziq','tort','doira','strelka'];
const PALETTE=['#111111','#ffffff','#7f7f7f','#c62828','#ff4f00','#f0b429','#ffe066','#2b9348','#8bc34a','#0f8a8a','#1d6fb8','#64b5f6','#4f46e5','#8e44ad','#d63384','#f8bbd0','#795548','#d7b899'];
const SIZES={ekran:['Ekran o‘lchamida',0,0],kv:['Kvadrat 1080×1080',1080,1080],gor:['Albom 1600×1000',1600,1000],vert:['Kitob 1000×1400',1000,1400],kichik:['Kichik 800×600',800,600]};
const PATTERNS=[['yoq','Oddiy'],['katak','Katak'],['chiziq','Chiziqli'],['nuqta','Nuqtali']];
const OPT_DEF={tool:'qalam',color:'#111111',size:6,op:1,smooth:0.55,pressure:true,tol:32,fillAll:true,gap:true,shape:'kontur',font:'sans',bold:false,pattern:'yoq',patExp:false,bgc:'#ffffff',docSize:'ekran',recent:[],bar:true,undoMB:64,transp:false,expScale:1,layersOpen:true};
const GAL_LIMIT=2600000,GAL_MAX=480;

/* ---------- sof funksiyalar ---------- */
function hexRgb(h){h=String(h||'').replace('#','');if(h.length==3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h.slice(0,6),16);if(isNaN(n)||h.length<6)return[0,0,0];return[n>>16&255,n>>8&255,n&255]}
const rgbHex=(r,g,b)=>'#'+[r,g,b].map(v=>Math.max(0,Math.min(255,v|0)).toString(16).padStart(2,'0')).join('');
/* flood fill (skanerlash chizig‘i): mos kataklar niqobi va chegaralari */
function floodMask(d,W,H,x0,y0,tol){x0=Math.floor(x0);y0=Math.floor(y0);if(!(x0>=0&&y0>=0&&x0<W&&y0<H))return null;tol=Math.max(0,tol|0);
 const N=W*H,ok=new Uint8Array(N),p0=(y0*W+x0)*4,r0=d[p0],g0=d[p0+1],b0=d[p0+2],a0=d[p0+3];
 /* avval har bir piksel mosligini bir marta hisoblaymiz (tez) */
 for(let i=0,p=0;i<N;i++,p+=4){let t=d[p]-r0;if(t>tol||t<-tol)continue;t=d[p+1]-g0;if(t>tol||t<-tol)continue;t=d[p+2]-b0;if(t>tol||t<-tol)continue;t=d[p+3]-a0;if(t>tol||t<-tol)continue;ok[i]=1}
 const mask=new Uint8Array(N);let count=0,minX=x0,maxX=x0,minY=y0,maxY=y0;const stack=[x0,y0];
 while(stack.length){const y=stack.pop(),x=stack.pop();const row=y*W;if(mask[row+x]||!ok[row+x])continue;
  let l=x,r=x;while(l>0&&ok[row+l-1]&&!mask[row+l-1])l--;while(r<W-1&&ok[row+r+1]&&!mask[row+r+1])r++;
  mask.fill(1,row+l,row+r+1);count+=r-l+1;if(l<minX)minX=l;if(r>maxX)maxX=r;if(y<minY)minY=y;if(y>maxY)maxY=y;
  for(let ny=y-1;ny<=y+1;ny+=2){if(ny<0||ny>=H)continue;const nr=ny*W;let run=false;for(let k=l;k<=r;k++){const j=nr+k;if(ok[j]&&!mask[j]){if(!run){stack.push(k,ny);run=true}}else run=false}}}
 return{mask,count,x0:minX,y0:minY,x1:maxX,y1:maxY}}
/* niqobni 1 pikselga kengaytirish — kontur chetidagi yarim shaffof joylarni ham bo‘yaydi */
function dilate(f,W,H){const m=f.mask,o=new Uint8Array(m);const x0=Math.max(0,f.x0-1),x1=Math.min(W-1,f.x1+1),y0=Math.max(0,f.y0-1),y1=Math.min(H-1,f.y1+1);let c=0;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*W+x;if(m[i]){c++;continue}if((x>0&&m[i-1])||(x<W-1&&m[i+1])||(y>0&&m[i-W])||(y<H-1&&m[i+W])){o[i]=1;c++}}
 return{mask:o,count:c,x0,y0,x1,y1}}
/* niqob bo‘yicha rang surtish ("ustiga" aralashtirish) — faqat to‘rtburchak bo‘lak (bx,by,bw) uchun */
function applyFill(dst,bw,f,W,rgba){const[r,g,b,a]=rgba;const A=a/255;let n=0;
 for(let y=f.y0;y<=f.y1;y++)for(let x=f.x0;x<=f.x1;x++){if(!f.mask[y*W+x])continue;const p=((y-f.y0)*bw+(x-f.x0))*4;const da=dst[p+3]/255;const oa=A+da*(1-A);
  if(oa<=0){dst[p]=dst[p+1]=dst[p+2]=dst[p+3]=0}else{dst[p]=Math.round((r*A+dst[p]*da*(1-A))/oa);dst[p+1]=Math.round((g*A+dst[p+1]*da*(1-A))/oa);dst[p+2]=Math.round((b*A+dst[p+2]*da*(1-A))/oa);dst[p+3]=Math.round(oa*255)}n++}
 return n}
function cropData(d,W,x,y,w,h){const o=new Uint8ClampedArray(w*h*4);for(let r=0;r<h;r++){const s=((y+r)*W+x)*4;o.set(d.subarray?d.subarray(s,s+w*4):Array.prototype.slice.call(d,s,s+w*4),r*w*4)}return o}
/* "dangasa cho‘tka" silliqlash: k=0 — silliqlashsiz, k→1 — juda silliq */
const lazy=(p,q,k)=>k<=0?{x:q.x,y:q.y,w:q.w==null?p.w:q.w}:({x:p.x+(q.x-p.x)*(1-k),y:p.y+(q.y-p.y)*(1-k),w:q.w==null?p.w:p.w+(q.w-p.w)*(1-k)});
function smoothPts(pts,k){if(!pts.length)return[];const o=[Object.assign({},pts[0])];for(let i=1;i<pts.length;i++)o.push(lazy(o[i-1],pts[i],k));return o}
/* bekor qilish to‘plami: soni va bayt bo‘yicha cheklangan */
const mkUndo=(maxN,maxBytes)=>({u:[],r:[],bytes:0,maxN,maxBytes});
function uPush(U,e){for(const x of U.r)U.bytes-=x.size||0;U.r=[];U.u.push(e);U.bytes+=e.size||0;
 while(U.u.length>1&&(U.u.length>U.maxN||U.bytes>U.maxBytes)){const x=U.u.shift();U.bytes-=x.size||0}
 if(U.u.length==1&&U.bytes>U.maxBytes){U.bytes-=U.u[0].size||0;U.u=[];return false}return true}
function uUndo(U){const e=U.u.pop();if(e)U.r.push(e);return e||null}
function uRedo(U){const e=U.r.pop();if(e)U.u.push(e);return e||null}
function fitView(cw,ch,W,H,pad){pad=pad==null?12:pad;const s=Math.max(0.02,Math.min((cw-pad*2)/W,(ch-pad*2)/H));return{s,x:(cw-W*s)/2,y:(ch-H*s)/2}}
const toDoc=(v,sx,sy)=>({x:(sx-v.x)/v.s,y:(sy-v.y)/v.s});
function zoomAt(v,f,sx,sy){const s=Math.max(0.05,Math.min(16,v.s*f));const k=s/v.s;return{s,x:sx-(sx-v.x)*k,y:sy-(sy-v.y)*k}}
function constrain(tool,a,b){const dx=b.x-a.x,dy=b.y-a.y;if(tool=='chiziq'||tool=='strelka'){const ang=Math.round(Math.atan2(dy,dx)/(Math.PI/4))*(Math.PI/4);const L=Math.hypot(dx,dy);return{x:a.x+Math.cos(ang)*L,y:a.y+Math.sin(ang)*L}}const m=Math.max(Math.abs(dx),Math.abs(dy));return{x:a.x+Math.sign(dx||1)*m,y:a.y+Math.sign(dy||1)*m}}
const galBytes=g=>(g||[]).reduce((s,x)=>s+String(x.src||'').length+64,0);
function scaleFit(w,h,max){const k=Math.min(1,max/Math.max(w,h));return[Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k))]}
/* ---------- bolalar uchun konturlar (shu ilova uchun chizilgan) ---------- */
function tplDraw(c,W,H,id){const S0=Math.min(W,H)*0.86,ox=(W-S0)/2,oy=(H-S0)/2;const X=x=>ox+x*S0,Y=y=>oy+y*S0,R=r=>r*S0;
 c.save();c.strokeStyle='#111';c.lineWidth=Math.max(2,S0*0.009);c.lineJoin='round';c.lineCap='round';c.fillStyle='#111';
 const P=()=>c.beginPath(),K=()=>c.stroke();
 const circ=(x,y,r)=>{P();c.arc(X(x),Y(y),R(r),0,Math.PI*2);K()};
 const ell=(x,y,rx,ry,rot)=>{P();c.ellipse(X(x),Y(y),R(rx),R(ry),rot||0,0,Math.PI*2);K()};
 const poly=(pts,close)=>{P();pts.forEach(([x,y],i)=>i?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y)));if(close!==false)c.closePath();K()};
 const dot=(x,y,r)=>{P();c.arc(X(x),Y(y),R(r),0,Math.PI*2);c.fill()};
 const arc=(x,y,r,a0,a1)=>{P();c.arc(X(x),Y(y),R(r),a0,a1);K()};
 if(id=='quyosh'){circ(.5,.5,.2);for(let i=0;i<12;i++){const a=i*Math.PI/6,b=a+0.13,e=a-0.13;poly([[.5+Math.cos(e)*.25,.5+Math.sin(e)*.25],[.5+Math.cos(a)*.42,.5+Math.sin(a)*.42],[.5+Math.cos(b)*.25,.5+Math.sin(b)*.25]])}
  dot(.43,.46,.018);dot(.57,.46,.018);arc(.5,.52,.09,0.25*Math.PI,0.75*Math.PI);circ(.39,.56,.03);circ(.61,.56,.03)}
 else if(id=='uy'){poly([[.2,.48],[.8,.48],[.8,.88],[.2,.88]]);poly([[.14,.5],[.5,.18],[.86,.5]]);poly([[.64,.3],[.64,.17],[.72,.17],[.72,.37]],false);
  poly([[.42,.88],[.42,.66],[.58,.66],[.58,.88]]);dot(.555,.78,.01);poly([[.26,.56],[.38,.56],[.38,.68],[.26,.68]]);poly([[.32,.56],[.32,.68]],false);poly([[.26,.62],[.38,.62]],false);
  poly([[.62,.56],[.74,.56],[.74,.68],[.62,.68]]);poly([[.68,.56],[.68,.68]],false);poly([[.62,.62],[.74,.62]],false);circ(.5,.38,.05);poly([[.05,.95],[.95,.95]],false)}
 else if(id=='baliq'){ell(.46,.5,.3,.18);poly([[.74,.5],[.95,.32],[.9,.5],[.95,.68]]);circ(.28,.45,.04);dot(.28,.45,.015);arc(.2,.56,.05,0.1,1.4);
  poly([[.44,.33],[.52,.2],[.6,.34]],false);poly([[.46,.66],[.54,.78],[.6,.66]],false);for(const[x,y]of[[.45,.45],[.55,.45],[.5,.55],[.6,.55],[.4,.55]])arc(x,y,.05,-1.2,1.2);
  circ(.12,.25,.03);circ(.08,.15,.02);circ(.16,.12,.015)}
 else if(id=='gul'){for(let i=0;i<6;i++){const a=i*Math.PI/3;ell(.5+Math.cos(a)*.14,.34+Math.sin(a)*.14,.1,.06,a)}circ(.5,.34,.07);
  poly([[.5,.41],[.5,.95]],false);ell(.38,.7,.1,.04,-0.5);ell(.62,.78,.1,.04,0.5);poly([[.3,.95],[.7,.95]],false)}
 else if(id=='mushuk'){circ(.5,.55,.3);poly([[.27,.38],[.24,.12],[.42,.27]],false);poly([[.73,.38],[.76,.12],[.58,.27]],false);poly([[.29,.33],[.28,.2],[.37,.28]],false);poly([[.71,.33],[.72,.2],[.63,.28]],false);
  ell(.39,.5,.05,.07);ell(.61,.5,.05,.07);dot(.39,.51,.02);dot(.61,.51,.02);poly([[.47,.62],[.53,.62],[.5,.66]]);arc(.465,.67,.035,0.1,Math.PI-0.3);arc(.535,.67,.035,0.3,Math.PI-0.1);
  for(const s of[-1,1])for(const dy of[-.02,.02,.06])poly([[.5+s*.08,.64],[.5+s*.3,.62+dy]],false)}
 else if(id=='mashina'){poly([[.08,.62],[.08,.5],[.25,.48],[.35,.32],[.68,.32],[.8,.48],[.93,.52],[.93,.66],[.08,.66]]);poly([[.38,.36],[.5,.36],[.5,.48],[.3,.48]]);poly([[.54,.36],[.66,.36],[.75,.48],[.54,.48]]);
  circ(.27,.68,.09);circ(.27,.68,.04);circ(.74,.68,.09);circ(.74,.68,.04);poly([[.86,.53],[.92,.53],[.92,.58],[.86,.58]]);poly([[.55,.55],[.6,.55]],false);poly([[.02,.78],[.98,.78]],false)}
 else if(id=='kapalak'){ell(.5,.5,.035,.22);circ(.5,.25,.045);poly([[.49,.21],[.42,.08]],false);poly([[.51,.21],[.58,.08]],false);circ(.42,.08,.015);circ(.58,.08,.015);
  ell(.3,.36,.18,.13,-0.4);ell(.7,.36,.18,.13,0.4);ell(.34,.64,.13,.1,0.5);ell(.66,.64,.13,.1,-0.5);circ(.27,.35,.05);circ(.73,.35,.05);circ(.34,.65,.035);circ(.66,.65,.035)}
 else if(id=='daraxt'){poly([[.44,.95],[.46,.62],[.54,.62],[.56,.95]]);P();const cl=[[.5,.25,.15],[.33,.38,.14],[.67,.38,.14],[.4,.55,.13],[.6,.55,.13],[.5,.45,.12]];c.save();
  for(const[x,y,r]of cl){c.beginPath();c.arc(X(x),Y(y),R(r),0,Math.PI*2);c.stroke()}c.restore();for(const[x,y]of[[.4,.32],[.6,.3],[.5,.5],[.33,.48],[.66,.5]])circ(x,y,.03);poly([[.1,.95],[.9,.95]],false)}
 else if(id=='raketa'){P();c.moveTo(X(.5),Y(.05));c.quadraticCurveTo(X(.7),Y(.25),X(.62),Y(.7));c.lineTo(X(.38),Y(.7));c.quadraticCurveTo(X(.3),Y(.25),X(.5),Y(.05));c.closePath();K();
  poly([[.4,.24],[.6,.24]],false);circ(.5,.38,.07);circ(.5,.38,.045);poly([[.38,.55],[.24,.75],[.37,.7]]);poly([[.62,.55],[.76,.75],[.63,.7]]);poly([[.42,.7],[.5,.95],[.58,.7]]);poly([[.46,.7],[.5,.84],[.54,.7]],false);
  for(const[x,y]of[[.15,.15],[.85,.2],[.2,.85],[.85,.85]]){poly([[x-.03,y],[x+.03,y]],false);poly([[x,y-.03],[x,y+.03]],false)}}
 else if(id=='yulduz'){const st=(cx,cy,r1,r2)=>{const pts=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?r2:r1;pts.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}poly(pts)};
  st(.62,.38,.26,.11);st(.18,.78,.08,.035);st(.84,.82,.06,.026);P();c.arc(X(.26),Y(.3),R(.18),Math.PI*0.35,Math.PI*1.65);c.arc(X(.33),Y(.27),R(.15),Math.PI*1.5,Math.PI*0.48,true);c.closePath();K()}
 c.restore()}
const TEMPLATES=[['quyosh','Quyosh'],['uy','Uycha'],['baliq','Baliq'],['gul','Gul'],['mushuk','Mushuk'],['mashina','Mashina'],['kapalak','Kapalak'],['daraxt','Olma daraxti'],['raketa','Raketa'],['yulduz','Oy va yulduzlar']];

/* ---------- holat ---------- */
let st=null,el=null,visible=false,keyOn=false,bgFrom=null;
let DOC=null,U=null,view={s:1,x:0,y:0},disp=null,dctx=null,dpr=1,cw=0,ch=0,raf=0,ro=null,dirty=false,spaceDown=false;
let tmp=null,tctx=null,act=null;const ptrs=new Map();let pinch=null,pan=null;
const O=()=>(st||{opt:OPT_DEF}).opt;
function load(){let s=S.get(KEY,null);if(!s||typeof s!='object')s={};s.opt=Object.assign({},OPT_DEF,s.opt||{});const o=s.opt;
 if(!TOOLS.some(t=>t[0]==o.tool))o.tool='qalam';if(!/^#[0-9a-f]{6}$/i.test(o.color))o.color='#111111';if(!/^#[0-9a-f]{6}$/i.test(o.bgc))o.bgc='#ffffff';
 o.size=Math.max(1,Math.min(120,+o.size||6));o.op=Math.max(0.05,Math.min(1,+o.op||1));o.smooth=Math.max(0,Math.min(0.9,+o.smooth||0));o.tol=Math.max(0,Math.min(160,o.tol|0));
 if(!SIZES[o.docSize])o.docSize='ekran';if(!PATTERNS.some(p=>p[0]==o.pattern))o.pattern='yoq';if(![32,64,128].includes(o.undoMB))o.undoMB=64;if(!Array.isArray(o.recent))o.recent=[];
 s.gal=Array.isArray(s.gal)?s.gal.filter(g=>g&&typeof g.src=='string'):[];s.ui=Object.assign({tab:'chiz'},s.ui||{});if(!TABS.some(t=>t[0]==s.ui.tab))s.ui.tab='chiz';return s}
const save=()=>st?S.set(KEY,st):true;
const mkCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function mkLayer(name){const cv=mkCanvas(DOC.w,DOC.h);const cx=cv.getContext('2d',{willReadFrequently:true});return{id:uid(),name,cv,cx,vis:true,op:1}}
function newDoc(w,h){DOC={w,h,layers:[],act:0};DOC.layers.push(mkLayer('1-qatlam'));DOC.layers.push(mkLayer('2-qatlam'));DOC.act=1;tmp=mkCanvas(w,h);tctx=tmp.getContext('2d');
 U=mkUndo(80,O().undoMB*1048576);dirty=false;view=fitView(cw||360,ch||400,w,h)}
function docSizeFor(){const o=O();const s=SIZES[o.docSize];if(s[1])return[s[1],s[2]];const k=Math.min(2,Math.max(1,window.devicePixelRatio||1));const w=Math.round(Math.max(320,cw||360)*k),h=Math.round(Math.max(320,ch||420)*k);return[Math.min(2400,w),Math.min(2400,h)]}
const L=()=>DOC.layers[DOC.act];

/* ---------- chizish ---------- */
function reqRender(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;paint()})}
function drawPattern(c,W,H,s){const p=O().pattern;if(p=='yoq')return;c.save();
 if(p=='katak'){c.strokeStyle='rgba(60,110,180,.28)';c.lineWidth=Math.max(1/s,1);c.beginPath();for(let x=40;x<W;x+=40){c.moveTo(x,0);c.lineTo(x,H)}for(let y=40;y<H;y+=40){c.moveTo(0,y);c.lineTo(W,y)}c.stroke()}
 else if(p=='chiziq'){c.strokeStyle='rgba(60,110,180,.32)';c.lineWidth=Math.max(1/s,1);c.beginPath();for(let y=72;y<H;y+=36){c.moveTo(0,y);c.lineTo(W,y)}c.stroke();c.strokeStyle='rgba(220,60,60,.45)';c.beginPath();c.moveTo(64,0);c.lineTo(64,H);c.stroke()}
 else{c.fillStyle='rgba(60,60,80,.35)';const r=Math.max(1.6,1/s);for(let y=30;y<H;y+=30)for(let x=30;x<W;x+=30){c.fillRect(x-r/2,y-r/2,r,r)}}
 c.restore()}
function paint(){if(!dctx||!DOC)return;const c=dctx;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,cw,ch);
 c.save();c.translate(view.x,view.y);c.scale(view.s,view.s);
 c.shadowColor='rgba(0,0,0,.25)';c.shadowBlur=12/view.s;c.fillStyle=O().bgc;c.fillRect(0,0,DOC.w,DOC.h);c.shadowBlur=0;
 drawPattern(c,DOC.w,DOC.h,view.s);c.imageSmoothingEnabled=view.s<2;
 DOC.layers.forEach((Ly,i)=>{if(!Ly.vis)return;c.globalAlpha=Ly.op;c.drawImage(Ly.cv,0,0);if(i==DOC.act&&act&&act.tmp){c.globalAlpha=Ly.op*act.alpha;c.drawImage(tmp,0,0)}});c.globalAlpha=1;
 if(act&&act.shape&&act.b){shapePath(c,act.tool,act.a,act.b,act.w,true)}
 c.restore();
 const z=$('ch-zoom');if(z)z.textContent=Math.round(view.s*100)+' %'}
function stylePen(c,tool,color,w){c.lineCap=tool=='marker'?'square':'round';c.lineJoin='round';c.strokeStyle=color;c.fillStyle=color;c.lineWidth=w}
function seg(c,a,b,m){/* a→b, m — oldingi o‘rta nuqta */c.beginPath();c.moveTo(m.x,m.y);const n={x:(a.x+b.x)/2,y:(a.y+b.y)/2};c.quadraticCurveTo(a.x,a.y,n.x,n.y);c.lineWidth=Math.max(0.5,(a.w+b.w)/2);c.stroke();return n}
function shapePath(c,tool,a,b,w,preview){const o=O();c.save();c.globalAlpha=preview?o.op*(L().op):o.op;stylePen(c,'qalam',o.color,w);
 const fill=o.shape!='kontur'&&(tool=='tort'||tool=='doira');const strokeIt=o.shape!='toldir'||!(tool=='tort'||tool=='doira');
 c.beginPath();
 if(tool=='chiziq'||tool=='strelka'){c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();if(tool=='strelka'){const ang=Math.atan2(b.y-a.y,b.x-a.x),hl=Math.max(10,w*3.2);c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x-hl*Math.cos(ang-0.45),b.y-hl*Math.sin(ang-0.45));c.lineTo(b.x-hl*Math.cos(ang+0.45),b.y-hl*Math.sin(ang+0.45));c.closePath();c.fill()}}
 else if(tool=='tort'){c.rect(Math.min(a.x,b.x),Math.min(a.y,b.y),Math.abs(b.x-a.x),Math.abs(b.y-a.y));if(fill)c.fill();if(strokeIt)c.stroke()}
 else{c.ellipse((a.x+b.x)/2,(a.y+b.y)/2,Math.abs(b.x-a.x)/2,Math.abs(b.y-a.y)/2,0,0,Math.PI*2);if(fill){if(o.shape=='ikkalasi'){c.save();c.globalAlpha*=0.35;c.fill();c.restore()}else c.fill()}if(strokeIt)c.stroke()}
 c.restore()}
/* undo uchun: butun qatlam suratidan o‘zgargan qismni kesib olish */
function snapLayer(Ly){try{return Ly.cx.getImageData(0,0,DOC.w,DOC.h)}catch(e){return null}}
function commitPx(Ly,snap,bx){if(!snap||!bx)return;let x=Math.max(0,Math.floor(bx.x0)),y=Math.max(0,Math.floor(bx.y0)),x1=Math.min(DOC.w,Math.ceil(bx.x1)),y1=Math.min(DOC.h,Math.ceil(bx.y1));const w=x1-x,h=y1-y;if(w<=0||h<=0)return;
 const before=Ly.cx.createImageData(w,h);before.data.set(cropData(snap.data,DOC.w,x,y,w,h));let after;try{after=Ly.cx.getImageData(x,y,w,h)}catch(e){return}
 pushU({t:'px',L:Ly,x,y,before,after,size:w*h*8})}
let thT=0;
function pushU(e){if(!uPush(U,e))toast('Bu amal juda katta — uni bekor qilib bo‘lmaydi');dirty=true;updUndo();clearTimeout(thT);thT=setTimeout(()=>{if(el&&DOC)$$('#ch-ly canvas[data-th]',el).forEach(c=>{const Ly=DOC.layers[+c.dataset.th];if(Ly)thumbOf(Ly,c)})},250)}
function applyEntry(e,undo){if(e.t=='px')e.L.cx.putImageData(undo?e.before:e.after,e.x,e.y);
 else if(e.t=='add'||e.t=='del'){const ins=(e.t=='add')!=undo;if(ins){DOC.layers.splice(Math.min(e.idx,DOC.layers.length),0,e.L);DOC.act=DOC.layers.indexOf(e.L)}else{const i=DOC.layers.indexOf(e.L);if(i>=0)DOC.layers.splice(i,1);DOC.act=Math.max(0,Math.min(DOC.act,DOC.layers.length-1))}}
 else if(e.t=='bg'){O().bgc=undo?e.from:e.to;save()}
 else if(e.t=='multi'){const l=undo?e.list.slice().reverse():e.list;for(const x of l)applyEntry(x,undo)}}
function undo(){if(act)return;const e=uUndo(U);if(!e){toast('Bekor qiladigan amal yo‘q');return}applyEntry(e,true);dirty=true;afterHist()}
function redo(){if(act)return;const e=uRedo(U);if(!e){toast('Qaytaradigan amal yo‘q');return}applyEntry(e,false);dirty=true;afterHist()}
function afterHist(){reqRender();drawLayers();updUndo()}
function updUndo(){const a=el&&el.querySelector('[data-a="undo"]'),b=el&&el.querySelector('[data-a="redo"]');if(a)a.disabled=!U||!U.u.length;if(b)b.disabled=!U||!U.r.length;const m=$('ch-mem');if(m&&U)m.textContent=U.u.length+' qadam · '+num(U.bytes/1048576,1)+' MB'}
function rel(e){const r=disp.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
function docPt(e){const p=rel(e);const d=toDoc(view,p.x,p.y);return d}
function widthFor(e,base){const o=O();let w=base;if(o.pressure&&e.pointerType=='pen'&&e.pressure>0)w=base*(0.2+0.95*e.pressure);return w}
function startTool(e){const o=O();const tool=spaceDown?'qol':o.tool;const p=docPt(e);
 if(tool=='qol'){pan={sx:e.clientX,sy:e.clientY,vx:view.x,vy:view.y};return}
 if(!L().vis){toast('Faol qatlam yashirilgan — avval uni ko‘rinadigan qiling');return}
 if(tool=='pipetka'){pick(p);return}
 if(tool=='boya'){fill(p);return}
 if(tool=='matn'){textAt(p);return}
 const Ly=L();const snap=snapLayer(Ly);
 if(SHAPES.includes(tool)){act={tool,shape:true,a:p,b:null,w:o.size,snap,L:Ly,id:e.pointerId};return}
 const base=tool=='marker'?o.size*2.2:o.size;const w=widthFor(e,base);const pt={x:p.x,y:p.y,w};
 act={tool,free:true,L:Ly,snap,id:e.pointerId,last:pt,mid:{x:p.x,y:p.y},raw:pt,base,bx:{x0:p.x-w,y0:p.y-w,x1:p.x+w,y1:p.y+w},tmp:tool!='ochir',alpha:tool=='marker'?o.op*0.55:o.op,t:performance.now(),vw:1};
 if(act.tmp){tctx.setTransform(1,0,0,1,0,0);tctx.clearRect(0,0,DOC.w,DOC.h);stylePen(tctx,tool,o.color,w);tctx.beginPath();tctx.arc(p.x,p.y,w/2,0,Math.PI*2);tctx.fill()}
 else{const c=Ly.cx;c.save();c.globalCompositeOperation='destination-out';c.globalAlpha=o.op;c.fillStyle='#000';c.beginPath();c.arc(p.x,p.y,w/2,0,Math.PI*2);c.fill();c.restore()}
 reqRender()}
function moveFree(e){const o=O();const p=docPt(e);let w=widthFor(e,act.base);
 if(act.tool=='chotka'&&!(o.pressure&&e.pointerType=='pen')){const now=performance.now();const dt=Math.max(1,now-act.t);act.t=now;const sp=Math.hypot(p.x-act.raw.x,p.y-act.raw.y)*view.s/dt;const tw=Math.max(0.35,Math.min(1.15,1.2-sp*0.22));act.vw+=(tw-act.vw)*0.25;w=act.base*act.vw}
 act.raw={x:p.x,y:p.y,w};const k=act.tool=='chotka'?Math.max(o.smooth,0.35):act.tool=='qalam'?o.smooth*0.5:o.smooth*0.7;
 const q=lazy(act.last,act.raw,k);segTo(q)}
function segTo(q){const o=O();const c=act.tmp?tctx:act.L.cx;c.save();if(!act.tmp){c.globalCompositeOperation='destination-out';c.globalAlpha=o.op;stylePen(c,'qalam','#000',q.w)}else stylePen(c,act.tool,o.color,q.w);
 act.mid=seg(c,act.last,q,act.mid);c.restore();act.last=q;const b=act.bx,r=q.w+2;b.x0=Math.min(b.x0,q.x-r);b.y0=Math.min(b.y0,q.y-r);b.x1=Math.max(b.x1,q.x+r);b.y1=Math.max(b.y1,q.y+r);reqRender()}
function endTool(cancel){if(!act)return;const a=act;act=null;
 if(cancel){if(a.free&&!a.tmp&&a.snap)a.L.cx.putImageData(a.snap,0,0);if(a.tmp)tctx.clearRect(0,0,DOC.w,DOC.h);reqRender();return}
 if(a.free){if(a.raw&&Math.hypot(a.raw.x-a.last.x,a.raw.y-a.last.y)>0.5){act=a;for(let i=0;i<4;i++)segTo(lazy(a.last,a.raw,0.3));segTo(a.raw);act=null}
  if(a.tmp){const c=a.L.cx;c.save();c.globalAlpha=a.alpha;c.drawImage(tmp,0,0);c.restore();tctx.clearRect(0,0,DOC.w,DOC.h)}commitPx(a.L,a.snap,a.bx)}
 else if(a.shape&&a.b){const w=a.w;shapePath(a.L.cx,a.tool,a.a,a.b,w,false);const pad=w*4+4;commitPx(a.L,a.snap,{x0:Math.min(a.a.x,a.b.x)-pad,y0:Math.min(a.a.y,a.b.y)-pad,x1:Math.max(a.a.x,a.b.x)+pad,y1:Math.max(a.a.y,a.b.y)+pad})}
 reqRender()}
function composite(withBg,withPat){const c=mkCanvas(DOC.w,DOC.h);const x=c.getContext('2d');if(withBg){x.fillStyle=O().bgc;x.fillRect(0,0,DOC.w,DOC.h)}if(withPat)drawPattern(x,DOC.w,DOC.h,1);
 for(const Ly of DOC.layers)if(Ly.vis){x.globalAlpha=Ly.op;x.drawImage(Ly.cv,0,0)}x.globalAlpha=1;return c}
function pick(p){const x=Math.floor(p.x),y=Math.floor(p.y);if(x<0||y<0||x>=DOC.w||y>=DOC.h)return;let d;try{d=composite(true,false).getContext('2d').getImageData(x,y,1,1).data}catch(e){return}
 const hex=rgbHex(d[0],d[1],d[2]);setColor(hex);toast('Rang olindi: '+hex);if(O().tool=='pipetka'&&prevTool&&prevTool!='pipetka'){selectTool(prevTool);prevTool=null}}
function fill(p){const o=O();const x=Math.floor(p.x),y=Math.floor(p.y);if(x<0||y<0||x>=DOC.w||y>=DOC.h)return;const Ly=L();let src;
 try{src=(o.fillAll?composite(true,false).getContext('2d'):Ly.cx).getImageData(0,0,DOC.w,DOC.h)}catch(e){toast('Bo‘yab bo‘lmadi');return}
 let f=floodMask(src.data,DOC.w,DOC.h,x,y,o.tol);if(!f||!f.count)return;if(o.gap)f=dilate(f,DOC.w,DOC.h);
 const bw=f.x1-f.x0+1,bh=f.y1-f.y0+1;let reg;try{reg=Ly.cx.getImageData(f.x0,f.y0,bw,bh)}catch(e){return}
 const before=Ly.cx.createImageData(bw,bh);before.data.set(reg.data);const[r,g,b]=hexRgb(o.color);applyFill(reg.data,bw,f,DOC.w,[r,g,b,Math.round(o.op*255)]);Ly.cx.putImageData(reg,f.x0,f.y0);
 pushU({t:'px',L:Ly,x:f.x0,y:f.y0,before,after:reg,size:bw*bh*8});reqRender();
 if(f.count>DOC.w*DOC.h*0.9&&o.fillAll)toast('Butun rasm bo‘yaldi. Kontur yopiqligini tekshiring yoki “Bekor qilish”ni bosing')}
async function textAt(p){const o=O();const v=await promptBox('Matn yozish','','Masalan: Salom!');if(typeof v!='string'||!v.trim())return;const Ly=L();const snap=snapLayer(Ly);const c=Ly.cx;const fs=Math.max(12,o.size*4);
 const fam=o.font=='serif'?'Georgia,serif':o.font=='mono'?'ui-monospace,monospace':o.font=='qol'?'"Comic Sans MS","Segoe Print",cursive':'Geist,system-ui,sans-serif';
 c.save();c.globalAlpha=o.op;c.fillStyle=o.color;c.font=(o.bold?'700 ':'400 ')+fs+'px '+fam;c.textBaseline='top';const lines=v.split(/\\n|\n/);let mw=0;
 lines.forEach((ln,i)=>{c.fillText(ln,p.x,p.y+i*fs*1.2);const m=c.measureText(ln);mw=Math.max(mw,m&&m.width||ln.length*fs*0.6)});c.restore();
 commitPx(Ly,snap,{x0:p.x-4,y0:p.y-4,x1:p.x+mw+8,y1:p.y+lines.length*fs*1.25+8});reqRender()}
let prevTool=null;
function selectTool(v){const o=O();if(v=='pipetka'&&o.tool!='pipetka')prevTool=o.tool;o.tool=v;save();$$('#chizish .ch-t',el).forEach(x=>{const on=x.dataset.v==v;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});const s=$('ch-stage');if(s)s.classList.toggle('pan',v=='qol');drawCtx();drawColors()}
function setColor(c){const o=O();o.color=c;if(!PALETTE.includes(c)){o.recent=[c].concat(o.recent.filter(x=>x!=c)).slice(0,8)}save();drawColors()}

/* ---------- ko‘rsatkich ---------- */
function onPD(e){if(!disp||e.target!==disp)return;e.preventDefault();ptrs.set(e.pointerId,rel(e));try{disp.setPointerCapture(e.pointerId)}catch(_){}
 if(ptrs.size==2){endTool(true);pan=null;const[a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)||1,m:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},v:Object.assign({},view)};return}
 if(ptrs.size>2)return;
 if(e.button==1||e.button==2){pan={sx:e.clientX,sy:e.clientY,vx:view.x,vy:view.y};return}
 startTool(e)}
function onPM(e){if(!ptrs.has(e.pointerId)){return}ptrs.set(e.pointerId,rel(e));
 if(pinch&&ptrs.size>=2){const[a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y)||1;const m={x:(a.x+b.x)/2,y:(a.y+b.y)/2};const v0=pinch.v;let v=zoomAt(v0,d/pinch.d,pinch.m.x,pinch.m.y);v.x+=m.x-pinch.m.x;v.y+=m.y-pinch.m.y;view=v;reqRender();return}
 if(pan){view.x=pan.vx+(e.clientX-pan.sx);view.y=pan.vy+(e.clientY-pan.sy);reqRender();return}
 if(!act||act.id!==e.pointerId)return;
 if(act.free){const evs=e.getCoalescedEvents?e.getCoalescedEvents():null;if(evs&&evs.length>1)for(const x of evs)moveFree(x);else moveFree(e)}
 else if(act.shape){let p=docPt(e);if(e.shiftKey)p=constrain(act.tool,act.a,p);act.b=p;reqRender()}}
function onPU(e){if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);if(pinch){if(ptrs.size<2)pinch=null;return}if(pan){pan=null;return}if(act&&act.id===e.pointerId)endTool(e.type=='pointercancel')}
function onWheel(e){if(!disp)return;e.preventDefault();const p=rel(e);if(e.ctrlKey||e.metaKey||!e.shiftKey){const f=Math.exp(-(e.deltaY||0)*(e.ctrlKey?0.01:0.0015));view=zoomAt(view,f,p.x,p.y)}else{view.x-=e.deltaY||0;view.y-=e.deltaX||0}reqRender()}
function zoomBtn(f){view=zoomAt(view,f,cw/2,ch/2);reqRender()}
function fitNow(){view=fitView(cw,ch,DOC.w,DOC.h);reqRender()}

/* ---------- ko‘rinish ---------- */
const CSS=`<style>
#chizish .ch-tabs{margin-bottom:14px}
#chizish .ch-tb{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px}
#chizish .ch-tools{display:flex;flex-wrap:wrap;gap:4px}
#chizish .ch-t{background:var(--soft);color:var(--ink);min-height:44px;min-width:44px;padding:4px 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font-size:11px;font-weight:500;border:2px solid transparent;line-height:1.1}
#chizish .ch-t:hover{background:var(--soft2)}
#chizish .ch-t.on{border-color:var(--acc);background:var(--accs)}
#chizish .ch-t svg,#chizish .ch-ib svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
#chizish .ch-ib{background:transparent;color:var(--ink);border:1px solid var(--line);min-height:40px;min-width:40px;padding:4px 8px;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-weight:500;font-size:14px}
#chizish .ch-ib:hover{background:var(--soft)}
#chizish .ch-ib.on{background:var(--ink);color:var(--bg)}
#chizish .ch-cols{display:flex;flex-wrap:wrap;gap:4px;align-items:center}
#chizish .ch-sw{width:30px;height:30px;min-height:30px;padding:0;border-radius:50%;background:var(--c);border:2px solid var(--line);box-shadow:inset 0 0 0 2px var(--card)}
#chizish .ch-sw:hover{background:var(--c)}
#chizish .ch-sw.on{border-color:var(--acc);box-shadow:inset 0 0 0 3px var(--card),0 0 0 2px var(--acc)}
#chizish .ch-cp{width:38px;height:34px;padding:0;border:1px solid var(--line);border-radius:8px;background:none;cursor:pointer}
#chizish .ch-rng{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--mut)}
#chizish .ch-rng input{width:110px}
#chizish .ch-rng output{min-width:40px;color:var(--ink);font-variant-numeric:tabular-nums}
#chizish .ch-prev{width:40px;height:40px;border-radius:8px;background:var(--soft);display:grid;place-items:center;flex:none}
#chizish .ch-prev i{display:block;border-radius:50%;background:var(--c);max-width:36px;max-height:36px}
#chizish .ch-stage{position:relative;height:min(68vh,720px);min-height:300px;border-radius:12px;overflow:hidden;background:repeating-conic-gradient(var(--soft) 0 25%,var(--soft2) 0 50%) 0 0/22px 22px;border:1px solid var(--line)}
#chizish .ch-stage canvas{position:absolute;left:0;top:0;width:100%;height:100%;touch-action:none;cursor:crosshair;display:block}
#chizish .ch-stage.pan canvas{cursor:grab}
#chizish .ch-zm{position:absolute;right:8px;bottom:8px;display:flex;gap:4px;align-items:center;background:color-mix(in srgb,var(--card) 88%,transparent);border-radius:10px;padding:3px;box-shadow:0 1px 4px #0003}
#chizish .ch-zm button{background:transparent;color:var(--ink);min-height:34px;min-width:34px;padding:0 6px;font-size:16px}
#chizish .ch-zm button:hover{background:var(--soft)}
#chizish .ch-zm span{font:500 12px 'Geist Mono',monospace;min-width:48px;text-align:center}
#chizish .ch-main{display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:12px;align-items:start}
#chizish .ch-ly{display:flex;flex-direction:column;gap:6px}
#chizish .ch-li{display:flex;align-items:center;gap:6px;padding:6px;border-radius:10px;background:var(--soft);border:2px solid transparent;flex-wrap:wrap}
#chizish .ch-li.on{border-color:var(--acc)}
#chizish .ch-li .nm{flex:1 1 80px;background:none;color:var(--ink);justify-content:flex-start;text-align:left;padding:2px 4px;min-height:34px;font-weight:500;overflow:hidden;text-overflow:ellipsis}
#chizish .ch-li canvas{width:44px;height:32px;border-radius:5px;background:repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 0 0/10px 10px;border:1px solid var(--line);flex:none}
#chizish .ch-li button.x{width:32px;min-height:32px;font-size:16px}
#chizish .ch-li input[type=range]{width:100%;flex:1 1 100%}
#chizish .ch-li .eye.off{opacity:.4}
#chizish .ch-gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}
#chizish .ch-gi{background:var(--soft);border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:6px}
#chizish .ch-gi img{width:100%;aspect-ratio:4/3;object-fit:contain;background:repeating-conic-gradient(#e6e6e6 0 25%,#fff 0 50%) 0 0/14px 14px;border-radius:8px;cursor:pointer}
#chizish .ch-gi .row button{flex:1 1 auto}
#chizish .ch-tpl{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}
#chizish .ch-tpl button{background:var(--soft);color:var(--ink);display:flex;flex-direction:column;gap:6px;padding:8px;border:2px solid transparent;font-weight:600;white-space:normal}
#chizish .ch-tpl button:hover{border-color:var(--acc);background:var(--soft)}
#chizish .ch-tpl canvas{width:100%;aspect-ratio:1;background:#fff;border-radius:8px;display:block}
#chizish .ch-set .lbl{font-size:13px;color:var(--mut);margin:14px 0 5px;display:block}
#chizish .ch-set .lbl:first-child{margin-top:0}
#chizish .ch-set .seg{display:flex}#chizish .ch-set .seg button{flex:1 1 auto;padding:6px 10px}
#chizish .ch-meter{height:8px;border-radius:5px;background:var(--soft2);overflow:hidden;margin:6px 0}
#chizish .ch-meter i{display:block;height:100%;background:var(--ok)}
#chizish .ch-meter i.w{background:var(--warn)}#chizish .ch-meter i.b{background:var(--bad)}
#chizish .ch-fold[hidden]{display:none}
@media(max-width:900px){#chizish .ch-main{grid-template-columns:minmax(0,1fr)}}
@media(max-width:520px){#chizish .ch-t{min-width:40px;padding:3px 5px;font-size:10px}#chizish .ch-t span{display:none}#chizish .ch-rng input{width:84px}#chizish .ch-stage{height:min(62vh,560px)}#chizish .ch-sw{width:28px;height:28px;min-height:28px}}
</style>`;
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const IC={undo:'M9 14L4 9l5-5 M4 9h10a6 6 0 0 1 0 12h-3',redo:'M15 14l5-5-5-5 M20 9H10a6 6 0 0 0 0 12h3',save:'M5 4h11l3 3v13H5z M8 4v5h7V4 M8 20v-6h8v6',dl:'M12 4v11 M7 10l5 5 5-5 M5 20h14',copy:'M9 9h11v11H9z M5 15H4V4h11v1',share:'M18 8a3 3 0 1 0 0-.01 M6 15a3 3 0 1 0 0-.01 M18 22a3 3 0 1 0 0-.01 M8.6 13.5l6.8-4 M8.6 16.5l6.8 4',nw:'M12 5v14 M5 12h14',trash:'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',fold:'M6 9l6 6 6-6',lay:'M12 3l9 5-9 5-9-5z M3 13l9 5 9-5'};
function render(){if(!el)return;el.innerHTML=CSS+`<div class="head"><div><h2>Rasm chizish</h2><p class="sub">Qalam, cho‘tka, shakllar, bo‘yash va qatlamlar. Bolalar uchun bo‘yash konturlari, galereya va PNG eksport.</p></div></div>
 <div class="seg ch-tabs" role="tablist" id="ch-tabs" aria-label="Rasm chizish bo‘limlari">${TABS.map(([k,l])=>`<button type="button" role="tab" data-a="tab" data-t="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}">${l}</button>`).join('')}</div><div id="ch-body" role="tabpanel"></div>`;draw()}
function draw(){const B=$('ch-body');if(!B)return;if(st.ui.tab!='chiz')detach();({chiz:drawBoard,namuna:drawTpl,gal:drawGal,soz:drawOpts})[st.ui.tab](B)}
function setTab(t){if(!TABS.some(x=>x[0]==t))return;endTool(true);st.ui.tab=t;save();render()}
function drawBoard(B){const o=O();
 B.innerHTML=`<div class="ch-tb"><button type="button" class="ch-ib" data-a="bar" aria-expanded="${o.bar}" title="Asboblar panelini yig‘ish yoki ochish">${svg(IC.fold)}${o.bar?'Panelni yig‘ish':'Asboblar'}</button>
  <button type="button" class="ch-ib" data-a="undo" title="Bekor qilish (Ctrl+Z)" aria-label="Bekor qilish">${svg(IC.undo)}</button><button type="button" class="ch-ib" data-a="redo" title="Qaytarish (Ctrl+Y)" aria-label="Qaytarish">${svg(IC.redo)}</button>
  <button type="button" class="ch-ib" data-a="gsave" title="Galereyaga saqlash (Ctrl+S)">${svg(IC.save)}Saqlash</button><button type="button" class="ch-ib" data-a="png" title="PNG yuklab olish">${svg(IC.dl)}PNG</button><button type="button" class="ch-ib" data-a="cimg" title="Rasmdan nusxa olish">${svg(IC.copy)}</button><button type="button" class="ch-ib" data-a="share" title="Ulashish" aria-label="Ulashish">${svg(IC.share)}</button>
  <button type="button" class="ch-ib" data-a="newdoc" title="Yangi rasm">${svg(IC.nw)}Yangi</button></div>
 <div class="ch-fold" id="ch-fold" ${o.bar?'':'hidden'}><div class="ch-tools" role="toolbar" aria-label="Asboblar">${TOOLS.map(t=>`<button type="button" class="ch-t${o.tool==t[0]?' on':''}" data-a="tool" data-v="${t[0]}" aria-pressed="${o.tool==t[0]}" title="${esc(t[1])} (${t[2]})" aria-label="${esc(t[1])}">${svg(t[3])}<span>${esc(t[1].split(' ')[0])}</span></button>`).join('')}</div>
  <div class="ch-tb" style="margin-top:8px"><div class="ch-cols" id="ch-cols"></div></div>
  <div class="ch-tb"><span class="ch-prev" aria-hidden="true"><i id="ch-pv"></i></span><label class="ch-rng">O‘lcham<input type="range" min="1" max="120" value="${o.size}" data-k="size" aria-label="Qalam o‘lchami"><output id="ch-so">${o.size}</output></label>
  <label class="ch-rng">Shaffoflik<input type="range" min="5" max="100" value="${Math.round(o.op*100)}" data-k="op" aria-label="Shaffoflik"><output id="ch-oo">${Math.round(o.op*100)} %</output></label>
  <span id="ch-ctx"></span></div></div>
 <div class="ch-main"><div><div class="ch-stage${o.tool=='qol'?' pan':''}" id="ch-stage"><canvas id="ch-cv" aria-label="Rasm chizish maydoni" role="img"></canvas>
  <div class="ch-zm"><button type="button" data-a="zout" aria-label="Kichraytirish">−</button><span id="ch-zoom">100 %</span><button type="button" data-a="zin" aria-label="Kattalashtirish">+</button><button type="button" data-a="fit" title="Ekranga moslash (0)" aria-label="Ekranga moslash">⤢</button></div></div>
  <p class="muted tiny" style="margin:6px 0 0">Ikki barmoq — surish va masshtab, g‘ildirak — masshtab. <span id="ch-mem"></span></p></div>
  <div class="box ch-side"><div class="row between"><b>Qatlamlar</b><button type="button" class="ghost sm" data-a="laddi" title="Yangi qatlam (eng ko‘pi 5)">+ Qatlam</button></div><div class="ch-ly" id="ch-ly" style="margin-top:8px"></div>
   <div class="row tight" style="margin-top:8px"><button type="button" class="ghost sm" data-a="lmerge">Pastga birlashtirish</button><button type="button" class="ghost sm" data-a="lclear">Tozalash</button></div>
   <div class="row tight" style="margin-top:10px"><span class="small muted">Fon</span><input type="color" class="ch-cp" data-k="bgc" value="${o.bgc}" aria-label="Fon rangi"><div class="seg" role="radiogroup" aria-label="Qog‘oz">${PATTERNS.map(p=>`<button type="button" role="radio" aria-checked="${o.pattern==p[0]}" data-a="opt" data-k="pattern" data-v="${p[0]}" class="${o.pattern==p[0]?'on':''}" style="min-height:32px;padding:3px 8px;font-size:13px">${p[1]}</button>`).join('')}</div></div></div></div>
 <p class="muted tiny">Tugmalar: <kbd>P</kbd> qalam, <kbd>M</kbd> marker, <kbd>B</kbd> cho‘tka, <kbd>E</kbd> o‘chirg‘ich, <kbd>L</kbd> chiziq, <kbd>R</kbd> to‘rtburchak, <kbd>O</kbd> doira, <kbd>A</kbd> strelka, <kbd>T</kbd> matn, <kbd>G</kbd> bo‘yash, <kbd>I</kbd> pipetka, <kbd>H</kbd> yoki <kbd>Probel</kbd> — surish, <kbd>[</kbd> <kbd>]</kbd> o‘lcham, <kbd>Ctrl</kbd>+<kbd>Z</kbd>/<kbd>Y</kbd>, <kbd>+</kbd> <kbd>−</kbd> <kbd>0</kbd> masshtab, <kbd>Shift</kbd> — teng shakl.</p>`;
 attach();drawColors();drawLayers();drawCtx();updUndo()}
function drawColors(){const C=$('ch-cols');const o=O();if(C)C.innerHTML=PALETTE.concat(o.recent.filter(c=>!PALETTE.includes(c))).map(c=>`<button type="button" class="ch-sw${o.color==c?' on':''}" style="--c:${c}" data-a="col" data-v="${c}" aria-label="Rang ${c}" aria-pressed="${o.color==c}" title="${c}"></button>`).join('')+`<input type="color" class="ch-cp" data-k="color" value="${o.color}" aria-label="Boshqa rang tanlash" title="Boshqa rang">`;
 const pv=$('ch-pv');if(pv){const d=Math.max(2,Math.min(36,o.size*(o.tool=='marker'?2.2:1)*view.s));pv.style.width=d+'px';pv.style.height=d+'px';pv.style.setProperty('--c',o.color);pv.style.opacity=o.op}}
function drawCtx(){const E=$('ch-ctx');if(!E)return;const o=O();const t=o.tool;let h='';
 if(SHAPES.includes(t)&&(t=='tort'||t=='doira'))h=`<div class="seg" role="radiogroup" aria-label="Shakl turi">${[['kontur','Kontur'],['toldir','To‘ldirilgan'],['ikkalasi','Ikkalasi']].map(([k,l])=>`<button type="button" role="radio" aria-checked="${o.shape==k}" data-a="opt" data-k="shape" data-v="${k}" class="${o.shape==k?'on':''}" style="min-height:34px;padding:4px 10px">${l}</button>`).join('')}</div>`;
 else if(t=='boya')h=`<label class="ch-rng">Sezgirlik<input type="range" min="0" max="160" value="${o.tol}" data-k="tol" aria-label="Bo‘yash sezgirligi"><output id="ch-to">${o.tol}</output></label><label class="ck small"><input type="checkbox" data-k="fillAll" ${o.fillAll?'checked':''}>Barcha qatlamlar bo‘yicha</label>`;
 else if(t=='matn')h=`<div class="seg" role="radiogroup" aria-label="Shrift">${[['sans','Oddiy'],['serif','Kitob'],['mono','Mashinka'],['qol','Qo‘lyozma']].map(([k,l])=>`<button type="button" role="radio" aria-checked="${o.font==k}" data-a="opt" data-k="font" data-v="${k}" class="${o.font==k?'on':''}" style="min-height:34px;padding:4px 10px">${l}</button>`).join('')}</div><label class="ck small"><input type="checkbox" data-k="bold" ${o.bold?'checked':''}>Qalin</label>`;
 else if(FREE.includes(t)&&t!='ochir')h=`<label class="ch-rng">Silliqlik<input type="range" min="0" max="90" value="${Math.round(o.smooth*100)}" data-k="smooth" aria-label="Chiziq silliqligi"><output id="ch-sm">${Math.round(o.smooth*100)} %</output></label>`;
 E.innerHTML=h}
function thumbOf(Ly,c){try{const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.drawImage(Ly.cv,0,0,c.width,c.height)}catch(e){}}
function drawLayers(){const E=$('ch-ly');if(!E||!DOC)return;const n=DOC.layers.length;
 E.innerHTML=DOC.layers.map((Ly,i)=>({Ly,i})).reverse().map(({Ly,i})=>`<div class="ch-li${i==DOC.act?' on':''}"><canvas width="88" height="64" data-th="${i}" aria-hidden="true"></canvas><button type="button" class="nm" data-a="lsel" data-i="${i}" aria-pressed="${i==DOC.act}" title="Faol qatlam qilish">${esc(Ly.name)}</button>
  <button type="button" class="x eye${Ly.vis?'':' off'}" data-a="lvis" data-i="${i}" aria-pressed="${Ly.vis}" aria-label="${Ly.vis?'Yashirish':'Ko‘rsatish'}" title="${Ly.vis?'Yashirish':'Ko‘rsatish'}">${svg(IC.eye)}</button>
  <button type="button" class="x" data-a="lup" data-i="${i}" ${i==n-1?'disabled':''} aria-label="Yuqoriga">↑</button><button type="button" class="x" data-a="ldn" data-i="${i}" ${i==0?'disabled':''} aria-label="Pastga">↓</button><button type="button" class="x" data-a="ldel" data-i="${i}" ${n<2?'disabled':''} aria-label="Qatlamni o‘chirish">×</button>
  <input type="range" min="0" max="100" value="${Math.round(Ly.op*100)}" data-k="lop" data-i="${i}" aria-label="${esc(Ly.name)} shaffofligi"></div>`).join('');
 $$('#ch-ly canvas[data-th]',el).forEach(c=>{const Ly=DOC.layers[+c.dataset.th];if(Ly)thumbOf(Ly,c)});const ad=el.querySelector('[data-a="laddi"]');if(ad)ad.disabled=n>=5}
/* sahna */
function attach(){const cv=$('ch-cv'),stg=$('ch-stage');if(!cv||!stg)return;disp=cv;dctx=cv.getContext('2d');
 if(!cv._chB){cv._chB=1;cv.addEventListener('pointerdown',onPD);cv.addEventListener('pointermove',onPM);cv.addEventListener('pointerup',onPU);cv.addEventListener('pointercancel',onPU);cv.addEventListener('lostpointercapture',onPU);
 cv.addEventListener('wheel',onWheel,{passive:false});cv.addEventListener('contextmenu',e=>e.preventDefault())}
 if(window.ResizeObserver){ro=new ResizeObserver(()=>resize());ro.observe(stg)}resize(true)}
function detach(){if(ro){try{ro.disconnect()}catch(e){}ro=null}disp=null;dctx=null;ptrs.clear();pinch=null;pan=null;if(raf){cancelAnimationFrame(raf);raf=0}}
function resize(first){const stg=$('ch-stage');if(!stg||!disp)return;const w=stg.clientWidth||360,h=stg.clientHeight||420;dpr=Math.min(3,window.devicePixelRatio||1);
 const oc={x:cw/2,y:ch/2};const had=cw>0;cw=w;ch=h;disp.width=Math.round(w*dpr);disp.height=Math.round(h*dpr);
 if(!DOC){const[W,H]=docSizeFor();newDoc(W,H)}else if(first&&!had)view=fitView(cw,ch,DOC.w,DOC.h);else if(had){view.x+=cw/2-oc.x;view.y+=ch/2-oc.y}
 paint()}
function onWinResize(){if(visible&&disp&&!window.ResizeObserver)resize()}
/* eksport */
function exportCanvas(scale){const o=O();const c=composite(!o.transp,o.patExp);const s=scale||o.expScale||1;if(s==1)return c;const[w,h]=scaleFit(DOC.w,DOC.h,Math.max(DOC.w,DOC.h)*s);const d=mkCanvas(w,h);d.getContext('2d').drawImage(c,0,0,w,h);return d}
const toBlob=c=>new Promise(res=>{try{if(c.toBlob)c.toBlob(b=>res(b),'image/png');else res(null)}catch(e){res(null)}});
const fname=()=>'rasm-'+new Date().toISOString().slice(0,16).replace(/[:T]/g,'-')+'.png';
async function downloadPng(src){try{const a=document.createElement('a');let url=src;let blob=null;if(!url){blob=await toBlob(exportCanvas());url=blob?URL.createObjectURL(blob):exportCanvas().toDataURL('image/png')}
  a.href=url;a.download=fname();document.body.appendChild(a);a.click();setTimeout(()=>{if(blob)URL.revokeObjectURL(url);a.remove()},1500);toast('PNG yuklanmoqda. Ochilmasa — “Nusxa” yoki “Ulashish”dan foydalaning')}catch(e){toast('Yuklab bo‘lmadi — “Nusxa” yoki “Ulashish”dan foydalaning')}}
async function copyImg(src){try{let blob;if(src){blob=await (await fetch(src)).blob()}else blob=await toBlob(exportCanvas());
  if(blob&&navigator.clipboard&&navigator.clipboard.write&&window.ClipboardItem){await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);toast('Rasm nusxalandi — istalgan joyga joylashtiring');return}}catch(e){}
 toast('Bu brauzer rasmni nusxalashga ruxsat bermadi. PNG yuklab oling yoki ulashing')}
async function shareImg(src,name){try{let blob;if(src)blob=await (await fetch(src)).blob();else blob=await toBlob(exportCanvas());
  if(blob&&window.File&&navigator.canShare){const f=new File([blob],fname(),{type:'image/png'});if(navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name||'Rasm'});return}}}catch(e){if(e&&e.name=='AbortError')return}
 toast('Ulashish bu qurilmada ishlamaydi — PNG yuklab oling')}
function thumbData(){let c=exportCanvas(1);let[w,h]=scaleFit(DOC.w,DOC.h,GAL_MAX);let src='';for(let k=0;k<3;k++){const d=mkCanvas(w,h);d.getContext('2d').drawImage(c,0,0,w,h);try{src=d.toDataURL('image/png')}catch(e){return''}if(src.length<450000)break;[w,h]=scaleFit(w,h,Math.round(Math.max(w,h)*0.75))}return{src,w,h}}
async function saveGal(){if(!DOC)return;const t=thumbData();if(!t||!t.src){toast('Rasmni saqlab bo‘lmadi');return}const used=galBytes(st.gal);
 if(used+t.src.length>GAL_LIMIT){toast('Galereya to‘lgan ('+num(used/1048576,1)+' MB). Eski rasmlarni o‘chiring yoki PNG yuklab oling');return}
 const name=await promptBox('Rasm nomi','Rasm '+(st.gal.length+1),'Masalan: Mening uyim');if(typeof name!='string')return;
 st.gal.push({id:uid(),name:(name||'').trim().slice(0,40)||'Rasm',at:Date.now(),w:t.w,h:t.h,src:t.src});
 if(!save()){st.gal.pop();toast('Brauzer xotirasi to‘ldi — eski rasmlarni o‘chiring');return}dirty=false;
 const pct=galBytes(st.gal)/GAL_LIMIT;toast(pct>0.8?'Saqlandi. Diqqat: galereya '+Math.round(pct*100)+' % to‘lgan':'Galereyaga saqlandi ('+t.w+'×'+t.h+')')}
async function newDocAsk(sizeKey){if(dirty&&!await confirmBox('Joriy rasm galereyaga saqlanmagan. Yangi rasm boshlansinmi?','Yangi rasm',true))return false;if(sizeKey){O().docSize=sizeKey;save()}const[W,H]=docSizeFor();newDoc(W,H);reqRender();drawLayers();updUndo();return true}
async function openTpl(id){if(!await newDocAsk())return;const t=TEMPLATES.find(x=>x[0]==id);DOC.layers[0].name='Bo‘yoq';DOC.layers[1].name='Kontur';tplDraw(DOC.layers[1].cx,DOC.w,DOC.h,id);DOC.act=0;
 const o=O();o.tool='boya';o.fillAll=true;o.gap=true;o.pattern='yoq';if(o.color=='#111111'||o.color=='#ffffff')o.color='#ffe066';save();dirty=false;st.ui.tab='chiz';save();render();toast((t?t[1]:'Kontur')+' — rangni tanlab, ichiga bosing')}
async function openGal(g){if(!await newDocAsk())return;const img=new Image();img.onload=()=>{const Ly=DOC.layers[0];const[w,h]=scaleFit(g.w||img.width,g.h||img.height,Math.min(DOC.w,DOC.h)*0.95);try{Ly.cx.drawImage(img,(DOC.w-w)/2,(DOC.h-h)/2,w,h)}catch(e){}DOC.act=1;reqRender();drawLayers()};img.src=g.src;st.ui.tab='chiz';save();render();toast('Rasm ochildi (galereya nusxasi kichraytirilgan bo‘ladi)')}
function drawTpl(B){B.innerHTML=`<p class="muted small" style="margin-top:0">Konturni tanlang — u alohida qatlamga chiziladi, “Bo‘yash” asbobi yoqiladi. Rangni tanlab, kontur ichiga bosing. Konturlar shu ilova uchun chizilgan.</p>
 <div class="ch-tpl">${TEMPLATES.map(t=>`<button type="button" data-a="tpl" data-v="${t[0]}"><canvas width="200" height="200" data-tp="${t[0]}" aria-hidden="true"></canvas>${esc(t[1])}</button>`).join('')}</div>`;
 $$('#chizish canvas[data-tp]',el).forEach(c=>{try{const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,200,200);tplDraw(x,200,200,c.dataset.tp)}catch(e){}})}
function drawGal(B){const g=st.gal.slice().reverse();const used=galBytes(st.gal),pct=Math.min(1,used/GAL_LIMIT);
 B.innerHTML=`<div class="box" style="margin-bottom:12px"><div class="row between"><b>${st.gal.length} ta rasm</b><span class="muted small">${num(used/1048576,2)} MB / ${num(GAL_LIMIT/1048576,1)} MB</span></div><div class="ch-meter"><i class="${pct>0.9?'b':pct>0.75?'w':''}" style="width:${Math.round(pct*100)}%"></i></div><p class="muted tiny" style="margin:0">Rasmlar shu brauzerda kichraytirilgan PNG ko‘rinishida saqlanadi (eng uzun tomoni ${GAL_MAX} px). To‘liq o‘lchamdagi nusxa uchun “PNG” tugmasidan foydalaning.</p></div>
 ${g.length?`<div class="ch-gal">${g.map(x=>`<div class="ch-gi"><img src="${esc(x.src)}" alt="${esc(x.name)}" data-a="gopen" data-id="${x.id}"><b class="small">${esc(x.name)}</b><span class="muted tiny">${esc(fshort(new Date(x.at)))} · ${x.w}×${x.h} · ${num(x.src.length/1024,0)} KB</span>
  <div class="row tight"><button type="button" class="ghost sm" data-a="gopen" data-id="${x.id}">Ochish</button><button type="button" class="ghost sm" data-a="gren" data-id="${x.id}">Nomi</button></div>
  <div class="row tight"><button type="button" class="ghost sm" data-a="gdl" data-id="${x.id}" aria-label="Yuklab olish">PNG</button><button type="button" class="ghost sm" data-a="gcp" data-id="${x.id}" aria-label="Nusxa olish">Nusxa</button><button type="button" class="ghost sm" data-a="gsh" data-id="${x.id}" aria-label="Ulashish">Ulashish</button><button type="button" class="x" data-a="gdel" data-id="${x.id}" aria-label="O‘chirish">×</button></div></div>`).join('')}</div>`:'<div class="empty">Galereya bo‘sh. Chizish bo‘limida “Saqlash” tugmasini bosing.</div>'}`}
function drawOpts(B){const o=O();const seg=(k,opts,v)=>`<div class="seg" role="radiogroup">${opts.map(([val,l])=>`<button type="button" role="radio" aria-checked="${String(val)==String(v)}" data-a="opt" data-k="${k}" data-v="${val}" class="${String(val)==String(v)?'on':''}">${esc(l)}</button>`).join('')}</div>`;
 B.innerHTML=`<div class="grid g2 ch-set"><div class="box">
  <span class="lbl">Yangi rasm o‘lchami</span>${seg('docSize',Object.entries(SIZES).map(([k,v])=>[k,v[0]]),o.docSize)}
  <p class="muted small" style="margin:6px 0 0">Joriy rasm: ${DOC?DOC.w+'×'+DOC.h+' piksel, '+DOC.layers.length+' qatlam':'hali yaratilmagan'}.</p>
  <div class="row" style="margin-top:8px"><button type="button" data-a="newdoc">Shu o‘lchamda yangi rasm</button></div>
  <span class="lbl">Qog‘oz</span>${seg('pattern',PATTERNS,o.pattern)}
  <label class="ck"><input type="checkbox" data-k="patExp" ${o.patExp?'checked':''}>Katak/chiziqlarni eksportga ham qo‘shish</label>
  <label class="ck"><input type="checkbox" data-k="transp" ${o.transp?'checked':''}>PNG da shaffof fon (fon rangisiz)</label>
  <span class="lbl">PNG o‘lchami</span>${seg('expScale',[[1,'To‘liq'],[0.5,'Yarim']],o.expScale)}
 </div><div class="box">
  <span class="lbl">Qalam bosimi</span><label class="ck"><input type="checkbox" data-k="pressure" ${o.pressure?'checked':''}>Stilus bosimini hisobga olish (planshet qalami)</label>
  <span class="lbl">Chiziq silliqligi</span><div class="ch-rng"><input type="range" min="0" max="90" value="${Math.round(o.smooth*100)}" data-k="smooth" style="width:100%" aria-label="Silliqlik"><output id="ch-sm">${Math.round(o.smooth*100)} %</output></div>
  <span class="lbl">Bo‘yash</span><label class="ck"><input type="checkbox" data-k="gap" ${o.gap?'checked':''}>Kontur chetlarigacha to‘ldirish (oq hoshiya qolmaydi)</label><label class="ck"><input type="checkbox" data-k="fillAll" ${o.fillAll?'checked':''}>Chegarani barcha qatlamlardan olish</label>
  <span class="lbl">Bekor qilish xotirasi</span>${seg('undoMB',[[32,'32 MB'],[64,'64 MB'],[128,'128 MB']],o.undoMB)}
  <p class="muted small" style="margin:6px 0 0">Kattaroq — ko‘proq qadam, lekin telefon xotirasini ko‘proq oladi. ${U?'Hozir: '+U.u.length+' qadam, '+num(U.bytes/1048576,1)+' MB.':''}</p>
 </div><div class="box"><b>Maslahatlar</b><ul class="small" style="margin:6px 0 0;padding-left:18px"><li>Bo‘yash uchun konturni alohida qatlamga chizing, ranglarni pastki qatlamga — shunda kontur buzilmaydi.</li><li>Shakl chizayotganda <kbd>Shift</kbd> — teng kvadrat/doira yoki 45° li chiziq.</li><li>Pipetka bilan rasmdagi istalgan rangni oling.</li><li>Galereyaga kichik nusxa saqlanadi; asl o‘lcham uchun PNG yuklab oling.</li></ul></div></div>`}

/* ---------- hodisalar ---------- */
async function onClick(e){const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;const i=+b.dataset.i;
 if(a=='tab')return setTab(b.dataset.t);
 if(a=='tool')return selectTool(b.dataset.v);
 if(a=='col'){setColor(b.dataset.v);return}
 if(a=='opt'){const k=b.dataset.k;let v=b.dataset.v;if(k=='undoMB'||k=='expScale')v=+v;O()[k]=v;if(k=='undoMB'&&U)U.maxBytes=v*1048576;save();if(st.ui.tab=='chiz'){if(k=='pattern'){$$('[data-k="pattern"]',el).forEach(x=>{x.classList.toggle('on',x.dataset.v==v);x.setAttribute('aria-checked',x.dataset.v==v)});reqRender()}else drawCtx()}else draw();return}
 if(a=='bar'){O().bar=!O().bar;save();draw();return}
 if(a=='undo')return undo();if(a=='redo')return redo();
 if(a=='zin')return zoomBtn(1.25);if(a=='zout')return zoomBtn(0.8);if(a=='fit')return fitNow();
 if(a=='gsave')return saveGal();if(a=='png')return downloadPng();if(a=='cimg')return copyImg();if(a=='share')return shareImg();
 if(a=='newdoc'){if(await newDocAsk()){if(st.ui.tab!='chiz')setTab('chiz');else{fitNow();drawLayers()}toast('Yangi rasm: '+DOC.w+'×'+DOC.h)}return}
 if(a=='tpl')return openTpl(b.dataset.v);
 if(a=='laddi'){if(DOC.layers.length>=5){toast('Eng ko‘pi 5 ta qatlam');return}const Ly=mkLayer((DOC.layers.length+1)+'-qatlam');const idx=DOC.act+1;DOC.layers.splice(idx,0,Ly);DOC.act=idx;pushU({t:'add',L:Ly,idx,size:DOC.w*DOC.h*4});drawLayers();reqRender();return}
 if(a=='lsel'){DOC.act=i;drawLayers();return}
 if(a=='lvis'){DOC.layers[i].vis=!DOC.layers[i].vis;drawLayers();reqRender();return}
 if(a=='lup'||a=='ldn'){const j=a=='lup'?i+1:i-1;if(j<0||j>=DOC.layers.length)return;const ls=DOC.layers;[ls[i],ls[j]]=[ls[j],ls[i]];if(DOC.act==i)DOC.act=j;else if(DOC.act==j)DOC.act=i;drawLayers();reqRender();return}
 if(a=='ldel'){if(DOC.layers.length<2)return;const Ly=DOC.layers[i];if(!await confirmBox('“'+Ly.name+'” qatlami o‘chirilsinmi? (Bekor qilish mumkin)','O‘chirish',true))return;DOC.layers.splice(i,1);DOC.act=Math.max(0,Math.min(DOC.act>i?DOC.act-1:DOC.act,DOC.layers.length-1));pushU({t:'del',L:Ly,idx:i,size:DOC.w*DOC.h*4});drawLayers();reqRender();return}
 if(a=='lmerge'){const k=DOC.act;if(k<1){toast('Pastida qatlam yo‘q');return}const up=DOC.layers[k],dn=DOC.layers[k-1];const snap=snapLayer(dn);dn.cx.save();dn.cx.globalAlpha=up.op;if(up.vis)dn.cx.drawImage(up.cv,0,0);dn.cx.restore();
  let after;try{after=dn.cx.getImageData(0,0,DOC.w,DOC.h)}catch(_){}DOC.layers.splice(k,1);DOC.act=k-1;const sz=DOC.w*DOC.h*4;pushU({t:'multi',size:sz*3,list:[{t:'px',L:dn,x:0,y:0,before:snap,after},{t:'del',L:up,idx:k}]});drawLayers();reqRender();return}
 if(a=='lclear'){const Ly=L();const snap=snapLayer(Ly);Ly.cx.clearRect(0,0,DOC.w,DOC.h);commitPx(Ly,snap,{x0:0,y0:0,x1:DOC.w,y1:DOC.h});drawLayers();reqRender();toast('Qatlam tozalandi',{undo:()=>undo()});return}
 const g=b.dataset.id&&st.gal.find(x=>x.id==b.dataset.id);
 if(a=='gopen'&&g)return openGal(g);
 if(a=='gren'&&g){const v=await promptBox('Rasm nomi',g.name);if(typeof v=='string'&&v.trim()){g.name=v.trim().slice(0,40);save();draw()}return}
 if(a=='gdl'&&g)return downloadPng(g.src);if(a=='gcp'&&g)return copyImg(g.src);if(a=='gsh'&&g)return shareImg(g.src,g.name);
 if(a=='gdel'&&g){const idx=st.gal.indexOf(g);st.gal.splice(idx,1);save();draw();toast('Rasm o‘chirildi',{undo:()=>{st.gal.splice(idx,0,g);save();draw()}});return}}
function onInput(e){const t=e.target;const k=t.dataset&&t.dataset.k;if(!k)return;const o=O();
 if(k=='size'){o.size=+t.value;const x=$('ch-so');if(x)x.textContent=t.value;drawColors();save();return}
 if(k=='op'){o.op=t.value/100;const x=$('ch-oo');if(x)x.textContent=t.value+' %';drawColors();save();return}
 if(k=='smooth'){o.smooth=t.value/100;const x=$('ch-sm');if(x)x.textContent=t.value+' %';save();return}
 if(k=='tol'){o.tol=+t.value;const x=$('ch-to');if(x)x.textContent=t.value;save();return}
 if(k=='lop'){const Ly=DOC&&DOC.layers[+t.dataset.i];if(Ly){Ly.op=t.value/100;reqRender()}return}
 if(k=='bgc'){if(bgFrom==null)bgFrom=o.bgc;o.bgc=t.value;reqRender();return}}
function onChange(e){const t=e.target;const k=t.dataset&&t.dataset.k;if(!k)return;const o=O();
 if(t.type=='checkbox'){o[k]=t.checked;save();return}
 if(k=='color'){setColor(t.value);return}
 if(k=='bgc'){const from=bgFrom==null?o.bgc:bgFrom;bgFrom=null;if(from!=t.value&&U)pushU({t:'bg',from,to:t.value,size:0});o.bgc=t.value;save();reqRender();return}
 if(k=='lop')drawLayers()}
const KEYS={p:'qalam',m:'marker',b:'chotka',e:'ochir',l:'chiziq',r:'tort',o:'doira',a:'strelka',t:'matn',g:'boya',i:'pipetka',h:'qol'};
function onKey(e){if(!visible||!el||el.hidden||st.ui.tab!='chiz'||!DOC)return;if(document.querySelector('.modal,.pal'))return;const tg=e.target&&e.target.tagName||'';if(/INPUT|TEXTAREA|SELECT/.test(tg)&&!(tg=='INPUT'&&/range|color|checkbox/.test(e.target.type||''))||(e.target&&e.target.isContentEditable))return;
 const k=(e.key||'').toLowerCase();
 if(e.ctrlKey||e.metaKey){if(k=='z'&&!e.shiftKey){e.preventDefault();undo()}else if(k=='y'||(k=='z'&&e.shiftKey)){e.preventDefault();redo()}else if(k=='s'){e.preventDefault();saveGal()}return}
 if(e.altKey)return;
 if(e.key==' '){e.preventDefault();if(!spaceDown){spaceDown=true;const s=$('ch-stage');if(s)s.classList.add('pan')}return}
 if(KEYS[k]){e.preventDefault();selectTool(KEYS[k]);return}
 if(e.key=='['||e.key==']'){e.preventDefault();const o=O();o.size=Math.max(1,Math.min(120,Math.round(o.size*(e.key==']'?1.2:1/1.2))+(e.key==']'?1:-1)));save();const r=el.querySelector('[data-k="size"]');if(r)r.value=o.size;const x=$('ch-so');if(x)x.textContent=o.size;drawColors();return}
 if(e.key=='+'||e.key=='='){e.preventDefault();zoomBtn(1.25);return}if(e.key=='-'||e.key=='_'){e.preventDefault();zoomBtn(0.8);return}if(e.key=='0'){e.preventDefault();fitNow();return}
 if(e.key=='Escape'&&act){endTool(true)}}
function onKeyUp(e){if(e.key==' '&&spaceDown){spaceDown=false;const s=$('ch-stage');if(s)s.classList.toggle('pan',O().tool=='qol')}}

FI.app('chizish',{
 init(sec){el=sec;st=load();render();el.addEventListener('click',onClick);el.addEventListener('input',onInput);el.addEventListener('change',onChange);
  el.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('#ch-tabs')&&(e.key=='ArrowRight'||e.key=='ArrowLeft')){e.stopPropagation();const ks=TABS.map(x=>x[0]);const i=(ks.indexOf(st.ui.tab)+(e.key=='ArrowRight'?1:ks.length-1))%ks.length;setTab(ks[i]);const bs=$$('#ch-tabs button',el);bs[i]&&bs[i].focus()}})},
 onShow(){visible=true;if(!el)return;if(!keyOn){document.addEventListener('keydown',onKey);document.addEventListener('keyup',onKeyUp);window.addEventListener('resize',onWinResize);keyOn=true}render()},
 onHide(){visible=false;if(keyOn){document.removeEventListener('keydown',onKey);document.removeEventListener('keyup',onKeyUp);window.removeEventListener('resize',onWinResize);keyOn=false}endTool(true);spaceDown=false;detach();save()},
 summary(){const s=st||load();const n=(s.gal||[]).length;if(n)return{value:String(n),label:'rasm galereyada'};return{value:TOOLS.length+' asbob',label:'qatlamlar, bo‘yash, '+TEMPLATES.length+' kontur'}},
 _t:{floodMask,dilate,applyFill,cropData,lazy,smoothPts,mkUndo,uPush,uUndo,uRedo,fitView,toDoc,zoomAt,constrain,galBytes,scaleFit,hexRgb,rgbHex,tplDraw,TEMPLATES,TOOLS,load,GAL_LIMIT,state:()=>({DOC,U,view,act,dirty})}
});
})();
