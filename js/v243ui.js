/* v2.4.3 UI: story-feed core loop. Feed hub, one big Advance circle in the bottom bar, pop-up cards in three frames, full-screen list menus
   (Career, Money, People, Activities), person pages, job list, five labeled stat bars. No energy meter, no action cap. */
(function(G){
'use strict';
const H=()=>G.uiH,S=()=>G.S,pick=G.pick||(a=>a[Math.floor(Math.random()*a.length)]),cl=G.cl||((v,a,b)=>Math.max(a,Math.min(b,v)));
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const st3={cat:null,feedN:40,person:null};
const fmtWk=(s,w)=>w===0?`Season ${s} · Preseason`:`Season ${s} · Week ${w}`;

/* ---------- five labeled stat bars (always on screen) ---------- */
const bar=(lab,v)=>{v=Math.max(0,Math.min(100,Math.round(v)));return `<div class="sb ${v<25?'low':v>=70?'hi':''}"><span class="sl">${lab}</span><i><u style="width:${v}%"></u></i><b>${v}%</b></div>`;};
G.statBars=()=>{const s=S(),h=s.role==='heir';
  return `<div class="statbars">${bar('Happiness',100-s.stress)}${bar('Reputation',(s.m.owner+s.m.fans+s.m.media)/3)}${bar(h?'Influence':'Locker room',h?Math.min(100,(s.inf&&s.inf.v)||0):s.m.locker)}${bar('Fans',s.m.fans)}${bar(h?'Dad\'s trust':'Owner',s.m.owner)}</div>`;};
G.afterRender=tab=>{const hd=document.getElementById('hd');if(hd)document.documentElement.style.setProperty('--hdh',hd.offsetHeight+'px');
  if(tab==='hub'&&(H().ui.hubSub||'story')==='story')window.scrollTo(0,document.documentElement.scrollHeight);};

/* ---------- story feed ---------- */
const kindCls={act:'k-act',event:'k-event',game:'k-game',love:'k-love',life:'k-life',week:'k-week'};
const kindIcons={act:'bolt',event:'flag',game:'rink',love:'heart',life:'me',week:'star'};
G.feedRows=n=>{const s=S();const f=(s.feed2||[]).slice(-n);let last='',out='';
  f.forEach(e=>{const g=`${e.s}|${e.w}`;if(g!==last){last=g;out+=`<div class="fwk">${fmtWk(e.s,e.w)} · Age ${e.age}</div>`;}
    out+=`<div class="fe ${kindCls[e.k]||''}">${G.ico(kindIcons[e.k]||'dot')} ${e.t?`<b>${esc(e.t)}</b> `:''}<span>${esc(e.m)}</span></div>`;});
  return out||'<div class="mut sm">Nothing yet. Tap the green button.</div>';};
const status=()=>{const s=S(),t=G.my(),po=s.po;if(s.phase==='po')return `${G.RN[Math.min(3,po.round)]||'Playoffs'} ${po.alive?'· still alive':'· eliminated'}`;if(s.phase==='review')return 'Season complete';
  if(s.week===0)return `Preseason · ${t.city} ${t.nick}`;const rk=s.teams.filter(x=>x.conf===t.conf).sort((a,b)=>G.pts(b)-G.pts(a)||b.w-a.w).findIndex(x=>x.id===t.id)+1;
  return `Week ${s.week}/${G.REG} · ${G.rec(t)} · ${G.pts(t)} pts · #${rk} ${t.conf?'West':'East'}${s.week<=G.DEADLINE?` · deadline in ${G.DEADLINE-s.week}w`:''}`;};
const advWord=()=>{const s=S();return s.phase==='review'?'Review':s.phase==='po'?'Play':s.week===0?'Start':'Week';};
const seg=sub=>`<div class="seg2"><button data-a="hubSub" data-k="story" class="${sub==='story'?'on':''}">Story</button><button data-a="hubSub" data-k="desk" class="${sub==='desk'?'on':''}">Desk <small>board, income, staff room</small></button></div>`;
const hub0=G.v2hub;
G.v2hub=()=>{const s=S(),ui=H().ui;const sub=ui.hubSub||'story';
  if(sub==='desk'){let h=hub0();h=h.replace(/<section class="panel actp">[\s\S]*?<\/section>/,'').replace(/<div class="advbar">[\s\S]*?<\/div>/,'');return seg('desk')+h;}
  const hasStaff=G.advList&&!s.fired?G.advList().length:0;
  return `${seg('story')}<div class="wkl">${status()}</div>
   ${hasStaff?`<button class="chipb" data-a="hubSub" data-k="desk">Staff room · ${hasStaff} item${hasStaff>1?'s':''}</button>`:''}
   <section class="story" id="feed" aria-label="Story so far">${(s.feed2||[]).length>st3.feedN?'<button class="ghost" data-a="feedMore">Show older</button>':''}${G.feedRows(st3.feedN)}</section>`;};

/* ---------- bottom bar: Career, Money, [+ Week], People, Activities ---------- */
G.navBar=tab=>{const s=S();const offers=(s.offers||[]).length,staff=G.advList&&!s.fired?G.advList().length:0;
  const single=s.love&&s.love.status==='single'&&s.age>=21&&s.love.app!==s.season*30+s.week;
  const B=[['career','Career',offers||staff,'actMenu0'],['me','Money',0,'tab'],['adv','',0,'advance'],['ppl','People',single,'pplMenu'],['act','Activities',s.phase!=='review'&&G.weekCount()===0,'actMenu']];
  return B.map(([k,l,todo,a])=>{
    if(k==='adv')return `<button data-a="advance" class="advc" aria-label="Advance the week"><span class="pl">+</span><small>${advWord()}</small></button>`;
    const on=(k==='me'&&tab==='me')||(k==='career'&&['trade','chirp','league'].includes(tab));
    const ic={career:'🏒',me:'💰',ppl:'🤝',act:'✨'}[k];
    const act=k==='career'?'careerMenu':a;
    return `<button data-a="${act}" ${a==='tab'?'data-k="me"':''} class="${on?'on':''}${todo?' glow':''}"><span>${G.ico?G.ico(ic,'nv'):ic}</span>${k==='career'&&(s.role==='heir'||G.tier()>=4)?'Front Office':l}</button>`;}).join('');};

/* ---------- list-menu building blocks ---------- */
const title=(t,back,right)=>`<div class="mtitle"><button class="xb" data-a="${back||'close2'}" aria-label="${back?'Back':'Close'}">${back?'‹':'×'}</button><h3>${esc(t)}</h3>${right||''}</div>`;
const sec=t=>`<div class="msec">${esc(t)}</div>`;
const row=(o)=>{const tag=o.lock?'div':'button';const attrs=o.lock?'aria-disabled="true"':Object.entries(o.d||{}).map(([k,v])=>`data-${k}="${esc(v)}"`).join(' ');
  return `<${tag} class="mrow${o.lock?' locked':''}" ${attrs}><span class="mi">${o.ic||''}</span><span class="mt"><b>${esc(o.t)}</b>${o.sub?`<small>${o.subHtml?o.sub:esc(o.sub)}</small>`:''}</span><span class="car">${o.lock?'🔒':o.go?'›':'⋯'}</span></${tag}>`;};
const foot=(t,d)=>`<button class="mfoot" ${Object.entries(d).map(([k,v])=>`data-${k}="${esc(v)}"`).join(' ')}>${esc(t)}</button>`;
const menu=h=>H().ov(`<div class="menu">${h}</div>`,'menuov');
const mini=v=>`<span class="rbar"><u style="width:${cl(Math.round(v),0,100)}%"></u></span> ${Math.round(v)}%`;

/* ---------- Activities ---------- */
const CAT={Career:['network','pitchBoss','pitchOwner','hShadow','hIntern','hJr','hBiz','hFO','hStudy','hAllow','hBoard','hSucc','sidegig','hRebel','press','endorse'],
 Team:['lines','tactics','st','mentor','practice','meeting','pipeline','scouts','ahlDeploy','ahlRec','cover','scReport','stake','callGM','talks','agmCap','hcRequest','acDeploy','acPairs','tape','tend','pitchHC','vcPre','vcSession','vcClips','vcGoalie'],
 Money:['tickets','budget','upgrade','concBid','arena','investors','gmhire','mandate'],
 People:['hStaff','hAsst','hDept','hDinner'],Life:['rest']};
G.CATS=['Career','Team','Money','People','Life'];
const CIC={Career:'💼',Team:'🏒',Money:'💰',People:'🤝',Life:'🏖️'};
const catOf=id=>{for(const k in CAT)if(CAT[k].includes(id))return k;return 'Career';};
const ROLE_LOCK={tickets:'Team President or Owner',budget:'Team President or Owner',upgrade:'Team President or Owner',concBid:'Team President or Owner',investors:'Team President or Owner',arena:'Owner',gmhire:'Owner',mandate:'Owner',callGM:'Assistant GM or above',talks:'Assistant GM or above',agmCap:'Assistant GM or GM',lines:'Head Coach',tactics:'Head Coach',st:'Assistant Coach or above',practice:'AHL or Head Coach',cover:'Scout or above'};
const lockWhy=a=>{const pw=G.AX_POW&&G.AX_POW[a.id];const lab=pw&&G.POWER_LABEL&&G.POWER_LABEL[Array.isArray(pw)?pw[0]:pw];const s=S();
  if(s.role==='heir'&&pw){const p=Array.isArray(pw)?pw:[pw];const t=G.HEIR_TITLES.find(x=>p.some(q=>x.pw.includes(q)));return `Unlocks as ${t?t.t:'you rise'}${lab?' ('+lab+')':''}`;}
  return `Needs ${lab||'more authority'}`;};
G.actMenuData=()=>{const s=S();const open=G.axFor(s);const openIds=new Set(open.map(a=>a.id));const cats={};G.CATS.forEach(k=>cats[k]={open:[],locked:[],free:[]});
  open.forEach(a=>{cats[catOf(a.id)].open.push(a);});
  G.AX.forEach(a=>{if(openIds.has(a.id))return;let ok=false;try{ok=a.ok(s);}catch(e){}
    if(ok&&G.axAllowed&&!G.axAllowed(a))cats[catOf(a.id)].locked.push({a,why:lockWhy(a)});
    else if(!ok&&ROLE_LOCK[a.id])cats[catOf(a.id)].locked.push({a,why:`Unlocks at ${ROLE_LOCK[a.id]}`});});
  (G.freeView?G.freeView():G.FREE).forEach(f=>cats.Life.free.push(f));return cats;};
G.quickPicks=d=>{const s=S();const all=[].concat(...G.CATS.map(c=>d[c].open)).filter(a=>!a.nav&&!G.coolLeft(a.id)&&s.phase!=='review'&&a.id!=='rest'&&!(G.ONCE_WEEK.includes(a.id)&&s.wa['ax:'+a.id]));
  return all.sort((a,b)=>((s.wa['ax:'+a.id]||0)-(s.wa['ax:'+b.id]||0))||((a.pick?1:0)-(b.pick?1:0))).slice(0,3);};
const optRow=a=>{const s=S(),cool=G.coolLeft(a.id),n=s.wa['ax:'+a.id]||0,once=G.ONCE_WEEK.includes(a.id)&&n>=1;
  const sub=cool?`Available again in ${cool} week${cool>1?'s':''}`:once?'Done this week. Once a week.':n?`${a.d} Done ×${n} this week${n>=2?', it backfires a little':', pays less'}.`:a.d;
  return row({ic:a.ic,t:a.t,sub,lock:cool||once||s.phase==='review',d:{a:'actOpt',id:a.id}});};
const freeRow=f=>{const n=(S().wa&&S().wa['free:'+f.id])||0;return row({ic:f.ic,t:f.t,sub:`${G.$(G.freeCost(f))}${n?` · done ×${n} this week`:''}`,d:{a:'free',id:f.id}});};
G.actsHtml=()=>{const d=G.actMenuData();const k=st3.cat;
  if(!k){const quick=G.quickPicks(d);
   return title('Activities')+`${quick.length?sec('Quick picks')+quick.map(optRow).join(''):''}${sec('Everything you can do')}`+
    G.CATS.map(c=>{const x=d[c];const n=x.open.length+x.free.length;return row({ic:CIC[c],t:c,sub:`${n} available${x.locked.length?` · ${x.locked.length} locked`:''}`,go:1,lock:0,d:{a:'actCat',k:c,n}});}).join('');}
  const c=d[k];const n=c.open.length+c.free.length;
  return title(k,'actBack')+(n?sec('Available'):'')+c.open.map(optRow).join('')+(k==='People'&&S().role==='heir'?row({ic:'🗂️',t:'Staff room',sub:'Listen in, give your read, pitch ideas',go:1,d:{a:'hubSub',k:'desk'}}):'')+c.free.map(freeRow).join('')+
   (c.locked.length?sec('Locked'):'')+c.locked.map(x=>row({ic:'🔒',t:x.a.t,sub:x.why,lock:1})).join('')+(!n&&!c.locked.length?'<div class="mut sm mnote">Nothing here right now.</div>':'');};
const openActs=()=>menu(G.actsHtml());G.openActs=openActs;

/* ---------- Career / Front Office menu and job list ---------- */
const careerHtml=()=>{const s=S(),R=G.ROLES;const fo=s.role==='heir'||G.tier()>=4;const staff=G.advList&&!s.fired?G.advList().length:0;const offers=(s.offers||[]).length;
  return title(fo?'Front Office':'Career')+sec('Your job')+
   row({ic:'🏒',t:'Team and roster',sub:`${R[s.role].t}, ${G.my().city} ${G.my().nick}`,go:1,d:{a:'tab',k:'trade'}})+
   row({ic:'🗂️',t:'Staff room',sub:staff?`${staff} item${staff>1?'s':''} waiting`:'Nothing waiting',go:1,d:{a:'hubSub',k:'desk'}})+
   row({ic:'📋',t:'Board objectives and income',sub:'Goals, grade, pay',go:1,d:{a:'hubSub',k:'desk'}})+
   sec('Opportunities')+row({ic:'📞',t:'Job offers',sub:offers?`${offers} open`:'None right now',go:1,lock:!offers,d:{a:'jobsMenu'}})+
   sec('Around the league')+row({ic:'🥇',t:'League',sub:'Standings, schedule, awards',go:1,d:{a:'tab',k:'league'}})+row({ic:'🐦',t:'Chirp',sub:'What fans and media are saying',go:1,d:{a:'tab',k:'chirp'}})+
   sec('More')+row({ic:'📋',t:'Recent results',sub:'Scroll back through what happened',go:1,d:{a:'logOpen'}})+row({ic:'⏩',t:'Skip ahead',sub:'Play several weeks',d:{a:'skipOpen'}});};
const jobsHtml=()=>{const s=S(),R=G.ROLES;return title('Job offers','careerMenu')+sec('Sorted by pay')+(s.offers||[]).map((o,i)=>({o,i})).sort((a,b)=>b.o.pay-a.o.pay).map(({o,i})=>{const t=s.teams[o.tid];
    return row({ic:'📞',t:`${R[o.role].t} (${t.city} ${t.nick})`,sub:`${G.$(o.pay)}/yr · ${o.tag}`,go:1,d:{a:'jobOpen',i}});}).join('')||'<div class="mut sm mnote">No offers right now.</div>';};
const jobPopup=i=>{const s=S(),R=G.ROLES,o=s.offers[i];if(!o)return;const t=s.teams[o.tid];
  H().ov(`<div class="card frame-choice"><span class="ribbon">Job</span><div class="cic">📞</div><div class="ct">${esc(R[o.role].t)}</div><p>Apply for this position today?</p>
   <table class="kvt"><tr><td>Title</td><td>${esc(R[o.role].t)}</td></tr><tr><td>Employer</td><td>${esc(t.city)} ${esc(t.nick)}</td></tr><tr><td>Salary</td><td>${G.$(o.pay)}/yr</td></tr><tr><td>Move</td><td>${esc(o.tag)}</td></tr><tr><td>Notes</td><td>${esc(o.desc||'')}</td></tr></table>
   <button class="opt blue" data-a="offer" data-i="${i}">Apply for this position</button><button class="opt blue" data-a="jobsMenu">Back to the list</button></div>`,'cardov');};

/* ---------- People menu and person page ---------- */
const KL={friend:'Friend',agent:'Agent',reporter:'Reporter',partner:'Partner'};
G.people=()=>{const s=S(),out=[];const p=G.partner&&G.partner();
  if(p)out.push({id:'p',sec:'Partner',ref:p,n:p.n,age:p.age,sub:`Partner · ${p.job||''}`,kind:'partner'});
  if(s.fam&&s.fam.dad)out.push({id:'dad',sec:'Family',ref:s.fam.dad,n:s.heirOwner&&s.role==='heir'?s.heirOwner:'Dad',age:s.fam.dad.age,sub:'Father',kind:'dad',get rel(){return s.m.owner;},set rel(v){s.m.owner=v;}});
  ((s.fam&&s.fam.sibs)||[]).forEach((x,i)=>out.push({id:'sib'+i,sec:'Family',ref:x,n:x.n,age:x.age,sub:'Sibling',kind:'sib'}));
  ((s.love&&s.love.kids)||[]).forEach((x,i)=>{if(x.rel==null)x.rel=65;out.push({id:'kid'+i,sec:'Family',ref:x,n:x.n,age:x.age,sub:'Child',kind:'kid'});});
  (s.contacts||[]).filter(c=>c.k!=='partner').forEach((c,i)=>out.push({id:'c'+i,sec:'Work and friends',ref:c,n:c.n,age:null,sub:KL[c.k]||c.k,kind:c.k}));
  return out.map(o=>{const ref=o.ref;if(!Object.getOwnPropertyDescriptor(o,'rel'))Object.defineProperty(o,'rel',{get:()=>ref.rel,set:v=>{ref.rel=v;}});return o;});};
const peopleHtml=()=>{const L=G.people();const secs=['Partner','Family','Work and friends'];
  return title('People')+secs.map(k=>{const xs=L.filter(x=>x.sec===k);return xs.length?sec(k)+xs.map(x=>row({ic:x.kind==='partner'?'👩':x.kind==='dad'?'👨':x.kind==='kid'?'🧑':'🙂',t:x.n+(x.age?`, ${x.age}`:''),sub:`${x.sub} · ${mini(x.rel)}`,subHtml:1,go:1,d:{a:'personOpen',id:x.id}})).join(''):'';}).join('')+
   (S().love&&!G.partner()&&S().age>=21?sec('Dating')+row({ic:'📱',t:'Dating app',sub:'Meet someone',go:1,d:{a:'tab',k:'life'}}):'')+row({ic:'💞',t:'Love life and family details',sub:'Dates, moving in, kids',go:1,d:{a:'tab',k:'life'}})+
   foot('Check in with everyone',{a:'checkAll'});};
const PACTS=[{k:'talk',ic:'💬',t:'Have a conversation',sub:'Catch up',g:3},{k:'comp',ic:'👍',t:'Pay a compliment',sub:'Say something kind',g:2},{k:'gift',ic:'🎁',t:'Give a gift',sub:'',g:6,cost:1},{k:'help',ic:'🤝',t:'Ask for a favor',sub:'Needs a 60% relationship',g:-4,need:60},{k:'insult',ic:'😠',t:'Say something harsh',sub:'You will regret it',g:-9}];
const personHtml=id=>{const x=G.people().find(z=>z.id===id);if(!x)return peopleHtml();const s=S();
  return title(x.n,'pplMenu')+`<div class="pcardh"><div><b>${esc(x.n)}</b>${x.age?`, ${x.age}`:''}<br><span class="mut sm">${esc(x.sub)}</span></div><div class="prel">Relationship<br>${mini(x.rel)}</div></div>`+sec('Activities')+
   PACTS.map(a=>{const n=(s.wa&&s.wa['pp:'+x.id+a.k])||0;const lock=a.need&&x.rel<a.need;const cost=a.cost?G.freeCost({cost:0.0008}):0;
    return row({ic:a.ic,t:a.t,sub:lock?`Needs relationship ${a.need}%`:a.k==='gift'?`${G.$(cost)}`:a.sub+(n?` · ×${n} this week`:''),lock,d:{a:'personDo',id:x.id,k:a.k}});}).join('')+
   (x.kind==='partner'?row({ic:'📱',t:'Plan a date',sub:'Dinner, movie, trips and more',go:1,d:{a:'tab',k:'life'}}):'');};
G.personDo=(id,k)=>{const s=S(),x=G.people().find(z=>z.id===id),a=PACTS.find(z=>z.k===k);if(!x||!a)return {ok:0,m:'Not now.'};
  if(a.need&&x.rel<a.need)return {ok:0,m:`${x.n} does not know you well enough for that yet.`};
  const cost=a.cost?G.freeCost({cost:0.0008}):0;if(cost&&s.cash<cost)return {ok:0,m:`That costs ${G.$(cost)}. You have ${G.$(s.cash)}.`};
  s.wa=s.wa||{};const key='pp:'+id+k,n=s.wa[key]||0;s.wa[key]=n+1;if(cost)s.cash=+(s.cash-cost).toFixed(5);
  const dm=G.dimF?G.dimF(n):1;let d=Math.round(a.g*(a.g>0?dm:1));if(a.g>0&&n>=2)d=-1-(n-2);if(a.g>0&&d===0)d=1;
  x.rel=cl(x.rel+d,0,100);const w=x.kind==='partner'||/^(Mom|Sister)/.test(x.n)?'her':'them';
  const L={talk:[`You talk with ${x.n} for a while.`],comp:[`You tell ${x.n} something kind, and mean it.`],gift:[`You give ${x.n} a thoughtful gift.`],help:[`You ask ${x.n} for a favor. It works out.`],insult:[`You say something harsh to ${x.n}. It lands.`]}[k][0];
  let m=`${L} ${d>=0?'Relationship +'+d:'Relationship '+d}.`;if(a.g>0&&n===1)m+=' Second time this week, so it counted for less.';if(a.g>0&&n>=2)m+=' Too much, too often. It felt forced.';
  if(k==='help'){G.fx({cn:2});}if(x.kind==='dad'&&d>0)G.fx({fm:1});
  G.feedAdd('love',x.n,m);return {ok:1,m};};

/* ---------- popups and handlers ---------- */
const openLog=()=>H().ov(`<div class="modal frame-info"><button class="xb red" data-a="close2" aria-label="Close">×</button><h3>Recent results</h3><div class="loglist">${G.feedRows(60)}</div><button class="okb" data-a="close2">OK</button></div>`);
const a0=G.act2;
G.act2=(a,d,el)=>{const s=S();
  switch(a){
   case 'actMenu':st3.cat=null;openActs();return;
   case 'actMenu0':return;
   case 'actCat':st3.cat=d.k;openActs();return;
   case 'actBack':st3.cat=null;openActs();return;
   case 'actOpt':{H().closeOv();return a0('ax',{id:d.id},el);}
   case 'careerMenu':menu(careerHtml());return;
   case 'jobsMenu':menu(jobsHtml());return;
   case 'jobOpen':jobPopup(+d.i);return;
   case 'pplMenu':menu(peopleHtml());return;
   case 'personOpen':menu(personHtml(d.id));return;
   case 'personDo':{const r=G.personDo(d.id,d.k);H().toast(r.m);G.save&&G.save();menu(personHtml(d.id));return;}
   case 'checkAll':{let n=0;G.people().forEach(x=>{const k=(s.wa&&s.wa['pp:'+x.id+'talk'])||0;if(!k){G.personDo(x.id,'talk');n++;}});H().toast(n?`You checked in with ${n} ${n>1?'people':'person'}.`:'You already checked in with everyone this week.');G.save&&G.save();menu(peopleHtml());return;}
   case 'moreMenu':menu(careerHtml());return;
   case 'logOpen':H().closeOv();openLog();return;
   case 'toastX':document.getElementById('toast').classList.remove('show');return;
   case 'surprise':{const o=[...document.querySelectorAll('#ov .opt[data-a="opt"]')];if(o.length)pick(o).click();return;}
   case 'hubSub':{H().closeOv();H().ui.hubSub=d.k;H().tab='hub';H().render();window.scrollTo(0,0);return;}
   case 'feedMore':st3.feedN+=60;H().render();return;
  }
  return a0(a,d,el);};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#ov [data-a="tab"]');if(b)H().closeOv();},true);
/* result frames dismiss on a tap anywhere */
document.addEventListener('click',e=>{const f=document.querySelector('#ov .frame-result');if(!f||!e.target.closest('#ov')||e.target.closest('[data-a="cont"]'))return;const c=f.querySelector('[data-a="cont"]');if(c){e.stopPropagation();c.click();}},true);
})(window.G=window.G||{});
