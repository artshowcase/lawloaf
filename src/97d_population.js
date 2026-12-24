/* ===== live population: it drifts every second, and strikes take people away ===== */
/* rough real figures in millions */
const POPM = Object.fromEntries(
  'Algeria:47|Angola:39|Benin:15|Botswana:2.5|Burkina Faso:24|Burundi:14|Cabo Verde:0.53|Cameroon:30|Central African Republic:5.5|Chad:21|Comoros:0.87|Congo:6.5|DR Congo:113|Côte d’Ivoire:33|Djibouti:1.2|Egypt:118|Equatorial Guinea:1.9|Eritrea:3.6|Eswatini:1.25|Ethiopia:135|Gabon:2.6|Gambia:2.8|Ghana:35|Guinea:15|Guinea-Bissau:2.2|Kenya:58|Lesotho:2.4|Liberia:5.7|Libya:7.5|Madagascar:33|Malawi:22|Mali:25|Mauritania:5.3|Mauritius:1.26|Morocco:38|Mozambique:36|Namibia:3.1|Niger:28|Nigeria:238|Rwanda:14.6|São Tomé and Príncipe:0.24|Senegal:19|Seychelles:0.13|Sierra Leone:8.8|Somalia:19|South Africa:64|South Sudan:12|Sudan:52|Tanzania:71|Togo:9.7|Tunisia:12.3|Uganda:51|Zambia:22|Zimbabwe:17|Afghanistan:44|Armenia:3|Azerbaijan:10.4|Bahrain:1.6|Bangladesh:176|Bhutan:0.8|Brunei:0.47|Cambodia:18|China:1405|Cyprus:1.37|Georgia:3.7|India:1470|Indonesia:286|Iran:92|Iraq:47|Israel:10|Japan:123|Jordan:11.5|Kazakhstan:21|Kuwait:5|Kyrgyzstan:7.3|Laos:7.9|Lebanon:5.8|Malaysia:36|Maldives:0.53|Mongolia:3.5|Myanmar:55|Nepal:30|North Korea:26.6|Oman:5.5|Pakistan:255|Palestine:5.6|Philippines:117|Qatar:3.1|Saudi Arabia:35|Singapore:6.1|South Korea:51.6|Sri Lanka:23|Syria:26|Tajikistan:10.8|Thailand:71.6|Timor-Leste:1.4|Turkey:86|Turkmenistan:7.6|United Arab Emirates:11.3|Uzbekistan:37|Vietnam:101.6|Yemen:42|Albania:2.4|Andorra:0.08|Austria:9.2|Belarus:9|Belgium:11.8|Bosnia and Herzegovina:3.1|Bulgaria:6.4|Croatia:3.85|Czechia:10.6|Denmark:6|Estonia:1.37|Finland:5.6|France:68.6|Germany:83.5|Greece:10.4|Hungary:9.5|Iceland:0.39|Ireland:5.4|Italy:59|Latvia:1.85|Liechtenstein:0.04|Lithuania:2.9|Luxembourg:0.68|Malta:0.57|Moldova:2.4|Monaco:0.039|Montenegro:0.62|Netherlands:18|North Macedonia:1.8|Norway:5.6|Poland:36.5|Portugal:10.7|Romania:19|Russia:144|San Marino:0.034|Serbia:6.6|Slovakia:5.4|Slovenia:2.13|Spain:49|Sweden:10.6|Switzerland:9|Ukraine:39|United Kingdom:69.5|Vatican City:0.0008|Antigua and Barbuda:0.094|Argentina:46|Bahamas:0.4|Barbados:0.28|Belize:0.42|Bolivia:12.5|Brazil:213|Canada:40|Chile:19.9|Colombia:53|Costa Rica:5.2|Cuba:10.9|Dominica:0.066|Dominican Republic:11.5|Ecuador:18|El Salvador:6.4|Grenada:0.117|Guatemala:18.6|Guyana:0.83|Haiti:11.9|Honduras:11|Jamaica:2.8|Mexico:132|Nicaragua:7|Panama:4.6|Paraguay:7|Peru:34.6|Saint Kitts and Nevis:0.047|Saint Lucia:0.18|Saint Vincent:0.1|Suriname:0.64|Trinidad and Tobago:1.5|United States:342|Uruguay:3.4|Venezuela:28.5|Australia:27|Fiji:0.93|Kiribati:0.136|Marshall Islands:0.036|Micronesia:0.11|Nauru:0.012|New Zealand:5.3|Palau:0.018|Papua New Guinea:10.8|Samoa:0.22|Solomon Islands:0.82|Tonga:0.104|Tuvalu:0.0095|Vanuatu:0.33'
    .split('|')
    .map(s => s.split(':'))
    .map(([n, v]) => [n, +v * 1e6]),
);
const popShift = () => (X().popd = X().popd || {});
const popNow = n => Math.max(0, Math.round((POPM[n] ?? profile(n).pop * 1e6) + (popShift()[n] || 0)));
const popTag = n => `<b class="popv" data-c="${esc(n)}">${popNow(n).toLocaleString('en-US')}</b>`;
/* returns how many were really lost */
function killPop(n, k) {
  const lost = Math.min(popNow(n), Math.round(k));
  popShift()[n] = (popShift()[n] || 0) - lost;
  return lost;
}
/* one second of births and deaths: usually a little up, sometimes down */
function popTick(n) {
  const size = popNow(n);
  if (size) popShift()[n] = (popShift()[n] || 0) + Math.round(Math.max(1, size * 3e-7) * between(-2, 4));
}
setInterval(() => {
  if (!S || document.hidden) return;
  const els = [...document.querySelectorAll('.popv')];
  for (const n of new Set(els.map(e => e.dataset.c))) popTick(n);
  for (const e of els) e.textContent = popNow(e.dataset.c).toLocaleString('en-US');
}, 1000);
