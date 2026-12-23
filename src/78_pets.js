/* ===== pets: 6 icon sheets (dogs, cats, wild A/B/C, tigers). A pet = {species, breed, iconId, name, age, health, mood, bond, rarity} ===== */
const PN = {
  dogs: 'Labrador,Chow Chow,Maltese,Yorkshire Terrier,Shiba Inu,Boston Terrier,Cavalier King Charles,English Bulldog,Jack Russell,Miniature Schnauzer,Bichon Frise,Whippet,Newfoundland,Weimaraner,Rhodesian Ridgeback,Shar-Pei,Bull Terrier,Papillon,Irish Setter,Basenji,Husky,Belgian Malinois,West Highland Terrier,Pekingese,Shetland Sheepdog',
  cats: 'Siamese,Persian,Maine Coon,Bengal,Sphynx,Scottish Fold,British Shorthair,Abyssinian,Black cat,American Shorthair,Calico,Tortoiseshell,Tuxedo,Orange tabby,American Curl,Turkish Van,Exotic Shorthair,Burmese,Selkirk Rex,Oriental Shorthair,Silver tabby,Somali,Dark smoke cat,Devon Rex,Burmilla',
  wildA:
    'Fox,Raccoon,Otter,Panda,Sloth,Lion,Tiger,Elephant,Giraffe,Zebra,Penguin,Flamingo,Toucan,Bald eagle,Blue jay,Dolphin,Sea turtle,Blue tang,Seahorse,Seal pup,Highland cow,Alpaca,Capybara,Corn snake,Fennec fox',
  wildB:
    'Kangaroo,Wombat,Platypus,Quokka,Tasmanian devil,Polar bear,Brown bear,Wolf,Skunk,Squirrel,Deer,Moose,Hippo,Rhino,Camel,Snowy owl,Puffin,Peacock,Mallard,Hummingbird,Orca,Octopus,Narwhal,Walrus,Manta ray',
  wildC:
    'Ring-tailed lemur,Gorilla,Orangutan,Squirrel monkey,Mandrill,Cheetah,Meerkat,Armadillo,Anteater,Tapir,Shoebill,Kiwi,Pelican,Secretary bird,Kingfisher,Crocodile,Iguana,Tortoise,Fire salamander,Cobra,Hammerhead shark,Manatee,Pufferfish,Crab,Jellyfish',
  tigers:
    'Orange tiger,Orange cub,White tiger,Roaring tiger,Sleeping tiger,Golden tiger,Playful tiger,Tiger licking lips,Calm tiger,Dozing tiger,Blue-grey tiger,Cub waving,Orange tiger,Laughing tiger,Smirking tiger,Orange tiger,Peeking cub,Winking roar,Calm tiger,Smiling tiger,Black tiger,Cub,Lounging tiger,Orange tiger,Sitting cub',
};
const PT = Object.fromEntries(Object.entries(PN).map(([k, v]) => [k, v.split(',')]));
/* rarity tier 1 Common .. 5 Legendary, 6 Myth. Dogs and cats follow registry popularity; wild animals follow population and conservation status */
const PR = {
  dogs: [1, 3, 2, 1, 2, 2, 2, 1, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4, 2, 3, 2, 4, 3],
  cats: [2, 2, 2, 3, 3, 3, 2, 3, 1, 1, 1, 1, 1, 1, 3, 4, 3, 3, 4, 4, 6, 4, 3, 4, 5],
  wildA: [2, 2, 3, 5, 3, 4, 6, 5, 4, 3, 2, 2, 3, 2, 1, 3, 3, 1, 3, 3, 1, 1, 3, 2, 4],
  wildB: [2, 3, 5, 3, 4, 5, 3, 3, 2, 1, 1, 3, 4, 5, 2, 3, 3, 2, 1, 3, 5, 3, 5, 4, 4],
  wildC: [3, 5, 5, 3, 4, 5, 2, 2, 3, 4, 4, 4, 1, 4, 2, 3, 2, 2, 3, 3, 4, 5, 2, 1, 2],
  tigers: [4, 4, 5, 4, 4, 5, 4, 4, 4, 4, 6, 4, 4, 4, 4, 4, 4, 4, 4, 4, 5, 4, 4, 4, 4],
};
const RN = ['', 'Common', 'Uncommon', 'Rare', 'Very rare', 'Legendary', 'Myth'];
const DOM = new Set(['dogs', 'cats', 'wildA:17', 'wildA:20', 'wildA:21', 'wildB:18']); // domestic: dogs, cats, aquarium fish, highland cow, alpaca, mallard
const isDom = (s, i) => s === 'dogs' || s === 'cats' || DOM.has(s + ':' + i);
const GIANT = new Set([
  'wildA:7',
  'wildA:8',
  'wildB:12',
  'wildB:13',
  'wildB:20',
  'wildB:22',
  'wildB:23',
  'wildC:21',
  'wildC:9',
  'wildA:5',
  'wildB:5',
]); // elephant giraffe hippo rhino orca narwhal walrus manatee tapir lion polar bear
const SEA = new Set(['wildB:20', 'wildB:22', 'wildB:23', 'wildC:21', 'wildA:15', 'wildA:19', 'wildC:20']);
const PBASE = [0, 300, 900, 3000, 12000, 60000, 400000];
const pLife = (s, i) =>
  isDom(s, i) ? (s === 'dogs' ? 12 : s === 'cats' ? 14 : 8) : s === 'tigers' ? 18 : GIANT.has(s + ':' + i) ? 40 : 14;
const petRar = (s, i) => PR[s][i];
const petPrice = (s, i, ch) =>
  Math.round(
    (PBASE[petRar(s, i)] * (ch === 'black' ? (isDom(s, i) ? 1 : 2.2) : ch === 'lic' ? 3.2 : 1) * (0.6 + 0.4 * GMX())) / 100,
  ) * 100;
const petSprite = (p, px) => spr(p.s, p.i, px);
const rarBadge = n => `<span class="rar r${n}">${RN[n]}</span>`;
/* listings are rolled from the seeded world each year and never saved */
const listing = ch => {
  const r = hrand(S.id + 'pets' + year() + ch),
    out = [];
  const sheets =
    ch === 'shop'
      ? ['dogs', 'cats']
      : ch === 'lic'
        ? ['wildA', 'wildB', 'wildC', 'tigers']
        : ['wildA', 'wildB', 'wildC', 'tigers', 'dogs', 'cats'];
  while (out.length < (ch === 'shop' ? 6 : 4)) {
    const s = sheets[Math.floor(r() * sheets.length)],
      i = Math.floor(r() * 25),
      t = petRar(s, i);
    if (ch === 'shop' && t > 3) continue;
    if (ch === 'lic' && (isDom(s, i) || t === 6)) continue;
    if (ch === 'black' && t < 4 && r() < 0.7) continue;
    if (!out.some(o => o.s === s && o.i === i)) out.push({ s, i, fake: t === 6 || (ch === 'black' && r() < 0.12) });
  }
  return out;
};
const pcard = (o, ch) =>
  `<div class="itm">${spr(o.s, o.i, 84)}<b>${esc(PT[o.s][o.i])}</b>${rarBadge(petRar(o.s, o.i))}${!isDom(o.s, o.i) ? '<span class="mut">Exotic</span>' : ''}<span>${money(petPrice(o.s, o.i, ch))}</span>${btn('petBuy', ch + ':' + o.s + ':' + o.i + ':' + (o.fake ? 1 : 0), 'Buy')}</div>`;
const PNAMES = [
  'Biscuit',
  'Luna',
  'Mochi',
  'Rex',
  'Bella',
  'Max',
  'Pepper',
  'Coco',
  'Kiwi',
  'Oreo',
  'Sultan',
  'Milo',
  'Nala',
  'Ziggy',
  'Olive',
];
ACT.petShop = ch => {
  ch = ch || 'shop';
  const need =
    ch === 'lic'
      ? '<p class="sm mut">Licensed exotics need a permit, a fitting property and country-law approval. Giant animals need a matching estate and staff.</p>'
      : ch === 'black'
        ? '<p class="sm mut">No permit, no papers. Seizure, fines and scandal are real risks. Underworld reputation unlocks better stock. Some of what is sold is fake.</p>'
        : '';
  sheet(
    `<h2>${{ shop: 'Pet shop', lic: 'Licensed exotics', black: 'Black market animals' }[ch]}</h2>${need}${pillsRow(
      [
        ['shop', 'Pet shop'],
        ['lic', 'Licensed'],
        ['black', 'Black market'],
      ],
      ch,
      'petShop',
    )}<div class="grid2">${listing(ch)
      .filter(o => ch !== 'black' || S.rep.und >= 0)
      .map(o => pcard(o, ch))
      .join('')}</div>`,
  );
};
const hasEstate = g =>
  (X().inv || []).some(
    e => e.k === 's' && (g === 'sea' ? ['Islands'].includes(AL[e.i][0]) : ['Mansions', 'Islands'].includes(AL[e.i][0])),
  );
ACT.petBuy = q => {
  const [ch, s, i0, fk] = q.split(':'),
    i = +i0,
    t = petRar(s, i),
    pr = petPrice(s, i, ch),
    X0 = X();
  if (X0.pets.length >= 5) return toast('You cannot care for more than 5 animals');
  const exo = !isDom(s, i);
  if (exo && ch === 'shop') return toast('A normal pet shop cannot sell that');
  if (exo && ch === 'lic') {
    const g = GIANT.has(s + ':' + i);
    if (!X0.inv.some(e => e.k === 's')) return toast('A permit needs a property that fits the animal');
    if (g && !hasEstate(SEA.has(s + ':' + i) ? 'sea' : 'land'))
      return toast(
        SEA.has(s + ':' + i) ? 'It needs an island or aquarium estate' : 'It needs a mansion or island estate with staff',
      );
    if (!chance(clamp(0.9 - (C(S.loc).corr / 200) * 0 + (0.3 - 0.1 * t) + S.stats.C / 400, 0.2, 0.95))) {
      pay(Math.round(pr * 0.05));
      fx({ pub: -1 });
      hr();
      return toast('Permit refused by the wildlife agency. Fee lost.');
    }
  }
  if (!pay(pr, ch === 'black')) return;
  if (ch === 'black') {
    bump('black', pr);
    S.flags.dirtyEver = 1;
  }
  if (ch === 'black' && +fk) {
    fx({ m: -1, hap: -3 });
    closeSheet();
    hr();
    return logAdd('The dealer was a fraud: the ' + PT[s][i].toLowerCase() + ' never existed outside the sales pitch.', 'b');
  }
  const p = { s, i, name: pick(PNAMES), age: 0, hp: 90, mood: 70, bond: 30, rar: t, exo, black: ch === 'black' };
  X0.pets.push(p);
  if (exo && ch === 'black') {
    fx({ und: 2, m: -2 });
    later('wildlife', between(6, 30), { p: X0.pets.length - 1 }, 0.55);
  }
  closeSheet();
  hr();
  toast(p.name + ' the ' + PT[s][i].toLowerCase() + ' joins you');
  S.flags.petNews = 1;
};
CQ.wildlife = it => {
  const p = X().pets[it.pl.p];
  if (!p || !p.black) return;
  const nm = PT[p.s][p.i].toLowerCase();
  return {
    icon: '🚨',
    title: 'Wildlife officers at the door',
    body: `<p>A neighbour reported your ${nm}. The officers want the papers.</p>`,
    choices: [
      {
        t: 'Surrender it',
        big: 1,
        do: () => {
          X().pets.splice(it.pl.p, 1);
          fx({ hap: -6, pub: -1 });
          return 'They take the animal to a sanctuary. You get a warning.';
        },
      },
      {
        t: 'Bribe the officer',
        sub: money(8000),
        off: S.cash < 8000,
        big: 1,
        do: () => {
          pay(8000);
          fx({ m: -4, und: 1 });
          later('wildlife', between(12, 36), it.pl, 0.5);
          return 'They leave. The file stays open somewhere.';
        },
      },
      {
        t: 'Hide it and deny',
        big: 1,
        do: () =>
          chance(0.4)
            ? 'They find nothing.'
            : (fx({ pub: -10, fame: 4 }),
              X().pets.splice(it.pl.p, 1),
              (S.cash = Math.max(0, S.cash - 15000)),
              'They find it, fine you $15,000 and it hits the local news.'),
      },
    ],
  };
};
const petCare = (k, i) => {
  const p = X().pets[i];
  if (!p || S.ap < 1) return toast('No action points left');
  const c = { feed: [20, 2, 2], play: [0, 14, 6], vet: [(X().ins || {}).m ? 30 : 150, 3, 2], train: [0, 6, 4] }[k];
  if (!pay(c[0])) return;
  S.ap--;
  if (k === 'vet' && p.sick) {
    p.sick = 0;
    p.hp = Math.min(100, p.hp + 25);
  }
  p.mood = Math.min(100, p.mood + c[1] + 2);
  p.bond = Math.min(100, p.bond + c[2]);
  if (k === 'feed') p.hp = Math.min(100, p.hp + 4);
  hr();
};
ACT.petFeed = i => petCare('feed', +i);
ACT.petPlay = i => petCare('play', +i);
ACT.petVet = i => petCare('vet', +i);
ACT.petTrain = i => petCare('train', +i);
YEAR_HOOKS.push(a => {
  const x = X();
  x.pets = x.pets || [];
  for (let n = x.pets.length - 1; n >= 0; n--) {
    const p = x.pets[n];
    p.age++;
    S.cash -= p.exo ? (GIANT.has(p.s + ':' + p.i) ? 6000 : 900) : 300;
    p.mood = Math.max(0, p.mood - 8);
    if (p.mood < 30) p.hp -= 6;
    if (p.sick) {
      p.hp -= 18;
      warn('pet');
    } else if (chance(0.12 + (p.age / pLife(p.s, p.i)) * 0.2)) {
      p.sick = 1;
      logAdd(p.name + ' seems unwell. A vet visit would help.', 'b');
    }
    if (p.exo && chance(0.06)) {
      later('escape', between(1, 10), { n }, 1);
    }
    if (p.hp <= 0 || p.age >= pLife(p.s, p.i) + 3) {
      logAdd(p.name + ' the ' + PT[p.s][p.i].toLowerCase() + ' passed away peacefully. You grieve.', 'b');
      S.hap = clamp(S.hap - 8);
      x.pets.splice(n, 1);
    } else {
      S.hap = clamp(S.hap + (p.mood > 50 ? 2 : 0));
    }
  }
});
CQ.escape = it => {
  const p = X().pets[it.pl.n];
  if (!p) return;
  return {
    icon: '🐾',
    title: p.name + ' got out',
    body: `<p>Your ${PT[p.s][p.i].toLowerCase()} slipped out. People are calling it in.</p>`,
    choices: [
      {
        t: 'Search yourself',
        do: () => {
          chance(0.6) ? ((p.bond += 8), logAdd('You found ' + p.name + ' safe.', 'g')) : (fx({ H: -4 }), (p.hp -= 15));
          return 'You spend the night looking.';
        },
      },
      {
        t: 'Call the wildlife agency',
        do: () => {
          fx({ pub: p.black ? -5 : 0, fame: 2 });
          return p.black
            ? 'They arrive, ask for papers, and your secret is out.'
            : 'They recover the animal. It is stressed but fine.';
        },
      },
    ],
  };
};
CARDS.push(() => {
  if (age() < 10) return '';
  const x = X(),
    own = x.pets
      .map(
        (p, i) =>
          `<div class="rowx"><span>${petSprite(p, 56)}</span><span style="flex:1;margin-left:8px"><b>${esc(p.name)}</b> ${rarBadge(p.rar)}<br><small class="mut">${esc(PT[p.s][p.i])} · ${p.age}y · health ${Math.round(p.hp)} · mood ${Math.round(p.mood)} · bond ${Math.round(p.bond)}${p.sick ? ' · <span class="bad">sick</span>' : ''}</small></span></div><div class="row" style="gap:6px;margin-bottom:6px">${btn('petFeed', i + '', 'Feed')}${btn('petPlay', i + '', 'Play')}${btn('petVet', i + '', 'Vet')}${btn('petTrain', i + '', 'Train')}</div>`,
      )
      .join('');
  return `<div class="card"><h3>Pets</h3>${own || '<div class="sm mut">No pets yet.</div>'}<div class="row mt" style="gap:6px;flex-wrap:wrap">${btn('petShop', 'shop', 'Pet shop')}${age() >= 18 ? btn('petShop', 'lic', 'Licensed exotics') + btn('petShop', 'black', 'Black market') : ''}</div></div>`;
});
