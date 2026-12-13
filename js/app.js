/* 할일 코인 섬 — app.js (V2.0 1차 모듈 분리) */
'use strict';
const app=$('#app');
let V={s:'home'};let ROOMSIG='';
function go(v){V=v;closeModal();render();window.scrollTo(0,0);}
function kstyle(k){return `--kc:${k.color};--kcL:${light(k.color)}`;}
function render(){
 S.kids.forEach(roll);
 if(V.s==='kid'&&!kid(V.k)) V={s:'home'};
 app.innerHTML=V.s==='home'?homeView():V.s==='kid'?kidView():parentView();
 if(V.s==='kid'&&V.t==='room') bindRoom(); else stopWalk();
 if(V.s==='parent'&&(V.p||'paste')==='paste') updatePreview();
 if(!(V.s==='kid'&&V.t==='battle'&&V.study)) sgcEnd();
}
function coinPill(k){const n=typeof k==="object"?k.coins:k;const id=typeof k==="object"?` data-act="ledger" data-k="${k.id}"`:'';return `<button class="coinpill"${id} aria-label="코인 내역">${COIN()}<span>${n}</span>${typeof k==="object"?'<span class="pillmore">내역</span>':''}</button>`;}
function doneCount(k){return k.day.done.filter(id=>k.tasks.some(t=>t.id===id)).length;}

function homeView(){
 const h=new Date().getHours();
 const hi=h<11?'좋은 아침이에요! 오늘 할일을 시작해 볼까요?':h<17?'오늘 할일, 어디까지 했나요?':'오늘 하루도 수고했어요. 남은 할일을 마무리해요.';
 const cards=S.kids.map(k=>{
  const n=k.tasks.length,dn=doneCount(k),st=streakOf(k),all=n>0&&dn===n;
  return `<button class="kidcard" style="${kstyle(k)}" data-act="openKid" data-id="${k.id}">
   ${all?'<span class="alldone-badge">오늘 끝! 🎉</span>':''}
   <div class="av">${img(avatarURL(k),'',k.name)}</div>
   <div class="info"><div class="nm">${esc(k.name)}</div>
    <div class="meta">${COINS()}${k.coins}${st>1?`<span class="streak">🔥 ${st}일 연속</span>`:''}</div>
    <div class="bar"><i style="width:${n?Math.round(dn/n*100):0}%"></i></div>
    <div class="prog">${n?`오늘의 할일 ${dn} / ${n}`:'아직 오늘 할일이 없어요'}</div>
   </div></button>`;}).join('');
 return `<div><div class="top"><div class="title">할일 코인 섬<small>${niceDate()}</small></div>
  <button class="icon-btn" data-act="openParent" aria-label="부모 설정">⚙️</button></div>
  ${familyHome()}<p class="hello">${hi}</p><div class="kids">${cards}</div></div>`;
}

function kidView(){
 const k=kid(V.k),t=V.t||'todo';
 const body=t==='todo'?todoView(k):(t==='shop'||t==='battle'||t==='tobotcenter')?`<div class="backbar"><button class="backisland" data-act="backIsland">← 내 섬으로</button></div>`+(t==='shop'?shopView(k):t==='tobotcenter'?tobotCenterView(k):battleView(k)):roomView(k);
 return `<div style="${kstyle(k)}"><div class="kidhead"><button class="icon-btn" data-act="home" aria-label="처음으로">🏠</button>
  <div class="av">${img(avatarURL(k),'',k.name)}</div><div class="nm">${esc(k.name)}</div>${coinPill(k)}</div>
  ${body}
  <nav class="tabs">${[['todo','✅','할일'],['room','🏝️','내 섬']].map(a=>`<button class="${(a[0]==='room'?t!=='todo':t==='todo')?'on':''}" data-act="tab" data-t="${a[0]}"><b>${a[1]}</b>${a[2]}</button>`).join('')}</nav></div>`;
}

function goalBox(k){
 const o=goalObj(k);if(!o)return '';const kind=k.goal.kind;
 const own=kind==='char'?k.chars.includes(o.id):kind==='theme'?k.themes.includes(o.id):false;
 if(own)return '';
 const pct=Math.min(100,Math.round(k.coins/Math.max(1,o.price)*100));
 return `<div class="goal">${img(objURL(kind,o),'',o.name)}<div class="g">목표: ${esc(o.name)} ${k.coins>=o.price?'· 지금 살 수 있어요! 🎉':`· ${o.price-k.coins}개 남았어요`}<div class="bar"><i style="width:${pct}%"></i></div></div></div>`;
}
function todoView(k){
 const n=k.tasks.length;
 if(!n){const gb=goalBox(k);return `<div class="empty"><div class="e">📋</div>아직 오늘 할일이 없어요<div class="s">엄마 아빠가 ⚙️ 부모 설정에서 할일을 넣어 주면 여기에 나타나요.</div></div>${gb?`<div class="daycard">${gb}</div>`:''}`;}
 const dn=doneCount(k),left=n-dn,sum=k.tasks.reduce((a,t)=>a+t.coins,0)+(S.set.bonus||0);
 const rows=k.tasks.map(tk=>{const d=k.day.done.includes(tk.id);
  return `<button class="task ${d?'done':''}" data-act="toggle" data-id="${tk.id}"><span class="em">${taskImg(tk)}</span><span class="tx">${esc(tk.text)}${(tk.diff||0)>0?`<small class="dl">${diffName(tk)}</small>`:''}</span><span class="rw">+${tk.coins}${COINS()}</span><span class="ck">${d?'✓':''}</span></button>`;}).join('');
 return `<div class="daycard"><div class="row"><span class="big">${left?`할일 ${left}개 남았어요`:'오늘 할일 다 했어요! 🎉'}</span><span class="sub">${niceDate()}</span></div>
  <div class="bar"><i style="width:${Math.round(dn/n*100)}%"></i></div>
  ${S.set.bonus?`<div class="bonusline">${k.day.bonus?'✅ 오늘 보너스 받았어요':'🎁 다 하면 보너스'} +${S.set.bonus}${COINS()}</div>`:''}
  <div class="sub" style="margin-top:6px">오늘 모을 수 있는 코인: ${sum}개</div>${goalBox(k)}</div>${rows}`;
}
const ENG=[
 ['apple','사과','🍎'],['banana','바나나','🍌'],['orange','오렌지','🍊'],['grape','포도','🍇'],['watermelon','수박','🍉'],
 ['milk','우유','🥛'],['bread','빵','🍞'],['egg','달걀','🥚'],['rice','밥','🍚'],['cake','케이크','🍰'],
 ['dog','강아지','🐶'],['cat','고양이','🐱'],['pig','돼지','🐷'],['cow','소','🐮'],['duck','오리','🦆'],
 ['bird','새','🐦'],['fish','물고기','🐟'],['bear','곰','🐻'],['lion','사자','🦁'],['tiger','호랑이','🐯'],
 ['rabbit','토끼','🐰'],['frog','개구리','🐸'],['monkey','원숭이','🐵'],['elephant','코끼리','🐘'],['horse','말','🐴'],
 ['red','빨강','🔴'],['blue','파랑','🔵'],['green','초록','🟢'],['yellow','노랑','🟡'],['black','검정','⚫'],
 ['white','하양','⚪'],['pink','분홍','🎀'],['brown','갈색','🟤'],['purple','보라','🟣'],['color','색깔','🌈'],
 ['sun','해','☀️'],['moon','달','🌙'],['star','별','⭐'],['cloud','구름','☁️'],['rain','비','🌧️'],
 ['snow','눈','❄️'],['wind','바람','🌬️'],['fire','불','🔥'],['tree','나무','🌳'],['flower','꽃','🌸'],
 ['book','책','📖'],['school','학교','🏫'],['pencil','연필','✏️'],['bag','가방','🎒'],['chair','의자','🪑'],
 ['door','문','🚪'],['bed','침대','🛏️'],['house','집','🏠'],['clock','시계','⏰'],['phone','전화기','📱'],
 ['ball','공','⚽'],['car','자동차','🚗'],['bus','버스','🚌'],['train','기차','🚂'],['ship','배','🚢'],
 ['mom','엄마','👩'],['dad','아빠','👨'],['baby','아기','👶'],['friend','친구','👫'],['hat','모자','🎩'],
 ['shoes','신발','👟'],['one','하나','1️⃣'],['three','셋','3️⃣'],['five','다섯','5️⃣'],['ten','열','🔟']
];
const SG_N=5, SG_TIME=30000, SG_MAXREW=ECON.studyMax;
const SG_KINDS=[
 ['hanja','🀄','한자 8급','8급 50자 훈음'],
 ['clock','🕐','시계 보기','몇 시 몇 분일까요?'],
 ['eng','🔤','영어 퀴즈','기초 단어 70개'],
 ['math','➕','사고력 수학','더하기·빼기 사고력']
];
let SG=null,SGT=null,SGTO=null;
function shuf(a){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=b[i];b[i]=b[j];b[j]=t;}return b;}
function makeOpts(right,pool){
 const set=[right];
 shuf(pool).forEach(x=>{if(set.length<4&&!set.includes(x))set.push(x);});
 const opts=shuf(set);
 return {opts,right:opts.indexOf(right)};
}
function mathQ(){
 const t=Math.floor(Math.random()*4);
 let txt='',val=0,word=false;
 if(t===0){
  const k=Math.floor(Math.random()*3);
  if(k===0){const a=2+Math.floor(Math.random()*16),b=2+Math.floor(Math.random()*9);val=b;txt=`${a} + □ = ${a+b}`;}
  else if(k===1){const a=3+Math.floor(Math.random()*15),b=2+Math.floor(Math.random()*9);val=a+b;txt=`□ − ${b} = ${a}`;}
  else{const a=10+Math.floor(Math.random()*11),b=2+Math.floor(Math.random()*8);val=b;txt=`${a} − □ = ${a-b}`;}
 }else if(t===1){
  const a=2+Math.floor(Math.random()*12),b=3+Math.floor(Math.random()*12);
  if(Math.random()<0.5){val=a;txt=`어떤 수에 ${b}을 더했더니 ${a+b}이 됐어요.\n어떤 수는?`;}
  else{val=a+b;txt=`어떤 수에서 ${b}을 뺐더니 ${a}이 남았어요.\n어떤 수는?`;}
  word=true;
 }else if(t===2){
  const A=5+Math.floor(Math.random()*12),B=2+Math.floor(Math.random()*6),C=1+Math.floor(Math.random()*5);
  if(Math.random()<0.55){val=A-B+C;txt=`사탕이 ${A}개 있었는데 ${B}개를 먹고\n${C}개를 더 받았어요. 지금 몇 개?`;}
  else{const x=4+Math.floor(Math.random()*10),y=x+1+Math.floor(Math.random()*6);val=y-x;txt=`결이는 ${x}개, 도이는 ${y}개 있어요.\n도이는 결이보다 몇 개 더 많나요?`;}
  word=true;
 }else{
  if(Math.random()<0.5){const a=1+Math.floor(Math.random()*5),d=2+Math.floor(Math.random()*3);txt=`${a}, ${a+d}, ${a+2*d}, □, ${a+4*d}\n□에 알맞은 수는?`;val=a+3*d;word=true;}
  else{const ap=2+Math.floor(Math.random()*6),bp=ap+1+Math.floor(Math.random()*5);txt=`🍎 + 🍎 = ${ap*2}\n🍎 + 🍌 = ${ap+bp}\n🍌 = ?`;val=bp;word=true;}
 }
 const cand=shuf([val+1,val-1,val+2,val-2,val+10,val-10,val+5,val+3]).filter(v=>v>0&&v!==val);
 const set=[String(val)];
 cand.forEach(v=>{const ss=String(v);if(set.length<4&&!set.includes(ss))set.push(ss);});
 let n=val+1;while(set.length<4){if(!set.includes(String(n)))set.push(String(n));n++;}
 const opts=shuf(set);
 return {txt:txt,opts,right:opts.indexOf(String(val)),word};
}
function clockLabel(h,m){return `${h}시 ${m===0?'정각':m+'분'}`;}
function clockSVG(h,m){
 const hand=(deg,len,w,col)=>{const a=deg*Math.PI/180;
  return `<line x1="60" y1="60" x2="${(60+Math.sin(a)*len).toFixed(1)}" y2="${(60-Math.cos(a)*len).toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;};
 const ticks=Array.from({length:12},(_,i)=>{const a=i*30*Math.PI/180,L=44;
  return `<text x="${(60+Math.sin(a)*L).toFixed(1)}" y="${(60-Math.cos(a)*L+4.5).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="#5b4636">${i===0?12:i}</text>`;}).join('');
 const dots=Array.from({length:60},(_,i)=>{if(i%5===0)return '';const a=i*6*Math.PI/180,L=50;
  return `<circle cx="${(60+Math.sin(a)*L).toFixed(1)}" cy="${(60-Math.cos(a)*L).toFixed(1)}" r="1" fill="#dccdaf"/>`;}).join('');
 const hd=((h%12)+m/60)*30,md=m*6;
 return `<svg class="clocksvg" viewBox="0 0 120 120" role="img" aria-label="아날로그 시계">
  <circle cx="60" cy="60" r="56" fill="#fffdf3" stroke="#5b4636" stroke-width="4"/>
  ${dots}${ticks}
  ${hand(hd,27,6,'#5b4636')}${hand(md,42,4,'#ff8a5b')}
  <circle cx="60" cy="60" r="4" fill="#5b4636"/></svg>`;
}
function clockQ(){
 const h=1+Math.floor(Math.random()*12),m=Math.floor(Math.random()*12)*5;
 const right=clockLabel(h,m);
 const cands=[
  clockLabel(h%12+1,m),
  clockLabel((h+10)%12+1,m),
  clockLabel(h,(m+5)%60),
  clockLabel(h,(m+55)%60),
  clockLabel(Math.max(1,Math.round(m/5)||12),m===0?0:(h%12)*5)
 ].filter(x=>x!==right);
 const o=makeOpts(right,cands);
 return {clock:{h,m},opts:o.opts,right:o.right,txt:'지금 몇 시 몇 분일까요?'};
}
function sgMake(kind){
 const out=[];
 if(kind==='hanja'){
  const pool=HANJA.map(h=>h[1]);
  shuf(HANJA).slice(0,SG_N).forEach(h=>{const o=makeOpts(h[1],pool);out.push({ch:h[0],opts:o.opts,right:o.right});});
 }else if(kind==='clock'){
  for(let i=0;i<SG_N;i++)out.push(clockQ());
 }else if(kind==='eng'){
  const dirs=shuf(['e2k','e2k','e2k','k2e','k2e']);
  const mpool=ENG.map(e=>e[1]),wpool=ENG.map(e=>e[0]);
  shuf(ENG).slice(0,SG_N).forEach((e,i)=>{
   if(dirs[i]==='e2k'){const o=makeOpts(e[1],mpool);out.push({word:e[0],em:e[2],dir:'e2k',opts:o.opts,right:o.right});}
   else{const o=makeOpts(e[0],wpool);out.push({mean:e[1],em:e[2],dir:'k2e',opts:o.opts,right:o.right});}
  });
 }else{for(let i=0;i<SG_N;i++)out.push(mathQ());}
 return out;
}
function sgcStop(){if(SGT){clearInterval(SGT);SGT=null;}}
function sgcClear(){if(SGTO){clearTimeout(SGTO);SGTO=null;}}
function sgcEnd(){sgcStop();sgcClear();}
function studyLeft(k){roll(k);return Math.max(0,SG_MAXREW-(k.day.studyWins||0));}
function sgStart(k,kind){
 if(!SG_KINDS.some(x=>x[0]===kind))kind='hanja';
 sgcEnd();
 SG={k:k.id,kind,qs:sgMake(kind),idx:0,correct:0,pick:-1,over:false,earned:0,cap:false,endAt:Date.now()+SG_TIME,leftMs:SG_TIME,marks:[]};
 SGT=setInterval(sgTick,100);
}
function sgTick(){
 if(!SG||SG.over){sgcStop();return;}
 SG.leftMs=Math.max(0,SG.endAt-Date.now());
 const bar=document.querySelector('.sgbar>i'),num=document.querySelector('.sgtime b'),wrap=document.querySelector('.sgbar');
 if(bar)bar.style.width=(SG.leftMs/SG_TIME*100)+'%';
 if(num)num.textContent=String(Math.ceil(SG.leftMs/1000));
 if(wrap)wrap.classList.toggle('warn',SG.leftMs<=10000);
 if(SG.leftMs<=0)sgFinish();
}
function sgAns(i){
 if(!SG||SG.over||SG.pick>=0)return;
 const q=SG.qs[SG.idx];if(!q)return;
 const ok=i===q.right;
 SG.pick=i;SG.marks[SG.idx]=ok?'ok':'no';
 if(ok){SG.correct++;ding('buy');buzz();}else ding('hit');
 render();
 sgcClear();
 SGTO=setTimeout(()=>{SGTO=null;if(!SG||SG.over)return;SG.pick=-1;
  if(SG.idx>=SG_N-1)sgFinish();else{SG.idx++;render();}},450);
}
function sgFinish(){
 if(!SG||SG.over)return;
 const k=kid(V.k);
 sgcEnd();
 SG.over=true;SG.pick=-1;
 SG.leftMs=Math.max(0,SG.endAt-Date.now());
 const c=SG.correct,kd=SG_KINDS.find(x=>x[0]===SG.kind);
 if(c>=3&&k){
  const w=k.day.studyWins||0;
  if(w<SG_MAXREW){SG.earned=c>=SG_N?2:1;addCoins(k,SG.earned,'공부 퀴즈: '+(kd?kd[2]:'공부'),'공부');k.day.studyWins=w+1;}
  else SG.cap=true;
 }
 save();render();
 if(SG.earned){ding('win');confetti(['🪙','⭐','✨','🎉']);}else ding('lose');
}
function studySection(k){
 roll(k);
 const left=studyLeft(k),used=SG_MAXREW-left;
 return `<div class="sectitle" style="margin-top:18px">📚 공부 코인 벌기</div>
 <div class="studybox">
  <div class="studyhead"><span>게임권 없이 도전!</span><b>🪙 오늘 코인 ${used}/${SG_MAXREW}회</b></div>
  <div class="sggrid">${SG_KINDS.map(x=>`<button class="sgcard" data-act="sgOpen" data-k2="${x[0]}"><span class="e">${x[1]}</span><b>${x[2]}</b><small>${x[3]}</small><span class="sgbadge">${left>0?'+1~2코인':'연습'}</span></button>`).join('')}</div>
  <div class="sghint">한 판 = 5문제 · 30초 · 3문제 이상 맞히면 <b>+1코인</b>, 다 맞히면 <b>+2코인</b><br>코인은 하루 ${SG_MAXREW}번까지 받을 수 있고, 그 뒤에는 연습이에요</div>
 </div>`;
}
function studyView(k){
 if(!SG||SG.k!==k.id)return `<div class="empty"><div class="e">📚</div>공부 게임을 고르세요<div class="btns"><button class="btn pri" data-act="sgQuit">🎮 게임으로</button></div></div>`;
 const kd=SG_KINDS.find(x=>x[0]===SG.kind)||SG_KINDS[0];
 const left=studyLeft(k);
 const head=`<div class="sghead"><button class="icon-btn" data-act="sgQuit" aria-label="게임 탭으로">⬅️</button><div class="sgt">${kd[1]} ${kd[2]}</div><div class="sgheld">${left>0?'코인 '+left+'회 남음':'오늘 연습'}</div></div>`;
 if(SG.over){
  const c=SG.correct,rem=Math.ceil(SG.leftMs/1000),win=c>=3,full=c>=SG_N;
  const msg=SG.earned?`코인 <b>+${SG.earned}개</b>를 받았어요!`:(SG.cap?'오늘 공부 코인은 다 모았어요! 이번 판은 연습이에요.':'3문제 이상 맞히면 코인을 받아요. 한 번 더 해 볼까요?');
  return `<div class="sgwrap">${head}<div class="sgresult">
   <div class="big">${full?'🏆':win?'🎉':'💪'}</div>
   <h2>${full?'만점! 완벽해요!':win?'잘했어요!':'아쉬워요!'}</h2>
   <div class="sub2">${msg}</div>
   <div class="sgstats"><div>맞힌 문제<b>${c} / ${SG_N}</b></div><div>남은 시간<b>${rem}초</b></div><div>얻은 코인<b>${SG.earned?'+'+SG.earned:'0'}</b></div></div>
   <div class="btns"><button class="btn pri" data-act="sgAgain" data-k2="${SG.kind}">🔄 다시 풀기</button><button class="btn" data-act="sgQuit">🎮 게임으로</button></div>
  </div></div>`;
 }
 const q=SG.qs[SG.idx];
 const pct=Math.round(SG.leftMs/SG_TIME*100);
 const dots=SG.qs.map((_,i)=>`<i class="${SG.marks[i]||(i===SG.idx?'now':'')}"></i>`).join('');
 const qarea=q.clock?`${clockSVG(q.clock.h,q.clock.m)}<div class="sgqsub">지금 몇 시 몇 분일까요?</div>`
  :q.ch?`<div class="hanjabig">${q.ch}</div><div class="sgqsub">이 한자의 훈음은?</div>`
  :q.dir==='e2k'?`<div class="engbig">${esc(q.word)} ${q.em}</div><div class="sgqsub">뜻은 무엇일까요?</div>`
  :q.dir==='k2e'?`<div class="engbig">${q.em} ${esc(q.mean)}</div><div class="sgqsub">영어로 무엇일까요?</div>`
  :`<div class="mathbig ${q.word?'word':''}">${esc(q.txt).replace(/\n/g,'<br>')}</div><div class="sgqsub">정답은?</div>`;
 const opts=q.opts.map((o,i)=>{let cls='sgopt';if(SG.pick>=0){if(i===q.right)cls+=' right';else if(i===SG.pick)cls+=' wrong';}
  return `<button class="${cls}" data-act="sgAns" data-i="${i}"${SG.pick>=0?' disabled':''}>${esc(o)}</button>`;}).join('');
 const fb=SG.pick<0?'':(SG.pick===q.right?'<div class="sgfeed ok">⭕ 정답!</div>':'<div class="sgfeed no">❌ 땡! 정답은 '+esc(q.opts[q.right])+'</div>');
 return `<div class="sgwrap">${head}
  <div class="sgbar${SG.leftMs<=10000?' warn':''}"><i style="width:${pct}%"></i></div>
  <div class="sgtime">⏱ <b>${Math.ceil(SG.leftMs/1000)}</b>초</div>
  <div class="sgdots">${dots}</div>
  <div class="sgq">${qarea}</div>
  <div class="sgopts">${opts}</div>${fb}
  <div class="sghint">${SG.idx+1}번째 문제 · ${SG_N}문제 중</div>
 </div>`;
}

// Family garden — today's flowers derive from completed tasks, never spend coins.
function gardenArt(count,complete){
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 return `<svg viewBox="0 0 360 176" width="100%" style="display:block;max-height:265px" aria-hidden="true">
 <defs>
 <g id="pine" stroke="#356650" stroke-width="2" stroke-linejoin="round"><path fill="#bb7844" d="M-3 0v-20h6V0z"/><path fill="#43a578" d="M0-46l-12 19h5l-10 16q17 7 34 0L7-27h5z"/><path fill="#99d97a" stroke="none" d="M0-43l-9 14h5l-7 11L0-24z"/></g>
 <g id="bloom"><path stroke="#358452" stroke-width="2" d="M0 0v-8m0 7l-4-3"/><path fill="currentColor" d="M-2-14h4v3h3v5H2v3h-4v-3h-3v-5h3z"/><circle cy="-9" r="2" fill="#ffbe39"/></g>
 <g id="cloud" fill="#fffcdf"><path d="M0 0v-5h7v-5h8v-6h16v6h7v5h10v5z"/></g>
 </defs>
 <circle cx="297" cy="28" r="19" fill="#fff4af" stroke="#fffbdc" stroke-width="4"/>
 <use href="#cloud" x="18" y="32"/><use href="#cloud" x="302" y="47"/><use href="#cloud" x="97" y="19"/>
 <path d="M0 74L42 49l23 12 36-20 51 30 93-20 32 14 35-11 48 18v28H0" fill="#74c5bb"/>
 <path fill="#5bc9d6" d="M0 73h360v103H0z"/>
 <g stroke="#c9fff1" stroke-width="2" stroke-linecap="round">${repeat(32,i=>`<path d="M${i*71%358} ${78+i*37%96}h${5+i%10}"/>`)}</g>
 <ellipse cx="181" cy="125" rx="143" ry="43" fill="#38aab9" stroke="#bffff4" stroke-width="4"/>
 <ellipse cx="181" cy="118" rx="140" ry="44" fill="#ffdb8b" stroke="#ae7547" stroke-width="2"/>
 <ellipse cx="181" cy="109" rx="136" ry="42" fill="#77b650" stroke="#467d50" stroke-width="2"/>
 <ellipse cx="181" cy="104" rx="133" ry="40" fill="#b5e47b"/>
 <path d="M181 94Q142 123 204 151" fill="none" stroke="#ffe3a2" stroke-width="20"/>
 ${[[84,104],[110,89],[70,119],[264,92],[284,111],[246,100]].map(([x,y])=>`<use href="#pine" x="${x}" y="${y}"/>`).join('')}
 <g stroke="#754736" stroke-width="2.6" stroke-linejoin="round">
 <path fill="#bc6343" d="M200 53V26h12v31z"/><path fill="#fff1c6" d="M139 99V58l41-31 41 31v41z"/>
 <path fill="#ff7458" d="M127 65l53-46 53 46-7 6-46-38-46 38z"/><path stroke="#ffb06c" d="M136 61l44-38 44 38" fill="none"/>
 <path fill="#50b5a5" d="M170 99V79a10 10 0 0120 0v20z"/><circle cx="185" cy="88" r="1"/>
 ${[146,198].map(x=>`<path fill="#ffcc57" d="M${x} 72h16v16h-16zM${x+8} 72v16m-8-8h16"/>`).join('')}
 <path fill="#ff7570" stroke="none" d="M180 63l-9-9q-2-10 9-5 11-5 9 5z"/>
 <path d="M228 119V97" stroke-width="5"/><rect x="216" y="89" width="25" height="17" rx="5" fill="#f96750"/><path d="M222 96h12"/>
 <path fill="#bd824f" d="M194 146h24l8 29h-34zM194 154h26m-27 8h29m-29 7h31"/>
 </g>
 ${repeat(Math.min(count,18),i=>`<use href="#bloom" color="${['#ff7690','#fff','#ff983f'][i%3]}" x="${i%2?212+(i*13%67):95+i*13%59}" y="${115+i*7%23}"/>`)}
 <g class="famBoat" transform="translate(22 129)"><path fill="#fff8df" d="M14-24V-3H0z"/><path fill="#ff8062" d="M16-19L27-4H16z"/><path fill="#985537" d="M-4 0h36l-6 7H2z"/></g>
 ${complete?'<text x="180" y="22" text-anchor="middle" font-size="22">👑</text>':''}</svg>`;
}
function letters(){return Array.isArray(S.familyMail)?S.familyMail.filter(m=>m&&typeof m.body==='string'):[];}
function familyHome(){
 const n=S.kids.reduce((a,k)=>a+k.tasks.length,0), d=S.kids.reduce((a,k)=>a+doneCount(k),0);
 const goal=Math.min(n,10), full=goal>0&&d>=goal;
 return `<style>
 .fam{border:3px solid #40716a;background:#fffbed;border-radius:24px;overflow:hidden;box-shadow:0 5px #c9c2a1;margin:12px 0 22px;color:#265550}
 .famSky{background:linear-gradient(#8cdeff,#e7f9e7 65%,#5bc9d6 66%);text-align:center;padding-top:13px}
 .famSky strong{font-size:23px;letter-spacing:-1px;text-shadow:0 2px #fff}
 .famFoot{padding:14px;max-width:620px;margin:auto;font-size:14px}
 .famRow{display:flex;align-items:center;justify-content:space-between;gap:7px}
 .famRow button{flex:1;background:#ffdfa0;border:2px solid #8c6038;box-shadow:0 3px #b58149;color:#654128;border-radius:13px;font-weight:bold;min-height:46px;font-size:14px}
 .famRow button+button{background:#d3f2e6;color:#215650;border-color:#427869;box-shadow:0 3px #629580}
 .famRow button:active{transform:translateY(2px)}
 .famTrack{margin:9px 0 14px;height:11px;border-radius:12px;background:#e4e7d6;overflow:hidden}
 .famTrack i{display:block;background:repeating-linear-gradient(115deg,#55bd88 0 10px,#76d79c 10px 17px);height:100%}
 @media(prefers-reduced-motion:no-preference){.famBoat{animation:famFloat 3s ease-in-out infinite alternate}@keyframes famFloat{to{transform:translate(27px,126px)}}}
 </style><section class="fam"><div class="famSky"><strong>우리 가족섬</strong>${gardenArt(d,full)}</div>
 <div class="famFoot"><div class="famRow"><b>${full?'👑 오늘의 꽃밭 완성!':goal?'🌷 함께 꽃을 피워요':'🌱 할 일을 등록해 주세요'}</b><span>${goal?Math.min(d,goal)+' / '+goal+'송이':''}</span></div>
 <div class="famTrack"><i style="width:${goal?Math.min(100,d*100/goal):0}%"></i></div>
 <div class="famRow"><button data-act="familyInbox">💌 우체통 ${letters().length}</button><button data-act="familyWrite">✎ 편지 쓰기</button></div>
 <p style="text-align:center;font-size:12px;margin:12px 0 0">할 일 하나에 꽃 한 송이 · 매일 새로 피어요</p></div></section>`;
}

function familyCompose(){
 modal(`<h2>💌 가족 편지</h2>
 <label>보내는 사람 <select id="famFrom"><option>엄마</option><option>아빠</option></select></label>
 <label>받는 사람 <select id="famTo"><option>우리 가족</option>${S.kids.map(k=>'<option>'+esc(k.name)+'</option>').join('')}</select></label>
 <textarea id="famBody" maxlength="240" rows="5" placeholder="오늘 네가 스스로 해낸 일, 엄마가 봤어!" aria-label="편지 내용" style="width:100%;padding:13px;border:2px solid #dfc69d;border-radius:14px;margin-top:16px"></textarea>
 <p class="help">이 브라우저에서 가족 모두가 읽을 수 있어요. 최근 50통까지 보관해요.</p>
 <div class="btns"><button class="btn" data-m="x">취소</button><button class="btn pri" data-m="send">우체통에 넣기</button></div>`,(m,b,ov)=>{
 if(m!=='send')return closeModal();
 const body=ov.querySelector('#famBody').value.trim();
 if(!body)return toast('편지를 먼저 써 주세요');
 const mail={from:ov.querySelector('#famFrom').value,to:ov.querySelector('#famTo').value,date:today(),body};
 const next=[mail,...letters()].slice(0,50);
 try{localStorage.setItem(KEY,JSON.stringify({...S,familyMail:next}));}catch(e){return toast('저장 공간이 부족해요');}
 S.familyMail=next;pushSnapshot('편지',true);closeModal();render();familyInbox();
 });
}
function familyInbox(){
 modal(`<h2>우리 집 우체통</h2>${letters().map(m=>`<article style="text-align:left;padding:16px;margin:12px 0;border:2px solid #e7d2a8;border-radius:14px;background:#fffef6;overflow-wrap:anywhere"><small>${esc(m.date)}</small><h3>💌 ${esc(m.to)}에게</h3><p style="white-space:pre-wrap;line-height:1.7">${esc(m.body)}</p><div style="text-align:right">${esc(m.from)}가 ♥</div></article>`).join('')||'<p>아직 편지가 없어요.<br>엄마 아빠에게 첫 편지를 부탁해 보세요!</p>'}<button class="btn pri" data-m="x">닫기</button>`,()=>closeModal());
}
const ACT={
 familyInbox,
 familyWrite:()=>S.set.pin?parentConfirm(familyCompose):setPin(familyCompose),
 home:()=>{V.study=false;V.pk=false;sgcEnd();SG=null;go({s:'home'});},
 openKid:el=>go({s:'kid',k:el.dataset.id,t:'todo'}),
 openParent:()=>enterParent(),
 tab:el=>{if(el.dataset.t!=='battle'){V.study=false;V.studyMenu=false;V.pk=false;if(B&&B.stage==='fight'){bClear();B=newB(V.k);}}go({s:'kid',k:V.k,t:el.dataset.t,st:V.st});},
 shopTab:el=>{V.st=el.dataset.st;render();},
 combine:el=>{
  const k=kid(V.k),ch=charById(el.dataset.id);if(!ch||!ch.need)return;
  const ni=needInfo(k,ch),own=k.chars.includes(ch.id),canBuy=k.coins>=ch.price,cq=combineQuestState(k,ch);
  modal(`<div class="bigart">${img(charURL(ch),'pokeart')}</div><h2>${esc(ch.name)}</h2><p>${esc(ch.desc)}</p>
   <div class="combinebox">${ni.need.map(id=>{const t=charById(id);const o=k.chars.includes(id);return `<span class="need ${o?'ok':''}">${o?'✅':'⬜'} ${esc(t?t.name:id)}</span>`;}).join('')}</div>
   <div class="needprog">${ni.have} / ${ni.need.length} 모았어요${own?' · 이미 내 섬에 있어요':ni.ok?' · 재료 준비 완료!':' · 재료를 다 모으면 합체할 수 있어요!'}</div>
   ${own?'':questHTML(cq)}
   <div class="btns">${!own?`<button class="btn pri" data-m="ok" ${ni.ok&&cq.ok?'':'disabled'}>⚡ 인티그레이션!</button>`:''}${own?'':canBuy?`<button class="btn" data-m="buy">🪙 ${ch.price}코인으로 사기</button>`:''}<button class="btn" data-m="x">닫기</button></div>
   ${!own&&ni.ok&&!cq.ok?'<div class="qneed">미션을 먼저 완료해야 합체할 수 있어요!</div>':''}`,
   m=>{if(m==='x'){closeModal();return;}
    if(m&&m.indexOf('qok:')===0){parentConfirm(()=>{k.evoDone=k.evoDone||{};k.evoDone[m.slice(4)]=true;save();closeModal();ACT.combine({dataset:{id:ch.id}});});return;}
    if(m==='ok'){if(!ni.ok||!cq.ok){toast('재료와 미션을 먼저 확인해 주세요');return;}closeModal();doCombine(k,ch);}
    if(m==='buy'){closeModal();ACT.buy({dataset:{kind:'char',id:ch.id}});}});
 },
 gacha:()=>{
  const k=kid(V.k);roll(k);
  if(shopLvNow(k)<3){shopUpgradeModal(k,null,3);return;}
  if(k.coins<GACHA_COST){toast('코인이 '+GACHA_COST+'개 필요해요. 할일을 해서 모아 봐요!');return;}
  const pool=POKES.filter(p=>!p.evoOnly);
  const r=Math.random();
  const tier=r<0.07?4:r<0.20?3:r<0.45?2:1;
  let cand=pool.filter(p=>charTier(p)===tier);if(!cand.length)cand=pool;
  const ch=cand[Math.floor(Math.random()*cand.length)],tr=tierBadge(ch);
  addCoins(k,-GACHA_COST,'뽑기: 랜덤 포켓몬','뽑기');
  const own=k.chars.includes(ch.id);
  let title,sub;
  if(own){
   const lv=lvOf(k,ch.id);
   if(lv<10){k.lv=k.lv||{};k.lv[ch.id]=lv+1;title=`이미 있는 ${ch.name}${josa(ch.name,'이','가')} 나왔어요!`;sub=`같은 친구가 또 나와서 Lv.${lv+1}로 강해졌어요 💪`;}
   else{addCoins(k,5,'뽑기 최대 레벨 페이백','뽑기');title=`이미 최고 레벨 ${ch.name}${josa(ch.name,'이','가')} 나왔어요`;sub='더 강해질 수 없어서 🪙 5개를 돌려받았어요';}
  }else{
   k.chars.push(ch.id);if(!k.partner)k.partner=ch.id;k.gotAt=k.gotAt||{};k.gotAt[ch.id]=today();
   const pp=Object.assign({u:uid(),t:'char',id:ch.id},randSpot());k.room.placed.push(pp);startJob(k,pp,ch,true);
   title=tr[0]==='t4'?`🎉 전설의 포켓몬 ${ch.name}${josa(ch.name,'이','가')} 나왔어요!`:`🎉 ${tr[1]} 포켓몬 ${ch.name}${josa(ch.name,'이','가')} 나왔어요!`;
   sub=ch.desc;
  }
  save();
  if(!own&&(tr[0]==='t4'||tr[0]==='t3')){confetti(['⭐','✨','🎉','💫','🏆']);ding('win');}
  else{confetti(['✨','🔴','💛']);ding('gacha');}
  render();
  const again=k.coins>=GACHA_COST;
  modal(`<div class="bigart">${img(charURL(ch),'pokeart')}</div><h2>${esc(title)}</h2><p>${esc(sub)}</p><div class="gacharate">보통 55% · 특별 25% · 희귀 13% · 전설 7%</div><div class="btns">${again?`<button class="btn" data-m="again">🪙 ${GACHA_COST} 한 번 더</button>`:''}<button class="btn pri" data-m="room">내 섬 보기</button></div>`,
   m=>{if(m==='again'){closeModal();ACT.gacha();}if(m==='room')go({s:'kid',k:k.id,t:'room'});});
 },
 visit:el=>{const id=el.dataset.id||'';V.visit=id||null;render();if(id&&kid(id)){toast(`⛵ ${kid(id).name}의 섬에 놀러 왔어요!`);ding('trans');}},
 visitGift:()=>{const k=kid(V.k),host=V.visit?kid(V.visit):null;if(!host||host.id===k.id)return;
  roll(k);roll(host);
  const g=k.day.visitGifts||(k.day.visitGifts={});
  if(g[host.id]===today()){toast('오늘은 이미 인사했어요 💛');return;}
  g[host.id]=today();
  addCoins(k,1,'인사 선물: '+host.name+'의 섬','섬일');
  addCoins(host,1,k.name+'가 놀러 와서 인사 선물','섬일');
  save();render();ding('big');bumpCoins();
  toast(`🎁 ${host.name}와 ${k.name}, 둘 다 🪙 +1!`);},
 toggle:el=>{
  const k=kid(V.k);roll(k);const id=el.dataset.id,tk=k.tasks.find(t=>t.id===id);if(!tk)return;
  k.day.paid=k.day.paid||{};
  const i=k.day.done.indexOf(id),want=taskCoins(tk);
  if(i<0){
   k.day.done.push(id);
   const got=k.day.paid[id]||0,add=Math.max(0,want-got);
   if(add>0){addCoins(k,add,tk.text,'할일');k.day.paid[id]=got+add;}
   buzz();ding();if(add>0)floatAt(el.querySelector('.ck'),'+'+add);
   if(k.tasks.length&&k.tasks.every(t=>k.day.done.includes(t.id))&&!k.day.bonus){
    k.allDoneDates=k.allDoneDates||[];if(!k.allDoneDates.includes(today()))k.allDoneDates.push(today());
    k.day.bonus=true;
    const bg=k.day.bonusGiven||0,badd=Math.max(0,(S.set.bonus||0)-bg);
    if(badd>0){addCoins(k,badd,'오늘 할일 다 함 보너스','보너스');k.day.bonusGiven=bg+badd;}
    recalcStreak(k);
    if(!k.day.legendDone)spawnLegend(k);
    save();render();bumpCoins();
    setTimeout(()=>{ding('big');confetti();modal(`<div class="bigart">${img(avatarURL(k))}</div><h2>오늘 할일 끝! 정말 멋져요 🎉</h2><p>${S.set.bonus?`보너스 코인 ${S.set.bonus}개를 받았어요.`:''}${k.streak>1?`<br>🔥 ${k.streak}일 연속으로 다 했어요!`:''}</p><div class="btns"><button class="btn" data-m="x">좋아요</button><button class="btn pri" data-m="shop">상점 가기</button></div>`,m=>{if(m==='x')closeModal();if(m==='shop')go({s:'kid',k:k.id,t:'shop'});});},350);
    return;}
   recalcStreak(k);
   const wch=(!k.wild&&(k.day.wildSpawns||0)<ECON.wildPerDay)?taskWild(k):null;
   if(wch){k.day.wildSpawns=(k.day.wildSpawns||0)+1;toast('❗ 앗! 야생 '+wch.name+josa(wch.name,'이','가')+' 섬에 나타났어요! 내 섬에서 만나 보세요!');ding('gacha');}
  }else{
   k.day.done.splice(i,1);
   const got=k.day.paid[id]||0,back=Math.min(got,Math.max(0,k.coins));
   if(back>0){k.coins-=back;addLog(k,-back,'취소: '+tk.text);ledgerPush(k,{a:-back,cat:'할일',m:'취소: '+tk.text});}
   k.day.paid[id]=got-back;
   if(k.day.bonus){
    k.day.bonus=false;
    const bg=k.day.bonusGiven||0,bback=Math.min(bg,Math.max(0,k.coins));
    if(bback>0){k.coins-=bback;addLog(k,-bback,'보너스 취소');ledgerPush(k,{a:-bback,cat:'보너스',m:'보너스 취소'});}
    k.day.bonusGiven=bg-bback;
   }
   recalcStreak(k);
  }
  save();render();bumpCoins();
 },
 buy:el=>{
  const k=kid(V.k),kind=el.dataset.kind,id=el.dataset.id;
  const obj=kind==='char'?charById(id):kind==='item'?itemById(id):themeById(id);if(!obj)return;
  if(kind==='char'&&shopLvOfChar(obj)>shopLvNow(k)){shopUpgradeModal(k,null,shopLvOfChar(obj));return;}
  if(kind==='item'&&shopLvOfItem(obj)>shopLvNow(k)){shopUpgradeModal(k,null,shopLvOfItem(obj));return;}
  const art=kind==='theme'?`<div class="themeprev" style="height:130px">${img(islandURL(obj,40,30))}</div>`:img(objURL(kind,obj));
  const can=k.coins>=obj.price;
  const q=kind==='char'?`${obj.name}${josa(obj.name,'을','를')} 데려올까요?`:kind==='item'?`${obj.name}${josa(obj.name,'을','를')} 살까요?`:`${obj.name}${josa(obj.name,'으로','로')} 이사할까요?`;
  const isGoal=k.goal&&k.goal.kind===kind&&k.goal.id===id;
  modal(`<div class="bigart">${art}</div><h2>${can?esc(q):esc(obj.name)}</h2>
   <p>${obj.desc?esc(obj.desc)+'<br>':''}${can?`코인 ${obj.price}개를 써요. 사고 나면 ${k.coins-obj.price}개가 남아요.`:`코인이 ${obj.price-k.coins}개 더 필요해요.<br>할일을 하고 코인을 모아 봐요!`}</p>
   <div class="btns">${can?`<button class="btn" data-m="x">안 살래요</button><button class="btn pri" data-m="ok">${COINS()} ${obj.price} 살래요</button>`:`<button class="btn" data-m="x">알겠어요</button>${isGoal?'':'<button class="btn pri" data-m="goal">🎯 목표로 정하기</button>'}`}</div>`,
   m=>{if(m==='x'){closeModal();return;}
    if(m==='goal'){k.goal={kind,id};save();closeModal();render();toast('목표로 정했어요! 할일 화면에서 볼 수 있어요');return;}
    if(m!=='ok'||k.coins<obj.price)return;
    addCoins(k,-obj.price,'샀어요: '+obj.name,'상점');
    if(kind==='char'){k.chars.push(id);if(!k.partner)k.partner=id;k.gotAt=k.gotAt||{};k.gotAt[id]=today();const pp=Object.assign({u:uid(),t:'char',id},randSpot());k.room.placed.push(pp);const ch2=charById(id);if(ch2)startJob(k,pp,ch2,true);}
    else if(kind==='item'){k.items[id]=(k.items[id]||0)+1;k.room.placed.push(Object.assign({u:uid(),t:'item',id},randSpot()));if(obj.shop)k.room.placed.forEach(pp=>{if(pp.t==='char'){const cc=charById(pp.id);if(cc)assignJob(k,pp,cc);}});}
    else{k.themes.push(id);k.room.theme=id;}
    if(isGoal)k.goal=null;
    save();ding('buy');confetti(kind==='char'?['💛','⭐','✨']:['✨','⭐','🎁']);
    render();
    modal(`<div class="bigart">${art}</div><h2>${kind==='char'?`${esc(obj.name)}${josa(obj.name,'이','가')} 내 섬에 왔어요!`:kind==='item'?`${esc(obj.name)}${josa(obj.name,'을','를')} 샀어요!`:'새 섬으로 이사했어요!'}</h2><p>${kind==='theme'?'내 섬에서 새 풍경을 볼 수 있어요.':'내 섬에 놓아 두었어요. 끌어서 옮길 수 있어요.'}</p><div class="btns"><button class="btn" data-m="x">계속 구경하기</button><button class="btn pri" data-m="room">내 섬 보기</button></div>`,
     m2=>{if(m2==='x')closeModal();if(m2==='room')go({s:'kid',k:k.id,t:'room'});});
   });
 },
 charInfo:el=>{const k=kid(V.k),ch=charById(el.dataset.id);if(!ch)return;const nm=cname(k,ch);
  const lv=lvOf(k,ch.id),mySt=statsFor(ch,lv,formOf(k,ch.id)),uc=upCost(lv),canUp=lv<10&&k.coins>=uc;
  const upHTML=`<div class="lvbox"><div class="lvhead"><b>Lv.${lv}</b><span>${lv>=10?'최고 레벨!':'다음 Lv.'+(lv+1)}</span></div><div class="statrow"><span>❤️ 체력 ${mySt.hp}</span><span>⚔️ 공격 ${mySt.atk}</span></div>${lv<10?`<button class="btn pri" data-m="up" ${canUp?'':'disabled'} style="width:100%;margin-top:8px">💪 강화하기 (${uc} 코인)${canUp?'':` · ${uc-k.coins}개 더 필요`}</button>`:'<div class="evook">Lv.10 최강이에요! 💛</div>'}</div>`;
  const evos=(ch.evos||(ch.evo?[ch.evo]:[])).filter(e=>e&&charById(e.to));
  let evoHTML='';
  if(evos.length===1){
   const e0=evos[0],to=charById(e0.to);
   if(k.chars.includes(to.id)){
    evoHTML=`<div class="evo"><div class="lab">✨ 진화</div><div class="evorow">${img(charURL(ch),'pokeart')}<span class="earrow">→</span>${img(charURL(to),'pokeart')}</div><div class="evonm">${esc(to.name)}</div><div class="evook">이미 진화한 친구예요 💛</div></div>`;
   }else{
    const st=evoQuestState(k,ch,e0),canCoin=k.coins>=e0.cost,can=canCoin&&st.ok;
    evoHTML=`<div class="evo"><div class="lab">✨ 진화</div><div class="evorow">${img(charURL(ch),'pokeart')}<span class="earrow">→</span>${img(charURL(to),'pokeart')}</div><div class="evonm">${esc(to.name)}</div>${questHTML(st)}<div class="evocost ${canCoin?'':'need'}">${canCoin?`코인 ${e0.cost}개를 써요`:`코인이 ${e0.cost-k.coins}개 더 필요해요`}</div><button class="btn pri" data-m="evo:${to.id}" ${can?'':'disabled'} style="width:100%;margin-top:8px">✨ 진화하기 (${e0.cost} 코인)</button>${!st.ok?'<div class="qneed">미션을 먼저 완료해야 진화할 수 있어요!</div>':''}</div>`;
   }
  }else if(evos.length>1){
   const got=evos.filter(e=>k.chars.includes(e.to)).length;
   evoHTML=`<div class="evo"><div class="lab">✨ 어떤 모습으로 진화할까요? (${got}/${evos.length})</div><div class="evogrid">${evos.map(e=>{const t=charById(e.to);const own=k.chars.includes(t.id);const st=evoQuestState(k,ch,e);
    return `<button class="evopic ${own?'own':''}" data-m="evod:${t.id}">${img(charURL(t),'pokeart')}<b>${esc(t.name)}</b><span>${own?'이미 있어요':`🪙 ${e.cost}`}</span>${own?'':`<span class="qm">${st.ok?'✅':'🎯'}</span>`}</button>`;}).join('')}</div><div class="evook">이브이는 여러 모습으로 자랄 수 있어요. 친구마다 미션이 달라요!</div></div>`;
  }
  const isTobot=ch.type==='tobot';
  const formHTML=isTobot?`<div class="formbox"><div class="lab">🔄 폼체인지</div><div class="formrow">${FORMS.map(f=>{const on=formOf(k,ch.id)===f[0];return `<button class="formbtn ${on?'on':''}" data-m="form:${f[0]}"><b>${f[1]}</b><small>${f[2]}</small></button>`;}).join('')}</div><div class="evook">폼을 바꾸면 능력치가 달라져요! 배틀 중에도 턴을 써서 바꿀 수 있어요.</div></div>`:'';
  modal(`<div class="bigart">${img(charURL(ch))}</div><h2>${esc(nm)}</h2><p>${nm!==ch.name?esc(ch.name)+' · ':''}${esc(ch.desc)}</p>${formHTML}${evoHTML}${upHTML}
   <div class="lab" style="text-align:left">이름 지어 주기</div><input class="inp" id="nick" maxlength="10" value="${esc(nm)}">
   <div class="btns"><button class="btn" data-m="ball">${(k.balled&&k.balled[ch.id])?'✨ 나와라!':'🔴 볼에 넣기'}</button><button class="btn" data-m="name">이름 바꾸기</button>${k.partner===ch.id?'':`<button class="btn pri" data-m="p">내 짝꿍으로 하기</button>`}</div>
   ${k.caughtBall[ch.id]?`<div class="bankhint">${ballEmoji(k,k.caughtBall[ch.id])} ${({normal:'몬스터볼',super:'슈퍼볼',hyper:'하이퍼볼',master:'마스터볼'})[k.caughtBall[ch.id]]||'볼'}로 잡은 친구예요</div>`:''}<div class="btns">${ch.type==='custom'?'<button class="btn danger" data-m="bye">섬에서 보내기</button>':''}<button class="btn" data-m="x">닫기</button></div>`,
   m=>{if(m==='x')closeModal();
    if(m&&m.indexOf('qok:')===0){parentConfirm(()=>{k.evoDone=k.evoDone||{};k.evoDone[m.slice(4)]=true;save();closeModal();ACT.charInfo({dataset:{id:ch.id}});});return;}
    if(m&&m.indexOf('form:')===0){k.form=k.form||{};const fm=m.slice(5);if(formOf(k,ch.id)===fm){closeModal();return;}k.form[ch.id]=fm;save();closeModal();ACT.charInfo({dataset:{id:ch.id}});toast('🔄 '+formDef(fm)[1]+'! '+cname(k,ch));ding('trans');return;}
    if(m&&m.indexOf('evod:')===0){const t3=charById(m.slice(5));const ev3=evos.find(e=>e.to===(t3&&t3.id));if(t3&&ev3)evoDetail(k,ch,ev3);return;}
    if(m==='bye'){confirmBox(`${esc(cname(k,ch))}${josa(cname(k,ch),'을','를')} 보낼까요?`,'섬과 가방에서 사라져요. 같은 그림으로 다시 만들 수 있어요.',()=>{k.custom=(k.custom||[]).filter(c=>c.id!==ch.id);k.chars=k.chars.filter(id=>id!==ch.id);k.room.placed=k.room.placed.filter(p=>!(p.t==='char'&&p.id===ch.id));if(k.partner===ch.id)k.partner=k.chars[0]||null;if(k.nick)delete k.nick[ch.id];rebuildCust(S);save();render();toast('잘 가! 👋');});return;}
    if(m==='ball'){k.balled=k.balled||{};const inB=!!k.balled[ch.id];k.balled[ch.id]=!inB;save();closeModal();render();ding(inB?'big':'trans');toast(inB?`가라, ${cname(k,ch)}! 뿅!`:cname(k,ch)+', 몬스터볼에 쏙! 💤');return;}
    if(m==='name'){const v=($('#nick').value||'').trim().slice(0,10);k.nick=k.nick||{};if(!v||v===ch.name)delete k.nick[ch.id];else k.nick[ch.id]=v;save();closeModal();render();toast(`이름을 ${cname(k,ch)}${josa(cname(k,ch),'으로','로')} 바꿨어요`);}
    if(m&&m.indexOf('evo:')===0){const t2=charById(m.slice(4));const evoDef=evos.find(e=>e.to===(t2&&t2.id));
     if(!t2||!evoDef||k.chars.includes(t2.id))return;
     closeModal();doEvolve(k,ch,t2,evoDef);return;}
    if(m==='up'){const lv2=lvOf(k,ch.id);if(lv2>=10)return;const c2=upCost(lv2);if(k.coins<c2){toast('코인이 조금 더 필요해요');return;}
     addCoins(k,-c2,'강화: '+ch.name+' Lv.'+(lv2+1),'강화');k.lv=k.lv||{};k.lv[ch.id]=lv2+1;save();ding('buy');confetti(['✨','⭐']);
     render();ACT.charInfo({dataset:{id:ch.id}});toast(`${cname(k,ch)}${josa(cname(k,ch),'이','가')} Lv.${lv2+1}${josa(String(lv2+1),'으로','로')} 강해졌어요!`);return;}
    if(m==='p'){k.partner=ch.id;save();closeModal();render();toast(`${cname(k,ch)}${josa(cname(k,ch),'이','가')} 내 짝꿍이 됐어요 💛`);}});},
 addCustom:()=>{const k=kid(V.k);if((k.custom||[]).length>=12){toast('그림 친구는 12명까지 데려올 수 있어요');return;}
  let src=null,url='';
  const ov=modal(`<div class="bigart" id="cpv" style="font-size:60px">📷</div><h2>그림으로 친구 만들기</h2><p>종이에 그린 그림이나 사진을 고르면 픽셀 친구로 바꿔 줘요.<br>흰 종이에 크게 그리면 가장 예뻐요.</p>
   <label class="btn pri" style="cursor:pointer">🖼️ 사진 고르기<input type="file" accept="image/*" id="cf" style="display:none"></label>
   <div class="toggle" style="margin-top:8px"><span>배경 지우기</span><button class="sw on" data-m="bg" id="cbg" aria-label="배경 지우기"></button></div>
   <div class="lab" style="text-align:left">친구 이름</div><input class="inp" id="cn" maxlength="10" placeholder="이름을 지어 주세요">
   <div class="btns"><button class="btn" data-m="x">닫기</button><button class="btn pri" data-m="ok" id="cok" disabled>섬에 데려오기</button></div>`,
   m=>{if(m==='x'){closeModal();return;}
    if(m==='bg'){const b=$('#cbg');b.classList.toggle('on');if(src)redo();return;}
    if(m==='ok'){if(!url)return;const nm=(($('#cn').value||'').trim()||'내 그림 친구').slice(0,10);const id='u_'+uid();
     k.custom=k.custom||[];k.custom.push({id,name:nm,url});rebuildCust(S);k.chars.push(id);if(!k.partner)k.partner=id;k.gotAt=k.gotAt||{};k.gotAt[id]=today();k.room.placed.push(Object.assign({u:uid(),t:'char',id},randSpot()));
     save();ding('buy');confetti(['💛','⭐','✨']);render();toast(`${nm}${josa(nm,'이','가')} 내 섬에 왔어요!`);closeModal();}});
  const redo=()=>{url=pixelize(src,$('#cbg').classList.contains('on'));const pv=$('#cpv');if(pv)pv.innerHTML=url?img(url):'😢';const ok=$('#cok');if(ok)ok.disabled=!url;if(!url)toast('이 그림은 바꾸지 못했어요. 다른 그림을 골라 주세요');};
  ov.querySelector('#cf').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{src=im;redo();};im.onerror=()=>toast('사진을 열지 못했어요');im.src=r.result;};r.readAsDataURL(f);});
 },
 useTheme:el=>{const k=kid(V.k),id=el.dataset.id;const th=themeById(id);if(!th)return;
  if(!k.themes.includes(id)){if(!regionOpen(k,id)){regionLockModal(k,id);return;}
   if(k.coins<th.price){toast('코인이 '+(th.price-k.coins)+'개 더 필요해요');return;}}
  travelTo(k,id);},
 place:el=>{const k=kid(V.k),t=el.dataset.t,id=el.dataset.id;const pp={u:uid(),t,id,x:50,y:70};k.room.placed.push(pp);if(t==='char'){const ch=charById(id);if(ch)startJob(k,pp,ch,true);}save();render();},
 partyPick:el=>{const k=kid(V.k),id=el.dataset.id;let p=partyOf(k);if(!p.includes(id)){if(p.length>=6){toast('파티는 6마리까지예요');return;}k.party=p.concat(id);}else{if(p.length<=1){toast('한 마리는 꼭 있어야 해요');return;}k.party=p.filter(x=>x!==id);}save();render();},
 battleStart:el=>{const k=kid(V.k);if(!k.chars.length){toast('포켓몬은 야생에서 볼로 잡고, 또봇은 🤖 또봇센터에서 영입해요!');return;}
  if(battleLeft(k)<=0){toast('할일을 1개 끝낼 때마다 게임권 1장이 생겨요!');return;}
  const mode=el.dataset.mode||'wild';
  if(mode==='pvp'){const fk=kid(el.dataset.k);if(!fk||!partyOf(fk).length){toast('그 형제는 아직 친구가 없어요');return;}}
  if(partyFainted(k)){tiredModal(k);return;}
  const sres=startBattle(k,mode,el.dataset.k);
  if(sres==='tired'){tiredModal(k);return;}
  if(sres!==true){toast('파티를 먼저 골라 주세요');return;}
  k.day.battles=(k.day.battles||0)+1;save();render();},
 battleCmd:el=>battleCmd(el.dataset.a),
 battleBag:()=>battleBag(),
 battleForm:()=>{if(!B||B.busy||B.end)return;const A=bAct(),ch=charById(A.id);if(!ch||ch.type!=='tobot')return;
  modal(`<h2>🔄 폼체인지</h2><p>바꾸면 이번 턴을 써요. 상대가 한 번 공격해요!</p><div class="formrow">${FORMS.map(f=>`<button class="formbtn ${A.form===f[0]?'on':''}" data-m="f:${f[0]}"><b>${f[1]}</b><small>${f[2]}</small></button>`).join('')}</div><div class="btns"><button class="btn" data-m="x">그만두기</button></div>`,
   m=>{if(m==='x'){closeModal();return;}if(m&&m.indexOf('f:')===0)battleFormSet(m.slice(2));});},
 battleRun:()=>{bClear();B=newB(V.k);closeModal();render();toast('배틀에서 나왔어요');},
 gmode:el=>{V.gm=el.dataset.g;render();},
 dex:()=>{const k=kid(V.k);dexModal(k);},
 dadPick:el=>{V.dadPick=el.dataset.id||null;render();},
 dadQuizBtn:()=>{const k=kid(V.k);dadQuiz(k);},
 dadSummon:()=>{const k=kid(V.k);if(!V.dadPick||!charById(V.dadPick)){toast('부탁할 친구를 골라요');return;}
  if(k.day.dadDone){toast('오늘은 이미 아빠 소환을 받았어요');return;}
  if(!k.dadClear||k.dadClear.date!==today()||k.dadClear.id!==V.dadPick){toast('먼저 퀴즈를 다 풀어 주세요!');return;}
  parentConfirm(()=>{const ch=charById(V.dadPick);setWild(k,{id:ch.id,fails:0,legend:charTier(ch)>=4,x:50,y:64});
   k.day.dadDone=true;save();closeModal();go({s:'kid',k:k.id,t:'room'});ding('win');confetti(['👨','🌟','✨','⭐']);
   setTimeout(()=>{modal(`<div class="bigart">${img(charURL(ch),'pokeart')}</div><h2>👨 아빠의 특별 소환!</h2><p>내 섬에 <b>${esc(ch.name)}</b>${josa(ch.name,'이','가')} 나타났어요!<br>볼(큐브)을 던져 잡아 보세요!</p><div class="btns"><button class="btn pri" data-m="x">좋아요</button></div>`,m=>{if(m==='x')closeModal();});},600);});},
 momBuy:el=>{const k=kid(V.k),it=(S.momShop||[]).find(x=>x.id===el.dataset.id);if(!it)return;
  if(k.coins<it.price){toast('코인이 '+(it.price-k.coins)+'개 더 필요해요');return;}
  addCoins(k,-it.price,'엄마상점: '+it.name,'쿠폰');
  k.coupons=k.coupons||[];k.coupons.push({id:uid(),sid:it.id,em:it.em,name:it.name,boughtAt:Date.now(),used:false});
  save();ding('buy');confetti(['🎟️','✨','🎁']);render();
  modal(`<div class="bigart" style="font-size:56px">🎟️</div><h2>쿠폰을 샀어요!</h2><p><b>${esc(it.em+' '+it.name)}</b><br>엄마·아빠한테 보여주세요!</p><div class="btns"><button class="btn pri" data-m="x">좋아요</button></div>`,m=>{if(m==='x')closeModal();});},
 couponOpen:el=>{const k=kid(V.k),c=(k.coupons||[]).find(x=>x.id===el.dataset.cid);if(!c||c.used)return;
  modal(`<div class="bigart" style="font-size:56px">${c.em}</div><h2>${esc(c.name)}</h2><p>이 쿠폰을 쓸까요?<br>부모님 확인이 필요해요.</p>
   <button class="btn pri" data-m="use" style="width:100%">👩‍👧 엄마·아빠 확인하고 쓰기</button>
   <div class="btns"><button class="btn" data-m="x">닫기</button></div>`,
   m=>{if(m==='x'){closeModal();return;}
    if(m==='use'){parentConfirm(()=>{c.used=true;c.usedAt=Date.now();save();closeModal();render();toast('✅ 쿠폰을 썼어요! 즐거운 시간 보내요');});}});},
 momSave:()=>{const arr=(S.momShop||[]).map(it=>{const n=$('#mn_'+it.id),pr=$('#mp_'+it.id);return Object.assign({},it,{name:n?(n.value||'').trim().slice(0,20)||it.name:it.name,price:pr?Math.max(1,Math.min(9999,parseInt(pr.value,10)||it.price)):it.price});});
  S.momShop=arr;save();render();toast('엄마상점을 저장했어요');},
 momAdd:()=>{const em=($('#momNewEm').value||'🎁').trim().slice(0,4)||'🎁',nm=($('#momNewName').value||'').trim().slice(0,20),pr=Math.max(1,Math.min(9999,parseInt($('#momNewPrice').value,10)||40));
  if(!nm){toast('보상 이름을 적어 주세요');return;}
  S.momShop=(S.momShop||[]).concat([{id:'mom_'+uid(),em:em,name:nm,price:pr}]);save();render();toast('보상을 더했어요');},
 momDel:el=>{S.momShop=(S.momShop||[]).filter(x=>x.id!==el.dataset.id);save();render();},
 bank:()=>{toast('저금통은 다음 업데이트에서 만나요! 🐷');},
 ledger:el=>{const k=kid(el.dataset.k)||kid(V.k);if(k)ledgerModal(k);},
 village:el=>{const k=kid(V.k);if(!k)return;roll(k);const f=el.dataset.f;
  const gate={ball:'ball',theme:'theme',dad:'dad',mom:'mom',battle:'battle'}[f];
  if(gate&&!unlockDef(k,gate)){lockModal(k,UNLOCK_BY_ID[gate]);return;}
  if(f==='ball')go({s:'kid',k:k.id,t:'shop',st:'toy'});
  else if(f==='shop')go({s:'kid',k:k.id,t:'shop',st:'toy'});
  else if(f==='tobot')go({s:'kid',k:k.id,t:'tobotcenter'});
  else if(f==='custom')ACT.addCustom();
  else if(f==='theme')go({s:'kid',k:k.id,t:'shop',st:'theme'});
  else if(f==='dad')go({s:'kid',k:k.id,t:'shop',st:'dad'});
  else if(f==='mom')go({s:'kid',k:k.id,t:'shop',st:'mom'});
  else if(f==='center')centerModal(k);
  else if(f==='dex')dexModal(k);
  else if(f==='battle'){V.study=false;V.studyMenu=false;V.pk=false;go({s:'kid',k:k.id,t:'battle'});}
  else if(f==='study'){V.study=false;V.pk=false;V.studyMenu=true;go({s:'kid',k:k.id,t:'battle'});}},
 backIsland:()=>{V.study=false;V.studyMenu=false;V.pk=false;V.dadPick=null;if(B&&B.stage==='fight'){bClear();B=newB(V.k);}go({s:'kid',k:V.k,t:'room'});},
 shopUp:()=>{const k=kid(V.k);if(!k)return;shopUpgradeModal(k);},
 shopLock:el=>{const k=kid(V.k);if(!k)return;shopUpgradeModal(k,null,+el.dataset.lv||0);},
 unlock:el=>{const k=kid(V.k);doUnlock(k,el.dataset.id);},
 unlockAll:el=>{const k=kid(el.dataset.k);unlockAllFor(k);render();toast('🔓 '+k.name+'의 컨텐츠를 모두 열어 줬어요');},
 center:()=>{const k=kid(V.k);roll(k);centerModal(k);},
 tbcHeal:()=>{const k=kid(V.k);if(!k)return;
  if(k.coins<1){toast('코인이 1개 필요해요. 할일이나 공부 퀴즈로 벌어 와요!');return;}
  addCoins(k,-1,'또봇센터 정비','센터');k.hpMap={};save();ding('heal');confetti(['✨','🔧','💛','⭐']);render();
  toast('🔧 또봇센터 정비 완료! 모든 또봇이 100% 풀파워가 됐어요!');},
 sgOpen:el=>{const k=kid(V.k);V.t='battle';V.pk=false;V.study=true;V.studyMenu=false;sgStart(k,el.dataset.k2||'hanja');render();},
 sgAns:el=>sgAns(+el.dataset.i),
 sgAgain:el=>{const k=kid(V.k);sgStart(k,el.dataset.k2||(SG&&SG.kind)||'hanja');V.study=true;render();},
 sgQuit:()=>{sgcEnd();SG=null;V.study=false;V.studyMenu=false;render();},
 pkOpen:()=>{const k=kid(V.k);if(battleLeft(k)<=0){toast('할일을 1개 끝낼 때마다 게임권 1장이 생겨요!');return;}k.day.battles=(k.day.battles||0)+1;save();V.pk=true;pkReset(k);render();},
 pkQuit:()=>{V.pk=false;PK=null;render();},
 pkAgain:()=>{const k=kid(V.k);if(battleLeft(k)<=0){toast('오늘 게임권을 다 썼어요! 할일을 끝내면 1장 더 생겨요');return;}k.day.battles=(k.day.battles||0)+1;save();pkReset(k);render();},
 pkShoot:el=>{
  const k=kid(V.k);if(!PK||PK.k!==k.id||PK.over||PK.phase!=='aim')return;
  const dir=+el.dataset.d,kz=Math.random()<PK_SAVE?dir:pkOtherZone(dir);
  PK.phase='fly';PK.msg='⚽ 슈웃!';
  document.querySelectorAll('.pktarget').forEach(t=>t.classList.add('off'));
  const b=document.querySelector('.pkball'),g=document.querySelector('.pkkeeper');
  if(b){b.style.left=PK_ZONES[dir][0]+'%';b.style.top=PK_ZONES[dir][1]+'%';}
  if(g){g.style.left=PK_ZONES[kz][0]+'%';g.style.top=PK_ZONES[kz][1]+'%';g.style.transform='translate(-50%,-50%) rotate('+(dir===kz?'0deg':(kz<3?'-24deg':'24deg'))+')';}
  ding('atk');
  setTimeout(()=>{
   if(!PK||PK.k!==k.id)return;
   const goal=dir!==kz;
   PK.shots++;if(goal)PK.goals++;
   PK.msg=goal?'⚽ 골!':'🧤 선방!';
   const sc=document.querySelector('.pkscore');if(sc)sc.innerHTML=pkScore(k);
   pkBanner(goal?'⚽ GOAL!':'🧤 막혔다!',goal);
   if(goal)ding('win');else ding('hit');
   const over=PK.shots>=5;
   if(over){
    PK.over=true;PK.win=PK.goals>=PK_GOALS;
    if(PK.win){const w2=k.day.battleWins||0;if(w2<ECON.battleCoinMax){const rw=1;k.day.battleWins=w2+1;addCoins(k,rw,'승부차기 승리','배틀');PK.prize='🪙 +'+rw;}else PK.prize='(오늘 게임 코인은 다 받았어요 · 연습 경기)';save();ding('win');confetti(['⚽','✨','🎉']);}else ding('lose');
   }
   setTimeout(()=>{if(!PK||PK.k!==k.id)return;if(!over)PK.phase='aim';render();},1350);
  },900);
 },

 ptab:el=>{V.p=el.dataset.p;render();},
 pTarget:el=>{const b=$('#pasteBox');if(b)PASTE.text=b.value;PASTE.target=el.dataset.v;render();},
 pMode:el=>{const b=$('#pasteBox');if(b)PASTE.text=b.value;PASTE.mode=el.dataset.v;render();},
 pasteExample:()=>{$('#pasteBox').value=examplePaste();updatePreview();},
 pasteClip:async()=>{try{const t=await navigator.clipboard.readText();if(t){$('#pasteBox').value=t;updatePreview();}else toast('복사한 글이 없어요');}catch(e){toast('글 상자를 길게 눌러 붙여넣기를 해 주세요');$('#pasteBox').focus();}},
 pasteSave:()=>{const r=parseTasks($('#pasteBox').value,PASTE.target);let n=0;
  S.kids.forEach(k=>{const L=r[k.id];if(!L.length)return;const items=L.map(t=>({id:uid(),text:t.text,coins:t.coins,em:taskEmoji(t.text)}));
   if(PASTE.mode==='replace'){k.tasks=items;roll(k);k.day.done=[];k.day.bonus=false;k.day.paid={};k.day.bonusGiven=0;}else k.tasks=k.tasks.concat(items);n+=L.length;});
  save();PASTE.text='';toast(`할일 ${n}개를 넣었어요`);V.p='list';render();},
 delTask:el=>{const k=kid(el.dataset.k);k.tasks=k.tasks.filter(t=>t.id!==el.dataset.id);save();render();},
 mvTask:el=>{const k=kid(el.dataset.k),i=+el.dataset.i;if(i<=0)return;const t=k.tasks[i];k.tasks[i]=k.tasks[i-1];k.tasks[i-1]=t;save();render();},
 addOne:el=>{const k=kid(el.dataset.k),inp=$('#add_'+k.id);if(!inp)return;const r=parseTasks(inp.value,k.id)[k.id];if(!r.length)return;r.forEach(t=>k.tasks.push({id:uid(),text:t.text,coins:t.coins,diff:t.diff||0,em:taskEmoji(t.text)}));save();render();},
 taskDiff:el=>{const k=kid(el.dataset.k),t=k&&k.tasks.find(x=>x.id===el.dataset.id);if(!t)return;const d=Math.max(0,Math.min(2,+el.dataset.d||0));t.diff=d;t.coins=Math.max(0,(S.set.def||1)+d);save();render();},
 backupFile:()=>exportStateFile(),
 snapRestore:el=>{const i=+el.dataset.i;confirmBox('자동 백업으로 되돌릴까요?','지금 기록은 이 백업 시점으로 바뀌어요. 지금 상태도 자동 백업에 남습니다.',()=>{if(restoreSnapshot(i)){toast('백업으로 되돌렸어요');go({s:'home'});}else toast('이 백업은 불러올 수 없어요');});},
 resetDay:el=>{const k=kid(el.dataset.k);confirmBox(`${esc(k.name)}의 오늘 체크를 모두 풀까요?`,'이미 받은 코인은 그대로 있어요. 다시 체크해도 코인은 한 번만 지급돼요.',()=>{k.day.done=[];k.day.bonus=false;k.day.paid={};k.day.bonusGiven=0;save();render();});},
 clearTasks:el=>{const k=kid(el.dataset.k);confirmBox(`${esc(k.name)}의 할일을 모두 지울까요?`,'코인과 산 물건은 그대로 있어요.',()=>{k.tasks=[];k.day.done=[];k.day.bonus=false;k.day.paid={};k.day.bonusGiven=0;save();render();});},
 adj:el=>{const k=kid(el.dataset.k),a=+el.dataset.a;addCoins(k,a,a>0?'부모님이 줬어요':'부모님이 뺐어요','부모조정');save();render();},
 color:el=>{const k=kid(el.dataset.k);k.color=el.dataset.c;save();render();},
 addKid:()=>{const used=S.kids.map(k=>k.color);const c=COLORS.find(x=>!used.includes(x))||COLORS[0];S.kids.push(freshKid('새 아이',c,'mon'));save();render();toast('이름을 바꿔 주세요');},
 delKid:el=>{const k=kid(el.dataset.k);confirmBox(`${esc(k.name)}${josa(k.name,'을','를')} 지울까요?`,'이 아이의 할일, 코인, 산 물건이 모두 지워져요.',()=>{S.kids=S.kids.filter(x=>x.id!==k.id);save();render();});},
 sound:()=>{S.set.sound=!S.set.sound;save();render();},
 newPin:()=>setPin(()=>render()),
 backup:()=>backupModal(),
 restore:()=>restoreModal(),
 wipe:()=>confirmBox('정말 모두 지울까요?','코인, 할일, 산 물건, 비밀번호가 모두 처음으로 돌아가요. 자동 백업은 남아 있어요.',()=>{S=fresh();save(true);go({s:'home'});})
};

app.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el||!app.contains(el))return;const f=ACT[el.dataset.act];if(f)f(el,e);});
app.addEventListener('input',e=>{if(e.target.id==='pasteBox')updatePreview();});
app.addEventListener('change',e=>{const el=e.target,c=el.dataset.chg;if(!c)return;
 if(c==='coins'){const k=kid(el.dataset.k),t=k&&k.tasks.find(x=>x.id===el.dataset.id);if(t){t.coins=Math.max(0,Math.min(999,parseInt(el.value,10)||0));save();}}
 if(c==='name'){const k=kid(el.dataset.k),v=el.value.trim().slice(0,8);if(k&&v){k.name=v;save();}}
 if(c==='col'){const k=kid(el.dataset.k);if(k){k.col=el.value==='robot'?'robot':'mon';save();render();}}
 if(c==='def'||c==='bonus'){S.set[c]=Math.max(0,Math.min(999,parseInt(el.value,10)||0));save();}
 if(c==='importFile'){importStateFile(el.files&&el.files[0]);el.value='';}
});
app.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id&&e.target.id.startsWith('add_'))ACT.addOne({dataset:{k:e.target.id.slice(4)}});});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!document.querySelector('.ov')&&V.s!=='parent')render();});
window.addEventListener('storage',e=>{if(e.key===KEY){S=load();render();}});
let lastLand=window.matchMedia?matchMedia('(min-aspect-ratio:1/1)').matches:false;
window.addEventListener('resize',()=>{if(!window.matchMedia)return;const l=matchMedia('(min-aspect-ratio:1/1)').matches;if(l!==lastLand){lastLand=l;if(V.s==='kid'&&V.t==='room')render();}});
setInterval(()=>{if(!$('#scene')||document.querySelector('.ov')||document.querySelector('.placed.drag'))return;
 const host=(V.visit&&V.visit!==V.k)?kid(V.visit):kid(V.k);if(!host)return;
 const sig=(V.visit||'')+'|'+host.room.placed.filter(p=>p.t==='char').map(p=>p.u+(canWork(host,p)?'1':'0')).join(',');
 if(sig!==ROOMSIG){ROOMSIG=sig;render();}},5000);
setInterval(()=>{const before=S.kids.map(k=>k.day.date).join();S.kids.forEach(roll);if(S.kids.map(k=>k.day.date).join()!==before){save();if(!document.querySelector('.ov')&&V.s!=='parent')render();}},60000);
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
/* ---------- boot: 저장된 데이터 불러오기 (모든 모듈 준비 후) ---------- */
S=load();if(S&&S.kids)S.kids.forEach(starterGift);
render();
window.__kc={pixelize,rebuildCust,parseTasks,get S(){return S;},SG_KINDS,shopLvNow,shopLvOfItem,shopLvOfChar,shopUpInfo,shopBanner,shopViewBody,tobotCenterView,islandVillageHTML,VILL_BLD,taskWild,SHOP_LV_COST,clockQ,clockSVG,mathQ,TYPES,typeOf,typeMult,TYPE_BY_ID,UNLOCKS,GYMS,BADGES,LICENSES,UNLOCK_BY_ID,unlockDef,regionReqs,regionOpen,travelTo,startWildBattle,setWild:(k,id)=>setWild(k,{id,fails:0}),getWild:()=>currentWild(),snapshots,pushSnapshot,restoreSnapshot,roll,ledgerModal,ECON,taskCoins,recalcStreak,parseStateText,stateText,exportStateFile,newDay,wildOf,clearWild,snapshots,pushSnapshot,restoreSnapshot,roll,ledgerModal,ECON,taskCoins,recalcStreak,parseStateText,stateText,exportStateFile,doHeal,hpOf,saveBattleHp,maybeWild,TRAINER_REF:GYMS,MONS,ROBOTS,POKES,TOBOTS,CHARS,ITEMS,THEMES,ACT,charById,charURL,avatarURL,charCard,lvOf,upCost,statsFor,get B(){return B;},get V(){return V;},go,render,save,kid,shopView,battleView,startBattle,battleCmd,partyOf,openSwitch,TRAINERS,evoQuestState,combineQuestState,EVO_QUESTS,COMBINE_QUESTS,doEvolve,FORMS,formOf,formDef,statsFor,battleFormSet,bankOf,shopState,shopRevenue,shopModal,tapPlaced,battleBag,throwBall,catchChance,catchInto,islandWild,maybeWild,welcomeQuiz,dittoCheck,THEME_SPAWNS,dexModal,dexCount,ballEmoji,dadQuiz,dadView,get WILD(){return currentWild();},get SG(){return SG;},get SGT(){return SGT;},sgStart,sgAns,sgFinish,sgMake,HANJA,ENG,studyLeft,studySection};
