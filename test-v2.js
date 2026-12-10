// Essential v2 tests: V1 migration, owner control (51%), negotiation, back navigation. Usage: node test-v2.js
const {chromium}=require('playwright-core');const {execSync}=require('child_process');const fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:412,height:915},colorScheme:'dark',isMobile:true,hasTouch:true});
 const p=await ctx.newPage();const errs=[],res={};
 p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text());});p.on('dialog',d=>d.accept());
 const URL='http://localhost:8765/index.html';const ev=(f,a)=>p.evaluate(f,a);
 const ok=(k,c,info)=>{res[k]=c?'PASS':'FAIL '+JSON.stringify(info||'');};
 // 1 migration
 const v1=execSync('node tools/mkv1save.js gm').toString();
 await p.goto(URL);await ev(v=>{localStorage.clear();localStorage.setItem('nhlsim_v1',v);},v1);await p.reload();
 let r=await ev(()=>({has:!!G.S,v:G.S&&G.S.v,n:G.S&&G.roster(G.S.tid).length,role:G.S&&G.S.role,bk:!!localStorage.getItem('nhlsim_v1_backup'),v2:!!localStorage.getItem('nhlsim_v2'),cap:G.S&&G.capRoom()}));
 ok('migrateV1',r.has&&r.v===2&&r.n>=20&&r.bk&&r.v2&&r.role==='gm',r);
 for(let i=0;i<3;i++){await ev(()=>{G.S.queue.length=0;G.uiH.closeOv();});await p.click('[data-a=advance]').catch(()=>{});await ev(()=>{G.uiH.closeOv()});}
 ok('migratedPlays',await ev(()=>G.S.week>=7),await ev(()=>G.S.week));
 // corrupt save resets cleanly
 await ev(()=>{localStorage.clear();localStorage.setItem('nhlsim_v1','{bad json');});await p.reload();
 ok('corruptSaveNoCrash',await ev(()=>!!document.querySelector('[data-a=start]')&&/save|reset|older/i.test(G.notice||'')),await ev(()=>G.notice));
 // 2 negotiation (GM start)
 await ev(()=>localStorage.clear());await p.reload();await p.click('[data-a=lv][data-r=gm]');await p.click('[data-a=start]');
 r=await ev(()=>{const S=G.S;const p=G.roster(S.tid).sort((a,b)=>b.ovr-a.ovr)[0];G.negoStart(p.id,'ext');const n=S.nego;if(!n)return {err:'no nego'};
   const lo=G.negoOffer({sal:n.ask*0.4,yrs:n.yrs,bonus:0});G.S.nego=null;G.negoStart(p.id,'ext');const n2=S.nego;const hi=G.negoOffer({sal:n2.ask*1.05,yrs:n2.yrs,bonus:0});return {lo:lo.res,hi:hi.res,ask:n.ask};});
 ok('negotiation',r.lo&&r.lo!=='accept'&&(r.hi==='accept'||r.hi==='cap'),r);
 // 3 owner control
 await ev(()=>localStorage.clear());await p.reload();await p.click('[data-a=lv][data-r=owner]');await p.click('[data-a=start]');
 r=await ev(()=>({role:G.S.role,c:G.control(),pct:G.S.stake.pct}));ok('ownerStartHas51',r.role==='owner'&&r.c>=51,r);
 r=await ev(()=>{G.S.stake.pct=30;G.S.group={pct:10,capital:0,members:[]};const c=G.control();G.S.role='president';return {low:c};});ok('controlBelow51IsLow',r.low<51,r);
 // president promoted to owner via control: sets enough control then check
 r=await ev(()=>{G.S.stake.tid=G.S.tid;G.S.stake.pct=45;G.S.group.tid=G.S.tid;G.S.group.pct=10;return G.control();});ok('controlSums',r>=51,r);
 // 4 back navigation never exits
 await ev(()=>localStorage.clear());await p.reload();await p.click('[data-a=lv][data-r=gm]');await p.click('[data-a=start]');
 await p.click('[data-a=tab][data-k=life]');await p.click('[data-a=tab][data-k=me]');
 const h0=await ev(()=>history.length);await p.goBack();await p.waitForTimeout(150);
 let t1=await ev(()=>G.uiH.tab);await p.goBack();await p.waitForTimeout(150);let t2=await ev(()=>G.uiH.tab);
 for(let i=0;i<4;i++){await p.goBack();await p.waitForTimeout(100);}
 ok('backTabs',t1==='life'&&t2==='hub',{t1,t2});
 ok('backNeverExits',p.url().includes('localhost:8765')&&await ev(()=>!!G.S),p.url());
 await p.click('[data-a=ax][data-id=press]').catch(()=>{});await p.waitForTimeout(150);
 const open1=await ev(()=>document.querySelector('#ov').className.includes('show'));
 await ev(()=>{G.uiH.closeOv();});await p.goBack();await p.waitForTimeout(150);ok('backAfterModalStays',await ev(()=>!!G.S&&location.href.includes('8765')));
 // 6 v2.2 sandbox: no AP, diminishing returns, cooldowns, skip-ahead, v2.1 save migration
 await ev(()=>localStorage.clear());await p.reload();await p.click('[data-a=lv][data-r=gm]');await p.click('[data-a=start]');
 r=await ev(()=>{const out={};for(const t of ['hub','life','me','trade']){G.uiH.tab=t;G.uiH.render();out[t]=/\bAP\b|⏱️/.test(document.body.innerText);}return out;});
 ok('noAPwording',!Object.values(r).some(Boolean),r);
 r=await ev(()=>{const S=G.S;S.queue.length=0;const g=[];for(let i=0;i<4;i++){S.energy=10;S.stress=50;G.doAX('rest');g.push(S.energy-10);}return g;});
 ok('diminishingReturns',r[0]>r[1]&&r[1]>r[2]&&r[3]>0&&r[3]<r[0]/3,r);
 r=await ev(()=>{const S=G.S;S.wa={};S.cd={};const a=G.doAX('press'),b=G.doAX('press');G.apReset();G.apReset();const c=G.doAX('press');return {a:a.ok,b:b.ok,bm:b.m,c:c.ok};});
 ok('cooldown',r.a===1&&r.b===0&&/cooldown/i.test(r.bm)&&r.c===1,r);
 r=await ev(()=>{const S=G.S;let n=0;for(let i=0;i<30;i++){const x=G.doAX('rest');if(x.ok)n++;S.energy=100;}return {n,total:G.weekCount(),hasAp:S.ap!=null};});
 ok('manyActionsAllowed',r.n>=5&&!r.hasAp,r);
 r=await ev(()=>{const S=G.S;S.queue.length=0;S.week=2;S.phase='reg';const k=G.skip('4w');return {n:k.n,why:k.why,msg:k.msg,week:S.week};});
 ok('skip4w',r.n>=1&&r.n<=4&&/Skipped/.test(r.msg),r);
 r=await ev(()=>{const S=G.S;S.queue.length=0;const k=G.skip('season');return {why:k.why,ph:S.phase,q:S.queue.length,fired:!!S.fired};});
 ok('skipStopsEarlyOrAtReview',!!r.why&&(r.q>0||r.ph==='review'||r.fired||/injur|deadline|playoffs|offer|dating|hot|warning|roster/.test(r.why)),r);
 await ev(()=>{G.S.queue.length=0;G.S.phase='reg';G.S.week=3;G.uiH.closeOv();G.uiH.tab='hub';G.uiH.render();});
 ok('advanceAndSkipButtons',await p.locator('[data-a=advance]').count()===1&&await p.locator('[data-a=skipOpen]').count()===1);
 await p.click('[data-a=skipOpen]');ok('skipModalOptions',await p.locator('#ov [data-a=skip]').count()>=3);await ev(()=>G.uiH.closeOv());
 // v2.1 save (with AP fields) loads cleanly
 await ev(()=>{const S=G.S;S.ap=0;S.apMax=5;delete S.wa;delete S.cd;delete S.tk;G.save();});await p.reload();
 r=await ev(()=>({has:!!G.S,ap:G.S&&G.S.ap,wa:G.S&&typeof G.S.wa,cd:G.S&&typeof G.S.cd}));
 ok('migrateV21',r.has&&r.ap===undefined&&r.wa==='object'&&r.cd==='object',r);
 // 5 god mode v2 fields
 r=await ev(()=>{G.S.god=true;G.S.stake.pct=5;G.godSet2('group.pct',60);G.godSet2('partner.rel',50);return {c:G.control(),html:/cooldowns/.test(G.godExtra())&&/51%/.test(G.godExtra())};});ok('godV2',r.c>=51&&r.html,r);
 // 7 v2.3: effort score, grades, firing protection, promotion odds, variety, promises, version
 r=await ev(()=>{const S=G.S;S.effS={power:0,career:0,cash:0};const z=G.effScore();const line0=G.fireLine();
   S.effS.career=120;const a=G.effScore(),la=G.fireLine(),ca=G.careerScore();S.effS.career=300;const b=G.effScore(),lb=G.fireLine(),cb=G.careerScore();S.effS.career=900;const c=G.effScore(),lc=G.fireLine();
   return {z,a,b,c,line0,la,lb,lc,ca,cb,ver:G.VER,meta:document.querySelector('meta[name=version]').content};});
 ok('effortScoreSmoothMonotone',r.z===0&&r.a>0&&r.b>r.a&&r.c>r.b&&r.c<1,r);
 ok('firingRiskFallsWithEffort',r.line0===3&&r.la<r.line0&&r.lb<r.la&&r.lc<r.lb,r);
 ok('version23',r.ver==='2.3'&&r.meta==='2.3',r);
 r=await ev(()=>{const S=G.S;const g=G.promoGateScore();const below=G.promoOdds(g-0.01,g),at=G.promoOdds(g,g),mid=G.promoOdds((g+1)/2,g),top=G.promoOdds(1,g);return {below,at,mid,top};});
 ok('promoOddsScaleAboveGate',r.below===0&&r.at>0&&r.mid>r.at&&r.top>=r.mid&&r.top<=1,r);
 r=await ev(()=>{const S=G.S;const credit=(mode)=>{S.wa={};S.cd={};S.effS={power:0,career:0,cash:0};S.energy=100;
   for(let i=0;i<20;i++){if(mode==='one'){S.energy=100;G.doAX('rest');}else{const av=G.axFor(S).filter(a=>!a.nav&&!G.coolLeft(a.id)&&!a.pick&&!a.ui);const a=av[i%av.length];S.energy=100;G.doAX(a.id);}}
   return S.effS.career;};
   return {one:credit('one'),mixed:credit('mixed')};});
 ok('varietyBeatsRepetition',r.mixed>r.one*1.3,r);
 r=await ev(()=>{const S=G.S;S.role='gm';S.promises=[];let made=0;for(let i=0;i<6;i++){const ps=G.AX.find(a=>a.id==='meeting').pick(S).filter(x=>/Promise/.test(x.l));if(!ps.length)break;const x=G.doAX('meeting',ps[0].k);if(x.ok)made++;}
   return {made,open:S.promises.filter(x=>!x.done).length,max:G.PROMISE_MAX};});
 ok('promiseCap',r.open<=2&&r.made<=2,r);
 r=await ev(()=>{const S=G.S;S.effS={power:0,career:250,cash:250};const g=G.objGrade();return {letter:g.letter,score:g.score,eff:g.eff,obj:g.obj};});
 ok('gradeBlendsEffort',r.eff>0&&Math.abs(r.score-(0.62*r.obj+0.38*r.eff))<0.01,r);
 console.log(JSON.stringify({res,errs:errs.slice(0,6)},null,1));await b.close();
 process.exit(errs.length||Object.values(res).some(v=>v!=='PASS')?2:0);
})().catch(e=>{console.error('TESTFAIL',e.message);process.exit(1);});
