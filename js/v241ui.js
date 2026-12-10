/* v2.4.1 UI: money sliders with typed amounts, heir path, career web, ambitions, concierge-style briefing. */
(function(G){
'use strict';
const H=()=>G.uiH;const S=()=>G.S;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $$=v=>G.$(v);
/* parse "2.5k", "1.2m", "$300", "1,200" → $M */
G.parseAmt=str=>{if(str==null)return NaN;let s=String(str).trim().toLowerCase().replace(/[$,\s]/g,'');const m=s.match(/^(-?\d*\.?\d+)([kmb])?$/);if(!m)return NaN;let v=+m[1];
  if(m[2]==='k')v/=1000;else if(m[2]==='b')v*=1000;return v;};
G.fmtAmt=v=>$$(v);
/* slider block: id, label, min,max (in $M or units), value, unit ('$'|'%'|''), chips fractions of max */
G.sldHtml=(o)=>{const pct=o.max>o.min?(o.value-o.min)/(o.max-o.min)*100:0;
  return `<div class="sld" data-sld="${o.id}" data-min="${o.min}" data-max="${o.max}" data-unit="${o.unit||'$'}" data-step="${o.step||0}">
   <div class="sldtop"><span class="sldlbl">${esc(o.label)}</span><span class="sldval" id="${o.id}v"></span></div>
   <input type="range" class="sldr" id="${o.id}" min="0" max="1000" step="1" value="${Math.round(pct*10)}" aria-label="${esc(o.label)}">
   <div class="sldrow"><input type="text" inputmode="decimal" class="sldin" id="${o.id}in" aria-label="Type ${esc(o.label)}" placeholder="${o.unit==='$'?'e.g. 2.5k or 1.2m':'type a value'}">
    <div class="sldchips">${(o.chips||[0.1,0.25,0.5,1]).map(c=>`<button type="button" class="chip2" data-a="sldChip" data-id="${o.id}" data-f="${c}">${c===1?'Max':Math.round(c*100)+'%'}</button>`).join('')}</div></div>
   <div class="sldmsg" id="${o.id}msg"></div><div class="sldread" id="${o.id}read"></div></div>`;};
const sldVal=id=>{const w=document.querySelector(`[data-sld="${id}"]`);const r=document.getElementById(id);if(!w||!r)return 0;const min=+w.dataset.min,max=+w.dataset.max;return min+(max-min)*(+r.value/1000);};
G.sldVal=sldVal;
const setSld=(id,v,fromInput)=>{const w=document.querySelector(`[data-sld="${id}"]`);const r=document.getElementById(id);if(!w||!r)return;const min=+w.dataset.min,max=+w.dataset.max;let msg='';
  if(v>max+1e-12){msg=`Max is ${w.dataset.unit==='$'?$$(max):max}.`;v=max;}if(v<min-1e-12){msg=`Min is ${w.dataset.unit==='$'?$$(min):min}.`;v=min;}
  r.value=Math.round((max>min?(v-min)/(max-min):0)*1000);const inp=document.getElementById(id+'in');
  if(!fromInput&&inp)inp.value=w.dataset.unit==='$'?(v>=1?(+v.toFixed(3))+'m':v>=0.001?(+(v*1000).toFixed(2))+'k':String(Math.round(v*1e6))):String(+v.toFixed(2));
  document.getElementById(id+'msg').textContent=msg;updRead(id);};
G.setSld=setSld;
const fmtU=(w,v)=>w.dataset.unit==='$'?$$(v):w.dataset.unit==='%'?Math.round(v)+'%':String(+v.toFixed(2));
function updRead(id){const w=document.querySelector(`[data-sld="${id}"]`);if(!w)return;const v=sldVal(id);const cash=S().cash;
  document.getElementById(id+'v').textContent=fmtU(w,v)+(w.dataset.unit==='$'&&cash>0?` · ${Math.round(v/cash*100)}% of cash`:'');
  const rd=document.getElementById(id+'read');if(G.sldRead&&G.sldRead[id])rd.innerHTML=G.sldRead[id](v);else rd.innerHTML='';}
G.sldRead={};
document.addEventListener('input',e=>{const el=e.target;if(!el)return;
  if(el.classList&&el.classList.contains('sldr')){const id=el.id;setSld(id,sldVal(id));}
  if(el.classList&&el.classList.contains('sldin')){const id=el.id.replace(/in$/,'');const w=document.querySelector(`[data-sld="${id}"]`);let v=G.parseAmt(el.value);if(isNaN(v)){document.getElementById(id+'msg').textContent=el.value?'Use a number, like 2.5k or 1.2m.':'';return;}
    if(w.dataset.unit!=='$'&&!/[kmb]/i.test(el.value))v=+el.value.replace(/[^\d.\-]/g,'');setSld(id,v,true);}});
/* ---------- stock/crypto trade slider ---------- */
const sm0=null;
G.tradeModal=(k,sym,msg)=>{const s=S(),f=s.fin,L=k==='stk'?G.STOCKS:G.COINS,x=L.find(z=>z.s===sym),q=s.mkt[sym],own=(k==='stk'?f.stk:f.cry)[sym]||0,val=own*q.p/1e6;const ui=H().ui;ui.tmode=ui.tmode&&ui.tsym===sym?ui.tmode:'buy';ui.tsym=sym;
  const mode=own?ui.tmode:'buy';const max=mode==='buy'?Math.max(0,s.cash):val;const coin=k==='cry';const vol=coin?(x.meme?0.6:0.35):0.12;
  G.sldRead.trd=v=>{const up=v*(1+vol*1.5),dn=v*(1-vol*1.2);return `<div class="rd"><span>Amount</span><b>${$$(v)}</b></div><div class="rd"><span>Good week</span><b class="g">+${$$(Math.max(0,up-v))}</b></div><div class="rd"><span>Bad week</span><b class="r">−${$$(Math.max(0,v-dn))}</b></div><div class="rd"><span>Risk</span><b>${coin?(x.meme?'Very high':'High'):'Moderate'}</b></div>`;};
  H().ov(`<div class="modal fin"><div class="eyebrow">${coin?'Crypto':'Stocks'} · ${esc(x.sec)}</div><h3>${x.s} <span class="mut">${esc(x.n)}</span></h3>${G.spark(q.h,300,56)}
   <div class="kv"><span>Price</span><b>$${q.p}</b></div><div class="kv"><span>You own</span><b>${$$(val)}</b></div>${msg?`<div class="msg">${esc(msg)}</div>`:''}
   ${own?`<div class="seg sm"><button data-a="trdMode" data-k="buy" class="${mode==='buy'?'on':''}">Buy</button><button data-a="trdMode" data-k="sell" class="${mode==='sell'?'on':''}">Sell</button></div>`:''}
   ${G.sldHtml({id:'trd',label:mode==='buy'?'Amount to buy':'Amount to sell',min:0,max,value:max*0.25})}
   <button class="big" data-a="trdGo" data-k="${k}" data-s="${sym}" data-m="${mode}" ${max<=0?'disabled':''}>${mode==='buy'?'Buy':'Sell'}</button><button class="ghost" data-a="mOpen" data-k="${k}">Back</button></div>`);
  setSld('trd',max*0.25);};
/* ---------- generic amount slider for savings / giving ---------- */
G.amtModal=(kind,msg)=>{const s=S(),f=s.fin;const cfg={sav:{t:'Savings',max:s.cash,lbl:'Move into savings'},own:{t:'Ownership fund',max:s.cash,lbl:'Move into ownership fund'},
  savW:{t:'Savings',max:f.sav,lbl:'Withdraw from savings'},ownW:{t:'Ownership fund',max:f.own,lbl:'Withdraw from ownership fund'},give:{t:'Donate',max:s.cash,lbl:'Donation'}}[kind];
  G.sldRead.amt=v=>kind==='give'?`<div class="rd"><span>Reputation gain</span><b>+${(Math.min(4,Math.sqrt(v/Math.max(0.001,G.netWorth()))*8)).toFixed(1)}</b></div><div class="rd"><span>Repeats count for less</span><b></b></div>`:`<div class="rd"><span>Earns</span><b>3.5%/yr</b></div><div class="rd"><span>In a year</span><b>${$$(v*1.035)}</b></div>`;
  H().ov(`<div class="modal fin"><div class="eyebrow">Money</div><h3>${cfg.t}</h3>${msg?`<div class="msg">${esc(msg)}</div>`:''}
   ${G.sldHtml({id:'amt',label:cfg.lbl,min:0,max:Math.max(0,cfg.max),value:cfg.max*0.25})}
   <button class="big" data-a="amtGo" data-k="${kind}" ${cfg.max<=0?'disabled':''}>Confirm</button><button class="ghost" data-a="mOpen" data-k="${kind.startsWith('sav')||kind.startsWith('own')?'sav':'give'}">Back</button></div>`);
  setSld('amt',cfg.max*0.25);};
/* ---------- insider tip slider ---------- */
G.tipModal=(tip,msg)=>{const s=S();const max=Math.max(0,s.cash*0.5);
  G.sldRead.tip=v=>{const pct=s.cash>0?v/s.cash:0;const pc=tip.kind==='bogus'?0.01:cl(tip.risk+pct*0.25,0,0.4)*(tip.kind==='setup'?2.5:1);
    return `<div class="rd"><span>If the tip is real</span><b class="g">+${$$(v*tip.up)}</b></div><div class="rd"><span>If it's wrong</span><b class="r">−${$$(v*tip.dn)}</b></div><div class="rd"><span>Chance of a probe</span><b>${Math.round(pc*100)}%</b></div>`;};
  H().ov(`<div class="modal fin brief"><div class="eyebrow">Private note</div><h3>How much to put on ${esc(tip.s)}?</h3>${msg?`<div class="msg">${esc(msg)}</div>`:''}
   ${G.sldHtml({id:'tip',label:'Bet size',min:0,max,value:max*0.2})}
   <button class="big" data-a="tipGo" ${max<=0?'disabled':''}>Place the trade</button><button class="ghost" data-a="tipSkip">Never mind</button></div>`);
  setSld('tip',max*0.2);H().ui.tip=tip;};
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
/* intercept card options that are money bets */
const act0=G.act;G.act=(a,d,el)=>{const s=S();
  if(a==='opt'&&s&&s.queue.length){const q=s.queue[0],c=G.getCard(q),o=c&&c.o[+d.i];const fx=o&&o[1];
    if(fx&&fx.act==='insider'){s.queue.shift();H().ui.tipQ={q,i:+d.i};return G.tipModal(fx.args);}
    if(fx&&fx.act==='invest'){s.queue.shift();H().ui.tipQ={q,i:+d.i};const tip={s:'$NOTE',kind:'real',up:fx.args.up||1,dn:fx.args.dn||0.6,risk:0.0,invest:fx.args};return G.tipModal(tip);}}
  return act0(a,d,el);};
const a2=G.act2;G.act2=(a,d,el)=>{const s=S(),ui=H().ui;
  switch(a){
  case 'sldChip':{const w=document.querySelector(`[data-sld="${d.id}"]`);const max=+w.dataset.max,min=+w.dataset.min;setSld(d.id,min+(max-min)*(+d.f));return;}
  case 'trdMode':ui.tmode=d.k;return G.tradeModal(ui.mk2||'stk',ui.tsym);
  case 'trdGo':{const v=sldVal('trd');const coin=d.k==='cry';let r;if(d.m==='buy')r=G.trade(coin?'c':'s',d.s,G.qtyFor(d.s,v));else{const book=coin?s.fin.cry:s.fin.stk;const own=book[d.s]||0;const val=own*s.mkt[d.s].p/1e6;r=G.trade(coin?'c':'s',d.s,-own*(val>0?Math.min(1,v/val):0));}
    if(r.ok)G.logRes(coin?'Crypto':'Stocks',r.m);ui.mk2=d.k;return G.tradeModal(d.k,d.s,r.m);}
  case 'amtGo':{const v=sldVal('amt');let r;const k=d.k;
    if(k==='sav'||k==='own')r=G.saveTo(k,v);else if(k==='savW')r=G.saveTo('sav',-v);else if(k==='ownW')r=G.saveTo('own',-v);else r=G.giveAmt?G.giveAmt(v):{ok:0,m:'?'};
    return G.amtModal(k,r.m);}
  case 'amtOpen':return G.amtModal(d.k);
  case 'tipGo':{const v=sldVal('tip');const tip=ui.tip;const pct=s.cash>0?v/s.cash:0;let m;
    if(tip.invest){const A=G.ACT.invest;m=A(Object.assign({},tip.invest,{pct}));}
    else m=G.ACT.insider(Object.assign({},tip,{pct}));
    H().closeOv();G.save();H().ov(`<div class="card res brief"><div class="eyebrow">Result</div><p>${esc(m)}</p><button class="opt" data-a="cont">Continue</button></div>`,'cardov');return;}
  case 'tipSkip':H().closeOv();G.pump();return;
  case 'ambTog':{s.amb=s.amb||[];const i=s.amb.indexOf(d.k);if(i>=0)s.amb.splice(i,1);else if(s.amb.length<3)s.amb.push(d.k);G.save();H().render();return;}
  case 'side':{const r=G.startSide(d.k);H().ui.meMsg=r.m;G.save();H().render();return;}
  case 'quit':{const r=G.quitJob();H().ui.meMsg=r.m;G.save();H().render();return;}
  case 'sab':{const r=G.sabbatical();H().ui.meMsg=r.m;G.save();H().render();return;}
  }
  if(a2)return a2(a,d,el);};
/* replace stock modal with slider version */
G.stockModal2=G.tradeModal;
})(window.G=window.G||{});
(function(G){
'use strict';
const S=()=>G.S;const {cl}=G;const $$=v=>G.$(v);const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

G.sldRead.nego=v=>{const n=S().nego;if(!n)return '';const r=v/n.ask;const odds=cl((r-0.9)*5,0.03,0.95);return `<div class="rd"><span>Their ask</span><b>${$$(n.ask)}</b></div><div class="rd"><span>Offer vs ask</span><b>${Math.round(r*100)}%</b></div><div class="rd"><span>Rough odds they sign</span><b>${r>=1?'Very likely':Math.round(odds*100)+'%'}</b></div>`;};
const nm0=G.uiNego;if(nm0)G.uiNego=(m)=>{const r=nm0(m);if(document.querySelector('[data-sld=nego]')&&S().nego)setSld('nego',+(S().nego.ask*0.94).toFixed(2));return r;};

document.addEventListener('input',e=>{const el=e.target;if(!el||!el.dataset)return;
  if(el.dataset.sync){const r=document.getElementById(el.dataset.sync);if(!r)return;const v=parseFloat(String(el.value).replace(/[^\d.\-]/g,''));if(isNaN(v))return;r.value=Math.max(+r.min,Math.min(+r.max,v));r.dispatchEvent(new Event('input',{bubbles:true}));}
  if(el.type==='range'&&el.id){const t=document.querySelector(`[data-sync="${el.id}"]`);if(t&&document.activeElement!==t)t.value=el.value;}});
/* ---------- hub: heir path, ambitions, split, career web ---------- */
G.heirPathHtml=()=>{const s=S();if(s.role!=='heir'||!s.hk)return '';const st=G.heirStage(),idx=G.HEIR_STAGES.findIndex(x=>x[0]===st);
  const steps=G.HEIR_STAGES.map(([k,ic,n,age],i)=>`<div class="pstep ${i<idx?'done':i===idx?'cur':''}"><span class="pdot">${i<idx?'✓':i+1}</span><span><b>${n}</b><small>${age}</small></span></div>`).join('');
  const ms=G.heirMiles().map(([t,ok,v])=>`<div class="kv"><span>${ok?'✓':'○'} ${esc(t)}</span><b class="sm">${esc(v)}</b></div>`).join('');
  return `<section class="panel path"><div class="eyebrow">Your path</div><h3>${st==='rebel'?'Your own road':esc(G.HEIR_STAGES[Math.max(0,idx)][2])}</h3><div class="psteps">${steps}</div><h4>This stage's milestones</h4>${ms}</section>`;};
G.ambHtml=()=>{const s=S();const done=s.ambDone||[];const list=Object.entries(G.AMB).filter(([k,a])=>(!a.adult||s.age>=18)&&(!a.heir||s.heir));
  return `<section class="panel"><div class="eyebrow">Ambitions</div><h3>Goals you choose <span class="mut sm">pick up to 3</span></h3><div class="ambs">${list.map(([k,a])=>{const on=(s.amb||[]).includes(k);return `<button class="amb ${on?'on':''} ${done.includes(k)?'done':''}" data-a="ambTog" data-k="${k}">${done.includes(k)?'✓ ':''}${esc(a.n)}</button>`;}).join('')}</div></section>`;};
G.splitHtml=()=>{const s=S(),sp=G.splitEnsure(s);const L={work:'Work',life:s.age<18?'School & friends':'Life',rest:'Rest'};
  return `<section class="panel"><div class="eyebrow">This week</div><h3>How you split your time</h3><div class="splitbar">${['work','life','rest'].map(k=>`<i class="sp-${k}" style="width:${sp[k]}%"></i>`).join('')}</div>
   ${['work','life','rest'].map(k=>`<div class="kv step"><span>${L[k]}</span><span class="stp"><button data-a="split" data-k="${k}" data-d="-5" aria-label="less ${L[k]}">−</button><b>${sp[k]}%</b><button data-a="split" data-k="${k}" data-d="5" aria-label="more ${L[k]}">+</button></span></div>`).join('')}
   <div class="mut sm">More work builds your effort score. More life helps relationships${s.role==='heir'?' and grades':''}. More rest lowers stress.</div></section>`;};
G.webHtml=()=>{const s=S();const sd=s.side;const adult=s.age>=18;
  const br=[['Front office','scout → director → AGM → GM → president'],['Coaching','video coach → assistant / AHL → head coach → GM'],['Ownership','president → control group → owner'],['Family',"Owner's Kid → board seat → president / owner"],['Side careers','media · business · city politics · agent'],['Breaks','sabbatical · fired & rebuild · comeback']];
  return `<section class="panel web"><div class="eyebrow">Career web</div><h3>Many routes, not one ladder</h3>${br.map(([a,b])=>`<div class="kv"><span>${a}</span><b class="sm">${esc(b)}</b></div>`).join('')}
   <h4>Side career ${sd?`<span class="mut sm">${esc(G.SIDES[sd.k].n)} · ${esc(G.SIDES[sd.k].lv[sd.lvl-1])}</span>`:''}</h4>
   ${adult?`<div class="row wrap">${Object.entries(G.SIDES).filter(([k])=>!sd||sd.k!==k).map(([k,d])=>`<button class="sm2" data-a="side" data-k="${k}">${esc(d.n)}</button>`).join('')}${s.sab?'<span class="mut sm">On sabbatical</span>':`<button class="sm2 ghost2" data-a="sab">Take a sabbatical</button>`}${s.role!=='heir'&&s.role!=='owner'&&!s.fired?'<button class="sm2 ghost2" data-a="quit">Resign, nothing lined up</button>':''}</div>`:'<div class="mut sm">Side careers open at 18.</div>'}
   ${(s.web&&s.web.hist||[]).length?`<h4>Turns you took</h4>${s.web.hist.map(h=>`<div class="mut sm">S${h.s}: ${esc(h.t)}</div>`).join('')}`:''}</section>`;};
const a3=G.act2;G.act2=(a,d,el)=>{if(a==='split'){G.splitStep(d.k,+d.d);G.save();H().render();return;}return a3(a,d,el);};

/* ================= v2.4.1 UI part 2: briefing, income, family tree, takeovers, youth businesses ================= */
})(window.G=window.G||{});
(function(G){
'use strict';
const S=()=>G.S;const H=()=>G.uiH;const $$=v=>G.$(v);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const INT={team:'wants the team',none:'not interested in the team',neutral:'undecided'};
/* income line */
G.incomeHtml=()=>{const s=S();const i=G.incomeInfo();const yb=(s.yb||[]).length?` · ${s.yb.length} youth business${s.yb.length>1?'es':''}`:'';
  const next=s.phase==='reg'?`Next payday: end of week ${s.week+1}`:'Paid in the regular season';
  return `<section class="panel inc"><div class="eyebrow">Income</div><div class="kv"><span>${esc(i.label)}${i.side?` + ${esc(G.SIDES[s.side.k].n)}`:''}</span><b>${$$(i.wk+(i.sideWk||0))}/wk</b></div>
   <div class="kv"><span>Season pay (26 wks, before tax)</span><b>${$$(i.yr+(i.side||0))}</b></div><div class="mut sm">${next}${yb}</div></section>`;};
/* concierge briefing */
G.briefHtml=()=>{const s=S();G.v241ensure(s);const items=[];const t=G.my();
  const rec=G.record();items.push(`${G.theNick(t).replace(/^t/,'T')} ${G.vb(t,'is','are')} ${G.rec(t)}${rec>0.55?', in good form':rec<0.45?', struggling':''}.`);
  const th=(s.threads||[]).slice().sort((a,b)=>a.due-b.due)[0];if(th){const wk=th.due-(s.season*40+s.week);items.push(wk<=0?'An open matter from earlier is due.':'Something from earlier may come back in a few weeks.');}
  if(s.mix&&s.season>1)items.push(s.mix.lucky==='lucky'?'Outlook this season: favorable.':s.mix.lucky==='rough'?'Outlook this season: a tougher year.':'Outlook this season: steady.');
  if(s.sale){const st=s.teams[s.sale.tid];items.push(`The ${st.city} ${st.nick} are for sale (about ${$$(s.sale.ask)}). See Me → Takeovers.`);}
  if(s.disowned)items.push('Family status: disowned. Allowance and family perks are cut off.');
  const i=G.incomeInfo();items.push(`Income: ${esc(i.label)}, ${$$(i.wk+(i.sideWk||0))} a week.`);
  const hr=new Date().getHours();const greet=hr<12?'Your morning brief':hr<18?'Your afternoon brief':'Your evening brief';
  return `<section class="panel brief"><div class="eyebrow">Concierge</div><h3>${greet}</h3><ul class="bl">${items.map(x=>`<li>${x}</li>`).join('')}</ul></section>`;};
/* family tree / succession */
G.famHtml=()=>{const s=S();const f=G.famEnsure(s);const ord=G.succOrder(s);
  const node=(n,sub,you,out)=>`<div class="famnode${you?' you':''}"><b>${esc(n)}${you?' (you)':''}</b><small>${esc(sub)}${out?' · stepped out':''}</small></div>`;
  const kids=[node(s.name,s.role==='heir'||s.heir?INT[(s.hk&&s.hk.rebel)?'none':'team']:'not in the family business',true,!!s.disowned)].concat(f.sibs.map(sb=>node(sb.n,`${sb.age} · ${INT[sb.interest]} · relationship ${Math.round(sb.rel)}`,false,sb.out)));
  return `<section class="panel fam"><div class="eyebrow">Family</div><h3>${esc(G.FAMTEMP[f.temp])}</h3>
   ${f.dad.n?`<div class="kv"><span>Dad</span><b>${f.dad.age}${f.retired?' · retired':''}</b></div>`:''}
   <div class="famtree">${kids.join('')}</div>
   ${f.dad.n?`<h4>Line of succession</h4>${ord.map((k,i)=>`<div class="kv"><span>${i+1}. ${esc(k.n)}${k.you?' (you)':''}</span><b class="sm">${k.out?'out':esc(INT[k.interest]||'')}</b></div>`).join('')}
   <div class="mut sm">Order shifts slowly with age, interest and your standing with Dad.${f.disChain?` Strikes: ${f.disChain}/3.`:''}</div>`:''}</section>`;};
/* youth businesses */
G.ybizHtml=()=>{const s=S();const own=s.yb||[];
  const avail=G.YBIZ.filter(d=>!own.some(b=>b.k===d.k));
  return `<section class="panel yb"><div class="eyebrow">Side hustles</div><h3>Small businesses</h3>
   ${own.map((b,i)=>{const d=G.YBIZ.find(x=>x.k===b.k);return `<div class="kv"><span>${esc(d.n)} · level ${b.lvl}${b.dad?' · Dad co-invested':''}</span><b>${$$(b.val)}</b></div><button class="sm2" data-a="ybGrowOpen" data-i="${i}">Reinvest…</button>`;}).join('')}
   ${avail.length?`<h4>Start one</h4>${avail.map(d=>`<div class="kv"><span>${esc(d.n)} <small class="mut">from ${$$(d.cost)}${s.age<d.min?` · opens at ${d.min}`:''}</small></span><button class="sm2" data-a="ybOpen" data-k="${d.k}" ${s.age<d.min?'disabled':''}>Start…</button></div>`).join('')}`:''}
   ${s.age<18?'<div class="mut sm">Under 18, a parent usually co-signs. Dad may put in half if he likes the plan.</div>':''}</section>`;};
G.ybModal=(k,msg)=>{const s=S();const d=G.YBIZ.find(x=>x.k===k);const max=Math.max(d.cost,Math.min(Math.max(s.cash,d.cost),d.cost*20));
  G.sldRead.yb=v=>`<div class="rd"><span>Minimum</span><b>${$$(d.cost)}</b></div><div class="rd"><span>Expected yearly return</span><b>~${Math.round(d.y*100)}%</b></div>`;
  H().ov(`<div class="modal brief"><div class="eyebrow">Side hustle</div><h3>${esc(d.n)}</h3>${msg?`<div class="msg">${esc(msg)}</div>`:''}
   ${G.sldHtml({id:'yb',label:'Startup investment',min:d.cost,max,value:Math.min(max,Math.max(d.cost,s.cash*0.25))})}
   ${s.age<18&&s.heir&&!s.disowned?`<label class="chk"><input type="checkbox" id="ybcos"> Ask Dad to co-invest (he may put in half)</label>`:''}
   <button class="big" data-a="ybGo" data-k="${k}">Start it</button><button class="ghost" data-a="closeOv">Cancel</button></div>`);setTimeout(()=>G.setSld('yb',Math.min(max,Math.max(d.cost,s.cash*0.25))),0);};
G.ybGrowModal=(i)=>{const s=S();const b=(s.yb||[])[i];if(!b)return;const d=G.YBIZ.find(x=>x.k===b.k);
  H().ov(`<div class="modal brief"><div class="eyebrow">Reinvest</div><h3>${esc(d.n)}</h3>${G.sldHtml({id:'ybg',label:'Amount to reinvest',min:0,max:Math.max(0.0001,s.cash),value:s.cash*0.2})}
   <button class="big" data-a="ybGrowGo" data-i="${i}">Reinvest</button><button class="ghost" data-a="closeOv">Cancel</button></div>`);};
/* takeovers */
G.takeoverHtml=()=>{const s=S();if(s.age<18)return '';const t=G.my();const out=[];
  if(s.heir&&s.role!=='owner'){const fair=t.val*0.9;out.push(`<div class="kv"><span>Buy out Dad · ${esc(t.city)} ${esc(t.nick)}</span><b>fair ~${$$(fair)}</b></div><button class="sm2" data-a="buyDadOpen">Make an offer…</button>
    <div class="kv"><span>Buy a minority partner's stake</span><b class="sm">hostile route</b></div><button class="sm2 ghost2" data-a="hostile">Approach a partner</button>`);}
  if(s.sale){const st=s.teams[s.sale.tid];out.push(`<div class="kv"><span>For sale: ${esc(st.city)} ${esc(st.nick)}</span><b>ask ~${$$(s.sale.ask)}</b></div>${s.sale.dadBids?'<div class="mut sm">Dad\'s group is expected to bid.</div>':''}<button class="sm2" data-a="rivalOpen">Place a bid…</button>`);}
  if(s.rivalOwn){const st=s.teams[s.rivalOwn.tid];out.push(`<div class="kv"><span>You own the ${esc(st.city)} ${esc(st.nick)}</span><b>${$$(s.rivalOwn.cost)}</b></div>`);}
  if(!out.length)return '';
  return `<section class="panel tk"><div class="eyebrow">Takeovers</div><h3>Buying control</h3>${out.join('')}</section>`;};
G.buyDadModal=(msg)=>{const s=S(),t=G.my();const fair=t.val*0.9;const funds=s.cash+(s.fin?s.fin.sav+s.fin.own:0)+G.loanRoom();
  G.sldRead.bd=v=>{const r=v/fair;return `<div class="rd"><span>Fair value</span><b>${$$(fair)}</b></div><div class="rd"><span>Offer vs fair</span><b>${Math.round(r*100)}%</b></div><div class="rd"><span>You can finance</span><b>${$$(funds)}</b></div>`;};
  H().ov(`<div class="modal brief"><div class="eyebrow">Takeover</div><h3>Offer for Dad's team</h3><p class="mut sm">Dad weighs the price, your relationship and how things have gone between you. He may accept, counter or refuse.</p>${msg?`<div class="msg">${esc(msg)}</div>`:''}
   ${G.sldHtml({id:'bd',label:'Your offer',min:+(fair*0.5).toFixed(1),max:+(fair*1.6).toFixed(1),value:+fair.toFixed(1)})}
   <button class="big" data-a="buyDadGo">Send the offer</button><button class="ghost" data-a="closeOv">Cancel</button></div>`);};
G.rivalModal=(msg)=>{const s=S();const sl=s.sale;if(!sl)return;const st=s.teams[sl.tid];
  G.sldRead.rb=v=>`<div class="rd"><span>Asking price</span><b>${$$(sl.ask)}</b></div><div class="rd"><span>Your cash</span><b>${$$(s.cash)}</b></div><div class="rd"><span>Loan room</span><b>${$$(G.loanRoom())}</b></div>`;
  H().ov(`<div class="modal brief"><div class="eyebrow">Franchise for sale</div><h3>Bid for the ${esc(st.city)} ${esc(st.nick)}</h3>${msg?`<div class="msg">${esc(msg)}</div>`:''}
   ${G.sldHtml({id:'rb',label:'Your bid',min:+(sl.ask*0.6).toFixed(1),max:+(sl.ask*1.6).toFixed(1),value:+sl.ask.toFixed(1)})}
   <div class="row wrap"><label class="chk"><input type="radio" name="rfin" value="cash" checked> Cash</label><label class="chk"><input type="radio" name="rfin" value="loan"> Loan (up to half)</label><label class="chk"><input type="radio" name="rfin" value="group"> Investor group (40%)</label></div>
   <button class="big" data-a="rivalGo">Submit bid</button><button class="ghost" data-a="closeOv">Cancel</button></div>`);};
G.bizModal=(k,msg)=>{const s=S();const d=G.BIZ.find(x=>x.k===k);if(!d)return;const max=Math.max(d.cost,Math.min(s.cash,d.cost*5));
  G.sldRead.biz=v=>{const yr=d.y?v*d.y:0;const rk=d.risk>=.5?'high':d.risk>=.3?'medium':'low';return `<div class="rd"><span>Expected yearly income</span><b>${d.y?'~'+$$(yr):'varies'}</b></div><div class="rd"><span>Per month, roughly</span><b>${d.y?$$(yr/12):'varies'}</b></div><div class="rd"><span>Risk</span><b>${rk}</b></div><div class="rd"><span>Upside / downside</span><b>boom +70% · bad manager −60%</b></div>`;};
  H().ov(`<div class="modal brief"><div class="eyebrow">Investment</div><h3>${esc(d.n)}</h3>${msg?`<div class="msg">${esc(msg)}</div>`:''}<div class="mut sm">Minimum ${$$(d.cost)}. A bigger stake earns proportionally more, and loses more if it goes wrong.</div>
   ${G.sldHtml({id:'biz',label:'Amount to invest',min:d.cost,max,value:Math.min(max,d.cost)})}
   <button class="big" data-a="bizGo" data-k="${k}" ${s.cash<d.cost?'disabled':''}>Invest</button><button class="ghost" data-a="closeOv">Cancel</button></div>`);setTimeout(()=>G.setSld('biz',Math.min(max,d.cost)),0);};
const prev=G.act2;G.act2=(a,d,el)=>{const s=S();
  switch(a){
   case 'mDo':if(d.k==='bBuy'){G.bizModal(d.s);return;}break;
   case 'bizGo':{const r=G.bizBuy(d.k,G.sldVal('biz'));G.save();if(r.ok){H().closeOv();H().render();H().toast(r.m);}else G.bizModal(d.k,r.m);return;}
   case 'ybOpen':G.ybModal(d.k);return;
   case 'ybGo':{const cos=document.getElementById('ybcos');const r=G.ybuy(d.k,G.sldVal('yb'),!!(cos&&cos.checked));G.save();if(r.ok){H().closeOv();H().render();H().toast(r.m);}else G.ybModal(d.k,r.m);return;}
   case 'ybGrowOpen':G.ybGrowModal(+d.i);return;
   case 'ybGrowGo':{const r=G.ybGrow(+d.i,G.sldVal('ybg'));G.save();H().closeOv();H().render();H().toast(r.m);return;}
   case 'buyDadOpen':G.buyDadModal();return;
   case 'buyDadGo':{const r=G.buyoutDad(G.sldVal('bd'));G.save();if(r.ok){H().closeOv();H().render();H().toast(r.m);}else G.buyDadModal(r.m);return;}
   case 'hostile':{const r=G.hostileBuy();G.save();H().render();H().toast(r.m);return;}
   case 'rivalOpen':G.rivalModal();return;
   case 'rivalGo':{const f=(document.querySelector('input[name=rfin]:checked')||{}).value||'cash';const r=G.rivalBid(G.sldVal('rb'),f);G.save();if(r.ok){H().closeOv();H().render();H().toast(r.m);}else G.rivalModal(r.m);return;}
   case 'closeOv':H().closeOv();return;
  }
  return prev(a,d,el);};
})(window.G=window.G||{});

/* ---------- thin-line SVG icons (replace cartoon emoji in nav and action cards) ---------- */
(function(G){
'use strict';
const P={
 home:'<path d="M4 11l8-7 8 7"/><path d="M6 10v9h12v-9"/><path d="M10 19v-5h4v5"/>',
 team:'<circle cx="9" cy="8" r="3"/><path d="M3.5 19c.5-3.5 3-5 5.5-5s5 1.5 5.5 5"/><circle cx="17" cy="9" r="2.3"/><path d="M16 14.2c2.4 0 4.2 1.4 4.6 4.3"/>',
 life:'<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.6-7 10-7 10z"/>',
 chat:'<path d="M4 6h16v10H10l-4 3v-3H4z"/>',
 trophy:'<path d="M8 5h8v5a4 4 0 01-8 0z"/><path d="M8 7H5v1.5A3 3 0 008 11"/><path d="M16 7h3v1.5a3 3 0 01-3 2.5"/><path d="M12 14v4"/><path d="M8.5 19h7"/>',
 me:'<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.7-4 3.7-6 7-6s6.3 2 7 6"/>',
 doc:'<path d="M7 4h8l3 3v13H7z"/><path d="M10 11h5M10 15h5"/>',
 eye:'<path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.5"/>',
 mic:'<rect x="9" y="3.5" width="6" height="10" rx="3"/><path d="M6 11a6 6 0 0012 0M12 17v3.5"/>',
 people:'<circle cx="9" cy="9" r="3"/><circle cx="16.5" cy="10" r="2.3"/><path d="M3.5 19c.6-3.3 3-5 5.5-5s4.9 1.7 5.5 5"/>',
 phone:'<path d="M6 4h3l1.5 4-2 1.3a10 10 0 005.2 5.2L15 12.5l4 1.5v3a2 2 0 01-2 2A13 13 0 014 6a2 2 0 012-2z"/>',
 pen:'<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
 build:'<path d="M4 20V9l8-5 8 5v11"/><path d="M4 20h16M9 20v-6h6v6"/>',
 ticket:'<path d="M3.5 8a2 2 0 002-2h13a2 2 0 002 2v2a2 2 0 000 4v2a2 2 0 00-2 2h-13a2 2 0 00-2-2v-2a2 2 0 000-4z" transform="translate(0 -1)"/><path d="M14 7v10" stroke-dasharray="1.5 2"/>',
 chart:'<path d="M4 20V5"/><path d="M4 20h16"/><path d="M7 15l4-4 3 3 5-6"/>',
 brief:'<rect x="3.5" y="8" width="17" height="11" rx="1.5"/><path d="M9 8V6a1 1 0 011-1h4a1 1 0 011 1v2M3.5 13h17"/>',
 moon:'<path d="M19 14.5A7.5 7.5 0 019.5 5a7.5 7.5 0 109.5 9.5z"/>',
 video:'<rect x="3.5" y="6" width="12" height="12" rx="1.5"/><path d="M15.5 10.5l5-3v9l-5-3"/>',
 target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/>',
 book:'<path d="M5 5h6a2 2 0 012 2v12a2 2 0 00-2-2H5zM19 5h-6"/><path d="M19 5v12h-6"/>',
 crown:'<path d="M4 17l-1-9 5 4 4-7 4 7 5-4-1 9z"/><path d="M5 20h14"/>',
 door:'<path d="M6 20V4h9v16"/><path d="M4 20h16"/><circle cx="12.5" cy="12" r=".8"/>',
 coin:'<circle cx="12" cy="12" r="8"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.7-1.5-1.5 0-2.6.8-2.6 2 0 3 5.4 1.5 5.4 4.2 0 1.2-1.2 2-2.7 2-1.3 0-2.3-.6-2.8-1.7M12 6.5V8M12 16v1.5"/>',
 rink:'<rect x="3.5" y="6" width="17" height="12" rx="5"/><path d="M12 6v12"/><circle cx="12" cy="12" r="2"/>',
 swap:'<path d="M5 8h13l-3-3M19 16H6l3 3"/>',
 cap:'<path d="M2.5 10L12 5l9.5 5-9.5 5z"/><path d="M6.5 12.5V17c2.5 2 8.5 2 11 0v-4.5"/>',
 map:'<path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2z"/><path d="M9 4v14M15 6v14"/>',
 dot:'<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/>'};
const M={'🏠':'home','🏒':'rink','❤️':'life','🐦':'chat','🏆':'trophy','👤':'me',
 '🎞️':'video','🔎':'eye','🗣️':'mic','🧳':'brief','⭐':'crown','🎯':'target','🧑‍🏫':'people','📋':'doc','⛸️':'rink','⏱️':'target','🤝':'people','🎙️':'mic','📞':'phone','✍️':'pen','🏗️':'build','🗺️':'map','🎟️':'ticket','📊':'chart','🏟️':'build','🌭':'coin','🧑‍💼':'brief','💼':'brief','👔':'brief','🍸':'people','🛌':'moon','🧭':'map','📺':'video','🎬':'video','🥅':'rink','🔁':'swap','🧊':'rink','🧩':'swap','📨':'doc','🗂️':'doc','🧮':'chart','🙋':'people','📣':'mic','📚':'book','🔭':'eye','🧢':'cap','🍽️':'people','💵':'coin','🎓':'cap','🏛️':'build','👑':'crown','🚪':'door'};
G.ico=(e,cls)=>{const n=M[e];if(!n)return e;return `<svg class="ico ${cls||''}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;};
})(window.G=window.G||{});
