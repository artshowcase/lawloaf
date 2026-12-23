/* ===== asks before money moves: school bills, business takings, market swings ===== */
/* no repeats until a list is used up */
function fresh(key, list) {
  const seen = (S.flags.fr = S.flags.fr || {});
  let left = list.map((_, i) => i).filter(i => !(seen[key] || []).includes(i));
  if (!left.length) {
    seen[key] = [];
    left = list.map((_, i) => i);
  }
  const i = pick(left);
  (seen[key] = seen[key] || []).push(i);
  return list[i];
}
const lines = s => s.trim().split('\n');

/* ---- school: nothing goes on your record without you saying so ---- */
const borrow = n => {
  S.debt = (S.debt || 0) + Math.round(n);
  logAdd('Student loan: +' + money(n) + '. You now owe ' + money(S.debt) + '.', 'w');
};
function schoolBill(cost, refused) {
  cost = Math.round(cost);
  const folks = Object.values(S.ppl).filter(n => n.alive && n.cat === 'parent');
  const sc = {
    icon: '🎓',
    title: 'School bill: ' + money(cost),
    body: `<p>Tuition and living costs for this year. You have ${money(S.cash)} and owe ${money(S.debt || 0)}.</p>${refused ? '<p class="bad">Your parents said no this year.</p>' : ''}`,
    choices: [
      {
        t: 'Pay it myself',
        sub: S.cash < cost ? 'not enough cash' : money(cost),
        off: S.cash < cost,
        do: () => {
          S.cash -= cost;
          return 'Paid. No debt.';
        },
      },
      !refused &&
        folks.length && {
          t: 'Ask my parents',
          sub: 'they might say no',
          do: () => {
            const bond = Math.max(...folks.map(n => n.bond));
            if (!chance(clamp(0.45 + bond / 150, 0.15, 0.95)))
              return { text: '“With what money?”', next: schoolBill(cost, true) };
            folks.forEach(n => (n.bond = clamp(n.bond - 2, -100, 100)));
            return 'They pay it, and will mention it at every dinner.';
          },
        },
      {
        t: 'Take a student loan',
        sub: 'debt +' + money(cost),
        do: () => {
          borrow(cost);
          return 'Borrowed. You owe ' + money(S.debt) + '.';
        },
      },
      {
        t: 'Stop for a year and work',
        sub: 'graduate one year later',
        do: () => {
          const pay_ = between(60, 120) * 100;
          S.flags.gap = (S.flags.gap || 0) + 1;
          earn(pay_);
          return 'You work all year and save ' + money(pay_) + '. School waits.';
        },
      },
    ].filter(Boolean),
  };
  return sc;
}

/* ---- business takings: each business asks what to do with its money ---- */
/* what happened this year|money effect as a share of the takings */
const BIZNEWS = [
  `A customer tipped ${'$'}500 and cried a little.|t500
A regular suggested a spicier sauce. The queue doubled.|0.25
A food vlogger called your stall "illegally good".|0.4
The health inspector found one very confident cockroach.|-0.2
Someone asked for a vegan option. You invented one out of panic.|0.1
It rained for a month. You sold soup to wet people.|0.05
A stray dog became your mascot and doubled the foot traffic.|0.15
A customer suggested bigger cups. They were right, annoyingly.|0.2
The gas tank died mid-rush. Lukewarm was on the menu.|-0.15
A fiesta booked the whole stall for one night.|0.3`,
  `A customer tipped ${'$'}500 for remembering their name.|t500
A regular suggested oat milk. Now there are twelve regulars like them.|0.15
A student has occupied one table since March. One coffee total.|-0.05
A wedding proposal happened by the muffins. Free publicity.|0.2
The espresso machine screamed, then died.|-0.25
A customer suggested a loyalty card. People are weirdly loyal.|0.2
A review said the barista "judged me correctly". Five stars.|0.15
Someone asked for a quiet corner. You built one. It sells.|0.1
A supplier sent decaf by mistake. There was nearly a riot.|-0.2
A film crew used your café for a breakup scene.|0.3`,
  `A grateful client tipped ${'$'}5,000 and a ham.|t5000
A client suggested flat fees. They actually signed more.|0.2
You won a case on a comma. Phones will not stop.|0.35
An intern filed the lunch order with the court.|-0.1
A client paid in coins out of spite.|-0.05
A billboard with your face went up. People honk.|0.15
A client suggested evening hours. Night crimes, night money.|0.2
The photocopier ate an original contract.|-0.25
A big company put you on retainer.|0.4
A client fired you by interpretive dance.|-0.15`,
  `A happy user tipped ${'$'}2,000 through a button nobody remembers adding.|t2000
Users suggested dark mode. Sales jumped, somehow.|0.2
A famous person used your app by accident.|0.5
The server caught fire in a very literal way.|-0.3
A customer found a bug that printed money. You fixed it, sadly.|-0.05
Someone suggested removing half the buttons. Genius.|0.2
Your demo crashed in front of investors.|-0.25
A school bought five hundred licences.|0.35
The intern pushed on a Friday.|-0.2
You pivoted to something with "AI" in it. They clapped.|0.25`,
  `A buyer tipped the night shift ${'$'}3,000 for a rush order.|t3000
A worker suggested moving one table. Output jumped.|0.15
An export deal landed on your desk.|0.35
A forklift met a wall. They did not get along.|-0.2
A customer suggested greener packaging. It paid off.|0.15
The conveyor belt started going backwards.|-0.25
A rival factory shut for a month. You took their orders.|0.3
A goose got into the warehouse and won.|-0.1
Workers found a way to waste less.|0.2
A shipment went to the wrong continent.|-0.15`,
].map(s => lines(s).map(l => l.split('|')));
function takingsScene(i) {
  const b = (X().biz || [])[i];
  if (!b || !b.pot) return null;
  const pot = b.pot,
    name = BIZ[b.t][0];
  const settleUp = (mine, mood, dirty, text) => {
    if (!b.pot) return '';
    b.pot = 0;
    if (dirty) {
      S.dirty = (S.dirty || 0) + mine;
      S.flags.dirtyEver = 1;
    } else earn(mine);
    b.morale = clamp((b.morale ?? 50) + mood);
    save();
    return text + ' You get ' + money(mine) + '.';
  };
  return {
    icon: '🏪',
    title: name + ' takings: ' + money(pot),
    body: `<p>${esc(b.news || 'A normal year.')}</p><div class="sm mut">Sales ${money(b.sales || 0)} · tips ${money(b.tips || 0)} · staff mood ${b.morale ?? 50}/100</div>`,
    choices: [
      {
        t: 'Pay staff fairly',
        sub: 'you keep 70%',
        do: () => settleUp(Math.round(pot * 0.7), 15, 0, 'Everyone gets their share.'),
      },
      {
        t: 'Cash out everything',
        sub: 'staff get nothing extra',
        cls: 'warn',
        do: () => {
          fx({ pub: -3, m: -4 });
          return settleUp(pot, -25, 0, 'The staff watch you leave with the bag.');
        },
      },
      {
        t: 'Cook the books',
        sub: 'illegal: 115% as dirty money',
        cls: 'warn',
        do: () => {
          fx({ und: 5, m: -10 });
          crime();
          return settleUp(Math.round(pot * 1.15), -10, 1, 'Two sets of books. One is fiction.');
        },
      },
    ],
  };
}
ACT.takings = i => {
  const sc = takingsScene(+i);
  if (sc) queueScene(sc);
};
/* called once a year for a business that made money */
function bizYear(b, i, profit) {
  const [text, eff] = fresh('biz' + b.t, BIZNEWS[b.t]),
    tips = eff[0] === 't' ? +eff.slice(1) : 0,
    morale = b.morale ?? 50;
  /* a happy team earns more, a cheated one less */
  b.sales = Math.round(profit * (1 + (tips ? 0 : +eff)) * (0.85 + morale / 330));
  b.tips = tips;
  b.news = text;
  b.pot = (b.pot || 0) + b.sales + tips;
  if (morale < 20 && b.staff > 1 && chance(0.5)) {
    b.staff--;
    b.news += ' Also, someone quit and took the good stapler.';
  }
  const sc = takingsScene(i);
  if (sc) queueScene(sc);
}

/* ---- market: big moves are reported, and you decide ---- */
const WINTALK = lines(`
Boss. BOSS. Look at your screen. You beautiful gambler.
I would like to take credit. I will not be stopped from taking credit.
Green. So green. It looks like a golf course in here.
You won big. Please do not let it go to your head, it is already crowded.
That position went up like it owed you money.
Congratulations, you accidentally look like a genius.`);
const CRASHTALK = lines(`
Crisis. It is falling like a dropped wedding cake.
So. Remember your money? Some of it would like to say goodbye.
I am calm. This is my calm voice. SELL OR HOLD, QUICKLY.
The chart is pointing at the floor and the floor is pointing at the basement.
Bad news, served warm: it is crashing.
Everyone is panicking. I brought you a chair for your panic.`);
function marketWatch() {
  if (!S || S.ended || age() < 16 || !S.flags.mk) return;
  const m = MK(),
    base = (S.flags.tb = S.flags.tb || {});
  for (const k in base) if (!m.hold[k]) delete base[k];
  for (const k in m.hold) {
    const h = m.hold[k],
      p = pxOf(k);
    if (!base[k]) {
      base[k] = h.avg;
      continue;
    }
    const move = ((p - base[k]) / base[k]) * (h.q < 0 ? -1 : 1),
      value = Math.abs(h.q * p);
    if (value < 100 || (move < 0.25 && move > -0.2)) continue;
    base[k] = p;
    const gain = (p - h.avg) * h.q,
      up = move > 0,
      who = netWorth() >= 1e5 ? 'Your advisor' : 'Your trading app',
      close = () => {
        const now = MK().hold[k];
        if (!now) return 'Already sold.';
        const px = pxOf(k),
          result = (px - now.avg) * now.q;
        tradeAt(k, now.q > 0 ? 'sell' : 'cover', Math.abs(now.q) * px * 1.0001, px);
        save();
        return `Sold. ${result >= 0 ? 'Profit' : 'Loss'} ${money(Math.abs(result))}, in your investment account.`;
      };
    logAdd(`${k} ${up ? 'surged: you are winning' : 'crashed: you are losing'} (${money(gain)}).`, up ? 'g' : 'b');
    queueScene({
      icon: up ? '📈' : '📉',
      title: up ? 'You won big on ' + k : 'Crisis in ' + k,
      body: `<p><b>${who}:</b> ${esc(fresh(up ? 'win' : 'crash', up ? WINTALK : CRASHTALK))}</p><p class="${gain >= 0 ? 'good' : 'bad'}">${gain >= 0 ? 'Profit' : 'Loss'} so far: ${money(Math.abs(gain))}</p>`,
      choices: up
        ? [
            { t: 'Take the profit', do: close },
            { t: 'Let it ride', do: () => 'You keep it. Bold.' },
          ]
        : [
            { t: 'Sell now', do: close },
            { t: 'Marinate it (hold)', do: () => 'You sit on it and stare. It stays in your portfolio.' },
          ],
    });
    break; /* one call a month is enough */
  }
}
MONTH_HOOKS.push(marketWatch);
