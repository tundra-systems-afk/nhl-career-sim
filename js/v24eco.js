/* v2.4 economy: yearly inflation (prices, living, tickets, concessions, business costs), a salary cap that grows with
   league revenue (flat years, TV-deal jumps), salaries/pay scaling with the cap, and growing franchise values.
   Existing contracts keep their dollar values, so cap growth makes them relatively cheaper. */
(function(G){
'use strict';
const {cl,chance}=G;const R=G.ROLES;
const PAY0={};for(const r in R)PAY0[r]=R[r].pay;
const snap=a=>a.map(x=>x.slice());
const B={RENT:snap(G.RENT),HOMES:snap(G.HOMES),CARS:snap(G.CARS),WATCHES:snap(G.WATCHES),BIZ:G.BIZ.map(b=>b.cost),TRIPS:JSON.parse(JSON.stringify(G.TRIPS)),GIFTS:JSON.parse(JSON.stringify(G.GIFTS))};
G.ecoEnsure=S=>{S=S||G.S;if(S&&!S.eco)S.eco={cpi:1,cap:1,rev:1,hist:[]};return S&&S.eco;};
G.ecoApply=()=>{const S=G.S;const e=G.ecoEnsure(S)||{cpi:1,cap:1,rev:1};const c=e.cpi;
  for(const r in R)R[r].pay=+(PAY0[r]*e.cap).toFixed(4);
  ['RENT','HOMES','CARS','WATCHES'].forEach(k=>G[k].forEach((x,i)=>{x[1]=+(B[k][i][1]*c).toFixed(5);}));
  G.BIZ.forEach((b,i)=>b.cost=+(B.BIZ[i]*c).toFixed(4));
  for(const k in G.TRIPS)G.TRIPS[k][1]=+(B.TRIPS[k][1]*c).toFixed(5);for(const k in G.GIFTS)G.GIFTS[k][1]=+(B.GIFTS[k][1]*c).toFixed(5);};
const cap0=G.cap;G.cap=()=>{const S=G.S,e=S&&S.eco;return +((e?88*e.cap:88)+(S.capBonus||0)+(S.god&&S.godCap||0)).toFixed(1);};
G.capFloor=()=>+(G.cap()*0.74).toFixed(1);
const mk0=G.mkSal;G.mkSal=p=>{const e=G.S&&G.S.eco;const v=mk0(p)*(e?e.cap:1);return Math.round(v*40)/40;};
const gp0=G.genPlayer;G.genPlayer=(...a)=>{const p=gp0(...a);const e=G.S&&G.S.eco;if(p&&e&&e.cap!==1)p.sal=Math.round(p.sal*e.cap*40)/40;return p;};
const lw0=G.lsW;G.lsW=()=>lw0()*((G.S.eco||{}).cpi||1);
const kw0=G.kidsW;G.kidsW=()=>kw0()*((G.S.eco||{}).cpi||1);
const tx0=G.tixRef;G.tixRef=()=>Math.round(tx0()*((G.S.eco||{}).cpi||1));
const rl0=G.revLines;G.revLines=()=>{const r=rl0(),e=G.S.eco||{cpi:1,rev:1};r.conc*=e.cpi;r.sp*=e.rev;r.opex*=e.cpi;return r;};
G.ecoYear=()=>{const S=G.S,e=G.ecoEnsure(S);const inf=0.02+G.rnd()*0.02;let g,why;const x=G.rnd();
  if(x<0.1){g=0;why='flat-cap year (revenue stalled)';}else if(x<0.16){g=0.09+G.rnd()*0.04;why='new national TV deal';}else{g=0.03+G.rnd()*0.04;why='league revenue up';}
  const cap0v=G.cap();e.cpi=+(e.cpi*(1+inf)).toFixed(5);e.cap=+(e.cap*(1+g)).toFixed(5);e.rev=+(e.rev*(1+g*0.75+inf*0.2)).toFixed(5);
  S.teams.forEach(t=>{if(t.tv)t.tv.rev=+(t.tv.rev*(1+g)).toFixed(2);if(t.id!==S.tid)t.val=+(t.val*(1+g*1.1+inf*0.3)).toFixed(1);});
  if(S.biz)S.biz.tix=Math.round(S.biz.tix*(1+inf));
  (S.fa||[]).forEach(p=>{if(p.ask)p.ask=Math.round(p.ask*(1+g)*40)/40;});
  G.ecoApply();const cap1=G.cap();e.hist.push({s:S.season,cap:cap1,inf:+(inf*100).toFixed(1),g:+(g*100).toFixed(1)});e.hist=e.hist.slice(-12);
  const m=`Salary cap ${G.$(cap1)} (${g?'+'+(g*100).toFixed(1)+'%':'flat'}: ${why}), floor ${G.$(G.capFloor())}. Inflation ${(inf*100).toFixed(1)}%: prices and pay move with it; existing contracts keep their dollar values.`;
  S.ecoNews=m;return {cap0:cap0v,cap1,inf,g,m,why};};
const cs0=G.continueSeason;G.continueSeason=(...a)=>{const S=G.S;G.ecoEnsure(S);let r0=null;if(S.phase==='review'||S.rev)r0=G.ecoYear();const r=cs0(...a);
  if(r0){const c=G.cap(),h=S.eco.hist[S.eco.hist.length-1];if(h)h.cap=c;r0.m=`Salary cap ${G.$(c)} (${r0.g?'+'+(r0.g*100).toFixed(1)+'%':'flat'}: ${r0.why}), floor ${G.$(G.capFloor())}. Inflation ${(r0.inf*100).toFixed(1)}%: prices and pay move with it; existing contracts keep their dollar values.`;S.ecoNews=r0.m;(S.alog=S.alog||[]).unshift({w:0,t:'📈 New season economics',m:r0.m});G.queueDyn({ti:'NEW SEASON ECONOMICS',ic:'📈',tx:r0.m,o:[['Noted',{},'The spreadsheets update themselves. Mostly.']]},null,false);}return r;};
const ng0=G.newGame;G.newGame=o=>{G.S=null;for(const r in R)R[r].pay=PAY0[r];const S=ng0(o);G.ecoEnsure(S);G.ecoApply();return S;};
const ve0=G.v2ensure;G.v2ensure=S=>{const r=ve0(S);G.ecoEnsure(S||G.S);return r;};
const ld0=G.load;G.load=(...a)=>{const r=ld0(...a);if(G.S){G.ecoEnsure(G.S);G.ecoApply();}return r;};
})(window.G=window.G||{});
