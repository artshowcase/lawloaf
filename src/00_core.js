'use strict';
/* ===== core: state, rng, save, cloud, ui primitives ===== */
const $ = (s, r = document) => r.querySelector(s);
const esc = s =>
  String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const SAVE_V = 2;
let S = null; // the one game state
const ACT = {}; // click handlers by name (data-a)
const VIEW = {}; // tab renderers
const TABS = [
  ['life', '🏠', 'Life'],
  ['people', '👥', 'People'],
  ['work', '⚖️', 'Work'],
  ['world', '🌍', 'World'],
  ['me', '👤', 'Me'],
  ['board', '🏆', 'Ranks'],
];
let TAB = 'life',
  BOOT = null;
/* --- rng: all gameplay randomness goes through S.rs so a seed reproduces a life --- */
function rnd() {
  if (!S) return Math.random();
  S.rs = (S.rs + 0x6d2b79f5) | 0;
  let t = Math.imul(S.rs ^ (S.rs >>> 15), 1 | S.rs);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const YEAR_HOOKS = [],
  MONTH_HOOKS = [],
  CARDS = [];
const R = n => Math.floor(rnd() * n),
  pick = a => a[R(a.length)],
  chance = p => rnd() < p;
const between = (a, b) => a + R(b - a + 1);
function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = R(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function wpick(items, wf) {
  let t = 0;
  const w = items.map(x => {
    const v = Math.max(0, wf(x));
    t += v;
    return v;
  });
  if (t <= 0) return items[0];
  let r = rnd() * t;
  for (let i = 0; i < items.length; i++) {
    r -= w[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}
function hrand(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/* --- formatting --- */
const money = n => {
  const a = Math.abs(n),
    s = n < 0 ? '-' : '';
  return (
    s +
    '$' +
    (a >= 1e9
      ? (a / 1e9).toFixed(1) + 'B'
      : a >= 1e6
        ? (a / 1e6).toFixed(1) + 'M'
        : a >= 1e4
          ? Math.round(a / 1e3) + 'K'
          : Math.round(a).toLocaleString())
  );
};
const flag = iso => `<span class="fl">${iso || '--'}</span>`;
/* S.younger is the developer's age-down: it moves your age, not the calendar */
const age = () => Math.floor(S.t / 12) - (S.younger || 0),
  year = () => S.y0 + Math.floor(S.t / 12);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dateStr = () => MON[S.t % 12] + ' ' + (S.y0 + Math.floor(S.t / 12));
/* --- state --- */
const STATS = [
  ['I', 'Intellect'],
  ['C', 'Charm'],
  ['P', 'Presence'],
  ['L', 'Luck'],
  ['S', 'Stamina'],
  ['H', 'Health'],
];
function newState(o) {
  const seed = o.seed ?? (Math.random() * 4294967296) | 0;
  const st = {
    v: SAVE_V,
    seed,
    rs: seed | 0,
    id: 'L' + Math.random().toString(36).slice(2, 8),
    y0: 2026,
    t: 0,
    name: o.name,
    gender: o.gender,
    look: o.look,
    looks: o.looks,
    traits: o.traits || [],
    country: o.country,
    loc: o.country,
    lang: {},
    stats: Object.assign({ I: 50, C: 50, P: 50, L: 50, S: 50, H: 70 }, o.stats || {}),
    rep: { pub: 50, pol: 50, und: 0, biz: 50 },
    m: 50,
    fame: 0,
    hap: 60,
    ap: 3,
    cash: 200,
    dirty: 0,
    debt: 0,
    job: 'Child',
    rank: 0,
    edu: 0,
    ppl: {},
    friends: [],
    reqs: [],
    fam: [],
    uid: 1,
    q: [],
    deeds: {},
    cool: {},
    uses: {},
    hand: [],
    log: [],
    news: [],
    inbox: [],
    thoughts: [],
    flags: {},
    undo: 3,
    dead: null,
    ended: false,
    cheat: false,
    perks: [],
    wl: {},
    pres: null,
    court: null,
    lib: {},
  };
  return st;
}
function logAdd(text, cls) {
  S.log.unshift({ t: S.t, x: text, c: cls || '' });
  if (S.log.length > 120) S.log.length = 120;
}
function npcId() {
  return 'n' + S.uid++;
}
/* --- save: local first, cloud shards when claude.ai gives us a db --- */
/* the game was renamed: move anything saved under the old names once, and never overwrite newer data */
function adoptOldKeys() {
  try {
    for (const k of Object.keys(localStorage)) {
      if (!k.startsWith('ll2_')) continue;
      const to = 'civ_' + k.slice(4);
      if (localStorage.getItem(to) === null) localStorage.setItem(to, localStorage.getItem(k));
      localStorage.removeItem(k);
    }
  } catch (e) {
    /* storage full or blocked: the old keys stay where they are */
  }
}
adoptOldKeys();
const MEM = {};
let ACC = (() => {
    try {
      return localStorage.getItem('civ_acc') || 'main';
    } catch (e) {
      return 'main';
    }
  })(),
  UID = null,
  DB = null,
  cloudOK = false,
  cloudMsg = 'Saving on this device.';
const slug = n => {
  const s = String(n).trim().toLowerCase();
  return s ? s.replace(/[^a-z0-9]/g, c => '_' + c.charCodeAt(0).toString(36)).slice(0, 40) : 'main';
};
const KEY = () => 'civ_' + slug(ACC);
let SAVEERR = '',
  cloudBusy = true;
function lsGet(k) {
  if (k in MEM) return MEM[k];
  try {
    return localStorage.getItem(k);
  } catch (e) {
    return null;
  }
}
function lsSet(k, v) {
  try {
    localStorage.setItem(k, v);
    delete MEM[k];
  } catch (e) {
    MEM[k] = v;
    if (!SAVEERR) {
      SAVEERR =
        'This device cannot store the save (storage full or blocked). Progress is lost when the page closes: export it from the Me tab.';
      if (typeof toast === 'function') toast('Could not save to this device');
    }
  }
}
/* cash never stays below 0: a shortfall becomes an overdraft debt record (interest and repayment run yearly in 76_money) */
function settle() {
  // children do not carry debts: the family pays
  if (S && S.cash < 0 && age() < 18) {
    S.cash = 0;
    logAdd('Your family covered what you could not pay.');
  }
  if (S && S.cash < 0) {
    const short = Math.round(-S.cash);
    S.debt = (S.debt || 0) + short;
    S.cash = 0;
    if (short >= 1) {
      const why = 'Bills you could not pay: ' + money(short) + ' added to your debt (now ' + money(S.debt) + ').';
      logAdd(why, 'b');
      if (typeof toast === 'function') toast(why);
    }
  }
}
function save() {
  if (!S) return;
  settle();
  try {
    S.savedAt = Date.now();
    lsSet(KEY(), JSON.stringify(S));
    cloudPush();
  } catch (e) {
    toast('Save failed: ' + e.message);
  }
}
function migrate(o) {
  if (!o) return null;
  if (o.v === SAVE_V) return o;
  if (o.v > SAVE_V) throw new Error('made by a newer version');
  /* v1 (single-file original) -> v2: keep identity, money and standing; the rest regenerates */
  const n = newState({
    name: o.name || 'Player',
    gender: o.gender || 'm',
    look: null,
    looks: 50,
    country: o.country || 'United States',
  });
  n.t = (o.age || 0) * 12;
  n.cash = +o.c || 200;
  n.dirty = +o.d || 0;
  n.m = clamp(+o.m || 50, -100, 100);
  n.job = o.job || 'Child';
  n.rank = +o.rank || 0;
  n.flags.migrated = true;
  return n;
}
function loadSave() {
  let raw = lsGet(KEY());
  if (!raw && ACC === 'main') raw = lsGet('lawlife_save');
  if (!raw) return null;
  try {
    return migrate(JSON.parse(raw));
  } catch (e) {
    lsSet(KEY() + '_bak', raw);
    SAVEERR = 'Your saved life could not be read (' + e.message + '). A backup copy was kept.';
    return null;
  }
}
/* cloud: shards keep each write small (profile/people/inbox) */
const SHARDS = {
  profile: s => ({ ...s, ppl: undefined, inbox: undefined, news: undefined, log: undefined }),
  people: s => s.ppl,
  inbox: s => ({ inbox: s.inbox, news: s.news, log: s.log }),
};
let cloudT = 0;
function cloudPush() {
  if (!DB || !cloudOK) return;
  clearTimeout(cloudT);
  cloudT = setTimeout(cloudWrite, 2000);
}
const cpath = sh => 'data/users/' + UID + '/ll2-' + slug(ACC) + '-' + sh;
async function cloudWrite() {
  if (!DB || !cloudOK || !S) return;
  try {
    for (const sh in SHARDS) await DB.doc(cpath(sh)).set({ d: JSON.stringify(SHARDS[sh](S)), u: S.savedAt || Date.now() });
    cloudMsg = 'Saved to your account.';
  } catch (e) {
    cloudMsg = 'Cloud save failed; using this device.';
  }
}
async function cloudInit() {
  try {
    if (typeof claude === 'undefined') {
      cloudMsg = 'No cloud here (open the page from claude.ai). Saving on this device.';
      return;
    }
    const u = await claude.use('user'),
      d = await claude.use('db');
    if (!u || !d) {
      cloudMsg = 'Cloud saves unavailable. Saving on this device.';
      return;
    }
    UID = await u.id();
    if (!UID) {
      cloudMsg = 'Not signed in; saving on this device.';
      return;
    }
    DB = d;
    const snap = {};
    for (const sh in SHARDS) {
      const s = await DB.doc(cpath(sh)).get();
      if (s.exists) snap[sh] = s.data();
    }
    cloudOK = true;
    cloudMsg = 'Connected to your account.';
    if (snap.profile && !S) {
      const loc = loadSave(),
        cp = JSON.parse(snap.profile.d);
      // a half-written cloud save (one shard failed) must never replace a good local one
      const whole = snap.people && snap.inbox && snap.people.u === snap.profile.u && snap.inbox.u === snap.profile.u;
      if (whole && (!loc || (snap.profile.u || 0) > (loc.savedAt || 0))) {
        const r = Object.assign({}, cp, { ppl: snap.people ? JSON.parse(snap.people.d) : {} });
        if (snap.inbox) Object.assign(r, JSON.parse(snap.inbox.d));
        lsSet(KEY(), JSON.stringify(r));
      }
    }
  } catch (e) {
    cloudMsg = 'Cloud error: ' + ((e && e.message) || e) + '. Saving on this device.';
  } finally {
    cloudBusy = false;
  }
}
addEventListener('visibilitychange', () => {
  if (document.hidden) {
    save();
    cloudWrite();
  }
});
/* --- ui primitives --- */
let lastToast = '';
function toast(t) {
  lastToast = String(t);
  const e = document.createElement('div');
  e.className = 'toast';
  e.textContent = t;
  $('#toastRoot').appendChild(e);
  setTimeout(() => e.remove(), 2400);
}
let _sheetOpen = 0;
/* leaving layers fade out as an inert copy, so closing stays synchronous for callers */
function ghost(els) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const g = document.createElement('div');
  g.className = 'ghost';
  g.setAttribute('aria-hidden', 'true');
  g.inert = true;
  els.forEach(e => g.appendChild(e.cloneNode(true)));
  g.querySelectorAll('[id],[data-a]').forEach(e => {
    e.removeAttribute('id');
    e.removeAttribute('data-a');
  });
  document.body.appendChild(g);
  setTimeout(() => g.remove(), 200);
}
function sheet(html, opt = {}) {
  const r = $('#sheetRoot'),
    inner = (opt.lock ? '' : '<button class="x" data-a="closeSheet" aria-label="Close">×</button>') + html;
  let s = $('.sheet', r);
  /* an open sheet only swaps its content, so it never drops and slides in again between steps */
  if (s) {
    const sc = $('.scrim', r);
    opt.lock ? sc.removeAttribute('data-a') : sc.setAttribute('data-a', 'closeSheet');
    s.innerHTML = `<div class="swap">${inner}</div>`;
  } else {
    r.innerHTML = `<div class="scrim" ${opt.lock ? '' : 'data-a="closeSheet"'}></div><div class="sheet" role="dialog" aria-modal="true" tabindex="-1"><div>${inner}</div></div>`;
    s = $('.sheet', r);
  }
  _sheetOpen = 1;
  s.scrollTop = 0;
  s.focus({ preventScroll: true });
}
function closeSheet() {
  const r = $('#sheetRoot');
  if (r.children.length) ghost([...r.children]);
  r.innerHTML = '';
  _sheetOpen = 0;
}
ACT.closeSheet = () => {
  closeSheet();
  render();
};
const btn = (a, p, label, sub, cls) =>
  `<button class="btn ${cls || ''}" data-a="${a}" data-p="${esc(p ?? '')}">${label}${sub ? `<small>${sub}</small>` : ''}</button>`;
const meter = (v, label, cls) =>
  `<div class="lab"><span>${label}</span><span>${Math.round(v)}</span></div><div class="meter ${cls || ''}"><i style="width:${clamp(v)}%"></i></div>`;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const f = ACT[b.dataset.a];
  if (f) {
    try {
      f(b.dataset.p, b);
    } catch (err) {
      console.error(err);
      toast('Something broke: ' + err.message);
    }
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && _sheetOpen && $('.scrim[data-a]')) ACT.closeSheet();
});
function render() {
  settle();
  const app = $('#app');
  if (!S) {
    VIEW.menu(app);
    return;
  }
  fixLove();
  const c = C(S.loc);
  app.innerHTML = `<div class="top">${avatarHTML(S, 44)}<div class="who"><b>${esc(S.name)}</b><small>${S.at ? flag(C(S.at).iso) + ' In ' + esc(S.at) + ' · from ' + esc(S.loc) : flag(c.iso) + ' ' + esc(S.loc)} · Age ${age()} · ${dateStr()}</small></div><div class="c"><b>${money(S.cash)}</b><small>${S.debt > 0 ? '<span class="bad">Debt ' + money(S.debt) + '</span> · ' : ''}${S.ap} AP</small></div></div>
  <div class="body${app._tab === TAB ? '' : TABS.findIndex(t => t[0] === TAB) < TABS.findIndex(t => t[0] === app._tab) ? ' in-l' : ' in-r'}" id="body"></div>
  <nav class="tabs">${TABS.map(t => `<button class="${TAB === t[0] ? 'on' : ''}" data-a="tab" data-p="${t[0]}"><span class="ic ic${TABS.indexOf(t)}" aria-hidden="true"></span>${t[2]}</button>`).join('')}</nav>`;
  app._tab = TAB;
  (VIEW[TAB] || VIEW.life)($('#body'));
  /* Age up is pinned above the bar so no card can bury it */
  const au = $('#body [data-a="ageUp"]');
  if (au) {
    au.classList.add('ageup');
    $('#body').classList.add('hasage');
    app.appendChild(au);
  }
  /*DEV*/ devMount(); /*ENDDEV*/
}
ACT.tab = t => {
  TAB = t;
  render();
  scrollTo(0, 0);
};

/* looks: RNG at birth, never buyable. It nudges votes, approval, bonding and dating. */
const looksMod = () => (S.looks - 50) / 50; // -1..+1
const LOOKLBL = l =>
  l >= 80 ? 'Striking · life is easier' : l >= 55 ? 'Pleasant' : l >= 30 ? 'Plain' : 'Hard to look at · life is harder';
