/* ===== your own thoughts by age and circumstance ===== */
/* a thought is assembled from what your life looks like, and holds for the month */
function mindNow() {
  const a = age(),
    r = hrand('mind' + S.id + S.t),
    p = [a < 4 ? 'baby' : a < 12 ? 'kid' : a < 18 ? 'teen' : a < 65 ? 'adult' : 'old'];
  if (a >= 18 && S.cash < 500) p.push('poor');
  if (tl() > 0) p.push('rich');
  if (S.rep.und > 20) p.push('crime');
  if (S.flags.ill) p.push('sick');
  if (S.pres) p.push('office');
  if (a >= 6 && S.hap < 35) p.push('sad');
  if (a >= 6 && S.hap > 80) p.push('glad');
  if (a >= 18 && S.job === 'Lawyer') p.push('lawyer');
  if (S.log[0] && a >= 8 && S.t - S.log[0].t < 12 && r() < 0.3) return 'I keep thinking about it: ' + S.log[0].x;
  const frames = F['T_' + p[Math.floor(r() * p.length)]].split('~');
  return talkFill(frames[Math.floor(r() * frames.length)], 'plain', false, { young: a < 18 }, r);
}
