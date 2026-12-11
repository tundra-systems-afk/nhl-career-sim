// node tools/shots243.js [baseUrl] [outDir]  -> 412x915 screenshots of the v2.4.3 core loop
const {chromium}=require('playwright-core');const base=process.argv[2]||'http://localhost:8765/index.html',out=process.argv[3]||'shots/v243';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:412,height:915},isMobile:true,hasTouch:true,deviceScaleFactor:2,colorScheme:'dark',serviceWorkers:'block'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(base);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(400);
const start=(role,age)=>p.evaluate(([r,a])=>{G.newGame({name:'Quinn',role:r,age:a,god:false});G.S.queue.length=0;G.uiH.closeOv();G.uiH.tab='hub';G.uiH.ui.hubSub='story';G.uiH.render();},[role,age]);
const tap=async s=>{await p.evaluate(s=>document.querySelector(s).click(),s);await p.waitForTimeout(250);};
const shot=n=>p.screenshot({path:`${out}/${n}.png`});
await start('headCoach',40);
for(let i=0;i<4;i++){await tap('[data-a="advance"]');await p.evaluate(()=>{let g=0;while(g++<6){const o=document.querySelector('.card .opt[data-a="opt"]')||document.querySelector('.card .opt[data-a="cont"]');if(!o)break;o.click();}});await p.waitForTimeout(150);}
await p.evaluate(()=>{G.uiH.closeOv();G.S.queue.length=0;G.uiH.render();});await shot('hub-feed');
await tap('[data-a="actMenu"]');await shot('activities-menu');await tap('[data-a="actCat"][data-k="Team"]');await shot('activities-submenu');
await p.evaluate(()=>G.uiH.closeOv());
await tap('#nav [data-a="careerMenu"]');await shot('career-menu');
await p.evaluate(()=>{G.uiH.closeOv();G.S.offers=[G.mkOffer(3,'gm',true),G.mkOffer(5,'agm',true),G.mkOffer(8,'headCoach',true)];G.uiH.render();});
await tap('#nav [data-a="careerMenu"]');await tap('[data-a="jobsMenu"]');await shot('job-list');await tap('[data-a="jobOpen"]');await shot('job-popup');
await p.evaluate(()=>{G.uiH.closeOv();G.S.offers=[];G.uiH.render();});
await tap('#nav [data-a="pplMenu"]');await shot('people-menu');await tap('[data-a="personOpen"]');await shot('person-page');
await p.evaluate(()=>{G.uiH.closeOv();});
// result popup: answer an event
await p.evaluate(()=>{G.S.queue.length=0;G.queueDyn({ti:'A CALL FROM THE GM',ic:'📞',tx:'The GM wants your read on a trade rumor before the deadline.',o:[['Back the deal',{pf:2},'The GM goes with your read. It works out.'],['Ask for a week',{rp:1},'You ask for time.'],['Stay out of it',{},'You stay out.']]},null,false);G.uiH.pump();});await p.waitForTimeout(300);await shot('event-popup');
await tap('.card .opt[data-a="opt"]');await shot('result-popup');await p.evaluate(()=>{G.uiH.closeOv();G.S.queue.length=0;G.uiH.render();});
await p.evaluate(()=>{document.querySelector('[data-a="actMenu"]').click();});await tap('[data-a="actOpt"]');await p.waitForTimeout(300);await p.evaluate(()=>{G.S.queue.length=0;G.uiH.closeOv();G.uiH.render();});await shot('toast-persists');
await p.evaluate(()=>{G.uiH.toast('x');document.querySelector('#toast [data-a="logOpen"]').click();});await p.waitForTimeout(200);await shot('info-popup-log');
await p.evaluate(()=>{G.uiH.closeOv();G.S.queue.length=0;});await start('headCoach',27);await p.evaluate(()=>{G.uiH.tab='life';G.uiH.render();});await p.waitForTimeout(200);
await p.evaluate(()=>{const b=document.querySelector('[data-a="love"][data-k="app"]');if(b)b.click();});await p.waitForTimeout(450);await shot('dating-profile');
await p.evaluate(()=>{G.uiH.closeOv();});await start('heir',20);await shot('kid-hub');
console.log('errs',errs);await b.close();})();
