/* v2 card plugins: owner + business decks, realism events, relationship events. Same format as cards.js. */
(function(G){
'use strict';
const {ri,pick,cl,chance}=G;const C=c=>{G.DECK.push(c);return c;};const A=G.ACT;
const own=['owner'],biz=['president','owner'];
Object.assign(A,{
 suitePrice:a=>{const t=G.my();t.cash=+(t.cash+a.d).toFixed(2);return '';},
 naming:a=>{const t=G.my();t.tv.rev=+(t.tv.rev+a.d).toFixed(1);t.arenaName=a.n;return `The building is now "${a.n}".`;},
 partnerBuy:()=>{const S=G.S,t=G.my(),p=t.ct.partners.find(x=>x.p>0);if(!p)return 'No partner left to buy.';const cost=+(t.val*p.p/100*1.1).toFixed(1);
   if(S.cash<cost)return `Buying out ${p.n} (${p.p}%) costs ${G.$(cost)}. You have ${G.$(S.cash)}. Not today.`;S.cash=+(S.cash-cost).toFixed(3);S.stake.pct=+(S.stake.pct+p.p).toFixed(2);t.ct.you=S.stake.pct;const pp=p.p;p.p=0;return `Bought out ${p.n}: +${pp}%. Board meetings get shorter.`;},
 sellSlice:a=>{const r=G.sellBlock(a.pct);return r.m;},
 gmExtend:a=>{const t=G.my();if(a.y){t.gmSk=cl(t.gmSk+2,0,100);t.cash=+(t.cash-2).toFixed(2);}else t.gmSk=cl(t.gmSk-3,0,100);return '';},
 slumpFix:a=>{const p=G.roster(G.S.tid).sort((x,y)=>x.form-y.form)[0];if(!p)return '';if(a.k==='bench'){p.form=cl(p.form+0.3,-1,1);p.mor=cl(p.mor-10,0,100);}else if(a.k==='line'){p.form=cl(p.form+0.5,-1,1);}else{p.mor=cl(p.mor+8,0,100);p.form=cl(p.form+0.2,-1,1);}return '';},
 hotHand:()=>{G.S.mods.push({v:1,w:2});return '';},
 ltirOne:()=>{const p=G.roster(G.S.tid).find(x=>x.inj>=4&&!x.ltir);if(p){p.ltir=true;return `${p.n} placed on LTIR.`;}return 'No one qualifies for LTIR right now.';}
});
// ---- owner deck ----
C({id:'ownSuites',ti:'Luxury Suite Renewal',ic:'🥂',ro:own,tx:'Corporate suite holders want a 10% discount "given the product on the ice." Your CFO sweats through a nice shirt.',
 o:[['Hold the price',{act:'suitePrice',args:{d:2},ow:-3},'Two suites walk. The rest pay.'],['Give the discount, add perks',{act:'suitePrice',args:{d:-1},fn:2},'They stay. Free shrimp for everyone.'],['Raise it. Exclusivity.',{act:'suitePrice',args:{d:3},md:-3},'Bold. Half of them grumble on LinkedIn.']]});
C({id:'ownNaming',ti:'Naming Rights',ic:'🏷️',ro:own,tx:'Two bidders want the arena name: a regional bank (+$6M/yr) and an energy-drink brand (+$9M/yr, name: "VOLTZ JUICE DOME").',
 o:[['Take the bank',{act:'naming',args:{d:6,n:'Prairie Trust Center'},fn:1},'Dignified. Boring. Paid.'],['VOLTZ JUICE DOME',{act:'naming',args:{d:9,n:'Voltz Juice Dome'},fn:-3,md:-2},'Money is money. The jokes write themselves.'],['Keep the old name',{fn:4},'The fans love you for it.']]});
C({id:'ownPartnerOut',ti:'A Partner Wants Out',ic:'🚪',ro:own,c:S=>G.my().ct.partners.some(p=>p.p>0),tx:'{ptn} ({pers}) wants out and offers you first right of refusal at a 10% premium.',
 o:[['Buy them out',{act:'partnerBuy'},''],['Let them sell to an outsider',{ow:-2},'A new partner arrives. Unknown agenda.']]});
C({id:'ownLeague',ti:'Board of Governors',ic:'🏛️',ro:own,tx:'At the league\'s Board of Governors meeting, the commissioner wants your vote on expansion. Your share of the fee: $20M. Your rivals: furious.',
 o:[['Vote yes',{tc:20,rel:['rand',-5]},'Cash in. A few governors stop saying hi.'],['Vote no',{cn:3,rel:['rand',4]},'The old guard appreciates it.']]});
C({id:'ownGMExt',ti:'Your GM Wants an Extension',ic:'📜',ro:own,tx:'{gm} wants a 3-year extension before the deadline. He says he has "options." He might.',
 o:[['Extend him',{act:'gmExtend',args:{y:1},lk:1},'Stability. He works harder for a week.'],['Make him earn it',{act:'gmExtend',args:{y:0},md:-1},'He\'s annoyed. You\'re in charge.']]});
C({id:'ownTax',ti:'Property Tax Fight',ic:'🧾',ro:biz,tx:'The county reassessed the arena. Your bill doubles. Your lawyer says "we fight." The mayor says "we\'ll talk."',
 o:[['Fight it in court',{tc:-1,md:-2},'Expensive. Likely a win, eventually.'],['Cut a deal with the mayor',{cn:3,tc:-2},'You owe him a favor now. Mayors collect.'],['Pay it',{tc:-4,fn:1},'Civic hero. Poorer.']]});
C({id:'ownMeddle',ti:'Owner\'s Itch',ic:'🎮',ro:own,tx:'You watched the third period and you have Thoughts about the power play. Your GM {gm} sees your number on his phone.',
 o:[['Call the coach directly',{lk:-4,pf:1,md:-2},'He changes the PP. He also updates his résumé.'],['Email the GM a "suggestion"',{lk:-1},'Polite. Received. Ignored.'],['Stay in your lane',{lk:2},'Restraint. Very rare in owners.']]});
C({id:'ownSell',ti:'An Offer for a Slice',ic:'💰',ro:own,c:S=>S.stake.pct>55,tx:'A sovereign-wealth fund offers to buy 4% of the team at a 5% premium. You\'d keep control.',
 o:[['Sell 4%',{act:'sellSlice',args:{pct:4}},''],['Not for sale',{leg:1},'You like your slice whole.']]});
C({id:'ownCharity',ti:'Your Foundation',ic:'🤲',ro:biz,tx:'Your team foundation can fund 12 outdoor rinks in the city for $3M.',
 o:[['Fund the rinks',{tc:-3,fn:5,leg:4,md:3},'Kids skate. Plaques go up. Good.'],['Fund half',{tc:-1.5,fn:2,leg:1},'Six rinks. Still nice.'],['Not this year',{md:-1},'The press release never gets written.']]});
C({id:'bizSurge',ti:'Dynamic Pricing',ic:'📈',ro:biz,tx:'Your analytics team wants surge pricing for rivalry nights (+$3M). Fans call it "Uber for heartbreak."',
 o:[['Turn it on',{tc:3,fn:-4},'Money in. Angry posts out.'],['Only for playoff games',{tc:1,fn:-1},'A compromise nobody hates.'],['No surge',{fn:2},'"Fan-first." Free hot dog day energy.']]});
// ---- realism ----
C({id:'slump',ti:'Scoring Slump',ic:'🧊',c:S=>G.roster(S.tid).some(p=>p.form<-0.6),tr:'c',tx:'One of your top forwards hasn\'t scored in 11 games. He\'s squeezing the stick so hard it\'s filing a complaint.',
 o:[['Bench him a game',{act:'slumpFix',args:{k:'bench'}},'He watches from the press box. Fire in his eyes, or tears.'],['Bump him up a line',{act:'slumpFix',args:{k:'line'}},'More ice, more chances. It works, or it doesn\'t.'],['Leave him alone',{act:'slumpFix',args:{k:'talk'}},'You tell him "it\'ll come." He believes you.']]});
C({id:'heater',ti:'Somebody\'s Got the Hot Hand',ic:'🔥',c:S=>G.roster(S.tid).some(p=>p.form>0.7),tx:'Your winger has 7 goals in 5 games. Reporters ask if he\'s "the real deal."',
 o:[['Ride him: top PP unit',{act:'hotHand',lk:1},'He scores twice. Superstitions intensify.'],['Keep him grounded',{lk:2,md:-1},'"Next shift." Boring. Effective.']]});
C({id:'agentPlay',ti:'Agent Games',ic:'🕴️',t:[3,6],tr:'f',tx:'{agent} calls: "Three teams want my guy. I\'m giving you first look, as a friend." He says "friend" like it costs money.',
 o:[['Play along, ask for a number',{cn:2,st:2},'He gives you a number. It\'s too high. Classic.'],['Call his bluff',{rp:1,rel:['rand',-2]},'"Then sign with them." Silence. Then a lower number.'],['Hang up',{st:-2},'Peace. Cost: one agent\'s respect.']]});
C({id:'ltirCard',ti:'The LTIR Question',ic:'🩼',t:[3,6],tr:'f',c:S=>G.roster(S.tid).some(p=>p.inj>=4&&!p.ltir),tx:'Your capologist says one injured player qualifies for long-term injured reserve. Cap relief while he heals. Fans will call it "creative."',
 o:[['Use LTIR',{act:'ltirOne',md:-1},''],['Keep him on the roster',{lk:1},'Honest books, tight cap.']]});
C({id:'rumorPrice',ti:'Leaked Rumor',ic:'📡',tx:'A national insider says you\'re "shopping" a top player. You weren\'t. Now his agent is calling.',
 o:[['Deny it publicly',{md:-1,lk:2},'Your player relaxes. The insider doubles down.'],['"We listen on everyone."',{md:2,lk:-3},'Reporters love it. The room does not.']]});
// ---- relationship ----
C({id:'loveParents',ti:'Meet the Parents',ic:'🍽️',c:S=>S.love&&['dating','living','engaged'].includes(S.love.status),tx:'{partner}\'s parents want dinner. Her dad is a lifelong fan of the rival team. He has a jersey on.',
 o:[['Charm them',{fm:5,st:3,act:'loveD',args:{d:6}},'Dad grudgingly says you "seem fine."'],['Talk hockey with Dad',{fm:2,act:'loveD',args:{d:2}},'Two hours on the trap. Mom leaves.'],['Cancel: work emergency',{fm:-4,act:'loveD',args:{d:-8}},'The work emergency was a podcast.']]});
C({id:'loveJob',ti:'A Job in Another City',ic:'✈️',c:S=>S.love&&['living','engaged','married'].includes(S.love.status),tx:'{partner} got a dream job offer in another city. "I want this. But I want us too."',
 o:[['"Take it. We\'ll make it work."',{fm:4,st:6,act:'loveD',args:{d:8}},'Long distance. FaceTime at 1 a.m. Love holds, for now.'],['Ask them to stay',{fm:-2,act:'loveD',args:{d:-10}},'They stay. They mention it at every fight.'],['Ask your team about a job there',{rp:-2,act:'loveD',args:{d:6}},'Your GM hears about it. Hmm.']]});
C({id:'loveJealous',ti:'Late Night Texts',ic:'📱',c:S=>{const p=S.contacts.find(c=>c.k==='partner');return p&&p.trait==='Jealous type';},tx:'{partner} saw a 1 a.m. text from your agent and assumed the worst. It was about a third-line winger.',
 o:[['Show them the texts',{fm:2,act:'loveD',args:{d:2}},'Crisis averted. They now know far too much about cap space.'],['"It\'s work."',{fm:-3,act:'loveD',args:{d:-6}},'Ice cold silence. Not the good kind of ice.']]});
C({id:'loveAnniv',ti:'You Forgot',ic:'🗓️',c:S=>S.love&&S.love.status!=='single'&&S.week>=10,tx:'It\'s your anniversary. You are at a scouting showcase in Moose Jaw.',
 o:[['Fly home tonight',{fm:4,st:6,act:'loveD',args:{d:6},cx:-0.3},'Red-eye, gas-station roses. It counts.'],['Video call and a big gift',{fm:1,act:'loveD',args:{d:1},cx:-0.5},'Polite smiles. You\'ll hear about it later.'],['Stay for the late game',{fm:-6,pf:2,act:'loveD',args:{d:-10}},'You found a sleeper prospect. You lost a lot of points at home.']]});
})(window.G=window.G||{});
