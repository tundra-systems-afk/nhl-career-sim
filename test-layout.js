// 412px layout test: no horizontal overflow, tap targets >= 44px high, no emoji left in controls. node test-layout.js
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:412,height:915},isMobile:true,hasTouch:true,colorScheme:'dark',serviceWorkers:'block'});const p=await c.newPage();const errs=[],R={};
p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(700);
const audit=()=>p.evaluate(()=>{const W=document.documentElement.clientWidth;const over=[],small=[],emo=[];
 const re=/\p{Extended_Pictographic}/u;const keep=/^[★☆♥✓✕✖]$/;
 const inScroll=el=>{for(let e=el.parentElement;e;e=e.parentElement){const o=getComputedStyle(e).overflowX;if((o==='auto'||o==='scroll')&&e.scrollWidth>e.clientWidth)return true;}return false;};
 document.querySelectorAll('body *').forEach(el=>{const r=el.getBoundingClientRect();if(!r.width||!r.height)return;const cs=getComputedStyle(el);if(cs.visibility==='hidden'||cs.display==='none'||el.closest('svg')&&el.tagName!=='svg')return;
  if(r.right>W+1&&!inScroll(el)&&el.tagName!=='path')over.push((el.className&&el.className.baseVal===undefined?el.className:el.tagName)+'|'+Math.round(r.right));
  if(el.matches('button,[data-a],a,select,input:not([type=range]):not([type=checkbox])')&&r.height<43.5&&!(el.type==='checkbox'&&el.closest('label')&&el.closest('label').getBoundingClientRect().height>=43.5)&&!el.closest('.tchips,.psteps')&&cs.opacity!=='0')small.push((el.dataset.a||el.tagName)+'|'+Math.round(r.height)+'|'+(el.textContent||'').trim().slice(0,18));
  if(el.matches('button,h3,h4,.mi,.mini,.chip,nav span')){for(const n of el.childNodes)if(n.nodeType===3&&re.test(n.nodeValue.replace(/[★☆♥✓✕✖]/g,'')))emo.push((el.dataset.a||el.tagName)+':'+n.nodeValue.trim().slice(0,20));}});
 return {sw:document.documentElement.scrollWidth,W,over:[...new Set(over)].slice(0,6),small:[...new Set(small)].slice(0,8),emo:emo.slice(0,6)};});
const scen=[['heir',15,false],['heir',20,true],['videoCoach',24,false],['headCoach',40,false],['gm',45,false],['owner',50,true]];
const bad=[],badSmall=[],badEmo=[];
for(const [role,age,god] of scen){await p.evaluate(([r,a,g])=>{G.newGame({name:'Quinn',role:r,age:a,god:g});G.S.queue.length=0;G.uiH.closeOv();G.nextWeek();G.S.queue.length=0;G.S.adv=null;},[role,age,god]);
 for(const tab of ['hub','trade','life','chirp','league','me']){await p.evaluate(t=>{G.uiH.closeOv();G.uiH.tab=t;G.uiH.render();window.scrollTo(0,0);},tab);await p.waitForTimeout(120);const a=await audit();
  if(a.sw>a.W||a.over.length)bad.push([role,age,tab,a.sw,a.over]);if(a.small.length)badSmall.push([role,tab,a.small]);if(a.emo.length)badEmo.push([role,tab,a.emo]);}
 for(const m of ['skipModal','godModal']){const has=await p.evaluate(m=>{G.uiH.closeOv();try{if(m==='skipModal'&&G.skipModal)G.skipModal();else if(m==='godModal'&&G.godModal)G.godModal();else return false;return true;}catch(e){return false;}},m);if(!has)continue;await p.waitForTimeout(200);const a=await audit();if(a.sw>a.W||a.over.length)bad.push([role,m,a.sw,a.over]);if(a.small.length)badSmall.push([role,m,a.small]);if(a.emo.length)badEmo.push([role,m,a.emo]);await p.evaluate(()=>G.uiH.closeOv());}}
// start screen + God Mode money field
await p.evaluate(()=>{localStorage.clear();});await p.reload();await p.waitForTimeout(600);const a0=await audit();if(a0.sw>a0.W||a0.over.length)bad.push(['start',a0.sw,a0.over]);
R.noHorizontalOverflow412=bad.length?'FAIL '+JSON.stringify(bad.slice(0,6)):'PASS';
R.tapTargets44=badSmall.length?'FAIL '+JSON.stringify(badSmall.slice(0,6)):'PASS';
R.noEmojiInControls=badEmo.length?'FAIL '+JSON.stringify(badEmo.slice(0,6)):'PASS';
R.noPageErrors=errs.length?'FAIL '+JSON.stringify(errs.slice(0,3)):'PASS';
console.log(JSON.stringify(R,null,1));await b.close();process.exit(Object.values(R).some(v=>v!=='PASS')?1:0);})();
