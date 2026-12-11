/* Franchise Ladder v2 — core systems layered on V1: full 23-man rosters, lines + chemistry, strength-driven sim,
   contracts/waivers/LTIR/compliance, scouting network + draft + development, morale/promises, objectives,
   softer balance (warnings, body of work), business side, owner path (cap table, investor group, 51% control),
   and the weekly ACTION PHASE (G.AX registry, time = action points). */
(function(G){
'use strict';
const {rnd,ri,pick,cl,chance,shuf}=G;
const R=G.ROLES,A=G.ACT;
const QUOTA={C:5,W:9,D:7,G:2};
const OFF={C:[7,3,-1,-5,-9],W:[8,7,4,3,1,0,-3,-5,-9],D:[6,4,2,0,-2,-4,-8],G:[6,-6]};
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const P=id=>G.S.players.find(p=>p.id===id);
G.P=P;
G.buzz=pat=>{try{if(typeof navigator!=='undefined'&&navigator.vibrate)navigator.vibrate(pat);}catch(e){}};
G.useAP=n=>{const S=G.S;if((S.ap||0)<n)return false;S.ap-=n;return true;};

/* ---------- players ---------- */
G.mkSal=p=>cl(Math.round(G.base(p)/3.1*40)/40,0.775,13.5);
G.pfix=p=>{if(p.pos==='LW'||p.pos==='RW')p.pos='W';if(p.lvl==null)p.lvl='NHL';if(p.pot==null)p.pot=p.age<=23?cl(p.ovr+ri(0,10),p.ovr,95):p.ovr;
  if(p.yrs==null)p.yrs=ri(1,5);if(p.mor==null)p.mor=60+ri(-8,8);if(p.gp==null){p.gp=0;p.g=0;p.a=0;p.gs=0;p.gaT=0;}if(p.elc==null)p.elc=p.age<=21;if(p.inj==null)p.inj=0;return p;};
const gp0=G.genPlayer;
G.genPlayer=(tm,ovr,nat,pos)=>{const p=gp0(tm,ovr,nat,pos);if(typeof tm==='number'){const used=new Set(G.S.players.filter(x=>x.tm===tm).map(x=>x.n.split(' ').pop()));for(let i=0;i<12&&used.has(p.n.split(' ').pop());i++)p.n=G.name(p.nat);}G.pfix(p);p.sal=G.mkSal(p);return p;};
const roster0=tid=>G.S.players.filter(p=>p.tm===tid);
G.org=tid=>roster0(tid);
G.roster=tid=>G.S.players.filter(p=>p.tm===tid&&(p.lvl||'NHL')==='NHL');
G.active=tid=>G.roster(tid).filter(p=>!p.ltir);
G.healthy=p=>p.inj<=0&&p.arrive<=0;
G.eff=p=>(p.inj>0||p.arrive>0)?50:p.ovr+p.form*3+(G.S&&p.tm===G.S.tid?((p.mor==null?60:p.mor)-60)/40:0);
G.payroll=tid=>{const S=G.S;let s=0;for(const p of S.players){if(p.tm!==tid)continue;if((p.lvl||'NHL')==='NHL')s+=p.sal;else if(tid===S.tid&&p.lvl==='AHL'&&p.sal>1.15&&!p.elc)s+=p.sal-1.15;}
  if(tid===S.tid)s+=(S.dead||[]).reduce((a,d)=>a+d.amt,0);return +s.toFixed(2);};
G.ltirRelief=()=>G.roster(G.S.tid).filter(p=>p.ltir).reduce((a,p)=>a+p.sal,0);
G.capRoom=()=>+(G.cap()+G.ltirRelief()-G.payroll(G.S.tid)).toFixed(2);
G.injure=p=>{let r=ri(1,100);for(const [n,a,b,w] of G.INJ){if((r-=w)<=0){p.inj=ri(a,b);p.injT=n;break;}}if(!p.inj){p.inj=1;p.injT='upper-body';}
  const S=G.S;if(p.tm===S.tid&&S.bud)p.inj=Math.max(1,Math.round(p.inj*(1.12-S.bud.train/220)));};
G.injP=p=>{const S=G.S;let b=0.02*(p.age>=32?1.3:1);if(p.tm===S.tid&&(p.lvl||'NHL')==='NHL'){b*=S.prac==='hard'?1.6:S.prac==='light'?0.65:1;}return b;};

/* ---------- ensure / migrate (idempotent) ---------- */
G.fillTeam=(t,mu)=>{const S=G.S,r=roster0(t.id).filter(p=>p.lvl==='NHL'||p.lvl==null),add=[];
  for(const pos in QUOTA){const have=r.filter(p=>(p.pos==='LW'||p.pos==='RW'?'W':p.pos)===pos).length;
    for(let k=have;k<QUOTA[pos];k++){const p=G.genPlayer(t.id,mu+OFF[pos][Math.min(k,OFF[pos].length-1)]+G.gauss()*2.5,null,pos);if(k>=QUOTA[pos]-2&&chance(.5)){p.age=ri(20,24);p.pot=cl(p.ovr+ri(2,12),p.ovr,92);}S.players.push(p);add.push(p);}}
  return add;};
G.scalePay=(tid,target,only)=>{const ps=(only||G.roster(tid));const fixed=only?G.payroll(tid)-ps.reduce((a,p)=>a+p.sal,0):0;const sum=ps.reduce((a,p)=>a+p.sal,0)||1;const f=(target-fixed)/sum;
  ps.forEach(p=>{p.sal=cl(Math.round(p.sal*f*40)/40,0.775,13.5);});};
G.farmFor=tid=>{const S=G.S;if(G.org(tid).some(p=>p.lvl&&p.lvl!=='NHL'))return;const mu=avg(G.roster(tid).map(p=>p.ovr))||64;
  [['AHL','C',20,23],['AHL','W',20,24],['AHL','W',21,25],['AHL','D',20,24],['AHL','D',22,26],['AHL','G',20,24],['ECHL','W',21,25],['JR','C',18,19],['JR','D',18,19]].forEach(([lv,pos,a,b])=>{
    const p=G.genPlayer(tid,mu-ri(5,12),null,pos);p.lvl=lv;p.age=ri(a,b);p.pot=cl(p.ovr+ri(3,16),p.ovr,93);p.elc=p.age<=23;p.yrs=ri(1,3);p.sal=lv==='JR'?0.9:cl(+(0.8+rnd()*0.4).toFixed(2),0.775,1.3);S.players.push(p);});};
G.genPros=()=>{const S=G.S;S.pros=[];const regs=Object.keys(G.REGS),wl=[];regs.forEach(r=>{for(let i=0;i<G.REGS[r].w;i++)wl.push(r);});
  for(let i=0;i<104;i++){const reg=pick(wl),nat=pick(G.REGS[reg].nat);const pot=cl(Math.round(57+Math.abs(G.gauss())*8.5+(i<5?9:i<14?4:0)),55,94);
    S.pros.push({id:'d'+(++S.pidn),n:G.name(nat),nat,pos:pick(['C','C','W','W','W','D','D','G']),age:ri(17,18),reg,pot,ovr:cl(pot-ri(13,24),40,70),know:0,nz:ri(-12,12)});}};
G.est=p=>Math.round(p.pot+p.nz*(1-(p.know||0)/100));
G.estR=p=>Math.max(0,Math.round(12*(1-(p.know||0)/100)));
G.genFA=n=>{const S=G.S;S.fa=S.fa||[];for(let i=0;i<n;i++){const p=G.genPlayer('fa',ri(58,76),null,pick(['C','W','W','D','D','G']));p.age=ri(24,35);p.pot=p.ovr;p.sal=G.mkSal(p);p.ask=+(p.sal*1.1).toFixed(2);p.elc=false;S.fa.push(p);}
  S.fa=S.fa.slice(-40);};
G.v2ensure=S=>{
  S=S||G.S;if(!S)return;const fresh=!S.v2;
  S.players.forEach(G.pfix);
  S.teams.forEach(t=>{const c=G.TC[t.ab];if(c&&!t.c2){t.col=c[0];t.c2=c[1];}if(t.gmSk==null)t.gmSk=ri(45,80);if(t.sellW==null)t.sellW=ri(0,25);
    if(t.arena&&t.arena.share==null){t.arena.share=0.55;t.arena.cid='lark';}
    if(!t.ct.grp)t.ct.grp=0;
    if(G.roster(t.id).length<20){const mu=avg(G.roster(t.id).map(p=>p.ovr))||66;const core=G.roster(t.id).slice();const add=G.fillTeam(t,mu);
      if(S.v===1){const coreSum=core.reduce((a,p)=>a+p.sal,0);G.scalePay(t.id,Math.min(86,coreSum+38),add);}else G.scalePay(t.id,ri(74,85)); }});
  S.wa=S.wa||{};S.cd=S.cd||{};S.tk=S.tk||0;S.effS=S.effS||{power:0,career:0,cash:0};delete S.ap;delete S.apMax;
  S.alog=S.alog||[];S.dead=S.dead||[];S.promises=S.promises||[];S.expiring=S.expiring||[];S.bow=S.bow||[];
  S.st=S.st||{pp:50,pk:50};S.prac=S.prac||'normal';S.tac=S.tac||'bal';S.gRot=S.gRot||'ride';S.chem=S.chem||{};
  S.vc=S.vc||{tape:0,tend:null,adopt:0,cr:50};
  S.bud=S.bud||{scout:25,train:25,fac:25,mkt:25};if(S.budTot==null)S.budTot=12;
  const t=S.teams[S.tid];
  S.biz=S.biz||{tix:[78,95,118][t.mk-1],conc:1,cap:18500,up:{},build:[],att:0,arena:null};
  S.group=S.group||{tid:S.tid,pct:0,capital:0,inv:[]};if(S.debt==null)S.debt=0;
  S.love=S.love||{status:S.contacts.find(c=>c.k==='partner')?'dating':'single',kids:[],exes:[],cand:null,app:0,due:null,since:0,lastDate:0,wk:0};
  const pc=S.contacts.find(c=>c.k==='partner');if(pc){if(!pc.job){pc.job=pick(G.JOBS);pc.trait=pick(G.TRAITS);pc.age=Math.max(21,S.age+ri(-4,4));}}
  if(!S.scouts)S.scouts=[{n:G.name('CAN'),sk:ri(50,75),reg:'OHL'},{n:G.name('SWE'),sk:ri(45,72),reg:'SHL'}];
  if(!S.pros)G.genPros();
  if(!S.fa)G.genFA(22);
  G.farmFor(S.tid);
  if(!S.obj)G.mkObj();
  if(S.ss){S.ss.moves=S.ss.moves||[];S.ss.regs=S.ss.regs||{};if(!S.ss.m0)S.ss.m0=Object.assign({},S.m);if(S.ss.nw0==null)S.ss.nw0=G.netWorth();if(S.ss.capOK==null)S.ss.capOK=true;S.ss.love=S.ss.love||[];}
  S.v=2;S.v2=1;return fresh;};

/* ---------- lines, chemistry, team rating ---------- */
G.autoLines=(tid,rr)=>{const r=(rr||G.active(tid)).filter(G.healthy).sort((a,b)=>G.eff(b)-G.eff(a));const used=new Set();
  const nx=arr=>{const p=arr.find(x=>!used.has(x.id));if(p){used.add(p.id);return p.id;}return null;};
  const C=r.filter(p=>p.pos==='C'),W=r.filter(p=>p.pos==='W'),D=r.filter(p=>p.pos==='D'),Gs=r.filter(p=>p.pos==='G'),F=r.filter(p=>p.pos!=='G'&&p.pos!=='D'),SK=r.filter(p=>p.pos!=='G');
  const L={F:[],D:[],G:[]};for(let i=0;i<4;i++)L.F.push([nx(C)||nx(F)||nx(SK),nx(W)||nx(F)||nx(SK),nx(W)||nx(F)||nx(SK)]);
  for(let i=0;i<3;i++)L.D.push([nx(D)||nx(SK),nx(D)||nx(SK)]);L.G=[nx(Gs),nx(Gs)];return L;};
G.lineup=(tid,rr)=>{const S=G.S;const r=rr||G.active(tid);if(tid!==S.tid||!S.lines||S.linesTid!==tid)return G.autoLines(tid,r);
  const ok={};r.forEach(p=>{if(G.healthy(p))ok[p.id]=p;});const used=new Set();
  const L={F:S.lines.F.map(l=>l.map(id=>ok[id]&&!used.has(id)?(used.add(id),id):null)),D:S.lines.D.map(l=>l.map(id=>ok[id]&&!used.has(id)?(used.add(id),id):null)),G:S.lines.G.map(id=>ok[id]&&!used.has(id)?(used.add(id),id):null)};
  const rest=r.filter(p=>ok[p.id]&&!used.has(p.id)).sort((a,b)=>G.eff(b)-G.eff(a));const take=f=>{const i=rest.findIndex(f);if(i<0)return null;const p=rest.splice(i,1)[0];return p.id;};
  L.F.forEach(l=>{for(let k=0;k<3;k++)if(!l[k])l[k]=take(p=>p.pos===(k?'W':'C'))||take(p=>p.pos!=='G'&&p.pos!=='D')||take(p=>p.pos!=='G');});
  L.D.forEach(l=>{for(let k=0;k<2;k++)if(!l[k])l[k]=take(p=>p.pos==='D')||take(p=>p.pos!=='G');});
  for(let k=0;k<2;k++)if(!L.G[k])L.G[k]=take(p=>p.pos==='G');return L;};
G.ckey=(a,b)=>a<b?a+'|'+b:b+'|'+a;
G.lineChem=ids=>{const S=G.S;const v=ids.filter(Boolean);if(v.length<2)return 0;let s=0,n=0;for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++){s+=Math.min(10,S.chem[G.ckey(v[i],v[j])]||0);n++;}return s/n/10;};
G.chemBonus=L=>{const w=[0.45,0.35,0.15,0.05];let b=0;L.F.forEach((l,i)=>b+=w[i]*G.lineChem(l));L.D.forEach((l,i)=>b+=[0.35,0.25,0.1][i]*G.lineChem(l));return b*1.3;};
G.trat=(tid,gk)=>{const S=G.S,t=S.teams[tid],r=G.active(tid),m={};r.forEach(p=>m[p.id]=p);
  const L=G.lineup(tid,r),e=id=>id&&m[id]?G.eff(m[id]):(tid===S.tid?50:56),av=a=>a.reduce((s,id)=>s+e(id),0)/a.length;
  let F=0;[.36,.29,.21,.14].forEach((w,i)=>F+=w*av(L.F[i]));let D=0;[.42,.35,.23].forEach((w,i)=>D+=w*av(L.D[i]));
  let v=0.55*F+0.25*D+0.20*e(gk||L.G[0])+(t.adj||0);
  if(tid===S.tid){v+=S.mods.reduce((a,x)=>a+x.v,0);if(R[S.role].tr==='c')v+=(S.h.perf-50)/25;v+=G.chemBonus(L)+((S.st.pp-50)+(S.st.pk-50))/50+(S.prac==='hard'?0.4:S.prac==='light'?-0.2:0);}
  return v;};
G.setLine=(slot,pid)=>{const S=G.S;if(!S.lines||S.linesTid!==S.tid){S.lines=G.lineup(S.tid);S.linesTid=S.tid;}
  const [g,i,k]=slot.split('.');const get=(g,i,k)=>g==='G'?S.lines.G[+i]:S.lines[g][+i][+k];const set=(g,i,k,v)=>{if(g==='G')S.lines.G[+i]=v;else S.lines[g][+i][+k]=v;};
  const old=get(g,i,k);let found=null;['F','D'].forEach(gg=>S.lines[gg].forEach((l,ii)=>l.forEach((id,kk)=>{if(id===pid)found=[gg,ii,kk];})));S.lines.G.forEach((id,ii)=>{if(id===pid)found=['G',ii,0];});
  if(found)set(found[0],found[1],found[2],old);set(g,i,k,pid);};

/* ---------- sim: Poisson goals from ratings ---------- */
const pois=l=>{const L=Math.exp(-l);let k=0,p=1;do{k++;p*=rnd();}while(p>L&&k<12);return k-1;};
function game(a,b,mineCtx){
  const S=G.S,ta=S.teams[a],tb=S.teams[b];let ra=G.trat(a),rb=G.trat(b);
  if(mineCtx&&mineCtx.backup){const L=G.lineup(S.tid);const g0=P(L.G[0]),g1=P(L.G[1]);if(g0&&g1){const d=0.2*(G.eff(g1)-G.eff(g0));if(a===S.tid)ra+=d;else rb+=d;}}
  const d=(ra-rb)/48;let ga=pois(3.0*Math.exp(d+0.03)),gb=pois(3.0*Math.exp(-d));let ot=false,note='';
  if(mineCtx&&ga!==gb){const me=a===S.tid,my=me?ga:gb,op=me?gb:ga;if(op-my===1){const pull={agg:[0.24,0.45],bal:[0.16,0.3],con:[0.1,0.15]}[S.tac||'bal'];
      if(chance(pull[0])){if(me)ga++;else gb++;note='Late extra-attacker goal ties it!';}else if(chance(pull[1])){if(me)gb++;else ga++;note='Empty-netter.';}}}
  if(ga===gb){ot=true;const pa=1/(1+Math.exp(-(ra-rb)/10));if(rnd()<pa)ga++;else gb++;}
  const aw=ga>gb,w=aw?ta:tb,l=aw?tb:ta,wg=Math.max(ga,gb),lg=Math.min(ga,gb);
  w.w++;w.gf+=wg;w.ga+=lg;if(ot)l.otl++;else l.l++;l.gf+=lg;l.ga+=wg;return {a,b,aw,wg,lg,ot,ga,gb,note};}
function credit(goals,against,backup){const S=G.S,L=G.lineup(S.tid),gk=P(backup?L.G[1]:L.G[0]);
  const sk=[];L.F.forEach((l,i)=>l.forEach(id=>id&&sk.push([id,[4,3,2,1][i]])));L.D.forEach((l,i)=>l.forEach(id=>id&&sk.push([id,[1.2,1,0.7][i]])));
  sk.forEach(([id])=>{const p=P(id);if(p){p.gp++;}});if(gk){gk.gp++;gk.gs++;gk.gaT+=against;}
  const tot=sk.reduce((a,[id,w])=>a+w*Math.max(1,(P(id)||{ovr:60}).ovr-50),0);
  const draw=()=>{let r=rnd()*tot;for(const [id,w] of sk){r-=w*Math.max(1,(P(id)||{ovr:60}).ovr-50);if(r<=0)return P(id);}return P(sk[0][0]);};
  for(let i=0;i<goals;i++){const s=draw();if(s)s.g++;for(let k=0;k<(chance(.85)?2:1);k++){const a=draw();if(a&&a!==s)a.a++;}}}
G.simRegWeek=()=>{const S=G.S,res=[];
  for(let r=0;r<3;r++){const o=shuf(S.teams.map(t=>t.id));for(let i=0;i<32;i+=2){const mine=o[i]===S.tid||o[i+1]===S.tid;const backup=mine&&S.gRot==='rotate'&&r===2;
    const g=game(o[i],o[i+1],mine?{backup}:null);
    if(mine){const me=g.a===S.tid,won=(g.aw&&me)||(!g.aw&&!me);const opp=S.teams[me?g.b:g.a];const my=me?g.ga:g.gb,op=me?g.gb:g.ga;credit(my,op,backup);
      res.push({won,ot:g.ot,opp:opp.ab,sc:`${my}-${op}`,note:g.note});}}}
  // goalie fatigue when riding the starter
  if(S.gRot==='ride'){const L=G.lineup(S.tid);const g0=P(L.G[0]);if(g0)g0.form=cl(g0.form-0.06,-1,1);}
  return res;};

/* ---------- finance ---------- */
G.cashScale=()=>({1:0.004,2:0.01,3:0.05,4:0.2,5:0.6,6:2.5}[G.tier()]);
G.tixRef=()=>[78,95,118][G.my().mk-1];
G.attendanceFor=(tix,conc)=>{const S=G.S,t=G.my(),b=S.biz,pc=G.pct(t);
  const d=0.80+0.30*(S.m.fans-50)/50+0.5*(pc-0.5)+[-0.03,0,0.04][t.mk-1]+(b.up.food?0.02:0)+(b.up.board?0.02:0)+(S.bud.fac-25)/700-0.55*(tix/G.tixRef()-1)-0.12*(conc-1)+(S.phase==='po'?0.15:0)+(b.arena==='new'?0.06:0);
  return Math.round(cl(d,0.42,1)*(b.cap+(b.up.seats?800:0)+(b.arena==='new'?1200:0)));};
G.attendance=()=>G.attendanceFor(G.S.biz.tix,G.S.biz.conc);
G.revLines=()=>{const S=G.S,t=G.my(),b=S.biz,mk=[0.85,1,1.2][t.mk-1],att=G.attendance();
  const gate=att*b.tix*41/1e6*0.88*(b.up.club?1.06:1);
  const conc=att*41*38*b.conc*(t.arena.food||1)*(1-(t.arena.beer-9)*0.02)/1e6*(t.arena.share||0.55)+(b.up.food?2:0);
  const sp=23.5*mk*(0.7+0.6*S.m.media/100)*(1+(S.bud.mkt-25)/250)+(b.up.board?3:0);
  return {gate,tv:t.tv.rev,sp,conc,opex:46,pay:G.payroll(t.id),bud:S.budTot,debt:(t.debt||0)*0.055,att};};
G.living=()=>{const S=G.S,base={1:0.0016,2:0.004,3:0.012,4:0.03,5:0.06,6:0.12}[G.tier()];const L=S.love||{};
  return base*(L.status==='living'||L.status==='married'?0.9:1)+(L.kids||[]).length*0.0012;};
G.weeklyFinance=()=>{const S=G.S,t=G.my(),l=G.revLines(),po=S.phase==='po',REG=G.REG;
  const inc=po?(S.po&&S.po.alive?(l.gate+l.conc)*0.09+3:0):(l.gate+l.tv+l.sp+l.conc)/REG,exp=po?0:(l.opex+l.pay+l.bud+l.debt)/REG;
  const n=+(inc-exp).toFixed(2);t.cash=+(t.cash+n).toFixed(2);t.profit=+(t.profit+n).toFixed(2);S.biz.att=l.att;
  if(S.phase==='reg'){const gross=R[S.role].pay/REG*(S.job.raise||1);S.cash=+(S.cash+gross*0.65-G.living()-S.debt*0.065/REG).toFixed(5);
    if(S.role==='owner'&&n>0)S.cash=+(S.cash+n*0.3*G.control()/100).toFixed(5);}
  const target=600*(S.eco?S.eco.rev:1)*[0.8,1,1.3][t.mk-1]*(0.75+G.pct(t)*0.8+(t.tv.rev-44)/120+(S.m.fans-50)/400+(S.phase==='po'&&S.po&&S.po.alive?0.05:0)+(S.biz.arena==='new'?0.14:0)+Object.keys(S.biz.up).length*0.015);
  t.val=t.val+(target-t.val)*0.12;return n;};
G.netWorth=()=>+(G.S.cash+G.stakeVal()-(G.S.debt||0)).toFixed(3);

/* ---------- compliance, waivers, LTIR, call-ups ---------- */
G.canRoster=()=>{const S=G.S;return ['gm','agm','president','owner'].includes(S.role)||G.godPow();};
G.canLines=()=>{const S=G.S;return S.role==='headCoach'||G.godPow();};
G.comp=()=>{const S=G.S,a=G.active(S.tid),iss=[];if(a.length>23)iss.push(`Roster ${a.length}/23`);if(a.length<20)iss.push(`Roster ${a.length}/20 min`);
  const room=G.capRoom();if(room<0)iss.push(`Over the cap by ${G.$(-room)}`);if(a.filter(p=>p.pos==='G').length<2)iss.push('Need 2 goalies');return iss;};
G.wvExempt=p=>p.age<=21||(p.elc&&p.age<=23)||(p.wvx!=null&&p.wvx>=G.S.week);
G.sendDown=(p,auto)=>{const S=G.S;if(!p||p.tm!==S.tid)return {ok:0,m:'Not on your roster.'};
  if(p.lvl==='AHL'){p.lvl='ECHL';return {ok:1,m:`${p.n} assigned to the ECHL.`};}
  if(p.lvl!=='NHL')return {ok:0,m:'Already as low as he goes.'};
  if(p.nmc&&!auto)return {ok:0,m:`${p.n} has a no-movement clause. He isn't going anywhere he didn't agree to.`};
  if(!G.wvExempt(p)){const claim=cl((p.ovr-62)/22,0.03,0.8)*(p.sal>4?0.45:1);
    if(chance(claim)){const t=pick(S.teams.filter(x=>x.id!==S.tid).sort((a,b)=>G.pct(a)-G.pct(b)).slice(0,12));p.tm=t.id;p.lvl='NHL';p.ltir=false;S.ss.moves.push(`Lost ${p.n} on waivers to ${t.ab}`);G.say('rumor',{p:p.n,tm:t.ab});return {ok:1,m:`${p.n} was CLAIMED off waivers by ${t.city}. Gone for nothing.`,claimed:1};}}
  const jr=p.age<=19&&p.fromJr;p.lvl=jr?'JR':'AHL';p.wvx=S.week+1;
  return {ok:1,m:jr?`${p.n} returned to his junior team (under-20 CHL rule).`:`${p.n} ${G.wvExempt(p)?'sent down (waiver-exempt)':'cleared waivers'} → AHL. 10-day window: you can recall and re-assign him without waivers through next week.`};};
G.callUp=p=>{const S=G.S;if(!p||p.tm!==S.tid)return {ok:0,m:'Not in your system.'};
  if(p.lvl==='ECHL'){p.lvl='AHL';return {ok:1,m:`${p.n} promoted to the AHL.`};}
  if(p.lvl==='NHL')return {ok:0,m:'Already in the NHL.'};
  if(G.active(S.tid).length>=23)return {ok:0,m:'Roster is full (23). Send someone down first.'};
  if(p.sal-(p.lvl==='AHL'&&p.sal>1.15&&!p.elc?p.sal-1.15:0)>G.capRoom()&&!S.god)return {ok:0,m:`No cap room: his ${G.$(p.sal)} hit doesn't fit (${G.$(G.capRoom())} room).`};
  if(p.lvl==='JR')p.fromJr=true;p.lvl='NHL';p.mor=cl(p.mor+8,0,100);return {ok:1,m:`${p.n} called up to the big club.`};};
G.setLtir=p=>{if(!p||p.inj<4)return {ok:0,m:'LTIR needs a player out 10+ games and 24+ days (4+ weeks).'};p.ltir=true;return {ok:1,m:`${p.n} placed on LTIR. Cap relief: ${G.$(p.sal)} while he's out.`};};
G.autoFix=()=>{const S=G.S,msg=[];let guard=0;
  while(G.active(S.tid).filter(p=>p.pos==='G').length<2&&guard++<4){const g=G.org(S.tid).filter(p=>p.pos==='G'&&p.lvl!=='NHL'&&p.lvl!=='JR').sort((a,b)=>b.ovr-a.ovr)[0];if(!g)break;g.lvl='NHL';msg.push(`called up G ${g.n}`);}
  G.roster(S.tid).forEach(p=>{if(p.inj>=4&&!p.ltir&&G.capRoom()<0){p.ltir=true;msg.push(`LTIR: ${p.n}`);}});
  guard=0;while(G.active(S.tid).length>23&&guard++<10){const pos=G.active(S.tid);const cand=pos.filter(p=>!p.nmc&&p.pos!=='G').sort((a,b)=>(G.wvExempt(b)-G.wvExempt(a))||(G.eff(a)-G.eff(b)))[0];if(!cand)break;const r=G.sendDown(cand,true);msg.push(r.m.split('.')[0]);}
  guard=0;while(G.capRoom()<0&&guard++<10){const cand=G.active(S.tid).filter(p=>!p.nmc&&p.pos!=='G').sort((a,b)=>(b.sal/Math.max(1,b.ovr-55))-(a.sal/Math.max(1,a.ovr-55)))[0];if(!cand)break;
    if(G.active(S.tid).length<=20){cand.tm='fa';cand.ask=cand.sal;S.fa.push(cand);S.players=S.players.filter(x=>x!==cand);msg.push(`waived/terminated ${cand.n}`);}else{const r=G.sendDown(cand,true);msg.push(r.m.split('.')[0]);}}
  guard=0;while(G.active(S.tid).length<20&&guard++<6){const c=G.org(S.tid).filter(p=>p.lvl==='AHL').sort((a,b)=>b.ovr-a.ovr)[0];if(!c)break;c.lvl='NHL';msg.push(`called up ${c.n}`);}
  if(G.comp().length)S.ss.capOK=false;return msg;};

/* ---------- contracts: negotiation, buyouts, arbitration, offer sheets ---------- */
G.negoP=()=>{const S=G.S,n=S.nego;if(!n)return null;return n.src==='fa'?S.fa.find(x=>x.id===n.pid):P(n.pid);};
G.negoStart=(pid,src)=>{const S=G.S;const p=src==='fa'?S.fa.find(x=>x.id===pid):P(pid);if(!p)return null;
  const mk=(src==='fa'?(p.ask||G.mkSal(p)):G.mkSal(p)*1.04)*(p.age>=32?0.9:1);
  S.nego={pid,src,ask:+mk.toFixed(2),yrs:p.age<=24?ri(2,4):p.age<=30?ri(4,7):ri(1,3),round:0,agent:pick(['Shark','Straight shooter','Bluffer']),log:[],bluff:null};return S.nego;};
G.negoOffer=o=>{const S=G.S,n=S.nego,p=G.negoP();if(!n||!p)return {res:'x',m:'Talks are over.'};n.round++;
  const old=n.src==='fa'?0:p.sal;
  if(o.sal-old>G.capRoom()+0.01&&!S.god&&S.week>0)return {res:'cap',m:`That raise doesn't fit under the cap (${G.$(G.capRoom())} room).`};
  const val=o.sal*(1+[0,0.05,0.1][o.bonus||0])+(o.ntc?0.04*n.ask:0)+(o.nmc?0.07*n.ask:0)+(o.promise?0.05*n.ask:0);
  const score=val/n.ask-Math.abs(o.yrs-n.yrs)*0.025+(G.pct(G.my())-0.5)*0.3+(n.src==='fa'?0:(p.mor-60)/300)+(S.bud.fac-25)/500;
  n.log.push(`R${n.round}: you offered ${G.$(o.sal)} × ${o.yrs}y${o.bonus?' +bonus':''}${o.ntc?' +NTC':''}${o.nmc?' +NMC':''}${o.promise?' +promise':''}`);
  if(score>=1||chance(cl((score-0.9)*5,0,0.9))){
    p.sal=+o.sal.toFixed(2);p.yrs=o.yrs;p.ntc=!!o.ntc;p.nmc=!!o.nmc;p.elc=false;const bon=(o.bonus||0)*0.25*o.sal;if(bon)G.my().cash=+(G.my().cash-bon).toFixed(2);
    if(o.promise)S.promises.push({pid:p.id,k:o.promise,wk:S.week,bad:0,season:S.season});
    if(n.src==='fa'){p.tm=S.tid;p.lvl='NHL';p.mor=62;S.fa=S.fa.filter(x=>x!==p);S.players.push(p);S.ss.moves.push(`Signed FA ${p.n} (${G.$(p.sal)}×${p.yrs})`);G.say('buy',{p:p.n,nat:G.NATS[p.nat][0]});}
    else{p.mor=cl(p.mor+6,0,100);S.expiring=S.expiring.filter(x=>x!==p.id);S.ss.moves.push(`Extended ${p.n} (${G.$(p.sal)}×${p.yrs})`);S.ss.ext=(S.ss.ext||0)+1;}
    S.nego=null;G.buzz(30);return {res:'accept',m:`DEAL. ${p.n} signs: ${G.$(p.sal)} × ${p.yrs} yrs${p.nmc?' (NMC)':p.ntc?' (NTC)':''}.`};}
  if(n.round===1&&!n.bluffed&&(n.agent==='Bluffer'||chance(0.2))){n.bluffed=1;n.bluff={real:chance(n.agent==='Bluffer'?0.3:0.6),amt:+(n.ask*1.08).toFixed(2),team:pick(S.teams.filter(t=>t.id!==S.tid)).city};
    return {res:'bluff',m:`Agent (${n.agent}): "${n.bluff.team} offered ${G.$(n.bluff.amt)}. Beat it, or he's gone."`};}
  if(score<0.78||n.round>=4){if(n.src==='fa'){const t=pick(S.teams.filter(t=>t.id!==S.tid));p.tm=t.id;p.lvl='NHL';S.fa=S.fa.filter(x=>x!==p);S.players.push(p);}else{p.mor=cl(p.mor-8,0,100);}
    S.nego=null;return {res:'reject',m:n.src==='fa'?`${p.n} walked and signed somewhere else. "It was never about the money." (It was.)`:`${p.n} rejects. Talks are off for now. Morale -8.`};}
  n.ask=+(n.ask-(n.ask-val)*0.25).toFixed(2);return {res:'counter',m:`Counter: ${G.$(n.ask)} × ${n.yrs} yrs.`};};
G.negoBluff=call=>{const S=G.S,n=S.nego,p=G.negoP();if(!n||!n.bluff)return {m:''};const b=n.bluff;n.bluff=null;
  if(call){if(b.real){if(n.src==='fa'){const t=S.teams.find(t=>t.city===b.team)||pick(S.teams);p.tm=t.id;p.lvl='NHL';S.fa=S.fa.filter(x=>x!==p);S.players.push(p);S.nego=null;return {m:`It wasn't a bluff. ${p.n} signs with ${b.team}.`};}n.ask=b.amt;return {m:'It was real. The ask is now the rival number.'};}
    n.ask=+(n.ask*0.95).toFixed(2);return {m:`Bluff called. The agent folds a little: ask now ${G.$(n.ask)}.`};}
  n.ask=b.amt;return {m:`OK. You'll have to beat ${G.$(b.amt)}.`};};
G.buyout=pid=>{const S=G.S,p=P(pid);if(!p||p.tm!==S.tid)return {ok:0,m:'Not yours.'};
  if(!(S.week===0||S.phase==='review'))return {ok:0,m:'Buyouts only happen in the off-season window (preseason, week 0).'};
  const cost=+(p.sal*p.yrs*2/3).toFixed(2);if(G.my().cash<cost*0.3)return {ok:0,m:`Buyout needs ${G.$(cost*0.3)} cash now (team budget ${G.$(G.my().cash)}).`};
  G.my().cash=+(G.my().cash-cost*0.3).toFixed(2);S.dead.push({n:p.n,amt:+(p.sal/3).toFixed(2),yrs:p.yrs*2});
  p.tm='fa';p.ask=+(p.sal*0.6).toFixed(2);S.players=S.players.filter(x=>x!==p);S.fa.push(p);S.ss.moves.push(`Bought out ${p.n}`);
  return {ok:1,m:`Bought out ${p.n}. Dead cap ${G.$(p.sal/3)} for ${p.yrs*2} seasons.`};};
G.preseasonClose=()=>{const S=G.S;const ex=S.expiring.map(P).filter(p=>p&&p.tm===S.tid);S.expiring=[];
  ex.forEach(p=>{if(!G.canRoster()){if(chance(0.7)){p.yrs=ri(1,4);p.sal=G.mkSal(p);}else{p.tm='fa';p.ask=G.mkSal(p);S.players=S.players.filter(x=>x!==p);S.fa.push(p);}return;}
    if(p.age<27){if(p.ovr>=70&&chance(0.25)){const t=pick(S.teams.filter(t=>t.id!==S.tid));const sal=+(G.mkSal(p)*1.25).toFixed(2);
        G.queueDyn({ti:'OFFER SHEET',ic:'📄',tx:`${t.city} signed your RFA ${p.n} (OVR ${p.ovr}) to an offer sheet: ${G.$(sal)} × 5 years. Match it, or take a draft-pick compensation and let him go.`,
          o:[['Match the offer sheet',{act:'sheet',args:{pid:p.id,sal,m:1},lk:2},'Matched. He stays, at a price.'],['Decline: take the compensation pick',{act:'sheet',args:{pid:p.id,sal,tid:t.id,m:0},fn:-2},'He goes. The pick arrives with a bow on it.']]},null,true);}
      else if(p.ovr<72&&!S.god){const award=+(G.mkSal(p)*0.97).toFixed(2);p.sal=award;p.yrs=1;S.ss.moves&&S.ss.moves.push(`${p.n} re-signed after arbitration (${G.$(award)})`);}
      else{const award=+(G.mkSal(p)*0.97).toFixed(2);G.queueDyn({ti:'SALARY ARBITRATION',ic:'⚖️',tx:`${p.n} (RFA, OVR ${p.ovr}) filed for arbitration. The arbiter awarded ${G.$(award)} for 1 year.`,
          o:[['Accept the award',{act:'arb',args:{pid:p.id,award,ok:1}},'He signs the award. Awkward handshake.'],['Walk away (he becomes a UFA)',{act:'arb',args:{pid:p.id,award,ok:0},lk:-2},'You walked away. Rare. Bold. Cold.']]},null,true);}}
    else{p.tm='fa';p.ask=+(G.mkSal(p)*1.05).toFixed(2);S.players=S.players.filter(x=>x!==p);S.fa.push(p);G.say('sell',{p:p.n});}});};
Object.assign(A,{
 sheet:a=>{const S=G.S,p=P(a.pid);if(!p)return;if(a.m){p.sal=a.sal;p.yrs=5;return '';}p.tm=a.tid;const c=G.genPlayer(S.tid,0,null,'W');c.lvl='JR';c.age=18;c.ovr=ri(48,58);c.pot=ri(68,82);c.elc=true;c.yrs=3;c.sal=0.9;S.players.push(c);return `Compensation pick: ${c.n} (prospect) joins your junior pipeline.`;},
 arb:a=>{const S=G.S,p=P(a.pid);if(!p)return;if(a.ok){p.sal=a.award;p.yrs=1;p.mor=cl(p.mor-5,0,100);}else{p.tm='fa';p.ask=a.award;S.players=S.players.filter(x=>x!==p);S.fa.push(p);}return '';}});

/* ---------- trades by phone (player-for-player), with leaks ---------- */
G.callGM=tid=>{const S=G.S,t=S.teams[tid];if(t.rel<-75)return {fail:1,m:`${t.gm} won't take your call.`};
  const mine=G.roster(S.tid).filter(p=>!p.ntc&&!p.nmc&&!p.ltir),theirs=G.roster(tid),offers=[],seen=new Set();
  for(let k=0;k<6&&offers.length<3;k++){const y=pick(mine);if(!y||seen.has(y.id))continue;const x=theirs.filter(q=>q.pos===y.pos&&!seen.has(q.id)).sort((a,b)=>Math.abs(G.val(a)-G.val(y)*1.15)-Math.abs(G.val(b)-G.val(y)*1.15))[0];if(!x)continue;
    seen.add(y.id);seen.add(x.id);offers.push({give:y.id,get:x.id,cash:+Math.max(-8,Math.min(15,(G.val(x)*G.relMul(tid)-G.val(y)))).toFixed(2)});}
  S.calls={tid,wk:S.week,offers};G.rel(tid,1);let m=`${t.gm} (${t.ab}) picks up. ${offers.length} framework${offers.length===1?'':'s'} on the table.`;
  if(offers.length&&chance(0.22+(S.fol>3000?0.08:0))){const y=P(offers[0].give);y.mor=cl(y.mor-10,0,100);const x=P(offers[0].get);x.rum=cl(x.rum+0.4,-1,1);
    G.say('rumor',{p:y.n,tm:G.my().ab});G.queueDyn(G.leakCard(y,t),null,false);m+=' ⚠️ Word leaked to Chirp.';}
  return {m,ui:'calls'};};
G.swapDo=i=>{const S=G.S,c=S.calls;if(!c||c.wk!==S.week)return {ok:0,m:'That call went cold. Call again.'};const o=c.offers[i],y=P(o.give),x=P(o.get),t=G.my();
  if(!y||!x||y.tm!==S.tid||x.tm!==c.tid)return {ok:0,m:'Deal fell apart: rosters changed.'};
  if(S.suspended>0)return {ok:0,m:'League suspension: no trades.'};if(S.phase==='reg'&&S.week>G.DEADLINE)return {ok:0,m:'Trade deadline has passed.'};if(S.phase!=='reg'&&!S.god)return {ok:0,m:'No trades now.'};
  if(o.cash>0&&t.cash<o.cash)return {ok:0,m:`Need ${G.$(o.cash)} of team budget.`};
  if(G.capRoom()+y.sal-x.sal<0&&!S.god)return {ok:0,m:`Cap: taking on ${G.$(x.sal)} for ${G.$(y.sal)} doesn't fit (${G.$(G.capRoom())} room).`};
  if(G.tier()<4&&!['president','owner'].includes(S.role)&&!chance(G.authority())){S.h.rep=cl(S.h.rep-1,0,100);return {ok:0,m:`You pitched it to ${t.gm}. He passed. Rep -1.`};}
  y.tm=c.tid;x.tm=S.tid;x.lvl='NHL';x.mor=58;x.cost=+G.val(x).toFixed(2);t.cash=+(t.cash-o.cash).toFixed(2);S.teams[c.tid].cash=+(S.teams[c.tid].cash+o.cash).toFixed(2);
  S.calls=null;S.ss.lastTrade=S.week;S.ss.moves.push(`Traded ${y.n} → ${S.teams[c.tid].ab} for ${x.n}`);G.say('buy',{p:x.n,nat:G.NATS[x.nat][0]});G.buzz([20,40,20]);
  return {ok:1,m:`TRADE: ${y.n} to ${S.teams[c.tid].city} for ${x.n}${o.cash?` (${o.cash>0?'you add':'you get'} ${G.$(Math.abs(o.cash))})`:''}.`};};

/* ---------- scouting network, draft, development ---------- */
G.coverRegion=reg=>{const S=G.S,ps=shuf(S.pros.filter(p=>p.reg===reg)).slice(0,5);let gem=null;
  ps.forEach(p=>{p.know=cl((p.know||0)+28+S.h.perf/6+S.bud.scout/5,0,100);});
  if(ps.length&&chance(0.15+S.bud.scout/400)){gem=ps[0];gem.nz=-ri(8,12);gem.know=cl(gem.know+30,0,100);gem.gem=1;}
  S.ss.regs[reg]=1;G.fx({pf:1.5,rp:0.5});return `You covered ${G.REGS[reg].n}: ${ps.length} prospects re-graded.${gem?` 💎 Hidden gem: ${gem.n} (${gem.pos}) is better than anyone thinks.`:''}`;};
G.scoutWeek=()=>{const S=G.S;(S.scouts||[]).forEach(s=>{shuf(S.pros.filter(p=>p.reg===s.reg)).slice(0,3).forEach(p=>{p.know=cl((p.know||0)+s.sk/14*(0.6+S.bud.scout/60),0,100);});});};
G.canDraft=()=>['scout','dirScout','agm','gm','president','owner','heir'].includes(G.S.role);
G.draftInit=()=>{const S=G.S;if(S.dr&&S.dr.season===S.season)return;const ord=S.teams.slice().sort((a,b)=>G.pts(a)-G.pts(b)||a.w-b.w).map(t=>t.id);
  const po=S.po;if(po&&po.champ!=null){const i=ord.indexOf(po.champ);ord.splice(i,1);ord.push(po.champ);}
  S.dr={season:S.season,order:[...ord,...ord,...ord],i:0,mine:[],done:false,taken:[]};};
G.draftAvail=()=>G.S.pros.filter(p=>!G.S.dr.taken.includes(p.id));
G.draftRun=()=>{const S=G.S,d=S.dr;while(d.i<d.order.length&&d.order[d.i]!==S.tid){const av=G.draftAvail();const pk=av.sort((a,b)=>(b.pot+b.nz*0.6)-(a.pot+a.nz*0.6))[ri(0,1)]||av[0];if(pk)d.taken.push(pk.id);d.i++;}
  if(d.i>=d.order.length)G.draftFinish();};
G.draftPick=id=>{const S=G.S,d=S.dr;if(!d||d.done)return;G.draftRun();if(d.done)return;const av=G.draftAvail();const p=av.find(x=>x.id===id)||av.sort((a,b)=>G.est(b)-G.est(a))[0];
  d.taken.push(p.id);d.mine.push({id:p.id,rd:Math.floor(d.i/32)+1,no:d.i+1});d.i++;G.draftRun();};
G.autoDraft=()=>{const S=G.S;G.draftInit();let g=0;while(!S.dr.done&&g++<10){G.draftRun();if(S.dr.done)break;const av=G.draftAvail().sort((a,b)=>G.est(b)-G.est(a));G.draftPick((av.find(x=>x.staked)||av[0]).id);}};
G.myPick=()=>{const d=G.S.dr;return d&&!d.done?{rd:Math.floor(d.i/32)+1,no:d.i+1}:null;};
G.draftFinish=()=>{const S=G.S,d=S.dr;if(d.done)return;d.done=true;
  d.mine.forEach(m=>{const x=S.pros.find(p=>p.id===m.id);if(!x)return;const p=G.genPlayer(S.tid,x.ovr,x.nat,x.pos);Object.assign(p,{n:x.n,age:x.age+1,ovr:x.ovr,pot:x.pot,lvl:x.reg==='NCAA'||x.reg==='USHL'?'JR':['SHL','Liiga','KHL','CZE'].includes(x.reg)?'AHL':'JR',elc:true,yrs:3,sal:0.95,fromJr:true,drafted:S.season,staked:x.staked,reg:x.reg});
    if(p.lvl==='AHL'&&chance(.5))p.lvl='JR';S.players.push(p);m.pid=p.id;m.n=x.n;m.pot=x.pot;m.est=G.est(x);m.pos=x.pos;m.staked=x.staked;});
  S.pros.filter(p=>p.staked&&!d.mine.find(m=>m.id===p.id)).forEach(p=>{d.mine.push({id:p.id,n:p.n,pot:p.pot,other:1,staked:1,rd:0});});
  d.mine.filter(m=>m.staked).forEach(m=>{const good=m.pot>=(m.other?75:[0,72,66,62][m.rd]);S.h.rep=cl(S.h.rep+(good?4:-3),0,100);});};
G.runDraft=()=>{const S=G.S;if(!S.dr||!S.dr.done)G.autoDraft();const exp=[0,72,66,62];let score=0,rows=[];
  S.dr.mine.forEach(m=>{if(m.other){const good=m.pot>=75;rows.push({rd:'⭐',nm:m.n+' (another team took him)',pan:good,steal:false,add:good?6:0});score+=good?6:0;return;}
    const pan=m.pot>=exp[m.rd],steal=m.pot>=exp[m.rd]+8;let add=Math.round(cl(m.pot-58,0,30)*[0,1,0.8,0.6][m.rd]);if(m.staked){add+=pan?6:-4;}
    score+=add;rows.push({rd:m.rd,nm:m.n+(m.staked?' ⭐':''),pan,steal,add});});
  return {rows,score};};
G.develop=()=>{const S=G.S,log=[];G.org(S.tid).forEach(p=>{const a=p.age;let d;
  if(a<=25){const gap=Math.max(0,p.pot-p.ovr);const toi=p.lvl==='NHL'?(p.gp>=40?0.3:p.gp>=15?0.22:0.12):p.lvl==='AHL'?0.22:p.lvl==='ECHL'?0.14:0.2;
    const plan={off:0.03,def:0.03,phys:0.03,bal:0.015}[p.plan||'bal'];const rate=toi+S.bud.train/100*0.12+(p.ment===S.season?0.06:0)+plan+(p.form>0.3?0.03:0)+(p.mor>70?0.02:p.mor<35?-0.03:0);
    d=gap*rate+G.gauss()*1.2;if(a<=23&&chance(0.06)){p.pot=cl(p.pot+ri(4,8),p.ovr,96);d+=3;log.push(`📈 BREAKOUT: ${p.n} (${p.pos}, ${a}) took a huge leap.`);}
    else if(a<=23&&chance(0.06)){p.pot=Math.max(p.ovr,p.pot-ri(5,10));d-=1;log.push(`📉 ${p.n} stalled. Scouts quietly lower his ceiling.`);}}
  else if(a>=30)d=-ri(0,2)-(a>=34?ri(1,3):0)+((p.g+p.a)>p.gp*0.9&&p.gp>30?1:0);
  else d=ri(-1,1)+((p.g+p.a)>p.gp*0.8&&p.gp>30?1:0)-(p.lvl==='NHL'&&p.gp<10?1:0);
  const o=p.ovr;p.ovr=cl(Math.round(p.ovr+d),40,96);p.pot=Math.max(p.pot,p.ovr);if(Math.abs(p.ovr-o)>=4&&!log.some(l=>l.includes(p.n)))log.push(`${p.ovr>o?'⬆️':'⬇️'} ${p.n} ${o}→${p.ovr}`);});
  S.devLog=log.slice(0,8);};

/* ---------- morale, promises, chemistry (weekly) ---------- */
G.slotOf=()=>{const L=G.lineup(G.S.tid),s={};L.F.forEach((l,i)=>l.forEach(id=>{if(id)s[id]=i;}));L.D.forEach((l,i)=>l.forEach(id=>{if(id)s[id]=i;}));if(L.G[0])s[L.G[0]]=0;if(L.G[1])s[L.G[1]]=2;return s;};
G.expSlot=p=>{const r=G.active(G.S.tid).filter(x=>p.pos==='G'?x.pos==='G':p.pos==='D'?x.pos==='D':(x.pos!=='D'&&x.pos!=='G')).sort((a,b)=>b.ovr-a.ovr);const i=r.findIndex(x=>x.id===p.id);return p.pos==='G'?(i?2:0):Math.floor(i/(p.pos==='D'?2:3));};
G.promOk=pr=>{const S=G.S,p=P(pr.pid);if(!p||p.tm!==S.tid)return true;const s=G.slotOf()[p.id];
  return {top6:s!=null&&s<=1,top4:s!=null&&s<=1,starter:s===0,ice:s!=null,captain:S.capt===p.id,extend:true}[pr.k];};
G.moraleWeek=()=>{const S=G.S,slot=G.slotOf();
  G.roster(S.tid).forEach(p=>{if(p.inj>0)return;const ex=G.expSlot(p),ac=slot[p.id]==null?4:slot[p.id];let d=ac>ex+1?-3:ac<ex?1:0.5;
    if(S.ss.streak<=-3)d-=1;if(S.ss.streak>=3)d+=1;p.mor=cl(p.mor+d,0,100);p.form=cl(p.form+(p.mor-60)/500,-1,1);
    if(p.mor<22&&p.req!==S.season&&chance(0.25)){p.req=S.season;G.queueDyn(G.tradeReqCard(p),null,false);}});
  S.promises.forEach(pr=>{if(pr.done||pr.k==='extend')return;if(S.week<pr.wk+2)return;if(G.promOk(pr))pr.bad=0;else pr.bad++;
    if(pr.bad>=3){pr.done='broken';const p=P(pr.pid);if(p&&p.tm===S.tid){p.mor=cl(p.mor-25,0,100);G.queueDyn(G.brokenCard(p,pr),null,false);}}});
  // chemistry
  const L=G.lineup(S.tid);[...L.F,...L.D].forEach(l=>{const v=l.filter(Boolean);for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++){const k=G.ckey(v[i],v[j]);S.chem[k]=Math.min(12,(S.chem[k]||0)+1);}});};

/* ---------- board objectives ---------- */
const OBJT={po:'Make the playoffs',imp:'Show progress: .500+ points %',r1:'Win a playoff round',profit:'Turn a profit',val:'Grow franchise value 3%+',att:'Average 90%+ attendance',locker:'Keep the room (Locker ≥ 55)',
  youth:'Play the kids: 2 players ≤ 23 with 30+ GP',st:'Special teams: PP + PK ≥ 112',tape:'Get 2 tendencies adopted by the head coach',draft:'Draft class score ≥ 30',regs:'Scout 3+ regions in person',ahl:'AHL affiliate at .500+',
  cap:'Stay cap-compliant all season',brand:'Grow the brand (Fans ≥ 60)',fam:'Keep the family happy (Owner ≥ 50)',ext:'Lock up a core player (1 extension)'};
G.mkObj=()=>{const S=G.S,rk=G.teamRank(S.tid),rl=S.role,tr=R[rl].tr,o=[];const add=(k,imp)=>o.push({k,t:OBJT[k],imp});
  const team=rk<=5?'r1':rk<=18?'po':'imp';
  if(rl==='owner'){add('profit','Critical');add('val','High');add('att','Medium');add(team,'High');}
  else if(rl==='president'){add('profit','Critical');add('att','High');add(team,'High');add('brand','Medium');}
  else if(rl==='heir'){add('fam','Critical');add('brand','Medium');}
  else if(tr==='c'){add(team,'Critical');add('locker','High');add('youth','Medium');if(rl==='asstCoach')add('st','High');if(rl==='videoCoach')add('tape','High');if(rl==='ahlCoach')add('ahl','Critical');}
  else if(rl==='scout'||rl==='dirScout'){add('draft','Critical');add('regs','High');add('youth','Medium');}
  else if(rl==='agm'){add('ahl','High');add('cap','High');add(team,'Medium');add('youth','Medium');}
  else{add(team,'Critical');add('profit','High');add('cap','Medium');add('ext','Medium');}
  S.obj=o;S.objStart={val:G.my().val};};
G.objEval=o=>{const S=G.S,t=G.my(),po=S.po||{},gp=t.w+t.l+t.otl,pts=gp?G.pts(t)/(gp*2):0;
  const kids=G.roster(S.tid).filter(p=>p.age<=23&&p.gp>=30).length,ahl=S.ss.ahl.w/Math.max(1,S.ss.ahl.w+S.ss.ahl.l),endish=S.phase!=='reg';
  switch(o.k){case 'po':return {part:po.made?1:endish?0:cl(pts/0.56,0,0.9),txt:po.made?'In':`${(pts*100).toFixed(0)}% pts`};
   case 'imp':return {part:cl((pts-0.3)/0.2,0,1),txt:`${(pts).toFixed(3)}`};case 'r1':return {part:(po.won||0)>=1?1:po.made?0.5:endish?0:0.3,txt:(po.won||0)>=1?'Won':'—'};
   case 'profit':return {part:t.profit>=0?1:cl(1+t.profit/15,0,0.9),txt:G.$(t.profit)};case 'val':{const g=(t.val/(S.objStart?S.objStart.val:t.val)-1)*100;return {part:cl(g/3,0,1),txt:g.toFixed(1)+'%'};}
   case 'att':{const c=S.biz.cap+(S.biz.up.seats?800:0)+(S.biz.arena==='new'?1200:0);const f=(S.biz.att||G.attendance())/c;return {part:cl((f-0.7)/0.2,0,1),txt:Math.round(f*100)+'%'};}
   case 'locker':return {part:cl((S.m.locker-40)/15,0,1),txt:Math.round(S.m.locker)};case 'youth':return {part:cl(kids/2,0,1),txt:`${kids}/2`};
   case 'st':return {part:cl((S.st.pp+S.st.pk-100)/12,0,1),txt:Math.round(S.st.pp+S.st.pk)};case 'tape':return {part:cl(S.vc.adopt/2,0,1),txt:`${S.vc.adopt}/2`};
   case 'draft':{const sc=S.dr&&S.dr.done?G.runDraft().score:null;return {part:sc==null?0.5:cl(sc/30,0,1),txt:sc==null?'at the draft':sc};}
   case 'regs':{const n=Object.keys(S.ss.regs||{}).length;return {part:cl(n/3,0,1),txt:`${n}/3`};}
   case 'ahl':return {part:cl(ahl/0.5,0,1),txt:ahl.toFixed(3)};case 'cap':return {part:S.ss.capOK?1:0.3,txt:S.ss.capOK?'Clean':'Violations'};
   case 'brand':return {part:cl((S.m.fans-45)/15,0,1),txt:Math.round(S.m.fans)};case 'fam':return {part:cl((S.m.owner-30)/20,0,1),txt:Math.round(S.m.owner)};
   case 'ext':return {part:cl(S.ss.ext||0,0,1),txt:`${S.ss.ext||0}/1`};}return {part:0.5,txt:''};};
G.objGrade=()=>{const S=G.S,W={Critical:3,High:2,Medium:1};let s=0,w=0;const rows=(S.obj||[]).map(o=>{const e=G.objEval(o);if(S.godObj)e.part=1;s+=W[o.imp]*e.part;w+=W[o.imp];return Object.assign({},o,e);});
  let sc=w?s/w:0.5;const obj=sc,eff=G.effScore?G.effScore():0;sc=cl(G.GRADE_OBJ*obj+G.GRADE_EFF*eff,0,1);return {score:sc,obj:+obj.toFixed(3),eff:+eff.toFixed(3),letter:sc>=0.95?'A+':sc>=0.87?'A':sc>=0.82?'A-':sc>=0.76?'B+':sc>=0.68?'B':sc>=0.60?'B-':sc>=0.50?'C':sc>=0.38?'D':'F',rows};};

/* ---------- owner path: control, investor group, blocks ---------- */
G.control=()=>{const S=G.S;let c=(S.stake.tid===S.tid?S.stake.pct:0)+(S.group&&S.group.tid===S.tid?S.group.pct:0)+(S.trust&&S.trust.tid===S.tid&&S.m.family>=55?S.trust.pct:0);return +c.toFixed(2);};
G.loanRoom=()=>{const S=G.S;return Math.max(0,+(G.stakeVal()*0.5+R[S.role].pay*(S.job.raise||1)*3-S.debt).toFixed(2));};
G.loan=amt=>{const S=G.S;amt=Math.min(amt,G.loanRoom());if(amt<=0)return {ok:0,m:'The bank says no. Build equity or income first.'};S.debt=+(S.debt+amt).toFixed(3);S.cash=+(S.cash+amt).toFixed(4);return {ok:1,m:`Borrowed ${G.$(amt)} at 6.5%. The bank sends a fruit basket.`};};
G.repay=()=>{const S=G.S,a=Math.min(S.debt,S.cash);if(a<=0)return {ok:0,m:'Nothing to repay with.'};S.debt=+(S.debt-a).toFixed(3);S.cash=+(S.cash-a).toFixed(4);return {ok:1,m:`Repaid ${G.$(a)}.`};};
G.pitchInvestors=()=>{const S=G.S,t=G.my();if(S.group.tid!==S.tid){S.group={tid:S.tid,pct:0,capital:0,inv:[]};}
  const p=0.28+S.h.conn/220+S.h.rep/320+S.legacy/250+(G.pct(t)-0.5)*0.4;if(!chance(cl(p,0.15,0.85))){G.fx({st:4});return 'The investors loved the deck and hated the price. No commitment.';}
  const amt=+(t.val*ri(1,4)/100*(1+S.h.rep/120)).toFixed(1);const n=G.name('USA')+' ('+pick(G.INVTYPES)+')';S.group.capital=+(S.group.capital+amt).toFixed(2);S.group.inv.push({n,amt});G.fx({cn:2});
  return `${n} commits ${G.$(amt)} to your investor group. Group capital: ${G.$(S.group.capital)}.`;};
G.sellers=()=>{const S=G.S,t=G.my(),out=[];const ownerOK=t.sellW>=40||S.ownerOffer&&S.ownerOffer.season===S.season;
  if(t.ct.own>0&&S.role!=='owner')out.push({src:'owner',n:t.own,max:ownerOK?Math.min(t.ct.own,51):Math.min(t.ct.own,2),prem:ownerOK?1.0:1.15,ok:true,note:ownerOK?'Ready to sell':'Will only part with a sliver'});
  if(t.ct.own>0&&S.role==='owner')out.push({src:'owner',n:(t.exOwn||'Former owner'),max:t.ct.own,prem:1.08,ok:true,note:'Former owner (silent)'});
  t.ct.partners.forEach((p,i)=>{if(p.p>0)out.push({src:'p'+i,n:p.n,max:p.p,prem:p.pers==='Fan-boy'?1.2:p.pers==='Schemer'?1.15:1.06,ok:p.pers!=='Fan-boy'||S.h.rep>=60,note:p.pers});});return out;};
G.buyBlock=(src,pct)=>{const S=G.S,t=G.my(),s=G.sellers().find(x=>x.src===src);if(!s||!s.ok)return {ok:0,m:'They won\'t sell to you right now.'};pct=Math.min(pct,s.max);if(pct<=0)return {ok:0,m:'Nothing to buy.'};
  const cost=+(t.val*pct/100*s.prem).toFixed(2);if(S.group.tid!==S.tid)S.group={tid:S.tid,pct:0,capital:0,inv:[]};
  const fromG=Math.min(S.group.capital,cost),fromC=cost-fromG;if(fromC>S.cash)return {ok:0,m:`${pct}% costs ${G.$(cost)}. Group capital ${G.$(S.group.capital)} + your cash ${G.$(S.cash)} is short. Pitch investors or take a loan.`};
  if(S.stake.pct>0&&S.stake.tid!==S.tid)return {ok:0,m:'Sell your stake in your old club first.'};
  const gp=+(pct*fromG/cost).toFixed(2),yp=+(pct-gp).toFixed(2);S.group.capital=+(S.group.capital-fromG).toFixed(2);S.group.pct=+(S.group.pct+gp).toFixed(2);
  S.cash=+(S.cash-fromC).toFixed(4);S.stake.tid=S.tid;S.stake.pct=+(S.stake.pct+yp).toFixed(2);S.stake.cost+=fromC;t.ct.you=S.stake.pct;t.ct.grp=S.group.pct;
  if(src==='owner'){t.ct.own=+(t.ct.own-pct).toFixed(2);}else{const p=t.ct.partners[+src.slice(1)];p.p=+(p.p-pct).toFixed(2);}
  G.checkControl();G.buzz(25);return {ok:1,m:`Bought ${pct}% from ${s.n} for ${G.$(cost)} (${G.$(fromG)} group, ${G.$(fromC)} you). You now control ${G.control()}%.`};};
G.sellBlock=pct=>{const S=G.S,t=G.my();const mine=S.stake.tid===S.tid?S.stake.pct:0;pct=Math.min(pct,mine);if(pct<=0)return {ok:0,m:'No personal stake to sell.'};
  const v=+(t.val*pct/100*0.95).toFixed(2);S.stake.pct=+(S.stake.pct-pct).toFixed(2);t.ct.you=S.stake.pct;S.cash=+(S.cash+v).toFixed(4);const p=t.ct.partners[0];p.p=+(p.p+pct).toFixed(2);
  let m=`Sold ${pct}% to ${p.n} for ${G.$(v)}.`;if(S.role==='owner'&&G.control()<51){S.role='president';t.own=p.n;G.syncStaff();m+=' You fell below 51%: the board hands control to '+p.n+'. You stay on as President.';G.buzz([60,40,60]);}return {ok:1,m};};
G.checkControl=()=>{const S=G.S;if(S.role!=='owner'&&G.control()>=51&&!S.flags.ctrlCard){S.flags.ctrlCard=true;
  G.queueDyn({ti:'BOARD VOTE: CONTROL',ic:'🏛️',tx:`With ${G.control()}% voting control, the board convenes. The motion: name you controlling owner of the ${G.my().city} ${G.my().nick}.`,o:[['Take the chair',{act:'becomeOwner',leg:10},'The gavel is heavier than it looks.']]},null,true);}};
Object.assign(A,{becomeOwner:()=>{const S=G.S,t=G.my();t.exOwn=t.own;S.role='owner';G.syncStaff();S.flags.ctrlCard=false;S.m.owner=Math.max(S.m.owner,60);G.mkObj();G.say('promo',{});G.buzz([80,50,80,50,160]);return `You are the OWNER of the ${t.city} ${t.nick}.`;}});
G.gmCands=()=>{const S=G.S;if(S.gmc&&S.gmc.wk===S.week&&S.gmc.season===S.season)return S.gmc.c;const c=[0,1,2].map(()=>({n:G.name(pick(['CAN','USA','SWE'])),sk:ri(45,88),style:pick(['Analytics nerd','Old-school grinder','Cap wizard','Trade addict','Draft-and-develop']),pay:+(1.5+rnd()*2.5).toFixed(1)}));S.gmc={wk:S.week,season:S.season,c};return c;};

/* ---------- warnings instead of instant firings ---------- */
G.checkMeters=()=>{const S=G.S;if(!S||S.fired||S.checking)return;S.checking=true;const m=S.m,Rr=R[S.role],w=S.warn=S.warn||{};const rec=(S.ss&&S.ss.recent)||[];const rp=rec.length?avg(rec):0.5;
  const ownerRole=S.role==='owner';
  if(m.owner<=15&&!ownerRole){if(w.owner==null||S.week-w.owner>6||S.week<w.owner){w.owner=S.week;S.hot=true;m.owner=Math.max(m.owner,10);G.queueDyn(G.ownerTalkCard(),null,true);G.say('streakL',{num:Math.max(3,-(S.ss&&S.ss.streak||0))});G.buzz([40,30,40]);}
    else if(m.owner<=(G.fireLine?G.fireLine():3)&&S.week-w.owner>=3&&rp<0.45){m.owner=30;G.fire('After the warning talk, nothing changed. The owner made the call himself.');}
    else m.owner=Math.max(m.owner,4);}
  else if(m.owner<=0&&ownerRole){m.owner=25;G.queueDyn({ti:'PARTNER REVOLT',ic:'🏛️',tx:'Your minority partners want a meeting. With lawyers. They want a say, or a buyout.',o:[['Give them a board seat',{ow:12,act:'partnerSeat'},'They get a seat, and an opinion on everything.'],['Buy them quiet (team cash)',{ow:8,tc:-6},'Money talks. They stop.']]},null,true);}
  if(m.locker<=12&&Rr.tr==='c'){if(w.locker==null||S.week-w.locker>6||S.week<w.locker){w.locker=S.week;m.locker=Math.max(m.locker,10);G.queueDyn(G.lockerCard(),null,true);}
    else if(m.locker<=(G.fireLine?G.fireLine():3)&&S.week-w.locker>=3){m.locker=30;G.fire('The room tuned you out, even after the players-only meeting. Management sided with the players.');}
    else m.locker=Math.max(m.locker,4);}
  else if(m.locker<=0){m.locker=25;S.mods.push({v:-2,w:3});G.info('ROOM IN REVOLT','Players held a closed-door meeting about "leadership." Team rating -2 for 3 weeks.','🔥');}
  if(m.fans<=0){m.fans=20;m.owner=Math.max(1,m.owner-8);G.info('FANS REVOLT','Fans threw waffles. A lot of waffles. Owner meter -8.','🔥');}
  if(m.media<=0){m.media=25;S.h.rep=Math.max(0,S.h.rep-6);G.loveHit&&G.loveHit(-4,'the headlines');G.info('MEDIA FIRESTORM','Every outlet ran the same headline. Your mother called. Reputation -6.','📰');}
  if(m.family<=0){m.family=25;S.stress=cl(S.stress+12,0,100);const c=S.contacts.find(c=>c.k==='partner');
    if(c&&c.rel<35&&G.breakUp){G.breakUp('family');}else if(c){c.rel=cl(c.rel-10,0,100);G.info('THE SERIOUS TALK',`${c.n} sat you down: "You live at the rink." Relationship -10. Fix it, or this ends.`,'💬');}
    else G.info('ALONE AT THE RINK','You sleep at the office, the cleaning crew knows your order. Stress +12.','🌙');}
  S.checking=false;};
G.hotSeatPost=()=>{const S=G.S;if(S.hot&&chance(0.5))G.S.feed.unshift({u:S.ppl.handle,t:`HOT SEAT WATCH: ${S.name}'s seat at ${G.my().city} is "toasty," per two people who like toast.`,k:'rep',w:S.week,hostile:false,like:ri(40,400),id:Math.random()});};

/* ---------- choose: damped card effects (no single card ruins you) ---------- */
G.choose=(q,i)=>{const S=G.S,c=G.getCard(q),o=c.o[i];G.resetD();S.cardCtx=q.ctx;const f=Object.assign({},o[1]);
  ['ow','lk','fn','md','fm'].forEach(k=>{if(f[k]){let v=f[k]*0.7;v=cl(v,-8,10);f[k]=Math.round(v*10)/10;}});
  if(f.rp)f.rp=cl(f.rp,-8,8);const ar=G.fx(f,q.ctx);G.say('card',{});G.buzz(8);return {res:G.fill(o[2],q.ctx)+(ar?' '+ar:'')};};
G.pollCards=p=>{const S=G.S;const sc=S.sched&&S.sched[S.week];if(sc&&!S.ss.seen[sc]&&S.phase==='reg')G.draw(sc);if(chance(S.phase==='po'?0.35:0.28))G.draw();};

/* ---------- season hooks ---------- */
const init1=G.initSeason;
G.initSeason=()=>{init1();const S=G.S;S.players.forEach(p=>{p.gp=0;p.g=0;p.a=0;p.gs=0;p.gaT=0;});G.v2ensure(S);S.ss.moves=[];S.ss.regs={};S.ss.m0=Object.assign({},S.m);S.ss.nw0=G.netWorth();S.ss.capOK=true;S.ss.recent=[];S.ss.love=[];
  S.sched=Object.assign(S.sched||{},{});S.road=[5,11,20,24];S.hot=false;S.warn={};S.alog=[];G.mkObj();G.apReset();S.dr=null;S.calls=null;};
G.apReset=()=>{const S=G.S;let m=5;if(S.energy>=70)m++;if(S.stress>=75)m--;if(S.tags.includes('health'))m--;if(S.phase==='po')m=Math.min(m,4);S.apMax=Math.max(2,m);S.ap=S.apMax;};
const nw1=G.nextWeek;
G.nextWeek=()=>{const S=G.S;G.v2ensure(S);if(S.week===0&&S.phase==='reg')G.preseasonClose();
  if(S.phase!=='review'){const iss=G.comp();if(iss.length){if(!G.canRoster()||S.autoFixOK!==false){const m=G.autoFix();if(m.length)S.alog.unshift({w:S.week,t:'Roster compliance',m:m.join('; ')});}}}
  const ph=S.phase;const r=nw1();if(G.S&&!G.S.over)G.afterWeek(ph);return r;};
G.afterWeek=ph=>{const S=G.S;if(!S.ss)return;
  const lw=S.ss.lastWeek||[];if(ph==='reg'){S.ss.recent=(S.ss.recent||[]).concat([lw.filter(x=>x.won).length/Math.max(1,lw.length)]).slice(-3);}
  G.roster(S.tid).forEach(p=>{if(p.ltir&&p.inj<=0)p.ltir=false;});
  if(ph==='reg'){G.moraleWeek();G.scoutWeek();
    if(S.role!=='ahlCoach'&&!S.flags.ahlOffer){const ahlR=avg(G.org(S.tid).filter(p=>p.lvl==='AHL').map(p=>p.ovr))||55;const pa=cl(0.5+(ahlR-58)/30+(S.ahlFocus==='win'?0.05:0),0.25,0.75);for(let i=0;i<3;i++){if(chance(pa))S.ss.ahl.w++;else S.ss.ahl.l++;}}
    // business weekly
    const b=S.biz,ref=G.tixRef();if(b.tix>ref*1.2)G.fx({fn:-0.6});else if(b.tix<ref*0.85)G.fx({fn:0.4,ow:-0.2});const food=G.my().arena.food||1;if(food>1.1&&chance(.3))G.fx({fn:0.5});if(food<0.9&&chance(.3))G.fx({fn:-0.5});
    b.build=(b.build||[]).filter(x=>{if(S.week>=x.wk){b.up[x.k]=1;S.alog.unshift({w:S.week,t:'Construction',m:`${G.UPG[x.k].n} is open.`});return false;}return true;});
    // fa ask decay
    (S.fa||[]).forEach(p=>{p.ask=+Math.max(0.775,p.ask*0.97).toFixed(2);});
    // AI GM for your team when you aren't running it
    if((G.tier()<4||S.role==='owner')&&S.week%5===0){const t=G.my();t.adj=cl((t.adj||0)+((t.gmSk||60)-60)/40*0.5,-3,3);}
    // goalie controversy
    if(S.week>=8&&!S.ss.gc){const L=G.lineup(S.tid),g0=P(L.G[0]),g1=P(L.G[1]);if(g0&&g1&&g1.gs>=2&&g0.gs>=4){const a0=g0.gaT/g0.gs,a1=g1.gaT/g1.gs;if(a0>a1+0.8){S.ss.gc=1;G.queueDyn(G.goalieCard(g0,g1),null,false);}}}
    if(S.ss.streak<=-4&&!S.ss.pc4){S.ss.pc4=1;G.pressConf('losing',true);}
    G.hotSeatPost();if(G.loveWeek)G.loveWeek();
    if(S.week===12&&R[S.role].tr==='f'&&G.tier()>=3&&!S.ss.offerSheetMid){S.ss.offerSheetMid=1;}
  }
  if(S.debt>0&&S.cash<-0.01){G.queueDyn({ti:'MARGIN CALL',ic:'🏦',tx:`Your cash is negative and the bank noticed. Debt: ${G.$(S.debt)}.`,o:[['Sell part of your stake',{act:'margin'},''],['Beg the bank for time',{st:10,rp:-2},'They give you a month. And a look.']]},null,true);}
  if(!G.canRoster()&&G.comp().length)G.autoFix();else if(G.comp().length)S.ss.capOK=false;
  G.apReset();S.calls=null;};
A.margin=()=>{const S=G.S;const r=G.sellBlock(Math.max(0.1,+(S.stake.pct*0.25).toFixed(2)));G.repay();return r.m;};
A.partnerSeat=()=>{const t=G.my();t.ct.partners[0].seat=true;return '';};
const cont1=G.continueSeason;
G.continueSeason=()=>{const S=G.S;G.v2ensure(S);const rev=S.rev;
  // promises at season end
  (S.promises||[]).forEach(pr=>{const p=P(pr.pid);if(!p||p.tm!==S.tid)return;if(pr.k==='extend'){if(S.expiring.includes(p.id)||p.yrs<=1){p.mor=cl(p.mor-20,0,100);G.fx({lk:-3});}}else if(!pr.done){p.mor=cl(p.mor+10,0,100);G.fx({lk:1});}});S.promises=[];
  G.develop();
  // contracts tick + expiring
  S.expiring=[];S.players.forEach(p=>{if(typeof p.tm!=='number')return;const slide=p.elc&&p.age<=20&&p.gp<10&&p.lvl!=='NHL';if(!slide)p.yrs--;
    if(p.yrs<=0){if(p.tm===S.tid){p.yrs=0;S.expiring.push(p.id);}else if(chance(0.75)){p.yrs=ri(1,5);p.sal=G.mkSal(p);}else{p.ask=G.mkSal(p);p.tm='fa';S.fa.push(p);}}
    if(p.elc&&p.yrs<=0)p.elc=false;});
  S.players=S.players.filter(p=>p.tm!=='fa');
  cont1();
  S.dead=(S.dead||[]).map(d=>Object.assign({},d,{yrs:d.yrs-1})).filter(d=>d.yrs>0);
  S.teams.forEach(t=>{if(t.id===S.tid)return;const n=G.roster(t.id).length;if(n<22){const mu=avg(G.roster(t.id).map(p=>p.ovr))||64;for(let k=n;k<23;k++){const pos=['C','W','W','D','G'][k%5];const p=G.genPlayer(t.id,mu-4+G.gauss()*3,null,pos);p.age=ri(20,26);S.players.push(p);}}
    else if(n>26){G.roster(t.id).sort((a,b)=>a.ovr-b.ovr).slice(0,n-25).forEach(p=>{p.tm='fa';p.ask=G.mkSal(p);S.fa.push(p);});S.players=S.players.filter(p=>p.tm!=='fa');}
    t.sellW=cl((t.sellW||0)+ri(3,12),0,100);});
  G.genFA(10);G.genPros();S.lines=S.lines&&S.linesTid===S.tid?S.lines:null;
  // prune chemistry
  const ids=new Set(G.org(S.tid).map(p=>p.id));Object.keys(S.chem).forEach(k=>{const [a,b]=k.split('|');if(!ids.has(a)||!ids.has(b))delete S.chem[k];else S.chem[k]=Math.round(S.chem[k]*0.6);});
  S.st.pp=Math.round(50+(S.st.pp-50)*0.5);S.st.pk=Math.round(50+(S.st.pk-50)*0.5);
  if(rev&&rev.res==='promoted'&&G.loveHit)G.loveHit(6,'your promotion');
  if(S.role==='president'&&G.my().sellW>=50&&!S.ownerOffer){S.ownerOffer={season:S.season};G.queueDyn({ti:'THE OWNER IS READY TO SELL',ic:'🔑',tx:`${G.my().own} pulls you aside: "I'm tired. If you can put a group together, I'll sell you control at fair value." Check Me → Cap table.`,o:[['Start building the group',{cn:3,rp:2},'You open a spreadsheet titled "CONTROL".'],['Not yet',{},'He shrugs. The offer stands this season.']]},null,true);}
  if(S.heir&&!S.trust&&S.season>=3&&chance(0.3)&&S.role!=='owner'){const t=G.my();const pct=Math.min(35,t.ct.own-10);if(pct>0){t.ct.own=+(t.ct.own-pct).toFixed(2);S.trust={tid:S.tid,pct};G.queueDyn({ti:'DAD STEPS BACK',ic:'🧓',tx:`Your father moves ${pct}% of the team into a family trust and names you the voting trustee, as long as the family is behind you (Family ≥ 55).`,o:[['Thank him. Hug optional.',{fm:6,leg:3},'He says "don\'t screw it up" and means "I love you."']]},null,true);G.checkControl();}}
  if(S.expiring.length&&G.canRoster())S.alog.unshift({w:0,t:'Off-season',m:`${S.expiring.length} contract(s) expiring. Re-sign them in preseason (week 0) or they hit RFA/UFA when the season starts.`});};
const rv1=G.review;
G.review=()=>{const S=G.S;if(S.rev&&S.rev.season===S.season)return S.rev;G.v2ensure(S);if(!S.dr||!S.dr.done)G.autoDraft();
  const grade=G.objGrade();const r=rv1();
  {const es0=G.careerScore?G.careerScore():0,gate=G.promoGateScore?G.promoGateScore():0;
    if(r.res==='promoted'&&!['president','owner','heir'].includes(S.role)){
      const p=G.promoOdds?G.promoOdds(es0,gate):1;r.promoOdds=+p.toFixed(2);
      if(es0<gate){r.res='kept';r.txt='Good year, but the front office wants to see more of your work over time before moving you up. You\'re kept on with a raise.';r.extra=(r.extra||[]).concat(['📈 Promotion depends on effort: put in the hours this season.']);}
      else if(!chance(p)){r.res='kept';r.txt=`Strong year. The promotion was close (${Math.round(p*100)}% odds) but went to someone else this time. More visible work raises those odds.`;r.extra=(r.extra||[]).concat([`📈 Promotion odds: ${Math.round(p*100)}% (rise with effort).`]);}
      else r.extra=(r.extra||[]).concat([`📈 Promotion odds: ${Math.round(p*100)}% (effort helped).`]);
    }}

  const prev=S.bow||[];const bow=prev.length?0.6*r.stats.boss+0.4*avg(prev.slice(-3)):r.stats.boss;let adj=Math.round(bow+(grade.score-0.5)*20);const effortNow=G.careerScore?G.careerScore():0;adj+=Math.round(G.EFF_BOW*effortNow);
  const floor=G.tier()<=1?22:G.tier()<=3?30:36;r.grade=grade;r.bow=adj;
  {const cg=G.effGain('career'),cashB=G.effGain('cash');S.effBonus=+cashB.toFixed(3);
    if(cashB>0){const pay=R[S.role].pay*(S.job.raise||1);const bonus=+(pay*cashB).toFixed(4);S.cash=+(S.cash+bonus).toFixed(4);r.extra=(r.extra||[]);r.extra.push(`💼 Effort bonus: ${G.$(bonus)} (${Math.round(cashB*100)}% of salary) for the work you put in.`);}
    const netG=+(G.NET_GAIN*effortNow).toFixed(2);if(netG>0){S.h.rep=cl(S.h.rep+netG,0,100);S.h.conn=cl(S.h.conn+netG,0,100);r.extra=(r.extra||[]);r.extra.push(`🌐 Reputation and network +${netG} from the work you put in (carries forward).`);}
    r.effort={power:+G.effGain('power').toFixed(2),career:+cg.toFixed(1),cashB:+cashB.toFixed(2),score:+effortNow.toFixed(3),total:+(S.effTotal||0).toFixed(1)};
    S.effS={power:0,career:0,cash:0};S.effTotal=0;}
  r.lines.push({t:`Board objectives grade: ${grade.letter} (${Math.round(grade.score*100)}%)`,ok:grade.score>=0.5});
  if(r.res==='fired'&&S.role==='owner'){S.fired=null;r.res='kept';r.txt='Owners don\'t get fired. But the partners grumbled all through the board meeting.';G.fx({ow:-5});}
  else if(r.res==='fired'&&effortNow>0&&S.role!=='heir'){S.fired=null;r.res='kept';S.notice=true;r.txt=`On notice. The season fell short, but the work you put in (effort ${Math.round(effortNow*100)}%) bought you one more year. Hit your objectives or you're done.`;r.extra=(r.extra||[]);r.extra.push('⚠️ ON NOTICE: next season\'s review is a must-pass.');G.makeOffers(true);}
  else if(r.res==='fired'){if(!S.notice&&adj>=floor-14){S.fired=null;r.res='kept';S.notice=true;r.txt=`On notice. The season fell short, but your body of work (${adj}) bought you one more year. Hit your objectives or you're done.`;r.extra.push('⚠️ ON NOTICE: next season\'s review is a must-pass.');G.makeOffers(true);}}
  else if(r.res==='kept'&&S.notice&&grade.score<0.35&&adj<floor+6&&effortNow<G.EFF_NOTICE_SAFE&&S.role!=='owner'&&S.role!=='heir'){r.res='fired';r.txt='Second strike. You were on notice and the objectives weren\'t met.';S.fired={reason:r.txt,role:S.role,tid:S.tid,week:S.week,season:true};G.makeOffers(true);}
  else if(r.res!=='fired'&&(grade.score>=0.6||r.res==='promoted')){if(S.notice)r.extra.push('✅ Off notice. You answered the bell.');S.notice=false;}
  const h=S.seasonHist[S.seasonHist.length-1];if(h&&h.season===S.season)h.res=r.res;
  S.bow=prev.concat([r.stats.boss]).slice(-5);r.recap=G.recapData();
  if(r.res==='promoted')G.buzz([60,40,120]);if(r.res==='fired')G.buzz([200,80,200]);if(r.stats.champ)G.buzz([80,40,80,40,240]);
  return r;};
G.recapData=()=>{const S=G.S,t=G.my(),r=G.roster(S.tid);const sk=r.filter(p=>p.pos!=='G').sort((a,b)=>(b.g+b.a)-(a.g+a.a)).slice(0,3).map(p=>({n:p.n,pos:p.pos,g:p.g,a:p.a,gp:p.gp}));
  const gk=r.filter(p=>p.pos==='G'&&p.gs>0).sort((a,b)=>b.gs-a.gs)[0];
  return {leaders:sk,goalie:gk?{n:gk.n,gs:gk.gs,gaa:(gk.gaT/gk.gs).toFixed(2)}:null,moves:(S.ss.moves||[]).slice(-6),m0:S.ss.m0,m1:Object.assign({},S.m),nw0:S.ss.nw0,nw1:G.netWorth(),love:(S.ss.love||[]).slice(-4),att:S.biz.att,gf:t.gf,ga:t.ga,dev:S.devLog||[],
    draft:S.dr&&S.dr.mine?S.dr.mine.filter(m=>!m.other).map(m=>`R${m.rd} #${m.no} ${m.n} (${m.pos})`):[]};};

/* ---------- consequence cards ---------- */
G.leakCard=(y,t)=>({ti:'TRADE TALKS LEAK',ic:'📡',tx:`Chirp has it: ${y.n} is "in play" with ${t.city}. He saw it before you could call him. Reporters are waiting.`,
  o:[['Deny everything',{md:-2,lk:1},'"No truth to it." Nobody believes you, but he appreciates it.'],['"We listen on everybody."',{md:2,lk:-2},'Honest. Cold. The room noticed.'],['Call him first, then the media',{lk:2,st:3},'He respects the call. The media gets nothing.']]});
G.tradeReqCard=p=>({ti:'TRADE REQUEST',ic:'📝',tx:`${p.n}'s agent calls: his client is unhappy with his role and wants out. Morale ${Math.round(p.mor)}.`,
  o:[['Promise a bigger role',{act:'promise',args:{pid:p.id,k:p.pos==='G'?'starter':p.pos==='D'?'top4':'top6'}},'He\'ll hold you to it. Make it real within a few weeks.'],['Tell him to earn it',{lk:-1,md:-1},'He sulks in public. Teammates take sides.'],['Shop him quietly',{act:'shop',args:{pid:p.id}},'His price drops a bit. Everybody knows.']]});
G.brokenCard=(p,pr)=>({ti:'BROKEN PROMISE',ic:'💔',tx:`You promised ${p.n} ${{top6:'a top-six role',top4:'top-four minutes',starter:'the starter\'s net',ice:'a regular spot',captain:'the C'}[pr.k]||'something'}. It hasn't happened. He told the room.`,
  o:[['Apologize and fix it now',{lk:-2,st:3},'Late, but it counts for something.'],['Stand firm',{lk:-4,md:-2},'The room files it away. So does every agent in the league.']]});
G.goalieCard=(g0,g1)=>{const c=G.canLines();return {ti:'GOALIE CONTROVERSY',ic:'🥅',tx:`${g0.n} has a ${(g0.gaT/g0.gs).toFixed(2)} GAA. Backup ${g1.n} is at ${(g1.gaT/g1.gs).toFixed(2)}. ${c?'The net is your call.':'The coach asks for your read.'}`,
  o:c?[[`Stick with ${g0.n}`,{act:'gcall',args:{k:0},md:-1},'Loyal. The goalie owes you one.'],[`Hand the net to ${g1.n}`,{act:'gcall',args:{k:1},lk:-1,fn:2},'New starter. Old starter is "fine." He isn\'t.'],['Split the starts',{act:'gcall',args:{k:2}},'A rotation. Neither is thrilled.']]:
    [[`Back ${g0.n}`,{pf:1},'The coach nods. Sticks with him.'],[`Push for ${g1.n}`,{act:'gcall',args:{k:1},pf:2,rp:1},'The coach takes your advice. Your name is on it now.']]};};
G.ownerTalkCard=()=>({ti:'THE OWNER CALLS YOU IN',ic:'👔',tx:`${G.my().own} closes the door. "I'm not happy. This is your warning." Hot-seat headlines are already up. You have time to turn it around.`,
  o:[['Promise a turnaround',{ow:6,st:4,flag:'promisedTurn'},'"Show me." You have a few weeks.'],['Walk him through your plan',{ow:4,rp:-1},'He likes plans. He likes wins more.'],['Blame the roster',{ow:2,lk:-3},'He nods. The players read about it tomorrow.']]});
G.lockerCard=()=>({ti:'PLAYERS-ONLY MEETING',ic:'🚪',tx:'The leadership group held a players-only meeting. About you. The captain asks for five minutes.',
  o:[['Hear them out, adjust',{lk:8,ow:-2},'You listen. You change two things. It helps.'],['Hold the line',{lk:2,md:-2},'Respect, grudging. Clock is ticking.']]});
Object.assign(A,{
 promise:a=>{G.S.promises.push({pid:a.pid,k:a.k,wk:G.S.week,bad:0,season:G.S.season});const p=P(a.pid);if(p)p.mor=cl(p.mor+20,0,100);return '';},
 shop:a=>{const p=P(a.pid);if(p){p.rum=-0.5;p.mor=cl(p.mor-5,0,100);}return '';},
 gcall:a=>{const S=G.S;if(!S.lines||S.linesTid!==S.tid){S.lines=G.lineup(S.tid);S.linesTid=S.tid;}const L=S.lines;const g0=P(L.G[0]),g1=P(L.G[1]);
  if(a.k===0){if(g0)g0.mor=cl(g0.mor+8,0,100);if(g1)g1.mor=cl(g1.mor-8,0,100);S.gRot='ride';}else if(a.k===1){L.G=[L.G[1],L.G[0]];if(g0)g0.mor=cl(g0.mor-18,0,100);if(g1)g1.mor=cl(g1.mor+12,0,100);S.gRot='ride';}else{S.gRot='rotate';[g0,g1].forEach(g=>g&&(g.mor=cl(g.mor-3,0,100)));}return '';},
 tendOK:()=>{G.S.vc.cr=cl(G.S.vc.cr+5,0,100);return '';}});


/* ---------- press conference (queued card sequence) ---------- */
G.pressConf=(ctx,auto)=>{const S=G.S,t=G.my(),r=G.roster(S.tid).sort((a,b)=>b.ovr-a.ovr),star=r[0]?r[0].n:'your star';const qs=[];
  const losing=(S.ss.streak||0)<=-2||ctx==='losing',winning=(S.ss.streak||0)>=2;const inj=r.find(p=>p.inj>0);
  if(losing)qs.push({q:`"${S.ss.streak<0?-S.ss.streak:'Several'} straight losses. Is your job safe?"`,o:[['"We\'re close. Watch."',{md:2,ow:1},'Confident. Tape saved for later.'],['"Not good enough. That\'s on me."',{lk:3,md:1},'The room respects that.'],['"Next question."',{md:-3,fn:2,lk:1},'Fans love the snarl. Reporters do not.']]});
  else if(winning)qs.push({q:'"What\'s the secret right now?"',o:[['Credit the players',{lk:3,fn:1},'The room loved it.'],['"Preparation. Ours is better."',{md:2,lk:-1,rp:1},'Quotable. Slightly arrogant.'],['"Luck. Knock on wood."',{md:1,fn:1},'Endearing. The wood is a podium.']]});
  else qs.push({q:`"Where ${G.vb(t,'does','do')} ${G.theNick(t)} stand right now?"`,o:[['"Middle of the pack. Not for long."',{md:1,fn:1},'Fine. Fair.'],['"We\'re building something."',{ow:1,md:1},'The owner likes "building."'],['"Ask me in a month."',{md:-1},'Shrug emoji, in human form.']]});
  if(inj)qs.push({q:`"Update on ${inj.n}?"`,o:[[`"${inj.injT||'Injury'}, ${inj.inj} weeks."`,{md:2,lk:1},'Honest. Reporters appreciate it.'],['"Day-to-day."',{md:-1},'Everyone knows what "day-to-day" means.']]});
  else qs.push({q:`"Thoughts on ${pick(S.teams.filter(x=>x.id!==S.tid)).city}?"`,o:[['Trash talk them',{fn:3,md:1,lk:1,rel:['rand',-4]},'Bulletin-board material. The fans eat it up.'],['Show respect',{md:1,rel:['rand',2]},'Classy. Boring. Safe.']]});
  qs.forEach((x,i)=>G.queueDyn({ti:auto?'POSTGAME PRESSER':'PRESS CONFERENCE',ic:'🎙️',tx:x.q,o:x.o.map(o=>[o[0],Object.assign({},o[1],{fol:2}),o[2]])},null,auto));
  return 'Microphones up. Pick your answers.';};

/* ---------- ACTION PHASE ---------- */
G.AX=[];const AX=a=>{G.AX.push(a);return a;};
const role=(...rs)=>S=>rs.includes(S.role);
const myPlayers=(f)=>G.roster(G.S.tid).filter(f||(()=>true)).sort((a,b)=>b.ovr-a.ovr);
AX({id:'tape',ic:'🎞️',t:'Cut tape',d:'Bank film on upcoming opponents.',ap:1,en:8,ok:role('videoCoach'),run:()=>{const S=G.S,n=ri(1,2);S.vc.tape+=n;G.fx({pf:0.5});return `You cut ${ri(30,70)} clips. Tape bank: ${S.vc.tape}.`;}});
AX({id:'tend',ic:'🔎',t:'Find a tendency',d:'Turn 2 tape into a scouting edge.',ap:1,en:8,ok:role('videoCoach'),can:S=>S.vc.tape<2?'Need 2+ tape banked first (Cut tape).':null,
  run:()=>{const S=G.S;S.vc.tape-=2;if(chance(0.5+S.h.perf/250)){const o=pick(S.teams.filter(t=>t.id!==S.tid));S.vc.tend={team:o.ab,k:pick(G.TENDS)};G.fx({pf:1});return `Found one: ${o.city}'s ${S.vc.tend.k}. Now sell it to ${G.my().coach}.`;}return 'Hours of film. Nothing you\'d bet your name on yet.';}});
AX({id:'pitchHC',ic:'🗣️',t:'Pitch the head coach',d:'Sell your tendency. Adopted = team edge.',ap:1,en:5,ok:role('videoCoach','asstCoach'),can:S=>!S.vc.tend?'Find a tendency first.':null,
  run:()=>{const S=G.S,td=S.vc.tend;S.vc.tend=null;if(chance(0.35+S.h.rep/150+(S.vc.cr-50)/200)){S.mods.push({v:1.8,w:2});S.vc.adopt++;G.fx({pf:2,rp:2});
    if(chance(0.3))G.queueDyn({ti:'WHO GETS THE CREDIT?',ic:'🏆',tx:`The ${td.team} adjustment worked. ${G.my().coach} told the media it was "a staff idea." Your idea.`,o:[['Let it go',{cn:2,act:'tendOK'},'Team player. The coach noticed.'],['Make sure people know',{rp:3,lk:-1,md:1},'Your name is out there now. So is a grudge.']]});
    return `${G.my().coach} bought it. The team is drilling it all week (+1.8 rating, 2 weeks).`;}S.vc.cr=cl(S.vc.cr-5,0,100);G.fx({rp:-1});return `"Interesting." He didn't use it. Rep -1.`;}});
AX({id:'cover',ic:'🧳',t:'Scout a region',d:'Go see prospects live. Reveals true potential.',ap:1,en:15,ok:role('scout','dirScout','gm','agm'),pick:()=>Object.keys(G.REGS).map(k=>{const ps=G.S.pros.filter(p=>p.reg===k);return {k,l:G.REGS[k].n,s:`${ps.length} prospects · ${Math.round(avg(ps.map(p=>p.know||0)))}% known`};}),run:k=>G.coverRegion(k)});
AX({id:'stake',ic:'⭐',t:'Stake your name',d:'Back a prospect publicly. Big rep swing at the draft.',ap:1,en:3,ok:role('scout','dirScout'),can:S=>S.pros.filter(p=>p.staked).length>=2?'You already staked your name on 2 prospects.':null,
  pick:()=>G.S.pros.filter(p=>(p.know||0)>=25&&!p.staked).sort((a,b)=>G.est(b)-G.est(a)).slice(0,12).map(p=>({k:p.id,l:`${p.n} (${p.pos}, ${p.reg})`,s:`est. POT ${G.est(p)} ±${G.estR(p)}${p.gem?' 💎':''}`})),
  run:k=>{const p=G.S.pros.find(x=>x.id===k);p.staked=true;G.fx({rp:1});return `You told the room: "${p.n}. Trust me." It's on the record now.`;}});
AX({id:'st',ic:'🎯',t:'Run special teams',d:'Drill the power play or penalty kill.',ap:1,en:10,ok:role('asstCoach','headCoach','ahlCoach'),pick:()=>[{k:'pp',l:`Power play (${G.S.st.pp})`,s:'Set plays, entries, one-timers'},{k:'pk',l:`Penalty kill (${G.S.st.pk})`,s:'Pressure, lanes, clears'}],
  run:k=>{const S=G.S,g=Math.round(ri(2,5)*(1+S.h.perf/200));S.st[k]=cl(S.st[k]+g,30,85);G.fx({pf:1});return `${k==='pp'?'Power play':'PK'} unit sharper: ${S.st[k]} (+${g}).`;}});
AX({id:'mentor',ic:'🧑‍🏫',t:'Mentor a player',d:'Extra development for a young player this season.',ap:1,en:8,ok:role('asstCoach','headCoach','ahlCoach','videoCoach'),
  pick:()=>G.org(G.S.tid).filter(p=>p.age<=24&&p.ment!==G.S.season&&p.lvl!=='JR').sort((a,b)=>b.pot-a.pot).slice(0,10).map(p=>({k:p.id,l:`${p.n} (${p.pos}, ${p.age}, ${p.lvl})`,s:`OVR ${p.ovr} · morale ${Math.round(p.mor)}`})),
  run:k=>{const p=P(k);p.ment=G.S.season;p.mor=cl(p.mor+5,0,100);G.fx({pf:1,lk:1});return `You're working with ${p.n} every morning. Development boost this season.`;}});
AX({id:'lines',ic:'📋',t:'Set lines & goalie',d:'Build lines, pick the starter. Chemistry grows weekly.',ap:0,ok:S=>S.role==='headCoach'||G.godPow(),nav:'lines',run:()=>''});
AX({id:'practice',ic:'⛸️',t:'Practice intensity',d:'Hard = sharper, more injuries. Light = fresh legs.',ap:1,en:5,ok:role('headCoach','ahlCoach'),pick:()=>[['light','Light','Fewer injuries, slight rust'],['normal','Normal','Balanced'],['hard','Hard','+0.4 rating, injury risk ×1.6, room grumbles']].map(([k,l,s])=>({k,l:l+(G.S.prac===k?' ✓':''),s})),
  run:k=>{const S=G.S;S.prac=k;if(k==='hard')G.fx({lk:-1});if(k==='light')G.fx({lk:1,st:-2});return `Practice set to ${k}.`;}});
AX({id:'tactics',ic:'⏱️',t:'Timeouts & goalie pull',d:'How you manage late, close games.',ap:0,ok:role('headCoach'),pick:()=>[['agg','Aggressive','Pull early (2+ min), burn the timeout to set it up'],['bal','Balanced','Standard pull at ~1:30'],['con','Conservative','Pull late, save the timeout']].map(([k,l,s])=>({k,l:l+(G.S.tac===k?' ✓':''),s})),
  run:k=>{G.S.tac=k;return `Late-game style: ${k==='agg'?'aggressive':k==='con'?'conservative':'balanced'}.`;}});
AX({id:'meeting',ic:'🤝',t:'Player meeting',d:'Talk to a player, or make a promise.',ap:1,en:5,ok:role('asstCoach','headCoach','ahlCoach','agm','gm'),
  pick:()=>{const S=G.S,out=[];myPlayers().forEach(p=>{if(p.mor<60)out.push({k:p.id+'|talk',l:`🗣️ Talk with ${p.n}`,s:`morale ${Math.round(p.mor)} · ${p.pos} ${p.ovr}`});});
    myPlayers().slice(0,14).forEach(p=>{const k=p.pos==='G'?'starter':p.pos==='D'?'top4':'top6';if(!S.promises.some(x=>x.pid===p.id&&!x.done)&&(S.promises.filter(x=>!x.done&&x.k!=='extend').length<(G.PROMISE_MAX||2)))out.push({k:p.id+'|'+k,l:`🤞 Promise ${p.n} ${k==='top6'?'a top-six role':k==='top4'?'top-four minutes':'the net'}`,s:'+20 morale; broken = -25 and a locker hit'});});
    if(S.role!=='asstCoach'&&S.role!=='ahlCoach'){const c=myPlayers()[0];if(c&&S.capt!==c.id)out.push({k:c.id+'|captain',l:`🅲 Name ${c.n} captain`,s:'Big morale + locker boost'});}return out.slice(0,18);},
  run:k=>{const S=G.S,[id,kind]=k.split('|'),p=P(id);if(!p)return {fail:1,m:'Gone.'};if(kind==='talk'){p.mor=cl(p.mor+ri(5,10),0,100);return `Good talk with ${p.n}. Morale ${Math.round(p.mor)}.`;}
    if(kind!=='talk'&&kind!=='captain'&&S.promises.filter(x=>!x.done&&x.k!=='extend').length>=(G.PROMISE_MAX||2))return {fail:1,m:`You already have ${G.PROMISE_MAX||2} open promises. Keep those before making more.`};
    if(kind==='captain'){S.capt=p.id;p.mor=cl(p.mor+12,0,100);G.fx({lk:3});return `${p.n} wears the C.`;}A.promise({pid:id,k:kind});return `Promise made to ${p.n}. Keep it.`;}});
AX({id:'press',ic:'🎙️',t:'Press conference',d:'Answers move Media, Fans and the room.',ap:1,en:6,ok:S=>G.tier()>=2||S.role==='heir',run:()=>G.pressConf()});
AX({id:'callGM',ic:'📞',t:'Call a GM',d:'Player-for-player frameworks. Talks can leak.',ap:1,en:6,ok:S=>['gm','president','agm','dirScout','owner'].includes(S.role)&&S.phase==='reg'&&S.week<=G.DEADLINE,
  pick:()=>G.S.teams.filter(t=>t.id!==G.S.tid).sort((a,b)=>b.rel-a.rel).map(t=>({k:t.id,l:`${t.city} ${t.nick} · GM ${t.gm}`,s:`relation ${t.rel>0?'+':''}${t.rel} · ${G.rec(t)}`})),run:k=>{const r=G.callGM(+k);if(r.fail)return {fail:1,m:r.m};return r;}});
AX({id:'talks',ic:'✍️',t:'Contract talks',d:'Extend your players or sign free agents.',ap:1,en:5,ok:S=>['gm','agm','president'].includes(S.role)||G.godPow(),
  pick:()=>{const S=G.S,ag=S.role==='agm';const own=G.org(S.tid).filter(p=>(p.yrs<=1||S.expiring.includes(p.id))&&p.lvl!=='JR'&&(!ag||p.sal<=1.5||p.ovr<68)).map(p=>({k:'x:'+p.id,l:`Extend ${p.n} (${p.pos} ${p.ovr}, ${p.age})`,s:`${S.expiring.includes(p.id)?'UNSIGNED':p.yrs+'y left'} · ${G.$(p.sal)}`}));
    const fa=(S.fa||[]).filter(p=>!ag||p.ask<=1.5).sort((a,b)=>b.ovr-a.ovr).slice(0,8).map(p=>({k:'f:'+p.id,l:`FA: ${p.n} (${p.pos} ${p.ovr}, ${p.age})`,s:`asks ${G.$(p.ask)}`}));return own.concat(fa);},
  run:k=>{const [s,id]=k.split(':');const n=G.negoStart(id,s==='f'?'fa':'ext');if(!n)return {fail:1,m:'Gone.'};return {m:'Talks open.',ui:'nego'};}});
AX({id:'pipeline',ic:'🏗️',t:'AHL / ECHL pipeline',d:'Call-ups, send-downs, development plans.',ap:0,ok:S=>['agm','gm','president','owner','ahlCoach'].includes(S.role)||G.godPow(),nav:'farm',run:()=>''});
AX({id:'scouts',ic:'🗺️',t:'Scouting network',d:'Assign scouts to regions; see the draft board.',ap:0,ok:S=>['dirScout','gm','scout','agm','president','owner'].includes(S.role)||G.godPow(),nav:'scout',run:()=>''});
AX({id:'tickets',ic:'🎟️',t:'Ticket & concession prices',d:'Attendance reacts to price and winning.',ap:1,en:3,ok:role('president','owner'),ui:'tickets',
  run:k=>{const S=G.S,[t,c]=k.split('|').map(Number);S.biz.tix=cl(Math.round(t),40,260);S.biz.conc=cl(c,0.8,1.4);return `Prices set: avg ticket $${S.biz.tix}, concessions ×${S.biz.conc.toFixed(2)}. Projected crowd ${G.attendance().toLocaleString()}.`;}});
AX({id:'budget',ic:'📊',t:'Budget allocation',d:'Scouting, training, facilities, marketing.',ap:1,en:3,ok:role('president','owner'),ui:'budget',
  run:k=>{const S=G.S,v=k.split('|').map(Number);const tot=v[0]+v[1]+v[2]+v[3]||1;S.bud={scout:Math.round(v[0]/tot*100),train:Math.round(v[1]/tot*100),fac:Math.round(v[2]/tot*100),mkt:Math.round(v[3]/tot*100)};if(S.role==='owner'&&v[4])S.budTot=cl(v[4],6,30);return `Budget: scouting ${S.bud.scout}%, training ${S.bud.train}%, facilities ${S.bud.fac}%, marketing ${S.bud.mkt}% of ${G.$(S.budTot)}/yr.`;}});
AX({id:'upgrade',ic:'🏟️',t:'Arena upgrade',d:'Spend team cash on revenue upgrades.',ap:1,en:5,ok:role('president','owner'),
  pick:()=>Object.keys(G.UPG).filter(k=>!G.S.biz.up[k]&&!(G.S.biz.build||[]).some(b=>b.k===k)).map(k=>({k,l:`${G.UPG[k].n} · ${G.$(G.UPG[k].c)}`,s:G.UPG[k].d})),
  run:k=>{const S=G.S,u=G.UPG[k],t=G.my();if(t.cash<u.c)return {fail:1,m:`Needs ${G.$(u.c)} of team cash (you have ${G.$(t.cash)}).`};t.cash=+(t.cash-u.c).toFixed(2);S.biz.build.push({k,wk:S.week+4});G.fx({ow:S.role==='owner'?0:-1});return `${u.n}: construction starts. Opens in 4 weeks.`;}});
AX({id:'concBid',ic:'🌭',t:'Bid out concessions',d:'Pick a concessions contractor.',ap:1,en:3,ok:role('president','owner'),pick:()=>G.CONC.map(c=>({k:c.id,l:c.n+(G.my().arena.cid===c.id?' ✓':''),s:`${Math.round(c.share*100)}% share · food ×${c.food} · ${c.d}`})),
  run:k=>{const c=G.CONC.find(x=>x.id===k),t=G.my();t.arena.share=c.share;t.arena.food=c.food;t.arena.cid=c.id;if(k==='crest'&&chance(0.35))G.queueDyn({ti:'THE ENVELOPE',ic:'✉️',tx:'Crestline\'s VP leaves an envelope "for your trouble." It is thick.',o:[['Take it',{cash:G.cashScale()*2,act:'kick'},'It\'s thick. Your stomach is thin.'],['Hand it back',{rp:2,md:1},'Clean hands. He looks surprised.']]});G.fx({fn:k==='rizzo'?3:k==='crest'?-2:0});return `${c.n} wins the concessions contract.`;}});
AX({id:'arena',ic:'🏗️',t:'New arena deal',d:'Public money, a relocation threat, or private.',ap:2,en:12,ok:S=>S.role==='owner'&&S.biz.arena!=='new'&&!S.biz.arenaTry,
  pick:()=>[['public','Push for public financing','Council vote. Needs fans + media + connections.'],['relocate','Threaten relocation','Higher odds, fans furious if it leaks.'],['private','Finance it privately','Certain. Adds $400M of team debt.']].map(([k,l,s])=>({k,l,s})),
  run:k=>{const S=G.S,t=G.my();S.biz.arenaTry=S.season;if(k==='private'){t.debt=(t.debt||0)+400;S.biz.arena='new';G.fx({fn:5,leg:5});return 'Shovels in the ground. Your name goes on a cornerstone. The debt goes on the books.';}
    const p=k==='public'?0.25+S.m.fans/300+S.m.media/300+S.h.conn/300:0.6;if(k==='relocate')G.fx({fn:-8,md:-4});
    G.queueDyn({ti:'CITY COUNCIL VOTE',ic:'🏛️',tx:`The arena deal goes to a vote. ${k==='relocate'?'A suitor city has been "mentioned." Everyone heard.':'Your lobbyists say it\'s close.'}`,o:[['Lobby hard (team cash $2M)',{tc:-2,act:'vote',args:{p:p+0.1}},''],['Let it ride',{act:'vote',args:{p}},'']]},null,true);return 'The vote is scheduled.';}});
AX({id:'gmhire',ic:'🧑‍💼',t:'Hire / fire the GM',d:'GM skill drives your hockey operations.',ap:1,en:5,ok:role('owner'),pick:()=>{const t=G.my();return [{k:'keep',l:`Keep ${t.gm}`,s:`scouting report on him: ${t.gmSk>=75?'elite':t.gmSk>=60?'solid':'shaky'}`}].concat(G.gmCands().map((c,i)=>({k:String(i),l:`Fire ${t.gm}, hire ${c.n}`,s:`${c.style} · rated ${c.sk>=75?'elite':c.sk>=60?'solid':'shaky'} (${c.sk}) · ${G.$(c.pay)}/yr`})));},
  run:k=>{const t=G.my();if(k==='keep'){G.fx({lk:1});return `${t.gm} keeps the job. He sends a thank-you fruit basket.`;}const c=G.gmCands()[+k];const old=t.gm;t.gm=c.n;t.gmSk=c.sk;G.fx({md:2,fn:1,tc:-c.pay*0.5});G.say('fired',{});return `Fired ${old}. Hired ${c.n} (${c.style}).`;}});
AX({id:'investors',ic:'💼',t:'Pitch investors',d:'Raise capital for a control group.',ap:2,en:15,ok:S=>['gm','president','owner'].includes(S.role)||S.heir,run:()=>G.pitchInvestors()});
AX({id:'pitchOwner',ic:'👔',t:'Pitch the owner',d:'Ask for budget, a raise, or present a plan.',ap:1,en:6,ok:S=>S.role!=='owner',
  pick:()=>{const S=G.S,o=[{k:'budget',l:'Ask for more team budget',s:'Owner ≥ 55 helps'},{k:'raise',l:'Ask for a raise',s:'Needs strong standing'},{k:'plan',l:'Present your plan',s:'Owner +, best when you\'re on the hot seat (once per 4 weeks)'}];if(G.tier()>=4||S.heir)o.push({k:'block',l:'Ask to buy a block of shares',s:'Opens the owner\'s cap table to you'});return o;},
  run:k=>{const S=G.S;if(k==='plan'){if(S.planWk!=null&&S.week-S.planWk<4&&S.planWk<=S.week)return {fail:1,m:'You pitched a plan recently. Show results first.'};S.planWk=S.week;G.fx({ow:S.hot?7:4,st:2});if(S.hot)S.hot=false;return 'He listened. "OK. I see it." Owner trust up.';}
    if(k==='budget'){if(chance(S.m.owner/120)){G.fx({tc:2});return 'He signs off: +$2M team budget.';}G.fx({ow:-0.5});return '"We already spend too much." Owner dips slightly.';}
    if(k==='raise'){if(S.m.owner>=65&&S.h.perf>=58&&chance(0.6)){S.job.raise=(S.job.raise||1)*1.1;return 'Raise approved: +10%.';}G.fx({ow:-0.5});return 'Raise denied. Owner dips slightly. Awkward elevator ride.';}
    if(k==='block'){const t=G.my();if(S.m.owner>=60||S.heir){t.sellW=Math.max(t.sellW,40);G.fx({cn:2});return 'He\'s open to selling you a real block. See Me → Cap table.';}G.fx({ow:-0.5});return '"Earn my trust first." Owner dips slightly.';}}});
AX({id:'network',ic:'🍸',t:'Network',d:'League contacts, media, events. Might meet someone.',ap:1,en:12,ok:()=>true,
  pick:()=>[['league','League contacts','+connections, warm up a rival GM'],['media','Coffee with reporters','+media, reporter trust'],['event','Charity event / team gala','+fans, meet people']].map(([k,l,s])=>({k,l,s})),
  run:k=>{const S=G.S;if(k==='league'){const t=pick(S.teams.filter(x=>x.id!==S.tid));G.rel(t.id,5);G.fx({cn:3});return `Drinks with ${t.gm} (${t.ab}). Relation +5, connections up.`;}
    if(k==='media'){const r=S.contacts.find(c=>c.k==='reporter');if(r)r.rel=cl(r.rel+6,0,100);G.fx({md:2,cn:1});return 'Coffee with the beat writers. Off the record, on your side.';}
    G.fx({fn:2,cn:1,fol:3});let m='You worked the room at the gala.';if(G.meet&&S.love.status==='single'&&chance(0.45)){G.meet('event');m+=' Someone caught your eye. (Life tab)';}return m;}});
AX({id:'rest',ic:'🛌',t:'Rest & recover',d:'Energy +25, stress -12.',ap:1,ok:()=>true,run:()=>{G.fx({en:25,st:-12});return 'You slept nine hours. Nobody called. Suspicious, but nice.';}});
Object.assign(A,{vote:a=>{const S=G.S,t=G.my();if(chance(cl(a.p,0.1,0.9))){S.biz.arena='new';t.debt=(t.debt||0)+150;G.fx({fn:6,leg:8,md:3});G.buzz([60,40,120]);return 'The vote PASSES. New arena: bigger, louder, more suites. (Team share: $150M of debt.)';}G.fx({fn:-3,md:-3});return 'The vote FAILS. The city keeps its money. You keep the old building.';},
 kick:()=>{if(chance(0.25)){G.S.suspended=(G.S.suspended||0)+1;G.fx({md:-8,rp:-6});return 'The envelope made the news. League probe. Suspended 1 week.';}return '';}});
const tj1=G.takeJob;
G.takeJob=o=>{const r=tj1(o);const S=G.S;G.farmFor(S.tid);S.lines=null;S.biz.tix=G.tixRef();S.calls=null;if(S.group&&S.group.pct<=0)S.group={tid:S.tid,pct:0,capital:S.group.capital||0,inv:S.group.inv||[]};G.mkObj();return r;};
const ng1=G.newGame;
G.newGame=o=>{const S=ng1(o);const t=G.my();
  if(o.role==='owner'){S.stake={tid:S.tid,pct:51,cost:+(t.val*0.51).toFixed(1)};t.ct.own=+(t.ct.own-51).toFixed(2);t.ct.you=51;t.exOwn=t.own;G.syncStaff();S.cash=+(S.cash*0.6).toFixed(2);S.debt=+(t.val*0.12).toFixed(1);S.m.owner=60;G.mkObj();}
  if(G.loveStart)G.loveStart(S);G.apReset();return S;};
G.axFor=S=>G.AX.filter(a=>{try{return a.ok(S);}catch(e){return false;}});
G.doAX=(id,k)=>{const S=G.S,a=G.AX.find(x=>x.id===id);if(!a||!a.ok(S))return {ok:0,m:'Not available in your role.'};
  if(S.phase==='review'||S.fired)return {ok:0,m:'Not now.'};
  if((a.pick||a.ui)&&k==null)return {ok:0,need:a.pick?'pick':a.ui};
  if(a.can){const c=a.can(S,k);if(c)return {ok:0,m:c};}
  G.resetD();const r=a.run(k,S);if(r&&r.fail)return {ok:0,m:r.m};
  S.energy=cl(S.energy-(a.en||0),0,100);const m=typeof r==='string'?r:(r&&r.m)||'Done.';S.alog.unshift({w:S.week,t:a.t,m});S.alog=S.alog.slice(0,14);G.checkMeters();
  return {ok:1,m,ui:r&&r.ui};};
})(window.G=window.G||{});
