/* ===== plastic surgery: it changes your face and your Looks score, it costs, and it can go wrong ===== */
/* id, name, price, looks gained, which part of the drawn face changes */
const OPS = [
  ['nose', 'Nose job', 6000, 7, ''],
  ['eyes', 'Eye surgery', 5000, 6, 'e'],
  ['brows', 'Brow lift', 2500, 4, 'b'],
  ['lips', 'Lip surgery', 3000, 4, 'm'],
  ['jaw', 'Jaw and chin', 9000, 9, ''],
  ['skin', 'Skin treatment', 1500, 3, ''],
  ['hair', 'Hair transplant', 4000, 5, 'h'],
];
const CLINICS = [
  ['Back-alley clinic', 0.4, 0.35],
  ['Private clinic', 1, 0.1],
  ['Celebrity surgeon', 4, 0.02],
];
let surgClinic = 1;
function newPart(k) {
  if (k === 'h') return hairLook(S.gender).h ?? lookRandom(S.gender).h;
  const all = k === 'e' ? EYES : [...Array((k === 'b' ? AV.brow : AV.mouth).length).keys()];
  return pick(all.filter(v => v !== S.look[k]));
}
const opPrice = o => cost(o[2] * CLINICS[surgClinic][1]);
function surgSheet(note = '') {
  sheet(`<h2>🏥 Plastic surgery</h2>${note}<div class="c">${avatarHTML(S, 120)}<p class="sm">Looks ${S.looks}/100</p></div>
  <div class="grid">${CLINICS.map((c, i) => `<button class="btn" style="margin:0" aria-pressed="${i === surgClinic}" data-a="sgClinic" data-p="${i}">${i === surgClinic ? '✓ ' : ''}${c[0]}<small>${Math.round(c[2] * 100)}% risk</small></button>`).join('')}</div>
  ${OPS.map(o => btn('sgDo', o[0], o[1], money(opPrice(o)))).join('')}<p class="sm mut">One operation a year. A botched one makes you look worse.</p>${btn('closeSheet', '', 'Close')}`);
}
ACT.sgOpen = () => (inside() ? toast('Not from a cell') : age() < 18 ? toast('Surgery is for adults') : surgSheet());
ACT.sgClinic = i => {
  if (CLINICS[+i]) surgClinic = +i;
  surgSheet();
};
ACT.sgDo = id => {
  const o = OPS.find(o => o[0] === id);
  if (!o || !S.look || inside() || age() < 18) return;
  if (X().surg === age()) return toast('Let it heal. Come back next year');
  if (!pay(opPrice(o))) return;
  X().surg = age();
  const [, , risk] = CLINICS[surgClinic],
    botched = chance(risk);
  if (o[4]) {
    const part = newPart(o[4]);
    if (part !== undefined) S.look = { ...S.look, [o[4]]: part };
  }
  /* 99 at most: a born 100 stays something only birth gives */
  S.looks = botched ? Math.max(1, S.looks - between(8, 18)) : Math.max(S.looks, Math.min(99, S.looks + between(1, o[3])));
  fx(botched ? { hap: -10, H: -8 } : { hap: 5, H: -2 });
  if ((S.fame || 0) >= 30) S.news.unshift({ t: S.t, h: `Did ${S.name} have work done?`, k: botched ? 'bad' : 'good' });
  logAdd(botched ? `${o[1]} went wrong.` : `${o[1]}: healed well.`, botched ? 'b' : 'g');
  save();
  render();
  surgSheet(
    botched
      ? '<p class="bad">It went wrong. Your face is swollen and uneven.</p>'
      : '<p class="good">The bandages come off. You like what you see.</p>',
  );
};
const surgHealth = HUBV.health;
HUBV.health = () => `<div class="card">${btn('sgOpen', '', '🏥 Plastic surgery', 'adults only')}</div>` + surgHealth();
