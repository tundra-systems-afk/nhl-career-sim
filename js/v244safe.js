// v2.4.4 safety net: a render failure or a broken save can never leave a blank dead screen. Always-reachable Settings + New Game.
(()=>{
const SK=()=>G.SKEY||'nhlsim_v2';
const $=s=>document.querySelector(s);
function wipe(){try{const v=localStorage.getItem(SK());if(v)localStorage.setItem('nhlsim_backup_'+Date.now(),v);}catch(e){}
  try{localStorage.removeItem(SK());localStorage.removeItem('nhlsim_v1');}catch(e){}}
function newGame(){wipe();location.reload();}
G.safeReset=newGame;
G.renderFail=e=>{try{G.uiH.closeOv();}catch(x){}
  const m=$('#main');if(m)m.innerHTML=`<section class="panel"><h3>That screen hit a problem</h3><p class="mut">Your game is safe. Try again, or start a new game.</p><button class="okb" data-a="retryRender">Try again</button><button class="okb" data-a="resetGame" data-confirm="1">New Game</button></section>`;};
function sheet(){let s=$('#gs-sheet');if(!s){s=document.createElement('div');s.id='gs-sheet';document.body.appendChild(s);}
  s.innerHTML=`<div class="gs-card"><h3>Settings</h3><button class="okb" data-a="resetGame">New Game</button><p class="mut sm" id="gs-hint">Starts over. Your current save is backed up on this device.</p><button class="okb gs-close" data-a="closeSettings">Close</button></div>`;s.style.display='flex';}
function gear(){if($('#gs-gear'))return;const b=document.createElement('button');b.id='gs-gear';b.dataset.a='settings';b.setAttribute('aria-label','Settings');b.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/></svg>';document.body.appendChild(b);}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-a="settings"],[data-a="closeSettings"],[data-a="resetGame"],[data-a="retryRender"]');if(!b)return;e.stopPropagation();e.preventDefault();
  const a=b.dataset.a;
  if(a==='settings')sheet();
  else if(a==='closeSettings'){const s=$('#gs-sheet');if(s)s.style.display='none';}
  else if(a==='retryRender'){try{G.uiH.closeOv();G.uiH.tab='hub';G.uiH.render();}catch(x){G.renderFail(x);}}
  else if(a==='resetGame'){if(b.dataset.confirm==='1'||b.dataset.armed==='1')newGame();else{b.dataset.armed='1';b.textContent='Tap again to confirm New Game';}}},true);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',gear);else gear();
window.addEventListener('error',()=>{try{const t=document.body.innerText.trim();if(t.length<40&&G.renderFail)G.renderFail();}catch(e){}});
})();
