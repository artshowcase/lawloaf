/* whole lives in different styles, with fixed seeds: nothing broken, nothing impossible. usage: node tools/lives.js $PWD/dist/civilized-dev.html */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const out=[],errs=[];
for(const [style,seed] of [['family',11],['career',22],['poor',33],['rich',44],['crime',55],['politics',66]]){
const p=await b.newPage();p.on('pageerror',e=>errs.push(style+': '+e.message));await p.route(/fonts/,r=>r.abort());
await p.addInitScript(s=>{let a=s;Math.random=()=>(a=(a*16807)%2147483647)/2147483647},seed);
await p.goto('file://'+process.argv[2]);await p.waitForSelector('#boot',{state:'detached'});
out.push(await p.evaluate(style=>{NPCE.auto=false;localStorage.clear();ACT.newLife();ACT.crGo();const bad=new Set(),titles={},seen=new WeakSet();let years=0;
const flush=()=>{let n=0;while((CUR||SCQ.length||_sheetOpen)&&n++<60){const sc=CUR||SCQ[0];if(sc&&!seen.has(sc)){seen.add(sc);const t=(sc.title||'')+' '+(sc.body||'')+' '+(sc.choices||[]).map(c=>c.t+' '+(c.sub||'')).join(' ');titles[sc.title]=(titles[sc.title]||0)+1;
 const m=t.replace(/<[^>]*>/g,' ').match(/undefined|NaN|\[object|Infinity/);if(m)bad.add(m[0]+' in '+sc.title)}
 const btns=[...document.querySelectorAll('#sheetRoot [data-a=sc]:not([disabled])')];if(btns.length){try{btns[Math.floor(Math.random()*btns.length)].click()}catch(e){bad.add(e.message)}}else{const nx=document.querySelector('#sheetRoot [data-a=scNext]');nx?nx.click():ACT.closeSheet();if(!_sheetOpen){CUR=null;SCQ=[]}}}CUR=null;SCQ=[];while(_sheetOpen)ACT.closeSheet()};
for(let y=0;y<95&&!S.ended;y++){flush();years++;
 if(style!=='crime'&&S.stats.H<60)S.stats.H=70;if(style==='rich'&&y==20)S.cash+=1e8;if(style==='poor')S.cash=Math.min(S.cash,50);
 if(y%3==0&&age()>=6){const n=mkNpc({age:Math.max(6,age()),cat:'friend',bond:style==='family'?80:50})}
 for(const n of Object.values(S.ppl).filter(n=>n.alive&&!n.pr&&!away(n)).slice(0,3)){const k=style==='crime'?'threaten':'gift';try{if(INTER[k]&&S.ap>0&&age()>=(INTER[k].min||0))ACT.inter(n.id+'|'+k)}catch(e){bad.add('inter '+e.message)}flush()}
 try{ACT.ageUp()}catch(e){bad.add('ageUp '+e.message)}flush();
 for(const v of ['cash','hap','m','fame','debt','dirty'])if(S[v]!==undefined&&!Number.isFinite(S[v]))bad.add('number '+v);
 for(const n of Object.values(S.ppl)){if(!Number.isFinite(n.bond)||!Number.isFinite(n.age))bad.add('npc number');if(n.alive&&Math.abs(n.age-Math.floor((S.t-n.born)/12))>1)bad.add('age drift '+n.role)
  if(n.alive&&n.age<18&&S.spouse===n.id)bad.add('child spouse')}
 if(S.spouse&&!S.ppl[S.spouse]?.alive)bad.add('dead spouse');
 try{JSON.parse(JSON.stringify(S))}catch(e){bad.add('save '+e.message)}}
save();const r=migrate(JSON.parse(lsGet(KEY())));if(!r||Object.keys(r.ppl).length!==Object.keys(S.ppl).length)bad.add('reload lost people');
return {style,years,age:age(),ended:!!S.ended,cash:Math.round(S.cash),people:Object.keys(S.ppl).length,story:(X().story||[]).length,saveKB:Math.round(JSON.stringify(S).length/1024),repeats:Object.entries(titles).sort((a,b)=>b[1]-a[1]).slice(0,3),bad:[...bad]}},style));
await p.close()}
console.log(out.map(o=>JSON.stringify(o)).join('\n'));console.log('page errors:',[...new Set(errs)].slice(0,8));const fail=errs.length||out.some(o=>o.bad.length);console.log(fail?'FAIL':'PASS');await b.close();process.exit(fail?1:0)})();
