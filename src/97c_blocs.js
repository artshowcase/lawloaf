/* ===== power blocs and ultimatums ===== */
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
      nukeCount() * 0.08 -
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
    `<h2>🌐 World blocs</h2>${note || ''}${b.invasion ? btn('defend', 'army', '🛡️ Send the army', 'NATO is landing', 'pri') + (nukeCount() ? btn('defend', 'nuke', '☢️ Nuke the landing force', 'certain, and unforgivable', 'warn') : '') : ''}${meter(b.threat, 'How afraid the world is of you', b.threat > 60 ? 'bad' : 'warn')}<p class="sm mut">Sanctions: ${['none', 'Tier 1, trade embargo', 'Tier 2, banks cut off', 'Tier 3, assets frozen'][sanctionTier()]}. ${b.timer ? 'NATO counter-invasion in ' + b.timer + ' month(s).' : 'No coalition on the march.'}</p>${nukeCount() ? btn('blackmail', '', '☢️ Nuclear blackmail', 'sanctions lifted for 2 years') : ''}${b.axis ? '<p class="sm good">✔ Your Iron Pact is running.</p>' : btn('axis', '', '⚔️ Found the Sovereign Iron Pact', 'softens sanctions · ' + money(5000000))}${btn('closeSheet', '', 'Close')}`,
  );
}
ACT.blocsOpen = () => S.pres && blocsSheet();
ACT.blackmail = () => {
  if (!S.pres || !nukeCount()) return;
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
      body: '<p>Open the Work tab, then World blocs, to fight them off. Wait, and your generals fight it alone.</p>',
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
ACT.defend = k => {
  if (!S.pres || !blocs().invasion) return;
  const nuke = k === 'nuke' && ORD.find(o => o[3] === 'n' && ordHas(o[0]));
  if (k === 'nuke' && !nuke) return;
  if (nuke) {
    useUp(nuke[0]);
    S.flags.kills = (S.flags.kills || 0) + between(20000, 200000);
    blocs().threat = clamp(blocs().threat + 40);
    fx({ m: -50, pub: -30 });
  }
  const win = !!nuke || chance(clamp(myStrength() / (theirStrength('United States') + 1) + 0.2, 0.2, 0.9));
  resolveDefence(win);
  save();
  render();
  blocsSheet(`<p class="${win ? 'good' : 'bad'}">${win ? 'The landing is thrown back.' : 'They break through.'}</p>`);
  if (nuke) boom('n', 'The landing force is gone');
};
askFirst('defend', k => k === 'nuke' && 'Use a nuclear weapon on the landing force?');
