/* ===== settings + ui sound (synthesised, no files, no speech) ===== */
const SET=(()=>{let o={};try{o=JSON.parse(localStorage.getItem('ll2_set')||'{}')}catch(e){}return Object.assign({mute:false,vol:.25,lm:'both',ts:1},o)})();
const saveSet=()=>{try{localStorage.setItem('ll2_set',JSON.stringify(SET))}catch(e){}document.documentElement.style.setProperty('--ts',SET.ts)};
saveSet();
let AC=null;
function sfx(k){if(SET.mute)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();
  const P={tap:[[520,.03]],gavel:[[140,.12],[90,.18]],chime:[[660,.08],[880,.2]],cash:[[880,.05],[1320,.12]],notif:[[740,.07],[600,.1]],err:[[200,.15]]}[k]||[[500,.05]];
  o.type=k==='gavel'?'square':'sine';g.gain.value=0;o.connect(g);g.connect(AC.destination);let at=t;P.forEach(([f,d])=>{o.frequency.setValueAtTime(f,at);at+=d});
  g.gain.setValueAtTime(SET.vol,t);g.gain.exponentialRampToValueAtTime(.0001,at+.05);o.start(t);o.stop(at+.06)}catch(e){}}
document.addEventListener('click',e=>{if(e.target.closest('.btn,.tile,.tabs button'))sfx('tap')},true);
ACT.setMute=()=>{SET.mute=!SET.mute;saveSet();render()};
ACT.setLM=m=>{SET.lm=m;saveSet();render()};
ACT.setTS=d=>{SET.ts=clamp(+(SET.ts+ +d).toFixed(2),.85,1.3);saveSet();render()};
const SETTINGS_HTML=()=>`<div class="card"><h3>Display</h3><div class="sm mut">Foreign language lines</div><div class="row mt">${[['both','Native + translation'],['trans','Translation only'],['native','Native only']].map(([k,l])=>`<button class="btn ${SET.lm===k?'pri':''}" data-a="setLM" data-p="${k}" style="text-align:center;font-size:12px">${l}</button>`).join('')}</div>
 <div class="row sp mt"><span>Text size ${Math.round(SET.ts*100)}%</span><span style="display:flex;gap:6px"><button class="tile" style="width:48px" data-a="setTS" data-p="-0.05" aria-label="Smaller">A−</button><button class="tile" style="width:48px" data-a="setTS" data-p="0.05" aria-label="Larger">A+</button></span></div>
 <div class="row sp mt"><span>Sound effects</span><button class="tile" style="width:90px" data-a="setMute">${SET.mute?'Muted':'On'}</button></div></div>`;
