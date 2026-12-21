/* ===== money & extras: stocks, property, science, books, pets, inner thoughts ===== */
const X=()=>S.flags.x||(S.flags.x={px:{},sh:{},an:0,props:[],pets:[],books:0,sci:0});
const gauss=()=>(rnd()+rnd()+rnd()-1.5)*2;
const TICK=[['NRG','Northgate Energy',.08,.25],['BNK','Meridian Bank',.07,.2],['TEC','Pixelwave',.12,.4],['FOD','Harvest Foods',.05,.12],['PHR','Lumen Pharma',.09,.3],['WAR','Ironclad Defense',.06,.22]];
const px=t=>X().px[t]||100;
YEAR_HOOKS.push(a=>{const x=X();
  for(const [t,,mu,sg] of TICK)x.px[t]=Math.max(5,Math.round(px(t)*(1+mu+x.an*.015+gauss()*sg)*100)/100);
  for(const p of x.props){p.v=Math.round(p.v*(1+.03+gauss()*.06));if(p.rent)S.cash+=p.v*.05;S.cash-=p.v*.005}
  for(const k of x.pets){k.age++;S.cash-=300;S.hap=clamp(S.hap+2);if(k.age>=k.life){k.dead=1;S.hap=clamp(S.hap-8);logAdd(k.name+' the '+k.k+' passed away. You grieve.','b')}}
  x.pets=x.pets.filter(k=>!k.dead)});
ACT.buyStk=t=>{const p=px(t),n=Math.floor(1000/p*100)/100;if(S.cash<1000)return toast('Need '+money(1000));S.cash-=1000;const x=X();x.sh[t]=(x.sh[t]||0)+n;save();render();toast('Bought '+n+' '+t)};
ACT.sellStk=t=>{const x=X(),n=x.sh[t]||0;if(!n)return;S.cash+=Math.round(n*px(t));delete x.sh[t];save();render();toast('Sold '+t)};
ACT.analyst=()=>{const x=X(),k=5000*(x.an+1);if(x.an>=3)return;if(S.cash<k)return toast('Need '+money(k));S.cash-=k;x.an++;save();render();toast('Analyst hired: better returns')};
defAction({id:'insider',name:'Trade on an insider tip',cat:'crime',when:()=>age()>=21&&S.job!=='Student',ap:1,cash:2000,skill:{I:.4,C:.3,L:.3},outcomes:[
 {k:'great',w:20,t:'The tip was real. The stock jumps.',fx:{cash:9000,dirty:6000,m:-3}},{k:'good',w:30,t:'A tidy profit.',fx:{cash:4000,dirty:3000,m:-3}},{k:'mixed',w:20,t:'The market shrugs.',fx:{m:-2}},
 {k:'bad',w:20,t:'The tip was wrong and you lose it all.',fx:{cash:-2000,m:-2}},{k:'disaster',w:10,t:'Regulators noticed the timing of your trade.',fx:{pub:-4,m:-3},later:[['sec',3,{},.9]]}]});
CQ.sec=()=>({icon:'🧾',title:'Securities investigation',body:'<p>Regulators want to know why you traded just before the announcement.</p>',choices:[
 {t:'Cooperate and settle',sub:money(15000),off:S.cash<15000,big:1,do:()=>{S.cash-=15000;fx({pub:-4});return 'You pay the fine. It makes the business pages.'}},
 {t:'Fight it with lawyers',big:1,do:()=>chance(.4+S.stats.I/250)?(fx({pub:2}),'The case collapses for lack of evidence.'):(fx({pub:-12,m:-2,cash:-30000}),'You lose and pay heavily.')}]});
/* property: asking price scales with local wealth; haggling uses charm, looks and the local language */
const PT=[['Small flat',60000],['Family house',180000],['Villa',600000]],GM=[.25,.45,1,1.7,2.6,3.5];
const askOf=i=>Math.round(PT[i][1]*GM[C(S.loc).gdp]/1000)*1000;
ACT.prop=i=>{i=+i;const a=askOf(i),lg=C(S.loc).lang[0],fl=lg==='en'?60:(S.lang[lg]||0),od=clamp(.2+(S.looks-50)/250+(S.stats.C-50)/200+fl/400,.05,.8);
 sheet(`<h2>${PT[i][0]} in ${esc(S.loc)}</h2><p>Asking ${money(a)}. Haggle odds depend on charm, looks and your ${esc(LNAME?LNAME(lg):lg)}.</p>${btn('buyProp',i+'','Pay asking price',money(a))}${btn('haggle',i+'','Haggle',Math.round(od*100)+'% to win a discount')}`)};
const addProp=(i,v)=>{S.cash-=v;X().props.push({n:PT[i][0],loc:S.loc,v,rent:0});save();closeSheet();render()};
ACT.buyProp=i=>{const a=askOf(+i);if(S.cash<a)return toast('Need '+money(a));addProp(+i,a);toast('Bought')};
ACT.haggle=i=>{i=+i;const a=askOf(i),lg=C(S.loc).lang[0],fl=lg==='en'?60:(S.lang[lg]||0),od=clamp(.2+(S.looks-50)/250+(S.stats.C-50)/200+fl/400,.05,.8);
 if(chance(od)){const d=Math.round(a*(.82+rnd()*.1));if(S.cash<d)return toast('Need '+money(d));addProp(i,d);toast('Haggled it down to '+money(d))}
 else{const d=Math.round(a*1.05);toast('The seller digs in: now '+money(d));if(S.cash>=d)addProp(i,d)}};
ACT.rent=i=>{const p=X().props[+i];p.rent=p.rent?0:1;save();render()};
ACT.sellProp=i=>{const x=X(),p=x.props[+i];S.cash+=Math.round(p.v*.97);x.props.splice(+i,1);save();render()};
/* science, books */
defAction({id:'experiment',name:'Run an experiment',cat:'work',when:()=>age()>=18&&S.stats.I>=45,ap:1,cash:500,skill:{I:.8,L:.2},outcomes:[
 {k:'great',w:10,t:'A real breakthrough. A journal wants it.',fx:{I:3,pub:4,cash:3000},fn:()=>{X().sci++;later('patent',6,{},1)}},{k:'good',w:30,t:'Solid, publishable data.',fx:{I:2,pub:1},fn:()=>X().sci++},
 {k:'mixed',w:35,t:'Inconclusive. Back to the bench.',fx:{I:1}},{k:'bad',w:18,t:'A contaminated sample ruins the run.',fx:{cash:-500,hap:-2}},{k:'disaster',w:7,t:'A lab accident leaves you hurt.',fx:{H:-5,hap:-4}}]});
CQ.patent=()=>{S.cash+=Math.round(8000*(1+X().sci/4));logAdd('A patent from your lab earns licensing money.','g')};
defAction({id:'readbook',name:'Read a book',cat:'good',when:()=>age()>=8,ap:1,cash:20,skill:{I:1},outcomes:[{k:'good',w:70,t:'You learn something that sticks.',fx:{I:2,hap:1},fn:()=>X().books++},{k:'mixed',w:30,t:'A pleasant afternoon.',fx:{hap:2},fn:()=>X().books++}]});
defAction({id:'writebook',name:'Write a book',cat:'work',when:()=>age()>=18&&X().books>=3,ap:2,cool:18,skill:{I:.5,C:.5},outcomes:[
 {k:'great',w:8,t:'A bestseller.',fx:{pub:8,cash:5000,hap:5},later:[['royalty',12,{a:12000},1]]},{k:'good',w:32,t:'It sells respectably.',fx:{pub:3,cash:1000},later:[['royalty',12,{a:3000},1]]},
 {k:'mixed',w:40,t:'A small press runs a few copies.',fx:{pub:1},later:[['royalty',12,{a:400},1]]},{k:'bad',w:20,t:'Critics ignore it.',fx:{hap:-3}}]});
CQ.royalty=it=>{S.cash+=it.pl.a;logAdd('Book royalties: '+money(it.pl.a),'g')};
/* pets; the exotic one is on the black market and illegal in most places */
const PETS=[['dog','Rex',13],['cat','Mochi',15],['parrot','Kiwi',25]];
defAction({id:'adopt',name:'Adopt a pet',cat:'good',when:()=>age()>=10&&X().pets.length<3,ap:1,cash:150,outcomes:[{k:'good',w:1,t:'A new friend joins the household.',fx:{hap:4},fn:()=>{const p=pick(PETS);X().pets.push({k:p[0],name:p[1]+(X().pets.length||''),age:0,life:p[2]})}}]});
defAction({id:'exotic',name:'Buy an exotic pet (black market)',cat:'crime',when:()=>age()>=18&&X().pets.length<3,ap:1,cash:4000,outcomes:[
 {k:'good',w:60,t:'A tiger cub arrives in a crate. Nobody asks questions yet.',fx:{hap:5,m:-2,und:1},fn:()=>X().pets.push({k:'tiger cub',name:'Sultan',age:0,life:20}),later:[['wildlife',10,{},.7]]},
 {k:'bad',w:40,t:'The dealer vanishes with your money.',fx:{hap:-3}}]});
CQ.wildlife=()=>({icon:'🐯',title:'Wildlife officers at the door',body:'<p>A neighbour reported your exotic pet.</p>',choices:[
 {t:'Surrender it',big:1,do:()=>{const x=X();x.pets=x.pets.filter(k=>k.k!=='tiger cub');fx({hap:-5,pub:-2});return 'They take the animal. You get a warning.'}},
 {t:'Bribe the officer',sub:money(8000),off:S.cash<8000,big:1,do:()=>{S.cash-=8000;fx({m:-4,und:1});return 'They leave. The file stays open somewhere.'}}]});
/* inner thoughts: country flavour first, then a generic pool by wealth */
const THOUGHT={US:['Rent again.','Everyone is hustling.'],PH:['Is it going to rain? Jeepney or Grab?','Family first.'],JP:['Last train is at midnight.','Do not be a bother to others.'],DE:['Is the paperwork in order?'],BR:['Traffic again. At least there is the beach.'],NG:['NEPA took the light again.'],IN:['Chai first, then the world.'],FR:['The strike is on, so no metro.'],RU:['Cold again. Tea.'],EG:['Hot. Shade, then tea.']};
const THGEN=[['Prices keep climbing.','Tomorrow might be better.'],['Work and bills.','Is it enough?'],['Life is comfortable. Is it meaningful?','Who really runs this place?'],['Something is changing.']];
CARDS.push(()=>{const r=hrand(S.id+S.t)(),c=C(S.loc),pool=(THOUGHT[c.iso]||[]).concat(THGEN[Math.min(3,c.gdp>>1)]);
 const x=X(),own=Object.keys(x.sh).map(t=>{const T=TICK.find(q=>q[0]===t);return `<div class="row"><span>${esc(T[1])} ${x.sh[t]}</span><span>${money(x.sh[t]*px(t))} ${btn('sellStk',t,'Sell')}</span></div>`}).join('');
 return `<div class="card"><h3>On your mind</h3><div class="mut sm">“${esc(pool[Math.floor(r*pool.length)])}”</div></div>
 ${age()>=18?`<div class="card"><h3>Stocks</h3>${TICK.map(q=>`<div class="row"><span>${q[0]} ${px(q[0])}</span>${btn('buyStk',q[0],'Buy $1,000')}</div>`).join('')}${own}${X().an<3?btn('analyst','','Hire analyst',money(5000*(X().an+1))):'<div class="sm mut">Top analyst team hired.</div>'}</div>
 <div class="card"><h3>Property in ${esc(S.loc)}</h3>${PT.map((p,i)=>btn('prop',i+'',p[0],money(askOf(i)))).join('')}${X().props.map((p,i)=>`<div class="row"><span>${esc(p.n)}, ${esc(p.loc)} ${money(p.v)}</span><span>${btn('rent',i+'',p.rent?'Stop renting':'Rent out')}${btn('sellProp',i+'','Sell')}</span></div>`).join('')}</div>`:''}
 <div class="card"><h3>Life extras</h3>${['experiment','readbook','writebook','adopt','exotic','insider'].map(i=>ACTIONS[i]).filter(a=>!a.when||a.when()).map(actionCard).join('')}${X().pets.length?`<div class="sm mut mt">Pets: ${X().pets.map(k=>esc(k.name)+' the '+esc(k.k)).join(', ')}</div>`:''}</div>`});
