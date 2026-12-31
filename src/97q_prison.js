/* ===== prison that means it, a court you can stall, guards with a price, and money left to marinate ===== */
/* inside, only these work: moving around the screens, time, talk, chess, saving, and the cell itself */
const JAIL_OK =
  /^(ach|adm|age|cheat|closeSheet|cell|ch[A-Z]|chess$|chat$|npcChat|npcSend|mindDo|cr[A-Z]|newLife|toMenu|tab$|hub|sc$|scNext|scnPick|set[A-Z]|sigClear|exp|imp|heir$|transmigrate|dev|socialOpen|pr(Letter|Visit)|playersOpen|yes$|one$|cont$|invOut|invLock|company$|grudges)/;
/* what a smuggled phone adds: your money */
const PHONE_OK = /^(bk|mk|inv|co[A-Z]|company|ordBuy|coinBuy|swipe|lv)/;
const hasPhone = () => S.flags.phone === age();
const jailBlocks = a => !!S && !S.ended && inside() && !JAIL_OK.test(a) && !(hasPhone() && PHONE_OK.test(a));
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest?.('[data-a]');
    if (!b || !jailBlocks(b.dataset.a)) return;
    e.stopPropagation();
    e.preventDefault();
    toast('You are in prison. That has to wait.');
  },
  true,
);
const jailMindAct = mindAct;
mindAct = function (p, d) {
  return inside() && ['meet', 'go', 'ride', 'live', 'intro', 'manage', 'backco'].includes(d?.type) ? null : jailMindAct(p, d);
};

const monthsLeft = () => Math.max(0, S.flags.inside - S.t);
const bail = () => Math.max(cost(5000), monthsLeft() * cost(1500));
PRISON.splice(
  PRISON.findIndex(x => x[0] === 'escape'),
  1,
  ['soft', 'Bribe a guard', 'better food, maybe months off'],
  ['phone', 'Smuggle in a phone', 'run your money this year'],
  ['buyout', 'Buy your release', 'walk out today'],
);
const cellPrice = k => (k === 'soft' ? cost(1000) : k === 'phone' ? cost(3000) : bail());
prisonCard = () =>
  `<div class="card"><h3>Prison</h3><div class="sm">${monthsLeft()} months left. Cash ${money(S.cash)}.${hasPhone() ? ' You have a phone this year.' : ''}</div>${PRISON.map(x => btn('cell', x[0], x[1], ['soft', 'phone', 'buyout'].includes(x[0]) ? money(cellPrice(x[0])) + ' · ' + x[2] : x[2])).join('')}</div>`;
const cellBase = ACT.cell;
ACT.cell = k => {
  if (!['soft', 'phone', 'buyout'].includes(k)) return cellBase(k);
  if (!inside()) return;
  if (k === 'phone' && hasPhone()) return toast('You already have one');
  if (!pay(cellPrice(k), true)) return;
  let m;
  if (k === 'buyout') {
    S.flags.inside = 0;
    fx({ und: 6, m: -5 });
    m = 'Money changes hands, a gate is left open on paper, and you walk out free.';
  } else if (chance(0.1)) {
    S.flags.inside += 6;
    m = 'The wrong guard was watching. Six more months.';
  } else if (k === 'phone') {
    S.flags.phone = age();
    m = 'A phone, wrapped in a sock. Your bank and markets are open this year.';
  } else {
    fx({ H: 4, hap: 8, und: 2 });
    const off = chance(0.4) ? Math.min(3, monthsLeft()) : 0;
    S.flags.inside -= off;
    m = 'Hot food and a quiet cell.' + (off ? ` The guard loses ${off} months of paperwork.` : '');
  }
  if (S.flags.inside <= S.t) S.flags.inside = 0;
  logAdd(m);
  toast(m);
  save();
  render();
};
const jailLife = VIEW.life;
VIEW.life = el => {
  jailLife(el);
  if (inside() && !el.querySelector('[data-a="cell"]')) el.insertAdjacentHTML('afterbegin', prisonCard());
};

/* ---------- charged is not the same as sentenced ---------- */
const convict = mo => jail(mo + monthsLeft());
const charge = mo => (later('hearing', 1, { mo, d: 0 }), '<div>You are charged. You stay free until the hearing.</div>');
const LAWYERS = [
  ['A decent lawyer', 5000, 0.25],
  ['A top lawyer', 20000, 0.45],
  ['A legendary legal team', 100000, 0.65],
];
function hearingScene(pl) {
  const base = 0.15 + S.stats.I / 300 + (S.flags.barPassed ? 0.15 : 0),
    end = (win, how) => (win ? (bump('selfWin'), how + ' Not guilty.') : how + ' Guilty.' + convict(pl.mo));
  const wait = cost(500) * (pl.d + 1);
  return {
    icon: '⚖️',
    title: 'Your hearing',
    body: `<p>You face up to <b>${pl.mo} months</b>. Cash ${money(S.cash)}.</p><p class="mut sm">Delayed ${pl.d} of 4 times. Stall, earn, then hire who you can afford.</p>`,
    choices: [
      {
        t: 'Delay the hearing 6 months',
        sub: money(wait),
        off: pl.d >= 4 || S.cash < wait,
        do: () => (pay(wait), later('hearing', 6, { mo: pl.mo, d: pl.d + 1 }), 'The court grants a delay. Use the time.'),
      },
      ...LAWYERS.map(([t, price, add]) => ({
        t,
        sub: money(cost(price)),
        off: S.cash < cost(price),
        do: () => (pay(cost(price)), end(chance(clamp(base + add, 0.1, 0.92)), 'Your counsel argues all morning.')),
      })),
      {
        t: 'Bribe the judge',
        sub: money(cost(50000)),
        off: S.cash + (S.dirty || 0) < cost(50000),
        do: () => (
          pay(cost(50000), true),
          fx({ und: 6, m: -8 }),
          chance(0.75) ? 'The file is quietly closed.' : 'The judge reports the envelope.' + convict(pl.mo + 12)
        ),
      },
      {
        t: 'Defend yourself',
        sub: 'your Intellect decides',
        do: () => end(chance(clamp(base + S.stats.I / 400, 0.1, 0.8)), 'You speak for yourself.'),
      },
      { t: 'Plead guilty', sub: 'half the time', do: () => convict(Math.ceil(pl.mo / 2)) },
    ],
  };
}
CQ.hearing = it => hearingScene(it.pl);
CQ.charged = () => (inside() ? null : (bump('arrests'), hearingScene({ mo: between(6, 30), d: 0 })));

/* ---------- leave the money in: you say how many years, and investment alerts stay quiet ---------- */
const marBox = () =>
  '<label class="sm">Years to let it marinate <input class="marY" type="number" inputmode="numeric" min="1" max="60" value="10" style="width:5em"></label>';
/* several pop-ups can share one sheet, so read the box on the card that was tapped */
let marTyped = 0;
const marSc = ACT.sc;
ACT.sc = p => {
  const b = document.querySelector(`#sheetRoot [data-a="sc"][data-p="${p}"]`);
  marTyped = +(b?.closest('.card') || $('#sheetRoot'))?.querySelector('.marY')?.value || 0;
  marSc(p);
};
const marYears = () => clamp(Math.floor(marTyped || +$('.marY')?.value) || 10, 1, 60);
const marGrow = (amt, yrs) => Math.round(amt * Math.min(5, 1.07 ** yrs));
const quiet = () => (X().quiet || 0) - age();
function marinate(yrs) {
  X().quiet = age() + yrs;
  if (X().hired) X().hired.lock = X().quiet;
  /* market alerts already waiting are answered by this too */
  SCQ = SCQ.filter(sc => !sc.inv);
  save();
}
const jailReturn = CQ.investorReturn;
CQ.investorReturn = it => {
  const n = S.ppl[it.pl.who],
    wait = quiet(),
    again = (yrs, amt) => later('investorReturn', yrs * 12, { who: n.id, amt });
  const sc = jailReturn(it);
  if (!sc) return sc;
  if (wait > 0) return (again(wait, marGrow(it.pl.amt, wait)), null);
  sc.body += marBox();
  sc.choices.push({
    t: 'Let it marinate',
    sub: 'No investment pop-ups until then. You owe more later.',
    do: () => {
      const y = marYears();
      marinate(y);
      again(y, marGrow(it.pl.amt, y));
      return `${esc(n.first)} agrees to wait ${y} years.`;
    },
  });
  return sc;
};
const jailScam = CQ.scam;
CQ.scam = it => {
  if (quiet() > 0) return null;
  const sc = jailScam(it);
  if (!sc) return sc;
  sc.body += marBox();
  sc.choices.push({
    t: 'Refuse, and no more offers for that long',
    do: () => (marinate(marYears()), 'Word gets round. Nobody will try you for a while.'),
  });
  return sc;
};
ACT.invLock = () => {
  const h = X().hired;
  if (!h) return;
  marTyped = 0;
  marinate(marYears());
  hr();
};
