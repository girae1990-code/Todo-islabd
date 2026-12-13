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


// Integer-grid scenery. All coordinates use the same map as the HTML controls.
function villageMap(night,done,rows,owner){
 let seed=317;
 const rand=n=>{seed=seed*16807%2147483647;return seed%n};
 const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const Y=rows*83+163,H=Y+68;
 const ink='#262445',gold='#ffd378',lit='#fff1a0';
 const box=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
 const at=(x,y,s,k=1)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+s+'</g>';
 const oval=(x,y,w,h,c)=>many(2*h+1,i=>{const a=Math.round(w*Math.sqrt(1-((i-h)/h)**2)/2)*2;return box(x-a,y+i-h,2*a,1,c)});
 const star=(x,y,c)=>box(x-2,y,5,1,c)+box(x,y-2,1,5,c);
 const pine=(x,y,k)=>at(x,y,box(-3,-13,6,13,ink)+box(-1,-8,2,7,'#96555c')+many(3,i=>{
 const w=15-i*3,b=-6-i*9;
 return many(8,j=>{let a=w-Math.floor(j*w/8);return box(-a,b-j*2,2*a,3,ink)+(j&&a>1?box(-a+1,b-j*2+1,a*2-2,2,night?'#165267':'#288572')+box(-a+1,b-j*2+1,a,2,night?'#268780':'#65bd68'):'')})+box(-2,b-15,4,4,night?'#54b596':'#b4e773')
 }),k);
 const roofColors=[['#a23853','#f56b59','#ffa572'],['#33468a','#577de4','#94caff'],['#663878','#ac68cb','#f2a0dc'],['#975433','#e9a441','#ffe282'],['#1c6267','#3eb59f','#94e8b2']];
 function house(x,y,index,k=1){
 const [shade,mid,light]=index<0?['#85354d','#cd4e50','#ff9369']:roofColors[index%5];
 const windowAt=u=>box(u,-20,10,12,ink)+box(u+1,-19,8,9,gold)+box(u+1,-19,8,6,lit)+box(u+4,-19,2,10,'#ad603d')+box(u,-15,10,1,'#ad603d')+box(u-1,-9,12,2,'#863e44');
 return at(x,y,oval(0,-1,33,5,'#214458')+box(-24,-31,48,32,ink)+box(-22,-29,44,27,night?'#de9967':'#ffe2a2')+box(-20,-26,40,21,night?'#ffd889':'#fff2c6')+
 box(10,-51,9,19,ink)+box(12,-50,5,15,'#b96256')+box(9,-53,11,4,ink)+box(10,-52,9,2,'#ffb17a')+
 many(13,i=>{let w=30-2*i;return box(-w,-29-i*2,2*w,4,ink)+box(-w+2,-27-i*2,w*2-4,2,i%3===0?shade:mid)+box(-w+2,-27-i*2,4,2,light)+box(w-6,-27-i*2,4,2,shade)})+
 box(-5,-53,10,2,light)+box(-26,-26,52,3,'#793847')+box(-22,-23,44,2,'#ba6b4a')+
 box(-6,-42,12,12,ink)+box(-4,-40,8,8,lit)+box(-1,-41,2,10,'#ba5949')+box(-5,-37,10,2,'#ba5949')+
 windowAt(-19)+windowAt(9)+box(-7,-17,14,17,ink)+box(-5,-15,10,15,'#914849')+box(-4,-14,7,13,'#b96146')+box(1,-8,2,2,gold)+box(-9,-2,18,3,'#eeb477')+
 many(2,i=>at(i?20:-20,0,box(-4,-5,8,6,'#823f40')+box(-5,-7,10,4,'#368465')+box(-3,-8,3,3,light)+box(1,-6,3,3,'#ffdb77'))),k);
 }
 const lamp=(x,y)=>at(x,y,box(-2,-18,4,18,ink)+box(-4,-2,8,3,ink)+box(-5,-25,10,11,ink)+box(-3,-23,6,7,gold)+box(-2,-23,4,5,lit)+box(-2,-28,4,3,ink)+(night?'<circle cy="-20" r="13" fill="url(#glow)"/>':''));
 let s='<defs><linearGradient id="dusk" x2="0" y2="1"><stop stop-color="'+(night?'#191e51':'#5abbee')+'"/><stop offset="1" stop-color="'+(night?'#976292':'#ffedb0')+'"/></linearGradient><linearGradient id="sea" x2="0" y2="1"><stop stop-color="'+(night?'#365791':'#53cddd')+'"/><stop offset="1" stop-color="'+(night?'#142451':'#1788b8')+'"/></linearGradient><radialGradient id="glow"><stop stop-color="#fff192" stop-opacity=".52"/><stop offset="1" stop-color="#ffae56" stop-opacity="0"/></radialGradient></defs>';
 s+=box(0,0,360,81,'url(#dusk)')+box(0,80,360,H-80,'url(#sea)');
 s+=many(59,i=>{let x=rand(360),y=rand(69);return night?(i%8?box(x,y,1,1,'#ffeacd'):star(x,y,lit)):''});
 s+='<circle cx="279" cy="32" r="31" fill="url(#glow)"/>'+oval(279,32,15,15,'#fff4bb')+(night?oval(285,28,12,12,'#494275'):'');
 s+=many(7,i=>{let x=rand(365),y=42+rand(30);return at(x,y,'<g opacity=".48">'+many(4,j=>box(-j*6,j*3,12+j*13,3,night?'#cc8fa9':'#fff'))+'</g>')});
 s+=many(90,i=>{let h=4+Math.floor(11+9*Math.sin(i/4))+rand(5);return box(i*4,80-h,4,h,night?'#383565':'#60999b')});
 s+=many(230,i=>box(rand(360),82+rand(H-82),3+rand(14),1,night?['#5274ab','#293f7a','#608dc2'][i%3]:['#9eeae9','#4ac1d8','#ccf8fc'][i%3]));
 if(owner){
 const idx=S.kids.indexOf(owner);
 s+=oval(174,160,206,66,night?'#307265':'#72bb61')+oval(178,168,198,68,night?'#43936c':'#aae573');
 s+=many(17,i=>pine(3+i*23,113+rand(10),.7+rand(6)/10));
 s+=many(115,i=>box(rand(360),123+rand(45),3,2,night?'#66ab77':'#ceec84'));
 s+=many(20,i=>box(104-i*2,128+i*2,29+i*2,2,'#eab77e'));
 s+=house(120,130,idx,1.58)+lamp(61,144)+lamp(171,138)+pine(12,148,1.8)+pine(335,152,1.7);
 s+=many(2,i=>at(i?276:6,157,box(0,-9,73,4,'#ad704c')+many(7,j=>box(j*11,-14,6,16,'#ffe5a5'))));
 s+=many(Math.min(done,14),i=>at(154+i*9,155+i%2*6,box(0,-7,2,7,'#296456')+box(-3,-9,8,5,i%2?'#ff8795':'#fff')+box(0,-8,2,2,gold)));
 return '<svg viewBox="0 0 360 170" width="100%" style="display:block" shape-rendering="crispEdges" aria-hidden="true">'+s+'</svg>';
 }
 // Rounded grass terrace, sandstone cliffs and foam.
 const land=(dx,dy,col)=>many((Y-86)/2+4,i=>{const y=88+i*2;if(y>Y+7)return '';let edge=Math.max(0,35-Math.min(y-88,Y+7-y));let x=22+dx+Math.round(edge*edge/20)+Math.round(3*Math.sin(y*.2));return box(x,y+dy,360-2*x,2,col)});
 s+=land(-8,19,night?'#578cb2':'#c5ffff')+land(-5,16,ink)+land(-3,14,'#945453')+land(-2,9,'#e79a68')+land(-3,5,'#72474c')+land(-2,2,night?'#286058':'#529451')+land(0,0,night?'#43936c':'#9cda64');
 s+=many(310,i=>box(46+rand(268),97+rand(Y-97),2+rand(3),2,night?['#358163','#65ae71'][i%2]:['#83cb63','#bce977'][i%2]));
 const path=night?'#cf986d':'#ffda8e';
 s+=box(171,118,18,Y-111,path)+many(rows,i=>box(79,202+83*i,202,10,path));
 s+=many(12,i=>pine(48+i*24,106+rand(10),.72+rand(5)/10));
 s+=house(180,121,-1,1.16)+lamp(135,121)+lamp(225,121);
 s+=many(rows,r=>pine(39,187+r*83,1.1)+pine(321,184+r*83,1.2)+lamp(45,218+r*83)+lamp(315,218+r*83));
 s+=S.kids.map((k,i)=>house(houseX(i),199+Math.floor(i/3)*83,i,.94)).join('');
 s+=many(6,i=>box(160,Y+5+i*9,40,10,ink)+box(162,Y+6+i*9,36,7,'#ad6452')+box(162,Y+6+i*9,36,2,'#ffbe79')+box(166+i%3*7,Y+10+i*9,9,1,'#804351'));
 s+=lamp(158,Y+23)+lamp(202,Y+23);
 s+=many(2,i=>at(69+i*220,Y-4,box(-25,-8,50,3,'#ad704c')+many(6,j=>box(-25+j*9,-12,5,14,'#ffe0a4')+box(-25+j*9,-12,5,2,'#fff7cd'))));
 s+=many(Math.min(18,done),i=>at(99+i%5*10+(i%2)*109,Y-(i%3)*6,box(0,-6,2,7,'#256457')+box(-3,-8,8,5,i%2?'#ff87a2':'#fff4c3')+box(0,-7,2,2,'#ffa333')));
 // Two small companions on the terrace
 const pet=(c,ears)=>oval(0,0,9,2,'#305659')+box(-7,-10,14,10,ink)+box(-6,-12-ears,4,6+ears,ink)+box(2,-12-ears,4,6+ears,ink)+box(-5,-11-ears,2,6+ears,c)+box(3,-11-ears,2,6+ears,c)+box(-6,-9,12,8,c)+box(-4,-7,2,2,ink)+box(2,-7,2,2,ink)+box(-1,-5,2,2,'#d97573')+box(-6,-4,2,1,'#ffac92')+box(4,-4,2,1,'#ffac92');
 s+='<g class="petHop">'+at(121,137,pet('#fff5cf',6))+'</g><g class="petWalk">'+at(237,137,pet('#ffbb63',0))+'</g>';
 s+='<g class="raft">'+at(49,Y+39,box(-16,-1,32,5,ink)+box(-12,4,24,3,ink)+box(-13,0,26,3,'#ee8b58')+box(-1,-28,2,27,ink)+many(9,i=>box(-3-i,-24+i*2,2+i,2,'#ffebb1')+box(2,-21+i*2,2+i,2,'#ea7770')))+'</g>';
 return '<svg viewBox="0 0 360 '+H+'" style="display:block;width:100%" aria-hidden="true" shape-rendering="crispEdges">'+s+'</svg>';
}
function houseX(i){return 180+(i%3-(Math.min(3,S.kids.length-3*Math.floor(i/3))-1)/2)*94}

function homeView(){
 const h=new Date().getHours(),night=h<6||h>=18,rows=Math.ceil(S.kids.length/3),height=231+83*rows;
 const total=S.kids.reduce((a,k)=>a+k.tasks.length,0),d=S.kids.reduce((a,k)=>a+doneCount(k),0),goal=Math.min(total,10);
 const pos=(x,y)=>'left:'+x/3.6+'%;top:'+100*y/height+'%';
 const entries=S.kids.map((k,i)=>`<button class="door" style="${pos(houseX(i),185+83*Math.floor(i/3))}" data-act="openKid" data-id="${esc(k.id)}"><span>${esc(k.name)}</span></button>`).join('');
 const list=S.kids.map((k,i)=>{
 const n=k.tasks.length,a=doneCount(k);
 return `<button class="villKid" data-act="openKid" data-id="${esc(k.id)}" style="--shade:${['#ed765c','#6995e5','#b27ad5','#eda345','#3eb59f'][i%5]}">
 <span class="portrait">${img(avatarURL(k),'','')}</span><b>${esc(k.name)}</b><span class="vscore">${n?(a===n?'오늘 끝!':a+' / '+n+' 완료'):'할 일 없음'}<i><em style="width:${n?a*100/n:0}%"></em></i></span><span class="vcoin">${COINS()}${k.coins}</span><b>›</b></button>`;
 }).join('');
 return `<div class="village ${night?'eve':''}">
 <style>
 body:has(.village){background:${night?'#171d41':'#d5f3f3'}}
 #app:has(.village){max-width:1090px;padding:0 0 env(safe-area-inset-bottom)}
 .village{--dark:#292341;--paper:#fff7dc;--text:#49344a;color:var(--text);font-size:14px}
 .village button:focus-visible{outline:3px solid #ff9744;outline-offset:2px}
 .village button:active{filter:brightness(.85)}
 .vMap{position:relative;isolation:isolate;overflow:hidden}
 .vTitle{position:absolute;left:5%;top:calc(13px + env(safe-area-inset-top));color:#fff8d4;text-shadow:0 3px #35274e,2px 0 #35274e,-2px 0 #35274e,0 -2px #35274e;font-size:clamp(21px,6vw,33px);line-height:1.3;font-weight:900}
 .vTitle small{font-size:12px;display:block;letter-spacing:.3px;margin-top:3px}
 .vMap .door,.vPost{position:absolute;transform:translate(-50%,-50%);display:flex;align-items:end;justify-content:center;min-height:54px;width:23%;height:auto;aspect-ratio:1.06}
 .door span,.vPost span,.vGear{border:2px solid #392743;background:#fff2c9;box-shadow:0 3px #332446;border-radius:9px;padding:4px 8px;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:clamp(12px,3vw,16px);font-weight:bold}
 .vMap .vPost{width:32%;aspect-ratio:1.23}
 .vPost span{background:#ffcf75}
 .vGear{position:absolute;right:3%;top:calc(10px + env(safe-area-inset-top));font-size:21px;width:42px;height:40px;padding:0}
 .vUnder{background:#fff8e4;border-radius:22px 22px 0 0;margin-top:-16px;position:relative;padding:16px clamp(12px,3vw,24px) 24px;box-shadow:0 -4px #352b4b}
 .vGoal,.vHeading,.villKid,.vscore i,.vcoin,.vActions{display:flex;align-items:center;gap:8px}
 .vGoal,.vHeading,.vActions{justify-content:space-between}
 .vGoal{font-weight:bold;font-size:15px}
 .vHeading{margin:22px 0 10px;font-size:17px;font-weight:bold}
 .vHeading button{color:#655064;font-size:13px;min-height:34px;text-decoration:underline;text-underline-offset:4px}
 .vActions button{flex:1;background:#ffcc6e;border:2px solid #49334b;border-radius:12px;box-shadow:0 3px #49334b;font-size:14px;font-weight:bold;min-height:44px}
 .vActions button+button{background:#93e2be}
 .villKid{width:100%;background:#fffdf4;border:2px solid #e0cfac;border-left:6px solid var(--shade);box-shadow:0 3px #e5d2aa;border-radius:14px;min-height:63px;padding:7px 10px 7px 6px;margin:0 0 11px;text-align:left}
 .villKid b{max-width:26%;overflow-wrap:anywhere;font-size:17px}
 .villKid b:last-child{font-size:24px}
 .portrait{width:40px;flex:none}
 .portrait img{width:100%;height:40px;object-fit:contain}
 .vscore{flex:1;color:#766074;text-align:center;font-size:12px}
 .vscore i,.vProgress{background:#ebe1c8;border-radius:9px;overflow:hidden;height:7px;margin-top:5px}
 .vscore em,.vProgress i{display:block;height:100%;background:var(--shade,#52b998)}
 .vcoin{gap:3px;font-weight:bold;font-size:13px}
 .vProgress{margin:10px 0 15px;height:12px;border:2px solid #dfceab}
 .vProgress i{background:repeating-linear-gradient(115deg,#58b995 0 9px,#75cea1 9px 16px)}
 .vHint{position:absolute;bottom:9%;width:100%;text-align:center;color:white;text-shadow:0 2px #1e214c;font-weight:bold;font-size:12px;pointer-events:none}
 .vHint span{display:inline-block;background:#181b46c9;border-radius:20px;padding:6px 11px}
 @media(prefers-reduced-motion:no-preference){.petWalk{animation:stroll 6s steps(12) infinite alternate}.petHop{animation:hop 3s steps(4) infinite}@keyframes stroll{to{transform:translateX(31px)}}@keyframes hop{0%,60%,80%,100%{transform:translateY(0)}70%,90%{transform:translateY(-5px)}}.raft{animation:sail 5s ease-in-out infinite alternate}@keyframes sail{to{transform:translate(18px,-3px)}}.door:hover span,.vPost:hover span{transform:translateY(-4px)}}
 @media(min-width:650px){#app:has(.village){padding:24px 12px}.village{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(300px,1fr);align-items:center;gap:16px;min-height:85vh}.vMap,.vUnder{border:4px solid #352b4b;border-radius:24px;margin:0;box-shadow:0 6px #10143155}.vUnder{padding:20px 14px}.vTitle{font-size:25px}.vPost span,.door span{font-size:14px}}
 </style>
 <div class="vMap">${villageMap(night,d,rows)}
 <div class="vTitle">우리 가족섬<small>${niceDate()}</small></div>
 <button class="vGear" data-act="openParent" aria-label="부모 설정">⚙</button>
 <button class="vPost" style="${pos(180,99)}" data-act="familyInbox"><span>💌 우체통 ${letters().length}</span></button>
 ${entries}<div class="vHint"><span>내 집을 눌러 들어가요</span></div></div>
 <div class="vUnder"><div class="vGoal"><span>🌷 ${!goal?'우리 가족 꽃밭':d>=goal?'오늘의 꽃밭 완성!':'함께 꽃을 피워요'}</span><span>${goal?Math.min(d,goal)+' / '+goal+'송이':'0송이'}</span></div>
 <div class="vProgress"><i style="width:${goal?Math.min(100,d*100/goal):0}%"></i></div>
 <div class="vActions"><button data-act="familyInbox">💌 우체통 ${letters().length}</button><button data-act="familyWrite">✎ 편지 쓰기</button></div>
 <div class="vHeading">오늘의 할 일<button data-act="openParent">할 일 등록</button></div>${list}
 <div style="text-align:center;font-size:12px;margin-top:18px">할 일 하나에 꽃 한 송이 · 매일 새로 피어요</div></div></div>`;
}

function cabin(k){
 const hour=new Date().getHours(),n=k.tasks.length,d=doneCount(k);
 return `<div class="cabinArt">${villageMap(hour<6||hour>=18,d,1,k)}
 <button class="explore" data-act="tab" data-t="room" aria-label="내 섬으로 이동">${img(avatarURL(k),'','')}<span>내 섬 가기 ›</span></button></div>
 <div class="journal"><div class="journalTitle">오늘의 모험 <small>${niceDate()}</small></div>
 ${n?todoView(k):`<div class="ready"><b>오늘의 첫 미션을 정해요!</b><p>엄마 아빠와 할 일을 정하고<br>하나씩 끝낼 때마다 코인을 모아요.</p><button data-act="openParent">＋ 할 일 등록하기</button></div>${goalBox(k)}`}
 <button class="postKid" data-act="familyInbox">💌 가족 우체통 <b>${letters().length}통  ›</b></button></div>`;
}
function kidView(){
 const k=kid(V.k),t=V.t||'todo';
 const body=t==='todo'?cabin(k):(t==='shop'||t==='battle'||t==='tobotcenter')?`<div class="backbar"><button class="backisland" data-act="backIsland">← 내 섬으로</button></div>`+(t==='shop'?shopView(k):t==='tobotcenter'?tobotCenterView(k):battleView(k)):roomView(k);
 return `<div class="kidWorld ${t==='todo'?'atHome':''}" style="${kstyle(k)};--roof:${['#ff9978','#91bdff','#dfabfa','#ffce65','#78d8bd'][S.kids.indexOf(k)%5]}">
 <style>
 body:has(.kidWorld){background:#1b2045;color:#46334c}
 #app:has(.atHome){max-width:680px;padding:env(safe-area-inset-top) 0 110px}
 .kidWorld{--line:#e6d3ac;--sh:0 4px #c4aa83;--card:#fff9e9;--ink:#41334c;--soft:#776075}
 .kidWorld .kidhead{padding:10px;gap:7px;background:#262747;border-radius:16px}
 .atHome .kidhead{margin:0;border-radius:0}
 .kidWorld .kidhead .av{display:none}
 .kidWorld .kidhead .nm{color:var(--roof);font-size:20px;text-shadow:0 2px #14162e}
 .kidWorld .kidhead .nm:after{content:'의 집';color:#fff2cf;font-size:16px}
 .kidWorld .icon-btn,.kidWorld .coinpill{background:#ffedb9;border:2px solid #171632;box-shadow:0 3px #11132e;font-size:16px;height:41px}
 .kidWorld .coinpill{padding:4px 9px}
 .cabinArt{position:relative}
 .explore{position:absolute;bottom:10%;right:15%;width:26%;display:grid;justify-items:center}
 .explore img{width:72%;aspect-ratio:1;object-fit:contain;filter:drop-shadow(0 4px 0 #22224455)}
 .explore span{color:#312445;font-weight:bold;font-size:clamp(12px,3vw,17px);border-radius:9px;background:#ffdb85;border:2px solid #342643;box-shadow:0 3px #342643;padding:5px 7px;white-space:nowrap}
 @media(prefers-reduced-motion:no-preference){.explore img{animation:friendJump 2s steps(5) infinite}@keyframes friendJump{50%{transform:translateY(-5px)}}}
 .journal{background:#fff5d9;padding:17px 14px 22px;border-radius:0 0 23px 23px;border-top:5px solid var(--roof)}
 .journalTitle,.postKid{display:flex;align-items:center;justify-content:space-between;font-weight:bold}
 .journalTitle{font-size:20px;margin-bottom:13px}
 .journalTitle small{font-size:12px;color:#74586b}
 .ready,.journal .daycard,.journal .task{border:2px solid #dac49a;border-radius:15px;box-shadow:0 3px #e5cea2;background:#fffdf4}
 .ready{text-align:center;padding:20px 6px;font-size:17px}
 .ready p{font-size:13px;line-height:1.7;color:#705968}
 .ready button,.postKid{background:var(--roof);border:2px solid #382541;box-shadow:0 3px #382541;border-radius:12px;min-height:45px;font-weight:bold;padding:8px 16px;font-size:15px}
 .postKid{width:100%;margin-top:16px;background:#ffe29b}
 .journal .task{padding:10px;gap:7px}
 .journal .task.done{background:#ddf6dc;border-color:#8fc790}
 .journal .task .tx{font-size:16px;overflow-wrap:anywhere}
 .journal .task .em,.journal .task .ck{width:38px;height:38px}
 .journal .daycard .row .sub{display:none}
 .kidWorld .tabs{background:#252647;border-top:2px solid #49486a}
 .kidWorld .tabs button{flex-direction:row;justify-content:center;gap:8px;color:#fff5d9;min-height:47px}
 .kidWorld .tabs button.on{background:var(--roof);color:#322444;box-shadow:0 4px #12132b}
 .kidWorld:not(.atHome){background:#fff5db;border-radius:16px;padding:5px}
 </style><div class="kidhead"><button class="icon-btn" data-act="home" aria-label="처음으로">🏠</button>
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

function letters(){return Array.isArray(S.familyMail)?S.familyMail.filter(m=>m&&typeof m.body==='string'):[];}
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
