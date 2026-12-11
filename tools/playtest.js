// Phone-size playtest: node tools/playtest.js <baseUrl> <label> <weeks=30>
// Plays as Owner's Kid (age 20) and as a head coach (age 40). Logs taps, scrolls, hunts, vanished results, confusing labels.
const {chromium}=require('playwright-core');
const base=process.argv[2]||'http://localhost:8765/index.html',label=process.argv[3]||'run',WEEKS=+process.argv[4]||30;
const VH=915,NAVH=150;
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const out={label,runs:{}};
for(const [name,cfg] of [['kid',{role:'heir',age:20}],['coach',{role:'headCoach',age:40}]]){
 const c=await b.newContext({viewport:{width:412,height:VH},isMobile:true,hasTouch:true,colorScheme:'dark',serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(4000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(base);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
 await p.evaluate(cfg=>{G.newGame({name:'Quinn',role:cfg.role,age:cfg.age,god:false});G.S.queue.length=0;G.uiH.closeOv();G.uiH.tab='hub';G.uiH.render();},cfg);await p.waitForTimeout(300);
 const M={weeks:0,taps:0,scrolls:0,hunts:0,tapsPerWeek:[],cards:0,cardTaps:0,advTaps:0,actionTaps:0,actionsDone:0,actionScrolls:0,advScrolls:0,vanished:0,resultsChecked:0,leaks:[],emptyWeeks:0,confusing:[]};
 const need=async(sel)=>p.evaluate(([sel,VH,NAVH])=>{const e=document.querySelector(sel);if(!e)return null;const r=e.getBoundingClientRect();const y=r.top+window.scrollY;const vis=!!e.closest('nav')||(r.top>=0&&r.bottom<=VH-NAVH+40);return {vis,top:r.top,y};},[sel,VH,NAVH]);
 const scrollsFor=async(sel)=>{const r=await need(sel);if(!r)return 0;if(r.vis)return 0;const dist=r.top<0?-r.top:r.top-(VH-NAVH);return Math.max(1,Math.ceil(dist/(VH-NAVH-120)));};
 const click=async(sel)=>p.evaluate(sel=>{const e=document.querySelector(sel);if(!e)return false;e.scrollIntoView({block:'center'});e.click();return true;},sel);
 const dismissCards=async(wk)=>{let g=0;while(g++<8){const has=await p.evaluate(()=>!!document.querySelector('.card .opt[data-a="opt"]'));if(!has){const cont=await p.evaluate(()=>!!document.querySelector('.card .opt[data-a="cont"]'));if(cont){await click('.card .opt[data-a="cont"]');M.taps++;wk.taps++;M.cardTaps++;await p.waitForTimeout(60);continue;}break;}
   M.cards++;await click('.card .opt[data-a="opt"]');M.taps++;wk.taps++;M.cardTaps++;await p.waitForTimeout(80);}
   // season review / drafts etc.
   const rev=await p.evaluate(()=>{const o=document.querySelector('#ov .card .opt, #ov button.big, #ov .modal button.big');return o?o.dataset.a||'btn':null;});return rev;};
 let weekNo=0,safety=0;
 while(M.weeks<WEEKS&&safety++<WEEKS*4){
  const wk={taps:0,scrolls:0,hunt:0};
  // 1) deliberate action
  await p.evaluate(()=>{G.uiH.closeOv();G.uiH.tab='hub';G.uiH.render();window.scrollTo(0,0);});await p.waitForTimeout(80);
  const hasMenu=await p.evaluate(()=>!!document.querySelector('[data-a="actMenu"]'));
  let resultText=null,did=false;
  if(hasMenu){
    // tap Activities -> category -> option (-> pick)
    await click('[data-a="actMenu"]');M.taps++;wk.taps++;M.actionTaps++;await p.waitForTimeout(100);
    const quick=await p.evaluate(()=>{const e=document.querySelector('.menu [data-a="actOpt"]:not([disabled])');return e?e.dataset.id:null;});
    if(quick){await click(`[data-a="actOpt"][data-id="${quick}"]`);M.taps++;wk.taps++;M.actionTaps++;await p.waitForTimeout(150);
      const pk0=await p.evaluate(()=>!!document.querySelector('.plist .pk'));if(pk0){await click('.plist .pk');M.taps++;wk.taps++;M.actionTaps++;await p.waitForTimeout(150);}did=true;}
    const cat=did?null:await p.evaluate(()=>{const e=[...document.querySelectorAll('[data-a="actCat"]:not(.locked)')].find(x=>x.dataset.n!=='0');return e?e.dataset.k:null;});
    if(cat){await click(`[data-a="actCat"][data-k="${cat}"]`);M.taps++;wk.taps++;M.actionTaps++;await p.waitForTimeout(100);
      const opt=await p.evaluate(()=>{const e=document.querySelector('[data-a="actOpt"]:not(.locked):not([disabled])');return e?e.dataset.id:null;});
      if(opt){await p.evaluate(()=>{window.__r=null;});await click(`[data-a="actOpt"][data-id="${opt}"]`);M.taps++;wk.taps++;M.actionTaps++;await p.waitForTimeout(150);
        const pk=await p.evaluate(()=>!!document.querySelector('.plist .pk'));if(pk){await click('.plist .pk');M.taps++;wk.taps++;M.actionTaps++;await p.waitForTimeout(150);}
        did=true;}}
  } else {
    const sel='.axg .ax:not([disabled])';
    const sc=await scrollsFor(sel);if(sc){M.scrolls+=sc;wk.scrolls+=sc;M.actionScrolls+=sc;M.hunts++;wk.hunt++;}
    if(await click(sel)){M.taps++;wk.taps++;M.actionTaps++;await p.waitForTimeout(150);
      const pk=await p.evaluate(()=>!!document.querySelector('.plist .pk'));if(pk){await click('.plist .pk');M.taps++;wk.taps++;M.actionTaps++;await p.waitForTimeout(150);}did=true;}
  }
  if(did)M.actionsDone++;
  // 2) did the result stay visible after the toast fades?
  const vis=await p.evaluate(()=>{const t=document.getElementById('toast');const msg=t&&t.classList.contains('show')?t.textContent:'';if(t)t.classList.remove('show');
     if(!msg)return {msg:'',seen:true};
     // result text visible in viewport anywhere in main/overlay (no navigation)?
     const needle=msg.slice(0,30);const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n,found=false;while((n=w.nextNode())){if(n.parentElement.closest('#toast'))continue;if(n.nodeValue.includes(needle)){const r=n.parentElement.getBoundingClientRect();if(r.bottom>0&&r.top<window.innerHeight-100&&r.width>0){found=true;break;}}}
     return {msg,seen:found};});
  if(vis.msg){M.resultsChecked++;if(!vis.seen)M.vanished++;}
  if(did)await dismissCards(wk);
  // leaks / confusing labels
  const leak=await p.evaluate(()=>{const t=document.body.innerText;const m=t.match(/\b(dot|circle|check|undefined|NaN|\[object)\b[^\n]{0,30}/g);return m?m.slice(0,3):[];});
  if(leak.length)M.leaks.push(...leak);
  await p.evaluate(()=>{G.uiH.closeOv();});await p.waitForTimeout(40);
  // 3) advance
  await p.evaluate(()=>{window.scrollTo(0,0);});
  const asel='[data-a="advance"]';const as=await scrollsFor(asel);if(as){M.scrolls+=as;wk.scrolls+=as;M.advScrolls+=as;M.hunts++;wk.hunt++;}
  const w0=await p.evaluate(()=>[G.S.season,G.S.week,G.S.phase].join());
  await click(asel);M.taps++;wk.taps++;M.advTaps++;await p.waitForTimeout(120);
  // 4) events
  const rev=await dismissCards(wk);
  let st=await p.evaluate(()=>[G.S.season,G.S.week,G.S.phase].join());
  // review / draft screens: push through with Playwright-free evaluate and count a tap each
  let g=0;while(g++<10){const ph=await p.evaluate(()=>G.S.phase+'|'+G.S.queue.length+'|'+!!document.querySelector('#ov.on, #ov .card, #ov .modal'));
    if(!/review/.test(ph.split('|')[0])&&!/true$/.test(ph))break;
    const clicked=await p.evaluate(()=>{const e=document.querySelector('#ov .card button.opt, #ov .card button.big, #ov .modal button.big, #ov .card button, #ov .modal .pk, #ov .modal button');if(e){e.click();return true;}return false;});
    if(!clicked)break;M.taps++;wk.taps++;await p.waitForTimeout(100);await dismissCards(wk);
    const ph2=await p.evaluate(()=>G.S.phase);if(ph2==='reg'&&!(await p.evaluate(()=>!!document.querySelector('#ov .card,#ov .modal'))))break;}
  st=await p.evaluate(()=>[G.S.season,G.S.week,G.S.phase].join());
  if(st!==w0){M.weeks++;M.tapsPerWeek.push(wk.taps);}
  if(wk.taps<=2&&!did)M.emptyWeeks++;
  await p.evaluate(()=>{G.S.queue.length=0;G.uiH.closeOv();});
 }
 M.avgTaps=+(M.tapsPerWeek.reduce((a,x)=>a+x,0)/Math.max(1,M.tapsPerWeek.length)).toFixed(2);
 M.scrollsPerWeek=+(M.scrolls/Math.max(1,M.weeks)).toFixed(2);M.leaks=[...new Set(M.leaks)].slice(0,6);M.errs=errs.slice(0,3);
 delete M.tapsPerWeek;out.runs[name]=M;await c.close();}
console.log(JSON.stringify(out,null,1));await b.close();})();
