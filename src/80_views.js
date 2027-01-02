/* ===== views: menu, creator, life, work, world, me ===== */
let CR = null;
/* the draft (Looks, talents, rerolls left) survives reopening the creator, so none of it can be farmed */
const DKEY = 'civ_draft';
const newStats = () => {
  const st = {};
  'ICPLSH'.split('').forEach(k => (st[k] = clamp(Math.round(30 + Math.random() * 50 + (k === 'H' ? 10 : 0)), 10, 95)));
  return st;
};
function draft() {
  try {
    const d = JSON.parse(lsGet(DKEY));
    if (d && d.looks >= 1 && d.looks <= 100 && d.stats) return d;
  } catch (e) {}
  const d = { looks: Math.random() < 1e-12 ? 100 : 1 + Math.floor(Math.random() * 99), stats: newStats(), rolls: 3 };
  d.cn = pick(WORLD).n;
  d.moves = 3;
  lsSet(DKEY, JSON.stringify(d));
  return d;
}
VIEW.menu = el => {
  const sv = loadSave(),
    live = sv && !sv.ended;
  el.innerHTML = `<div class="body home"><img class="gameicon" src="${LOGO}" alt=""><h1 class="c" style="margin:6px 0 2px">Civilized</h1><p class="c mut">Build a life. Make choices. Live with what follows.</p>
  ${live ? `<div class="card"><div class="who-me">${avatarHTML(sv, 64)}<div><b>${esc(sv.name)}</b><div class="mut sm">Age ${Math.floor(sv.t / 12)} · ${esc(jobTitle(sv.job, sv.loc))} · ${esc(sv.loc)}</div></div></div>${cloudBusy ? '<div class="sm mut">Checking your cloud save…</div>' : btn('cont', '', 'Continue', '', 'pri')}</div>` : btn('newLife', '', 'New life', '', 'pri')}
  ${SAVEERR ? `<div class="card sm bad">${esc(SAVEERR)}</div>` : ''}${live ? `<div class="duo">${btn('newLife', '', 'New life')}${btn('impOpen', '', 'Import a save')}</div><p class="c sm mut" style="margin:0 0 14px">A new life replaces this one when you press Begin.</p>` : btn('impOpen', '', 'Import a save')}
  <div class="card mt"><h3>Account</h3><div class="acct"><span class="sm">${esc(cloudMsg || 'Local save')} · Playing as <b>${esc(ACC)}</b></span>${btn('accOpen', '', 'Switch')}</div></div></div>`;
};
ACT.accOpen = () =>
  sheet(
    `<h2>Switch account</h2><input class="field" id="acc" value="${esc(ACC)}" maxlength="20" aria-label="Account name">${btn('setAcc', '', 'Switch account', '', 'pri')}`,
  );
ACT.setAcc = () => {
  const v = $('#acc').value.trim() || 'main';
  closeSheet();
  ACC = v;
  try {
    localStorage.setItem('civ_acc', v);
  } catch (e) {}
  S = null;
  cloudBusy = true;
  toast('Account: ' + v);
  cloudInit().finally(render);
  render();
};
ACT.cont = () => {
  if (cloudBusy) return;
  S = loadSave();
  if (S) {
    render();
    replayPending();
    if (S.flags.x?.box?.fight && !_sheetOpen) boxDraw();
  }
};
ACT.newLife = () => {
  const sv = loadSave();
  if (sv && !sv.ended)
    return sheet(
      `<h2>Replace your current life?</h2><p>${esc(sv.name)}, age ${Math.floor(sv.t / 12)}, will be overwritten when you press Begin life.</p>${btn('newLifeGo', '', 'Yes, start over', '', 'warn')}${btn('closeSheet', '', 'Keep my life')}`,
    );
  ACT.newLifeGo();
};
ACT.newLifeGo = () => {
  closeSheet();
  const g = 'm',
    d = draft();
  // saved with the draft, so leaving the screen cannot buy more rerolls
  if (!CMAP[d.cn]) {
    d.cn = pick(WORLD).n;
    d.moves = 3;
    lsSet(DKEY, JSON.stringify(d));
  }
  CR = { name: '', g, cn: d.cn, moves: d.moves, rolls: d.rolls, look: null, traits: [] };
  crRoll(true);
  crRender();
};
function crRoll(all) {
  const nm = C(CR.cn).nm;
  if (all || !CR.name) CR.name = makeNameC(nm, CR.g);
  CR.look = lookRandom(CR.g);
  const d = draft();
  CR.looks = d.looks;
  CR.stats = d.stats;
  CR.rolls = d.rolls;
}
function makeNameC(nm, g) {
  const p = NAMES[nm] || NAMES.en,
    pickC = a => a[Math.floor(Math.random() * a.length)];
  return pickC(g === 'f' ? p.f : g === 'm' ? p.m : [...p.m, ...p.f]) + ' ' + pickC(p.l);
}
const FEAT = [
  ['s', 'Skin', () => AV.skin.length],
  ['e', 'Eyes', () => EYES.length],
  ['b', 'Brows', () => AV.brow.length],
  ['m', 'Mouth', () => AV.mouth.length],
];
const featNo = (k, v) => (k === 'e' ? Math.max(0, EYES.indexOf(v)) : v);
const CRTABS = [
  ['id', 'Identity'],
  ['hair', 'Hair'],
  ['face', 'Face'],
  ['tal', 'Talents'],
];
const crPrev = () => avatarHTML({ look: CR.look, age: 25 }, 96);
function crRender() {
  const k = CR.look,
    tab = CR.tab || 'id',
    hairs = hairLook(CR.g === 'n' ? 'b' : CR.g).concat(CR.g === 'n' ? HAIRIDS.filter(i => HAIR[i].g !== 'b') : []);
  const body = {
    id: () => `<div class="card"><h3>Identity</h3><div class="row">${['m', 'f', 'n'].map(g => `<button class="btn ${CR.g === g ? 'pri' : ''}" data-a="crG" data-p="${g}" style="text-align:center">${{ m: 'Male', f: 'Female', n: 'Other' }[g]}</button>`).join('')}</div>
</div><div class="card"><h3>Born in</h3><p>${flag(C(CR.cn).iso)} <b>${esc(CR.cn)}</b></p><p class="sm mut">${GOVLABEL(C(CR.cn))} · ${wealthNote(C(CR.cn)) || GDPT[C(CR.cn).gdp]} · ${money(C(CR.cn).pc * 1000)} per person</p><button class="btn" data-a="crLand" data-p="" ${CR.moves < 1 ? 'disabled' : ''}>🎲 Reroll country<small>${CR.moves} of 3 left</small></button></div>`,
    hair: () => `<div class="card"><h3>Hair</h3><div>${HC.map((c, i) => `<button class="swatch ${k.c === i ? 'on' : ''}" style="background:${c}" data-a="crF" data-p="c|${i}" aria-label="Hair colour ${i + 1}"></button>`).join('')}</div>
   <div class="grid mt">${CR.g === 'f' ? '' : `<button class="tile ${!k.h ? 'on' : ''}" data-a="crF" data-p="h|">Bald</button>`}${hairs.map((i, n) => `<button class="tile honly ${k.h === i ? 'on' : ''}" data-a="crF" data-p="h|${i}" aria-label="Hairstyle ${n + 1}">${avatarHTML({ look: Object.assign({}, k, { h: i }), age: 25 }, 64)}</button>`).join('')}</div></div>`,
    face: () =>
      `<div class="card"><h3>Face</h3>${FEAT.map(f => `<div class="row sp" style="margin-bottom:6px"><span>${f[1]}</span><span><button class="tile" style="width:44px" data-a="crStep" data-p="${f[0]}|-1">‹</button> <b id="cr_${f[0]}">${featNo(f[0], k[f[0]]) + 1}</b>/${f[2]()} <button class="tile" style="width:44px" data-a="crStep" data-p="${f[0]}|1">›</button></span></div>`).join('')}</div>`,
    tal: () =>
      `<div class="card"><h3>Starting talents (${CR.rolls} rerolls)</h3>${STATS.map(([c, n]) => meter(CR.stats[c], n)).join('')}${btn('crStats', '', '🎲 Reroll talents', CR.rolls + ' left')}</div>`,
  }[tab];
  sheetFull(`<h2>Create your lawyer</h2>
  <div class="row" style="align-items:center"><div id="crPrev">${crPrev()}</div><div style="flex:2"><input class="field" id="crName" value="${esc(CR.name)}" maxlength="30" aria-label="Name"><div class="mut sm">Looks ${CR.looks}/100 · ${LOOKLBL(CR.looks)}</div></div></div>
  <div class="row mt">${btn('crReroll', '', '🎲 Reroll appearance', '')}${btn('crName', '', '🎲 New name', '')}</div>
  <div class="pills">${CRTABS.map(t => `<button class="${tab === t[0] ? 'on' : ''}" data-a="crTab" data-p="${t[0]}">${t[1]}</button>`).join('')}</div>
  ${body()}
  ${btn('crGo', '', 'Begin life', 'Born in ' + CR.cn, 'pri')}`);
}
ACT.crTab = t => {
  CR.tab = t;
  crRender();
};
function sheetFull(html) {
  const r = $('#app');
  r.innerHTML = `<div class="body">${html}</div>`;
  const nm = $('#crName');
  if (nm) nm.addEventListener('input', e => (CR.name = e.target.value));
}
ACT.crReroll = () => {
  CR.look = lookRandom(CR.g);
  crRender();
};
ACT.crName = () => {
  CR.name = makeNameC(C(CR.cn).nm, CR.g);
  crRender();
};
ACT.crG = g => {
  CR.g = g;
  CR.look = lookRandom(g === 'n' ? (Math.random() < 0.5 ? 'm' : 'f') : g);
  CR.name = makeNameC(C(CR.cn).nm, g === 'n' ? 'x' : g);
  crRender();
};
ACT.crLand = () => {
  const d = draft();
  if (!(d.moves > 0)) return;
  d.moves--;
  d.cn = pick(WORLD.filter(c => c.n !== d.cn)).n;
  lsSet(DKEY, JSON.stringify(d));
  const n = d.cn;
  CR.moves = d.moves;
  CR.cn = n;
  CR.name = makeNameC(C(n).nm, CR.g === 'n' ? 'x' : CR.g);
  crRender();
};
ACT.crF = p => {
  const [k, v] = p.split('|');
  CR.look[k] = k === 'c' ? +v : v;
  $('#crPrev').innerHTML = crPrev();
  document.querySelectorAll(`[data-a=crF][data-p^="${k}|"]`).forEach(b => b.classList.toggle('on', b.dataset.p === p));
  if (k === 'c') document.querySelectorAll('.honly [class^=hf_]').forEach(e => (e.style.background = HC[+v]));
};
ACT.crStep = p => {
  const [k, d] = p.split('|'),
    f = FEAT.find(x => x[0] === k),
    n = f[2]();
  const i = (featNo(k, CR.look[k]) + +d + n) % n;
  CR.look[k] = k === 'e' ? EYES[i] : i;
  $('#crPrev').innerHTML = crPrev();
  $('#cr_' + k).textContent = i + 1;
};
ACT.crStats = () => {
  const d = draft();
  if (d.rolls < 1) return;
  d.rolls--;
  d.stats = newStats();
  lsSet(DKEY, JSON.stringify(d));
  CR.rolls = d.rolls;
  CR.stats = d.stats;
  crRender();
};
ACT.crGo = () => {
  const nm = (CR.name || '').trim() || makeNameC(C(CR.cn).nm, 'x');
  S = newState({ name: nm, gender: CR.g, look: CR.look, looks: CR.looks, country: CR.cn, stats: CR.stats });
  S.lookLocked = true;
  S.flags.humble = Object.values(CR.stats).every(v => v < 60);
  const m = achMeta();
  m.lives++;
  achSave(m);
  lsSet(DKEY, '');
  initLang(CR.cn);
  seedFamily();
  S.thoughts.unshift('You were born in ' + CR.cn + '.');
  logAdd('Born in ' + CR.cn + '.');
  save();
  TAB = 'life';
  render();
};
/* ---- life ---- */
VIEW.life = el => {
  const a = age(),
    pr = S.pres;
  el.innerHTML = `${warnHTML()}<div class="card"><h3>${pr ? (S.flags.emperor ? 'Emperor of ' : esc(C(S.loc).top) + ' of ') + esc(S.loc) : esc(stageName(a))}</h3>${meter(S.stats.H, 'Health', S.stats.H < 35 ? 'bad' : '')}${meter(S.hap, 'Happiness')}${meter((S.m + 100) / 2, 'Morality · ' + Math.round(S.m), S.m < -20 ? 'bad' : S.m > 30 ? 'good' : '')}${S.fame >= 1 ? meter(S.fame, 'Fame · ' + Math.round(S.fame)) : ''}${S.dirty ? `<div class="sm warn">Dirty cash ${money(S.dirty)}</div>` : ''}</div>
  <div class="card"><h3>On your mind</h3><i>${esc(S.t ? mindNow() : S.thoughts[0] || 'Big shapes. Warm voice.')}</i></div>
  ${!inside() && a >= 8 ? btn('phone', '', '📱 Phone', 'social, dating, news, grudges') : ''}
  ${!inside() && a >= 18 && S.gender === 'm' ? btn('barber', '', '💈 Barber', 'shave or change your beard') : ''}
  ${gamesCard()}
  ${goalHTML()}
  ${!pr && RECAP ? `<div class="card recap"><h3>Age ${RECAP.a}</h3><div>${chips(RECAP.bag) || '<span class="mut sm">A quiet year.</span>'}</div>${RECAP.lines.map(l => `<p class="${l.c}">${esc(l.x)}</p>`).join('')}</div>` : ''}
  ${btn('ageUp', '', pr ? 'Next month ▶' : 'Age up ▶', pr ? dateStr() : 'Year ' + (year() + 1), 'pri')}
  ${(l => l && `<div class="card"><h3>Do something (${S.ap} AP)</h3>${l}</div>`)(
    Object.values(ACTIONS)
      .filter(x => ['school', 'good', 'crime'].includes(x.cat) && (!x.when || x.when()))
      .map(actionCard)
      .join(''),
  )}
  ${actvHTML()}${inside() ? '' : crowdCard()}
  <div class="card log"><h3>Recent</h3>${
    S.log
      .slice(0, 8)
      .map(l => `<p class="${l.c}">${esc(l.x)}</p>`)
      .join('') || '<span class="mut">Nothing yet.</span>'
  }</div>`;
};
/* ---- work ---- */
const budTotal = b => Object.values(b).reduce((a, x) => a + x, 0);
const sliderRow = (g, k, v, label) =>
  `<div class="lab"><span>${label}</span><span>${Math.round(v)}</span></div><input type="range" min="0" max="${g === 'tax' ? 60 : 50}" value="${v}" data-i="${g}:${k}" style="width:100%" aria-label="${label}">`;
VIEW.work = el => {
  const a = age(),
    pr = S.pres;
  let h = '';
  if (pr) {
    const c = pr.c;
    h +=
      btn('hub', 'market', '💼 Wealth, pets and life', 'Market, bank, assets, health') +
      btn('realms', '', '👑 Your empire', held().length + ' conquered') +
      btn('strike', '', '🎯 Strike room', nukeCount() + ' bomb(s) ready', 'warn') +
      btn('blocsOpen', '', '🌐 World blocs', blocs().invasion ? 'NATO is landing!' : 'sanctions and alliances') +
      btn('staffList', '', '👥 Your people', myCrew().length + ' on the payroll') +
      btn('leaders', '', '📞 World leaders', 'call, threaten, make friends') +
      secCard() +
      coCard() +
      btn('arsenal', '', '☢️ Arsenal and army', arsenal().n + ' warhead(s) · ' + W_().army * 10 + 'K soldiers') +
      `<div class="card"><h3>State of the nation</h3><p>👥 Population ${popTag(S.loc)}</p>${meter(pr.app, 'Approval', RAT(pr.app))}${[
        ['growth', 'Economy'],
        ['unemp', 'Unemployment', 1],
        ['infl', 'Inflation', 1],
        ['debt', 'Debt', 1],
        ['crime', 'Crime', 1],
        ['health', 'Health'],
        ['edu', 'Education'],
        ['unrest', 'Unrest', 1],
        ['corr', 'Corruption', 1],
        ['rights', 'Rights'],
      ]
        .map(([k, l, inv]) => meter(c[k], l, inv ? (c[k] > 65 ? 'bad' : c[k] > 40 ? 'warn' : 'good') : RAT(c[k])))
        .join('')}</div>
   <div class="card"><h3>Who backs you</h3>${Object.entries(pr.grp)
     .map(([k, v]) => meter(v, GROUPS[k], RAT(v)))
     .join('')}</div>
   <details class="card" data-fold="bud" ${FOLD.bud ? 'open' : ''}><summary><b>Treasury and budget</b> <small class="mut">tap to open</small></summary><div class="rowx"><span>Treasury</span><b>${money(treasury())}</b></div><div class="sm mut">Total spending ${Math.round(budTotal(pr.bud))}. Taxes cover about ${Math.round((pr.tax.inc + pr.tax.corp) * 2.1)}: spend more and debt rises.</div>${Object.keys(
     pr.bud,
   )
     .map(k => sliderRow('bud', k, pr.bud[k], k[0].toUpperCase() + k.slice(1)))
     .join(
       '',
     )}<h3 class="mt">Taxes</h3>${sliderRow('tax', 'inc', pr.tax.inc, 'Income tax %')}${sliderRow('tax', 'corp', pr.tax.corp, 'Corporate tax %')}</details>
   <div class="card"><h3>Policy (${S.ap} AP)</h3>${Object.values(ACTIONS)
     .filter(x => ['econ', 'social', 'foreign', 'power'].includes(x.cat) && x.when && x.when())
     .map(actionCard)
     .join('')}</div>
   <div class="card"><h3>Cabinet</h3>${pr.cab
     .map(i => S.ppl[i])
     .filter(n => n && n.alive)
     .map(
       n =>
         `<button class="btn" data-a="chat" data-p="${n.id}">${esc(n.role)}: ${esc(n.name)}<small>Loyalty ${n.loy ?? '?'} · ${esc(n.trait)}</small></button>`,
     )
     .join('')}</div>` +
      btn('retirePres', '', '🏖️ Retire from the presidency', 'step down and live your life');
  } else {
    if (a < 18)
      h += `<div class="card"><h3>${esc(stageName(a))}</h3><div class="mut sm">Study, make friends, stay out of trouble. Next big step at ${a < 5 ? 5 : a < 11 ? 11 : a < 14 ? 14 : 18}.</div></div>`;
    if (!(X().doc || {}).on && (S.job === 'Student' || (a < 24 && S.flags.barPassed !== 1 && S.job !== 'Hustler' && a >= 22)))
      h += `<div class="card"><h3>${esc(stageName(a))}</h3>${Object.values(ACTIONS)
        .filter(x => x.cat === 'school')
        .map(actionCard)
        .join('')}</div>`;
    h += docCard();
    if (a >= 24 && !S.flags.barPassed && S.flags.law !== 0 && !(X().doc || {}).on)
      h += `<div class="card"><h3>Bar exam</h3>${btn('retakeBar', '', 'Take the bar exam', S.flags.barBanTill > S.t ? 'Not allowed for ' + Math.ceil((S.flags.barBanTill - S.t) / 12) + ' more year(s)' : 'Ten questions. Six to pass.')}</div>`;
    if (S.flags.barPassed) {
      const nx = eligible();
      h += `<div class="card"><h3>${esc(jobTitle(S.job))}</h3>${Object.values(ACTIONS)
        .filter(x => x.cat === 'work' && (!x.when || x.when()))
        .map(actionCard)
        .join(
          '',
        )}${nx ? btn('runFor', '', (DICT(C(S.loc)) ? 'Rise to ' : 'Run for ') + jobTitle(nx[0]), 'Age ' + nx[1] + '+', '') : `<div class="mut sm">${LADDER[S.rank + 1] ? 'Next: ' + jobTitle(LADDER[S.rank + 1][0]) + ' at age ' + LADDER[S.rank + 1][1] : 'You reached the top.'}</div>`}</div>`;
    }
    if (S.flags.formerPres)
      h += `<div class="card"><h3>Former President</h3><div class="mut sm">You left office. No more elections, leaders, armies or weapons for you. Just live.</div></div>`;
  }
  if (shut()) h += regimeCard();
  else {
    h += secCard() + coCard();
    if (!pr && a >= 8) h += CARDS.map(f => f()).join('');
  }
  el.innerHTML = h || '<div class="card mut">Nothing here yet.</div>';
};
document.addEventListener('input', e => {
  const i = e.target.dataset && e.target.dataset.i;
  if (!i || !S || !S.pres) return;
  const [g, k] = i.split(':'),
    v = +e.target.value,
    pr = S.pres;
  (g === 'tax' ? pr.tax : pr.bud)[k] = v;
});
document.addEventListener('change', e => {
  if (e.target.dataset && e.target.dataset.i) {
    save();
    render();
  }
});
/* ---- world ---- */
VIEW.world = el => {
  const c = C(S.loc);
  el.innerHTML = `<div class="tv"><b>📺 NEWS</b>${
    S.news
      .slice(0, 3)
      .map(n => `<div style="margin-top:6px">${esc(String(n.h).replace('{S}', S.name))}</div>`)
      .join('') || '<div class="mut">A quiet news day.</div>'
  }${btn('tv', '', 'Open TV', 'Home, world and market reporters')}</div>
  <div class="card"><h3>${flag(c.iso)} ${esc(c.n)}</h3><div class="sm mut">${GOVLABEL(c)} · led by the ${c.top}<br>${wealthNote(c) || GDPT[c.gdp]} · ${money(c.pc * 1000)} per person · ${MILT[c.mil]}</div>${meter(100 - c.corr, 'Clean government')}${meter(profile(c.n).press, 'Press freedom')}</div>${(
    X().inv || []
  )
    .filter(isIsle)
    .map(e => btn('isle', assetId(e), '🏝️ ' + AL[e.i][1], 'your island · purple on the map'))
    .join('')}${mapHTML()}`;
  setTimeout(mapBind, 0);
};
/* ---- me ---- */
VIEW.me = el => {
  el.innerHTML = `<div class="card c">${avatarHTML(S, 120)}<h2 style="margin:6px 0 0">${esc(S.name)}</h2><div class="mut sm">Looks ${S.looks}/100 · ${LOOKLBL(S.looks)} · born in ${esc(S.country)}</div>${S.flags.kills ? `<div class="sm bad">☠️ People killed because of you: ${S.flags.kills.toLocaleString()}</div>` : ''}</div>
  <div class="card"><h3>Talents</h3>${STATS.map(([k, n]) => meter(S.stats[k], n)).join('')}</div>
  ${achHTML()}<div class="card"><h3>Reputation</h3>${Object.entries(RKEYS)
    .map(([k, n]) => meter(S.rep[k], n))
    .join('')}</div>
  <div class="card"><h3>Languages</h3>${Object.entries(S.lang)
    .sort((a, b) => b[1] - a[1])
    .map(
      ([c, v]) =>
        `<div class="row sp"><span>${esc(LNAME(c))}${hasPack(c) ? '' : ' <span class="mut sm">(lines coming)</span>'}</span><span class="mut">${Math.round(v)}%</span></div>`,
    )
    .join(
      '',
    )}${age() >= 5 ? btn('learn', '', 'Study a language (1 AP)', 'Pick the next one from your country’s neighbours') : ''}</div>
  ${SETTINGS_HTML()}<div class="card"><h3>Save file</h3>${btn('expOpen', '', 'Export save')}${btn('impOpen', '', 'Import a save')}</div><div class="card"><h3>Account</h3><div class="sm mut">${esc(cloudMsg)}</div>${btn('toMenu', '', 'Back to menu', 'Your life is saved')}</div>`;
};
ACT.learn = () => {
  if (age() < 5 || S.ap < 1) {
    toast('No AP');
    return;
  }
  const opts = ['en', 'es', 'fr', 'de', 'zh', 'ar', 'ru', 'hi', 'ja', 'pt', 'tl', 'sw', 'ko', 'id', 'tr', 'it'].filter(
    c => (S.lang[c] || 0) < 90,
  );
  sheet(
    `<h2>Study a language</h2><div class="mt">${opts.map(c => btn('learn1', c, LNAME(c), Math.round(S.lang[c] || 0) + '% now')).join('')}</div>`,
  );
};
ACT.learn1 = c => {
  S.ap--;
  learnLang(c, 8 + R(6));
  fx({ I: 1 });
  logAdd('You studied ' + LNAME(c) + '.');
  save();
  closeSheet();
  render();
};

/* ---- save export / import (public build) ---- */
ACT.expOpen = () => {
  sheet(
    `<h2>Export save</h2><p class="sm mut">Copy this text and keep it somewhere safe.</p><textarea class="field" id="expBox" rows="8" readonly aria-label="Save data">${esc(JSON.stringify(S))}</textarea>${btn('expCopy', '', 'Copy', '', 'pri')}`,
  );
};
ACT.expCopy = () => {
  const t = $('#expBox');
  t.select();
  try {
    navigator.clipboard.writeText(t.value).then(
      () => toast('Copied'),
      () => toast('Select the text and copy it'),
    );
  } catch (e) {
    toast('Select the text and copy it');
  }
};
ACT.impOpen = () =>
  sheet(
    `<h2>Import a save</h2><p class="sm mut">Paste an exported save. It replaces the current life on this account.</p><textarea class="field" id="impBox" rows="8" aria-label="Paste save data"></textarea>${btn('impGo', '', 'Import', '', 'pri')}`,
  );
ACT.impGo = () => {
  let o;
  try {
    o = JSON.parse($('#impBox').value);
  } catch (e) {
    return toast('That is not a save file');
  }
  if (
    !o ||
    o.v !== SAVE_V ||
    typeof o.name !== 'string' ||
    !o.stats ||
    !o.ppl ||
    !o.flags ||
    !Number.isFinite(o.cash) ||
    !Number.isFinite(o.t)
  )
    return toast('That save cannot be loaded');
  const old = lsGet(KEY());
  if (old) lsSet(KEY() + '_bak', old);
  S = o;
  SCQ = [];
  CUR = null;
  closeSheet();
  save();
  TAB = 'life';
  render();
  replayPending();
};
