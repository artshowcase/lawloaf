/* ===== what your opponents say, and the winning panel ===== */
/* [mood, line] */
const FACE = {
  cocky: '😏 cocky',
  confident: '😤 confident',
  rage: '🤬 rage',
  doubt: '🤨 doubting you',
  suspect: '🕵️ suspicious',
};
const TAUNT = {
  pre: [
    ['cocky', 'You? Against me? I cancelled nothing for this.'],
    ['cocky', 'I already told my mother I won.'],
    ['cocky', 'Want me to go easy? No? Too bad, I was never going to.'],
    ['confident', 'I trained for this. Did you?'],
    ['confident', 'No talking. You will understand in a minute.'],
    ['confident', 'Good luck. I mean that. You will need it.'],
    ['doubt', 'Are you sure you are in the right place?'],
    ['doubt', 'They said you were good. They say a lot of things.'],
    ['suspect', 'I have heard things about your “luck”. I am watching your hands.'],
  ],
  lost: [
    ['rage', 'NO! No, no, NO! Run it back!'],
    ['rage', 'Are you kidding me?! I had you! I HAD you!'],
    ['rage', 'Somebody hold my things before I break them.'],
    ['rage', 'This is not over. I know where you train.'],
    ['doubt', 'One win. Anyone can get one.'],
    ['doubt', 'I slipped. You did not beat me, the floor did.'],
    ['doubt', 'Do that again and maybe I believe it.'],
    ['suspect', 'That was too clean. What are you not telling me?'],
    ['suspect', 'Check their pockets. Check the judges. Check everything.'],
    ['suspect', 'Nobody is that lucky. Who did you pay?'],
  ],
  won: [
    ['cocky', 'Aww. Do you want a photo with the winner?'],
    ['cocky', 'Was that your best? Please say no.'],
    ['cocky', 'I will think of you when I spend it.'],
    ['confident', 'Exactly how I planned it.'],
    ['confident', 'Come back when you have practised.'],
    ['doubt', 'I expected more, honestly.'],
    ['suspect', 'You lost on purpose, didn’t you? What is the trick?'],
  ],
};
function taunt(name, when) {
  let pool = TAUNT[when];
  /* nobody trusts a player who never loses */
  if (when === 'lost' && X().alwaysWin) pool = pool.filter(t => t[0] === 'suspect' || t[0] === 'rage');
  const [mood, line] =
    pool[
      fresh(
        'taunt_' + when + (X().alwaysWin ? 'x' : ''),
        pool.map((_, i) => i),
      )
    ];
  return `<div class="card sm"><b>${esc(name)}</b> <span class="chip">${FACE[mood]}</span><p>“${line}”</p></div>`;
}
const someName = () => {
  const p = NAMES[C(S.loc).nm] || NAMES.en;
  return pick(p[pick(['m', 'f'])]) + ' ' + pick(p.l);
};

/* the dev build always has the panel; on the public site, open the page once with #admin */
const cheatsOn = () => {
  try {
    if (location.hash === '#admin') localStorage.setItem('lawadmin', '1');
    return !!ACT.admOpen || localStorage.getItem('lawadmin') === '1';
  } catch (e) {
    return !!ACT.admOpen || location.hash === '#admin';
  }
};
function cheatSheet(note) {
  const live = chess() && !chess().over;
  sheet(
    `<h2>🏆 Winning panel</h2>${note || ''}${btn('cheatWin', '', 'Always win: ' + (X().alwaysWin ? 'ON' : 'off'), 'boxing, casino, lottery', X().alwaysWin ? 'pri' : '')}${live ? btn('cheatChess', '', 'Win this chess game') : ''}${BT && !BT.over ? btn('cheatBattle', '', 'Win this battle') : ''}${btn('cheatLimit', '', 'Reset casino limit')}${btn('cheatStuff', '', '+$1M, full health, AP 9')}${btn('closeSheet', '', 'Close')}`,
  );
}
const cheat = f => () => {
  if (!cheatsOn()) return;
  S.cheat = true;
  const note = f();
  save();
  render();
  if (note !== false) cheatSheet(note);
};
ACT.cheats = () => cheatsOn() && cheatSheet();
ACT.cheatWin = cheat(() => {
  X().alwaysWin = X().alwaysWin ? 0 : 1;
});
ACT.cheatLimit = cheat(() => {
  delete X().casino;
});
ACT.cheatStuff = cheat(() => {
  S.cash += 1e6;
  S.stats.H = 100;
  S.ap = 9;
});
ACT.cheatChess = cheat(() => {
  if (!chess() || chess().over) return;
  CHPRO = null;
  CHBUSY = 0;
  chEnd('white');
  chDraw();
  return false;
});
ACT.cheatBattle = cheat(() => {
  if (!BT || BT.over) return;
  BT.hq = 0;
  btTick(0.01);
  return false;
});
