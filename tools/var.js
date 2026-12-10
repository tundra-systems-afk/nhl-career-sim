// variety check: node tools/var.js <role> <runs>  -> 20 mixed vs 20 of one action
const vm=require('vm'),fs=require('fs');const files=["data.js","v2data.js","engine.js","cards.js","career.js","v2core.js","v2cards.js","v2life.js","v2sandbox.js"];
function boot(){const store={};const ctx={console,Math,Date,JSON,setTimeout,navigator:{},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=String(v),removeItem:k=>delete store[k]}};ctx.window=ctx;vm.createContext(ctx);files.forEach(f=>vm.runInContext(fs.readFileSync(__dirname+"/../js/"+f,"utf8"),ctx,{filename:f}));return ctx.G;}
const [role='videoCoach',runs='60',only='tape']=process.argv.slice(2);
function run(mode){const acc={eff:0,grade:0,n:0,tier:0,cash:[],fired:0,credit:0};
 for(let r=0;r<+runs;r++){const G=boot();G.newGame({name:'s',role,age:35});const S=()=>G.S;const c0=S().cash;
  for(let season=0;season<3;season++){let guard=0;
   while(S().phase!=='review'&&guard++<60){
    for(let k=0;k<20;k++){let av=G.axFor(S()).filter(a=>!a.nav&&!G.coolLeft(a.id));if(mode==='one')av=av.filter(a=>a.id===only);if(!av.length)break;const a=av[Math.floor(Math.random()*av.length)];let key=null;
     if(a.pick){const ps=a.pick(S());if(!ps.length)continue;key=ps[Math.floor(Math.random()*ps.length)].k;}G.doAX(a.id,key);}
    G.nextWeek();let q=0;while(S().queue.length&&q++<20){const it=S().queue.shift();const c=G.getCard(it);G.choose(it,Math.floor(Math.random()*c.o.length));}
    if(S().fired&&!S().fired.season)break;}
   if(S().fired&&!S().fired.season){acc.fired++;break;}
   acc.credit+=(S().effS||{}).career||0;const rv=G.review();acc.eff+=rv.effort?rv.effort.score:0;acc.grade+=rv.grade.score;acc.n++;
   if(rv.res==='fired'){acc.fired++;break;}
   G.continueSeason();let q=0;while(S().queue.length&&q++<20){const it=S().queue.shift();const c=G.getCard(it);G.choose(it,Math.floor(Math.random()*c.o.length));}}
  acc.tier+=G.tier();acc.cash.push(+(S().cash-c0).toFixed(3));}
 acc.cash.sort((a,b)=>a-b);const d=acc.n||1;
 return {mode:mode==='one'?'20x '+only:'20 mixed',fired:acc.fired,avgTier:+(acc.tier/+runs).toFixed(2),effortScore:+(acc.eff/d).toFixed(3),grade:+(acc.grade/d).toFixed(3),medCash:acc.cash[acc.cash.length>>1],careerCreditPerSeason:+(acc.credit/d).toFixed(1)};}
console.log(role,JSON.stringify(run('mix')));console.log(role,JSON.stringify(run('one')));
