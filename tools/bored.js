// Boredom score per career path. node tools/bored.js [dir=.] [seasons=3] [runs=6]
// Higher = more boring. 0.35*deadWeeks + 0.25*repeatedEvents + 0.20*thinChoices + 0.20*eventDrought  (all 0..1, x100)
//  deadWeek: week with no meaningful action available (excl. network/rest/side gig, excl. on cooldown) AND no event
//  repeat: share of events whose title appeared in the previous 8 weeks
//  thinChoices: 1 - min(1, avg distinct meaningful actions per week / 5)
//  eventDrought: share of weeks with no event card
const vm=require('vm'),fs=require('fs'),path=require('path');
const dir=path.resolve(process.argv[2]||'.');const SEAS=+process.argv[3]||3,RUNS=+process.argv[4]||6;
const all=['data.js','v2data.js','engine.js','cards.js','career.js','v2core.js','v2cards.js','v2life.js','v2sandbox.js','v24.js','v24money.js','v24eco.js','v241.js','v242.js'];
const files=all.filter(f=>fs.existsSync(path.join(dir,'js',f)));
function load(){const ctx={console:{log(){},error(){},warn(){}},Math,Date,JSON,setTimeout,clearTimeout,navigator:{},localStorage:{getItem:()=>null,setItem(){},removeItem(){}}};ctx.window=ctx;vm.createContext(ctx);files.forEach(f=>vm.runInContext(fs.readFileSync(path.join(dir,'js',f),'utf8'),ctx));return ctx.G;}
const G=load();
const FILL=new Set(['network','rest','sidegig','endorse','hRebel','hBoard']);
const paths=[['Owner\'s Kid 15',{role:'heir',age:15}],['Owner\'s Kid 20 (God Mode)',{role:'heir',age:20,god:true}],['Video coach',{role:'videoCoach',age:24}],['Scout',{role:'scout',age:26}],['Assistant coach',{role:'asstCoach',age:30}],['AHL coach',{role:'ahlCoach',age:34}],['Head coach',{role:'headCoach',age:42}],['AGM',{role:'agm',age:38}],['GM',{role:'gm',age:45}],['President',{role:'president',age:52}],['Owner',{role:'owner',age:55}]];
const out={};
for(const [name,cfg] of paths){let acc={dead:0,rep:0,thin:0,drought:0};for(let r=0;r<RUNS;r++){G.newGame(Object.assign({name:'Q',god:false},cfg));const S=G.S;let weeks=0,dead=0,evW=0,evs=0,rep=0,acts=0;const recent=[];
 for(let s=0;s<SEAS;s++){let g=0;while(G.S.phase!=='review'&&g++<70){const meaningful=G.axFor(G.S).filter(a=>!FILL.has(a.id)&&!(G.coolLeft&&G.coolLeft(a.id))).length;
   G.nextWeek();let q=0,had=0;while(G.S.queue.length&&q++<10){const it=G.S.queue.shift();const c=G.getCard(it);if(!c)continue;had++;const t=c.ti||c.id;if(recent.slice(-8).includes(t))rep++;recent.push(t);evs++;G.choose(it,Math.floor(G.rnd()*(c.o||[1]).length));}
   weeks++;acts+=meaningful;if(had)evW++;if(!had&&meaningful===0)dead++;
   // the bot does one meaningful thing a week
   const a=G.axFor(G.S).filter(a=>!FILL.has(a.id)&&!(G.coolLeft&&G.coolLeft(a.id)))[0];try{if(a&&G.doAX){let k;if(a.pick){const o=a.pick();if(Array.isArray(o)&&o.length){const x=o[Math.floor(G.rnd()*o.length)];k=x&&(x.k!=null?x.k:x.id);}else k='x';}if(!a.ui||k!=null)G.doAX(a.id,k);}}catch(e){}}
  G.review();G.continueSeason();let q=0;while(G.S.queue.length&&q++<20){const it=G.S.queue.shift();const c=G.getCard(it);if(c)G.choose(it,0);}}
 acc.dead+=dead/weeks;acc.rep+=evs?rep/evs:0;acc.thin+=1-Math.min(1,acts/weeks/5);acc.drought+=1-evW/weeks;}
 for(const k in acc)acc[k]/=RUNS;const score=100*(0.35*acc.dead+0.25*acc.rep+0.20*acc.thin+0.20*acc.drought);
 out[name]={score:+score.toFixed(1),dead:+(acc.dead*100).toFixed(0),repeat:+(acc.rep*100).toFixed(0),thin:+(acc.thin*100).toFixed(0),drought:+(acc.drought*100).toFixed(0)};}
console.log(JSON.stringify(out));
