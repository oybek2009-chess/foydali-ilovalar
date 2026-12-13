/* ====== Salomatlik kalkulyatori ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,dayDiff,num,pnum,uid,OYLAR,HK,fdate,fshort,PAL,toast,modal,confirmBox}=FI;
const KEY='tmi2';
const LB=0.45359237,IN=2.54;
const TABS=[['tmi','TMI'],['kal','Kaloriya'],['ideal','Ideal vazn'],['yog','Yog‘ foizi'],['suv','Suv'],['jur','Vazn jurnali']];
const ACT=[[1.2,'Kam harakat','O‘tirib ishlash, deyarli sport yo‘q'],[1.375,'Yengil faollik','Haftasiga 1–3 marta yengil mashg‘ulot yoki ko‘p piyoda yurish'],[1.55,'O‘rtacha faollik','Haftasiga 3–5 marta o‘rtacha mashg‘ulot'],[1.725,'Yuqori faollik','Haftasiga 6–7 marta jadal mashg‘ulot'],[1.9,'Juda yuqori faollik','Og‘ir jismoniy mehnat yoki kuniga 2 marta mashg‘ulot']];
const GOALS=[['l75','Tez ozish','−0,75 kg/hafta',-0.75],['l50','Ozish','−0,5 kg/hafta',-0.5],['l25','Sekin ozish','−0,25 kg/hafta',-0.25],['m','Vaznni saqlash','±0',0],['g25','Sekin vazn olish','+0,25 kg/hafta',0.25],['g50','Vazn olish','+0,5 kg/hafta',0.5]];
const MAC={bal:['Muvozanatli',30,30,40],low:['Kam uglevod',35,40,25],hp:['Yuqori oqsil',40,25,35],sport:['Chidamlilik sporti',20,25,55],keto:['Keto',25,70,5],cus:['Maxsus',30,30,40]};
const BMIC=[[16,'Og‘ir vazn yetishmasligi','var(--info)'],[17,'O‘rtacha vazn yetishmasligi','var(--info)'],[18.5,'Yengil vazn yetishmasligi','var(--info)'],[25,'Normal vazn','var(--ok)'],[30,'Ortiqcha vazn','var(--warn)'],[35,'Semizlik, I daraja','var(--acc)'],[40,'Semizlik, II daraja','var(--bad)'],[Infinity,'Semizlik, III daraja','var(--bad)']];
const FATC={m:[[6,'Zaruriy yog‘ darajasi','var(--info)'],[14,'Sportchi','var(--ok)'],[18,'Fitnes','var(--ok)'],[25,'O‘rtacha','var(--warn)'],[Infinity,'Semizlik','var(--bad)']],f:[[14,'Zaruriy yog‘ darajasi','var(--info)'],[21,'Sportchi','var(--ok)'],[25,'Fitnes','var(--ok)'],[32,'O‘rtacha','var(--warn)'],[Infinity,'Semizlik','var(--bad)']]};

/* ---------- sof formulalar (metrik: kg, sm, yosh) ---------- */
const bmi=(w,h)=>w/((h/100)*(h/100));
const bmiCat=b=>{for(let i=0;i<BMIC.length;i++)if(b<BMIC[i][0])return{i,n:BMIC[i][1],c:BMIC[i][2]};return{i:7,n:BMIC[7][1],c:BMIC[7][2]}};
const wFor=(b,h)=>b*(h/100)*(h/100);
const mifflin=(sex,w,h,a)=>10*w+6.25*h-5*a+(sex=='f'?-161:5);
const harris=(sex,w,h,a)=>sex=='f'?447.593+9.247*w+3.098*h-4.330*a:88.362+13.397*w+4.799*h-5.677*a;
const katch=lbm=>370+21.6*lbm;
function ideal(sex,h){const x=h/IN-60,f=sex=='f';return{devine:(f?45.5:50)+2.3*x,robinson:(f?49:52)+(f?1.7:1.9)*x,miller:(f?53.1:56.2)+(f?1.36:1.41)*x,hamwi:(f?45.5:48)+(f?2.2:2.7)*x}}
function navy(sex,h,waist,neck,hip){const L=Math.log10;let v;
  if(sex=='f'){const a=waist+hip-neck;if(!(a>0))return NaN;v=495/(1.29579-0.35004*L(a)+0.221*L(h))-450}
  else{const a=waist-neck;if(!(a>0))return NaN;v=495/(1.0324-0.19077*L(a)+0.15456*L(h))-450}
  return v}
const fatCat=(sex,p)=>{const a=FATC[sex=='f'?'f':'m'];for(const c of a)if(p<c[0])return{n:c[1],c:c[2]};return{n:a[a.length-1][1],c:a[a.length-1][2]}};
const deurenberg=(sex,b,a)=>1.2*b+0.23*a-10.8*(sex=='f'?0:1)-5.4;
const waterNeed=(w,k,min,hot)=>w*k+Math.max(0,min)/30*350+(hot?500:0);
const goalKcal=rate=>rate*7700/7;
function macros(kcal,p,f,c){return{p:kcal*p/100/4,f:kcal*f/100/9,c:kcal*c/100/4}}
function trend(log){/* kg / kun, chiziqli regressiya */if(log.length<2)return NaN;const x0=pd(log[0].d);const xs=log.map(e=>dayDiff(x0,pd(e.d))),ys=log.map(e=>e.w);
  const n=xs.length,mx=xs.reduce((a,b)=>a+b)/n,my=ys.reduce((a,b)=>a+b)/n;let sxy=0,sxx=0;for(let i=0;i<n;i++){sxy+=(xs[i]-mx)*(ys[i]-my);sxx+=(xs[i]-mx)**2}return sxx?sxy/sxx:NaN}

/* ---------- holat ---------- */
function sampleLog(){const t=pd(today());const W=[81.4,81.0,80.7,80.9,80.2,79.8,79.6,79.1,78.8,78.4];return W.map((w,i)=>({id:uid(),d:ds(addD(t,-63+i*7)),w,n:i==0?'Boshlanish':i==5?'Bayramdan keyin':''}))}
function load(){let s=S.get(KEY,null);const def={tab:'tmi',u:'met',p:{sex:'m',age:30,h:175,w:78.4},act:1,goal:'l50',mac:'bal',cus:{p:30,f:30,c:40},meals:3,fat:{waist:88,neck:38,hip:98},wat:{k:33,min:30,hot:false,glass:250,days:{},last:{d:'',list:[]}},wlog:null,tgt:74,wr:'90'};
  if(!s){s=def;const v1=S.get('bmi',null);if(Array.isArray(v1)){const w=pnum(v1[0]),h=pnum(v1[1]);if(w>0&&w<500)s.p.w=w;if(h>0&&h<300)s.p.h=h<3?h*100:h}s.wlog=sampleLog();if(Array.isArray(v1)&&s.p.w)s.wlog[s.wlog.length-1].w=s.p.w}
  s=Object.assign({},def,s);s.p=Object.assign({},def.p,s.p);s.cus=Object.assign({},def.cus,s.cus);s.fat=Object.assign({},def.fat,s.fat);s.wat=Object.assign({},def.wat,s.wat);if(!s.wat.days)s.wat.days={};if(!s.wat.last)s.wat.last={d:'',list:[]};
  if(!Array.isArray(s.wlog))s.wlog=[];if(!TABS.some(x=>x[0]==s.tab))s.tab='tmi';return s}

let st=null,el=null;const save=()=>S.set(KEY,st);
const imp=()=>st.u=='imp';
const wU=()=>imp()?'lb':'kg',lU=()=>imp()?'dyuym':'sm';
const toW=kg=>imp()?kg/LB:kg,fromW=v=>imp()?v*LB:v;
const toL=cm=>imp()?cm/IN:cm,fromL=v=>imp()?v*IN:v;
const fW=(kg,d)=>num(toW(kg),d==null?1:d)+' '+wU();
const fH=cm=>{if(!imp())return num(cm,0)+' sm';const t=cm/IN;let f=Math.floor(t/12),i=Math.round(t-f*12);if(i==12){f++;i=0}return f+' ft '+i+' in'};
const valid=()=>{const p=st.p;return p.w>=10&&p.w<=400&&p.h>=50&&p.h<=260&&p.age>=2&&p.age<=120};
const r1=v=>Math.round(v*10)/10;

/* ---------- profil ---------- */
function rProfile(){$$('#tm-units button',el).forEach(b=>b.classList.toggle('on',b.dataset.u==st.u));$$('#tm-sex button',el).forEach(b=>b.classList.toggle('on',b.dataset.s==st.p.sex));
  const p=st.p;let hIn;if(imp()){const t=p.h/IN;let f=Math.floor(t/12),i=r1(t-f*12);if(i>=12){f++;i=0}hIn=`<label class="f">Bo‘y (fut)<input type="number" inputmode="decimal" step="any" id="tm-hft" value="${f}"></label><label class="f">Bo‘y (dyuym)<input type="number" inputmode="decimal" step="any" id="tm-hin" value="${i}"></label>`}
  else hIn=`<label class="f">Bo‘y (sm)<input type="number" inputmode="decimal" step="any" id="tm-h" value="${r1(p.h)}"></label>`;
  $('tm-pin').innerHTML=`<label class="f">Yosh<input type="number" inputmode="decimal" id="tm-age" value="${p.age}" min="2" max="120"></label>${hIn}<label class="f">Vazn (${wU()})<input type="number" inputmode="decimal" step="any" id="tm-w" value="${r1(toW(p.w))}"></label>`;
  if(st.tab=='yog')rFatInputs()}
function readProfile(id,v){const p=st.p,x=pnum(v);if(!isFinite(x))return;
  if(id=='tm-age')p.age=Math.round(x);else if(id=='tm-w')p.w=fromW(x);else if(id=='tm-h')p.h=x;
  else if(id=='tm-hft'||id=='tm-hin'){const f=pnum($('tm-hft').value)||0,i=pnum($('tm-hin').value)||0;p.h=(f*12+i)*IN}}
const needP=()=>valid()?'':'<div class="err">Profildagi yosh, bo‘y va vaznni to‘g‘ri kiriting (bo‘y 50–260 sm, vazn 10–400 kg).</div>';

/* ---------- TMI ---------- */
function scaleSvg(val,min,max,segs,ticks){const W=600,H=66,x=v=>Math.min(W-2,Math.max(2,(v-min)/(max-min)*W));let s=`<svg viewBox="0 0 ${W} ${H}" class="tm-scale" role="img" aria-label="Shkala: ${num(val,1)}">`;
  let prev=min;segs.forEach(([to,c])=>{const a=x(prev),b=x(Math.min(to,max));s+=`<rect x="${a}" y="16" width="${Math.max(0,b-a)}" height="14" style="fill:${c}"/>`;prev=to});
  ticks.forEach(t=>{s+=`<text x="${x(t)}" y="58" text-anchor="middle" style="fill:var(--mut);font-size:18px">${num(t,t%1?1:0)}</text>`});
  const px=x(val);s+=`<path d="M${px-8} 2 L${px+8} 2 L${px} 14 Z" style="fill:var(--ink)"/><rect x="${px-1.5}" y="12" width="3" height="22" style="fill:var(--ink)"/></svg>`;return s}
function rTmi(){const o=$('tm-o-tmi');const n=needP();if(n){o.innerHTML=n;return}const p=st.p,b=bmi(p.w,p.h),c=bmiCat(b);const lo=wFor(18.5,p.h),hi=wFor(24.9,p.h);
  const diff=p.w>hi?p.w-hi:p.w<lo?lo-p.w:0;
  o.innerHTML=`${p.age<18?'<div class="err" style="margin-bottom:12px">18 yoshgacha bo‘lganlar uchun TMI yosh va jinsga mos persentil jadvallari (JSST) bo‘yicha baholanadi. Quyidagi kattalar toifalari bolalarga to‘g‘ri kelmaydi.</div>':''}
  <div class="grid"><div class="stat hi"><small>Tana massasi indeksi</small><b>${num(b,1)}</b><small>kg/m²</small></div>
   <div class="stat"><small>Toifa (JSST)</small><b style="color:${c.c}">${c.n}</b></div>
   <div class="stat"><small>Sog‘lom vazn oralig‘i</small><b>${num(toW(lo),1)}–${fW(hi)}</b><small>bo‘yingiz ${fH(p.h)} uchun</small></div>
   <div class="stat"><small>${diff?(p.w>hi?'Oraliqqa yetish uchun kamaytirish':'Oraliqqa yetish uchun qo‘shish'):'Holat'}</small><b>${diff?fW(diff):'Me’yorda'}</b>${diff?`<small>${num(diff/p.w*100,1)}% vazn</small>`:''}</div></div>
  <div style="margin-top:16px">${scaleSvg(b,14,42,[[18.5,'var(--info)'],[25,'var(--ok)'],[30,'var(--warn)'],[35,'var(--acc)'],[40,'var(--bad)'],[42,'var(--bad)']],[16,18.5,25,30,35,40])}</div>
  <h3>Qo‘shimcha ko‘rsatkichlar</h3>
  <div class="grid"><div class="stat"><small>TMI Prime (TMI/25)</small><b>${num(b/25,2)}</b></div><div class="stat"><small>Ponderal indeks</small><b>${num(p.w/Math.pow(p.h/100,3),1)}</b><small>kg/m³ (me’yor 11–15)</small></div><div class="stat"><small>TMI 22 dagi vazn</small><b>${fW(wFor(22,p.h))}</b></div></div>
  <h3>Toifalar jadvali (bo‘yingiz uchun)</h3>
  <div class="scroll"><table><tr><th>Toifa</th><th class="n">TMI</th><th class="n">Vazn</th></tr>${[[0,16,'<16'],[1,16,'16–17'],[2,17,'17–18,5'],[3,18.5,'18,5–24,9'],[4,25,'25–29,9'],[5,30,'30–34,9'],[6,35,'35–39,9'],[7,40,'≥ 40']].map(([i,lo2,lbl])=>{const hi2=BMIC[i][0];return`<tr class="${i==c.i?'sel':''}"><td><span class="dotc" style="background:${BMIC[i][2]}"></span> ${BMIC[i][1]}</td><td class="n">${lbl}</td><td class="n">${i==0?'< '+fW(wFor(16,p.h)):i==7?'≥ '+fW(wFor(40,p.h)):num(toW(wFor(lo2,p.h)),1)+'–'+fW(wFor(hi2,p.h)-(imp()?0.1*LB:0.1))}</td></tr>`}).join('')}</table></div>
  <p class="muted small">TMI mushak massasini hisobga olmaydi: sportchilar va kuchli mushakli odamlarda yuqori chiqishi, keksalarda esa yog‘ ulushini past ko‘rsatishi mumkin. Homiladorlikda qo‘llanmaydi. Aniqroq baho uchun bel aylanasi va yog‘ foizini ham ko‘ring.</p>`}

/* ---------- Kaloriya ---------- */
function fatPct(){const f=st.fat,p=st.p;const v=navy(p.sex,p.h,f.waist,f.neck,f.hip);return isFinite(v)&&v>1&&v<70?v:NaN}
function rKal(){const o=$('tm-o-kal');const n=needP();
  $$('#tm-act input',el).forEach(i=>i.checked=+i.value==st.act);$$('#tm-goal button',el).forEach(b=>b.classList.toggle('on',b.dataset.g==st.goal));$$('#tm-mac button',el).forEach(b=>b.classList.toggle('on',b.dataset.m==st.mac));
  $('tm-cus').hidden=st.mac!='cus';['p','f','c'].forEach(k=>{const i=$('tm-cus-'+k);if(document.activeElement!=i)i.value=st.cus[k]});$('tm-meals').value=st.meals;
  if(n){o.innerHTML=n;return}const p=st.p;const mf=mifflin(p.sex,p.w,p.h,p.age),hb=harris(p.sex,p.w,p.h,p.age);const fp=fatPct();const km=isFinite(fp)?katch(p.w*(1-fp/100)):NaN;
  const af=ACT[st.act][0],tdee=mf*af;const minK=p.sex=='f'?1200:1500;
  const gl=GOALS.find(g=>g[0]==st.goal)||GOALS[3];let target=tdee+goalKcal(gl[3]);const low=target<minK&&gl[3]<0;if(low)target=minK;
  const m=st.mac=='cus'?['Maxsus',st.cus.p,st.cus.f,st.cus.c]:MAC[st.mac];const sum=m[1]+m[2]+m[3];const g=macros(target,m[1],m[2],m[3]);
  o.innerHTML=`<div class="grid"><div class="stat"><small>Bazal almashinuv (Mifflin–St Jeor)</small><b>${num(mf,0)} kkal</b><small>tinch holatda sarf</small></div>
   <div class="stat"><small>Harris–Benedict (taqqoslash)</small><b>${num(hb,0)} kkal</b><small>farq ${num(hb-mf,0)} kkal</small></div>
   ${isFinite(km)?`<div class="stat"><small>Katch–McArdle (yog‘ foizi bo‘yicha)</small><b>${num(km,0)} kkal</b><small>yog‘ ${num(fp,1)}%</small></div>`:''}
   <div class="stat"><small>Kunlik sarf (TDEE)</small><b>${num(tdee,0)} kkal</b><small>× ${af} faollik koeffitsienti</small></div>
   <div class="stat hi"><small>Maqsad: ${gl[1].toLowerCase()}</small><b>${num(target,0)} kkal</b><small>${gl[3]?(gl[3]<0?'−':'+')+num(Math.abs(goalKcal(gl[3])),0)+' kkal/kun':'sarfga teng'}</small></div></div>
  ${low?`<p class="warn small">Hisoblangan miqdor xavfsiz minimumdan (${minK} kkal) past bo‘lgani uchun ${minK} kkal olindi. Sekinroq sur’atni tanlang yoki faollikni oshiring.</p>`:''}
  <h3>Barcha maqsadlar</h3><div class="scroll"><table><tr><th>Maqsad</th><th>Sur’at</th><th class="n">Kkal/kun</th></tr>${GOALS.map(x=>{const v=Math.max(x[3]<0?minK:0,tdee+goalKcal(x[3]));return`<tr class="${x[0]==st.goal?'sel':''}"><td>${x[1]}</td><td class="muted">${x[2]}</td><td class="n">${num(v,0)}</td></tr>`}).join('')}</table></div>
  <h3>Makronutrientlar — ${esc(m[0])}</h3>
  ${sum!=100?`<p class="bad small">Foizlar yig‘indisi ${sum}% — 100% bo‘lishi kerak.</p>`:`
  <div class="tm-stack" aria-hidden="true"><i style="width:${m[1]}%;background:var(--c2)"></i><i style="width:${m[2]}%;background:var(--c4)"></i><i style="width:${m[3]}%;background:var(--c3)"></i></div>
  <div class="grid" style="margin-top:12px">${[['Oqsil',g.p,m[1],4,'var(--c2)'],['Yog‘',g.f,m[2],9,'var(--c4)'],['Uglevod',g.c,m[3],4,'var(--c3)']].map(([nm,gr,pc,kc,c])=>`<div class="stat"><small><span class="dotc" style="background:${c}"></span> ${nm} · ${pc}%</small><b>${num(gr,0)} g</b><small>${num(gr*kc,0)} kkal · ${num(gr/p.w,1)} g/kg · ${st.meals} mahalda ${num(gr/st.meals,0)} g</small></div>`).join('')}</div>
  <p class="muted small">1 g oqsil va uglevod ≈ 4 kkal, 1 g yog‘ ≈ 9 kkal. Faol odamlar uchun oqsil odatda 1,2–2,0 g/kg tavsiya etiladi.</p>`}`}

/* ---------- Ideal vazn ---------- */
function rIdeal(){const o=$('tm-o-ideal');const n=needP();if(n){o.innerHTML=n;return}const p=st.p;const iv=ideal(p.sex,p.h);const lo=wFor(18.5,p.h),hi=wFor(24.9,p.h);
  const rows=[['Devine (1974)',iv.devine],['Robinson (1983)',iv.robinson],['Miller (1983)',iv.miller],['Hamwi (1964)',iv.hamwi],['TMI 22',wFor(22,p.h)]];
  const avg=rows.slice(0,4).reduce((a,r)=>a+r[1],0)/4;const all=rows.map(r=>r[1]).concat([lo,hi,p.w]);const mn=Math.min(...all)*0.9,mx=Math.max(...all)*1.05;const X=v=>(v-mn)/(mx-mn)*100;
  o.innerHTML=`<div class="grid"><div class="stat hi"><small>Formulalar o‘rtachasi</small><b>${fW(avg)}</b></div><div class="stat"><small>Sog‘lom TMI oralig‘i</small><b>${num(toW(lo),1)}–${fW(hi)}</b></div><div class="stat"><small>Hozirgi vazn</small><b>${fW(p.w)}</b><small>o‘rtachadan ${p.w>=avg?'+':'−'}${fW(Math.abs(p.w-avg))}</small></div></div>
  <div class="tm-ib" style="margin-top:18px">
   <div class="tm-ibr"><span>TMI 18,5–24,9</span><div class="tm-ibt"><i class="tm-rng" style="left:${X(lo)}%;width:${X(hi)-X(lo)}%"></i><b class="tm-cur" style="left:${X(p.w)}%"></b></div><span class="mono small">${num(toW(lo),0)}–${num(toW(hi),0)}</span></div>
   ${rows.map((r,i)=>`<div class="tm-ibr"><span>${r[0]}</span><div class="tm-ibt"><i style="width:${X(r[1])}%;background:${PAL[i+1]}"></i><b class="tm-cur" style="left:${X(p.w)}%"></b></div><span class="mono small">${fW(r[1])}</span></div>`).join('')}
  </div>
  <p class="muted tiny">Qora chiziq — hozirgi vazningiz (${fW(p.w)}).</p>
  <p class="muted small">Bu formulalar dastlab dori dozalarini hisoblash uchun ishlab chiqilgan va 152 sm (5 fut) dan baland kattalar uchun mo‘ljallangan${p.h<152?' — sizning bo‘yingizda natija aniq emas':''}. Ular tana tuzilishi va mushak massasini hisobga olmaydi, shuning uchun sog‘lom TMI oralig‘i asosiy mo‘ljal bo‘lib qoladi.</p>`}

/* ---------- Yog‘ foizi ---------- */
function rFatInputs(){const f=st.fat,u=lU();$('tm-fin').innerHTML=`<label class="f">Bel aylanasi (${u})<input type="number" inputmode="decimal" step="any" id="tm-fw" value="${r1(toL(f.waist))}"><span class="hint">erkaklar — kindik darajasida, ayollar — eng ingichka joyida</span></label>
  <label class="f">Bo‘yin aylanasi (${u})<input type="number" inputmode="decimal" step="any" id="tm-fn" value="${r1(toL(f.neck))}"><span class="hint">kekirdakdan pastroqda</span></label>
  ${st.p.sex=='f'?`<label class="f">Son (bo‘ksa) aylanasi (${u})<input type="number" inputmode="decimal" step="any" id="tm-fh" value="${r1(toL(f.hip))}"><span class="hint">eng keng joyida</span></label>`:''}`}
function rYog(){const o=$('tm-o-yog');const n=needP();if(n){o.innerHTML=n;return}const p=st.p,f=st.fat;const v=navy(p.sex,p.h,f.waist,f.neck,f.hip);
  const whtr=f.waist/p.h;const wc=whtr<0.4?['Juda past','var(--info)']:whtr<0.5?['Sog‘lom','var(--ok)']:whtr<0.6?['Oshgan xavf','var(--warn)']:['Yuqori xavf','var(--bad)'];
  const de=deurenberg(p.sex,bmi(p.w,p.h),p.age);
  if(!isFinite(v)||v<=1||v>=70){o.innerHTML=`<div class="err">O‘lchamlarni tekshiring: ${p.sex=='f'?'bel + son − bo‘yin':'bel − bo‘yin'} musbat bo‘lishi va natija real oraliqda chiqishi kerak.</div>`;return}
  const c=fatCat(p.sex,v),fm=p.w*v/100;const segs=FATC[p.sex=='f'?'f':'m'];
  o.innerHTML=`<div class="grid"><div class="stat hi"><small>Yog‘ foizi (AQSh harbiy-dengiz usuli)</small><b>${num(v,1)}%</b></div><div class="stat"><small>Toifa</small><b style="color:${c.c}">${c.n}</b></div>
   <div class="stat"><small>Yog‘ massasi</small><b>${fW(fm)}</b></div><div class="stat"><small>Yog‘siz massa</small><b>${fW(p.w-fm)}</b></div></div>
  <div style="margin-top:16px">${scaleSvg(v,2,45,segs.map((s,i)=>[i==segs.length-1?45:s[0],s[2]]),segs.slice(0,-1).map(s=>s[0]))}</div>
  <div class="grid" style="margin-top:12px"><div class="stat"><small>TMI bo‘yicha taxmin (Deurenberg)</small><b>${p.age>=18?num(de,1)+'%':'—'}</b><small>${p.age>=18?'taqqoslash uchun':'faqat kattalar uchun'}</small></div>
   <div class="stat"><small>Bel / bo‘y nisbati</small><b>${num(whtr,2)}</b><small style="color:${wc[1]}">${wc[0]} (me’yor &lt; 0,5)</small></div></div>
  <div class="scroll" style="margin-top:12px"><table><tr><th>Toifa (${p.sex=='f'?'ayollar':'erkaklar'})</th><th class="n">Yog‘ %</th></tr>${segs.map((s,i)=>`<tr class="${s[1]==c.n?'sel':''}"><td><span class="dotc" style="background:${s[2]}"></span> ${s[1]}</td><td class="n">${i==0?'< '+s[0]:i==segs.length-1?'≥ '+segs[i-1][0]:segs[i-1][0]+'–'+(s[0]-1)}</td></tr>`).join('')}</table></div>
  <p class="muted small">Usul ±3–4% aniqlikka ega. O‘lchovni ertalab, ovqatdan oldin, lentani tortmasdan, bir xil joyda 2–3 marta o‘lchab o‘rtachasini oling.</p>`}

/* ---------- Suv ---------- */
function rSuv(){const o=$('tm-o-suv');const w=st.wat;$('tm-wk').value=w.k;if(document.activeElement!=$('tm-wmin'))$('tm-wmin').value=w.min;$('tm-whot').checked=!!w.hot;$('tm-wgl').value=w.glass;
  const n=needP();if(n){o.innerHTML=n;return}const need=waterNeed(st.p.w,w.k,w.min,w.hot);const t=today();const drank=w.days[t]||0;const gl=w.glass;const tot=Math.max(1,Math.round(need/gl));const filled=Math.floor(drank/gl);const pc=Math.min(100,drank/need*100);
  const cup=(on,i)=>`<button type="button" class="tm-cup${on?' on':''}" data-cup="${i}" aria-label="${i+1}-stakan"><svg viewBox="0 0 24 30" aria-hidden="true"><path d="M3 3h18l-2.2 24H5.2z" style="fill:${on?'var(--info)':'none'};stroke:var(--info);stroke-width:2;stroke-linejoin:round;opacity:${on?1:.55}"/></svg></button>`;
  const last7=[];for(let i=6;i>=0;i--){const d=ds(addD(pd(t),-i));last7.push([d,w.days[d]||0])}const mx=Math.max(need,...last7.map(x=>x[1]));
  o.innerHTML=`<div class="grid"><div class="stat hi"><small>Kunlik suv ehtiyoji</small><b>${num(need/1000,1)} l</b><small>≈ ${tot} stakan (${gl} ml)</small></div>
   <div class="stat"><small>Bugun ichildi</small><b>${num(drank/1000,2)} l</b><small>${Math.round(pc)}% · ${drank>=need?'maqsad bajarildi!':'yana '+num((need-drank)/1000,2)+' l'}</small></div>
   <div class="stat"><small>Hisob</small><b class="small" style="font-size:15px">${num(st.p.w,1)} kg × ${w.k} ml${w.min>0?' + '+num(w.min/30*350,0)+' ml mashg‘ulot':''}${w.hot?' + 500 ml issiq':''}</b></div></div>
  <div class="track" style="margin:14px 0"><i style="width:${pc}%;background:var(--info)"></i></div>
  <div class="row"><button id="tm-wadd" type="button">+ 1 stakan (${gl} ml)</button><button class="ghost" data-wml="100" type="button">+100 ml</button><button class="ghost" data-wml="330" type="button">+330 ml</button><button class="ghost" data-wml="500" type="button">+500 ml</button><button class="ghost" id="tm-wundo" type="button" ${(w.last.d==t&&w.last.list.length)?'':'disabled'}>Bekor qilish</button><button class="danger sm" id="tm-wreset" type="button" ${drank?'':'disabled'}>Bugungini nolga</button></div>
  <div class="tm-cups">${Array.from({length:Math.max(tot,filled)},(_,i)=>cup(i<filled,i)).join('')}</div>
  <h3>So‘nggi 7 kun</h3><div class="bars">${last7.map(([d,v])=>`<div class="bar"><span>${HK[pd(d).getDay()].slice(0,3)}, ${fshort(pd(d))}</span><div><i style="width:${v/mx*100}%;background:${v>=need?'var(--ok)':'var(--info)'}"></i></div><span class="tiny muted">${num(v/1000,2)} l</span></div>`).join('')}</div>
  <p class="muted small">Ehtiyojga choy, sho‘rva, meva kabi ovqatdagi suyuqlik ham kiradi. Buyrak yoki yurak kasalliklarida suyuqlik miqdorini shifokor belgilaydi.</p>`}
function addWater(ml){const w=st.wat,t=today();w.days[t]=Math.max(0,(w.days[t]||0)+ml);if(w.last.d!=t)w.last={d:t,list:[]};w.last.list.push(ml);if(w.last.list.length>50)w.last.list.shift();
  const keys=Object.keys(w.days).sort();while(keys.length>400)delete w.days[keys.shift()];save();rSuv()}

/* ---------- Vazn jurnali ---------- */
const sorted=()=>st.wlog.slice().sort((a,b)=>a.d.localeCompare(b.d));
function chart(arr){if(arr.length<1)return'<div class="empty">Grafik uchun yozuv yo‘q.</div>';const W=600,H=230,L=44,R=12,T=14,B=30;
  const vals=arr.map(e=>toW(e.w));const tg=st.tgt>0?toW(st.tgt):null;let mn=Math.min(...vals,tg==null?Infinity:tg),mx=Math.max(...vals,tg==null?-Infinity:tg);if(mx-mn<2){mn-=1;mx+=1}const pdg=(mx-mn)*0.1;mn-=pdg;mx+=pdg;
  const d0=pd(arr[0].d),span=Math.max(1,dayDiff(d0,pd(arr[arr.length-1].d)));const X=e=>L+(arr.length==1?(W-L-R)/2:dayDiff(d0,pd(e.d))/span*(W-L-R)),Y=v=>T+(1-(v-mn)/(mx-mn))*(H-T-B);
  let s=`<svg viewBox="0 0 ${W} ${H}" class="tm-chart" role="img" aria-label="Vazn o‘zgarishi grafigi">`;
  for(let i=0;i<=4;i++){const v=mn+(mx-mn)*i/4,y=Y(v);s+=`<line x1="${L}" x2="${W-R}" y1="${y}" y2="${y}" style="stroke:var(--line)"/><text x="${L-6}" y="${y+4}" text-anchor="end" style="fill:var(--mut);font-size:12px">${num(v,1)}</text>`}
  if(tg!=null){const y=Y(tg);s+=`<line x1="${L}" x2="${W-R}" y1="${y}" y2="${y}" style="stroke:var(--ok);stroke-width:2;stroke-dasharray:6 5"/><text x="${W-R}" y="${y-5}" text-anchor="end" style="fill:var(--ok);font-size:12px">maqsad ${num(tg,1)}</text>`}
  s+=`<polyline points="${arr.map(e=>X(e).toFixed(1)+','+Y(toW(e.w)).toFixed(1)).join(' ')}" style="fill:none;stroke:var(--acc);stroke-width:2.5;stroke-linejoin:round"/>`;
  arr.forEach(e=>{s+=`<circle cx="${X(e).toFixed(1)}" cy="${Y(toW(e.w)).toFixed(1)}" r="4" style="fill:var(--card);stroke:var(--acc);stroke-width:2"><title>${esc(fdate(pd(e.d)))}: ${esc(fW(e.w))}${e.n?' — '+esc(e.n):''}</title></circle>`});
  s+=`<text x="${L}" y="${H-8}" style="fill:var(--mut);font-size:12px">${esc(fshort(d0))} ${d0.getFullYear()}</text><text x="${W-R}" y="${H-8}" text-anchor="end" style="fill:var(--mut);font-size:12px">${esc(fshort(pd(arr[arr.length-1].d)))} ${pd(arr[arr.length-1].d).getFullYear()}</text></svg>`;return s}
function rJur(){const o=$('tm-o-jur');$$('#tm-wr button',el).forEach(b=>b.classList.toggle('on',b.dataset.r==st.wr));$('tm-ju').textContent=wU();$('tm-tu').textContent=wU();
  if(document.activeElement!=$('tm-tgt'))$('tm-tgt').value=st.tgt>0?r1(toW(st.tgt)):'';
  const all=sorted();const t=today();const from=st.wr=='all'?'0000':ds(addD(pd(t),-(+st.wr)));const arr=all.filter(e=>e.d>=from);
  if(!all.length){o.innerHTML='<div class="empty">Hali yozuv yo‘q. Bugungi vazningizni kiriting.</div>';return}
  const first=all[0],last=all[all.length-1];const rec=all.filter(e=>dayDiff(pd(e.d),pd(last.d))<=30);const sl=trend(rec.length>=2?rec:all);const wk=sl*7;
  let eta='';if(st.tgt>0&&isFinite(sl)&&Math.abs(sl)>1e-4){const need=st.tgt-last.w;if(Math.abs(need)<0.05)eta='Maqsadga yetdingiz!';else if(need/sl>0){const dd=Math.round(need/sl);eta=dd<3650?'Shu sur’atda maqsadga taxminan '+fdate(addD(pd(last.d),dd))+' da yetasiz.':''}else eta='Hozirgi tendensiya maqsaddan uzoqlashmoqda.'}
  const ws=arr.map(e=>e.w);
  o.innerHTML=`<div class="grid"><div class="stat"><small>Boshlang‘ich</small><b>${fW(first.w)}</b><small>${esc(fdate(pd(first.d)))}</small></div><div class="stat hi"><small>Hozirgi</small><b>${fW(last.w)}</b><small>${esc(fdate(pd(last.d)))}</small></div>
   <div class="stat"><small>Umumiy o‘zgarish</small><b class="${last.w<first.w?'ok':last.w>first.w?'warn':''}">${last.w>first.w?'+':last.w<first.w?'−':''}${fW(Math.abs(last.w-first.w))}</b><small>${num(dayDiff(pd(first.d),pd(last.d)))} kunda</small></div>
   <div class="stat"><small>Haftalik tendensiya</small><b>${isFinite(wk)?(wk>0?'+':wk<0?'−':'')+fW(Math.abs(wk),2):'—'}</b><small>so‘nggi 30 kun bo‘yicha</small></div>
   ${st.tgt>0?`<div class="stat"><small>Maqsadgacha</small><b>${fW(Math.abs(last.w-st.tgt))}</b><small>maqsad ${fW(st.tgt)}</small></div>`:''}
   ${arr.length?`<div class="stat"><small>Davrdagi min / max</small><b>${num(toW(Math.min(...ws)),1)} / ${num(toW(Math.max(...ws)),1)}</b><small>${wU()}</small></div>`:''}</div>
  ${eta?`<p class="small">${esc(eta)}</p>`:''}
  <div class="box" style="margin-top:14px">${chart(arr)}</div>
  <h3>Yozuvlar (${all.length})</h3><div class="scroll"><table><tr><th>Sana</th><th class="n">Vazn</th><th class="n">O‘zgarish</th><th>Izoh</th><th></th></tr>${all.slice().reverse().map((e,i,a)=>{const prev=a[i+1];const df=prev?e.w-prev.w:null;
    return`<tr><td>${esc(fdate(pd(e.d)))}</td><td class="n"><b>${fW(e.w)}</b></td><td class="n ${df==null?'':df<0?'ok':df>0?'warn':''}">${df==null?'—':(df>0?'+':df<0?'−':'')+num(Math.abs(toW(df)),1)}</td><td class="small tm-note">${esc(e.n||'')}</td><td class="n"><button class="x" data-jed="${esc(e.id)}" aria-label="Tahrirlash"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round"/></svg></button><button class="x" data-jdel="${esc(e.id)}" aria-label="O‘chirish">×</button></td></tr>`}).join('')}</table></div>`}
function upsert(d,kg,note,id){let e=id?st.wlog.find(x=>x.id==id):st.wlog.find(x=>x.d==d);const upd=!!e;if(!e){e={id:uid()};st.wlog.push(e)}Object.assign(e,{d,w:Math.round(kg*100)/100,n:(note||'').slice(0,100)});
  const s=sorted();if(s[s.length-1]===e){st.p.w=e.w;rProfile()}save();return upd}
async function editEntry(e){const box=document.createElement('div');box.className='stack';box.innerHTML=`<label class="f">Sana<input type="date" id="tm-me-d" value="${esc(e.d)}" max="${today()}"></label><label class="f">Vazn (${wU()})<input type="number" inputmode="decimal" step="any" id="tm-me-w" value="${r1(toW(e.w))}"></label><label class="f">Izoh<input id="tm-me-n" value="${esc(e.n||'')}" maxlength="100" autocomplete="off"></label>`;
  const r=await modal('Yozuvni tahrirlash',box,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>({d:m.querySelector('#tm-me-d').value,w:pnum(m.querySelector('#tm-me-w').value),n:m.querySelector('#tm-me-n').value.trim()})}],{enter:true});
  if(!r)return;const kg=fromW(r.w);if(!/^\d{4}-\d{2}-\d{2}$/.test(r.d)||!(kg>=10&&kg<=400)){toast('Sana yoki vazn noto‘g‘ri');return}upsert(r.d,kg,r.n,e.id);rJur();toast('Saqlandi')}

/* ---------- umumiy ---------- */
function render(){({tmi:rTmi,kal:rKal,ideal:rIdeal,yog:rYog,suv:rSuv,jur:rJur})[st.tab]()}
function showTab(){$$('#tm-tabs button',el).forEach(b=>{b.classList.toggle('on',b.dataset.t==st.tab);b.setAttribute('aria-selected',b.dataset.t==st.tab)});TABS.forEach(([k])=>{$('tm-p-'+k).hidden=k!=st.tab});if(st.tab=='yog')rFatInputs();render()}

function css(){return`<style>
#tmi .tm-prof{display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px 16px;align-items:end;margin-bottom:16px}
#tmi #tm-pin,#tmi #tm-fin{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px}
#tmi #tm-fin{grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin-bottom:14px}
#tmi .tm-tabs{margin-bottom:16px}
#tmi .tm-scale{width:100%;height:auto;display:block}
#tmi .tm-chart{width:100%;height:auto;display:block}
#tmi .tm-acts{display:grid;gap:6px;margin-bottom:14px}
#tmi .tm-acts label{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--line);border-radius:10px;padding:10px 12px;cursor:pointer;min-height:44px}
#tmi .tm-acts label:has(input:checked){border-color:var(--acc);background:var(--accs)}
#tmi .tm-acts input{margin-top:3px}
#tmi .tm-stack{display:flex;height:16px;border-radius:8px;overflow:hidden;background:var(--soft2)}
#tmi .tm-stack i{display:block;height:100%}
#tmi .tm-ib{display:flex;flex-direction:column;gap:10px}
#tmi .tm-ibr{display:grid;grid-template-columns:150px minmax(0,1fr) 90px;gap:10px;align-items:center;font-size:14px}
#tmi .tm-ibr>span:last-child{text-align:right}
#tmi .tm-ibt{position:relative;height:16px;background:var(--soft);border-radius:8px}
#tmi .tm-ibt>i{position:absolute;top:0;left:0;bottom:0;display:block;border-radius:8px}
#tmi .tm-ibt>i.tm-rng{background:var(--ok);opacity:.45}
#tmi .tm-cur{position:absolute;top:-4px;bottom:-4px;width:3px;margin-left:-1.5px;background:var(--ink);border-radius:2px}
#tmi .tm-cups{display:flex;flex-wrap:wrap;gap:4px;margin:14px 0}
#tmi .tm-cup{background:transparent;padding:4px;min-height:44px;width:40px;border-radius:8px}
#tmi .tm-cup:hover{background:var(--soft)}
#tmi .tm-cup svg{width:24px;height:30px;display:block;margin:auto}
#tmi .tm-note{max-width:220px;overflow-wrap:anywhere}
#tmi .tm-disc{margin-top:26px;border-left:4px solid var(--warn);background:var(--soft);border-radius:8px;padding:12px 14px;font-size:14px;color:var(--mut)}
#tmi .tm-jf{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;align-items:end;margin-bottom:12px}
@media(max-width:600px){#tmi .tm-prof{grid-template-columns:minmax(0,1fr)}#tmi .tm-ibr{grid-template-columns:96px minmax(0,1fr) 70px;font-size:13px}}
</style>`}

function init(root){el=root;st=load();const t=today();
  el.innerHTML=css()+`<div class="head"><div><h2>Salomatlik kalkulyatori</h2><p class="sub">TMI, kaloriya, ideal vazn, yog‘ foizi, suv va vazn jurnali — bitta profil asosida.</p></div><div class="seg" id="tm-units" role="group" aria-label="O‘lchov birliklari"><button type="button" data-u="met">kg / sm</button><button type="button" data-u="imp">lb / ft</button></div></div>
  <div class="box tm-prof"><div class="f"><span class="small muted">Jins</span><div class="seg" id="tm-sex" role="group" aria-label="Jins"><button type="button" data-s="m">Erkak</button><button type="button" data-s="f">Ayol</button></div></div><div id="tm-pin"></div></div>
  <div class="seg tm-tabs" id="tm-tabs" role="tablist">${TABS.map(([k,n])=>`<button type="button" role="tab" data-t="${k}">${n}</button>`).join('')}</div>
  <div id="tm-p-tmi" role="tabpanel"><div id="tm-o-tmi"></div></div>
  <div id="tm-p-kal" role="tabpanel" hidden>
   <b>Faollik darajasi</b><div class="tm-acts" id="tm-act" style="margin-top:8px">${ACT.map((a,i)=>`<label><input type="radio" name="tm-act" value="${i}"><span><b>${a[1]}</b> <span class="muted small">× ${a[0]}</span><br><span class="small muted">${a[2]}</span></span></label>`).join('')}</div>
   <b>Maqsad</b><div class="chips" id="tm-goal" style="margin:8px 0 14px">${GOALS.map(g=>`<button class="chip" type="button" data-g="${g[0]}">${g[1]} <span class="muted tiny">${g[2]}</span></button>`).join('')}</div>
   <b>Makro taqsimot</b><div class="chips" id="tm-mac" style="margin:8px 0">${Object.entries(MAC).map(([k,m])=>`<button class="chip" type="button" data-m="${k}">${m[0]}${k=='cus'?'':` <span class="muted tiny">${m[1]}/${m[2]}/${m[3]}</span>`}</button>`).join('')}</div>
   <div class="row" id="tm-cus" hidden><label class="f" style="flex:1 1 90px">Oqsil %<input type="number" inputmode="decimal" id="tm-cus-p" data-c="p" min="0" max="100"></label><label class="f" style="flex:1 1 90px">Yog‘ %<input type="number" inputmode="decimal" id="tm-cus-f" data-c="f" min="0" max="100"></label><label class="f" style="flex:1 1 90px">Uglevod %<input type="number" inputmode="decimal" id="tm-cus-c" data-c="c" min="0" max="100"></label></div>
   <div class="row" style="margin:8px 0 14px"><label class="f" style="flex:0 1 200px">Kuniga ovqatlanish<select id="tm-meals">${[2,3,4,5,6].map(n=>`<option value="${n}">${n} mahal</option>`).join('')}</select></label></div>
   <div id="tm-o-kal"></div></div>
  <div id="tm-p-ideal" role="tabpanel" hidden><div id="tm-o-ideal"></div></div>
  <div id="tm-p-yog" role="tabpanel" hidden><div id="tm-fin"></div><div id="tm-o-yog"></div></div>
  <div id="tm-p-suv" role="tabpanel" hidden>
   <div class="row" style="margin-bottom:14px"><label class="f" style="flex:1 1 150px">Har kg uchun<select id="tm-wk">${[30,33,35,40].map(k=>`<option value="${k}">${k} ml</option>`).join('')}</select></label><label class="f" style="flex:1 1 150px">Mashg‘ulot (daqiqa/kun)<input type="number" inputmode="decimal" id="tm-wmin" min="0" max="600"></label><label class="f" style="flex:1 1 150px">Stakan hajmi<select id="tm-wgl">${[150,200,250,300,330,500].map(k=>`<option value="${k}">${k} ml</option>`).join('')}</select></label><label class="ck"><input type="checkbox" id="tm-whot">Issiq havo / ko‘p terlash</label></div>
   <div id="tm-o-suv"></div></div>
  <div id="tm-p-jur" role="tabpanel" hidden>
   <div class="tm-jf"><label class="f">Sana<input type="date" id="tm-jd" value="${t}" max="${t}"></label><label class="f">Vazn (<span id="tm-ju"></span>)<input type="number" inputmode="decimal" step="any" id="tm-jw" placeholder="${r1(toW(st.p.w))}"></label><label class="f">Izoh (ixtiyoriy)<input id="tm-jn" maxlength="100" autocomplete="off"></label><button id="tm-jadd" type="button">Yozish</button></div>
   <div class="row" style="margin-bottom:14px"><label class="f" style="flex:0 1 180px">Maqsad vazn (<span id="tm-tu"></span>)<input type="number" inputmode="decimal" step="any" id="tm-tgt"></label><div class="seg" id="tm-wr" role="group" aria-label="Davr" style="align-self:flex-end"><button type="button" data-r="30">30 kun</button><button type="button" data-r="90">90 kun</button><button type="button" data-r="365">1 yil</button><button type="button" data-r="all">Hammasi</button></div></div>
   <div id="tm-o-jur"></div></div>
  <div class="tm-disc"><b>Eslatma:</b> natijalar umumiy ma’lumot uchun, shifokor maslahati o‘rnini bosmaydi. Sog‘lig‘ingiz bo‘yicha qaror qabul qilishdan oldin mutaxassis bilan maslahatlashing.</div>`;
  rProfile();showTab();

  el.addEventListener('input',e=>{const tg=e.target,id=tg.id;
    if(['tm-age','tm-w','tm-h','tm-hft','tm-hin'].includes(id)){readProfile(id,tg.value);save();render();return}
    if(id=='tm-fw'||id=='tm-fn'||id=='tm-fh'){const v=pnum(tg.value);if(v>0){st.fat[{'tm-fw':'waist','tm-fn':'neck','tm-fh':'hip'}[id]]=fromL(v);save();rYog()}return}
    if(tg.dataset.c){const v=pnum(tg.value);if(isFinite(v)&&v>=0){st.cus[tg.dataset.c]=v;save();rKal()}return}
    if(id=='tm-wmin'){const v=pnum(tg.value);st.wat.min=isFinite(v)&&v>=0?v:0;save();rSuv();return}
    if(id=='tm-tgt'){const v=pnum(tg.value);st.tgt=isFinite(v)&&v>0?fromW(v):0;save();rJur()}});
  el.addEventListener('change',e=>{const tg=e.target,id=tg.id;
    if(tg.name=='tm-act'){st.act=+tg.value;save();rKal()}else if(id=='tm-meals'){st.meals=+tg.value;save();rKal()}
    else if(id=='tm-wk'){st.wat.k=+tg.value;save();rSuv()}else if(id=='tm-wgl'){st.wat.glass=+tg.value;save();rSuv()}else if(id=='tm-whot'){st.wat.hot=tg.checked;save();rSuv()}
    else if(['tm-age','tm-w','tm-h','tm-hft','tm-hin'].includes(id)&&!valid())toast('Profil qiymatlarini tekshiring')});
  el.addEventListener('keydown',e=>{if(e.key=='Enter'&&['tm-jw','tm-jn','tm-jd'].includes(e.target.id)){e.preventDefault();$('tm-jadd').click()}});
  el.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||!el.contains(b))return;const D=b.dataset,id=b.id;
    if(D.t&&b.closest('#tm-tabs')){st.tab=D.t;save();showTab()}
    else if(D.u){if(st.u!=D.u){st.u=D.u;save();rProfile();showTab()}}
    else if(D.s&&b.closest('#tm-sex')){st.p.sex=D.s;save();rProfile();render()}
    else if(D.g){st.goal=D.g;save();rKal()}else if(D.m&&b.closest('#tm-mac')){st.mac=D.m;save();rKal()}
    else if(id=='tm-wadd'){addWater(st.wat.glass)}else if(D.wml){addWater(+D.wml)}
    else if(D.cup!=null){const i=+D.cup,t=today(),gl=st.wat.glass,cur=st.wat.days[t]||0,filled=Math.floor(cur/gl);addWater(i<filled?-(cur-i*gl):(i+1)*gl-cur)}
    else if(id=='tm-wundo'){const w=st.wat,t=today();if(w.last.d==t&&w.last.list.length){const ml=w.last.list.pop();w.days[t]=Math.max(0,(w.days[t]||0)-ml);save();rSuv();toast(`${ml>0?'−':'+'}${Math.abs(ml)} ml bekor qilindi`)}}
    else if(id=='tm-wreset'){const t=today(),old=st.wat.days[t]||0,ol=st.wat.last;st.wat.days[t]=0;st.wat.last={d:t,list:[]};save();rSuv();toast('Bugungi suv nolga tushirildi',{undo(){st.wat.days[t]=old;st.wat.last=ol;save();if(st.tab=='suv')rSuv()}})}
    else if(D.r&&b.closest('#tm-wr')){st.wr=D.r;save();rJur()}
    else if(id=='tm-jadd'){const d=$('tm-jd').value,w=fromW(pnum($('tm-jw').value));if(!/^\d{4}-\d{2}-\d{2}$/.test(d)){toast('Sanani kiriting');return}if(!(w>=10&&w<=400)){toast('Vaznni to‘g‘ri kiriting');$('tm-jw').focus();return}
      const upd=upsert(d,w,$('tm-jn').value.trim());$('tm-jw').value='';$('tm-jn').value='';$('tm-jw').placeholder=r1(toW(st.p.w));rJur();toast(upd?'Shu sanadagi yozuv yangilandi':'Yozildi')}
    else if(D.jed){const en=st.wlog.find(x=>x.id==D.jed);if(en)editEntry(en)}
    else if(D.jdel){const i=st.wlog.findIndex(x=>x.id==D.jdel);if(i<0)return;const[it]=st.wlog.splice(i,1);save();rJur();toast('Yozuv o‘chirildi',{undo(){st.wlog.splice(i,0,it);save();if(st.tab=='jur')rJur()}})}
  });
}

FI.app('tmi',{init,
  onShow(){if(st)render()},
  summary(){const s=st||S.get(KEY,null);let w,h;if(s&&s.p){w=s.p.w;h=s.p.h}else{const v1=S.get('bmi',null);if(Array.isArray(v1)){w=pnum(v1[0]);h=pnum(v1[1]);if(h<3)h*=100}}
    if(!(w>0&&h>0))return{value:'—',label:'bo‘y va vaznni kiriting'};const b=bmi(w,h);return{value:'TMI '+num(b,1),label:bmiCat(b).n.toLowerCase()}},
  _t:{bmi,bmiCat,wFor,mifflin,harris,katch,ideal,navy,fatCat,deurenberg,waterNeed,goalKcal,macros,trend}});
})();
