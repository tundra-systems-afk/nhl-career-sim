// v2 headless playthrough. Usage: node test.js [role] [age] [w] [h] [seasons] [shotPrefix]
const {chromium}=require('playwright-core');
(async()=>{
 const [role='gm',age='30',w='412',h='915',seasons='1',shot='']=process.argv.slice(2);
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:+w,height:+h},colorScheme:'dark',deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const p=await ctx.newPage();const errs=[];
 p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' @ '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});
 p.on('dialog',d=>d.accept());p.setDefaultTimeout(4000);
 await p.goto('http://localhost:8765/index.html');
 await p.evaluate(()=>localStorage.clear());await p.reload();
 const fire=(a,d)=>p.evaluate(([a,d])=>{const b=document.createElement('button');b.dataset.a=a;Object.entries(d||{}).forEach(([k,v])=>b.dataset[k]=v);document.body.appendChild(b);b.click();b.remove();},[a,d]);const tabTo=k=>fire('tab',{k});
const S=async f=>{if(shot){await p.waitForTimeout(450);await p.screenshot({path:`shots/${shot}-${f}.png`});}};
 await S('start');
 await p.click(`[data-a=lv][data-r=${role}]`);
 await p.evaluate(a=>{const r=document.querySelector('#age');r.value=a;r.dispatchEvent(new Event('input'));},age);
 await p.fill('#nm','Test Boss');await p.click('[data-a=start]');
 const kindOf=()=>p.evaluate(()=>{const o=document.querySelector('#ov');if(!o.className.includes('show'))return 'none';
   if(o.querySelector('[data-a=draftAuto]'))return 'draft';if(o.querySelector('[data-a=nextseason]')||o.querySelector('[data-a=offerFired]')||o.querySelector('.rev'))return 'rev';
   if(o.querySelector('[data-a=opt]'))return 'card';if(o.querySelector('[data-a=cont]'))return 'res';if(o.querySelector('[data-a=advGo]'))return 'adv';
   if(o.querySelector('[data-a=axDo]'))return 'pick';return 'other';});
 const rnd=n=>Math.floor(Math.random()*n);
 async function closeAny(){for(const s of ['[data-a=close2]','[data-a=close]','[data-a=negoWalk]']){if(await p.locator('#ov '+s).count()){await p.locator('#ov '+s).first().click().catch(()=>{});return;}}await p.evaluate(()=>G.uiH.closeOv());}
 async function settle(){for(let i=0;i<25;i++){const k=await kindOf();
   if(k==='none'||k==='rev')return k;
   if(k==='card'){stats.cards++;if(shot&&!shots.card&&stats.cards>=2){shots.card=1;await S('card');}const n=await p.locator('[data-a=opt]').count();await p.locator('[data-a=opt]').nth(rnd(n)).click();}
   else if(k==='res')await p.click('[data-a=cont]');
   else if(k==='draft'){stats.drafts++;if(shot&&!shots.draft){shots.draft=1;await S('draft');}if(Math.random()<0.5&&await p.locator('[data-a=draftPick]').count())await p.locator('[data-a=draftPick]').first().click();else await p.click('[data-a=draftAuto]');}
   else if(k==='adv'){stats.adv++;await p.click('[data-a=advGo]');}
   else if(k==='pick'){await p.evaluate(()=>{const e=[...document.querySelectorAll('#ov [data-a=axDo]')];if(e.length)e[Math.floor(Math.random()*e.length)].click();});await p.evaluate(()=>{if(document.querySelector('#ov [data-a=axDo]'))G.uiH.closeOv();});}
   else await closeAny();}return 'x';}
 async function ck(sel){const mt=sel.match(/^\[data-a=tab\]\[data-k=(\w+)\]$/);if(mt){await tabTo(mt[1]);return true;}if((await settle())==='rev')return false;try{await p.click(sel,{timeout:3000});return true;}catch(e){return false;}}
 const stats={cards:0,drafts:0,adv:0,ax:0,love:0,reviews:[]},shots={};let done=0,steps=0;
 while(steps++<1400){
   if(process.env.DBG)console.error('step',steps,await p.evaluate(()=>G.S.week+' '+G.S.phase+' ov='+document.querySelector('#ov').className+' tab='+G.uiH.tab));
   const k=await settle();
   if(k==='rev'){
     const txt=await p.evaluate(()=>document.querySelector('#ov').innerText.slice(0,260).replace(/\n/g,' | '));stats.reviews.push(txt);
     if(done===0)await S('review');done++;if(done>=+seasons)break;
     if(await p.locator('[data-a=nextseason]').count())await p.click('[data-a=nextseason]');
     else if(await p.locator('[data-a=offerFired]').count())await p.locator('[data-a=offerFired]').first().click();else break;continue;}
   const st=await p.evaluate(()=>({w:G.S.week,ph:G.S.phase}));
   // action phase: spend AP on random enabled actions
   await ck('[data-a=tab][data-k=hub]');
   if(shot&&!shots.hub&&st.w>=3){shots.hub=1;await S('action');}
   for(let i=0;i<4;i++){const ids=await p.evaluate(()=>G.axFor(G.S).filter(a=>!G.coolLeft(a.id)&&!(G.ONCE_WEEK.includes(a.id)&&G.S.wa['ax:'+a.id])).map(a=>a.id));if(!ids.length)break;
     const id=ids[rnd(ids.length)];await fire('ax',{id});stats.ax++;await settle();await ck('[data-a=tab][data-k=hub]');}
   if(st.w%3===1){ // tour the tabs + v2 subviews
     await ck('[data-a=tab][data-k=trade]');
     for(const t of ['roster','lines','farm','fa','scout','market']){await ck(`[data-a=tsub][data-k=${t}]`);
       if(t==='roster'&&Math.random()<0.4&&await ck('#main [data-a=pOpen] >> nth=0'))await closeAny();
       if(t==='lines'&&shot&&!shots.lines&&st.w>3){shots.lines=1;await S('lines');}}
     const nb=await p.locator('[data-a=buyOpen]').count();if(nb&&Math.random()<0.4&&await ck(`[data-a=buyOpen] >> nth=${rnd(Math.min(nb,6))}`))await ck('[data-a=buyDo]');
     await ck('[data-a=tab][data-k=life]');
     if(shot&&!shots.life){shots.life=1;await S('dating');}
     const lv=p.locator('#main [data-a=love]');const nl=await lv.count();if(nl){await lv.nth(rnd(nl)).click().catch(()=>{});stats.love++;
       if(await p.locator('#dcard').count()){if(shot&&!shots.app){shots.app=1;await S('app');}await p.locator('#ov [data-a=swipe]').nth(rnd(2)).click().catch(()=>{});}
       await settle();}
     await ck('[data-a=tab][data-k=chirp]');await ck('[data-a=tab][data-k=league]');await ck('[data-a=tab][data-k=me]');
     if(shot&&!shots.me){shots.me=1;await S('me');}
     await ck('[data-a=tab][data-k=hub]');}
   await ck('[data-a=advance]');
 }
 const fin=await p.evaluate(()=>({week:G.S.week,phase:G.S.phase,role:G.S.role,season:G.S.season,rec:G.rec(G.my()),nw:G.netWorth(),ctrl:G.control(),love:G.S.love&&G.S.love.status,roster:G.roster(G.S.tid).length}));
 console.log(JSON.stringify({role,age,viewport:w+'x'+h,steps,done,stats,fin,errs:errs.slice(0,8)},null,1));
 await b.close();if(errs.length)process.exit(2);
})().catch(e=>{console.error('TESTFAIL',e.message);process.exit(1);});
