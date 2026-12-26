/* Carte hors ligne du voyage et calcul de l'indemnisation des vols retardés ou annulés */

/* ---------- carte hors ligne (OpenFreeMap + MapLibre) ---------- */
const MLV='4.7.1',ML_JS=`https://cdn.jsdelivr.net/npm/maplibre-gl@${MLV}/dist/maplibre-gl.js`,ML_CSS=`https://cdn.jsdelivr.net/npm/maplibre-gl@${MLV}/dist/maplibre-gl.css`;
const OFM='https://tiles.openfreemap.org/styles/liberty',MC='nv-map';
let mlP=null;
function loadML(){if(window.maplibregl)return Promise.resolve();if(mlP)return mlP;
  mlP=new Promise((ok,ko)=>{const l=document.createElement('link');l.rel='stylesheet';l.href=ML_CSS;document.head.appendChild(l);const s=document.createElement('script');s.src=ML_JS;s.onload=()=>{
    maplibregl.addProtocol('cached',async(p,ab)=>{const url=p.url.replace(/^cached:\/\//,'');const c=await caches.open(MC);let r=await c.match(url);
      if(!r){r=await fetch(url,{signal:ab&&ab.signal});if(!r.ok)throw new Error('HTTP '+r.status);c.put(url,r.clone()).catch(()=>{})}
      return {data:p.type==='json'?await r.json():await r.arrayBuffer()}});ok()};s.onerror=()=>{mlP=null;ko(new Error('maplibre'))};document.head.appendChild(s)});return mlP}
async function getStyle(){const c=await caches.open(MC);let r=await c.match('__style');if(r&&navigator.onLine===false)return r.json();
  try{const st=await (await fetch(OFM)).json();const v=st.sources.openmaptiles;
    if(v&&v.url){const tj=await (await fetch(v.url)).json();st.sources.openmaptiles={type:'vector',tiles:tj.tiles,minzoom:tj.minzoom||0,maxzoom:tj.maxzoom||14,attribution:'© OpenFreeMap © OpenMapTiles © OpenStreetMap'}}
    await c.put('__style',new Response(JSON.stringify(st),{headers:{'content-type':'application/json'}}));return st}catch(e){if(r)return r.json();throw e}}
const pfx=st=>{const s=JSON.parse(JSON.stringify(st));const P=u=>u.startsWith('cached://')?u:'cached://'+u;
  for(const k in s.sources){const so=s.sources[k];if(so.tiles)so.tiles=so.tiles.map(P);if(so.url)so.url=P(so.url)}
  if(s.glyphs)s.glyphs=P(s.glyphs);if(typeof s.sprite==='string')s.sprite=P(s.sprite);else if(Array.isArray(s.sprite))s.sprite=s.sprite.map(x=>({...x,url:P(x.url)}));return s};
const t2x=(lon,z)=>Math.floor((lon+180)/360*2**z),t2y=(lat,z)=>{const r=lat*Math.PI/180;return Math.floor((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*2**z)};
function tilesFor(b,z){const n=2**z,x0=Math.max(0,t2x(b[0],z)),x1=Math.min(n-1,t2x(b[2],z)),y0=Math.max(0,t2y(b[3],z)),y1=Math.min(n-1,t2y(b[1],z)),o=[];for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)o.push([z,x,y]);return o}
const boxAround=(lat,lon,km)=>{const dl=km/111,dn=km/(111*Math.cos(lat*Math.PI/180));return [lon-dn,lat-dl,lon+dn,lat+dl]};
const kmd=(a,b,c,d)=>{const R=6371,p=Math.PI/180,x=Math.sin((c-a)*p/2)**2+Math.cos(a*p)*Math.cos(c*p)*Math.sin((d-b)*p/2)**2;return 2*R*Math.asin(Math.sqrt(x))};
async function pointsFor(t){
  const d=D.find(x=>x.id===t.dest);const place=d?d.city:t.place;const cc=d?d.cc:(t.cc||'');const P=[];
  const g=place?await LIVE.geo(place,cc).catch(()=>null):null;if(!g)return {P,g:null};
  P.push({n:place,k:'c',lat:g.lat,lon:g.lon});
  const q=[];(t.items||[]).forEach(it=>{if(/Hôtel|Airbnb/.test(it.type)&&it.name)q.push({n:it.name,k:'h'})});
  (t.acts||[]).forEach(a=>{if(a.t)q.push({n:a.t.replace(/\s*\(.*?\)\s*/g,' ').split(/ [–-] | : /)[0].trim(),k:'a'})});
  if(t.rt&&t.rt.stops)t.rt.stops.forEach(s=>q.push({n:typeof s==='string'?s:(s.n||s.name||''),k:'s'}));
  const seen=new Set();
  const NM='https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=fr';
  for(const x of q.slice(0,15)){if(!x.n||seen.has(x.n))continue;seen.add(x.n);
    const vb=t.rt?'':`&viewbox=${g.lon-.9},${g.lat+.9},${g.lon+.9},${g.lat-.9}&bounded=1`;
    for(const qq of [x.n,x.n+' '+place]){try{const r=await (await fetch(`${NM}&q=${E(qq)}${vb}`)).json();await new Promise(z=>setTimeout(z,1100));
      if(r&&r[0]){const lat=+r[0].lat,lon=+r[0].lon;if(kmd(g.lat,g.lon,lat,lon)<(t.rt?900:100)){P.push({n:x.n,k:x.k,lat,lon});break}}}catch(e){}}}
  return {P,g};
}
async function downloadMap(id,btn){
  const t=trips[id];if(!t)return;const st=$('tMapS');const say=h=>{if(st)st.innerHTML=h};
  if(!navigator.onLine){say('<span class="warn">Pas de réseau : téléchargez la carte avant de partir, en wifi.</span>');return}
  btn.disabled=true;say('Recherche de l\'hôtel et des activités sur la carte…');
  try{await loadML();const style=await getStyle();const {P,g}=await pointsFor(t);if(!g)throw new Error('lieu');
    const lats=P.map(p=>p.lat),lons=P.map(p=>p.lon);const B=[Math.min(...lons),Math.min(...lats),Math.max(...lons),Math.max(...lats)];
    const pad=t.rt?.3:.05;const W=[B[0]-pad,B[1]-pad,B[2]+pad,B[3]+pad];const set=new Map();const add=a=>a.forEach(k=>set.set(k.join('/'),k));
    let zmax=12;for(let z=0;z<=12;z++){const n=tilesFor(W,z);if(n.length>350){zmax=z-1;break}add(n)}
    for(const p of P){const r=p.k==='c'?(t.rt?3:7):1.2;for(let z=Math.max(zmax+1,10);z<=14;z++)add(tilesFor(boxAround(p.lat,p.lon,r),z))}
    const vt=style.sources.openmaptiles.tiles[0];const urls=[...set.values()].map(([z,x,y])=>vt.replace('{z}',z).replace('{x}',x).replace('{y}',y));
    const rs=Object.values(style.sources).find(s=>s.type==='raster'&&s.tiles);if(rs)for(let z=0;z<=Math.min(rs.maxzoom||6,6);z++)tilesFor(W,z).forEach(([z1,x,y])=>urls.push(rs.tiles[0].replace('{z}',z1).replace('{x}',x).replace('{y}',y)));
    const fonts=new Set();style.layers.forEach(l=>{const f=l.layout&&l.layout['text-font'];if(Array.isArray(f)&&f.every(x=>typeof x==='string'))fonts.add(f.join(','))});
    const cc=(D.find(x=>x.id===t.dest)||{}).cc||t.cc||'';const xr={TH:[3584],AE:[1536,1792],MA:[1536],TN:[1536],EG:[1536],JO:[1536],OM:[1536],QA:[1536],IL:[1280],GR:[768],CY:[768],RU:[1024],UA:[1024],BG:[1024],RS:[1024],LK:[3328,3584],IN:[2304],GE:[4096],AM:[1280]}[cc]||[];
    for(const f of fonts)for(const s of [0,256,512,768,1024,7936,8192,...xr])urls.push(style.glyphs.replace('{fontstack}',E(f)).replace('{range}',`${s}-${s+255}`));
    const sp=typeof style.sprite==='string'?[style.sprite]:(style.sprite||[]).map(x=>x.url);sp.forEach(u=>['.json','.png','@2x.json','@2x.png'].forEach(e=>urls.push(u+e)));
    const c=await caches.open(MC);let done=0,bytes=0,fail=0;const N=urls.length;
    const work=async()=>{while(urls.length){const u=urls.shift();try{let r=await c.match(u);if(!r){r=await fetch(u);if(r.ok||r.status===204){const b=await r.clone().arrayBuffer();bytes+=b.byteLength;await c.put(u,r)}else fail++}else bytes+=+(r.headers.get('content-length')||0)}catch(e){fail++}
      done++;if(done%10===0||done===N)say(`Téléchargement de la carte : ${Math.round(done/N*100)} % (${(bytes/1048576).toFixed(1)} Mo)`)}};
    await Promise.all([1,2,3,4].map(work));
    store.set('map:'+id,{P,W,zmax,n:N,mb:+(bytes/1048576).toFixed(1),t:Date.now(),fail});
    showMap(id,true);toast(`Carte hors ligne enregistrée : ${N} morceaux, ${(bytes/1048576).toFixed(1)} Mo.`)}
  catch(e){say('<span class="warn">Téléchargement impossible pour le moment. Réessayez en wifi.</span>')}
  btn.disabled=false;
}
let tmap=null,tmapK='';try{new ResizeObserver(()=>{if(tmap)tmap.resize()}).observe(document.getElementById('tMapC'))}catch(e){}
async function showMap(id,force){
  const m=store.get('map:'+id,null),box=$('tMapC'),st=$('tMapS');if(!box)return;
  const K=id+':'+(m?m.t:0);if(!force&&K===tmapK&&(tmap||!m))return;tmapK=K;
  if(tmap){try{tmap.remove()}catch(e){}tmap=null}
  if(!m){box.hidden=true;st.innerHTML='Téléchargez la carte de la zone avant de partir (en wifi) : elle marchera ensuite sans réseau ni forfait, avec votre position GPS.';$('tMapB').textContent='⬇ Télécharger la carte hors ligne';$('tMapX').hidden=true;return}
  st.innerHTML=`✅ Carte enregistrée le ${new Date(m.t).toLocaleDateString('fr-FR')} · ${m.mb} Mo · disponible sans réseau.${m.fail>5?' Quelques zones n\'ont pas pu être téléchargées.':''}`;$('tMapB').textContent='↻ Mettre à jour la carte';$('tMapX').hidden=false;box.hidden=false;
  try{await loadML();const st2=await getStyle();
    tmap=new maplibregl.Map({container:'tMapC',style:pfx(st2),bounds:[[m.W[0],m.W[1]],[m.W[2],m.W[3]]],fitBoundsOptions:{padding:30},maxZoom:18,attributionControl:{compact:true}});
    tmap.addControl(new maplibregl.NavigationControl({showCompass:false}),'top-right');
    tmap.addControl(new maplibregl.GeolocateControl({positionOptions:{enableHighAccuracy:true},trackUserLocation:true}),'top-right');
    const IC={c:'📍',h:'🏨',a:'⭐',s:'🚗'};
    m.P.forEach(p=>{const el=document.createElement('div');el.className='mpin';el.textContent=IC[p.k]||'•';new maplibregl.Marker({element:el}).setLngLat([p.lon,p.lat]).setPopup(new maplibregl.Popup({offset:14}).setText(p.n)).addTo(tmap)});
  }catch(e){box.innerHTML='<p class="mut" style="padding:12px">La carte ne peut pas s\'afficher : ouvrez-la une fois avec du réseau.</p>'}
}
document.addEventListener('click',async e=>{
  if(e.target.closest('#tMapB')){const id=location.hash.slice(3);downloadMap(id,e.target.closest('#tMapB'))}
  if(e.target.closest('#tMapX')){const id=location.hash.slice(3);localStorage.removeItem('map:'+id);const left=Object.keys(localStorage).some(k=>k.startsWith('map:'));if(!left)await caches.delete(MC);showMap(id,true);toast('Carte hors ligne supprimée de cet appareil.')}
});

/* ---------- indemnisation vol retardé, annulé ou refus d'embarquement (règlement CE 261/2004) ---------- */
const EU261='FR DE AT NL BE LU ES PT IT GR IE DK SE FI EE LV LT PL CZ SK HU SI HR RO BG MT CY IS NO CH LI RE MQ GP GF YT MF'.split(' ');
const apFind=q=>{q=String(q||'').trim();if(!q||!AP.length)return null;const u=q.toUpperCase();return AP.find(a=>a[0]===u)||AP.find(a=>norm(a[4])===norm(q))||AP.find(a=>norm(a[4]).startsWith(norm(q)))||null};
async function ccOf(a){if(a[5])return a[5];try{const r=await (await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=3&lat=${a[1]}&lon=${a[2]}`)).json();if(r&&r.address&&r.address.country_code)return r.address.country_code.toUpperCase()}catch(e){}return ''}
function indemOpen(tid){
  let ov=$('inOv');if(!ov){ov=document.createElement('div');ov.id='inOv';ov.className='dlg';ov.innerHTML=`<div class="osbox"><button type="button" class="ax" aria-label="Fermer">×</button><h2>✈ Vol retardé ou annulé : combien la compagnie vous doit</h2>
  <form id="inF" class="inf">
   <label>Aéroport de départ<input name="from" placeholder="Ex. LUX ou Luxembourg" autocomplete="off" required></label>
   <label>Aéroport d'arrivée (destination finale)<input name="to" placeholder="Ex. FNC ou Funchal" autocomplete="off" required></label>
   <label>Problème<select name="pb"><option value="r">Retard</option><option value="a">Annulation</option><option value="s">Refus d'embarquement (surbooking)</option></select></label>
   <label data-w="r">Retard à l'arrivée finale<select name="del"><option value="1">Moins de 2 h</option><option value="2">Entre 2 et 3 h</option><option value="3">Entre 3 et 4 h</option><option value="4">4 h ou plus</option><option value="9">Je ne suis pas parti du tout</option></select></label>
   <label data-w="a">Prévenu de l'annulation<select name="pre"><option value="14">14 jours ou plus avant</option><option value="7">Entre 7 et 13 jours avant</option><option value="0" selected>Moins de 7 jours avant (ou à l'aéroport)</option></select></label>
   <label data-w="a">Vol de remplacement proposé<select name="alt"><option value="no">Aucun / je me suis fait rembourser</option><option value="ok">Oui, à peu près aux mêmes horaires (± 1 à 2 h)</option><option value="late">Oui, mais arrivée bien plus tard (plus de 2 h)</option></select></label>
   <label>Raison donnée par la compagnie<select name="why"><option value="t">Problème technique, équipage, retard d'un vol précédent</option><option value="g">Grève du personnel de la compagnie</option><option value="x">Météo extrême, contrôle aérien, grève externe, sécurité</option><option value="u">Aucune / je ne sais pas</option></select></label>
   <label>Compagnie<input name="air" placeholder="Ex. Luxair"></label>
   <label class="chk"><input type="checkbox" name="euair" checked> Compagnie européenne (Luxair, Air France, Ryanair, easyJet, Lufthansa…)</label>
   <label>Numéro de vol<input name="fl" placeholder="Ex. LG 1234"></label><label>Date du vol<input name="dt" type="date"></label>
   <label>Passagers concernés<input name="pax" type="number" min="1" max="9" value="1"></label><label>N° de réservation<input name="ref" placeholder="Ex. ABC123"></label>
   <label>Vos nom et prénom (pour la lettre)<input name="nm" autocomplete="name"></label>
   <button class="btn pri" type="submit">Calculer</button></form><div id="inR"></div></div>`;
    document.body.appendChild(ov);ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('.ax'))ov.hidden=true});
    const F=$('inF');const sh=()=>F.querySelectorAll('[data-w]').forEach(l=>l.hidden=l.dataset.w!==F.pb.value);F.pb.addEventListener('change',sh);sh();
    F.addEventListener('submit',e=>{e.preventDefault();indemCalc()});}
  ov.hidden=false;$('inR').innerHTML='';const F=$('inF');const t=trips[tid];
  if(t){const v=(t.items||[]).find(i=>i.type==='Vol');if(v){const m=(v.name||'').match(/\b([A-Z0-9]{2})\s?(\d{1,4})\b/);if(m)F.fl.value=m[1]+' '+m[2];const a=(v.name||'').match(/\b(Luxair|Air France|Ryanair|easyJet|Lufthansa|KLM|Transavia|Vueling|Iberia|TAP|Swiss|Brussels Airlines|Wizz Air|Volotea|Condor|Eurowings|ITA)\b/i);if(a)F.air.value=a[1];if(v.ref)F.ref.value=v.ref}
    if(t.dep&&!F.dt.value)F.dt.value=t.dep;F.pax.value=t.pax||1;const d=D.find(x=>x.id===t.dest);if(d&&d.iata&&!F.to.value)F.to.value=String(d.iata).split(/[ ,\/]/)[0];if(!F.from.value)F.from.value='LUX'}
}
async function indemCalc(){
  const F=$('inF'),R=$('inR');const a=apFind(F.from.value),b=apFind(F.to.value);
  if(!a||!b){R.innerHTML='<p class="warn">Aéroport non reconnu : tapez le code à 3 lettres (LUX, CDG, FNC…) ou le nom de la ville.</p>';return}
  R.innerHTML='<p class="mut">Calcul…</p>';
  const km=Math.round(kmd(a[1],a[2],b[1],b[2]));const [ca,cb]=await Promise.all([ccOf(a),ccOf(b)]);
  const fromEU=EU261.includes(ca),toEU=EU261.includes(cb),fromUK=ca==='GB',euair=F.euair.checked;
  const law=fromEU||(toEU&&euair)?'eu':fromUK||(cb==='GB'&&euair)?'uk':null;
  const intra=fromEU&&toEU;let base=km<=1500?250:(km<=3500||intra)?400:600;const ukv={250:'220 £',400:'350 £',600:'520 £'};
  const pb=F.pb.value,why=F.why.value,pax=Math.max(1,+F.pax.value||1);let pct=1,ok=true,msg=[];
  if(!law){ok=false;msg.push(`Ce trajet (${ca||'?'} → ${cb||'?'}) n'est pas couvert par la règle européenne : il faut partir d'un aéroport de l'Union européenne (ou d'Islande, Norvège, Suisse), ou y arriver avec une compagnie européenne.`)}
  if(pb==='r'){const dl=+F.del.value;if(dl<3&&dl!==9){ok=false;msg.push('L\'indemnité n\'est due qu\'à partir de 3 h de retard à l\'arrivée finale (moment où une porte de l\'avion s\'ouvre).')}else if(dl===3&&base===600&&!intra){pct=.5;msg.push('Vol de plus de 3 500 km avec un retard entre 3 et 4 h : l\'indemnité est réduite de moitié.')}
    if(dl>=2)msg.push('Dès 2 h d\'attente (vols courts), 3 h (moyens) ou 4 h (longs) au départ, la compagnie doit fournir repas, boissons et, si besoin, l\'hôtel et le transport. Gardez tous les tickets de vos dépenses.');if(dl>=4||dl===9)msg.push('Avec 5 h de retard ou plus, vous pouvez renoncer au vol et vous faire rembourser le billet.')}
  if(pb==='a'){const pr=+F.pre.value,alt=F.alt.value;if(pr>=14){ok=false;msg.push('Prévenu 14 jours ou plus avant : pas d\'indemnité, mais vous avez droit au remboursement ou à un autre vol.')}
    else if(alt==='ok'){ok=false;msg.push('Si le vol de remplacement partait au plus tôt 1 h (moins de 7 jours) ou 2 h (7 à 13 jours) avant et arrivait au plus 2 h ou 4 h après l\'horaire prévu, il n\'y a pas d\'indemnité. Si les écarts sont plus grands, choisissez « arrivée bien plus tard ».')}
    else if(alt==='late'&&base===600&&!intra){msg.push('Si votre vol de remplacement est arrivé moins de 4 h après l\'heure prévue, la compagnie peut réduire l\'indemnité de moitié.')}
    msg.push('En plus de l\'indemnité, vous avez le choix entre le remboursement du billet et un autre vol, et la compagnie doit vous prendre en charge (repas, hôtel) en attendant.')}
  if(pb==='s')msg.push('Refus d\'embarquement contre votre gré : l\'indemnité est due tout de suite, en plus d\'un autre vol ou du remboursement.');
  if(why==='x'&&pb!=='s'){ok=false;msg.push('Météo extrême, contrôle aérien, grève hors compagnie ou sécurité sont des « circonstances extraordinaires » : pas d\'indemnité. Demandez quand même la raison exacte par écrit : les compagnies l\'invoquent souvent à tort, et un problème technique ou une grève de leur propre personnel ne compte pas.')}
  if(why==='g')msg.push('Une grève du personnel de la compagnie n\'est pas une circonstance extraordinaire (Cour de justice de l\'UE, 2021) : l\'indemnité est due.');
  const unit=law==='uk'?ukv[base]:Math.round(base*pct)+' €';const tot=law==='uk'?`${pax} × ${ukv[base]}`:eur(Math.round(base*pct)*pax);
  const head=ok?`<div class="inok"><b>${law==='uk'?'Règle britannique (UK261)':'Règlement européen 261/2004'}</b><span class="inm">${tot}</span><small>${unit} par passager · distance ${km.toLocaleString('fr-FR')} km (${a[0]} ${esc(a[4])} → ${b[0]} ${esc(b[4])})</small></div>`
    :`<div class="inno"><b>Pas d'indemnité forfaitaire a priori</b><small>Distance ${km.toLocaleString('fr-FR')} km (${a[0]} → ${b[0]})</small></div>`;
  const air=F.air.value||'[compagnie]',fl=F.fl.value||'[numéro de vol]',dt=F.dt.value?fmt(F.dt.value):'[date]',nm=F.nm.value||'[vos nom et prénom]',ref=F.ref.value||'[n° de réservation]';
  const what=pb==='r'?`a atterri avec plus de 3 heures de retard à destination finale`:pb==='a'?`a été annulé moins de 14 jours avant le départ`:`m'a été refusé à l'embarquement contre mon gré`;
  const L=`Objet : Demande d'indemnisation — vol ${fl} du ${dt} — réservation ${ref}

Madame, Monsieur,

Je soussigné(e) ${nm}, passager du vol ${fl} opéré par ${air} le ${dt} entre ${a[4]} (${a[0]}) et ${b[4]} (${b[0]}), vous informe que ce vol ${what}.

Conformément au règlement (CE) n° 261/2004 du Parlement européen et du Conseil${pb==='r'?', tel qu\'interprété par la Cour de justice de l\'Union européenne (arrêts Sturgeon, C-402/07, et Nelson, C-581/10)':''}, je vous demande le versement de l'indemnité forfaitaire de ${unit} par passager, soit ${tot} pour ${pax} passager${pax>1?'s':''}, la distance du vol étant de ${km.toLocaleString('fr-FR')} km.

Si vous estimez que ce${pb==='s'?' refus':pb==='a'?'tte annulation':' retard'} résulte de circonstances extraordinaires, je vous remercie de m'en communiquer la nature précise et les justificatifs.

Je vous demande également le remboursement des frais engagés pendant l'attente (justificatifs joints).

Je vous remercie de procéder au règlement dans un délai de 30 jours, par virement sur le compte dont je vous transmettrai les coordonnées à votre demande. À défaut, je saisirai le médiateur compétent ou la juridiction compétente.

Veuillez agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

${nm}
Pièces jointes : carte d'embarquement, confirmation de réservation, justificatifs de frais.`;
  R.innerHTML=`${head}<ul class="inl">${msg.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
   ${ok?`<h3>Votre lettre de réclamation</h3><textarea id="inL" rows="14" aria-label="Lettre">${esc(L)}</textarea>
   <div class="abtn"><button type="button" class="btn pri" id="inC">Copier la lettre</button>${A(L.length?`https://www.google.com/search?q=${E(air+' formulaire réclamation indemnisation retard vol CE 261')}`:'#','Trouver le formulaire de la compagnie')}<a class="btn" href="mailto:?subject=${E('Demande d\'indemnisation — vol '+fl+' du '+dt)}&body=${E(L)}">Ouvrir dans les mails</a></div>
   <ol class="inl"><li>Envoyez la demande via le formulaire en ligne de la compagnie (plus rapide qu'un mail) avec la carte d'embarquement. Gardez une copie.</li><li>Sans réponse sous 2 mois, ou en cas de refus : saisissez gratuitement un médiateur. En France, c'est la ${A('https://www.mtv.travel','Médiation Tourisme et Voyage')} ; depuis le Luxembourg, la Direction de l'aviation civile. Pour les autres pays, voir le ${A('https://europa.eu/youreurope/citizens/travel/passenger-rights/air/index_fr.htm','site L\'Europe est à vous')}.</li><li>Dernier recours : la procédure européenne de règlement des petits litiges (moins de 5 000 €), sans avocat.</li></ol>
   <p class="pn">Délai pour réclamer : 5 ans en France, il varie dans les autres pays (2 ans en Allemagne, 6 ans au Royaume-Uni). Faites-le vite.</p>`:''}
   <p class="pn">Calcul indicatif selon le règlement CE 261/2004 et la jurisprudence de la Cour de justice de l'UE. Ce n'est pas un avis juridique.</p>`;
  const cb2=$('inC');if(cb2)cb2.onclick=async()=>{const v=$('inL').value;try{await navigator.clipboard.writeText(v);toast('Lettre copiée.')}catch(e){$('inL').select();document.execCommand('copy');toast('Lettre copiée.')}};
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-indem]');if(b)indemOpen(b.dataset.indem||location.hash.slice(3))});

/* ---------- branchements ---------- */
{const _rt=renderTrip;renderTrip=function(id){const r=_rt(id);const s=$('vT').querySelector('.tstrip');if(s&&!s.querySelector('[data-indem]'))s.insertAdjacentHTML('beforeend',`<button type="button" class="btn sm" data-indem>✈ Vol retardé ou annulé ?</button>`);if(trips[id])showMap(id);return r}}
