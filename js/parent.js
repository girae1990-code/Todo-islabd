/* 할일 코인 섬 — parent.js (V2.0 1차: 부모 설정·PIN·백업/복구) */
'use strict';

/* ---------- parent ---------- */
function momShopAdmin(){
 const rows=(S.momShop||[]).map(it=>`<div class="trow"><span style="font-size:22px">${it.em}</span><input class="inp num" id="mn_${it.id}" value="${esc(it.name)}" style="flex:1;min-width:0"><input class="inp num" id="mp_${it.id}" type="number" inputmode="numeric" value="${it.price}" style="width:72px"><button class="mini del" data-act="momDel" data-id="${it.id}">✕</button></div>`).join('');
 return `<div class="panel"><h3>🎁 엄마상점 관리</h3><p class="help">아이가 코인으로 사는 진짜 보상이에요. 이름과 코인을 고치고 저장하세요. 쿠폰을 쓰면 아이 화면에서 부모님 확인을 받아요.</p>${rows}
  <div class="trow"><input class="inp" id="momNewEm" value="🍬" style="width:54px;text-align:center"><input class="inp" id="momNewName" placeholder="새 보상 이름" style="flex:1;min-width:0"><input class="inp" id="momNewPrice" type="number" inputmode="numeric" value="40" style="width:72px"><button class="mini" data-act="momAdd">＋</button></div>
  <div class="btns"><button class="btn pri" data-act="momSave">저장하기</button></div></div>`;
}
function parentView(){
 const p=V.p||'paste';
 const body=p==='paste'?pasteView():p==='list'?listView():p==='coins'?coinsView():p==='momshop'?momShopAdmin():settingsView();
 return `<div class="parent"><div class="top"><button class="icon-btn" data-act="home" aria-label="나가기">🏠</button><div class="title">부모 설정<small>아이들 화면으로 가려면 🏠</small></div></div>
  <div class="chips">${[['paste','📋 할일 넣기'],['list','✏️ 할일 고치기'],['coins','🪙 코인'],['momshop','🎁 엄마상점'],['set','⚙️ 설정']].map(a=>`<button class="chip ${p===a[0]?'on':''}" data-act="ptab" data-p="${a[0]}">${a[1]}</button>`).join('')}</div>${body}</div>`;
}
let PASTE={text:'',target:'auto',mode:'replace'};
function pasteView(){
 const targets=[['auto','이름 보고 나누기']].concat(S.kids.map(k=>[k.id,k.name])).concat([['all','모두에게']]);
 return `<div class="panel"><h3>할일 한 번에 넣기</h3>
  <p class="help">메모나 카톡에 적어 둔 할일을 그대로 붙여넣으세요. 한 줄이 할일 하나예요.<br>
  아이 이름만 쓴 줄 아래는 그 아이 할일이 되고, <code>모두</code> 아래는 모두의 할일이 돼요. <code>결이: 양치, 숙제</code>처럼 한 줄에 써도 돼요.<br>
  코인은 기본 ${S.set.def}개예요. 바꾸려면 끝에 <code>(20)</code> 또는 <code>20코인</code>을 붙여요.</p>
  <div class="lab">누구 할일인가요?</div><div class="seg">${targets.map(t=>`<button class="${PASTE.target===t[0]?'on':''}" data-act="pTarget" data-v="${t[0]}">${esc(t[1])}</button>`).join('')}</div>
  <div class="lab">넣는 방법</div><div class="seg"><button class="${PASTE.mode==='replace'?'on':''}" data-act="pMode" data-v="replace">새 목록으로 바꾸기</button><button class="${PASTE.mode==='add'?'on':''}" data-act="pMode" data-v="add">지금 목록 뒤에 더하기</button></div>
  <textarea id="pasteBox" placeholder="${esc(examplePaste())}">${esc(PASTE.text)}</textarea>
  <div class="btns"><button class="btn" data-act="pasteClip">📋 복사한 글 붙여넣기</button><button class="btn" data-act="pasteExample">예시 넣어 보기</button></div>
  <div class="prev" id="prev"></div>
  <div class="btns"><button class="btn pri" data-act="pasteSave" id="pasteSave">저장하기</button></div></div>`;
}
function examplePaste(){const n=S.kids.map(k=>k.name);return `${n[0]||'결이'}\n- 양치하기\n- 수학 학습지 2장 (20)\n${n[1]||'도이'}\n- 책 한 권 읽기\n- 장난감 정리\n모두\n- 신발 정리하기 5코인`;}

function parseTasks(text,target){
 const out={};S.kids.forEach(k=>out[k.id]=[]);
 const names=S.kids.map(k=>({k,n:k.name.replace(/\s/g,'')}));
 const findKid=s=>{const c=s.replace(/\s/g,'').replace(/(이|가|는|의)?(할일|투두|todo|오늘|해야할일|숙제)*$/i,'');if(!c)return null;for(const x of names){if(c===x.n||c===x.n.replace(/이$/,'')||c+'이'===x.n)return x.k.id;}return null;};
 const isAll=s=>{const c=s.replace(/\s/g,'').replace(/(의)?(할일|투두|todo)*$/i,'');return ALL_WORDS.includes(c);};
 let cur=target==='auto'?'all':target;
 const push=(who,raw)=>{let t=raw.replace(/^(\s*([-–—•·*▪▫◦○●□■☐☑✔✓✅♡♥🔹🔸▶►➡]|\d{1,2}\s*[.)]|[①-⑳]|\[\s*[xX ]?\s*\])\s*)+/u,'').replace(/️/g,'').trim();
  if(!t)return;let coins=S.set.def,diff=0;
  const dm=t.match(/\s*(?:[([]\s*(기본|보통|어려움)\s*[)\]])?\s*$/);
  if(dm&&dm[1]){diff=dm[1]==='어려움'?2:dm[1]==='보통'?1:0;t=t.slice(0,dm.index).trim();}
  const m=t.match(/\s*(?:[(\[（]\s*\+?\s*(\d{1,4})\s*(?:코인|개|c|C|점)?\s*[)\]）]|\+\s*(\d{1,4})\s*(?:코인|개|c|C|점)?|(\d{1,4})\s*(?:코인|c|C))\s*$/);
  if(m){coins=parseInt(m[1]||m[2]||m[3],10);t=t.slice(0,m.index).trim();}
  else if(diff)coins=S.set.def+diff;
  if(!t)return;const item={text:t.slice(0,60),coins:Math.max(0,Math.min(999,coins)),diff};
  if(who==='all')S.kids.forEach(k=>out[k.id].push(Object.assign({},item)));else if(out[who])out[who].push(item);};
 text.split(/\r?\n/).forEach(line=>{
  const s=line.trim();if(!s)return;
  const head=s.replace(/^[\s#*\-•·=\[\]【】<>《》「」『』()]+|[\s#*\-•·=\[\]【】<>《》「」『』():：]+$/g,'');
  if(target==='auto'){
   const kk=findKid(head);if(kk&&head.length<=12){cur=kk;return;}
   if(isAll(head)){cur='all';return;}
   const m=s.match(/^[\s\-•·*]*([^:：]{1,10})\s*[:：]\s*(.+)$/);
   if(m){const who=findKid(m[1])||(isAll(m[1])?'all':null);if(who){cur=who;m[2].split(/\s*[,，、\/]\s*/).forEach(x=>push(who,x));return;}}
  }
  push(cur,s);
 });
 return out;
}
function updatePreview(){
 const box=$('#pasteBox'),pv=$('#prev'),btn=$('#pasteSave');if(!box||!pv)return;
 PASTE.text=box.value;
 if(!box.value.trim()){pv.innerHTML='';btn.disabled=true;btn.textContent='저장하기';return;}
 const r=parseTasks(box.value,PASTE.target);let total=0;
 pv.innerHTML=S.kids.map(k=>{const L=r[k.id];total+=L.length;if(!L.length)return '';
  return `<div class="prevk"><b style="color:${k.color}">${esc(k.name)}</b> · ${L.length}개 ${PASTE.mode==='replace'?'(새 목록)':'(더하기)'}<ul>${L.map(t=>`<li>${taskImg(t)}<span>${esc(t.text)}</span><span>+${t.coins}${t.diff?' '+diffName(t):''}</span></li>`).join('')}</ul></div>`;}).join('')||'<div class="prevk">알아본 할일이 없어요. 한 줄에 하나씩 적어 주세요.</div>';
 btn.disabled=!total;btn.textContent=total?`할일 ${total}개 저장하기`:'저장하기';
}
function listView(){
 return S.kids.map(k=>`<div class="panel"><h3 style="color:${k.color}">${esc(k.name)}의 할일 (${k.tasks.length}개)</h3>
  <p class="help">난이도를 누르면 코인이 정해져요: 기본 ${S.set.def} · 보통 ${S.set.def+1} · 어려움 ${S.set.def+2}코인</p>
  ${k.tasks.map((t,i)=>`<div class="trow trow2">
   <span class="em2">${taskImg(t)}</span>
   <span class="t">${esc(t.text)}</span>
   <input class="inp num" type="number" inputmode="numeric" min="0" max="999" value="${t.coins}" data-chg="coins" data-k="${k.id}" data-id="${t.id}" aria-label="코인">
   <button class="mini del" data-act="delTask" data-k="${k.id}" data-id="${t.id}" aria-label="지우기">✕</button>
   <span class="dchips">${[[0,'기본'],[1,'보통'],[2,'어려움']].map(d=>`<button class="dchip ${((t.diff||0)===d[0])?'on':''}" data-act="taskDiff" data-k="${k.id}" data-id="${t.id}" data-d="${d[0]}">${d[1]}</button>`).join('')}</span>
   <button class="mini mv" data-act="mvTask" data-k="${k.id}" data-i="${i}" aria-label="위로">▲</button></div>`).join('')||'<p class="help">아직 할일이 없어요. 할일 넣기에서 붙여넣으세요.</p>'}
  <div class="trow"><input class="inp" id="add_${k.id}" placeholder="할일 하나 더하기" style="flex:1"><button class="mini" style="width:auto;padding:0 12px" data-act="addOne" data-k="${k.id}">더하기</button></div>
  ${k.tasks.length?`<div class="btns"><button class="btn" data-act="resetDay" data-k="${k.id}">오늘 체크 다시 하기</button><button class="btn danger" data-act="clearTasks" data-k="${k.id}">할일 모두 지우기</button></div>`:''}</div>`).join('');
}
function coinsView(){
 const name=id=>{const k=kid(id);return k?k.name:'(지운 아이)';};
 return `<div class="panel"><h3>코인 주기 / 빼기</h3><p class="help">칭찬할 일이 있거나 약속을 어겼을 때 직접 조절할 수 있어요. 조절한 내역은 코인 원장에 '부모조정'으로 남아요.</p>
  ${S.kids.map(k=>`<div class="krow"><span class="n" style="color:${k.color}">${esc(k.name)}</span><span class="c">${COINS()}${k.coins}</span>
   <span class="adj">${[-10,-1,1,10,50].map(a=>`<button data-act="adj" data-k="${k.id}" data-a="${a}">${a>0?'+':''}${a}</button>`).join('')}<button data-act="ledger" data-k="${k.id}" style="width:auto;padding:0 8px">📜 내역</button></span></div>`).join('')}</div>
  <div class="panel"><h3>오늘 벌 수 있는 코인</h3><p class="help">할일 ${S.kids[0]?taskRewardTotal(S.kids[0]):0}코인 + 다 하면 보너스 ${S.set.bonus} · 공부 퀴즈 하루 ${ECON.studyMax}번 · 배틀 승리 하루 ${ECON.battleCoinMax}번 · 섬일 하루 ${ECON.jobsMax}번 · 가게 수익 하루 ${ECON.shopCoinMax}코인</p></div>
  <div class="panel"><h3>최근 기록</h3><div class="log">${S.log.slice(0,80).map(l=>{const d=new Date(l.t);return `<div><span>${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}</span><span>${esc(name(l.k))} · ${esc(l.m)}</span><span class="${l.a>=0?'plus':'minus'}">${l.a>=0?'+':''}${l.a}</span></div>`;}).join('')||'아직 기록이 없어요.'}</div></div>`;
}
function snapRows(){
 const list=snapshots();
 if(!list.length)return '<div class="sub" style="padding:6px 2px">아직 자동 백업이 없어요.</div>';
 return list.map((sn,i)=>{const d=new Date(sn.t);let kids=0,tasks=0;
  try{const o=JSON.parse(sn.d);kids=(o.kids||[]).length;tasks=(o.kids||[]).reduce((a,k)=>a+((k.tasks||[]).length),0);}catch(e){}
  return `<div class="snaprow"><span class="st">${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}</span><span class="sn">${esc(sn.reason||'자동')} · 아이 ${kids}명 · 할일 ${tasks}개</span><button class="mini" style="width:auto;padding:0 10px" data-act="snapRestore" data-i="${i}">복구</button></div>`;}).join('');
}
function settingsView(){
 return `<div class="panel"><h3>아이들</h3><p class="help">이름, 색, 모으는 캐릭터(몬스터 또는 변신로봇)를 고를 수 있어요.</p>
  ${S.kids.map(k=>`<div class="krow"><input class="inp" style="flex:1;min-width:110px" value="${esc(k.name)}" maxlength="8" data-chg="name" data-k="${k.id}">
   <span class="inp" style="width:auto;display:inline-block;text-align:center">⚡ 포켓몬</span>
   <span style="display:flex;gap:5px;flex-wrap:wrap">${COLORS.map(c=>`<button class="swatch ${k.color===c?'on':''}" style="background:${c}" data-act="color" data-k="${k.id}" data-c="${c}" aria-label="색"></button>`).join('')}</span>
   ${S.kids.length>1?`<button class="mini del" data-act="delKid" data-k="${k.id}" aria-label="아이 지우기">✕</button>`:''}</div>`).join('')}
  ${S.kids.length<6?`<div class="btns"><button class="btn" data-act="addKid">+ 아이 더하기</button></div>`:''}</div>
  <div class="panel"><h3>코인 규칙</h3>
   <div class="krow"><span style="flex:1">할일 하나 기본 코인</span><input class="inp" style="width:90px;text-align:center" type="number" inputmode="numeric" min="0" max="999" value="${S.set.def}" data-chg="def"></div>
   <div class="krow"><span style="flex:1">하루 할일을 다 하면 보너스</span><input class="inp" style="width:90px;text-align:center" type="number" inputmode="numeric" min="0" max="999" value="${S.set.bonus}" data-chg="bonus"></div>
   <div class="toggle"><span>효과음</span><button class="sw ${S.set.sound?'on':''}" data-act="sound" aria-label="소리"></button></div>
   <p class="help" style="margin-top:8px">어려운 학습 미션은 '할일 고치기'에서 <b>보통(+1)</b>·<b>어려움(+2)</b>을 골라 주세요. 하루 코인은 할일·보너스·공부·배틀·섬일·가게별 상한이 있어요.</p></div>
  <div class="panel"><h3>🔓 컨텐츠 열어주기</h3><p class="help">아이가 코인을 모아 여는 상점들을 부모가 바로 열어 줄 수 있어요. (코인은 쓰지 않아요)</p>
   ${S.kids.map(k=>`<div class="krow"><span class="n" style="color:${k.color}">${esc(k.name)}</span><span class="c" style="font-size:13px">${unlockedCount(k)}/${UNLOCKS.length} 열림</span>
    <button class="mini" style="width:auto;padding:0 12px" data-act="unlockAll" data-k="${k.id}">🔓 모든 컨텐츠 열기</button></div>`).join('')}</div>
  <div class="panel"><h3>비밀번호</h3><p class="help">부모 설정에 들어올 때 쓰는 4자리 숫자예요. 잊었을 때 문제를 풀어 새로 만드는 기능은 보안을 위해 없앴어요. 잊었다면 아래 백업에서 복구하거나 데이터를 초기화해 주세요.</p><div class="btns"><button class="btn" data-act="newPin">비밀번호 바꾸기</button></div></div>
  <div class="panel"><h3>💾 백업과 옮기기</h3><p class="help">기록은 이 기기에 저장되고, 3분에 한 번씩 최근 5개 자동 백업이 남아요. 파일로 보관하거나 다른 기기로 옮길 수 있어요. 불러오면 지금 기록은 백업 내용으로 바뀝니다.</p>
   <div class="btns"><button class="btn" data-act="backupFile">📤 JSON 파일로 내보내기</button><button class="btn" data-act="backup">📋 백업 글 복사</button></div>
   <div class="btns"><button class="btn" data-act="restore">📥 백업 글 붙여넣기</button><label class="btn filebtn">📂 JSON 파일 불러오기<input type="file" accept="application/json,.json" data-chg="importFile"></label></div>
   <div class="lab">자동 백업 (최근 5개)</div><div class="snaps">${snapRows()}</div></div>
  <div class="panel"><h3 class="danger">처음부터 다시</h3><p class="help">코인, 할일, 산 물건이 모두 지워져요. 자동 백업은 남아 있어 실수했다면 되살릴 수 있어요.</p><div class="btns"><button class="btn danger" data-act="wipe">모두 지우기</button></div></div>`;
}

/* ---------- PIN ---------- */
function pinPad(title,sub,cb,extra){
 let v='';
 return modal(`<div class="bigart" style="font-size:50px">🔒</div><h2>${title}</h2><p>${sub}</p><div class="dots">${'<i></i>'.repeat(4)}</div>
  <div class="pad">${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(x=>x===''?'<span></span>':`<button data-m="k" data-v="${x}">${x}</button>`).join('')}</div>${extra||''}`,
  (m,b,ov)=>{if(m==='k'){const x=b.dataset.v;if(x==='⌫')v=v.slice(0,-1);else if(v.length<4)v+=x;
    ov.querySelectorAll('.dots i').forEach((d,i)=>d.classList.toggle('f',i<v.length));
    if(v.length===4){const val=v;v='';setTimeout(()=>{const ok=cb(val,ov);if(ok===false){const dd=ov.querySelector('.dots');dd.classList.add('shake');ov.querySelectorAll('.dots i').forEach(d=>d.classList.remove('f'));setTimeout(()=>dd.classList.remove('shake'),400);}},120);}}
   else if(m==='forgot')lostPin();});
}
function enterParent(){
 if(!S.set.pin){setPin(()=>go({s:'parent',p:'paste'}));return;}
 pinPad('부모님 확인','비밀번호 4자리를 눌러 주세요',v=>{if(v===S.set.pin){go({s:'parent',p:'paste'});return true;}buzz();return false;},'<button class="linkbtn" data-m="forgot">비밀번호를 잊었어요</button>');
}
function setPin(done){
 pinPad('비밀번호 만들기','부모 설정에 쓸 4자리 숫자를 정해 주세요',v1=>{
  pinPad('한 번 더','같은 숫자를 한 번 더 눌러 주세요',v2=>{if(v1!==v2){toast('숫자가 달라요. 처음부터 다시 해 주세요');setTimeout(()=>setPin(done),300);return true;}
   S.set.pin=v1;save(true);toast('비밀번호를 정했어요');if(done)done();return true;});return true;});
}
/* PIN 분실: 곱셈 문제 같은 우회 없이, 백업 복구와 데이터 초기화만 허용 */
function lostPin(){
 modal(`<div class="bigart" style="font-size:50px">🔐</div><h2>비밀번호를 잊었어요</h2>
  <p>보안을 위해 <b>문제를 풀어 비밀번호를 새로 만드는 기능은 없앴어요.</b><br>아래 두 가지 중 하나를 해 주세요.</p>
  <div class="btns" style="flex-direction:column"><button class="btn pri" data-m="restore" style="width:100%">💾 백업에서 복구하기</button><button class="btn danger" data-m="wipe" style="width:100%">🧹 데이터 초기화</button></div>
  <div class="bankhint">백업에서 복구하면 백업을 만들 때의 비밀번호로 돌아가요. 백업에 비밀번호가 없으면 새로 정할 수 있어요.</div>
  <div class="btns"><button class="btn" data-m="x">닫기</button></div>`,
  m=>{
   if(m==='x')closeModal();
   if(m==='restore'){closeModal();restoreModal(true);}
   if(m==='wipe'){closeModal();confirmBox('정말 모두 지울까요?','코인, 할일, 산 물건, 비밀번호가 모두 처음으로 돌아가요. 자동 백업은 남아 있어요.',()=>{S=fresh();save(true);go({s:'home'});});}
  });
}

/* ---------- 백업 / 복구 (PIN 없이도 접근: 분실 대비) ---------- */
function backupModal(){
 modal(`<h2>백업 글</h2><p>아래 글을 전부 복사해 메모나 메일에 붙여 두세요.</p><textarea id="bk" style="min-height:150px" readonly>${esc(stateText())}</textarea><div class="btns"><button class="btn" data-m="copy">복사</button><button class="btn" data-m="x">닫기</button></div>`,
  m=>{if(m==='x')closeModal();if(m==='copy'){const t=$('#bk');if(t){t.focus();t.select();let ok=false;try{ok=document.execCommand('copy');}catch(e){ok=false;}toast(ok?'복사했어요. 메모에 붙여 두세요':'글을 길게 눌러 직접 복사해 주세요');}}});
}
function restoreModal(noPin){
 const rows=snapRows();
 modal(`<h2>백업 불러오기</h2>
  <p>백업 글을 붙여넣거나 파일을 골라 주세요. 지금 기록은 백업 내용으로 바뀝니다.</p>
  <textarea id="rs" style="min-height:130px" placeholder="KIDCOIN:..."></textarea>
  <label class="btn filebtn" style="width:100%;margin-top:8px">📂 JSON 백업 파일 고르기<input type="file" accept="application/json,.json" data-chg="importFile"></label>
  <div class="lab">자동 백업</div><div class="snaps">${rows}</div>
  <div class="btns"><button class="btn" data-m="x">닫기</button><button class="btn pri" data-m="ok">붙여넣은 글 불러오기</button></div>`,
  m=>{
   if(m==='x')closeModal();
   if(m==='ok'){
    const obj=parseStateText(($('#rs')||{}).value||'');
    if(!obj){toast('백업 글을 읽을 수 없어요. 글 전체를 붙여넣었는지 확인해 주세요');return;}
    confirmBox('백업으로 바꿀까요?','지금 기록은 백업 내용으로 바뀌어요. 되돌리려면 지금 상태를 먼저 백업해 두세요.',()=>{
     try{applyState(obj);closeModal();toast('백업을 불러왔어요');go({s:'home'});if(!S.set.pin)setPin(()=>go({s:'parent',p:'paste'}));}
     catch(e){toast('백업을 불러오지 못했어요');}
    });
   }
  });
}
function importStateFile(file){
 if(!file)return;
 const rd=new FileReader();
 rd.onload=()=>{const obj=parseStateText(String(rd.result||''));if(!obj){toast('이 파일은 코인 섬 백업이 아니에요');return;}
  confirmBox('백업 파일로 바꿀까요?',`아이 ${obj.kids.length}명의 기록을 불러옵니다. 지금 기록은 이 백업으로 바뀌어요.`,()=>{
   try{applyState(obj);closeModal();toast('백업 파일을 불러왔어요');go({s:'home'});}catch(e){toast('불러오지 못했어요');}
  });};
 rd.readAsText(file);
}
function exportStateFile(){
 try{
  const env={app:'coin-island',v:2,at:new Date().toISOString(),kids:S.kids.length,data:S};
  const blob=new Blob([JSON.stringify(env,null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  const d=new Date();a.download=`coin-island-backup-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}-${String(d.getHours()).padStart(2,'0')}${String(d.getMinutes()).padStart(2,'0')}.json`;
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1500);
  toast('JSON 백업 파일을 내보냈어요');
 }catch(e){toast('내보내지 못했어요: '+e.message);}
}

/* ---------- actions ---------- */
function confirmBox(t,sub,yes){modal(`<h2>${t}</h2><p>${esc(sub).replace(/\\n/g,'<br>')}</p><div class="btns"><button class="btn" data-m="x">아니요</button><button class="btn pri" data-m="ok" style="--kc:#e45b5b">네</button></div>`,m=>{closeModal();if(m==='ok')yes();});}
