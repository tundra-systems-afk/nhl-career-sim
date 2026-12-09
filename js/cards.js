/* Card deck (plugin-style: G.DECK is an array any module can push() more cards into) */
(function(G){
'use strict';
const {rnd,ri,pick,cl,chance}=G;
const D=G.DECK=[];
const C=c=>{D.push(c);return c;};
const A=G.ACT;
Object.assign(A,{
 tv:a=>{const t=G.my();t.tv.rev=+(t.tv.rev+a.d).toFixed(1);if(a.type)t.tv.type=a.type;G.S.capBonus=+((t.tv.rev-t.tv.base)*0.25).toFixed(1);return `TV revenue now ${G.$(t.tv.rev)}/yr; cap room ${G.$(G.cap())}.`;},
 tvGamble:a=>{const w=chance(0.5);const t=G.my();const d=w?a.up:-a.down;t.tv.rev=+(t.tv.rev+d).toFixed(1);G.S.capBonus=+((t.tv.rev-t.tv.base)*0.25).toFixed(1);if(!w)G.fx({md:-3,fn:-3});else G.fx({md:3,ow:5});return w?`The bidding war worked: TV revenue +${G.$(a.up)}.`:`The bidding war flopped: TV revenue ${G.$(-a.down)}. Everyone saw it.`;},
 scout:a=>{G.S.ss.scout+=a.n;},
 visaFast:()=>{G.roster(G.S.tid).forEach(p=>{if(p.arrive>0)p.arrive=Math.max(0,p.arrive-2);});},
 home:a=>{const f=G.foreign()[0];if(f)f.home=cl(f.home+a.d,0,100);},
 khlLeave:()=>{const S=G.S,f=G.foreign().sort((a,b)=>b.home-a.home)[0];if(f){f.tm='khl';G.my().cash=+(G.my().cash+f.cost*0.4).toFixed(2);return `${f.n} flew home to the KHL. Team recovered ${G.$(f.cost*0.4)}.`;}},
 rivalDeal:(a,ctx)=>{const S=G.S,t=S.teams[ctx&&ctx.rid!=null?ctx.rid:1];const best=G.roster(t.id).sort((x,y)=>y.ovr-x.ovr)[0];if(!best)return;
  if(t.rel>=15){best.form=-0.9;best.rum=-0.5;G.rel(t.id,3);return `${t.gm} (who likes you) quietly marks ${best.n} down. Check the market: bargain.`;}
  if(t.rel<=-20){best.form=0.9;best.rum=0.8;G.rel(t.id,-2);return `${t.gm} (who does NOT like you) "recommends" ${best.n}. His price is wildly inflated. Classic.`;}
  G.rel(t.id,2);return `${t.gm} chats. Nothing for sale, but the line stays warm.`;},
 rush:()=>{const p=G.roster(G.S.tid).sort((a,b)=>b.ovr-a.ovr)[0];if(chance(0.5)){p.inj=3;G.fx({lk:-3});return `${p.n} re-aggravated it. 3 more weeks. Oops.`;}G.S.mods.push({v:2,w:2});return `${p.n} gutted it out and scored. Heroic. Slightly irresponsible.`;},
 beer:a=>{G.my().arena.beer=a.to;if(a.food)G.my().arena.food=a.food;},
 arena:a=>{G.my().arena.conc=+(G.my().arena.conc+a.d).toFixed(1);},
 invest:a=>{const S=G.S;const amt=+(S.cash*a.pct).toFixed(5);if(amt<=0)return 'You had nothing to invest. The coin is safe.';const w=chance(a.p||0.4);const d=w?amt*(a.up||1):-amt*(a.dn||0.7);S.cash=+(S.cash+d).toFixed(5);return w?`$NOTE mooned. You made ${G.$(d)}. Dex is insufferable.`:`$NOTE rugged. You lost ${G.$(-d)}. Dex says "it's a dip."`;},
 dump:()=>{const S=G.S,r=G.roster(S.tid).sort((a,b)=>b.sal-a.sal);const p=r[2]||r[0];if(p){p.tm='free';G.my().cash=+(G.my().cash+p.sal*0.3).toFixed(2);return `${p.n} (${G.$(p.sal)}) waived. Payroll relieved.`;}},
 newPartner:()=>{const S=G.S;if(S.contacts.find(c=>c.k==='partner'))return;S.contacts.push({k:'partner',n:pick(['Priscilla','Gwen','Teddy','Remy'])+' '+pick(['Vandermeer','Ashcroft','Delacroix']),rel:50});S.cash=+(S.cash+G.cashScale()*3).toFixed(5);G.fx({fm:10});return 'A new partner (with an unreasonable number of boats). Cash +, Family +.';},
 stake:()=>{const r=G.buyStake();return r.m;},
 heal:()=>{G.S.stress=cl(G.S.stress-12,0,100);},
 dumpStar:()=>{const p=G.roster(G.S.tid).sort((a,b)=>b.ovr-a.ovr)[0];if(!p)return;const price=+(G.val(p)*0.95).toFixed(2);p.tm=pick(G.S.teams.filter(t=>t.id!==G.S.tid)).id;G.my().cash=+(G.my().cash+price).toFixed(2);return `${p.n} traded for ${G.$(price)} of budget room. The hole on the roster is real.`;},
 raiseStar:()=>{const p=G.roster(G.S.tid).sort((a,b)=>b.ovr-a.ovr)[0];if(p){p.sal=+(p.sal*1.2).toFixed(1);}},
 tvMed:()=>{},
 summon:()=>{}
});
G.cashScale=G.cashScale;

const T=(a,b)=>[a,b];
// ===== general / coaching =====
C({id:'film',ti:'Film Room Epiphany',ic:'🎬',t:T(1,3),tr:'c',tx:'At 2 a.m. you notice {rival}\'s D-men all cheat left on the breakout. Coach {boss} trusts "feel," not film.',
 o:[['Pitch it to {boss} in the hallway',{pf:4,rp:2,lk:1,next:'filmCredit'},'He tries it. It works. He calls it "my read."'],['Slip it to {star} directly',{lk:6,rp:-2,cn:1,pf:2},'{star} scores twice and thanks "the film guy." {boss} is not amused.'],['Sell it to a rival\'s video guy',{cx:2,rp:-8,cn:-3},'Money! And a reputation for being a guy who sells things.']]});
C({id:'filmCredit',fu:1,ti:'The Credit Heist',ic:'🕵️',tx:'{boss} told the press the breakout trick was "gut instinct, honestly." Your gut would like a word.',
 o:[['Say nothing, take the long view',{ow:2,pf:-1,rp:3},'Humble. Invisible. Promotable.'],['Correct him gently on a podcast',{md:5,rp:-3,ow:-2},'The internet has your back. {boss} does not.'],['Leak the film clip to {reporter}',{md:7,rp:-6,cn:-2},'The clip goes viral: "VIDEO GUY SAVED THE SEASON." Your name is now trouble.']]});
C({id:'starOut',ti:'{star} Wants Out',ic:'🚪',tx:'{agent} calls: {star} "is exploring his options and a more Mediterranean climate." The star is 40 minutes from a meltdown.',
 o:[['Trade him now, max value',{fn:-8,lk:-4,pf:1,act:'dumpStar'},'Fans boo. Budget grows. Violins play.'],['Throw a raise at him',{lk:4,fn:3,act:'raiseStar',cx:-1},'He stays and tells reporters it was "never about money." It was about money.'],['Call the bluff',{lk:-1,next:'starBluff'},'You hang up. The agent hangs up louder.']]});
C({id:'starBluff',fu:1,ti:'He Meant It',ic:'🧳',tx:'{star} skipped practice and is "working out in Aspen," per his Chirp. The locker room is picking sides.',
 o:[['Fine him, then forgive him',{lk:-3,ow:2,fn:2},'The fine pays for the team pizza. Everyone ate. Peace.'],['Bench him for a week',{lk:-6,fn:-3,pf:2,mod:[-1.5,1]},'You win the war. The loss column wins the week.'],['Send {boss} to talk to him',{lk:3,rp:-1},'He returns. You owe {boss} a favor and a steak.']]});
C({id:'ownerNephew',ti:"Owner's Nephew",ic:'👶',t:T(3,6),tx:'{owner} wants you to draft his nephew, "a kid who skates like a lawn chair, but has charisma."',
 o:[['Draft him in round 7',{ow:8,lk:-3,pf:-2},'He wears number 69. He scores 0 goals. He sells 400 jerseys.'],['Tell the owner no',{ow:-10,pf:2,rp:2},'Principled. Soon unemployed. Be careful.'],['Make him the video intern',{ow:4,lk:-1,md:1},'He cuts 14 minutes of highlights, 13 are of himself.']]});
C({id:'practiceFight',ti:'Practice Fight',ic:'🥊',tx:'{star} and a winger fought over a playlist. Blood, then Bluetooth.',
 o:[['Suspend both for a game',{lk:-4,ow:3,fn:-2},'Order restored. Playlist: Nickelback.'],['Let them settle it',{lk:3,md:-3,st:3},'Settled. Footage leaked. 2.1M views. A winger lost a tooth, gained clout.'],['Make them room together',{lk:5,st:2},'By Friday they\'re doing a podcast. It is awful. It is perfect.']]});
C({id:'reporterDirt',ti:'Reporter Has Dirt',ic:'📸',tx:'{reporter} has a photo of you at a Waffle House at 3 a.m., in a tuxedo, with a raccoon.',
 o:[['Beg',{md:-2,cn:-1},'He publishes it anyway. Under "Local Man Befriends Raccoon."'],['Offer an exclusive',{md:5,cn:2,rp:-1},'He swaps the photo for a scoop. Everybody eats.'],['Call his editor',{md:-6,rp:-3},'The photo is now the front page.'],['Own it on Chirp',{fol:10,md:3,fn:2},'#RaccoonGate trends. You gain 400 followers and a 3-day nickname.']]});
C({id:'relocation',ti:'Relocation Threat',ic:'📦',t:T(4,6),tx:'{owner} got "a call from Quebec." The arena lease is up. He is wearing a hat that says Nordic.',
 o:[['Rally the city',{fn:8,md:3,ow:-4,st:8},'The fan-march fills the Arch. Owner is "moved." Not enough to cancel the call.'],['Fast-track a stadium deal',{ow:6,fn:-6,md:-2,act:'arena',args:{d:2}},'Taxpayers booed. Concessions revenue +$2M/yr.'],['Call the bluff',{ow:-8,fn:3,rp:2},'He stays. He remembers.']]});
C({id:'familyPlayoffs',ti:'Family vs. Playoffs',ic:'🎻',c:S=>S.week>=18,tx:'{partner}\'s family reunion is the same night as a huge game. Your kid has a recital. The recital piece is "Hot Cross Buns", with a solo.',
 o:[['Go to the recital',{fm:12,ow:-5,lk:-3,st:-6},'You cried at the solo. It was a perfect rendition. The team lost 4-1. You were fine.'],['Stay for the game',{fm:-14,ow:4,pf:2},'The team won. At home, a note: "We saved you a bun."'],['Try to do both',{st:15,fm:4,pf:-2},'You teleported. Badly. You missed the second half of each.']]});
C({id:'tvLocal',ti:'Local TV Rights',ic:'📺',tx:'The local broadcast deal is up. StreamBox wants an exclusive stream (+$14M/yr). Old-guard cable offers +$5M and keeps grandma happy.',
 o:[['Sign with StreamBox (streaming-only)',{fn:-10,md:4,ow:5,act:'tv',args:{d:14,type:'stream'},next:'streamBacklash'},'Revenue up. Grandma is not "on the app."'],['Stay on cable',{fn:4,md:1,act:'tv',args:{d:5,type:'cable'}},'Steady. Dull. Beloved.'],['Start a bidding war',{act:'tvGamble',args:{up:22,down:6}},'You told two networks the other one was winning. Both believed you. Possibly.']]});
C({id:'streamBacklash',fu:1,ti:'Streaming Backlash',ic:'📉',tx:'Season-ticket holders can\'t find the game. "Do I need the Wi-Fi for hockey?" asks a man in a Notes hat on the 6 o\'clock news.',
 o:[['Simulcast on cable for big games',{fn:5,ow:-3,act:'tv',args:{d:-3}},'Compromise: you lose $3M, the fans lose 20% of their anger.'],['Free app trial month',{fn:3,md:2},'Download numbers up. Retention? We\'ll see.'],['Hold firm: "The future is now."',{fn:-5,md:-3,ow:3},'A banner: "THE FUTURE IS NOW (BUFFERING)."']]});
C({id:'tvNational',ti:'National Rights Vote',ic:'🌎',c:S=>S.week>=12,t:T(2,6),tx:'The league\'s national TV deal is up. A sports-betting network offers a monster check for prime-time Thursday games.',
 o:[['Back the NetBox megadeal',{ow:6,fn:-3,md:5,act:'tv',args:{d:8,type:'stream'}},'Cap room up. Thursday night is now "Thirsty Thursday Puck."'],['Back the old cable consortium',{fn:3,ow:-2,act:'tv',args:{d:3}},'Safe. Your cap grows $0.75M. The league loves safe.'],['Vote against everything',{md:3,ow:-5,rp:3},'You\'re the guy who says no. Journalists love him. Owners don\'t.']]});
C({id:'europeTrip',ti:'The Europe Road Trip',ic:'✈️',t:T(1,4),tr:'f',tx:'The budget allows one trip. Stockholm\'s junior league has a kid with "unnatural hands." The KHL showcase has three monsters and a bear.',
 o:[['Stockholm',{cx:-1,st:8,pf:3,cn:1,act:'scout',args:{n:2}},'You see the kid. His English is perfect. His slapshot is a problem for goalies.'],['KHL showcase in Moscow',{cx:-2,st:10,pf:2,cn:2,act:'scout',args:{n:3}},'Good players, awful coffee, one lost passport. Ask about the bear.'],['Stay home, watch video',{pf:1,st:-3},'Efficient. Nobody ever got famous watching video. Except video guys.']]});
C({id:'visa',ti:'Visa Delay',ic:'🛂',c:S=>G.roster(S.tid).some(p=>p.arrive>0),tx:'Customs wants "a clearer photo of his stick" for {foreign}\'s paperwork. He is stuck at the airport, eating Cinnabon sadly.',
 o:[['Hire a fixer',{tc:-0.5,ow:-1,act:'visaFast'},'The fixer was named Gus. He smiled. It worked.'],['Call the local congresswoman',{cn:-1,md:-1,act:'visaFast'},'She does one favor. She names her price at a gala.'],['Wait it out',{lk:-1},'Slow. Painful. Legal.']]});
C({id:'homesick',ti:'Homesick',ic:'🏠',c:S=>G.foreign().some(p=>p.home>30),tx:'{foreign} hasn\'t spoken in four days, hung a flag over his stall and microwaves fish at 6 a.m. The room is... aware.',
 o:[['Host a team dinner',{lk:4,cx:-1,act:'home',args:{d:-25}},'Food. Warmth. A traditional toast to nothing. Good vibes.'],['Fly his family in',{tc:-0.4,lk:3,act:'home',args:{d:-45}},'His mother brings cookies and a very angry cat. Morale sky-high.'],['Ignore it',{lk:-4,act:'home',args:{d:10}},'He stews. The room stews. It smells.']]});
C({id:'language',ti:'Language Barrier',ic:'🗣️',c:S=>G.foreign().length>0,tx:'The D-pair keeps going left because {foreign} yells a word that means "right."',
 o:[['Hire a translator',{tc:-0.15,lk:3,flag:'translator'},'Translator hired. First sentence: "He says he loves it here." He did not say that.'],['Learn a few words',{md:2,lk:2,fm:-1},'Photo-op: you saying hello in a language. He says the pronunciation is "brave."'],['Hand signals',{lk:-2,fn:-1},'Penalty minutes spike. A dance of confusion.']]});
C({id:'khl',ti:'The KHL Calls',ic:'🐻',c:S=>G.foreign().some(p=>p.home>40||chance(0.25)),tx:'{foreign}\'s old club offers a tax-free villa, a Lada and, per the agent, "a bear." The KHL return risk is real.',
 o:[['Match with a raise',{tc:-2,lk:2,act:'home',args:{d:-40}},'He signs "again." The bear is a pity.'],['Let him go',{lk:-5,fn:-2,act:'khlLeave'},'He\'s gone. The visa guy is sad too.'],['Guilt trip him',{lk:-2,md:-2,act:'home',args:{d:-15}},'It works 50% of the time every time. It sort of works. Tension.']]});
C({id:'agentHoldout',ti:'Agent\'s Paper',ic:'📄',t:T(2,6),tx:'{agent}: "My guy wants 40% more or he sits. Also, my guy is {star}. Also, I am in Cabo."',
 o:[['Pay the man',{tc:-3,lk:3,act:'raiseStar'},'Cap hit. Locker room pays attention. Agent sends a gift basket.'],['Let him sit',{lk:-5,pf:-2,mod:[-1,2]},'He sat two games. Then returned. Nobody was proud.'],['Counter with a bonus clause',{lk:1,pf:2,cn:1},'The agent says it\'s "a brave counteroffer." He signs.']]});
C({id:'rivalCall',ti:'Rival GM on Line 2',ic:'☎️',tx:'{rivalgm} of {rival} says he wants to "help you out." Rival GMs never "help." Past behavior matters here.',
 o:[['Take the call',{act:'rivalDeal'},'You chat. The league is a village with spreadsheets.'],['Let it ring',{rp:1},'Voicemail. A list of insults, then a "just kidding."'],['Call back drunk',{rel:['rival',-3],md:-2,cn:1},'You laughed. He did not. History remembers.']]});
C({id:'rumorMill',ti:'The Rumor Mill',ic:'🗞️',tx:'A blog claims you traded {star} to {rival} for a goat. You did not. There is no goat. There was no deal.',
 o:[['Deny, deny, deny',{md:2,fn:1},'The blog updates: "Sources say there is a goat."'],['Lean into it',{fol:6,md:3,fn:-2},'"No comment on the goat." The goat gets a Chirp account.'],['Leak a counter-rumor',{md:-2,cn:1},'You fed another story to the beast. It ate everything.']]});
C({id:'coachFeud',ti:'Coach vs. Star',ic:'🧢',t:T(2,6),tx:'{coach} benched {star} for "a dress code violation (shorts)." {star} says it was a sock.',
 o:[['Back the coach',{lk:-6,ow:3,rp:1},'Authority intact. Star scoring drought begins.'],['Back the star',{lk:6,ow:-3,md:2},'The coach sulks. The star wears the shorts. On purpose.'],['Mediate',{lk:1,st:6,pf:1},'Nobody wins. You did your job. It was boring.']]});
C({id:'injury',ti:'Star Hurt',ic:'🩹',tx:'{star} blocked a shot with his face. The doc says 3 weeks. {star} says "I can play with a broken everything."',
 o:[['Rest him',{lk:2,fn:-1,pf:1},'Wise. Dull. Responsible. The team lost to a team named after a dairy.'],['Rush him back',{act:'rush',lk:1},'You let the legend decide.'],['Sign a veteran fill-in',{tc:-0.8,lk:-1,mod:[1,2]},'A 38-year-old shows up with his own hot tub.']]});
C({id:'mascot',ti:'Mascot Scandal',ic:'🎵',tx:'Clef, the 7-foot singing treble clef mascot, was filmed "conducting" a rowdy tailgate. In a kilt.',
 o:[['Fire Clef',{fn:-5,md:2},'Clef is now a sad treble cleftoon. Fans hold a vigil.'],['Defend Clef',{fn:6,ow:-3,md:1},'"Let Clef Live" merch sells out.'],['Public-service announcement',{md:3,fn:2,tc:-0.1},'Clef teaches fans about hydration. Awkward. Sweet.']]});
C({id:'stadium',ti:'Stadium Deal',ic:'🏟️',t:T(3,6),tx:'The mayor wants a $400M arena refresh. He says taxpayers will "barely notice." They will notice.',
 o:[['Back the deal',{ow:6,fn:-3,md:-2,act:'arena',args:{d:1.5}},'Boosters cheer, voters grumble, revenue +$1.5M/yr.'],['Demand naming rights',{ow:3,md:1,act:'arena',args:{d:3}},'Arena becomes the "BrewMax Center." Fans call it The Max. Concessions +$3M/yr.'],['Stay out of it',{ow:-2,md:2},'You\'re neutral. In St. Louis. Brave.']]});
C({id:'sponsor',ti:'Bet-O-Matic Sponsorship',ic:'🎰',t:T(3,6),tx:'A sportsbook wants its logo on the center-ice crest for $9M.',
 o:[['Take the $9M',{tc:9,fn:-5,md:-3,rp:-1},'Fans are furious about the logo. The check clears quickly.'],['Decline',{fn:3,ow:-4,md:2},'Principled. The owner takes $9M less in a bad mood.'],['Counter: "responsible gaming night"',{tc:4,md:2,fn:-1},'A compromise nobody asked for. Smaller check, smaller headache.']]});
C({id:'draftDay',ti:'Draft Day Gut Check',ic:'📋',tr:'f',t:T(1,4),tx:'Your list says "Czech phenom," the room wants "the big goalie with great hands for a goalie." Round 7: a kid your cousin saw "do a spin-o-rama."',
 o:[['Czech phenom',{pf:3,act:'scout',args:{n:2}},'Smart, safe, and smoother than your hair.'],['Big goalie',{pf:1,cn:1,act:'scout',args:{n:1}},'He\'s a big goalie. That\'s the whole report.'],['Round-7 spin-o-rama kid',{pf:-1,act:'scout',args:{n:chance(0.4)?5:0}},'Vibes. High-risk, high-reward, high-cringe.']]});
C({id:'radio',ti:'Sports Radio Day',ic:'📻',tx:'Big Lou on 590 The Drain calls you "a participation trophy in a polo." Phone lines are on fire.',
 o:[['Go on the show',{md:4,st:5,fol:4},'You held your own. Lou admitted you "have a pulse."'],['Block him on Chirp',{fol:-2,md:-1},'He talked about it for 48 minutes.'],['Send pizza to the studio',{md:2,cx:-0.2},'Lou now calls you "the pizza guy." It\'s the nicest thing he\'s said.']]});
C({id:'ultimatum',ti:'It\'s Me or the Rink',ic:'💍',c:S=>!!S.contacts.find(c=>c.k==='partner'),tx:'{partner}: "You missed three dinners. Last night I ate with the dog. The dog was kind about it."',
 o:[['Cancel the film session',{fm:10,pf:-2,ow:-1},'Dinner. Eye contact. Gelato.'],['"After the deadline, I swear"',{fm:-4,st:4},'You said "after the deadline" four times. They counted.'],['Bring them to a game',{fm:4,md:-1,fol:2},'They fell asleep on the jumbotron. It was adorable. Viral.']]});
C({id:'inlaws',ti:'In-Laws Weekend',ic:'🧀',c:S=>!!S.contacts.find(c=>c.k==='partner'),tx:'{partner}\'s parents arrive wearing Green-Bay-style cheeseheads. They have "notes" on your power play.',
 o:[['Smile and nod',{fm:5,st:6},'You survived. They will be back in March.'],['Argue hockey with Dad',{fm:-3,st:-3,md:1},'He lost the argument. You lost the dinner.'],['Hide at the office',{fm:-6,pf:2},'The cheeseheads left a note: "Nice office. Worrying priorities."']]});
C({id:'cousin',ti:'Cousin Vinny Needs a Job',ic:'🍕',tx:'Your cousin Vinny, "excellent with people," needs work. His last gig was a pyramid scheme for protein bars.',
 o:[['Hire him as equipment manager',{fm:4,lk:-2,tc:-0.1,ow:-1},'He does fine. The skates are a little too sharp.'],['Decline',{fm:-6},'Thanksgiving is going to be an experience.'],['Find him work at a rival',{fm:2,cn:1,rel:['rival',-2]},'Rival GM learns Vinny\'s protein bars. Karma.']]});
C({id:'briefcase',ti:'The Briefcase',ic:'💼',t:T(2,6),tx:'{agent} slides a briefcase across a diner table: "for your trouble." It is very heavy. It is clearly cash.',
 o:[['Take it',{cx:4,rp:-3,next:'caughtCash',cn:2},'The briefcase is yours. So is the knot in your stomach.'],['Refuse',{rp:2,cn:-2},'He frowns. He\'ll remember.'],['Report it to the league',{rp:4,md:3,ow:3,cn:-4},'League hotline: "Thank you. Are you OK?" You are the honest guy now.']]});
C({id:'caughtCash',fu:1,ti:'Caught on a Diner Camera',ic:'📹',tx:'Diner CCTV: you and the briefcase. The league asks "why this booth." Seven reporters have the footage.',
 o:[['Say it was a "sandwich budget"',{md:-10,ow:-6,rp:-8,cx:-2},'No one believes you. The sandwich budget is now a meme.'],['Come clean + donate it',{md:-3,ow:-2,rp:-3,cx:-3,leg:2},'Charity wins. Reputation takes a hit, not a mortal one.'],['Blame {agent}',{md:-6,rp:-9,cn:-6},'He retaliates by showing the receipts. You now owe a debt.']]});
C({id:'memo',ti:'Leaked Memo',ic:'📄',tx:'An internal memo calling the second line "a Zamboni with legs" leaked. It is signed "Management." It is not you. It is probably you.',
 o:[['Blame the intern',{lk:-4,rp:-4,md:1},'The intern is now a folk hero.'],['Own it',{lk:-2,md:3,rp:3},'Honest. The second line pays you back with hustle.'],['Order an investigation',{st:5,ow:2,lk:-1},'Forms. Hearings. A forensic linguist. It was the owner.']]});
C({id:'banner',ti:'Fan Banner',ic:'🪧',c:S=>S.m.fans<50,tx:'A banner in section 118 reads "SAVE US FROM {name}." The font is excellent.',
 o:[['Meet the fans at a tailgate',{fn:6,md:2,st:6,cx:-0.5},'Beer, brats, awkward hugs. You\'re "kind of ok."'],['Mock them on Chirp',{fn:-4,fol:8,md:-1},'You get 900 new followers. All hostile.'],['Ignore it',{fn:-2,st:2},'The banner is now in the Hall of Pettiness.']]});
C({id:'ownerText',ti:'Owner Text, 2 a.m.',ic:'📱',t:T(2,6),tx:'{owner}: "Why are we losing? Reply in 4 minutes." It is 2:03 a.m. and you were asleep in a hat.',
 o:[['Reply with a 400-word reasoned note',{ow:4,st:5},'Professional. Chilling. He replies "ok."'],['"We\'ll turn it around"',{ow:-1},'He replies "K."'],['Ignore until morning',{ow:-4,st:-2},'He texts "?"s at 2:08, 2:10 and 2:11. You wake up to ??']]});
C({id:'beer',ti:'Beer Price War',ic:'🍺',t:T(2,6),tx:'$9 beers, a fan petition, and a rumor that the vendor waters it down. The owner calls beer "the other ticket."',
 o:[['Cut to $7 a cup',{fn:6,md:1,act:'beer',args:{to:7},ow:-1},'Fans cheer. Concessions revenue dips, attendance climbs.'],['Raise to $11',{fn:-6,ow:3,act:'beer',args:{to:11}},'Revenue up. A fan named Gary vomits in protest.'],['Craft-beer local deal',{fn:3,md:2,tc:-0.3,act:'beer',args:{to:9,food:1.05}},'Local brewery, local pride. $1 cheaper than the hype.']]});
C({id:'throwback',ti:'Throwback Jersey Night',ic:'👕',tx:'Marketing wants a neon-retro jersey. The old guard says "blue and gold only". The designer says "vibes."',
 o:[['Neon retro',{fn:3,md:-2,tc:0.4},'Sold out. Everyone looks like a highlighter. Or a sunset.'],['Classic gold on blue',{fn:5,tc:0.2},'Sold out the vintage. Grandpa cried a happy tear.'],['Let fans vote',{fn:4,md:2,st:3},'The vote was hijacked. The winner: "Giant Treble Clef."']]});
C({id:'crypto',ti:'Dex\'s Crypto Tip',ic:'🪙',tx:'{friend} grabs your sleeve: "$NOTE coin. Can\'t lose. My cousin is in the room where it happens."',
 o:[['Put in 20% of your cash',{act:'invest',args:{pct:0.2,p:0.4,up:1.2,dn:0.7}},'You tapped "buy" and closed your eyes.'],['Put in a little (5%)',{act:'invest',args:{pct:0.05,p:0.45,up:1,dn:0.6}},'A small bet. A small story.'],['Pass',{st:-2,fm:2},'You bought a savings bond. Dex is "disappointed in your lack of vision."']]});
C({id:'hazing',ti:'Rookie Hazing',ic:'🎻',tx:'Veterans made a rookie carry the Clef mascot\'s costume head through the airport. In a trench coat. TSA is involved.',
 o:[['Laugh and let it go',{lk:4,md:-3,ow:-1},'Tradition. And a photo for the group chat.'],['Make an example',{lk:-5,ow:3,md:2},'The room sulks; the owner is delighted.'],['Make rookies do a skit',{lk:2,md:3,fn:2},'The team skit gets 1.2M views.']]});
C({id:'goalie',ti:'Goalie Has the Yips',ic:'🥅',tx:'Your starter gave up a goal from center ice. Then another from a dream. He says it is "the pad squeaking."',
 o:[['Sports psychologist',{tc:-0.2,lk:2,st:2,mod:[1,3]},'Dr. Wells says "visualize the puck as a gentle bagel."'],['Trade him cheaply',{lk:-3,fn:-1,tc:2},'Out the door. The backup is... fine.'],['Bench him, let him think',{lk:-2,mod:[-1,2]},'He thinks. He looks at the net. He thinks again.']]});
C({id:'phenom',ti:'Rookie Phenom Wants Paper',ic:'⚡',tx:'A 19-year-old rookie who has played 6 games wants a long-term deal. His agent wears a gold watch on each wrist.',
 o:[['Lock him up long term',{tc:-2,lk:3,pf:2,act:'raiseStar'},'Bold. He\'s legitimately good. For now.'],['Bridge deal',{lk:-1,pf:1},'Reasonable. He will remember this when he turns 24.'],['Trade him high',{tc:4,fn:-6,lk:-3,md:-2},'Fans hate you. The haul looks great on paper. Fans hate paper.']]});
C({id:'deadline',ti:'TRADE DEADLINE PANIC',ic:'⏰',tx:'It\'s deadline week. {rivalgm} texts: "last call." Your roster is a 4 out of 10. Your owner is a 2 out of 10.',
 o:[['Go all in (spend + rent)',{tc:-5,ow:3,mod:[2,8],st:8},'Rentals arrive. It is a dangerous speculation.'],['Sell and rebuild',{tc:6,fn:-5,md:-2,mod:[-2,8],ow:-2},'You\'re on the 4-year plan. In hockey that\'s 3 years too many.'],['Stand pat',{ow:-2,fn:-2},'No move is a move. Fans disagree.']]});
C({id:'capCrunch',ti:'Cap Crunch',ic:'🗜️',c:S=>G.payroll(S.tid)>G.cap()-3,tx:'Payroll {pay}. The cap says "no" in a loud voice.',
 o:[['Waive a veteran',{lk:-4,act:'dump',tc:0},'Out goes salary. In goes a dread sense of regret.'],['Beg the league for a loophole',{rp:-2,md:-1,act:'tv',args:{d:0}},'The league says "you can\'t," then "okay, 2 weeks."'],['Go cheap on depth',{lk:-2,mod:[-1,3]},'Depth is the roster\'s mood. The mood is cheap.']]});
C({id:'partnerMeddle',ti:'Board Meddling',ic:'🏛️',t:T(3,6),tx:'Minority partner {ptn} ({pers}) wants a say in "just the third-line center." Everyone says they want to be a hands-off investor. Until they aren\'t.',
 o:[['Humor him',{ow:3,lk:-2,pf:-1},'He picks a center based on a quote from his tailor.'],['Show him the books',{ow:1,md:1,st:3},'He nods at a chart. He is calm. For a week.'],['Cut him off',{ow:-6,rp:2},'The board is in a mood. A minority revolt is a possible future...']]});
C({id:'oldChirp',ti:'Old Chirp Resurfaces',ic:'🪦',tx:'Your 2014 hot take surfaces: "hockey is just soccer on a sheet of rage." 11,000 reposts.',
 o:[['Delete and pretend',{md:-3,fol:-2},'Screenshots live forever. So does shame.'],['Apologize with humor',{md:3,fn:2,fol:4},'"I was 10 years younger and 40% dumber." Redemption.'],['Double down',{md:-4,fn:-3,fol:10},'Controversy! Followers! Regret!']]});
C({id:'wonderKid',ti:'Wonder Kid',ic:'🧒',c:S=>S.tags.includes('wonder')&&G.tier()>=3,tx:'A reporter asks if you\'re "old enough to rent a car." You are, narrowly. The room smirks.',
 o:[['Roast him back',{md:5,lk:2,fol:5},'You win the room. For about a week.'],['Dodge with stats',{pf:2,md:1,lk:-1},'You recite a metric. Nobody notices.'],['Take it on the chin',{lk:-3,st:4,rp:1},'Humbler. Vets are unconvinced.']]});
C({id:'oldMan',ti:'Chest Twinge',ic:'🫀',c:S=>S.age>=55,tx:'A pinch in your chest at the all-hands. You tell everyone it\'s "the coffee." Your age is "a number." It is a number: {age}.',
 o:[['See the doctor',{cx:-0.5,st:-5,fm:3,act:'heal'},'It\'s fine. Stop eating gas-station chili.'],['Walk it off',{st:6,next:'healthER'},'It is not the coffee.'],['Blame the coffee',{md:1},'It was the coffee. This time.']]});
C({id:'healthER',fu:1,ti:'ER Visit',ic:'🚑',tx:'Two days in a hospital bed with a heart monitor and a Notes pennant. You are fine. You are also 3 months from a retirement party.',
 o:[['Cut your hours',{ow:-4,fm:8,st:-25,pf:-3},'Your partner nearly hugs your bones.'],['Back to work (carefully)',{pf:1,st:10,fm:-4},'Doctor stares at you. Then at your calendar. Then sighs.'],['Hold a press conference (from bed)',{md:6,fn:4,st:3},'"The Boss in a gown." Fans send soup.']]});
C({id:'captainCoup',ti:'Captain\'s Coup',ic:'🪖',c:S=>S.m.locker<42,tx:'The captain and four alternates request a meeting. They brought snacks. This is serious.',
 o:[['Listen. Really listen',{lk:8,pf:2,st:5},'They get heard. The temperature drops 40°.'],['Pull rank',{lk:-6,ow:2},'The snacks go cold, then so do the sticks.'],['Promise changes (don\'t mean it)',{lk:3,rp:-4},'It works. Right up until it doesn\'t.']]});
C({id:'mystery',ti:'The Mystery Kid',ic:'🧊',tr:'f',t:T(1,3),tx:'A 17-year-old in Saskatoon scored 5 on a frozen pond. His dad is a dentist. He is "kind of ahead of his body."',
 o:[['Draft rights now, no discussion',{cx:-0.5,pf:3,act:'scout',args:{n:3}},'Rights secured. His dad sends you a free cleaning.'],['Watch him 3 more times',{pf:1,st:5,act:'scout',args:{n:2}},'He\'s legit. His dad sends you a free cleaning.'],['Tell {boss} and let him decide',{rp:2,cn:1},'{boss} says "good eye." You\'re a minor legend.']]});
C({id:'owlRed',ti:'The Owner\'s New Wife',ic:'🧣',t:T(3,6),tx:'{owner}\'s new spouse suggests the team go "all-red-and-white for the freshness." Blue-gold is "so 1967."',
 o:[['Smile and nod',{ow:3,fn:-4},'It\'s a "suggestion." Fans remember.'],['Show her a poll',{ow:-2,fn:3,md:1},'The poll said "keep the blue." She laughs at the poll.'],['Pitch a "retro-redesign" with gold trim',{ow:4,fn:1,tc:0.2},'A gold-trim alternate jersey! A diplomatic masterpiece.']]});
C({id:'presser',ti:'Presser Minefield',ic:'🎤',tx:'Post-loss presser. First question: "Do you have any idea what you\'re doing?" Second question: "Same question, but louder."',
 o:[['Defiant: "Yes."',{md:2,lk:2,ow:-1,st:3},'The room likes spine. Reporters write "bold."'],['Humble: "We\'re working on it."',{md:-1,ow:2,fn:-1},'Safe. A little limp.'],['Deflect with a joke',{md:3,fn:2,st:-3},'It worked. Next question is about your hair.']]});
C({id:'ahlOffer',ti:'The AHL Opening',ic:'🧊',tr:'c',t:T(2,2),c:S=>S.role==='asstCoach',tx:'The AHL affiliate (the Springfield Pretzels) needs a bench boss. A winning record there is the best ticket to head-coach consideration. Risky: it\'s a pay-cut and a bus.',
 o:[['Take the AHL job',{flag:'ahlOffer',act:'goAhl',pf:1},'You are the head coach of the Pretzels. Bring snacks for the bus.'],['Stay as assistant',{rp:1},'Safe. Safe is boring. Safe is also employed.']]});
C({id:'heir1',ti:'The Zamboni Joyride',ic:'🚜',ro:['heir'],c:S=>S.age<18,tx:'You are {age}. Dad (the owner) lets you "supervise" the Zamboni. You supervise it into the Plexiglas. A little.',
 o:[['Confess immediately',{ow:5,fm:4,md:-1},'Dad: "Honest. Dumb. But honest." Grounded for a week.'],['Blame the Zamboni driver',{ow:-6,lk:-3,fm:-3},'Gary the driver was loved. He now cooks in the cafeteria.'],['Pitch it as "arena innovation"',{md:3,ow:2,fn:2},'Dad is convinced. A Zamboni ride-along sells 1,200 seats.']]});
C({id:'heir2',ti:'Take Your Kid to Work',ic:'🏒',ro:['heir'],c:S=>S.age<22,tx:'The front office has "Take Your Heir to Work Day." The GM gives you a legal pad and pretends you\'re important.',
 o:[['Ask real questions',{pf:3,rp:3,lk:-1},'The GM is impressed. And suspicious.'],['Sit in the owner\'s chair',{ow:-3,md:2,fm:2},'You got a photo. The chair squeaked on cue.'],['Play on the Franchise Madden PC',{pf:-2,cn:2,fm:3},'You lost to an intern.']]});
C({id:'heir3',ti:'Dad\'s Dinner Party',ic:'🥩',ro:['heir'],tx:'Dad invites a billionaire and a senator to dinner. They talk about you in the third person. You are at the table.',
 o:[['Charm them',{cn:4,md:2,rp:2},'You say three smart things and a joke. They pass.'],['Stay quiet and eat',{ow:1,st:-2},'The steak was excellent. You are mysterious.'],['Pitch a business idea',{cn:2,cx:1,rp:-1,md:1},'A senator says "intriguing." This means no.']]});
C({id:'heir4',ti:'Summer Intern',ic:'🧢',ro:['heir'],c:S=>S.age>=15&&S.age<22,tx:'Dad puts you in video, "to learn the business from the bottom." The bottom includes cleaning the film room microwave.',
 o:[['Do it right',{pf:4,rp:3,lk:2},'You become "the heir who also works." A rare species.'],['Delegate to a real intern',{pf:-3,rp:-3,lk:-2},'He asks for your paycheck. Hard to argue.'],['Learn the film software',{pf:3,cn:2,rp:1},'You\'re terrifyingly good at it.']]});
C({id:'investors',ti:'Investor Group Calling',ic:'📈',t:T(4,6),tx:'A hedge fund wants 20% of the {team} and a board seat. A rich uncle says he\'ll join "if you put skin in the game."',
 o:[['Buy a 0.1% slice yourself',{act:'stake',ow:2},'Skin in the game. Your first slice.'],['Pitch a minority partner',{ow:3,tc:6,md:-1},'The partner brings $6M and a lot of opinions.'],['Pass',{ow:-1},'The fund buys a rival instead.']]});
C({id:'heiress',ti:'The Gala Admirer',ic:'🥂',c:S=>!S.contacts.find(c=>c.k==='partner'),tx:'A very wealthy admirer laughs at your joke. The joke was not good. Her laughter was an investment.',
 o:[['Take her to dinner',{fm:4,act:'newPartner'},'It lands. You will not, as a rule, discuss how many boats.'],['Stay professional',{rp:1,st:2},'You went home and watched film.']]});
C({id:'firstWord',ti:'First Word',ic:'👶',c:S=>S.age>=24&&S.age<50&&!!S.contacts.find(c=>c.k==='partner'),tx:'The baby\'s first word is "offside." Not "dada." Not "mama." OFFSIDE.',
 o:[['Film it. Post it.',{fm:3,fol:8,md:2},'4M views. The baby has a sponsor deal.'],['Keep it private',{fm:6,st:-6},'A private joy. Chef\'s kiss.'],['Hire a lawyer for "likeness rights"',{fm:-3,cx:-0.5,md:-1},'The lawyer is 10x as excited as you.']]});
C({id:'powerPlay',ti:'The Power-Play Philosophy',ic:'📐',t:T(2,4),tx:'{coach} wants the "umbrella" power play. You\'ve got video that says the "overload" works better. He\'s old school. He is also the boss.',
 o:[['Quietly show him the numbers',{pf:3,rp:2,lk:1},'He tries the overload. It works. He calls it "an old trick."'],['Run the overload in practice',{lk:3,rp:-4,pf:2},'The coach finds out. Not great.'],['Keep quiet',{pf:-1},'The umbrella sort of works. It\'s fine.']]});
C({id:'sleepover',ti:'Road Trip Chaos',ic:'🚌',tx:'The team bus broke down in Wyoming. Players are playing cards. A rookie is writing songs. The GM (you?) is eating gas-station sushi.',
 o:[['Bond with the room',{lk:5,st:-3,fm:-1},'You learn who owes who money. And a guy has a harmonica.'],['Call a helicopter',{tc:-0.4,md:2,lk:-1},'The helicopter is faster. The team looks ridiculous.'],['Walk it off, together',{lk:3,st:4},'Nobody walks. Everyone complains. Cohesion up.']]});
C({id:'blog',ti:'Anonymous Source',ic:'🕳️',t:T(2,6),tx:'Somebody inside leaks your trade list to a blog. Eight names. One is your own cousin Vinny.',
 o:[['Find the leaker (polygraph)',{lk:-4,ow:2,st:6},'The leaker is the intern. Again. He\'s in a Toronto bar now.'],['Pretend it\'s a plan',{md:2,lk:-2},'You say "We\'re ahead of the curve." Nobody believes you.'],['Leak a decoy list',{md:1,rp:-1,cn:1},'The decoy list is gloriously dumb. Rival GMs spend a day on it.']]});
C({id:'charity',ti:'Charity Gala',ic:'🎗️',tx:'The Notes\' children\'s hospital gala needs a "celebrity auction item." The only volunteers are you and a rubber duck.',
 o:[['Auction a day as GM-for-a-day',{fn:4,md:4,leg:1,st:3},'A banker pays $14,000. He drafts a mascot. Nice.'],['Donate cash',{cx:-1,fn:2,md:2,leg:2},'Quiet kindness. Fans notice.'],['Skip it',{md:-2,fn:-2},'The duck sold for $900.']]});
C({id:'bigGame',ti:'Rivalry Game',ic:'⚔️',c:S=>S.week>6,tx:'It\'s Chicago week. The building is rowdy. Fans want your head or a win, preferably both. A heckler is wearing a hat shaped like a deep-dish pizza.',
 o:[['Fire up the room',{lk:3,fn:4,st:5,mod:[1,1]},'You gave a speech. The team threw a stick. It broke. Good omen.'],['Stay calm, trust process',{lk:1,pf:2},'Calm is a superpower. Or a nap.'],['Tweet trash talk',{fn:5,md:-2,fol:6,rel:['rand',-2]},'You said what everybody was thinking. Oops.']]});
C({id:'burnoutHint',ti:'The 4 A.M. Whiteboard',ic:'🧠',c:S=>S.stress>60,tx:'You\'ve been drawing the same breakout for 3 hours. The marker is dry. So are you.',
 o:[['Sleep. Actually sleep.',{st:-18,pf:-1,en:20},'You wake up and the answer is obvious. You were wrong all night.'],['Coffee. More coffee.',{st:6,pf:2},'The marker is wet again. You are a legend and a hazard.'],['Call {friend}',{st:-10,fm:2},'You drink a beer, go home, nap on a couch. Not bad.']]});
C({id:'sixthSense',ti:'Scouting Report Trust Fall',ic:'🔍',tr:'f',t:T(1,3),tx:'Your top prospect scores a "7 out of 10" across the board. He also fell asleep in the interview. He asked if "hockey was free."',
 o:[['Trust the numbers',{pf:2,act:'scout',args:{n:1}},'Analytics approve. Nobody tells the prospect.'],['Trust your eyes',{pf:1,act:'scout',args:{n:2},st:3},'You saw something. It was a headband.'],['Do another interview',{st:4,pf:3,act:'scout',args:{n:2}},'He passed. He also asked who you were.']]});
C({id:'coachPress',ti:'Coach Is on Thin Ice',ic:'🧊',tr:'c',t:T(1,2),c:S=>G.pct(G.my())<0.42&&S.week>9,tx:'The losing streak has {coach} on the hot seat. Rumors: the GM wants a fresh voice. Ahem, your voice.',
 o:[['Back {coach} publicly',{lk:4,rp:2,ow:-2},'Loyalty. It might cost you. It might earn you everything.'],['Quietly pitch yourself to the GM',{rp:-3,cn:2,ow:2,flag:'interimPitch'},'You are on the list for an interim job. {coach} will find out by Tuesday.'],['Stay out of it',{rp:0,st:-3},'Boring. Safe. Calm.']]});
C({id:'veteranRetire',ti:'The Old Captain\'s Last Ride',ic:'👴',tx:'The 38-year-old captain says he might retire. "Or not. Depends on the hip. And the weather. And whether you pay me."',
 o:[['One-year deal, small bump',{lk:4,tc:-0.8,fn:2},'The Old Man comes back with a sticker: "ONE MORE."'],['Offer a coaching role',{lk:2,pf:1,fm:1},'He retires, coaches the kids, grows a beard.'],['Let him walk',{lk:-5,fn:-3,md:-1},'The room needed him. Fans needed him. It was a Tuesday.']]});
C({id:'unionStrike',ti:'Players\' Association Visit',ic:'🧾',t:T(3,6),tx:'The Players\' Association asks you to "voice support" for a minimum-salary hike. The owner emails: "DO NOT."',
 o:[['Voice support (quietly)',{lk:5,ow:-5,rp:1},'The room loves it. The owner emails back "?????"'],['Side with the owner',{lk:-5,ow:5},'You did the owner thing. It\'s legal and mildly gross.'],['Sit it out',{md:1},'Neutrality. The fence is quite comfortable.']]});

G.pickWeights=c=>typeof c.w==='function'?c.w(G.S):(c.w||1);
G.bossName=()=>{const S=G.S,t=G.my(),b=G.ROLES[S.role].boss;return {coach:t.coach,gm:t.gm,pres:t.pres,owner:t.own,scoutdir:t.sd,board:t.own}[b]||t.gm;};
G.syncStaff=()=>{const S=G.S,t=G.my();const m={headCoach:'coach',gm:'gm',president:'pres',agm:'agm',dirScout:'sd'};
  ['coach','gm','pres','agm','sd'].forEach(k=>{if(t[k]===S.name&&m[S.role]!==k)t[k]=G.name('CAN');});if(m[S.role])t[m[S.role]]=S.name;if(S.role==='owner')t.own=S.name;};
G.mkCtx=()=>{
  const S=G.S,t=G.my(),r=G.roster(S.tid).sort((a,b)=>b.ovr-a.ovr),rv=pick(S.teams.filter(x=>x.id!==S.tid)),fo=G.foreign()[0]||G.roster(S.tid).find(p=>p.nat!=='CAN'&&p.nat!=='USA')||r[0];
  const ptn=t.ct.partners[0];
  return {boss:G.bossName(),team:t.nick,city:t.city,star:r[0]?r[0].n:'Your star',star2:r[1]?r[1].n:'a winger',owner:t.own,gm:t.gm,coach:t.coach,pres:t.pres,rival:rv.city,rivalgm:rv.gm,rid:rv.id,
   partner:(S.contacts.find(c=>c.k==='partner')||{n:'your partner'}).n,friend:S.ppl.friend,reporter:S.ppl.reporter,agent:S.ppl.agent,foreign:fo?fo.n:'a Swede',nat:fo?fo.nat:'',age:S.age,name:S.name,pay:G.$(G.payroll(S.tid)),ptn:ptn.n,pers:ptn.pers};
};
G.fill=(s,ctx)=>(s||'').replace(/\{(\w+)\}/g,(m,k)=>ctx&&ctx[k]!=null?ctx[k]:m);
G.getCard=q=>q.dyn||D.find(c=>c.id===q.id);
G.eligible=c=>{const S=G.S,tier=G.tier();if(c.fu||S.ss.seen[c.id])return false;const t=c.t||[1,6];if(tier<t[0]||tier>t[1])return false;if(c.tr&&G.ROLES[S.role].tr!==c.tr)return false;if(c.ro&&!c.ro.includes(S.role))return false;if(c.c&&!c.c(S))return false;return true;};
G.draw=(id)=>{
  const S=G.S;let c=id?D.find(x=>x.id===id):null;
  if(!c){const el=D.filter(G.eligible);if(!el.length)return null;const tot=el.reduce((a,x)=>a+G.pickWeights(x)*(S.role==='heir'&&x.ro?3:1),0);let r=rnd()*tot;for(const x of el){r-=G.pickWeights(x)*(S.role==='heir'&&x.ro?3:1);if(r<=0){c=x;break;}}c=c||el[0];}
  S.ss.seen[c.id]=1;S.cardCtx=G.mkCtx();G.queueCard(c.id,S.cardCtx);return c;};
G.pollCards=p=>{const S=G.S;const sc=S.sched&&S.sched[S.week];if(sc&&!S.ss.seen[sc]&&S.phase==='reg')G.draw(sc);
  if(chance(p))G.draw();if(S.phase==='reg'&&chance(0.22))G.draw();};
G.choose=(q,i)=>{
  const S=G.S,c=G.getCard(q),o=c.o[i];G.resetD();S.cardCtx=q.ctx;
  const ar=G.fx(o[1],q.ctx);
  G.say('card',{});
  return {res:G.fill(o[2],q.ctx)+(ar?' '+ar:'')};
};
Object.assign(A,{goAhl:()=>{const S=G.S;S.role='ahlCoach';S.ss.ahl={w:0,l:0};G.syncStaff();return 'You are now the Head Coach of the AHL Pretzels.';}});
})(window.G=window.G||{});
