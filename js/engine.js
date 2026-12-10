/* Core engine: state, league sim, finance, market, social. */
(function(G){
'use strict';
const {rnd,ri,pick,cl,chance,shuf}=G;
const REG=26,DEADLINE=18,TOT=30;
Object.assign(G,{REG,DEADLINE,TOT});
G.KEYS=['owner','locker','fans','media','family'];
G.KN={owner:'Owner',locker:'Locker Room',fans:'Fans',media:'Media',family:'Family'};
const FXMAP={ow:'owner',lk:'locker',fn:'fans',md:'media',fm:'family'};
const POS=['C','C','W','W','W','D','D','G'];
G.D={};G.resetD=()=>{G.D={};};
const dd=(k,v)=>{G.D[k]=(G.D[k]||0)+v;};

/* ---------- players & valuation ---------- */
G.base=p=>Math.max(0.25,((p.ovr-50)**2)/24*(p.age<=21?1.25:p.age>=33?0.7:p.age>=30?0.9:1));
G.val=p=>Math.max(0.2,G.base(p)*(1+p.form*0.18)*(1+p.rum*0.25)*(p.inj>0?0.65:1)*(p.tag==='god'?1:1)*(p.gm||1));
G.genPlayer=(tm,ovr,nat,pos)=>{
  const S=G.S;nat=nat||pick(G.NATW);
  const p={id:'p'+(++S.pidn),n:G.name(nat),nat,pos:pos||pick(POS),age:ri(19,35),ovr:cl(Math.round(ovr),48,95),tm,form:0,rum:0,inj:0,home:0,arrive:0,cost:0};
  p.sal=cl(Math.round(G.base(p)/4.8*10)/10,0.8,11);p.cost=+G.base(p).toFixed(2);return p;};
G.roster=tid=>G.S.players.filter(p=>p.tm===tid);
G.payroll=tid=>+(G.roster(tid).reduce((a,p)=>a+p.sal,0)+38).toFixed(1);
G.cap=()=>+(88+(G.S.capBonus||0)+(G.S.god&&G.S.godCap||0)).toFixed(1);
G.eff=p=>(p.inj>0||p.arrive>0)?56:p.ovr+p.form*3;
G.trat=tid=>{const S=G.S,r=G.roster(tid).map(G.eff);while(r.length<8)r.push(55);
  let v=r.reduce((a,b)=>a+b,0)/r.length;const t=S.teams[tid];v+=(t.adj||0);
  if(tid===S.tid){v+=S.mods.reduce((a,m)=>a+m.v,0);if(G.ROLES[S.role].tr==='c')v+=(S.h.perf-50)/25;}
  return v;};
G.pct=t=>{const g=t.w+t.l+t.otl;return g?(t.w+t.otl*0.4)/g:0.5;};
G.pts=t=>t.w*2+t.otl;
G.rec=t=>`${t.w}-${t.l}-${t.otl}`;
G.my=()=>G.S.teams[G.S.tid];
G.tier=()=>G.ROLES[G.S.role].tier;

/* ---------- new game ---------- */
G.newGame=o=>{
  G.rs=(Date.now()&0xfffffff)|1;
  const age=o.age,role=o.role,R=G.ROLES[role],tier=R.tier;
  const S=G.S={v:2,name:o.name||'Coach',age,role,tid:0,season:1,week:0,phase:'reg',god:false,godSeasons:[],godOn:!!o.god,
    pidn:0,players:[],teams:[],m:{owner:55,locker:55,fans:55,media:55,family:62},h:{perf:50,rep:35,conn:15},
    cash:0,energy:100,stress:15,fol:60*tier+ri(10,80),queue:[],feed:[],flags:{},tags:[],mods:[],offers:[],burned:0,legacy:0,
    stake:{tid:0,pct:0,cost:0},contacts:[],capBonus:0,log:[],ss:null,posts:0,free:0,pitch:0,abroad:[],seasonHist:[],job:{w:0},heir:role==='heir',
    cardCtx:null,cupWins:0};
  const cash0={1:0.012,2:0.04,3:0.25,4:1.2,5:6,6:60}[tier]*(1+Math.max(0,age-22)*0.045);
  S.cash=+(role==='heir'?0.06:cash0).toFixed(4);
  // teams
  G.TEAMS.forEach((d,i)=>{S.teams.push({id:i,city:d[0],nick:d[1],ab:d[2],col:d[3],conf:d[4],mk:d[5],w:0,l:0,otl:0,gf:0,ga:0,rel:i===0?0:ri(-8,8),
    gm:G.name('CAN'),coach:G.name('CAN'),pres:G.name('USA'),own:pick(G.OWNERS),sd:G.name('CAN'),agm:G.name('USA'),adj:0,cash:35,profit:0,
    tv:{rev:36+d[5]*4,base:36+d[5]*4,type:'cable'},val:600*[0.8,1,1.3][d[5]-1],arena:{food:1,beer:9,conc:16},
    ct:{own:78,partners:shuf(G.PARTNER_N).slice(0,3).map((n,k)=>({n,p:[8,7,5][k],pers:G.PERSONAL[(i+k)%4]})),you:0}});});
  S.teams.forEach(t=>{t.own=t.ct.own?pick(G.OWNERS):t.own;});
  const mu=S.teams.map(()=>66+G.gauss()*3.5);
  S.teams.forEach((t,i)=>{POS.forEach(pos=>S.players.push(G.genPlayer(i,mu[i]+G.gauss()*5.5,null,pos)));});
  S.teams[0].tv.type='cable';
  // people
  S.ppl={friend:'Dex Malone',partner:pick(['Jordan','Casey','Riley','Sam','Morgan'])+' '+pick(['Hale','Park','Reyes','Boone']),agent:'Sal Brandt',reporter:'Corey Vance',handle:'@CoreyVanceSTL'};
  S.contacts=[{k:'friend',n:S.ppl.friend,rel:60},{k:'partner',n:S.ppl.partner,rel:55},{k:'agent',n:S.ppl.agent,rel:30},{k:'reporter',n:S.ppl.reporter,rel:25}];
  if(role==='heir'){S.contacts=S.contacts.filter(c=>c.k!=='partner');S.m.family=75;S.m.owner=72;S.heirOwner=S.teams[0].own;}
  // start modifiers by tier & age (flavour & tradeoffs, no locks)
  if(tier>=4){S.m.owner=tier===4?40:36;S.m.fans=48;}
  if(tier===3)S.m.owner=50;
  if(tier>=3&&age<=31){S.tags.push('wonder');S.m.media+=12;S.m.locker-=10;}
  if(age>=55&&tier>=3){S.tags.push('vet');S.m.locker+=8;S.m.owner+=5;}
  if(age>=58)S.tags.push('health');
  if(age<=24&&tier>=3){S.m.media+=5;S.m.family+=4;}
  G.initSeason();
  S.cash=+S.cash.toFixed(4);
  G.say('start',{});
  if(o.god)S.god=true;
  return S;};

G.initSeason=()=>{
  const S=G.S;S.week=0;S.phase='reg';S.po=null;S.mods=[];S.queue=[];S.rev=null;S.free=0;S.posts=0;S.pitch=0;S.stress=Math.max(S.stress,10);
  S.teams.forEach(t=>{t.w=t.l=t.otl=t.gf=t.ga=0;t.profit=0;t.vac=null;});
  S.ss={seen:{},tradeProfit:0,scout:0,ahl:{w:0,l:0},joinW:0,joinL:0,joinWk:0,joinTid:null,streak:0,lastRes:'',vac:null,blocked:0,godUsed:S.godOn};
  S.sched={8:'tvLocal',17:'deadline'};
  if(S.godOn)S.god=true;
  // fire tracking: boss may change; maintain name
  G.my().staffYou=true;
  S.abroad=[];
};

/* ---------- effects ---------- */
G.fx=(f,srcCtx)=>{
  const S=G.S;if(!f)return;f=Object.assign({},f);
  for(const k in FXMAP){if(f[k]){const m=FXMAP[k];const b=S.m[m];S.m[m]=cl(b+f[k],0,100);dd(m,S.m[m]-b);}}
  if(f.cx){f.cash=(f.cash||0)+f.cx*G.cashScale();}
  if(f.cash){S.cash=+(S.cash+f.cash).toFixed(5);dd('cash',f.cash);}
  if(f.st){const b=S.stress;S.stress=cl(S.stress+f.st,0,100);dd('stress',S.stress-b);}
  if(f.pf){S.h.perf=cl(S.h.perf+f.pf,0,100);dd('perf',f.pf);}
  if(f.rp){S.h.rep=cl(S.h.rep+f.rp,0,100);dd('rep',f.rp);}
  if(f.cn){S.h.conn=cl(S.h.conn+f.cn,0,100);dd('conn',f.cn);}
  if(f.en)S.energy=cl(S.energy+f.en,0,100);
  if(f.fol){S.fol=Math.max(0,Math.round(S.fol*(1+f.fol/100)));}
  if(f.tc){G.my().cash=+(G.my().cash+f.tc).toFixed(2);dd('tcash',f.tc);}
  if(f.mod)S.mods.push({v:f.mod[0],w:f.mod[1]});
  if(f.flag)S.flags[f.flag]=true;
  if(f.rel){const t=f.rel[0]==='rand'?pick(S.teams.filter(t=>t.id!==S.tid)):f.rel[0]==='rival'?S.teams[S.ss.rival!=null?S.ss.rival:ri(1,31)]:S.teams[f.rel[0]];if(t)G.rel(t.id,f.rel[1]);}
  if(f.leg)S.legacy+=f.leg;
  if(f.fire)G.fire(f.fire);
  let ar;if(f.act&&G.ACT[f.act])ar=G.ACT[f.act](f.args||{},srcCtx);
  if(f.next)G.queueCard(f.next,srcCtx);
  G.checkMeters();
  return typeof ar==='string'?ar:'';
};
G.cashScale=()=>({1:0.01,2:0.03,3:0.2,4:1,5:4,6:20}[G.tier()]);
G.rel=(tid,d)=>{const t=G.S.teams[tid];t.rel=cl(t.rel+d,-100,100);};
G.queueCard=(id,ctx,front)=>{const q={id,ctx:ctx||G.S.cardCtx};if(front)G.S.queue.unshift(q);else G.S.queue.push(q);};
G.queueDyn=(dyn,ctx,front)=>{const q={dyn,ctx:ctx||{}};if(front)G.S.queue.unshift(q);else G.S.queue.push(q);};
G.info=(ti,tx,ic,res)=>G.queueDyn({ti,tx,ic:ic||'⚠️',o:[['Ouch',{},res||'Noted. Painfully.']]},null,true);
G.checkMeters=()=>{
  const S=G.S;if(S.fired||S.checking)return;S.checking=true;
  const m=S.m,R=G.ROLES[S.role];
  if(m.owner<=0){m.owner=30;G.fire('The owner lost patience. Security carried your box out, still taped.');}
  else if(m.locker<=0){
    if(R.tr==='c'){m.locker=30;G.fire('The room mutinied. Players refused to practice until you were gone.');}
    else{m.locker=25;S.mods.push({v:-4,w:4});G.info('MUTINY','The locker room went on strike for a practice. Nobody passed the puck for four weeks (team rating -4).','🔥');}}
  else if(m.fans<=0){m.fans=20;m.owner=Math.max(1,m.owner-20);G.info('FANS REVOLT','Fans burned a jersey outside the arena, then a second one, then a mascot costume. Owner meter -20.','🔥');}
  else if(m.media<=0){m.media=25;S.h.rep=Math.max(0,S.h.rep-12);m.family=Math.max(1,m.family-8);G.info('MEDIA FIRESTORM','Every outlet ran the same headline. Your mother called. Reputation -12, Family -8.','📰');}
  else if(m.family<=0){
    m.family=25;S.stress=cl(S.stress+18,0,100);
    const c=S.contacts.find(c=>c.k==='partner');
    if(c){S.contacts=S.contacts.filter(x=>x!==c);S.cash=+(S.cash*0.65).toFixed(5);S.flags.divorced=true;G.info('DIVORCE',`${c.n} left. The lawyer's invoice somehow cost more than the settlement. Cash -35%, Stress +18.`,'💔');}
    else G.info('ALONE AT THE RINK','You sleep at the office, the cleaning crew knows your order. Stress +18.','🌙');}
  S.checking=false;
};
G.fire=reason=>{const S=G.S;if(S.fired)return;S.fired={reason,week:S.week,role:S.role,tid:S.tid};S.queue=[];S.h.rep=Math.max(0,S.h.rep-8);G.say('fired',{});};

/* ---------- social feed (Chirp) ---------- */
const FANS=['@NotesNation','@BlueNoteBetty','@GoldLineGary','@ArchCityPuck','@TowerGroveTim','@ToasstedRavioli','@CentennialKev','@SaintLouisSally'];
const TPL={
 start:[['fan','New season, new face upstairs. Don\'t mess it up, {n}.'],['rep','Welcome to {t}: {n} joins the organization. The fans have questions. So do I.']],
 win:[['fan','{t} looking like a real hockey team this week 🔵🟡'],['rep','{t} go {rec} and the vibes in the room are, per sources, "unbearable. in a good way."'],['fan','If {n} is the reason, extend the man.']],
 loss:[['fan','We lost AGAIN. Who is in charge??? Asking for {t}.'],['rep','Sources: patience in the {t} front office is "thinning like {p}\'s hairline."'],['fan','{n} out. Or at least a stern talking-to.']],
 streakW:[['fan','🔥 {num} STRAIGHT. Notes fans are insufferable again and I love it.'],['rep','{t} on a heater. Is {n} a genius or just lucky? Sources say yes.']],
 streakL:[['fan','{num} straight losses. I\'m telling my kids this team doesn\'t exist.'],['rep','Hot seat watch: {n}. Sources inside the building describe the mood as "weather".']],
 buy:[['rep','{t} acquire {p} ({nat}). {n} calls it "an opportunity." Rival GMs call it "highway robbery."'],['fan','We got {p}?? Who did we pay in sheep?']],
 sell:[['rep','{t} ship out {p}. Early read: {n} sold high, or sold the farm.'],['fan','Trading {p}?? Sir this is a Wendy\'s.']],
 shady:[['rep','League office "reviewing paperwork" around a recent {t} transaction. {n} declined comment, loudly.']],
 rumor:[['rep','TRENDING: {p} ({tm}) "unhappy and listening," per a source who owns a phone.'],['rep','TRENDING: {p} ({tm}) is "the hottest name in the league right now."'],['fan','Hearing {p} is about to be dealt. Hearing is not knowing. Retweet for clicks.']],
 card:[['fan','Whatever {n} just did, I have 11 hot takes ready.'],['rep','Developing: {t} front office drama, details to come. Nothing gets leaked faster than a locker-room door.']],
 viral:[['fan','{n} just posted that?? the screenshot is already everywhere'],['rep','{n} goes viral. The team PR guy is reportedly "lying face-down on the carpet."']],
 fired:[['rep','BREAKING: {t} part ways with {n}. The reaction in the building: applause, then confusion, then lunch.']],
 promo:[['rep','{n} promoted at {t}. "Earned it," said one exec. "Eventually," said another.']],
 cup:[['fan','WE WON THE CUP. I am in a fountain. Do not call me.']]
};
G.say=(kind,v)=>{
  const S=G.S,t=G.my();v=Object.assign({n:S.name,t:t.city+' '+t.nick,rec:G.rec(t),p:'Dmitri Volkov',nat:'',tm:'',num:''},v||{});
  const ts=G.shuf(TPL[kind]||TPL.card).slice(0,kind==='rumor'?1:2);
  ts.forEach(([who,tx],i)=>{
    const u=who==='fan'?pick(FANS):(who==='rep'?S.ppl.handle:'@'+v.p.split(' ').pop()+'Sniper');
    let s=tx.replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m);
    S.feed.unshift({u,t:s,k:who,w:S.week,hostile:/(out|fire|Who is in charge|hot seat|Sir this|lost AGAIN|sheep|insufferable)/i.test(s)&&who==='fan',like:ri(8,300)*(1+S.fol/800)|0,id:Math.random()});});
  S.feed=S.feed.slice(0,40);
};
G.hasHostile=()=>G.S.feed.slice(0,6).some(p=>p.hostile);
G.postAct=(type)=>{
  const S=G.S,out={res:'',fx:{}};if(S.posts>=2&&type!=='silent')return {res:'You have posted enough this week. Chirp will survive.',fx:{}};
  const sc=cl(0.7+S.fol/6000,0.7,2.2);let f={},res='';
  const melt=type!=='silent'&&chance(0.04+(S.stress>65?0.22:0));
  if(type!=='silent')S.posts++;
  if(melt){f={md:-10*sc|0,fn:-4,fol:-3,st:8,rp:-2};res='Posted at 2 a.m., after a Cheesesteak and a grudge. It is now a screenshot. VIRAL MELTDOWN.';G.say('viral',{});}
  else if(type==='hype'){if(chance(.3)){f={fn:Math.round(5*sc),md:2,fol:8};res='Your hype post went viral. Fans are in the group chat chanting.';}else{f={fn:1};res='A tidy little hype post. 14 retweets, 12 are your mom.';}}
  else if(type==='joke'){const r=rnd();if(r<.45){f={fn:3,md:3,fol:5};res='The joke landed. Someone made a GIF. Someone made it worse. It\'s great.';}else if(r<.75){f={md:-4};res='The joke did not land. The replies are a crime scene.';}else{f={};res='Crickets. One guy says "mid".';}}
  else if(type==='brag'){if(chance(.5)){f={md:2,rp:1};res='Humblebrag accepted. Reporters quoted it as "confident."';}else{f={fn:-3,ow:-2};res='Nobody likes the guy who brags. Ownership noticed, slowly, then all at once.'.replace('ow','owner');f.ow=-2;}}
  else if(type==='clap'){const r=rnd();if(r<.5){f={fn:4,md:2,fol:6};res='You clapped back. Surgical. The ratio is nuclear.';}else if(r<.85){f={md:-6,fn:-2};res='You clapped back and the Internet clapped harder. Ratio\'d by a guy named PuckDaddy4.';}else{f={md:-9,fn:-4,st:6};res='Clapped back at 3 a.m.; it escalated. Your PR guy is on the phone crying.';}}
  else if(type==='burner'){if(chance(.35)){f={md:-12,ow:-6,rp:-6};res='The burner account was traced to your Wi-Fi. "@NotesBoss_69" was you. Scandal.';G.say('viral',{});}else{const p=pick(S.players.filter(p=>p.tm!==S.tid));p.rum=cl(p.rum+(chance(.5)?0.7:-0.7),-1,1);f={cn:1};res=`The burner stirred the rumor mill: ${p.n} is suddenly the talk of the league. Prices are moving.`;}}
  else {f={st:-2};res=G.hasHostile()?'You stayed silent. The trolls got bored in 6 hours. Wise.':'You stayed silent. Peaceful.';if(G.hasHostile())f.md=1;}
  G.fx(Object.assign({},f,f.ow?{ow:f.ow}:{}));out.res=res;out.fx=f;return out;
};

/* ---------- league sim ---------- */
function playGame(a,b,mine){
  const S=G.S,ta=S.teams[a],tb=S.teams[b];
  const p=1/(1+Math.exp(-(G.trat(a)+1.5-G.trat(b))/7));const aw=rnd()<p,ot=chance(0.2);
  const wg=ri(2,6),lg=ot?wg-1:ri(0,Math.max(0,wg-1)),w=aw?ta:tb,l=aw?tb:ta;
  w.w++;w.gf+=wg;w.ga+=lg;if(ot)l.otl++;else l.l++;l.gf+=lg;l.ga+=wg;
  return {a,b,aw,wg,lg,ot};
}
G.simRegWeek=()=>{
  const S=G.S,res=[];
  for(let r=0;r<3;r++){const o=shuf(S.teams.map(t=>t.id));for(let i=0;i<32;i+=2){const g=playGame(o[i],o[i+1]);
    if(g.a===S.tid||g.b===S.tid){const won=(g.aw&&g.a===S.tid)||(!g.aw&&g.b===S.tid);const opp=S.teams[g.a===S.tid?g.b:g.a];res.push({won,ot:g.ot,opp:opp.ab,sc:`${g.wg}-${g.lg}`});}}}
  return res;
};
G.seeds=conf=>S=>0;
G.startPlayoffs=()=>{
  const S=G.S;const L=[0,1].map(c=>S.teams.filter(t=>t.conf===c).sort((a,b)=>G.pts(b)-G.pts(a)||b.w-a.w||b.gf-b.ga-(a.gf-a.ga)).slice(0,8).map(t=>t.id));
  S.po={r:0,lists:L.map(l=>[l[0],l[7],l[3],l[4],l[2],l[5],l[1],l[6]]),mine:null,seeds:L,champ:null,log:[]};
  S.po.in=L.flat().includes(S.tid);S.po.alive=S.po.in;S.po.round=0;S.po.made=S.po.in;
};
function series(a,b){let wa=0,wb=0;const pa=1/(1+Math.exp(-(G.trat(a)-G.trat(b))/7));while(wa<4&&wb<4){if(rnd()<pa)wa++;else wb++;}return [wa,wb];}
G.playoffRound=()=>{
  const S=G.S,po=S.po;po.round++;const R=po.round;const my=S.tid;let line='';
  const doList=(l)=>{const nx=[];for(let i=0;i<l.length;i+=2){const [wa,wb]=series(l[i],l[i+1]);const win=wa>wb?l[i]:l[i+1];nx.push(win);
    if(l[i]===my||l[i+1]===my){const won=win===my;line=won?`Won series ${Math.max(wa,wb)}-${Math.min(wa,wb)} vs ${S.teams[won?(l[i]===my?l[i+1]:l[i]):0].ab}`:`Eliminated ${Math.min(wa,wb)}-${Math.max(wa,wb)}`;if(!won)po.alive=false;}}return nx;};
  if(R<=3){po.lists=po.lists.map(doList);if(po.alive&&po.in)po.won=(po.won||0)+1;if(R===3)po.fin=[po.lists[0][0],po.lists[1][0]];}
  else{const f=doList(po.fin);if(po.alive&&po.in)po.won=(po.won||0)+1;po.champ=f[0];S.teams[po.champ].cups=(S.teams[po.champ].cups||0)+1;if(po.champ===my){S.cupWins++;S.legacy+=15;S.flags.champ=true;line='🏆 STANLEY-ISH CUP CHAMPIONS';G.say('cup',{});}}
  po.round=R;po.rline=line;return line;
};
G.RN=['Round 1','Round 2','Conference Final','League Final'];

/* ---------- weekly processing ---------- */
G.sidecar=()=>{};
G.revLines=()=>{
  const S=G.S,t=G.my(),mk=[0.85,1,1.2][t.mk-1],f=S.m.fans/100,pc=G.pct(t);
  const gate=56*mk*(0.6+0.8*f)*(0.8+0.4*pc),tv=t.tv.rev,sp=26*mk*(0.7+0.6*S.m.media/100),conc=t.arena.conc*(0.7+0.6*f)*t.arena.food*(1-(t.arena.beer-9)*0.02);
  return {gate,tv,sp,conc,opex:50,pay:G.payroll(t.id)};
};
G.weeklyFinance=()=>{
  const S=G.S,t=G.my(),l=G.revLines(),po=S.phase==='po',inc=po?(S.po.alive?(l.gate+l.conc)*0.09+3:0):(l.gate+l.tv+l.sp+l.conc)/REG,exp=po?0:(l.opex+l.pay)/REG;
  const n=+(inc-exp).toFixed(2);t.cash=+(t.cash+n).toFixed(2);t.profit=+(t.profit+n).toFixed(2);
  if(S.phase==='reg'){S.cash=+(S.cash+G.ROLES[S.role].pay/REG*(S.job.raise||1)).toFixed(5);}
  // valuation + stake
  const target=600*[0.8,1,1.3][t.mk-1]*(0.75+G.pct(t)*0.8+(t.tv.rev-44)/120+(S.m.fans-50)/400+(S.phase==='po'&&S.po&&S.po.alive?0.05:0));
  t.val=t.val+(target-t.val)*0.15;
  return n;
};
G.updatePlayers=()=>{
  const S=G.S;
  S.players.forEach(p=>{
    p.form=cl(p.form*0.6+G.gauss()*0.33,-1,1);p.rum=Math.abs(p.rum)<0.1?0:p.rum*0.55;
    if(p.inj>0){p.inj--;}else if(chance(G.injP?G.injP(p):0.022)){if(G.injure)G.injure(p);else p.inj=ri(1,7);if(p.tm===S.tid&&G.rank(p)<=3){S.ss.lastInj=p.n;}if(p.soldWk!=null&&S.week-p.soldWk<=4&&p.soldTo!=null){G.rel(p.soldTo,-9);G.rel(p.soldTo,0);S.ss.dmg=(S.ss.dmg||[]).concat(S.teams[p.soldTo].city);p.soldWk=null;}}
    if(p.arrive>0){p.arrive--;if(p.arrive===0&&p.tm===S.tid)G.say('buy',{p:p.n,nat:G.NATS[p.nat][0]});}
    if(p.tm===S.tid&&p.nat!=='CAN'&&p.nat!=='USA'&&p.arrive===0){p.home=cl(p.home+ri(0,4)-(S.flags.translator?3:1),0,100);}
  });
  S.mods=S.mods.map(m=>({v:m.v,w:m.w-1})).filter(m=>m.w>0);
  // trending rumors feed trade value
  G.shuf(S.players.filter(p=>p.tm!==S.tid&&typeof p.tm==='number')).slice(0,2).forEach(p=>{p.rum=chance(.5)?ri(4,9)/10:-ri(4,9)/10;if(chance(.7))G.say('rumor',{p:p.n,tm:S.teams[p.tm].ab});});
};
G.rank=p=>G.roster(p.tm).sort((a,b)=>b.ovr-a.ovr).findIndex(x=>x.id===p.id)+1;
G.foreign=()=>G.roster(G.S.tid).filter(p=>p.nat!=='CAN'&&p.nat!=='USA'&&p.arrive===0);

G.nextWeek=()=>{
  const S=G.S,rep=[];G.resetD();S.log=[];S.energy=cl(S.energy+45,0,S.tags.includes('health')?85:100);S.free=0;S.pitch=0;S.posts=0;
  S.stress=cl(S.stress-3,0,100);
  const old=G.pct(G.my());
  if(S.phase==='reg'){
    S.week++;
    const g=G.simRegWeek();
    const w=g.filter(x=>x.won).length;S.ss.lastWeek=g;
    g.forEach(x=>{if(x.won){S.ss.streak=S.ss.streak>0?S.ss.streak+1:1;}else{S.ss.streak=S.ss.streak<0?S.ss.streak-1:-1;}});
    G.updatePlayers();
    const prof=G.weeklyFinance();
    S.h.perf=cl(S.h.perf+(w/3-0.5)*5+(S.ss.tradeProfit>0?0.1:0),0,100);
    if(G.ROLES[S.role].tr==='c'&&S.h.perf>50&&w>=2)S.h.rep=cl(S.h.rep+0.8,0,100);
    S.h.rep=cl(S.h.rep+(S.job.demo?1.6:0.15),0,100);
    // meters drift w/ results
    G.fx({fn:w>=2?2:w===0?-3:0,lk:w>=2?1:w===0?-2:0,ow:w>=2?1:w===0?-1:0,md:w===0&&S.m.media>40?-1:0});
    if(S.ss.streak>=4)G.say('streakW',{num:S.ss.streak});else if(S.ss.streak<=-4)G.say('streakL',{num:-S.ss.streak});else G.say(w>=2?'win':'loss',{p:G.roster(S.tid)[0].n});
    // ahl
    if(S.role==='ahlCoach'||S.flags.ahlOffer){const p=cl(0.5+(S.h.perf-50)/150+(G.trat(S.tid)-70)/60,0.2,0.8);for(let i=0;i<3;i++){if(chance(p))S.ss.ahl.w++;else S.ss.ahl.l++;}}
    G.weeklyEvents();
    if(S.week>=REG){G.startPlayoffs();S.phase='po';if(!S.po.in){S.phase='review';G.finishLeague();}}
    rep.push('reg');
  }else if(S.phase==='po'){
    S.week++;G.updatePlayers();G.weeklyFinance();
    G.playoffRound();
    if(!S.po.alive||S.po.round>=4){if(S.po.alive&&S.po.round<4){}
      // finish remaining rounds invisibly
      while(S.po.round<4)G.playoffRound();S.phase='review';
    }
    if(S.phase==='po'&&S.po.alive&&S.po.round<4)G.pollCards(0.55);
  }
  G.checkMeters();
  if(S.energy<20)G.fx({st:4});
  if(S.stress>=100){S.stress=45;G.queueDyn({ti:'BURNOUT',tx:'You stared at a whiteboard for 40 minutes and then cried at a Zamboni commercial. The doctor says "take a week." The owner says "take a hint."',ic:'🪫',o:[['Take the week',{ow:-5,fm:6,st:-10,en:20},'Rested. Slightly employed.'],['Push through',{pf:-5,lk:-4,fm:-4,st:-15},'You pushed through. Everyone else did not enjoy it.']]},null,true);}
  S.age=S.age;
  if(S.phase==='review')G.finishLeague();
  return rep;
};
G.finishLeague=()=>{const S=G.S;if(!S.po)G.startPlayoffs();while(S.po&&S.po.round<4&&!S.po.champ)G.playoffRound();if(!S.po.champ)while(S.po.round<4)G.playoffRound();S.phase='review';};

/* ---------- market actions ---------- */
G.authority=()=>{const r=G.S.role,t=G.tier();return (r==='gm'||r==='president'||r==='owner')?1:Math.min(0.75,0.2+G.S.h.rep/180+G.S.h.conn/300-(t===1?0.1:0));};
G.relMul=tid=>1.1-G.S.teams[tid].rel/500;
G.priceBuy=(p,shady)=>+(G.val(p)*G.relMul(p.tm)*(shady?0.87:1)).toFixed(2);
G.bids=p=>{
  const S=G.S;const c=shuf(S.teams.filter(t=>t.id!==S.tid&&t.id!==p.tm)).slice(0,3);
  return c.map(t=>({tid:t.id,amt:+(G.val(p)*(0.9+t.rel/400)*(t.rel<-60?0.6:1)).toFixed(2),refuse:t.rel<-75}));};
G.buy=(pid,shady)=>{
  const S=G.S,p=S.players.find(x=>x.id===pid),t=G.my(),price=G.priceBuy(p,shady);
  if(!p||p.tm===S.tid)return {ok:0,m:'Not available.'};
  if(S.suspended>0)return {ok:0,m:`Suspended ${S.suspended} more week(s). League says no trades.`};
  if(S.teams[p.tm].rel<-75)return {ok:0,m:`${S.teams[p.tm].city}'s GM won't take your call. Burn history stays.`};
  if(price>t.cash)return {ok:0,m:`Team budget ${G.$(t.cash)} is short of ${G.$(price)}.`};
  if(p.sal>G.capRoom()&&!S.god)return {ok:0,m:`Salary cap: his ${G.$(p.sal)} hit is more than your ${G.$(G.capRoom())} of room.`};
  if(S.phase==='reg'&&S.week>DEADLINE)return {ok:0,m:'Trade deadline has passed.'};
  if(S.phase!=='reg'&&!S.god)return {ok:0,m:'No trades in the playoffs.'};
  if(G.tier()<4&&S.role!=='president'){if(S.pitch>=2)return {ok:0,m:'You have pitched twice this week. The GM has a headache.'};S.pitch++;
    if(!chance(G.authority())){S.h.rep=cl(S.h.rep-1.5,0,100);return {ok:0,m:`You pitched it to ${S.teams[S.tid].gm}. "Interesting. No." Rep -1.5. (pull: ${Math.round(G.authority()*100)}%)`};}}
  const from=S.teams[p.tm];const dip=G.val(p)<G.base(p)*0.93;
  t.cash=+(t.cash-price).toFixed(2);p.tm=S.tid;p.cost=price;p.boughtWk=S.week;
  if(dip)G.rel(from.id,-ri(2,5));else if(G.val(p)>G.base(p)*1.08)G.rel(from.id,2);else G.rel(from.id,1);
  let msg=`Acquired ${p.n} for ${G.$(price)}.`;
  if(shady){const kick=+(G.base(p)*0.04).toFixed(3);S.cash=+(S.cash+kick).toFixed(4);msg+=` Under-the-table kickback: ${G.$(kick)} to you.`;G.shadyRisk();}
  G.say('buy',{p:p.n,nat:G.NATS[p.nat][0]});S.ss.lastTrade=S.week;
  return {ok:1,m:msg};
};
G.sell=(pid,bid,shady)=>{
  const S=G.S,p=S.players.find(x=>x.id===pid),t=G.my();
  if(S.suspended>0)return {ok:0,m:`Suspended ${S.suspended} more week(s).`};
  if(S.phase==='reg'&&S.week>DEADLINE)return {ok:0,m:'Trade deadline has passed.'};
  if(S.phase!=='reg'&&!S.god)return {ok:0,m:'No trades in the playoffs.'};
  if(G.tier()<4&&S.role!=='president'){if(S.pitch>=2)return {ok:0,m:'You have pitched twice this week.'};S.pitch++;if(!chance(G.authority())){S.h.rep=cl(S.h.rep-1.5,0,100);return {ok:0,m:`The GM shot down your sell pitch. Rep -1.5.`};}}
  const amt=+(bid.amt*(shady?1.1:1)).toFixed(2);const profit=amt-p.cost;
  t.cash=+(t.cash+amt).toFixed(2);p.tm=bid.tid;p.soldWk=S.week;p.soldTo=bid.tid;S.ss.tradeProfit+=profit;
  if(G.val(p)<G.base(p)*0.95)G.rel(bid.tid,2);else if(G.val(p)>G.base(p)*1.15)G.rel(bid.tid,-3);else G.rel(bid.tid,1);
  let msg=`Sold ${p.n} to ${S.teams[bid.tid].city} for ${G.$(amt)} (${profit>=0?'+':''}${G.$(profit)} P&L).`;
  if(shady){const kick=+(G.base(p)*0.04).toFixed(3);S.cash=+(S.cash+kick).toFixed(4);msg+=` Side payment to you: ${G.$(kick)}.`;G.shadyRisk();}
  G.say('sell',{p:p.n});
  return {ok:1,m:msg};
};
G.shadyRisk=()=>{
  const S=G.S;if(!chance(0.2-S.h.conn/800))return;
  const fine=+(Math.max(0.01,S.cash*0.25)).toFixed(4);
  G.queueDyn({ti:'LEAGUE PROBE',tx:'The league office found the side payment, a Post-it labelled "TOTALLY LEGAL" and a Venmo to a nephew. You\'re caught.',ic:'🚨',o:[['Take the fine + suspension',{cash:-fine,md:-12,ow:-8,rp:-8,act:'suspend',args:{w:2}},`Fined ${G.$(fine)} and suspended from trades for 2 weeks.`],['Throw the agent under the bus',{md:-8,ow:-4,rp:-12,act:'suspend',args:{w:1},cn:-5},'The agent is now a podcast guest. You are suspended 1 week.']]},null,true);
  G.say('shady',{});
};
G.ACT={suspend:a=>{G.S.suspended=(G.S.suspended||0)+a.w;}};
G.scoutAbroad=()=>{
  const S=G.S,cost=0.4;const t=G.my();
  if(t.cash<cost)return {ok:0,m:`Scouting trip costs ${G.$(cost)} of team budget.`};
  t.cash=+(t.cash-cost).toFixed(2);S.ss.scout+=2;
  S.abroad=[];['SWE','FIN','RUS','CZE','SVK','SWE'].slice(0,4).forEach((nat,i)=>{
    const lvl=pick([66,70,74,78]);const p=G.genPlayer('abroad',lvl+G.gauss()*3,nat);p.age=ri(19,30);p.sal=cl(Math.round(G.base(p)/4.8*10)/10,0.8,11);
    p.fee=+(G.base(p)*0.7).toFixed(2);p.visa=ri(1,3);p.khl=chance(0.5);S.abroad.push(p);});
  return {ok:1,m:'Your European scouts came back with a list, a hangover and a bill.'};
};
G.signAbroad=pid=>{
  const S=G.S,p=S.abroad.find(x=>x.id===pid),t=G.my();
  if(!p)return {ok:0,m:'Gone.'};if(t.cash<p.fee)return {ok:0,m:`Transfer fee ${G.$(p.fee)} exceeds budget.`};
  if(p.sal>G.capRoom()&&!S.god)return {ok:0,m:'Salary cap. Clear some room first.'};
  if(S.role&&G.tier()<3&&!chance(G.authority()+0.15)){S.h.rep=cl(S.h.rep-1,0,100);return {ok:0,m:'The GM passed on your overseas pitch. Rep -1.'};}
  t.cash=+(t.cash-p.fee).toFixed(2);S.abroad=S.abroad.filter(x=>x!==p);
  if(chance(0.12)){t.cash=+(t.cash+p.fee*0.6).toFixed(2);return {ok:1,m:`Visa DENIED for ${p.n}. Paperwork lost a fight with a stamp. 60% of the fee refunded.`};}
  p.tm=S.tid;p.lvl='NHL';p.arrive=p.visa;p.cost=p.fee;p.home=10;S.players.push(p);
  return {ok:1,m:`Signed ${p.n} (${G.NATS[p.nat][0]}). Visa pending: arrives in ${p.visa} week(s).`};
};

/* ---------- free time & contacts ---------- */
G.FREE=[
 {id:'bar',ic:'🍺',t:'Hit the bar with the players',cost:0.0008,en:25,fx:{lk:7,st:-8,md:-1,cn:1},ct:'friend',risk:0.08},
 {id:'golf',ic:'⛳',t:'Golf with the owner',cost:0.002,en:30,fx:{ow:7,st:-6,cn:2,pf:1}},
 {id:'dinner',ic:'🍝',t:'Family dinner',cost:0.0005,en:20,fx:{fm:6,st:-7}},
 {id:'friends',ic:'🍻',t:'Night out with friends',cost:0.001,en:30,fx:{st:-15,fm:-2},ct:'friend',risk:0.15},
 {id:'gala',ic:'🥂',t:'Networking gala',cost:0.004,en:35,fx:{md:3,st:4,cn:3},ct:'agent'}];
G.freeCost=f=>+(f.cost*(1+(G.tier()-1)*1.6)).toFixed(4);
G.doFree=id=>{
  const S=G.S,f=G.FREE.find(x=>x.id===id),cost=G.freeCost(f);
  if(S.cash<cost)return {ok:0,m:`That costs ${G.$(cost)}. You have ${G.$(S.cash)}.`};
  const wn=(S.wa&&S.wa['free:'+id])||0,dm=G.dimF?G.dimF(wn)*(S.energy<f.en?0.6:1):1;
  G.addEffort&&G.addEffort('free',0.5*dm);S.free=(S.free||0)+1;S.energy=Math.max(0,S.energy-f.en*(1+0.4*wn));if(S.wa)S.wa['free:'+id]=wn+1;G.resetD();S.cash=+(S.cash-cost).toFixed(5);
  const fx=Object.assign({},f.fx);G._dm=dm;G.fx(fx);G._dm=1;if(wn>=2)G.fx({st:2});
  const c=S.contacts.find(c=>c.k===f.ct);if(c)c.rel=cl(c.rel+Math.max(1,Math.round(8*dm)),0,100);
  if(f.id==='gala'){const r=S.contacts.find(c=>c.k==='reporter');if(r)r.rel=cl(r.rel+4,0,100);}
  let m=`${f.t}: done.`;
  if(f.risk&&chance(f.risk+(S.stress>70?0.1:0))){G.fx({md:-8,rp:-3,fm:-4});m+=' But somebody filmed it. It\'s on Chirp. #FreeTimeFreeFall';G.say('viral',{});}
  return {ok:1,m};
};
G.favor=k=>{
  const S=G.S,c=S.contacts.find(c=>c.k===k);if(!c||c.rel<55||c.cd>S.week)return {ok:0,m:'Not enough trust (need 55+), or they owe you nothing yet.'};
  c.cd=S.week+4;G.resetD();
  if(k==='reporter'){G.fx({md:9});return {ok:1,m:`${c.n} runs a friendly profile. Media +9.`};}
  if(k==='agent'){const p=pick(S.players.filter(p=>p.tm!==S.tid&&p.ovr>66));p.form=-0.9;p.rum=-0.6;return {ok:1,m:`${c.n} tips you: ${p.n} (${S.teams[p.tm].ab}) is about to be undervalued. His price just dipped. Buy low.`};}
  if(k==='friend'){S.cash=+(S.cash+Math.max(0.003,Math.min(S.cash*0.03,G.cashScale()*2))).toFixed(4);return {ok:1,m:`${c.n} slips you a "loan" and refuses to discuss repayment.`};}
  if(k==='partner'){G.fx({st:-25,fm:5});return {ok:1,m:`${c.n} takes the night shift on worry. Stress -25.`};}
  return {ok:0,m:''};};

/* ---------- equity ---------- */
G.stakeVal=()=>{const S=G.S,t=S.teams[S.stake.tid];return +(S.stake.pct/100*t.val).toFixed(3);};
G.netWorth=()=>+(G.S.cash+G.stakeVal()).toFixed(3);
G.buyStake=()=>{const S=G.S,t=S.teams[S.stake.tid||S.tid];
  if(S.stake.pct>0&&S.stake.tid!==S.tid&&S.stake.pct>0){}
  const cost=+(t.val*0.001).toFixed(3);if(S.cash<cost)return {ok:0,m:`0.1% of the team costs ${G.$(cost)}. You have ${G.$(S.cash)}.`};
  if(S.stake.pct>0&&S.stake.tid!==S.tid)return {ok:0,m:'You hold a stake in another club. Sell it first (v2).'};
  if(t.ct.own<=50)return {ok:0,m:'No more slices for sale.'};
  S.stake.tid=S.tid;S.cash=+(S.cash-cost).toFixed(4);S.stake.pct=+(S.stake.pct+0.1).toFixed(2);S.stake.cost+=cost;t.ct.own=+(t.ct.own-0.1).toFixed(2);t.ct.you=S.stake.pct;
  return {ok:1,m:`Bought 0.1% of the ${t.nick} for ${G.$(cost)}. You are a (very) minority owner.`};};
G.sellStake=()=>{const S=G.S;if(S.stake.pct<=0)return {ok:0,m:'No stake.'};const v=G.stakeVal();const t=S.teams[S.stake.tid];t.ct.own=+(t.ct.own+S.stake.pct).toFixed(2);t.ct.you=0;S.cash=+(S.cash+v).toFixed(4);const gain=v-S.stake.cost;S.stake={tid:S.tid,pct:0,cost:0};return {ok:1,m:`Sold your stake for ${G.$(v)} (${gain>=0?'+':''}${G.$(gain)}).`};};

/* ---------- save/load ---------- */
G.SKEY='nhlsim_v2';G.save=()=>{try{if(G.S){G.S.rs=G.rs;localStorage.setItem(G.SKEY,JSON.stringify(G.S));}}catch(e){}};
G.load=()=>{let s=null;try{s=localStorage.getItem(G.SKEY);}catch(e){}
  if(s){try{G.S=JSON.parse(s);G.rs=G.S.rs||1;G.v2ensure(G.S);return true;}catch(e){G.S=null;G.notice='Your save could not be read, so it was reset.';try{localStorage.removeItem(G.SKEY);}catch(x){}return false;}}
  let o=null;try{o=localStorage.getItem('nhlsim_v1');}catch(e){}if(!o)return false;
  try{G.S=JSON.parse(o);G.rs=G.S.rs||1;G.S.v=1;G.v2ensure(G.S);if(G.S.ss&&G.S.ss.moves==null)G.S.ss.moves=[];G.apReset();localStorage.setItem('nhlsim_v1_backup',o);localStorage.removeItem('nhlsim_v1');G.save();G.notice='Your V1 career was upgraded to v2: full rosters, the weekly action phase, dating and more.';return true;}
  catch(e){G.S=null;try{localStorage.setItem('nhlsim_v1_backup',o);localStorage.removeItem('nhlsim_v1');}catch(x){}G.notice='Your V1 save could not be upgraded to v2, so it was reset cleanly (a backup copy is kept). Sorry, start a fresh career!';return false;}};
G.hasAnySave=()=>{try{return !!(localStorage.getItem(G.SKEY)||localStorage.getItem('nhlsim_v1'));}catch(e){return false;}};
G.clear=()=>{try{localStorage.removeItem(G.SKEY);localStorage.removeItem('nhlsim_v1');}catch(e){}G.S=null;};
})(window.G=window.G||{});
