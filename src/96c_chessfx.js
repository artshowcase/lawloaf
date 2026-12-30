/* ===== chess motion and the championship podium. Transform and opacity only; reduced motion turns it off ===== */
/* a page animates in when you arrive on it, not every time it redraws */
const chEnter = key => ($(`[data-page="${key}"]`) ? ' ' : ' chpage');
const chYear = () => S.y0 + Math.floor(S.t / 12);
const chTrophy = `<svg class="chtrophy" viewBox="0 0 80 80" aria-hidden="true"><path d="M22 10h36v18a18 18 0 0 1-36 0Z" fill="#f2c14e" stroke="#7a5212" stroke-width="3"/><path d="M22 16H10c0 14 6 19 15 20M58 16h12c0 14-6 19-15 20" fill="none" stroke="#c99a2e" stroke-width="5" stroke-linecap="round"/><path d="M35 46h10l3 14H32Z" fill="#d9a938" stroke="#7a5212" stroke-width="3"/><rect x="24" y="60" width="32" height="11" rx="2" fill="#5a3b1e" stroke="#2b1d12" stroke-width="3"/><path d="M30 15v12a11 11 0 0 0 5 9" fill="none" stroke="#fff3c4" stroke-width="4" stroke-linecap="round"/></svg>`;
/* "You vs them" sweeps across before a new game */
function chVersus(c) {
  $('.chvs')?.remove();
  if (chStill()) return;
  const v = document.createElement('div'),
    side = (cls, name, elo) => `<div class="${cls}"><b>${esc(name)}</b><small>${elo}</small></div>`;
  v.className = 'chvs';
  v.setAttribute('aria-hidden', 'true');
  /* the same way round as the board: them on top, you underneath */
  v.innerHTML = side('b', c.opp || CHLVL[c.lvl], chElo(c)) + '<em>VS</em>' + side('a', 'You', chRating());
  document.body.appendChild(v);
  setTimeout(() => v.remove(), 1300);
}
/* slides the piece standing on `to` in from the square `from`; a knight goes round its corner */
function chSlide(from, to, ms = 220) {
  const cell = i => document.querySelector(`#chbox .chess button[data-p="${i}"]`),
    a = cell(from),
    b = cell(to),
    piece = b?.querySelector('span');
  if (!a || !piece?.animate || chStill()) return;
  const [p, q] = [a.getBoundingClientRect(), b.getBoundingClientRect()],
    dx = p.left - q.left,
    dy = p.top - q.top,
    rows = Math.abs((from >> 3) - (to >> 3)),
    cols = Math.abs((from & 7) - (to & 7)),
    bend = rows * cols === 2 ? [{ transform: rows > cols ? `translate(${dx}px,0)` : `translate(0,${dy}px)`, offset: 0.66 }] : [];
  piece.style.position = 'relative';
  piece.style.zIndex = 3;
  piece.animate([{ transform: `translate(${dx}px,${dy}px)` }, ...bend, { transform: 'translate(0,0)' }], {
    duration: ms,
    easing: 'ease-in-out',
  });
}
function podiumSheet() {
  const r = X().ctPodium;
  if (!r) return ctSheet();
  r.fresh = 0;
  save();
  const step = (p, i) =>
    p
      ? `<li class="p${i + 1}${p.me ? ' me' : ''}">${avatarHTML(p.me ? S : { look: p.lk, age: p.age, g: p.g }, i ? 52 : 68)}<b>${esc(p.name)}</b><small>${p.pts} pts · ${p.r}</small><i><em>${i + 1}</em>${['Gold', 'Silver', 'Bronze'][i]}</i></li>`
      : '';
  const confetti = Array.from(
    { length: 24 },
    (_, i) =>
      `<i style="left:${(i * 41) % 100}%;--d:${(i % 8) * 0.18}s;--c:${['#f2c14e', '#e5484d', '#3b82f6', '#f7ead3'][i % 4]}"></i>`,
  ).join('');
  sheet(
    `<div data-page="podium" class="hall podpage${chEnter('podium')}"><div class="confetti" aria-hidden="true">${confetti}</div>${chTrophy}<h2>${esc(r.name)}</h2><p class="podnote">Final standings</p><ol class="podium">${[0, 1, 2].map(i => step(r.top[i], i)).join('')}</ol><div class="podyou"><b>${r.place === 1 ? 'You are the champion!' : `You finished ${['', '1st', '2nd', '3rd'][r.place] || r.place + 'th'}`}</b><span>${r.pts}/4 points${r.prize ? ' · prize ' + money(r.prize) : ''}</span></div>${btn('ctDesk', '', 'Championship desk', '', 'pri')}${btn('closeSheet', '', 'Close')}</div>`,
  );
}
ACT.ctDesk = () => ctOk() && ctSheet();
ACT.ctPodium = () => podiumSheet();
