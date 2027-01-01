/* ===== feel: recorded sounds only (ElevenLabs files in assets/sfx), a burst per kind of button, and the age-up loading page ===== */
let AC = null;
function audio() {
  AC = AC || new (window.AudioContext || window.webkitAudioContext)();
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
function recorded(k) {
  if (SET.mute || !SFX_FILES[k]) return;
  try {
    playFile(k);
  } catch (e) {}
}
/* a message has its own sound, every button shares one; a missing file is silence, never a made-up sound */
function sfx(k) {
  recorded(k === 'chime' || k === 'notify' ? 'notify' : 'tap');
}

/* build.py fills this from assets/sfx */
const SFX_FILES = typeof SFXDATA === 'object' ? SFXDATA : {},
  BUFFERS = {},
  PLAYING = new Set();
function playFile(k, gain) {
  const a = audio(),
    play = buf => {
      const src = a.createBufferSource(),
        vol = a.createGain();
      src.buffer = buf;
      /* strikes should be felt: the game's quiet default is for clicks */
      vol.gain.value = gain ?? Math.min(1, (SET.vol ?? 0.25) * (k === 'tap' ? 1.5 : 3));
      src.connect(vol).connect(a.destination);
      src.start();
      PLAYING.add(src);
      src.onended = () => PLAYING.delete(src);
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
  if (document.querySelector('.boom')) return;
  if (!t || t.a === 'ageUp' || t.a === 'chTap' || t.a === 'mapPick') return t && t.a === 'mapPick' && sfx('flip');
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
