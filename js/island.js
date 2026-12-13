/* 할일 코인 섬 — island.js (V2.0 1차 모듈 분리) */
'use strict';
/* ---------- island jobs (모동숲 스타일) ---------- */
const JOB_COOL=60000, JOB_FIRST=20000, JOB_MAXDAY=ECON.jobsMax;
const BASE_JOBS=[
 {id:'berry',em:'🍎',name:'열매 따기',doing:'열매 따는 중',verb:'열매를 따와서'},
 {id:'shell',em:'🐚',name:'조개 줍기',doing:'조개 줍는 중',verb:'조개를 주워 와서'},
 {id:'water',em:'💧',name:'꽃에 물주기',doing:'물 주는 중',verb:'꽃에 물을 주고 와서'},
 {id:'fish',em:'🎣',name:'낚시하기',doing:'낚시하는 중',verb:'물고기를 낚아 와서'},
 {id:'shake',em:'🌳',name:'나무 흔들기',doing:'나무 흔드는 중',verb:'나무를 흔들어서'},
 {id:'star',em:'⭐',name:'별조각 찾기',doing:'별조각 찾는 중',verb:'별조각을 찾아 와서'},
 {id:'patrol',em:'🤖',name:'순찰하기',doing:'순찰하는 중',verb:'섬을 순찰하고 와서'}
];
function jobByKey(key){
 if(key&&key.slice(0,5)==='shop_'){const it=itemById(key.slice(5));if(it&&it.shop)return Object.assign({id:key,shop:1},it.shop);}
 return BASE_JOBS.find(j=>j.id===key)||BASE_JOBS[0];
}
function shopJobs(k){const out=[];(k.room.placed||[]).forEach(p=>{if(p.t!=='item')return;const it=itemById(p.id);if(it&&it.shop)out.push(Object.assign({id:'shop_'+it.id,shop:1},it.shop));});return out;}
function assignJob(k,p,ch){
 const shops=shopJobs(k),robot=ch&&(ch.type==='robot'||ch.type==='tobot');
 let job;
 if(shops.length)job=shops[Math.floor(Math.random()*shops.length)];
 else{const list=BASE_JOBS.filter(j=>robot?true:j.id!=='patrol');job=list[Math.floor(Math.random()*list.length)];}
 p.job=job.id;return job;
}
function startJob(k,p,ch,first){const j=assignJob(k,p,ch);p.jobAt=Date.now()-(first?(JOB_COOL-JOB_FIRST):0);return j;}
function jobReady(p){return !!p.jobAt&&Date.now()-(p.jobAt||0)>=JOB_COOL;}
function canWork(k,p){return p.t==='char'&&jobReady(p)&&(k.day.islandJobs||0)<JOB_MAXDAY;}
const GACHA_COST=150;
function battleLeft(k){return Math.max(0,doneCount(k)-(k.day.battles||0));}
/* ---------- party HP (persisted) ---------- */
function hpOf(k,id){const m=(k&&k.hpMap)||{};return (typeof m[id]==='number')?m[id]:null;}
function maxHpOf(k,id){const ch=charById(id);if(!ch)return 1;return statsFor(ch,lvOf(k,id),formOf(k,id)).hp;}
function hpPctOf(k,id){const h=hpOf(k,id);if(h===null)return 1;return Math.max(0,Math.min(1,h/maxHpOf(k,id)));}
function isFainted(k,id){const h=hpOf(k,id);return h!==null&&h<=0;}
function partyFainted(k){const p=partyOf(k);return p.length>0&&p.every(id=>isFainted(k,id));}
function saveBattleHp(){
 if(!B||!B.k)return;const k=kid(B.k);if(!k)return;
 k.hpMap=k.hpMap||{};
 (B.meParty||[]).forEach(f=>{if(f&&f.id&&(k.chars||[]).indexOf(f.id)>=0)k.hpMap[f.id]=Math.max(0,Math.round(f.hp));});
}
function gachaCard(k){
 const lvLock=shopLvNow(k)<3;
 return `<button class="item gacha${lvLock?' lvlock':''}" data-act="${lvLock?'shopLock':'gacha'}"${lvLock?' data-lv="3"':''}><span class="tier t2">뽑기</span><div class="art">${img(ballURL('normal'),'','랜덤 포켓몬')}</div><div class="nm">랜덤 포켓몬 뽑기</div><div class="ds">보통 55% · 특별 25% · 희귀 13% · 전설 7%</div>${lvLock?'<span class="price lvreq">🔒 상점 Lv.3 필요</span>':priceTag(k,GACHA_COST)}</button>`;
}
function jobReward(job,lv){return (job&&job.shop)?2:1;}
function collectJob(k,p,ch,el){
 const job=jobByKey(p.job),a=jobReward(job,lvOf(k,ch.id));
 k.day.islandJobs=(k.day.islandJobs||0)+1;
 floatAt(el,'🪙 +'+a);
 addCoins(k,a,'섬일: '+job.name,'섬일');
 toast('🪙 '+cname(k,ch)+'가 '+job.verb+' +'+a+'코인!');
 startJob(k,p,ch,false);
 save();render();ding('job');bumpCoins();
}
/* ---------- 옆 섬 놀러가기 ---------- */
function giftDone(me,host){return ((me.day.visitGifts||{})[host.id])===today();}
function guestHTML(me,host){
 if(!host)return '';
 const pch=me.partner&&charById(me.partner);if(!pch)return '';
 return `<div class="placed char guest" data-u="guest_${me.id}" style="left:72%;top:86%;z-index:980"><span class="cw">${img(charURL(pch))}</span><span class="lvmini">방문 중 ⛵</span><span class="job hello">안녕! 💛</span></div>`;
}
function visitChips(k){
 const others=S.kids.filter(o=>o.id!==k.id);if(!others.length)return '';
 const cur=V.visit||'';
 return `<div class="visitrow"><span class="vlab">⛵ 놀러가기</span>${others.map(o=>`<button class="chip ${cur===o.id?'on':''}" data-act="visit" data-id="${o.id}">${esc(o.name)}의 섬</button>`).join('')}${cur?`<button class="chip home" data-act="visit" data-id="">🏝️ 내 섬</button>`:''}</div>`;
}
function jobBadge(k,p){
 if(V.visit&&V.visit!==k.id)return '';
 if(!p.job)return '';
 const j=jobByKey(p.job);
 if(canWork(k,p))return `<span class="job ready">🪙 받아가!</span>`;
 if((k.day.islandJobs||0)>=JOB_MAXDAY)return `<span class="job done">😴 오늘은 끝</span>`;
 return `<span class="job work">${j.em} ${esc(j.doing)}</span>`;
}
let WALK=null;
function stopWalk(){if(WALK){clearInterval(WALK);WALK=null;}}
function startWalk(){stopWalk();WALK=setInterval(walkTick,2400);}
function walkTick(){
 const scene=document.querySelector('#scene');
 if(!scene){stopWalk();return;}
 if(document.querySelector('.ov')||document.querySelector('.placed.drag'))return;
 const host=(V.visit&&V.visit!==V.k)?kid(V.visit):kid(V.k);
 const k=host||kid(V.k);if(!k)return;
 scene.querySelectorAll('.placed.char').forEach(el=>{
  const p=(k.room.placed||[]).find(x=>x.u===el.dataset.u);
  const cx=parseFloat(el.style.left||'50'),cy=parseFloat(el.style.top||'60');
  const dx=Math.random()*20-10,dy=Math.random()*12-6;
  const nx=Math.max(10,Math.min(90,cx+dx)),ny=Math.max(77,Math.min(84,cy+dy));
  el.style.left=nx.toFixed(1)+'%';el.style.top=ny.toFixed(1)+'%';el.style.zIndex=Math.round(ny*10);
  el.classList.toggle('flip',dx<0);
  if(p&&!host){p.x=+nx.toFixed(1);p.y=+ny.toFixed(1);p.dir=dx<0?-1:1;}
 });
}
function tapGuest(me,host,p,el){
 const ch=charById(p.id);
 if(!ch){floatAt(el,'친구 섬 물건이에요');return;}
 const robot=ch.type==='robot'||ch.type==='tobot';
 if(robot){p.v=!p.v;save();ding('trans');buzz();render();const n=document.querySelector(`.placed[data-u="${p.u}"]`);
  const t=p.v?'⚡ 트랜스포메이션!':'🤖 로봇 모드!';
  floatAt(n,t);toast(t+' '+cname(me,ch));return;}
 floatAt(el,'안녕! 놀러 왔어 💛');
 el.classList.remove('jump');void el.offsetWidth;el.classList.add('jump');buzz();
}
function shopView(k){return harborStyle()+shopViewBody(k);}
function shopBanner(k){
 const lv=shopLvNow(k),inf=shopUpInfo(k);
 const bs=(k.shopBuilders||[]).map(id=>charById(id)).filter(Boolean).map(ch=>cname(k,ch));
 return `<div class="shopup ${lv>=3?'max':''}"><div class="su-l"><span class="su-em">${bldSVG(VILL_BLD.find(b=>b.f===V.st&&!b.boat)||VILL_BLD[0])}</span><div><b>우리 섬 상점 Lv.${lv}${lv>=3?' <span style="font-size:13px">(최고급 백화점 ✨)</span>':''}</b>
  <small>${lv>=3?'하이퍼·마스터볼과 희귀 아이템, 멋진 건물까지 다 있어요!':lv===2?'슈퍼볼·중급 아이템·건물까지 팔아요':'몬스터볼·기본 아이템을 팔아요'}</small></div></div>
  ${inf?`<button class="su-b" data-act="shopUp">🪙 ${inf.cost}코인으로 Lv.${inf.to} ${inf.to===2?'넓히기':'백화점 만들기'}!</button>`:''}
  ${bs.length?`<div class="su-build">🔨 ${esc(bs.join('·'))}${josa(bs[bs.length-1],'이','가')} 지어 줬어요</div>`:''}
  <details><summary>가게 이용 안내</summary><div class="su-note">🛍️ 우리 섬 상점은 볼·아이템·섬 꾸미기를 파는 가게예요. 친구는 팔지 않아요 — 포켓몬은 야생에서 볼로 잡고, 또봇은 🤖 또봇센터에서 영입해요!</div></details></div>`;
}
function shopViewBody(k){
 let st=V.st||'toy';
 if(st!=='theme'&&st!=='mom'&&st!=='dad'&&!CATS.some(c=>c[0]===st))st='toy';
 const isGoal=(kind,id)=>k.goal&&k.goal.kind===kind&&k.goal.id===id;
 const tabs=CATS.concat([['theme','🏝️ 섬 바꾸기'],['mom','🎁 엄마상점'],['dad','👨 아빠']]);
 const dc=dexCount(k);
 const chipsHTML=`<button class="dexbtn" data-act="dex">📖 도감 (${dc.got}/${dc.total})</button><div class="chips">${tabs.map(a=>{const g=tabGate(a[0]),lk=g&&!unlockDef(k,g);return `<button class="chip ${st===a[0]?'on':''}${lk?' locked':''}" data-act="shopTab" data-st="${a[0]}">${lk?'🔒 ':''}${a[1]}</button>`;}).join('')}</div>`;
 const title=tabs.find(a=>a[0]===st)?.[1]||'우리 섬 상점';
 const show=body=>`<div class="market"><aside class="marketSide">${shopBanner(k)}${chipsHTML}</aside><div class="marketMain"><h2>${esc(title)}</h2>${body}<details><summary>섬 발전 단계 보기</summary>${roadHTML(k)}</details></div></div>`;
 const gate=tabGate(st);
 if(gate&&!unlockDef(k,gate))return show(lockCardHTML(k,UNLOCK_BY_ID[gate]));
 let html='';
 if(st==='theme') html=themeTabHTML(k,isGoal);
 else if(st==='mom') html=null;
 else html=(st==='house'?'<div class="jobhint">🏪 가게·건물을 섬에 놓으면 포켓몬이 그 건물에서 일하고 코인을 더 벌어와요!</div>':'')+ITEMS.filter(i=>i.cat===st).map(it=>{const c=ownedCount(k,it.id),tr=tierOf(it.price),needLv=shopLvOfItem(it),lvLock=needLv>shopLvNow(k);
  return `<button class="item${lvLock?' lvlock':''}" data-act="${lvLock?'shopLock':'buy'}" data-kind="item" data-id="${it.id}"${lvLock?` data-lv="${needLv}"`:''}><span class="tier ${tr[0]}">${tr[1]}</span>${it.shop?'<span class="shopbadge">일자리</span>':''}${c?`<span class="cnt">${c}개</span>`:isGoal('item',it.id)?'<span class="goalmark">🎯</span>':''}<div class="art">${img(itemURL(it,22),'',it.name)}</div><div class="nm">${it.name}</div>${lvLock?`<span class="price lvreq">🔒 상점 Lv.${needLv} 필요</span>`:priceTag(k,it.price)}</button>`;}).join('');
 if(st==='mom')return show(momShopView(k));
 if(st==='dad')return show(dadView(k));
 return show(`<div class="grid">${html}</div>`);
}
function themeTabHTML(k,isGoal){
 return THEMES.map(th=>{
  const own=k.themes.includes(th.id),on=k.room.theme===th.id,open=regionOpen(k,th.id),reqs=regionReqs(k,th.id);
  return `<button class="item themeitem" data-act="useTheme" data-id="${th.id}">${isGoal('theme',th.id)?'<span class="goalmark">🎯</span>':''}
   <div class="themeprev">${img(islandURL(th,40,30),'',th.name)}</div><div class="nm">${th.name}</div><div class="ds">${th.region||''}</div>
   ${own?`<span class="owned">${on?'지금 여기 살아요':'이 섬으로 가기'}</span>`
     :`<div class="reqlist">${reqs.length?reqs.map(r=>`<div class="${r.ok?'ok':''}">${r.ok?'✅':'⬜'} ${esc(r.txt)}</div>`).join(''):'<div class="ok">✅ 언제나 갈 수 있어요</div>'}</div>${open?`<span class="owned" style="background:var(--kc)">🚀 출발하기 · ${th.price}코인</span>`:'<span class="owned" style="background:#b9a68c">🔒 아직 못 가요</span>'}`}
  </button>`;
 }).join('')+`<div class="jobhint" style="grid-column:1/-1">🚗 다른 지방으로 가려면 또봇이 필요해요! 신오는 또봇 타이탄, 칼로스는 트라이탄·쿼트란, 팔데아는 기가세븐 합체가 필요해요.</div>`;
}
/* ---------- unlock UI ---------- */
function lockCardHTML(k,u){
 const can=k.coins>=u.need;
 return `<div class="lockcard"><div class="e">🔒</div><h3>${u.em} ${esc(u.name)}${josa(u.name,'이','가')} 아직 닫혀 있어요!</h3>
  <p>${esc(u.desc)}</p>
  <button class="btn pri" data-act="unlock" data-id="${u.id}" ${can?'':'disabled'}>🪙 ${u.need}코인으로 ${u.id==='battle'?'열기':'상점 열기'}!</button>
  ${can?'':`<div class="need">코인이 ${u.need-k.coins}개 더 필요해요!</div>`}</div>`;
}
function roadHTML(k){
 const n=unlockedCount(k),next=UNLOCKS.find(u=>!unlockDef(k,u.id));
 return `<div class="road"><div class="roadh">🏝️ 섬 발전 단계 <span>${n}/${UNLOCKS.length} 열림${next?` · 다음은 ${next.em} ${esc(next.name)} (${next.need}코인)`:''}</span></div>
  <div class="roadsteps">${UNLOCKS.map((u,i)=>{const on=unlockDef(k,u.id);
   return `${i?'<span class="ra">▶</span>':''}<div class="rs ${on?'on':''} ${next&&next.id===u.id?'now':''}">${on?'✅':u.em}<b>${esc(u.name)}</b><small>${u.need}코인</small></div>`;}).join('')}</div></div>`;
}
function lockModal(k,u){
 if(!u)return;const can=k.coins>=u.need;
 modal(`<div class="bigart" style="font-size:52px">🔒</div><h2>${u.em} ${esc(u.name)}${josa(u.name,'이','가')} 아직 닫혀 있어요!</h2>
  <p>${esc(u.desc)}</p>
  <button class="btn pri" data-m="u" style="width:100%" ${can?'':'disabled'}>🪙 ${u.need}코인으로 ${u.id==='battle'?'열기':'상점 열기'}!</button>
  ${can?'':`<div class="qneed">코인이 ${u.need-k.coins}개 더 필요해요!</div>`}
  <div class="btns"><button class="btn" data-m="x">닫기</button></div>`,
  m=>{if(m==='x'){closeModal();return;}if(m==='u'){doUnlock(k,u.id);}});
}
function doUnlock(k,id){
 const u=UNLOCK_BY_ID[id];if(!u)return;
 k.unlocks=k.unlocks||{};
 if(k.unlocks[id]){closeModal();return;}
 if(k.coins<u.need){toast('코인이 '+(u.need-k.coins)+'개 더 필요해요!');return;}
 addCoins(k,-u.need,'섬 열기: '+u.name,'해금');
 k.unlocks[id]=true;save();
 closeModal();
 if(V.s==='kid')V.st=u.tab;
 ding('big');confetti(['🎉','✨','🏝️','⭐','💛']);bumpCoins();render();
 setTimeout(()=>{modal(`<div class="bigart" style="font-size:58px">${u.em}</div><h2>🎉 ${esc(u.name)}${josa(u.name,'이','가')} 섬에 열렸어요!</h2><p>${esc(u.desc)}</p>${u.hint?`<div class="unlockhint">${esc(u.hint)}</div>`:''}<div class="btns"><button class="btn pri" data-m="x">바로 이용하기</button></div>`,m=>{if(m==='x')closeModal();});},140);
}
function unlockAllFor(k){
 if(!k)return;
 k.unlocks=k.unlocks||{};
 UNLOCKS.forEach(u=>{k.unlocks[u.id]=true;});
 save();
}
/* ---------- 상점 레벨 업그레이드: 코인 + 수리 친구 ---------- */
function shopUpgradeModal(k,pick,needLv){
 const lv=shopLvNow(k),inf=shopUpInfo(k);
 if(!inf){toast('우리 섬 상점은 이미 최고급 백화점이에요 ✨');return;}
 const own=k.chars.map(id=>charById(id)).filter(Boolean);
 const need=Math.min(inf.workers,Math.max(1,own.length));
 const sel=(pick||[]).filter(id=>own.some(c=>c.id===id)).slice(0,need);
 const canCoins=k.coins>=inf.cost;
 const head=(needLv&&needLv>lv)?`<div class="qneed" style="margin:0 0 10px">이 물건은 <b>상점 Lv.${needLv}</b>부터 살 수 있어요!</div>`:'';
 if(!own.length){
  modal(`<div class="bigart" style="font-size:52px">🔨</div><h2>상점을 넓히려면 친구가 필요해요!</h2>${head}
   <p>상점을 넓히려면 <b>코인 + 수리해 줄 친구</b>가 필요해요.<br>포켓몬은 야생에서 볼로 잡고, 또봇은 🤖 또봇센터에서 영입해요!</p>
   <button class="btn pri" data-m="tbc" style="width:100%">🤖 또봇센터 가 보기</button>
   <div class="btns"><button class="btn" data-m="x">닫기</button></div>`,
   m=>{if(m==='x'){closeModal();return;}if(m==='tbc'){closeModal();go({s:'kid',k:k.id,t:'tobotcenter'});}});
  return;
 }
 modal(`<div class="bigart" style="font-size:52px">🔨</div><h2>🏪 상점 Lv.${inf.from} → Lv.${inf.to}</h2>${head}
  <p>🔨 상점을 넓히려면 <b>코인 + 수리해 줄 친구</b>가 필요해요!<br><b>🪙 ${inf.cost}코인</b>을 쓰고, 수리할 친구 <b>${need}마리</b>를 골라 주세요.</p>
  <div class="shopstat">내 지갑 🪙 ${k.coins}${canCoins?'':` · <b style="color:#d64545">${inf.cost-k.coins}코인 더 필요!</b>`}</div>
  <div class="builderchips">${own.map(ch=>{const on=sel.includes(ch.id),full=!on&&sel.length>=need;
   return `<button class="bch ${on?'on':''}" data-m="p:${ch.id}" ${full?'disabled':''}>${img(charURL(ch))}${esc(cname(k,ch))}<small>Lv.${lvOf(k,ch.id)}</small></button>`;}).join('')}</div>
  <div class="qneed" style="color:#8a6a48">${sel.length}/${need}마리 골랐어요</div>
  <button class="btn pri" data-m="go" style="width:100%" ${(canCoins&&sel.length===need)?'':'disabled'}>🔨 수리 시작!</button>
  <div class="btns"><button class="btn" data-m="x">나중에</button></div>`,
  m=>{if(m==='x'){closeModal();return;}
   if(m&&m.indexOf('p:')===0){const id=m.slice(2);const np=sel.includes(id)?sel.filter(x=>x!==id):sel.concat([id]);shopUpgradeModal(k,np,needLv);return;}
   if(m==='go'){doShopRepair(k,inf,sel);}});
}
function doShopRepair(k,inf,sel){
 const names=sel.map(id=>cname(k,charById(id)));
 const who=names.length>1?`${names[0]}와 ${names[1]}`:names[0];
 modal(`<div class="repair"><div class="rbig">🏪</div><div class="rham">🔨</div><h2>🔨 ${esc(who)}${josa(who,'이','가')} 상점에 들어가 뚝딱뚝딱 수리하고 있어요!</h2><p>잠깐만 기다려 주세요…</p></div>`);
 ding('big');buzz();
 setTimeout(()=>{
  addCoins(k,-inf.cost,'상점 넓히기 Lv.'+inf.to,'상점');
  k.shopLv=inf.to;
  k.shopBuilders=(k.shopBuilders||[]).concat(sel).slice(-6);
  save();closeModal();render();
  ding('win');confetti(['🔨','✨','🏪','⭐','🎉']);
  modal(`<div class="bigart" style="font-size:56px">🏪✨</div><h2>🎉 수리 완료!</h2><p>우리 섬 상점이 <b>Lv.${inf.to}</b>로 커졌어요!<br>${esc(names.join('·'))}${josa(names[names.length-1],'이','가')} 멋지게 고쳐 줬어요.</p>${inf.to===2?'<div class="unlockhint">💡 이제 슈퍼볼·중급 아이템·건물을 살 수 있어요!</div>':'<div class="unlockhint">💡 이제 하이퍼·마스터볼과 희귀 아이템, 멋진 건물까지 다 있어요!</div>'}<div class="btns"><button class="btn pri" data-m="x">좋아요!</button></div>`,m=>{if(m==='x')closeModal();});
 },1900);
}
/* ---------- 🤖 또봇센터 (정비 · 영입 · 합체) ---------- */
function tobotCenterView(k){
 const isGoal=(kind,id)=>k.goal&&k.goal.kind===kind&&k.goal.id===id;
 const hurt=Object.keys(k.hpMap||{}).length;
 const myTobots=k.chars.map(id=>charById(id)).filter(c=>c&&(c.type==='tobot'||c.type==='robot'));
 const single=TOBOTS.filter(ch=>!ch.need&&(!ch.regionOnly||k.chars.includes(ch.id)));
 const fusion=TOBOTS.filter(ch=>ch.need);
 const hpPill=c=>{const h=hpOf(k,c.id);const p=h===null?1:Math.max(0,Math.min(1,h/maxHpOf(k,c.id)));return `<span class="hpmini"><i style="width:${Math.round(p*100)}%"></i></span>`;};
 return `<div class="tbc">
  <div class="tbchead"><span class="tbh-em">🤖</span><div class="tbh-tx"><b>🔧 또봇센터</b><small>또봇은 여기서! 정비 · 영입 · 합체</small></div></div>
  <div class="tbcbox ${hurt?'hurt':'ok'}">
   <div class="tbclab">${hurt?`🔧 지친 또봇 ${hurt}마리를 고쳐요`:'💛 지금은 모두 건강해요!'}</div>
   ${myTobots.length?`<div class="tbcparty">${myTobots.slice(0,8).map(c=>`<span class="tbcchip">${img(charURL(c))}<b>${esc(cname(k,c))}</b>${hpPill(c)}</span>`).join('')}</div>`:''}
   <button class="btn pri" data-act="tbcHeal" style="width:100%" ${k.coins>=1?'':'disabled'}>🪙 1코인으로 전원 100% 정비!</button>
   ${k.coins<1?'<div class="qneed">할일이나 공부 퀴즈로 1코인을 벌어 오세요!</div>':''}
  </div>
  <div class="sectitle">🤖 또봇 영입 · 큐브로 만나기</div>
  <div class="grid">${single.map(ch=>charCard(k,ch,isGoal)).join('')}</div>
  <div class="jobhint" style="margin:0 0 12px">📍 지방 한정 또봇(해양로봇·우주셔틀·황금대장 등)은 그 지방 섬에서만 만날 수 있어요!</div>
  <div class="sectitle">⚡ 인티그레이션 (합체)</div>
  <div class="grid">${fusion.map(ch=>charCard(k,ch,isGoal)).join('')}</div>
  <div class="jobhint" style="margin:0 0 12px">합체는 <b>가족 미션</b>을 완료하면 돼요. X·Y·Z를 모아 타이탄·트라이탄·기가세븐까지!</div>
  <div class="sectitle">🚗 변신로봇 영입</div><div class="grid">${ROBOTS.map(ch=>charCard(k,ch,isGoal)).join('')}</div>
  <div class="tbcnote">💡 배틀에서 또봇을 톡 누르면 ⚡트랜스포메이션 / 🤖로봇 모드로 바뀌어요.</div>
 </div>`;
}
/* ---------- pokemon / tobot center ---------- */
function centerName(k){return isRobotKid(k)?'또봇 센터':'포켓몬 센터';}
function centerBarHTML(k){
 return `<div class="centerbar"><button class="btn center" data-act="center">${isRobotKid(k)?'🔧 또봇 센터':'🏥 포켓몬 센터'}<span style="font-size:12px;font-weight:800;opacity:.85">· 1코인</span></button></div>`;
}
function centerModal(k){
 const robot=isRobotKid(k),any=(k.hpMap&&Object.keys(k.hpMap).length>0);
 modal(`<div class="bigart" style="font-size:52px">${robot?'🔧':'🏥'}</div><h2>${robot?'🤖 또봇 센터':'🏥 포켓몬 센터'}</h2>
  <p>${robot?'🔧 정비사: 손상된 또봇들을 모두 수리할까요?':'👩‍⚕️ 간호순: 어서 오세요! 지친 포켓몬들을 모두 건강하게 치료할까요?'}</p>
  ${any?'':'<div class="bankhint">지금은 모두 건강해요! 💛</div>'}
  <button class="btn pri" data-m="heal" style="width:100%" ${k.coins>=1?'':'disabled'}>🪙 1코인으로 전원 완전 회복!</button>
  ${k.coins<1?'<div class="qneed">할일이나 공부 퀴즈로 1코인을 벌어 오세요!</div>':''}
  <div class="btns"><button class="btn" data-m="x">닫기</button></div>`,
  m=>{if(m==='x'){closeModal();return;}if(m==='heal')doHeal(k);});
}
function tiredModal(k){
 modal(`<div class="bigart" style="font-size:52px">😵</div><h2>🏥 모두 지쳤어요!</h2><p>${isRobotKid(k)?'또봇들이 모두 지쳐서 싸울 수 없어요.<br>또봇 센터에서 정비하고 오세요!':'포켓몬들이 모두 지쳐서 싸울 수 없어요.<br>포켓몬 센터에서 치료하고 오세요!'}</p>
  <button class="btn pri" data-m="heal" style="width:100%" ${k.coins>=1?'':'disabled'}>🪙 1코인으로 전원 완전 회복!</button>
  ${k.coins<1?'<div class="qneed">할일이나 공부 퀴즈로 1코인을 벌어 오세요!</div>':''}
  <div class="btns"><button class="btn" data-m="x">닫기</button></div>`,
  m=>{if(m==='x'){closeModal();return;}if(m==='heal')doHeal(k);});
}
function doHeal(k){
 if(k.coins<1){toast('코인이 1개 필요해요. 할일이나 공부 퀴즈로 벌어 와요!');return;}
 addCoins(k,-1,centerName(k)+' 치료','센터');
 k.hpMap={};save();closeModal();
 ding('heal');confetti(['✨','💛','⭐']);
 render();
 toast(isRobotKid(k)?'🔧 또봇 센터 정비 완료! 모든 또봇이 100% 풀파워가 됐어요!':'✨ 삐삐삐~ 뾰로롱! 모든 포켓몬이 100% 건강해졌어요!');
}
/* ---------- license exam ---------- */
function licenseModal(k,id){
 const L=LICENSE_BY_ID[id];if(!L)return;
 const has=!!((k.licenses||{})[id]);
 modal(`<div class="bigart" style="font-size:52px">${L.em}</div><h2>🎓 ${L.name}</h2>
  <p>${L.regions}으로 가려면 면허가 필요해요.<br>5문제 중 <b>${L.pass}문제 이상</b> 맞히면 합격!</p>
  <div class="bankhint">응시료 ${L.cost}코인 · 내 코인 ${k.coins}개</div>
  ${has?'<div class="giftdone">✅ 이미 합격했어요!</div>':''}
  <button class="btn pri" data-m="go" style="width:100%" ${(!has&&k.coins>=L.cost)?'':'disabled'}>🎓 ${L.cost}코인으로 면허 시험 보기!</button>
  ${(!has&&k.coins<L.cost)?`<div class="qneed">코인이 ${L.cost-k.coins}개 더 필요해요!</div>`:''}
  <div class="btns"><button class="btn" data-m="x">닫기</button></div>`,
  m=>{if(m==='x'){closeModal();return;}if(m==='go')startExam(k,L);});
}
function startExam(k,L){
 if(k.coins<L.cost){toast('코인이 '+(L.cost-k.coins)+'개 더 필요해요!');return;}
 addCoins(k,-L.cost,'면허 응시료: '+L.name,'공부');save();
 const qs=sgMake('hanja').slice(0,2).concat(sgMake('eng').slice(0,1)).concat(sgMake('math').slice(0,1)).concat(sgMake('clock').slice(0,1));
 let i=0,okc=0;
 const step=()=>{
  if(i>=qs.length){
   const pass=okc>=L.pass;
   k.licenses=k.licenses||{};if(pass)k.licenses[L.id]=true;
   save();render();
   if(pass){ding('big');confetti(['🎊','📜','✨','⭐']);}else ding('lose');
   modal(`<div class="bigart" style="font-size:56px">${pass?'🎊':'😢'}</div><h2>${pass?'합격! 🎊':'아쉽지만 불합격!'}</h2>
    <p>${okc} / ${qs.length}문제를 맞혔어요.<br>${pass?`🎊 합격! <b>${L.name}</b>${josa(L.name,'을','를')} 땄어요!`:'😢 아쉽지만 불합격! 다시 공부하고 코인을 모아서 재도전해요!'}</p>
    <div class="btns"><button class="btn pri" data-m="x">좋아요</button></div>`,m=>{if(m==='x')closeModal();});
   return;
  }
  const q=qs[i];
  const qh=q.clock?`${clockSVG(q.clock.h,q.clock.m)}<div class="sgqsub">지금 몇 시 몇 분일까요?</div>`:(q.ch?`<div class="hanjabig">${q.ch}</div>`:(q.dir==='e2k'?`<div class="engbig">${esc(q.word)} ${q.em}</div>`:q.dir==='k2e'?`<div class="engbig">${q.em} ${esc(q.mean)}</div>`:`<div class="mathbig ${q.word?'word':''}">${esc(q.txt).replace(/\n/g,'<br>')}</div>`));
  modal(`<div class="bigart" style="font-size:40px">🎓</div><h2>${L.name} ${i+1} / ${qs.length}</h2><div class="sgq">${qh}</div><div class="sgopts">${q.opts.map((o,j)=>`<button class="sgopt" data-m="a${j}">${esc(o)}</button>`).join('')}</div>`,
   m=>{if(!m||m[0]!=='a')return;const j=+m.slice(1);if(j===q.right){okc++;ding('buy');}else ding('hit');i++;setTimeout(step,320);});
 };
 step();
}
/* ---------- region travel ---------- */
function regionLockModal(k,id){
 const th=themeById(id);if(!th)return;
 const reqs=regionReqs(k,id);
 const ride=normalTobots(k)>0||fusionHas(k,['t_titan','t_tri','t_quad','t_giga']);
 const licId=id==='cherry'?'mid':id==='autumn'?'high':'master';
 const needLic=(id==='cherry'||id==='autumn'||id==='night')&&!((k.licenses||{})[licId]);
 modal(`<div class="bigart" style="font-size:52px">${th.rem||'🏝️'}</div><h2>${esc(th.region)} · ${esc(th.name)}</h2>
  <p>${reqs.map(r=>`${r.ok?'✅':'⬜'} ${esc(r.txt)}`).join('<br>')}</p>
  ${ride?'':'<div class="qneed">🚗 다른 지방으로 멀리 가려면 타고 갈 또봇이 필요해요! 🤖 또봇센터에서 또봇을 영입하세요!</div>'}
  ${needLic?`<button class="btn pri" data-m="lic" style="width:100%">🎓 ${LICENSE_BY_ID[licId].cost}코인으로 면허 시험 보기!</button>`:''}
  <div class="btns">${ride?'':'<button class="btn" data-m="tobot">🤖 또봇센터 가기</button>'}<button class="btn" data-m="x">닫기</button></div>`,
  m=>{if(m==='x'){closeModal();return;}
   if(m==='lic'){closeModal();licenseModal(k,licId);return;}
   if(m==='tobot'){closeModal();go({s:'kid',k:k.id,t:'tobotcenter'});return;}});
}
function travelTo(k,id){
 const th=themeById(id);if(!th)return;
 if(!k.themes.includes(id)){
  if(k.coins<th.price){toast('코인이 '+(th.price-k.coins)+'개 더 필요해요');return;}
  addCoins(k,-th.price,'지방 여행: '+th.name,'여행');
  k.themes.push(id);
 }
 const tob=tripTobot(k,id),fused=!!(tob&&tob.need);
 const nm=tob?cname(k,tob):(isRobotKid(k)?'내 로봇':'또봇');
 k.room.theme=id;clearWild(k);
 save();ding('big');confetti(fused?['🚀','✨','⚡','🏝️']:['⚡','✨','🏝️','💛']);render();
 modal(`<div class="bigart">${tob?img(charURL(tob),'pokeart'):'🏝️'}</div><h2>${fused?'🚀 합체 발진!':'⚡ 트랜스포메이션!'}</h2>
  <p>${fused?`🚀 <b>${esc(nm)}</b> 합체 발진! ${esc(th.region)}(${esc(th.name)})으로 날아갑니다!`:`⚡ <b>${esc(nm)}</b> 트랜스포메이션! 부릉부릉~ ${esc(th.region)}(${esc(th.name)})으로 출발!`}</p>
  <div class="btns"><button class="btn pri" data-m="x">좋아요</button></div>`,m=>{if(m==='x')closeModal();});
 setTimeout(()=>{if(k.wild||k.day.wildDone)return;maybeWild(k,1);},900);
}
function dexRegionMap(){const m={};Object.keys(THEME_SPAWNS).forEach(t=>{(THEME_SPAWNS[t]||[]).concat((themeById(t)||{}).tobotSpawns||[]).forEach(id=>{if(!m[id])m[id]=t;});});return m;}
function dexAll(k){return POKES.concat(TOBOTS.filter(t=>t.need||(t.regionOnly&&k.chars.includes(t.id))));}
function dexCount(k){const a=dexAll(k);return {got:a.filter(c=>k.chars.includes(c.id)).length,total:a.length};}
function dexModal(k){
 const robot=false,all=dexAll(k),rm=dexRegionMap();
 const tn={spring:'봄',cherry:'벚꽃',summer:'여름',autumn:'가을',winter:'겨울',night:'밤'};
 const got=all.filter(c=>k.chars.includes(c.id)).length,pct=Math.round(got/all.length*100);
 modal(`<h2>📖 ${robot?'또봇':'포켓몬'} 도감</h2>
  <div class="dexbar"><div class="bar"><i style="width:${pct}%"></i></div><div class="dexnum">도감 완성도: ${got} / ${all.length} (${pct}%)</div></div>
  <div class="dexgrid">${all.map(c=>{const o=k.chars.includes(c.id),tb=tierBadge(c),reg=rm[c.id];
   return `<div class="dexitem ${o?'':'sil'}"><div class="dexart ${o?'':'silart'}">${img(charURL(c),'','')}</div><b>${o?esc(c.name):'???'}</b>${o&&k.caughtBall[c.id]?`<span class="dexball">${ballEmoji(k,k.caughtBall[c.id])}</span>`:''}<span class="dt ${tb[0]}">${tb[1]}</span><small>${reg?'📍 '+REGION_NAME[reg]+'에서만':(robot?'또봇센터·합체':'야생·센터')}</small>${typeBadgeHTML(typeOf(c))}</div>`;}).join('')}</div>
  <div class="btns"><button class="btn" data-m="x">닫기</button></div>`,
  m=>{if(m==='x')closeModal();});
}
function dadView(k){
 const all=dexAll(k);
 const pid=V.dadPick&&charById(V.dadPick)?V.dadPick:null;
 const pc=pid?charById(pid):null;
 const ready=(k.dadClear&&k.dadClear.date===today()&&k.dadClear.id===pid);
 const used=!!k.day.dadDone;
 return `<div class="dadhead"><div class="e">👨</div><div><b>아빠에게 부탁하기</b><div class="sub">퀴즈를 다 풀면 아빠가 섬에 친구를 소환해 줘요!</div></div></div>
  ${used?'<div class="empty" style="padding:16px 12px"><div class="e">🌙</div>오늘은 아빠 소환을 받았어요<div class="s">내일 또 부탁해요!</div></div>':''}
  ${pc?`<div class="dadpick">${img(charURL(pc),'pokeart','')}<div><b>${esc(pc.name)}</b><div class="sub">이 친구를 부탁할까요?</div></div><button class="mini" data-act="dadPick" data-id="">✕</button></div>`:'<p class="roomhint">아래에서 원하는 친구를 골라 보세요</p>'}
  ${pc&&!used?`<button class="btn pri dadbtn" data-act="dadQuizBtn">📚 아빠 미션 퀴즈 도전하기! (5문제)</button>`:''}
  ${ready?`<button class="btn dadbtn" data-act="dadSummon">👨 아빠 확인하고 섬에 소환하기</button>`:''}
  <div class="sectitle">원하는 친구 고르기</div>
  <div class="dexgrid">${all.map(c=>`<button class="dexitem ${pid===c.id?'on':''}" data-act="dadPick" data-id="${c.id}"><div class="dexart">${img(charURL(c),'','')}</div><b>${esc(c.name)}</b><small>${k.chars.includes(c.id)?'보유':'미보유'}</small></button>`).join('')}</div>`;
}
function dadQuiz(k){
 if(!V.dadPick||!charById(V.dadPick)){toast('먼저 부탁할 친구를 골라요');return;}
 const qs=sgMake('hanja').slice(0,2).concat(sgMake('eng').slice(0,1)).concat(sgMake('math').slice(0,1)).concat(sgMake('clock').slice(0,1));
 let i=0,okc=0;
 const step=()=>{
  if(i>=qs.length){
   k.dadClear={id:V.dadPick,date:today()};save();render();
   const ch=charById(V.dadPick);
   ding('win');confetti(['🎉','✨','👨','⭐']);
   modal(`<div class="bigart" style="font-size:52px">👨</div><h2>🎉 퀴즈 올 클리어!</h2><p>${okc} / ${qs.length}문제를 맞혔어요!<br>아빠에게 <b>${esc(ch.name)}</b> 출현 요청 카드가 완성됐어요!</p><button class="btn pri" data-m="summon" style="width:100%">👨 아빠 확인하고 섬에 소환하기</button><div class="btns"><button class="btn" data-m="x">나중에</button></div>`,
    m=>{if(m==='x'){closeModal();render();return;}if(m==='summon'){closeModal();ACT.dadSummon();}});
   return;
  }
  const q=qs[i];
  const qh=q.clock?`${clockSVG(q.clock.h,q.clock.m)}<div class="sgqsub">지금 몇 시 몇 분일까요?</div>`:(q.ch?`<div class="hanjabig">${q.ch}</div>`:(q.dir==='e2k'?`<div class="engbig">${esc(q.word)} ${q.em}</div>`:q.dir==='k2e'?`<div class="engbig">${q.em} ${esc(q.mean)}</div>`:`<div class="mathbig ${q.word?'word':''}">${esc(q.txt).replace(/\n/g,'<br>')}</div>`));
  modal(`<div class="bigart" style="font-size:44px">👨</div><h2>아빠 미션 퀴즈 ${i+1} / ${qs.length}</h2><div class="sgq">${qh}</div><div class="sgopts">${q.opts.map((o,j)=>`<button class="sgopt" data-m="a${j}">${esc(o)}</button>`).join('')}</div>`,
   m=>{if(!m||m[0]!=='a')return;const j=+m.slice(1);
    if(j===q.right){okc++;ding('buy');}else ding('hit');
    i++;setTimeout(step,320);});
 };
 step();
}
function momShopView(k){
 const list=S.momShop||[];
 const coupons=(k.coupons||[]).filter(c=>!c.used);
 const used=(k.coupons||[]).filter(c=>c.used).slice(-5).reverse();
 const dt=ms=>{const d=new Date(ms);return (d.getMonth()+1)+'월 '+d.getDate()+'일';};
 return `${coupons.length?`<div class="sectitle">🎟️ 내 쿠폰함 (${coupons.length}장)</div><div class="cplist">${coupons.map(c=>`<button class="cpcard" data-act="couponOpen" data-cid="${c.id}"><span class="e">${c.em}</span><span class="t"><b>${esc(c.name)}</b><small>${dt(c.boughtAt)} 샀어요 · 눌러서 쓰기</small></span><span class="cpgo">사용</span></button>`).join('')}</div>`:''}
  <div class="sectitle">🛍️ 코인으로 사는 진짜 보상</div>
  <div class="grid">${list.map(it=>{const can=k.coins>=it.price;return `<button class="item momcard" data-act="momBuy" data-id="${it.id}"><div class="art" style="font-size:44px">${it.em}</div><div class="nm">${esc(it.ball?ballLabel(k,it.name):it.name)}</div><span class="price ${can?'':'no'}">${COINS()}${it.price}</span></button>`;}).join('')}</div>
  ${used.length?`<div class="sectitle">✅ 쓴 쿠폰</div><div class="cplist">${used.map(c=>`<div class="cpcard used"><span class="e">${c.em}</span><span class="t"><b>${esc(c.name)}</b><small>사용 완료</small></span></div>`).join('')}</div>`:''}
  <p class="roomhint">코인을 모아서 사면 엄마·아빠가 진짜로 보상을 줘요!<br>쿠폰은 부모님 확인을 받고 써요.</p>`;
}
/* ---------- 섬 안 마을: 픽셀 건물 ---------- */
const VILL_BLD=[
 {f:'shop',nm:'상점',full:'우리 섬 상점',em:'🛍️',roof:'awning',pos:[17,32.6],pal:{w:'#ffe6ac',w2:'#f6d492',r:'#ff5f5f',r2:'#d94040',t:'#a9702f',d:'#8a5a2f',g:'#8ed2f0'}},
 {f:'center',nm:'포켓몬센터',full:'포켓몬 센터',em:'🏥',roof:'dome',pos:[50,31.8],pal:{w:'#fffdf9',w2:'#eef2f7',r:'#ff5f6d',r2:'#d9414f',t:'#c07a86',d:'#bfe9ff',g:'#8ed2f0'}},
 {f:'tobot',nm:'또봇센터',full:'또봇센터',em:'🤖',roof:'flat',pos:[83,32.6],pal:{w:'#dceeff',w2:'#c2ddf7',r:'#4f9df0',r2:'#2f7bd0',t:'#285f9c',d:'#7fc8ff',g:'#8ed2f0'}},
 {f:'dad',nm:'아빠',full:'아빠 상점',em:'👨',un:'dad',roof:'gable',chimney:1,pos:[18,45.6],pal:{w:'#fff0d6',w2:'#ffe2b5',r:'#5fbf6b',r2:'#429a4e',t:'#8a6a48',d:'#a06a3a',g:'#8ed2f0'}},
 {f:'mom',nm:'엄마',full:'엄마 상점',em:'🎁',un:'mom',roof:'gable',pos:[50,44.8],pal:{w:'#ffe9f2',w2:'#ffd4e4',r:'#ff8fb8',r2:'#e0688f',t:'#b5708f',d:'#a06a3a',g:'#ffb9d8'}},
 {f:'dex',nm:'도감',full:'포켓몬 도감',em:'📖',roof:'slab',pos:[84,45.6],pal:{w:'#fff6d8',w2:'#ffe9b8',r:'#c98a3c',r2:'#a86e28',t:'#8a6a48',d:'#8a5a2f',g:'#8ed2f0'}},
 {f:'custom',nm:'그림',full:'그림 친구',em:'🎨',roof:'stripe',pos:[32,59.8],pal:{w:'#fffdfa',w2:'#eef2f7',r:'#ffb21e',r2:'#ff8a3c',t:'#d9a44a',d:'#a06a3a',g:'#ffd98f'}},
 {f:'battle',nm:'체육관',full:'포켓몬 체육관',em:'⚔️',un:'battle',roof:'stadium',big:1,pos:[66,60.6],pal:{w:'#efe9ff',w2:'#ded4ff',r:'#7b5cd6',r2:'#5f45b6',t:'#4a3a8a',d:'#c9b8ff',g:'#8ed2f0'}},
 {f:'theme',nm:'지방여행',full:'지방 여행',em:'⛵',un:'theme',boat:1,pos:[91,97]}
];
function bldSVG(b){
 const id=b.f,p=b.pal, ink='#34263f', cream='#fff1bb';
 const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
 const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const color={shop:'#ec5943',dad:'#27877c',mom:'#e15d97',center:'#ee475c',tobot:'#3989e2',custom:'#ee9a30',battle:'#7c56c4',dex:'#986043'}[id]||p.r;
 const dark={shop:'#a82f3e',dad:'#185a65',mom:'#a63871',center:'#a42650',tobot:'#264e9c',custom:'#bd552e',battle:'#442d87',dex:'#60354a'}[id]||p.r2;
 const flat=['tobot','battle','dex'].includes(id),tent=['shop','custom'].includes(id);
 let s=rect(3,36,50,4,'#315043')+rect(6,16,44,22,ink)+rect(8,17,40,19,p.w)+rect(8,34,40,2,'#c48658')+rect(8,20,40,4,p.w2);
 if(flat)s+=many(2,i=>rect(5+i*36,6,10,30,ink)+rect(7+i*36,8,6,27,color)+rect(7+i*36,10,6,3,cream));
 if(!flat&&!tent)s+=rect(36,3,7,12,ink)+rect(38,4,3,9,'#bd6046');
 s+=many(8,i=>{const x=flat?4:tent?9-Math.floor(i*.8):id==='center'?4+Math.floor((7-i)**2/4):21-i*2.5;return rect(x,4+i*2,56-2*x,2,ink)+rect(x+2,4+i*2,52-2*x,2,i===0?ink:i===1?p.r:(i%3?color:dark))});
 s+=rect(3,19,50,3,ink)+rect(5,19,46,1,dark);
 if(tent)s+=many(8,i=>rect(4+i*6,13,6,8,id==='custom'?['#ef665a','#ffd964','#69c98a','#5ba8db'][i%4]:i%2?cream:color)+rect(5+i*6,21,4,2,i%2?'#efbd72':dark));
 s+=many(2,i=>{let x=10+26*i;return rect(x,24,10,9,ink)+rect(x+1,25,8,6,'#78c4e5')+rect(x+1,25,3,3,'#fffbd1')+rect(x+4,25,2,7,ink)+rect(x-1,32,12,2,color)});
 s+=rect(22,23,12,15,ink)+rect(24,25,8,11,dark)+rect(25,26,6,5,cream)+rect(29,33,2,2,'#ffd46b')+rect(20,37,16,2,'#f9c477');
 s+=rect(20,2,16,16,ink)+rect(22,4,12,12,cream);
 const sign={shop:['01110','01010','11111','10101','11111'],mom:['01010','11111','11111','01110','00100'],dad:['10001','11111','11111','01110','00100'],center:['00100','00100','11111','00100','00100'],dex:['11011','11111','11011','11011','00100'],battle:['10001','01010','00100','01010','10001'],custom:['00011','00111','01110','11000','11000'],tobot:['00100','11111','10101','11111','01110']}[id];
 s+=many(5,y=>many(5,x=>sign[y][x]==='1'?rect(23+x*2,5+y*2,2,2,dark):''));
 s+=many(2,i=>rect(2+i*45,32,7,5,'#974c42')+rect(1+i*45,30,9,4,'#298569')+rect(3+i*45,29,3,3,'#ffcf48'));
 return '<svg viewBox="0 0 56 40" shape-rendering="crispEdges" aria-hidden="true">'+s+'</svg>';
}
function harbor(k){
 const night=new Date().getHours()>=18||new Date().getHours()<6;
 const sky=night?['#151e4a','#685584','#ed9d89']:['#55b4ef','#91e0fa','#ffebbd'];
 const snow=k.room.theme==='winter',grass=snow?'#cdf0fc':night?'#37896e':'#9cd665',path=night?'#cc986f':'#ffe2a0';
 let seed=104;const rng=n=>(seed=seed*16807%2147483647)%n;
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const R=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
 const tree=(x,y,z)=>'<g transform="translate('+x+' '+y+') scale('+z+')">'+R(-3,-13,6,13,'#603c46')+seq(3,i=>seq(6,j=>{const w=13-j*2-i;return R(-w,-7-i*8-j*2,2*w,2,'#20384c')+R(1-w,-7-i*8-j*2,w*2-2,2,night?'#205567':'#32755b')+R(1-w,-7-i*8-j*2,w-1,2,snow?'#eefcff':night?'#368677':'#65af58')}))+'</g>';
 const light=(x,y)=>R(x-1,y-15,3,16,'#3a3343')+R(x-4,y-21,9,9,'#382940')+R(x-2,y-19,5,5,'#ffe58d')+(night?'<circle cx="'+x+'" cy="'+(y-17)+'" r="14" fill="url(#halo)"/>':'');
 let s='<defs><linearGradient id="baySky" x2="0" y2="1">'+sky.map((c,i)=>'<stop offset="'+i*.5+'" stop-color="'+c+'"/>').join('')+'</linearGradient><radialGradient id="halo"><stop stop-color="#fff1a0" stop-opacity=".7"/><stop offset="1" stop-color="#ffb455" stop-opacity="0"/></radialGradient></defs>';
 s+=R(0,0,480,70,'url(#baySky)')+R(0,64,480,256,night?'#305b8f':'#55c7dc');
 s+=seq(90,i=>night?R(rng(480),rng(60),i%5?1:2,1,'#fff6cf'):'')+'<circle cx="392" cy="28" r="23" fill="url(#halo)"/><circle cx="392" cy="28" r="12" fill="#fff3b3"/>'+(night?'<circle cx="397" cy="25" r="10" fill="#49416e"/>':'');
 s+=seq(12,i=>{let x=rng(480),y=32+rng(25);return seq(3,j=>R(x-j*6,y+j*3,13+j*12,3,night?'#997296':'#fff9e6'))});
 s+=seq(120,i=>{let h=Math.round(10+7*Math.sin(i*.24))+rng(7);return R(i*4,66-h,4,h,night?'#393962':'#5998ad')});
 s+=seq(340,i=>R(rng(480),68+rng(250),2+rng(9),1,night?'#5685ac':'#b5f6f3'));
 const shore=(y,c)=>'<path fill="'+c+'" transform="translate(0 '+y+')" d="M0 110H15V95H40V78H122V84H180V72H300V84H352V78H446V94H468V108H480V250H457V262H403V269H341V274H284V267H192V275H112V268H37V256H0Z"/>';
 s+=shore(15,night?'#619bb3':'#d3faff')+shore(11,'#704352')+shore(9,'#c97f59')+shore(5,'#ffd58a')+shore(0,'#277363')+shore(-3,grass);
 s+=seq(480,i=>R(9+rng(460),110+rng(133),1+rng(4),1,night?'#59a478':'#7fc35e'));
 s+='<path d="M79 87V150H402V87M79 101H402M240 85V188M151 183H320M151 183V150M320 183V150M240 188Q250 233 412 257" fill="none" stroke="'+path+'" stroke-width="11" stroke-linejoin="round"/>';
 s+=seq(23,i=>tree(9+i*21,93+rng(13),.65+rng(6)/10))+seq(10,i=>tree(i%2?465:14,137+Math.floor(i/2)*29,.8+rng(6)/10));
 s+=seq(26,i=>{let x=30+rng(420),y=202+rng(50);return R(x,y,2,4,'#287052')+R(x-1,y-2,4,3,['#fff0ad','#ff8190','#fff7e9'][i%3])});
 s+=seq(7,i=>R(407,260+i*7,33,7,'#694352')+R(408,260+i*7,31,5,'#cf855e')+R(410,260+i*7,26,1,'#ffc583'));
 s+='<ellipse cx="240" cy="180" rx="29" ry="13" fill="#755164"/><ellipse cx="240" cy="177" rx="28" ry="12" fill="#ffdda0"/><ellipse cx="240" cy="176" rx="23" ry="9" fill="#58bfda"/>'+R(236,158,8,19,'#ece2bc')+R(228,157,24,5,'#ffda93')+R(230,156,20,3,'#73dced')+R(238,148,4,9,'#bdfdff');
 s+=[[138,106],[338,106],[138,151],[338,151],[207,183],[273,183],[403,275],[442,275]].map(a=>light(...a)).join('');
 const flowers=(x,y)=>seq(11,i=>{const u=x+i*4,v=y+rng(6);return R(u,v,5,6,'#1c5a4e')+R(u+1,v-2,3,5,'#73b94e')+R(u+1,v-3,2,2,'#c8df72')+(i%3?'':R(u,v-5,4,4,i%2?'#ff8b82':'#fff5b0'))});
 s+=flowers(21,183)+flowers(410,184)+flowers(100,124)+flowers(294,124)+flowers(194,246)+flowers(58,237);
 s+=seq(2,i=>{const x=i?358:83;return R(x,178,32,3,'#472f42')+R(x,171,32,5,'#9b4d43')+R(x,171,32,2,'#ffd088')+R(x+3,176,3,9,'#58384b')+R(x+26,176,3,9,'#58384b')+R(x-1,178,34,2,'#ffc985')});
 s+='<g class="fishingBoat">'+R(51,296,38,4,'#452e45')+R(55,300,30,4,'#d77b48')+R(59,304,22,2,'#382b4c')+R(69,276,2,20,'#603348')+seq(8,i=>R(68-2*i,279+2*i,1+2*i,2,'#fff4bb')+R(72,280+i*2,2+i,2,'#ff806d'))+'</g>';
 s+='<g class="mist">'+seq(12,i=>R(221+rng(38),156+rng(17),2,2,'#e7ffff'))+'</g>';
 return '<svg class="bay" viewBox="0 0 480 320" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true">'+s+'</svg>';
}
function boatSVG(){
 const o=[];
 const R=(x,y,w,h,c)=>o.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`);
 R(11,2,1,11,'#8a5a2f');
 for(let i=0;i<8;i++)R(13,3+i,7-i,1,i%2?'#fffdf3':'#f3ead6');
 R(12,1,3,2,'#ff5f5f');
 R(1,14,24,1,'#e0ad68');R(1,15,24,2,'#c98a4a');
 R(2,17,22,2,'#a9703e');R(4,19,18,1,'#8a5a2f');R(6,20,14,1,'#7a4a26');R(9,21,8,1,'#6a3a1c');
 R(8,15,2,2,'#bfe9ff');R(16,15,2,2,'#bfe9ff');
 R(22,12,2,6,'#8a5a2f');
 return `<svg viewBox="0 0 26 24" shape-rendering="crispEdges" aria-hidden="true">${o.join('')}</svg>`;
}
/* ================= v12: 내 섬 마을 배경 (도트 마을) ================= */
function villageBG(th,W,H){return canvasURL('v12-'+th.id+'-'+W+'x'+H,W,H,x=>{
 const r=rng(37+th.id.length*23);
 const X=v=>Math.round(v*W),Y=v=>Math.round(v*H);
 const P=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
 const R=(c,a,b,w,h)=>P(c,X(a),Y(b),X(a+w)-X(a),Y(b+h)-Y(b));
 const mix=(c1,c2,t)=>{const h1=c1.replace('#',''),h2=c2.replace('#','');let o='#';for(let i=0;i<3;i++){const a=parseInt(h1.substr(i*2,2),16),b=parseInt(h2.substr(i*2,2),16);o+=Math.round(a*(1-t)+b*t).toString(16).padStart(2,'0');}return o;};
 const hz=0.335,sandTop=0.832,seaTop=0.888;
 /* ---- 하늘 ---- */
 R(th.sky[0],0,0,1,hz*0.34);R(th.sky[1],0,hz*0.34,1,hz*0.33);R(th.sky[2],0,hz*0.67,1,hz*0.36);
 R(mix(th.sky[2],'#ffffff',.34),0,hz*0.88,1,hz*0.13);
 if(th.stars){for(let i=0;i<W*0.8;i++)P(r()<.72?'#ffffff':'#ffe866',Math.floor(r()*W),Math.floor(r()*Y(hz*.95)),1,1);
  P('#fff7c2',X(.87),Y(.05),5,5);P(th.sky[0],X(.875),Y(.055),3,3);}
 if(th.snow){for(let i=0;i<W*H*0.02;i++)P('#ffffff',Math.floor(r()*W),Math.floor(r()*Y(hz)),1,1);}
 if(th.sun){const sx=X(.845),sy=Y(.07);
  P(mix(th.sky[1],'#fff3a0',.5),sx-4,sy-4,17,17);P(mix(th.sky[1],'#ffe14a',.8),sx-2,sy-2,13,13);P('#ffe14a',sx,sy,9,9);P('#fff6b8',sx+1,sy+1,5,5);}
 /* ---- 새 ---- */
 (function(){const birds=[[.30,.085],[.335,.10],[.365,.075]];birds.forEach(b=>{const bx=X(b[0]),by=Y(b[1]);P(mix(th.sky[1],'#55606e',.55),bx,by,2,1);P(mix(th.sky[1],'#55606e',.55),bx+2,by+1,2,1);P(mix(th.sky[1],'#55606e',.55),bx+2,by-1,2,1);});})();
 /* ---- 구름 ---- */
 (function(){
  const cloud=(cx,cy,s)=>{
   const w=Math.max(8,Math.round(15*s)),h=Math.max(4,Math.round(5*s));
   const cl=mix('#ffffff',th.sky[0],th.stars?.62:.10),sh=mix(cl,th.sky[1],.5),lo=mix(cl,th.sky[2],.16);
   P(sh,cx+1,cy+h-2,w-3,2);
   P(lo,cx,cy+Math.round(h*.42),w,Math.max(2,Math.round(h*.5)));
   P(cl,cx+Math.round(w*.12),cy+Math.round(h*.12),Math.round(w*.72),Math.max(2,Math.round(h*.6)));
   P(cl,cx+Math.round(w*.24),cy,Math.round(w*.30),Math.max(2,Math.round(h*.5)));
   P(cl,cx+Math.round(w*.50),cy+Math.round(h*.14),Math.round(w*.26),Math.max(2,Math.round(h*.42)));
   P(mix(cl,'#ffffff',.25),cx+Math.round(w*.2),cy+Math.round(h*.72),Math.round(w*.5),1);
  };
  cloud(X(.05),Y(.05),1.2);cloud(X(.43),Y(.03),.85);cloud(X(.68),Y(.10),1.4);cloud(X(.23),Y(.15),.8);cloud(X(.87),Y(.21),.6);
 })();
 /* ---- 먼 언덕 (공기원근) ---- */
 const farHill=mix(th.sky[2],th.tree,.22),farHill2=mix(th.sky[2],th.tree,.34);
 [[.10,.075,.40,0],[.34,.095,.44,1],[.62,.085,.42,0],[.88,.075,.38,1]].forEach((hk,i)=>{
  const cx=X(hk[0]),rows=Math.max(4,Math.round(hk[1]*H)),baseY=Y(hz)+2;
  const col=i%2?farHill2:farHill;
  for(let k=0;k<rows;k++){const t=k/rows,wpx=Math.max(2,Math.round(hk[2]*W*Math.sqrt(Math.max(0,1-t*t*0.98))));P(k>rows*.82?mix(col,'#ffffff',.20):col,cx-wpx/2,baseY-k-1,wpx,1);}
 });
 /* ---- 앞쪽 둥근 언덕 ---- */
 /* ---- 숲 (울창한 3단) ---- */
 const tc=th.tree;
 R(mix(tc,'#000000',.10),0,hz-0.008,1,0.022);
 for(let xx=-2;xx<W+2;xx+=3){const h=7+Math.floor(r()*6);P(mix(tc,'#ffffff',.22),xx,Y(hz)-h,3,h);}
 for(let xx=-3;xx<W+3;xx+=4){const h=9+Math.floor(r()*9);P(mix(tc,'#ffffff',.07),xx,Y(hz)-h+1,4,h);P(mix(tc,'#ffffff',.32),xx+1,Y(hz)-h+1,2,1);P(mix(tc,'#000000',.10),xx+3,Y(hz)-h+3,1,h-3);}
 for(let xx=-2;xx<W+2;xx+=3){const h=5+Math.floor(r()*7);P(tc,xx,Y(hz)-h+2,3,h);P(mix(tc,'#000000',.16),xx,Y(hz)-1,3,1);}
 /* 숲 밑동: 덤불 · 바위 */
 for(let xx=1;xx<W;xx+=5){const w=3+Math.floor(r()*3),h=2+Math.floor(r()*2);P(mix(th.grass[1],'#000000',.22),xx,Y(hz)-h,w,h+1);P(mix(th.tree,'#ffffff',.16),xx+1,Y(hz)-h,1,1);}
 for(let i=0;i<W*0.10;i++){const xx=Math.floor(r()*W);P('#a8b1ba',xx,Y(hz)-2,2,2);P('#c3ccd4',xx,Y(hz)-2,1,1);}
 /* ---- 잔디밭 ---- */
 R(th.grass[0],0,hz,1,sandTop-hz);
 for(let yy=Y(hz);yy<Y(sandTop);yy+=2){const t=(yy-Y(hz))/(Y(sandTop)-Y(hz));if(t<0.35)P(mix(th.grass[0],'#1d4a1d',(0.35-t)*0.16),0,yy,W,2);else if(t>0.72)P(mix(th.grass[0],'#ffffff',(t-0.72)*0.10),0,yy,W,2);}
 for(let xx=0;xx<W;xx+=2){const d=(xx*7)%5===0?1:0;P(th.grass[0],xx,Y(hz)-d,2,d+0.4);}

 for(let yy=Y(hz);yy<Y(sandTop);yy+=4)for(let xx=(((yy/4)|0)%2?0:2);xx<W;xx+=4)P(th.grass[1],xx,yy,2,2);
 for(let i=0;i<W*2.4;i++){const a=Math.floor(r()*W),b=Y(hz)+2+Math.floor(r()*(Y(sandTop)-Y(hz)-4));
  if(r()<.5)P(mix(th.grass[0],'#ffffff',.10),a,b,2,2);else P(mix(th.grass[1],'#000000',.09),a,b,1,2);}
 for(let yy=Y(hz)+6;yy<Y(sandTop)-4;yy+=9)for(let xx=Math.floor(r()*3);xx<W;xx+=5)P(mix(th.grass[1],'#000000',.05),xx,yy,2,1);
 for(let i=0;i<W*0.55;i++){const a=Math.floor(r()*W),b=Y(hz)+6+Math.floor(r()*(Y(sandTop)-Y(hz)-10)),c=th.flow[Math.floor(r()*th.flow.length)],n=2+Math.floor(r()*3);
  for(let k=0;k<n;k++){P(c,a+k*2,b,1,1);P(mix(th.grass[1],'#000000',.18),a+k*2,b+1,1,1);}}
 for(let i=0;i<W*0.7;i++){const a=Math.floor(r()*W),b=Y(hz)+5+Math.floor(r()*(Y(sandTop)-Y(hz)-8));
  P(mix(th.grass[1],'#000000',.14),a,b,1,2);P(mix(th.grass[1],'#000000',.14),a+2,b+1,1,1);}
 /* ---- 모래사장 ---- */
 for(let xx=0;xx<W;xx+=1){const t=Y(sandTop)+((xx*7)%6===0?1:0)+((xx*11)%13===0?1:0);P(th.sand,xx,t,1,Y(seaTop)-t);}
 for(let i=0;i<W*0.7;i++)P(mix(th.sand,'#000000',.10),Math.abs(Math.floor(r()*W)),Y(sandTop)+2+Math.floor(r()*(Y(seaTop)-Y(sandTop)-4)),1,1);
 R(mix(th.sand,'#000000',.14),0,seaTop-0.007,1,0.007);
 /* ---- 바다 ---- */
 for(let yy=Y(seaTop);yy<H;yy++)P(((yy%4)<2)?th.sea:mix(th.sea,'#ffffff',.10),0,yy,W,1);
 for(let xx=0;xx<W;xx+=3)P('#ffffff',xx+(((xx/3)|0)%2),Y(seaTop)+1,2,1);
 for(let i=0;i<W*0.6;i++)P(mix('#ffffff',th.sea,.35),Math.floor(r()*W),Y(seaTop)+3+Math.floor(r()*(H-Y(seaTop)-3)),2,1);
 R(mix(th.sea,'#000000',.12),0,0.963,1,0.037);
})}

/* ================= v12: 마을 흙길 ================= */
function vgroundSVG(k){
 const th=themeById(k&&k.room&&k.room.theme)||THEMES[0];
 const mx=(c1,c2,t)=>{const h1=c1.replace('#',''),h2=c2.replace('#','');let o='#';for(let i=0;i<3;i++){const a=parseInt(h1.substr(i*2,2),16),b=parseInt(h2.substr(i*2,2),16);o+=Math.round(a*(1-t)+b*t).toString(16).padStart(2,'0');}return o;};
 const sd=th.sand;
 const base=mx(sd,'#000000',.08),lite=mx(sd,'#ffffff',.14),dark=mx(sd,'#000000',.20);
 let o='';
 const R=(x,y,w,h,c)=>o+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
 let seed=7;const rr=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 const pebble=(x,y)=>R(x,y,0.75,0.42,mx(sd,'#000000',.30));
 /* 가로 흙길: 가장자리를 1~2px씩 흔들어 자연스럽게 */
 const road=(x,y,w,h)=>{
  R(x,y,w,h,base);
  for(let xx=x;xx<x+w;xx+=1.3){const d=rr()<0.45?0.3:0;R(xx,y-d,1.4,0.4,base);if(rr()<0.4)R(xx,y+h-0.1+d*0.5,1.4,0.4,base);}
  for(let xx=x+0.5;xx<x+w;xx+=3.4){if(rr()<0.7)R(xx,y+h*0.5,0.9,0.28,dark);if(rr()<0.5)R(xx+1.2,y+h*0.25,0.7,0.24,lite);}
  for(let i=0;i<Math.round(w*0.28);i++)pebble(x+rr()*w,y+0.2+rr()*(h-0.5));
 };
 const vroad=(x,y,w,h)=>{
  R(x,y,w,h,base);
  for(let yy=y;yy<y+h;yy+=1.3){const d=rr()<0.45?0.3:0;R(x-d,yy,0.4,1.4,base);if(rr()<0.4)R(x+w-0.1+d*0.5,yy,0.4,1.4,base);}
  for(let yy=y+0.5;yy<y+h;yy+=3.4){if(rr()<0.7)R(x+w*0.5,yy,0.26,0.9,dark);if(rr()<0.5)R(x+w*0.24,yy+1.2,0.22,0.7,lite);}
 };
 /* 길 (건물 앞) */
 road(7,36.5,86,1.7);
 road(7.5,49.1,85,1.7);
 road(20.5,63.7,59,1.7);
 /* 건물 문 앞 연결 */
 [[17,32.6],[50,31.8],[83,32.6],[18,45.6],[50,44.8],[84,45.6],[32,59.8],[66,60.6]].forEach(p=>vroad(p[0]-0.7,p[1]+0.6,1.4,4.6));
 /* 세로 연결 */
 vroad(16.3,38.2,1.4,10.8);
 vroad(49.3,38.2,1.4,10.8);
 vroad(82.3,38.2,1.4,10.8);
 vroad(31.3,50.8,1.4,12.9);
 vroad(65.3,50.8,1.4,12.9);
 /* 광장: 둥근 흙 터 */
 for(let k=-4;k<=4;k++){const t=k/4.6,w=13.4*Math.sqrt(Math.max(0,1-t*t*0.96));R(50-w/2,56.6+k*0.82,w,0.84,base);}
 for(let k=-4;k<=4;k++){const t=k/4.6,w=13.4*Math.sqrt(Math.max(0,1-t*t*0.96));
  if(k%2===0)R(50-w/2,56.6+k*0.82,w,0.16,lite);R(50-w/2,56.6+k*0.82,w,0.1,dark);}
 for(let i=0;i<22;i++)pebble(44+rr()*12,52.6+rr()*8);
 /* 숲길 (광장 → 풀숲): 구불구불 */
 for(let k=0;k<13;k++){const yy=60.6+k*1.35,xx=50+Math.sin(k*0.62)*1.5,w=1.5-k*0.02;R(xx-w/2,yy,w,1.2,base);if(rr()<0.5)R(xx-w/2,yy+0.9,w,0.2,dark);}
 for(let k=0;k<6;k++)pebble(48+Math.sin(k*1.1)*1.6,62+k*2.2);
 /* 길가 풀포기 */
 const tuft=(x,y)=>{o+=`<g fill="#5aa64d"><rect x="${x}" y="${y}" width="1.8" height="1"/><rect x="${x-0.6}" y="${y+1}" width="3" height="1"/><rect x="${x}" y="${y+2}" width="1.8" height="1"/></g><g fill="#4d9442"><rect x="${x+2.6}" y="${y+0.6}" width="1.4" height="1"/><rect x="${x+2}" y="${y+1.6}" width="2.6" height="1"/></g>`;};
 [[7,36.0],[30,36.2],[58,36.1],[91,36.0],[8,48.6],[42,48.5],[70,48.7],[92,48.5],[20,63.2],[47,63.3],[77,63.2],[24,66.3],[53,66.5],[74,66.4],[41.4,52.2],[58.6,52.4]].forEach(t=>tuft(t[0],t[1]));
 return o;
}
/* ================= v12: 마을 장식 스프라이트 ================= */
const RC=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
function pxsvg(inner,w,h){return `<svg viewBox="0 0 ${w||32} ${h||36}" shape-rendering="crispEdges" aria-hidden="true">${inner}</svg>`;}
function decTree(c){const d=shade(c,-.28),l=shade(c,.30),ol=shade(c,-.48),t='#8a5a2f',t2='#b07f4e';let s='';
 s+=RC(6,37,22,2,'rgba(20,60,20,.14)');
 s+=RC(14,21,4,16,t)+RC(14,21,1,16,t2)+RC(12,35,8,2,shade(t,-.24))+RC(10,36,4,1,shade(t,-.34))+RC(20,36,4,1,shade(t,-.34));
 const rows=[[11,1,10,2],[8,3,16,3],[5,6,22,4],[3,10,26,5],[2,15,28,5],[4,20,24,3]];
 rows.forEach(q=>{s+=RC(q[0]-1,q[1]-1,q[2]+2,q[3]+1,ol);});
 rows.forEach(q=>{s+=RC(q[0],q[1],q[2],q[3],c);});
 s+=RC(3,21,25,2,d)+RC(5,20,20,2,d)+RC(26,16,4,5,d)+RC(3,14,3,5,d);
 s+=RC(11,2,9,1,l)+RC(8,4,7,2,l)+RC(5,7,9,2,l)+RC(3,11,7,2,l)+RC(2,16,5,2,l);
 s+=RC(8,16,2,2,'#ff6b6b')+RC(18,10,2,2,'#ffd84d')+RC(13,18,2,2,'#ff6b6b')+RC(21,20,2,2,'#ffd84d')+RC(10,8,2,2,'#fff6b0');
 return pxsvg(s,32,40);}
function decPine(c){const d=shade(c,-.26),l=shade(c,.26),t='#7a4f2a';let s='';
 s+=RC(8,34,18,2,'rgba(20,60,20,.14)');
 s+=RC(14,2,4,3,c)+RC(12,5,8,3,c)+RC(14,8,4,3,c)+RC(11,11,10,3,c)+RC(8,14,16,3,c)+RC(12,17,8,3,c)+RC(9,20,14,3,c)+RC(14,23,4,11,t);
 s+=RC(15,15,9,2,d)+RC(13,21,10,2,d)+RC(16,25,2,9,shade(t,-.2));
 s+=RC(13,3,2,2,l)+RC(13,6,2,2,l)+RC(12,12,3,2,l)+RC(10,15,4,2,l);
 return pxsvg(s,32,36);}
function decBush(c){const d=shade(c,-.24),l=shade(c,.28);let s='';
 s+=RC(6,22,20,2,'rgba(20,60,20,.13)');
 s+=RC(8,13,16,4,c)+RC(4,17,24,6,c)+RC(7,23,18,2,c);
 s+=RC(8,21,16,3,d)+RC(4,21,4,3,d);
 s+=RC(9,14,5,2,l)+RC(6,18,4,2,l);
 s+=RC(12,19,2,2,'#ff6b6b')+RC(19,17,2,2,'#c8a2ff');
 return pxsvg(s,32,26);}
function decFlower(c1,c2,c3){let s='';const f=(x,c,y)=>{y=y||0;return RC(x,8+y,1,7,'#4f9a4a')+RC(x-1,6+y,3,3,c)+RC(x,6+y,1,1,'#fff6b0')+RC(x-2,11+y,2,1,'#5aa64d')+RC(x+1,12+y,2,1,'#5aa64d');};
 s+=f(6,c1,2)+f(12,c2,0)+f(18,c3,1)+f(24,c1,3)+f(15,c2,3)+f(28,c3,2)+f(3,c2,3);
 s+=RC(2,19,28,2,'rgba(20,60,20,.10)');
 return pxsvg(s,32,22);}
function decRock(){let s='';
 s+=RC(6,18,20,2,'rgba(20,60,20,.12)');
 s+=RC(9,9,12,3,'#a7b0b9')+RC(6,12,20,6,'#9aa4ae')+RC(4,18,24,3,'#8b959f');
 s+=RC(10,11,6,2,'#c6cfd7')+RC(7,15,5,2,'#c6cfd7')+RC(20,15,4,2,'#7d8791');
 return pxsvg(s,32,22);}
function decLamp(){let s='';
 s+=RC(8,31,16,2,'rgba(20,60,20,.13)');
 s+=RC(15,11,2,20,'#7a5230')+RC(15,11,1,20,'#9a6d42')+RC(12,29,8,3,'#5f3f24');
 s+=RC(11,3,10,2,'#4a505c')+RC(10,5,12,9,'#3a3f4a')+RC(12,6,8,7,'#ffe98a')+RC(13,7,4,4,'#fff6c2')+RC(15,1,2,2,'#6a7280');
 s+=RC(14,14,4,1,'#4a505c')+RC(13,6,1,7,'#ffe98a');
 s+=RC(8,7,2,5,'rgba(255,233,138,.45)')+RC(22,7,2,5,'rgba(255,233,138,.45)');
 return pxsvg(s,32,34);}
function decSign(){let s='';
 s+=RC(6,25,20,2,'rgba(20,60,20,.12)');
 s+=RC(15,13,2,13,'#8a5a2f');
 s+=RC(3,5,26,10,'#c98a4a')+RC(3,5,26,1,'#e0a862')+RC(3,14,26,1,'#a9743f');
 s+=RC(6,8,8,1,'#7a4a26')+RC(6,11,14,1,'#7a4a26')+RC(20,8,4,1,'#7a4a26');
 s+=RC(12,15,2,1,'#8a5a2f')+RC(20,15,2,1,'#8a5a2f');
 return pxsvg(s,32,28);}
function decFountain(){let s='';
 s+=RC(3,34,42,2,'rgba(20,60,20,.14)');
 s+=RC(24,3,1,5,'#bfeafd')+RC(20,5,1,3,'#9fe0f7')+RC(28,5,1,3,'#9fe0f7');
 s+=RC(17,6,14,3,'#eef4f8')+RC(18,9,12,2,'#cfd9e2');
 s+=RC(21,11,6,10,'#c9d2da')+RC(21,11,2,10,'#eef4f8');
 s+=RC(2,18,44,3,'#eef4f8')+RC(3,21,42,5,'#8fd2ea')+RC(3,21,42,1,'#b6e6f8');
 s+=RC(5,26,38,4,'#c2ccd5')+RC(7,30,34,3,'#a6b3bd');
 s+=RC(7,23,5,1,'#ffffff')+RC(23,24,8,1,'#ffffff')+RC(14,22,4,1,'#ffffff')+RC(34,22,5,1,'#ffffff')+RC(18,24,3,1,'#ffffff');
 s+=RC(23,20,2,2,'#ffffff');
 return pxsvg(s,48,34);}
function decBench(){let s='';
 s+=RC(2,20,36,2,'rgba(20,60,20,.12)');
 s+=RC(4,11,32,3,'#c98a4a')+RC(4,15,32,2,'#a9743f')+RC(4,5,32,2,'#c98a4a')+RC(4,7,32,1,'#a9743f');
 s+=RC(6,17,3,4,'#7a5230')+RC(31,17,3,4,'#7a5230')+RC(17,17,3,4,'#7a5230');
 s+=RC(5,12,28,1,'#e0a862');
 return pxsvg(s,40,23);}
function decFence(){let s='';
 s+=RC(0,14,46,2,'rgba(20,60,20,.11)');
 s+=RC(0,5,46,2,'#c98a4a')+RC(0,9,46,2,'#a9743f');
 [0,11,22,33,43].forEach(x=>{s+=RC(x,2,3,13,'#a06b3a');s+=RC(x,2,1,13,'#c98a4a');});
 return pxsvg(s,46,17);}
function decGrass(c,d,seed,n){let s='';let st=seed||3;const r=()=>{st=(st*16807)%2147483647;return st/2147483647;};
 const base=shade(c,-.20),base2=shade(c,-.34);
 for(let k=0;k<5;k++){const w=52-k*5;s+=RC(6+(52-w)/2,17+k*2,w,2.1,k<3?base:base2);}
 for(let i=0;i<(n||32);i++){const x=Math.round(4+r()*56),h=8+Math.round(r()*14),w=r()<.35?3:2;
  s+=RC(x,26-h,w,h,i%5===0?shade(c,.16):(i%3===0?d:c));
  s+=RC(x+Math.max(0,w-1),26-h,1,Math.round(h*.55),shade(c,.10));}
 for(let i=0;i<4;i++){const x=8+Math.round(r()*46);s+=RC(x,20,1,6,'#4f8f42');s+=RC(x-1,18,3,3,['#fff6b0','#ff9fc6','#ffffff','#ff8a5f'][i]);}
 return pxsvg(s,64,28);}
function decDock(){let s='';
 s+=RC(0,25,64,4,'rgba(0,40,80,.22)');
 for(let x=3;x<61;x+=4){s+=RC(x,7,3,17,'#c98a4a')+RC(x,7,1,17,'#e0a862')+RC(x+3,7,1,17,'#a9743f');}
 s+=RC(2,5,60,2,'#b57a3e')+RC(2,5,60,1,'#d59a56');
 s+=RC(2,23,60,1,'#8a5a2f');
 [7,19,31,43,55].forEach(x=>{s+=RC(x,23,3,7,'#8a5a2f');s+=RC(x,23,1,7,'#a9743f');});
 [5,57].forEach(x=>{s+=RC(x,0,3,8,'#8a5a2f')+RC(x,0,1,8,'#a9743f');});
 s+=RC(6,2,52,1,'#efe2c6');
 s+=RC(31,0,2,5,'#5f3f24')+RC(28,0,8,2,'#3a3f4a')+RC(29,1,6,1,'#ffe98a');
 return pxsvg(s,64,30);}
function decUmbrella(){let s='';
 s+=RC(6,33,20,2,'rgba(240,220,160,.55)');
 s+=RC(15,10,2,24,'#e8e2d2');
 s+=RC(11,1,10,3,'#ff6b6b')+RC(6,4,20,3,'#ff6b6b')+RC(3,7,26,3,'#ff6b6b');
 s+=RC(14,1,4,3,'#fffdf6')+RC(9,4,4,3,'#fffdf6')+RC(19,4,4,3,'#fffdf6')+RC(5,7,5,3,'#fffdf6')+RC(22,7,5,3,'#fffdf6');
 s+=RC(9,10,2,1,'#ff6b6b')+RC(21,10,2,1,'#ff6b6b');
 return pxsvg(s,32,35);}
function decCastle(){let s='';
 s+=RC(3,20,26,2,'rgba(220,190,130,.6)');
 s+=RC(6,8,7,12,'#e8cf9b')+RC(6,6,2,2,'#e8cf9b')+RC(9,6,2,2,'#e8cf9b')+RC(12,6,2,2,'#e8cf9b');
 s+=RC(18,6,8,14,'#e8cf9b')+RC(18,4,2,2,'#e8cf9b')+RC(21,4,2,2,'#e8cf9b')+RC(24,4,2,2,'#e8cf9b');
 s+=RC(13,12,5,8,'#dcc08a')+RC(10,15,14,5,'#dcc08a')+RC(14,15,6,5,'#b89b6a');
 s+=RC(14,13,6,2,'#e8cf9b');
 s+=RC(21,0,1,4,'#8a5a2f')+RC(22,0,4,3,'#ff6b6b');
 return pxsvg(s,32,22);}
function decPot(){let s='';
 s+=RC(9,18,14,2,'rgba(20,60,20,.12)');
 s+=RC(9,10,14,8,'#d98a5a')+RC(9,10,14,2,'#f0a878')+RC(8,8,16,3,'#c9764a');
 s+=RC(12,2,8,3,'#4f9a4a')+RC(10,5,12,3,'#5aa64d')+RC(14,1,4,2,'#ff8fb8')+RC(11,4,3,2,'#ffd84d');
 return pxsvg(s,32,21);}
function decMailbox(){let s='';
 s+=RC(8,20,16,2,'rgba(20,60,20,.12)');
 s+=RC(14,10,3,11,'#7a5230');
 s+=RC(6,3,20,8,'#ff6b5f')+RC(6,3,20,2,'#ff9a90')+RC(6,10,20,1,'#d1483d');
 s+=RC(12,5,4,1,'#fff3c4');
 s+=RC(24,4,3,1,'#ffd84d');
 return pxsvg(s,32,22);}
function decCrate(){let s='';
 s+=RC(4,20,24,2,'rgba(20,60,20,.12)');
 s+=RC(5,8,14,12,'#c98a4a')+RC(5,8,14,2,'#e0a862')+RC(4,6,16,3,'#a9743f');
 s+=RC(7,13,10,1,'#a9743f')+RC(12,9,1,10,'#a9743f');
 s+=RC(18,12,10,8,'#b57a3e')+RC(18,12,10,2,'#d59a56');
 return pxsvg(s,32,22);}
function decBed(c1,c2,c3){let s='';
 s+=RC(2,14,28,7,'#a97a4a')+RC(2,14,28,1,'#c08f5a')+RC(2,20,28,1,'#8a6038');
 s+=RC(4,12,24,3,'#7a5230');
 const f=(x,c,h)=>{h=h||0;return RC(x,8+h,1,7,'#4f9a4a')+RC(x-1,6+h,3,3,c)+RC(x,6+h,1,1,'#fff6b0');};
 s+=f(5,c1)+f(10,c2,1)+f(15,c3)+f(20,c1,1)+f(25,c2)+f(13,c3,2)+f(22,c3,2);
 return pxsvg(s,32,22);}
function decHedge(c){const d=shade(c,-.24),l=shade(c,.26),ol=shade(c,-.4);let s='';
 s+=RC(1,20,42,2,'rgba(20,60,20,.12)');
 s+=RC(1,7,42,15,ol)+RC(3,9,38,11,c)+RC(3,9,38,2,l)+RC(3,16,38,5,d);
 for(let x=4;x<40;x+=6)s+=RC(x,7,4,3,c);
 s+=RC(6,12,3,2,'#ff6b6b')+RC(18,13,2,2,'#ffd84d')+RC(30,12,3,2,'#ff8fb8');
 return pxsvg(s,44,23);}

/* ---- 배치 ---- */
function villDecorHTML(k){
 const th=themeById(k.room.theme)||THEMES[0];
 const c=th.tree,l=shade(c,.28),d=shade(c,-.26);
 const f1=th.flow[0],f2=th.flow[1],f3=th.flow[2];
 const A=[];
 const add=(art,x,y,w)=>A.push(`<div class="vdec" style="left:${x}%;top:${y}%;width:${w}%">${art}</div>`);
 /* 숲 가장자리 */
 add(decTree(c),4.5,31.8,13);
 add(decPine(c),95.5,32.2,12);
 add(decTree(c),27.5,30.8,10);
 add(decTree(c),72.5,30.4,9.6);
 add(decBush(c),22.8,35.6,5.4);
 add(decBed(f1,f2,f3),28,39.6,6.4);
 add(decBed(f2,f3,f1),72,39.9,6.4);
 add(decHedge(c),7.6,41.6,10);
 add(decHedge(c),92.4,41.9,10);
 add(decSign(c),31.5,35.2,6.2);
 /* 첫 길가 */
 add(decLamp(),38.6,39.8,7);
 add(decLamp(),61.4,39.8,7);
 add(decPot(),43.6,38.6,3.8);
 add(decMailbox(),55.8,38.6,4.4);
 add(decCrate(),12,39.4,5.4);
 /* 둘째 길가 */
 add(decTree(c),3.2,47.4,9.8);
 add(decTree(l),96.8,47.8,9.8);
 add(decFlower(f1,f2,f3),29,44.2,6.2);
 add(decFlower(f2,f3,f1),68.5,44.6,6.2);
 add(decBush(c),24.2,48.4,5.2);
 add(decBush(c),75.8,48.2,5.2);
 add(decFence(),5.5,45.2,9);
 add(decFence(),67,45.4,9);
 /* 광장 둘레 */
 add(decFountain(),50,55.8,13);
 add(decBench(),39.6,58.4,8.6);
 add(decBench(),60.4,58.4,8.6);
 add(decLamp(),42.4,52.6,6.4);
 add(decLamp(),57.6,52.6,6.4);
 add(decFlower(f3,f1,f2),36.6,54.4,5);
 add(decFlower(f1,f3,f2),63.4,54.4,5);
 add(decBush(c),33.4,58.8,4.6);
 add(decBush(c),66.6,58.8,4.6);
 /* 셋째 길 주변 */
 add(decTree(c),12,62.4,9.4);
 add(decTree(c),88.5,62.8,9.4);
 add(decBush(c),20.9,60.2,5);
 add(decBush(c),79.1,60.4,5);
 add(decRock(),16.6,56.6,4.6);
 add(decRock(),83.4,56.2,4.6);
 add(decFlower(f2,f1,f3),14,57.6,5.4);
 add(decFlower(f3,f2,f1),86,58.2,5.4);
 /* 아래 놀이터 숲 */
 add(decTree(c),6.4,70.4,10.4);
 add(decTree(c),93.6,71,10.4);
 add(decBush(c),12.6,73.4,5);
 add(decBush(c),87.4,73.8,5);
 add(decRock(),19.4,78.4,4.8);
 add(decRock(),80.6,77.6,4.8);
 add(decFlower(f1,f2,f3),7.6,80.4,5.2);
 add(decFlower(f2,f1,f3),92.4,81.2,5.2);
 add(decPot(),28,66.6,3.4);
 add(decFlower(f3,f2,f1),22.6,55.2,4.8);
 add(decFlower(f1,f2,f3),77.4,55.6,4.8);
 add(decBush(c),36.8,42.4,4.6);
 add(decFlower(f2,f1,f3),62.4,42.8,5);
 add(decRock(),34.2,46.8,4.2);
 add(decBed(f3,f1,f2),30.6,70.4,6.2);
 add(decBed(f1,f3,f2),69.4,71,6.2);
 add(decBush(c),41.4,67.8,4.6);
 add(decBush(c),58.6,68.2,4.6);
 add(decRock(),44.6,73.4,4.2);
 add(decTree(c),33,41.6,8);
 add(decTree(l),67,41.2,8);
 add(decBush(c),22.4,52.6,4.6);
 add(decBush(c),77.6,52.8,4.6);
 add(decLamp(),27.5,45.4,5.4);
 add(decLamp(),72.5,45.6,5.4);
 add(decPot(),70,67,3.4);
 /* 풀숲 */
 add(decGrass(c,d,11,40),23,82.6,25);
 add(decGrass(c,d,29,34),50,80.2,22);
 add(decGrass(c,d,53,40),76,83,25);
 add(decGrass(c,d,71,26),35,86,17);
 /* 모래사장 · 부두 */
 add(decUmbrella(),8.6,87.6,10);
 add(decCastle(),20,88.2,9);
 add(decDock(),80,96,26);
 return A.join('');
}
function villForegroundHTML(k){
 const th=themeById(k.room.theme)||THEMES[0];
 const c=shade(th.tree,.06),d=shade(th.tree,-.3);
 const A=[];
 const add=(art,x,y,w)=>A.push(`<div class="vdec fg" style="left:${x}%;top:${y}%;width:${w}%">${art}</div>`);
 add(decGrass(c,d,17,20),23,85.6,23);
 add(decGrass(c,d,37,18),50,83.4,20);
 add(decGrass(c,d,61,16),78,84.6,20);
 return A.join('');
}
/* ===== v12 end ===== */
function islandVillageHTML(k){
 const items=VILL_BLD.map(b=>{
  const u=b.un?UNLOCK_BY_ID[b.un]:null;
  const on=!u||unlockDef(k,b.un);
  const cls=`bld ${on?'on':'lock'}${b.big?' big':''}${b.boat?' boat':''}`;
  const art=b.boat?boatSVG():bldSVG(b);
  const badge=(!on&&u)?`<span class="block">🔒 ${u.need}</span>`:'';
  return `<button class="${cls}" data-act="village" data-f="${b.f}" data-vill="${b.f}" data-un="${b.un||''}" aria-label="${esc(b.full||b.nm)}${on?'':' 잠김'}" style="left:${b.pos[0]}%;top:${b.pos[1]}%"><span class="bart">${art}${badge}</span><span class="btag">${esc(b.nm)}</span></button>`;
 }).join('');
 if(k.room.theme==='spring'&&matchMedia('(orientation:landscape)').matches)return harbor(k)+'<div class="villlayer">'+items+'</div>';
 return `<svg class="vground" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${vgroundSVG(k)}</svg><div class="vdeclayer">${villDecorHTML(k)}</div><div class="villlayer">${items}</div><div class="vdeclayer fg">${villForegroundHTML(k)}</div>`;
}
function roomView(k){
 const host=(V.visit&&V.visit!==k.id)?kid(V.visit):null;
 const rk=host||k, ro=!!host;
 const th=themeById(rk.room.theme)||THEMES[0];
 const sorted=rk.room.placed.slice().sort((a,b)=>a.y-b.y);
 const placed=sorted.map(p=>{let src='',cls='',sz=1,lvb='',jb='';
  if(p.t==='char'){const ch=charById(p.id);if(!ch)return '';if(k.balled&&k.balled[ch.id])return '';if((ch.type==='robot'||ch.type==='tobot')&&p.v){src=emojiURL(ch.veh,22);sz=1.5;}else{src=charURL(ch);cls='char';}
   lvb=`<span class="lvmini">Lv.${lvOf(rk,ch.id)}</span>`;jb=jobBadge(k,p);}
  else{const it=itemById(p.id);if(!it)return '';src=itemURL(it,22);sz=it.sz;}
  const art=cls.indexOf('char')>=0?`<span class="cw">${img(src)}</span>`:img(src);
  return `<div class="placed ${cls} ${p.dir<0?'flip':''}" data-u="${p.u}" style="left:${p.x}%;top:${p.y}%;z-index:${Math.round(p.y*10)};--sz:${sz}">${art}${lvb}${jb}</div>`;}).join('')+guestHTML(k,host);
 const bag=[];
 if(!ro){
  rk.chars.forEach(id=>{if(!rk.room.placed.some(p=>p.t==='char'&&p.id===id)){const ch=charById(id);if(ch)bag.push(`<button data-act="place" data-t="char" data-id="${id}">${img(charURL(ch))}${esc(cname(rk,ch))}</button>`);}});
  ITEMS.forEach(it=>{const left=ownedCount(rk,it.id)-placedCount(rk,it.id);if(left>0)bag.push(`<button data-act="place" data-t="item" data-id="${it.id}">${left>1?`<span class="n">${left}</span>`:''}${img(itemURL(it,22))}${it.name}</button>`);});
 }
 const empty=!rk.room.placed.length&&!bag.length;
 const land=window.matchMedia&&matchMedia('(min-aspect-ratio:1/1)').matches;
 const bg=villageBG(th,land?120:108,land?75:162);
 const hasRobot=rk.chars.some(id=>{const c=charById(id)||{};return c.type==='robot'||c.type==='tobot';});
 const hasPoke=rk.chars.some(id=>(charById(id)||{}).type==='poke');
 const banner=ro?`<div class="visitbar"><span>⛵ <b>${esc(host.name)}의 섬</b>에 놀러 왔어요!</span><button class="btn mini" data-act="visit" data-id="">내 섬으로 🏝️</button></div>`:`<div class="regionbar">${th.rem||''} ${esc(th.region||'')} · ${esc(th.name)}</div>`;
 const gift=ro?`<div class="giftbox">${giftDone(k,host)?'<span class="giftdone">✅ 오늘은 인사 선물을 줬어요</span>':'<button class="btn gift" data-act="visitGift">🎁 인사 선물 주기 <small>둘 다 🪙 +1</small></button>'}</div>`:'';
 const hint=ro?('놀러 온 섬에서는 물건을 옮길 수 없어요. 친구를 톡 누르면 인사해요!'+(hasRobot?'<br>로봇을 톡 누르면 변신하는 걸 구경할 수 있어요!':''))
   :(empty?'상점에서 물건을 사면 내 섬에 생겨요! (친구는 야생·또봇센터에서)':'끌어서 옮겨 보세요. 아래 가방 칸으로 끌어 놓으면 가방에 넣어요.'+(hasPoke?'<br>포켓몬을 톡 누르면 섬일을 마치고 코인을 가져와요! (1분마다, 하루 15번)':'')+(hasRobot?'<br>로봇을 톡 누르면 탈것으로 변신해요!':''));
 ROOMSIG=(V.visit||'')+'|'+rk.room.placed.filter(p=>p.t==='char').map(p=>p.u+(canWork(rk,p)?'1':'0')).join(',');
 const kw=wildOf(k),wildHTML=(!host&&kw)?`<button class="findStar" data-wild="1" aria-label="반짝이는 곳을 눌러 친구 만나기" style="left:${Math.max(13,Math.min(85,kw.x))}%;top:${Math.max(71,Math.min(79,kw.y))}%"><svg class="wildGrass" viewBox="0 0 80 80" aria-hidden="true"><ellipse cx="40" cy="69" rx="37" ry="7" fill="#214337" opacity=".6"/><g class="leaf0" transform="translate(0,0) scale(1,1)"><path d="M40 71H12V65H7V56H3V49H12L18 55V39L30 51L33 43L42 61Z" fill="#1c594c" stroke="#193e3c" stroke-width="2"/><path d="M38 66L22 48V58L9 54L18 66Z" fill="#68b848"/><path d="M30 68L15 57L24 69Z" fill="#bce85c"/></g><g class="leaf1" transform="translate(80,0) scale(-1,1)"><path d="M40 71H12V65H7V56H3V49H12L18 55V39L30 51L33 43L42 61Z" fill="#1c594c" stroke="#193e3c" stroke-width="2"/><path d="M38 66L22 48V58L9 54L18 66Z" fill="#68b848"/><path d="M30 68L15 57L24 69Z" fill="#bce85c"/></g></svg><svg class="wildLight" viewBox="0 0 80 80" aria-hidden="true"><defs><path id="glint" d="M0-22 Q3-4 17 0 Q3 4 0 22 Q-3 4-17 0 Q-3-4 0-22Z"/></defs><g fill="#fff9ad" stroke="#f69718" stroke-width="2"><use href="#glint" x="40" y="40"/><use href="#glint" transform="translate(62 19) scale(.52)"/><use href="#glint" transform="translate(15 51) scale(.44)"/><use href="#glint" transform="translate(56 62) scale(.32)"/></g><use href="#glint" transform="translate(40 40) scale(.65)" fill="white"/></svg></button>`:'';
 return `${harborStyle()}<div class="bayLayout"><div class="scene${ro?'':' vv'}" id="scene" style="${bg?`background-image:url(${bg})`:''}">${ro?'':islandVillageHTML(k)}${placed}${wildHTML}${ro?'':'<div class="bin" id="bin">🎒 여기에 놓으면 가방에 넣어요</div>'}</div>
  <aside class="baySide">${banner}<div class="harborSign"><small>✦ ${niceDate()} ✦</small><b>${esc(rk.name)}의 섬</b><div class="isleStats"><span>친구 <strong>${rk.chars.length}</strong></span><span>미션 <strong>${doneCount(rk)}/${rk.tasks.length}</strong></span></div></div>
 ${!ro&&kw?'<div class="secretHint">✦ 풀숲이 반짝여요!</div>':''}
 ${cheerPanel(k,host)}<details class="islandHelp"><summary>섬에서 놀기</summary><p class="roomhint">${hint}</p></details>${visitChips(k)}
  ${gift}
  ${bag.length?`<div class="sectitle">🎒 가방 (눌러서 섬에 꺼내기)</div><div class="bag">${bag.join('')}</div>`:''}</aside></div>`;
}

const ISLE_CHEERS=[['❤️','사랑해!'],['👏','잘했어!'],['💪','힘내!'],['👍','최고야!'],['🥳','축하해!'],['🌟','멋져!']];
function cheerLog(k){return Array.isArray(k.cheers)?k.cheers.filter(c=>c&&Number.isInteger(c.i)&&ISLE_CHEERS[c.i]):[]}
function cheerPanel(me,host){
 const logs=cheerLog(host||me);
 if(host)return `<section class="waveBox"><b>${esc(host.name)} 응원하기</b><div class="waveGrid">${ISLE_CHEERS.map(([em,msg],i)=>`<button data-wave="${i}" aria-label="${em} ${msg}"><span>${em}</span>${msg}</button>`).join('')}</div><div role="status" id="waveStatus">하나를 눌러 마음을 전해요</div></section>`;
 if(!logs.length)return '';
 const row=c=>`<div class="waveRow"><span>${ISLE_CHEERS[c.i][0]}</span><div><b>${esc(c.name)}</b> · ${c.day===today()?'오늘':esc(String(c.day).slice(5))}<br>${ISLE_CHEERS[c.i][1]}</div></div>`;
 return `<section class="waveBox"><b>받은 응원 💌</b>${row(logs[0])}${logs.length>1?'<details><summary>이전 응원 '+(logs.length-1)+'개</summary>'+logs.slice(1).map(row).join('')+'</details>':''}</section>`;
}
function leaveCheer(me,host,i){
 if(!me||!host||host.id===me.id||!ISLE_CHEERS[i])return false;
 const old=host.cheers;
 host.cheers=[{name:me.name,from:me.id,day:today(),i},...cheerLog(host)].slice(0,20);
 try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){host.cheers=old;return false}
 pushSnapshot('응원',false);return true;
}
function bindCheers(scene,host){
 if(!host)return;
 document.querySelectorAll('.waveGrid button').forEach(b=>b.addEventListener('click',()=>{
 if(!scene.isConnected||V.visit!==host.id)return;
 const i=Number(b.dataset.wave),me=kid(V.k);
 if(!leaveCheer(me,host,i))return toast('응원을 저장하지 못했어요');
 const [em,msg]=ISLE_CHEERS[i];
 document.getElementById('waveStatus').textContent=em+' 응원을 보냈어요!';
 scene.querySelector('.waveBurst')?.remove();
 const burst=document.createElement('div');burst.className='waveBurst';
 burst.innerHTML='<span>'+em+'</span>'+esc(me.name)+' · '+msg;
 scene.appendChild(burst);setTimeout(()=>burst.remove(),2000);
 }));
}
function bindRoom(){
 const host=(V.visit&&V.visit!==V.k)?kid(V.visit):null;
 const k=host||kid(V.k);if(!k)return;
 const scene=$('#scene'),bin=$('#bin');if(!scene)return;
 bindCheers(scene,host);
 scene.querySelectorAll('[data-wild]').forEach(el=>{el.addEventListener('click',ev=>{ev.stopPropagation();if(el.disabled)return;el.disabled=true;el.classList.add("found");const w=k.wild;setTimeout(()=>{if(el.isConnected&&w===k.wild&&V.k===k.id){islandWild(k);el.disabled=false;el.classList.remove("found");}},matchMedia("(prefers-reduced-motion:reduce)").matches?0:420);});});
 if(!host){maybeWild(k,0.7);wildClear();WILD_T=setInterval(()=>{if(V.s==='kid'&&V.t==='room'&&!V.visit){const kk=kid(V.k);if(!kk||kk.wild)return;maybeWild(kk,0.55);}},32000);}
 scene.querySelectorAll('.placed').forEach(el=>{
  el.addEventListener('pointerdown',ev=>{
   ev.preventDefault();const p=k.room.placed.find(x=>x.u===el.dataset.u);if(!p)return;
   if(host){tapGuest(kid(V.k),k,p,el);return;}
   try{el.setPointerCapture(ev.pointerId);}catch(e){}
   const rect=scene.getBoundingClientRect();let moved=false;const sx=ev.clientX,sy=ev.clientY,ox=p.x,oy=p.y;
   const move=e=>{if(!moved&&Math.abs(e.clientX-sx)+Math.abs(e.clientY-sy)>6){moved=true;el.classList.add('drag');bin.classList.add('show');}if(!moved)return;
    p.x=+Math.max(4,Math.min(96,ox+(e.clientX-sx)/rect.width*100)).toFixed(1);p.y=+Math.max(74,Math.min(97,oy+(e.clientY-sy)/rect.height*100)).toFixed(1);
    el.style.left=p.x+'%';el.style.top=p.y+'%';const b=bin.getBoundingClientRect();bin.classList.toggle('hot',e.clientX>b.left-10&&e.clientX<b.right+10&&e.clientY>b.top-24&&e.clientY<b.bottom+12);};
   const up=()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);
    const hot=bin.classList.contains('hot');el.classList.remove('drag');bin.classList.remove('show','hot');
    if(!moved){tapPlaced(k,p,el);return;}
    if(hot){k.room.placed.splice(k.room.placed.indexOf(p),1);toast('가방에 넣었어요 🎒');}
    save();render();};
   el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  });
 });
 startWalk();
}
let LASTTAP={u:'',t:0};
function tapPlaced(k,p,el){
 if(p.t!=='char'){
  el.classList.remove('jump');void el.offsetWidth;el.classList.add('jump');buzz();
  const it=itemById(p.id);
  if(it&&it.shop){floatAt(el,it.shop.em+' '+it.shop.name+' 영업 중!');toast(it.em+' '+it.name+'이(가) 섬에서 영업하고 있어요!');return;}
  return;}
 const ch=charById(p.id);if(!ch)return;
 const now=Date.now(),robot=ch.type==='robot'||ch.type==='tobot';
 roll(k);
 if(canWork(k,p)){collectJob(k,p,ch,el);LASTTAP={u:p.u,t:now};return;}
 if(!robot&&LASTTAP.u===p.u&&now-LASTTAP.t<420){LASTTAP={u:'',t:0};ACT.charInfo({dataset:{id:p.id}});return;}
 LASTTAP={u:p.u,t:now};
 if(robot){p.v=!p.v;save();ding('trans');buzz();render();const n=document.querySelector(`.placed[data-u="${p.u}"]`);
  const t=p.v?'⚡ 트랜스포메이션!':'🤖 로봇 모드!';
  floatAt(n,t);toast(t+' '+cname(k,ch));return;}
 const j=jobByKey(p.job);
 floatAt(el,j.em+' '+j.doing);
 el.classList.remove('jump');void el.offsetWidth;el.classList.add('jump');buzz();
}
function randSpot(){return {x:+(12+Math.random()*76).toFixed(1),y:+(77+Math.random()*7).toFixed(1)};}
function visitShopModal(me,host,it){
 const st=shopState(host,it.id);
 const tipped=st.tipDate===today();
 const boss=st.boss?charById(st.boss):null;
 modal(`<div class="bigart" style="font-size:52px">${it.em}</div><h2>${esc(host.name)}네 ${esc(it.name)}</h2>
  <p>${boss?'점장 '+esc(cname(host,boss))+'가 장사하고 있어요!':'가게를 열심히 꾸미고 있어요'}<br>${tipped?'오늘은 이미 응원했어요 💛':'1코인으로 응원 구매를 해 보세요!'}</p>
  <button class="btn pri" data-m="buy" ${(!tipped&&me.coins>=1)?'':'disabled'} style="width:100%">🛍️ 1코인 쓰고 응원 구매하기</button>
  <div class="btns"><button class="btn" data-m="x">닫기</button></div>`,
  m=>{if(m==='x'){closeModal();return;}
   if(m==='buy'){if(tipped||me.coins<1)return;
    st.tipDate=today();st.tipBy=me.id;
    addCoins(me,-1,host.name+'네 가게 응원 구매','상점');
    addCoins(host,1,me.name+'가 가게를 응원했어요','가게');
    save();ding('buy');closeModal();render();
    toast(`🛍️ 응원 구매! ${esc(host.name)}네 가게에 1코인을 보냈어요`);}
  });
}
/* ---------- shop buildings ---------- */
function shopState(k,id){
 k.shops=k.shops||{};
 const st=k.shops[id]||(k.shops[id]={lv:1,boss:null,count:0,date:'',at:0});
 if(st.date!==today()){st.date=today();st.count=0;}
 if(!st.lv)st.lv=1;
 return st;
}

function harborStyle(){return `<style>
.waveBox{background:#fff9e8;border:2px solid #ddbb82;border-radius:15px;box-shadow:0 3px #d5ae73;padding:10px 7px;text-align:center;font-size:14px;margin:12px 0}
.waveGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:10px 0}
.waveGrid button{font-size:11px;font-weight:bold;background:#ffe6af;border-radius:11px;box-shadow:0 3px #bf884b;padding:5px 0;min-height:59px}
.waveGrid button:nth-child(even){background:#c9eee1;box-shadow:0 3px #629885}
.waveGrid button:active{transform:translateY(2px)}
.waveGrid span,.waveRow span{font-size:24px;display:block}
#waveStatus,.waveBox summary{font-size:12px;color:#694764;padding:5px 0;cursor:pointer}
.waveRow{display:flex;gap:9px;text-align:left;align-items:center;padding:8px 4px;border-top:1px dashed #daba8c;margin-top:6px;line-height:1.5;font-size:13px;overflow-wrap:anywhere}
.waveBurst{position:absolute;pointer-events:none;z-index:1800;top:38%;left:50%;transform:translate(-50%,-50%);background:#fff4cf;border:3px solid #352747;box-shadow:0 5px #34244466;border-radius:22px;font-size:18px;font-weight:bold;text-align:center;padding:12px 22px;white-space:nowrap}
.waveBurst span{display:block;font-size:52px}
@media(prefers-reduced-motion:no-preference){.waveBurst{animation:waveRise 2s both}@keyframes waveRise{0%{opacity:0;translate:0 32px;scale:.8}15%,75%{opacity:1;translate:0 0}100%{opacity:0;translate:0 -45px}}}

#scene .placed.char:after{content:"";position:absolute;bottom:-2%;left:16%;width:68%;height:16%;background:#14274b55;border-radius:50%;z-index:-1;pointer-events:none}
#scene .placed.char .lvmini{border:1.5px solid #ffda81;background:#292645;color:#fff0ac;box-shadow:0 2px #221d37;bottom:-7px;font-size:11px;padding:1px 6px;right:0}
.baySide .harborSign{padding:15px 9px;background:radial-gradient(circle at 12% 16%,#fff7c9 1px,transparent 2px),radial-gradient(circle at 87% 35%,#ffdfa6 1px,transparent 2px),linear-gradient(#272450,#525084);border:2px solid #292448;box-shadow:0 4px #c9ac87}
.harborSign b{font-size:21px;color:#fff2c1}
.isleStats{display:flex;justify-content:space-evenly;color:white;border-top:1px solid #ffffff45;padding-top:10px;font-size:13px}
.isleStats strong{color:#ffe491}
.islandHelp,.secretHint{font-size:14px;font-weight:bold;background:#ffdea0;margin:12px 0;border-radius:10px;padding:11px;text-align:center}
.islandHelp{background:#fffdf3;border:2px solid #e2c89c;cursor:pointer}
.baySide .visitrow .chip{background:#def3dc;border:2px solid #58957b;box-shadow:0 2px #387259;color:#29494a}
.baySide .visitrow .chip.on{background:#92dfc5}
.baySide .bag button{background:#fffaf0;border:2px solid #c99b6c;box-shadow:0 3px #ab795b}
.sheet:has(.meetGlade){padding-top:0;overflow-x:hidden}
.meetGlade{position:relative;isolation:isolate;margin:0 -20px 18px;height:170px;display:grid;place-items:end center;padding-bottom:25px;background:radial-gradient(ellipse at 50% 83%,#a7d878 0 20%,#589a6d 21% 42%,transparent 43%),radial-gradient(ellipse at 50% 88%,#ffecac,#8cb3ce 45%,#373461 95%);border-bottom:4px solid #423359}
.meetGlade:after{content:"";position:absolute;z-index:-1;width:100px;height:17px;background:#224b5655;border-radius:50%;bottom:18px}
.meetGlade:before{content:"✦　 ✧　　　✦　　 ✧";color:#ffeda8;font-size:23px;position:absolute;top:20px;left:0;right:0}
.meetGlade img{max-width:125px;max-height:122px;object-fit:contain}

#scene .findStar{position:absolute;transform:translate(-50%,-60%);width:clamp(58px,8vw,90px);aspect-ratio:1;z-index:1250;touch-action:manipulation;border-radius:50%;background:radial-gradient(#fffdbdce,#ffcc4855 45%,transparent 70%)}
.findStar .wildGrass{position:absolute;inset:0;width:100%;overflow:visible}
.findStar .wildLight{position:relative;top:-12%;display:block;width:100%;filter:drop-shadow(0 0 5px #fff69a)}
@media(prefers-reduced-motion:no-preference){.findStar .wildLight{animation:starBeat 1.65s ease-in-out infinite}.fishingBoat{animation:boatRock 5s ease-in-out infinite alternate}.mist{animation:waterDrop 1.1s linear infinite}
@keyframes boatRock{to{transform:translate(16px,-3px)}}@keyframes waterDrop{from{transform:translateY(-4px)}to{transform:translateY(5px);opacity:.2}}
.findStar .wildGrass g{transition:translate .38s}.findStar.found .leaf0{translate:-12px 2px}.findStar.found .leaf1{translate:12px 2px}
.findStar.found .wildLight{animation:flashUp .42s ease-out forwards}@keyframes flashUp{to{transform:translateY(-24%) scale(1.45);opacity:0}}
.findStar g use:nth-child(even){animation:starWink 1.1s ease-in-out infinite alternate}@keyframes starBeat{0%,100%{transform:scale(.78) rotate(-8deg)}50%{transform:scale(1.12) rotate(7deg);filter:drop-shadow(0 0 10px #ffe45e)}}@keyframes starWink{to{opacity:.18}}}
.kidWorld .bld:not(.boat) .bart{aspect-ratio:56/40;filter:drop-shadow(0 3px 0 #22304c44)}
.kidWorld .bld.lock .bart{filter:saturate(.7)}
.kidWorld .bld .btag{background:#fff2cb;color:#392543;border:2px solid #402847;border-radius:7px;font-size:11px;padding:1px 6px;box-shadow:0 2px #402847}
.kidWorld .bld .block{background:#342848;color:#ffe795;top:76%;font-size:11px;opacity:1}
.bay{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.market .su-em svg{width:76px;display:block}
.market .shopup{background:#ffedc6;border:2px solid #543754;box-shadow:0 4px #dbb882;overflow:hidden;padding:12px}
.market .shopup:before{content:"";display:block;margin:-12px -12px 12px;height:20px;background:repeating-linear-gradient(90deg,#eb645d 0 24px,#fff9da 24px 48px);border-bottom:4px solid #ad4a49}
.market .su-b{background:#86dfb6;color:#263e47;border:2px solid #352642;font-size:14px}
.market .chips{display:flex;flex-wrap:wrap;overflow:visible;gap:7px}
.market .chip{font-size:14px;min-height:42px;padding:6px 9px;white-space:normal}
.market .chip.on{background:#353257;color:#fff5c5}
.market .grid{grid-template-columns:repeat(auto-fill,minmax(min(120px,46%),1fr));gap:10px}
.market .item{min-width:0;border-radius:16px;border:2px solid #d2b688;box-shadow:0 4px #dfc598;background:#fffdf1;padding-top:23px}
.market .item .art{width:100%;background:linear-gradient(#e1f4ed,#f3f6d9);border-bottom:5px solid #be885e}
.market .item .nm{font-size:14px;overflow-wrap:anywhere}
.market .price{background:#ffe292;border-radius:20px;padding:4px 8px}
.market .item.lvlock{opacity:.82}
.market details{padding:10px 0;font-size:14px;line-height:1.6}
.market summary{cursor:pointer;font-weight:bold}
.market h2{font-size:20px;margin:8px 0 16px}
.harborSign{display:grid;gap:7px;background:#31365f;color:#ffe394;border-radius:13px;padding:14px 8px;text-align:center;margin:10px 0}.harborSign small{color:#fff5d9;font-size:12px}
.baySide .visitrow{flex-wrap:wrap;overflow:visible}
@media(min-width:740px) and (orientation:landscape){
 #app:has(.bayLayout),#app:has(.market),#app:has(.atHome){max-width:1450px;padding:10px 12px 16px}
 .kidWorld:has(.bayLayout),.kidWorld:has(.market),.kidWorld.atHome{position:relative;border-radius:20px;background:#fff4d7;padding:7px}
 .kidWorld:is(:has(.market),:has(.bayLayout),.atHome) .kidhead{margin:0 0 9px;border-radius:15px}
 .kidWorld:is(:has(.market),:has(.bayLayout),.atHome) .tabs{position:absolute;left:32%;right:32%;width:auto;top:13px;bottom:auto;border:0;padding:0;background:transparent}
 .kidWorld:is(:has(.market),:has(.bayLayout),.atHome) .tabs button{font-size:15px}
 .bayLayout,.market{display:grid;gap:12px;align-items:start;grid-template-columns:minmax(0,1fr) clamp(192px,22vw,310px)}
 .bayLayout #scene{aspect-ratio:auto;height:calc(100dvh - 110px);min-height:410px;max-height:850px;border:3px solid #36264b;border-radius:16px}
 .bayLayout #scene .bld:not(.boat){width:min(12%,11.2dvh);min-width:49px}
 .bayLayout #scene .boat{width:9%;left:88%!important}
 .bayLayout #scene .btag{font-size:clamp(10px,1.2vw,15px)}
 .baySide,.marketSide{padding:8px;max-height:calc(100dvh - 110px);overflow:auto}
 .baySide .regionbar{background:#373050;border:0;color:#fff1bd;padding:12px 5px}
 .baySide .vlab{width:100%;font-size:16px}
 .baySide .roomhint{font-size:13px;line-height:1.7;text-align:left}
 .baySide .bag{flex-wrap:wrap}
 .market{grid-template-columns:clamp(230px,26vw,335px) minmax(0,1fr)}
 .marketSide{position:sticky;top:6px}
 .marketMain{min-width:0;padding:6px 12px 20px}
 .market .grid{grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:14px}
 .market .item .art{height:105px}
 .market .chips{display:grid;grid-template-columns:1fr 1fr}
 .market .chip{width:100%;font-size:13px}
 .atHome{display:grid;grid-template-columns:1.15fr 1fr;align-items:center}
 .atHome .kidhead{grid-column:1/-1}
 .atHome .cabinArt{border-radius:16px;overflow:hidden}
 .atHome .journal{border:0}
}
</style>`}
