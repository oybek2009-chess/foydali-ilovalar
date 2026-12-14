/* ====== Xotira o‘yini — juftlar, ketma-ketlik, raqamni eslab qolish, nima yo‘qoldi ====== */
(function(){'use strict';
const {S,$,$$,esc,num,pad,today,pd,fshort,toast,confirmBox,copy}=FI;
const KEY='xotira';
const TABS=[['juft','Juftlar'],['ketma','Ketma-ketlik'],['raqam','Raqamlar'],['yoq','Nima yo‘qoldi?'],['nat','Natijalar'],['qoida','Qoidalar']];
const SIZES=[['4x3',4,3],['4x4',4,4],['5x4',5,4],['6x5',6,5],['6x6',6,6]];
const COLS=[['#e53935','qizil'],['#fb8c00','to‘q sariq'],['#fdd835','sariq'],['#c0ca33','limon'],['#43a047','yashil'],['#00897b','zumrad'],['#00acc1','feruza'],['#039be5','havorang'],['#1e88e5','ko‘k'],['#3949ab','indigo'],['#8e24aa','binafsha'],['#5e35b1','siyohrang'],['#d81b60','pushti'],['#f48fb1','gulobi'],['#6d4c41','jigarrang'],['#212121','qora'],['#9e9e9e','kulrang'],['#ffffff','oq']];
const SHP=[['doira','<circle cx="20" cy="20" r="15"/>'],['kvadrat','<rect x="6" y="6" width="28" height="28" rx="3"/>'],['uchburchak','<path d="M20 5L36 34H4z"/>'],['yulduz','<path d="M20 4l4.7 10 10.8 1.2-8 7.4 2.2 10.7L20 28l-9.7 5.3 2.2-10.7-8-7.4 10.8-1.2z"/>'],['yurak','<path d="M20 34S5 25 5 14a7.5 7.5 0 0 1 15-2 7.5 7.5 0 0 1 15 2c0 11-15 20-15 20z"/>'],['romb','<path d="M20 3l15 17-15 17L5 20z"/>']];
const SHC=[['#e53935','qizil'],['#1e88e5','ko‘k'],['#43a047','yashil'],['#fb8c00','to‘q sariq']];
const THEMES={
 meva:{t:'Mevalar',items:['🍎','🍐','🍊','🍋','🍌','🍉','🍇','🍓','🍒','🍑','🥭','🍍','🥥','🥝','🍅','🥑','🍆','🥕','🌽','🥒']},
 hayvon:{t:'Hayvonlar',items:['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🐔','🐧','🦆','🦉','🐴','🐢','🐝','🦋','🐟']},
 raqam:{t:'Raqamlar',items:Array.from({length:20},(_,i)=>String(i+1))},
 harf:{t:'Harflar',items:['A','B','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','T','U','V','X','Y','Z','O‘','G‘','Sh','Ch']},
 rang:{t:'Ranglar',items:COLS.map(c=>c[1])},
 shakl:{t:'Shakllar',items:SHP.flatMap(s=>SHC.map(c=>c[1]+' '+s[0]))},
 belgi:{t:'Belgilar',items:['★','♥','♦','♣','♠','☀','☂','☎','✈','⚓','⚽','♫','☯','✿','❄','⌛','⚡','☘','♞','☕']}};
const TKEYS=Object.keys(THEMES);
const PADS=[['#e53935','Qizil'],['#1e88e5','Ko‘k'],['#43a047','Yashil'],['#fdd835','Sariq'],['#8e24aa','Binafsha'],['#fb8c00','To‘q sariq'],['#00acc1','Feruza'],['#d81b60','Pushti'],['#6d4c41','Jigarrang']];
const FREQ=[261.63,293.66,329.63,392,440,523.25,587.33,659.25,783.99];
const SPEED={sekin:[700,300],orta:[480,220],tez:[300,140]};
const YPOOL=THEMES.meva.items.concat(THEMES.hayvon.items,['⚽','☂','✈','⚓','☕','🎈','🚗','🚲','📚','⏰','🔑','🎁','🌙','⭐','🌸','🍄']);
const OPT_DEF={size:'4x4',theme:'meva',players:1,names:['1-o‘yinchi','2-o‘yinchi'],peek:false,sound:true,pads:4,speed:'orta',strict:false,dmode:'raqam',dstart:4,dtime:'auto',ystart:4,yshuf:false,lives:3};

/* ---------- toza mantiq ---------- */
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffle(a,R){R=R||Math.random;for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));const t=a[i];a[i]=a[j];a[j]=t}return a}
/* n ta karta (juft son) uchun poolLen tadan tasodifiy belgilarni juft-juft qilib aralashtirish */
function deal(n,poolLen,R){const p=n>>1;if(p>poolLen)throw new Error('belgilar yetmaydi');const pick=shuffle([...Array(poolLen).keys()],R).slice(0,p);return shuffle(pick.concat(pick),R)}
function newPairs(cols,rows,theme,players,R){const n=cols*rows;const d=deal(n,THEMES[theme].items.length,R);
 return{cols,rows,theme,cards:d.map(s=>({s,up:false,done:false,by:-1})),open:[],moves:0,mv:[0,0],turn:0,score:[0,0],players,lock:false,done:false,t:0,started:false,miss:0}}
/* karta ochish: 'open' — birinchi karta, 'match' — juft topildi, 'miss' — mos emas (keyin pairResolve), null — mumkin emas */
function pairFlip(J,i){const c=J.cards[i];if(!c||J.lock||J.done||c.up||c.done)return null;c.up=true;J.open.push(i);J.started=true;
 if(J.open.length<2)return'open';const[a,b]=J.open;J.moves++;J.mv[J.turn]++;
 if(J.cards[a].s==J.cards[b].s){J.cards[a].done=J.cards[b].done=true;J.cards[a].by=J.cards[b].by=J.turn;J.score[J.turn]++;J.open=[];if(J.cards.every(x=>x.done))J.done=true;return'match'}
 J.lock=true;J.miss++;return'miss'}
function pairResolve(J){if(J.open.length==2&&J.lock){J.open.forEach(i=>J.cards[i].up=false);J.open=[];J.lock=false;if(J.players==2)J.turn=1-J.turn}}
const starsFor=(moves,pairs)=>moves<=Math.ceil(pairs*1.5)?3:moves<=Math.ceil(pairs*2.2)?2:1;
/* ketma-ketlik */
const seqExtend=(seq,pads,R)=>seq.concat(Math.floor((R||Math.random)()*pads));
const seqCheck=(seq,pos,p)=>seq[pos]!==p?'wrong':pos+1>=seq.length?'done':'ok';
/* raqamlar */
const DLET='ABDEFGHJKLMNPRSTUVXYZ';
function genDigits(len,mode,R){R=R||Math.random;let s='';for(let i=0;i<len;i++){if(mode=='harf')s+=DLET[Math.floor(R()*DLET.length)];else if(mode=='aral')s+=R()<0.5?String(Math.floor(R()*10)):DLET[Math.floor(R()*DLET.length)];else{let d=Math.floor(R()*10);if(i==0&&d==0&&len>1)d=1+Math.floor(R()*9);s+=d}}return s}
const normD=s=>String(s==null?'':s).toUpperCase().replace(/[\s\-.,]/g,'');
function cmpDigits(want,got){want=normD(want);got=normD(got);const L=Math.max(want.length,got.length);const out=[];for(let i=0;i<L;i++)out.push({w:want[i]||'',g:got[i]||'',ok:want[i]===got[i]});return{ok:want===got,cells:out,right:out.filter(c=>c.ok).length}}
const showMs=(len,mode)=>mode=='auto'?Math.round(1000+len*550):(+mode||3)*1000;
/* nima yo‘qoldi */
function genRound(k,poolLen,R,nCh,shuf){R=R||Math.random;nCh=nCh||4;const items=shuffle([...Array(poolLen).keys()],R).slice(0,k);const mi=Math.floor(R()*k);const missing=items[mi];
 const after=items.map((x,i)=>i==mi?-1:x);const rest=items.filter((_,i)=>i!=mi);
 if(shuf){const r2=shuffle(rest.slice(),R);let j=0;for(let i=0;i<after.length;i++)if(after[i]>=0)after[i]=r2[j++]}
 const ch=shuffle([missing].concat(shuffle(rest.slice(),R).slice(0,Math.min(nCh-1,rest.length))),R);return{items,missing,mi,after,choices:ch}}
const fmtT=ms=>{const s=Math.max(0,Math.floor(ms/1000));return Math.floor(s/60)+':'+pad(s%60)};

/* ---------- holat ---------- */
let st=null,el=null,visible=false,keyOn=false;const TM=new Set();let tickT=null;
let J=null,runAt=0,cur=0;          /* juftlar */
let K=null;                         /* ketma-ketlik */
let D=null;                         /* raqamlar */
let Y=null;                         /* yo‘qolgan */
let AC=null;
function later(fn,ms){const id=setTimeout(()=>{TM.delete(id);fn()},ms);TM.add(id);return id}
function clearAll(){TM.forEach(id=>clearTimeout(id));TM.clear()}
function load(){let s=S.get(KEY,null);if(!s||typeof s!='object')s={};s.opt=Object.assign({},OPT_DEF,s.opt||{});const o=s.opt;
 if(!SIZES.some(z=>z[0]==o.size))o.size='4x4';if(!THEMES[o.theme])o.theme='meva';if(![1,2].includes(o.players))o.players=1;if(![4,6,9].includes(o.pads))o.pads=4;if(!SPEED[o.speed])o.speed='orta';
 if(!Array.isArray(o.names)||o.names.length<2)o.names=OPT_DEF.names.slice();
 s.best=Object.assign({juft:{},ketma:{},raqam:{},yoq:{}},s.best||{});s.stats=Object.assign({juft:{pl:0,won:0,tm:0},ketma:{pl:0,sum:0},raqam:{pl:0,sum:0},yoq:{pl:0,sum:0}},s.stats||{});
 s.hist=Array.isArray(s.hist)?s.hist:[];s.ui=Object.assign({tab:'juft'},s.ui||{});if(!TABS.some(t=>t[0]==s.ui.tab))s.ui.tab='juft';return s}
const save=()=>{if(st)S.set(KEY,st)};
function addHist(m,txt,val){st.hist.push({m,d:today(),at:Date.now(),txt,val});if(st.hist.length>80)st.hist=st.hist.slice(-80)}
function tone(i,ms){if(!st.opt.sound)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=AC||new C();if(AC.state=='suspended')AC.resume();const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=FREQ[i%FREQ.length];
 const t=AC.currentTime;g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.25,t+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+Math.max(0.12,ms/1000));o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+ms/1000+0.05)}catch(e){}}
function buzz(){if(!st.opt.sound)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=AC||new C();const o=AC.createOscillator(),g=AC.createGain();o.type='square';o.frequency.value=110;const t=AC.currentTime;g.gain.setValueAtTime(0.08,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.35);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+0.4)}catch(e){}}

/* ---------- belgilarni chizish ---------- */
function symHtml(theme,i){const T=THEMES[theme];if(theme=='rang'){const c=COLS[i];return`<span class="xt-sw" style="background:${c[0]}"></span>`}
 if(theme=='shakl'){const s=SHP[Math.floor(i/SHC.length)],c=SHC[i%SHC.length];return`<svg viewBox="0 0 40 40" class="xt-shp" aria-hidden="true" style="fill:${c[0]}">${s[1]}</svg>`}
 const t=T.items[i];return`<span class="xt-t${t.length>1&&!/[\uD800-\uDFFF]/.test(t)?' sm':''}">${esc(t)}</span>`}
const symName=(theme,i)=>THEMES[theme].items[i];

/* ---------- CSS ---------- */
const CSS=`<style>
#xotira .xt-tabs{margin-bottom:16px}
#xotira .xt-wrap{display:grid;grid-template-columns:minmax(0,560px) minmax(0,1fr);gap:22px;align-items:start}
#xotira .xt-bar{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;justify-content:space-between;max-width:560px;margin:0 auto 10px}
#xotira .xt-bar .v{font:600 20px/1 'Geist Mono',ui-monospace,monospace;font-variant-numeric:tabular-nums}
#xotira .xt-bar small{color:var(--mut);font-size:12px;display:block}
#xotira .xt-pls{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-width:560px;margin:0 auto 10px}
#xotira .xt-pl{background:var(--soft);border-radius:12px;padding:8px 12px;display:flex;justify-content:space-between;align-items:center;border:2px solid transparent;min-width:0}
#xotira .xt-pl b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#xotira .xt-pl.on{border-color:var(--acc)}
#xotira .xt-pl span{font:700 22px/1 'Geist Mono',monospace}
#xotira .xt-g{display:grid;gap:clamp(4px,1.4vw,8px);max-width:560px;margin:0 auto;container-type:inline-size;user-select:none;-webkit-user-select:none;touch-action:manipulation}
#xotira .xt-cd{background:none;padding:0;border:0;min-height:0;min-width:0;aspect-ratio:1;perspective:600px;border-radius:10px;cursor:pointer;color:var(--ink)}
#xotira .xt-cd:hover{background:none}
#xotira .xt-in{position:relative;display:block;width:100%;height:100%;transition:transform .35s ease;transform-style:preserve-3d}
#xotira .xt-cd.up .xt-in,#xotira .xt-cd.done .xt-in{transform:rotateY(180deg)}
#xotira .xt-f{position:absolute;inset:0;border-radius:10px;display:grid;place-items:center;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden}
#xotira .xt-back{background:var(--acc);background-image:radial-gradient(circle at 30% 30%,#fff3 0 18%,transparent 19%),radial-gradient(circle at 70% 70%,#fff2 0 14%,transparent 15%);box-shadow:inset 0 0 0 3px #fff3}
#xotira .xt-face{background:var(--card);border:2px solid var(--line);transform:rotateY(180deg);font-size:calc(min(100cqw,560px) / var(--cols) * .5);line-height:1}
#xotira .xt-cd.done .xt-face{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 12%,var(--card))}
#xotira .xt-cd.done.b1 .xt-face{border-color:var(--info);background:color-mix(in srgb,var(--info) 12%,var(--card))}
#xotira .xt-cd.bad .xt-face{border-color:var(--bad)}
#xotira .xt-cd:focus-visible{outline:3px solid var(--acc);outline-offset:2px}
#xotira .xt-t{font-weight:700;font-family:Geist,system-ui,sans-serif}
#xotira .xt-t.sm{font-size:.8em}
#xotira .xt-sw{width:62%;height:62%;border-radius:50%;box-shadow:inset 0 0 0 2px #0002}
#xotira .xt-shp{width:66%;height:66%}
#xotira .xt-done-fx .xt-cd.done .xt-face{animation:xtPop .5s ease-out both}
@keyframes xtPop{0%{transform:rotateY(180deg) scale(1)}50%{transform:rotateY(180deg) scale(1.08)}100%{transform:rotateY(180deg) scale(1)}}
#xotira .xt-set .lbl{font-size:13px;color:var(--mut);margin:12px 0 4px;display:block}
#xotira .xt-set .lbl:first-child{margin-top:0}
#xotira .xt-set .seg{display:flex}
#xotira .xt-set .seg button{flex:1 1 auto;padding:6px 10px}
#xotira .xt-stars{font-size:26px;letter-spacing:2px;color:var(--warn)}
#xotira .xt-stars i{font-style:normal;color:var(--soft2)}
#xotira .xt-pads{display:grid;gap:10px;max-width:360px;margin:0 auto;aspect-ratio:1;touch-action:manipulation;user-select:none;-webkit-user-select:none}
#xotira .xt-pad{border-radius:18px;border:0;min-height:0;padding:0;opacity:.55;transition:opacity .1s,transform .1s,filter .1s;color:#fff;font:700 18px/1 'Geist Mono',monospace;display:flex;align-items:flex-end;justify-content:flex-end;padding:8px 10px;text-shadow:0 1px 2px #0006}
#xotira .xt-pad:hover{opacity:.7}
#xotira .xt-pad.lit{opacity:1;transform:scale(1.04);filter:brightness(1.18);box-shadow:0 0 0 4px var(--card),0 0 22px 2px currentColor}
#xotira .xt-pad:disabled{cursor:default;opacity:.45}
#xotira .xt-pad.lit:disabled{opacity:1}
#xotira .xt-big{text-align:center;font:700 clamp(30px,8vw,52px)/1.15 'Geist Mono',ui-monospace,monospace;letter-spacing:.12em;padding:22px 8px;background:var(--soft);border-radius:14px;overflow-wrap:anywhere;word-break:break-all}
#xotira .xt-cmp{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:10px 0}
#xotira .xt-cmp span{min-width:30px;padding:4px 6px;border-radius:7px;text-align:center;font:600 18px/1.2 'Geist Mono',monospace;background:color-mix(in srgb,var(--ok) 18%,var(--card));border:1px solid var(--ok)}
#xotira .xt-cmp span.no{background:color-mix(in srgb,var(--bad) 14%,var(--card));border-color:var(--bad)}
#xotira .xt-cmp span small{display:block;font-size:11px;color:var(--mut)}
#xotira .xt-cd2{height:6px;border-radius:3px;background:var(--soft2);overflow:hidden;margin-top:8px}
#xotira .xt-cd2 i{display:block;height:100%;background:var(--acc);width:100%;animation:xtCd linear forwards}
@keyframes xtCd{from{width:100%}to{width:0}}
#xotira .xt-yg{display:grid;grid-template-columns:repeat(auto-fill,minmax(58px,1fr));gap:8px;max-width:560px;margin:0 auto}
#xotira .xt-yg span{aspect-ratio:1;border-radius:12px;background:var(--soft);display:grid;place-items:center;font-size:30px}
#xotira .xt-yg span.gap{background:transparent;border:2px dashed var(--line)}
#xotira .xt-ch{display:grid;grid-template-columns:repeat(auto-fit,minmax(64px,1fr));gap:8px;max-width:420px;margin:12px auto 0}
#xotira .xt-ch button{font-size:30px;min-height:64px;background:var(--card);border:2px solid var(--line);color:var(--ink)}
#xotira .xt-ch button:hover{background:var(--soft)}
#xotira .xt-ch button.ok{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 16%,var(--card))}
#xotira .xt-ch button.no{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 14%,var(--card))}
#xotira .xt-lv{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:10px 0}
#xotira .xt-hearts{color:var(--bad);letter-spacing:2px}
#xotira .xt-hearts i{font-style:normal;color:var(--soft2)}
#xotira .xt-inp{font:600 24px 'Geist Mono',ui-monospace,monospace!important;letter-spacing:.12em;text-align:center}
#xotira .xt-tbl td,#xotira .xt-tbl th{padding:7px 6px}
html.nomotion #xotira .xt-in,html.nomotion #xotira .xt-pad,html.nomotion #xotira .xt-face{transition:none!important;animation:none!important}
html.nomotion #xotira .xt-cd2 i{animation:none!important;width:100%}
@media(max-width:900px){#xotira .xt-wrap{grid-template-columns:minmax(0,1fr)}}
@media(max-width:420px){#xotira .xt-f,#xotira .xt-cd{border-radius:7px}#xotira .xt-yg{grid-template-columns:repeat(auto-fill,minmax(48px,1fr))}#xotira .xt-yg span{font-size:24px}#xotira .xt-pads{gap:8px}}
</style>`;

/* ---------- umumiy chizish ---------- */
function render(){if(!el)return;el.innerHTML=CSS+`<div class="head"><div><h2>Xotira o‘yini</h2><p class="sub">To‘rt xil mashq: juft kartalarni topish, rang va ohanglar ketma-ketligi, raqamlarni yodda saqlash va yo‘qolgan narsani topish.</p></div></div>
 <div class="seg xt-tabs" role="tablist" id="xt-tabs" aria-label="Xotira o‘yinlari">${TABS.map(([k,l])=>`<button type="button" role="tab" data-a="tab" data-t="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}">${l}</button>`).join('')}</div><div id="xt-body" role="tabpanel"></div>`;draw()}
function draw(){const B=$('xt-body');if(!B)return;({juft:drawJuft,ketma:drawKetma,raqam:drawRaqam,yoq:drawYoq,nat:drawStats,qoida:drawRules})[st.ui.tab](B);syncClock()}
function setTab(t){if(!TABS.some(x=>x[0]==t))return;pauseAll();st.ui.tab=t;$$('#xt-tabs button',el).forEach(b=>{const on=b.dataset.t==t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});draw();save()}
function seg(name,items,curv,act){return`<div class="seg" role="radiogroup" aria-label="${esc(name)}">${items.map(([v,l])=>`<button type="button" role="radio" aria-checked="${String(curv)==String(v)}" class="${String(curv)==String(v)?'on':''}" data-a="${act||'opt'}" data-o="${name}" data-v="${v}">${l}</button>`).join('')}</div>`}
const stars=n=>`<span class="xt-stars" aria-label="${n} yulduz">${'★'.repeat(n)}<i>${'★'.repeat(3-n)}</i></span>`;
const hearts=(n,m)=>`<span class="xt-hearts" aria-label="${n} ta imkoniyat">${'♥'.repeat(Math.max(0,n))}<i>${'♥'.repeat(Math.max(0,m-n))}</i></span>`;
/* barcha davom etayotgan animatsiya/ko‘rsatishlarni to‘xtatish (boshqa bo‘lim yoki ilovaga o‘tganda) */
function pauseAll(){clearAll();flushClock();
 if(J&&J.lock){pairResolve(J)}
 if(K&&(K.phase=='show'||K.phase=='wait')){K.phase='paused';K.lit=-1}
 if(D&&D.phase=='show'){D.phase='paused'}
 if(Y&&(Y.phase=='show'||Y.phase=='blank')){Y.phase='paused'}}

/* ---------- 1. juftlar ---------- */
function flushClock(){if(J&&runAt){J.t+=Date.now()-runAt;runAt=0}}
const jElapsed=()=>J?J.t+(runAt?Date.now()-runAt:0):0;
function syncClock(){const run=!!(J&&J.started&&!J.done&&visible&&st.ui.tab=='juft'&&!(typeof document!='undefined'&&document.hidden));
 if(run){if(!runAt)runAt=Date.now();if(!tickT)tickT=setInterval(tick,1000)}else{flushClock();if(tickT){clearInterval(tickT);tickT=null}}}
function tick(){const t=$('xt-tm');if(t&&J)t.textContent=fmtT(jElapsed())}
function startPairs(){clearAll();flushClock();const o=st.opt;const z=SIZES.find(s=>s[0]==o.size);J=newPairs(z[1],z[2],o.theme,o.players);J.size=o.size;cur=0;
 if(o.peek){J.cards.forEach(c=>c.up=true);J.lock=true;J.peek=true;later(()=>{if(!J)return;J.cards.forEach(c=>{if(!c.done)c.up=false});J.lock=false;J.peek=false;drawJuftGame()},Math.min(5000,1200+J.cards.length*80))}
 drawJuft($('xt-body'))}
function drawJuft(B){if(!B)return;const o=st.opt;
 B.innerHTML=`<div class="xt-wrap"><div>${J?'<div id="xt-jg"></div>':`<div class="empty">O‘lchamni va mavzuni tanlang, so‘ng <b>“Boshlash”</b> tugmasini bosing.<br><span class="small">Kartalarni ikkitadan ochib, bir xil rasmlarni toping.</span><div class="row" style="justify-content:center;margin-top:14px"><button type="button" data-a="jstart">Boshlash</button></div></div>`}</div>
 <div class="box xt-set"><span class="lbl">O‘lcham (ustun × qator)</span>${seg('size',SIZES.map(z=>[z[0],z[1]+'×'+z[2]]),o.size)}
 <span class="lbl">Mavzu</span>${seg('theme',TKEYS.map(k=>[k,THEMES[k].t]),o.theme)}
 <span class="lbl">O‘yinchilar</span>${seg('players',[[1,'Yakka'],[2,'Ikki kishi']],o.players)}
 ${o.players==2?`<div class="grid g2" style="margin-top:8px;grid-template-columns:1fr 1fr"><label class="f">1-o‘yinchi<input data-nm="0" value="${esc(o.names[0])}" maxlength="20" autocomplete="off"></label><label class="f">2-o‘yinchi<input data-nm="1" value="${esc(o.names[1])}" maxlength="20" autocomplete="off"></label></div>`:''}
 <label class="ck" style="margin-top:8px"><input type="checkbox" data-c="peek" ${o.peek?'checked':''}>Boshida barcha kartalarni qisqa ko‘rsatish</label>
 <div class="row" style="margin-top:8px"><button type="button" data-a="jstart">${J?'Yangi o‘yin':'Boshlash'}</button></div>
 ${bestLine()}</div></div>`;
 if(J)drawJuftGame()}
function bestLine(){const b=st.best.juft[st.opt.size];return b?`<p class="small muted" style="margin:10px 0 0">${st.opt.size.replace('x','×')} rekordi: <b>${b.mv}</b> yurish · <b>${fmtT(b.t)}</b> · ${'★'.repeat(b.st||1)}</p>`:`<p class="small muted" style="margin:10px 0 0">${st.opt.size.replace('x','×')} uchun hali rekord yo‘q.</p>`}
function drawJuftGame(){const G=$('xt-jg');if(!G||!J)return;const pairs=J.cards.length/2;const found=J.cards.filter(c=>c.done).length/2;
 let h='';
 if(J.players==2)h+=`<div class="xt-pls">${[0,1].map(p=>`<div class="xt-pl${J.turn==p&&!J.done?' on':''}"><b>${esc(st.opt.names[p]||(p+1)+'-o‘yinchi')}</b><span id="xt-s${p}" style="color:${p?'var(--info)':'var(--ok)'}">${J.score[p]}</span></div>`).join('')}</div>`;
 h+=`<div class="xt-bar"><div><small>Yurishlar</small><span class="v" id="xt-mv">${J.moves}</span></div><div><small>Topildi</small><span class="v" id="xt-fd">${found}/${pairs}</span></div><div><small>Vaqt</small><span class="v" id="xt-tm">${fmtT(jElapsed())}</span></div><button type="button" class="ghost sm" data-a="jstart">Qayta</button></div>`;
 h+=`<div class="xt-g${J.done?' xt-done-fx':''}" id="xt-grid" role="grid" aria-label="${J.cols}×${J.rows} kartalar" style="grid-template-columns:repeat(${J.cols},minmax(0,1fr));--cols:${J.cols}">${J.cards.map((c,i)=>cardHtml(c,i)).join('')}</div>`;
 if(J.done){const st2=starsFor(J.moves,pairs);
  if(J.players==2){const w=J.score[0]==J.score[1]?-1:J.score[0]>J.score[1]?0:1;h+=`<div class="box" style="margin-top:12px;text-align:center"><b style="font-size:20px">${w<0?'Durrang!':esc(st.opt.names[w])+' yutdi!'}</b><p class="muted" style="margin:6px 0 10px">${J.score[0]} : ${J.score[1]} · ${J.moves} yurish · ${fmtT(J.t)}</p><button type="button" data-a="jstart">Yana o‘ynash</button></div>`}
  else h+=`<div class="box" style="margin-top:12px;text-align:center">${stars(st2)}<p style="margin:6px 0 10px"><b>${J.moves}</b> yurish · <b>${fmtT(J.t)}</b> · ${J.miss} ta xato ochish${J.rec?' · <b class="acc">yangi rekord!</b>':''}</p><div class="row" style="justify-content:center"><button type="button" data-a="jstart">Yana o‘ynash</button><button type="button" class="ghost" data-a="jshare">Natijani nusxalash</button></div></div>`}
 G.innerHTML=h}
function cardHtml(c,i){const r=Math.floor(i/J.cols)+1,cc=i%J.cols+1;const shown=c.up||c.done;
 return`<button type="button" class="xt-cd${c.up?' up':''}${c.done?' done':''}${c.done&&c.by==1&&J.players==2?' b1':''}" data-a="card" data-i="${i}" tabindex="${i==cur?0:-1}" aria-label="${r}-qator ${cc}-ustun: ${shown?esc(symName(J.theme,c.s)):'yopiq karta'}${c.done?', topilgan':''}"><span class="xt-in"><span class="xt-f xt-back"></span><span class="xt-f xt-face">${symHtml(J.theme,c.s)}</span></span></button>`}
function patchCard(i){const b=el&&el.querySelector(`.xt-cd[data-i="${i}"]`);if(!b||!J)return false;const c=J.cards[i];b.classList.toggle('up',c.up);b.classList.toggle('done',c.done);b.classList.toggle('b1',c.done&&c.by==1&&J.players==2);
 const r=Math.floor(i/J.cols)+1,cc=i%J.cols+1;b.setAttribute('aria-label',`${r}-qator ${cc}-ustun: ${c.up||c.done?symName(J.theme,c.s):'yopiq karta'}${c.done?', topilgan':''}`);return true}
function patchBar(){const pairs=J.cards.length/2;const m=$('xt-mv'),f=$('xt-fd');if(m)m.textContent=J.moves;if(f)f.textContent=J.cards.filter(c=>c.done).length/2+'/'+pairs;
 if(J.players==2){const ps=$$('.xt-pl',el);ps.forEach((p,k)=>p.classList.toggle('on',J.turn==k&&!J.done));[0,1].forEach(k=>{const x=$('xt-s'+k);if(x)x.textContent=J.score[k]})}}
function flip(i){if(!J)return;const r=pairFlip(J,i);if(!r)return;syncClock();patchCard(i);
 if(r=='match'){J.open=[];J.cards.forEach((c,k)=>{if(c.done)patchCard(k)});patchBar();if(J.done)finishPairs();return}
 if(r=='miss'){patchBar();later(()=>{if(!J)return;const op=J.open.slice();pairResolve(J);op.forEach(patchCard);patchBar()},850);return}
 patchBar()}
function finishPairs(){flushClock();syncClock();const pairs=J.cards.length/2;const s=st.stats.juft;s.pl++;s.won++;s.tm+=J.t;
 if(J.players==1){const sz=J.size;const b=st.best.juft[sz];const st2=starsFor(J.moves,pairs);
  if(!b){st.best.juft[sz]={mv:J.moves,t:J.t,st:st2,th:J.theme};J.rec=true}
  else{if(J.moves<b.mv){b.mv=J.moves;b.th=J.theme;J.rec=true}if(J.t<b.t){b.t=J.t;J.rec=true}b.st=Math.max(b.st||1,st2)}
  addHist('juft',`Juftlar ${sz.replace('x','×')} · ${THEMES[J.theme].t} · ${J.moves} yurish · ${fmtT(J.t)}`,st2)}
 else addHist('juft',`Juftlar (2 kishi) ${J.size.replace('x','×')} · ${J.score[0]}:${J.score[1]}`,0);
 save();drawJuftGame();toast(J.players==2?'O‘yin tugadi!':'Barakalla! Hamma juftlar topildi')}

/* ---------- 2. ketma-ketlik ---------- */
function drawKetma(B){if(!B)return;const o=st.opt;const best=st.best.ketma[o.pads]||0;const k=K;const n=o.pads;const cols=n==4?2:3;
 const ph=k?k.phase:'idle';const lvl=k?k.seq.length:0;
 const msg=!k?'“Boshlash”ni bosing va ko‘rsatilgan tartibni takrorlang.':ph=='show'?'Diqqat bilan qarang…':ph=='input'?`Takrorlang: ${k.pos}/${k.seq.length}`:ph=='over'?`O‘yin tugadi. Natija: ${Math.max(0,k.seq.length-1)} qadam`:ph=='paused'?'To‘xtatildi — ketma-ketlikni qayta ko‘ring':ph=='wait'?'To‘g‘ri!':'';
 B.innerHTML=`<div class="xt-wrap"><div><div class="xt-bar"><div><small>Daraja</small><span class="v">${lvl}</span></div><div><small>Rekord</small><span class="v">${best}</span></div>${!o.strict&&k?`<div><small>Imkoniyat</small>${hearts(k.lives,o.lives)}</div>`:''}</div>
 <p class="xt-msg" style="text-align:center;font-weight:600;min-height:26px;margin:0 0 10px" aria-live="polite">${esc(msg)}</p>
 <div class="xt-pads" id="xt-pads" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">${PADS.slice(0,n).map((p,i)=>`<button type="button" class="xt-pad${k&&k.lit==i?' lit':''}" data-a="pad" data-i="${i}" style="background:${p[0]};color:${p[0]}" aria-label="${p[1]} (${i+1})" ${ph=='input'?'':'disabled'}><span style="color:#fff">${i+1}</span></button>`).join('')}</div>
 <div class="row" style="justify-content:center;margin-top:14px">${!k||ph=='over'?`<button type="button" data-a="kstart">${k?'Qayta boshlash':'Boshlash'}</button>`:ph=='paused'?`<button type="button" data-a="kreplay">Ketma-ketlikni ko‘rish</button>`:`<button type="button" class="ghost" data-a="kstop">To‘xtatish</button>`}</div></div>
 <div class="box xt-set"><span class="lbl">Tugmalar soni</span>${seg('pads',[[4,'4'],[6,'6'],[9,'9']],o.pads)}
 <span class="lbl">Tezlik</span>${seg('speed',[['sekin','Sekin'],['orta','O‘rta'],['tez','Tez']],o.speed)}
 <label class="ck" style="margin-top:8px"><input type="checkbox" data-c="strict" ${o.strict?'checked':''}>Qat’iy rejim — birinchi xatoda o‘yin tugaydi</label>
 <label class="ck"><input type="checkbox" data-c="sound" ${o.sound?'checked':''}>Ovoz (har rangning o‘z ohangi)</label>
 <p class="small muted" style="margin:6px 0 0">Klaviatura: <kbd>1</kbd>–<kbd>${n}</kbd> tugmalar, <kbd>Space</kbd> — boshlash. Oddiy rejimda ${o.lives} ta imkoniyat beriladi.</p></div></div>`}
function kStart(){clearAll();K={seq:seqExtend([],st.opt.pads),pos:0,phase:'show',lives:st.opt.lives,lit:-1,pads:st.opt.pads,t0:Date.now()};drawKetma($('xt-body'));kPlay(600)}
function kPlay(delay){if(!K)return;K.phase='show';K.pos=0;K.lit=-1;drawKetma($('xt-body'));const[on,off]=SPEED[st.opt.speed];const sp=Math.max(0.55,1-K.seq.length*0.025);let t=delay||400;
 K.seq.forEach((p,j)=>{later(()=>{if(!K)return;K.lit=p;litPad(p,true);tone(p,on*sp)},t);t+=on*sp;later(()=>{if(!K)return;K.lit=-1;litPad(p,false)},t);t+=off*sp});
 later(()=>{if(!K)return;K.phase='input';K.pos=0;drawKetma($('xt-body'))},t)}
function litPad(i,on){const b=el&&el.querySelector(`.xt-pad[data-i="${i}"]`);if(b)b.classList.toggle('lit',on)}
function kPress(i){if(!K||K.phase!='input'||i>=K.pads)return;tone(i,220);litPad(i,true);later(()=>litPad(i,false),180);
 const r=seqCheck(K.seq,K.pos,i);
 if(r=='ok'){K.pos++;const m=el&&el.querySelector('.xt-msg');if(m)m.textContent=`Takrorlang: ${K.pos}/${K.seq.length}`;return}
 if(r=='done'){K.phase='wait';K.pos++;const m=el&&el.querySelector('.xt-msg');if(m)m.textContent='To‘g‘ri! Keyingi daraja…';K.seq=seqExtend(K.seq,K.pads);later(()=>kPlay(300),700);return}
 buzz();if(!st.opt.strict&&K.lives>1){K.lives--;toast(`Xato! Yana ${K.lives} ta imkoniyat — ketma-ketlik qayta ko‘rsatiladi`);later(()=>kPlay(300),900);K.phase='wait';drawKetma($('xt-body'));return}
 kOver()}
function kOver(){const score=Math.max(0,K.seq.length-1);K.phase='over';const o=st.opt;const prev=st.best.ketma[o.pads]||0;if(score>prev){st.best.ketma[o.pads]=score;toast('Yangi rekord: '+score+' qadam!')}else toast('O‘yin tugadi: '+score+' qadam');
 st.stats.ketma.pl++;st.stats.ketma.sum+=score;addHist('ketma',`Ketma-ketlik · ${o.pads} tugma · ${score} qadam`,score);save();drawKetma($('xt-body'))}

/* ---------- 3. raqamlar ---------- */
function drawRaqam(B){if(!B)return;const o=st.opt;const best=st.best.raqam[o.dmode]||0;const d=D;const ph=d?d.phase:'idle';
 let main='';
 if(!d||ph=='idle')main=`<div class="empty">Ekranda ${o.dstart} ta belgi qisqa vaqt ko‘rinadi. Ularni eslab qoling va yozing.<br>To‘g‘ri bo‘lsa — uzunlik bittaga oshadi.<div class="row" style="justify-content:center;margin-top:14px"><button type="button" data-a="dstart">Boshlash</button></div></div>`;
 else if(ph=='show')main=`<div class="xt-big" aria-live="polite">${esc(d.cur)}</div><div class="xt-cd2" aria-hidden="true"><i style="animation-duration:${d.ms}ms"></i></div><p class="small muted" style="text-align:center">Eslab qoling…</p>`;
 else if(ph=='paused')main=`<div class="empty">To‘xtatildi.<div class="row" style="justify-content:center;margin-top:12px"><button type="button" data-a="dshow">Qayta ko‘rsatish</button></div></div>`;
 else if(ph=='input')main=`<label class="f" for="xt-dg">${d.len} ta belgini kiriting</label><div class="row" style="margin-top:6px"><input id="xt-dg" ${o.dmode=='raqam'?'inputmode="numeric"':''} autocomplete="off" autocapitalize="characters" spellcheck="false" class="xt-inp"><button type="button" data-a="dok">Tekshirish</button></div>`;
 else if(ph=='res'||ph=='over'){const c=d.last;main=`<div style="text-align:center"><b style="font-size:20px" class="${c.ok?'ok':'bad'}">${c.ok?'To‘g‘ri!':'Xato'}</b></div><div class="xt-cmp">${c.cells.map(x=>`<span class="${x.ok?'':'no'}">${esc(x.w||'·')}${x.ok?'':`<small>${esc(x.g||'—')}</small>`}</span>`).join('')}</div>
  ${ph=='over'?`<p style="text-align:center">O‘yin tugadi. Eng uzun to‘g‘ri qator: <b>${d.score}</b> ta belgi.</p><div class="row" style="justify-content:center"><button type="button" data-a="dstart">Qayta boshlash</button></div>`:`<div class="row" style="justify-content:center"><button type="button" data-a="dnext">Davom etish</button></div>`}`}
 B.innerHTML=`<div class="xt-wrap"><div><div class="xt-bar"><div><small>Uzunlik</small><span class="v">${d?d.len:o.dstart}</span></div><div><small>Eng yaxshi</small><span class="v">${d?d.score:0}</span></div><div><small>Rekord</small><span class="v">${best}</span></div>${d?`<div><small>Imkoniyat</small>${hearts(d.lives,o.lives)}</div>`:''}</div>${main}</div>
 <div class="box xt-set"><span class="lbl">Belgilar</span>${seg('dmode',[['raqam','Raqamlar'],['harf','Harflar'],['aral','Aralash']],o.dmode)}
 <span class="lbl">Boshlang‘ich uzunlik</span>${seg('dstart',[[3,'3'],[4,'4'],[5,'5'],[6,'6'],[7,'7']],o.dstart)}
 <span class="lbl">Ko‘rsatish vaqti</span>${seg('dtime',[['auto','Avto'],[2,'2 s'],[3,'3 s'],[5,'5 s'],[10,'10 s']],o.dtime)}
 <p class="small muted" style="margin:8px 0 0">Avto rejimda vaqt uzunlikka qarab oshadi: ${num(showMs(o.dstart,'auto')/1000,1)} s dan boshlanadi. Bo‘shliq va tirelar hisobga olinmaydi.</p></div></div>`;
 if(ph=='input'){const i=$('xt-dg');if(i&&i.focus)try{i.focus()}catch(e){}}}
function dStart(){clearAll();D={len:+st.opt.dstart,lives:st.opt.lives,score:0,phase:'idle',cur:'',rounds:0};dShow(true)}
function dShow(fresh){if(!D)return;if(fresh||!D.cur)D.cur=genDigits(D.len,st.opt.dmode);D.ms=showMs(D.len,st.opt.dtime);D.phase='show';drawRaqam($('xt-body'));later(()=>{if(!D||D.phase!='show')return;D.phase='input';drawRaqam($('xt-body'))},D.ms)}
function dCheck(val){if(!D||D.phase!='input')return;const c=cmpDigits(D.cur,val);D.last=c;D.rounds++;
 if(c.ok){D.score=Math.max(D.score,D.len);D.len++;D.phase='res'}
 else{buzz();D.lives--;D.phase=D.lives<=0?'over':'res'}
 if(D.phase=='over')dOver();else drawRaqam($('xt-body'))}
function dOver(){const m=st.opt.dmode;const prev=st.best.raqam[m]||0;if(D.score>prev){st.best.raqam[m]=D.score;toast('Yangi rekord: '+D.score+' ta belgi!')}
 st.stats.raqam.pl++;st.stats.raqam.sum+=D.score;addHist('raqam',`Raqamlar · ${({raqam:'raqamlar',harf:'harflar',aral:'aralash'})[m]} · ${D.score} ta belgi`,D.score);save();drawRaqam($('xt-body'))}

/* ---------- 4. nima yo‘qoldi ---------- */
function drawYoq(B){if(!B)return;const o=st.opt;const best=st.best.yoq.best||0;const y=Y;const ph=y?y.phase:'idle';let main='';
 const cell=x=>x<0?'<span class="gap" aria-label="bo‘sh joy"></span>':`<span>${esc(YPOOL[x])}</span>`;
 if(!y||ph=='idle')main=`<div class="empty">Bir nechta narsa ko‘rsatiladi. Keyin ulardan bittasi yo‘qoladi — qaysi biri ekanini toping.<div class="row" style="justify-content:center;margin-top:14px"><button type="button" data-a="ystart">Boshlash</button></div></div>`;
 else if(ph=='show')main=`<div class="xt-yg">${y.r.items.map(cell).join('')}</div><div class="xt-cd2" aria-hidden="true"><i style="animation-duration:${y.ms}ms"></i></div><p class="small muted" style="text-align:center">${y.r.items.length} ta narsani eslab qoling…</p>`;
 else if(ph=='blank')main=`<div class="xt-yg">${y.r.items.map(()=>'<span></span>').join('')}</div>`;
 else if(ph=='paused')main=`<div class="empty">To‘xtatildi.<div class="row" style="justify-content:center;margin-top:12px"><button type="button" data-a="yshow">Qayta ko‘rsatish</button></div></div>`;
 else{const done=ph=='res'||ph=='over';main=`<div class="xt-yg">${y.r.after.map(cell).join('')}</div><p style="text-align:center;font-weight:600;margin:12px 0 0">${done?(y.ok?'<span class="ok">To‘g‘ri!</span>':'<span class="bad">Xato.</span> Yo‘qolgani: '+esc(YPOOL[y.r.missing])):'Qaysi biri yo‘qoldi?'}</p>
  <div class="xt-ch">${y.r.choices.map(x=>`<button type="button" data-a="ypick" data-v="${x}" class="${done?(x==y.r.missing?'ok':x==y.pick?'no':''):''}" ${done?'disabled':''} aria-label="${esc(YPOOL[x])}">${esc(YPOOL[x])}</button>`).join('')}</div>
  ${ph=='over'?`<p style="text-align:center">O‘yin tugadi. To‘g‘ri javoblar: <b>${y.score}</b></p><div class="row" style="justify-content:center"><button type="button" data-a="ystart">Qayta boshlash</button></div>`:done?`<div class="row" style="justify-content:center;margin-top:12px"><button type="button" data-a="ynext">Keyingi</button></div>`:''}`}
 B.innerHTML=`<div class="xt-wrap"><div><div class="xt-bar"><div><small>Narsalar</small><span class="v">${y?y.k:o.ystart}</span></div><div><small>Ball</small><span class="v">${y?y.score:0}</span></div><div><small>Rekord</small><span class="v">${best}</span></div>${y?`<div><small>Imkoniyat</small>${hearts(y.lives,o.lives)}</div>`:''}</div>${main}</div>
 <div class="box xt-set"><span class="lbl">Boshlang‘ich soni</span>${seg('ystart',[[3,'3'],[4,'4'],[5,'5'],[6,'6'],[8,'8']],o.ystart)}
 <label class="ck" style="margin-top:8px"><input type="checkbox" data-c="yshuf" ${o.yshuf?'checked':''}>Qiyinroq: qolganlarning o‘rni almashadi</label>
 <span class="lbl">Imkoniyatlar soni (Ketma-ketlik, Raqamlar va shu o‘yin)</span>${seg('lives',[[1,'1'],[3,'3'],[5,'5']],o.lives)}
 <p class="small muted" style="margin:8px 0 0">Har to‘g‘ri javobdan keyin narsalar soni bittaga oshadi (eng ko‘pi 18 ta). Klaviaturada <kbd>1</kbd>–<kbd>6</kbd> bilan javob tanlash mumkin.</p></div></div>`}
function yStart(){clearAll();Y={k:+st.opt.ystart,lives:st.opt.lives,score:0,phase:'idle'};yRound()}
function yRound(){if(!Y)return;Y.r=genRound(Math.min(18,Y.k),YPOOL.length,null,Y.k>=8?6:4,st.opt.yshuf);Y.pick=null;Y.ok=null;yShow()}
function yShow(){if(!Y)return;Y.ms=Math.round(1500+Y.k*450);Y.phase='show';drawYoq($('xt-body'));
 later(()=>{if(!Y||Y.phase!='show')return;Y.phase='blank';drawYoq($('xt-body'));later(()=>{if(!Y||Y.phase!='blank')return;Y.phase='ask';drawYoq($('xt-body'))},600)},Y.ms)}
function yPick(v){if(!Y||Y.phase!='ask')return;Y.pick=v;Y.ok=v==Y.r.missing;if(Y.ok){Y.score++;Y.k=Math.min(18,Y.k+1);Y.phase='res'}else{buzz();Y.lives--;Y.phase=Y.lives<=0?'over':'res'}
 if(Y.phase=='over'){const prev=st.best.yoq.best||0;if(Y.score>prev){st.best.yoq.best=Y.score;toast('Yangi rekord: '+Y.score+'!')}st.stats.yoq.pl++;st.stats.yoq.sum+=Y.score;addHist('yoq',`Nima yo‘qoldi? · ${Y.score} ta to‘g‘ri`,Y.score);save()}
 drawYoq($('xt-body'))}

/* ---------- natijalar va qoidalar ---------- */
function drawStats(B){const s=st.stats,b=st.best;const H=st.hist.slice().reverse().slice(0,25);
 const MN={juft:'Juftlar',ketma:'Ketma-ketlik',raqam:'Raqamlar',yoq:'Nima yo‘qoldi?'};
 B.innerHTML=`<div class="grid" style="margin-bottom:14px"><div class="stat hi"><small>Jami o‘yinlar</small><b>${s.juft.pl+s.ketma.pl+s.raqam.pl+s.yoq.pl}</b></div><div class="stat"><small>Ketma-ketlik rekordi</small><b>${Math.max(0,...Object.values(b.ketma).map(Number))} qadam</b></div><div class="stat"><small>Raqamlar rekordi</small><b>${b.raqam.raqam||0} ta</b><small>harflar: ${b.raqam.harf||0}, aralash: ${b.raqam.aral||0}</small></div><div class="stat"><small>Nima yo‘qoldi?</small><b>${b.yoq.best||0} ball</b></div></div>
 <h3>Juftlar — rekordlar (yakka o‘yin)</h3><div class="scroll"><table class="xt-tbl"><tr><th>O‘lcham</th><th class="n">Juftlar</th><th class="n">Eng kam yurish</th><th class="n">Eng tez</th><th>Yulduz</th><th>Mavzu</th></tr>
 ${SIZES.map(([k,c,r])=>{const x=b.juft[k];return`<tr><td>${c}×${r}</td><td class="n">${c*r/2}</td><td class="n">${x?x.mv:'—'}</td><td class="n">${x?fmtT(x.t):'—'}</td><td>${x?'★'.repeat(x.st||1):'—'}</td><td>${x&&THEMES[x.th]?THEMES[x.th].t:'—'}</td></tr>`}).join('')}</table></div>
 <p class="small muted">Juftlar: ${s.juft.pl} ta o‘yin, jami vaqt ${fmtT(s.juft.tm)}${s.juft.pl?', o‘rtacha '+fmtT(s.juft.tm/s.juft.pl):''}.</p>
 <h3>O‘rtacha natijalar</h3><div class="bars">${[['ketma','Ketma-ketlik','qadam'],['raqam','Raqamlar','belgi'],['yoq','Yo‘qolgan','ball']].map(([k,l,u])=>{const a=s[k].pl?s[k].sum/s[k].pl:0;const mx=Math.max(1,k=='ketma'?Math.max(0,...Object.values(b.ketma).map(Number)):k=='raqam'?Math.max(b.raqam.raqam||0,b.raqam.harf||0,b.raqam.aral||0):(b.yoq.best||0));return`<div class="bar"><span>${l}</span><div><i style="width:${Math.min(100,a/mx*100)}%"></i></div><span class="mono">${num(a,1)} ${u}</span></div>`}).join('')}</div>
 <h3>Ketma-ketlik rekordlari</h3><div class="row tight">${[4,6,9].map(n=>`<span class="chip">${n} tugma: <b>${b.ketma[n]||0}</b></span>`).join('')}</div>
 <h3>So‘nggi o‘yinlar</h3>${H.length?`<ul class="list">${H.map(h=>`<li><span class="tag">${MN[h.m]||''}</span><span class="grow small">${esc(h.txt)}</span><span class="muted small">${fshort(pd(h.d))}</span></li>`).join('')}</ul>`:'<p class="muted">Hali o‘yinlar yo‘q.</p>'}
 <div class="row" style="margin-top:16px"><button type="button" class="ghost sm" data-a="scopy">Natijalarni nusxalash</button><button type="button" class="danger sm" data-a="sreset">Natijalarni tozalash</button></div>`}
function drawRules(B){const K2=[['← ↑ → ↓','Juftlar: kartalar orasida yurish'],['Enter / Space','Juftlar: kartani ochish'],['1 – 9','Ketma-ketlik: rangli tugmalar'],['Space','Ketma-ketlik: boshlash'],['Enter','Raqamlar: javobni tekshirish'],['1 – 6','Nima yo‘qoldi?: javob tanlash']];
 B.innerHTML=`<div class="split"><div><h3 style="margin-top:0">Juftlar</h3><p>Barcha kartalar yopiq. Har yurishda ikkita kartani oching: rasmlar bir xil bo‘lsa, ular ochiq qoladi. Aks holda yana yopiladi — joylashuvini eslab qoling. Ikki kishilik rejimda juft topgan o‘yinchi yana yuradi.</p>
 <p class="small muted">Yulduzlar: yurishlar soni juftlar sonining 1,5 baravaridan oshmasa — 3 yulduz, 2,2 baravarigacha — 2 yulduz.</p>
 <h3>Ketma-ketlik</h3><p>Tugmalar navbat bilan yonadi va ohang chaladi. Xuddi shu tartibda bosing. Har darajada ketma-ketlikka bitta qadam qo‘shiladi va tezlik biroz oshadi.</p>
 <h3>Raqamlar</h3><p>Belgilar qatori bir necha soniya ko‘rinadi. Yashiringandan keyin uni yozing. Har to‘g‘ri javobdan keyin qator bittaga uzayadi.</p>
 <h3>Nima yo‘qoldi?</h3><p>Narsalarni eslab qoling. Qisqa tanaffusdan keyin bittasi yo‘qoladi — variantlardan uni toping.</p></div>
 <div><h3 style="margin-top:0">Klaviatura</h3><table class="keys">${K2.map(([k,t])=>`<tr><td>${k.split(' / ').map(y=>`<kbd>${esc(y)}</kbd>`).join(' <span class="muted small">yoki</span> ')}</td><td>${esc(t)}</td></tr>`).join('')}</table>
 <p class="small muted">Tugmalar faqat Xotira o‘yini ochiq turganda ishlaydi. Boshqa bo‘lim yoki ilovaga o‘tsangiz, ko‘rsatish to‘xtaydi va taymer pauzaga qo‘yiladi.</p>
 <h3>Foydali usullar</h3><ul style="padding-left:20px" class="stack"><li>Raqamlarni 3–4 tadan guruhlab eslang: 482 915 7.</li><li>Ranglar ketma-ketligini ohang bilan birga “kuylab” eslash oson.</li><li>Narsalarni hikoya qilib bog‘lang: olma mushukka tushdi…</li></ul></div></div>`}

/* ---------- hodisalar ---------- */
async function onClick(e){const b=e.target.closest&&e.target.closest('[data-a]');if(!b||!el.contains(b))return;const a=b.dataset.a,d=b.dataset;
 if(a=='tab'){setTab(d.t);return}
 if(a=='opt'){const o=st.opt;const k=d.o;let v=d.v;if(['players','pads','dstart','ystart','lives'].includes(k))v=+v;else if(k=='dtime'&&v!='auto')v=+v;o[k]=v;save();
  if(k=='pads'){clearAll();K=null}
  if(k=='dmode'||k=='dstart'){if(D&&D.phase!='over'){clearAll();D=null}}
  if(k=='ystart'){if(Y&&Y.phase!='over'){clearAll();Y=null}}
  draw();return}
 if(a=='jstart'){startPairs();return}
 if(a=='card'){cur=+d.i;flip(+d.i);return}
 if(a=='jshare'){if(J)copy(`Xotira o‘yini · Juftlar ${J.cols}×${J.rows} (${THEMES[J.theme].t}): ${J.moves} yurish, ${fmtT(J.t)}, ${'★'.repeat(starsFor(J.moves,J.cards.length/2))}`,b);return}
 if(a=='kstart'){kStart();return}
 if(a=='kreplay'){if(K&&K.phase=='paused')kPlay(300);return}
 if(a=='kstop'){clearAll();if(K&&K.seq.length>1)kOver();else{K=null;drawKetma($('xt-body'))}return}
 if(a=='pad'){kPress(+d.i);return}
 if(a=='dstart'){dStart();return}
 if(a=='dshow'){if(D&&D.phase=='paused')dShow(false);return}
 if(a=='dok'){const i=$('xt-dg');dCheck(i?i.value:'');return}
 if(a=='dnext'){if(D&&D.phase=='res')dShow(true);return}
 if(a=='ystart'){yStart();return}
 if(a=='yshow'){if(Y&&Y.phase=='paused')yShow();return}
 if(a=='ypick'){yPick(+d.v);return}
 if(a=='ynext'){if(Y&&Y.phase=='res')yRound();return}
 if(a=='scopy'){const b2=st.best;copy(`Xotira o‘yini natijalari\nJuftlar: ${SIZES.map(([k])=>b2.juft[k]?k.replace('x','×')+' — '+b2.juft[k].mv+' yurish, '+fmtT(b2.juft[k].t):'').filter(Boolean).join('; ')||'—'}\nKetma-ketlik: ${[4,6,9].map(n=>n+' tugma — '+(b2.ketma[n]||0)).join(', ')}\nRaqamlar: ${b2.raqam.raqam||0}, harflar: ${b2.raqam.harf||0}, aralash: ${b2.raqam.aral||0}\nNima yo‘qoldi?: ${b2.yoq.best||0}`,b);return}
 if(a=='sreset'){if(!await confirmBox('Barcha rekordlar, statistika va tarix o‘chirilsinmi?','Tozalash',true))return;const old={b:st.best,s:st.stats,h:st.hist};st.best={juft:{},ketma:{},raqam:{},yoq:{}};st.stats={juft:{pl:0,won:0,tm:0},ketma:{pl:0,sum:0},raqam:{pl:0,sum:0},yoq:{pl:0,sum:0}};st.hist=[];save();draw();
  toast('Natijalar tozalandi',{undo:()=>{st.best=old.b;st.stats=old.s;st.hist=old.h;save();draw()}});return}}
function onChange(e){const t=e.target;if(t.dataset&&t.dataset.c){st.opt[t.dataset.c]=!!t.checked;save()}}
function onInput(e){const t=e.target;if(t.dataset&&t.dataset.nm!=null&&t.dataset.nm!==''){st.opt.names[+t.dataset.nm]=String(t.value||'').slice(0,20);save()}}
function moveCur(dr,dc){if(!J)return;const n=J.cards.length;if(cur<0||cur>=n)cur=0;else{const r=(Math.floor(cur/J.cols)+dr+J.rows)%J.rows,c=(cur%J.cols+dc+J.cols)%J.cols;cur=r*J.cols+c}
 $$('.xt-cd',el).forEach(b=>b.setAttribute('tabindex',+b.dataset.i==cur?'0':'-1'));const b=el.querySelector(`.xt-cd[data-i="${cur}"]`);if(b&&b.focus)try{b.focus({preventScroll:false})}catch(e){}}
function onKey(e){if(!visible||!el||el.hidden)return;if(document.querySelector('.modal,.pal'))return;
 const tg=e.target&&e.target.tagName||'';if(/INPUT|TEXTAREA|SELECT/.test(tg)||(e.target&&e.target.isContentEditable))return;
 if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;const tab=st.ui.tab;
 const onBtn=e.target&&e.target.closest&&e.target.closest('button');
 if(tab=='juft'&&J){const mv={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[k];if(mv){e.preventDefault();moveCur(mv[0],mv[1]);return}
  if((k=='Enter'||k==' ')&&!onBtn){e.preventDefault();flip(cur)}return}
 if(tab=='ketma'){if(/^[1-9]$/.test(k)&&K&&K.phase=='input'){e.preventDefault();kPress(+k-1);return}
  if(k==' '&&!onBtn){e.preventDefault();if(!K||K.phase=='over')kStart();else if(K.phase=='paused')kPlay(300)}return}
 if(tab=='yoq'&&Y&&Y.phase=='ask'&&/^[1-9]$/.test(k)){const x=Y.r.choices[+k-1];if(x!=null){e.preventDefault();yPick(x)}return}
 if(tab=='yoq'&&Y&&(Y.phase=='res')&&k=='Enter'&&!onBtn){e.preventDefault();yRound();return}
 if(tab=='raqam'&&D&&D.phase=='res'&&k=='Enter'&&!onBtn){e.preventDefault();dShow(true)}}
function onElKey(e){const t=e.target;if(t&&t.id=='xt-dg'&&e.key=='Enter'){e.preventDefault();dCheck(t.value);return}
 if(t.closest&&t.closest('#xt-tabs')&&(e.key=='ArrowRight'||e.key=='ArrowLeft')){const ks=TABS.map(x=>x[0]);const i=(ks.indexOf(st.ui.tab)+(e.key=='ArrowRight'?1:ks.length-1))%ks.length;setTab(ks[i]);const bs=$$('#xt-tabs button',el);bs[i]&&bs[i].focus()}}
function onVis(){if(!J)return;syncClock()}

FI.app('xotira',{
 init(sec){el=sec;st=load();render();el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);el.addEventListener('keydown',onElKey);document.addEventListener('visibilitychange',onVis)},
 onShow(){visible=true;if(!el)return;if(!keyOn){document.addEventListener('keydown',onKey);keyOn=true}draw()},
 onHide(){visible=false;if(keyOn){document.removeEventListener('keydown',onKey);keyOn=false}pauseAll();if(tickT){clearInterval(tickT);tickT=null}save()},
 summary(){const s=st||load();const b=s.best||{};const bj=b.juft||{};const k=Object.values(b.ketma||{}).map(Number);const tot=['juft','ketma','raqam','yoq'].reduce((a,m)=>a+((s.stats&&s.stats[m]&&s.stats[m].pl)||0),0);
  if(!tot)return{value:'4 o‘yin',label:'juftlar, ketma-ketlik, raqamlar'};
  const r=(b.raqam&&b.raqam.raqam)||0;return{value:tot+' ta o‘yin',label:`ketma-ketlik rekordi ${k.length?Math.max(...k):0} · raqamlar ${r}${bj['4x4']?' · 4×4: '+bj['4x4'].mv+' yurish':''}`}},
 _t:{state:()=>({J,K,D,Y}),deal,newPairs,pairFlip,pairResolve,starsFor,seqExtend,seqCheck,genDigits,cmpDigits,normD,showMs,genRound,rng,shuffle,THEMES,SIZES,YPOOL,fmtT}
});
})();
