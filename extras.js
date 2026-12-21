const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[];const p=await b.newPage({viewport:{width:380,height:800}});
p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL|fonts/.test(m.text()))errs.push('CONSOLE '+m.text().slice(0,200))});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(400);
const r=await p.evaluate(()=>{const o={};
 ACT.newLife();ACT.crGo();S.t=30*12;S.cash=3e6;S.stats.I=80;S.flags.barPassed=1;S.job='Lawyer';render();
 try{ACT.buyStk('TEC');ACT.analyst();ACT.prop(1);ACT.haggle(1);ACT.rent(0);ACT.doAct('experiment');closeSheet();ACT.doAct('readbook');closeSheet();ACT.doAct('adopt');closeSheet();ACT.doAct('exotic');closeSheet();
  for(let i=0;i<3;i++)ACT.ageUp();o.x=JSON.stringify(X()).length;o.cards=CARDS.map(f=>f().length)}catch(e){o.moneyErr=e.message}
 try{startPres();o.sheet=document.querySelector('#sheetRoot').innerHTML.length;
  warStart('France');o.warSheet=document.querySelector('#sheetRoot h2')?.textContent;ACT.buySold('1');ACT.warGo('France');o.afterGo=document.querySelector('#sheetRoot h2')?.textContent;
  for(let i=0;i<6&&W_().war;i++){ACT.warRound(i%2?'def':'atk');closeSheet()}o.war=JSON.stringify(W_().war||'ended').slice(0,80)}catch(e){o.warErr=e.message+' @'+(e.stack||'').split('\n')[1]}
 return o});
console.log(JSON.stringify(r));console.log('errors:',errs);await b.close()})();
