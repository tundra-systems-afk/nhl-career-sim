const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:412,height:915},isMobile:true,hasTouch:true,serviceWorkers:'block',colorScheme:'dark'});const p=await ctx.newPage();const errs=[];
p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(800);
console.log(await p.evaluate(()=>[G.VER,typeof G.obsDo,document.title]));
await p.screenshot({path:'/tmp/s0.png'});console.log(errs);await b.close();})();
