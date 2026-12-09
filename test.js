// Headless full-season playthrough. Usage: node test.js [role] [age] [w] [h] [seasons] [shotPrefix]
const {chromium}=require('playwright-core');
(async()=>{
 const [role='videoCoach',age='22',w='412',h='915',seasons='1',shot='']=process.argv.slice(2);
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:+w,height:+h},colorScheme:'dark',deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const p=await ctx.newPage();const errs=[];
 p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});
 p.on('dialog',d=>d.accept());
 await p.goto('http://localhost:8765/index.html');
 await p.evaluate(()=>localStorage.clear());await p.reload();
 if(shot)await p.screenshot({path:`shots/${shot}-start.png`});
 await p.click(`[data-a=lv][data-r=${role}]`);
 await p.evaluate(a=>{const r=document.querySelector('#age');r.value=a;r.dispatchEvent(new Event('input'));},age);
 await p.fill('#nm','Test Coach');
 await p.click('[data-a=start]');
 async function clr(){for(let i=0;i<12;i++){const k=await p.evaluate(()=>{const o=document.querySelector('#ov');if(!o.className.includes('show'))return 'none';if(o.querySelector('.rev'))return 'rev';if(o.querySelector('[data-a=opt]'))return 'card';if(o.querySelector('[data-a=cont]'))return 'res';return 'other';});if(k==='none'||k==='rev'||k==='other')return k;if(k==='card'){const n=await p.locator('[data-a=opt]').count();await p.locator('[data-a=opt]').nth(Math.floor(Math.random()*n)).click();}else await p.click('[data-a=cont]');}return 'x';}
 async function ck(sel,o){if((await clr())==='rev')return false;try{await p.click(sel,Object.assign({timeout:4000},o));return true;}catch(e){return false;}}
 let seasonsDone=0,steps=0,shotHub=false,shotCard=false,stats={cards:0,reviews:[]};
 while(steps++<900){
   const ov=await p.evaluate(()=>document.querySelector('#ov').className.includes('show'));
   if(ov){
     const kind=await p.evaluate(()=>{const o=document.querySelector('#ov');if(o.querySelector('[data-a=nextseason]')||o.querySelector('.rev'))return 'rev';if(o.querySelector('[data-a=opt]'))return 'card';if(o.querySelector('[data-a=cont]'))return 'res';return 'other';});
     if(kind==='card'){stats.cards++;if(shot&&!shotCard&&stats.cards===3){await p.waitForTimeout(700);await p.screenshot({path:`shots/${shot}-card.png`});shotCard=true;}
        const n=await p.locator('[data-a=opt]').count();await p.locator('[data-a=opt]').nth(Math.floor(Math.random()*n)).click();}
     else if(kind==='res'){await p.click('[data-a=cont]');}
     else if(kind==='rev'){
        const txt=await p.evaluate(()=>document.querySelector('#ov').innerText.slice(0,300).replace(/\n/g,' | '));stats.reviews.push(txt);
        if(shot&&seasonsDone===0)await p.waitForTimeout(700),await p.screenshot({path:`shots/${shot}-review.png`});
        seasonsDone++;
        if(seasonsDone>=+seasons)break;
        if(await p.locator('[data-a=nextseason]').count())await p.click('[data-a=nextseason]');
        else if(await p.locator('[data-a=offerFired]').count())await p.locator('[data-a=offerFired]').first().click();
        else break;}
     else break;
     continue;}
   // overlay closed: exercise features occasionally
   const st=await p.evaluate(()=>({w:G.S.week,ph:G.S.phase}));
   if(st.w%4===1&&st.ph==='reg'){
     await ck('[data-a=tab][data-k=trade]');
     const n=await p.locator('[data-a=buyOpen]').count();
     if(n){if(await ck(`[data-a=buyOpen] >> nth=${Math.floor(Math.random()*Math.min(n,8))}`)){if(Math.random()<0.4)await p.check('#shady').catch(()=>{});await ck('[data-a=buyDo]');}}
     await ck('[data-a=tab][data-k=trade]');await ck('[data-a=tsub][data-k=roster]');
     if(await p.locator('[data-a=sellOpen]').count()&&Math.random()<0.5){if(await ck('[data-a=sellOpen] >> nth=-1')){const bs=p.locator('.bid:not([disabled])');if(await bs.count()){await bs.first().click();}else await ck('[data-a=close]');}}
     await ck('[data-a=tsub][data-k=abroad]');if(Math.random()<0.5){await ck('[data-a=scoutAbroad]');if(await p.locator('[data-a=signAbroad]').count())await ck('[data-a=signAbroad] >> nth=0');}
     await ck('[data-a=tab][data-k=life]');const fr=await p.locator('[data-a=free]').count();if(fr)await ck(`[data-a=free] >> nth=${Math.floor(Math.random()*fr)}`);
     await ck('[data-a=tab][data-k=chirp]');const k=['hype','joke','brag','burner','silent'][Math.floor(Math.random()*5)];await ck(`[data-a=post][data-k=${k}]`);
     await ck('[data-a=tab][data-k=league]');await ck('[data-a=tab][data-k=me]');
     if(Math.random()<0.3){await ck('[data-a=browse]');if(await p.locator('[data-a=offer]').count()&&Math.random()<0.5){await ck('[data-a=offer] >> nth=0');}}
     if(Math.random()<0.15)await ck('[data-a=buyStake]');
     if(Math.random()<0.1){await ck('[data-a=backstab]');}
     if(shot&&!shotHub&&st.w>=5){await ck('[data-a=tab][data-k=trade]');await ck('[data-a=tsub][data-k=market]');await p.screenshot({path:`shots/${shot}-trade.png`});shotHub=true;}
     await ck('[data-a=tab][data-k=hub]');
     if(await p.evaluate(()=>document.querySelector('#ov').className.includes('show')))continue;
   }
   if(shot&&st.w===9&&!stats.hubShot){stats.hubShot=1;await p.screenshot({path:`shots/${shot}-hub.png`});}
   await ck('[data-a=advance]');
 }
 const fin=await p.evaluate(()=>({week:G.S.week,phase:G.S.phase,role:G.S.role,season:G.S.season,rec:G.rec(G.my()),cards:Object.keys(G.S.ss?G.S.ss.seen:{}).length,deck:G.DECK.length,nw:G.netWorth()}));
 console.log(JSON.stringify({role,age,viewport:w+'x'+h,steps,seasonsDone,stats:{cards:stats.cards,rev:stats.reviews},fin,errs:errs.slice(0,8)},null,1));
 await b.close();
})().catch(e=>{console.error('TESTFAIL',e.message);process.exit(1);});
