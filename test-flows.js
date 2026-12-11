// Targeted flow tests: poaching, firing, god mode, owner start, review->next season. Usage: node test-flows.js
const {chromium}=require('playwright-core');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:412,height:915},colorScheme:'dark',isMobile:true,hasTouch:true});
 const p=await ctx.newPage();const errs=[];const out={};
 p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});p.on('dialog',d=>d.accept());
 await p.goto('http://localhost:8765/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();
 const fire=(a,d)=>p.evaluate(([a,d])=>{const b=document.createElement('button');b.dataset.a=a;Object.entries(d||{}).forEach(([k,v])=>b.dataset[k]=v);document.body.appendChild(b);b.click();b.remove();},[a,d]);const tabTo=k=>fire('tab',{k});
const ev=(f,a)=>p.evaluate(f,a);
 // 1 start asst coach, age 60 slider
 await p.click('[data-a=lv][data-r=asstCoach]');await ev(()=>{const r=document.querySelector('#age');r.value=60;r.dispatchEvent(new Event('input'));});
 out.ageNote=await ev(()=>document.querySelector('#agen').textContent);
 await p.click('[data-a=start]');
 out.start=await ev(()=>({role:G.S.role,age:G.S.age,tags:G.S.tags,cash:G.S.cash}));
 // advance to week 8 quickly resolving cards with first option
 async function clearOv(pick=0){for(let i=0;i<30;i++){const k=await ev(()=>{const o=document.querySelector('#ov');if(!o.className.includes('show'))return 'none';if(o.querySelector('.rev'))return 'rev';if(o.querySelector('[data-a=opt]'))return 'card';if(o.querySelector('[data-a=cont]'))return 'res';return o.className.includes('cardov')?'wait':'other'});if(k==='wait'){await p.waitForTimeout(250);continue;}if(k==='none'||k==='rev'||k==='other')return k;if(k==='card')await p.locator('[data-a=opt]').nth(pick).click();else await p.click('[data-a=cont]');}}
 for(let i=0;i<8;i++){await clearOv();await p.click('[data-a=advance]');}await clearOv();
 // 2 poach flow forced: Up offer
 const poach=async(tag,optIdx,label)=>{
   await ev(([tag])=>{const S=G.S;const role=tag==='Up'?'headCoach':'asstCoach';const t=S.teams[5];G.queueDyn(G.askCard(G.mkOffer(5,role,false)),null,true);},[tag]);
   await ev(()=>G.pump());
   const title=await ev(()=>document.querySelector('#ov .ct').textContent);
   await p.locator('[data-a=opt]').nth(optIdx).click();
   const res=await ev(()=>document.querySelector('#ov p').textContent);
   await p.click('[data-a=cont]');
   // follow-up cards (interview/counter)
   const seq=[];for(let i=0;i<4;i++){const k=await ev(()=>{const o=document.querySelector('#ov');if(!o.className.includes('show'))return null;return o.querySelector('.ct')?o.querySelector('.ct').textContent:null});if(!k)break;seq.push(k);
     if(k==='THE OFFER'||k==='THE COUNTER-OFFER'){await p.locator('[data-a=opt]').nth(0).click();seq.push('->'+await ev(()=>document.querySelector('#ov p').textContent));await p.click('[data-a=cont]');}
     else if(await p.locator('[data-a=opt]').count()){await p.locator('[data-a=opt]').nth(0).click();await p.click('[data-a=cont]');}
     else if(await p.locator('[data-a=cont]').count())await p.click('[data-a=cont]');else break;}
   out[label]={title,res,seq,now:await ev(()=>({role:G.S.role,tid:G.S.tid}))};
 };
 for(let k=0;k<6&&out.poachUp?.now?.tid!==5;k++){await ev(()=>{G.S.tid=0;G.S.role='asstCoach';G.syncStaff();});await poach('Up',0,'poachUp');}
 for(let k=0;k<4;k++){await ev(()=>{G.S.tid=0;G.S.role='asstCoach';G.syncStaff();});await poach('Lateral',1,'poachSneak');if(out.poachSneak.now.tid===5)break;}
 await ev(()=>{G.S.tid=0;G.S.role='asstCoach';G.syncStaff();});
 // 3 voluntary demotion from browse
 await tabTo('me');await p.click('[data-a=browse]');
 out.offers=await ev(()=>G.S.offers.map(o=>o.tag+':'+o.role));
 // 4 god mode
 await p.click('[data-a=godToggle]');await p.click('[data-a=godOpen]');
 await ev(()=>{const set=(sel,v)=>{const e=document.querySelector(sel);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}));};
   document.querySelectorAll('[data-g]').forEach(e=>{if(e.tagName==='INPUT'){e.value=e.dataset.g==='age'?44:(e.min?e.min:10);e.dispatchEvent(new Event('change',{bubbles:true}));}});
   document.querySelector('[data-g=role]').value='gm';document.querySelector('[data-g=role]').dispatchEvent(new Event('change',{bubbles:true}));});
 for(const a of ['godTeam','godStand','godPlayer','godRel'])await p.click(`[data-a=${a}]`);
 out.god=await ev(()=>({age:G.S.age,role:G.S.role,m:G.S.m,godUsed:G.S.ss.godUsed,badge:document.querySelector('#hd .god')!=null}));
 await ev(()=>{document.querySelector('#gc').value='relocation';});await p.click('[data-a=godCard]');
 out.forced=await ev(()=>document.querySelector('#ov .ct').textContent);
 await p.locator('[data-a=opt]').nth(0).click();await p.click('[data-a=cont]');await clearOv();
 // 5 fire mid-season then take offer
 await ev(()=>{G.fire('Test firing.');});await ev(()=>G.pump());
 out.firedUI=await ev(()=>document.querySelector('#ov .ct').textContent);
 await p.locator('[data-a=offerFired]').first().click();out.afterFire=await ev(()=>({role:G.S.role,tid:G.S.tid,fired:G.S.fired}));
 // 6 force to season review as fired, take offer, next season
 await clearOv();await ev(()=>{const S=G.S;S.phase='po';G.startPlayoffs();S.m.owner=0;S.phase='review';G.finishLeague();S.m.owner=2;S.queue=[];S.fired=null;});await ev(()=>G.pump());
 out.rev1=await ev(()=>document.querySelector('#ov .verdict')?.textContent);
 if(await p.locator('[data-a=offerFired]').count()){await p.locator('[data-a=offerFired]').first().click();}
 out.afterRev=await ev(()=>({season:G.S.season,week:G.S.week,role:G.S.role,tid:G.S.tid,phase:G.S.phase,age:G.S.age}));
 // 7 owner start via god
 await ev(()=>{G.clear();document.querySelector('#ov').className='';G.render();});
 await p.click('[data-a=startgod]');await p.click('[data-a=lv][data-r=owner]');await p.click('[data-a=start]');
 for(let i=0;i<3;i++){await clearOv();await p.click('[data-a=advance]');}await clearOv();
 out.owner=await ev(()=>({role:G.S.role,week:G.S.week,god:G.S.god}));
 // 8 heir age 8
 await ev(()=>{G.clear();document.querySelector('#ov').className='';G.render();});await p.click('[data-a=lv][data-r=heir]');await ev(()=>{const r=document.querySelector('#age');r.value=8;r.dispatchEvent(new Event('input'));});await p.click('[data-a=start]');
 for(let i=0;i<4;i++){await clearOv();await p.click('[data-a=advance]');}
 out.heir=await ev(()=>({role:G.S.role,age:G.S.age}));
 // 9 reload persistence
 await clearOv();await p.reload();out.persist=await ev(()=>({has:!!G.S,week:G.S&&G.S.week}));
 console.log(JSON.stringify({out,errs},null,1));await b.close();
})().catch(e=>{console.error('TESTFAIL',e.message);process.exit(1);});
