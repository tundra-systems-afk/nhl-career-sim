/* Franchise Ladder v2 — data tables (all people/companies fictional). */
(function(G){
'use strict';
G.VER='2.0';
// Real-city color palettes (colors only; no logos). [primary, secondary]
G.TC={STL:['#0a3d9c','#fcb514'],SEA:['#0d3b4f','#99d9d9'],VAN:['#00205b','#00a35a'],CGY:['#c8102e','#f1be48'],EDM:['#0b2a5c','#ff4c00'],WPG:['#0d2a5c','#ac162c'],MIN:['#154734','#d6a419'],CHI:['#cf0a2c','#e8e8e8'],
 DAL:['#006847','#b0b7bb'],DEN:['#6f263d','#3a7cc0'],NSH:['#c99317','#0b2a5c'],LVG:['#8a7444','#b4975a'],PHX:['#8c2633','#e2d6b5'],SJS:['#006d75','#ea7200'],LAP:['#333333','#a2aaad'],ANA:['#c75b26','#b9975b'],
 BOS:['#3a3a3a','#ffb81c'],NYS:['#0038a8','#ce1126'],BKN:['#00539b','#f47d30'],NJP:['#ce1126','#e8e8e8'],PHL:['#e0570a','#e8e8e8'],PIT:['#2b2b2b','#fcb514'],WSH:['#c8102e','#3a5ba0'],CAR:['#ce1126','#a2aaad'],
 TPA:['#0a3a8c','#e8e8e8'],MIA:['#0d2a5c','#c8102e'],DET:['#ce1126','#e8e8e8'],CBJ:['#0d3a6e','#ce1126'],BUF:['#003087','#ffb81c'],TOR:['#0b3a8c','#e8e8e8'],OTT:['#c52032','#c2912c'],MTL:['#af1e2d','#3a4aa0']};
G.REGS={OHL:{n:'OHL · Ontario juniors',nat:['CAN','CAN','USA'],w:4},WHL:{n:'WHL · Western juniors',nat:['CAN','CAN','USA'],w:4},QMJHL:{n:'QMJHL · Quebec juniors',nat:['CAN'],w:3},
 USHL:{n:'USHL · US juniors',nat:['USA'],w:3},NCAA:{n:'NCAA college',nat:['USA','CAN'],w:3},SHL:{n:'Sweden · SHL/J20',nat:['SWE'],w:2},Liiga:{n:'Finland · Liiga',nat:['FIN'],w:2},
 KHL:{n:'Russia · KHL/MHL',nat:['RUS'],w:2},CZE:{n:'Czechia / Slovakia',nat:['CZE','SVK'],w:2}};
// [label, minWeeks, maxWeeks, weight]
G.INJ=[['upper-body',1,2,40],['lower-body',1,4,30],['concussion',2,6,10],['broken hand',4,6,8],['high-ankle sprain',3,6,6],['shoulder surgery',10,18,4],['torn ACL',22,30,2]];
G.TENDS=['cheats weak-side on breakouts','D-men pinch on every rim','goalie drops early on low shots','PK collapses below the dots','4th line ices it under pressure','top pair can\'t handle a heavy forecheck'];
G.CONC=[{id:'crest',n:'Crestline Hospitality',share:0.62,food:0.85,d:'Big revenue share, sad nachos.'},{id:'lark',n:'Larkspur Foods',share:0.55,food:1.0,d:'Balanced. Nobody complains, nobody brags.'},{id:'rizzo',n:"Mama Rizzo's (local favorite)",share:0.45,food:1.25,d:'Fans love it. Margins are thin.'}];
G.UPG={board:{n:'Center-hung 4K scoreboard',c:22,d:'+$3M/yr sponsors, small fan bump'},club:{n:'Premium club seats',c:38,d:'+6% gate revenue'},food:{n:'Concourse food hall',c:16,d:'+concessions, +fans'},seats:{n:'Add 800 seats',c:55,d:'+800 capacity'}};
G.JOBS=['ER nurse','lawyer','bartender','teacher','software dev','realtor','sports reporter','firefighter','ER doctor','pilot','barista','artist','accountant','vet tech','chef','physical therapist','DJ','dental hygienist'];
G.TRAITS=['Hockey superfan','Hates hockey','Jealous type','Free spirit','Career-driven','Homebody','Adventurous','Night owl','Family-first','Funny'];
G.FNAMES=['Avery','Jordan','Casey','Riley','Sam','Morgan','Taylor','Jamie','Alex','Quinn','Harper','Sydney','Kendall','Drew','Logan','Reese','Rowan','Emerson','Blake','Skylar','Dakota','Peyton','Cameron','Jess'];
G.LNAMES=['Hale','Park','Reyes','Boone','Calder','Ng','Ortiz','Fitzgerald','Moreau','Kowalski','Santos','Becker','Lindgren','O\'Hara','Vance','Delgado','Pruitt','Abbott'];
G.INVTYPES=['tech founder','private-equity guy','car-dealership magnate','pension fund','oil heiress','crypto guy (verified, somehow)','local bank chair','retired goalie'];
G.KIDN=['Mason','Ava','Liam','Nora','Owen','Ellie','Jack','Lucy','Finn','Maya','Leo','Ruby'];
})(window.G=window.G||{});
