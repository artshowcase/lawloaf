/* ===== many more renamed brands, every kind of furniture, and the balikbayan box ===== */
const MORE = {
  Cars: 'Chevrolat|Volkswagon|Audee|Lexis|Mazdah|Subaroo|Jeap|Range Rovr|Volvoh|Peugot|Renolt|Fiatt|Alfa Romio|Maserat|McLarin|Aston Marten|Bentlee|Jagwar|BYDee|Geelee|MGee|Isuzo',
  Motorbikes: 'Royal Enfeild|Triumpf|Aprilla|Kymko|SYMM|Rusee',
  Computers: 'Intell|AMDee|Corsare|Gigabite|Samsonic|Kingstun|Seagait|Sandisc|Epsun|Canun Printers|Brothr|Anchor Charge',
  Gaming: 'Sega-Mega|Atarry|HyperY|SteelSerie|Razr Gear|Secret Lab-ish|Roblux|Minekraft|Fortnight|Mobile Legendz|Valorent|Gensin',
  Clothes:
    'Reebox|Filla|Champyon|Kappaa|Asicks|Skechars|Crocz|Birkenstok|Timberlan|Dr. Martins|The North Faze|Columbya|Patagonya|Tommy Hilfinger|Calvin Klain|Ralph Loren|Lacoast|GAPP|Old Navee|Penshoppe-ish|Forever 22|Sheinn|Jockee|Havaianaz|Ray-Bann|Oakly',
  Luxury:
    'Fendee|Celina|Loewee|Burbury|Armany|Valentinoh|Givenshy|Bottega Venetta|Saint Lauron|Michael Korz|Coech|Kate Spayd|Tag Hoyer|Patek Felipe|Audemars Pigeon|Tiffanny|Bulgary|Swarovsky|Pandorra|Mont Blank',
  Food: 'Wendee’s|Taco Bill|Popeyez|Five Guyz|In-N-Owt|Chick-fil-B|Panda Xpress|Shakee’s|Yellow Kab|Angel’s Pizzia|Goldilox|Red Ribon|Max’s Manok|Andok’z|Tim Hortonz|Krispy Kream|J.Koh|Baskin Bobbins|Dairy Quin|Chatime-ish|Gong Chah|Tiger Sugarr|Kenny Rogerz|Bonchonn',
  Snacks:
    'Dorritos|Cheetoz|Toblerown|Hershee’s|Cadbery|Ferrero Rochee|Nutela|Kinder Joi|Haribow|Mentoz|Gatoraid|Monster Energee|Seven-Upp|Fantaa|Mountain Dou|C2 Tea-ish|Milow|Ovaltin|Oishee|Jack n’ Jil|Chippee|Piatoz|Boy Bawang-ish|Choc Nutt',
  Apps: 'Goggle Maps Plus|Microsaft 365|Adobee|Canvah|Zoum|Discorb Nitro|Telegrem|WhatsUpp|Snapchad|Xtwitter|Reddot|Pinterrest|LinkedOn|Duolinggo|Gramarly|Grabb|Angkass|FoodPanda-ish|Airbmb|Agodah|Uberr|Paypol|Steem Wallet|GKash Gold|Mayah Bank',
  Home: 'Whirlpul|Electrolocks|Sharpp|Toshibah|Hitachee|Hisence|TCLL|Devantt|Fujidenzo-ish|Carriar|Kolin-ish|Hanabishee|Imarflecks|Tefall|Black+Dekker|Boshh|Makitah|DeWalled|Tupperwear|Lock&Lok',
  Beauty: [
    'bottle',
    25,
    13,
    'Loreall|Maybellin|MAK|Sephorah|Clinik|Estee Lauderr|Lancom|Shiseidoh|Niveah|Dovve|Ponds-ish|Olay-ish|Gilette|Colgat|Safeguad|Head & Sholders|Pantenne|Sunsilck|Ever Bilena-ish|Dyorr Beauty',
  ],
  Airlines: [
    'flight voucher',
    400,
    16,
    'Filipine Airlines|Cebu Specific|AirAsya|Emiratis|Qatar Skyways|Singapour Air|Cathey Pacific|Japan Airline-ish|Korean Aer|Delta Dawn|Unitd|Lufthanza',
  ],
};
for (const [k, v] of Object.entries(MORE)) {
  if (Array.isArray(v)) SHOPS[k] = v;
  else SHOPS[k][3] += '|' + v;
}

/* ---------- furniture: every room ---------- */
const FURNITURE_BRANDS = [
  'IKEO',
  'Mandawe Foam',
  'Ashlee',
  'Urattex',
  'Herman Millar',
  'Steelcaze',
  'La-Z-Girl',
  'Wayfare',
  'West Elmo',
  'Pottery Born',
  'Blimms',
  'Our Homes-ish',
];
const ROOMS = {
  'Living room':
    'Sofa:350|Sectional sofa:700|Loveseat:250|Armchair:180|Recliner:300|Rocking chair:90|Ottoman:60|Bean bag:40|Coffee table:90|Side table:45|TV stand:110|Bookshelf:80|Display cabinet:160|Console table:100|Floor lamp:40|Rug:70|Curtains:35|Wall mirror:50|Wall clock:25|Fireplace:900',
  Bedroom:
    'Single bed:180|Double bed:300|Queen bed:420|King bed:650|Bunk bed:260|Crib:150|Mattress:200|Pillows:25|Blanket:30|Wardrobe:280|Dresser:190|Nightstand:55|Vanity table:130|Shoe rack:35|Coat stand:25|Bed canopy:60',
  'Dining and kitchen':
    'Dining table:250|Dining chairs:160|Bar stool:45|High chair:55|Buffet cabinet:220|China cabinet:300|Kitchen island:500|Pantry shelf:70|Kitchen cabinet:400|Refrigerator:600|Freezer:350|Stove:300|Oven:250|Microwave:90|Rice cooker:35|Dishwasher:450|Water dispenser:80|Blender:30',
  'Work and study':
    'Office desk:140|Standing desk:320|Office chair:160|Gaming chair:220|Filing cabinet:90|Bookcase:100|Desk lamp:20|Whiteboard:35|Safe:250|Piano:2500',
  'Bathroom and outdoor':
    'Bathtub:600|Shower set:180|Toilet:150|Sink:90|Towel rack:20|Washing machine:400|Dryer:380|Laundry basket:15|Patio set:350|Hammock:40|Garden bench:80|Swing chair:120|Grill:110|Umbrella:45|Aircon:450|Electric fan:30|Water heater:130|Generator:550',
};
const pieces = room => ROOMS[room].split('|').map(s => s.split(':'));
const piecePrice = (p, b) => Math.max(1, Math.round(+p[1] * econ() * (1 + (b % 4) * 0.15)));
let furnRoom = 'Living room',
  furnMaker = 0;
const pill = (a, p, label, on) =>
  `<button class="btn" style="margin:0" aria-pressed="${!!on}" data-a="${a}" data-p="${p}">${on ? '✓ ' : ''}${esc(label)}</button>`;
function furnSheet(note = '') {
  sheet(`<h2>🏬 Furniture</h2>${note}<h3>Maker</h3><div class="grid">${FURNITURE_BRANDS.map((b, i) => pill('frMaker', i, b, i === furnMaker)).join('')}</div>
  <h3>Room</h3><div class="grid">${Object.keys(ROOMS)
    .map(r => pill('frRoom', r, r, r === furnRoom))
    .join('')}</div>
  <div class="grid">${pieces(furnRoom)
    .map(
      (p, i) =>
        `<button class="btn" style="margin:0" data-a="frBuy" data-p="${i}">${p[0]}<small>${money(piecePrice(p, furnMaker))}</small></button>`,
    )
    .join('')}</div>${btn('brMall', '', '← Back to the Mall')}`);
}
ACT.frOpen = () => (inside() ? toast('Not from a cell') : furnSheet());
ACT.frMaker = i => {
  if (FURNITURE_BRANDS[+i]) furnMaker = +i;
  furnSheet();
};
ACT.frRoom = r => {
  if (ROOMS[r]) furnRoom = r;
  furnSheet();
};
ACT.frBuy = i => {
  const p = pieces(furnRoom)[+i];
  if (!p || inside()) return;
  if (age() < 16) return toast('Ask again when you are older');
  if (!pay(piecePrice(p, furnMaker))) return;
  goods().push({ b: FURNITURE_BRANDS[furnMaker], w: p[0].toLowerCase(), y: year(), furn: 1 });
  fx({ hap: 2 });
  save();
  render();
  furnSheet(`<p class="good">${p[0]} from ${FURNITURE_BRANDS[furnMaker]} delivered.</p>`);
};
const moreMall = mallSheet;
mallSheet = function (note) {
  moreMall(note);
  $('#sheetRoot h2')?.insertAdjacentHTML(
    'afterend',
    btn('frOpen', '', 'Furniture', 'every room') + btn('bxOpen', '', 'Send a balikbayan box', 'supplies for your family'),
  );
};

/* ---------- the balikbayan box ---------- */
const SUPPLIES =
  'Rice sack:30:3|Spamm:6:1|Corned beef:5:1|Lucky Mee noodles:4:1|Choc Nutt:3:1|Hershee’s chocolates:12:1|Nescafay coffee:10:1|Milow:11:1|Cooking oil:9:1|Safeguad soap:7:1|Colgat toothpaste:5:1|Pantenne shampoo:8:1|Lotion:9:1|Vitamins:18:1|Medicine kit:30:1|Towels:15:2|Bed sheets:25:2|Shirts:30:2|Nikke sneakers:80:2|School supplies:20:2|Toys:25:3|Perfume:45:1|Mansung tablet:280:1|Electric fan:30:4'
    .split('|')
    .map(s => s.split(':'));
const BOXES = [
  ['Small box', 6, 40],
  ['Medium box', 12, 70],
  ['Jumbo box', 22, 110],
];
const family = () =>
  Object.values(S.ppl).filter(
    n =>
      n.alive &&
      !n.pr &&
      n.cat !== 'memorial' &&
      (['parent', 'family', 'child'].includes(n.cat) || S.spouse === n.id || n.official || myKids().includes(n)),
  );
let BOX = { size: 1, to: '', in: [], mine: [] };
const boxUsed = () => BOX.in.reduce((s, i) => s + +SUPPLIES[i][2], 0) + BOX.mine.reduce((s, g) => s + (g.furn ? 5 : 1), 0);
const boxCost = () => Math.max(1, Math.round((BOXES[BOX.size][2] + BOX.in.reduce((s, i) => s + +SUPPLIES[i][1], 0)) * econ()));
function boxSheet(note = '') {
  const kin = family();
  if (!kin.some(n => n.id === BOX.to)) BOX.to = kin[0]?.id || '';
  sheet(`<h2>🎁 Balikbayan box</h2>${note}
  <h3>Send to</h3><div class="grid">${kin.map(n => pill('bxTo', n.id, n.first, n.id === BOX.to)).join('') || '<p class="mut">You have no family to send to.</p>'}</div>
  <h3>Box</h3><div class="grid">${BOXES.map((b, i) => pill('bxSize', i, b[0], i === BOX.size)).join('')}</div>
  ${meter((boxUsed() / BOXES[BOX.size][1]) * 100, `Filled ${boxUsed()} of ${BOXES[BOX.size][1]}`)}
  <h3>Supplies</h3><div class="grid">${SUPPLIES.map((s, i) => pill('bxAdd', i, s[0], BOX.in.includes(i))).join('')}</div>
  ${
    goods().length
      ? `<h3>From your things</h3><div class="grid">${goods()
          .map((g, i) => pill('bxMine', i, g.b + ' ' + g.w, BOX.mine.includes(g)))
          .join('')}</div>`
      : ''
  }
  <div class="rowx"><span>Supplies and shipping</span><b>${money(boxCost())}</b></div>${btn('bxSend', '', 'Seal and send', 'arrives in 2 months', 'pri')}${btn('closeSheet', '', 'Close')}`);
}
ACT.bxOpen = () => {
  if (inside()) return toast('Not from a cell');
  if (age() < 16) return toast('Ask again when you are older');
  BOX = { size: 1, to: '', in: [], mine: [] };
  boxSheet();
};
ACT.bxTo = id => {
  BOX.to = id;
  boxSheet();
};
ACT.bxSize = i => {
  if (!BOXES[+i]) return;
  BOX.size = +i;
  if (boxUsed() > BOXES[BOX.size][1]) ((BOX.in = []), (BOX.mine = []));
  boxSheet();
};
const boxPut = (list, item, room) => {
  const at = list.indexOf(item);
  if (at >= 0) list.splice(at, 1);
  else if (boxUsed() + room > BOXES[BOX.size][1])
    return boxSheet('<p class="bad">It does not fit. Take something out or use a bigger box.</p>');
  else list.push(item);
  boxSheet();
};
ACT.bxAdd = i => SUPPLIES[+i] && boxPut(BOX.in, +i, +SUPPLIES[+i][2]);
ACT.bxMine = i => {
  const g = goods()[+i];
  if (g) boxPut(BOX.mine, g, g.furn ? 5 : 1);
};
ACT.bxSend = () => {
  const n = family().find(x => x.id === BOX.to);
  if (!n || inside()) return;
  if (!BOX.in.length && !BOX.mine.length) return toast('The box is empty');
  if (!pay(boxCost())) return;
  const items = [...BOX.in.map(i => SUPPLIES[i][0]), ...BOX.mine.map(g => g.b + ' ' + g.w)];
  X().goods = goods().filter(g => !BOX.mine.includes(g));
  later('balik', 2, { who: n.id, items, worth: BOX.in.reduce((s, i) => s + +SUPPLIES[i][1], 0) + BOX.mine.length * 100 });
  logAdd('You sent a balikbayan box to ' + n.first + '.', 'g');
  BOX = { size: 1, to: '', in: [], mine: [] };
  save();
  render();
  sheet(
    `<h2>🎁 On its way</h2><p>Taped, labelled and on the ship. It reaches ${esc(n.first)} in about 2 months.</p>${btn('closeSheet', '', 'Done')}`,
  );
};
CQ.balik = it => {
  const n = S.ppl[it.pl.who];
  if (!n || !n.alive) return null;
  const gain = clamp(4 + it.pl.items.length + Math.floor(it.pl.worth / 100), 4, 25),
    fav = pick(it.pl.items);
  return {
    icon: '🎁',
    title: n.first + ' got your box',
    body: `<p><b>${esc(n.first)}:</b> “The box is here! Everyone is crowding around it. I already took the ${esc(fav)}.”</p><p class="mut sm">Inside: ${it.pl.items.map(esc).join(', ')}.</p>`,
    choices: [
      {
        t: 'Enjoy it',
        do: () => {
          n.bond = clamp(n.bond + gain);
          const p = npcePersona('npc:' + n.id);
          if (p) npceKeep(p, `${S.name} sent a balikbayan box with ${it.pl.items.slice(0, 4).join(', ')}.`);
          fx({ hap: 6, m: 2 });
          return `${esc(n.first)} loves you a little more (+${gain}).`;
        },
      },
    ],
  };
};
