/* ====== Matnni ovozli o‘qish ====== */
(function(){'use strict';
const {S,$,esc,pad,num,uid,cap,toast,modal,confirmBox,promptBox,copy,debounce}=FI;
const K='ovozli';

/* ---------- sof funksiyalar ---------- */
/* gaplarga ajratish: [{s,e}] — bo‘sh joylarsiz diapazonlar */
function sentences(text){text=String(text||'');const out=[];const re=/[^\n]*?(?:[.!?…]+["»”’)\]]*(?=\s|$)|\n|$)/g;let m,guard=0;
 while((m=re.exec(text))&&guard++<200000){if(!m[0]&&re.lastIndex>=text.length)break;let s=m.index,e=m.index+m[0].length;if(!m[0]){re.lastIndex++;continue}
  while(s<e&&/\s/.test(text[s]))s++;let e2=e;while(e2>s&&/\s/.test(text[e2-1]))e2--;if(e2>s)out.push({s,e:e2})}return out}
/* uzun gapni bo‘lish: tinish belgisi, keyin bo‘sh joy, oxiri — qattiq kesish */
function splitLong(text,s,e,max){const out=[];let a=s;while(e-a>max){const seg=text.slice(a,a+max+1);let cut=-1;const m=[...seg.matchAll(/[,;:—–)]\s/g)];if(m.length){const x=m[m.length-1];if(x.index>max*0.35)cut=x.index+1}
  if(cut<0){const sp=seg.lastIndexOf(' ');if(sp>max*0.35)cut=sp}if(cut<0)cut=max;let b=a+cut;out.push({s:a,e:b});a=b;while(a<e&&/\s/.test(text[a]))a++}
 let e2=e;while(e2>a&&/\s/.test(text[e2-1]))e2--;if(e2>a)out.push({s:a,e:e2});return out.map(c=>{let x=c.e;while(x>c.s&&/\s/.test(text[x-1]))x--;return{s:c.s,e:x}}).filter(c=>c.e>c.s)}
/* o‘qish bo‘laklari: har biri ≤ max belgi; merge=true bo‘lsa qisqa gaplar birlashtiriladi (xatboshidan o‘tmaydi) */
function chunk(text,max,merge){text=String(text||'');max=Math.max(40,+max||200);const S0=sentences(text);const parts=[];S0.forEach(x=>{if(x.e-x.s>max)splitLong(text,x.s,x.e,max).forEach(y=>parts.push(y));else parts.push(x)});
 if(!merge)return parts.map(c=>({s:c.s,e:c.e,t:text.slice(c.s,c.e)}));const out=[];
 parts.forEach(p=>{const L=out[out.length-1];if(L&&p.e-L.s<=max&&!/\n/.test(text.slice(L.e,p.s)))L.e=p.e;else out.push({s:p.s,e:p.e})});return out.map(c=>({s:c.s,e:c.e,t:text.slice(c.s,c.e)}))}
/* so‘z chegarasi */
function wordAt(text,i){text=String(text||'');if(i<0||i>=text.length)return null;let s=i,e=i;while(s>0&&!/\s/.test(text[s-1]))s--;while(e<text.length&&!/\s/.test(text[e]))e++;return e>s?{s,e}:null}
const words=t=>(String(t||'').match(/[^\s—–-][^\s]*/g)||[]).filter(w=>/[\p{L}\p{N}]/u.test(w)).length;
/* o‘qish vaqti (soniya): taxminan 140 so‘z/daqiqa × tezlik */
const estimate=(text,rate)=>Math.round(words(text)/(140*(+rate||1))*60);
const durT=s=>{s=Math.max(0,Math.round(s));if(s<60)return s+' soniya';const m=Math.floor(s/60),r=s%60;if(m<60)return m+' daq'+(r?' '+r+' son':'');return Math.floor(m/60)+' soat '+(m%60)+' daq'};
/* yozuvni aniqlash */
function script(t){const c=(String(t).match(/[\u0400-\u04FF]/g)||[]).length,l=(String(t).match(/[a-zA-Z]/g)||[]).length;if(!c&&!l)return'none';if(c>l*3)return'cyr';if(l>c*3)return'lat';return'mix'}
/* Kirill → Lotin (o‘zbek imlosi qoidalari bilan) */
const C2L={'а':'a','б':'b','в':'v','г':'g','д':'d','ё':'yo','ж':'j','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'x','ч':'ch','ш':'sh','щ':'sh','ъ':'’','ы':'i','ь':'','э':'e','ю':'yu','я':'ya','ў':'o‘','қ':'q','ғ':'g‘','ҳ':'h'};
const VOW='аеёиоуўэюяыaeiou';
function c2l(t){t=String(t||'');let o='';for(let i=0;i<t.length;i++){const ch=t[i],lo=ch.toLowerCase();const up=ch!=lo;let r;
  if(lo=='е'){const p=(t[i-1]||'').toLowerCase();r=(!p||!/[\u0400-\u04FF]/.test(p)||VOW.includes(p)||p=='ъ'||p=='ь')?'ye':'e'}
  else if(lo=='ц'){const p=(t[i-1]||'').toLowerCase();r=p&&VOW.includes(p)?'ts':'s'}
  else if(C2L[lo]!=null)r=C2L[lo];else{o+=ch;continue}
  if(up&&r){const nx=t[i+1]||'',pv=t[i-1]||'';const allUp=(nx&&nx!=nx.toLowerCase())||(pv&&pv!=pv.toLowerCase()&&!(nx&&nx!=nx.toUpperCase()));r=allUp&&r.length>1?r.toUpperCase():r[0].toUpperCase()+r.slice(1)}o+=r}return o}
/* Lotin → Kirill (rus ovozi o‘qishi uchun) */
const L2C=[['o‘','ў'],['g‘','ғ'],['sh','ш'],['ch','ч'],['yo','ё'],['yu','ю'],['ya','я'],['ye','е'],['a','а'],['b','б'],['d','д'],['f','ф'],['g','г'],['h','ҳ'],['i','и'],['j','ж'],['k','к'],['l','л'],['m','м'],['n','н'],['o','о'],['p','п'],['q','қ'],['r','р'],['s','с'],['t','т'],['u','у'],['v','в'],['x','х'],['y','й'],['z','з'],['c','с'],['w','в'],['’','ъ']];
function l2c(t){t=String(t||'').replace(/([oOgG])['`ʻʼ‘’]/g,'$1‘').replace(/(\p{L})['`ʼ](?=\p{L})/gu,'$1’');let o='';let i=0;
 while(i<t.length){const ch=t[i];const lo2=t.substr(i,2).toLowerCase();const hit=(lo2[0]=='y'&&/[og]/.test(lo2[1]||'')&&t[i+2]=='‘')?null:L2C.find(([a])=>a.length==2?lo2==a:false);
  if(hit){const up=t[i]!=t[i].toLowerCase();o+=up?hit[1].toUpperCase():hit[1];i+=2;continue}
  const lo=ch.toLowerCase();if(lo=='e'){const p=t[i-1]||'';const r=(!p||!/\p{L}/u.test(p))?'э':'е';o+=ch!=lo?r.toUpperCase():r;i++;continue}
  const one=L2C.find(([a])=>a==lo);if(one){o+=ch!=lo?one[1].toUpperCase():one[1];i++;continue}o+=ch;i++}return o}
/* diktovka buyruqlari */
const CMDS=[[['yangi xatboshi','yangi abzas','новый абзац','new paragraph'],'\n\n'],[['yangi qator','новая строка','new line'],'\n'],
 [['so‘roq belgisi','savol belgisi','вопросительный знак','question mark'],'?'],[['undov belgisi','восклицательный знак','exclamation mark'],'!'],
 [['nuqtali vergul','точка с запятой','semicolon'],';'],[['ikki nuqta','двоеточие','colon'],':'],[['uch nuqta','многоточие','ellipsis'],'…'],
 [['nuqta','точка','period','full stop'],'.'],[['vergul','запятая','comma'],','],[['tire','тире','dash'],' —'],
 [['qavsni och','qavs och','открыть скобку','open bracket'],' ('],[['qavsni yop','qavs yop','закрыть скобку','close bracket'],')']];
const normA=s=>String(s).replace(/[ʻʼ'`’‘]/g,'‘');
const fixApos=s=>String(s).replace(/([oOgG])['`ʻʼ’]/g,'$1‘').replace(/(\p{L})['`ʼ‘](?=\p{L})/gu,(m,a)=>/[oOgG]/.test(a)?a+'‘':a+'’');
const CMD_OUT={'\n\n':'\n\n','\n':'\n',' —':' — ',' (':' (',')':') '};
const CMD_RE=(()=>{const all=[];CMDS.forEach(([ph,v],i)=>ph.forEach(p=>all.push([normA(p),i])));all.sort((a,b)=>b[0].length-a[0].length);return all.map(([p,i])=>[new RegExp('(^|\\s)'+p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=\\s|$)','giu'),i])})();
function applyCmds(raw,opt){opt=opt||{};let t=normA(String(raw||'').replace(/\s+/g,' ').trim());
 if(opt.cmds!==false)CMD_RE.forEach(([re,i])=>{t=t.replace(re,(m,sp)=>sp+'\u0001'+i+'\u0002')});
 t=t.replace(/\s*\u0001(\d+)\u0002\s*/g,(m,i)=>{const v=CMDS[+i][1];return CMD_OUT[v]!=null?CMD_OUT[v]:v+' '});
 t=t.replace(/ {2,}/g,' ').replace(/ *\n */g,'\n').replace(/ +([.,!?;:)…])/g,'$1').replace(/\( +/g,'(').replace(/^ +| +$/g,'');
 return opt.fix===false?t:fixApos(t).replace(/‘(?=\s|$|[.,!?;:])/g,'’')}
const capFirst=s=>s.replace(/^(\s*)(\p{Ll})/u,(m,a,b)=>a+b.toUpperCase());
function capSent(s){return s.replace(/([.!?…]\s+|\n\s*)(\p{Ll})/gu,(m,a,b)=>a+b.toUpperCase())}
function joinDict(prev,add,opt){opt=opt||{};prev=String(prev||'');if(!add)return prev;let a=add;const pt=prev.replace(/[ \t]+$/,'');
 const atStart=!pt.trim()||/[.!?…]$/.test(pt)||/\n$/.test(pt);if(opt.cap!==false){if(atStart)a=capFirst(a);a=capSent(a)}
 if(/^[.,!?;:)…]/.test(a))return pt+a;if(!prev||/\s$/.test(prev)||/^\s/.test(a))return prev+a;return prev+' '+a}
const dictate=(prev,raw,opt)=>joinDict(prev,applyCmds(raw,opt),opt);
/* ovozlarni til bo‘yicha guruhlash */
const LANGN={uz:'O‘zbekcha',tr:'Turkcha',ru:'Ruscha',kk:'Qozoqcha',ky:'Qirg‘izcha',tg:'Tojikcha',az:'Ozarbayjoncha',tk:'Turkmancha',en:'Inglizcha',de:'Nemischa',fr:'Fransuzcha',es:'Ispancha',it:'Italyancha',ar:'Arabcha',fa:'Forscha',zh:'Xitoycha',ja:'Yaponcha',ko:'Koreyscha',hi:'Hindcha',uk:'Ukraincha',pt:'Portugalcha',pl:'Polyakcha',nl:'Niderlandcha',id:'Indonezcha'};
const PRI=['uz','tr','ru','kk','ky','az','tk','tg','en'];
const lang2=l=>String(l||'').toLowerCase().split(/[-_]/)[0];
function groupVoices(vs){const g={};(vs||[]).forEach(v=>{const k=lang2(v.lang)||'?';(g[k]=g[k]||[]).push(v)});
 return Object.keys(g).sort((a,b)=>{const ia=PRI.indexOf(a),ib=PRI.indexOf(b);return(ia<0?99:ia)-(ib<0?99:ib)||(LANGN[a]||a).localeCompare(LANGN[b]||b)}).map(k=>({lang:k,label:LANGN[k]||k.toUpperCase(),list:g[k].slice().sort((a,b)=>(b.localService===false)-(a.localService===false)||String(a.name).localeCompare(String(b.name)))}))}
/* matn uchun eng mos ovoz va o‘girish */
function suggest(vs,text){vs=vs||[];const sc=script(text);const by=k=>vs.filter(v=>lang2(v.lang)==k);
 if(by('uz').length)return{v:by('uz')[0],conv:sc=='cyr'?'c2l':'none',why:'O‘zbekcha ovoz topildi.'};
 if(sc=='cyr'&&by('ru').length)return{v:by('ru')[0],conv:'none',why:'O‘zbekcha ovoz yo‘q — kirill matnni rus ovozi yaxshiroq o‘qiydi.'};
 if(by('tr').length)return{v:by('tr')[0],conv:sc=='cyr'?'c2l':'none',why:'O‘zbekcha ovoz yo‘q — lotin yozuvini turkcha ovoz eng yaqin talaffuz bilan o‘qiydi.'};
 if(by('ru').length)return{v:by('ru')[0],conv:'l2c',why:'O‘zbekcha va turkcha ovoz yo‘q — matn kirillga o‘girilib, rus ovozi bilan o‘qiladi.'};
 return{v:vs[0]||null,conv:'none',why:vs.length?'Mos ovoz topilmadi — standart ovoz tanlandi.':'Ovozlar ro‘yxati bo‘sh.'}}
const SAMPLE={uz:'Salom! Bu matnni ovozli o‘qish ilovasi.',tr:'Merhaba! Bu bir ses denemesidir.',ru:'Здравствуйте! Это проверка голоса.',kk:'Сәлеметсіз бе! Бұл дауысты тексеру.',en:'Hello! This is a voice test.',de:'Hallo! Das ist ein Stimmtest.',fr:'Bonjour ! Ceci est un test de voix.',ar:'مرحبا! هذا اختبار للصوت.'};
const sampleOf=l=>SAMPLE[lang2(l)]||SAMPLE.en;

/* ---------- ma’lumot ---------- */
const TXT1='Assalomu alaykum! Bu ilova istalgan matnni ovoz chiqarib o‘qib beradi. Matnni shu oynaga yozing yoki nusxa olib joylang, so‘ng “O‘qish” tugmasini bosing.\n\nO‘qilayotgan gap rang bilan belgilanadi. Tezlik, ovoz balandligi va ohangni o‘zingizga moslang. Uzun matnlar avtomatik ravishda bo‘laklarga ajratiladi, shuning uchun o‘qish yarim yo‘lda to‘xtab qolmaydi.\n\nAgar brauzeringizda o‘zbekcha ovoz bo‘lmasa, “Ovozlar” bo‘limiga o‘ting: u yerda turkcha yoki ruscha ovoz bilan o‘qitish bo‘yicha maslahatlar bor.';
const TXT2='Тошкент — Ўзбекистоннинг пойтахти ва энг катта шаҳри. Шаҳар қадимий тарихга эга, бугун эса замонавий бинолар, кенг кўчалар ва яшил боғлар билан машҳур.\n\nУшбу матн кирилл ёзувида. Уни лотинга ўгириб ўқитиш ёки рус овози билан тинглаш мумкин.';
const TXT3='Kitob o‘qish — eng yaxshi odat. Har kuni o‘n besh daqiqa o‘qisangiz, bir yilda o‘nlab kitobni tugatasiz. Ko‘zingiz charchaganda esa matnni quloq bilan tinglang: yo‘lda, oshxonada yoki dam olayotganda.';
function base(){return{v:1,text:TXT1,lib:[],opt:{voice:'',rate:1,pitch:1,vol:1,conv:'auto',max:200,merge:false,hl:true,follow:true,keep:true},dopt:{lang:'uz-UZ',cmds:true,cap:true,fix:true},dict:'',ui:{tab:'oqish',q:'',pos:0,lid:''}}}
function seed(){const s=base();const n=Date.now();s.lib=[{id:uid(),title:'Ilova haqida',text:TXT1,pos:0,at:n-864e5*2},{id:uid(),title:'Тошкент (kirill namunasi)',text:TXT2,pos:0,at:n-864e5},{id:uid(),title:'Kitob o‘qish haqida',text:TXT3,pos:0,at:n}];return s}
function fix(s){const b=base();if(!s||typeof s!='object')return b;if(!Array.isArray(s.lib))s.lib=[];s.lib=s.lib.filter(x=>x&&x.id&&typeof x.text=='string');
 s.opt=Object.assign(b.opt,s.opt||{});s.dopt=Object.assign(b.dopt,s.dopt||{});s.ui=Object.assign(b.ui,s.ui||{});if(typeof s.text!='string')s.text='';if(typeof s.dict!='string')s.dict='';return s}
function load(){const s=S.get(K,null);if(s&&s.v==1)return fix(s);const n=seed();S.set(K,n);return n}

/* ---------- muhit ---------- */
const SS=()=>{try{return window.speechSynthesis||null}catch(e){return null}};
const canTTS=()=>!!SS()&&typeof window.SpeechSynthesisUtterance!='undefined';
const SRC=()=>{try{return window.SpeechRecognition||window.webkitSpeechRecognition||null}catch(e){return null}};
const isAndroid=()=>{try{return/android/i.test(navigator.userAgent||'')}catch(e){return false}};

/* ---------- ilova holati ---------- */
let st=null,el=null,shown=false,keyOn=false,voices=[],vcBound=false;
const P={chunks:[],idx:0,playing:false,paused:false,soft:false,utt:null,conv:'none',ka:0,text:'',start:0,lastWord:null};
const R={rec:null,want:false,on:false,interim:'',err:''};
const save=()=>S.set(K,st);
const saveSoon=debounce(save,500);
const snap=()=>JSON.stringify(st);
const undoT=(m,sn)=>toast(m,{undo:()=>{const keep={dict:st.dict};st=fix(JSON.parse(sn));if(!sn.includes('"dict"'))st.dict=keep.dict;save();render()}});
const TABS=[['oqish','O‘qish'],['ovoz','Ovozlar'],['kutubxona','Saqlangan matnlar'],['diktovka','Ovozdan matnga']];
const DLANGS=[['uz-UZ','O‘zbekcha'],['ru-RU','Ruscha'],['en-US','Inglizcha'],['tr-TR','Turkcha'],['kk-KZ','Qozoqcha'],['ky-KG','Qirg‘izcha'],['tg-TJ','Tojikcha']];
function loadVoices(){const s=SS();if(!s)return;try{voices=(s.getVoices()||[]).slice()}catch(e){voices=[]}}
const vKey=v=>v?(v.voiceURI||v.name)+'|'+v.lang:'';
const curVoice=()=>voices.find(v=>vKey(v)==st.opt.voice)||null;
function effConv(v,text){const c=st.opt.conv;if(c!='auto')return c;const sc=script(text);const l=lang2(v&&v.lang);if(l=='ru'||l=='kk'||l=='ky'||l=='tg'||l=='uk')return sc=='lat'?'l2c':'none';if(l=='uz'||l=='tr'||l=='az'||l=='en')return sc=='cyr'?'c2l':'none';return'none'}
const convT={none:'O‘girmasdan',c2l:'Kirill → lotin',l2c:'Lotin → kirill',auto:'Avtomatik'};

const CSS=`<style>
#ovozli .ov-tabs{margin-bottom:12px;overflow-x:auto;max-width:100%;flex-wrap:nowrap}#ovozli .ov-tabs button{flex:none}
#ovozli .ov-ta{min-height:220px;font-size:17px;line-height:1.6}
#ovozli .ov-read{min-height:220px;max-height:60vh;overflow:auto;background:var(--soft);border:1px solid var(--line);border-radius:12px;padding:12px 14px;font-size:18px;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere}
#ovozli .ov-read .ov-s{cursor:pointer;border-radius:5px;transition:background .2s}#ovozli .ov-read .ov-s:hover{background:var(--soft2)}
#ovozli .ov-read .ov-s.on{background:color-mix(in srgb,var(--acc) 22%,transparent);box-shadow:0 0 0 2px color-mix(in srgb,var(--acc) 22%,transparent)}
#ovozli .ov-read .ov-s.done{color:var(--mut)}#ovozli .ov-read mark{background:var(--acc);color:#fff;border-radius:4px;padding:0 1px}
#ovozli .ov-ctl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}
#ovozli .ov-play{min-width:130px;min-height:52px;font-size:18px;border-radius:14px}
#ovozli .ov-ctl .ghost{min-height:44px}
#ovozli .ov-prog{display:flex;align-items:center;gap:10px;font-size:13px;color:var(--mut);margin-bottom:10px}#ovozli .ov-prog .track{flex:1}
#ovozli .ov-meta{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;color:var(--mut);margin:6px 0}
#ovozli .ov-set{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:10px 16px;margin-top:12px}
#ovozli .ov-set label.f b{color:var(--ink);font-weight:600}
#ovozli .ov-note{font-size:14px;background:var(--soft);border-radius:12px;padding:10px 12px;margin:10px 0;border-left:4px solid var(--info);overflow-wrap:anywhere}
#ovozli .ov-note.warn{border-left-color:var(--warn)}#ovozli .ov-note.bad{border-left-color:var(--bad)}#ovozli .ov-note p{margin:4px 0}#ovozli .ov-note ul{margin:4px 0;padding-left:20px}
#ovozli .ov-vg h4{margin:14px 0 6px;font-size:15px;display:flex;gap:8px;align-items:center}
#ovozli .ov-v{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}
#ovozli .ov-v small{display:block;color:var(--mut);font-size:12px}#ovozli .ov-v b{overflow-wrap:anywhere;font-weight:600}#ovozli .ov-v.on b{color:var(--acc2)}
#ovozli .ov-v .ac{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
#ovozli .ov-b{display:inline-block;border-radius:20px;padding:1px 8px;font-size:12px;font-weight:600;background:var(--soft2);color:var(--mut);white-space:nowrap}
#ovozli .ov-b.ok{background:color-mix(in srgb,var(--ok) 15%,transparent);color:var(--ok)}#ovozli .ov-b.acc{background:var(--accs);color:var(--acc2)}
#ovozli .ov-lib{display:flex;flex-direction:column;gap:8px}
#ovozli .ov-li{border:1px solid var(--line);border-radius:12px;padding:10px 12px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 10px;align-items:start}
#ovozli .ov-li.on{border-color:var(--acc)}#ovozli .ov-li b{overflow-wrap:anywhere}#ovozli .ov-li p{margin:2px 0 0;color:var(--mut);font-size:14px;overflow-wrap:anywhere;grid-column:1/-1}
#ovozli .ov-li .ac{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}#ovozli .ov-li small{color:var(--mut);font-size:12px;display:block}
#ovozli .ov-mic{min-width:170px;min-height:56px;font-size:18px;border-radius:28px}
#ovozli .ov-mic.on{background:var(--bad)}
html:not(.nomotion) #ovozli .ov-mic.on{animation:ovp 1.4s ease-in-out infinite}
@keyframes ovp{50%{box-shadow:0 0 0 10px color-mix(in srgb,var(--bad) 20%,transparent)}}
#ovozli .ov-int{min-height:44px;background:var(--soft);border-radius:12px;padding:10px 12px;color:var(--mut);font-style:italic;margin:10px 0;overflow-wrap:anywhere}
#ovozli .ov-cmd{font-size:14px}#ovozli .ov-cmd td,#ovozli .ov-cmd th{padding:6px 8px}
#ovozli kbd{font-size:12px}
@media(max-width:560px){#ovozli .ov-play{flex:1 1 100%}#ovozli .ov-v,#ovozli .ov-li{grid-template-columns:minmax(0,1fr)}#ovozli .ov-v .ac,#ovozli .ov-li .ac{justify-content:flex-start}#ovozli .ov-read,#ovozli .ov-ta{font-size:16px}}
html.nomotion #ovozli *{transition:none!important}
</style>`;

/* ---------- chizish ---------- */
function init(sec){el=sec;st=load();loadVoices();
 const s=SS();if(s&&!vcBound){vcBound=true;const h=()=>{loadVoices();const ae=document.activeElement;if(ae&&/TEXTAREA|INPUT|SELECT/.test(ae.tagName||''))return;if(el&&shown&&!P.playing&&(st.ui.tab=='ovoz'||st.ui.tab=='oqish'))render()};try{s.addEventListener('voiceschanged',h)}catch(e){try{s.onvoiceschanged=h}catch(_){}}}
 el.innerHTML=CSS+`<div class="head"><div><h2>Matnni ovozli o‘qish</h2><p class="sub">Istalgan matnni ovoz chiqarib o‘qitish: ovoz tanlash, tezlik va ohang, gapni belgilab borish, kirill↔lotin, saqlangan matnlar va ovozdan matnga yozish.</p></div></div>
 <div class="seg ov-tabs" id="ov-tabs" role="tablist" aria-label="Bo‘limlar"></div><div id="ov-body" role="tabpanel"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('change',onChange);el.addEventListener('input',onInput);
 el.addEventListener('keydown',e=>{const b=e.target;
  if((e.ctrlKey||e.metaKey)&&e.key=='Enter'){e.preventDefault();if(st.ui.tab!='oqish'){st.ui.tab='oqish';render()}togglePlay(true);return}
  if(!b||!b.closest||!b.closest('[role=tablist]'))return;if(e.key!='ArrowRight'&&e.key!='ArrowLeft')return;e.preventDefault();const i=TABS.findIndex(t=>t[0]==st.ui.tab);const n=TABS[(i+(e.key=='ArrowRight'?1:-1)+TABS.length)%TABS.length][0];setTab(n);const f=el.querySelector('[data-tab="'+n+'"]');if(f&&f.focus)f.focus()});
 render()}
function setTab(n){st.ui.tab=n;save();render()}
function render(){if(!el)return;$('ov-tabs').innerHTML=TABS.map(([k,l])=>`<button type="button" role="tab" data-a="tab" data-tab="${k}" class="${st.ui.tab==k?'on':''}" aria-selected="${st.ui.tab==k}" tabindex="${st.ui.tab==k?0:-1}">${l}${k=='diktovka'&&R.on?' ●':''}</button>`).join('');
 $('ov-body').innerHTML=({oqish:vRead,ovoz:vVoices,kutubxona:vLib,diktovka:vDict}[st.ui.tab]||vRead)();if(st.ui.tab=='oqish')paint()}

/* --- O‘qish --- */
function voiceOptions(){const G=groupVoices(voices);return`<option value="">Standart ovoz (brauzer tanlaydi)</option>`+G.map(g=>`<optgroup label="${esc(g.label)}">${g.list.map(v=>`<option value="${esc(vKey(v))}"${vKey(v)==st.opt.voice?' selected':''}>${esc(v.name)} · ${esc(v.lang)}${v.localService===false?' · onlayn':''}</option>`).join('')}</optgroup>`).join('')}
function vRead(){if(!canTTS())return`<div class="ov-note bad"><b>Brauzeringiz ovozli o‘qishni qo‘llab-quvvatlamaydi.</b><p>Chrome, Edge, Safari yoki Android’dagi Chrome’ning yangi versiyasida oching. Matnni baribir yozib, saqlab qo‘yishingiz mumkin.</p></div><textarea class="ov-ta" id="ov-txt" data-f="text" aria-label="Matn">${esc(st.text)}</textarea>${metaHtml()}`;
 const reading=P.playing||P.paused;const o=st.opt;const v=curVoice();const noUz=voices.length&&!voices.some(x=>lang2(x.lang)=='uz');
 return`${noUz&&!st.ui.hideTip?`<div class="ov-note warn"><b>Brauzeringizda o‘zbekcha ovoz topilmadi.</b> Lotin matn uchun turkcha, kirill matn uchun ruscha ovoz yaxshi natija beradi. <button type="button" class="link" data-a="auto">Eng mosini tanlash</button> · <button type="button" class="link" data-a="tab" data-tab="ovoz">Batafsil</button> · <button type="button" class="link" data-a="hidetip">Yopish</button></div>`:''}
 <div id="ov-edit"${reading?' hidden':''}><textarea class="ov-ta" id="ov-txt" data-f="text" aria-label="O‘qiladigan matn" placeholder="Matnni shu yerga yozing yoki joylang…">${esc(st.text)}</textarea></div>
 <div id="ov-read" class="ov-read" role="region" aria-label="O‘qilayotgan matn" aria-live="off"${reading?'':' hidden'}></div>
 ${metaHtml()}
 <div class="ov-ctl" id="ov-ctl"></div><div class="ov-prog" id="ov-prog"></div>
 <div class="row tight"><button type="button" class="ghost sm" data-a="paste">Joylash</button><button type="button" class="ghost sm" data-a="savelib">Saqlash</button><button type="button" class="ghost sm" data-a="conv" data-v="c2l">Matnni lotinga o‘girish</button><button type="button" class="ghost sm" data-a="conv" data-v="l2c">Kirillga o‘girish</button><button type="button" class="ghost sm" data-a="copytxt">Nusxa</button><button type="button" class="ghost sm danger-t" data-a="cleartxt" ${st.text?'':'disabled'}>Tozalash</button></div>
 <div class="ov-set">
  <label class="f" for="ov-v">Ovoz<select id="ov-v" data-f="voice">${voiceOptions()}</select></label>
  <label class="f" for="ov-cv">Ovoz uchun o‘girish<select id="ov-cv" data-f="conv">${['auto','none','c2l','l2c'].map(k=>`<option value="${k}"${o.conv==k?' selected':''}>${convT[k]}${k=='auto'&&v?' ('+convT[effConv(v,st.text)].toLowerCase()+')':''}</option>`).join('')}</select></label>
  <label class="f" for="ov-r">Tezlik: <b id="ov-rv">${num(o.rate,2)}×</b><input type="range" id="ov-r" data-f="rate" min="0.5" max="2" step="0.05" value="${o.rate}" aria-valuetext="${num(o.rate,2)} marta"></label>
  <label class="f" for="ov-p">Ohang: <b id="ov-pv">${num(o.pitch,2)}</b><input type="range" id="ov-p" data-f="pitch" min="0" max="2" step="0.05" value="${o.pitch}"></label>
  <label class="f" for="ov-vo">Balandlik: <b id="ov-vv">${Math.round(o.vol*100)} %</b><input type="range" id="ov-vo" data-f="vol" min="0" max="1" step="0.05" value="${o.vol}"></label>
  <label class="f" for="ov-mx">Bo‘lak uzunligi<select id="ov-mx" data-f="max">${[[120,'Qisqa (120 belgi)'],[200,'O‘rta (200 belgi)'],[300,'Uzun (300 belgi)']].map(([k,t])=>`<option value="${k}"${+o.max==k?' selected':''}>${t}</option>`).join('')}</select></label>
 </div>
 <div class="row" style="margin-top:6px"><label class="ck"><input type="checkbox" data-f="hl"${o.hl?' checked':''}> So‘zni belgilash</label><label class="ck"><input type="checkbox" data-f="follow"${o.follow?' checked':''}> Avto-aylantirish</label><label class="ck"><input type="checkbox" data-f="merge"${o.merge?' checked':''}> Qisqa gaplarni birlashtirish</label><label class="ck"><input type="checkbox" data-f="keep"${o.keep?' checked':''}> Uzilishga qarshi (Chrome)</label><button type="button" class="ghost sm" data-a="resetv">Asliga qaytarish</button></div>
 <p class="muted tiny">Tugmalar: <kbd>Ctrl</kbd>+<kbd>Enter</kbd> — o‘qish; matn maydonidan tashqarida <kbd>Space</kbd> — pauza/davom, <kbd>Esc</kbd> — to‘xtatish, <kbd>←</kbd> <kbd>→</kbd> — oldingi/keyingi gap, <kbd>[</kbd> <kbd>]</kbd> — tezlik. Matnda kursor yoki belgilangan qism bo‘lsa, “Kursordan” o‘sha joydan o‘qiydi.</p>`}
function metaHtml(){const t=st.text;const ch=chunk(t,st.opt.max,st.opt.merge);return`<div class="ov-meta" id="ov-meta"><span>${num(words(t))} so‘z</span><span>${num(t.length)} belgi</span><span>${num(sentences(t).length)} gap</span><span>≈ ${esc(durT(estimate(t,st.opt.rate)))} tinglash</span><span>${ch.length} bo‘lak</span><span>${{cyr:'kirill yozuvi',lat:'lotin yozuvi',mix:'aralash yozuv',none:''}[script(t)]}</span></div>`}
function paint(){if(!el||st.ui.tab!='oqish'||!canTTS())return;const ctl=$('ov-ctl'),pr=$('ov-prog');const reading=P.playing||P.paused;
 if(ctl)ctl.innerHTML=`<button type="button" class="ov-play" data-a="play" aria-label="${P.playing&&!P.paused?'Pauza':P.paused?'Davom ettirish':'O‘qish'}">${P.playing&&!P.paused?'❚❚ Pauza':P.paused?'▶ Davom':'▶ O‘qish'}</button><button type="button" class="ghost" data-a="stop" ${reading?'':'disabled'} aria-label="To‘xtatish">■ To‘xtatish</button><button type="button" class="ghost" data-a="prev" ${reading?'':'disabled'} aria-label="Oldingi gap">‹ Oldingi</button><button type="button" class="ghost" data-a="next" ${reading?'':'disabled'} aria-label="Keyingi gap">Keyingi ›</button>${reading?'':`<button type="button" class="ghost" data-a="cursor" title="Kursor turgan joydan yoki belgilangan qismni o‘qish">Kursordan</button>${st.ui.pos>0&&st.ui.pos<st.text.length?`<button type="button" class="ghost" data-a="resume" title="Oxirgi to‘xtagan joydan">Davom ettirish (${Math.round(st.ui.pos/Math.max(1,st.text.length)*100)} %)</button>`:''}`}`;
 if(pr){const n=P.chunks.length;if(reading&&n){const left=P.chunks.slice(P.idx).reduce((a,c)=>a+c.t.length,0);const all=P.chunks.reduce((a,c)=>a+c.t.length,0);const pc=all?Math.round((all-left)/all*100):0;
   pr.innerHTML=`<span>${Math.min(P.idx+1,n)} / ${n}</span><div class="track" role="progressbar" aria-label="O‘qish jarayoni" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pc}"><i style="width:${pc}%"></i></div><span>≈ ${esc(durT(estimate(P.chunks.slice(P.idx).map(c=>c.t).join(' '),st.opt.rate)))} qoldi</span>${P.conv!='none'?`<span class="ov-b acc">${esc(convT[P.conv])}</span>`:''}`}else pr.innerHTML=''}
 const ed=$('ov-edit'),rd=$('ov-read');if(ed)ed.hidden=reading;if(rd){rd.hidden=!reading;if(reading&&!rd.dataset.built){rd.innerHTML=readerHtml();rd.dataset.built='1'}if(!reading){rd.dataset.built='';rd.innerHTML=''}}
 if(reading)hlChunk()}
function readerHtml(){const t=P.text;let h='',pos=0;P.chunks.forEach((c,i)=>{h+=esc(t.slice(pos,c.s));h+=`<span class="ov-s${i<P.idx?' done':''}${i==P.idx?' on':''}" id="ov-c${i}" data-a="jump" data-i="${i}">${esc(c.t)}</span>`;pos=c.e});h+=esc(t.slice(pos));return h}
function hlChunk(){P.chunks.forEach((c,i)=>{const x=$('ov-c'+i);if(!x||!x.classList)return;x.classList.toggle('on',i==P.idx);x.classList.toggle('done',i<P.idx);if(i!=P.idx&&x.dataset&&x.dataset.w){x.textContent=c.t;x.dataset.w=''}});
 const cur=$('ov-c'+P.idx);if(cur&&st.opt.follow&&cur.scrollIntoView){try{cur.scrollIntoView({block:'nearest',behavior:document.documentElement.classList.contains('nomotion')?'auto':'smooth'})}catch(e){}}}
function hlWord(ci,off){if(!st.opt.hl)return;const c=P.chunks[ci];const x=$('ov-c'+ci);if(!c||!x)return;const w=wordAt(c.t,off);if(!w)return;x.innerHTML=esc(c.t.slice(0,w.s))+'<mark>'+esc(c.t.slice(w.s,w.e))+'</mark>'+esc(c.t.slice(w.e));if(x.dataset)x.dataset.w='1'}

/* ---------- o‘qish dvigateli ---------- */
function prepare(from,to){const t=st.text;let C=chunk(t,st.opt.max,st.opt.merge);if(to!=null&&to>from){C=C.filter(c=>c.e>from&&c.s<to).map(c=>{const s=Math.max(c.s,from),e=Math.min(c.e,to);return{s,e,t:t.slice(s,e)}}).filter(c=>c.t.trim())}
 else if(from>0){const w=wordAt(t,from);const f=w?w.s:from;C=C.filter(c=>c.e>f).map(c=>c.s<f?{s:f,e:c.e,t:t.slice(f,c.e)}:c)}P.chunks=C;P.text=t}
function speakFrom(i){const s=SS();if(!s)return;P.utt=null;try{s.cancel()}catch(e){}P.idx=Math.max(0,Math.min(i,P.chunks.length));P.playing=true;P.paused=false;P.soft=false;const rd=$('ov-read');if(rd)rd.dataset.built='';startKA();speakNext();paint()}
function speakNext(){const s=SS();if(!s||!P.playing)return;if(P.idx>=P.chunks.length){finish();return}const c=P.chunks[P.idx];const v=curVoice();P.conv=effConv(v,P.text);
 const txt=P.conv=='c2l'?c2l(c.t):P.conv=='l2c'?l2c(c.t):c.t;let u;try{u=new SpeechSynthesisUtterance(txt)}catch(e){toast('Ovozli o‘qish ishlamadi');stopAll();return}
 if(v){u.voice=v;u.lang=v.lang}else u.lang='uz-UZ';u.rate=+st.opt.rate||1;u.pitch=+st.opt.pitch;u.volume=+st.opt.vol;const ci=P.idx;
 u.onstart=()=>{if(P.utt!==u)return;hlChunk()};
 u.onboundary=e=>{if(P.utt!==u||P.conv!='none')return;if(e.name&&e.name!='word')return;hlWord(ci,e.charIndex||0)};
 u.onend=()=>{if(P.utt!==u)return;P.idx++;st.ui.pos=P.chunks[P.idx]?P.chunks[P.idx].s:0;saveSoon();speakNext();paint()};
 u.onerror=e=>{if(P.utt!==u)return;const er=e&&e.error;if(er=='interrupted'||er=='canceled')return;if(er=='not-allowed'){toast('Brauzer ovozni bloklamoqda — sahifani bir marta bosing va qayta urinib ko‘ring');stopAll();return}P.idx++;speakNext();paint()};
 P.utt=u;try{s.speak(u)}catch(e){toast('Ovozli o‘qish ishlamadi');stopAll()}}
function finish(){P.playing=false;P.paused=false;P.utt=null;stopKA();st.ui.pos=0;save();paint();toast('O‘qish tugadi')}
function stopAll(keepPos){const s=SS();const cur=P.chunks[P.idx];if(keepPos&&cur&&(P.playing||P.paused))st.ui.pos=cur.s;P.utt=null;P.playing=false;P.paused=false;P.soft=false;stopKA();try{s&&s.cancel()}catch(e){}save();paint()}
function pause(){const s=SS();if(!s||!P.playing||P.paused)return;P.paused=true;if(isAndroid()){P.soft=true;P.utt=null;try{s.cancel()}catch(e){}}else{try{s.pause()}catch(e){P.soft=true;P.utt=null;try{s.cancel()}catch(_){}}}stopKA();paint()}
function resume(){const s=SS();if(!s||!P.paused)return;P.paused=false;if(P.soft||!s.paused&&!s.speaking){P.soft=false;speakFrom(P.idx);return}try{s.resume()}catch(e){}startKA();paint()}
function togglePlay(fromStart){if(!canTTS()){toast('Brauzeringiz ovozli o‘qishni qo‘llab-quvvatlamaydi');return}if(P.playing&&!P.paused){if(fromStart===true)return;pause();return}if(P.paused){resume();return}
 if(!st.text.trim()){toast('Avval matn yozing');return}prepare(0);if(!P.chunks.length){toast('O‘qiladigan matn yo‘q');return}speakFrom(0)}
function startKA(){stopKA();if(!st.opt.keep||isAndroid())return;P.ka=setInterval(()=>{const s=SS();if(!s||!P.playing||P.paused)return;try{if(s.speaking&&!s.paused){s.pause();s.resume()}}catch(e){}},10000)}
function stopKA(){if(P.ka){clearInterval(P.ka);P.ka=0}}
function step(d){if(!(P.playing||P.paused))return;speakFrom(Math.max(0,Math.min(P.chunks.length-1,P.idx+d)))}
function setRate(r){st.opt.rate=Math.round(Math.max(0.5,Math.min(2,r))*100)/100;save();const x=$('ov-rv');if(x)x.textContent=num(st.opt.rate,2)+'×';const ri=$('ov-r');if(ri)ri.value=st.opt.rate;if(P.playing&&!P.paused)speakFrom(P.idx);toast('Tezlik: '+num(st.opt.rate,2)+'×')}

/* --- Ovozlar --- */
function vVoices(){if(!canTTS())return`<div class="ov-note bad"><b>Brauzeringizda ovozli o‘qish yo‘q.</b><p>Chrome, Edge yoki Safari’ning yangi versiyasidan foydalaning.</p></div>`;
 const G=groupVoices(voices);const hasUz=G.some(g=>g.lang=='uz'),hasTr=G.some(g=>g.lang=='tr'),hasRu=G.some(g=>g.lang=='ru');const sg=suggest(voices,st.text);const cv=curVoice();
 let h=`<div class="ov-note${hasUz?'':' warn'}">${hasUz?'<b>O‘zbekcha ovoz mavjud.</b> Uni tanlab, lotin yoki kirill matnni to‘g‘ridan-to‘g‘ri o‘qitishingiz mumkin.':`<b>O‘zbekcha ovoz topilmadi.</b> Bu brauzer va qurilmaga bog‘liq. Nima qilish mumkin:<ul><li>${hasTr?'<b>Turkcha ovoz</b> (mavjud) — lotin yozuvidagi o‘zbekcha matnni eng yaqin talaffuz bilan o‘qiydi.':'Turkcha ovoz bu qurilmada yo‘q.'}</li><li>${hasRu?'<b>Ruscha ovoz</b> (mavjud) — kirill matnni yaxshi o‘qiydi; lotin matnni “Lotin → kirill” o‘girish bilan o‘qitish mumkin.':'Ruscha ovoz bu qurilmada yo‘q.'}</li><li><b>Microsoft Edge</b> brauzerida ko‘pincha onlayn o‘zbekcha ovozlar (masalan, Madina, Sardor) bo‘ladi.</li><li>Windows: Sozlamalar → Vaqt va til → Nutq → ovoz qo‘shish. Android: Sozlamalar → Matnni nutqqa aylantirish → Google ovoz paketlari.</li></ul>`}
 <p><b>Tavsiya:</b> ${sg.v?esc(sg.v.name)+' ('+esc(sg.v.lang)+')':'—'}${sg.conv!='none'?' · '+esc(convT[sg.conv].toLowerCase()):''}. ${esc(sg.why)} ${sg.v?'<button type="button" class="link" data-a="auto">Tanlash</button>':''}</p></div>
 <div class="row tight" style="margin-bottom:6px"><span class="muted small">Jami ${voices.length} ta ovoz · tanlangan: <b>${cv?esc(cv.name):'standart'}</b></span><span class="grow"></span><button type="button" class="ghost sm" data-a="reloadv">Ro‘yxatni yangilash</button></div>`;
 if(!voices.length)return h+`<div class="empty">Ovozlar hali yuklanmadi. Bir necha soniyadan so‘ng “Ro‘yxatni yangilash”ni bosing.</div>`;
 h+=`<div class="ov-vg">${G.map(g=>`<h4>${esc(g.label)} <span class="ov-b">${g.list.length}</span>${g.lang=='uz'?' <span class="ov-b ok">o‘zbekcha</span>':''}</h4>${g.list.map(v=>{const on=vKey(v)==st.opt.voice;return`<div class="ov-v${on?' on':''}"><div><b>${esc(v.name)}</b><small>${esc(v.lang)}${v.localService===false?' · onlayn (internet kerak)':' · qurilmada'}${v.default?' · standart':''}</small></div><div class="ac"><button type="button" class="ghost sm" data-a="testv" data-k="${esc(vKey(v))}">Sinash</button><button type="button" class="${on?'ghost ':''}sm" data-a="pickv" data-k="${esc(vKey(v))}" aria-pressed="${on}">${on?'Tanlangan':'Tanlash'}</button></div></div>`}).join('')}`).join('')}</div>`;return h}

/* --- Kutubxona --- */
function vLib(){const q=(st.ui.q||'').toLowerCase().trim();const L=st.lib.slice().sort((a,b)=>(b.at||0)-(a.at||0)).filter(x=>!q||(x.title+' '+x.text).toLowerCase().includes(q));
 let h=`<div class="row" style="margin-bottom:10px"><input data-f="q" value="${esc(st.ui.q||'')}" placeholder="Saqlangan matnlardan qidirish" aria-label="Qidirish" style="flex:1 1 200px;width:auto"><button type="button" data-a="savelib">Joriy matnni saqlash</button></div>`;
 if(!st.lib.length)return h+'<div class="empty">Hali saqlangan matn yo‘q.</div>';if(!L.length)return h+'<div class="empty">Topilmadi.</div>';
 h+=`<div class="ov-lib">${L.map(x=>{const pc=x.pos&&x.text.length?Math.round(x.pos/x.text.length*100):0;return`<div class="ov-li${st.ui.lid==x.id?' on':''}"><div><b>${esc(x.title)}</b><small>${num(words(x.text))} so‘z · ≈ ${esc(durT(estimate(x.text,st.opt.rate)))}${pc?' · '+pc+' % o‘qilgan':''}</small></div><div class="ac"><button type="button" class="sm" data-a="lread" data-id="${x.id}">▶ O‘qish</button><button type="button" class="ghost sm" data-a="lopen" data-id="${x.id}">Ochish</button><button type="button" class="ghost sm" data-a="lren" data-id="${x.id}">Nomi</button><button type="button" class="ghost sm danger-t" data-a="ldel" data-id="${x.id}" aria-label="${esc(x.title)} — o‘chirish">O‘chirish</button></div><p>${esc(x.text.slice(0,160))}${x.text.length>160?'…':''}</p></div>`}).join('')}</div>`;return h}
const autoTitle=t=>{const w=String(t).trim().split(/\s+/).slice(0,6).join(' ');return(w.length>48?w.slice(0,48)+'…':w)||'Nomsiz matn'};
async function saveLib(){const t=st.text.trim();if(!t){toast('Saqlash uchun matn yo‘q');return}const ex=st.lib.find(x=>x.text==st.text);if(ex){ex.at=Date.now();save();toast('Bu matn allaqachon saqlangan: '+ex.title);return}
 const name=await promptBox('Matn nomi',autoTitle(t),'Masalan, 3-bob');if(name==null)return;const x={id:uid(),title:(name.trim()||autoTitle(t)).slice(0,80),text:st.text.slice(0,200000),pos:0,at:Date.now()};st.lib.push(x);st.ui.lid=x.id;if(st.lib.length>60)st.lib=st.lib.sort((a,b)=>b.at-a.at).slice(0,60);save();render();toast('Saqlandi: '+x.title)}

/* --- Diktovka --- */
function vDict(){const Rc=SRC();const d=st.dopt;
 let h=Rc?'':`<div class="ov-note bad"><b>Bu brauzer ovozni matnga aylantirishni qo‘llab-quvvatlamaydi.</b><p>Kompyuterda Chrome yoki Edge, telefonda Android’dagi Chrome’da oching. Safari (iOS 14.5+) qisman ishlaydi, Firefox hozircha qo‘llamaydi. Muqobil: telefon klaviaturasidagi mikrofon tugmasi bilan gapirib yozish.</p></div>`;
 h+=`<div class="row" style="margin-bottom:8px"><button type="button" class="ov-mic${R.on?' on':''}" data-a="mic" ${Rc?'':'disabled'} aria-pressed="${R.on}">${R.on?'■ To‘xtatish':'● Gapirishni boshlash'}</button><label class="f" for="ov-dl" style="flex:1 1 160px">Til<select id="ov-dl" data-f="dlang">${DLANGS.map(([k,t])=>`<option value="${k}"${d.lang==k?' selected':''}>${t} (${k})</option>`).join('')}</select></label></div>
 ${R.err?`<div class="ov-note bad" role="alert">${esc(R.err)}</div>`:''}
 <div class="ov-int" id="ov-int" aria-live="polite">${R.interim?esc(R.interim):R.on?'Tinglanmoqda… gapiring.':'Natija shu yerda paydo bo‘ladi.'}</div>
 <textarea class="ov-ta" id="ov-dict" data-f="dict" aria-label="Yozib olingan matn" placeholder="Aytilgan gaplar shu yerga yoziladi. Uni qo‘lda tahrirlash ham mumkin.">${esc(st.dict)}</textarea>
 <div class="ov-meta"><span>${num(words(st.dict))} so‘z</span><span>${num(st.dict.length)} belgi</span></div>
 <div class="row tight"><button type="button" class="ghost sm" data-a="dcopy" ${st.dict?'':'disabled'}>Nusxa</button><button type="button" class="ghost sm" data-a="dtoread" ${st.dict?'':'disabled'}>O‘qish matniga qo‘shish</button><button type="button" class="ghost sm" data-a="dlisten" ${st.dict&&canTTS()?'':'disabled'}>Tinglab ko‘rish</button><button type="button" class="ghost sm" data-a="dsave" ${st.dict?'':'disabled'}>Saqlash</button><button type="button" class="ghost sm danger-t" data-a="dclear" ${st.dict?'':'disabled'}>Tozalash</button></div>
 <div class="row" style="margin-top:6px"><label class="ck"><input type="checkbox" data-f="cmds"${d.cmds?' checked':''}> Tinish belgisi buyruqlari</label><label class="ck"><input type="checkbox" data-f="cap"${d.cap?' checked':''}> Gap boshini katta harf bilan</label><label class="ck"><input type="checkbox" data-f="fix"${d.fix?' checked':''}> o‘, g‘ va tutuq belgisini to‘g‘rilash</label></div>
 <h3>Ovozli buyruqlar</h3><div class="scroll"><table class="ov-cmd"><tr><th>Ayting</th><th>Natija</th></tr>${CMDS.map(([ph,v])=>`<tr><td>${esc(ph.filter(p=>/^[a-z‘ ]+$/.test(p)).slice(0,2).join(' / '))} <span class="muted tiny">· ${esc(ph.filter(p=>/[\u0400-\u04FF]/.test(p))[0]||'')}</span></td><td><b>${esc(v=='\n'?'yangi qator':v=='\n\n'?'yangi xatboshi':v.trim())}</b></td></tr>`).join('')}</table></div>
 <p class="muted tiny">Chrome’da nutqni aniqlash Google serverida bajariladi — internet va mikrofonga ruxsat kerak. O‘zbekcha aniqlash sifati brauzerga bog‘liq; ba’zan ruscha yoki inglizcha yaxshiroq ishlaydi.</p>`;return h}
function micStart(){const Rc=SRC();if(!Rc){toast('Brauzer ovozdan matnga aylantirishni qo‘llamaydi');return}R.err='';R.want=true;R.interim='';
 if(!R.rec){let r;try{r=new Rc()}catch(e){R.err='Nutqni aniqlashni ishga tushirib bo‘lmadi.';R.want=false;render();return}
  r.continuous=true;r.interimResults=true;r.maxAlternatives=1;
  r.onstart=()=>{R.on=true;render()};
  r.onresult=e=>{let inter='';for(let i=e.resultIndex;i<e.results.length;i++){const res=e.results[i];const tr=res[0]&&res[0].transcript||'';if(res.isFinal){st.dict=dictate(st.dict,tr,st.dopt);saveSoon()}else inter+=tr}
   R.interim=inter;const ta=$('ov-dict');if(ta&&st.ui.tab=='diktovka'&&ta.value!==st.dict)ta.value=st.dict;const ib=$('ov-int');if(ib)ib.textContent=inter||'Tinglanmoqda… gapiring.'};
  r.onerror=e=>{const er=e&&e.error;if(er=='no-speech'||er=='aborted')return;R.want=false;R.err=er=='not-allowed'||er=='service-not-allowed'?'Mikrofonga ruxsat berilmagan. Manzil satridagi qulf belgisini bosib, mikrofonga ruxsat bering.':er=='audio-capture'?'Mikrofon topilmadi yoki band.':er=='network'?'Internet aloqasi yo‘q — Chrome nutqni serverda aniqlaydi.':er=='language-not-supported'?'Bu til qo‘llab-quvvatlanmaydi — boshqa tilni tanlang.':'Xato: '+er;render()};
  r.onend=()=>{R.on=false;R.interim='';if(R.want&&shown){setTimeout(()=>{if(R.want&&R.rec)try{R.rec.start()}catch(e){}},250)}else render()};R.rec=r}
 R.rec.lang=st.dopt.lang;try{R.rec.start()}catch(e){}render()}
function micStop(){R.want=false;R.interim='';if(R.rec)try{R.rec.stop()}catch(e){}R.on=false;render()}

/* ---------- hodisalar ---------- */
async function onClick(e){const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 switch(a){
 case 'tab':setTab(b.dataset.tab);break;
 case 'play':togglePlay();break;
 case 'stop':stopAll(true);break;
 case 'prev':step(-1);break;case 'next':step(1);break;
 case 'jump':if(P.playing||P.paused)speakFrom(+b.dataset.i);break;
 case 'cursor':{const ta=$('ov-txt');if(!canTTS()||!st.text.trim())break;const s0=ta&&typeof ta.selectionStart=='number'?ta.selectionStart:0,e0=ta&&typeof ta.selectionEnd=='number'?ta.selectionEnd:0;
  if(e0>s0)prepare(s0,e0);else prepare(s0>=st.text.length?0:s0);if(!P.chunks.length){toast('O‘qiladigan matn yo‘q');break}speakFrom(0);break}
 case 'resume':if(canTTS()){prepare(st.ui.pos||0);if(P.chunks.length)speakFrom(0)}break;
 case 'paste':{let t='';try{t=await navigator.clipboard.readText()}catch(err){}if(!t){toast('Buferdan o‘qib bo‘lmadi — Ctrl+V bilan joylang');const ta=$('ov-txt');if(ta&&ta.focus)ta.focus();break}const sn=snap();stopAll();st.text=t.slice(0,200000);st.ui.pos=0;save();render();undoT('Matn joylandi',sn);break}
 case 'savelib':saveLib();break;
 case 'copytxt':copy(st.text);break;
 case 'cleartxt':{const sn=snap();stopAll();st.text='';st.ui.pos=0;save();render();undoT('Matn tozalandi',sn);break}
 case 'conv':{const sn=snap();stopAll();const v=b.dataset.v;const n=v=='c2l'?c2l(st.text):l2c(st.text);if(n==st.text){toast('O‘zgaradigan harf topilmadi');break}st.text=n;st.ui.pos=0;save();render();undoT(v=='c2l'?'Matn lotinga o‘girildi':'Matn kirillga o‘girildi',sn);break}
 case 'auto':{const sg=suggest(voices,st.text);if(!sg.v){toast('Mos ovoz topilmadi');break}st.opt.voice=vKey(sg.v);st.opt.conv='auto';st.ui.hideTip=true;save();render();toast('Tanlandi: '+sg.v.name);break}
 case 'hidetip':st.ui.hideTip=true;save();render();break;
 case 'resetv':st.opt=Object.assign(st.opt,{rate:1,pitch:1,vol:1,max:200,merge:false,hl:true,follow:true,keep:true,conv:'auto'});save();render();break;
 case 'reloadv':loadVoices();render();toast(voices.length+' ta ovoz');break;
 case 'pickv':st.opt.voice=b.dataset.k;save();render();toast('Ovoz tanlandi');break;
 case 'testv':{const v=voices.find(x=>vKey(x)==b.dataset.k);const s=SS();if(!v||!s)break;stopAll(true);try{const u=new SpeechSynthesisUtterance(lang2(v.lang)=='uz'||lang2(v.lang)=='tr'?SAMPLE.uz:lang2(v.lang)=='ru'?l2c(SAMPLE.uz):sampleOf(v.lang));u.voice=v;u.lang=v.lang;u.rate=+st.opt.rate||1;u.pitch=+st.opt.pitch;u.volume=+st.opt.vol;s.speak(u)}catch(err){toast('Sinab bo‘lmadi')}break}
 case 'lopen':case 'lread':{const x=st.lib.find(y=>y.id==b.dataset.id);if(!x)break;stopAll();st.text=x.text;st.ui.lid=x.id;st.ui.pos=x.pos||0;x.at=Date.now();st.ui.tab='oqish';save();render();if(a=='lread'&&canTTS()){prepare(st.ui.pos);if(P.chunks.length)speakFrom(0)}break}
 case 'lren':{const x=st.lib.find(y=>y.id==b.dataset.id);if(!x)break;const n=await promptBox('Yangi nom',x.title);if(n==null||!n.trim())break;x.title=n.trim().slice(0,80);save();render();break}
 case 'ldel':{const sn=snap();const x=st.lib.find(y=>y.id==b.dataset.id);st.lib=st.lib.filter(y=>y.id!=b.dataset.id);if(st.ui.lid==b.dataset.id)st.ui.lid='';save();render();undoT('“'+(x?x.title:'')+'” o‘chirildi',sn);break}
 case 'mic':if(R.on||R.want)micStop();else micStart();break;
 case 'dcopy':copy(st.dict);break;
 case 'dtoread':{const sn=snap();st.text=(st.text.trim()?st.text.replace(/\s+$/,'')+'\n\n':'')+st.dict.trim();st.ui.pos=0;save();undoT('O‘qish matniga qo‘shildi',sn);break}
 case 'dlisten':{const sn=st.text;st.text=st.dict;prepare(0);st.text=sn;if(P.chunks.length){speakFrom(0)}break}
 case 'dsave':{const o=st.text;st.text=st.dict;await saveLib();st.text=o;save();break}
 case 'dclear':{const sn=snap();st.dict='';save();render();undoT('Yozuv tozalandi',sn);break}
 }}
function onChange(e){const t=e.target,f=t.dataset&&t.dataset.f;if(!f)return;const o=st.opt;
 if(f=='voice'){o.voice=t.value;save();render();if(P.playing&&!P.paused)speakFrom(P.idx)}
 else if(f=='conv'){o.conv=t.value;save();render()}
 else if(f=='max'){o.max=+t.value||200;save();render()}
 else if(['hl','follow','merge','keep'].includes(f)){o[f]=!!t.checked;save();if(f=='merge')render();if(f=='keep'&&P.playing)startKA()}
 else if(f=='rate'||f=='pitch'||f=='vol'){if(P.playing&&!P.paused)speakFrom(P.idx)}
 else if(f=='dlang'){st.dopt.lang=t.value;save();if(R.on){micStop();setTimeout(micStart,300)}}
 else if(['cmds','cap','fix'].includes(f)){st.dopt[f]=!!t.checked;save()}}
function onInput(e){const t=e.target,f=t.dataset&&t.dataset.f;if(!f)return;const o=st.opt;
 if(f=='text'){st.text=String(t.value||'').slice(0,200000);st.ui.pos=0;saveSoon();const m=$('ov-meta');if(m)m.innerHTML=metaHtml().replace(/^<div[^>]*>|<\/div>$/g,'')}
 else if(f=='rate'){o.rate=+t.value||1;const x=$('ov-rv');if(x)x.textContent=num(o.rate,2)+'×';saveSoon();const m=$('ov-meta');if(m)m.innerHTML=metaHtml().replace(/^<div[^>]*>|<\/div>$/g,'')}
 else if(f=='pitch'){o.pitch=+t.value;const x=$('ov-pv');if(x)x.textContent=num(o.pitch,2);saveSoon()}
 else if(f=='vol'){o.vol=+t.value;const x=$('ov-vv');if(x)x.textContent=Math.round(o.vol*100)+' %';saveSoon()}
 else if(f=='dict'){st.dict=String(t.value||'');saveSoon()}
 else if(f=='q'){st.ui.q=t.value;const box=$('ov-body');if(box){const pos=t.selectionStart;render();const i=el.querySelector('[data-f="q"]');if(i&&i.focus){i.focus();try{i.setSelectionRange(pos,pos)}catch(_){}}}}}
function onKey(e){if(!shown||!el||el.hidden)return;if(document.querySelector('.modal'))return;const tg=e.target||{};const typing=/INPUT|TEXTAREA|SELECT/.test(tg.tagName||'')||tg.isContentEditable;if(typing||e.altKey||e.metaKey)return;
 if(e.ctrlKey){if(e.key=='Enter'){e.preventDefault();if(st.ui.tab!='oqish'){st.ui.tab='oqish';render()}togglePlay(true)}return}if(st.ui.tab!='oqish')return;
 if(e.key==' '||e.code=='Space'){if(/BUTTON|A/.test(tg.tagName||''))return;e.preventDefault();togglePlay()}
 else if(e.key=='Escape'){if(P.playing||P.paused){e.preventDefault();stopAll(true)}}
 else if(e.key=='ArrowRight'){if(P.playing||P.paused){e.preventDefault();step(1)}}
 else if(e.key=='ArrowLeft'){if(P.playing||P.paused){e.preventDefault();step(-1)}}
 else if(e.key==']'){e.preventDefault();setRate(st.opt.rate+0.1)}
 else if(e.key=='['){e.preventDefault();setRate(st.opt.rate-0.1)}}

FI.app(K,{
 init(sec){init(sec)},
 onShow(){if(!el)return;shown=true;st=load();loadVoices();if(!keyOn){document.addEventListener('keydown',onKey);keyOn=true}render()},
 onHide(){shown=false;if(keyOn){document.removeEventListener('keydown',onKey);keyOn=false}if(st&&(P.playing||P.paused))stopAll(true);else{P.utt=null;stopKA();try{const s=SS();s&&s.cancel()}catch(e){}}if(R.want||R.on)micStop();if(st)save()},
 summary(){const s=load();const n=s.lib.length;const t=s.text||'';return{value:n?n+' ta matn':'Tayyor',label:!canTTS()?'brauzer ovozni qo‘llamaydi':t.trim()?'joriy matn ≈ '+durT(estimate(t,s.opt.rate)):'saqlangan matnlar'}},
 _t:{sentences,splitLong,chunk,wordAt,words,estimate,durT,script,c2l,l2c,applyCmds,joinDict,dictate,fixApos,groupVoices,suggest,CMDS,seed,fix,lang2,P,R}
});
})();
