/* v2 UI: action-phase hub, dashboard, team screens (roster/lines/pipeline/FA/scouting), negotiation, dating, owner/business,
   season recap, draft board, God Mode extras, CSS/SVG crests, haptics, swipe gestures and in-game back navigation. */
(function(G){
'use strict';
const H=()=>G.uiH,S=()=>G.S,R=G.ROLES;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=s=>document.querySelector(s);
const toast=m=>H().toast(m),ov=(h,c)=>{H().ov(h,c);G.navPush();},closeOv=()=>H().closeOv(),render=()=>H().render(),pump=()=>H().pump();
const bar=(v,c)=>H().bar(v,c);
const MI={owner:'👔',locker:'🏒',fans:'📣',media:'📰',family:'🏠'},SH={owner:'Owner',locker:'Room',fans:'Fans',media:'Media',family:'Family'};
const RC={owner:'#f3c53d',locker:'#6aa0ff',fans:'#ff8a5c',media:'#b07cff',family:'#3ddc97'};
const lvlName={NHL:'NHL',AHL:'AHL',ECHL:'ECHL',JR:'Junior/NCAA'};

/* ---------- crest (pure SVG, no real logos) ---------- */
G.crest=(t,sz)=>{const c1=t.col,c2=t.c2||'#f3c53d',v=t.id%4,sh='M20 1L38 6v16c0 12-8 19-18 23C10 41 2 34 2 22V6z';
  const pat=[`<path d="M0 17h40v8H0z" fill="${c2}"/>`,`<path d="M0 6l20 13L40 6v8L20 27 0 14z" fill="${c2}"/>`,`<path d="M0 34L40 10v8L0 42z" fill="${c2}"/>`,`<circle cx="20" cy="22" r="10" fill="none" stroke="${c2}" stroke-width="3"/>`][v];
  return `<svg class="crest" width="${sz}" height="${Math.round(sz*1.15)}" viewBox="0 0 40 46" role="img" aria-label="${esc(t.nick)} crest"><defs><clipPath id="cs${t.id}-${sz}"><path d="${sh}"/></clipPath></defs><path d="${sh}" fill="${c1}"/><g clip-path="url(#cs${t.id}-${sz})" opacity=".92">${pat}</g><path d="${sh}" fill="none" stroke="${c2}" stroke-width="2.2"/><text x="20" y="${v===1?37:26.5}" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="900" font-size="10.5" fill="#fff" stroke="#000a" stroke-width="2.6" paint-order="stroke">${t.ab}</text></svg>`;};

/* ---------- dashboard + hub ---------- */
const ring=(k,v)=>`<div class="ring${v<25?' low':''}" style="--v:${Math.round(v)};--rc:${RC[k]}"><div><span>${MI[k]}</span><b>${Math.round(v)}</b></div><small>${SH[k]}</small></div>`;
G.dash=()=>{const s=S(),t=G.my(),room=G.capRoom();
  return `<section class="panel dash"><div class="rings">${G.KEYS.map(k=>ring(k,s.m[k])).join('')}</div>
   <div class="money"><div><small>Cash</small><b class="gold">${G.$(s.cash)}</b></div>${G.tier()>=3||s.god?`<div><small>Team budget</small><b>${G.$(t.cash)}</b></div><div><small>Cap room</small><b class="${room<0?'r':''}">${G.$(room)}</b></div>`:`<div><small>${G.incomeInfo&&s.role==='heir'?'Allowance':'Salary'}</small><b>${G.incomeInfo?G.$(G.incomeInfo().yr+(G.incomeInfo().side||0)):G.$(G.ROLES[s.role].pay*(s.job.raise||1))}/yr</b></div><div><small>Monthly net</small><b>${(()=>{const f=G.flow(),n=f.inc.reduce((a,x)=>a+x[1],0)-f.out.reduce((a,x)=>a+x[1],0);return (n<0?'-':'+')+G.$(Math.abs(n));})()}</b></div>`}<div><small>Net worth</small><b>${G.$(G.netWorth())}</b></div></div>
   <div class="mini"><span>⚡ Energy ${Math.round(s.energy)}</span><span>🔥 Stress ${Math.round(s.stress)}</span>${s.hot?'<span class="hot">🌡️ Hot seat</span>':''}${s.notice?'<span class="hot">⚠️ On notice</span>':''}${G.comp().length?`<span class="hot">🚫 ${esc(G.comp()[0])}</span>`:''}</div></section>`;};
const COMMON=['press','pitchOwner','network','rest'];
G.v2hub=()=>{const s=S(),t=G.my(),rk=s.teams.filter(x=>x.conf===t.conf).sort((a,b)=>G.pts(b)-G.pts(a)||b.w-a.w).findIndex(x=>x.id===t.id)+1,po=s.po;
  const status=s.phase==='reg'?(s.week===0?`Preseason · ${t.city} ${t.nick} · off-season window (FA, extensions, buyouts)`:`Week ${s.week}/${G.REG} · ${G.rec(t)} · ${G.pts(t)} pts · #${rk} ${t.conf?'West':'East'}`+(s.week<=G.DEADLINE?` · deadline in ${G.DEADLINE-s.week}w`:' · deadline passed')):s.phase==='po'?`${G.RN[Math.min(3,po.round)]||'Playoffs'} ${po.alive?'— still alive':'— eliminated'}`:'Season complete';
  const lw=(s.ss&&s.ss.lastWeek||[]).map(g=>`<span class="chip ${g.won?'g':'r'}">${g.won?'W':g.ot?'OTL':'L'} ${g.sc} ${g.opp}${g.ot?' OT':''}</span>`).join('');
  const adv=s.phase==='review'?'Season review ▶':s.phase==='po'?`Play ${G.RN[Math.min(3,po.round)]} ▶`:s.week===0?'Start the season ▶':`End week ${s.week+1} ▶`;
  const ax=G.axFor(s).slice().sort((a,b)=>COMMON.includes(a.id)-COMMON.includes(b.id));
  const done=G.weekCount();
  const log=(s.alog||[]).filter(x=>x.w===s.week).slice(0,6).map(x=>`<div class="alog"><b>${esc(x.t)}</b> ${esc(x.m)}</div>`).join('');
  const gr=G.objGrade();
  return `${G.dash()}
  <section class="panel"><div class="sm mut">${status}</div><div class="chips">${lw||'<span class="mut sm">No games yet. Do what you like, then advance.</span>'}</div>${(s.ss&&s.ss.lastWeek||[]).filter(g=>g.note).slice(0,1).map(g=>`<div class="mut sm">🥅 ${esc(g.note)}</div>`).join('')}</section>
  <section class="panel actp"><div class="acth"><h3>Your move</h3><span class="ap">${done?`<b>${done}</b> done this week`:'Free play'}</span></div>
   <div class="mut sm">Do as much or as little as you like. Time only moves when you press End week. Repeating the same thing pays less, and big moves need a cooldown.</div>
   <div class="axg">${ax.map(a=>`<button class="ax" data-a="ax" data-id="${a.id}" ${(G.coolLeft(a.id)||s.phase==='review')?'disabled':''}><span class="axi">${G.ico?G.ico(a.ic):a.ic}</span><span class="axt"><b>${a.t}</b><small>${a.d}</small></span><em>${G.coolLeft(a.id)?'⏳ '+G.coolLeft(a.id)+'w':(s.wa['ax:'+a.id]?'×'+s.wa['ax:'+a.id]:'')}</em></button>`).join('')}</div>
   ${log?`<h4>This week</h4>${log}`:''}</section>
  ${G.briefHtml?G.briefHtml():''}
  ${G.heirPathHtml?G.heirPathHtml():''}
  ${G.incomeHtml?G.incomeHtml():''}
  ${G.splitHtml?G.splitHtml():''}
  ${G.advHtml?G.advHtml():''}
  <div class="advbar"><button class="big" data-a="advance">${adv}</button><button class="skipb" data-a="skipOpen" aria-label="Skip ahead">⏩<small>Skip</small></button></div>
  <div class="two"><section class="panel"><h3>Board objectives ${G.objLate()?`<span class="grade g${gr.letter}">${gr.letter}</span>`:'<span class="tagi Medium">in progress</span>'}</h3>${gr.rows.map(o=>`<div class="kv"><span>${o.part>=1?'✅':G.objLate()?(o.part>=0.5?'🟡':'⬜'):'⏳'} ${esc(o.t)} <span class="tagi ${o.imp}">${o.imp}</span></span><b class="sm">${esc(o.txt)}</b></div>`).join('')}<div class="mut sm">${G.objLate()?'':'Letter grade appears from week 20. '}Graded at season's end. Feeds your boss review with your whole body of work.</div></section>
   <section class="panel"><h3>Latest on Chirp</h3>${H().feedHtml(3)}</section></div>`;};

/* ---------- generic pickers & action plumbing ---------- */
function pickModal(a,ps){ov(`<div class="modal"><h3>${a.ic} ${esc(a.t)}</h3><div class="mut sm">${esc(a.d)} </div><div class="plist">${ps.map(p=>`<button class="pk" data-a="axDo" data-id="${a.id}" data-k="${esc(p.k)}"><b>${esc(p.l)}</b><small>${esc(p.s||'')}</small></button>`).join('')}</div><button class="ghost" data-a="close2">Cancel</button></div>`);}
function runAX(id,k){const r=G.doAX(id,k);if(!r.ok){toast(r.m||'Not now.');return;}closeOv();toast(r.m);G.buzz(10);
  if(r.ui==='nego')return negoModal();if(r.ui==='calls')return callsModal(r.m);render();pump();}
function ticketsModal(){const s=S(),b=s.biz;ov(`<div class="modal"><h3>🎟️ Ticket & concession prices</h3><div class="mut sm">Market reference: $${G.tixRef()} avg ticket. Higher prices = more per head, fewer heads, grumpier fans.</div>
  <label class="gf">Average ticket: $<b id="tv">${b.tix}</b><input type="range" id="tix" min="40" max="260" step="1" value="${b.tix}"></label><input type="text" inputmode="decimal" class="sldin" data-sync="tix" aria-label="Type ticket price" value="${b.tix}">
  <label class="gf">Concession prices ×<b id="cv">${b.conc.toFixed(2)}</b><input type="range" id="conc" min="0.8" max="1.4" step="0.05" value="${b.conc}"></label><input type="text" inputmode="decimal" class="sldin" data-sync="conc" aria-label="Type concession multiplier" value="${b.conc}">
  <div class="msg" id="proj"></div><button class="big" data-a="tixDo">Set prices</button><button class="ghost" data-a="close2">Cancel</button></div>`);
  const upd=()=>{const t=+$('#tix').value,c=+$('#conc').value;$('#tv').textContent=t;$('#cv').textContent=c.toFixed(2);const a=G.attendanceFor(t,c);$('#proj').textContent=`Projected crowd ${a.toLocaleString()} · gate ≈ ${G.$(a*t*41/1e6)}/yr`;};$('#tix').oninput=upd;$('#conc').oninput=upd;upd();}
function budgetModal(){const s=S(),b=s.bud,own=s.role==='owner';ov(`<div class="modal"><h3>📊 Budget allocation</h3><div class="mut sm">Ops budget ${G.$(s.budTot)}/yr. Scouting = faster prospect reads. Training = development + faster injury recovery. Facilities = attendance + FA appeal. Marketing = sponsors + fans.</div>
  ${['scout','train','fac','mkt'].map(k=>`<label class="gf">${{scout:'🔭 Scouting',train:'🏋️ Training',fac:'🏟️ Facilities',mkt:'📣 Marketing'}[k]}: <b id="b${k}v">${b[k]}</b>%<input type="range" id="b${k}" min="0" max="70" value="${b[k]}"></label><input type="text" inputmode="decimal" class="sldin" data-sync="b${k}" aria-label="Type ${k} share">`).join('')}
  ${own?`<label class="gf">Total ops budget $M/yr<input type="number" id="btot" min="6" max="30" value="${s.budTot}"></label>`:''}
  <button class="big" data-a="budDo">Set budget</button><button class="ghost" data-a="close2">Cancel</button></div>`);
  ['scout','train','fac','mkt'].forEach(k=>{$('#b'+k).oninput=e=>{$('#b'+k+'v').textContent=e.target.value;};});}
function negoModal(msg){const s=S(),n=s.nego;if(!n){closeOv();render();pump();return;}const p=G.negoP();if(!p){s.nego=null;closeOv();render();return;}
  const yrs=[1,2,3,4,5,6,7,8].map(y=>`<option ${y===n.yrs?'selected':''}>${y}</option>`).join('');const pk=p.pos==='G'?'starter':p.pos==='D'?'top4':'top6';
  ov(`<div class="modal nego"><h3>✍️ ${n.src==='fa'?'Free agent':'Contract extension'}: ${esc(p.n)}</h3><div class="mut sm">${G.NATS[p.nat][0]} ${p.pos} · OVR ${p.ovr} · age ${p.age}${n.src==='fa'?'':' · morale '+Math.round(p.mor)} · agent: <b>${n.agent}</b></div>
   <div class="kv"><span>Their ask</span><b class="gold">${G.$(n.ask)} × ${n.yrs} yrs</b></div><div class="kv"><span>Current deal</span><b>${n.src==='fa'?'—':G.$(p.sal)+' · '+p.yrs+'y'}</b></div><div class="kv"><span>Cap room now</span><b>${G.$(G.capRoom())}</b></div>
   ${n.bluff?`<div class="msg">${esc(msg||'')}</div><div class="row"><button class="big2" data-a="negoBluff" data-k="1">Call the bluff</button><button class="big2 ghost2" data-a="negoBluff" data-k="0">Match it</button></div>`:
   `${G.sldHtml?G.sldHtml({id:'nego',label:'Your offer ($M/yr)',min:0.775,max:+(n.ask*1.4).toFixed(2),value:+(n.ask*0.94).toFixed(2)}):''}<input type="hidden" id="ns" value="${(n.ask*0.94).toFixed(2)}">
   <div class="g2"><label class="gf">Years<select id="ny">${yrs}</select></label>
    <label class="gf">Signing bonus<select id="nb"><option value="0">None</option><option value="1">25% up front</option><option value="2">50% up front</option></select></label>
    <label class="gf">Promise<select id="np"><option value="">None</option><option value="${pk}">${pk==='top6'?'Top-six role':pk==='top4'?'Top-four minutes':'Starter\'s net'}</option><option value="ice">Regular spot</option></select></label></div>
    <label class="chk"><input type="checkbox" id="nt"> No-trade clause (NTC)</label><label class="chk"><input type="checkbox" id="nm"> No-movement clause (NMC: no trades, no waivers)</label>
    ${msg?`<div class="msg">${esc(msg)}</div>`:''}<button class="big" data-a="negoOffer">Make the offer</button>`}
   <div class="mut sm">${n.log.map(esc).join('<br>')}</div><button class="ghost" data-a="negoWalk">Walk away</button></div>`);}
function callsModal(m){const s=S(),c=s.calls;if(!c){render();pump();return;}const t=s.teams[c.tid];const pr=p=>`${G.NATS[p.nat][0]} <b>${esc(p.n)}</b> <span class="mut sm">${p.pos} ${p.ovr} · ${p.age}y · ${G.$(p.sal)}×${p.yrs}</span>`;
  ov(`<div class="modal"><h3>📞 ${esc(t.gm)} · ${t.city} ${t.nick}</h3><div class="mut sm">${esc(m||'')} Relation ${t.rel}. Cap room ${G.$(G.capRoom())}.</div>
   ${c.offers.map((o,i)=>{const y=G.P(o.give),x=G.P(o.get);if(!y||!x)return '';return `<div class="deal"><div>You give: ${pr(y)}</div><div>You get: ${pr(x)}</div><div class="mut sm">${o.cash>0?'You add '+G.$(o.cash)+' of budget':o.cash<0?'They add '+G.$(-o.cash):'Straight swap'}</div><button class="sm2" data-a="swapDo" data-i="${i}">Accept framework</button></div>`;}).join('')||'<div class="mut">Nothing that works for both sides.</div>'}
   <button class="ghost" data-a="close2">Hang up</button></div>`);}

/* ---------- team screens ---------- */
const inj=p=>p.inj>0?`<span class="bd r">🤕 ${esc(p.injT||'hurt')} ${p.inj}w</span>`:'';
const badges=p=>`${inj(p)}${p.ltir?'<span class="bd">LTIR</span>':''}${p.nmc?'<span class="bd">NMC</span>':p.ntc?'<span class="bd">NTC</span>':''}${p.elc?'<span class="bd">ELC</span>':''}${S().expiring.includes(p.id)?'<span class="bd r">UNSIGNED</span>':''}${S().capt===p.id?'<span class="bd g">C</span>':''}${p.form>0.5?'🔥':p.form<-0.5?'🧊':''}`;
const mor=p=>p.mor>=70?'😀':p.mor>=45?'🙂':p.mor>=25?'😕':'😡';
function pLine(p){return `<button class="prow pb" data-a="pOpen" data-id="${p.id}">${G.ovrB(p.ovr,p.age<=24?Math.min(99,p.pot+(p.id.charCodeAt(1)%5)-2):0)}<span class="pi"><b>${G.NATS[p.nat][0]} ${esc(p.n)}</b> ${badges(p)}<br><span class="mut sm">${p.pos} · ${p.age}y · ${G.$(p.sal)}×${p.yrs}y · ${p.gp?p.g+'G '+p.a+'A in '+p.gp:'—'}</span></span><span class="pp">${mor(p)}<small>${Math.round(p.mor)}</small></span></button>`;}
function rosterV(){const s=S(),r=G.roster(s.tid).sort((a,b)=>(a.pos==='G')-(b.pos==='G')||b.ovr-a.ovr),act=G.active(s.tid).length,iss=G.comp();
  return `<section class="panel"><div class="kv"><span>Active roster</span><b class="${act>23?'r':''}">${act}/23</b></div>${iss.length?`<div class="warn">🚫 Not compliant: ${esc(iss.join(' · '))}. ${G.canRoster()?'Fix it or the AGM auto-fixes when you advance.':'The front office will fix it.'}</div>`:''}
   ${(s.dead||[]).length?`<div class="mut sm">Dead cap: ${s.dead.map(d=>`${esc(d.n)} ${G.$(d.amt)} (${d.yrs}y)`).join(', ')}</div>`:''}${r.map(pLine).join('')}<div class="mut sm">${G.canRoster()?'Tap a player: attributes, trade, send down, LTIR, extend, buy out. LTIR = cap relief while a player is out 4+ weeks.':'Tap a player for his attributes and contract.'}</div></section>`;}
function pModal(id){const s=S(),p=G.P(id);if(!p)return;const mine=p.tm===s.tid,cr=G.canRoster();const L=s.lines&&s.linesTid===s.tid;
  const btn=(a,l,dis)=>dis?'':`<button class="big2" data-a="${a}" data-id="${p.id}">${l}</button>`;
  ov(`<div class="modal"><div class="phead">${G.ovrB(p.ovr,p.age<=25?p.pot:0,'big')}<div><h3>${G.NATS[p.nat][0]} ${esc(p.n)} ${badges(p)}</h3><div class="mut">${p.pos} · age ${p.age} · ${lvlName[p.lvl]||p.lvl}</div></div></div>
   <div class="kv"><span>Contract</span><b>${G.$(p.sal)} × ${p.yrs}y${p.elc?' (entry-level)':''}${p.nmc?' · NMC':p.ntc?' · NTC':''}</b></div><div class="kv"><span>This season</span><b>${p.pos==='G'?(p.gs?p.gs+' GS · '+(p.gaT/p.gs).toFixed(2)+' GAA':'—'):p.gp+' GP · '+p.g+'G '+p.a+'A'}</b></div>
   ${G.attrHtml?G.attrHtml(p):''}<div class="kv"><span>Morale</span><b>${mor(p)} ${Math.round(p.mor)}</b></div>${p.age<=25?`<div class="kv"><span>Potential (your read)</span><b>~${p.pot}</b></div>`:''}${p.inj>0?`<div class="kv"><span>Injury</span><b>${esc(p.injT)} · ${G.wk(p.inj)}</b></div>`:''}
   ${mine&&p.age<=24&&p.lvl!=='NHL'&&(G.canAhl()||cr)?`<label class="gf">Development plan<select data-a2="devPlan" data-id="${p.id}">${[['bal','Balanced'],['off','Offense'],['def','Defense'],['phys','Strength']].map(([k,l])=>`<option value="${k}" ${p.plan===k?'selected':''}>${l}</option>`).join('')}</select></label>`:''}
   <div class="row wrap">${mine?[p.lvl==='NHL'?btn('pDown','⬇️ Send down',!cr):btn('pUp','⬆️ Call up',!cr),p.lvl==='NHL'&&(G.canTrade()||G.canPitchTrade())?btn('sellOpen2',G.canTrade()?'💱 Trade / sell':'💱 Pitch a trade'):'',p.inj>=4&&!p.ltir&&p.lvl==='NHL'?btn('pLtir','🩼 LTIR',!cr):'',btn('pExt','✍️ Extend',!(cr&&['gm','agm','president'].includes(s.role))),btn('pBuy','🧾 Buy out',!(cr&&(s.week===0)&&['gm','president'].includes(s.role)))].join(''):''}${s.god?`<button class="big2 ghost2" data-a="pEdit" data-id="${p.id}">✏️ Edit (God Mode)</button>`:''}</div>
   ${mine&&cr?`<div class="mut sm">${G.wvExempt(p)?'Waiver-exempt.':'Needs waivers to send down (other teams can claim him).'}</div>`:''}<button class="ghost" data-a="close2">Close</button></div>`);}
function linesV(){if(!G.canLines()&&G.linesRO)return G.linesRO();const s=S(),can=G.canLines(),L=G.lineup(s.tid),pool=G.active(s.tid).filter(G.healthy).sort((a,b)=>b.ovr-a.ovr);
  const opt=(cur,f)=>pool.filter(f).map(p=>`<option value="${p.id}" ${p.id===cur?'selected':''}>${p.ovr} ${esc(p.n.split(' ').pop().replace(/^(.{8}).+$/,'$1…'))}</option>`).join('');
  const sel=(slot,cur,f)=>`<select data-a2="lineSet" data-slot="${slot}" ${can?'':'disabled'}>${cur?'':'<option>—</option>'}${opt(cur,f)}</select>`;
  const sk=p=>p.pos!=='G',st=n=>'★'.repeat(Math.round(n*3))+'☆'.repeat(3-Math.round(n*3));
  return `<section class="panel noswipe"><h3>Lines</h3><div class="mut sm">Team rating ${G.trat(s.tid).toFixed(1)} · chemistry grows each week a line stays together (★).</div>
   ${L.F.map((l,i)=>`<div class="lrow"><b>L${i+1}<span class="chem">${st(G.lineChem(l))}</span></b>${l.map((id,k)=>sel(`F.${i}.${k}`,id,sk)).join('')}</div>`).join('')}
   ${L.D.map((l,i)=>`<div class="lrow"><b>D${i+1}<span class="chem">${st(G.lineChem(l))}</span></b>${l.map((id,k)=>sel(`D.${i}.${k}`,id,sk)).join('')}</div>`).join('')}
   <div class="lrow g"><b>G</b><span class="chem"></span>${sel('G.0.0',L.G[0],p=>p.pos==='G')}${sel('G.1.0',L.G[1],p=>p.pos==='G')}</div>
   <label class="gf">Goalie usage<select data-a2="gRot" ${can?'':'disabled'}><option value="ride" ${s.gRot==='ride'?'selected':''}>Ride the starter (fatigue builds)</option><option value="rotate" ${s.gRot==='rotate'?'selected':''}>Rotate: backup starts 1 of 3</option></select></label>
   ${can?'<button class="big2 ghost2" data-a="linesAuto">Auto-build lines by rating</button>':''}</section>`;}
function farmV(){const s=S(),o=G.org(s.tid),ahl=s.ss.ahl;return ['AHL','ECHL','JR'].map(lv=>{const r=o.filter(p=>p.lvl===lv).sort((a,b)=>b.pot-a.pot);
  return `<section class="panel"><h3>${lvlName[lv]} ${lv==='AHL'?`<span class="mut sm">record ${ahl.w}-${ahl.l}</span>`:''}</h3>${lv==='AHL'&&G.canAhl()?`<label class="gf">Affiliate focus<select data-a2="ahlFocus"><option value="dev" ${s.ahlFocus!=='win'?'selected':''}>Develop prospects</option><option value="win" ${s.ahlFocus==='win'?'selected':''}>Win now (AHL record)</option></select></label>`:''}${r.map(pLine).join('')||'<div class="mut sm">Empty.</div>'}</section>`;}).join('')+
  '<div class="mut sm pad">Under-20 junior players can only go to the NHL or back to junior (CHL rule). Entry-level deals slide a year if a teen plays under 10 NHL games.</div>';}
function faV(){const s=S(),cr=['gm','agm','president'].includes(s.role)||G.godPow();return `<section class="panel"><h3>Free agents</h3><div class="mut sm">Asks drop ~3% a week as the market dries up. ${cr?'Take your time. Asking prices still drift down.':'Market view. Signings belong to the GM\'s office.'}</div>
  ${(s.fa||[]).slice().sort((a,b)=>b.ovr-a.ovr).slice(0,30).map(p=>`<div class="prow">${G.ovrB(p.ovr)}<div class="pi"><b>${G.NATS[p.nat][0]} ${esc(p.n)}</b><br><span class="mut sm">${p.pos} · ${p.age}y</span></div><div class="pp"><b>${G.$(p.ask)}</b><small>ask</small></div>${cr?`<button class="sm2" data-a="faNego" data-id="${p.id}">Talk</button>`:''}</div>`).join('')}</section>`;}
function scoutV(){const s=S(),can=G.canScoutAssign(),regs=Object.keys(G.REGS);
  const board=s.pros.slice().sort((a,b)=>G.est(b)-G.est(a)).slice(0,25);
  return `<section class="panel"><h3>Scouting network</h3>${s.scouts.map((c,i)=>`<div class="kv"><span>🔭 ${esc(c.n)} <span class="mut sm">skill ${c.sk}</span></span>${can?`<select data-a2="scoutReg" data-i="${i}" style="width:auto">${regs.map(r=>`<option value="${r}" ${c.reg===r?'selected':''}>${r}</option>`).join('')}</select>`:`<b>${c.reg}</b>`}</div>`).join('')}
   <div class="mut sm">Scouts raise what you know about prospects in their region every week. Scouting budget: ${s.bud.scout}%.</div></section>
  <section class="panel"><h3>Draft board <span class="mut sm">(your read)</span></h3>${board.map((p,i)=>`<div class="kv">${G.ovrB(p.ovr,G.est(p))}<span>${i+1}. ${G.NATS[p.nat][0]} ${esc(p.n)} <span class="mut sm">${p.pos} · ${p.reg}${p.staked?' · ⭐ staked':''}${p.gem&&p.know>60?' · 💎':''}</span></span><b>POT ${G.est(p)}<small class="mut"> ±${G.estR(p)}</small></b></div>`).join('')}
   <div class="mut sm">± shrinks as you learn more. Visit a region (action) for big jumps.</div></section>`;}
G.uiNego=()=>negoModal();G.v2teamSub={roster:rosterV,lines:linesV,farm:farmV,fa:faV,scout:scoutV};

/* ---------- draft screen ---------- */
G.draftUI=()=>{const s=S();if(!G.canDraft()||(s.dr&&s.dr.done))return false;G.draftInit();G.draftRun();if(s.dr.done)return false;const pk=G.myPick();
  const av=G.draftAvail().sort((a,b)=>G.est(b)-G.est(a)).slice(0,14);const gone=s.dr.taken.slice(-5).map(id=>s.pros.find(p=>p.id===id)).filter(Boolean);
  H().ov(`<div class="card rev draft"><div class="cic">🎤</div><div class="ct">Draft · Round ${pk.rd}, pick #${pk.no}</div><p class="sm mut">Just taken: ${gone.map(p=>esc(p.n)).join(', ')||'—'}</p>
   ${av.map(p=>`<button class="pk pkr" data-a="draftPick" data-id="${p.id}">${G.ovrB(p.ovr,G.est(p))}<span><b>${G.NATS[p.nat][0]} ${esc(p.n)} · ${p.pos}</b><small>${p.reg} · POT ±${G.estR(p)} · known ${Math.round(p.know||0)}%${p.staked?' · ⭐ your guy':''}</small></span></button>`).join('')}
   <button class="opt" data-a="draftAuto">Auto-draft the rest (best on my board)</button></div>`,'cardov');return true;};

/* ---------- love life ---------- */
G.v2love=()=>{const s=S(),L=s.love,p=G.partner();const st={single:'Single',dating:'Dating',living:'Living together',engaged:'Engaged 💍',married:'Married 💒'}[L.status];
  const b=(k,x,l,sub)=>`<button class="free" data-a="love" data-k="${k}" data-x="${x||''}"><span><b>${l}</b><br><span class="mut sm">${sub}</span></span></button>`;
  let h=`<section class="panel love"><h3>Love life <span class="mut sm">${st}</span></h3>`;
  if(s.age<18)return `<section class="panel love"><h3>Friends & family</h3><div class="mut sm">You're ${s.age}. Dating opens at 18; bars and the dating app at 21. For now your world is school, friends, family and hockey.</div></section>`;
  if(p){const wk=G.weeksTogether();h+=`<div class="pcard"><div class="av">${['🧑','👩','👨','🧑‍🦱','👩‍🦰','🧔'][p.n.length%6]}</div><div><b>${esc(p.n)}</b>, ${p.age} · ${esc(p.job)}<br><span class="mut sm">${esc(p.trait)} · ${wk} weeks together</span>${bar(p.rel,'family')}</div><b>${Math.round(p.rel)}</b></div>
    <h4>Spend time</h4><div class="grid2">${b('date','dinner','🍝 Dinner date',''+G.$(0.0015))}${b('date','movie','🎬 Movie night','cheap')}${b('date','game','🏒 Bring her to a game','free')}${b('date','trip','🏖️ Weekend getaway',''+G.$(0.006))}${b('date','gift','🎁 Thoughtful gift',''+G.$(0.002))}${b('date','talk','💬 A real talk','free')}</div>
    <h4>Milestones</h4><div class="grid2">${L.status==='dating'?b('movein','','🏠 Ask to move in','rel 65+, 8+ weeks'):''}${['dating','living'].includes(L.status)?b('propose','','💍 Propose','rel 75+, 18+ weeks · ring '+G.$(Math.max(0.008,G.cashScale()*1.2))):''}
     ${L.status==='engaged'?b('wed','big','💒 Big wedding',''+G.$(Math.max(0.03,G.cashScale()*3)))+b('wed','small','⚖️ Courthouse + tacos','cheap'):''}${['living','married'].includes(L.status)?b('baby','','👶 Try for a baby','rel 60+'):''}${b('breakup','',L.status==='married'?'📝 Divorce':'💔 Break up','it\'s over')}</div>
    ${L.status==='engaged'?`<label class="chk"><input type="checkbox" data-a2="prenup" ${G.ui.prenup?'checked':''}> Sign a prenup (protects your cash in a divorce; she won't love it)</label>`:''}`;}
  else{if(L.cand){const c=L.cand;h+=`<div class="pcard cand"><div class="av">✨</div><div><b>${esc(c.n)}</b>, ${c.age} · ${esc(c.job)}<br><span class="mut sm">${esc(c.trait)} · met via ${c.src}</span></div></div><div class="row"><button class="big2" data-a="love" data-k="askout">Ask her out</button><button class="big2 ghost2" data-a="love" data-k="pass">Pass</button></div>`;}
    h+=`<h4>Meet someone</h4><div class="grid2">${s.age>=21?b('bar','','🍸 Hit the bar','~50%'):''}${b('friends','','👯 Friends set you up','friend trust 40+')}${s.age>=21?b('app','','📱 Dating app','swipe 3 profiles/week'):''}</div>${s.age<21?'<div class="mut sm">Bars and the dating app open at 21.</div>':''}<div class="mut sm">Team events and galas (Network action) are another way to meet people.</div>`;}
  if(L.kids.length)h+=`<h4>Kids</h4><div class="mut">${L.kids.map(k=>`👶 ${esc(k.n)} (${k.age})`).join(' · ')}</div>`;if(L.due)h+='<div class="mut sm">🍼 Baby on the way.</div>';
  if(ui2.loveMsg)h+=`<div class="msg">${esc(ui2.loveMsg)}</div>`;return h+`<div class="mut sm">Your partner notices road trips, deadline week, promotions, firings and scandals.</div></section>`;};
const ui2={loveMsg:''};
function appModal(m){const s=S(),L=s.love,c=L.deck&&L.deck[0];if(!c){closeOv();ui2.loveMsg=m||'That\'s everyone for this week.';render();return;}
  ov(`<div class="modal app"><h3>📱 Puckr <span class="mut sm">${L.deck.length} left</span></h3><div class="dcard" id="dcard"><div class="dav">${['👩','👩‍🦰','👱‍♀️','👩‍🦱','👩‍🦳','👩🏽','👩🏻'][c.n.length%7]}</div><b>${esc(c.n.split(' ')[0])}, ${c.age}</b><div class="gtag">Woman, ${c.age}</div><div>${esc(c.job)}</div><div class="mut sm">${esc(c.trait)}</div>${c.bio?`<div class="bio">“${esc(c.bio)}”</div>`:''}<div class="hint"><span>✖ swipe left</span><span>swipe right ❤️</span></div></div>
   ${m?`<div class="msg">${esc(m)}</div>`:''}<div class="row"><button class="big2 ghost2" data-a="swipe" data-k="pass">✖ Pass</button><button class="big2" data-a="swipe" data-k="like">❤️ Like</button></div><button class="ghost" data-a="close2">Done swiping</button></div>`);}

/* ---------- me: objectives, cap table, business ---------- */
G.v2cap=()=>{const s=S(),t=G.my(),ct=t.ct,c=G.control(),sel=G.sellers(),canBlock=G.tier()>=4||s.heir||s.god;
  const row=(n,p,x)=>`<div class="kv"><span>${n}</span><b>${(+p).toFixed(2).replace(/\.00$/,'')}%${x||''}</b></div>`;
  return `<section class="panel"><h3>Cap table · ${t.nick} <span class="mut sm">val ${G.$(t.val)}</span></h3>
   ${row(s.role==='owner'?`${esc(t.exOwn||'Former owner')} <span class="mut sm">former owner</span>`:`👔 ${esc(t.own)} <span class="mut sm">owner</span>`,ct.own)}
   ${ct.partners.map(p=>row(`${esc(p.n)} <span class="mut sm">${p.pers}${p.seat?' · board seat':''}</span>`,p.p)).join('')}
   ${s.trust&&s.trust.tid===s.tid?row(`🏡 Family trust <span class="mut sm">votes with you if Family ≥ 55</span>`,s.trust.pct):''}
   ${row('🧑 You',s.stake.tid===s.tid?s.stake.pct:0)}${row(`💼 Your investor group <span class="mut sm">${(s.group.inv||[]).length} investors · ${G.$(s.group.capital)} uncommitted</span>`,s.group.tid===s.tid?s.group.pct:0)}
   <div class="ctrl"><div class="cbar"><i style="width:${Math.min(100,c)}%"></i><u></u></div><b>You control ${c}%</b> <span class="mut sm">· 51% = owner</span></div>
   <div class="row wrap"><button class="big2" data-a="buyStake">Buy 0.1%</button>${canBlock?'<button class="big2" data-a="blockOpen">Buy a block…</button>':''}<button class="big2 ghost2" data-a="loan">Borrow (room ${G.$(G.loanRoom())})</button>${s.debt>0?`<button class="big2 ghost2" data-a="repay">Repay debt ${G.$(s.debt)}</button>`:''}${s.stake.pct>0?'<button class="big2 ghost2" data-a="sell1">Sell 1%</button>':''}</div>
   <div class="mut sm">Path to owner: earn, pitch investors (action), buy blocks from the owner or partners, borrow against your stake. ${sel.find(x=>x.src==='owner')&&sel.find(x=>x.src==='owner').note==='Ready to sell'?'🔑 The owner is ready to sell.':''}</div></section>`;};
G.v2me=()=>{const s=S(),t=G.my(),b=s.biz,l=G.revLines(),capc=b.cap+(b.up.seats?800:0)+(b.arena==='new'?1200:0);
  const biz=G.tier()>=4||s.god?`<section class="panel"><h3>Business ${['president','owner'].includes(s.role)?'':'<span class="mut sm">(run by the president/owner)</span>'}</h3>
   <div class="kv"><span>Attendance</span><b>${(b.att||G.attendance()).toLocaleString()} / ${capc.toLocaleString()} (${Math.round((b.att||G.attendance())/capc*100)}%)</b></div>
   <div class="kv"><span>Avg ticket · concessions</span><b>$${b.tix} · ×${b.conc.toFixed(2)}</b></div><div class="kv"><span>Concessions partner</span><b>${esc((G.CONC.find(c=>c.id===t.arena.cid)||G.CONC[1]).n)}</b></div>
   <div class="kv"><span>Budget split</span><b class="sm">🔭${s.bud.scout} 🏋️${s.bud.train} 🏟️${s.bud.fac} 📣${s.bud.mkt} of ${G.$(s.budTot)}</b></div>
   <div class="kv"><span>Arena</span><b class="sm">${b.arena==='new'?'New arena 🏟️':'Original'}${Object.keys(b.up).map(k=>' · '+G.UPG[k].n).join('')}${(b.build||[]).map(x=>' · 🚧 '+G.UPG[x.k].n).join('')}</b></div>
   <div class="kv"><span>Ops budget + debt service</span><b>-${G.$(l.bud+l.debt)}/yr</b></div><div class="kv"><span>AI GM</span><b>${esc(t.gm)} · ${t.gmSk>=75?'elite':t.gmSk>=60?'solid':'shaky'}</b></div></section>`:'';
  return biz;};
G.recapHtml=rv=>{const r=rv.recap;if(!r)return '';const dm=G.KEYS.map(k=>{const d=Math.round(r.m1[k]-r.m0[k]);return `<span class="chip ${d>=0?'g':'r'}">${MI[k]} ${d>=0?'+':''}${d}</span>`;}).join('');
  return `<div class="recap"><h3>Season recap</h3><div class="kv"><span>Goals for / against</span><b>${r.gf} / ${r.ga}</b></div>
   ${r.leaders.map((p,i)=>`<div class="kv"><span>${['🥇','🥈','🥉'][i]} ${esc(p.n)} <span class="mut sm">${p.pos}</span></span><b>${p.g}G ${p.a}A · ${p.g+p.a} pts</b></div>`).join('')}${r.goalie?`<div class="kv"><span>🥅 ${esc(r.goalie.n)}</span><b>${r.goalie.gs} GS · ${r.goalie.gaa} GAA</b></div>`:''}
   <div class="chips">${dm}<span class="chip ${r.nw1>=r.nw0?'g':'r'}">💵 net worth ${r.nw1>=r.nw0?'+':''}${G.$(r.nw1-r.nw0)}</span>${r.att?`<span class="chip">🎟️ ${r.att.toLocaleString()} avg</span>`:''}</div>
   ${r.moves.length?`<h4>Moves</h4>${r.moves.map(m=>`<div class="sm">• ${esc(m)}</div>`).join('')}`:''}${r.draft.length?`<h4>Draft class</h4><div class="sm">${r.draft.map(esc).join(' · ')}</div>`:''}
   ${r.love.length?`<h4>Life</h4>${r.love.map(m=>`<div class="sm">❤️ ${esc(m)}</div>`).join('')}`:''}${r.dev.length?`<h4>Development</h4>${r.dev.map(m=>`<div class="sm">${esc(m)}</div>`).join('')}`:''}
   ${rv.grade?`<h4>Board objectives: <span class="grade g${rv.grade.letter}">${rv.grade.letter}</span></h4>${rv.grade.rows.map(o=>`<div class="kv sm"><span>${o.part>=1?'✅':o.part>=0.5?'🟡':'❌'} ${esc(o.t)}</span><b>${esc(o.txt)}</b></div>`).join('')}<div class="kv"><span>Body-of-work score</span><b>${rv.bow}</b></div>`:''}</div>`;};

/* ---------- God Mode extras ---------- */
G.godExtra=()=>{const s=S(),sl=(k,l,v,st)=>`<label class="gf">${l}<input type="number" data-g="${k}" value="${v}" step="${st||1}"></label>`,p=G.partner();
  return `<h4>v2 systems</h4><div class="g2">${G.moneyField?G.moneyField('Set cash',s.cash,'data-g="cash"'):sl('cash','Set cash $M',+s.cash.toFixed(4),0.001)}${sl('st.pp','Power play',s.st.pp)}${sl('st.pk','Penalty kill',s.st.pk)}${sl('biz.tix','Avg ticket $',s.biz.tix)}${sl('budTot','Ops budget $M',s.budTot)}${sl('group.pct','Investor group %',s.group.pct,0.5)}${G.moneyField?G.moneyField('Group capital',s.group.capital,'data-g="group.capital"'):sl('group.capital','Group capital $M',s.group.capital,1)}${G.moneyField?G.moneyField('Personal debt',s.debt,'data-g="debt"'):sl('debt','Personal debt $M',s.debt,1)}${sl('vc.tape','Tape bank',s.vc.tape)}${p?sl('partner.rel','Partner relationship',Math.round(p.rel)):''}</div>
   <div class="row wrap">${[['reveal','Reveal all prospects'],['mor','Max morale'],['heal','Heal everyone'],['cool','Clear hot seat + notice'],['ctrl','Give me 51% control'],['meet','Meet someone'],['ap','Clear cooldowns'],['obj','Complete objectives'],['eff','Max effort score'],['eff0','Reset effort']].map(([k,l])=>`<button class="sm2" data-a="godV2" data-k="${k}">${l}</button>`).join('')}</div>`;};
G.godSet2=(k,v)=>{const s=S();if(k==='partner.rel'){const p=G.partner();if(p)p.rel=Math.max(0,Math.min(100,v));return true;}if(k==='group.pct'){s.group.tid=s.tid;s.group.pct=v;G.my().ct.grp=v;G.checkControl();return true;}return false;};

/* ---------- actions ---------- */
G.preAdvance=()=>{const s=S();if(s.phase==='review'||s.queue.length||s.fired)return false;const iss=G.canRoster()&&!s.god?G.comp():[];const ex=s.week===0&&G.canRoster()?s.expiring.length:0;
  if(!iss.length&&!ex)return false;ov(`<div class="modal"><h3>Before you advance</h3>${iss.length?`<div class="warn">🚫 Roster not compliant: ${esc(iss.join(' · '))}</div>`:''}${ex?`<div class="warn">✍️ ${ex} unsigned player(s): RFAs go to arbitration/offer sheets, UFAs hit the market when the season starts.</div>`:''}
   <button class="big" data-a="advGo">${iss.length?'Let the AGM auto-fix and advance':'Advance anyway'}</button><button class="ghost" data-a="advFix">I'll handle it</button></div>`);return true;};
G.act2=(a,d,el)=>{const s=S();
  switch(a){
  case 'ax':{const x=G.AX.find(z=>z.id===d.id);if(!x)return;if(x.nav){H().tab='trade';H().tsub=x.nav;G.navPush();render();window.scrollTo(0,0);return;}
    if(x.pick){const ps=x.pick(s);if(!ps.length)return toast('Nothing to choose right now.');return pickModal(x,ps);}if(x.ui==='tickets')return ticketsModal();if(x.ui==='budget')return budgetModal();return runAX(x.id,null);}
  case 'axDo':return runAX(d.id,d.k);
  case 'tixDo':return runAX('tickets',`${$('#tix').value}|${$('#conc').value}`);
  case 'budDo':return runAX('budget',['scout','train','fac','mkt'].map(k=>$('#b'+k).value).concat($('#btot')?[$('#btot').value]:[]).join('|'));
  case 'close2':closeOv();render();pump();return;
  case 'negoOffer':{const r=G.negoOffer({sal:+(document.querySelector('[data-sld=nego]')&&G.sldVal?G.sldVal('nego').toFixed(3):$('#ns').value),yrs:+$('#ny').value,bonus:+$('#nb').value,ntc:$('#nt').checked,nmc:$('#nm').checked,promise:$('#np').value||null});
    if(r.res==='accept'||r.res==='reject'||r.res==='x'){closeOv();toast(r.m);ui2.loveMsg='';H().ui.tradeMsg=r.m;render();pump();}else negoModal(r.m);return;}
  case 'negoBluff':{const r=G.negoBluff(d.k==='1');if(!s.nego){closeOv();toast(r.m);render();pump();}else negoModal(r.m);return;}
  case 'negoWalk':s.nego=null;closeOv();toast('You walked away from the table.');render();return;
  case 'swapDo':{const r=G.swapDo(+d.i);toast(r.m);if(r.ok){closeOv();H().ui.tradeMsg=r.m;render();pump();}return;}
  case 'faNego':return runAX('talks','f:'+d.id);
  case 'pOpen':return pModal(d.id);
  case 'pDown':{const r=G.sendDown(G.P(d.id));toast(r.m);closeOv();render();return;}
  case 'pUp':{const r=G.callUp(G.P(d.id));toast(r.m);closeOv();render();return;}
  case 'pLtir':{const r=G.setLtir(G.P(d.id));toast(r.m);closeOv();render();return;}
  case 'pExt':return runAX('talks','x:'+d.id);
  case 'pBuy':{const r=G.buyout(d.id);toast(r.m);closeOv();render();return;}
  case 'sellOpen2':closeOv();return G.act('sellOpen',{id:d.id});
  case 'linesAuto':s.lines=G.autoLines(s.tid);s.linesTid=s.tid;toast('Lines rebuilt by rating. Chemistry starts over for new pairs.');render();return;
  case 'love':{const r=G.loveAct(d.k,d.x);ui2.loveMsg=r.m;if(r.ui==='app'){return appModal();}toast(r.m);if(r.ok&&/YES|married|spouse|together|expecting|dating/i.test(r.m))G.buzz([30,30,60]);render();pump();return;}
  case 'swipe':{const r=G.loveAct('swipe',d.k);if(r.match){G.buzz([40,30,80]);closeOv();ui2.loveMsg=r.m+' Ask her out below.';render();return;}return appModal(r.m);}
  case 'blockOpen':{const sel=G.sellers().filter(x=>x.ok&&x.max>0),t=G.my();ov(`<div class="modal"><h3>Buy a block</h3><div class="mut sm">Valuation ${G.$(t.val)} · group capital ${G.$(s.group.capital)} · your cash ${G.$(s.cash)}</div>
     ${sel.map(x=>`<div class="deal"><b>${esc(x.n)}</b> <span class="mut sm">${esc(x.note)} · up to ${x.max}% · price ×${x.prem.toFixed(2)}</span><div class="row wrap">${[1,5,10,x.max].filter((v,i,a)=>v<=x.max&&a.indexOf(v)===i).map(v=>`<button class="sm2" data-a="block" data-src="${x.src}" data-p="${v}">${v}% · ${G.$(t.val*v/100*x.prem)}</button>`).join('')}</div></div>`).join('')||'<div class="mut">Nobody is selling right now.</div>'}<button class="ghost" data-a="close2">Close</button></div>`);return;}
  case 'block':{const r=G.buyBlock(d.src,+d.p);toast(r.m);if(r.ok){closeOv();render();pump();}return;}
  case 'loan':{const r=G.loan(Math.min(G.loanRoom(),Math.max(1,+(G.loanRoom()/2).toFixed(1))));toast(r.m);render();return;}
  case 'repay':{const r=G.repay();toast(r.m);render();return;}
  case 'sell1':{const r=G.sellBlock(1);toast(r.m);render();pump();return;}
  case 'draftPick':G.draftPick(d.id);G.save();pump();return;
  case 'draftAuto':G.autoDraft();G.save();pump();return;
  case 'advGo':closeOv();s.autoFixOK=true;G.nextWeek();H().ui.lifeMsg='';H().ui.tradeMsg='';G.save();render();pump();return;
  case 'advFix':closeOv();H().tab='trade';H().tsub=s.week===0&&s.expiring.length?'roster':'roster';render();return;
  case 'godV2':{s.god=true;s.ss.godUsed=true;const k=d.k;
    if(k==='reveal')s.pros.forEach(p=>p.know=100);if(k==='mor')G.org(s.tid).forEach(p=>p.mor=100);if(k==='heal')G.org(s.tid).forEach(p=>{p.inj=0;p.ltir=false;});
    if(k==='cool'){s.hot=false;s.notice=false;s.warn={};}if(k==='ctrl'){s.stake.tid=s.tid;s.stake.pct=Math.max(s.stake.pct,51);G.my().ct.you=s.stake.pct;G.checkControl();}
    if(k==='meet'){if(G.partner())toast('Already taken.');else{G.meet('god');}}if(k==='ap'){s.cd={};s.wa={};}if(k==='obj')s.godObj=true;if(k==='eff'){s.effS={power:600,career:600,cash:600};}if(k==='eff0'){s.effS={power:0,career:0,cash:0};}toast('God Mode: done.');if(k==='ctrl'){closeOv();pump();}return;}
  }};
G.change2=(el)=>{const a=el.dataset.a2,s=S();if(!a)return false;
  if(a==='lineSet'){G.setLine(el.dataset.slot,el.value);render();}else if(a==='gRot'){s.gRot=el.value;render();}
  else if(a==='scoutReg'){s.scouts[+el.dataset.i].reg=el.value;toast('Scout reassigned.');}else if(a==='devPlan'){const p=G.P(el.dataset.id);if(p)p.plan=el.value;toast('Development plan set.');}
  else if(a==='ahlFocus'){s.ahlFocus=el.value;}else if(a==='prenup'){G.ui.prenup=el.checked;}return true;};
const b1=G.buy;G.buy=(id,sh)=>{const r=b1(id,sh);if(r.ok){G.buzz(20);if(G.S.ss)G.S.ss.moves.push(r.m.split('.')[0]);}return r;};
const s1=G.sell;G.sell=(id,b,sh)=>{const r=s1(id,b,sh);if(r.ok){G.buzz(20);if(G.S.ss)G.S.ss.moves.push(r.m.split(' (')[0]);}return r;};

/* ---------- back navigation (History API) + swipes ---------- */
let tabStack=[];G.hd=0;
G.navPush=()=>{try{history.pushState({fl:++G.hd},'');}catch(e){}};
G.onTab=(from,to)=>{if(from!==to){tabStack.push(from);tabStack=tabStack.slice(-20);G.navPush();}};
G.navInit=()=>{try{history.replaceState({fl:0},'');G.navPush();}catch(e){}
  window.addEventListener('popstate',()=>{G.hd=Math.max(0,G.hd-1);goBack();G.navPush();});
  document.addEventListener('click',()=>{if(G.hd<2)G.navPush();},true);};
function goBack(){const o=$('#ov');if(o&&o.classList.contains('show')){if(o.querySelector('.modal')){closeOv();render();pump();return;}toast('Make a call first. 🃏');return;}
  const st=G.uiH;if(!G.S){return;}if(st.tab==='trade'&&st.tsub!=='market'&&tabStack[tabStack.length-1]!=='trade'){st.tsub='market';render();return;}
  if(tabStack.length){st.tab=tabStack.pop();render();window.scrollTo(0,0);return;}if(st.tab!=='hub'){st.tab='hub';render();return;}toast('You\'re on the Hub. Back won\'t close the game.');}
G.goBack=goBack;
const TABK=['hub','trade','life','chirp','league','me'];
G.swipeTab=dir=>{const st=G.uiH,i=TABK.indexOf(st.tab),n=TABK[(i+dir+TABK.length)%TABK.length];G.onTab(st.tab,n);st.tab=n;render();window.scrollTo(0,0);const m=$('#main');if(m){m.classList.remove('sl','sr');void m.offsetWidth;m.classList.add(dir>0?'sl':'sr');}};
let sx=0,sy=0,t0=0,tg=null,drag=null;
document.addEventListener('touchstart',e=>{const t=e.touches[0];sx=t.clientX;sy=t.clientY;t0=Date.now();tg=e.target;drag=tg.closest&&tg.closest('.dcard');if(drag)drag.style.transition='none';},{passive:true});
document.addEventListener('touchmove',e=>{if(!drag)return;const t=e.touches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)>Math.abs(dy)){drag.style.transform=`translateX(${dx}px) rotate(${dx/20}deg)`;drag.classList.toggle('sl0',dx<-40);drag.classList.toggle('sr0',dx>40);}},{passive:true});
document.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
  if(drag){const el=drag;drag=null;el.style.transition='transform .22s ease';if(Math.abs(dx)>90&&Math.abs(dy)<140){el.style.transform=`translateX(${dx>0?700:-700}px) rotate(${dx/8}deg)`;
      setTimeout(()=>{if(el.classList.contains('dcard'))G.act('swipe',{k:dx>0?'like':'pass'});else G.act('opt',{i:dx<0?'0':'1'});},170);}else{el.style.transform='';el.classList.remove('sl0','sr0');}return;}
  if(Math.abs(dx)>70&&Math.abs(dy)<45&&Date.now()-t0<650){if(sx<28||sx>window.innerWidth-28)return;if(!G.S||document.querySelector('#ov.show'))return;if(tg&&tg.closest&&tg.closest('.seg,.noswipe,input,select,.tbl'))return;G.swipeTab(dx<0?1:-1);}},{passive:true});
})(window.G=window.G||{});

/* ---------- v2.1 text size ---------- */
G.textSize=()=>{try{return localStorage.getItem('nhlsim_ts')||'n';}catch(e){return 'n';}};
G.setTextSize=k=>{k=['n','l','xl'].includes(k)?k:'n';try{localStorage.setItem('nhlsim_ts',k);}catch(e){}document.documentElement.dataset.ts=k;};
G.setTextSize(G.textSize());

G.skipModal=()=>{const s=G.S;G.uiH.ov(`<div class="modal"><h3>⏩ Skip ahead</h3><div class="mut sm">Time passes week by week. It stops early for anything important: an injury, an offer, the trade deadline, a board review, a dating event, or a card that needs you.</div><div class="plist">${G.SKIPS.filter(x=>!(x[0]==='deadline'&&(s.phase!=='reg'||s.week>=G.DEADLINE))&&!(x[0]==='regEnd'&&s.phase!=='reg')).map(x=>`<button class="pk" data-a="skip" data-k="${x[0]}"><b>${x[1]}</b><small>${x[2]}</small></button>`).join('')}</div><button class="ghost" data-a="close2">Cancel</button></div>`);G.navPush();};
