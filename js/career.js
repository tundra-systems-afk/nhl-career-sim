/* Career state machine: roles, promotions, job market, poaching, season review. */
(function(G){
'use strict';
const {rnd,ri,pick,cl,chance}=G;
const R=G.ROLES,A=G.ACT;
const tierOf=r=>R[r].tier;
G.rankTeams=()=>{const S=G.S;return S.teams.map(t=>({id:t.id,r:G.trat(t.id)})).sort((a,b)=>b.r-a.r).map(x=>x.id);};
G.teamRank=tid=>G.rankTeams().indexOf(tid)+1;
G.tag=(role)=>{const a=tierOf(role),b=G.tier();if(role==='ahlCoach'&&b>=2&&G.S.role!=='ahlCoach')return 'Down';return a>b?'Up':a===b?'Lateral':'Down';};
G.mkOffer=(tid,role,free)=>{const S=G.S,t=S.teams[tid],tag=G.tag(role);
  return {id:'o'+tid+role,tid,role,tag,free:!!free,pay:+(R[role].pay*(1+S.h.rep/250)*(tag==='Up'?1.15:tag==='Down'?0.75:1)).toFixed(3),
   desc:`${t.city} ${t.nick} · ${G.rec(t)} · rated #${G.teamRank(tid)}`};};
G.makeOffers=free=>{
  const S=G.S,mt=free&&S.fired?tierOf(S.fired.role):G.tier(),tr=R[S.role].tr;S.offers=[];
  if(S.role==='owner'||S.role==='heir'&&!free)return;
  const rk=G.rankTeams();const good=new Set(rk.slice(0,12));
  const roles=Object.keys(R).filter(r=>r!=='owner'&&r!=='heir'&&(R[r].tr===tr||(tr==='c'&&r==='gm'&&mt>=3)));
  const pool=()=>G.shuf(S.teams.filter(t=>t.id!==S.tid&&(!good.has(t.id)||chance(Math.max(0.1,1-0.3*S.burned))))); // burned bridges: only bad teams
  const add=(cat,n)=>{
    const rs=roles.filter(r=>r!=='ahlCoach'&&(cat==='Up'?tierOf(r)===mt+1:cat==='Lateral'?tierOf(r)===mt:tierOf(r)===mt-1&&mt>1));
    if(cat==='Down'&&tr==='c'&&mt>=2)rs.push('ahlCoach');
    if(!rs.length)return;pool().slice(0,n).forEach(t=>{const r=pick(rs);S.offers.push(G.mkOffer(t.id,r,free));});};
  if(S.h.rep>=35||free&&S.h.rep>=25)add('Up',S.h.rep>70?2:1);
  add('Lateral',2);add('Down',2);
  if(S.burned>=2){S.offers=S.offers.filter(o=>!good.has(o.tid));}
  if(S.offers.length<2){const t=pick(S.teams.filter(t=>t.id!==S.tid));S.offers.push(G.mkOffer(t.id,Object.keys(R).find(r=>R[r].tr===tr&&tierOf(r)===Math.max(1,mt-1))||'scout',free));}
};
G.permFlow=o=>{ // ask boss etc. (mid-season, not free)
  const S=G.S;
  if(o.free||S.fired||S.phase==='review'||o.tag==='Down'){return G.takeJob(o);}
  G.queueDyn(G.askCard(o),null,true);return 'Asking for permission…';};
G.askCard=o=>{const S=G.S,t=S.teams[o.tid],boss=G.bossName();
  return {ti:`${t.city.toUpperCase()} WANTS TO INTERVIEW YOU`,ic:'📞',tx:`The ${t.city} ${t.nick} (${G.rec(t)}) want to interview you for ${R[o.role].t} (${o.tag.toUpperCase()}). ${o.tag==='Lateral'?'Lateral moves are usually blocked mid-season.':'Promotions are usually allowed.'} Your boss is ${boss}.`,
   o:[[`Ask ${boss} for permission`,{act:'permAsk',args:{o}},''],['Interview behind his back (risky)',{act:'permSneak',args:{o}},''],['Not interested',{},'You pass. Quietly.']]};};
Object.assign(A,{
 permAsk:a=>{const S=G.S,o=a.o,up=o.tag==='Up',r=rnd(),g=up?0.65:0.15,c=up?0.2:0.15,boss=G.bossName();
  if(r<g){G.queueDyn(G.interviewCard(o),null,true);return `${boss} grants permission. "Don't make me regret it."`;}
  if(r<g+c){const canPromo=G.tier()<5&&R[S.role].next&&chance(0.55);
    G.queueDyn({ti:'THE COUNTER-OFFER',ic:'💸',tx:canPromo?`${boss} counters: promote you to ${R[R[S.role].next].t} on the spot, if you stay.`:`${boss} counters: a 35% raise and a better parking spot if you stay.`,
      o:[['Accept the counter, stay',{act:'counter',args:{promo:canPromo}},''],['Go interview anyway',{rp:-3,lk:-3,act:'goInterview',args:{o}},'']]},null,true);return `${boss} would rather keep you. They\'re countering.`;}
  S.ss.blocked++;G.fx({lk:-6,rp:-4});return `${boss} BLOCKS it. Chemistry and loyalty take a hit (Locker -6, Rep -4).`;},
 permSneak:a=>{const S=G.S;if(chance(0.4-S.h.conn/400)){S.burned++;G.fx({rp:-15,ow:-8,lk:-6});return 'CAUGHT. Somebody saw you leave the interview. Rep -15, Owner -8, Locker -6. Burned bridge.';}
  G.queueDyn(G.interviewCard(a.o),null,true);return 'Nobody noticed. The interview is in a parking garage. Very cinematic.';},
 goInterview:a=>{G.queueDyn(G.interviewCard(a.o),null,true);return 'You go to the interview.';},
 counter:a=>{const S=G.S;if(a.promo){S.role=R[S.role].next;G.syncStaff();G.say('promo',{});return `Promoted to ${R[S.role].t}.`;}S.job.raise=(S.job.raise||1)*1.35;G.fx({rp:3});return 'Raise accepted. The parking spot has a sign.';},
 takeJobA:a=>G.takeJob(a.o),
 takeInterim:a=>{const S=G.S,t=G.my();S.role=a.role;S.flags.interim=true;S.ss.interim={w:t.w,l:t.l,otl:t.otl};G.syncStaff();G.fx({rp:4,pf:2});S.h.perf=cl(S.h.perf,45,100);return `You are the interim ${R[a.role].t}.`;},
});
G.interviewCard=o=>{const S=G.S,t=S.teams[o.tid],ok=chance(0.35+S.h.rep/200+S.h.conn/500+(o.tag==='Up'?0:0.2));
  if(!ok)return {ti:'THE INTERVIEW',ic:'🪑',tx:`${t.gm} loved the energy. They hired a guy named Brad. Brad has 8 more years and a better suit.`,o:[['Shrug it off',{rp:-1},'Next time.']]};
  return {ti:'THE OFFER',ic:'📜',tx:`${t.city} offers: ${R[o.role].t} (${o.tag.toUpperCase()}), ${G.$(o.pay)}/yr. They're ${G.rec(t)}, rated #${G.teamRank(o.tid)}. You'd inherit that record. A turnaround makes you; a flop tags you as the guy who abandoned his old team.`,
   o:[['Accept — switch teams now',{act:'takeJobA',args:{o}},''],['Stay put',{rp:-1},'You stay. They say they\'ll "keep your number."']]};};
G.takeJob=o=>{
  const S=G.S,old=G.my(),mid=(S.phase==='reg')&&!S.fired;
  S.job.prev={tid:S.tid,role:S.role,week:S.week,pct:G.pct(old)};
  if(mid&&o.tag!=='Down'&&!o.free){S.ss.abandon={tid:old.id,week:S.week};}else if(mid&&o.tag==='Down'){S.ss.abandon={tid:old.id,week:S.week,down:1};}
  S.tid=o.tid;S.role=o.role;const nt=G.my();
  S.ss.joinTid=o.tid;S.ss.joinW=nt.w;S.ss.joinL=nt.l;S.ss.joinO=nt.otl;S.ss.joinWk=S.week;S.ss.joinPct=G.pct(nt);
  S.m.owner=50;S.m.locker=45;S.m.fans=50;S.job={raise:1,prev:S.job.prev,demo:o.tag==='Down'?(R[o.role].t.includes('AHL')||o.tid>=0&&G.teamRank(o.tid)>16?{kind:'rebuild'}:{kind:'contender'}):null};
  if(o.tag==='Down'&&G.teamRank(o.tid)<=8)S.job.demo={kind:'contender'};
  S.fired=null;S.offers=[];S.mods=[];S.queue=[];G.syncStaff();S.ss.rival=null;
  if(S.rev)S.rev.moved=true;
  G.fx({md:o.tag==='Down'?-2:2});
  return `You are now the ${R[o.role].t} of the ${nt.city} ${nt.nick} (${G.rec(nt)}).`;};

/* --- shortcuts that cost relationships --- */
G.backstab=()=>{const S=G.S,boss=G.bossName();if(S.role==='heir')return {ok:0,m:'You can\'t backstab Dad. (You could try. Thanksgiving would be tense.)'};if(!R[S.role].next||G.tier()>=5)return {ok:0,m:'No one above you to stab. Yet.'};
  if(S.flags.stabbed===S.season)return {ok:0,m:'One betrayal per season. The knife needs sharpening.'};S.flags.stabbed=S.season;S.burned++;G.resetD();
  if(chance(0.22+S.h.conn/200+S.h.rep/400)){const nr=R[S.role].next;S.role=nr;G.syncStaff();G.fx({rp:-10,cn:-8,lk:-4,ow:6,pf:3});S.flags.interim=true;S.ss.interim={w:G.my().w,l:G.my().l,otl:G.my().otl};return {ok:1,m:`${boss} is out. Quietly, with a box. You are now ${R[nr].t} (interim). Burned bridge: future offers from good teams shrink.`};}
  G.fx({rp:-15,ow:-10,lk:-5,cn:-5});return {ok:1,m:`The owner told ${boss}. ${boss} told everyone. Rep -15, Owner -10. Burned bridge.`};};
G.leakMedia=()=>{const S=G.S,boss=G.bossName();if(S.role==='heir')return {ok:0,m:'Leak about Dad? Your allowance says no.'};if(S.flags.leaked===S.season)return {ok:0,m:'Already leaked this season.'};S.flags.leaked=S.season;S.burned++;G.resetD();
  if(chance(0.5)){G.fx({md:6,rp:-6,cn:-4,ow:-2});return {ok:1,m:`Your anonymous source ran. ${boss} is "under pressure." (Media +6, Rep -6, burned bridge.)`};}
  G.fx({md:-10,rp:-10,ow:-6});return {ok:1,m:'The leak was traced by a font. Media -10, Rep -10, Owner -6.'};};

/* --- weekly events --- */
G.weeklyEvents=()=>{
  const S=G.S,t=G.my();
  if(S.suspended>0)S.suspended--;
  if(S.ss.dmg&&S.ss.dmg.length){G.info('SOLD DAMAGED GOODS',`A player you sold to ${S.ss.dmg[0]} got hurt right after. Their GM is telling everyone. Rival memory: -9.`,'🩹');S.ss.dmg=[];}
  // internal vacancy => interim promotion
  const vm={asstCoach:'headCoach',ahlCoach:'headCoach',agm:'gm',scout:'dirScout',videoCoach:'asstCoach'};
  if(vm[S.role]&&S.week>=9&&S.week<=22&&!S.ss.vac&&G.pct(t)<0.47&&chance(0.22)){S.ss.vac=1;const nr=vm[S.role],boss=G.bossName();
    G.queueDyn({ti:`${boss.toUpperCase()} IS FIRED`,ic:'🪓',tx:`${G.theNick(t).replace(/^t/,'T')} fired ${boss} after another loss. The owner asks: "Can you step in as ${R[nr].t} for now?" Your name is not on the list. It's on a Post-it.`,
      o:[[`Take the ${R[nr].t} job (interim)`,{act:'takeInterim',args:{role:nr},flag:S.role==='agm'?'gmFlamed':'',ow:3},''],['Decline: stay in your lane',{rp:-2},'Loyal. Slightly timid.']]});}
  // poaching from AI teams
  if(S.week>=6&&S.week<=22&&!S.ss.poachPending&&(S.ss.poachN||0)<2&&chance(0.2)&&S.role!=='owner'&&S.role!=='heir'){
    const tr=R[S.role].tr,mt=G.tier();const roles=Object.keys(R).filter(r=>r!=='owner'&&r!=='heir'&&(R[r].tr===tr||(tr==='c'&&r==='gm'&&mt>=3)));
    const ok=roles.filter(r=>{const d=tierOf(r)-mt;return d===0||d===1||(d===2&&S.h.rep>=70);});
    const bad=S.teams.filter(x=>x.id!==S.tid&&G.pct(x)<0.42&&x.w+x.l+x.otl>10);
    if(ok.length&&bad.length){const v=pick(bad),r=pick(ok);const o=G.mkOffer(v.id,r,false);S.ss.poachN=(S.ss.poachN||0)+1;
      const fired=R[r].tr==='c'?'coach':'GM';
      G.queueDyn(Object.assign(G.askCard(o),{ti:`${v.city.toUpperCase()} FIRES THEIR ${fired.toUpperCase()}`,tx:`The ${v.city} ${v.nick} (${G.rec(v)}) just fired their ${fired}. League etiquette: they've asked ${G.bossName()}'s permission to interview you for ${R[r].t} (${o.tag.toUpperCase()}). ${o.tag==='Lateral'?'Lateral moves are usually blocked.':'Promotions are usually allowed.'}`}));}}
  G.pollCards(0.8);
  if(G.tier()>=4&&S.week===12&&!S.ss.seen.tvNational)G.draw('tvNational');
};

/* --- season review --- */
G.runDraft=()=>{const S=G.S;const rows=[];let score=0;const q=0.34+S.ss.scout*0.035+S.h.rep/400;
  [[1,12],[2,9],[4,7],[6,6],[7,5]].forEach(([rd,pts])=>{const pan=chance(Math.max(0.08,q-rd*0.04));const steal=pan&&rd>=6&&chance(0.4);const nm=G.name(pick(G.NATW));const add=pan?pts+(steal?12:0):0;score+=add;rows.push({rd,nm,pan,steal,add});});
  return {rows,score};};
G.review=()=>{
  const S=G.S,t=G.my(),rl=S.role,Rr=R[rl],po=S.po||{};if(S.rev&&S.rev.season===S.season)return S.rev;
  const wp=G.pct(t),made=!!po.made&&po.in,won=po.won||0,prof=t.profit,m=S.m,h=S.h;
  const lines=[],L=(tx,ok)=>{lines.push({t:tx,ok:!!ok});return !!ok;};
  let need=[];let draft=null;const ahlP=S.ss.ahl.w/Math.max(1,S.ss.ahl.w+S.ss.ahl.l);
  const interimOK=S.flags.interim&&wp>=0.5;
  switch(rl){
   case 'videoCoach':need=[L(`Team win% ≥ .500 (${wp.toFixed(3)})`,wp>=.5||h.perf>=62),L('Head coach backs you (rep ≥ 50)',h.rep>=50)];break;
   case 'asstCoach':need=[L('Won in the AHL / took over mid-season',S.flags.ahlWin||interimOK||ahlP>=0.58),L('Locker-room loyalty ≥ 55',m.locker>=55),L('Reputation ≥ 55',h.rep>=55)];break;
   case 'ahlCoach':need=[L(`AHL win% ≥ .580 (${ahlP.toFixed(3)})`,ahlP>=0.58),L('Locker room ≥ 50',m.locker>=50)];break;
   case 'headCoach':need=[L('Made the playoffs',made),L('Won a round',won>=1),L('Reputation ≥ 65',h.rep>=65)];break;
   case 'scout':case 'dirScout':draft=G.runDraft();need=[L(`Draft class score ≥ 30 (${draft.score})`,draft.score>=30),L('Reputation ≥ 40',h.rep>=40)];break;
   case 'agm':need=[L('Owner trust ≥ 60',m.owner>=60),L('Smart trades: profit > $0',S.ss.tradeProfit>0),L('…or the sitting GM flamed out',S.flags.gmFlamed)];need=[need[0]&&(need[1]||need[2])];break;
   case 'gm':need=[L('Made the playoffs',made),L('Healthy books (profit ≥ 0)',prof>=0),L('Fans ≥ 55',m.fans>=55),L('Owner ≥ 55',m.owner>=55)];break;
   case 'president':need=[L(`Controlling interest ≥ 51% (you control ${G.control()}%: yours ${S.stake.pct}% + group ${S.group.tid===S.tid?S.group.pct:0}%${S.trust?' + trust '+S.trust.pct+'%':''})`,G.control()>=51)];break;
   case 'owner':need=[L('Own the place',true)];break;
   case 'heir':need=[L(`Age ≥ 22 to join the front office (${S.age})`,S.age>=22),L('Dad (owner) trust ≥ 50',m.owner>=50)];break;
   default:need=[L('Own the place',true)];}
  const fails=need.filter(x=>!x).length;
  let ready=fails===0;let stretch=false;
  if(!ready&&fails===1&&h.conn>=45&&Rr.next&&rl!=='president'){ready=true;stretch=true;lines.push({t:'Connections ≥ 45 pull a favor (one miss forgiven)',ok:true});}
  const boss=0.35*m.owner+0.25*h.perf+0.25*h.rep+0.15*wp*100;
  const floor=G.tier()<=1?22:G.tier()<=3?30:36;
  const roleHead=G.ROLES[rl];
  let res='kept',txt='';
  if(m.owner<8||boss<floor){res='fired';txt='The boss review was short: "We\'re going in a different direction." The direction was out.';}
  else if(ready&&Rr.next){res='promoted';txt=stretch?'You missed a box, but your connections vouched for you.':'The boss review loved you.';}
  else {res='kept';txt=rl==='president'?'The board won\'t hand you the franchise without 51% control. Pitch investors, buy blocks (Me → Cap table), or take on debt.':'You\'re kept on. Contract renewed with a small raise.';}
  // turnaround / abandon
  let extra=[];
  if(S.ss.abandon&&S.ss.joinTid!=null&&!S.ss.abandon.down){
    const gp=(t.w-S.ss.joinW)+(t.l-S.ss.joinL)+(t.otl-S.ss.joinO)||1,np=((t.w-S.ss.joinW)+0.4*(t.otl-S.ss.joinO))/gp;
    if((made&&S.ss.joinPct<0.5)||np>=S.ss.joinPct+0.15){S.h.rep=cl(S.h.rep+20,0,100);G.fx({md:8,fn:6});extra.push('TURNAROUND: you rescued a bad team. Reputation +20.');S.legacy+=5;}
    else if(!made&&np<0.45){S.tags.push('abandoned');G.fx({md:-12,fn:-10,rp:-6});G.rel(S.ss.abandon.tid,-40);extra.push(`Tagged as the guy who "abandoned his old team." Media -12, Fans -10, and ${S.teams[S.ss.abandon.tid].city} will remember (rival grudge -40).`);}
  }
  if(S.job.demo&&po.champ===S.tid&&S.job.demo.kind==='contender'){S.cash=+(S.cash+R[rl].pay*0.5).toFixed(4);S.legacy+=10;extra.push('RING BONUS for chasing a Cup from a lower rung. Legacy +10.');}
  if(S.job.demo&&S.job.demo.kind==='rebuild')extra.push('Rebuilding reputation: demotion pays back as +reputation each week.');
  if(po.champ===S.tid)extra.push('🏆 YOU WON THE CUP.');
  if(res==='fired'){S.fired={reason:txt,role:rl,tid:S.tid,week:S.week,season:true};G.makeOffers(true);}
  S.rev={season:S.season,res,txt,lines,extra,draft,next:Rr.next,rl,stats:{rec:G.rec(t),pts:G.pts(t),made,won,champ:po.champ===S.tid,prof:+prof.toFixed(1),boss:Math.round(boss),nw:G.netWorth()},god:S.ss.godUsed};
  S.seasonHist.push({season:S.season,team:t.ab,role:Rr.t,res,rec:G.rec(t),god:!!S.ss.godUsed,po:made?(po.champ===S.tid?'Champions':`Round ${won+1}`):'Missed'});
  if(S.ss.godUsed)S.godSeasons.push(S.season);
  if(res==='promoted')G.say('promo',{});
  if(res!=='fired'&&!S.rev.moved)G.makeOffers(true);
  return S.rev;
};
G.continueSeason=()=>{
  const S=G.S,rev=S.rev;if(!rev)return;
  if(rev.res==='promoted'&&!rev.moved){S.role=rev.next;S.h.rep=cl(S.h.rep+4,0,100);S.job={raise:1.4,prev:null};S.m.owner=Math.max(S.m.owner,50);S.m.locker=cl(S.m.locker,45,70);}
  else if(rev.res==='kept'){S.job.raise=(S.job.raise||1)*1.05;}
  G.syncStaff();
  S.seasonCash=S.cash;
  S.age++;S.season++;S.flags.interim=false;S.flags.ahlOffer=S.role==='ahlCoach';S.flags.ahlWin=false;S.flags.gmFlamed=false;S.flags.champ=false;
  // player aging / retirement
  S.players=S.players.filter(p=>{p.age++;const d=p.tm===S.tid?0:p.age<=24?ri(0,4):p.age<=29?ri(-1,2):ri(-3,0);p.ovr=cl(p.ovr+d,45,95);p.form=0;p.rum=0;p.inj=0;p.ltir=false;p.home=Math.max(0,p.home-20);
    if(p.tm==='free'||p.tm==='khl')return false;if(p.age>=38&&chance(0.6)){const n=G.genPlayer(p.tm,p.ovr-3,p.nat,p.pos);n.age=ri(19,23);S.players.push(n);return false;}return true;});
  S.teams.forEach(t=>{t.adj=(t.adj||0)*0.5+G.gauss()*0.8;t.tv.rev=+(t.tv.rev*1.03).toFixed(1);t.tv.base=+(t.tv.base*1.03).toFixed(1);});
  S.capBonus=+(S.capBonus*1.03+1.2).toFixed(1);
  ['owner','locker','fans','media','family'].forEach(k=>{S.m[k]=Math.round(S.m[k]*0.8+55*0.2);});
  S.stress=Math.max(10,S.stress-20);S.energy=100;S.rev=null;S.ss=null;S.fired=null;S.suspended=0;S.job.raise=S.job.raise||1;
  G.initSeason();G.say('start',{});
};
G.retire=()=>{G.S.over=true;};
})(window.G=window.G||{});
