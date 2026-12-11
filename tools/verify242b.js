const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true,colorScheme:'dark',serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(5000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(600);
const out={};
// editor set cash
await p.evaluate(()=>{G.newGame({name:'Quinn',role:'heir',age:20,god:true});G.S.queue.length=0;G.uiH.closeOv();G.uiH.tab='me';G.uiH.render();});
out.godOpen=await p.evaluate(()=>{const x=document.querySelector('[data-a="godOpen"]');if(x)x.click();return !!x;});await p.waitForTimeout(300);
const f=p.locator('input[data-g="cash"]').first();out.editorField=await f.count();
if(out.editorField){await f.click();await f.fill('65 billion');out.editorPrev=await p.evaluate(()=>{const e=document.querySelector('input[data-g="cash"]');return e.parentNode.querySelector('.mprev').textContent;});await f.press('Tab');await p.waitForTimeout(300);out.editorCash=await p.evaluate(()=>G.S.cash+' '+G.$(G.S.cash));
 await f.click();await f.fill('1.5T');await f.press('Tab');await p.waitForTimeout(300);out.editorCashT=await p.evaluate(()=>G.S.cash+' '+G.$(G.S.cash));}
await p.evaluate(()=>G.uiH.closeOv());
// heir walks away card
await p.evaluate(()=>{const S=G.S;S.role='owner';S.age=60;S.love.kids=[{n:'Sam',age:23,int:'none'}];S.ngDone=0;S.queue.length=0;G.nextGenCheck();G.uiH.tab='hub';G.uiH.render();G.uiH.pump();});await p.waitForTimeout(500);
out.cardText=await p.evaluate(()=>document.body.innerText.slice(0,0)+[...document.querySelectorAll('.card,.modal')].map(x=>x.innerText).join(' || ').slice(0,600));
await p.screenshot({path:'shots/v242-heir-walks-away.png'});
// play as next heir + save/load
out.play=await p.evaluate(()=>{const S=G.S;S.love.kids=[{n:'Alex',age:24,int:'team'}];const m=G.playAsNext('Alex');G.save();return [m,S.role,S.name,S.gen,S.hk.tl,G.heirTL()];});
out.before=await p.evaluate(()=>[G.S.name,G.S.role,G.S.gen,G.heirTL(),G.S.hk.tl,G.S.trust&&G.S.trust.pct,G.has('trade')]);
await p.reload();await p.waitForTimeout(900);
out.continue=await p.evaluate(()=>{const x=document.querySelector('[data-a="continue"]');if(x)x.click();return !!x;});await p.waitForTimeout(500);
out.after=await p.evaluate(()=>G.S?[G.S.name,G.S.role,G.S.gen,G.heirTL(),G.S.hk.tl,G.S.trust&&G.S.trust.pct,G.has('trade'),G.heirTitle().t]:null);
await p.evaluate(()=>{G.S.queue.length=0;G.uiH.closeOv();G.uiH.render();window.scrollTo(0,0);});await p.screenshot({path:'shots/v242-next-heir-after-load.png'});
// staff room after load
out.staff=await p.evaluate(()=>{G.S.adv=null;G.S.queue.length=0;G.uiH.tab='hub';G.uiH.render();return [...document.querySelectorAll('.panel')].map(x=>x.innerText).find(t=>/Staff room/i.test(t))||'none'});
console.log(JSON.stringify(out,null,1));console.log('errs',errs);await b.close();})();
