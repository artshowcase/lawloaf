/* ===== power blocs, ultimatums, and the three-lane battlefield ===== */
const morale = n => Math.round(30 + hrand('mor' + n)() * 60);
const sanctionTier = () => {
  const b = blocs();
  if (b.lifted > S.t) return 0;
  const t = S.flags.kills ? 3 : held().length >= 3 ? 2 : held().length ? 1 : 0;
  return Math.max(0, t - (b.axis ? 1 : 0));
};
const protectedNato = n => NATO.includes(n) && n !== S.loc && !blocs().veto[n];
function warCard(n) {
  if (!S.pres || !canTarget(n)) return '';
  return `<div class="card mt"><div class="chip">${blocOf(n)}</div><p class="sm mut">Strength ${Math.round(theirStrength(n))} (yours ${Math.round(myStrength())}) · morale ${morale(n)} · ${GDPT[C(n).gdp]}${C(n).mil >= 5 ? ' · nuclear armed' : ''}</p>${btn('ultimatum', n, '📜 Demand surrender', '1 AP')}${btn('subvert', n, '🕵️ Covert regime change', 'halves their defence · 1 AP · ' + money(200000))}${protectedNato(n) ? btn('veto', n, '🤝 Bribe an ally to veto NATO', money(1000000)) : ''}${btn('blocsOpen', '', '🌐 World blocs')}</div>`;
}
ACT.ultimatum = n => {
  if (!S.pres || !canTarget(n)) return;
  if (S.ap < 1) return toast('No action points left');
  S.ap--;
  const b = blocs(),
    fear =
      (myStrength() / (theirStrength(n) + 1)) * 0.35 +
      b.threat / 300 +
      (S.flags.kills ? 0.3 : 0) +
      arsenal().n * 0.08 -
      (morale(n) - 50) / 200;
  if (!protectedNato(n) && chance(clamp(fear, 0.02, 0.9))) {
    publish(n + ' surrenders to ' + S.name + ' without a shot', 'world', 'bad');
    ACT.puppet(n);
  } else {
    setRel(n, 'hostile');
    b.threat = clamp(b.threat + 8);
    save();
    closeSheet();
    render();
    toast(protectedNato(n) ? 'NATO stands behind them. Rejected.' : n + ' refuses and mobilizes');
  }
};
ACT.subvert = n => {
  if (!S.pres || !canTarget(n)) return;
  if (S.ap < 1 || treasury() < 200000) return toast(S.ap < 1 ? 'No action points left' : 'The treasury needs ' + money(200000));
  S.ap--;
  S.pres.tr -= 200000;
  const ok = chance(0.55);
  if (ok) weakness()[n] = (weakness()[n] || 1) * 0.5;
  else {
    setRel(n, 'hostile');
    blocs().threat = clamp(blocs().threat + 10);
  }
  save();
  countrySheet(n);
  toast(ok ? 'Civil war breaks out' : 'Your agents were caught');
};
ACT.veto = n => {
  if (!S.pres || !protectedNato(n)) return;
  if (!pay(1000000)) return toast('You need ' + money(1000000));
  const ok = chance(0.7);
  if (ok) blocs().veto[n] = 1;
  save();
  countrySheet(n);
  toast(ok ? 'The veto is bought' : 'They took the money and voted anyway');
};
/* after a victory or a surrender */
ACT.puppet = n => {
  if (!canTarget(n)) return;
  ACT.occupy(n);
  const r = realm(n);
  r.rules = ['gov'];
  r.un = 10;
  save();
  realmSheet(n, '<p class="good">A friendly government takes the oath. Quiet and obedient.</p>');
};
ACT.plunder = n => {
  if (!canTarget(n) || !S.pres) return;
  S.pres.tr = treasury() + C(n).gdp * 400000;
  setRel(n, 'neutral');
  blocs().threat = clamp(blocs().threat + 8);
  logAdd('You stripped ' + n + ' and left.', 'b');
  save();
  closeSheet();
  render();
};
function blocsSheet(note) {
  const b = blocs();
  sheet(
    `<h2>🌐 World blocs</h2>${note || ''}${b.invasion ? btn('defend', '', '🛡️ Command the defence', 'NATO is landing', 'pri') : ''}${meter(b.threat, 'How afraid the world is of you', b.threat > 60 ? 'bad' : 'warn')}<p class="sm mut">Sanctions: ${['none', 'Tier 1, trade embargo', 'Tier 2, banks cut off', 'Tier 3, assets frozen'][sanctionTier()]}. ${b.timer ? 'NATO counter-invasion in ' + b.timer + ' month(s).' : 'No coalition on the march.'}</p>${arsenal().n ? btn('blackmail', '', '☢️ Nuclear blackmail', 'sanctions lifted for 2 years') : ''}${b.axis ? '<p class="sm good">✔ Your Iron Pact is running.</p>' : btn('axis', '', '⚔️ Found the Sovereign Iron Pact', 'softens sanctions · ' + money(5000000))}${btn('closeSheet', '', 'Close')}`,
  );
}
ACT.blocsOpen = () => S.pres && blocsSheet();
ACT.blackmail = () => {
  if (!S.pres || !arsenal().n) return;
  const b = blocs();
  b.lifted = S.t + 24;
  b.timer = 0;
  delete b.invasion;
  b.threat = clamp(b.threat + 20);
  publish(S.name + ' threatens the world into lifting sanctions', 'world', 'bad');
  save();
  blocsSheet('<p>They fold. Nobody will forget it.</p>');
};
ACT.axis = () => {
  if (!S.pres || blocs().axis) return;
  if (treasury() < 5000000) return toast('The treasury needs ' + money(5000000));
  S.pres.tr -= 5000000;
  blocs().axis = 1;
  save();
  blocsSheet();
};
askFirst('blackmail', () => 'Threaten the world with your warheads?');
MONTH_HOOKS.push(() => {
  if (!S.pres) return;
  const b = blocs(),
    t = sanctionTier();
  b.threat = clamp(b.threat - 1);
  if (t) S.pres.tr = Math.round(treasury() * (1 - [0, 0.01, 0.03, 0.05][t]));
  if (t >= 2) fx({ app: -1 });
  if (t === 3 && !b.froze) {
    b.froze = 1;
    S.dirty = Math.round((S.dirty || 0) * 0.25);
    logAdd('Your hidden accounts are frozen.', 'b');
  }
  if (b.threat > 40) for (const n of held()) realm(n).un = clamp(realm(n).un + 1);
  if (b.threat > 70 && chance(0.05)) queueScene(tripScene(TRIPS[4]));
  if (b.invasion) {
    /* ignored for a month: the generals fight it without you */
    resolveDefence(chance(clamp(myStrength() / (theirStrength('United States') + 1), 0.15, 0.85)));
  }
  if (b.timer && --b.timer === 0) {
    b.invasion = held()[0] || S.loc;
    queueScene({
      icon: '🚨',
      title: 'NATO forces are landing',
      body: '<p>Open the Work tab, then World blocs, to command the defence. Wait, and your generals fight it alone.</p>',
      choices: [{ t: 'Understood', do: () => 'The war room is waiting.' }],
    });
  }
});
function resolveDefence(win) {
  blocs().timer = 0;
  delete blocs().invasion;
  if (win) {
    fx({ app: 8, pol: 5 });
    publish(S.name + ' throws back a NATO invasion', 'world', 'bad');
    return;
  }
  const n = held()[0];
  if (n) {
    setRel(n, 'neutral');
    S.occ = S.occ.filter(x => x !== n);
    delete realms()[n];
  }
  fx({ app: -20, pol: -10 });
  publish('NATO drives ' + S.name + ' out' + (n ? ' of ' + n : ''), 'world', 'bad');
}
ACT.defend = () => {
  if (!S.pres || !blocs().invasion) return;
  if (BT && !BT.over && BT.defend) return battleSheet();
  startBattle(blocs().invasion, 1);
};

/* ---- the battlefield: tap a unit card, then a lane. tap your own squad, then another lane to move it ---- */
/* [name, CP, hit points, damage a second, speed, icon] */
const UNITS = {
  inf: ['Infantry', 2, 30, 6, 8, '🪖'],
  tank: ['Tanks', 4, 95, 10, 4, '🛡️'],
  drone: ['Drones', 3, 22, 13, 10, '🛸'],
  spec: ['Special forces', 5, 28, 11, 9, '🥷'],
};
let BT = null;
function startBattle(n, defend) {
  const power = clamp((theirStrength(n) / Math.max(10, myStrength())) * (NATO.includes(n) || defend ? 1.3 : 1), 0.5, 1.8),
    nato = defend || protectedNato(n);
  BT = {
    n,
    defend: defend ? 1 : 0,
    power: nato ? Math.min(2, power * 1.3) : power,
    nato,
    cp: 5,
    ecp: 3,
    hq: 200,
    base: 150,
    tower: [80, 80, 80],
    units: [],
    id: 1,
    pick: 'inf',
    move: 0,
    missiles: 3,
    time: 0,
    over: 0,
  };
  if (nato && !defend && !blocs().timer) blocs().timer = 5;
  battleSheet();
}
ACT.battle = n => {
  if (!S.pres) return;
  if (BT && !BT.over && BT.n === n) return battleSheet();
  const g = W_().war;
  if (g && g.n === n) startBattle(n);
};
function addUnit(side, k, lane) {
  const u = UNITS[k];
  BT.units.push({ id: BT.id++, side, k, lane, y: side > 0 ? 92 : 10, hp: u[2] });
}
function battleSheet() {
  sheet(
    `<div id="btl"><b>${BT.defend ? 'Defend against' : 'Invasion of'} ${esc(BT.n)}</b><p class="sm">👥 ${esc(BT.n)}: ${popTag(BT.n)}</p><p class="sm mut" id="btSay" role="status">${BT.nato ? 'NATO reinforcements are here. ' : ''}Pick a squad, then a lane.</p><div class="bthp"><span>Their HQ <b id="btHq"></b></span><span>Your base <b id="btBase"></b></span></div><div class="btfield">${['West', 'Centre', 'East'].map((l, i) => `<div class="btlane" data-a="btLane" data-p="${i}" role="button" tabindex="0" aria-label="${l} lane"><i class="bttower" id="btT${i}"></i><small>${l}</small></div>`).join('')}</div><div class="btcp"><i id="btCp"></i><b id="btCpN"></b></div><div class="btcards">${Object.entries(
      UNITS,
    )
      .map(
        ([k, u]) =>
          `<button data-a="btPick" data-p="${k}" aria-label="${u[0]}, ${u[1]} command points">${u[5]}<small>${u[0]} ${u[1]}</small></button>`,
      )
      .join(
        '',
      )}<button data-a="btPick" data-p="missile" aria-label="Missile, 6 command points">🚀<small>Missile 6</small></button>${arsenal().n ? '<button data-a="btPick" data-p="nuke" aria-label="Nuclear warhead, 10 command points">☢️<small>Nuke 10</small></button>' : ''}</div></div>`,
  );
  $('.btfield').onkeydown = e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('btlane')) {
      e.preventDefault();
      ACT.btLane(e.target.dataset.p);
    }
  };
  btPaint();
}
function btPaint() {
  if (!BT || !$('#btl')) return;
  $('#btHq').textContent = Math.max(0, Math.round(BT.hq));
  $('#btBase').textContent = Math.max(0, Math.round(BT.base));
  $('#btCp').style.width = BT.cp * 10 + '%';
  $('#btCpN').textContent = Math.floor(BT.cp) + ' CP';
  BT.tower.forEach((hp, i) => ($('#btT' + i).textContent = hp > 0 ? '🏰 ' + Math.round(hp) : '💥'));
  for (const b of document.querySelectorAll('.btcards button')) b.classList.toggle('on', b.dataset.p === BT.pick);
  const lanes = document.querySelectorAll('.btlane'),
    seen = new Set();
  for (const u of BT.units) {
    seen.add('u' + u.id);
    let e = document.getElementById('u' + u.id);
    if (!e) {
      e = document.createElement('button');
      e.id = 'u' + u.id;
      e.dataset.a = 'btUnit';
      e.dataset.p = u.id;
      e.textContent = UNITS[u.k][5];
      e.setAttribute('aria-label', (u.side > 0 ? 'your ' : 'enemy ') + UNITS[u.k][0]);
    }
    e.className = 'btu ' + (u.side > 0 ? 'me' : 'foe') + (BT.move === u.id ? ' on' : '');
    e.style.top = u.y + '%';
    if (e.parentNode !== lanes[u.lane]) lanes[u.lane].appendChild(e);
  }
  for (const e of document.querySelectorAll('.btu')) if (!seen.has(e.id)) e.remove();
}
function btEnd(win) {
  const t = BT;
  BT.over = 1;
  if (t.defend) {
    resolveDefence(win);
    save();
    return sheet(`<h2>${win ? 'You held the line' : 'The line broke'}</h2>${btn('closeSheet', '', 'Done', '', 'pri')}`);
  }
  if (!W_().war || W_().war.n !== t.n) return closeSheet();
  if (win) {
    blocs().threat = clamp(blocs().threat + 15);
    warWin();
  } else warLose();
  save();
}
function btTick(dt) {
  const t = BT;
  if (!t || t.over) return;
  t.time += dt;
  t.cp = Math.min(10, t.cp + dt / 1.5);
  t.ecp = Math.min(10, t.ecp + (dt / 1.8) * t.power);
  const k = pick(['inf', 'inf', 'tank', 'drone']);
  if (t.ecp >= UNITS[k][1] + 1) {
    t.ecp -= UNITS[k][1];
    addUnit(-1, k, between(0, 2));
  }
  for (const u of t.units) {
    const d = UNITS[u.k],
      foe = t.units.find(o => o.side !== u.side && o.lane === u.lane && o.hp > 0 && Math.abs(o.y - u.y) < 9);
    if (foe) foe.hp -= d[3] * dt * (u.k === 'drone' && foe.k !== 'drone' ? 1.5 : 1);
    else if (u.side > 0 && u.k !== 'spec' && u.y <= 24 && t.tower[u.lane] > 0) {
      t.tower[u.lane] -= d[3] * dt;
      u.hp -= 6 * dt;
    } else if (u.side > 0 && u.y <= 8) t.hq -= d[3] * dt;
    else if (u.side < 0 && u.y >= 90) t.base -= d[3] * dt;
    else u.y = clamp(u.y - u.side * d[4] * dt, 6, 92);
  }
  t.units = t.units.filter(u => u.hp > 0);
  if (t.hq <= 0) return btEnd(true);
  if (t.base <= 0) return btEnd(false);
  if (t.time >= 150) return btEnd(t.hq / 200 < t.base / 150);
}
const btSay = s => {
  const e = $('#btSay');
  if (e) e.textContent = s;
};
ACT.btPick = k => {
  if (!BT) return;
  BT.pick = k;
  BT.move = 0;
  BT.armed = 0;
  btPaint();
};
ACT.btUnit = id => {
  const u = BT && BT.units.find(u => u.id === +id);
  if (!u) return;
  if (u.side < 0 || BT.pick === 'missile' || BT.pick === 'nuke') return ACT.btLane(u.lane);
  BT.move = u.id;
  btSay('Now tap the lane next to them (1 CP).');
  btPaint();
};
ACT.btLane = i => {
  const t = BT;
  if (!t || t.over) return;
  i = +i;
  const mover = t.units.find(u => u.id === t.move);
  if (mover) {
    if (Math.abs(mover.lane - i) !== 1 || t.cp < 1) return btSay('Pick the next lane over, with 1 CP ready.');
    t.cp -= 1;
    mover.lane = i;
    t.move = 0;
    return btPaint();
  }
  t.move = 0;
  const k = t.pick;
  if (k === 'missile') {
    if (t.cp < 6 || !t.missiles) return btSay(t.missiles ? 'Missiles need 6 CP.' : 'No missiles left.');
    t.cp -= 6;
    t.missiles--;
    if (t.nato && chance(0.35)) return btSay('Intercepted!');
    t.units = t.units.filter(u => u.side > 0 || u.lane !== i);
    t.tower[i] -= 60;
    t.hq -= 25;
    const lost = killPop(t.n, between(1000, 30000));
    fx({ m: -3, pub: -1 });
    btSay(`Direct hit. ${lost.toLocaleString('en-US')} people are gone.`);
  } else if (k === 'nuke') {
    if (t.cp < 10 || !arsenal().n) return btSay('A warhead needs 10 CP.');
    if (!t.armed) {
      t.armed = 1;
      return btSay('Armed. Tap a lane again to launch. The world will never forgive it.');
    }
    return ACT.btNuke();
  } else {
    if (!UNITS[k] || t.cp < UNITS[k][1]) return btSay('Not enough CP yet.');
    t.cp -= UNITS[k][1];
    addUnit(1, k, i);
  }
  if (t.hq <= 0) return btEnd(true);
  btPaint();
};
ACT.btNuke = () => {
  const t = BT;
  if (!t || t.over || t.cp < 10 || !arsenal().n) return;
  arsenal().n--;
  t.cp = 0;
  t.units = t.units.filter(u => u.side > 0);
  t.tower = [0, 0, 0];
  t.hq -= 170;
  S.flags.kills = (S.flags.kills || 0) + killPop(t.n, between(20000, 500000));
  (W_().irr = W_().irr || {})[t.n] = S.t + 120;
  blocs().threat = clamp(blocs().threat + 40);
  fx({ m: -60, pub: -35, pol: -25, und: 20 });
  publish(S.name + ' drops a nuclear warhead on ' + t.n, 'world', 'bad');
  btSay('A white flash. The line is gone.');
  save();
  if (t.hq <= 0) return btEnd(true);
  btPaint();
};
/* time only passes while the battlefield is on screen */
setInterval(() => {
  if (!S || !BT || BT.over || document.hidden || !_sheetOpen || !$('#btl')) return;
  btTick(0.25);
  btPaint();
}, 250);
