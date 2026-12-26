/* ===== real-world figures on top of the country table: government, ruler, people, income =====
   Population in millions and income (GDP per person, thousand US$) are rounded estimates for about 2025. */
const PEOPLE = `Algeria 47 5.6|Angola 38 2.6|Benin 14 1.5|Botswana 2.5 7.8|Burkina Faso 24 1.0|Burundi 14 .15|Cabo Verde .52 5.3|Cameroon 29 1.8|Central African Republic 5.5 .5|Chad 20 1.0|Comoros .87 1.7|Congo 6.3 2.5|DR Congo 112 .7|Côte d’Ivoire 32 2.7|Djibouti 1.2 3.9|Egypt 118 3.4|Equatorial Guinea 1.9 6.7|Eritrea 3.6 .6|Eswatini 1.2 4.1|Ethiopia 135 1.0|Gabon 2.5 8.4|Gambia 2.8 .9|Ghana 35 2.4|Guinea 15 1.7|Guinea-Bissau 2.2 1.0|Kenya 57 2.3|Lesotho 2.3 1.0|Liberia 5.7 .85|Libya 7.4 6.3|Madagascar 33 .55|Malawi 22 .5|Mali 25 1.1|Mauritania 5.3 2.3|Mauritius 1.26 12|Morocco 38 4.4|Mozambique 35 .66|Namibia 3.1 4.4|Niger 28 .7|Nigeria 237 1.1|Rwanda 14.6 1.0|São Tomé and Príncipe .24 3.6|Senegal 19 1.8|Seychelles .13 19|Sierra Leone 8.8 .9|Somalia 20 .65|South Africa 63 6.4|South Sudan 12 .25|Sudan 51 1.0|Tanzania 70 1.2|Togo 9.7 1.1|Tunisia 12.3 4.4|Uganda 51 1.2|Zambia 21 1.3|Zimbabwe 17 2.8|Afghanistan 43 .41|Armenia 3.0 8.9|Azerbaijan 10.3 7.6|Bahrain 1.6 30|Bangladesh 175 2.7|Bhutan .8 4.1|Brunei .46 33|Cambodia 17.6 2.9|China 1409 14|Cyprus 1.36 39|Georgia 3.7 9.6|India 1464 2.9|Indonesia 285 5.0|Iran 92 4.3|Iraq 46 5.7|Israel 10 59|Japan 123 34|Jordan 11.5 4.9|Kazakhstan 20.8 14|Kuwait 5.1 32|Kyrgyzstan 7.3 2.7|Laos 7.9 2.1|Lebanon 5.8 5.3|Malaysia 36 13|Maldives .53 13|Mongolia 3.5 7|Myanmar 54 1.2|Nepal 30 1.5|North Korea 26.5 .65|Oman 5.3 20|Pakistan 255 1.6|Palestine 5.6 2.6|Philippines 117 4.2|Qatar 3.1 71|Saudi Arabia 35 35|Singapore 6.1 93|South Korea 51.7 36|Sri Lanka 22 4.7|Syria 25 .9|Tajikistan 10.8 1.6|Thailand 72 7.6|Timor-Leste 1.4 1.5|Turkey 86 18|Turkmenistan 7.6 12|United Arab Emirates 11.3 50|Uzbekistan 37 3.5|Vietnam 101 4.7|Yemen 42 .42|Albania 2.4 11|Andorra .08 49|Austria 9.2 58|Belarus 9.0 8.3|Belgium 11.8 57|Bosnia and Herzegovina 3.1 9.3|Bulgaria 6.4 18|Croatia 3.9 26|Czechia 10.9 33|Denmark 6.0 76|Estonia 1.37 33|Finland 5.6 56|France 68.6 47|Germany 83.5 57|Greece 10.4 26|Hungary 9.5 25|Iceland .39 90|Ireland 5.4 129|Italy 59 43|Latvia 1.86 24|Liechtenstein .04 210|Lithuania 2.9 32|Luxembourg .68 147|Malta .57 45|Moldova 2.4 8|Monaco .039 256|Montenegro .62 14|Netherlands 18 73|North Macedonia 1.8 9.6|Norway 5.6 92|Poland 36.5 28|Portugal 10.7 32|Romania 19 22|Russia 144 17|San Marino .034 57|Serbia 6.6 15|Slovakia 5.4 28|Slovenia 2.1 37|Spain 49 38|Sweden 10.6 62|Switzerland 9.0 112|Ukraine 38 6|United Kingdom 69.5 57|Vatican City .0008 90|Antigua and Barbuda .094 24|Argentina 46 15|Bahamas .4 39|Barbados .28 27|Belize .42 8|Bolivia 12.4 4.6|Brazil 213 11|Canada 41.5 55|Chile 19.9 18|Colombia 53 8.3|Costa Rica 5.2 20|Cuba 10.9 6|Dominica .066 10|Dominican Republic 11.5 12|Ecuador 18 7|El Salvador 6.3 5.9|Grenada .12 12|Guatemala 18.7 6.4|Guyana .83 30|Haiti 11.9 2.7|Honduras 10.8 3.6|Jamaica 2.8 8|Mexico 132 13|Nicaragua 7 2.9|Panama 4.5 20|Paraguay 7 6.4|Peru 34 9|Saint Kitts and Nevis .047 22|Saint Lucia .18 14|Saint Vincent .1 11|Suriname .64 7|Trinidad and Tobago 1.37 19|United States 342 90|Uruguay 3.4 24|Venezuela 28.5 3.5|Australia 27.2 65|Fiji .93 6.7|Kiribati .13 2.5|Marshall Islands .037 7.5|Micronesia .11 4.5|Nauru .012 13|New Zealand 5.3 48|Palau .018 17|Papua New Guinea 10.8 3|Samoa .22 5|Solomon Islands .84 2.2|Tonga .1 5.5|Tuvalu .0096 6|Vanuatu .33 3.6`;
/* government: [code, how it is described, what the ruler is called]. Countries not listed keep the table's code. */
const RULE = {};
const rule = (code, label, title, names) => names.split('|').forEach(n => (RULE[n] = [code, label, title]));
rule('D', 'Hereditary dictatorship', 'Supreme Leader', 'North Korea');
rule(
  'D',
  'Authoritarian presidential rule',
  'President',
  'Russia|Belarus|Turkmenistan|Tajikistan|Equatorial Guinea|Azerbaijan|Nicaragua|Cameroon|South Sudan',
);
rule('D', 'Authoritarian rule, one dominant party', 'Prime Minister', 'Cambodia');
rule('D', 'Military-backed government', 'President', 'Myanmar|Chad');
rule('D', 'Authoritarian transition government', 'Acting President', 'Venezuela');
rule('O', 'One-party communist state', 'General Secretary', 'China|Vietnam|Laos');
rule('O', 'One-party communist state', 'First Secretary', 'Cuba');
rule('O', 'One-party state, no elections', 'President', 'Eritrea');
rule('J', 'Military junta', 'Junta Leader', 'Burkina Faso|Mali|Niger|Sudan|Guinea-Bissau|Madagascar');
rule('T', 'Theocracy', 'Supreme Leader', 'Iran');
rule('T', 'Theocratic emirate', 'Emir', 'Afghanistan');
rule('T', 'Elective theocratic monarchy', 'Pope', 'Vatican City');
rule('A', 'Absolute monarchy', 'King', 'Saudi Arabia|Eswatini|Bahrain|Jordan|Morocco');
rule('A', 'Absolute monarchy', 'Sultan', 'Oman|Brunei');
rule('A', 'Absolute monarchy', 'Emir', 'Qatar|Kuwait');
rule('A', 'Federation of ruling families', 'President', 'United Arab Emirates');
rule(
  'M',
  'Constitutional monarchy',
  'Prime Minister',
  'United Kingdom|Japan|Spain|Belgium|Netherlands|Denmark|Sweden|Norway|Luxembourg|Thailand|Malaysia|Bhutan|Lesotho|Tonga|Canada|Australia|New Zealand|Jamaica|Bahamas|Belize|Antigua and Barbuda|Grenada|Saint Kitts and Nevis|Saint Lucia|Saint Vincent|Papua New Guinea|Solomon Islands|Tuvalu|Andorra',
);
rule('M', 'Principality where the prince holds real power', 'Minister of State', 'Monaco|Liechtenstein');
rule(
  'P',
  'Parliamentary republic',
  'Prime Minister',
  'India|Italy|Israel|Pakistan|Bangladesh|Nepal|Greece|Czechia|Slovakia|Hungary|Latvia|Estonia|Croatia|Bulgaria|Slovenia|Iraq|Mauritius|Armenia|Georgia|Malta|Fiji|Samoa|Vanuatu|Albania|Montenegro|North Macedonia|Poland|Ethiopia|Singapore',
);
rule('P', 'Parliamentary republic', 'Chancellor', 'Germany|Austria');
rule('P', 'Parliamentary republic', 'Taoiseach', 'Ireland');
rule('R', 'Transitional government', 'Interim President', 'Syria');

const DICT = c => 'OJTDA'.includes(c.gov);
{
  const by = {};
  PEOPLE.split('|').forEach(row => {
    const p = row.split(' '),
      pc = +p.pop(),
      pop = +p.pop();
    by[p.join(' ')] = [pop, pc];
  });
  WORLD.forEach(c => {
    const [pop, pc] = by[c.n] || [5, 8];
    c.pop = pop;
    c.pc = pc;
    /* 5 marks the giants; the rest of the income ladder follows income per person */
    if (c.gdp < 5) c.gdp = pc < 1.2 ? 1 : pc < 4.5 ? 2 : pc < 14 ? 3 : 4;
    const r = RULE[c.n];
    if (r) [c.gov, c.label, c.top] = r;
    c.top = c.top || 'President';
  });
}
/* how salaries and prices compare with the game's base figures (a rich country is about 1) */
const econ = (n = S && S.loc) => Math.min(1.8, Math.max(0.2, Math.sqrt(C(n).pc / 85)));
const cost = x => Math.round((x * econ()) / 100) * 100;
const wealthNote = c => (c.n === 'Luxembourg' ? 'Richest country' : c.n === 'Monaco' ? 'Richest city-state on Earth' : '');
/* the same ladder is climbed everywhere; what the rungs are called depends on who holds power */
function jobTitle(job, n = S && S.loc) {
  const c = C(n);
  if (job === 'President') return c.top;
  if (job === 'Mayor')
    return c.gov === 'O' ? 'Local party boss' : c.gov === 'J' ? 'District commander' : DICT(c) ? 'Provincial governor' : 'Mayor';
  if (job === 'Senator')
    return (
      {
        O: 'Central Committee member',
        J: 'General',
        T: 'Council cleric',
        A: 'Royal minister',
        D: 'Minister',
        P: 'Member of Parliament',
        M: 'Member of Parliament',
      }[c.gov] || 'Senator'
    );
  return job;
}
