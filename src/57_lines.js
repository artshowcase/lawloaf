/* ===== your own thoughts by age and circumstance ===== */
const me1 = t => t.replace('{me}', S.name.split(' ')[0]);
const AGETH = {
  baby: ['Big shapes. Warm voice.', 'Where did the spoon go?', 'The floor is very interesting.'],
  kid: ['Is the dark bigger at night?', 'I want to be first.', 'Why do adults whisper?'],
  teen: ["Everyone saw that, didn't they?", 'Who am I supposed to be?', "One day I'll leave this town."],
  adult: ['Rent is due again.', 'Is this the life I chose?', 'I should call home.'],
  old: ['The stairs got longer.', 'Who will remember this?', "I'd do some of it differently."],
  poor: ['Count it again.', 'Skip lunch or the bus?'],
  rich: ['Who likes me for me?', 'Another invitation.'],
  crime: ['Was that a siren?', 'Act normal.'],
  sick: ["It's probably nothing. Probably."],
  office: ['Every choice makes an enemy.'],
};
function thoughtPool() {
  const a = age(),
    p = [...AGETH[a < 4 ? 'baby' : a < 12 ? 'kid' : a < 18 ? 'teen' : a < 65 ? 'adult' : 'old']];
  if (a >= 18 && S.cash < 500) p.push(...AGETH.poor);
  if (tl() > 0) p.push(...AGETH.rich);
  if (S.rep.und > 20) p.push(...AGETH.crime);
  if (S.flags.ill) p.push(...AGETH.sick);
  if (S.pres) p.push(...AGETH.office);
  if (a >= 6 && S.hap < 35) p.push('Everything feels heavy lately.', 'When did I last laugh?');
  if (a >= 6 && S.hap > 80) p.push('Today is a good day.');
  if (a >= 18 && S.job === 'Lawyer') p.push('The file is still on my desk.', 'What did the witness leave out?');
  if (S.log[0] && a >= 8 && S.t - S.log[0].t < 12) p.push('I keep thinking about it: ' + S.log[0].x);
  return p;
}
const mindNow = () => {
  const p = thoughtPool();
  return p[Math.floor(hrand('mind' + S.id + S.t)() * p.length)];
};
