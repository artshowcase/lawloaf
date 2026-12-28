/* ===== angry people get their own card ===== */
const rough = n => Math.min(age(), n.age) >= 18;
const FELT = { hate: 'outraged', dislike: 'irritated', meh: 'nosy', like: 'chatty', love: 'clingy', crush: 'flustered' };
const canHook = n => rough(n) && !isKin(n);
/* the card from the sketch: face, how they feel, what they blurt, then blunt choices */
const moodCard = (n, feel, said) =>
  `<div class="c">${avatarHTML(n, 180)}<h2>${esc(n.first)} felt ${feel}</h2></div>${npcLine(n, n.first + ': ' + said)}`;
function outScene(n, said) {
  const line = said || say(n, 'RAGE'),
    them = n.g === 'f' ? 'her' : 'him';
  const choices = [
    canHook(n) && { t: 'Kill', cls: 'warn', big: 1, do: () => killNpc(n) },
    {
      t: 'Ignore',
      do: () => {
        n.bond = clamp(n.bond - 3, -100, 100);
        return npcLine(n, say(n, 'IGNORED'));
      },
    },
    !rough(n) && {
      t: 'Yell back',
      do: () => {
        n.bond = clamp(n.bond - 8, -100, 100);
        return npcLine(n, say(n, 'DEFY'));
      },
    },
    canHook(n) && { t: 'Fuck ' + them, do: () => hookUp(n) },
  ].filter(Boolean);
  return { title: '', body: moodCard(n, 'outraged', line), choices };
}
function hookUp(n) {
  if (!canHook(n)) return '';
  if (!chance(clamp(0.2 + (S.looks - 40) / 150 + S.stats.C / 400, 0.08, 0.8))) {
    n.bond = clamp(n.bond - 6, -100, 100);
    remember(n, 'turned you down', -6);
    return npcLine(n, say(n, 'TURNED_DOWN'));
  }
  n.bond = clamp(n.bond + 15, -100, 100);
  remember(n, 'spent the night', 10);
  fx({ hap: 8 });
  const sp = spouse();
  let caught = '';
  if (sp && sp !== n && chance(0.35)) {
    sp.bond = clamp(sp.bond - 40, -100, 100);
    remember(sp, 'found out you cheated', -30);
    caught = `<p class="bad">${esc(sp.first)} found out.</p>`;
  }
  logAdd('You and ' + n.first + ' settled it behind a closed door.', '');
  return npcLine(n, say(n, 'NIGHT_YES')) + '<p class="mut sm">The door closes. Nobody mentions the broken lamp.</p>' + caught;
}
function killNpc(n) {
  if (!canHook(n) || !n.alive) return '';
  if (!chance(clamp(0.45 + S.stats.P / 250, 0.3, 0.85))) {
    n.bond = -100;
    n.fear += 20;
    remember(n, 'tried to kill you off', -60);
    fx({ H: -12, m: -10, und: 6 });
    later('reported', between(1, 3), { who: n.id }, 0.8);
    return npcLine(n, say(n, 'SCREAM')) + '<p class="bad">They got away. You are hurt.</p>';
  }
  n.alive = false;
  fx({ m: -30, und: 14, hap: -8 });
  crime();
  logAdd(n.name + ' is dead, and it was you.', 'b');
  const caught = chance(0.45) ? jail(between(120, 300)) : '<p class="mut sm">Nobody saw. That you know of.</p>';
  return `<p>${esc(n.first)} will not be talking back again.</p>${caught}`;
}
