/* v2.4.3: women as dating-app matches, partners, spouses and exes (the player is a man seeking women); energy helpers. */
(function(G){
'use strict';
const {pick,ri,cl}=G;
G.VER='2.4.3';
G.WOMEN_NAMES=['Emma','Olivia','Ava','Sophia','Isabella','Mia','Charlotte','Amelia','Harper','Evelyn','Abigail','Emily','Ella','Scarlett','Grace','Chloe','Lily','Hannah','Zoe','Nora','Leah','Audrey','Claire','Lucy','Anna','Sarah','Julia','Maya','Nina','Elena','Sofia','Camille','Ingrid','Freya','Astrid','Sienna','Naomi','Priya','Mei','Aisha','Layla','Ruby','Violet','Hazel','Alice','Clara','Stella','Paige','Brooke','Kelsey'];
const FEM=new Set(G.WOMEN_NAMES.concat(['Priscilla','Gwen','Mary','Kate','Laura','Diane','Megan']));
G.isWomanName=n=>FEM.has(String(n||'').split(' ')[0]);
G.womanName=last=>{const l=last||pick(G.LNAMES);return pick(G.WOMEN_NAMES)+' '+l;};
const last=n=>{const p=String(n||'').trim().split(' ');return p.length>1?p.slice(1).join(' '):pick(G.LNAMES);};
/* make a person a woman, keeping her surname */
G.asWoman=c=>{if(!c)return c;c.gender='f';if(!c.bio&&G.BIOS)c.bio=pick(G.BIOS);if(!G.isWomanName(c.n))c.n=G.womanName(c.n?last(c.n):null);return c;};
const mp=G.mkPerson;G.mkPerson=src=>G.asWoman(mp(src));
/* partner / candidate / deck / exes already in a save */
G.womenEnsure=S=>{if(!S||!S.love)return;const L=S.love;
  (S.contacts||[]).forEach(c=>{if(c.k==='partner')G.asWoman(c);});
  if(L.cand)G.asWoman(L.cand);if(L.deck)L.deck.forEach(G.asWoman);
  if(Array.isArray(L.exes))L.exes=L.exes.map(x=>typeof x==='string'?(G.isWomanName(x)?x:G.womanName(last(x))):x);
  if(S.ppl&&S.ppl.partner&&!G.isWomanName(S.ppl.partner))S.ppl.partner=G.womanName(last(S.ppl.partner));};
const ng=G.newGame;G.newGame=(...a)=>{const r=ng(...a);try{G.womenEnsure(G.S);}catch(e){console.error(e);}return r;};
const ld=G.load;if(ld)G.load=(...a)=>{const r=ld(...a);try{G.womenEnsure(G.S);}catch(e){console.error(e);}return r;};
const nw=G.nextWeek;G.nextWeek=(...a)=>{const r=nw(...a);try{G.womenEnsure(G.S);}catch(e){console.error(e);}return r;};
const gp0=G.partner;G.partner=(...a)=>{const p=gp0(...a);if(p&&p.gender!=='f')G.asWoman(p);return p;};
const bp=G.becomePartner;G.becomePartner=(c,st,rel)=>{G.asWoman(c);return bp(c,st,rel);};
if(G.ACT.newPartner){const np=G.ACT.newPartner;G.ACT.newPartner=a=>{const r=np(a);const p=G.S.contacts.find(c=>c.k==='partner');if(p)G.asWoman(p);return r;};}
/* energy: current value, cost of an action, refill timing */
G.energyCap=()=>G.S&&G.S.tags&&G.S.tags.includes('health')?85:100;
G.energyNow=()=>Math.round(G.S?G.S.energy:0);
G.axCost=(a,id)=>{const S=G.S;if(!a)a=G.AX.find(x=>x.id===id);if(!a)return 0;const n=(S.wa&&S.wa['ax:'+a.id])||0;return Math.round((a.en||0)*(1+0.15*Math.min(n,4)));};
G.energyRefillText=()=>{const S=G.S;if(S.phase==='review')return 'Energy refills fully when the next season starts.';return `Energy refills +45 when you press End week (cap ${G.energyCap()}).`;};
})(window.G=window.G||{});
/* ---------- life feed: everything that happens is written down and stays ---------- */
(function(G){
G.feedAdd=(kind,t,m,wk)=>{const S=G.S;if(!S||!m)return;S.feed2=S.feed2||[];const e={s:S.season,w:wk==null?S.week:wk,age:S.age,k:kind||'info',t:String(t||'').slice(0,80),m:String(m).slice(0,400)};
  const last=S.feed2[S.feed2.length-1];if(last&&last.m===e.m&&last.t===e.t&&last.w===e.w&&last.s===e.s)return;
  S.feed2.push(e);if(S.feed2.length>400)S.feed2.splice(0,S.feed2.length-400);};
const lr=G.logRes;G.logRes=(t,m)=>{const r=lr(t,m);try{G.feedAdd('act',t,m);}catch(e){}return r;};
const ch=G.choose;G.choose=(q,i)=>{let c=null,ti='';try{c=G.getCard(q);ti=c?G.fill(c.ti,q.ctx):'';}catch(e){}const r=ch(q,i);try{if(r&&r.res)G.feedAdd('event',ti,r.res);}catch(e){}return r;};
const df=G.doFree;if(df)G.doFree=(...a)=>{const r=df(...a);try{if(r&&r.m&&r.ok!==0)G.feedAdd('life','Free time',r.m);}catch(e){}return r;};
const la=G.loveAct;if(la)G.loveAct=(...a)=>{const r=la(...a);try{if(r&&r.m&&r.ok!==0&&r.ui!=='app')G.feedAdd('love','Love life',r.m);}catch(e){}return r;};
const nw=G.nextWeek;G.nextWeek=(...a)=>{const S=G.S;const before=S?S.week:0;const r=nw(...a);try{const T=G.S;if(T&&T.ss){const g=(T.ss.lastWeek||[]);if(g.length){const w=g.filter(x=>x.won).length;G.feedAdd('game','Games',g.map(x=>`${x.won?'Won':x.ot?'Lost in OT':'Lost'} ${x.sc} vs ${x.opp}`).join(' · '),before);}}}catch(e){}return r;};
})(window.G=window.G||{});

(function(G){
'use strict';
const S=()=>G.S,pick=G.pick;
/* ---------- feed writers: action results and quiet weeks ---------- */
const da=G.doAX;
G.doAX=(id,k)=>{const S0=S();const a=G.AX.find(x=>x.id===id);const e0=S0?S0.energy:0,cost=a?G.axCost(a):0;const r=da(id,k);
  try{if(r&&r.ok&&a){if(/tired: gains trimmed, but still positive/.test(r.m)){r.m=r.m.replace(/\(([^)]*?)\s*·?\s*tired: gains trimmed, but still positive\)|\(tired: gains trimmed, but still positive\)/,(m0,pre)=>`(${pre?pre+' · ':''}tired: energy was ${Math.round(e0)}/${G.energyCap()}, below the ${Math.max(15,cost)} needed for full effect, so gains are trimmed)`);r.m+=' '+G.energyRefillText();}
    G.feedAdd('act',a.t,r.m);}}catch(e){}
  return r;};
G.tiredMsg=(what,need)=>`Too tired to ${what}. Energy ${G.energyNow()}/${G.energyCap()}, needs ${need}. ${G.energyRefillText()}`;
const dfree=G.doFree;G.doFree=id=>{const f=G.FREE.find(x=>x.id===id),e0=G.energyNow();const r=dfree(id);try{if(r&&r.ok&&f&&e0<f.en){r.m+=` You were tired (energy ${e0}/${G.energyCap()}, needs ${f.en}), so you got less out of it. ${G.energyRefillText()}`;}}catch(e){}return r;};
const nwk=G.nextWeek;G.nextWeek=(...a)=>{const S0=S(),w0=S0?S0.week:0,s0=S0?S0.season:0,hero=S0&&S0.role==='heir';const r=nwk(...a);
  try{const T=S();if(T&&T.feed2&&!T.feed2.some(e=>e.s===s0&&e.w===w0&&e.k!=='game'&&e.k!=='week'))G.feedAdd('week','Quiet week',pick(hero?G.KIDQUIET:G.QUIET),w0);}catch(e){}return r;};
const ng=G.newGame;G.newGame=(...a)=>{const r=ng(...a);try{const T=S();if(T){T.feed2=[];G.feedAdd('week','Day one',`You start as ${G.ROLES[T.role].t} of the ${G.my().city} ${G.my().nick}. Press Advance to begin.`,0);}}catch(e){}return r;};

})(window.G=window.G||{});
