// Overflow + size audit and screenshots. node tools/size.js
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const rep=[];const errs=[];
 for(const [w,h,tag] of [[412,915,'f'],[884,1000,'u']]) for(const ts of ['n','l','xl']){
  const c=await b.newContext({viewport:{width:w,height:h},colorScheme:'dark',deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await c.newPage();
  p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8765/index.html');await p.evaluate(t=>{localStorage.clear();localStorage.setItem('nhlsim_ts',t);},ts);await p.reload();
  const chk=async(name)=>{const r=await p.evaluate(()=>{const W=innerWidth;const bad=[];document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>W+1||r.left<-1)&&getComputedStyle(e).position!=='fixed'&&!e.closest('.seg,.tbl,.noswipe'))bad.push((e.className||e.tagName).toString().slice(0,30));});
    const fs=parseFloat(getComputedStyle(document.body).fontSize);const sm=[...document.querySelectorAll('.sm,small')].map(e=>parseFloat(getComputedStyle(e).fontSize));
    const btn=[...document.querySelectorAll('#main button')].map(e=>e.getBoundingClientRect().height).filter(x=>x>0);
    return {overflowDoc:document.documentElement.scrollWidth>W,bad:[...new Set(bad)].slice(0,5),body:fs,minSmall:sm.length?Math.min(...sm):null,minBtn:btn.length?Math.min(...btn):null};});
   rep.push({vp:w+'x'+h,ts,view:name,...r});};
  await chk('start');
  await p.click('[data-a=lv][data-r=gm]');await p.click('[data-a=start]');
  await p.evaluate(()=>{G.S.week=4;G.S.queue.length=0;G.uiH.closeOv();G.uiH.render();});await p.waitForTimeout(300);await chk('action');
  if(tag==='f'&&ts==='n')await p.screenshot({path:'shots/folded-action.png'});
  if(tag==='u'&&ts==='n')await p.screenshot({path:'shots/unfolded-dashboard.png'});
  // card
  await p.evaluate(()=>{const c=G.DECK.find(c=>c.o.length===2)||G.DECK[0];G.S.queue.push({id:c.id,dyn:null});G.pump();});await p.waitForTimeout(500);await chk('card');
  await p.evaluate(()=>G.uiH.closeOv());
  for(const t of ['lines','roster','farm','scout']){await p.evaluate(t=>{G.uiH.tab='trade';G.uiH.tsub=t;G.uiH.render();},t);await chk('team:'+t);}
  await p.evaluate(()=>{G.meet('god');if(G.S.love.cand)G.becomePartner(G.S.love.cand,'dating',58);G.uiH.tab='life';G.uiH.render();});await chk('dating');
  if(tag==='f'&&ts==='n')await p.screenshot({path:'shots/folded-dating.png'});
  await p.evaluate(()=>{G.uiH.tab='me';G.uiH.render();});await chk('me');
  // modal (tickets)
  await p.evaluate(()=>{const a=G.AX.find(a=>a.ui==='tickets');G.doAX('tickets');});await p.waitForTimeout(300);await chk('modal');await p.evaluate(()=>G.uiH.closeOv());
  await c.close();}
 const bad=rep.filter(r=>r.overflowDoc||r.bad.length);
 console.log(JSON.stringify({errs,problems:bad,sample:rep.filter(r=>r.ts==='n').concat(rep.filter(r=>r.ts==='xl'))},null,0).slice(0,5000));await b.close();})();
