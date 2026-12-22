const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:800},deviceScaleFactor:1});p.setDefaultTimeout(10000);
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(300);
await p.evaluate(()=>{ACT.newLife();ACT.crGo();S.t=30*12;S.cash=5e6;S.ap=9;for(let i=0;i<20;i++)tickQ();ACT.hub('market')});await p.waitForTimeout(300);await p.screenshot({path:'/tmp/s1.png'});
await p.evaluate(()=>{ACT.hub('assets')});await p.waitForTimeout(300);await p.screenshot({path:'/tmp/s2.png'});await b.close()})();
