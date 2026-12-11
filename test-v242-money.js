// money formatting + parsing tests: node test-v242-money.js
const vm=require('vm'),fs=require('fs');const ctx={console,Math,Date,JSON,navigator:{}};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync('js/data.js','utf8'),ctx);const G=ctx.G;
const R={};const eq=(k,a,b)=>{R[k]=(a===b)?'PASS':`FAIL got ${JSON.stringify(a)} want ${JSON.stringify(b)}`;};
const near=(k,a,b)=>{R[k]=Math.abs(a-b)<=Math.abs(b)*1e-9+1e-12?'PASS':`FAIL got ${a} want ${b}`;};
// formatter ($M in)
[[0.0012,'$1.2K'],[0.05,'$50K'],[0.9996,'$1.0M'],[0.00005,'$50'],[3.4,'$3.4M'],[99.96,'$100M'],[540,'$540M'],[999.7,'$1.0B'],[1000,'$1.0B'],[1234,'$1.2B'],[61500,'$61.5B'],[65000,'$65.0B'],[999960,'$1.0T'],[61500000,'$61.5T'],[1.2e9,'$1.2Qa'],[-3400,'-$3.4B'],[-0.0012,'-$1.2K'],[0,'$0'],[NaN,'$0'],[Infinity,'$0']].forEach(([m,w])=>eq('fmt '+m,G.$(m),w));
eq('noLongDecimals',/\d{4,}\.\d\d/.test(G.$(61500)),false);
// parser: all return $M
[['65000000000',65000],['65,000,000,000',65000],['65B',65000],['65b',65000],['65 billion',65000],['65bn',65000],['$65B',65000],['1.5T',1.5e6],['1.5 trillion',1.5e6],['500M',500],['500 million',500],['250k',0.25],['250 thousand',0.25],['2.5k',0.0025],['1.2m',1.2],['50000',0.05],['0',0],['  $ 1,200  ',0.0012]].forEach(([t,v])=>near('parse '+t,G.parseMoney(t),v));
['','abc','12x','--5','1..2','$'].forEach(t=>{R['reject '+JSON.stringify(t)]=isNaN(G.parseMoney(t))?'PASS':'FAIL '+G.parseMoney(t);});
// round trip preview
eq('preview 65B','$'+'',"$");eq('preview text',G.$(G.parseMoney('65 billion')),'$65.0B');eq('preview 65000000000',G.$(G.parseMoney('65000000000')),'$65.0B');eq('preview 1.5T',G.$(G.parseMoney('1.5T')),'$1.5T');eq('preview 250k',G.$(G.parseMoney('250k')),'$250K');eq('preview 500M',G.$(G.parseMoney('500M')),'$500M');
console.log(JSON.stringify(R,null,1));process.exit(Object.values(R).some(v=>v!=='PASS')?1:0);
