/* v2.4 UI: staff room, attributes, God Mode player editor, read-only lines, trade builder, money screens, start-screen backgrounds. */
(function(G){
'use strict';
const H=()=>G.uiH,S=()=>G.S;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=s=>document.querySelector(s);
const toast=m=>H().toast(m),ov=h=>{H().ov(h);G.navPush&&G.navPush();},closeOv=()=>H().closeOv(),render=()=>H().render(),pump=()=>H().pump();
const $$=v=>G.$(v);
const spark=(h,w,ht)=>{w=w||84;ht=ht||24;if(!h||h.length<2)return '';const mn=Math.min(...h),mx=Math.max(...h),r=mx-mn||1;const pts=h.map((v,i)=>`${(i/(h.length-1)*w).toFixed(1)},${(ht-2-(v-mn)/r*(ht-4)).toFixed(1)}`).join(' ');
  const up=h[h.length-1]>=h[0];return `<svg class="spark" width="${w}" height="${ht}" viewBox="0 0 ${w} ${ht}"><polyline fill="none" stroke="${up?'#3ddc97':'#ff6b6b'}" stroke-width="1.8" points="${pts}"/></svg>`;};
G.spark=spark;
/* ---------- staff room ---------- */
G.advHtml=()=>{const s=S(),l=G.advList();if(!l.length)return '';
  return `<section class="panel"><h3>Staff room</h3>${l.map((a,i)=>{const [ic,n]=G.ADV_WHO[a.who];const pp=a.args.pid?G.P(a.args.pid):a.args.up?G.P(a.args.up):null;return `<div class="adv"><div class="advt">${pp?G.ovrB(pp.ovr,pp.age<=24?pp.pot:0):''}<div><b>${ic} ${esc(a.t)}</b><br><span class="mut sm">${n} · staff rating ${a.q} · ${esc(a.why)}</span></div></div><div class="row"><button class="sm2" data-a="advAcc" data-i="${i}">Accept</button><button class="sm2 ghost2" data-a="advDis" data-i="${i}">Dismiss</button></div></div>`;}).join('')}
   <div class="mut sm">Better staff spot more and misread less. They only suggest what your job can act on.</div></section>`;};
/* ---------- attributes ---------- */
G.attrHtml=p=>{if(!p.at)G.attrSync(p);const L=G.ATTR[p.pos==='G'?'G':'S'];return `<div class="attrs">${L.map(([k,l])=>{const v=Math.round(p.at[k]);return `<div class="atr"><span>${l}</span><i><em style="width:${v}%;background:${v>=80?'#3ddc97':v>=65?'#6aa0ff':v>=50?'#f3c53d':'#ff6b6b'}"></em></i><b>${v}</b></div>`;}).join('')}</div>`;};
function editModal(id){const p=G.P(id);if(!p)return;if(!p.at)G.attrSync(p);const L=G.ATTR[p.pos==='G'?'G':'S'];const n=(k,l,v,st)=>`<label class="gf">${l}<input type="number" id="pe_${k}" value="${v}" step="${st||1}"></label>`;
  ov(`<div class="modal"><h3>✏️ Edit player</h3><label class="gf">Name<input id="pe_n" value="${esc(p.n)}" maxlength="26"></label>
   <div class="g2">${n('age','Age',p.age)}${n('pot','Potential',p.pot||p.ovr)}<label class="gf">Position<select id="pe_pos">${['C','W','D','G'].map(x=>`<option ${p.pos===x?'selected':''}>${x}</option>`).join('')}</select></label>${n('sal','Salary $M',p.sal,0.05)}${n('yrs','Years',p.yrs)}</div>
   <h4>Attributes (OVR follows)</h4><div class="g2">${L.map(([k,l])=>n('a_'+k,l,Math.round(p.at[k]))).join('')}</div>
   <button class="big" data-a="pEditSave" data-id="${p.id}">Save</button><button class="ghost" data-a="close2">Cancel</button></div>`);}
function editSave(id){const s=S(),p=G.P(id);if(!p)return;s.god=true;s.ss.godUsed=true;const v=k=>+$('#pe_'+k).value;
  p.n=($('#pe_n').value||p.n).trim().slice(0,26);p.age=Math.max(16,Math.min(48,v('age')|0));p.sal=Math.max(0,+v('sal').toFixed(3));p.yrs=Math.max(0,Math.min(8,v('yrs')|0));
  const np=$('#pe_pos').value,wasG=p.pos==='G',L=G.ATTR[wasG?'G':'S'],at={};L.forEach(([k])=>at[k]=Math.max(20,Math.min(99,v('a_'+k))));
  if((np==='G')!==wasG){p.pos=np;p.at=null;G.attrGen(p);}else{p.pos=np;G.attrSet(p,at);}p.pot=Math.max(p.ovr,Math.min(99,v('pot')|0));s.lines=null;toast(`${p.n} saved. OVR ${p.ovr}.`);closeOv();render();}
/* ---------- lines (read-only for everyone but the bench boss) ---------- */
G.linesRO=()=>{const s=S(),L=G.lineup(s.tid),nm=id=>{const p=G.P(id);return p?`<span class="ovs ${G.ovrT(p.ovr)}">${p.ovr}</span> ${esc(p.n.split(' ').pop())}`:'—';};
  return `<section class="panel"><h3>Lines</h3><div class="mut sm">Team rating ${G.trat(s.tid).toFixed(1)} · the head coach's current deployment.</div>
   ${L.F.map((l,i)=>`<div class="lro"><b>L${i+1}</b>${l.map(nm).join(' · ')}</div>`).join('')}${L.D.map((l,i)=>`<div class="lro"><b>D${i+1}</b>${l.map(nm).join(' · ')}</div>`).join('')}
   <div class="lro"><b>G</b>${nm(L.G[0])} <span class="mut sm">(backup ${nm(L.G[1])})</span></div>${s.role==='asstCoach'?'<div class="mut sm">Want changes? Use "Suggest a line change" on the Hub.</div>':''}</section>`;};
/* ---------- trade builder ---------- */
const tb=()=>{const u=H().ui;if(!u.tb){const s=S();const t=s.teams.filter(x=>x.id!==s.tid)[0];u.tb={tid:t.id,give:[],get:[],cash:0};}return u.tb;};
G.tbButton=()=>{const s=S();if(!(G.canTrade()||G.canPitchTrade())||s.phase!=='reg'||s.week>G.DEADLINE)return '';return `<button class="big2" data-a="tbOpen">🛠️ Build a trade</button>`;};
function tbModal(msg){const s=S(),b=tb(),t=s.teams[b.tid];const tg=new Set(s.ss.targets||[]);
  const chip=(p,side)=>{const on=(side==='g'?b.give:b.get).includes(p.id);return `<button class="tchip${on?' on':''}${tg.has(p.id)?' tgt':''}" data-a="tbTog" data-side="${side}" data-id="${p.id}"><span class="ovs ${G.ovrT(p.ovr)}">${p.ovr}</span> ${esc(p.n.split(' ').pop())} <small>${p.pos} · ${$$(p.sal)}</small></button>`;};
  const mine=G.roster(s.tid).filter(p=>!p.nmc).sort((a,b)=>b.ovr-a.ovr),their=G.roster(b.tid).sort((a,b)=>b.ovr-a.ovr);
  const e=(b.give.length||b.cash)&&b.get.length?G.tbEval(b.tid,b.give,b.get,b.cash):null;
  ov(`<div class="modal"><h3>🛠️ Trade builder</h3><label class="gf">Partner<select data-a2="tbTeam">${s.teams.filter(x=>x.id!==s.tid).map(x=>`<option value="${x.id}" ${x.id===b.tid?'selected':''}>${x.ab} ${esc(x.nick)} · GM ${esc(x.gm)} (${x.rel>0?'+':''}${x.rel})</option>`).join('')}</select></label>
   <h4>You send</h4><div class="tchips">${mine.map(p=>chip(p,'g')).join('')}</div>
   <h4>You get from ${t.ab}</h4><div class="tchips">${their.map(p=>chip(p,'r')).join('')}</div>
   <label class="gf">Add team cash $M<input type="number" data-a2="tbCash" min="0" step="0.5" value="${b.cash}"></label>
   ${e?`<div class="${e.ok?'msg':'warn'}">${esc(e.m)}<br><span class="sm">Value in ${$$(e.vin)} · they want ~${$$(e.vout)} · your cap room after ${$$(e.capAfter)}</span></div>`:'<div class="mut sm">Tap players on both sides. 🎯 = flagged by your scouts.</div>'}
   ${msg?`<div class="warn">${esc(msg)}</div>`:''}
   <button class="big" data-a="tbGo" ${e?'':'disabled'}>${G.canTrade()?'Propose':'Pitch it to the GM'}</button><button class="ghost" data-a="close2">Close</button></div>`);}
/* ---------- money: life tab ---------- */
G.lifeMoney=()=>{const s=S();G.finEnsure(s);const f=s.fin,fl=G.flow(),net=fl.inc.reduce((a,x)=>a+x[1],0)-fl.out.reduce((a,x)=>a+x[1],0);
  const B=[['home','🏠','Home',G.HOMES[f.home.i]&&f.home.k==='o'?G.HOMES[f.home.i][0]:G.RENT[f.home.i][0]],['ride','🚗','Car & watch',G.CARS[f.car.i][0]],['ls','✨','Lifestyle',G.LS[f.ls]],['stk','📈','Stocks',$$(G.stkVal())],['cry','🪙','Crypto',$$(G.cryVal())],['biz','🏪','Businesses',`${f.biz.length} owned`],['sav','🏦','Savings & ownership fund',$$(f.sav+f.own)],['give','🎁','Giving, trips & gifts','rep, stress, love']];
  return `<section class="panel"><h3>💰 Money</h3><div class="money"><div><small>Cash</small><b class="gold">${$$(s.cash)}</b></div><div><small>Net worth</small><b>${$$(G.netWorth())}</b></div><div><small>Monthly net (in season)</small><b class="${net>=0?'g':'r'}">${net>=0?'+':''}${$$(net)}</b></div></div>
   <div class="grid2">${B.map(([k,ic,l,sub])=>`<button class="free" data-a="mOpen" data-k="${k}"><span class="fi">${ic}</span><span><b>${l}</b><br><span class="mut sm">${esc(sub)}</span></span></button>`).join('')}</div>${f.student>0?`<div class="mut sm">Student loan: ${$$(f.student)} at 5%.</div>`:''}</section>`;};
/* ---------- money: me tab ---------- */
G.meMoney=()=>{const s=S();G.finEnsure(s);const f=s.fin,fl=G.flow(),ti=fl.inc.reduce((a,x)=>a+x[1],0),to=fl.out.reduce((a,x)=>a+x[1],0);
  const row=(l,v,c)=>`<div class="kv"><span>${l}</span><b class="${c||''}">${v<0?'-':''}${$$(Math.abs(v))}</b></div>`;
  const nw=[['Cash',s.cash],['Savings + ownership fund',f.sav+f.own],['Stocks',G.stkVal()],['Crypto',G.cryVal()],['Businesses',G.bizVal()],['Home equity',G.homeEq()],['Car + watch',f.car.val+f.watch.val],[`Team stake ${s.stake.pct}%`,G.stakeVal()],['Bank loan',-(s.debt||0)],['Student loan',-f.student],['Mortgage (in equity)',0]].filter(x=>Math.abs(x[1])>=0.0005);
  return `<section class="panel"><h3>Net worth ${spark(f.nwh,90,24)}</h3>${nw.map(([l,v])=>row(l,v,v<0?'r':'')).join('')}<div class="kv"><span><b>Total</b></span><b class="gold">${$$(G.netWorth())}</b></div></section>
  <section class="panel"><h3>Monthly cash flow <span class="mut sm">(in season)</span></h3>${fl.inc.filter(x=>x[1]>0).map(([l,v])=>row('➕ '+l,v,'g')).join('')}${fl.out.map(([l,v])=>row('➖ '+l,-v,'r')).join('')}
   <div class="kv"><span><b>Net per month</b></span><b class="${ti-to>=0?'g':'r'}">${ti-to>=0?'+':'-'}${$$(Math.abs(ti-to))}</b></div><div class="mut sm">Salary is paid during the regular season. Businesses, dividends and endorsements pay every week.</div></section>`;};
/* ---------- money modals ---------- */
const btn=(a,k,l,dis,x)=>`<button class="sm2${dis?' ghost2':''}" data-a="${a}" data-k="${k}" ${x||''} ${dis?'disabled':''}>${l}</button>`;
function mModal(k,msg){const s=S(),f=s.fin;let h='';const m=msg?`<div class="msg">${esc(msg)}</div>`:'';
  if(k==='home'){const hm=f.home;h=`<h3>🏠 Home</h3><div class="mut sm">Comfort ${G.comfort()}/7: lowers stress every week and helps on dates. ${hm.k==='o'?`Value ${$$(hm.val)} · mortgage ${$$(hm.mort)} · renovations ${hm.reno||0}/2`:'Renting.'}</div>${m}
    <h4>Rent</h4>${G.RENT.map(([n,c],i)=>`<div class="kv"><span>${n} <span class="mut sm">${$$(c/12)}/mo · comfort ${i}</span></span>${hm.k==='r'&&hm.i===i?'<b>Home</b>':btn('mDo','rent',`Move`,hm.k==='o',`data-i="${i}"`)}</div>`).join('')}
    <h4>Buy (20% down + 3% closing)</h4>${G.HOMES.map(([n,c,cf],i)=>`<div class="kv"><span>${n} <span class="mut sm">${$$(c)} · down ${$$(c*0.23)} · comfort ${cf}</span></span>${hm.k==='o'&&hm.i===i?'<b>Yours</b>':btn('mDo','buyH','Buy',hm.k==='o'||s.cash<c*0.23,`data-i="${i}"`)}</div>`).join('')}
    ${hm.k==='o'?`<div class="row">${btn('mDo','reno',`Renovate (${$$(hm.val*0.1)})`,(hm.reno||0)>=2)}${btn('mDo','sellH',`Sell (~${$$(hm.val*0.94-hm.mort)} to you)`)}</div>`:''}`;}
  if(k==='ride'){h=`<h3>🚗 Car & watch</h3><div class="mut sm">Nicer wheels and a watch help on dates and in rooms full of agents. Cars lose ~15% a year.</div>${m}
    <h4>Car</h4>${G.CARS.map(([n,c],i)=>`<div class="kv"><span>${n} <span class="mut sm">${c?$$(c):'free'}</span></span>${f.car.i===i?'<b>Yours</b>':btn('mDo','car',i?'Buy':'Sell car',false,`data-i="${i}"`)}</div>`).join('')}
    <h4>Watch</h4>${G.WATCHES.map(([n,c],i)=>`<div class="kv"><span>${n} <span class="mut sm">${c?$$(c):''}</span></span>${f.watch.i===i?'<b>Yours</b>':btn('mDo','watch',i?'Buy':'Sell',false,`data-i="${i}"`)}</div>`).join('')}`;}
  if(k==='ls'){const d=G.lsDef();h=`<h3>✨ Lifestyle</h3><div class="mut sm">Above your level lowers stress and helps your love life. Below it saves money but grinds on you. Typical for your job: ${G.LS[d]}.</div>${m}
    ${[1,2,3,4,5].map(l=>{const c=G.lsW()*Math.pow(1.55,l-f.ls)*2.5;return `<div class="kv"><span>${G.LS[l]} <span class="mut sm">~${$$(c)}/mo${l>d?' · less stress, more charm':l<d?' · more stress':''}</span></span>${f.ls===l?'<b>Now</b>':btn('mDo','ls','Choose',false,`data-i="${l}"`)}</div>`;}).join('')}`;}
  if(k==='stk'||k==='cry'){const L=k==='stk'?G.STOCKS:G.COINS,book=k==='stk'?f.stk:f.cry;
    h=`<h3>${k==='stk'?'📈 Stocks':'🪙 Crypto'}</h3><div class="mut sm">${k==='stk'?'Prices move weekly. Some pay dividends. 0.1% fee.':'Volatile: big weekly swings, pumps and the odd moonshot. Meme coins are lottery tickets (rare rug pulls). No dividends. 1% fee.'} Cash ${$$(s.cash)}.</div>${m}
    ${L.map(x=>{const q=s.mkt[x.s],h4=q.h[Math.max(0,q.h.length-5)],ch=(q.p/h4-1)*100,own=book[x.s]||0;return `<button class="srow" data-a="mStock" data-k="${k}" data-s="${x.s}"><span><b>${x.s}</b> <span class="mut sm">${esc(x.n)} · ${x.sec}${x.div?` · ${Math.round(x.div*1000)/10}% div`:''}</span><br><span class="sm">$${px(q.p)} <span class="${ch>=0?'g':'r'}">${ch>=0?'+':''}${ch.toFixed(1)}%</span>${own?` · you: ${$$(own*q.p/1e6)}`:''}</span></span>${spark(q.h,70,22)}</button>`;}).join('')}
    <h4>News</h4>${(f.news||[]).slice(0,5).map(n=>`<div class="mut sm">${n.ic} ${esc(n.m)}</div>`).join('')||'<div class="mut sm">Quiet week.</div>'}`;}
  if(k==='biz'){h=`<h3>🏪 Businesses</h3><div class="mut sm">Upfront cost, steady weekly income, normal ups and downs. Max 6.</div>${m}
    ${f.biz.map((b,i)=>{const d=G.BIZ.find(x=>x.k===b.k);return `<div class="deal"><b>${d.ic} ${d.n}</b> <span class="mut sm">lvl ${b.lvl} · manager ${b.mgr}${b.st==='bad'?' · 😬 bad manager':b.st==='boom'?' · 🔥 booming':''}</span><div class="sm">${$$(G.bizInc(b)*2.5)}/mo · worth ${$$(b.val)} · earned ${$$(b.tot||0)}</div>
      <div class="row wrap">${btn('mDo','bUp',`Expand (${$$(b.cost*0.6)})`,b.lvl>=3,`data-i="${i}"`)}${btn('mDo','bMgr','New manager',false,`data-i="${i}"`)}${btn('mDo','bSell','Sell',false,`data-i="${i}"`)}</div></div>`;}).join('')}
    <h4>Opportunities</h4>${G.BIZ.filter(d=>!f.biz.some(b=>b.k===d.k)).map(d=>{const ok=d.need(s);return `<div class="kv"><span>${d.ic} ${d.n} <span class="mut sm">${$$(d.cost)}${d.y?` · ~${Math.round(d.y*100)}%/yr`:d.pod?' · income grows with followers':' · startup lottery'}${ok?'':' · 🔒 '+d.needT}</span></span>${btn('mDo','bBuy','Buy',!ok||s.cash<d.cost,`data-s="${d.k}"`)}</div>`;}).join('')}`;}
  if(k==='sav'){const t=G.my(),one=t.val*0.001;h=`<h3>🏦 Savings & ownership fund</h3><div class="mut sm">Both earn 3.5% a year, safely. The ownership fund buys team equity directly.</div>${m}
    <div class="kv"><span>Savings</span><b>${$$(f.sav)}</b></div><div class="row wrap">${btn('mDo','sav','+25% of cash',s.cash<=0,'data-v="0.25"')}${btn('mDo','sav','+All cash',s.cash<=0,'data-v="1"')}${btn('mDo','sav','Withdraw all',f.sav<=0,'data-v="-1"')}<button class="sm2" data-a="amtOpen" data-k="sav">Choose amount…</button></div>
    <div class="kv"><span>Ownership fund</span><b>${$$(f.own)}</b></div><div class="mut sm">0.1% of the ${t.nick} costs ${$$(one)} · 1% costs ${$$(one*10)} · you own ${s.stake.pct}%.</div>
    <div class="row wrap">${btn('mDo','own','+25% of cash',s.cash<=0,'data-v="0.25"')}${btn('mDo','own','Withdraw all',f.own<=0,'data-v="-1"')}<button class="sm2" data-a="amtOpen" data-k="own">Choose amount…</button>${btn('mDo','ownBuy','Buy 0.1% from fund',f.own<one)}</div>`;}
  if(k==='give'){const p=G.partner&&G.partner();h=`<h3>🎁 Giving, trips & gifts</h3>${m}
    <h4>Community</h4><div class="row wrap">${btn('mDo','vol','Volunteer (free, ⚡10)')}${btn('mDo','give','Donate 1% of net worth')}<button class="sm2" data-a="amtOpen" data-k="give">Choose amount…</button></div><div class="mut sm">Reputation, fans, legacy. Repeats in one week count for less.</div>
    <h4>Trips</h4><div class="row wrap">${Object.entries(G.TRIPS).map(([k2,[n,c,st]])=>btn('mDo','trip',`${n} · ${$$(c)} · stress −${st}`,false,`data-s="${k2}"`)).join('')}</div><div class="mut sm">Long trips in season annoy your boss. Once a month.</div>
    <h4>Gifts</h4><div class="row wrap">${Object.entries(G.GIFTS).map(([k2,[n,c]])=>btn('mDo','gift',`${n} · ${$$(c)}`,k2!=='fam'&&!p,`data-s="${k2}"`)).join('')}</div>`;}
  ov(`<div class="modal">${h}<button class="ghost" data-a="close2">Close</button></div>`);H().ui.mk=k;}
const px=p=>p>=1000?Math.round(p).toLocaleString():p>=1?p.toFixed(2):(+p.toPrecision(3)).toString();
function stockModal(k,sym,msg){const s=S(),f=s.fin,L=k==='stk'?G.STOCKS:G.COINS,x=L.find(z=>z.s===sym),q=s.mkt[sym],own=(k==='stk'?f.stk:f.cry)[sym]||0,cb=f.cb[sym]||0,val=own*q.p/1e6;
  const amts=[0.001,0.01,0.1,1,10].filter(a=>a<=s.cash*1.001);
  ov(`<div class="modal"><h3>${x.s} · ${esc(x.n)}</h3><div class="mut sm">${x.sec} · $${px(q.p)}</div>${spark(q.h,260,60)}${msg?`<div class="msg">${esc(msg)}</div>`:''}
   <div class="kv"><span>You own</span><b>${own?G.fmtQ(own):0} · ${$$(val)}</b></div>${own?`<div class="kv"><span>Gain/loss</span><b class="${val>=cb?'g':'r'}">${val>=cb?'+':'-'}${$$(Math.abs(val-cb))}</b></div>`:''}
   <h4>Buy</h4><div class="row wrap">${amts.map(a=>`<button class="sm2" data-a="mTrade" data-k="${k}" data-s="${sym}" data-v="${a}">${$$(a)}</button>`).join('')||'<span class="mut sm">No cash.</span>'}</div>
   ${own?`<h4>Sell</h4><div class="row wrap">${[0.25,0.5,1].map(fr=>`<button class="sm2" data-a="mTrade" data-k="${k}" data-s="${sym}" data-v="-${fr}">${fr===1?'All':fr*100+'%'}</button>`).join('')}</div>`:''}
   <button class="ghost" data-a="mOpen" data-k="${k}">Back</button></div>`);}
/* ---------- start screen ---------- */
G.startExtra=st=>st.role==='owner'?'':`<h3>Background</h3><div class="bgs">${Object.entries(G.BG).map(([k,b])=>`<button class="lvb ${st.bg===k?'on':''}" data-a="bgPick" data-k="${k}"><b>${b.ic} ${b.n}</b><br><span class="mut sm">${esc(b.d)}</span></button>`).join('')}<button class="lvb ${st.bg==='random'?'on':''}" data-a="bgPick" data-k="random"><b>🎲 Random</b></button></div>`;
G.startGod=st=>`<div class="godcash"><div class="mut sm">God Mode starting bank${st.role==='owner'?' (overrides owner capital)':''}:</div><div class="row wrap">${[['','Default'],[0,'$0'],[0.05,'$50K'],[1,'$1M'],[25,'$25M'],[500,'$500M']].map(([v,l])=>`<button class="sm2 ${String(st.cash0??'')===String(v)?'':'ghost2'}" data-a="cash0" data-k="${v}">${l}</button>`).join('')}</div><label class="gf">Custom ($M)<input type="number" id="cash0in" data-a2="cash0in" step="0.01" value="${st.cash0??''}"></label></div>`;
/* ---------- handlers ---------- */
const a20=G.act2;G.act2=(a,d,el)=>{const s=S(),st=G.startSt&&G.startSt();
  switch(a){
  case 'advAcc':case 'advDis':{const r=G.advDo(+d.i,a==='advAcc');toast(r.m);if(r.ui==='nego'&&G.uiNego)return G.uiNego();if(r.ui==='trade'){H().tab='trade';H().tsub='market';}render();pump();return;}
  case 'pEdit':return editModal(d.id);
  case 'pEditSave':return editSave(d.id);
  case 'tbOpen':return tbModal();
  case 'tbTog':{const b=tb(),arr=d.side==='g'?b.give:b.get,i=arr.indexOf(d.id);if(i>=0)arr.splice(i,1);else if(arr.length<3)arr.push(d.id);else return toast('Three players per side, max.');return tbModal();}
  case 'tbGo':{const b=tb(),r=G.tbPropose(b.tid,b.give,b.get,b.cash);toast(r.m);if(r.ok){H().ui.tb=null;H().ui.tradeMsg=r.m;closeOv();render();pump();return;}return tbModal(r.m);}
  case 'mOpen':return mModal(d.k);
  case 'mStock':H().ui.mk2=d.k;return (G.tradeModal||stockModal)(d.k,d.s);
  case 'mTrade':{const v=+d.v;let r;if(v>0)r=G.trade(d.k==='stk'?'s':'c',d.s,G.qtyFor(d.s,v));else{const own=(d.k==='stk'?s.fin.stk:s.fin.cry)[d.s]||0;r=G.trade(d.k==='stk'?'s':'c',d.s,-own*(-v));}if(r.ok)G.logRes(d.k==='stk'?'Stocks':'Crypto',r.m);return stockModal(d.k,d.s,r.m);}
  case 'mDo':{const k=d.k,i=+d.i;let r;
    r=k==='rent'?G.homeRent(i):k==='buyH'?G.homeBuy(i):k==='sellH'?G.homeSell():k==='reno'?G.homeReno():k==='car'?G.carBuy(i):k==='watch'?G.watchBuy(i):k==='ls'?G.setLs(i):
      k==='bBuy'?G.bizBuy(d.s):k==='bUp'?G.bizUp(i):k==='bMgr'?G.bizMgr(i):k==='bSell'?G.bizSell(i):k==='sav'||k==='own'?G.saveTo(k,+d.v<0?-1e9:s.cash*+d.v):k==='ownBuy'?G.ownBuy():
      k==='vol'?G.give('vol'):k==='give'?G.give('small'):k==='bigive'?G.give('big'):k==='trip'?G.vacation(d.s):k==='gift'?G.gift(d.s):{ok:0,m:'?'};
    G.checkMeters&&G.checkMeters();return mModal(H().ui.mk||'home',r.m);}
  case 'bgPick':if(st){st.bg=d.k;render();}return;
  case 'cash0':if(st){st.cash0=d.k===''?null:+d.k;render();}return;
  }
  return a20?a20(a,d,el):undefined;};
const c20=G.change2;G.change2=el=>{const a=el.dataset.a2,s=S();
  if(a==='tbTeam'){const b=tb();b.tid=+el.value;b.get=[];tbModal();return true;}
  if(a==='tbCash'){const b=tb();b.cash=Math.max(0,+el.value||0);tbModal();return true;}
  if(a==='cash0in'||(el.dataset&&el.dataset.a2==='cash0in')){const st=G.startSt();st.cash0=el.value===''?null:+el.value;return true;}
  return c20(el);};
})(window.G=window.G||{});
