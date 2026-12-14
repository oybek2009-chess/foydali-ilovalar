/* ====== Dasturchi vositalari ====== */
(function(){'use strict';
const {S,$,$$,esc,num,debounce,toast,copy,pad,OYLAR,HK}=FI;
const K='dasturchi';
const TABS=[['json','JSON'],['b64','Base64'],['url','URL'],['hash','Hash'],['uuid','UUID va token'],['vaqt','Unix vaqt'],['regex','Regex'],['diff','Matn farqi'],['son','Son tizimlari'],['jwt','JWT']];
const TNAME=Object.fromEntries(TABS);
const PRIV={hash:1,jwt:1};/* maxfiy bo‘lishi mumkin — tarix sukut bo‘yicha saqlanmaydi */
const HMAX=8,HLEN=4000;

/* ================= baytlar, UTF-8, Base64 ================= */
function utf8enc(s){const o=[];s=String(s==null?'':s);
 for(let i=0;i<s.length;i++){let c=s.charCodeAt(i);
  if(c>=0xD800&&c<0xDC00&&i+1<s.length){const d=s.charCodeAt(i+1);if(d>=0xDC00&&d<0xE000){c=0x10000+((c-0xD800)<<10)+(d-0xDC00);i++}else c=0xFFFD}
  else if(c>=0xD800&&c<0xE000)c=0xFFFD;
  if(c<0x80)o.push(c);else if(c<0x800)o.push(0xC0|c>>6,0x80|c&63);else if(c<0x10000)o.push(0xE0|c>>12,0x80|c>>6&63,0x80|c&63);else o.push(0xF0|c>>18,0x80|c>>12&63,0x80|c>>6&63,0x80|c&63)}
 return o}
function utf8dec(b){let o='',bad=0;
 for(let i=0;i<b.length;){const c=b[i];let cp,n;
  if(c<0x80){cp=c;n=1}else if(c>=0xC2&&c<0xE0){cp=c&31;n=2}else if(c>=0xE0&&c<0xF0){cp=c&15;n=3}else if(c>=0xF0&&c<0xF5){cp=c&7;n=4}else{o+='�';bad++;i++;continue}
  if(i+n>b.length){o+='�';bad++;break}
  let ok=true;for(let k=1;k<n;k++){const x=b[i+k];if((x&0xC0)!=0x80){ok=false;break}cp=cp<<6|x&63}
  if(!ok||(n==3&&cp<0x800)||(n==4&&(cp<0x10000||cp>0x10FFFF))||(cp>=0xD800&&cp<=0xDFFF)){o+='�';bad++;i++;continue}
  o+=String.fromCodePoint(cp);i+=n}
 return{text:o,bad}}
const B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function b64enc(b,url){let o='',i=0;
 for(;i+2<b.length;i+=3){const n=b[i]<<16|b[i+1]<<8|b[i+2];o+=B64[n>>18&63]+B64[n>>12&63]+B64[n>>6&63]+B64[n&63]}
 const r=b.length-i;if(r==1){const n=b[i]<<16;o+=B64[n>>18&63]+B64[n>>12&63]+'=='}else if(r==2){const n=b[i]<<16|b[i+1]<<8;o+=B64[n>>18&63]+B64[n>>12&63]+B64[n>>6&63]+'='}
 return url?o.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''):o}
function b64dec(s){s=String(s==null?'':s).trim();const dm=/^data:[^,]*;base64,/i.exec(s);if(dm)s=s.slice(dm[0].length);
 s=s.replace(/\s+/g,'').replace(/-/g,'+').replace(/_/g,'/');
 const bad=s.replace(/=+$/,'').search(/[^A-Za-z0-9+/]/);if(bad>=0)throw new Error('Base64 da ruxsat etilmagan belgi: «'+s[bad]+'» ('+(bad+1)+'-o‘rinda)');
 s=s.replace(/=+$/,'');if(s.length%4==1)throw new Error('Base64 uzunligi noto‘g‘ri — oxiri kesilgan bo‘lishi mumkin');
 const out=[];let buf=0,bits=0;for(let i=0;i<s.length;i++){buf=((buf<<6)|B64.indexOf(s[i]))&0xffff;bits+=6;if(bits>=8){bits-=8;out.push(buf>>bits&255)}}
 return out}
const hex=b=>{let h='';for(let i=0;i<b.length;i++)h+=(b[i]&255).toString(16).padStart(2,'0');return h};

/* ================= Hash: MD5, SHA-1, SHA-256, CRC32 ================= */
function wordsOf(b,le){const n=b.length,nw=(((n+8)>>>6)+1)<<4,x=new Int32Array(nw);
 for(let i=0;i<n;i++)x[i>>2]|=b[i]<<(le?(i%4)*8:24-(i%4)*8);
 x[n>>2]|=0x80<<(le?(n%4)*8:24-(n%4)*8);
 const lo=(n*8)>>>0,hi=Math.floor(n/536870912);
 if(le){x[nw-2]=lo;x[nw-1]=hi}else{x[nw-1]=lo;x[nw-2]=hi}return x}
const rol=(x,n)=>(x<<n)|(x>>>(32-n)),ror=(x,n)=>(x>>>n)|(x<<(32-n));
const beBytes=H=>{const o=[];H.forEach(v=>o.push(v>>>24&255,v>>>16&255,v>>>8&255,v&255));return o};
const MK=[0xd76aa478,0xe8c7b756,0x242070db,0xc1bdceee,0xf57c0faf,0x4787c62a,0xa8304613,0xfd469501,0x698098d8,0x8b44f7af,0xffff5bb1,0x895cd7be,0x6b901122,0xfd987193,0xa679438e,0x49b40821,0xf61e2562,0xc040b340,0x265e5a51,0xe9b6c7aa,0xd62f105d,0x02441453,0xd8a1e681,0xe7d3fbc8,0x21e1cde6,0xc33707d6,0xf4d50d87,0x455a14ed,0xa9e3e905,0xfcefa3f8,0x676f02d9,0x8d2a4c8a,0xfffa3942,0x8771f681,0x6d9d6122,0xfde5380c,0xa4beea44,0x4bdecfa9,0xf6bb4b60,0xbebfbc70,0x289b7ec6,0xeaa127fa,0xd4ef3085,0x04881d05,0xd9d4d039,0xe6db99e5,0x1fa27cf8,0xc4ac5665,0xf4292244,0x432aff97,0xab9423a7,0xfc93a039,0x655b59c3,0x8f0ccc92,0xffeff47d,0x85845dd1,0x6fa87e4f,0xfe2ce6e0,0xa3014314,0x4e0811a1,0xf7537e82,0xbd3af235,0x2ad7d2bb,0xeb86d391];
const MR=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21];
function md5(b){const x=wordsOf(b,true);let a0=0x67452301,b0=0xefcdab89|0,c0=0x98badcfe|0,d0=0x10325476;
 for(let i=0;i<x.length;i+=16){let A=a0,B=b0,C=c0,D=d0;
  for(let j=0;j<64;j++){let F,g;const r=j>>4;
   if(r==0){F=(B&C)|(~B&D);g=j}else if(r==1){F=(D&B)|(~D&C);g=(5*j+1)&15}else if(r==2){F=B^C^D;g=(3*j+5)&15}else{F=C^(B|~D);g=(7*j)&15}
   const t=D;D=C;C=B;B=(B+rol((A+F+MK[j]+x[i+g])|0,MR[r*4+(j&3)]))|0;A=t}
  a0=(a0+A)|0;b0=(b0+B)|0;c0=(c0+C)|0;d0=(d0+D)|0}
 const o=[];[a0,b0,c0,d0].forEach(v=>o.push(v&255,v>>>8&255,v>>>16&255,v>>>24&255));return o}
function sha1(b){const x=wordsOf(b,false),w=new Int32Array(80);const H=[0x67452301,0xEFCDAB89|0,0x98BADCFE|0,0x10325476,0xC3D2E1F0|0];
 for(let i=0;i<x.length;i+=16){let[a,bb,c,d,e]=H;
  for(let j=0;j<80;j++){w[j]=j<16?x[i+j]:rol(w[j-3]^w[j-8]^w[j-14]^w[j-16],1);
   const f=j<20?(bb&c)|(~bb&d):j<40?bb^c^d:j<60?(bb&c)|(bb&d)|(c&d):bb^c^d,k=j<20?0x5A827999:j<40?0x6ED9EBA1:j<60?0x8F1BBCDC|0:0xCA62C1D6|0;
   const t=(rol(a,5)+f+e+k+w[j])|0;e=d;d=c;c=rol(bb,30);bb=a;a=t}
  H[0]=(H[0]+a)|0;H[1]=(H[1]+bb)|0;H[2]=(H[2]+c)|0;H[3]=(H[3]+d)|0;H[4]=(H[4]+e)|0}
 return beBytes(H)}
const K256=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2].map(v=>v|0);
function sha256(b){const x=wordsOf(b,false),w=new Int32Array(64);const H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19].map(v=>v|0);
 for(let i=0;i<x.length;i+=16){let[a,bb,c,d,e,f,g,h]=H;
  for(let j=0;j<64;j++){if(j<16)w[j]=x[i+j];else{const v1=w[j-15],v2=w[j-2];w[j]=(w[j-16]+(ror(v1,7)^ror(v1,18)^(v1>>>3))+w[j-7]+(ror(v2,17)^ror(v2,19)^(v2>>>10)))|0}
   const t1=(h+(ror(e,6)^ror(e,11)^ror(e,25))+((e&f)^(~e&g))+K256[j]+w[j])|0,t2=((ror(a,2)^ror(a,13)^ror(a,22))+((a&bb)^(a&c)^(bb&c)))|0;
   h=g;g=f;f=e;e=(d+t1)|0;d=c;c=bb;bb=a;a=(t1+t2)|0}
  H[0]=(H[0]+a)|0;H[1]=(H[1]+bb)|0;H[2]=(H[2]+c)|0;H[3]=(H[3]+d)|0;H[4]=(H[4]+e)|0;H[5]=(H[5]+f)|0;H[6]=(H[6]+g)|0;H[7]=(H[7]+h)|0}
 return beBytes(H)}
let CT=null;
function crc32(b){if(!CT){CT=new Int32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;CT[n]=c}}
 let c=-1;for(let i=0;i<b.length;i++)c=CT[(c^b[i])&255]^(c>>>8);return(c^-1)>>>0}
const ALGS=[['md5','MD5',0],['sha1','SHA-1','SHA-1'],['sha256','SHA-256','SHA-256'],['sha384','SHA-384','SHA-384'],['sha512','SHA-512','SHA-512'],['crc32','CRC32',0]];
const subtle=()=>{try{return typeof crypto!='undefined'&&crypto.subtle&&crypto.subtle.digest?crypto.subtle:null}catch(e){return null}};
async function hashAll(bytes){const r={};const u8=Uint8Array.from(bytes);const sb=subtle();
 r.md5=md5(u8);const c=crc32(u8);r.crc32=[c>>>24&255,c>>>16&255,c>>>8&255,c&255];
 for(const[k,,alg]of ALGS){if(!alg)continue;
  if(sb){try{r[k]=Array.from(new Uint8Array(await sb.digest(alg,u8)));continue}catch(e){}}
  r[k]=k=='sha1'?sha1(u8):k=='sha256'?sha256(u8):null}
 return r}
const fmtHash=(b,f)=>!b?'':f=='b64'?b64enc(b):f=='HEX'?hex(b).toUpperCase():hex(b);

/* ================= JSON ================= */
function posToLC(t,p){let l=1,c=1;for(let i=0;i<p&&i<t.length;i++){if(t[i]=='\n'){l++;c=1}else c++}return{line:l,col:c}}
function jsonCheck(t){t=String(t);let i=0;const n=t.length;
 const E=msg=>{const e=new Error(msg);e.pos=i;throw e};
 const ws=()=>{while(i<n){const c=t.charCodeAt(i);if(c==32||c==9||c==10||c==13||c==0xFEFF)i++;else break}};
 const str=()=>{i++;for(;;){if(i>=n)E('Qo‘shtirnoq yopilmagan');const c=t[i];if(c=='"'){i++;return}
  if(c=='\\'){const d=t[i+1];if(d=='u'){if(!/^[0-9a-fA-F]{4}$/.test(t.substr(i+2,4))){i++;E('\\u dan keyin 4 ta 16-lik raqam bo‘lishi kerak')}i+=6;continue}if('"\\/bfnrt'.indexOf(d)<0||d===undefined){i++;E('Noto‘g‘ri ekranlash belgisi')}i+=2;continue}
  if(t.charCodeAt(i)<0x20)E(t[i]=='\n'?'Qator ichida yangi qator bo‘lmaydi (\\n ishlating)':'Qator ichida boshqaruv belgisi');i++}};
 const NR=/-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
 const val=d=>{if(d>800)E('Ichma-ichlik juda chuqur');ws();if(i>=n)E('Matn kutilmaganda tugadi');const c=t[i];
  if(c=='{'){i++;ws();if(t[i]=='}'){i++;return}
   for(;;){ws();if(t[i]=="'")E('Kalitlar faqat qo‘shtirnoqda (") yoziladi');if(t[i]!='"')E(i>=n?'Matn kutilmaganda tugadi':'Kalit qo‘shtirnoq ichida bo‘lishi kerak');str();ws();if(t[i]!=':')E('":" belgisi kutilgan');i++;val(d+1);ws();
    if(t[i]==','){i++;ws();if(t[i]=='}')E('Oxirgi elementdan keyin ortiqcha vergul');continue}if(t[i]=='}'){i++;return}E(i>=n?'Matn kutilmaganda tugadi — "}" yetishmaydi':'"," yoki "}" kutilgan')}}
  if(c=='['){i++;ws();if(t[i]==']'){i++;return}
   for(;;){val(d+1);ws();if(t[i]==','){i++;ws();if(t[i]==']')E('Oxirgi elementdan keyin ortiqcha vergul');continue}if(t[i]==']'){i++;return}E(i>=n?'Matn kutilmaganda tugadi — "]" yetishmaydi':'"," yoki "]" kutilgan')}}
  if(c=='"')return str();
  if(c=="'")E('JSON da faqat qo‘shtirnoq (") ishlatiladi');
  if(c=='-'||(c>='0'&&c<='9')){NR.lastIndex=i;const m=NR.exec(t);if(!m||!m[0]||m[0]=='-')E('Noto‘g‘ri son');i+=m[0].length;if(/[0-9.]/.test(t[i]||''))E('Noto‘g‘ri son (boshida ortiqcha 0 yoki nuqta)');return}
  for(const w of['true','false','null'])if(t.startsWith(w,i)){i+=w.length;return}
  E('Kutilmagan belgi «'+c+'»')};
 try{ws();if(i>=n)E('Matn bo‘sh');val(0);ws();if(i<n)E('Qiymat tugagandan keyin ortiqcha belgi «'+t[i]+'»');return{ok:true}}
 catch(e){const p=e.pos==null?0:e.pos;const lc=posToLC(t,p);return{ok:false,msg:e.message,pos:p,line:lc.line,col:lc.col}}}
function jsonParse(t){const c=jsonCheck(t);if(!c.ok)return c;try{return{ok:true,v:JSON.parse(String(t).replace(/^﻿/,''))}}catch(e){return{ok:false,msg:e.message,pos:0,line:1,col:1}}}
function sortKeys(v){if(Array.isArray(v))return v.map(sortKeys);if(v&&typeof v=='object'){const o={};Object.keys(v).sort((a,b)=>a<b?-1:a>b?1:0).forEach(k=>o[k]=sortKeys(v[k]));return o}return v}
function jsonStats(v){let keys=0,nodes=0,depth=0;const walk=(x,d)=>{nodes++;if(d>depth)depth=d;if(Array.isArray(x))x.forEach(y=>walk(y,d+1));else if(x&&typeof x=='object'){const k=Object.keys(x);keys+=k.length;k.forEach(y=>walk(x[y],d+1))}};walk(v,0);return{keys,nodes,depth}}
/* oddiy tuzatish: izohlar, ortiqcha vergul, bittalik qo‘shtirnoq, qo‘shtirnoqsiz kalitlar */
function jsonRepair(t){t=String(t);let o='',i=0;const n=t.length;
 while(i<n){const c=t[i];
  if(c=='"'){let j=i+1;while(j<n&&t[j]!='"'){if(t[j]=='\\')j++;j++}o+=t.slice(i,j+1);i=j+1;continue}
  if(c=="'"){let j=i+1,s='';while(j<n&&t[j]!="'"){if(t[j]=='\\'&&t[j+1]=="'"){s+="'";j+=2;continue}if(t[j]=='"'){s+='\\"';j++;continue}s+=t[j];j++}o+='"'+s+'"';i=j+1;continue}
  if(c=='/'&&t[i+1]=='/'){while(i<n&&t[i]!='\n')i++;continue}
  if(c=='/'&&t[i+1]=='*'){const j=t.indexOf('*/',i+2);i=j<0?n:j+2;continue}
  if(c==','){let j=i+1;while(j<n&&/\s/.test(t[j]))j++;if(t[j]=='}'||t[j]==']'){i++;continue}}
  if(/[A-Za-z_$]/.test(c)){let j=i;while(j<n&&/[\w$]/.test(t[j]))j++;const w=t.slice(i,j);let k=j;while(k<n&&/\s/.test(t[k]))k++;
   if(t[k]==':'&&!/^(true|false|null)$/.test(w)){o+='"'+w+'"';i=j;continue}
   o+=w=='True'?'true':w=='False'?'false':w=='None'||w=='undefined'?'null':w;i=j;continue}
  o+=c;i++}
 return o}
function flat(o,pre,out){out=out||{};for(const k of Object.keys(o)){const v=o[k],key=pre?pre+'.'+k:k;if(v&&typeof v=='object'&&!Array.isArray(v)&&Object.keys(v).length)flat(v,key,out);else out[key]=v}return out}
const csvCell=(v,d)=>{if(v==null)return'';let s=typeof v=='object'?JSON.stringify(v):String(v);return(s.indexOf(d)>=0||/["\r\n]/.test(s)||/^\s|\s$/.test(s))?'"'+s.replace(/"/g,'""')+'"':s};
function jsonToCsv(v,d){d=d||',';let rows=Array.isArray(v)?v:[v];if(!rows.length)return'';
 rows=rows.map(r=>r&&typeof r=='object'&&!Array.isArray(r)?flat(r):{qiymat:r});
 const H=[];rows.forEach(r=>Object.keys(r).forEach(k=>{if(H.indexOf(k)<0)H.push(k)}));
 return[H.map(h=>csvCell(h,d)).join(d)].concat(rows.map(r=>H.map(h=>csvCell(r[h],d)).join(d))).join('\n')}
function csvParse(t,d){t=String(t).replace(/^﻿/,'');if(!d){const f=t.split('\n')[0];const c=[[',',(f.match(/,/g)||[]).length],[';',(f.match(/;/g)||[]).length],['\t',(f.match(/\t/g)||[]).length]].sort((a,b)=>b[1]-a[1]);d=c[0][1]?c[0][0]:','}
 const rows=[];let row=[],cell='',q=false;
 for(let i=0;i<t.length;i++){const c=t[i];
  if(q){if(c=='"'){if(t[i+1]=='"'){cell+='"';i++}else q=false}else cell+=c;continue}
  if(c=='"'&&cell===''){q=true;continue}
  if(c==d){row.push(cell);cell='';continue}
  if(c=='\r')continue;
  if(c=='\n'){row.push(cell);rows.push(row);row=[];cell='';continue}
  cell+=c}
 if(cell!==''||row.length){row.push(cell);rows.push(row)}
 return{rows:rows.filter(r=>r.length>1||r[0]!==''),d}}
function csvToJson(t,d,typed){const p=csvParse(t,d);if(!p.rows.length)return[];const H=p.rows[0].map((h,i)=>h.trim()||'ustun'+(i+1));
 const conv=s=>{if(!typed)return s;const x=s.trim();if(/^-?(0|[1-9]\d*)(\.\d+)?$/.test(x)&&x.length<16)return+x;if(x=='true')return true;if(x=='false')return false;if(x==''||x=='null')return null;return s};
 return p.rows.slice(1).map(r=>{const o={};H.forEach((h,i)=>o[h]=conv(r[i]==null?'':r[i]));return o})}
function treeHTML(v,maxN){let cnt=0;maxN=maxN||2500;
 const tp=x=>x===null?'null':Array.isArray(x)?'massiv':typeof x;
 const leaf=x=>{const t=tp(x);if(t=='string'){const s=x.length>200?x.slice(0,200)+'…':x;return`<span class="dv-ts">"${esc(s)}"</span>`}return`<span class="dv-t${t[0]}">${esc(String(x))}</span>`};
 const node=(k,x,d)=>{if(++cnt>maxN)return cnt==maxN+1?'<li class="muted small">… qolgan qismi ko‘rsatilmadi</li>':'';
  const key=k==null?'':`<span class="dv-tk">${esc(k)}</span>: `;
  if(x&&typeof x=='object'){const ks=Object.keys(x),arr=Array.isArray(x);
   return`<li><details${d<2?' open':''}><summary>${key}<span class="dv-tb">${arr?'['+ks.length+']':'{'+ks.length+'}'}</span></summary><ul>${ks.map(kk=>node(arr?kk:kk,x[kk],d+1)).join('')}</ul></details></li>`}
  return`<li>${key}${leaf(x)}</li>`};
 return`<ul class="dv-tree">${node(null,v,0)}</ul>`}

/* ================= URL ================= */
function parseUrl(s){s=String(s||'').trim();const m=/^(?:([a-zA-Z][a-zA-Z0-9+.-]*):)?(?:\/\/(?:([^:@\/?#]*)(?::([^@\/?#]*))?@)?(\[[^\]]*\]|[^:\/?#]*)(?::(\d*))?)?([^?#]*)(?:\?([^#]*))?(?:#(.*))?$/.exec(s);
 if(!m)return null;const dec=x=>{try{return decodeURIComponent(x.replace(/\+/g,' '))}catch(e){return x}};
 const q=m[7]!=null?m[7]:'';const params=q?q.split('&').filter(Boolean).map(p=>{const i=p.indexOf('=');return i<0?{k:dec(p),v:'',raw:p}:{k:dec(p.slice(0,i)),v:dec(p.slice(i+1)),raw:p}}):[];
 return{protocol:m[1]?m[1].toLowerCase():'',user:m[2]||'',pass:m[3]||'',host:m[4]||'',port:m[5]||'',path:m[6]||'',query:q,hash:m[8]||'',params}}
function urlCode(s,mode,plus){s=String(s==null?'':s);
 if(mode=='enc'){const r=encodeURIComponent(s);return plus?r.replace(/%20/g,'+'):r}
 if(mode=='uri')return encodeURI(s);
 if(mode=='all')return Array.from(utf8enc(s)).map(b=>'%'+b.toString(16).toUpperCase().padStart(2,'0')).join('');
 const x=plus?s.replace(/\+/g,' '):s;
 try{return decodeURIComponent(x)}catch(e){throw new Error('Noto‘g‘ri % ketma-ketligi — matn to‘liq kodlanmagan bo‘lishi mumkin')}}

/* ================= UUID va token ================= */
function rnd(n){const a=new Uint8Array(n);let ok=false;try{if(typeof crypto!='undefined'&&crypto.getRandomValues){crypto.getRandomValues(a);ok=true}}catch(e){}if(!ok)for(let i=0;i<n;i++)a[i]=Math.random()*256|0;return a}
const uFmt=h=>h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20,32);
function uuid4(r){const b=Uint8Array.from(r||rnd(16));b[6]=b[6]&15|0x40;b[8]=b[8]&63|0x80;return uFmt(hex(b))}
function uuid7(ms,r){const b=Uint8Array.from(r||rnd(16));let t=Math.floor(ms);for(let i=5;i>=0;i--){b[i]=t%256;t=Math.floor(t/256)}b[6]=b[6]&15|0x70;b[8]=b[8]&63|0x80;return uFmt(hex(b))}
function uuidInfo(s){const m=/^\s*(?:urn:uuid:)?\{?([0-9a-f]{8})-?([0-9a-f]{4})-?([0-9a-f]{4})-?([0-9a-f]{4})-?([0-9a-f]{12})\}?\s*$/i.exec(String(s||''));if(!m)return null;
 const h=m.slice(1).join('').toLowerCase(),v=parseInt(h[12],16),vr=parseInt(h[16],16);
 return{h,uuid:uFmt(h),v,nil:/^0+$/.test(h),max:/^f+$/.test(h),variant:vr<8?'NCS (eski)':vr<12?'RFC 9562 (standart)':vr<14?'Microsoft':'zaxira',ts:v==7?parseInt(h.slice(0,12),16):null}}
const ALPHA={hex:'0123456789abcdef',b62:'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',b64u:'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',dig:'0123456789',low:'abcdefghijklmnopqrstuvwxyz0123456789',nano:'useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict',safe:'23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'};
function token(len,alpha,rf){const a=Array.from(new Set(Array.from(String(alpha||'')))).slice(0,256);const n=a.length;if(n<2||len<1)return'';
 const mask=(2<<Math.floor(Math.log2(n-1)))-1;const out=[];let guard=0;
 while(out.length<len&&guard++<1000){const b=(rf||rnd)(Math.ceil(len*1.6*(mask+1)/n)+4);for(let i=0;i<b.length&&out.length<len;i++){const x=b[i]&mask;if(x<n)out.push(a[x])}}
 return out.join('')}
const entropy=(len,alpha)=>Math.round(len*Math.log2(Math.max(1,new Set(Array.from(String(alpha||''))).size))*10)/10;

/* ================= Vaqt ================= */
function tsDetect(str){const s=String(str==null?'':str).trim().replace(/[\s_]/g,'');
 if(/^-?\d+(\.\d+)?$/.test(s)){const L=s.replace('-','').split('.')[0].length,x=parseFloat(s);
  if(L<=11)return{unit:'s',ms:x*1000};if(L<=14)return{unit:'ms',ms:x};if(L<=17)return{unit:'µs',ms:x/1000};return{unit:'ns',ms:x/1e6}}
 if(!s)return null;const t=Date.parse(String(str).trim());return isNaN(t)?null:{unit:'sana',ms:t}}
function zoneParts(ms,tz){try{const f=new Intl.DateTimeFormat('en-GB',{timeZone:tz||undefined,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});const p={};
  f.formatToParts(new Date(ms)).forEach(x=>p[x.type]=x.value);const y=+p.year,mo=+p.month,d=+p.day,h=(+p.hour)%24,mi=+p.minute,s=+p.second;
  if([y,mo,d,h,mi,s].some(isNaN))return null;
  const off=Math.round((Date.UTC(y,mo-1,d,h,mi,s)-Math.floor(ms/1000)*1000)/60000);return{y,mo,d,h,mi,s,off,wd:new Date(Date.UTC(y,mo-1,d)).getUTCDay()}}catch(e){return null}}
const offStr=o=>'UTC'+(o<0?'−':'+')+pad(Math.floor(Math.abs(o)/60))+':'+pad(Math.abs(o)%60);
function rel(ms,now){const d=(ms-now)/1000,a=Math.abs(d);if(a<5)return'hozir';
 for(const[s,u]of[[31557600,'yil'],[2629800,'oy'],[86400,'kun'],[3600,'soat'],[60,'daqiqa'],[1,'soniya']])if(a>=s){const n=Math.floor(a/s);return d<0?n+' '+u+' oldin':n+' '+u+'dan keyin'}return'hozir'}
const ZONES=[['','Mahalliy (qurilma)'],['UTC','UTC'],['Asia/Tashkent','Toshkent'],['Europe/Moscow','Moskva'],['Asia/Almaty','Olmaota'],['Asia/Dubai','Dubay'],['Europe/Istanbul','Istanbul'],['Asia/Seoul','Seul'],['Asia/Shanghai','Pekin'],['Asia/Tokyo','Tokio'],['Asia/Kolkata','Dehli'],['Europe/London','London'],['Europe/Berlin','Berlin'],['America/New_York','Nyu-York'],['America/Los_Angeles','Los-Anjeles'],['Australia/Sydney','Sidney']];

/* ================= Regex (himoyalangan) ================= */
function runRegex(src,flags,text,opt){opt=opt||{};const max=opt.max||1000,budget=opt.ms||400,t0=Date.now();
 let re;try{re=new RegExp(src,flags.indexOf('g')>=0?flags:flags+'g')}catch(e){return{err:e.message}}
 const g=flags.indexOf('g')>=0,uni=flags.indexOf('u')>=0||flags.indexOf('v')>=0;const out=[];let m,cut=false,slow=false;
 while((m=re.exec(text))!==null){out.push({i:m.index,s:m[0],g:Array.prototype.slice.call(m,1).map(x=>x===undefined?null:x),n:m.groups?Object.assign({},m.groups):null});
  if(m[0]==='')re.lastIndex+=uni&&(text.codePointAt(re.lastIndex)||0)>0xffff?2:1;
  if(!g)break;if(out.length>=max){cut=true;break}if(Date.now()-t0>budget){slow=true;break}}
 let rep=null;if(opt.repl!=null&&!slow){try{rep=text.replace(new RegExp(src,flags),opt.repl)}catch(e){rep=null}}
 return{m:out,cut,slow,ms:Date.now()-t0,rep}}
function riskyRegex(src){src=String(src||'');
 if(/\((?:[^()\\]|\\.)*(?:[+*]|\{\d*,?\d*\})(?:[^()\\]|\\.)*\)\s*(?:[+*]|\{\d*,\})/.test(src))return'ichma-ich takrorlash, masalan (a+)+';
 if(/\((?:[^()\\]|\\.)*\|(?:[^()\\]|\\.)*\)\s*(?:[+*]|\{\d*,\})/.test(src))return'takrorlanuvchi muqobillar, masalan (a|aa)*';
 if(/\\[1-9]/.test(src))return'orqaga havola (\\1)';
 if(/(\.\*|\.\+).*(\.\*|\.\+).*(\.\*|\.\+)/.test(src))return'ketma-ket bir nechta .* / .+';
 return''}
const RX_SAMPLES=[['E-pochta','[\\w.+-]+@[\\w-]+\\.[\\w.-]+','gi'],['Telefon +998','\\+?998[\\s-]?\\(?(\\d{2})\\)?[\\s-]?(\\d{3})[\\s-]?(\\d{2})[\\s-]?(\\d{2})','g'],['Sana KK.OO.YYYY','(?<kun>\\d{2})\\.(?<oy>\\d{2})\\.(?<yil>\\d{4})','g'],['Butun son','-?\\d+','g'],['URL','https?:\\/\\/[^\\s]+','gi'],['Hex rang','#(?:[0-9a-f]{3}){1,2}\\b','gi'],['IPv4','\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b','g'],['Bo‘sh qatorlar','^\\s*$','gm']];

/* ================= Matn farqi (LCS) ================= */
function diffOps(a,b,o){o=o||{};const nz=s=>{if(o.ws)s=s.replace(/\s+/g,' ').trim();if(o.ic)s=s.toLowerCase();return s};
 const A=a.map(nz),B=b.map(nz);let p=0;while(p<A.length&&p<B.length&&A[p]===B[p])p++;
 let q=0;while(q<A.length-p&&q<B.length-p&&A[A.length-1-q]===B[B.length-1-q])q++;
 const n=A.length-p-q,m=B.length-p-q;if((n+1)*(m+1)>(o.max||4e6))return null;
 const W=m+1,L=new Uint32Array((n+1)*W);
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i*W+j]=A[p+i]===B[p+j]?L[(i+1)*W+j+1]+1:Math.max(L[(i+1)*W+j],L[i*W+j+1]);
 const ops=[];for(let k=0;k<p;k++)ops.push(['=',k,k]);
 let i=0,j=0;while(i<n||j<m){if(i<n&&j<m&&A[p+i]===B[p+j]){ops.push(['=',p+i,p+j]);i++;j++}
  else if(i<n&&(j>=m||L[(i+1)*W+j]>=L[i*W+j+1])){ops.push(['-',p+i,-1]);i++}else{ops.push(['+',-1,p+j]);j++}}
 for(let k=0;k<q;k++)ops.push(['=',A.length-q+k,B.length-q+k]);
 return ops}
const diffStat=ops=>({add:ops.filter(o=>o[0]=='+').length,del:ops.filter(o=>o[0]=='-').length,same:ops.filter(o=>o[0]=='=').length});
function unified(ops,a,b,ctx){ctx=ctx==null?3:ctx;const out=['--- A','+++ B'];const ch=[];ops.forEach((o,i)=>{if(o[0]!='=')ch.push(i)});if(!ch.length)return out.concat(['(farq yo‘q)']).join('\n');
 const hs=[];let s=Math.max(0,ch[0]-ctx),e=Math.min(ops.length-1,ch[0]+ctx);
 for(const c of ch.slice(1)){if(c-ctx<=e+1)e=Math.min(ops.length-1,c+ctx);else{hs.push([s,e]);s=Math.max(0,c-ctx);e=Math.min(ops.length-1,c+ctx)}}hs.push([s,e]);
 for(const[s0,e0]of hs){let aS=0,bS=0;for(let k=0;k<s0;k++){if(ops[k][1]>=0)aS++;if(ops[k][2]>=0)bS++}
  const seg=ops.slice(s0,e0+1),aC=seg.filter(o=>o[1]>=0).length,bC=seg.filter(o=>o[2]>=0).length;
  out.push('@@ -'+(aC?aS+1:aS)+','+aC+' +'+(bC?bS+1:bS)+','+bC+' @@');
  seg.forEach(o=>out.push(o[0]=='='?' '+a[o[1]]:o[0]=='-'?'-'+a[o[1]]:'+'+b[o[2]]))}
 return out.join('\n')}
function pairRows(ops){const rows=[];let k=0;
 while(k<ops.length){const o=ops[k];if(o[0]=='='){rows.push({t:'=',a:o[1],b:o[2]});k++;continue}
  const D=[],I=[];while(k<ops.length&&ops[k][0]!='='){if(ops[k][0]=='-')D.push(ops[k][1]);else I.push(ops[k][2]);k++}
  for(let x=0;x<Math.max(D.length,I.length);x++)rows.push({t:D[x]!=null&&I[x]!=null?'~':D[x]!=null?'-':'+',a:D[x]!=null?D[x]:-1,b:I[x]!=null?I[x]:-1})}
 return rows}
const tok=s=>String(s).match(/\s+|[\p{L}\p{N}_]+|[^\s\p{L}\p{N}_]/gu)||[];
function wordDiff(x,y){const A=tok(x),B=tok(y);const ops=diffOps(A,B,{max:250000});if(!ops)return[esc(x),esc(y)];let l='',r='';
 ops.forEach(o=>{if(o[0]=='='){l+=esc(A[o[1]]);r+=esc(B[o[2]])}else if(o[0]=='-')l+='<del>'+esc(A[o[1]])+'</del>';else r+='<ins>'+esc(B[o[2]])+'</ins>'});return[l,r]}

/* ================= Son tizimlari (BigInt) ================= */
const DIG='0123456789abcdefghijklmnopqrstuvwxyz';
function parseBig(str,base){let s=String(str==null?'':str).trim().toLowerCase().replace(/[\s_’‘,]/g,'');if(!s)return{err:'Son kiritilmagan'};
 let neg=false;if(s[0]=='-'||s[0]=='−'){neg=true;s=s.slice(1)}else if(s[0]=='+')s=s.slice(1);
 if(base==16&&s.startsWith('0x'))s=s.slice(2);else if(base==2&&s.startsWith('0b'))s=s.slice(2);else if(base==8&&s.startsWith('0o'))s=s.slice(2);
 if(!s)return{err:'Son kiritilmagan'};const B=BigInt(base);let v=BigInt(0);
 for(const c of s){const d=DIG.indexOf(c);if(d<0||d>=base)return{err:'«'+c+'» belgisi '+base+'-lik tizimda yo‘q'};v=v*B+BigInt(d)}
 return{v:neg?-v:v}}
function toBase(v,base){return v<0?'-'+(-v).toString(base):v.toString(base)}
function group(s,n,sep){const neg=s[0]=='-';if(neg)s=s.slice(1);let o='';for(let i=s.length;i>0;i-=n)o=s.slice(Math.max(0,i-n),i)+(o?sep+o:'');return(neg?'-':'')+o}
function bitLen(v){if(v<0)v=-v;return v.toString(2).length}
function twos(v,w){const W=BigInt(w),M=(BigInt(1)<<W);const minS=-(BigInt(1)<<(W-BigInt(1))),maxU=M-BigInt(1);if(v<minS||v>maxU)return null;const u=((v%M)+M)%M;const s=u>=(BigInt(1)<<(W-BigInt(1)))?u-M:u;return{u,s,hex:u.toString(16).padStart(w/4,'0'),bin:u.toString(2).padStart(w,'0')}}

/* ================= JWT ================= */
function jwtDecode(tk){const s=String(tk||'').trim().replace(/^Bearer\s+/i,'');const p=s.split('.');if(p.length<2||p.length>3)return{err:'JWT uch qismdan iborat bo‘lishi kerak: sarlavha.yuklama.imzo'};
 const part=(x,nm)=>{let b;try{b=b64dec(x)}catch(e){throw new Error(nm+': '+e.message)}const t=utf8dec(b).text;try{return JSON.parse(t)}catch(e){throw new Error(nm+' JSON emas')}};
 try{const h=part(p[0],'Sarlavha'),pl=part(p[1],'Yuklama');return{h,p:pl,sig:p[2]||'',parts:p}}catch(e){return{err:e.message}}}
const CLAIMS={iss:'Kim bergan (issuer)',sub:'Kimga tegishli (subject)',aud:'Kimga mo‘ljallangan (audience)',exp:'Amal qilish muddati (expires)',nbf:'Shu vaqtdan oldin yaroqsiz (not before)',iat:'Berilgan vaqt (issued at)',jti:'Token ID',name:'Ism',email:'E-pochta',role:'Rol',scope:'Ruxsatlar'};
function jwtStatus(p,nowS){if(!p||typeof p!='object')return'';if(typeof p.nbf=='number'&&nowS<p.nbf)return'hali';if(typeof p.exp=='number')return nowS>=p.exp?'eskirgan':'amalda';return'muddatsiz'}

/* ================= holat ================= */
const DEF=()=>({tab:'json',n:0,hist:{},ho:{hash:false,jwt:false},o:{ind:'2',sort:false,csvd:',',typed:true,b64url:false,b64m:'enc',urlm:'enc',plus:false,hf:'hex',ufmt:'std',uv:'4',ucnt:5,tlen:32,talpha:'b62',tcus:'',tz:'',rxf:'g',dws:false,dic:false,dview:'side',base:10,cbase:36}});
function load(){const s=S.get(K,null);const d=DEF();if(!s||typeof s!='object')return d;const o=Object.assign(d,s);o.o=Object.assign(DEF().o,s.o||{});o.hist=s.hist&&typeof s.hist=='object'?s.hist:{};o.ho=Object.assign({hash:false,jwt:false},s.ho||{});if(!TNAME[o.tab])o.tab='json';return o}
let st=null,el=null,vis=false,tick=null,worker=null,wTimer=null,fileHash=null;
const save=()=>S.set(K,st);
const IN={json:'',json2:'',b64:'',url:'',hash:'',uuid:'',vaqt:'',vaqtd:'',rx:'',rxt:'',rxr:'',da:'',db:'',son:'255',jwt:'',hcmp:''};
const histOn=t=>PRIV[t]?!!st.ho[t]:st.ho[t]!==false;
function pushHist(t,v){if(!histOn(t))return;v=String(v||'');if(!v.trim())return;v=v.slice(0,HLEN);const h=(st.hist[t]||[]).filter(x=>x!==v);h.unshift(v);st.hist[t]=h.slice(0,HMAX);save()}
const pushHistD=debounce((t,v)=>pushHist(t,v),1800);
const bump=()=>{st.n=(st.n||0)+1;saveD()};
const saveD=debounce(()=>save(),600);

/* ================= CSS ================= */
const CSS=`<style>
#dasturchi .dv-tabs{margin-bottom:14px;display:flex}
#dasturchi .dv-tabs button{padding:6px 11px}
#dasturchi textarea,#dasturchi .dv-mono,#dasturchi input.dv-mono{font-family:'Geist Mono',ui-monospace,monospace;font-size:14px}
#dasturchi textarea{min-height:150px;resize:vertical;tab-size:2;white-space:pre;overflow-wrap:normal;overflow:auto}
#dasturchi textarea.wrap{white-space:pre-wrap;overflow-wrap:anywhere}
#dasturchi textarea.sm{min-height:80px}
#dasturchi .dv-io{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}
#dasturchi .dv-io>div{min-width:0}
#dasturchi .dv-lab{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:14px;color:var(--mut);margin:0 0 4px}
#dasturchi .dv-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:10px 0}
#dasturchi .dv-bar select{width:auto;min-height:36px;padding:4px 8px;font-size:14px}
#dasturchi .dv-st{font-size:13px;color:var(--mut)}
#dasturchi .dv-ok{color:var(--ok);font-weight:600}
#dasturchi .dv-er{background:var(--accs);color:var(--acc2);border-radius:10px;padding:10px 12px;font-size:14px;overflow-wrap:anywhere}
#dasturchi .dv-er pre{margin:6px 0 0;white-space:pre;overflow:auto;font-size:13px}
#dasturchi .dv-out{background:var(--soft);border:1px solid var(--line);border-radius:10px;padding:10px 12px;font-family:'Geist Mono',ui-monospace,monospace;font-size:14px;white-space:pre-wrap;overflow-wrap:anywhere;min-height:44px;max-height:420px;overflow:auto}
#dasturchi .dv-kv{display:grid;grid-template-columns:minmax(90px,auto) minmax(0,1fr) auto;gap:4px 10px;align-items:center;font-size:14px}
#dasturchi .dv-kv>span:nth-child(3n+1){color:var(--mut)}
#dasturchi .dv-kv>span:nth-child(3n+2){font-family:'Geist Mono',ui-monospace,monospace;overflow-wrap:anywhere;min-width:0}
#dasturchi .dv-hist{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0 0}
#dasturchi .dv-hist .chip{max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:inline-block;font-family:'Geist Mono',ui-monospace,monospace;font-size:12px;line-height:24px}
#dasturchi .dv-tree,#dasturchi .dv-tree ul{list-style:none;margin:0;padding-left:16px;font-family:'Geist Mono',ui-monospace,monospace;font-size:13px}
#dasturchi .dv-tree{padding-left:0}
#dasturchi .dv-tree summary{min-height:26px;display:list-item;font-weight:500}
#dasturchi .dv-tree details{border:0;margin:0}
#dasturchi .dv-tree li{overflow-wrap:anywhere}
#dasturchi .dv-tk{color:var(--info)}#dasturchi .dv-ts{color:var(--ok)}#dasturchi .dv-tn{color:var(--c5)}#dasturchi .dv-tb{color:var(--mut)}#dasturchi .dv-tb,#dasturchi .dv-tbo{color:var(--warn)}
#dasturchi .dv-hl{background:var(--soft);border:1px solid var(--line);border-radius:10px;padding:10px 12px;font-family:'Geist Mono',ui-monospace,monospace;font-size:14px;white-space:pre-wrap;overflow-wrap:anywhere;max-height:320px;overflow:auto;line-height:1.7}
#dasturchi .dv-hl mark{background:color-mix(in srgb,var(--acc) 30%,transparent);color:inherit;border-radius:3px;padding:1px 0}
#dasturchi .dv-hl mark.b{background:color-mix(in srgb,var(--info) 30%,transparent)}
#dasturchi .dv-hl mark.z{display:inline-block;width:2px;padding:0;margin:0 -1px;background:var(--acc);height:1.1em;vertical-align:middle}
#dasturchi .dv-flags{display:flex;gap:4px;flex-wrap:wrap}
#dasturchi .dv-flags label{display:inline-flex;align-items:center;gap:4px;background:var(--soft);border-radius:8px;padding:4px 8px;font-size:13px;font-family:'Geist Mono',ui-monospace,monospace;cursor:pointer}
#dasturchi .dv-rx{display:flex;align-items:center;gap:6px}
#dasturchi .dv-rx>span{font-family:'Geist Mono',ui-monospace,monospace;color:var(--mut);font-size:18px}
#dasturchi .dv-rx input{flex:1 1 auto;min-width:0}
#dasturchi table.dv-t{font-size:13px}
#dasturchi table.dv-t td{font-family:'Geist Mono',ui-monospace,monospace;overflow-wrap:anywhere;vertical-align:top}
#dasturchi table.dv-t td.lbl{font-family:inherit;color:var(--mut);white-space:nowrap}
#dasturchi .dv-diff{width:100%;border-collapse:collapse;font-family:'Geist Mono',ui-monospace,monospace;font-size:13px;table-layout:fixed}
#dasturchi .dv-diff td{padding:2px 6px;border:0;vertical-align:top;white-space:pre-wrap;overflow-wrap:anywhere}
#dasturchi .dv-diff td.ln{width:3.2em;color:var(--mut);text-align:right;user-select:none;font-size:12px;padding-right:4px}
#dasturchi .dv-diff tr.d td.a,#dasturchi .dv-diff tr.c td.a,#dasturchi .dv-diff tr.u-d td{background:color-mix(in srgb,var(--bad) 13%,transparent)}
#dasturchi .dv-diff tr.i td.b,#dasturchi .dv-diff tr.c td.b,#dasturchi .dv-diff tr.u-i td{background:color-mix(in srgb,var(--ok) 13%,transparent)}
#dasturchi .dv-diff del{background:color-mix(in srgb,var(--bad) 35%,transparent);text-decoration:none;border-radius:2px}
#dasturchi .dv-diff ins{background:color-mix(in srgb,var(--ok) 35%,transparent);text-decoration:none;border-radius:2px}
#dasturchi .dv-diff td.sg{width:1.2em;color:var(--mut);padding:2px 2px}
#dasturchi .dv-bases{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}
#dasturchi .dv-bases>*{display:grid;grid-template-columns:110px minmax(0,1fr) auto;gap:8px;align-items:center;font-size:14px;color:var(--mut)}
#dasturchi .dv-bases input.bad{border-color:var(--bad)}
#dasturchi .dv-warn{border:1px solid var(--warn);border-radius:10px;padding:10px 12px;font-size:14px;background:color-mix(in srgb,var(--warn) 10%,transparent)}
#dasturchi .dv-jwt{font-family:'Geist Mono',ui-monospace,monospace;font-size:13px;overflow-wrap:anywhere;background:var(--soft);border-radius:10px;padding:10px 12px}
#dasturchi .dv-jwt i{font-style:normal}#dasturchi .dv-jwt .h{color:var(--bad)}#dasturchi .dv-jwt .p{color:var(--c5)}#dasturchi .dv-jwt .s{color:var(--info)}
#dasturchi .dv-clock{font:600 clamp(22px,5vw,34px)/1.2 'Geist Mono',ui-monospace,monospace;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
#dasturchi .dv-list{list-style:none;padding:0;margin:0;font-family:'Geist Mono',ui-monospace,monospace;font-size:14px}
#dasturchi .dv-list li{display:flex;align-items:center;gap:8px;justify-content:space-between;border-bottom:1px solid var(--line);padding:4px 0}
#dasturchi .dv-list li span{overflow-wrap:anywhere;min-width:0}
#dasturchi .dv-drop{border:2px dashed var(--line);border-radius:var(--r);padding:14px;text-align:center;color:var(--mut);font-size:14px}
#dasturchi .dv-drop.on{border-color:var(--acc);background:var(--accs)}
#dasturchi .dv-hash td.v{font-family:'Geist Mono',ui-monospace,monospace;overflow-wrap:anywhere;word-break:break-all;font-size:13px}
#dasturchi .dv-hash tr.ok td{background:color-mix(in srgb,var(--ok) 14%,transparent)}
@media(max-width:760px){#dasturchi .dv-io{grid-template-columns:minmax(0,1fr)}#dasturchi .dv-bases>*{grid-template-columns:minmax(0,1fr) auto}#dasturchi .dv-bases>*>span{grid-column:1/-1}}
@media(max-width:420px){#dasturchi .dv-kv{grid-template-columns:minmax(0,1fr) auto}#dasturchi .dv-kv>span:nth-child(3n+1){grid-column:1/-1}}
</style>`;

/* ================= umumiy UI bo‘laklari ================= */
const cpB=(id,lbl)=>`<button type="button" class="ghost sm" data-cp="${id}">${lbl||'Nusxa'}</button>`;
const cpV=(v,lbl)=>`<button type="button" class="ghost sm" data-cpv="${esc(v)}" aria-label="Nusxa olish">${lbl||'Nusxa'}</button>`;
const sel=(id,opts,v,lab)=>`<select id="${id}" data-o="${id}" aria-label="${esc(lab||'')}">${opts.map(([k,t])=>`<option value="${esc(k)}"${String(v)==String(k)?' selected':''}>${esc(t)}</option>`).join('')}</select>`;
function histBar(t){const h=st.hist[t]||[];const on=histOn(t);
 return`<div class="dv-hist"><span class="muted tiny">Tarix:</span>${on?(h.length?h.map((x,i)=>`<button type="button" class="chip" data-hist="${t}" data-hi="${i}" title="${esc(x.slice(0,300))}">${esc(x.replace(/\s+/g,' ').slice(0,40))}</button>`).join('')+`<button type="button" class="link tiny" data-a="hclr" data-t="${t}">tozalash</button>`:'<span class="muted tiny">bo‘sh</span>'):'<span class="muted tiny">o‘chirilgan</span>'}<label class="ck tiny" style="margin-left:auto;gap:6px;display:inline-flex;align-items:center"><input type="checkbox" data-ho="${t}" ${on?'checked':''}>saqlash${PRIV[t]?' (maxfiy bo‘lishi mumkin)':''}</label></div>`}
const errBox=(msg,t,pos)=>{let sn='';if(t!=null&&pos!=null){const lc=posToLC(t,pos);const line=String(t).split('\n')[lc.line-1]||'';const from=Math.max(0,lc.col-40);sn=`<pre>${esc(line.slice(from,from+80))}\n${' '.repeat(Math.max(0,lc.col-1-from))}^</pre>`}return`<div class="dv-er" role="alert">${esc(msg)}${sn}</div>`};

/* ================= JSON ================= */
function vJson(){const o=st.o;return`<div class="dv-io"><div><div class="dv-lab"><label for="dv-ji">Kirish (JSON yoki CSV)</label><span class="dv-st" id="dv-jis"></span></div><textarea id="dv-ji" data-in="json" spellcheck="false" placeholder='{"ism": "Ali", "yosh": 25}' aria-describedby="dv-jis">${esc(IN.json)}</textarea>${histBar('json')}</div>
 <div><div class="dv-lab"><span>Natija</span><span class="row tight">${cpB('dv-jo')}<button type="button" class="ghost sm" data-a="jswap" title="Natijani kirishga o‘tkazish">↑ Kirishga</button></span></div><textarea id="dv-jo" readonly spellcheck="false" aria-label="Natija">${esc(IN.json2)}</textarea></div></div>
 <div class="dv-bar"><button type="button" data-a="jfmt" title="Ctrl+Enter">Formatlash</button><button type="button" class="ghost" data-a="jmin">Siqish</button><button type="button" class="ghost" data-a="jval">Tekshirish</button><button type="button" class="ghost" data-a="jfix" title="Izohlar, ortiqcha vergul, bittalik qo‘shtirnoq">Tuzatishga urinish</button>
  <label class="dv-st">Chekinish ${sel('ind',[['2','2 bo‘shliq'],['4','4 bo‘shliq'],['t','Tab']],o.ind,'Chekinish')}</label><label class="ck tiny"><input type="checkbox" data-o="sort" ${o.sort?'checked':''}> Kalitlarni saralash</label></div>
 <div class="dv-bar"><button type="button" class="ghost sm" data-a="j2c">JSON → CSV</button><button type="button" class="ghost sm" data-a="c2j">CSV → JSON</button><label class="dv-st">Ajratgich ${sel('csvd',[[',','vergul ,'],[';','nuqtali vergul ;'],['\t','tab'],['auto','avto (CSV→JSON)']],o.csvd,'Ajratgich')}</label><label class="ck tiny"><input type="checkbox" data-o="typed" ${o.typed?'checked':''}> Son va true/false ni aniqlash</label><button type="button" class="ghost sm" data-a="jsmp">Namuna</button><button type="button" class="ghost sm" data-a="jclr">Tozalash</button></div>
 <div id="dv-jm"></div><h3 style="margin:16px 0 6px">Daraxt ko‘rinishi</h3><div id="dv-jt" class="dv-out" style="white-space:normal"></div>`}
function jOut(v){const ind=st.o.ind=='t'?'\t':+st.o.ind;return JSON.stringify(st.o.sort?sortKeys(v):v,null,ind)}
function jInfo(){const t=IN.json,s=$('dv-jis'),m=$('dv-jm'),tr=$('dv-jt');if(!m)return null;
 if(!t.trim()){if(s)s.textContent='';m.innerHTML='';if(tr)tr.innerHTML='<span class="muted small">JSON kiriting — tuzilma shu yerda ko‘rinadi.</span>';return null}
 const r=jsonParse(t);const bytes=utf8enc(t).length;
 if(!r.ok){if(s)s.innerHTML=`<span class="bad">✕ ${r.line}-qator, ${r.col}-ustun</span>`;m.innerHTML=errBox('Xato: '+r.line+'-qator, '+r.col+'-ustun — '+r.msg,t,r.pos);if(tr)tr.innerHTML='<span class="muted small">Xato tuzatilgach daraxt chiqadi.</span>';return null}
 const z=jsonStats(r.v);if(s)s.innerHTML=`<span class="dv-ok">✓ To‘g‘ri JSON</span> · ${num(bytes)} bayt · ${num(z.keys)} kalit · chuqurlik ${z.depth}`;m.innerHTML='';
 if(tr)tr.innerHTML=treeHTML(r.v);return r}
function jAct(a){const t=IN.json;const out=v=>{IN.json2=v;const o=$('dv-jo');if(o)o.value=v;bump();pushHist('json',t)};
 if(a=='jsmp'){IN.json='{"kompaniya":"Namuna MChJ","shahar":"Toshkent","xodimlar":[{"ism":"Ali","yosh":28,"faol":true},{"ism":"Malika","yosh":31,"faol":false,"telefon":null}],"manzil":{"ko‘cha":"Amir Temur","uy":7}}';const i=$('dv-ji');if(i)i.value=IN.json;jInfo();return}
 if(a=='jclr'){IN.json='';IN.json2='';render();return}
 if(a=='jswap'){if(!IN.json2)return;IN.json=IN.json2;IN.json2='';render();return}
 if(a=='jfix'){const f=jsonRepair(t);const r=jsonParse(f);if(r.ok){IN.json=jOut(r.v);const i=$('dv-ji');if(i)i.value=IN.json;jInfo();toast('Tuzatildi va formatlandi');bump()}else{IN.json=f;const i=$('dv-ji');if(i)i.value=f;jInfo();toast('To‘liq tuzatib bo‘lmadi — xato joyini ko‘ring')}return}
 if(a=='c2j'){if(!t.trim()){toast('CSV matnini kirish maydoniga joylang');return}const arr=csvToJson(t,st.o.csvd=='auto'?null:st.o.csvd,st.o.typed);out(jOut(arr));toast(arr.length+' ta qator JSON ga o‘girildi');return}
 const r=jInfo();if(!r){if(t.trim())toast('Avval JSON xatosini tuzating');return}
 if(a=='jfmt')out(jOut(r.v));else if(a=='jmin')out(JSON.stringify(st.o.sort?sortKeys(r.v):r.v));
 else if(a=='jval'){toast('JSON to‘g‘ri ✓');pushHist('json',t)}
 else if(a=='j2c'){const d=st.o.csvd=='auto'?',':st.o.csvd;out(jsonToCsv(r.v,d))}}

/* ================= Base64 ================= */
function vB64(){const o=st.o;return`<div class="seg" role="radiogroup" aria-label="Yo‘nalish" style="margin-bottom:10px">${[['enc','Matn → Base64'],['dec','Base64 → Matn']].map(([k,t])=>`<button type="button" role="radio" aria-checked="${o.b64m==k}" class="${o.b64m==k?'on':''}" data-b64m="${k}">${t}</button>`).join('')}</div>
 <div class="dv-io"><div><div class="dv-lab"><label for="dv-bi">${o.b64m=='enc'?'Matn (UTF-8)':'Base64 yoki data URL'}</label><span class="dv-st" id="dv-bis"></span></div><textarea id="dv-bi" class="wrap" data-in="b64" spellcheck="false">${esc(IN.b64)}</textarea>${histBar('b64')}</div>
 <div><div class="dv-lab"><span>Natija</span><span class="row tight">${cpB('dv-bo')}<button type="button" class="ghost sm" data-a="bswap">⇅ Almashtirish</button></span></div><textarea id="dv-bo" class="wrap" readonly aria-label="Natija"></textarea><div id="dv-bm"></div></div></div>
 <div class="dv-bar"><label class="ck tiny"><input type="checkbox" data-o="b64url" ${o.b64url?'checked':''}> URL uchun xavfsiz (- _ , = siz)</label></div>
 <h3 style="margin:16px 0 6px">Fayl → data URL / Base64</h3><div class="dv-drop" id="dv-bdrop">Faylni shu yerga tashlang yoki <label class="link" style="cursor:pointer;color:var(--acc2);font-weight:600">tanlang<input type="file" id="dv-bf" hidden></label> · ma’lumot qurilmadan chiqmaydi</div><div id="dv-bfo"></div>`}
function cB64(){const t=IN.b64,o=$('dv-bo'),m=$('dv-bm'),s=$('dv-bis');if(!o)return;if(m)m.innerHTML='';
 if(!t){o.value='';if(s)s.textContent='';return}
 if(st.o.b64m=='enc'){const b=utf8enc(t);const r=b64enc(b,st.o.b64url);o.value=r;if(s)s.textContent=num(t.length)+' belgi · '+num(b.length)+' bayt → '+num(r.length)+' belgi'}
 else{try{const b=b64dec(t);const d=utf8dec(b);o.value=d.text;if(s)s.textContent=num(b.length)+' bayt';if(m&&d.bad)m.innerHTML=`<div class="dv-warn" style="margin-top:8px">Natija to‘g‘ri UTF-8 matn emas (${d.bad} ta buzuq bayt) — bu ikkilik fayl bo‘lishi mumkin. 16-lik ko‘rinish: <span class="mono tiny">${esc(hex(b.slice(0,48)).replace(/(..)/g,'$1 '))}${b.length>48?'…':''}</span></div>`}
  catch(e){o.value='';if(m)m.innerHTML=errBox(e.message)}}}
function b64File(f){if(!f)return;if(f.size>15*1048576){toast('Fayl juda katta (15 MB gacha)');return}const r=new FileReader();r.onload=()=>{const u=String(r.result||'');const i=u.indexOf(',');const b=u.slice(i+1);const box=$('dv-bfo');
  if(box)box.innerHTML=`<div class="dv-kv" style="margin-top:10px"><span>Fayl</span><span>${esc(f.name)}</span><span></span><span>Turi</span><span>${esc(f.type||'noma’lum')}</span><span></span><span>Hajmi</span><span>${num(f.size)} bayt → ${num(b.length)} belgi</span><span></span></div>
  <div class="dv-lab" style="margin-top:10px"><span>Data URL</span>${cpB('dv-bfu')}</div><textarea id="dv-bfu" class="wrap sm" readonly aria-label="Data URL">${esc(u.length>400000?u.slice(0,400000)+'…':u)}</textarea>
  <div class="dv-lab" style="margin-top:8px"><span>Faqat Base64</span>${cpB('dv-bfb')}</div><textarea id="dv-bfb" class="wrap sm" readonly aria-label="Base64">${esc(b.length>400000?b.slice(0,400000)+'…':b)}</textarea>${u.length>400000?'<p class="muted tiny">Ko‘rinishda qisqartirildi; «Nusxa» to‘liq matnni oladi.</p>':''}`;
  fullFile={u,b};bump()};r.onerror=()=>toast('Faylni o‘qib bo‘lmadi');r.readAsDataURL(f)}
let fullFile=null;

/* ================= URL ================= */
function vUrl(){const o=st.o;return`<div class="seg" role="radiogroup" aria-label="Amal" style="margin-bottom:10px">${[['enc','Kodlash (komponent)'],['uri','Kodlash (to‘liq URL)'],['all','Hammasini %'],['dec','Ochish (decode)']].map(([k,t])=>`<button type="button" role="radio" aria-checked="${o.urlm==k}" class="${o.urlm==k?'on':''}" data-urlm="${k}">${t}</button>`).join('')}</div>
 <div class="dv-io"><div><div class="dv-lab"><label for="dv-ui">Kirish</label><label class="ck tiny"><input type="checkbox" data-o="plus" ${o.plus?'checked':''}> bo‘shliq = «+» (forma)</label></div><textarea id="dv-ui" class="wrap sm" data-in="url" spellcheck="false" placeholder="https://misol.uz/qidiruv?q=o‘zbek tili&sahifa=2#natija">${esc(IN.url)}</textarea>${histBar('url')}</div>
 <div><div class="dv-lab"><span>Natija</span><span class="row tight">${cpB('dv-uo')}<button type="button" class="ghost sm" data-a="uswap">⇅ Almashtirish</button></span></div><textarea id="dv-uo" class="wrap sm" readonly aria-label="Natija"></textarea><div id="dv-um"></div></div></div>
 <h3 style="margin:16px 0 6px">URL tarkibi</h3><div id="dv-up"></div>`}
function cUrl(){const t=IN.url,o=$('dv-uo'),m=$('dv-um'),p=$('dv-up');if(!o)return;if(m)m.innerHTML='';
 try{o.value=t?urlCode(t,st.o.urlm,st.o.plus):''}catch(e){o.value='';if(m)m.innerHTML=errBox(e.message)}
 if(!p)return;const u=t.trim()?parseUrl(t.trim()):null;
 if(!u||(!u.protocol&&!u.host&&!u.query)){p.innerHTML='<p class="muted small">To‘liq manzil kiriting (masalan, https://…) — bu yerda protokol, xost, yo‘l va parametrlar alohida ko‘rinadi.</p>';return}
 const rows=[['Protokol',u.protocol],['Foydalanuvchi',u.user],['Parol',u.pass?'•'.repeat(Math.min(8,u.pass.length)):''],['Xost',u.host],['Port',u.port||(u.protocol=='https'?'443 (sukut)':u.protocol=='http'?'80 (sukut)':'')],['Yo‘l',u.path],['So‘rov',u.query?'?'+u.query:''],['Xesh',u.hash?'#'+u.hash:'']].filter(r=>r[1]);
 p.innerHTML=`<div class="dv-kv">${rows.map(([k,v])=>`<span>${esc(k)}</span><span>${esc(v)}</span>${cpV(v)}`).join('')}</div>`+(u.params.length?`<h3 style="margin:14px 0 6px">So‘rov parametrlari (${u.params.length})</h3><div class="scroll"><table class="dv-t"><tr><th>#</th><th>Kalit</th><th>Qiymat (ochilgan)</th></tr>${u.params.map((x,i)=>`<tr><td class="lbl">${i+1}</td><td>${esc(x.k)}</td><td>${esc(x.v)||'<span class="muted">—</span>'}</td></tr>`).join('')}</table></div><div class="row tight" style="margin-top:8px"><button type="button" class="ghost sm" data-a="uqjson">Parametrlarni JSON sifatida nusxalash</button></div>`:'')}

/* ================= Hash ================= */
function vHash(){return`<div class="dv-lab"><label for="dv-hi">Matn (UTF-8)</label><span class="dv-st" id="dv-his"></span></div><textarea id="dv-hi" class="wrap sm" data-in="hash" spellcheck="false" placeholder="Xesh hisoblanadigan matn">${esc(IN.hash)}</textarea>${histBar('hash')}
 <div class="dv-bar"><label class="dv-st">Ko‘rinish ${sel('hf',[['hex','hex (kichik)'],['HEX','HEX (katta)'],['b64','Base64']],st.o.hf,'Ko‘rinish')}</label><div class="dv-drop" id="dv-hdrop" style="flex:1 1 220px;padding:8px">Fayl xeshi: tashlang yoki <label style="cursor:pointer;color:var(--acc2);font-weight:600">tanlang<input type="file" id="dv-hf" hidden></label></div></div>
 <div id="dv-hfi"></div>
 <label class="f" style="margin:8px 0">Solishtirish uchun kutilgan xesh (ixtiyoriy)<input id="dv-hc" class="dv-mono" data-in="hcmp" value="${esc(IN.hcmp)}" placeholder="masalan, yuklab olingan fayl sahifasidagi SHA-256" autocomplete="off" spellcheck="false"></label>
 <div class="scroll"><table class="dv-hash"><tbody id="dv-ho"></tbody></table></div><p class="muted tiny" id="dv-hn"></p>`}
let hashSeq=0;
async function cHash(bytes,label){const body=$('dv-ho');if(!body)return;const my=++hashSeq;
 const b=bytes||utf8enc(IN.hash);const s=$('dv-his');if(s&&!bytes)s.textContent=num(b.length)+' bayt';
 let r;try{r=await hashAll(b)}catch(e){r={}}if(my!=hashSeq)return;
 const cmp=String(IN.hcmp||'').trim().toLowerCase().replace(/\s+/g,'');let hit='';
 body.innerHTML=ALGS.map(([k,n])=>{const v=fmtHash(r[k],st.o.hf);const vs=[hex(r[k]||[]),b64enc(r[k]||[])].map(x=>x.toLowerCase());const ok=cmp&&r[k]&&vs.indexOf(cmp)>=0;if(ok)hit=n;
  return`<tr class="${ok?'ok':''}"><td class="lbl" style="white-space:nowrap;font-weight:600">${n}${ok?' ✓':''}</td><td class="v">${v?esc(v):'<span class="muted">bu brauzerda mavjud emas</span>'}</td><td>${v?cpV(v):''}</td></tr>`}).join('');
 const n=$('dv-hn');if(n)n.innerHTML=(label?'Fayl: <b>'+esc(label)+'</b> · ':'')+(cmp?(hit?`<span class="dv-ok">Mos keldi: ${hit}</span>`:'<span class="bad">Hech bir algoritm bilan mos kelmadi</span>'):'')+(subtle()?'':' SHA-384/512 uchun xavfsiz (https) sahifa kerak.')+' MD5 va SHA-1 parollar yoki imzolar uchun xavfsiz emas.'}
function hashFile(f){if(!f)return;if(f.size>200*1048576){toast('Fayl juda katta (200 MB gacha)');return}const r=new FileReader();r.onload=()=>{const b=new Uint8Array(r.result);fileHash={name:f.name,size:f.size,b};const i=$('dv-hfi');if(i)i.innerHTML=`<p class="small" style="margin:6px 0">Fayl: <b>${esc(f.name)}</b> · ${num(f.size)} bayt <button type="button" class="link" data-a="hfx">matnga qaytish</button></p>`;cHash(b,f.name);bump()};r.onerror=()=>toast('Faylni o‘qib bo‘lmadi');r.readAsArrayBuffer(f)}

/* ================= UUID / token ================= */
function vUuid(){const o=st.o;const al=o.talpha=='cus'?o.tcus:ALPHA[o.talpha]||ALPHA.b62;
 return`<div class="grid g2"><div class="box stack"><h3 style="margin:0">UUID</h3>
  <div class="row tight">${sel('uv',[['4','v4 — tasodifiy'],['7','v7 — vaqt tartibli']],o.uv,'Versiya')}${sel('ufmt',[['std','standart'],['up','KATTA HARF'],['nh','defissiz'],['br','{qavsli}'],['urn','urn:uuid:']],o.ufmt,'Ko‘rinish')}<label class="dv-st">Soni <input type="number" id="ucnt" data-o="ucnt" min="1" max="500" value="${o.ucnt}" style="width:84px;min-height:36px;padding:4px 8px" aria-label="Soni"></label></div>
  <div class="row tight"><button type="button" data-a="ugen">Yaratish</button>${cpB('dv-uuo','Hammasidan nusxa')}</div><ul class="dv-list" id="dv-uul"></ul><textarea id="dv-uuo" hidden aria-hidden="true"></textarea></div>
 <div class="box stack"><h3 style="margin:0">Tasodifiy token / nanoid</h3>
  <div class="row tight">${sel('talpha',[['b62','A–Z a–z 0–9'],['hex','hex (0–9 a–f)'],['b64u','Base64url'],['nano','nanoid alifbosi'],['safe','Chalkashmaydigan (0/O, 1/l yo‘q)'],['low','kichik harf + raqam'],['dig','faqat raqam'],['cus','o‘z alifbom']],o.talpha,'Alifbo')}<label class="dv-st">Uzunlik <input type="number" id="tlen" data-o="tlen" min="1" max="512" value="${o.tlen}" style="width:84px;min-height:36px;padding:4px 8px" aria-label="Uzunlik"></label></div>
  ${o.talpha=='cus'?`<input id="tcus" data-o="tcus" class="dv-mono" value="${esc(o.tcus)}" placeholder="Belgilar, masalan ABC123" aria-label="O‘z alifbom">`:''}
  <div class="row tight"><button type="button" data-a="tgen">Yaratish</button><button type="button" class="ghost sm" data-a="nano">nanoid (21)</button></div>
  <div class="dv-out" id="dv-tko" aria-live="polite"></div><div class="row between"><span class="dv-st" id="dv-tke">Entropiya: ≈ ${entropy(o.tlen,al)} bit</span>${cpB('dv-tko')}</div></div></div>
 <h3>UUID ni tekshirish</h3><input id="dv-uci" class="dv-mono" data-in="uuid" value="${esc(IN.uuid)}" placeholder="UUID joylang" autocomplete="off" spellcheck="false" aria-label="Tekshiriladigan UUID"><div id="dv-uci-o" style="margin-top:8px"></div>`}
function fmtU(u,f){return f=='up'?u.toUpperCase():f=='nh'?u.replace(/-/g,''):f=='br'?'{'+u+'}':f=='urn'?'urn:uuid:'+u:u}
function genU(auto){const o=st.o;const n=Math.max(1,Math.min(500,+o.ucnt||1));const now=Date.now();const a=[];for(let i=0;i<n;i++)a.push(fmtU(o.uv=='7'?uuid7(now):uuid4(),o.ufmt));
 const l=$('dv-uul');if(l)l.innerHTML=a.slice(0,100).map(x=>`<li><span>${esc(x)}</span>${cpV(x)}</li>`).join('')+(a.length>100?`<li class="muted">… yana ${a.length-100} ta («Hammasidan nusxa» bilan oling)</li>`:'');const t=$('dv-uuo');if(t)t.value=a.join('\n');if(!auto)bump()}
function genT(nano,auto){const o=st.o;const al=nano?ALPHA.b64u:o.talpha=='cus'?o.tcus:ALPHA[o.talpha]||ALPHA.b62;const len=nano?21:Math.max(1,Math.min(512,+o.tlen||32));const t=token(len,al);const b=$('dv-tko');
 if(b)b.textContent=t||'Alifboda kamida 2 xil belgi bo‘lsin';const e=$('dv-tke');if(e)e.textContent='Entropiya: ≈ '+entropy(len,al)+' bit'+(entropy(len,al)<64?' — qisqa, maxfiy kalit uchun kam':'');if(!auto)bump()}
function cUuidChk(){const box=$('dv-uci-o');if(!box)return;const v=IN.uuid;if(!v.trim()){box.innerHTML='';return}const i=uuidInfo(v);
 if(!i){box.innerHTML='<div class="dv-er">Bu UUID emas — 32 ta 16-lik raqam (8-4-4-4-12) bo‘lishi kerak.</div>';return}
 box.innerHTML=`<div class="dv-kv"><span>Holat</span><span class="dv-ok">To‘g‘ri UUID</span><span></span><span>Standart ko‘rinish</span><span>${esc(i.uuid)}</span>${cpV(i.uuid)}<span>Versiya</span><span>${i.nil?'Nil (hammasi 0)':i.max?'Max (hammasi F)':'v'+i.v+(i.v==4?' — tasodifiy':i.v==7?' — vaqt tartibli':i.v==1?' — vaqt va MAC':i.v==5?' — SHA-1 nom asosida':i.v==3?' — MD5 nom asosida':'')}</span><span></span><span>Variant</span><span>${esc(i.variant)}</span><span></span>${i.ts!=null?`<span>Vaqt (v7)</span><span>${esc(new Date(i.ts).toISOString())}</span><span></span>`:''}</div>`}

/* ================= Unix vaqt ================= */
function vVaqt(){return`<div class="box" style="margin-bottom:14px"><div class="row between"><div><div class="muted tiny">Hozirgi Unix vaqt (soniya)</div><div class="dv-clock" id="dv-now" aria-live="off"></div><div class="muted tiny mono" id="dv-nowms"></div></div><div class="row tight"><button type="button" class="ghost sm" data-a="vnow">Kirishga qo‘yish</button><button type="button" class="ghost sm" data-a="vcps">s nusxa</button><button type="button" class="ghost sm" data-a="vcpm">ms nusxa</button></div></div></div>
 <div class="grid g2"><div class="stack"><label class="f">Timestamp yoki sana matni (s, ms, µs, ns avtomatik)<input id="dv-vi" class="dv-mono" data-in="vaqt" value="${esc(IN.vaqt)}" placeholder="1700000000 yoki 2026-01-15T10:30:00Z" autocomplete="off" spellcheck="false"></label>${histBar('vaqt')}
  <label class="f">Vaqt mintaqasi${sel('tz',ZONES,st.o.tz,'Vaqt mintaqasi')}</label></div>
 <div class="stack"><label class="f">Sana va vaqt → timestamp<input type="datetime-local" step="1" id="dv-vd" data-in="vaqtd" value="${esc(IN.vaqtd)}"></label><div class="seg" role="radiogroup" aria-label="Kiritilgan sana mintaqasi">${[['l','Mahalliy'],['u','UTC']].map(([k,t])=>`<button type="button" role="radio" data-vdz="${k}" aria-checked="${(st.o.vdz||'l')==k}" class="${(st.o.vdz||'l')==k?'on':''}">${t}</button>`).join('')}</div><div id="dv-vdo"></div></div></div>
 <div id="dv-vo" style="margin-top:14px"></div>`}
function cNow(){const n=Date.now();const a=$('dv-now'),b=$('dv-nowms');if(a)a.textContent=String(Math.floor(n/1000));if(b)b.textContent=n+' ms'}
function cVaqt(){const box=$('dv-vo');if(!box)return;const v=IN.vaqt;if(!v.trim()){box.innerHTML='<p class="muted small">Timestamp kiriting: 10 xonali — soniya, 13 xonali — millisoniya.</p>';cVaqtD();return}
 const d=tsDetect(v);if(!d||!isFinite(d.ms)){box.innerHTML=errBox('Tushunarsiz qiymat — raqam (timestamp) yoki ISO sana kiriting');cVaqtD();return}
 const tz=st.o.tz;const p=zoneParts(d.ms,tz),u=zoneParts(d.ms,'UTC');if(!p||!u){box.innerHTML=errBox('Sana ruxsat etilgan chegaradan tashqarida');cVaqtD();return}
 const iso=new Date(d.ms).toISOString(),f=x=>x.y+'-'+pad(x.mo)+'-'+pad(x.d)+' '+pad(x.h)+':'+pad(x.mi)+':'+pad(x.s),lng=x=>x.d+'-'+OYLAR[x.mo-1]+' '+x.y+', '+HK[x.wd].toLowerCase();
 const s=Math.floor(d.ms/1000),zn=(ZONES.find(z=>z[0]==tz)||['',tz])[1];
 const rows=[['Aniqlangan birlik',{s:'soniya',ms:'millisoniya',µs:'mikrosoniya',ns:'nanosoniya',sana:'sana matni'}[d.unit]],[zn+' ('+offStr(p.off)+')',f(p)],['O‘qilishi',lng(p)],['UTC',f(u)],['ISO 8601',iso],['Nisbiy',rel(d.ms,Date.now())],['Soniya',String(s)],['Millisoniya',String(Math.round(d.ms))],['Yil kuni',String(Math.floor((Date.UTC(p.y,p.mo-1,p.d)-Date.UTC(p.y,0,1))/864e5)+1)]];
 box.innerHTML=`<div class="dv-kv">${rows.map(([k,x])=>`<span>${esc(k)}</span><span>${esc(x)}</span>${k=='Aniqlangan birlik'||k=='Nisbiy'||k=='O‘qilishi'?'<span></span>':cpV(x)}`).join('')}</div>`;cVaqtD()}
function cVaqtD(){const box=$('dv-vdo');if(!box)return;const v=IN.vaqtd;if(!v){box.innerHTML='';return}const m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?/.exec(v);if(!m){box.innerHTML='';return}
 const a=m.slice(1).map(x=>+x||0);const ms=(st.o.vdz||'l')=='u'?Date.UTC(a[0],a[1]-1,a[2],a[3],a[4],a[5]):new Date(a[0],a[1]-1,a[2],a[3],a[4],a[5]).getTime();
 box.innerHTML=`<div class="dv-kv" style="margin-top:8px"><span>Soniya</span><span>${Math.floor(ms/1000)}</span>${cpV(String(Math.floor(ms/1000)))}<span>Millisoniya</span><span>${ms}</span>${cpV(String(ms))}<span>ISO</span><span>${esc(new Date(ms).toISOString())}</span>${cpV(new Date(ms).toISOString())}</div>`}

/* ================= Regex ================= */
function vRegex(){const f=st.o.rxf||'';return`<label class="f" for="dv-rx">Ifoda</label><div class="dv-rx"><span>/</span><input id="dv-rx" class="dv-mono" data-in="rx" value="${esc(IN.rx)}" placeholder="(\\d{2})\\.(\\d{2})\\.(\\d{4})" autocomplete="off" spellcheck="false" aria-label="Muntazam ifoda"><span>/${esc(f)}</span></div>
 <div class="dv-bar"><div class="dv-flags" role="group" aria-label="Bayroqlar">${[['g','hammasi'],['i','katta-kichik farqsiz'],['m','ko‘p qatorli'],['s','nuqta = yangi qator'],['u','Unicode'],['y','yopishqoq']].map(([k,t])=>`<label title="${t}"><input type="checkbox" data-rxf="${k}" ${f.indexOf(k)>=0?'checked':''}>${k} <span class="muted" style="font-family:Geist,sans-serif">${t}</span></label>`).join('')}</div></div>
 <div class="dv-bar"><span class="muted tiny">Namunalar:</span>${RX_SAMPLES.map((x,i)=>`<button type="button" class="chip" data-rxs="${i}">${esc(x[0])}</button>`).join('')}</div>${histBar('regex')}
 <div class="dv-io" style="margin-top:10px"><div><div class="dv-lab"><label for="dv-rt">Sinov matni</label><span class="dv-st" id="dv-rs"></span></div><textarea id="dv-rt" class="wrap" data-in="rxt" spellcheck="false" placeholder="Matnni shu yerga joylang">${esc(IN.rxt)}</textarea></div>
 <div><div class="dv-lab"><span>Topilganlar</span></div><div class="dv-hl" id="dv-rh" aria-live="polite"></div></div></div>
 <div id="dv-rm"></div>
 <h3 style="margin:16px 0 6px">Guruhlar</h3><div class="scroll" id="dv-rg"></div>
 <h3 style="margin:16px 0 6px">Almashtirish</h3><input id="dv-rr" class="dv-mono" data-in="rxr" value="${esc(IN.rxr)}" placeholder="$3-$2-$1 yoki $<yil>" autocomplete="off" spellcheck="false" aria-label="Almashtirish shabloni">
 <div class="dv-lab" style="margin-top:8px"><span>Natija</span>${cpB('dv-rro')}</div><div class="dv-out" id="dv-rro"></div>
 <p class="muted tiny">Himoya: ifoda alohida oqimda (Worker) 1,5 soniya chegarasi bilan ishlaydi; 1000 ta moslikdan keyin to‘xtaydi.</p>`}
function stopWorker(){if(worker){try{worker.terminate()}catch(e){}worker=null}if(wTimer){clearTimeout(wTimer);wTimer=null}}
function mkWorker(){try{if(typeof Worker=='undefined'||typeof Blob=='undefined')return null;const code='var runRegex='+runRegex.toString()+';onmessage=function(e){var d=e.data;postMessage(runRegex(d.src,d.flags,d.text,{max:1000,ms:1200,repl:d.repl}))}';
 const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));const w=new Worker(url);setTimeout(()=>URL.revokeObjectURL(url),5000);return w}catch(e){return null}}
const cRegex=debounce(cRegexNow,200);
function cRegexNow(){const h=$('dv-rh');if(!h)return;const src=IN.rx,text=IN.rxt,flags=st.o.rxf||'',repl=IN.rxr;stopWorker();
 const m=$('dv-rm');if(m)m.innerHTML='';
 if(!src){h.innerHTML=text?esc(text):'<span class="muted">Ifoda va matn kiriting</span>';$('dv-rg').innerHTML='';$('dv-rro').textContent='';$('dv-rs').textContent='';return}
 try{new RegExp(src,flags)}catch(e){h.innerHTML=esc(text);if(m)m.innerHTML=errBox('Ifodada xato: '+e.message);$('dv-rg').innerHTML='';$('dv-rro').textContent='';return}
 if(text.length>200000){if(m)m.innerHTML=errBox('Matn juda uzun (200 000 belgigacha)');return}
 const risk=riskyRegex(src);const done=r=>{stopWorker();showRx(r,text,risk)};
 const w=mkWorker();
 if(w){worker=w;$('dv-rs').textContent='hisoblanmoqda…';w.onmessage=e=>done(e.data);w.onerror=()=>{stopWorker();fallback()};wTimer=setTimeout(()=>{stopWorker();done({timeout:true,m:[]})},1500);w.postMessage({src,flags,text,repl});return}
 fallback();
 function fallback(){if(risk&&text.length>300){done({blocked:true,m:[]});return}done(runRegex(src,flags,text.slice(0,50000),{max:1000,ms:300,repl}))}}
function showRx(r,text,risk){const h=$('dv-rh'),m=$('dv-rm'),g=$('dv-rg'),o=$('dv-rro'),s=$('dv-rs');if(!h)return;
 if(r.err){h.innerHTML=esc(text);if(m)m.innerHTML=errBox('Ifodada xato: '+r.err);return}
 if(r.timeout||r.blocked){h.innerHTML=esc(text);if(m)m.innerHTML=errBox(r.timeout?'Ifoda juda uzoq ishladi va to‘xtatildi — halokatli qaytish (catastrophic backtracking) ehtimoli'+(risk?': '+risk:'')+'. Ifodani soddalashtiring.':'Xavfli ifoda ('+risk+') — bu brauzerda alohida oqim yo‘q, shuning uchun uzun matnda ishga tushirilmadi.');if(g)g.innerHTML='';if(o)o.textContent='';if(s)s.textContent='';return}
 let out='',last=0;const M=r.m||[];
 M.slice(0,800).forEach((x,k)=>{if(x.i<last)return;out+=esc(text.slice(last,x.i));out+=x.s===''?'<mark class="z" title="bo‘sh moslik"></mark>':`<mark class="${k%2?'b':''}" title="#${k+1} · ${x.i}-o‘rin">${esc(x.s)}</mark>`;last=x.i+x.s.length});
 out+=esc(text.slice(last));h.innerHTML=out||'<span class="muted">Matn bo‘sh</span>';
 if(s)s.textContent=M.length?M.length+(r.cut?'+':'')+' ta moslik · '+r.ms+' ms':'moslik yo‘q';
 if(m&&(r.cut||r.slow||risk))m.innerHTML=`<div class="dv-warn" style="margin-top:8px">${r.cut?'1000 tadan ortiq moslik — birinchi 1000 tasi ko‘rsatildi. ':''}${r.slow?'Vaqt chegarasi tufayli qidiruv to‘xtatildi. ':''}${risk?'Ehtiyot bo‘ling: '+esc(risk)+' — uzun matnda sekinlashishi mumkin.':''}</div>`;
 if(g){const ng=M.length?Math.max(...M.map(x=>x.g.length)):0;const names=M.length&&M[0].n?Object.keys(M[0].n):[];
  g.innerHTML=M.length?`<table class="dv-t"><tr><th>#</th><th>O‘rin</th><th>Moslik</th>${Array.from({length:ng},(_,i)=>`<th>$${i+1}</th>`).join('')}${names.map(n=>`<th>&lt;${esc(n)}&gt;</th>`).join('')}</tr>${M.slice(0,200).map((x,k)=>`<tr><td class="lbl">${k+1}</td><td class="lbl">${x.i}</td><td>${x.s===''?'<span class="muted">(bo‘sh)</span>':esc(x.s)}</td>${Array.from({length:ng},(_,i)=>`<td>${x.g[i]==null?'<span class="muted">—</span>':esc(x.g[i])}</td>`).join('')}${names.map(n=>`<td>${x.n&&x.n[n]!=null?esc(x.n[n]):'<span class="muted">—</span>'}</td>`).join('')}</tr>`).join('')}</table>${M.length>200?'<p class="muted tiny">Birinchi 200 ta qator ko‘rsatildi.</p>':''}`:'<p class="muted small">Moslik topilmadi.</p>'}
 if(o)o.textContent=IN.rxr===''?'':(r.rep==null?'':r.rep)}

/* ================= Diff ================= */
function vDiff(){const o=st.o;return`<div class="dv-io"><div><div class="dv-lab"><label for="dv-da">A — asl matn</label><span class="dv-st" id="dv-das"></span></div><textarea id="dv-da" data-in="da" spellcheck="false">${esc(IN.da)}</textarea></div><div><div class="dv-lab"><label for="dv-db">B — yangi matn</label><span class="dv-st" id="dv-dbs"></span></div><textarea id="dv-db" data-in="db" spellcheck="false">${esc(IN.db)}</textarea></div></div>${histBar('diff')}
 <div class="dv-bar"><div class="seg" role="radiogroup" aria-label="Ko‘rinish">${[['side','Yonma-yon'],['uni','Birlashgan']].map(([k,t])=>`<button type="button" role="radio" aria-checked="${o.dview==k}" class="${o.dview==k?'on':''}" data-dview="${k}">${t}</button>`).join('')}</div>
  <label class="ck tiny"><input type="checkbox" data-o="dws" ${o.dws?'checked':''}> Bo‘shliqlarga e’tibor bermaslik</label><label class="ck tiny"><input type="checkbox" data-o="dic" ${o.dic?'checked':''}> Katta-kichik harf farqsiz</label>
  <button type="button" class="ghost sm" data-a="dswap">⇄ A ↔ B</button><button type="button" class="ghost sm" data-a="dsmp">Namuna</button><button type="button" class="ghost sm" data-a="dpatch">Patch nusxasi</button></div>
 <div id="dv-dst" class="row tight" style="margin:6px 0"></div><div class="scroll" id="dv-do"></div>`}
const splitL=t=>t===''?[]:String(t).replace(/\r\n?/g,'\n').split('\n');
let lastDiff=null;
const cDiff=debounce(cDiffNow,250);
function cDiffNow(){const box=$('dv-do');if(!box)return;const a=splitL(IN.da),b=splitL(IN.db);
 const sa=$('dv-das'),sb=$('dv-dbs');if(sa)sa.textContent=a.length+' qator';if(sb)sb.textContent=b.length+' qator';
 if(!a.length&&!b.length){box.innerHTML='<p class="muted small">Ikkala maydonga matn joylang — farqlar qatorma-qator ko‘rsatiladi.</p>';$('dv-dst').innerHTML='';lastDiff=null;return}
 const ops=diffOps(a,b,{ws:st.o.dws,ic:st.o.dic});if(!ops){box.innerHTML=errBox('Matnlar juda katta va juda ko‘p farq qiladi — qismlarga bo‘lib solishtiring');lastDiff=null;return}
 lastDiff={ops,a,b};const z=diffStat(ops);
 $('dv-dst').innerHTML=`<span class="tag" style="color:var(--ok)">+${z.add} qo‘shilgan</span><span class="tag" style="color:var(--bad)">−${z.del} o‘chirilgan</span><span class="tag">${z.same} bir xil</span>${!z.add&&!z.del?'<span class="dv-ok">Matnlar bir xil</span>':''}`;
 if(st.o.dview=='uni'){box.innerHTML=`<table class="dv-diff"><tbody>${ops.slice(0,5000).map(o=>`<tr class="${o[0]=='-'?'u-d':o[0]=='+'?'u-i':''}"><td class="ln">${o[1]>=0?o[1]+1:''}</td><td class="ln">${o[2]>=0?o[2]+1:''}</td><td class="sg">${o[0]=='='?'':o[0]=='-'?'−':'+'}</td><td>${esc(o[0]=='+'?b[o[2]]:a[o[1]])}</td></tr>`).join('')}</tbody></table>`;return}
 const rows=pairRows(ops);
 box.innerHTML=`<table class="dv-diff"><tbody>${rows.slice(0,5000).map(r=>{let L=r.a>=0?esc(a[r.a]):'',R=r.b>=0?esc(b[r.b]):'';if(r.t=='~'&&a[r.a].length+b[r.b].length<4000){const w=wordDiff(a[r.a],b[r.b]);L=w[0];R=w[1]}
  return`<tr class="${r.t=='~'?'c':r.t=='-'?'d':r.t=='+'?'i':''}"><td class="ln">${r.a>=0?r.a+1:''}</td><td class="a">${L}</td><td class="ln">${r.b>=0?r.b+1:''}</td><td class="b">${R}</td></tr>`}).join('')}</tbody></table>`}

/* ================= Son tizimlari ================= */
const BASES=[[2,'Ikkilik (2)'],[8,'Sakkizlik (8)'],[10,'O‘nlik (10)'],[16,'O‘n oltilik (16)'],[36,'36-lik']];
function vSon(){return`<p class="muted small" style="margin-top:0">Istalgan maydonga yozing — qolganlari darhol hisoblanadi. Juda katta sonlar ham aniq (BigInt). Old qo‘shimchalar 0x, 0b, 0o va bo‘shliq/pastki chiziq qabul qilinadi.</p>
 <div class="dv-bases">${BASES.map(([b,t])=>`<label><span>${t}</span><input class="dv-mono" id="dv-n${b}" data-base="${b}" autocomplete="off" spellcheck="false" inputmode="${b==10?'numeric':'text'}" aria-label="${t}">${cpB('dv-n'+b)}</label>`).join('')}
 <div><span style="font-size:14px;color:var(--mut)">Boshqa asos: <input type="number" min="2" max="36" id="dv-cb" data-o="cbase" value="${st.o.cbase}" style="width:70px;min-height:36px;padding:4px 6px" aria-label="Asos 2 dan 36 gacha"></span><input class="dv-mono" id="dv-nc" data-base="c" autocomplete="off" spellcheck="false" aria-label="Boshqa asos">${cpB('dv-nc')}</div></div>
 <div id="dv-nm" style="margin-top:8px"></div>${histBar('son')}<div id="dv-ni" style="margin-top:12px"></div>`}
function cSon(from){const src=from==null?st.o.base:from;const cb=Math.max(2,Math.min(36,+st.o.cbase||36));const b=src=='c'?cb:+src;const r=parseBig(IN.son,b);const m=$('dv-nm'),info=$('dv-ni');
 $$('#dasturchi .dv-bases input[data-base]').forEach(i=>i.classList.remove('bad'));
 if(r.err){if(IN.son.trim()){if(m)m.innerHTML=errBox(r.err);const i=$(src=='c'?'dv-nc':'dv-n'+src);if(i&&i.classList)i.classList.add('bad')}else{if(m)m.innerHTML='';BASES.forEach(([x])=>{if(String(x)!=String(src)){const i=$('dv-n'+x);if(i)i.value=''}});if(info)info.innerHTML=''}return}
 if(m)m.innerHTML='';const v=r.v;
 BASES.forEach(([x])=>{if(String(x)===String(src))return;const i=$('dv-n'+x);if(i)i.value=x==2?group(toBase(v,2),4,' '):x==16?group(toBase(v,16).toUpperCase(),4,' '):x==10?group(toBase(v,10),3,' '):toBase(v,x)});
 if(src!='c'){const i=$('dv-nc');if(i)i.value=toBase(v,cb)}
 if(!info)return;const bl=bitLen(v);const tw=[8,16,32,64,128].map(w=>[w,twos(v,w)]).filter(x=>x[1]);
 const ch=v>=0&&v<=0x10FFFF&&!(v>=0xD800&&v<=0xDFFF)?String.fromCodePoint(Number(v)):'';
 info.innerHTML=`<div class="dv-kv"><span>Bitlar soni</span><span>${bl} bit · ${Math.ceil(bl/8)||1} bayt</span><span></span>${ch&&v>=32?`<span>Unicode belgi</span><span>U+${Number(v).toString(16).toUpperCase().padStart(4,'0')} «${esc(ch)}»</span><span></span>`:''}<span>Ishora</span><span>${v<0?'manfiy':v==0?'nol':'musbat'}${v>0&&(v&(v-BigInt(1)))==0?' · 2 ning darajasi (2^'+(bl-1)+')':''}</span><span></span></div>
 ${tw.length?`<h3 style="margin:14px 0 6px">Qo‘shimcha kod (two’s complement)</h3><div class="scroll"><table class="dv-t"><tr><th>Kenglik</th><th>Ishorasiz</th><th>Ishorali</th><th>Hex</th></tr>${tw.map(([w,x])=>`<tr><td class="lbl">${w} bit</td><td>${x.u}</td><td>${x.s}</td><td>0x${x.hex.toUpperCase()}</td></tr>`).join('')}</table></div>`:''}`}

/* ================= JWT ================= */
function vJwt(){return`<div class="dv-warn" style="margin-bottom:10px"><b>Diqqat:</b> imzo tekshirilmaydi — bu faqat tarkibni o‘qish uchun. Haqiqiy (ishchi) tokenlarni notanish saytlarga joylamang; bu sahifa ularni hech qayerga yubormaydi.</div>
 <label class="f" for="dv-ji2">JWT token</label><textarea id="dv-ji2" class="wrap sm" data-in="jwt" spellcheck="false" placeholder="eyJhbGciOi…">${esc(IN.jwt)}</textarea>${histBar('jwt')}
 <div class="dv-bar"><button type="button" class="ghost sm" data-a="jwsmp">Namuna token</button><button type="button" class="ghost sm" data-a="jwclr">Tozalash</button></div><div id="dv-jwo"></div>`}
function cJwt(){const box=$('dv-jwo');if(!box)return;const t=IN.jwt.trim();if(!t){box.innerHTML='';return}const r=jwtDecode(t);if(r.err){box.innerHTML=errBox(r.err);return}
 const nowS=Date.now()/1000,stt=jwtStatus(r.p,nowS);const tm=v=>typeof v=='number'&&isFinite(v)?(()=>{const p=zoneParts(v*1000,st.o.tz);return p?p.y+'-'+pad(p.mo)+'-'+pad(p.d)+' '+pad(p.h)+':'+pad(p.mi)+':'+pad(p.s)+' ('+rel(v*1000,Date.now())+')':''})():'';
 const claims=Object.keys(r.p&&typeof r.p=='object'?r.p:{});const alg=String(r.h&&r.h.alg||'');
 box.innerHTML=`<div class="dv-jwt"><i class="h">${esc(r.parts[0])}</i>.<i class="p">${esc(r.parts[1])}</i>${r.parts[2]!=null?'.<i class="s">'+esc(r.parts[2])+'</i>':''}</div>
 <div class="row tight" style="margin:10px 0">${stt=='eskirgan'?'<span class="tag" style="color:var(--bad)">Muddati o‘tgan</span>':stt=='amalda'?'<span class="tag" style="color:var(--ok)">Muddati o‘tmagan</span>':stt=='hali'?'<span class="tag" style="color:var(--warn)">Hali kuchga kirmagan</span>':'<span class="tag">Muddat ko‘rsatilmagan</span>'}<span class="tag">alg: ${esc(alg||'—')}</span>${/^none$/i.test(alg)?'<span class="tag" style="color:var(--bad)">Imzosiz token (alg: none) — xavfli</span>':''}${!r.sig?'<span class="tag" style="color:var(--warn)">Imzo qismi yo‘q</span>':''}</div>
 <div class="dv-io"><div><div class="dv-lab"><span>Sarlavha (header)</span>${cpB('dv-jwh')}</div><pre class="dv-out" id="dv-jwh">${esc(JSON.stringify(r.h,null,2))}</pre></div><div><div class="dv-lab"><span>Yuklama (payload)</span>${cpB('dv-jwp')}</div><pre class="dv-out" id="dv-jwp">${esc(JSON.stringify(r.p,null,2))}</pre></div></div>
 ${claims.length?`<h3 style="margin:14px 0 6px">Maydonlar</h3><div class="scroll"><table class="dv-t"><tr><th>Kalit</th><th>Ma’nosi</th><th>Qiymat</th></tr>${claims.map(k=>{const v=r.p[k];const isT=['exp','nbf','iat','auth_time'].indexOf(k)>=0;return`<tr><td>${esc(k)}</td><td class="lbl" style="white-space:normal">${esc(CLAIMS[k]||'')}</td><td>${esc(typeof v=='object'?JSON.stringify(v):String(v))}${isT&&tm(v)?'<br><span class="muted">'+esc(tm(v))+'</span>':''}</td></tr>`}).join('')}</table></div>`:''}`}

/* ================= render va hodisalar ================= */
const VIEWS={json:vJson,b64:vB64,url:vUrl,hash:vHash,uuid:vUuid,vaqt:vVaqt,regex:vRegex,diff:vDiff,son:vSon,jwt:vJwt};
function compute(){const t=st.tab;
 if(t=='json')jInfo();else if(t=='b64')cB64();else if(t=='url')cUrl();else if(t=='hash'){if(fileHash)cHash(fileHash.b,fileHash.name);else cHash()}
 else if(t=='uuid'){cUuidChk();const l=$('dv-uul');if(l&&!l.innerHTML)genU(true);const tk=$('dv-tko');if(tk&&!tk.textContent)genT(false,true)}
 else if(t=='vaqt'){cNow();cVaqt()}else if(t=='regex')cRegexNow();else if(t=='diff')cDiffNow();else if(t=='son'){const i=$('dv-n'+st.o.base);if(i)i.value=IN.son;cSon()}else if(t=='jwt')cJwt()}
function render(){if(!el)return;$$('#dasturchi .dv-tabs [role=tab]').forEach(b=>{const on=b.dataset.tab==st.tab;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});
 const b=$('dv-body');if(!b)return;b.innerHTML=VIEWS[st.tab]();compute();startTick()}
function startTick(){if(tick){clearInterval(tick);tick=null}if(vis&&st.tab=='vaqt')tick=setInterval(cNow,1000)}
function setTab(t){if(!TNAME[t]||t==st.tab)return;stopWorker();st.tab=t;save();render()}
const SETTERS={json(v){IN.json=v;jInfo();pushHistD('json',v)},b64(v){IN.b64=v;cB64();pushHistD('b64',v)},url(v){IN.url=v;cUrl();pushHistD('url',v)},hash(v){IN.hash=v;fileHash=null;const i=$('dv-hfi');if(i)i.innerHTML='';cHash();pushHistD('hash',v)},hcmp(v){IN.hcmp=v;if(fileHash)cHash(fileHash.b,fileHash.name);else cHash()},
 uuid(v){IN.uuid=v;cUuidChk()},vaqt(v){IN.vaqt=v;cVaqt();pushHistD('vaqt',v)},vaqtd(v){IN.vaqtd=v;cVaqtD()},rx(v){IN.rx=v;cRegex();pushHistD('regex',v)},rxt(v){IN.rxt=v;cRegex()},rxr(v){IN.rxr=v;cRegex()},
 da(v){IN.da=v;cDiff();pushHistD('diff',v)},db(v){IN.db=v;cDiff()},jwt(v){IN.jwt=v;cJwt();pushHistD('jwt',v)}};
function onInput(e){const t=e.target;if(!t||!t.dataset)return;
 if(t.dataset.in&&SETTERS[t.dataset.in]){SETTERS[t.dataset.in](t.value);return}
 if(t.dataset.base){st.o.base=t.dataset.base;IN.son=t.value;cSon(t.dataset.base);const cb=Math.max(2,Math.min(36,+st.o.cbase||36));const r=parseBig(t.value,t.dataset.base=='c'?cb:+t.dataset.base);if(!r.err)pushHistD('son',toBase(r.v,10));return}
 const o=t.dataset.o;if(o&&t.type!='checkbox'&&t.tagName!='SELECT'){if(o=='ucnt'||o=='tlen'||o=='cbase'){st.o[o]=Math.round(+t.value||0)||st.o[o]}else st.o[o]=t.value;saveD();
  if(o=='tlen'||o=='tcus'){const e2=$('dv-tke');const al=st.o.talpha=='cus'?st.o.tcus:ALPHA[st.o.talpha];if(e2)e2.textContent='Entropiya: ≈ '+entropy(+st.o.tlen||0,al)+' bit'}
  if(o=='cbase'){st.o.cbase=Math.max(2,Math.min(36,+t.value||36));if(st.o.base=='c'){const d=$('dv-n10');IN.son=d?String(d.value||'').replace(/\s/g,''):'';st.o.base='10'}cSon(st.o.base)}}}
function onChange(e){const t=e.target;if(!t||!t.dataset)return;
 if(t.id=='dv-bf'){b64File(t.files&&t.files[0]);t.value='';return}
 if(t.id=='dv-hf'){hashFile(t.files&&t.files[0]);t.value='';return}
 if(t.dataset.ho){st.ho[t.dataset.ho]=t.checked;if(!t.checked)delete st.hist[t.dataset.ho];save();render();toast(t.checked?'Tarix saqlanadi':'Tarix o‘chirildi va saqlanmaydi');return}
 if(t.dataset.rxf){const k=t.dataset.rxf;let f=(st.o.rxf||'').replace(k,'');if(t.checked)f+=k;st.o.rxf='gimsuy'.split('').filter(c=>f.indexOf(c)>=0).join('');save();render();return}
 const o=t.dataset.o;if(!o)return;
 if(t.type=='checkbox'){st.o[o]=t.checked;save();if(o=='sort'&&IN.json2){const r=jsonParse(IN.json);if(r.ok){IN.json2=jOut(r.v);const x=$('dv-jo');if(x)x.value=IN.json2}}compute();return}
 if(t.tagName=='SELECT'){st.o[o]=t.value;save();if(o=='talpha'){render();return}if(o=='uv'||o=='ufmt'){genU();return}if(o=='tz'){cVaqt();return}if(o=='hf'){compute();return}if(o=='ind'&&IN.json2){const r=jsonParse(IN.json);if(r.ok&&IN.json2.indexOf('\n')>=0){IN.json2=jOut(r.v);const x=$('dv-jo');if(x)x.value=IN.json2}}return}}
async function onClick(e){const t=e.target;if(!t||!t.closest)return;
 const tb=t.closest('[data-tab]');if(tb){setTab(tb.dataset.tab);return}
 const cp=t.closest('[data-cp]');if(cp){const x=$(cp.dataset.cp);if(!x)return;let v=/^(TEXTAREA|INPUT)$/.test(x.tagName||'')?x.value:x.textContent;if(cp.dataset.cp=='dv-bfu'&&fullFile)v=fullFile.u;if(cp.dataset.cp=='dv-bfb'&&fullFile)v=fullFile.b;if(!v){toast('Nusxa olinadigan narsa yo‘q');return}copy(v.replace(/^(-?[0-9A-Fa-f]+(?: [0-9A-Fa-f]+)+)$/,m=>x.dataset&&x.dataset.base?m.replace(/ /g,''):m),cp);return}
 const cv=t.closest('[data-cpv]');if(cv){copy(cv.dataset.cpv,cv);return}
 const hs=t.closest('[data-hist]');if(hs){const tab=hs.dataset.hist,v=(st.hist[tab]||[])[+hs.dataset.hi];if(v==null)return;
  const map={json:'json',b64:'b64',url:'url',hash:'hash',vaqt:'vaqt',regex:'rx',diff:'da',jwt:'jwt'};if(tab=='son'){IN.son=v;st.o.base=10;render();return}IN[map[tab]]=v;if(tab=='hash')fileHash=null;render();return}
 const m1=t.closest('[data-b64m]');if(m1){const nm=m1.dataset.b64m;if(nm!=st.o.b64m){st.o.b64m=nm;save();render()}return}
 const m2=t.closest('[data-urlm]');if(m2){st.o.urlm=m2.dataset.urlm;save();render();return}
 const m3=t.closest('[data-dview]');if(m3){st.o.dview=m3.dataset.dview;save();render();return}
 const m4=t.closest('[data-vdz]');if(m4){st.o.vdz=m4.dataset.vdz;save();render();return}
 const rs=t.closest('[data-rxs]');if(rs){const x=RX_SAMPLES[+rs.dataset.rxs];IN.rx=x[1];st.o.rxf=x[2];if(!IN.rxt)IN.rxt='Aloqa: info@namuna.uz, +998 90 123 45 67, sana 15.03.2026.\nSayt: https://namuna.uz/yangiliklar?id=7 · rang #FF4F00 · IP 192.168.1.10\n\nYana: +998-71-200-00-00, 01.09.2025';save();render();return}
 const b=t.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 if(JACT.indexOf(a)>=0){jAct(a);return}
 if(a=='hclr'){const tb2=b.dataset.t;delete st.hist[tb2];save();render();toast('Tarix tozalandi');return}
 if(a=='bswap'){const o=$('dv-bo');IN.b64=o?o.value:'';st.o.b64m=st.o.b64m=='enc'?'dec':'enc';save();render();return}
 if(a=='uswap'){const o=$('dv-uo');IN.url=o?o.value:'';st.o.urlm=st.o.urlm=='dec'?'enc':'dec';save();render();return}
 if(a=='uqjson'){const u=parseUrl(IN.url);if(!u)return;const o={};u.params.forEach(p=>{if(p.k in o){o[p.k]=[].concat(o[p.k],p.v)}else o[p.k]=p.v});copy(JSON.stringify(o,null,2),b);return}
 if(a=='hfx'){fileHash=null;const i=$('dv-hfi');if(i)i.innerHTML='';cHash();return}
 if(a=='ugen'){genU();return}if(a=='tgen'){genT();return}if(a=='nano'){genT(true);return}
 if(a=='vnow'){IN.vaqt=String(Math.floor(Date.now()/1000));const i=$('dv-vi');if(i)i.value=IN.vaqt;cVaqt();return}
 if(a=='vcps'){copy(String(Math.floor(Date.now()/1000)),b);return}if(a=='vcpm'){copy(String(Date.now()),b);return}
 if(a=='dswap'){const x=IN.da;IN.da=IN.db;IN.db=x;render();return}
 if(a=='dsmp'){IN.da='Ism: Ali Valiyev\nShahar: Toshkent\nYosh: 28\nKasbi: dasturchi\nTillar: o‘zbek, rus';IN.db='Ism: Ali Valiyev\nShahar: Samarqand\nYosh: 29\nKasbi: dasturchi\nTillar: o‘zbek, rus, ingliz\nTelefon: +998 90 000 00 00';render();return}
 if(a=='dpatch'){if(!lastDiff){toast('Avval ikki matnni kiriting');return}copy(unified(lastDiff.ops,lastDiff.a,lastDiff.b,3),b);bump();return}
 if(a=='jwsmp'){const h=b64enc(utf8enc(JSON.stringify({alg:'HS256',typ:'JWT'})),true),now=Math.floor(Date.now()/1000);const p=b64enc(utf8enc(JSON.stringify({sub:'12345',name:'Namuna Foydalanuvchi',role:'admin',iat:now-3600,exp:now+3600})),true);IN.jwt=h+'.'+p+'.namuna-imzo-tekshirilmaydi';render();return}
 if(a=='jwclr'){IN.jwt='';render();return}}
const JACT=['jfmt','jmin','jval','jfix','j2c','c2j','jsmp','jclr','jswap'];
function onKey(e){const t=e.target;
 if(t&&t.closest&&t.closest('.dv-tabs')&&(e.key=='ArrowRight'||e.key=='ArrowLeft'||e.key=='Home'||e.key=='End')){e.preventDefault();const ks=TABS.map(x=>x[0]);let i=ks.indexOf(st.tab);i=e.key=='Home'?0:e.key=='End'?ks.length-1:(i+(e.key=='ArrowRight'?1:ks.length-1))%ks.length;setTab(ks[i]);const bs=$$('#dasturchi .dv-tabs [role=tab]');if(bs[i]&&bs[i].focus)bs[i].focus();return}
 if((e.ctrlKey||e.metaKey)&&e.key=='Enter'&&st.tab=='json'){e.preventDefault();jAct('jfmt');return}}
function onDrop(e){const z=e.target&&e.target.closest&&e.target.closest('.dv-drop');if(!z)return;
 if(e.type=='dragover'||e.type=='dragenter'){e.preventDefault();z.classList.add('on');return}if(e.type=='dragleave'){z.classList.remove('on');return}
 if(e.type=='drop'){e.preventDefault();z.classList.remove('on');const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(!f)return;if(z.id=='dv-bdrop')b64File(f);else if(z.id=='dv-hdrop')hashFile(f)}}

function init(sec){el=sec;st=load();
 TABS.forEach(([t])=>{const h=st.hist[t];if(h&&h[0]&&histOn(t)){const m={json:'json',b64:'b64',url:'url',vaqt:'vaqt',regex:'rx',diff:'da',son:'son'};if(m[t])IN[m[t]]=h[0];if(t=='son')st.o.base='10'}});
 el.innerHTML=CSS+`<div class="head"><div><h2>Dasturchi vositalari</h2><p class="sub">JSON, Base64, URL, xesh, UUID, vaqt, regex, matn farqi, son tizimlari va JWT — hammasi brauzerda, hech narsa tashqariga yuborilmaydi.</p></div></div>
 <div class="seg dv-tabs" role="tablist" aria-label="Vositalar">${TABS.map(([k,t])=>`<button type="button" role="tab" id="dv-tab-${k}" data-tab="${k}" aria-controls="dv-body">${t}</button>`).join('')}</div>
 <div id="dv-body" role="tabpanel" aria-live="off"></div>`;
 el.addEventListener('click',onClick);el.addEventListener('input',onInput);el.addEventListener('change',onChange);el.addEventListener('keydown',onKey);
 ['dragover','dragenter','dragleave','drop'].forEach(ev=>el.addEventListener(ev,onDrop));
 render()}

FI.app('dasturchi',{
 init,
 onShow(){vis=true;if(el)render()},
 onHide(){vis=false;stopWorker();if(tick){clearInterval(tick);tick=null}if(st)save()},
 summary(){const s=st||load();const nh=Object.keys(s.hist||{}).reduce((a,k)=>a+(s.hist[k]||[]).length,0);
  return s.n?{value:num(s.n)+' amal',label:'so‘nggi bo‘lim: '+(TNAME[s.tab]||'JSON')+(nh?' · tarixda '+nh+' yozuv':'')}:{value:'10 vosita',label:'JSON, Base64, Hash, Regex, JWT…'}},
 _t:{utf8enc,utf8dec,b64enc,b64dec,hex,md5,sha1,sha256,crc32,hashAll,fmtHash,jsonCheck,jsonParse,posToLC,sortKeys,jsonStats,jsonRepair,jsonToCsv,csvParse,csvToJson,treeHTML,flat,parseUrl,urlCode,uuid4,uuid7,uuidInfo,token,entropy,ALPHA,tsDetect,zoneParts,offStr,rel,runRegex,riskyRegex,diffOps,diffStat,unified,pairRows,wordDiff,parseBig,toBase,group,bitLen,twos,jwtDecode,jwtStatus,load,DEF}
});
})();
