/*DEV*/
/* ===== Custom NPC Creator: lives in the dev panel, saved in this browser, moves between runs as JSON ===== */
const NPCM_KEY = 'll2_custom_npcs';
/* [field, label, rows] */
const NPCM_FIELDS = [
  ['name', 'Name'],
  ['age', 'Age'],
  ['g', 'Gender (m or f)'],
  ['role', 'Role (teacher, ex, landlord…)'],
  ['backstory', 'Backstory', 3],
  ['traits', 'Psychological traits (comma separated)', 2],
  ['quirks', 'Speaking quirks', 2],
  ['motive', 'Hidden motive', 2],
  ['greeting', 'First message', 2],
  ['example', 'Example dialogue (a few lines in their voice)', 4],
  ['mood', 'Mood'],
  ['score', 'Relationship score (-100 to 100)'],
];
let NPCM_EDIT = -1;
const npcmLoad = () => {
  try {
    return JSON.parse(localStorage.getItem(NPCM_KEY) || '[]');
  } catch (e) {
    return [];
  }
};
const npcmStore = list => {
  try {
    localStorage.setItem(NPCM_KEY, JSON.stringify(list));
  } catch (e) {
    toast('This browser will not keep it. Export the JSON instead.');
  }
};
/* typed and imported values are both untrusted: fix types and lengths here, once */
function npcmClean(o) {
  const text = (v, n = 600) =>
      String(v ?? '')
        .trim()
        .slice(0, n),
    num = (v, a, b, d) => (Number.isFinite(+v) && v !== '' ? clamp(Math.round(+v), a, b) : d);
  const out = Object.fromEntries(NPCM_FIELDS.map(([k]) => [k, text(o?.[k], k === 'name' || k === 'role' ? 40 : 600)]));
  out.age = num(o?.age, 1, 120, 25);
  out.g = out.g.toLowerCase().startsWith('f') ? 'f' : 'm';
  out.score = num(o?.score, -100, 100, 0);
  out.tier = NPCE_TIERS.includes(o?.tier) ? o.tier : 'Stranger';
  out.profanity = num(o?.profanity, 0, 3, 1);
  return out;
}
function npcmSheet() {
  const list = npcmLoad(),
    d = list[NPCM_EDIT] || npcmClean({ name: '', role: 'Neighbour' });
  const field = ([k, label, rows]) =>
    `<label class="npcf">${label}${rows ? `<textarea id="npcm_${k}" rows="${rows}">${esc(d[k])}</textarea>` : `<input id="npcm_${k}" value="${esc(NPCM_EDIT < 0 && k === 'name' ? '' : d[k])}">`}</label>`;
  const select = (k, label, opts) =>
    `<label class="npcf">${label}<select id="npcm_${k}">${opts.map(([v, l]) => `<option value="${v}" ${String(d[k]) === String(v) ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
  sheet(
    `<h2>Custom NPC Creator</h2>${list
      .map(
        (p, i) =>
          `<div class="rowx"><span style="flex:1">${esc(p.name)} <small class="mut">${esc(p.role)} · ${p.age}</small></span><button class="btn npcsm" data-a="admNpcAdd" data-p="${i}">Add to life</button><button class="btn npcsm" data-a="admNpcEdit" data-p="${i}">Edit</button><button class="btn npcsm" data-a="admNpcDel" data-p="${i}">Delete</button></div>`,
      )
      .join(
        '',
      )}<h3>${NPCM_EDIT < 0 ? 'New character' : 'Editing ' + esc(d.name)}</h3>${NPCM_FIELDS.slice(0, 4).map(field).join('')}${select(
      'tier',
      'Relationship tier',
      NPCE_TIERS.map(t => [t, t]),
    )}${select(
      'profanity',
      'Profanity level',
      NPCE_SWEAR.map((l, i) => [i, l]),
    )}${NPCM_FIELDS.slice(4).map(field).join('')}${btn('admNpcSave', '', 'Save character', '', 'pri')}<label class="npcf">JSON (export puts it here; paste here to import)<textarea id="npcm_json" rows="4"></textarea></label><div class="grid">${btn('admNpcExport', '', 'Export JSON')}${btn('admNpcImport', '', 'Import JSON')}</div>${btn('admOpen', '', 'Back to admin')}`,
  );
}
ACT.admNpcMaker = () => {
  NPCM_EDIT = -1;
  npcmSheet();
};
ACT.admNpcEdit = i => {
  NPCM_EDIT = +i;
  npcmSheet();
};
ACT.admNpcDel = i => {
  const list = npcmLoad();
  list.splice(+i, 1);
  npcmStore(list);
  NPCM_EDIT = -1;
  npcmSheet();
};
ACT.admNpcSave = () => {
  const read = k => $('#npcm_' + k)?.value ?? '',
    d = npcmClean(Object.fromEntries([...NPCM_FIELDS.map(f => f[0]), 'tier', 'profanity'].map(k => [k, read(k)])));
  if (!d.name) return toast('Give them a name');
  const list = npcmLoad();
  if (NPCM_EDIT >= 0) list[NPCM_EDIT] = d;
  else list.push(d);
  npcmStore(list);
  NPCM_EDIT = -1;
  toast('Saved ' + d.name);
  npcmSheet();
};
ACT.admNpcExport = () => {
  const box = $('#npcm_json');
  box.value = JSON.stringify(npcmLoad(), null, 1);
  box.select();
  navigator.clipboard?.writeText(box.value).then(
    () => toast('Copied'),
    () => {},
  );
};
ACT.admNpcImport = () => {
  let got;
  try {
    got = [JSON.parse($('#npcm_json').value)].flat();
  } catch (e) {
    return toast('That is not JSON');
  }
  const good = got.filter(o => o && typeof o === 'object' && o.name).map(npcmClean);
  if (!good.length) return toast('No characters in there');
  npcmStore([...npcmLoad(), ...good]);
  toast('Imported ' + good.length);
  npcmSheet();
};
ACT.admNpcAdd = i => {
  const d = npcmLoad()[+i];
  if (!d) return;
  /* a partner has to be an adult, and so do you */
  const tier = d.tier === 'Partner' && (d.age < 18 || age() < 18) ? 'Friend' : d.tier;
  const cat =
    { Parent: 'parent', Family: 'family', Friend: 'friend', Rival: 'rival', Enemy: 'rival', Boss: 'work' }[tier] || 'contact';
  S.cheat = true;
  const n = mkNpc({ g: d.g, age: d.age, cat, role: d.role || tier, bond: clamp(Math.round(30 + d.score / 1.4)) });
  Object.assign(n, { name: d.name, first: d.name.split(' ')[0] });
  n.cs = {
    backstory: d.backstory || 'keeps their past to themselves',
    traits: d.traits ? d.traits.split(',').map(t => t.trim()) : [n.trait],
    quirks: d.quirks || 'plain speech',
    profanity: d.age < 16 ? 0 : d.profanity,
    motive: d.motive || 'nothing in particular',
    example: d.example,
    mood: d.mood || 'calm',
    tier,
    score: d.score,
    chat: d.greeting ? [{ who: 'them', done: 1, i: 0, alts: [{ r: d.greeting }] }] : [],
    ltm: [],
  };
  save();
  render();
  NPCE.open('npc:' + n.id);
};
/*ENDDEV*/
