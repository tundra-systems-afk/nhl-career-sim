// v2.4.1 screenshots: node tools/shots241.js  (serve the folder on :8765 first)
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true,colorScheme:'dark',serviceWorkers:'block'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(800);
const snap=async n=>{await p.waitForTimeout(400);await p.screenshot({path:'shots/'+n+'.png'});};
await p.evaluate(()=>{G.newGame({name:'Quinn',role:'heir',age:14,god:false});G.S.queue.length=0;G.uiH.closeOv();G.S.cash=0.6;G.uiH.tab='hub';G.uiH.render();window.scrollTo(0,0);});
await snap('v241-heir14-hub-top');
await p.evaluate(()=>{const e=[...document.querySelectorAll('.panel')].find(x=>/YOUR PATH|Your path/i.test(x.innerText));if(e)e.scrollIntoView();});await snap('v241-heir14-hub-path');
await p.evaluate(()=>{G.S.age=22;G.S.hk&&(G.S.hk.board=1);G.uiH.tab='me';G.uiH.render();const e=[...document.querySelectorAll('.panel')].find(x=>/Family/.test(x.innerText)&&x.querySelector('.famtree'));if(e)e.scrollIntoView();});await snap('v241-me-family');
await p.evaluate(()=>{G.S.sale={tid:3,ask:+(G.S.teams[3].val*1.0).toFixed(1),wk:1,dadBids:true};G.uiH.render();const e=[...document.querySelectorAll('.panel.tk')][0];if(e)e.scrollIntoView();});await snap('v241-me-takeover');
await p.evaluate(()=>{G.S.age=25;G.S.cash=40;G.rivalModal();});await p.waitForTimeout(300);await snap('v241-slider-bid');
await p.evaluate(()=>{G.uiH.closeOv();G.S.age=30;G.S.cash=3;G.uiH.tab='me';G.uiH.render();G.tradeModal('stk','PUCK');});await p.waitForTimeout(300);await snap('v241-slider-stock');
await p.evaluate(()=>{G.uiH.closeOv();G.S.age=15;G.S.cash=0.06;G.S.queue.length=0;G.uiH.tab='hub';G.uiH.render();G.queueDyn({ti:'REPORT CARD',ic:'📝',tx:'Report cards are out. You are at 71.',o:[['Study harder this term',{rp:1},''],['Focus on hockey ops instead',{rp:1},''],['Ask Dad about the summer internship',{ow:2},'']]},null,true);G.pump();});await p.waitForTimeout(500);await snap('v241-event-card');
console.log('errs',errs);await b.close();})();
