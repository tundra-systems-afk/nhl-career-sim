// v2.4.2 screenshots: node tools/shots242.js  (serve the folder on :8765 first)
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true,colorScheme:'dark',serviceWorkers:'block'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(800);
const snap=async n=>{await p.waitForTimeout(500);await p.screenshot({path:'shots/'+n+'.png'});};
const toStaff=async()=>{await p.evaluate(()=>{const e=[...document.querySelectorAll('.panel')].find(x=>/Staff room/i.test(x.innerText));if(e)e.scrollIntoView({block:'start'});});};
await p.evaluate(()=>{G.newGame({name:'Quinn',role:'heir',age:20,god:true});G.S.queue.length=0;G.uiH.closeOv();G.nextWeek();G.S.queue.length=0;G.S.adv=null;G.uiH.tab='hub';G.uiH.render();window.scrollTo(0,0);});
await toStaff();await snap('v242-kid-staffroom-before');
await p.evaluate(()=>{window.scrollTo(0,0);});await snap('v242-kid-hub-top');
await p.evaluate(()=>{const e=[...document.querySelectorAll('.panel.path')][0];if(e)e.scrollIntoView({block:'start'});});await snap('v242-kid-path');
await p.evaluate(()=>{const S=G.S;S.hk.fo=3;S.inf.v=26;S.inf.known={ac:true,cap:true};S.inf.trust={ac:30,tr:10,cap:25,sc:10};G.heirTitleCheck();G.S.queue.length=0;G.S.adv=null;G.uiH.render();});await toStaff();await snap('v242-kid-staffroom-after');
await p.evaluate(()=>{G.S.cash=65000;G.uiH.render();window.scrollTo(0,0);});await snap('v242-money-header');
await p.evaluate(()=>{G.newGame({name:'Quinn',role:'owner',age:40,god:true});G.S.cash=1234567;G.S.queue.length=0;G.uiH.closeOv();G.uiH.render();window.scrollTo(0,0);});await snap('v242-money-header-trillions');
console.log('errs',errs);await b.close();})();
