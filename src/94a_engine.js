/* ===== Stockfish 19 (assets/stockfish, GPLv3) in a worker; talks UCI. Resolves null when this page cannot run it ===== */
let SFW = null,
  SFDEAD = 0,
  SFCHAIN = Promise.resolve(),
  SFLINE = () => {};
function sfWorker() {
  if (SFW) return SFW;
  /* the engine fetches its own .wasm; hand it the bytes so no server or network is needed */
  const src = `self.fetch=()=>Promise.resolve(new Response(Uint8Array.from(atob("${SF.wasm}"),c=>c.charCodeAt(0)),{headers:{"Content-Type":"application/wasm"}}));\n${SF.js}`;
  SFW = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
  SFW.onmessage = e => SFLINE(String(e.data));
  SFW.onerror = () => SFLINE('dead');
  return SFW;
}
/* opt: elo (omit for full strength), skill, ms, depth */
function sfSearch(fen, opt = {}) {
  const run = () =>
    new Promise(res => {
      if (SFDEAD) return res(null);
      let line = null,
        timer;
      const fail = () => {
          SFDEAD = 1;
          SFW?.terminate();
          SFW = null;
          done(null);
        },
        done = v => {
          clearTimeout(timer);
          SFLINE = () => {};
          res(v);
        };
      try {
        const w = sfWorker();
        timer = setTimeout(fail, 15000);
        SFLINE = t => {
          if (t === 'dead') return fail();
          const s = t.match(/^info .*?score (cp|mate) (-?\d+).*? pv (.+)/) || t.match(/^info .*?score (mate|cp) (0)\b/);
          if (s) line = { [s[1]]: +s[2], pv: s[3] ? s[3].split(' ') : [] };
          if (t.startsWith('bestmove')) done({ best: t.split(' ')[1], ...line });
        };
        [
          `setoption name UCI_LimitStrength value ${!!opt.elo}`,
          opt.elo && `setoption name UCI_Elo value ${opt.elo}`,
          `setoption name Skill Level value ${opt.skill ?? 20}`,
          `position fen ${fen} 1`,
          opt.depth ? `go depth ${opt.depth}` : `go movetime ${opt.ms || 500}`,
        ].forEach(m => m && w.postMessage(m));
      } catch (e) {
        console.warn('engine', e);
        fail();
      }
    });
  return (SFCHAIN = SFCHAIN.then(run));
}
const sfUci = m => chName(m.from) + chName(m.to) + (m.pro || '');
const sfMove = (g, uci) => chMoves(g).find(m => sfUci(m) === uci);
/* a move at the wanted strength. Stockfish cannot be limited below 1320, so weaker players also blunder */
async function sfPlay(fen, elo) {
  const g = chLoad(fen),
    low = elo < 1320;
  if (low && rnd() < ((1320 - elo) / 1320) * 0.75) {
    const l = chMoves(g),
      takes = l.filter(m => g.b[m.to]);
    return takes.length && rnd() < 0.5 ? pick(takes) : pick(l);
  }
  const r = await sfSearch(
    fen,
    low
      ? { skill: 0, depth: 1 + Math.floor(elo / 450) }
      : { elo: elo <= 3190 ? elo : 0, ms: 150 + Math.min(850, (elo - 1320) / 3) },
  );
  return (r && sfMove(g, r.best)) || chBest(g, elo < 1000 ? 0 : elo < 1600 ? 1 : 2);
}
