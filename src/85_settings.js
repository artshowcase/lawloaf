/* ===== settings + ui sound (recorded clips only, no speech) ===== */
const SET = (() => {
  let o = {};
  try {
    o = JSON.parse(localStorage.getItem('ll2_set') || '{}');
  } catch (e) {}
  // Midnight used to be the default and got saved for everyone; move those saves to Paper once
  if (!o.tv && o.theme === 'midnight') delete o.theme;
  return Object.assign({ mute: false, vol: 0.25, lm: 'both', ts: 1, theme: 'paper' }, o, { tv: 1 });
})();
const THEMES = [
  ['paper', 'Paper'],
  ['midnight', 'Midnight'],
  ['void', 'Void'],
  ['graphite', 'Graphite'],
  ['plum', 'Plum'],
  ['ash', 'Ash'],
  ['jade', 'Jade'],
  ['snowfall', 'Snowfall'],
  ['gingerbread', 'Gingerbread'],
  ['redknit', 'Red Knit'],
  ['crimson', 'Warlord'],
  ['neon', 'Neon city'],
  ['royal', 'Royal'],
];
const saveSet = () => {
  try {
    localStorage.setItem('ll2_set', JSON.stringify(SET));
  } catch (e) {}
  if (!THEMES.some(t => t[0] === SET.theme)) SET.theme = 'paper';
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
     `<button class="swat ${SET.theme === k ? 'on' : ''}" data-a="setTheme" data-p="${k}" aria-pressed="${SET.theme === k}"><span class="pv" data-theme="${k}" aria-hidden="true"><i></i><i></i><i></i><i></i></span>${l}</button>`,
 ).join('')}</div>
 <div class="row sp mt"><span>Sound effects ${Math.round((SET.vol ?? 0.25) * 100)}%</span><span style="display:flex;gap:6px"><button class="tile" style="width:48px" data-a="setVol" data-p="vol|-0.05" aria-label="Sound effects quieter">−</button><button class="tile" style="width:48px" data-a="setVol" data-p="vol|0.05" aria-label="Sound effects louder">+</button><button class="tile" style="width:90px" data-a="setMute">${SET.mute ? 'Muted' : 'On'}</button></span></div>
 <div class="row sp mt"><span>Chatter ${Math.round((SET.cvol ?? 0.15) * 100)}%</span><span style="display:flex;gap:6px"><button class="tile" style="width:48px" data-a="setVol" data-p="cvol|-0.05" aria-label="Chatter quieter">−</button><button class="tile" style="width:48px" data-a="setVol" data-p="cvol|0.05" aria-label="Chatter louder">+</button><button class="tile" style="width:90px" data-a="setChat">${SET.chatOff ? 'Muted' : 'On'}</button></span></div>
 <div class="row sp mt"><span>Music ${Math.round((SET.mvol ?? 0.15) * 100)}%</span><span style="display:flex;gap:6px"><button class="tile" style="width:48px" data-a="setVol" data-p="mvol|-0.05" aria-label="Music quieter">−</button><button class="tile" style="width:48px" data-a="setVol" data-p="mvol|0.05" aria-label="Music louder">+</button><button class="tile" style="width:90px" data-a="setMusic">${SET.musicOff ? 'Muted' : 'On'}</button></span></div>
 <div class="sm mut">Chatter is a wordless murmur when someone replies. Music is silent until a track is added.</div><small>Strike sounds made with elevenlabs.io</small></div>`;
