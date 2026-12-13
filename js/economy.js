/* 할일 코인 섬 — economy.js (V2.0 1차 모듈 분리) */
'use strict';
/* ---------- V2.0 경제 규칙 ---------- */
const ECON = {
  taskBase: 1, diff: [0, 1, 2], allDone: 3,            /* 할일 1코인 · 보통 +1 · 어려움 +2 · 하루 완료 +3 */
  studyMax: 3, battleCoinMax: 2, jobsMax: 3, shopCoinMax: 2, /* 일일 수익 상한: 할일이 가장 큰 수입이 되게 */
  wildPerDay: 2, gacha: 150
};
function taskCoins(t) { return Math.max(0, Math.min(999, (t && t.coins) || 0)); }
function diffName(t) { const d = (t && t.diff) || 0; return d >= 2 ? '어려움' : d === 1 ? '보통' : '기본'; }
function taskRewardTotal(k) { return (k.tasks || []).reduce((a, t) => a + taskCoins(t), 0); }

/* ---------- 코인 내역(원장) ---------- */
function coinSummary(k, days) {
  const since = Date.now() - (days || 7) * 86400000;
  const out = {};
  (k.ledger || []).forEach(e => { if (e.t >= since) out[e.cat || '기타'] = (out[e.cat || '기타'] || 0) + (e.a || 0); });
  return out;
}
function ledgerModal(k) {
  if (!k) return;
  const rows = (k.ledger || []).slice(0, 80).map(e => {
    const d = new Date(e.t);
    const hh = String(d.getHours()).padStart(2, '0'), mm = String(d.getMinutes()).padStart(2, '0');
    const amt = e.a > 0 ? '+' + e.a : String(e.a || 0);
    return `<div class="lrow"><span class="lt">${d.getMonth() + 1}/${d.getDate()} ${hh}:${mm}</span><span class="lc">${esc(e.cat || '기타')}</span><span class="lm">${esc(e.m || '')}${e.to === 'bank' ? ' 🐷' : ''}</span><span class="la ${e.a > 0 ? 'plus' : e.a < 0 ? 'minus' : ''}">${amt}</span><span class="lb">${e.bal != null ? e.bal : ''}</span></div>`;
  }).join('') || '<div class="sub" style="padding:10px">아직 코인 내역이 없어요. 할일을 하면 여기에 쌓여요!</div>';
  const sum = coinSummary(k, 7);
  const chips = Object.keys(sum).map(c => `<span class="sumchip">${esc(c)} <b class="${sum[c] >= 0 ? 'plus' : 'minus'}">${sum[c] > 0 ? '+' : ''}${sum[c]}</b></span>`).join('');
  modal(`<div class="bigart" style="font-size:48px">🪙</div><h2>${esc(k.name)}의 코인 내역</h2>
   <p>지갑 🪙 <b>${k.coins}</b>코인 · 최근 7일 <b class="${Object.values(sum).reduce((a, b) => a + b, 0) >= 0 ? 'plus' : 'minus'}">${Object.values(sum).reduce((a, b) => a + b, 0) > 0 ? '+' : ''}${Object.values(sum).reduce((a, b) => a + b, 0)}</b></p>
   <div class="sumrow">${chips || ''}</div>
   <div class="ledger">${rows}</div>
   <div class="btns"><button class="btn" data-m="x">닫기</button></div>`, m => { if (m === 'x') closeModal(); });
}

/* ---------- 상점 레벨 (Lv.1 작은 상점 → Lv.2 가게 → Lv.3 백화점) ---------- */
const SHOP_LV_MAX=3;
const SHOP_LV_COST={2:15,3:35};
function shopLvNow(k){const v=parseInt(k&&k.shopLv,10);return Math.max(1,Math.min(SHOP_LV_MAX,v||1));}
function shopLvOfItem(it){if(!it)return 1;if(it.ball)return it.ball==='normal'?1:it.ball==='super'?2:3;return Math.min(3,tierIdx(it.price)+1);}
function shopLvOfChar(ch){if(!ch)return 1;if(ch.type==='custom')return 1;return Math.min(3,charTier(ch));}
function shopLvName(lv){return lv>=3?'백화점':lv===2?'가게':'작은 상점';}
function shopUpInfo(k){const lv=shopLvNow(k);if(lv>=SHOP_LV_MAX)return null;return {from:lv,to:lv+1,cost:SHOP_LV_COST[lv+1],workers:lv===1?1:2};}
function lvOf(k,id){const v=((k&&k.lv)||{})[id]||1;return Math.max(1,Math.min(10,v));}
function upCost(lv){return 3+(lv-1)*2;}

/* ---------- evolution / combine quests ---------- */
const EVO_QUESTS={
 p2:{kind:'act',text:"엄마한테 '사랑해요' 하고 안아 드리기 💛"},
 p5:{kind:'act',text:"아빠한테 '고마워요' 말하고 어깨 주물러 드리기"},
 p8:{kind:'act',text:"자기 전에 식구들 신발 가지런히 정리하기 👟"},
 p26:{kind:'act',text:"동생이나 형제 한 번 도와주기 🤝"},
 p55:{kind:'act',text:"식사 후 내 그릇 스스로 치우기 🍚"},
 p907:{kind:'act',text:"오늘 하루 '고맙습니다' 세 번 말하기"},
 p910:{kind:'act',text:"동생·형제에게 장난감 하나 양보하기"},
 p913:{kind:'act',text:"엄마 아빠 심부름 한 가지 해 오기"},
 p153:{kind:'act',text:"방 정리하고 부모님께 보여 드리기 🧹"},
 p38:{kind:'act',text:"할머니·할아버지께 안부 전화 드리기 ☎️"},
 p134:{kind:'act',text:"양치할 때 물 아껴 쓰기 💧"},
 p135:{kind:'act',text:"형제와 사이좋게 한 번 놀아 주기 ⚡"},
 p136:{kind:'act',text:"따뜻한 말 '사랑해' 한 번 더 말하기 🔥"},
 p196:{kind:'act',text:"현관 신발 정리하고 정돈하기 ☀️"},
 p197:{kind:'act',text:"자기 전에 오늘 고마웠던 일 말하기 🌙"},
 p470:{kind:'act',text:"화분이나 식물에 물 주기 🌿"},
 p471:{kind:'act',text:"냉장고에서 물 한 잔 떠다 드리기 ❄️"},
 p700:{kind:'act',text:"가족에게 애정 담은 쪽지 남기기 💌"},
 p3:{kind:'days',days:3,text:'3일 동안 오늘 할일 모두 끝내기'},
 p6:{kind:'days',days:3,text:'3일 동안 오늘 할일 모두 끝내기'},
 p9:{kind:'days',days:3,text:'3일 동안 오늘 할일 모두 끝내기'},
 p908:{kind:'days',days:3,text:'3일 동안 오늘 할일 모두 끝내기'},
 p911:{kind:'days',days:3,text:'3일 동안 오늘 할일 모두 끝내기'},
 p914:{kind:'days',days:3,text:'3일 동안 오늘 할일 모두 끝내기'},
 p154:{kind:'days',days:3,text:'3일 동안 오늘 할일 모두 끝내기'}
};
const COMBINE_QUESTS={
 t_titan:{kind:'act',text:"엄마·아빠께 큰 소리로 '고마워요!' 하고 안아 드리기 💛"},
 t_tri:{kind:'days',days:2,text:'2일 동안 오늘 할일 모두 끝내기'},
 t_quad:{kind:'act',text:'가족을 위해 집안일 하나 정성껏 돕기 🤝'},
 t_giga:{kind:'days',days:5,text:'5일 동안 오늘 할일 모두 끝내기'}
};
function daysSince(k,since){const set={};(k.allDoneDates||[]).forEach(d=>{if(!since||d>=since)set[d]=1;});return Object.keys(set).length;}
function questDays(k,key){const since=(k.gotAt||{})[key]||today();return daysSince(k,since);}
function questState(k,q,gotKey,actKey){
 if(!q)return {ok:true,none:true,pct:1,label:''};
 if(q.kind==='act'){const done=!!((k.evoDone||{})[actKey]);return {ok:done,act:true,key:actKey,label:q.text,pct:done?1:0};}
 const d=q.days||3,n=questDays(k,gotKey);
 return {ok:n>=d,days:d,n:Math.min(n,d),label:q.text,pct:Math.min(1,n/d)};
}
function evoQuestState(k,ch,evo){return questState(k,EVO_QUESTS[evo.to],ch.id,ch.id+'_'+evo.to);}
function combineQuestState(k,ch){return questState(k,COMBINE_QUESTS[ch.id],(ch.need||[])[0]||ch.id,'c'+ch.id);}
function questHTML(st){
 if(!st||st.none)return '';
 const done=st.ok;
 const prog=st.act?(done?'✅ 완료!':'아직이에요'):`진행도: <b>${st.n} / ${st.days}일</b> ${done?'✅':''}`;
 return `<div class="qbox ${done?'ok':''}"><div class="qhead">🎯 ${st.act?'부모님 확인 미션':'며칠 동안 미션'}</div><div class="qtext">${esc(st.label)}</div><div class="qprog">${prog}</div>${st.act?'':`<div class="qbar"><i style="width:${Math.round(st.pct*100)}%"></i></div>`}${st.act&&!done?`<button class="btn qbtn" data-m="qok:${esc(st.key)}">👨‍👩‍👧 부모님 확인 받기</button>`:''}</div>`;
}
function parentConfirm(cb){
 if(!S.set.pin){modal(`<div class="bigart" style="font-size:46px">👨‍👩‍👧</div><h2>부모님 확인</h2><p>아이가 미션을 정말 해냈나요?<br>어른이 확인하고 눌러 주세요.</p><div class="btns"><button class="btn" data-m="x">아직요</button><button class="btn pri" data-m="ok">확인했어요</button></div>`,m=>{if(m==='x')closeModal();if(m==='ok'){closeModal();cb();}});return;}
 pinPad('부모님 확인','비밀번호 4자리를 눌러 주세요',v=>{if(v===S.set.pin){cb();return true;}buzz();return false;});
}
function doEvolve(k,ch,t2,evoDef){
 if(!t2||!evoDef||k.chars.includes(t2.id))return;
 const st=evoQuestState(k,ch,evoDef);
 if(!st.ok){toast('미션을 먼저 완료해야 진화할 수 있어요!');return;}
 if(k.coins<evoDef.cost){toast('코인이 조금 더 필요해요');return;}
 const oldNm=cname(k,ch);
 addCoins(k,-evoDef.cost,'진화: '+ch.name+' → '+t2.name,'진화·합체');
 k.chars=k.chars.map(id=>id===ch.id?t2.id:id);
 k.room.placed.forEach(p=>{if(p.t==='char'&&p.id===ch.id)p.id=t2.id;});
 if(k.partner===ch.id)k.partner=t2.id;
 if(k.lv&&k.lv[ch.id]){k.lv[t2.id]=k.lv[ch.id];delete k.lv[ch.id];}
 if(k.nick&&k.nick[ch.id]){k.nick[t2.id]=k.nick[ch.id];delete k.nick[ch.id];}
 k.gotAt=k.gotAt||{};if(k.gotAt[ch.id])k.gotAt[t2.id]=k.gotAt[ch.id];
 if(k.party)k.party=k.party.map(id=>id===ch.id?t2.id:id);
 if(k.goal&&k.goal.kind==='char'&&k.goal.id===ch.id)k.goal=null;
 save();ding('big');confetti(['✨','⚡','🎉','💛']);render();
 modal(`<div class="bigart">${img(charURL(t2))}</div><h2>✨ ${esc(oldNm)} → ${esc(t2.name)}!</h2><p>축하해요! 미션을 해내고 멋진 모습으로 진화했어요.<br>${esc(t2.desc)}</p><div class="btns"><button class="btn" data-m="x">좋아요</button><button class="btn pri" data-m="room">내 섬 보기</button></div>`,
  m2=>{if(m2==='x')closeModal();if(m2==='room')go({s:'kid',k:k.id,t:'room'});});
}
function evoDetail(k,ch,evo){
 const t=charById(evo.to);if(!t)return;
 const st=evoQuestState(k,ch,evo),canCoin=k.coins>=evo.cost,can=canCoin&&st.ok;
 modal(`<div class="bigart">${img(charURL(t),'pokeart')}</div><h2>${esc(t.name)}</h2><p>${esc(t.desc)}</p>${questHTML(st)}
  <div class="evocost ${canCoin?'':'need'}">${canCoin?`코인 ${evo.cost}개를 써요`:`코인이 ${evo.cost-k.coins}개 더 필요해요`}</div>
  <button class="btn pri" data-m="go" ${can?'':'disabled'} style="width:100%">✨ 진화하기</button>
  ${!st.ok?'<div class="qneed">미션을 먼저 완료해야 진화할 수 있어요!</div>':''}
  <div class="btns"><button class="btn" data-m="x">닫기</button></div>`,
  m=>{if(m==='x'){closeModal();return;}
   if(m&&m.indexOf('qok:')===0){parentConfirm(()=>{k.evoDone=k.evoDone||{};k.evoDone[m.slice(4)]=true;save();closeModal();evoDetail(k,ch,evo);});return;}
   if(m==='go'){if(!can){toast('미션을 먼저 완료해 주세요');return;}closeModal();doEvolve(k,ch,t,evo);}
  });
}
function charLabel(k){return '⚡ 포켓몬';}
function priceTag(k,p){return `<span class="price ${k.coins<p?'no':''}">${COINS()}${p}</span>`;}
function doCombine(k,ch){
 const cst=combineQuestState(k,ch);
 if(!cst.ok){toast('미션을 먼저 완료해야 합체할 수 있어요!');return;}
 const names=(ch.need||[]).map(id=>{const t=charById(id);return t?t.name:id;});
 k.chars.push(ch.id);if(!k.partner)k.partner=ch.id;k.gotAt=k.gotAt||{};k.gotAt[ch.id]=today();
 const pp=Object.assign({u:uid(),t:'char',id:ch.id},randSpot());k.room.placed.push(pp);startJob(k,pp,ch,true);
 save();ding('big');confetti(['⚡','🤖','✨','🎉']);render();
 toast('⚡ '+names.join('·')+' 인티그레이션! '+ch.name+' 합체 완료!');
 modal(`<div class="bigart">${img(charURL(ch),'pokeart')}</div><h2>⚡ 인티그레이션! (합체)</h2><p>${esc(names.join('·'))} 인티그레이션!<br><b>${esc(ch.name)}</b> 합체 완료!</p><div class="btns"><button class="btn" data-m="x">좋아요</button><button class="btn pri" data-m="room">내 섬 보기</button></div>`,
  m=>{if(m==='x')closeModal();if(m==='room')go({s:'kid',k:k.id,t:'room'});});
}
function needInfo(k,ch){const need=ch.need||[];const have=need.filter(id=>k.chars.includes(id)).length;return {need,have,ok:need.length>0&&have===need.length};}
function charCard(k,ch,isGoal){const own=k.chars.includes(ch.id),tr=tierBadge(ch),ni=ch.need&&!own?needInfo(k,ch):null;
 const needLv=shopLvOfChar(ch),lvLock=!own&&!ni&&needLv>shopLvNow(k);
 return `<button class="item${lvLock?' lvlock':''}" data-act="${own?'charInfo':ni?'combine':lvLock?'shopLock':'buy'}" data-kind="char" data-id="${ch.id}"${lvLock?` data-lv="${needLv}"`:''}><span class="tier ${tr[0]}">${tr[1]}</span>${isGoal('char',ch.id)?'<span class="goalmark">🎯</span>':''}
  <div class="art">${img(charURL(ch),(ch.type==='poke'||ch.type==='tobot')?'pokeart':'',ch.name)}</div><div class="nm">${esc(own?cname(k,ch):ch.name)}${own&&k.caughtBall[ch.id]?` ${ballEmoji(k,k.caughtBall[ch.id])}`:''}</div><div class="ds">${esc(ch.desc)}</div>
  ${own?`<span class="owned">${k.partner===ch.id?'내 짝꿍 💛':'내 섬에 있어요'}</span><span class="lvbadge">Lv.${lvOf(k,ch.id)}</span>`:ni?`<span class="owned" style="background:${ni.ok?'#e8a020':'#b9a68c'}">⚡ 인티그레이션 ${ni.have}/${ni.need.length}</span>`:lvLock?`<span class="price lvreq">🔒 상점 Lv.${needLv} 필요</span>`:priceTag(k,ch.price)}</button>`;}
function customCards(k,isGoal){
 return `<button class="item" data-act="addCustom"><div class="art" style="font-size:44px">📷</div><div class="nm">그림으로 친구 만들기</div><div class="ds">사진이나 그림을 고르면 픽셀 친구가 돼요</div><span class="owned" style="background:#6c8cff">무료</span></button>`+
  (k.custom||[]).map(c=>{const ch=charById(c.id);return ch?`<button class="item" data-act="charInfo" data-id="${ch.id}"><span class="tier" style="background:#6c8cff">내 그림</span><div class="art">${img(charURL(ch),'',ch.name)}</div><div class="nm">${esc(cname(k,ch))}</div><div class="ds">${esc(ch.desc)}</div><span class="owned">${k.partner===ch.id?'내 짝꿍 💛':'내 섬에 있어요'}</span></button>`:'';}).join('');
}

/* ---------- piggy bank ---------- */
function bankOf(k){k.bank=k.bank||{coins:0,lastInterestDate:today()};return k.bank;}
function bankModal(k){
 const b=bankOf(k);
 modal(`<div class="bigart" style="font-size:52px">🐷</div><h2>돼지 저금통</h2>
  <p>내 지갑: 🪙 ${k.coins}코인 · 저금통: 🐷 ${b.coins}코인</p>
  ${b.lastInterest?`<div class="bankmsg">🐷 저금한 보람! 저금통에 이자 +${b.lastInterest}코인이 붙었어요! (다음 이자는 7일 뒤)</div>`:''}
  <div class="banklab">저금하기</div>
  <div class="bankbtns">${[1,5,10].map(n=>`<button class="btn" data-m="put:${n}" ${k.coins>=n?'':'disabled'}>🐷 ${n}</button>`).join('')}</div>
  <div class="banklab">찾기</div>
  <div class="bankbtns">${[1,5,10].map(n=>`<button class="btn" data-m="take:${n}" ${b.coins>=n?'':'disabled'}>🪙 ${n}</button>`).join('')}</div>
  ${b.coins>0?`<div class="btns"><button class="btn" data-m="all">전부 찾기 (${b.coins}코인)</button></div>`:''}
  <div class="bankhint">쓰고 싶은 걸 참고 7일 모아두면 주 3% 이자가 붙어요!<br>(한 번에 최대 5코인 · 마지막 이자 ${b.lastInterestDate===today()&&b.lastInterest?b.lastInterest:0}코인)</div>
  <div class="btns"><button class="btn" data-m="x">닫기</button></div>`,
  m=>{if(m==='x'){closeModal();return;}
   if(m&&m.indexOf('put:')===0){const n=+m.slice(4);if(k.coins<n)return;addCoins(k,-n,'저금통에 저금','저금통');b.coins+=n;save();ding('buy');closeModal();bankModal(k);return;}
   if(m&&m.indexOf('take:')===0){const n=+m.slice(5);if(b.coins<n)return;b.coins-=n;addCoins(k,n,'저금통에서 찾기','저금통');save();ding('buy');closeModal();bankModal(k);return;}
   if(m==='all'){const n=b.coins;if(!n)return;b.coins=0;addCoins(k,n,'저금통에서 전부 찾기','저금통');save();ding('buy');closeModal();bankModal(k);return;}
  });
}
function bankBar(k){
 if(!unlockDef(k,'biz'))return `<button class="bankbtn locked" data-act="bank"><span>🔒 저금통</span><b>10코인에 열기</b></button>`;
 const b=bankOf(k);
 const it=b.lastInterest&&b.lastInterestDate===today();
 return `<button class="bankbtn" data-act="bank"><span>🐷 저금통</span><b>${b.coins}코인</b>${it?`<small>이자 +${b.lastInterest}</small>`:''}</button>`;
}
function shopUpCost(lv){return lv<=1?10:20;}
function shopRevenue(k,id){const st=shopState(k,id);return st.lv<=1?1:2;}
function shopGoods(it){const m={'피카츄 아이스크림가게':'아이스크림','이브이 카페':'커피','잠만보 빵집':'빵','꼬부기 주스가게':'주스','포켓몬 장난감가게':'장난감','포켓몬 하우스':'청소 도움','프렌들리숍':'물건','포켓몬센터':'회복','포켓몬 체육관':'체육관 수업','박사 연구실':'연구 도움','배틀 타워':'순찰','챔피언 성':'성 지킴'};return m[it.name]||'물건';}
function shopModal(k,it){
 const st=shopState(k,it.id);
 const boss=st.boss?charById(st.boss):null;
 const rev=shopRevenue(k,it.id);
 const canUp=st.lv<3&&k.coins>=shopUpCost(st.lv);
 const dayLeft=Math.max(0,ECON.shopCoinMax-(k.day.shopCoins||0));
 const canGet=st.count<1&&dayLeft>0;
 modal(`<div class="bigart" style="font-size:52px">${it.em}</div><h2>${esc(it.name)} <small>Lv.${st.lv}</small></h2>
  <p>${boss?`${it.em} 점장 ${esc(cname(k,boss))}가 손님에게 ${esc(shopGoods(it))}을 팔아 코인을 모으고 있어요!`:'점장을 정하면 가게가 장사를 시작해요!'}<br>한 번 정산하면 🪙 +${rev}코인 · 오늘 ${st.count}/1번 받았어요 (하루 전체 ${k.day.shopCoins||0}/${ECON.shopCoinMax}코인)</p>
  <button class="btn pri" data-m="collect" ${canGet?'':'disabled'} style="width:100%">🪙 가게 수익 받기 (+${rev})</button>
  ${st.lv<3?`<button class="btn" data-m="up" ${canUp?'':'disabled'} style="width:100%;margin-top:8px">🏗️ 가게 넓히기 (${shopUpCost(st.lv)}코인 → Lv.${st.lv+1})</button>`:'<div class="evook">Lv.3 최고 가게예요! 🏆</div>'}
  <div class="lab" style="text-align:left">점장 정하기</div>
  <div class="chips pchips" style="margin:4px 0 0">${k.chars.filter(id=>charById(id)).map(id=>{const ch=charById(id);return `<button class="pchip ${st.boss===id?'on':''}" data-m="boss:${id}">${esc(cname(k,ch))}</button>`;}).join('')||'<div class="sub">상점에서 친구를 먼저 데려와요</div>'}</div>
  <div class="bankhint">가게 수익은 하루 한 번씩! (가게마다 Lv.1 +1코인 · Lv.2~3 +2코인 · 하루 전체 ${ECON.shopCoinMax}코인까지)</div>
  <div class="btns"><button class="btn" data-m="x">닫기</button></div>`,
  m=>{if(m==='x'){closeModal();return;}
   if(m==='collect'){
    if(!canGet){toast(st.count>=1?'오늘은 이 가게 수익을 다 받았어요':'오늘 가게 수익은 여기까지예요');return;}
    const r=Math.min(rev,dayLeft);st.count++;st.at=Date.now();k.day.shopCoins=(k.day.shopCoins||0)+r;
    addCoins(k,r,'가게 수익: '+it.name,'가게');
    const bn=st.boss&&charById(st.boss)?cname(k,charById(st.boss)):'';
    toast(`${it.em} ${it.name}(Lv.${st.lv}) ${bn?'점장 '+bn+'가 ':''}수익 +${r}코인을 벌었어요!`);
    floatAt(document.querySelector('.coinpill'),'+'+r);
    save();ding('job');bumpCoins();closeModal();render();return;}
   if(m==='up'){const c=shopUpCost(st.lv);if(st.lv>=3||k.coins<c){toast('코인이 조금 더 필요해요');return;}
    addCoins(k,-c,'가게 넓히기: '+it.name,'상점');st.lv++;save();ding('big');confetti(['🏪','✨','⭐']);
    closeModal();shopModal(k,it);render();return;}
   if(m&&m.indexOf('boss:')===0){st.boss=m.slice(5);save();closeModal();shopModal(k,it);return;}
  });
}
