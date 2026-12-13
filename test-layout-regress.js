// Layout regression test (added after the Dec 12 2026 header/popup/nav breakage).
// node test-layout-regress.js   (server on :8765, or BASE=http://host:port/index.html)
// At 464x1024 and 390x844, on the main screen and with event popups open, checks that nothing covers anything:
//  header vs popup/card, fixed elements vs content, elementFromPoint on every nav + popup button, nav not dimmed/disabled,
//  card fits or scrolls, no big dead gap, and the popup can be dismissed so the nav works again.
const {chromium}=require('playwright-core');
function lib(){
 const vis=e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none';};
 const inter=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
 const nm=t=>t?(t.id||(typeof t.className==='string'&&t.className)||t.tagName):'none';
 const hit=(el,pts)=>{const bad=[];for(const [x,y] of pts){if(x<0||y<0||x>=innerWidth||y>=innerHeight){bad.push('offscreen@'+Math.round(x)+','+Math.round(y));continue;}const t=document.elementFromPoint(x,y);if(!(t&&(t===el||el.contains(t))))bad.push(nm(t)+'@'+Math.round(x)+','+Math.round(y));}return bad;};
 const pts=r=>[[r.left+r.width/2,r.top+r.height/2],[r.left+r.width*.2,r.top+r.height*.3],[r.left+r.width*.8,r.top+r.height*.7]];
 const name=e=>(e.dataset&&e.dataset.a?'['+e.dataset.a+']':'')+((e.textContent||'').trim().replace(/\s+/g,' ').slice(0,14)||e.id||e.tagName);
 window.__L={vis,inter,hit,pts,name};
}
(async()=>{const base=process.env.BASE||'http://localhost:8765/index.html';const R={};const fails={};
const F=(k,m)=>{(fails[k]=fails[k]||[]).push(m);};
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
const errs=[];
const LONG='A long event description that wraps over several lines on a phone screen. '.repeat(9);
const HUGE='Another very long paragraph to force the popup taller than the screen. '.repeat(40);
for(const [W,H] of [[464,1024],[390,844]]){const T=W+'x'+H+' ';
 const c=await b.newContext({viewport:{width:W,height:H},isMobile:true,hasTouch:true,colorScheme:'dark',serviceWorkers:'block'});const p=await c.newPage();
 p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());await p.addInitScript(lib);
 await p.goto(base);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForFunction(()=>window.G&&G.newGame,null,{timeout:20000});await p.waitForTimeout(500);
 await p.evaluate(()=>{G.newGame({name:'Quinn',role:'videoCoach',age:24,god:false});G.S.queue.length=0;G.uiH.closeOv();G.uiH.tab='hub';G.uiH.ui.hubSub='story';G.uiH.render();window.scrollTo(0,0);});await p.waitForTimeout(350);
 // ===== main screen =====
 const main=await p.evaluate(()=>{const L=window.__L;const out={hdr:[],fixed:[],nav:[],sbar:[],content:[]};
  const hd=document.querySelector('#hd'),hr=hd.getBoundingClientRect();
  for(const e of hd.querySelectorAll('.hl,.hr'))if(L.vis(e)){const bad=L.hit(e,L.pts(e.getBoundingClientRect()));if(bad.length)out.hdr.push(L.name(e)+' covered by '+bad[0]);}
  const m=document.querySelector('#main');const first=[...m.children].find(L.vis);if(first&&first.getBoundingClientRect().top<hr.bottom-1)out.content.push('first content starts at '+Math.round(first.getBoundingClientRect().top)+' under header bottom '+Math.round(hr.bottom));
  const targets=[...hd.querySelectorAll('.hl,.hr'),...m.querySelectorAll('button,a,[data-a],input,select')].filter(L.vis);
  for(const f of document.querySelectorAll('body *')){const cs=getComputedStyle(f);if(cs.position!=='fixed'&&cs.position!=='sticky')continue;if(f.closest('#hd,#nav,#sbar,#ov,#toast,#gs-sheet')||f.classList.contains('advbar2')||!L.vis(f))continue;
   const fr=f.getBoundingClientRect();for(const t of targets){if(f.contains(t)||t.contains(f))continue;if(L.inter(fr,t.getBoundingClientRect())>40)out.fixed.push(L.name(f)+' overlaps '+L.name(t));}}
  for(const e of document.querySelectorAll('#nav button')){if(!L.vis(e))continue;const bad=L.hit(e,[L.pts(e.getBoundingClientRect())[0]]);let op=1,pe='',el=e;while(el&&el!==document.body){const s=getComputedStyle(el);op*=parseFloat(s.opacity);if(s.pointerEvents==='none')pe='pointer-events:none';el=el.parentElement;}
   if(bad.length)out.nav.push(L.name(e)+' covered by '+bad[0]);if(e.disabled)out.nav.push(L.name(e)+' disabled');if(op<0.85)out.nav.push(L.name(e)+' opacity '+op.toFixed(2));if(pe)out.nav.push(L.name(e)+' '+pe);}
  const nb=[...document.querySelectorAll('#nav button')].filter(L.vis);if(nb.length<4)out.nav.push('only '+nb.length+' nav buttons visible');
  const sb=document.querySelector('#sbar');if(!L.vis(sb))out.sbar.push('stat bars hidden');else{const bad=L.hit(sb,[L.pts(sb.getBoundingClientRect())[0]]);if(bad.length)out.sbar.push('stat bars covered by '+bad[0]);if(parseFloat(getComputedStyle(sb).opacity)<0.85)out.sbar.push('stat bars dimmed');
   const nv=document.querySelector('#nav').getBoundingClientRect();const hole=sb.getBoundingClientRect().top-nv.bottom;if(hole>24)out.sbar.push('hole between nav and stat bars: '+Math.round(hole)+'px');}
  return out;});
 const MK={hdr:'headerNotCovered',fixed:'noFixedOverlap',nav:'navUsable',sbar:'statBarsUsable',content:'contentBelowHeader'};
 for(const k of Object.keys(MK))main[k].forEach(m=>F(MK[k],T+'main: '+m));
 // ===== popups =====
 const popupCheck=async(label)=>{
  await p.waitForTimeout(550);
  const r=await p.evaluate(()=>{const L=window.__L;const o=document.querySelector('#ov');const out={e:[]};
   if(!o.classList.contains('show')){out.e.push('popup not shown');return out;}
   const card=o.querySelector('.card,.modal');if(!card){out.e.push('no card');return out;}
   const hd=document.querySelector('#hd').getBoundingClientRect(),vh=innerHeight,vw=innerWidth;o.scrollTop=0;
   const cr=card.getBoundingClientRect();
   const probe=[[cr.left+cr.width/2,cr.top+6],[cr.left+cr.width*.15,cr.top+6]];
   const cover=L.hit(card,probe);if(cover.length)out.e.push('card top covered by '+cover[0]+' (header bottom '+Math.round(hd.bottom)+', card top '+Math.round(cr.top)+')');
   const rib=card.querySelector('.ribbon');
   if(rib&&L.vis(rib)){const bad=L.hit(rib,L.pts(rib.getBoundingClientRect()));if(bad.length)out.e.push('ribbon "'+rib.textContent.trim()+'" covered by '+bad[0]);const rr=rib.getBoundingClientRect();if(rr.top<0||rr.right>vw+1)out.e.push('ribbon clipped by screen top '+Math.round(rr.top)+' right '+Math.round(rr.right)+' vw '+vw+' card '+Math.round(cr.left)+'..'+Math.round(cr.right)+' ov '+o.className);}
   const g=document.querySelector('#gs-gear');if(g&&L.vis(g)){const gr=g.getBoundingClientRect();const top=document.elementFromPoint(gr.left+gr.width/2,gr.top+gr.height/2);if(g.contains(top)&&L.inter(gr,cr)>0)out.e.push('settings gear floats over the card');}
   if(cr.left<-1||cr.right>vw+1)out.e.push('card horizontally off screen '+Math.round(cr.left)+'..'+Math.round(cr.right));
   const fits=cr.height<=vh-8;if(!fits&&!(o.scrollHeight>o.clientHeight+4))out.e.push('card taller than screen ('+Math.round(cr.height)+') but popup does not scroll');
   if(cr.top<0)out.e.push('card top is cut off at scrollTop=0 ('+Math.round(cr.top)+')');
   if(fits){const top=cr.top,bot=vh-cr.bottom;if(Math.abs(top-bot)>vh*0.25)out.e.push('dead gap: space above card '+Math.round(top)+'px, below '+Math.round(bot)+'px');}
   const btns=[...card.querySelectorAll('button,[data-a]')].filter(L.vis);if(!btns.length)out.e.push('popup has no buttons');
   for(const e of btns){e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();if(r.bottom>vh+1||r.top<-1)out.e.push('button "'+L.name(e)+'" cannot be scrolled into view');
    const bad=L.hit(e,[L.pts(r)[0]]);if(bad.length)out.e.push('button "'+L.name(e)+'" covered by '+bad[0]);if(e.disabled)out.e.push('button "'+L.name(e)+'" disabled');}
   o.scrollTop=0;return out;});
  r.e.forEach(m=>F('popup',T+label+': '+m));return r;};
 for(const [lab,tx,n] of [['normal popup','Short event text.',3],['long popup',LONG,4],['huge popup',HUGE,4]]){
  await p.evaluate(([tx,n])=>{G.uiH.closeOv();G.S.queue.length=0;G.queueDyn({ti:'LAYOUT TEST',ic:'📞',tx,o:Array.from({length:n},(_,i)=>['Option '+String.fromCharCode(65+i),{},'ok'])},null,false);G.uiH.pump();},[tx,n]);
  await popupCheck(lab);}
 // ===== real events: play weeks, check each popup we meet, dismiss like a player =====
 await p.evaluate(()=>{G.uiH.closeOv();G.newGame({name:'Quinn',role:'videoCoach',age:24,god:false});G.S.queue.length=0;G.uiH.tab='hub';G.uiH.ui.hubSub='story';G.uiH.render();});await p.waitForTimeout(300);
 const isOpen=()=>p.evaluate(()=>{const o=document.querySelector('#ov');return o.classList.contains('show')&&!o.classList.contains('menuov');});
 let seen=0;
 for(let i=0;i<40&&seen<6;i++){
  if(!(await isOpen())){const adv=await p.$('.advbar2 .big,[data-a=advance],[data-a=adv]');if(!adv)break;await adv.click({timeout:3000}).catch(()=>F('popupDismiss',T+'advance button not tappable'));await p.waitForTimeout(350);continue;}
  seen++;await popupCheck('real popup '+seen);
  let stuck=0,chain=0,prev='';
  for(;chain<14&&(await isOpen());chain++){const cur=await p.evaluate(()=>document.querySelector('#ov').innerText.replace(/\s+/g,' ').slice(0,160));
   if(chain>0){await popupCheck('real popup '+seen+'.'+chain);}   // chained popups (result -> next event) are checked too
   stuck=(cur===prev)?stuck+1:0;prev=cur;if(stuck>=2)break;
   await p.evaluate(()=>{const o=document.querySelector('#ov');const b=o.querySelector('[data-a=cont],.opt,button.okb,[data-a=close2],button');if(b){b.scrollIntoView({block:'nearest'});b.click();}else{const c=o.querySelector('.card');c&&c.click();}});await p.waitForTimeout(400);}
  if(stuck>=2)F('popupDismiss',T+'real popup '+seen+' is stuck (tapping does nothing): '+prev.slice(0,90));
 }
 await p.evaluate(()=>{G.uiH.closeOv();G.uiH.render();});await p.waitForTimeout(250);
 const btn=await p.$('#nav button');
 if(btn){await btn.click({timeout:3000}).catch(()=>F('navUsable',T+'first nav button not tappable'));await p.waitForTimeout(350);
  if(!(await p.evaluate(()=>document.querySelector('#ov').classList.contains('show'))))F('navUsable',T+'tapping Career did nothing');}
 R['_info_'+W+'_realPopupsMet']=seen;
 await c.close();}
await b.close();
const keys=['headerNotCovered','contentBelowHeader','noFixedOverlap','navUsable','statBarsUsable','popup','popupDismiss'];
for(const k of keys)R[k]=fails[k]&&fails[k].length?'FAIL '+[...new Set(fails[k])].slice(0,4).join(' | '):'PASS';
R.noPageErrors=errs.length?'FAIL '+errs.slice(0,2).join('|'):'PASS';
console.log(JSON.stringify(R,null,1));process.exit(keys.concat(['noPageErrors']).some(k=>R[k]!=='PASS')?1:0);})();
