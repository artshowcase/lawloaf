/* ===== religion: you are born into your family's faith; keep going, or keep saying no and become an atheist ===== */
ICONS['🕯'] =
  '<rect x="8.5" y="10" width="7" height="11" rx="1.5" fill="#fffaf0"/><path d="M12 2q4 4.500 0 7-4-2.500 0-7z" fill="#ff9f43"/><path d="M12 9v1.500" fill="none"/><rect x="5" y="20" width="14" height="2.500" rx="1" fill="#b08d57"/>';
/* faith: the regular activity, the big day, the place, and the countries where it is the usual family faith */
const FAITHS = {
  Catholic: [
    'Sunday Mass',
    'Christmas Mass',
    'church',
    'Philippines|Mexico|Brazil|Italy|Spain|Poland|France|Argentina|Colombia|Peru|Ireland|Portugal|Venezuela|Vatican City|Austria|Chile|Ecuador|El Salvador|Timor-Leste|Croatia|Lithuania|Belgium|Bolivia|Paraguay|Guatemala|Honduras|Nicaragua|Costa Rica|Panama|Cuba|Dominican Republic|Malta|Monaco|San Marino|Andorra|DR Congo|Burundi|Angola',
  ],
  Muslim: [
    'Friday prayers',
    'Eid prayers',
    'mosque',
    'Indonesia|Pakistan|Bangladesh|Egypt|Iran|Iraq|Turkey|Saudi Arabia|Morocco|Algeria|Sudan|Afghanistan|Yemen|Syria|Malaysia|Uzbekistan|Jordan|United Arab Emirates|Qatar|Kuwait|Oman|Bahrain|Libya|Tunisia|Somalia|Senegal|Mali|Niger|Palestine|Kazakhstan|Tajikistan|Turkmenistan|Kyrgyzstan|Azerbaijan|Mauritania|Gambia|Guinea|Djibouti|Comoros|Maldives|Brunei|Lebanon|Albania|Chad|Nigeria',
  ],
  Orthodox: [
    'Sunday liturgy',
    'Easter vigil',
    'church',
    'Russia|Greece|Romania|Serbia|Ukraine|Bulgaria|Georgia|Armenia|Ethiopia|Eritrea|Belarus|Moldova|Cyprus|Montenegro|North Macedonia',
  ],
  Hindu: ['temple puja', 'the Diwali prayers', 'temple', 'India|Nepal|Mauritius'],
  Buddhist: [
    'temple offerings',
    'Vesak at the temple',
    'temple',
    'Thailand|Cambodia|Myanmar|Laos|Sri Lanka|Bhutan|Mongolia|Vietnam|Singapore',
  ],
  Jewish: ['Shabbat service', 'the Passover Seder', 'synagogue', 'Israel'],
  Shinto: ['a shrine visit', 'the New Year shrine visit', 'shrine', 'Japan'],
  Christian: ['Sunday service', 'the Christmas service', 'church', ''],
};
const bornFaith = () => Object.keys(FAITHS).find(k => FAITHS[k][3].split('|').includes(S.country)) || 'Christian';
const faith = () => (X().faith = X().faith || { r: bornFaith(), no: 0, yes: 0, atheist: 0 });
const faithName = () => (faith().atheist ? 'Atheist' : faith().r);
function faithFolk() {
  return Object.values(S.ppl).filter(n => n.alive && !n.pr && ['parent', 'family'].includes(n.cat));
}
function faithGo(big) {
  const f = faith();
  f.no = 0;
  f.yes++;
  fx({ hap: big ? 5 : 3, m: 3 });
  for (const n of faithFolk()) n.bond = clamp(n.bond + (big ? 4 : 2));
  if (f.atheist && f.yes >= 2) {
    f.atheist = 0;
    logAdd('You found your way back to your family’s faith.', 'n');
    return 'Something about it feels like home again. You are no longer an atheist.';
  }
  return f.atheist
    ? 'You sit through it. You are not sure yet.'
    : 'The songs and the faces are familiar. You feel a little lighter.';
}
function faithNo() {
  const f = faith();
  f.yes = 0;
  f.no++;
  for (const n of faithFolk()) n.bond = clamp(n.bond - 2);
  if (!f.atheist && f.no >= 3) {
    f.atheist = 1;
    logAdd('You stopped believing. You are an atheist now.', 'n');
    for (const n of faithFolk()) {
      const p = npcePersona('npc:' + n.id);
      if (p) npceKeep(p, `${S.name} says they do not believe any more.`);
    }
    return 'You have said no enough times to know why. You are an atheist.';
  }
  return f.atheist ? 'You stay home.' : `You stay home. The family notices (${f.no} of 3 before you call yourself an atheist).`;
}
function faithScene(big) {
  const f = faith(),
    [act, day] = FAITHS[f.r],
    what = big ? day : act;
  return {
    icon: '🕯',
    title: `Time for ${what}`,
    body: `<p>${age() < 18 ? 'Your family is getting ready and calls you to come.' : 'The day has come round again, and your family asks if you are coming.'}</p>`,
    choices: [
      { t: 'Go', do: () => faithGo(big) },
      { t: 'Refuse', do: faithNo },
    ],
  };
}
ACT.faGo = () => {
  if (inside()) return toast('Not from a cell');
  if (faith().y === age()) return toast('You already went this year');
  faith().y = age();
  const m = faithGo(false);
  save();
  render();
  toast(m);
};
/* asked a few times growing up, then only now and then */
YEAR_HOOKS.unshift(a => {
  if (!NPCE.auto || inside()) return;
  if ([7, 10, 13, 16, 19].includes(a) || (a > 19 && a % 6 === 0)) queueScene(faithScene(a % 2 === 0));
});
const faithLife = VIEW.life;
VIEW.life = el => {
  faithLife(el);
  if (age() < 5 || inside()) return;
  const f = faith(),
    [act, , place] = FAITHS[f.r];
  el.insertAdjacentHTML(
    'beforeend',
    `<div class="card"><h3>Faith</h3><div class="sm"><b>${faithName()}</b>${f.atheist ? ' · raised ' + f.r : ''}</div>${btn('faGo', '', '🕯 ' + (f.atheist ? `Visit the ${place} anyway` : 'Go to ' + act), 'once a year')}</div>`,
  );
};
const faithPrompt = mindPrompt;
mindPrompt = function (p) {
  const f = faith();
  return `The player ${f.atheist ? `is an atheist, raised ${f.r}` : `is ${f.r}`}. Speak about belief with respect.
${faithPrompt(p)}`;
};
