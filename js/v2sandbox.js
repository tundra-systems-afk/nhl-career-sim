/* v2.2 sandbox: no global action cap. Per-action rules instead:
   diminishing returns on repeats within a week, cooldowns on big actions, soft fatigue,
   and skip-ahead that stops for anything important. */
(function(G){
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
G.VER='2.2';
G.DIM=[1,0.6,0.35,0.15];                 // effect multiplier for the 1st, 2nd, 3rd, 4th+ use of the same action in a week
G.dimF=n=>G.DIM[Math.min(n,G.DIM.length-1)];
G.CD={press:2,callGM:1,pitchOwner:3,investors:5,tickets:2,budget:3,upgrade:2,concBid:6,gmhire:3,arena:4,practice:1,network:1,meeting:0};
G.apReset=()=>{const S=G.S;if(!S)return;S.wa={};S.tk=(S.tk||0)+1;delete S.ap;delete S.apMax;};   // legacy name: per-week reset
G.useAP=()=>true;
G.coolLeft=id=>{const S=G.S,u=S&&S.cd&&S.cd[id];return u?Math.max(0,u-(S.tk||0)):0;};
G.weekCount=()=>Object.values(G.S.wa||{}).reduce((a,b)=>a+b,0);
// scale positive gains while an action with diminishing returns runs (negative side effects stay full)
const fx0=G.fx;
G.fx=(f,c)=>{const dm=G._dm;if(dm!=null&&dm<1&&f){f=Object.assign({},f);['ow','lk','fn','md','fm','pf','rp','cn','leg','fol','tc','cash','cx','en'].forEach(k=>{if(f[k]>0)f[k]=+(f[k]*dm).toFixed(4);});}return fx0(f,c);};
const lh0=G.loveHit;
G.loveHit=(d,why)=>{const dm=G._dm;if(dm!=null&&dm<1&&d>0)d=Math.max(1,Math.round(d*dm));return lh0(d,why);};
G.doAX=(id,k)=>{const S=G.S,a=G.AX.find(x=>x.id===id);if(!a||!a.ok(S))return {ok:0,m:'Not available in your role.'};
  if(S.phase==='review'||S.fired)return {ok:0,m:'Not now.'};
  if((a.pick||a.ui)&&k==null)return {ok:0,need:a.pick?'pick':a.ui};
  const cl0=G.coolLeft(id);if(cl0)return {ok:0,m:`${a.t} is on cooldown. Available again in ${cl0} week${cl0>1?'s':''} (advance time).`};
  if(a.can){const c=a.can(S,k);if(c)return {ok:0,m:c};}
  const key='ax:'+id,n=S.wa[key]||0,tired=S.energy<Math.max(15,a.en||0);let dm=G.dimF(n)*(tired?0.6:1);
  G.resetD();G._dm=dm;let r;try{r=a.run(k,S);}finally{G._dm=1;}
  if(r&&r.fail)return {ok:0,m:r.m};
  S.wa[key]=n+1;const cd=G.CD[id];if(cd)S.cd[id]=(S.tk||0)+cd;
  S.energy=cl(S.energy-Math.round((a.en||0)*(1+0.4*n)),0,100);
  let m=typeof r==='string'?r:(r&&r.m)||'Done.';
  const notes=[];if(n>0&&(a.en||a.run.length===0||true)&&G.dimF(n)<1)notes.push(`repeat #${n+1} this week: diminishing returns`);
  if(tired){G.fx({st:4});notes.push('running on fumes');}else if(n>=2){G.fx({st:2});}
  if(notes.length)m+=` (${notes.join(' · ')})`;
  S.alog.unshift({w:S.week,t:a.t,m});S.alog=S.alog.slice(0,14);G.checkMeters();
  return {ok:1,m,ui:r&&r.ui};};
// dating: same diminishing-returns rule, no AP
const la0=G.loveAct;
G.loveAct=(k,arg)=>{const S=G.S;const dk=['bar','friends','app','date'].includes(k)?'love:'+k:null;const n=dk?(S.wa[dk]||0):0;
  G._dm=dk?G.dimF(n)*(S.energy<15?0.6:1):1;let r;try{r=la0(k,arg);}finally{G._dm=1;}
  if(dk&&r&&r.ok){S.wa[dk]=n+1;if(n>=2){G.fx({st:2});r.m+=' (A lot of time together this week. A little clingy.)';}else if(n>=1&&k==='date')r.m+=' (Diminishing returns on back-to-back dates.)';}
  return r;};
/* ---------- skip ahead ---------- */
G.SKIPS=[['event','⏭️ Next important thing','Stops at any card, injury, offer, deadline, review or dating event'],['4w','📆 Four weeks','Or until something important'],['deadline','⏰ Trade deadline','Week '+G.DEADLINE],['regEnd','🏁 End of the regular season','Playoff time'],['season','🏆 End of the season','Straight to the board review']];
const snap=()=>{const S=G.S,L=S.love||{},top=G.roster(S.tid).slice().sort((a,b)=>b.ovr-a.ovr).slice(0,14).map(p=>p.id);
  return {inj:new Set(G.roster(S.tid).filter(p=>p.inj>=2&&top.includes(p.id)).map(p=>p.id)),off:(S.offers||[]).length,hot:!!S.hot,ph:S.phase,ls:L.status,cand:L.cand&&L.cand.n,kids:(L.kids||[]).length,partner:!!G.partner(),warn:Object.keys(S.warn||{}).length};};
G.skip=mode=>{const S=G.S;let n=0,why='';const goal={'4w':4}[mode]||99;const start=snap();
  while(n<goal){
    if(S.fired){why='you were let go';break;}
    if(S.phase==='review'){why='season review';break;}
    if(S.queue.length){why='something needs your decision';break;}
    if(G.preAdvance&&G.preAdvance()){why='roster paperwork before the season';break;}
    const before=snap(),wk0=S.week,ph0=S.phase;
    G.nextWeek();n++;const now=snap();
    if(S.fired){why='you were let go';break;}
    if(S.queue.length){why='an event came up';break;}
    if(S.phase==='review'){why='season review';break;}
    if(S.phase!==ph0){why=S.phase==='po'?'the playoffs begin':'a new phase';break;}
    if([...now.inj].some(i=>!before.inj.has(i))){why='an important injury';break;}
    if(now.off>before.off){why='a job offer';break;}
    if(now.hot&&!before.hot){why='the owner is getting restless (hot seat)';break;}
    if(now.warn>before.warn){why='a warning from the room';break;}
    if(now.ls!==before.ls||now.kids!==before.kids||now.partner!==before.partner||(now.cand&&now.cand!==before.cand)){why='a dating event';break;}
    if(S.phase==='reg'&&S.week===G.DEADLINE){why='trade deadline week';break;}
    if(mode==='deadline'&&S.week>=G.DEADLINE){why='trade deadline week';break;}
    if(mode==='regEnd'&&S.phase!=='reg'){why='regular season over';break;}
    if(S.phase==='reg'&&wk0===S.week&&n>40){why='stuck';break;}
  }
  if(!why)why=n>=goal?`${n} weeks passed`:'';
  S.skipNote=`Skipped ${n} week${n===1?'':'s'} — stopped: ${why}.`;return {n,why,msg:S.skipNote};};
})(window.G=window.G||{});
