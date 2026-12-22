const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];let res=[];
for(let run=0;run<+(process.argv[3]||6);run++){
const p=await b.newPage({viewport:{width:390,height:800}});
p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text().slice(0,200))});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(400);
const r=await p.evaluate(()=>{
 ACT.newLife();ACT.crGo();let n=0,log=[];
 const clear=()=>{for(let k=0;k<60;k++){if(!_sheetOpen&&!SCQ.length)return;const bs=[...document.querySelectorAll('#sheetRoot .sheet button[data-a=sc]:not([disabled]):not([disabled])')];if(bs.length){bs[Math.floor(Math.random()*bs.length)].click();continue}
   const nx=document.querySelector('#sheetRoot .sheet button[data-a=scNext],#sheetRoot .sheet button[data-a=closeSheet]');if(nx){nx.click();continue}const tm=document.querySelector('#sheetRoot .sheet button[data-a=toMenu]');if(tm)return'dead';return}};
 for(let i=0;i<500;i++){if(!S||S.ended)break;clear();if(!S||S.dead)break;
   if(S.flags.barPassed&&!S.pres&&age()>=35&&S.rank<3){S.stats.C=90;S.stats.P=90;S.cash=Math.max(S.cash,50000);const nx=eligible();if(nx){ACT.runFor();clear()}}
   if(S.pres){const as=Object.keys(ACTIONS).filter(id=>ACTIONS[id].cat&&['econ','social','foreign','power'].includes(ACTIONS[id].cat)&&!canDo(ACTIONS[id]));for(let j=0;j<2&&as.length;j++){ACT.doAct(as[Math.floor(Math.random()*as.length)]);clear()}}
   else if(S.flags.barPassed&&S.ap>0){const as=['case','network'].filter(id=>!canDo(ACTIONS[id]));if(as.length){ACT.doAct(as[0]);clear()}}
   if(!S.flags.barPassed&&age()>=24&&S.job!=='Hustler'){S.flags.barPassed=1;S.job='Lawyer'}
   ACT.ageUp();clear();n++}
 return S?{age:age(),job:S.job,dead:S.dead&&S.dead.cause,pres:S.pres?Math.round(S.pres.app):null,n,cash:S.cash|0,log:S.log.slice(0,2).map(x=>x.x)}:'noS'});
res.push(r);await p.close()}
console.log(JSON.stringify(res));console.log('errors:',[...new Set(errs)].slice(0,6));await b.close()})();
