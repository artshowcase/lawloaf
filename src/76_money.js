/* ===== extras: science, books, inner thoughts, and the Money & real life entry card ===== */
const X = () => S.flags.x || (S.flags.x = { inv: [], pets: [], books: 0, sci: 0 });
const gauss = () => (rnd() + rnd() + rnd() - 1.5) * 2;
const GM = [0.25, 0.45, 1, 1.7, 2.6, 3.5];
defAction({
  id: 'experiment',
  name: 'Run an experiment',
  cat: 'work',
  when: () => age() >= 18 && S.stats.I >= 45,
  ap: 1,
  cash: 500,
  skill: { I: 0.8, L: 0.2 },
  outcomes: [
    {
      k: 'great',
      w: 10,
      t: 'A real breakthrough. A journal wants it.',
      fx: { I: 3, pub: 4, cash: 3000 },
      fn: () => {
        X().sci++;
        later('patent', 6, {}, 1);
      },
    },
    { k: 'good', w: 30, t: 'Solid, publishable data.', fx: { I: 2, pub: 1 }, fn: () => X().sci++ },
    { k: 'mixed', w: 35, t: 'Inconclusive. Back to the bench.', fx: { I: 1 } },
    { k: 'bad', w: 18, t: 'A contaminated sample ruins the run.', fx: { cash: -500, hap: -2 } },
    { k: 'disaster', w: 7, t: 'A lab accident leaves you hurt.', fx: { H: -5, hap: -4 } },
  ],
});
CQ.patent = () => {
  earn(8000 * (1 + X().sci / 4));
  logAdd('A patent from your lab earns licensing money.', 'g');
};
defAction({
  id: 'readbook',
  name: 'Read a book',
  cat: 'good',
  when: () => age() >= 8,
  ap: 1,
  cash: 20,
  skill: { I: 1 },
  outcomes: [
    { k: 'good', w: 70, t: 'You learn something that sticks.', fx: { I: 2, hap: 1 }, fn: () => X().books++ },
    { k: 'mixed', w: 30, t: 'A pleasant afternoon.', fx: { hap: 2 }, fn: () => X().books++ },
  ],
});
defAction({
  id: 'writebook',
  name: 'Write a book',
  cat: 'work',
  when: () => age() >= 18 && X().books >= 3,
  ap: 2,
  cool: 18,
  skill: { I: 0.5, C: 0.5 },
  outcomes: [
    {
      k: 'great',
      w: 8,
      t: 'A bestseller.',
      fx: { pub: 8, cash: 5000, hap: 5, fame: 6 },
      later: [['royalty', 12, { a: 12000 }, 1]],
    },
    {
      k: 'good',
      w: 32,
      t: 'It sells respectably.',
      fx: { pub: 3, cash: 1000, fame: 2 },
      later: [['royalty', 12, { a: 3000 }, 1]],
    },
    { k: 'mixed', w: 40, t: 'A small press runs a few copies.', fx: { pub: 1 }, later: [['royalty', 12, { a: 400 }, 1]] },
    { k: 'bad', w: 20, t: 'Critics ignore it.', fx: { hap: -3 } },
  ],
});
CQ.royalty = it => {
  earn(it.pl.a);
  logAdd('Book royalties: ' + money(it.pl.a), 'g');
};
const THOUGHT = {
  US: ['Rent again.', 'Everyone is hustling.'],
  PH: ['Is it going to rain? Jeepney or Grab?', 'Family first.'],
  JP: ['Last train is at midnight.', 'Do not be a bother to others.'],
  DE: ['Is the paperwork in order?'],
  BR: ['Traffic again. At least there is the beach.'],
  NG: ['NEPA took the light again.'],
  IN: ['Chai first, then the world.'],
  FR: ['The strike is on, so no metro.'],
  RU: ['Cold again. Tea.'],
  EG: ['Hot. Shade, then tea.'],
};
const THGEN = [
  ['Prices keep climbing.', 'Tomorrow might be better.'],
  ['Work and bills.', 'Is it enough?'],
  ['Life is comfortable. Is it meaningful?', 'Who really runs this place?'],
  ['Something is changing.'],
];
CARDS.push(() => {
  const c = C(S.loc);
  return ` ${age() >= 16 ? `<div class="card"><h3>Money and real life</h3><div class="sm mut">Market, bank, assets, love, health and court.</div>${btn('hub', 'market', 'Open', wealthTier() !== '—' ? wealthTier() : '')}</div>` : ''}
 <div class="card"><h3>Life extras</h3>${['experiment', 'readbook', 'writebook', 'insider']
   .map(i => ACTIONS[i])
   .filter(a => a && (!a.when || a.when()))
   .map(actionCard)
   .join('')}</div>`;
});
