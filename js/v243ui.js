/* v2.4.3 UI: BitLife-style core loop. Story feed hub, one Advance button, pop-up event cards, Activities drop-down menus,
   bottom bar (Story / Team / Money / Activities / Life / More), stat bars, persistent results log, energy meter + costs. */
(function(G){
'use strict';
const H=()=>G.uiH,S=()=>G.S,pick=G.pick||(a=>a[Math.floor(Math.random()*a.length)]);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const st3={cat:null,feedN:40};
const fmtWk=(s,w)=>w===0?`Season ${s} · Preseason`:`Season ${s} · Week ${w}`;

/* ---------- stat bars ---------- */
const bar=(lab,v,extra)=>{v=Math.max(0,Math.min(100,Math.round(v)));return `<div class="sb ${v<25?'low':v>=70?'hi':''}"><span class="sl">${lab}</span><i><u style="width:${v}%"></u></i><b>${extra||v}</b></div>`;};
G.statBars=()=>{const s=S();const rep=(s.m.owner+s.m.fans+s.m.media)/3;const inf=s.role==='heir'?Math.min(100,(s.inf&&s.inf.v)||0):s.m.locker;
  return `<div class="statbars">${bar('Energy',s.energy,`${G.energyNow()}/${G.energyCap()}`)}${bar('Happiness',100-s.stress)}${bar('Reputation',rep)}${bar(s.role==='heir'?'Influence':'Locker room',inf)}</div>`;};
G.afterRender=tab=>{const hd=document.getElementById('hd');if(hd)document.documentElement.style.setProperty('--hdh',hd.offsetHeight+'px');const h=H().ui.hubSub||'story';if(tab==='hub'&&h==='story'){window.scrollTo(0,document.documentElement.scrollHeight);}};

/* ---------- Story hub ---------- */
const kindCls={act:'k-act',event:'k-event',game:'k-game',love:'k-love',life:'k-life',week:'k-week'};
G.feedRows=(n)=>{const s=S();const f=(s.feed2||[]).slice(-n);let last='',out='';
  f.forEach(e=>{const g=`${e.s}|${e.w}`;if(g!==last){last=g;out+=`<div class="fwk">${fmtWk(e.s,e.w)} · Age ${e.age}</div>`;}
    out+=`<div class="fe ${kindCls[e.k]||''}">${e.t?`<b>${esc(e.t)}</b> `:''}<span>${esc(e.m)}</span></div>`;});
  return out||'<div class="mut sm">Nothing yet. Press Advance.</div>';};
const status=()=>{const s=S(),t=G.my(),po=s.po;if(s.phase==='po')return `${G.RN[Math.min(3,po.round)]||'Playoffs'} ${po.alive?'· still alive':'· eliminated'}`;if(s.phase==='review')return 'Season complete';
  if(s.week===0)return `Preseason · ${t.city} ${t.nick}`;const rk=s.teams.filter(x=>x.conf===t.conf).sort((a,b)=>G.pts(b)-G.pts(a)||b.w-a.w).findIndex(x=>x.id===t.id)+1;
  return `Week ${s.week}/${G.REG} · ${G.rec(t)} · ${G.pts(t)} pts · #${rk} ${t.conf?'West':'East'}${s.week<=G.DEADLINE?` · deadline in ${G.DEADLINE-s.week}w`:''}`;};
const advLabel=()=>{const s=S(),po=s.po;return s.phase==='review'?'Season review ▶':s.phase==='po'?`Play ${G.RN[Math.min(3,po.round)]} ▶`:s.week===0?'Start the season ▶':`End week ${s.week+1} ▶`;};
const seg=sub=>`<div class="seg2"><button data-a="hubSub" data-k="story" class="${sub==='story'?'on':''}">Story</button><button data-a="hubSub" data-k="desk" class="${sub==='desk'?'on':''}">Desk <small>board, income, staff room</small></button></div>`;
const hub0=G.v2hub;
G.v2hub=()=>{const s=S(),ui=H().ui;const sub=ui.hubSub||'story';
  if(sub==='desk'){let h=hub0();h=h.replace(/<section class="panel actp">[\s\S]*?<\/section>/,'').replace(/<div class="advbar">[\s\S]*?<\/div>/,'');return seg('desk')+h+`<div class="advbar2">${advBtn()}</div>`;}
  const adv=(s.adv&&s.adv.list)||[];const hasStaff=G.advList&&!s.fired?G.advList().length:0;
  return `${seg('story')}<div class="wkl">${status()}</div>
   ${hasStaff?`<button class="chipb" data-a="hubSub" data-k="desk">🗂️ Staff room · ${hasStaff} item${hasStaff>1?'s':''}</button>`:''}
   <section class="story" id="feed" aria-label="Story so far">${(s.feed2||[]).length>st3.feedN?'<button class="ghost" data-a="feedMore">Show older</button>':''}${G.feedRows(st3.feedN)}</section>
   <div class="advbar2">${advBtn()}</div>`;};
const advBtn=()=>`<button class="big" data-a="advance">${advLabel()}</button><button class="skipb" data-a="skipOpen" aria-label="Skip ahead">⏩<small>Skip</small></button>`;

/* ---------- bottom bar ---------- */
G.navBar=tab=>{const B=[['hub','🏠','Story'],['trade','🏒','Team'],['me','💰','Money'],['@act','✨','Activities'],['life','❤️','Life'],['@more','☰','More']];
  return B.map(([k,i,l])=>{const on=k===tab||(k==='@more'&&['chirp','league'].includes(tab));const S0=G.S;const todo=k==='@act'&&S0.phase!=='review'&&G.weekCount()===0&&G.energyNow()>=15||(k==='life'&&S0.love&&S0.love.status==='single'&&S0.age>=21&&S0.love.app!==S0.season*30+S0.week);const a=k==='@act'?'actMenu':k==='@more'?'moreMenu':'tab';
    return `<button data-a="${a}" ${a==='tab'?`data-k="${k}"`:''} class="${on?'on':''}${k==='@act'?' ctr':''}${todo?' glow':''}"><span>${G.ico?G.ico(i,'nv'):i}</span>${l}</button>`;}).join('');};

/* ---------- Activities drop-down ---------- */
const CAT={Career:['network','pitchBoss','pitchOwner','hShadow','hIntern','hJr','hBiz','hFO','hStudy','hAllow','hBoard','hSucc','sidegig','hRebel','press','endorse'],
 Team:['lines','tactics','st','mentor','practice','meeting','pipeline','scouts','ahlDeploy','ahlRec','cover','scReport','stake','callGM','talks','agmCap','hcRequest','acDeploy','acPairs','tape','tend','pitchHC','vcPre','vcSession','vcClips','vcGoalie'],
 Money:['tickets','budget','upgrade','concBid','arena','investors','gmhire','mandate'],
 People:['hStaff','hAsst','hDept','hDinner'],Life:['rest']};
G.CATS=['Career','Team','Money','People','Life'];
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
const optBtn=a=>{const s=S(),cool=G.coolLeft(a.id),cost=G.axCost(a),tired=G.energyNow()<Math.max(15,cost),n=s.wa['ax:'+a.id]||0;
  return `<button class="aopt${tired?' tired':''}" data-a="actOpt" data-id="${a.id}" ${(cool||s.phase==='review')?'disabled':''}><span class="ai">${a.ic}</span><span class="at"><b>${esc(a.t)}</b><small>${esc(a.d)}${n?` · done ×${n}`:''}${tired?` · low energy, gains trimmed`:''}</small></span><em>${cool?`⏳ ${cool}w`:cost?`⚡${cost}`:'free'}</em></button>`;};
const lockBtn=x=>`<div class="aopt locked" aria-disabled="true"><span class="ai">🔒</span><span class="at"><b>${esc(x.a.t)}</b><small>${esc(x.why)}</small></span></div>`;
const freeBtn=f=>`<button class="aopt" data-a="free" data-id="${f.id}"><span class="ai">${f.ic}</span><span class="at"><b>${esc(f.t)}</b><small>${G.$(G.freeCost(f))}${G.energyNow()<f.en?' · low energy, less benefit':''}</small></span><em>⚡${f.en}</em></button>`;
G.quickPicks=d=>{const s=S();const all=[].concat(...G.CATS.map(c=>d[c].open)).filter(a=>!a.nav&&!G.coolLeft(a.id)&&s.phase!=='review'&&a.id!=='rest');
  return all.sort((a,b)=>((s.wa['ax:'+a.id]||0)-(s.wa['ax:'+b.id]||0))||((a.pick?1:0)-(b.pick?1:0))).slice(0,3);};
G.actsHtml=()=>{const d=G.actMenuData();const cap=G.energyCap(),en=G.energyNow();const k=st3.cat;
  const head=(t,back)=>`<div class="mtitle"><button class="xb" data-a="${back?'actBack':'close2'}" aria-label="${back?'Back':'Close'}">${back?'‹':'×'}</button><h3>${t}</h3><span class="enp ${en<25?'low':''}">⚡ ${en}/${cap}</span></div>`;
  const quick=k?[]:G.quickPicks(d);
  if(!k){return `<div class="menu acts">${head('Activities')}<div class="mut sm mnote">${esc(G.energyRefillText())}</div>
   ${quick.length?`<div class="qh">Quick picks</div><div class="catb">${quick.map(optBtn).join('')}</div><div class="qh">All activities</div>`:''}
   ${G.CATS.map(c=>{const x=d[c];const n=x.open.length+x.free.length;return `<button class="mrow${n?'':' locked'}" data-a="actCat" data-k="${c}" data-n="${n}"><span class="mt"><b>${c}</b><small>${n} available${x.locked.length?` · ${x.locked.length} locked`:''}</small></span><span class="car">›</span></button>`;}).join('')}</div>`;}
  const c=d[k];const n=c.open.length+c.free.length;
  return `<div class="menu acts">${head(k,1)}<div class="catb">${c.open.map(optBtn).join('')}${k==='People'&&S().role==='heir'?'<button class="aopt" data-a="hubSub" data-k="desk"><span class="ai">🗂️</span><span class="at"><b>Staff room</b><small>Listen in, give your read, pitch ideas</small></span><em>free</em></button>':''}${c.free.map(freeBtn).join('')}${c.locked.map(lockBtn).join('')}${!n&&!c.locked.length?'<div class="mut sm">Nothing here right now.</div>':''}</div></div>`;};
const openActs=()=>{H().ov(G.actsHtml(),'menuov');};
G.openActs=openActs;

/* ---------- results log and More sheet ---------- */
const openLog=()=>H().ov(`<div class="modal frame-info"><button class="xb" data-a="close2" aria-label="Close">×</button><h3>Recent results</h3><div class="loglist">${G.feedRows(60)}</div></div>`);
const openMore=()=>H().ov(`<div class="modal frame-info"><button class="xb" data-a="close2" aria-label="Close">×</button><h3>More</h3><div class="plist"><button class="pk" data-a="tab" data-k="chirp"><b>Chirp</b><small>What fans and media are saying</small></button><button class="pk" data-a="tab" data-k="league"><b>League</b><small>Standings, schedule, awards</small></button><button class="pk" data-a="hubSub" data-k="desk"><b>Desk</b><small>Board objectives, income, staff room</small></button><button class="pk" data-a="logOpen"><b>Recent results</b><small>Scroll back through what happened</small></button><button class="pk" data-a="skipOpen"><b>Skip ahead</b><small>Play several weeks</small></button></div></div>`);
const a0=G.act2;
G.act2=(a,d,el)=>{const s=S();
  switch(a){
   case 'actMenu':st3.cat=null;openActs();return;
   case 'actCat':st3.cat=d.k;openActs();return;
   case 'actBack':st3.cat=null;openActs();return;
   case 'actOpt':{H().closeOv();return a0('ax',{id:d.id},el);}
   case 'moreMenu':openMore();return;
   case 'logOpen':H().closeOv();openLog();return;
   case 'toastX':document.getElementById('toast').classList.remove('show');return;
   case 'hubSub':{H().closeOv();H().ui.hubSub=d.k;H().tab='hub';H().render();window.scrollTo(0,0);return;}
   case 'feedMore':st3.feedN+=60;H().render();return;
  }
  return a0(a,d,el);};
/* tapping any tab from an open sheet must close it first */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#ov [data-a="tab"]');if(b)H().closeOv();},true);
})(window.G=window.G||{});

/* result frames dismiss on a tap anywhere */
document.addEventListener('click',e=>{const f=document.querySelector('#ov .frame-result');if(!f||!e.target.closest('#ov')||e.target.closest('[data-a="cont"]'))return;const c=f.querySelector('[data-a="cont"]');if(c){e.stopPropagation();c.click();}},true);
