/* Petit guide au premier passage : 3 écrans, une seule fois par appareil, à revoir depuis le bas de page ou les paramètres */
(()=>{
  let o=null,i=0,prev=null;const KEY='guide1';
  const STEPS=[
    {ic:'📍',h:'D\'où partez-vous ?',p:'Avec votre ville et votre aéroport, les prix et les temps de trajet sont calculés pour vous.',
      b:()=>`<label class="gdl">Votre ville<span class="gdr"><span class="locf"><input id="gdCity" autocomplete="off" placeholder="Ex. Nantes" value="${esc(S.from||'')}"></span><button type="button" class="btn sm" data-loc>📍 Me localiser</button></span></label><small id="gdMsg" role="status"></small>
      <label class="gdl">Votre aéroport<select id="gdAir">${airOpts(S.air)}</select></label>`},
    {ic:'🔎',h:'Trouvez votre voyage',p:'Deux façons de faire :',
      b:()=>`<ul class="gdu"><li><b>Vous avez une idée ?</b> Tapez un pays, une ville, un lac ou une plage dans la barre tout en haut.</li><li><b>Pas d'idée ?</b> Mettez vos dates et votre budget : le site montre où partir.</li><li><b>Touchez une destination</b> pour voir le prix, le programme jour par jour, les hôtels et les bonnes adresses.</li></ul>`},
    {ic:'🧳',h:'Gardez votre voyage',p:'Une destination vous plaît ?',
      b:()=>`<ul class="gdu"><li>Touchez <b>« Choisir cette destination »</b> : elle se range dans <b>Mes voyages</b>, avec vos réservations et vos billets.</li><li>Touchez <b>♡</b> pour la garder en favori.</li><li>Dans <b>⚙ Paramètres, Partage</b>, invitez un proche pour préparer le voyage à deux.</li></ul><p class="gdn">Les prix sont des estimations : le vrai prix est toujours sur le site de réservation.</p>`}];
  function draw(){const s=STEPS[i],last=i===STEPS.length-1;
    o.innerHTML=`<div class="gd"><button type="button" class="ax gdx" data-gd="end" aria-label="Fermer le guide">×</button><div class="aski" aria-hidden="true">${s.ic}</div><h2 id="gdH" tabindex="-1">${s.h}</h2><p class="gdp">${s.p}</p><div class="gdb">${s.b()}</div>
      <div class="gdd" aria-label="Étape ${i+1} sur ${STEPS.length}">${STEPS.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</div>
      <div class="askb">${i?'<button type="button" class="btn" data-gd="prev">Retour</button>':'<button type="button" class="btn" data-gd="end">Passer</button>'}<button type="button" class="btn pri" data-gd="${last?'end':'next'}">${last?'C\'est parti':'Suivant'}</button></div></div>`;
    const c=$('gdCity');if(c){attachSug(c,citySug,x=>setHome({n:x.label,lat:x.lat,lon:x.lon}));$('gdAir').onchange=e=>{S.air=e.target.value;store.set('search',S);syncForm();route(true)}}
    $('gdH').focus({preventScroll:true});o.scrollTop=0}
  /* ville tapée sans la choisir dans la liste : on prend la plus connue */
  async function keepCity(){const c=$('gdCity'),v=c&&c.value.trim();if(!c||v===S.from)return true;if(!v){setHome(null);return true}
    const L=await citySug(v);if(L[0]){setHome({n:L[0].label,lat:L[0].lat,lon:L[0].lon});return true}
    const m=$('gdMsg');if(m)m.textContent='Ville introuvable : vérifiez l\'orthographe, ou laissez vide.';return false}
  const refresh=()=>{const c=$('gdCity');if(!c)return;if(S.from&&document.activeElement!==c||S.home&&c.value.trim()!==S.from)c.value=S.from||'';$('gdAir').innerHTML=airOpts(S.air);$('gdMsg').textContent=''};
  function end(){store.set(KEY,1);if(!o)return;o.remove();o=null;if(prev&&prev.focus)prev.focus()}
  window.openGuide=()=>{if(o)return;prev=document.activeElement;i=0;o=document.createElement('div');o.className='dlg gdlg';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','gdH');document.body.appendChild(o);draw();
    o.addEventListener('click',async e=>{const b=e.target.closest('[data-gd]');if(!b||b.disabled)return;const a=b.dataset.gd;
      if(i===0&&a==='next'){b.disabled=true;const ok=await keepCity();b.disabled=false;if(!ok||!o)return}
      if(a==='end')return end();i+=a==='next'?1:-1;draw()})};
  addEventListener('keydown',e=>{if(e.key==='Escape'&&o&&!document.querySelector('.askd')&&!o.querySelector('.sug:not([hidden])'))end()},true);
  {const _sh=setHome;setHome=function(h){_sh(h);if(o)refresh()}}
  new MutationObserver(()=>{const m=$('gdMsg');if(m)m.textContent=$('locMsg').hidden?'':$('locMsg').textContent}).observe($('locMsg'),{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['hidden']});
  document.addEventListener('click',e=>{if(e.target.closest('[data-guide]')){$('acct').hidden=true;openGuide()}});
  /* premier passage : sur l'accueil, quand rien d'autre n'est ouvert (connexion, validation, sondage) */
  if(!store.get(KEY)){let calm=0;const t=setInterval(()=>{if(store.get(KEY))return clearInterval(t);
    const busy=!D.length||(!authReady&&performance.now()<9000)||document.hidden||document.body.classList.contains('pollmode')||$('vS').hidden||$('mailA')||[...document.querySelectorAll('.dlg')].some(x=>!x.hidden);
    calm=busy?0:calm+1;if(calm>=3){clearInterval(t);openGuide()}},500)}
})();
