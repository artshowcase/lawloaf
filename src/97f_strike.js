/* ===== strike room: pick a country, send missiles, then the bomb ===== */
/* [id, name, price, kind, share of the people lost, damage out of 100] */
const ORD = [
  ['x59', 'X-59 cruise missile', 2e5, 'm', 0.00004, 8],
  ['kalibr', 'Kalibr', 5e5, 'm', 0.00008, 11],
  ['iskander', 'Iskander', 1e6, 'm', 0.00012, 14],
  ['x101', 'X-101', 2e6, 'm', 0.0002, 17],
  ['oniks', 'Oniks', 2.5e6, 'm', 0.0002, 19],
  ['kinzhal', 'Kinzhal hypersonic', 6e6, 'm', 0.0004, 26],
  ['zircon', 'Zircon hypersonic', 9e6, 'm', 0.0005, 30],
  ['x22', 'X-22 heavy', 1.2e7, 'm', 0.0008, 34],
  ['x55', 'X-55 strategic', 1.5e7, 'm', 0.001, 38],
  ['tactical', 'Tactical nuke', 5e7, 'n', 0.01, 50],
  ['atomic', 'Atomic bomb', 1.5e8, 'n', 0.04, 70],
  ['boosted', 'Boosted fission bomb', 3e8, 'n', 0.07, 80],
  ['neutron', 'Neutron bomb', 6e8, 'n', 0.15, 75],
  ['hydrogen', 'Hydrogen bomb', 8e8, 'n', 0.18, 100],
  ['slbm', 'Submarine-launched warhead', 1e9, 'n', 0.2, 100],
  ['mirv', 'MIRV, many warheads', 1.5e9, 'n', 0.35, 100],
  ['anti', 'Antimatter device', 5e10, 'a', 1, 100],
];
const ordOf = id => ORD.find(o => o[0] === id);
const stock = () => (X().stock = X().stock || {});
/* the old black market warheads are still usable */
const ordHas = id => (stock()[id] || 0) + (id === 'atomic' ? arsenal().n : 0);
const nukeCount = () => ORD.reduce((s, o) => s + (o[3] === 'm' ? 0 : ordHas(o[0])), 0);
function useUp(id) {
  if (stock()[id]) stock()[id]--;
  else if (id === 'atomic' && arsenal().n) arsenal().n--;
}
const erased = () => (W_().gone = W_().gone || {});
const hurtOf = () => (W_().hurt = W_().hurt || {});
const canStrike = () => age() >= 18 && !inside() && !S.ended && (!!S.pres || canArm());

/* everything gives way to the map: zoom on the target, slow red warning, the bomb, then the count */
/* pop is [name, people before, people after] */
function boom(kind, text, pop) {
  document.querySelector('.boom')?.remove();
  const still = reduced(),
    nuke = kind === 'n',
    anti = kind === 'a',
    fall = nuke ? 2800 : anti ? 3200 : 2600 /* the drop, or the missiles' flight */,
    implode = anti ? 2400 : 0,
    white = nuke || anti ? 2000 : 0,
    ground = kind === 'n' ? 0.66 : 0.5 /* the cloud needs headroom, the others sit clear of the counter */,
    pace = nuke ? 0.55 /* the cloud grows at about half speed */ : 1,
    warn = still || !pop ? 0 : nuke || anti ? 3600 : 2400,
    hit = still ? 0 : warn + fall,
    flashAt = hit + (still ? 0 : implode),
    burst = still ? 0 : flashAt + white,
    life = burst + (nuke ? 12500 : anti ? 9500 : 6000),
    e = document.createElement('div'),
    fmt = v => Math.round(v).toLocaleString('en-US');
  e.className = 'boom ' + kind + (pop ? ' onmap' : '');
  e.style.setProperty('--warn', warn + 'ms');
  e.style.setProperty('--ground', ground);
  e.style.setProperty('--fall', fall + 'ms');
  e.style.setProperty('--hit', flashAt + 'ms');
  e.style.setProperty('--burst', burst + 'ms');
  e.style.setProperty('--flash', white + 1400 + 'ms');
  e.style.setProperty('--life', life + 'ms');
  e.setAttribute('role', 'alert');
  e.innerHTML = `${pop ? mapSVG(pop[0]).replace(' id="mapsvg"', '') : ''}${warn ? `<div class="bwarn"><i></i><p>⚠ ${kind === 'm' ? 'Missile' : 'Launch'} detected<br>Target: ${esc(pop[0])}</p></div>` : ''}${nuke ? '<span class="drop" aria-hidden="true">💣</span>' : anti ? '<span class="drop" aria-hidden="true">🌌</span>' : ''}<canvas class="mush" aria-hidden="true"></canvas><div class="word"><p>${esc(text)}</p>${
    pop
      ? `<div class="toll"><small>👥 Population of ${esc(pop[0])}</small><b>${fmt(pop[1])}</b><em>−${fmt(pop[1] - pop[2])}</em></div>`
      : ''
  }<small class="skip">tap to close</small></div>`;
  e.onclick = ev => {
    ev.stopPropagation();
    e.remove();
    /* closing the strike also cuts its long rumble */
    PLAYING.forEach(s => s.stop());
  };
  document.body.appendChild(e);
  const cv = e.querySelector('.mush'),
    draw = nuke ? mushroom(cv, ground) : strikeFx(cv, kind, ground),
    born = Date.now();
  let drawn = 0;
  const frame = now => {
    /* reduced motion gets one still picture of the grown cloud */
    /* the cloud counts from when the white clears, the others from the moment of impact */
    const t = still ? (nuke ? 4 : anti ? 7 : 1.3) : ((Date.now() - born - (nuke ? burst : hit)) / 1000) * pace;
    /* a grown cloud barely moves, so half the frames are enough */
    if (!(nuke && t > 3 && now - drawn < 30)) {
      drawn = now || 0;
      draw(t);
    }
    if (!still && e.isConnected) requestAnimationFrame(frame);
  };
  frame();
  const later_ = (ms, fn) => setTimeout(() => e.isConnected && fn(), Math.max(0, ms));
  /* strikes only ever play recordings from assets/sfx, never a made-up sound */
  later_(warn, () => recorded(kind === 'm' ? 'strike' : 'fall'));
  if (anti) later_(hit, () => recorded('void'));
  if (kind === 'm') [0, 500, 1000].forEach(ms => later_(hit + ms, () => recorded('thud')));
  else later_(flashAt, () => recorded('nuke'));
  if (warn) recorded('siren');
  if (pop) {
    const map = e.querySelector('.map'),
      [x, y] = mapXY(C(pop[0])),
      start = Date.now(),
      aim = () => {
        const p = still ? 1 : clamp((Date.now() - start) / 1400, 0, 1),
          w = 1000 - 860 * (1 - (1 - p) ** 3),
          h = (w * innerHeight) / innerWidth;
        map.setAttribute('viewBox', `${x - w / 2} ${y - h * ground} ${w} ${h}`);
        map.style.setProperty('--u', w / 500);
        if (p < 1 && e.isConnected) requestAnimationFrame(aim);
      };
    aim();
    const out = e.querySelector('.toll b'),
      from = Date.now() + burst + (still ? -9000 : 500);
    const tick = setInterval(() => {
      const p = clamp((Date.now() - from) / 5000, 0, 1);
      out.textContent = fmt(pop[1] - (pop[1] - pop[2]) * (1 - (1 - p) ** 3));
      if (p >= 1 || !e.isConnected) clearInterval(tick);
    }, 40);
  }
  setTimeout(() => e.remove(), life);
}

let STRIKE = '',
  LASTHIT = null;
const picker = () =>
  `<label class="lab" for="stTarget"><span>Target country</span></label><select id="stTarget"><option value="">Pick a country</option>${WORLD.filter(
    c => c.n !== S.loc && !erased()[c.n],
  )
    .map(c => `<option ${c.n === STRIKE ? 'selected' : ''}>${esc(c.n)}</option>`)
    .join('')}</select>`;
function strikeSheet(note) {
  const n = STRIKE && STRIKE !== S.loc && !erased()[STRIKE] ? STRIKE : '',
    down = n ? Math.min(100, hurtOf()[n] || 0) : 0,
    mine = k => ORD.filter(o => o[3] === k && ordHas(o[0])),
    fire = (o, label) => btn('fire', o[0], `${label} ${o[1]}`, ordHas(o[0]) + ' ready', o[3] === 'm' ? '' : 'warn'),
    shop = (title, k) =>
      `<details data-fold="shop${k}"><summary>${title}</summary>${ORD.filter(o => o[3] === k)
        .map(o =>
          btn(
            'ordBuy',
            o[0],
            `${k === 'm' ? '🚀' : k === 'n' ? '💣' : '🌌'} ${o[1]}`,
            money(o[2]) + (ordHas(o[0]) ? ' · you have ' + ordHas(o[0]) : ''),
          ),
        )
        .join('')}</details>`;
  let h = `<h2>🎯 Strike room</h2>${note || ''}${picker()}`;
  if (n) {
    h += `<div class="popbox${LASTHIT?.n === n ? ' hit' : ''}"><small>👥 Population of ${esc(n)}</small>${popTag(n)}${LASTHIT?.n === n ? `<em>▼ ${LASTHIT.lost.toLocaleString('en-US')} just now</em>` : ''}</div>${meter(down, 'Damage', down > 60 ? 'bad' : 'warn')}`;
    if (held().includes(n)) h += '<p class="sm mut">This land is already yours.</p>';
    else {
      h += `<h3>1. Send missiles</h3>${
        mine('m')
          .map(o => fire(o, '🚀'))
          .join('') || '<p class="sm mut">No missiles. Buy some below.</p>'
      }`;
      h += `<h3>2. Finally, drop the bomb</h3>${[...mine('n'), ...mine('a')].map(o => fire(o, o[3] === 'a' ? '🌌' : '💣')).join('') || '<p class="sm mut">No bombs yet.</p>'}`;
      if (down >= 100 && S.pres)
        h += `<div class="card"><b>${esc(n)} surrenders.</b>${btn('occupy', n, 'Military occupation')}${btn('puppet', n, 'Puppet government')}${btn('plunder', n, 'Strip it and leave')}</div>`;
    }
  }
  if (ordHas('anti')) h += btn('threaten', '', '🌌 Threaten the whole world', 'once a year', 'warn');
  h += `<h3>Buy</h3>${shop('🚀 Missiles', 'm')}${shop('💣 Nukes', 'n')}${shop('🌌 Antimatter', 'a')}${btn('closeSheet', '', 'Close')}`;
  sheet(h);
  $('#stTarget').onchange = e => {
    STRIKE = e.target.value;
    strikeSheet();
  };
}
ACT.strike = n => {
  if (!canStrike()) return toast('You need to be president, a billionaire or own a military base');
  if (n) STRIKE = n;
  strikeSheet();
};
ACT.ordBuy = id => {
  const o = ordOf(id);
  if (!o || !canStrike()) return;
  /* a president spends the treasury first */
  if (S.pres && treasury() >= o[2]) S.pres.tr -= o[2];
  else if (!pay(o[2], true)) return;
  stock()[id] = (stock()[id] || 0) + 1;
  if (!S.pres) addHeat(o[3] === 'm' ? 5 : 20);
  save();
  render();
  strikeSheet(`<p class="good">${esc(o[1])} delivered.</p>`);
};
ACT.fire = id => {
  const o = ordOf(id),
    n = STRIKE;
  if (!o || !canStrike() || !ordHas(id) || !n || n === S.loc || erased()[n] || held().includes(n)) return;
  const [, name, , kind, share, dmg] = o;
  useUp(id);
  const b = blocs();
  setRel(n, 'war');
  if (kind === 'm' && protectedNato(n) && chance(0.3)) {
    save();
    return strikeSheet(`<p class="bad">NATO shot your ${esc(name)} down.</p>`);
  }
  const lost = killPop(n, kind === 'a' ? popNow(n) : popNow(n) * share * (0.7 + rnd() * 0.6));
  hurtOf()[n] = (hurtOf()[n] || 0) + dmg;
  const gone = lost.toLocaleString('en-US');
  let note = `<p class="bad">${esc(name)} hits ${esc(n)}. ${gone} people are gone.</p>`;
  if (kind === 'm') {
    b.threat = clamp(b.threat + 4);
    fx({ m: -3, pub: -2 });
  } else {
    S.flags.kills = (S.flags.kills || 0) + lost;
    (W_().irr = W_().irr || {})[n] = S.t + 120;
    b.threat = clamp(b.threat + (kind === 'a' ? 100 : 40));
    fx({ m: kind === 'a' ? -100 : -60, pub: -35, pol: -25, und: 20 });
    publish(
      kind === 'a' ? n + ' no longer exists. ' + S.name + ' did it' : S.name + ' drops a ' + name.toLowerCase() + ' on ' + n,
      'world',
      'bad',
    );
    logAdd(`You used the ${name.toLowerCase()} on ${n}. ${gone} people are gone.`, 'b');
    /* a nuclear power answers */
    if (kind === 'n' && C(n).mil >= 5 && chance(0.4)) {
      const home = killPop(S.loc, popNow(S.loc) * 0.02);
      fx({ H: -20, app: -10 });
      note += `<p class="bad">They fire back. ${home.toLocaleString('en-US')} of your own people are lost.</p>`;
    }
  }
  if (kind === 'a') {
    erased()[n] = 1;
    delete realms()[n];
    STRIKE = '';
  }
  if (W_().war?.n === n && (kind === 'a' || hurtOf()[n] >= 100)) W_().war = null;
  save();
  render();
  LASTHIT = { n, lost };
  const said = worldReacts(kind === 'a' ? 'erase' : kind === 'n' ? 'nuke' : 'missile', n);
  /* your own ministers have opinions too */
  note += reactBlock(said) + cabinetSays(kind, n);
  save();
  strikeSheet(note);
  const after = popNow(n);
  boom(kind, kind === 'a' ? n + ' is gone' : kind === 'n' ? 'Detonation over ' + n : 'Missile strike on ' + n, [
    n,
    after + lost,
    after,
  ]);
};
ACT.threaten = () => {
  if (!ordHas('anti') || !canStrike()) return;
  if (X().threatened === age()) return toast('They are still paying for the last one');
  X().threatened = age();
  if (S.pres) S.pres.tr = treasury() + 2e10;
  else earn(2e10, true);
  const b = blocs();
  b.lifted = S.t + 60;
  b.timer = 0;
  delete b.invasion;
  b.threat = 100;
  fx({ fame: 20, m: -30, pol: -10 });
  publish('Every government on earth kneels to ' + S.name, 'world', 'bad');
  save();
  render();
  strikeSheet('<p class="good">Every capital pays. $20B arrives and the sanctions vanish.</p>');
};
askFirst(
  'fire',
  id => ordOf(id)?.[3] !== 'm' && STRIKE && `Use the ${ordOf(id)[1].toLowerCase()} on ${STRIKE}? This cannot be undone.`,
);
askFirst('threaten', () => 'Threaten every country at once?');
