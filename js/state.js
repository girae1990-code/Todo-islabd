/* 할일 코인 섬 — state.js (V2.0 1차: 저장·자동백업·원장·날짜 롤오버) */
'use strict';
/* ---------- state ---------- */
const SNAP_N = 5, SNAP_KEY = 'kidcoin.v2.snaps', SNAP_EVERY = 3 * 60 * 1000;
const BANK_RATE = 0.03, BANK_MAX = 5, BANK_PERIOD = 7;

function newDay() {
  return {
    date: today(), done: [], bonus: false, bonusGiven: 0, paid: {},
    battleWins: 0, battles: 0, islandJobs: 0, studyWins: 0, shopCoins: 0,
    wildDone: false, legendDone: false, dadDone: false, wildSpawns: 0
  };
}
function freshKid(name, color, col) {
  return {
    id: uid(), name, color, col: col || 'mon', coins: 5, total: 5, tasks: [],
    day: newDay(), chars: [], partner: null, items: {}, themes: ['spring'],
    room: { theme: 'spring', placed: [] }, streak: 0, lastAll: null, goal: null,
    nick: {}, custom: [], lv: {}, party: [], allDoneDates: [], evoDone: {}, gotAt: {},
    form: {}, bank: { coins: 0, lastInterestDate: today() }, shops: {}, coupons: [],
    caughtBall: {}, balled: {}, unlocks: { ball: false, battle: false, biz: false, theme: false, dad: false, mom: false },
    shopLv: 1, shopBuilders: [], badges: [], hpMap: {}, licenses: { mid: false, high: false, master: false },
    wild: null, ledger: []
  };
}
const MOM_DEFAULT = [
  { id: 'mom_snack', em: '🍫', name: '작은 간식 1개', price: 35 },
  { id: 'mom_ice', em: '🍦', name: '아이스크림 1개', price: 45 },
  { id: 'mom_tv', em: '📺', name: 'TV 타임 20분', price: 60 },
  { id: 'mom_switch', em: '🎮', name: '닌텐도 타임 20분', price: 70 },
  { id: 'mom_dinner', em: '🍗', name: '오늘 저녁 메뉴 고르기', price: 100 },
  { id: 'mom_trip', em: '🎢', name: '주말 특별 나들이', price: 200 }
];
function fresh() {
  return {
    v: 2, kids: DEFAULT_KIDS.map(a => freshKid(a[0], a[1], a[2])),
    set: { pin: null, def: 1, bonus: 3, sound: true }, log: [], momShop: MOM_DEFAULT.map(x => Object.assign({}, x))
  };
}
function migrateV1(o) {
  const s = fresh(); s.set = Object.assign(s.set, o.set || {}); s.log = o.log || [];
  s.kids = (o.kids || []).map((k, i) => {
    const n = freshKid(k.name || '아이', k.color || COLORS[i % 6], 'mon');
    n.id = k.id || n.id; n.coins = k.coins || 0; n.total = k.total || 0;
    n.tasks = (k.tasks || []).map(t => ({ id: t.id || uid(), text: t.text, coins: t.coins, em: t.em }));
    if (k.day && k.day.date === today()) n.day = Object.assign(newDay(), { date: k.day.date, done: k.day.done || [], bonus: !!k.day.bonus });
    n.streak = k.streak || 0; n.lastAll = k.lastAll || null; return n;
  });
  if (!s.kids.length) return fresh(); return s;
}
function validState(s) {
  return !!(s && typeof s === 'object' && Array.isArray(s.kids) && s.kids.length &&
    s.kids.every(k => k && typeof k === 'object' && typeof k.id === 'string' && typeof k.name === 'string'));
}
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (validState(s)) return fix(s); } catch (e) {}
  /* 본 저장이 깨졌으면 최근 자동 백업에서 살린다 */
  const snaps = snapshots();
  for (const sn of snaps) {
    try { const s = JSON.parse(sn.d); if (validState(s)) { const f = fix(s); localStorage.setItem(KEY, JSON.stringify(f)); return f; } } catch (e) {}
  }
  try {
    const o = JSON.parse(localStorage.getItem(OLDKEY));
    if (o && Array.isArray(o.kids) && o.kids.length) { const s = migrateV1(o); localStorage.setItem(KEY, JSON.stringify(s)); return s; }
  } catch (e) {}
  return fresh();
}
/* 첫 시작 선물: 친구가 한 마리도 없으면 스타터 친구 1마리 + 몬스터볼 3개 (한 번만) */
function starterGift(k) {
  if (!k || k.starterGift) return;
  k.starterGift = true;
  if ((k.chars || []).length) return;
  const sid = 'p25', sc = charById(sid);
  if (sc) { k.chars.push(sid); if (!k.partner) k.partner = sid; k.gotAt = k.gotAt || {}; k.gotAt[sid] = today(); k.room.placed.push(Object.assign({ u: uid(), t: 'char', id: sid }, randSpot())); }
  k.items['toy_몬스터볼'] = (k.items['toy_몬스터볼'] || 0) + 3;
  k.unlocks.ball = true;
}
function fix(s) {
  s.kids.forEach(k => { if (k.col !== 'mon') k.col = 'mon'; });
  s.set = Object.assign({ pin: null, def: 1, bonus: 3, sound: true }, s.set || {});
  if (s.set.def === 10) s.set.def = 1; if (s.set.bonus === 20) s.set.bonus = 3;
  if (!s.set.def || s.set.def < 0) s.set.def = 1;
  s.log = s.log || [];
  s.momShop = (Array.isArray(s.momShop) && s.momShop.length) ? s.momShop : MOM_DEFAULT.map(x => Object.assign({}, x));
  s.kids.forEach(k => {
    if (k.shopLv === undefined) {
      let lv = 1;
      Object.keys(k.items || {}).forEach(id => { const it = itemById(id); if (it) lv = Math.max(lv, shopLvOfItem(it)); });
      (k.chars || []).forEach(id => { const ch = charById(id); if (ch) lv = Math.max(lv, shopLvOfChar(ch)); });
      k.shopLv = Math.min(SHOP_LV_MAX, Math.max(1, lv));
    }
    k.shopLv = Math.max(1, Math.min(SHOP_LV_MAX, parseInt(k.shopLv, 10) || 1));
    if (!Array.isArray(k.shopBuilders)) k.shopBuilders = [];
  });
  s.kids.forEach(k => { const f = freshKid(k.name || '아이', k.color || COLORS[0], k.col); for (const key in f) if (k[key] === undefined) k[key] = f[key]; });
  rebuildCust(s);
  s.kids.forEach(k => {
    const f = freshKid('x', COLORS[0], 'mon');
    k.room = k.room && k.room.placed ? k.room : f.room;
    k.room.placed = k.room.placed.filter(p => p.t === 'char' ? charById(p.id) : itemById(p.id));
    if (!themeById(k.room.theme)) k.room.theme = 'spring';
    if (!k.villVer) { k.villVer = 1; k.room.placed.forEach(pp => { if (pp.y === undefined || pp.y < 70) pp.y = 70; }); }
    k.chars = (k.chars || []).filter(id => charById(id));
    if (k.partner && !charById(k.partner)) k.partner = null;
    if (!k.themes.includes('spring')) k.themes.unshift('spring');
    k.lv = (k.lv && typeof k.lv === 'object') ? k.lv : {};
    k.party = (k.party || []).filter(id => k.chars.includes(id)).slice(0, 6);
    k.allDoneDates = k.allDoneDates || []; k.evoDone = k.evoDone || {}; k.gotAt = k.gotAt || {};
    k.form = (k.form && typeof k.form === 'object') ? k.form : {};
    k.bank = (k.bank && typeof k.bank === 'object') ? k.bank : { coins: 0, lastInterestDate: today() };
    if (!k.bank.lastInterestDate) k.bank.lastInterestDate = today();
    k.shops = (k.shops && typeof k.shops === 'object') ? k.shops : {};
    k.coupons = Array.isArray(k.coupons) ? k.coupons : [];
    k.caughtBall = (k.caughtBall && typeof k.caughtBall === 'object') ? k.caughtBall : {};
    k.balled = (k.balled && typeof k.balled === 'object') ? k.balled : {};
    k.unlocks = Object.assign({ ball: false, battle: false, biz: false, theme: false, dad: false, mom: false }, k.unlocks || {});
    if (!k.unlocks.ball && ['toy_몬스터볼', 'toy_슈퍼볼', 'toy_하이퍼볼', 'toy_마스터볼'].some(id => (k.items || {})[id])) k.unlocks.ball = true;
    if (!k.unlocks.biz && (((k.shops && Object.keys(k.shops).length) > 0) || ((k.bank || {}).coins || 0) > 0)) k.unlocks.biz = true;
    if (!k.unlocks.theme && (k.themes || []).length > 1) k.unlocks.theme = true;
    if (!k.unlocks.dad && ((k.day && k.day.dadDone) || k.dadClear)) k.unlocks.dad = true;
    if (!k.unlocks.mom && (k.coupons || []).length) k.unlocks.mom = true;
    k.badges = Array.isArray(k.badges) ? k.badges.filter(b => GYMS.some(g => g.badge === b)) : [];
    k.hpMap = (k.hpMap && typeof k.hpMap === 'object') ? k.hpMap : {};
    k.licenses = Object.assign({ mid: false, high: false, master: false }, (k.licenses && typeof k.licenses === 'object') ? k.licenses : {});
    k.chars.forEach(id => { if (!k.gotAt[id]) k.gotAt[id] = today(); });
    /* 날짜 필드 무손실 보강: 예전 저장에는 없는 필드가 있다 */
    k.day = Object.assign(newDay(), k.day || {});
    if (k.day.date !== today()) k.day.date = k.day.date || today();
    if (!k.day.paid || typeof k.day.paid !== 'object') k.day.paid = {};
    if (typeof k.day.bonusGiven !== 'number') k.day.bonusGiven = 0;
    if (!Array.isArray(k.day.done)) k.day.done = [];
    ['battleWins', 'battles', 'islandJobs', 'studyWins', 'shopCoins', 'wildSpawns'].forEach(f2 => { k.day[f2] = Math.max(0, parseInt(k.day[f2], 10) || 0); });
    /* 아이별 야생 상태: 예전 전역 WILD 흔적은 버린다 */
    if (k.wild && (!k.wild.id || !charById(k.wild.id))) k.wild = null;
    if (!Array.isArray(k.ledger)) k.ledger = [];
    starterGift(k);
    k.room.placed.forEach(pp => { if (pp.t === 'char' && !pp.job) { const cc = charById(pp.id); if (cc) startJob(k, pp, cc, true); } });
  });
  return s;
}
let S = null; /* app.js 부팅 때 load() */

/* ---------- 자동 백업 (최근 5개 롤링) ---------- */
function snapshots() {
  try { const a = JSON.parse(localStorage.getItem(SNAP_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
}
function pushSnapshot(reason, force) {
  try {
    const list = snapshots();
    const now = Date.now();
    if (!force && list.length && now - (list[0].t || 0) < SNAP_EVERY) return list;
    list.unshift({ t: now, reason: reason || '자동', d: JSON.stringify(S) });
    while (list.length > SNAP_N) list.pop();
    localStorage.setItem(SNAP_KEY, JSON.stringify(list));
    return list;
  } catch (e) { return snapshots(); }
}
function save(force) {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('저장 공간이 부족해요'); }
  pushSnapshot(force ? '중요' : '자동', !!force);
}
function restoreSnapshot(i) {
  const list = snapshots(), sn = list[i];
  if (!sn) return false;
  try { const s = JSON.parse(sn.d); if (!validState(s)) return false; S = fix(s); save(true); return true; } catch (e) { return false; }
}
function stateText() { return 'KIDCOIN:' + btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
function parseStateText(text) {
  const t = String(text || '').trim();
  if (!t) return null;
  const raw = t.indexOf('KIDCOIN:') === 0 ? t.slice(8) : t;
  let obj = null;
  try { obj = JSON.parse(decodeURIComponent(escape(atob(raw)))); } catch (e) {
    try { obj = JSON.parse(raw); } catch (e2) { return null; }
  }
  if (obj && obj.data && validState(obj.data)) obj = obj.data;
  return validState(obj) ? obj : null;
}
function applyState(obj) {
  S = fix(obj); save(true); rebuildCust(S); return S;
}

function bankTick(k) {
  k.bank = k.bank || { coins: 0, lastInterestDate: today() };
  if (!k.bank.lastInterestDate) k.bank.lastInterestDate = today();
  if (!k.bank.coins) return;
  const d0 = new Date(k.bank.lastInterestDate + 'T00:00:00'), d1 = new Date(today() + 'T00:00:00');
  const days = Math.floor((d1 - d0) / 86400000);
  if (days >= BANK_PERIOD) {
    const it = Math.min(BANK_MAX, Math.max(1, Math.ceil(k.bank.coins * BANK_RATE)));
    k.bank.coins += it; k.bank.lastInterest = it; k.bank.lastInterestDate = today();
    addLog(k, 0, '저금통 이자 +' + it + ' (주 ' + (BANK_RATE * 100) + '%)');
    ledgerPush(k, { a: it, cat: '이자', m: '저금통 주간 이자 (저금통에 넣음)', to: 'bank' });
    try { save(); } catch (e) {}
  }
}
function roll(k) {
  if (!k.day || k.day.date !== today()) {
    if (k.day) bankTick(k);
    k.day = newDay();
    /* 날짜가 바뀌면 오늘의 야생도 새로 시작 */
    if (k.wild && !k.day.wildDone) k.wild = null;
  }
}
function kid(id) { return S.kids.find(k => k.id === id); }
function streakOf(k) { return (k.lastAll === today() || k.lastAll === yesterday()) ? k.streak : 0; }
/* 체크/해제를 반복해도 연속일수가 부풀지 않도록 완료 날짜 기록에서 다시 계산 */
function recalcStreak(k) {
  const set = {}; (k.allDoneDates || []).forEach(d => set[d] = 1);
  const cur = new Date(today() + 'T00:00:00');
  let d = new Date(cur), n = 0;
  if (!set[dstr(d)]) d.setDate(d.getDate() - 1);
  while (set[dstr(d)]) { n++; d.setDate(d.getDate() - 1); }
  k.streak = n;
  k.lastAll = n ? (set[today()] ? today() : dstr(new Date(cur.getTime() - 86400000))) : null;
}
function addLog(k, a, m) { S.log.unshift({ t: Date.now(), k: k.id, a, m }); if (S.log.length > 300) S.log.length = 300; }

/* ---------- 코인 원장 ---------- */
function ledgerPush(k, e) {
  if (!k) return;
  k.ledger = Array.isArray(k.ledger) ? k.ledger : [];
  const rec = Object.assign({ t: Date.now(), cat: '기타', m: '' }, e);
  rec.bal = Math.round(k.coins);
  k.ledger.unshift(rec);
  if (k.ledger.length > 400) k.ledger.length = 400;
}
const CAT_HINT = [
  ['보너스', /보너스/], ['배틀', /배틀|체육관|승부차기|로켓|승리/],
  ['상점', /샀어요|상점|가게|넓히기/], ['센터', /치료|정비|영입|합체|진화/], ['공부', /공부|퀴즈|면허|시험/],
  ['섬일', /섬일|인사|응원/], ['여행', /여행|지방|발진/], ['뽑기', /뽑기|소환/],
  ['부모조정', /부모님/], ['이자', /이자/], ['쿠폰', /쿠폰|엄마상점/], ['해금', /섬 열기/]
];
function catOf(m) {
  const s = String(m || '');
  for (const [c, re] of CAT_HINT) { if (re.test(s)) return c; }
  return '기타';
}
function addCoins(k, a, m, cat) {
  if (!k || !a) return;
  const before = k.coins || 0;
  k.coins = Math.max(0, before + a);
  if (a > 0) k.total = (k.total || 0) + a;
  const real = k.coins - before;
  addLog(k, real, m);
  if (real) ledgerPush(k, { a: real, cat: cat || catOf(m), m: m || '' });
}
function ownedCount(k, id) { return k.items[id] || 0; }
function placedCount(k, id) { return k.room.placed.filter(p => p.t === 'item' && p.id === id).length; }
function avatarURL(k) { const c = k.partner && charById(k.partner); return c ? charURL(c) : eggURL(k.color); }
function goalObj(k) { if (!k.goal) return null; const g = k.goal; return g.kind === 'char' ? charById(g.id) : g.kind === 'item' ? itemById(g.id) : themeById(g.id); }
function objURL(kind, o) { return kind === 'char' ? charURL(o) : kind === 'item' ? itemURL(o, 22) : islandURL(o, 40, 30); }
