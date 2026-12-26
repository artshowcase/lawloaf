/* ===== medicine: four years of school, a licence quiz, then patients and surgery. State is X().doc ===== */
const DRANK = [
  ['Resident', 60000],
  ['Surgeon', 140000],
  ['Senior surgeon', 220000],
  ['Chief of surgery', 320000],
];
/* [symptoms, right answer, wrong, wrong] */
const DCASE = [
  ['Sneezing, itchy eyes, worse outdoors in spring.', 'Hay fever', 'Flu', 'Food poisoning'],
  ['Pain low on the right side of the belly, fever, no appetite.', 'Appendicitis', 'Heartburn', 'Migraine'],
  ['Very thirsty, urinating often, tired, losing weight.', 'Diabetes', 'A cold', 'Sprain'],
  ['Crushing chest pain spreading to the left arm, sweating.', 'Heart attack', 'Hiccups', 'Hay fever'],
  ['Face drooping on one side, slurred speech, weak arm.', 'Stroke', 'Toothache', 'Sunburn'],
  ['Sudden fever, aching all over, dry cough, exhausted.', 'Flu', 'Broken rib', 'Diabetes'],
  ['Wheezing and tight chest after running in cold air.', 'Asthma', 'Appendicitis', 'Anaemia'],
  ['Pale, dizzy on standing, always tired, brittle nails.', 'Anaemia', 'Stroke', 'Asthma'],
  ['Throbbing one-sided headache, light hurts, nausea.', 'Migraine', 'Heart attack', 'Flu'],
  ['Twisted ankle, swollen, can still take a few steps.', 'Sprain', 'Stroke', 'Diabetes'],
];
const medFee = () => cost(15000);
const doc = () => (X().doc = X().doc || { on: 0, yr: 0, lic: 0, lv: 0, w: 0 });
const docOpen = () => age() >= 18 && !S.pres && !inside() && !S.ended;
const docBtn = (a, label, sub, off, cls) =>
  `<button class="btn ${cls || ''}" data-a="${a}" ${off ? 'disabled' : ''}>${label}<small>${sub}</small></button>`;
function docCard() {
  if (!docOpen()) return '';
  const d = X().doc,
    sub = !d || !d.on ? 'Medical school, patients and surgery' : d.lic ? DRANK[d.lv][0] : `Medical school, year ${d.yr} of 4`;
  return `<div class="card"><h3>Medicine</h3>${btn('doctor', '', '🩺 Doctor career', sub, 'pri')}</div>`;
}
function docSheet(note = '') {
  const d = doc();
  let h = '<h2>🩺 Medicine</h2>' + note;
  if (!d.on) {
    const why = S.stats.I < 55 ? 'Needs Intellect 55' : S.cash < medFee() ? 'You need ' + money(medFee()) : '';
    h += `<p class="sm mut">Four years of school at ${money(medFee())} a year, then a licence exam.</p>${docBtn('docEnroll', 'Enroll in medical school', why || 'Pay the first year', why, 'pri')}`;
  } else if (d.yr < 4) h += `<p>Year ${d.yr} of 4 finished. Age up to keep studying. Each new year costs ${money(medFee())}.</p>`;
  else if (!d.lic) h += docBtn('docExam', 'Take the licence exam', 'Three of four cases to pass · 1 AP', S.ap < 1, 'pri');
  else {
    h += `<p><b>${DRANK[d.lv][0]}</b> · ${money(DRANK[d.lv][1] * econ())} a year</p>`;
    if (S.job !== 'Doctor') h += docBtn('docBack', 'Return to the hospital', 'Take your job back', 0, 'pri');
    else
      h +=
        docBtn('docClinic', 'See patients', 'Diagnose three cases · 1 AP', S.ap < 1) +
        docBtn('docSurg', 'Perform surgery', 'Cut, clamp, stitch · 1 AP', S.ap < 1, 'pri') +
        `<p class="sm mut">Two good operations move you up a rank.</p>`;
  }
  sheet(h);
}
ACT.doctor = () => docOpen() && docSheet();
ACT.docEnroll = () => {
  const d = doc();
  if (!docOpen() || d.on || S.stats.I < 55 || S.cash < medFee()) return;
  S.cash -= medFee();
  d.on = 1;
  S.job = 'Med student';
  logAdd('You enrolled in medical school.', 'g');
  save();
  docSheet();
};
ACT.docBack = () => {
  if (!docOpen() || !doc().lic) return;
  S.job = 'Doctor';
  save();
  docSheet();
};
function docYear() {
  const d = X().doc;
  if (!d || !d.on || inside()) return;
  if (d.yr < 4) {
    /* the first year was paid at enrolment; no money means the year does not count, never debt */
    if (d.yr && S.cash < medFee()) return logAdd('Medical school is on hold: you cannot pay the fee.', 'b');
    if (d.yr) S.cash -= medFee();
    if (++d.yr === 4) logAdd('Medical school finished. Take the licence exam.', 'g');
  } else if (d.lic && S.job === 'Doctor') earn(DRANK[d.lv][1] * econ());
}
YEAR_HOOKS.unshift(docYear);

/* quiz used by both the exam and the clinic */
let _quiz = null;
function docQuiz(kind, n) {
  const pool = DCASE.slice().sort(() => Math.random() - 0.5);
  _quiz = { kind, n, i: 0, ok: 0, list: pool.slice(0, n) };
  docAsk();
}
function docAsk() {
  const q = _quiz,
    c = q.list[q.i];
  q.opts = c.slice(1).sort(() => Math.random() - 0.5);
  sheet(`<h2>Case ${q.i + 1} of ${q.n}</h2><p>${c[0]}</p>${q.opts.map((o, i) => btn('docAns', i, o, '')).join('')}`, { lock: 1 });
}
ACT.docAns = i => {
  const q = _quiz;
  if (!q) return;
  if (q.opts[+i] === q.list[q.i][1]) {
    q.ok++;
    toast('Correct');
  } else toast('Wrong: it was ' + q.list[q.i][1]);
  if (++q.i < q.n) return docAsk();
  _quiz = null;
  const d = doc();
  let note;
  if (q.kind === 'exam') {
    if (q.ok >= 3) {
      d.lic = 1;
      S.job = 'Doctor';
      logAdd('You are a licensed doctor.', 'g');
      note = '<p><b>Passed. You are a doctor.</b></p>';
    } else note = `<p>Failed with ${q.ok} of 4. Study and try again.</p>`;
  } else {
    const pay = Math.round(q.ok * 1500 * econ());
    earn(pay);
    fx({ hap: q.ok > 1 ? 3 : -2, pub: q.ok === 3 ? 2 : 0 });
    note = `<p>${q.ok} of 3 patients diagnosed. Fees: ${money(pay)}.</p>`;
  }
  save();
  render();
  docSheet(note);
};
function docAct(kind) {
  const d = doc();
  if (!docOpen() || S.ap < 1 || (kind === 'exam' ? d.yr < 4 || d.lic : !d.lic || S.job !== 'Doctor')) return 0;
  S.ap--;
  save();
  return 1;
}
ACT.docExam = () => docAct('exam') && docQuiz('exam', 4);
ACT.docClinic = () => docAct('clinic') && docQuiz('clinic', 3);

/* surgery: trace the incision, clamp three bleeders, stitch in order */
let _op = null;
const CUTS = [
  [8, 62],
  [21, 48],
  [35, 41],
  [50, 39],
  [65, 41],
  [79, 48],
  [92, 62],
];
const STITCH = [
  [16, 30],
  [30, 70],
  [46, 28],
  [58, 72],
  [74, 32],
  [86, 68],
];
const opDot = (a, i, [x, y], label) =>
  `<button class="opdot" data-a="${a}" data-p="${i}" style="left:${x}%;top:${y}%" aria-label="${label} ${i + 1}">${i + 1}</button>`;
function opDraw() {
  const o = _op;
  const head = `<div class="chip">Patient vitals ${o.hp}%</div>${meter(o.hp, 'Vitals', o.hp < 50 ? 'bad' : 'good')}`;
  let body;
  if (o.stage === 0)
    body = `<h2>1. Incision</h2><p class="sm mut">Drag along the dots from 1 to 7, or tap them in order. Leaving the line hurts the patient.</p><div class="opfield" id="opField">${CUTS.map((c, i) => opDot('opCut', i, c, 'Cut point')).join('')}</div>`;
  else if (o.stage === 1)
    body = `<h2>2. Stop the bleeding</h2><p class="sm mut">Clamp when the marker is in the green zone. ${3 - o.n} left.</p><div class="opbar"><i class="opzone"></i><i class="opmark" id="opMark"></i></div>${btn('opClamp', '', 'Clamp', '', 'pri')}`;
  else
    body = `<h2>3. Close up</h2><p class="sm mut">Stitch the points in order.</p><div class="opfield">${STITCH.map((c, i) => opDot('opSew', i, c, 'Stitch')).join('')}</div>`;
  sheet(head + body + btn('opStop', '', 'Stop the operation', ''), { lock: 1 });
  document.querySelectorAll('.opdot').forEach(b => +b.dataset.p < o.n && o.stage !== 1 && b.classList.add('done'));
  if (o.stage === 0) opDrag();
  if (o.stage === 1) opSwing();
}
function opDrag() {
  const f = document.getElementById('opField');
  if (!f) return;
  let off = 0;
  const cut = e => {
    if (!_op || _op.stage !== 0 || !e.buttons) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (el && el.classList.contains('opdot') && +el.dataset.p === _op.n) return ACT.opCut(el.dataset.p);
    /* distance in percent from the arc the dots sit on */
    const r = f.getBoundingClientRect(),
      x = ((e.clientX - r.left) / r.width) * 100,
      y = ((e.clientY - r.top) / r.height) * 100,
      i = CUTS.findIndex((c, i) => i && x <= c[0]);
    if (i < 1) return;
    const [a, b] = [CUTS[i - 1], CUTS[i]],
      line = a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]);
    if (Math.abs(y - line) > 22 && Date.now() - off > 500) {
      off = Date.now();
      opHurt(8);
    }
  };
  f.onpointerdown = e => {
    if (e.target.hasPointerCapture?.(e.pointerId)) e.target.releasePointerCapture(e.pointerId);
    cut(e);
  };
  f.onpointermove = cut;
}
function opHurt(n) {
  _op.hp = Math.max(0, _op.hp - n);
  navigator.vibrate?.(30);
  const c = document.querySelector('.sheet .chip');
  if (c) c.textContent = 'Patient vitals ' + _op.hp + '%';
  if (!_op.hp) opEnd();
}
const opPos = () => Math.abs(((performance.now() / _op.speed) % 2) - 1) * 100;
function opSwing() {
  const m = document.getElementById('opMark');
  if (!m || !_op || _op.stage !== 1) return;
  _op.at = opPos();
  m.style.left = _op.at + '%';
  requestAnimationFrame(() => m.isConnected && opSwing());
}
function opNext() {
  _op.stage++;
  _op.n = 0;
  _op.stage > 2 ? opEnd() : opDraw();
}
ACT.opCut = i => {
  if (!_op || _op.stage !== 0) return;
  if (+i !== _op.n) return +i > _op.n && opHurt(8);
  const b = document.querySelector(`.opdot[data-p="${i}"]`);
  if (b) b.classList.add('done');
  if (++_op.n === CUTS.length) opNext();
};
ACT.opClamp = () => {
  if (!_op || _op.stage !== 1) return;
  if (_op.at >= 40 && _op.at <= 60) {
    _op.n++;
    _op.speed *= 0.85;
    toast('Clamped');
  } else {
    opHurt(15);
    toast('Missed');
  }
  if (!_op) return;
  _op.n === 3 ? opNext() : opDraw();
};
ACT.opSew = i => {
  if (!_op || _op.stage !== 2) return;
  if (+i !== _op.n) return +i > _op.n && opHurt(10);
  const b = document.querySelector(`.opdot[data-p="${i}"]`);
  if (b) b.classList.add('done');
  if (++_op.n === STITCH.length) opNext();
};
ACT.docSurg = () => {
  if (!docAct('surg')) return;
  _op = { stage: 0, n: 0, hp: 100, speed: 1400, at: 0 };
  opDraw();
};
ACT.opStop = () => {
  if (!_op) return;
  _op.hp = 0;
  opEnd();
};
function opEnd() {
  const win = _op.hp >= 50,
    hp = _op.hp,
    d = doc();
  _op = null;
  let note;
  if (win) {
    const pay = Math.round(8000 * (d.lv + 1) * econ());
    earn(pay);
    fx({ hap: 4, pub: 3, fame: d.lv });
    note = `<p><b>The operation worked.</b> Vitals ${hp}%. Fee: ${money(pay)}.</p>`;
    if (++d.w >= 2 && d.lv < DRANK.length - 1) {
      d.w = 0;
      d.lv++;
      logAdd('Promoted: ' + DRANK[d.lv][0] + '.', 'g');
      note += `<p><b>Promoted: ${DRANK[d.lv][0]}</b></p>`;
    }
  } else {
    fx({ hap: -6, pub: -3 });
    note = '<p><b>It went badly.</b> The patient was stabilised by another team, and the board is reviewing you.</p>';
    logAdd('An operation went wrong.', 'b');
  }
  save();
  render();
  docSheet(note);
}
