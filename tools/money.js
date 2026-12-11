// Money balance: node tools/money.js <role> <runs> <seasons>
const vm=require('vm'),fs=require('fs'),path=require('path');
const files=['data.js','v2data.js','engine.js','cards.js','career.js','v2core.js','v2cards.js','v2life.js','v2sandbox.js','v24.js','v24money.js','v24eco.js','v241.js','v242.js'];
function boot(){const store={};const ctx={console,Math,Date,JSON,setTimeout,clearTimeout,navigator:{},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=String(v),removeItem:k=>delete store[k]}};ctx.window=ctx;vm.createContext(ctx);
  files.forEach(f=>vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js',f),'utf8'),ctx,{filename:f}));return ctx;}
const [role='gm',runs='30',seasons='3']=process.argv.slice(2);
const strat={
 none:G=>{},
 save:G=>{if(G.S.cash>0.01)G.saveTo('sav',G.S.cash-0.01);},
 index:G=>{if(G.S.cash>0.01)G.trade('s','IDX',G.qtyFor('IDX',G.S.cash-0.01));},
 stocks:G=>{if(G.S.cash>0.01){const L=G.STOCKS.filter(x=>x.s!=='IDX');const x=L[Math.floor(Math.random()*L.length)];G.trade('s',x.s,G.qtyFor(x.s,G.S.cash-0.01));}},
 btc:G=>{if(G.S.cash>0.01)G.trade('c','BCRN',G.qtyFor('BCRN',G.S.cash-0.01));},
 meme:G=>{if(G.S.cash>0.01)G.trade('c','PUCKC',G.qtyFor('PUCKC',G.S.cash-0.01));},
 biz:G=>{for(const d of G.BIZ)if(G.S.cash>d.cost+0.01)G.bizBuy(d.k);G.S.fin.biz.forEach((b,i)=>{if(b.st==='bad')G.bizMgr(i);if(G.S.cash>b.cost)G.bizUp(i);});},
 leverIdx:G=>{const r=G.loan(G.loanRoom());if(G.S.cash>0.01)G.trade('s','IDX',G.qtyFor('IDX',G.S.cash-0.01));},
 baller:G=>{G.setLs(5);if(G.S.fin.car.i<4)G.carBuy(4);if(G.S.fin.home.k==='r')G.homeBuy(2);},
};
const out={};
for(const k in strat){const nws=[];let err=0;for(let r=0;r<+runs;r++){const w=boot(),G=w.G;try{G.rs=r*7919+1;G.newGame({name:'M',role,age:35,god:false});
  for(let s=0;s<+seasons;s++){let g=0;while(G.S.phase!=='review'&&g++<60){strat[k](G);G.nextWeek();let q=0;while(G.S.queue.length&&q++<20){const it=G.S.queue.shift();const c=G.getCard(it);G.choose(it,0);}if(G.S.fired)break;}
   if(G.S.fired)break;G.review();G.continueSeason();let q=0;while(G.S.queue.length&&q++<20){const it=G.S.queue.shift();G.choose(it,0);}}
  nws.push(G.netWorth());}catch(e){err++;if(err<2)console.error(k,e.stack.split('\n').slice(0,3).join(' | '));}}
 nws.sort((a,b)=>a-b);const m=nws[nws.length>>1],mean=nws.reduce((a,b)=>a+b,0)/nws.length;out[k]={med:+m.toFixed(3),mean:+mean.toFixed(3),p10:+nws[Math.floor(nws.length*0.1)].toFixed(3),p90:+nws[Math.floor(nws.length*0.9)].toFixed(3),err};}
console.log(role);for(const k in out)console.log(k.padEnd(9),JSON.stringify(out[k]));
