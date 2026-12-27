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
  /* grown-ups get the filthier mouths most of the time */
  let pool = age() >= 18 && chance(0.7) ? SPICE[when] : TAUNT[when];
  /* nobody trusts a player who never loses */
  if (when === 'lost' && rigged()) pool = TAUNT.lost.filter(t => t[0] === 'suspect' || t[0] === 'rage');
  const [mood, line] =
    pool[
      fresh(
        'taunt_' + when + (rigged() ? 'x' : ''),
        pool.map((_, i) => i),
      )
    ];
  return `<div class="card sm"><b>${esc(name)}</b> <span class="chip">${FACE[mood]}</span><p>“${line}”</p></div>`;
}
const someName = () => {
  const p = NAMES[C(S.loc).nm] || NAMES.en;
  return pick(p[pick(['m', 'f'])]) + ' ' + pick(p.l);
};

/* the winning panel exists only in the dev build; the public build strips it */
const rigged = () => !!(ACT.cheats && X().alwaysWin);
let cheatBtn = () => '';
/*DEV*/
cheatBtn = () => btn('cheats', '', '🏆 Winning panel', rigged() ? 'always win is on' : 'admin');
function cheatSheet(note) {
  const live = chess() && !chess().over;
  sheet(
    `<h2>🏆 Winning panel</h2>${note || ''}${btn('cheatWin', '', 'Always win: ' + (X().alwaysWin ? 'ON' : 'off'), 'boxing, casino, lottery', X().alwaysWin ? 'pri' : '')}${live ? btn('cheatChess', '', 'Win this chess game') : ''}${btn('cheatRich', '', '+$1T', 'enough for antimatter')}${btn('cheatLimit', '', 'Reset casino limit')}${btn('cheatStuff', '', '+$1M, full health, AP 9')}${btn('closeSheet', '', 'Close')}`,
  );
}
const cheat = f => () => {
  S.cheat = true;
  const note = f();
  save();
  render();
  if (note !== false) cheatSheet(note);
};
ACT.cheats = () => cheatSheet();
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
ACT.cheatRich = cheat(() => {
  S.cash += 1e12;
});
ACT.admYounger = v => {
  S.cheat = true;
  S.younger = (S.younger || 0) + Math.min(+v, age());
  /* a child cannot keep an adult love life */
  if (age() < 18) {
    for (const p of Object.values(S.ppl))
      if (p.official || p.id === S.spouse || p.rel === 'dating') {
        p.official = 0;
        p.rel = '';
        if (p.id === S.spouse) {
          p.cat = 'contact';
          p.role = 'Acquaintance';
        }
      }
    S.spouse = 0;
    X().pregs = [];
    delete X().preg;
    delete X().deck;
  }
  save();
  closeSheet();
  render();
  toast('You are ' + age() + ' again');
};
/*ENDDEV*/
