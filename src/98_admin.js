/*DEV*/
/* ===== admin panel (dev build only: the public build strips this block) ===== */
ACT.admOpen = () =>
  sheet(`<h2>Admin</h2><div class="sm mut">Marks the save as modified.</div>
 ${btn('cheats', '', '🏆 Winning panel', 'always win')}
 <h3>Wealth</h3><div class="grid">${[
   ['1e6', 'Millionaire'],
   ['1e9', 'Billionaire'],
   ['1e12', 'Trillionaire'],
 ]
   .map(([v, l]) => btn('admWealth', v, l))
   .join('')}${btn('admDebt', '', 'Clear debt')}${btn('admCash', '', '+$1M cash')}</div>
 <h3>Self</h3><div class="grid">${btn('admStat', '', 'All stats 90')}${btn('admFame', '', 'Fame +30')}${btn('admAge', '', 'Age +1')}${btn('admYounger', '1', 'Age -1')}${btn('admYounger', '10', 'Age -10')}${btn('admAP', '', 'AP 9')}${btn('admHeal', '', 'Full health')}${btn('admTax', '', 'Tax evasion: ' + (X().tax === 'evade' ? 'ON' : 'off'))}${btn('admHeat', '', 'Heat +30')}</div>
 <h3>People</h3><div class="grid">${btn('admTier', '1', 'Spawn millionaire')}${btn('admTier', '2', 'Spawn billionaire')}${btn('admTier', '3', 'Spawn trillionaire')}${btn('admJail', '', 'Jail a random NPC')}${btn('admBuzz', '', 'Run 6 months of gossip')}${btn('admBeg', '', 'Force: beg')}${btn('admGala', '', 'Force: gala')}${btn('admOver', '', 'Force: overheard')}</div>
 <h3>World</h3><div class="grid">${btn('admWar', '', 'Declare war (random)')}${btn('admNews', '', 'Open news')}${btn('admRoster', '', 'Prison roster')}</div>
 <h3>Characters</h3><div class="grid">${btn('admNpcMaker', '', 'Custom NPC Creator')}</div>
 <h3>Save</h3><div class="grid">${btn('admExport', '', 'Copy save JSON')}${btn('admWipe', '', 'Wipe this account')}</div>`);
const adm = f => () => {
  S.cheat = true;
  f();
  save();
  render();
  hubRender();
  ACT.admOpen();
};
ACT.admWealth = v =>
  adm(() => {
    S.cash = Math.max(S.cash, +v * 1.05);
  })();
ACT.admDebt = adm(() => {
  S.debt = 0;
  X().cs = 0;
  X().bk = 0;
});
ACT.admCash = adm(() => {
  S.cash += 1e6;
});
ACT.admStat = adm(() => {
  for (const k in S.stats) S.stats[k] = 90;
});
ACT.admFame = adm(() => {
  S.fame = clamp((S.fame || 0) + 30);
});
ACT.admAge = adm(() => {
  S.t += 12;
  yearEnd(age());
});
ACT.admAP = adm(() => {
  S.ap = 9;
});
ACT.admHeal = adm(() => {
  S.stats.H = 100;
  S.flags.ill = 0;
});
ACT.admTax = adm(() => {
  X().tax = X().tax === 'evade' ? 'honest' : 'evade';
});
ACT.admHeat = adm(() => {
  addHeat(30);
  later('probeBeat', 1, {});
});
ACT.admTier = t => adm(() => spawnTier(+t))();
ACT.admJail = adm(() => {
  const n = liveNpcs().find(n => n.id && n.cat !== 'parent');
  if (n) {
    n.jail = S.t + 24;
    prisonTick();
  }
});
ACT.admBuzz = adm(() => {
  for (let i = 0; i < 6; i++) tickQ();
});
ACT.admBeg = () => {
  closeSheet();
  later('beg', 0);
  tickQ();
};
ACT.admGala = () => {
  closeSheet();
  later('gala', 0);
  tickQ();
};
ACT.admOver = () => {
  closeSheet();
  const c = feed().find(f => f.topic === 'me');
  if (c) {
    later('overheard', 0, { cid: c.id });
    tickQ();
  } else toast('No gossip yet');
};
ACT.admWar = () => {
  closeSheet();
  const t = WORLD.find(c => c.n !== S.loc);
  if (S.pres && t) ACT.warGo(t.n);
  else toast('Presidency only');
};
ACT.admNews = () => {
  closeSheet();
  tvSheet();
};
ACT.admRoster = () => {
  const l = Object.values(S.ppl).filter(n => n.pr);
  sheet(
    `<h2>Prison roster</h2>${l.map(n => `<div class="rowx"><span>${esc(n.name)} <small class="mut">${esc(n.role)} · ${Math.max(0, n.jail - S.t)} mo${isKin(n) ? ' · family' : ''}</small></span></div>`).join('') || '<div class="mut">Empty.</div>'}${btn('admOpen', '', 'Back')}`,
  );
};
ACT.admExport = () => {
  try {
    navigator.clipboard.writeText(JSON.stringify(S));
    toast('Copied');
  } catch (e) {
    toast('Clipboard blocked');
  }
};
ACT.admWipe = () => {
  try {
    localStorage.removeItem(KEY());
  } catch (e) {}
  S = null;
  closeSheet();
  render();
};
/*ENDDEV*/
