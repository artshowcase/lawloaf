const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[];const p=await b.newPage({viewport:{width:390,height:800},deviceScaleFactor:1});
p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL|fonts/.test(m.text()))errs.push('CONSOLE '+m.text().slice(0,200))});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(400);
const r=await p.evaluate(()=>{const o={};try{
 ACT.newLife();ACT.crGo();S.t=30*12;S.cash=3e8;S.stats.I=80;S.stats.C=70;S.flags.barPassed=1;S.job='Lawyer';render();
 ACT.hub('assets');for(const s of ['Apartments','Houses','Exotic cars','Black market','Vault'])ACT.hubSub(s);ACT.hubSub('Apartments');
 ACT.prop(0);ACT.haggle(0);ACT.buyProp(0);ACT.buyAsset(9);ACT.buyAsset(40);X().dl={cur:{ids:[0,1],left:2},wait:0};ACT.buyHyper(0);X().art=[{i:3,r:1,p:900000}];ACT.buyArt(0);
 ACT.hubSub('Vault');o.vault=$('#hubRoot').innerText.length;o.nw=netWorth();ACT.fence(X().inv.findIndex(e=>e.k==="a"));ACT.hubClose();
 ACT.hub('market');ACT.mkDep('all');ACT.mkSel('WAR');for(let i=0;i<14;i++)tickQ();document.getElementById('mkAmt')&&0;const e=document.createElement('input');e.id='mkAmt';e.value='20000';document.body.appendChild(e);ACT.mkTrade('buy');ACT.mkLev();ACT.mkTrade('short');for(let i=0;i<30;i++)tickQ();ACT.mkTrade('sell');for(const sb of ['port','prices','hist','more','trade'])ACT.hubSub(sb);ACT.ipoBuy(0);ACT.coinBuy(0);ACT.suBuy(0);ACT.buyTip();ACT.hubClose();o.mk=Object.keys(MK().px).length;e.remove();
 for(const ch of ['shop','lic','black'])ACT.petShop(ch);closeSheet();
 ACT.petBuy('shop:dogs:0:0');ACT.petBuy('black:wildC:5:0');ACT.petFeed(0);ACT.petPlay(0);ACT.petVet(0);
 for(let i=0;i<3;i++){ACT.ageUp();while(_sheetOpen){const b=document.querySelector('#sheetRoot button[data-a=sc]:not([disabled])');if(b)b.click();else ACT.closeSheet()}}
 o.pets=X().pets.length;o.cards=CARDS.map(f=>f().length);S.cash=-5;settle();o.debt=S.debt;o.cash=S.cash}catch(e){o.err=e.message+' @'+(e.stack||'').split('\n')[1]}return o});
console.log(JSON.stringify(r));console.log('errors:',errs);
await p.evaluate(()=>{S.cash=5e6;render();ACT.hub('market');ACT.hubSub('trade');ACT.mkSel('WAR')});await p.waitForTimeout(300);await p.screenshot({path:'/tmp/x1.png'});
await p.evaluate(()=>{ACT.hubClose();ACT.tab('work')});await p.waitForTimeout(200);await p.evaluate(()=>{ACT.petShop('lic')});await p.waitForTimeout(300);await p.screenshot({path:'/tmp/x2.png'});await b.close()})();
