// v2.4.1 headless tests: node test-v241.js
const vm=require('vm'),fs=require('fs');
const files=['data.js','v2data.js','engine.js','cards.js','career.js','v2core.js','v2cards.js','v2life.js','v2sandbox.js','v24.js','v24money.js','v24eco.js','v241.js','v242.js'];
function load(){const ctx={console,Math,Date,JSON,setTimeout,clearTimeout,navigator:{},localStorage:{getItem:()=>null,setItem(){},removeItem(){}}};ctx.window=ctx;vm.createContext(ctx);files.forEach(f=>vm.runInContext(fs.readFileSync('js/'+f,'utf8'),ctx));return ctx.G;}
const G=load();const R={};const ok=(k,v,info)=>{R[k]=v?'PASS':'FAIL'+(info?' '+JSON.stringify(info):'');};
const BAD=/\b(bar|bars|flirt\w*|nightlife|beer|wine|cocktail\w*|drinks?|girlfriend|boyfriend|romantic\w*|dating|date night|kiss\w*|hook ?up)\b/i;
function play(role,age,seasons,fn){G.newGame({name:'Q',role,age,god:false});
  for(let s=0;s<seasons;s++){let g=0;while(G.S.phase!=='review'&&g++<60){G.nextWeek();let q=0;while(G.S.queue.length&&q++<20){const it=G.S.queue.shift();const c=G.getCard(it);if(!c)continue;fn&&fn(c,G.S);G.choose(it,Math.floor(Math.random()*c.o.length));}}
   G.review();G.continueSeason();let q=0;while(G.S.queue.length&&q++<20){const it=G.S.queue.shift();const c=G.getCard(it);if(c){fn&&fn(c,G.S);G.choose(it,0);}}}}
// 1) love actions blocked at 14..17
{let blocked=true,bad=[];for(const age of [14,15,16,17]){G.newGame({name:'Q',role:'heir',age,god:false});for(const k of ['bar','friends','app','askout','swipe']){const r=G.loveAct(k);if(!r||r.ok){blocked=false;bad.push([age,k,r]);}}
  if(G.meet('bar')){blocked=false;bad.push([age,'meet']);}}
 ok('minorsLoveActsBlocked',blocked,bad);}
// 2) 18-20: bar + app blocked
{let b=true,bad=[];for(const age of [18,19,20]){G.newGame({name:'Q',role:'scout',age,god:false});for(const k of ['bar','app']){const r=G.loveAct(k);if(!r||r.ok){b=false;bad.push([age,k]);}}}ok('under21BarAppBlocked',b,bad);}
// 3) random play age 14..17: no partner, no romance/bar text
{let hits=[],partner=false;for(let r=0;r<12;r++){play('heir',14,4,(c,S)=>{if(S.age<18){const txt=[c.ti,c.tx].concat((c.o||[]).map(o=>o[0])).join(' | ');if(BAD.test(txt))hits.push([S.age,c.ti,txt.match(BAD)[0]]);if(G.ROMANCE_CARDS.includes(c.id))hits.push([S.age,'romanceCard',c.id]);}if(S.age<18&&(S.contacts||[]).some(x=>x.k==='partner'))partner=true;});}
 ok('minorsNoRomanceTextOrCards',hits.length===0,hits.slice(0,5));ok('minorsNeverHavePartner',!partner);}
// 4) free time labels for minors
{G.newGame({name:'Q',role:'heir',age:15,god:false});const v=G.freeView().map(f=>f.t).join('|');ok('minorsFreeTimeNoBar',!/bar|night out|drink/i.test(v),v);}
// 5) Network for minors: description
{G.newGame({name:'Q',role:'heir',age:15,god:false});const n=G.AX.find(a=>a.id==='network');ok('networkNoMeetSomeoneUnder18',!/meet someone/i.test(n.d),n.d);}
// 6) adult match ages sensible (21+, half-plus-seven)
{let b=true,bad=[];for(const age of [21,25,30,40,55]){G.newGame({name:'Q',role:'scout',age,god:false});for(let i=0;i<60;i++){const p=G.mkPerson?G.mkPerson():null;if(!p)continue;const lo=Math.max(21,Math.floor(age/2+7));if(p.age<lo||p.age>(age-7)*2){b=false;bad.push([age,p.age]);}}}ok('adultMatchesInRange',b,bad.slice(0,5));}
// 7) heirs: no press/investors/pitchOwner before the stage allows
{G.newGame({name:'Q',role:'heir',age:14,god:false});const ids=G.axFor(G.S).map(a=>a.id);ok('kidNoAdultActions',!['press','investors','pitchOwner','endorse'].some(x=>ids.includes(x)),ids);ok('kidHasGoalActions',['hStudy','hShadow','hIntern','hDinner'].every(x=>ids.includes(x)),ids);}
// 8) grammar
{const t={city:'X',nick:'Notes'},t2={city:'Y',nick:'Prairie Fire'};ok('grammarPlural',G.theNick(t)==='the Notes'&&G.vb(t,'does','do')==='do');ok('grammarSingular',G.vb(t2,'is','are')==='is');}
// 9) cash never negative for heir / video coach / scout (random play, 2 seasons)
{let mn=1;for(const role of ['heir','videoCoach','scout']){for(let r=0;r<4;r++){play(role,role==='heir'?14:30,2,()=>{mn=Math.min(mn,G.S.cash);});mn=Math.min(mn,G.S.cash);}}ok('entryRolesStayCashPositive',mn>=-0.0005,mn);}
// 10) quit with nothing, sibling opt-out
{G.newGame({name:'Q',role:'scout',age:30,god:false});const c0=G.S.cash;const r=G.quitJob();for(let i=0;i<3;i++){G.nextWeek();G.S.queue.length=0;}ok('quitStopsIncome',r.ok&&G.incomeInfo().wk===0&&G.S.cash<=c0);
 G.newGame({name:'Q',role:'heir',age:20,god:false});G.famEnsure(G.S);G.S.fam.sibs=[{n:'Maya',age:17,rel:60,interest:'none',stake:0,out:true}];G.sibSell(G.S.fam.sibs[0]);G.S.cash=50;const before=G.S.stake.pct;const m=G.ACT.sibBuy({n:'Maya',pct:5,cost:1});ok('siblingShareSale',G.S.stake.pct>before&&/Bought/.test(m),m);}
// 11) mix drifts inside clamps
{G.newGame({name:'Q',role:'gm',age:40,god:false});let b=true;for(let i=0;i<60;i++){const m=G.driftMix();if(m.good<48||m.good>62.5||m.setback<8||m.setback>18.5||m.small<26||m.small>38.5)b=false;}ok('mixWithinClamps',b,G.S.mix);}
// 12) pay: every career pays something (except quit/disowned/sabbatical)
{let b=true,bad=[];for(const role of Object.keys(G.ROLES)){G.newGame({name:'Q',role,age:role==='heir'?14:35,god:false});const i=G.incomeInfo();if(!(i.yr>0)&&role!=='owner'){b=false;bad.push(role);}}ok('everyCareerHasIncome',b,bad);}
console.log(JSON.stringify(R,null,1));process.exit(Object.values(R).some(v=>v!=='PASS')?1:0);
