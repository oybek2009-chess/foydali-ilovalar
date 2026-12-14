/* ====== Namoz vaqtlari — astronomik hisob, oylik jadval, Ramazon, qibla ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,num,pnum,OYLAR,cap,fdate,toast,confirmBox,copy}=FI;
const HK=FI.HK||['Yakshanba','Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba'];
const K='namoz';
const KAABA=[21.4225,39.8262];

/* ================= sof mantiq: quyosh holati (PrayTimes usuli) ================= */
const D2R=Math.PI/180,R2D=180/Math.PI;
const sin=d=>Math.sin(d*D2R),cos=d=>Math.cos(d*D2R),tan=d=>Math.tan(d*D2R);
const asin=x=>R2D*Math.asin(x),acos=x=>R2D*Math.acos(x),atan2=(y,x)=>R2D*Math.atan2(y,x),acot=x=>R2D*Math.atan(1/x);
const fixA=a=>a-360*Math.floor(a/360),fixH=h=>h-24*Math.floor(h/24);
function julian(y,m,d){if(m<=2){y-=1;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
function sunPos(jd){const D=jd-2451545.0,g=fixA(357.529+0.98560028*D),q=fixA(280.459+0.98564736*D),L=fixA(q+1.915*sin(g)+0.020*sin(2*g)),e=23.439-0.00000036*D;
 const RA=atan2(cos(e)*sin(L),cos(L))/15;return{decl:asin(sin(e)*sin(L)),eqt:q/15-fixH(RA)}}
/* o: {lat,lng,tz,fajr,isha,asr(1|2),elev} -> soatlar (mahalliy, o‘nli kasr) */
function compute(y,m,d,o){const jd=julian(y,m,d)-o.lng/(15*24);
 const mid=t=>fixH(12-sunPos(jd+t).eqt);
 const ang=(a,t,ccw)=>{const p=sunPos(jd+t),n=mid(t);const v=(-sin(a)-sin(p.decl)*sin(o.lat))/(cos(p.decl)*cos(o.lat));if(v<-1||v>1)return NaN;const x=acos(v)/15;return n+(ccw?-x:x)};
 const asrT=(f,t)=>{const dc=sunPos(jd+t).decl;return ang(-acot(f+tan(Math.abs(o.lat-dc))),t)};
 const rise=0.833+0.0347*Math.sqrt(Math.max(0,o.elev||0));
 let T={fajr:5,sunrise:6,dhuhr:12,asr:13,sunset:18,isha:18};
 for(let i=0;i<2;i++){const p=k=>(isNaN(T[k])?{fajr:5,sunrise:6,sunset:18,isha:18}[k]:T[k])/24;
  T={fajr:ang(o.fajr,p('fajr'),1),sunrise:ang(rise,p('sunrise'),1),dhuhr:mid(p('dhuhr')),asr:asrT(o.asr,p('asr')),sunset:ang(rise,p('sunset')),isha:ang(o.isha,p('isha'))}}
 const adj=o.tz-o.lng/15;for(const k in T)T[k]+=adj;
 /* yuqori kenglik: burchakka asoslangan tuzatish */
 const night=fixH(T.sunrise-T.sunset);
 const fp=o.fajr/60*night;if(isNaN(T.fajr)||fixH(T.sunrise-T.fajr)>fp)T.fajr=T.sunrise-fp;
 const ip=o.isha/60*night;if(isNaN(T.isha)||fixH(T.isha-T.sunset)>ip)T.isha=T.sunset+ip;
 return{fajr:T.fajr,sunrise:T.sunrise,dhuhr:T.dhuhr,asr:T.asr,maghrib:T.sunset,isha:T.isha}}
function qibla(lat,lng){return fixA(atan2(sin(KAABA[1]-lng),cos(lat)*tan(KAABA[0])-sin(lat)*cos(KAABA[1]-lng)))}
function distKm(a1,o1,a2,o2){const h=Math.pow(sin((a2-a1)/2),2)+cos(a1)*cos(a2)*Math.pow(sin((o2-o1)/2),2);return 2*6371*Math.asin(Math.min(1,Math.sqrt(h)))}
const PR=[['fajr','Bomdod'],['sunrise','Quyosh'],['dhuhr','Peshin'],['asr','Asr'],['maghrib','Shom'],['isha','Xufton']];
const PN=Object.fromEntries(PR);
const hm=min=>{if(!isFinite(min))return '—';min=((Math.round(min)%1440)+1440)%1440;return pad(Math.floor(min/60))+':'+pad(min%60)};
/* kun vaqtlari (daqiqalarda, tuzatishlar bilan) */
function dayTimes(date,c){const L=c.loc;const t=compute(date.getFullYear(),date.getMonth()+1,date.getDate(),{lat:L.lat,lng:L.lng,tz:L.tz,fajr:c.fajr,isha:c.isha,asr:c.asr,elev:c.elev});
 const r={};PR.forEach(([k])=>{r[k]=Math.round(t[k]*60+(+c.off[k]||0))});return r}
const absMs=(date,min,tz)=>Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())+(min-tz*60)*60000;
const durTxt=ms=>{const s=Math.max(0,Math.floor(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+' soat '+m+' daq':m?m+' daq '+(s%60)+' son':(s%60)+' soniya'};
const clk=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return pad(Math.floor(s/3600))+':'+pad(Math.floor(s%3600/60))+':'+pad(s%60)};
/* hijriy sana: Intl (Umm al-Quro), bo‘lmasa jadval usuli */
const HOY=['Muharram','Safar','Rabiul avval','Rabiul oxir','Jumodul avval','Jumodul oxir','Rajab','Sha’bon','Ramazon','Shavvol','Zulqa’da','Zulhijja'];
function hijriTab(date){const jd=Math.floor(julian(date.getFullYear(),date.getMonth()+1,date.getDate()))+0.5;const ij=(y,m,d)=>d+Math.ceil(29.5*(m-1))+(y-1)*354+Math.floor((3+11*y)/30)+1948439.5-1;
 const y=Math.floor((30*(jd-1948439.5)+10646)/10631);const m=Math.min(12,Math.ceil((jd-(29+ij(y,1,1)))/29.5)+1);return{y,m,d:jd-ij(y,m,1)+1}}
let hfmt=null;try{hfmt=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric',year:'numeric',timeZone:'UTC'})}catch(e){hfmt=null}
function hijri(date){if(hfmt){try{const p={};hfmt.formatToParts(new Date(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate(),12))).forEach(x=>p[x.type]=x.value);const r={y:parseInt(p.year),m:parseInt(p.month),d:parseInt(p.day)};if(r.y>1300&&r.m>=1&&r.m<=12)return r}catch(e){}}return hijriTab(date)}
const hijriTxt=date=>{const h=hijri(date);return h.d+' '+HOY[h.m-1]+' '+h.y+' h.'};

/* ================= shaharlar (UTC+5) ================= */
const CITIES=[['Toshkent',41.2995,69.2401],['Andijon',40.7821,72.3442],['Buxoro',39.7681,64.4556],['Guliston',40.4897,68.7842],['Jizzax',40.1158,67.8422],['Qarshi',38.8606,65.7891],['Navoiy',40.0844,65.3792],['Namangan',40.9983,71.6726],['Nukus',42.4531,59.6103],['Nurafshon',41.0167,69.3417],['Samarqand',39.6542,66.9597],['Termiz',37.2242,67.2783],['Urganch',41.5506,60.6317],['Farg‘ona',40.3864,71.7864],
 ['Angren',41.0167,70.1436],['Chirchiq',41.4689,69.5822],['Olmaliq',40.8447,69.5983],['Qo‘qon',40.5286,70.9425],['Marg‘ilon',40.4711,71.7247],['Xiva',41.3783,60.3639],['Shahrisabz',39.0578,66.8342],['Denov',38.2667,67.9],['Zarafshon',41.5745,64.2016],['Muynoq',43.7683,59.0214]];
const OFF0={fajr:0,sunrise:0,dhuhr:0,asr:0,maghrib:0,isha:0};
const DEF={tab:'today',city:'Toshkent',custom:{name:'Mening joyim',lat:41.2995,lng:69.2401,tz:5},fajr:15,isha:15,asr:2,elev:0,off:Object.assign({},OFF0),ram:'auto',snd:false,month:''};
function load(){let s=S.get(K,null);if(!s||typeof s!='object')s={};s=Object.assign({},DEF,s);s.off=Object.assign({},OFF0,s.off||{});s.custom=Object.assign({},DEF.custom,s.custom||{});
 if(s.city!='custom'&&!CITIES.some(c=>c[0]==s.city))s.city='Toshkent';['fajr','isha','elev'].forEach(k=>{if(!isFinite(s[k]))s[k]=DEF[k]});if(s.asr!=1&&s.asr!=2)s.asr=2;return s}
function cfg(s){const c=s.city=='custom'?{name:s.custom.name||'Mening joyim',lat:+s.custom.lat,lng:+s.custom.lng,tz:+s.custom.tz}:(x=>({name:x[0],lat:x[1],lng:x[2],tz:5}))(CITIES.find(c=>c[0]==s.city)||CITIES[0]);
 return{loc:c,fajr:+s.fajr,isha:+s.isha,asr:+s.asr,elev:+s.elev,off:s.off}}
/* joriy va keyingi namoz */
function status(c,nowMs){const tz=c.loc.tz;const loc=new Date(nowMs+tz*3600000);const d0=new Date(loc.getUTCFullYear(),loc.getUTCMonth(),loc.getUTCDate());
 const list=[];[-1,0,1].forEach(o=>{const d=addD(d0,o),t=dayTimes(d,c);PR.forEach(([k])=>{const ms=absMs(d,t[k],tz);if(isFinite(ms))list.push({k,d,ms})})});
 list.sort((a,b)=>a.ms-b.ms);let i=list.findIndex(x=>x.ms>nowMs);if(i<0)i=list.length-1;const next=list[i],cur=list[i-1];return{cur,next,day:d0,times:dayTimes(d0,c)}}
const isRam=(s,date)=>s.ram=='on'||(s.ram=='auto'&&hijri(date).m==9);

/* ================= UI ================= */
const CSS=`<style>
#namoz .nm-loc{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:14px}
#namoz .nm-loc select{flex:1 1 180px;width:auto}
#namoz .nm-tabs{margin-bottom:16px}
#namoz .nm-hero{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:12px;margin-bottom:14px}
#namoz .nm-next{background:var(--ink);color:var(--bg);border-radius:16px;padding:18px 20px;display:flex;flex-direction:column;gap:4px}
#namoz .nm-next small{color:light-dark(#b8bcc2,#5b6068);font-size:14px}
#namoz .nm-next .nm-cd{font:700 clamp(40px,9vw,64px)/1 Geist,sans-serif;font-variant-numeric:tabular-nums;color:var(--acc);letter-spacing:-.02em}
#namoz .nm-next b{font-size:22px}
#namoz .nm-next .track{background:color-mix(in srgb,var(--bg) 25%,transparent);margin-top:8px}
#namoz .nm-day{display:flex;flex-direction:column;gap:6px;justify-content:center}
#namoz .nm-nav{display:flex;gap:6px;align-items:center}
#namoz .nm-nav b{flex:1;text-align:center;font-size:16px}
#namoz .nm-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px}
#namoz .nm-t{background:var(--soft);border-radius:var(--r);padding:12px 14px;border:2px solid transparent;position:relative}
#namoz .nm-t span{color:var(--mut);font-size:14px;display:block}
#namoz .nm-t b{font:700 30px/1.15 Geist,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:-.01em}
#namoz .nm-t i{position:absolute;top:10px;right:12px;font-style:normal;font-size:12px;color:var(--mut)}
#namoz .nm-t.on{border-color:var(--acc);background:var(--accs)}
#namoz .nm-t.on span{color:var(--acc2);font-weight:600}
#namoz .nm-t.past b{color:var(--mut)}
#namoz .nm-t.sun b{font-size:24px}
#namoz .nm-ram{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:10px;margin-top:12px}
#namoz .nm-ram .stat{border:1px solid var(--line)}
#namoz .nm-mt{font-size:14px}
#namoz .nm-mt td,#namoz .nm-mt th{padding:6px 7px;white-space:nowrap;font-variant-numeric:tabular-nums}
#namoz .nm-mt tr.nm-we td{color:var(--acc2)}
#namoz .nm-mt td.r{background:var(--accs);font-weight:600}
#namoz .nm-q{display:grid;grid-template-columns:minmax(0,260px) minmax(0,1fr);gap:24px;align-items:center}
#namoz .nm-dial{width:min(260px,100%);aspect-ratio:1;position:relative;margin:0 auto}
#namoz .nm-dial svg{width:100%;height:100%;display:block}
#namoz .nm-rose{transition:transform .25s ease-out;transform-origin:50% 50%}
#namoz .nm-off{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px}
#namoz .nm-off label{display:flex;flex-direction:column;gap:4px;font-size:14px;color:var(--mut)}
#namoz .nm-note{font-size:13px;color:var(--mut);margin-top:12px}
html.nomotion #namoz .nm-rose{transition:none}
@media(max-width:700px){#namoz .nm-hero,#namoz .nm-q{grid-template-columns:minmax(0,1fr)}}
</style>`;
let st=null,el=null,vis=false,tk=null,dayOff=0,heading=null,oriOn=false,lastBeep='',ac=null;
const save=()=>S.set(K,st);
const C=()=>cfg(st);
function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Namoz vaqtlari</h2><p class="sub">Besh vaqt namoz, quyosh chiqishi, Ramazon taqvimi va qibla yo‘nalishi — internetsiz, astronomik hisob asosida.</p></div></div>
 <div class="nm-loc"><select id="nm-city" aria-label="Shahar">${CITIES.map(c=>`<option value="${esc(c[0])}">${esc(c[0])}</option>`).join('')}<option value="custom">Boshqa joy (koordinata)</option></select>
  <button type="button" class="ghost" id="nm-geo">Joylashuvimni aniqlash</button><span class="muted small" id="nm-ll"></span></div>
 <div class="seg nm-tabs" role="tablist" aria-label="Bo‘limlar">${[['today','Bugun'],['month','Oylik jadval'],['qibla','Qibla'],['set','Sozlamalar']].map(([k,t])=>`<button type="button" role="tab" data-tab="${k}">${t}</button>`).join('')}</div>
 <div id="nm-body"></div>`;
 $('nm-city').onchange=e=>{st.city=e.target.value;save();if(st.city=='custom')st.tab='set';render();if(st.city=='custom')toast('Koordinatalarni kiriting')};
 $('nm-geo').onclick=geo;
 el.querySelector('.nm-tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;st.tab=b.dataset.tab;save();render()};
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput)}
function render(){if(!el)return;$('nm-city').value=st.city;const L=C().loc;
 $('nm-ll').textContent=`${num(L.lat,4)}°, ${num(L.lng,4)}° · UTC${L.tz>=0?'+':'−'}${Math.abs(L.tz)}`;
 $$('.nm-tabs [data-tab]',el).forEach(b=>{b.classList.toggle('on',b.dataset.tab==st.tab);b.setAttribute('aria-selected',b.dataset.tab==st.tab)});
 const B=$('nm-body');if(st.tab!='qibla')stopOri();
 if(st.tab=='today')B.innerHTML=vToday();else if(st.tab=='month')B.innerHTML=vMonth();else if(st.tab=='qibla')B.innerHTML=vQibla();else B.innerHTML=vSet();
 if(st.tab=='today')tick();if(st.tab=='qibla')drawDial()}
/* ---- bugun ---- */
function vToday(){const c=C();const now=Date.now();const s0=status(c,now);const d=addD(s0.day,dayOff);const t=dayTimes(d,c);const isT=dayOff==0;
 const ram=isRam(st,d);const dl=t.maghrib-t.sunrise;
 return`<div class="nm-hero"><div class="nm-next" aria-live="polite"><small id="nm-cur"></small><b id="nm-nx"></b><div class="nm-cd" id="nm-cd">--:--:--</div><small id="nm-nt"></small><div class="track" aria-hidden="true"><i id="nm-pg"></i></div></div>
  <div class="box nm-day"><div class="nm-nav"><button type="button" class="ghost sm" data-a="dprev" aria-label="Oldingi kun">‹</button><b>${isT?'Bugun':dayOff==1?'Ertaga':dayOff==-1?'Kecha':''}${isT||Math.abs(dayOff)==1?'<br>':''}<span class="small">${fdate(d,true)}</span></b><button type="button" class="ghost sm" data-a="dnext" aria-label="Keyingi kun">›</button></div>
   <div class="muted small" style="text-align:center">${esc(hijriTxt(d))}${!isT?` · <button type="button" class="link" data-a="dtoday">bugunga qaytish</button>`:''}</div>
   <div class="row between small"><span class="muted">Kun uzunligi</span><b>${isFinite(dl)?Math.floor(dl/60)+' soat '+(dl%60)+' daq':'—'}</b></div>
   <div class="row between small"><span class="muted">Tun yarmi</span><b>${hm(t.maghrib+((t.fajr+1440-t.maghrib)%1440)/2)}</b></div>
   <div class="row between small"><span class="muted">Joy</span><b>${esc(c.loc.name)}</b></div></div></div>
 <div class="nm-grid" id="nm-g">${PR.map(([k,n])=>`<div class="nm-t${k=='sunrise'?' sun':''}" data-k="${k}"><span>${n}</span><b>${hm(t[k])}</b>${st.off[k]?`<i title="Qo‘lda tuzatish">${st.off[k]>0?'+':'−'}${Math.abs(st.off[k])}</i>`:''}</div>`).join('')}</div>
 ${extra(t)}
 <div class="row" style="margin-top:14px"><label class="ck"><input type="checkbox" id="nm-ramck" ${ram?'checked':''}> Ramazon rejimi</label><span class="muted small">${st.ram=='auto'?'avto: hijriy Ramazon oyida o‘zi yoqiladi':st.ram=='on'?'qo‘lda yoqilgan':'qo‘lda o‘chirilgan'}</span>${st.ram!='auto'?'<button type="button" class="link small" data-a="ramauto">avtoga qaytarish</button>':''}
  <span class="grow"></span><label class="ck"><input type="checkbox" id="nm-snd" ${st.snd?'checked':''}> Vaqt kirganda ovozli signal</label><button type="button" class="ghost sm" data-a="cpday">Nusxa olish</button></div>
 ${ram?`<div class="nm-ram"><div class="stat hi"><small>Saharlik (og‘iz yopish) — Bomdod kirishi</small><b>${hm(t.fajr)}</b><small id="nm-rs"></small></div><div class="stat hi"><small>Iftorlik (og‘iz ochish) — Shom</small><b>${hm(t.maghrib)}</b><small id="nm-ri"></small></div><div class="stat"><small>Ro‘za davomiyligi</small><b>${Math.floor((t.maghrib-t.fajr)/60)} soat ${(t.maghrib-t.fajr)%60} daq</b></div></div>`:''}
 <p class="nm-note">Vaqtlar astronomik formula bilan hisoblanadi (Bomdod ${num(st.fajr,1)}°, Xufton ${num(st.isha,1)}°, Asr — ${st.asr==2?'Hanafiy':'Shofi’iy'}). O‘zbekiston musulmonlari idorasining rasmiy taqvimi bir necha daqiqaga farq qilishi mumkin — kerak bo‘lsa, Sozlamalarda daqiqa tuzatishlarini kiriting.</p>`}
function extra(t){const night=(t.fajr+1440-t.maghrib)%1440;const R=[['Ishroq / Zuho boshlanishi',hm(t.sunrise+20),'quyosh chiqqandan taxminan 20 daqiqa keyin'],['Zuho (choshtgoh) oxiri',hm(t.dhuhr-10),'zavoldan oldin'],
  ['Makruh: quyosh chiqishi',hm(t.sunrise)+'–'+hm(t.sunrise+20),'bu vaqtda namoz o‘qilmaydi'],['Makruh: istivo (zavol)',hm(t.dhuhr-10)+'–'+hm(t.dhuhr),'quyosh tikkaga kelgan payt'],['Makruh: quyosh botishi oldidan',hm(t.maghrib-20)+'–'+hm(t.maghrib),'quyosh sarg‘aygan payt'],
  ['Tun yarmi',hm(t.maghrib+night/2),'Shomdan Bomdodgacha bo‘lgan tunning o‘rtasi'],['Tunning oxirgi uchdan biri',hm(t.maghrib+night*2/3)+' dan','tahajjud uchun afzal vaqt']];
 return`<details style="margin-top:14px"><summary>Qo‘shimcha vaqtlar: ishroq, makruh vaqtlar, tahajjud</summary><div class="scroll"><table><tbody>${R.map(([a,b,c])=>`<tr><td>${a}<br><span class="muted tiny">${c}</span></td><td class="n"><b>${b}</b></td></tr>`).join('')}</tbody></table></div><p class="nm-note">Makruh vaqtlar davomiyligi taxminiy (≈20 daqiqa); mahalliy ulamolar ko‘rsatmasiga tayaning.</p></details>`}
function tick(){if(!el||!vis)return;const c=C(),now=Date.now();const s=status(c,now);
 if(st.tab=='today'&&$('nm-cd')&&s.next){const n=s.next,cu=s.cur;
  $('nm-cur').textContent=cu?(cu.k=='sunrise'?'Quyosh chiqqan — Peshingacha namoz vaqti yo‘q':'Hozir: '+PN[cu.k]+' vaqti'):'';
  $('nm-nx').textContent='Keyingi: '+PN[n.k]+' — '+hm(dayTimes(n.d,c)[n.k]);
  $('nm-cd').textContent=clk(n.ms-now);$('nm-nt').textContent='qoldi '+durTxt(n.ms-now);
  const p=cu?Math.min(1,(now-cu.ms)/(n.ms-cu.ms)):0;$('nm-pg').style.width=(p*100).toFixed(1)+'%';
  if(dayOff==0)$$('#nm-g .nm-t',el).forEach(x=>{const k=x.dataset.k;const ms=absMs(s.day,s.times[k],c.loc.tz);x.classList.toggle('on',!!cu&&cu.k==k&&cu.d.getTime()==s.day.getTime());x.classList.toggle('past',ms<=now&&!(cu&&cu.k==k))});
  if($('nm-rs')){const fa=absMs(s.day,s.times.fajr,c.loc.tz),mg=absMs(s.day,s.times.maghrib,c.loc.tz);
   $('nm-rs').textContent=now<fa?'saharlikka '+durTxt(fa-now)+' qoldi':'bugungi saharlik o‘tdi';$('nm-ri').textContent=now<mg?(now>=fa?'iftorga '+durTxt(mg-now)+' qoldi':''):'iftor vaqti kirdi'}
  document.title=clk(n.ms-now).replace(/^00:/,'')+' · '+PN[n.k]}
 /* vaqt kirganda signal */
 if(st.snd&&s.cur&&s.cur.k!='sunrise'&&now-s.cur.ms<1500){const id=s.cur.k+s.cur.ms;if(lastBeep!=id){lastBeep=id;beep();toast(PN[s.cur.k]+' vaqti kirdi',{ms:8000})}}}
function beep(){try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A()}if(ac.state=='suspended')ac.resume();const t=ac.currentTime+0.02;
 [523.3,659.3,784].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0.0001,t+i*0.35);g.gain.exponentialRampToValueAtTime(0.25,t+i*0.35+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+i*0.35+1.2);o.connect(g);g.connect(ac.destination);o.start(t+i*0.35);o.stop(t+i*0.35+1.3)})}catch(e){}}
function dayText(d){const c=C(),t=dayTimes(d,c);return`${c.loc.name} · ${fdate(d,true)} (${hijriTxt(d)})\n`+PR.map(([k,n])=>n+': '+hm(t[k])).join('\n')+(isRam(st,d)?`\nSaharlik: ${hm(t.fajr)}\nIftorlik: ${hm(t.maghrib)}`:'')}
/* ---- oylik jadval ---- */
function curMonth(){const n=new Date();return st.month&&/^\d{4}-\d{2}$/.test(st.month)?st.month:n.getFullYear()+'-'+pad(n.getMonth()+1)}
function monthRows(ym){const[y,m]=ym.split('-').map(Number);const n=new Date(y,m,0).getDate();const c=C();const r=[];for(let i=1;i<=n;i++){const d=new Date(y,m-1,i);r.push({d,t:dayTimes(d,c),h:hijri(d)})}return r}
function vMonth(){const ym=curMonth();const rows=monthRows(ym);const td=today();const ram=st.ram=='on'||(st.ram=='auto'&&rows.some(r=>r.h.m==9));
 return`<div class="row" style="margin-bottom:12px"><button type="button" class="ghost sm" data-a="mprev" aria-label="Oldingi oy">‹</button><input type="month" id="nm-mon" value="${ym}" aria-label="Oy" style="max-width:200px"><button type="button" class="ghost sm" data-a="mnext" aria-label="Keyingi oy">›</button><button type="button" class="ghost sm" data-a="mnow">Joriy oy</button><span class="grow"></span><button type="button" class="ghost sm" data-a="cpmon">Jadvalni nusxalash</button></div>
 <p class="muted small" style="margin:0 0 8px">${esc(C().loc.name)} · ${cap(OYLAR[+ym.slice(5)-1])} ${ym.slice(0,4)}${ram?' · Ramazon kunlari belgilangan (saharlik = Bomdod, iftorlik = Shom)':''}</p>
 <div class="scroll"><table class="nm-mt"><thead><tr><th>Sana</th><th>Kun</th><th>Hijriy</th>${PR.map(([,n])=>`<th class="n">${n}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>{const isR=r.h.m==9&&st.ram!='off'||st.ram=='on';const dd=ds(r.d);
  return`<tr class="${dd==td?'sel':''}${r.d.getDay()==5?' nm-we':''}"><td>${r.d.getDate()}</td><td>${HK[r.d.getDay()].slice(0,2)}</td><td class="muted">${r.h.d} ${HOY[r.h.m-1].slice(0,3)}</td>${PR.map(([k])=>`<td class="n${isR&&(k=='fajr'||k=='maghrib')?' r':''}">${hm(r.t[k])}</td>`).join('')}</tr>`}).join('')}</tbody></table></div>
 <p class="nm-note">Juma kunlari rang bilan ajratilgan. Jadval tanlangan joy va Sozlamalardagi burchak/tuzatishlar asosida tuzilgan.</p>`}
function monthText(){const ym=curMonth();return C().loc.name+' — namoz vaqtlari, '+OYLAR[+ym.slice(5)-1]+' '+ym.slice(0,4)+'\nSana | '+PR.map(p=>p[1]).join(' | ')+'\n'+monthRows(ym).map(r=>pad(r.d.getDate())+' '+HK[r.d.getDay()].slice(0,2)+' | '+PR.map(([k])=>hm(r.t[k])).join(' | ')).join('\n')}
/* ---- qibla ---- */
function vQibla(){const L=C().loc;const q=qibla(L.lat,L.lng);const km=distKm(L.lat,L.lng,KAABA[0],KAABA[1]);
 const ticks=Array.from({length:72},(_,i)=>{const a=i*5,l=i%6==0?12:6;return`<line x1="100" y1="${8}" x2="100" y2="${8+l}" stroke="currentColor" stroke-width="${i%18==0?2:1}" transform="rotate(${a} 100 100)" opacity="${i%6==0?.8:.4}"/>`}).join('');
 return`<div class="nm-q"><div class="nm-dial"><svg viewBox="0 0 200 200" role="img" aria-label="Qibla yo‘nalishi: shimoldan ${Math.round(q)} daraja"><circle cx="100" cy="100" r="96" fill="var(--soft)" stroke="var(--line)"/>
  <g class="nm-rose" id="nm-rose" style="color:var(--mut)">${ticks}${[['N',0,'Sh'],['E',90,'Sq'],['S',180,'J'],['W',270,'G‘']].map(([,a,t])=>`<text x="100" y="40" text-anchor="middle" font-size="15" font-weight="700" fill="${a==0?'var(--bad)':'var(--ink)'}" transform="rotate(${a} 100 100)">${t}</text>`).join('')}
  <g transform="rotate(${q.toFixed(2)} 100 100)"><path d="M100 26 L112 60 L104 58 L104 120 L96 120 L96 58 L88 60 Z" fill="var(--acc)"/><rect x="92" y="14" width="16" height="14" rx="2" fill="var(--ink)"/></g></g>
  <circle cx="100" cy="100" r="6" fill="var(--ink)"/></svg></div>
 <div class="stack"><div class="stat hi"><small>Qibla — shimoldan soat mili bo‘yicha</small><b>${num(q,1)}°</b><small>${dirName(q)} tomon</small></div>
  <div class="grid"><div class="stat"><small>Ka’bagacha masofa</small><b>${num(Math.round(km))} km</b></div><div class="stat"><small>Joy</small><b style="font-size:18px">${esc(L.name)}</b></div></div>
  <div class="row"><button type="button" id="nm-comp" data-a="comp">${oriOn?'Kompasni o‘chirish':'Kompasni yoqish'}</button><span class="muted small" id="nm-hd">${oriOn?'Telefonni tekis ushlang':''}</span></div>
  <p class="nm-note" style="margin:0">Kompassiz: shimolni (masalan, telefon kompasi yoki quyosh orqali) aniqlang va strelkani shimol belgisi (Sh) bo‘yicha joylang. Kompas yoqilganda doira telefon yo‘nalishi bo‘yicha aylanadi; metall buyumlar va magnitlardan uzoqroq turing.</p></div></div>`}
function dirName(a){return['shimol','shimoli-sharq','sharq','janubi-sharq','janub','janubi-g‘arb','g‘arb','shimoli-g‘arb'][Math.round(a/45)%8]}
function drawDial(){const r=$('nm-rose');if(!r)return;r.style.transform=heading==null?'':`rotate(${-heading}deg)`;const h=$('nm-hd');if(h&&oriOn)h.textContent=heading==null?'Kompas ma’lumoti kutilmoqda…':'Telefon: '+Math.round(heading)+'° · qiblaga burilish: '+Math.round(((qibla(C().loc.lat,C().loc.lng)-heading)%360+540)%360-180)+'°'}
function onOri(e){let h=null;if(typeof e.webkitCompassHeading=='number')h=e.webkitCompassHeading;else if(e.alpha!=null&&(e.absolute||e.type=='deviceorientationabsolute'))h=360-e.alpha;if(h==null)return;heading=fixA(h);drawDial()}
const ORI=('ondeviceorientationabsolute' in window)?'deviceorientationabsolute':'deviceorientation';
async function startOri(){if(!('DeviceOrientationEvent' in window)){toast('Bu qurilmada kompas qo‘llab-quvvatlanmaydi');return}
 try{if(typeof DeviceOrientationEvent.requestPermission=='function'){const r=await DeviceOrientationEvent.requestPermission();if(r!='granted'){toast('Kompasga ruxsat berilmadi');return}}}catch(e){toast('Kompasga ruxsat olinmadi');return}
 window.addEventListener(ORI,onOri);oriOn=true;heading=null;render();setTimeout(()=>{if(oriOn&&heading==null){toast('Kompas ma’lumoti kelmadi — qurilmada magnit sensori bo‘lmasligi mumkin');stopOri();render()}},4000)}
function stopOri(){if(oriOn){window.removeEventListener(ORI,onOri);oriOn=false;heading=null}}
/* ---- sozlamalar ---- */
function vSet(){const cu=st.custom;
 return`${st.city=='custom'?`<div class="box stack" style="margin-bottom:14px"><b>Boshqa joy koordinatalari</b><div class="grid"><label class="f">Nomi<input id="nm-cn" value="${esc(cu.name)}" maxlength="40"></label><label class="f">Kenglik (lat)<input id="nm-clat" inputmode="decimal" value="${cu.lat}"></label><label class="f">Uzunlik (lon)<input id="nm-clng" inputmode="decimal" value="${cu.lng}"></label><label class="f">Vaqt mintaqasi (UTC±)<input id="nm-ctz" type="number" step="0.5" min="-12" max="14" value="${cu.tz}"></label></div><span class="muted small">Masalan, Toshkent: 41,2995 va 69,2401. O‘zbekiston — UTC+5.</span></div>`:''}
 <div class="grid g2"><div class="box stack"><b>Hisoblash usuli</b>
  <label class="f">Bomdod burchagi (quyosh ufqdan pastda, °)<input type="number" id="nm-fa" min="10" max="22" step="0.5" value="${st.fajr}"></label>
  <label class="f">Xufton burchagi (°)<input type="number" id="nm-is" min="10" max="22" step="0.5" value="${st.isha}"></label>
  <div><div class="muted small" style="margin-bottom:4px">Asr vaqti (mazhab)</div><div class="seg" role="group" aria-label="Asr mazhabi"><button type="button" data-asr="2" class="${st.asr==2?'on':''}">Hanafiy (soya ×2)</button><button type="button" data-asr="1" class="${st.asr==1?'on':''}">Shofi’iy (soya ×1)</button></div></div>
  <label class="f">Joy balandligi (m, quyosh chiqishi/botishiga ta’sir qiladi)<input type="number" id="nm-el" min="0" max="5000" step="10" value="${st.elev}"></label>
  <div class="chips"><button type="button" class="chip" data-pre="15,15">15° / 15° (standart)</button><button type="button" class="chip" data-pre="18,17">MWL 18° / 17°</button><button type="button" class="chip" data-pre="18,18">Karachi 18° / 18°</button></div></div>
 <div class="box stack"><b>Daqiqa tuzatishlari</b><span class="muted small">Rasmiy taqvim bilan moslash uchun har bir vaqtga ± daqiqa qo‘shing (ehtiyot uchun ko‘pincha Peshin va Shomga +1…+3 daqiqa qo‘shiladi).</span>
  <div class="nm-off">${PR.map(([k,n])=>`<label>${n}<input type="number" data-off="${k}" min="-60" max="60" step="1" value="${st.off[k]||0}" aria-label="${n} tuzatishi, daqiqa"></label>`).join('')}</div>
  <div class="row"><button type="button" class="ghost sm" data-a="off0">Tuzatishlarni nolga</button></div></div></div>
 <div class="box stack" style="margin-top:14px"><b>Ramazon rejimi</b><div class="seg" role="group" aria-label="Ramazon rejimi">${[['auto','Avto (hijriy taqvim)'],['on','Doim yoqiq'],['off','O‘chiq']].map(([k,t])=>`<button type="button" data-ram="${k}" class="${st.ram==k?'on':''}">${t}</button>`).join('')}</div>
  <label class="ck"><input type="checkbox" id="nm-snd2" ${st.snd?'checked':''}> Sahifa ochiq turganda namoz vaqti kirsa ovozli signal</label></div>
 <div class="row" style="margin-top:14px"><button type="button" class="danger" data-a="reset">Sozlamalarni asliga qaytarish</button></div>
 <p class="nm-note">Standart: Bomdod va Xufton 15°, Asr Hanafiy. Hisob PrayTimes uslubidagi quyosh og‘ishi va vaqt tenglamasiga asoslangan. Rasmiy O‘zbekiston taqvimi ehtiyot daqiqalari sababli 1–5 daqiqa farq qilishi mumkin.</p>`}
function setNum(k,v,mn,mx){const x=pnum(v);if(!isFinite(x))return;st[k]=Math.min(mx,Math.max(mn,x));save()}
function onInput(e){const t=e.target;
 if(t.dataset.off){const v=Math.round(pnum(t.value));if(!isFinite(v))return;st.off[t.dataset.off]=Math.max(-60,Math.min(60,v));save()}
 else if(t.id=='nm-fa')setNum('fajr',t.value,10,22);else if(t.id=='nm-is')setNum('isha',t.value,10,22);else if(t.id=='nm-el')setNum('elev',t.value,0,5000);
 else if(t.id=='nm-cn'){st.custom.name=t.value.slice(0,40);save()}
 else if(t.id=='nm-clat'||t.id=='nm-clng'||t.id=='nm-ctz'){const v=pnum(t.value);const k={'nm-clat':'lat','nm-clng':'lng','nm-ctz':'tz'}[t.id];const lim={lat:90,lng:180,tz:14}[k];if(isFinite(v)&&Math.abs(v)<=lim){st.custom[k]=v;save();$('nm-ll').textContent=`${num(+st.custom.lat,4)}°, ${num(+st.custom.lng,4)}° · UTC${st.custom.tz>=0?'+':'−'}${Math.abs(st.custom.tz)}`}}}
function onChange(e){const t=e.target;
 if(t.id=='nm-ramck'){st.ram=t.checked?'on':'off';save();render()}
 else if(t.id=='nm-snd'||t.id=='nm-snd2'){st.snd=t.checked;save();if(st.snd)beep()}
 else if(t.id=='nm-mon'){if(/^\d{4}-\d{2}$/.test(t.value)){st.month=t.value;save();render()}}
 else if(t.dataset.off||/^nm-(fa|is|el|c)/.test(t.id))render()}
async function onClick(e){const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
 if(b.dataset.asr){st.asr=+b.dataset.asr;save();render();toast('Asr: '+(st.asr==2?'Hanafiy':'Shofi’iy'))}
 else if(b.dataset.ram){st.ram=b.dataset.ram;save();render()}
 else if(b.dataset.pre){const[f,i]=b.dataset.pre.split(',').map(Number);st.fajr=f;st.isha=i;save();render();toast(`Bomdod ${f}°, Xufton ${i}°`)}
 else if(a=='dprev'||a=='dnext'){dayOff+=a=='dnext'?1:-1;render()}else if(a=='dtoday'){dayOff=0;render()}
 else if(a=='ramauto'){st.ram='auto';save();render()}
 else if(a=='cpday'){const c=C(),d=addD(status(c,Date.now()).day,dayOff);copy(dayText(d),b)}
 else if(a=='mprev'||a=='mnext'||a=='mnow'){const[y,m]=curMonth().split('-').map(Number);const d=a=='mnow'?new Date():new Date(y,m-1+(a=='mnext'?1:-1),1);st.month=d.getFullYear()+'-'+pad(d.getMonth()+1);save();render()}
 else if(a=='cpmon')copy(monthText(),b);
 else if(a=='comp'){if(oriOn){stopOri();render()}else startOri()}
 else if(a=='off0'){st.off=Object.assign({},OFF0);save();render();toast('Tuzatishlar nolga qaytarildi')}
 else if(a=='reset'){if(!await confirmBox('Burchaklar, mazhab va tuzatishlar standart qiymatlarga qaytarilsinmi? Tanlangan shahar saqlanadi.','Qaytarish'))return;const keep={city:st.city,custom:st.custom,tab:st.tab};st=Object.assign(load(),DEF,keep,{off:Object.assign({},OFF0)});save();render();toast('Sozlamalar asliga qaytdi')}}
function geo(){if(!navigator.geolocation){toast('Brauzer joylashuvni aniqlay olmaydi — shaharni ro‘yxatdan tanlang');return}
 const b=$('nm-geo');b.disabled=true;b.textContent='Aniqlanmoqda…';
 const done=()=>{b.disabled=false;b.textContent='Joylashuvimni aniqlash'};
 navigator.geolocation.getCurrentPosition(p=>{done();const lat=+p.coords.latitude.toFixed(4),lng=+p.coords.longitude.toFixed(4);
  let best=null,bd=1e9;CITIES.forEach(c=>{const d=distKm(lat,lng,c[1],c[2]);if(d<bd){bd=d;best=c}});
  const tz=-new Date().getTimezoneOffset()/60;
  st.custom={name:bd<40?'Joylashuvim ('+best[0]+' yaqinida)':'Joylashuvim',lat,lng,tz};st.city='custom';save();render();toast('Joylashuv aniqlandi: '+num(lat,3)+'°, '+num(lng,3)+'°')},
  err=>{done();toast(err&&err.code==1?'Joylashuvga ruxsat berilmadi — shaharni ro‘yxatdan tanlang yoki koordinatani kiriting':'Joylashuvni aniqlab bo‘lmadi — shaharni qo‘lda tanlang',{ms:5000})},{enableHighAccuracy:false,timeout:15000,maximumAge:600000})}

FI.app('namoz',{init,
 onShow(){vis=true;st=load();dayOff=0;render();clearInterval(tk);tk=setInterval(tick,1000)},
 onHide(){vis=false;clearInterval(tk);tk=null;stopOri();if(ac){try{ac.close()}catch(e){}ac=null}},
 summary(){const s=load();const c=cfg(s);const now=Date.now();const x=status(c,now);if(!x.next)return{value:'—',label:c.loc.name};return{value:PN[x.next.k]+' '+hm(dayTimes(x.next.d,c)[x.next.k]),label:'qoldi '+durTxt(x.next.ms-now)+' · '+c.loc.name}},
 _t:{compute,julian,sunPos,qibla,distKm,dayTimes,status,hijri,hijriTab,hm,absMs,cfg,load,CITIES,DEF}});
})();
