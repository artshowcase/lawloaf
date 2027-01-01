/* ===== weapons: a licensed shop with a signed contract, a black market without one, and fights where they count ===== */
/* id, name, legal price (0 = not sold legally), age, fight strength, is a gun */
const WEAPONS = [
  ['spray', 'Pepper spray', 25, 18, 0.15, 0],
  ['bat', 'Baseball bat', 40, 18, 0.2, 0],
  ['stun', 'Stun gun', 120, 18, 0.28, 0],
  ['knife', 'Combat knife', 90, 18, 0.25, 0],
  ['pistol', 'Handgun', 900, 21, 0.42, 1],
  ['shotgun', 'Shotgun', 1400, 21, 0.48, 1],
  ['rifle', 'Assault rifle', 0, 21, 0.58, 1],
  ['gold', 'Golden pistol', 0, 21, 0.52, 1],
];
const BLACK_PRICE = { spray: 40, bat: 60, stun: 260, knife: 180, pistol: 2200, shotgun: 3500, rifle: 9000, gold: 60000 };
const arms = () => (X().arms = X().arms || []);
const armOf = id => WEAPONS.find(a => a[0] === id);
const bestArm = () => [...arms()].sort((a, b) => armOf(b.id)[4] - armOf(a.id)[4])[0];
const armCost = (id, black) => cost(black ? BLACK_PRICE[id] : armOf(id)[2]);
const legalBlock = a =>
  age() < a[3] ? `Age ${a[3]}+` : !papers().id ? 'Needs national ID' : a[5] && S.flags.served ? 'No criminal record allowed' : '';
function armsSheet(black, note = '') {
  sheet(`<h2>🔪 ${black ? 'Black market' : 'Licensed weapon shop'}</h2>${note}<p class="sm mut">${black ? 'Cash, no names, no papers. Deals can go wrong, and carrying these is a crime.' : 'National ID and a signed contract for every sale.'}</p>
  ${WEAPONS.filter(a => black || a[2])
    .map(a => {
      const no = black ? (age() < a[3] ? `Age ${a[3]}+` : '') : legalBlock(a);
      return `<button class="btn ${black ? 'warn' : ''}" data-a="${black ? 'wpBlack' : 'wpContract'}" data-p="${a[0]}" ${no ? 'disabled' : ''}>${a[1]}<small>${no || money(armCost(a[0], black))}</small></button>`;
    })
    .join(
      '',
    )}${btn(black ? 'wpShop' : 'wpMarket', '', black ? 'Go to the licensed shop' : 'Find the black market')}${btn('closeSheet', '', 'Leave')}`);
}
ACT.wpShop = () => (inside() ? toast('Not from a cell') : age() < 18 ? toast('Adults only') : armsSheet(false));
ACT.wpMarket = () => (inside() ? toast('Not from a cell') : age() < 18 ? toast('Adults only') : armsSheet(true));
ACT.wpContract = id => {
  const a = armOf(id);
  if (!a || !a[2] || legalBlock(a) || inside()) return;
  sheet(`<div class="paper"><h2>Purchase contract</h2><p>I, <b>${esc(S.name)}</b> (${papers().id.no}), buy one <b>${a[1]}</b> for <b>${money(armCost(id))}</b>.</p>
  <ul><li>It is registered to my name.</li><li>I use it only to defend myself or others.</li><li>A prison sentence means I hand it over.</li></ul>
  <label for="sigpad">Sign with your finger</label><canvas id="sigpad" width="600" height="180"></canvas>
  <div class="grid">${btn('sigClear', '', 'Clear')}${btn('wpSign', id, 'Sign and buy', '', 'pri')}</div>${btn('closeSheet', '', 'Do not sign')}</div>`);
  sigPad();
};
ACT.wpSign = id => {
  const a = armOf(id);
  if (!$('#sigpad') || !a || !a[2] || legalBlock(a) || inside()) return;
  if (SIGNED < 8) return toast('Sign the paper first');
  if (arms().some(w => w.id === id && w.legal)) return toast('You already own one');
  if (!pay(armCost(id))) return;
  SIGNED = 0;
  arms().push({ id, legal: 1 });
  logAdd(`You bought a ${a[1].toLowerCase()} with a signed contract.`);
  save();
  closeSheet();
  armsSheet(false, `<p class="good">The ${a[1]} is registered to you.</p>`);
};
ACT.wpBlack = id => {
  const a = armOf(id);
  if (!a || inside() || age() < a[3]) return;
  if (arms().some(w => w.id === id)) return toast('You already own one');
  if (!pay(armCost(id, true), true)) return;
  let note = `<p class="good">A bag changes hands. The ${a[1]} is yours.</p>`;
  const r = rnd();
  if (r < 0.08) note = `<p class="bad">The seller runs with your money.</p>`;
  else {
    arms().push({ id, legal: 0 });
    fx({ und: 5 });
    if (r > 0.92) {
      X().arms = arms().filter(w => w.legal);
      note = `<p class="bad">It was a police sting.</p>` + charge(between(6, 30));
    }
  }
  save();
  render();
  armsSheet(true, note);
};
/* after using one: a registered weapon in self-defence is fine, an unregistered one is not */
function armAfter(w, fired) {
  if (!w.legal && chance(fired ? 0.65 : 0.3))
    return '<p class="bad">Police trace the unregistered weapon to you.</p>' + charge(between(fired ? 24 : 6, fired ? 60 : 18));
  return fired && chance(0.1) ? '<p class="bad">The court questions your self-defence.</p>' + charge(between(12, 36)) : '';
}
/* one fight, whoever started it. lose() is told how much it hurt */
function armChoices(enemy, done) {
  const w = bestArm();
  if (!w) return [];
  const a = armOf(w.id),
    out = [
      {
        t: `Use your ${a[1].toLowerCase()}`,
        sub: w.legal ? 'registered to you' : 'unregistered',
        big: 1,
        do: () => {
          const won = chance(Math.min(0.95, 0.35 + a[4] + S.stats.S / 400));
          return (
            done(
              won ? 0 : 25,
              won
                ? `${enemy} sees the ${a[1].toLowerCase()} and backs off.`
                : `You fight with the ${a[1].toLowerCase()}, and you are hurt before it ends.`,
            ) + armAfter(w, false)
          );
        },
      },
    ];
  if (a[5])
    out.push({
      t: 'Fire',
      sub: 'someone may die',
      cls: 'warn',
      do: () => {
        const hit = chance(0.55 + a[4] / 2);
        if (!hit) return done(30, `You fire and miss. ${enemy} gets to you before running.`) + armAfter(w, true);
        fx({ m: -12, hap: -15 });
        return done(0, `You fire. ${enemy} does not get up.`, true) + armAfter(w, true);
      },
    });
  return out;
}
function hurtBy(n, why) {
  fx({ H: -n, hap: -6 });
  if (S.stats.H <= 0) die('Murdered', why);
}
const armAttack = CQ.hmAttack;
CQ.hmAttack = it => {
  const sc = armAttack(it),
    n = sc && S.ppl[it.pl.id];
  if (!n) return sc;
  sc.choices.unshift(
    ...armChoices(esc(n.first), (hurt, text, killed) => {
      if (hurt) hurtBy(hurt, `${n.name} attacked you.`);
      if (killed) {
        n.alive = false;
        S.flags.kills = (S.flags.kills || 0) + 1;
      } else addFoe(n.name, 'tried to kill you');
      logAdd(`${n.name} tried to kill you. ${text}`, 'b');
      return `<p>${text}</p>`;
    }),
  );
  return sc;
};
/* strangers in the dark */
function muggerScene() {
  const done = (hurt, text, killed) => {
    if (hurt) hurtBy(hurt, 'A mugger.');
    if (killed) S.flags.kills = (S.flags.kills || 0) + 1;
    logAdd('A mugger stopped you. ' + text, 'b');
    return `<p>${text}</p>`;
  };
  return {
    icon: '🔪',
    title: 'Someone blocks your way',
    body: '<p>A quiet street. A stranger with a blade wants your wallet.</p>',
    choices: [
      ...armChoices('The mugger', done),
      {
        t: 'Hand it over',
        do: () => ((S.cash -= Math.round(Math.max(0, S.cash) * 0.03)), done(0, 'You give up the wallet and walk away.')),
      },
      {
        t: 'Fight with your hands',
        sub: 'your Stamina decides',
        do: () =>
          chance(0.2 + S.stats.S / 170)
            ? done(6, 'You knock the blade away and they run.')
            : done(30, 'You are cut and left on the pavement.'),
      },
    ],
  };
}
YEAR_HOOKS.unshift(a => {
  if (NPCE.auto && a >= 18 && !inside() && chance(0.07)) queueScene(muggerScene());
});
/* your gang fights for ground; what you carry counts */
ACT.ugWar = () => {
  const g = gang();
  if (!g || inside() || S.ap < 1) return toast('No AP left this year');
  S.ap--;
  const w = bestArm(),
    odds = clamp(0.25 + g.n / 60 + (w ? armOf(w.id)[4] / 2 : 0), 0.1, 0.9);
  let m;
  if (chance(odds)) {
    const got = cost(2000) * Math.min(20, g.n);
    S.dirty = (S.dirty || 0) + got;
    gangFame(12);
    m = `${g.name} takes the block. ${money(got)} comes in.`;
  } else {
    g.n = Math.max(1, g.n - between(1, 3));
    hurtBy(between(10, 25), 'A turf war.');
    m = 'They were ready for you. You lose people and blood.';
  }
  fx({ und: 8, m: -6 });
  const after = w ? armAfter(w, false) : '';
  save();
  render();
  if (!S.ended) sheet(`<h2>Turf war</h2><p>${esc(m)}</p>${after}${btn('closeSheet', '', 'Done')}`);
};
const armGang = gangCard;
gangCard = () =>
  armGang().replace(
    /<input id="gangName"/,
    gang() && !inside()
      ? btn('ugWar', '', 'Turf war', '1 AP · your weapon counts', 'warn') + '<input id="gangName"'
      : '<input id="gangName"',
  );
/* prison takes them all */
const armJail = jail;
jail = mo => {
  const out = armJail(mo);
  if (inside()) X().arms = [];
  return out;
};
const armFinds = findsHTML;
findsHTML = () =>
  `${armFinds()}<h3>Weapons</h3>${
    arms()
      .map(
        w =>
          `<div class="card"><div class="rowx"><span>${armOf(w.id)[1]}</span><b class="${w.legal ? 'good' : 'bad'}">${w.legal ? 'registered' : 'unregistered'}</b></div></div>`,
      )
      .join('') || '<p class="mut sm">None.</p>'
  }`;
const armLife = VIEW.life;
VIEW.life = el => {
  armLife(el);
  if (age() >= 18 && !inside())
    el.insertAdjacentHTML(
      'beforeend',
      `<div class="card"><h3>Protection</h3>${btn('wpShop', '', '🔪 Weapon shop', 'legal, ID and contract')}${btn('wpMarket', '', 'Black market', 'no papers, real risk', 'warn')}</div>`,
    );
};
