/* ===== world news: a seeded simulation of the wider world (never saved) + Fame ===== */
const WEV = [
  ['{c} holds snap elections', 'neutral'],
  ['{c} hit by severe floods', 'bad'],
  ['{c} signs trade deal with {d}', 'good'],
  ['Markets in {c} rally on rate cut', 'good'],
  ['Protests grow in {c} over prices', 'bad'],
  ['{c} wins regional football title', 'good'],
  ['Scientists in {c} announce vaccine breakthrough', 'good'],
  ['{c} and {d} trade accusations over border', 'bad'],
  ['Corruption probe rocks {c} government', 'bad'],
  ['{c} hosts climate summit', 'neutral'],
  ['The currency of {c} slides', 'bad'],
  ['Tech giant opens campus in {c}', 'good'],
];
function worldNews(scope) {
  const out = [];
  for (let m = S.t; m > S.t - 30 && out.length < 8; m--) {
    const r = hrand(S.seed + 'wn' + m + scope),
      c = scope === 'my' ? S.loc : WORLD[Math.floor(r() * WORLD.length)].n;
    if (r() < (scope === 'my' ? 0.45 : 0.6)) {
      const e = WEV[Math.floor(r() * WEV.length)],
        d = WORLD[Math.floor(r() * WORLD.length)].n;
      out.push({ t: m, h: e[0].replace('{c}', c).replace('{d}', d), k: e[1] });
    }
  }
  return out;
}
/* ===== fame ===== */
/* fame: rises with office, wealth and scandal, fades without them */
YEAR_HOOKS.push(() => {
  const base = [0, 6, 16, 32][S.rank] || 0,
    w = [0, 6, 14, 22][tl()];
  /* standing still earns little, and less the better known you already are */
  const f = S.fame || 0;
  S.fame = clamp(f * 0.92 + (base + w * 0.4 + (S.pres ? 25 : 0)) * 0.15 * (1 - f / 100));
});
