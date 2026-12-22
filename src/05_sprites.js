/* sprite atlases: one webp per category, shown with CSS background-position (no per-sprite data URIs) */
const spr = (a, i, px = 64, cls = '') => {
  const m = ATL[a];
  if (!m || i < 0 || i >= m.n) return '';
  const c = i % m.cols,
    r = (i / m.cols) | 0;
  return `<i class="sp atl-${a} ${cls}" style="width:${px}px;height:${px}px;background-size:${m.cols * px}px ${m.rows * px}px;background-position:-${c * px}px -${r * px}px" aria-hidden="true"></i>`;
};
