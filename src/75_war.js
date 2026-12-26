/* ===== diplomacy, soldiers, multi-round war, occupation; map colours follow relations ===== */
const RELC = { you: '#2b6cb0', ally: '#2f855a', neutral: '#a0aec0', hostile: '#dd6b20', war: '#e53e3e', gone: '#1a1a1a' };
const RELN = { you: 'Yours / occupied', ally: 'Ally', neutral: 'Neutral', hostile: 'Hostile', war: 'At war', gone: 'Erased' };
function W_() {
  if (!S.world) S.world = { rel: {}, army: 0, war: null };
  return S.world;
}
function relOf(n) {
  if (S.world?.gone?.[n]) return 'gone';
  if (n === S.loc) return 'you';
  const w = W_(),
    o = w.rel[n];
  if (o) return o;
  const c = C(n),
    me = C(S.loc),
    r = hrand('rel' + S.seed + n)();
  return c.region === me.region && r < 0.35 && c.corr < 70 ? 'ally' : r > 0.9 ? 'hostile' : 'neutral';
}
const setRel = (n, r) => {
  W_().rel[n] = r;
};
function legendHTML() {
  return `<div class="row sm" style="flex-wrap:wrap;gap:8px;margin-top:6px">${Object.keys(RELC)
    .map(
      k =>
        `<span><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${RELC[k]}"></i> ${RELN[k]}</span>`,
    )
    .join('')}</div>`;
}
const myStrength = () => W_().army * 10 + armsPower() + (S.pres ? S.pres.c.mil : C(S.loc).mil * 15);
const theirStrength = n => {
  const c = C(n);
  return (c.mil * c.mil * 6 + c.gdp * 8 + 10) * ((S.world && S.world.weak && S.world.weak[n]) || 1);
};
function dipButtons(n) {
  if (!S.pres || n === S.loc) return '';
  if (S.world?.gone?.[n]) return '<div class="chip">Erased</div>';
  if (held().includes(n)) return `<div class="mt"><div class="chip">Yours</div>${btn('realm', n, '👑 Rule it')}</div>`;
  const r = relOf(n),
    w = W_();
  let h = '<div class="mt"><h3 class="mut sm">Diplomacy</h3>' + `<div class="chip">${RELN[r]}</div>`;
  if (w.war && w.war.n === n) return h + btn('warMenu', '', '⚔️ War room', 'Round ' + w.war.round) + '</div>';
  if (r !== 'ally') h += btn('dip', n + '|ally', 'Propose an alliance', '1 AP');
  if (r !== 'hostile' && r !== 'war') h += btn('dip', n + '|sanction', 'Impose sanctions', '1 AP · hurts trade');
  h += btn('dip', n + '|aid', 'Send aid ($20,000)', '1 AP · improves ties');
  if (r !== 'war') h += btn('dip', n + '|war', 'Declare war', 'Soldiers needed', 'warn');
  return h + '</div>';
}
ACT.dip = p => {
  const [n, k] = p.split('|'),
    c = C(n),
    pr = S.pres;
  if (!pr || !canTarget(n)) return;
  if (k === 'war') {
    return warStart(n);
  }
  if (S.ap < 1) return toast('No AP');
  S.ap--;
  if (k === 'ally') {
    const p = clamp(
      0.25 +
        S.stats.C / 200 +
        (relOf(n) === 'neutral' ? 0.2 : -0.1) -
        c.corr / 400 +
        ('RFP'.includes(c.gov) ? 0.1 : 0) +
        looksMod() * 0.04,
      0.05,
      0.85,
    );
    if (chance(p)) {
      setRel(n, 'ally');
      fx({ pol: 3, app: 2 });
      logAdd('Alliance signed with ' + n + '.', 'g');
      S.news.unshift({ t: S.t, h: S.name + ' signs alliance with ' + n, k: 'good' });
      toast('Alliance signed');
    } else {
      fx({ pol: -1 });
      toast(n + ' declined');
    }
  }
  if (k === 'sanction') {
    setRel(n, 'hostile');
    fx({ 'c.growth': -1, app: 1, m: -2 });
    S.news.unshift({ t: S.t, h: 'Sanctions imposed on ' + n, k: 'neutral' });
    toast('Sanctions imposed');
  }
  if (k === 'aid') {
    if (treasury() < 20000) {
      S.ap++;
      return toast('The treasury needs ' + money(20000));
    }
    S.pres.tr -= 20000;
    if (relOf(n) === 'hostile') setRel(n, 'neutral');
    else if (chance(0.4)) setRel(n, 'ally');
    fx({ m: 2, pol: 1 });
    toast('Aid delivered');
  }
  save();
  closeSheet();
  render();
};
/* ---- war ---- */
function warStart(n) {
  const w = W_();
  if (S.pres.c.mil < 10 && w.army < 1) {
    toast('You have almost no army. Buy soldiers first.');
  }
  sheet(
    `<h2>⚔️ War on ${esc(n)}</h2><p class="mut sm">Your strength ${Math.round(myStrength())} vs theirs ${Math.round(theirStrength(n))}. Soldiers: ${w.army * 10}K.</p>${mercBtns()}${btn('buySold', '', 'Recruit 10,000 soldiers', money(50000))}${btn('buySold', '5', 'Recruit 50,000 soldiers', money(250000))}${btn('warGo', n, 'Declare war now', 'Irreversible: allies will notice', 'warn')}`,
  );
}
ACT.buySold = u => {
  u = +u || 1;
  const k = u * 50000;
  if (!S.pres || treasury() < k) return toast('The treasury needs ' + money(k));
  S.pres.tr -= k;
  W_().army += u;
  toast(u * 10 + 'K soldiers recruited');
  const t = ($('#sheetRoot h2') || {}).textContent || '';
  W_().war ? warMenu() : warStart(t.replace('⚔️ War on ', ''));
};
ACT.warGo = n => {
  const w = W_();
  if (!canTarget(n)) return;
  if (w.war) {
    toast('You are already at war');
    return warMenu();
  }
  setRel(n, 'war');
  w.war = { n, round: 1, prog: 0, loss: 0 };
  fx({ m: -6, pub: -4, app: -3, pol: 2 });
  S.news.unshift({ t: S.t, h: S.name + ' declares war on ' + n, k: 'bad' });
  logAdd('War declared on ' + n + '.', 'b');
  warMenu();
};
ACT.warMenu = () => warMenu();
function warMenu() {
  const w = W_(),
    g = w.war;
  if (!g) {
    closeSheet();
    return render();
  }
  sheet(`<h2>⚔️ War: ${esc(g.n)}</h2>${meter(50 + g.prog / 2, 'Front line (win at the right edge)', g.prog > 20 ? 'good' : g.prog < -20 ? 'bad' : 'warn')}<div class="sm mut">Round ${g.round} · soldiers ${w.army * 10}K · casualties ${g.loss}K</div>
  ${btn('strike', g.n, '🎯 Strike room', 'missiles and bombs', 'pri')}${btn('warRound', 'atk', 'Attack', 'High risk, high reward')}${btn('warRound', 'def', 'Dig in', 'Fewer losses, slow')}${btn('warRound', 'peace', 'Seek a ceasefire', 'Ends the war now')}${btn('buySold', '', 'Recruit 10,000 soldiers', money(50000))}`);
}
ACT.warRound = k => {
  const w = W_(),
    g = w.war;
  if (!g) return;
  if (k === 'peace') {
    const ok = chance(0.4 + S.stats.C / 250 + (g.prog < 0 ? 0.15 : 0));
    if (ok) {
      setRel(g.n, 'neutral');
      w.war = null;
      fx({ app: 2, m: 2 });
      logAdd('Ceasefire with ' + g.n + '.');
      save();
      closeSheet();
      render();
      return toast('Ceasefire');
    }
    return toast('They refuse');
  }
  const a = myStrength() * (k === 'atk' ? 1.2 : 0.9) * (0.7 + rnd() * 0.6),
    b = theirStrength(g.n) * (k === 'def' ? 1.2 : 1) * (0.7 + rnd() * 0.6);
  const swing = Math.round(((a - b) / Math.max(10, a + b)) * 60 * (k === 'atk' ? 1 : 0.5));
  g.prog = clamp(g.prog + swing, -100, 100);
  const lost = Math.max(0, Math.round(w.army * (k === 'atk' ? 0.18 : 0.08) * (b / (a + b)) * 2));
  w.army = Math.max(0, w.army - lost);
  g.loss += lost * 10;
  if (k === 'atk') killPop(g.n, between(200, 5000));
  g.round++;
  fx({ app: swing > 0 ? 1 : -3, 'c.unrest': lost ? 2 : 0, H: -1 });
  if (g.prog >= 100) return warWin();
  if (g.prog <= -100) return warLose();
  warMenu();
};
function warLose() {
  const g = W_().war;
  W_().war = null;
  setRel(g.n, 'hostile');
  fx({ app: -15, pub: -10, pol: -10, 'c.unrest': 12 });
  logAdd('You lost the war with ' + g.n + '.', 'b');
  S.news.unshift({ t: S.t, h: 'Defeat: ' + S.loc + ' loses war with ' + g.n, k: 'bad' });
  sheet(`<h2>Defeat</h2><p>Your forces collapse. ${esc(g.n)} imposes terms.</p>${btn('closeSheet', '', 'Accept', '', 'pri')}`);
}
function warWin() {
  const g = W_().war;
  W_().war = null;
  logAdd('You won the war with ' + g.n + '.', 'g');
  S.news.unshift({ t: S.t, h: S.loc + ' defeats ' + g.n, k: 'good' });
  sheet(
    `<h2>Victory</h2><p>${esc(g.n)} has lost. What now?</p>${btn('occupy', g.n, 'Military occupation', 'Resources, but resistance and sanctions')}${btn('puppet', g.n, 'Puppet government', 'Less money, far calmer')}${btn('plunder', g.n, 'Strip it and leave', 'One big payout')}${btn('peaceTerms', g.n, 'Peace on your terms', 'Reparations, no occupation')}${btn('closeSheet', '', 'Withdraw')}`,
  );
}
ACT.occupy = n => {
  if (!canTarget(n)) return;
  setRel(n, 'you');
  fx({ app: 3, m: -8, pol: 4, 'c.unrest': 5 });
  S.cash += 50000;
  (S.occ = S.occ || []).push(n);
  later('resist', between(3, 8), { n });
  toast(n + ' occupied');
  const said = worldReacts('occupy', n);
  save();
  render();
  realmSheet(n, '<p class="good">It is yours. Make the rules.</p>' + reactBlock(said));
};
ACT.peaceTerms = n => {
  setRel(n, 'neutral');
  fx({ app: 4, m: 2 });
  S.cash += 30000;
  S.pres.c.debt = clamp(S.pres.c.debt - 4);
  save();
  closeSheet();
  render();
};
CQ.resist = it => {
  const n = it.pl.n;
  /* your own people do not rise against you, and a popular president keeps the rest quiet */
  if (relOf(n) !== 'you' || isHomeland(n) || S.pres?.app >= 60) return;
  return {
    icon: '🔥',
    title: 'Resistance in ' + n,
    group: 'resist',
    who: n,
    many: k => k + ' countries are rebelling',
    body: '<p>Attacks on your garrisons are growing.</p>',
    choices: [
      {
        t: 'Crush it',
        big: 1,
        do: () => {
          fx({ m: -6, pub: -8, 'c.unrest': 4 });
          later('resist', between(4, 10), { n });
          return 'The unrest is put down for now.';
        },
      },
      {
        t: 'Negotiate autonomy',
        do: () => {
          setRel(n, 'neutral');
          fx({ app: 2, m: 2 });
          return 'You withdraw gradually. ' + n + ' is free again.';
        },
      },
    ],
  };
};
