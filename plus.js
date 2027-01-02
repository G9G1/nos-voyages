/* Favoris partagés, comparateur, checklist par pays, carte du voyage, prévisions réelles, bons plans, appli hors ligne */

/* ---------- favoris (partagés avec les proches invités, via Firebase) ---------- */
let FAVS=store.get('favs',{});
const favKey=h=>String(h).replace(/^#/,'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'_').slice(0,80);
const myId=()=>user?user.uid:'moi';
let favUnsub=null;
function favListen(){
  if(!fb||!user){if(favUnsub){favUnsub();favUnsub=null}return}
  if(favUnsub)return;
  // mes favoris + ceux des personnes qui me partagent les leurs
  favUnsub=fb.fs.onSnapshot(fb.fs.query(fb.fs.collection(fb.db,'favs'),fb.fs.where('viewers','array-contains',user.uid)),q=>{
    const hid=store.get('hidden',[]);FAVS={};
    q.forEach(d=>{if(d.id!==user.uid&&hid.includes(d.id))return;const it=d.data().items||{};for(const k in it){const x=cleanData(it[k]);if(!x||!okHash(x.h)||!x.by||!Object.keys(x.by).length)continue;const cur=FAVS[k]||{n:x.n,h:x.h,s:x.s||'',by:{}};Object.assign(cur.by,x.by);FAVS[k]=cur}});
    store.set('favs',FAVS);favRefresh()},()=>{});
}
function favToggle(href,name,sub){
  const k=favKey(href),me=myId(),it=FAVS[k]||{n:name,h:href,s:sub||'',by:{}},on=!!(it.by&&it.by[me]);
  it.by=it.by||{};if(on)delete it.by[me];else it.by[me]=Date.now();it.n=name||it.n;it.h=href;if(sub)it.s=sub;FAVS[k]=it;
  if(!Object.keys(it.by).length)delete FAVS[k];
  store.set('favs',FAVS);favRefresh();
  if(fb&&user){const ref=fb.fs.doc(fb.db,'favs',user.uid);
    if(on)fb.fs.updateDoc(ref,{[`items.${k}`]:fb.fs.deleteField()}).catch(()=>{});
    else fb.fs.setDoc(ref,{items:{[k]:{n:it.n,h:href,s:it.s||'',by:{[me]:Date.now()}}}},{merge:true}).catch(()=>setSync('Échec de l\'enregistrement du favori.'))}
}
const favState=href=>{const it=FAVS[favKey(href)];if(!it||!it.by)return {me:false,n:0};const ids=Object.keys(it.by);return {me:ids.includes(myId()),n:ids.length,other:ids.some(i=>i!==myId())}};
function heartHTML(href,name,sub,big){const st=favState(href);
  return `<button type="button" class="heart${st.me?' on':''}${big?' big':''}" data-fav="${esc(href)}" data-n="${esc(name)}" data-s="${esc(sub||'')}" aria-pressed="${st.me}" title="${st.other?'Aimé aussi par une personne qui partage avec vous':'Ajouter aux favoris'}">${st.me?'♥':'♡'}${st.other?'<small>+1</small>':''}</button>`}
function favRefresh(){
  document.querySelectorAll('[data-fav]').forEach(b=>{const st=favState(b.dataset.fav);b.classList.toggle('on',st.me);b.setAttribute('aria-pressed',st.me);b.innerHTML=(st.me?'♥':'♡')+(st.other?'<small>+1</small>':'')});
  const n=Object.keys(FAVS).length;if($('nF'))$('nF').textContent=n;
  if(!$('vF').hidden)renderFavs();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-fav]');if(!b)return;e.preventDefault();e.stopPropagation();favToggle(b.dataset.fav,b.dataset.n,b.dataset.s)},true);

/* ---------- comparateur ---------- */
let CMP=store.get('cmp',[]);
function cmpToggle(href,name){const i=CMP.findIndex(x=>x.h===href);if(i>=0)CMP.splice(i,1);else{if(CMP.length>=3)CMP.shift();CMP.push({h:href,n:name})}store.set('cmp',CMP);cmpBar();document.querySelectorAll('[data-cmp]').forEach(b=>b.classList.toggle('on',CMP.some(x=>x.h===b.dataset.cmp)))}
function cmpBar(){
  let b=$('cmpBar');if(!b){b=document.createElement('div');b.id='cmpBar';document.body.appendChild(b)}
  b.hidden=!CMP.length||location.hash==='#compare';
  b.innerHTML=`<span>${CMP.map(x=>esc(x.n)).join(' · ')}</span><a class="btn pri sm" href="#compare">Comparer (${CMP.length})</a><button type="button" class="btn sm" id="cmpClr">Vider</button>`;
  $('cmpClr').onclick=()=>{CMP=[];store.set('cmp',CMP);cmpBar();document.querySelectorAll('[data-cmp]').forEach(b=>b.classList.remove('on'))};
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cmp]');if(!b)return;e.preventDefault();e.stopPropagation();cmpToggle(b.dataset.cmp,b.dataset.n)},true);
const cmpBtn=(href,name)=>`<button type="button" class="cmpb${CMP.some(x=>x.h===href)?' on':''}" data-cmp="${esc(href)}" data-n="${esc(name)}" title="Comparer">⇄</button>`;

/* boutons sur les cartes de résultats et en haut des fiches */
function decorateCards(){
  document.querySelectorAll('#res a.card').forEach(a=>{if(a.querySelector('.cact'))return;const h=a.getAttribute('href'),n=a.querySelector('h3').textContent,s=(a.querySelector('.c')||{}).textContent||'';
    a.insertAdjacentHTML('afterbegin',`<div class="cact">${heartHTML(h,n,s)}${cmpBtn(h,n)}</div>`)});
}
function heroButtons(id,nameEl,subEl){
  const el=$(id);if(!el)return;const h=location.hash,n=$(nameEl).textContent,s=$(subEl).textContent;
  el.innerHTML=`${heartHTML(h,n,s,true)}<button type="button" class="hbtn${CMP.some(x=>x.h===h)?' on':''}" data-cmp="${esc(h)}" data-n="${esc(n)}" title="Ajouter au comparateur de destinations (prix, météo, durée de vol côte à côte)">⇄ Comparer</button>`;
}
{const _rr=renderResults;renderResults=function(){_rr();decorateCards()}}
{const _rd=renderDest;renderDest=function(id){_rd(id);heroButtons('dFav','dN','dC')}}
{const _rq=renderQuery;renderQuery=async function(q){const p=_rq(q);heroButtons('qFav','qN','qC');await p;heroButtons('qFav','qN','qC')}}

/* ---------- estimation générique d'une destination (fiche, station de ski ou ville) ---------- */
async function quickInfo(href,s){
  const h=href.replace(/^#/,'');
  if(h.startsWith('d-')){const d=D.find(x=>x.id===h.slice(2));if(!d)return null;const e=estFor(d,s);
    return {name:d.n,sub:d.c,tot:e.tot,season:e.season,label:`${seasonTxt[e.season]}${MO[e.m-1]}`,temp:e.temp,trip:e.land?`${s.tr==='train'?'Train':'Voiture'} ≈ ${hhm(e.land.h)}`:e.direct?'Vol direct':'Vol avec escale',acts:d.a.slice(0,5).map(a=>a[0]),city:d.city,cc:d.cc,best:d.best.map(m=>MO[m-1]).join(', '),d}}
  if(h.startsWith('q-')){const {q,cc,from}=parseQ(h);
    const g=await LIVE.geo(q,cc).catch(()=>null);
    {const w=from||findWritten(g?g.name:q,cc);if(w){const i=await quickInfo('#d-'+w.id,s);return from?i:Object.assign({},i,{name:g?g.name:q})}}
    if(!g)return {name:q,sub:'',tot:null};
    const r=skiNear(g.lat,g.lon,g.name);
    if(r){const e=skiEst(r,s);return {name:g.name,sub:g.country,tot:e.tot,season:e.open?'best':'off',label:e.open?'Pistes ouvertes':e.P.label,trip:e.how,acts:e.open?[`${r.km} km de pistes`,`Forfait ≈ ${r.pass} €/jour`,`Altitude ${r.alt} m`]:['Randonnée','VTT','Lacs'],g,ski:r}}
    const {tot,near}=roughEst(g,cc,s);
    return {name:g.name,sub:g.country,tot,label:'Estimation grossière',trip:near?'Train ou voiture':'Vol',acts:[],g}}
  return null;
}

/* ---------- page comparateur ---------- */
async function renderCompare(){
  const el=$('xBody');cmpBar();
  if(!CMP.length){el.innerHTML=`<div class="empty">Rien à comparer. Sur les résultats ou les fiches, cliquez sur ⇄ pour ajouter 2 ou 3 destinations.</div>`;return}
  el.innerHTML='<p class="mut">Calcul…</p>';
  const info=await Promise.all(CMP.map(x=>quickInfo(x.h,S).catch(()=>null)));
  const clim=await Promise.all(info.map(async i=>{try{const g=i&&(i.g||(i.city&&await LIVE.geo(i.city,i.cc)));return g?await LIVE.climate(g.lat,g.lon,S.dep,S.ret):null}catch(e){return null}}));
  const cols=CMP.map((x,i)=>({x,i:info[i],c:clim[i]}));
  const minT=Math.min(...cols.filter(c=>c.i&&c.i.tot).map(c=>c.i.tot));
  const row=(l,f)=>`<tr><th>${l}</th>${cols.map(c=>`<td>${c.i?f(c):'—'}</td>`).join('')}</tr>`;
  el.innerHTML=`<p class="pn">Pour vos dates : ${fmt(S.dep)} → ${fmt(S.ret)}, ${S.pax} voyageur${S.pax>1?'s':''}${S.bud?', budget '+eur(S.bud):''}.</p><div class="scroll"><table class="cmpt">
  <tr><th></th>${cols.map(c=>`<td><b><a href="${esc(c.x.h)}">${esc(c.i?c.i.name:c.x.n)}</a></b><br><small>${esc(c.i?c.i.sub:'')}</small><br><button type="button" class="x" data-cmp="${esc(c.x.h)}" data-n="${esc(c.x.n)}">Retirer</button></td>`).join('')}</tr>
  ${row('Prix estimé',c=>c.i.tot?`<b class="${c.i.tot===minT?'best':''}">≈ ${eur(c.i.tot)}</b><br><small>${eur(c.i.tot/S.pax)} / pers.${S.bud?c.i.tot<=S.bud?' · dans le budget ✓':' · hors budget':''}</small>`:'—')}
  ${row('Saison',c=>esc(c.i.label||'—'))}
  ${row('Météo à vos dates',c=>c.c&&c.c.win?`${Math.round(c.c.win.mx)} °C le jour, ${Math.round(c.c.win.mn)} °C la nuit<br><small>${c.c.win.rainDay<.1?'Pluie rare':'Pluie 1 jour sur '+Math.max(1,Math.round(1/c.c.win.rainDay))} · ${Math.round(c.c.win.sun)} h de soleil</small>`:'—')}
  ${row('Meilleure période',c=>c.c?esc(c.c.top.map(m=>MO[m]).join(', ')):esc(c.i.best||'—'))}
  ${row('Trajet',c=>esc(c.i.trip||'—'))}
  ${row('À faire',c=>c.i.acts&&c.i.acts.length?`<ul>${c.i.acts.map(a=>`<li>${esc(a)}</li>`).join('')}</ul>`:'<small>Voir la fiche</small>')}
  ${row('Favori',c=>heartHTML(c.x.h,c.i.name,c.i.sub))}
  </table></div>`;
}

/* ---------- page favoris + bons plans ---------- */
async function renderFavs(){
  const el=$('fBody');const items=Object.entries(FAVS).map(([k,v])=>Object.assign({k},v)).sort((a,b)=>Object.keys(b.by||{}).length-Object.keys(a.by||{}).length);
  if(fb&&!authReady){el.innerHTML='<p class="mut">Chargement…</p>';setTimeout(renderFavs,400);return}
  if(fb&&!user){el.innerHTML=`<div class="empty">Connectez-vous pour voir vos favoris. <button class="btn pri" onclick="document.getElementById('login').hidden=false">Se connecter</button></div>`;return}
  if(!items.length){el.innerHTML=`<div class="empty">Aucun favori pour l'instant. Cliquez sur ♡ sur une destination : elle apparaît ici.</div>`;$('fDeals').innerHTML='';return}
  const both=items.filter(i=>Object.keys(i.by||{}).length>1);
  const card=i=>{const ids=Object.keys(i.by||{});const me=ids.includes(myId()),ot=ids.some(x=>x!==myId());
    return `<a class="card" href="${esc(i.h)}"><div class="cact">${heartHTML(i.h,i.n,i.s)}${cmpBtn(i.h,i.n)}</div><div class="hd"><div><h3>${esc(i.n)}</h3><div class="c">${esc(i.s||'')}</div></div></div>
    <div class="badges">${me&&ot?'<span class="bd best">♥ Vous et un proche</span>':me?'<span class="bd">♥ Vous</span>':'<span class="bd lux">♥ Un proche</span>'}</div></a>`};
  el.innerHTML=(both.length?`<h2 class="fh">Vous les aimez à plusieurs</h2><div class="grid">${both.map(card).join('')}</div>`:'')+
    (items.length>both.length?`<h2 class="fh">${both.length?'Les autres coups de cœur':'Vos coups de cœur'}</h2><div class="grid">${items.filter(i=>!both.includes(i)).map(card).join('')}</div>`:'');
  renderDeals(items);
}
async function renderDeals(items){
  const el=$('fDeals');const n=Math.max(1,days(S.dep,S.ret));
  el.innerHTML=`<h2 class="fh">Bons plans</h2><p class="pn">Pour chacun de vos favoris, les semaines${S.bud?'':' les moins chères'} des 9 prochains mois ${S.bud?'où le':'pour ce'} voyage (${n} nuits, ${S.pax} voyageur${S.pax>1?'s':''})${S.bud?' passe sous votre budget de '+eur(S.bud):''}, en bonne saison. Estimations recalculées à chaque visite.</p><p class="mut">Recherche…</p>`;
  const start=addDays(todayStr(),14);const out=[];
  for(const it of items){
    const h=it.h.replace(/^#/,'');let r=null,d=null;
    if(h.startsWith('d-'))d=D.find(x=>x.id===h.slice(2));
    else if(h.startsWith('q-')){const {q,cc,from}=parseQ(h);const g=await LIVE.geo(q,cc).catch(()=>null);r=g&&skiNear(g.lat,g.lon,g.name)}
    if(!d&&!r){out.push({it,none:true});continue}
    const w=[];
    for(let i=0;i<40;i++){
      let dep=addDays(start,i*7);const wd=pd(dep).getDay();dep=addDays(dep,(6-wd+7)%7);
      const s=Object.assign({},S,{dep,ret:addDays(dep,n)});
      if(d){const e=est(d,s);if(e.fits&&e.season!=='off')w.push({dep,tot:e.tot,lab:seasonTxt[e.season]+MO[e.m-1]})}
      else{const e=skiEst(r,s);if(e.fits&&e.open)w.push({dep,tot:e.tot,lab:e.P.label})}
    }
    w.sort((a,b)=>a.tot-b.tot);out.push({it,w:w.slice(0,3),count:w.length});
  }
  el.innerHTML=el.innerHTML.replace('<p class="mut">Recherche…</p>','')+`<div class="deals">${out.map(o=>`<div class="box"><h3><a href="${esc(o.it.h)}">${esc(o.it.n)}</a></h3>${o.none?'<p class="pn">Pas d\'estimation fiable pour cette ville : ouvrez sa fiche pour comparer les dates.</p>':o.w.length?`<p class="pn">${o.count} semaine${o.count>1?'s':''} ${S.bud?'dans votre budget':'en bonne saison'}. Les moins chères :</p><ul class="dl2">${o.w.map(x=>`<li><button type="button" class="lnk" data-go="${esc(o.it.h)}" data-dep="${x.dep}"><b>${fmt(x.dep)} → ${fmt(addDays(x.dep,n))}</b></button> <span>≈ ${eur(x.tot)}</span><small>${esc(x.lab)}</small></li>`).join('')}</ul>`:'<p class="pn">Aucune semaine sous votre budget dans les 9 prochains mois. Augmentez le budget ou raccourcissez le séjour.</p>'}</div>`).join('')}</div>`;
  el.onclick=e=>{const b=e.target.closest('[data-go]');if(!b)return;S.dep=b.dataset.dep;S.ret=addDays(S.dep,n);store.set('search',S);syncForm();location.hash=b.dataset.go};
}

/* ---------- checklist avant départ selon le pays ---------- */
const EUR=['FR','BE','LU','DE','NL','AT','IT','ES','PT','IE','FI','GR','SI','SK','EE','LV','LT','MT','CY','HR','MC','AD','SM','ME','MQ','GP','RE'];
const UE=['FR','BE','LU','DE','NL','AT','IT','ES','PT','IE','FI','GR','SI','SK','EE','LV','LT','MT','CY','HR','DK','SE','PL','CZ','HU','RO','BG','MQ','GP','RE'];
const CNI_OK=[...UE,'CH','NO','IS','LI','MC','AD','SM','VA','ME','AL','BA','RS','MK','TR'];
const DOCV='décembre 2026';
const DOC={NI:'Passeport en parfait état valable au moins six mois après la date de sortie, sans visa pour un séjour touristique de 90 jours au plus (durée totale pour l\'espace CA-4 : Nicaragua, Guatemala, Honduras et Salvador), billet retour exigé ; formulaire préalable obligatoire à envoyer par courriel aux services migratoires environ sept jours avant le départ (modèle et adresse sur la page entrée/séjour de France Diplomatie) ; taxe d\'entrée de 10 US$ à payer en espèces à l\'arrivée (pas en euros) et taxe de sortie normalement incluse dans le billet d\'avion ; drones et cigarettes électroniques interdits, jumelles et matériel photo ou vidéo professionnel susceptibles d\'être saisis ; amende de 10 US$ pour tout aliment importé ; passeport ou pièce d\'identité à présenter à tout moment sur place.',PY:'Passeport valable pendant toute la durée du séjour ; pas de visa pour un séjour de moins de 90 jours, prolongation possible sur place auprès du service d\'immigration ; certificat de vaccination contre la fièvre jaune exigé si l\'on arrive du Brésil, de Bolivie, du Pérou ou du Venezuela (pas pour une simple escale depuis la France), vaccin fortement recommandé dans tous les cas, au moins 10 jours avant le départ dans un centre agréé ; par voie terrestre, par exemple depuis Foz do Iguaçu, cachets d\'entrée et de sortie obligatoires à la frontière, sous peine de forte amende ; saucissons, viandes, conserves et certains fruits et légumes interdits à l\'entrée ; hépatite A, typhoïde, hépatite B et rage selon le séjour, protection contre les moustiques (dengue, chikungunya) ; assurance couvrant frais médicaux et rapatriement indispensable',BB:'Passeport valable au moins six mois obligatoire (la carte d\'identité n\'est pas acceptée), avec billet de retour, adresse de séjour et preuve de moyens de subsistance ; pas de visa pour un séjour touristique de moins de trois mois ; formulaire d\'immigration et de douane en ligne obligatoire pour chaque voyageur, uniquement sur travelform.gov.bb, ouvert 72 h avant l\'arrivée et à envoyer au plus tard 24 h avant (reçu à présenter à l\'arrivée) ; taxe de départ normalement incluse dans le billet ; assurance couvrant les frais médicaux et le rapatriement vivement conseillée.',MN:'Passeport valable au moins six mois après l\'arrivée obligatoire (la carte d\'identité n\'est pas acceptée) ; pas de visa pour un séjour touristique de 30 jours au plus, exemption prolongée jusqu\'au 31 décembre 2028 par une résolution du gouvernement mongol du 16 décembre 2026 ; prolongation possible de 30 jours sur place, payante, auprès de l\'Agence mongole de l\'immigration, à demander au moins cinq jours ouvrés avant la fin du séjour autorisé ; visa obligatoire pour tout voyage non touristique (affaires, études, travail) ; passeport à porter sur soi en permanence ; assurance couvrant soins, hospitalisation et rapatriement indispensable ; permis de conduire international exigé en plus du permis français pour conduire.',CW:'Passeport en cours de validité pour toute la durée du séjour obligatoire (la carte d\'identité n\'est pas acceptée, Curaçao étant hors de l\'Union européenne et de l\'espace Schengen) ; pas de visa pour un séjour touristique de 90 jours au plus par séjour, et 180 jours au maximum par année civile ; carte d\'immigration numérique (DI card) obligatoire pour tous les voyageurs, y compris en transit, à remplir gratuitement et uniquement sur le site officiel dicardcuracao.com dans les sept jours précédant le départ et au plus tard 48 h avant l\'arrivée, puis à présenter à l\'arrivée sur téléphone ou imprimée ; billet retour ou de continuation et réservation d\'hébergement pouvant être demandés, ainsi qu\'une preuve de moyens suffisants ; une taxe d\'entrée de 75 US$ par visite est en projet mais n\'était pas encore votée début 2027 ; aucun vaccin obligatoire en venant de France (fièvre jaune exigée seulement en provenance d\'un pays à risque, y compris après plus de 12 h d\'escale), hépatite A recommandée, hépatite B et typhoïde selon les conditions de séjour, pas de paludisme et protection contre les moustiques conseillée ; assurance voyage couvrant les frais médicaux et le rapatriement vivement recommandée',CI:'Passeport valable plus de 6 mois ; visa biométrique obligatoire, à préparer avant le départ : pré-enrôlement en ligne sur le portail officiel SNEDAI (73 €, frais bancaires compris), puis photo et empreintes à l\'arrivée à l\'aéroport d\'Abidjan, pour un visa de 3 mois à entrées multiples (demande possible aussi au consulat général de Côte d\'Ivoire à Paris) ; vaccination contre la fièvre jaune obligatoire, carnet contrôlé à l\'arrivée (vaccin à faire au moins 10 jours avant le départ dans un centre agréé) ; paludisme présent : protection contre les moustiques et traitement préventif à voir avec un médecin ; dengue et chikungunya : pas d\'anti-inflammatoires en cas de fièvre ; selon le séjour, vaccins contre les hépatites A et B, la typhoïde, la méningite ACWY (surtout en saison sèche) et la rage ; eau en bouteille uniquement ; assurance couvrant frais médicaux et rapatriement indispensable, les soins se payant d\'avance ; devises à déclarer au-delà d\'un million de FCFA (environ 1 500 €).',GH:'Passeport valable au moins 6 mois après la date de retour ; visa obligatoire à obtenir avant le départ, aucun visa délivré à l\'arrivée : soit à l\'ambassade du Ghana à Paris, après un rendez-vous pris en ligne, soit par le e-visa à entrée unique lancé le 25 mai 2026 (260 US$ de frais plus les frais de paiement, délai visé de 96 heures sans garantie, entrée dans les 90 jours suivant sa délivrance) ; séjour de 60 jours au plus fixé à l\'arrivée, prolongeable jusqu\'à 3 mois auprès de l\'immigration à Accra ; la dispense de visa de mai 2026 ne concerne que les ressortissants africains ; certificat international de vaccination contre la fièvre jaune exigé à l\'entrée (vaccin dans un centre agréé au moins 10 jours avant le départ, valable à vie) ; vaccins universels à jour, hépatite A et typhoïde conseillées, hépatite B pour les séjours longs ou répétés, méningite ACWY pendant la saison sèche (environ novembre à juin) et pour le nord, rage en zone rurale, vaccin contre le choléra à envisager ; paludisme : protection contre les moustiques et traitement préventif à voir avec un médecin ; assurance couvrant les frais médicaux et le rapatriement indispensable',RW:'Passeport valable au moins 6 mois après la date d\'entrée ; pas de visa à demander à l\'avance pour les Français : un visa touristique gratuit de 30 jours, à entrée unique, est délivré à l\'arrivée, prolongeable sur place de 30 jours (50 US$) jusqu\'à 90 jours ; le visa touristique est-africain (100 US$, 90 jours, plusieurs entrées) couvre aussi le Kenya et l\'Ouganda ; fièvre jaune non exigée pour un départ de France, mais obligatoire si vous arrivez d\'un pays où elle sévit ; vaccins universels à jour, hépatite A, typhoïde et rage à voir selon le séjour ; paludisme présent dans tout le pays, surtout en basse altitude (Akagera, lac Kivu) : protection contre les moustiques et traitement préventif à discuter avec un médecin ; Ebola et Marburg dans la région : évitez tout contact avec des malades et la viande de brousse',BW:'Passeport valable au moins 6 mois après la date d\'entrée ; pas de visa pour les Français : autorisation d\'entrée gratuite délivrée à la frontière, 90 jours maximum par an ; mineurs : copie intégrale certifiée ou extrait plurilingue de l\'acte de naissance, plus une autorisation de l\'autre parent s\'ils voyagent avec un seul parent ; certificat de vaccination contre la fièvre jaune exigé seulement en provenance d\'un pays à risque ; vaccins universels à jour, hépatite A et typhoïde conseillées, rage selon le voyage ; paludisme dans le nord (Ngamiland, delta de l\'Okavango, Chobe, Boteti, Tutume), traitement préventif à voir avec un médecin, risque très faible à Gaborone ; assurance rapatriement indispensable',ZM:'Passeport valable au moins 6 mois après la date de départ, avec au moins deux pages vierges ; pas de visa à demander à l\'avance pour les Français : un visa gratuit est délivré à l\'arrivée depuis le 1er novembre 2022, pour 90 jours au plus par année civile, mais l\'agent n\'accorde souvent que 30 jours, à prolonger gratuitement au bureau de l\'immigration avant l\'échéance (dépassement puni d\'une amende de 18 000 ZMW avec détention) ; KAZA Univisa à 50 US$ (30 jours) pour passer au Zimbabwe et revenir, ou faire une excursion au Botswana par Kazungula, en vente aux aéroports de Lusaka et Livingstone et aux postes de Livingstone et Kazungula ; taxe d\'aéroport comprise dans le billet ; fièvre jaune exigée seulement si l\'on arrive d\'un pays à risque (vaccin au moins 6 jours avant l\'entrée) ; vaccins universels à jour, typhoïde et hépatites A et B conseillées, rage pour les séjours en brousse, vaccin contre le choléra recommandé ; paludisme, dengue et chikungunya : protection contre les moustiques et traitement préventif à voir avec un médecin ; ordonnance obligatoire pour les somnifères et les antidépresseurs',FJ:'Passeport valable au moins 6 mois après la fin du séjour ; pas de visa à demander à l\'avance : un visa touristique gratuit de 4 mois maximum est délivré à l\'arrivée, sur présentation d\'un billet retour et d\'un justificatif d\'hébergement ; fiche d\'arrivée papier à remplir dans l\'avion et déclaration de biosécurité des aliments ; aucun vaccin obligatoire (fièvre jaune seulement si l\'on vient d\'une zone d\'endémie), mise à jour du calendrier vaccinal, hépatite A et typhoïde recommandées, et protection stricte contre les moustiques face à la dengue, au chikungunya et au zika',ZW:'Passeport valable au moins 6 mois après la sortie du pays, avec au moins deux pages vierges ; visa obligatoire, 30 US$ en entrée simple ou 45 US$ en double entrée, à demander en ligne (e-visa, pré-enregistrement fortement conseillé) ou à l\'arrivée en dollars, le KAZA Univisa à 50 US$ couvrant aussi la Zambie ; vaccins universels à jour, hépatite A et typhoïde conseillées, fièvre jaune exigée seulement en provenance d\'un pays à risque ; paludisme toute l\'année à Victoria Falls, Hwange et dans la vallée du Zambèze (traitement préventif à voir avec un médecin), pas à Harare ni à Bulawayo',NA:'Passeport valable au moins 6 mois après la fin du séjour, avec au moins trois pages vierges ; visa obligatoire pour les Français depuis le 1er avril 2025 : 1 600 N$ (environ 80 €), valable 30 jours, à demander en ligne avant le départ sur le portail officiel du ministère de l\'Intérieur (rubrique « Visa on Arrival ») ou à l\'arrivée aux aéroports de Windhoek et Walvis Bay et à certains postes frontières (supplément annoncé de 400 N$ au guichet) ; certificat de vaccination contre la fièvre jaune exigé si l\'on arrive d\'un pays à risque ; vaccins à jour, hépatite A, typhoïde et rage selon le voyage, protection contre le paludisme dans le nord et le nord-est (Kavango, Zambèze, Owamboland), surtout en saison des pluies ; permis international ou traduction officielle en anglais du permis français pour conduire ; drone soumis à autorisation préalable',PR:'Passeport biométrique en cours de validité (six mois de validité conseillés) et autorisation électronique ESTA obligatoire, Porto Rico étant un territoire des États-Unis : environ 40 US$, à demander uniquement sur le site officiel au moins 72 h avant le départ, valable deux ans, pour un séjour touristique de 90 jours maximum ; aucun vaccin obligatoire, protection contre les moustiques recommandée en raison de la dengue et assurance couvrant soins et rapatriement fortement conseillée, les soins étant très chers et sans convention de sécurité sociale avec la France',SV:'Passeport valable au moins six mois après la date d\'entrée, sans visa pour un séjour touristique de moins de 90 jours (durée commune au Salvador, au Guatemala, au Honduras et au Nicaragua, la zone C4), aucun vaccin obligatoire sauf la fièvre jaune pour les voyageurs venant d\'une zone d\'endémie ; vaccins à jour, hépatites A et B, typhoïde et rage conseillées, protection contre les moustiques (dengue) et assurance couvrant soins et rapatriement fortement recommandées',AW:'Passeport en cours de validité obligatoire (la carte d\'identité ne suffit pas, Aruba étant hors de l\'espace Schengen), enregistrement en ligne obligatoire avant le départ sur TRIP Aruba, qui remplace l\'ED card à partir du 1er janvier 2027, avec paiement de la Sustainability Fee de 20 US$ par voyageur arrivant par avion (gratuite pour les moins de 8 ans, valable un an), aucun vaccin obligatoire, hépatite A et typhoïde conseillées selon les conditions de séjour et protection contre les moustiques recommandée en raison de la dengue ; la carte européenne d\'assurance maladie n\'est pas valable',NP:'Passeport valable au moins 6 mois à la date d\'entrée ; visa touristique obligatoire, à entrées multiples, délivré par l\'ambassade du Népal à Paris ou à l\'arrivée à l\'aéroport de Katmandou (photo d\'identité et paiement en espèces, dollars ou euros : 30 $ pour 15 jours, 50 $ pour 30 jours, 125 $ pour 90 jours), prolongeable sur place ; espèces à déclarer au-delà de 2 000 $ ; pour les treks dans les aires protégées, guide licencié et carte TIMS obligatoires via une agence agréée ; assurance recherche, évacuation et rapatriement vivement recommandée',MK:'Passeport valable au moins 6 mois après la date de retour ou carte nationale d\'identité en cours de validité (passeport recommandé pour éviter un refus à la frontière), sans visa pour un séjour touristique de moins de 3 mois ; tout étranger logé chez un particulier doit être déclaré à la police dans les 48 heures (les hôtels s\'en chargent) ; carte verte exigée pour un véhicule ; carte européenne d\'assurance maladie non valable, assurance soins et rapatriement fortement conseillée. Aucun vaccin exigé',MO:'Passeport valable au moins 3 mois après la fin du séjour, sans visa jusqu\'à 90 jours ; le passage par Hong Kong impose un contrôle d\'immigration à chaque frontière, à l\'aller comme au retour. Pour continuer vers la Chine continentale hors des conditions d\'exemption, visa chinois à obtenir avant le départ. Cigarettes électroniques interdites à l\'entrée comme à la sortie (amende). Aucun vaccin exigé, sauf fièvre jaune si l\'on arrive d\'un pays à risque',KG:'Passeport valable plus de 6 mois après la fin du séjour (sans visa jusqu\'à 30 jours, puis 30 jours d\'attente avant de revenir sans visa) ; au-delà, visa B sur evisa.e-gov.kg, enregistrement (ereg.e-gov.kg ou centre TSON) et enregistrement du téléphone obligatoires',LV:'Pays de l\'Union européenne et de l\'espace Schengen : une carte nationale d\'identité ou un passeport en cours de validité suffit, sans visa ni autorisation en ligne, pour un séjour de moins de trois mois ; les cartes d\'identité délivrées entre 2004 et 2013 restent acceptées après leur date d\'expiration, mais France Diplomatie recommande le passeport. Aucun vaccin exigé.',EC:'Passeport en parfait état valable plus de 6 mois après la date de sortie, sans visa pour un séjour touristique de 90 jours au plus sur 12 mois, avec billet de retour ou de continuation et assurance couvrant tous les frais médicaux obligatoire ; vaccin contre la fièvre jaune exigé si l\'on arrive d\'un pays d\'endémie, notamment après au moins 10 jours au Pérou, en Colombie, en Bolivie ou au Brésil. Pour les Galápagos : carte de contrôle de transit (20 US$) achetée à l\'aéroport de départ, déclaration de biosécurité en ligne, réservation d\'hébergement et droit d\'entrée du parc (200 US$) payé en espèces à l\'arrivée.',DZ:'Passeport valable au moins 6 mois, visa obligatoire : visa touristique à demander sur rendez-vous pris en ligne au consulat d\'Algérie de votre lieu de résidence (18 consulats en France, pas d\'e-visa), avec formulaire en double exemplaire, deux photos, justificatif de domicile, assurance rapatriement, réservation d\'hôtel pour tout le séjour (ou certificat d\'hébergement légalisé en mairie) et justificatifs de ressources ; environ 110 € pour moins de 90 jours, non remboursés en cas de refus, délai de 2 à 10 jours ouvrés (14 jours dans certains consulats), déposez trois à six semaines avant le départ. Le visa à l\'arrivée (30 jours au plus, payé à l\'aéroport) est réservé aux circuits organisés par une agence algérienne agréée passant par une wilaya du Sud comme Ghardaïa, Timimoun, Djanet ou Tamanrasset, avec une autorisation à QR code fournie par l\'agence. Déclaration obligatoire des devises dès 1 000 €.',GT:'Passeport valable 6 mois après la date de retour, sans visa jusqu\'à 90 jours (durée totale pour l\'espace CA-4 : Guatemala, Salvador, Honduras, Nicaragua) ; déclaration jurée du voyageur (DJRV) gratuite et obligatoire à l\'arrivée comme au départ, à remplir sur le portail de la SAT dans les 3 jours avant le vol (QR code)',BA:'Carte d\'identité ou passeport valable pendant tout le séjour (passeport valable 3 mois après le retour conseillé), sans visa jusqu\'à 90 jours ; les cartes d\'identité prolongées de 5 ans ne sont pas acceptées : prenez le passeport. Au-delà de 3 jours, enregistrement à la police dans les 48 h, fait par l\'hôtel (à faire soi-même en location privée ou en camping)',PA:'Passeport valable au moins 3 mois après l\'arrivée (6 mois fortement conseillés), sans visa jusqu\'à 90 jours ; billet retour ou de continuation et 500 US$ de ressources (ou carte bancaire) exigés, déclaration de douane en ligne à remplir dans les 3 jours avant l\'arrivée ; vérifiez bien le tampon d\'entrée',JM:'Passeport valable pendant toute la durée du séjour, sans visa jusqu\'à 30 jours ; formulaire d\'immigration et de douane C5 à remplir gratuitement en ligne avant le départ (méfiez-vous des sites payants)',AM:'Passeport valable pour toute la durée du séjour, sans visa jusqu\'à 180 jours ; assurance couvrant frais médicaux et rapatriement conseillée, et déclaration en douane à l\'entrée pour bijoux et devises',UY:'Passeport valable pendant tout le séjour, sans visa jusqu\'à 90 jours (prolongation possible sur place jusqu\'à 180 jours auprès de la Dirección Nacional de Migraciones) ; fruits, légumes et produits laitiers ou d\'origine animale confisqués à l\'arrivée',KZ:'Passeport valable plus de 6 mois (sans visa jusqu\'à 30 jours par séjour, 90 jours sur 180) ; enregistrement fait par l\'hôtel ; autorisation électronique gratuite QazETA (qazeta.kz, au moins 72 h avant), obligatoire à partir du 1er juillet 2027',LA:'Passeport valable plus de 6 mois après la sortie, 2 pages vierges + visa (à l\'arrivée 40 $ en espèces avec photo, ou e-visa sur laoevisa.gov.la) et carte d\'arrivée en ligne dans les 3 jours avant',QA:'Passeport valable plus de 6 mois (sans visa jusqu\'à 90 jours) ; billet retour et justificatif d\'hébergement exigibles à l\'arrivée',RS:'Carte d\'identité ou passeport valable pendant tout le séjour (sans visa jusqu\'à 90 jours) ; vérifiez le tampon d\'entrée, et enregistrement à la police dans les 24 h, fait par l\'hôtel',UZ:'Passeport valable 6 mois après le retour (sans visa jusqu\'à 30 jours) ; enregistrement obligatoire au-delà de 72 h, fait par l\'hôtel',CL:'Passeport valable pendant tout le séjour (sans visa jusqu\'à 90 jours) ; gardez la carte migratoire PDI remise à l\'arrivée, demandée à la sortie',GE:'Carte d\'identité ou passeport (sans visa jusqu\'à 1 an) + assurance maladie et accident obligatoire depuis 2026, en anglais ou en géorgien, couvrant au moins 30 000 lari',HK:'Passeport (sans visa jusqu\'à 90 jours)',TW:'Passeport valable plus de 6 mois (sans visa jusqu\'à 90 jours) + carte d\'arrivée TWAC en ligne, gratuite, dans les 3 jours avant l\'arrivée',AL:'Carte d\'identité ou passeport valable 3 mois après le retour (sans visa jusqu\'à 90 jours sur 6 mois) ; l\'Albanie ne reconnaît pas la prolongation de 5 ans des cartes d\'identité : seule la date imprimée compte',BG:'Carte d\'identité ou passeport en cours de validité (passeport conseillé si votre carte d\'identité a été prolongée de 5 ans)',VN:'Passeport (sans visa jusqu\'à 45 jours)',AE:'Passeport (sans visa pour un séjour touristique)',GB:'Passeport + autorisation ETA (20 £, à demander en ligne avant le départ)',US:'Passeport biométrique + ESTA (40 $, en ligne, au moins 72 h avant)',CA:'Passeport + AVE (autorisation de voyage électronique, en ligne)',EG:'Passeport + visa (e-visa en ligne ou à l\'arrivée, 30 $, 33 $ à partir du 1er janvier 2027)',JO:'Passeport + visa (inclus dans le Jordan Pass)',LK:'Passeport + ETA en ligne avant le départ (gratuite depuis mai 2026, 30 jours)',ID:'Passeport (6 mois de validité) + e-VOA en ligne ou visa à l\'arrivée (500 000 IDR), All Indonesia Arrival Card et taxe touristique de Bali (150 000 IDR)',TH:'Passeport (sans visa jusqu\'à 30 jours depuis le 15 septembre 2026) + carte d\'arrivée TDAC en ligne avant l\'arrivée',CV:'Passeport + pré-enregistrement EASE en ligne au moins 5 jours avant (taxe aéroport ≈ 40 € depuis novembre 2026)',OM:'Passeport (sans visa jusqu\'à 14 jours)',MA:'Passeport',TN:'Passeport',MX:'Passeport',JP:'Passeport',CN:'Passeport, sans visa jusqu\'à 30 jours (prolongé jusqu\'à fin 2028) + carte d\'arrivée électronique',KR:'Passeport + e-Arrival Card en ligne (K-ETA non demandée jusqu\'à fin 2027)',SC:'Passeport + autorisation de voyage en ligne',MV:'Passeport + déclaration IMUGA en ligne',MU:'Passeport',DO:'Passeport valable pendant tout le séjour (mesure en vigueur jusqu\'au 31 décembre 2027) + e-Ticket gratuit en ligne avant le vol et billet retour',BR:'Passeport',ZA:'Passeport (2 pages vierges)',SN:'Passeport valable plus de 6 mois, sans visa jusqu\'à 90 jours (la réciprocité des visas annoncée fin 2024 n\'est pas appliquée : aucun e-visa à acheter) ; billet retour et adresse d\'hébergement parfois demandés à l\'arrivée ; vaccin contre la fièvre jaune recommandé, obligatoire seulement si vous arrivez d\'un pays à risque ou y avez transité ; protection contre le paludisme conseillée, avec traitement préventif de juillet à janvier et dans le sud et l\'est',BS:'Passeport valable au moins six mois après la date de départ des Bahamas, sans visa jusqu\'à 3 mois ; fiche d\'immigration à remplir à l\'arrivée et à conserver jusqu\'au départ. En transit par les États-Unis : passeport électronique et ESTA obligatoires',MY:'Passeport valable 6 mois après le séjour (sans visa jusqu\'à 90 jours) + carte d\'arrivée MDAC en ligne, gratuite, dans les 3 jours avant l\'arrivée'};
const PLUG={NI:'A et B, 120 V, 60 Hz (adaptateur indispensable, et vérifiez que vos appareils acceptent le 120 V)',PY:'Types A, B, C et N, 230 V, 50 Hz : même tension qu\'en France, les fiches françaises fines passent souvent, mais prévoyez un adaptateur universel',BB:'Types A et B (fiches plates américaines), 110 V, 50 Hz : adaptateur nécessaire, et vérifiez que vos appareils acceptent le 110 V',MN:'Prises de type C et F, comme en France (230 V, 50 Hz) : pas d\'adaptateur nécessaire',CW:'A (parfois B), 110 à 130 V 50 Hz (adaptateur indispensable ; quelques hôtels ont des prises européennes en 220 V)',CI:'Prises de type C et E, comme en France (220 V) : pas d\'adaptateur nécessaire',GH:'G (parfois D), 230 V, 50 Hz : adaptateur conseillé',RW:'C et E/F (européennes) ou G (britannique) selon les bâtiments, 230 V, 50 Hz : adaptateur type G conseillé',BW:'Types D, G et M, 230 V, 50 Hz (adaptateur conseillé)',ZM:'G (parfois C et D), 230 V, 50 Hz : adaptateur conseillé',FJ:'Prises de type I (trois fiches plates, comme en Australie), 240 V, 50 Hz : adaptateur nécessaire',ZW:'Types D et G (parfois C), 230 V, 50 Hz',NA:'M, C et N, 230 V (adaptateur indispensable pour les prises M à trois broches rondes)',PR:'A et B, 120 V (adaptateur indispensable)',SV:'A et B, 115 V (adaptateur indispensable)',AW:'A, B et F, 120 V 60 Hz (adaptateur indispensable)',NP:'C, D et M, 230 V (adaptateur conseillé)',MK:'C et F (comme en France)',GT:'A et B, 120 V (adaptateur indispensable)',BA:'C et F (comme en France)',PA:'A et B, 120 V (adaptateur indispensable)',JM:'A et B, 110 V (adaptateur indispensable)',AM:'C et F (comme en France)',UY:'C, F, I et L',KZ:'C et F (comme en France)',LA:'A, B et C (adaptateur conseillé)',QA:'G (parfois D)',RS:'C et F (comme en France)',AE:'G',UZ:'C et F (comme en France)',CL:'C et L',GE:'C et F (comme en France)',RO:'C et F (comme en France)',VN:'A, C et G',GB:'G',IE:'G',MT:'G',CY:'G',MU:'C et G',SC:'G',OM:'G',LK:'D et G',MV:'D et G',CH:'J',IT:'L (la prise française passe souvent)',US:'A et B',CA:'A et B',MX:'A et B',JP:'A et B',DO:'A et B',BS:'A et B',TH:'A, B et C',CN:'A et I',BR:'N',ZA:'M et N',JO:'C, D, F, G et J',SN:'C, D et K',EG:'C et F (comme en France)',MA:'C et E (comme en France)',TN:'C et E (comme en France)',DZ:'C et F (comme en France)',ID:'C et F (comme en France)'};
const FRPLUG=c=>!PLUG[c]||/comme en France|passe souvent/.test(PLUG[c]);
const CUR={NI:'Córdoba (NIO, C$), dont le cours est fixé par la Banque centrale à environ 36,6 C$ pour 1 US$ en 2027, soit environ 39 C$ pour 1 € début 2027 ; le dollar américain est accepté presque partout, mais l\'euro ne se change pas facilement : emportez des dollars en petites coupures, changez aux guichets des banques ou retirez aux distributeurs plutôt qu\'aux changeurs de rue, et payez en córdobas sur les marchés, les ferrys et dans les petits comedores.',PY:'Guaraní (PYG, ₲), environ 6 600 ₲ pour 1 € fin 2026 (le dollar vaut environ 6 280 ₲) ; le dollar américain est aussi accepté. Visa et Mastercard passent dans les grandes enseignes, les hôtels et les restaurants des villes, rarement ailleurs ; distributeurs nombreux dans les grandes villes. Gardez des espèces en guaraníes pour les bus, les marchés, les chiperías et les entrées des sites.',BB:'Dollar barbadien (BBD), arrimé au dollar américain (2 BBD = 1 US$), soit environ 2,1 BBD pour 1 € début 2027 ; les prix touristiques sont souvent affichés en US$. Gardez des espèces en BBD : bus (3,50 BBD, appoint exact), taxis, Hunte\'s Gardens et stands d\'Oistins ne prennent que le liquide.',MN:'Tugrik mongol (MNT), environ 4 050 ₮ pour 1 € ; carte acceptée dans les grands hôtels, supermarchés et restaurants d\'Oulan-Bator, mais espèces indispensables ailleurs (camps de yourtes, chauffeurs, familles, marchés) ; distributeurs Khan Bank et Golomt à l\'aéroport, à Oulan-Bator et dans quelques villes (environ 2 000 à 2 500 ₮ de frais par retrait) ; euros et dollars en billets neufs faciles à changer dans les banques',CW:'florin caribéen (Cg, code XCG), qui a remplacé le florin des Antilles néerlandaises le 31 mars 2025 ; arrimé au dollar (1 US$ = 1,79 Cg, 1,82 dans le commerce), le dollar américain est accepté presque partout',CI:'Franc CFA d\'Afrique de l\'Ouest (FCFA), à parité fixe : 1 € = 655,957 FCFA',GH:'cedi ghanéen (GHS), environ 13 GHS pour 1 € fin 2026 ; Visa et Mastercard passent dans les hôtels, centres commerciaux et bons restaurants d\'Accra, mais les espèces sont indispensables partout ailleurs, et le mobile money, omniprésent, est difficile à utiliser sans carte SIM ni pièce d\'identité locales',RW:'franc rwandais (environ 1 560 RWF pour 1 € début 2027) : Visa et Mastercard sont acceptées dans beaucoup d\'hôtels, de restaurants et de boutiques de Kigali et le paiement mobile MoMo est partout, mais gardez des espèces pour les marchés et la campagne, et des dollars récents pour les parcs et les pourboires.',BW:'pula (BWP) ; cartes acceptées dans les hôtels et supermarchés de Maun et Kasane, mais espèces indispensables pour les droits de parc, payés à la porte',ZM:'kwacha zambien (ZMW) pour la vie courante ; le dollar américain est accepté pour les activités, les lodges et les droits de parc, en billets récents et intacts',FJ:'dollar fidjien',ZW:'dollar américain (monnaie du tourisme, acceptée partout : hôtels, parcs, activités, carburant) ; la monnaie locale, le ZiG (Zimbabwe Gold, code ZWG), sert surtout aux petits achats',NA:'dollar namibien (le rand sud-africain est accepté)',PR:'dollar américain',SV:'dollar américain',AW:'florin arubais (le dollar américain est accepté partout)',NP:'roupie népalaise',GT:'quetzal',PA:'dollar américain (le balboa, à parité, circule aussi)',JM:'dollar jamaïcain',AM:'dram arménien',UY:'peso uruguayen',KZ:'tenge',LA:'kip laotien',QA:'riyal qatari',AE:'dirham des Émirats',UZ:'sum ouzbek',CL:'peso chilien',VN:'dông',GB:'livre sterling',CH:'franc suisse',US:'dollar américain',CA:'dollar canadien',MX:'peso mexicain',MA:'dirham',TN:'dinar tunisien',DZ:'dinar algérien',EG:'livre égyptienne',JO:'dinar jordanien',OM:'rial omanais',TR:'livre turque',LK:'roupie srilankaise',TH:'baht',ID:'roupie indonésienne',CV:'escudo',JP:'yen',NO:'couronne norvégienne',SE:'couronne suédoise',DK:'couronne danoise',IS:'couronne islandaise',PL:'złoty',CZ:'couronne tchèque',HU:'forint',CN:'yuan',BR:'real',ZA:'rand',MU:'roupie mauricienne',SC:'roupie seychelloise',MV:'rufiyaa (dollars acceptés)',DO:'peso dominicain',BS:'dollar des Bahamas',SN:'franc CFA',AL:'lek',BA:'mark convertible',RS:'dinar serbe',MK:'denar'};
const TROP=['NI','PY','BB','CW','CI','GH','RW','BW','ZM','FJ','ZW','NA','PR','SV','AW','MX','CV','EG','LK','TH','ID','BR','SN','DO','MQ','GP','RE','MU','SC','MV','BS','OM','JO','MA','TN','CN'];
const IDP=['US','JP','CN','TH','ID','LK','EG','JO','MX','BR','ZA','OM','CA'];
function checklist(t){
  const d=D.find(x=>x.id===t.dest);const cc=t.cc||(d&&d.cc)||'';const ski=t.place&&typeof skiNear==='function'&&SKI.some(r=>norm(t.place).startsWith(norm(r.n).split(' (')[0])||norm(r.n).startsWith(norm(t.place)));
  const car=(t.items||[]).some(i=>i.type==='Voiture')||(t.rt&&t.rt.mode);const sun=d&&d.k.includes('soleil');const L=[];
  const add=(g,id,txt,link)=>L.push({g,id,txt,link});
  if(!cc)add('Papiers','doc','Vérifiez les papiers demandés pour votre destination','https://www.diplomatie.gouv.fr/fr/conseils-aux-voyageurs/conseils-par-pays-destination/');
  else if(CNI_OK.includes(cc))add('Papiers','doc',`Carte d'identité ou passeport en cours de validité${cc==='TR'?' (passeport conseillé)':''}`);
  else add('Papiers','doc',(typeof FICHE!=='undefined'?FICHE.docOf(cc):DOC[cc])||'Passeport : vérifiez s\'il faut un visa','https://www.diplomatie.gouv.fr/fr/conseils-aux-voyageurs/conseils-par-pays-destination/');
  add('Papiers','verif',`Revérifier les formalités 2 semaines avant le départ (infos du site vérifiées en ${DOCV}, elles changent souvent)`,'https://www.diplomatie.gouv.fr/fr/conseils-aux-voyageurs/conseils-par-pays-destination/');
  if(cc&&!CNI_OK.includes(cc))add('Papiers','val','Passeport valable au moins 6 mois après le retour (exigé par de nombreux pays)');
  add('Papiers','conseils','Lire les conseils aux voyageurs (sécurité, formalités)','https://www.diplomatie.gouv.fr/fr/conseils-aux-voyageurs/conseils-par-pays-destination/');
  add('Papiers','ariane','S\'inscrire sur Ariane (le Quai d\'Orsay vous prévient en cas de problème)','https://pastel.diplomatie.gouv.fr/fildariane/');
  if(UE.includes(cc)||['CH','NO','IS'].includes(cc))add('Santé','ceam','Carte européenne d\'assurance maladie (à commander sur ameli, 2 semaines de délai)','https://www.ameli.fr/assure/droits-demarches/europe-international/protection-sociale-europe/vous-partez-sejourner-temporairement-en-europe');
  else add('Santé','assur','Assurance voyage et rapatriement (souvent incluse avec votre carte bancaire, vérifiez les plafonds)');
  if(TROP.includes(cc)){add('Santé','vacc','Vaccins conseillés : voir un médecin 4 à 6 semaines avant (hépatite A, typhoïde selon le pays)','https://www.pasteur.fr/fr/centre-medical/preparer-son-voyage');add('Santé','moust','Répulsif anti-moustiques et crème solaire')}
  add('Santé','pharma','Trousse à pharmacie et médicaments habituels');
  if(cc&&!EUR.includes(cc))add('Argent','cur',`Monnaie : ${CUR[cc]||'monnaie locale'}. Carte sans frais à l'étranger (Revolut…) et un peu d'espèces`);
  add('Argent','banque','Vérifier le plafond de la carte bancaire');
  if(cc&&!UE.includes(cc)&&!['NO','IS','LI'].includes(cc))add('Téléphone','esim','Forfait hors Europe : prendre une eSIM locale (Airalo, Holafly…) ou une option voyage');
  add('Téléphone','offline','Ouvrir ce voyage une fois avec du réseau : il reste lisible hors ligne dans l\'appli');
  if(cc&&!FRPLUG(cc))add('Valise','plug',`Adaptateur de prise : type ${PLUG[cc]}`);
  add('Valise','charge','Chargeurs et batterie externe');
  if(car){add('Voiture','permis','Permis de conduire'+(IDP.includes(cc)?' + permis international (à demander en ligne à l\'ANTS, plusieurs semaines de délai)':''),IDP.includes(cc)?'https://permisdeconduire.ants.gouv.fr/':'');add('Voiture','cb','Carte de crédit au nom du conducteur pour la caution')}
  if(ski){add('Ski','forfait','Acheter les forfaits en ligne (moins cher)');add('Ski','equip','Casque, masque, gants, sous-vêtements chauds');add('Ski','assski','Assurance ski (Carré Neige ou équivalent)')}
  if(sun)add('Valise','sun','Maillot, crème solaire, lunettes de soleil');
  add('Avant de partir','checkin','Enregistrement en ligne du vol (24 à 48 h avant)');
  add('Avant de partir','annul','Noter les dates limites d\'annulation gratuite dans « Réservations »');
  return L;
}
function renderChecklist(t){
  const L=checklist(t),done=t.chk||{};const groups=[...new Set(L.map(x=>x.g))];const n=L.filter(x=>done[x.id]).length;
  $('tChk').innerHTML=`<p class="pn">${n} sur ${L.length} fait${n>1?'s':''}. Générée selon le pays${t.cc?'':' (pays inconnu : vérifiez les papiers)'}.</p>`+groups.map(g=>`<h3 class="ckg">${g}</h3><ul class="chk">${L.filter(x=>x.g===g).map(x=>`<li class="${done[x.id]?'done':''}"><input type="checkbox" data-ck="${x.id}" ${done[x.id]?'checked':''} aria-label="${esc(x.txt)}"><span>${esc(x.txt)}${x.link?` <a href="${esc(x.link)}" target="_blank" rel="noopener">Lien</a>`:''}</span></li>`).join('')}</ul>`).join('');
  $('tChk').onchange=e=>{const id=e.target.dataset.ck;if(!id)return;const tt=trips[t.id];tt.chk=tt.chk||{};if(e.target.checked)tt.chk[id]=true;else delete tt.chk[id];save(tt,true)};
}

/* ---------- carte du voyage ---------- */
let LEAF=null,mapObj=null,mapSig='';
function leaflet(){if(LEAF)return LEAF;LEAF=new Promise((ok,ko)=>{const l=document.createElement('link');l.rel='stylesheet';l.href='lib/leaflet.css';document.head.appendChild(l);const s=document.createElement('script');s.src='lib/leaflet.js';s.onload=()=>ok();s.onerror=ko;document.head.appendChild(s)});return LEAF}
async function renderMap(t){
  const d=D.find(x=>x.id===t.dest);const place=d?d.city:t.place;const acts=(t.acts||[]).filter(a=>a.on).map(a=>a.t);
  const sig=t.id+'|'+place+'|'+acts.join(',')+'|'+(t.rt?t.rt.stops.length:0)+'|'+(t.items||[]).map(i=>i.name).join(',');if(sig===mapSig&&mapObj)return;mapSig=sig;
  const box=$('tMap');if(!place&&!t.rt){$('tMapBox').hidden=true;return}$('tMapBox').hidden=false;
  $('tMapL').innerHTML='<p class="mut">Placement des lieux sur la carte…</p>';
  let c=null;if(t.rt)c={lat:t.rt.stops[0].lat,lon:t.rt.stops[0].lon};else{const g=await LIVE.geo(place,t.cc||(d&&d.cc)).catch(()=>null);if(g)c={lat:g.lat,lon:g.lon}}
  if(!c){$('tMapL').innerHTML='<p class="mut">Lieu introuvable sur la carte.</p>';return}
  const pts=[];
  if(t.rt)t.rt.stops.forEach((s,i)=>pts.push({n:`${i+1}. ${s.name}`,lat:s.lat,lon:s.lon,k:'stop'}));
  for(const it of (t.items||[]).filter(i=>/Hôtel|Airbnb/.test(i.type)&&i.name&&!/^Hôtel ·|^Aire/.test(i.name)).slice(0,6)){const p=await LIVE.place(it.name,c.lat,c.lon).catch(()=>null);if(p)pts.push({n:it.name,lat:p.lat,lon:p.lon,k:'hotel'})}
  for(const a of acts.slice(0,15)){const p=await LIVE.place(a.replace(/^Découvrir /,''),c.lat,c.lon).catch(()=>null);if(p)pts.push({n:a,lat:p.lat,lon:p.lon,k:'act'})}
  if(place&&!t.rt){const v=await LIVE.voyage(place).catch(()=>null);if(v)v.items.filter(x=>(x.type==='manger'||x.type==='boire')&&x.lat!=null).slice(0,10).forEach(x=>pts.push({n:x.name,lat:x.lat,lon:x.lon,k:'food'}))}
  if(location.hash!=='#t-'+t.id)return;
  try{await leaflet()}catch(e){$('tMapL').innerHTML='<p class="mut">Carte indisponible hors ligne.</p>';return}
  const Lf=window.L;if(mapObj){mapObj.remove();mapObj=null}
  mapObj=Lf.map(box,{scrollWheelZoom:true}).setView([c.lat,c.lon],11);
  Lf.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© OpenStreetMap'}).addTo(mapObj);
  const col={stop:'#c9512c',hotel:'#8a5cd6',act:'#e07a3c',food:'#3d8fd0'};
  pts.forEach(p=>Lf.circleMarker([p.lat,p.lon],{radius:p.k==='stop'?10:8,color:'#fff',weight:2,fillColor:col[p.k],fillOpacity:1}).addTo(mapObj).bindPopup(`<b>${esc(p.n)}</b><br><a href="https://www.google.com/maps/search/?api=1&query=${E(p.lat+','+p.lon)}" target="_blank" rel="noopener">Ouvrir dans Google Maps</a>`));
  if(t.rt)Lf.polyline(t.rt.stops.map(s=>[s.lat,s.lon]),{color:'#c9512c',weight:3,dashArray:'6 6'}).addTo(mapObj);
  if(pts.length>1)mapObj.fitBounds(pts.map(p=>[p.lat,p.lon]),{padding:[30,30],maxZoom:13});
  const ap=pts.filter(p=>p.k==='act'||p.k==='stop');
  const route=ap.length>1?`https://www.google.com/maps/dir/?api=1&origin=${ap[0].lat},${ap[0].lon}&destination=${ap[ap.length-1].lat},${ap[ap.length-1].lon}&waypoints=${E(ap.slice(1,-1).slice(0,8).map(p=>p.lat+','+p.lon).join('|'))}`:'';
  $('tMapL').innerHTML=`<div class="mkey"><span><i style="background:${col.stop}"></i>Étapes</span><span><i style="background:${col.hotel}"></i>Logement</span><span><i style="background:${col.act}"></i>Activités cochées</span><span><i style="background:${col.food}"></i>Restos et bars</span></div>${route?`<div class="lk" style="margin-top:8px">${A(route,t.rt?'Itinéraire complet':'Itinéraire des activités cochées')}</div>`:''}<p class="pn" style="margin-top:6px">${pts.length} lieu${pts.length>1?'x':''} placé${pts.length>1?'s':''}. Les activités introuvables sur la carte n'apparaissent pas. Pour placer votre hôtel, écrivez son nom dans « Réservations ».</p>`;
}

/* ---------- prévision réelle à moins de 16 jours ---------- */
const WMO=c=>c===0?'☀️ Soleil':c<=2?'🌤 Peu nuageux':c===3?'☁️ Couvert':c<=48?'🌫 Brouillard':c<=57?'🌦 Bruine':c<=67?'🌧 Pluie':c<=77?'❄️ Neige':c<=82?'🌦 Averses':c<=86?'🌨 Averses de neige':'⛈ Orage';
function inForecast(dep,ret){const n=days(todayStr(),dep);return n<=14&&days(todayStr(),ret)>=0}
async function forecastHTML(lat,lon,dep,ret){
  const a=dep<todayStr()?todayStr():dep,b=days(todayStr(),ret)>15?addDays(todayStr(),15):ret;
  const f=await LIVE.forecast(lat,lon,a,b);
  return `<div class="fc"><p style="margin:0 0 8px"><b>Prévision réelle</b> (mise à jour chaque jour, plus fiable que la moyenne des années passées) :</p><div class="fcg">${f.map(x=>`<div><b>${fmtDay(x.t)}</b><span>${WMO(x.c)}</span><span>${Math.round(x.mx)}° / ${Math.round(x.mn)}°</span><small>Pluie ${x.p??0} %</small></div>`).join('')}</div></div>`;
}
{const _lw=loadWeather;loadWeather=async function(el,place,lat,lon,s){await _lw(el,place,lat,lon,s);try{if(!inForecast(s.dep,s.ret))return;let g=lat!=null?{lat,lon}:await LIVE.geo(place);if(!g||!$(el))return;$(el).insertAdjacentHTML('afterbegin',await forecastHTML(g.lat,g.lon,s.dep,s.ret))}catch(e){}}}
async function tripWeather(t){
  const d=D.find(x=>x.id===t.dest),place=d?d.city:t.place;if(!place||!t.dep){$('tWxBox').hidden=true;return}$('tWxBox').hidden=false;
  if(!inForecast(t.dep,t.ret||t.dep)){const n=days(todayStr(),t.dep);$('tWx').innerHTML=n>0?`<p class="pn">La vraie prévision météo apparaîtra ici ${n>14?`dans ${n-14} jour${n-14>1?'s':''} (14 jours avant le départ)`:'bientôt'}. En attendant, la tendance des années passées est sur la fiche de la destination.</p>`:'<p class="pn">Voyage passé.</p>';return}
  try{const g=t.rt?{lat:t.rt.stops[0].lat,lon:t.rt.stops[0].lon}:await LIVE.geo(place,t.cc||(d&&d.cc));$('tWx').innerHTML=await forecastHTML(g.lat,g.lon,t.dep,t.ret||t.dep)}catch(e){$('tWx').innerHTML='<p class="mut">Prévision indisponible pour le moment.</p>'}
}

/* ---------- fiche voyage : checklist, carte, météo ---------- */
let lastTripSig='';
function plusTrip(t){
  if(!t)return;renderChecklist(t);
  const sig=t.id+t.dep+t.ret;if(sig!==lastTripSig){lastTripSig=sig;tripWeather(t)}
  renderMap(t).catch(()=>{});
}

/* ---------- pages Favoris et Comparer dans la navigation ---------- */
{const _route=route;removeEventListener('hashchange',_route);addEventListener('hashchange',()=>route());route=function(keep){
  const h=location.hash.slice(1);
  if(h==='favs'||h==='compare'){for(const x of ['vS','vD','vR','vT','vQ','vC','vF','vX'])$(x).hidden=x!==(h==='favs'?'vF':'vX');
    $('navS').removeAttribute('aria-current');$('navR').removeAttribute('aria-current');if(h==='favs')$('navF').setAttribute('aria-current','page');else $('navF').removeAttribute('aria-current');
    if(h==='favs')renderFavs();else renderCompare();cmpBar();if(!keep)scrollTo(0,0);return}
  $('vF').hidden=true;$('vX').hidden=true;$('navF').removeAttribute('aria-current');_route(keep);cmpBar();
}}
{const _rt=renderTrip;renderTrip=function(id){_rt(id);const t=trips[id];if(t)plusTrip(t);setupSecs()}}

/* ---------- connexion : écouter les favoris partagés ---------- */
setInterval(favListen,1500);
favRefresh();cmpBar();

/* ---------- appli installable et hors ligne ---------- */
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{}));

/* ---------- fiches rangées en onglets ---------- */
const SEC_GROUPS={tSecs:[['prep','🧳 Préparer',['Réservations','À réserver','Vols, hôtels, voiture','Activités','Parcours','Checklist','Notes']],['place','📍 Sur place',["Aujourd'hui",'Mon vol','Carte hors ligne','Carte des activités','Météo','Restos et bars','Ski']],['docs','📄 Infos',['Billets','Infos pratiques','Santé']]]};
function defGroup(id){if(id!=='tSecs')return '';const t=typeof trips!=='undefined'&&trips[location.hash.slice(3)];if(t&&t.dep){const td=todayStr();if(td>=addDays(t.dep,-1)&&td<=(t.ret||t.dep))return 'place'}return 'prep'}
function setupSecs(){
  document.querySelectorAll('.secnav').forEach(nav=>{
    const id=nav.dataset.secs,wrap=$(id);let boxes=[...wrap.querySelectorAll(':scope > [data-sec]')].filter(b=>!b.hidden);const G=SEC_GROUPS[id];
    let gnav=nav.previousElementSibling&&nav.previousElementSibling.classList.contains('grpnav')?nav.previousElementSibling:null;
    let all=boxes,grp='';
    if(G){const tid=location.hash.slice(3);const gk='grp:'+id+':'+tid;grp=store.get(gk,'')||defGroup(id);if(!G.some(g=>g[0]===grp))grp=G[0][0];
      const inG=g=>boxes.filter(b=>g[2].includes(b.dataset.sec)||(g===G[0]&&!G.some(x=>x[2].includes(b.dataset.sec))));
      if(!inG(G.find(g=>g[0]===grp)).length)grp=(G.find(g=>inG(g).length)||G[0])[0];
      if(!gnav){gnav=document.createElement('div');gnav.className='grpnav';gnav.setAttribute('role','tablist');nav.parentNode.insertBefore(gnav,nav)}
      gnav.innerHTML=G.filter(g=>inG(g).length).map(g=>`<button type="button" role="tab" data-g="${g[0]}" aria-selected="${g[0]===grp}">${g[1]}<small>${inG(g).length}</small></button>`).join('');
      gnav.onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;store.set(gk,b.dataset.g);setupSecs();const r=gnav.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.6)gnav.scrollIntoView({behavior:'smooth'})};
      boxes=inG(G.find(g=>g[0]===grp));
    }else if(gnav)gnav.remove();
    const key='sec:'+id+(grp?':'+grp:'');let cur=store.get(key,'');if(!boxes.some(b=>b.dataset.sec===cur))cur=boxes[0]&&boxes[0].dataset.sec;
    nav.innerHTML=[...new Set(boxes.map(b=>b.dataset.sec))].map(x=>`<button type="button" role="tab" aria-selected="${x===cur}">${esc(x)}</button>`).join('');
    all.forEach(b=>b.classList.toggle('off',b.dataset.sec!==cur));wrap.querySelectorAll(':scope > [data-sec][hidden]').forEach(b=>b.classList.add('off'));
    nav.onclick=e=>{const btn=e.target.closest('button');if(!btn)return;store.set(key,btn.textContent);setupSecs();const r=nav.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.6)nav.scrollIntoView({behavior:'smooth'})};
  });
}
{let t=null;const mo=new MutationObserver(()=>{clearTimeout(t);t=setTimeout(setupSecs,30)});document.querySelectorAll('.secs > [data-sec]').forEach(b=>mo.observe(b,{attributes:true,attributeFilter:['hidden']}))}
let lastFiche='';
{const _r=route;route=function(keep){const h=location.hash;if(h!==lastFiche){lastFiche=h;if(/^#d-/.test(h))store.set('sec:dSecs','');if(/^#q-/.test(h))store.set('sec:qSecs','')}_r(keep);setupSecs()}}
setupSecs();

/* ---------- calendrier officiel des vacances scolaires (data.education.gouv.fr) ---------- */
async function loadHols(){
  if(HOLS&&Date.now()-HOLS.t<15*864e5)return;
  try{const w=encodeURIComponent(`end_date>="${addDays(todayStr(),-30)}" and (zones="Zone A" or zones="Zone B" or zones="Zone C")`);
    const j=await (await fetch(`https://data.education.gouv.fr/api/explore/v2.1/catalog/datasets/fr-en-calendrier-scolaire/records?select=zones,description,start_date,end_date&group_by=zones,description,start_date,end_date&where=${w}&limit=100&order_by=start_date`)).json();
    const d=(j.results||[]).map(x=>({z:String(x.zones).replace('Zone ',''),n:x.description,s:new Date(x.start_date).toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'}),e:String(x.end_date).slice(0,10)}));
    for(const h of d.slice())if(/Début.*[ée]t[ée]/i.test(h.n)&&!d.some(x=>x.z===h.z&&!/Début/.test(x.n)&&x.s.slice(0,7)===h.s.slice(0,7)))d.push({z:h.z,n:"Vacances d'Été",s:h.s,e:h.s.slice(0,4)+'-08-31'});
    if(d.length){HOLS={t:Date.now(),d};store.set('hols3',HOLS);route(true)}}catch(e){}
}
loadHols();
/* badge « vacances scolaires » sur les fiches et les résultats */
const holName=n=>String(n).replace(/^Vacances (de la |de |d'|des )?/i,'').replace(/^l'/,'').replace(/^./,c=>c.toUpperCase());
const zonesTxt=z=>{z=[...new Set(z)].sort();return z.length>1?`zones ${z.slice(0,-1).join(', ')} et ${z[z.length-1]}`:`zone ${z[0]}`};
function holBadge(dep,ret){const o=holOver(dep,ret);if(!o)return '';if(!o.length)return '<span class="bd best">Hors vacances scolaires (zones A, B et C)</span>';
  const G={};o.forEach(h=>(G[holName(h.n)]=G[holName(h.n)]||[]).push(h.z));
  return `<span class="bd off">Vacances scolaires · ${Object.entries(G).map(([n,z])=>`${esc(n)} : ${zonesTxt(z)}`).join(' · ')} : prix plus élevés</span>`}
/* tableau des prochaines vacances, une colonne par zone */
function holTable(){if(!HOLS||!HOLS.d)return '';const td=todayStr(),R=[];
  for(const h of HOLS.d.filter(h=>h.e>=td&&!/Pont|Début/.test(h.n)).sort((a,b)=>a.s<b.s?-1:1)){const n=holName(h.n);let r=R.find(x=>x.n===n&&Math.abs(days(x.s,h.s))<60);if(!r)R.push(r={n,s:h.s,z:{}});r.z[h.z]=r.z[h.z]||h}
  if(!R.length)return '';const f=s=>pd(s).toLocaleDateString('fr-FR',{day:'numeric',month:'short'});
  return `<h3 class="gh">Vacances scolaires par zone</h3><div class="hzw"><table class="hz"><thead><tr><th></th><th>Zone A</th><th>Zone B</th><th>Zone C</th></tr></thead><tbody>${R.slice(0,6).map(r=>`<tr><th>${esc(r.n)}<small>${pd(r.s).getFullYear()}</small></th>${['A','B','C'].map(z=>{const h=r.z[z];return h?`<td class="${h.s<S.ret&&h.e>=S.dep?'on':''}">${f(h.s)} → ${f(h.e)}</td>`:'<td>–</td>'}).join('')}</tr>`).join('')}</tbody></table></div>
  <p class="pn"><b>Zone A</b> : Besançon, Bordeaux, Clermont-Ferrand, Dijon, Grenoble, Limoges, Lyon, Poitiers. <b>Zone B</b> : Aix-Marseille, Amiens, Lille, Nancy-Metz, Nantes, Nice, Normandie, Orléans-Tours, Reims, Rennes, Strasbourg. <b>Zone C</b> : Créteil, Montpellier, Paris, Toulouse, Versailles. En rouge : en même temps que vos dates.</p>`}
{const _rd2=renderDest;renderDest=function(id){_rd2(id);if($('dB'))$('dB').insertAdjacentHTML('beforeend',holBadge(S.dep,S.ret))}}
{const _rq2=renderQuery;renderQuery=async function(q){const p=_rq2(q);if($('qB')&&!$('qB').querySelector('.hb'))$('qB').insertAdjacentHTML('beforeend',holBadge(S.dep,S.ret).replace('class="bd','class="hb bd'));return p}}
{const _rr2=renderResults;renderResults=function(){_rr2();const b=holBadge(S.dep,S.ret);if(b&&$('rs'))$('rs').insertAdjacentHTML('beforeend',' '+b)}}

/* ---------- durée conseillée ---------- */
const DUR={nicaragua:[10, 16],paraguay:[10, 15],barbade:[8,12],mongolie:[12,16],'curacao':[7,12],'cote-d-ivoire':[10,14],ghana:[12,16],rwanda:[9,14],botswana:[12,16],zambie:[10,16],fidji:[10,16],zimbabwe:[10,16],namibie:[14,18],'porto-rico':[10,12],salvador:[7,10],aruba:[7,9],nepal:[12,16],'macedoine-du-nord':[7,10],macao:[3,4],kirghizistan:[10,14],lettonie:[7,9],equateur:[12,16],senegal:[9,12],algerie:[10,13],guatemala:[10,16],bosnie:[7,12],lituanie:[5,9],panama:[7,12],bahamas:[8,12],slovaquie:[7,10],estonie:[6,9],jamaique:[8,12],armenie:[8,12],uruguay:[10,15],kazakhstan:[8,11],laos:[10,12],qatar:[4,6],serbie:[7,9],'hong-kong':[4,6],ouzbekistan:[7,10],chili:[9,12],georgie:[8,10],roumanie:[7,9],taiwan:[10,14],'new-york':[5,7],'republique-dominicaine':[9,12],belgique:[5,7],albanie:[7,10],bulgarie:[7,9],japon:[10,14],vietnam:[12,16],porto:[3,5],barcelone:[3,5],dubai:[5,7],prague:[3,4],'islande-hiver':[5,7],'canada-rocheuses':[8,12],'quebec-montreal':[7,10],'ouest-americain':[9,14],californie:[9,14],perou:[9,14],'costa-rica':[9,14],colombie:[10,14],cuba:[8,12],'bresil-rio':[6,9],patagonie:[10,14],australie:[14,21],'nouvelle-zelande':[12,18],'afrique-du-sud':[9,14],zanzibar:[8,12],'ile-maurice':[7,10],maldives:[6,9],rajasthan:[9,14],cambodge:[6,9],'coree-du-sud':[8,12],istanbul:[3,5],londres:[3,5],rome:[3,5],amsterdam:[2,4],budapest:[3,4],santorin:[5,8],'val-thorens':[6,7],chamonix:[5,7],'tignes-val-disere':[6,7],'les-arcs':[6,7],avoriaz:[6,7],zermatt:[5,7],'st-anton':[5,7],cervinia:[5,7],grandvalira:[5,7],courchevel:[6,7],madere:[6,8],jordanie:[7,9],'la-palma':[6,8],andalousie:[7,10],maroc:[6,8],turquie:[7,10],'algarve-lisbonne':[7,9],chypre:[6,8],'grande-canarie':[6,8],malte:[4,6],sicile:[7,10],'naples-amalfi':[6,8],'cracovie-zakopane':[5,7],laponie:[4,6],vosges:[3,5],crete:[7,10],corse:[7,10],sardaigne:[7,10],croatie:[7,10],montenegro:[6,8],dolomites:[5,7],norvege:[7,10],ecosse:[6,8],slovenie:[5,7],acores:[7,9],islande:[7,10],'cap-vert':[7,10],egypte:[7,10],tunisie:[6,8],oman:[7,10],bali:[10,14],thailande:[10,14],'sri-lanka':[10,14],mexique:[10,14],martinique:[7,10],guadeloupe:[7,10],reunion:[10,14],tenerife:[6,8],'florence-toscane':[5,8],vienne:[3,4],'alpe-d-huez':[3,6],'athenes':[3,5],'berlin':[3,5],'bolivie-atacama':[7,10],'buenos-aires-iguazu':[7,9],'chine':[9,12],'copenhague':[3,4],'floride':[7,11],'irlande':[6,9],'ischgl':[4,6],'kenya':[8,12],'kitzbuhel':[4,6],'la-clusaz':[2,5],'les-2-alpes':[3,6],'livigno':[4,7],'madrid':[2,4],'megeve':[2,5],'meribel':[3,6],'munich-baviere':[4,7],'oberland-bernois':[4,7],'paris':[2,4],'philippines':[9,14],'polynesie':[10,14],'saas-fee':[3,6],'serre-chevalier':[3,6],'seychelles':[7,10],'singapour':[3,5],'stockholm':[3,5],'venise':[2,4],'verbier':[3,6],'washington':[4,6],'malaisie':[10,14]};
function durFor(id,km,ski){if(id&&DUR[id])return DUR[id];if(ski)return [5,7];if(km==null)return null;return km<900?[3,5]:km<3500?[5,7]:km<7000?[8,12]:[10,14]}
function durBadge(du){if(!du)return '';const n=Math.max(1,days(S.dep,S.ret))+1;const [a,b]=du;
  return `<span class="bd${n<a?' off':''}">⏱ Durée conseillée : ${a} jours minimum, ${b} idéal${n<a?` (vous avez ${n} jours)`:''}</span>`}

/* ---------- convertisseur de monnaie (taux du jour) ---------- */
const CURC={NI:'NIO',PY:'PYG',BB:'BBD',MN:'MNT',CW:'XCG',CI:'XOF',GH:'GHS',RW:'RWF',BW:'BWP',ZM:'ZMW',FJ:'FJD',ZW:'USD',NA:'NAD',PR:'USD',SV:'USD',AW:'AWG',UY:'UYU',KZ:'KZT',GB:'GBP',CH:'CHF',US:'USD',CA:'CAD',MX:'MXN',MA:'MAD',TN:'TND',DZ:'DZD',EG:'EGP',JO:'JOD',OM:'OMR',TR:'TRY',LK:'LKR',TH:'THB',ID:'IDR',CV:'CVE',JP:'JPY',NO:'NOK',SE:'SEK',DK:'DKK',IS:'ISK',PL:'PLN',CZ:'CZK',HU:'HUF',CN:'CNY',BR:'BRL',ZA:'ZAR',MU:'MUR',SC:'SCR',MV:'MVR',DO:'DOP',BS:'BSD',SN:'XOF',AL:'ALL',BA:'BAM',RS:'RSD',MK:'MKD',RO:'RON',AE:'AED',QA:'QAR',IL:'ILS',KR:'KRW',VN:'VND',KH:'USD',LA:'LAK',MY:'MYR',PH:'PHP',IN:'INR',NP:'NPR',AU:'AUD',NZ:'NZD',KE:'KES',TZ:'TZS',MG:'MGA',AR:'ARS',CL:'CLP',CO:'COP',PE:'PEN',CR:'CRC',PA:'USD',CU:'CUP',GE:'GEL',AM:'AMD',AZ:'AZN',HK:'HKD',SG:'SGD',TW:'TWD',SA:'SAR',PF:'XPF',NC:'XPF',JM:'JMD',GT:'GTQ',BO:'BOB',EC:'USD'};
let FXR=null;
async function fxRates(){if(FXR)return FXR;const c=store.get('fx',null);if(c&&Date.now()-c.t<12*36e5)return FXR=c.r;
  const j=await (await fetch('https://open.er-api.com/v6/latest/EUR')).json();if(j.result!=='success')throw 0;store.set('fx',{t:Date.now(),r:j.rates});return FXR=j.rates}
const nf=(x,c)=>x.toLocaleString('fr-FR',{maximumFractionDigits:x<10?2:0});
async function fxWidget(el,cc){
  const code=CURC[(cc||'').toUpperCase()];if(!el)return;el.querySelectorAll('.fx').forEach(x=>x.remove());if(!code)return;
  let r;try{r=(await fxRates())[code]}catch(e){return}if(!r)return;const name=(typeof CUR!=='undefined'&&CUR[cc])||code;
  el.insertAdjacentHTML('beforeend',`<details class="fx"><summary title="Ouvrir le convertisseur de devises">💱 100 € ≈ ${nf(100*r)} ${code} (${esc(name)})<span class="fxcta">Convertir</span></summary><div><label>€ <input type="number" inputmode="decimal" value="100" data-fx="eur"></label><span>=</span><label>${code} <input type="number" inputmode="decimal" value="${Math.round(100*r)}" data-fx="loc"></label><small style="opacity:.85">Taux du jour, hors frais de change</small></div></details>`);
  const d=el.querySelector('.fx');d.oninput=e=>{const v=parseFloat(e.target.value)||0;if(e.target.dataset.fx==='eur')d.querySelector('[data-fx=loc]').value=Math.round(v*r*100)/100;else d.querySelector('[data-fx=eur]').value=Math.round(v/r*100)/100};
}

/* ---------- calendrier des prix sur 12 mois ---------- */
async function priceCal(el,estFn,label){
  const box=$(el);if(!box)return;const n=Math.max(1,days(S.dep,S.ret));box.innerHTML='<p class="mut">Calcul des 52 prochaines semaines…</p>';
  const first=(()=>{let d=addDays(todayStr(),7);while(pd(d).getDay()!==6)d=addDays(d,1);return d})();
  const W=[];for(let i=0;i<52;i++){const dep=addDays(first,i*7),ret=addDays(dep,n);const s=Object.assign({},S,{dep,ret});let e=null;try{e=await estFn(s)}catch(x){}W.push({dep,ret,e,h:holOver(dep,ret)})}
  if(!$(el)||box!==$(el))return;
  const ok=W.filter(w=>w.e&&w.e.ok).map(w=>w.e.tot).sort((a,b)=>a-b);const lo=ok[0]||0,gap=(ok[ok.length-1]||0)-lo,flat=gap<lo*.03;
  const months=[];W.forEach(w=>{const k=w.dep.slice(0,7);let m=months.find(x=>x.k===k);if(!m)months.push(m={k,w:[]});m.w.push(w)});
  const cls=w=>!w.e||!w.e.ok?'x':flat||w.e.tot<=lo+gap*.2?'g':w.e.tot<=lo+gap*.6?'o':'r';
  box.innerHTML=`<p class="pn">Prix estimé de ${label||'ce voyage'} pour ${n} nuits et ${S.pax} voyageur${S.pax>1?'s':''}, départ chaque samedi, avec le même niveau d'hôtel toute l'année. Les couleurs comparent les semaines <b>entre elles</b>, pas à votre budget. Cliquez sur une semaine pour l'utiliser.</p>
  <div class="ckey"><span><i style="background:#8fd19e"></i>Moins cher</span><span><i style="background:#ffc979"></i>Moyen</span><span><i style="background:#f29b8f"></i>Plus cher</span><span><i style="background:#9a948c"></i>Météo défavorable ou pistes fermées</span><span><b class="hvk">A</b> <b class="hvk">B</b> <b class="hvk">C</b> vacances scolaires de cette zone</span>${S.bud?`<span>⚠ Au-dessus de votre budget (${eur(S.bud)})</span>`:''}</div>
  <div class="cal">${months.map(m=>`<div class="calm"><b>${pd(m.k+'-01').toLocaleDateString('fr-FR',{month:'long',year:'numeric'})}</b><div class="calw">${m.w.map(w=>`<button type="button" class="${cls(w)}${w.dep===S.dep?' cur':''}" data-d="${w.dep}" title="${fmt(w.dep)} → ${fmt(w.ret)}${w.e&&w.e.note?' · '+esc(w.e.note):''}"><b>${pd(w.dep).getDate()} ${MO3[pd(w.dep).getMonth()]}${w.h&&w.h.length?`<span class="hvs">${[...new Set(w.h.map(x=>x.z))].sort().map(z=>`<span class="hv">${z}</span>`).join('')}</span>`:''}</b>${w.e?'≈ '+eur(w.e.tot):'—'}${w.e&&!budOk(w.e.tot)?' ⚠':''}</button>`).join('')}</div></div>`).join('')}</div>
  <p class="pn" style="margin-top:10px">Ce sont des estimations : le prix réel des vols varie aussi selon la date de réservation.</p>`;
  box.onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;S.dep=b.dataset.d;S.ret=addDays(S.dep,n);store.set('search',S);syncForm();route(true);scrollTo({top:0,behavior:'smooth'})};
}

/* ---------- branchement sur les fiches ---------- */
{const _rd3=renderDest;renderDest=function(id){_rd3(id);const d=D.find(x=>x.id===id);if(!d)return;
  $('dB').insertAdjacentHTML('beforeend',durBadge(durFor(id)));fxWidget($('dB').parentNode,d.cc);
  datesFill('dDates',s=>destPrice(d,s),d);priceCal('dCal',s=>destPrice(d,s),d.n)}}
/* même niveau d'hôtel pour toutes les dates (celui des dates choisies), sinon les prix ne sont pas comparables */
const tierOf=d=>{const e=estFor(d,S);return e.lux?(e.mid?.5:true):false};
function destPrice(d,s){const e=est(d,s,tierOf(d));return {tot:e.tot,ok:e.season!=='off',note:seasonTxt[e.season]+MO[e.m-1]}}
{const _rq3=renderQuery;renderQuery=async function(q){const h=location.hash;const p=_rq3(q);$('qCal').innerHTML='<p class="mut">Calcul…</p>';await p;if(location.hash!==h||!curQ)return;
  let g=null;try{const p=parseQ(h);g=await LIVE.geo(p.q,p.cc)}catch(e){}
  if(location.hash!==h||!curQ)return;const W=curQ.d;
  const sr=g&&skiNear(g.lat,g.lon,g.name);const km=g?kmBetween(origin(S).lat,origin(S).lon,g.lat,g.lon):null;
  if(!$('qB').querySelector('.du'))$('qB').insertAdjacentHTML('beforeend',durBadge(durFor(W&&W.id,km,!!sr)).replace('class="bd','class="du bd'));
  fxWidget($('qB').parentNode,g&&g.cc);
  const estFn=W?s=>destPrice(W,s):async s=>{if(sr){const e=skiEst(sr,s);return {tot:e.tot,ok:e.open||e.P.k==='ete',note:e.P.label}}const i=await quickInfo(h,s);return i&&i.tot?{tot:i.tot,ok:true}:null};
  datesFill('qDates',estFn,W);priceCal('qCal',estFn,curQ.title)}}

/* ---------- « Surprends-nous » : tirage au sort parmi les résultats ---------- */
$('surprise').addEventListener('click',()=>{
  const cards=[...document.querySelectorAll('#res a.card')].filter(c=>RISK.lvl(RISK.ccOf(c.getAttribute('href')))<2);if(!cards.length){ask({h:'Aucune destination',p:'Rien à tirer au sort avec ces critères : élargissez le budget ou les envies.',icon:'🎲'});return}
  const res=$('res');res.classList.add('spin');let i=0,steps=10+Math.floor(Math.random()*Math.min(cards.length,8));const pick=Math.floor(Math.random()*cards.length);
  const tick=()=>{cards.forEach(c=>c.classList.remove('hl'));const c=cards[(pick+steps)%cards.length];c.classList.add('hl');c.scrollIntoView({block:'center',behavior:'smooth'});
    if(steps--<=0){setTimeout(()=>{res.classList.remove('spin');c.classList.remove('hl');location.hash=c.getAttribute('href')},700);return}setTimeout(tick,70+i++*15)};tick();
});

/* ---------- Ajouter au calendrier (Google Agenda ou fichier .ics) ---------- */
const icsD=d=>d.replace(/-/g,'');const icsT=s=>String(s||'').replace(/\\/g,'\\\\').replace(/([,;])/g,'\\$1').replace(/\n/g,'\\n');
function tripIcs(t){
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Ailleurs//FR','CALSCALE:GREGORIAN'];const st=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
  const ev=(uid,dep,ret,sum,desc,alarms)=>{L.push('BEGIN:VEVENT','UID:'+uid+'@nos-voyages','DTSTAMP:'+st,'DTSTART;VALUE=DATE:'+icsD(dep),'DTEND;VALUE=DATE:'+icsD(ret),'SUMMARY:'+icsT(sum));if(desc)L.push('DESCRIPTION:'+icsT(desc));
    (alarms||[]).forEach(a=>L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsT(sum),'TRIGGER:-P'+a+'D','END:VALARM'));L.push('END:VEVENT')};
  const url=location.origin+location.pathname+'#t-'+t.id;
  if(t.dep&&t.ret)ev(t.id,t.dep,addDays(t.ret,1),'✈ '+t.title,`Voyage ${t.title} du ${fmt(t.dep)} au ${fmt(t.ret)}. Détails : ${url}`,[7,1]);
  (t.items||[]).filter(i=>i.due&&!i.paid).forEach(i=>ev(t.id+'-'+i.id,i.due,addDays(i.due,1),`⏰ À payer ou annuler : ${i.type}${i.name?' · '+i.name:''} (${t.title})`,`${i.price?'Montant : '+i.price+' €. ':''}Échéance du voyage ${t.title}. ${url}`,[3,1]));
  if(t.rt)t.rt.stops.forEach((s,k)=>ev(t.id+'-s'+k,s.dep,s.ret,`📍 ${s.name} (${t.title})`,`${s.n} nuit(s)`,[]));
  L.push('END:VCALENDAR');return L.join('\r\n');
}
function calMenu(t){
  const m=$('tCalM');const g=`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${E('✈ '+t.title)}&dates=${icsD(t.dep)}/${icsD(addDays(t.ret,1))}&details=${E('Voyage '+t.title+' : '+location.origin+location.pathname+'#t-'+t.id)}`;
  const dues=(t.items||[]).filter(i=>i.due&&!i.paid).length;
  m.innerHTML=`<a href="${g}" target="_blank" rel="noopener">Google Agenda<small>Ajoute les dates du voyage</small></a><button type="button" id="tIcs">iPhone, Outlook, autre agenda<small>Le voyage${dues?` + ${dues} échéance${dues>1?'s':''} à payer`:''}${t.rt?' + les étapes':''}, avec rappels</small></button>`;
  $('tIcs').onclick=()=>{const ics=tripIcs(t);const a=document.createElement('a');a.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(ics);a.download=(t.title||'voyage').replace(/[^\w\- ]+/g,'')+'.ics';document.body.appendChild(a);a.click();a.remove();m.hidden=true};
}
document.addEventListener('click',e=>{const m=$('tCalM');if(!m)return;if(e.target.closest('#tCal')){const t=trips[location.hash.slice(3)];if(!t||!t.dep||!t.ret){ask({h:'Dates manquantes',p:'Indiquez d\'abord les dates du voyage.',icon:'📅'});return}calMenu(t);m.hidden=!m.hidden}else if(!e.target.closest('#tCalM'))m.hidden=true});

/* ---------- Mode « aujourd'hui » pendant le voyage ---------- */
let todayFor='';
async function renderToday(t){
  const today=todayStr(),box=$('tTodayBox');const on=!!(t.dep&&t.ret&&today>=t.dep&&today<=t.ret);
  if(box.hidden===on)box.hidden=!on;if(!on)return;
  const key=t.id+today+(t.acts||[]).map(a=>a.on?1:0).join('');if(todayFor===key)return;todayFor=key;
  if(store.get('todaySeen','')!==t.id+today){store.set('todaySeen',t.id+today);store.set('grp:tSecs:'+t.id,'place');store.set('sec:tSecs:place',"Aujourd'hui");setupSecs()}
  const n=days(t.dep,t.ret)+1,k=days(t.dep,today)+1,d=D.find(x=>x.id===t.dest);
  let plan='',place=d?d.city:t.place,acts=[];
  if(d){const P=programme(d,{dep:t.dep,ret:t.ret});const it=P.list.find(x=>x.day===today);if(it&&it.slots&&it.slots.length){plan=`<b>${esc(it.t)}</b><br>`+it.slots.map(z=>`<span class="mut">${z.l} :</span> ${esc(z.t)}`).join('<br>')+(it.note?`<br><small class="mut">ⓘ ${esc(it.note)}</small>`:'');acts=it.slots.filter(z=>z.i>=0).map(z=>d.a[z.i][0])}else if(it){const a=it.a;plan=a?`<b>${esc(a[0])}</b><br><span class="mut">${esc(a[1])}</span>`:`<b>${esc(it.t)}</b><br><span class="mut">${esc(it.s)}</span>`;if(a)acts=[a[0]]}}
  else if(t.prog){const it=t.prog.find(x=>x.day===today);if(it){plan=`<b>${esc(it.acts.length?it.acts.join(' · '):it.t)}</b>${it.s?`<br><span class="mut">${esc(it.s)}</span>`:''}`;acts=it.acts.slice()}}
  if(t.rt){const s=t.rt.stops.find(x=>today>=x.dep&&today<x.ret)||t.rt.stops[t.rt.stops.length-1];place=s.name;const nx=t.rt.stops.find(x=>x.dep===today&&x!==t.rt.stops[0]);plan=nx?`<b>Route vers ${esc(nx.name)}</b><br>${A(`https://www.google.com/maps/dir/?api=1&destination=${E(nx.name)}&travelmode=driving`,'Lancer l\'itinéraire')}`:`<b>Étape : ${esc(s.name)}</b>`}
  const todo=(t.acts||[]).filter(a=>a.on).map(a=>a.t.replace(/^Découvrir /,''));if(!acts.length)acts=todo.slice(0,3);
  const route=acts.length?`https://www.google.com/maps/dir/?api=1&destination=${E(acts[acts.length-1]+' '+place)}${acts.length>1?'&waypoints='+E(acts.slice(0,-1).map(a=>a+' '+place).join('|')):''}`:'';
  $('tTodayH').textContent=`Aujourd'hui · jour ${k} sur ${n}`;
  $('tToday').innerHTML=`<div class="today"><div class="tdwx" id="tdWx"><span class="mut">Météo du jour…</span></div>
   <div><h3 class="ckg" style="margin-top:0">Au programme</h3>${plan||'<span class="mut">Rien de prévu : profitez !</span>'}</div>
   ${todo.length?`<div><h3 class="ckg">Vos activités cochées</h3><ul class="vl">${todo.map(a=>`<li><b>${esc(a)}</b><span class="lk">${A(`https://www.google.com/maps/dir/?api=1&destination=${E(a+' '+place)}`,'Y aller')}${A(L.map(a+' '+place),'Horaires')}</span></li>`).join('')}</ul></div>`:''}
   <div class="lk">${route?A(route,'🧭 Itinéraire de la journée'):''}${A('https://www.google.com/maps/search/restaurants/','🍽 Restos autour de moi')}${A('https://www.google.com/maps/search/pharmacie/','💊 Pharmacie')}${A('https://www.google.com/maps/search/distributeur+de+billets/','🏧 Distributeur')}</div></div>`;
  try{const g=t.rt?(t.rt.stops.find(x=>x.name===place)||t.rt.stops[0]):await LIVE.geo(place,t.cc||(d&&d.cc));const f=(await LIVE.forecast(g.lat,g.lon,today,today))[0];
    $('tdWx').innerHTML=`<b>${WMO(f.c)}</b><span>${Math.round(f.mx)}° / ${Math.round(f.mn)}°</span><span class="mut">Pluie ${f.p??0} %</span><span class="mut">à ${esc(place)}</span>`}catch(e){$('tdWx').innerHTML='<span class="mut">Météo indisponible.</span>'}
}
{const _pt=plusTrip;plusTrip=function(t){_pt(t);if(t)renderToday(t).catch(()=>{})}}
