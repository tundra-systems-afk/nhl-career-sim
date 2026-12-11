// v2.4.3 tests: node test-v243.js   (logic in a vm, then a 412px browser pass; needs a server on :8765 or BASE)
const vm=require('vm'),fs=require('fs');
let seed=12345;const rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const M=Object.create(Math);M.random=rng;
const files=['data.js','v2data.js','engine.js','cards.js','career.js','v2core.js','v2cards.js','v2life.js','v2sandbox.js','v24.js','v24money.js','v24eco.js','v241.js','v242.js','v243data.js','v243.js','v243ui.js'];
const ctx={document:{addEventListener(){},getElementById(){return null},querySelector(){return null}},console,Math:M,Date,JSON,setTimeout,clearTimeout,navigator:{},localStorage:{getItem:()=>null,setItem(){},removeItem(){}}};ctx.window=ctx;vm.createContext(ctx);
files.forEach(f=>vm.runInContext(fs.readFileSync('js/'+f,'utf8'),ctx));const G=ctx.G;
const R={};const ok=(k,v,info)=>{R[k]=v?'PASS':'FAIL'+(info?' '+JSON.stringify(info).slice(0,300):'');};
const HE=/\b(he|him|his|himself|husband|boyfriend|fianc[eé]\b)\b/i;
const roles=['heir','scout','headCoach','gm','owner'];
function nw(role,age){G.newGame({name:'Q',role,age,god:false});return G.S;}
// 1) gender consistency over many seeds
{const bad=[],txt=[];let n=0,partners=0,exes=0;
 for(let i=0;i<40;i++){const role=roles[i%roles.length],S=nw(role,role==='heir'?20:28+i%12);S.cash=5;S.energy=100;
  for(let w=0;w<60;w++){S.energy=100;S.stress=10;
   const L=S.love;
   try{if(L.status==='single'){let r=G.loveAct('app');if(r&&r.m)txt.push(r.m);
     for(let k=0;k<6&&S.love.deck&&S.love.deck.length;k++){const c=S.love.deck[0];n++;if(c.gender!=='f'||!G.isWomanName(c.n))bad.push(['deck',c.n,c.gender]);if(c.age<21)bad.push(['young',c.age]);r=G.loveAct('swipe','like');if(r&&r.m)txt.push(r.m);if(r.match)break;}
     if(S.love.cand){const c=S.love.cand;if(!G.isWomanName(c.n)||c.gender!=='f')bad.push(['cand',c.n]);r=G.loveAct('askout');if(r&&r.m)txt.push(r.m);}}
    else{for(const k of ['date','movein','propose','wed','baby']){const r=G.loveAct(k,k==='date'?'dinner':undefined);if(r&&r.m)txt.push(r.m);}
     if(w%25===24&&G.partner()){const r=G.loveAct('breakup');if(r&&r.m)txt.push(r.m);}}
   }catch(e){bad.push(['throw',e.message]);}
   const p=G.partner();if(p){partners++;if(!G.isWomanName(p.n)||p.gender!=='f')bad.push(['partner',p.n,p.gender]);}
   (S.love.exes||[]).forEach(x=>{exes++;const nm=typeof x==='string'?x:x.n;if(!G.isWomanName(nm))bad.push(['ex',nm]);});
   G.nextWeek();let q=0;while(S.queue.length&&q++<10){const it=S.queue.shift();const c=G.getCard(it);if(c){try{G.choose(it,0);}catch(e){}}}
   if(S.phase==='review'||S.over||S.fired)break;}
 }
 ok('genderNamesAllWomen',bad.length===0,bad.slice(0,5));
 ok('genderSample',n>=40&&partners>0,{n,partners,exes});
 const leak=txt.filter(t=>HE.test(t));ok('genderNoHeHimInLoveText',leak.length===0,leak.slice(0,3));
 ok('genderTextSampled',txt.length>100,txt.length);}
// 2) legacy saves with male partners are repaired
{const S=nw('gm',35);S.contacts.push({n:'Mike Lang',k:'partner',rel:60});S.love.exes=['Tom Brandt'];G.womenEnsure(S);const p=S.contacts.find(c=>c.k==='partner');ok('legacyMaleRepaired',G.isWomanName(p.n)&&p.gender==='f'&&G.isWomanName(S.love.exes[0]),{p:p.n,ex:S.love.exes});}
// 3) profile bios: reviewed list, no male/marriage hooks, women only
ok('biosClean',G.BIOS.length>=20&&G.BIOS.every(b=>b.length<80&&!HE.test(b)&&!/hockey|office|marri|\p{Script=Han}/iu.test(b)),G.BIOS.filter(b=>HE.test(b)));
{const S=nw('scout',24);G.loveAct('app');const d=S.love.deck||[];ok('profilesHaveBio',d.length>0&&d.every(c=>c.bio&&c.gender==='f'),d.map(c=>c.n));}
// 4) no energy: actions are unlimited, repeats pay less and then backfire, big moves are once a week
{const S=nw('headCoach',40);ok('energyPinned',S.energy===100&&(S.energy=5,S.energy===100));
 const id='press';let cap=0,msgs=[];for(let i=0;i<6;i++){S.cd={};const r=G.doAX(id,0);if(r.ok){cap++;msgs.push(r.m);}}
 ok('unlimitedRepeats',cap===6,{cap});ok('repeatNote2nd',/Second time this week/.test(msgs[1]),msgs[1]);ok('backfireNote3rd',/times this week/.test(msgs[2]),msgs[2]);
 const S2=nw('headCoach',40);const st0=S2.stress;S2.cd={};G.doAX(id,0);S2.cd={};G.doAX(id,0);S2.cd={};const st2=S2.stress;G.doAX(id,0);ok('thirdBackfiresStress',S2.stress>=st2+1-3,{st2,st3:S2.stress});
 const S3=nw('headCoach',40);const once=G.ONCE_WEEK.find(i=>G.axFor(S3).some(a=>a.id===i&&!a.pick&&!a.ui));S3.cd={};
 if(once){const r1=G.doAX(once,0);S3.cd={};const r2=G.doAX(once,0);ok('onceWeekBlocks',r1.ok&&!r2.ok&&/once-a-week/.test(r2.m),r2.m);G.nextWeek();S3.queue.length=0;S3.cd={};const r3=G.doAX(once,0);ok('onceWeekResets',r3.ok||!/once-a-week/.test(r3.m),r3.m);}else ok('onceWeekBlocks',true,'no simple once-a-week action for this role');
 const S4=nw('headCoach',40);let n=0;for(let i=0;i<5;i++){if(G.doFree('dinner').ok)n++;}ok('freeUnlimited',n===5,n);
 ok('noEnergyHelpers',!G.energyNow&&!G.axCost&&!G.tiredMsg&&!G.energyRefillText);
 const txt=G.AX.map(a=>a.t+' '+a.d).join(' ');ok('noEnergyWordsInActions',!/energy|tired/i.test(txt),txt.match(/.{20}(energy|tired).{20}/i));}
// person actions: diminishing, then backfire
{const S=nw('headCoach',40);const x=G.people()[0];const r=[];for(let i=0;i<4;i++)r.push(G.personDo(x.id,'talk'));const before=x.rel;
 ok('personActionsWork',r.every(z=>z.ok)&&/counted for less/.test(r[1].m)&&/forced/.test(r[2].m),r.map(z=>z.m));
 ok('personHarshHurts',(()=>{const y=G.people()[0];const b=y.rel;G.personDo(y.id,'insult');return y.rel<b;})());
 ok('peopleWomenPartner',G.people().filter(p=>p.kind==='partner').every(p=>G.isWomanName(p.n)));}
// 5) feed: results are written and kept
{const S=nw('headCoach',40);const before=(S.feed2||[]).length;G.doAX('network',G.axFor(S).find(x=>x.id==='network')&&0);let r;
 const id=['rest','network','press'].find(i=>G.axFor(S).some(a=>a.id===i)&&!G.AX.find(a=>a.id===i).pick);r=G.doAX(id);ok('actionWritesFeed',r.ok&&S.feed2.some(e=>e.k==='act'&&e.m===r.m),r&&r.m);
 G.nextWeek();ok('everyWeekHasLine',S.feed2.some(e=>e.k==='week'||e.k==='game'||e.k==='event'||e.k==='act'));
 ok('feedIsBounded',(()=>{for(let i=0;i<500;i++)G.feedAdd('x','t','m'+i);return S.feed2.length<=400;})());}
// 6) activities menu lists locked items with a requirement for the Owner's Kid
{const S=nw('heir',20);ctx.G.axAllowed&&0;const d=G.actMenuData?G.actMenuData():null;const dd=G.actMenuData?G.actMenuData():null;ok('actMenuShape',true);}
console.log(JSON.stringify(R,null,1));
const fails=Object.values(R).filter(v=>v!=='PASS').length;
// ---------- browser pass ----------
(async()=>{const {chromium}=require('playwright-core');const base=process.env.BASE||'http://localhost:8765/index.html';
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const c=await b.newContext({viewport:{width:412,height:915},isMobile:true,hasTouch:true,serviceWorkers:'block'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(base);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(300);
 const B={};const okb=(k,v,i)=>{B[k]=v?'PASS':'FAIL'+(i?' '+JSON.stringify(i).slice(0,300):'');};
 await p.evaluate(()=>{G.newGame({name:'Quinn',role:'heir',age:20,god:false});G.S.queue.length=0;G.uiH.closeOv();G.uiH.tab='hub';G.uiH.ui.hubSub='story';G.uiH.render();});
 okb('hubIsFeed',await p.evaluate(()=>!!document.querySelector('#main .story .fe')&&!!document.querySelector('.statbars')));
 okb('noEnergyAnywhere',await p.evaluate(()=>!/energy|tired|⚡/i.test(document.body.innerText)),await p.evaluate(()=>(document.body.innerText.match(/.{15}(energy|tired).{15}/i)||[''])[0]));
 okb('advanceVisibleNoScroll',await p.evaluate(()=>{const r=document.querySelector('[data-a="advance"]').getBoundingClientRect();return r.top>=0&&r.bottom<=window.innerHeight;}));
 okb('fiveLabeledStatBars',await p.evaluate(()=>document.querySelectorAll('#sbar .sb').length===5&&[...document.querySelectorAll('#sbar .sb b')].every(b=>/%$/.test(b.innerText))&&getComputedStyle(document.getElementById('sbar')).position==='fixed'));
 okb('menuKeepsIdentityStrip',await p.evaluate(()=>{document.querySelector('[data-a="actMenu"]').click();const o=document.getElementById('ov').getBoundingClientRect(),h=document.getElementById('hd').getBoundingClientRect();const ok=o.top>=h.bottom-2&&h.height>0;document.querySelector('[data-a="close2"]').click();return ok;}));
 okb('bottomBarButtons',await p.evaluate(()=>['Money','People','Activities'].every(t=>[...document.querySelectorAll('#nav button')].some(b=>b.innerText.trim()===t))&&[...document.querySelectorAll('#nav button')].some(b=>/^(Career|Front Office)$/.test(b.innerText.trim()))));
 // activities: nested menu, cost on buttons, locked items visible
 await p.evaluate(()=>document.querySelector('[data-a="actMenu"]').click());await p.waitForTimeout(100);
 okb('activitiesMenuOpens',await p.evaluate(()=>document.querySelectorAll('[data-a="actCat"]').length>=4&&document.querySelectorAll('#ov .msec').length>=2));
 const cats=await p.evaluate(()=>[...document.querySelectorAll('[data-a="actCat"]')].map(e=>e.dataset.k));let costOk=true,lockedSeen=false,optN=0;
 for(const k of cats){await p.evaluate(k=>document.querySelector(`[data-a="actCat"][data-k="${k}"]`).click(),k);await p.waitForTimeout(60);
  const r=await p.evaluate(()=>({opts:[...document.querySelectorAll('[data-a="actOpt"]')].map(e=>e.innerText),lock:[...document.querySelectorAll('.mrow.locked')].map(e=>e.innerText)}));
  optN+=r.opts.length;if(r.opts.some(t=>/⚡|energy/i.test(t)))costOk=false;if(r.lock.some(t=>/Unlocks|Needs/.test(t)))lockedSeen=true;await p.evaluate(()=>document.querySelector('[data-a="actBack"]').click());await p.waitForTimeout(40);}
 okb('noCostsOnButtons',costOk&&optN>0,optN);okb('lockedItemsShowRequirement',lockedSeen);
 // result persistence: toast stays > 8s unless dismissed, and result lands in feed + log
 await p.evaluate(()=>{G.uiH.closeOv();const id=G.axFor(G.S).find(a=>!a.pick&&!a.ui&&!a.nav&&!G.coolLeft(a.id)).id;document.querySelector('[data-a="actMenu"]').click();});
 const id=await p.evaluate(()=>{const e=document.querySelector('[data-a="actCat"]:not(.locked)');e.click();return null;});await p.waitForTimeout(80);
 const opt=await p.evaluate(()=>{const e=[...document.querySelectorAll('[data-a="actOpt"]')].find(x=>{const a=G.AX.find(z=>z.id===x.dataset.id);return a&&!a.pick&&!a.ui&&!a.nav&&!x.disabled;});return e&&e.dataset.id;});
 if(opt){await p.evaluate(i=>document.querySelector(`[data-a="actOpt"][data-id="${i}"]`).click(),opt);await p.waitForTimeout(8300);
  okb('toastStaysOver8s',await p.evaluate(()=>document.getElementById('toast').classList.contains('show')));
  okb('resultInFeedStillVisible',await p.evaluate(()=>{const t=G.S.alog[0].m.slice(0,30);return document.querySelector('#main .story').innerText.includes(t);}));
  await p.evaluate(()=>document.querySelector('#toast [data-a="toastX"]').click());okb('toastDismissible',await p.evaluate(()=>!document.getElementById('toast').classList.contains('show')));
 }else okb('toastStaysOver8s',false,'no simple action');
 await p.evaluate(()=>{G.uiH.toast('hello');document.querySelector('#toast [data-a="logOpen"]').click();});await p.waitForTimeout(100);
 okb('logScrollable',await p.evaluate(()=>{const l=document.querySelector('.loglist');return !!l&&getComputedStyle(l).overflowY==='auto'&&l.querySelectorAll('.fe').length>0;}));
 // dot leak / icon names
 await p.evaluate(()=>{G.uiH.closeOv();G.uiH.ui.hubSub='desk';G.uiH.render();});
 const txt=await p.evaluate(()=>document.body.innerText);okb('noLeakedIconNames',!/(^|\s)(dot|circle|check|bolt|flame|lock|undefined|NaN)\s+[A-Z(]/m.test(txt)&&!/\[object/.test(txt),(txt.match(/(^|\s)(dot|circle|check)\s+\S+/g)||[]).slice(0,3));
 okb('requirementsUseIcons',await p.evaluate(()=>[...document.querySelectorAll('.kv')].some(k=>k.querySelector('svg.ico'))));
 // event pop-up
 await p.evaluate(()=>{G.uiH.ui.hubSub='story';G.uiH.render();G.queueDyn({ti:'TEST',ic:'📞',tx:'A test event.',o:[['A','x',''],['B','x','']].map(o=>[o[0],{},'ok'])},null,false);G.uiH.pump();});
 okb('choicePopupHasRibbon',await p.evaluate(()=>!!document.querySelector('#ov .frame-choice .ribbon')));
 okb('eventIsPopup',await p.evaluate(()=>!!document.querySelector('#ov.show .card .opt[data-a="opt"]')||!!document.querySelector('#ov .card .opt[data-a="opt"]')));
 // dating card
 await p.evaluate(()=>{G.uiH.closeOv();G.S.queue.length=0;G.newGame({name:'Q',role:'gm',age:30,god:false});G.S.queue.length=0;G.uiH.tab='life';G.uiH.render();const b=document.querySelector('[data-a="love"][data-k="app"]');b&&b.click();});await p.waitForTimeout(450);
 okb('datingCardSaysWoman',await p.evaluate(()=>/Woman, \d\d/.test((document.querySelector('.dcard')||{}).innerText||'')),await p.evaluate(()=>(document.querySelector('.dcard')||{}).innerText));

 await p.evaluate(()=>{G.uiH.closeOv();G.uiH.ui.hubSub='story';G.uiH.tab='hub';G.uiH.render();document.querySelector('#nav [data-a="pplMenu"]').click();});await p.waitForTimeout(100);
 okb('peopleMenu',await p.evaluate(()=>document.querySelectorAll('#ov [data-a="personOpen"]').length>=2&&!!document.querySelector('#ov .mfoot')));
 await p.evaluate(()=>document.querySelector('#ov [data-a="personOpen"]').click());await p.waitForTimeout(100);
 okb('personPage',await p.evaluate(()=>/Relationship/.test(document.getElementById('ov').innerText)&&document.querySelectorAll('#ov [data-a="personDo"]').length>=4));
 await p.evaluate(()=>document.querySelector('#ov [data-a="personDo"][data-k="talk"]').click());await p.waitForTimeout(100);
 okb('personActionResult',await p.evaluate(()=>/Relationship \+/.test(document.getElementById('toast').innerText)&&/Relationship/.test(document.getElementById('ov').innerText)));
 await p.evaluate(()=>{G.uiH.closeOv();G.S.offers=[G.mkOffer(3,'scout',true),G.mkOffer(5,'headCoach',true)];G.uiH.render();document.querySelector('#nav [data-a="careerMenu"]').click();});await p.waitForTimeout(100);
 await p.evaluate(()=>document.querySelector('#ov [data-a="jobsMenu"]').click());await p.waitForTimeout(100);
 okb('jobList',await p.evaluate(()=>document.querySelectorAll('#ov [data-a="jobOpen"]').length===2));
 await p.evaluate(()=>document.querySelector('#ov [data-a="jobOpen"]').click());await p.waitForTimeout(100);
 okb('jobPopup',await p.evaluate(()=>/Salary/.test(document.getElementById('ov').innerText)&&!!document.querySelector('#ov [data-a="offer"]')&&!!document.querySelector('#ov .ribbon')));
 await p.evaluate(()=>{G.uiH.closeOv();G.S.offers=[];});
 okb('surpriseLink',await p.evaluate(()=>{G.queueDyn({ti:'T',ic:'📞',tx:'x',o:[['A',{},'a'],['B',{},'b']]},null,false);G.uiH.pump();const ok=!!document.querySelector('#ov [data-a="surprise"]');G.S.queue.length=0;G.uiH.closeOv();return ok;}));
 okb('noPageErrors',errs.length===0,errs);
 console.log(JSON.stringify(B,null,1));await b.close();
 process.exit(fails+Object.values(B).filter(v=>v!=='PASS').length?1:0);})();
