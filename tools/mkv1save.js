// Builds a real V1 save (from commit 5a44b06 files in tools/v1) and prints it as JSON.
const vm=require('vm'),fs=require('fs'),path=require('path');const store={};
const ctx={console,Math,Date,JSON,setTimeout,clearTimeout,navigator:{},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=String(v),removeItem:k=>delete store[k]}};ctx.window=ctx;vm.createContext(ctx);
['data','engine','cards','career'].forEach(f=>vm.runInContext(fs.readFileSync(path.join(__dirname,'v1',f+'.js'),'utf8'),ctx));
const G=ctx.G;G.newGame({name:'Old Save',role:process.argv[2]||'gm',age:41,god:false});for(let i=0;i<6;i++){G.nextWeek();G.S.queue.length=0;}G.save();
process.stdout.write(store.nhlsim_v1);
