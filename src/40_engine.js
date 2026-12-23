/* ===== engine: effects, consequence queue, scenes, undo, actions ===== */
const RKEYS = { pub: 'Public', pol: 'Political', und: 'Underworld', biz: 'Business' };
const LBL = {
  fame: 'Fame',
  I: 'Intellect',
  C: 'Charm',
  P: 'Presence',
  L: 'Luck',
  S: 'Stamina',
  H: 'Health',
  m: 'Morality',
  hap: 'Happiness',
  cash: 'Cash',
  dirty: 'Dirty cash',
  pub: 'Public rep',
  pol: 'Political rep',
  und: 'Underworld rep',
  biz: 'Business rep',
  tr: 'Treasury',
};
/* apply an effect bag; returns chips for display. mult scales gains only so repeating farms less */
function fx(e, mult = 1) {
  const out = [];
  if (!e) return out;
  for (const k in e) {
    let v = e[k];
    if (v > 0) v = Math.round(v * mult * 10) / 10;
    let before;
    if (k in S.stats) {
      before = S.stats[k];
      S.stats[k] = clamp(before + v);
    } else if (k in RKEYS) {
      before = S.rep[k];
      S.rep[k] = clamp(before + v);
    } else if (k === 'm') {
      before = S.m;
      S.m = clamp(before + v, -100, 100);
    } else if (k === 'hap') {
      before = S.hap;
      S.hap = clamp(before + v);
    } else if (k === 'fame') {
      before = S.fame || 0;
      S.fame = clamp(before + v);
    } else if (k === 'cash') {
      before = S.cash;
      S.cash += Math.round(v);
    } else if (k === 'tr' && S.pres) {
      before = treasury();
      S.pres.tr = before + Math.round(v);
    } else if (k === 'dirty') {
      before = S.dirty;
      S.dirty = Math.max(0, S.dirty + Math.round(v));
    } else if (k.startsWith('c.') && S.pres) {
      const q = k.slice(2);
      before = S.pres.c[q];
      S.pres.c[q] = clamp((before || 0) + v);
    } else if (k === 'app' && S.pres) {
      before = S.pres.app;
      S.pres.app = clamp(before + v);
    } else if (k === 'noLimit') {
      S.flags.noLimit = 1;
      continue;
    } else if (k === 'emperor' && S.pres) {
      S.flags.emperor = 1;
      S.pres.emp = 1;
      continue;
    } else if (k === 'guard' && S.pres) {
      S.pres.guard = Math.min(3, (S.pres.guard || 0) + v);
      continue;
    } else continue;
    if (v) out.push({ k, v: Math.round(v * 10) / 10 });
  }
  return out;
}
const chips = a =>
  a
    .map(
      c =>
        `<span class="chip ${c.v > 0 ? 'good' : 'bad'}">${c.v > 0 ? '+' : ''}${typeof c.v === 'number' && Math.abs(c.v) >= 1000 ? money(c.v) : c.v} ${LBL[k2(c.k)] || c.k}</span>`,
    )
    .join('');
const k2 = k => (k.startsWith('c.') ? k : k);
/* ---- consequence queue: things set in motion now that land months later ---- */
const CQ = {}; // type -> handler(item) returns scene|null
function later(type, months, payload, p = 1) {
  S.q.push({ id: S.uid++, type, due: S.t + Math.max(1, months), p, pl: payload || {} });
}
function tickQ() {
  MONTH_HOOKS.forEach(h => h());
  const due = S.q.filter(x => x.due <= S.t);
  S.q = S.q.filter(x => x.due > S.t);
  for (const it of shuffle(due)) {
    if (it.p < 1 && !chance(it.p)) continue;
    const h = CQ[it.type];
    if (!h) continue;
    const sc = h(it);
    if (sc) queueScene(sc, { k: 'cq', it });
  }
}
/* scenes are closures, so the save keeps how to rebuild each unanswered one */
function replayPending() {
  const old = S.pend || [];
  S.pend = [];
  SCQ = [];
  CUR = null;
  for (const r of old) {
    if (r.k === 'cq') {
      const sc = CQ[r.it.type] && CQ[r.it.type](r.it);
      if (sc) queueScene(sc, r);
    } else if (r.k === 'ev') {
      const e = EV.find(x => x[2] === r.e);
      if (e) eventScene(e, r.a);
    } else if (r.k === 'elec' && S.pres) presElection();
    else if (r.k === 'scn') {
      if (SK[r.sk]) {
        const sc = sceneAt(r.sk, r.i, r.st);
        queueScene(sc, sc.re0);
      }
    } else if (REDO[r.k]) REDO[r.k]();
  }
}
const REDO = {};
/* ---- scenes: a card with choices; results show before the next scene ---- */
let SCQ = [],
  CUR = null,
  UNDO = null;
function queueScene(sc, re) {
  if (re) {
    sc.re = re;
    (S.pend = S.pend || []).push(re);
  }
  SCQ.push(sc);
  if (!_sheetOpen) nextScene();
}
function nextScene() {
  const sc = SCQ.shift();
  if (!sc) {
    CUR = null;
    closeSheet();
    render();
    return;
  }
  CUR = sc;
  sc.choices = sc.choices || [{ t: 'OK', do: () => '' }];
  const ch = sc.choices;
  sheet(
    `${sc.icon ? `<div style="font-size:34px">${sc.icon}</div>` : ''}<h2>${esc(sc.title)}</h2><div class="mt">${sc.body || ''}</div><div class="mt">${ch.map((c, i) => `<button class="btn ${c.cls || ''}" data-a="sc" data-p="${i}" ${c.off ? 'disabled' : ''}>${esc(c.t)}${c.sub ? `<small>${esc(c.sub)}</small>` : ''}</button>`).join('')}</div>`,
    { lock: true },
  );
}
ACT.sc = i => {
  const c = CUR.choices[+i];
  if (!c) return;
  if (c.big) UNDO = JSON.stringify(S);
  const pi = (S.pend || []).indexOf(CUR.re);
  if (pi >= 0) S.pend.splice(pi, 1);
  let r = c.do ? c.do() : '';
  if (r && typeof r === 'object') {
    const extra = r.next;
    r = r.text;
    if (extra) queueScene(extra, extra.re0);
  }
  save();
  if (S.dead) {
    showDeath();
    return;
  }
  if (!r) {
    nextScene();
    return;
  }
  sheet(
    `<h2>${esc(CUR.title)}</h2><div class="card mt">${r}</div>${c.big && S.undo > 0 && UNDO ? btn('undo', '', '↩ Rewind this decision', S.undo + ' rewind(s) left') : ''}${btn('scNext', '', 'Continue', '', 'pri')}`,
    { lock: true },
  );
};
ACT.scNext = () => nextScene();
ACT.undo = () => {
  if (!UNDO || S.undo < 1 || (S.dead && S.dead.cause)) return;
  const keep = S.undo - 1;
  S = JSON.parse(UNDO);
  S.undo = keep;
  S.flags.rewound = (S.flags.rewound || 0) + 1;
  UNDO = null;
  SCQ = [];
  save();
  toast('Rewound');
  closeSheet();
  render();
  replayPending();
};
/* ---- death: always telegraphed, always readable afterwards ---- */
function die(cause, note) {
  if (S.dead) return;
  UNDO = null;
  S.dead = { cause, note: note || '', age: age(), t: S.t, warned: (S.flags.warn || []).slice(-6) };
  S.ended = true;
  /* one death in ten leaves a way back in another body */
  S.dead.trans = chance(0.1);
  achTick();
  save();
  showDeath();
}
function showDeath() {
  const d = S.dead;
  sheet(
    `<div class="c" style="font-size:40px">🕯️</div><h2 class="c">${esc(S.name)} died at ${d.age}</h2><div class="card mt"><b>${esc(d.cause)}</b><p>${esc(d.note)}</p>${d.warned.length ? `<div class="sm mut">Warnings you got: ${d.warned.map(esc).join(' → ')}</div>` : '<div class="sm mut">There were no warnings. That is a bug if you see this for a murder.</div>'}</div>${summaryHTML()}
  ${d.trans ? btn('transmigrate', '', '🌀 Transmigrate', 'Wake up in a new body', 'pri') : ''}${heirBtns()}${btn('toMenu', '', 'Back to menu', '')}`,
    { lock: true },
  );
}
ACT.toMenu = () => {
  S = null;
  closeSheet();
  render();
};
const warn = t => {
  const w = (S.flags.warn = S.flags.warn || []);
  if (w[w.length - 1] !== t) w.push(t);
  if (w.length > 12) w.shift();
};
/* ---- actions ---- */
const ACTIONS = {};
function defAction(a) {
  ACTIONS[a.id] = a;
}
const uses = id => (S.uses[id] || []).filter(t => S.t - t < 24).length;
const coolLeft = id => {
  const a = ACTIONS[id],
    l = (S.uses[id] || []).slice(-1)[0];
  return l != null && a.cool ? Math.max(0, l + a.cool - S.t) : 0;
};
function skillOf(a) {
  let v = 0,
    w = 0;
  for (const k in a.skill || {}) {
    v += (S.stats[k] ?? 50) * a.skill[k];
    w += a.skill[k];
  }
  return w ? v / w : 50;
}
function oddsOf(a) {
  const q = (skillOf(a) - 50) / 100 + (S.stats.L - 50) / 400,
    rp = Math.min(0.5, uses(a.id) * 0.12),
    adj = { great: 1 + q * 1.4, good: 1 + q * 0.7, mixed: 1, bad: 1 - q * 0.7, disaster: 1 - q * 1.4 };
  return a.outcomes.map(o => ({
    o,
    w: Math.max(0.02, o.w * (adj[o.k] ?? 1) * (o.k === 'bad' || o.k === 'disaster' ? 1 + rp : 1)),
  }));
}
function riskLabel(a) {
  const od = oddsOf(a),
    t = od.reduce((s, x) => s + x.w, 0),
    g = od.filter(x => x.o.k === 'great' || x.o.k === 'good').reduce((s, x) => s + x.w, 0) / t,
    d = od.filter(x => x.o.k === 'disaster').reduce((s, x) => s + x.w, 0) / t;
  return (
    (g > 0.6 ? 'Likely to work' : g > 0.4 ? 'Could go either way' : 'Long shot') +
    (d > 0.12 ? ' · real danger' : d > 0.05 ? ' · some risk' : '')
  );
}
const treasury = () => S.pres.tr ?? (S.pres.tr = 100000);
const purse = a => (a.tr && S.pres ? treasury() : S.cash);
function canDo(a) {
  if (a.when && !a.when()) return 'Not available now';
  if (S.ap < (a.ap ?? 1)) return 'No action points';
  if (a.cash && purse(a) < a.cash) return 'Need ' + money(a.cash) + (a.tr ? ' in the treasury' : '');
  if (coolLeft(a.id)) return 'Again in ' + coolLeft(a.id) + ' mo';
  return '';
}
function runAction(id, ctx) {
  const a = ACTIONS[id],
    why = canDo(a);
  if (why) {
    toast(why);
    return;
  }
  S.ap -= a.ap ?? 1;
  if (a.cash) {
    if (a.tr) S.pres.tr = purse(a) - a.cash;
    else S.cash -= a.cash;
  }
  (S.uses[id] = S.uses[id] || []).push(S.t);
  if (a.months) S.t += a.months;
  const od = oddsOf(a),
    pk = wpick(od, x => x.w).o,
    mult = Math.pow(0.62, uses(id) - 1);
  const eff = fx(pk.fx, mult);
  onAct(a, pk.k);
  for (const d of pk.later || []) later(d[0], d[1], Object.assign({ src: id }, d[2]), d[3]);
  const txt = typeof pk.t === 'function' ? pk.t(ctx) : pk.t;
  if (pk.fn) pk.fn(ctx);
  const cls = { great: 'g', good: 'g', mixed: 'w', bad: 'b', disaster: 'b' }[pk.k];
  logAdd(`${a.name}: ${txt}`, cls);
  const gk = pk.k === 'great' || pk.k === 'good' ? 'good' : pk.k === 'mixed' ? 'neutral' : 'bad';
  S.news.unshift({
    t: S.t,
    h: pk.news
      ? pick(pk.news)
      : (S.pres ? 'President ' : '') +
        S.name +
        ': ' +
        a.name.toLowerCase() +
        (gk === 'good' ? ' pays off' : gk === 'bad' ? ' backfires' : ' draws mixed reviews'),
    k: gk,
  });
  const rc = pickReactor();
  let rx = null;
  if (rc) {
    rc.mood = moodOf(rc);
    rx = speak(rc, gk === 'good' ? 'agree' : gk === 'bad' ? 'warn' : 'greet');
    remember(rc, 'saw you ' + a.name.toLowerCase(), gk === 'good' ? 2 : -2);
  }
  save();
  return { pk, txt, eff, mult, rc, rx };
}
function actResult(r) {
  if (!r) return;
  const m = r.mult < 0.7 ? `<div class="sm warn mt">Repeating this keeps paying less.</div>` : '';
  sheet(
    `<h2>${esc(r.pk.k === 'great' ? 'Excellent' : r.pk.k === 'good' ? 'Worked' : r.pk.k === 'mixed' ? 'Mixed' : r.pk.k === 'bad' ? 'It went badly' : 'Disaster')}</h2><p>${esc(r.txt)}</p><div>${chips(r.eff)}</div>${m}${r.rx ? `<div class="mt sm mut">${esc(r.rc.name)} · ${esc(r.rc.role)}</div>${bubbleHTML(r.rx)}` : ''}${btn('closeSheet', '', 'Continue', '', 'pri')}`,
  );
}
ACT.doAct = id => {
  const r = runAction(id);
  if (r) {
    render();
    actResult(r);
  }
};
function actionCard(a) {
  const why = canDo(a);
  return `<button class="btn" data-a="doAct" data-p="${a.id}" ${why ? 'disabled' : ''}>${esc(a.name)}<small>${why ? esc(why) : esc(riskLabel(a)) + ' · ' + (a.ap ?? 1) + ' AP' + (a.cash ? ' · ' + money(a.cash) : '')}</small></button>`;
}

function pickReactor() {
  const pool = S.pres
    ? S.pres.cab.map(i => S.ppl[i]).filter(n => n && n.alive)
    : Object.values(S.ppl).filter(n => n.alive && n.age >= 16 && n.cat !== 'memorial');
  return pool.length ? pick(pool) : null;
}
