/* ====== Bosh sahifa soati: uslub, shrift, fon va katta (to‘liq ekran) rejim ====== */
(function(){'use strict';
if(!window.FI)return;
const {S,$,esc,pad,fdate,toast,modal,confirmBox}=FI;
const K='soat',KIMG='soat_rasm';
const DEF={font:'mono',weight:'n',style:'oddiy',size:1,big:1,color:'avto',custom:'#ff4f00',sec:true,h12:false,date:true,greet:true,dayBar:false,blink:false,bg:'yoq',home:false,anim:true,blur:8,dim:35};
let st=Object.assign({},DEF,S.get(K,{}));
const save=()=>S.set(K,st);

/* ---------- shriftlar ---------- */
const FONTS=[
 ['mono','Raqamli','"Geist Mono",ui-monospace,monospace',''],
 ['geist','Zamonaviy','Geist,system-ui,sans-serif',''],
 ['yupqa','Yupqa','Outfit,Geist,sans-serif','Outfit:wght@100;200;300;500;700'],
 ['yumaloq','Yumaloq','Nunito,Geist,sans-serif','Nunito:wght@300;500;800'],
 ['nafis','Nafis','"Playfair Display",Georgia,serif','Playfair+Display:wght@400;600;800'],
 ['klassik','Klassik','"Cormorant Garamond",Georgia,serif','Cormorant+Garamond:wght@300;500;700'],
 ['elektron','Elektron','Orbitron,"Geist Mono",monospace','Orbitron:wght@400;600;800'],
 ['kvadrat','Geometrik','"Space Grotesk",Geist,sans-serif','Space+Grotesk:wght@300;500;700'],
 ['qolyozma','Qo‘lyozma','Caveat,cursive','Caveat:wght@400;600;700'],
 ['piksel','Piksel','Silkscreen,"Geist Mono",monospace','Silkscreen:wght@400;700']];
const WEIGHTS=[['y','Yupqa',200],['n','Oddiy',500],['q','Qalin',800]];
const loaded={};
function loadFont(id){const f=FONTS.find(x=>x[0]==id);if(!f||!f[3]||loaded[id])return;loaded[id]=1;
 const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+f[3]+'&display=swap';document.head.appendChild(l)}
const fontCss=()=>(FONTS.find(x=>x[0]==st.font)||FONTS[0])[2];
const weight=()=>{const w=(WEIGHTS.find(x=>x[0]==st.weight)||WEIGHTS[1])[2];return st.font=='piksel'?(w>600?700:400):w};

/* ---------- mayin fonlar ---------- */
/* [id, nom, css, matn rangi: d — to‘q, l — oq] */
const BGS=[
 ['yoq','Fonsiz','',''],
 ['tong','Tong','linear-gradient(135deg,#ffe3d3,#ffc2b0 45%,#f3a6b5)','d'],
 ['lavanda','Lavanda','linear-gradient(135deg,#efdcff,#d3c4fb 50%,#b4cdf8)','d'],
 ['yalpiz','Yalpiz','linear-gradient(135deg,#e4fbe9,#bfeedd 50%,#a3dcd6)','d'],
 ['qum','Qum','linear-gradient(135deg,#faf1e2,#efdfc4 55%,#e2cba6)','d'],
 ['tuman','Tuman','linear-gradient(160deg,#f2f4f7,#dfe4ea 55%,#c9d3dd)','d'],
 ['pastel','Pastel','linear-gradient(120deg,#fbd3e9,#d9d4fb,#c6e6fb,#d4f5e1,#fbd3e9)','d',1],
 ['osmon','Osmon','linear-gradient(180deg,#bfe3ff,#e4f2ff 60%,#fff6ea)','d'],
 ['dengiz','Dengiz','linear-gradient(160deg,#1d4e63,#163a4a 50%,#0d2330)','l'],
 ['ormon','O‘rmon','linear-gradient(160deg,#2f5d50,#1f3f37 55%,#13261f)','l'],
 ['shafaq','Shafaq','linear-gradient(170deg,#f6a57c,#c8607a 50%,#4b2a66)','l'],
 ['tun','Tun osmoni','radial-gradient(1px 1px at 12% 18%,#fffc 50%,#0000),radial-gradient(1px 1px at 72% 12%,#fff9 50%,#0000),radial-gradient(1.5px 1.5px at 38% 62%,#fffa 50%,#0000),radial-gradient(1px 1px at 86% 48%,#fff8 50%,#0000),radial-gradient(1px 1px at 22% 82%,#fff9 50%,#0000),radial-gradient(1.5px 1.5px at 60% 30%,#fffb 50%,#0000),radial-gradient(1px 1px at 92% 86%,#fff8 50%,#0000),linear-gradient(180deg,#0b1026,#1d1a45 60%,#3a2459)','l'],
 ['aurora','Aurora','linear-gradient(120deg,#0f2027,#1f6f6f,#3c2c73,#0f3443,#1f6f6f)','l',1],
 ['grafit','Grafit','linear-gradient(160deg,#2b2d31,#1c1d20 60%,#141517)','l'],
 ['rasm','O‘z rasmingiz','','l']];
const bgOf=id=>BGS.find(b=>b[0]==id)||BGS[0];
let imgUrl=null;const img=()=>{if(imgUrl===null)imgUrl=S.get(KIMG,'')||'';return imgUrl};
function bgLayer(){const b=bgOf(st.bg);if(b[0]=='yoq')return'';
 if(b[0]=='rasm'){if(!img())return'';return`<div class="sb-bg" aria-hidden="true"><i style="background-image:url(${img()});filter:blur(${st.blur}px)"></i><b style="opacity:${st.dim/100}"></b></div>`}
 return`<div class="sb-bg${b[4]&&st.anim?' mv':''}" aria-hidden="true"><i style="background:${b[2]}${b[4]?';background-size:300% 300%':''}"></i></div>`}
const inkOf=()=>{const b=bgOf(st.bg);if(b[0]=='rasm'&&!img())return'';return b[3]=='l'?'#f7f7f5':b[3]=='d'?'#1b1c20':''};
const colOf=()=>st.color=='acc'?'var(--acc)':st.color=='custom'?st.custom:'var(--sb-ink,var(--ink))';

/* ---------- vaqtni chizish ---------- */
function parts(n){let h=n.getHours(),suf='';if(st.h12){suf=h<12?'TO':'TK';h=h%12||12}
 return{h:st.h12?String(h):pad(h),m:pad(n.getMinutes()),s:pad(n.getSeconds()),suf}}
function analog(n){const s=n.getSeconds()+n.getMilliseconds()/1000,m=n.getMinutes()+s/60,h=(n.getHours()%12)+m/60;
 let t='';for(let i=0;i<60;i++){const a=i*6*Math.PI/180,big=i%5==0,r1=big?84:89,r2=94;t+=`<line x1="${100+r1*Math.sin(a)}" y1="${100-r1*Math.cos(a)}" x2="${100+r2*Math.sin(a)}" y2="${100-r2*Math.cos(a)}" stroke-width="${big?2.6:1}" opacity="${big?.9:.45}"/>`}
 const hand=(deg,len,w,cls)=>`<line class="${cls||''}" x1="100" y1="100" x2="${100+len*Math.sin(deg*Math.PI/180)}" y2="${100-len*Math.cos(deg*Math.PI/180)}" stroke-width="${w}" stroke-linecap="round"/>`;
 const nums=[12,3,6,9].map((v,i)=>{const a=i*90*Math.PI/180;return`<text x="${100+70*Math.sin(a)}" y="${100-70*Math.cos(a)}" text-anchor="middle" dominant-baseline="central">${v}</text>`}).join('');
 return`<svg class="sb-an" viewBox="0 0 200 200" role="img" aria-label="${esc(pad(n.getHours())+':'+pad(n.getMinutes()))}"><circle cx="100" cy="100" r="97" class="sb-face"/><g class="sb-tk">${t}</g><g class="sb-nm">${nums}</g>${hand(h*30,48,6)}${hand(m*6,70,4)}${st.sec?hand(s*6,80,1.6,'sb-sh'):''}<circle cx="100" cy="100" r="4.5" class="sb-dot"/></svg>`}
function timeHtml(n){if(st.style=='analog')return analog(n);
 const p=parts(n),blink=st.blink&&n.getSeconds()%2?' off':'';const c=`<span class="sb-c${blink}">:</span>`;
 const seg=v=>st.style=='kartochka'?`<span class="sb-tile">${v}</span>`:`<span>${v}</span>`;
 return`<span class="sb-time">${seg(p.h)}${c}${seg(p.m)}${st.sec?c+seg(p.s):''}${p.suf?`<small class="sb-suf">${p.suf}</small>`:''}</span>`}
const greet=h=>h<5?'Xayrli tun':h<11?'Xayrli tong':h<17?'Xayrli kun':'Xayrli kech';
const dayPct=n=>((n.getHours()*3600+n.getMinutes()*60+n.getSeconds())/864).toFixed(1);
const styleVars=()=>`--sb-font:${fontCss()};--sb-w:${weight()};--sb-col:${colOf()};${inkOf()?'--sb-ink:'+inkOf()+';':''}`;

/* bosh sahifa: core.js har soniyada chaqiradi */
function paint(el,n){if(!el)return;
 el.className='clock sb-clock st-'+st.style;el.style.cssText=styleVars()+`--k:${st.size}`;
 el.innerHTML=timeHtml(n||new Date());
 el.title='Katta soatni ochish';el.setAttribute('role','button');el.tabIndex=0}
function home(){const hero=document.querySelector('#bosh .hero')||document.querySelector('.hero');if(!hero)return;
 const wrap=hero.querySelector('.sb-wrap');if(wrap)wrap.classList.toggle('lg',st.size>=1.9||st.style=='analog');
 const on=st.home&&st.bg!='yoq';hero.classList.toggle('sb-hero',on);
 const old=hero.querySelector(':scope>.sb-bg');if(old)old.remove();
 if(on){hero.insertAdjacentHTML('afterbegin',bgLayer());const ink=inkOf();if(ink)hero.style.setProperty('--sb-ink',ink);else hero.style.removeProperty('--sb-ink')}
 else hero.style.removeProperty('--sb-ink');
 loadFont(st.font)}

/* ---------- katta soat ---------- */
let ov=null,timer=null,wake=null,idleT=null;
async function lock(){try{if('wakeLock' in navigator)wake=await navigator.wakeLock.request('screen')}catch(e){wake=null}}
function unlock(){try{wake&&wake.release()}catch(e){}wake=null}
function frame(){if(!ov)return;const n=new Date();
 ov.style.cssText=styleVars()+`--bs:${st.big}`;ov.className='sb-full st-'+st.style+(st.sec?'':' nosec');
 ov.querySelector('.sb-tm').innerHTML=timeHtml(n);
 ov.querySelector('.sb-gr').textContent=st.greet?greet(n.getHours()):'';
 ov.querySelector('.sb-dt').textContent=st.date?'Bugun '+fdate(n,true):'';
 const bar=ov.querySelector('.sb-day');bar.hidden=!st.dayBar;if(st.dayBar){const p=dayPct(n);bar.querySelector('i').style.width=p+'%';bar.querySelector('span').textContent='Kunning '+p.replace('.',',')+' % i o‘tdi'}}
function paintBg(){if(!ov)return;const old=ov.querySelector(':scope>.sb-bg');if(old)old.remove();ov.insertAdjacentHTML('afterbegin',bgLayer())}
function showBar(){if(!ov)return;ov.classList.add('ui');clearTimeout(idleT);idleT=setTimeout(()=>ov&&!ov.querySelector('.sb-bar:hover')&&ov.classList.remove('ui'),2800)}
function open(){if(ov)return;loadFont(st.font);
 ov=document.createElement('div');ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Katta soat');
 ov.innerHTML=`<div class="sb-in"><div class="sb-gr"></div><div class="sb-tm" aria-live="off"></div><div class="sb-dt"></div><div class="sb-day" hidden><div><i></i></div><span></span></div></div>
 <div class="sb-bar"><button data-a="prev" title="Oldingi fon (←)" aria-label="Oldingi fon">‹</button><button data-a="next" title="Keyingi fon (→)" aria-label="Keyingi fon">›</button><button data-a="minus" title="Kichraytirish (−)" aria-label="Kichraytirish">−</button><button data-a="plus" title="Kattalashtirish (+)" aria-label="Kattalashtirish">+</button><button data-a="set" title="Sozlamalar (S)">Sozlamalar</button><button data-a="fs" title="To‘liq ekran (F)">To‘liq ekran</button><button data-a="x" title="Yopish (Esc)" aria-label="Yopish">✕</button></div>
 <p class="sb-hint">←/→ fon · +/− o‘lcham · F to‘liq ekran · S sozlamalar · Esc yopish</p>`;
 document.body.appendChild(ov);document.body.classList.add('sb-lock');paintBg();frame();
 clearInterval(timer);timer=setInterval(frame,st.style=='analog'?250:1000);lock();showBar();
 ov.addEventListener('mousemove',showBar);ov.addEventListener('touchstart',showBar,{passive:true});
 ov.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b){showBar();return}act(b.dataset.a)});
 ov.addEventListener('dblclick',e=>{if(!e.target.closest('.sb-bar'))act('fs')});
 document.addEventListener('keydown',keys,true);document.addEventListener('visibilitychange',vis);
 const f=ov.querySelector('[data-a=x]');f&&f.focus({preventScroll:true})}
function close(){if(!ov)return;clearInterval(timer);clearTimeout(idleT);unlock();
 if(document.fullscreenElement){try{document.exitFullscreen()}catch(e){}}
 document.removeEventListener('keydown',keys,true);document.removeEventListener('visibilitychange',vis);
 ov.remove();ov=null;document.body.classList.remove('sb-lock');const c=$('bosh-c');c&&c.focus({preventScroll:true})}
const vis=()=>{if(document.visibilityState=='visible'&&ov&&!wake)lock()};
function cycleBg(d){const list=BGS.filter(b=>b[0]!='rasm'||img());let i=list.findIndex(b=>b[0]==st.bg);i=(i+d+list.length)%list.length;st.bg=list[i][0];save();paintBg();frame();home();toast('Fon: '+list[i][1],{ms:1200})}
function act(a){showBar();
 if(a=='x')close();
 else if(a=='fs'){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else if(ov.requestFullscreen)ov.requestFullscreen().catch(()=>toast('Bu brauzerda to‘liq ekran ruxsat etilmagan'));else toast('Bu brauzerda to‘liq ekran yo‘q')}
 else if(a=='set')settings();
 else if(a=='next')cycleBg(1);else if(a=='prev')cycleBg(-1);
 else if(a=='plus'||a=='minus'){st.big=Math.max(.4,Math.min(1.3,Math.round((st.big+(a=='plus'?.1:-.1))*10)/10));save();frame()}}
function keys(e){if(!ov||document.querySelector('.modal'))return;const k=e.key;
 const map={Escape:'x',f:'fs',F:'fs',s:'set',S:'set',ArrowRight:'next',ArrowLeft:'prev','+':'plus','=':'plus','-':'minus',_:'minus'};
 if(map[k]&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();e.stopPropagation();act(map[k])}}

/* ---------- sozlamalar ---------- */
const seg=(p,opts)=>`<div class="seg" data-p="${p}">${opts.map(([v,t])=>`<button type="button" data-v="${v}" class="${String(st[p])==String(v)?'on':''}" aria-pressed="${String(st[p])==String(v)}">${t}</button>`).join('')}</div>`;
const ck=(p,t)=>`<label class="ck"><input type="checkbox" data-c="${p}" ${st[p]?'checked':''}>${t}</label>`;
function body(){const n=new Date(),p=parts(n);const demo=`${p.h}:${p.m}`;
 return`<div class="sb-set">
 <div class="sb-pv" style="${styleVars()}">${bgLayer()}<div class="sb-clock st-${st.style}" style="--k:1">${timeHtml(n)}</div></div>
 <h4>Uslub</h4>${seg('style',[['oddiy','Oddiy'],['kartochka','Kartochka'],['neon','Neon'],['kontur','Kontur'],['gradient','Gradient'],['analog','Analog']])}
 <h4>Shrift</h4><div class="sb-fonts">${FONTS.map(f=>`<button type="button" data-font="${f[0]}" class="${st.font==f[0]?'on':''}" aria-pressed="${st.font==f[0]}" style="font-family:${esc(f[2])}"><b>${demo}</b><span>${f[1]}</span></button>`).join('')}</div>
 <div class="sb-row"><span>Qalinlik</span>${seg('weight',WEIGHTS.map(w=>[w[0],w[1]]))}</div>
 <div class="sb-row"><span>Bosh sahifada o‘lcham</span>${seg('size',[[1,'Kichik'],[1.4,'O‘rta'],[1.9,'Katta'],[2.6,'Juda katta']])}</div>
 <div class="sb-row"><span>Katta soat o‘lchami</span><input type="range" min="40" max="130" step="5" data-r="big" value="${Math.round(st.big*100)}" aria-label="Katta soat o‘lchami"><output>${Math.round(st.big*100)} %</output></div>
 <div class="sb-row"><span>Raqamlar rangi</span>${seg('color',[['avto','Avto'],['acc','Urg‘u rangi'],['custom','O‘zim tanlayman']])}<input type="color" data-col value="${esc(st.custom)}" aria-label="Raqamlar rangi" ${st.color=='custom'?'':'hidden'}></div>
 <h4>Mayin fon</h4><div class="sb-bgs">${BGS.map(b=>`<button type="button" data-bg="${b[0]}" class="${st.bg==b[0]?'on':''}" aria-pressed="${st.bg==b[0]}" title="${b[1]}"><i style="${b[0]=='rasm'?(img()?`background:url(${img()}) center/cover`:''):b[0]=='yoq'?'':'background:'+b[2]}">${b[0]=='rasm'&&!img()?'+':''}</i><span>${b[1]}</span></button>`).join('')}</div>
 <div class="row tight" style="margin-top:8px"><label class="chip" style="cursor:pointer">Rasm yuklash<input type="file" accept="image/*" data-img hidden></label>${img()?'<button type="button" class="ghost sm" data-delimg>Rasmni o‘chirish</button>':''}</div>
 ${st.bg=='rasm'&&img()?`<div class="sb-row"><span>Xiralik</span><input type="range" min="0" max="30" data-r="blur" value="${st.blur}" aria-label="Rasm xiraligi"><output>${st.blur} px</output></div><div class="sb-row"><span>Qoraytirish</span><input type="range" min="0" max="80" step="5" data-r="dim" value="${st.dim}" aria-label="Rasmni qoraytirish"><output>${st.dim} %</output></div>`:''}
 <div class="sb-cks">${ck('anim','Fon sekin harakatlansin')}${ck('home','Fon bosh sahifada ham')}</div>
 <h4>Ko‘rsatish</h4><div class="sb-cks">${ck('sec','Soniyalar')}${ck('h12','12 soatlik (TO/TK)')}${ck('blink','Ikki nuqta miltillasin')}${ck('date','Sana')}${ck('greet','Salomlashish')}${ck('dayBar','Kun qancha o‘tgani')}</div>
 <div class="row" style="margin-top:14px"><button type="button" data-open>Katta soatni ochish</button><button type="button" class="ghost sm" data-reset>Asliga qaytarish</button></div></div>`}
function settings(){FONTS.forEach(f=>loadFont(f[0]));
 modal('Soat sozlamalari','<div class="sb-host"></div>',[{label:'Tayyor',value:null}],{onOpen(m){const host=m.querySelector('.sb-host');m.querySelector('[role=dialog]').classList.add('sb-dlg');
  const redraw=()=>{const y=host.scrollTop;host.innerHTML=body();host.scrollTop=y;home();paintHome();frame();paintBg()};
  redraw();setTimeout(()=>{host.scrollTop=0;const b=m.querySelector('.row.end button');b&&b.focus({preventScroll:true})},0);
  host.addEventListener('click',async e=>{const t=e.target;let b;
   if(b=t.closest('[data-v]')){const p=b.parentElement.dataset.p;let v=b.dataset.v;if(p=='size')v=+v;st[p]=v;if(p=='style'&&ov){clearInterval(timer);timer=setInterval(frame,v=='analog'?250:1000)}}
   else if(b=t.closest('[data-font]')){st.font=b.dataset.font;loadFont(st.font)}
   else if(b=t.closest('[data-bg]')){if(b.dataset.bg=='rasm'&&!img()){host.querySelector('[data-img]').click();return}st.bg=b.dataset.bg}
   else if(t.closest('[data-delimg]')){if(!await confirmBox('Yuklangan fon rasmi o‘chirilsinmi?','O‘chirish',true))return;S.del(KIMG);imgUrl='';if(st.bg=='rasm')st.bg='yoq'}
   else if(t.closest('[data-reset]')){if(!await confirmBox('Soat sozlamalari asliga qaytarilsinmi?','Qaytarish'))return;st=Object.assign({},DEF);toast('Soat asliga qaytarildi')}
   else if(t.closest('[data-open]')){m.querySelector('.row.end button').click();setTimeout(open,30);return}
   else return;save();redraw()});
  host.addEventListener('change',async e=>{const t=e.target;
   if(t.dataset.c){st[t.dataset.c]=t.checked;save();redraw()}
   else if(t.hasAttribute('data-col')){st.custom=t.value;save();redraw()}
   else if(t.hasAttribute('data-img')&&t.files[0]){const url=await shrink(t.files[0]);if(!url){toast('Rasmni o‘qib bo‘lmadi');return}
    if(!S.set(KIMG,url)){toast('Rasm juda katta: brauzer xotirasiga sig‘madi');return}imgUrl=url;st.bg='rasm';save();redraw();toast('Fon rasmi qo‘yildi')}});
  host.addEventListener('input',e=>{const t=e.target;if(!t.dataset.r)return;const v=+t.value;st[t.dataset.r]=t.dataset.r=='big'?v/100:v;
   t.nextElementSibling.textContent=v+(t.dataset.r=='blur'?' px':' %');save();
   const pv=host.querySelector('.sb-pv');if(t.dataset.r!='big'&&pv){const o=pv.querySelector('.sb-bg');o&&o.remove();pv.insertAdjacentHTML('afterbegin',bgLayer())}home();frame();paintBg()});
 }})}
function paintHome(){const c=$('bosh-c');if(c)paint(c,new Date())}
/* rasmni kichraytirib saqlash (localStorage chegarasi uchun) */
function shrink(file){return new Promise(res=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const max=1600,k=Math.min(1,max/Math.max(im.width,im.height));
 const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
 let q=.82,u=c.toDataURL('image/jpeg',q);while(u.length>900000&&q>.4){q-=.12;u=c.toDataURL('image/jpeg',q)}res(u)};im.onerror=()=>res(null);im.src=r.result};r.onerror=()=>res(null);r.readAsDataURL(file)})}

/* bosh sahifadagi tugmalar */
document.addEventListener('click',e=>{if(e.target.closest('#bosh-c'))open();else if(e.target.closest('#sb-big'))open();else if(e.target.closest('#sb-set'))settings()});
document.addEventListener('keydown',e=>{if((e.key=='Enter'||e.key==' ')&&e.target.id=='bosh-c'){e.preventDefault();open()}});

FI.clock={paint,home,open,close,settings,_t:{parts:n=>parts(n),dayPct,BGS,FONTS,st:()=>st}};
})();
