/* ====== Ish haqi kalkulyatori ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,num,som,pnum,uid,OYLAR,cap,toast,modal,confirmBox,copy}=FI;
const K='maosh';
const MSH=['yan','fev','mar','apr','may','iyn','iyl','avg','sen','okt','noy','dek'];
const ymOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1);
const ymAdd=(k,n)=>{let[y,m]=k.split('-').map(Number);m=m-1+n;y+=Math.floor(m/12);m=((m%12)+12)%12;return y+'-'+pad(m+1)};
const ymT=k=>{const[y,m]=k.split('-').map(Number);return cap(OYLAR[m-1])+' '+y};
const isYm=k=>/^\d{4}-(0[1-9]|1[0-2])$/.test(String(k||''));
const curYm=()=>ymOf(new Date());
const P=v=>{const x=pnum(v);return isNaN(x)?0:x};
const pct=x=>num(x)+' %';
/* Standart stavkalar (O‘zbekiston) — sozlamalarda o‘zgartiriladi */
const DEFSET={jsh:12,inps:.1,ijt:12,ot1:1.5,ot2:2,night:50,vacK:29.6,sp:[60,80,100],sy:[5,8]};
const DEFC={mode:'g2n',rt:'oy',amt:5000000,want:4400000,norm:22,wd:22,hpd:8,bonus:0,bt:'sum',ot1h:0,ot2h:0,nh:0,vd:0,v12:0,sd:0,stz:6};
const RT={oy:['Oylik maosh','oyiga'],kun:['Kunlik stavka','kuniga'],soat:['Soatlik stavka','soatiga']};

/* ---------- hisob-kitob (sof funksiyalar) ---------- */
function rates(c){const hpd=+c.hpd>0?+c.hpd:8,norm=+c.norm>0?+c.norm:22,a=+c.amt||0;
 return c.rt=='soat'?{h:a,d:a*hpd,m:a*hpd*norm}:c.rt=='kun'?{h:a/hpd,d:a,m:a*norm}:{h:a/(norm*hpd),d:a/norm,m:a}}
const sickPct=(s,y)=>y<s.sy[0]?s.sp[0]:y<s.sy[1]?s.sp[1]:s.sp[2];
/* avgM — o‘rtacha oylik (ta’til va kasallik uchun); 0 bo‘lsa — joriy oylik stavka */
function compute(c,s,avgM){const R=rates(c),wd=Math.max(0,+c.wd||0);
 const base=R.d*wd;
 const ot=R.h*((+c.ot1h||0)*s.ot1+(+c.ot2h||0)*s.ot2);
 const night=R.h*(+c.nh||0)*s.night/100;
 const bonus=c.bt=='pct'?base*(+c.bonus||0)/100:(+c.bonus||0);
 const avg=avgM>0?avgM:R.m,dAvg=avg/(+s.vacK||29.6);
 const vac=dAvg*(+c.vd||0);
 const sp=sickPct(s,+c.stz||0),sick=dAvg*(+c.sd||0)*sp/100;
 const gross=Math.round(base+ot+night+bonus+vac+sick);
 const jsh=Math.round(gross*s.jsh/100),inps=Math.min(jsh,Math.round(gross*s.inps/100));
 const net=gross-jsh,ijt=Math.round(gross*s.ijt/100);
 return{R,base,ot,night,bonus,vac,sick,sp,dAvg,avg,gross,jsh,inps,bud:jsh-inps,net,ijt,cost:gross+ijt}}
/* teskari hisob: qo‘lga "want" tegishi uchun kerakli stavka (bo‘lib-bo‘lib izlash) */
function solve(c,s,avgM,want){want=+want||0;const f=a=>compute(Object.assign({},c,{amt:a}),s,avgM).net;
 if(f(0)>=want)return{amt:0,over:f(0)>want};
 let lo=0,hi=Math.max(1,want);let g=0;while(f(hi)<want&&g<60){hi*=2;g++}
 for(let i=0;i<80;i++){const mid=(lo+hi)/2;if(f(mid)<want)lo=mid;else hi=mid}
 let a=Math.round(hi);if(f(a)<want)a=Math.ceil(hi);return{amt:a,over:false}}
/* sof → hisoblangan, faqat soliq bo‘yicha (yopiq formula) */
const grossOf=(net,s)=>Math.round(net/(1-s.jsh/100));
/* jurnaldan o‘rtacha oylik: oxirgi 12 oy (joriy oydan oldingi) yig‘indisi ÷ oylar soni */
function avgFromLog(log,ym){const L=log.filter(x=>x.ym<ym).sort((a,b)=>b.ym.localeCompare(a.ym)).slice(0,12);return L.length?{avg:L.reduce((a,x)=>a+x.gross,0)/L.length,n:L.length,sum:L.reduce((a,x)=>a+x.gross,0)}:null}

/* ---------- ma’lumot ---------- */
function base(){return{v:1,set:JSON.parse(JSON.stringify(DEFSET)),c:Object.assign({},DEFC),log:[],ui:{tab:'calc',yr:new Date().getFullYear(),ylog:true,raise:0,rfrom:1}}}
function seed(){const st=base(),cur=curYm();let sd=11;const R=()=>(sd=(sd*9301+49297)%233280)/233280;
 for(let i=11;i>=1;i--){const k=ymAdd(cur,-i);const g=Math.round((i>6?4600000:5000000)+(R()>.7?Math.round(R()*8)*100000:0));st.log.push({id:uid(),ym:k,gross:g,net:g-Math.round(g*.12),note:R()>.75?'Mukofot bilan':''})}
 return st}
function fix(st){const b=base();st.set=Object.assign(b.set,st.set||{});if(!Array.isArray(st.set.sp)||st.set.sp.length!=3)st.set.sp=DEFSET.sp.slice();if(!Array.isArray(st.set.sy)||st.set.sy.length!=2)st.set.sy=DEFSET.sy.slice();
 st.c=Object.assign(b.c,st.c||{});if(!RT[st.c.rt])st.c.rt='oy';st.ui=Object.assign(b.ui,st.ui||{});
 if(!Array.isArray(st.log))st.log=[];st.log=st.log.filter(x=>x&&isYm(x.ym)).map(x=>Object.assign(x,{gross:+x.gross||0,net:+x.net||0}));return st}
function load(){const st=S.get(K,null);if(st&&st.v==1)return fix(st);const n=seed();S.set(K,n);return n}

/* ---------- ilova ---------- */
let st,el;
const save=()=>S.set(K,st);
const snap=()=>JSON.stringify(st);
const restore=s=>{st=fix(JSON.parse(s));save();render()};
const avgM=()=>{const c=st.c;if(+c.v12>0)return +c.v12/12;const a=avgFromLog(st.log,curYm());return a?a.avg:0};
const result=()=>{const s=st.set,c=st.c,A=avgM();if(c.mode=='n2g'){const sv=solve(c,s,A,c.want);const r=compute(Object.assign({},c,{amt:sv.amt}),s,A);r.solved=sv;return r}return compute(c,s,A)};
const note=()=>`<p class="ms-note"><b>Diqqat:</b> soliq stavkalari qonunchilik bilan o‘zgarib turadi. Bu yerdagi qiymatlar (JShDS ${pct(st.set.jsh)}, shundan INPS ${pct(st.set.inps)}, ijtimoiy soliq ${pct(st.set.ijt)}) — standart sozlama. Joriy stavkalarni soliq organi yoki buxgalteriyangizdan tekshiring va <button type="button" class="link" data-a="toset">Sozlamalar</button>da o‘zgartiring.</p>`;

const CSS=`<style>
#maosh .ms-note{font-size:13px;color:var(--mut);border:1px dashed var(--warn);border-radius:10px;padding:8px 12px;margin:0 0 14px}
#maosh .ms-note .link{font-size:13px}
#maosh .ms-top{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
#maosh .ms-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px}
#maosh .ms-bt{display:grid;grid-template-columns:minmax(0,1fr) minmax(90px,120px);gap:8px;align-items:end}
#maosh .ms-in input{font-variant-numeric:tabular-nums}
#maosh .ms-main input{font-size:20px!important;font-weight:600}
#maosh details{margin-top:8px}
#maosh details>div{padding-bottom:8px}
#maosh .ms-ex{font-size:13px;color:var(--mut);background:var(--soft);border-radius:10px;padding:8px 12px;margin:8px 0 0}
#maosh .ms-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
#maosh .ms-stats .stat b{font-size:clamp(18px,2.2vw,24px)}
#maosh .ms-sb{display:flex;height:14px;border-radius:7px;overflow:hidden;margin:14px 0 6px;background:var(--soft2)}
#maosh .ms-sb i{display:block;height:100%;transition:width .3s}
#maosh .ms-leg{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px;color:var(--mut)}
#maosh .ms-leg span{display:inline-flex;align-items:center;gap:5px}
#maosh .ms-leg i{width:10px;height:10px;border-radius:2px;display:inline-block}
#maosh .ms-req{border:2px solid var(--acc);border-radius:var(--r);padding:12px 14px;margin-bottom:12px}
#maosh .ms-req b{font-size:clamp(22px,3vw,30px);display:block;font-variant-numeric:tabular-nums}
#maosh td.ms-sub{padding-left:22px;color:var(--mut);font-size:14px}
#maosh tr.ms-tot td{font-weight:700;border-top:2px solid var(--line)}
#maosh tr.ms-net td{font-weight:700;color:var(--ok)}
#maosh .ms-rates{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
#maosh .ms-mb{display:flex;align-items:stretch;gap:6px;height:160px;margin-top:10px}
#maosh .ms-mb>div{flex:1 1 0;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:11px;color:var(--mut);min-width:0}
#maosh .ms-mb .c{position:relative;width:80%;max-width:34px;flex:1 1 auto}
#maosh .ms-mb .c i{position:absolute;left:0;right:0;bottom:0;border-radius:4px 4px 0 0;transition:height .3s}
#maosh .ms-mb .c i.g{background:var(--soft2)}
#maosh .ms-mb .c i.n{background:var(--acc)}
#maosh .ms-mb .v{white-space:nowrap;overflow:hidden;max-width:100%;font-size:10px}
#maosh .ms-yn{display:flex;align-items:center;gap:6px}
#maosh .ms-yn b{min-width:64px;text-align:center;font-size:18px}
#maosh tr.ms-cl{cursor:pointer}#maosh tr.ms-cl:hover td{background:var(--soft)}
#maosh tr.ms-cur td{background:var(--accs)}
#maosh .ms-src{font-size:12px;border-radius:12px;padding:1px 8px;background:var(--soft);color:var(--mut);white-space:nowrap}
#maosh .ms-src.j{background:color-mix(in srgb,var(--ok) 16%,transparent);color:var(--ok)}
#maosh .ms-set .srow b{display:block}
#maosh .ms-set .srow input{width:130px!important;flex:none}
#maosh .ms-warn{font-size:13px;border-radius:8px;padding:6px 10px;background:color-mix(in srgb,var(--warn) 14%,transparent);margin-top:8px}
@media(max-width:520px){#maosh .ms-stats{grid-template-columns:minmax(0,1fr)}#maosh .ms-mb .v{display:none}}
.ms-m .ms-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px}
</style>`;

function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Ish haqi kalkulyatori</h2><p class="sub">Hisoblangan va qo‘lga tegadigan summa, soliqlar, ta’til va kasallik puli, yillik hisob.</p></div></div>
 <div class="seg" id="ms-tabs" role="tablist" style="margin-bottom:14px">${[['calc','Hisoblash'],['year','Yillik hisob'],['log','Jurnal'],['set','Sozlamalar']].map(([k,l])=>`<button type="button" role="tab" data-tab="${k}">${l}</button>`).join('')}</div>
 <div id="ms-body"></div>`;
 $('ms-tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;st.ui.tab=b.dataset.tab;save();render()};
 const body=$('ms-body');
 body.addEventListener('click',onClick);
 body.addEventListener('input',onInput);
 body.addEventListener('change',onChange);
 render()}

function render(){if(!el)return;const u=st.ui;
 $$('#ms-tabs button').forEach(b=>{b.classList.toggle('on',b.dataset.tab==u.tab);b.setAttribute('aria-selected',b.dataset.tab==u.tab)});
 $('ms-body').innerHTML=({calc:vCalc,year:vYear,log:vLog,set:vSet}[u.tab]||vCalc)();
 if(u.tab=='calc')rRes()}

/* ---------- Hisoblash ---------- */
const fld=(k,l,v,o)=>`<label class="f">${l}<input data-c="${k}" inputmode="decimal" value="${v===''||v==null?'':esc(v)}" ${o||''}></label>`;
function vCalc(){const c=st.c,s=st.set,n2g=c.mode=='n2g';const lg=avgFromLog(st.log,curYm());
 const seg=(f,arr,v,lbl)=>`<div class="seg" role="group" aria-label="${lbl}">${arr.map(([k,t])=>`<button type="button" data-cs="${f}" data-v="${k}" class="${v==k?'on':''}" aria-pressed="${v==k}">${t}</button>`).join('')}</div>`;
 return note()+`<div class="ms-top">${seg('mode',[['g2n','Hisoblangandan → qo‘lga'],['n2g','Qo‘lgadan → hisoblangan']],c.mode,'Hisoblash yo‘nalishi')}${seg('rt',[['oy','Oylik'],['kun','Kunlik'],['soat','Soatlik']],c.rt,'Stavka turi')}</div>
 <div class="split"><div class="stack ms-in">
  <div class="ms-main">${n2g?fld('want','Qo‘lga tegishi kerak, so‘m',c.want,'aria-describedby="ms-wh"'):fld('amt',RT[c.rt][0]+' (hisoblangan), so‘m',c.amt)}</div>
  ${n2g?`<p class="muted tiny" id="ms-wh" style="margin:4px 0 0">Kerakli ${RT[c.rt][0].toLowerCase()} quyidagi shartlar (ish kunlari, mukofot va h.k.) hisobga olinib topiladi.</p>`:''}
  <div class="ms-g">${fld('norm','Oydagi ish kunlari (norma)',c.norm)}${fld('wd','Ishlangan kunlar',c.wd)}${fld('hpd','Kunlik ish soati',c.hpd)}</div>
  <div class="ms-bt">${fld('bonus','Mukofot / bonus',c.bonus||'','placeholder="0"')}<label class="f">Turi<select data-c="bt" aria-label="Mukofot turi"><option value="sum"${c.bt!='pct'?' selected':''}>so‘m</option><option value="pct"${c.bt=='pct'?' selected':''}>% asosiydan</option></select></label></div>
  <details${c.ot1h||c.ot2h||c.nh?' open':''}><summary>Ortiqcha ish va tungi soatlar</summary><div class="ms-g">
   ${fld('ot1h','Ortiqcha ish soatlari (×'+num(s.ot1)+')',c.ot1h||'','placeholder="0"')}${fld('ot2h','Dam olish / bayram soatlari (×'+num(s.ot2)+')',c.ot2h||'','placeholder="0"')}${fld('nh','Tungi soatlar (+'+num(s.night)+' %)',c.nh||'','placeholder="0"')}</div>
   <p class="ms-ex">Soatlik stavka = oylik ÷ (ish kunlari × kunlik soat). Ortiqcha soat — soatlik stavka × koeffitsient, tungi soat — soatlik stavkaga qo‘shimcha foiz. Koeffitsientlarni Sozlamalarda o‘zgartirish mumkin.</p></div></details>
  <details${c.vd?' open':''}><summary>Ta’til puli</summary><div>
   <div class="ms-g">${fld('vd','Ta’til kunlari (kalendar)',c.vd||'','placeholder="0"')}${fld('v12','Oxirgi 12 oy ish haqi yig‘indisi, so‘m',c.v12||'','placeholder="'+(lg?esc(num(Math.round(lg.sum)))+' (jurnaldan)':'avtomatik')+'"')}</div>
   <p class="ms-ex" id="ms-vf"></p></div></details>
  <details${c.sd?' open':''}><summary>Kasallik varaqasi</summary><div>
   <div class="ms-g">${fld('sd','Kasallik kunlari',c.sd||'','placeholder="0"')}${fld('stz','Umumiy ish stazhi, yil',c.stz)}</div>
   <p class="ms-ex" id="ms-sf"></p></div></details>
  <div class="row tight" style="margin-top:12px"><button type="button" class="ghost sm" data-a="clrx">Qo‘shimchalarni tozalash</button><button type="button" class="ghost sm" data-a="reset">Boshlang‘ich holat</button></div>
 </div><div id="ms-res" aria-live="polite"></div></div>`}
function rRes(){const box=$('ms-res');if(!box)return;const c=st.c,s=st.set,r=result();const n2g=c.mode=='n2g';
 const lg=avgFromLog(st.log,curYm());
 const src=+c.v12>0?'kiritilgan yig‘indi ÷ 12':lg?`jurnaldagi ${lg.n} oy o‘rtachasi`:'joriy oylik stavka';
 const vf=$('ms-vf');if(vf)vf.innerHTML=`<b>Formula:</b> o‘rtacha oylik = oxirgi 12 oy ish haqi ÷ 12 (${src}) = ${som(r.avg)}; kunlik o‘rtacha = ${som(r.avg)} ÷ ${num(s.vacK)} = ${som(r.dAvg)}; ta’til puli = ${som(r.dAvg)} × ${num(+c.vd||0)} kun = <b>${som(r.vac)}</b>. 29,6 — oydagi o‘rtacha kalendar kunlar soni (Sozlamalarda o‘zgaradi).`;
 const sf=$('ms-sf');if(sf)sf.innerHTML=`Stazh ${num(+c.stz||0)} yil → nafaqa <b>${r.sp} %</b> (${s.sy[0]} yilgacha ${s.sp[0]} %, ${s.sy[0]}–${s.sy[1]} yil ${s.sp[1]} %, ${s.sy[1]} yildan ortiq ${s.sp[2]} %). Kasallik puli = kunlik o‘rtacha ${som(r.dAvg)} × ${num(+c.sd||0)} kun × ${r.sp} % = <b>${som(r.sick)}</b>. Soddalashtirilgan hisob — aniq tartib korxona va qonunchilikka bog‘liq.`;
 const W=r.gross||1;const warn=[];
 if(+c.wd>+c.norm)warn.push('Ishlangan kunlar normadan ko‘p — ortiqcha kunlarni “Dam olish / bayram soatlari” orqali kiritish to‘g‘riroq.');
 if(n2g&&r.solved&&r.solved.over)warn.push('Qo‘shimcha to‘lovlarning o‘zi kerakli summadan ko‘p — asosiy stavka 0 deb olindi.');
 const rows=[['Asosiy ish haqi'+(c.rt=='oy'?` (${num(+c.wd||0)}/${num(+c.norm||0)} kun)`:` (${num(+c.wd||0)} kun)`),r.base],['Ortiqcha ish',r.ot],['Tungi soatlar',r.night],['Mukofot / bonus',r.bonus],['Ta’til puli',r.vac],['Kasallik nafaqasi',r.sick]].filter((x,i)=>!i||x[1]);
 box.innerHTML=(n2g?`<div class="ms-req"><small class="muted">Kerakli ${RT[c.rt][0].toLowerCase()} (hisoblangan)</small><b>${som(r.solved.amt)}</b><span class="muted small">Faqat soliq bo‘yicha: ${som(+c.want||0)} ÷ (1 − ${num(s.jsh)} %) = ${som(grossOf(+c.want||0,s))}</span></div>`:'')+
 `<div class="ms-stats"><div class="stat"><small>Hisoblangan</small><b>${som(r.gross)}</b></div><div class="stat"><small>JShDS (${pct(s.jsh)})</small><b class="bad">−${som(r.jsh)}</b></div>
  <div class="stat hi"><small>Qo‘lga tegadigan</small><b>${som(r.net)}</b></div><div class="stat"><small>Ish beruvchi jami xarajati</small><b>${som(r.cost)}</b></div></div>
 <div class="ms-sb" role="img" aria-label="Taqsimot: qo‘lga ${Math.round(r.net/W*100)} %, soliq ${Math.round(r.bud/W*100)} %, INPS ${Math.round(r.inps/W*1000)/10} %"><i style="width:${r.net/W*100}%;background:var(--ok)"></i><i style="width:${r.bud/W*100}%;background:var(--warn)"></i><i style="width:${Math.max(r.inps?.6:0,r.inps/W*100)}%;background:var(--info)"></i></div>
 <div class="ms-leg"><span><i style="background:var(--ok)"></i>Qo‘lga</span><span><i style="background:var(--warn)"></i>Byudjetga soliq</span><span><i style="background:var(--info)"></i>INPS (pensiya hisobi)</span></div>
 ${warn.map(w=>`<div class="ms-warn">${esc(w)}</div>`).join('')}
 <div class="scroll" style="margin-top:12px"><table><tbody>
  ${rows.map(([t,v])=>`<tr><td>${esc(t)}</td><td class="n">${som(v)}</td></tr>`).join('')}
  <tr class="ms-tot"><td>Hisoblangan jami</td><td class="n">${som(r.gross)}</td></tr>
  <tr><td>JShDS — daromad solig‘i (${pct(s.jsh)})</td><td class="n bad">−${som(r.jsh)}</td></tr>
  <tr><td class="ms-sub">shundan byudjetga (${pct(Math.round((s.jsh-s.inps)*1000)/1000)})</td><td class="n muted">${som(r.bud)}</td></tr>
  <tr><td class="ms-sub">shundan INPS — shaxsiy pensiya hisobvarag‘iga (${pct(s.inps)})</td><td class="n muted">${som(r.inps)}</td></tr>
  <tr class="ms-net"><td>Qo‘lga tegadigan</td><td class="n">${som(r.net)}</td></tr>
  <tr><td>Ijtimoiy soliq — ish beruvchi to‘laydi (${pct(s.ijt)})</td><td class="n">${som(r.ijt)}</td></tr>
  <tr class="ms-tot"><td>Ish beruvchi uchun jami</td><td class="n">${som(r.cost)}</td></tr></tbody></table></div>
 <p class="muted tiny" style="margin:6px 0 0">INPS alohida ushlanmaydi: u ${pct(s.jsh)} JShDS ichidan shaxsiy jamg‘arib boriladigan pensiya hisobvarag‘ingizga o‘tkaziladi.</p>
 <div class="ms-rates"><span class="tag">Soatiga ≈ ${som(r.R.h)}</span><span class="tag">Kuniga ≈ ${som(r.R.d)}</span><span class="tag">Oyiga (to‘liq) ≈ ${som(r.R.m)}</span><span class="tag">Yiliga ≈ ${som(r.net*12)} qo‘lga</span></div>
 <div class="row tight" style="margin-top:12px"><button type="button" class="sm" data-a="tolog">Jurnalga yozish</button><button type="button" class="ghost sm" data-a="copy">Natijani nusxalash</button></div>`}
function resText(){const c=st.c,s=st.set,r=result();const L=[`Ish haqi hisobi — ${ymT(curYm())}`,''];
 if(c.mode=='n2g')L.push(`Qo‘lga kerak: ${som(+c.want||0)} → kerakli ${RT[c.rt][0].toLowerCase()}: ${som(r.solved.amt)}`);else L.push(`${RT[c.rt][0]}: ${som(+c.amt||0)}`);
 L.push(`Ishlangan kunlar: ${num(+c.wd||0)} / ${num(+c.norm||0)}`);
 [['Ortiqcha ish',r.ot],['Tungi soatlar',r.night],['Mukofot',r.bonus],['Ta’til puli',r.vac],['Kasallik nafaqasi',r.sick]].forEach(([t,v])=>{if(v)L.push(`${t}: ${som(v)}`)});
 L.push('',`Hisoblangan: ${som(r.gross)}`,`JShDS (${pct(s.jsh)}): ${som(r.jsh)}, shundan INPS (${pct(s.inps)}): ${som(r.inps)}`,`Qo‘lga tegadigan: ${som(r.net)}`,`Ijtimoiy soliq (${pct(s.ijt)}): ${som(r.ijt)}`,`Ish beruvchi jami xarajati: ${som(r.cost)}`,'','Stavkalar o‘zgarishi mumkin — joriy qiymatlarni tekshiring.');
 return L.join('\n')}

/* ---------- Yillik hisob ---------- */
function yearRows(){const u=st.ui,yr=+u.yr,r=result();const rs=+u.raise||0,rf=+u.rfrom||1;
 return Array.from({length:12},(_,i)=>{const k=yr+'-'+pad(i+1);const L=u.ylog?st.log.filter(x=>x.ym==k):[];
  if(L.length){const g=L.reduce((a,x)=>a+x.gross,0),n=L.reduce((a,x)=>a+x.net,0);const t=g-n;const inps=Math.min(t,Math.round(g*st.set.inps/100));return{k,g,t,inps,n,ijt:Math.round(g*st.set.ijt/100),src:'j'}}
  const f=rs&&i+1>=rf?1+rs/100:1;const g=Math.round(r.gross*f),t=Math.round(g*st.set.jsh/100),inps=Math.min(t,Math.round(g*st.set.inps/100));return{k,g,t,inps,n:g-t,ijt:Math.round(g*st.set.ijt/100),src:'h'}})}
function vYear(){const u=st.ui,R=yearRows(),cur=curYm();const T=R.reduce((a,x)=>({g:a.g+x.g,t:a.t+x.t,inps:a.inps+x.inps,n:a.n+x.n,ijt:a.ijt+x.ijt}),{g:0,t:0,inps:0,n:0,ijt:0});const nj=R.filter(x=>x.src=='j').length;
 return note()+`<div class="row between"><div class="ms-yn"><button type="button" class="ghost sm" data-a="yprev" aria-label="Oldingi yil">‹</button><b>${u.yr}</b><button type="button" class="ghost sm" data-a="ynext" aria-label="Keyingi yil">›</button></div>
  <label class="ck"><input type="checkbox" data-u="ylog" ${u.ylog?'checked':''}> Jurnaldagi haqiqiy summalarni ishlatish</label></div>
 <div class="ms-g" style="margin:10px 0"><label class="f">Ish haqi oshishi, %<input data-u="raise" inputmode="decimal" value="${u.raise||''}" placeholder="0"></label><label class="f">Qaysi oydan<select data-u="rfrom">${OYLAR.map((m,i)=>`<option value="${i+1}"${+u.rfrom==i+1?' selected':''}>${cap(m)}</option>`).join('')}</select></label></div>
 <p class="muted small" style="margin:0 0 10px">Jurnalda yozuvi yo‘q oylar “Hisoblash” bo‘limidagi joriy natija (${som(result().gross)}) bo‘yicha taxmin qilinadi${nj?`; ${nj} oy — jurnaldan`:''}.</p>
 <div class="ms-stats" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"><div class="stat"><small>Yillik hisoblangan</small><b>${som(T.g)}</b></div><div class="stat"><small>Yillik JShDS</small><b>${som(T.t)}</b><small>shundan INPS ${som(T.inps)}</small></div><div class="stat hi"><small>Yillik qo‘lga</small><b>${som(T.n)}</b></div><div class="stat"><small>O‘rtacha oylik (qo‘lga)</small><b>${som(T.n/12)}</b></div></div>
 <div class="scroll" style="margin-top:12px"><table><thead><tr><th>Oy</th><th class="n">Hisoblangan</th><th class="n">JShDS</th><th class="n">INPS</th><th class="n">Qo‘lga</th><th class="n">Ish beruvchi</th><th>Manba</th></tr></thead><tbody>
 ${R.map(x=>`<tr class="${x.k==cur?'ms-cur':''}"><td>${cap(OYLAR[+x.k.slice(5)-1])}</td><td class="n">${num(x.g)}</td><td class="n">${num(x.t)}</td><td class="n">${num(x.inps)}</td><td class="n"><b>${num(x.n)}</b></td><td class="n">${num(x.g+x.ijt)}</td><td><span class="ms-src ${x.src}">${x.src=='j'?'jurnal':'hisob'}</span></td></tr>`).join('')}
 <tr class="ms-tot"><td>Jami</td><td class="n">${num(T.g)}</td><td class="n">${num(T.t)}</td><td class="n">${num(T.inps)}</td><td class="n">${num(T.n)}</td><td class="n">${num(T.g+T.ijt)}</td><td></td></tr></tbody></table></div>
 <div class="row tight" style="margin-top:12px"><button type="button" class="ghost sm" data-a="ycopy">Jadvalni nusxalash</button></div>`}

/* ---------- Jurnal ---------- */
function vLog(){const L=st.log.slice().sort((a,b)=>b.ym.localeCompare(a.ym));const cur=curYm(),yr=cur.slice(0,4);
 const ks=[];for(let i=11;i>=0;i--)ks.push(ymAdd(cur,-i));const D=ks.map(k=>{const x=st.log.filter(y=>y.ym==k);return{k,g:x.reduce((a,y)=>a+y.gross,0),n:x.reduce((a,y)=>a+y.net,0)}});
 const mx=Math.max(1,...D.map(d=>d.g));const a12=avgFromLog(st.log,ymAdd(cur,1));const ytd=st.log.filter(x=>x.ym.startsWith(yr));
 const last=L[0],prev=L[1];const ch=last&&prev&&prev.net?Math.round((last.net-prev.net)/prev.net*1000)/10:null;
 return`<div class="box"><b>Oylik ish haqini yozish</b><div class="ms-g" style="margin-top:8px"><label class="f">Oy<input type="month" id="ms-ly" value="${cur}" placeholder="YYYY-MM"></label><label class="f">Hisoblangan, so‘m<input id="ms-lg" inputmode="decimal" placeholder="0"></label><label class="f">Qo‘lga tekkan, so‘m<input id="ms-ln" inputmode="decimal" placeholder="avtomatik"></label><label class="f">Izoh<input id="ms-lt" placeholder="masalan: mukofot bilan" autocomplete="off"></label></div>
  <div class="row tight" style="margin-top:10px"><button type="button" class="sm" data-a="ladd">Qo‘shish</button><button type="button" class="ghost sm" data-a="lfill">Hisoblash natijasidan to‘ldirish</button></div>
  <p class="muted tiny" style="margin:6px 0 0">“Qo‘lga tekkan” bo‘sh qolsa, hisoblangandan ${pct(st.set.jsh)} soliq ayirib yoziladi. Jurnal ta’til puli uchun o‘rtacha oylikni avtomatik beradi.</p></div>
 ${L.length?`<div class="ms-stats" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin-top:14px"><div class="stat"><small>Oxirgi (${ymT(last.ym)})</small><b>${som(last.net)}</b>${ch!=null?`<small class="${ch>=0?'ok':'bad'}">${ch>=0?'+':'−'}${num(Math.abs(ch))} % oldingi oyga nisbatan</small>`:''}</div>
  <div class="stat"><small>O‘rtacha (12 oy, hisoblangan)</small><b>${a12?som(a12.avg):'—'}</b></div><div class="stat"><small>${yr} yil boshidan qo‘lga</small><b>${som(ytd.reduce((a,x)=>a+x.net,0))}</b></div><div class="stat"><small>Eng yuqori (qo‘lga)</small><b>${som(Math.max(...L.map(x=>x.net)))}</b></div></div>
 <div class="box" style="margin-top:14px"><b>Oxirgi 12 oy</b><div class="ms-mb" role="img" aria-label="Oxirgi 12 oy ish haqi diagrammasi">${D.map(d=>`<div title="${ymT(d.k)}: hisoblangan ${som(d.g)}, qo‘lga ${som(d.n)}"><span class="v">${d.n?num(Math.round(d.n/1e5)/10)+'m':''}</span><span class="c"><i class="g" style="height:${d.g/mx*100}%"></i><i class="n" style="height:${d.n/mx*100}%"></i></span><span>${MSH[+d.k.slice(5)-1]}</span></div>`).join('')}</div>
  <div class="ms-leg" style="margin-top:6px"><span><i style="background:var(--acc)"></i>Qo‘lga</span><span><i style="background:var(--soft2)"></i>Hisoblangan</span><span>m — million so‘m</span></div></div>
 <h3>Yozuvlar</h3><div class="scroll"><table><thead><tr><th>Oy</th><th class="n">Hisoblangan</th><th class="n">Qo‘lga</th><th>Izoh</th><th></th></tr></thead><tbody>${L.map(x=>`<tr class="ms-cl" data-lid="${x.id}" tabindex="0"><td>${ymT(x.ym)}</td><td class="n">${num(x.gross)}</td><td class="n"><b>${num(x.net)}</b></td><td class="small muted">${esc(x.note||'')}</td><td><button type="button" class="x" data-a="ldel" data-id="${x.id}" aria-label="O‘chirish">×</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty" style="margin-top:14px">Hali yozuv yo‘q.</div>'}`}
async function editLog(x){const r=await modal('Yozuvni tahrirlash',`<div class="ms-m stack"><div class="ms-g"><label class="f">Oy<input type="month" id="ms-ey" value="${x.ym}"></label><label class="f">Hisoblangan<input id="ms-eg" inputmode="decimal" value="${x.gross}"></label><label class="f">Qo‘lga<input id="ms-en" inputmode="decimal" value="${x.net}"></label></div><label class="f">Izoh<input id="ms-et" value="${esc(x.note||'')}"></label></div>`,
  [{label:'O‘chirish',value:'del',cls:'danger'},{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>({ym:m.querySelector('#ms-ey').value,g:P(m.querySelector('#ms-eg').value),n:P(m.querySelector('#ms-en').value),t:m.querySelector('#ms-et').value.trim()})}],{enter:true});
 if(!r)return;const sn=snap();
 if(r=='del'){st.log=st.log.filter(y=>y.id!=x.id);save();render();toast('Yozuv o‘chirildi',{undo:()=>restore(sn)});return}
 if(!isYm(r.ym)){toast('Oyni YYYY-MM ko‘rinishida kiriting');return}if(!(r.g>0)){toast('Hisoblangan summani kiriting');return}
 Object.assign(x,{ym:r.ym,gross:Math.round(r.g),net:Math.round(r.n>0?r.n:r.g-r.g*st.set.jsh/100),note:r.t});save();render();toast('Saqlandi',{undo:()=>restore(sn)})}

/* ---------- Sozlamalar ---------- */
function vSet(){const s=st.set;const row=(k,t,h,v)=>`<div class="srow"><div><b>${t}</b><span class="muted small">${h}</span></div><input data-s="${k}" inputmode="decimal" value="${esc(v)}" aria-label="${esc(t)}"></div>`;
 return note()+`<div class="box ms-set">
 ${row('jsh','JShDS, %','Jismoniy shaxslar daromad solig‘i — hisoblangandan ushlanadi',s.jsh)}
 ${row('inps','INPS, %','JShDS ichidan shaxsiy pensiya hisobvarag‘iga (qo‘shimcha emas)',s.inps)}
 ${row('ijt','Ijtimoiy soliq, %','Ish beruvchi alohida to‘laydi, maoshdan ushlanmaydi',s.ijt)}
 ${row('ot1','Ortiqcha ish koeffitsienti','Ish kunlaridagi ortiqcha soatlar uchun',s.ot1)}
 ${row('ot2','Dam olish / bayram koeffitsienti','Dam olish va bayram kunlaridagi ish uchun',s.ot2)}
 ${row('night','Tungi ish qo‘shimchasi, %','Soatlik stavkaga qo‘shiladigan foiz',s.night)}
 ${row('vacK','Oydagi o‘rtacha kunlar','Ta’til va kasallik kunlik o‘rtachasi uchun bo‘luvchi',s.vacK)}
 ${row('sp0','Kasallik: past stazh, %',`${s.sy[0]} yilgacha stazh`,s.sp[0])}
 ${row('sy0','Stazh chegarasi 1, yil','Shu yilgacha — past foiz',s.sy[0])}
 ${row('sp1','Kasallik: o‘rta stazh, %',`${s.sy[0]}–${s.sy[1]} yil`,s.sp[1])}
 ${row('sy1','Stazh chegarasi 2, yil','Shu yildan ortiq — yuqori foiz',s.sy[1])}
 ${row('sp2','Kasallik: yuqori stazh, %',`${s.sy[1]} yildan ortiq`,s.sp[2])}
 <div class="row" style="margin-top:12px"><button type="button" class="ghost sm" data-a="sreset">Standart qiymatlarga qaytarish</button></div></div>`}
const SLIM={jsh:[0,60],inps:[0,60],ijt:[0,60],ot1:[1,5],ot2:[1,5],night:[0,200],vacK:[1,31],sp0:[0,100],sp1:[0,100],sp2:[0,100],sy0:[0,60],sy1:[0,60]};

/* ---------- hodisalar ---------- */
function onClick(e){const b=e.target.closest('[data-a],[data-cs]');
 if(!b){const tr=e.target.closest('[data-lid]');if(tr){const x=st.log.find(y=>y.id==tr.dataset.lid);if(x)editLog(x)}return}
 const c=st.c,u=st.ui;
 if(b.dataset.cs){const f=b.dataset.cs,v=b.dataset.v;if(c[f]==v)return;
  if(f=='rt'){const r=result();const R=r.R;c.amt=Math.round(v=='soat'?R.h:v=='kun'?R.d:R.m)}
  if(f=='mode'){const r=result();if(v=='n2g')c.want=r.net;else c.amt=c.mode=='n2g'?r.solved.amt:c.amt}
  c[f]=v;save();render();return}
 const a=b.dataset.a;
 if(a=='toset'){u.tab='set';save();render()}
 else if(a=='clrx'){const sn=snap();Object.assign(c,{bonus:0,ot1h:0,ot2h:0,nh:0,vd:0,v12:0,sd:0,wd:c.norm});save();render();toast('Qo‘shimchalar tozalandi',{undo:()=>restore(sn)})}
 else if(a=='reset'){const sn=snap();st.c=Object.assign({},DEFC);save();render();toast('Boshlang‘ich holatga qaytarildi',{undo:()=>restore(sn)})}
 else if(a=='copy')copy(resText(),b);
 else if(a=='tolog'){const r=result(),k=curYm();const ex=st.log.find(x=>x.ym==k);const sn=snap();
  if(ex){ex.gross=r.gross;ex.net=r.net}else st.log.push({id:uid(),ym:k,gross:r.gross,net:r.net,note:''});save();toast(`${ymT(k)}: ${som(r.net)} jurnalga ${ex?'yangilandi':'yozildi'}`,{undo:()=>restore(sn)})}
 else if(a=='yprev'||a=='ynext'){u.yr=+u.yr+(a=='ynext'?1:-1);save();render()}
 else if(a=='ycopy'){const R=yearRows();copy([`Yillik ish haqi — ${u.yr}`,...R.map(x=>`${cap(OYLAR[+x.k.slice(5)-1])}: hisoblangan ${som(x.g)}, JShDS ${som(x.t)}, qo‘lga ${som(x.n)}${x.src=='j'?' (jurnal)':''}`),`Jami qo‘lga: ${som(R.reduce((a,x)=>a+x.n,0))}`].join('\n'),b)}
 else if(a=='lfill'){const r=result();$('ms-lg').value=r.gross;$('ms-ln').value=r.net}
 else if(a=='ladd'){const ym=$('ms-ly').value,g=P($('ms-lg').value),n=P($('ms-ln').value);
  if(!isYm(ym)){toast('Oyni YYYY-MM ko‘rinishida kiriting');return}if(!(g>0)){toast('Hisoblangan summani kiriting');$('ms-lg').focus();return}
  const sn=snap();st.log.push({id:uid(),ym,gross:Math.round(g),net:Math.round(n>0?n:g-g*st.set.jsh/100),note:$('ms-lt').value.trim()});save();render();toast(ymT(ym)+' qo‘shildi',{undo:()=>restore(sn)})}
 else if(a=='ldel'){e.stopPropagation();const x=st.log.find(y=>y.id==b.dataset.id);if(!x)return;const sn=snap();st.log=st.log.filter(y=>y.id!=x.id);save();render();toast(ymT(x.ym)+' o‘chirildi',{undo:()=>restore(sn)})}
 else if(a=='sreset'){confirmBox('Barcha stavka va koeffitsientlar standart qiymatga qaytarilsinmi?','Qaytarish').then(ok=>{if(!ok)return;const sn=snap();st.set=JSON.parse(JSON.stringify(DEFSET));save();render();toast('Standart qiymatlar tiklandi',{undo:()=>restore(sn)})})}}
function onInput(e){const T=e.target;
 if(T.dataset.c&&T.tagName=='INPUT'){const v=T.value.trim();const x=pnum(v);st.c[T.dataset.c]=v===''?0:isNaN(x)||x<0?st.c[T.dataset.c]:x;save();rRes()}}
function onChange(e){const T=e.target;
 if(T.dataset.c&&T.tagName=='SELECT'){st.c[T.dataset.c]=T.value;save();rRes();return}
 if(T.dataset.u){const k=T.dataset.u;st.ui[k]=T.type=='checkbox'?T.checked:k=='raise'?P(T.value):+T.value;save();render();return}
 if(T.dataset.s){const k=T.dataset.s,v=pnum(T.value),[lo,hi]=SLIM[k];const s=st.set;const cur=k.startsWith('sp')?s.sp[+k[2]]:k.startsWith('sy')?s.sy[+k[2]]:s[k];
  if(isNaN(v)||v<lo||v>hi){toast(`${num(lo)}–${num(hi)} oralig‘ida kiriting`);T.value=cur;return}
  if(k.startsWith('sp'))s.sp[+k[2]]=v;else if(k.startsWith('sy')){s.sy[+k[2]]=v;if(s.sy[0]>s.sy[1]){toast('Birinchi chegara ikkinchisidan katta bo‘lmasin');s.sy[+k[2]]=cur;T.value=cur;return}}else s[k]=v;
  if(k=='inps'&&s.inps>s.jsh){toast('INPS JShDS ichida — undan katta bo‘lolmaydi');s.inps=cur;T.value=cur;return}
  save();toast('Saqlandi')}}
document.addEventListener('keydown',e=>{if(!el||el.hidden)return;const t=e.target;if(e.key=='Enter'&&t.matches&&t.matches('#maosh tr[data-lid]')){e.preventDefault();t.click()}});

FI.app('maosh',{
 init,
 onShow(){if(!el)return;st=load();render()},
 summary(){const s=load();const old=st;st=s;try{const r=result();return{value:som(r.net),label:'qo‘lga tegadi · hisoblangan '+som(r.gross)}}finally{st=old}},
 _t:{rates,compute,solve,grossOf,sickPct,avgFromLog,DEFSET,DEFC,seed,fix}
});
})();
