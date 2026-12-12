/* UI: rendering + interaction. Delegated clicks via data-a attributes. */
(function(G){
'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const R=G.ROLES;
let tab='hub',tsub='market',filt={team:'all',sort:'deal'},lastChirp='',ui={bids:[],shady:false,lg:0,lifeMsg:'',tradeMsg:''};
G.ui=ui;
const bar=(v,cls)=>`<div class="bar ${cls||''}${v<25?' low':''}"><i style="width:${Math.max(0,Math.min(100,v))}%"></i></div>`;
const MI={owner:'👔',locker:'🏒',fans:'📣',media:'📰',family:'🏠'};
const sgn=n=>{let r=Math.abs(n)<1?Math.round(n*10)/10:Math.round(n);if(r===0)r=n>0?0.1:-0.1;return (r>0?'+':'')+r;};
function toast(m){const t=$('#toast');t.innerHTML=`<span class="tm">${esc(m)}</span><button class="tl" data-a="logOpen">Log</button><button class="tx" data-a="toastX" aria-label="Dismiss">×</button>`;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),Math.min(20000,Math.max(9000,String(m).length*110)));}
function ov(html,cls){const o=$('#ov');o.className='show '+(cls||'');o.innerHTML=html;o.scrollTop=0;}
function closeOv(){const o=$('#ov');o.className='';o.innerHTML='';}
const S=()=>G.S;

/* ---------- header / nav ---------- */
function header(){
  const s=S();if(!s){$('#hd').innerHTML='';return;}const t=G.my();
  $('#hd').innerHTML=`<div class="hl" data-a="tab" data-k="me">${G.crest?G.crest(t,36):''}<div><b class="nameb">${esc(s.name)}</b> <span class="mut nw">· ${R[s.role].t}</span><span class="mut role2">${s.flags.interim?' (interim)':''}</span><br><span class="mut sm"><span class="nw">${t.nick}</span> · <span class="nw">Age ${s.age}</span> · <span class="nw">S${s.season}</span>${s.ss&&s.ss.godUsed?' <span class="god">God Mode</span>':''}</span></div></div>
   <div class="hr"><b class="gold">${G.$(s.cash)}</b><br><span class="mut sm">${s.phase==='po'?'Playoffs':s.phase==='review'?'Review':'Wk '+s.week+'/'+G.REG}</span></div>`;
}
const TABS=[['hub','🏠','Hub'],['trade','🏒','Team'],['life','❤️','Life'],['chirp','🐦','Chirp'],['league','🏆','League'],['me','👤','Me']];
function nav(){if(G.navBar&&S()){$('#nav').innerHTML=G.navBar(tab);const sb=$('#sbar');if(sb)sb.innerHTML=G.statBars();document.body.classList.add('v243');return;}$('#nav').innerHTML=S()?TABS.map(([k,i,l])=>`<button data-a="tab" data-k="${k}" class="${tab===k?'on':''}"><span>${G.ico?G.ico(i,"nv"):i}</span>${l}</button>`).join(''):'';}
function render(){const s=S();try{header();nav();if(!s){startScreen();return;}$('#main').innerHTML=({hub:G.v2hub||hub,trade,life,chirp,league,me})[tab]();G.save();if(G.afterRender)G.afterRender(tab);}catch(e){console.error(e);if(G.renderFail)G.renderFail(e);}}
G.render=render;

/* ---------- hub ---------- */
function hub(){
  const s=S(),t=G.my(),rk=s.teams.filter(x=>x.conf===t.conf).sort((a,b)=>G.pts(b)-G.pts(a)||b.w-a.w).findIndex(x=>x.id===t.id)+1;
  const meters=G.KEYS.map(k=>`<div class="mrow"><span class="mi">${MI[k]}</span><span class="ml">${G.KN[k]}</span>${bar(s.m[k],k)}<b>${Math.round(s.m[k])}</b></div>`).join('');
  const lw=(s.ss&&s.ss.lastWeek||[]).map(g=>`<span class="chip ${g.won?'g':'r'}">${g.won?'W':g.ot?'OTL':'L'} ${g.sc} ${g.opp}</span>`).join('');
  const po=s.po;let status=s.phase==='reg'?`Week ${s.week}/${G.REG} · ${G.rec(t)} · ${G.pts(t)} pts · #${rk} in ${t.conf?'West':'East'}`+(s.week<=G.DEADLINE?` · deadline in ${G.DEADLINE-s.week}w`:' · deadline passed'):s.phase==='po'?`${G.RN[Math.min(3,po.round)]||'Playoffs'} ${po.alive?'— still alive':'— eliminated'}`:'Season complete';
  const adv=s.phase==='review'?'Season review ▶':s.phase==='po'?`Play ${G.RN[Math.min(3,po.round)]} ▶`:`Advance week ${s.week+1} ▶`;
  const hint=s.phase==='reg'?'':'';
  const au=G.tier()>=4?'Full trade powers':`Pitch trades (${Math.round(G.authority()*100)}% pull)`;
  return `<section class="panel"><div class="sm mut">${status}</div><div class="chips">${lw||'<span class="mut sm">No games yet — advance to start the season.</span>'}</div>
   ${s.ss&&s.ss.lastWeek&&s.po===null&&s.week>0?'':''}
   <button class="big" data-a="advance">${adv}</button></section>
   <div class="two"><section class="panel"><h3>Meters</h3>${meters}
   <div class="mrow"><span class="mi">🔥</span><span class="ml">Stress</span>${bar(s.stress,'st')}<b>${Math.round(s.stress)}</b></div></section>
   <section class="panel"><h3>Your seat</h3>
    <div class="kv"><span>Boss</span><b>${esc(G.bossName())}</b></div>
    <div class="kv"><span>Team budget</span><b>${G.$(t.cash)}</b></div>
    <div class="kv"><span>Payroll / cap</span><b>${G.$(G.payroll(t.id))} / ${G.$(G.cap())}</b></div>
    <div class="kv"><span>Net worth</span><b>${G.$(G.netWorth())}</b></div>
    <div class="kv"><span>Authority</span><b>${au}</b></div>
    <div class="kv"><span>Chirp followers</span><b>${s.fol.toLocaleString()}</b></div>
    ${s.suspended>0?`<div class="warn">Trade-suspended ${s.suspended}w</div>`:''}
    <div class="kv"><span>Standing</span><b>${hiddenLabel()}</b></div></section></div>
   <section class="panel"><h3>Latest on Chirp</h3>${feedHtml(3)}</section>`;
}
function hiddenLabel(){const h=S().h,w=v=>v>=75?'Elite':v>=55?'Solid':v>=35?'Fair':'Shaky';return `Perf ${w(h.perf)} · Rep ${w(h.rep)} · Net ${w(h.conn*1.6)}`;}
function feedHtml(n){const f=S().feed.slice(0,n);return f.length?f.map(p=>`<div class="post"><b>${esc(p.u)}</b> <span class="mut sm">· ${p.k==='rep'?'reporter':'fan'}</span><div>${esc(p.t)}</div><span class="mut sm">♥ ${p.like}</span></div>`).join(''):'<div class="mut sm">Quiet. Too quiet.</div>';}

/* ---------- trades ---------- */
function pRow(p,btn){
  const v=G.val(p),b=G.base(p),r=v/b,tr=r>1.08?'▲':r<0.92?'▼':'•';
  const st=(p.inj>0?'🤕':'')+(p.form>0.5?'🔥':p.form<-0.5?'🧊':'')+(Math.abs(p.rum)>0.3?'💬':'')+(p.arrive>0?'✈️':'');
  const oth=S().teams[p.tm];
  return `<div class="prow">${G.ovrB(p.ovr)}<div class="pi pb" data-a="pOpen" data-id="${p.id}"><b>${G.NATS[p.nat][0]} ${esc(p.n)}</b> ${st}<br><span class="mut sm">${p.pos} · ${p.age}y · ${oth?oth.ab:'—'} · cap ${G.$(p.sal)}${p.home>40?' · 🏠'+Math.round(p.home):''}</span></div>
   <div class="pp"><b class="${r<0.92?'g':r>1.08?'r':''}">${G.$(btn==='sell'?v:G.priceBuy(p))}</b><span class="sm mut">${tr} ${Math.round(r*100)}%</span></div>
   ${btn==='view'?'':`<button class="sm2" data-a="${btn}Open" data-id="${p.id}">${btn==='sell'?'Sell':G.canPitchTrade&&G.canPitchTrade()?'Pitch':'Buy'}</button>`}</div>`;}
function trade(){
  const s=S(),t=G.my(),pr=G.payroll(t.id),cap=G.cap();
  const head=`<section class="panel"><div class="kv"><span>Team budget</span><b>${G.$(t.cash)}</b></div><div class="kv"><span>Payroll</span><b>${G.$(pr)} / ${G.$(cap)}</b></div>${bar(pr/cap*100,pr>cap-3?'st':'')}
   <div class="mut sm">${G.canTrade()?(s.phase==='reg'&&s.week<=G.DEADLINE?'Buy low, sell high. Values swing with form 🔥🧊, injuries 🤕 and rumors 💬.':'Trading window closed.'):G.canPitchTrade()?`You pitch deals; the GM decides (pull ${Math.round(G.authority()*100)}%).`:'League market view. Tap a player for his card.'}</div>${ui.tradeMsg?`<div class="msg">${esc(ui.tradeMsg)}</div>`:''}</section>
   <div class="seg noswipe">${G.teamTabs().map(([k,l])=>`<button data-a="tsub" data-k="${k}" class="${tsub===k?'on':''}">${l}</button>`).join('')}</div>`;
  if(!G.teamTabs().some(x=>x[0]===tsub))tsub='market';
  if(G.v2teamSub&&G.v2teamSub[tsub])return head+G.v2teamSub[tsub]();
  if(tsub==='roster'){return head+`<section class="panel">${G.roster(s.tid).sort((a,b)=>b.ovr-a.ovr).map(p=>pRow(p,'sell')).join('')||'<div class="mut">Empty roster.</div>'}<div class="mut sm">Depth payroll $38M is fixed. Cost basis shown on sell.</div></section>`;}
  if(tsub==='abroad'){
    return head+`<section class="panel"><button class="big2" data-a="scoutAbroad">✈️ Scout Europe / KHL ($0.4M)</button><div class="mut sm">Swedish, Finnish, Russian, Czech talent. Pay a transfer fee, wait on a visa (12% denial), watch for homesickness and KHL-return risk.</div>${s.abroad.map(p=>`<div class="prow"><div class="pi"><b>${G.NATS[p.nat][0]} ${esc(p.n)}</b><br><span class="mut sm">${p.pos} · OVR ${p.ovr} · ${p.age}y · cap ${G.$(p.sal)} · visa ~${p.visa}w${p.khl?' · KHL contract':''}</span></div><div class="pp"><b>${G.$(p.fee)}</b><span class="sm mut">fee</span></div><button class="sm2" data-a="signAbroad" data-id="${p.id}">Sign</button></div>`).join('')||'<div class="mut">No list yet. Send the scouts.</div>'}</section>`;}
  let list=s.players.filter(p=>p.tm!==s.tid&&typeof p.tm==='number');
  if(filt.team!=='all')list=list.filter(p=>p.tm===+filt.team);
  const sorts={deal:(a,b)=>(G.val(a)/G.base(a))-(G.val(b)/G.base(b)),high:(a,b)=>b.ovr-a.ovr,hot:(a,b)=>(G.val(b)/G.base(b))-(G.val(a)/G.base(a)),eu:(a,b)=>b.ovr-a.ovr};
  if(filt.sort==='eu')list=list.filter(p=>p.nat!=='CAN'&&p.nat!=='USA');
  list.sort(sorts[filt.sort]);
  return head+(G.tbButton?G.tbButton():'')+`<section class="panel"><div class="filters"><select data-a="fteam">${'<option value="all">All teams</option>'+s.teams.filter(x=>x.id!==s.tid).map(x=>`<option value="${x.id}" ${String(filt.team)===String(x.id)?'selected':''}>${x.ab} ${x.nick} (${x.rel>0?'+':''}${x.rel})</option>`).join('')}</select>
   <select data-a="fsort">${[['deal','Buy low ▼'],['hot','Sell high ▲'],['high','Top OVR'],['eu','Europeans']].map(([k,l])=>`<option value="${k}" ${filt.sort===k?'selected':''}>${l}</option>`).join('')}</select></div>${list.slice(0,24).map(p=>pRow(p,G.canTrade()||G.canPitchTrade()?'buy':'view')).join('')}</section>`;
}
function buyModal(id){
  const s=S(),p=s.players.find(x=>x.id===id),pr=G.priceBuy(p,false),sh=G.priceBuy(p,true);
  ov(`<div class="modal"><h3>${G.NATS[p.nat][0]} ${esc(p.n)}</h3><div class="mut">${p.pos} · OVR ${p.ovr} · ${p.age}y · from ${s.teams[p.tm].city} (GM ${esc(s.teams[p.tm].gm)}, relation ${s.teams[p.tm].rel})</div>
   <div class="kv"><span>Price</span><b>${G.$(pr)}</b></div><div class="kv"><span>Fair value</span><b>${G.$(G.base(p))}</b></div><div class="kv"><span>Cap hit</span><b>${G.$(p.sal)}</b></div>
   <label class="chk"><input type="checkbox" id="shady"> 🕶️ Under the table: pay ${G.$(sh)}, kickback to you; 20% caught (fine, suspension, media hit)</label>
   <button class="big" data-a="buyDo" data-id="${id}">Buy</button><button class="ghost" data-a="close">Cancel</button></div>`);}
function sellModal(id){
  const s=S(),p=s.players.find(x=>x.id===id);ui.bids=G.bids(p);ui.sellId=id;
  ov(`<div class="modal"><h3>Sell ${esc(p.n)}</h3><div class="mut">Cost basis ${G.$(p.cost||0)} · fair ${G.$(G.base(p))} · now ${G.$(G.val(p))}</div>
   ${ui.bids.map((b,i)=>`<button class="bid" ${b.refuse?'disabled':''} data-a="sellDo" data-i="${i}"><b>${s.teams[b.tid].city}</b> <span class="mut sm">GM relation ${s.teams[b.tid].rel}</span><span class="r">${b.refuse?'refuses':G.$(b.amt)}</span></button>`).join('')}
   <label class="chk"><input type="checkbox" id="shady"> 🕶️ Under the table: +10% side payment, 20% risk of getting caught</label>
   <button class="ghost" data-a="close">Cancel</button></div>`);}

/* ---------- life ---------- */
function life(){
  const s=S(),stake=s.stake,t=G.my();
  const fr=(G.freeView?G.freeView():G.FREE).map(f=>`<button class="free" data-a="free" data-id="${f.id}"><span class="fi">${f.ic}</span><span><b>${f.t}</b><br><span class="mut sm">${G.$(G.freeCost(f))}</span></span></button>`).join('');
  const ct=s.contacts.map(c=>`<div class="kv"><span>${{friend:'🍻',partner:'💞',agent:'🕴️',reporter:'🎙️'}[c.k]||'👤'} ${esc(c.n)} <span class="mut sm">${c.k}</span></span><b>${bar(c.rel)}</b>${c.rel>=55&&!(c.cd>s.week)?`<button class="sm2" data-a="favor" data-k="${c.k}">Favor</button>`:`<span class="sm mut" style="width:52px;text-align:right">${c.rel}</span>`}</div>`).join('');
  const riv=s.teams.filter(x=>x.id!==s.tid&&Math.abs(x.rel)>=4).sort((a,b)=>Math.abs(b.rel)-Math.abs(a.rel)).slice(0,4).map(x=>`<div class="kv"><span>📞 ${esc(x.gm)} <span class="mut sm">${x.ab} GM</span></span><b class="${x.rel>0?'g':'r'}">${x.rel>0?'+':''}${x.rel}</b></div>`).join('');
  return `${G.v2love?G.v2love():''}${G.lifeMoney?G.lifeMoney():''}<section class="panel"><h3>Free time <span class="mut sm">(as often as you like; repeats pay less)</span></h3><div class="grid2">${fr}</div>${ui.lifeMsg?`<div class="msg">${esc(ui.lifeMsg)}</div>`:''}</section>
  <section class="panel"><h3>Contacts</h3>${ct}<div class="mut sm">At 55+ a contact will do you a favor (reporter, agent, friend, partner). Rival GMs below remember how you treated them.</div>${riv||'<div class="mut sm">No rival relationships yet.</div>'}</section>
  <section class="panel"><h3>Equity</h3><div class="kv"><span>Valuation (${t.nick})</span><b>${G.$(t.val)}</b></div><div class="kv"><span>Your stake</span><b>${stake.pct}% (${G.$(G.stakeVal())})</b></div><div class="mut sm">Buy a 0.1% slice at the current valuation (${G.$(t.val*0.001)}). Winning, TV deals and fans move the price.</div>
  <div class="row"><button class="big2" data-a="buyStake">Buy 0.1%</button><button class="big2 ghost" data-a="sellStake" ${stake.pct>0?'':'disabled'}>Sell stake</button></div></section>`;}

/* ---------- chirp ---------- */
function chirp(){
  const s=S();
  return `<section class="panel"><div class="kv"><span>Chirp followers</span><b>${s.fol.toLocaleString()}</b></div>
  <div class="grid2"><button class="free" data-a="post" data-k="hype">🔥 Hype post</button><button class="free" data-a="post" data-k="joke">😂 Joke</button><button class="free" data-a="post" data-k="brag">😎 Humblebrag</button><button class="free" data-a="post" data-k="clap" ${G.hasHostile()?'':'disabled'}>💥 Clap back</button><button class="free" data-a="post" data-k="burner">🕶️ Burner account</button><button class="free" data-a="post" data-k="silent">🤐 Stay silent</button></div>
  ${lastChirp?`<div class="msg">${esc(lastChirp)}</div>`:''}<div class="mut sm">2 posts per week. Stress &gt; 65 raises meltdown risk. Trending rumors move player prices.</div></section>
  <section class="panel"><h3>Feed</h3>${feedHtml(18)}</section>`;}

/* ---------- league ---------- */
function league(){
  const s=S(),conf=ui.lg;
  const rows=s.teams.filter(t=>t.conf===conf).sort((a,b)=>G.pts(b)-G.pts(a)||b.w-a.w).map((t,i)=>`<tr class="${t.id===s.tid?'me':''}"><td>${i+1}</td><td style="color:${t.col}">●</td><td class="tl">${t.city} ${t.nick}</td><td>${G.rec(t)}</td><td><b>${G.pts(t)}</b></td><td>${Math.round(G.trat(t.id))}</td></tr>`).join('');
  const po=s.po;let ptxt='';if(po){ptxt=`<section class="panel"><h3>Playoffs</h3><div>${po.champ!=null?`🏆 Champions: <b>${s.teams[po.champ].city} ${s.teams[po.champ].nick}</b>`:`Round: ${G.RN[Math.min(3,po.round)]||'—'}`} ${po.rline?`<div class="mut sm">${esc(po.rline)}</div>`:''}</div></section>`;}
  return `<div class="seg"><button data-a="lg" data-k="0" class="${conf===0?'on':''}">East</button><button data-a="lg" data-k="1" class="${conf===1?'on':''}">West</button></div>${ptxt}<section class="panel"><table class="tbl"><tr><th>#</th><th></th><th class="tl">${G.LG}</th><th>W-L-OT</th><th>PTS</th><th>RTG</th></tr>${rows}</table><div class="mut sm">Top 8 per conference make the playoffs. RTG = team rating from rosters.</div></section>`;}

/* ---------- me ---------- */
function me(){
  const s=S(),t=G.my(),l=G.revLines(),ct=t.ct;
  const rg=r=>`<span class="rung ${r===s.role?'on':G.tier()>R[r].tier?'done':''}">${R[r].t}</span>`;
  const ladder=(R[s.role].tr==='c'?['videoCoach',['asstCoach','ahlCoach'],'headCoach','gm','president','owner']:['scout','dirScout','agm','gm','president','owner']).map(r=>Array.isArray(r)?`<span class="rungb">${r.map(rg).join('<small>or</small>')}</span>`:rg(r)).join('<i>›</i>');
  const offers=s.offers.map((o,i)=>`<div class="prow"><div class="pi"><b>${R[o.role].t}</b> <span class="tag ${o.tag}">${o.tag}</span><br><span class="mut sm">${o.desc} · ${G.$(o.pay)}/yr${o.free?' · no permission needed':''}</span></div><button class="sm2" data-a="offer" data-i="${i}">Take</button></div>`).join('');
  const hist=s.seasonHist.map(h=>`<div class="kv"><span>S${h.season} ${h.team} · ${h.role}${h.god?' <span class="god">God Mode</span>':''}</span><b>${h.rec} · ${h.po} · ${h.res}</b></div>`).join('')||'<div class="mut sm">First season in progress.</div>';
  const demo=s.job.demo?`<div class="warn">${s.job.demo.kind==='contender'?'Chasing a Cup from a lower rung (ring bonus if you win).':'Rebuilding reputation: +rep every week.'}</div>`:'';
  return `<section class="panel"><h3>Career</h3><div class="ladder">${ladder}</div>${demo}<div class="kv"><span>Boss</span><b>${esc(G.bossName())}</b></div><div class="kv"><span>Standing</span><b>${hiddenLabel()}</b></div><div class="kv"><span>Legacy</span><b>${s.legacy}</b></div>${s.tags.length?`<div class="mut sm">Tags: ${[...new Set(s.tags)].map(x=>({wonder:'Wonder kid (buzz, locker doubt)',vet:'Respected veteran',health:'Health risk',abandoned:'Abandoned his old team'}[x]||x)).join(' · ')}</div>`:''}
   <div class="row"><button class="big2" data-a="browse">Look at openings</button></div>
   <div class="row"><button class="ghost2" data-a="backstab">🔪 Backstab boss</button><button class="ghost2" data-a="leak">📰 Leak to media</button></div>${ui.meMsg?`<div class="msg">${esc(ui.meMsg)}</div>`:''}
   ${offers?`<h3>Job offers</h3>${offers}<div class="mut sm">Up = promotion · Lateral = same level (usually blocked mid-season) · Down = demotion (to chase a Cup or rebuild rep). Burned bridges shrink offers from good teams.</div>`:''}</section>
  ${G.incomeHtml?G.incomeHtml():''}${G.meMoney?G.meMoney():''}
  <section class="panel"><h3>Team books (per year)</h3><div class="kv"><span>Gate</span><b>${G.$(l.gate)}</b></div><div class="kv"><span>TV (${t.tv.type})</span><b>${G.$(l.tv)}</b></div><div class="kv"><span>Sponsors</span><b>${G.$(l.sp)}</b></div><div class="kv"><span>Concessions (beer ${'$'+t.arena.beer})</span><b>${G.$(l.conc)}</b></div><div class="kv"><span>Payroll + opex + ops budget</span><b>-${G.$(l.pay+l.opex+(l.bud||0)+(l.debt||0))}</b></div><div class="kv"><span>Season profit so far</span><b class="${t.profit>=0?'g':'r'}">${G.$(t.profit)}</b></div></section>
  ${G.webHtml?G.webHtml():''}${G.famHtml?G.famHtml():''}${G.takeoverHtml?G.takeoverHtml():''}${G.ybizHtml?G.ybizHtml():''}${G.ambHtml?G.ambHtml():''}
  ${G.v2me?G.v2me():''}${G.v2cap?G.v2cap():''}
  <section class="panel"><h3>History</h3>${hist}</section>
  <section class="panel"><h3>Settings</h3><div class="kv"><span>Text size</span></div><div class="tss">${[['n','Normal'],['l','Large'],['xl','Extra Large']].map(([k,l])=>`<button class="${G.textSize()===k?'on':''}" data-a="tsize" data-k="${k}">${l}</button>`).join('')}</div><label class="chk"><input type="checkbox" data-a="godToggle" ${s.god?'checked':''}> God Mode (editor; marks this season)</label>${s.god?'<button class="big2" data-a="godOpen">Open God Mode editor</button>':''}<div class="row"><button class="ghost2" data-a="newgame">New game</button><button class="ghost2" data-a="retire">Retire</button></div></section>`;}

/* ---------- start screen ---------- */
const LV=[['videoCoach','Grind start. Tape, tendencies, video sessions. Coach track.'],['scout','Grind start. Airports, bad arenas, scouting reports.'],['asstCoach','Mid-level coach. Bench at your back.'],['headCoach','The big whistle. Coach-track.'],['agm','Front office. Contracts, pipeline, cap. Pitches trades to the GM.'],['gm','Full trade powers. Harder: owner starts low.'],['heir','Born into it: the owner\'s kid. Cards and nepotism.'],['owner','Majority owner (51%), bought with leverage. Budgets, arena, hire/fire the GM.']];
let st={role:'videoCoach',age:22,god:false,name:'',bg:'working',cash0:null};G.startSt=()=>st;
function ageNote(){const t=R[st.role].tier,a=st.age;let n=[];if(st.role==='heir')n.push('Heir: low cash, high Dad-trust, family cards.');else{if(a<=31&&t>=3)n.push('Wonder kid: media buzz, locker-room doubt.');if(a>=55&&t>=3)n.push('Respected vet: locker +, owner +, health risk.');if(a>=58)n.push('Less runway: energy capped, health cards.');}
  n.push({videoCoach:'You control: film, pre-scouts, video sessions.',scout:'You control: region scouting, reports, your draft list.',asstCoach:'You control: special teams, D pairs, line suggestions.',ahlCoach:'You control: the AHL bench and call-up recommendations.',headCoach:'You control: lines, goalies, practice, tactics.',agm:'You control: contracts (depth), the pipeline; you pitch trades.',gm:'You control: trades, contracts, the roster.',owner:'You control: budgets, the arena, the GM and his mandate.',heir:'You control: very little. Yet.'}[st.role]||'');return n.join(' ');}
function startScreen(){
  const h=st.role==='heir';if(h){st.age=Math.min(21,Math.max(6,st.age));}else if(st.age<18)st.age=18;
  const [mn,mx]=h?[6,21]:[18,75];
  $('#main').innerHTML=`<section class="panel start"><div class="hero">${G.crest?G.crest({id:0,ab:'STL',nick:'Notes',col:'#0a3d9c',c2:'#fcb514'},64):''}<h1>Franchise <span class="gold">Ladder</span> <span class="v2b">v${G.VER||'2.4'}</span></h1><div class="mut">A ${G.LEAGUE} career. St. Louis Notes. Climb the ladder.</div></div>${G.notice?`<div class="msg">${esc(G.notice)}</div>`:''}
  <label>Your name<input id="nm" maxlength="22" placeholder="Quinn Reynolds" value="${esc(st.name)}"></label>
  <h3>Starting level</h3><div class="lv">${LV.map(([r,d])=>{const lock=false;return `<button class="lvb ${st.role===r?'on':''} ${lock?'lock':''}" data-a="lv" data-r="${r}"><b>${R[r].t}</b>${lock?' 🔒':''}<br><span class="mut sm">${d}</span></button>`;}).join('')}</div>
  <label>Starting age: <b id="agev">${st.age}</b><input type="range" id="age" min="${mn}" max="${mx}" value="${st.age}"></label><div class="mut sm" id="agen">${ageNote()}</div>
  ${G.startExtra?G.startExtra(st):''}
  <label class="chk"><input type="checkbox" data-a="startgod" ${st.god?'checked':''}> God Mode (unlock owner start, live editor)</label>${st.god&&G.startGod?G.startGod(st):''}
  <button class="big" data-a="start">Start career ▶</button>${G.hasSave&&G.S?'<button class="ghost" data-a="continue">Continue saved career</button>':''}</section>`;
  $('#age').oninput=e=>{st.age=+e.target.value;$('#agev').textContent=st.age;$('#agen').textContent=ageNote();};
  $('#nm').oninput=e=>{st.name=e.target.value;};
}

/* ---------- overlays: cards, results, review, fired ---------- */
function pump(){
  const s=S();if(!s)return;
  if(s.over)return gameOver();
  if(s.fired)return firedScreen();
  if(s.queue.length)return cardScreen(s.queue[0]);
  if(s.phase==='review'&&G.draftUI&&G.draftUI())return;
  if(s.phase==='review')return reviewScreen();
  closeOv();render();
}
function cardScreen(q){
  const c=G.getCard(q),x=q.ctx;
  ov(`<div class="card frame-choice"><span class="ribbon">${esc(c.cat||'Decision')}</span><div class="cic">${c.ic||'🃏'}</div><div class="ct">${esc(G.fill(c.ti,x))}</div><p>${esc(G.fill(c.tx,x))}</p>${c.o.map((o,i)=>`<button class="opt blue" data-a="opt" data-i="${i}"><span class="ol">${'ABCD'[i]||i+1}</span><span class="ot">${esc(G.fill(o[0],x))}</span></button>`).join('')}<button class="surp" data-a="surprise">🎲 Surprise me</button></div>`,'cardov');}
function chipsFromD(){const d=G.D,out=[];G.KEYS.forEach(k=>{if(d[k])out.push(`<span class="chip ${d[k]>0?'g':'r'}">${MI[k]} ${G.KN[k]} ${sgn(d[k])}</span>`);});
  if(d.cash)out.push(`<span class="chip ${d.cash>0?'g':'r'}">💵 ${d.cash>0?'+':'-'}${G.$(Math.abs(d.cash))}</span>`);if(d.tcash)out.push(`<span class="chip ${d.tcash>0?'g':'r'}">🏦 team ${d.tcash>0?'+':'-'}${G.$(Math.abs(d.tcash))}</span>`);if(d.stress)out.push(`<span class="chip ${d.stress<0?'g':'r'}">🔥 Stress ${sgn(d.stress)}</span>`);
  if(S().god){['perf','rep','conn'].forEach(k=>{if(d[k])out.push(`<span class="chip">${k} ${sgn(d[k])}</span>`);});}return out.join('');}
function resultScreen(res){ov(`<div class="card res frame-result"><span class="ribbon">Result</span><div class="cic">✅</div><div class="ct">Result</div><p>${esc(res)}</p><div class="chips">${chipsFromD()}</div><button class="opt" data-a="cont">Continue</button><div class="tapany">Tap anywhere to continue</div></div>`,'cardov');}
function reviewScreen(){
  const s=S(),rv=G.review(),t=G.my();
  if(s.fired)return firedScreen();
  const icon={promoted:'🎉',kept:'✅',fired:'🪓'}[rv.res];
  const hist=`<div class="kv"><span>Record</span><b>${rv.stats.rec} (${rv.stats.pts} pts)</b></div><div class="kv"><span>Playoffs</span><b>${rv.stats.champ?'🏆 CHAMPIONS':rv.stats.made?'Won '+rv.stats.won+' round(s)':'Missed'}</b></div><div class="kv"><span>Team profit</span><b>${G.$(rv.stats.prof)}</b></div><div class="kv"><span>Boss score</span><b>${rv.stats.boss}</b></div><div class="kv"><span>Net worth</span><b>${G.$(rv.stats.nw)}</b></div>`;
  const dr=rv.draft?`<h3>Draft class</h3>${rv.draft.rows.map(r=>`<div class="kv"><span>R${r.rd} ${esc(r.nm)}${r.steal?' 🎯 steal':''}</span><b class="${r.pan?'g':'r'}">${r.pan?'pans out +'+r.add:'bust'}</b></div>`).join('')}`:'';
  ov(`<div class="card rev"><div class="cic">${icon}</div><div class="ct">Season ${s.season} review${rv.god?' <span class="god">God Mode</span>':''}</div><div class="verdict ${rv.res}">${rv.res==='promoted'?'PROMOTED to '+R[rv.next].t:rv.res==='kept'?'KEPT ON':'FIRED'}</div><p>${esc(rv.txt)}</p>${hist}${G.recapHtml?G.recapHtml(rv):''}
   <h3>Boss review criteria</h3>${rv.lines.map(l=>`<div class="kv"><span>${l.ok?'✅':'❌'} ${esc(l.t)}</span></div>`).join('')}${dr}${rv.extra.map(e=>`<div class="msg">${esc(e)}</div>`).join('')}
   ${rv.res==='fired'?'':`<button class="opt gold" data-a="nextseason">Next season ▶</button>`}<button class="opt" data-a="newgame">Play again (new career)</button></div>`,'cardov');}
function firedScreen(){
  const s=S(),f=s.fired;if(!s.offers.length)G.makeOffers(true);
  ov(`<div class="card rev"><div class="cic">🪓</div><div class="ct">You're fired</div><p>${esc(f.reason)}</p><h3>Job market</h3><div class="mut sm">Lateral moves are open now. Up offers shrink with burned bridges. Down offers rebuild reputation.</div>
   ${s.offers.map((o,i)=>`<div class="prow"><div class="pi"><b>${R[o.role].t}</b> <span class="tag ${o.tag}">${o.tag}</span><br><span class="mut sm">${o.desc} · ${G.$(o.pay)}/yr</span></div><button class="sm2" data-a="offerFired" data-i="${i}">Take</button></div>`).join('')}
   <button class="opt" data-a="retire">Retire from hockey</button><button class="opt" data-a="newgame">New career</button></div>`,'cardov');}
function gameOver(){const s=S();ov(`<div class="card rev"><div class="cic">🏁</div><div class="ct">Career over</div><p>${esc(s.name)} retired at ${s.age} after ${s.season} season(s). Legacy ${s.legacy}, net worth ${G.$(G.netWorth())}.</p>${s.seasonHist.map(h=>`<div class="kv"><span>S${h.season} ${h.team} ${h.role}</span><b>${h.rec} ${h.po} ${h.res}</b></div>`).join('')}<button class="opt gold" data-a="newgame">Play again</button></div>`,'cardov');}

/* ---------- god mode ---------- */
function godOpen(){
  const s=S(),tm=s.teams.map(t=>`<option value="${t.id}">${t.ab} ${t.nick}</option>`).join('');
  const sl=(k,l,v,mn,mx,stp)=>`<label class="gf">${l}<input type="number" data-g="${k}" value="${v}" ${mn!=null?`min="${mn}" max="${mx}"`:''} step="${stp||1}"></label>`;
  const pl=s.players.filter(p=>typeof p.tm==='number').sort((a,b)=>b.ovr-a.ovr).slice(0,120).map(p=>`<option value="${p.id}">${p.n} (${s.teams[p.tm].ab} ${p.ovr})</option>`).join('');
  const cards=G.DECK.map(c=>`<option value="${c.id}">${c.ti}</option>`).join('');
  ov(`<div class="modal god"><h3>God Mode <span class="god">God Mode</span></h3><div class="mut sm">Edits apply live. This season is marked.</div>
  <h4>Meters</h4><div class="g2">${G.KEYS.map(k=>sl('m.'+k,G.KN[k],Math.round(s.m[k]),0,100)).join('')}</div>
  <h4>You</h4><div class="g2">${G.moneyField?G.moneyField('Cash',s.cash,'data-g="cash"'):sl('cash','Cash ($M)',s.cash,null,null,0.01)}${sl('age','Age',s.age,0,110)}${sl('stress','Stress',Math.round(s.stress),0,100)}${sl('fol','Followers',s.fol)}${sl('h.perf','Performance',Math.round(s.h.perf),0,100)}${sl('h.rep','Reputation',Math.round(s.h.rep),0,100)}${sl('h.conn','Connections',Math.round(s.h.conn),0,100)}${sl('week','Week',s.week,0,30)}${sl('capspace','Cap space ($M)',+(G.cap()-G.payroll(s.tid)).toFixed(1),null,null,0.5)}${sl('stake.pct','Your stake %',s.stake.pct,0,100,0.1)}${sl('tcash','Team budget ($M)',G.my().cash,null,null,1)}</div>
  <label class="gf">Role<select data-g="role">${Object.keys(R).map(r=>`<option value="${r}" ${r===s.role?'selected':''}>${R[r].t}</option>`).join('')}</select></label>
  <h4>Team rating</h4><div class="g2"><label class="gf">Team<select id="gt">${tm}</select></label><label class="gf">Rating adj (±)<input type="number" id="gtv" value="0" step="1"></label></div><button class="sm2" data-a="godTeam">Apply rating adj</button>
  <h4>Standings</h4><div class="g2"><label class="gf">Team<select id="gs">${tm}</select></label><label class="gf">W<input id="gsw" type="number" value="0"></label><label class="gf">L<input id="gsl" type="number" value="0"></label><label class="gf">OTL<input id="gso" type="number" value="0"></label></div><button class="sm2" data-a="godStand">Set record</button>
  <h4>Player</h4><div class="g2"><label class="gf">Player<select id="gp">${pl}</select></label><label class="gf">OVR<input id="gpo" type="number" value="75"></label><label class="gf">Value ×<input id="gpv" type="number" value="1" step="0.1"></label></div><button class="sm2" data-a="godPlayer">Apply to player</button>
  <h4>Rival GM relation</h4><div class="g2"><label class="gf">Team<select id="gr">${tm}</select></label><label class="gf">Score<input id="grv" type="number" value="0" min="-100" max="100"></label></div><button class="sm2" data-a="godRel">Set relation</button>
  ${G.godExtra?G.godExtra():''}<h4>Force a card</h4><select id="gc">${cards}</select><button class="sm2" data-a="godCard">Trigger card</button>
  <button class="big" data-a="close">Done</button></div>`);
}
function godMark(){const s=S();s.god=true;s.ss.godUsed=true;}
function godSet(k,v){
  const s=S();godMark();v=+v;if(isNaN(v)&&k!=='role'){return;}
  if(G.godSet2&&G.godSet2(k,v))return header();
  if(k==='role'){s.role=arguments[1];G.syncStaff();}
  else if(k==='capspace'){s.godCap=(s.godCap||0)+(v-(G.cap()-G.payroll(s.tid)));}
  else if(k==='tcash'){G.my().cash=v;}
  else if(k==='stake.pct'){s.stake.pct=v;s.stake.tid=s.tid;G.my().ct.you=v;}
  else{const p=k.split('.');let o=s;for(let i=0;i<p.length-1;i++)o=o[p[i]];o[p[p.length-1]]=v;}
  header();
}

/* ---------- actions ---------- */
function act(a,d,el){
  const s=S();
  switch(a){
  case 'tab':if(G.onTab)G.onTab(tab,d.k);tab=d.k;ui.meMsg='';render();window.scrollTo(0,0);break;
  case 'advance':if(!s.queue.length&&!s.fired){if(s.phase==='review'){pump();break;}if(G.preAdvance&&G.preAdvance())break;G.nextWeek();ui.lifeMsg='';ui.tradeMsg='';G.save();render();pump();}else pump();break;
  case 'opt':{const q=s.queue.shift();const r=G.choose(q,+d.i);G.save();resultScreen(r.res);break;}
  case 'cont':G.resetD();G.save();pump();break;
  case 'tsub':tsub=d.k;render();break;
  case 'buyOpen':buyModal(d.id);if(G.navPush)G.navPush();break;
  case 'buyDo':{const r=G.buy(d.id,$('#shady').checked);ui.tradeMsg=r.m;closeOv();toast(r.m);render();pump();break;}
  case 'sellOpen':sellModal(d.id);if(G.navPush)G.navPush();break;
  case 'sellDo':{const b=ui.bids[+d.i];const r=G.sell(ui.sellId,b,$('#shady').checked);ui.tradeMsg=r.m;closeOv();toast(r.m);render();pump();break;}
  case 'scoutAbroad':{const r=G.scoutAbroad();ui.tradeMsg=r.m;toast(r.m);render();break;}
  case 'signAbroad':{const r=G.signAbroad(d.id);ui.tradeMsg=r.m;toast(r.m);render();break;}
  case 'free':{const r=G.doFree(d.id);ui.lifeMsg=r.m;toast(r.m);render();pump();break;}
  case 'favor':{const r=G.favor(d.k);ui.lifeMsg=r.m;toast(r.m);render();break;}
  case 'buyStake':{const r=G.buyStake();toast(r.m);render();break;}
  case 'sellStake':{const r=G.sellStake();toast(r.m);render();break;}
  case 'post':{const r=G.postAct(d.k);lastChirp=r.res;toast(r.res);render();pump();break;}
  case 'lg':ui.lg=+d.k;render();break;
  case 'browse':{if(s.phase==='po'){ui.meMsg='Wait until the offseason. Playoffs are a bad time to job-hunt.';render();break;}G.makeOffers(false);ui.meMsg=s.offers.length?'Openings found. Up moves usually need permission; Down moves do not.':'Nothing out there.';render();break;}
  case 'offer':{const o=s.offers[+d.i];const m=G.permFlow(o);ui.meMsg=m;render();pump();break;}
  case 'offerFired':{const o=s.offers[+d.i];const wasSeason=s.fired&&s.fired.season;G.takeJob(o);G.save();if(wasSeason&&s.phase==='review'){G.continueSeason();}render();pump();break;}
  case 'backstab':{const r=G.backstab();ui.meMsg=r.m;render();pump();break;}
  case 'leak':{const r=G.leakMedia();ui.meMsg=r.m;render();pump();break;}
  case 'nextseason':G.continueSeason();G.save();closeOv();render();pump();break;
  case 'retire':if(confirm('Retire from hockey?')){G.retire();pump();}break;
  case 'newgame':if(!s||s.over||s.phase==='review'||confirm('Start a new career? Current save will be replaced.')){G.clear();G.hasSave=false;closeOv();render();}break;
  case 'close':closeOv();render();break;
  case 'godOpen':godOpen();if(G.navPush)G.navPush();break;
  case 'skipOpen':if(G.skipModal)G.skipModal();break;
  case 'skip':{closeOv();const r=G.skip(d.k);ui.lifeMsg='';ui.tradeMsg='';G.save();render();pump();toast(r.msg);break;}
  case 'tsize':G.setTextSize(d.k);render();break;
  default:if(G.act2)G.act2(a,d,el);break;
  case 'godTeam':{godMark();G.S.teams[+$('#gt').value].adj+=+$('#gtv').value;toast('Rating adjusted.');break;}
  case 'godStand':{godMark();const t=G.S.teams[+$('#gs').value];t.w=+$('#gsw').value;t.l=+$('#gsl').value;t.otl=+$('#gso').value;toast('Record set.');break;}
  case 'godPlayer':{godMark();const p=G.S.players.find(x=>x.id===$('#gp').value);p.ovr=+$('#gpo').value;p.gm=+$('#gpv').value;p.inj=0;toast('Player edited.');break;}
  case 'godRel':{godMark();G.S.teams[+$('#gr').value].rel=+$('#grv').value;toast('Relation set.');break;}
  case 'godCard':{godMark();const id=$('#gc').value;G.S.ss.seen[id]=0;G.draw(id);const q=G.S.queue.pop();G.S.queue.unshift(q);closeOv();pump();break;}
  case 'lv':st.role=d.r;if(d.r==='heir')st.age=14;else if(st.role!=='heir'&&st.age<18)st.age=22;startScreen();break;
  case 'start':{
    const nm=($('#nm')?$('#nm').value:st.name).trim()||'Rookie';G.newGame({name:nm,role:st.role,age:st.age,god:st.god,bg:st.bg==='random'?['broke','working','comfortable','trust'][Math.floor(Math.random()*4)]:(st.bg||'working'),cash0:st.god&&st.cash0!=null&&st.cash0!==''?+st.cash0:null});G.hasSave=true;tab='hub';ui.meMsg='';ui.tradeMsg='';G.save();render();pump();break;}
  case 'continue':G.load();tab='hub';render();pump();break;
  }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;if(b.tagName==='INPUT'||b.tagName==='SELECT')return;act(b.dataset.a,b.dataset,b);});
document.addEventListener('change',e=>{const el=e.target,a=el.dataset.a,g=el.dataset.g;
  if(el.dataset.a2&&G.change2){G.change2(el);}
  else if(a==='fteam'){filt.team=el.value;render();}else if(a==='fsort'){filt.sort=el.value;render();}
  else if(a==='godToggle'){const s=S();s.god=el.checked;s.godOn=el.checked;if(el.checked)s.ss.godUsed=true;render();}
  else if(a==='startgod'){st.god=el.checked;if(!st.god&&st.role==='owner')st.role='videoCoach';startScreen();}
  else if(g){if(g==='role')godSet('role',el.value);else godSet(g,el.value);}
});
G.init=()=>{try{G.hasSave=G.hasAnySave();if(G.hasSave&&G.load()){render();pump();if(G.notice)toast(G.notice);}else{G.hasSave=false;render();}}catch(e){console.error(e);try{const v=localStorage.getItem(G.SKEY);if(v)localStorage.setItem('nhlsim_backup_'+Date.now(),v);localStorage.removeItem(G.SKEY);}catch(x){}G.S=null;G.hasSave=false;try{render();}catch(x){}}if(G.navInit)G.navInit();
  if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});};
G.pump=pump;G.act=act;
G.uiH={toast,ov,closeOv,render,pump,bar,feedHtml,ui,get tab(){return tab;},set tab(v){tab=v;},get tsub(){return tsub;},set tsub(v){tsub=v;}};
})(window.G=window.G||{});
