/* ===== what your opponents say, and the winning panel ===== */
/* what an opponent is feeling picks the words */
const FACE = {
  cocky: '😏 cocky',
  confident: '😤 confident',
  rage: '🤬 rage',
  doubt: '🤨 doubting you',
  suspect: '🕵️ suspicious',
};
const TAUNT_MOODS = { pre: ['cocky', 'confident'], lost: ['rage', 'doubt'], won: ['cocky', 'confident'] };
function taunt(name, when) {
  /* nobody trusts a player who never loses */
  const sus = when === 'lost' && rigged(),
    mood = sus ? 'suspect' : pick(TAUNT_MOODS[when]),
    line = say(null, sus ? 'TAUNT_sus' : 'TAUNT_' + when);
  return `<div class="card sm"><b>${esc(name)}</b> <span class="chip">${FACE[mood]}</span><p>“${esc(line)}”</p></div>`;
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
    `<h2>🏆 Winning panel</h2>${note || ''}${btn('cheatWin', '', 'Always win: ' + (X().alwaysWin ? 'ON' : 'off'), 'boxing, casino, lottery', X().alwaysWin ? 'pri' : '')}${btn('cheatSF', '', 'Stockfish 19 helper: ' + (X().sfHelp ? 'ON' : 'off'), 'shows the best move and score in your games', X().sfHelp ? 'pri' : '')}${live ? btn('cheatChess', '', 'Win this chess game') : ''}${btn('cheatRich', '', '+$1T', 'enough for antimatter')}${btn('cheatLimit', '', 'Reset casino limit')}${btn('cheatStuff', '', '+$1M, full health, AP 9')}${btn('closeSheet', '', 'Close')}`,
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
ACT.cheatSF = cheat(() => {
  X().sfHelp = X().sfHelp ? 0 : 1;
  CHHINT = null;
  if ($('#chbox')) chDraw();
});
chHintOn = () => !!X().sfHelp;
chDevBar = () => (X().sfHelp ? btn('cheatSfMove', '', 'Play the Stockfish 19 move', 'dev only') : '');
ACT.cheatSfMove = () => {
  const c = chess();
  if (!c || c.over || CHBUSY || CHHINT?.fen !== c.fen) return toast('Stockfish is still thinking');
  const m = sfMove(chLoad(c.fen), CHHINT.best);
  if (!m) return;
  S.cheat = true;
  CHSEL = -1;
  chTurn(m, chReply);
};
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
