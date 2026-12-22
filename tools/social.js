const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),errs=[];const p=await b.newPage({viewport:{width:390,height:800}});
p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL|fonts/.test(m.text()))errs.push('CONSOLE '+m.text().slice(0,200))});
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(400);
const r=await p.evaluate(()=>{const o={};try{
 ACT.newLife();ACT.crGo();S.t=25*12;S.cash=5e7;S.ap=9;
 const friend=mkNpc({role:'Pal',cat:'friend',age:30,bond:50}),kid=mkNpc({role:'Kid',cat:'contact',age:12}),kin=mkNpc({role:'Aunt',cat:'family',age:40});
 o.kidFlirt=!!(INTER.flirt.can(kid)),o.kinFlirt=!!INTER.flirt.can(kin),o.adultFlirt=!!INTER.flirt.can(friend);
 ACT.inter(kid.id+'|insult');ACT.inter(kid.id+'|bribe');o.kidMem=kid.mem.length;
 for(let i=0;i<24;i++)tickQ();o.feed=feed().length;o.links=Object.values(S.ppl).every(n=>Array.isArray(n.links));
 ACT.inter(friend.id+'|gift');ACT.inter(friend.id+'|ask');ACT.inter(friend.id+'|intro');
 const rich=spawnTier(2);o.tier=tierOfNW(rich.nw);ACT.inter(rich.id+'|invest');ACT.inter(rich.id+'|loan');
 for(const k of ['beg','scam','gala','overheard'])try{const c=CQ[k]({pl:{cid:(feed()[0]||{}).id}});o[k]=c?c.choices.length:0;c&&c.choices.forEach(ch=>ch.do&&ch.do())}catch(e){o['err_'+k]=e.message}
 friend.jail=S.t+12;tickQ();o.pr=friend.pr&&friend.cat;S.fam.push(kin.id);kin.jail=S.t+3;tickQ();o.kinPr=kin.pr&&kin.cat;ACT.chat(kin.id);ACT.prVisit(kin.id);
 S.t+=20;tickQ();o.rel=[friend.pr,friend.role,kin.pr];
 const d=mkNpc({role:'Old',cat:'contact',age:90});d.alive=false;for(let i=0;i<2;i++){ACT.ageUp();while(_sheetOpen){const bb=document.querySelector('#sheetRoot button[data-a=sc]:not([disabled])');if(bb)bb.click();else ACT.closeSheet()}}
 o.deadGone=!S.ppl[d.id];VIEW.people(document.createElement('div'));o.wealth=wealthTier()
}catch(e){o.err=e.message+' @'+(e.stack||'').split('\n')[1]}return o});
console.log(JSON.stringify(r));console.log('errors:',errs);await b.close()})();
