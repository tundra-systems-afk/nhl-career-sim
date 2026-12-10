// Final screenshots: node tools/shots.js
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 async function page(w,h,role){const c=await b.newContext({viewport:{width:w,height:h},colorScheme:'dark',deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:8765/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.click(`[data-a=lv][data-r=${role||'gm'}]`);await p.click('[data-a=start]');
  await p.evaluate(()=>{G.S.queue.length=0;G.uiH.closeOv();for(let i=0;i<5;i++){G.nextWeek();G.S.queue.length=0;}G.S.fired=null;G.uiH.closeOv();G.uiH.render();window.scrollTo(0,0);});await p.waitForTimeout(300);return p;}
 const snap=async(p,n)=>{await p.waitForTimeout(450);await p.screenshot({path:'shots/'+n+'.png'});};
 let p=await page(412,915,'gm');await snap(p,'folded-action');
 await p.evaluate(()=>{G.uiH.tab='trade';G.uiH.tsub='roster';G.uiH.render();window.scrollTo(0,0);});await snap(p,'folded-roster-ovr');
 await p.evaluate(()=>{G.uiH.tsub='market';G.uiH.render();});await p.click('[data-a=tbOpen]');await p.locator('#ov [data-a=tbTog][data-side=g]').nth(4).click();await p.locator('#ov [data-a=tbTog][data-side=r]').nth(2).click();await snap(p,'folded-trade-builder');
 await p.evaluate(()=>{G.uiH.closeOv();G.uiH.tab='life';G.uiH.render();});await p.click('[data-a=mOpen][data-k=stk]');await snap(p,'folded-stocks');
 await p.evaluate(()=>{G.uiH.closeOv();G.uiH.tab='me';G.uiH.render();window.scrollTo(0,520);});await snap(p,'folded-money');
 p=await page(412,915,'videoCoach');await snap(p,'folded-videocoach-hub');
 p=await page(884,1000,'gm');await snap(p,'unfolded-dashboard');
 await b.close();})();
