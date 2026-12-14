/* ====== Qur’on xatmi — o‘qish rejasi, kunlik maqsad, juz va suralar xaritasi, guruh xatmi ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,dayDiff,num,pnum,uid,OYLAR,cap,fdate,fshort,debounce,toast,modal,confirmBox,promptBox,copy}=FI;
const KEY='xatm';
/* Madina mushafi (604 bet) tuzilmasi. Matn yo‘q — faqat suralar nomi, oyatlar soni va boshlanish sahifasi */
const NP=604;
const SN=['Fotiha','Baqara','Oli Imron','Niso','Moida','An’om','A’rof','Anfol','Tavba','Yunus','Hud','Yusuf','Ra’d','Ibrohim','Hijr','Nahl','Isro','Kahf','Maryam','Toho','Anbiyo','Haj','Mo‘minun','Nur','Furqon','Shuaro','Naml','Qasas','Ankabut','Rum','Luqmon','Sajda','Ahzob','Saba’','Fotir','Yosin','Soffot','Sod','Zumar','G‘ofir','Fussilat','Shuro','Zuxruf','Duxon','Josiya','Ahqof','Muhammad','Fath','Hujurot','Qof','Zoriyot','Tur','Najm','Qamar','Rahmon','Voqea','Hadid','Mujodala','Hashr','Mumtahana','Sof','Juma','Munofiqun','Tag‘obun','Taloq','Tahrim','Mulk','Qalam','Hoqqa','Maorij','Nuh','Jin','Muzzammil','Muddassir','Qiyomat','Inson','Mursalot','Naba’','Nozi’ot','Abasa','Takvir','Infitor','Mutoffifin','Inshiqoq','Buruj','Toriq','A’lo','G‘oshiya','Fajr','Balad','Shams','Layl','Zuho','Sharh','Tin','Alaq','Qadr','Bayyina','Zalzala','Odiyot','Qori’a','Takosur','Asr','Humaza','Fil','Quraysh','Mo‘un','Kavsar','Kofirun','Nasr','Masad','Ixlos','Falaq','Nos'];
const AY=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const SP=[1,2,50,77,106,128,151,177,187,208,221,235,249,255,262,267,282,293,305,312,322,332,342,350,359,367,377,385,396,404,411,415,418,428,434,440,446,453,458,467,477,483,489,496,499,502,507,511,515,518,520,523,526,528,531,534,537,542,545,549,551,553,554,556,558,560,562,564,566,568,570,572,574,575,577,578,580,582,583,585,586,587,587,589,590,591,591,592,593,594,595,595,596,596,597,597,598,598,599,599,600,600,601,601,601,602,602,602,603,603,603,604,604,604];
const JP=[1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582];
const JS=[[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];
const juzRange=j=>[JP[j-1],j<30?JP[j]-1:NP];
const suraRange=i=>{const s=SP[i];const n=i<113?SP[i+1]:NP+1;return[s,Math.max(s,n>s?n-1:s)]};
const juzOf=p=>{let j=1;for(let k=0;k<30;k++)if(JP[k]<=p)j=k+1;return j};
const suraAt=p=>{let s=0;for(let i=0;i<114;i++)if(SP[i]<=p)s=i;return s};
function pageInfo(p){p=Math.min(NP,Math.max(1,Math.round(p)||1));const j=juzOf(p);const s=suraAt(p);const starts=[];for(let i=0;i<114;i++)if(SP[i]==p)starts.push(i);return{p,juz:j,sura:s,starts}}
const juzDone=k=>k<=0?0:k>=30?NP:JP[k]-1;
function juzCum(j){if(j<=0)return 0;if(j>=30)return NP;const k=Math.floor(j);return Math.round(juzDone(k)+(j-k)*(juzDone(k+1)-juzDone(k)))}
const TYPES=[['date','Sanagacha tugatish'],['ppd','Kuniga X bet'],['juz','Kuniga X juz'],['ramazon','Ramazon xatmi'],['free','Erkin (muddatsiz)']];
const typeN=t=>(TYPES.find(x=>x[0]==t)||TYPES[4])[1];
const TABS=[['bugun','Bugun'],['xarita','Juz va suralar'],['kal','Kalendar'],['tarix','Xatmlar'],['guruh','Guruh xatmi']];

/* ---------- sof hisob-kitoblar ---------- */
function planDays(x){if(!x)return 0;if(x.type=='date')return Math.max(1,dayDiff(pd(x.start),pd(x.end))+1);if(x.type=='ppd')return Math.ceil(NP/Math.max(1,+x.ppd||1));if(x.type=='juz')return Math.ceil(30/Math.max(.25,+x.jpd||1));if(x.type=='ramazon')return +x.rd||30;return 0}
const planEnd=x=>{const d=planDays(x);return d?ds(addD(pd(x.start),d-1)):''};
function target(x,i){const D=planDays(x);if(!D||i<=0)return 0;if(i>=D)return NP;
 if(x.type=='date')return Math.round(NP*i/D);if(x.type=='ppd')return Math.min(NP,Math.round((+x.ppd||1)*i));if(x.type=='juz')return juzCum(i*(+x.jpd||1));if(x.type=='ramazon')return juzCum(i*30/D);return 0}
const ppdOf=x=>{const D=planDays(x);return D?NP/D:0};
function readSet(log,before){const m=new Uint8Array(NP+1);(log||[]).forEach(e=>{if(before&&e.d>=before)return;const f=Math.max(1,+e.f||0),t=Math.min(NP,+e.t||0);for(let p=f;p<=t;p++)m[p]=1});return m}
const countSet=m=>{let n=0;for(let p=1;p<=NP;p++)n+=m[p];return n};
const pagesRead=(log,before)=>countSet(readSet(log,before));
function firstUnread(log){const m=readSet(log);for(let p=1;p<=NP;p++)if(!m[p])return p;return 0}
function nextPage(x){const m=readSet(x.log);const b=Math.min(NP,(+x.bm||0)+1);if(x.bm&&!m[b])return b;for(let p=b;p<=NP;p++)if(!m[p])return p;return firstUnread(x.log)}
function status(x,td){const D=planDays(x);const i=dayDiff(pd(x.start),pd(td))+1;const P=pagesRead(x.log);const Pb=pagesRead(x.log,td);const doneToday=P-Pb;
 const r={days:D,day:i,P,Pb,doneToday,left:NP-P,tgt:0,need:0,rem:0,diff:0,st:'ok',even:0,proj:'',pct:P/NP*100};
 if(i>=1){const avg=P/i;if(P<NP&&avg>0)r.proj=ds(addD(pd(td),Math.ceil((NP-P)/avg)))}
 if(x.fin||P>=NP){r.st='done';return r}
 if(!D){r.st='free';return r}
 if(i<1){r.st='wait';r.tgt=target(x,1);r.need=r.tgt;r.rem=r.tgt;return r}
 const Ti=target(x,Math.min(i,D)),Ty=target(x,Math.min(i-1,D));r.tgt=Ti;r.need=Math.max(0,Ti-Pb);r.rem=Math.max(0,r.need-doneToday);
 const dl=Math.max(1,D-i+1);r.even=i>D?r.left:Math.ceil((NP-Pb)/dl);
 if(i>D){r.st='late';r.diff=NP-P;return r}
 if(P>=Ti){r.st=P>Ti?'ahead':'ok';r.diff=P-Ti}else if(P<Ty){r.st='behind';r.diff=Ty-P}else{r.st='today';r.diff=Ti-P}
 return r}
function streak(dates,td){const set=new Set(dates);let d=pd(td),n=0;if(!set.has(td))d=addD(d,-1);while(set.has(ds(d))){n++;d=addD(d,-1)}return n}
function longest(dates){const a=[...new Set(dates)].sort();let best=0,run=0,prev=null;a.forEach(d=>{run=prev&&dayDiff(pd(prev),pd(d))==1?run+1:1;best=Math.max(best,run);prev=d});return best}
function distribute(n,start){const out={};if(n<1)return out;start=start||0;for(let k=0;k<Math.min(n,30);k++){const a=Math.floor(k*30/Math.min(n,30))+1,b=Math.floor((k+1)*30/Math.min(n,30));for(let j=a;j<=b;j++)out[j]=(k+start)%n}return out}

/* ---------- holat ---------- */
let st,el=null,visible=false,tmT=null;
function load(){let s=S.get(KEY,null);if(!s||typeof s!='object')s={};s.x=Array.isArray(s.x)?s.x:[];s.grp=Array.isArray(s.grp)?s.grp:[];
 s.x.forEach(x=>{x.log=Array.isArray(x.log)?x.log:[];if(!TYPES.some(t=>t[0]==x.type))x.type='free';if(!x.start)x.start=today()});
 if(s.cur&&!s.x.some(x=>x.id==s.cur))s.cur=null;if(!s.cur){const a=s.x.find(x=>!x.fin);s.cur=a?a.id:null}
 s.grp.forEach(g=>{g.people=Array.isArray(g.people)?g.people:[];g.asg=g.asg||{};g.done=g.done||{}});
 s.ui=Object.assign({tab:'bugun',cm:today().slice(0,7),g:'',q:''},s.ui||{});if(!TABS.some(t=>t[0]==s.ui.tab))s.ui.tab='bugun';s.tmr=s.tmr||null;return s}
const save=()=>S.set(KEY,st);const saveD=debounce(save,400);
const cur=()=>st.x.find(x=>x.id==st.cur)||null;
const allDates=()=>{const a=[];st.x.forEach(x=>x.log.forEach(e=>a.push(e.d)));return a};
const fmtMin=m=>{m=Math.round(m);return m>=60?Math.floor(m/60)+' soat'+(m%60?' '+m%60+' daq':''):m+' daq'};
const clock=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600);return(h?h+':'+pad(Math.floor(s%3600/60)):Math.floor(s/60))+':'+pad(s%60)};
const planTxt=x=>{const D=planDays(x);if(x.type=='free')return'Erkin o‘qish, muddatsiz';const p=ppdOf(x);return(x.type=='ppd'?'Kuniga '+num(+x.ppd)+' bet':x.type=='juz'?'Kuniga '+num(+x.jpd)+' juz':x.type=='ramazon'?'Ramazon: '+D+' kun, kuniga ~1 juz':'Kuniga ~'+num(p,1)+' bet')+' · '+D+' kun · '+fshort(pd(x.start))+' – '+fdate(pd(planEnd(x)))};
const pinfoTxt=p=>{const i=pageInfo(p);return`${p}-bet · ${i.juz}-juz · ${SN[i.sura]} surasi`};

/* ---------- CSS ---------- */
const CSS=`<style>
#xatm .xt-tabs{margin-bottom:16px}
#xatm .xt-hero{display:grid;grid-template-columns:150px minmax(0,1fr);gap:18px;align-items:center}
#xatm .xt-ring{width:150px;height:150px;display:block}
#xatm .xt-ring text{fill:var(--ink)}
#xatm .xt-st{border-radius:var(--r);padding:10px 14px;font-weight:500}
#xatm .xt-st.ok{background:color-mix(in srgb,var(--ok) 14%,transparent);color:var(--ok)}
#xatm .xt-st.warn{background:color-mix(in srgb,var(--warn) 16%,transparent);color:var(--warn)}
#xatm .xt-st.info{background:var(--accs);color:var(--acc2)}
#xatm .xt-tm{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;background:var(--accs);border-radius:14px;padding:10px 14px;margin-bottom:14px}
#xatm .xt-tm b.mono{font-size:26px;color:var(--acc2)}
#xatm .xt-juz{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px}
#xatm .xt-juz button{background:var(--soft);color:var(--ink);padding:6px 4px;min-height:58px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-weight:600;position:relative;overflow:hidden;border-radius:10px;line-height:1.1}
#xatm .xt-juz button small{font-size:11px;color:var(--mut);font-weight:500;position:relative}
#xatm .xt-juz button b{position:relative}
#xatm .xt-juz button i{position:absolute;left:0;bottom:0;top:0;background:color-mix(in srgb,var(--ok) 30%,transparent)}
#xatm .xt-juz button.full{background:var(--ok);color:#fff}#xatm .xt-juz button.full small{color:#fff}
#xatm .xt-juz button.cur{box-shadow:inset 0 0 0 2px var(--acc)}
#xatm .xt-map{display:flex;flex-direction:column;gap:3px}
#xatm .xt-mr{display:grid;grid-template-columns:34px minmax(0,1fr);gap:6px;align-items:center;font-size:11px;color:var(--mut)}
#xatm .xt-mc{display:grid;grid-template-columns:repeat(23,minmax(0,1fr));gap:2px}
#xatm .xt-mc button{min-height:0;height:14px;padding:0;border-radius:3px;background:var(--soft2);border:0}
#xatm .xt-mc button.r{background:var(--ok)}
#xatm .xt-mc button.bm{background:var(--acc);box-shadow:0 0 0 2px color-mix(in srgb,var(--acc) 40%,transparent)}
#xatm .xt-mc button:hover{outline:2px solid var(--ink);outline-offset:0}
#xatm .xt-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;max-width:420px}
#xatm .xt-cal span{text-align:center;font-size:12px;color:var(--mut)}
#xatm .xt-cal div{aspect-ratio:1;border-radius:8px;background:var(--soft);display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:12px;color:var(--mut);line-height:1.1}
#xatm .xt-cal div b{font-size:11px;font-weight:600}
#xatm .xt-cal div.l1{background:color-mix(in srgb,var(--ok) 30%,var(--soft));color:var(--ink)}
#xatm .xt-cal div.l2{background:var(--ok);color:#fff}
#xatm .xt-cal div.td{box-shadow:inset 0 0 0 2px var(--ink)}
#xatm .xt-cal div.pl{outline:1px dashed var(--line);outline-offset:-3px}
#xatm .xt-sug{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}
#xatm .xt-sug button{background:var(--soft);color:var(--ink);text-align:left;white-space:normal;display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:14px 16px;font-weight:600;line-height:1.25;min-height:86px}
#xatm .xt-sug button small{color:var(--mut);font-weight:400;font-size:13px}
#xatm .xt-sug button:hover{background:var(--soft2)}
#xatm .xt-g td,#xatm .xt-g th{padding:6px 6px}
#xatm .xt-g select{min-height:38px;padding:4px 8px;font-size:15px}
#xatm .xt-g tr.dn td{color:var(--mut)}
#xatm .xt-ppl{display:flex;flex-wrap:wrap;gap:6px}
#xatm .xt-note{font-size:13px;color:var(--mut);border-left:3px solid var(--line);padding-left:10px}
@media(max-width:600px){#xatm .xt-hero{grid-template-columns:110px minmax(0,1fr);gap:12px}#xatm .xt-ring{width:110px;height:110px}#xatm .xt-mc button{height:11px}#xatm .xt-mc{gap:1px}#xatm .xt-mr{grid-template-columns:28px minmax(0,1fr);gap:4px}}
</style>`;
function ring(pct,big,small){const R=42,C=2*Math.PI*R;return`<svg class="xt-ring" viewBox="0 0 100 100" role="img" aria-label="Xatm jarayoni: ${Math.round(pct)} foiz"><circle cx="50" cy="50" r="${R}" fill="none" stroke="var(--soft2)" stroke-width="9"/><circle cx="50" cy="50" r="${R}" fill="none" stroke="var(--ok)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${(C*(1-Math.min(1,pct/100))).toFixed(2)}" transform="rotate(-90 50 50)"/><text x="50" y="50" text-anchor="middle" font-size="19" font-weight="700">${esc(big)}</text><text x="50" y="66" text-anchor="middle" font-size="10" opacity=".7">${esc(small)}</text></svg>`}

/* ---------- chizish ---------- */
function render(){if(!el)return;el.innerHTML=CSS+`<div class="head"><div><h2>Qur’on xatmi</h2><p class="sub">O‘qish rejasi, kunlik maqsad, juzlar xaritasi va guruh bilan xatm. Madina mushafi — 604 bet, 30 juz, 114 sura.</p></div><button type="button" data-a="newx">+ Yangi xatm</button></div>
 <div id="xt-tm"></div><div class="seg xt-tabs" role="tablist" id="xt-tabs">${TABS.map(([k,l])=>`<button type="button" role="tab" data-a="tab" data-t="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}">${l}</button>`).join('')}</div><div id="xt-body"></div>`;draw()}
function draw(){const B=$('xt-body');if(!B)return;({bugun:drawToday,xarita:drawMap,kal:drawCal,tarix:drawHist,guruh:drawGroup})[st.ui.tab](B);drawTimer()}
function setTab(t){st.ui.tab=t;$$('#xt-tabs button',el).forEach(b=>{const on=b.dataset.t==t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});save();draw()}
function drawTimer(){const T=$('xt-tm');if(!T)return;const tm=st.tmr;if(!tm){T.hidden=true;T.innerHTML='';return}T.hidden=false;const sec=(Date.now()-tm.at)/1000;const o=T.querySelector&&T.querySelector('b.mono');
 if(o&&T.dataset.on){o.textContent=clock(sec);return}T.dataset.on='1';
 T.innerHTML=`<div><div class="muted tiny">Tilovat vaqti</div><b class="mono" role="timer" aria-label="O‘qish vaqti">${clock(sec)}</b></div><div class="row tight"><button type="button" class="ghost sm" data-a="tmx">Bekor qilish</button><button type="button" class="sm" data-a="tmstop">To‘xtatish va yozish</button></div>`}
function startTick(){stopTick();if(st.tmr)tmT=setInterval(drawTimer,1000)}
function stopTick(){if(tmT){clearInterval(tmT);tmT=null}}
const SUG=[['month','Bir oyda xatm','30 kun · kuniga ~20 bet (1 juz)'],['ramazon','Ramazon xatmi','30 kun · har kuni 1 juz'],['ppd10','Kuniga 10 bet','≈ 61 kun — ikki oyda bir xatm'],['ppd5','Kuniga 5 bet','≈ 121 kun — yengil, barqaror reja'],['week','Bir haftada xatm','7 kun · kuniga ~86 bet (≈ 4,3 juz)'],['custom','O‘zim sozlayman','Sana, bet yoki juz bo‘yicha reja']];
function drawToday(B){const x=cur();const td=today();
 if(!x){B.innerHTML=`<div class="empty" style="margin-bottom:16px"><b style="font-size:18px;color:var(--ink)">Hozircha faol xatm yo‘q</b><br>Qulay rejani tanlang — kunlik maqsad avtomatik hisoblanadi. Masalan, <b>kuniga 20 bet</b> o‘qilsa, xatm bir oyda yakunlanadi.</div>
  <div class="xt-sug">${SUG.map(([k,t,d])=>`<button type="button" data-a="sug" data-k="${k}">${t}<small>${d}</small></button>`).join('')}</div>
  ${st.x.length?`<p class="muted small" style="margin-top:16px">Avvalgi xatmlar “Xatmlar” bo‘limida saqlangan (${st.x.length} ta).</p>`:''}
  <p class="xt-note" style="margin-top:16px">Ilovada Qur’on matni yo‘q — faqat sahifa, juz va suralar tuzilmasi. O‘qish uchun o‘z mushafingizdan foydalaning.</p>`;return}
 const r=status(x,td);const nx=nextPage(x);const ds_=allDates();const sk=streak(ds_,td);
 const msg=r.st=='done'?['ok',`Xatm yakunlangan${x.fin?' — '+fdate(pd(x.fin)):''}. Alloh qabul qilsin!`]:r.st=='free'?['info','Erkin reja: o‘z sur’atingizda o‘qing.']:r.st=='wait'?['info',`Reja ${fdate(pd(x.start))} kuni boshlanadi.`]:r.st=='late'?['warn',`Reja muddati o‘tdi. Qolgan ${r.left} betni imkon qadar tezroq o‘qib tugating.`]:r.st=='behind'?['warn',`Rejadan ${r.diff} bet ortdasiz. Qolgan kunlarga teng taqsimlansa — kuniga ${r.even} bet.`]:r.st=='ahead'?['ok',`Rejadan ${r.diff} bet oldindasiz. Barakalla!`]:r.st=='ok'?['ok','Bugungi maqsad bajarildi. Barakalla!']:['info',`Bugun yana ${r.rem} bet o‘qilsa, reja bajariladi.`];
 B.innerHTML=`<div class="xt-hero">${ring(r.pct,Math.floor(r.pct)+'%',r.P+' / '+NP)}<div class="stack" style="min-width:0"><div><h3 style="margin:0">${esc(x.name)}</h3><span class="muted small">${esc(planTxt(x))}</span></div>
   <div class="xt-st ${msg[0]}" role="status">${esc(msg[1])}</div>
   ${r.st!='done'?`<div class="small">Keyingi o‘qiladigan joy: <b>${nx?esc(pinfoTxt(nx)):'—'}</b></div>`:''}</div></div>
  <div class="grid" style="margin:16px 0"><div class="stat hi"><small>Bugungi maqsad</small><b>${r.st=='free'||r.st=='done'?'—':r.need+' bet'}</b><small>${r.st=='free'||r.st=='done'?'':'o‘qildi: '+r.doneToday+' bet'}</small></div><div class="stat"><small>Qoldi</small><b>${r.left} bet</b><small>${Math.ceil(r.left/20)} juzga yaqin</small></div><div class="stat"><small>Kun</small><b>${r.days?Math.max(0,Math.min(r.day,r.days))+' / '+r.days:r.day>0?r.day+'-kun':'—'}</b><small>${r.proj&&r.st!='done'?'shu sur’atda: '+fshort(pd(r.proj)):''}</small></div><div class="stat"><small>Seriya</small><b>${sk} kun</b><small>eng uzuni ${longest(ds_)} kun</small></div></div>
  ${r.st!='done'?`<div class="box stack"><b>O‘qiganingizni yozing</b>
   <div class="row tight">${r.rem>0&&nx?`<button type="button" data-a="qtoday">Bugungi ${r.rem} bet o‘qildi</button>`:''}<button type="button" class="${r.rem>0?'ghost ':''}sm" data-a="qplus" data-n="1">+1 bet</button><button type="button" class="ghost sm" data-a="qplus" data-n="2">+2 bet</button><button type="button" class="ghost sm" data-a="qplus" data-n="5">+5 bet</button><button type="button" class="ghost sm" data-a="qplus" data-n="10">+10 bet</button><button type="button" class="ghost sm" data-a="qjuz">Joriy juz oxirigacha</button></div>
   <div class="row tight"><input id="xt-to" inputmode="numeric" placeholder="Qaysi betgacha o‘qidingiz?" aria-label="Qaysi betgacha o‘qidingiz" autocomplete="off" style="flex:1 1 160px"><button type="button" class="sm" data-a="qto">Yozish</button><button type="button" class="ghost sm" data-a="logm">Batafsil…</button><button type="button" class="ghost sm" data-a="tmstart" ${st.tmr?'disabled':''}>Taymer</button></div>
   <p class="tiny muted" style="margin:0">Yozuvlar ${nx||1}-betdan boshlanadi. Takror o‘qilgan betlar ikki marta sanalmaydi.</p></div>`:`<div class="row"><button type="button" data-a="newx">Yangi xatm boshlash</button><button type="button" class="ghost sm" data-a="share">Natijani nusxalash</button></div>`}
  ${todayList(x,td)}
  <div class="row" style="margin-top:14px"><button type="button" class="ghost sm" data-a="editx">Rejani o‘zgartirish</button><button type="button" class="ghost sm" data-a="setbm">Xatcho‘p: ${x.bm?x.bm+'-bet':'qo‘yilmagan'}</button><button type="button" class="ghost sm" data-a="share">Holatni nusxalash</button></div>`}
function todayList(x,td){const L=x.log.filter(e=>e.d==td);if(!L.length)return'';return`<h3>Bugungi yozuvlar</h3><ul class="list">${L.map(e=>`<li><span class="grow">${e.f==e.t?e.f+'-bet':e.f+'–'+e.t+'-betlar'} <span class="muted small">· ${e.t-e.f+1} bet${e.m?' · '+fmtMin(e.m):''} · ${esc(SN[suraAt(e.f)])}</span></span><button type="button" class="x" data-a="ldel" data-id="${e.id}" aria-label="Yozuvni o‘chirish">×</button></li>`).join('')}</ul>`}
function drawMap(B){const x=cur();const m=x?readSet(x.log):new Uint8Array(NP+1);const bm=x?+x.bm||0:0;const nx=x?nextPage(x):0;const q=(st.ui.q||'').toLowerCase().trim();
 let jz='';for(let j=1;j<=30;j++){const[a,b]=juzRange(j);let n=0;for(let p=a;p<=b;p++)n+=m[p];const pc=n/(b-a+1)*100;jz+=`<button type="button" data-a="juz" data-j="${j}" class="${pc>=100?'full':''}${nx&&juzOf(nx)==j?' cur':''}" aria-label="${j}-juz, ${a}–${b}-betlar, ${Math.round(pc)} foiz o‘qilgan"><i style="width:${pc>=100?0:pc}%"></i><b>${j}</b><small>${Math.round(pc)}%</small></button>`}
 let mp='';for(let j=1;j<=30;j++){const[a,b]=juzRange(j);let c='';for(let p=a;p<=b;p++)c+=`<button type="button" data-a="pg" data-p="${p}" class="${p==bm?'bm':m[p]?'r':''}" aria-label="${p}-bet${m[p]?', o‘qilgan':''}${p==bm?', xatcho‘p':''}"></button>`;mp+=`<div class="xt-mr"><span>${j}</span><div class="xt-mc">${c}</div></div>`}
 const L=[];for(let i=0;i<114;i++){if(q&&!(SN[i].toLowerCase().includes(q)||String(i+1)==q))continue;const[a,b]=suraRange(i);let n=0;for(let p=a;p<=b;p++)n+=m[p];L.push(`<tr><td class="n">${i+1}</td><td><b>${esc(SN[i])}</b></td><td class="n">${AY[i]}</td><td class="n">${a}${b>a?'–'+b:''}</td><td class="n">${juzOf(a)}</td><td class="n">${n==b-a+1?'<span class="ok">✓</span>':n?Math.round(n/(b-a+1)*100)+'%':''}</td><td>${x?`<button type="button" class="ghost sm" data-a="sura" data-i="${i}" aria-label="${esc(SN[i])} surasini o‘qidim">O‘qidim</button>`:''}</td></tr>`)}
 B.innerHTML=`${x?'':'<p class="muted">Faol xatm yo‘q — xarita faqat ma’lumot sifatida ko‘rsatilmoqda.</p>'}
 <h3 style="margin-top:0">30 juz</h3><div class="xt-juz">${jz}</div>
 <h3>Sahifalar xaritasi <span class="muted small">har qator — bitta juz</span></h3><div class="xt-map" role="group" aria-label="604 bet xaritasi">${mp}</div>
 <div class="row small muted" style="margin-top:8px;gap:14px"><span><span class="dotc" style="background:var(--ok)"></span> o‘qilgan</span><span><span class="dotc" style="background:var(--acc)"></span> xatcho‘p</span><span><span class="dotc" style="background:var(--soft2)"></span> o‘qilmagan</span></div>
 <h3>114 sura</h3><div class="row" style="margin-bottom:8px"><input id="xt-q" placeholder="Sura nomi yoki raqami…" value="${esc(st.ui.q||'')}" aria-label="Surani qidirish" autocomplete="off"></div>
 <div class="scroll"><table class="xt-g"><tr><th class="n">№</th><th>Sura</th><th class="n">Oyat</th><th class="n">Bet</th><th class="n">Juz</th><th class="n"></th><th></th></tr>${L.join('')||'<tr><td colspan="7" class="muted">Topilmadi</td></tr>'}</table></div>
 <p class="tiny muted">Jami: 114 sura, ${AY.reduce((a,b)=>a+b,0)} oyat, ${NP} bet. Sura chegaralari sahifa bo‘yicha taxminiy: bir betda bir nechta sura bo‘lishi mumkin.</p>`}
function drawCal(B){const x=cur();const td=today();const cm=st.ui.cm;const f=pd(cm+'-01');const mo=f.getMonth(),yy=f.getFullYear();const nd=new Date(yy,mo+1,0).getDate();const lead=(f.getDay()+6)%7;
 const per={};st.x.forEach(z=>z.log.forEach(e=>{per[e.d]=(per[e.d]||0)+Math.max(0,e.t-e.f+1)}));const goal=x&&planDays(x)?Math.ceil(ppdOf(x)):0;
 let h=['Du','Se','Ch','Pa','Ju','Sh','Ya'].map(z=>`<span>${z}</span>`).join('');for(let i=0;i<lead;i++)h+='<span></span>';let md=0,mp=0;
 const ps=x?x.start:'',pe=x?planEnd(x):'';
 for(let d=1;d<=nd;d++){const k=ds(new Date(yy,mo,d));const v=per[k]||0;if(v){md++;mp+=v}const l=!v?'':goal&&v<goal?'l1':'l2';const inPlan=ps&&k>=ps&&(!pe||k<=pe);
  h+=`<div class="${l}${k==td?' td':''}${inPlan&&!v?' pl':''}" title="${fdate(pd(k))}: ${v} bet" role="img" aria-label="${fdate(pd(k))}: ${v} bet${inPlan?', reja kuni':''}">${d}${v?`<b>${v}</b>`:''}</div>`}
 const L=x?x.log.slice().sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:b.t-a.t).slice(0,60):[];
 const tot=x?x.log.reduce((a,e)=>a+(+e.m||0),0):0;
 B.innerHTML=`<div class="split"><div><div class="row between" style="max-width:420px;margin-bottom:8px"><button type="button" class="ghost sm" data-a="cm" data-n="-1" aria-label="Oldingi oy">‹</button><b>${cap(OYLAR[mo])} ${yy}</b><button type="button" class="ghost sm" data-a="cm" data-n="1" aria-label="Keyingi oy">›</button></div><div class="xt-cal">${h}</div>
  <p class="small muted">${md} kun o‘qildi · ${mp} bet.${goal?` Yashil — kunlik maqsad (${goal} bet) bajarilgan, och yashil — qisman. Punktir — reja kunlari.`:''}</p></div>
  <div><h3 style="margin-top:0">Yozuvlar${x?' — '+esc(x.name):''}</h3>${L.length?`<div class="scroll"><table><tr><th>Sana</th><th>Betlar</th><th class="n">Soni</th><th class="n">Vaqt</th><th></th></tr>${L.map(e=>`<tr><td>${fshort(pd(e.d))}</td><td>${e.f}–${e.t} <span class="muted tiny">${esc(SN[suraAt(e.f)])}</span></td><td class="n">${e.t-e.f+1}</td><td class="n">${e.m?fmtMin(e.m):'—'}</td><td><button type="button" class="x" data-a="ldel" data-id="${e.id}" aria-label="Yozuvni o‘chirish">×</button></td></tr>`).join('')}</table></div>${tot?`<p class="small muted">Jami tilovat vaqti: ${fmtMin(tot)}</p>`:''}`:'<p class="muted">Hali yozuv yo‘q.</p>'}</div></div>`}
function drawHist(B){const td=today();const L=st.x.slice().sort((a,b)=>(b.at||0)-(a.at||0));const done=st.x.filter(x=>x.fin);
 B.innerHTML=`<div class="grid" style="margin-bottom:14px"><div class="stat hi"><small>Yakunlangan xatmlar</small><b>${done.length}</b></div><div class="stat"><small>Jami o‘qilgan</small><b>${num(st.x.reduce((a,x)=>a+pagesRead(x.log),0))} bet</b></div><div class="stat"><small>O‘qilgan kunlar</small><b>${new Set(allDates()).size}</b></div><div class="stat"><small>Eng tez xatm</small><b>${done.length?Math.min(...done.map(x=>dayDiff(pd(x.start),pd(x.fin))+1))+' kun':'—'}</b></div></div>
 ${L.length?`<ul class="list">${L.map(x=>{const P=pagesRead(x.log);const r=x.fin?null:status(x,td);return`<li style="flex-wrap:wrap"><span class="dotc" style="background:${x.fin?'var(--ok)':x.id==st.cur?'var(--acc)':'var(--mut)'}"></span><span class="grow" style="min-width:180px"><b>${esc(x.name)}</b>${x.id==st.cur?' <span class="tag acc">faol</span>':''}<br><span class="muted small">${esc(typeN(x.type))} · ${fshort(pd(x.start))}${x.fin?' – '+fdate(pd(x.fin))+' · '+(dayDiff(pd(x.start),pd(x.fin))+1)+' kunda yakunlandi':' · '+P+' / '+NP+' bet ('+Math.floor(P/NP*100)+'%)'+(r&&r.st=='behind'?' · rejadan ortda':'')}</span></span>
  <span class="row tight">${!x.fin&&x.id!=st.cur?`<button type="button" class="ghost sm" data-a="act" data-id="${x.id}">Faol qilish</button>`:''}<button type="button" class="ghost sm" data-a="ren" data-id="${x.id}">Nomi</button><button type="button" class="x" data-a="xdel" data-id="${x.id}" aria-label="Xatmni o‘chirish">×</button></span></li>`}).join('')}</ul>`:'<div class="empty">Hali xatm yo‘q. “Yangi xatm” tugmasi bilan reja tuzing.</div>'}
 <div class="row" style="margin-top:14px"><button type="button" data-a="newx">+ Yangi xatm</button>${st.x.length?'<button type="button" class="ghost sm" data-a="hcopy">Tarixni nusxalash</button>':''}</div>`}
function drawGroup(B){const g=st.grp.find(z=>z.id==st.ui.g)||st.grp[0];
 const head=`<div class="row" style="margin-bottom:12px">${st.grp.length>1?`<select id="xt-gsel" aria-label="Guruhni tanlash" style="flex:1 1 200px">${st.grp.map(z=>`<option value="${z.id}" ${g&&z.id==g.id?'selected':''}>${esc(z.name)}</option>`).join('')}</select>`:''}<button type="button" class="${g?'ghost sm':''}" data-a="gnew">+ Yangi guruh xatmi</button></div>`;
 if(!g){B.innerHTML=head+`<div class="empty">Guruh xatmida 30 juz ishtirokchilar orasida taqsimlanadi — har kim o‘z ulushini o‘qiydi va belgilaydi. Masalan, oila, do‘stlar yoki mahalla bilan birgalikda xatm qilish uchun.</div>`;return}
 const n=g.people.length;const dn=Object.keys(g.done).filter(j=>g.done[j]).length;
 const per=g.people.map((p,k)=>{const js=[];for(let j=1;j<=30;j++)if(+g.asg[j]===k)js.push(j);return{p,k,js,d:js.filter(j=>g.done[j]).length}});
 const un=[];for(let j=1;j<=30;j++)if(g.asg[j]==null||g.asg[j]===''||+g.asg[j]>=n)un.push(j);
 B.innerHTML=head+`<div class="xt-hero">${ring(dn/30*100,dn+'/30','juz')}<div class="stack"><div><h3 style="margin:0">${esc(g.name)}</h3><span class="muted small">${n} ishtirokchi${g.dl?' · muddat: '+fdate(pd(g.dl)):''}${g.dl&&dn<30?' · '+Math.max(0,dayDiff(pd(today()),pd(g.dl)))+' kun qoldi':''}</span></div>
  ${dn>=30?'<div class="xt-st ok">Guruh xatmi yakunlandi. Alloh qabul qilsin!</div>':un.length?`<div class="xt-st warn">${un.length} ta juz hali hech kimga biriktirilmagan.</div>`:''}
  <div class="row tight"><button type="button" class="sm" data-a="gcopy">Taqsimotni nusxalash</button><button type="button" class="ghost sm" data-a="gadd">Ishtirokchi qo‘shish</button><button type="button" class="ghost sm" data-a="gredo">Qayta taqsimlash</button><button type="button" class="ghost sm" data-a="gshuf">Aralashtirish</button><button type="button" class="ghost sm" data-a="gedit">Tahrirlash</button><button type="button" class="danger sm" data-a="gdel">O‘chirish</button></div></div></div>
 <h3>Ishtirokchilar</h3><div class="xt-ppl">${per.map(o=>`<span class="chip" title="${o.js.join(', ')}-juzlar">${esc(o.p)} · ${o.js.length?o.d+'/'+o.js.length:'juz yo‘q'}${o.js.length&&o.d==o.js.length?' <span class="ok">✓</span>':''}</span>`).join('')||'<span class="muted">Ishtirokchi yo‘q</span>'}</div>
 <h3>30 juz taqsimoti</h3><div class="scroll"><table class="xt-g"><tr><th class="n">Juz</th><th>Betlar</th><th>Kim o‘qiydi</th><th>O‘qildi</th></tr>${Array.from({length:30},(_,i)=>{const j=i+1;const[a,b]=juzRange(j);const k=g.asg[j];return`<tr class="${g.done[j]?'dn':''}"><td class="n"><b>${j}</b></td><td class="small">${a}–${b} <span class="muted tiny">${esc(SN[JS[i][0]-1])} ${JS[i][1]}</span></td><td><select data-gj="${j}" aria-label="${j}-juzni o‘qiydigan kishi"><option value="">— tanlanmagan —</option>${g.people.map((p,q)=>`<option value="${q}" ${k!==''&&k!=null&&+k===q?'selected':''}>${esc(p)}</option>`).join('')}</select></td><td><label class="ck" style="min-height:38px"><input type="checkbox" data-gd="${j}" ${g.done[j]?'checked':''} aria-label="${j}-juz o‘qildi"></label></td></tr>`}).join('')}</table></div>`}

/* ---------- amallar ---------- */
function mkX(o){return Object.assign({id:uid(),name:'Xatm',type:'date',start:today(),end:ds(addD(pd(today()),29)),ppd:20,jpd:1,rd:30,log:[],bm:0,fin:'',at:Date.now()},o)}
function addX(x){st.x.push(x);st.cur=x.id;st.ui.tab='bugun';save();render();toast(`“${x.name}” boshlandi. ${x.type=='free'?'':'Kuniga ~'+num(ppdOf(x),1)+' bet.'} Alloh oson qilsin!`)}
const xName=()=>{const n=st.x.length+1;return n+'-xatm'};
function sugPlan(k){const td=today();const o={month:{name:xName(),type:'date',end:ds(addD(pd(td),29))},ramazon:{name:'Ramazon xatmi',type:'ramazon',rd:30},ppd10:{name:xName(),type:'ppd',ppd:10},ppd5:{name:xName(),type:'ppd',ppd:5},week:{name:xName(),type:'date',end:ds(addD(pd(td),6))}}[k];return o?mkX(Object.assign({start:td},o)):null}
function logRange(x,f,t,o){o=o||{};f=Math.max(1,Math.round(+f||0));t=Math.min(NP,Math.round(+t||0));if(!(t>=f)){toast('Bet oralig‘i noto‘g‘ri: 1–604 oralig‘ida, “gacha” “dan” dan kichik bo‘lmasin');return false}
 const before=pagesRead(x.log);const e={id:uid(),d:o.d||today(),f,t,m:Math.max(0,Math.round(+o.m||0))};x.log.push(e);if(t>=(+x.bm||0)||!o.d||o.d==today())x.bm=t;const P=pagesRead(x.log);save();
 toast(`Yozildi: ${t-f+1} bet${P-before<t-f+1?' (yangi: '+(P-before)+')':''} · ${Math.floor(P/NP*100)}%`,{undo:()=>{x.log=x.log.filter(z=>z!==e);if(x.fin&&pagesRead(x.log)<NP)x.fin='';save();draw()}});
 if(P>=NP&&!x.fin){x.fin=o.d&&o.d>today()?today():(o.d||today());save();setTimeout(()=>modal('Xatm yakunlandi',`<p style="font-size:18px;margin-top:0">Tabriklaymiz! “${esc(x.name)}” yakunlandi.</p><p>${dayDiff(pd(x.start),pd(x.fin))+1} kun davomida ${NP} bet o‘qildi. Alloh qabul qilsin va xatm duosini ijobat qilsin.</p>`,[{label:'Yopish',value:null}]),200)}
 return true}
async function planForm(x){const n=!x;const td=today();x=x||mkX({name:xName(),start:td});
 const html=`<div class="stack"><label class="f">Nomi<input id="xtf-n" value="${esc(x.name)}" autocomplete="off"></label>
 <label class="f">Reja turi<select id="xtf-t">${TYPES.map(([k,l])=>`<option value="${k}" ${x.type==k?'selected':''}>${l}</option>`).join('')}</select></label>
 <div class="grid"><label class="f">Boshlanish sanasi<input type="date" id="xtf-s" value="${esc(x.start)}"></label>
 <label class="f" data-for="date">Tugatish sanasi<input type="date" id="xtf-e" value="${esc(x.end||ds(addD(pd(td),29)))}"></label>
 <label class="f" data-for="ppd">Kuniga necha bet<input id="xtf-p" inputmode="decimal" value="${esc(x.ppd||20)}" autocomplete="off"></label>
 <label class="f" data-for="juz">Kuniga necha juz<select id="xtf-j">${[.5,1,1.5,2,3,5,10].map(v=>`<option value="${v}" ${+x.jpd==v?'selected':''}>${num(v)} juz</option>`).join('')}</select></label>
 <label class="f" data-for="ramazon">Ramazon kunlari<select id="xtf-r">${[29,30].map(v=>`<option value="${v}" ${+(x.rd||30)==v?'selected':''}>${v} kun</option>`).join('')}</select></label></div>
 <p class="xt-note" id="xtf-pv" style="margin:0"></p></div>`;
 const read=m=>({name:m.querySelector('#xtf-n').value.trim()||xName(),type:m.querySelector('#xtf-t').value,start:m.querySelector('#xtf-s').value||td,end:m.querySelector('#xtf-e').value||td,ppd:Math.max(1,Math.min(NP,pnum(m.querySelector('#xtf-p').value)||20)),jpd:+m.querySelector('#xtf-j').value||1,rd:+m.querySelector('#xtf-r').value||30});
 const upd=m=>{const o=read(m);m.querySelectorAll('[data-for]').forEach(l=>l.hidden=l.dataset.for!=o.type);const pv=m.querySelector('#xtf-pv');if(o.type=='date'&&o.end<o.start){pv.textContent='Tugatish sanasi boshlanishdan oldin bo‘lmasin.';return}pv.textContent=o.type=='free'?'Muddatsiz reja: kunlik maqsad belgilanmaydi, faqat jarayon kuzatiladi.':planTxt(o)+'.'};
 const r=await modal(n?'Yangi xatm rejasi':'Rejani o‘zgartirish',html,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:n?'Boshlash':'Saqlash',value:read}],{onOpen:m=>{upd(m);m.addEventListener('input',()=>upd(m));m.addEventListener('change',()=>upd(m))}});
 if(!r)return;if(r.type=='date'&&r.end<r.start){toast('Tugatish sanasi boshlanishdan keyin bo‘lishi kerak');return}
 if(n)addX(mkX(r));else{Object.assign(x,r);save();draw();toast('Reja saqlandi')}}
async function logForm(x,pre){const nx=nextPage(x)||1;pre=pre||{};
 const html=`<div class="stack"><div class="grid"><label class="f">Juz bo‘yicha<select id="xtl-j"><option value="">—</option>${Array.from({length:30},(_,i)=>`<option value="${i+1}">${i+1}-juz (${juzRange(i+1).join('–')})</option>`).join('')}</select></label><label class="f">Sura bo‘yicha<select id="xtl-s"><option value="">—</option>${SN.map((s,i)=>`<option value="${i}">${i+1}. ${esc(s)}</option>`).join('')}</select></label></div>
 <div class="grid"><label class="f">Qaysi betdan<input id="xtl-f" inputmode="numeric" value="${pre.f||nx}" autocomplete="off"></label><label class="f">Qaysi betgacha<input id="xtl-t" inputmode="numeric" value="${pre.t||''}" autocomplete="off"></label><label class="f">Sana<input type="date" id="xtl-d" value="${today()}" max="${today()}"></label><label class="f">Vaqt, daqiqa (ixtiyoriy)<input id="xtl-m" inputmode="numeric" value="${pre.m||''}" autocomplete="off"></label></div><p class="xt-note" id="xtl-pv" style="margin:0"></p></div>`;
 const upd=m=>{const f=pnum(m.querySelector('#xtl-f').value),t=pnum(m.querySelector('#xtl-t').value);m.querySelector('#xtl-pv').textContent=f>=1&&t>=f&&t<=NP?`${t-f+1} bet: ${pinfoTxt(f)} → ${SN[suraAt(t)]}`:'Bet raqamlari 1 dan 604 gacha.'};
 const r=await modal('O‘qishni yozish',html,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Yozish',value:m=>({f:pnum(m.querySelector('#xtl-f').value),t:pnum(m.querySelector('#xtl-t').value),d:m.querySelector('#xtl-d').value||today(),m:pnum(m.querySelector('#xtl-m').value)||0})}],{enter:true,onOpen:m=>{upd(m);m.addEventListener('input',()=>upd(m));
   m.querySelector('#xtl-j').addEventListener('change',e=>{const j=+e.target.value;if(j){const[a,b]=juzRange(j);m.querySelector('#xtl-f').value=a;m.querySelector('#xtl-t').value=b;upd(m)}});
   m.querySelector('#xtl-s').addEventListener('change',e=>{if(e.target.value==='')return;const[a,b]=suraRange(+e.target.value);m.querySelector('#xtl-f').value=a;m.querySelector('#xtl-t').value=b;upd(m)});
   const t=m.querySelector('#xtl-t');if(t)setTimeout(()=>t.focus(),0)}});
 if(r&&logRange(x,r.f,r.t,{d:r.d,m:r.m})){if(r.m&&st.tmr){st.tmr=null;stopTick()}save();draw()}}
function groupText(g){const L=[`Guruh xatmi: ${g.name}`];if(g.dl)L.push('Muddat: '+fdate(pd(g.dl)));L.push('');
 for(let j=1;j<=30;j++){const[a,b]=juzRange(j);const k=g.asg[j];const who=k!==''&&k!=null&&g.people[+k]!=null?g.people[+k]:'—';L.push(`${j}-juz (${a}–${b}-betlar) — ${who}${g.done[j]?' ✓':''}`)}
 const dn=Object.keys(g.done).filter(j=>g.done[j]).length;L.push('',`O‘qildi: ${dn} / 30 juz`);return L.join('\n')}
async function groupForm(g){const n=!g;g=g||{name:'Oilaviy xatm',dl:ds(addD(pd(today()),6)),people:[]};
 const r=await modal(n?'Yangi guruh xatmi':'Guruhni tahrirlash',`<div class="stack"><label class="f">Nomi<input id="xtg-n" value="${esc(g.name)}" autocomplete="off"></label><label class="f">Muddat (ixtiyoriy)<input type="date" id="xtg-d" value="${esc(g.dl||'')}"></label><label class="f">Ishtirokchilar — har biri yangi qatorda<textarea id="xtg-p" style="min-height:140px" placeholder="Masalan:\nOtam\nOnam\nAkam">${esc(g.people.join('\n'))}</textarea></label><p class="tiny muted" style="margin:0">${n?'30 juz ishtirokchilar orasida ketma-ket, teng taqsimlanadi. Keyin har bir juzni qo‘lda boshqa kishiga o‘tkazish mumkin.':'Ishtirokchilar ro‘yxati o‘zgarsa, taqsimot qayta tuziladi; o‘qilgan juzlar belgisi saqlanadi.'}</p></div>`,
  [{label:'Bekor qilish',value:null,cls:'ghost'},{label:n?'Taqsimlash':'Saqlash',value:m=>({name:m.querySelector('#xtg-n').value.trim()||'Guruh xatmi',dl:m.querySelector('#xtg-d').value||'',people:m.querySelector('#xtg-p').value.split('\n').map(s=>s.trim()).filter(Boolean).slice(0,60)})}]);
 if(!r)return;if(!r.people.length){toast('Kamida bitta ishtirokchi yozing');return}
 if(n){const ng={id:uid(),name:r.name,dl:r.dl,people:r.people,asg:distribute(r.people.length),done:{},at:Date.now()};st.grp.push(ng);st.ui.g=ng.id;save();draw();toast(r.people.length>30?'30 juz birinchi 30 kishiga taqsimlandi':'Taqsimot tayyor. Uni nusxalab, guruhga yuboring.');return}
 const same=r.people.join('\n')==g.people.join('\n');Object.assign(g,{name:r.name,dl:r.dl});if(!same){g.people=r.people;g.asg=distribute(r.people.length)}save();draw();toast('Saqlandi')}

/* ---------- hodisalar ---------- */
async function onClick(e){const b=e.target.closest&&e.target.closest('[data-a]');if(!b||!el.contains(b))return;const a=b.dataset.a,d=b.dataset;const x=cur();
 if(a=='tab'){setTab(d.t);return}
 if(a=='newx'){if(x&&!x.fin&&!await confirmBox(`Faol xatm “${x.name}” saqlanib qoladi va “Xatmlar” bo‘limidan qayta faollashtirish mumkin. Yangi reja tuzamizmi?`,'Davom etish'))return;await planForm(null);return}
 if(a=='sug'){if(d.k=='custom'){await planForm(null);return}const nx=sugPlan(d.k);if(nx)addX(nx);return}
 if(a=='editx'){if(x)await planForm(x);return}
 if(a=='qtoday'){if(!x)return;const r=status(x,today());const nx=nextPage(x);if(nx&&r.rem>0&&logRange(x,nx,nx+r.rem-1))draw();return}
 if(a=='qplus'){if(!x)return;const nx=nextPage(x);if(!nx){toast('Barcha betlar o‘qilgan');return}if(logRange(x,nx,nx+(+d.n)-1))draw();return}
 if(a=='qjuz'){if(!x)return;const nx=nextPage(x);if(!nx)return;const j=juzOf(nx);if(logRange(x,nx,juzRange(j)[1]))draw();return}
 if(a=='qto'){if(!x)return;const inp=$('xt-to');const t=pnum(inp&&inp.value);const nx=nextPage(x)||1;if(!(t>=1)){toast('Bet raqamini kiriting');inp&&inp.focus&&inp.focus();return}if(t<nx){if(logRange(x,t,t))draw();return}if(logRange(x,nx,t))draw();return}
 if(a=='logm'){if(x)await logForm(x);return}
 if(a=='ldel'){if(!x)return;const i=x.log.findIndex(z=>z.id==d.id);if(i<0)return;const old=x.log.splice(i,1)[0];const of=x.fin;if(x.fin&&pagesRead(x.log)<NP)x.fin='';save();draw();toast('Yozuv o‘chirildi',{undo:()=>{x.log.splice(i,0,old);x.fin=of;save();draw()}});return}
 if(a=='setbm'){if(!x)return;const v=await promptBox('Xatcho‘p — qaysi betda to‘xtadingiz?',x.bm||'', '1–604');if(v==null)return;const p=Math.round(pnum(v));if(!(p>=1&&p<=NP)){toast('1 dan 604 gacha raqam kiriting');return}x.bm=p;save();draw();toast('Xatcho‘p: '+pinfoTxt(p));return}
 if(a=='share'){if(!x)return;const r=status(x,today());copy(`${x.name}: ${r.P} / ${NP} bet (${Math.floor(r.pct)}%)${x.fin?' — yakunlandi, '+fdate(pd(x.fin)):''}\n${planTxt(x)}${!x.fin&&x.bm?'\nXatcho‘p: '+pinfoTxt(x.bm):''}`,b);return}
 if(a=='tmstart'){if(st.tmr)return;st.tmr={at:Date.now()};save();drawTimer();startTick();draw();toast('Taymer boshlandi');return}
 if(a=='tmx'){if(await confirmBox('Taymer bekor qilinsinmi? Vaqt yozilmaydi.','Bekor qilish',true)){st.tmr=null;save();stopTick();const T=$('xt-tm');if(T)T.dataset.on='';draw()}return}
 if(a=='tmstop'){const tm=st.tmr;if(!tm)return;const mins=Math.max(1,Math.round((Date.now()-tm.at)/60000));if(!x){st.tmr=null;save();stopTick();draw();toast('Tilovat: '+fmtMin(mins));return}const T=$('xt-tm');if(T)T.dataset.on='';await logForm(x,{m:mins});return}
 if(a=='juz'){const j=+d.j;const[p1,p2]=juzRange(j);if(!x){toast(`${j}-juz: ${p1}–${p2}-betlar, ${SN[JS[j-1][0]-1]} ${JS[j-1][1]}-oyatdan boshlanadi`);return}
  const r=await modal(j+'-juz',`<p style="margin-top:0">${p1}–${p2}-betlar (${p2-p1+1} bet). ${esc(SN[JS[j-1][0]-1])} surasining ${JS[j-1][1]}-oyatidan boshlanadi.</p>`,[{label:'Yopish',value:null,cls:'ghost'},{label:'Xatcho‘p qo‘yish',value:'bm',cls:'ghost'},{label:'To‘liq o‘qidim',value:'read'}]);
  if(r=='read'&&logRange(x,p1,p2))draw();if(r=='bm'){x.bm=p1;save();draw()}return}
 if(a=='pg'){const p=+d.p;const i=pageInfo(p);if(!x){toast(pinfoTxt(p));return}const nx=nextPage(x)||1;
  const r=await modal(p+'-bet',`<p style="margin-top:0">${i.juz}-juz · ${esc(SN[i.sura])} surasi${i.starts.length?' · shu betda boshlanadi: '+i.starts.map(s=>esc(SN[s])).join(', '):''}</p>`,[{label:'Yopish',value:null,cls:'ghost'},{label:'Xatcho‘p',value:'bm',cls:'ghost'},{label:'Shu betni o‘qidim',value:'one',cls:'ghost'}].concat(p>=nx?[{label:`${nx}–${p}-betlarni o‘qidim`,value:'upto'}]:[]));
  if(r=='bm'){x.bm=p;save();draw();toast('Xatcho‘p: '+p+'-bet')}if(r=='one'&&logRange(x,p,p))draw();if(r=='upto'&&logRange(x,nx,p))draw();return}
 if(a=='sura'){if(!x)return;const i=+d.i;const[p1,p2]=suraRange(i);if(logRange(x,p1,p2))draw();return}
 if(a=='cm'){const z=pd(st.ui.cm+'-01');z.setMonth(z.getMonth()+ +d.n);st.ui.cm=ds(z).slice(0,7);save();draw();return}
 if(a=='act'){st.cur=d.id;save();setTab('bugun');toast('Faol xatm o‘zgardi');return}
 if(a=='ren'){const z=st.x.find(q=>q.id==d.id);if(!z)return;const v=await promptBox('Xatm nomi',z.name);if(v&&v.trim()){z.name=v.trim();save();draw()}return}
 if(a=='xdel'){const i=st.x.findIndex(q=>q.id==d.id);if(i<0)return;const z=st.x[i];if(!await confirmBox(`“${z.name}” va uning barcha yozuvlari o‘chirilsinmi?`,'O‘chirish',true))return;const wasCur=st.cur==z.id;st.x.splice(i,1);if(wasCur){const n=st.x.find(q=>!q.fin);st.cur=n?n.id:null}save();draw();toast('Xatm o‘chirildi',{undo:()=>{st.x.splice(i,0,z);if(wasCur)st.cur=z.id;save();draw()}});return}
 if(a=='hcopy'){copy('Xatmlar tarixi\n'+st.x.map(z=>`• ${z.name}: ${fdate(pd(z.start))}${z.fin?' – '+fdate(pd(z.fin))+' (yakunlandi)':' — '+pagesRead(z.log)+' / '+NP+' bet'}`).join('\n'),b);return}
 if(a=='gnew'){await groupForm(null);return}
 const g=st.grp.find(z=>z.id==st.ui.g)||st.grp[0];if(!g)return;
 if(a=='gcopy'){copy(groupText(g),b);return}
 if(a=='gedit'){await groupForm(g);return}
 if(a=='gadd'){const v=await promptBox('Yangi ishtirokchi ismi','','Ism');if(!v||!v.trim())return;g.people.push(v.trim());save();draw();toast('Qo‘shildi. Unga juz biriktirish uchun jadvaldan tanlang yoki “Qayta taqsimlash”ni bosing.');return}
 if(a=='gredo'||a=='gshuf'){if(!g.people.length)return;if(!await confirmBox(a=='gshuf'?'Ishtirokchilar tartibi tasodifiy aralashtirilib, juzlar qayta taqsimlansinmi?':'Juzlar ishtirokchilar orasida qaytadan teng taqsimlansinmi?','Taqsimlash'))return;
  const old=Object.assign({},g.asg),op=g.people.slice();if(a=='gshuf'){for(let i=g.people.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[g.people[i],g.people[j]]=[g.people[j],g.people[i]]}}g.asg=distribute(g.people.length);save();draw();toast('Qayta taqsimlandi',{undo:()=>{g.asg=old;g.people=op;save();draw()}});return}
 if(a=='gdel'){if(!await confirmBox(`“${g.name}” guruh xatmi o‘chirilsinmi?`,'O‘chirish',true))return;const i=st.grp.indexOf(g);st.grp.splice(i,1);st.ui.g='';save();draw();toast('Guruh o‘chirildi',{undo:()=>{st.grp.splice(i,0,g);save();draw()}})}}
function onChange(e){const t=e.target;const g=st.grp.find(z=>z.id==st.ui.g)||st.grp[0];
 if(t.id=='xt-gsel'){st.ui.g=t.value;save();draw();return}
 if(g&&t.dataset&&t.dataset.gj){g.asg[t.dataset.gj]=t.value===''?'':+t.value;save();return}
 if(g&&t.dataset&&t.dataset.gd){g.done[t.dataset.gd]=!!t.checked;save();draw();if(Object.keys(g.done).filter(j=>g.done[j]).length==30&&t.checked)toast('Guruh xatmi yakunlandi. Alloh qabul qilsin!')}}
function onInput(e){const t=e.target;if(t.id=='xt-q'){st.ui.q=t.value;const p=t.selectionStart;draw();const n=$('xt-q');if(n&&n.focus){n.focus();try{n.setSelectionRange(p,p)}catch(_){}}saveD()}}
function onKey(e){if(e.key=='Enter'&&e.target.id=='xt-to'){e.preventDefault();const b=el.querySelector('[data-a="qto"]');b&&b.click()}}

FI.app('xatm',{
 init(sec){el=sec;st=load();render();el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);el.addEventListener('keydown',onKey);
  el.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('#xt-tabs')&&(e.key=='ArrowRight'||e.key=='ArrowLeft')){const ks=TABS.map(z=>z[0]);const i=(ks.indexOf(st.ui.tab)+(e.key=='ArrowRight'?1:ks.length-1))%ks.length;setTab(ks[i]);const bs=$$('#xt-tabs button',el);bs[i]&&bs[i].focus()}})},
 onShow(){visible=true;if(!el)return;st=load();render();startTick()},
 onHide(){visible=false;stopTick();if(st)save()},
 summary(){const s=st||load();const x=s.x.find(z=>z.id==s.cur);if(s.tmr)return{value:clock((Date.now()-s.tmr.at)/1000),label:'tilovat davom etmoqda'};
  if(!x){const dn=s.x.filter(z=>z.fin).length;return{value:dn?dn+' ta xatm':'0 / 604',label:dn?'yakunlangan · yangi reja tuzing':'xatm rejasini tuzing'}}
  const r=status(x,today());return{value:r.P+' / '+NP,label:r.st=='done'?'xatm yakunlandi':r.st=='free'?'bet o‘qildi · erkin reja':r.rem>0?'bet · bugun yana '+r.rem+' bet':r.st=='behind'?'bet · rejadan '+r.diff+' bet ortda':'bet · bugungi maqsad bajarildi'}},
 _t:{SN,AY,SP,JP,JS,NP,juzRange,suraRange,juzOf,suraAt,pageInfo,juzCum,planDays,planEnd,target,ppdOf,readSet,pagesRead,nextPage,status,streak,longest,distribute,groupText,sugPlan,mkX}
});
})();
