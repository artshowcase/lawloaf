/* ===== brands, all renamed: a mall, phones with full spec sheets, and people who ask if you have the new one ===== */
/* phone makers: brand, series, chip family, price of the base model */
const PHONES = [
  ['Mansung', 'Galaxi S', 'Smapdragon', 800],
  ['Pear', 'pPhone', 'Pear Bionik', 900],
  ['Xiaomei', 'Mi', 'Smapdragon', 500],
  ['Oppa', 'Find X', 'Mediatik Dimensy', 450],
  ['Vivy', 'V', 'Mediatik Dimensy', 400],
  ['Huawey', 'Pura', 'Kirim', 700],
  ['Moogle', 'Pixie', 'Moogle Tensor', 750],
  ['OneMinus', 'OneMinus ', 'Smapdragon', 600],
  ['Realyou', 'GT', 'Smapdragon', 350],
  ['Infinyx', 'Note', 'Mediatik Helia', 200],
  ['Tekno', 'Camon', 'Mediatik Helia', 180],
  ['Sonny', 'Xperia ', 'Smapdragon', 850],
];
/* everything else: category, what you buy, price, minimum age, brands */
const SHOPS = {
  Cars: [
    'car',
    30000,
    18,
    'Toyoda|Hondo|Fjord|Teslo|BMV|Mercedez-Bents|Ferrara|Lamborgini|Porche|Nissun|Hyunday|Kio|Mitsubushi|Suzuky|Bugati|Rolls-Boyce',
  ],
  Motorbikes: ['motorbike', 5000, 18, 'Yamaho|Kawasuki|Ducatti|Harley-Davidsun|KTN|Vespo'],
  Computers: ['laptop', 1100, 10, 'Del|HPP|Lenovvo|Acre|Asoos|MSY|Razor|Microsaft'],
  Gaming: ['console', 500, 6, 'PlayStashun|Xbocks|Nintendu|Steem Deck|Nvideo|Logitek'],
  Clothes: ['outfit', 90, 6, 'Nikke|Adidos|Pumma|Uniqlow|Zora|H&N|Levy’s|Under Armor|New Balanse|Converze|Vanz|Bench Mark'],
  Luxury: ['piece', 3500, 16, 'Guchi|Louis Vutton|Chanal|Prado|Hermez|Dyor|Versachi|Balenciago|Rolox|Omegga|Cartiay|Supremo'],
  Food: [
    'meal',
    9,
    6,
    'McRonald’s|Jollyfee|Burger Kong|KFD|Starbacks|Dunkan Donuts|Pizza Hat|Subwei|Dominoe’s|Chowqueen|Mang Inihaw|Greenwitch',
  ],
  Snacks: ['snack', 3, 6, 'Koka-Cola|Pepsy|Spryte|Red Bool|Nescafay|Nestlay|Oreyo|KitKit|Layz|Pringels|Snickerz|M&N’s'],
  Apps: [
    'year of membership',
    120,
    13,
    'Youtub Premium|Netflex|Spotifi|Dizzney+|Amazone Prime|Instagran Blue|TikTak Coins|Facebuk Verified|Goggle One|ChatPGT',
  ],
  Home: ['set', 400, 16, 'IKEO|Dysan|LG-ee|Panasonik|Philipps|Boss-e|JBLL|Canyon Camera|Nikkon|GoBro|Legu|Barbee'],
};
const phoneGen = () => Math.max(1, year() - 2017);
/* three models of this year's line from one maker, with the sheet a shop would print */
function phonesOf(i) {
  const [brand, series, chip, base] = PHONES[i],
    g = phoneGen(),
    no = brand === 'Pear' ? year() - 2009 : year() - 2000,
    h = npceHash(brand + year());
  return [
    ['Lite', 0.6, 0],
    ['', 1, 1],
    [' Ultra', 1.5, 2],
  ].map(([suffix, mult, t]) => ({
    brand,
    y: year(),
    name: `${brand} ${series}${no}${suffix === 'Lite' ? ' Lite' : suffix}`,
    price: Math.max(50, Math.round((base * mult * econ()) / 10) * 10),
    specs: [
      [
        'Chip',
        brand === 'Pear'
          ? `${chip} P${g + 10}${t === 2 ? ' Pro' : ''}`
          : `${chip} ${[6, 8, 9][t]} Gen ${Math.max(1, year() - 2021)}`,
      ],
      ['Memory', `${[6, 12, 16][t]} GB RAM`],
      ['Storage', ['128 GB', '256 GB', '1 TB'][t]],
      ['Screen', `${['6.1', '6.4', '6.9'][t]}" ${t ? 'AMOLED' : 'LCD'}, ${[90, 120, 144][t]} Hz`],
      ['Camera', `${[50, 108, 200][t]} MP main, ${[8, 12, 50][t]} MP front`],
      ['Battery', `${4000 + t * 500 + (h % 5) * 100} mAh, ${[25, 45, 100][t]} W charging`],
    ],
  }));
}
const goods = () => (X().goods = X().goods || []);
const myPhone = () => X().myPhone;
let mallTab = 'Phones',
  mallMaker = 0;
function mallSheet(note = '') {
  const tab = (a, p, label, on) =>
    `<button class="btn" style="margin:0" aria-pressed="${!!on}" data-a="${a}" data-p="${p}">${on ? '✓ ' : ''}${esc(label)}</button>`;
  let body;
  if (mallTab === 'Phones')
    body = `<h3>Maker</h3><div class="grid">${PHONES.map((p, i) => tab('brMaker', i, p[0], i === mallMaker)).join('')}</div>
    <p class="sm mut">${myPhone() ? 'Your phone: ' + esc(myPhone().name) : 'You have no phone of your own yet.'}</p>
    ${phonesOf(mallMaker)
      .map(
        (m, t) =>
          `<div class="card"><h3>${esc(m.name)}</h3><div class="sm mut">${m.y} model</div>${m.specs.map(([k, v]) => `<div class="rowx"><span>${k}</span><b>${esc(v)}</b></div>`).join('')}${btn('brPhone', t, 'Buy', money(m.price))}</div>`,
      )
      .join('')}`;
  else {
    const [what, price, , list] = SHOPS[mallTab];
    body = `<div class="grid">${list
      .split('|')
      .map(
        (b, i) =>
          `<button class="btn" style="margin:0" data-a="brBuy" data-p="${i}">${esc(b)}<small>${what} · ${money(Math.max(1, Math.round(price * econ())))}</small></button>`,
      )
      .join('')}</div>`;
  }
  sheet(
    `<h2>🏬 The Mall</h2>${note}<div class="grid">${['Phones', ...Object.keys(SHOPS)].map(k => tab('brTab', k, k, k === mallTab)).join('')}</div>${body}${btn('closeSheet', '', 'Leave')}`,
  );
}
ACT.brMall = () => (inside() ? toast('Not from a cell') : mallSheet());
ACT.brTab = k => {
  if (k !== 'Phones' && !SHOPS[k]) return;
  mallTab = k;
  mallSheet();
};
ACT.brMaker = i => {
  if (!PHONES[+i]) return;
  mallMaker = +i;
  mallSheet();
};
ACT.brPhone = t => {
  const m = phonesOf(mallMaker)[+t];
  if (!m || inside()) return;
  if (age() < 10) return toast('Ask again when you are older');
  if (myPhone()?.name === m.name) return toast('You already have that one');
  if (!pay(m.price)) return;
  X().myPhone = m;
  fx({ hap: 5 + +t * 3, fame: +t === 2 ? 1 : 0 });
  logAdd('You bought the ' + m.name + '.', 'g');
  save();
  render();
  mallSheet(`<p class="good">The ${esc(m.name)} is yours.</p>`);
};
ACT.brBuy = i => {
  const s = SHOPS[mallTab],
    brand = s?.[3].split('|')[+i];
  if (!brand || inside()) return;
  const [what, base, min] = s;
  if (age() < min) return toast('Ask again when you are older');
  const used = X().brM || (X().brM = {});
  if (used[brand] === S.t) return toast('You just bought from them');
  if (!pay(Math.max(1, Math.round(base * econ())))) return;
  used[brand] = S.t;
  const eaten = mallTab === 'Food' || mallTab === 'Snacks';
  if (!eaten) goods().push({ b: brand, w: what, y: year() });
  if (goods().length > 200) goods().shift();
  fx({ hap: eaten ? 2 : 4, fame: mallTab === 'Luxury' ? 1 : 0 });
  save();
  render();
  mallSheet(`<p class="good">${esc(brand)}: ${eaten ? 'that hit the spot' : 'added to your inventory'}.</p>`);
};
const brandFinds = findsHTML;
findsHTML = () =>
  `${brandFinds()}<h3>Your things</h3>${
    myPhone()
      ? `<div class="card"><b>📞 ${esc(myPhone().name)}</b><div class="sm mut">${myPhone()
          .specs.map(s => esc(s[1]))
          .join(' · ')}</div></div>`
      : ''
  }${
    goods()
      .map(g => `<div class="card"><div class="rowx"><span>${esc(g.b)}</span><b>${g.y} ${g.w}</b></div></div>`)
      .join('') || (myPhone() ? '' : '<p class="mut sm">Nothing bought yet. Try the Mall.</p>')
  }`;
const brandLife = VIEW.life;
VIEW.life = el => {
  brandLife(el);
  if (age() >= 6 && !inside())
    el.insertAdjacentHTML(
      'beforeend',
      `<div class="card"><h3>Shopping</h3>${btn('brMall', '', '🏬 The Mall', 'phones, cars, clothes, food and more')}</div>`,
    );
};

/* ---------- people care which brand you carry ---------- */
const theirPhone = p => phonesOf(npceHash(p.name + 'phone') % PHONES.length)[1];
function phoneAsk(p) {
  const m = theirPhone(p),
    mine = myPhone();
  if (mine && mine.y === year()) return `You got the ${mine.name}? Is the ${mine.specs[0][1]} really that fast?`;
  return `Have you bought the new ${m.brand} phone this year? The ${m.name} runs on ${m.specs[0][1]}.${mine ? ` You are still on that ${mine.name}?` : ''}`;
}
const brandAnswer = npceAnswerTo;
npceAnswerTo = function (p, said) {
  const q = String(said || '').toLowerCase(),
    named = PHONES.findIndex(m => q.includes(m[0].toLowerCase()));
  if (named < 0 && !/\bphone\b|\bspecs?\b/.test(q)) return brandAnswer(p, said);
  if (/\bcall|\bnumber\b|answer your phone/.test(q)) return brandAnswer(p, said);
  const m = named < 0 ? theirPhone(p) : phonesOf(named)[1];
  return `${named < 0 ? 'I use the ' + m.name : 'The ' + m.name}: ${m.specs[0][1]}, ${m.specs[1][1]}, ${m.specs[4][1]}. ${pick(['Worth it if you can spare the money.', 'My battery still dies by dinner.', 'I would buy it again.'])}`;
};
const brandPrompt = mindPrompt;
mindPrompt = function (p) {
  return `Brands here have their own names (Mansung, Pear, Toyoda, Nikke, Jollyfee). Your phone is the ${theirPhone(p).name}. ${myPhone() ? `The player carries a ${myPhone().name}.` : 'The player has no phone of their own.'}
${brandPrompt(p)}`;
};
/* now and then someone brings up this year's phones, never more than one of them a year */
YEAR_HOOKS.unshift(a => {
  if (!NPCE.auto || a < 12 || inside() || !chance(0.25)) return;
  const close = Object.values(S.ppl).filter(n => guestOk(n) && n.age >= 12 && n.bond >= 40);
  if (!close.length) return;
  const n = pick(close),
    p = npcePersona('npc:' + n.id);
  if (p) hmSay('npc:' + n.id, 'Ask the player about the new phones out this year.', phoneAsk(p));
});
