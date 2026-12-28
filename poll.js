/* Sondage entre potes : un lien à partager, chacun vote sans compte pour les dates et les destinations */
const pid=()=>{const a=new Uint8Array(18);crypto.getRandomValues(a);return [...a].map(x=>x.toString(16).padStart(2,'0')).join('')};
const cleanPoll=p=>{const c=cleanData(p);c.places=(c.places||[]).map(x=>({...x,h:okHash(x.h)?x.h:'#recherche'}));return c};
const pollUrl=id=>location.origin+location.pathname+'#p-'+id;
const waitFb=async()=>{for(let i=0;i<60&&!fb;i++)await new Promise(r=>setTimeout(r,250));return fb};
let pollUnsub=null,draft=null,renderedFor=null;
const SKICC={CH:'Suisse',AT:'Autriche',IT:'Italie',AD:'Andorre',ES:'Espagne',DE:'Allemagne',NO:'Norvège',SE:'Suède',FI:'Finlande',JP:'Japon',CA:'Canada',US:'États-Unis'};
const plabel=n=>{const r=SKI.find(x=>x.n===n);return r&&r.cc!=='FR'?`${n} (${SKICC[r.cc]||r.cc})`:n};
/* sondages réservés au compte de Gaëtan (empreinte de l'email, pas l'email lui-même) */
const ADMIN_H='88729811c099f57629e3801df394f344ad10dd22d4cfe7302b69fa87b6c0afea';let adminFor=null,isAdmin=false;
async function checkAdmin(){const em=user&&user.email?user.email.toLowerCase():'';if(adminFor===em)return isAdmin;adminFor=em;
  if(!em){isAdmin=false}else{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(em));isAdmin=[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')===ADMIN_H}
  $('pollBtn').hidden=!isAdmin;$('myPolls').hidden=!isAdmin;return isAdmin}
setInterval(()=>{const h=location.hash;if(h.startsWith('#p-')&&renderedFor!==null&&renderedFor!==(user?user.uid:'')){document.body.classList.toggle('pollmode',!user);renderPoll(h.slice(3))}},1500);

/* ---------- création (pour vous, connecté) ---------- */
function newDraft(){const n=Math.max(1,days(S.dep,S.ret));const ski=S.tags.includes('ski');return {kind:ski?'ski':'autre',title:ski?'Ski':'Voyage',dates:[{dep:S.dep,ret:S.ret},{dep:addDays(S.dep,7),ret:addDays(S.ret,7)}],places:[]}}
async function renderPollNew(){
  const el=$('pBody');
  if(fb&&!authReady){el.innerHTML='<p class="mut">Chargement…</p>';setTimeout(renderPollNew,400);return}
  if(user&&!await checkAdmin()){el.innerHTML='<div class="empty">Les sondages sont réservés au compte de Gaëtan.</div>';return}
  if(fb&&!user){el.innerHTML=`<div class="empty">Connectez-vous pour créer un sondage. Vos amis, eux, voteront sans compte. <button class="btn pri" onclick="document.getElementById('login').hidden=false">Se connecter</button></div>`;return}
  draft=draft||newDraft();
  el.innerHTML=`<div class="box"><h2>Nouveau sondage</h2>
   <div class="chips" id="pK" style="margin-bottom:12px"><button type="button" class="chip" data-k="ski" aria-pressed="${draft.kind==='ski'}">⛷ Ski</button><button type="button" class="chip" data-k="autre" aria-pressed="${draft.kind!=='ski'}">✈ Autre voyage</button></div>
   <label class="f">Titre<input id="pT" value="${esc(draft.title)}"></label>
   <h3 class="ckg">Dates proposées</h3><div id="pDates"></div><button type="button" class="btn sm" id="pAddD">+ Ajouter des dates</button>
   <h3 class="ckg">Destinations proposées</h3><p class="pn" id="pCnt"></p><div id="pList"></div><div class="chips" id="pPl" style="margin-top:10px"></div>
   <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><input id="pIn" placeholder="Ajouter une station ou une ville (ex. Tignes)" style="flex:1;min-width:200px"><button type="button" class="btn sm" id="pAddP">Ajouter</button></div>
   <div class="lk" style="margin-top:10px"><a href="#" id="pSki">Cocher les 10 stations ouvertes les moins chères</a><a href="#" id="pFav">Ajouter mes favoris</a></div>
   <button class="btn pri" id="pCreate" style="width:100%;margin-top:16px">Créer le sondage et obtenir le lien</button></div>
   <div class="box" style="margin-top:18px"><h2>Mes sondages</h2><div id="pMine"><p class="mut">Chargement…</p></div></div>`;
  const drawD=()=>{$('pDates').innerHTML=draft.dates.map((d,i)=>`<div class="pd"><input type="date" value="${d.dep}" data-i="${i}" data-k="dep" aria-label="Départ"><span>→</span><input type="date" value="${d.ret}" data-i="${i}" data-k="ret" aria-label="Retour"><button type="button" class="x" data-rm="${i}" aria-label="Retirer ces dates">×</button></div>`).join('')};
  const LIST=()=>draft.kind==='ski'?SKI.map(r=>({n:r.n,h:'#q-'+E(r.n.split(' (')[0])+'~'+r.cc,g:cName(r.cc),r})):D.map(d=>({n:d.n,h:'#d-'+d.id,g:['FR','MQ','GP','RE'].includes(d.cc)?'France':d.k.includes('monde')?'Hors Europe':'Europe',d}));
  const drawList=()=>{const d0=draft.dates[0]||S,L=LIST(),groups=[...new Set(L.map(x=>x.g))];
    $('pList').innerHTML=groups.map(g=>{const items=L.filter(x=>x.g===g);return `<details class="pgrp" ${groups.length<=4||items.some(x=>draft.places.some(p=>p.n===x.n))?'open':''}><summary><b>${esc(g)}</b> <small>${items.filter(x=>draft.places.some(p=>p.n===x.n)).length}/${items.length}</small> <button type="button" class="lnk" data-all="${esc(g)}">tout cocher</button></summary><ul class="chk">${items.map(x=>{const on=draft.places.some(p=>p.n===x.n);let info='';
      if(x.r){const e=skiEst(x.r,Object.assign({},S,{dep:d0.dep,ret:d0.ret,pax:Math.max(3,S.pax),tr:'car',skiRent:false}));info=e.open?`⛷ ouvert · ${x.r.km} km · ≈ ${eur(e.tot/Math.max(3,S.pax))}/pers.`:'⛔ pistes fermées aux premières dates'}
      else if(x.d){info=esc(x.d.c)}
      return `<li class="${on?'':'done'}"><input type="checkbox" data-pl="${esc(x.n)}" ${on?'checked':''} aria-label="${esc(x.n)}"><span>${esc(x.n)}<br><small class="mut">${info}</small></span></li>`}).join('')}</ul></details>`}).join('');
    $('pCnt').textContent=`${draft.places.length} destination${draft.places.length>1?'s':''} cochée${draft.places.length>1?'s':''}${draft.kind==='ski'?' · prix estimés pour '+Math.max(3,S.pax)+' personnes en voiture, sans location de matériel':''}`};
  const drawP=()=>{const L=LIST();const extra=draft.places.map((p,i)=>({p,i})).filter(x=>!L.some(l=>l.n===x.p.n));
    $('pPl').innerHTML=extra.map(({p,i})=>`<span class="chip" aria-pressed="true">${esc(p.n)} <button type="button" data-rp="${i}" aria-label="Retirer ${esc(p.n)}" style="background:none;border:0;color:inherit;cursor:pointer;font-size:16px">×</button></span>`).join('');drawList()};
  drawD();drawP();
  const addP=(n,h)=>{n=String(n).trim();if(!n||draft.places.some(p=>norm(p.n)===norm(n))||draft.places.length>=45)return;if(!h){const r=SKI.find(x=>norm(x.n).startsWith(norm(n)));const d=D.find(x=>norm(x.n)===norm(n));h=d?'#d-'+d.id:r?'#q-'+E(r.n.split(' (')[0])+'~'+r.cc:'#q-'+E(n)}draft.places.push({n:r0(n),h});drawP()};
  const r0=n=>{const r=SKI.find(x=>norm(x.n).startsWith(norm(n)));return r?r.n:n};
  attachSug($('pIn'),async v=>{const nv=norm(v);return [...SKI.filter(r=>norm(r.n).includes(nv)).map(r=>({label:r.n,sub:'Station de ski · '+cName(r.cc)})),...D.filter(d=>norm(d.n).includes(nv)).map(d=>({label:d.n,sub:'Fiche complète · '+d.c}))].slice(0,8)},x=>{addP(x.label);$('pIn').value=''});
  $('pAddP').onclick=()=>{addP($('pIn').value);$('pIn').value=''};
  $('pIn').onkeydown=e=>{if(e.key==='Enter'&&$('pIn').value.trim()){e.preventDefault();addP($('pIn').value);$('pIn').value=''}};
  $('pT').oninput=e=>draft.title=e.target.value;
  $('pK').onclick=e=>{const b=e.target.closest('[data-k]');if(!b||b.dataset.k===draft.kind)return;const auto=/^(Ski|Voyage|Ski entre potes|Vacances entre potes)$/.test(draft.title);draft.kind=b.dataset.k;draft.places=[];if(auto)draft.title=draft.kind==='ski'?'Ski':'Voyage';renderPollNew()};
  $('pList').onchange=e=>{const n=e.target.dataset.pl;if(!n)return;const x=LIST().find(l=>l.n===n);if(e.target.checked){if(!draft.places.some(p=>p.n===n)&&draft.places.length<45)draft.places.push({n,h:x.h})}else draft.places=draft.places.filter(p=>p.n!==n);drawP()};
  $('pList').onclick=e=>{const b=e.target.closest('[data-all]');if(!b)return;e.preventDefault();const items=LIST().filter(l=>l.g===b.dataset.all);const all=items.every(x=>draft.places.some(p=>p.n===x.n));items.forEach(x=>{const has=draft.places.some(p=>p.n===x.n);if(all&&has)draft.places=draft.places.filter(p=>p.n!==x.n);else if(!all&&!has)draft.places.push({n:x.n,h:x.h})});drawP()};
  $('pDates').oninput=e=>{const i=e.target.dataset.i;if(i!==undefined){draft.dates[i][e.target.dataset.k]=e.target.value;if(+i===0)drawList()}};
  $('pDates').onclick=e=>{const b=e.target.closest('[data-rm]');if(b){draft.dates.splice(+b.dataset.rm,1);drawD()}};
  $('pPl').onclick=e=>{const b=e.target.closest('[data-rp]');if(b){draft.places.splice(+b.dataset.rp,1);drawP()}};
  $('pAddD').onclick=()=>{const l=draft.dates[draft.dates.length-1]||{dep:S.dep,ret:S.ret};if(draft.dates.length<12){draft.dates.push({dep:addDays(l.dep,7),ret:addDays(l.ret,7)});drawD()}};
  $('pSki').onclick=e=>{e.preventDefault();const d0=draft.dates[0]||S;SKI.filter(r=>skiOpen(r,d0.dep,d0.ret)&&SKI_EU.includes(r.cc)).map(r=>({r,e:skiEst(r,Object.assign({},S,{dep:d0.dep,ret:d0.ret,pax:Math.max(3,S.pax)}))})).sort((a,b)=>a.e.tot-b.e.tot).slice(0,10).forEach(x=>addP(x.r.n,'#q-'+E(x.r.n.split(' (')[0])+'~'+x.r.cc))};
  $('pFav').onclick=e=>{e.preventDefault();Object.values(FAVS).forEach(f=>addP(f.n,f.h))};
  $('pCreate').onclick=async()=>{
    const dates=draft.dates.filter(d=>d.dep&&d.ret&&d.ret>d.dep);if(!dates.length||!draft.places.length){alertBox('Ajoutez au moins une date et une destination.');return}
    const id=pid(),doc={exp:new Date(Date.now()+183*864e5),kind:draft.kind||'autre',title:(draft.title||'Sondage').slice(0,80),dates,places:draft.places,owner:user?user.uid:'',t:Date.now()};
    try{await fb.fs.setDoc(fb.fs.doc(fb.db,'polls',id),doc);draft=null;location.hash='#p-'+id}catch(e){alertBox('Création impossible pour le moment.')}
  };
  try{await waitFb();const q=fb.fs.query(fb.fs.collection(fb.db,'polls'),fb.fs.where('owner','==',user.uid));const snap=await fb.fs.getDocs(q);const L=[];snap.forEach(d=>L.push(Object.assign({id:d.id},cleanPoll(d.data()))));L.sort((a,b)=>b.t-a.t);
    $('pMine').innerHTML=L.length?`<ul class="vl">${L.map(p=>`<li><a href="#p-${p.id}"><b>${esc(p.title)}</b></a><small>${p.dates.length} dates · ${p.places.length} destinations · créé le ${new Date(p.t).toLocaleDateString('fr-FR')}</small></li>`).join('')}</ul>`:'<p class="pn">Aucun sondage pour l\'instant.</p>'}catch(e){$('pMine').innerHTML='<p class="pn">Liste indisponible.</p>'}
}
function alertBox(t){let b=$('pMsg');if(!b){b=document.createElement('div');b.id='pMsg';b.className='warn';$('pBody').prepend(b)}b.textContent=t}

/* ---------- page de vote (publique, sans compte) ---------- */
async function renderPoll(id){
  const el=$('pBody');el.innerHTML='<p class="mut">Chargement du sondage…</p>';if(pollUnsub){pollUnsub();pollUnsub=null}
  if(!await waitFb()){el.innerHTML='<div class="empty">Sondage indisponible pour le moment.</div>';return}
  try{if(fb.auth.authStateReady)await fb.auth.authStateReady();for(let i=0;i<40&&!authReady;i++)await new Promise(r=>setTimeout(r,100))}catch(e){}
  if(!fb.auth.currentUser){try{await fb.au.signInAnonymously(fb.auth);for(let i=0;i<20&&!window.anonUser;i++)await new Promise(r=>setTimeout(r,150))}catch(e){el.innerHTML=`<div class="empty">Connexion au sondage impossible pour le moment.<br><small class="mut">Code : ${esc((e&&e.code)||String(e))}</small><br><button class="btn pri" style="margin-top:12px" onclick="location.reload()">Réessayer</button></div>`;return}}
  const myUid=user?user.uid:window.anonUser&&window.anonUser.uid;
  let P,err='';
  for(let k=0;k<3&&!P;k++){try{if(fb.auth.currentUser)await fb.auth.currentUser.getIdToken(k>0);const d=await fb.fs.getDoc(fb.fs.doc(fb.db,'polls',id));if(!d.exists()){err='introuvable';break}P=cleanPoll(d.data())}catch(e){err=(e&&e.code)||String(e);await new Promise(r=>setTimeout(r,800))}}
  if(!P){el.innerHTML=`<div class="empty">${err==='introuvable'?'Ce sondage est introuvable : le lien est peut-être incomplet ou le sondage a été supprimé.':'Le sondage n\'a pas pu s\'ouvrir.'}<br><small class="mut">Code : ${esc(err)} · lien : …${esc(id.slice(-6))} (${id.length} car.)</small><br><button class="btn pri" style="margin-top:12px" onclick="location.reload()">Réessayer</button></div>`;return}
  $('pollH').textContent=String(P.title).replace(/ entre potes$/i,'');$('pollS').textContent='';
  const owner=!!(user&&P.owner&&user.uid===P.owner);renderedFor=user?user.uid:'';
  let me=store.get('poll:'+id,null);if(me&&me.vid!==myUid)me=null;
  if(!me&&myUid){try{const s=await fb.fs.getDoc(fb.fs.doc(fb.db,'polls',id,'votes',myUid));if(s.exists())me=Object.assign({vid:myUid},s.data())}catch(e){}}
  el.innerHTML=(owner?'':`<div class="box"><h2>Votre vote</h2>
    <label class="f">Votre prénom<input id="vN" maxlength="40" value="${esc(me?me.name:'')}" placeholder="Ex. Thomas"></label>
    <h3 class="ckg">Les dates où vous êtes libre</h3><ul class="chk">${P.dates.map((d,i)=>`<li><input type="checkbox" data-d="${i}" ${me&&me.dates.includes(i)?'checked':''} aria-label="Du ${fmt(d.dep)} au ${fmt(d.ret)}"><span>Du ${fmt(d.dep)} au ${fmt(d.ret)} <small class="mut">(${days(d.dep,d.ret)} nuits)</small></span></li>`).join('')}</ul>
    <h3 class="ckg">Les destinations qui vous tentent</h3><ul class="chk">${P.places.map((p,i)=>`<li><input type="checkbox" data-p="${i}" ${me&&me.places.includes(i)?'checked':''} aria-label="${esc(p.n)}"><span>${esc(plabel(p.n))}</span>${user?`<a class="btn sm" href="${esc(p.h)}" target="_blank" rel="noopener">Voir</a>`:''}</li>`).join('')}</ul>
    <label class="f" style="margin-top:10px">Un commentaire (facultatif)<input id="vCom" maxlength="300" value="${esc(me&&me.comment||'')}"></label>
    <button class="btn pri" id="vGo" style="width:100%;margin-top:14px">${me?'Mettre à jour mon vote':'Envoyer mon vote'}</button><p class="pn" id="vOk" style="margin-top:8px"></p></div>`)+`
${owner?`<div class="box"><h2>Résultats</h2><div id="vRes"><p class="mut">Chargement…</p></div></div>
    <div class="box" style="margin-top:18px"><h2>Partager le sondage</h2><p class="pn">Envoyez ce lien à vos amis (WhatsApp, SMS…). Ils votent sans compte.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><input readonly value="${esc(pollUrl(id))}" id="vUrl" style="flex:1;min-width:200px"><button class="btn sm" id="vCopy">Copier</button>${navigator.share?'<button class="btn sm pri" id="vShare">Partager</button>':''}</div></div>`:''}`;
  if(!owner)document.title=String(P.title).replace(/ entre potes$/i,'');
  if($('vCopy'))$('vCopy').onclick=async()=>{try{await navigator.clipboard.writeText(pollUrl(id));$('vCopy').textContent='Copié ✓'}catch(e){$('vUrl').select()}};
  if($('vShare'))$('vShare').onclick=()=>navigator.share({title:P.title,text:`Vote pour nos dates et destinations : ${P.title}`,url:pollUrl(id)}).catch(()=>{});
  if($('vGo'))$('vGo').onclick=async()=>{$('vGo').disabled=true;try{await sendVote()}finally{$('vGo').disabled=false}};
  const sendVote=async()=>{
    const name=$('vN').value.trim();if(!name){$('vOk').textContent='Indiquez votre prénom.';$('vN').focus();return}
    const v={name:name.slice(0,40),dates:[...el.querySelectorAll('[data-d]:checked')].map(x=>+x.dataset.d),places:[...el.querySelectorAll('[data-p]:checked')].map(x=>+x.dataset.p),comment:$('vCom').value.trim().slice(0,300),t:Date.now()};
    const vid=myUid;
    $('vOk').textContent='Envoi…';
    try{await Promise.race([fb.fs.setDoc(fb.fs.doc(fb.db,'polls',id,'votes',vid),v),new Promise((_,ko)=>setTimeout(()=>ko({code:'délai dépassé'}),15000))]);store.set('poll:'+id,Object.assign({vid},v));me&&(me.vid=vid);$('vOk').textContent='Merci, vote enregistré ✓ Vous pouvez le modifier à tout moment depuis cet appareil.';$('vGo').textContent='Mettre à jour mon vote'}
    catch(e){$('vOk').textContent='Envoi impossible ('+((e&&e.code)||'erreur')+'), réessayez.'}
  };
  if(owner)pollUnsub=fb.fs.onSnapshot(fb.fs.collection(fb.db,'polls',id,'votes'),snap=>{const V=[];snap.forEach(d=>V.push(cleanData(d.data())));pollResults(P,V)},()=>{$('vRes').innerHTML='<p class="pn">Résultats indisponibles.</p>'});
}
function pollResults(P,V){
  const el=$('vRes');if(!el)return;if(!V.length){el.innerHTML='<p class="pn">Personne n\'a encore voté. Soyez le premier !</p>';return}
  const cnt=(k,i)=>V.filter(v=>(v[k]||[]).includes(i));
  const D2=P.dates.map((d,i)=>({d,i,who:cnt('dates',i)})).sort((a,b)=>b.who.length-a.who.length);
  const P2=P.places.map((p,i)=>({p,i,who:cnt('places',i)})).sort((a,b)=>b.who.length-a.who.length);
  const best=D2[0],pax=Math.max(2,best.who.length||V.length);
  const price=p=>{const r=SKI.find(x=>norm(x.n)===norm(p.n));if(!r)return '';const e=skiEst(r,Object.assign({},S,{dep:best.d.dep,ret:best.d.ret,pax,tr:'car',skiRent:false}));return e.open?` · ≈ ${eur(e.tot/pax)} / pers.`:' · pistes fermées à ces dates'};
  const bar=(n)=>`<i class="pb"><b style="width:${V.length?n/V.length*100:0}%"></b></i>`;
  el.innerHTML=`<p class="pn">${V.length} participant${V.length>1?'s':''} : ${V.map(v=>esc(v.name)).join(', ')}</p>
  ${best.who.length?`<div class="tip">⭐ <b>Ce qui arrange le plus de monde :</b> du ${fmt(best.d.dep)} au ${fmt(best.d.ret)} (${best.who.length}/${V.length})${P2[0].who.length?`, à ${esc(plabel(P2[0].p.n))} (${P2[0].who.length}/${V.length})`:''}.</div>`:''}
  <h3 class="ckg">Dates</h3><ul class="pr">${D2.map(x=>`<li><span>Du ${fmt(x.d.dep)} au ${fmt(x.d.ret)}</span><b>${x.who.length}/${V.length}</b>${bar(x.who.length)}<small>${x.who.map(v=>esc(v.name)).join(', ')||'—'}</small></li>`).join('')}</ul>
  <h3 class="ckg">Destinations</h3><ul class="pr">${P2.map(x=>`<li><span>${user?`<a href="${esc(x.p.h)}" target="_blank" rel="noopener">${esc(plabel(x.p.n))}</a>`:esc(plabel(x.p.n))}</span><b>${x.who.length}/${V.length}</b>${bar(x.who.length)}<small>${x.who.map(v=>esc(v.name)).join(', ')||'—'}${price(x.p)}</small></li>`).join('')}</ul>
  ${V.some(v=>v.comment)?`<h3 class="ckg">Commentaires</h3><ul class="vl">${V.filter(v=>v.comment).map(v=>`<li><b>${esc(v.name)}</b><small>${esc(v.comment)}</small></li>`).join('')}</ul>`:''}
  <p class="pn" style="margin-top:10px">Prix ski estimés pour ${pax} personnes en voiture depuis ${esc(origin(S).n)}, sans location de matériel, aux dates les plus votées.</p>`;
}

/* ---------- navigation ---------- */
{const _r=route;route=function(keep){
  const h=location.hash.slice(1);
  // un ami arrivé par un lien de sondage ne peut voir que ce sondage (pour cet onglet)
  if(user)sessionStorage.removeItem('pollOnly');else if(h.startsWith('p-'))sessionStorage.setItem('pollOnly',h.slice(2));
  const po=!user&&sessionStorage.getItem('pollOnly');
  if(po&&!h.startsWith('p-')){location.replace('#p-'+po);return}
  document.body.classList.toggle('pollmode',!!(h.startsWith('p-')&&!user));
  if(h==='sondage'||h.startsWith('p-')){for(const x of ['vS','vD','vR','vT','vQ','vC','vF','vX','vP'])$(x).hidden=x!=='vP';
    ['navS','navR','navF'].forEach(n=>$(n).removeAttribute('aria-current'));
    if(h==='sondage'){$('pollH').textContent='Sondage entre potes';$('pollS').textContent='Proposez des dates et des destinations, envoyez le lien : chacun vote sans compte et vous voyez ce qui arrange tout le monde.';renderPollNew()}
    else renderPoll(h.slice(2));if(!keep)scrollTo(0,0);if($('cmpBar'))$('cmpBar').hidden=true;return}
  if(pollUnsub){pollUnsub();pollUnsub=null}$('vP').hidden=true;_r(keep)}}

/* ---------- « Mes sondages » dans Mes voyages (compte de Gaëtan seulement) ---------- */
async function renderMyPolls(){
  if(!await checkAdmin())return;const el=$('myPollsL');el.innerHTML='<p class="mut">Chargement…</p>';
  try{
    const snap=await fb.fs.getDocs(fb.fs.query(fb.fs.collection(fb.db,'polls'),fb.fs.where('owner','==',user.uid)));const L=[];snap.forEach(d=>L.push(Object.assign({id:d.id},cleanPoll(d.data()))));L.sort((a,b)=>b.t-a.t);
    if(!L.length){el.innerHTML='<div class="empty" style="padding:18px">Aucun sondage. Créez-en un avec « + Sondage entre potes ».</div>';return}
    const V=await Promise.all(L.map(async p=>{const s=await fb.fs.getDocs(fb.fs.collection(fb.db,'polls',p.id,'votes'));const v=[];s.forEach(d=>v.push(cleanData(d.data())));return v}));
    el.innerHTML=`<div class="grid">${L.map((p,i)=>{const v=V[i];const top=k=>{const arr=(k==='dates'?p.dates:p.places).map((x,j)=>({x,n:v.filter(w=>(w[k]||[]).includes(j)).length})).sort((a,b)=>b.n-a.n)[0];return arr&&arr.n?arr:null};
      const td=top('dates'),tp=top('places');const exp=p.exp&&p.exp.toDate?p.exp.toDate():null;
      return `<div class="card"><div class="hd"><div><h3>${esc(String(p.title).replace(/ entre potes$/i,''))}</h3><div class="c">Créé le ${new Date(p.t).toLocaleDateString('fr-FR')}${exp?` · expire le ${exp.toLocaleDateString('fr-FR')}`:''}</div></div><div class="price">${v.length}<small>vote${v.length>1?'s':''}</small></div></div>
      <p style="margin:6px 0">${v.length?`⭐ ${td?`Du ${fmt(td.x.dep)} au ${fmt(td.x.ret)} (${td.n}/${v.length})`:''}${tp?` · ${esc(plabel(tp.x.n))} (${tp.n}/${v.length})`:''}<br><small class="mut">${v.map(w=>esc(w.name)).join(', ')}</small>`:'<span class="mut">Personne n\'a encore voté.</span>'}</p>
      <div class="lk"><a href="#p-${p.id}">Voir les résultats</a><a href="#" data-copy="${p.id}">Copier le lien</a><a href="#" data-del="${p.id}" data-t="${esc(p.title)}" style="color:var(--coral)">Supprimer</a></div></div>`}).join('')}</div>`;
    el.onclick=async e=>{const c=e.target.closest('[data-copy]'),d=e.target.closest('[data-del]');if(!c&&!d)return;e.preventDefault();
      if(c){try{await navigator.clipboard.writeText(pollUrl(c.dataset.copy));c.textContent='Copié ✓'}catch(x){ask({h:'Lien du sondage',p:pollUrl(c.dataset.copy)})}return}
      $('dlgT').textContent=`Supprimer le sondage « ${d.dataset.t} » et tous ses votes ? Le lien ne marchera plus. C'est définitif.`;$('dlg').hidden=false;
      $('dlgY').onclick=async()=>{$('dlg').hidden=true;d.textContent='Suppression…';try{const id=d.dataset.del;const s=await fb.fs.getDocs(fb.fs.collection(fb.db,'polls',id,'votes'));await Promise.all(s.docs.map(x=>fb.fs.deleteDoc(x.ref)));await fb.fs.deleteDoc(fb.fs.doc(fb.db,'polls',id));myPollsAt=Date.now();renderMyPolls()}catch(x){d.textContent='Échec, réessayez'}}};
  }catch(e){el.innerHTML='<p class="pn">Sondages indisponibles pour le moment.</p>'}
}
let myPollsAt=0;{const _rr=renderReserved;renderReserved=function(){_rr();checkAdmin().then(a=>{if(a&&!$('vR').hidden&&Date.now()-myPollsAt>15000){myPollsAt=Date.now();renderMyPolls()}})}}
addEventListener('hashchange',()=>{if(location.hash==='#reserve')myPollsAt=0});
