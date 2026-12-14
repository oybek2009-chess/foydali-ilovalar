/* ====== Tug‘ilgan kunlar va yubileylar ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,dayDiff,num,som,pnum,uid,OYLAR,HK,cap,fdate,fshort,PAL,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const K='tugilgan';
const KINDS={bday:['Tug‘ilgan kun','#ff4f00'],toy:['To‘y kuni','#d63384'],xotira:['Xotira kuni','#6b7280'],boshqa:['Boshqa sana','#1d6fb8']};
const DEFGR=['Oila','Qarindosh','Do‘st','Hamkasb','Qo‘shni','Boshqa'];
const WDM=['Du','Se','Ch','Pa','Ju','Sh','Ya'];
/* burj va muchal (sana.js mantig‘idan nusxa) */
const BURJ=[[1,20,'Qovg‘a','Dalv'],[2,19,'Baliqlar','Hut'],[3,21,'Qo‘y','Hamal'],[4,20,'Buzoq','Savr'],[5,21,'Egizaklar','Javzo'],[6,21,'Qisqichbaqa','Saraton'],[7,23,'Arslon','Asad'],[8,23,'Parizod','Sunbula'],[9,23,'Tarozi','Mezon'],[10,23,'Chayon','Aqrab'],[11,22,'O‘qotar','Qavs'],[12,22,'Tog‘ echkisi','Jaddi']];
const MUCHAL=['Sichqon','Sigir','Yo‘lbars','Quyon','Baliq (Ajdar)','Ilon','Ot','Qo‘y','Maymun','Tovuq','It','To‘ng‘iz'];
function burj(m,d){let r=BURJ[11];for(const z of BURJ)if(m>z[0]||(m==z[0]&&d>=z[1]))r=z;return r}
const muchal=y=>MUCHAL[((y-2020)%12+12)%12];
const isLeap=y=>(y%4==0&&y%100!=0)||y%400==0;
const dim=(m,y)=>new Date(y,m,0).getDate();

/* ---------- sana mantig‘i ---------- */
/* 29-fevral kabisa bo‘lmagan yilda: leap=='1' → 1-mart, aks holda 28-fevral */
function occ(p,y,leap){let m=p.m,d=p.d;if(m==2&&d==29&&!isLeap(y)){if(leap=='1'){m=3;d=1}else d=28}return new Date(y,m-1,d)}
function nextOcc(p,from,leap){const f=new Date(from.getFullYear(),from.getMonth(),from.getDate());let o=occ(p,f.getFullYear(),leap);if(o<f)o=occ(p,f.getFullYear()+1,leap);
 return{date:o,days:dayDiff(f,o),years:p.y?o.getFullYear()-p.y:null}}
function ageOn(p,on){if(!p.y)return null;let a=on.getFullYear()-p.y;const o=occ(p,on.getFullYear(),'28');if(new Date(on.getFullYear(),on.getMonth(),on.getDate())<o)a--;return a}
const leftTxt=d=>d<0?(-d)+' kun oldin o‘tgan':d==0?'bugun!':d==1?'ertaga':d==2?'indinga':d+' kun qoldi';
function turnTxt(p,o){const y=o.years;if(y==null||y<=0)return'';const now=o.days==0;
 return p.kind=='bday'?`${y} yoshga ${now?'to‘ldi':'to‘ladi'}`:p.kind=='toy'?`${y} yillik to‘y`:p.kind=='xotira'?`${y} yil ${now?'o‘tdi':'o‘tadi'}`:`${y} yil`}
const yy=n=>n<100?(n<=new Date().getFullYear()%100?2000+n:1900+n):n;
function parseLine(s){s=String(s||'').trim();if(!s)return null;
 const r=s.match(/(\d{1,2})\s*[.\/-]\s*(\d{1,2})(?:\s*[.\/-]\s*(\d{4}|\d{2}))?(?!\d)/);
 if(!r)return{ok:false,src:s,err:'sana topilmadi'};
 const n=s.slice(0,r.index).replace(/[\s—–\-:,;|]+$/,'').trim(),rest=s.slice(r.index+r[0].length).replace(/^[\s—–\-:,;|()]+|[\s()]+$/g,'').trim();
 const d=+r[1],m=+r[2],y=r[3]?yy(+r[3]):null;
 if(!n)return{ok:false,src:s,err:'ism yo‘q'};
 if(m<1||m>12||d<1||d>dim(m,y||2000))return{ok:false,src:s,err:'sana noto‘g‘ri'};
 if(y&&(y>new Date().getFullYear()||y<1900))return{ok:false,src:s,err:'yil noto‘g‘ri'};
 return{ok:true,n,d,m,y,rest}}
/* ---------- tabrik matnlari ---------- */
const TPL={
 rasmiy:[(n,a)=>`Hurmatli ${n}! Sizni ${a?a+' yoshga to‘lganingiz':'tug‘ilgan kuningiz'} bilan chin qalbimdan tabriklayman. Sizga mustahkam sog‘liq, oilaviy baxt va ishlaringizda ulkan muvaffaqiyatlar tilayman. Har bir kuningiz quvonch va barakaga to‘la bo‘lsin!`,
  (n,a)=>`Muhtaram ${n}! Tavallud ayyomingiz muborak bo‘lsin! ${a?a+' yoshingiz':'Yangi yoshingiz'} sizga yangi marralar, sihat-salomatlik va el-yurt hurmatini olib kelsin. Hayotingiz doimo fayzli bo‘lsin.`,
  (n,a)=>`Assalomu alaykum, hurmatli ${n}! Jamoamiz nomidan sizni ${a?a+' yoshlik':'tug‘ilgan kun'} sanangiz bilan samimiy qutlaymiz. Sizga uzoq umr, tinchlik va kasbiy yutuqlar tilaymiz.`],
 samimiy:[(n,a)=>`${n}, tug‘ilgan kuning muborak! ${a?a+' yoshing':'Yangi yoshing'} senga faqat quvonch, sog‘lik va eng ezgu orzularingning ro‘yobini olib kelsin. Sen bilan tanishganimdan doim xursandman!`,
  (n,a)=>`Azizim ${n}! Bugun sening kuning! Yuzingdan tabassum arimasin, yoningda doim seni sevadigan insonlar bo‘lsin. ${a?a+' yoshing':'Yangi yoshing'} eng baxtli yilingga aylansin!`,
  (n,a)=>`Qadrdonim ${n}, tavalluding muborak! Senga cheksiz baxt, mustahkam sog‘liq va qalbingdagi barcha niyatlaring ushalishini tilayman. Har doim shunday yorqin bo‘lib qol!`],
 hazil:[(n,a)=>`${n}, tabriklayman! ${a?a+' yosh':'Yosh'} — bu raqam emas, bu tortdagi shamlar soni. O‘chirishga nafasing yetsin, kayfiyating esa hech qachon o‘chmasin!`,
  (n,a)=>`Diqqat, diqqat! Bugun ${n} rasman ${a?a+' yoshga':'yana bir yoshga'} to‘ldi! Yoshing ulg‘aysa ham, qalbing doim 18 da qolsin, tort esa doim katta bo‘laversin!`,
  (n,a)=>`${n}, tug‘ilgan kuning muborak! Senga sovg‘a sifatida eng qimmatli narsani — mening tabrigimni beraman. Qolgan sovg‘alar keyinroq, xafa bo‘lma!`],
 toy:[(n,a)=>`Aziz ${n}! ${a?a+' yillik ':''}To‘y kuningiz muborak bo‘lsin! Oilangiz doimo mehr-muhabbat va totuvlikka to‘la bo‘lsin, birga qarishni nasib etsin.`,
  (n,a)=>`${n}, sizlarni ${a?a+' yillik ':''}to‘y sanangiz bilan qutlayman! Xonadoningizdan baraka arimasin, farzandlaringiz rohatini ko‘ring.`],
 xotira:[(n)=>`Bugun ${n}ning xotira kuni. Qalbimizda doim yodlaymiz. Alloh rahmatiga olgan bo‘lsin, joylari jannatda bo‘lsin.`,
  (n)=>`${n}ni sog‘inch bilan eslaymiz. Ruhlari shod bo‘lsin, qilgan yaxshiliklari doim yodimizda.`]};
function greet(kind,sty,i,n,a){const L=kind=='toy'?TPL.toy:kind=='xotira'?TPL.xotira:TPL[sty]||TPL.samimiy;return L[((i%L.length)+L.length)%L.length](n||'Do‘stim',a)}

/* ---------- ma’lumot ---------- */
function base(){return{v:1,people:[],groups:DEFGR.slice(),leap:'28',warn:7,ui:{tab:'kel',q:'',grp:'',kind:'',sel:'',sty:'samimiy',gi:0,gp:'',gn:'',ga:'',emo:false,cy:0,cm:0,cd:''}}}
function seed(){const st=base(),t=pd(today());
 const P=(n,off,y,grp,kind,o)=>{const d=addD(t,off);st.people.push(Object.assign({id:uid(),n,kind:kind||'bday',grp,m:d.getMonth()+1,d:d.getDate(),y,ph:'',note:'',ideas:[],gifts:[]},o||{}))};
 const ty=t.getFullYear();
 P('Onam',0,1968,'Oila','bday',{ph:'+998 90 123 45 67',ideas:[{id:uid(),t:'Ipak ro‘mol',ok:false},{id:uid(),t:'Sanatoriyaga yo‘llanma',ok:false}],gifts:[{id:uid(),y:ty-1,t:'Gul va tort',c:450000},{id:uid(),y:ty-2,t:'Choy servizi',c:600000}],note:'Atirgulni yaxshi ko‘radi'});
 P('Akmal',1,1995,'Do‘st','bday',{ideas:[{id:uid(),t:'Simsiz quloqchin',ok:false}]});
 P('Dilnoza opa',5,1990,'Hamkasb');
 P('Bobom',12,1948,'Oila','bday',{gifts:[{id:uid(),y:ty-1,t:'Issiq to‘n',c:800000}]});
 P('Ota-onamning to‘yi',19,1989,'Oila','toy');
 P('Sardor',27,2012,'Qarindosh');
 P('Nodira',44,1998,'Do‘st');
 P('Bobojon (xotira)',63,2019,'Oila','xotira');
 P('Jasur',95,1987,'Hamkasb');
 P('Malika',170,2005,'Qarindosh');
 st.people.push({id:uid(),n:'Kabisa Kamola',kind:'bday',grp:'Do‘st',m:2,d:29,y:2000,ph:'',note:'29-fevralda tug‘ilgan',ideas:[],gifts:[]});
 return st}
function fix(st){const b=base();if(!Array.isArray(st.people))st.people=[];if(!Array.isArray(st.groups)||!st.groups.length)st.groups=b.groups;st.ui=Object.assign(b.ui,st.ui||{});
 st.people.forEach(p=>{if(!KINDS[p.kind])p.kind='bday';if(!Array.isArray(p.ideas))p.ideas=[];if(!Array.isArray(p.gifts))p.gifts=[];p.m=+p.m||1;p.d=+p.d||1;p.y=+p.y||null;if(!st.groups.includes(p.grp))p.grp=st.groups[st.groups.length-1]});
 if(st.leap!='1')st.leap='28';st.warn=Math.max(0,Math.min(60,+st.warn||7));return st}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=seed();S.set(K,n);return n}

/* ---------- ilova ---------- */
let st,el;
const save=()=>S.set(K,st);
const byId=id=>st.people.find(p=>p.id==id);
const now0=()=>pd(today());
const kindTag=k=>`<span class="tag" style="color:${KINDS[k][1]}">${KINDS[k][0]}</span>`;
const gcol=g=>PAL[Math.max(0,st.groups.indexOf(g))%PAL.length];
const dateTxt=p=>p.d+'-'+OYLAR[p.m-1]+(p.y?' '+p.y:'');
function filtered(){const u=st.ui,q=u.q.trim().toLowerCase();return st.people.filter(p=>(!u.grp||p.grp==u.grp)&&(!u.kind||p.kind==u.kind)&&(!q||(p.n+' '+p.note+' '+p.grp+' '+p.ph).toLowerCase().includes(q)))}
function upcoming(list){const t=now0();return(list||st.people).map(p=>({p,o:nextOcc(p,t,st.leap)})).sort((a,b)=>a.o.days-b.o.days||a.p.n.localeCompare(b.p.n))}

const CSS=`<style>
#tugilgan .tg-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:14px}
#tugilgan .tg-warn{border-radius:12px;padding:10px 14px;margin-bottom:14px;background:color-mix(in srgb,var(--acc) 13%,transparent);font-size:15px}
#tugilgan .tg-warn b{color:var(--acc2)}
#tugilgan .tg-fl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px}
#tugilgan .tg-fl input[type=search]{flex:2 1 200px;width:auto}
#tugilgan .tg-fl select{flex:1 1 140px;width:auto}
#tugilgan .tg-h{font-size:14px;font-weight:600;color:var(--mut);margin:16px 0 4px;padding-bottom:4px;border-bottom:2px solid var(--line)}
#tugilgan .tg-it{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 12px;align-items:center;padding:8px 6px;border-bottom:1px solid var(--line);border-radius:8px;cursor:pointer}
#tugilgan .tg-it:hover,#tugilgan .tg-it:focus-visible{background:var(--soft)}
#tugilgan .tg-av{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-weight:700;color:#fff;font-size:17px;flex:none}
#tugilgan .tg-nm b{display:block;overflow-wrap:anywhere}
#tugilgan .tg-nm small{color:var(--mut);font-size:13px}
#tugilgan .tg-dl{text-align:right;font-weight:600;font-size:14px;white-space:nowrap}
#tugilgan .tg-dl.t0{color:#fff;background:var(--acc);border-radius:20px;padding:3px 10px}
#tugilgan .tg-dl.t1{color:var(--acc2)}
#tugilgan .tg-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
#tugilgan .tg-cal .wd{text-align:center;font-size:12px;color:var(--mut);padding:4px 0}
#tugilgan .tg-cal button{background:var(--soft);color:var(--ink);min-height:54px;padding:4px 2px;border-radius:9px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:3px;font-weight:500;border:2px solid transparent}
#tugilgan .tg-cal button:hover{background:var(--soft2)}
#tugilgan .tg-cal button.td{border-color:var(--acc)}
#tugilgan .tg-cal button.sel{background:var(--ink);color:var(--bg)}
#tugilgan .tg-cal .dots{display:flex;gap:2px;flex-wrap:wrap;justify-content:center}
#tugilgan .tg-cal .dots i{width:7px;height:7px;border-radius:50%}
#tugilgan .tg-ct{min-width:130px;text-align:center}
#tugilgan .tg-ideas li{gap:6px}
#tugilgan .tg-ideas li.ok span{text-decoration:line-through;color:var(--mut)}
#tugilgan .tg-ideas li span{flex:1}
#tugilgan .tg-gt td input{min-height:38px!important;padding:6px 8px!important}
#tugilgan .tg-out{min-height:150px;font-size:16px}
#tugilgan .tg-pv li{font-size:14px}
#tugilgan .tg-pv li.bad{color:var(--bad)}
#tugilgan .tg-lg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;color:var(--mut);margin-top:8px}
#tugilgan .tg-lg i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:4px}
@media(max-width:520px){#tugilgan .tg-cal button{min-height:44px;font-size:14px}#tugilgan .tg-it{grid-template-columns:auto minmax(0,1fr)}#tugilgan .tg-dl{grid-column:2;text-align:left}}
.tg-m .tg-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:10px}
.tg-m textarea{min-height:80px}
</style>`;

function init(sec){el=sec;st=load();const t=now0();st.ui.cy=t.getFullYear();st.ui.cm=t.getMonth();
 el.innerHTML=CSS+`<div class="head"><div><h2>Tug‘ilgan kunlar</h2><p class="sub">Yaqinlaringizning tug‘ilgan kunlari, to‘y va xotira sanalari, sovg‘alar va tabriklar.</p></div>
 <div class="row tight"><button type="button" class="sm" data-a="new">+ Qo‘shish</button></div></div>
 <div id="tg-warn"></div>
 <div class="seg" id="tg-tabs" role="tablist" aria-label="Bo‘limlar" style="margin-bottom:14px">${[['kel','Yaqinlashayotgan'],['kal','Kalendar'],['all','Guruhlar'],['tab','Tabrik'],['imp','Import va sozlamalar']].map(([k,l])=>`<button type="button" role="tab" data-tab="${k}">${l}</button>`).join('')}</div>
 <div id="tg-body"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);
 el.addEventListener('keydown',e=>{if((e.key=='Enter'||e.key==' ')&&e.target.matches('.tg-it')){e.preventDefault();e.target.click()}
  if(e.key=='Enter'&&e.target.id=='tg-idea'){e.preventDefault();addIdea()}});
 render()}
const later=debounce(()=>{rBody()},160);

function render(){if(!el)return;const u=st.ui;$$('#tg-tabs button').forEach(b=>{const on=!u.sel&&b.dataset.tab==u.tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});rWarn();rBody()}
function rWarn(){const W=upcoming().filter(x=>x.o.days<=st.warn&&x.p.kind!='xotira');
 $('tg-warn').innerHTML=W.length?`<div class="tg-warn" role="status">${W.slice(0,4).map(x=>`<b>${esc(x.p.n)}</b> — ${leftTxt(x.o.days)}`).join(' · ')}${W.length>4?` · yana ${W.length-4} ta`:''}</div>`:''}
function rBody(){const u=st.ui;const b=$('tg-body');if(!b)return;
 if(u.sel&&byId(u.sel)){b.innerHTML=vPerson(byId(u.sel));return}u.sel='';
 b.innerHTML=({kel:vKel,kal:vKal,all:vAll,tab:vTab,imp:vImp}[u.tab]||vKel)()}
function filters(){const u=st.ui;return`<div class="tg-fl"><input type="search" id="tg-q" placeholder="Ism, izoh yoki telefon bo‘yicha qidirish" value="${esc(u.q)}" aria-label="Qidirish">
 <select id="tg-kind" aria-label="Sana turi"><option value="">Barcha turlar</option>${Object.entries(KINDS).map(([k,v])=>`<option value="${k}"${u.kind==k?' selected':''}>${v[0]}</option>`).join('')}</select></div>
 <div class="chips" role="group" aria-label="Guruh bo‘yicha" style="margin-bottom:8px"><button type="button" class="chip${u.grp?'':' on'}" data-a="grp" data-g="">Hammasi</button>${st.groups.map(g=>`<button type="button" class="chip${u.grp==g?' on':''}" data-a="grp" data-g="${esc(g)}"><i class="dotc" style="background:${gcol(g)}"></i>${esc(g)} <small class="muted">${st.people.filter(p=>p.grp==g).length}</small></button>`).join('')}<button type="button" class="chip" data-a="gadd" aria-label="Yangi guruh qo‘shish">+ Guruh</button></div>`}
function item(x){const p=x.p,o=x.o,ini=(p.n.trim()[0]||'?').toUpperCase();
 return`<div class="tg-it" tabindex="0" role="button" data-a="open" data-id="${p.id}" aria-label="${esc(p.n)}, ${leftTxt(o.days)}"><span class="tg-av" style="background:${gcol(p.grp)}" aria-hidden="true">${esc(ini)}</span>
 <span class="tg-nm"><b>${esc(p.n)}</b><small>${o.date.getDate()}-${OYLAR[o.date.getMonth()]}, ${HK[o.date.getDay()].toLowerCase()} · ${esc(p.grp)}${turnTxt(p,o)?' · '+turnTxt(p,o):''}${p.kind!='bday'?' · '+KINDS[p.kind][0]:''}${p.m==2&&p.d==29&&!isLeap(o.date.getFullYear())?' · (29-fevral)':''}</small></span>
 <span class="tg-dl ${o.days==0?'t0':o.days>0&&o.days<=7?'t1':o.days<0?'muted':''}">${leftTxt(o.days)}</span></div>`}
function vKel(){const L=upcoming(filtered()),t=now0();const n7=L.filter(x=>x.o.days<=7).length,nm=st.people.filter(p=>occ(p,t.getFullYear(),st.leap).getMonth()==t.getMonth()).length;
 const sec=[['Bugun',x=>x.o.days==0],['Shu hafta',x=>x.o.days>=1&&x.o.days<=7],['Shu oy ichida',x=>x.o.days>7&&x.o.days<=31],['Keyinroq',x=>x.o.days>31]];
 let h=`<div class="tg-st"><div class="stat"><small>Jami</small><b>${st.people.length}</b><small>kishi va sana</small></div><div class="stat"><small>Yaqin 7 kunda</small><b>${n7}</b></div><div class="stat"><small>${cap(OYLAR[t.getMonth()])} oyida</small><b>${nm}</b></div><div class="stat hi"><small>Eng yaqini</small><b>${L[0]?esc(L[0].p.n):'—'}</b><small>${L[0]?leftTxt(L[0].o.days):''}</small></div></div>`+filters();
 if(!L.length)return h+`<div class="empty">Hech narsa topilmadi. “+ Qo‘shish” tugmasi yoki “Import” bo‘limi orqali qo‘shing.</div>`;
 sec.forEach(([t,f])=>{const a=L.filter(f);if(a.length)h+=`<div class="tg-h">${t} · ${a.length}</div>`+a.map(item).join('')});return h}
function vKal(){const u=st.ui,y=u.cy,m=u.cm,n=dim(m+1,y),off=(new Date(y,m,1).getDay()+6)%7,list=filtered(),td=today();
 const ev={};list.forEach(p=>{const o=occ(p,y,st.leap);if(o.getMonth()==m)(ev[o.getDate()]=ev[o.getDate()]||[]).push(p)});
 let g=WDM.map(w=>`<div class="wd" aria-hidden="true">${w}</div>`).join('')+'<div></div>'.repeat(off);
 for(let d=1;d<=n;d++){const k=ds(new Date(y,m,d)),e=ev[d]||[];g+=`<button type="button" data-a="cday" data-d="${k}" class="${k==td?'td ':''}${k==u.cd?'sel':''}" aria-label="${d}-${OYLAR[m]}${e.length?', '+e.length+' ta sana':''}">${d}<span class="dots">${e.slice(0,4).map(p=>`<i style="background:${KINDS[p.kind][1]}"></i>`).join('')}</span></button>`}
 const sel=u.cd&&pd(u.cd).getMonth()==m&&pd(u.cd).getFullYear()==y?pd(u.cd):null,se=sel?(ev[sel.getDate()]||[]):[],calO=p=>{const dt=occ(p,y,st.leap);return{p,o:{date:dt,days:dayDiff(now0(),dt),years:p.y?y-p.y:null}}},cnt=Object.values(ev).reduce((a,b)=>a+b.length,0);
 return filters()+`<div class="row between" style="margin:6px 0 10px"><div class="row tight"><button type="button" class="ghost sm" data-a="cnav" data-n="-1" aria-label="Oldingi oy">‹</button><b class="tg-ct">${cap(OYLAR[m])} ${y}</b><button type="button" class="ghost sm" data-a="cnav" data-n="1" aria-label="Keyingi oy">›</button><button type="button" class="ghost sm" data-a="cnav" data-n="0">Bugun</button></div><span class="muted small">Bu oyda ${cnt} ta sana</span></div>
 <div class="tg-cal">${g}</div><div class="tg-lg">${Object.values(KINDS).map(v=>`<span><i style="background:${v[1]}"></i>${v[0]}</span>`).join('')}</div>
 ${sel?`<h3>${fdate(sel,true)}</h3>${se.length?se.map(calO).map(item).join(''):'<p class="muted">Bu kunda sana yo‘q.</p>'}`:Object.keys(ev).length?`<h3>${cap(OYLAR[m])} oyidagi sanalar</h3>`+Object.keys(ev).sort((a,b)=>a-b).map(d=>ev[d].map(calO)).flat().map(item).join(''):''}`}
function vAll(){const L=filtered();let h=filters();if(!L.length)return h+'<div class="empty">Ro‘yxat bo‘sh.</div>';const t=now0();
 st.groups.forEach(g=>{const a=L.filter(p=>p.grp==g).sort((x,y)=>x.m-y.m||x.d-y.d);if(!a.length)return;
  h+=`<div class="tg-h" style="color:${gcol(g)}">${esc(g)} · ${a.length}</div><div class="scroll"><table><tr><th>Ism</th><th>Sana</th><th class="n">Yoshi / yil</th><th>Telefon</th></tr>${a.map(p=>{const ag=ageOn(p,t);return`<tr><td><button type="button" class="link" data-a="open" data-id="${p.id}">${esc(p.n)}</button>${p.kind!='bday'?' '+kindTag(p.kind):''}</td><td>${dateTxt(p)}</td><td class="n">${ag!=null&&ag>=0?ag:'—'}</td><td>${p.ph?`<a href="tel:${esc(p.ph.replace(/[^\d+]/g,''))}">${esc(p.ph)}</a>`:'<span class="muted">—</span>'}</td></tr>`}).join('')}</table></div>`});
 return h+`<div class="row" style="margin-top:14px"><button type="button" class="ghost sm" data-a="exp">Ro‘yxatni matn qilib nusxalash</button></div>`}
function vPerson(p){const t=now0(),o=nextOcc(p,t,st.leap),ag=ageOn(p,t),z=burj(p.m,p.d),gy=p.gifts.slice().sort((a,b)=>b.y-a.y),tot=gy.reduce((a,g)=>a+(+g.c||0),0);
 const born=p.y?new Date(p.y,p.m-1,p.d):null;
 return`<div class="row between" style="margin-bottom:12px"><button type="button" class="ghost sm" data-a="back">‹ Orqaga</button><div class="row tight">${p.kind!='xotira'?'<button type="button" class="sm" data-a="greet">Tabrik yozish</button>':'<button type="button" class="sm" data-a="greet">Xotira matni</button>'}<button type="button" class="ghost sm" data-a="edit">Tahrirlash</button><button type="button" class="danger sm" data-a="del">O‘chirish</button></div></div>
 <h3 style="margin:0 0 4px;font-size:26px">${esc(p.n)}</h3><p class="muted" style="margin:0 0 14px">${kindTag(p.kind)} <span class="tag">${esc(p.grp)}</span> · ${dateTxt(p)}${p.ph?` · <a href="tel:${esc(p.ph.replace(/[^\d+]/g,''))}">${esc(p.ph)}</a>`:''}</p>
 <div class="tg-st"><div class="stat hi"><small>Keyingi sana</small><b>${leftTxt(o.days)}</b><small>${fdate(o.date,true)}</small></div>
 ${o.years>0?`<div class="stat"><small>${p.kind=='bday'?'To‘ladi':'Yubiley'}</small><b>${o.years} ${p.kind=='bday'?'yosh':'yil'}</b></div>`:''}
 ${p.kind=='bday'&&ag!=null&&ag>=0?`<div class="stat"><small>Hozirgi yoshi</small><b>${ag}</b></div>`:''}
 ${p.kind=='bday'?`<div class="stat"><small>Burj</small><b>${z[2]}</b><small>${z[3]}</small></div>`:''}
 ${p.kind=='bday'&&p.y?`<div class="stat"><small>Muchal yili</small><b>${muchal(p.y)}</b><small>${p.y}-yil</small></div><div class="stat"><small>Tug‘ilgan kuni</small><b>${HK[born.getDay()]}</b></div><div class="stat"><small>Yashagan kunlar</small><b>${num(dayDiff(born,t))}</b></div>`:''}</div>
 ${p.m==2&&p.d==29?`<p class="muted small">29-fevral: kabisa bo‘lmagan yillarda ${st.leap=='1'?'1-mart':'28-fevral'} kuni nishonlanadi (sozlamalarda o‘zgartiriladi).</p>`:''}
 <div class="grid g2"><div class="box"><h3 style="margin-top:0">Sovg‘a g‘oyalari</h3><ul class="list tg-ideas">${p.ideas.map(i=>`<li class="${i.ok?'ok':''}"><input type="checkbox" data-a="iok" data-i="${i.id}" ${i.ok?'checked':''} aria-label="Berildi deb belgilash"><span>${esc(i.t)}</span><button type="button" class="x" data-a="idel" data-i="${i.id}" aria-label="G‘oyani o‘chirish">×</button></li>`).join('')||'<li class="muted small">Hozircha g‘oya yo‘q</li>'}</ul>
 <div class="row tight" style="margin-top:8px"><input id="tg-idea" placeholder="Masalan: kitob, atir" aria-label="Yangi sovg‘a g‘oyasi"><button type="button" class="sm" data-a="iadd">Qo‘shish</button></div></div>
 <div class="box"><h3 style="margin-top:0">Sovg‘alar tarixi</h3>${gy.length?`<div class="scroll"><table class="tg-gt"><tr><th>Yil</th><th>Nima</th><th class="n">Narxi</th><th></th></tr>${gy.map(g=>`<tr><td>${g.y}</td><td>${esc(g.t)}</td><td class="n">${+g.c?som(+g.c):'—'}</td><td><button type="button" class="x" data-a="gdel" data-i="${g.id}" aria-label="Yozuvni o‘chirish">×</button></td></tr>`).join('')}<tr><td colspan="2"><b>Jami</b></td><td class="n"><b>${som(tot)}</b></td><td></td></tr></table></div>`:'<p class="muted small">Hali yozilmagan.</p>'}
 <div class="grid" style="grid-template-columns:90px minmax(0,1fr);margin-top:8px"><input id="tg-gy" type="number" value="${t.getFullYear()}" aria-label="Yil" inputmode="numeric"><input id="tg-gt" placeholder="Nima sovg‘a qilindi" aria-label="Sovg‘a"></div>
 <div class="row tight" style="margin-top:8px"><input id="tg-gc" placeholder="Narxi, so‘m" inputmode="decimal" aria-label="Narxi"><button type="button" class="sm" data-a="gadd2">Yozish</button></div></div></div>
 <label class="f" style="margin-top:14px">Izohlar<textarea id="tg-note" style="min-height:90px" placeholder="Nimani yoqtiradi, o‘lchamlari, eslatmalar…">${esc(p.note)}</textarea></label>`}
function vTab(){const u=st.ui,L=upcoming();const p=byId(u.gp);const kind=p?p.kind:'bday';
 const n=p?p.n:(u.gn||''),a=p?(nextOcc(p,now0(),st.leap).years||null):(+u.ga||null);let txt=greet(kind,u.sty,u.gi,n.trim()||'Do‘stim',a&&a>0?a:null);if(u.emo&&kind!='xotira')txt+=' 🎉🎂💐';
 return`<div class="grid g2"><label class="f">Kimga<select id="tg-gp"><option value="">— O‘zim yozaman —</option>${L.map(x=>`<option value="${x.p.id}"${x.p.id==u.gp?' selected':''}>${esc(x.p.n)} · ${leftTxt(x.o.days)}</option>`).join('')}</select></label>
 ${p?'':`<div class="grid" style="grid-template-columns:minmax(0,1fr) 100px"><label class="f">Ism<input id="tg-gn" value="${esc(u.gn)}" placeholder="Ism"></label><label class="f">Yoshi<input id="tg-ga" type="number" min="1" max="130" value="${esc(u.ga)}" inputmode="numeric"></label></div>`}</div>
 ${kind=='bday'?`<div class="seg" role="group" aria-label="Uslub" style="margin:12px 0">${[['rasmiy','Rasmiy'],['samimiy','Samimiy'],['hazil','Hazil']].map(([k,l])=>`<button type="button" data-a="sty" data-s="${k}" class="${u.sty==k?'on':''}" aria-pressed="${u.sty==k}">${l}</button>`).join('')}</div>`:`<p class="muted small" style="margin:12px 0">${kind=='toy'?'To‘y yubileyi uchun tabrik':'Xotira kuni uchun matn'}</p>`}
 <textarea id="tg-out" class="tg-out" aria-label="Tabrik matni">${esc(txt)}</textarea>
 <div class="row" style="margin-top:10px"><button type="button" data-a="gcopy">Nusxa olish</button><button type="button" class="ghost" data-a="gnext">Boshqa variant</button>${kind!='xotira'?`<label class="ck"><input type="checkbox" id="tg-emo" ${u.emo?'checked':''}> Belgilar qo‘shish</label>`:''}</div>
 <p class="muted small">Matnni nusxa olishdan oldin o‘zingiz tahrirlashingiz mumkin. Har bir uslubda bir nechta variant bor.</p>`}
function vImp(){return`<div class="grid g2"><div class="box stack"><h3 style="margin:0">Matndan import</h3><p class="muted small" style="margin:0">Har bir qatorga bitta kishi: <span class="mono">Ism — 12.03.1990</span>. Yil ixtiyoriy (<span class="mono">Ism — 12.03</span>), qator oxiriga guruh nomini ham yozish mumkin.</p>
 <textarea id="tg-imp" placeholder="Anvar — 12.03.1990&#10;Gulnora - 29.02.2000, Do‘st&#10;Nargiza: 5/11"></textarea>
 <label class="f">Guruh (qatorda ko‘rsatilmagan bo‘lsa)<select id="tg-ig">${st.groups.map(g=>`<option>${esc(g)}</option>`).join('')}</select></label>
 <div id="tg-pv"></div><div class="row"><button type="button" data-a="imp">Qo‘shish</button></div></div>
 <div class="box stack"><h3 style="margin:0">Sozlamalar</h3>
 <label class="f">29-fevralda tug‘ilganlar kabisa bo‘lmagan yilda<select id="tg-leap"><option value="28"${st.leap=='28'?' selected':''}>28-fevralda nishonlanadi</option><option value="1"${st.leap=='1'?' selected':''}>1-martda nishonlanadi</option></select></label>
 <label class="f">Yuqoridagi ogohlantirish necha kun oldin<input id="tg-wd" type="number" min="0" max="60" value="${st.warn}" inputmode="numeric"></label>
 <div class="row"><button type="button" class="ghost sm" data-a="exp">Hammasini matn qilib nusxalash</button><button type="button" class="ghost sm" data-a="gman">Guruhlarni boshqarish</button></div>
 <p class="muted small" style="margin:0">Nusxalangan matnni shu yerga qayta import qilish mumkin.</p></div></div>`}
function preview(){const T=$('tg-imp');if(!T)return;const R=T.value.split(/\n/).map(parseLine).filter(Boolean);const ok=R.filter(r=>r.ok).length;
 $('tg-pv').innerHTML=R.length?`<p class="small" style="margin:0 0 4px"><b>${ok}</b> ta qator to‘g‘ri${R.length-ok?`, <span class="bad">${R.length-ok} ta xato</span>`:''}</p><ul class="list tg-pv">${R.slice(0,30).map(r=>r.ok?`<li>${esc(r.n)} — ${r.d}-${OYLAR[r.m-1]}${r.y?' '+r.y:''}${r.rest?' · '+esc(r.rest):''}</li>`:`<li class="bad">${esc(r.src)} — ${r.err}</li>`).join('')}</ul>`:''}

/* ---------- tahrirlash ---------- */
async function edit(p){const isNew=!p;p=p||{n:'',kind:'bday',grp:st.ui.grp||st.groups[0],m:new Date().getMonth()+1,d:new Date().getDate(),y:'',ph:'',note:''};
 const r=await modal(isNew?'Yangi sana':'Tahrirlash',`<div class="tg-m stack"><label class="f">Ism yoki nom<input id="tgm-n" value="${esc(p.n)}" placeholder="Masalan: Onam"></label>
  <div class="tg-g"><label class="f">Turi<select id="tgm-k">${Object.entries(KINDS).map(([k,v])=>`<option value="${k}"${p.kind==k?' selected':''}>${v[0]}</option>`).join('')}</select></label><label class="f">Guruh<select id="tgm-g">${st.groups.map(g=>`<option${p.grp==g?' selected':''}>${esc(g)}</option>`).join('')}</select></label></div>
  <div class="tg-g"><label class="f">Kun<input id="tgm-d" type="number" min="1" max="31" value="${p.d}" inputmode="numeric"></label><label class="f">Oy<select id="tgm-m">${OYLAR.map((o,i)=>`<option value="${i+1}"${p.m==i+1?' selected':''}>${cap(o)}</option>`).join('')}</select></label><label class="f">Yil (ixtiyoriy)<input id="tgm-y" type="number" min="1900" max="${new Date().getFullYear()}" value="${p.y||''}" inputmode="numeric"></label></div>
  <label class="f">Telefon (ixtiyoriy)<input id="tgm-p" type="tel" value="${esc(p.ph)}" placeholder="+998 __ ___ __ __"></label>
  <label class="f">Izoh<textarea id="tgm-o">${esc(p.note)}</textarea></label></div>`,
  [{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>({n:m.querySelector('#tgm-n').value.trim(),kind:m.querySelector('#tgm-k').value,grp:m.querySelector('#tgm-g').value,d:+m.querySelector('#tgm-d').value,m:+m.querySelector('#tgm-m').value,y:+m.querySelector('#tgm-y').value||null,ph:m.querySelector('#tgm-p').value.trim(),note:m.querySelector('#tgm-o').value})}],{enter:true});
 if(!r)return;
 const err=!r.n?'Ismni kiriting':(r.d<1||r.d>dim(r.m,r.y||2000))?'Bu oyda bunday kun yo‘q':(r.y&&(r.y<1900||r.y>new Date().getFullYear()))?'Yil noto‘g‘ri':'';
 if(err){toast(err);return edit(Object.assign({},p,r,{y:r.y||''}))}
 if(isNew){const np=Object.assign({id:uid(),ideas:[],gifts:[]},r);st.people.push(np);st.ui.sel=np.id;toast('Qo‘shildi')}else{Object.assign(byId(p.id),r);toast('Saqlandi')}
 save();render()}

/* ---------- hodisalar ---------- */
function addIdea(){const p=byId(st.ui.sel),i=$('tg-idea');if(!p||!i||!i.value.trim())return;p.ideas.push({id:uid(),t:i.value.trim(),ok:false});save();rBody();const n=$('tg-idea');n&&n.focus()}
async function onClick(e){const u=st.ui;const tb=e.target.closest('#tg-tabs [data-tab]');if(tb){u.tab=tb.dataset.tab;u.sel='';save();render();return}
 const b=e.target.closest('[data-a]');if(!b||b.tagName=='INPUT')return;const a=b.dataset.a,p=byId(u.sel);
 if(a=='new')return edit(null);
 if(a=='open'){u.sel=b.dataset.id;save();render();el.scrollIntoView({block:'start'});return}
 if(a=='back'){u.sel='';save();render();return}
 if(a=='grp'){u.grp=b.dataset.g;save();rBody();return}
 if(a=='gadd'){const n=await promptBox('Yangi guruh','', 'Masalan: Sinfdoshlar');if(n&&n.trim()&&!st.groups.includes(n.trim())){st.groups.splice(st.groups.length-1,0,n.trim());save();rBody()}return}
 if(a=='gman')return manGroups();
 if(a=='cnav'){const n=+b.dataset.n;if(!n){const t=now0();u.cy=t.getFullYear();u.cm=t.getMonth();u.cd=today()}else{const d=new Date(u.cy,u.cm+n,1);u.cy=d.getFullYear();u.cm=d.getMonth()}rBody();return}
 if(a=='cday'){u.cd=u.cd==b.dataset.d?'':b.dataset.d;rBody();return}
 if(a=='edit'&&p)return edit(p);
 if(a=='del'&&p){if(!await confirmBox(`“${p.n}” o‘chirilsinmi?`,'O‘chirish',true))return;const i=st.people.indexOf(p);st.people.splice(i,1);u.sel='';save();render();
  toast('O‘chirildi',{undo:()=>{st.people.splice(i,0,p);save();render()}});return}
 if(a=='greet'&&p){u.tab='tab';u.gp=p.id;u.gi=0;u.sel='';save();render();return}
 if(a=='iadd')return addIdea();
 if(a=='idel'&&p){p.ideas=p.ideas.filter(i=>i.id!=b.dataset.i);save();rBody();return}
 if(a=='gadd2'&&p){const y=+$('tg-gy').value,t=$('tg-gt').value.trim(),c=pnum($('tg-gc').value);if(!t){toast('Sovg‘ani yozing');return}if(!(y>1900&&y<3000)){toast('Yil noto‘g‘ri');return}
  p.gifts.push({id:uid(),y,t,c:isNaN(c)?0:c});save();rBody();toast('Sovg‘a yozib qo‘yildi');return}
 if(a=='gdel'&&p){p.gifts=p.gifts.filter(g=>g.id!=b.dataset.i);save();rBody();return}
 if(a=='sty'){u.sty=b.dataset.s;u.gi=0;save();rBody();return}
 if(a=='gnext'){u.gi++;rBody();return}
 if(a=='gcopy'){copy($('tg-out').value,b);return}
 if(a=='exp'){const txt=st.people.slice().sort((x,y)=>x.m-y.m||x.d-y.d).map(p=>`${p.n} — ${pad(p.d)}.${pad(p.m)}${p.y?'.'+p.y:''}, ${p.grp}`).join('\n');copy(txt,b);return}
 if(a=='imp'){const R=$('tg-imp').value.split(/\n/).map(parseLine).filter(r=>r&&r.ok);if(!R.length){toast('To‘g‘ri qator topilmadi');return}
  const dg=$('tg-ig').value;let add=0,dup=0;R.forEach(r=>{if(st.people.some(p=>p.n.toLowerCase()==r.n.toLowerCase()&&p.m==r.m&&p.d==r.d)){dup++;return}
   const g=st.groups.find(g=>r.rest&&g.toLowerCase()==r.rest.toLowerCase());st.people.push({id:uid(),n:r.n,kind:'bday',grp:g||dg,m:r.m,d:r.d,y:r.y,ph:'',note:g?'':(r.rest||''),ideas:[],gifts:[]});add++});
  save();$('tg-imp').value='';preview();rWarn();toast(`${add} ta qo‘shildi`+(dup?`, ${dup} ta takror o‘tkazib yuborildi`:''));return}}
function onChange(e){const T=e.target,u=st.ui,p=byId(u.sel);
 if(T.id=='tg-kind'){u.kind=T.value;save();rBody()}
 else if(T.dataset.a=='iok'&&p){const i=p.ideas.find(x=>x.id==T.dataset.i);if(i){i.ok=T.checked;save();rBody()}}
 else if(T.id=='tg-note'&&p){p.note=T.value;save();toast('Izoh saqlandi')}
 else if(T.id=='tg-gp'){u.gp=T.value;u.gi=0;save();rBody()}
 else if(T.id=='tg-emo'){u.emo=T.checked;save();rBody()}
 else if(T.id=='tg-leap'){st.leap=T.value;save();rWarn();toast('Saqlandi')}
 else if(T.id=='tg-wd'){st.warn=Math.max(0,Math.min(60,+T.value||0));save();rWarn()}}
function onInput(e){const T=e.target,u=st.ui;
 if(T.id=='tg-q'){u.q=T.value;later();return}
 if(T.id=='tg-imp'){preview();return}
 if(T.id=='tg-gn'||T.id=='tg-ga'){u[T.id=='tg-gn'?'gn':'ga']=T.value;const o=$('tg-out');if(o)o.value=greet('bday',u.sty,u.gi,u.gn.trim()||'Do‘stim',+u.ga>0?+u.ga:null)+(u.emo?' 🎉🎂💐':'')}}
async function manGroups(){const used=g=>st.people.filter(p=>p.grp==g).length;
 await modal('Guruhlar',`<div class="tg-m"><ul class="list">${st.groups.map((g,i)=>`<li><i class="dotc" style="background:${gcol(g)}"></i><span style="flex:1">${esc(g)} <small class="muted">${used(g)} ta</small></span>${i==st.groups.length-1?'<small class="muted">asosiy</small>':`<button type="button" class="x" data-gd="${i}" aria-label="${esc(g)} guruhini o‘chirish">×</button>`}</li>`).join('')}</ul><p class="muted small">O‘chirilgan guruhdagi kishilar “${esc(st.groups[st.groups.length-1])}” guruhiga o‘tadi.</p></div>`,null,
  {onOpen(m){m.querySelector('.tg-m').onclick=e=>{const b=e.target.closest('[data-gd]');if(!b)return;const g=st.groups[+b.dataset.gd];st.groups.splice(+b.dataset.gd,1);st.people.forEach(p=>{if(p.grp==g)p.grp=st.groups[st.groups.length-1]});save();b.closest('li').remove()}}});
 if(st.ui.grp&&!st.groups.includes(st.ui.grp))st.ui.grp='';save();render()}

FI.app('tugilgan',{
 init(sec){init(sec)},
 onShow(){if(!el)return;st=load();render()},
 summary(){const s=load(),t=pd(today());const L=s.people.map(p=>({p,o:nextOcc(p,t,s.leap)})).sort((a,b)=>a.o.days-b.o.days);if(!L.length)return{value:'—',label:'Hali sana qo‘shilmagan'};
  const td=L.filter(x=>x.o.days==0);if(td.length)return{value:'Bugun!',label:td.map(x=>x.p.n).join(', ')+(td[0].o.years>0&&td[0].p.kind=='bday'?' · '+td[0].o.years+' yosh':'')};
  const x=L[0];return{value:x.o.days==1?'Ertaga':x.o.days+' kun',label:x.p.n+' · '+fshort(x.o.date)}},
 _t:{occ,nextOcc,ageOn,isLeap,parseLine,leftTxt,turnTxt,greet,burj,muchal,seed,fix}
});
})();
