/* 할일 코인 섬 — core.js (V2.0 1차 모듈 분리) */
'use strict';
const KEY='kidcoin.v2',OLDKEY='kidcoin.v1';
const COLORS=['#ff7a59','#3fa7f5','#3cbf7c','#a974ff','#ffaa1e','#ff5fa2'];
const DEFAULT_KIDS=[['결이',COLORS[0],'mon'],['도이',COLORS[1],'mon'],['훤이',COLORS[2],'mon']];
const ALL_WORDS=['모두','다같이','공통','전체','다들','모두다','다'];
const OUT='#4a3528';

/* ---------- utils ---------- */
const $=s=>document.querySelector(s);
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function uid(){return Math.random().toString(36).slice(2,10);}
function dstr(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function today(){return dstr(new Date());}
function yesterday(){const d=new Date();d.setDate(d.getDate()-1);return dstr(d);}
function niceDate(){const d=new Date();return (d.getMonth()+1)+'월 '+d.getDate()+'일 '+'일월화수목금토'[d.getDay()]+'요일';}
function shade(hex,amt){let n=parseInt(hex.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(amt<0?v*(1+amt):v+(255-v)*amt)));return '#'+[f(r),f(g),f(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}
function light(hex){return shade(hex,.86);}
function rng(seed){let a=seed>>>0;return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function josa(word,withB,without){const ch=word.charCodeAt(word.length-1);if(ch<0xAC00||ch>0xD7A3)return without;const jong=(ch-0xAC00)%28;if(withB==='으로')return (jong===0||jong===8)?without:withB;return jong?withB:without;}

/* ---------- pixel engine ---------- */
const URLS={};
function canvasURL(key,w,h,draw){if(URLS[key]!==undefined)return URLS[key];let u='';try{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext&&c.getContext('2d');if(x){draw(x,c);u=c.toDataURL();}}catch(e){u='';}URLS[key]=u;return u;}
function grid(w,h){return Array.from({length:h},()=>Array(w).fill(null));}
function px(g,x,y,c){x=Math.round(x);y=Math.round(y);if(g[y]&&x>=0&&x<g[0].length)g[y][x]=c;}
function rect(g,x0,y0,w,h,c){for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)px(g,x,y,c);}
function ell(g,cx,cy,rx,ry,c){for(let y=0;y<g.length;y++)for(let x=0;x<g[0].length;x++){const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy<=1)g[y][x]=c;}}
function mirror(g,pts,c){const w=g[0].length;pts.forEach(p=>{px(g,p[0],p[1],c);px(g,w-1-p[0],p[1],c);});}
function outline(g,c){const h=g.length,w=g[0].length,o=g.map(r=>r.slice());for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(g[y][x])continue;for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){const yy=y+d[1],xx=x+d[0];if(yy>=0&&yy<h&&xx>=0&&xx<w&&g[yy][xx]){o[y][x]=c;break;}}}return o;}
function gridURL(key,g){return canvasURL(key,g[0].length,g.length,x=>{for(let y=0;y<g.length;y++)for(let i=0;i<g[0].length;i++)if(g[y][i]){x.fillStyle=g[y][i];x.fillRect(i,y,1,1);}});}
function img(src,cls,alt){return src?`<img class="pix ${cls||''}" src="${src}" alt="${esc(alt||'')}" draggable="false">`:`<span class="${cls||''}" style="display:inline-block"></span>`;}

/* emoji -> pixel sprite */
function emojiURL(em,n){n=n||22;return canvasURL('e'+n+em,n,n,(x)=>{
 x.textAlign='center';x.textBaseline='middle';x.font=Math.round(n*.84)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
 x.fillText(em,n/2,n/2+n*.07);
 const d=x.getImageData(0,0,n,n),a=d.data,op=new Uint8Array(n*n);
 for(let i=0;i<n*n;i++){const k=i*4;if(a[k+3]>110){op[i]=1;a[k+3]=255;const q=v=>Math.min(255,Math.round(v/40)*40+8);a[k]=q(a[k]);a[k+1]=q(a[k+1]);a[k+2]=q(a[k+2]);}else{a[k+3]=0;}}
 for(let y=0;y<n;y++)for(let xx=0;xx<n;xx++){const i=y*n+xx;if(op[i])continue;if((xx>0&&op[i-1])||(xx<n-1&&op[i+1])||(y>0&&op[i-n])||(y<n-1&&op[i+n])){const k=i*4;a[k]=74;a[k+1]=53;a[k+2]=40;a[k+3]=255;}}
 x.putImageData(d,0,0);});}

function pixelize(im,rm){try{
 const A=128,w0=im.naturalWidth||im.width,h0=im.naturalHeight||im.height;if(!w0||!h0)return '';
 const sc=A/Math.max(w0,h0),W=Math.max(1,Math.round(w0*sc)),H=Math.max(1,Math.round(h0*sc));
 const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,W,H);
 const d=x.getImageData(0,0,W,H),a=d.data;
 let x0=0,y0=0,x1=W-1,y1=H-1;
 if(rm){let br=0,bg=0,bb=0,n=0;const add=i=>{br+=a[i*4];bg+=a[i*4+1];bb+=a[i*4+2];n++;};
  for(let i=0;i<W;i++){add(i);add((H-1)*W+i);}for(let j=0;j<H;j++){add(j*W);add(j*W+W-1);}br/=n;bg/=n;bb/=n;
  const near=i=>{const dr=a[i*4]-br,dg=a[i*4+1]-bg,db=a[i*4+2]-bb;return dr*dr+dg*dg+db*db<70*70||a[i*4+3]<40;};
  const seen=new Uint8Array(W*H),q=[];const push=i=>{if(!seen[i]&&near(i)){seen[i]=1;q.push(i);}};
  for(let i=0;i<W;i++){push(i);push((H-1)*W+i);}for(let j=0;j<H;j++){push(j*W);push(j*W+W-1);}
  while(q.length){const i=q.pop(),px0=i%W,py0=(i-px0)/W;a[i*4+3]=0;if(px0>0)push(i-1);if(px0<W-1)push(i+1);if(py0>0)push(i-W);if(py0<H-1)push(i+W);}
  x.putImageData(d,0,0);
  x0=W;y0=H;x1=-1;y1=-1;let cnt=0;for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(a[(j*W+i)*4+3]>0){cnt++;if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j;}
  if(cnt<25)return '';}
 const N=32,bw=x1-x0+1,bh=y1-y0+1,side=rm?Math.max(bw,bh)*1.06:Math.min(bw,bh),cx=x0+bw/2,cy=y0+bh/2;
 const o=document.createElement('canvas');o.width=N;o.height=N;const y=o.getContext('2d');y.imageSmoothingQuality='high';
 const pad=2,inner=N-pad*2;y.drawImage(c,cx-side/2,cy-side/2,side,side,pad,pad,inner,inner);
 const e=y.getImageData(0,0,N,N),b=e.data,op=new Uint8Array(N*N);
 for(let i=0;i<N*N;i++){const k2=i*4;if(b[k2+3]>110){op[i]=1;const al=b[k2+3]/255;const qq=v=>Math.min(255,Math.round((v/al)/32)*32);b[k2]=qq(b[k2]);b[k2+1]=qq(b[k2+1]);b[k2+2]=qq(b[k2+2]);b[k2+3]=255;}else b[k2+3]=0;}
 if(rm)for(let j=0;j<N;j++)for(let i=0;i<N;i++){const t=j*N+i;if(op[t])continue;if((i>0&&op[t-1])||(i<N-1&&op[t+1])||(j>0&&op[t-N])||(j<N-1&&op[t+N])){const k2=t*4;b[k2]=74;b[k2+1]=53;b[k2+2]=40;b[k2+3]=255;}}
 y.putImageData(e,0,0);return o.toDataURL('image/png');}catch(err){return '';}}
function coinURL(){const g=grid(12,12);ell(g,6,6,5,5,'#e0a100');ell(g,6,6,4,4,'#ffc93c');[[5,3],[5,4],[4,5],[5,5],[4,6],[5,6],[4,7]].forEach(p=>px(g,p[0],p[1],'#fff3b0'));px(g,4,3,'#fff8d8');return gridURL('coin',outline(g,'#8a5a00'));}
const COIN=()=>img(coinURL(),'ci');const COINS=()=>img(coinURL(),'ci s');

/* ---------- sound / fx ---------- */
let AC=null;
function ding(kind){
 if(!S.set.sound)return;
 try{
  AC=AC||new (window.AudioContext||window.webkitAudioContext)();
  if(AC&&AC.state==='suspended')AC.resume().catch(()=>{});
  const T=AC.currentTime;
  const P=(f,t0,type,dur,vol)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t0);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol||.06,t0+.008);g.gain.exponentialRampToValueAtTime(.001,t0+(dur||.16));o.connect(g);g.connect(AC.destination);o.start(t0);o.stop(t0+(dur||.16)+.02);};
  if(kind==='atk'){[660,440,220].forEach((f,i)=>P(f,T+i*.05,'square',.09,.07));}
  else if(kind==='crit'){[523,659,784,1047,1319].forEach((f,i)=>P(f,T+i*.045,'square',.08,.075));P(110,T+.24,'sawtooth',.18,.1);}
  else if(kind==='heal'){[523,659,784,1047].forEach((f,i)=>P(f,T+i*.09,'triangle',.18,.06));}
  else if(kind==='hit'){[220,165,110].forEach((f,i)=>P(f,T+i*.05,'sawtooth',.11,.08));}
  else if(kind==='win'){[523,659,784,1047,784,1047,1319].forEach((f,i)=>P(f,T+i*.1,'square',.15,.07));}
  else if(kind==='lose'){[392,330,262].forEach((f,i)=>P(f,T+i*.12,'square',.18,.06));}
  else if(kind==='gacha'){[392,440,494,523].forEach((f,i)=>P(f,T+i*.08,'square',.1,.06));[659,784].forEach((f,i)=>P(f,T+.34+i*.09,'square',.15,.08));}
  else if(kind==='job'){[988,1319,1568].forEach((f,i)=>P(f,T+i*.06,'square',.1,.05));}
  else{const notes=kind==='big'?[523,659,784,1047]:kind==='buy'?[659,880,1319]:kind==='trans'?[392,523,784]:[988,1319];
   notes.forEach((f,i)=>P(f,T+i*.08,'square',.18,.06));}
 }catch(e){}
}
function buzz(){if(navigator.vibrate)navigator.vibrate(25);}
function floatAt(el,text){if(!el)return;const r=el.getBoundingClientRect();const f=document.createElement('div');f.className='float';f.textContent=text;f.style.left=(r.left+r.width/2-30)+'px';f.style.top=(r.top-6)+'px';document.body.appendChild(f);setTimeout(()=>f.remove(),1000);}
function confetti(list){const em=list||['🎉','⭐','✨','🎈','💛','🌸'];for(let i=0;i<34;i++){const s=document.createElement('div');s.className='conf';s.textContent=em[i%em.length];s.style.left=Math.random()*100+'vw';s.style.animationDuration=(1.8+Math.random()*1.6)+'s';s.style.animationDelay=(Math.random()*.6)+'s';document.body.appendChild(s);setTimeout(()=>s.remove(),4200);}}
function toast(t){const o=$('.toast');if(o)o.remove();const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2200);}
function bumpCoins(){const p=$('.coinpill');if(p){p.classList.remove('bump');void p.offsetWidth;p.classList.add('bump');}}


/* ---------- modal ---------- */
function modal(html,onAct){closeModal();const ov=document.createElement('div');ov.className='ov';ov.innerHTML=`<div class="sheet">${html}</div>`;ov.addEventListener('click',e=>{if(e.target===ov){closeModal();return;}const b=e.target.closest('[data-m]');if(b&&onAct)onAct(b.dataset.m,b,ov);});const kc=app.firstElementChild&&app.firstElementChild.getAttribute('style');if(kc)ov.setAttribute('style',kc);document.body.appendChild(ov);return ov;}
function closeModal(){document.querySelectorAll('.ov').forEach(o=>o.remove());}

