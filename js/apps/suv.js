/* ====== Suv ichish ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,addM,dayDiff,num,pnum,uid,OYLAR,HKs,cap,fdate,fshort,toast,modal,confirmBox,promptBox,copy}=FI;
const K='suv';
const ACT={kam:['Kam harakat','asosan o‘tirib ishlash',0],orta:['O‘rtacha','kuniga 30–60 daqiqa yurish yoki mashq',350],yuqori:['Yuqori','sport, og‘ir jismoniy ish',700]};
const HOT=500,PERKG=30;
const DRINKS=[['suv','Suv',1],['mineral','Mineral suv',1],['choy','Choy',.9],['qahva','Qahva',.8],['sut','Sut',.9],['sharbat','Sharbat',.85],['kompot','Kompot',.9],['ayron','Ayron',.9],['gazli','Gazli ichimlik',.8],['shorva','Sho‘rva',.7]];
const DCOL=['#1d6fb8','#0f8a8a','#2b9348','#8a5a2b','#9aa0a6','#ff9f1c','#d63384','#6aa8e0','#c62828','#b7791f','#8e44ad','#4f46e5'];
const t2m=t=>{const m=String(t||'').match(/^(\d{1,2}):(\d{2})$/);return m&&+m[1]<24&&+m[2]<60?+m[1]*60+ +m[2]:null};
const hm=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())};

/* ---------- hisob-kitob (sof funksiyalar) ---------- */
/* kunlik me’yor: vazn × 30 ml + faollik qo‘shimchasi + issiq havo (+500 ml), 50 ml gacha yaxlitlanadi */
function goalCalc(w,act,hot){w=+w||0;if(w<=0)return 2000;const g=w*PERKG+(ACT[act]?ACT[act][2]:0)+(hot?HOT:0);return Math.min(6000,Math.max(1200,Math.round(g/50)*50))}
const effOf=e=>Math.round((+e.ml||0)*(e.c!=null?+e.c:1));
const dayEff=(log,d)=>(log[d]||[]).reduce((a,e)=>a+effOf(e),0);
const dayRaw=(log,d)=>(log[d]||[]).reduce((a,e)=>a+(+e.ml||0),0);
/* seriya: me’yor bajarilgan ketma-ket kunlar (bugun hali bajarilmagan bo‘lsa, kechadan sanaladi) */
function streak(log,goals,defGoal,t0){const met=d=>dayEff(log,d)>=(goals[d]||defGoal);const t=pd(t0);let i=met(ds(t))?0:1,cur=0;
 while(met(ds(addD(t,-i)))){cur++;i++;if(i>3650)break}
 const days=Object.keys(log).filter(d=>(log[d]||[]).length).sort();let best=0,run=0,prev=null;
 days.forEach(d=>{if(met(d)){run=prev&&dayDiff(pd(prev),pd(d))==1&&met(prev)?run+1:1;best=Math.max(best,run)}prev=d});return{cur,best:Math.max(best,cur)}}
function fmtV(ml,unit){return unit=='l'?num(ml/1000,ml%1000==0?1:2)+' l':num(Math.round(ml))+' ml'}
/* faol soatlar ichida hozirgacha ichilishi kerak bo‘lgan taxminiy miqdor */
function pace(goal,from,to,nowMin){const a=t2m(from),b=t2m(to);if(a==null||b==null||b<=a)return goal;if(nowMin<=a)return 0;if(nowMin>=b)return goal;return Math.round(goal*(nowMin-a)/(b-a)/10)*10}
function periodStats(log,goals,defGoal,t0,n){const R={days:[],sum:0,met:0,logged:0,best:null};for(let i=n-1;i>=0;i--){const d=ds(addD(pd(t0),-i)),v=dayEff(log,d),g=goals[d]||defGoal;R.days.push({d,v,g});
 if((log[d]||[]).length){R.sum+=v;R.logged++;if(v>=g)R.met++;if(!R.best||v>R.best.v)R.best={d,v}}}R.avg=R.logged?Math.round(R.sum/R.logged):0;return R}
/* eslatma kerakmi: faol oraliqda, oxirgi ichish/eslatmadan beri N daqiqa o‘tgan bo‘lsa */
function remDue(rem,nowMs,lastMs,metToday){if(!rem||!rem.on)return false;if(metToday&&rem.stopMet)return false;const d=new Date(nowMs),m=d.getHours()*60+d.getMinutes(),a=t2m(rem.from),b=t2m(rem.to);
 if(a!=null&&b!=null&&(m<a||m>=b))return false;return nowMs-(lastMs||0)>=(+rem.every||60)*6e4}

/* ---------- ma’lumot ---------- */
function base(){return{v:1,prof:{w:70,act:'orta',hot:false,mode:'auto',manual:2000},unit:'ml',
 cups:[{id:'c1',n:'Stakan',ml:250},{id:'c2',n:'Krujka',ml:350},{id:'c3',n:'Shisha',ml:500},{id:'c4',n:'Ho‘plam',ml:100}],
 drinks:DRINKS.map(([k,n,c],i)=>({k,n,c,col:DCOL[i%DCOL.length]})),log:{},goals:{},
 rem:{on:false,every:60,from:'08:00',to:'22:00',beep:true,notify:false,stopMet:true},ui:{tab:'bugun',dk:'suv',per:7,cm:0,sel:''}}}
function seed(){const st=base(),t=pd(today()),now=Date.now();let sd=5;const R=()=>(sd=(sd*9301+49297)%233280)/233280;const g=goalCalc(70,'orta',false);
 const add=(d,h,mi,ml,k)=>{const at=new Date(d.getFullYear(),d.getMonth(),d.getDate(),h,mi).getTime();if(at>now)return;const dr=st.drinks.find(x=>x.k==k);(st.log[ds(d)]=st.log[ds(d)]||[]).push({id:uid(),at,ml,k,c:dr?dr.c:1})};
 for(let i=24;i>=0;i--){const d=addD(t,-i);if(i>0&&R()<.08)continue;st.goals[ds(d)]=g;const target=i==0?99999:g*(.62+R()*.62);let sum=0,h=7,mi=20;
  while(sum<target&&h<23){const r=R(),k=r<.6?'suv':r<.8?'choy':r<.88?'qahva':r<.94?'sharbat':'sut',ml=k=='qahva'?200:k=='choy'?300:[250,250,350,500][Math.floor(R()*4)];
   add(d,h,mi,ml,k);sum+=ml*(st.drinks.find(x=>x.k==k).c);h+=1+Math.floor(R()*2);mi=Math.floor(R()*60);if(i==0&&h>=new Date().getHours())break}}
 return st}
function fix(st){const b=base();st.prof=Object.assign(b.prof,st.prof||{});if(!ACT[st.prof.act])st.prof.act='orta';if(!Array.isArray(st.cups)||!st.cups.length)st.cups=b.cups;if(!Array.isArray(st.drinks)||!st.drinks.length)st.drinks=b.drinks;
 if(!st.drinks.some(d=>d.k=='suv'))st.drinks.unshift({k:'suv',n:'Suv',c:1,col:DCOL[0]});if(!st.log||typeof st.log!='object')st.log={};if(!st.goals||typeof st.goals!='object')st.goals={};
 st.rem=Object.assign(b.rem,st.rem||{});st.ui=Object.assign(b.ui,st.ui||{});if(st.unit!='l')st.unit='ml';return st}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=seed();S.set(K,n);return n}

/* ---------- holat ---------- */
let st=null,el=null,viewT=null,remT=null,ac=null,lastRem=0,remSince=0;
const save=()=>S.set(K,st);
const goalNow=s=>{s=s||st;return s.prof.mode=='manual'?Math.max(500,+s.prof.manual||2000):goalCalc(s.prof.w,s.prof.act,s.prof.hot)};
const goalOf=(d,s)=>{s=s||st;return d==today()?goalNow(s):(s.goals[d]||goalNow(s))};
const F=ml=>fmtV(ml,st.unit);
const drink=k=>st.drinks.find(d=>d.k==k)||{k,n:k,c:1,col:DCOL[0]};
const lastAt=s=>{const L=(s.log[today()]||[]);return L.length?Math.max(...L.map(e=>e.at)):0};

/* ---------- ovoz va eslatma ---------- */
function ensureAC(){try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C()}if(ac.state=='suspended')ac.resume()}catch(e){return null}return ac}
function beep(){if(!ac||ac.state!='running')return;try{const t=ac.currentTime+.02;[[523,0],[784,.16],[1046,.32]].forEach(([f,x])=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t+x);g.gain.exponentialRampToValueAtTime(.18,t+x+.02);g.gain.exponentialRampToValueAtTime(.0001,t+x+.25);o.connect(g);g.connect(ac.destination);o.start(t+x);o.stop(t+x+.27)})}catch(e){}}
/* Eslatma takti: foydalanuvchi yoqqan bo‘lsa, sahifa ochiq turgan butun vaqt (boshqa ilovaga o‘tilganda ham) har 30 soniyada yengil tekshiruv bajariladi.
   Sahifa yopilsa, eslatmalar ishlamaydi — bu ilovada ochiq aytilgan. O‘chirilganda takt to‘xtaydi. */
function remCheck(){const s=st||S.get(K,null);if(!s||!s.rem||!s.rem.on){remStop();return}const fs=s.prof?fix(JSON.parse(JSON.stringify(s))):base();
 const now=Date.now(),g=goalNow(fs),v=dayEff(fs.log,today()),last=Math.max(lastAt(fs),lastRem,remSince);
 if(!remDue(fs.rem,now,last,v>=g))return;lastRem=now;const left=Math.max(0,g-v),body=`Bugun ${fmtV(v,fs.unit)} / ${fmtV(g,fs.unit)}`+(left?` · yana ${fmtV(left,fs.unit)}`:'');let shown=false;
 if(fs.rem.notify&&window.Notification&&Notification.permission=='granted'&&document.visibilityState!='visible'){try{const n=new Notification('Suv ichish vaqti',{body,tag:'fi-suv'});n.onclick=()=>{window.focus();n.close()};shown=true}catch(e){}}
 if(!shown||document.visibilityState=='visible')toast('Suv ichish vaqti! '+body,{ms:9000});if(fs.rem.beep)beep()}
function remStart(){if(!remT){remSince=Date.now();remT=setInterval(remCheck,30000)}}
function remStop(){clearInterval(remT);remT=null}
document.addEventListener('pointerdown',()=>{if(remT)ensureAC()},{passive:true});
(function(){const s=S.get(K,null);if(s&&s.rem&&s.rem.on)remStart()})();

const CSS=`<style>
#suv .sw-top{display:grid;grid-template-columns:auto minmax(0,1fr);gap:20px;align-items:center}
#suv .sw-vis{display:flex;gap:18px;align-items:flex-end}
#suv .sw-ring{position:relative;width:150px;height:150px;flex:none}
#suv .sw-ring svg{width:150px;height:150px;transform:rotate(-90deg)}
#suv .sw-ring circle{fill:none;stroke-width:12}
#suv .sw-ring .bg{stroke:var(--soft2)}
#suv .sw-ring .fg{stroke:var(--info);stroke-linecap:round;transition:stroke-dashoffset .8s ease}
#suv .sw-ring.done .fg{stroke:var(--ok)}
#suv .sw-ring .in{position:absolute;inset:0;display:grid;place-items:center;text-align:center;line-height:1.15}
#suv .sw-ring .in b{font-size:30px;font-variant-numeric:tabular-nums}
#suv .sw-ring .in small{color:var(--mut);font-size:12px;display:block}
#suv .sw-glass{width:78px;height:118px;border:3px solid color-mix(in srgb,var(--info) 45%,var(--line));border-top-width:0;border-radius:4px 4px 18px 18px;position:relative;overflow:hidden;background:var(--soft);flex:none;clip-path:polygon(0 0,100% 0,90% 100%,10% 100%)}
#suv .sw-glass i{position:absolute;left:0;right:0;bottom:0;height:0;background:linear-gradient(180deg,color-mix(in srgb,var(--info) 55%,#fff),var(--info));transition:height .9s cubic-bezier(.3,1.3,.5,1)}
#suv .sw-glass i::before{content:"";position:absolute;left:-50%;top:-6px;width:200%;height:12px;background:radial-gradient(circle at 10px -2px,transparent 9px,color-mix(in srgb,var(--info) 55%,#fff) 10px) 0 0/20px 12px repeat-x;animation:swWave 3s linear infinite}
@keyframes swWave{to{transform:translateX(20px)}}
#suv .sw-big{font-size:clamp(28px,5vw,40px);font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums;line-height:1.1}
#suv .sw-cups{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}
#suv .sw-cup{display:flex;flex-direction:column;align-items:center;gap:2px;background:color-mix(in srgb,var(--info) 10%,var(--soft));color:var(--ink);border:1px solid transparent;border-radius:14px;padding:10px 6px;min-height:76px;white-space:normal}
#suv .sw-cup:hover{border-color:var(--info);background:color-mix(in srgb,var(--info) 16%,var(--soft))}
#suv .sw-cup b{font-size:18px;font-variant-numeric:tabular-nums}
#suv .sw-cup small{color:var(--mut);font-size:12px;font-weight:500}
#suv .sw-dk .chip i{width:10px;height:10px;border-radius:50%;display:inline-block}
#suv .sw-tl{list-style:none;padding:0;margin:0}
#suv .sw-tl li{display:grid;grid-template-columns:52px 12px minmax(0,1fr) auto auto;gap:8px;align-items:center;padding:7px 0;border-bottom:1px solid var(--line)}
#suv .sw-tl .t{font:600 15px 'Geist Mono',ui-monospace,monospace;font-variant-numeric:tabular-nums}
#suv .sw-tl .d{width:12px;height:12px;border-radius:50%}
#suv .sw-tl .v{font-variant-numeric:tabular-nums;text-align:right;font-weight:600}
#suv .sw-rem{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;border:1px solid var(--line);border-radius:12px;padding:10px 14px;margin:14px 0;font-size:14px}
#suv .sw-rem.on{border-color:var(--info)}
#suv .sw-ch{display:flex;align-items:flex-end;gap:3px;height:170px;position:relative;padding-top:8px;border-bottom:1px solid var(--line)}
#suv .sw-ch div{flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:100%;min-width:0}
#suv .sw-ch i{display:block;background:var(--info);border-radius:4px 4px 0 0;min-height:2px;opacity:.85}
#suv .sw-ch i.ok{background:var(--ok)}
#suv .sw-ch .gl{position:absolute;left:0;right:0;border-top:2px dashed var(--warn);pointer-events:none}
#suv .sw-xl{display:flex;gap:3px;font-size:11px;color:var(--mut);margin-top:4px}
#suv .sw-xl span{flex:1;text-align:center;min-width:0;overflow:hidden}
#suv .sw-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
#suv .sw-cal .h{text-align:center;font-size:12px;color:var(--mut)}
#suv .sw-cal button{aspect-ratio:1;min-height:0;padding:0;border-radius:10px;background:var(--soft);color:var(--ink);font-weight:500;font-size:14px;display:grid;place-items:center;position:relative}
#suv .sw-cal button.p1{background:color-mix(in srgb,var(--info) 22%,var(--soft))}
#suv .sw-cal button.p2{background:color-mix(in srgb,var(--info) 45%,var(--soft))}
#suv .sw-cal button.p3{background:var(--ok);color:#fff}
#suv .sw-cal button.td{outline:2px solid var(--acc);outline-offset:-2px}
#suv .sw-cal button.sel{box-shadow:0 0 0 3px var(--ink)}
#suv .sw-cal button:disabled{opacity:.35}
#suv .sw-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:12px 0}
#suv .sw-rw{display:grid;grid-template-columns:minmax(0,1fr) 110px 44px;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line)}
#suv .sw-rw.dr{grid-template-columns:22px minmax(0,1fr) 92px 44px}
#suv .sw-tip{border-left:4px solid var(--info);background:color-mix(in srgb,var(--info) 9%,transparent);border-radius:10px;padding:10px 14px}
@media(max-width:560px){#suv .sw-top{grid-template-columns:minmax(0,1fr)}#suv .sw-vis{justify-content:center}#suv .sw-tl li{grid-template-columns:46px 10px minmax(0,1fr) auto auto;gap:6px}#suv .sw-rw{grid-template-columns:minmax(0,1fr) 84px 40px}#suv .sw-rw.dr{grid-template-columns:18px minmax(0,1fr) 74px 40px}}
</style>`;
const TABS=[['bugun','Bugun'],['tarix','Tarix'],['sozlama','Sozlamalar'],['maslahat','Maslahatlar']];

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Suv ichish</h2><p class="sub">Kunlik me’yor, tez qo‘shish, ichimliklar koeffitsiyenti, eslatma va tarix.</p></div></div>
 <div class="seg" id="sw-tabs" role="tablist" aria-label="Bo‘limlar" style="margin-bottom:14px">${TABS.map(([k,l])=>`<button type="button" role="tab" data-tab="${k}">${l}</button>`).join('')}</div>
 <div id="sw-body"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('keydown',e=>{if(e.target.id=='sw-cml'&&e.key=='Enter'){e.preventDefault();const b=el.querySelector('[data-a=addc]');if(b)b.click()}});
 render()}
function render(){if(!el)return;$$('#sw-tabs button').forEach(b=>{const on=b.dataset.tab==st.ui.tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
 const b=$('sw-body');if(b)b.innerHTML=({bugun:vToday,tarix:vHist,sozlama:vSet,maslahat:vTips}[st.ui.tab]||vToday)();if(st.ui.tab=='bugun')upd(true)}

/* ---------- Bugun ---------- */
function remBar(){const r=st.rem,np=window.Notification?Notification.permission:'none';
 return`<div class="sw-rem${r.on?' on':''}" role="status"><span>${r.on?`<b>Eslatma yoqilgan:</b> har ${r.every} daqiqada, ${esc(r.from)}–${esc(r.to)}${r.notify&&np=='granted'?', bildirishnoma bilan':''}.`:'<b>Eslatma o‘chiq.</b>'} <span class="muted">Eslatma faqat shu sahifa ochiq turganda ishlaydi.</span></span>
 <span class="row tight">${r.on?`<button type="button" class="ghost sm" data-a="remoff">O‘chirish</button>`:`<button type="button" class="sm" data-a="remon">Yoqish</button>`}<button type="button" class="ghost sm" data-a="toset">Sozlash</button></span></div>`}
function vToday(){const u=st.ui;return`<div class="sw-top"><div class="sw-vis"><div class="sw-ring" id="sw-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="bg" cx="60" cy="60" r="52"/><circle class="fg" id="sw-fg" cx="60" cy="60" r="52" stroke-dasharray="326.73" stroke-dashoffset="326.73"/></svg><div class="in"><div><b id="sw-pct">0%</b><small>me’yordan</small></div></div></div>
 <div class="sw-glass" id="sw-gl" role="img" aria-label="Stakan to‘lishi"><i id="sw-gi"></i></div></div>
 <div><div class="sw-big" id="sw-tot" aria-live="polite"></div><div class="muted" id="sw-gl2"></div><div class="small" id="sw-left" style="margin-top:6px"></div><div class="small muted" id="sw-pace"></div><div class="small" id="sw-str" style="margin-top:6px"></div></div></div>
 ${remBar()}
 <h3>Nima ichdingiz?</h3><div class="chips sw-dk" role="group" aria-label="Ichimlik turi">${st.drinks.map(d=>`<button type="button" class="chip${u.dk==d.k?' on':''}" data-a="dk" data-k="${esc(d.k)}" aria-pressed="${u.dk==d.k}"><i style="background:${esc(d.col)}"></i>${esc(d.n)}${d.c!=1?` <small class="muted">×${num(d.c,2)}</small>`:''}</button>`).join('')}</div>
 <div class="sw-cups" style="margin-top:12px">${st.cups.map(c=>`<button type="button" class="sw-cup" data-a="add" data-ml="${c.ml}" aria-label="${esc(c.n)}: ${esc(F(c.ml))} qo‘shish"><b>+${esc(F(c.ml))}</b><small>${esc(c.n)}</small></button>`).join('')}</div>
 <div class="row" style="margin-top:10px"><input id="sw-cml" type="number" inputmode="numeric" min="10" max="3000" placeholder="Boshqa miqdor, ml" aria-label="Boshqa miqdor, millilitr" style="flex:1 1 160px"><button type="button" data-a="addc">Qo‘shish</button><button type="button" class="ghost" data-a="undo" id="sw-undo">Oxirgisini bekor qilish</button></div>
 <p class="muted small">Choy, qahva va boshqa ichimliklar koeffitsiyent bilan hisoblanadi (masalan, 200 ml qahva × 0,8 = 160 ml). Koeffitsiyentlarni sozlamalarda o‘zgartirish mumkin.</p>
 <h3>Bugungi tarix</h3><ul class="sw-tl" id="sw-tl"></ul>`}
function tlH(d){const L=(st.log[d]||[]).slice().sort((a,b)=>b.at-a.at);if(!L.length)return'<li class="muted small" style="display:block">Hali hech narsa qo‘shilmagan.</li>';
 return L.map(e=>{const dr=drink(e.k);return`<li><span class="t">${hm(e.at)}</span><i class="d" style="background:${esc(dr.col)}"></i><span>${esc(dr.n)}${e.c!=null&&e.c!=1?` <span class="muted tiny">≈ ${esc(F(effOf(e)))}</span>`:''}</span><span class="v">${esc(F(e.ml))}</span><button type="button" class="x" data-a="del" data-d="${d}" data-id="${e.id}" aria-label="O‘chirish">×</button></li>`}).join('')}
function upd(first){if(st.ui.tab!='bugun')return;const d=today(),g=goalNow(),v=dayEff(st.log,d),p=g?v/g:0,set=(id,h)=>{const e=$(id);if(e)e.innerHTML=h};
 const apply=()=>{const fg=$('sw-fg');if(fg)fg.setAttribute('stroke-dashoffset',String(326.73*(1-Math.min(1,p))));const gi=$('sw-gi');if(gi)gi.style.height=Math.min(100,p*100)+'%';const r=$('sw-ring');if(r)r.classList.toggle('done',p>=1)};
 if(first)setTimeout(apply,30);else apply();
 set('sw-pct',Math.round(p*100)+'%');set('sw-tot',esc(F(v))+' <span class="muted" style="font-size:.55em;font-weight:500">/ '+esc(F(g))+'</span>');
 set('sw-gl2',st.prof.mode=='manual'?'Me’yor qo‘lda belgilangan':`Me’yor: ${num(st.prof.w)} kg, ${ACT[st.prof.act][0].toLowerCase()} faollik${st.prof.hot?', issiq havo':''}`);
 const left=Math.max(0,g-v),cup=st.cups[0]||{ml:250};set('sw-left',left?`Yana <b>${esc(F(left))}</b> ≈ ${Math.ceil(left/cup.ml)} ta ${esc(cup.n.toLowerCase())}`:'<b class="ok">Bugungi me’yor bajarildi! Barakalla.</b>');
 const n=new Date(),pc=pace(g,st.rem.from,st.rem.to,n.getHours()*60+n.getMinutes());set('sw-pace',left&&pc>0?(v>=pc?`Reja bo‘yicha oldindasiz (hozirgacha ~${esc(F(pc))} kerak edi).`:`Hozirgacha ~${esc(F(pc))} ichish kerak edi — ${esc(F(pc-v))} orqadasiz.`):'');
 const s=streak(st.log,st.goals,g,d);set('sw-str',s.cur?`Seriya: <b>${s.cur} kun</b> ketma-ket me’yor bajarildi${s.best>s.cur?` · rekord ${s.best} kun`:''}`:s.best?`Rekord seriya: ${s.best} kun`:'');
 set('sw-tl',tlH(d));const ub=$('sw-undo');if(ub)ub.disabled=!(st.log[d]||[]).length}
function addDrink(ml,d){ml=Math.round(+ml);if(!(ml>0)||ml>5000){toast('Miqdor 1–5000 ml oralig‘ida bo‘lsin');return}d=d||today();const dr=drink(st.ui.dk);
 let at=Date.now();if(d!=today()){const x=pd(d);x.setHours(12,0,0,0);at=x.getTime()+((st.log[d]||[]).length*6e4)}
 const e={id:uid(),at,ml,k:dr.k,c:dr.c};(st.log[d]=st.log[d]||[]).push(e);st.goals[d]=goalOf(d);const before=dayEff(st.log,d)-effOf(e);save();
 if(st.ui.tab=='bugun'&&d==today())upd();else render();
 const g=goalOf(d),v=dayEff(st.log,d);toast(before<g&&v>=g?'Me’yor bajarildi! Ajoyib.':`+${F(ml)} ${dr.n.toLowerCase()} qo‘shildi`,{undo:()=>{rmEntry(d,e.id)}})}
function rmEntry(d,id){const L=st.log[d]||[];const i=L.findIndex(e=>e.id==id);if(i<0)return null;const e=L.splice(i,1)[0];if(!L.length)delete st.log[d];save();if(st.ui.tab=='bugun')upd();else render();return e}

/* ---------- Tarix ---------- */
function vHist(){const u=st.ui,g=goalNow(),t=today(),P=periodStats(st.log,st.goals,g,t,u.per),s=streak(st.log,st.goals,g,t),mx=Math.max(g*1.2,...P.days.map(x=>Math.max(x.v,x.g)));
 const m0=addM(new Date(pd(t).getFullYear(),pd(t).getMonth(),1),u.cm),dim=new Date(m0.getFullYear(),m0.getMonth()+1,0).getDate(),lead=(m0.getDay()+6)%7;
 let cal=['Du','Se','Ch','Pa','Ju','Sh','Ya'].map(x=>`<span class="h">${x}</span>`).join('')+'<span></span>'.repeat(lead);
 for(let i=1;i<=dim;i++){const d=ds(new Date(m0.getFullYear(),m0.getMonth(),i)),v=dayEff(st.log,d),gg=goalOf(d),p=v/gg,c=!v?'':p>=1?'p3':p>=.6?'p2':'p1';
  cal+=`<button type="button" class="${c}${d==t?' td':''}${u.sel==d?' sel':''}" data-a="sel" data-d="${d}" ${d>t?'disabled':''} aria-label="${esc(fdate(pd(d)))}: ${esc(F(v))}">${i}</button>`}
 const sel=u.sel&&u.sel<=t?u.sel:'';
 return`<div class="sw-st"><div class="stat hi"><small>Joriy seriya</small><b>${s.cur} kun</b></div><div class="stat"><small>Eng uzun seriya</small><b>${s.best} kun</b></div><div class="stat"><small>O‘rtacha (${u.per} kun)</small><b>${esc(F(P.avg))}</b></div><div class="stat"><small>Me’yor bajarilgan</small><b>${P.met} / ${P.logged} kun</b></div></div>
 <div class="row between"><h3 style="margin:0">Kunlik miqdor</h3><div class="seg">${[7,14,30].map(n=>`<button type="button" data-a="per" data-n="${n}" class="${u.per==n?'on':''}">${n} kun</button>`).join('')}</div></div>
 <div class="sw-ch" style="margin-top:12px" role="img" aria-label="So‘nggi ${u.per} kunlik grafik"><span class="gl" style="bottom:${g/mx*100}%" title="Me’yor"></span>${P.days.map(x=>`<div title="${esc(fshort(pd(x.d)))}: ${esc(F(x.v))}"><i class="${x.v>=x.g?'ok':''}" style="height:${x.v/mx*100}%"></i></div>`).join('')}</div>
 <div class="sw-xl">${P.days.map((x,i)=>`<span>${u.per<=14||i%3==0?pd(x.d).getDate():''}</span>`).join('')}</div>
 <p class="muted tiny">Yashil — me’yor bajarilgan kun, uzuq chiziq — joriy me’yor (${esc(F(g))}).${P.best?` Eng yaxshi kun: ${esc(fshort(pd(P.best.d)))} — ${esc(F(P.best.v))}.`:''}</p>
 <div class="grid g2" style="margin-top:14px"><div><div class="row between"><button type="button" class="ghost sm" data-a="cm" data-n="-1" aria-label="Oldingi oy">‹</button><b>${cap(OYLAR[m0.getMonth()])} ${m0.getFullYear()}</b><button type="button" class="ghost sm" data-a="cm" data-n="1" aria-label="Keyingi oy" ${u.cm>=0?'disabled':''}>›</button></div>
 <div class="sw-cal" style="margin-top:8px">${cal}</div><p class="muted tiny">Rang: och ko‘k — 60 % gacha, ko‘k — 60–99 %, yashil — me’yor bajarilgan.</p></div>
 <div>${sel?`<h3 style="margin-top:0">${esc(fdate(pd(sel),true))}</h3><p class="small">${esc(F(dayEff(st.log,sel)))} / ${esc(F(goalOf(sel)))} · ${(st.log[sel]||[]).length} marta ichilgan${dayRaw(st.log,sel)!=dayEff(st.log,sel)?` · jami suyuqlik ${esc(F(dayRaw(st.log,sel)))}`:''}</p><ul class="sw-tl">${tlH(sel)}</ul>
 ${sel!=t?`<p class="small muted" style="margin-bottom:4px">Unutilgan yozuvni qo‘shish (${esc(drink(u.dk).n.toLowerCase())}):</p><div class="row tight">${st.cups.map(c=>`<button type="button" class="ghost sm" data-a="addp" data-ml="${c.ml}">+${esc(F(c.ml))}</button>`).join('')}</div>`:''}`:'<div class="empty">Kalendardan kunni tanlang — shu kungi yozuvlar ko‘rinadi.</div>'}</div></div>
 <div class="row" style="margin-top:14px"><button type="button" class="ghost sm" data-a="hcopy">Hisobotni nusxalash</button></div>`}
function histText(){const g=goalNow(),P=periodStats(st.log,st.goals,g,today(),st.ui.per),s=streak(st.log,st.goals,g,today());
 return[`Suv ichish — so‘nggi ${st.ui.per} kun`,`Me’yor: ${F(g)}`,`O‘rtacha: ${F(P.avg)}`,`Me’yor bajarilgan: ${P.met} / ${P.logged} kun`,`Seriya: ${s.cur} kun (rekord ${s.best})`,''].concat(P.days.map(x=>`${fshort(pd(x.d))}: ${F(x.v)}${x.v>=x.g?' ✓':''}`)).join('\n')}

/* ---------- Sozlamalar ---------- */
function vSet(){const p=st.prof,r=st.rem,auto=goalCalc(p.w,p.act,p.hot),np=window.Notification?Notification.permission:'none';
 const tm=(id,v)=>`<input id="${id}" type="time" value="${esc(v)}" style="flex:0 1 130px;width:auto">`;
 return`<div class="grid g2"><div class="box stack"><h3 style="margin:0">Kunlik me’yor</h3>
 <div class="seg">${[['auto','Avtomatik'],['manual','Qo‘lda']].map(([k,l])=>`<button type="button" data-a="mode" data-k="${k}" class="${p.mode==k?'on':''}">${l}</button>`).join('')}</div>
 ${p.mode=='auto'?`<label class="f">Vazningiz, kg<input id="sw-w" type="number" inputmode="decimal" min="20" max="250" value="${esc(p.w)}"></label>
 <div><span class="small muted">Jismoniy faollik</span><div class="stack" style="margin-top:4px">${Object.entries(ACT).map(([k,a])=>`<label class="ck"><input type="radio" name="sw-act" value="${k}" ${p.act==k?'checked':''}><span><b>${a[0]}</b> <span class="muted small">— ${a[1]}${a[2]?` (+${a[2]} ml)`:''}</span></span></label>`).join('')}</div></div>
 <label class="ck"><input type="checkbox" id="sw-hot" ${p.hot?'checked':''}><span>Issiq havo yoki ko‘p terlash <span class="muted small">(+${HOT} ml)</span></span></label>
 <div class="card"><b style="font-size:22px">${esc(fmtV(auto,st.unit))}</b><br><span class="muted small">${num(p.w)} kg × ${PERKG} ml = ${esc(fmtV((+p.w||0)*PERKG,st.unit))}${ACT[p.act][2]?` + faollik ${ACT[p.act][2]} ml`:''}${p.hot?` + issiq havo ${HOT} ml`:''}</span></div>`
 :`<label class="f">Kunlik me’yor, ml<input id="sw-man" type="number" inputmode="numeric" min="500" max="6000" step="50" value="${esc(p.manual)}"></label><p class="muted small" style="margin:0">Avtomatik hisob bo‘yicha: ${esc(fmtV(auto,st.unit))}.</p>`}
 <div class="row"><span class="small muted">Birlik</span><div class="seg">${[['ml','ml'],['l','litr']].map(([k,l])=>`<button type="button" data-a="unit" data-k="${k}" class="${st.unit==k?'on':''}">${l}</button>`).join('')}</div></div></div>
 <div class="box stack"><h3 style="margin:0">Eslatma</h3><p class="muted small" style="margin:0">Belgilangan oraliqda, oxirgi ichishdan N daqiqa o‘tsa, xabar va yengil ovoz chiqadi. <b>Eslatma faqat shu sahifa (brauzer varag‘i) ochiq turganda ishlaydi</b> — boshqa ilovaga o‘tsangiz ham davom etadi.</p>
 <label class="ck"><input type="checkbox" id="sw-ron" ${r.on?'checked':''}>Eslatmani yoqish</label>
 <label class="f">Har necha daqiqada<select id="sw-rev">${[20,30,45,60,90,120,180].map(n=>`<option value="${n}" ${+r.every==n?'selected':''}>${n<60?n+' daqiqa':n/60+' soat'}</option>`).join('')}</select></label>
 <div class="row"><span class="small muted">Faol soatlar</span>${tm('sw-rf',r.from)}<span>—</span>${tm('sw-rt',r.to)}</div>
 <label class="ck"><input type="checkbox" id="sw-rbp" ${r.beep?'checked':''}>Yengil ovozli signal</label>
 <label class="ck"><input type="checkbox" id="sw-rnt" ${r.notify&&np=='granted'?'checked':''} ${np=='none'?'disabled':''}>Brauzer bildirishnomasi${np=='denied'?' <span class="muted small">(brauzerda taqiqlangan)</span>':np=='none'?' <span class="muted small">(qo‘llanmaydi)</span>':''}</label>
 <label class="ck"><input type="checkbox" id="sw-rsm" ${r.stopMet?'checked':''}>Me’yor bajarilgach eslatmaslik</label>
 <div class="row"><button type="button" class="ghost sm" data-a="rtest">Sinab ko‘rish</button></div></div></div>
 <div class="grid g2" style="margin-top:14px"><div class="box"><h3 style="margin:0 0 6px">Idishlar (tez qo‘shish tugmalari)</h3>${st.cups.map(c=>`<div class="sw-rw"><input data-cup="${c.id}" data-f="n" value="${esc(c.n)}" aria-label="Idish nomi"><input data-cup="${c.id}" data-f="ml" type="number" inputmode="numeric" min="10" max="3000" value="${c.ml}" aria-label="${esc(c.n)} hajmi, ml"><button type="button" class="x" data-a="cupdel" data-id="${c.id}" aria-label="Idishni o‘chirish" ${st.cups.length<2?'disabled':''}>×</button></div>`).join('')}
 <div class="row" style="margin-top:10px"><button type="button" class="ghost sm" data-a="cupadd" ${st.cups.length>=8?'disabled':''}>+ Idish</button><span class="muted tiny">Hajm ml da; 8 tagacha.</span></div></div>
 <div class="box"><h3 style="margin:0 0 6px">Ichimliklar va koeffitsiyent</h3>${st.drinks.map(d=>`<div class="sw-rw dr"><input type="color" data-dr="${esc(d.k)}" data-f="col" value="${esc(d.col)}" aria-label="${esc(d.n)} rangi" style="width:22px;height:22px;padding:0;border:0"><input data-dr="${esc(d.k)}" data-f="n" value="${esc(d.n)}" aria-label="Ichimlik nomi"><input data-dr="${esc(d.k)}" data-f="c" type="number" inputmode="decimal" min="0" max="1.5" step="0.05" value="${d.c}" aria-label="${esc(d.n)} koeffitsiyenti"><button type="button" class="x" data-a="drdel" data-k="${esc(d.k)}" aria-label="Ichimlikni o‘chirish" ${d.k=='suv'?'disabled':''}>×</button></div>`).join('')}
 <div class="row" style="margin-top:10px"><button type="button" class="ghost sm" data-a="dradd">+ Ichimlik</button><button type="button" class="ghost sm" data-a="drreset">Asl qiymatlar</button></div>
 <p class="muted tiny">Koeffitsiyent — ichimlikning qancha qismi suv sifatida hisoblanishi (1 = to‘liq). Bu taxminiy qiymatlar.</p></div></div>
 <details><summary>Ma’lumotlar</summary><div class="row" style="padding-bottom:10px"><button type="button" class="ghost sm" data-a="hcopy">Tarixni nusxalash</button><button type="button" class="danger sm" data-a="wipe">Butun tarixni o‘chirish</button></div></details>`}

/* ---------- Maslahatlar ---------- */
function vTips(){const T=[['Kunni bir stakan suv bilan boshlang','Uyg‘ongach ichilgan suv tunda yo‘qotilgan suyuqlikni to‘ldiradi.'],['Idishni ko‘z oldida saqlang','Ish stolida turgan shisha suv ichishni eslatib turadi.'],['Ovqatdan oldin bir stakan','Asosiy ovqatlardan 20–30 daqiqa oldin suv ichish odatga aylanishi oson.'],['Tashnalikni kutmang','Kun davomida oz-ozdan, teng taqsimlab ichgan ma’qul.'],['Sport va issiq kunlarda ko‘proq','Har 20–30 daqiqa mashqda bir necha qultum ichib turing.'],['Siydik rangiga e’tibor bering','Och somon rang — odatda yetarli suyuqlik belgisi; to‘q rang — ko‘proq ichish kerakligi mumkin.'],['Meva va sabzavotlar ham yordam beradi','Tarvuz, bodring, apelsin kabi mahsulotlar tarkibida suv ko‘p.'],['Kechqurun me’yorni oshirmang','Uxlashdan 1–2 soat oldin ko‘p ichish tungi uyg‘onishga sabab bo‘lishi mumkin.']];
 return`<div class="sw-tip" role="note"><b>Eslatma:</b> bu ilova umumiy ma’lumot beradi va tibbiy maslahat o‘rnini bosmaydi. Buyrak, yurak kasalliklari, homiladorlik yoki shifokor suyuqlikni cheklagan holatlarda me’yorni shifokor bilan kelishing.</div>
 <div class="grid g2" style="margin-top:14px">${T.map(([h,t])=>`<div class="card"><b>${h}</b><p class="small muted" style="margin:4px 0 0">${t}</p></div>`).join('')}</div>
 <h3>Me’yor qanday hisoblanadi?</h3><p class="small">Asos: har kilogramm vaznga taxminan ${PERKG} ml. O‘rtacha faollikda +350 ml, yuqori faollikda +700 ml, issiq havoda yana +${HOT} ml qo‘shiladi. Natija 50 ml gacha yaxlitlanadi va 1,2–6 litr oralig‘ida cheklanadi. Bu umumiy mo‘ljal — ehtiyoj yosh, sog‘liq va ovqatlanishga qarab farq qiladi.</p>
 <h3>Suvsizlanishning umumiy belgilari</h3><p class="small">Kuchli tashnalik, og‘iz qurishi, holsizlik, bosh og‘rig‘i, siydikning kam va to‘q bo‘lishi. Belgilar kuchli yoki uzoq davom etsa, shifokorga murojaat qiling.</p>`}

/* ---------- hodisalar ---------- */
async function onClick(e){const u=st.ui;const tb=e.target.closest('#sw-tabs [data-tab]');if(tb){u.tab=tb.dataset.tab;save();render();return}
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 if(a=='add'){addDrink(+b.dataset.ml);return}
 if(a=='addc'){const i=$('sw-cml');const v=pnum(i&&i.value);if(!(v>0)){toast('Miqdorni kiriting');return}addDrink(v);if(i)i.value='';return}
 if(a=='addp'){if(u.sel)addDrink(+b.dataset.ml,u.sel);return}
 if(a=='dk'){u.dk=b.dataset.k;save();$$('#suv .sw-dk .chip').forEach(c=>{const on=c.dataset.k==u.dk;c.classList.toggle('on',on);c.setAttribute('aria-pressed',on)});return}
 if(a=='undo'){const L=st.log[today()]||[];if(!L.length)return;const last=L.reduce((x,y)=>y.at>x.at?y:x);const e2=rmEntry(today(),last.id);if(e2)toast(`Bekor qilindi: ${F(e2.ml)} ${drink(e2.k).n.toLowerCase()}`,{undo:()=>{(st.log[today()]=st.log[today()]||[]).push(e2);save();upd()}});return}
 if(a=='del'){const d=b.dataset.d,e2=rmEntry(d,b.dataset.id);if(e2)toast('O‘chirildi',{undo:()=>{(st.log[d]=st.log[d]||[]).push(e2);save();if(u.tab=='bugun')upd();else render()}});return}
 if(a=='remon'||a=='remoff'){st.rem.on=a=='remon';save();if(st.rem.on){remStart();ensureAC();toast(`Eslatma yoqildi: har ${st.rem.every} daqiqada. Sahifani ochiq qoldiring.`)}else remStop();render();return}
 if(a=='toset'){u.tab='sozlama';save();render();return}
 if(a=='rtest'){ensureAC();setTimeout(()=>{beep();toast('Suv ichish vaqti! Bu sinov eslatmasi.')},150);return}
 if(a=='per'){u.per=+b.dataset.n;save();render();return}
 if(a=='cm'){u.cm=Math.min(0,(+u.cm||0)+(+b.dataset.n));save();render();return}
 if(a=='sel'){u.sel=u.sel==b.dataset.d?'':b.dataset.d;save();render();return}
 if(a=='hcopy'){copy(histText(),b);return}
 if(a=='mode'){st.prof.mode=b.dataset.k;if(st.prof.mode=='manual'&&!(+st.prof.manual>0))st.prof.manual=goalCalc(st.prof.w,st.prof.act,st.prof.hot);save();render();return}
 if(a=='unit'){st.unit=b.dataset.k;save();render();return}
 if(a=='cupadd'){st.cups.push({id:uid(),n:'Idish',ml:300});save();render();return}
 if(a=='cupdel'){if(st.cups.length<2)return;const i=st.cups.findIndex(c=>c.id==b.dataset.id),c=st.cups[i];st.cups.splice(i,1);save();render();toast('Idish o‘chirildi',{undo:()=>{st.cups.splice(i,0,c);save();render()}});return}
 if(a=='dradd'){const n=await promptBox('Yangi ichimlik nomi','','masalan, Limonli suv');if(n&&n.trim()){const k='d'+uid();st.drinks.push({k,n:n.trim(),c:.9,col:DCOL[st.drinks.length%DCOL.length]});save();render()}return}
 if(a=='drdel'){const k=b.dataset.k;if(k=='suv')return;const i=st.drinks.findIndex(d=>d.k==k),d=st.drinks[i];st.drinks.splice(i,1);if(u.dk==k)u.dk='suv';save();render();toast(`“${d.n}” olib tashlandi (tarixdagi yozuvlar saqlanadi)`,{undo:()=>{st.drinks.splice(i,0,d);save();render()}});return}
 if(a=='drreset'){const old=st.drinks;const extra=old.filter(d=>!DRINKS.some(x=>x[0]==d.k));st.drinks=base().drinks.concat(extra);save();render();toast('Asl qiymatlar tiklandi',{undo:()=>{st.drinks=old;save();render()}});return}
 if(a=='wipe'){if(!await confirmBox('Suv ichish tarixi butunlay o‘chirilsinmi? Sozlamalar saqlanadi.','O‘chirish',true))return;const old={log:st.log,goals:st.goals};st.log={};st.goals={};save();render();toast('Tarix o‘chirildi',{undo:()=>{Object.assign(st,old);save();render()}});return}}
async function onChange(e){const T=e.target,p=st.prof,r=st.rem;
 if(T.id=='sw-w'){const v=pnum(T.value);if(v>=20&&v<=250){p.w=v;save();render()}else toast('Vazn 20–250 kg oralig‘ida bo‘lsin');return}
 if(T.name=='sw-act'){p.act=T.value;save();render();return}
 if(T.id=='sw-hot'){p.hot=T.checked;save();render();return}
 if(T.id=='sw-man'){const v=pnum(T.value);if(v>=500&&v<=6000){p.manual=Math.round(v);save()}else toast('500–6000 ml oralig‘ida kiriting');return}
 if(T.id=='sw-ron'){r.on=T.checked;save();if(r.on){remStart();ensureAC()}else remStop();return}
 if(T.id=='sw-rev'){r.every=+T.value;save();return}
 if(T.id=='sw-rf'||T.id=='sw-rt'){if(t2m(T.value)==null)return;r[T.id=='sw-rf'?'from':'to']=T.value;save();return}
 if(T.id=='sw-rbp'){r.beep=T.checked;save();if(r.beep){ensureAC();setTimeout(beep,100)}return}
 if(T.id=='sw-rsm'){r.stopMet=T.checked;save();return}
 if(T.id=='sw-rnt'){if(T.checked&&window.Notification&&Notification.permission!='granted'){try{const res=await Notification.requestPermission();r.notify=res=='granted';toast(r.notify?'Bildirishnomalar yoqildi':'Ruxsat berilmadi — xabar va ovoz ishlatiladi')}catch(_){r.notify=false}}else r.notify=T.checked;save();render();return}
 const cid=T.dataset&&T.dataset.cup;if(cid){const c=st.cups.find(x=>x.id==cid);if(!c)return;if(T.dataset.f=='ml'){const v=Math.round(pnum(T.value));if(v>=10&&v<=3000)c.ml=v;else{toast('Hajm 10–3000 ml');T.value=c.ml;return}}else c.n=T.value.trim()||'Idish';save();return}
 const dk=T.dataset&&T.dataset.dr;if(dk){const d=st.drinks.find(x=>x.k==dk);if(!d)return;if(T.dataset.f=='c'){const v=pnum(T.value);if(v>=0&&v<=1.5)d.c=Math.round(v*100)/100;else{toast('Koeffitsiyent 0 dan 1,5 gacha');T.value=d.c;return}}else if(T.dataset.f=='col')d.col=T.value;else d.n=T.value.trim()||d.n;save()}}

FI.app('suv',{
 init(sec){init(sec)},
 onShow(){if(!el)return;st=load();render();clearInterval(viewT);viewT=setInterval(()=>{if(st.ui.tab=='bugun'&&!document.querySelector('.modal'))upd()},60000)},
 /* ko‘rinish takti to‘xtaydi; eslatma takti (yoqilgan bo‘lsa) sahifa ochiq ekan ishlashda davom etadi */
 onHide(){clearInterval(viewT);viewT=null},
 summary(){const s=load(),d=today(),g=goalNow(s),v=dayEff(s.log,d),k=streak(s.log,s.goals,g,d);
  return{value:fmtV(v,s.unit)+' / '+fmtV(g,s.unit),label:Math.round(v/g*100)+' % bajarildi'+(k.cur?` · seriya ${k.cur} kun`:'')}},
 _t:{goalCalc,effOf,dayEff,dayRaw,streak,fmtV,pace,periodStats,remDue,seed,fix,t2m}
});
})();
