const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[];const p=await b.newPage({viewport:{width:390,height:800}});
p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL|fonts/.test(m.text()))errs.push('CONSOLE '+m.text().slice(0,200))});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(400);
const r=await p.evaluate(()=>{const o={};try{
 ACT.newLife();const l1=CR.looks;ACT.crReroll();o.looksFixed=CR.looks===l1;ACT.newLife();o.looksPersist=CR.looks===l1;ACT.crGo();o.locked=S.lookLocked;
 S.t=36*12;S.flags.barPassed=1;S.cash=5e7;ACT.devPres();while(_sheetOpen){const bb=document.querySelector('#sheetRoot button[data-a=sc]:not([disabled])');if(bb)bb.click();else ACT.closeSheet()}
 o.pres=!!S.pres;
 const ids=Object.keys(ACTIONS);o.hasAct=['termlimit','emperor','guards'].map(k=>!!ACTIONS[k]);
 fx({noLimit:1});o.noLimit=S.flags.noLimit;fx({emperor:1,guard:1});o.emp=[S.flags.emperor,S.pres.guard];
 const x0=MK().n;for(let i=0;i<14;i++)presMonth();o.mkAdvance=MK().n>x0;
 ACT.admOpen();for(const k of ['admWealth|1e9','admFame','admBuzz','admJail','admRoster','admExport'])try{const [a,v]=k.split('|');ACT[a](v)}catch(e){o['e_'+k]=e.message}
 o.tier=wealthTier();S.fame=40;S.news.unshift({t:S.t,h:S.name+' praised',k:'good'});for(const t of ['world','my','local','you']){ACT.tvTab(t);o['tv_'+t]=$('#sheetRoot').innerText.length}
 const w=W_();w.war={n:'X',round:1,prog:0,loss:0};ACT.warGo('Y');o.war=W_().war.n;
 S.pres=null;S.ended=false;S.dead=null;S.fame=0;
 setAcc0=0;ACC='a b';const k1=KEY();ACC='ab';o.slug=k1!==KEY();ACC='main';
}catch(e){o.err=e.message+' @'+(e.stack||'').split('\n')[1]}return o});
console.log(JSON.stringify(r));console.log('errors:',errs);await b.close()})();
