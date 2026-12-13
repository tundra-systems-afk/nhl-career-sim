// feature test feed-icons: every story-feed row starts with an inline SVG icon for its kind. On failure it prints the first failing row's HTML.
const {chromium}=require('playwright-core');
(async()=>{const base=process.env.BASE||'http://localhost:8765/index.html';const R={};
const b=await chromium.launch({executablePath:process.platform==='win32'?'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe':'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(base);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForFunction(()=>window.G&&G.newGame&&G.uiH,null,{timeout:30000});
await p.evaluate(()=>{G.newGame({name:'Q',role:'heir',age:22,god:true});G.uiH.closeOv();G.feedAdd('game','Games','Won 3-2 vs TST');G.feedAdd('love','Love life','Dinner went well.');G.feedAdd('act','Gym','You trained.');G.uiH.tab='hub';G.uiH.render();});
R.rowsHaveIcon=await p.evaluate(()=>{const rows=[...document.querySelectorAll('.fe')];if(rows.length<3)return 'FAIL only '+rows.length+' rows';const bad=rows.find(r=>!(r.firstElementChild&&r.firstElementChild.tagName.toLowerCase()==='svg'));return bad?'FAIL row without leading <svg> (kind class '+bad.className+'). Rendered HTML: '+bad.outerHTML.slice(0,400):'PASS';});
R.kindsDiffer=await p.evaluate(()=>{const g=document.querySelector('.fe.k-game svg'),l=document.querySelector('.fe.k-love svg');if(!g||!l)return 'FAIL missing svg in game or love row: '+((document.querySelector('.fe.k-game')||{}).outerHTML||'no game row').slice(0,300);return g.innerHTML!==l.innerHTML?'PASS':'FAIL game and love rows use the same icon';});
R.noPageErrors=errs.length?'FAIL '+errs.slice(0,2).join(' | '):'PASS';
console.log(JSON.stringify({R}));await b.close();process.exit(Object.values(R).every(v=>v==='PASS')?0:1);})();
