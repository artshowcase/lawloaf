/* motion for everything that moves a number: money counts and bars glide from where they were */
const METERS = {};
let CASH_SHOWN = null;
function glide(root) {
  if (reduced()) return;
  for (const bar of root.querySelectorAll('.meter i')) {
    const key = bar.parentElement.previousElementSibling?.firstElementChild?.textContent;
    if (!key) continue;
    const to = bar.style.width,
      from = METERS[key] ?? '0%';
    METERS[key] = to;
    if (from !== to) bar.animate([{ width: from }, { width: to }], { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
}
function countCash() {
  const el = document.querySelector('#app .top .c b');
  if (!el || !S) return;
  const to = S.cash,
    from = CASH_SHOWN?.id === S.id ? CASH_SHOWN.v : to,
    start = performance.now();
  CASH_SHOWN = { id: S.id, v: to };
  if (from === to || reduced()) return;
  el.classList.add(to > from ? 'up' : 'down');
  const step = now => {
    const p = clamp((now - start) / 600, 0, 1);
    el.textContent = money(Math.round(from + (to - from) * (1 - (1 - p) ** 3)));
    if (p < 1 && el.isConnected) requestAnimationFrame(step);
  };
  step(start);
}
const renderStill = render;
render = function () {
  renderStill();
  glide($('#app'));
  countCash();
};
const sheetStill = sheet;
sheet = function (html, opt) {
  sheetStill(html, opt);
  glide($('#sheetRoot'));
};
