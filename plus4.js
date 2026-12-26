/* « À réserver maintenant » (dates limites conseillées) et santé par pays */

/* ---------- délais de réservation conseillés (jours avant le départ) ---------- */
const LEAD=[
 [/chemin des incas|inca trail/i,180,'Permis limités, souvent épuisés 6 mois avant.'],
 [/gorille|gorilla/i,120,'Permis en nombre très limité.'],
 [/c[eè]ne|last supper|cenacolo/i,90,'Les billets sont mis en vente par trimestre et partent en quelques heures.'],
 [/machu picchu/i,90,'Entrées limitées par jour et par circuit.'],
 [/alhambra/i,60,'Souvent complet 1 à 2 mois avant en saison. Achetez sur le site officiel uniquement.'],
 [/permis|quota/i,60,'Accès limité par un quota.'],
 [/vatican|sixtine/i,45,'Créneaux du matin complets plusieurs semaines avant.'],
 [/anne frank/i,42,'Billets mis en vente 6 semaines avant, uniquement en ligne.'],
 [/montgolfi[eè]re|hot air balloon/i,35,'Les meilleurs vols partent vite, surtout en Cappadoce.'],
 [/ghibli/i,35,'Billets mis en vente le 10 du mois précédent.'],
 [/sagrada/i,30,'Les créneaux avec accès aux tours partent les premiers.'],
 [/colis[ée]e|colosseum|forum romain|palatin|arène/i,30,'Réservez dès l\'ouverture des ventes.'],
 [/borgh[eè]se/i,30,'Entrée uniquement sur réservation, jauge réduite.'],
 [/[ée]toil[ée]|gastronomique|michelin/i,30,'Les tables connues sont complètes plusieurs semaines avant.'],
 [/shibuya sky/i,28,'Créneaux du coucher du soleil mis en vente 4 semaines avant et vite complets.'],
 [/burj khalifa|at the top/i,21,'Le créneau du coucher du soleil part vite.'],
 [/mus[ée]e du futur|museum of the future/i,21,'Jauge limitée par créneau.'],
 [/teamlab/i,21,'Créneaux du soir et du week-end vite complets.'],
 [/uffizi|offices/i,21,'Évite 1 à 2 h de file.'],
 [/louvre/i,14,'Entrée sur créneau horaire réservé.'],
 [/neuschwanstein/i,14,'Visites guidées à heure fixe, complètes en été.'],
 [/acropole|acropolis/i,7,'Créneaux horaires, le matin tôt part vite en été.']];
function leadOf(name,sub,code){
  const s=(name||'')+' '+(sub||'');for(const [re,n,why] of LEAD)if(re.test(s))return {n,why};
  if(code==='R')return {n:14,why:'Places limitées.'};if(code==='E')return {n:7,why:'Excursion à places limitées.'};
  const k=typeof rv==='function'?rv([name||'',sub||''])[0]:'free';
  if(k==='adv')return {n:10,why:'Excursion à places limitées.'};if(k==='tix')return {n:3,why:'Billet en ligne : évite la file.'};return null;
}
function bookList(d,acts,dep){
  const L=[];const seen=new Set();
  for(const x of acts){const nm=x.n;if(!nm||seen.has(nm))continue;seen.add(nm);const l=leadOf(nm,x.sub,x.code);if(!l)continue;
    const by=addDays(dep,-l.n);L.push({...x,lead:l.n,why:l.why,by,left:days(todayStr(),by)})}
  return L.sort((a,b)=>a.by<b.by?-1:1);
}
const leftTxt=n=>n<0?`<b class="bkl late">En retard de ${-n} jour${n<-1?'s':''} : réservez tout de suite</b>`:n===0?'<b class="bkl late">Aujourd\'hui</b>':n<=7?`<b class="bkl soon">Dans ${n} jour${n>1?'s':''}</b>`:`<span class="bkl">Dans ${n} jours</span>`;
function bookRows(list,city,opt){return list.map(x=>`<li class="${x.bk?'done':''}">${opt&&opt.check?`<input type="checkbox" data-bk="${esc(x.key)}" ${x.bk?'checked':''} aria-label="Réservé : ${esc(x.n)}">`:''}<div><b>${esc(x.n)}</b><small>${esc(x.why)} Conseillé : ${x.lead>=14?Math.round(x.lead/7)+' semaines':x.lead+' jours'} avant.</small></div>
  <div class="bkr">${x.bk?'<span class="bkl ok">Réservé ✓</span>':`<span>Avant le ${fmtDay(x.by)}</span>${leftTxt(x.left)}`}<a href="${esc(L.vi(x.q||x.n))}" target="_blank" rel="noopener">Réserver</a></div></li>`).join('')}
function tripBookItems(t){
  const d=D.find(x=>x.id===t.dest);const bk=Object.assign({},t.bk||{},store.get('bk:'+t.id,{}));
  const acts=(t.acts||[]).filter(a=>a.on!==false).map(a=>{const da=d&&a.i!==undefined?d.a[a.i]:null;return {n:da?da[0]:a.t,sub:da?da[1]:'',q:da?da[2]+' '+d.city:a.t,key:da?'a'+a.i:'t'+norm(a.t).slice(0,40)}});
  return bookList(d,acts,t.dep||S.dep).map(x=>({...x,bk:!!bk[x.key]}));
}
function renderTripBook(id){
  const t=trips[id],el=$('tBk');if(!t||!el)return;const box=el.closest('.box');
  if(!t.dep){el.innerHTML='<p class="mut">Ajoutez la date de départ pour voir les dates limites de réservation.</p>';return}
  const L=tripBookItems(t);box.hidden=!L.length;if(!L.length)return;
  const todo=L.filter(x=>!x.bk);const urgent=todo.filter(x=>x.left<=7).length;
  el.innerHTML=`<p class="pn">${todo.length?`${todo.length} réservation${todo.length>1?'s':''} à faire${urgent?`, dont <b>${urgent} urgente${urgent>1?'s':''}</b>`:''}. Cochez quand c'est réservé.`:'Tout est réservé ✓'}</p><ul class="bkls">${bookRows(L,'',{check:true})}</ul>`;
}
document.addEventListener('change',e=>{const c=e.target.closest('[data-bk]');if(!c)return;const id=location.hash.slice(3),t=trips[id];if(!t)return;
  const k=c.dataset.bk;if(window.SHARE&&!SHARE.canEdit(t)){const l=store.get('bk:'+id,{});if(c.checked)l[k]=1;else delete l[k];store.set('bk:'+id,l)}
  else{t.bk=Object.assign({},t.bk||{});if(c.checked)t.bk[k]=1;else delete t.bk[k];save(t)}
  renderTripBook(id);if(window.EXTRA)EXTRA.checkAlerts()});
window.ALERT_HOOKS=(window.ALERT_HOOKS||[]).concat([td=>{const A=[];for(const t of Object.values(trips)){if(!t.dep||days(td,t.dep)<0)continue;
  for(const x of tripBookItems(t))if(!x.bk&&x.left<=7)A.push({k:'bk'+t.id+x.key+x.by,txt:`À réserver ${x.left<0?'au plus vite':x.left===0?"aujourd'hui":'avant le '+fmtDay(x.by)} : ${x.n} (${t.title})`,h:'#t-'+t.id})}return A}]);
function destBookHTML(d){
  const acts=(d.a||[]).map((a,i)=>({n:a[0],sub:a[1],q:a[2]+' '+d.city,key:'a'+i}));
  const L=bookList(d,acts,S.dep).filter(x=>x.lead>=7);if(!L.length)return '';
  return `<p class="pn">Pour un départ le ${fmtDay(S.dep)}, ces visites sont à réserver bien avant :</p><ul class="bkls">${bookRows(L,d.city)}</ul>`;
}

/* ---------- santé par pays ---------- */
const H={};const hg=(o,l)=>l.split(' ').forEach(c=>H[c]=Object.assign({},H[c]||{},o));
hg({g:'eu'},'FR DE AT NL BE LU ES PT IT GR IE DK SE FI EE LV LT PL CZ SK HU SI HR RO BG MT CY IS NO CH LI MC AD SM GB US CA AU NZ JP KR ME AL RS BA MK RE GP MQ');
hg({g:'mid',hA:1},'MA TN DZ EG TR JO LB AE OM QA SA KW BH IL CN TW HK MO SG MU SC CV GE AM AZ UZ AR CL UY');
hg({g:'tro',hA:1,ty:1,deng:1},'TH VN KH LA ID MY PH LK IN NP BD MV MX CU DO JM BS CR PA GT BZ HN NI SV CO EC PE BO BR VE PY KE TZ UG RW ET MG SN CI GH ZA NA BW ZW ZM MZ FJ PF NC MM');
hg({deng:1},'SG TW MU SC CV RE GP MQ PF NC CU DO MX');
const PALU={TH:'Risque très faible, seulement en forêt près des frontières : pas de traitement préventif pour un séjour classique.',VN:'Pas de risque en ville, dans le delta du Mékong et sur la côte ; risque en forêt des hauts plateaux.',KH:'Pas de risque à Phnom Penh, Siem Reap et Angkor ; risque en zones forestières.',LA:'Risque surtout dans le sud et en forêt.',ID:'Pas de risque à Bali, Java et Lombok ; risque élevé en Papouasie et dans l\'est.',MY:'Risque minime en Malaisie péninsulaire ; présent à Bornéo en forêt.',PH:'Risque à Palawan et dans certaines zones rurales du sud.',IN:'Risque variable selon les régions et la saison, plus élevé dans l\'est et pendant la mousson.',NP:'Risque faible dans le Teraï (plaine) ; pas de risque à Katmandou ni en montagne.',BD:'Risque dans les zones frontalières et collinaires.',MM:'Risque en zones rurales et frontalières.',LK:'Pas de paludisme depuis 2016.',MV:'Pas de paludisme.',MX:'Risque très faible, limité à quelques zones rurales (Chiapas).',DO:'Risque faible, surtout près de la frontière avec Haïti.',CR:'Risque très faible.',PA:'Risque dans l\'est (Darién) et la côte caraïbe rurale.',GT:'Risque dans certaines zones rurales basses.',HN:'Risque, notamment sur la côte caraïbe et les îles de la Baie.',CO:'Risque en zones rurales et amazoniennes, pas à Bogotá, Medellín ni Carthagène.',EC:'Risque en Amazonie ; pas aux Galápagos, à Quito ni dans les Andes.',PE:'Risque en Amazonie (Iquitos, Puerto Maldonado) ; pas à Lima, Cusco ni au Machu Picchu.',BO:'Risque en Amazonie ; pas sur l\'Altiplano (La Paz, Uyuni).',BR:'Risque en Amazonie ; pas à Rio, São Paulo, sur la côte ni aux chutes d\'Iguaçu.',VE:'Risque dans plusieurs régions.',KE:'Risque dans tout le pays sauf à Nairobi et en altitude : traitement préventif conseillé pour un safari ou la côte.',TZ:'Risque dans tout le pays, Zanzibar compris : traitement préventif conseillé.',UG:'Risque élevé partout.',RW:'Risque, sauf en altitude.',ET:'Risque en dessous de 2 500 m ; pas à Addis-Abeba.',MG:'Risque, surtout sur les côtes.',SN:'Risque élevé, surtout pendant la saison des pluies.',CI:'Risque élevé partout.',GH:'Risque élevé partout.',ZA:'Risque saisonnier dans le parc Kruger et au nord-est ; pas au Cap ni sur la route des Jardins.',NA:'Risque au nord (Caprivi, Etosha nord) en saison des pluies.',BW:'Risque au nord (delta de l\'Okavango, Chobe).',ZW:'Risque, notamment dans la vallée du Zambèze et aux chutes Victoria.',ZM:'Risque élevé partout.',MZ:'Risque élevé partout.',GF:'Risque dans l\'intérieur et le long des fleuves.'};
const FJ_OBL='GF CI GH CM GA CG CD CF TG BF ML NE'.split(' '),FJ_REC='BR CO EC PE BO VE PA KE UG RW ET SN TZ'.split(' ');
const FJ_TXT={BR:'Conseillée pour une grande partie du pays (Amazonie, intérieur, parfois Rio et São Paulo).',CO:'Conseillée hors Bogotá, Medellín et la côte caraïbe.',EC:'Conseillée pour l\'Amazonie, pas pour Quito, les Andes ni les Galápagos.',PE:'Conseillée pour l\'Amazonie, pas pour Lima, Cusco ni le Machu Picchu.',BO:'Conseillée pour l\'Amazonie et les basses terres.',PA:'Conseillée pour l\'est du pays.',TZ:'Pas exigée en venant de France ; conseillée seulement dans de rares cas.',KE:'Conseillée hors Nairobi et la côte.'};
const ALT={PE:'Cusco (3 400 m) et le Machu Picchu',BO:'La Paz (3 600 m) et Uyuni',NP:'les treks en altitude',EC:'Quito (2 850 m)',CN:'le Tibet',IN:'le Ladakh',TZ:'le Kilimandjaro',CL:'l\'Altiplano et San Pedro de Atacama'};
function healthHTML(cc){
  if(!cc||cc==='FR')return '';const h=H[cc]||{g:'unk'};const V=['Vaccins habituels à jour (diphtérie, tétanos, polio, rougeole)'];
  if(h.hA||h.g==='unk')V.push('Hépatite A conseillée');if(h.ty)V.push('Typhoïde conseillée si séjour en zone rurale ou hygiène précaire');
  if(FJ_OBL.includes(cc)||cc==='GF')V.push('Fièvre jaune <b>obligatoire</b> (certificat demandé à l\'arrivée), dans un centre agréé');
  else if(FJ_REC.includes(cc))V.push('Fièvre jaune : '+(FJ_TXT[cc]||'conseillée selon les régions visitées')+' Vaccin uniquement en centre agréé, au moins 10 jours avant le départ');
  if(['TH','VN','KH','LA','ID','PH','IN','NP','LK','MM','BD','CN'].includes(cc))V.push('Encéphalite japonaise : seulement pour un long séjour en zone rurale');
  if(h.g==='tro')V.push('Rage : à envisager pour un long séjour, un trek isolé ou avec des enfants. Ne caressez pas les animaux errants');
  const pal=PALU[cc]||(h.g==='tro'?'Risque possible selon les régions : demandez conseil.':'Pas de paludisme.');
  const palRisk=!/^Pas de paludisme|^Pas de risque/.test(pal)&&PALU[cc]!==undefined;
  const K=['Votre traitement habituel en quantité suffisante, avec l\'ordonnance (en DCI)','Paracétamol','Pansements, désinfectant, crème antibiotique','Anti-diarrhéique (racécadotril) et sachets de réhydratation','Crème solaire et après-soleil','Antihistaminique (allergies, piqûres)','Médicament contre le mal des transports si besoin'];
  if(h.deng||palRisk)K.push('Répulsif cutané pour zones tropicales (DEET 30 à 50 % ou icaridine 20 à 25 %), et vêtements longs le soir');
  if(h.g==='tro'||h.g==='unk')K.push('Comprimés pour désinfecter l\'eau ou gourde filtrante','Gel hydroalcoolique');
  if(ALT[cc])K.push('Mal d\'altitude pour '+ALT[cc]+' : montez progressivement et demandez conseil à votre médecin');
  const rows=[['💉','Vaccins',`<ul>${V.map(v=>`<li>${v}</li>`).join('')}</ul>`],
    ['🦟','Paludisme',esc(pal)+(palRisk?' Un traitement préventif se discute en consultation voyage selon votre itinéraire.':'')],
    ['🌡','Dengue et moustiques',h.deng?'Dengue présente (moustiques actifs le jour). Protégez-vous des piqûres. En cas de fièvre, <b>paracétamol uniquement</b> : pas d\'aspirine ni d\'ibuprofène, et consultez.':'Risque faible.'],
    ['🧳','Trousse à pharmacie',`<ul>${K.map(v=>`<li>${esc(v)}</li>`).join('')}</ul>`],
    ['🏥','Assurance',(EUH.includes(cc)?'Carte européenne d\'assurance maladie (gratuite sur ameli.fr), plus une assistance rapatriement (souvent incluse avec votre carte bancaire).':'Assurance voyage avec frais médicaux et rapatriement indispensable : les soins peuvent coûter très cher. Vérifiez ce que couvre votre carte bancaire.')]];
  return `<div class="hlt">${rows.map(([i,l,v])=>`<div><span>${i}</span><b>${l}</b><div>${v}</div></div>`).join('')}</div>
  <p class="pn" style="margin-top:10px">${h.g==='tro'||FJ_OBL.includes(cc)||FJ_REC.includes(cc)||palRisk?'<b>Prenez rendez-vous dans un centre de vaccinations internationales 4 à 6 semaines avant le départ.</b> ':''}Informations générales, pas un avis médical. Sources : ${A('https://www.pasteur.fr/fr/centre-medical/preparer-son-voyage','Institut Pasteur, préparer son voyage')} · ${A('https://www.diplomatie.gouv.fr/fr/conseils-aux-voyageurs/','France Diplomatie, rubrique Santé du pays')} · ${A('https://www.santepubliquefrance.fr/import/recommandations-sanitaires-pour-les-voyageurs','Recommandations sanitaires aux voyageurs')}</p>`;
}
const EUH='FR DE AT NL BE LU ES PT IT GR IE DK SE FI EE LV LT PL CZ SK HU SI HR RO BG MT CY IS NO CH LI RE MQ GP GF'.split(' ');
const fillH=(id,cc)=>{const el=$(id);if(!el)return;const h=healthHTML(cc);el.innerHTML=h;el.closest('.box').hidden=!h};

/* ---------- pépites des voyageurs ---------- */
function gemsHTML(d){
  if(!d.g||!d.g.length)return '';const G={r:['🍽','Restos que les voyageurs adorent'],l:['📍','Lieux peu connus'],a:['💡','Astuces de voyageurs']};
  const card=x=>`<li><div><b>${esc(x.n)}</b>${x.p?`<span class="gp">${esc(x.p)}</span>`:''}</div>${x.z?`<small class="gz">📍 ${esc(x.z)}</small>`:''}<p>${esc(x.w)}</p>${x.t!=='a'?`<a href="${esc(L.map(x.n+' '+(x.z||d.city)))}" target="_blank" rel="noopener">Voir sur la carte</a>`:''}</li>`;
  return Object.keys(G).map(k=>{const l=d.g.filter(x=>x.t===k);return l.length?`<h3 class="gh">${G[k][0]} ${G[k][1]}</h3><ul class="gems">${l.map(card).join('')}</ul>`:''}).join('')
   +(d.pv&&d.pv.length?`<h3 class="gh">⚠️ Pièges à éviter</h3><ul class="pv">${d.pv.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`:'')
   +`<p class="pn">Sélection faite à partir d'avis de voyageurs, de forums (Routard, Reddit, TripAdvisor), de blogs et de recommandations d'habitants, vérifiée en ${esc(d.gv||'2026')}. Horaires et ouverture à revérifier avant d'y aller.</p>`;
}
/* ---------- branchements ---------- */
{const _rd=renderDest;renderDest=function(id){const r=_rd(id);const d=D.find(x=>x.id===id);if(d){fillH('hD',d.cc);{const g=$('dGem');if(g){const h=gemsHTML(d);g.innerHTML=h;g.closest('.box').hidden=!h}}const b=$('dBk');if(b){const h=destBookHTML(d);b.innerHTML=h;b.closest('.box').hidden=!h}}return r}}
{const _rq=renderQuery;renderQuery=async function(q){const r=await _rq(q);if(curQ)fillH('hQ',String(curQ.cc||'').toUpperCase());return r}}
{const _rc=renderCountry;renderCountry=async function(cc){const r=await _rc(cc);fillH('hC',String(cc).split('~')[0].toUpperCase());return r}}
{const _rt=renderTrip;renderTrip=function(id){const r=_rt(id);const t=trips[id];if(t){const d=D.find(x=>x.id===t.dest);fillH('hT',t.cc||(d&&d.cc)||'');renderTripBook(id)}return r}}
