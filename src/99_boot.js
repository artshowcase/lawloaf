/* ===== boot + dev tools ===== */
/*DEV*/
function devMount() {
  const t = $('.top');
  if (!t || $('.dev')) return;
  t.insertAdjacentHTML('beforeend', '<button class="dev" data-a="devOpen" aria-label="Developer panel">🛠</button>');
}
ACT.devOpen = () =>
  sheet(
    `<h2>Dev panel</h2>${btn('devCash', '', '+ $100,000')}${btn('devAge', '', 'Age +5 years')}${btn('devPres', '', 'Become president')}${btn('devCrisis', '', 'Trigger crisis')}${btn('devHair', '', 'Hair tuner')}${btn('devBar', '', 'Bar exam now')}${btn('admOpen', '', 'Admin panel', 'wealth, NPCs, world, saves')}<div class="sm mut">seed ${S.seed}</div>`,
  );
ACT.devCash = () => {
  S.cash += 1e5;
  S.cheat = true;
  closeSheet();
  render();
};
ACT.devAge = () => {
  for (let i = 0; i < 5; i++) {
    S.t += 12;
    S.ap = 3;
  }
  yearEnd(age());
  closeSheet();
  render();
};
ACT.devPres = () => {
  S.flags.barPassed = 1;
  if (S.t < 35 * 12) S.t = 35 * 12;
  closeSheet();
  startPres();
};
ACT.devCrisis = () => {
  if (S.pres) {
    startCrisis();
    closeSheet();
    render();
  } else toast('Presidency only');
};
ACT.devBar = () => {
  closeSheet();
  startBar();
};
ACT.devHair = () =>
  sheet(
    `<h2>Hair tuner</h2><select class="field" id="dh">${HAIRIDS.map(i => `<option>${i}</option>`).join('')}</select><div class="c">${avatarHTML(S, 160)}</div><label>x <input type="range" min="-10" max="10" step=".25" id="dx"></label><label>y <input type="range" min="-10" max="10" step=".25" id="dy"></label><label>scale <input type="range" min=".8" max="1.2" step=".01" id="ds" value="1"></label>${btn('devHairSet', '', 'Apply to my character')}${btn('devHairCopy', '', 'Copy offsets')}`,
  );
ACT.devHairSet = () => {
  const id = $('#dh').value;
  S.look.h = id;
  HAIR[id].ox = +$('#dx').value;
  HAIR[id].oy = +$('#dy').value;
  HAIR[id].sc = +$('#ds').value;
  ACT.devHair();
};
ACT.devHairCopy = () => {
  const id = $('#dh').value;
  navigator.clipboard && navigator.clipboard.writeText(JSON.stringify({ id, ox: HAIR[id].ox, oy: HAIR[id].oy, sc: HAIR[id].sc }));
  toast('Copied');
};
/*ENDDEV*/
if (typeof devMount === 'undefined') var devMount = () => {};
/* hosted copy only: newest from the network, the cached page when offline */
if (location.protocol === 'https:' && location.hostname.endsWith('github.io') && navigator.serviceWorker)
  navigator.serviceWorker.register('sw.js').catch(() => {});
cloudInit().finally(() => render());
render();
/* the loading page stays until the pictures are decoded, and long enough to be seen */
(async () => {
  const bar = $('#bootBar'),
    tip = $('#bootTip'),
    keys = Object.keys(ATL);
  let done = 0;
  const step = () => (bar.style.width = Math.round((++done / (keys.length + 1)) * 100) + '%');
  const least = new Promise(r => setTimeout(r, 1800));
  const art = keys.map(k => {
    const d = document.createElement('div');
    d.className = 'atl-' + k;
    document.body.appendChild(d);
    const u = getComputedStyle(d).backgroundImage.slice(5, -2),
      im = new Image();
    d.remove();
    im.src = u;
    return im
      .decode()
      .catch(() => {})
      .then(() => {
        step();
        tip.textContent = ['Sharpening the pencils…', 'Ironing the suits…', 'Feeding the pets…', 'Printing the newspaper…'][
          done % 4
        ];
      });
  });
  await Promise.race([Promise.all(art), new Promise(r => setTimeout(r, 6000))]);
  step();
  await least;
  const b = $('#boot');
  /* tests drive the game directly, so they skip the start screen */
  if (!navigator.webdriver && !$('#gate18')) introShow();
  b.classList.add('out');
  setTimeout(() => b.remove(), 400);
})();
setTimeout(() => {
  if (cloudBusy) {
    cloudBusy = false;
    if (!S && !$('#crName')) render();
  }
}, 6000);
adultGate();
