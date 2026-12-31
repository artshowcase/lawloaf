/* ===== papers (ID, passport, visa), a signed loan, and the staff behind every counter ===== */
const papers = () => (X().papers = X().papers || { visa: {} });
const docNo = c => `${c}-${String(R(900000) + 100000)}-${String(R(90) + 10)}`;
const hasVisa = n => (papers().visa[n] || 0) > S.t;
/* the card prints itself in front of you, with your own face on it */
function issueSheet(title, rows, steps, back) {
  sheet(`<div class="issue"><h2>${title}</h2>
  <div class="idcard" aria-live="polite"><div class="idface">${avatarHTML(S, 92)}<i class="scan"></i></div>
  <dl>${rows.map(([k, v], i) => `<div style="animation-delay:${1.1 + i * 0.35}s"><dt>${k}</dt><dd>${esc(String(v))}</dd></div>`).join('')}</dl><b class="stamp">ISSUED</b></div>
  <div class="steps">${steps.map((s, i) => `<span style="animation-delay:${i * 0.9}s">${s}</span>`).join('')}</div>
  ${btn('svc', back, 'Take it', '', 'pri')}</div>`);
}
const idRows = no => [
  ['Name', S.name],
  ['Number', no],
  ['Born', year() - age()],
  ['Country', S.loc],
];
ACT.getId = () => {
  const d = papers();
  if (age() < 15) return toast('National ID is from age 15');
  if (d.id) return toast('You already have an ID');
  if (!pay(20)) return;
  d.id = { no: docNo('ID'), t: S.t };
  logAdd('You got your national ID.', 'g');
  save();
  issueSheet('National ID', idRows(d.id.no), ['Scanning your face…', 'Printing…', 'Sealing…'], 'idoffice');
};
ACT.getPass = () => {
  const d = papers();
  if (age() >= 18 && !d.id) return toast('Get your national ID first');
  if (d.pp) return toast('You already have a passport');
  if (!pay(120)) return;
  d.pp = { no: docNo('P'), t: S.t };
  logAdd('You got your passport.', 'g');
  save();
  issueSheet('Passport', idRows(d.pp.no), ['Taking your photo…', 'Checking records…', 'Binding the pages…'], 'idoffice');
};
const visaFee = n => cost(60 + (npceHash(n) % 6) * 40);
ACT.getVisa = n => {
  const d = papers();
  if (!d.pp) return toast('You need a passport first');
  if (hasVisa(n)) return toast('Your visa is still valid');
  if (!pay(visaFee(n))) return;
  if (S.rep.und > 60 && chance(0.6)) {
    save();
    return sheet(
      `<h2>Visa refused</h2><p>The officer reads your file, then slides your passport back. The fee is not returned.</p>${btn('svc', 'embassy', 'Back')}`,
    );
  }
  d.visa[n] = S.t + 60;
  logAdd(`You got a visa for ${n}.`, 'g');
  save();
  issueSheet(
    'Visa: ' + esc(n),
    [
      ['Holder', S.name],
      ['Passport', d.pp.no],
      ['Destination', n],
      ['Valid until', year() + 5],
    ],
    ['Reviewing your papers…', 'Calling the capital…', 'Stamping…'],
    'embassy',
  );
};
/* no papers, no boarding */
const paperTravel = ACT.travel;
ACT.travel = n => {
  const d = papers();
  if (!S.pres && age() >= 18 && !inside() && n !== S.loc && S.at !== n && (!d.pp || !hasVisa(n)))
    return sheet(
      `<h2>✈️ Check-in desk</h2><p>“I cannot board you for ${esc(n)} without ${!d.pp ? 'a passport and a visa' : 'a visa'}.”</p>${!d.pp ? btn('svc', 'idoffice', 'Go to the ID office', 'ID, then passport', 'pri') : btn('getVisa', n, 'Apply for the visa', money(visaFee(n)), 'pri')}${btn('svc', 'airport', 'Ask the desk')}${btn('closeSheet', '', 'Not today')}`,
    );
  return paperTravel(n);
};

/* ---- a loan is an ID and a signature ---- */
const lendNow = ACT.bkLoan;
ACT.bkLoan = k => {
  const l = LOANS.find(e => e[0] === k);
  if (!l) return;
  if (age() < 18) return toast('Loans are for adults');
  if (!papers().id)
    return sheet(
      `<h2>🏦 Loan desk</h2><p>“No ID, no loan.”</p>${btn('svc', 'idoffice', 'Get your ID', '', 'pri')}${btn('closeSheet', '', 'Leave')}`,
    );
  sheet(`<div class="paper"><h2>Loan agreement</h2><p>I, <b>${esc(S.name)}</b> (${papers().id.no}), borrow <b>${money(l[2])}</b> as a ${esc(l[1])}.</p>
  <ul><li>Interest: ${(loanRate(l[3]) * 100).toFixed(1)}% a year on what I still owe.</li><li>Payments come from my income until it is cleared.</li><li>Unpaid debt can have my wages taken.</li></ul>
  <label for="sigpad">Sign with your finger</label><canvas id="sigpad" width="600" height="180"></canvas>
  <div class="grid">${btn('sigClear', '', 'Clear')}${btn('bkSign', k, 'Sign and borrow', '', 'pri')}</div>${btn('closeSheet', '', 'Do not sign')}</div>`);
  sigPad();
};
let SIGNED = 0;
function sigPad() {
  const c = $('#sigpad'),
    g = c?.getContext('2d');
  SIGNED = 0;
  if (!g) return;
  g.lineWidth = 4;
  g.lineCap = 'round';
  g.strokeStyle = '#1b2a6b';
  let down = false;
  const at = e => {
    const r = c.getBoundingClientRect();
    return [((e.clientX - r.left) * c.width) / r.width, ((e.clientY - r.top) * c.height) / r.height];
  };
  c.onpointerdown = e => {
    down = true;
    c.setPointerCapture?.(e.pointerId);
    g.beginPath();
    g.moveTo(...at(e));
  };
  c.onpointermove = e => {
    if (!down) return;
    g.lineTo(...at(e));
    g.stroke();
    SIGNED++;
  };
  c.onpointerup = c.onpointercancel = () => (down = false);
}
ACT.sigClear = () => {
  $('#sigpad')?.getContext('2d').clearRect(0, 0, 600, 180);
  SIGNED = 0;
};
ACT.bkSign = k => {
  if (!$('#sigpad') || !papers().id) return;
  if (SIGNED < 8) return toast('Sign the paper first');
  SIGNED = 0;
  closeSheet();
  lendNow(k);
};

/* ---- counters with somebody behind them ---- */
/* [age from, title, what it is, job, what you can do: id, label, price, mood, health] */
const SERVICES = {
  restaurant: [
    6,
    '🍽️ Restaurant',
    'sit down and eat',
    'Waiter',
    [
      ['soup', 'Soup of the day', 15, 3, 1],
      ['meal', 'Full meal', 40, 6, 2],
      ['feast', 'Chef’s table', 160, 12, 2],
    ],
  ],
  cafe: [
    8,
    '☕ Café',
    'coffee and a chair',
    'Barista',
    [
      ['coffee', 'Coffee', 5, 2, 0],
      ['cake', 'Cake and coffee', 12, 4, 0],
    ],
  ],
  hotel: [
    18,
    '🛎️ Hotel',
    'a proper night’s sleep',
    'Receptionist',
    [
      ['room', 'One night', 120, 5, 3],
      ['suite', 'The suite', 600, 12, 5],
    ],
  ],
  clinic: [6, '🏥 Clinic', 'check-ups', 'Nurse', [['check', 'Check-up', 80, 0, 5]]],
  police: [10, '🚓 Police station', 'ask the desk officer', 'Desk officer', []],
  bank: [13, '🏦 Bank counter', 'loans and accounts', 'Teller', []],
  idoffice: [13, '🪪 ID office', 'national ID and passport', 'Registry clerk', []],
  embassy: [18, '🌐 Embassy window', 'visas', 'Visa officer', []],
  airport: [13, '🛫 Airport desk', 'what you need to fly', 'Check-in agent', []],
};
function staffOf(k) {
  const all = X().staffers || (X().staffers = {}),
    key = S.loc + ':' + k;
  if (!all[key]) {
    const g = pick(['m', 'f']),
      n = makeName(C(S.loc).nm, g);
    NameDeck.claim({ first: n.first, name: n.full });
    all[key] = { name: n.full, g, age: between(21, 58), lk: lookRandom(g), role: SERVICES[k][3] };
  }
  return all[key];
}
function svcBody(k) {
  const d = papers();
  if (k === 'idoffice')
    return (
      (d.id
        ? `<p class="good">National ID ${d.id.no}</p>`
        : btn('getId', '', 'Apply for national ID', money(20) + ' · age 15+')) +
      (d.pp ? `<p class="good">Passport ${d.pp.no}</p>` : btn('getPass', '', 'Apply for passport', money(120)))
    );
  if (k === 'embassy')
    return d.pp
      ? WORLD.filter(c => c.n !== S.loc && !S.world?.gone?.[c.n])
          .map(c =>
            hasVisa(c.n) ? `<p class="good">${esc(c.n)}: visa valid</p>` : btn('getVisa', c.n, esc(c.n), money(visaFee(c.n))),
          )
          .join('')
      : '<p class="mut">Bring a passport. The ID office issues them.</p>';
  if (k === 'airport')
    return `<p>Passport: <b>${d.pp ? 'ready' : 'missing'}</b><br>Visas: <b>${esc(Object.keys(d.visa).filter(hasVisa).join(', ') || 'none')}</b></p><p class="mut">Pick a country on the world map to fly.</p>`;
  if (k === 'bank')
    return `<p class="mut">Loans need your ID and your signature. Open the Bank tab to apply.</p>${d.id ? '' : btn('svc', 'idoffice', 'Get your ID first')}`;
  return SERVICES[k][4].map(([id, t, price]) => btn('svcBuy', k + '|' + id, t, money(price))).join('');
}
ACT.svc = k => {
  const s = SERVICES[k];
  if (!s) return;
  if (inside()) return toast('Not from a cell');
  if (age() < s[0]) return toast('You are too young for that counter');
  const w = staffOf(k),
    hello = npceUnique(
      `${pick(['Good day', 'Hello there', 'Welcome', 'Yes, next', 'Hi'])}${age() < 13 ? ', little one' : ''}. ${pick(['What can I do for you?', 'How may I help?', 'What will it be?', 'Ask me anything.', 'Take your time.'])}`,
    );
  sheet(`<h2>${s[1]}</h2><div class="rowx">${avatarHTML({ ...w, lk: w.lk }, 72)}<span><b>${esc(w.name)}</b><small class="mut" style="display:block">${w.role}</small>“${esc(hello)}”</span></div>
  ${btn('npcChat', `staff:${S.loc}:${k}`, '💬 Ask ' + esc(w.name.split(' ')[0]), 'type anything', 'pri')}${svcBody(k)}${btn('closeSheet', '', 'Leave')}`);
};
ACT.svcBuy = v => {
  const [k, id] = v.split('|'),
    item = SERVICES[k]?.[4].find(i => i[0] === id);
  if (!item || inside() || age() < SERVICES[k][0]) return;
  const [, label, price, hap, H] = item,
    used = X().svcT || (X().svcT = {});
  if (used[v] === S.t) return toast('Once a month is plenty');
  if (!pay(price)) return;
  used[v] = S.t;
  fx({ hap, H });
  save();
  toast(label + ': enjoyed');
};
const staffPersona = npcePersona;
npcePersona = function (key) {
  const [kind, loc, k] = String(key).split(':');
  if (kind !== 'staff') return staffPersona(key);
  const who = X().staffers?.[loc + ':' + k];
  if (!who) return null;
  return npceSheet({ key, kind, who, svc: k, name: who.name, age: who.age, g: who.g, lk: who.lk, role: who.role });
};
/* what the person behind the counter knows about their own job */
function staffAnswer(p, q) {
  const s = SERVICES[p.svc],
    list = s[4].map(([, t, price]) => `${t} for ${money(price)}`).join(', ');
  const A = {
    bank: 'For a loan I need your national ID and your signature on the agreement. Credit score decides the rest.',
    idoffice: `The national ID is ${money(20)} from age 15. A passport is ${money(120)}, and adults need the ID first.`,
    embassy:
      'Bring your passport, pick the country and pay the fee. A visa lasts five years, and a bad reputation can get you refused.',
    airport: 'To fly abroad you need a passport and a visa for that country. Then choose it on the world map.',
    police: 'If you saw a crime, spy on the person from their page and file the report. We pay a reward on conviction.',
  };
  if (
    /menu|price|cost|how much|what (do|can) (you|i) (have|get|order|buy)|recommend|hungry|eat|drink|order|room|sleep|sick|check/.test(
      q,
    ) &&
    list
  )
    return `We have ${list}.`;
  if (A[p.svc] && /how|what|need|apply|get|loan|passport|visa|fly|report|id\b|\?/.test(q)) return A[p.svc];
  return '';
}
const paperLife = VIEW.life;
VIEW.life = el => {
  paperLife(el);
  const open = Object.entries(SERVICES).filter(([, s]) => age() >= s[0] && !inside());
  if (open.length)
    el.insertAdjacentHTML(
      'beforeend',
      `<div class="card"><h3>Services</h3>${open.map(([k, s]) => btn('svc', k, s[1], s[2])).join('')}</div>`,
    );
};
