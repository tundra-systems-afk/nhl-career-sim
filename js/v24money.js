/* v2.4 personal money: role-fit salary, bonuses, endorsements, side gigs, homes, cars, watches, lifestyle,
   stocks + index fund, crypto, small businesses, savings + ownership fund, charity, vacations, gifts,
   starting backgrounds, monthly cash flow and full net worth. Year = 30 game weeks; month = 2.5 weeks. */
(function(G){
'use strict';
const {ri,pick,cl,chance}=G;const R=G.ROLES;
const gs=()=>G.gauss();
const r5=v=>+(+v).toFixed(5);
const W=30; // weeks per year
G.RENT=[['Shared apartment',0.017],['Downtown 1-bedroom',0.031],['Rented house',0.06],['Luxury condo (rent)',0.14],['Rented estate',0.42]];
G.HOMES=[['Downtown condo',0.45,2],['Family home',1.2,3],['Lake house',3.5,4],['Estate',12,5]];
G.CARS=[['Bus pass',0],['Used sedan',0.015],['Pickup / SUV',0.055],['Luxury sedan',0.14],['Supercar',0.42]];
G.WATCHES=[['No watch',0],['Steel diver',0.006],['Gold dress watch',0.04],['Grand complication',0.25]];
G.LS=['','Frugal','Modest','Comfortable','Lavish','Baller'];
const DEF_RENT={1:0,2:1,3:2,4:3,5:3,6:4},DEF_LS={1:1,2:2,3:3,4:3,5:4,6:4};
G.STOCKS=[['IDX','Notes 500 Index Fund','Index fund',100,.07,.15,.015],['PUCK','PuckTech Systems','Tech',42,.10,.38,0],['VOLT','Voltz Energy','Energy',28,.06,.30,.03],
 ['BETO','Bet-O-Matic','Sports betting',19,.08,.45,0],['FROS','Frostbrew Lager','Beer',55,.05,.18,.035],['BLAD','Bladeworks Skates','Skate maker',23,.07,.28,.01],
 ['STRM','StreamBox Media','Streaming',61,.09,.42,0],['MAPL','Maple Freight Rail','Transport',88,.05,.16,.04],['NRTH','Northstar Bank','Banking',47,.06,.22,.03],
 ['GLDN','Golden Rink Pharma','Pharma',35,.07,.35,.01],['ICEC','IceCo Resurfacing','Arena equipment',16,.05,.24,.025]].map(([s,n,sec,p,mu,sig,div])=>({s,n,sec,p,mu,sig,div}));
G.COINS=[['BCRN','BitCrown','Blue chip',30000,.0007,.075,0],['ETHK','Etherink','Mid-cap',1800,-.0004,.10,0],['SOLR','Solaris','Mid-cap',95,-.0009,.12,0],
 ['PUCKC','PuckCoin','Meme (hockey)',0.08,-.0378,.16,1],['GOON','GoonToken','Meme',0.004,-.0398,.18,1],['ZDOG','ZamboniDoge','Meme',0.0006,-.044,.20,1]].map(([s,n,sec,p,mu,sig,meme])=>({s,n,sec,p,mu,sig,meme}));
G.BIZ=[
 {k:'camp',n:'Hockey skills clinic',ic:'⛸️',cost:0.04,y:.16,risk:.5,need:S=>G.tier()>=2||R[S.role].tr==='c',needT:'coach track or tier 2+',rep:0.15},
 {k:'wash',n:'Car wash',ic:'🧽',cost:0.12,y:.10,risk:.4,need:()=>true},
 {k:'pod',n:'Podcast & media deal',ic:'🎙️',cost:0.02,y:.0,risk:.8,need:S=>G.tier()>=3||S.fol>=5000,needT:'tier 3+ or 5K followers',pod:1},
 {k:'bar',n:'Sports bar',ic:'🍺',cost:0.35,y:.13,risk:.9,need:()=>true,team:1},
 {k:'rent',n:'Rental property',ic:'🏘️',cost:0.45,y:.055,risk:.3,need:()=>true,appr:.03},
 {k:'rest',n:'Restaurant',ic:'🍝',cost:0.6,y:.12,risk:1.3,need:()=>true},
 {k:'fran',n:'Puck Burger franchise',ic:'🍔',cost:1.2,y:.115,risk:.6,need:S=>G.tier()>=4||G.netWorth()>=2,needT:'GM+ or $2M net worth'},
 {k:'gear',n:'Equipment startup',ic:'🧪',cost:0.25,y:.0,risk:1,need:S=>S.h.rep>=50,needT:'reputation 50+',startup:1},
 {k:'jr',n:'Junior team stake (25%)',ic:'🏒',cost:1.5,y:.04,risk:.4,need:()=>G.tier()>=3,needT:'tier 3+',scout:1,leg:1},
 {k:'echl',n:'ECHL team stake (20%)',ic:'🏟️',cost:3,y:.05,risk:.5,need:()=>G.tier()>=4,needT:'GM or higher',leg:2}];
G.BG={broke:{n:'Broke',ic:'🥫',cash:0.002,student:0.03,d:'$2K and $30K of student debt. Hungry: +reputation, +connections.'},
 working:{n:'Working class',ic:'🧰',cash:0.015,d:'$15K. Grounded: the room relates to you (+locker).'},
 comfortable:{n:'Comfortable',ic:'🏡',cash:0.075,d:'$75K. Steady family support (+family), a little soft (−connections).'},
 trust:{n:'Trust fund',ic:'💎',cash:1.0,d:'$1M. "Rich kid": −reputation, −locker, and family pressure.'}};

G.finEnsure=S=>{S=S||G.S;if(!S)return;const t=Math.max(1,Math.min(6,R[S.role].tier));
  if(!S.fin)S.fin={home:{k:'r',i:DEF_RENT[t]},car:{i:t>=4?3:t>=3?2:1,val:0},watch:{i:0,val:0},ls:DEF_LS[t],sav:0,own:0,stk:{},cry:{},cb:{},biz:[],end:[],student:0,nwh:[],news:[],gifts:0,vacWk:-9,giveWk:-9};
  const F=S.fin;if(F.car.val===0&&F.car.i>0)F.car.val=G.CARS[F.car.i][1]*0.6;
  if(!S.mkt){S.mkt={};G.STOCKS.concat(G.COINS).forEach(x=>{S.mkt[x.s]={p:x.p,h:[x.p]};});}
  G.STOCKS.concat(G.COINS).forEach(x=>{if(!S.mkt[x.s])S.mkt[x.s]={p:x.p,h:[x.p]};});};
const F=()=>{G.finEnsure(G.S);return G.S.fin;};
G.wk2=n=>n;
/* ---------- living costs (replace v2 living; defaults reproduce the old totals) ---------- */
const base0=()=>({1:0.0016,2:0.004,3:0.012,4:0.03,5:0.06,6:0.12}[G.tier()]);
G.lsDef=()=>DEF_LS[G.tier()];
G.housingW=()=>{const f=F(),h=f.home;if(h.k==='r')return G.RENT[h.i][1]/26;return (h.val*0.025+h.mort*0.065+(h.mort>0?h.orig*0.035:0))/26;};
G.carW=()=>{const f=F();return (G.CARS[f.car.i][1]*0.08)/26;};
G.kidsW=()=>{const L=G.S.love||{};return (L.kids||[]).length*0.0012*(0.7+0.15*F().ls);};
G.lsW=()=>{const non=Math.max(base0()*0.35,base0()-G.RENT[DEF_RENT[G.tier()]][1]/26);return non*Math.pow(1.55,F().ls-G.lsDef());};
G.living=()=>{const S=G.S,L=S.love||{};return (G.lsW()+G.housingW())*(L.status==='living'||L.status==='married'?0.9:1)+G.carW()+G.kidsW()+(F().student>0?0.0003:0);};
G.comfort=()=>{const h=F().home;return h.k==='r'?h.i:G.HOMES[h.i][2]+(h.reno||0);};
G.charmBonus=()=>{const f=F();return cl(G.comfort()*0.012+f.car.i*0.012+f.watch.i*0.01+(f.ls-3)*0.025,-0.06,0.16);};
/* ---------- worth + flows ---------- */
G.stkVal=()=>{const S=G.S,f=F();let v=0;for(const s in f.stk)v+=f.stk[s]*S.mkt[s].p/1e6;return v;};
G.cryVal=()=>{const S=G.S,f=F();let v=0;for(const s in f.cry)v+=f.cry[s]*S.mkt[s].p/1e6;return v;};
G.bizVal=()=>F().biz.reduce((a,b)=>a+b.val,0);
G.homeEq=()=>{const h=F().home;return h.k==='o'?h.val-h.mort:0;};
G.finWorth=()=>{const f=F();return G.homeEq()+f.car.val+f.watch.val+G.stkVal()+G.cryVal()+f.sav+f.own+G.bizVal()-f.student;};
G.netWorth=()=>{const S=G.S;return S.cash+G.stakeVal()-(S.debt||0)+G.finWorth();};
G.bizInc=b=>{const d=G.BIZ.find(x=>x.k===b.k),S=G.S;let w=b.cost*d.y/W*(1+0.5*(b.lvl-1))*(b.mgr/60);if(b.st==='bad')w*=0.4;if(b.st==='boom')w*=1.7;
  if(d.team)w*=0.7+G.pct(G.my())*0.7;if(d.pod)w=Math.min(0.02,S.fol*0.0000004)*(1+0.5*(b.lvl-1))*(b.st==='boom'?1.8:1);return w;};
G.endW=()=>F().end.reduce((a,e)=>a+(e.left>0?e.pay:0),0);
G.flow=()=>{const S=G.S,f=F(),M=2.5,gross=R[S.role].pay/26*(S.job.raise||1);const divs=Object.keys(f.stk).reduce((a,s)=>{const x=G.STOCKS.find(z=>z.s===s);return a+f.stk[s]*S.mkt[s].p/1e6*(x?x.div:0)/W;},0);
  const inc=[['Salary (after tax)',gross*0.65],['Endorsements',G.endW()],['Businesses',f.biz.reduce((a,b)=>a+G.bizInc(b),0)],['Dividends + interest',divs+(f.sav+f.own)*0.035/W]];
  const L=S.love||{},cm=L.status==='living'||L.status==='married'?0.9:1;
  const out=[['Housing'+(f.home.k==='o'?' (mortgage, upkeep)':' (rent)'),G.housingW()*cm],[`Lifestyle: ${G.LS[f.ls]}`,G.lsW()*cm],['Car',G.carW()],['Kids',G.kidsW()],['Student loan',f.student>0?0.0003:0],['Bank loan interest',(S.debt||0)*0.065/26]];
  return {inc:inc.map(([l,v])=>[l,v*M]),out:out.map(([l,v])=>[l,v*M]).filter(x=>x[1]>0)};};
/* ---------- weekly: markets, businesses, endorsements, home, effects ---------- */
G.news=(ic,m)=>{const f=F();f.news.unshift({w:G.S.week,s:G.S.season,ic,m});f.news=f.news.slice(0,8);};
G.mktWeek=()=>{const S=G.S,f=F();
  G.STOCKS.forEach(x=>{const m=S.mkt[x.s];let r=x.mu/W-x.sig*x.sig/(2*W)+x.sig/Math.sqrt(W)*gs();
    if(x.s!=='IDX'){r-=0.0012+(['BETO','STRM','FROS','BLAD'].includes(x.s)?0.002:0); // offsets the average news drift so mu stays the real expected return
      if(chance(0.03)){const b=chance(0.6);const d=(b?1:-1)*(0.06+G.rnd()*0.1);r+=d;G.news(b?'📈':'📉',`${x.n} ${b?'beat':'missed'} earnings (${d>0?'+':''}${Math.round(d*100)}%).`);}
      if(chance(0.003)){const d=-(0.1+G.rnd()*0.12);r+=d;G.news('🚨',`Scandal at ${x.n}: ${pick(['accounting probe','CEO resigns','product recall','data breach'])} (${Math.round(d*100)}%).`);}
      if(chance(0.0025)){const d=0.25+G.rnd()*0.35;r+=d;G.news('💎',`${x.n} gets a takeover offer (+${Math.round((Math.exp(d)-1)*100)}%).`);}
      if(['BETO','STRM','FROS','BLAD'].includes(x.s)&&chance(0.01)){const d=0.15+G.rnd()*0.1;r+=d;G.news('🤝',`The league signs a deal with ${x.n} (+${Math.round(d*100)}%).`);}}
    m.p=Math.max(0.5,+(m.p*Math.exp(r)).toFixed(2));m.h.push(m.p);m.h=m.h.slice(-26);
    if(f.stk[x.s]&&x.div)S.cash=r5(S.cash+f.stk[x.s]*m.p/1e6*x.div/W);});
  G.COINS.forEach(x=>{const m=S.mkt[x.s];let r=x.mu+x.sig*gs(); // mu = weekly log drift, calibrated (with pumps/moonshots/rugs) so expected value is ~flat-to-slightly-positive; memes are lottery tickets: median loses, ~1 in 5 wins big
    if(m.dump&&chance(0.55)){r=-(0.5+G.rnd()*0.2);m.dump=0;G.news('💥',`${x.n} dumped after the pump (${Math.round((Math.exp(r)-1)*100)}%).`);}
    else if(x.meme){m.dump=0;if(chance(0.006)){r=Math.log(3+G.rnd()*3);G.news('🚀',`${x.n} MOONSHOT: ×${Math.exp(r).toFixed(1)} in a week.`);}
      else if(chance(0.04)){r=0.35+G.rnd()*0.25;m.dump=1;G.news('📣',`${x.n} pumping on social media (+${Math.round((Math.exp(r)-1)*100)}%). Could keep going, could dump.`);}
      else if(chance(0.003)){r=Math.log(0.04);G.news('🪤',`RUG PULL: ${x.n}'s developers vanished (−96%).`);if(x.s==='PUCKC')G.coinScandal();}}
    if(chance(0.002)){r-=0.15;const lost=Object.keys(f.cry).length?0.05:0;for(const s in f.cry)f.cry[s]=+(f.cry[s]*(1-lost)).toFixed(6);G.news('🏴‍☠️',`Exchange hack: crypto prices −15%${lost?'; you lost 5% of your coins':''}.`);}
    if(x.meme&&m.p<x.p*0.002&&chance(0.08)){r=Math.log(x.p*0.02/m.p);const had=!!f.cry[x.s];delete f.cry[x.s];delete f.cb[x.s];G.news('🔁',`${x.n} relaunched as a new token.${had?' Your old tokens are worthless.':''}`);}
    r=cl(r,-3.5,3.2);m.p=Math.max(x.p*1e-4,+(m.p*Math.exp(r)).toPrecision(5));m.h.push(m.p);m.h=m.h.slice(-26);});};
G.finWeek=()=>{const S=G.S;if(!S||S.fired)return;const f=F();G.mktWeek();
  // savings + ownership fund
  f.sav=r5(f.sav*(1+0.035/W));f.own=r5(f.own*(1+0.035/W));
  // home value, car + watch value
  const h=f.home;if(h.k==='o'){h.val=r5(h.val*Math.exp(0.03/W+0.06/Math.sqrt(W)*gs()*0.6));if(h.mort>0&&S.phase==='reg')h.mort=Math.max(0,r5(h.mort-h.orig*0.035/26));}
  f.car.val=r5(f.car.val*(1-0.15/W));f.watch.val=r5(f.watch.val*(1+0.01/W));
  if(f.student>0&&S.phase==='reg'){f.student=Math.max(0,r5(f.student*(1+0.05/W)-0.0003));}
  // endorsements
  f.end.forEach(e=>{if(e.left>0){S.cash=r5(S.cash+e.pay);e.left--;if(e.risky&&chance(0.008)){e.left=0;G.info('SPONSOR SCANDAL','Bet-O-Matic is under investigation. Your face is on their billboard.','🚨','Media −4. The deal is dead.');G.fx({md:-4});}}});
  f.end=f.end.filter(e=>e.left>0);
  // businesses
  f.biz.forEach(b=>{const d=G.BIZ.find(x=>x.k===b.k);const inc=G.bizInc(b);S.cash=r5(S.cash+inc);b.tot=r5((b.tot||0)+inc);
    if(b.stw>0&&--b.stw===0)b.st='ok';
    if(d.rep&&chance(0.3))S.h.rep=cl(S.h.rep+d.rep,0,100);
    if(d.appr)b.val=r5(b.val*Math.exp(d.appr/W+0.04/Math.sqrt(W)*gs()));else b.val=r5(Math.max(b.cost*0.2,b.val*(1+(inc*W/Math.max(0.001,b.val)-0.1)/W*0.5)));
    if(d.startup){if(chance(0.009)){b.val=r5(b.cost*b.lvl*ri(4,10));G.news('💰',`A big brand wants to buy your ${d.n}. Valuation jumped to ${G.$(b.val)}.`);}else if(chance(0.003)){b.val=r5(b.val*0.3);G.news('🧯',`Your ${d.n} burned through its cash. Worth ${G.$(b.val)} now.`);}}
    if(b.st==='ok'&&chance(0.018*d.risk)){const q=G.rnd(),e=q<0.55?'boom':q<0.85?'bad':'suit';if(e==='bad'){b.st='bad';b.stw=4;G.news('😬',`Slow stretch at your ${d.n} (staffing trouble). Income down for 4 weeks (or replace him).`);}
      else if(e==='suit'){const c=r5(b.cost*(0.03+G.rnd()*0.07));S.cash=r5(S.cash-c);G.news('⚖️',`Lawsuit at your ${d.n}: settled for ${G.$(c)}.`);if(d.pod)G.fx({md:-3});}
      else if(b.lvl>=2&&chance(0.2)){b.st='boom';b.stw=12;b.val=r5(b.val*1.6);G.news('🏆',`Your ${d.n} became the place to be. Value +60%, income up for 12 weeks.`);}else{b.st='boom';b.stw=8;G.news('🔥',`Your ${d.n} is booming. Income up for 8 weeks.`);}}});
  // lifestyle effects
  const c=G.comfort(),dl=f.ls-G.lsDef();let st=-(c-1)*0.35-f.car.i*0.12-(dl>0?dl*0.5:dl*-0.4*-1)+(S.cash<0?2:0);
  S.stress=cl(S.stress+st,0,100);if(f.watch.i)S.h.conn=cl(S.h.conn+0.04*f.watch.i,0,100);
  if(f.ls>=4&&G.partner&&G.partner())S.m.family=cl(S.m.family+0.2,0,100);
  if(f.car.i===4&&(S.ss.streak||0)<=-4&&chance(0.12)){G.fx({md:-2});G.news('🏎️','Photo of your supercar after another loss. Talk radio has a field day.');}
  // trust-fund family pressure
  if(f.bg==='trust'&&chance(0.035))G.queueDyn(G.famPressureCard(),null,false);
  // insider tip temptation
  if(G.stkVal()+S.cash>0.005&&S.phase!=='review'&&chance(0.045))G.queueDyn(G.insiderCard(),null,false);
  if(f.tipWk&&S.week>=f.tipWk+1)f.tipWk=0;
  f.nwh.push(+G.netWorth().toFixed(4));f.nwh=f.nwh.slice(-30);};
const nw0=G.nextWeek;G.nextWeek=(...a)=>{const r=nw0(...a);try{G.finWeek();}catch(e){console.error(e);}return r;};
/* ---------- buy / sell ---------- */
const pay=c=>{const S=G.S;if(S.cash<c)return `That costs ${G.$(c)}. You have ${G.$(S.cash)}.`;S.cash=r5(S.cash-c);return null;};
G.homeRent=i=>{const f=F(),h=f.home;if(h.k==='o')return {ok:0,m:'Sell your home first.'};if(h.i===i)return {ok:0,m:'You already live there.'};const e=pay(G.RENT[i][1]*0.08);if(e)return {ok:0,m:e};f.home={k:'r',i};G.fx({st:3});return {ok:1,m:`Moved into: ${G.RENT[i][0]}. Deposit and movers paid.`};};
G.homeBuy=i=>{const S=G.S,f=F();if(f.home.k==='o')return {ok:0,m:'Sell your current home first.'};const [n,price]=G.HOMES[i];const down=price*0.23;
  const inc=R[S.role].pay*(S.job.raise||1)+G.endW()*W;if(price*0.77>Math.max(inc*4.5,G.netWorth()*0.8))return {ok:0,m:`The bank won't lend ${G.$(price*0.77)} on your income.`};
  const e=pay(down);if(e)return {ok:0,m:`Down payment + closing is ${G.$(down)}. You have ${G.$(S.cash)}.`};f.home={k:'o',i,val:price,mort:r5(price*0.8),orig:r5(price*0.8),reno:0,cost:price};G.fx({st:4,fm:3});
  G.logRes('Home',`Bought a ${n} for ${G.$(price)}.`);return {ok:1,m:`You bought a ${n} for ${G.$(price)} (20% down, mortgage ${G.$(price*0.8)} at 6.5%).`};};
G.homeSell=()=>{const S=G.S,f=F(),h=f.home;if(h.k!=='o')return {ok:0,m:'You rent.'};const net=r5(h.val*0.94-h.mort);S.cash=r5(S.cash+net);const n=G.HOMES[h.i][0];f.home={k:'r',i:Math.min(DEF_RENT[G.tier()],2)};G.logRes('Home',`Sold the ${n}: ${G.$(net)} after the mortgage and fees.`);return {ok:1,m:`Sold the ${n}. ${G.$(net)} to you after the mortgage and 6% fees. You're renting for now.`};};
G.homeReno=()=>{const f=F(),h=f.home;if(h.k!=='o')return {ok:0,m:'Landlords don\'t love renovations.'};if((h.reno||0)>=2)return {ok:0,m:'Fully renovated.'};const c=h.val*0.1,e=pay(c);if(e)return {ok:0,m:e};h.reno=(h.reno||0)+1;h.val=r5(h.val*1.06);G.fx({st:2});return {ok:1,m:`Renovated (${G.$(c)}). Comfort +1, value +6%.`};};
G.carBuy=i=>{const S=G.S,f=F();if(f.car.i===i)return {ok:0,m:'That\'s your car.'};const price=G.CARS[i][1],trade=f.car.val;if(S.cash+trade<price)return {ok:0,m:`Need ${G.$(price-trade)} after your trade-in.`};
  S.cash=r5(S.cash+trade-price);f.car={i,val:price*0.9};return {ok:1,m:i?`New wheels: ${G.CARS[i][0]}. Trade-in ${G.$(trade)}.`:`Sold the car for ${G.$(trade)}. Bus pass it is.`};};
G.watchBuy=i=>{const S=G.S,f=F();if(f.watch.i===i)return {ok:0,m:'Already on your wrist.'};const back=f.watch.val*0.75,price=G.WATCHES[i][1];if(S.cash+back<price)return {ok:0,m:`Need ${G.$(price-back)} more.`};S.cash=r5(S.cash+back-price);f.watch={i,val:price*0.85};return {ok:1,m:i?`${G.WATCHES[i][0]} on the wrist. People notice.`:`Sold the watch for ${G.$(back)}.`};};
G.setLs=l=>{const f=F();l=cl(+l,1,5);f.ls=l;return {ok:1,m:`Lifestyle: ${G.LS[l]}. ${G.$(G.lsW()*2.5)}/month.`};};
G.trade=(kind,s,qty)=>{const S=G.S,f=F(),m=S.mkt[s];qty=+qty;if(!m||!qty)return {ok:0,m:'Pick an amount.'};const book=kind==='c'?f.cry:f.stk,fee=kind==='c'?0.01:0.001;
  if(qty>0){const cost=qty*m.p/1e6*(1+fee);if(cost>S.cash)return {ok:0,m:`Need ${G.$(cost)}. You have ${G.$(S.cash)}.`};S.cash=r5(S.cash-cost);book[s]=(book[s]||0)+qty;f.cb[s]=(f.cb[s]||0)+cost;return {ok:1,m:`Bought ${fmtQ(qty)} ${s} for ${G.$(cost)}.`};}
  const have=book[s]||0,q=Math.min(have,-qty);if(q<=0)return {ok:0,m:'You don\'t own any.'};const got=q*m.p/1e6*(1-fee);S.cash=r5(S.cash+got);f.cb[s]=(f.cb[s]||0)*(1-q/have);book[s]=have-q;if(book[s]<=1e-9){delete book[s];delete f.cb[s];}return {ok:1,m:`Sold ${fmtQ(q)} ${s} for ${G.$(got)}.`};};
const fmtQ=q=>q>=1000?Math.round(q).toLocaleString():q>=1?(+q.toFixed(2)).toString():(+q.toPrecision(3)).toString();G.fmtQ=fmtQ;
G.qtyFor=(s,usd)=>usd*1e6/G.S.mkt[s].p;
G.saveTo=(k,amt)=>{const S=G.S,f=F();amt=+amt;if(amt>0){if(amt>S.cash)return {ok:0,m:'Not enough cash.'};S.cash=r5(S.cash-amt);f[k]=r5(f[k]+amt);return {ok:1,m:`Moved ${G.$(amt)} into ${k==='own'?'your ownership fund':'savings'}.`};}
  const a=Math.min(f[k],-amt);f[k]=r5(f[k]-a);S.cash=r5(S.cash+a);return {ok:1,m:`Withdrew ${G.$(a)}.`};};
G.ownBuy=()=>{const S=G.S,f=F(),t=G.my(),c=t.val*0.001;if(f.own<c)return {ok:0,m:`A 0.1% slice costs ${G.$(c)}. Fund has ${G.$(f.own)}.`};f.own=r5(f.own-c);S.cash=r5(S.cash+c);const r=G.buyStake();if(!r.ok){S.cash=r5(S.cash-c);f.own=r5(f.own+c);}return r;};
G.bizBuy=k=>{const S=G.S,f=F(),d=G.BIZ.find(x=>x.k===k);if(!d)return {ok:0,m:'?'};if(!d.need(S))return {ok:0,m:`Locked: needs ${d.needT}.`};if(f.biz.length>=6)return {ok:0,m:'Six businesses is plenty. Sell one first.'};
  if(f.biz.some(b=>b.k===k))return {ok:0,m:'You already own one. Upgrade it instead.'};const e=pay(d.cost);if(e)return {ok:0,m:e};
  f.biz.push({k,lvl:1,cost:d.cost,val:r5(d.cost*0.85),mgr:ri(45,75),st:'ok',stw:0,tot:0});if(d.leg)S.legacy+=d.leg;if(d.scout&&S.pros)S.pros.forEach(p=>{if(p.reg==='OHL'||p.reg==='WHL')p.know=Math.min(100,(p.know||0)+10);});
  G.logRes('Business',`Bought: ${d.n} (${G.$(d.cost)}).`);return {ok:1,m:`You own a ${d.n}. ${G.$(d.cost)} in. Watch the weekly numbers.`};};
G.bizUp=i=>{const S=G.S,b=F().biz[i];if(!b)return {ok:0,m:'?'};if(b.lvl>=3)return {ok:0,m:'Maxed out.'};const c=b.cost*0.6,e=pay(c);if(e)return {ok:0,m:e};b.lvl++;b.cost=r5(b.cost+c);b.val=r5(b.val+c*0.8);return {ok:1,m:`Expanded to level ${b.lvl}. Income up ~50%.`};};
G.bizMgr=i=>{const S=G.S,b=F().biz[i];if(!b)return {ok:0,m:'?'};const c=Math.max(0.003,b.cost*0.03),e=pay(c);if(e)return {ok:0,m:e};b.mgr=ri(55,88);if(b.st==='bad'){b.st='ok';b.stw=0;}return {ok:1,m:`New manager hired (${G.$(c)} to recruit). Quality ${b.mgr}.`};};
G.bizSell=i=>{const S=G.S,f=F(),b=f.biz[i];if(!b)return {ok:0,m:'?'};const d=G.BIZ.find(x=>x.k===b.k);const got=r5(b.val*(b.st==='bad'?0.8:b.st==='boom'?1.08:0.95));S.cash=r5(S.cash+got);f.biz.splice(i,1);G.logRes('Business',`Sold the ${d.n} for ${G.$(got)}.`);return {ok:1,m:`Sold the ${d.n} for ${G.$(got)}.`};};
/* giving, trips, gifts */
const wkey=()=>G.S.season*40+G.S.week;
G.give=k=>{const S=G.S,f=F();const n=S.wa['fin:give']||0,dm=1/Math.pow(1+n,0.8);
  if(k==='vol'){if(S.energy<10)return {ok:0,m:'Too tired to volunteer.'};S.energy-=10;S.wa['fin:give']=n+1;G.fx({rp:1*dm,fn:1*dm,st:-4});return {ok:1,m:'You ran a free clinic at the community rink. Kids, parents, cocoa.'};}
  const amt=Math.max(k==='big'?0.01:0.0005,G.netWorth()*(k==='big'?0.05:0.01));if(k==='big'&&wkey()-f.giveWk<4)return {ok:0,m:'Your foundation needs a month between big gifts.'};const e=pay(amt);if(e)return {ok:0,m:e};
  S.wa['fin:give']=n+1;if(k==='big'){f.giveWk=wkey();G.fx({rp:3*dm,fn:3*dm,md:2*dm,leg:2,st:-3});}else G.fx({rp:1.2*dm,fn:1*dm,leg:dm>0.5?1:0});return {ok:1,m:`Donated ${G.$(amt)} to youth hockey. The city noticed.`};};
G.TRIPS={wknd:['Weekend getaway',0.002,15,20,0],beach:['Beach week',0.009,30,40,4],lux:['Luxury trip abroad',0.045,45,60,8]};
G.vacation=k=>{const S=G.S,f=F(),[n,c,st,en,fm]=G.TRIPS[k];if(wkey()-f.vacWk<4)return {ok:0,m:'You just got back. Give it a month.'};const e=pay(c);if(e)return {ok:0,m:e};f.vacWk=wkey();
  S.stress=cl(S.stress-st,0,100);S.energy=cl(S.energy+en,0,100);if(fm)G.fx({fm});const p=G.partner&&G.partner();if(p)p.rel=cl(p.rel+fm*1.2,0,100);
  let m=`${n}: stress −${st}.`;if(k!=='wknd'&&S.phase==='reg'&&S.week>0){G.fx({ow:-2,pf:-1});m+=' Taking a week off in season raised eyebrows.';}return {ok:1,m};};
G.GIFTS={fl:['Flowers',0.00015,3],jw:['Jewelry',0.003,8],big:['A big surprise',0.025,14],fam:['Gift for your parents',0.001,0]};
G.gift=k=>{const S=G.S,[n,c,rl]=G.GIFTS[k],p=G.partner&&G.partner();if(k!=='fam'&&!p)return {ok:0,m:'No one to give it to.'};const e=pay(c);if(e)return {ok:0,m:e};const nn=S.wa['fin:gift']||0,dm=1/Math.pow(1+nn,0.9);S.wa['fin:gift']=nn+1;
  if(k==='fam'){G.fx({fm:3*dm});return {ok:1,m:'Your parents call to say thanks. Twice.'};}p.rel=cl(p.rel+rl*dm,0,100);G.fx({fm:rl/4*dm});return {ok:1,m:`${n} for ${p.n}. Relationship +${Math.round(rl*dm)}.`};};
/* ---------- endorsements + side gigs (role/profile fit) ---------- */
G.endOffers=()=>{const S=G.S,base=R[S.role].pay*0.08+Math.min(0.6,S.fol*0.000002)+(S.h.rep-50)/1000;const v=Math.max(0.004,base);
  const B=[['Frostbrew Lager','🍺',1],['Bladeworks Skates','⛸️',1],['Northstar Bank','🏦',0.9],["Ray's Auto Mall",'🚗',0.7],['Bet-O-Matic','🎰',2,1]];
  return B.map(([n,ic,m,risky])=>({k:n,l:`${ic} ${n}`,s:`${G.$(v*m)} over 26 weeks${risky?' · Media −3, Owner −1, scandal risk':''}`,pay:r5(v*m/26),risky}));};
G.AX.push({id:'endorse',ic:'📣',t:'Endorsement deal',d:'Lend your face to a brand. Weekly pay.',ap:1,en:6,ok:S=>G.tier()>=3||S.fol>=8000,can:S=>F().end.length>=2?'Two deals at once is the limit.':null,
  pick:()=>G.endOffers().filter(o=>!F().end.some(e=>e.n===o.k)),run:k=>{const S=G.S,o=G.endOffers().find(x=>x.k===k);if(!o)return {fail:1,m:'Gone.'};F().end.push({n:o.k,pay:o.pay,left:26,risky:o.risky});if(o.risky)G.fx({md:-3,ow:-1});G.fx({fol:4});return `Signed with ${o.k}: ${G.$(o.pay*26)} over 26 weeks.`;}});
G.AX.push({id:'sidegig',ic:'💼',t:'Side gig',d:'Extra cash on your own time.',ap:1,en:12,ok:S=>G.tier()<=2,
  pick:S=>{const r=G.S.role;const L=[];if(r==='videoCoach')L.push({k:'film',l:'Freelance film breakdowns',s:'~$2.5K · small risk the team minds'});if(r==='scout'||r==='dirScout')L.push({k:'guide',l:'Write a draft guide',s:'~$3K · rep +'});
    if(['asstCoach','ahlCoach','videoCoach'].includes(r))L.push({k:'camp',l:'Run a weekend skills camp',s:'~$4K · rep +, tiring'});L.push({k:'ref',l:'Referee beer-league games',s:'~$1K · stress relief'});if(r==='heir')L.push({k:'intern',l:'Paid internship',s:'~$1K'});return L;},
  run:k=>{const S=G.S,amt={film:0.0025,guide:0.003,camp:0.004,ref:0.001,intern:0.001}[k]||0.001;G.fx({cash:amt});if(k==='film'&&chance(0.06)){G.fx({ow:-1.5});return `Made ${G.$(amt)}. The head coach found out you sell breakdowns. He's not thrilled.`;}
    if(k==='guide'||k==='camp')G.fx({rp:1});if(k==='ref')G.fx({st:-3});return `Side gig done: +${G.$(amt)}.`;}});
G.CD.endorse=3;G.CD.sidegig=2;
const ep1=G.effortPools;G.effortPools=id=>{if(id==='endorse'||id==='sidegig')return {power:false,career:false,cash:true};return ep1(id);};
/* ---------- bonuses at season review ---------- */
const rv0=G.review;G.review=()=>{const r=rv0();try{const S=G.S,po=S.po||{},pay=R[S.role].pay*(S.job.raise||1);if(r&&r.res!=='fired'&&G.tier()>=2&&S.role!=='owner'&&po.made&&!S.ss.poBonus){S.ss.poBonus=1;const b=r5(pay*(0.03+0.04*(po.won||0)));S.cash=r5(S.cash+b);(r.extra=r.extra||[]).push(`🏆 Playoff bonus: ${G.$(b)}.`);}}catch(e){}return r;};
/* ---------- cards: insider tip, coin scandal, family pressure ---------- */
G.TIPSRC=[['A teammate\'s brother-in-law','🍻'],['The owner, three drinks in','👔'],['Your bartender','🍸'],['A business contact','💼'],['A guy in the next stall at the gym','🏋️'],['An agent who owes you one','🕴️']];
G.insiderCard=()=>{const S=G.S,coin=chance(0.35),x=pick(coin?G.COINS:G.STOCKS.filter(s=>s.s!=='IDX')),src=pick(G.TIPSRC),kind=G.rnd()<0.76?'real':G.rnd()<0.8?'bogus':'setup';
  const up=coin?0.3+G.rnd()*1.2:0.12+G.rnd()*0.45,dn=0.05+G.rnd()*0.3,risk=0.02+G.rnd()*0.06;
  const what=coin?pick(['gets listed on the big exchange Friday','has a celebrity endorsement dropping','is about to be bought by a bank']):pick(['gets bought out Monday','blows out earnings next week','lands a league deal']);
  const t={s:x.s,coin,kind,up:+up.toFixed(3),dn:+dn.toFixed(3),risk:+risk.toFixed(3),src:src[0]};
  return {ti:'A TIP',ic:src[1],tx:`${src[0]} leans in: "${x.n} ${what}. Don't ask how I know." If it's true, trading on it is illegal.`,
  o:[['Bet big (20% of your cash)',{act:'insider',args:Object.assign({pct:0.2},t)},'You placed the order. Now you wait.'],['Bet a little (4%)',{act:'insider',args:Object.assign({pct:0.04},t)},'Small bet. Smaller risk. Still a risk.'],['Report it to compliance',{rp:2,md:1},'Clean hands. The league notes it.'],['Pretend you never heard it',{},'Smart.']]};};
G.ACT.insider=a=>{const S=G.S,f=F(),m=S.mkt[a.s],amt=r5(S.cash*a.pct);if(amt<=0||!m)return 'You had nothing to bet.';const q=amt*1e6/m.p;S.cash=r5(S.cash-amt);const book=a.coin?f.cry:f.stk;book[a.s]=(book[a.s]||0)+q;f.cb[a.s]=(f.cb[a.s]||0)+amt;
  let out;if(a.kind==='real'){if(chance(0.1))a.up=a.coin?2+G.rnd()*4:1+G.rnd()*1.5;m.p=+(m.p*(1+a.up)).toPrecision(6);G.news('📈',`${a.s} jumps ${Math.round(a.up*100)}%. The tip was real.`);out=`The tip was real: ${a.s} +${Math.round(a.up*100)}%.`;}
  else{m.p=+(m.p*(1-a.dn)).toPrecision(6);G.news('📉',`${a.s} falls ${Math.round(a.dn*100)}%. Whatever you heard, it was wrong.`);out=a.kind==='setup'?`It was a setup: ${a.s} −${Math.round(a.dn*100)}%, and someone was watching the trades.`:`The tip was garbage: ${a.s} −${Math.round(a.dn*100)}%.`;}
  // risk scales with the bet, the tip's heat, and setups; nothing to catch if the tip was bogus (no inside info) unless it was a setup
  const pc=a.kind==='bogus'?0.01:cl(a.risk+a.pct*0.25,0,0.4)*(a.kind==='setup'?2.5:1);
  if(chance(pc)){const fine=r5(Math.max(0.002,amt*(0.4+G.rnd()*0.6)));S.cash=r5(S.cash-fine);G.fx({md:-4-Math.round(a.pct*20),rp:-3-Math.round(a.pct*15)});
    if(S.role!=='owner'&&chance(0.03+a.pct*0.4)){G.queueDyn({ti:'LEAGUE PROBE',ic:'🚨',tx:`Regulators flagged your ${a.s} trade (tip from ${a.src.toLowerCase()}). Fine: ${G.$(fine)}. The team can't keep you.`,o:[['Clean out your desk',{fire:'insider trading'},'You are fired.']]},null,true);}
    else G.info('INSIDER TRADING PROBE',`Regulators flagged your ${a.s} trade. Fine: ${G.$(fine)}. The story is everywhere.`,'🚨','Media and reputation take a hit.');}
  return out;};
G.coinScandal=()=>{const S=G.S,p=G.roster(S.tid).sort((a,b)=>b.ovr-a.ovr)[ri(0,6)];if(!p)return;const held=(F().cry.PUCKC||0)>0;
  G.queueDyn({ti:'PUCKCOIN SCANDAL',ic:'🪙',tx:`${p.n} promoted PuckCoin to his followers. It just rug-pulled. Fans lost money.${held?' Reporters also want to know if YOU owned it.':''}`,
   o:G.canRoster()||S.role==='headCoach'?[['Suspend him a game',{lk:-3,md:3,fn:2},'Firm. The room is split.'],['Back him: "He was scammed too."',{md:-4,fn:-2,lk:2},'Loyal. Unpopular.'],['Make him do a fan town hall',{md:1,fn:1},'Awkward, but it helps.']]:
    [['"No comment, not my department."',{md:-1},'Fair enough.'],['Help him draft an apology',{lk:1,md:1},'It reads well. You wrote it.']]},null,false);if(held)G.fx({md:-3,rp:-2});};
G.famPressureCard=()=>({ti:'FAMILY PRESSURE',ic:'💎',tx:pick(['The trustees want you at the family foundation gala. Same night as a big game.','Your father asks when you\'ll "get a real job" at the family firm.','A cousin needs a "small" loan from your trust.']),
  o:[['Show up and smile',{fm:4,ow:-2,st:3},'The family is pleased. Your boss is not.'],['Write a check',{cash:-0.02,fm:3},'Problem solved. $20K lighter.'],['Say no',{fm:-5,st:2,rp:1},'Independence has a price.']]});
/* ---------- starting background + God Mode cash ---------- */
const ng=G.newGame;G.newGame=o=>{const S=ng(o);G.finEnsure(S);const f=S.fin;
  if(o.role!=='owner'&&o.bg&&G.BG[o.bg]){const b=G.BG[o.bg];S.cash=b.cash;f.bg=o.bg;f.student=b.student||0;
    if(o.bg==='broke'){S.h.rep=cl(S.h.rep+3,0,100);S.h.conn=cl(S.h.conn+3,0,100);}if(o.bg==='working')S.m.locker=cl(S.m.locker+3,0,100);
    if(o.bg==='comfortable'){S.m.family=cl(S.m.family+5,0,100);S.h.conn=cl(S.h.conn-2,0,100);}if(o.bg==='trust'){S.h.rep=cl(S.h.rep-5,0,100);S.m.locker=cl(S.m.locker-4,0,100);S.tags.push('richkid');}}
  if(o.god&&o.cash0!=null&&!isNaN(+o.cash0))S.cash=+o.cash0;S.ss.nw0=G.netWorth();return S;};
const ve=G.v2ensure;G.v2ensure=S=>{const r=ve(S);G.finEnsure(S||G.S);return r;};
const ld=G.load;G.load=(...a)=>{const r=ld(...a);if(G.S)G.finEnsure(G.S);return r;};
})(window.G=window.G||{});
