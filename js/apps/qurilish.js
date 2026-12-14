/* ====== Qurilish kalkulyatori ====== */
(function(){'use strict';
const {S,$,$$,esc,num,som,pnum,uid,fdate,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const K='qurilish';
const clone=o=>JSON.parse(JSON.stringify(o));
const P=x=>{const v=pnum(x);return isNaN(v)?0:v};/* bo‘sh yoki xato → 0 */
const pos=x=>Math.max(0,P(x));
const ceil=x=>Math.ceil(x-1e-9);
const n0=x=>num(Math.round(x)),n1=x=>num(x,1),n2=x=>num(x,2),n3=x=>num(x,3);
const ok=x=>isFinite(x)&&!isNaN(x);

/* =================== HISOB-KITOB (sof funksiyalar) =================== */
/* --- yer maydoni --- */
const AREA_U=[['m2','m²',1],['sotix','sotix',100],['ar','ar',100],['ga','gektar',10000],['km2','km²',1e6],['akr','akr',4046.8564224],['kvfut','kv. fut',0.09290304]];
const toM2=(v,u)=>P(v)*((AREA_U.find(x=>x[0]==u)||AREA_U[0])[2]);
const fromM2=(m2,u)=>m2/((AREA_U.find(x=>x[0]==u)||AREA_U[0])[2]);
function heron(a,b,c){a=pos(a);b=pos(b);c=pos(c);const s=(a+b+c)/2;const q=s*(s-a)*(s-b)*(s-c);return q>1e-12?Math.sqrt(q):NaN}
const SHAPES=[['rect','To‘g‘ri to‘rtburchak'],['trap','Trapetsiya'],['tri3','Uchburchak (3 tomon)'],['trih','Uchburchak (asos × balandlik)'],['quad','Noto‘g‘ri to‘rtburchak (+ diagonal)'],['quad4','To‘rt tomon (diagonalsiz, taxminiy)'],['circ','Doira']];
function shapeArea(sh,v){const a=pos(v.a),b=pos(v.b),c=pos(v.c),d=pos(v.d),e=pos(v.e),h=pos(v.h),r=pos(v.r);
 switch(sh){
  case 'rect':return{A:a*b,P:2*(a+b)};
  case 'trap':return{A:(a+b)/2*h,P:NaN};
  case 'tri3':{const A=heron(a,b,c);return{A,P:a+b+c,err:ok(A)?'':'Bunday uchburchak bo‘lmaydi: har bir tomon qolgan ikkitasining yig‘indisidan kichik bo‘lishi kerak.'}}
  case 'trih':return{A:a*h/2,P:NaN};
  case 'quad':{const A1=heron(a,b,e),A2=heron(c,d,e);const A=A1+A2;return{A,P:a+b+c+d,err:ok(A)?'':'Tomonlar va diagonal mos emas: diagonal bilan hosil bo‘lgan ikkala uchburchak ham mavjud bo‘lishi kerak.'}}
  case 'quad4':{const s=(a+b+c+d)/2;const q=(s-a)*(s-b)*(s-c)*(s-d);const A=q>0?Math.sqrt(q):NaN;return{A,P:a+b+c+d,err:ok(A)?'':'Bunday to‘rtburchak bo‘lmaydi: eng uzun tomon qolganlari yig‘indisidan kichik bo‘lishi kerak.',approx:true}}
  case 'circ':return{A:Math.PI*r*r,P:2*Math.PI*r};
  default:return{A:NaN,P:NaN}}}
/* --- g‘isht --- */
const BRICKS=[['std','Oddiy g‘isht 250×120×65',250,120,65,3.5],['qal','Qalinlashgan (bir yarim) 250×120×88',250,120,88,4.2],['qosh','Qo‘sh g‘isht 250×120×138',250,120,138,7],['gov','G‘ovak blok (shlakoblok) 390×190×188',390,190,188,17],['gaz','Gazoblok 600×300×200',600,300,200,22],['own','O‘zim kiritaman',250,120,65,3.5]];
const RATIOS=[['1:3','1 : 3 (mustahkam)',490,1.05],['1:4','1 : 4 (odatiy)',380,1.1],['1:5','1 : 5',310,1.12],['1:6','1 : 6 (ichki devor)',260,1.15]];
const openArea=list=>(list||[]).reduce((s,o)=>s+pos(o.w)*pos(o.h)*pos(o.k),0);
function brick(v){const L=pos(v.L),H=pos(v.H),l=pos(v.l),w=pos(v.w),h=pos(v.h),j=pos(v.j),n=pos(v.n)||1,waste=pos(v.waste);
 const gross=L*H,oA=openArea(v.open),net=Math.max(0,gross-oA);
 const t=n*2*(w+j)-j;/* devor qalinligi, mm: 0,5 → 120; 1 → 250; 1,5 → 380; 2 → 510 */
 const face=(l+j)*(h+j)/1e6;/* bitta g‘ishtning yuzi chok bilan, m² */
 const perM2=face>0&&w+j>0?(t+j)/(w+j)/face:NaN;
 const vol=net*t/1000;const count0=net*perM2;const count=ceil(count0*(1+waste/100));
 const bvol=l*w*h/1e9;const mortar=Math.max(0,vol-count0*bvol);
 const R=RATIOS.find(x=>x[0]==v.ratio)||RATIOS[1];const cemKg=mortar*R[2];const bags=ceil(cemKg/50);const sand=mortar*R[3];
 const rows=h+j>0?ceil(H*1000/(h+j)):0;const perM3=vol>0?count0/vol:NaN;
 return{gross,oA,net,t,perM2,perM3,vol,count0,count,mortar,cemKg,bags,sand,rows,weight:count*pos(v.kg)/1000}}
/* --- beton --- */
const MIX={M100:[220,860,1080,190,'1 : 3,9 : 4,9'],M150:[250,830,1080,190,'1 : 3,3 : 4,3'],M200:[290,790,1080,185,'1 : 2,7 : 3,7'],M250:[330,750,1080,185,'1 : 2,3 : 3,3'],M300:[370,710,1080,180,'1 : 1,9 : 2,9'],M350:[410,670,1080,180,'1 : 1,6 : 2,6']};
const BTYPES=[['lenta','Lenta poydevor'],['plita','Plita / pol (styajka)'],['ustun','Ustunlar'],['hajm','Hajmni o‘zim bilaman']];
function betonVol(v){const t=v.type;
 if(t=='lenta'){const x=v.lenta||{};return pos(x.L)*pos(x.w)*pos(x.h)}
 if(t=='plita'){const x=v.plita||{};return pos(x.L)*pos(x.W)*pos(x.T)}
 if(t=='ustun'){const x=v.ustun||{};const s=x.sh=='dum'?Math.PI*Math.pow(pos(x.d)/2,2):pos(x.a)*pos(x.b);return pos(x.k)*s*pos(x.H)}
 return pos(v.vol)}
function beton(v){const V0=betonVol(v),V=V0*(1+pos(v.zap)/100);const m=MIX[v.mark]||MIX.M200;
 const cem=V*m[0],sandKg=V*m[1],gravKg=V*m[2],water=V*m[3];const bags=ceil(cem/50);
 const perBag={sand:m[1]/m[0]*50,grav:m[2]/m[0]*50,water:m[3]/m[0]*50};
 return{V0,V,cem,bags,sandKg,sand:sandKg/1600,gravKg,grav:gravKg/1450,water,perBag,ratio:m[4],
  bucket:{sand:perBag.sand/15,grav:perBag.grav/14.5}}}/* 10 litrlik chelak: qum ≈ 15 kg, shag‘al ≈ 14,5 kg */
/* --- kafel --- */
const LAYS=[['str','To‘g‘ri',10],['ofs','Siljitib (g‘isht kabi)',12],['dia','Diagonal',15]];
function surfArea(v){const L=pos(v.L),W=pos(v.W),H=pos(v.H);
 if(v.sur=='pol')return{A:L*W,base:L*W,oA:0};
 if(v.sur=='devor'){const base=2*(L+W)*H;const oA=pos(v.oA);return{A:Math.max(0,base-oA),base,oA}}
 return{A:pos(v.A),base:pos(v.A),oA:0}}
function kafel(v){const s=surfArea(v);const a=pos(v.a)/100,b=pos(v.b)/100,g=pos(v.g)/1000;const ta=a*b;
 const Aw=s.A*(1+pos(v.waste)/100);const tiles=ta>0?ceil(s.A*(1+pos(v.waste)/100)/((a+g)*(b+g))):0;
 const m2box=pos(v.box);const pcsBox=ta>0&&m2box>0?Math.max(1,Math.round(m2box/ta)):0;const boxes=pcsBox?ceil(tiles/pcsBox):(m2box>0?ceil(Aw/m2box):0);
 const bought=boxes*(pcsBox?pcsBox*ta:m2box);
 const glueKg=s.A*pos(v.glue);const glueBags=ceil(glueKg/(pos(v.gbag)||25));
 const A_=pos(v.a)*10,B_=pos(v.b)*10;/* mm */const groutPerM2=A_>0&&B_>0?(A_+B_)/(A_*B_)*pos(v.depth)*pos(v.g)*1.6:0;const groutKg=groutPerM2*s.A*1.1;const groutBags=ceil(groutKg/2);
 return{A:s.A,base:s.base,oA:s.oA,Aw,tiles,pcsBox,boxes,bought,glueKg,glueBags,groutPerM2,groutKg,groutBags}}
/* --- bo‘yoq --- */
function boyoq(v){const L=pos(v.L),W=pos(v.W),H=pos(v.H);let walls,ceilA=0;
 if(v.mode=='xona'){walls=2*(L+W)*H;if(v.ceil)ceilA=L*W}else walls=pos(v.A);
 const oA=pos(v.win&&v.win.k)*pos(v.win&&v.win.w)*pos(v.win&&v.win.h)+pos(v.door&&v.door.k)*pos(v.door&&v.door.w)*pos(v.door&&v.door.h);
 const net=Math.max(0,walls-oA)+ceilA;const cov=pos(v.cov);const litres=cov>0?net*pos(v.coats)/cov*(1+pos(v.waste)/100):0;
 const can=pos(v.can);const cans=can>0?ceil(litres/can):0;const left=cans*can-litres;
 const primer=v.primer&&pos(v.pcov)>0?net/pos(v.pcov)*1.05:0;
 return{walls,ceilA,oA,net,litres,cans,left,primer}}
/* --- oboy --- */
function oboy(v){const P_=v.useP?pos(v.P):2*(pos(v.L)+pos(v.W));const H=pos(v.H),rw=pos(v.rw),rl=pos(v.rl),R=pos(v.R)/100,al=pos(v.allow)/100;
 const width=Math.max(0,P_-pos(v.ow));let strip=H+al;if(R>0)strip=ceil(strip/R)*R+(v.off?R/2:0);
 const strips=rw>0?ceil(width/rw):0;const perRoll=strip>0?Math.floor(rl/strip+1e-9):0;const rolls=perRoll>0?ceil(strips/perRoll):NaN;
 const glue=ok(rolls)&&pos(v.glue)>0?ceil(rolls/pos(v.glue)):0;const waste=ok(rolls)&&rolls>0?1-(width*H)/(rolls*rw*rl):NaN;
 return{P:P_,width,strip,strips,perRoll,rolls,glue,waste,area:width*H}}
/* --- laminat va linoleum --- */
function laminat(v){const A=v.useA?pos(v.A):pos(v.L)*pos(v.W);const per=v.useA?NaN:2*(pos(v.L)+pos(v.W));
 const Aw=A*(1+pos(v.waste)/100);const packs=pos(v.pack)>0?ceil(Aw/pos(v.pack)):0;const plLen=ok(per)?Math.max(0,per-pos(v.door)):0;const plinth=pos(v.plp)>0?ceil(plLen*1.05/pos(v.plp)):0;
 return{A,per,Aw,packs,bought:packs*pos(v.pack),plLen,plinth,under:A*1.05}}
function linoleum(v){const L=pos(v.L),W=pos(v.W),rw=pos(v.lw),al=pos(v.lallow);if(!(L>0&&W>0&&rw>0))return{ok:false};
 const opt=(len,wid)=>{const n=ceil((wid+al)/rw);const run=n*(len+al);return{n,run,m2:run*rw,len:len+al}};
 const a=opt(L,W),b=opt(W,L);const best=a.m2<=b.m2?Object.assign({dir:'uzunasiga'},a):Object.assign({dir:'eniga'},b);
 const room=L*W;return Object.assign(best,{ok:true,room,waste:1-room/best.m2,seam:best.n>1})}
/* --- smeta --- */
function smetaTot(sm){const mat=(sm.items||[]).reduce((s,i)=>s+pos(i.q)*pos(i.p),0);const labor=mat*pos(sm.labor)/100;const cont=(mat+labor)*pos(sm.cont)/100;const trans=pos(sm.trans);return{mat,labor,cont,trans,total:mat+labor+cont+trans}}

/* =================== MA’LUMOT =================== */
function base(){return{v:1,ui:{tab:'gisht'},
 yer:{val:6,u:'sotix',sh:'rect',a:30,b:20,c:28,d:22,e:36,h:15,r:10,price:0},
 gisht:{L:10,H:3,open:[{n:'Deraza',w:1.5,h:1.5,k:2},{n:'Eshik',w:1,h:2.1,k:1}],pre:'std',l:250,w:120,h:65,kg:3.5,j:10,n:1,waste:5,ratio:'1:4',pb:1300,pc:62000,ps:180000},
 beton:{type:'lenta',lenta:{L:40,w:.4,h:.8},plita:{L:6,W:5,T:.15},ustun:{k:8,sh:'kv',a:.3,b:.3,d:.3,H:3},vol:1,mark:'M200',zap:5,buy:'oz',pc:62000,ps:180000,pg:200000,pm:950000},
 kafel:{sur:'pol',L:4,W:3,H:2.7,A:12,oA:1.9,a:60,b:60,g:2,lay:'str',waste:10,box:1.44,glue:5,gbag:25,depth:9,p:120000,pglue:65000,pgr:35000},
 boyoq:{mode:'xona',L:5,W:4,H:2.7,A:40,ceil:true,win:{k:2,w:1.5,h:1.5},door:{k:1,w:.9,h:2.1},coats:2,cov:10,can:2.7,waste:5,primer:true,pcov:8,pp:180000,ppr:30000},
 oboy:{useP:false,L:5,W:4,P:18,H:2.7,rw:.53,rl:10.05,R:0,off:false,allow:10,ow:0,glue:5,p:120000,pg:45000},
 laminat:{mode:'lam',useA:false,L:5,W:4,A:20,lay:'str',waste:7,pack:2.131,door:.9,plp:2.5,p:250000,ppl:35000,pu:15000,lw:3,lallow:.1,plin:85000},
 smeta:{items:[],labor:0,cont:5,trans:0}}}
function seed(){const s=base();s.smeta.items=[...LINES.gisht(s),...LINES.beton(s)].map(x=>Object.assign({id:uid()},x));s.smeta.trans=150000;return s}
function fix(s){const b=base();if(!s||typeof s!='object')return seed();
 Object.keys(b).forEach(k=>{if(k=='v')return;if(b[k]&&typeof b[k]=='object'&&!Array.isArray(b[k]))s[k]=Object.assign(clone(b[k]),s[k]&&typeof s[k]=='object'?s[k]:{})});
 ['lenta','plita','ustun'].forEach(k=>{s.beton[k]=Object.assign(clone(b.beton[k]),s.beton[k]||{})});['win','door'].forEach(k=>{s.boyoq[k]=Object.assign(clone(b.boyoq[k]),s.boyoq[k]||{})});
 if(!Array.isArray(s.gisht.open))s.gisht.open=[];if(!Array.isArray(s.smeta.items))s.smeta.items=[];if(!TABS.some(t=>t[0]==s.ui.tab))s.ui.tab='gisht';return s}
function load(){const s=S.get(K,null);return s&&s.v?fix(s):seed()}

/* --- smeta qatorlari (har bo‘limdan) --- */
const LINES={
 gisht:s=>{const v=s.gisht,r=brick(v);const nm=(BRICKS.find(x=>x[0]==v.pre)||BRICKS[0])[1].replace(/\s\d.*$/,'');return[{n:nm+` (${v.l}×${v.w}×${v.h})`,q:r.count,u:'dona',p:pos(v.pb),src:'gisht'},{n:'Sement (qorishma uchun)',q:r.bags,u:'qop',p:pos(v.pc),src:'gisht'},{n:'Qum (qorishma uchun)',q:+r.sand.toFixed(2),u:'m³',p:pos(v.ps),src:'gisht'}]},
 beton:s=>{const v=s.beton,r=beton(v);if(v.buy=='tayyor')return[{n:`Tayyor beton ${v.mark}`,q:+r.V.toFixed(2),u:'m³',p:pos(v.pm),src:'beton'}];return[{n:`Sement (beton ${v.mark})`,q:r.bags,u:'qop',p:pos(v.pc),src:'beton'},{n:'Qum (beton uchun)',q:+r.sand.toFixed(2),u:'m³',p:pos(v.ps),src:'beton'},{n:'Shag‘al',q:+r.grav.toFixed(2),u:'m³',p:pos(v.pg),src:'beton'}]},
 kafel:s=>{const v=s.kafel,r=kafel(v);return[{n:`Kafel ${v.a}×${v.b} sm (${r.boxes} quti)`,q:+r.bought.toFixed(2),u:'m²',p:pos(v.p),src:'kafel'},{n:'Plitka yelimi',q:r.glueBags,u:'qop',p:pos(v.pglue),src:'kafel'},{n:'Zatirka (choklar uchun)',q:r.groutBags,u:'qop',p:pos(v.pgr),src:'kafel'}]},
 boyoq:s=>{const v=s.boyoq,r=boyoq(v);const a=[{n:`Bo‘yoq (${num(pos(v.can),1)} l banka)`,q:r.cans,u:'banka',p:pos(v.pp),src:'boyoq'}];if(v.primer)a.push({n:'Gruntovka',q:ceil(r.primer),u:'litr',p:pos(v.ppr),src:'boyoq'});return a},
 oboy:s=>{const v=s.oboy,r=oboy(v);return[{n:`Oboy ${num(pos(v.rw),2)}×${num(pos(v.rl),2)} m`,q:ok(r.rolls)?r.rolls:0,u:'rulon',p:pos(v.p),src:'oboy'},{n:'Oboy yelimi',q:r.glue,u:'quti',p:pos(v.pg),src:'oboy'}]},
 laminat:s=>{const v=s.laminat;if(v.mode=='lin'){const r=linoleum(v);return r.ok?[{n:`Linoleum (eni ${num(pos(v.lw),1)} m, ${n2(r.run)} m)`,q:+r.m2.toFixed(2),u:'m²',p:pos(v.plin),src:'laminat'}]:[]}
  const r=laminat(v);return[{n:'Laminat',q:r.packs,u:'qadoq',p:pos(v.p),src:'laminat'},{n:`Plintus (${num(pos(v.plp),1)} m)`,q:r.plinth,u:'dona',p:pos(v.ppl),src:'laminat'},{n:'Podlojka',q:+r.under.toFixed(1),u:'m²',p:pos(v.pu),src:'laminat'}]}};

/* =================== UI =================== */
const TABS=[['yer','Yer maydoni'],['gisht','G‘isht'],['beton','Beton'],['kafel','Kafel'],['boyoq','Bo‘yoq'],['oboy','Oboy'],['laminat','Laminat / linoleum'],['smeta','Smeta']];
const CSS=`<style>
#qurilish .qu-tabs{margin-bottom:16px}
#qurilish .qu-cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:22px;align-items:start}
#qurilish .qu-res{position:sticky;top:12px}
#qurilish .qu-fs{border:1px solid var(--line);border-radius:var(--r);padding:10px 14px 14px;margin:0 0 12px}
#qurilish .qu-fs legend{font-weight:600;padding:0 6px;font-size:15px}
#qurilish .qu-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px}
#qurilish .qu-in{position:relative;display:block}
#qurilish .qu-in input{padding-right:52px}
#qurilish .qu-in i{position:absolute;right:10px;top:50%;transform:translateY(-50%);font-style:normal;color:var(--mut);font-size:13px;pointer-events:none}
#qurilish .qu-op{display:grid;grid-template-columns:minmax(0,1.3fr) repeat(3,minmax(0,1fr)) 40px;gap:6px;align-items:end;margin-bottom:6px}
#qurilish .qu-op input{min-height:40px!important;padding:6px 8px!important;font-size:15px}
#qurilish .qu-op .muted{font-size:12px}
#qurilish .qu-big{background:var(--ink);color:var(--bg);border-radius:16px;padding:16px 18px;margin-bottom:12px}
#qurilish .qu-big small{color:light-dark(#b8bcc2,#5b6068);font-size:14px;display:block}
#qurilish .qu-big b{display:block;font:700 clamp(32px,6vw,48px)/1.1 Geist,sans-serif;color:var(--acc);letter-spacing:-.02em;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
#qurilish .qu-big span{font-size:15px}
#qurilish .qu-kv{width:100%;font-size:15px}
#qurilish .qu-kv td{padding:7px 4px}
#qurilish .qu-kv td:last-child{text-align:right;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
#qurilish .qu-kv tr.tot td{border-top:2px solid var(--ink);font-size:16px}
#qurilish .qu-f{font-size:13px;color:var(--mut);line-height:1.5}
#qurilish .qu-f code{font-family:'Geist Mono',monospace;font-size:12.5px;background:var(--soft);border-radius:5px;padding:1px 5px;white-space:normal;overflow-wrap:anywhere}
#qurilish .qu-err{background:var(--accs);color:var(--acc2);border-radius:10px;padding:10px 12px;font-size:14px;margin-bottom:10px}
#qurilish .qu-sk{width:100%;max-width:260px;height:auto;display:block;margin:4px auto 10px;color:var(--mut)}
#qurilish .qu-sk text{fill:var(--ink);font:600 13px Geist,system-ui,sans-serif}
#qurilish .qu-conv td:last-child{text-align:right;font-variant-numeric:tabular-nums}
#qurilish .qu-sm input{min-height:38px!important;padding:5px 8px!important;font-size:15px}
#qurilish .qu-sm td{padding:5px 4px}
#qurilish .qu-sm .qn{min-width:160px}
#qurilish .qu-sm .qq{width:90px}#qurilish .qu-sm .qp{width:120px}#qurilish .qu-sm .qu2{width:72px}
#qurilish .qu-sm tr.grp td{background:var(--soft);font-weight:600;font-size:13px;color:var(--mut)}
@media(max-width:900px){#qurilish .qu-cols{grid-template-columns:minmax(0,1fr)}#qurilish .qu-res{position:static}}
@media(max-width:520px){#qurilish .qu-op{grid-template-columns:repeat(3,minmax(0,1fr)) 40px}#qurilish .qu-op .qn{grid-column:1/-1}}
</style>`;
let st=null,el=null;
const save=()=>S.set(K,st);
const saveD=debounce(save,400);
const getP=(o,p)=>p.split('.').reduce((x,k)=>x==null?x:x[k],o);
function setP(o,p,v){const ks=p.split('.');let x=o;for(let i=0;i<ks.length-1;i++){if(x[ks[i]]==null)x[ks[i]]={};x=x[ks[i]]}x[ks[ks.length-1]]=v}
const shv=v=>v==null||v===''?'':String(v).replace('.',',');
const fld=(p,lab,unit,hint)=>`<label class="f">${lab}<span class="qu-in"><input data-k="${p}" value="${esc(shv(getP(st,p)))}" inputmode="decimal" autocomplete="off" aria-label="${esc(lab)}">${unit?`<i>${unit}</i>`:''}</span>${hint?`<span class="hint">${hint}</span>`:''}</label>`;
const sel=(p,lab,opts,str)=>`<label class="f">${lab}<select data-k="${p}" ${str?'data-t="s"':''}>${opts.map(([v,t])=>`<option value="${esc(v)}" ${String(getP(st,p))==String(v)?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
const ck=(p,lab)=>`<label class="ck"><input type="checkbox" data-k="${p}" data-t="b" ${getP(st,p)?'checked':''}> ${lab}</label>`;
const segB=(p,opts)=>`<div class="seg" role="group">${opts.map(([v,t])=>`<button type="button" data-a="set" data-k="${p}" data-v="${esc(v)}" class="${String(getP(st,p))==String(v)?'on':''}">${esc(t)}</button>`).join('')}</div>`;
const fs=(t,body)=>`<fieldset class="qu-fs"><legend>${t}</legend>${body}</fieldset>`;
const g=(...a)=>`<div class="qu-g">${a.join('')}</div>`;
const kv=rows=>`<table class="qu-kv">${rows.filter(Boolean).map(r=>`<tr class="${r[2]||''}"><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>`;
const big=(lab,val,sub)=>`<div class="qu-big"><small>${lab}</small><b>${val}</b>${sub?`<span>${sub}</span>`:''}</div>`;
const smBtn=t=>`<div class="row" style="margin-top:12px"><button type="button" data-a="tosm" data-s="${t}">Smetaga qo‘shish</button><button type="button" class="ghost" data-a="cpres">Natijadan nusxa</button></div>`;
const frm=s=>`<details style="margin-top:12px"><summary>Qanday hisoblandi</summary><div class="qu-f">${s}</div></details>`;
const cost=items=>{const t=items.reduce((s,x)=>s+pos(x.q)*pos(x.p),0);return t};

function init(sec){el=sec;st=load();save();
 el.innerHTML=CSS+`<div class="head"><div><h2>Qurilish kalkulyatori</h2><p class="sub">Yer maydoni, g‘isht, beton, kafel, bo‘yoq, oboy va laminat hisobi — natijalarni bitta smetaga yig‘ib, narxini chiqaring.</p></div></div>
 <div class="seg qu-tabs" role="tablist" aria-label="Bo‘limlar">${TABS.map(([k,t])=>`<button type="button" role="tab" data-tab="${k}">${t}</button>`).join('')}</div>
 <div id="qu-body"></div>
 <p class="muted small" style="margin-top:18px">Natijalar taxminiy: me’yorlar materialning sifati, ustaning tajribasi va ishlab chiqaruvchiga qarab farq qiladi. Narxlar namuna sifatida qo‘yilgan — o‘z bozoringizdagi narxlarni kiriting. Muhim konstruksiyalar (poydevor, yuk ko‘taruvchi devor) uchun mutaxassis bilan maslahatlashing.</p>`;
 el.addEventListener('click',onClick);el.addEventListener('input',onInput);el.addEventListener('change',onInput);
 render()}
function render(){$$('.qu-tabs button',el).forEach(b=>{const on=b.dataset.tab==st.ui.tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
 const b=$('qu-body');if(!b)return;const t=st.ui.tab;
 if(t=='smeta'){b.innerHTML=vSmeta();return}
 b.innerHTML=`<div class="qu-cols"><div id="qu-form">${FORMS[t]()}</div><div class="qu-res" id="qu-res" aria-live="polite"></div></div>`;res()}
function res(){const r=$('qu-res');if(r&&RES[st.ui.tab])r.innerHTML=RES[st.ui.tab]()}

/* --- shakl eskizlari --- */
const SK={
 rect:`<svg class="qu-sk" viewBox="0 0 240 130"><rect x="30" y="20" width="180" height="90" fill="none" stroke="currentColor" stroke-width="2"/><text x="120" y="14" text-anchor="middle">a</text><text x="218" y="70">b</text></svg>`,
 trap:`<svg class="qu-sk" viewBox="0 0 240 130"><path d="M70 20H170L215 110H25Z" fill="none" stroke="currentColor" stroke-width="2"/><line x1="120" y1="20" x2="120" y2="110" stroke="currentColor" stroke-dasharray="4 4"/><text x="120" y="14" text-anchor="middle">a</text><text x="120" y="126" text-anchor="middle">b</text><text x="126" y="70">h</text></svg>`,
 tri3:`<svg class="qu-sk" viewBox="0 0 240 130"><path d="M30 110H210L95 18Z" fill="none" stroke="currentColor" stroke-width="2"/><text x="120" y="126" text-anchor="middle">a</text><text x="160" y="60">b</text><text x="50" y="60">c</text></svg>`,
 trih:`<svg class="qu-sk" viewBox="0 0 240 130"><path d="M30 110H210L95 18Z" fill="none" stroke="currentColor" stroke-width="2"/><line x1="95" y1="18" x2="95" y2="110" stroke="currentColor" stroke-dasharray="4 4"/><text x="120" y="126" text-anchor="middle">a (asos)</text><text x="100" y="72">h</text></svg>`,
 quad:`<svg class="qu-sk" viewBox="0 0 240 130"><path d="M35 105L60 22L195 35L215 112Z" fill="none" stroke="currentColor" stroke-width="2"/><line x1="35" y1="105" x2="195" y2="35" stroke="var(--acc)" stroke-dasharray="5 4" stroke-width="2"/><text x="36" y="62">a</text><text x="125" y="22">b</text><text x="210" y="76">c</text><text x="120" y="124">d</text><text x="120" y="64" fill="var(--acc)">e</text></svg>`,
 quad4:`<svg class="qu-sk" viewBox="0 0 240 130"><path d="M35 105L60 22L195 35L215 112Z" fill="none" stroke="currentColor" stroke-width="2"/><text x="36" y="62">a</text><text x="125" y="22">b</text><text x="210" y="76">c</text><text x="120" y="124">d</text></svg>`,
 circ:`<svg class="qu-sk" viewBox="0 0 240 130"><circle cx="120" cy="65" r="52" fill="none" stroke="currentColor" stroke-width="2"/><line x1="120" y1="65" x2="172" y2="65" stroke="currentColor"/><text x="140" y="58">r</text></svg>`};
const SHF={rect:[['a','a (uzunlik)'],['b','b (en)']],trap:[['a','a (yuqori asos)'],['b','b (pastki asos)'],['h','h (balandlik)']],tri3:[['a','a'],['b','b'],['c','c']],trih:[['a','a (asos)'],['h','h (balandlik)']],quad:[['a','a (AB)'],['b','b (BC)'],['c','c (CD)'],['d','d (DA)'],['e','e (AC diagonal)']],quad4:[['a','a'],['b','b'],['c','c'],['d','d']],circ:[['r','r (radius)']]};

/* --- formalar --- */
const FORMS={
 yer:()=>{const y=st.yer;return fs('Birliklarni o‘girish',g(fld('yer.val','Qiymat',''),sel('yer.u','Birlik',AREA_U.map(x=>[x[0],x[2]==100&&x[0]=='sotix'?'sotix (yuz kv. metr)':x[1]]),true))+`<div id="qu-conv" class="scroll" style="margin-top:8px"></div>`)
  +fs('Maydonni tomonlardan hisoblash',`${sel('yer.sh','Yer shakli',SHAPES,true)}${SK[y.sh]||''}${g(...(SHF[y.sh]||[]).map(([k,t])=>fld('yer.'+k,t,'m')))}<p class="muted small" style="margin:8px 0 0">Tomonlarni metrda kiriting (qadam bilan o‘lchansa, 1 qadam ≈ 0,7–0,8 m).</p>`)
  +fs('Qiymati (ixtiyoriy)',g(fld('yer.price','1 sotix narxi','so‘m')))},
 gisht:()=>{const v=st.gisht;return fs('Devor',g(fld('gisht.L','Devorlar uzunligi (jami)','m','Bir nechta devor bo‘lsa — uzunliklar yig‘indisi'),fld('gisht.H','Balandligi','m')))
  +fs('Deraza va eshiklar (ayiriladi)',`${v.open.map((o,i)=>`<div class="qu-op"><label class="f qn"><span class="muted">Nomi</span><input data-k="gisht.open.${i}.n" data-t="s" value="${esc(o.n)}" aria-label="Nomi"></label><label class="f"><span class="muted">Eni, m</span><input data-k="gisht.open.${i}.w" value="${shv(o.w)}" inputmode="decimal" aria-label="Eni"></label><label class="f"><span class="muted">Bo‘yi, m</span><input data-k="gisht.open.${i}.h" value="${shv(o.h)}" inputmode="decimal" aria-label="Bo‘yi"></label><label class="f"><span class="muted">Soni</span><input data-k="gisht.open.${i}.k" value="${shv(o.k)}" inputmode="numeric" aria-label="Soni"></label><button type="button" class="x" data-a="odel" data-i="${i}" aria-label="O‘chirish">×</button></div>`).join('')}<button type="button" class="ghost sm" data-a="oadd">+ Teshik qo‘shish</button>`)
  +fs('G‘isht yoki blok',`${sel('gisht.pre','Turi',BRICKS.map(b=>[b[0],b[1]]),true)}<div style="margin-top:10px">${g(fld('gisht.l','Uzunligi','mm'),fld('gisht.w','Eni','mm'),fld('gisht.h','Qalinligi','mm'),fld('gisht.kg','Og‘irligi','kg'))}</div>`)
  +fs('Terish',g(sel('gisht.n','Devor qalinligi',[[.5,'0,5 g‘isht (yarim)'],[1,'1 g‘isht'],[1.5,'1,5 g‘isht'],[2,'2 g‘isht'],[2.5,'2,5 g‘isht']]),fld('gisht.j','Chok qalinligi','mm','Odatda 10 mm, gazoblok yelimda 2–3 mm'),fld('gisht.waste','Zaxira (sinish)','%'),sel('gisht.ratio','Qorishma (sement : qum)',RATIOS.map(r=>[r[0],r[1]]),true)))
  +fs('Narxlar',g(fld('gisht.pb','1 dona g‘isht','so‘m'),fld('gisht.pc','Sement qopi (50 kg)','so‘m'),fld('gisht.ps','Qum, 1 m³','so‘m')))},
 beton:()=>{const v=st.beton,t=v.type;const sh=v.ustun.sh;
  const dims=t=='lenta'?g(fld('beton.lenta.L','Uzunligi (perimetr + ichki devorlar)','m'),fld('beton.lenta.w','Eni','m'),fld('beton.lenta.h','Balandligi (chuqurligi)','m'))
   :t=='plita'?g(fld('beton.plita.L','Uzunligi','m'),fld('beton.plita.W','Eni','m'),fld('beton.plita.T','Qalinligi','m','Pol styajkasi 0,05–0,1; plita 0,15–0,25'))
   :t=='ustun'?`${segB('beton.ustun.sh',[['kv','To‘rtburchak kesim'],['dum','Dumaloq kesim']])}<div style="margin-top:10px">${g(fld('beton.ustun.k','Soni','dona'),...(sh=='dum'?[fld('beton.ustun.d','Diametri','m')]:[fld('beton.ustun.a','Kesim eni','m'),fld('beton.ustun.b','Kesim bo‘yi','m')]),fld('beton.ustun.H','Balandligi','m'))}</div>`
   :g(fld('beton.vol','Beton hajmi','m³'));
  return fs('Element turi',`${segB('beton.type',BTYPES)}<div style="margin-top:12px">${dims}</div>`)
  +fs('Beton',g(sel('beton.mark','Markasi',Object.keys(MIX).map(k=>[k,k+(k=='M200'?' (poydevor, pol)':k=='M300'?' (plita, ustun)':k=='M100'||k=='M150'?' (tayyorlov qatlami)':'')]),true),fld('beton.zap','Zaxira','%','To‘kilish va cho‘kish uchun 3–7%')))
  +fs('Qanday olinadi',`${segB('beton.buy',[['oz','O‘zim qoraman'],['tayyor','Tayyor beton (miksyer)']])}<div style="margin-top:10px">${g(fld('beton.pc','Sement qopi (50 kg)','so‘m'),fld('beton.ps','Qum, 1 m³','so‘m'),fld('beton.pg','Shag‘al, 1 m³','so‘m'),fld('beton.pm','Tayyor beton, 1 m³','so‘m'))}</div>`)},
 kafel:()=>{const v=st.kafel;return fs('Qayerga',`${segB('kafel.sur',[['pol','Pol'],['devor','Devorlar'],['maydon','Maydonni bilaman']])}<div style="margin-top:10px">${v.sur=='maydon'?g(fld('kafel.A','Maydon','m²')):g(fld('kafel.L','Xona uzunligi','m'),fld('kafel.W','Xona eni','m'),...(v.sur=='devor'?[fld('kafel.H','Kafel balandligi','m'),fld('kafel.oA','Eshik/deraza yuzasi','m²','Ayiriladi')]:[]))}</div>`)
  +fs('Kafel',g(fld('kafel.a','Uzunligi','sm'),fld('kafel.b','Eni','sm'),fld('kafel.g','Chok (oraliq)','mm'),fld('kafel.box','1 qutida','m²'))+`<div class="chips" style="margin-top:8px">${[[20,30],[25,40],[30,30],[30,60],[45,45],[60,60],[60,120],[80,80]].map(([a,b])=>`<button type="button" class="chip" data-a="tsz" data-x="${a}" data-y="${b}">${a}×${b}</button>`).join('')}</div>`)
  +fs('Terish usuli',`${segB('kafel.lay',LAYS.map(x=>[x[0],x[1]+' ('+x[2]+'%)']))}<div style="margin-top:10px">${g(fld('kafel.waste','Zaxira (kesish, sinish)','%'))}</div>`)
  +fs('Yelim va zatirka',g(fld('kafel.glue','Yelim sarfi','kg/m²','Kafel kattalashgan sari 4–8 kg/m²'),fld('kafel.gbag','Yelim qopi','kg'),fld('kafel.depth','Kafel qalinligi','mm')))
  +fs('Narxlar',g(fld('kafel.p','Kafel, 1 m²','so‘m'),fld('kafel.pglue','Yelim qopi','so‘m'),fld('kafel.pgr','Zatirka (2 kg)','so‘m')))},
 boyoq:()=>{const v=st.boyoq;return fs('Yuza',`${segB('boyoq.mode',[['xona','Xona o‘lchami'],['maydon','Devor maydonini bilaman']])}<div style="margin-top:10px">${v.mode=='xona'?g(fld('boyoq.L','Uzunligi','m'),fld('boyoq.W','Eni','m'),fld('boyoq.H','Balandligi','m'))+`<div style="margin-top:6px">${ck('boyoq.ceil','Shiftni ham bo‘yash')}</div>`:g(fld('boyoq.A','Bo‘yaladigan maydon','m²'))}</div>`)
  +fs('Deraza va eshiklar (ayiriladi)',`<div class="qu-g">${fld('boyoq.win.k','Derazalar soni','dona')}${fld('boyoq.win.w','Deraza eni','m')}${fld('boyoq.win.h','Deraza bo‘yi','m')}</div><div class="qu-g" style="margin-top:8px">${fld('boyoq.door.k','Eshiklar soni','dona')}${fld('boyoq.door.w','Eshik eni','m')}${fld('boyoq.door.h','Eshik bo‘yi','m')}</div>`)
  +fs('Bo‘yoq',g(fld('boyoq.coats','Qatlamlar soni','','Odatda 2'),fld('boyoq.cov','Sarfi (1 qatlam)','m²/l','Bankada yozilgan: 8–12 m²/l'),fld('boyoq.can','Banka hajmi','l'),fld('boyoq.waste','Isrof','%'))+`<div class="chips" style="margin-top:8px">${[0.9,2.5,2.7,3,5,9,10,14].map(c=>`<button type="button" class="chip" data-a="set" data-k="boyoq.can" data-v="${c}" data-n="1">${num(c,1)} l</button>`).join('')}</div><div style="margin-top:6px">${ck('boyoq.primer','Gruntovka (bir qatlam) ham hisoblansin')}</div>${v.primer?`<div style="margin-top:8px">${g(fld('boyoq.pcov','Gruntovka sarfi','m²/l'))}</div>`:''}`)
  +fs('Narxlar',g(fld('boyoq.pp','1 banka bo‘yoq','so‘m'),fld('boyoq.ppr','Gruntovka, 1 litr','so‘m')))},
 oboy:()=>{const v=st.oboy;return fs('Xona',`${segB('oboy.useP',[['false','Uzunlik va en'],['true','Perimetrni bilaman']])}<div style="margin-top:10px">${g(...(v.useP?[fld('oboy.P','Perimetr','m')]:[fld('oboy.L','Uzunligi','m'),fld('oboy.W','Eni','m')]),fld('oboy.H','Devor balandligi','m'),fld('oboy.ow','Eshik/deraza enlari (jami)','m','Zaxira uchun 0 qoldirish mumkin'))}</div>`)
  +fs('Rulon',`${g(sel('oboy.rw','Rulon eni',[[.53,'0,53 m'],[.7,'0,70 m'],[1.06,'1,06 m']]),fld('oboy.rl','Rulon uzunligi','m'),fld('oboy.R','Naqsh qadami (rapport)','sm','Naqshsiz bo‘lsa 0'),fld('oboy.allow','Kesish uchun zaxira','sm'))}<div style="margin-top:6px">${ck('oboy.off','Naqsh siljitib moslanadi (offset)')}</div>`)
  +fs('Yelim va narxlar',g(fld('oboy.glue','1 quti yelim','rulonga'),fld('oboy.p','1 rulon','so‘m'),fld('oboy.pg','1 quti yelim','so‘m')))},
 laminat:()=>{const v=st.laminat;const room=`${segB('laminat.useA',[['false','Uzunlik va en'],['true','Maydonni bilaman']])}<div style="margin-top:10px">${v.useA&&v.mode=='lam'?g(fld('laminat.A','Pol maydoni','m²')):g(fld('laminat.L','Xona uzunligi','m'),fld('laminat.W','Xona eni','m'))}</div>`;
  return fs('Qoplama',segB('laminat.mode',[['lam','Laminat'],['lin','Linoleum']]))
  +(v.mode=='lam'?fs('Xona',room)+fs('Laminat',`${segB('laminat.lay',[['str','To‘g‘ri (5–7%)'],['dia','Diagonal (10–15%)']])}<div style="margin-top:10px">${g(fld('laminat.waste','Zaxira','%'),fld('laminat.pack','1 qadoqda','m²','Qadoqda yozilgan, odatda 1,8–2,6'),fld('laminat.door','Eshik eni (plintussiz)','m'),fld('laminat.plp','Plintus uzunligi','m'))}</div>`)
   +fs('Narxlar',g(fld('laminat.p','1 qadoq laminat','so‘m'),fld('laminat.ppl','1 dona plintus','so‘m'),fld('laminat.pu','Podlojka, 1 m²','so‘m')))
   :fs('Xona',g(fld('laminat.L','Xona uzunligi','m'),fld('laminat.W','Xona eni','m')))+fs('Linoleum',`${g(sel('laminat.lw','Rulon eni',[1.5,2,2.5,3,3.5,4,4.5,5].map(x=>[x,num(x,1)+' m'])),fld('laminat.lallow','Har tomonga zaxira','m','Odatda 0,05–0,1 m'))}`)+fs('Narx',g(fld('laminat.plin','Linoleum, 1 m²','so‘m'))))}};

/* --- natijalar --- */
const priceRows=(items)=>{const t=cost(items);return[...items.filter(x=>pos(x.p)>0).map(x=>[`${esc(x.n)} <span class="muted tiny">${num(x.q,x.u=='m³'||x.u=='m²'?2:0)} ${x.u} × ${num(pos(x.p))}</span>`,som(pos(x.q)*pos(x.p))]),t>0?['<b>Materiallar jami</b>','<b>'+som(t)+'</b>','tot']:null]};
const RES={
 yer:()=>{const y=st.yer;const m2=toM2(y.val,y.u);const s=shapeArea(y.sh,y);
  const cv=$('qu-conv');if(cv)cv.innerHTML=`<table class="qu-conv">${AREA_U.filter(u=>u[0]!=y.u).map(u=>`<tr><td>${u[1]}</td><td><b>${num(fromM2(m2,u[0]),fromM2(m2,u[0])<10?4:2)}</b></td></tr>`).join('')}</table>`;
  if(s.err)return`<div class="qu-err">${s.err}</div>`;if(!ok(s.A)||s.A<=0)return'<div class="empty">Tomonlarni kiriting</div>';
  return big('Maydon',n2(s.A)+' m²',`${n2(s.A/100)} sotix · ${num(s.A/10000,4)} gektar${s.approx?' · eng katta ehtimoliy qiymat':''}`)
  +kv([['Kvadrat metr',n2(s.A)+' m²'],['Sotix (= ar)',n2(s.A/100)],['Gektar',num(s.A/10000,4)],ok(s.P)?['Perimetr (to‘siq uzunligi)',n2(s.P)+' m']:null,pos(y.price)>0?['<b>Taxminiy qiymati</b>','<b>'+som(s.A/100*pos(y.price))+'</b>','tot']:null])
  +`<div class="row" style="margin-top:12px"><button type="button" class="ghost" data-a="cpres">Natijadan nusxa</button><button type="button" class="ghost" data-a="yuse">Maydonni o‘girgichga qo‘yish</button></div>`
  +frm(`1 sotix = 1 ar = 100 m²; 1 gektar = 100 sotix = 10 000 m². ${{rect:'<code>S = a × b</code>',trap:'<code>S = (a + b) / 2 × h</code>',tri3:'Geron formulasi: <code>p = (a+b+c)/2; S = √(p(p−a)(p−b)(p−c))</code>',trih:'<code>S = a × h / 2</code>',quad:'Diagonal to‘rtburchakni ikki uchburchakka bo‘ladi: <code>S = S(a,b,e) + S(c,d,e)</code> (Geron formulasi bilan).',quad4:'Diagonalsiz aniq maydonni topib bo‘lmaydi; Braxmagupta formulasi <code>S = √((p−a)(p−b)(p−c)(p−d))</code> eng katta ehtimoliy maydonni beradi — aniq natija uchun diagonalni o‘lchang.',circ:'<code>S = π × r²</code>'}[y.sh]||''}`)},
 gisht:()=>{const v=st.gisht,r=brick(v);if(!(r.net>0))return'<div class="empty">Devor o‘lchamlarini kiriting</div>';if(!ok(r.perM2))return'<div class="qu-err">G‘isht o‘lchamlarini tekshiring</div>';
  const items=LINES.gisht(st);
  return big('Kerakli g‘isht',n0(r.count)+' dona',`${n1(r.perM2)} dona/m² · zaxira ${num(pos(v.waste))}% bilan`)
  +kv([['Devor yuzasi',n2(r.gross)+' m²'],r.oA>0?['Teshiklar (ayirildi)','− '+n2(r.oA)+' m²']:null,['Terimi yuzasi',n2(r.net)+' m²'],['Devor qalinligi',num(r.t)+' mm'],['Terim hajmi',n2(r.vol)+' m³'],['Qatorlar soni',num(r.rows)],['Zaxirasiz',n0(r.count0)+' dona'],['Qorishma',n2(r.mortar)+' m³'],['Sement (50 kg)',num(r.bags)+' qop · '+n0(r.cemKg)+' kg'],['Qum',n2(r.sand)+' m³'],['G‘isht og‘irligi',n1(r.weight)+' t']])
  +kv(priceRows(items))+smBtn('gisht')
  +frm(`Devor qalinligi: <code>t = n × 2 × (en + chok) − chok</code>. 1 m² dagi g‘isht: <code>(t + chok) / (en + chok) ÷ ((uzunlik + chok) × (qalinlik + chok))</code> = ${n1(r.perM2)} dona (1 m³ terimga ${n0(r.perM3)} dona). Jami: <code>terim yuzasi × 1 m² dagi soni × (1 + zaxira)</code>, yuqoriga yaxlitlanadi. Qorishma = terim hajmi − g‘ishtlar hajmi; ${esc((RATIOS.find(x=>x[0]==v.ratio)||RATIOS[1])[1])} qorishmaning 1 m³ iga ≈ ${(RATIOS.find(x=>x[0]==v.ratio)||RATIOS[1])[2]} kg sement.`)},
 beton:()=>{const v=st.beton,r=beton(v);if(!(r.V>0))return'<div class="empty">O‘lchamlarni kiriting</div>';const items=LINES.beton(st);const self=cost(LINES.beton(Object.assign({},st,{beton:Object.assign({},v,{buy:'oz'})}))),ready=r.V*pos(v.pm);
  return big('Beton hajmi',n2(r.V)+' m³',`zaxirasiz ${n2(r.V0)} m³ · ${esc(v.mark)}`)
  +kv([['Sement (50 kg)',num(r.bags)+' qop · '+n0(r.cem)+' kg'],['Qum',n2(r.sand)+' m³ · '+n2(r.sandKg/1000)+' t'],['Shag‘al (5–20 mm)',n2(r.grav)+' m³ · '+n2(r.gravKg/1000)+' t'],['Suv',n0(r.water)+' litr'],['Nisbat (og‘irlik bo‘yicha)',esc(r.ratio)]])
  +`<div class="box small" style="margin-top:10px"><b>1 qop sementga:</b> ${n1(r.bucket.sand)} chelak qum, ${n1(r.bucket.grav)} chelak shag‘al, ≈ ${n0(r.perBag.water)} litr suv <span class="muted">(10 litrlik chelak)</span>. Suvni oz-ozdan qo‘shing — ortiqcha suv betonni bo‘shashtiradi.</div>`
  +kv(priceRows(items))+(self>0&&ready>0?`<p class="small" style="margin:8px 0 0">Taqqoslash: o‘zingiz qorsangiz ≈ <b>${som(self)}</b>, tayyor beton ≈ <b>${som(ready)}</b> (yetkazib berish va ish haqisiz). ${self<ready?'O‘zingiz qorishingiz arzonroq, lekin ko‘proq mehnat talab qiladi.':'Tayyor beton arzonroq yoki teng chiqmoqda.'}</p>`:'')+smBtn('beton')
  +frm(`Hajm: ${{lenta:'<code>uzunlik × en × balandlik</code>',plita:'<code>uzunlik × en × qalinlik</code>',ustun:'<code>soni × kesim yuzasi × balandlik</code>',hajm:'kiritilgan qiymat'}[v.type]} × (1 + zaxira). 1 m³ ${esc(v.mark)} uchun taxminan ${MIX[v.mark][0]} kg sement (M400), ${MIX[v.mark][1]} kg qum, ${MIX[v.mark][2]} kg shag‘al va ${MIX[v.mark][3]} l suv. Qumning to‘kma zichligi ≈ 1600 kg/m³, shag‘alniki ≈ 1450 kg/m³ deb olindi.`)},
 kafel:()=>{const v=st.kafel,r=kafel(v);if(!(r.A>0))return'<div class="empty">O‘lchamlarni kiriting</div>';if(!(r.tiles>0))return'<div class="qu-err">Kafel o‘lchamini kiriting</div>';const items=LINES.kafel(st);
  return big('Kerakli kafel',num(r.boxes)+' quti',`${num(r.tiles)} dona · ${n2(r.bought)} m² sotib olinadi`)
  +kv([v.sur=='devor'?['Devorlar yuzasi',n2(r.base)+' m²']:null,r.oA>0?['Eshik/deraza (ayirildi)','− '+n2(r.oA)+' m²']:null,['Qoplanadigan maydon',n2(r.A)+' m²'],['Zaxira bilan',n2(r.Aw)+' m²'],['Kafel soni',num(r.tiles)+' dona'],['1 qutida',r.pcsBox?num(r.pcsBox)+' dona':'—'],['Plitka yelimi',n0(r.glueKg)+' kg · '+num(r.glueBags)+' qop'],['Zatirka',n1(r.groutKg)+' kg · '+num(r.groutBags)+' qop (2 kg)']])
  +kv(priceRows(items))+smBtn('kafel')
  +frm(`Kafel soni: <code>maydon × (1 + zaxira) ÷ ((a + chok) × (b + chok))</code>, qutilar — dona bo‘yicha yuqoriga yaxlitlanadi. Zatirka: <code>(A + B) / (A × B) × qalinlik × chok × 1,6</code> kg/m² (o‘lchamlar mm da) = ${num(r.groutPerM2,3)} kg/m², +10%.`)},
 boyoq:()=>{const v=st.boyoq,r=boyoq(v);if(!(r.net>0))return'<div class="empty">O‘lchamlarni kiriting</div>';const items=LINES.boyoq(st);
  return big('Kerakli bo‘yoq',num(r.cans)+' banka',`${n1(r.litres)} litr · ${num(pos(v.can),1)} l bankada · ${n1(r.left)} l ortib qoladi`)
  +kv([['Devorlar',n2(r.walls)+' m²'],r.oA>0?['Deraza va eshiklar','− '+n2(r.oA)+' m²']:null,r.ceilA>0?['Shift','+ '+n2(r.ceilA)+' m²']:null,['Bo‘yaladigan maydon',n2(r.net)+' m²'],['Qatlamlar',num(pos(v.coats))],v.primer?['Gruntovka',n1(r.primer)+' litr']:null])
  +kv(priceRows(items))+smBtn('boyoq')
  +frm(`<code>litr = maydon × qatlamlar ÷ sarf × (1 + isrof)</code>; bankalar soni yuqoriga yaxlitlanadi. Maydon: <code>2 × (uzunlik + en) × balandlik − deraza va eshiklar</code>${v.ceil&&v.mode=='xona'?' + shift (uzunlik × en)':''}. Rangli bo‘yoqlarni bitta partiyadan oling — partiyalar orasida tus farq qilishi mumkin.`)},
 oboy:()=>{const v=st.oboy,r=oboy(v);if(!(r.width>0&&pos(v.H)>0))return'<div class="empty">O‘lchamlarni kiriting</div>';if(!(r.perRoll>0))return'<div class="qu-err">Devor balandligi rulon uzunligidan katta — rulon uzunligini tekshiring.</div>';const items=LINES.oboy(st);
  return big('Kerakli oboy',num(r.rolls)+' rulon',`${num(r.strips)} bo‘lak · har rulondan ${num(r.perRoll)} ta · ehtiyot uchun +1 rulon tavsiya etiladi`)
  +kv([['Perimetr',n2(r.P)+' m'],pos(v.ow)>0?['Eshik/deraza enlari','− '+n2(pos(v.ow))+' m']:null,['Yopishtiriladigan en',n2(r.width)+' m'],['Bir bo‘lak uzunligi',n2(r.strip)+' m'],['Bo‘laklar soni',num(r.strips)],['Bir rulondan',num(r.perRoll)+' bo‘lak'],['Devor yuzasi',n1(r.area)+' m²'],['Yelim',num(r.glue)+' quti'],ok(r.waste)?['Chiqindi',num(r.waste*100,0)+'%']:null])
  +kv(priceRows(items))+smBtn('oboy')
  +frm(`Bo‘lak uzunligi = balandlik + zaxira${pos(v.R)>0?', naqsh qadamiga yuqoriga yaxlitlanadi'+(v.off?' + yarim qadam (siljish)':''):''}. Bo‘laklar: <code>en ÷ rulon eni</code> (yuqoriga), bir rulondan: <code>rulon uzunligi ÷ bo‘lak</code> (pastga), rulonlar: <code>bo‘laklar ÷ bir rulondagi bo‘laklar</code> (yuqoriga).`)},
 laminat:()=>{const v=st.laminat;
  if(v.mode=='lin'){const r=linoleum(v);if(!r.ok)return'<div class="empty">O‘lchamlarni kiriting</div>';const items=LINES.laminat(st);
   return big('Kerakli linoleum',n2(r.run)+' m',`eni ${num(pos(v.lw),1)} m · ${n2(r.m2)} m² · ${r.dir} yotqiziladi`)
   +kv([['Xona maydoni',n2(r.room)+' m²'],['Bo‘laklar',num(r.n)+(r.seam?' (chok bo‘ladi)':' (choksiz)')],['Har bo‘lak uzunligi',n2(r.len)+' m'],['Sotib olinadigan maydon',n2(r.m2)+' m²'],['Chiqindi',num(r.waste*100,0)+'%']])
   +kv(priceRows(items))+(r.seam?`<p class="muted small">Xona eni rulondan keng — chok bo‘ladi. Kengroq rulon tanlasangiz, choksiz yotqizish mumkin.</p>`:'')+smBtn('laminat')
   +frm('Ikkala yo‘nalish ham hisoblanadi (uzunasiga va eniga), kamroq material ketadigani tanlanadi. Bo‘lak uzunligi = xona tomoni + zaxira.')}
  const r=laminat(v);if(!(r.A>0))return'<div class="empty">O‘lchamlarni kiriting</div>';const items=LINES.laminat(st);
  return big('Kerakli laminat',num(r.packs)+' qadoq',`${n2(r.bought)} m² · zaxira ${num(pos(v.waste))}% bilan`)
  +kv([['Pol maydoni',n2(r.A)+' m²'],['Zaxira bilan',n2(r.Aw)+' m²'],ok(r.per)?['Plintus uzunligi',n2(r.plLen)+' m']:null,ok(r.per)?['Plintus',num(r.plinth)+' dona']:null,['Podlojka',n1(r.under)+' m²']])
  +kv(priceRows(items))+smBtn('laminat')
  +frm('<code>qadoqlar = maydon × (1 + zaxira) ÷ qadoqdagi m²</code> (yuqoriga). Plintus: <code>(perimetr − eshik eni) × 1,05 ÷ plintus uzunligi</code>. Podlojka: maydon + 5%. Laminatni yotqizishdan oldin 48 soat xonada saqlang.')}};

/* --- smeta --- */
const SRCN={gisht:'G‘isht',beton:'Beton',kafel:'Kafel',boyoq:'Bo‘yoq',oboy:'Oboy',laminat:'Laminat / linoleum',qol:'Qo‘lda qo‘shilgan'};
function vSmeta(){const sm=st.smeta,T=smetaTot(sm);const groups=[...new Set(sm.items.map(i=>i.src||'qol'))];
 return`<div class="grid" style="margin-bottom:14px"><div class="stat hi"><small>Jami smeta</small><b id="qu-st">${som(T.total)}</b></div><div class="stat"><small>Materiallar</small><b id="qu-sm2">${som(T.mat)}</b></div><div class="stat"><small>Bandlar</small><b>${sm.items.length} ta</b></div></div>
 ${sm.items.length?`<div class="scroll"><table class="qu-sm"><tr><th>Nomi</th><th class="n">Miqdori</th><th>Birlik</th><th class="n">Narxi, so‘m</th><th class="n">Summa</th><th></th></tr>${groups.map(gk=>`<tr class="grp"><td colspan="6">${esc(SRCN[gk]||gk)}</td></tr>`+sm.items.filter(i=>(i.src||'qol')==gk).map(i=>`<tr><td><input class="qn" data-si="${i.id}" data-f="n" value="${esc(i.n)}" aria-label="Nomi"></td><td class="n"><input class="qq" data-si="${i.id}" data-f="q" value="${shv(i.q)}" inputmode="decimal" aria-label="Miqdori"></td><td><input class="qu2" data-si="${i.id}" data-f="u" value="${esc(i.u)}" aria-label="Birlik"></td><td class="n"><input class="qp" data-si="${i.id}" data-f="p" value="${shv(i.p)}" inputmode="decimal" aria-label="Narxi"></td><td class="n" data-sum="${i.id}">${som(pos(i.q)*pos(i.p))}</td><td><button type="button" class="x" data-a="sdel" data-id="${i.id}" aria-label="O‘chirish">×</button></td></tr>`).join('')).join('')}</table></div>`:`<div class="empty">Smeta bo‘sh. Har bir bo‘limdagi <b>Smetaga qo‘shish</b> tugmasini bosing yoki qo‘lda qo‘shing.</div>`}
 <div class="row" style="margin-top:10px"><button type="button" class="ghost" data-a="sadd">+ Qo‘lda qator qo‘shish</button><button type="button" class="ghost" data-a="sall">Barcha bo‘limlardan yig‘ish</button></div>
 <div class="grid g2" style="margin-top:16px"><div class="box stack">${g(fld('smeta.labor','Ustalar ishi (materialdan)','%'),fld('smeta.cont','Kutilmagan xarajatlar','%'),fld('smeta.trans','Yetkazib berish','so‘m'))}</div>
 <div id="qu-stot">${smTotHtml(T)}</div></div>
 <div class="row" style="margin-top:14px"><button type="button" data-a="scopy">Smetani nusxalash</button><button type="button" class="danger" data-a="sclear" ${sm.items.length?'':'disabled'}>Smetani tozalash</button></div>`}
const smTotHtml=T=>kv([['Materiallar',som(T.mat)],T.labor>0?['Ustalar ishi',som(T.labor)]:null,T.cont>0?['Kutilmagan xarajatlar',som(T.cont)]:null,T.trans>0?['Yetkazib berish',som(T.trans)]:null,['<b>Jami</b>','<b>'+som(T.total)+'</b>','tot']]);
function smText(){const sm=st.smeta,T=smetaTot(sm);const L=['Qurilish smetasi — '+fdate(new Date()),''];const groups=[...new Set(sm.items.map(i=>i.src||'qol'))];
 groups.forEach(gk=>{L.push((SRCN[gk]||gk)+':');sm.items.filter(i=>(i.src||'qol')==gk).forEach(i=>L.push(`• ${i.n} — ${num(pos(i.q),2)} ${i.u} × ${num(pos(i.p))} = ${som(pos(i.q)*pos(i.p))}`));L.push('')});
 L.push('Materiallar: '+som(T.mat));if(T.labor)L.push(`Ustalar ishi (${num(pos(sm.labor),1)}%): ${som(T.labor)}`);if(T.cont)L.push(`Kutilmagan xarajatlar (${num(pos(sm.cont),1)}%): ${som(T.cont)}`);if(T.trans)L.push('Yetkazib berish: '+som(T.trans));L.push('JAMI: '+som(T.total));return L.join('\n')}
function smUpd(){const T=smetaTot(st.smeta);const a=$('qu-st'),b=$('qu-sm2'),c=$('qu-stot');if(a)a.textContent=som(T.total);if(b)b.textContent=som(T.mat);if(c)c.innerHTML=smTotHtml(T)}
function toSmeta(src,quiet){const lines=LINES[src]?LINES[src](st).filter(x=>pos(x.q)>0):[];if(!lines.length){if(!quiet)toast('Qo‘shiladigan natija yo‘q');return 0}
 const old=clone(st.smeta.items);st.smeta.items=st.smeta.items.filter(i=>i.src!=src).concat(lines.map(x=>Object.assign({id:uid()},x)));save();
 if(!quiet)toast(`${SRCN[src]}: ${lines.length} ta qator smetaga ${old.some(i=>i.src==src)?'yangilandi':'qo‘shildi'}`,{undo:()=>{st.smeta.items=old;save();if(st.ui.tab=='smeta')render()}});return lines.length}
function resText(){const r=$('qu-res');if(!r)return'';const t=TABS.find(x=>x[0]==st.ui.tab)[1];const big_=r.querySelector('.qu-big');const rows=[...r.querySelectorAll('.qu-kv tr')].map(tr=>[...tr.querySelectorAll('td')].map(td=>td.textContent.replace(/\s+/g,' ').trim()).join(': '));
 return[t+' — '+fdate(new Date()),big_?big_.textContent.replace(/\s+/g,' ').trim():'',...rows].filter(Boolean).join('\n')}

/* --- hodisalar --- */
async function onClick(e){const tb=e.target.closest('[data-tab]');if(tb){st.ui.tab=tb.dataset.tab;save();render();return}
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 if(a=='set'){let v=b.dataset.v;if(v=='true')v=true;else if(v=='false')v=false;else if(b.dataset.n)v=+v;const k=b.dataset.k;setP(st,k,v);
  if(k=='kafel.lay'){const l=LAYS.find(x=>x[0]==v);if(l)st.kafel.waste=l[2]}if(k=='laminat.lay')st.laminat.waste=v=='dia'?12:7;save();render()}
 else if(a=='oadd'){st.gisht.open.push({n:'Deraza',w:1.2,h:1.5,k:1});save();render()}
 else if(a=='odel'){const i=+b.dataset.i;const[o]=st.gisht.open.splice(i,1);save();render();toast('O‘chirildi',{undo:()=>{st.gisht.open.splice(i,0,o);save();render()}})}
 else if(a=='tsz'){st.kafel.a=+b.dataset.x;st.kafel.b=+b.dataset.y;save();render()}
 else if(a=='tosm')toSmeta(b.dataset.s);
 else if(a=='cpres')copy(resText(),b);
 else if(a=='yuse'){const s=shapeArea(st.yer.sh,st.yer);if(ok(s.A)){st.yer.val=+fromM2(s.A,st.yer.u).toFixed(4);save();render();toast('O‘girgichga qo‘yildi')}}
 else if(a=='sdel'){const i=st.smeta.items.findIndex(x=>x.id==b.dataset.id);if(i<0)return;const[x]=st.smeta.items.splice(i,1);save();render();toast('Qator o‘chirildi',{undo:()=>{st.smeta.items.splice(i,0,x);save();render()}})}
 else if(a=='sadd'){st.smeta.items.push({id:uid(),n:'Yangi band',q:1,u:'dona',p:0,src:'qol'});save();render();const ins=$$('input.qn',el);const l=ins[ins.length-1];if(l&&l.focus){l.focus();l.select&&l.select()}}
 else if(a=='sall'){let n=0;['gisht','beton','kafel','boyoq','oboy','laminat'].forEach(s=>{n+=toSmeta(s,true)});render();toast(n+' ta qator yig‘ildi (avvalgi bo‘lim qatorlari yangilandi)')}
 else if(a=='scopy')copy(smText(),b);
 else if(a=='sclear'){if(!await confirmBox('Smetadagi barcha qatorlar o‘chirilsinmi?','Tozalash',true))return;const old=st.smeta.items;st.smeta.items=[];save();render();toast('Smeta tozalandi',{undo:()=>{st.smeta.items=old;save();render()}})}}
function onInput(e){const t=e.target;
 if(t.dataset&&t.dataset.si){const it=st.smeta.items.find(x=>x.id==t.dataset.si);if(!it)return;const f=t.dataset.f;it[f]=f=='n'||f=='u'?t.value:P(t.value);saveD();const c=el.querySelector(`[data-sum="${it.id}"]`);if(c)c.textContent=som(pos(it.q)*pos(it.p));smUpd();return}
 const k=t.dataset&&t.dataset.k;if(!k)return;if(e.type=='input'&&t.tagName=='SELECT')return;
 let v;if(t.dataset.t=='b')v=t.checked;else if(t.dataset.t=='s')v=t.value;else v=t.tagName=='SELECT'?+t.value:t.value.trim()===''?'':P(t.value);
 setP(st,k,v);
 if(k=='gisht.pre'){const B=BRICKS.find(x=>x[0]==v);if(B&&v!='own'){Object.assign(st.gisht,{l:B[2],w:B[3],h:B[4],kg:B[5]});if(v=='gaz'){st.gisht.j=3}else if(st.gisht.j<8)st.gisht.j=10}save();render();return}
 if(k=='yer.sh'||t.dataset.t=='b'){save();render();return}
 if(k=='smeta.labor'||k=='smeta.cont'||k=='smeta.trans'){saveD();smUpd();return}
 saveD();res()}

FI.app('qurilish',{
 init(sec){init(sec)},
 onShow(){if(!el)return;st=load();render()},
 summary(){const s=load();const T=smetaTot(s.smeta);if(s.smeta.items.length)return{value:som(T.total),label:`smeta · ${s.smeta.items.length} ta band`};return{value:'7 ta',label:'hisob: g‘isht, beton, kafel, bo‘yoq…'}},
 _t:{toM2,fromM2,AREA_U,heron,shapeArea,brick,betonVol,beton,kafel,boyoq,oboy,laminat,linoleum,smetaTot,LINES,MIX,BRICKS,seed,load,base}
});
})();
