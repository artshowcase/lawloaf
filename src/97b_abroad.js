/* ===== visiting a country: you stay a citizen of home, reporters interview you, and trouble finds presidents ===== */
const NATO =
  'United States|Canada|United Kingdom|France|Germany|Italy|Spain|Portugal|Netherlands|Belgium|Luxembourg|Denmark|Norway|Iceland|Poland|Romania|Bulgaria|Greece|Turkey|Hungary|Czechia|Slovakia|Slovenia|Croatia|Estonia|Latvia|Lithuania|Albania|Montenegro|North Macedonia|Finland|Sweden'.split(
    '|',
  );
const WESTERN = NATO.concat(['Austria', 'Ireland', 'Switzerland', 'Japan', 'Australia', 'New Zealand', 'South Korea']);
const EASTERN = ['China', 'Russia', 'Iran', 'North Korea', 'Belarus', 'Syria', 'Cuba', 'Venezuela'];
const blocOf = n =>
  NATO.includes(n)
    ? 'NATO'
    : WESTERN.includes(n)
      ? 'Western Economic Union'
      : EASTERN.includes(n)
        ? 'Eastern Bloc'
        : 'Non-aligned';
const blocs = () => (X().bloc = X().bloc || { threat: 0, veto: {}, axis: 0, lifted: 0, timer: 0, froze: 0 });
const weakness = () => (W_().weak = W_().weak || {});
const canTarget = n => n !== S.loc && !held().includes(n) && !S.world?.gone?.[n];

/* [topic, effects of a warm, a blunt and a dodging answer] — the words are assembled when asked */
const IVQ = [
  ['visit', { pub: 3 }, { fame: 3, pub: -2 }, {}],
  ['food', { pub: 4, hap: 3 }, { pub: -5, fame: 5 }, { fame: 2 }],
  ['danger', { pub: 2, pol: 2 }, { fame: 6, pub: -4 }, { pub: 3 }],
  ['five', { pub: 2 }, { fame: 5 }, { hap: 3 }],
  ['rumour', { fame: 3 }, { pub: -1 }, { fame: 8, pub: -3 }],
  ['youth', { pub: 4 }, { fame: 4, m: -2 }, { fame: 2 }],
];
const reporterFor = n => {
  const p = NAMES[C(n).nm] || NAMES.en;
  return pick(p.f) + ' ' + pick(p.l);
};
function interview(n) {
  const q =
      IVQ[
        fresh(
          'visitQ',
          IVQ.map((_, i) => i),
        )
      ],
    who = reporterFor(n),
    tones = ['A_warm', 'A_rude', 'A_plain'];
  return {
    icon: '🎤',
    title: 'Interview in ' + n,
    body: `<p><b>${esc(who)}</b>, ${esc(n)} evening news: “${esc(say(null, 'Q_' + q[0]))}”</p>`,
    choices: tones.map((tone, i) => {
      const t = say(null, tone),
        eff = q[i + 1];
      return {
        t,
        do: () => {
          fx(eff);
          publish(`${S.name} tells ${n} TV: “${t}”`, 'world', 'neutral');
          const net = Object.values(eff).reduce((a, b) => a + b, 0);
          return say(null, net > 0 ? 'IV_GOOD' : net < 0 ? 'IV_BAD' : 'IV_FLAT');
        },
      };
    }),
  };
}
/* [title, what happens, [choice, result, effects, cost] x3] */
const TRIPS = [
  [
    'Motorcade ambush',
    'Gunfire ahead of your convoy.',
    ['Ram through', 'The driver earns a medal. You earn a bruise.', { H: -12, fame: 6 }],
    ['Reverse and hide', 'You live. The footage is not flattering.', { pub: -5, H: -3 }],
    ['Pay them off', 'They count it and wave you on.', { und: 4, m: -4 }, 100000],
  ],
  [
    'Radar lock',
    'Fighter jets pull up beside your plane and a missile radar paints you.',
    ['Fly on', 'They blink first. Barely.', { fame: 8, H: -5, pol: 3 }],
    ['Land where they say', 'Six hours in a hangar, very politely.', { app: -4 }],
    ['Call their president', 'A long, strange call. You are cleared.', { pol: 4 }],
  ],
  [
    'Bugged banquet',
    'Your interpreter whispers that the flowers are listening.',
    ['Feed them lies', 'Their ministers argue about your fake plans for weeks.', { pol: 6, I: 2 }],
    ['Walk out', 'Dignified. Hungry.', { pol: -4, pub: 2 }],
    ['Smash the vase', 'There was indeed a microphone. Also an antique.', { fame: 5, pol: -6 }],
  ],
  [
    'Hostage standoff',
    'The border is sealed and your delegation is “invited to stay”.',
    ['Pay the ransom', 'Everyone flies home.', { app: -3 }, 500000],
    ['Send the rescue team', 'Loud and fast. Mostly successful.', { H: -15, pol: 8, pub: 4 }],
    ['Negotiate all night', 'You leave at dawn with a bad treaty.', { pol: -5, hap: -5 }],
  ],
  [
    'While you were away',
    'Your Defense Minister is “temporarily” signing decrees from your chair.',
    ['Fire him by video', 'He goes, loudly.', { pol: 5, 'c.unrest': 4 }],
    ['Buy his loyalty', 'He remembers who you are.', { und: 3 }, 200000],
    ['Deal with it later', 'Later gets more expensive.', { app: -8, pol: -6 }],
  ],
];
function tripScene([title, text, ...opts]) {
  return {
    icon: '🚨',
    title,
    body: `<p>${text}</p>`,
    choices: opts.map(([t, result, eff, cost]) => ({
      t: t + (cost ? ' (' + money(cost) + ')' : ''),
      do: () => {
        if (cost && !pay(cost)) {
          fx({ H: -10, app: -5 });
          return 'You cannot cover it. It goes badly.';
        }
        fx(eff);
        return result;
      },
    })),
  };
}
const ARREST = [
  'Arrest at the airport',
  'A tribunal warrant is waiting on the tarmac with police.',
  ['Shoot your way back to the plane', 'You escape. The world has the video.', { H: -20, pub: -15, pol: -12, fame: 10 }],
  ['Claim immunity and stall', 'Your lawyers earn their year. You are released.', { app: -8 }, 1000000],
  ['Hand over a minister instead', 'He will not forgive you.', { m: -15, pol: -5 }],
];
ACT.travel = n => {
  const k = travelCost(n);
  if (S.ended || inside() || age() < 18 || n === S.loc || S.world?.gone?.[n]) return;
  if (S.at === n) return countrySheet(n);
  if (S.cash < k || S.ap < 1) return toast(S.ap < 1 ? 'No action points left' : 'Not enough cash');
  S.cash -= k;
  S.ap--;
  S.at = n;
  S.atT = S.t;
  logAdd('You flew to ' + n + '. Tap it on the map for things to do there.');
  closeSheet();
  if (S.pres) {
    fx({ app: -2 });
    const wanted = (S.flags.kills || blocs().threat > 50) && WESTERN.includes(n);
    if (wanted) queueScene(tripScene(ARREST));
    else if (chance(relOf(n) === 'hostile' || relOf(n) === 'war' ? 0.85 : 0.45)) queueScene(tripScene(pick(TRIPS)));
  } else
    queueScene({
      icon: '✈️',
      title: 'You landed in ' + n,
      body: `<p>Are you visiting, or staying? You live in ${esc(S.loc)} right now.</p>`,
      choices: [
        { t: 'Just visiting', do: () => 'You keep your return ticket.' },
        {
          t: 'Live here from now on',
          do: () => {
            S.loc = n;
            delete S.at;
            logAdd('You moved to ' + n + '.');
            render();
            return 'You live in ' + n + ' now.';
          },
        },
      ],
    });
  queueScene(interview(n));
  save();
  render();
};
ACT.flyHome = () => {
  delete S.at;
  save();
  closeSheet();
  render();
};
ACT.moveThere = n => {
  if (S.pres || S.at !== n) return;
  S.loc = n;
  delete S.at;
  logAdd('You moved to ' + n + '.');
  save();
  closeSheet();
  render();
};
ACT.ivAgain = () => {
  if (!S.at || S.ap < 1) return toast('No action points left');
  S.ap--;
  closeSheet();
  queueScene(interview(S.at));
  save();
};
/* recon and bribes only work in person, once each per country */
ACT.spy = v => {
  const [n, k] = v.split('|'),
    done = (W_().spied = W_().spied || {});
  if (S.at !== n || !S.pres || done[v] || !canTarget(n)) return;
  if (k === 'bribe') {
    if (!pay(50000)) return toast('You need ' + money(50000));
  } else if (S.ap < 1) return toast('No action points left');
  else S.ap--;
  done[v] = 1;
  weakness()[n] = (weakness()[n] || 1) * 0.8;
  save();
  countrySheet(n);
  toast('Their defence is 20% weaker');
};
askFirst('moveThere', n => 'Leave home and live in ' + n + ' for good?');
MONTH_HOOKS.push(() => {
  if (S.at && S.t > S.atT) delete S.at;
});
function visitButtons(n) {
  if (S.at !== n) return '';
  const done = W_().spied || {};
  return `<div class="mt"><div class="chip">You are here</div>${btn('ivAgain', '', '🎤 Give another interview', '1 AP')}${
    S.pres && canTarget(n)
      ? (done[n + '|recon'] ? '' : btn('spy', n + '|recon', '🔭 Covert ground recon', 'their defence -20% · 1 AP')) +
        (done[n + '|bribe'] ? '' : btn('spy', n + '|bribe', '💼 Bribe local commanders', 'their defence -20% · ' + money(50000)))
      : ''
  }${S.pres ? '' : btn('moveThere', n, '🏠 Move here for good')}${btn('flyHome', '', '✈️ Fly home')}</div>`;
}
