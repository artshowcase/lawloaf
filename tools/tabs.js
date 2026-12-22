const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[];const p=await b.newPage({viewport:{width:390,height:800}});
p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL|fonts/.test(m.text()))errs.push('CONSOLE '+m.text().slice(0,200))});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(400);
const r=await p.evaluate(()=>{const o={};try{
 ACT.newLife();ACT.crGo();S.t=30*12;S.cash=2e5;S.ap=20;S.looks=80;
 for(const t of ['bank','love','health','court'])ACT.hub(t);
 ACT.hub('bank');ACT.bkLoan('mortgage');o.debt=S.debt;ACT.bkPay(1000);ACT.bkTax('evade');ACT.bkIns('h');ACT.bkAuto();ACT.bkAuto();
 for(let i=0;i<14;i++)tickQ();o.debt2=S.debt;S.cash=0;for(let i=0;i<5;i++)tickQ();o.garn=X().garn;
 S.debt=90000;ACT.hub('bank');o.bustShown=$('#hubRoot').innerText.includes('Bankruptcy');ACT.bkBust();o.bk=[S.debt,credit()];
 S.cash=1e6;ACT.hub('love');for(let i=0;i<8;i++)ACT.lvSwipe();const d=Object.values(S.ppl).find(n=>n.rel==='dating');o.dating=!!d;
 if(d){d.bond=60;ACT.lvMarry(d.id+'|1');o.sp=!!spouse();ACT.lvKid();ACT.lvCheat();ACT.lvDiv();o.afterDiv=[S.spouse,S.cash>9e5]}
 S.ap=20;ACT.hub('health');for(const k of['check','gym','therapy','rehab'])ACT.hlAct(k);
 ACT.hub('court');S.cash=1e6;ACT.cSue('landlord');for(let i=0;i<4;i++)ACT.scnPick(0);o.scn=SCN;
 ACT.hubClose();YEAR_HOOKS.forEach(h=>h(30));
}catch(e){o.err=e.message+' @'+(e.stack||'').split('\n')[1]}return o});
console.log(JSON.stringify(r));console.log('errors:',errs);await p.screenshot({path:'/tmp/x3.png'});await b.close()})();
