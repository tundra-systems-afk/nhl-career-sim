// v2.4.2 authority tests: node test-v242.js
const vm=require('vm'),fs=require('fs');
const files=['data.js','v2data.js','engine.js','cards.js','career.js','v2core.js','v2cards.js','v2life.js','v2sandbox.js','v24.js','v24money.js','v24eco.js','v241.js','v242.js'];
const ctx={console,Math,Date,JSON,setTimeout,clearTimeout,navigator:{},localStorage:{getItem:()=>null,setItem(){},removeItem(){}}};ctx.window=ctx;vm.createContext(ctx);
files.forEach(f=>vm.runInContext(fs.readFileSync('js/'+f,'utf8'),ctx));const G=ctx.G;
const R={};const ok=(k,v,info)=>{R[k]=v?'PASS':'FAIL'+(info?' '+JSON.stringify(info):'');};
const free=pw=>!pw||pw==='free';
const roles=Object.keys(G.ROLES).filter(r=>r!=='heir');
function nw(role,age,god,extra){G.newGame(Object.assign({name:'Q',role,age,god:!!god},extra||{}));return G.S;}
function step(n){for(let i=0;i<n;i++){if(G.S.phase==='review')break;G.nextWeek();let q=0;while(G.S.queue.length&&q++<10){const it=G.S.queue.shift();const c=G.getCard(it);if(c)G.choose(it,0);}}}
// 1) God Mode no longer grants role powers
{const bad=[];for(const [role,age] of [['heir',14],['heir',19],['heir',22],['videoCoach',24],['scout',24],['asstCoach',30],['owner',45]]){const S=nw(role,age,true);
  const can={trade:G.canTrade(),sign:G.canSign(),roster:G.canRoster(),lines:G.canLines(),draft:G.canDraft(),scout:G.canScoutAssign()};
  const exp={trade:role==='owner'?0:0,sign:0,roster:0,lines:0};
  if(role==='heir'||role==='videoCoach'||role==='scout'||role==='asstCoach'||role==='owner'){for(const k of ['trade','sign','roster','lines'])if(can[k])bad.push([role,age,k]);}}
 ok('godModeGrantsNoPowers',!bad.length,bad);
 const S=nw('heir',19,true);S.godAuth=true;ok('godSandboxSwitchGrantsAll',G.canTrade()&&G.canSign()&&G.canLines()&&G.has('own'));}
// 2) every action has a declared power
{const miss=G.AX.filter(a=>!(a.id in G.AX_POW)).map(a=>a.id);ok('everyActionHasPowerMapping',!miss.length,miss);}
// 3) per role (and heir title) every offered action is allowed
{const bad=[];const check=(label)=>{G.axFor(G.S).forEach(a=>{const pw=G.AX_POW[a.id];if(!free(pw)&&!G.has(pw))bad.push([label,a.id,pw]);});};
 for(const role of roles){for(const god of [false,true]){const S=nw(role,Math.max(G.ROLES[role].minAge||22,28),god);step(2);check(role+(god?'+god':''));}}
 for(const age of [14,17,19,21,22,25]){for(const tl of [0,1,2,3]){const S=nw('heir',age,false);G.heirEnsure(S);S.hk.tl=tl;if(tl===3)S.hk.board=1;step(1);check(`heir${age}tl${tl}`);}}
 ok('noOfferedActionLacksPower',!bad.length,bad.slice(0,8));}
// 4) powers by role match the table; spot checks
{const t=(role,pw,exp)=>{const S=nw(role,40,false);return G.has(pw)===exp;};
 ok('videoCoachCannotBench',t('videoCoach','lines',false)&&t('videoCoach','sign',false)&&t('videoCoach','trade',false));
 ok('asstCoachCannotSignOrTrade',t('asstCoach','sign',false)&&t('asstCoach','trade',false)&&t('asstCoach','lines',false));
 ok('headCoachSetsLinesOnly',t('headCoach','lines',true)&&t('headCoach','sign',false)&&t('headCoach','trade',false));
 ok('scoutCannotRoster',t('scout','roster',false)&&t('scout','draft',true));
 ok('agmSignsButDoesNotTrade',t('agm','sign',true)&&t('agm','trade',false)&&t('agm','lines',false));
 ok('gmTradesAndSigns',t('gm','trade',true)&&t('gm','sign',true)&&t('gm','lines',false));
 ok('ownerNoRosterPowers',t('owner','trade',false)&&t('owner','sign',false)&&t('owner','roster',false)&&t('owner','own',true));}
// 5) Owner's Kid ladder: powers open rung by rung
{const S=nw('heir',20,true);G.heirEnsure(S);const P0=['lines','roster','sign','trade','market','ahl','scoutAssign'];
 ok('kidTL0ObservesOnly',P0.every(p=>!G.has(p))&&!G.has('pitch')&&G.has('observe')&&G.has('opine'));
 S.hk.tl=1;ok('kidTL1CanPitch',G.has('pitch')&&P0.every(p=>!G.has(p)));
 S.hk.tl=2;ok('kidTL2RunsDept',G.has('dept')&&G.has('scoutAssign')&&!G.has('sign')&&!G.has('trade')&&!G.has('lines'));
 S.hk.tl=2;S.hk.board=1;ok('kidBoardNoHockeyPowers',G.has('business')&&!G.has('sign')&&!G.has('trade')&&!G.has('lines')&&!G.has('roster'));}
// 6) Staff room: observer content & behaviour
{const S=nw('heir',20,true);G.heirEnsure(S);S.adv=null;const list=G.advList();
 ok('kidStaffRoomHasContent',list.length>=1,list.length);
 ok('kidStaffItemsNeverDecisions',list.every(a=>['bench','ltir','extend','swapUp','cover','talk'].includes(a.k)));
 const a0=list[0];const before={f:G.roster(S.tid).map(p=>p.form+'|'+p.ltir+'|'+p.extOK).join()};
 const r=G.obsDo(0,'pitch');ok('kidTL0CannotPitch',r.ok===0&&/not in a position|Assistant/i.test(r.m),r);
 ok('kidTL0PitchChangesNothing',G.roster(S.tid).map(p=>p.form+'|'+p.ltir+'|'+p.extOK).join()===before.f);
 const l1=G.advList();const rl=G.obsDo(0,'learn');ok('learnAddsTrustAndKnowledge',rl.ok===1&&S.inf.known[l1[0].who]&&S.inf.trust[l1[0].who]>0,rl);
 const ro=G.obsDo(0,'opine');ok('opineGivesInfluence',ro.ok===1&&S.inf.v>0,ro);
 ok('kidNeverOffersAcceptDismissDecisions',!/Accept/.test(JSON.stringify(G.advList().map(a=>a.t))));
 // pitching once he has the title
 S.hk.tl=1;S.adv=null;G.advList();let adopted=0,tries=0;for(let i=0;i<60;i++){nw('heir',20,false);const s=G.S;G.heirEnsure(s);s.hk.tl=1;s.inf.v=40;s.adv=null;const L=G.advList();const idx=L.findIndex(x=>x.k!=='talk');if(idx<0)continue;tries++;const rr=G.obsDo(idx,'pitch');if(s.inf.adopted)adopted++;}
 ok('pitchSometimesWorksSometimesNot',tries>10&&adopted>0&&adopted<tries,{tries,adopted});
 const s2=nw('heir',20,false);G.heirEnsure(s2);s2.hk.tl=1;s2.adv=null;const o1=G.heirPitchOdds({who:'ac',q:60});s2.inf.trust.ac=80;s2.inf.v=60;ok('trustRaisesPitchOdds',G.heirPitchOdds({who:'ac',q:60})>o1);}
// 7) title promotion
{const S=nw('heir',19,false);G.heirEnsure(S);S.hk.fo=3;S.inf.v=25;G.heirTitleCheck();ok('promotesToAssistantToGM',S.hk.tl===1&&G.heirTitle().t==='Assistant to the GM');
 S.age=22;S.hk.fo=6;S.inf.v=50;S.m.owner=60;G.heirTitleCheck();ok('promotesToDirector',S.hk.tl===2);
 const S2=nw('heir',19,false);G.heirEnsure(S2);G.heirTitleCheck();ok('noPromotionWithoutWork',S2.hk.tl===0);}
// 8) card gating: no decision acts offered to roles without that power
{const bad=[];for(const role of roles.concat(['heir'])){const S=nw(role,role==='heir'?20:34,false);for(const c of G.DECK){if(!G.eligible(c))continue;(c.o||[]).forEach(o=>{const a=o[1]&&o[1].act;const pw=a&&G.ACT_POW[a];if(pw&&!free(pw)&&!G.hasAny(pw))bad.push([role,c.id,a]);});}}
 ok('noEligibleCardOffersUnpoweredDecision',!bad.length,bad.slice(0,6));}
// 9) ongoing play: each role plays 2 seasons; advisor lists contain only powered kinds; no exceptions
{const bad=[];for(const role of roles.concat(['heir'])){const S=nw(role,role==='heir'?19:34,false);let g=0;for(let s=0;s<2;s++){let w=0;while(G.S.phase!=='review'&&w++<60){G.nextWeek();let q=0;while(G.S.queue.length&&q++<10){const it=G.S.queue.shift();const c=G.getCard(it);if(c)G.choose(it,0);}
   if(role!=='heir')G.advList().forEach(a=>{const pw=G.ADV_POW[a.k];if(!pw)bad.push([role,'unmapped',a.k]);else if(!free(pw)&&!G.hasAny(pw))bad.push([role,a.k]);});}
   G.review();G.continueSeason();}}
 ok('advisorsOnlyPoweredKinds',!bad.length,bad.slice(0,6));}
// 10) authority text shown
{ok('everyHeirTitleHasAuthText',G.HEIR_TITLES.every(t=>t.t&&t.auth));ok('requirementsListed',[1,2,3].every(t=>G.heirReq(t).length>=2));}
// 11) next generation
{const S=nw('owner',60,false);S.love.kids=[{n:'Sam',age:23,int:'none'}];S.ngDone=0;G.nextGenCheck();const q=S.queue.find(x=>x.dyn&&x.dyn.ti==='NEXT GENERATION');ok('heirWalksAway',!!q&&/(don't|doesn't) want to run/.test(q.dyn.tx)&&q.dyn.o.length===3);
 const S2=nw('owner',60,false);S2.love.kids=[{n:'Alex',age:24,int:'team'}];const msg=G.playAsNext('Alex');ok('nextGenPlaysAsHeir',G.S.role==='heir'&&G.S.name==='Alex'&&G.S.gen===2&&G.heirTL()===1&&!G.has('trade')&&/Alex/.test(msg),{role:G.S.role});}
console.log(JSON.stringify(R,null,1));process.exit(Object.values(R).some(v=>v!=='PASS')?1:0);
