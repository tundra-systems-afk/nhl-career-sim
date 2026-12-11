const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true,colorScheme:'dark',serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(5000);const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
await p.goto('http://localhost:8765/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(600);
await p.evaluate(()=>{G.newGame({name:'Quinn',role:'owner',age:40,god:true});G.S.cash=65121.324123;G.S.queue.length=0;G.uiH.closeOv();G.uiH.render();});await p.waitForTimeout(300);
const o={};
o.hdr=await p.evaluate(()=>document.querySelector('#hd .hr').innerText);
await p.evaluate(()=>{G.S.cash-=1.20455;G.nextWeek();G.S.queue.length=0;G.uiH.closeOv();G.uiH.render();});await p.waitForTimeout(300);
o.after=await p.evaluate(()=>({hdr:document.querySelector('#hd .hr').innerText,wk:G.S.cashWk,cash:G.S.cash}));
await p.click('#hd .cashtap');await p.waitForTimeout(200);
o.pop=await p.evaluate(()=>{const x=document.getElementById('cashpop');return x?x.innerText:null;});
await p.screenshot({path:'shots/v242-cash-popover.png'});
await p.mouse.click(10,500);await p.waitForTimeout(200);
for(const t of ['me','life']){await p.evaluate(t=>{G.uiH.tab=t;G.uiH.render();window.scrollTo(0,0);},t);await p.waitForTimeout(300);
 if(t==='me'){o.meText=await p.evaluate(()=>[...document.querySelectorAll('#main .kv')].filter(k=>/Net worth|Cash/.test(k.innerText)).map(k=>k.innerText).join(' | '));await p.evaluate(()=>{const k=[...document.querySelectorAll('#main .kv')].find(k=>k.innerText.startsWith('Net worth'));k&&k.scrollIntoView({block:'center'});});await p.screenshot({path:'shots/v242-me-finances.png'});}
 o[t]=await p.evaluate(()=>{const m=[...document.querySelectorAll('#main .panel')].find(x=>x.querySelector('h3')&&/^Money$/.test(x.querySelector('h3').textContent.trim()));return m?m.innerText.slice(0,500):'no money panel'});
 if(t==='me'){await p.evaluate(()=>{const m=[...document.querySelectorAll('#main .panel')].find(x=>x.querySelector('h3')&&/^Money$/.test(x.querySelector('h3').textContent.trim()));m&&m.scrollIntoView();});await p.screenshot({path:'shots/v242-me-finances.png'});}}
console.log(JSON.stringify(o,null,1));console.log(errs);await b.close();})();
