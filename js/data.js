/* NHL Career Sim — data & helpers. Everything fictional. */
(function(G){
'use strict';
G.rs=1;
G.rnd=()=>{G.rs=(G.rs+0x6D2B79F5)|0;let t=Math.imul(G.rs^G.rs>>>15,1|G.rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
G.ri=(a,b)=>Math.floor(G.rnd()*(b-a+1))+a;
G.pick=a=>a[Math.floor(G.rnd()*a.length)];
G.cl=(v,a,b)=>Math.max(a,Math.min(b,v));
G.chance=p=>G.rnd()<p;
G.shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(G.rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
G.gauss=()=>{let u=0;for(let i=0;i<4;i++)u+=G.rnd();return(u-2)*1.73;};
/* God Mode edits state; it does not grant role powers unless the sandbox switch (godAuth) is on */
G.godPow=()=>!!(G.S&&G.S.god&&G.S.godAuth);
/* money: internal unit is $M. Compact, correct at any size: $950, $1.2K, $3.4M, $540M, $61.5B, $61.5T, $1.2Qa */
G.$=m=>{m=+m;if(!isFinite(m))return '$0';const a=Math.abs(m),s=m<0?'-':'';
  const big=(v,u)=>{let t=v.toFixed(1);return s+'$'+t+u;};
  if(a>=1e9)return big(a/1e9,'Qa');
  if(a>=1e6){const v=a/1e6;return v.toFixed(1)==='1000.0'?big(v/1000,'Qa'):big(v,'T');}
  if(a>=1000){const v=a/1000;return v.toFixed(1)==='1000.0'?big(v/1000,'T'):big(v,'B');}
  if(a>=100){const r=Math.round(a);return r>=1000?big(a/1000,'B'):s+'$'+r+'M';}
  if(a>=1){const t=a.toFixed(1);return t==='100.0'?s+'$100M':s+'$'+t+'M';}
  if(a>=0.00995){const k=Math.round(a*1000);return k>=1000?s+'$1.0M':s+'$'+k+'K';}
  if(a>=0.001){return s+'$'+(a*1000).toFixed(1).replace(/\.0$/,'')+'K';}
  if(a>=0.000005)return s+'$'+(Math.round(a*1e5)*10);return '$0';};
/* parse typed money to $M. Bare numbers are DOLLARS. Accepts 65000000000, 65,000,000,000, $65B, 65b, 65 billion, 65bn, 1.5T, 500M, 250k */
G.parseMoney=str=>{if(str==null)return NaN;let t=String(str).trim().toLowerCase().replace(/[$,_\s]+/g,'');if(!t)return NaN;
  const m=t.match(/^(-?\d*\.?\d+)(thousand|k|million|mil|mm|m|billion|bil|bn|b|trillion|tn|t|quadrillion|qa|q)?$/);if(!m)return NaN;
  const v=parseFloat(m[1]);const u=m[2]||'';const mult=!u?1:/^(thousand|k)$/.test(u)?1e3:/^(million|mil|mm|m)$/.test(u)?1e6:/^(billion|bil|bn|b)$/.test(u)?1e9:/^(trillion|tn|t)$/.test(u)?1e12:1e15;
  return v*mult/1e6;};

// [city, nickname, abbr, color, conf(0 E / 1 W), market 1-3]
G.TEAMS=[
['St. Louis','Notes','STL','#1d4fd8',1,2],['Seattle','Foghorns','SEA','#2c8c99',1,2],['Vancouver','Orcas','VAN','#0c6e8a',1,2],['Calgary','Chinooks','CGY','#d1493f',1,1],
['Edmonton','Ice Wolves','EDM','#e8742a',1,1],['Winnipeg','Prairie Fire','WPG','#9b2335',1,1],['Minnesota','Loons','MIN','#2e7d5b',1,2],['Chicago','Gusts','CHI','#b3202a',1,3],
['Dallas','Rattlers','DAL','#3b8a3b',1,3],['Denver','Altitude','DEN','#7b3f9e',1,2],['Nashville','Twang','NSH','#d6a419',1,2],['Las Vegas','Jackpots','LVG','#a68b3c',1,2],
['Phoenix','Scorch','PHX','#c4552d',1,2],['San Jose','Riptide','SJS','#177e89',1,2],['Los Angeles','Palms','LAP','#6b5ca5',1,3],['Anaheim','Mirage','ANA','#e07a5f',1,2],
['Boston','Harbormen','BOS','#8d6e1f',0,3],['New York','Skyscrapers','NYS','#2a6fdb',0,3],['Brooklyn','Brownstones','BKN','#7a4b2a',0,3],['New Jersey','Pine Barons','NJP','#b5282e',0,2],
['Philadelphia','Liberty Bells','PHL','#e0701c',0,3],['Pittsburgh','Ironmen','PIT','#c9a227',0,2],['Washington','Filibusters','WSH','#b02a37',0,3],['Carolina','Gale','CAR','#c1272d',0,2],
['Tampa','Stormchasers','TPA','#2e5eaa',0,2],['Miami','Manatees','MIA','#14a3a3',0,2],['Detroit','Motors','DET','#c8102e',0,2],['Columbus','Rivets','CBJ','#1b4b86',0,1],
['Buffalo','Wingers','BUF','#2858a8',0,1],['Toronto','Beavers','TOR','#2d6bd0',0,3],['Ottawa','Rideau','OTT','#b0252b',0,1],['Montreal','Voyageurs','MTL','#c01f2f',0,3]];
G.LEAGUE='North American Puck League';G.LG='NAPL';

G.ROLES={
heir:{t:"Owner's Kid",tier:1,tr:'f',pay:0.02,next:'agm',boss:'owner'},
videoCoach:{t:'Video Coach',tier:1,tr:'c',pay:0.075,next:'asstCoach',boss:'coach'},
scout:{t:'Junior Scout',tier:1,tr:'f',pay:0.07,next:'dirScout',boss:'scoutdir'},
asstCoach:{t:'Assistant Coach',tier:2,tr:'c',pay:0.22,next:'headCoach',boss:'coach'},
ahlCoach:{t:'AHL Head Coach',tier:2,tr:'c',pay:0.16,next:'headCoach',boss:'coach'},
dirScout:{t:'Director of Scouting',tier:2,tr:'f',pay:0.25,next:'agm',boss:'gm'},
headCoach:{t:'Head Coach',tier:3,tr:'c',pay:1.3,next:'gm',boss:'gm'},
agm:{t:'Assistant GM',tier:3,tr:'f',pay:0.7,next:'gm',boss:'gm'},
gm:{t:'General Manager',tier:4,tr:'f',pay:2.6,next:'president',boss:'pres'},
president:{t:'President',tier:5,tr:'f',pay:5,next:'owner',boss:'owner'},
owner:{t:'Owner',tier:6,tr:'f',pay:0,next:null,boss:'board'}};
// Player role is reserved here for post-V1 (see DESIGN.md): G.ROLES.player -> transitions into the executive ladder.

G.NATS={CAN:['🇨🇦','Canada'],USA:['🇺🇸','USA'],SWE:['🇸🇪','Sweden'],FIN:['🇫🇮','Finland'],RUS:['🇷🇺','Russia'],CZE:['🇨🇿','Czechia'],SVK:['🇸🇰','Slovakia'],GER:['🇩🇪','Germany']};
G.NATW=['CAN','CAN','CAN','CAN','CAN','CAN','USA','USA','USA','USA','USA','SWE','SWE','SWE','FIN','FIN','RUS','RUS','CZE','CZE','SVK','GER'];
G.NM={
en:{f:['Jake','Cole','Mason','Tyler','Brett','Colby','Dylan','Wyatt','Reid','Gavin','Trent','Hunter','Landon','Brock','Carter','Ty'],l:['Hallward','Brannigan','Kessler','Doyle','Marchetti','Voss','Tuckett','Rourke','Pelletier','Quigley','Strand','McCrae','Dufresne','Bishop','Larkin','Whitlock','Gaudet','Thibault']},
sv:{f:['Elias','Lars','Anton','Viktor','Oskar','Emil','Gustav','Linus','Axel'],l:['Lindqvist','Holmgren','Sjöberg','Nyström','Ekblad','Forsberg','Bergwall','Strömer','Dahlbeck']},
fi:{f:['Mikko','Juha','Aleksi','Teemu','Eetu','Lauri','Sakari','Jesse'],l:['Koskinen','Virtanen','Laaksonen','Heikkila','Salonen','Nieminen','Rantanen','Kallio']},
ru:{f:['Dmitri','Ivan','Nikita','Pavel','Artem','Sergei','Maxim','Yegor'],l:['Volkov','Kasparov','Zaitsev','Morozov','Petrenko','Sidorov','Belyaev','Orlovsky']},
cs:{f:['Tomas','Jakub','Radek','Ondrej','Marek','Filip','Jan','Lukas'],l:['Novak','Dvorak','Kucera','Prochazka','Havlik','Svoboda','Marek','Hruska']}};
G.NATLANG={CAN:'en',USA:'en',SWE:'sv',FIN:'fi',RUS:'ru',CZE:'cs',SVK:'cs',GER:'sv'};
G.name=(nat)=>{const n=G.NM[G.NATLANG[nat||'CAN']];return G.pick(n.f)+' '+G.pick(n.l);};
G.PERSONAL=['Meddler','Penny-pincher','Fan-boy','Schemer'];
G.OWNERS=['Marge Bellweather','Walter "Big Wally" Crane','Priscilla Vandermeer','Dutch Hargrove','Lorraine Ostrowski'];
G.PARTNER_N=['Chip Rothwell','Dr. Anjali Rao','Boomer Stahl','Vera Lindqvist','Gus Calloway','Tilda Marsh'];
G.PARTNER_N=G.PARTNER_N;
})(window.G=window.G||{});
