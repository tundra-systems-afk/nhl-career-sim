// Final screenshots: node tools/shots.js
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 async function page(w,h){const c=await b.newContext({viewport:{width:w,height:h},colorScheme:'dark',deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:8765/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('[data-a=lv][data-r=gm]');await p.click('[data-a=start]');return p;}
 let p=await page(412,915);
 await p.evaluate(()=>{G.S.week=4;G.S.ap=5;G.S.queue.length=0;G.uiH.closeOv();G.uiH.render();window.scrollTo(0,0);});await p.waitForTimeout(400);
 await p.screenshot({path:'shots/folded-action.png'});
 await p.evaluate(()=>{G.meet('god');if(G.S.love.cand)G.becomePartner(G.S.love.cand,'dating',58);G.uiH.tab='life';G.uiH.render();window.scrollTo(0,0);});await p.waitForTimeout(400);await p.screenshot({path:'shots/folded-dating.png'});
 p=await page(884,1000);await p.evaluate(()=>{G.S.week=4;G.S.queue.length=0;G.uiH.closeOv();G.uiH.render();window.scrollTo(0,0);});await p.waitForTimeout(400);await p.screenshot({path:'shots/unfolded-dashboard.png'});
 await b.close();})();
