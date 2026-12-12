/* v2 love life (BitLife-style): meet → date → move in → engaged → married → kids, or break up. Partner reacts to your career. */
(function(G){
'use strict';
const {rnd,ri,pick,cl,chance}=G;const A=G.ACT;
G.partner=()=>G.S.contacts.find(c=>c.k==='partner');
G.mkPerson=src=>{const S=G.S;return {n:pick(G.FNAMES)+' '+pick(G.LNAMES),age:cl(S.age+ri(-6,5),21,90),job:pick(G.JOBS),trait:pick(G.TRAITS),look:ri(35,100),src};};
G.loveStart=S=>{const L=S.love;const pc=S.contacts.find(c=>c.k==='partner');S.contacts=S.contacts.filter(c=>c.k!=='partner');L.status='single';
  if(S.role!=='heir'&&S.age>=25){const r=rnd();if(S.age>=33&&r<0.55){G.becomePartner(G.mkPerson('history'),'married',62);const kids=S.age>=36?ri(0,2):ri(0,1);for(let i=0;i<kids;i++)L.kids.push({n:pick(G.KIDN),age:ri(1,Math.max(1,S.age-30))});}
    else if(r<0.4){G.becomePartner(Object.assign(G.mkPerson('history'),pc?{n:pc.n}:{}),'dating',55);}}};
G.becomePartner=(c,status,rel)=>{const S=G.S;S.contacts=S.contacts.filter(x=>x.k!=='partner');S.contacts.push({k:'partner',n:c.n,rel:rel||45,age:c.age,job:c.job,trait:c.trait,since:S.season*30+S.week});S.love.status=status||'dating';S.love.cand=null;S.love.lastDate=S.week;};
G.weeksTogether=()=>{const S=G.S,p=G.partner();return p?Math.max(0,S.season*30+S.week-p.since):0;};
G.loveHit=(d,why)=>{const S=G.S,p=G.partner();if(!p)return;let m=d;if(p.trait==='Career-driven'&&d>0)m+=2;if(p.trait==='Family-first'&&d<0)m-=2;p.rel=cl(p.rel+m,0,100);if(why&&S.ss)S.ss.love=(S.ss.love||[]).concat(`${p.n.split(' ')[0]} ${m>0?'loved':'hated'} ${why} (${m>0?'+':''}${m})`).slice(-8);};
A.loveD=a=>{G.loveHit(a.d);return '';};
G.meet=src=>{const S=G.S;const c=G.mkPerson(src);if(src==='friends')c.look=Math.max(c.look,60);S.love.cand=c;return c;};
G.loveAct=(k,arg)=>{const S=G.S,L=S.love,p=G.partner(),sc=G.cashScale(),need=(ap,en,cost)=>{if(cost&&S.cash<cost)return `That costs ${G.$(cost)}. You have ${G.$(S.cash)}.`;return null;};
  const pay=(ap,en,cost)=>{S.energy=cl(S.energy-en,0,100);if(cost)S.cash=+(S.cash-cost).toFixed(5);L.lastDate=S.week;L.wk=S.week;};
  const charm=()=>(G.charmBonus?G.charmBonus():0)+(S.h.rep+S.h.conn)/400+Math.min(0.15,Math.log10(1+S.fol)/30)+(S.stress>70?-0.1:0);let e;
  G.resetD();
  switch(k){
  case 'bar':if(L.status!=='single')return {ok:0,m:'You\'re taken. The bartender knows.'};if(e=need(1,15,0.0006))return {ok:0,m:e};pay(1,15,0.0006);if(chance(0.5+charm())){const c=G.meet('bar');return {ok:1,m:`You got talking with ${c.n} (${c.job}). There's a spark.`};}G.fx({st:-3});return {ok:1,m:'Nobody tonight. The wings were good though.'};
  case 'friends':{if(L.status!=='single')return {ok:0,m:'You\'re taken.'};const f=S.contacts.find(c=>c.k==='friend');if(!f||f.rel<40)return {ok:0,m:'Your friends won\'t set you up until you show up for them (friend trust 40+).'};if(e=need(1,10,0))return {ok:0,m:e};pay(1,10,0);if(chance(0.65+charm())){const c=G.meet('friends');return {ok:1,m:`${f.n} sets you up with ${c.n}, a ${c.job}. "Trust me."`};}return {ok:1,m:`${f.n}'s setup cancelled. "Next week, I swear."`};}
  case 'app':if(L.status!=='single')return {ok:0,m:'Delete the app. You\'re in a relationship.'};if(L.app===S.season*30+S.week)return {ok:0,m:'One swiping session a week. Your thumb needs rest.'};L.app=S.season*30+S.week;L.deck=[G.mkPerson('app'),G.mkPerson('app'),G.mkPerson('app')];return {ok:1,m:'Swipe right to like, left to pass.',ui:'app'};
  case 'swipe':{const c=L.deck&&L.deck.shift();if(!c)return {ok:1,m:'Out of profiles.'};if(arg==='like'){if(chance(0.32+charm()+(c.look<55?0.2:0))){L.cand=c;L.deck=[];return {ok:1,m:`It's a match: ${c.n}, ${c.age}, ${c.job}.`,match:1};}return {ok:1,m:`No match with ${c.n.split(' ')[0]}.`};}return {ok:1,m:'Passed.'};}
  case 'askout':{const c=L.cand;if(!c)return {ok:0,m:'No one to ask.'};if(e=need(1,10,0.001))return {ok:0,m:e};pay(1,10,0.001);
    if(chance(0.45+charm()+(c.src==='friends'?0.15:0)+(c.trait==='Hockey superfan'?0.1:0)-(c.trait==='Hates hockey'?0.1:0))){G.becomePartner(c,'dating',48);G.fx({fm:4,st:-4});S.ss.love.push(`Started dating ${c.n}`);return {ok:1,m:`First date with ${c.n} went great. You're dating!`};}
    L.cand=null;G.fx({st:4});return {ok:1,m:`${c.n.split(' ')[0]} said no. "It's not you, it's your schedule."`};}
  case 'pass':L.cand=null;return {ok:1,m:'You let it go.'};
  case 'date':{if(!p)return {ok:0,m:'No partner.'};const D={dinner:[1,10,0.0015,6,'Dinner downtown'],movie:[1,5,0.0004,4,'Movie night'],game:[1,5,0,5,'Brought her to a game'],trip:[2,10,0.006,12,'Weekend getaway'],gift:[0,0,0.002,4,'A thoughtful gift'],talk:[1,0,0,3,'A real talk']}[arg];
    if(!D)return {ok:0,m:'?'};if(e=need(D[0],D[1],D[2]))return {ok:0,m:e};pay(D[0],D[1],D[2]);let d=D[3];
    if(arg==='game')d=p.trait==='Hockey superfan'?9:p.trait==='Hates hockey'?-3:d;if(arg==='trip'&&p.trait==='Adventurous')d+=4;if(arg==='dinner'&&p.trait==='Homebody')d-=2;if(arg==='talk'&&p.trait==='Family-first')d+=3;if(S.stress>75)d-=2;
    p.rel=cl(p.rel+d,0,100);G.fx({fm:Math.round(d/2),st:arg==='trip'?-15:-5});return {ok:1,m:`${D[4]} with ${p.n.split(' ')[0]}. Relationship ${d>=0?'+':''}${d}.`};}
  case 'movein':{if(!p||L.status!=='dating')return {ok:0,m:'Not now.'};if(p.rel<65||G.weeksTogether()<8)return {ok:0,m:'Too soon (relationship 65+ and 8+ weeks together).'};if(e=need(1,10,0))return {ok:0,m:e};pay(1,10,0);
    if(chance(p.rel/100+0.1)){L.status='living';G.fx({fm:6});S.ss.love.push(`Moved in with ${p.n}`);return {ok:1,m:`You moved in together. ${p.n.split(' ')[0]} already rearranged your trophy shelf.`};}p.rel=cl(p.rel-5,0,100);return {ok:1,m:'"Not yet." Ouch. Relationship -5.'};}
  case 'propose':{if(!p||!['dating','living'].includes(L.status))return {ok:0,m:'Not now.'};if(p.rel<75||G.weeksTogether()<18)return {ok:0,m:'Too soon (relationship 75+ and 18+ weeks together).'};const ring=+(Math.max(0.008,sc*1.2)).toFixed(4);
    if(e=need(1,10,ring))return {ok:0,m:e};pay(1,10,ring);if(chance(0.25+p.rel/120)){L.status='engaged';L.eng=S.season*30+S.week;G.fx({fm:10,fol:4});G.buzz([50,30,50,30,150]);S.ss.love.push(`Engaged to ${p.n}`);
      S.feed.unshift({u:S.ppl.handle,t:`Congrats to ${S.name}, engaged to ${p.n} this week. The ring reportedly cost more than a fourth-liner.`,k:'rep',w:S.week,like:ri(80,600),id:Math.random()});return {ok:1,m:`${p.n.split(' ')[0]} said YES. 💍`};}
    p.rel=cl(p.rel-15,0,100);G.fx({fm:-6,st:10});return {ok:1,m:'She said no. On the jumbotron. Relationship -15.'};}
  case 'wed':{if(!p||L.status!=='engaged')return {ok:0,m:'Not engaged.'};if(S.season*30+S.week-L.eng<6)return {ok:0,m:'Give it 6+ weeks to plan.'};const big=arg!=='small',cost=+(big?Math.max(0.03,sc*3):0.002).toFixed(4);if(e=need(2,15,cost))return {ok:0,m:e};pay(2,15,cost);
    L.status='married';L.prenup=!!(G.ui&&G.ui.prenup);if(L.prenup)p.rel=cl(p.rel-5,0,100);G.fx({fm:12,st:-5,fn:big?2:0,fol:big?6:1});G.buzz([60,40,60,40,200]);S.ss.love.push(`Married ${p.n}`);return {ok:1,m:big?`A big wedding. Half the team got on the dance floor. ${p.n.split(' ')[0]} is your spouse now.`:`Courthouse wedding, tacos after. Perfect.`};}
  case 'baby':{if(!p||!['living','married'].includes(L.status))return {ok:0,m:'Not now.'};if(p.rel<60)return {ok:0,m:'Relationship needs to be 60+.'};if(L.due)return {ok:0,m:'Already expecting!'};if(e=need(1,5,0))return {ok:0,m:e};pay(1,5,0);
    if(chance(0.35)){L.due=S.season*30+S.week+ri(28,36);G.fx({fm:6});S.ss.love.push('Expecting a baby');return {ok:1,m:'You\'re expecting! 🍼'};}return {ok:1,m:'Not this month. Keep trying.'};}
  case 'breakup':if(!p)return {ok:0,m:'No partner.'};G.breakUp('you');return {ok:1,m:'It\'s over.'};
  }return {ok:0,m:'?'};};
G.breakUp=why=>{const S=G.S,L=S.love,p=G.partner();if(!p)return;S.contacts=S.contacts.filter(x=>x!==p);L.exes.push(p.n);const married=L.status==='married';
  if(married){const loss=L.prenup?0.15:0.35;S.cash=+(S.cash*(1-loss)).toFixed(5);S.flags.divorced=true;G.fx({fm:-15,st:15});G.info('DIVORCE',`${p.n} and you are done. Lawyers took ${Math.round(loss*100)}% of your cash${L.prenup?' (the prenup saved you)':''}.`,'💔');}
  else{G.fx({fm:-8,st:8});if(why!=='you')G.info('BREAKUP',`${p.n} ended it. "You're married to that team."`,'💔');}
  L.status='single';L.prenup=false;S.ss.love.push(`Split with ${p.n}`);};
G.loveWeek=()=>{const S=G.S,L=S.love,p=G.partner(),w=S.week;
  if(L.due&&S.season*30+w>=L.due){L.due=null;const k={n:pick(G.KIDN),age:0};L.kids.push(k);G.fx({fm:10,st:8});G.buzz([40,30,40,30,120]);S.ss.love.push(`Welcomed baby ${k.n}`);G.info('A BABY! 👶',`${k.n} was born at 3:12 a.m. You missed a practice. Nobody minds.`,'👶');}
  if(!p)return;
  if((S.road||[]).includes(w)&&L.wk!==w){G.loveHit(-3,'the road trip');}
  if((w===17||w===18)&&L.wk!==w&&G.tier()>=3){G.loveHit(-4,'deadline week (you lived on the phone)');}
  if(w-L.lastDate>=3)p.rel=cl(p.rel-1,0,100);
  S.m.family=cl(S.m.family+(p.rel-50)/60,0,100);
  if(S.hot&&chance(0.3))G.loveHit(p.rel>=55?2:-3,'the hot-seat headlines');
  if(p.rel<=12&&chance(0.5)){G.queueDyn({ti:'WE NEED TO TALK',ic:'💬',tx:`${p.n} packed a bag. "I'm not sure I want this anymore."`,o:[['Fight for it',{act:'loveSave'},''],['Let her go',{act:'loveEnd'},'']]},null,true);}};
Object.assign(A,{loveSave:()=>{const p=G.partner();if(!p)return '';if(chance(0.5)){p.rel=35;G.fx({fm:4,st:6});return 'You talked until 4 a.m. She stays. Things have to change.';}G.breakUp('them');return 'It wasn\'t enough.';},loveEnd:()=>{G.breakUp('them');return '';}});
// partner reactions to career events
const fire1=G.fire;G.fire=r=>{const S=G.S;const was=!!S.fired;fire1(r);if(!was&&G.partner()){const p=G.partner();G.loveHit(p.rel>=50?3:-8,'you getting fired');}};const sr1=G.shadyRisk;G.shadyRisk=()=>{const n=G.S.queue.length;sr1();if(G.S.queue.length>n)G.loveHit(-6,'the scandal');};
const randomEvent=()=>{const events=['loveAct','careerAct','wildcardAct'];return pick(events);};G.randomEvent=randomEvent;
})(window.G=window.G||{});
