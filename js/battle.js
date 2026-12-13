/* 할일 코인 섬 — battle.js (V2.0 1차 모듈 분리) */
'use strict';
let WILD_T=null;
/* V2.0: 야생 상태를 아이별(k.wild)로 완전 분리 — 형제끼리 섞이지 않는다 */
function wildOf(k){return (k&&k.wild&&charById(k.wild.id))?k.wild:null;}
function setWild(k,o){if(!k)return null;k.wild=Object.assign({k:k.id,fails:0,legend:false,x:50,y:80},o||{});return k.wild;}
function clearWild(k){if(k)k.wild=null;}
function currentWild(){const k=(V&&V.k)?kid(V.k):null;return k?wildOf(k):null;}
function wildClear(){if(WILD_T){clearInterval(WILD_T);WILD_T=null;}}
function wildPool(k){
 const th=themeById(k.room.theme)||THEMES[0];
 return (THEME_SPAWNS[th.id]||THEME_SPAWNS.spring).map(id=>charById(id)).filter(Boolean).concat((th.tobotSpawns||[]).map(id=>charById(id)).filter(Boolean));
}
function pickWild(k){
 const pool=wildPool(k);
 const r=Math.random();
 const tier=r<0.02?4:r<0.08?3:r<0.30?2:1;
 let cand=pool.filter(p=>charTier(p)===tier);if(!cand.length)cand=pool;
 if(!cand.length)cand=POKES.filter(p=>!p.evoOnly);
 return cand[Math.floor(Math.random()*cand.length)];
}
function putWild(k,ch,legend){
 setWild(k,{id:ch.id,fails:0,legend:!!legend,x:+(12+Math.random()*76).toFixed(1),y:+(77+Math.random()*6).toFixed(1)});
 save();
 return k.wild;
}
function taskWild(k){
 if(!k)return null;
 roll(k);
 const ch=pickWild(k);
 if(!ch)return null;
 putWild(k,ch);
 return ch;
}
function maybeWild(k,chance){
 if(k.wild)return;
 roll(k);
 if(k.day.wildDone)return;
 if(Math.random()>(chance||0.7))return;
 const ch=pickWild(k);if(!ch)return;
 putWild(k,ch);
 toast('❗ 야생의 '+ch.name+'이(가) 섬에 나타났다!');ding('gacha');
 setTimeout(()=>{try{render();}catch(e){}},30);
}
function spawnLegend(k){
 roll(k);
 if(k.day.legendDone)return;
 const isBot=false;
  const id=['p151','p150','p384'][Math.floor(Math.random()*3)];
 const ch=charById(id);if(!ch)return;
 k.day.legendDone=true;
 setWild(k,{id,fails:0,legend:true,x:50,y:80});
 save();
 setTimeout(()=>{
  try{render();}catch(e){}
  ding('win');confetti(['🌟','✨','⭐','💛']);
  modal(`<div class="bigart">${img(charURL(ch),'pokeart')}</div><h2>🌟 전설의 ${isBot?'최강 또봇':'포켓몬'}이 나타났어요!</h2><p>오늘 할일을 다 해서 내 섬에 <b>${esc(isBot?'전설의 로봇 '+ch.name:'전설의 '+ch.name)}</b>${josa(isBot?'전설의 로봇 '+ch.name:ch.name,'이','가')} 나타났어요!<br>야생 친구는 3번의 볼 기회가 있어요. 보물찾기처럼 잡아 보세요!</p><div class="btns"><button class="btn pri" data-m="x">좋아요</button></div>`,m=>{if(m==='x')closeModal();});
 },1400);
}
function dittoCheck(k,ch){
 if(!k||k.col!=='mon'||!ch||ch.type!=='poke'||ch.id==='p132')return false;
 if(charTier(ch)>2)return false;
 return Math.random()<0.10;
}
function welcomeQuiz(k,ch,res,ditto){
 const robot=isRobotKid(k);
 const kind=['hanja','eng','math','clock'][Math.floor(Math.random()*4)];
 const q=sgMake(kind)[0];
 const title=ditto?'🎉 어?! 메타몽이었다!':(robot?`🎉 야생의 ${ch.name} 큐브 작동 성공!`:`🎉 앗! 야생의 ${ch.name}${josa(ch.name,'을','를')} 잡았다!`);
 const dittoLine=ditto?'<div class="catchfx">어?! 몬스터볼 안에서 빛이… 앗! 변신해 있던 메타몽이었다!! 🌟</div>':'';
 const line=robot?`${ch.name}: 그것까지 맞춰야 내 파일럿이 될 자격이 있군! 이 문제를 풀어봐라!`:`${ch.name}: 훗... 그것까지 맞춰야 내 트레이너가 될 자격이 있군! 이 문제를 풀어봐라!`;
 const qh=q.clock?`${clockSVG(q.clock.h,q.clock.m)}<div class="sgqsub">지금 몇 시 몇 분일까요?</div>`:(q.ch?`<div class="hanjabig">${q.ch}</div>`:(q.dir==='e2k'?`<div class="engbig">${esc(q.word)} ${q.em}</div>`:q.dir==='k2e'?`<div class="engbig">${q.em} ${esc(q.mean)}</div>`:`<div class="mathbig ${q.word?'word':''}">${esc(q.txt).replace(/\n/g,'<br>')}</div>`));
 modal(`<div class="bigart">${img(charURL(ch),'pokeart')}</div><h2>${esc(title)}</h2>${dittoLine}<p>${esc(line)}</p><div class="sgq">${qh}</div><div class="sgopts">${q.opts.map((o,i)=>`<button class="sgopt" data-m="q${i}">${esc(o)}</button>`).join('')}</div>`,
  m=>{
   if(!m||m[0]!=='q')return;
   const ok=(+m.slice(1))===q.right;
   const ballLine=robot?`🤖 또봇 센터에서 <b>${esc(ch.name)}</b>의 마인드코어가 연결되어 정식 파트너 친구가 되었어요!`:`빨간 불빛이 반짝이더니 찰칵! 🔴 ${esc(ch.name)}${josa(ch.name,'이','가')} 몬스터볼로 쏙 들어갔어요!`;
   if(ok){addCoins(k,1,'포획 퀴즈 정답 보너스','공부');save();}
   modal(`<div class="ballstage"><div class="ballanim ${robot?'cube':''}"><span class="lamp"></span><b>${robot?'🧊':'🔴'}</b></div><div class="ballspark">${ok?'✨ 뿅! ✨':'…'}</div></div><h2>${ok?'찰칵!':'어라?'}</h2><p>${ok?'볼이 흔들흔들… 램프가 깜빡깜빡…':'볼이 흔들흔들… 램프가 깜빡…'}</p>`,()=>{});
   ding('buy');buzz();
   setTimeout(()=>{
   if(ok){ding('big');confetti(robot?['🧊','✨','⭐','💙']:['🔴','✨','⭐','🎉']);}else ding('hit');
   modal(`<div class="bigart">${img(charURL(ch),'pokeart')}</div><h2>${ok?'정답! 🎊':'아쉬워요!'}</h2>
    <p>${esc(ok?`훌륭하군! 🎊 너를 나의 ${robot?'파일럿':'트레이너'}로 인정한다! (+1코인 보너스)`:`${ch.name}: 포기하지 않는 모습이 마음에 들었어. 다음엔 꼭 맞춰라!`)}</p>
    <div class="catchfx ${robot?'cube':'ball'}">${ballLine}</div>
    ${res.own?`<p>${res.max?'이미 최고 레벨이라 🪙 3코인을 받았어요!':`이미 있던 친구라 Lv.${res.lv}로 강해졌어요!`}</p>`:'<p>내 섬에 새 친구가 왔어요!</p>'}
    <div class="btns"><button class="btn pri" data-m="x">좋아요</button><button class="btn" data-m="room">내 섬 보기</button></div>`,
    mm=>{if(mm==='x')closeModal();if(mm==='room')go({s:'kid',k:k.id,t:'room'});});
   },1500);
  });
}
function ballTotal(k){return BALLS.reduce((a,b)=>a+ballCount(k,b[0]),0);}
function wildEncounterModal(k){
 const w=wildOf(k);if(!w)return;
 const ch=charById(w.id);if(!ch)return;
 const robot=isRobotKid(k),nm=ch.name,balls=ballTotal(k),opened=unlockDef(k,'ball');
 if(balls<=0){
  modal(`<div class="bigart" style="font-size:52px">${robot?'🧊':'🔴'}</div><h2>${robot?'큐브':'몬스터볼'}이 하나도 없어요!</h2>
   <p>⚡ 앗! 야생의 <b>${esc(nm)}</b>${josa(nm,'이','가')} 나타났지만, ${robot?'큐브':'몬스터볼'}이 없어서 잡을 수 없어요.<br>${opened?`잡으려면 먼저 🛍️ 우리 섬 상점에서 ${robot?'큐브':'볼'}을 사 와야 해요!`:'잡으려면 먼저 🛍️ 우리 섬 상점(볼·도구)에서 볼을 사 와요!'}</p>
   <button class="btn pri" data-m="shop" style="width:100%">🛍️ ${robot?'큐브':'몬스터볼'} 사러 가기</button>
   <div class="btns"><button class="btn" data-m="x">그냥 두기</button></div>`,
   m=>{if(m==='x'){closeModal();return;}
    if(m==='shop'){closeModal();go({s:'kid',k:k.id,t:'shop',st:'toy'});}});
  return;
 }
 modal(`<div class="bigart">${img(charURL(ch),'pokeart')}</div><h2>⚡ 앗! 야생의 ${esc(nm)}${josa(nm,'이','가')} 나타났다!</h2>
  <p>배틀로 약하게 만든 뒤 ${robot?'큐브':'볼'}을 던지자!<br>HP를 많이 깎을수록 잘 잡혀요.<br><small>야생 배틀은 게임권 없이 무료!</small></p>
  <button class="btn pri" data-m="fight" style="width:100%">⚔️ 야생 배틀 시작!</button>
  <div class="btns"><button class="btn" data-m="x">그냥 두기</button></div>`,
  m=>{if(m==='x'){closeModal();return;}if(m==='fight'){closeModal();startWildBattle(k);}});
}
function startWildBattle(k){
 const w=wildOf(k);if(!w)return;
 const ch=charById(w.id);if(!ch)return;
 if(ballTotal(k)<=0){wildEncounterModal(k);return;}
 if(!partyOf(k).length){toast('배틀할 친구가 없어요. 포켓몬은 야생에서 볼로 잡아요!');return;}
 if(partyFainted(k)){tiredModal(k);return;}
 const ok=startBattle(k,'wild',null,ch.id,true);
 if(ok==='tired'){tiredModal(k);return;}
 if(ok!==true){toast('파티를 먼저 골라 주세요');return;}
 save();ding('trans');
 go({s:'kid',k:k.id,t:'battle'});
}
function islandWild(k){wildEncounterModal(k);}
/* ---------- battle ---------- */
let B={k:null,stage:'setup',pick:null,mode:null,owner:'me',me:null,foe:null,foeKid:null,log:'',end:null};
function newB(kidId){return {k:kidId,stage:'setup',mode:'wild',trainer:null,pick:null,actor:'me',busy:false,end:null,log:'',me:null,foe:null,meParty:[],foeParty:[],meIdx:0,foeIdx:0,foeKid:null,reward:0,meName:'',foeName:'',wildSpawn:false};}
let BT=[];
function bLater(fn,ms){const id=setTimeout(()=>{BT=BT.filter(x=>x!==id);try{fn();}catch(e){}},ms);BT.push(id);return id;}
function bClear(){BT.forEach(clearTimeout);BT=[];}
const SKILL_NAME={p1:'덩굴채찍',p2:'덩굴채찍',p3:'솔라빔',p4:'화염방사',p5:'화염방사',p6:'화염방사',p7:'물대포',p8:'물대포',p9:'하이드로펌프',
 p25:'백만볼트',p26:'백만볼트',p133:'전광석화',p700:'문포스',p39:'노래하기',p54:'물대포',p55:'하이드로펌프',p132:'변신',
 p906:'덩굴채찍',p907:'덩굴채찍',p908:'솔라빔',p909:'화염방사',p910:'화염방사',p911:'화염방사',p912:'물대포',p913:'물대포',p914:'하이드로펌프',
 p152:'덩굴채찍',p153:'덩굴채찍',p154:'솔라빔',p37:'화염방사',p38:'화염방사',p143:'누르기',p94:'섀도볼',p778:'목숨걸기',
 p149:'역린',p448:'인파이트',p658:'물수리검',p151:'사이코키네시스',p150:'사이코브레이크',p384:'에어로블라스트'};
/* 마법천자문식 기술: [이모지, 훈, 음, 한자, 영어] */
const MOVE_TYPE={
 fire:{a:['🔥','불','화','火','Fire'],s:['💥','터질','폭','爆','Blast']},
 water:{a:['💧','물','수','水','Water'],s:['🌊','물결','파','波','Hydro']},
 electric:{a:['⚡','번개','전','電','Spark'],s:['⚡','우레','뇌','雷','Thunder']},
 grass:{a:['🌿','나무','목','木','Vine'],s:['🍃','잎','엽','葉','Solar']},
 ice:{a:['❄️','얼음','빙','氷','Ice'],s:['🌨️','눈','설','雪','Blizzard']},
 rock:{a:['🪨','돌','석','石','Rock'],s:['⛰️','바위','암','岩','Crush']},
 fight:{a:['🥊','힘','력','力','Punch'],s:['👊','주먹','권','拳','Strike']},
 psychic:{a:['🔮','마음','심','心','Psy'],s:['✨','생각','념','念','Psychic']},
 ghost:{a:['👻','그림자','영','影','Shadow'],s:['👻','넋','혼','魂','Ghost']},
 dragon:{a:['🐉','용','룡','龍','Dragon'],s:['☄️','하늘','천','天','Meteor']},
 normal:{a:['⭐','부딪칠','돌','突','Tackle'],s:['🌟','빛','광','光','Beam']}
};
function moveOf(ch,special){
 const t=(ch&&typeOf(ch))||'normal';const m=MOVE_TYPE[t]||MOVE_TYPE.normal;const a=special?m.s:m.a;
 return {em:a[0],hun:a[1],eum:a[2],han:a[3],en:a[4],
  txt:`${a[1]} ${a[2]}(${a[3]})`,
  shout:`${a[0]} ${a[1]} ${a[2]}(${a[3]})! ${a[4]}!`};
}
function atkMove(ch){return moveOf(ch,false);}
function spMove(ch){return moveOf(ch,true);}
function atkName(ch){return atkMove(ch).shout;}
function skillName(ch){return spMove(ch).shout;}
function fighterFor(k,ch,lv){const s=statsFor(ch,lv);return {id:ch.id,name:cname(k,ch),lv,hp:s.hp,max:s.hp,atk:s.atk,gauge:0,guard:false};}
let PK=null;
function pkReset(k){const pool=POKES.filter(p=>!p.evoOnly);PK={k:k.id,shots:0,goals:0,keeper:pool[Math.floor(Math.random()*pool.length)].id,phase:'aim',msg:'⚽ 골대 안의 과녁을 눌러요!',over:false,win:false,prize:''};}
const PK_ZONES=[[26,26],[50,23],[74,26],[34,57],[66,57]];
const PK_DIRS=[['↖️','왼쪽 위'],['⬆️','가운데 위'],['↗️','오른쪽 위'],['⬅️','왼쪽 아래'],['➡️','오른쪽 아래']];
const PK_SPOT=[50,86],PK_KEEP=[50,44],PK_GOALS=4,PK_SAVE=0.45;
function pkOtherZone(dir){const a=[0,1,2,3,4].filter(i=>i!==dir);return a[Math.floor(Math.random()*a.length)];}
function pkScore(k){return `⚽ <b>${PK.goals}골</b> · ${PK.shots}/5번 ${PK.over?(PK.win?'승리! 🎉':'아쉬워요'):''}<br><small>🎟️ 남은 게임권 ${battleLeft(k)}장 · 5번 중 4골이면 승리!</small>`;}
function pkBanner(txt,goal){const g=document.querySelector('.pkgoal');if(!g)return;const d=document.createElement('div');d.className='pkbanner '+(goal?'goal':'save');d.textContent=txt;g.appendChild(d);setTimeout(()=>d.remove(),1500);}
function pkView(k){
 if(!PK||PK.k!==k.id)pkReset(k);
 const kicker=(k.partner&&charById(k.partner))||k.chars.map(charById).filter(Boolean)[0]||null;
 const keeper=charById(PK.keeper)||POKES[0];
 const ksrc=kicker?charURL(kicker):eggURL(k.color);
 const aiming=!PK.over&&PK.phase==='aim';
 const targets=aiming?PK_ZONES.map((z,i)=>`<button class="pktarget" style="left:${z[0]}%;top:${z[1]}%" data-act="pkShoot" data-d="${i}" aria-label="${PK_DIRS[i][1]}">🎯</button>`).join(''):'';
 const msg=PK.over?(PK.win?`🎉 ${PK.goals}골! 승리했어요! ${PK.prize||''}`:`아쉬워요! ${PK.goals}골이에요. 4골 이상이면 이겨요`):(PK.phase==='fly'?'⚽ 슈웃!':PK.msg);
 const foot=PK.over?`<div class="btns"><button class="btn pri" data-act="pkAgain">⚽ 한 번 더!</button><button class="btn" data-act="pkQuit">🎮 게임으로</button></div>`
  :`<div class="pkhelp">골대 안의 점선 과녁을 손가락으로 톡!</div>`;
 return `<div class="pk"><div class="pkscore">${pkScore(k)}</div>
  <div class="pkgoal">
   <div class="pkframe"></div>
   ${targets}
   <div class="pkkeeper" style="left:${PK_KEEP[0]}%;top:${PK_KEEP[1]}%">${img(charURL(keeper),'',keeper.name)}</div>
   <div class="pkball" style="left:${PK_SPOT[0]}%;top:${PK_SPOT[1]}%">${img(emojiURL('⚽',22),'','축구공')}</div>
   <div class="pkkick">${img(ksrc,'','키커')}</div>
  </div>
  <div class="pkmsg">${esc(msg)}</div>${foot}
  <p class="roomhint">1세트(5번 차기)에 게임권 1장을 써요. <b>5번 중 4골을 넣으면 승리!</b> (코인은 하루 3번까지)</p></div>`;
}
function gameMenu(k){
 roll(k);
 const locked=battleLeft(k)<=0,noChar=!k.chars.length,gm=V.gm||'battle';
 return `<div class="gmenu">
  <button class="gtile ${gm==='battle'?'on':''}" data-act="gmode" data-g="battle" ${noChar?'disabled':''}><span class="e">⚔️</span><b>포켓몬 배틀</b><small>${noChar?'친구를 먼저 잡아요':'야생·악당과 대결'}</small></button>
  <button class="gtile ${gm==='pvp'?'on':''}" data-act="gmode" data-g="pvp" ${noChar?'disabled':''}><span class="e">👥</span><b>형제 대결</b><small>${noChar?'친구를 먼저 잡아요':'한 기기에서 둘이'}</small></button>
 </div>`;
}
function battleView(k){
 if(V.study)return studyView(k);
 if(V.studyMenu)return studySection(k)+'<p class="roomhint">공부 퀴즈를 골라 보세요! 3문제 이상 맞히면 코인을 벌어요.</p>';
 if(V.pk)return pkView(k);
 if(!k.chars.length){B=newB(k.id);return badgeBarHTML(k)+centerBarHTML(k)+`<div class="empty"><div class="e">⚔️</div>아직 배틀할 친구가 없어요<div class="s">포켓몬은 야생에서 볼로 잡고, 또봇은 🤖 또봇센터에서 영입하면 배틀할 수 있어요!</div><div class="btns"><button class="btn pri" data-act="tab" data-t="room">🏝️ 내 섬에서 잡기·영입하기</button></div></div>`+gameMenu(k)+studySection(k);}
 if(B.k!==k.id){bClear();B=newB(k.id);}
 if(B.stage==='fight'&&B.me&&B.foe)return battleArena(k);
 return battleSetup(k);
}
const TRAINERS=[
 {id:'wild',name:'야생 포켓몬',short:'야생',em:'🌿',diff:'보통',party:null,off:0,reward:[1,1],line:''},
 {id:'rosa',name:'로켓단 로사',short:'로사',em:'😈',diff:'어려움',party:['p778','p38','p37'],off:0,reward:[2,2],line:'로켓단 로사가 승부를 걸어왔다!'},
 {id:'roy',name:'로켓단 로이',short:'로이',em:'😈',diff:'어려움',party:['p94','p55','p658'],off:1,reward:[2,2],line:'로켓단 로이가 승부를 걸어왔다!'},
 {id:'giovanni',name:'로켓단 보스 비주기',short:'비주기',em:'👑',diff:'매우 어려움',party:['p143','p149','p448','p6','p150'],off:2,reward:[3,3],line:'비주기: 네 녀석의 실력을 시험해 보마!'}
];
function trainerOf(id){return TRAINERS.find(t=>t.id===id)||GYMS.find(t=>t.id===id)||TRAINERS[0];}
function partyOf(k){
 const own=k.chars.filter(id=>charById(id));
 let p=(k.party||[]).filter(id=>own.includes(id));
 if(!p.length){const lead=(k.partner&&own.includes(k.partner))?[k.partner]:[];p=lead.concat(own.filter(id=>id!==k.partner)).slice(0,6);}
 return p.slice(0,6);
}
function partyPicker(k){
 const own=k.chars.filter(id=>charById(id)),p=partyOf(k);
 if(!k.party||!k.party.length)k.party=p.slice();
 const chips=own.map(id=>{const ch=charById(id);const on=p.includes(id),fh=isFainted(k,id),pct=Math.round(hpPctOf(k,id)*100);
  return `<button class="pchip ${on?'on':''} ${fh?'lowhp':''}" data-act="partyPick" data-id="${id}">${esc(cname(k,ch))}<small>Lv.${lvOf(k,id)} · ${fh?'기절':(pct<100?'HP '+pct+'%':typeDef(typeOf(ch)).em)}</small></button>`;}).join('');
 const fill=Math.max(0,6-p.length);
 return `<div class="bpanel"><div class="brow"><div><b style="font-size:17px">내 파티 <span class="pcount">${p.length}/6</span></b><div class="sub">최대 6마리가 함께 싸워요 · 눌러서 넣고 빼요</div></div></div>
  <div class="chips pchips" style="margin:10px 0 0">${chips}${fill?`<span class="pfill">+${fill}자리 남음</span>`:''}</div>
  ${partyFainted(k)?`<div class="qneed">😵 모두 지쳤어요! ${centerName(k)}에서 1코인으로 치료하세요.</div>`:''}</div>`;
}
function battleSetup(k){
 const wins=k.day.battleWins||0,left=battleLeft(k),locked=left<=0,gm=V.gm||'battle';
 const badgeN=BADGES.filter(b=>hasBadge(k,b.id)).length;
 const others=S.kids.filter(o=>o.id!==k.id&&o.chars.length>0).map(o=>{const p=partyOf(o);const ch=p.length?charById(p[0]):null;
  return `<button class="bsel" data-act="battleStart" data-mode="pvp" data-k="${o.id}" ${locked?'disabled':''}><span class="em">🤝</span><span class="t"><b>${esc(o.name)}와 대결</b><small>${p.length}마리 파티${ch?' · 선두 '+esc(cname(o,ch))+' Lv.'+lvOf(o,ch.id):''} · 한 기기에서 번갈아!</small></span><span>⚔️</span></button>`;}).join('');
 const foes=TRAINERS.map(t=>{
  const sub=t.id==='wild'?'야생 1마리 · 입문용':`${t.party.length}마리 파티 · ${t.diff}`;
  return `<button class="bsel" data-act="battleStart" data-mode="${t.id}" ${locked?'disabled':''}><span class="em">${t.em}</span><span class="t"><b>${esc(t.name)}</b><small>${sub} · 이기면 코인 +${t.reward[0]}개</small></span><span>⚔️</span></button>`;}).join('');
 const gymRows=GYMS.map(g=>{const b=badgeDef(g.badge),on=hasBadge(k,g.badge);
  return `<button class="bsel" data-act="battleStart" data-mode="${g.id}" ${locked?'disabled':''}><span class="em">${g.em}</span><span class="t"><b>${esc(g.name)} <span class="tbadge" style="background:${b.c}22;border-color:${b.c}">${on?b.em+' '+b.name:'배지 도전'}</span></b><small>${esc(g.gymName)} · Lv.${g.lv} · ${g.party.length}마리 · 📚 ${g.sgName} 퀴즈 · ${on?'재도전 +1코인':'첫 승리 +2코인'}</small></span><span>${on?'🏅':'⚔️'}</span></button>`;}).join('');
 const limit=`<div class="battlelimit ${locked?'off':''}">🎟️ 오늘 남은 게임권: <b>${left}장</b> <small>할일 1개 끝낼 때마다 +1장! (배틀·승부차기)</small></div>`;
 const lock=`<div class="battlelock"><div class="e">🌙</div>할일을 1개 끝낼 때마다 게임권 1장이 생겨요!<br><small>할일 1개 = 게임권 1장 · 승부차기도 같아요</small><button class="btn pri" data-act="tab" data-t="todo">📋 할일 하러 가기</button></div>`;
 let body;
 if(gm==='pvp'){body=partyPicker(k)+(others?`<div class="sectitle">👥 형제·친구와 대결</div>${others}`:`<div class="empty" style="padding:18px 14px"><div class="e">👥</div>아직 함께 싸울 형제가 없어요<div class="s">형제가 친구를 잡거나 영입하면 여기에 나와요.</div></div>`);}
 else{body=partyPicker(k)+centerBarHTML(k)+(locked?lock:`<div class="sectitle">⚔️ 상대 고르기</div>${foes}<div class="sectitle">🏅 체육관 도전 · 배지 ${badgeN}/${BADGES.length}</div>${gymRows}<p class="roomhint">이기면 코인! 오늘 배틀 코인 ${wins}/${ECON.battleCoinMax}번 받았어요 · 체육관을 이기면 배지를 받아요!</p>`);}
 return badgeBarHTML(k)+gameMenu(k)+limit+body+studySection(k);
}
function bTeam(side){return side==='me'?B.meParty:B.foeParty;}
function bIdx(side){return side==='me'?B.meIdx:B.foeIdx;}
function bSetIdx(side,i){if(side==='me'){B.meIdx=i;B.me=B.meParty[i];}else{B.foeIdx=i;B.foe=B.foeParty[i];}}
function bAct(){return B.actor==='me'?B.me:B.foe;}
function bDef(){return B.actor==='me'?B.foe:B.me;}
function bDefSide(){return B.actor==='me'?'foe':'me';}
function mkFighter(k,id,lv){const ch=charById(id);if(!ch)return null;const fm=k?formOf(k,id):'robot';const s=statsFor(ch,lv,fm);return {id,name:k?cname(k,ch):ch.name,lv,form:fm,hp:s.hp,max:s.hp,atk:s.atk,gauge:0,guard:false,alive:true};}
function startBattle(k,mode,foeKidId,wildId,spawn){
 const party=partyOf(k);if(!party.length)return false;
 const tr=trainerOf(mode);
 const myP=party.map(id=>mkFighter(k,id,lvOf(k,id))).filter(Boolean);
 if(!myP.length)return false;
 myP.forEach(f=>{const h=hpOf(k,f.id);if(h!==null){f.hp=Math.max(0,Math.min(f.max,Math.round(h)));f.alive=f.hp>0;}});
 const firstIdx=myP.findIndex(f=>f.alive);
 if(firstIdx<0)return 'tired';
 const live=myP.filter(f=>f.alive);
 const avg=Math.max(1,Math.round(live.reduce((a,f)=>a+f.lv,0)/live.length));
 let foeP=[],foeName='',foeLine='',foeKid=null;
 if(mode==='pvp'){
  foeKid=kid(foeKidId);if(!foeKid)return false;
  const fp=partyOf(foeKid);if(!fp.length)return false;
  foeP=fp.map(id=>mkFighter(foeKid,id,lvOf(foeKid,id))).filter(Boolean);
  foeName=foeKid.name;foeLine=`${foeKid.name}${josa(foeKid.name,'과','와')} 대결! ${myP[firstIdx].name}부터 시작!`;
 }else if(tr.id==='wild'){
  const pool=POKES.filter(p=>!p.evoOnly);
  const ch=wildId?charById(wildId):pool[Math.floor(Math.random()*pool.length)];
  const lv=Math.max(1,Math.min(10,avg+[-1,0,0,1][Math.floor(Math.random()*4)]));
  const f=mkFighter(null,ch.id,lv);if(!f)return false;
  foeP=[f];foeName='야생 포켓몬';foeLine=`앗! 야생의 ${f.name}${josa(f.name,'이','가')} 나타났다!`;
 }else{
  const g=GYM_BY_ID[tr.id];
  if(g){
   foeP=g.party.map((id,i)=>mkFighter(null,id,Math.max(1,Math.min(10,g.lv+Math.floor(i/2))))).filter(Boolean);
   foeName=g.short;foeLine=g.line;
  }else{
   foeP=tr.party.map((id,i)=>mkFighter(null,id,Math.max(3,Math.min(10,avg+(tr.off||0)+Math.floor(i/2))))).filter(Boolean);
   foeName=tr.short;foeLine=tr.line;
  }
 }
 if(!foeP.length)return false;
 bClear();
 B={k:k.id,stage:'fight',mode:tr.id,trainer:tr,actor:'me',busy:false,end:null,log:foeLine,me:myP[firstIdx],foe:foeP[0],meParty:myP,foeParty:foeP,meIdx:firstIdx,foeIdx:0,foeKid:foeKid?foeKid.id:null,reward:0,meName:k.name,foeName:foeName,diff:tr.diff,wildSpawn:!!spawn};
 return true;
}
const BALLS=[['toy_몬스터볼','몬스터볼','normal'],['toy_슈퍼볼','슈퍼볼','super'],['toy_하이퍼볼','하이퍼볼','hyper'],['toy_마스터볼','마스터볼','master']];
const BALL_RATE={1:{normal:0.55,super:0.75,hyper:0.90,master:1},2:{normal:0.30,super:0.50,hyper:0.75,master:1},3:{normal:0.15,super:0.30,hyper:0.55,master:1},4:{normal:0.05,super:0.12,hyper:0.28,master:1}};
function catchChance(kind,ch,lost){const tier=charTier(ch||{id:'',price:0});const t=BALL_RATE[tier]||BALL_RATE[1];const base=t[kind]!==undefined?t[kind]:t.normal;return Math.min(1,base+Math.max(0,Math.min(1,lost||0))*0.20);}
function ballCount(k,id){return (k.items&&k.items[id])||0;}
function ballEmoji(k,kind){const r=isRobotKid(k);const m={normal:r?'🧊':'🔴',super:r?'🧊':'🔵',hyper:r?'🧊':'🟡',master:r?'🧊':'🟣'};return m[kind]||(r?'🧊':'🔴');}
function ballKindOf(itemId){const t=ITEMS.find(i=>i.id===itemId);return (t&&t.ball)||'normal';}
function ballLabel(k,nm){
 if(!(k&&k.col==='robot'))return nm;
 const m={'몬스터볼':'또봇 큐브','슈퍼볼':'슈퍼 큐브','하이퍼볼':'하이퍼 큐브','마스터볼':'마스터 큐브'};
 return m[nm]||nm;
}
function isRobotKid(k){return !!(k&&k.col==='robot');}

function catchInto(k,id,ball){
 const ch=charById(id);if(!ch)return {name:'포켓몬',lv:1};
 k.caughtBall=k.caughtBall||{};if(ball)k.caughtBall[id]=ball;
 k.balled=k.balled||{};delete k.balled[id];
 if(k.chars.includes(id)){
  const lv=lvOf(k,id);
  if(lv<10){k.lv=k.lv||{};k.lv[id]=lv+1;return {name:ch.name,own:true,lv:lv+1};}
  addCoins(k,3,'야생 포획 최대 레벨','배틀');return {name:ch.name,own:true,lv:lv,max:true};
 }
 k.chars.push(id);if(!k.partner)k.partner=id;k.gotAt=k.gotAt||{};k.gotAt[id]=today();
 const pp=Object.assign({u:uid(),t:'char',id},randSpot());k.room.placed.push(pp);startJob(k,pp,ch,true);
 return {name:ch.name,own:false};
}
function battleBag(){
 if(!B||B.busy||B.end)return;
 if(B.mode!=='wild'){toast('트레이너의 포켓몬은 잡을 수 없어요!');return;}
 const k=kid(V.k);
 const rows=BALLS.map(b=>{const n=ballCount(k,b[0]);return `<button class="swrow" data-m="ball:${b[0]}" ${n?'':'disabled'}>${img(ballURL(b[2]),'swart','')}<span class="swn">${esc(ballLabel(k,b[1]))}</span><span class="swhp ${n?'':'no'}">${n}개</span></button>`;}).join('');
 modal(`<h2>${isRobotKid(k)?'🔷 어떤 큐브를 던질까요?':'🔴 어떤 볼을 던질까요?'}</h2><p>등급이 높을수록 잡기 어려워요! HP가 적을수록 +최대 20%<br>지금 포획 확률: ${Math.round(catchChance('normal',charById(B.foe.id),1-B.foe.hp/B.foe.max)*100)}% (몬스터볼)${B.wildSpawn&&wildOf(k)?`<br>남은 기회 ${Math.max(0,3-(wildOf(k).fails||0))}번 · 3번 놓치면 도망가요!`:''}</p><div class="swlist">${rows}</div><div class="btns"><button class="btn" data-m="x">닫기</button></div>`,
  m=>{if(m==='x'){closeModal();return;}if(m&&m.indexOf('ball:')===0)throwBall(m.slice(5));});
}
function throwBall(itemId){
 if(!B||B.stage!=='fight'||B.end||B.busy)return;
 if(B.mode!=='wild'){closeModal();toast('트레이너의 포켓몬은 잡을 수 없어요!');return;}
 const k=kid(V.k);
 if(ballCount(k,itemId)<=0){toast('그 볼이 없어요. 🛍️ 우리 섬 상점에서 사 와요!');return;}
 k.items[itemId]=ballCount(k,itemId)-1;if(k.items[itemId]<=0)delete k.items[itemId];
 closeModal();
 B.busy=true;
 const foe=B.foe,t=ITEMS.find(i=>i.id===itemId),kind=(t&&t.ball)||'normal';
 const lost=1-foe.hp/foe.max,p=catchChance(kind,charById(foe.id),lost);
 const bn=t?ballLabel(k,t.name):'볼';
 B.log=isRobotKid(k)?`🔷 ${bn} 작동!`:`🔴 ${bn}${josa(bn,'을','를')} 던졌다!`;ding('atk');save();render();
 bLater(()=>{
  if(!B||B.end)return;
  if(kind==='master'||Math.random()<p){
   const dto=dittoCheck(k,charById(foe.id)),cid=dto?'p132':foe.id;
   const res=catchInto(k,cid,ballKindOf(itemId));
   B.stage='over';B.end='win';B.busy=false;bClear();
   const kk=kid(V.k);kk.day.wildDone=true;
   saveBattleHp();
   if(B.wildSpawn)clearWild(k);
   save();render();ding('big');welcomeQuiz(kk,charById(cid),res,dto);
  }else{
   let fails=0;
   if(B.wildSpawn&&wildOf(k)){k.wild.fails=(k.wild.fails||0)+1;fails=k.wild.fails;}
   if(B.wildSpawn&&fails>=3){
    const nm=foe.name;
    B.stage='over';B.end='lose';B.busy=false;bClear();
    const kk=kid(V.k);kk.day.wildDone=true;clearWild(kk);
    saveBattleHp();save();render();ding('lose');
    modal(`<div class="bigart" style="font-size:52px">💨</div><h2>3번 놓쳐서 도망갔어요!</h2><p>💨 3번 놓쳐서 야생의 ${esc(nm)}${josa(nm,'이','가')} 숲으로 도망갔다!<br>내일 다시 찾아온다!</p><div class="btns"><button class="btn pri" data-m="x">알겠어요</button></div>`,m=>{if(m==='x')closeModal();});
    return;
   }
   B.log=(B.wildSpawn&&wildOf(k)?`앗! 볼에서 빠져나왔다! (남은 기회 ${Math.max(0,3-fails)}번)`:'앗! 볼에서 빠져나왔다!');
   ding('hit');render();
   bLater(afterAction,540);
  }
 },760);
}
function applyFormTo(f){
 const ch=charById(f.id);if(!ch||ch.type!=='tobot')return;
 const s=statsFor(ch,f.lv,f.form);
 f.max=s.hp;f.atk=s.atk;f.hp=Math.min(f.hp,f.max);
}
function battleFormSet(fm){
 if(!B||B.stage!=='fight'||B.end||B.busy)return;
 const A=bAct(),ch=charById(A.id);
 if(!ch||ch.type!=='tobot')return;
 closeModal();
 B.busy=true;
 A.form=fm;applyFormTo(A);
 const fd=formDef(fm);
 B.log=`🔄 ${A.name}, ${fd[1]}! ${fd[2]}`;
 if(B.actor==='me'){const k=kid(V.k);if(k&&k.chars.includes(A.id)){k.form=k.form||{};k.form[A.id]=fm;save();}}
 ding('trans');render();
 bLater(afterAction,470);
}
function battleArena(k){
 const me=B.me,foe=B.foe;
 if(!me||!foe)return `<div class="empty">배틀을 준비했어요</div>`;
 const pct=x=>Math.max(0,Math.round(x.hp/x.max*100));
 const col=x=>pct(x)>50?'#39b54a':pct(x)>22?'#f2b705':'#e04b3a';
 const balls=team=>`<div class="balls">${team.map(f=>`<i class="${f.alive?'on':'dead'}">${f.alive?'🔴':'⚪'}</i>`).join('')}</div>`;
 const box=(f,team,cls)=>`<div class="binfo ${cls}"><div class="bname"><span>${esc(f.name)} ${typeBadgeHTML(typeOf(charById(f.id)))}</span><span class="blv">Lv.${f.lv}</span></div>
   ${balls(team)}
   <div class="bhp"><span class="hpico">HP</span><div class="hpbar retro"><i style="width:${pct(f)}%;background:${col(f)}"></i></div></div>
   ${cls==='me'?`<div class="hpnum">${f.hp} / ${f.max}</div><div class="pgauge">${[0,1].map(i=>`<i class="${f.gauge>i?'on':''}"></i>`).join('')}</div>`:''}</div>`;
 const spr=(f,cls)=>{const ch=charById(f.id);return `<div class="bsprite ${cls}${f.hp<=0?' faint':''}">${ch?img(charURL(ch),'',f.name):''}<span class="plat"></span></div>`;};
 const A=bAct(),atkM=atkMove(charById(A.id)),skM=spMove(charById(A.id));
 const turnTxt=B.busy?'⏳ 두구두구…':(B.actor==='me'?'👉 '+esc(B.meName)+' 차례!':'👉 '+esc(B.foeName)+' 차례!');
 const dis=(B.busy||B.end)?'disabled':'';
 const disSkill=(B.busy||B.end||A.gauge<2)?'disabled':'';
 const myCh=charById(me.id),foeCh=charById(foe.id);
 const ballBtn=isRobotKid(k)?'▶ 🧊 큐브 던지기':'▶ 🔴 볼 던지기';
 return `<div class="btlfield">${box(foe,B.foeParty,'foe')}${spr(foe,'foe')}${spr(me,'me')}${box(me,B.meParty,'me')}</div>
  <div class="bturn">${turnTxt}</div>
  <div class="bdialog"><span>${esc(B.log||'배틀 시작!')}</span><span class="arrow">▼</span></div>
  <div class="bcmd">
   <button class="mvbtn" data-act="battleCmd" data-a="attack" ${dis}><span>▶ ${atkM.em} ${esc(atkM.txt)}</span><small>${esc(atkM.en)}</small></button>
   <button class="mvbtn skill-pri" data-act="battleCmd" data-a="skill" ${disSkill}><span>▶ ${skM.em} ${esc(skM.txt)}</span><small>${esc(skM.en)}${A.gauge<2?' · 게이지 '+A.gauge+'/2':''}</small></button>
   <button data-act="battleCmd" data-a="switch" ${dis}>▶ 🔄 교체</button>
   <button data-act="battleCmd" data-a="guard" ${dis}>▶ 🛡️ 방어·회복</button>
   ${(charById(A.id)&&charById(A.id).type==='tobot')?`<button data-act="battleForm" ${dis}>▶ 🔄 폼체인지</button>`:''}
   <button data-act="battleBag" ${dis}>${ballBtn}</button>
  </div>
  <div class="efrow">${typeHintHTML(myCh,foeCh)}</div>
  <button class="brun" data-act="battleRun">🏃 도망치기</button>
  <p class="roomhint">공격을 2번 모으면 특수기 <b>${esc(skM.txt)}</b>를 쓸 수 있어요! · 볼 ${'🔴'}는 살아있는 친구, ${'⚪'}는 기절이에요${B.mode==='wild'?'<br>잡으려면 HP를 적당히 남기고 볼을 던져요!':''}${GYM_BY_ID[B.mode]&&GYM_BY_ID[B.mode].sg?'<br>📚 '+GYM_BY_ID[B.mode].sgName+' 퀴즈를 맞히면 공격 1.5배! 틀리면 빗나가요!':''}</p>`;
}
function battleCmd(act){
 if(!B||B.stage!=='fight'||B.end||B.busy)return;
 if(act==='switch'){openSwitch(false,B.actor);return;}
 if(gymQuizNeeded(act)){openGymQuiz(act);return;}
 doAction(act);
}
function gymQuizNeeded(act){
 const g=B&&GYM_BY_ID[B.mode];
 return !!(g&&g.sg&&B.actor==='me'&&(act==='attack'||act==='skill'));
}
function gymQuizHTML(q){
 if(q.clock)return `${clockSVG(q.clock.h,q.clock.m)}<div class="sgqsub">지금 몇 시 몇 분일까요?</div>`;
 if(q.ch)return `<div class="hanjabig">${q.ch}</div><div class="sgqsub">이 한자의 뜻은?</div>`;
 if(q.word!==undefined&&q.mean!==undefined)return q.dir==='e2k'?`<div class="engbig">${esc(q.word)} ${q.em}</div><div class="sgqsub">영어 뜻은?</div>`:`<div class="engbig">${q.em} ${esc(q.mean)}</div><div class="sgqsub">영어로?</div>`;
 return `<div class="mathbig ${q.word?'word':''}">${esc(q.txt).replace(/\n/g,'<br>')}</div>`;
}
function openGymQuiz(act){
 const g=GYM_BY_ID[B.mode];
 const pool=sgMake(g.sg);const q=pool[Math.floor(Math.random()*pool.length)];
 modal(`<div class="gymq"><div class="gqhead">${g.em} ${esc(g.gymName)} 퀴즈!</div>
  <p class="gqsub">맞히면 공격이 <b>1.5배</b>! 틀리면 공격이 빗나가요.</p>
  <div class="sgq">${gymQuizHTML(q)}</div>
  <div class="sgopts">${q.opts.map((o,j)=>`<button class="sgopt" data-m="a${j}">${esc(o)}</button>`).join('')}</div></div>`,
  m=>{if(!m||m[0]!=='a')return;const j=+m.slice(1);const right=j===q.right;
   closeModal();ding(right?'buy':'hit');
   if(right)toast('🎯 정답! 파워 충전!');else toast('😅 앗, 틀렸다!');
   doAction(act,{quiz:true,right});});
}
function doAction(act,opts){
 if(!B||B.stage!=='fight'||B.end)return;
 const A=bAct(),D=bDef();
 if(!A||!D)return;
 if(act==='skill'&&A.gauge<2)act='attack';
 B.busy=true;
 const at=typeOf(charById(A.id)),dt=typeOf(charById(D.id)),mult=typeMult(at,dt);
 const eff=mult>1.2?` ✨ ${typeDef(at).em} 효과가 굉장했다!`:mult<0.9?` ⚠️ ${typeDef(at).em} 효과가 별로인 듯하다...`:'';
 const quiz=!!(opts&&opts.quiz),miss=quiz&&!opts.right,boost=(quiz&&opts.right)?1.5:1;
 const cheer=(quiz&&opts.right)?'🎯 정답! 파워 충전! ':'';
 let dmg=0,log='';
 if(act==='guard'){A.guard=true;const heal=Math.max(2,Math.round(A.max*.12));A.hp=Math.min(A.max,A.hp+heal);log=`🛡️ ${A.name}${josa(A.name,'이','가')} 몸을 지켰다! ${heal} 회복`;ding('heal');}
 else if(miss){log=`😅 앗, 틀렸다! ${A.name}의 공격이 빗나갔어요!`;ding('hit');}
 else if(act==='skill'){A.gauge=0;dmg=Math.max(1,Math.round(A.atk*(1.9+Math.random()*.2)*mult*boost));if(D.guard){dmg=Math.max(1,Math.round(dmg*.4));D.guard=false;}D.hp=Math.max(0,D.hp-dmg);const mvS=spMove(charById(A.id));log=`${cheer}${mvS.em} ${A.name}: ${mvS.hun} ${mvS.eum}(${mvS.han})!! ${mvS.en}!! ${dmg} 데미지${eff}`;ding(mult>1.2?'crit':'atk');}
 else{A.gauge=Math.min(3,A.gauge+1);dmg=Math.max(1,Math.round((A.atk+Math.floor(Math.random()*3)-1)*mult*boost));if(D.guard){dmg=Math.max(1,Math.round(dmg*.4));D.guard=false;}D.hp=Math.max(0,D.hp-dmg);const mvA=atkMove(charById(A.id));log=`${cheer}${mvA.em} ${A.name}: ${mvA.hun} ${mvA.eum}(${mvA.han})!! ${mvA.en}!! ${dmg} 데미지${eff}`;ding('atk');}
 B.log=log;
 if(act==='guard'){const kk=kid(V.k);if(kk&&B.actor==='me'){kk.hpMap=kk.hpMap||{};kk.hpMap[A.id]=A.hp;}}
 render();
 const dEl=document.querySelector('.bsprite.'+(B.actor==='me'?'foe':'me'));
 if(dmg>0&&dEl){floatAt(dEl,'-'+dmg);dEl.classList.add('hit');setTimeout(()=>{dEl.classList.remove('hit');},420);}
 if(dmg>0&&B.actor==='foe')ding('hit');
 bLater(afterAction,470);
}
function afterAction(){
 if(!B||B.stage!=='fight'||B.end)return;
 const D=bDef();
 if(D&&D.hp<=0){faint(bDefSide());return;}
 nextTurn();
}
function nextTurn(){
 if(!B||B.end)return;
 B.actor=B.actor==='me'?'foe':'me';
 if(B.actor==='foe'&&B.mode!=='pvp'){
  B.busy=true;render();
  bLater(aiTurn,480);
 }else{B.busy=false;render();}
}
function aiTurn(){
 if(!B||B.stage!=='fight'||B.end)return;
 const A=bAct();
 if(!A)return;
 const act=(A.gauge>=2&&Math.random()<.85)?'skill':((A.hp<A.max*.3&&Math.random()<.35)?'guard':'attack');
 doAction(act);
}
function faint(side){
 if(!B||B.end)return;
 const team=bTeam(side),i=bIdx(side),f=team[i];
 if(!f)return;
 f.alive=false;f.hp=0;
 B.log=`💥 ${f.name}${josa(f.name,'이','가')} 쓰러졌다!`;
 ding('hit');render();
 bLater(()=>{
  if(!B||B.end)return;
  if(!team.some(x=>x.alive)){endBattle(side==='foe');return;}
  if(side==='foe'){
   if(B.mode==='pvp'){B.busy=true;render();openSwitch(true,'foe');}
   else sendNextFoe();
  }else{B.busy=true;render();openSwitch(true,'me');}
 },650);
}
function sendNextFoe(){
 const team=B.foeParty;
 const next=team.findIndex(f=>f.alive);
 if(next<0){endBattle(true);return;}
 bSetIdx('foe',next);
 const f=B.foe;
 B.log=B.mode==='pvp'?`${esc(B.foeName)}${josa(B.foeName,'이','가')} ${f.name}${josa(f.name,'을','를')} 내보냈다!`:`${B.trainer&&B.trainer.short!=='야생'?B.trainer.short+'가 다음 포켓몬 ':''}${f.name}${josa(f.name,'을','를')} 내보냈다!`;
 B.actor='me';B.busy=false;ding('buy');render();
}
function openSwitch(forced,side){
 if(!B)return;
 side=side||B.actor;
 const team=bTeam(side),idx=bIdx(side);
 const rows=team.map((f,i)=>{
  if(i===idx)return '';
  const ch=charById(f.id);
  return `<button class="swrow" data-m="p${i}" ${f.alive?'':'disabled'}>${ch?img(charURL(ch),'swart',''):''}<span class="swn">${esc(f.name)} <small>Lv.${f.lv}</small> ${ch?typeBadgeHTML(typeOf(ch)):''}</span><span class="swhp ${f.alive?'':'no'}">${f.alive?'❤️ '+f.hp+'/'+f.max:'기절'}</span></button>`;}).join('');
 modal(`<h2>🔄 ${forced?'다음 친구를 내보내요!':'누구와 교체할까요?'}</h2><p>${forced?'쓰러진 친구 대신 싸울 친구를 골라요.':esc(bAct().name)+' 대신 나갈 친구를 골라요. 교체하면 상대가 한 번 공격해요!'}</p><div class="swlist">${rows}</div>`+(forced?'':`<div class="btns"><button class="btn" data-m="x">그만두기</button></div>`),
  m=>{if(m==='x'){if(forced)return;closeModal();render();return;}
   if(m&&m[0]==='p'){const i=+m.slice(1);closeModal();doSwitch(side,i,forced);}});
}
function doSwitch(side,i,forced){
 if(!B||B.end)return;
 const team=bTeam(side),f=team[i];
 if(!f||!f.alive||i===bIdx(side))return;
 bSetIdx(side,i);
 B.log=`${f.name}${josa(f.name,'이','가')} 나왔다!`;
 ding('buy');
 if(forced){B.actor=side;B.busy=false;render();return;}
 B.busy=true;render();
 bLater(afterAction,470);
}
function endBattle(win){
 if(!B)return;
 bClear();
 B.stage='over';B.end=win?'win':'lose';B.busy=false;
 const k=kid(V.k);
 const tr=B.trainer||TRAINERS[0];
 const g=GYM_BY_ID[B.mode]||null;
 let reward=0,cap=false,newBadge=null;
 if(win&&B.mode!=='pvp'){
  if(g){
   if(!hasBadge(k,g.badge)){
    k.badges=k.badges||[];k.badges.push(g.badge);newBadge=badgeDef(g.badge);
    reward=2;addCoins(k,reward,'첫 체육관 배지: '+newBadge.name,'배틀');
   }else{reward=1;addCoins(k,reward,'체육관 재도전 승리: '+g.short,'배틀');}
  }else{
   const w=k.day.battleWins||0;
   if(w<ECON.battleCoinMax){
    reward=tr.reward[0]+Math.floor(Math.random()*(tr.reward[1]-tr.reward[0]+1));
    addCoins(k,reward,tr.id!=='wild'?tr.name+' 승리':'배틀 승리','배틀');k.day.battleWins=w+1;
   }else cap=true;
  }
 }
 B.reward=reward;
 if(B.wildSpawn){clearWild(k);k.day.wildDone=true;}
 saveBattleHp();
 save();render();ding(win?'win':'lose');
 if(win)confetti(newBadge?['🏅','✨','🎉','⭐','💛']:['⚡','✨','🎉','💛']);
 const wch=charById(win?B.me.id:B.foe.id);
 if(newBadge){
  modal(`<div class="bigart" style="font-size:56px">${newBadge.em}</div><h2>🏅 ${esc(newBadge.name)}${josa(newBadge.name,'을','를')} 받았어요!</h2>
   <p>${esc(g.gymName)}을(를) 이겼어요!<br>${esc(B.foeName)}에게서 <b>${esc(newBadge.name)}</b>${josa(newBadge.name,'을','를')} 받았어요.<br>보너스 코인 +${reward}개를 받았어요!</p>
   <div class="btns"><button class="btn pri" data-m="x">좋아요</button><button class="btn" data-m="again">다시 싸우기</button></div>`,
   m=>{if(m==='x')closeModal();if(m==='again'){B=newB(k.id);closeModal();render();}});
  return;
 }
 if(B.wildSpawn&&win){
  modal(`<div class="bigart">${wch?img(charURL(wch)):'🏆'}</div><h2>🎉 승리!</h2>
   <p>야생의 ${esc(B.foe.name)}${josa(B.foe.name,'을','를')} 쓰러뜨렸어요!<br>잡고 싶었다면 HP를 남기고 볼을 던져야 해요.${reward?'<br>코인 '+reward+'개를 받았어요!':''}</p>
   <div class="btns"><button class="btn pri" data-m="x">좋아요</button></div>`,
   m=>{if(m==='x')closeModal();});
  return;
 }
 modal(`<div class="bigart">${wch?img(charURL(wch)):'🏆'}</div><h2>${win?'🎉 승리!':'😢 아쉽다! 패배했어요'}</h2>
  <p>${win?esc(B.foeName)+josa(B.foeName,'과','와')+'의 배틀에서 이겼어요!':esc(B.foeName)+'에게 졌어요.<br>친구를 강화하고 파티를 바꿔 다시 도전해 봐요!'}${reward?'<br>코인 '+reward+'개를 받았어요!':''}${cap?'<br>오늘 배틀 코인은 다 모았어요! 연습 대결!':''}</p>
  <div class="btns"><button class="btn" data-m="x">좋아요</button><button class="btn pri" data-m="again">다시 싸우기</button></div>`,
  m=>{if(m==='x')closeModal();if(m==='again'){B=newB(k.id);closeModal();render();}});
}
/* ---------- study mini-games: 한자 8급 · 영어 · 수학 ---------- */
const HANJA=[
 ['一','한 일'],['二','두 이'],['三','석 삼'],['四','넉 사'],['五','다섯 오'],
 ['六','여섯 육'],['七','일곱 칠'],['八','여덟 팔'],['九','아홉 구'],['十','열 십'],
 ['日','날 일'],['月','달 월'],['火','불 화'],['水','물 수'],['木','나무 목'],
 ['金','쇠 금'],['土','흙 토'],['山','뫼 산'],['川','내 천'],['王','임금 왕'],
 ['父','아비 부'],['母','어미 모'],['兄','형 형'],['弟','아우 제'],['子','아들 자'],
 ['女','계집 여'],['人','사람 인'],['大','큰 대'],['小','작을 소'],['中','가운데 중'],
 ['上','위 상'],['下','아래 하'],['左','왼 좌'],['右','오른 우'],['東','동녘 동'],
 ['西','서녘 서'],['南','남녘 남'],['北','북녘 북'],['白','흰 백'],['靑','푸를 청'],
 ['紅','붉을 홍'],['年','해 연'],['先','먼저 선'],['生','날 생'],['學','배울 학'],
 ['校','학교 교'],['國','나라 국'],['韓','나라 한'],['門','문 문'],['寸','마디 촌']
];
