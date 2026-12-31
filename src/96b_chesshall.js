/* ===== the Chess Hall: regulars you can talk to (or not), hustle, and play at their own strength ===== */
/* [elo, age, sex, what they are, temper, opening remark] */
const HALL = [
  [450, 9, 'f', 'the kid with a juice box', 'sunny', 'Do you wanna play? I know how the horse goes!'],
  [800, 71, 'm', 'a retired bus driver', 'gentle', 'Sit, sit. My tea is getting cold waiting for somebody.'],
  [1200, 34, 'm', 'the loud hustler by the door', 'hothead', 'You look like money walking. Sit down.'],
  [1650, 22, 'f', 'a maths student', 'quiet', 'One game. I have an exam after this.'],
  [2100, 48, 'f', 'the club coach', 'sharp', 'Show me your opening and I will tell you who taught you.'],
  [2600, 57, 'm', 'a grandmaster nobody recognises', 'quiet', 'Mm. You may sit.'],
];
let HALLI = -1;
function hallRoom() {
  const all = X().hall || (X().hall = {});
  if (!all[S.loc]) {
    const fresh = g => {
      const n = makeName(C(S.loc).nm, g);
      NameDeck.claim({ first: n.first, name: n.full });
      return n.full;
    };
    all[S.loc] = HALL.map(([elo, a, g]) => ({
      name: fresh(g),
      elo: elo + between(-60, 60),
      lk: lookRandom(g),
      w: 0,
      l: 0,
      like: 0,
      say: [],
    }));
    save();
  }
  return all[S.loc];
}
const hallFace = (p, i, w) => avatarHTML({ look: p.lk, age: HALL[i][1], g: HALL[i][2] }, w);
const hallMood = p =>
  p.fooled === age()
    ? 'still sore about the hustle'
    : p.like > 25
      ? 'likes you'
      : p.like < -25
        ? 'cannot stand you'
        : p.w + p.l
          ? 'remembers you'
          : 'does not know you';
function hallSheet() {
  sheet(
    `<div data-page="hall" class="hall${chEnter('hall')}"><div class="hallsign"><h2>♞ The Chess Hall</h2><small>${esc(S.loc)} · your rating ${chRating()}</small></div>${hallRoom()
      .map(
        (p, i) =>
          `<button class="btn halltab" data-a="hallSit" data-p="${i}">${hallFace(p, i, 48)}<span><b>${esc(p.name)}</b><small>${HALL[i][3]}</small><small>${hallMood(p)}${p.w + p.l ? ` · you ${p.w}–${p.l}` : ''}</small></span><em>${p.elo}</em></button>`,
      )
      .join(
        '',
      )}${ctOk() ? btn('ctDesk', '', 'World Championships', 'clocks, prizes, titles') : ''}${btn('closeSheet', '', 'Leave the hall')}</div>`,
  );
}
const HALLSTAKE = [50, 500, 5000];
function hallTable() {
  const i = HALLI,
    p = hallRoom()[i],
    money_ = age() >= 18 && p.fooled !== age() && p.paid !== age() + ':3';
  sheet(
    `<div data-page="table${i}" class="hall${chEnter('table' + i)}"><div class="row" style="align-items:center">${hallFace(p, i, 72)}<div style="flex:3"><h2>${esc(p.name)}</h2><small class="mut">${HALL[i][3]} · Elo ${p.elo} · ${hallMood(p)}</small></div></div><div class="hallsay" role="log">${[['them', p.say.at(-1)?.[1] || HALL[i][5]]].map(([who, t]) => `<p class="${who}">${esc(t)}</p>`).join('')}</div><h3>Talk first, or just play</h3>${btn('npcChat', `hall:${S.loc}:${i}`, '💬 Talk to ' + esc(p.name.split(' ')[0]), 'say anything you like', 'pri')}${p.act ? `<p class="mut sm">${p.act === 'dumb' ? 'They think you are a beginner and will play carelessly.' : 'They are on guard and playing their very best.'}</p>` : ''}${btn('hallPlay', '0', 'Sit and play', 'friendly game', 'pri')}${
      money_
        ? HALLSTAKE.filter((s, k) => k <= (p.act === 'dumb' ? 2 : 1))
            .map(s => btn('hallPlay', s + '', 'Play for ' + money(s), S.cash < s ? 'you cannot cover it' : ''))
            .join('')
        : ''
    }${btn('hall', '', 'Back to the room')}</div>`,
  );
}
ACT.hall = () => {
  if (!chessOk() || inside()) return toast(inside() ? 'Not from a cell' : 'You are too young');
  hallSheet();
};
ACT.hallSit = i => {
  if (!chessOk() || !HALL[+i]) return;
  HALLI = +i;
  hallTable();
};
ACT.hallPlay = stake => {
  const p = hallRoom()[HALLI];
  stake = +stake;
  if (!p || !chessOk()) return;
  if (chHeld()) return toast(chHeld());
  if (stake && (age() < 18 || !HALLSTAKE.includes(stake) || p.fooled === age() || p.paid === age() + ':3')) return;
  if (stake && S.cash < stake) return toast('You cannot cover that bet');
  const dumb = p.act === 'dumb';
  chStart({
    opp: p.name,
    elo: p.elo,
    play: p.elo + (dumb ? -350 : p.act === 'sharp' ? 100 : 0),
    hall: HALLI,
    town: S.loc,
    stake,
    dumb,
  });
  p.act = '';
  save();
};
/* score: 1 you won, 0.5 draw, 0 you lost */
function hallScore(c, score) {
  const p = X().hall?.[c.town || c.at]?.[c.hall];
  if (!p) return '';
  const x = X(),
    expect = 1 / (1 + 10 ** ((c.elo - chRating()) / 400));
  x.chR = Math.max(100, Math.round(chRating() + 32 * (score - expect)));
  let out = '',
    line =
      score === 1 ? 'Well played.' : score ? 'A draw. We go again some time.' : 'Good game. Come back when you have practised.';
  if (score === 1) p.w++;
  else if (!score) p.l++;
  if (c.stake && score !== 0.5) {
    if (score) {
      S.cash += c.stake;
      /* nobody keeps paying: three lost bets a year */
      const [y, n] = String(p.paid || '').split(':');
      p.paid = age() + ':' + (+y === age() ? +n + 1 : 1);
    } else S.cash = Math.max(0, S.cash - c.stake);
    out = ` You ${score ? 'collect' : 'hand over'} ${money(c.stake)}.`;
  }
  if (c.dumb && score === 1) {
    p.fooled = age();
    p.burned = 1;
    p.like = clamp(p.like - 25, -100, 100);
    line = '“Which one is the horse”… You HUSTLED me.';
  } else p.like = clamp(p.like + (score ? 3 : 6), -100, 100);
  p.say = p.say.concat([['them', line]]).slice(-12);
  return out;
}
const hallLife = VIEW.life;
VIEW.life = el => {
  hallLife(el);
  if (chessOk() && !inside())
    el.insertAdjacentHTML(
      'beforeend',
      `<div class="card"><h3>Chess</h3>${btn('hall', '', '♞ The Chess Hall', 'regulars, hustlers and one grandmaster')}</div>`,
    );
};
