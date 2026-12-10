/* v2.2 sandbox: no global action cap. Per-action rules instead:
   diminishing returns on repeats within a week, cooldowns on big actions, soft fatigue,
   and skip-ahead that stops for anything important. */
(function(G){
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
G.VER='2.3';
/* v2.3 effort curve. Every action adds positive "effort credit" = (1+n_same)^-0.4 * (1+N_week/40)^-0.5 * tired.
   It never reaches zero and never goes negative, so more work always helps a little, and mixing actions
   beats repeating one. Credit feeds three reward pools (power = team edge, career = promo progress, cash = effort bonus),
   each saturating: gain = CAP*(1-exp(-credit/K)). */
G.EP=0.8;G.GP=0.5;G.GS=40;
G.dimF=n=>1/Math.pow(1+n,G.EP);
G.POWER_CAP=6;G.POWER_K=120;G.CAREER_CAP=40;G.CAREER_K=250;G.CASH_CAP=0.5;G.CASH_K=170;
G.sat=(x,cap,k)=>cap*(1-Math.exp(-Math.max(0,x)/k));
G.promoNeed=()=>G.PROMO_BASE+G.PROMO_STEP*(G.tier()-1);   // career effort needed for a promotion; higher rungs ask for more
const TYPES={ // which reward pools each action feeds
 power:['tape','tend','pitchHC','cover','st','mentor','practice','meeting','talks','lines'],
 career:['tape','tend','pitchHC','cover','stake','st','mentor','practice','meeting','press','callGM','talks','pipeline','scouts','pitchOwner','network','investors','gmhire','tickets','budget','upgrade','concBid','arena'],
 cash:['network','press','pitchOwner','investors','tickets','budget','stake','callGM','cover','tape']};
G.effortPools=id=>{const p={};for(const k in TYPES)p[k]=TYPES[k].includes(id);if(!p.power&&!p.career&&!p.cash){p.career=true;p.cash=true;}return p;};
G.addEffort=(id,mult)=>{const S=G.S;if(!S||mult<=0)return 0;S.effS=S.effS||{power:0,career:0,cash:0};
  const pools=G.effortPools(id);for(const k in pools)if(pools[k])S.effS[k]+=mult;S.effTotal=(S.effTotal||0)+mult;return mult;};
G.effGain=k=>{const S=G.S,e=(S.effS||{})[k]||0;return k==='power'?G.sat(e,G.POWER_CAP,G.POWER_K):k==='career'?G.sat(e,G.CAREER_CAP,G.CAREER_K):G.sat(e,G.CASH_CAP,G.CASH_K);};
// team edge from work: applied on top of the v2 team rating
const trat0=G.trat;
G.trat=tid=>{let v=trat0(tid);if(tid===G.S.tid&&G.S.effS)v+=G.effGain('power');return v;};

G.CD={press:2,callGM:1,pitchOwner:3,investors:5,tickets:2,budget:3,upgrade:2,concBid:6,gmhire:3,arena:4,practice:1,network:1,meeting:0};
G.apReset=()=>{const S=G.S;if(!S)return;S.wa={};S.tk=(S.tk||0)+1;delete S.ap;delete S.apMax;};   // legacy name: per-week reset
G.useAP=()=>true;
G.coolLeft=id=>{const S=G.S,u=S&&S.cd&&S.cd[id];return u?Math.max(0,u-(S.tk||0)):0;};
G.weekCount=()=>Object.values(G.S.wa||{}).reduce((a,b)=>a+b,0);
// scale positive gains while an action with diminishing returns runs (negative side effects stay full)
const fx0=G.fx;
G.fx=(f,c)=>{const dm=G._dm;if(dm!=null&&dm<1&&f){f=Object.assign({},f);['ow','lk','fn','md','fm','pf','rp','cn','leg','fol','tc','cash','cx','en'].forEach(k=>{if(f[k]>0)f[k]=+(f[k]*dm).toFixed(4);});
    // v2.3: negative side effects of an action are trimmed by the same effort curve, so doing more never stacks full penalties
    ['ow','lk','fn','md','fm','rp','cn'].forEach(k=>{if(f[k]<0)f[k]=+(f[k]*Math.max(dm,G.NEG_FLOOR||0.25)).toFixed(4);});}return fx0(f,c);};
const lh0=G.loveHit;
G.loveHit=(d,why)=>{const dm=G._dm;if(dm!=null&&dm<1&&d>0)d=Math.max(1,Math.round(d*dm));return lh0(d,why);};
G.doAX=(id,k)=>{const S=G.S,a=G.AX.find(x=>x.id===id);if(!a||!a.ok(S))return {ok:0,m:'Not available in your role.'};
  if(S.phase==='review'||S.fired)return {ok:0,m:'Not now.'};
  if((a.pick||a.ui)&&k==null)return {ok:0,need:a.pick?'pick':a.ui};
  const cl0=G.coolLeft(id);if(cl0)return {ok:0,m:`${a.t} is on cooldown. Available again in ${cl0} week${cl0>1?'s':''} (advance time).`};
  if(a.can){const c=a.can(S,k);if(c)return {ok:0,m:c};}
  const key='ax:'+id,n=S.wa[key]||0,N=G.weekCount(),tired=S.energy<Math.max(15,a.en||0);let dm=G.dimF(n)*Math.pow(1+N/G.GS,-G.GP)*(tired?0.7:1);
  G.resetD();G._dm=dm;let r;try{r=a.run(k,S);}finally{G._dm=1;}
  if(r&&r.fail)return {ok:0,m:r.m};
  S.wa[key]=n+1;const cd=G.CD[id];if(cd)S.cd[id]=(S.tk||0)+cd;
  S.energy=cl(S.energy-Math.round((a.en||0)*(1+0.15*Math.min(n,4))),0,100);
  G.addEffort(id,dm);
  let m=typeof r==='string'?r:(r&&r.m)||'Done.';
  const notes=[];if(dm<0.85)notes.push(`effort value ${Math.round(dm*100)}%${n>0?' (repeat)':''}`);
  if(tired)notes.push('tired: gains trimmed, but still positive');
  if(notes.length)m+=` (${notes.join(' · ')})`;
  S.alog.unshift({w:S.week,t:a.t,m});S.alog=S.alog.slice(0,14);G.checkMeters();
  return {ok:1,m,ui:r&&r.ui};};
// dating: same diminishing-returns rule, no AP
const la0=G.loveAct;
G.loveAct=(k,arg)=>{const S=G.S;const dk=['bar','friends','app','date'].includes(k)?'love:'+k:null;const n=dk?(S.wa[dk]||0):0;
  G._dm=dk?G.dimF(n)*(S.energy<15?0.6:1):1;let r;try{r=la0(k,arg);}finally{G._dm=1;}
  if(dk&&r&&r.ok){S.wa[dk]=n+1;if(n>=1)r.m+=' (Diminishing returns on repeats.)';}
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
G.EFF_ADV=30;
G.PROMO_BASE=62;G.PROMO_STEP=12;
G.PROMO_GATE_LOW=4;G.PROMO_GATE_STEP=3;
/* ---- v2.3 effort score (0..1), smooth: used for grades, firing protection, promotion odds ---- */
G.EFF_OBJ_W=0.6;G.GRADE_OBJ=0.62;G.GRADE_EFF=0.38;G.EFF_SCORE_K=0.88;   // effort-score K = 0.88*250 = 220
G.EFF_BOW=10;
G.effScore=()=>{const e=(G.S.effS||{}).career||0;return G.sat(e,1,G.EFF_SCORE_K*G.CAREER_K);};
/* Career effort (0..1) for promotion odds and job security: same credit, steeper curve so steady play clears the gate. */
G.CAREER_SCORE_K=0.55;
G.careerScore=()=>{const e=(G.S.effS||{}).career||0;return G.sat(e,1,G.CAREER_SCORE_K*G.CAREER_K);};
/* Job-security protection: higher effort score => lower firing risk. Deterministic, monotonic in effort:
   effort score >= threshold blocks mid-season firings and converts a season-end firing into "on notice". */
G.EFF_PROTECT=0.35;
G.EFF_NOTICE_SAFE=0.2;
/* Job-security protection, scaled with the effort score: the meter level at which a mid-season firing can happen
   drops as effort rises (owner/locker firing line = 3 - EFF_PROT_SPAN*effortScore). At effort score >= 3/EFF_PROT_SPAN
   the line is at or below 0, so mid-season firings cannot happen. Monotonic: more effort => lower firing risk. */
G.EFF_PROT_SPAN=10;
G.fireLine=()=>3-G.EFF_PROT_SPAN*G.careerScore();
G.effortProtects=()=>false;
/* Promotion odds scale with effort above the gate: below the gate no promotion; at the gate PROMO_P0; rising to 1 at effort score 1. */
G.PROMO_GATE_SCORE=0.3;G.PROMO_GATE_SCORE_STEP=0.05;G.PROMO_P0=0.45;
G.promoGateScore=()=>Math.min(0.6,G.PROMO_GATE_SCORE+G.PROMO_GATE_SCORE_STEP*(G.tier()-1));
G.promoOdds=(es,gate)=>{if(es<gate)return 0;return Math.min(1,G.PROMO_P0+(1-G.PROMO_P0)*(es-gate)/Math.max(0.05,1-gate));};
G.NET_GAIN=3;
