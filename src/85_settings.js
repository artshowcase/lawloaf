/* ===== settings + ui sound (synthesised, no files, no speech) ===== */
const SET = (() => {
  let o = {};
  try {
    o = JSON.parse(localStorage.getItem('ll2_set') || '{}');
  } catch (e) {}
  return Object.assign({ mute: false, vol: 0.25, lm: 'both', ts: 1, theme: 'midnight' }, o);
})();
const THEMES = [
  ['midnight', 'Midnight'],
  ['crimson', 'Warlord'],
  ['neon', 'Neon city'],
  ['royal', 'Royal'],
  ['paper', 'Paper'],
];
const saveSet = () => {
  try {
    localStorage.setItem('ll2_set', JSON.stringify(SET));
  } catch (e) {}
  if (!THEMES.some(t => t[0] === SET.theme)) SET.theme = 'midnight';
  const d = document.documentElement;
  d.style.setProperty('--ts', SET.ts);
  d.setAttribute('data-theme', SET.theme);
};
saveSet();
ACT.setMute = () => {
  SET.mute = !SET.mute;
  saveSet();
  render();
};
ACT.setTheme = t => {
  SET.theme = t;
  saveSet();
  render();
};
ACT.setLM = m => {
  SET.lm = m;
  saveSet();
  render();
};
ACT.setTS = d => {
  SET.ts = clamp(+(SET.ts + +d).toFixed(2), 0.85, 1.3);
  saveSet();
  render();
};
const SETTINGS_HTML =
  () => `<div class="card"><h3>Display</h3><div class="sm mut">Foreign language lines</div><div class="row mt">${[
    ['both', 'Native + translation'],
    ['trans', 'Translation only'],
    ['native', 'Native only'],
  ]
    .map(
      ([k, l]) =>
        `<button class="btn ${SET.lm === k ? 'pri' : ''}" data-a="setLM" data-p="${k}" style="text-align:center;font-size:12px">${l}</button>`,
    )
    .join('')}</div>
 <div class="row sp mt"><span>Text size ${Math.round(SET.ts * 100)}%</span><span style="display:flex;gap:6px"><button class="tile" style="width:48px" data-a="setTS" data-p="-0.05" aria-label="Smaller">A−</button><button class="tile" style="width:48px" data-a="setTS" data-p="0.05" aria-label="Larger">A+</button></span></div>
 <div class="sm mut mt">Theme</div><div class="themes">${THEMES.map(
   ([k, l]) =>
     `<button class="swat s-${k} ${SET.theme === k ? 'on' : ''}" data-a="setTheme" data-p="${k}" aria-pressed="${SET.theme === k}"><i></i>${l}</button>`,
 ).join('')}</div>
 <div class="row sp mt"><span>Sound effects</span><button class="tile" style="width:90px" data-a="setMute">${SET.mute ? 'Muted' : 'On'}</button></div><small>Strike sounds made with elevenlabs.io</small></div>`;
