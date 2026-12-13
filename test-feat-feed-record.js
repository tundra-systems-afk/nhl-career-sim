// feature test feed-record: after each week's games, the Games row in the story feed shows your record "Record W-L-OTL" (matches G.rec(G.my())).
const {chromium}=require('playwright-core');
(async()=>{const base=process.env.BASE||'http://localhost:8765/index.html';const R={};
const b=await chromium.launch({executablePath:process.platform==='win32'?'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe':'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(base);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForFunction(()=>window.G&&G.newGame&&G.uiH,null,{timeout:30000});
await p.evaluate(()=>{G.newGame({name:'Q',role:'heir',age:22,god:true});G.uiH.closeOv();for(let i=0;i<4;i++){try{G.nextWeek();}catch(e){}if(G.S.queue)G.S.queue.length=0;}G.uiH.tab='hub';G.uiH.render();});
R.gameRowsExist=await p.evaluate(()=>document.querySelectorAll('.fe.k-game').length>0?'PASS':'FAIL no Games rows in the feed');
R.recordShown=await p.evaluate(()=>{const rows=[...document.querySelectorAll('.fe.k-game')];const last=rows[rows.length-1];if(!last)return 'FAIL no game row';const want='Record '+G.rec(G.my());return last.innerText.includes(want)?'PASS':'FAIL last Games row should contain "'+want+'". Rendered HTML: '+last.outerHTML.slice(0,400);});
R.recordPersists=await p.evaluate(()=>{const e=(G.S.feed2||[]).filter(x=>x.k==='game');return e.length&&e.every(x=>/Record \d+-\d+-\d+/.test(x.m))?'PASS':'FAIL saved feed2 game entries lack "Record W-L-OTL": '+JSON.stringify(e.slice(-1)).slice(0,300);});
R.noPageErrors=errs.length?'FAIL '+errs.slice(0,2).join(' | '):'PASS';
console.log(JSON.stringify({R}));await b.close();process.exit(Object.values(R).every(v=>v==='PASS')?0:1);})();
