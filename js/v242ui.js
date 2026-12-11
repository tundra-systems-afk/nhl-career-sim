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
})(window.G=window.G||{});
