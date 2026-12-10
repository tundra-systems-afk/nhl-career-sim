#!/bin/bash
# balance table: tools/bal.sh <runs> <roles...>
runs=${1:-80}; shift; roles=${@:-"gm videoCoach"}
for r in $roles; do for a in 0 6 20 60; do (node tools/sim.js $r $runs 3 35 $a > /tmp/bal_${r}_$a.json 2>&1) & done; done; wait
node -e '
const fs=require("fs");
for(const r of process.argv.slice(2)){console.log("\n"+r+"  acts | fired | avgTier | firstPromo | avgGrade | letters | medCash");
 for(const a of [0,6,20,60]){let o;try{o=JSON.parse(fs.readFileSync(`/tmp/bal_${r}_${a}.json`,"utf8").trim().split("\n").filter(l=>l.startsWith("{")).pop());}catch(e){console.log(a,"ERR",fs.readFileSync(`/tmp/bal_${r}_${a}.json`,"utf8").slice(0,300));continue}
  console.log("     "+String(a).padStart(4)+" | "+String(o.fired).padStart(5)+" | "+String(o.avgTier).padStart(7)+" | "+String(o.firstPromoAvg).padStart(6)+" | "+String(o.avgGrade).padStart(8)+" | "+JSON.stringify(o.grades)+" | "+o.medCash+(o.errors.length?" ERR "+o.errors[0]:""));}}
' $roles
