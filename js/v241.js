/* v2.4.1: age gates, grammar helper, Owner's Kid stages, memory + story threads (dynamic events),
   career web (side careers, sabbatical, return), ambitions, market swings. */
(function(G){
'use strict';
const {ri,pick,cl,chance,shuf}=G;const R=G.ROLES;const P=id=>G.P(id);
G.VER='2.4.1';
/* ---------- grammar: "the Notes" + plural verbs ---------- */
G.SING_NICK=new Set(['Prairie Fire','Altitude','Twang','Scorch','Riptide','Mirage','Gale','Rideau']);
const nickOf=t=>typeof t==='string'?t:(t&&t.nick)||'';
G.theNick=t=>{const n=nickOf(t);return /^the /i.test(n)?n:'the '+n;};
G.isPlNick=t=>!G.SING_NICK.has(nickOf(t));
G.vb=(t,sing,plur)=>G.isPlNick(t)?plur:sing;

/* ---------- age gates ---------- */
G.isMinor=()=>G.S.age<18;
G.under21=()=>G.S.age<21;
G.ROMANCE_CARDS=['heiress','familyPlayoffs','ultimatum','inlaws','firstWord','loveParents','loveJob','loveJealous','loveAnniv'];
G.matchRange=()=>{const a=G.S.age;let lo=Math.max(21,Math.floor(a/2)+7),hi=Math.max(lo+2,(a-7)*2);if(a<25)hi=Math.min(hi,a+6);return [lo,Math.min(hi,90)];};
const mp0=G.mkPerson;G.mkPerson=src=>{const c=mp0(src);const [lo,hi]=G.matchRange();c.age=cl(c.age,lo,hi);return c;};
const gateLove=(k)=>{const S=G.S;if(S.age<18)return {ok:0,m:'You\'re '+S.age+'. Romance can wait until you\'re grown up. For now: school, friends and hockey.'};
  if(S.age<21&&(k==='bar'||k==='app'))return {ok:0,m:k==='app'?'The dating app is 21+.':'Bars and nightlife are 21+.'};return null;};
const la1=G.loveAct;G.loveAct=(k,arg)=>{if(['bar','friends','app','askout','swipe'].includes(k)){const g=gateLove(k);if(g)return g;}return la1(k,arg);};
const meet1=G.meet;G.meet=src=>{if(G.S.age<18)return null;return meet1(src);};
const bp1=G.becomePartner;G.becomePartner=(c,st,rel)=>{if(G.S.age<18)return;return bp1(c,st,rel);};
const np1=G.ACT.newPartner;if(np1)G.ACT.newPartner=a=>{if(G.S.age<18)return '';return np1(a);};
G.stripMinorRomance=S=>{if(!S||S.age>=18)return;S.contacts=(S.contacts||[]).filter(c=>c.k!=='partner');if(S.love){S.love.status='single';S.love.cand=null;S.love.deck=[];}};
// alcohol-flavoured free time under 21 → age-fit versions
const FR0=G.FREE.map(f=>Object.assign({},f));
const MINOR_FREE={bar:{ic:'🏒',t:'Street hockey with friends',fx:{fm:3,st:-8,lk:2}},friends:{ic:'🎮',t:'Game night with friends',fx:{st:-12,fm:1}}};
const fr1=G.doFree;G.doFree=id=>{const f=G.FREE.find(x=>x.id===id);const alt=G.under21()&&MINOR_FREE[id];if(alt&&f){const save={t:f.t,fx:f.fx,risk:f.risk,ic:f.ic};Object.assign(f,{t:alt.t,fx:alt.fx,risk:0,ic:alt.ic});try{return fr1(id);}finally{Object.assign(f,save);}}return fr1(id);};
G.freeView=()=>G.FREE.map(f=>{const alt=G.under21()&&MINOR_FREE[f.id];return alt?Object.assign({},f,{t:alt.t,ic:alt.ic}):f;});

/* ---------- ensure ---------- */
G.v241ensure=S=>{if(!S)return;
  S.mem=S.mem||{};S.threads=S.threads||[];S.pace=S.pace||{tension:30,last:-9,quiet:0};
  S.amb=S.amb||[];S.side=S.side||null;S.web=S.web||{hist:[]};
  if(S.role==='heir'||S.heir){S.hk=S.hk||{grades:55,shadow:0,intern:0,dinner:0,jr:0,biz:0,fo:0,board:0,rebel:false,notes:[]};}
  G.stripMinorRomance(S);};
const ve=G.v2ensure;G.v2ensure=S=>{const r=ve(S);G.v241ensure(S||G.S);return r;};
const ng=G.newGame;G.newGame=o=>{const S=ng(o);G.v241ensure(S);return S;};

/* ---------- memory: NPCs remember ---------- */
G.remember=(who,kind,txt,d)=>{const S=G.S;S.mem=S.mem||{};const m=S.mem[who]=S.mem[who]||{rel:0,ev:[]};
  m.rel=cl(m.rel+(d||0),-100,100);m.ev.unshift({s:S.season,w:S.week,kind,txt});m.ev=m.ev.slice(0,6);return m;};
G.memRel=who=>((G.S.mem||{})[who]||{}).rel||0;
G.NPCN={dad:'Dad (the owner)',owner:'The owner',coach:'The head coach',gm:'The GM',reporter:'the beat reporter',family:'Your family',friend:'Your best friend'};
G.npcName=k=>{const S=G.S,t=G.my();if(k==='dad')return 'Dad';if(k==='owner')return S.heir?'Dad':(t.own||'The owner');if(k==='coach')return t.coach||'The head coach';if(k==='gm')return t.gm||'The GM';
  if(k==='reporter')return (S.ppl&&S.ppl.reporter)||'The reporter';if(k==='friend')return (S.ppl&&S.ppl.friend)||'Your friend';if(k&&k.startsWith('rival:')){const r=S.teams[+k.slice(6)];return r?`${r.gm} (${r.ab} GM)`:'A rival GM';}return G.NPCN[k]||k;};
/* schedule a thread beat: fires in `weeks` weeks (can cross seasons) */
G.thread=(kind,weeks,data)=>{const S=G.S;S.threads=S.threads||[];S.threads.push({kind,due:S.season*40+S.week+weeks,data:data||{},s0:S.season});};
const now=()=>G.S.season*40+G.S.week;

/* ---------- Owner's Kid stages ---------- */
G.heirStage=()=>{const S=G.S;if(S.role!=='heir')return null;const h=S.hk||{};if(h.rebel)return 'rebel';if(S.age<18)return 'school';if(S.age<22)return 'college';if(!h.board)return 'exec';return 'succ';};
G.HEIR_STAGES=[['school','🎒','School & junior ops intern','Ages 14–17'],['college','🎓','College & front-office assistant','Ages 18–21'],['exec','🏛️','Team VP / board seat','22+'],['succ','👑','Take over: president or owner','When you\'re ready']];
G.heirMiles=()=>{const S=G.S,h=S.hk||{},st=G.heirStage();const M={
  school:[['Keep your grades up (70+)',h.grades>=70,`${Math.round(h.grades)}`],['Shadow the scouts 3 times',h.shadow>=3,`${h.shadow}/3`],['Do summer intern work twice',h.intern>=2,`${h.intern}/2`],['Family dinners with Dad (2)',h.dinner>=2,`${h.dinner}/2`]],
  college:[['Finish business school (3 terms)',h.biz>=3,`${h.biz}/3`],['Front-office assistant projects (3)',h.fo>=3,`${h.fo}/3`],['Dad\'s trust ≥ 60',S.m.owner>=60,`${Math.round(S.m.owner)}`]],
  exec:[['Earn a board seat',!!h.board,h.board?'✓':'present to the board'],['Family behind you (Family ≥ 55)',S.m.family>=55,`${Math.round(S.m.family)}`]],
  succ:[[`Control ≥ 51% (you have ${G.control()}%)`,G.control()>=51,`${G.control()}%`],['Or be named president by the board',S.role==='president','']]};
  return M[st]||M.school;};
// heir promotion: only from exec stage with a board seat (stage-fit)
const rv0=G.review;G.review=()=>{const r=rv0();const S=G.S;if(S.role==='heir'&&r&&r.res==='promoted'){const h=S.hk||{};if(S.age<22||!h.board){r.res='kept';r.txt=S.age<22?`You're ${S.age}. Keep learning: the front office comes after college.`:'You\'re in the front office. Earn a board seat to be considered for president.';}}
  if(S.role==='heir'&&r&&r.res==='fired'){r.res='kept';r.txt='Dad isn\'t firing his own kid. But he noticed.';}return r;};

/* ---------- heir actions (stage-fit) ---------- */
const add=a=>{G.AX.push(a);return a;};
const heir=st=>S=>S.role==='heir'&&(!st||[].concat(st).includes(G.heirStage()));
const H=()=>G.S.hk;
add({id:'hStudy',ic:'📚',t:'Study',d:'Grades up. Dad notices good report cards.',ap:1,en:8,ok:heir(['school','rebel']),
  pick:()=>[{k:'grind',l:'Grind: library every night',s:'Big grades +, tiring'},{k:'steady',l:'Steady routine',s:'Grades +, balanced'},{k:'coast',l:'Coast on charm',s:'Grades −, stress −'}],
  run:k=>{const h=H();if(k==='coast'){h.grades=cl(h.grades-ri(2,5),0,100);G.fx({st:-6});return `You coasted. Grades ${Math.round(h.grades)}.`;}
    const up=k==='grind'?ri(4,8):ri(2,5);h.grades=cl(h.grades+up,0,100);if(k==='grind')G.fx({en:-6,st:3});if(h.grades>=85&&!h.honor){h.honor=1;G.fx({ow:3,fm:3});return `Report card: ${Math.round(h.grades)}. Honor roll! Dad puts it on the fridge. Dad's trust +3.`;}
    return `Studied. Grades ${Math.round(h.grades)}.`;}});
add({id:'hShadow',ic:'🔭',t:'Shadow a scout',d:'Ride along to a junior game. Learn to read players.',ap:1,en:8,ok:heir(['school','college','rebel']),
  run:()=>{const h=H(),S=G.S;h.shadow++;const p=pick(S.pros||[]);if(p)p.know=Math.min(100,(p.know||0)+8);G.fx({rp:1});G.remember('scout','shadow','You rode along to a junior game.',2);
    return `You sat next to the area scout for three periods.${p?` You both liked ${p.n}.`:''} Scout trips: ${h.shadow}.`;}});
add({id:'hIntern',ic:'🧢',t:'Summer intern work',d:'Video room, ticket office, equipment cage.',ap:1,en:10,ok:heir(['school','college']),
  pick:()=>[{k:'video',l:'Video room',s:'Learn the coaches\' language'},{k:'tix',l:'Ticket office',s:'Learn the business side'},{k:'equip',l:'Equipment cage',s:'The players remember who sharpened their skates'}],
  run:k=>{const h=H();h.intern++;if(k==='video')G.fx({pf:2});if(k==='tix')G.fx({cn:2});if(k==='equip')G.fx({lk:3});G.fx({ow:1});
    return `${{video:'You cut clips until midnight. The video coach said "not bad, kid."',tix:'You learned how a sellout actually happens.',equip:'You sharpened 40 pairs of skates. Two players learned your name.'}[k]} Intern stints: ${h.intern}.`;}});
add({id:'hDinner',ic:'🍽️',t:'Family dinner with Dad',d:'Talk hockey, school and the future at the table.',ap:1,en:4,ok:S=>S.role==='heir'||S.heir,
  pick:()=>[{k:'listen',l:'Listen and ask questions',s:'Dad\'s trust +, family +'},{k:'ideas',l:'Share an idea about the team',s:'Scales with your grades / business school'},{k:'future',l:'Ask about your future with the team',s:'Unlocks hints about the path'}],
  run:k=>{const h=H(),S=G.S;h.dinner++;
    if(k==='ideas'){const smart=G.heirStage()==='school'?h.grades:50+h.biz*12;if(chance(cl(smart/110,0.2,0.9))){G.fx({ow:4,fm:2});G.remember('dad','idea','You pitched an idea at dinner and he liked it.',4);return 'Dad puts down his fork. "Huh. Write that down." Trust +4.';}G.fx({ow:-1});return 'Dad smiles politely. "Finish your peas."';}
    if(k==='future'){const st=G.heirStage();return {school:'Dad: "School first. Then we\'ll see about a summer in the hockey ops office."',college:'Dad: "Finish your degree. The assistant job in hockey ops is yours if you earn it."',exec:'Dad: "There\'s a board seat with your name on it. Show them you\'re more than my kid."',succ:'Dad: "One day this is yours. Don\'t make me regret saying that."',rebel:'Dad is quiet for a while. "The door isn\'t locked, you know."'}[st];}
    G.fx({ow:2,fm:3,st:-4});return 'A good dinner. Dad tells the story about the 1998 playoff run again. You let him.';}});
add({id:'hJr',ic:'🏒',t:'Junior hockey ops',d:'Help the junior affiliate: stats, video, billets.',ap:1,en:8,ok:heir(['school','college']),
  run:()=>{const h=H();h.jr++;G.fx({rp:1,pf:1});return `You logged stats for the junior team and found a kid nobody was watching. Junior ops: ${h.jr}.`;}});
add({id:'hAllow',ic:'💵',t:'Allowance',d:'Weekly allowance from Dad. Chores and grades help.',ap:0,en:0,ok:heir(['school','rebel']),
  can:S=>S.hk.allowS===S.season&&S.hk.allowW===S.week?'You already got this week\'s allowance.':null,
  run:()=>{const h=H(),S=G.S;h.allowS=S.season;h.allowW=S.week;const amt=+(0.0002*(1+h.grades/100)*((S.eco||{}).cpi||1)).toFixed(5);S.cash=+(S.cash+amt).toFixed(5);return `Allowance: ${G.$(amt)}. ${h.grades>=80?'Dad added a little for the grades.':''}`;}});
add({id:'hBiz',ic:'🎓',t:'Business school',d:'Term projects in finance and management.',ap:1,en:10,ok:heir('college'),
  run:()=>{const h=H();h.biz=Math.min(6,h.biz+1);G.fx({cn:1,rp:1});if(h.biz===3){G.remember('dad','biz','You finished business school.',5);return 'You finished business school. Dad frames the diploma next to his Cup photo.';}return `Term done (${h.biz}/3). Case study: why arena naming rights are priced the way they are.`;}});
add({id:'hFO',ic:'🗂️',t:'Front-office assistant',d:'Cap sheets, scouting databases, contract files.',ap:1,en:8,ok:heir(['college','exec']),
  pick:()=>[{k:'cap',l:'Update the cap sheet',s:'Learn the cap'},{k:'db',l:'Clean the scouting database',s:'Prospect knowledge +'},{k:'files',l:'Organize contract files',s:'GM notices'}],
  run:k=>{const h=H(),S=G.S;h.fo++;if(k==='db'&&S.pros)S.pros.forEach(p=>{p.know=Math.min(100,(p.know||0)+3);});G.fx({pf:1,rp:1});G.remember('gm','fo','You helped in the front office.',2);
    return `${{cap:'The cap sheet balances. The capologist nods.',db:'You fixed 200 prospect entries.',files:'The GM found the file he needed in ten seconds. He noticed.'}[k]} Projects: ${h.fo}.`;}});
add({id:'hBoard',ic:'🏛️',t:'Present to the board',d:'Pitch yourself for a board seat.',ap:1,en:10,ok:S=>S.role==='heir'&&S.age>=21&&!S.hk.board,
  run:()=>{const h=H(),S=G.S;const p=cl(0.2+S.m.owner/250+S.h.rep/300+h.biz*0.08+h.fo*0.04,0.1,0.9);
    if(chance(p)){h.board=1;G.fx({rp:4,ow:3,leg:2});G.remember('dad','board','The board gave you a seat.',8);return `The board votes you a seat (${Math.round(p*100)}% odds). You're the youngest director in the league.`;}
    G.fx({st:3});return `The board wants "another year of seasoning" (${Math.round(p*100)}% odds). Build trust and experience.`;}});
add({id:'hSucc',ic:'👑',t:'Talk succession with Dad',d:'Ask to be named president, or about the family trust.',ap:1,en:6,ok:S=>S.role==='heir'&&!!S.hk.board,
  pick:()=>[{k:'pres',l:'Ask to be named team president',s:'Needs Dad\'s trust ≥ 65'},{k:'trust',l:'Ask about the family trust',s:'Voting shares for later'}],
  run:k=>{const S=G.S;if(k==='pres'){if(S.m.owner>=65&&chance(0.6)){S.role='president';G.mkObj();G.fx({rp:5,leg:3});return 'Dad: "It\'s yours to run." You are the team PRESIDENT.';}G.fx({ow:-1});return 'Dad: "Not yet. Show me another year."';}
    if(!S.trust){const t=G.my();const pct=Math.min(35,t.ct.own-10);if(pct>0){t.ct.own=+(t.ct.own-pct).toFixed(2);S.trust={tid:S.tid,pct};return `Dad moves ${pct}% into a family trust with you as voting trustee (Family ≥ 55 keeps your vote).`;}}
    return 'The trust is already set up. See Me → Cap table.';}});
add({id:'hRebel',ic:'🚪',t:'Leave the family business',d:'Make your own way: scout, video coach, media, business.',ap:1,en:4,ok:S=>S.role==='heir'&&!S.hk.rebel&&S.age>=16,
  pick:()=>[{k:'scout',l:'Become a junior scout somewhere else',s:'Start over on the scouting ladder'},{k:'videoCoach',l:'Become a video coach elsewhere',s:'Start over on the coach ladder'},{k:'media',l:'Go into media',s:'Side career: broadcaster'},{k:'business',l:'Start a business',s:'Side career: business'}],
  run:k=>{const S=G.S,h=H();h.rebel=true;G.remember('dad','rebel','You left the family business.',-15);G.fx({fm:-8,ow:-6});
    if(k==='scout'||k==='videoCoach'){const t=pick(S.teams.filter(x=>x.id!==S.tid));S.web.hist.push({s:S.season,t:`Left the family business to be a ${R[k].t} with the ${t.city} ${t.nick}`});
      G.takeJob({tid:t.id,role:k,tag:'Down',pay:R[k].pay});return `You take the ${R[k].t} job with the ${t.city} ${t.nick}. Dad notes it in the family file.`;}
    S.side={k,lvl:1,xp:0,since:S.season};S.web.hist.push({s:S.season,t:`Left the family business for ${k}`});return `You told Dad you're going into ${k}. He said "we'll talk at Thanksgiving."`;}});

/* ---------- side careers, sabbatical, quit & return (career web) ---------- */
G.SIDES={
 media:{n:'Broadcaster / media',ic:'🎙️',pay:[0.08,0.18,0.4],fx:{md:2,fol:6},lv:['Guest analyst','Studio analyst','Lead broadcaster']},
 business:{n:'Business',ic:'🏪',pay:[0.05,0.2,0.6],fx:{cn:2},lv:['Small operator','Investor','Dealmaker']},
 politics:{n:'City politics',ic:'🏛️',pay:[0.06,0.15,0.3],fx:{cn:3,fn:1},lv:['Campaign volunteer','City council','Deputy mayor']},
 agent:{n:'Player agent',ic:'🕴️',pay:[0.1,0.3,0.8],fx:{cn:2,rp:1},lv:['Junior agent','Agent','Super-agent']}};
G.sideWeek=()=>{const S=G.S,sd=S.side;if(!sd)return;const d=G.SIDES[sd.k];const pay=d.pay[Math.min(2,sd.lvl-1)]/26;S.cash=+(S.cash+pay).toFixed(5);sd.xp=(sd.xp||0)+1;
  if(sd.lvl<3&&sd.xp>=20){sd.lvl++;sd.xp=0;G.info('SIDE CAREER',`You moved up: ${d.lv[sd.lvl-1]}.`,'📈');}};
G.startSide=k=>{const S=G.S;if(!G.SIDES[k])return {ok:0,m:'?'};if(S.age<18)return {ok:0,m:'Side careers open at 18.'};S.side={k,lvl:1,xp:0,since:S.season};S.web.hist.push({s:S.season,t:`Started a side career: ${G.SIDES[k].n}`});return {ok:1,m:`You started a side career in ${G.SIDES[k].n}. It pays weekly alongside your job.`};};
G.sabbatical=()=>{const S=G.S;if(S.role==='heir'&&S.age<18)return {ok:0,m:'Not yet.'};if(S.sab)return {ok:0,m:'You\'re already on sabbatical.'};
  S.sab={role:S.role,tid:S.tid,season:S.season};S.web.hist.push({s:S.season,t:`Sabbatical from ${R[S.role].t}`});return {ok:1,m:'You step away for a season. Your side career and life carry on; the league keeps your name on a list.'};};

/* ---------- ambitions (BitLife-style, self-picked) ---------- */
G.AMB={
 cup:{n:'Win the Cup',ic:'🏆',p:S=>S.seasonHist.some(h=>/Champions/.test(h.po||''))},
 owner:{n:'Own a team',ic:'👑',p:S=>S.role==='owner'||G.control()>=51},
 rich:{n:'Reach $10M net worth',ic:'💰',p:S=>G.netWorth()>=10},
 love:{n:'Find love and settle down',ic:'💞',p:S=>S.love&&['married','engaged'].includes(S.love.status),adult:1},
 media:{n:'Become a media star',ic:'📺',p:S=>(S.side&&S.side.k==='media'&&S.side.lvl>=3)||S.fol>=50000},
 biz:{n:'Build a business empire (3 businesses)',ic:'🏪',p:S=>S.fin&&S.fin.biz.length>=3},
 heir:{n:'Earn the family team',ic:'🎓',p:S=>S.heir&&(S.role==='president'||S.role==='owner'),heir:1},
 legacy:{n:'Hall-of-fame legacy (100+)',ic:'🌟',p:S=>S.legacy>=100}};
G.ambCheck=()=>{const S=G.S;S.ambDone=S.ambDone||[];(S.amb||[]).forEach(k=>{const a=G.AMB[k];if(a&&!S.ambDone.includes(k)&&a.p(S)){S.ambDone.push(k);G.fx({leg:3});G.info('AMBITION ACHIEVED',`${a.n}. Legacy +3.`,'🎯');}});};

/* ---------- Drug Wars-style market swings ---------- */
G.swingWeek=()=>{const S=G.S;if(!S.mkt)return;S.swing=S.swing||{};
  if(chance(0.08)){const L=[...G.STOCKS.filter(x=>x.s!=='IDX'),...G.COINS];const x=pick(L),up=chance(0.55);const f=up?1.15+G.rnd()*0.35:0.7+G.rnd()*0.15;S.mkt[x.s].p=+(S.mkt[x.s].p*f).toPrecision(6);
    S.swing={s:x.s,up,w:now()};G.news(up?'📈':'📉',`${x.n} ${up?'spikes':'crashes'} ${up?'+':''}${Math.round((f-1)*100)}% on ${up?pick(['a surprise deal','heavy buying','a viral moment']):pick(['a downgrade','panic selling','a missed forecast'])}.`);}};

/* ---------- dynamic story threads (condition-driven, remembered) ---------- */
const roleKind=()=>{const r=G.S.role;if(r==='heir')return 'heir';if(['videoCoach','asstCoach','ahlCoach','headCoach'].includes(r))return 'coach';if(['scout','dirScout'].includes(r))return 'scout';if(r==='owner')return 'owner';return 'fo';};
G.record=()=>{const t=G.my(),gp=t.w+t.l+t.otl;return gp?G.pts(t)/(gp*2):0.5;};
const D=(ti,ic,tx,o,extra)=>Object.assign({ti,ic,tx,o},extra||{});
G.THREAD={
 // Dad remembers a dinner promise / idea (heir)
 dadPromise:(d)=>D('DAD REMEMBERS',d.good?'🤝':'🕰️',d.good?`At dinner last season you pitched an idea. Dad brings it up: "I used that. It worked. I've been thinking about you for the ${d.stage==='school'?'summer internship':'front office'}."`:`Months ago you asked Dad about your future. He said "we'll see." He's still saying it.`,
   d.good?[['Thank him and ask for more responsibility',{ow:4,rp:2,act:'thr',args:{k:'dadMore'}},''],['Say it was a team effort',{ow:2,fm:2},'Dad smiles. "Modest. Unusual in this family."']]
   :[['Push him for an answer',{ow:-1,act:'thr',args:{k:'dadPush'}},''],['Let it go and keep working',{pf:1,fm:1},'You let your work talk.']]),
 // rival GM grudge comes back
 rivalGrudge:(d)=>{const t=G.S.teams[d.tid];return D('A RIVAL GM CALLS BACK','📞',`${t.gm} (${t.city} ${t.nick}) hasn't forgotten. "${d.why||'You embarrassed me at the deadline.'}" He's offering you a deal that looks too good.`,
   [['Take the deal anyway',{act:'thr',args:{k:'rivalTake',tid:d.tid}},''],['Pass. He\'s setting you up',{rp:1},'You pass. He expected that.'],['Call him and clear the air',{act:'thr',args:{k:'rivalTalk',tid:d.tid}},'']]);},
 // reporter you helped / burned
 reporter:(d)=>D('THE BEAT REPORTER',d.good?'📰':'🗞️',d.good?`${G.npcName('reporter')} owes you one for the exclusive. "Got anything for me? I'll make you look good."`:`${G.npcName('reporter')} is writing a piece. Their notes say you dodged them last time.`,
   d.good?[['Give them a scoop',{md:4,cn:2,act:'thr',args:{k:'scoop'}},''],['Save the favor',{cn:1},'You keep the favor in your pocket.']]
   :[['Sit down with them',{md:2,act:'thr',args:{k:'sitdown'}},''],['Ignore it',{md:-3},'The piece runs. It isn\'t kind.']]),
 // market swing: buy low / sell high moment
 swing:(d)=>{const S=G.S,q=S.mkt[d.s];return D(d.up?'PRICE SPIKE':'PRICE CRASH',d.up?'📈':'📉',`${d.s} just ${d.up?'spiked':'crashed'}. ${d.up?'Sell into the spike, or ride it?':'Buy the dip, or wait?'} Price now $${q?q.p:'—'}.`,
   d.up?[['Sell into the spike',{act:'thr',args:{k:'sellSpike',s:d.s}},''],['Hold',{},'You hold.'] ]:[['Buy the dip',{act:'thr',args:{k:'buyDip',s:d.s}},''],['Stay out',{},'You stay out.']]);},
 // a player remembers how you treated him
 playerMem:(d)=>{const p=P(d.pid);if(!p)return null;return D('HE REMEMBERS',d.good?'🙏':'😠',d.good?`${p.n} stops you in the hallway. "You went to bat for me last year. I haven't forgotten."`:`${p.n} hasn't forgotten. "${d.why||'You promised me a bigger role.'}" His agent called twice.`,
   d.good?[['Ask him to mentor a young player',{lk:3,act:'thr',args:{k:'mentorAsk',pid:p.id}},''],['Thank him',{lk:1},'He nods.']]
   :[['Make it right',{act:'thr',args:{k:'makeRight',pid:p.id}},''],['Stand firm',{lk:-3},'He walks off. The room saw.']]);},
 // mid-season goal (Madden-style owner goals)
 midGoal:(d)=>D('MID-SEASON CHECK-IN','🎯',d.tx,[['Set a target for the stretch run',{act:'thr',args:{k:'goalSet',g:d.g}},''],['Stay the course',{},'Steady.']]),
};
Object.assign(G.ACT,{thr:a=>{const S=G.S;switch(a.k){
  case 'dadMore':H().fo=(H().fo||0)+1;return 'Dad: "All right. More responsibility." Front-office projects +1.';
  case 'dadPush':G.remember('dad','push','You pushed Dad for an answer.',-2);return 'Dad: "Patience." It isn\'t an answer.';
  case 'rivalTake':G.rel(a.tid,3);G.fx({rp:-1});return 'You take it. It works out… this time. He\'ll remember that too.';
  case 'rivalTalk':if(chance(0.55+G.S.h.conn/300)){G.rel(a.tid,15);G.remember('rival:'+a.tid,'peace','You cleared the air.',15);return 'A long call. By the end you\'re laughing about it. Grudge gone.';}G.rel(a.tid,-3);return 'He hangs up. Worse, somehow.';
  case 'scoop':G.remember('reporter','scoop','You gave the reporter a scoop.',6);return 'The scoop runs with your name spelled right. Media +. The reporter owes you again.';
  case 'sitdown':G.remember('reporter','sitdown','You sat down with the reporter.',5);return 'Forty minutes, off the record first. The piece is fair.';
  case 'sellSpike':{const f=S.fin,coin=G.COINS.some(c=>c.s===a.s),book=coin?f.cry:f.stk;const own=book[a.s]||0;if(!own)return 'You didn\'t own any.';const r=G.trade(coin?'c':'s',a.s,-own*0.5);return r.m;}
  case 'buyDip':{const coin=G.COINS.some(c=>c.s===a.s);const r=G.trade(coin?'c':'s',a.s,G.qtyFor(a.s,S.cash*0.25));return r.m;}
  case 'mentorAsk':{const p=P(a.pid);if(p)p.mor=cl(p.mor+5,0,100);return 'He takes a kid under his wing. Locker room +.';}
  case 'makeRight':{const p=P(a.pid);if(p){p.mor=cl(p.mor+10,0,100);G.remember('player:'+p.id,'right','You made it right.',10);}return 'You sit down, apologize, and lay out a plan. He believes you. For now.';}
  case 'goalSet':S.goal=(S.goal||{});S.goal[a.g]=S.season;return 'Target set. The staff room knows.';
  }return '';}});

/* pacing: storyteller tension (RimWorld-style on/off) */
G.EVGAP={'REPORT CARD':16,'MID-SEASON CHECK-IN':40,'THANKSGIVING TABLE':30,'PRICE SPIKE':12,'PRICE CRASH':12};
G.storyWeek=()=>{const S=G.S;if(!S||S.fired||S.phase==='review')return;G.v241ensure(S);const pc=S.pace;const t=now();
  // 1) due thread beats first (callbacks)
  const due=S.threads.filter(x=>x.due<=t);S.threads=S.threads.filter(x=>x.due>t);
  let firedBeat=false;
  for(const th of due){const mk=G.THREAD[th.kind];const c=mk&&mk(th.data);if(c){G.queueDyn(c,null,false);S.thrLog=(S.thrLog||[]).concat([{k:th.kind,s0:th.s0,s:S.season}]).slice(-30);firedBeat=true;break;}}
  S.threads=S.threads.concat(firedBeat?due.slice(1):due);
  if(firedBeat){pc.last=t;return;}
  // 2) condition-driven events, paced: quiet after a beat, more likely when tension builds
  const since=t-pc.last;if(since<2){pc.quiet++;return;}
  const rec=G.record(),stress=S.stress||0;pc.tension=cl(pc.tension+(rec<0.45?6:-2)+(stress>70?4:0)+(since>4?6:0),0,100);
  if(!chance(0.10+pc.tension/250))return;
  let c=null;S.evSeen=S.evSeen||{};for(let k=0;k<4&&!c;k++){const e=G.genEvent();if(!e)break;const last=S.evSeen[e.ti];if(last!=null&&t-last<(G.EVGAP[e.ti]||10))continue;c=e;}
  if(c){S.evSeen[c.ti]=t;G.queueDyn(c,null,false);pc.last=t;pc.tension=cl(pc.tension-25,0,100);}};
G.genEvent=()=>{const S=G.S,k=roleKind(),rec=G.record(),pool=[];const add=(w,f)=>pool.push([w,f]);
  // heir: school / family / stage
  if(k==='heir'){const st=G.heirStage(),h=S.hk;
    if(st==='school'){add(3,()=>D('REPORT CARD','📝',`Report cards are out. You're at ${Math.round(h.grades)}.`,[['Study harder this term',{act:'thr',args:{k:'studyUp'}},''],['Focus on hockey ops instead',{rp:1},'You spend the evenings in the video room.'],['It\'s fine',{},'Dad disagrees, quietly.']]));
      add(2,()=>D('JUNIOR ROAD TRIP','🚌','The junior affiliate needs someone to chart shots on a weekend road trip.',[['Go. Chart every shot',{rp:2,pf:1,act:'thr',args:{k:'jrTrip'}},''],['Stay home and study',{act:'thr',args:{k:'studyUp'}},'']]));}
    if(st==='college')add(3,()=>D('GROUP PROJECT','🎓','Your business-school group wants you to do the finance model. They also want to put your dad\'s name on the cover.',[['Do the model yourself',{act:'thr',args:{k:'bizUp'}},''],['Split it fairly',{cn:1},'Everyone does a share.']]));
    add(2,()=>D('FAMILY DINNER: TEAM BUSINESS','🍽️','At dinner Dad asks what you\'d change about the team\'s direction.',[['Back Dad\'s plan',{ow:3,fm:1},'Dad nods and moves on to the schedule.'],['Offer your own idea',{act:'thr',args:{k:'ideaDinner'}},''],['Keep it to hockey talk',{fm:1},'Scores, prospects, nothing contentious.']]));
  }
  // coach track
  if(k==='coach'){if(rec<0.45)add(3,()=>D('PLAYERS-ONLY MEETING','🚪','The veterans held a players-only meeting. You weren\'t invited. Someone tells you what was said.',[['Address it at practice',{lk:2,act:'thr',args:{k:'address'}},''],['Let the leaders handle it',{lk:1},'The captain handles it. Mostly.'],['Change the lines',{pf:1,lk:-1},'New lines. Mixed reviews.']]));
    if(rec>0.6)add(2,()=>D('BUYING IN','🙌','The room is buying in. The captain asks if you\'ll back them with the front office on a team dinner budget.',[['Back them',{lk:3,ow:-1},'Team dinner. Great vibes. The GM sighs.'],['Not this month',{lk:-1},'Fine.']]));}
  // scouts
  if(k==='scout')add(3,()=>{const p=pick(S.pros||[]);return D('A HUNCH','🔭',`You keep coming back to ${p?p.n:'a kid'} in your notes. Nobody else has him high.`,[['Stake your name on him',{rp:1,act:'thr',args:{k:'hunch',pid:p&&p.id}},''],['Watch him twice more',{pf:1},'Two more viewings. Your notes get sharper.']]);});
  // front office
  if(k==='fo'){if(S.week>=14&&S.week<=G.DEADLINE)add(3,()=>{const r=pick(S.teams.filter(x=>x.id!==S.tid));return D('RIVAL GM CALLS','📞',`${r.gm} (${r.ab}) calls. He's dangling a rental and wants a prospect. ${r.rel<-10?'He remembers how you treated him last time.':''}`,
      [['Hear him out',{cn:1},'You listen. No promises.'],['Lowball him',{rel:[r.id,-4],act:'thr',args:{k:'lowball',tid:r.id}},''],['Not interested',{},'Click.']]);});}
  // owner
  if(k==='owner'){add(2,()=>D('SEASON TICKET HOLDERS','🎟️',`Season ticket holders want a town hall. Attendance is ${Math.round((S.biz.att||15000)/180)}% of a full house, roughly.`,[['Host it yourself',{fn:4,st:4},'Two hours of questions. They leave happier.'],['Send the president',{fn:1},'Polite. Distant.']]));}
  // money-driven (Drug Wars): swing follow-ups, rich problems
  if(S.swing&&now()-S.swing.w<=1){const sw=S.swing;add(3,()=>G.THREAD.swing(sw));}
  if(G.netWorth()>5&&S.age>=21)add(1,()=>D('A FRIEND WITH A PITCH','💼','An old friend has "the next big thing" and needs a partner.',[['Hear the pitch',{act:'thr',args:{k:'friendPitch'}},''],['Politely decline',{},'Friendship intact.']]));
  // positive / helpful events (mentors, allies, lucky breaks, favors returned)
  add(5,()=>{const who=pick(['A former coach','An older scout','A retired GM','Your first boss']);return D('A MENTOR CHECKS IN','🧭',`${who} calls with notes on your season and an offer to introduce you to people.`,[['Take the introduction',{cn:3,rp:1},'Two new contacts. One of them runs a scouting department.'],['Ask for advice instead',{pf:2},'Practical advice. You write it down.']]);});
  add(2,()=>D('A FAVOR RETURNED','🤝',`${pick(['A rival scout','A former colleague','An agent'])} remembers you helped them out. They're offering something useful.`,[['Accept the help',{rp:2,cn:2},'Useful information, no strings.'],['Save it for later',{cn:1},'You keep the favor in reserve.']]));
  if(rec>0.5)add(2,()=>D('GOOD PRESS','📰',`${G.theNick(G.my()).replace(/^t/,'T')} ${G.vb(G.my(),'is','are')} playing well, and a national outlet wants a feature on the staff behind it.`,[['Do the interview',{md:3,rp:2},'A fair, positive piece.'],['Credit the staff',{lk:2,md:1},'The staff appreciates it.']]));
  add(1.5,()=>D('LUCKY BREAK','🍀',pick(['A sponsor offers a small bonus for community work.','A prospect nobody rated scores a hat trick at a showcase your scouts attended.','Ticket demand jumps after a viral goal.']),[['Make the most of it',{fn:2,rp:1,cash:0.002},'It helps.'],['Note it and move on',{},'Noted.']]));
  // mild setbacks (~13% target): business friction, not personal hostility
  add(1.4,()=>D('BUDGET TRIM','📉','Finance asks every department to trim 5% for the rest of the season.',[['Trim travel and scouting trips',{fn:-1,pf:-1},'Fewer trips. Less coverage.'],['Trim equipment and extras',{lk:-1},'The room notices.'],['Make the case to keep it',{ow:-1},'Finance holds the line.']]));
  add(1.2,()=>D('SCHEDULE CHANGE','🗓️','A league scheduling change costs you a day of prep before a tough stretch.',[['Adjust the plan',{pf:1},'You rework the schedule.'],['Push through',{st:2},'Long week. Tired staff.']]));
  add(1.2,()=>D('KEY INJURY','🩹',`A key player is week-to-week with a lower-body injury.`,[['Call up from the AHL',{pf:-1},'The call-up holds his own, mostly.'],['Adjust the lines',{lk:-1},'The lines shift around it.']]));
  if(S.age>=18)add(1,()=>D('MARKET DIP','📉','Your portfolio is down this week on a broad market slide.',[['Hold',{},'You hold.'],['Review the allocation',{pf:1},'You rebalance toward safer picks.']]));
  // relationship-driven
  const rr=S.mem.reporter;if(rr&&rr.ev.length)add(2,()=>G.THREAD.reporter({good:rr.rel>=0}));
  const rivals=S.teams.filter(x=>x.id!==S.tid&&x.rel<=-20);if(rivals.length&&['fo','owner'].includes(k))add(2,()=>G.THREAD.rivalGrudge({tid:pick(rivals).id}));
  // mid-season goals
  if(S.week>=10&&S.week<=14&&(!S.goal||S.goal.mid!==S.season))add(2,()=>G.THREAD.midGoal({g:'mid',tx:`Halfway. ${G.theNick(G.my())} ${G.vb(G.my(),'is','are')} at ${G.rec(G.my())}. What does the second half need?`}));
  if(!pool.length)return null;const cands=pool.map(([w,f])=>{const c=f();return [w,c];}).filter(x=>x[1]);
  const tones=cands.map(x=>G.toneOf?G.toneOf(x[1]):'small');
  const wts=cands.map((x,i)=>x[0]*(G.toneScale?G.toneScale(tones[i],tones):1));
  const tot=wts.reduce((a,x)=>a+x,0);let r=G.rnd()*tot;for(let i=0;i<cands.length;i++){r-=wts[i];if(r<=0)return cands[i][1];}return cands[0][1];};
Object.assign(G.ACT,{});
const extra={
 studyUp:()=>{H().grades=cl(H().grades+ri(3,6),0,100);return `You hit the books. Grades ${Math.round(H().grades)}.`;},
 jrTrip:()=>{H().jr=(H().jr||0)+1;return 'You charted 180 shot attempts. The junior coach asks for your notes.';},
 bizUp:()=>{H().biz=Math.min(6,(H().biz||0)+1);return 'Your model is the one the professor shows the class.';},
 ideaDinner:()=>{if(chance(0.5)){G.fx({ow:3});G.remember('dad','idea','Your idea at Thanksgiving landed.',4);G.thread('dadPromise',ri(20,40),{good:1,stage:G.heirStage()});return 'The table goes quiet, then Dad says "That\'s not bad."';}return 'Your uncle talks over you. Next year.';},
 address:()=>{G.fx({lk:chance(0.6)?3:-2});return 'You address it head-on. It lands, or it doesn\'t. The room decides.';},
 hunch:a=>{const p=P(a.pid);if(p){p.staked=true;}return 'You stake your name on him. The draft will tell.';},
 lowball:a=>{G.thread('rivalGrudge',ri(15,45),{tid:a.tid,why:'You lowballed me in front of my scouts.'});return 'He laughs. "Cute." He\'ll remember.';},
 friendPitch:()=>{const S=G.S;const amt=+(S.cash*0.1).toFixed(5);if(amt<=0)return 'You have nothing to put in.';S.cash=+(S.cash-amt).toFixed(5);if(chance(0.6)){const g=amt*(1.3+G.rnd());S.cash=+(S.cash+g).toFixed(5);return `It worked. You get ${G.$(g)} back on ${G.$(amt)}.`;}return `It didn't work. ${G.$(amt)} gone. The friendship survives.`;}};
Object.assign(G.ACT.thr&&{} ,{});
const thr0=G.ACT.thr;G.ACT.thr=a=>{if(extra[a.k])return extra[a.k](a);return thr0(a);};

/* season-spanning callbacks: seed threads from what happened this season */
G.seedThreads=()=>{const S=G.S;if(S.role==='heir'&&G.memRel('dad')>=3&&chance(0.7))G.thread('dadPromise',ri(3,12),{good:1,stage:G.heirStage()});
  const ps=(S.promises||[]);ps.forEach(pr=>{if(!pr.done&&chance(0.6))G.thread('playerMem',ri(8,30),{pid:pr.pid,good:0});});};

/* ---------- hooks ---------- */
const nw=G.nextWeek;G.nextWeek=(...a)=>{const r=nw(...a);try{const S=G.S;if(S&&!S.over){G.v241ensure(S);G.sideWeek();G.swingWeek();G.storyWeek();G.ambCheck();}}catch(e){console.error(e);}return r;};
const cs=G.continueSeason;G.continueSeason=(...a)=>{const S0=G.S;try{G.seedThreads();}catch(e){}const r=cs(...a);try{G.v241ensure(G.S);G.ambCheck();}catch(e){}return r;};

/* ---------- role fit + age fit on actions ---------- */
const ax0=G.axFor;G.axFor=S=>{let l=ax0(S);
  if(S.role==='heir'){const st=G.heirStage();l=l.filter(a=>!['press','investors'].includes(a.id)||(S.age>=21&&['exec','succ'].includes(st)));
    if(S.age<21)l=l.filter(a=>a.id!=='pitchOwner'||false);}
  if(S.age<18)l=l.filter(a=>a.id!=='endorse');
  return l;};
G.hasPress0=G.hasPress;G.hasPress=()=>{const S=G.S;if(S.role==='heir'&&(S.age<21||!['exec','succ'].includes(G.heirStage())))return false;return G.hasPress0();};

/* romance-gated deck cards + minor sanity on load */
const el1=G.eligible;G.eligible=c=>{if(c&&G.S.age<18&&G.ROMANCE_CARDS.includes(c.id))return false;if(c&&G.S.age<18&&c.id==='crypto')return false;return el1(c);};
const ld=G.load;if(ld)G.load=(...a)=>{const r=ld(...a);try{G.v241ensure(G.S);}catch(e){}return r;};

const nx=G.AX.find(a=>a.id==='network');if(nx){Object.defineProperty(nx,'d',{get:()=>G.S&&G.S.age<18?'League contacts, reporters, community events.':'League contacts, media, events. Might meet someone.',configurable:true});
  Object.defineProperty(nx,'ic',{get:()=>G.S&&G.S.age<21?'🤝':'🍸',configurable:true});
  const rn=nx.run;nx.run=(k,...a)=>{const m=rn(k,...a);return G.S.age<21&&typeof m==='string'?m.replace(/^Drinks with/,'Lunch with'):m;};
  const pk=nx.pick;nx.pick=S=>{const l=pk(S);return S.age<18?l.map(x=>x.k==='event'?Object.assign({},x,{l:'Community event / team fan day',s:'+fans, meet staff and families'}):x):l;};}

G.giveAmt=v=>{const S=G.S,f=S.fin;if(v<=0)return {ok:0,m:'Pick an amount.'};if(v>S.cash)return {ok:0,m:'Not enough cash.'};const n=S.wa['fin:give']||0,dm=1/Math.pow(1+n,0.8);
  S.cash=+(S.cash-v).toFixed(5);S.wa['fin:give']=n+1;const sc=Math.min(4,Math.sqrt(v/Math.max(0.001,G.netWorth()))*8)*dm;G.fx({rp:sc,fn:sc*0.8,leg:sc>2?1:0});return {ok:1,m:`Donated ${G.$(v)} to youth hockey. The city noticed.`};};

/* ---------- weekly time split (work / life / rest), set with steppers ---------- */
G.splitEnsure=S=>{S.split=S.split||{work:50,life:25,rest:25};return S.split;};
G.splitStep=(k,d)=>{const S=G.S,sp=G.splitEnsure(S);const others=['work','life','rest'].filter(x=>x!==k);const nv=cl(sp[k]+d,0,100);let diff=nv-sp[k];
  if(diff>0){let avail=sp[others[0]]+sp[others[1]];diff=Math.min(diff,avail);for(const o of others){const take=Math.min(sp[o],Math.round(diff*sp[o]/Math.max(1,avail)));sp[o]-=take;diff-=take;}if(diff>0){for(const o of others){const take=Math.min(sp[o],diff);sp[o]-=take;diff-=take;}}}
  else if(diff<0){sp[others[0]]+=Math.ceil(-diff/2);sp[others[1]]+=Math.floor(-diff/2);}
  sp[k]=nv-Math.max(0,diff);const t=sp.work+sp.life+sp.rest;if(t!==100)sp.work+=100-t;return sp;};
G.splitWeek=()=>{const S=G.S;if(!S.split)return;const sp=S.split;
  S.stress=cl(S.stress+(50-sp.rest)*0.04-(sp.life-25)*0.03,0,100);
  if(G.addEffort&&sp.work>50)G.addEffort('split',(sp.work-50)/50*0.6);
  if(sp.life>=35){const p=G.partner&&G.partner();if(p)p.rel=cl(p.rel+0.6,0,100);S.m.family=cl(S.m.family+0.3,0,100);}
  if(S.role==='heir'&&S.hk&&sp.life>=30)S.hk.grades=cl(S.hk.grades+0.3,0,100);};
const nw2=G.nextWeek;G.nextWeek=(...a)=>{const r=nw2(...a);try{G.splitWeek();}catch(e){}return r;};
/* ---------- regular income for every career & life stage ---------- */
G.incomeInfo=()=>{const S=G.S,cpi=((S.eco||{}).cap||1);let label,yr=0;
  if(S.quit)return {label:'No income (you walked away)',wk:0,yr:0};
  if(S.heir&&S.disowned){label='Disowned: no family money';yr=0;}
  else if(S.role==='heir'){const st=G.heirStage();
    if(S.age<18){label='Allowance from Dad';yr=0.012*(0.7+((S.hk||{}).grades||55)/150);}
    else if(S.age<22){label='Intern stipend';yr=0.03;}
    else{label='Front-office salary';yr=0.09;}}
  else if(S.fired){const sv=S.sev||0;label=sv>0?`Severance (${sv} weeks left)`:'Between jobs: unemployment';yr=sv>0?G.ROLES[S.role].pay*0.6:0.03;}
  else if(S.sab){label='Sabbatical (no salary)';yr=0;}
  else if(S.role==='owner'){label=`Owner's profit share (${Math.round(G.control())}% control)`;const pr=G.my().profit||0;yr=Math.max(0,pr)*0.3*G.control()/100;}
  else{label=`${G.ROLES[S.role].t} salary`;yr=G.ROLES[S.role].pay*(S.job.raise||1);}
  yr*=cpi;let side=0;if(S.side){const d=G.SIDES[S.side.k];side=d.pay[Math.min(2,S.side.lvl-1)]/26*26;}
  return {label,yr,wk:yr/26,side,sideWk:side/26};};
// heir allowance is paid automatically each week (replaces the weekly-paid role salary of $0.02M for heir? keep role pay as base if higher)
const wf0=G.weeklyFinance;G.weeklyFinance=()=>{const S=G.S;const before=S.cash;const r=wf0();
  try{if(S.role==='heir'||S.fired||S.sab){const paid=S.cash-before;const info=G.incomeInfo();const want=S.phase==='reg'?info.wk:0;
    // replace heir's base pay with stage-scaled allowance; severance/unemployment between jobs
    const base=S.phase==='reg'?G.ROLES[S.role].pay/G.REG*(S.job.raise||1)*0.65:0;
    S.cash=+(S.cash-base+want*0.65).toFixed(5);}}catch(e){console.error(e);}
  if(S.sev>0&&S.fired)S.sev--;return r;};

})(window.G=window.G||{});
/* ================= v2.4.1 part 2: family (BitLife-royalty style succession), disowned chain, youth businesses, takeovers ================= */
(function(G){
'use strict';
const {ri,pick,cl,chance,shuf}=G;
/* ---------- family ---------- */
G.FAMTEMP={only:'Only child',close:'Close, supportive family',mild:'Mild sibling rivalry',tense:'Competitive family'};
G.KIDINT=[['team','wants the team'],['none','not interested in the team'],['neutral','undecided']];
const SIBN=['Connor','Maya','Luke','Hannah','Ethan','Sophie','Jack','Ella','Owen','Grace','Leo','Nora'];
G.famEnsure=S=>{if(!S)return;if(S.fam)return S.fam;
  const r=G.rnd();const temp=S.heir?(r<0.12?'only':r<0.55?'close':r<0.85?'mild':'tense'):(r<0.3?'only':r<0.75?'close':'mild');
  const n=temp==='only'?0:temp==='close'?ri(1,2):ri(1,3);
  const kids=[];const names=shuf(SIBN.slice());
  for(let i=0;i<n;i++){const ir=G.rnd();const interest=ir<(temp==='tense'?0.6:0.35)?'team':ir<0.7?'none':'neutral';
    kids.push({n:names[i],age:cl(S.age+ri(-9,9),8,40),rel:temp==='close'?ri(60,80):temp==='mild'?ri(45,65):ri(30,55),interest,stake:0,out:false});}
  const me={n:S.name,age:S.age,interest:S.heir?'team':'neutral',you:true};
  S.fam={temp,dad:{n:S.heir?'Dad':null,age:ri(48,66),health:ri(70,95),rel:S.m.owner},sibs:kids,me,retired:false,dispute:0,dadInvested:0,disChain:0};
  G.succOrder(S);return S.fam;};
G.succOrder=S=>{S=S||G.S;const f=S.fam;if(!f)return [];
  const score=k=>{let v=50+(k.rel-50)*0.5;if(k.interest==='team')v+=12;if(k.interest==='none')v-=40;if(k.out)v-=100;v+=Math.min(10,(k.age-14)*0.5);return v;};
  const you={n:S.name,you:true,rel:S.m.owner,interest:S.role==='heir'||S.heir?(S.hk&&S.hk.rebel?'none':'team'):'neutral',age:S.age,out:!!S.disowned};
  const all=[you].concat(f.sibs);
  all.forEach(k=>k.score=score(k));all.sort((a,b)=>b.score-a.score);
  f.order=all.map(k=>k.n+(k.you?' (you)':'')+(k.out?' — out':k.interest==='none'?' — not interested':''));
  f.rank=all.findIndex(k=>k.you)+1;return all;};
/* ---------- disowned chain ---------- */
G.famStrike=(why)=>{const S=G.S;if(!S.heir)return;const f=G.famEnsure(S);f.disChain=(f.disChain||0)+1;G.remember('dad','strike',why,-8);
  if(f.disChain>=3&&!S.disowned){S.disowned=true;G.queueDyn({ti:'DISOWNED',ic:'📄',tx:`Dad's office sends a formal letter: you are removed from the family trust and the allowance stops. Reason on file: ${why}. You can try to reconcile, or build your own career.`,
    o:[['Ask for a meeting to reconcile',{act:'famRec'},''],['Make it on your own',{rp:1},'You start from what you have.']]},null,true);}
  else G.logRes('Family',`Dad noted: ${why}. (${f.disChain}/3 strikes before he cuts you off)`);};
Object.assign(G.ACT,{famRec:()=>{const S=G.S;const p=cl(0.25+S.m.owner/200+G.memRel('dad')/200,0.05,0.7);if(chance(p)){S.disowned=false;S.fam.disChain=1;G.fx({fm:5,ow:5});return 'Dad agrees to meet. The trust is restored, on terms: no more public embarrassments.';}return `Dad won't meet yet (${Math.round(p*100)}%). Keep building your own standing.`;}});
// rebel action feeds strikes
const rb=G.AX.find(a=>a.id==='hRebel');if(rb){const r0=rb.run;rb.run=k=>{const m=r0(k);G.famStrike('you left the family business');return m;};}

/* ---------- youth businesses ---------- */
G.YBIZ=[
 {k:'sharpen',n:'Skate-sharpening service',ic:'⛸️',cost:0.0004,y:.35,min:12},
 {k:'cards',n:'Card & memorabilia flipping',ic:'🃏',cost:0.0002,y:.25,min:12},
 {k:'resale',n:'Equipment resale',ic:'🥅',cost:0.0006,y:.3,min:13},
 {k:'snow',n:'Lawn & snow crew',ic:'❄️',cost:0.0003,y:.3,min:12},
 {k:'video',n:'Hockey highlight editing',ic:'🎬',cost:0.0005,y:.35,min:13},
 {k:'social',n:'Social-media page & merch',ic:'📱',cost:0.0001,y:.2,min:12},
 {k:'camp',n:'Youth hockey camp',ic:'🏕️',cost:0.002,y:.4,min:16}];
G.ybuy=(k,amt,cosign)=>{const S=G.S;const d=G.YBIZ.find(x=>x.k===k);if(!d)return {ok:0,m:'?'};if(S.age<d.min)return {ok:0,m:`Opens at ${d.min}.`};
  S.yb=S.yb||[];if(S.yb.some(b=>b.k===k))return {ok:0,m:'You already run one.'};
  amt=Math.max(d.cost,+amt||d.cost);let dad=0;
  if(S.age<18&&cosign){if(S.heir&&!S.disowned&&chance(cl(0.35+S.m.owner/200,0.2,0.85))){dad=amt*0.5;S.fam&&(S.fam.dadInvested=(S.fam.dadInvested||0)+dad);G.remember('dad','invest','Dad co-signed and invested in your business.',5);}
    else if(S.heir){G.remember('dad','refuse','Dad declined to co-sign your business.',-2);}}
  const own=amt-dad;if(S.cash<own)return {ok:0,m:`You need ${G.$(own)}. You have ${G.$(S.cash)}.`};
  S.cash=+(S.cash-own).toFixed(5);S.yb.push({k,inv:amt,dad,lvl:1,val:amt*0.9});
  return {ok:1,m:`You started a ${d.n} with ${G.$(amt)}${dad?` (Dad put in ${G.$(dad)})`:S.age<18?' (a parent co-signed)':''}.`};};
G.ybWeek=()=>{const S=G.S;if(!S.yb)return;S.yb.forEach(b=>{const d=G.YBIZ.find(x=>x.k===b.k);let inc=b.inv*d.y/26*(1+0.4*(b.lvl-1));
  if(chance(0.004)){b.val*=2.5;inc*=1.5;G.news('🚀',`Your ${d.n} took off: local news feature, bookings doubled.`);}
  else if(chance(0.01)){inc*=0.5;G.news('🌦️',`Slow week for your ${d.n}.`);}
  const share=b.dad?b.dad/Math.max(1e-9,b.inv):0;S.cash=+(S.cash+inc*(1-share*0.5)).toFixed(5);b.val=+(b.val+inc*0.5).toFixed(5);});};
G.ybGrow=(i,amt)=>{const S=G.S,b=(S.yb||[])[i];if(!b)return {ok:0,m:'?'};amt=+amt;if(amt<=0||S.cash<amt)return {ok:0,m:'Not enough cash.'};S.cash=+(S.cash-amt).toFixed(5);b.inv+=amt;b.lvl=Math.min(5,b.lvl+(amt>=b.inv*0.3?1:0));b.val+=amt*0.85;return {ok:1,m:`Reinvested ${G.$(amt)}. Level ${b.lvl}.`};};

/* ---------- takeovers: buy out Dad / buy a rival ---------- */
G.teamVal=t=>t.val;
G.buyoutDad=(offer)=>{const S=G.S,t=G.my();const fam=G.famEnsure(S);const fair=t.val*(S.heir?0.9:1);
  if(G.netWorth()<fair*0.25&&S.h.conn<60)return {ok:0,m:`You need serious money or connections. Fair value is about ${G.$(fair)}.`};
  const rel=(S.m.owner-50)/100+G.memRel('dad')/200-(S.disowned?0.35:0);
  const ratio=offer/fair;const p=cl(0.15+rel+(ratio-1)*1.2,0.03,0.9);
  if(offer>S.cash+(S.fin?S.fin.own+S.fin.sav:0)+G.loanRoom())return {ok:0,m:'You can\'t finance that offer.'};
  if(chance(p)){const pay=Math.min(S.cash,offer);S.cash=+(S.cash-pay).toFixed(4);let rest=offer-pay;if(rest>0&&S.fin){const a=Math.min(S.fin.sav,rest);S.fin.sav-=a;rest-=a;}if(rest>0)G.loan(rest);
    t.exOwn=t.own;S.role='owner';S.stake={tid:S.tid,pct:Math.max(S.stake.pct,51),cost:offer};G.syncStaff();G.mkObj();S.web.hist.push({s:S.season,t:`Bought the family team from Dad for ${G.$(offer)}`});
    return {ok:1,m:`Dad accepts ${G.$(offer)}. You own the team.`};}
  if(chance(0.5)){const counter=+(fair*(1.05+G.rnd()*0.15)).toFixed(1);return {ok:0,counter,m:`Dad counters at ${G.$(counter)}.`};}
  G.remember('dad','refused','Dad refused your offer for the team.',-3);return {ok:0,m:`Dad refuses. "${S.disowned?'Not to you.':'Not for sale.'}"`};};
G.hostileBuy=()=>{const S=G.S,t=G.my();const partners=t.ct.partners.filter(p=>p.p>0);if(!partners.length)return {ok:0,m:'No minority stakeholders to buy from.'};
  const p=partners.sort((a,b)=>b.p-a.p)[0];const cost=+(t.val*p.p/100*1.2).toFixed(2);if(S.cash<cost)return {ok:0,m:`Buying ${p.n}'s ${p.p}% costs ${G.$(cost)}.`};
  S.cash=+(S.cash-cost).toFixed(4);S.stake.tid=S.tid;S.stake.pct=+(S.stake.pct+p.p).toFixed(2);p.p=0;G.checkControl&&G.checkControl();
  return {ok:1,m:`You bought the stake. You now hold ${S.stake.pct}% (control ${G.control()}%).`};};
G.saleWeek=()=>{const S=G.S;if(S.sale||S.age<18)return;if(!chance(0.012))return;const ts=S.teams.filter(x=>x.id!==S.tid);const t=pick(ts);
  S.sale={tid:t.id,ask:+(t.val*(0.9+G.rnd()*0.25)).toFixed(1),wk:S.season*40+S.week,dadBids:S.heir&&chance(0.4)};
  G.queueDyn({ti:'FRANCHISE FOR SALE',ic:'🏷️',tx:`The ${t.city} ${t.nick} are up for sale. Asking price about ${G.$(S.sale.ask)}.${S.sale.dadBids?' Word is your dad\'s group is looking too.':''}`,
    o:[['Look at the numbers',{act:'saleLook'},''],['Not for me',{},'You pass.']]},null,false);};
G.rivalBid=(bid,fin)=>{const S=G.S,sl=S.sale;if(!sl)return {ok:0,m:'No team is for sale.'};const t=S.teams[sl.tid];
  let cash=S.cash,loan=0,inv=0;if(fin==='loan')loan=Math.min(G.loanRoom(),bid*0.5);if(fin==='group')inv=bid*0.4;
  if(bid-loan-inv>cash)return {ok:0,m:`You'd need ${G.$(bid-loan-inv)} in cash. You have ${G.$(cash)}.`};
  const rival=sl.ask*(0.9+G.rnd()*0.25)*(sl.dadBids?1.05:1);if(bid>=rival){S.cash=+(S.cash-(bid-loan-inv)).toFixed(4);if(loan)G.loan(loan);
    S.rivalOwn={tid:t.id,pct:100,cost:bid};S.sale=null;S.web.hist.push({s:S.season,t:`Bought the ${t.city} ${t.nick} for ${G.$(bid)}`});
    if(sl.dadBids)G.remember('dad','rival','You outbid Dad for a rival franchise.',-6);
    return {ok:1,m:`Winning bid: ${G.$(bid)}. You own the ${t.city} ${t.nick}.${sl.dadBids?' Dad\'s group lost the bid.':''}`};}
  return {ok:0,m:`Outbid. Another group paid about ${G.$(rival)}.`};};

/* ---------- hooks ---------- */
const ve=G.v2ensure;G.v2ensure=S=>{const r=ve(S);G.famEnsure(S||G.S);return r;};
const nw=G.nextWeek;G.nextWeek=(...a)=>{const r=nw(...a);try{G.ybWeek();G.saleWeek();}catch(e){console.error(e);}return r;};
const cs=G.continueSeason;G.continueSeason=(...a)=>{const S=G.S;const r=cs(...a);
  try{const f=G.famEnsure(S);f.dad.age++;
    // Dad retires / inheritance (rare, age-driven), peaceful by default
    if(S.heir&&!f.retired&&f.dad.age>=72&&chance(0.12)){f.retired=true;const ord=G.succOrder(S);const top=ord[0];
      if(top&&top.you&&!S.disowned){G.queueDyn({ti:'SUCCESSION',ic:'📜',tx:`Dad is retiring. The family line of succession puts you first. The handoff is orderly: you take over as controlling owner.`,o:[['Take over',{act:'inherit'},'']]},null,true);}
      else G.queueDyn({ti:'SUCCESSION',ic:'📜',tx:`Dad is retiring. The line of succession puts ${top?top.n:'another family member'} first. You can accept it, buy shares, or go your own way.`,o:[['Accept the decision',{fm:2},'Noted.'],['Offer to buy shares from the family',{},'You start saving for a bid.']]},null,true);}
    // sibling steps out
    f.sibs.forEach(sb=>{if(!sb.out&&sb.interest==='none'&&chance(0.08)){sb.out=true;G.logRes('Family',`${sb.n} (not interested in the team) steps out of the line of succession.`);}});
    G.succOrder(S);}catch(e){console.error(e);}return r;};
/* severance when fired: 12 weeks of 60% pay */
const fr1=G.fire;G.fire=(...a)=>{const S=G.S;const was=!!S.fired;const r=fr1(...a);if(!was&&S.fired)S.sev=12;return r;};
Object.assign(G.ACT,{inherit:()=>{const S=G.S,t=G.my();t.exOwn=t.own;S.role='owner';S.stake={tid:S.tid,pct:Math.max(S.stake.pct,51),cost:0};G.syncStaff();G.mkObj();return 'You are the controlling owner.';},
 saleLook:()=>'Open Me → Takeovers to bid.'});
})(window.G=window.G||{});
/* ================= v2.4.1 part 3: event tone (55 good / 32 small wins / 13 setbacks) with season-to-season drift ================= */
(function(G){
'use strict';
const {cl,rnd,ri,pick,chance}=G;
const PK=['ow','lk','fn','md','fm','rp','pf','cn'];
/* small-win guarantees for options that used to do nothing (or only cost) */
const SMALL=[['rp',1],['cn',1],['pf',1],['cash',0.0005],['md',1],['fm',1]];
const isFlat=f=>{if(!f||typeof f!=='object')return !f;for(const k of PK)if(f[k]>0)return false;if(f.cash>0)return false;return true;};
const hasCost=f=>f&&typeof f==='object'&&PK.some(k=>f[k]<0);
G.smallWin=(o)=>{const f=o[1];if(!isFlat(f)||hasCost(f))return false;const [k,v]=pick(SMALL);const nf=Object.assign({},typeof f==='object'?f:{});
  if(k==='cash'&&G.S&&G.S.age<18)nf.rp=(nf.rp||0)+1;else nf[k]=(nf[k]||0)+v;o[1]=nf;o.__sw=true;return true;};
/* tone of an option */
const optVal=f=>{if(!f||typeof f!=='object')return 0;let v=0;for(const k of PK)if(typeof f[k]==='number')v+=f[k];if(typeof f.st==='number')v-=f.st*0.5;if(typeof f.cash==='number')v+=Math.sign(f.cash)*Math.min(3,Math.abs(f.cash)*300);if(f.fire)v-=15;if(Array.isArray(f.rel))v+=f.rel[1]/4;return v;};
G.ACT_TONE={stake:3,newPartner:4,heal:2,hotHand:2,scout:2,visaFast:2,goAhl:1,takeJobA:2,insider:2,invest:0,promise:1};
const TITLE_TONE={'THE OFFER':'small','SALARY ARBITRATION':'small','DIVORCE':'setback','WE NEED TO TALK':'setback','KEY INJURY':'setback','BUDGET TRIM':'setback','MARKET DIP':'small','SCHEDULE CHANGE':'small','TRADE DEADLINE PANIC':'setback','BROKEN PROMISE':'setback','A RIVAL GM CALLS BACK':'small','FRANCHISE FOR SALE':'small','DISOWNED':'setback','COLD STREAK':'setback','TRAVEL DELAY':'setback','COST OVERRUN':'setback'};
G.NOTICES=['NEW SEASON ECONOMICS','SIDE CAREER','AMBITION ACHIEVED','A BABY! 👶','SALARY ARBITRATION','OFFER SHEET','TRADE REQUEST','POSTGAME PRESSER','PRESS CONFERENCE','THE OFFER','THE INTERVIEW','THE COUNTER-OFFER','FRANCHISE FOR SALE','GRUMBLING IN THE ROOM','MARGIN CALL'];
G.toneOf=c=>{if(!c)return 'small';if(c.tone)return c.tone;if(G.NOTICES.includes(c.ti))return c.tone='notice';
  if(TITLE_TONE[c.ti])return c.tone=TITLE_TONE[c.ti];
  const o=c.o||[];if(!o.length)return c.tone='small';
  let best=-99,hasNeg=false;
  for(const x of o){const f=x[1];let v;
    if(f&&f.act)v=G.ACT_TONE[f.act]!=null?G.ACT_TONE[f.act]:1;
    else v=optVal(f);
    if(v>best)best=v;if(v<0)hasNeg=true;}
  c.tone=best<0?'setback':best>=3?'good':'small';return c.tone;};
/* ---------- season mix with drift ---------- */
G.BASE_MIX={good:55,small:32,setback:13};
G.MIX_CLAMP={good:[48,62],small:[26,38],setback:[8,18]};
G.mixEnsure=S=>{if(S.mix)return S.mix;S.mix=Object.assign({},G.BASE_MIX);S.mixHist=[];return S.mix;};
G.driftMix=()=>{const S=G.S;const m=G.mixEnsure(S);const rec=G.record?G.record():0.5;const rep=S.m.rep!=null?S.m.rep:50;
  const eco=(S.eco&&S.eco.mood!=null)?S.eco.mood:0;
  // context: success, reputation, economy push toward luckier seasons; losing, disowned toward rougher
  const ctx=(rec-0.5)*6+(rep-50)/50*2+(typeof eco==='number'?cl(eco,-1,1)*1.5:0)-(S.disowned?2:0);
  const noise=()=>(rnd()*2-1)*3; // a few points
  let good=m.good+(G.BASE_MIX.good-m.good)*0.45+noise()+ctx;
  let set=(m.setback+(G.BASE_MIX.setback-m.setback)*0.45+noise()-ctx*0.6);
  good=cl(good,...G.MIX_CLAMP.good);set=cl(set,...G.MIX_CLAMP.setback);
  let small=100-good-set;small=cl(small,...G.MIX_CLAMP.small);
  {const rest=100-small,gs=good+set||1;good=cl(good/gs*rest,...G.MIX_CLAMP.good);set=cl(rest-good,...G.MIX_CLAMP.setback);small=100-good-set;}
  S.mix={good:+good.toFixed(1),small:+small.toFixed(1),setback:+set.toFixed(1)};
  S.mix.lucky=S.mix.good>=58?'lucky':S.mix.setback>=16?'rough':'steady';return S.mix;};
const cs2=G.continueSeason;G.continueSeason=(...a)=>{const r=cs2(...a);try{const S=G.S;G.driftMix();S.mixHist=(S.mixHist||[]).concat([Object.assign({s:S.season},S.mix)]).slice(-30);}catch(e){console.error(e);}return r;};
/* weighted sampling by tone: scale candidate weights so expected tone shares ≈ season mix */
G.toneScale=(tone,poolTones)=>{const S=G.S;const m=G.mixEnsure(S);const n=poolTones.length||1;const share=poolTones.filter(t=>t===tone).length/n;
  if(!share)return 1;return cl((m[tone]/100)/share,0.15,6);};
const dr=G.draw;G.draw=(id)=>{const S=G.S;if(id)return dr(id);
  const el=G.DECK.filter(G.eligible);if(!el.length)return dr(id);
  const tones=el.map(G.toneOf);
  const w=el.map((c,i)=>{const base=G.pickWeights(c)*(S.role==='heir'&&c.ro?3:1);return base*G.toneScale(tones[i],tones);});
  const tot=w.reduce((a,b)=>a+b,0);let r=rnd()*tot,c=el[0];for(let i=0;i<el.length;i++){r-=w[i];if(r<=0){c=el[i];break;}}
  S.ss.seen[c.id]=1;S.cardCtx=G.mkCtx();G.queueCard(c.id,S.cardCtx);return c;};
})(window.G=window.G||{});
/* small wins: flat options (no gain, no cost) get a small positive tick */
(function(G){
'use strict';
const ch=G.choose;G.choose=(q,i)=>{try{const c=G.getCard(q);const o=c&&c.o&&c.o[i];if(o&&G.toneOf(c)!=='setback'&&!(o[1]&&o[1].act))G.smallWin(o);}catch(e){}return ch(q,i);};
})(window.G=window.G||{});
/* ---------- observed tone per season + feedback balancer ---------- */
(function(G){
'use strict';
const {rnd,pick,chance,cl}=G;
const key=S=>S.season;
G.toneCount=(tone)=>{const S=G.S;S.toneCnt=S.toneCnt||{};const k=key(S);const c=S.toneCnt[k]=S.toneCnt[k]||{good:0,small:0,setback:0};c[tone]=(c[tone]||0)+1;};
const qd=G.queueDyn;G.queueDyn=(dyn,ctx,front)=>{try{if(dyn&&G.toneOf&&G.toneOf(dyn)!=='notice')G.toneCount(G.toneOf(dyn));}catch(e){}return qd(dyn,ctx,front);};
const qc=G.queueCard;G.queueCard=(id,ctx,front)=>{try{const c=G.DECK.find(x=>x.id===id);if(c&&G.toneOf&&G.toneOf(c)!=='notice')G.toneCount(G.toneOf(c));}catch(e){}return qc(id,ctx,front);};
/* balancer events: clearly good / small win / mild setback, business tone */
G.BAL={
 good:[
  ()=>({ti:'BOARD BACKING',ic:'🤝',tx:'The owner\'s office sends a note: your plan is approved, with budget to match.',o:[['Put it to work',{ow:3,rp:2,fn:1},'Funded.'],['Thank them and keep the plan tight',{ow:2,rp:1},'Noted upstairs.']]}),
  ()=>({ti:'PROSPECT BREAKOUT',ic:'📈',tx:'A prospect your staff pushed for has a huge month in the minors.',o:[['Credit the scouts',{rp:2,pf:2,lk:1},'The scouting staff gets the credit.'],['Move him up the depth chart',{pf:3,lk:1},'He moves up.']]}),
  ()=>({ti:'SPONSOR RENEWAL',ic:'💼',tx:'A sponsor renews early and adds a community program.',o:[['Sign it',{fn:3,md:2,cash:0.001},'Renewed, with a small bonus.'],['Ask for a multi-year deal',{fn:2,cn:2},'They agree to two more years.']]}),
  ()=>({ti:'STAFF PRAISE',ic:'👏',tx:'A senior staffer tells the boss you\'ve been carrying a lot of the prep work.',o:[['Thank them',{rp:2,ow:2,cn:1},'It gets back to you. Standing +.'],['Keep your head down',{pf:2,rp:1},'Steady.']]})],
 small:[
  ()=>({ti:'USEFUL CONTACT',ic:'📇',tx:'At a league function you trade cards with someone in another front office.',o:[['Follow up',{cn:1},'One new contact.'],['File it away',{cn:1},'Saved for later.']]}),
  ()=>({ti:'SMALL BONUS',ic:'💵',tx:'Finance processes a small performance bonus from last quarter.',o:[['Deposit it',{cash:0.0008},'A little extra in the account.'],['Put it toward savings',{cash:0.0008},'Saved.']]}),
  ()=>({ti:'QUIET PROGRESS',ic:'🗒️',tx:'Nothing dramatic this week, but your notes and prep are a bit sharper.',o:[['Keep at it',{pf:1},'A little sharper.'],['Share notes with a colleague',{rp:1,cn:1},'They appreciate it.']]}),
  ()=>({ti:'GOOD WORD',ic:'🗣️',tx:'Someone mentions your name positively in a meeting you weren\'t in.',o:[['Noted',{rp:1},'Small reputation tick.'],['Send a thank-you',{rp:1,cn:1},'Goodwill both ways.']]})],
 setback:[
  ()=>({ti:'TRAVEL DELAY',ic:'✈️',tx:'Weather delays the team flight. A day of prep is lost.',o:[['Rework the schedule',{pf:-1},'Prep is thinner than planned.'],['Push through',{st:3},'A tiring week.']]}),
  ()=>({ti:'COST OVERRUN',ic:'🧾',tx:'An arena vendor invoice comes in higher than quoted.',o:[['Pay it',{fn:-2},'Paid. Budget −.'],['Dispute it',{fn:-1,st:2},'Partly resolved.']]}),
  ()=>({ti:'COLD STREAK',ic:'🥶',tx:'The team drops three straight in tight games.',o:[['Review the film',{pf:1,lk:-1},'Some fixable issues.'],['Stay the course',{lk:-2},'The room is frustrated.']]})]};
G.toneBalance=()=>{const S=G.S;if(!S||S.fired||S.over||S.phase==='review')return;G.mixEnsure(S);
  const c=(S.toneCnt||{})[key(S)]||{good:0,small:0,setback:0};const tot=c.good+c.small+c.setback;if(tot<4)return;
  if(!chance(0.35))return;
  const m=S.mix;let best=null,bd=-1;
  for(const t of ['good','small','setback']){const deficit=m[t]/100-(c[t]||0)/tot;if(deficit>bd){bd=deficit;best=t;}}
  if(bd<0.02)return;
  const c2=pick(G.BAL[best])();if(S.age<18&&c2.ti==='SMALL BONUS'){c2.o=[['Save it for later',{rp:1},'Saved.'],['Spend a little on gear',{pf:1},'New stick tape.']];}
  G.queueDyn(c2,null,false);};
const nw3=G.nextWeek;G.nextWeek=(...a)=>{const r=nw3(...a);try{G.toneBalance();}catch(e){console.error(e);}return r;};
/* season report of observed tone */
G.toneSeasonReport=()=>{const S=G.S;const out=[];for(const k in (S.toneCnt||{})){const c=S.toneCnt[k];const t=c.good+c.small+c.setback;if(t)out.push({s:+k,n:t,good:+(c.good/t*100).toFixed(1),small:+(c.small/t*100).toFixed(1),setback:+(c.setback/t*100).toFixed(1),mix:null});}return out;};
})(window.G=window.G||{});
/* cost of living scaled to the life stage: parents cover a minor heir, entry-level pay covers entry-level costs */
(function(G){
'use strict';
const lv0=G.living;G.living=()=>{const S=G.S;let v=lv0();
  if(S.role==='heir'&&!S.disowned&&S.age<18)return +(Math.min(v,0.0002)).toFixed(6);
  if(S.role==='heir'&&!S.disowned&&S.age<22)return +(Math.min(v,0.0008)).toFixed(6);
  if(S.role!=='heir'&&G.ROLES[S.role]&&G.ROLES[S.role].tier<=2){const net=G.ROLES[S.role].pay*(S.job.raise||1)/(G.REG||26)*0.65;v=Math.min(v,net*0.8);}
  return +v.toFixed(6);};
})(window.G=window.G||{});

/* ---------- quit with nothing lined up; sibling opt-out and share-selling ---------- */
(function(G){
'use strict';
const {ri,pick,chance,cl}=G;
G.quitJob=()=>{const S=G.S;if(S.age<18||S.role==='heir')return {ok:0,m:'Not available right now.'};if(S.role==='owner')return {ok:0,m:'Owners sell or hand off; they do not resign.'};if(S.fired)return {ok:0,m:'You are already between jobs.'};
  const rl=S.role;S.quit={role:rl,season:S.season};S.fired={reason:'You resigned',week:S.week,role:rl,tid:S.tid,quit:true};S.sev=0;S.h.rep=Math.max(0,S.h.rep-3);
  S.web.hist.push({s:S.season,t:`Resigned as ${G.ROLES[rl].t} with nothing lined up`});
  try{G.makeOffers(true);}catch(e){}
  return {ok:1,m:'You resigned. No salary until you land something. Check Me → Job offers, or start a side career.'};};
const tj=G.takeJob;G.takeJob=o=>{const r=tj(o);if(G.S.quit)G.S.quit=null;if(G.S.sev)G.S.sev=0;return r;};
/* sibling steps out of the line of succession: offers a share sale */
G.sibSell=(sb)=>{const S=G.S,t=G.my();const pct=sb.stake||ri(3,8);sb.stake=pct;const cost=+(t.val*pct/100*0.9).toFixed(2);
  G.queueDyn({ti:'FAMILY SHARES',ic:'📄',tx:`${sb.n} isn't interested in running the team and wants to sell a ${pct}% family stake. Price: ${G.$(cost)}, a small discount to value.`,
   o:[['Buy the stake',{act:'sibBuy',args:{n:sb.n,pct,cost}},''],['Let the family fund take it',{fm:1},'The stake goes to the family trust.'],['Ask them to hold for now',{fm:1},'They agree to wait a year.']]},null,false);};
Object.assign(G.ACT,{sibBuy:a=>{const S=G.S;if(S.cash<a.cost)return `You need ${G.$(a.cost)}. You have ${G.$(S.cash)}.`;S.cash=+(S.cash-a.cost).toFixed(5);S.stake.tid=S.tid;S.stake.pct=+(S.stake.pct+a.pct).toFixed(2);const sb=(S.fam.sibs||[]).find(x=>x.n===a.n);if(sb){sb.stake=0;sb.sold=true;}return `Bought ${a.n}'s ${a.pct}% for ${G.$(a.cost)}. You now hold ${S.stake.pct}%.`;}});
const cs3=G.continueSeason;G.continueSeason=(...a)=>{const S=G.S;const before=new Set((S.fam&&S.fam.sibs||[]).filter(x=>x.out).map(x=>x.n));const r=cs3(...a);
  try{if(S.heir&&S.fam)S.fam.sibs.forEach(sb=>{if(sb.out&&!before.has(sb.n)&&!sb.sold)G.sibSell(sb);});}catch(e){console.error(e);}return r;};
})(window.G=window.G||{});
