// Headless engine sim (no browser). Usage: node tools/sim.js <role> <runs> <seasons> [age]
const vm=require('vm'),fs=require('fs'),path=require('path');
const files=['data.js','v2data.js','engine.js','cards.js','career.js','v2core.js','v2cards.js','v2life.js','v2sandbox.js','v24.js','v24money.js','v24eco.js','v241.js','v242.js'];
function boot(){const store={};const ctx={console,Math,Date,JSON,setTimeout,clearTimeout,navigator:{},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=String(v),removeItem:k=>delete store[k]}};ctx.window=ctx;vm.createContext(ctx);
  files.forEach(f=>vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js',f),'utf8'),ctx,{filename:f}));return ctx;}
const [role='gm',runs='20',seasons='1',age='40',acts='6']=process.argv.slice(2);const ACTS=+acts;
const out={role,runs:+runs,fired:0,firedMid:0,promoted:0,kept:0,notice:0,errors:[],cashGrowth:[],grades:{},owner:0,apUsed:0,cards:0,weeks:0,married:0,tierSum:0,top:0,firstPromo:[],neverPromo:0,maxTier:0,gsSum:0,dating:0,maxStress:0,eff:{power:0,career:0,cashB:0},revN:0};
for(let r=0;r<+runs;r++){const w=boot();const G=w.G;
 try{G.newGame({name:'Sim',role,age:+age,god:false});const S=()=>G.S;let s0=G.S.cash;
  let fp=0;
  for(let season=0;season<+seasons;season++){let guard=0;
   while(S().phase!=='review'&&guard++<60){
     // actions
     for(let k=0;k<ACTS;k++){const av=G.axFor(S()).filter(a=>!a.nav&&!G.coolLeft(a.id));if(!av.length)break;const a=av[Math.floor(Math.random()*av.length)];let key=null;
       if(a.pick){const ps=a.pick(S());if(!ps.length)continue;key=ps[Math.floor(Math.random()*ps.length)].k;}else if(a.ui==='tickets')key=(G.tixRef()*(0.9+Math.random()*0.3))+'|1';else if(a.ui==='budget')key='25|25|25|25|12';
       const res=G.doAX(a.id,key);if(res.ok){out.apUsed++;}
       if(res.ui==='nego'){const n=S().nego;if(n){for(let i=0;i<4&&S().nego;i++){const rr=G.negoOffer({sal:n.ask*(0.92+Math.random()*0.15),yrs:n.yrs,bonus:0});if(rr.res==='bluff')G.negoBluff(Math.random()<.5);if(rr.res==='cap')break;}S().nego=null;}}
       if(res.ui==='calls'&&S().calls&&S().calls.offers.length&&Math.random()<0.3)G.swapDo(0);}
     if(S().love.status==='single'&&Math.random()<0.3){G.loveAct('bar');if(S().love.cand)G.loveAct('askout');}
     else if(G.partner()){G.loveAct('date',['dinner','movie','talk','game'][Math.floor(Math.random()*4)]);['movein','propose','wed','baby'].forEach(k=>G.loveAct(k));}
     if(Math.random()<0.2){const m=S().players.filter(p=>p.tm!==S().tid&&typeof p.tm==='number');G.buy(m[Math.floor(Math.random()*m.length)].id,false);}
     G.nextWeek();out.weeks++;out.maxStress=Math.max(out.maxStress,S().stress);
     let q=0;while(S().queue.length&&q++<20){const it=S().queue.shift();const c=G.getCard(it);G.choose(it,Math.floor(Math.random()*c.o.length));out.cards++;}
     if(S().fired&&!S().fired.season){out.firedMid++;break;}
   }
   if(S().fired&&!S().fired.season){out.fired++;(out.why=out.why||[]).push(String(S().fired.reason).slice(0,40));break;}
   const rv=G.review();out[rv.res]++;if(rv.res==='promoted'&&!fp){fp=season+1;}if(rv.effort){out.revN++;for(const k in out.eff)out.eff[k]+=rv.effort[k];}out.grades[rv.grade.letter]=(out.grades[rv.grade.letter]||0)+1;out.gsum=(out.gsum||0)+rv.grade.score;(out.glist=out.glist||[]).push(rv.grade.score);out.osum=(out.osum||0)+rv.grade.obj;out.esum=(out.esum||0)+(rv.grade.eff||0);out.gN=(out.gN||0)+1;if(S().notice)out.notice++;
   if(rv.res==='fired'){out.fired++;(out.why=out.why||[]).push('review:'+rv.grade.letter);break;}
   G.continueSeason();let q=0;while(S().queue.length&&q++<20){const it=S().queue.shift();const c=G.getCard(it);G.choose(it,Math.floor(Math.random()*c.o.length));}
  }
  out.tierSum+=G.tier();if(fp)out.firstPromo.push(fp);else out.neverPromo++;out.top=Math.max(out.top,G.tier());(out.nw=out.nw||[]).push(G.netWorth());out.cashGrowth.push(+(G.S.cash-s0).toFixed(3));if(G.S.role==='owner')out.owner++;if(G.S.love.status==='married')out.married++;if(G.S.love.status!=='single')out.dating++;
 }catch(e){out.errors.push(e.stack.split('\n').slice(0,4).join(' | '));}
}
out.cashGrowth=out.cashGrowth.sort((a,b)=>a-b);out.medCash=out.cashGrowth[Math.floor(out.cashGrowth.length/2)];delete out.cashGrowth;
out.cardsPerWeek=+(out.cards/Math.max(1,out.weeks)).toFixed(2);out.apPerWeek=+(out.apUsed/Math.max(1,out.weeks)).toFixed(2);
out.avgObj=+(out.osum/Math.max(1,out.gN)).toFixed(3);out.avgEff=+(out.esum/Math.max(1,out.gN)).toFixed(3);out.glist=(out.glist||[]).sort((a,b)=>a-b);out.medGrade=+(out.glist[out.glist.length>>1]||0).toFixed(3);out.avgGrade=+(out.gsum/Math.max(1,out.gN)).toFixed(3);out.firstPromoAvg=out.firstPromo.length?+(out.firstPromo.reduce((a,b)=>a+b,0)/out.firstPromo.length).toFixed(2):null;out.avgTier=+(out.tierSum/Math.max(1,+runs)).toFixed(2);;(out.nw=out.nw||[]).sort((a,b)=>a-b);out.medNW=out.nw[Math.floor(out.nw.length/2)];delete out.nw;console.log(JSON.stringify(out));
