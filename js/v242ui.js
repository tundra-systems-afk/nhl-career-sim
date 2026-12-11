/* v2.4.2 UI: typed money fields with live preview (God Mode), authority-aware staff room, SVG icons everywhere, layout helpers. */
(function(G){
'use strict';
const S=()=>G.S;const H=()=>G.uiH;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* ---------- typed money fields ---------- */
G.MONEY_MAX=1e9;           // $M (= $1.0Qa)
G.moneyText=m=>{if(m==null||isNaN(m))return '';const r=x=>+(+x).toFixed(4);
  if(m>=1e6)return r(m/1e6)+'t';if(m>=1000)return r(m/1000)+'b';if(m>=1)return r(m)+'m';if(m>=0.001)return r(m*1000)+'k';return String(Math.round(m*1e6));};
G.moneyPreview=(txt,min)=>{if(txt==null||String(txt).trim()==='')return {ok:1,empty:1,t:'Using the default'};const v=G.parseMoney(txt);
  if(isNaN(v))return {ok:0,t:'Not an amount. Try 65B, 1.5T, 500M, 250k or 65,000,000,000'};
  const lo=min==null?0:min;let c=Math.min(G.MONEY_MAX,Math.max(lo,v));return {ok:1,v:c,clamped:c!==v,t:'= '+G.$(c)+(c!==v?'  (capped)':'')};};
/* attrs: raw attribute string, e.g. 'data-g="cash"' or 'data-a2="cash0in"' */
G.moneyField=(label,valueM,attrs,opt)=>{opt=opt||{};const pv=G.moneyPreview(G.moneyText(valueM));
  return `<label class="gf mf">${esc(label)}<input type="text" inputmode="decimal" autocomplete="off" data-money="1" ${attrs} value="${esc(valueM==null?'':G.moneyText(valueM))}" placeholder="${esc(opt.ph||'e.g. 65B, 500M, 250k')}"><span class="mprev ${pv.ok?'':'bad'}">${valueM==null||valueM===''?'Using the default':'= '+G.$(valueM)}</span></label>`;};
document.addEventListener('input',e=>{const el=e.target;if(!el||!el.dataset||!el.dataset.money)return;const pv=G.moneyPreview(el.value);const sp=el.parentNode.querySelector('.mprev');if(sp){sp.textContent=pv.t;sp.classList.toggle('bad',!pv.ok);}});
document.addEventListener('change',e=>{const el=e.target;if(!el||!el.dataset||!el.dataset.money)return;
  const raw=el.value;const pv=G.moneyPreview(raw);const sp=el.parentNode.querySelector('.mprev');
  if(!pv.ok){e.stopImmediatePropagation();e.stopPropagation();if(H()&&H().toast)H().toast('Could not read that amount. Try 65B, 1.5T, 500M, 250k or 65,000,000,000.');return;}
  if(pv.empty){el.value='';if(sp)sp.textContent=pv.t;return;}   // empty = default; let the handler read ''
  el.value=String(pv.v);                                        // handler receives plain $M
  if(pv.clamped&&H()&&H().toast)H().toast('Capped at '+G.$(pv.v)+'.');
  setTimeout(()=>{if(document.body.contains(el)){el.value=G.moneyText(pv.v);if(sp){sp.textContent='= '+G.$(pv.v);sp.classList.remove('bad');}}},0);},true);
/* God Mode starting bank */
const sg0=G.startGod;G.startGod=st=>{let h=sg0(st);
  const i=h.indexOf('<label class="gf">Custom');if(i>=0){h=h.slice(0,i)+G.moneyField('Custom amount (type 65B, 1.5T, 500M, 250k or full dollars)',st.cash0,'data-a2="cash0in" id="cash0in"',{ph:'e.g. 65B'})+'</div>';}return h;};

/* ---------- God Mode: role powers are opt-in ---------- */
const ge0=G.godExtra;G.godExtra=()=>{let h=ge0?ge0():'';const on=!!(S()&&S().godAuth);
  return h+`<h4>Role powers</h4><label class="chk"><input type="checkbox" data-a2="godAuth" ${on?'checked':''}> Sandbox: grant every role's powers (signing, trades, lines) regardless of your job</label><div class="mut sm">Off by default. God Mode changes numbers; it does not make you the general manager.</div>`;};
document.addEventListener('change',e=>{const el=e.target;if(!el||!el.dataset||el.dataset.a2!=='godAuth'||!S())return;S().godAuth=!!el.checked;G.save&&G.save();H().toast(el.checked?'Sandbox: all role powers on.':'Role powers follow your job again.');H().render();},true);

/* ---------- Staff room: advisors for decision makers, a learning room for everyone else ---------- */
const adv0=G.advHtml;
const WHOIC={ac:'people',tr:'plus',cap:'chart',sc:'eye'};
const lock=(why)=>`<span class="lockn">${G.ico('lock','sm')}${esc(why)}</span>`;
G.authPanel=()=>{const s=S();if(s.role!=='heir'||!s.hk||s.hk.rebel)return '';G.heirEnsure(s);const tl=G.heirTL(),t=G.HEIR_TITLES[tl],nx=G.HEIR_TITLES[tl+1],inf=Math.round(s.inf.v);
  const req=tl<2?G.heirReq(tl+1):(tl===2?G.heirReq(3):[]);
  return `<div class="auth"><div class="kv"><span>Your title</span><b>${esc(t.t)}</b></div><div class="mut sm">${esc(t.auth)}</div>
   <div class="kv"><span>Influence with staff</span><b>${inf}/100</b></div><div class="meter"><i style="width:${inf}%"></i></div>
   ${nx?`<h4>Next: ${esc(nx.t)}</h4><div class="mut sm">${esc(nx.auth)}</div>${req.map(([l,ok,v])=>`<div class="kv"><span>${ok?G.ico('check','sm'):G.ico('dot','sm')} ${esc(l)}</span><b class="sm">${esc(v)}</b></div>`).join('')}`:'<div class="mut sm">To make hockey decisions you need a real job: AGM, president or owner.</div>'}</div>`;};
const OBS_HEAD={ac:'Coaches',tr:'Medical',cap:'Cap and contracts',sc:'Scouting'};
G.advHtml=()=>{const s=S();if(s.role!=='heir')return adv0?adv0():'';
  if(s.phase==='review')return '';const l=G.advList(),tl=G.heirTL(),inf=s.inf;
  const rows=l.map((a,i)=>{const pp=a.args.pid?G.P(a.args.pid):a.args.up?G.P(a.args.up):null;const kn=inf.known[a.who];const nm=(G.staffName?G.staffName(a.who):'');
   const can=tl>=1&&a.k!=='talk';
   return `<div class="adv"><div class="advt">${pp?G.ovrB(pp.ovr,pp.age<=24?pp.pot:0):`<span class="wic">${G.ico(WHOIC[a.who],'sm')}</span>`}<div><b>${esc(a.t)}</b><br><span class="mut sm">${OBS_HEAD[a.who]} · ${kn?`staff rating ${a.q}`:'rating unknown: shadow them to find out'} · ${esc(a.why)}</span></div></div>
   <div class="row wrap"><button class="sm2" data-a="obsDo" data-i="${i}" data-m="learn" ${a.done.learn?'disabled':''}>Shadow and ask why</button><button class="sm2" data-a="obsDo" data-i="${i}" data-m="opine" ${a.done.opine?'disabled':''}>Give your read</button>
   ${a.k==='talk'?'':can?`<button class="sm2 pri" data-a="obsDo" data-i="${i}" data-m="${a.k==='cover'&&G.has('scoutAssign')?'decide':'pitch'}">${a.k==='cover'&&G.has('scoutAssign')?'Send scouts (your department)':'Recommend it to the GM'} <small>${Math.round(G.heirPitchOdds(a)*100)}%</small></button>`:`<button class="sm2" disabled>Recommend it to the GM</button>`}
   <button class="sm2 ghost2" data-a="obsDo" data-i="${i}" data-m="dismiss">Not now</button></div>${a.k!=='talk'&&!can?lock('Needs the Assistant to the GM title'):''}</div>`;}).join('');
  return `<section class="panel"><div class="eyebrow">Staff room</div><h3>${tl?'Staff and the GM':'Observe and learn'}</h3>
   <div class="mut sm">${tl?'You can recommend moves to the GM. He decides, and trust with each staff member improves your odds.':'You do not make personnel decisions yet. Shadow staff, give your read, and earn the trust that leads to a title.'}</div>
   ${rows||'<div class="mut sm">Quiet week. Spend time with staff from the Hub actions.</div>'}${G.authPanel()}</section>`;};
G.staffName=who=>{const x=S();G.staffEnsure(x);return who==='sc'?'the head scout':x.staff[who].n;};
const a4=G.act2;G.act2=(a,d,el)=>{if(a==='obsDo'){const r=G.obsDo(+d.i,d.m);H().toast(r.m);if(G.save)G.save();H().render();return;}return a4(a,d,el);};

/* ---------- Your path: authority per stage ---------- */
G.heirPathHtml=()=>{const s=S();if(s.role!=='heir'||!s.hk)return '';G.heirEnsure(s);const st=G.heirStage(),idx=G.HEIR_STAGES.findIndex(x=>x[0]===st),tl=G.heirTL();
  const stepAuth=['Intern: observe and learn, no decisions','Assistant to the GM: recommend moves to the GM','Director: run your own department','Board seat; hockey decisions only as president or owner'];
  const steps=G.HEIR_STAGES.map(([k,ic,n,age],i)=>`<div class="pstep ${i<idx?'done':i===idx?'cur':''}"><span class="pdot">${i<idx?G.ico('check','sm'):i+1}</span><span><b>${esc(n)}</b><small>${esc(age)}</small><small class="au">${esc(G.HEIR_STAGE_AUTH[k]||stepAuth[i])}</small></span></div>`).join('');
  const ms=G.heirMiles().map(([t,ok,v])=>`<div class="kv"><span>${ok?G.ico('check','sm'):G.ico('dot','sm')} ${esc(t)}</span><b class="sm">${esc(v)}</b></div>`).join('');
  const ladder=G.HEIR_TITLES.map(t=>`<div class="tl ${t.tl<tl?'done':t.tl===tl?'cur':''}"><b>${esc(t.t)}</b><small>${esc(t.auth)}</small></div>`).join('');
  return `<section class="panel path"><div class="eyebrow">Your path</div><h3>${st==='rebel'?'Your own road':esc(G.HEIR_STAGES[Math.max(0,idx)][2])}</h3>${st==='rebel'?'':`<div class="mut sm">Title: <b>${esc(G.heirTitle().t)}</b>. ${esc(G.heirTitle().auth)}</div>`}<div class="psteps">${steps}</div><h4>This stage's milestones</h4>${ms}${st==='rebel'?'':`<h4>What each title unlocks</h4><div class="tlad">${ladder}</div>`}</section>`;};

/* ---------- icons: SVG everywhere, emoji out ---------- */
const X={bolt:'<path d="M13 3L5 13.5h5.5L10 21l8-10.5h-5.5z"/>',flame:'<path d="M12 3c1 3.5 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 .3 1.5 1 2 1.8 2.2C11 8.5 11 5.5 12 3z"/>',ice:'<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>',plus:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>',plane:'<path d="M3 13l18-8-6 15-3-6z"/><path d="M12 14l9-9"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',flag:'<path d="M6 21V4M6 5h11l-2 4 2 4H6"/>',lock:'<rect x="5.5" y="10.5" width="13" height="9" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5"/>',cash:'<rect x="3" y="7" width="18" height="11" rx="2"/><circle cx="12" cy="12.5" r="2.5"/>',bank:'<path d="M3.5 10L12 4.5l8.5 5.5M5.5 10v8M10 10v8M14 10v8M18.5 10v8M3.5 19h17"/>',medal:'<circle cx="12" cy="14" r="5"/><path d="M8.5 3l3.5 6 3.5-6"/>',heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.6-7 10-7 10z"/>',star:'<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9L3.5 9.7l5.9-.8z"/>',skip:'<path d="M5 6l7 6-7 6zM13 6l7 6-7 6z"/>',gift:'<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M12 9v11M3.5 9h17M12 9c-3 0-4-4-1-4 2 0 1 4 1 4zm0 0c3 0 4-4 1-4-2 0-1 4-1 4z"/>',car:'<path d="M4 15v-3l2-5h12l2 5v3zM4 15v3M20 15v3"/><circle cx="8" cy="13.5" r=".8"/><circle cx="16" cy="13.5" r=".8"/>',face:'<circle cx="12" cy="12" r="8"/><circle cx="9" cy="10.5" r=".7"/><circle cx="15" cy="10.5" r=".7"/><path d="M8.5 14.5c2 2 5 2 7 0"/>',face2:'<circle cx="12" cy="12" r="8"/><circle cx="9" cy="10.5" r=".7"/><circle cx="15" cy="10.5" r=".7"/><path d="M9 15.5h6"/>',face3:'<circle cx="12" cy="12" r="8"/><circle cx="9" cy="10.5" r=".7"/><circle cx="15" cy="10.5" r=".7"/><path d="M8.5 16c2-2 5-2 7 0"/>',wrench:'<path d="M14.5 5a4 4 0 00-4 5.5L4 17l3 3 6.5-6.5A4 4 0 0019 9.5l-2.5 2.5-2.5-2.5z"/>',dice:'<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r=".8"/><circle cx="15" cy="15" r=".8"/><circle cx="12" cy="12" r=".8"/>',mask:'<path d="M4 8c3 1 5 1 8 0 3 1 5 1 8 0v4c0 4-3 7-8 7s-8-3-8-7z"/><circle cx="9" cy="11.5" r=".8"/><circle cx="15" cy="11.5" r=".8"/>',axe:'<path d="M5 20L15 6M12 4c3 0 6 2 7 5-3 1-6 0-7-2z"/>',warn:'<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17v.3"/>',dot:'<circle cx="12" cy="12" r="7.5"/>',circle:'<circle cx="12" cy="12" r="7.5"/>'};
const E={'⚡':'bolt','🔥':'flame','🧊':'ice','🤕':'plus','🩼':'plus','🩺':'plus','✈️':'plane','✅':'check','❌':'x','🏁':'flag','🔒':'lock','🔑':'lock','💵':'cash','💰':'cash','🏦':'bank','🥇':'medal','🥈':'medal','🥉':'medal','🎉':'star','✨':'star','⏩':'skip','🎁':'gift','🚗':'car','😀':'face','🙂':'face','😕':'face2','😡':'face3','😬':'warn','⚠️':'warn','🛠️':'wrench','🎲':'dice','🕶️':'mask','🪓':'axe','❤️':'heart','💞':'heart','💍':'heart','💒':'heart','💔':'heart','👶':'face','🍼':'face','🏡':'home','🏠':'home','🧮':'chart','📈':'chart','📊':'chart','🪙':'coin','💬':'chat','🐦':'chat','📣':'mic','🏟️':'rink','🏒':'rink','🥅':'target','🎓':'cap','🎒':'book','🏛️':'build','👑':'crown','⭐':'crown','💎':'crown','🔭':'eye','🔎':'eye','🏋️':'plus','🚧':'build','🏪':'build','🧑':'me','👩':'me','👨':'me','🧔':'me','👱':'me','👤':'me','🧑‍🏫':'people','🤝':'people','👯':'people','🍻':'people','🕴️':'me','💼':'brief','🧳':'brief','👔':'brief','📰':'doc','📋':'doc','🧾':'doc','📝':'doc','⚖️':'doc','💱':'swap','⬇️':'swap','⬆️':'swap','🎙️':'mic','🎤':'mic','🗣️':'mic','📞':'phone','📱':'phone','✍️':'pen','✏️':'pen','🍝':'coin','🎬':'video','🎞️':'video','🏖️':'moon','🍸':'coin','🎟️':'ticket','➕':'plus','➖':'x','📇':'doc','🗂️':'doc','🏗️':'build','🧭':'map','🗺️':'map','🌡️':'warn','🚫':'x','⏳':'dot','⏱️':'target','🟡':'dot','🔪':'axe','✨':'star'};
const norm=s=>s.replace(/\ufe0f/g,'');const En={};Object.keys(E).forEach(k=>En[norm(k)]=E[k]);
const old=G.ico;const svg=(n,cls)=>`<svg class="ico ${cls||''}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${X[n]}</svg>`;
const REP={home:'🏠',chart:'📊',coin:'💵',people:'🤝',me:'👤',chat:'🐦',crown:'⭐',eye:'🔭',mic:'🎙️',doc:'📋',brief:'💼',swap:'🔁',book:'📚',cap:'🎓',build:'🏗️',target:'🎯',rink:'🏒',phone:'📞',pen:'✍️',moon:'🛌',map:'🧭',video:'🎬',ticket:'🎟️',door:'🚪',life:'❤️',trophy:'🏆',team:'🏒'};
const byName=(n,cls)=>X[n]?svg(n,cls):(REP[n]&&old?old(REP[n],cls):'');
G.ico=(e,cls)=>{if(X[e]||REP[e]&&!En[norm(e)]&&e.length>1&&/^[a-z0-9]+$/.test(e))return byName(e,cls)||e;const n=En[norm(e)];if(n){const r=byName(n,cls);if(r)return r;}return old?old(e,cls):e;};
/* name-based lookup: G.ico('check') etc. works because the key is the icon name */
const EMO=/(?:\p{Extended_Pictographic}(?:\ufe0f|\u200d\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*)/gu;const KEEP=new Set(['★','☆','♥','✓','✕','✖','•','·','→','←','↑','↓']);
const SKIPSEL='.av,.dav,.post,.feed,.pbody,.chirp,textarea,input,select,option,script,style,svg';
const iconFor=e=>{const n=En[norm(e)];if(n){const r=byName(n,'sm');if(r)return r;}const o=old?old(e,'sm'):e;return o!==e?o:'';};
function fixNode(t){if(!t||!t.parentNode||t.__ei)return;const v=t.nodeValue;if(!v||v.length>600)return;EMO.lastIndex=0;if(!EMO.test(v))return;const par=t.parentNode;if(par.closest&&par.closest(SKIPSEL))return;
  EMO.lastIndex=0;const parts=[];let last=0,m;const rx=new RegExp(EMO.source,'gu');
  while((m=rx.exec(v))){if(KEEP.has(m[0]))continue;parts.push(v.slice(last,m.index));const ic=iconFor(m[0]);parts.push(ic?{ic}:'');last=m.index+m[0].length;}
  parts.push(v.slice(last));if(!parts.some(p=>typeof p!=='string'||0)&&parts.join('')===v)return;
  const isOpt=par.tagName==='OPTION';if(isOpt){t.nodeValue=parts.map(p=>typeof p==='string'?p:'').join('').replace(/\s{2,}/g,' ').trim();return;}
  const frag=document.createDocumentFragment();parts.forEach((p,i)=>{if(typeof p==='string'){if(p){let s=p;if(i===0)s=s.replace(/^\s+(?=.)/,'');frag.appendChild(document.createTextNode(i>0&&typeof parts[i-1]!=='string'?' '+s.replace(/^\s+/,''):s));}}else{const sp=document.createElement('span');sp.className='ei';sp.innerHTML=p.ic;frag.appendChild(sp);}});
  par.replaceChild(frag,t);}
G.deEmoji=root=>{root=root||document.body;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const list=[];let n;while((n=w.nextNode()))list.push(n);list.forEach(fixNode);};
let pend=0;const mo=new MutationObserver(()=>{if(pend)return;pend=requestAnimationFrame(()=>{pend=0;try{G.deEmoji();}catch(e){}});});
const startMO=()=>{mo.observe(document.body,{childList:true,subtree:true,characterData:true});G.deEmoji();};
if(document.body)startMO();else document.addEventListener('DOMContentLoaded',startMO);
})(window.G=window.G||{});
/* ---------- v2.4.2 money display: header with 2 decimals, tap for exact, full digits in Me finances, weekly change ---------- */
(function(G){
'use strict';
const S=()=>G.S;
G.moneyPanelHtml=()=>{const s=S();if(!s||s.cashWk==null)return '';
  return `<div class="wkchg"><div class="kv"><span>Cash change last week</span><b class="${s.cashWk>0?'g':s.cashWk<0?'r':''}">${G.$delta(s.cashWk)}</b></div><div class="kv"><span>Net worth change last week</span><b class="${s.nwWk>0?'g':s.nwWk<0?'r':''}">${G.$delta(s.nwWk)}</b></div><div class="kv"><span>Cash now</span><b class="gold">${G.$exact(s.cash)}</b></div><div class="kv"><span>Net worth now</span><b>${G.$exact(G.netWorth())}</b></div></div>`;};
function decorate(){const s=S();if(!s)return;
  const hb=document.querySelector('#hd .hr b.gold');
  if(hb){hb.textContent=G.$hdr(s.cash);hb.classList.add('cashtap');hb.setAttribute('data-cashpop','1');hb.setAttribute('role','button');hb.setAttribute('tabindex','0');
    const hr=hb.parentNode;let d=hr.querySelector('.hdwk');if(s.cashWk!=null){if(!d){d=document.createElement('span');d.className='hdwk';hr.appendChild(d);}d.textContent=(s.cashWk===0?'':(s.cashWk>0?'+':'-'))+G.$(Math.abs(s.cashWk));d.className='hdwk '+(s.cashWk>0?'g':s.cashWk<0?'r':'');d.title='Cash change last week: '+G.$delta(s.cashWk);}else if(d)d.remove();}
  const nwp=[...document.querySelectorAll('#main .panel')].find(x=>x.querySelector('h3')&&/^Net worth/.test(x.querySelector('h3').textContent.trim()));
  if(nwp){const kvs=[...nwp.querySelectorAll('.kv')];const cash=kvs.find(k=>k.querySelector('span')&&k.querySelector('span').textContent.trim()==='Cash');if(cash&&cash.querySelector('b')){cash.querySelector('b').textContent=G.$exact(s.cash);cash.querySelector('b').classList.add('fullfig');}
    const tot=kvs.find(k=>k.querySelector('span')&&k.querySelector('span').textContent.trim()==='Total');if(tot&&tot.querySelectorAll('b').length){const bb=tot.querySelectorAll('b');bb[bb.length-1].textContent=G.$exact(G.netWorth());bb[bb.length-1].classList.add('fullfig');}
    if(!nwp.querySelector('.wkchg'))nwp.insertAdjacentHTML('beforeend',G.moneyPanelHtml().replace(/<div class="kv"><span>(Cash now|Net worth now)[\s\S]*?<\/b><\/div>/g,''));}
  const mp=[...document.querySelectorAll('#main .panel')].find(x=>x.querySelector('h3')&&/^Money$/.test(x.querySelector('h3').textContent.trim()));
  if(mp){const g=mp.querySelector('.money');if(g){const bs=[...g.children];bs.forEach(d=>{const sm=d.querySelector('small'),b=d.querySelector('b');if(!sm||!b)return;if(/^(Cash|Net worth)$/.test(sm.textContent.trim())){if(sm.textContent.trim()==='Cash')b.textContent=G.$exact(s.cash);else b.textContent=G.$exact(G.netWorth());b.classList.add('fullfig');}});
      if(!mp.querySelector('.wkchg')&&G.moneyPanelHtml()){g.insertAdjacentHTML('afterend',G.moneyPanelHtml());}}}
}
G.moneyDecorate=decorate;
function pop(el){const s=S();if(!s)return;let p=document.getElementById('cashpop');if(p){p.remove();return;}
  p=document.createElement('div');p.id='cashpop';p.className='cashpop';p.innerHTML=`<small>Exact cash</small><b>${G.$exact(s.cash)}</b><small>Net worth ${G.$exact(G.netWorth())}</small>${s.cashWk!=null?`<small>Last week: ${G.$delta(s.cashWk)}</small>`:''}`;
  document.body.appendChild(p);const r=el.getBoundingClientRect();p.style.top=(r.bottom+6+window.scrollY)+'px';p.style.right='8px';
  setTimeout(()=>document.addEventListener('click',close,true),0);}
function close(e){const p=document.getElementById('cashpop');if(!p)return;if(e&&e.target.closest&&e.target.closest('[data-cashpop]'))return;p.remove();document.removeEventListener('click',close,true);}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-cashpop]');if(t){e.preventDefault();pop(t);}});
let q=0;const schedule=()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;try{decorate();}catch(e){}});};
new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true});
schedule();
})(window.G=window.G||{});
