/* ===== football penalties, a basketball shootout and volleyball rallies ===== */
const SPORTS = { foot: ['⚽', 'Football'], bask: ['🏀', 'Basketball'], voll: ['🏐', 'Volleyball'] };
const DIRS = ['Left', 'Middle', 'Right'];
const sportOk = () => !inside() && !S.ended && age() >= 6;
const sportRec = () => (X().sport = X().sport || {});
let SP = null;
const spChoices = (list, sub) =>
  `<div class="grid">${list.map((l, i) => btn('spPlay', i + '', l, sub ? sub[i] : '')).join('')}</div>`;
function spSheet() {
  if (!SP) return;
  const [icon, name] = SPORTS[SP.k];
  let h = '';
  if (SP.k === 'foot')
    h = SP.def
      ? `<p>They are stepping up. Where do you dive?</p>${spChoices(DIRS)}`
      : `<p>Your penalty. Pick a corner.</p>${spChoices(DIRS, ['', 'risky if the keeper stays', ''])}`;
  if (SP.k === 'voll')
    h = SP.def
      ? `<p>They are winding up to spike. Where do you go?</p>${spChoices(['Block left', 'Dig the middle', 'Block right'])}`
      : `<p>Perfect set for you. Attack!</p>${spChoices(['Spike left', 'Soft tip', 'Spike right'])}`;
  if (SP.k === 'bask')
    h = `<p class="sm mut">Shoot while the marker is in the green. A three has a smaller target.</p><div class="meterbox"><i class="zone3"></i><i id="spMark"></i></div>${btn('spPlay', '2', 'Shoot for 2', '', 'pri')}${btn('spPlay', '3', 'Shoot for 3')}`;
  const count = SP.k === 'voll' ? 'First to 7' : SP.round >= 5 ? 'Sudden death' : `Round ${SP.round + 1} of 5`;
  sheet(
    `<h2>${icon} ${name}</h2><div class="clocks"><span>You <b>${SP.me}</b></span><span>${esc(SP.foe.split(' ')[0])} <b>${SP.them}</b></span></div><p class="sm mut">${count}</p><p role="status">${SP.say}</p>${h}${btn('spQuit', '', 'Walk off', 'counts as a loss')}`,
    { lock: true },
  );
}
ACT.sport = k => {
  if (!sportOk() || !SPORTS[k]) return;
  SP = { k, me: 0, them: 0, round: 0, def: 0, foe: someName(), say: '', x: 0, dir: 1 };
  SP.say = taunt(SP.foe, 'pre');
  spSheet();
};
function spEnd(win) {
  const { k, foe, me, them } = SP,
    r = (sportRec()[k] = sportRec()[k] || { w: 0, l: 0, paid: -1 });
  SP = null;
  win ? r.w++ : r.l++;
  let prize = '';
  /* one reward a year per sport */
  if (win && r.paid !== age()) {
    r.paid = age();
    fx({ P: 1, hap: 6, fame: 1 });
    if (age() >= 18) {
      earn(5000);
      prize = ' Match fee ' + money(5000) + '.';
    }
  } else if (!win) fx({ hap: -2 });
  logAdd(`${SPORTS[k][1]}: ${win ? 'beat' : 'lost to'} ${foe}, ${me}-${them}.`, win ? 'g' : 'b');
  save();
  render();
  sheet(
    `<h2>${win ? '🏆 You win' : 'You lose'} ${me}-${them}</h2><p class="sm mut">Record ${r.w}-${r.l}.${prize}</p>${taunt(foe, win ? 'lost' : 'won')}${btn('sport', k, 'Play again', '', 'pri')}${btn('closeSheet', '', 'Leave')}`,
  );
}
/* both sides have had the same number of turns and somebody is ahead */
const spDecided = () => SP.round >= 5 && SP.me !== SP.them;
ACT.spPlay = v => {
  if (!SP) return;
  const c = +v,
    sure = rigged();
  if (SP.k === 'foot') {
    if (!SP.def) {
      const keeper = between(0, 2),
        goal = sure || (keeper !== c && chance(c === 1 ? 0.95 : 0.9));
      if (goal) SP.me++;
      SP.say = goal ? '⚽ GOAL!' : keeper === c ? '🧤 Saved.' : 'Off the post.';
      SP.def = 1;
    } else {
      const shot = between(0, 2),
        saved = sure || shot === c;
      if (!saved) SP.them++;
      SP.say = saved ? '🧤 What a save!' : `They go ${DIRS[shot].toLowerCase()}. Goal.`;
      SP.def = 0;
      SP.round++;
      if (spDecided()) return spEnd(SP.me > SP.them);
    }
  } else if (SP.k === 'bask') {
    const pts = c === 3 ? 3 : 2,
      made = sure || Math.abs(SP.x - 50) <= (pts === 3 ? 8 : 16);
    if (made) SP.me += pts;
    const theirs = sure ? 0 : chance(0.15) ? 3 : chance(0.5) ? 2 : 0;
    SP.them += theirs;
    SP.say = (made ? `Swish! +${pts}. ` : 'Clang. Missed. ') + (theirs ? `They score ${theirs}.` : 'They miss.');
    SP.round++;
    if (spDecided()) return spEnd(SP.me > SP.them);
  } else {
    let won;
    if (!SP.def) {
      const block = between(0, 2);
      won = sure || (block !== c && chance(0.85));
      SP.say = won ? 'The ball hits their floor. Point!' : 'Blocked. Their point.';
    } else {
      const side = between(0, 2);
      won = sure || side === c;
      SP.say = won ? 'You stuff it. Point!' : `It flies ${DIRS[side].toLowerCase()} past you.`;
    }
    won ? SP.me++ : SP.them++;
    SP.def = 1 - SP.def;
    if (SP.me >= 7 || SP.them >= 7) return spEnd(SP.me > SP.them);
  }
  spSheet();
};
ACT.spQuit = () => SP && spEnd(false);
/* the basketball marker sweeps while the court is on screen */
function spTick(dt) {
  if (!SP || SP.k !== 'bask') return;
  SP.x += SP.dir * 120 * dt;
  if (SP.x > 100 || SP.x < 0) {
    SP.dir *= -1;
    SP.x = clamp(SP.x, 0, 100);
  }
}
setInterval(() => {
  if (!SP || document.hidden || !$('#spMark')) return;
  spTick(0.03);
  $('#spMark').style.left = SP.x + '%';
}, 30);
const sportButtons = () =>
  sportOk()
    ? Object.entries(SPORTS)
        .map(([k, [icon, name]]) => {
          const r = sportRec()[k];
          return btn('sport', k, `${icon} ${name}`, r ? r.w + '-' + r.l : 'play a match');
        })
        .join('')
    : '';
