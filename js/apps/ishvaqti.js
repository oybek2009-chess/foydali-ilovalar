/* ====== Ish vaqti hisobi ====== */
(function(){'use strict';
const {S,$,$$,esc,pad,ds,today,pd,addD,addM,num,pnum,uid,HKs,OYLAR,fdate,fshort,PAL,debounce,toast,modal,confirmBox,copy}=FI;
const K='ishvaqti';
const MIN=60000,HOUR=3600000,DAY=864e5;
const CUR={UZS:'so‘m',USD:'USD'};
const r2=x=>Math.round(x*100)/100;

/* ---------- sof funksiyalar ---------- */
const dayStart=t=>{const d=new Date(t);d.setHours(0,0,0,0);return d.getTime()};
const nextDay=t=>{const d=new Date(dayStart(t));d.setDate(d.getDate()+1);return d.getTime()};
const entEnd=(e,now)=>e.e==null?(now==null?Date.now():now):e.e;
const entDur=(e,now)=>Math.max(0,entEnd(e,now)-e.s);
/* yozuvni kunlarga bo‘lish (yarim tundan o‘tsa) */
function splitByDay(s,e){const out=[];let a=s,g=0;while(a<e&&g++<400){const b=Math.min(e,nextDay(a));out.push({day:ds(new Date(a)),s:a,e:b,ms:b-a});a=b}return out}
const clip=(s,e,from,to)=>{const a=Math.max(s,from),b=Math.min(e,to);return b>a?b-a:0};
/* yaxlitlash: min — daqiqa (0 — yo‘q), mode: up | near | down */
function roundMs(ms,min,mode){if(!min||ms<=0)return ms;const u=min*MIN;return mode=='near'?Math.round(ms/u)*u:mode=='down'?Math.floor(ms/u)*u:Math.ceil(ms/u)*u}
const earn=(ms,p)=>p&&+p.rate>0?ms/HOUR*p.rate:0;
const fmtHM=ms=>{const m=Math.round(Math.max(0,ms)/MIN);return Math.floor(m/60)+':'+pad(m%60)};
const fmtHMS=ms=>{const s=Math.floor(Math.max(0,ms)/1000);return Math.floor(s/3600)+':'+pad(Math.floor(s%3600/60))+':'+pad(s%60)};
const fmtLong=ms=>{const m=Math.round(Math.max(0,ms)/MIN),h=Math.floor(m/60),mm=m%60;return h&&mm?h+' soat '+mm+' daq':h?h+' soat':mm+' daq'};
const fmtMoney=(a,c)=>c=='USD'?num(r2(a),2)+' USD':num(Math.round(a))+' so‘m';
const hhmm=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())};
function weekStartOf(d,ws){ws=ws==null?1:ws;const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-(x.getDay()-ws+7)%7);return x}
/* hafta jadvali: loyiha × 7 kun */
function weekGrid(entries,start,now){const b=[];for(let i=0;i<=7;i++)b.push(addD(start,i).getTime());const rows={},cols=[0,0,0,0,0,0,0];let total=0;
 entries.forEach(e=>{const end=entEnd(e,now);for(let i=0;i<7;i++){const ms=clip(e.s,end,b[i],b[i+1]);if(ms){const r=rows[e.pid]||(rows[e.pid]={pid:e.pid,days:[0,0,0,0,0,0,0],total:0});r.days[i]+=ms;r.total+=ms;cols[i]+=ms;total+=ms}}});
 return{rows:Object.values(rows).sort((a,b)=>b.total-a.total),cols,total}}
/* davomiylikni o‘qish: 1:30 | 1,5 | 90m | 45 daq | 2 soat */
function parseDur(s){s=String(s||'').trim().toLowerCase().replace(/\s+/g,' ');if(!s)return null;let m;
 if((m=s.match(/^(\d+):(\d{1,2})(?::(\d{1,2}))?$/)))return(+m[1]*60+ +m[2])*MIN+(m[3]?+m[3]*1000:0);
 if((m=s.match(/^(\d+(?:[.,]\d+)?)\s*(m|min|daq|daqiqa)$/)))return Math.round(pnum(m[1])*MIN);
 if((m=s.match(/^(\d+(?:[.,]\d+)?)\s*(s|soat|h)?$/)))return Math.round(pnum(m[1])*HOUR);
 if((m=s.match(/^(\d+)\s*(?:s|soat|h)\s*(\d+)\s*(?:m|min|daq|daqiqa)?$/)))return(+m[1]*60+ +m[2])*MIN;
 return null}
const parseTags=s=>[...new Set(String(s||'').split(/[,#]/).map(x=>x.trim().toLowerCase()).filter(Boolean))].slice(0,12);
/* hisobot */
function report(entries,projects,o){const P={};projects.forEach(p=>P[p.id]=p);const g={};
 const tot={ms:0,raw:0,bill:0,n:0,earn:{UZS:0,USD:0},days:{}};
 entries.forEach(e=>{const p=P[e.pid];
  if(o.pid&&e.pid!=o.pid)return;if(o.client&&((p&&p.client)||'')!=o.client)return;if(o.tag&&!(e.tags||[]).includes(o.tag))return;
  if(o.bill=='y'&&!e.bill)return;if(o.bill=='n'&&e.bill)return;
  const end=entEnd(e,o.now),a=Math.max(e.s,o.from),b=Math.min(end,o.to);if(b<=a)return;
  const raw=b-a,ms=roundMs(raw,o.round,o.mode),cur=p&&p.cur||'UZS',money=e.bill?earn(ms,p):0;
  tot.ms+=ms;tot.raw+=raw;tot.n++;if(e.bill)tot.bill+=ms;tot.earn[cur]+=money;
  splitByDay(a,b).forEach(pc=>{tot.days[pc.day]=(tot.days[pc.day]||0)+ms*pc.ms/raw});
  const add=(key,lbl,col,part)=>{const x=g[key]||(g[key]={key,label:lbl,color:col,ms:0,bill:0,n:0,earn:{UZS:0,USD:0}});x.ms+=ms*part;if(e.bill)x.bill+=ms*part;x.n++;x.earn[cur]+=money*part};
  if(o.by=='tag'){const ts=e.tags&&e.tags.length?e.tags:[''];ts.forEach(t=>add('t:'+t,t?'#'+t:'Tegsiz','',1))}
  else if(o.by=='client'){const c=(p&&p.client)||'';add('c:'+c,c||'Mijozsiz','',1)}
  else if(o.by=='day'){splitByDay(a,b).forEach(pc=>add('d:'+pc.day,pc.day,'',pc.ms/raw))}
  else add('p:'+e.pid,p?p.name:'O‘chirilgan loyiha',p?p.color:'#888',1)});
 const groups=Object.values(g);if(o.by=='day')groups.sort((x,y)=>x.label.localeCompare(y.label));else groups.sort((x,y)=>y.ms-x.ms);
 return{groups,tot}}
const csvCell=v=>{const s=String(v==null?'':v);return/[;"\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
function toCSV(entries,projects,o){const P={};projects.forEach(p=>P[p.id]=p);
 const rows=[['Sana','Boshlanish','Tugash','Davomiylik (soat)','Yaxlitlangan (soat)','Loyiha','Mijoz','Izoh','Teglar','Hisoblanadi','Stavka','Valyuta','Summa']];
 entries.filter(e=>e.e!=null&&clip(e.s,e.e,o.from,o.to)).sort((a,b)=>a.s-b.s).forEach(e=>{const p=P[e.pid]||{},raw=clip(e.s,e.e,o.from,o.to),ms=roundMs(raw,o.round,o.mode);
  rows.push([ds(new Date(e.s)),hhmm(e.s),hhmm(e.e),num(raw/HOUR,2),num(ms/HOUR,2),p.name||'',p.client||'',e.note||'',(e.tags||[]).join(', '),e.bill?'ha':'yo‘q',p.rate||0,CUR[p.cur]||'so‘m',e.bill?(p.cur=='USD'?r2(earn(ms,p)):Math.round(earn(ms,p))):0])});
 return rows.map(r=>r.map(csvCell).join(';')).join('\n')}
function invoiceText(rep,projects,o){const P={};projects.forEach(p=>P[p.id]=p);const L=[];
 L.push('ISH VAQTI BO‘YICHA HISOB');L.push('Davr: '+o.period);if(o.client)L.push('Mijoz: '+o.client);if(o.who)L.push('Ijrochi: '+o.who);L.push('—'.repeat(28));
 let i=0;const byP={};(o.entries||[]).forEach(e=>{if(!e.bill)return;const end=entEnd(e,o.now),raw=clip(e.s,end,o.from,o.to);if(!raw)return;const p=P[e.pid];if(o.client&&((p&&p.client)||'')!=o.client)return;if(o.pid&&e.pid!=o.pid)return;if(o.tag&&!(e.tags||[]).includes(o.tag))return;
  const ms=roundMs(raw,o.round,o.mode);const x=byP[e.pid]||(byP[e.pid]={ms:0,items:[]});x.ms+=ms;x.items.push({e,ms})});
 const sums={UZS:0,USD:0};let hrs=0;
 Object.keys(byP).forEach(pid=>{const p=P[pid]||{name:'Loyiha',rate:0,cur:'UZS'},x=byP[pid],m=earn(x.ms,p);sums[p.cur||'UZS']+=m;hrs+=x.ms;
  L.push(`${++i}. ${p.name} — ${num(x.ms/HOUR,2)} soat × ${fmtMoney(+p.rate||0,p.cur)} = ${fmtMoney(m,p.cur)}`);
  if(o.detail)x.items.sort((a,b)=>a.e.s-b.e.s).forEach(it=>L.push(`   ${fshort(new Date(it.e.s))} ${hhmm(it.e.s)}–${it.e.e==null?'…':hhmm(it.e.e)} · ${fmtHM(it.ms)}${it.e.note?' · '+it.e.note:''}`))});
 if(!i)L.push('Hisoblanadigan yozuv yo‘q.');
 L.push('—'.repeat(28));L.push('Jami hisoblanadigan vaqt: '+num(hrs/HOUR,2)+' soat ('+fmtHM(hrs)+')');
 const ms=Object.keys(sums).filter(c=>sums[c]>0).map(c=>fmtMoney(sums[c],c));L.push('To‘lov uchun jami: '+(ms.length?ms.join(' + '):'0 so‘m'));
 if(sums.USD>0&&sums.UZS>0&&o.usd>0)L.push('So‘mda taxminan: '+fmtMoney(sums.UZS+sums.USD*o.usd,'UZS')+' (1 USD = '+num(o.usd)+' so‘m)');
 if(o.round)L.push('Yaxlitlash: har bir yozuv '+o.round+' daqiqagacha ('+({up:'yuqoriga',near:'eng yaqin',down:'pastga'}[o.mode]||'yuqoriga')+')');
 return L.join('\n')}

/* ---------- ma’lumot ---------- */
const SETDEF={round:0,mode:'up',goal:40,ws:1,idle:true,idleMin:20,nudge:false,usd:12800,bill:true,who:''};
function base(){return{v:1,projects:[],entries:[],run:null,set:Object.assign({},SETDEF),ui:{tab:'tm',day:'',wk:'',wv:'grid',per:'tw',from:'',to:'',by:'p',fp:'',fc:'',ft:'',fb:'',arch:false,detail:false,last:''}}}
function seed(){const st=base(),t=new Date();
 const P=(name,client,color,rate,cur,bill)=>{const p={id:uid(),name,client,color,rate,cur,bill,arch:false,note:''};st.projects.push(p);return p.id};
 const a=P('Sayt dizayni','Nur MChJ','#1d6fb8',120000,'UZS',true),b=P('Mobil ilova','Bahor savdo','#1f8a4c',15,'USD',true),c=P('Tarjima','Ilm nashriyoti','#b7791f',60000,'UZS',true),d=P('Ichki ishlar','','#6b7280',0,'UZS',false);
 const E=(dd,h1,m1,h2,m2,pid,note,tags,bill)=>{const x=addD(t,dd);const s=new Date(x.getFullYear(),x.getMonth(),x.getDate(),h1,m1).getTime();let e=new Date(x.getFullYear(),x.getMonth(),x.getDate(),h2,m2).getTime();if(e<=s)e+=DAY;if(e>Date.now())return;st.entries.push({id:uid(),pid,s,e,note,tags,bill})};
 for(let i=9;i>=1;i--){const wd=addD(t,-i).getDay();if(wd==0)continue;
  E(-i,9,0,10,45,a,'Bosh sahifa maketi',['dizayn'],true);
  if(wd!=6)E(-i,11,0,13,15,b,i%2?'Savat ekrani':'API bilan ulash',['dasturlash'],true);
  E(-i,14,0,14,30,d,'Pochta va rejalashtirish',['yig‘ilish'],false);
  if(i%3==0)E(-i,15,0,17,20,c,'Qo‘llanma tarjimasi',['tarjima'],true);
  if(i==4)E(-i,22,30,1,10,b,'Shoshilinch tuzatish',['dasturlash','tungi'],true)}
 E(0,9,15,10,40,a,'Ranglar palitrasi',['dizayn'],true);
 return st}
function fix(st){const b=base();st.set=Object.assign({},SETDEF,st.set||{});st.ui=Object.assign(b.ui,st.ui||{});
 if(!Array.isArray(st.projects))st.projects=[];if(!Array.isArray(st.entries))st.entries=[];
 st.projects.forEach(p=>{p.rate=+p.rate||0;if(!CUR[p.cur])p.cur='UZS';if(!p.color)p.color='#6b7280'});
 st.entries=st.entries.filter(e=>e&&isFinite(e.s)&&isFinite(e.e)&&e.e>e.s).map(e=>Object.assign(e,{tags:Array.isArray(e.tags)?e.tags:[],note:e.note||''}));
 if(st.run&&!isFinite(st.run.s))st.run=null;return st}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=seed();S.set(K,n);return n}

/* ---------- ilova holati ---------- */
let st=null,el=null,vis=false,tickT=null,idleT=null,lastAct=Date.now(),idleAsked=false,nudged=0;
const save=()=>S.set(K,st);
const snap=()=>JSON.stringify(st);
const restore=s=>{st=fix(JSON.parse(s));save();render()};
const proj=id=>st.projects.find(p=>p.id==id);
const pName=id=>{const p=proj(id);return p?p.name:'Loyihasiz'};
const pCol=id=>{const p=proj(id);return p?p.color:'#888'};
const all=now=>st.run?st.entries.concat([{id:'run',pid:st.run.pid,s:st.run.s,e:null,note:st.run.note,tags:st.run.tags||[],bill:st.run.bill}]):st.entries;
const curDay=()=>st.ui.day||today();
const curWeek=()=>weekStartOf(st.ui.wk?pd(st.ui.wk):new Date(),st.set.ws);
const wdLbl=i=>HKs[(st.set.ws+i)%7];
const dayTot=(day,now)=>{const a=pd(day).getTime(),b=nextDay(a);return all().reduce((s,e)=>s+clip(e.s,entEnd(e,now),a,b),0)};

const CSS=`<style>
#ishvaqti .iv-tabs{margin-bottom:14px}
#ishvaqti .iv-tm{display:grid;gap:10px;border:1px solid var(--line);border-radius:var(--r);padding:14px;margin-bottom:14px}
#ishvaqti .iv-tm.on{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc) inset}
#ishvaqti .iv-tmr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:8px}
#ishvaqti .iv-tmr2{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between}
#ishvaqti .iv-clock{font:700 clamp(34px,8vw,52px)/1 Geist,ui-monospace,monospace;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
#ishvaqti .iv-tm.on .iv-clock{color:var(--acc)}
#ishvaqti .iv-go{min-width:130px;min-height:52px;font-size:17px}
#ishvaqti .iv-dot{display:inline-block;width:11px;height:11px;border-radius:50%;flex:none;background:var(--c,#888)}
#ishvaqti .iv-quick{display:flex;gap:6px;flex-wrap:wrap}
#ishvaqti .iv-quick .chip{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#ishvaqti .iv-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px;margin-bottom:14px}
#ishvaqti .iv-stats .stat b{font-size:clamp(18px,2.2vw,24px)}
#ishvaqti .iv-nav{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:6px 0 10px}
#ishvaqti .iv-nav b{min-width:0;flex:1 1 150px;text-align:center}
#ishvaqti .iv-tl{position:relative;height:34px;background:var(--soft);border-radius:8px;overflow:hidden;margin:4px 0 2px}
#ishvaqti .iv-tl i{position:absolute;top:0;bottom:0;background:var(--c);opacity:.9;min-width:2px;border-radius:3px}
#ishvaqti .iv-tl i.run{background:repeating-linear-gradient(45deg,var(--c),var(--c) 6px,color-mix(in srgb,var(--c) 60%,transparent) 6px,color-mix(in srgb,var(--c) 60%,transparent) 12px)}
#ishvaqti .iv-tl.sm{height:18px;border-radius:5px;margin:0}
#ishvaqti .iv-tl .now{position:absolute;top:0;bottom:0;width:2px;background:var(--bad)}
#ishvaqti .iv-ticks{display:flex;justify-content:space-between;font-size:11px;color:var(--mut);font-variant-numeric:tabular-nums}
#ishvaqti .iv-wrow{display:grid;grid-template-columns:34px minmax(0,1fr) 52px;gap:8px;align-items:center;font-size:14px;margin:5px 0}
#ishvaqti .iv-wrow .n{text-align:right;font-variant-numeric:tabular-nums}
#ishvaqti .iv-ent{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 10px;align-items:start;padding:10px 0;border-bottom:1px solid var(--line)}
#ishvaqti .iv-ent .iv-dot{margin-top:6px}
#ishvaqti .iv-ent .t{font-weight:600;overflow-wrap:anywhere}
#ishvaqti .iv-ent .m{font-size:13px;color:var(--mut);overflow-wrap:anywhere}
#ishvaqti .iv-ent .d{font-weight:700;font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}
#ishvaqti .iv-ent .a{grid-column:2/-1;display:flex;flex-wrap:wrap;gap:4px}
#ishvaqti .iv-ent .a button{min-height:32px;padding:3px 10px;font-size:13px}
#ishvaqti .iv-gap{font-size:13px;color:var(--mut);padding:6px 0 6px 21px;border-bottom:1px dashed var(--line);display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#ishvaqti .iv-gap button{min-height:28px;padding:2px 10px;font-size:13px}
#ishvaqti .iv-grid td,#ishvaqti .iv-grid th{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;padding:7px 6px}
#ishvaqti .iv-grid td:first-child,#ishvaqti .iv-grid th:first-child{text-align:left;white-space:normal;min-width:110px}
#ishvaqti .iv-grid tr.tot td{font-weight:700;border-top:2px solid var(--line)}
#ishvaqti .iv-grid td.z{color:var(--mut);opacity:.5}
#ishvaqti .iv-grid th.td,#ishvaqti .iv-grid td.td{background:var(--accs)}
#ishvaqti .iv-goal{margin:10px 0 14px}
#ishvaqti .iv-goal .track{height:12px;margin-top:6px}
#ishvaqti .iv-filters{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:8px;margin:10px 0}
#ishvaqti .iv-rbar{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;padding:8px 0;border-bottom:1px solid var(--line);font-size:14px}
#ishvaqti .iv-rbar .bt{grid-column:1/-1;height:9px;background:var(--soft);border-radius:5px;overflow:hidden}
#ishvaqti .iv-rbar .bt i{display:block;height:100%;background:var(--c,var(--acc));border-radius:5px}
#ishvaqti .iv-rbar .v{text-align:right;font-variant-numeric:tabular-nums;font-weight:600}
#ishvaqti pre.iv-inv{white-space:pre-wrap;overflow-wrap:anywhere;background:var(--soft);border-radius:var(--r);padding:12px;font-size:13px;max-height:340px;overflow:auto;margin:8px 0}
#ishvaqti .iv-proj{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
#ishvaqti .iv-proj .a{grid-column:2/-1;display:flex;gap:4px;flex-wrap:wrap}
#ishvaqti .iv-proj .a button{min-height:32px;padding:3px 10px;font-size:13px}
#ishvaqti .iv-proj.arch{opacity:.6}
.iv-sw{display:flex;flex-wrap:wrap;gap:6px}
.iv-sw button{width:30px;height:30px;min-height:30px;padding:0;border-radius:50%;background:var(--c);border:2px solid transparent}
.iv-sw button.on{border-color:var(--ink);box-shadow:0 0 0 2px var(--card) inset}
.iv-m label.f{margin-bottom:8px}
.iv-m2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#ishvaqti .iv-bill{font-size:12px;font-weight:700;color:var(--ok)}
@media(max-width:520px){#ishvaqti .iv-tmr{grid-template-columns:1fr}#ishvaqti .iv-go{flex:1 1 100%}}
html.nomotion #ishvaqti *{transition:none!important}
</style>`;

const TABS=[['tm','Taymer'],['wk','Hafta'],['rp','Hisobot'],['pr','Loyihalar'],['st','Sozlamalar']];
function init(sec){el=sec;st=load();
 el.innerHTML=CSS+`<div class="head"><div><h2>Ish vaqti hisobi</h2><p class="sub">Loyihalar bo‘yicha vaqtni yozing: taymer yoki qo‘lda kiritish, haftalik jadval, daromad hisoboti va mijoz uchun hisob matni.</p></div></div>
 <div class="seg iv-tabs" role="tablist" aria-label="Bo‘limlar">${TABS.map(([k,t])=>`<button type="button" role="tab" data-tab="${k}">${t}</button>`).join('')}</div>
 <div id="iv-body"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);
 el.addEventListener('keydown',e=>{if(e.key=='Enter'&&(e.target.id=='iv-note'||e.target.id=='iv-tags')){e.preventDefault();if(!st.run)startTimer()}});
 ['pointerdown','keydown','wheel','touchstart'].forEach(ev=>document.addEventListener(ev,act,{passive:true,capture:true}));
 document.addEventListener('mousemove',actMove,{passive:true});
 idleT=setInterval(idleCheck,30000);
 render()}
let mvT=0;function actMove(){const n=Date.now();if(n-mvT>5000){mvT=n;act()}}
function act(){lastAct=Date.now()}

function render(){if(!el)return;$$('.iv-tabs button',el).forEach(b=>{const on=b.dataset.tab==st.ui.tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
 const t=st.ui.tab,b=$('iv-body');if(!b)return;
 b.innerHTML=t=='wk'?vWeek():t=='rp'?vRep():t=='pr'?vProj():t=='st'?vSet():vTimer();
 tick()}
function tick(){if(!st||!vis)return;const c=$('iv-clock');if(c&&st.run){const ms=Date.now()-st.run.s;c.textContent=fmtHMS(ms)}
 const td=$('iv-today');if(td)td.textContent=fmtHM(dayTot(today()));}

/* ---------- taymer ---------- */
const projOpts=(sel,withArch,none)=>(none?`<option value="">${esc(none)}</option>`:'')+st.projects.filter(p=>withArch||!p.arch||p.id==sel).map(p=>`<option value="${p.id}"${p.id==sel?' selected':''}>${esc(p.name)}${p.client?' · '+esc(p.client):''}</option>`).join('');
function vTimer(){const now=Date.now(),r=st.run,day=curDay(),isT=day==today();
 const ws=weekStartOf(new Date(),st.set.ws),wk=weekGrid(all(),ws,now).total,goal=st.set.goal*HOUR;
 const tE=report(all(),st.projects,{from:dayStart(now),to:nextDay(now),now,round:st.set.round,mode:st.set.mode});
 const earnT=Object.keys(tE.tot.earn).filter(c=>tE.tot.earn[c]>0).map(c=>fmtMoney(tE.tot.earn[c],c)).join(' + ')||'0';
 const selP=r?r.pid:(st.ui.last||(st.projects.find(p=>!p.arch)||{}).id||'');const selProj=proj(selP);
 const recent=[];const seen={};st.entries.slice().sort((a,b)=>b.s-a.s).forEach(e=>{const k=e.pid+'|'+e.note;if(!seen[k]&&recent.length<6&&proj(e.pid)&&!proj(e.pid).arch){seen[k]=1;recent.push(e)}});
 return `<div class="iv-tm${r?' on':''}" aria-live="off">
  <div class="iv-tmr"><label class="f">Loyiha<select id="iv-p">${projOpts(selP,false,'— Loyihasiz —')}</select></label>
  <label class="f">Nima ustida ishlayapsiz?<input id="iv-note" value="${esc(r?r.note:'')}" placeholder="Masalan: bosh sahifa maketi" autocomplete="off"></label></div>
  <div class="iv-tmr"><label class="f">Teglar (vergul bilan)<input id="iv-tags" value="${esc(r?(r.tags||[]).join(', '):'')}" placeholder="dizayn, yig‘ilish" autocomplete="off"></label>
  <div class="row" style="align-self:end"><label class="ck"><input type="checkbox" id="iv-bill" ${(r?r.bill:(selProj?selProj.bill:st.set.bill))?'checked':''}>Hisoblanadi (pullik)</label></div></div>
  <div class="iv-tmr2"><div><div class="iv-clock mono" id="iv-clock" role="timer" aria-label="O‘tgan vaqt">${r?fmtHMS(now-r.s):'0:00:00'}</div>
   <div class="muted small">${r?`<span class="iv-dot" style="--c:${pCol(r.pid)}"></span> ${esc(pName(r.pid))} · ${hhmm(r.s)} dan beri <button type="button" class="link" data-a="runstart">vaqtni o‘zgartirish</button>`:'Taymer to‘xtagan. <kbd>S</kbd> — boshlash/to‘xtatish'}</div></div>
   <div class="row tight">${r?`<button type="button" class="ghost sm" data-a="discard">Bekor qilish</button><button type="button" class="iv-go danger" data-a="stop">To‘xtatish</button>`:`<button type="button" class="iv-go" data-a="start">Boshlash</button>`}</div></div>
  ${recent.length?`<div><div class="muted tiny" style="margin-bottom:4px">Tez boshlash:</div><div class="iv-quick">${recent.map(e=>`<button type="button" class="chip" data-a="resume" data-id="${e.id}" title="Shu ishni yana boshlash"><span class="iv-dot" style="--c:${pCol(e.pid)}"></span>${esc(pName(e.pid))}${e.note?' · '+esc(e.note):''}</button>`).join('')}</div></div>`:''}
 </div>
 <div class="iv-stats">
  <div class="stat hi"><small>Bugun</small><b id="iv-today">${fmtHM(dayTot(today(),now))}</b></div>
  <div class="stat"><small>Bu hafta · maqsad ${num(st.set.goal)} soat</small><b>${fmtHM(wk)}</b><small>${goal?num(Math.min(999,wk/goal*100),0)+' %':''}</small></div>
  <div class="stat"><small>Bugungi daromad</small><b>${esc(earnT)}</b></div>
 </div>
 <div class="iv-nav"><button type="button" class="ghost sm" data-a="dprev" aria-label="Oldingi kun">‹</button><b>${esc(fdate(pd(day),true))}</b><button type="button" class="ghost sm" data-a="dnext" aria-label="Keyingi kun">›</button>${isT?'':'<button type="button" class="ghost sm" data-a="dtoday">Bugun</button>'}<input type="date" id="iv-dpick" value="${day}" aria-label="Kunni tanlash" style="width:auto;flex:0 1 160px"><button type="button" class="sm" data-a="add">+ Qo‘lda qo‘shish</button></div>
 ${timeline(day,now,false)}
 ${dayList(day,now)}`}
function timeline(day,now,sm){const a=pd(day).getTime(),b=nextDay(a),span=b-a;const segs=all().map(e=>{const s=Math.max(e.s,a),en=Math.min(entEnd(e,now),b);if(en<=s)return'';
  return`<i class="${e.e==null?'run':''}" style="--c:${pCol(e.pid)};left:${((s-a)/span*100).toFixed(3)}%;width:${((en-s)/span*100).toFixed(3)}%" title="${esc(pName(e.pid))} ${hhmm(s)}–${hhmm(en)}"></i>`}).join('');
 const nw=now>=a&&now<b?`<span class="now" style="left:${((now-a)/span*100).toFixed(2)}%"></span>`:'';
 if(sm)return`<div class="iv-tl sm" aria-hidden="true">${segs}${nw}</div>`;
 return`<div class="iv-tl" role="img" aria-label="Kun vaqt chizig‘i: ${esc(fmtLong(dayTot(day,now)))}">${segs}${nw}</div><div class="iv-ticks"><span>0</span><span>3</span><span>6</span><span>9</span><span>12</span><span>15</span><span>18</span><span>21</span><span>24</span></div>`}
function entRow(e,now,a,b){const p=proj(e.pid),s=Math.max(e.s,a),en=Math.min(entEnd(e,now),b),cross=e.s<a||entEnd(e,now)>b;const run=e.e==null;
 return`<div class="iv-ent"><span class="iv-dot" style="--c:${pCol(e.pid)}"></span><div><div class="t">${esc(pName(e.pid))}${p&&p.client?` <span class="muted small">· ${esc(p.client)}</span>`:''}</div>
  <div class="m">${hhmm(s)}–${run?'hozir':hhmm(en)}${cross?' (kun chegarasidan o‘tadi: '+hhmm(e.s)+'–'+(run?'…':hhmm(e.e))+')':''}${e.note?' · '+esc(e.note):''}${(e.tags||[]).map(t=>` <span class="tag">#${esc(t)}</span>`).join('')}${e.bill?' <span class="iv-bill" title="Hisoblanadi">₊ pullik</span>':''}</div></div>
  <div class="d">${run?'<span class="acc">▶ </span>':''}${fmtHM(en-s)}</div>
  ${run?'':`<div class="a"><button type="button" class="ghost" data-a="resume" data-id="${e.id}" title="Shu ishni yana boshlash">▶ Davom</button><button type="button" class="ghost" data-a="edit" data-id="${e.id}">Tahrirlash</button><button type="button" class="ghost" data-a="split" data-id="${e.id}">Bo‘lish</button><button type="button" class="ghost" data-a="dup" data-id="${e.id}">Nusxa</button><button type="button" class="danger" data-a="del" data-id="${e.id}" aria-label="O‘chirish">O‘chirish</button></div>`}</div>`}
function dayList(day,now){const a=pd(day).getTime(),b=nextDay(a);const es=all().filter(e=>clip(e.s,entEnd(e,now),a,b)>0).sort((x,y)=>x.s-y.s);
 if(!es.length)return`<div class="empty">Bu kunda yozuv yo‘q. Taymerni boshlang yoki “+ Qo‘lda qo‘shish”ni bosing.</div>`;
 let h='',prev=null;es.forEach(e=>{const s=Math.max(e.s,a);if(prev!=null&&s-prev>=15*MIN)h+=`<div class="iv-gap">Bo‘sh vaqt: ${hhmm(prev)}–${hhmm(s)} · ${fmtLong(s-prev)}<button type="button" class="ghost" data-a="fill" data-s="${prev}" data-e="${s}">Shu oraliqni yozish</button></div>`;
  h+=entRow(e,now,a,b);prev=Math.max(prev||0,Math.min(entEnd(e,now),b))});
 return`<div>${h}</div><p class="muted small">Jami: <b>${fmtLong(dayTot(day,now))}</b> · ${es.length} ta yozuv</p>`}

function startTimer(pid,note,tags,bill){const p=$('iv-p');if(pid==null){pid=p?p.value:'';note=($('iv-note')||{}).value||'';tags=parseTags(($('iv-tags')||{}).value);const bb=$('iv-bill');bill=bb?bb.checked:st.set.bill}
 const now=Date.now();let msg='Taymer boshlandi';if(st.run){stopCore(now);msg='Oldingi yozuv saqlandi, yangisi boshlandi'}
 st.run={pid,s:now,note:String(note||'').trim(),tags:tags||[],bill:!!bill};st.ui.last=pid;idleAsked=false;lastAct=now;save();render();toast(msg)}
function stopCore(now){const r=st.run;if(!r)return null;st.run=null;if(now-r.s<1000)return null;const e={id:uid(),pid:r.pid,s:r.s,e:now,note:r.note||'',tags:r.tags||[],bill:!!r.bill};st.entries.push(e);return e}
function stopTimer(at){if(!st.run)return;const sn=snap();const e=stopCore(at||Date.now());save();render();
 toast(e?'Saqlandi: '+fmtLong(e.e-e.s)+' · '+pName(e.pid):'Juda qisqa — saqlanmadi',{undo:()=>restore(sn)})}
function toggleTimer(){if(st.run)stopTimer();else startTimer()}

/* ---------- hafta ---------- */
function vWeek(){const now=Date.now(),ws=curWeek(),g=weekGrid(all(),ws,now),goal=st.set.goal*HOUR,isCur=ds(ws)==ds(weekStartOf(new Date(),st.set.ws));
 const tdI=isCur?Math.round((pd(today())-ws)/DAY):-1;const we=addD(ws,6);
 const pct=goal?Math.min(100,g.total/goal*100):0;const left=Math.max(0,goal-g.total);
 const daysLeft=isCur?Math.max(1,7-tdI):0;
 const rep=report(all(),st.projects,{from:ws.getTime(),to:addD(ws,7).getTime(),now,round:st.set.round,mode:st.set.mode});
 const earnT=Object.keys(rep.tot.earn).filter(c=>rep.tot.earn[c]>0).map(c=>fmtMoney(rep.tot.earn[c],c)).join(' + ')||'0';
 let h=`<div class="iv-nav"><button type="button" class="ghost sm" data-a="wprev" aria-label="Oldingi hafta">‹</button><b>${esc(fshort(ws))} — ${esc(fdate(we))}</b><button type="button" class="ghost sm" data-a="wnext" aria-label="Keyingi hafta">›</button>${isCur?'':'<button type="button" class="ghost sm" data-a="wcur">Bu hafta</button>'}
  <div class="seg" role="group" aria-label="Ko‘rinish">${[['grid','Jadval'],['tl','Vaqt chizig‘i']].map(([k,t])=>`<button type="button" data-a="wv" data-v="${k}" class="${st.ui.wv==k?'on':''}">${t}</button>`).join('')}</div></div>
  <div class="iv-stats"><div class="stat hi"><small>Haftalik jami</small><b>${fmtHM(g.total)}</b><small>${num(g.total/HOUR,1)} soat</small></div>
  <div class="stat"><small>Hisoblanadigan</small><b>${fmtHM(rep.tot.bill)}</b><small>${st.set.round?'yaxlitlangan':''}</small></div>
  <div class="stat"><small>Daromad</small><b>${esc(earnT)}</b></div>
  <div class="stat"><small>Kunlik o‘rtacha (ish kunlari)</small><b>${fmtHM(g.total/Math.max(1,g.cols.filter(x=>x>0).length))}</b></div></div>
  <div class="iv-goal"><div class="row between small"><span>Haftalik maqsad: <b>${num(st.set.goal)} soat</b></span><span>${num(pct,0)} %${left>0&&isCur?` · yana ${fmtLong(left)} (kuniga ~${fmtHM(left/daysLeft)})`:left<=0&&goal?' · bajarildi ✓':''}</span></div><div class="track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}" aria-label="Haftalik maqsad bajarilishi"><i style="width:${pct.toFixed(1)}%;background:${pct>=100?'var(--ok)':'var(--acc)'}"></i></div></div>`;
 if(st.ui.wv=='tl'){h+=`<div>${[0,1,2,3,4,5,6].map(i=>{const d=ds(addD(ws,i));return`<div class="iv-wrow"><b class="${i==tdI?'acc':''}">${wdLbl(i)}</b>${timeline(d,now,true)}<span class="n">${g.cols[i]?fmtHM(g.cols[i]):'—'}</span></div>`}).join('')}<div class="iv-wrow"><span></span><div class="iv-ticks"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div><span></span></div></div>`}
 else{h+=g.rows.length?`<div class="scroll"><table class="iv-grid"><thead><tr><th>Loyiha</th>${[0,1,2,3,4,5,6].map(i=>`<th class="${i==tdI?'td':''}">${wdLbl(i)}<br><span class="tiny">${addD(ws,i).getDate()}</span></th>`).join('')}<th>Jami</th></tr></thead><tbody>
  ${g.rows.map(r=>`<tr><td><span class="iv-dot" style="--c:${pCol(r.pid)}"></span> ${esc(pName(r.pid))}</td>${r.days.map((ms,i)=>`<td class="${ms?'':'z'}${i==tdI?' td':''}">${ms?fmtHM(ms):'–'}</td>`).join('')}<td><b>${fmtHM(r.total)}</b></td></tr>`).join('')}
  <tr class="tot"><td>Jami</td>${g.cols.map((ms,i)=>`<td class="${i==tdI?'td':''}">${ms?fmtHM(ms):'–'}</td>`).join('')}<td>${fmtHM(g.total)}</td></tr></tbody></table></div>`:`<div class="empty">Bu haftada yozuv yo‘q.</div>`}
 const mx=Math.max(...g.cols,1);
 h+=`<h3>Kunlar bo‘yicha</h3><div class="bars">${g.cols.map((ms,i)=>`<div class="bar"><span>${wdLbl(i)} · ${addD(ws,i).getDate()}-${OYLAR[addD(ws,i).getMonth()].slice(0,3)}</span><div><i style="width:${(ms/mx*100).toFixed(1)}%"></i></div><b class="mono">${ms?fmtHM(ms):'—'}</b></div>`).join('')}</div>
  <p class="muted tiny">Yarim tundan o‘tgan yozuvlar ikki kunga bo‘lib hisoblanadi. Jadvaldagi vaqt yaxlitlanmagan.</p>`;
 return h}

/* ---------- hisobot ---------- */
const PER=[['td','Bugun'],['yd','Kecha'],['tw','Bu hafta'],['lw','O‘tgan hafta'],['tm','Bu oy'],['lm','O‘tgan oy'],['ty','Bu yil'],['cu','Ixtiyoriy']];
function period(){const n=new Date(),t0=pd(today()),u=st.ui;let a,b;
 switch(u.per){case'td':a=t0;b=addD(t0,1);break;case'yd':a=addD(t0,-1);b=t0;break;
  case'lw':b=weekStartOf(n,st.set.ws);a=addD(b,-7);break;case'tm':a=new Date(n.getFullYear(),n.getMonth(),1);b=addM(a,1);break;
  case'lm':b=new Date(n.getFullYear(),n.getMonth(),1);a=addM(b,-1);break;case'ty':a=new Date(n.getFullYear(),0,1);b=new Date(n.getFullYear()+1,0,1);break;
  case'cu':a=u.from?pd(u.from):addD(t0,-30);b=addD(u.to?pd(u.to):t0,1);if(b<=a)b=addD(a,1);break;
  default:a=weekStartOf(n,st.set.ws);b=addD(a,7)}
 return{from:a.getTime(),to:b.getTime(),label:fdate(a)+' — '+fdate(addD(b,-1))}}
function allTags(){const s=new Set();st.entries.forEach(e=>(e.tags||[]).forEach(t=>s.add(t)));return[...s].sort()}
function allClients(){return[...new Set(st.projects.map(p=>p.client).filter(Boolean))].sort()}
function repOpts(){const P=period(),u=st.ui;return{from:P.from,to:P.to,period:P.label,now:Date.now(),round:st.set.round,mode:st.set.mode,by:u.by,pid:u.fp,client:u.fc,tag:u.ft,bill:u.fb,usd:st.set.usd,who:st.set.who,detail:u.detail}}
function vRep(){const u=st.ui,o=repOpts(),R=report(all(),st.projects,o),T=R.tot;
 const ek=Object.keys(T.earn).filter(c=>T.earn[c]>0);const earnT=ek.map(c=>fmtMoney(T.earn[c],c)).join(' + ')||'0';
 const comb=T.earn.USD>0&&T.earn.UZS>0&&st.set.usd>0?fmtMoney(T.earn.UZS+T.earn.USD*st.set.usd,'UZS'):'';
 const dk=Object.keys(T.days);const best=dk.sort((a,b)=>T.days[b]-T.days[a])[0];
 const mx=Math.max(1,...R.groups.map(g=>g.ms));
 const inv=invoiceText(R,st.projects,Object.assign({},o,{entries:all(),client:u.fc}));
 return`<div class="seg" role="group" aria-label="Davr" style="margin-bottom:8px">${PER.map(([k,t])=>`<button type="button" data-a="per" data-v="${k}" class="${u.per==k?'on':''}">${t}</button>`).join('')}</div>
 ${u.per=='cu'?`<div class="row" style="margin-bottom:8px"><label class="f">Boshlanish<input type="date" id="iv-from" value="${esc(u.from||ds(addD(new Date(),-30)))}"></label><label class="f">Tugash<input type="date" id="iv-to" value="${esc(u.to||today())}"></label></div>`:''}
 <p class="muted small" style="margin:4px 0">${esc(o.period)}</p>
 <div class="iv-filters">
  <label class="f">Loyiha<select id="iv-fp"><option value="">Hammasi</option>${projOpts(u.fp,true)}</select></label>
  <label class="f">Mijoz<select id="iv-fc"><option value="">Hammasi</option>${allClients().map(c=>`<option${c==u.fc?' selected':''}>${esc(c)}</option>`).join('')}</select></label>
  <label class="f">Teg<select id="iv-ft"><option value="">Hammasi</option>${allTags().map(t=>`<option value="${esc(t)}"${t==u.ft?' selected':''}>#${esc(t)}</option>`).join('')}</select></label>
  <label class="f">Turi<select id="iv-fb">${[['','Hammasi'],['y','Faqat pullik'],['n','Faqat pulsiz']].map(([v,t])=>`<option value="${v}"${v==u.fb?' selected':''}>${t}</option>`).join('')}</select></label>
 </div>
 <div class="iv-stats"><div class="stat hi"><small>Jami vaqt${st.set.round?' (yaxlitlangan)':''}</small><b>${fmtHM(T.ms)}</b><small>${num(T.ms/HOUR,2)} soat</small></div>
  <div class="stat"><small>Hisoblanadigan</small><b>${fmtHM(T.bill)}</b><small>${T.ms?num(T.bill/T.ms*100,0)+' %':''}</small></div>
  <div class="stat"><small>Daromad</small><b>${esc(earnT)}</b>${comb?`<small>≈ ${esc(comb)}</small>`:''}</div>
  <div class="stat"><small>Kunlik o‘rtacha · eng ko‘p</small><b>${fmtHM(T.ms/Math.max(1,dk.length))}</b><small>${best?esc(fshort(pd(best)))+': '+fmtHM(T.days[best]):''}</small></div></div>
 <div class="row between"><div class="seg" role="group" aria-label="Guruhlash">${[['p','Loyiha'],['client','Mijoz'],['tag','Teg'],['day','Kun']].map(([k,t])=>`<button type="button" data-a="by" data-v="${k}" class="${u.by==k?'on':''}">${t}</button>`).join('')}</div><span class="muted small">${T.n} ta yozuv</span></div>
 <div style="margin:8px 0 14px">${R.groups.length?R.groups.map(g=>{const em=Object.keys(g.earn).filter(c=>g.earn[c]>0).map(c=>fmtMoney(g.earn[c],c)).join(' + ');const lbl=u.by=='day'?fdate(pd(g.label),true):g.label;
  return`<div class="iv-rbar"><span>${g.color?`<span class="iv-dot" style="--c:${g.color}"></span> `:''}${esc(lbl)}${em?` <span class="muted small">· ${esc(em)}</span>`:''}</span><span class="v">${fmtHM(g.ms)} <span class="muted small">${T.ms?num(g.ms/T.ms*100,0):0} %</span></span><div class="bt"><i style="--c:${g.color||'var(--acc)'};width:${(g.ms/mx*100).toFixed(1)}%"></i></div></div>`}).join(''):'<div class="empty">Bu davrda yozuv topilmadi.</div>'}</div>
 ${u.by=='tag'?'<p class="muted tiny">Bir nechta tegli yozuv har bir teg ostida to‘liq hisoblanadi, shuning uchun foizlar yig‘indisi 100 dan oshishi mumkin.</p>':''}
 <div class="box"><div class="row between"><h3 style="margin:0">Hisob matni (mijoz uchun)</h3><label class="ck"><input type="checkbox" id="iv-det" ${u.detail?'checked':''}>Yozuvlar bilan</label></div>
  <p class="muted small" style="margin:4px 0">Faqat pullik yozuvlar kiradi. Mijozni yuqoridagi filtrdan tanlang. Ijrochi ismini sozlamalarda yozing.</p>
  <pre class="iv-inv" id="iv-inv">${esc(inv)}</pre>
  <div class="row"><button type="button" data-a="cpinv">Matnni nusxalash</button><button type="button" class="ghost" data-a="csv">CSV nusxalash</button><button type="button" class="ghost" data-a="csvdl">CSV fayl</button></div>
  <p class="muted tiny" style="margin:6px 0 0">CSV nuqta-vergul (;) bilan ajratilgan — Excel va Google Sheets’ga joylash mumkin.</p></div>`}

/* ---------- loyihalar ---------- */
function vProj(){const now=Date.now(),w0=weekStartOf(new Date(),st.set.ws),ws=w0.getTime(),we=addD(w0,7).getTime();const ps=st.projects.filter(p=>st.ui.arch||!p.arch);
 const tot=pid=>all().filter(e=>e.pid==pid).reduce((s,e)=>s+entDur(e,now),0);
 const wk=pid=>all().filter(e=>e.pid==pid).reduce((s,e)=>s+clip(e.s,entEnd(e,now),ws,we),0);
 const nArch=st.projects.filter(p=>p.arch).length;
 return`<div class="row between" style="margin-bottom:8px"><button type="button" data-a="padd">+ Yangi loyiha</button>${nArch?`<label class="ck"><input type="checkbox" id="iv-arch" ${st.ui.arch?'checked':''}>Arxivdagilarni ko‘rsatish (${nArch})</label>`:''}</div>
 ${ps.length?ps.map(p=>{const t=tot(p.id);return`<div class="iv-proj${p.arch?' arch':''}"><span class="iv-dot" style="--c:${p.color};width:14px;height:14px"></span>
  <div><b>${esc(p.name)}</b>${p.arch?' <span class="tag">arxiv</span>':''}<div class="muted small">${p.client?esc(p.client)+' · ':''}${+p.rate?fmtMoney(p.rate,p.cur)+' / soat':'stavkasiz'}${p.bill?' · pullik':' · pulsiz'}</div></div>
  <div style="text-align:right"><b class="mono">${fmtHM(t)}</b><div class="muted tiny">bu hafta ${fmtHM(wk(p.id))}</div></div>
  <div class="a"><button type="button" class="ghost" data-a="pstart" data-id="${p.id}">▶ Boshlash</button><button type="button" class="ghost" data-a="pedit" data-id="${p.id}">Tahrirlash</button><button type="button" class="ghost" data-a="parch" data-id="${p.id}">${p.arch?'Arxivdan chiqarish':'Arxivlash'}</button><button type="button" class="danger" data-a="pdel" data-id="${p.id}">O‘chirish</button>${t&&+p.rate?`<span class="muted small" style="align-self:center">Jami: ${esc(fmtMoney(earn(t,p),p.cur))}</span>`:''}</div></div>`}).join(''):'<div class="empty">Loyiha yo‘q. “+ Yangi loyiha”ni bosing.</div>'}`}
async function editProj(p){const isNew=!p;p=p||{name:'',client:'',color:PAL[st.projects.length%PAL.length],rate:0,cur:'UZS',bill:true};
 const body=`<div class="iv-m stack" style="min-width:min(420px,80vw)"><label class="f">Nomi<input id="ivm-n" value="${esc(p.name)}" autocomplete="off" placeholder="Masalan: Sayt dizayni"></label>
  <label class="f">Mijoz (ixtiyoriy)<input id="ivm-c" value="${esc(p.client)}" autocomplete="off" list="ivm-cl"><datalist id="ivm-cl">${allClients().map(c=>`<option value="${esc(c)}">`).join('')}</datalist></label>
  <div class="iv-m2"><label class="f">Soatlik stavka<input id="ivm-r" inputmode="decimal" value="${p.rate?esc(String(p.rate)):''}" placeholder="0"></label><label class="f">Valyuta<select id="ivm-u">${Object.keys(CUR).map(c=>`<option value="${c}"${c==p.cur?' selected':''}>${CUR[c]}</option>`).join('')}</select></label></div>
  <div class="f" style="font-size:14px;color:var(--mut)">Rang<div class="iv-sw" id="ivm-sw" style="margin-top:4px">${PAL.map(c=>`<button type="button" data-c="${c}" class="${c==p.color?'on':''}" style="--c:${c}" aria-label="Rang ${c}"></button>`).join('')}<input type="color" id="ivm-col" value="${esc(p.color)}" aria-label="Boshqa rang" style="width:44px;height:32px;padding:0"></div></div>
  <label class="ck"><input type="checkbox" id="ivm-b" ${p.bill?'checked':''}>Yangi yozuvlar odatda pullik</label></div>`;
 const r=await modal(isNew?'Yangi loyiha':'Loyihani tahrirlash',body,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>({n:m.querySelector('#ivm-n').value.trim(),c:m.querySelector('#ivm-c').value.trim(),r:pnum(m.querySelector('#ivm-r').value||'0'),u:m.querySelector('#ivm-u').value,col:m.querySelector('#ivm-col').value,b:m.querySelector('#ivm-b').checked})}],
  {enter:true,onOpen:m=>{const sw=m.querySelector('#ivm-sw');if(sw)sw.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;m.querySelector('#ivm-col').value=b.dataset.c;sw.querySelectorAll('[data-c]').forEach(x=>x.classList.toggle('on',x==b))})}});
 if(!r)return;if(!r.n){toast('Loyiha nomini yozing');return}if(isNaN(r.r)||r.r<0){toast('Stavka noto‘g‘ri');return}
 const sn=snap();const v={name:r.n.slice(0,80),client:r.c.slice(0,80),rate:r.r,cur:CUR[r.u]?r.u:'UZS',color:/^#[0-9a-f]{6}$/i.test(r.col)?r.col:p.color,bill:!!r.b};
 if(isNew){const np=Object.assign({id:uid(),arch:false,note:''},v);st.projects.push(np);st.ui.last=np.id}else Object.assign(p,v);save();render();toast(isNew?'Loyiha qo‘shildi':'Saqlandi',{undo:()=>restore(sn)})}

/* ---------- yozuvni tahrirlash ---------- */
async function editEntry(e,pre){const isNew=!e;const now=Date.now();
 const s0=e?e.s:pre&&pre.s?pre.s:Math.min(now-HOUR,pd(curDay()).getTime()+9*HOUR),e0=e?e.e:pre&&pre.e?pre.e:s0+HOUR;
 const pid0=e?e.pid:st.ui.last||'';const p0=proj(pid0);const bill0=e?e.bill:(p0?p0.bill:st.set.bill);
 const body=`<div class="iv-m stack" style="min-width:min(440px,80vw)"><label class="f">Loyiha<select id="ivm-p">${projOpts(pid0,!isNew,'— Loyihasiz —')}</select></label>
  <div class="iv-m2"><label class="f">Sana<input type="date" id="ivm-d" value="${ds(new Date(s0))}"></label><label class="f">Davomiylik<input id="ivm-du" placeholder="1:30 yoki 1,5" value="${fmtHM(e0-s0)}" autocomplete="off"></label></div>
  <div class="iv-m2"><label class="f">Boshlanish<input type="time" id="ivm-s" value="${hhmm(s0)}"></label><label class="f">Tugash<input type="time" id="ivm-e" value="${hhmm(e0)}"></label></div>
  <p class="muted tiny" style="margin:0">Tugash boshlanishdan oldin bo‘lsa, keyingi kun deb olinadi. Davomiylikni o‘zgartirsangiz, tugash vaqti unga qarab hisoblanadi.</p>
  <label class="f">Izoh<input id="ivm-no" value="${esc(e?e.note:'')}" autocomplete="off"></label>
  <label class="f">Teglar (vergul bilan)<input id="ivm-t" value="${esc(e?(e.tags||[]).join(', '):'')}" autocomplete="off" list="ivm-tl"><datalist id="ivm-tl">${allTags().map(t=>`<option value="${esc(t)}">`).join('')}</datalist></label>
  <label class="ck"><input type="checkbox" id="ivm-b" ${bill0?'checked':''}>Hisoblanadi (pullik)</label></div>`;
 const du0=fmtHM(e0-s0);
 const r=await modal(isNew?'Vaqtni qo‘lda qo‘shish':'Yozuvni tahrirlash',body,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>{const q=s=>m.querySelector(s);return{p:q('#ivm-p').value,d:q('#ivm-d').value,s:q('#ivm-s').value,e:q('#ivm-e').value,du:q('#ivm-du').value,no:q('#ivm-no').value.trim(),t:q('#ivm-t').value,b:q('#ivm-b').checked}}}],{enter:true});
 if(!r)return;const v=buildEntry(r,du0);if(v.err){toast(v.err);return}
 const sn=snap();if(isNew){st.entries.push(Object.assign({id:uid()},v));st.ui.last=v.pid}else Object.assign(e,v);save();render();toast(isNew?'Qo‘shildi: '+fmtLong(v.e-v.s):'Saqlandi',{undo:()=>restore(sn)})}
function buildEntry(r,du0){if(!/^\d{4}-\d{2}-\d{2}$/.test(r.d||''))return{err:'Sanani kiriting'};const tm=x=>{const m=String(x||'').match(/^(\d{1,2}):(\d{2})/);return m?{h:+m[1],m:+m[2]}:null};
 const a=tm(r.s);if(!a)return{err:'Boshlanish vaqtini kiriting'};const D=pd(r.d);const s=new Date(D.getFullYear(),D.getMonth(),D.getDate(),a.h,a.m).getTime();let e;
 if(String(r.du||'').trim()&&String(r.du).trim()!=du0){const d=parseDur(r.du);if(d==null||d<=0)return{err:'Davomiylik noto‘g‘ri (masalan 1:30)'};e=s+d}
 else{const b=tm(r.e);if(!b)return{err:'Tugash vaqtini kiriting'};e=new Date(D.getFullYear(),D.getMonth(),D.getDate(),b.h,b.m).getTime();if(e<=s)e=nextDay(s)+(e-dayStart(e))}
 if(e-s>2*DAY)return{err:'Bitta yozuv 48 soatdan oshmasin'};if(e-s<MIN)return{err:'Kamida 1 daqiqa bo‘lsin'};
 return{pid:r.p||'',s,e,note:r.no.slice(0,200),tags:parseTags(r.t),bill:!!r.b}}
async function splitEntry(e){const mid=e.s+Math.round((e.e-e.s)/2/MIN)*MIN;
 const r=await modal('Yozuvni ikkiga bo‘lish',`<p class="muted small">${esc(pName(e.pid))} · ${hhmm(e.s)}–${hhmm(e.e)} (${fmtLong(e.e-e.s)})</p><label class="f">Qaysi vaqtda bo‘linsin?<input type="time" id="ivm-x" value="${hhmm(mid)}"></label>`,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Bo‘lish',value:m=>m.querySelector('#ivm-x').value}],{enter:true});
 if(!r)return;const m=String(r).match(/^(\d{1,2}):(\d{2})/);if(!m){toast('Vaqtni kiriting');return}
 const d0=new Date(e.s);let t=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate(),+m[1],+m[2]).getTime();if(t<=e.s)t=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()+1,+m[1],+m[2]).getTime();
 if(t<=e.s||t>=e.e){toast('Vaqt yozuv ichida bo‘lishi kerak');return}
 const sn=snap();const b=Object.assign({},e,{id:uid(),s:t,tags:(e.tags||[]).slice()});e.e=t;st.entries.push(b);save();render();toast('Ikkiga bo‘lindi',{undo:()=>restore(sn)})}
async function editRunStart(){if(!st.run)return;const r=await modal('Boshlanish vaqti',`<label class="f">Taymer qachon boshlangan?<input type="time" id="ivm-x" value="${hhmm(st.run.s)}"></label><p class="muted tiny">Masalan, taymerni yoqishni unutgan bo‘lsangiz.</p>`,[{label:'Bekor qilish',value:null,cls:'ghost'},{label:'Saqlash',value:m=>m.querySelector('#ivm-x').value}],{enter:true});
 if(!r||!st.run)return;const m=String(r).match(/^(\d{1,2}):(\d{2})/);if(!m)return;const n=new Date();let t=new Date(n.getFullYear(),n.getMonth(),n.getDate(),+m[1],+m[2]).getTime();if(t>Date.now())t-=DAY;
 st.run.s=t;save();render();toast('Boshlanish: '+hhmm(t))}

/* ---------- sozlamalar ---------- */
function vSet(){const s=st.set;
 return`<div class="stack">
 <div class="srow"><div><b>Yaxlitlash</b><span class="muted small">Hisobot, daromad va hisob matnida har bir yozuvga qo‘llanadi</span></div><div class="seg" role="group" aria-label="Yaxlitlash">${[[0,'Yo‘q'],[5,'5 daq'],[15,'15 daq'],[30,'30 daq']].map(([v,t])=>`<button type="button" data-a="set" data-k="round" data-v="${v}" class="${s.round==v?'on':''}">${t}</button>`).join('')}</div></div>
 ${s.round?`<div class="srow"><div><b>Yaxlitlash usuli</b><span class="muted small">Masalan 15 daq: 7 daq → ${({up:'15',near:'0',down:'0'})[s.mode]} daq, 23 daq → ${({up:'30',near:'30',down:'15'})[s.mode]} daq</span></div><div class="seg" role="group" aria-label="Yaxlitlash usuli">${[['up','Yuqoriga'],['near','Eng yaqin'],['down','Pastga']].map(([v,t])=>`<button type="button" data-a="set" data-k="mode" data-v="${v}" class="${s.mode==v?'on':''}">${t}</button>`).join('')}</div></div>`:''}
 <div class="srow"><div><b>Haftalik maqsad</b><span class="muted small">Soatlarda</span></div><input type="number" id="iv-goal" aria-label="Haftalik maqsad, soat" min="0" max="168" step="1" value="${s.goal}" style="width:110px"></div>
 <div class="srow"><div><b>Hafta boshlanishi</b></div><div class="seg" role="group" aria-label="Hafta boshlanishi">${[[1,'Dushanba'],[0,'Yakshanba']].map(([v,t])=>`<button type="button" data-a="set" data-k="ws" data-v="${v}" class="${s.ws==v?'on':''}">${t}</button>`).join('')}</div></div>
 <div class="srow"><div><b>Faolsizlik eslatmasi</b><span class="muted small">Taymer ishlab turganda ${s.idleMin} daqiqa sichqoncha yoki klaviatura ishlatilmasa so‘raydi (sahifa ochiq bo‘lsa)</span></div><div class="row tight"><label class="ck"><input type="checkbox" id="iv-idle" ${s.idle?'checked':''}>Yoqilgan</label><select id="iv-idlem" aria-label="Necha daqiqadan keyin" style="width:auto">${[5,10,15,20,30,45,60].map(m=>`<option value="${m}"${m==s.idleMin?' selected':''}>${m} daq</option>`).join('')}</select></div></div>
 <div class="srow"><div><b>Taymer o‘chiqligini eslatish</b><span class="muted small">Dush–Ju, 9:00–18:00 da taymer 30 daqiqadan ko‘p o‘chiq tursa, bir marta eslatadi</span></div><label class="ck"><input type="checkbox" id="iv-nudge" ${s.nudge?'checked':''}>Yoqilgan</label></div>
 <div class="srow"><div><b>Yangi yozuv odatda</b></div><label class="ck"><input type="checkbox" id="iv-dbill" ${s.bill?'checked':''}>Pullik</label></div>
 <div class="srow"><div><b>Dollar kursi</b><span class="muted small">So‘m va USD daromadni bitta summaga qo‘shish uchun (o‘zingiz kiriting)</span></div><input id="iv-usd" inputmode="decimal" value="${s.usd}" style="width:130px" aria-label="1 USD necha so‘m"></div>
 <div class="srow"><div><b>Ijrochi ismi</b><span class="muted small">Hisob matnida chiqadi</span></div><input id="iv-who" value="${esc(s.who)}" placeholder="Ismingiz yoki kompaniya" style="max-width:220px" autocomplete="off"></div>
 <hr>
 <div class="row"><button type="button" class="ghost" data-a="allcsv">Barcha yozuvlar CSV</button><button type="button" class="danger" data-a="clrsample">Namuna ma’lumotni o‘chirish</button><button type="button" class="danger" data-a="clrall">Hammasini o‘chirish</button></div>
 <p class="muted tiny">Ma’lumotlar faqat shu brauzerda saqlanadi. Ishlayotgan taymer sahifa yopilsa ham davom etadi — boshlanish vaqti saqlanadi. Tugmalar: <kbd>S</kbd> — taymer, <kbd>N</kbd> — qo‘lda qo‘shish.</p></div>`}

/* ---------- hodisalar ---------- */
async function onClick(e){const tb=e.target.closest('[data-tab]');if(tb){st.ui.tab=tb.dataset.tab;save();render();return}
 const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id;const en=id?st.entries.find(x=>x.id==id):null;
 switch(a){
  case'start':startTimer();break;case'stop':stopTimer();break;
  case'discard':{if(!st.run)break;if(Date.now()-st.run.s>5*MIN&&!await confirmBox('Ishlayotgan yozuv ('+fmtLong(Date.now()-st.run.s)+') saqlanmasdan o‘chirilsinmi?','O‘chirish',true))break;const sn=snap();st.run=null;save();render();toast('Bekor qilindi',{undo:()=>restore(sn)});break}
  case'runstart':editRunStart();break;
  case'resume':if(en){if(proj(en.pid)&&proj(en.pid).arch){toast('Loyiha arxivda');break}startTimer(en.pid,en.note,(en.tags||[]).slice(),en.bill)}break;
  case'pstart':{const p=proj(id);if(p)startTimer(p.id,'',[],p.bill);st.ui.tab='tm';save();render();break}
  case'dprev':case'dnext':st.ui.day=ds(addD(pd(curDay()),a=='dprev'?-1:1));save();render();break;
  case'dtoday':st.ui.day='';save();render();break;
  case'add':editEntry(null);break;
  case'fill':editEntry(null,{s:+b.dataset.s,e:+b.dataset.e});break;
  case'edit':if(en)editEntry(en);break;case'split':if(en)splitEntry(en);break;
  case'dup':if(en){const sn=snap();const len=en.e-en.s;const n=Date.now();const x=Object.assign({},en,{id:uid(),tags:(en.tags||[]).slice(),s:n-len,e:n});st.entries.push(x);save();render();toast('Nusxa bugunga qo‘shildi (hozir tugagan)',{undo:()=>restore(sn)})}break;
  case'del':if(en){const sn=snap();st.entries=st.entries.filter(x=>x!==en);save();render();toast('Yozuv o‘chirildi',{undo:()=>restore(sn)})}break;
  case'wprev':case'wnext':st.ui.wk=ds(addD(curWeek(),a=='wprev'?-7:7));save();render();break;
  case'wcur':st.ui.wk='';save();render();break;
  case'wv':st.ui.wv=b.dataset.v;save();render();break;
  case'per':st.ui.per=b.dataset.v;save();render();break;
  case'by':st.ui.by=b.dataset.v;save();render();break;
  case'cpinv':{const pre=$('iv-inv');copy(pre?pre.textContent:'',b);break}
  case'csv':copy(toCSV(st.entries,st.projects,repOpts()),b);break;
  case'csvdl':dl('ish-vaqti-'+today()+'.csv','﻿'+toCSV(st.entries,st.projects,repOpts()));break;
  case'allcsv':copy(toCSV(st.entries,st.projects,{from:0,to:8.64e15,round:0}),b);break;
  case'padd':editProj(null);break;
  case'pedit':{const p=proj(id);if(p)editProj(p);break}
  case'parch':{const p=proj(id);if(!p)break;if(st.run&&st.run.pid==p.id&&!p.arch){toast('Avval taymerni to‘xtating');break}const sn=snap();p.arch=!p.arch;save();render();toast(p.arch?'Arxivlandi':'Arxivdan chiqarildi',{undo:()=>restore(sn)});break}
  case'pdel':{const p=proj(id);if(!p)break;const n=st.entries.filter(x=>x.pid==p.id).length;if(st.run&&st.run.pid==p.id){toast('Avval taymerni to‘xtating');break}
   if(n&&!await confirmBox(`“${p.name}” loyihasi va uning ${n} ta yozuvi o‘chirilsinmi? Arxivlash ham mumkin.`,'O‘chirish',true))break;
   const sn=snap();st.projects=st.projects.filter(x=>x!==p);st.entries=st.entries.filter(x=>x.pid!=p.id);save();render();toast('Loyiha o‘chirildi',{undo:()=>restore(sn)});break}
  case'set':{const k=b.dataset.k;let v=b.dataset.v;if(k=='round'||k=='ws')v=+v;st.set[k]=v;save();render();break}
  case'clrsample':{if(!await confirmBox('Barcha loyihalar va yozuvlar o‘chiriladi (sozlamalar qoladi). Davom etamizmi?','O‘chirish',true))break;const sn=snap();st.projects=[];st.entries=[];st.run=null;save();render();toast('Tozalandi',{undo:()=>restore(sn)});break}
  case'clrall':{if(!await confirmBox('Ish vaqti hisobidagi hamma narsa (sozlamalar bilan) o‘chiriladi.','Hammasini o‘chirish',true))break;const sn=snap();st=base();st.ui.tab='st';save();render();toast('Hammasi o‘chirildi',{undo:()=>restore(sn)});break}
 }}
function dl(name,text){try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);toast('Fayl yuklanmoqda. Ochilmasa, “CSV nusxalash”dan foydalaning.')}catch(e){toast('Yuklab bo‘lmadi — “CSV nusxalash”dan foydalaning')}}
function onChange(e){const t=e.target,id=t.id;
 if(id=='iv-p'){const p=proj(t.value);if(st.run){st.run.pid=t.value;st.ui.last=t.value;save();render();return}st.ui.last=t.value;const bb=$('iv-bill');if(bb&&p)bb.checked=p.bill;save();return}
 if(id=='iv-bill'){if(st.run){st.run.bill=t.checked;save()}return}
 if(id=='iv-dpick'){if(t.value){st.ui.day=t.value==today()?'':t.value;save();render()}return}
 if(id=='iv-from'||id=='iv-to'){st.ui[id=='iv-from'?'from':'to']=t.value;save();render();return}
 if(['iv-fp','iv-fc','iv-ft','iv-fb'].includes(id)){st.ui[id.slice(3)]=t.value;save();render();return}
 if(id=='iv-det'){st.ui.detail=t.checked;save();render();return}
 if(id=='iv-arch'){st.ui.arch=t.checked;save();render();return}
 if(id=='iv-goal'){const v=pnum(t.value);if(!isNaN(v)&&v>=0&&v<=168){st.set.goal=v;save();render()}else toast('0–168 soat oralig‘ida kiriting');return}
 if(id=='iv-idle'){st.set.idle=t.checked;save();render();return}
 if(id=='iv-idlem'){st.set.idleMin=+t.value||20;save();render();return}
 if(id=='iv-nudge'){st.set.nudge=t.checked;save();return}
 if(id=='iv-dbill'){st.set.bill=t.checked;save();return}
 if(id=='iv-usd'){const v=pnum(t.value);if(!isNaN(v)&&v>0){st.set.usd=v;save()}else toast('Kurs noto‘g‘ri');return}
 if(id=='iv-who'){st.set.who=t.value.trim().slice(0,80);save();return}}
const saveRunText=debounce(()=>{if(st&&st.run)save()},400);
function onInput(e){const t=e.target;if(!st.run)return;if(t.id=='iv-note'){st.run.note=t.value;saveRunText()}if(t.id=='iv-tags'){st.run.tags=parseTags(t.value);saveRunText()}}
function onKey(e){if(!vis||!el||el.hidden||document.querySelector('.modal,.pal'))return;const tag=e.target&&e.target.tagName||'';if(/INPUT|TEXTAREA|SELECT/.test(tag)||(e.target&&e.target.isContentEditable)||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=(e.key||'').toLowerCase();if(k=='s'){e.preventDefault();toggleTimer()}else if(k=='n'){e.preventDefault();editEntry(null)}}

/* ---------- faolsizlik ---------- */
async function idleCheck(){if(!st)return;const now=Date.now();
 if(st.run&&st.set.idle&&!idleAsked&&now-lastAct>=st.set.idleMin*MIN&&lastAct>st.run.s){idleAsked=true;const idleFrom=lastAct,mins=Math.round((now-idleFrom)/MIN);
  if(vis&&!document.querySelector('.modal')){const r=await modal('Faolsizlik aniqlandi',`<p>Siz <b>${mins} daqiqa</b> davomida faol bo‘lmadingiz (${hhmm(idleFrom)} dan beri), taymer esa ishlayapti: <b>${esc(pName(st.run?st.run.pid:''))}</b>.</p><p class="muted small">Bu vaqtni nima qilamiz?</p>`,[{label:'Hisobga olaverish',value:'keep',cls:'ghost'},{label:'Olib tashlab davom etish',value:'cutgo',cls:'ghost'},{label:'Olib tashlab to‘xtatish',value:'cut'}]);
   if(!st.run)return;if(r=='cut'){stopTimer(idleFrom)}else if(r=='cutgo'){const sn=snap(),r0=Object.assign({},st.run);stopCore(idleFrom);st.run=Object.assign(r0,{s:Date.now()});lastAct=Date.now();idleAsked=false;save();render();toast('Faolsiz vaqt olib tashlandi, taymer qayta boshlandi',{undo:()=>restore(sn)})}else{lastAct=Date.now();idleAsked=false}}
  else toast('Taymer '+mins+' daqiqa faolsiz ishlamoqda: '+pName(st.run.pid),{undo:()=>{stopTimer(idleFrom)},undoLabel:'O‘sha vaqtda to‘xtatish',ms:20000})}
 if(!st.run&&st.set.nudge&&now-nudged>3*HOUR&&now-lastAct<5*MIN){const d=new Date(now),h=d.getHours(),wd=d.getDay();const lastEnd=st.entries.reduce((m,e)=>Math.max(m,e.e),0);
  if(wd>=1&&wd<=5&&h>=9&&h<18&&now-lastEnd>30*MIN){nudged=now;toast('Taymer o‘chiq. Hozir nima ustida ishlayapsiz?',{undo:()=>{FI.go('ishvaqti')},undoLabel:'Ochish',ms:12000})}}}

FI.app('ishvaqti',{
 init,
 onShow(){vis=true;if(!el)return;st=load();render();clearInterval(tickT);tickT=setInterval(tick,1000);document.addEventListener('keydown',onKey)},
 onHide(){vis=false;clearInterval(tickT);tickT=null;document.removeEventListener('keydown',onKey)},
 summary(){const s=load(),now=Date.now();if(s.run){const p=s.projects.find(x=>x.id==s.run.pid);return{value:fmtHM(now-s.run.s),label:'ishlayapti: '+(p?p.name:'loyihasiz')}}
  const ws=weekStartOf(new Date(),s.set.ws);const g=weekGrid(s.entries,ws,now);const pct=s.set.goal?Math.round(g.total/(s.set.goal*HOUR)*100):0;
  return{value:fmtHM(g.total),label:'bu hafta'+(s.set.goal?' · maqsadning '+pct+' %':'')}},
 _t:{splitByDay,clip,roundMs,earn,fmtHM,fmtHMS,fmtLong,fmtMoney,weekStartOf,weekGrid,parseDur,parseTags,report,toCSV,invoiceText,buildEntry,seed,fix,entDur,dayStart,nextDay}
});
})();
