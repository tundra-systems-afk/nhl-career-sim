/* v2.4.2: authority gating (every role has real powers), influence & staff trust for the Owner's Kid,
   next-generation heirs, role-fit event variants. God Mode no longer hands out role powers. */
(function(G){
'use strict';
const {ri,pick,cl,chance,shuf}=G;
G.VER='2.4.2';
const R=G.ROLES,P=id=>G.P(id);
/* ---------- powers ---------- */
G.POWER_LABEL={observe:'Observe and learn',opine:'Give your read',pitch:'Recommend moves to your boss',coach:'Run player meetings and drills',practice:'Set practice and tempo',lines:'Set lines, bench players, pick the goalie',roster:'Call-ups, send-downs, waivers',ahl:'Run the AHL pipeline',sign:'Sign and extend contracts',trade:'Make trades',market:'Call other GMs',scoutAssign:'Assign scouts',draft:'Run the draft board',press:'Speak for the club',pitchUp:'Pitch the owner',pitchTrade:'Pitch a deal to the GM',business:'Business: tickets, budget, arena, investors',own:'Owner calls: hire the GM, set the mandate',dept:'Run your own department',waivers:'Manage player waivers'};const BASE=['observe','opine'];
G.ROLE_POW={
 videoCoach:[...BASE,'pitch'],
 scout:[...BASE,'pitch','draft'],
 asstCoach:[...BASE,'pitch','coach'],
 ahlCoach:[...BASE,'pitch','coach','practice','ahl','press'],
 dirScout:[...BASE,'pitch','draft','scoutAssign'],
 headCoach:[...BASE,'pitch','coach','practice','lines','press','pitchUp','pitchTrade'],
 agm:[...BASE,'pitch','coach','sign','roster','ahl','scoutAssign','draft','market','pitchUp','pitchTrade'],
 gm:[...BASE,'pitch','coach','sign','roster','ahl','scoutAssign','draft','market','press','trade','pitchUp'],
 president:[...BASE,'pitch','sign','roster','ahl','scoutAssign','draft','market','press','trade','pitchUp','business'],
 owner:[...BASE,'press','business','own']};
/* Owner's Kid: titles are earned. Powers open one rung at a time; real decisions come with a real job (AGM, president, owner). */
G.HEIR_TITLES=[
 {tl:0,t:'Intern',pw:[...BASE],auth:'Observe, learn, give your read, build relationships with staff. No decisions.'},
 {tl:1,t:'Assistant to the GM',pw:[...BASE,'pitch'],auth:'Formally recommend moves to the GM. He decides.'},
 {tl:2,t:'Director of Player Development',pw:[...BASE,'pitch','dept','scoutAssign','draft','press'],auth:'Run your own department: scouting priorities, development plans. No signings, trades or lineup calls.'},
 {tl:3,t:'Executive VP and board member',pw:[...BASE,'pitch','dept','scoutAssign','draft','press','business'],auth:'Board seat, business side, succession talks. Hockey decisions still belong to the GM or president.'}];
G.heirEnsure=S=>{S=S||G.S;if(!S||(S.role!=='heir'&&!S.heir))return;S.hk=S.hk||{grades:55,shadow:0,intern:0,dinner:0,jr:0,biz:0,fo:0,board:0,rebel:false,notes:[]};
  S.inf=S.inf||{v:0,trust:{ac:0,tr:0,cap:0,sc:0},known:{},pitches:0,adopted:0,pw:-1};if(S.hk.tl==null)S.hk.tl=0;return S.inf;};
G.heirTL=()=>{const S=G.S;if(!S||S.role!=='heir')return 0;G.heirEnsure(S);if(S.hk.rebel)return 0;return S.hk.board?3:S.hk.tl||0;};
G.heirTitle=()=>G.HEIR_TITLES[G.heirTL()];
G.heirReq=tl=>{const S=G.S,h=S.hk||{},inf=(S.inf||{}).v||0;
  if(tl===1)return [['Age 18+',S.age>=18,`${S.age}`],['Front-office assistant projects (3)',(h.fo||0)>=3,`${h.fo||0}/3`],['Staff influence 20+',inf>=20,`${Math.round(inf)}`]];
  if(tl===2)return [['Age 22+',S.age>=22,`${S.age}`],['Front-office projects (6)',(h.fo||0)>=6,`${h.fo||0}/6`],['Staff influence 45+',inf>=45,`${Math.round(inf)}`],['Dad\'s trust 55+',S.m.owner>=55,`${Math.round(S.m.owner)}`]];
  if(tl===3)return [['Be Director first',(h.tl||0)>=2,''],['Present to the board',!!h.board,h.board?'done':'use Present to the board']];
  return [];};
G.heirTitleCheck=()=>{const S=G.S;if(!S||S.role!=='heir')return;G.heirEnsure(S);const h=S.hk;if(h.rebel)return;
  const ok=tl=>G.heirReq(tl).every(r=>r[1]);
  if(h.tl<1&&ok(1)){h.tl=1;G.promoCard(1);}
  else if(h.tl===1&&ok(2)){h.tl=2;G.promoCard(2);}};
G.promoCard=tl=>{const t=G.HEIR_TITLES[tl];G.queueDyn({ti:'NEW TITLE',ic:'📇',tx:`The front office updates the org chart: you are now ${t.t}. ${t.auth}`,o:[['Thank the GM',{ow:2,rp:2},'Noted. Standing +.'],['Ask what he expects first',{pf:1,ow:1},'He gives you a short list.']]},null,false);
  G.S.web&&G.S.web.hist.push({s:G.S.season,t:`Earned the title: ${t.t}`});};
G.has=pw=>{const S=G.S;if(!S)return false;if(G.godPow())return true;
  if(S.role==='heir')return G.HEIR_TITLES[G.heirTL()].pw.includes(pw);
  return (G.ROLE_POW[S.role]||BASE).includes(pw);};
G.hasAny=pw=>Array.isArray(pw)?pw.some(G.has):G.has(pw);
G.authLevel=(role,tl)=>{const m={heir:[0,1,2,3][tl||0],videoCoach:1,scout:1,asstCoach:2,ahlCoach:2,dirScout:2,headCoach:3,agm:3,gm:4,president:5,owner:6};return m[role];};
/* capability helpers now read the one source of truth */
G.TRADERS=['gm','president'];G.PITCHERS=['agm','headCoach'];
G.canTrade=()=>G.has('trade');G.canPitchTrade=()=>G.has('pitchTrade')&&!G.has('trade');
G.canSign=()=>G.has('sign');G.canRoster=()=>G.has('roster');G.canLines=()=>G.has('lines');
G.canScoutAssign=()=>G.has('scoutAssign')&&G.S.role!=='heir';G.canAhl=()=>G.has('ahl');G.canDraft=()=>G.has('draft')&&G.S.role!=='heir';
const hp0=G.hasPress;G.hasPress=()=>{const S=G.S;if(S.role==='heir')return G.has('press')&&S.age>=21;return G.has('press');};
/* ---------- action powers ---------- */
G.AX_POW={tape:'free',tend:'free',pitchHC:'free',cover:'draft',stake:'free',st:'coach',mentor:'coach',lines:'lines',practice:'practice',tactics:'lines',meeting:'coach',press:'press',callGM:'market',talks:'sign',pipeline:'ahl',scouts:'scoutAssign',tickets:'business',budget:'business',upgrade:'business',concBid:'business',arena:'business',gmhire:'own',investors:'business',pitchOwner:'pitchUp',network:'free',rest:'free',vcPre:'free',vcSession:'free',vcClips:'free',vcGoalie:'free',acDeploy:'free',acPairs:'free',ahlDeploy:'ahl',ahlRec:'free',scReport:'free',agmCap:'roster',hcRequest:'free',mandate:'own',pitchBoss:'free',endorse:'free',sidegig:'free',
 hStudy:'free',hShadow:'free',hIntern:'free',hDinner:'free',hJr:'free',hAllow:'free',hBiz:'free',hFO:'free',hBoard:'free',hSucc:'free',hRebel:'free',hStaff:'free',hAsst:'pitch',hDept:'dept'};
G.axAllowed=a=>{const pw=G.AX_POW[a.id];return !pw||pw==='free'||G.has(pw);};
const af0=G.axFor;G.axFor=S=>af0(S).filter(G.axAllowed);
/* advisor suggestions: each kind needs a power */
G.ADV_POW={slumpDrop:'lines',autoLines:'lines',ltir:'roster',pracNormal:'practice',gRotate:'lines',autoFix:'roster',extend:'sign',capFix:'roster',swapUp:'roster',target:['trade','pitchTrade'],cover:['draft','scoutAssign'],slumpVid:'free',slumpPass:'free',rest:'free',pass:'free',nav:'free'};
/* card options with decisions need the matching power */
G.ACT_POW={dumpStar:'trade',raiseStar:'sign',dump:'roster',rush:'roster',visaFast:'sign',rivalDeal:'market',slumpFix:'lines',hotHand:'lines',ltirOne:'roster',tv:['business','pitchUp'],tvGamble:'business',beer:'business',arena:['business','pitchUp'],stake:'business',suitePrice:'business',naming:'business',partnerBuy:'own',sellSlice:'own',gmExtend:'own',scout:'draft',heal:'free',goAhl:'free',invest:'free',home:'free',khlLeave:'free'};
G.cardPowerOk=c=>{const o=(c&&c.o)||[];return o.every(x=>{const a=x[1]&&x[1].act;const pw=a&&G.ACT_POW[a];return !pw||pw==='free'||G.hasAny(pw);});};
const el1=G.eligible;G.eligible=c=>el1(c)&&G.cardPowerOk(c);
const ad0=G.advDo;G.advDo=(i,acc)=>{const S=G.S;if(S.role==='heir')return G.obsDo(i,acc);const a=(S.adv&&S.adv.list||[])[i];if(a&&acc){const pw=G.ADV_POW[a.k];if(pw&&pw!=='free'&&!G.hasAny(pw)){S.adv.list.splice(i,1);return {ok:0,m:'That is not your call.'};}}return ad0(i,acc);};
/* ---------- Owner's Kid: staff room as a place to learn and earn influence ---------- */
const infAdd=(n,who)=>{const inf=G.heirEnsure(G.S);inf.v=cl(inf.v+n,0,100);if(who)inf.trust[who]=cl((inf.trust[who]||0)+n*0.8,0,100);};
const WHO={ac:'Assistant coach',tr:'Trainer',cap:'Capologist',sc:'Scouts'};
const staffName=k=>{const S=G.S;G.staffEnsure(S);return k==='sc'?'the head scout':S.staff[k].n;};
const gmName=()=>G.my().gm||'the GM';
G.obsGen=()=>{const S=G.S;G.staffEnsure(S);G.heirEnsure(S);const out=[],r=G.roster(S.tid),q=k=>G.staffR(k);
  const it=(who,t,why,k,args)=>out.push({who,t,why,k,args:args||{},q:q(who),done:{}});
  const cold=r.filter(p=>p.form<-0.5&&p.pos!=='G').sort((a,b)=>b.ovr-a.ovr)[0];
  if(cold)it('ac',`${cold.n} is ice cold. ${staffName('ac')} would sit him for a game.`,`OVR ${cold.ovr}, form ${cold.form.toFixed(1)}`,'bench',{pid:cold.id});
  const hurt=r.filter(p=>p.inj>=4&&!p.ltir&&p.lvl==='NHL').sort((a,b)=>b.sal-a.sal)[0];
  if(hurt)it('tr',`${hurt.n} is out ${G.wk(hurt.inj)}. ${staffName('tr')} wants him on LTIR to free cap space.`,`Frees ${G.$(hurt.sal)} while he is out`,'ltir',{pid:hurt.id});
  const exp=r.filter(p=>p.yrs<=1&&p.ovr>=68&&!(S.expiring||[]).includes(p.id)&&!p.extOK).sort((a,b)=>b.ovr-a.ovr)[0];
  if(exp)it('cap',`${exp.n}'s contract expires. ${staffName('cap')} suggests opening extension talks.`,`OVR ${exp.ovr}, age ${exp.age}, ${G.$(exp.sal)} now`,'extend',{pid:exp.id});
  const ahl=G.org(S.tid).filter(p=>p.lvl==='AHL').sort((a,b)=>b.ovr-a.ovr)[0];
  if(ahl){const worst=G.active(S.tid).filter(p=>p.pos===ahl.pos&&p.pos!=='G').sort((a,b)=>a.ovr-b.ovr)[0];if(worst&&ahl.ovr>worst.ovr+1)it('sc',`The scouts like ${ahl.n} (${ahl.ovr}) in the AHL more than ${worst.n} (${worst.ovr}) in the lineup.`,'Same position, better rating','swapUp',{up:ahl.id,dn:worst.id});}
  if(S.pros){const reg=Object.keys(G.REGS).map(k=>({k,n:S.pros.filter(p=>p.reg===k&&(p.know||0)<30).length})).sort((a,b)=>b.n-a.n)[0];if(reg&&reg.n>=3)it('sc',`${reg.n} prospects in ${G.REGS[reg.k].n} have barely been seen.`,'Coverage gap','cover',{reg:reg.k});}
  const fill=[['ac','Lines look balanced. Ask how the coaches decide who plays with whom.','Coaching staff','talk'],['tr','The trainer\'s injury board: who is day-to-day, who is longer. Ask how it is tracked.','Medical staff','talk'],['cap','The cap sheet: what is committed, what expires. Ask how the capologist plans two years out.','Cap and contracts','talk'],['sc','Scouting reports are in. Ask how the scouts rank a prospect.','Scouting','talk']];
  const have=new Set(out.map(o=>o.who));shuf(fill).forEach(([w,t,why,k])=>{if(out.length<3&&!have.has(w)){it(w,t,why,k);have.add(w);}});
  return out.slice(0,3);};
const al0=G.advList;G.advList=()=>{const S=G.S;if(!S||S.phase==='review')return [];if(S.role!=='heir')return al0();G.heirEnsure(S);
  if(!S.adv||S.adv.tk!==S.tk||S.adv.role!=='heir'){S.adv={tk:S.tk,role:'heir',list:G.obsGen()};}return S.adv.list;};
G.obsKnown=who=>!!(G.S.inf&&G.S.inf.known[who]);
G.heirPitchOdds=a=>{const S=G.S,inf=G.heirEnsure(S);const tl=G.heirTL();return cl(0.18+(inf.trust[a.who]||0)/220+inf.v/280+a.q/280+tl*0.05+(S.m.owner-50)/450,0.08,0.85);};
G.obsDo=(i,mode)=>{const S=G.S,inf=G.heirEnsure(S),a=((S.adv&&S.adv.list)||[])[i];if(!a)return {ok:0,m:'Gone.'};
  const p=a.args.pid?P(a.args.pid):null,nm=staffName(a.who),gm=gmName();
  if(mode===0||mode==='dismiss'){S.adv.list.splice(i,1);return {ok:1,m:'Dismissed.'};}
  if(mode==='learn'){if(a.done.learn)return {ok:0,m:'You already did that this week.'};a.done.learn=1;inf.known[a.who]=true;infAdd(2,a.who);S.energy=cl(S.energy-3,0,100);
    const txt={bench:p?`${nm} walks you through it: ${p.n} has missed his spots for a week and the video shows why. ${nm} is ${a.q>=65?'usually right about this':'not always right about this'}.`:'',
      ltir:p?`${nm} shows you the cap math. ${p.n} is out, the roster spot is dead weight, and LTIR frees ${G.$(p.sal)}.`:'',
      extend:p?`${nm} explains: extend now and ${p.n} costs less than waiting for the market.`:'',
      swapUp:`${nm} shows you the shot data. The gap is small but real.`,cover:`${nm} shows you the coverage map. The gaps are where the next draft class will come from.`,talk:`${nm} spends twenty minutes on how the job actually works.`}[a.k]||`${nm} explains the thinking.`;
    G.logRes(WHO[a.who],txt);return {ok:1,m:`${txt} Trust with ${WHO[a.who].toLowerCase()} +. Rating: ${a.q}.`};}
  if(mode==='opine'){if(a.done.opine)return {ok:0,m:'You gave your read already.'};a.done.opine=1;const good=chance(cl(0.5+a.q/300+(inf.known[a.who]?0.1:0),0.3,0.85));
    if(good){infAdd(2,a.who);G.logRes(WHO[a.who],`${nm} takes your read seriously.`);return {ok:1,m:`${nm} nods and writes it down. "Fair point." Influence +.`};}
    infAdd(1,a.who);return {ok:1,m:`${nm} listens, then explains what you missed. Not a loss: you learned the reason.`};}
  if(mode==='pitch'||mode==='decide'){if(G.heirTL()<1)return {ok:0,m:'You are not in a position to recommend moves yet. Earn the Assistant to the GM title.'};
    if(a.k==='talk')return {ok:0,m:'There is nothing to recommend here.'};
    if(inf.pw===S.week+S.season*40)return {ok:0,m:`${gm} has heard enough from you this week.`};inf.pw=S.week+S.season*40;S.adv.list.splice(i,1);inf.pitches++;
    if(mode==='decide'&&a.k==='cover'&&G.has('scoutAssign')){S.ss.scout=(S.ss.scout||0)+2;infAdd(3,a.who);G.logRes('Scouts','Coverage reassigned by your department.');return {ok:1,m:'You send the scouts to the thin regions. Your department, your call. Influence +.'};}
    const p0=G.heirPitchOdds(a);
    if(chance(p0)){inf.adopted++;infAdd(5,a.who);G.remember('gm','adopt',`You recommended: ${a.t}`,4);let m='';
      if(a.k==='bench'&&p){p.form=cl(p.form+0.25,-1,1);p.mor=cl(p.mor-4,0,100);S.lines=G.autoLines(S.tid);S.linesTid=S.tid;m=`${gm} sits ${p.n} for a game.`;}
      else if(a.k==='ltir'&&p){m=G.setLtir(p).m;}
      else if(a.k==='extend'&&p){p.extOK=1;m=`${gm} opens extension talks with ${p.n}.`;}
      else if(a.k==='swapUp'){const u=P(a.args.up),d=P(a.args.dn);if(u&&d&&chance(0.6+a.q/250)){const r1=G.sendDown(d),r2=G.callUp(u);m=`${r1.m} ${r2.m}`;}else m=`${gm} makes the call but the move does not stick.`;}
      else if(a.k==='cover'){S.ss.scout=(S.ss.scout||0)+1;m=`${gm} approves the extra scouting trips.`;}
      G.logRes('GM',m);return {ok:1,m:`${m} He credits you and ${nm}. Influence +5 (odds were ${Math.round(p0*100)}%).`};}
    infAdd(1);return {ok:1,m:`${gm}: "Noted. Not now." No harm done (odds were ${Math.round(p0*100)}%). Build more trust with ${WHO[a.who].toLowerCase()} first.`};}
  return {ok:0,m:'?'};};
/* ---------- heir actions tied to authority ---------- */
const add=a=>{G.AX.push(a);return a;};
const hr=S=>S.role==='heir'&&!S.hk.rebel;
add({id:'hStaff',ic:'🤝',t:'Time with staff',d:'Build trust with the people who run the hockey side.',ap:1,en:6,ok:S=>hr(S)&&S.age>=14,
 pick:()=>[{k:'ac',l:'Coaches: sit in on video and practice',s:'Assistant coach trust +'},{k:'tr',l:'Medical staff: learn injuries and recovery',s:'Trainer trust +'},{k:'cap',l:'Capology: learn contracts and the cap',s:'Capologist trust +'},{k:'sc',l:'Scouts: ride along and read reports',s:'Scouting trust +'}],
 run:k=>{const S=G.S;const inf=G.heirEnsure(S);inf.known[k]=true;infAdd(S.age<18?1.5:2.5,k);G.fx({rp:1});
  if(k==='sc'&&S.pros){const p=pick(S.pros);if(p)p.know=Math.min(100,(p.know||0)+4);}
  return {ac:'You spend an afternoon in the video room with the assistant coaches.',tr:'The trainer shows you how the week-to-week injury board works.',cap:'The capologist walks you through next year\'s commitments.',sc:'You read three scouting reports and the scout tells you which one is wrong.'}[k]+` Trust ${Math.round(inf.trust[k])}.`;}});
add({id:'hAsst',ic:'🗂️',t:'Brief the GM',d:'Assistant to the GM: prepare a one-page recommendation.',ap:1,en:8,ok:S=>hr(S)&&G.heirTL()>=1,
 pick:()=>[{k:'cap',l:'Cap outlook for next season',s:'Influence +, learn the cap'},{k:'pros',l:'Prospect rankings by region',s:'Influence +, prospect knowledge'},{k:'fa',l:'Free-agent targets',s:'Influence +, GM relationship'}],
 run:k=>{const S=G.S;infAdd(3);G.fx({pf:1,rp:1});G.remember('gm','brief','You briefed the GM.',3);if(k==='pros'&&S.pros)S.pros.forEach(p=>{p.know=Math.min(100,(p.know||0)+3);});return `Your one-pager goes to ${gmName()}. He reads it. Influence ${Math.round(S.inf.v)}.`;}});
add({id:'hDept',ic:'🏗️',t:'Run your department',d:'Director: set scouting priorities and development plans.',ap:1,en:8,ok:S=>hr(S)&&G.heirTL()>=2,
 pick:()=>[{k:'scout',l:'Set scouting priorities',s:'Prospect knowledge +'},{k:'dev',l:'Review development plans',s:'Prospect growth +'},{k:'hire',l:'Interview a regional scout',s:'Scouting network +'}],
 run:k=>{const S=G.S;G.fx({pf:2,rp:2});infAdd(2);if(k==='scout'&&S.pros)S.pros.forEach(p=>{p.know=Math.min(100,(p.know||0)+6);});if(k==='dev'){G.roster(S.tid).filter(p=>p.age<=22).forEach(p=>{p.pot=Math.min(99,(p.pot||p.ovr)+(chance(0.25)?1:0));});}if(k==='hire')S.ss.scout=(S.ss.scout||0)+2;return 'Your department, your plan. Nobody else signs off on it.';}});
/* path milestones + stage text with authority */
const hm0=G.heirMiles;G.heirMiles=()=>{const S=G.S,st=G.heirStage(),inf=(S.inf||{}).v||0;const m=hm0().slice();
  if(st==='college'){m.push(['Staff influence 20+ (Assistant to the GM)',inf>=20,`${Math.round(inf)}`]);}
  if(st==='exec'){m.unshift(['Staff influence 45+ (Director title)',inf>=45,`${Math.round(inf)}`]);}return m;};
G.HEIR_STAGE_AUTH={school:'Intern: observe, learn, give your read. No decisions.',college:'Assistant to the GM once earned: recommend moves to the GM.',exec:'Director of Player Development once earned: run your own department.',succ:'Board seat. Hockey decisions stay with the GM or president until you take the job.'};
const nw=G.nextWeek;G.nextWeek=(...a)=>{const r=nw(...a);try{if(G.S&&G.S.role==='heir'){G.heirEnsure(G.S);G.heirTitleCheck();}}catch(e){console.error(e);}return r;};
const hf0=G.AX.find(a=>a.id==='hFO');if(hf0){const r0=hf0.run;hf0.run=k=>{const m=r0(k);infAdd(2.5);return m;};}
/* ---------- role-fit variants for balancing events ---------- */
G.BAL_FOR={'BOARD BACKING':['agm','gm','president','headCoach'],'SPONSOR RENEWAL':['gm','president','owner'],'GOOD PRESS':null,'COST OVERRUN':['gm','president','owner'],'COLD STREAK':['videoCoach','asstCoach','ahlCoach','headCoach','agm','gm','president','owner'],'KEY INJURY':null};
G.balOk=ti=>{const S=G.S;if(ti==='GOOD PRESS')return G.has('press');if(S.role==='heir'&&['BOARD BACKING','SPONSOR RENEWAL','COST OVERRUN'].includes(ti))return false;const l=G.BAL_FOR[ti];return !l||l.includes(S.role);};
/* ---------- next generation ---------- */
G.kidEnsure=()=>{const S=G.S,L=S.love;if(!L||!L.kids)return;L.kids.forEach(k=>{if(k.int==null&&k.age>=16){const r=G.rnd();k.int=r<0.35?'team':r<0.60?'neutral':'none';}});};
const cs=G.continueSeason;G.continueSeason=(...a)=>{const S=G.S;const r=cs(...a);try{if(S.love&&S.love.kids){S.love.kids.forEach(k=>{k.age=(k.age||0)+1;});G.kidEnsure();G.nextGenCheck();}}catch(e){console.error(e);}return r;};
G.BOYS=['Sam','Noah','Max','Ben','Mason','Liam','Owen','Jack','Finn','Leo','Connor','Luke','Ethan'];G.kidG=k=>k.g||(G.BOYS.includes(k.n)?'m':'f');
G.PR={m:{s:'he',o:'him',p:'his',S:'He',P:'His'},f:{s:'she',o:'her',p:'her',S:'She',P:'Her'}};
G.nextGenCheck=()=>{const S=G.S;if(!['owner','president'].includes(S.role)||S.age<58||S.ngDone&&S.ngDone>=S.season-1)return;
  const kid=(S.love.kids||[]).filter(k=>k.age>=22&&!k.ngSeen).sort((a,b)=>b.age-a.age)[0];if(!kid)return;kid.ngSeen=true;S.ngDone=S.season;
  const pr=G.PR[G.kidG(kid)];
  if(kid.int==='none'){G.queueDyn({ti:'NEXT GENERATION',ic:'📇',tx:`${kid.n} (${kid.age}) tells you plainly that ${pr.s} doesn't want to run the team. ${pr.S} has ${pr.p} own career and ${pr.p} own plans.`,
    o:[['Respect it and name a successor to run the team',{act:'ngPres',args:{n:kid.n,g:G.kidG(kid)}},''],['Offer a small stake so the family stays involved',{act:'ngStake',args:{n:kid.n,g:G.kidG(kid)}},''],['Ask them to reconsider',{act:'ngPush',args:{n:kid.n,g:G.kidG(kid)}},'']]},null,false);}
  else if(kid.int==='team'){const son=G.kidG(kid)==='m';G.queueDyn({ti:'NEXT GENERATION',ic:'📇',tx:`${kid.n} (${kid.age}) wants to work in the family business and has the degree to start. It is a good time to plan the handoff.`,
    o:[son?[`Hand over the team and continue as ${kid.n}`,{act:'ngPlay',args:{n:kid.n,g:'m'}},'']:[`Name ${kid.n} to the board`,{fm:4,ow:1,act:'ngBoard',args:{n:kid.n,g:'f'}},''],[`Start ${pr.o} in the front office and wait`,{fm:3,ow:1},`${pr.S} starts on Monday.`]]},null,false);}
  else{G.queueDyn({ti:'NEXT GENERATION',ic:'📇',tx:`${kid.n} (${kid.age}) hasn't decided. A summer in the front office might help.`,o:[['Offer a summer internship',{fm:2},'They accept. You will find out.'],['Leave it alone',{},'You leave it.']]},null,false);}};
Object.assign(G.ACT,{
 ngPres:a=>{G.fx({fm:3});G.S.web.hist.push({s:G.S.season,t:`${a.n} chose a different career. You named a successor outside the family.`});return `${a.n} thanks you. A search committee starts looking for a team president. The family keeps its shares.`;},
 ngStake:a=>{const S=G.S;const pct=2;if(S.stake&&S.stake.pct>pct+10){S.stake.pct=+(S.stake.pct-pct).toFixed(2);}G.fx({fm:5});return `${a.n} accepts ${pct}% as a gift and no obligations. Family relationships improve.`;},
 ngPush:a=>{const S=G.S;G.fx({fm:-4});const k=(S.love.kids||[]).find(x=>x.n===a.n);if(k&&chance(0.2)){k.int='neutral';return `${a.n} says ${(G.PR[a.g]||G.PR.m).s} will think about it.`;}return `${a.n} stays firm. You let it drop.`;},
 ngBoard:a=>{G.fx({fm:4});return `${a.n} joins the board. The family keeps the team in good hands.`;},
 ngPlay:a=>G.playAsNext(a.n)});
G.playAsNext=name=>{const S=G.S,L=S.love,kid=(L.kids||[]).find(x=>x.n===name);if(!kid)return 'No such heir.';const old=S.name,oldAge=S.age;
  S.gen=(S.gen||1)+1;S.name=kid.n;S.age=Math.max(22,kid.age);S.heir=true;S.role='heir';S.hk={grades:75,shadow:3,intern:2,dinner:2,jr:2,biz:3,fo:3,board:0,rebel:false,notes:[],tl:1};S.inf={v:25,trust:{ac:15,tr:15,cap:15,sc:15},known:{},pitches:0,adopted:0,pw:-1};
  S.cash=+(S.cash*0.4).toFixed(4);S.m.owner=70;S.fam=null;S.disowned=false;S.sab=null;S.quit=null;S.fired=null;S.side=null;S.stake={tid:S.tid,pct:0,cost:0};S.trust={tid:S.tid,pct:30};
  L.kids=(L.kids||[]).filter(x=>x!==kid);L.status='single';S.contacts=S.contacts.filter(c=>c.k!=='partner');
  G.famEnsure(S);S.fam.dad={n:old,age:oldAge,health:70,rel:70};S.web.hist.push({s:S.season,t:`Generation ${S.gen}: ${kid.n} takes over from ${old}`});G.syncStaff();G.mkObj();
  return `You are now ${kid.n}, ${S.age}, the owner's child. ${old} stays on as chair. You start as Assistant to the GM with a 30% family trust. Earn the rest.`;};
})(window.G=window.G||{});
/* ---------- money display: exact dollars, header 2 decimals, weekly change ---------- */
(function(G){
G.$exact=m=>{m=+m;if(!isFinite(m))return '$0';const d=Math.round(Math.abs(m)*1e6);return (m<0&&d>0?'-':'')+'$'+d.toLocaleString('en-US');};
G.$delta=m=>{m=+m;if(!isFinite(m)||Math.round(Math.abs(m)*1e6)===0)return '$0';return (m>0?'+':'-')+G.$exact(Math.abs(m)).replace('-','');};
G.$hdr=m=>{m=+m;if(!isFinite(m))return '$0';const a=Math.abs(m),s=m<0?'-':'';
  if(a<999.995)return G.$(m);
  const U=[[1e9,'Qa'],[1e6,'T'],[1e3,'B']];
  for(const [d,u] of U){if(a>=d){let v=a/d;if(+v.toFixed(2)>=1000&&d<1e15){const nx=U[U.findIndex(x=>x[0]===d)-1];return s+'$'+(a/nx[0]).toFixed(2)+nx[1];}return s+'$'+v.toFixed(2)+u;}}
  return G.$(m);};
const nw=G.nextWeek;G.nextWeek=(...a)=>{const S=G.S;const c0=S?S.cash:0,n0=S?G.netWorth():0;const r=nw(...a);
  try{const T=G.S;if(T&&T===S){T.cashWk=+(T.cash-c0).toFixed(6);T.nwWk=+(G.netWorth()-n0).toFixed(6);T.wkN=(T.wkN||0)+1;}}catch(e){}
  return r;};
})(window.G=window.G||{});
