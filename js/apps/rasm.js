/* ====== Rasm vositalari ====== */
(function(){'use strict';
const {S,$,$$,esc,num,debounce,toast,copy,today}=FI;
const K='rasm';

/* ================= sof hisob-kitoblar ================= */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmtSize=b=>{if(b==null||!isFinite(b))return'—';if(b<1024)return Math.round(b)+' B';if(b<1048576)return num(b/1024,b<10240?1:0)+' KB';return num(b/1048576,2)+' MB'};
const gcd=(a,b)=>{a=Math.abs(Math.round(a));b=Math.abs(Math.round(b));while(b){const t=a%b;a=b;b=t}return a||1};
const KNOWN=[[1,1],[4,3],[3,4],[16,9],[9,16],[3,2],[2,3],[5,4],[4,5],[21,9],[2,1],[1,2],[1,1.414],[1.414,1]];
function ratioStr(w,h){if(!w||!h)return'';const g=gcd(w,h),a=w/g,b=h/g;if(a<=32&&b<=32)return a+':'+b;
 const r=w/h,k=KNOWN.find(([x,y])=>Math.abs(x/y-r)/r<0.012);if(k)return'≈ '+(k[0]==1.414||k[1]==1.414?'A (√2)':k[0]+':'+k[1]);return num(Math.round(r*100)/100)+':1'}
/* o‘lcham: px (eni/bo‘yi, nisbat saqlansa oxirgi tahrirlangan maydon asosiy) yoki foiz */
function fitDims(w,h,o){o=o||{};let W,H;
 if(o.u=='pct'){const p=clamp(+o.pct||100,1,1000)/100;W=w*p;H=h*p}
 else{W=+o.w||0;H=+o.h||0;
  if(o.keep!==false){if(o.last=='h'&&H)W=H*w/h;else if(W)H=W*h/w;else if(H)W=H*w/h}
  if(!W)W=w;if(!H)H=h}
 return{w:Math.max(1,Math.round(W)),h:Math.max(1,Math.round(H))}}
function coverRect(sw,sh,tw,th){const A=tw/th;let w=sw,h=sw/A;if(h>sh){h=sh;w=sh*A}return{x:Math.round((sw-w)/2),y:Math.round((sh-h)/2),w:Math.round(w),h:Math.round(h)}}
const PRESETS=[['Avatar 512×512',512,512,'cover'],['Telegram 1280',1280,1280,'fit'],['Telegram avatar 640',640,640,'cover'],['Instagram 1080×1080',1080,1080,'cover'],['Instagram 1080×1350',1080,1350,'cover'],['Instagram hikoya 1080×1920',1080,1920,'cover'],['Instagram 1080 kenglik',1080,0,'w'],['A4 300 dpi',2480,3508,'pad'],['A4 150 dpi',1240,1754,'pad'],['Full HD 1920',1920,1920,'fit'],['HD 1280',1280,1280,'fit'],['Pasport 3×4 (300 dpi)',354,472,'cover'],['Favikon 256',256,256,'cover']];
/* tayyor o‘lcham rejasi: cover — markazdan kesib to‘ldirish, fit — sig‘dirish (kattalashtirmaydi), pad — oq varaqqa joylash, w — eni bo‘yicha */
function presetPlan(w,h,p){let[ ,PW,PH,m]=p;
 if(m=='cover'){const r=coverRect(w,h,PW,PH);return{cw:PW,ch:PH,sx:r.x,sy:r.y,sw:r.w,sh:r.h,dx:0,dy:0,dw:PW,dh:PH}}
 if(m=='fit'){const s=Math.min(PW/w,PH/h,1);const cw=Math.max(1,Math.round(w*s)),ch=Math.max(1,Math.round(h*s));return{cw,ch,sx:0,sy:0,sw:w,sh:h,dx:0,dy:0,dw:cw,dh:ch}}
 if(m=='w'){const cw=PW,ch=Math.max(1,Math.round(h*PW/w));return{cw,ch,sx:0,sy:0,sw:w,sh:h,dx:0,dy:0,dw:cw,dh:ch}}
 if(PH>PW&&w>h){const t=PW;PW=PH;PH=t}
 const s=Math.min(PW/w,PH/h),dw=Math.round(w*s),dh=Math.round(h*s);return{cw:PW,ch:PH,sx:0,sy:0,sw:w,sh:h,dx:Math.round((PW-dw)/2),dy:Math.round((PH-dh)/2),dw,dh,bg:'#ffffff'}}
/* kesish */
const ASPECTS=[['free','Erkin',0],['asl','Asl',-1],['1:1','1:1',1],['4:3','4:3',4/3],['3:4','3:4',3/4],['16:9','16:9',16/9],['9:16','9:16',9/16],['3:2','3:2',3/2],['2:3','2:3',2/3]];
function aspOf(k,W,H){const a=ASPECTS.find(x=>x[0]==k);if(!a)return 0;return a[2]<0?W/H:a[2]}
function cropInit(W,H,A){if(!A)return{x:0,y:0,w:W,h:H};let w=W,h=W/A;if(h>H){h=H;w=H*A}w=Math.round(w);h=Math.round(h);return{x:Math.round((W-w)/2),y:Math.round((H-h)/2),w,h}}
function fixR(r,W,H){let x=Math.round(r.x),y=Math.round(r.y),w=Math.round(r.w),h=Math.round(r.h);x=clamp(x,0,W-1);y=clamp(y,0,H-1);w=clamp(w,1,W-x);h=clamp(h,1,H-y);return{x,y,w,h}}
function cropDrag(r0,hd,dx,dy,W,H,A,mn){mn=Math.min(mn||16,W,H);let x=r0.x,y=r0.y,w=r0.w,h=r0.h;
 if(hd=='move'){x=clamp(x+dx,0,W-w);y=clamp(y+dy,0,H-h);return fixR({x,y,w,h},W,H)}
 const L=hd.indexOf('w')>=0,R=hd.indexOf('e')>=0,T=hd.indexOf('n')>=0,B=hd.indexOf('s')>=0;
 if(!A){if(R)w=clamp(w+dx,mn,W-x);if(L){const nx=clamp(x+dx,0,x+w-mn);w=x+w-nx;x=nx}
  if(B)h=clamp(h+dy,mn,H-y);if(T){const ny=clamp(y+dy,0,y+h-mn);h=y+h-ny;y=ny}return fixR({x,y,w,h},W,H)}
 const minW=Math.max(mn,mn*A);
 if((L||R)&&(T||B)){const ax=L?x+w:x,ay=T?y+h:y;const ddx=R?dx:-dx,ddy=B?dy:-dy;
  let nw=Math.abs(ddx)>=Math.abs(ddy*A)?w+ddx:(h+ddy)*A;
  const maxW=Math.min(R?W-ax:ax,(B?H-ay:ay)*A);nw=clamp(nw,Math.min(minW,maxW),maxW);const nh=nw/A;
  return fixR({x:R?ax:ax-nw,y:B?ay:ay-nh,w:nw,h:nh},W,H)}
 if(L||R){const ax=L?x+w:x,cy=y+h/2;let nw=w+(R?dx:-dx);const maxW=Math.min(R?W-ax:ax,2*Math.min(cy,H-cy)*A);nw=clamp(nw,Math.min(minW,maxW),maxW);const nh=nw/A;return fixR({x:R?ax:ax-nw,y:cy-nh/2,w:nw,h:nh},W,H)}
 const ay=T?y+h:y,cx=x+w/2;let nh=h+(B?dy:-dy);const maxH=Math.min(B?H-ay:ay,2*Math.min(cx,W-cx)/A);nh=clamp(nh,Math.min(minW/A,maxH),maxH);const nw=nh*A;
 return fixR({x:cx-nw/2,y:B?ay:ay-nh,w:nw,h:nh},W,H)}
/* aylantirish */
function rotSize(w,h,deg){const a=deg*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));return{w:Math.round(w*c+h*s),h:Math.round(w*s+h*c)}}
function rotInner(w,h,deg){let a=Math.abs(deg*Math.PI/180)%Math.PI;if(a>Math.PI/2)a=Math.PI-a;if(!w||!h)return{w:0,h:0};
 const wl=w>=h,L=wl?w:h,Sh=wl?h:w,sa=Math.sin(a),ca=Math.cos(a);let wr,hr;
 if(Sh<=2*sa*ca*L||Math.abs(sa-ca)<1e-10){const x=0.5*Sh;if(wl){wr=x/sa;hr=x/ca}else{wr=x/ca;hr=x/sa}}
 else{const c2=ca*ca-sa*sa;wr=(w*ca-h*sa)/c2;hr=(h*ca-w*sa)/c2}
 return{w:Math.max(1,Math.floor(wr)),h:Math.max(1,Math.floor(hr))}}
/* filtrlar */
const FDEF={b:100,c:100,s:100,g:0,se:0,bl:0};
const isDefF=f=>Object.keys(FDEF).every(k=>(+f[k]||0)==FDEF[k]);
function filterCss(f,blurPx){const a=[];if(f.b!=100)a.push('brightness('+f.b+'%)');if(f.c!=100)a.push('contrast('+f.c+'%)');if(f.s!=100)a.push('saturate('+f.s+'%)');if(f.g>0)a.push('grayscale('+f.g+'%)');if(f.se>0)a.push('sepia('+f.se+'%)');if(blurPx>0)a.push('blur('+(Math.round(blurPx*100)/100)+'px)');return a.length?a.join(' '):'none'}
const blurPx=(f,W,H)=>(+f.bl||0)*Math.max(W,H)/1000;
function mmul(A,B){const C=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++){let s=0;for(let k=0;k<3;k++)s+=A[i*3+k]*B[k*3+j];C.push(s)}return C}
function colorMatrix(f){const s=f.s/100,g=1-clamp(f.g/100,0,1),p=1-clamp(f.se/100,0,1);
 const Ms=[0.213+0.787*s,0.715-0.715*s,0.072-0.072*s,0.213-0.213*s,0.715+0.285*s,0.072-0.072*s,0.213-0.213*s,0.715-0.715*s,0.072+0.928*s];
 const Mg=[0.2126+0.7874*g,0.7152-0.7152*g,0.0722-0.0722*g,0.2126-0.2126*g,0.7152+0.2848*g,0.0722-0.0722*g,0.2126-0.2126*g,0.7152-0.7152*g,0.0722+0.9278*g];
 const Mp=[0.393+0.607*p,0.769-0.769*p,0.189-0.189*p,0.349-0.349*p,0.686+0.314*p,0.168-0.168*p,0.272-0.272*p,0.534-0.534*p,0.131+0.869*p];
 return mmul(Mp,mmul(Mg,Ms))}
/* ctx.filter bo‘lmagan brauzerlar uchun piksel darajasida */
function pixelFilter(d,f){const b=f.b/100,k=f.c/100,M=colorMatrix(f);
 for(let i=0;i<d.length;i+=4){let r=d[i]*b,g=d[i+1]*b,bl=d[i+2]*b;r=(r-127.5)*k+127.5;g=(g-127.5)*k+127.5;bl=(bl-127.5)*k+127.5;
  d[i]=clamp(Math.round(M[0]*r+M[1]*g+M[2]*bl),0,255);d[i+1]=clamp(Math.round(M[3]*r+M[4]*g+M[5]*bl),0,255);d[i+2]=clamp(Math.round(M[6]*r+M[7]*g+M[8]*bl),0,255)}
 return d}
const FPRE=[['Asl',{}],['Yorqin',{b:115,c:105,s:110}],['Kontrastli',{c:135,s:110}],['To‘yingan',{s:160}],['Sokin',{s:70,c:92,b:106}],['Oq-qora',{g:100,c:110}],['Sepiya',{se:85}],['Eski surat',{se:55,c:88,b:106,s:80}],['Xira fon',{bl:8}]];
/* suv belgisi joylashuvi */
const WPOS=[['tl','Yuqori chap'],['tc','Yuqori markaz'],['tr','Yuqori o‘ng'],['ml','Chap'],['mc','Markaz'],['mr','O‘ng'],['bl','Pastki chap'],['bc','Pastki markaz'],['br','Pastki o‘ng']];
function wmLayout(W,H,tw,th,pos,m){const c=pos[1],r=pos[0];return{x:Math.round(c=='l'?m:c=='c'?(W-tw)/2:W-tw-m),y:Math.round(r=='t'?m:r=='m'?(H-th)/2:H-th-m)}}
const wmFont=(W,H,sz)=>Math.max(8,Math.round(Math.min(W,H)*clamp(+sz||5,1,40)/100));
/* maqsadli hajm: sifatni ikkilik qidiruv bilan tanlash */
async function searchQ(enc,target,o){o=o||{};const lo0=o.min||0.05,hi0=o.max||1,it=o.it||8;let steps=1;
 const sh=await enc(hi0);if(sh<=target)return{q:hi0,size:sh,ok:true,steps};
 const sl=await enc(lo0);steps++;if(sl>target)return{q:lo0,size:sl,ok:false,steps};
 let lo=lo0,hi=hi0,best={q:lo0,size:sl};
 for(let i=0;i<it;i++){const m=(lo+hi)/2;const z=await enc(m);steps++;if(z<=target){best={q:m,size:z};lo=m}else hi=m}
 return{q:best.q,size:best.size,ok:true,steps}}
/* sifat yetmasa — o‘lchamni ham kichraytirish */
async function fitTarget(encS,target,o){o=o||{};let sc=1,r=null;const lossy=o.lossy!==false;
 for(let round=0;round<7;round++){
  if(lossy)r=await searchQ(q=>encS(sc,q),target,o);else{const z=await encS(sc,1);r={q:1,size:z,ok:z<=target}}
  if(r.ok)return Object.assign(r,{scale:sc});
  const f=Math.sqrt(target/r.size)*0.95;sc=sc*clamp(f,0.3,0.92);if(sc<0.02)break}
 return Object.assign(r||{},{scale:sc,ok:false})}
const MIMES=[['image/jpeg','JPEG','jpg'],['image/webp','WebP','webp'],['image/png','PNG','png']];
const extFor=m=>(MIMES.find(x=>x[0]==m)||['','','png'])[2];
const nameOf=m=>(MIMES.find(x=>x[0]==m)||['',String(m||'').replace('image/','').toUpperCase()||'?'])[1];
function outName(name,mime,suf){let b=String(name||'rasm').replace(/\.[^.]+$/,'').replace(/[\\/:*?"<>|]+/g,'-').trim()||'rasm';if(b.length>60)b=b.slice(0,60);return b+(suf?'-'+suf:'')+'.'+extFor(mime)}
function batchDims(w,h,bt){let s=1;if(bt.m=='max')s=Math.min(1,(+bt.max||1600)/Math.max(w,h));else if(bt.m=='pct')s=clamp(+bt.pct||100,1,100)/100;return{w:Math.max(1,Math.round(w*s)),h:Math.max(1,Math.round(h*s))}}
const pctDelta=(a,b)=>a?Math.round((b-a)/a*100):0;

/* ================= holat ================= */
const DEF=()=>({mode:'one',tool:'olcham',fmt:'image/jpeg',q:85,tkb:200,rs:{u:'px',w:0,h:0,keep:true,pct:50,last:'w'},asp:'free',flt:Object.assign({},FDEF),wm:{t:'© Namuna',pos:'br',op:70,sz:5,col:'#ffffff',sh:true,bold:true},rot:{fine:0,bg:'white',crop:true},bt:{m:'max',max:1600,pct:50,fmt:'auto',q:80},stats:{n:0,saved:0,b:0}});
function load(){const s=S.get(K,null),d=DEF();if(!s||typeof s!='object')return d;const o=Object.assign(d,s);['rs','flt','wm','rot','bt','stats'].forEach(k=>o[k]=Object.assign(DEF()[k],s[k]||{}));o.flt=Object.assign({},FDEF);o.rot.fine=0;if(!MIMES.some(m=>m[0]==o.fmt))o.fmt='image/jpeg';return o}
let st=null,el=null,vis=false;
const save=()=>S.set(K,{mode:st.mode,tool:st.tool,fmt:st.fmt,q:st.q,tkb:st.tkb,rs:st.rs,asp:st.asp,wm:st.wm,rot:{bg:st.rot.bg,crop:st.rot.crop,fine:0},bt:st.bt,stats:st.stats,flt:FDEF});
const saveD=debounce(save,500);
/* xotirada: rasm va tarix (hech qayerga saqlanmaydi) */
let img=null;/* {name,type,size,orig:canvas,w,h} */
let hist=[],hi=-1,pv=null,crop=null,cmp=false,cmpPos=50,outC=null,urls=new Set(),exp=null,counted={},batch=[],bBusy=false,sizeSeq=0;
const cur=()=>hist[hi]||null;
const IOS=typeof navigator!='undefined'&&/iP(hone|ad|od)/.test(navigator.userAgent||'');
const MAXPX=IOS?16e6:40e6,HISTPX=IOS?40e6:120e6;

/* ================= canvas yordamchilari ================= */
function mk(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c}
const g2=c=>{const g=c.getContext('2d');g.imageSmoothingEnabled=true;try{g.imageSmoothingQuality='high'}catch(e){}return g};
function scaleTo(src,w,h,sx,sy,sw,sh){sx=sx||0;sy=sy||0;sw=sw||src.width;sh=sh||src.height;let s=src,cx=sx,cy=sy,cw=sw,ch=sh;
 while(cw/2>=w&&ch/2>=h&&cw>2&&ch>2){const t=mk(cw/2,ch/2);g2(t).drawImage(s,cx,cy,cw,ch,0,0,t.width,t.height);s=t;cx=0;cy=0;cw=t.width;ch=t.height}
 const o=mk(w,h);g2(o).drawImage(s,cx,cy,cw,ch,0,0,o.width,o.height);return o}
const FSUP=()=>{try{return typeof CanvasRenderingContext2D!='undefined'&&'filter' in CanvasRenderingContext2D.prototype}catch(e){return false}};
function applyFilter(src,f,refW,refH){const o=mk(src.width,src.height),g=g2(o);const bp=blurPx(f,refW||src.width,refH||src.height)*(src.width/(refW||src.width));
 if(FSUP()){if(bp>0){g.filter=filterCss(f,bp);g.drawImage(src,0,0);g.filter='none';return o}g.filter=filterCss(f,0);g.drawImage(src,0,0);g.filter='none';return o}
 let s=src;if(bp>0.5){const k=clamp(1/(bp*0.7),0.02,1);const t=mk(src.width*k,src.height*k);g2(t).drawImage(src,0,0,t.width,t.height);s=t}
 g.drawImage(s,0,0,o.width,o.height);if(!isDefF(Object.assign({},f,{bl:0}))){const id=g.getImageData(0,0,o.width,o.height);pixelFilter(id.data,f);g.putImageData(id,0,0)}return o}
function drawWm(c,W,H,wm,k){const g=c.getContext('2d');const t=String(wm.t||'').trim();if(!t)return;k=k||1;const fs=wmFont(W,H,wm.sz)*k;
 g.save();g.globalAlpha=clamp(+wm.op||70,5,100)/100;g.font=(wm.bold?'700 ':'500 ')+fs+'px Geist, system-ui, sans-serif';g.textBaseline='top';g.fillStyle=wm.col||'#fff';
 if(wm.sh){g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=fs/6;g.shadowOffsetY=fs/18}
 const tw=g.measureText(t).width,th=fs*1.15;
 if(wm.pos=='tile'){g.translate(c.width/2,c.height/2);g.rotate(-Math.PI/6);const dx=tw+fs*2.5,dy=th*3.2,R=Math.hypot(c.width,c.height);
  for(let y=-R;y<R;y+=dy)for(let x=-R+((Math.round(y/dy)%2)?dx/2:0);x<R;x+=dx)g.fillText(t,x,y)}
 else{const p=wmLayout(c.width,c.height,tw,th,wm.pos||'br',fs*0.6);g.fillText(t,p.x,p.y)}
 g.restore()}
function rotated(src,deg,flipH,flipV,bg,cropIn){const r=deg%360,a=r*Math.PI/180;let W,H;
 const box=rotSize(src.width,src.height,r);W=box.w;H=box.h;let inner=null;if(cropIn&&r%90){inner=rotInner(src.width,src.height,r)}
 const o=mk(inner?inner.w:W,inner?inner.h:H),g=g2(o);if(bg&&bg!='none'&&!inner){g.fillStyle=bg=='black'?'#000':'#fff';g.fillRect(0,0,o.width,o.height)}
 g.translate(o.width/2,o.height/2);g.rotate(a);g.scale(flipH?-1:1,flipV?-1:1);g.drawImage(src,-src.width/2,-src.height/2);return o}
function encode(cv,type,q){return new Promise(res=>{let c=cv;
 if(type=='image/jpeg'){c=mk(cv.width,cv.height);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(cv,0,0)}
 try{if(c.toBlob){c.toBlob(b=>res(b),type,q);return}}catch(e){}
 try{const u=c.toDataURL(type,q);const bin=atob(u.split(',')[1]);const a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);res(new Blob([a],{type:u.slice(5,u.indexOf(';'))}))}catch(e){res(null)}})}
let WEBP=null;function webpOk(){if(WEBP==null){try{WEBP=mk(1,1).toDataURL('image/webp').indexOf('data:image/webp')==0}catch(e){WEBP=false}}return WEBP}
const mkUrl=b=>{const u=URL.createObjectURL(b);urls.add(u);return u};
const freeUrl=u=>{if(u&&urls.has(u)){try{URL.revokeObjectURL(u)}catch(e){}urls.delete(u)}};
async function decodeFile(f){if(typeof createImageBitmap=='function'){try{const b=await createImageBitmap(f,{imageOrientation:'from-image'});return b}catch(e){}}
 return new Promise((res,rej)=>{const u=URL.createObjectURL(f);const im=new Image();im.onload=()=>{res(im);setTimeout(()=>URL.revokeObjectURL(u),0)};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('decode'))};im.src=u})}
async function fileCanvas(f){const b=await decodeFile(f);let w=b.naturalWidth||b.width,h=b.naturalHeight||b.height;if(!w||!h)throw new Error('decode');
 let k=1;if(w*h>MAXPX)k=Math.sqrt(MAXPX/(w*h));const c=mk(w*k,h*k);g2(c).drawImage(b,0,0,c.width,c.height);if(b.close)try{b.close()}catch(e){}return{c,w,h,scaled:k<1}}

/* ================= tarix ================= */
function push(c,label){hist=hist.slice(0,hi+1);hist.push(c);c._l=label||'';hi=hist.length-1;
 let tot=hist.reduce((s,x)=>s+x.width*x.height,0);while(hist.length>2&&tot>HISTPX){tot-=hist[0].width*hist[0].height;hist.shift();hi--}
 while(hist.length>25){hist.shift();hi--}onChange()}
function undo(){if(hi>0){hi--;onChange();toast('Bekor qilindi: '+(hist[hi+1]._l||'amal'),{ms:1400})}}
function redo(){if(hi<hist.length-1){hi++;onChange();toast('Qaytarildi: '+(hist[hi]._l||'amal'),{ms:1400})}}
function onChange(){pv=null;crop=null;exp=null;const c=cur();if(c){st.rs.w=c.width;st.rs.h=c.height}renderPanel();draw();info();sizeLive()}
function preview(){const c=cur();if(!c)return null;if(pv)return pv;const M=1400,k=Math.min(1,M/Math.max(c.width,c.height));pv=k<1?scaleTo(c,Math.round(c.width*k),Math.round(c.height*k)):c;return pv}

/* ================= CSS ================= */
const CSS=`<style>
#rasm .rs-top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:12px}
#rasm .rs-drop{border:2px dashed var(--line);border-radius:16px;padding:clamp(24px,6vw,56px) 16px;text-align:center;color:var(--mut);display:flex;flex-direction:column;gap:12px;align-items:center;transition:background .15s,border-color .15s}
#rasm .rs-drop.on{border-color:var(--acc);background:var(--accs)}
#rasm .rs-drop b{color:var(--ink);font-size:18px}
#rasm .rs-drop svg{opacity:.6}
#rasm .rs-pick{display:inline-flex;align-items:center;gap:8px;background:var(--accb,var(--acc));color:#fff;border-radius:10px;padding:9px 18px;min-height:44px;font-weight:600;cursor:pointer}
#rasm .rs-pick:hover{background:var(--acc2)}
#rasm .rs-pick:focus-within{outline:3px solid var(--acc);outline-offset:2px}
#rasm .rs-info{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:14px;min-width:0}
#rasm .rs-info b{overflow-wrap:anywhere;max-width:100%}
#rasm .rs-main{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:16px;align-items:start}
#rasm .rs-stage{background:repeating-conic-gradient(var(--soft) 0 25%,var(--card) 0 50%) 0 0/20px 20px;border:1px solid var(--line);border-radius:var(--r);padding:10px;display:flex;justify-content:center;align-items:center;min-height:220px;position:relative;overflow:hidden}
#rasm .rs-cvw{position:relative;display:inline-block;max-width:100%;line-height:0}
#rasm .rs-cvw canvas{display:block;max-width:100%;max-height:68vh;width:auto;height:auto}
#rasm .rs-crop{position:absolute;box-shadow:0 0 0 9999px rgba(0,0,0,.52);outline:1px solid #fff;cursor:move;touch-action:none;background-image:linear-gradient(to right,transparent calc(33.33% - .5px),rgba(255,255,255,.55) calc(33.33% - .5px),rgba(255,255,255,.55) calc(33.33% + .5px),transparent calc(33.33% + .5px),transparent calc(66.66% - .5px),rgba(255,255,255,.55) calc(66.66% - .5px),rgba(255,255,255,.55) calc(66.66% + .5px),transparent calc(66.66% + .5px)),linear-gradient(to bottom,transparent calc(33.33% - .5px),rgba(255,255,255,.55) calc(33.33% - .5px),rgba(255,255,255,.55) calc(33.33% + .5px),transparent calc(33.33% + .5px),transparent calc(66.66% - .5px),rgba(255,255,255,.55) calc(66.66% - .5px),rgba(255,255,255,.55) calc(66.66% + .5px),transparent calc(66.66% + .5px))}
#rasm .rs-crop:focus-visible{outline:3px solid var(--acc)}
#rasm .rs-crop i{position:absolute;width:22px;height:22px;background:#fff;border:2px solid var(--acc);border-radius:50%;transform:translate(-50%,-50%);touch-action:none}
@media(pointer:coarse){#rasm .rs-crop i{width:30px;height:30px}}
#rasm .rs-crop i[data-h=nw]{left:0;top:0;cursor:nwse-resize}#rasm .rs-crop i[data-h=ne]{left:100%;top:0;cursor:nesw-resize}#rasm .rs-crop i[data-h=sw]{left:0;top:100%;cursor:nesw-resize}#rasm .rs-crop i[data-h=se]{left:100%;top:100%;cursor:nwse-resize}
#rasm .rs-crop i[data-h=n]{left:50%;top:0;cursor:ns-resize;border-radius:6px;width:28px;height:12px}#rasm .rs-crop i[data-h=s]{left:50%;top:100%;cursor:ns-resize;border-radius:6px;width:28px;height:12px}
#rasm .rs-crop i[data-h=w]{left:0;top:50%;cursor:ew-resize;border-radius:6px;width:12px;height:28px}#rasm .rs-crop i[data-h=e]{left:100%;top:50%;cursor:ew-resize;border-radius:6px;width:12px;height:28px}
#rasm .rs-cdim{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,.6);color:#fff;font:600 12px/1.4 'Geist Mono',monospace;padding:2px 8px;border-radius:6px;white-space:nowrap;pointer-events:none}
#rasm .rs-cmp{position:relative;display:inline-block;max-width:100%;line-height:0}
#rasm .rs-cmp canvas{display:block;max-width:100%;max-height:68vh}
#rasm .rs-cmp canvas.a{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:0}
#rasm .rs-cmp canvas:not(.a){position:relative;z-index:1}
#rasm .rs-cmp .ln,#rasm .rs-cmp .lb{z-index:2}
#rasm .rs-cmp .ln{position:absolute;top:0;bottom:0;width:2px;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.3);pointer-events:none}
#rasm .rs-cmp .lb{position:absolute;top:8px;background:rgba(0,0,0,.6);color:#fff;font-size:12px;line-height:1.5;padding:1px 8px;border-radius:6px}
#rasm .rs-tools{display:flex;flex-wrap:wrap;margin-bottom:10px}
#rasm .rs-tools button{padding:6px 10px}
#rasm .rs-panel{display:flex;flex-direction:column;gap:10px}
#rasm .rs-sl{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;align-items:center;font-size:14px;color:var(--mut)}
#rasm .rs-sl input{grid-column:1/-1}
#rasm .rs-sl output{font-variant-numeric:tabular-nums;color:var(--ink);font-weight:600}
#rasm .rs-dim{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:6px;align-items:end}
#rasm .rs-lock{min-height:44px;width:44px;padding:0;font-size:18px}
#rasm .rs-lock.on{background:var(--accs);color:var(--acc2);border-color:var(--acc)}
#rasm .rs-pos{display:grid;grid-template-columns:repeat(3,44px);gap:4px}
#rasm .rs-pos button{padding:0;min-height:36px;background:var(--soft);color:var(--ink);font-size:16px}
#rasm .rs-pos button.on{background:var(--accb,var(--acc));color:#fff}
#rasm .rs-exp h3{margin:0 0 8px}
#rasm .rs-size{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline;background:var(--soft);border-radius:10px;padding:8px 12px}
#rasm .rs-size b{font-size:22px;font-variant-numeric:tabular-nums}
#rasm .rs-out{display:flex;flex-direction:column;gap:8px;margin-top:8px}
#rasm .rs-out img{max-width:100%;max-height:220px;object-fit:contain;border-radius:8px;border:1px solid var(--line);background:var(--soft)}
#rasm .rs-out a.btn{display:inline-flex;align-items:center;justify-content:center;background:var(--accb,var(--acc));color:#fff;border-radius:10px;padding:9px 16px;min-height:44px;font-weight:600;text-decoration:none}
#rasm .rs-hist{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
#rasm .rs-bl{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
#rasm .rs-bl li{display:grid;grid-template-columns:56px minmax(0,1fr) auto;gap:10px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:8px}
#rasm .rs-bl img,#rasm .rs-bl .ph{width:56px;height:56px;object-fit:cover;border-radius:8px;background:var(--soft);display:block}
#rasm .rs-bl .nm{overflow-wrap:anywhere;font-weight:600;font-size:14px}
#rasm .rs-bl .mt{font-size:13px;color:var(--mut)}
#rasm .rs-bl a{font-weight:600;font-size:14px}
#rasm .rs-note{font-size:13px;color:var(--mut);margin:0}
#rasm input[type=number].sm{min-height:36px;padding:4px 8px;width:90px}
@media(max-width:900px){#rasm .rs-main{grid-template-columns:minmax(0,1fr)}}
@media(max-width:420px){#rasm .rs-bl li{grid-template-columns:44px minmax(0,1fr)}#rasm .rs-bl li>:last-child{grid-column:1/-1}#rasm .rs-bl img,#rasm .rs-bl .ph{width:44px;height:44px}}
html.nomotion #rasm .rs-drop{transition:none}
</style>`;
const ICO='<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v14H4z M4 16l5-5 4 4 3-3 4 4 M15.5 9.5h.01"/></svg>';

/* ================= render ================= */
function render(){if(!el)return;const b=$('rs-body');if(!b)return;
 $$('#rasm .rs-mode button').forEach(x=>{const on=x.dataset.mode==st.mode;x.classList.toggle('on',on);x.setAttribute('aria-selected',on)});
 if(st.mode=='batch'){b.innerHTML=vBatch();bList();return}
 if(!img){b.innerHTML=`<div class="rs-drop" id="rs-drop">${ICO}<b>Rasmni shu yerga tashlang</b><span>yoki <kbd>Ctrl</kbd>+<kbd>V</kbd> bilan joylang (skrinshot ham bo‘ladi)</span><label class="rs-pick">Rasm tanlash<input type="file" id="rs-f" accept="image/*" hidden></label><span class="tiny">JPEG, PNG, WebP, GIF, BMP, AVIF · rasm qurilmangizdan chiqmaydi va saqlanmaydi</span></div>`;return}
 b.innerHTML=`<div class="rs-top"><div class="rs-info" id="rs-info"></div><div class="rs-hist"><button type="button" class="ghost sm" data-a="undo" title="Bekor qilish (Ctrl+Z)" aria-label="Bekor qilish">↶ Orqaga</button><button type="button" class="ghost sm" data-a="redo" title="Qaytarish (Ctrl+Y)" aria-label="Qaytarish">↷ Oldinga</button><button type="button" class="ghost sm" data-a="reset">Asliga qaytarish</button><button type="button" class="ghost sm" data-a="cmp" aria-pressed="${cmp}">${cmp?'Solishtirishni yopish':'Oldin / keyin'}</button><label class="chip" style="cursor:pointer">Boshqa rasm<input type="file" id="rs-f" accept="image/*" hidden></label><button type="button" class="ghost sm" data-a="close">Yopish</button></div></div>
 <div class="rs-main"><div><div class="rs-stage" id="rs-stage"></div>${cmp?`<label class="rs-sl" style="margin-top:8px">Oldin ← → keyin<output id="rs-cmpo">${cmpPos} %</output><input type="range" min="0" max="100" value="${cmpPos}" data-k="cmp" aria-label="Solishtirish chegarasi"></label>`:''}<p class="rs-note" style="margin-top:6px">Klaviatura: <kbd>Ctrl</kbd>+<kbd>Z</kbd> orqaga, <kbd>Ctrl</kbd>+<kbd>Y</kbd> oldinga${st.tool=='kesish'?'; kesish sohasi tanlanganda strelkalar — surish, <kbd>Shift</kbd>+strelka — o‘lcham, <kbd>Enter</kbd> — qo‘llash':''}.</p></div>
 <div><div class="seg rs-tools" role="tablist" aria-label="Asboblar">${[['olcham','O‘lcham'],['kesish','Kesish'],['burish','Aylantirish'],['filtr','Filtrlar'],['matn','Matn']].map(([k,t])=>`<button type="button" role="tab" data-tool="${k}" aria-selected="${st.tool==k}" class="${st.tool==k?'on':''}">${t}</button>`).join('')}</div>
 <div class="box rs-panel" id="rs-panel" role="tabpanel"></div>
 <div class="box rs-exp" id="rs-exp" style="margin-top:14px"></div></div></div>`;
 renderPanel();renderExp();draw();info();sizeLive()}
function info(){const i=$('rs-info');if(!i||!img)return;const c=cur();const ch=c&&(c.width!=img.w||c.height!=img.h);
 i.innerHTML=`<b>${esc(img.name)}</b><span class="tag">${esc(nameOf(img.type))}</span><span class="tag">${fmtSize(img.size)}</span><span class="tag">${img.w}×${img.h}</span><span class="tag">${num(img.w*img.h/1e6,1)} MP</span><span class="tag">${esc(ratioStr(img.w,img.h))}</span>${ch?`<span class="tag acc">hozir: ${c.width}×${c.height}</span>`:''}${hi>0?`<span class="tag">${hi} ta amal</span>`:''}`;
 const u=el.querySelector('[data-a=undo]'),r=el.querySelector('[data-a=redo]');if(u)u.disabled=hi<=0;if(r)r.disabled=hi>=hist.length-1}
function slider(k,lab,min,max,v,unit,step){return`<label class="rs-sl">${lab}<output id="rs-o-${k}">${v}${unit||''}</output><input type="range" min="${min}" max="${max}" step="${step||1}" value="${v}" data-k="${k}" aria-label="${esc(lab)}"></label>`}
function renderPanel(){const p=$('rs-panel');if(!p||!img)return;const c=cur();const W=c.width,H=c.height,t=st.tool;
 $$('#rasm .rs-tools [role=tab]').forEach(b=>{const on=b.dataset.tool==t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
 if(t=='olcham'){const rs=st.rs;const d=fitDims(W,H,rs);
  p.innerHTML=`<div class="seg" role="radiogroup" aria-label="Birlik">${[['px','Piksel'],['pct','Foiz']].map(([k,x])=>`<button type="button" role="radio" aria-checked="${rs.u==k}" class="${rs.u==k?'on':''}" data-ru="${k}">${x}</button>`).join('')}</div>
  ${rs.u=='px'?`<div class="rs-dim"><label class="f">Eni (px)<input type="number" min="1" max="20000" id="rs-w" data-k="w" value="${rs.w||W}" inputmode="numeric"></label><button type="button" class="ghost rs-lock${rs.keep?' on':''}" data-a="keep" aria-pressed="${rs.keep}" title="Nisbatni saqlash" aria-label="Nisbatni saqlash">${rs.keep?'🔗':'⊘'}</button><label class="f">Bo‘yi (px)<input type="number" min="1" max="20000" id="rs-h" data-k="h" value="${rs.h||H}" inputmode="numeric"></label></div>`
  :slider('pct','Foiz',1,200,rs.pct,' %')}
  <p class="rs-note" id="rs-rsn">Natija: <b>${d.w}×${d.h}</b> px${d.w>W||d.h>H?' — kattalashtirish sifatni oshirmaydi':''}</p>
  <div class="row tight"><button type="button" data-a="resize">O‘lchamni o‘zgartirish</button></div>
  <h4 style="margin:6px 0 0">Tayyor o‘lchamlar</h4><div class="chips">${PRESETS.map((x,i)=>`<button type="button" class="chip" data-pre="${i}" title="${x[3]=='cover'?'Markazdan kesib to‘ldiradi':x[3]=='fit'?'Ichiga sig‘diradi, kattalashtirmaydi':x[3]=='pad'?'Oq varaq o‘rtasiga joylaydi':'Eni bo‘yicha'}">${esc(x[0])}</button>`).join('')}</div>`;return}
 if(t=='kesish'){if(!crop)crop=cropInit(W,H,aspOf(st.asp,W,H));
  p.innerHTML=`<div class="chips" role="radiogroup" aria-label="Nisbat">${ASPECTS.map(([k,x])=>`<button type="button" class="chip${st.asp==k?' on':''}" role="radio" aria-checked="${st.asp==k}" data-asp="${k}">${x}</button>`).join('')}</div>
  <div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${[['x','X'],['y','Y'],['w','Eni'],['h','Bo‘yi']].map(([k,x])=>`<label class="f">${x}<input type="number" class="sm" style="width:100%" data-cr="${k}" id="rs-c${k}" value="${crop[k]}" min="0"></label>`).join('')}</div>
  <p class="rs-note">Ramkani suring yoki burchaklaridan torting. Natija: <b id="rs-cres">${crop.w}×${crop.h}</b> px</p>
  <div class="row tight"><button type="button" data-a="crop">Kesish</button><button type="button" class="ghost" data-a="cropall">Hammasini belgilash</button></div>`;return}
 if(t=='burish'){const r=st.rot;p.innerHTML=`<div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:6px"><button type="button" class="ghost" data-rot="-90">↺ 90° chapga</button><button type="button" class="ghost" data-rot="90">↻ 90° o‘ngga</button><button type="button" class="ghost" data-rot="180">180°</button><button type="button" class="ghost" data-flip="h">⇋ Ko‘zgu (gorizontal)</button><button type="button" class="ghost" data-flip="v" style="grid-column:1/-1">⇵ Ko‘zgu (vertikal)</button></div>
  <h4 style="margin:6px 0 0">Aniq burchak (ufqni to‘g‘rilash)</h4>${slider('fine','Burchak',-45,45,r.fine,'°',0.5)}
  <label class="ck"><input type="checkbox" data-k="rcrop" ${r.crop?'checked':''}> Burchaklarni kesib tashlash (bo‘sh joy qolmasin)</label>
  ${r.crop?'':`<div class="seg" role="radiogroup" aria-label="Fon">${[['white','Oq fon'],['black','Qora fon'],['none','Shaffof']].map(([k,x])=>`<button type="button" role="radio" aria-checked="${r.bg==k}" class="${r.bg==k?'on':''}" data-rbg="${k}">${x}</button>`).join('')}</div>`}
  <div class="row tight"><button type="button" data-a="fine" ${r.fine?'':'disabled'}>Qo‘llash</button><button type="button" class="ghost" data-a="fine0">0°</button></div>`;return}
 if(t=='filtr'){const f=st.flt;p.innerHTML=`<div class="chips">${FPRE.map((x,i)=>`<button type="button" class="chip" data-fp="${i}">${esc(x[0])}</button>`).join('')}</div>
  ${slider('b','Yorqinlik',0,200,f.b,' %')}${slider('c','Kontrast',0,200,f.c,' %')}${slider('s','To‘yinganlik',0,300,f.s,' %')}${slider('g','Oq-qora',0,100,f.g,' %')}${slider('se','Sepiya',0,100,f.se,' %')}${slider('bl','Xiralik',0,30,f.bl,'')}
  <div class="row tight"><button type="button" data-a="flt" ${isDefF(f)?'disabled':''}>Qo‘llash</button><button type="button" class="ghost" data-a="flt0">Tiklash</button></div>${FSUP()?'':'<p class="rs-note">Bu brauzerda filtrlar sekinroq usulda hisoblanadi.</p>'}`;return}
 if(t=='matn'){const w=st.wm;p.innerHTML=`<label class="f">Matn yoki suv belgisi<input id="rs-wt" data-k="wt" value="${esc(w.t)}" maxlength="120" placeholder="© Ismingiz yoki sayt nomi"></label>
  <div class="row" style="align-items:flex-start"><div><div class="muted tiny" style="margin-bottom:4px">Joylashuv</div><div class="rs-pos" role="radiogroup" aria-label="Joylashuv">${WPOS.map(([k,x])=>`<button type="button" role="radio" aria-checked="${w.pos==k}" class="${w.pos==k?'on':''}" data-wp="${k}" title="${x}" aria-label="${x}">${{tl:'↖',tc:'↑',tr:'↗',ml:'←',mc:'•',mr:'→',bl:'↙',bc:'↓',br:'↘'}[k]}</button>`).join('')}</div><button type="button" class="chip${w.pos=='tile'?' on':''}" data-wp="tile" style="margin-top:6px" aria-pressed="${w.pos=='tile'}">Takroriy (diagonal)</button></div>
  <div class="stack grow" style="min-width:150px"><label class="f">Rang<span class="row tight"><input type="color" data-k="wcol" value="${esc(w.col)}" aria-label="Matn rangi">${['#ffffff','#000000','#ff4f00','#ffd400'].map(c=>`<button type="button" class="ghost sm" data-wc="${c}" style="min-width:36px;padding:0;background:${c};border:1px solid var(--line)" aria-label="${c}"></button>`).join('')}</span></label>
  <label class="ck"><input type="checkbox" data-k="wsh" ${w.sh?'checked':''}> Soya</label><label class="ck"><input type="checkbox" data-k="wb" ${w.bold?'checked':''}> Qalin</label></div></div>
  ${slider('wop','Shaffoflik (ko‘rinish)',5,100,w.op,' %')}${slider('wsz','O‘lcham',1,30,w.sz,' %')}
  <div class="row tight"><button type="button" data-a="wm" ${String(w.t).trim()?'':'disabled'}>Rasmga qo‘shish</button><button type="button" class="ghost sm" data-wt2="© ${new Date().getFullYear()}">© yil</button><button type="button" class="ghost sm" data-wt2="${esc(today())}">Bugungi sana</button></div>`;return}}
function renderExp(){const e=$('rs-exp');if(!e||!img)return;const wp=webpOk();const lossy=st.fmt!='image/png';
 e.innerHTML=`<h3>Saqlash, format va siqish</h3><div class="seg" role="radiogroup" aria-label="Format">${MIMES.map(([m,n])=>`<button type="button" role="radio" aria-checked="${st.fmt==m}" class="${st.fmt==m?'on':''}" data-fmt="${m}" ${m=='image/webp'&&!wp?'disabled title="Bu brauzer WebP yarata olmaydi"':''}>${n}</button>`).join('')}</div>
 ${lossy?slider('q','Sifat',5,100,st.q,' %'):'<p class="rs-note" style="margin:8px 0">PNG sifatni yo‘qotmaydi; hajmni faqat o‘lcham kamaytiradi. Shaffoflik saqlanadi.</p>'}
 <div class="rs-size" aria-live="polite"><b id="rs-osz">…</b><span class="muted small" id="rs-osd"></span></div>
 <div class="row tight" style="margin-top:8px"><label class="f" style="flex:1 1 120px">Maqsadli hajm, KB<input type="number" min="5" max="50000" id="rs-tkb" data-k="tkb" value="${st.tkb}" inputmode="numeric"></label><button type="button" class="ghost" data-a="target" style="align-self:flex-end">${lossy?'Sifatni topish':'O‘lchamni topish'}</button></div>
 <div class="chips">${[50,100,200,500,1000].map(k=>`<button type="button" class="chip" data-tk="${k}">${k<1000?k+' KB':'1 MB'}</button>`).join('')}</div>
 <div class="row tight" style="margin-top:6px"><button type="button" data-a="dl">Yuklab olish</button><button type="button" class="ghost" data-a="cpimg">Nusxa olish</button><button type="button" class="ghost" data-a="share">Ulashish</button></div>
 <div class="rs-out" id="rs-dlo"></div>
 <p class="rs-note">Hammasi brauzerda bajariladi — rasm hech qayerga yuborilmaydi. Ba’zi muhitlar yuklab olishni bloklashi mumkin: unda «Nusxa olish», «Ulashish» yoki chiqqan rasm ustida bosib turib saqlang.</p>`}

/* ================= sahna ================= */
function draw(){const sg=$('rs-stage');if(!sg||!img)return;const c=cur();if(!c)return;const p=preview();const W=c.width,H=c.height,k=p.width/W;
 if(cmp){sg.innerHTML=`<div class="rs-cmp" id="rs-cmpw"><canvas id="rs-cv"></canvas><canvas class="a" id="rs-cva" aria-hidden="true"></canvas><span class="ln" id="rs-cln"></span><span class="lb" style="left:8px">Oldin</span><span class="lb" style="right:8px">Keyin</span></div>`;
  const cv=$('rs-cv'),ca=$('rs-cva');if(!cv||!cv.getContext)return;cv.width=p.width;cv.height=p.height;cv.getContext('2d').drawImage(p,0,0);
  const o=img.orig,ko=Math.min(1,1400/Math.max(o.width,o.height));ca.width=Math.round(o.width*ko);ca.height=Math.round(o.height*ko);g2(ca).drawImage(o,0,0,ca.width,ca.height);cmpSet();return}
 sg.innerHTML=`<div class="rs-cvw" id="rs-cvw"><canvas id="rs-cv" role="img" aria-label="Rasm ko‘rinishi"></canvas>${st.tool=='kesish'?`<div class="rs-crop" id="rs-crop" tabindex="0" role="group" aria-label="Kesish sohasi: strelkalar bilan suring, Shift bilan o‘lchamini o‘zgartiring" data-h="move">${['nw','n','ne','e','se','s','sw','w'].map(h=>`<i data-h="${h}"></i>`).join('')}<span class="rs-cdim" id="rs-cdim"></span></div>`:''}</div>`;
 const cv=$('rs-cv');if(!cv||!cv.getContext)return;let out=p;
 if(st.tool=='filtr'&&!isDefF(st.flt))out=applyFilter(p,st.flt,W,H);
 else if(st.tool=='burish'&&st.rot.fine)out=rotated(p,st.rot.fine,false,false,st.rot.bg,st.rot.crop);
 if(st.tool=='matn'&&String(st.wm.t).trim()){const t=mk(p.width,p.height);t.getContext('2d').drawImage(p,0,0);drawWm(t,W*k,H*k,st.wm,1);out=t}
 cv.width=out.width;cv.height=out.height;cv.getContext('2d').drawImage(out,0,0);
 if(st.tool=='kesish')cropBox()}
function cmpSet(){const cv=$('rs-cv'),l=$('rs-cln');if(cv&&cv.style)cv.style.clipPath=`inset(0 0 0 ${cmpPos}%)`;if(l&&l.style)l.style.left=cmpPos+'%'}
function cropBox(){const b=$('rs-crop'),c=cur();if(!b||!crop||!c||!b.style)return;const W=c.width,H=c.height;
 b.style.left=crop.x/W*100+'%';b.style.top=crop.y/H*100+'%';b.style.width=crop.w/W*100+'%';b.style.height=crop.h/H*100+'%';
 const d=$('rs-cdim');if(d)d.textContent=crop.w+'×'+crop.h;['x','y','w','h'].forEach(k=>{const i=$('rs-c'+k);if(i&&document.activeElement!==i)i.value=crop[k]});const r=$('rs-cres');if(r)r.textContent=crop.w+'×'+crop.h}
let drag=null;
function onPDown(e){const h=e.target&&e.target.closest&&e.target.closest('#rs-crop [data-h], #rs-crop');if(!h||!crop)return;const w=$('rs-cvw');if(!w)return;e.preventDefault();
 const r=w.getBoundingClientRect();drag={h:h.dataset.h||'move',x:e.clientX,y:e.clientY,r0:Object.assign({},crop),k:cur().width/(r.width||1),id:e.pointerId};try{h.setPointerCapture&&h.setPointerCapture(e.pointerId)}catch(_){}}
function onPMove(e){if(!drag)return;e.preventDefault();const c=cur();crop=cropDrag(drag.r0,drag.h,(e.clientX-drag.x)*drag.k,(e.clientY-drag.y)*drag.k,c.width,c.height,aspOf(st.asp,c.width,c.height),16);cropBox()}
function onPUp(){drag=null}

/* ================= amallar ================= */
async function openFile(f,label){if(!f)return;if(f.type&&!/^image\//.test(f.type)){toast('Bu rasm fayli emas');return}
 if(f.size>80*1048576){toast('Fayl juda katta (80 MB gacha)');return}
 let r;try{r=await fileCanvas(f)}catch(e){toast(/heic|heif/i.test(f.type+f.name)?'HEIC formatini bu brauzer ocha olmaydi — telefonda JPEG qilib yuboring':'Rasmni ochib bo‘lmadi — fayl buzilgan yoki format qo‘llanmaydi');return}
 img={name:f.name&&f.name!='image.png'?f.name:(label||'rasm')+'-'+today()+'.'+(extFor(f.type)||'png'),type:f.type||'image/png',size:f.size,orig:r.c,w:r.c.width,h:r.c.height};
 hist=[r.c];r.c._l='ochildi';hi=0;pv=null;crop=null;cmp=false;exp=null;st.rs.w=r.c.width;st.rs.h=r.c.height;st.flt=Object.assign({},FDEF);st.rot.fine=0;
 if(f.type=='image/png'&&st.fmt=='image/jpeg'){/* PNG uchun formatni o‘zgartirmaymiz — foydalanuvchi tanlaydi */}
 render();toast(r.scaled?'Rasm juda katta edi — xotira uchun '+r.c.width+'×'+r.c.height+' gacha kichraytirildi':'Rasm ochildi: '+r.c.width+'×'+r.c.height)}
function doResize(plan,label){const c=cur();if(!c)return;let o;
 if(plan){o=mk(plan.cw,plan.ch);const g=g2(o);if(plan.bg){g.fillStyle=plan.bg;g.fillRect(0,0,o.width,o.height)}const s=scaleTo(c,plan.dw,plan.dh,plan.sx,plan.sy,plan.sw,plan.sh);g.drawImage(s,plan.dx,plan.dy)}
 else{const d=fitDims(c.width,c.height,st.rs);if(d.w*d.h>MAXPX){toast('Juda katta o‘lcham — '+Math.round(MAXPX/1e6)+' MP gacha');return}if(d.w==c.width&&d.h==c.height){toast('O‘lcham o‘zgarmadi');return}o=scaleTo(c,d.w,d.h)}
 push(o,label||'o‘lcham '+o.width+'×'+o.height);toast('Yangi o‘lcham: '+o.width+'×'+o.height)}
function doCrop(){const c=cur();if(!c||!crop)return;if(crop.x==0&&crop.y==0&&crop.w==c.width&&crop.h==c.height){toast('Butun rasm belgilangan — ramkani torting');return}
 const o=mk(crop.w,crop.h);o.getContext('2d').drawImage(c,crop.x,crop.y,crop.w,crop.h,0,0,crop.w,crop.h);push(o,'kesish '+crop.w+'×'+crop.h);toast('Kesildi: '+o.width+'×'+o.height)}
function doRot(deg,fh,fv,label){const c=cur();if(!c)return;push(rotated(c,deg,fh,fv,'none',false),label)}
function doFine(){const c=cur();if(!c||!st.rot.fine)return;const o=rotated(c,st.rot.fine,false,false,st.rot.bg,st.rot.crop);st.rot.fine=0;push(o,'burish')}
function doFilter(){const c=cur();if(!c||isDefF(st.flt))return;const o=applyFilter(c,st.flt,c.width,c.height);st.flt=Object.assign({},FDEF);push(o,'filtr')}
function doWm(){const c=cur();if(!c||!String(st.wm.t).trim())return;const o=mk(c.width,c.height);o.getContext('2d').drawImage(c,0,0);drawWm(o,c.width,c.height,st.wm,1);push(o,'matn');toast('Matn qo‘shildi')}

/* ================= eksport ================= */
const expKey=()=>hi+'|'+(hist.length)+'|'+st.fmt+'|'+st.q+'|'+(cur()?cur().width+'x'+cur().height:'');
async function getOut(){const k=expKey();if(exp&&exp.k==k)return exp;const c=cur();if(!c)return null;const b=await encode(c,st.fmt,st.q/100);if(!b)return null;exp={k,b};return exp}
const sizeLive=debounce(async()=>{const o=$('rs-osz');if(!o||!img)return;const my=++sizeSeq;o.textContent='…';const r=await getOut();if(my!=sizeSeq)return;const d=$('rs-osd');
 if(!r){o.textContent='—';if(d)d.textContent='Bu brauzer rasmni kodlay olmadi';return}
 o.textContent=fmtSize(r.b.size);const dp=pctDelta(img.size,r.b.size);if(d)d.textContent=`asl fayl: ${fmtSize(img.size)} · ${dp<=0?'−'+Math.abs(dp):'+'+dp} %`+(r.b.type&&r.b.type!=st.fmt?' · brauzer '+nameOf(r.b.type)+' berdi':'')},350);
function countExp(r){if(counted[r.k])return;counted[r.k]=1;st.stats.n=(st.stats.n||0)+1;st.stats.saved=(st.stats.saved||0)+Math.max(0,img.size-r.b.size);save()}
async function doDl(){const r=await getOut();if(!r){toast('Kodlab bo‘lmadi');return}countExp(r);const name=outName(img.name,r.b.type||st.fmt,'tahrir');
 if(r.u)freeUrl(r.u);r.u=mkUrl(r.b);const box=$('rs-dlo');
 if(box)box.innerHTML=`<img src="${r.u}" alt="Tayyor rasm"><div class="row tight"><a class="btn" href="${r.u}" download="${esc(name)}">${esc(name)} · ${fmtSize(r.b.size)}</a></div><p class="rs-note">Yuklab olish boshlanmasa — havolani bosing yoki rasm ustida bosib turib «Saqlash»ni tanlang.</p>`;
 try{const a=document.createElement('a');a.href=r.u;a.download=name;a.rel='noopener';document.body.appendChild(a);a.click();a.remove()}catch(e){}
 toast('Tayyor: '+fmtSize(r.b.size))}
async function doCopy(btn){const c=cur();if(!c)return;try{if(!navigator.clipboard||!navigator.clipboard.write||typeof ClipboardItem=='undefined')throw new Error('no');
  const p=encode(c,'image/png',1);await navigator.clipboard.write([new ClipboardItem({'image/png':p.then(b=>{if(!b)throw new Error('enc');return b})})]);
  if(btn){btn.textContent='Nusxa olindi';setTimeout(()=>{btn.textContent='Nusxa olish'},1500)}toast('Rasm nusxalandi (PNG) — endi istalgan joyga joylang')}
 catch(e){toast('Bu brauzer rasmni nusxalashga ruxsat bermadi — «Yuklab olish» yoki «Ulashish»ni sinang')}}
async function doShare(){const r=await getOut();if(!r)return;const name=outName(img.name,r.b.type||st.fmt,'tahrir');
 try{const f=new File([r.b],name,{type:r.b.type||st.fmt});if(!navigator.canShare||!navigator.canShare({files:[f]}))throw new Error('no');countExp(r);await navigator.share({files:[f],title:name})}
 catch(e){if(e&&e.name=='AbortError')return;toast('Ulashish bu qurilmada ishlamaydi — «Yuklab olish»dan foydalaning')}}
async function doTarget(btn){const c=cur();if(!c)return;const T=Math.max(5,+st.tkb||200)*1024;const lossy=st.fmt!='image/png';const o=btn&&btn.textContent;if(btn){btn.disabled=true;btn.textContent='Qidirilmoqda…'}
 const cache={};const encS=async(sc,q)=>{const key=sc.toFixed(4)+'|'+q.toFixed(4);if(cache[key])return cache[key];const cv=sc<1?scaleTo(c,Math.max(1,Math.round(c.width*sc)),Math.max(1,Math.round(c.height*sc))):c;const b=await encode(cv,st.fmt,q);const z=b?b.size:Infinity;cache[key]=z;return z};
 let r;try{r=await fitTarget(encS,T,{lossy,min:0.05,max:0.95,it:7})}catch(e){r=null}
 if(btn){btn.disabled=false;btn.textContent=o}
 if(!r||!isFinite(r.size)){toast('Hisoblab bo‘lmadi');return}
 if(r.scale<1){const w=Math.max(1,Math.round(c.width*r.scale)),h=Math.max(1,Math.round(c.height*r.scale));push(scaleTo(c,w,h),'hajm uchun '+w+'×'+h)}
 if(lossy)st.q=clamp(Math.floor(r.q*100),5,100);save();renderExp();exp=null;sizeLive();
 toast(r.ok?(r.scale<1?'O‘lcham '+Math.round(r.scale*100)+' % ga kichraytirildi va ':'')+(lossy?'sifat '+st.q+' % tanlandi':'tayyor')+' — ≈ '+fmtSize(r.size):'Maqsadga yetib bo‘lmadi — eng kichigi ≈ '+fmtSize(r.size))}

/* ================= paket rejimi ================= */
function vBatch(){const b=st.bt;return`<div class="grid g2"><div class="box stack"><h3 style="margin:0">Ko‘p rasmni bir yo‘la kichraytirish</h3>
 <div class="rs-drop" id="rs-drop" style="padding:18px 12px"><span>Rasmlarni shu yerga tashlang yoki <kbd>Ctrl</kbd>+<kbd>V</kbd></span><label class="rs-pick">Rasmlar tanlash<input type="file" id="rs-bf" accept="image/*" multiple hidden></label></div>
 <div class="seg" role="radiogroup" aria-label="O‘lcham usuli">${[['max','Eng uzun tomon'],['pct','Foiz'],['orig','O‘zgartirmaslik']].map(([k,t])=>`<button type="button" role="radio" aria-checked="${b.m==k}" class="${b.m==k?'on':''}" data-bm="${k}">${t}</button>`).join('')}</div>
 ${b.m=='max'?`<div class="chips">${[640,1080,1280,1600,1920,2560].map(v=>`<button type="button" class="chip${+b.max==v?' on':''}" data-bmax="${v}">${v} px</button>`).join('')}</div><label class="f">Eng uzun tomon, px<input type="number" min="16" max="10000" data-k="bmax" value="${b.max}"></label>`:b.m=='pct'?slider('bpct','Foiz',5,100,b.pct,' %'):''}
 <label class="f">Format<select data-k="bfmt">${[['auto','Asl formatda'],['image/jpeg','JPEG'],['image/webp','WebP'],['image/png','PNG']].map(([k,t])=>`<option value="${k}"${b.fmt==k?' selected':''}${k=='image/webp'&&!webpOk()?' disabled':''}>${t}</option>`).join('')}</select></label>
 ${slider('bq','Sifat (JPEG/WebP)',5,100,b.q,' %')}
 <div class="row tight"><button type="button" data-a="brun" ${batch.length&&!bBusy?'':'disabled'}>${bBusy?'Ishlanmoqda…':'Hammasini qayta ishlash'}</button><button type="button" class="ghost" data-a="bdl" ${batch.some(x=>x.out)?'':'disabled'}>Hammasini yuklash</button><button type="button" class="ghost" data-a="bclr" ${batch.length?'':'disabled'}>Tozalash</button></div></div>
 <div class="stack"><div class="row between"><h3 style="margin:0">Ro‘yxat</h3><span class="muted small" id="rs-bsum"></span></div><ul class="rs-bl" id="rs-bl"></ul></div></div>`}
function bList(){const l=$('rs-bl');if(!l)return;
 if(!batch.length){l.innerHTML='<li style="display:block" class="empty">Hali rasm qo‘shilmagan</li>';const s=$('rs-bsum');if(s)s.textContent='';return}
 l.innerHTML=batch.map(x=>{const o=x.out;const dp=o?pctDelta(x.size,o.b.size):0;
  return`<li><span>${o&&o.u?`<img src="${o.u}" alt="">`:'<span class="ph"></span>'}</span><div style="min-width:0"><div class="nm">${esc(x.name)}</div><div class="mt">${x.w?x.w+'×'+x.h+' · ':''}${fmtSize(x.size)}${o?` → <b>${o.w}×${o.h} · ${fmtSize(o.b.size)}</b> ${o.same?' <span class="muted">(asl fayl qoldi — kichraytirib bo‘lmadi)</span>':` <span class="${dp<=0?'ok':'bad'}">${dp<=0?'−'+Math.abs(dp):'+'+dp} %</span>`}`:x.err?` · <span class="bad">${esc(x.err)}</span>`:x.busy?' · ishlanmoqda…':' · navbatda'}</div></div><div class="row tight">${o&&o.u?`<a href="${o.u}" download="${esc(o.name)}">Yuklash</a>`:''}<button type="button" class="x" data-bx="${x.id}" aria-label="Ro‘yxatdan olib tashlash">×</button></div></li>`}).join('');
 const done=batch.filter(x=>x.out),a=done.reduce((s,x)=>s+x.size,0),b=done.reduce((s,x)=>s+x.out.b.size,0);const s=$('rs-bsum');if(s)s.textContent=batch.length+' ta rasm'+(done.length?' · '+fmtSize(a)+' → '+fmtSize(b)+' (−'+Math.max(0,100-Math.round(b/(a||1)*100))+' %)':'')}
let bid=0;
function addBatch(files){const fs=Array.from(files||[]).filter(f=>!f.type||/^image\//.test(f.type));if(!fs.length){toast('Rasm topilmadi');return}
 fs.slice(0,60).forEach(f=>batch.push({id:++bid,f,name:f.name&&f.name!='image.png'?f.name:'joylangan-'+bid+'.png',size:f.size,type:f.type}));if(fs.length>60)toast('Bir martada 60 tagacha rasm');
 render();toast(fs.length+' ta rasm qo‘shildi')}
async function runBatch(){if(bBusy)return;bBusy=true;render();let ok=0,saved=0;
 for(const x of batch){if(!vis)break;x.busy=true;x.err='';bList();
  try{const r=await fileCanvas(x.f);x.w=r.w;x.h=r.h;const d=batchDims(r.c.width,r.c.height,st.bt);const cv=d.w==r.c.width&&d.h==r.c.height?r.c:scaleTo(r.c,d.w,d.h);
   let fmt=st.bt.fmt=='auto'?(/^image\/(jpeg|png|webp)$/.test(x.type)?x.type:'image/jpeg'):st.bt.fmt;if(fmt=='image/webp'&&!webpOk())fmt='image/jpeg';
   let b=await encode(cv,fmt,st.bt.q/100);if(!b)throw new Error('kodlash');let same=false;if(b.size>=x.size&&cv===r.c&&fmt==x.type&&x.f instanceof Blob){b=x.f;same=true}
   if(x.out)freeUrl(x.out.u);x.out={b,u:mkUrl(b),w:cv.width,h:cv.height,same,name:same?x.name:outName(x.name,b.type||fmt,'kichik')};ok++;saved+=Math.max(0,x.size-b.size)}
  catch(e){x.err='ochib bo‘lmadi'}x.busy=false;bList()}
 bBusy=false;st.stats.n=(st.stats.n||0)+ok;st.stats.saved=(st.stats.saved||0)+saved;st.stats.b=(st.stats.b||0)+ok;save();render();if(ok)toast(ok+' ta rasm tayyor · '+fmtSize(saved)+' tejaldi')}
function dlAll(){const L=batch.filter(x=>x.out&&x.out.u);L.forEach((x,i)=>setTimeout(()=>{try{const a=document.createElement('a');a.href=x.out.u;a.download=x.out.name;document.body.appendChild(a);a.click();a.remove()}catch(e){}},i*350));toast(L.length+' ta fayl yuklanmoqda — brauzer ruxsat so‘rashi mumkin')}

/* ================= hodisalar ================= */
async function onClick(e){const t=e.target;if(!t||!t.closest)return;
 const md=t.closest('[data-mode]');if(md){st.mode=md.dataset.mode;save();render();return}
 const tl=t.closest('[data-tool]');if(tl){if(st.tool!=tl.dataset.tool){st.tool=tl.dataset.tool;crop=null;save();renderPanel();draw()}return}
 const ru=t.closest('[data-ru]');if(ru){st.rs.u=ru.dataset.ru;save();renderPanel();return}
 const pr=t.closest('[data-pre]');if(pr){const p=PRESETS[+pr.dataset.pre],c=cur();if(c)doResize(presetPlan(c.width,c.height,p),p[0]);return}
 const as=t.closest('[data-asp]');if(as){st.asp=as.dataset.asp;const c=cur();crop=cropInit(c.width,c.height,aspOf(st.asp,c.width,c.height));save();renderPanel();draw();return}
 const ro=t.closest('[data-rot]');if(ro){const d=+ro.dataset.rot;doRot(d,false,false,d==180?'180°':d>0?'90° o‘ngga':'90° chapga');return}
 const fl=t.closest('[data-flip]');if(fl){doRot(0,fl.dataset.flip=='h',fl.dataset.flip=='v','ko‘zgu');return}
 const rb=t.closest('[data-rbg]');if(rb){st.rot.bg=rb.dataset.rbg;save();renderPanel();draw();return}
 const fp=t.closest('[data-fp]');if(fp){st.flt=Object.assign({},FDEF,FPRE[+fp.dataset.fp][1]);renderPanel();draw();return}
 const wp=t.closest('[data-wp]');if(wp){st.wm.pos=wp.dataset.wp;saveD();renderPanel();draw();return}
 const wc=t.closest('[data-wc]');if(wc){st.wm.col=wc.dataset.wc;saveD();renderPanel();draw();return}
 const w2=t.closest('[data-wt2]');if(w2){st.wm.t=w2.dataset.wt2;saveD();renderPanel();draw();return}
 const fm=t.closest('[data-fmt]');if(fm){st.fmt=fm.dataset.fmt;save();renderExp();sizeLive();return}
 const tk=t.closest('[data-tk]');if(tk){st.tkb=+tk.dataset.tk;save();const i=$('rs-tkb');if(i)i.value=st.tkb;doTarget(el.querySelector('[data-a=target]'));return}
 const bm=t.closest('[data-bm]');if(bm){st.bt.m=bm.dataset.bm;save();render();return}
 const bx=t.closest('[data-bmax]');if(bx){st.bt.max=+bx.dataset.bmax;save();render();return}
 const bxx=t.closest('[data-bx]');if(bxx){const i=batch.findIndex(x=>x.id==+bxx.dataset.bx);if(i>=0){if(batch[i].out)freeUrl(batch[i].out.u);batch.splice(i,1)}render();return}
 const b=t.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 if(a=='undo')undo();else if(a=='redo')redo();
 else if(a=='reset'){if(hi>0){push(img.orig,'asliga qaytarish');toast('Asl rasm tiklandi (Ctrl+Z bilan qaytarish mumkin)')}}
 else if(a=='cmp'){cmp=!cmp;render()}
 else if(a=='close'){clearImg();render()}
 else if(a=='keep'){st.rs.keep=!st.rs.keep;if(st.rs.keep){const c=cur();const d=fitDims(c.width,c.height,st.rs);st.rs.w=d.w;st.rs.h=d.h}save();renderPanel()}
 else if(a=='resize')doResize();
 else if(a=='crop')doCrop();
 else if(a=='cropall'){const c=cur();st.asp='free';crop={x:0,y:0,w:c.width,h:c.height};renderPanel();draw()}
 else if(a=='fine')doFine();
 else if(a=='fine0'){st.rot.fine=0;renderPanel();draw()}
 else if(a=='flt')doFilter();
 else if(a=='flt0'){st.flt=Object.assign({},FDEF);renderPanel();draw()}
 else if(a=='wm')doWm();
 else if(a=='dl')doDl();else if(a=='cpimg')doCopy(b);else if(a=='share')doShare();else if(a=='target')doTarget(b);
 else if(a=='brun')runBatch();else if(a=='bdl')dlAll();
 else if(a=='bclr'){batch.forEach(x=>{if(x.out)freeUrl(x.out.u)});batch=[];render()}}
const drawD=debounce(draw,60);
function onInput(e){const t=e.target;if(!t||!t.dataset)return;const k=t.dataset.k;const v=t.value;
 if(t.dataset.cr){const c=cur();if(!c||!crop)return;const n=Math.round(+v);if(!isFinite(n))return;const r=Object.assign({},crop,{[t.dataset.cr]:n});const A=aspOf(st.asp,c.width,c.height);if(A){if(t.dataset.cr=='w')r.h=r.w/A;if(t.dataset.cr=='h')r.w=r.h*A}crop=fixR(r,c.width,c.height);cropBox();return}
 if(!k)return;const out=x=>{const o=$('rs-o-'+k);if(o)o.textContent=x};
 if(k=='w'||k=='h'){const c=cur();st.rs[k]=Math.round(+v)||0;st.rs.last=k;if(st.rs.keep&&c){const d=fitDims(c.width,c.height,st.rs);const other=$(k=='w'?'rs-h':'rs-w');if(k=='w'){st.rs.h=d.h;if(other)other.value=d.h}else{st.rs.w=d.w;if(other)other.value=d.w}}rsNote();saveD();return}
 if(k=='pct'){st.rs.pct=+v;out(v+' %');rsNote();saveD();return}
 if(k=='cmp'){cmpPos=+v;out(v+' %');cmpSet();return}
 if(k in FDEF){st.flt[k]=+v;out(v+(k=='bl'?'':' %'));const ap=el.querySelector('[data-a=flt]');if(ap)ap.disabled=isDefF(st.flt);drawD();return}
 if(k=='fine'){st.rot.fine=+v;out(v+'°');const ap=el.querySelector('[data-a=fine]');if(ap)ap.disabled=!st.rot.fine;drawD();return}
 if(k=='wt'){st.wm.t=v;const ap=el.querySelector('[data-a=wm]');if(ap)ap.disabled=!v.trim();saveD();drawD();return}
 if(k=='wop'){st.wm.op=+v;out(v+' %');saveD();drawD();return}
 if(k=='wsz'){st.wm.sz=+v;out(v+' %');saveD();drawD();return}
 if(k=='wcol'){st.wm.col=v;saveD();drawD();return}
 if(k=='q'){st.q=+v;out(v+' %');saveD();sizeLive();return}
 if(k=='tkb'){st.tkb=Math.max(1,Math.round(+v)||0);saveD();return}
 if(k=='bmax'){st.bt.max=clamp(Math.round(+v)||1600,16,10000);saveD();return}
 if(k=='bpct'){st.bt.pct=+v;out(v+' %');saveD();return}
 if(k=='bq'){st.bt.q=+v;out(v+' %');saveD();return}}
function rsNote(){const n=$('rs-rsn'),c=cur();if(!n||!c)return;const d=fitDims(c.width,c.height,st.rs);n.innerHTML=`Natija: <b>${d.w}×${d.h}</b> px${d.w>c.width||d.h>c.height?' — kattalashtirish sifatni oshirmaydi':''}`}
function onChangeEv(e){const t=e.target;if(!t)return;
 if(t.id=='rs-f'){const f=t.files&&t.files[0];t.value='';openFile(f);return}
 if(t.id=='rs-bf'){const f=t.files;addBatch(f);t.value='';return}
 const k=t.dataset&&t.dataset.k;
 if(k=='rcrop'){st.rot.crop=t.checked;save();renderPanel();draw();return}
 if(k=='wsh'){st.wm.sh=t.checked;saveD();draw();return}if(k=='wb'){st.wm.bold=t.checked;saveD();draw();return}
 if(k=='bfmt'){st.bt.fmt=t.value;save();return}
 if(k=='tkb'){st.tkb=clamp(Math.round(+t.value)||200,5,50000);save();return}}
function onDrop(e){const z=e.target&&e.target.closest&&e.target.closest('#rasm');if(!z)return;const dz=$('rs-drop');
 if(e.type=='dragover'||e.type=='dragenter'){e.preventDefault();if(dz&&dz.classList)dz.classList.add('on');return}
 if(e.type=='dragleave'){if(dz&&dz.classList&&(!e.relatedTarget||!el.contains(e.relatedTarget)))dz.classList.remove('on');return}
 if(e.type=='drop'){e.preventDefault();if(dz&&dz.classList)dz.classList.remove('on');const fs=e.dataTransfer&&e.dataTransfer.files;if(!fs||!fs.length)return;if(st.mode=='batch')addBatch(fs);else openFile(fs[0])}}
function onKeyEl(e){const t=e.target;if(!t||t.id!='rs-crop'||!crop)return;const c=cur();const A=aspOf(st.asp,c.width,c.height);const step=e.altKey?1:10;
 const map={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]};
 if(map[e.key]){e.preventDefault();const[dx,dy]=map[e.key];crop=e.shiftKey?cropDrag(crop,'se',dx,dy,c.width,c.height,A,16):cropDrag(crop,'move',dx,dy,c.width,c.height,A,16);cropBox();return}
 if(e.key=='Enter'){e.preventDefault();doCrop()}}
function onPaste(e){if(!el||el.hidden||!vis||document.querySelector('.modal'))return;const dt=e.clipboardData;if(!dt)return;const fs=[];
 for(const it of Array.from(dt.items||[])){if(it.kind=='file'&&/^image\//.test(it.type)){const f=it.getAsFile();if(f)fs.push(f)}}
 if(!fs.length)for(const f of Array.from(dt.files||[]))if(/^image\//.test(f.type))fs.push(f);
 if(!fs.length)return;e.preventDefault();if(st.mode=='batch')addBatch(fs);else openFile(fs[0],'joylangan')}
function onKeyDoc(e){if(!el||el.hidden||!vis||document.querySelector('.modal'))return;const t=e.target||{};if(/INPUT|TEXTAREA|SELECT/.test(t.tagName||'')||t.isContentEditable)return;
 if((e.ctrlKey||e.metaKey)&&!e.altKey&&img&&st.mode=='one'){const k=(e.key||'').toLowerCase();if(k=='z'&&!e.shiftKey){e.preventDefault();undo()}else if(k=='y'||(k=='z'&&e.shiftKey)){e.preventDefault();redo()}}}
function clearImg(){img=null;hist=[];hi=-1;pv=null;crop=null;cmp=false;if(exp&&exp.u)freeUrl(exp.u);exp=null;counted={}}

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Rasm vositalari</h2><p class="sub">O‘lcham, siqish, kesish, aylantirish, filtrlar, suv belgisi va format — hammasi brauzerda, rasm hech qayerga yuklanmaydi.</p></div>
 <div class="seg rs-mode" role="tablist" aria-label="Rejim"><button type="button" role="tab" data-mode="one">Bitta rasm</button><button type="button" role="tab" data-mode="batch">Ko‘p rasm</button></div></div><div id="rs-body"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('input',onInput);el.addEventListener('change',onChangeEv);el.addEventListener('keydown',onKeyEl);
 el.addEventListener('pointerdown',onPDown);el.addEventListener('pointermove',onPMove);el.addEventListener('pointerup',onPUp);el.addEventListener('pointercancel',onPUp);
 ['dragover','dragenter','dragleave','drop'].forEach(ev=>el.addEventListener(ev,onDrop));
 render()}

FI.app('rasm',{
 init,
 onShow(){vis=true;document.addEventListener('paste',onPaste);document.addEventListener('keydown',onKeyDoc);
  batch.forEach(x=>{if(x.out&&!x.out.u)x.out.u=mkUrl(x.out.b)});if(el)render()},
 onHide(){vis=false;document.removeEventListener('paste',onPaste);document.removeEventListener('keydown',onKeyDoc);drag=null;
  urls.forEach(u=>{try{URL.revokeObjectURL(u)}catch(e){}});urls.clear();batch.forEach(x=>{if(x.out)x.out.u=''});if(exp)exp.u='';if(st)save()},
 summary(){const s=st||load();const z=s.stats||{};return z.n?{value:num(z.n)+' ta rasm',label:'qayta ishlandi · '+fmtSize(z.saved||0)+' tejaldi'}:{value:'Rasm',label:'O‘lcham, siqish, kesish, filtr, suv belgisi'}},
 _t:{clamp,fmtSize,gcd,ratioStr,fitDims,coverRect,presetPlan,PRESETS,ASPECTS,aspOf,cropInit,cropDrag,fixR,rotSize,rotInner,FDEF,isDefF,filterCss,blurPx,colorMatrix,pixelFilter,wmLayout,wmFont,searchQ,fitTarget,extFor,nameOf,outName,batchDims,pctDelta,load,DEF}
});
})();
