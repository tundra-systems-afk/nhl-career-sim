// node tools/shots243.js [baseUrl] [outDir]  -> 412x915 screenshots of the v2.4.3 core loop
const {chromium}=require('playwright-core');const base=process.argv[2]||'http://localhost:8765/index.html',out=process.argv[3]||'shots/v243';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:412,height:915},isMobile:true,hasTouch:true,deviceScaleFactor:2,colorScheme:'dark',serviceWorkers:'block'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(base);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(400);
const start=(role,age)=>p.evaluate(([r,a])=>{G.newGame({name:'Quinn',role:r,age:a,god:false});G.S.queue.length=0;G.uiH.closeOv();G.uiH.tab='hub';G.uiH.ui.hubSub='story';G.uiH.render();},[role,age]);
const tap=async s=>{await p.evaluate(s=>document.querySelector(s).click(),s);await p.waitForTimeout(250);};
await start('headCoach',40);
for(let i=0;i<4;i++){await tap('[data-a="advance"]');await p.evaluate(()=>{let g=0;while(g++<6){const o=document.querySelector('.card .opt[data-a="opt"]')||document.querySelector('.card .opt[data-a="cont"]');if(!o)break;o.click();}});await p.waitForTimeout(150);}
await p.evaluate(()=>{G.uiH.closeOv();G.uiH.render();window.scrollTo(0,0)});await p.screenshot({path:out+'/hub-feed.png'});
await tap('[data-a="actMenu"]');await tap('[data-a="actCat"][data-k="Team"]');await p.screenshot({path:out+'/activities-dropdown.png'});
await tap('[data-a="actBack"]');await p.screenshot({path:out+'/activities-categories.png'});await tap('[data-a="actCat"][data-k="Life"]');await p.screenshot({path:out+'/activities-life-locked.png'});
await p.evaluate(()=>{G.uiH.closeOv()});await p.evaluate(()=>{G.S.energy=12;G.uiH.render();});await tap('[data-a="actMenu"]');await tap('[data-a="actCat"][data-k="Career"]');
const id=await p.evaluate(()=>document.querySelector('[data-a="actOpt"]:not([disabled])').dataset.id);await tap(`[data-a="actOpt"][data-id="${id}"]`);await p.waitForTimeout(300);await p.screenshot({path:out+'/tired-result.png'});
await p.evaluate(()=>{G.uiH.closeOv();G.S.queue.length=0;G.queueDyn({ti:'A CALL FROM THE GM',ic:'📞',tx:'The GM wants your read on a trade rumor before the deadline.',o:[['Back the deal',{pf:2},'You back it.'],['Ask for a week',{rp:1},'You ask for time.'],['Stay out of it',{},'You stay out.']]},null,false);G.uiH.pump();});await p.waitForTimeout(300);await p.screenshot({path:out+'/event-popup.png'});
await p.evaluate(()=>{G.uiH.closeOv();G.S.queue.length=0;G.uiH.render();});
await p.evaluate(()=>{G.uiH.closeOv();G.S.queue.length=0;});await start('headCoach',27);await p.evaluate(()=>{G.uiH.tab='life';G.uiH.render();});await p.waitForTimeout(200);
await p.evaluate(()=>{const b=document.querySelector('[data-a="love"][data-k="app"]');if(b)b.click();});await p.waitForTimeout(400);await p.screenshot({path:out+'/dating-profile.png'});
await p.evaluate(()=>{G.uiH.closeOv();});await start('heir',20);
await p.evaluate(()=>{G.uiH.tab='hub';G.uiH.render();});await p.screenshot({path:out+'/kid-hub.png'});
await p.evaluate(()=>{G.uiH.ui.hubSub='desk';G.uiH.render();});await p.screenshot({path:out+'/kid-desk.png',fullPage:true});
console.log('errs',errs);await b.close();})();
