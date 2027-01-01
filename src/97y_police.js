/* ===== the police career: patrol to chief, honest or crooked ===== */
const POLICE_RANKS = [
  ['Police officer', 38000, 0],
  ['Police sergeant', 52000, 20],
  ['Police detective', 70000, 45],
  ['Police captain', 98000, 80],
  ['Police chief', 160000, 130],
];
const cop = () => X().cop;
const onForce = () => !!cop() && POLICE_RANKS.some(r => r[0] === S.job);
/* what happens, then three ways to handle it */
const CALLS = [
  [
    'A shopkeeper says a teenager took bread and ran.',
    'Talk to the family',
    'Arrest the kid',
    'Take the shopkeeper’s “thank you” money',
  ],
  [
    'You pull over a senator’s son for speeding, drunk.',
    'Book him like anyone else',
    'Drag him out of the car',
    'Let him go for cash',
  ],
  [
    'A loud fight behind a bar, one man is bleeding.',
    'Call medics and separate them',
    'Swing the baton',
    'Walk off with a dropped wallet',
  ],
  ['A gang offers you an envelope to miss a delivery.', 'Report it and set a trap', 'Raid them right now', 'Take the envelope'],
  ['An old woman cannot find her way home.', 'Walk her home', 'Leave her at the station desk', 'Accept her jewellery as thanks'],
  ['A protest blocks the main road.', 'Talk with the organisers', 'Break it up by force', 'Charge vendors to let them stay'],
  ['You find stolen goods in a suspect’s garage.', 'Log every item', 'Beat a confession out of him', 'Keep the best items'],
];
function joinBlock() {
  if (inside() || S.pres) return 'Not now';
  if (age() < 18 || age() > 45) return 'Ages 18 to 45';
  if (S.flags.served) return 'No criminal record allowed';
  if (S.stats.H < 50) return 'Needs Health 50';
  return '';
}
ACT.plJoin = () => {
  if (joinBlock() || onForce()) return toast(joinBlock() || 'You already serve');
  const c = (X().cop = cop() || { lv: 0, merit: 0, dirt: 0 });
  S.job = POLICE_RANKS[c.lv][0];
  logAdd('You joined the police.', 'g');
  save();
  render();
};
ACT.plQuit = () => {
  if (!onForce()) return;
  S.job = 'Unemployed';
  save();
  render();
};
ACT.plDuty = () => {
  if (!onForce() || inside()) return;
  if (S.ap < 1) return toast('No AP left this year');
  S.ap--;
  const i = between(0, CALLS.length - 1);
  save();
  render();
  sheet(`<h2>🚓 On duty</h2><p>${CALLS[i][0]}</p>${[1, 2, 3].map(n => btn('plAct', i + '|' + n, CALLS[i][n])).join('')}`, {
    lock: 1,
  });
};
function promote() {
  const c = cop(),
    next = POLICE_RANKS[c.lv + 1];
  if (!next || c.merit < next[2]) return '';
  c.lv++;
  S.job = next[0];
  logAdd(`Promoted: ${next[0]}.`, 'g');
  return ` You are promoted to ${next[0]}.`;
}
ACT.plAct = v => {
  const [i, way] = String(v).split('|').map(Number);
  if (!onForce() || !CALLS[i] || !CALLS[i][way]) return;
  const c = cop();
  let m;
  if (way === 1) {
    c.merit += between(6, 11);
    fx({ m: 5, pub: 3 });
    m = 'By the book. It goes in your file.';
  } else if (way === 2) {
    const bad = chance(0.35);
    c.merit = Math.max(0, c.merit + (bad ? -8 : 9));
    fx({ m: -5, pub: bad ? -8 : -1, fame: bad ? 4 : 0 });
    m = bad ? 'Someone filmed it. The force is not happy.' : 'Rough, but the sergeant calls it results.';
  } else {
    const got = Math.round(between(300, 1500) * (1 + c.lv) * econ());
    S.dirty = (S.dirty || 0) + got;
    c.dirt++;
    fx({ m: -8, und: 4 });
    m = `You pocket ${money(got)}.`;
    if (chance(Math.min(0.5, c.dirt * 0.06))) {
      delete X().cop;
      S.job = 'Unemployed';
      m = 'Internal affairs was watching. Your badge is gone.' + charge(between(12, 36));
    }
  }
  if (cop()) m += promote();
  save();
  render();
  closeSheet();
  sheet(`<h2>🚓 Shift over</h2><p>${m}</p>${btn('closeSheet', '', 'Done')}`);
};
YEAR_HOOKS.unshift(() => {
  if (onForce() && !inside()) earn(Math.round(POLICE_RANKS[cop().lv][1] * econ()));
});
/* a prison term ends the career */
const copJail = jail;
jail = mo => {
  const out = copJail(mo);
  /* only a term that really starts costs you the badge */
  if (inside()) delete X().cop;
  return out;
};
const copWork = VIEW.work;
VIEW.work = el => {
  copWork(el);
  if (S.pres || age() < 16 || inside()) return;
  let body;
  if (onForce()) {
    const c = cop(),
      next = POLICE_RANKS[c.lv + 1];
    body = `<div class="sm mut">${POLICE_RANKS[c.lv][0]} · ${money(POLICE_RANKS[c.lv][1] * econ())} a year</div>${next ? meter((c.merit / next[2]) * 100, 'Toward ' + next[0]) : '<p class="sm good">Top of the force.</p>'}${btn('plDuty', '', 'Go on duty', '1 AP', 'pri')}${btn('plQuit', '', 'Hand in your badge')}`;
  } else body = btn('plJoin', '', '🚓 Join the police', joinBlock() || 'patrol to chief');
  el.insertAdjacentHTML('beforeend', `<div class="card"><h3>Police</h3>${body}</div>`);
};
