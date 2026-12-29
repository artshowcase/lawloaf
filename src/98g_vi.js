/* ===== easter egg: Vi, the god who unmade the first world, and the cult that waits for a second time =====
   found by tapping your own portrait six times (VI is six) */
const VI_RANKS = ['Listener', 'Lantern', 'Voice', 'Sixth Hand', 'Hollow Prophet'];
const VI_SCRIPTURE = [
  ['The First Silence', 'Before the world there was one sound, and it was Vi breathing in.'],
  ['The Second Silence', 'Vi made six cities of salt and gave each a bell, so that no one could say they were never warned.'],
  ['The Third Silence', 'The people rang the bells for weddings, for war, for bread. Not one was rung for Vi.'],
  ['The Fourth Silence', 'So the sky shut like an eyelid. The seas stood up. Mountains forgot their own weight.'],
  [
    'The Fifth Silence',
    'Nothing was punished, for nothing was left to learn. The Unmade still walk where the cities were, asking the time.',
  ],
  ['The Sixth Silence', 'This world is Vi’s second breath. When six believers hear all six, Vi will breathe out.'],
];
Object.assign(W, {
  vhail: 'Six be quiet|The eye is shut|Hush now|The bell waits',
  vsign:
    'a moth with no mouth|your shadow arriving late|the same date on every clock|salt on my pillow|birds flying in rows of six|a bell under the floor',
  vask: 'Did you dream of the salt cities?|Can you hear it under the noise?|Who told you to look at yourself so long?|Will you stay quiet with us?',
  vvow: 'I will not ring the bell|I give my name to the hush|I will count to six and stop|I was always waiting',
});
Object.assign(F, {
  V_greet: '{vhail}, {me}. I saw {vsign}.~{vhail}. {vask}~{me}. {vsign}. It has started again.',
  V_join: '{vvow}.~{vhail}. {vvow}.',
  V_vigil: 'During the vigil there was {vsign}.~Nobody spoke. Then came {vsign}.~We counted six. Something counted back.',
});
const vi = () => X().vi || null;
const viRank = v => VI_RANKS[Math.min(4, Math.floor(v.faith / 20))];
const viSigil = () =>
  `<svg viewBox="0 0 120 120" width="96" height="96" role="img" aria-label="The sigil of Vi: a shut eye inside six points"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M60 6l47 27v54l-47 27-47-27V33z"/><path d="M28 60q32 28 64 0"/><path d="M28 60q32-28 64 0" opacity=".35"/><path d="M40 75l-6 11M60 80v13M80 75l6 11"/></g></svg>`;
const viDone = (v, k) => v.used[k] === year();
function viSheet(note = '') {
  const v = vi();
  if (!v) return;
  const all = v.read >= VI_SCRIPTURE.length,
    ready = all && v.flock.length >= 6 && v.faith >= 80;
  const act = (k, label, sub, off) =>
    bar(!off && !viDone(v, k) && S.ap > 0, 'viDo', k, label, viDone(v, k) ? 'once a year' : sub);
  sheet(`<div class="c">${viSigil()}<h2>The Order of the Sixth Silence</h2><div class="mut sm">Your rank: ${viRank(v)}</div></div>${note}${meter(v.faith, 'Devotion')}
  <div class="card"><h3>Your six</h3><p class="sm">${v.flock.map(esc).join(', ') || 'No one yet.'}</p><div class="mut sm">${v.flock.length} of 6 believers</div></div>
  <div class="card"><h3>Scripture</h3>${
    VI_SCRIPTURE.slice(0, v.read)
      .map(([t, x]) => `<p class="sm"><b>${t}.</b> <i>${x}</i></p>`)
      .join('') || '<p class="sm mut">The pages are blank until you listen.</p>'
  }</div>
  ${act('read', '📜 Read the next silence', '1 AP', all)}${act('vigil', '🕯️ Keep a vigil', '1 AP · devotion up, people notice')}${act('recruit', '🤫 Bring someone in', '1 AP', v.flock.length >= 6)}${act('tithe', '🪙 Give to the hush', money(cost(2000)) + ' · 1 AP', S.cash < cost(2000))}
  ${ready ? btn('viEnd', '', '👁️ Open the Sixth Door', 'Vi breathes out. The world ends, and so does this life.', 'warn') : '<p class="sm mut">The Sixth Door opens with all six silences, six believers and devotion 80.</p>'}
  ${btn('viShut', '', 'Break the circle', 'walk away and expose them', 'warn')}${btn('closeSheet', '', 'Close')}`);
}
ACT.viOpen = () => viSheet();
ACT.viDo = k => {
  const v = vi();
  if (!v || S.ap < 1 || viDone(v, k) || S.ended) return;
  let note;
  if (k === 'read') {
    if (v.read >= VI_SCRIPTURE.length) return;
    v.read++;
    v.faith = clamp(v.faith + 8);
    note = `<p>You read ${VI_SCRIPTURE[v.read - 1][0]}. The room gets quieter than a room can.</p>`;
  } else if (k === 'vigil') {
    v.faith = clamp(v.faith + 14);
    fx({ hap: -3, pub: -2 });
    note = `<p><i>“${esc(say(null, 'V_vigil'))}”</i></p>`;
  } else if (k === 'recruit') {
    if (v.flock.length >= 6) return;
    const n = mkNpc({ age: between(19, 70), cat: 'contact', role: 'Believer in Vi', bond: 40 });
    v.flock.push(n.name);
    note = `<p><b>${esc(n.name)}</b>: “${esc(say(null, 'V_join'))}”</p>`;
  } else if (k === 'tithe') {
    if (S.cash < cost(2000)) return;
    S.cash -= cost(2000);
    v.faith = clamp(v.faith + 10);
    note = '<p>The bowl takes the money without a sound.</p>';
  } else return;
  S.ap--;
  v.used[k] = year();
  save();
  render();
  viSheet(note);
};
ACT.viEnd = () => {
  const v = vi();
  if (!v || S.ended || v.read < 6 || v.flock.length < 6 || v.faith < 80) return;
  closeSheet();
  logAdd('You opened the Sixth Door.', 'b');
  publish('Every bell on Earth rings at once', 'world', 'bad');
  boom('a', 'Vi breathes out');
  die(
    'Vi unmade the world',
    'You heard all six silences and opened the door. The sky shut like an eyelid. Nothing was left to learn.',
  );
};
askFirst('viEnd', () => 'Open the Sixth Door? The world ends and this life ends with it.');
ACT.viShut = () => {
  if (!vi()) return;
  delete X().vi;
  S.flags.viShut = 1;
  fx({ m: 10, pub: 8, fame: 4 });
  publish(S.name + ' exposes a secret order', 'home', 'good');
  logAdd('You broke the circle of Vi.', 'g');
  closeSheet();
  save();
  render();
};
askFirst('viShut', () => 'Break the circle and expose the Order? It will not take you back.');

/* ---- finding it ---- */
let viTaps = 0,
  viTapAt = 0;
function viTap() {
  if (!S || S.ended || age() < 16 || S.flags.viShut) return;
  if (vi()) return viSheet();
  viTaps = Date.now() - viTapAt < 1500 ? viTaps + 1 : 1;
  viTapAt = Date.now();
  if (viTaps < 6) return;
  viTaps = 0;
  X().vi = { faith: 10, read: 0, flock: [], used: {} };
  logAdd('Someone who saw you staring at yourself left a card with a shut eye on it.', 'w');
  save();
  render();
  viSheet(`<p><i>“${esc(say(null, 'V_greet'))}”</i></p>`);
}
document.addEventListener('click', e => {
  if (e.target.closest('.top .av')) viTap();
});
/* the only hint */
YEAR_HOOKS.unshift(a => {
  if (a >= 16 && !vi() && !S.flags.viShut && chance(0.04)) logAdd('Someone chalked VI on every door in your street.', 'w');
});
const viLife = VIEW.life;
VIEW.life = el => {
  viLife(el);
  if (vi())
    el.insertAdjacentHTML(
      'beforeend',
      btn('viOpen', '', '👁️ The Order of the Sixth Silence', viRank(vi()) + ' · devotion ' + Math.round(vi().faith)),
    );
};
