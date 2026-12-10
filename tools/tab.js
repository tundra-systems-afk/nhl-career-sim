const fs=require("fs");
for(const r of process.argv.slice(2)){console.log("\n"+r+"  acts | fired | avgTier | firstPromo | never | avgGrade | letters | medCash");
 for(const a of [0,6,20,60]){let o;try{o=JSON.parse(fs.readFileSync(`/tmp/bal_${r}_${a}.json`,"utf8").trim().split("\n").filter(l=>l.startsWith("{")).pop());}catch(e){console.log(a,"ERR");continue}
  console.log("     "+String(a).padStart(4)+" | "+String(o.fired).padStart(5)+" | "+String(o.avgTier).padStart(7)+" | "+String(o.firstPromoAvg).padStart(6)+" | "+String(o.neverPromo).padStart(5)+" | "+String(o.avgGrade).padStart(8)+" | "+JSON.stringify(o.grades)+" | "+o.medCash);}}
