/* v2.4: role fit (every role sees only what that job controls), role-flavored cards and press,
   new low-rung actions, player attributes, staff advisors, custom trade builder, hub result log. */
(function(G){
'use strict';
const {ri,pick,cl,chance,shuf}=G;
const P=id=>G.P(id);
const R=G.ROLES;
G.VER='2.4';
const role=(...rs)=>S=>rs.includes(S.role);
/* ---------- who controls what ---------- */
G.TRADERS=['gm','president'];              // full trade powers
G.PITCHERS=['agm','headCoach'];            // can pitch a deal to the GM
G.canTrade=()=>G.TRADERS.includes(G.S.role)||G.godPow();
G.canPitchTrade=()=>G.PITCHERS.includes(G.S.role);
G.canSign=()=>['gm','agm','president'].includes(G.S.role)||G.godPow();
G.canRoster=()=>['gm','agm','president'].includes(G.S.role)||G.godPow();
G.canLines=()=>G.S.role==='headCoach'||G.godPow();
G.canScoutAssign=()=>['dirScout','gm','agm','president'].includes(G.S.role)||G.godPow();
G.canAhl=()=>['ahlCoach','agm','gm','president'].includes(G.S.role)||G.godPow();
G.canDraft=()=>['scout','dirScout','agm','gm','president'].includes(G.S.role);
G.hasPress=()=>['headCoach','ahlCoach','gm','president','owner','heir'].includes(G.S.role);
G.teamTabs=()=>{const r=G.S.role,t=[['market','Market'],['roster','Roster'],['lines','Lines'],['farm','Pipeline'],['fa','Free agents'],['scout','Scouting']];
  if(['scout','dirScout','agm','gm','president'].includes(r)||G.godPow())t.push(['abroad','Overseas']);return t;};
/* buying/selling outside your job is refused at the engine level too */
const buy0=G.buy;G.buy=(pid,sh)=>{const S=G.S;if(!G.canTrade()&&!G.canPitchTrade())return {ok:0,m:'Trades are the GM\'s call, not yours.'};const r=buy0(pid,sh);if(r&&r.ok)G.logRes('Trade',r.m);return r;};
const sell0=G.sell;G.sell=(id,b,sh)=>{if(!G.canTrade()&&!G.canPitchTrade())return {ok:0,m:'Trades are the GM\'s call, not yours.'};const r=sell0(id,b,sh);if(r&&r.ok)G.logRes('Trade',r.m);return r;};
const sa0=G.scoutAbroad;if(sa0)G.scoutAbroad=()=>{const r=G.S.role;if(!['scout','dirScout','agm','gm','president'].includes(r)&&!G.godPow())return {ok:0,m:'Overseas scouting belongs to the front office.'};return sa0();};
G.ovrT=o=>o>=90?'t9':o>=80?'t8':o>=70?'t7':o>=60?'t6':'t5';
G.ovrB=(o,pot,cls)=>`<span class="ob ${G.ovrT(o)} ${cls||''}"><b>${Math.round(o)}</b>${pot&&pot>o?`<small>POT ${Math.round(pot)}</small>`:''}</span>`;
G.logRes=(t,m)=>{const S=G.S;if(!S||!m)return;S.alog=S.alog||[];S.alog.unshift({w:S.week,t,m:String(m).slice(0,220)});S.alog=S.alog.slice(0,16);};

/* ---------- card role fit ---------- */
const C3=['headCoach','asstCoach','ahlCoach'],OPS=['gm','president'],FO=['gm','agm','president'],BIZ=['president','owner'],MEDIA=['headCoach','ahlCoach','gm','president','owner','agm'],SC=['scout','dirScout','agm','gm'];
G.CARD_ROLES={film:['videoCoach','asstCoach'],starOut:OPS,starBluff:['headCoach','gm','president'],ownerNephew:['gm','agm','president','dirScout'],practiceFight:[...C3,'gm'],
 relocation:[...BIZ,'gm'],tvLocal:BIZ,streamBacklash:BIZ,tvNational:[...BIZ,'gm'],europeTrip:SC,visa:FO,homesick:[...C3,'gm','agm'],language:[...C3,'gm','agm','videoCoach'],khl:FO,
 agentHoldout:OPS,rivalCall:FO,rumorMill:FO,coachFeud:['gm','president','owner'],injury:OPS,mascot:['gm','president','owner'],stadium:[...BIZ,'gm'],sponsor:[...BIZ,'gm'],draftDay:SC,
 radio:MEDIA,cousin:['gm','president','owner','headCoach'],briefcase:['gm','agm','president','dirScout'],memo:['gm','president','owner','agm','headCoach'],banner:['headCoach','gm','president','owner'],
 ownerText:['headCoach','gm','president','agm'],beer:BIZ,throwback:[...BIZ,'gm'],hazing:[...C3,'gm'],goalie:OPS,phenom:FO,deadline:OPS,capCrunch:FO,partnerMeddle:[...BIZ,'gm'],wonderKid:MEDIA,
 captainCoup:['headCoach','gm','president'],mystery:['scout','dirScout','agm'],owlRed:['gm','president'],presser:['headCoach','ahlCoach','gm','president','owner'],investors:BIZ,
 powerPlay:['videoCoach','asstCoach'],sleepover:[...C3,'videoCoach','gm'],blog:FO,charity:['gm','president','owner','headCoach'],bigGame:[...C3,'gm'],sixthSense:['scout','dirScout','agm'],
 veteranRetire:OPS,unionStrike:['gm','president','owner'],slump:['headCoach','ahlCoach'],heater:C3,agentPlay:FO,ltirCard:OPS,rumorPrice:FO};
G.cardFits=c=>{const S=G.S;if(!c||S.god&&S.godAllCards)return true;const rs=G.CARD_ROLES[c.id];return !rs||rs.includes(S.role);};
const el0=G.eligible;G.eligible=c=>{if(!G.cardFits(c))return false;
  if(c.id==='powerPlay'){const S=G.S;if(S.ss.seen[c.id]||!['videoCoach','asstCoach'].includes(S.role))return false;return true;}return el0(c);};
// scheduled cards: swap in the version that fits your job (or skip)
G.FLAV={deadline:{videoCoach:'vcDeadline',asstCoach:'vcDeadline',headCoach:'hcDeadline',ahlCoach:'hcDeadline',scout:'scDeadline',dirScout:'scDeadline',agm:'agmDeadline'},tvLocal:{}};
G.pollCards=()=>{const S=G.S;let sc=S.sched&&S.sched[S.week];if(sc&&S.phase==='reg'){const c=G.DECK.find(x=>x.id===sc);if(c&&!G.cardFits(c)){sc=(G.FLAV[sc]||{})[S.role]||null;}
    if(sc&&!S.ss.seen[sc])G.draw(sc);}if(chance(S.phase==='po'?0.35:0.28))G.draw();};
const K=(id,ro,ti,ic,tx,o,extra)=>G.DECK.push(Object.assign({id,ro,ti,ic,tx,o,t:[1,6]},extra||{}));
K('vcDeadline',['videoCoach','asstCoach'],'Deadline Additions','🎞️','The GM added two players at the deadline. Neither knows the breakout, the forecheck or where the coffee is.',
 [['Build them a 20-minute system primer',{pf:2,lk:2,st:3},'They run the breakout right on day one. The coach noticed who made the tape.'],['Clip their old team\'s habits for the D',{pf:1,rp:1},'Useful. Slightly creepy. Useful.'],['Stay on the opponent tape',{pf:1},'Your pre-scouts stay sharp. The new guys figure it out.']]);
K('hcDeadline',['headCoach','ahlCoach'],'Deadline Week','📞','The GM asks what you need before the deadline. He says "no promises" twice.',
 [['Ask for a top-four defenceman',{pf:1,rp:1,ow:-1},'He writes it down. The owner hears you asked.'],['"Stand pat. I believe in this room."',{lk:4},'The room hears about it by lunch.'],['Ask for a rental scorer',{fn:2,lk:-1},'Fans love the energy. The fourth line reads it as a threat.']]);
K('scDeadline',['scout','dirScout'],'Deadline Homework','🧳','The GM wants a report on three trade targets by Friday. Two of them play in the same city on the same night.',
 [['Split the games, two periods each',{pf:2,st:4},'Thorough. Exhausting. Your report is the one he reads.'],['Watch one live, one on video',{pf:1},'Solid work. Nobody complains.'],['Lean on a friend\'s notes',{cn:2,pf:-1},'Fast. One note says "good hair".']]);
K('agmDeadline',['agm'],'Deadline War Room','🧮','The GM is on three phones. He hands you the cap sheet and says "make it work".',
 [['Find room with a conditional pick',{pf:2,ow:1},'Clever. Legal. The GM steals the credit gently.'],['Flag the risk in writing',{rp:1,pf:1},'Covered. If it goes wrong, you said so.'],['Let him freelance',{ow:-1},'He overpays. You saw it coming.']]);
K('vcStaff',['videoCoach'],'Two Bosses, One Laptop','💻','The head coach wants the penalty-kill tape by 6 a.m. The assistant wants the power-play tape by 6 a.m. You have one laptop.',
 [['PK first: the head coach signs your checks',{pf:1,cn:-1},'Smart politics. The assistant sulks.'],['Pull an all-nighter and do both',{pf:2,st:6},'Both on time. You are a ghost.'],['Ask them to sort it out',{cn:1},'They do. It takes an hour of your morning.']],{w:1.2});
K('vcSoftware',['videoCoach','asstCoach'],'New Tracking Software','🛰️','The league\'s new puck-tracking feed is live. Nobody on staff knows how to use it.',
 [['Learn it on your own time',{pf:2,st:4},'By week\'s end you are the only one who can run it.'],['Ask for a training budget',{rp:1},'Approved. Slowly.'],['Stick with the old tools',{},'Fine for now.']]);
K('acPairs',['asstCoach'],'The D-Pair Debate','🧊','The head coach wants to split your best defence pair to "spread the wealth".',
 [['Show him the shot-share numbers',{pf:2,rp:1},'He keeps the pair together. Your stock rises.'],['Go along with it',{cn:2},'Loyal. The numbers dip a little.'],['Argue in front of the players',{lk:-2,rp:1},'You might be right. The room saw the fight.']]);
K('ahlCallup',['ahlCoach'],'The Call-Up','🚌','The big club needs a forward tonight. You have three choices and a bus leaving at noon.',
 [['Send your best scorer',{ow:2,pf:1},'He scores in his debut. The GM calls to say thanks.'],['Send the kid who needs the test',{pf:2,lk:-1},'He holds his own. Your veterans wonder when it\'s their turn.'],['Send the veteran who earned it',{lk:3},'The AHL room loves you for it.']]);
K('coachStar',['headCoach','asstCoach','ahlCoach'],'{star} Wants More Ice','⏱️','{star} wants more ice time and says so on a podcast. The GM is "aware".',
 [['Give him the top power-play unit',{lk:-1,md:1,fn:1},'He scores. The guy he bumped does not like it.'],['Sit him down, one on one',{lk:2},'Calm, private, effective.'],['Pass it up to the GM',{ow:1},'Not your fight. The GM appreciates the heads-up.']]);
K('coachHurt',['headCoach','ahlCoach','asstCoach'],'Play Through It?','🩹','A top forward wants to play through a sore shoulder. The trainer says it\'s 50/50.',
 [['Sit him',{lk:-1,pf:1},'He is mad tonight and fine next week.'],['Let him play',{lk:2,st:2},'Gutsy. Everyone holds their breath on every hit.'],['Let the trainer decide',{cn:1},'Clean. Nobody can blame you.']]);
K('scSnow',['scout','dirScout'],'Snowed In','🌨️','You\'re snowed in at an airport 400 km from the prospect you came to see.',
 [['Rent a car and drive through the night',{pf:2,rp:1,st:6},'You make the third period. He scores. You saw it.'],['Watch the stream from the gate',{pf:1},'Grainy, but you get the gist.'],['Call it and rebook',{st:-3},'You sleep. The prospect has a quiet night anyway.']]);
K('stTickets',['videoCoach','scout'],'Season-Ticket Night','🎟️','Marketing needs a staffer to explain analytics to season-ticket holders. Free pizza.',
 [['Do it, with a slideshow',{fn:2,rp:1,st:2},'They love it. One retiree corrects your Corsi math. He is right.'],['Politely decline',{},'Someone from sales does it. Badly.']]);
/* dynamic cards fit the role */
const trq0=G.tradeReqCard;G.tradeReqCard=p=>{const S=G.S;if(['gm','president'].includes(S.role))return trq0(p);
  if(S.role==='headCoach')return {ti:'UNHAPPY WITH HIS ROLE',ic:'📝',tx:`${p.n} wants more ice time. His agent has already called the GM. Morale ${Math.round(p.mor)}.`,
   o:[['Promise a bigger role',{act:'promise',args:{pid:p.id,k:p.pos==='G'?'starter':p.pos==='D'?'top4':'top6'}},'He\'ll hold you to it. Your lines have to show it.'],['Tell him to earn it',{lk:-1},'He sulks. Some of the room thinks you\'re right.'],['Tell the GM you can live without him',{ow:1,lk:-1},'Now it\'s the GM\'s problem.']]};
  return {ti:'GRUMBLING IN THE ROOM',ic:'📝',tx:`${p.n} is unhappy with his role and his agent is making calls. It isn't your decision, but people talk to you.`,
   o:[['Talk him down after practice',{lk:1,cn:1},'He feels heard. For now.'],['Pass it up to '+G.bossName(),{pf:1},'Your boss appreciates the heads-up.'],['Stay out of it',{},'Probably wise.']]};};
const otc0=G.ownerTalkCard;G.ownerTalkCard=()=>{const S=G.S;if(G.tier()>=3)return otc0();const b=G.bossName();
  return {ti:`${b.toUpperCase()} CALLS YOU IN`,ic:'👔',tx:`${b} closes the door. "The owner is asking questions about the staff. I need more from you." You have time to turn it around.`,
   o:[['Promise to raise your game',{ow:4,st:4,flag:'promisedTurn'},'"Show me." You have a few weeks.'],['Walk him through your work',{ow:3,pf:1},'He nods. Work speaks.'],['Blame the workload',{ow:1,st:-2},'He hears it. He doesn\'t love it.']]};};
/* ---------- press: capped, role-specific, varied ---------- */
G.CD.press=3;
const wk=n=>`${n} week${n===1?'':'s'}`;
G.wk=wk;
G.pressPool=()=>{const S=G.S,t=G.my(),r=G.roster(S.tid).sort((a,b)=>b.ovr-a.ovr),star=r[0]?r[0].n:'your star',st=S.ss.streak||0,rl=S.role;const opp=pick(S.teams.filter(x=>x.id!==S.tid)),inj=r.find(p=>p.inj>0);
  const Q=[],coach=['headCoach','ahlCoach'].includes(rl),fo=['gm','president'].includes(rl),biz=['president','owner'].includes(rl);
  const q=(id,ok,text,o)=>{if(ok)Q.push({id,q:text,o});};
  q('streakL',st<=-3,`"${-st} straight ${st===-1?'loss':'losses'}. Is your job safe?"`,[['"We\'re close. Watch."',{md:2,ow:1},'Confident. Tape saved for later.'],['"Not good enough. That\'s on me."',{lk:3,md:1},'The room respects that.'],['"Next question."',{md:-3,fn:2,lk:1},'Fans love the snarl. Reporters do not.'],['"Ask me after the weekend."',{md:-1,lk:1},'A shrug with a deadline.']]);
  q('streakW',st>=3,'"What\'s the secret right now?"',[['Credit the players',{lk:3,fn:1},'The room loved it.'],['"Preparation. Ours is better."',{md:2,lk:-1,rp:1},'Quotable. Slightly arrogant.'],['"Luck. Knock on wood."',{md:1,fn:1},'Endearing. The wood is a podium.'],['"Don\'t jinx it."',{fn:2},'The superstitious fan base approves.']]);
  q('stand',true,`"Where ${G.vb(t,'does','do')} ${G.theNick(t)} stand right now?"`,[['"Middle of the pack. Not for long."',{md:1,fn:1},'Fine. Fair.'],['"We\'re building something."',{ow:1,md:1},'The owner likes "building".'],['"Ask me in a month."',{md:-1},'Shrug emoji, in human form.'],['"Better than you think."',{fn:1,md:1},'A headline, but a kind one.']]);
  q('inj',!!inj&&(coach||fo),inj?`"Update on ${inj.n}?"`:'',inj?[[`"${inj.injT||'Injury'}, about ${wk(inj.inj)}."`,{md:2,lk:1},'Honest. Reporters appreciate it.'],['"Day-to-day."',{md:-1},'Everyone knows what "day-to-day" means.'],['"Ask the trainer."',{md:-1,lk:1},'Deflected, politely.']]:[]);
  q('rival',true,`"Thoughts on ${opp.city}?"`,[['Trash talk them',{fn:3,md:1,lk:1,rel:[opp.id,-4]},'Bulletin-board material. The fans eat it up.'],['Show respect',{md:1,rel:[opp.id,2]},'Classy. Boring. Safe.'],['"Who?"',{fn:2,md:-1,rel:[opp.id,-2]},'Petty. Very funny.']]);
  q('lines',coach,'"Any line changes coming?"',[['"Everything is on the table."',{md:2,lk:-1},'The players read it too.'],['"We like our lines."',{lk:2},'Steady. A bit dull.'],['"You\'ll see at warmups."',{md:-1,fn:1},'Mysterious. Effective.']]);
  q('goalie',coach,'"Who starts in goal tomorrow?"',[['Name the starter',{md:2},'Simple. Helpful.'],['"Both are ready."',{lk:1,md:-1},'Diplomatic. Useless to reporters.'],['"Game-time decision."',{md:-2,fn:1},'Gamesmanship.']]);
  q('star',coach||fo,`"Is ${star} playing his best hockey?"`,[['"He\'s our engine."',{lk:2,md:1},'He reads it. He likes it.'],['"He knows there\'s another level."',{lk:-1,md:2},'Honest. He reads that too.'],['"Ask him."',{md:-1},'Short. Fine.']]);
  q('deadline',fo&&S.phase==='reg'&&S.week<=G.DEADLINE,'"Buyer or seller at the deadline?"',[['"Buyer. We\'re going for it."',{fn:3,ow:-1},'Fans are thrilled. The owner checks the budget.'],['"We\'ll be smart."',{md:1,ow:1},'The owner loves "smart".'],['"Nobody is untouchable."',{md:2,lk:-3},'Great quote. The room hates it.']]);
  q('cap',fo,'"How tight is the cap?"',[['"We have flexibility."',{md:1},'Nobody believes it, but fine.'],['Give real numbers',{md:2,ow:-1},'Transparent. The owner winces.'],['"Next question."',{md:-1},'Okay then.']]);
  q('tix',biz,'"Fans say tickets cost too much. Response?"',[['"We\'ll look at it."',{fn:2,ow:-1},'Fans like the sound of it.'],['"Demand says otherwise."',{fn:-2,md:1},'True. Cold.'],['Announce a family-pack night',{fn:3,tc:-0.3},'A nice gesture, and not free.']]);
  q('arena',biz,'"What\'s the future of the arena?"',[['"We\'re committed to this city."',{fn:3,md:1},'Big cheer.'],['"All options are open."',{fn:-3,md:2},'The mayor calls within the hour.'],['"Stay tuned."',{md:-1},'Teasing works once.']]);
  q('gmSafe',rl==='owner','"Is your GM\'s job safe?"',[['"He has my full support."',{lk:1,md:1},'A vote of confidence. Those are famous.'],['"Results matter."',{md:2,lk:-1},'He hears it.'],['"I don\'t do hockey operations."',{md:1,ow:1},'Stay in your lane. Classy.']]);
  q('ahlKids',rl==='ahlCoach','"Which prospect is closest to the NHL?"',[['Name him',{md:2,lk:-1},'He is thrilled. The others aren\'t.'],['"Several of them."',{lk:2},'Safe.'],['"Ask the GM."',{md:-1,ow:1},'Not your call, and you know it.']]);
  q('heir',rl==='heir','"Will you run the team one day?"',[['"Dad still has a few good years."',{ow:2,md:1},'Dad laughs. Everybody laughs.'],['"Sooner than you think."',{md:2,ow:-3},'Dad stops laughing.'],['"I\'m here to learn."',{md:1,fm:2},'Humble. Good look.']]);
  return Q;};
G.pressConf=(ctx,auto)=>{const S=G.S;if(!G.hasPress()&&!auto)return 'Not your podium.';if(!G.hasPress())return '';S.pq=S.pq||[];
  let pool=G.pressPool().filter(x=>x.o.length);if(ctx==='losing')pool.sort((a,b)=>(b.id==='streakL')-(a.id==='streakL'));
  const fresh=pool.filter(x=>!S.pq.includes(x.id)),use=(fresh.length>=2?fresh:pool);
  const picks=(ctx==='losing'?use.slice(0,1).concat(shuf(use.slice(1)).slice(0,1)):shuf(use).slice(0,2));
  picks.forEach(x=>{S.pq.push(x.id);const o=shuf(x.o).slice(0,3);G.queueDyn({ti:auto?'POSTGAME PRESSER':'PRESS CONFERENCE',ic:'🎙️',tx:x.q,o:o.map(a=>[a[0],Object.assign({},a[1],{fol:2}),a[2]])},null,auto);});
  S.pq=S.pq.slice(-7);return 'Microphones up. Pick your answers.';};

/* ---------- action role fit ---------- */
const ax=id=>G.AX.find(a=>a.id===id);
const setOk=(id,f)=>{const a=ax(id);if(a)a.ok=f;};
setOk('mentor',role('asstCoach','headCoach','ahlCoach'));
setOk('press',S=>G.hasPress());
setOk('callGM',S=>['gm','president','agm'].includes(S.role)&&S.phase==='reg'&&S.week<=G.DEADLINE);
setOk('pipeline',S=>['agm','gm','president','ahlCoach'].includes(S.role)||G.godPow());
setOk('scouts',S=>['dirScout','gm','agm','president'].includes(S.role)||G.godPow());
setOk('investors',S=>['president','owner','heir'].includes(S.role));
setOk('pitchOwner',S=>G.tier()>=3&&S.role!=='owner');
setOk('cover',role('scout','dirScout','agm','gm'));
// meeting: assistants and the AGM talk; only the bench boss and GM make promises / name a captain
const mt=ax('meeting');if(mt){const pk0=mt.pick;mt.pick=S=>{const l=pk0(S);if(['headCoach','gm'].includes(G.S.role))return l;return l.filter(x=>/\|talk$/.test(x.k));};}
// video coach loop: show odds and tape spent; ignored pitches cost no reputation
G.tendOdds=()=>cl(0.5+G.S.h.perf/250,0,0.95);
G.pitchOdds=()=>cl(0.35+G.S.h.rep/150+(G.S.vc.cr-50)/200,0.05,0.95);
const tend=ax('tend');if(tend){Object.defineProperty(tend,'d',{get:()=>{const S=G.S;return S?`Spend 2 tape (you have ${S.vc.tape}) · ~${Math.round(G.tendOdds()*100)}% to find an edge.`:'Turn 2 tape into a scouting edge.';},configurable:true});
  tend.run=()=>{const S=G.S,o0=G.tendOdds();S.vc.tape-=2;if(chance(o0)){const o=pick(S.teams.filter(t=>t.id!==S.tid));S.vc.tend={team:o.ab,k:pick(G.TENDS)};G.fx({pf:1});return `Found one: ${o.city}'s ${S.vc.tend.k}. 2 tape spent (${S.vc.tape} left). Now sell it to ${G.my().coach}.`;}
    G.fx({pf:0.5});return `Nothing you'd bet your name on. 2 tape spent (${S.vc.tape} left); odds were ~${Math.round(o0*100)}%. The hours still count.`;};}
const ph=ax('pitchHC');if(ph){Object.defineProperty(ph,'d',{get:()=>{const S=G.S;return S&&S.vc&&S.vc.tend?`Sell the ${S.vc.tend.team} tendency · ~${Math.round(G.pitchOdds()*100)}% he adopts it.`:'Sell a tendency. Adopted = team edge.';},configurable:true});
  const r0=ph.run;ph.run=k=>{const S=G.S,rp=S.h.rep;const r=r0(k);if(typeof r==='string'&&/didn't use it/.test(r)){S.h.rep=rp;S.vc.cr=cl(S.vc.cr+3,0,100);G.fx({pf:0.5});return `"Interesting." He didn't use it this time. No harm: he'll listen sooner next time (odds were ~${Math.round(G.pitchOdds()*100)}%).`;}return r;};}
const AX=G.AX,add=a=>{AX.push(a);return a;};
const my=f=>G.roster(G.S.tid).filter(f||(()=>true)).sort((a,b)=>b.ovr-a.ovr);
add({id:'vcPre',ic:'🧭',t:'Pre-scout next opponent',d:'Small team edge next week.',ap:1,en:6,ok:role('videoCoach','asstCoach'),run:()=>{const S=G.S;S.mods.push({v:0.6,w:1});G.fx({pf:1});return `Pre-scout report on the next opponent is on every stall. Small edge this week (+0.6).`;}});
add({id:'vcSession',ic:'📺',t:'Video session with a player',d:'Sit with a player. Lifts form and morale.',ap:1,en:6,ok:role('videoCoach','asstCoach','ahlCoach'),
  pick:()=>my(p=>p.pos!=='G').sort((a,b)=>(a.form||0)-(b.form||0)).slice(0,10).map(p=>({k:p.id,l:`${p.n} (${p.pos} ${p.ovr})`,s:`form ${p.form>0.5?'🔥 hot':p.form<-0.5?'🧊 cold':'normal'} · morale ${Math.round(p.mor)}`})),
  run:k=>{const p=P(k);if(!p)return {fail:1,m:'Gone.'};const g=+(0.25+G.S.h.perf/400).toFixed(2);p.form=cl((p.form||0)+g,-1,1);p.mor=cl(p.mor+4,0,100);G.fx({pf:1,lk:0.5});return `Forty minutes of clips with ${p.n}. He sees it now. Form +${g.toFixed(2)}.`;}});
add({id:'vcClips',ic:'🎬',t:'Special-teams clip pack',d:'Feed the PP or PK coaches better video.',ap:1,en:6,ok:role('videoCoach'),pick:()=>[{k:'pp',l:`Power play (${G.S.st.pp})`,s:'Entries, seams, rebounds'},{k:'pk',l:`Penalty kill (${G.S.st.pk})`,s:'Clears, sticks in lanes'}],
  run:k=>{const S=G.S,g=ri(1,3);S.st[k]=cl(S.st[k]+g,30,85);G.fx({pf:1});return `${k==='pp'?'Power play':'Penalty kill'} clip pack delivered: ${S.st[k]} (+${g}).`;}});
add({id:'vcGoalie',ic:'🥅',t:'Goalie video review',d:'Breakdown of every goal against with the starter.',ap:1,en:5,ok:role('videoCoach','asstCoach'),
  run:()=>{const S=G.S,g=my(p=>p.pos==='G')[0];if(!g)return {fail:1,m:'No goalie.'};g.form=cl((g.form||0)+0.3,-1,1);g.mor=cl(g.mor+3,0,100);G.fx({pf:1});return `${g.n} watched every goal against. He knows where they're shooting now.`;}});
add({id:'acDeploy',ic:'🔁',t:'Suggest a line change',d:'Pitch the head coach a lineup tweak.',ap:1,en:5,ok:role('asstCoach'),
  run:()=>{const S=G.S,od=cl(0.4+S.h.rep/200+S.h.perf/300,0.1,0.9);if(chance(od)){S.lines=G.autoLines(S.tid);S.linesTid=S.tid;S.mods.push({v:0.5,w:2});G.fx({pf:2,rp:1});return `${G.my().coach} took your line card. New lines tonight (+0.5 for 2 weeks).`;}
    G.fx({pf:0.5});return `He kept his lines. "Good thinking, though." (odds ~${Math.round(od*100)}%)`;}});
add({id:'acPairs',ic:'🧊',t:'Run D-pair drills',d:'Gap control, retrievals, outlets.',ap:1,en:8,ok:role('asstCoach'),run:()=>{const S=G.S;S.mods.push({v:0.4,w:2});G.fx({pf:1,lk:1});return 'D pairs ran gap drills until the whistle broke. Tighter for two weeks (+0.4).';}});
add({id:'ahlDeploy',ic:'🧩',t:'AHL deployment',d:'Who gets the minutes in the AHL.',ap:1,en:4,ok:role('ahlCoach'),
  pick:()=>[['dev','Prospects first','Top minutes for the kids: better development'],['win','Win now','Veterans play: better AHL record'],['bal','Balanced','A bit of both']].map(([k,l,s])=>({k,l:l+(G.S.ahlFocus===k?' (current)':''),s})),
  run:k=>{G.S.ahlFocus=k==='bal'?'dev':k;G.S.ahlBal=k==='bal';G.fx({pf:0.5});return k==='dev'?'The kids get the power play and the late minutes.':k==='win'?'Veterans take the big minutes. Win tonight.':'Kids on the PP, vets on the PK.';}});
add({id:'ahlRec',ic:'📨',t:'Recommend a call-up',d:'Tell the GM who is ready. He decides.',ap:1,en:4,ok:role('ahlCoach'),
  pick:()=>G.org(G.S.tid).filter(p=>p.lvl==='AHL').sort((a,b)=>b.ovr-a.ovr).slice(0,8).map(p=>({k:p.id,l:`${p.n} (${p.pos} ${p.ovr}, ${p.age})`,s:`POT ~${p.pot} · morale ${Math.round(p.mor)}`})),
  run:k=>{const S=G.S,p=P(k);if(!p)return {fail:1,m:'Gone.'};const worst=G.active(S.tid).filter(x=>x.pos===p.pos).sort((a,b)=>a.ovr-b.ovr)[0];const good=!worst||p.ovr>=worst.ovr-1;
    const od=cl((good?0.55:0.2)+S.h.rep/250,0.05,0.9);if(chance(od)){let m='';if(G.active(S.tid).length>=23&&worst){const r=G.sendDown(worst,true);m=` ${worst.n} goes the other way.`;if(!r.ok)return {m:`The GM liked the report but couldn't clear a spot.`};}
      const r=G.callUp(p);if(r.ok){G.fx({pf:2,rp:1});S.ss.moves.push(`Called up ${p.n} (your rec)`);return `The GM took your word: ${p.n} is called up.${m}`;}return `The GM agreed, but: ${r.m}`;}
    G.fx({pf:0.5});return `The GM says "not yet" on ${p.n}. Your report is on file.`;}});
add({id:'scReport',ic:'🗂️',t:'Pro scouting report',d:'Grade a player on another team for the GM.',ap:1,en:6,ok:role('scout','dirScout','agm'),
  pick:()=>shuf(G.S.players.filter(p=>typeof p.tm==='number'&&p.tm!==G.S.tid&&p.lvl==='NHL'&&p.ovr>=66)).slice(0,10).map(p=>({k:p.id,l:`${p.n} (${p.pos} ${p.ovr}, ${G.S.teams[p.tm].ab})`,s:`age ${p.age} · ${G.$(p.sal)}×${p.yrs}y`})),
  run:k=>{const S=G.S,p=P(k);if(!p)return {fail:1,m:'Gone.'};p.rep=S.season;const v=G.val(p)/G.base(p);G.fx({pf:1,rp:0.5});S.ss.targets=(S.ss.targets||[]).concat([p.id]).slice(-6);
    return `Report filed on ${p.n}: ${v<0.92?'undervalued, a real target':v>1.08?'overpriced right now':'fair value'}. Attributes logged.`;}});
add({id:'agmCap',ic:'🧮',t:'Cap planning session',d:'Map next year\'s cap. Cheaper extensions.',ap:1,en:6,ok:role('agm','gm'),run:()=>{const S=G.S;S.capPlan=S.season;G.fx({pf:1,ow:1});return `Cap sheet mapped three years out. Extension asks soften this season (−4%).`;}});
add({id:'hcRequest',ic:'🙋',t:'Ask the GM for help',d:'Request a depth piece. The GM decides.',ap:1,en:4,ok:role('headCoach'),
  run:()=>{const S=G.S,od=cl(0.3+S.h.rep/200+S.m.owner/400,0.1,0.8);const fa=(S.fa||[]).filter(p=>p.ask<=Math.max(0.9,G.capRoom())).sort((a,b)=>b.ovr-a.ovr)[0];
    if(fa&&chance(od)&&G.active(S.tid).length<23){S.fa=S.fa.filter(x=>x!==fa);fa.tm=S.tid;fa.lvl='NHL';fa.sal=Math.max(0.775,+fa.ask.toFixed(2));fa.yrs=1;fa.mor=60;if(!S.players.includes(fa))S.players.push(fa);G.fx({pf:1});S.ss.moves.push(`Signed ${fa.n} (your request)`);return `The GM listened: ${fa.n} (${fa.pos} ${fa.ovr}) signed for depth.`;}
    G.fx({pf:0.5});return `The GM says the budget is tapped. He noted the request (odds ~${Math.round(od*100)}%).`;}});
add({id:'mandate',ic:'🧭',t:'Set the GM\'s mandate',d:'Your direction for hockey ops. The GM executes.',ap:1,en:4,ok:role('owner'),
  pick:()=>[['win','Win now','More spending on the roster: +team, −team cash'],['bal','Balanced','No change'],['youth','Build through youth','Better development, patient fans']].map(([k,l,s])=>({k,l:l+(G.S.mandate===k?' (current)':''),s})),
  run:k=>{const S=G.S,t=G.my();S.mandate=k;if(k==='win'){S.mods.push({v:1.2,w:6});t.cash=+(t.cash-4).toFixed(2);G.fx({fn:2});return 'Mandate: win now. The GM spends $4M of team budget on help (+1.2 for 6 weeks).';}if(k==='youth'){G.fx({fn:-1});return 'Mandate: youth. Prospects get extra development this season.';}return 'Mandate: balanced.';}});
add({id:'pitchBoss',ic:'🗣️',t:'Ask for more responsibility',d:'Pitch your boss. No downside if he says no.',ap:1,en:4,ok:S=>G.tier()<=2&&S.role!=='heir',
  run:()=>{const S=G.S,b=G.bossName(),od=cl(0.3+S.h.perf/250+S.h.rep/250,0.1,0.85);if(chance(od)){G.fx({rp:2,pf:1,ow:1});G.addEffort('pitchBoss',0.5);return `${b} hands you a bigger piece of the work. People notice.`;}return `${b}: "Not yet. Keep doing what you're doing." (odds ~${Math.round(od*100)}%)`;}});
G.CD.pitchBoss=3;G.CD.hcRequest=3;G.CD.mandate=4;G.CD.ahlRec=1;G.CD.acDeploy=1;
const ep0=G.effortPools;G.effortPools=id=>{const p=ep0(id);if(['vcPre','vcSession','vcClips','vcGoalie','acDeploy','acPairs','ahlDeploy','scReport','agmCap','hcRequest','ahlRec'].includes(id)){p.power=true;p.career=true;}return p;};
// development: owner youth mandate, AGM cap planning
const dev0=G.develop;G.develop=()=>{const S=G.S;const pre=new Map(G.org(S.tid).map(p=>[p.id,p.ovr]));dev0();
  if(S.mandate==='youth')G.org(S.tid).forEach(p=>{if(p.age<=23&&p.ovr<p.pot&&chance(0.5))p.ovr=cl(p.ovr+1,40,96);});
  S.players.forEach(p=>G.attrSync(p));};
const ns0=G.negoStart;if(ns0)G.negoStart=(pid,src)=>{const n=ns0(pid,src);const S=G.S;if(n&&S.nego&&S.capPlan===S.season&&!S.nego.cp){S.nego.cp=1;if(S.nego.ask)S.nego.ask=+(S.nego.ask*0.96).toFixed(3);}return n;};
const no0=G.negoOffer;G.negoOffer=o=>{const r=no0(o);if(r&&(r.res==='accept'||r.res==='reject'))G.logRes(r.res==='accept'?'Contract signed':'Talks failed',r.m);return r;};
const sw0=G.swapDo;G.swapDo=i=>{const r=sw0(i);if(r&&r.ok)G.logRes('Trade',r.m);return r;};
// rarer leaks from GM calls
const cg0=G.callGM;G.callGM=tid=>{const S=G.S,q0=S.queue.length;const r=cg0(tid);if(S.queue.length>q0&&chance(0.6)){S.queue.splice(q0,1);if(r.m)r.m=r.m.replace(' ⚠️ Word leaked to Chirp.','');}return r;};
// card choices go to the hub log too
const ch0=G.choose;G.choose=(q,i)=>{const r=ch0(q,i);try{const c=G.getCard(q);G.logRes(G.fill(c.ti,q.ctx),r.res);}catch(e){}return r;};

/* ---------- custom trade builder (GM / President; AGM pitches) ---------- */
G.tbVal=p=>G.val(p)*(p.ltir?0.3:1);
G.tbEval=(tid,give,get,cash)=>{const S=G.S,t=S.teams[tid],me=G.my();cash=+cash||0;
  const gv=give.map(P).filter(Boolean),gt=get.map(P).filter(Boolean);if(!gv.length&&!gt.length)return {ok:0,m:'Add players to both sides.'};
  if(!gt.length)return {ok:0,m:'Pick at least one of their players.'};if(!gv.length&&cash<=0)return {ok:0,m:'Offer at least one player or cash.'};
  if(gv.some(p=>p.tm!==S.tid)||gt.some(p=>p.tm!==tid))return {ok:0,m:'Rosters changed. Rebuild the deal.'};
  if(gv.some(p=>p.nmc))return {ok:0,m:'A player in the deal has a no-movement clause.'};
  const vin=gv.reduce((a,p)=>a+G.tbVal(p),0)+cash,vout=gt.reduce((a,p)=>a+G.tbVal(p),0)*G.relMul(tid);
  const need=vout*(1.04-t.rel/400)*(gt.length>gv.length+1?1.08:1),gap=+(need-vin).toFixed(2);
  const capIn=gt.reduce((a,p)=>a+p.sal,0)-gv.reduce((a,p)=>a+p.sal,0);const cap=G.capRoom()-capIn;const theirCap=G.cap()-(G.payroll(tid)-capIn);
  const rosterN=G.active(S.tid).length+gt.length-gv.filter(p=>p.lvl==='NHL').length;
  let m,ok=0;if(cap<0&&!S.god)m=`Doesn't fit your cap: ${G.$(-cap)} over.`;else if(theirCap<-1.5)m=`${t.ab} can't absorb the salary (${G.$(-theirCap)} over).`;else if(cash>me.cash)m=`You only have ${G.$(me.cash)} of team budget.`;
  else if(gap>0)m=`${t.gm}: "Not enough." He wants about ${G.$(gap)} more in value.`;else{ok=1;m=`${t.gm}: "We can do that."${gap<-need*0.25?' (You may be overpaying.)':''}`;}
  return {ok,m,gap,vin:+vin.toFixed(2),vout:+vout.toFixed(2),capAfter:+cap.toFixed(2),rosterN};};
G.tbPropose=(tid,give,get,cash)=>{const S=G.S,t=S.teams[tid],me=G.my();cash=+cash||0;
  if(S.suspended>0)return {ok:0,m:'League suspension: no trades.'};if(S.phase==='reg'&&S.week>G.DEADLINE&&!S.god)return {ok:0,m:'Trade deadline has passed.'};if(S.phase!=='reg'&&!S.god)return {ok:0,m:'No trades now.'};
  if(!G.canTrade()&&!G.canPitchTrade())return {ok:0,m:'Trades are the GM\'s call.'};
  const e=G.tbEval(tid,give,get,cash);S.tbTries=(S.tbTries||0)+1;
  if(!e.ok){G.rel(tid,-1);if(chance(0.05+(t.rel<-20?0.05:0))&&give.length){const y=P(give[0]);if(y){y.mor=cl(y.mor-8,0,100);G.queueDyn(G.leakCard(y,t),null,false);return {ok:0,m:e.m+' ⚠️ And the offer leaked.'};}}return {ok:0,m:e.m};}
  if(G.canPitchTrade()&&!S.god){if(!chance(G.authority()+0.1))return {ok:0,m:`${t.gm} would do it, but your GM passed. (pull ${Math.round(G.authority()*100)}%)`};}
  const gv=give.map(P),gt=get.map(P);gv.forEach(p=>{p.tm=tid;p.lvl='NHL';p.ltir=false;});gt.forEach(p=>{p.tm=S.tid;p.lvl='NHL';p.mor=58;p.cost=+G.val(p).toFixed(2);});
  me.cash=+(me.cash-cash).toFixed(2);t.cash=+(t.cash+cash).toFixed(2);G.rel(tid,2);S.lines=null;S.ss.lastTrade=S.week;
  const m=`TRADE: ${gv.map(p=>p.n).join(', ')||'cash'} to ${t.city} for ${gt.map(p=>p.n).join(', ')}${cash?` (+${G.$(cash)})`:''}.`;S.ss.moves.push(m.replace('TRADE: ','Traded '));G.logRes('Trade',m);G.say('buy',{p:gt[0].n,nat:G.NATS[gt[0].nat][0]});G.buzz&&G.buzz([20,40,20]);G.addEffort('callGM',0.8);
  return {ok:1,m};};

/* ---------- player attributes ---------- */
G.ATTR={S:[['sk','Skating'],['sh','Shooting'],['pa','Passing'],['de','Defense'],['ph','Physical'],['iq','Hockey IQ']],G:[['rf','Reflexes'],['po','Positioning'],['rb','Rebound control'],['gl','Glove']]};
G.AW={C:{sk:.2,sh:.2,pa:.25,de:.1,ph:.05,iq:.2},W:{sk:.2,sh:.3,pa:.15,de:.05,ph:.1,iq:.2},D:{sk:.2,sh:.05,pa:.2,de:.3,ph:.15,iq:.1},G:{rf:.3,po:.3,rb:.2,gl:.2}};
const aw=p=>G.AW[p.pos]||G.AW[p.pos==='LW'||p.pos==='RW'?'W':'C'];
G.attrOvr=p=>{const w=aw(p);let s=0;for(const k in w)s+=w[k]*(p.at[k]||50);return s;};
const hsh=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))|0;return h;};
G.attrGen=p=>{const w=aw(p),keys=Object.keys(w);let x=Math.abs(hsh(p.id||p.n));const rr=()=>{x=(x*1103515245+12345)&0x7fffffff;return x/0x7fffffff;};
  const at={};keys.forEach(k=>at[k]=p.ovr+(rr()-0.5)*16+(p.pot&&p.age<=23&&(k==='sk'||k==='iq'||k==='rf')?-(p.pot-p.ovr)*0.15:0));
  // archetype tilt
  const tilt=keys[Math.floor(rr()*keys.length)];at[tilt]+=5;
  p.at=at;const d=p.ovr-G.attrOvr(p);keys.forEach(k=>at[k]=cl(+(at[k]+d).toFixed(1),25,99));const d2=p.ovr-G.attrOvr(p);keys.forEach(k=>at[k]=cl(+(at[k]+d2).toFixed(1),25,99));return at;};
G.PROF={grow:{bal:{},off:{sh:1.6,pa:1.4},def:{de:1.6,iq:1.3},phys:{ph:1.7,sk:1.3}},age:{sk:1.8,ph:1.5,sh:1,pa:0.6,de:0.9,iq:0.3,rf:1.6,gl:1.2,po:0.5,rb:0.8}};
G.attrApply=(p,d)=>{const w=aw(p),keys=Object.keys(w);let prof={};if(d>=0){const pl=G.PROF.grow[p.plan||'bal']||{};keys.forEach(k=>prof[k]=(pl[k]||1)*(p.age<=21&&(k==='sk'||k==='ph')?1.2:1));}
  else keys.forEach(k=>prof[k]=p.age>=30?(G.PROF.age[k]||1):1);
  const den=keys.reduce((a,k)=>a+w[k]*prof[k],0)||1;keys.forEach(k=>p.at[k]=cl(+(p.at[k]+d*prof[k]/den).toFixed(1),25,99));};
G.attrSync=p=>{if(!p||p.ovr==null)return;const keys=Object.keys(aw(p));if(!p.at||!keys.every(k=>p.at[k]!=null)){G.attrGen(p);return;}
  const d=p.ovr-G.attrOvr(p);if(Math.abs(d)>=0.5)G.attrApply(p,d);};
G.attrSet=(p,at)=>{p.at=Object.assign(p.at||{},at);p.ovr=cl(Math.round(G.attrOvr(p)),35,99);p.pot=Math.max(p.pot||p.ovr,p.ovr);};
G.attrAll=()=>{const S=G.S;if(!S)return;S.players.forEach(G.attrSync);(S.pros||[]).forEach(G.attrSync);(S.fa||[]).forEach(G.attrSync);(S.abroad||[]).forEach(G.attrSync);};
const gp0=G.genPlayer;G.genPlayer=(...a)=>{const p=gp0(...a);if(p)G.attrSync(p);return p;};
/* attributes do a little in games: a team's skating/IQ edge or goalie reflexes nudge the rating */
const tr0=G.trat;G.trat=tid=>{let v=tr0(tid);try{const r=G.active?G.active(tid):[];const sk=r.filter(p=>p.pos!=='G'&&p.at);if(sk.length>8){const e=sk.reduce((a,p)=>a+(p.at.sk+p.at.iq)/2-p.ovr,0)/sk.length;v+=cl(e*0.15,-0.6,0.6);}}catch(e){}return v;};

/* ---------- staff advisors ---------- */
G.staffEnsure=S=>{S=S||G.S;if(S.staff)return;S.staff={ac:{n:G.name('CAN'),r:ri(48,80)},tr:{n:G.name('USA'),r:ri(45,78)},cap:{n:G.name('USA'),r:ri(45,80)}};};
G.staffR=k=>{const S=G.S;G.staffEnsure(S);if(k==='sc')return Math.round((S.scouts||[]).reduce((a,c)=>a+c.sk,0)/Math.max(1,(S.scouts||[]).length)+((S.bud.scout||25)-25)/3);
  const b=k==='tr'?((S.bud.train||25)-25)/2.5:0;return cl(Math.round(S.staff[k].r+b),25,99);};
G.ADV_WHO={ac:['🧑‍🏫','Assistant coach'],tr:['🩺','Trainer'],cap:['🧮','Capologist'],sc:['🔭','Scouts']};
G.advGen=()=>{const S=G.S;G.staffEnsure(S);const out=[],rl=S.role,lines=G.canLines(),roster=G.canRoster(),sign=G.canSign(),trade=G.canTrade();
  const up=(who,t,why,k,args)=>out.push({who,t,why,k,args:args||{},q:G.staffR(who)});
  const r=G.roster(S.tid),act=G.active(S.tid);
  // assistant coach: lines, slumps
  const cold=r.filter(p=>p.form<-0.5&&p.pos!=='G').sort((a,b)=>b.ovr-a.ovr)[0];
  if(cold){if(['videoCoach','asstCoach','ahlCoach'].includes(rl))up('ac',`${cold.n} is in a slump. Cut him a video package?`,'Costs a little energy. Lifts form.','slumpVid',{pid:cold.id});
    else if(lines)up('ac',`${cold.n} is ice cold. Drop him a line for a week?`,'Shakes him up. Small morale hit, better lines.','slumpDrop',{pid:cold.id});
    else if(['gm','president'].includes(rl))up('ac',`${cold.n} is slumping. Have the coaches work with him?`,'Passes it down to the staff.','slumpPass',{pid:cold.id});}
  if(lines){const L=G.lineup(S.tid),au=G.autoLines(S.tid),cur=L.F.flat().slice(0,6).reduce((a,id)=>a+((P(id)||{}).ovr||0),0),best=au.F.flat().slice(0,6).reduce((a,id)=>a+((P(id)||{}).ovr||0),0);
    if(best-cur>=6)up('ac','Your top six isn\'t your best six. Rebuild the lines?','By current rating. Resets chemistry on new pairs.','autoLines');}
  // trainer
  const hurt=r.filter(p=>p.inj>=4&&!p.ltir&&p.lvl==='NHL').sort((a,b)=>b.sal-a.sal)[0];
  if(hurt){if(roster)up('tr',`${hurt.n} is out ${G.wk(hurt.inj)}. Put him on LTIR?`,`Frees ${G.$(hurt.sal)} of cap while he's out.`,'ltir',{pid:hurt.id});else up('tr',`${hurt.n} is out ${G.wk(hurt.inj)}.`,'Passed to the GM for cap relief.','pass',{m:'The trainer\'s note is on the GM\'s desk.'});}
  if(['headCoach','ahlCoach'].includes(rl)&&S.prac==='hard'&&r.filter(p=>p.inj>0).length>=3)up('tr','Three guys banged up. Ease practice to normal?','Fewer injuries; a bit less edge.','pracNormal');
  if(lines&&S.gRot==='ride'){const g=act.filter(p=>p.pos==='G').sort((a,b)=>(b.gs||0)-(a.gs||0))[0];if(g&&(g.gs||0)>=Math.max(6,S.week*0.85))up('tr',`${g.n} has started ${g.gs} games. Rotate the goalies?`,'Fresher legs; the backup starts 1 in 3.','gRotate');}
  if(S.energy<30)up('tr','You\'re running on fumes. Take a recovery day?','Personal: energy and stress.','rest');
  // capologist
  if(G.comp().length){if(roster)up('cap',`Roster not compliant: ${G.comp()[0]}. Fix it now?`,'Auto-fix by rating.','autoFix');else if(['agm','gm','president'].includes(rl)===false&&G.tier()>=3)up('cap','The roster isn\'t compliant.','Flagged to the GM.','pass',{m:'Flagged.'});}
  const exp=r.filter(p=>p.yrs<=1&&p.ovr>=68&&!S.expiring.includes(p.id)&&!p.extOK).sort((a,b)=>b.ovr-a.ovr)[0];
  if(exp){if(sign)up('cap',`${exp.n}'s deal expires. Open extension talks?`,`OVR ${exp.ovr}, age ${exp.age}, ${G.$(exp.sal)} now.`,'extend',{pid:exp.id});else if(G.tier()>=3&&rl!=='owner')up('cap',`${exp.n} is in a contract year.`,'Pass it up to the GM.','pass',{m:'Noted for the GM.'});}
  if(G.capRoom()<0&&roster)up('cap',`You're ${G.$(-G.capRoom())} over the cap.`,'Send down the cheapest fix.','capFix');
  // scouts
  const ahl=G.org(S.tid).filter(p=>p.lvl==='AHL').sort((a,b)=>b.ovr-a.ovr)[0];
  if(ahl){const worst=act.filter(p=>p.pos===ahl.pos&&p.pos!=='G').sort((a,b)=>a.ovr-b.ovr)[0];if(worst&&ahl.ovr>worst.ovr+1){if(roster)up('sc',`Call up ${ahl.n} (${ahl.ovr}), send down ${worst.n} (${worst.ovr})?`,'Same position, better player.','swapUp',{up:ahl.id,dn:worst.id});
    else if(rl==='ahlCoach')up('sc',`${ahl.n} (${ahl.ovr}) is outplaying ${worst.n} up top.`,'Use "Recommend a call-up".','nav',{tab:'hub'});}}
  if(['scout','dirScout','agm','gm'].includes(rl)&&S.pros){const reg=Object.keys(G.REGS).map(k=>({k,n:S.pros.filter(p=>p.reg===k&&(p.know||0)<30).length})).sort((a,b)=>b.n-a.n)[0];if(reg&&reg.n>=3)up('sc',`${reg.n} unscouted prospects in ${G.REGS[reg.k].n}.`,'Go see them (Scout a region).','cover',{reg:reg.k});}
  if(trade||G.canPitchTrade()){const tg=S.players.filter(p=>typeof p.tm==='number'&&p.tm!==S.tid&&p.lvl==='NHL'&&p.ovr>=70&&G.val(p)/G.base(p)<0.9).sort((a,b)=>b.ovr-a.ovr)[0];
    if(tg&&S.phase==='reg'&&S.week<=G.DEADLINE)up('sc',`Trade target: ${tg.n} (${tg.pos} ${tg.ovr}, ${S.teams[tg.tm].ab}) is cheap right now.`,`${Math.round(G.val(tg)/G.base(tg)*100)}% of fair value.`,'target',{pid:tg.id});}
  // quality: weaker staff miss things and sometimes misread
  const res=[];out.forEach(a=>{if(chance(0.35+a.q/150))res.push(a);});const n=1+(avgQ()>62?1:0)+(avgQ()>76?1:0);
  function avgQ(){return (G.staffR('ac')+G.staffR('tr')+G.staffR('cap')+G.staffR('sc'))/4;}
  return res.slice(0,n+1);};
G.advList=()=>{const S=G.S;if(!S||S.phase==='review')return [];if(!S.adv||S.adv.tk!==S.tk||S.adv.role!==S.role){S.adv={tk:S.tk,role:S.role,list:G.advGen()};}return S.adv.list;};
G.advDo=(i,acc)=>{const S=G.S,a=(S.adv&&S.adv.list||[])[i];if(!a)return {ok:0,m:'Gone.'};S.adv.list.splice(i,1);if(!acc)return {ok:1,m:'Dismissed.'};
  const q=a.q/100,p=a.args.pid?P(a.args.pid):null;let m='Done.',ui=null;
  switch(a.k){
   case 'slumpVid':if(p){p.form=cl(p.form+0.2+q*0.25,-1,1);p.mor=cl(p.mor+3,0,100);S.energy=cl(S.energy-4,0,100);G.fx({pf:1});m=`Video package for ${p.n}. He's seeing the ice again.`;}break;
   case 'slumpDrop':if(p){p.mor=cl(p.mor-4,0,100);p.form=cl(p.form+0.25,-1,1);S.lines=G.autoLines(S.tid);S.linesTid=S.tid;m=`${p.n} drops a line for a week. Message sent.`;}break;
   case 'slumpPass':if(p){p.form=cl(p.form+0.15+q*0.15,-1,1);m=`The coaches are on it with ${p.n}.`;}break;
   case 'autoLines':S.lines=G.autoLines(S.tid);S.linesTid=S.tid;m='Lines rebuilt by rating.';break;
   case 'ltir':if(p){const r=G.setLtir(p);m=r.m;}break;
   case 'pracNormal':S.prac='normal';m='Practice eased to normal.';break;
   case 'gRotate':S.gRot='rotate';m='Goalies rotate: the backup starts 1 in 3.';break;
   case 'rest':S.energy=cl(S.energy+25,0,100);S.stress=cl(S.stress-6,0,100);m='A real day off. Energy +25.';break;
   case 'autoFix':{const r=G.autoFix();m=r.length?r.join('; '):'Roster is fine.';break;}
   case 'extend':if(p){p.extOK=1;const n=G.negoStart(p.id,'ext');if(n){ui='nego';m='Talks open.';}}break;
   case 'capFix':{const c=G.active(S.tid).filter(x=>!x.nmc&&G.wvExempt(x)).sort((a,b)=>b.sal-a.sal)[0];if(c){const r=G.sendDown(c);m=r.m;}else m='No clean fix. Do it by hand.';break;}
   case 'swapUp':{const u=P(a.args.up),d=P(a.args.dn);if(chance(0.6+q*0.4)){const r1=G.sendDown(d);const r2=G.callUp(u);m=`${r1.m} ${r2.m}`;}else{m=`The scouts oversold ${u?u.n:'him'}. He's not ready. Left as is.`;}break;}
   case 'cover':m='Head to Scout a region on your actions list.';break;
   case 'target':if(p){S.ss.targets=(S.ss.targets||[]).concat([p.id]).slice(-6);m=`${p.n} is flagged. Find him in the trade builder.`;ui='trade';}break;
   case 'pass':m=a.args.m||'Passed up the chain.';G.fx({pf:0.5});break;
   case 'nav':m='Noted.';break;}
  G.logRes(G.ADV_WHO[a.who][1],m);return {ok:1,m,ui};};

/* ---------- objectives "in progress" ---------- */
G.objLate=()=>{const S=G.S;return S.phase!=='reg'||S.week>=20;};

/* ---------- migration + new game ---------- */
const ve0=G.v2ensure;G.v2ensure=S=>{const r=ve0(S);S=S||G.S;const old=G.S;G.S=S;try{G.staffEnsure(S);G.attrAll();S.v24=1;}finally{G.S=old||S;}return r;};
const ng0=G.newGame;G.newGame=o=>{const S=ng0(o);G.staffEnsure(S);G.attrAll();S.v24=1;return S;};
const ld0=G.load;if(ld0)G.load=(...a)=>{const r=ld0(...a);if(G.S){G.staffEnsure(G.S);G.attrAll();}return r;};
G.netWorth=()=>{const S=G.S;return S.cash+G.stakeVal()-(S.debt||0)+(G.finWorth?G.finWorth():0);};
})(window.G=window.G||{});
