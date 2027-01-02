const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:800}});const errs=[];
p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text().slice(0,160))});
await p.goto('file://'+process.argv[2]);await p.waitForSelector('#boot',{state:'detached'});
const click=async(sel)=>{const e=await p.$(sel);if(!e)return false;await e.click({force:true,timeout:2000});await p.waitForTimeout(80);return true};
await click('[data-a=newLife]');await p.waitForTimeout(200);
await p.screenshot({path:'/tmp/s_create.png'});
await click('[data-a=crGo]');await p.waitForTimeout(300);
await p.screenshot({path:'/tmp/s_life.png'});
let steps=0;
for(let i=0;i<400&&steps<(+process.argv[3]||25);i++){
  const sc=await p.$('#sheetRoot .sheet');
  if(sc){const btns=await p.$$('#sheetRoot .sheet button[data-a=sc]:not([disabled]):not([disabled]),#sheetRoot .sheet button[data-a=scNext],#sheetRoot .sheet button[data-a=closeSheet],#sheetRoot .sheet button[data-a=toMenu]');
    if(!btns.length){await p.keyboard.press('Escape');continue}
    const txt=await p.innerText('#sheetRoot .sheet');if(/died at/.test(txt)){console.log('DIED:',txt.slice(0,160).replace(/\n/g,' | '));break}
    await btns[Math.floor(Math.random()*btns.length)].click({force:true,timeout:2000}).catch(()=>{});await p.waitForTimeout(40);continue}
  if(!await click('[data-a=ageUp]'))break;steps++;
}
const t=await p.evaluate(()=>S?`age ${age()} job ${S.job} cash ${S.cash|0} ppl ${Object.keys(S.ppl).length}`:'no S');console.log('state:',t,'steps',steps);
await p.screenshot({path:'/tmp/s_end.png'});
if(process.argv[4]==='pres'){await p.evaluate(()=>{ACT.devPres()});await p.waitForTimeout(300);
 const clr=async()=>{for(let k=0;k<30;k++){const sc=await p.$('#sheetRoot .sheet');if(!sc)return;const bs=await p.$$('#sheetRoot .sheet button[data-a=sc]:not([disabled]):not([disabled]),#sheetRoot .sheet button[data-a=scNext],#sheetRoot .sheet button[data-a=closeSheet]');const tx=await p.innerText('#sheetRoot .sheet');if(/died at/.test(tx)){console.log('DIED',tx.slice(0,120).replace(/\n/g,' | '));return 'dead'}if(!bs.length)return;await bs[Math.floor(Math.random()*bs.length)].click({force:true}).catch(()=>{});await p.waitForTimeout(30)}};
 await clr();await click('[data-a=tab][data-p=work]');await p.screenshot({path:'/tmp/s_pres.png',fullPage:true});
 await click('[data-a=tab][data-p=life]');
 for(let i=0;i<70;i++){if(await clr()==='dead')break;
   const acts=await p.$$('[data-a=doAct]:not([disabled])');await click('[data-a=tab][data-p=work]');const a2=await p.$$('[data-a=doAct]:not([disabled])');if(a2.length&&Math.random()<.7){await a2[Math.floor(Math.random()*a2.length)].click({force:true}).catch(()=>{});await p.waitForTimeout(40);await clr()}
   await click('[data-a=tab][data-p=life]');if(!await click('[data-a=ageUp]'))break}
 console.log('pres state:',await p.evaluate(()=>S?(S.pres?'app '+Math.round(S.pres.app)+' mo '+S.pres.mo+' term '+S.pres.term:'job '+S.job+' ended '+S.ended):'none'))}
for(const tb of ['people','work','world','me']){await click('[data-a=tab][data-p='+tb+']');await p.waitForTimeout(150);await p.screenshot({path:'/tmp/s_'+tb+'.png'})}
console.log('errors:',[...new Set(errs)].slice(0,8));await b.close()})();
