/* ===== feel: paper sounds (synthesised, no files), a burst per kind of button, and the age-up loading page ===== */
let AC = null,
  NOISE = null;
function audio() {
  AC = AC || new (window.AudioContext || window.webkitAudioContext)();
  if (AC.state === 'suspended') AC.resume();
  if (!NOISE) {
    NOISE = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    const d = NOISE.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return AC;
}
/* a soft envelope; a paper grain is filtered noise through it, a note is an oscillator */
function envelope(at, dur, vol) {
  const g = AC.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * SET.vol), at + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  g.connect(AC.destination);
  return g;
}
function paper(at, dur, from, to, vol = 1, q = 0.9) {
  const s = AC.createBufferSource(),
    f = AC.createBiquadFilter();
  s.buffer = NOISE;
  f.type = 'bandpass';
  f.Q.value = q;
  f.frequency.setValueAtTime(from, at);
  f.frequency.exponentialRampToValueAtTime(to, at + dur);
  s.connect(f);
  const g = envelope(at, dur, vol);
  f.connect(g);
  s.start(at, Math.random() * 0.5);
  s.stop(at + dur + 0.02);
}
function note(at, freq, dur, vol = 0.6, type = 'sine', to) {
  const o = AC.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  if (to) o.frequency.exponentialRampToValueAtTime(to, at + dur);
  o.connect(envelope(at, dur, vol));
  o.start(at);
  o.stop(at + dur + 0.02);
}
const SOUNDS = {
  tap: t => paper(t, 0.06, 2600 + Math.random() * 1400, 1800, 1.3),
  flip: t => {
    paper(t, 0.16, 900, 4800, 1, 0.7);
    paper(t + 0.12, 0.07, 3600, 1600, 0.8);
  },
  crumple: t => {
    for (let i = 0; i < 7; i++) paper(t + i * 0.028, 0.045, 700 + Math.random() * 2200, 500, 1.1, 2);
  },
  cash: t => {
    paper(t, 0.09, 500, 250, 1.4, 1.5);
    note(t + 0.08, 1568, 0.35, 0.45, 'triangle');
    note(t + 0.16, 2093, 0.55, 0.5, 'triangle');
    note(t + 0.16, 4186, 0.3, 0.12);
  },
  coin: t => {
    note(t, 988, 0.08, 0.35, 'square');
    note(t + 0.08, 1319, 0.3, 0.3, 'square');
  },
  stamp: t => {
    note(t, 160, 0.14, 1.2, 'sine', 60);
    paper(t, 0.08, 800, 300, 1.2);
  },
  heart: t => {
    note(t, 523, 0.18, 0.5);
    note(t + 0.12, 784, 0.35, 0.45);
  },
  punch: t => {
    note(t, 220, 0.11, 1.3, 'sine', 45);
    paper(t, 0.05, 1500, 400, 1.5);
  },
  chime: t => [659, 784, 1047].forEach((f, i) => note(t + i * 0.08, f, 0.4, 0.4, 'triangle')),
  siren: t => {
    for (let i = 0; i < 3; i++) note(t + i * 1.1, 520, 0.9, 0.5, 'square', 780);
  },
  /* the whistle of something coming down, as long as the drop on screen */
  fall: t => note(t, 1500, 2.8, 0.45, 'sine', 250),
  strike: t => [0, 0.5, 1].forEach(d => paper(t + d, 1.8, 4000, 500, 1.2, 1.1)),
  void: t => {
    note(t, 40, 2.4, 1.6, 'sawtooth', 700);
    note(t, 62, 2.4, 1, 'sine', 1100);
    paper(t, 2.4, 200, 5000, 1.5, 1);
  },
  thud: t => {
    note(t, 110, 0.9, 1.4, 'sine', 35);
    paper(t, 0.8, 900, 80, 2, 0.6);
  },
  nuke: t => {
    paper(t, 0.5, 6000, 500, 2.5, 0.4);
    note(t + 1.9, 90, 4, 2, 'sine', 22);
    note(t + 1.9, 55, 5, 1.4, 'triangle', 25);
    paper(t + 2, 1, 500, 60, 3, 0.5);
    paper(t + 2.8, 1, 300, 50, 2.5, 0.5);
    paper(t + 3.7, 1, 220, 50, 2.5, 0.5);
  },
  pencil: t => [0, 0.07, 0.15].forEach(d => paper(t + d, 0.055, 5200, 3400, 0.8, 3)),
};
function sfx(k) {
  if (SET.mute) return;
  try {
    audio();
    if (SFX_FILES[k]) return playFile(k);
    (SOUNDS[k] || SOUNDS.tap)(AC.currentTime);
  } catch (e) {}
}

/* build.py fills this from assets/sfx */
const SFX_FILES = typeof SFXDATA === 'object' ? SFXDATA : {},
  BUFFERS = {};
function playFile(k) {
  const a = audio(),
    play = buf => {
      const src = a.createBufferSource(),
        vol = a.createGain();
      src.buffer = buf;
      vol.gain.value = SET.vol ?? 1;
      src.connect(vol).connect(a.destination);
      src.start();
    };
  if (BUFFERS[k]) return play(BUFFERS[k]);
  /* decoded by hand: some hosts refuse a fetch of a data: link */
  const bytes = Uint8Array.from(atob(SFX_FILES[k]), c => c.charCodeAt(0));
  a.decodeAudioData(bytes.buffer)
    .then(buf => play((BUFFERS[k] = buf)))
    .catch(() => {});
}
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function burst(x, y, list) {
  if (reduced()) return;
  for (let i = 0; i < 7; i++) {
    const e = document.createElement('i'),
      g = list[i % list.length],
      a = -Math.PI * (0.1 + 0.8 * Math.random()),
      r = 34 + Math.random() * 46;
    e.className = g ? 'bit' : 'bit scrap';
    e.textContent = g;
    e.setAttribute('aria-hidden', 'true');
    e.style.left = x + 'px';
    e.style.top = y + 'px';
    document.body.appendChild(e);
    e.animate(
      [
        { transform: 'translate(-50%,-50%) scale(.5)', opacity: 1 },
        {
          transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) rotate(${Math.random() * 240 - 120}deg)`,
          opacity: 1,
          offset: 0.55,
        },
        {
          transform: `translate(${Math.cos(a) * r * 1.2}px,${Math.sin(a) * r + 40}px) rotate(${Math.random() * 360 - 180}deg)`,
          opacity: 0,
        },
      ],
      { duration: 650 + Math.random() * 200, easing: 'cubic-bezier(.2,.8,.4,1)' },
    ).onfinish = () => e.remove();
  }
}
/* [sound, pieces] per kind of button; '' is a paper scrap */
const KIND = {
  page: ['flip', []],
  love: ['heart', ['❤️', '💌', '']],
  pet: ['heart', ['🐾', '']],
  box: ['punch', ['👊', '💥', '']],
  law: ['stamp', ['⚖️', '📜', '']],
  study: ['pencil', ['✏️', '📄', '']],
  market: ['coin', ['📈', '']],
  health: ['chime', ['💚', '']],
  go: ['flip', ['✈️', '🎈', '']],
  luck: ['coin', ['🎲', '🍀', '']],
  crime: ['crumple', ['🕶️', '']],
  spent: ['cash', ['🧾', '💸', '']],
  earned: ['coin', ['🪙', '💵', '']],
  no: ['crumple', ['']],
  paper: ['tap', ['', '', '📄']],
};
function kindOf(a, p = '') {
  if (/^(tab|hubTab|hubSub|hubClose|hub|closeSheet|scNext|tv|tvTab|tvCh|crTab|mapView|mapReg|mkBack|mkRng|toMenu|cont)$/.test(a))
    return 'page';
  if (/^(lv|befriend|chat|reply|prVisit|prLetter)/.test(a) || (a === 'inter' && /hug|flirt|gift|play|talk/.test(p)))
    return 'love';
  if (/^pet/.test(a)) return 'pet';
  if (/^box/.test(a)) return 'box';
  if (/^(cSue|runFor|warGo|warRound|dip|retakeBar|scnPick|sc)$/.test(a)) return 'law';
  if (/^learn/.test(a)) return 'study';
  if (/^(mk|ipo|su|coinBuy|pump|buyTip)/.test(a)) return 'market';
  if (a === 'hlAct') return 'health';
  if (/^casino/.test(a) || p === 'lottery') return 'luck';
  if (a === 'one' || a === 'travel') return 'go';
  if (a === 'doAct') {
    const c = ACTIONS[p] && ACTIONS[p].cat;
    return c === 'crime'
      ? 'crime'
      : p === 'study' || p === 'readbook'
        ? 'study'
        : p === 'exercise' || p === 'checkup'
          ? 'health'
          : 'paper';
  }
  return 'paper';
}
const purseNow = () => (S ? Math.round(S.cash + (S.dirty || 0)) : 0);
let tapped = null;
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-a]');
    if (!b || b.classList.contains('scrim')) return (tapped = null);
    const r = b.getBoundingClientRect();
    lastToast = '';
    tapped = {
      a: b.dataset.a,
      p: b.dataset.p,
      x: e.clientX || r.left + r.width / 2,
      y: e.clientY || r.top + r.height / 2,
      $: purseNow(),
      id: S && S.id,
    };
  },
  true,
);
/* runs after the action, so the money it moved and any refusal pick the sound */
document.addEventListener('click', () => {
  const t = tapped;
  tapped = null;
  if (!t || t.a === 'ageUp' || t.a === 'mapPick') return t && t.a === 'mapPick' && sfx('flip');
  const d = S && S.id === t.id ? purseNow() - t.$ : 0,
    no = /^(Need |No |Not |Too |The treasury needs)|refus|declin|cannot/i.test(lastToast);
  const [snd, bits] = KIND[no ? 'no' : d < 0 ? 'spent' : d > 0 ? 'earned' : kindOf(t.a, t.p)];
  sfx(snd);
  if (bits.length) burst(t.x, t.y, bits);
});

/* ---- ageing up: a page turns while the year is "lived", then the new age lands ---- */
const TIPS = [
  'Turning the page…',
  'Living the year…',
  'Gathering the gossip…',
  'Counting the money…',
  'Watering the friendships…',
  'Filing the paperwork…',
];
function yearFx(a0, a) {
  document.querySelectorAll('.yfx').forEach(e => e.remove());
  const ms = reduced() ? 300 : 1500,
    e = document.createElement('div');
  e.className = 'yfx';
  e.setAttribute('role', 'status');
  e.innerHTML = `<div class="book" aria-hidden="true"><i></i><i></i><i></i></div><small>${TIPS[(a + year()) % TIPS.length]}</small><div class="load"><i style="animation-duration:${ms}ms"></i></div>`;
  document.body.appendChild(e);
  [0, 450, 900].forEach(d => setTimeout(() => sfx('flip'), Math.min(d, ms - 200)));
  setTimeout(() => {
    sfx('chime');
    e.innerHTML = `<b>${a}</b><small>${S ? year() : ''}</small>`;
    e.classList.add('out');
    setTimeout(() => e.remove(), 800);
  }, ms);
}
