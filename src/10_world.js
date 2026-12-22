/* ===== world: countries, profiles, map ===== */
const CMAP={};WORLD.forEach((c,i)=>{c.i=i;CMAP[c.n]=c});
const C=n=>CMAP[n]||CMAP['United States'];
const GOV={R:'Republic',M:'Monarchy',F:'Federal republic',J:'Military junta',O:'One-party state',T:'Theocracy',P:'Parliamentary democracy'};
const GDPT=['','Low income','Lower-middle','Middle','High income','Superpower economy'],MILT=['','Token forces','Small army','Regional force','Strong military','Global military'];
/* stable per-country traits derived from its real table row + its name, so two games agree */
function profile(n){const c=C(n);if(c.pf)return c.pf;const r=hrand('pf'+n);
  c.pf={pop:Math.round((['',20,60,200,600,1500][c.gdp]*(.2+r()*1.8)))/10,drugsLegal:c.gdp>=4&&r()<.25,gambling:r()<.7,weapons:c.n==='United States'||r()<.35,
   bribe:c.corr, press:clamp(100-c.corr+(c.gov==='O'||c.gov==='J'||c.gov==='T'?-35:5)+Math.round(r()*10)),
   rights:clamp(100-c.corr*.6-(c.gov==='O'||c.gov==='T'||c.gov==='J'?30:0)+r()*10),
   crimeRate:clamp(20+c.corr*.5+r()*25-c.gdp*4),stab:clamp(75-c.corr*.4-(c.gov==='J'?25:0)+r()*15),
   courts:c.gov==='M'||c.gov==='R'||c.gov==='F'||c.gov==='P'?'independent':'controlled',
   term:c.gov==='O'||c.gov==='J'?0:(c.gov==='M'?0:4),lim:c.gov==='O'||c.gov==='J'?0:(c.n==='United States'?2:r()<.5?2:0)};
  return c.pf}
const GOVLABEL=c=>GOV[c.gov]||'Republic';
/* map: real longitude/latitude, one disc per country, collisions relaxed deterministically */
let MAPPOS=null;
function mapPos(){if(MAPPOS)return MAPPOS;const W=1000,H=520;
  const pts=WORLD.map(c=>({c,x:(c.lon+180)/360*W,y:(90-c.lat)/180*H*1.05-10,r:3.2+c.gdp*.9}));
  for(let it=0;it<90;it++){for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){const a=pts[i],b=pts[j];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,m=a.r+b.r+.8;if(d<m){const k=(m-d)/2/d;a.x-=dx*k;a.y-=dy*k;b.x+=dx*k;b.y+=dy*k}}}
  return MAPPOS=pts}
const CONT={Africa:[[-17,15],[-6,36],[11,37],[32,31],[43,12],[51,11],[40,-15],[33,-27],[20,-35],[12,-17],[9,4],[-8,4],[-17,15]],
 Eurasia:[[-10,36],[-9,43],[5,52],[10,58],[28,70],[70,73],[110,76],[170,68],[145,45],[122,30],[110,18],[100,2],[80,8],[70,20],[56,25],[44,12],[35,32],[27,40],[10,44],[-5,37],[-10,36]],
 NAmerica:[[-168,66],[-140,70],[-95,72],[-60,60],[-52,47],[-80,25],[-97,17],[-83,8],[-105,20],[-125,40],[-130,55],[-168,66]],
 SAmerica:[[-80,10],[-60,11],[-35,-6],[-48,-26],[-66,-55],[-75,-45],[-72,-15],[-80,-3],[-80,10]],
 Oceania:[[114,-22],[130,-12],[142,-11],[153,-27],[146,-39],[132,-33],[115,-34],[114,-22]]};
function mapSVG(sel){const pts=mapPos(),W=1000,H=520;
  const proj=([lo,la])=>((lo+180)/360*W).toFixed(0)+','+((90-la)/180*H*1.05-10).toFixed(0);
  const land=Object.values(CONT).map(p=>`<polygon points="${p.map(proj).join(' ')}" fill="var(--line)" opacity=".55"/>`).join('');
  const dots=pts.map(p=>`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.r.toFixed(1)}" fill="${RELC[relOf(p.c.n)]}" stroke="${p.c.n===sel?'var(--ink)':'none'}" stroke-width="2" opacity=".92" data-a="mapPick" data-p="${esc(p.c.n)}"><title>${esc(p.c.n)}</title></circle>`).join('');
  return `<svg class="map" id="mapsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="World map">${land}${dots}</svg>`}
let MAPVB={x:0,y:0,w:1000,h:520},MAPSEL=null;
function mapBind(){const sv=$('#mapsvg');if(!sv)return;const set=()=>sv.setAttribute('viewBox',`${MAPVB.x} ${MAPVB.y} ${MAPVB.w} ${MAPVB.h}`);set();
  let pts=new Map(),last=0,moved=0;
  sv.addEventListener('pointerdown',e=>{pts.set(e.pointerId,e);moved=0});
  sv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const o=pts.get(e.pointerId);const k=MAPVB.w/sv.clientWidth;
    if(pts.size===1){const dx=(e.clientX-o.clientX)*k,dy=(e.clientY-o.clientY)*k;moved+=Math.abs(dx)+Math.abs(dy);MAPVB.x=clamp(MAPVB.x-dx,-200,1000-MAPVB.w+200);MAPVB.y=clamp(MAPVB.y-dy,-100,520-MAPVB.h+100);set()}
    else if(pts.size===2){const [a,b]=[...pts.values()];const d0=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);pts.set(e.pointerId,e);const [a2,b2]=[...pts.values()];const d1=Math.hypot(a2.clientX-b2.clientX,a2.clientY-b2.clientY);zoom(d0/(d1||1),sv);moved+=9}
    else pts.set(e.pointerId,e);if(pts.size===1)pts.set(e.pointerId,e)});
  const up=e=>{pts.delete(e.pointerId)};sv.addEventListener('pointerup',up);sv.addEventListener('pointercancel',up);
  sv.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.15:.87,sv)},{passive:false});
  sv.addEventListener('click',e=>{if(moved>6){e.stopPropagation();e.preventDefault()}},true)}
function zoom(f,sv){const w=clamp(MAPVB.w*f,160,1000),h=w*.52;MAPVB.x=clamp(MAPVB.x+(MAPVB.w-w)/2,-200,1000-w+200);MAPVB.y=clamp(MAPVB.y+(MAPVB.h-h)/2,-100,520-h+100);MAPVB.w=w;MAPVB.h=h;sv.setAttribute('viewBox',`${MAPVB.x} ${MAPVB.y} ${w} ${h}`)}
ACT.mapPick=n=>{MAPSEL=n;countrySheet(n)};
function countrySheet(n){const c=C(n),p=profile(n);
  sheet(`<h2>${flag(c.iso)} ${esc(c.n)}</h2><div class="mut sm">${esc(c.r)} · ${GOVLABEL(c)} · ${c.lang.map(l=>(LANGS[l]||{name:l}).name||l).join(', ')}</div>
  <div class="card mt">${meter(100-c.corr,'Clean government')}${meter(p.press,'Press freedom')}${meter(p.rights,'Civil rights')}${meter(100-p.crimeRate,'Safety')}${meter(p.stab,'Stability')}
  <div class="sm mut">${GDPT[c.gdp]} · ${MILT[c.mil]} · Courts ${p.courts} · ${p.drugsLegal?'Drug laws relaxed':'Drugs illegal'} · ${p.weapons?'Guns widely legal':'Guns restricted'}</div></div>
  ${S.country===n?'<div class="chip">Your country</div>':''}
  ${dipButtons(n)}
  ${n!==S.loc&&age()>=18?btn('travel',n,'✈️ Travel here','Costs '+money(travelCost(n))):''}`)}
const travelCost=n=>Math.round(300+Math.hypot(C(n).lat-C(S.loc).lat,C(n).lon-C(S.loc).lon)*14);
ACT.travel=n=>{const k=travelCost(n);if(S.cash<k||S.ap<1){toast(S.ap<1?'No action points left':'Not enough cash');return}S.cash-=k;S.ap--;S.loc=n;logAdd('You flew to '+n+'.');save();closeSheet();render()};
