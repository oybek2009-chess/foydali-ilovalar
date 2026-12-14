/* ====== Avtomobil daftari ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,addM,dayDiff,num,som,pnum,uid,OYLAR,cap,fdate,fshort,PAL,debounce,toast,modal,confirmBox,copy}=FI;
const K='avto';
const FUEL={ai80:['AI-80','l'],ai91:['AI-91','l'],ai92:['AI-92','l'],ai95:['AI-95','l'],dizel:['Dizel','l'],metan:['Metan','m³'],propan:['Propan','l'],elektr:['Elektr','kVt·soat']};
const FK=Object.keys(FUEL);
const fN=f=>(FUEL[f]||FUEL.ai92)[0],fU=f=>(FUEL[f]||FUEL.ai92)[1];
const ECAT={tamir:['Ta’mir','#c62828'],servis:['Texnik xizmat','#1d6fb8'],yuvish:['Yuvish','#0f8a8a'],jarima:['Jarima','#8e44ad'],parkovka:['Parkovka','#b7791f'],sugurta:['Sug‘urta','#2b9348'],qism:['Ehtiyot qism','#d63384'],boshqa:['Boshqa','#6b7280']};
const FCOL='#ff4f00';
const RT={moy:['Moy almashtirish',8000,6],tex:['Texnik ko‘rik',0,12],osago:['Sug‘urta (OSAGO)',0,12],tonir:['Tonirovka ruxsati',0,12],shina:['Shinalarni almashtirish',0,6],filtr:['Havo filtri',15000,12],tormoz:['Tormoz kolodkalari',30000,0],antifriz:['Antifriz',40000,24],boshqa:['Boshqa',0,0]};
const MSH=['yan','fev','mar','apr','may','iyn','iyl','avg','sen','okt','noy','dek'];
const PER={m:'Bu oy',d30:'30 kun',y:'Bu yil',all:'Hammasi'};
const P=v=>{const x=pnum(v);return isNaN(x)?0:x};
const r2=x=>Math.round(x*100)/100;
const ymOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1);
const ymAdd=(k,n)=>{let[y,m]=k.split('-').map(Number);m=m-1+n;y+=Math.floor(m/12);m=((m%12)+12)%12;return y+'-'+pad(m+1)};
const t0=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())};

/* ---------- hisob-kitob (sof funksiyalar) ---------- */
/* to‘liq bakdan to‘liq bakkacha: oraliqdagi barcha quyilganlar ÷ masofa × 100 */
function consumption(list){const L=list.slice().sort((a,b)=>a.odo-b.odo||a.d.localeCompare(b.d));const segs=[];let last=null,acc=0,cost=0;
 for(const e of L){if(!last){if(e.full)last=e;continue}acc+=+e.q||0;cost+=(+e.q||0)*(+e.price||0);
  if(e.full){const dist=e.odo-last.odo;if(dist>0)segs.push({from:last.odo,to:e.odo,d:e.d,id:e.id,dist,q:r2(acc),cost,c:acc/dist*100});acc=0;cost=0;last=e}}
 const dist=segs.reduce((a,s)=>a+s.dist,0),q=segs.reduce((a,s)=>a+s.q,0),c=segs.reduce((a,s)=>a+s.cost,0);
 return{segs,dist,q,avg:dist?q/dist*100:null,perKm:dist?c/dist:null,last:segs.length?segs[segs.length-1].c:null,min:segs.length?Math.min(...segs.map(s=>s.c)):null,max:segs.length?Math.max(...segs.map(s=>s.c)):null}}
const fuelCost=e=>(+e.q||0)*(+e.price||0);
/* eslatma holati */
function remStatus(r,odo,now,wk,wd){wk=wk==null?1000:wk;wd=wd==null?30:wd;now=now||t0();let nextKm=null,nextD=null;
 if(+r.km>0&&r.lastKm!=null&&r.lastKm!=='')nextKm=+r.lastKm+(+r.km);
 if(r.due)nextD=pd(r.due);else if(+r.mon>0&&r.lastD)nextD=addM(pd(r.lastD),+r.mon);
 const kmLeft=nextKm!=null?nextKm-odo:null,daysLeft=nextD?dayDiff(now,nextD):null;
 let k='none';if(kmLeft!=null||daysLeft!=null){k='ok';if((kmLeft!=null&&kmLeft<=wk)||(daysLeft!=null&&daysLeft<=wd))k='soon';if((kmLeft!=null&&kmLeft<0)||(daysLeft!=null&&daysLeft<0))k='over'}
 return{nextKm,nextD,kmLeft,daysLeft,k}}
function trip(o){const dist=(+o.dist||0)*(o.round?2:1),q=dist*(+o.cons||0)/100,fuel=q*(+o.price||0),total=fuel+(+o.extra||0),pax=Math.max(1,Math.round(+o.pax||1));return{dist,q,fuel,total,per:total/pax,pax}}
function inPer(d,per,now){now=now||new Date();if(per=='all')return true;if(per=='m')return d.slice(0,7)==ymOf(now);if(per=='y')return d.slice(0,4)==String(now.getFullYear());return d>=ds(addD(now,-29))}

/* ---------- ma’lumot ---------- */
function base(){return{v:1,cars:[],fuel:[],rem:[],exp:[],set:{wk:1000,wd:30},trip:{dist:300,round:false,cons:0,price:0,pax:1,extra:0},ui:{car:'',tab:'fuel',per:'m',lastFuel:{}}}}
function seed(){const st=base(),t=new Date();const D=n=>ds(addD(t,n));let sd=9;const R=()=>(sd=(sd*9301+49297)%233280)/233280;
 const c1={id:uid(),name:'Cobalt',plate:'01 A 123 BC',fuels:['ai92'],odo:0,year:2021,col:'#1d6fb8',note:''},c2={id:uid(),name:'Damas',plate:'10 B 456 CA',fuels:['metan','ai80'],odo:0,year:2018,col:'#1f8a4c',note:'Ish uchun'};
 st.cars=[c1,c2];st.ui.car=c1.id;
 let odo=78400;for(let d=-170;d<=-1;d+=8+Math.floor(R()*5)){const dist=300+Math.floor(R()*180);odo+=dist;const full=R()>.15;const q=r2(dist*(7.2+R()*1.1)/100*(full?1:.6));st.fuel.push({id:uid(),car:c1.id,d:D(d),odo,fuel:'ai92',q,price:d<-80?11000:11500,full,station:R()>.5?'UzGasOil':'Mustang',note:''})}
 c1.odo=odo+40;
 let o2=152300;for(let d=-120;d<=-1;d+=3+Math.floor(R()*3)){const dist=120+Math.floor(R()*70);o2+=dist;st.fuel.push({id:uid(),car:c2.id,d:D(d),odo:o2,fuel:'metan',q:r2(dist*(9.5+R()*1.5)/100),price:5200,full:true,station:'Metan shoxobchasi',note:''})}
 st.fuel.push({id:uid(),car:c2.id,d:D(-40),odo:o2-2900,fuel:'ai80',q:10,price:9500,full:false,station:'',note:'Metan yo‘q edi'});c2.odo=o2;
 const R1=(type,o)=>st.rem.push(Object.assign({id:uid(),car:c1.id,type,name:RT[type][0],km:RT[type][1],mon:RT[type][2],lastKm:'',lastD:'',due:'',note:''},o));
 R1('moy',{lastKm:c1.odo-7400,lastD:D(-150)});R1('tex',{lastD:D(-380)});R1('osago',{due:D(12),lastD:D(-353)});R1('tonir',{lastD:D(-200)});R1('shina',{lastD:D(-172),note:'Qishki shinalar'});R1('tormoz',{lastKm:c1.odo-12000});
 st.rem.push({id:uid(),car:c2.id,type:'moy',name:'Moy almashtirish',km:6000,mon:6,lastKm:o2-6300,lastD:D(-100),due:'',note:''});
 const E=(car,d,cat,a,note)=>st.exp.push({id:uid(),car,d:D(d),cat,a,odo:'',note:note||''});
 E(c1.id,-150,'servis',450000,'Moy va filtr');E(c1.id,-120,'yuvish',40000);E(c1.id,-95,'jarima',375000,'Tezlik oshirildi');E(c1.id,-70,'tamir',650000,'Old amortizator');E(c1.id,-40,'yuvish',40000);E(c1.id,-25,'parkovka',15000);E(c1.id,-12,'yuvish',45000);E(c1.id,-6,'parkovka',10000);E(c1.id,-3,'qism',180000,'Dvornik va lampochka');
 E(c2.id,-100,'servis',300000,'Moy');E(c2.id,-30,'tamir',420000,'Ballon tekshiruvi');
 return st}
function fix(st){const b=base();['cars','fuel','rem','exp'].forEach(k=>{if(!Array.isArray(st[k]))st[k]=[]});st.set=Object.assign(b.set,st.set||{});st.trip=Object.assign(b.trip,st.trip||{});st.ui=Object.assign(b.ui,st.ui||{});
 if(!st.cars.length)st.cars.push({id:uid(),name:'Mashinam',plate:'',fuels:['ai92'],odo:0,year:'',col:PAL[1],note:''});
 st.cars.forEach(c=>{if(!Array.isArray(c.fuels)||!c.fuels.length)c.fuels=['ai92'];c.fuels=c.fuels.filter(f=>FUEL[f]);if(!c.fuels.length)c.fuels=['ai92']});
 if(!st.cars.some(c=>c.id==st.ui.car))st.ui.car=st.cars[0].id;
 st.fuel.forEach(e=>{e.odo=+e.odo||0;e.q=+e.q||0;e.price=+e.price||0;if(!FUEL[e.fuel])e.fuel='ai92'});st.exp.forEach(e=>{e.a=+e.a||0;if(!ECAT[e.cat])e.cat='boshqa'});return st}
function load(){const st=S.get(K,null);if(st&&st.v==1)return fix(st);const n=seed();S.set(K,n);return n}

/* ---------- ilova ---------- */
let st,el;
const save=()=>S.set(K,st);
const snap=()=>JSON.stringify(st);
const restore=s=>{st=fix(JSON.parse(s));save();render()};
const car=()=>st.cars.find(c=>c.id==st.ui.car)||st.cars[0];
const curOdo=(s,cid)=>{const c=s.cars.find(x=>x.id==cid)||{};let m=+c.odo||0;s.fuel.forEach(e=>{if(e.car==cid&&e.odo>m)m=e.odo});s.exp.forEach(e=>{if(e.car==cid&&+e.odo>m)m=+e.odo});return m};
const consOf=(s,cid,f)=>consumption(s.fuel.filter(e=>e.car==cid&&e.fuel==f));
const kmTxt=n=>num(Math.round(n))+' km';
const stTag={over:['bad','O‘tib ketdi'],soon:['warn','Yaqinlashdi'],ok:['ok','Joyida'],none:['','Belgilanmagan']};
function remInfo(r,odo){const s=remStatus(r,odo,t0(),st.set.wk,st.set.wd);const p=[];
 if(s.kmLeft!=null)p.push(s.kmLeft<0?kmTxt(-s.kmLeft)+' o‘tdi':kmTxt(s.kmLeft)+' qoldi'+' ('+kmTxt(s.nextKm)+' da)');
 if(s.daysLeft!=null)p.push(s.daysLeft<0?Math.abs(s.daysLeft)+' kun o‘tdi':s.daysLeft==0?'bugun':s.daysLeft+' kun qoldi ('+fdate(s.nextD)+')');
 return Object.assign(s,{txt:p.join(' · ')||'Oxirgi sana yoki probeg kiritilmagan'})}

const CSS=`<style>
#avto .av-cars{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:10px}
#avto .av-car{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;justify-content:space-between;border:1px solid var(--line);border-left:5px solid var(--cc);border-radius:var(--r);padding:10px 14px;margin-bottom:12px}
#avto .av-car b{font-size:18px}
#avto .av-plate{font:600 13px 'Geist Mono',ui-monospace,monospace;border:1.5px solid var(--ink);border-radius:5px;padding:1px 6px;white-space:nowrap}
#avto .av-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px;margin-bottom:12px}
#avto .av-stats .stat b{font-size:clamp(18px,2.2vw,24px)}
#avto .av-ban{border:1px solid var(--warn);border-left-width:5px;border-radius:var(--r);padding:8px 12px;margin-bottom:12px;font-size:14px;display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;justify-content:space-between}
#avto .av-ban.bad{border-color:var(--bad)}
#avto .av-tabs{margin-bottom:14px}
#avto .av-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,130px),1fr));gap:10px;align-items:end}
#avto .av-sum{font-size:14px;color:var(--mut);min-height:22px;margin:8px 0 0}
#avto .av-fc{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:10px;margin:14px 0}
#avto .av-fc .card b{font-size:22px;font-variant-numeric:tabular-nums}
#avto .av-st{display:inline-block;border-radius:20px;padding:1px 9px;font-size:12.5px;font-weight:600;background:var(--soft);color:var(--mut);white-space:nowrap}
#avto .av-st.ok{background:color-mix(in srgb,var(--ok) 15%,transparent);color:var(--ok)}
#avto .av-st.warn{background:color-mix(in srgb,var(--warn) 18%,transparent);color:var(--warn)}
#avto .av-st.bad{background:color-mix(in srgb,var(--bad) 14%,transparent);color:var(--bad)}
#avto .av-rem{border:1px solid var(--line);border-left:5px solid var(--rc,var(--line));border-radius:var(--r);padding:10px 12px;margin-bottom:10px;display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;justify-content:space-between}
#avto .av-rem.over{--rc:var(--bad)}#avto .av-rem.soon{--rc:var(--warn)}#avto .av-rem.ok{--rc:var(--ok)}
#avto .av-rem .grow{flex:1 1 220px}
#avto .av-mb{display:flex;align-items:stretch;gap:6px;height:170px;margin-top:10px}
#avto .av-mb>div{flex:1 1 0;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:11px;color:var(--mut);min-width:0}
#avto .av-mb .c{width:78%;max-width:34px;flex:1 1 auto;display:flex;flex-direction:column;justify-content:flex-end;border-radius:4px 4px 0 0;overflow:hidden}
#avto .av-mb .c i{display:block;width:100%;transition:height .3s}
#avto .av-mb .v{white-space:nowrap;overflow:hidden;max-width:100%;font-size:10px}
#avto .av-leg{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px;color:var(--mut);margin-top:6px}
#avto .av-leg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px}
#avto tr.av-cl{cursor:pointer}#avto tr.av-cl:hover td{background:var(--soft)}
#avto .av-pf{opacity:.75}
#avto .av-trip{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px;align-items:end}
#avto .av-note{font-size:13px;color:var(--mut);margin:0 0 12px}
@media(max-width:520px){#avto .av-mb .v{display:none}#avto .bar{grid-template-columns:96px minmax(0,1fr) auto}}
.av-m .av-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px}
.av-m .av-fl{display:flex;flex-wrap:wrap;gap:4px 12px}
.av-m .av-cols{display:flex;flex-wrap:wrap;gap:6px}
.av-m .av-cols button{width:36px;height:36px;min-height:36px;padding:0;border-radius:50%;border:3px solid var(--card);box-shadow:0 0 0 1px var(--line)}
.av-m .av-cols button.on{box-shadow:0 0 0 2px var(--ink)}
</style>`;

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Avtomobil daftari</h2><p class="sub">Yoqilg‘i sarfi, xizmat eslatmalari, xarajatlar va safar hisobi.</p></div></div>
 <div class="av-cars" id="av-cars" role="group" aria-label="Mashinalar"></div><div id="av-top"></div>
 <div class="seg av-tabs" id="av-tabs" role="tablist"></div><div id="av-body"></div>`;
 el.addEventListener('click',onClick);
 const body=$('av-body');body.addEventListener('input',onInput);body.addEventListener('change',onChange);
 body.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.closest('#av-ff')&&e.target.tagName=='INPUT'&&e.target.type!='checkbox'){e.preventDefault();addFuel()}});
 render()}

function render(){if(!el)return;const u=st.ui,c=car(),odo=curOdo(st,c.id);
 $('av-cars').innerHTML=st.cars.map(x=>`<button type="button" class="chip${x.id==c.id?' on':''}" data-a="csel" data-c="${x.id}" aria-pressed="${x.id==c.id}"><span class="dotc" style="background:${esc(x.col)}"></span>${esc(x.name)}</button>`).join('')+`<button type="button" class="chip" data-a="cnew">+ Mashina</button>`;
 const main=c.fuels[0],cs=consOf(st,c.id,main);const ym=ymOf(new Date());
 const mon=st.fuel.filter(e=>e.car==c.id&&e.d.startsWith(ym)).reduce((a,e)=>a+fuelCost(e),0)+st.exp.filter(e=>e.car==c.id&&e.d.startsWith(ym)).reduce((a,e)=>a+e.a,0);
 const R=st.rem.filter(r=>r.car==c.id).map(r=>({r,s:remInfo(r,odo)}));const over=R.filter(x=>x.s.k=='over'),soon=R.filter(x=>x.s.k=='soon');
 const tot=costTotals(c.id,'all');
 $('av-top').innerHTML=`<div class="av-car" style="--cc:${esc(c.col)}"><div class="row tight"><b>${esc(c.name)}</b>${c.plate?`<span class="av-plate">${esc(c.plate)}</span>`:''}<span class="muted small">${c.fuels.map(fN).join(' + ')}${c.year?' · '+esc(c.year):''}</span></div>
  <div class="row tight"><button type="button" class="ghost sm" data-a="odo" aria-label="Probegni yangilash">Probeg: <b>&nbsp;${kmTxt(odo)}</b></button><button type="button" class="ghost sm" data-a="cedit">Tahrirlash</button></div></div>
 ${over.length||soon.length?`<div class="av-ban${over.length?' bad':''}"><span>${over.length?`<b class="bad">O‘tib ketdi:</b> ${over.map(x=>esc(x.r.name)).join(', ')}. `:''}${soon.length?`<b class="warn">Yaqinlashdi:</b> ${soon.map(x=>esc(x.r.name)).join(', ')}.`:''}</span><button type="button" class="sm" data-a="torem">Ko‘rish</button></div>`:''}
 <div class="av-stats"><div class="stat hi"><small>O‘rtacha sarf · ${fN(main)}</small><b>${cs.avg!=null?num(cs.avg,1):'—'}</b><small>${fU(main)} / 100 km${cs.last!=null?' · oxirgi '+num(cs.last,1):''}</small></div>
  <div class="stat"><small>1 km narxi (yoqilg‘i)</small><b>${cs.perKm!=null?som(cs.perKm):'—'}</b><small>${tot.km?'barcha xarajat bilan: '+som(tot.all/tot.km):''}</small></div>
  <div class="stat"><small>Bu oy xarajat</small><b>${som(mon)}</b></div>
  <div class="stat"><small>Eslatmalar</small><b class="${over.length?'bad':soon.length?'warn':'ok'}">${over.length?over.length+' ta o‘tgan':soon.length?soon.length+' ta yaqin':'Hammasi joyida'}</b><small>${R.length} ta kuzatilmoqda</small></div></div>`;
 $('av-tabs').innerHTML=[['fuel','Yoqilg‘i'],['rem','Eslatmalar'],['exp','Xarajatlar'],['rep','Hisobot'],['trip','Safar']].map(([k,l])=>`<button type="button" role="tab" data-a="tab" data-t="${k}" class="${u.tab==k?'on':''}" aria-selected="${u.tab==k}">${l}</button>`).join('');
 $('av-body').innerHTML=({fuel:vFuel,rem:vRem,exp:vExp,rep:vRep,trip:vTrip}[u.tab]||vFuel)();
 if(u.tab=='fuel')fuelSum();if(u.tab=='trip')rTrip()}

/* ---------- Yoqilg‘i ---------- */
function vFuel(){const c=car(),odo=curOdo(st,c.id);const lf=st.ui.lastFuel[c.id]||c.fuels[0];const last=st.fuel.filter(e=>e.car==c.id&&e.fuel==lf).sort((a,b)=>b.d.localeCompare(a.d)||b.odo-a.odo)[0];
 const L=st.fuel.filter(e=>e.car==c.id).sort((a,b)=>b.d.localeCompare(a.d)||b.odo-a.odo);const segMap={};c.fuels.concat(FK).forEach(f=>{consOf(st,c.id,f).segs.forEach(s=>segMap[s.id]=s)});
 const used=FK.filter(f=>c.fuels.includes(f)||L.some(e=>e.fuel==f));
 return`<div id="av-ff" class="box" role="group" aria-label="Yoqilg‘i quyish"><b>Yoqilg‘i quyish</b><div class="av-form" style="margin-top:8px">
  <label class="f">Sana<input type="date" id="av-fd" value="${today()}"></label><label class="f">Probeg, km<input id="av-fo" inputmode="numeric" placeholder="${esc(num(odo))}"></label>
  <label class="f">Yoqilg‘i<select id="av-ft">${FK.map(f=>`<option value="${f}"${f==lf?' selected':''}>${fN(f)}</option>`).join('')}</select></label>
  <label class="f"><span id="av-fql">Miqdor, ${fU(lf)}</span><input id="av-fq" inputmode="decimal" placeholder="0"></label>
  <label class="f"><span id="av-fpl">Narx, 1 ${fU(lf)}</span><input id="av-fp" inputmode="decimal" value="${last?last.price:''}" placeholder="0"></label>
  <label class="f">Jami summa<input id="av-fs" inputmode="decimal" placeholder="avtomatik"></label>
  <label class="f">Shoxobcha<input id="av-fst" value="${last?esc(last.station||''):''}" placeholder="ixtiyoriy"></label>
  <label class="ck"><input type="checkbox" id="av-ffu" checked> To‘liq bak</label></div>
  <div class="row between"><p class="av-sum" id="av-fsum"></p><button type="button" data-a="fadd">Qo‘shish</button></div></div>
 <p class="av-note" style="margin-top:10px">Sarf “to‘liq bakdan to‘liq bakkacha” usulida hisoblanadi: ikki to‘liq quyish orasidagi barcha quyilgan yoqilg‘i ÷ bosib o‘tilgan masofa × 100. Qisman quyishda “To‘liq bak” belgisini olib tashlang. Ikki xil yoqilg‘ida yuruvchi mashinada har bir tur sarfi umumiy masofaga nisbatan chiqadi.</p>
 <div class="av-fc">${used.map(f=>{const s=consOf(st,c.id,f);const sp=L.filter(e=>e.fuel==f).reduce((a,e)=>a+fuelCost(e),0);return`<div class="card"><div class="row between"><span class="muted small">${fN(f)}</span><span class="tag">${L.filter(e=>e.fuel==f).length} ta quyish</span></div><b>${s.avg!=null?num(s.avg,1):'—'}</b> <span class="muted small">${fU(f)}/100 km</span>
  <div class="muted tiny">${s.segs.length?`eng kam ${num(s.min,1)} · eng ko‘p ${num(s.max,1)} · ${kmTxt(s.dist)} · 1 km ${som(s.perKm)}`:'Hisoblash uchun kamida ikkita to‘liq quyish kerak'}</div><div class="muted tiny">Jami sarflangan: ${som(sp)}</div></div>`}).join('')}</div>
 ${L.length?`<div class="scroll"><table><thead><tr><th>Sana</th><th class="n">Probeg</th><th>Turi</th><th class="n">Miqdor</th><th class="n">Narx</th><th class="n">Summa</th><th class="n">Sarf /100</th><th></th></tr></thead><tbody>
 ${L.map(e=>{const sg=segMap[e.id];return`<tr class="av-cl${e.full?'':' av-pf'}" data-fid="${e.id}" tabindex="0"><td>${fshort(pd(e.d))}</td><td class="n">${num(e.odo)}</td><td>${fN(e.fuel)}${e.full?'':' <span class="muted tiny">qisman</span>'}</td><td class="n">${num(e.q)} ${fU(e.fuel)}</td><td class="n">${num(e.price)}</td><td class="n">${num(Math.round(fuelCost(e)))}</td><td class="n">${sg?`<b>${num(sg.c,1)}</b>`:'<span class="muted">—</span>'}</td><td><button type="button" class="x" data-a="fdel" data-id="${e.id}" aria-label="O‘chirish">×</button></td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">Hali yoqilg‘i yozuvi yo‘q.</div>'}`}
function fuelSum(){const box=$('av-fsum');if(!box)return;const q=P($('av-fq').value),p=P($('av-fp').value),o=P($('av-fo').value),c=car(),f=$('av-ft').value;
 const prev=st.fuel.filter(e=>e.car==c.id&&e.odo<o).sort((a,b)=>b.odo-a.odo)[0];
 box.innerHTML=(q&&p?`Jami: <b>${som(q*p)}</b>`:'')+(o&&prev?` · oxirgi quyishdan beri ${kmTxt(o-prev.odo)}`:'')+(o&&o<curOdo(st,c.id)-50000?' · <span class="warn">probeg juda kichik emasmi?</span>':'')}
function addFuel(){const c=car(),g=id=>$(id);const e={id:uid(),car:c.id,d:g('av-fd').value||today(),odo:Math.round(P(g('av-fo').value)),fuel:g('av-ft').value,q:r2(P(g('av-fq').value)),price:P(g('av-fp').value),full:g('av-ffu').checked,station:g('av-fst').value.trim(),note:''};
 const sum=P(g('av-fs').value);if(!e.q&&sum&&e.price)e.q=r2(sum/e.price);if(!e.price&&sum&&e.q)e.price=r2(sum/e.q);
 if(!(e.odo>0)){toast('Probegni kiriting');g('av-fo').focus();return}if(!(e.q>0)){toast('Miqdorni kiriting');g('av-fq').focus();return}
 if(st.fuel.some(x=>x.car==c.id&&x.odo==e.odo&&x.fuel==e.fuel)){toast('Shu probegda bu turdagi quyish allaqachon bor');return}
 const sn=snap();st.fuel.push(e);st.ui.lastFuel[c.id]=e.fuel;save();render();const s=consOf(st,c.id,e.fuel).segs.find(x=>x.id==e.id);
 toast(s?`Qo‘shildi · sarf ${num(s.c,1)} ${fU(e.fuel)}/100 km`:'Qo‘shildi',{undo:()=>restore(sn)})}

/* ---------- Eslatmalar ---------- */
function vRem(){const c=car(),odo=curOdo(st,c.id);const ord={over:0,soon:1,ok:2,none:3};
 const L=st.rem.filter(r=>r.car==c.id).map(r=>({r,s:remInfo(r,odo)})).sort((a,b)=>ord[a.s.k]-ord[b.s.k]||(a.s.daysLeft==null?1e9:a.s.daysLeft)-(b.s.daysLeft==null?1e9:b.s.daysLeft));
 return`<div class="row between" style="margin-bottom:10px"><span class="muted small">Joriy probeg: <b>${kmTxt(odo)}</b>. Ogohlantirish: ${kmTxt(st.set.wk)} yoki ${st.set.wd} kun qolganda.</span><div class="row tight"><select id="av-rp" aria-label="Eslatma turi" style="width:auto;flex:0 1 210px">${Object.entries(RT).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</select><button type="button" class="sm" data-a="radd">+ Eslatma</button></div></div>
 ${L.map(({r,s})=>{const tg=stTag[s.k];return`<div class="av-rem ${s.k}"><div class="grow"><b>${esc(r.name)}</b> <span class="av-st ${tg[0]}">${tg[1]}</span><br><span class="small">${esc(s.txt)}</span>
  <br><span class="muted tiny">${[+r.km?'har '+kmTxt(r.km):'',+r.mon?'har '+r.mon+' oyda':'',r.due?'muddati '+fdate(pd(r.due)):'',r.lastD?'oxirgisi '+fdate(pd(r.lastD)):'',r.lastKm!==''&&r.lastKm!=null?kmTxt(r.lastKm)+' da':'',r.note?esc(r.note):''].filter(Boolean).join(' · ')}</span></div>
  <div class="row tight"><button type="button" class="sm${s.k=='over'||s.k=='soon'?'':' ghost'}" data-a="rdone" data-id="${r.id}">Bajarildi</button><button type="button" class="ghost sm" data-a="redit" data-id="${r.id}">Tahrirlash</button><button type="button" class="x" data-a="rdel" data-id="${r.id}" aria-label="O‘chirish">×</button></div></div>`}).join('')||'<div class="empty">Eslatma yo‘q. Moy almashtirish, OSAGO, texnik ko‘rik kabilarni qo‘shing.</div>'}
 <details><summary>Ogohlantirish sozlamalari</summary><div class="av-form" style="padding-bottom:10px"><label class="f">Necha km qolganda<input id="av-swk" inputmode="numeric" value="${st.set.wk}"></label><label class="f">Necha kun qolganda<input id="av-swd" inputmode="numeric" value="${st.set.wd}"></label></div></details>`}

/* ---------- Xarajatlar ---------- */
function costTotals(cid,per){const F=st.fuel.filter(e=>e.car==cid&&inPer(e.d,per)),X=st.exp.filter(e=>e.car==cid&&inPer(e.d,per));const by={fuel:F.reduce((a,e)=>a+fuelCost(e),0)};X.forEach(e=>by[e.cat]=(by[e.cat]||0)+e.a);
 const all=Object.values(by).reduce((a,b)=>a+b,0);const odos=F.map(e=>e.odo).concat(X.map(e=>+e.odo).filter(Boolean));const km=odos.length>1?Math.max(...odos)-Math.min(...odos):0;return{by,all,km,F,X}}
function vExp(){const c=car(),u=st.ui,T=costTotals(c.id,u.per);const L=T.X.slice().sort((a,b)=>b.d.localeCompare(a.d));const mx=Math.max(1,...Object.values(T.by));
 return`<div class="box" role="group" aria-label="Xarajat qo‘shish"><b>Xarajat qo‘shish</b><div class="av-form" style="margin-top:8px"><label class="f">Sana<input type="date" id="av-ed" value="${today()}"></label>
  <label class="f">Turi<select id="av-ec">${Object.entries(ECAT).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</select></label><label class="f">Summa, so‘m<input id="av-ea" inputmode="decimal" placeholder="0"></label>
  <label class="f">Probeg (ixtiyoriy)<input id="av-eo" inputmode="numeric"></label><label class="f">Izoh<input id="av-en" placeholder="masalan: moy va filtr"></label><button type="button" data-a="eadd">Qo‘shish</button></div></div>
 <div class="row between" style="margin:14px 0 8px">${perSeg()}<span class="muted small">Jami: <b>${som(T.all)}</b></span></div>
 <div class="box"><div class="bars">${Object.entries(T.by).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="bar"><span>${k=='fuel'?'Yoqilg‘i':ECAT[k][0]}</span><div><i style="width:${v/mx*100}%;background:${k=='fuel'?FCOL:ECAT[k][1]}"></i></div><span class="small">${num(Math.round(v))} · ${T.all?Math.round(v/T.all*100):0}%</span></div>`).join('')||'<span class="muted small">Bu davrda xarajat yo‘q</span>'}</div></div>
 <h3>Boshqa xarajatlar · ${PER[u.per].toLowerCase()}</h3>${L.length?`<ul class="list">${L.map(e=>`<li style="justify-content:space-between;flex-wrap:wrap"><span><span class="dotc" style="background:${ECAT[e.cat][1]}"></span> <b>${ECAT[e.cat][0]}</b> <span class="muted small">${fdate(pd(e.d))}${e.odo?' · '+kmTxt(e.odo):''}${e.note?' · '+esc(e.note):''}</span></span><span class="row tight"><b>${som(e.a)}</b><button type="button" class="x" data-a="edel" data-id="${e.id}" aria-label="O‘chirish">×</button></span></li>`).join('')}</ul>`:'<div class="empty">Bu davrda yozuv yo‘q.</div>'}`}
const perSeg=()=>`<div class="seg" role="group" aria-label="Davr">${Object.entries(PER).map(([k,t])=>`<button type="button" data-a="per" data-p="${k}" class="${st.ui.per==k?'on':''}" aria-pressed="${st.ui.per==k}">${t}</button>`).join('')}</div>`;

/* ---------- Hisobot ---------- */
function vRep(){const c=car(),u=st.ui,T=costTotals(c.id,u.per),cur=ymOf(new Date());const ks=[];for(let i=11;i>=0;i--)ks.push(ymAdd(cur,-i));
 const M=ks.map(k=>{const f=st.fuel.filter(e=>e.car==c.id&&e.d.startsWith(k));const x=st.exp.filter(e=>e.car==c.id&&e.d.startsWith(k));return{k,f:f.reduce((a,e)=>a+fuelCost(e),0),o:x.reduce((a,e)=>a+e.a,0),q:f.reduce((a,e)=>a+e.q,0)}});
 const mx=Math.max(1,...M.map(m=>m.f+m.o));const main=c.fuels[0];const cs=consOf(st,c.id,main);const fuelM=M.filter(m=>m.f>0);
 return`<div class="row between" style="margin-bottom:10px">${perSeg()}</div>
 <div class="av-stats"><div class="stat hi"><small>Jami xarajat</small><b>${som(T.all)}</b></div><div class="stat"><small>Yoqilg‘i</small><b>${som(T.by.fuel)}</b><small>${T.all?Math.round(T.by.fuel/T.all*100):0} %</small></div><div class="stat"><small>Boshqa</small><b>${som(T.all-T.by.fuel)}</b></div>
  <div class="stat"><small>Bosib o‘tildi</small><b>${T.km?kmTxt(T.km):'—'}</b><small>${T.km?'1 km: '+som(T.all/T.km):''}</small></div></div>
 <div class="box"><b>Oylik xarajat (12 oy)</b><div class="av-mb" role="img" aria-label="Oylik xarajat diagrammasi">${M.map(m=>`<div title="${cap(OYLAR[+m.k.slice(5)-1])}: yoqilg‘i ${som(m.f)}, boshqa ${som(m.o)}"><span class="v">${m.f+m.o?num(Math.round((m.f+m.o)/1e4)/100)+'m':''}</span><span class="c"><i style="height:${m.o/mx*100}%;background:var(--info)"></i><i style="height:${m.f/mx*100}%;background:${FCOL}"></i></span><span>${MSH[+m.k.slice(5)-1]}</span></div>`).join('')}</div>
  <div class="av-leg"><span><i style="background:${FCOL}"></i>Yoqilg‘i</span><span><i style="background:var(--info)"></i>Boshqa xarajatlar</span><span>m — million so‘m</span></div>
  <p class="muted small" style="margin:8px 0 0">O‘rtacha oylik yoqilg‘i: ${som(fuelM.length?fuelM.reduce((a,m)=>a+m.f,0)/fuelM.length:0)} · ${fN(main)} o‘rtacha sarfi: ${cs.avg!=null?num(cs.avg,1)+' '+fU(main)+'/100 km':'—'}</p></div>
 ${cs.segs.length>1?`<div class="box" style="margin-top:12px"><b>Sarf dinamikasi · ${fN(main)}</b>${spark(cs.segs.slice(-20))}</div>`:''}
 <h3>Oylar jadvali</h3><div class="scroll"><table><thead><tr><th>Oy</th><th class="n">Yoqilg‘i</th><th class="n">Miqdor</th><th class="n">Boshqa</th><th class="n">Jami</th></tr></thead><tbody>${M.slice().reverse().map(m=>`<tr><td>${cap(OYLAR[+m.k.slice(5)-1])} ${m.k.slice(0,4)}</td><td class="n">${num(Math.round(m.f))}</td><td class="n">${num(m.q)}</td><td class="n">${num(m.o)}</td><td class="n"><b>${num(Math.round(m.f+m.o))}</b></td></tr>`).join('')}</tbody></table></div>
 <div class="row tight" style="margin-top:12px"><button type="button" class="ghost sm" data-a="rcopy">Hisobotni nusxalash</button></div>`}
function spark(segs){const vs=segs.map(s=>s.c),mn=Math.min(...vs)*.95,mx=Math.max(...vs)*1.05,W=segs.length-1||1;const pts=segs.map((s,i)=>`${(i/W*100).toFixed(1)},${(95-(s.c-mn)/(mx-mn||1)*90).toFixed(1)}`).join(' ');
 return`<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="display:block;width:100%;height:110px;margin-top:8px" role="img" aria-label="Har bir to‘liq bak oralig‘idagi sarf"><polyline points="${pts}" fill="none" stroke="var(--acc)" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg><div class="row between tiny muted"><span>${fshort(pd(segs[0].d))} · ${num(segs[0].c,1)}</span><span>min ${num(Math.min(...vs),1)} · max ${num(Math.max(...vs),1)}</span><span>${fshort(pd(segs[segs.length-1].d))} · ${num(vs[vs.length-1],1)}</span></div>`}

/* ---------- Safar ---------- */
function vTrip(){const c=car(),T=st.trip,main=c.fuels[0],cs=consOf(st,c.id,main);const lp=st.fuel.filter(e=>e.car==c.id&&e.fuel==main).sort((a,b)=>b.d.localeCompare(a.d))[0];
 return`<p class="av-note">Masofa × sarf × narx. Sarf va narx bo‘sh qolsa — ${esc(c.name)} ning o‘rtacha sarfi (${cs.avg!=null?num(cs.avg,1):'—'}) va oxirgi narxi (${lp?num(lp.price):'—'}) olinadi.</p>
 <div class="av-trip"><label class="f">Masofa, km<input data-t="dist" inputmode="decimal" value="${T.dist||''}"></label><label class="ck"><input type="checkbox" data-t="round" ${T.round?'checked':''}> Borib-kelish (×2)</label>
  <label class="f">Sarf, ${fU(main)}/100 km<input data-t="cons" inputmode="decimal" value="${T.cons||''}" placeholder="${cs.avg!=null?esc(num(cs.avg,1)):'8'}"></label><label class="f">Narx, so‘m / ${fU(main)}<input data-t="price" inputmode="decimal" value="${T.price||''}" placeholder="${lp?esc(num(lp.price)):'0'}"></label>
  <label class="f">Yo‘lovchilar (siz bilan)<input data-t="pax" inputmode="numeric" value="${T.pax||1}"></label><label class="f">Qo‘shimcha (yo‘l haqi, parkovka)<input data-t="extra" inputmode="decimal" value="${T.extra||''}" placeholder="0"></label></div>
 <div id="av-tr" aria-live="polite"></div>`}
function tripIn(){const c=car(),main=c.fuels[0],cs=consOf(st,c.id,main);const lp=st.fuel.filter(e=>e.car==c.id&&e.fuel==main).sort((a,b)=>b.d.localeCompare(a.d))[0];const T=st.trip;
 return Object.assign({},T,{cons:+T.cons||(cs.avg!=null?cs.avg:8),price:+T.price||(lp?lp.price:0)})}
function rTrip(){const box=$('av-tr');if(!box)return;const c=car(),main=c.fuels[0],I=tripIn(),r=trip(I);
 box.innerHTML=`<div class="av-stats" style="margin-top:14px"><div class="stat"><small>Masofa</small><b>${kmTxt(r.dist)}</b></div><div class="stat"><small>Yoqilg‘i kerak</small><b>${num(r.q,1)} ${fU(main)}</b></div><div class="stat"><small>Jami narx</small><b>${som(r.total)}</b>${+I.extra?`<small>yoqilg‘i ${som(r.fuel)}</small>`:''}</div><div class="stat hi"><small>Har kishiga (${r.pax})</small><b>${som(r.per)}</b></div></div>
 <button type="button" class="ghost sm" data-a="tcopy">Natijani nusxalash</button>`}

/* ---------- hodisalar ---------- */
function onClick(e){const b=e.target.closest('[data-a]');
 if(!b){const tr=e.target.closest('[data-fid]');if(tr&&el.contains(tr))editFuel(st.fuel.find(x=>x.id==tr.dataset.fid));return}
 if(!el.contains(b))return;const a=b.dataset.a,c=car(),u=st.ui;
 if(a=='tab'){u.tab=b.dataset.t;save();render()}
 else if(a=='csel'){u.car=b.dataset.c;save();render()}
 else if(a=='cnew')editCar(null);
 else if(a=='cedit')editCar(c);
 else if(a=='odo')setOdo(c);
 else if(a=='torem'){u.tab='rem';save();render()}
 else if(a=='fadd')addFuel();
 else if(a=='fdel'){e.stopPropagation();const x=st.fuel.find(y=>y.id==b.dataset.id);if(!x)return;const sn=snap();st.fuel=st.fuel.filter(y=>y.id!=x.id);save();render();toast('Yozuv o‘chirildi',{undo:()=>restore(sn)})}
 else if(a=='radd')editRem(null,$('av-rp').value);
 else if(a=='redit')editRem(st.rem.find(r=>r.id==b.dataset.id));
 else if(a=='rdone')doneRem(st.rem.find(r=>r.id==b.dataset.id));
 else if(a=='rdel'){const r=st.rem.find(x=>x.id==b.dataset.id);if(!r)return;const sn=snap();st.rem=st.rem.filter(x=>x.id!=r.id);save();render();toast(r.name+' o‘chirildi',{undo:()=>restore(sn)})}
 else if(a=='per'){u.per=b.dataset.p;save();render()}
 else if(a=='eadd'){const x={id:uid(),car:c.id,d:$('av-ed').value||today(),cat:$('av-ec').value,a:Math.round(P($('av-ea').value)),odo:Math.round(P($('av-eo').value))||'',note:$('av-en').value.trim()};
  if(!(x.a>0)){toast('Summani kiriting');$('av-ea').focus();return}const sn=snap();st.exp.push(x);save();render();toast(ECAT[x.cat][0]+': '+som(x.a)+' qo‘shildi',{undo:()=>restore(sn)})}
 else if(a=='edel'){const x=st.exp.find(y=>y.id==b.dataset.id);if(!x)return;const sn=snap();st.exp=st.exp.filter(y=>y.id!=x.id);save();render();toast('Xarajat o‘chirildi',{undo:()=>restore(sn)})}
 else if(a=='tcopy'){const I=tripIn(),r=trip(I),f=c.fuels[0];copy([`Safar hisobi — ${c.name}`,`Masofa: ${kmTxt(r.dist)}${I.round?' (borib-kelish)':''}`,`Sarf: ${num(I.cons,1)} ${fU(f)}/100 km, narx ${som(I.price)}`,`Yoqilg‘i: ${num(r.q,1)} ${fU(f)} = ${som(r.fuel)}`,+I.extra?`Qo‘shimcha: ${som(I.extra)}`:'',`Jami: ${som(r.total)}`,r.pax>1?`Har kishiga (${r.pax}): ${som(r.per)}`:''].filter(Boolean).join('\n'),b)}
 else if(a=='rcopy'){const T=costTotals(c.id,u.per),cs=consOf(st,c.id,c.fuels[0]);copy([`${c.name}${c.plate?' ('+c.plate+')':''} — ${PER[u.per].toLowerCase()}`,`Jami xarajat: ${som(T.all)}`,...Object.entries(T.by).filter(x=>x[1]>0).map(([k,v])=>`  ${k=='fuel'?'Yoqilg‘i':ECAT[k][0]}: ${som(v)}`),T.km?`Bosib o‘tildi: ${kmTxt(T.km)}, 1 km: ${som(T.all/T.km)}`:'',cs.avg!=null?`O‘rtacha sarf: ${num(cs.avg,1)} ${fU(c.fuels[0])}/100 km`:''].filter(Boolean).join('\n'),b)}}
function onInput(e){const T=e.target;
 if(['av-fq','av-fp','av-fo'].includes(T.id)){if(T.id!='av-fo'){const q=P($('av-fq').value),p=P($('av-fp').value);if(q&&p)$('av-fs').placeholder=num(Math.round(q*p))}fuelSum()}
 else if(T.id=='av-fs'){const s=P(T.value),p=P($('av-fp').value);if(s&&p&&!$('av-fq').value)$('av-fq').placeholder=num(r2(s/p))}
 else if(T.dataset.t&&T.type!='checkbox'){st.trip[T.dataset.t]=P(T.value);save();rTrip()}}
function onChange(e){const T=e.target;
 if(T.id=='av-ft'){const f=T.value;$('av-fql').textContent='Miqdor, '+fU(f);$('av-fpl').textContent='Narx, 1 '+fU(f);const last=st.fuel.filter(x=>x.car==car().id&&x.fuel==f).sort((a,b)=>b.d.localeCompare(a.d))[0];$('av-fp').value=last?last.price:'';fuelSum()}
 else if(T.dataset.t=='round'){st.trip.round=T.checked;save();rTrip()}
 else if(T.id=='av-swk'||T.id=='av-swd'){const v=Math.round(P(T.value));if(!(v>=0)){toast('Son kiriting');return}st.set[T.id=='av-swk'?'wk':'wd']=v;save();render()}}
document.addEventListener('keydown',e=>{if(!el||el.hidden)return;const t=e.target;if(e.key=='Enter'&&t.matches&&t.matches('#avto tr[data-fid]')){e.preventDefault();t.click()}});

/* ---------- dialoglar ---------- */
async function editCar(c){const isNew=!c;const v=c||{name:'',plate:'',fuels:['ai92'],odo:'',year:'',col:PAL[st.cars.length%PAL.length],note:''};let col=v.col;
 const r=await modal(isNew?'Yangi mashina':'Mashinani tahrirlash',`<div class="av-m stack"><div class="av-g"><label class="f">Nomi / modeli<input id="av-cn" value="${esc(v.name)}" placeholder="masalan: Cobalt"></label><label class="f">Davlat raqami<input id="av-cp" value="${esc(v.plate)}" placeholder="01 A 123 BC" autocomplete="off"></label></div>
  <div class="av-g"><label class="f">Asosiy yoqilg‘i<select id="av-cf1">${FK.map(f=>`<option value="${f}"${v.fuels[0]==f?' selected':''}>${fN(f)}</option>`).join('')}</select></label><label class="f">Ikkinchi yoqilg‘i<select id="av-cf2"><option value="">— yo‘q —</option>${FK.map(f=>`<option value="${f}"${v.fuels[1]==f?' selected':''}>${fN(f)}</option>`).join('')}</select></label></div>
  <div class="av-g"><label class="f">Joriy probeg, km<input id="av-co" inputmode="numeric" value="${v.odo||''}"></label><label class="f">Ishlab chiqarilgan yili<input id="av-cy" inputmode="numeric" value="${esc(v.year||'')}"></label></div>
  <div><span class="muted small">Rang</span><div class="av-cols" id="av-ccol" style="margin-top:4px">${PAL.map(x=>`<button type="button" data-c="${x}" style="background:${x}" class="${x==col?'on':''}" aria-label="Rang ${x}"></button>`).join('')}</div></div>
  <label class="f">Izoh<input id="av-cno" value="${esc(v.note||'')}"></label></div>`,
  [...(isNew||st.cars.length<2?[]:[{label:'O‘chirish',value:'del',cls:'danger'}]),{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>{const g=s=>m.querySelector(s);return{n:g('#av-cn').value.trim(),p:g('#av-cp').value.trim(),f1:g('#av-cf1').value,f2:g('#av-cf2').value,o:Math.round(P(g('#av-co').value)),y:g('#av-cy').value.trim(),no:g('#av-cno').value.trim()}}}],
  {enter:true,onOpen(m){m.querySelector('#av-ccol').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;col=b.dataset.c;m.querySelectorAll('#av-ccol button').forEach(x=>x.classList.toggle('on',x==b))}}});
 if(!r)return;const sn=snap();
 if(r=='del'){if(!await confirmBox(`“${c.name}” va uning barcha yozuvlari o‘chirilsinmi?`,'O‘chirish',true))return;['fuel','rem','exp'].forEach(k=>st[k]=st[k].filter(x=>x.car!=c.id));st.cars=st.cars.filter(x=>x.id!=c.id);st.ui.car=st.cars[0].id;save();render();toast(c.name+' o‘chirildi',{undo:()=>restore(sn)});return}
 if(!r.n){toast('Nomini kiriting');return}const fuels=[r.f1].concat(r.f2&&r.f2!=r.f1?[r.f2]:[]);
 if(isNew){const x={id:uid(),name:r.n,plate:r.p,fuels,odo:r.o||0,year:r.y,col,note:r.no};st.cars.push(x);st.ui.car=x.id;['moy','tex','osago'].forEach(k=>st.rem.push({id:uid(),car:x.id,type:k,name:RT[k][0],km:RT[k][1],mon:RT[k][2],lastKm:k=='moy'&&r.o?r.o:'',lastD:'',due:'',note:''}))}
 else Object.assign(c,{name:r.n,plate:r.p,fuels,odo:r.o||c.odo,year:r.y,col,note:r.no});
 save();render();toast(isNew?'Mashina qo‘shildi (asosiy eslatmalar bilan)':'Saqlandi',{undo:()=>restore(sn)})}
async function setOdo(c){const cur=curOdo(st,c.id);const r=await modal('Joriy probeg',`<div class="av-m"><label class="f">Spidometr ko‘rsatkichi, km<input id="av-oo" inputmode="numeric" value="${cur}"></label><p class="muted tiny">Eslatmalar shu probeg bo‘yicha hisoblanadi.</p></div>`,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>P(m.querySelector('#av-oo').value)}],{enter:true});
 if(r==null)return;if(!(r>0)){toast('Probegni kiriting');return}if(r<cur&&!await confirmBox(`Yangi probeg (${kmTxt(r)}) yozuvlardagidan (${kmTxt(cur)}) kichik. Baribir saqlansinmi?`,'Saqlash'))return;
 const sn=snap();c.odo=Math.round(r);save();render();toast('Probeg: '+kmTxt(r),{undo:()=>restore(sn)})}
async function editFuel(e){if(!e)return;const r=await modal('Quyishni tahrirlash',`<div class="av-m stack"><div class="av-g"><label class="f">Sana<input type="date" id="av-xd" value="${e.d}"></label><label class="f">Probeg<input id="av-xo" inputmode="numeric" value="${e.odo}"></label>
  <label class="f">Yoqilg‘i<select id="av-xt">${FK.map(f=>`<option value="${f}"${f==e.fuel?' selected':''}>${fN(f)}</option>`).join('')}</select></label><label class="f">Miqdor<input id="av-xq" inputmode="decimal" value="${e.q}"></label><label class="f">Narx<input id="av-xp" inputmode="decimal" value="${e.price}"></label><label class="f">Shoxobcha<input id="av-xs" value="${esc(e.station||'')}"></label></div>
  <label class="ck"><input type="checkbox" id="av-xf" ${e.full?'checked':''}> To‘liq bak</label><label class="f">Izoh<input id="av-xn" value="${esc(e.note||'')}"></label></div>`,
  [{label:'O‘chirish',value:'del',cls:'danger'},{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>{const g=s=>m.querySelector(s);return{d:g('#av-xd').value||e.d,o:Math.round(P(g('#av-xo').value)),t:g('#av-xt').value,q:r2(P(g('#av-xq').value)),p:P(g('#av-xp').value),s:g('#av-xs').value.trim(),f:g('#av-xf').checked,n:g('#av-xn').value.trim()}}}],{enter:true});
 if(!r)return;const sn=snap();if(r=='del'){st.fuel=st.fuel.filter(x=>x.id!=e.id);save();render();toast('O‘chirildi',{undo:()=>restore(sn)});return}
 if(!(r.o>0)||!(r.q>0)){toast('Probeg va miqdorni kiriting');return}Object.assign(e,{d:r.d,odo:r.o,fuel:r.t,q:r.q,price:r.p,station:r.s,full:r.f,note:r.n});save();render();toast('Saqlandi',{undo:()=>restore(sn)})}
async function editRem(rm,type){const isNew=!rm;const c=car();const v=rm||{type,name:RT[type][0],km:RT[type][1],mon:RT[type][2],lastKm:type=='moy'||RT[type][1]?curOdo(st,c.id):'',lastD:today(),due:'',note:''};
 const r=await modal(isNew?'Yangi eslatma':'Eslatmani tahrirlash',`<div class="av-m stack"><label class="f">Nomi<input id="av-rn" value="${esc(v.name)}"></label>
  <div class="av-g"><label class="f">Har necha km da<input id="av-rk" inputmode="numeric" value="${+v.km||''}" placeholder="0 — km bo‘yicha emas"></label><label class="f">Har necha oyda<input id="av-rm" inputmode="numeric" value="${+v.mon||''}" placeholder="0 — sana bo‘yicha emas"></label></div>
  <div class="av-g"><label class="f">Oxirgi marta, km<input id="av-rlk" inputmode="numeric" value="${v.lastKm!=null?v.lastKm:''}"></label><label class="f">Oxirgi marta, sana<input type="date" id="av-rld" value="${v.lastD||''}"></label></div>
  <label class="f">Aniq tugash sanasi (OSAGO, ruxsatnoma)<input type="date" id="av-rdu" value="${v.due||''}"></label><p class="muted tiny" style="margin:0">Aniq sana kiritilsa, “har necha oyda” o‘rniga shu sana ishlatiladi.</p>
  <label class="f">Izoh<input id="av-rno" value="${esc(v.note||'')}"></label></div>`,
  [{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>{const g=s=>m.querySelector(s);const lk=g('#av-rlk').value.trim();return{n:g('#av-rn').value.trim(),k:Math.round(P(g('#av-rk').value)),m:Math.round(P(g('#av-rm').value)),lk:lk===''?'':Math.round(P(lk)),ld:g('#av-rld').value,du:g('#av-rdu').value,no:g('#av-rno').value.trim()}}}],{enter:true});
 if(!r)return;if(!r.n){toast('Nomini kiriting');return}if(!r.k&&!r.m&&!r.du){toast('Km oralig‘i, oy oralig‘i yoki aniq sanani kiriting');return}
 const sn=snap();const o={name:r.n,km:r.k,mon:r.m,lastKm:r.lk,lastD:r.ld,due:r.du,note:r.no};
 if(isNew)st.rem.push(Object.assign({id:uid(),car:c.id,type},o));else Object.assign(rm,o);save();render();toast('Saqlandi',{undo:()=>restore(sn)})}
async function doneRem(rm){if(!rm)return;const c=car(),odo=curOdo(st,c.id);
 const cat=rm.type=='osago'?'sugurta':rm.type=='tex'||rm.type=='moy'||rm.type=='filtr'||rm.type=='antifriz'?'servis':rm.type=='shina'||rm.type=='tormoz'?'qism':'boshqa';
 const r=await modal(rm.name+': bajarildi',`<div class="av-m stack"><div class="av-g"><label class="f">Sana<input type="date" id="av-dd" value="${today()}"></label><label class="f">Probeg, km<input id="av-do" inputmode="numeric" value="${odo}"></label></div>
  ${rm.due?`<label class="f">Yangi tugash sanasi<input type="date" id="av-ddu" value="${ds(addM(pd(rm.due),+rm.mon||12))}"></label>`:''}
  <div class="av-g"><label class="f">Narxi, so‘m (xarajatga yoziladi)<input id="av-da" inputmode="decimal" placeholder="0 — yozilmaydi"></label><label class="f">Xarajat turi<select id="av-dc">${Object.entries(ECAT).map(([k,v])=>`<option value="${k}"${k==cat?' selected':''}>${v[0]}</option>`).join('')}</select></label></div></div>`,
  [{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>({d:m.querySelector('#av-dd').value||today(),o:Math.round(P(m.querySelector('#av-do').value)),du:m.querySelector('#av-ddu')?m.querySelector('#av-ddu').value:'',a:Math.round(P(m.querySelector('#av-da').value)),c:m.querySelector('#av-dc').value})}],{enter:true});
 if(!r)return;const sn=snap();rm.lastD=r.d;if(r.o>0){rm.lastKm=r.o;if(r.o>odo)c.odo=r.o}if(rm.due)rm.due=r.du||'';
 if(r.a>0)st.exp.push({id:uid(),car:c.id,d:r.d,cat:r.c,a:r.a,odo:r.o||'',note:rm.name});
 save();render();toast(rm.name+': yangilandi'+(r.a>0?' · '+som(r.a)+' xarajatga yozildi':''),{undo:()=>restore(sn)})}

FI.app('avto',{
 init,
 onShow(){if(!el)return;st=load();render()},
 summary(){const s=load(),c=s.cars.find(x=>x.id==s.ui.car)||s.cars[0];if(!c)return{value:'—',label:'mashina qo‘shing'};const f=c.fuels[0],cs=consumption(s.fuel.filter(e=>e.car==c.id&&e.fuel==f));
  const odo=curOdo(s,c.id),n=s.rem.filter(r=>r.car==c.id).map(r=>remStatus(r,odo,t0(),s.set.wk,s.set.wd).k).filter(k=>k=='over'||k=='soon').length;
  const ym=ymOf(new Date());const mon=s.fuel.filter(e=>e.car==c.id&&e.d.startsWith(ym)).reduce((a,e)=>a+fuelCost(e),0)+s.exp.filter(e=>e.car==c.id&&e.d.startsWith(ym)).reduce((a,e)=>a+(+e.a||0),0);
  return{value:cs.avg!=null?num(cs.avg,1)+' '+fU(f)+'/100':kmTxt(odo),label:`${c.name} · bu oy ${som(mon)}`+(n?` · ${n} ta eslatma`:'')}},
 _t:{consumption,remStatus,trip,inPer,fuelCost,seed,fix,FUEL}
});
})();
