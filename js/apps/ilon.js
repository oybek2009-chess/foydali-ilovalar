/* ====== Ilon o‘yini — devorli, devorsiz, to‘siqli 10 daraja, vaqtga qarshi; bonuslar, silliq harakat, rekordlar ====== */
(function(){'use strict';
const {S,$,$$,esc,num,today,pd,fshort,toast,confirmBox,copy}=FI;
const KEY='ilon';
const TABS=[['oyin','O‘yin'],['soz','Sozlamalar'],['nat','Natijalar'],['qoida','Qoidalar']];
const SIZES=[['12','12×12',12,12],['16','16×16',16,16],['20','20×20',20,20],['26','26×26',26,26],['keng','24×16',24,16]];
const SPEEDS=[[1,'Sekin',190],[2,'O‘rta',145],[3,'Tez',110],[4,'Juda tez',85],[5,'Chaqmoq',66]];
const MULT=[1,1.25,1.5,2,2.5];
const MODES=[['devor','Devorli','Chegaraga urilsa o‘yin tugaydi'],['teleport','Devorsiz','Bir chetdan chiqib, qarshi chetdan kiradi'],['tosiq','To‘siqli','10 daraja: har birida o‘ziga xos to‘siqlar va maqsad'],['vaqt','Vaqtga qarshi','Belgilangan vaqt ichida eng ko‘p ochko']];
const FOODS={oddiy:{n:'Oddiy',p:10,g:1,d:'Uzunlik +1, 10 ochko'},tez:{n:'Tezlik',p:20,g:1,d:'Ilon bir muddat tezlashadi, 20 ochko'},sekin:{n:'Sekinlashtirish',p:5,g:1,d:'Bir muddat sekinlashadi — nafas rostlash uchun, 5 ochko'},oltin:{n:'Oltin',p:50,g:2,d:'Vaqti cheklangan: tez yeb ulguring! 50 ochko, uzunlik +2; vaqtga qarshi rejimda +5 soniya'}};
const LEVELS=['To‘rt ustun','Ko‘prik','Xoch','Yo‘laklar','Ramka','Yulduz izlari','Taroq','Ilonizi','To‘rt xona','Qal’a'];
const DIRS={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};
const OPP={U:'D',D:'U',L:'R',R:'L'};
const COLORS=[['acc','Urg‘u','--acc'],['ok','Yashil','--ok'],['info','Ko‘k','--info'],['warn','Sariq','--warn'],['c5','Binafsha','--c5']];
const OPT_DEF={size:'16',speed:2,mode:'devor',lvl:1,smooth:true,accel:true,bonus:true,grid:'shaxmat',color:'acc',dpad:'auto',swipe:true,dur:90};
const CAUSE={devor:'Devorga urildi','to‘siq':'To‘siqqa urildi','o‘zi':'O‘z dumini tishladi',vaqt:'Vaqt tugadi','to‘ldi':'Maydon to‘ldi — g‘alaba!',daraja:'Daraja bajarildi',tark:'To‘xtatildi'};

/* ---------- daraja to‘siqlari ---------- */
function levelCells(l,w,h){const s=new Set();const add=(x,y)=>{if(x>=0&&y>=0&&x<w&&y<h)s.add(y*w+x)};const hl=(y,x0,x1)=>{for(let x=x0;x<=x1;x++)add(x,y)};const vl=(x,y0,y1)=>{for(let y=y0;y<=y1;y++)add(x,y)};
 const cx=w>>1,cy=h>>1,q1=Math.round(w/4),q3=Math.round(3*w/4)-1,r1=Math.round(h/4),r3=Math.round(3*h/4)-1;
 switch(l){
 case 1:[[q1,r1],[q3,r1],[q1,r3],[q3,r3]].forEach(([x,y])=>{add(x,y);add(x+1,y);add(x,y+1);add(x+1,y+1)});break;
 case 2:hl(cy,3,w-4);for(let x=cx-1;x<=cx+1;x++)s.delete(cy*w+x);vl(3,cy-2,cy+2);vl(w-4,cy-2,cy+2);break;
 case 3:vl(cx,4,h-5);hl(cy,4,w-5);for(let d=-1;d<=1;d++){s.delete(cy*w+cx+d);s.delete((cy+d)*w+cx)}break;
 case 4:{const a=Math.round(w/3),b=Math.round(2*w/3);vl(a,4,h-3);vl(b,2,h-5);hl(h-3,a-2,a);hl(2+0,b,b+2)}break;
 case 5:{const i=4;hl(i,i,w-1-i);hl(h-1-i,i,w-1-i);vl(i,i,h-1-i);vl(w-1-i,i,h-1-i);for(let d=-1;d<=1;d++){s.delete(i*w+cx+d);s.delete((h-1-i)*w+cx+d);s.delete((cy+d)*w+i);s.delete((cy+d)*w+w-1-i)}}break;
 case 6:for(let k=3;k<h-3;k+=2){if(Math.abs(k-cy)>1){const x=Math.round(k*w/h);add(x,k);add(w-1-x,k)}}break;
 case 7:hl(4,2,w-3);for(let x=3;x<w-3;x+=4)vl(x,5,4+Math.round(h/4));hl(h-5,2,w-3);for(let x=5;x<w-3;x+=4)vl(x,h-4-Math.round(h/4),h-6);break;
 case 8:hl(r1+1,0,w-5);hl(cy+1,4,w-1);hl(r3+1,0,w-5);break;
 case 9:vl(cx,3,h-1);hl(cy,0,w-1);[r1,r3+1].forEach(y=>{s.delete(y*w+cx);s.delete((y+1)*w+cx)});[q1,q3].forEach(x=>{s.delete(cy*w+x);s.delete(cy*w+x+1)});s.delete(cy*w+cx);break;
 case 10:{const fr=(i,gap)=>{hl(i,i,w-1-i);hl(h-1-i,i,w-1-i);vl(i,i,h-1-i);vl(w-1-i,i,h-1-i);gap(i)};
  fr(3,i=>{for(let d=-1;d<=1;d++){s.delete(i*w+cx+d);s.delete((h-1-i)*w+cx+d)}});
  if(Math.min(w,h)>=16)fr(6,i=>{for(let d=-1;d<=1;d++){s.delete((cy+d)*w+i);s.delete((cy+d)*w+w-1-i)}});
  add(1,h-2);add(w-2,h-2);add(w-2,1)}break}
 return s}
/* ---------- dvigatel ---------- */
function rngOf(seed){let a=seed>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function newGame(o,rng){rng=rng||Math.random;const sz=SIZES.find(s=>s[0]==o.size)||SIZES[1];const w=sz[2],h=sz[3];const mode=o.mode||'devor';const lvl=Math.max(1,Math.min(10,o.lvl||1));
 let obs=mode=='tosiq'?levelCells(lvl,w,h):new Set();let snake,dir='R';
 if(mode=='tosiq'){snake=[[4,1],[3,1],[2,1]];for(let y=0;y<=2;y++)for(let x=0;x<=9&&x<w;x++)obs.delete(y*w+x)}
 else{const y=h>>1;snake=[[4,y],[3,y],[2,y]]}
 const g={w,h,mode,lvl,speed:o.speed||2,snake,prev:null,dir,q:[],food:[],obs:[],score:0,eaten:0,steps:0,grow:0,fast:0,slow:0,over:false,won:false,cause:'',maxLen:3,bonus:o.bonus!==false,accel:o.accel!==false,timeLeft:mode=='vaqt'?(o.dur||90)*1000:0,dur:0,target:mode=='tosiq'?8+lvl*2:0};
 /* yetib bo‘lmaydigan bo‘shliqlarni yopish */
 if(obs.size){const seen=new Uint8Array(w*h);const st=[snake[0][1]*w+snake[0][0]];seen[st[0]]=1;while(st.length){const c=st.pop();const x=c%w,y=c/w|0;for(const[dx,dy]of Object.values(DIRS)){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=w||ny>=h)continue;const k=ny*w+nx;if(seen[k]||obs.has(k))continue;seen[k]=1;st.push(k)}}
  for(let k=0;k<w*h;k++)if(!seen[k]&&!obs.has(k))obs.add(k)}
 g.obs=[...obs];g._o=obs;spawn(g,rng,'oddiy');return g}
const obsSet=g=>g._o||(g._o=new Set(g.obs));
function freeCells(g){const o=obsSet(g);const busy=new Set(o);g.snake.forEach(([x,y])=>busy.add(y*g.w+x));g.food.forEach(f=>busy.add(f.y*g.w+f.x));const out=[];for(let k=0;k<g.w*g.h;k++)if(!busy.has(k))out.push(k);return out}
function spawn(g,rng,t){const fr=freeCells(g);if(!fr.length)return null;const k=fr[Math.floor(rng()*fr.length)];const f={x:k%g.w,y:k/g.w|0,t,ttl:t=='oltin'?Math.max(28,g.w+g.h):t=='oddiy'?0:Math.max(45,2*(g.w+g.h))};f.max=f.ttl;g.food.push(f);return f}
function turn(g,d){if(!DIRS[d]||g.over)return false;const last=g.q.length?g.q[g.q.length-1]:g.dir;if(d==last||d==OPP[last])return false;if(g.q.length>=3)return false;g.q.push(d);return true}
function stepMs(g,base){let m=base;if(g.accel)m*=Math.max(.62,1-g.eaten*.008);if(g.fast)m*=.62;if(g.slow)m*=1.55;return m}
function step(g,rng){rng=rng||Math.random;if(g.over)return'over';g.prev=g.snake.map(c=>c.slice());if(g.q.length)g.dir=g.q.shift();
 const[dx,dy]=DIRS[g.dir];const[hx,hy]=g.snake[0];let nx=hx+dx,ny=hy+dy;g.steps++;
 if(g.mode=='teleport'){nx=(nx+g.w)%g.w;ny=(ny+g.h)%g.h}else if(nx<0||ny<0||nx>=g.w||ny>=g.h)return die(g,'devor');
 if(obsSet(g).has(ny*g.w+nx))return die(g,'to‘siq');
 const fi=g.food.findIndex(f=>f.x==nx&&f.y==ny);const keepTail=fi>=0||g.grow>0;
 const body=keepTail?g.snake:g.snake.slice(0,-1);if(body.some(([x,y])=>x==nx&&y==ny))return die(g,'o‘zi');
 g.snake.unshift([nx,ny]);if(!keepTail)g.snake.pop();else if(fi<0)g.grow--;
 if(g.fast)g.fast--;if(g.slow)g.slow--;
 g.food.forEach(f=>{if(f.ttl)f.ttl--});const expired=g.food.filter(f=>f.t!='oddiy'&&f.ttl<=0&&!(f.x==nx&&f.y==ny));if(expired.length)g.food=g.food.filter(f=>!expired.includes(f));
 let ev='move';
 if(fi>=0){const f=g.food[fi];g.food.splice(g.food.indexOf(f),1);const F=FOODS[f.t];g.score+=Math.round(F.p*MULT[(g.speed||1)-1]);g.eaten++;g.grow+=F.g-1;ev='eat:'+f.t;
  if(f.t=='tez'){g.fast=40;g.slow=0}else if(f.t=='sekin'){g.slow=45;g.fast=0}else if(f.t=='oltin'&&g.mode=='vaqt')g.timeLeft+=5000;
  if(f.t=='oddiy'){if(!spawn(g,rng,'oddiy')&&!g.food.length){g.maxLen=Math.max(g.maxLen,g.snake.length);g.over=true;g.won=true;g.cause='to‘ldi';return'win'}
   if(g.bonus&&!g.food.some(x=>x.t!='oddiy')&&rng()<.3){const r=rng();spawn(g,rng,r<.4?'oltin':r<.7?'tez':'sekin')}}}
 g.maxLen=Math.max(g.maxLen,g.snake.length);
 if(g.mode=='tosiq'&&g.eaten>=g.target){g.over=true;g.won=true;g.cause='daraja';return'level'}
 if(!g.food.some(f=>f.t=='oddiy')&&!spawn(g,rng,'oddiy')&&freeCells(g).length==0){g.over=true;g.won=true;g.cause='to‘ldi';return'win'}
 return ev}
function die(g,c){g.over=true;g.cause=c;g.prev=null;return'die'}
const bestKey=(g)=>g.mode=='tosiq'?'tosiq|'+g.lvl+'|'+g.w+'x'+g.h:g.mode+'|'+g.w+'x'+g.h+'|'+g.speed;

/* ---------- holat ---------- */
let st=null,el=null,visible=false,keyOn=false,G=null,run=false,paused=false,rafId=0,lastT=0,acc=0,COL={},pdHit=false,sw=null,hudCache='',fxCache=null,startAt=0,visOn=false;
function load(){let s=S.get(KEY,null);if(!s||typeof s!='object')s={};s.opt=Object.assign({},OPT_DEF,s.opt||{});const o=s.opt;
 if(!SIZES.some(x=>x[0]==o.size))o.size='16';if(!(o.speed>=1&&o.speed<=5))o.speed=2;if(!MODES.some(m=>m[0]==o.mode))o.mode='devor';o.lvl=Math.max(1,Math.min(10,+o.lvl||1));if(![60,90,120,180].includes(+o.dur))o.dur=90;
 s.best=s.best&&typeof s.best=='object'?s.best:{};s.lvlMax=Math.max(1,Math.min(10,+s.lvlMax||1));s.hist=Array.isArray(s.hist)?s.hist:[];
 s.tot=Object.assign({games:0,score:0,food:0,time:0,maxLen:0,steps:0},s.tot||{});s.cause=s.cause&&typeof s.cause=='object'?s.cause:{};
 s.ui=Object.assign({tab:'oyin'},s.ui||{});if(!TABS.some(t=>t[0]==s.ui.tab))s.ui.tab='oyin';return s}
const save=()=>{if(st)S.set(KEY,st)};
const reduced=()=>{try{return document.documentElement.classList.contains('nomotion')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}};
function readCols(){const cs=(()=>{try{return getComputedStyle(el)}catch(e){return null}})();const v=(n,f)=>{const x=cs&&cs.getPropertyValue(n);return(x&&x.trim())||f};
 COL={bg:v('--card','#fff'),soft:v('--soft','#f3f4f5'),soft2:v('--soft2','#e6e8eb'),line:v('--line','#d3d5d9'),ink:v('--ink','#111'),mut:v('--mut','#5b6068'),acc:v('--acc','#ff4f00'),ok:v('--ok','#1f8a4c'),warn:v('--warn','#b7791f'),bad:v('--bad','#c62828'),info:v('--info','#1d6fb8'),c5:v('--c5','#8e44ad'),c7:v('--c7','#0f8a8a')};
 const c=COLORS.find(x=>x[0]==st.opt.color)||COLORS[0];COL.snake=v(c[2],COL.acc)}

/* ---------- CSS ---------- */
const CSS=`<style>
#ilon .il-tabs{margin-bottom:14px}
#ilon .il-wrap{display:grid;grid-template-columns:minmax(0,560px) minmax(0,1fr);gap:22px;align-items:start}
#ilon .il-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-bottom:8px}
#ilon .il-top select{width:auto;min-height:38px;padding:5px 10px;font-size:14px}
#ilon .il-hud{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-bottom:8px}
#ilon .il-hud>div{background:var(--soft);border-radius:10px;padding:6px 10px;min-width:0}
#ilon .il-hud small{display:block;color:var(--mut);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ilon .il-hud b{font:700 19px/1.2 'Geist Mono',ui-monospace,monospace;font-variant-numeric:tabular-nums}
#ilon .il-fx{display:flex;gap:6px;min-height:26px;flex-wrap:wrap;margin-bottom:6px}
#ilon .il-fx span{font-size:12px;font-weight:600;border-radius:20px;padding:2px 10px;background:var(--soft)}
#ilon .il-fx .f-tez{background:color-mix(in srgb,var(--info) 18%,transparent);color:var(--info)}
#ilon .il-fx .f-sekin{background:color-mix(in srgb,var(--c7) 18%,transparent);color:var(--c7)}
#ilon .il-fx .f-oltin{background:color-mix(in srgb,var(--warn) 20%,transparent);color:var(--warn)}
#ilon .il-stage{position:relative;width:100%;max-width:560px;margin:0 auto;border-radius:14px;overflow:hidden;border:1px solid var(--line);background:var(--card);touch-action:none;user-select:none;-webkit-user-select:none}
#ilon .il-cv{display:block;width:100%;height:auto}
#ilon .il-ov{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:16px;background:color-mix(in srgb,var(--card) 78%,transparent);backdrop-filter:blur(2px)}
#ilon .il-ov[hidden]{display:none}
#ilon .il-ov h3{margin:0 0 4px;font-size:clamp(20px,5vw,28px)}
#ilon .il-ov p{margin:0 0 12px;color:var(--mut);font-size:14px}
#ilon .il-ov .big{font-size:clamp(34px,9vw,52px);color:var(--acc)}
#ilon .il-ov .row{justify-content:center}
#ilon .il-tools{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:8px}
#ilon .il-tools button{background:transparent;color:var(--ink);border:1px solid var(--line);font-weight:500;font-size:14px;min-height:42px;padding:4px 6px}
#ilon .il-tools button:hover{background:var(--soft)}
#ilon .il-pad{display:grid;grid-template-columns:repeat(3,64px);grid-template-rows:repeat(3,56px);gap:6px;justify-content:center;margin:10px auto 0;touch-action:none}
#ilon .il-pad button{background:var(--soft);color:var(--ink);border:1px solid var(--line);border-radius:14px;font-size:22px;min-height:0;padding:0;touch-action:none}
#ilon .il-pad button:active{background:var(--accs);border-color:var(--acc)}
#ilon .il-pad .u{grid-column:2;grid-row:1}#ilon .il-pad .l{grid-column:1;grid-row:2}#ilon .il-pad .r{grid-column:3;grid-row:2}#ilon .il-pad .d{grid-column:2;grid-row:3}
#ilon .il-pad .p{grid-column:2;grid-row:2;font-size:15px;background:transparent}
#ilon .il-side h3:first-child{margin-top:0}
#ilon .il-best{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#ilon .il-lv{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
#ilon .il-lv button{min-height:44px;padding:4px;background:var(--soft);color:var(--ink);font-weight:600;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1}
#ilon .il-lv button small{font-size:10.5px;font-weight:500;color:var(--mut)}
#ilon .il-lv button.on{background:var(--ink);color:var(--bg)}#ilon .il-lv button.on small{color:inherit}
#ilon .il-lv button:disabled{opacity:.4}
#ilon .il-srow{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px 16px;padding:10px 0;border-bottom:1px solid var(--line)}
#ilon .il-srow>div:first-child{display:flex;flex-direction:column;min-width:0}
#ilon .il-srow .muted{font-size:13px}
#ilon .il-sw{display:inline-block;width:14px;height:14px;border-radius:50%;margin-right:6px;vertical-align:-2px}
#ilon .il-fd{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:7px;margin-right:6px;font-size:13px;color:#fff;vertical-align:-5px}
@media(max-width:860px){#ilon .il-wrap{grid-template-columns:minmax(0,1fr)}}
@media(max-width:420px){#ilon .il-hud b{font-size:16px}#ilon .il-pad{grid-template-columns:repeat(3,58px);grid-template-rows:repeat(3,50px)}}
html.nomotion #ilon *{transition:none!important;animation:none!important}
</style>`;

/* ---------- chizish ---------- */
function render(){if(!el)return;el.innerHTML=CSS+`<div class="head"><div><h2>Ilon o‘yini</h2><p class="sub">Ovqatni yeb, iloningizni o‘stiring. To‘rt rejim, 10 ta to‘siqli daraja, bonuslar va rekordlar.</p></div></div>
 <div class="seg il-tabs" role="tablist" id="il-tabs" aria-label="Ilon o‘yini bo‘limlari">${TABS.map(([k,l])=>`<button type="button" role="tab" data-a="tab" data-t="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}">${l}</button>`).join('')}</div><div id="il-body" role="tabpanel"></div>`;draw()}
function draw(){const B=$('il-body');if(!B)return;hudCache='';fxCache=null;({oyin:drawGame,soz:drawOpts,nat:drawStats,qoida:drawRules})[st.ui.tab](B)}
function setTab(t){if(!TABS.some(x=>x[0]==t))return;if(t!='oyin'&&run&&!paused)pause(true);st.ui.tab=t;$$('#il-tabs button',el).forEach(b=>{const on=b.dataset.t==t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});draw();save()}
const padOn=()=>st.opt.dpad=='on'||(st.opt.dpad=='auto'&&(()=>{try{return matchMedia('(pointer:coarse)').matches}catch(e){return false}})());
function curKey(){const o=st.opt;const sz=SIZES.find(s=>s[0]==o.size);return o.mode=='tosiq'?'tosiq|'+o.lvl+'|'+sz[2]+'x'+sz[3]:o.mode+'|'+sz[2]+'x'+sz[3]+'|'+o.speed}
function drawGame(B){const o=st.opt;const sz=SIZES.find(s=>s[0]==o.size);const w=G?G.w:sz[2],h=G?G.h:sz[3];
 B.innerHTML=`<div class="il-wrap"><div>
 <div class="il-top"><div class="seg" role="group" aria-label="Rejim">${MODES.map(([k,l])=>`<button type="button" data-a="opt" data-o="mode" data-v="${k}" class="${o.mode==k?'on':''}" aria-pressed="${o.mode==k}" title="${esc(MODES.find(m=>m[0]==k)[2])}">${l}</button>`).join('')}</div>
  <div class="row tight"><select data-c="size" aria-label="Maydon o‘lchami">${SIZES.map(s=>`<option value="${s[0]}" ${o.size==s[0]?'selected':''}>${s[1]}</option>`).join('')}</select><select data-c="speed" aria-label="Tezlik">${SPEEDS.map(s=>`<option value="${s[0]}" ${o.speed==s[0]?'selected':''}>${s[1]}</option>`).join('')}</select>${o.mode=='tosiq'?`<select data-c="lvl" aria-label="Daraja">${LEVELS.map((n,i)=>`<option value="${i+1}" ${o.lvl==i+1?'selected':''} ${i+1>st.lvlMax?'disabled':''}>${i+1}. ${n}${i+1>st.lvlMax?' (yopiq)':''}</option>`).join('')}</select>`:''}</div></div>
 <div class="il-hud" id="il-hud" aria-live="off"></div><div class="il-fx" id="il-fx" aria-live="polite"></div>
 <div class="il-stage" id="il-stage"><canvas class="il-cv" id="il-cv" style="aspect-ratio:${w}/${h}" role="img" aria-label="O‘yin maydoni ${w}×${h}"></canvas><div class="il-ov" id="il-ov"></div></div>
 <div class="il-tools"><button type="button" data-a="pp" id="il-pp">Pauza</button><button type="button" data-a="new">Qayta boshlash</button><button type="button" data-a="tab" data-t="soz">Sozlamalar</button></div>
 ${padOn()?`<div class="il-pad" aria-label="Yo‘nalish tugmalari">${[['U','u','↑','Yuqoriga'],['L','l','←','Chapga'],['R','r','→','O‘ngga'],['D','d','↓','Pastga']].map(([d,c,t,l])=>`<button type="button" class="${c}" data-a="dir" data-d="${d}" aria-label="${l}">${t}</button>`).join('')}<button type="button" class="p" data-a="pp" aria-label="Pauza yoki davom">II</button></div>`:''}
 </div><div class="il-side">${sidePanel()}</div></div>`;
 hud(true);overlay();paint()}
function sidePanel(){const o=st.opt;const k=curKey();const b=st.best[k];const m=MODES.find(x=>x[0]==o.mode);
 const recent=st.hist.slice(-5).reverse();
 return`<h3>${esc(m[1])} rejimi</h3><p class="muted small" style="margin-top:-4px">${esc(m[2])}${o.mode=='tosiq'?` · ${o.lvl}-daraja: “${esc(LEVELS[o.lvl-1])}”, maqsad — ${8+o.lvl*2} ta ovqat`:''}${o.mode=='vaqt'?` · ${o.dur} soniya`:''}</p>
 <div class="il-best"><div class="stat hi"><small>Rekord (shu sozlama)</small><b>${b?num(b.s):'—'}</b><small>${b?b.d?fshort(pd(b.d))+' · uzunlik '+b.l:'':'hali yo‘q'}</small></div><div class="stat"><small>Jami o‘yinlar</small><b>${st.tot.games}</b><small>${num(st.tot.food)} ta ovqat</small></div></div>
 ${o.mode=='tosiq'?`<h3>Darajalar</h3><div class="il-lv">${LEVELS.map((n,i)=>`<button type="button" data-a="lvl" data-v="${i+1}" class="${o.lvl==i+1?'on':''}" ${i+1>st.lvlMax?'disabled':''} title="${esc(n)}" aria-label="${i+1}-daraja: ${esc(n)}${i+1>st.lvlMax?', yopiq':''}">${i+1}<small>${st.best['tosiq|'+(i+1)+'|'+(SIZES.find(s=>s[0]==o.size)[2])+'x'+(SIZES.find(s=>s[0]==o.size)[3])]?'★':i+1>st.lvlMax?'🔒':''}</small></button>`).join('')}</div>`:''}
 <h3>So‘nggi o‘yinlar</h3>${recent.length?`<ul class="list">${recent.map(r=>`<li><span style="flex:1;min-width:0"><b>${num(r.s)}</b> <span class="muted small">· ${esc((MODES.find(m=>m[0]==r.m)||['',''])[1])}${r.lv?' '+r.lv+'-daraja':''} · ${esc(CAUSE[r.c]||'')}</span></span><span class="muted small">${fshort(pd(r.d))}</span></li>`).join('')}</ul>`:'<p class="muted small">Hali o‘yin o‘ynalmagan.</p>'}
 <p class="muted small">Boshqarish: <kbd>←</kbd><kbd>↑</kbd><kbd>→</kbd><kbd>↓</kbd> yoki <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>, pauza — <kbd>Space</kbd> yoki <kbd>P</kbd>, boshlash — <kbd>Enter</kbd>. Telefonda maydon ustida barmoq bilan suring.</p>`}
function fmtT(ms){ms=Math.max(0,ms);const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function hud(force){const H=$('il-hud');if(!H)return;const g=G;const k=curKey();const b=st.best[k];const t=g?(g.mode=='vaqt'?fmtT(g.timeLeft):fmtT(g.dur)):(st.opt.mode=='vaqt'?fmtT(st.opt.dur*1000):'0:00');
 const third=g&&g.mode=='tosiq'?['Maqsad',g.eaten+' / '+g.target]:['Uzunlik',g?g.snake.length:3];
 const s=`<div><small>Ochko</small><b>${num(g?g.score:0)}</b></div><div><small>${third[0]}</small><b>${third[1]}</b></div><div><small>${st.opt.mode=='vaqt'?'Qolgan vaqt':'Vaqt'}</small><b>${t}</b></div><div><small>Rekord</small><b>${b?num(b.s):'—'}</b></div>`;
 if(force||s!=hudCache){H.innerHTML=s;hudCache=s}
 const F=$('il-fx');if(F){let f='';if(g&&!g.over){if(g.fast)f+=`<span class="f-tez">Tezlik · ${g.fast}</span>`;if(g.slow)f+=`<span class="f-sekin">Sekin · ${g.slow}</span>`;const go=g.food.find(x=>x.t=='oltin');if(go)f+=`<span class="f-oltin">Oltin ovqat · ${go.ttl}</span>`;if(g.q.length>1)f+=`<span>Navbatda ${g.q.length} burilish</span>`}
  if(fxCache!==f){F.innerHTML=f;fxCache=f}}}
function overlay(){const O=$('il-ov');if(!O)return;const g=G;const pp=$('il-pp');if(pp)pp.textContent=run&&!paused?'Pauza':g&&!g.over&&paused?'Davom etish':'Boshlash';
 if(run&&!paused){O.hidden=true;return}O.hidden=false;
 if(!g||(!run&&!g.over&&!paused)){const m=MODES.find(x=>x[0]==st.opt.mode);O.innerHTML=`<div><h3>${esc(m[1])}${st.opt.mode=='tosiq'?' · '+st.opt.lvl+'-daraja':''}</h3><p>${esc(st.opt.mode=='tosiq'?'“'+LEVELS[st.opt.lvl-1]+'” — '+(8+st.opt.lvl*2)+' ta ovqat yeng':m[2])}</p><div class="row"><button type="button" data-a="start">Boshlash</button></div><p class="tiny" style="margin:10px 0 0">Enter yoki istalgan yo‘nalish tugmasi</p></div>`;return}
 if(paused&&!g.over){O.innerHTML=`<div><h3>Pauza</h3><p>Ochko: ${num(g.score)} · uzunlik ${g.snake.length}</p><div class="row"><button type="button" data-a="pp">Davom etish</button><button type="button" class="ghost" data-a="new">Qayta boshlash</button></div><p class="tiny" style="margin:10px 0 0">Space yoki P</p></div>`;return}
 const k=bestKey(g);const b=st.best[k];const rec=g._rec;
 if(g.cause=='daraja'){const nx=g.lvl<10;O.innerHTML=`<div><h3>${g.lvl}-daraja bajarildi!</h3><div class="big"><b>${num(g.score)}</b></div><p>${rec?'Yangi rekord! · ':''}${fmtT(g.dur)} ichida</p><div class="row">${nx?`<button type="button" data-a="nextLvl">Keyingi daraja</button>`:''}<button type="button" class="${nx?'ghost':''}" data-a="new">Qayta o‘ynash</button></div>${nx?'':'<p class="tiny" style="margin:10px 0 0">Barcha 10 daraja yakunlandi — ofarin!</p>'}</div>`;return}
 O.innerHTML=`<div><h3>${g.won?'G‘alaba!':'O‘yin tugadi'}</h3><p>${esc(CAUSE[g.cause]||'')}</p><div class="big"><b>${num(g.score)}</b></div><p>${rec?'Yangi rekord!':b?'Rekord: '+num(b.s):''} · uzunlik ${g.maxLen} · ${g.eaten} ta ovqat</p><div class="row"><button type="button" data-a="new">Yana o‘ynash</button><button type="button" class="ghost" data-a="share">Natijani nusxalash</button></div></div>`}

/* ---------- kanvas ---------- */
function rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function paint(t){const cv=$('il-cv');if(!cv||!cv.getContext)return;const c=cv.getContext('2d');if(!c)return;
 const sz=SIZES.find(s=>s[0]==st.opt.size);const g=G;const w=g?g.w:sz[2],h=g?g.h:sz[3];
 const cw=Math.max(120,cv.clientWidth||Math.min(560,(el&&el.clientWidth)||360));const ch=cw*h/w;const dpr=Math.min(3,window.devicePixelRatio||1);
 const W=Math.round(cw*dpr),Hh=Math.round(ch*dpr);if(cv.width!=W||cv.height!=Hh){cv.width=W;cv.height=Hh}
 c.setTransform(dpr,0,0,dpr,0,0);const cs=cw/w;
 c.fillStyle=COL.bg;c.fillRect(0,0,cw,ch);
 if(st.opt.grid=='shaxmat'){c.fillStyle=COL.soft;for(let y=0;y<h;y++)for(let x=(y&1);x<w;x+=2)c.fillRect(x*cs,y*cs,cs,cs)}
 else if(st.opt.grid=='nuqta'){c.fillStyle=COL.line;for(let y=0;y<h;y++)for(let x=0;x<w;x++){c.beginPath();c.arc((x+.5)*cs,(y+.5)*cs,Math.max(1,cs*.06),0,7);c.fill()}}
 if(g&&g.mode=='teleport'){c.strokeStyle=COL.info;c.globalAlpha=.35;c.setLineDash([4,4]);c.lineWidth=2;c.strokeRect(1,1,cw-2,ch-2);c.setLineDash([]);c.globalAlpha=1}
 const obs=g?g.obs:(st.opt.mode=='tosiq'?[...levelCells(st.opt.lvl,w,h)]:[]);c.fillStyle=COL.mut;
 obs.forEach(k=>{const x=k%w,y=k/w|0;rr(c,x*cs+cs*.06,y*cs+cs*.06,cs*.88,cs*.88,cs*.2);c.fill()});
 if(!g)return;
 /* ovqat */
 const now=(window.performance&&performance.now())||0;const pulse=reduced()?1:1+Math.sin(now/180)*.06;
 g.food.forEach(f=>{const x=(f.x+.5)*cs,y=(f.y+.5)*cs,r=cs*.36*pulse;
  if(f.t=='oddiy'){c.fillStyle=COL.bad;c.beginPath();c.arc(x,y+cs*.03,r,0,7);c.fill();c.fillStyle=COL.ok;c.beginPath();c.ellipse(x+r*.35,y-r*.85,r*.38,r*.2,-.6,0,7);c.fill()}
  else if(f.t=='tez'){c.fillStyle=COL.info;c.beginPath();c.moveTo(x+r*.2,y-r);c.lineTo(x-r*.6,y+r*.15);c.lineTo(x-r*.05,y+r*.15);c.lineTo(x-r*.25,y+r);c.lineTo(x+r*.65,y-r*.2);c.lineTo(x+r*.08,y-r*.2);c.closePath();c.fill()}
  else if(f.t=='sekin'){c.strokeStyle=COL.c7;c.lineWidth=Math.max(1.5,cs*.1);c.beginPath();for(let a=0;a<12.5;a+=.3){const rad=r*.12+r*.07*a;const px=x+Math.cos(a)*rad,py=y+Math.sin(a)*rad;a?c.lineTo(px,py):c.moveTo(px,py)}c.stroke()}
  else{c.fillStyle=COL.warn;c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rad=i%2?r*.45:r*1.05;c.lineTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad)}c.closePath();c.fill()}
  if(f.t!='oddiy'&&f.max){c.strokeStyle=f.t=='oltin'?COL.warn:f.t=='tez'?COL.info:COL.c7;c.globalAlpha=.55;c.lineWidth=Math.max(1.5,cs*.08);c.beginPath();c.arc(x,y,cs*.48,-Math.PI/2,-Math.PI/2+Math.PI*2*f.ttl/f.max);c.stroke();c.globalAlpha=1}});
 /* ilon */
 const lerp=(a,b,k)=>a+(b-a)*k;const tt=t==null?1:Math.max(0,Math.min(1,t));const P=g.prev;const pos=g.snake.map((s,i)=>{const p=P&&P[i];if(!p||tt>=1)return s;if(Math.abs(p[0]-s[0])>1||Math.abs(p[1]-s[1])>1)return s;return[lerp(p[0],s[0],tt),lerp(p[1],s[1],tt)]});
 const n=pos.length;const dead=g.over&&!g.won;c.lineCap='round';c.lineJoin='round';c.strokeStyle=COL.snake;c.lineWidth=cs*.74;c.globalAlpha=dead?.45:.88;c.beginPath();
 for(let i=0;i<n;i++){const[x,y]=pos[i];const px=(x+.5)*cs,py=(y+.5)*cs;if(i==0||Math.abs(pos[i-1][0]-x)>1.01||Math.abs(pos[i-1][1]-y)>1.01)c.moveTo(px,py);else c.lineTo(px,py)}
 if(n==1){const[x,y]=pos[0];c.lineTo((x+.5)*cs+.01,(y+.5)*cs)}c.stroke();
 c.fillStyle=COL.bg;c.globalAlpha=.18;for(let i=2;i<n;i+=2){const[x,y]=pos[i];c.beginPath();c.arc((x+.5)*cs,(y+.5)*cs,cs*.13,0,7);c.fill()}
 c.globalAlpha=dead?.5:1;c.fillStyle=COL.snake;{const[x,y]=pos[0];rr(c,x*cs+cs*.04,y*cs+cs*.04,cs*.92,cs*.92,cs*.34);c.fill()}
 c.globalAlpha=1;
 /* ko‘zlar */
 const[hx,hy]=pos[0];const[dx,dy]=DIRS[g.dir];const cx=(hx+.5)*cs,cy=(hy+.5)*cs;const ex=-dy,ey=dx;c.fillStyle=COL.bg;
 for(const s of[-1,1]){const px=cx+dx*cs*.14+ex*s*cs*.2,py=cy+dy*cs*.14+ey*s*cs*.2;c.beginPath();c.arc(px,py,cs*.11,0,7);c.fill();c.fillStyle=COL.ink;c.beginPath();c.arc(px+dx*cs*.04,py+dy*cs*.04,cs*.055,0,7);c.fill();c.fillStyle=COL.bg}
 if(dead){c.strokeStyle=COL.bad;c.lineWidth=2;c.beginPath();c.arc(cx,cy,cs*.55,0,7);c.stroke()}}

/* ---------- o‘yin oqimi ---------- */
function prepare(){G=newGame(st.opt);run=false;paused=false;acc=0;readCols()}
function start(){if(!G||G.over)prepare();run=true;paused=false;lastT=0;acc=0;startAt=Date.now();overlay();loop()}
function pause(v){if(!G||G.over||!run)return;paused=v;if(!v){lastT=0;loop()}else stopLoop();overlay();hud(true);paint(1)}
function stopLoop(){if(rafId&&window.cancelAnimationFrame)cancelAnimationFrame(rafId);rafId=0}
function loop(){if(rafId)return;rafId=requestAnimationFrame(tick)}
function tick(now){rafId=0;if(!run||paused||!G||G.over||!visible)return;if(!lastT)lastT=now;let dt=Math.min(250,now-lastT);lastT=now;G.dur+=dt;
 if(G.mode=='vaqt'){G.timeLeft-=dt;if(G.timeLeft<=0){G.timeLeft=0;G.over=true;G.cause='vaqt';G.won=G.score>0;end();return}}
 const base=SPEEDS[G.speed-1][2];acc+=dt;let guard=0;
 while(acc>=stepMs(G,base)&&guard++<4){acc-=stepMs(G,base);step(G);if(G.over){end();return}}
 const smooth=st.opt.smooth&&!reduced();paint(smooth?acc/stepMs(G,base):1);hud();loop()}
function end(){run=false;stopLoop();const g=G;const k=bestKey(g);const b=st.best[k];g._rec=g.score>0&&(!b||g.score>b.s);
 if(g._rec)st.best[k]={s:g.score,l:g.maxLen,d:today()};
 if(g.mode=='tosiq'&&g.cause=='daraja'){st.lvlMax=Math.max(st.lvlMax,Math.min(10,g.lvl+1))}
 const T=st.tot;T.games++;T.score+=g.score;T.food+=g.eaten;T.time+=Math.round(g.dur);T.maxLen=Math.max(T.maxLen,g.maxLen);T.steps+=g.steps;st.cause[g.cause]=(st.cause[g.cause]||0)+1;
 st.hist.push({d:today(),at:Date.now(),m:g.mode,sz:g.w+'×'+g.h,sp:g.speed,lv:g.mode=='tosiq'?g.lvl:0,s:g.score,l:g.maxLen,e:g.eaten,t:Math.round(g.dur),c:g.cause});if(st.hist.length>80)st.hist=st.hist.slice(-80);
 save();paint(1);hud(true);overlay();const side=el&&el.querySelector('.il-side');if(side)side.innerHTML=sidePanel();
 if(g._rec)toast('Yangi rekord: '+num(g.score)+' ochko!')}
function input(d){if(!G||G.over){prepare();turn(G,d);start();return true}if(!run){turn(G,d);start();return true}if(paused){pause(false)}return turn(G,d)}
async function setOpt(k,v){const o=st.opt;if(run&&!G.over&&['mode','size','speed','lvl','dur','bonus','accel'].includes(k)){pause(true);if(!await confirmBox('Joriy o‘yin to‘xtatilib, yangi sozlama bilan boshlansinmi?','Ha, yangidan'))return;run=false}
 if(k=='speed'||k=='lvl'||k=='dur')o[k]=+v;else if(k=='smooth'||k=='accel'||k=='bonus'||k=='swipe')o[k]=!!v;else o[k]=v;if(k=='lvl')o.lvl=Math.min(o.lvl,st.lvlMax);
 save();if(['mode','size','speed','lvl','dur','bonus','accel'].includes(k)){G=null;run=false;paused=false}if(k=='color'||k=='grid')readCols();draw()}

/* ---------- boshqa bo‘limlar ---------- */
function drawOpts(B){const o=st.opt;const seg=(k,arr,cur)=>`<div class="seg">${arr.map(([v,t])=>`<button type="button" data-a="opt" data-o="${k}" data-v="${v}" class="${String(cur)==String(v)?'on':''}" aria-pressed="${String(cur)==String(v)}">${t}</button>`).join('')}</div>`;
 const ck=(k,t,d)=>`<div class="il-srow"><div><b>${t}</b><span class="muted">${d}</span></div><label class="ck"><input type="checkbox" data-ck="${k}" ${o[k]?'checked':''}>Yoqilgan</label></div>`;
 B.innerHTML=`<div class="box">
 <div class="il-srow"><div><b>Rejim</b><span class="muted">${esc(MODES.find(m=>m[0]==o.mode)[2])}</span></div>${seg('mode',MODES.map(m=>[m[0],m[1]]),o.mode)}</div>
 <div class="il-srow"><div><b>Maydon</b><span class="muted">Kichik maydon — tezroq to‘ladi</span></div>${seg('size',SIZES.map(s=>[s[0],s[1]]),o.size)}</div>
 <div class="il-srow"><div><b>Tezlik</b><span class="muted">Tezroq — ochko ko‘paytiruvchisi katta (×${MULT[o.speed-1]})</span></div>${seg('speed',SPEEDS.map(s=>[s[0],s[1]]),o.speed)}</div>
 ${o.mode=='vaqt'?`<div class="il-srow"><div><b>Vaqt</b><span class="muted">Vaqtga qarshi rejim davomiyligi</span></div>${seg('dur',[[60,'1 daq'],[90,'1,5 daq'],[120,'2 daq'],[180,'3 daq']],o.dur)}</div>`:''}
 ${ck('accel','Asta tezlashish','Har bir ovqatdan keyin ilon biroz tezlashadi')}${ck('bonus','Bonus ovqatlar','Tezlik, sekinlashtirish va oltin ovqat paydo bo‘ladi')}${ck('smooth','Silliq harakat','Kataklar orasida mayin siljish (animatsiyalar o‘chirilganda ishlamaydi)')}${ck('swipe','Barmoq bilan surish','Maydon ustida surib boshqarish')}
 <div class="il-srow"><div><b>Ekrandagi tugmalar</b><span class="muted">Yo‘nalish tugmalari (D-pad)</span></div>${seg('dpad',[['auto','Avto'],['on','Doim'],['off','Yo‘q']],o.dpad)}</div>
 <div class="il-srow"><div><b>Maydon ko‘rinishi</b><span class="muted">Ranglar ilova mavzusidan olinadi</span></div>${seg('grid',[['shaxmat','Shaxmat'],['toza','Toza'],['nuqta','Nuqtali']],o.grid)}</div>
 <div class="il-srow"><div><b>Ilon rangi</b></div><div class="seg">${COLORS.map(([k,t,v])=>`<button type="button" data-a="opt" data-o="color" data-v="${k}" class="${o.color==k?'on':''}" aria-pressed="${o.color==k}"><i class="il-sw" style="background:var(${v})"></i>${t}</button>`).join('')}</div></div>
 </div><div class="row" style="margin-top:14px"><button type="button" data-a="tab" data-t="oyin">O‘yinga qaytish</button></div>`}
function drawStats(B){const T=st.tot;const rows=Object.entries(st.best).map(([k,v])=>{const p=k.split('|');const m=MODES.find(x=>x[0]==p[0]);return{k,m:m?m[1]:p[0],det:p[0]=='tosiq'?p[1]+'-daraja · '+p[2].replace('x','×'):p[1].replace('x','×')+' · '+((SPEEDS.find(s=>s[0]==+p[2])||['',''])[1]),v}}).sort((a,b)=>b.v.s-a.v.s);
 const causes=Object.entries(st.cause).sort((a,b)=>b[1]-a[1]);const mx=Math.max(1,...causes.map(c=>c[1]));
 const last=st.hist.slice(-30);const mxs=Math.max(1,...last.map(h=>h.s));
 B.innerHTML=`<div class="grid"><div class="stat hi"><small>O‘yinlar</small><b>${T.games}</b><small>${fmtT(T.time)} o‘ynalgan</small></div><div class="stat"><small>Jami ochko</small><b>${num(T.score)}</b><small>o‘rtacha ${T.games?num(T.score/T.games,0):0}</small></div><div class="stat"><small>Yeyilgan ovqat</small><b>${num(T.food)}</b><small>${num(T.steps)} qadam</small></div><div class="stat"><small>Eng uzun ilon</small><b>${T.maxLen}</b><small>katak</small></div><div class="stat"><small>Ochilgan darajalar</small><b>${st.lvlMax} / 10</b><small>to‘siqli rejim</small></div></div>
 <div class="grid g2" style="margin-top:14px"><div class="box"><h3 style="margin-top:0">Rekordlar</h3>${rows.length?`<div class="scroll"><table><tr><th>Rejim</th><th>Sozlama</th><th class="n">Ochko</th><th class="n">Uzunlik</th></tr>${rows.map(r=>`<tr><td>${esc(r.m)}</td><td class="small">${esc(r.det)}</td><td class="n"><b>${num(r.v.s)}</b></td><td class="n">${r.v.l}</td></tr>`).join('')}</table></div>`:'<p class="muted small">Hali rekord yo‘q.</p>'}</div>
 <div class="box"><h3 style="margin-top:0">O‘yin qanday tugaydi</h3>${causes.length?`<div class="bars">${causes.map(([k,v])=>`<div class="bar"><span>${esc(CAUSE[k]||k)}</span><div><i style="width:${(v/mx*100).toFixed(1)}%"></i></div><b>${v}</b></div>`).join('')}</div>`:'<p class="muted small">Ma’lumot yo‘q.</p>'}
 ${last.length?`<h3>So‘nggi ${last.length} o‘yin</h3><div style="display:flex;align-items:flex-end;gap:2px;height:70px" aria-label="So‘nggi o‘yinlar ochkolari">${last.map(h=>`<i title="${num(h.s)} ochko" style="flex:1;min-width:2px;background:var(--acc);border-radius:3px 3px 0 0;height:${Math.max(3,h.s/mxs*100).toFixed(1)}%"></i>`).join('')}</div>`:''}</div></div>
 <h3>Tarix</h3>${st.hist.length?`<div class="scroll"><table><tr><th>Sana</th><th>Rejim</th><th class="n">Ochko</th><th class="n">Uzunlik</th><th class="n">Vaqt</th><th>Natija</th></tr>${st.hist.slice().reverse().slice(0,40).map(h=>`<tr><td class="small">${fshort(pd(h.d))}</td><td class="small">${esc((MODES.find(m=>m[0]==h.m)||['',''])[1])}${h.lv?' '+h.lv:''} · ${esc(h.sz)}</td><td class="n">${num(h.s)}</td><td class="n">${h.l}</td><td class="n">${fmtT(h.t)}</td><td class="small">${esc(CAUSE[h.c]||'')}</td></tr>`).join('')}</table></div>`:'<div class="empty">Hali o‘yinlar yo‘q</div>'}
 <div class="row" style="margin-top:14px"><button class="ghost sm" data-a="copyStats">Nusxa olish</button><button class="danger sm" data-a="reset">Natijalarni tozalash</button></div>`}
function drawRules(B){const fd=(t,c,s)=>`<span class="il-fd" style="background:var(${c})">${s}</span>`;
 B.innerHTML=`<div class="grid g2"><div class="box"><h3 style="margin-top:0">Qanday o‘ynaladi</h3><ul class="small"><li>Ilon to‘xtovsiz oldinga yuradi — siz faqat yo‘nalishni o‘zgartirasiz.</li><li>Ovqat yeganda ilon uzayadi va ochko qo‘shiladi. Tezlik qancha yuqori bo‘lsa, ochko shuncha ko‘p.</li><li>Ilon o‘z dumiga, to‘siqqa yoki (devorli rejimda) chegaraga urilsa, o‘yin tugaydi.</li><li>Tez bosilgan burilishlar navbatga yoziladi (3 tagacha), shuning uchun keskin burilishlar yo‘qolmaydi. Orqaga 180° burilish qabul qilinmaydi.</li></ul>
 <h3>Ovqatlar</h3><ul class="list small">${[['oddiy','--bad','●'],['tez','--info','⚡'],['sekin','--c7','◎'],['oltin','--warn','★']].map(([k,c,s])=>`<li>${fd(k,c,s)}<span><b>${FOODS[k].n}</b> — ${esc(FOODS[k].d)}</span></li>`).join('')}</ul></div>
 <div class="box"><h3 style="margin-top:0">Rejimlar</h3><ul class="small">${MODES.map(m=>`<li><b>${m[1]}</b> — ${esc(m[2])}</li>`).join('')}</ul><p class="small muted">To‘siqli rejimda har bir daraja maqsadga yetganda (8 + 2 × daraja ovqat) keyingisi ochiladi: ${LEVELS.map((n,i)=>(i+1)+'. '+n).join(', ')}.</p>
 <h3>Boshqarish</h3><table class="keys"><tr><td><kbd>←</kbd> <kbd>↑</kbd> <kbd>→</kbd> <kbd>↓</kbd> <span class="muted small">yoki</span> <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd></td><td>Yo‘nalish (o‘yin to‘xtagan bo‘lsa, boshlaydi)</td></tr><tr><td><kbd>Space</kbd> <span class="muted small">yoki</span> <kbd>P</kbd></td><td>Pauza / davom</td></tr><tr><td><kbd>Enter</kbd></td><td>Boshlash yoki qayta o‘ynash</td></tr><tr><td><kbd>N</kbd></td><td>Yangi o‘yin</td></tr></table>
 <p class="small muted">Tugmalar faqat Ilon o‘yini ochiq va O‘yin bo‘limida turganda ishlaydi. Boshqa ilovaga o‘tsangiz yoki brauzer oynasi yashirinsa, o‘yin avtomatik pauza qilinadi. Telefonda maydon ustida barmoq bilan suring yoki pastdagi tugmalardan foydalaning.</p></div></div>`}

/* ---------- hodisalar ---------- */
async function act(a,d,b){
 if(a=='tab'){setTab(d.t);return}
 if(a=='dir'){input(d.d);return}
 if(a=='start'){start();return}
 if(a=='pp'){if(!G||G.over||!run){start();return}pause(!paused);return}
 if(a=='new'){if(run&&G&&!G.over&&G.eaten>2){pause(true);if(!await confirmBox('Joriy o‘yin tugatilib, yangisi boshlansinmi?','Yangi o‘yin'))return}prepare();paint(1);hud(true);overlay();start();return}
 if(a=='nextLvl'){st.opt.lvl=Math.min(10,st.lvlMax,(G?G.lvl:st.opt.lvl)+1);save();G=null;draw();start();return}
 if(a=='lvl'){await setOpt('lvl',d.v);return}
 if(a=='opt'){await setOpt(d.o,d.v);return}
 if(a=='share'){const g=G;if(!g)return;copy(`Ilon o‘yini · ${MODES.find(m=>m[0]==g.mode)[1]}${g.mode=='tosiq'?' '+g.lvl+'-daraja':''} · ${g.w}×${g.h}\nOchko: ${g.score} · uzunlik ${g.maxLen} · ${g.eaten} ovqat · ${fmtT(g.dur)}`,b);return}
 if(a=='copyStats'){const T=st.tot;copy(`Ilon o‘yini natijalari\nO‘yinlar: ${T.games}, jami ochko: ${T.score}, eng uzun ilon: ${T.maxLen}\n`+Object.entries(st.best).map(([k,v])=>k.replace(/\|/g,' · ')+': '+v.s).join('\n'),b);return}
 if(a=='reset'){if(!await confirmBox('Barcha rekordlar, statistika va tarix o‘chirilsinmi?','Tozalash',true))return;const old=JSON.stringify({best:st.best,tot:st.tot,hist:st.hist,cause:st.cause,lvlMax:st.lvlMax});st.best={};st.hist=[];st.cause={};st.tot={games:0,score:0,food:0,time:0,maxLen:0,steps:0};st.lvlMax=1;st.opt.lvl=1;save();draw();toast('Natijalar tozalandi',{undo:()=>{Object.assign(st,JSON.parse(old));save();draw()}});return}}
function onClick(e){const b=e.target.closest&&e.target.closest('[data-a]');if(!b||!el.contains(b))return;if(b.dataset.a=='dir'&&pdHit){pdHit=false;return}act(b.dataset.a,b.dataset,b)}
function onChange(e){const t=e.target;if(t.dataset&&t.dataset.c){setOpt(t.dataset.c,t.value);return}if(t.dataset&&t.dataset.ck){setOpt(t.dataset.ck,!!t.checked)}}
function onPDown(e){const b=e.target.closest&&e.target.closest('[data-a=dir]');if(b){if(e.preventDefault)e.preventDefault();pdHit=true;input(b.dataset.d);return}
 const s=e.target.closest&&e.target.closest('#il-stage');if(s&&st.opt.swipe&&!e.target.closest('button'))sw={x:e.clientX,y:e.clientY,id:e.pointerId}}
function onPMove(e){if(!sw||e.pointerId!=sw.id)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;const th=22;if(Math.max(Math.abs(dx),Math.abs(dy))<th)return;
 const d=Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U');if(!(G&&G.over))input(d);sw.x=e.clientX;sw.y=e.clientY;if(e.preventDefault)e.preventDefault()}
function onPUp(e){if(sw&&e.pointerId==sw.id)sw=null}
const KEYS={ArrowUp:'U',ArrowDown:'D',ArrowLeft:'L',ArrowRight:'R',w:'U',s:'D',a:'L',d:'R',W:'U',S:'D',A:'L',D:'R','ц':'U','ы':'D','ф':'L','в':'R'};
function onKey(e){if(!visible||!el||el.hidden||st.ui.tab!='oyin')return;if(document.querySelector('.modal,.pal'))return;const tg=e.target&&e.target.tagName||'';if(/INPUT|TEXTAREA|SELECT/.test(tg)||(e.target&&e.target.isContentEditable))return;if(e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key;const d=KEYS[k]||KEYS[(k||'').toLowerCase()];const playing=G&&run&&!G.over;
 if(d){if(!playing&&(G&&G.over||!(e.target&&el.contains(e.target))))return;e.preventDefault();input(d);return}
 if(k==' '||k=='p'||k=='P'||k=='з'){if(e.target&&e.target.closest&&e.target.closest('button')&&k==' ')return;if(!playing&&k==' '&&!(G&&paused))return;e.preventDefault();if(!G||G.over||!run)start();else pause(!paused);return}
 if(k=='Enter'){if(e.target&&e.target.closest&&e.target.closest('button,a'))return;if(playing&&!paused)return;e.preventDefault();if(paused)pause(false);else{if(G&&G.over)prepare();start()}return}
 if(k=='n'||k=='N'){e.preventDefault();act('new',{});return}}
function onVis(){if(document.hidden&&run&&!paused&&G&&!G.over)pause(true)}
const onResize=()=>{if(visible&&!run&&st&&st.ui.tab=='oyin')paint(1)};

FI.app('ilon',{
 init(sec){el=sec;st=load();readCols();render();el.addEventListener('click',onClick);el.addEventListener('change',onChange);
  el.addEventListener('pointerdown',onPDown);el.addEventListener('pointermove',onPMove,{passive:false});el.addEventListener('pointerup',onPUp);el.addEventListener('pointercancel',onPUp);
  el.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('#il-tabs')&&(e.key=='ArrowRight'||e.key=='ArrowLeft')){e.stopPropagation();const ks=TABS.map(x=>x[0]);const i=(ks.indexOf(st.ui.tab)+(e.key=='ArrowRight'?1:ks.length-1))%ks.length;setTab(ks[i]);const bs=$$('#il-tabs button',el);bs[i]&&bs[i].focus()}})},
 onShow(){visible=true;if(!el)return;readCols();if(!keyOn){document.addEventListener('keydown',onKey);keyOn=true}if(!visOn){document.addEventListener('visibilitychange',onVis);window.addEventListener('resize',onResize);visOn=true}draw()},
 onHide(){visible=false;if(run&&!paused&&G&&!G.over){paused=true}stopLoop();if(keyOn){document.removeEventListener('keydown',onKey);keyOn=false}if(visOn){document.removeEventListener('visibilitychange',onVis);window.removeEventListener('resize',onResize);visOn=false}sw=null;save()},
 summary(){const s=st||load();let b=0;Object.values(s.best||{}).forEach(v=>{if(v&&v.s>b)b=v.s});if(G&&run&&!G.over)return{value:num(G.score),label:'davom etayotgan o‘yin · pauzada'};
  return{value:b?num(b):'Ilon',label:b?'eng yaxshi natija · '+(s.tot?s.tot.games:0)+' o‘yin':'ovqat yeb, iloningizni o‘stiring'}},
 _t:{newGame,step,turn,spawn,freeCells,levelCells,stepMs,bestKey,rngOf,DIRS,OPP,LEVELS,SIZES}
});
})();
