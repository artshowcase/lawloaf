/* ===== careers and hobbies: each one is a ladder you climb by playing its scene. State is X().path[id]={lv,w} ===== */
/* scene text: "prompt|choice:STAT|choice:STAT|choice:STAT" per step */
const steps = a =>
  a.map(s => {
    const [q, ...o] = s.split('|');
    return [q, o.map(x => x.split(':'))];
  });
/* [id, group, icon, name, min, max, yearly pay per rank, ranks, steps, extra requirement] */
const PUR = [
  [
    'school',
    'School',
    '🧪',
    'Exams and clubs',
    6,
    17,
    0,
    ['Member', 'Regular', 'Team captain', 'Regional winner', 'National winner'],
    [
      'Chess, science or drama today?|Chess:I|Science:I|Drama:C',
      'The hard part arrives.|Think it through:I|Ask a teammate:C|Take a risk:L',
      'The judges are watching.|Stay calm:S|Put on a show:P|Explain your idea:C',
    ],
  ],
  [
    'martial',
    'Sport',
    '🥋',
    'Martial arts',
    6,
    60,
    0,
    ['White belt', 'Yellow belt', 'Green belt', 'Brown belt', 'Black belt', 'Champion'],
    [
      'You bow in.|Guard up:S|Strike first:P|Read them:I',
      'They close the gap.|Sweep:S|Counter:I|Push through:H',
      'Final point.|Kick:P|Wait:S|Feint:L',
    ],
  ],
  [
    'football',
    'Sport',
    '⚽',
    'Football',
    8,
    35,
    30000,
    ['Youth team', 'Scouted', 'Reserve squad', 'First team', 'National team'],
    [
      'Kick-off.|Press high:S|Hold shape:I|Call for it:C',
      'A gap opens.|Run at it:S|Thread a pass:I|Shoot early:L',
      'Stoppage time penalty.|Go left:L|Go right:P|Down the middle:S',
    ],
  ],
  [
    'basket',
    'Sport',
    '🏀',
    'Basketball',
    10,
    36,
    40000,
    ['School team', 'Varsity', 'Drafted', 'Starter', 'All-star'],
    [
      'Tip-off.|Drive:S|Set a screen:I|Call the play:C',
      'Down by four.|Three-pointer:L|Work inside:P|Fast break:S',
      'Two seconds left.|Shoot:P|Pass:I|Draw the foul:C',
    ],
  ],
  [
    'cook',
    'Arts',
    '🍳',
    'Cooking contests',
    10,
    90,
    3000,
    ['Home cook', 'Local finalist', 'City winner', 'Televised chef', 'Master chef'],
    [
      'The basket is opened.|A classic:I|Something wild:L|Family recipe:C',
      'The sauce splits.|Fix it:I|Start over fast:S|Serve it anyway:P',
      'Judges taste.|Tell its story:C|Stay quiet:S|Sell it hard:P',
    ],
  ],
  [
    'music',
    'Arts',
    '🎸',
    'Music',
    10,
    90,
    20000,
    ['Lessons', 'Local gigs', 'First album', 'On tour', 'Household name'],
    [
      'The song is half done.|Finish the lyrics:I|Chase the melody:L|Jam with friends:C',
      'A string snaps on stage.|Play on:S|Joke about it:C|Borrow a guitar:L',
      'The last song.|The hit:P|Something new:I|Sing with the crowd:C',
    ],
  ],
  [
    'acting',
    'Arts',
    '🎭',
    'Acting',
    8,
    90,
    35000,
    ['School play', 'Extra', 'Supporting role', 'Lead role', 'Award winner'],
    [
      'The audition.|Learn every line:I|Improvise:L|Charm the panel:C',
      'Take twelve.|Stay patient:S|Try it bigger:P|Ask for notes:C',
      'The premiere.|Gracious speech:C|Mysterious:P|Stay humble:S',
    ],
  ],
  [
    'social',
    'Arts',
    '📱',
    'Social media',
    13,
    70,
    15000,
    ['New account', '1,000 followers', '50,000 followers', '1M followers', 'Global star'],
    [
      'What do you post?|A tutorial:I|A joke:C|A dare:L',
      'A comment war starts.|Ignore it:S|Reply kindly:C|Clap back:P',
      'A sponsor calls.|Negotiate:I|Say yes fast:L|Hold out:P',
    ],
  ],
  [
    'write',
    'Arts',
    '🗞️',
    'Write and publish news',
    16,
    90,
    8000,
    ['School paper', 'Freelancer', 'Reporter', 'Columnist', 'Editor'],
    [
      'A tip arrives.|Verify it:I|Rush it out:L|Meet the source:C',
      'Someone asks you to drop it.|Refuse:P|Hear them out:C|Stall:S',
      'Publish day.|Expose them:P|Protect your friend:C|Just the facts:I',
    ],
  ],
  [
    'fire',
    'Service',
    '🚒',
    'Volunteer firefighter',
    18,
    55,
    0,
    ['Recruit', 'Firefighter', 'Crew lead', 'Captain', 'Chief'],
    [
      'Smoke from a third floor.|Stairs:S|Ladder:H|Find the plan:I',
      'A child is calling.|Follow the voice:P|Search low:S|Trust your gut:L',
      'The roof creaks.|Get out now:I|One more room:H|Shield them:S',
    ],
  ],
  [
    'army',
    'Service',
    '🎖️',
    'Military service',
    18,
    45,
    38000,
    ['Private', 'Corporal', 'Sergeant', 'Captain', 'Colonel', 'General'],
    [
      'Training march.|Set the pace:S|Help a straggler:C|Dig deep:H',
      'Deployment.|Scout ahead:I|Hold position:S|Lead from the front:P',
      'A hard order.|Carry it out well:S|Question it:I|Rally the unit:C',
    ],
  ],
  [
    'space',
    'Service',
    '🚀',
    'Space program',
    25,
    55,
    110000,
    ['Candidate', 'Astronaut', 'Pilot', 'Commander', 'First on Mars'],
    [
      'The centrifuge.|Breathe:S|Push:H|Focus on numbers:I',
      'An alarm in orbit.|Read the manual:I|Call ground:C|Flip the switch:L',
      'Re-entry.|Manual control:P|Trust the computer:I|Stay steady:S',
    ],
    () => (S.stats.I >= 65 && S.stats.S >= 55 ? '' : 'Needs Intellect 65 and Stamina 55'),
  ],
  [
    'charity',
    'Service',
    '💗',
    'Charity foundation',
    25,
    95,
    0,
    ['Small fund', 'Local charity', 'National foundation', 'Global foundation'],
    [
      'Which cause?|Schools:I|Hospitals:C|Disaster relief:P',
      'Donors hesitate.|Show the books:I|Tell a story:C|Host a gala:P',
      'Money goes missing.|Audit at once:I|Cover it yourself:H|Go public:C',
    ],
  ],
  [
    'pi',
    'Law',
    '🔍',
    'Private detective',
    21,
    80,
    25000,
    ['Rookie', 'Licensed', 'Trusted', 'Renowned'],
    [
      'A client wants the truth.|Search records:I|Tail the suspect:S|Talk to neighbours:C',
      'A false lead.|Recheck:I|Follow a hunch:L|Lean on someone:P',
      'Name the culprit.|Lay out proof:I|Bait them:L|Confront them:P',
    ],
  ],
  [
    'trial',
    'Law',
    '⚖️',
    'Courtroom battles',
    24,
    85,
    30000,
    ['Junior counsel', 'Trial lawyer', 'Star litigator', 'Legend of the bar'],
    [
      'Choose your lead evidence.|Documents:I|A witness:C|A dramatic exhibit:P',
      'The other side bluffs.|Object:I|Let it sink them:S|Interrupt:P',
      'Closing.|The law:I|The human story:C|One sharp line:L',
    ],
    () => (S.flags.barPassed ? '' : 'Pass the bar first'),
  ],
  [
    'judge',
    'Law',
    '👩‍⚖️',
    'Judge',
    35,
    90,
    90000,
    ['Magistrate', 'District judge', 'Appeals judge', 'Supreme court', 'Chief Justice'],
    [
      'An envelope on your desk.|Report it:P|Return it quietly:C|Weigh the case first:I',
      'The crowd wants blood.|Apply the law:I|Show mercy:C|Hold firm:S',
      'Write the ruling.|Narrow:I|Bold:P|Careful:S',
    ],
    () => (S.flags.barPassed ? '' : 'Pass the bar first'),
  ],
  [
    'race',
    'Risk',
    '🏎️',
    'Street racing',
    18,
    60,
    12000,
    ['Rookie', 'Known driver', 'Fast name', 'King of the street'],
    [
      'The flag drops. $500 is on it.|Launch hard:P|Smooth start:S|Ride their draft:I',
      'Traffic ahead.|Thread it:S|Brake:I|Gamble:L',
      'Police lights.|Kill the lights:I|Floor it:L|Turn off:S',
    ],
  ],
  [
    'gang',
    'Risk',
    '🕶️',
    'Found a gang',
    18,
    70,
    45000,
    ['Crew', 'Block', 'District', 'City', 'Syndicate'],
    [
      'A rival wants your corner.|Talk:C|Show force:P|Outthink them:I',
      'A member slips.|Forgive:C|Make an example:P|Watch them:I',
      'Police are asking around.|Lie low:S|Pay someone:L|Move shop:I',
    ],
  ],
];
const GRP = ['School', 'Sport', 'Arts', 'Service', 'Law', 'Risk'];
for (const p of PUR) {
  const id = p[0];
  SK['p_' + id] = {
    t: p[3],
    icon: p[2],
    win: 'A strong showing.',
    lose: 'Not this time.',
    steps: steps(p[8]),
    end: w => purEnd(id, w),
  };
}
const pathOf = id => {
  const x = X();
  return ((x.path = x.path || {})[id] = x.path[id] || { lv: 0, w: 0 });
};
function purEnd(id, win) {
  const p = PUR.find(x => x[0] === id),
    s = pathOf(id),
    g = p[1];
  if (id === 'race') {
    const m = win ? between(400, 2500) : -500;
    S.cash += m;
    if (!win && chance(0.2)) {
      const h = between(5, 15);
      fx({ H: -h });
      if (chance(0.4)) return charge(between(3, 10));
      return `<div>You crash. Health -${h}.</div>`;
    }
  }
  if (id === 'trial') verdictOn(win);
  if (id === 'gang') {
    crime();
    fx({ und: win ? 6 : 2, m: -4 });
    if (chance(win ? 0.04 : 0.18)) return charge(between(12, 48));
  }
  if (id === 'judge') fx({ m: win ? 3 : -3 });
  if (id === 'fire' && !win && chance(0.25)) {
    fx({ H: -8 });
    return '<div>You are hurt on the call. Health -8.</div>';
  }
  if (id === 'charity') {
    if (win) {
      fx({ pub: 5, m: 4, fame: 2 });
    }
  }
  if (!win) return '<div>' + chips(fx({ hap: -2 })) + '</div>';
  s.w++;
  fx(
    g === 'Sport'
      ? { S: 1, H: 1, hap: 3 }
      : g === 'Arts'
        ? { C: 1, hap: 3, fame: s.lv }
        : g === 'School'
          ? { I: 2, hap: 2 }
          : { pub: 2, hap: 2 },
  );
  if (s.w >= 2 && s.lv < p[7].length - 1) {
    s.w = 0;
    s.lv++;
    logAdd(p[3] + ': you are now ' + p[7][s.lv] + '.', 'g');
    if (s.lv > 2) {
      S.news.unshift({ t: S.t, h: S.name + ' rises in ' + p[3].toLowerCase(), k: 'good' });
      fx({ fame: 2 });
    }
    return `<div><b>Promoted: ${p[7][s.lv]}</b></div>`;
  }
  return `<div>Progress toward ${p[7][Math.min(s.lv + 1, p[7].length - 1)]}.</div>`;
}
/* paid ranks earn once a year while you are still young enough for the job */
YEAR_HOOKS.push(a => {
  if (inside()) return;
  let n = 0;
  for (const p of PUR) {
    const s = (X().path || {})[p[0]];
    if (s && s.lv && a <= p[5] + 1 && a >= 16) n += (p[6] * s.lv * s.lv) / 4;
  }
  if (n) {
    earn(n);
    logAdd('Career earnings: ' + money(n), 'g');
  }
});
const purOpen = p =>
  !S.pres && !inside() && !S.ended && age() >= p[4] && age() <= p[5] && (!shut() || p[0] === 'school' || p[0] === 'army');
function careersSheet() {
  const l = PUR.filter(purOpen);
  sheet(
    `<h2>Careers and hobbies</h2><p class="sm mut">Each try costs 1 AP. Two wins move you up a rank.</p>${
      GRP.map(g => {
        const r = l.filter(p => p[1] === g);
        return r.length
          ? `<h3 class="grp">${g}</h3>${r
              .map(p => {
                const s = pathOf(p[0]),
                  why = p[9] ? p[9]() : '';
                return `<button class="btn" data-a="purGo" data-p="${p[0]}" ${why || S.ap < 1 ? 'disabled' : ''}>${p[2]} ${p[3]}<small>${why || p[7][s.lv] + (p[6] && s.lv && age() >= 16 ? ' · ' + money((p[6] * s.lv * s.lv) / 4) + '/yr' : '')}</small></button>`;
              })
              .join('')}`
          : '';
      }).join('') || '<p>Nothing open at your age yet.</p>'
    }`,
  );
}
ACT.careers = () => careersSheet();
ACT.purGo = id => {
  const p = PUR.find(x => x[0] === id);
  if (!p || !purOpen(p) || (p[9] && p[9]())) return;
  if (S.ap < 1) return toast('No AP left this year');
  S.ap--;
  closeSheet();
  const sc = scnChain('p_' + id);
  queueScene(sc, sc.re0);
  save();
};

/* ---- one-off things to do ---- */
Object.assign(SK, {
  bully: {
    t: 'Trouble at school',
    icon: '🧍',
    win: 'It stops. You handled it well.',
    lose: 'It goes on for a while yet.',
    steps: steps([
      'An older kid blocks your way.|Stand up to them:P|Tell an adult:I|Walk away:S',
      'They try again at lunch.|Stick with friends:C|Answer calmly:S|Make them laugh:C',
      'A smaller kid is next.|Get a teacher:I|Step between:P|Stay with the kid:C',
    ]),
    end: w => '<div>' + chips(fx(w ? { P: 2, m: 3, hap: 4 } : { S: 1, hap: -3 })) + '</div>',
  },
  museum: {
    t: 'Museum job',
    icon: '🖼️',
    win: 'You walk out with it.',
    lose: 'The alarm sounds.',
    steps: steps([
      'Case the building.|Join a tour:C|Study the plans:I|Watch the guards:S',
      'Lasers over the case.|Cut the power:I|Crawl under:S|Trust your luck:L',
      'Getting out.|Laundry van:I|Across the roof:S|Through the front:C',
    ]),
    end: w => {
      if (!w) return chance(0.3) ? '<div>You slip away with nothing.</div>' : charge(between(24, 60));
      const i = R(50),
        r = artRar(i);
      addInv({ k: 'a', i, r, paid: 0, v: RARS[r][2], yr: year(), ap: RARS[r][4][0] });
      crime();
      if (!chain().art.includes(i)) chain().art.push(i);
      fx({ und: 10, m: -10 });
      later('artheat', between(3, 18), { r }, 0.5);
      return `<div>${ART[i]} is yours. It is in your vault.</div>`;
    },
  },
});
const mark = k => {
  const u = (X().did = X().did || {});
  if (u[k] === age()) return false;
  u[k] = age();
  return true;
};
/* [id, label, note, min, max] */
const ONE = [
  ['bully', 'Deal with a bully', '', 8, 17],
  ['party', 'Go to a party', 'once a year', 13, 80],
  ['travel', 'Take a holiday', 'once a year', 0, 95],
  ['suit', 'Buy a luxury suit', '$2,000', 18, 95],
  ['casino', 'Casino', 'you set the limit', 18, 90],
  ['lottery', 'Lottery ticket', '$5', 18, 95],
  ['museum', 'Museum heist', 'prison risk', 18, 65],
];
const oneOpen = o => !S.pres && !inside() && !S.ended && age() >= o[3] && age() <= o[4] && (!shut() || o[0] === 'bully');
const WHERE = ['the coast', 'the mountains', 'Tokyo', 'Paris', 'a safari park', 'Rome', 'a quiet island'];
ACT.one = id => {
  const o = ONE.find(x => x[0] === id);
  if (!o || !oneOpen(o)) return;
  if (id === 'casino') return ACT.casino();
  if (id === 'suit') {
    if (!pay(2000)) return;
    bump('suit');
    S.rep.pub = clamp(S.rep.pub + 2);
    toast('Sharp. Very sharp.');
    save();
    return render();
  }
  if (id === 'lottery') {
    if (!pay(5)) return;
    const r = rnd(),
      w = rigged() || r < 1e-4 ? 5e6 : r < 0.002 ? 20000 : r < 0.08 ? 20 : 0;
    S.cash += w;
    toast(w ? 'You win ' + money(w) + '!' : 'No luck');
    if (w > 1e5) {
      fx({ hap: 15, fame: 5 });
      S.news.unshift({ t: S.t, h: S.name + ' wins the lottery', k: 'good' });
    }
    save();
    return render();
  }
  if (S.ap < 1) return toast('No AP left this year');
  if (id === 'travel') {
    const cost = age() < 18 ? 0 : 1500;
    if (!mark('travel')) return toast('One holiday a year');
    if (!pay(cost)) {
      delete X().did.travel;
      return;
    }
    S.ap--;
    const w = pick(WHERE);
    fx({ hap: 8, C: 1 });
    logAdd(
      (age() < 4 ? 'Your family carried you to ' : age() < 18 ? 'A family holiday to ' : 'You travelled to ') + w + '.',
      'g',
    );
    toast('Holiday: ' + w);
  } else if (id === 'party') {
    if (!mark('party')) return toast('Enough parties for one year');
    S.ap--;
    const gala = age() >= 25 && tl() > 0,
      n = mkNpc({
        cn: S.loc,
        age: clamp(age() + between(-3, 3), 13, 90),
        cat: 'contact',
        bond: between(10, 30),
        cls: gala ? 'rich' : '',
      });
    fx({ hap: 5, C: 1, H: age() >= 18 && chance(0.3) ? -2 : 0 });
    toast('You meet ' + n.first);
    logAdd((gala ? 'At a gala' : 'At a party') + ' you met ' + n.name + '.', 'g');
  } else {
    S.ap--;
    const sc = scnChain(id);
    queueScene(sc, sc.re0);
  }
  save();
  render();
};
ACT.casino = () => {
  if (inside() || S.ended) return;
  if (age() < 18) return toast('Adults only');
  casinoSheet();
};
/* a loss limit is set before the first bet and cannot be raised until next year */
function casinoSheet(msg) {
  const c = X().casino && X().casino.y === age() ? X().casino : null;
  if (!c)
    return sheet(
      `<h2>🎰 Casino</h2><p>Set tonight's loss limit. You cannot raise it this year.</p>${[100, 1000, 10000].map(n => btn('casinoLimit', n, 'Limit ' + money(n))).join('')}`,
    );
  const left = c.lim + c.net;
  sheet(`<h2>🎰 Casino</h2><div class="card"><div class="rowx"><span>Tonight</span><b class="${c.net < 0 ? 'bad' : 'good'}">${c.net < 0 ? '-' : '+'}${money(Math.abs(c.net))}</b></div><div class="rowx"><span>Left before your limit</span><b>${money(Math.max(0, left))}</b></div></div>${msg ? `<div>${msg}</div>` : ''}
  ${
    left <= 0
      ? '<p class="sm mut">Limit reached. The cashier wishes you a good night.</p>'
      : (() => {
          const bet = Math.min(left, Math.max(1, Math.round(c.lim / 10)));
          return (
            btn('casinoBet', 'card|' + bet, 'Cards: bet ' + money(bet), 'near even odds') +
            btn('casinoBet', 'red|' + bet, 'Roulette red: bet ' + money(bet), 'pays 2x') +
            btn('casinoBet', 'num|' + bet, 'Roulette number: bet ' + money(bet), 'pays 36x') +
            btn('casinoBet', 'slot|' + bet, 'Slots: pull for ' + money(bet), '3 match pays 10x, 2 match pays 1.5x') +
            btn('casinoBet', 'dice|' + bet, 'Dice over 7: bet ' + money(bet), 'pays 2.3x') +
            btn('casinoBet', 'horse|' + bet, 'Horse race: bet ' + money(bet), 'long shot, pays 6x')
          );
        })()
  }`);
}
ACT.casinoLimit = n => {
  if (age() < 18 || ![100, 1000, 10000].includes(+n)) return;
  const x = X();
  if (!x.casino || x.casino.y !== age()) x.casino = { y: age(), lim: +n, net: 0 };
  casinoSheet();
};
ACT.casinoBet = p => {
  const [g, b] = p.split('|'),
    c = X().casino,
    bet = +b;
  if (!c || c.y !== age() || age() < 18 || c.lim + c.net < bet || !pay(bet)) return casinoSheet('Not enough cash.');
  let odds,
    mult,
    show = '';
  if (g === 'slot') {
    const r = [0, 1, 2].map(() => pick(['🍒', '🍋', '🔔', '⭐', '7️⃣', '🍇']));
    const same = new Set(r).size;
    [odds, mult] = [same < 3 ? 1 : 0, same === 1 ? 10 : 1.5];
    show = r.join(' ') + ' · ';
  } else if (g === 'dice') {
    const d = between(1, 6) + between(1, 6);
    [odds, mult] = [d > 7 ? 1 : 0, 2.3];
    show = 'You roll ' + d + ' · ';
  } else if (g === 'horse') {
    [odds, mult] = [0.15, 6];
    show = pick(['Thunder Biscuit', 'Lazy Legend', 'Court Summons', 'Auntie Fury']) + ' · ';
  } else
    [odds, mult] =
      g === 'num' ? [1 / 37, 36] : g === 'red' ? [18 / 37, 2] : [clamp(0.46 + (S.stats.I - 50) / 1000, 0.4, 0.49), 2];
  const sure = rigged(),
    win = sure || chance(odds);
  if (sure) {
    if (g === 'slot') [mult, show] = [10, '7️⃣ 7️⃣ 7️⃣ · '];
    if (g === 'dice') show = 'You roll 12 · ';
  }
  if (win) S.cash += bet * mult;
  c.net += win ? bet * (mult - 1) : -bet;
  save();
  render();
  casinoSheet(
    show +
      (win ? 'You win ' + money(bet * (mult - 1)) + '.' : 'The house takes it.') +
      taunt((c.rival = c.rival || someName()), win ? 'lost' : 'won'),
  );
};

/* ---- life inside ---- */
const PRISON = [
  ['work', 'Prison job', 'a little pay'],
  ['gym', 'Work out', 'health up'],
  ['study', 'Study', 'intellect up'],
  ['gang', 'Join a gang', 'protection, at a price'],
  ['appeal', 'File an appeal', 'once a year'],
  ['escape', 'Attempt escape', 'very risky'],
];
let prisonCard = () =>
  `<div class="card"><h3>Prison</h3><div class="sm">${S.flags.inside - S.t} months left. Age up to serve your time.</div>${PRISON.map(x => btn('cell', x[0], x[1], x[2])).join('')}</div>`;
ACT.cell = k => {
  if (!inside() || !PRISON.some(x => x[0] === k)) return;
  if (S.ap < 1) return toast('No AP left this year');
  if ((k === 'appeal' || k === 'escape') && !mark(k)) return toast('Not again this year');
  S.ap--;
  let m = '';
  if (k === 'work') {
    S.cash += between(100, 300);
    fx({ m: 1 });
    if (chance(0.3)) {
      S.flags.inside -= 2;
      m = 'Good behaviour: two months off.';
    } else m = 'A long shift in the laundry.';
  } else if (k === 'gym') {
    fx({ H: 3, S: 1 });
    m = 'You feel stronger.';
  } else if (k === 'study') {
    fx({ I: 2 });
    m = 'The library is small. You read all of it.';
  } else if (k === 'gang') {
    fx({ und: 6, m: -3 });
    if (chance(0.25)) {
      fx({ H: -12 });
      m = 'A yard fight. You are hurt.';
    } else m = 'Nobody bothers you now.';
  } else if (k === 'appeal') {
    if (chance(clamp(0.1 + S.stats.I / 300 + (S.flags.barPassed ? 0.2 : 0), 0.05, 0.6))) {
      const cut = Math.ceil((S.flags.inside - S.t) / 2);
      S.flags.inside -= cut;
      m = 'The court cuts ' + cut + ' months.';
    } else m = 'Appeal denied.';
  } else if (chance(clamp(0.04 + S.stats.S / 900 + S.stats.I / 900, 0.03, 0.25))) {
    S.flags.inside = 0;
    fx({ und: 12, fame: 8, m: -5 });
    S.news.unshift({ t: S.t, h: S.name + ' escapes from prison', k: 'bad' });
    m = 'Over the wall. You are free.';
  } else {
    S.flags.inside += 24;
    fx({ H: -8, hap: -10 });
    m = 'Caught at the fence. Two more years.';
  }
  if (S.flags.inside <= S.t) S.flags.inside = 0;
  logAdd(m);
  toast(m);
  save();
  render();
};
