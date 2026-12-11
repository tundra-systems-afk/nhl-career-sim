// browser checks: node tools/verify242.js
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:412,height:915},isMobile:true,hasTouch:true,colorScheme:'dark',serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(5000);const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
const out={};
for(const txt of ['65 billion','65B','65,000,000,000','65000000000','65bn','1.5T','500M','250k','abc']){
 await p.goto('http://localhost:8765/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(600);
 await p.evaluate(()=>{const l=[...document.querySelectorAll('[data-a="lv"]')].find(x=>x.dataset.r==='heir');l&&l.click();});await p.evaluate(()=>document.querySelector('[data-a="startgod"]').click());;await p.waitForTimeout(200);
 const inp=p.locator('#cash0in');const has=await inp.count();
 if(!has){out[txt]='no input';continue;}
 await inp.click();await inp.fill(txt);const prev=await p.locator('.mf .mprev').first().textContent();
 await inp.press('Tab');await p.waitForTimeout(200);
 const st=await p.evaluate(()=>G.startSt().cash0);
 await p.screenshot({path:`/tmp/cash_${txt.replace(/[^a-z0-9]/gi,'_')}.png`});
 await p.evaluate(()=>document.querySelector('[data-a="start"]').click());
 await p.waitForTimeout(400);
 const cash=await p.evaluate(()=>G.S?G.S.cash:null);
 out[txt]={prev,st,cash,shown:await p.evaluate(()=>G.S?G.$(G.S.cash):null)};}
console.log(JSON.stringify(out,null,1));console.log('errs',errs);await b.close();})();
