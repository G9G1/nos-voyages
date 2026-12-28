/* Réservation par menus (vols, train, logement, voiture, van, activités, Club Med, restos, vidéos),
   aéroports, gares, Club Med, barre dates/budget sur chaque fiche, incontournables */

/* ---------- aéroports ---------- */
const AIRS=[['LUX','Luxembourg'],['FRA','Francfort'],['HHN','Francfort-Hahn'],['SCN','Sarrebruck'],['ETZ','Metz-Nancy'],['BRU','Bruxelles'],['CRL','Bruxelles-Charleroi'],['CDG','Paris Charles-de-Gaulle'],['ORY','Paris Orly'],['BVA','Paris Beauvais'],['SXB','Strasbourg'],['BSL','Bâle-Mulhouse'],['CGN','Cologne-Bonn'],['DUS','Düsseldorf'],['AMS','Amsterdam']];
if(!S.air)S.air='LUX';
const airName=c=>(AIRS.find(a=>a[0]===c)||[c,c])[1];
let AP=[];{const go=()=>fetch('airports.json?v=1798131500').then(r=>r.json()).then(j=>{AP=j}).catch(()=>{});if(document.readyState==='complete')setTimeout(go,800);else addEventListener('load',()=>(window.requestIdleCallback||setTimeout)(go,{timeout:2500}))}
const kmBetween=(a,b,c,d)=>{const R=6371,r=x=>x*Math.PI/180,dl=r(c-a),dn=r(d-b);return 2*R*Math.asin(Math.sqrt(Math.sin(dl/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(dn/2)**2))};
function nearAirport(lat,lon){
  if(!AP.length||lat==null)return null;let best=null,bd=1e9,bl=null,bld=1e9;
  for(const a of AP){const k=kmBetween(lat,lon,a[1],a[2]);if(k<bd){bd=k;best=a}if(a[3]&&k<bld){bld=k;bl=a}}
  const pick=bl&&bld<140?[bl,bld]:best?[best,bd]:null;return pick&&pick[1]<350?{iata:pick[0][0],city:pick[0][4],km:Math.round(pick[1])}:null;
}

/* ---------- gares ---------- */
const GARES=['Thionville','Metz-Ville','Nancy-Ville','Lorraine TGV','Hettange-Grande','Luxembourg (gare centrale)','Paris Gare de l\'Est','Paris Gare de Lyon','Paris Gare du Nord','Paris Montparnasse','Paris Saint-Lazare','Paris Austerlitz','Paris Bercy','Aéroport Paris-CDG 2 TGV','Marne-la-Vallée Chessy','Lyon Part-Dieu','Lyon Perrache','Lyon Saint-Exupéry TGV','Marseille Saint-Charles','Lille Flandres','Lille Europe','Bordeaux Saint-Jean','Toulouse Matabiau','Nice Ville','Nantes','Rennes','Strasbourg','Reims','Champagne-Ardenne TGV','Dijon Ville','Avignon TGV','Aix-en-Provence TGV','Montpellier Saint-Roch','Grenoble','Annecy','Chambéry','Bourg-Saint-Maurice','Colmar','Mulhouse Ville','Besançon Franche-Comté TGV','Tours','Le Mans','Angers Saint-Laud','La Rochelle','Biarritz','Perpignan','Nîmes','Toulon','Cannes','Bruxelles-Midi','Liège-Guillemins','Genève Cornavin','Bâle SBB','Zurich HB','Lausanne','Francfort Hbf','Sarrebruck Hbf','Mannheim Hbf','Cologne Hbf','Trèves Hbf','Amsterdam Centraal','Milan Centrale','Turin Porta Nuova','Barcelone Sants','Londres St Pancras'];
function attachSug(inp,fetcher,onPick){
  const box=document.createElement('div');box.className='sug sug2';box.hidden=true;inp.parentNode.style.position='relative';inp.parentNode.appendChild(box);inp.setAttribute('autocomplete','off');
  let items=[],sel=-1,seq=0,timer;
  const show=()=>{box.hidden=!items.length;box.innerHTML=items.map((x,i)=>`<button type="button" data-i="${i}" class="${i===sel?'on':''}"><b>${esc(x.label)}</b>${x.sub?`<small>${esc(x.sub)}</small>`:''}</button>`).join('')};
  const pick=x=>{seq++;clearTimeout(timer);items=[];sel=-1;box.hidden=true;inp.value=x.value||x.label;onPick(x)};
  inp.addEventListener('input',()=>{const v=inp.value.trim();const my=++seq;clearTimeout(timer);if(norm(v).length<2){items=[];show();return}
    timer=setTimeout(async()=>{const r=await fetcher(v);if(my!==seq)return;items=r;sel=items.length?0:-1;show()},180)});
  inp.addEventListener('keydown',e=>{if(box.hidden)return;if(e.key==='ArrowDown'){sel=Math.min(items.length-1,sel+1);show();e.preventDefault()}else if(e.key==='ArrowUp'){sel=Math.max(0,sel-1);show();e.preventDefault()}else if(e.key==='Enter'&&items[sel]){e.preventDefault();pick(items[sel])}else if(e.key==='Escape')box.hidden=true});
  box.addEventListener('mousedown',e=>{const b=e.target.closest('button');if(b){e.preventDefault();pick(items[+b.dataset.i])}});
  inp.addEventListener('blur',()=>setTimeout(()=>{box.hidden=true},150));
}
async function stationSug(v){
  const nv=norm(v);const st=GARES.filter(g=>norm(g).split(/[\s\-'()]+/).some(w=>w.startsWith(nv))||norm(g).startsWith(nv)).slice(0,6).map(g=>({label:g,sub:'Gare'}));
  let cities=[];try{const j=await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${E(v)}&count=8&language=fr&format=json`)).json();
    cities=(j.results||[]).filter(g=>['FR','BE','LU','DE','CH','IT','ES','NL','GB','AT'].includes((g.country_code||'').toUpperCase())).slice(0,5).map(g=>({label:g.name,value:g.name,sub:'Gare(s) de '+g.name+' · '+[g.admin2||g.admin1,g.country].filter(Boolean).join(', ')}))}catch(e){}
  const seen=new Set(st.map(x=>norm(x.label)));return [...st,...cities.filter(c=>!seen.has(norm(c.label)))].slice(0,9);
}

/* ---------- Club Med (liste officielle clubmed.fr) ---------- */
// [page, nom, pays, ski?, lat, lon, € par personne et par nuit (estimation)]
const CLUBMED=[
['la-plantation-d-albion-club-med/y','La Plantation d\'Albion','MU',0,-20.21,57.40,280],['la-pointe-aux-canonniers/y','La Pointe aux Canonniers','MU',0,-20.00,57.56,240],
['alpe-d-huez/w','L\'Alpe d\'Huez','FR',1,45.09,6.07,300],['les-arcs-panorama/w','Les Arcs Panorama','FR',1,45.57,6.80,320],['arcs-extreme/y','Arcs Extrême','FR',1,45.57,6.83,280],['avoriaz/y','Avoriaz','FR',1,46.19,6.77,300],
['grand-massif-samoens-morillon/w','Grand Massif Samoëns Morillon','FR',1,46.08,6.72,290],['la-rosiere/w','La Rosière','FR',1,45.63,6.85,300],['la-plagne-2100/y','La Plagne 2100','FR',1,45.53,6.70,300],['peisey-vallandry/w','Peisey-Vallandry','FR',1,45.55,6.77,290],
['serre-chevalier/w','Serre-Chevalier','FR',1,44.94,6.56,270],['tignes/w','Tignes','FR',1,45.47,6.91,320],['val-d-isere/w','Val d\'Isère','FR',1,45.45,6.98,340],['valmorel/w','Valmorel','FR',1,45.46,6.44,280],['val-thorens-sensations/y','Val Thorens Sensations','FR',1,45.30,6.58,330],
['opio-en-provence/y','Opio en Provence','FR',0,43.67,6.98,210],['la-palmyre-atlantique/y','La Palmyre Atlantique','FR',0,45.69,-1.18,170],['cargese/y','Cargèse','FR',0,42.13,8.59,200],['vittel-ermitage/y','Vittel Ermitage','FR',0,48.20,5.94,170],
['saint-moritz-roi-soleil/y','Saint-Moritz Roi Soleil','CH',1,46.49,9.84,380],['pragelato-sestriere/w','Pragelato Sestriere','IT',1,44.98,6.95,270],['cefalu/y','Cefalù','IT',0,38.04,14.03,210],['kamarina-hotel/y','Kamarina','IT',0,36.85,14.42,170],
['magna-marbella/y','Magna Marbella','ES',0,36.49,-4.76,230],['da-balaia/y','Da Balaia','PT',0,37.09,-8.22,180],['gregolimano/y','Gregolimano','GR',0,38.95,23.06,190],
['palmiye/y','Palmiye','TR',0,36.66,30.57,180],['bodrum/y','Bodrum','TR',0,37.05,27.42,190],['turkoise/y','Turkoise','TR',0,37.03,27.35,200],
['marrakech-la-palmeraie/y','Marrakech La Palmeraie','MA',0,31.68,-7.97,170],['agadir/y','Agadir','MA',0,30.40,-9.60,150],['yasmina/y','Yasmina','MA',0,35.68,-5.32,150],
['djerba-la-douce/y','Djerba la Douce','TN',0,33.82,11.03,140],['cap-skirring/y','Cap Skirring','SN',0,12.39,-16.74,180],
['south-africa-beach-and-safari/y','South Africa Beach & Safari','ZA',0,-29.60,31.25,250],['vikela-safari-lodge/y','Vikela Safari Lodge','ZA',0,-24.30,31.70,350],
['seychelles/y','Seychelles','SC',0,-4.33,55.73,380],['kani/y','Kani','MV',0,4.26,73.54,420],['les-villas-de-finolhu/y','Les Villas de Finolhu','MV',0,4.26,73.55,700],
['cancun/y','Cancún','MX',0,21.04,-86.78,240],['ixtapa-pacific/y','Ixtapa Pacific','MX',0,17.65,-101.61,200],['punta-cana/y','Punta Cana','DO',0,18.52,-68.37,220],['miches-playa-esmeralda/y','Michès Playa Esmeralda','DO',0,19.00,-69.03,280],
['les-boucaniers/y','Les Boucaniers','MQ',0,14.44,-60.87,220],['la-caravelle/y','La Caravelle','GP',0,16.22,-61.36,220],['columbus-isle/y','Columbus Isle','BS',0,24.08,-74.53,280],
['rio-das-pedras/y','Rio das Pedras','BR',0,-22.98,-44.15,200],['trancoso/y','Trancoso','BR',0,-16.58,-39.10,220],['lake-paradise/y','Lake Paradise','BR',0,-23.64,-46.75,190],
['quebec-charlevoix/w','Québec Charlevoix','CA',1,47.27,-70.52,280],
['phuket/y','Phuket','TH',0,7.82,98.30,170],['bali/y','Bali','ID',0,-8.80,115.23,190],['bintan-island/y','Bintan Island','ID',0,1.18,104.42,190],['cherating-beach/y','Cherating Beach','MY',0,4.13,103.39,150],['club-med-borneo/y','Borneo','MY',0,5.92,116.08,200],
['kabira-ishigaki/y','Kabira Ishigaki','JP',0,24.45,124.14,220],['tomamu-hokkaido/w','Tomamu Hokkaido','JP',1,43.07,142.63,280],['sahoro-hokkaido/w','Sahoro Hokkaido','JP',1,43.16,142.97,260],['kiroro-grand/w','Kiroro Grand','JP',1,43.08,140.98,300],['kiroro-peak/w','Kiroro Peak','JP',1,43.08,140.99,280],
['beidahu/w','Beidahu','CN',1,43.25,126.21,180],['changbaishan/w','Changbaishan','CN',1,42.06,127.51,190],['yabuli/w','Yabuli','CN',1,44.77,128.46,170],['guilin/y','Guilin','CN',0,25.27,110.29,150],['lijiang/y','Lijiang','CN',0,26.87,100.23,160],['sanya/y','Sanya','CN',0,18.25,109.51,170]
].map(([p,n,cc,ski,lat,lon,pp])=>({p,n,cc,ski,lat,lon,pp,url:'https://www.clubmed.fr/r/'+p}));
const cmIn=(cc,lat,lon)=>CLUBMED.filter(c=>c.cc===cc).map(c=>Object.assign({km:lat!=null?Math.round(kmBetween(lat,lon,c.lat,c.lon)):null},c)).sort((a,b)=>(a.km??0)-(b.km??0));
const CMS=store.get('cm',{});
function cmApply(key,n,pax,lodge,loc){
  const c=CMS[key];if(!c||!c.p||!c.nights)return null;const r=CLUBMED.find(x=>x.p===c.p);if(!r)return null;
  const k=Math.min(n,c.nights),cost=k*pax*r.pp;return {r,k,cost,lodge:Math.round(lodge*(n-k)/n),loc:Math.round(loc*(n-k)/n)};
}

/* ---------- liens ---------- */
const gyg=q=>`https://www.getyourguide.fr/s/?q=${E(q)}`;
/* vraie vidéo TikTok d'une fiche écrite qui montre ce lieu (jamais de recherche Google) */
const TTGEN=new Set('musee museum plage beach vieille vieux ville place parc park national palais palace temple chateau castle cathedrale cathedral eglise church centre center grand grande petit petite mont lac lake pont bridge tour tower jardin garden marche market old town city sainte saint port fort monument quartier site archeologique'.split(' '));
const ttTok=(s,x)=>norm(s).split(/[^a-z0-9]+/).filter(w=>w.length>3&&!TTGEN.has(w)&&!(x&&x.has(w)));
function ttFor(name,city,cc){const n=norm(city||'');const L=D.filter(d=>norm(d.city)===n||norm(d.n)===n);const P=L.length?L:D.filter(d=>cc&&d.cc===cc);const ex=new Set(norm(city||'').split(/[^a-z0-9]+/));
  const t=ttTok(name,ex);if(!t.length)return '';for(const d of P)for(const a of d.a)if(a[4]){const h=new Set(ttTok(a[0]+' '+a[2],ex));if(t.every(w=>h.has(w)))return a[4]}return ''}
const ttLink=(name,city,cc)=>{const u=ttFor(name,city,cc);return u?A(u,'▶ TikTok','tt'):''};
const LK={
  gf:(a,to,s)=>`https://www.google.com/travel/flights?hl=fr&q=${E(`Flights from ${a} to ${to} on ${s.dep} through ${s.ret}`)}`,
  sk:(a,to,s)=>`https://www.skyscanner.fr/transport/vols/${a.toLowerCase()}/${to.toLowerCase()}/${yymmdd(s.dep)}/${yymmdd(s.ret)}/?adultsv2=${s.pax}`,
  ky:(a,to,s)=>`https://www.kayak.fr/flights/${a}-${to}/${s.dep}/${s.ret}/${s.pax}adults`,
  mo:(a,to,s)=>`https://www.momondo.fr/flight-search/${a}-${to}/${s.dep}/${s.ret}/${s.pax}adults`,
  kyc:(to,s)=>`https://www.kayak.fr/cars/${to}/${s.dep}/${s.ret}`,
  hc:(c,s)=>`https://fr.hotels.com/Hotel-Search?destination=${E(c)}&startDate=${s.dep}&endDate=${s.ret}&adults=${s.pax}`,
  ex:(c,s)=>`https://www.expedia.fr/Hotel-Search?destination=${E(c)}&startDate=${s.dep}&endDate=${s.ret}&adults=${s.pax}`,
  p4n:(lat,lon)=>`https://park4night.com/fr/search?lat=${lat}&lng=${lon}&z=11`,
  aires:(q,lat,lon)=>lat!=null?`https://www.google.com/maps/search/aire+camping-car/@${lat},${lon},11z`:`https://www.google.com/maps/search/${E('aire camping-car '+q)}`
};
const VAN={
  eu:[['Indie Campers','Vans aménagés, agences dans toute l\'Europe','https://indiecampers.fr/'],['Roadsurfer','Vans récents, kilométrage illimité possible','https://roadsurfer.com/fr-fr/'],['Yescapa','Location entre particuliers, souvent moins cher','https://www.yescapa.fr/'],['McRent','Camping-cars tout équipés','https://www.mcrent.fr/'],['Goboony','Particuliers, Europe du Nord','https://www.goboony.fr/']],
  na:[['Escape Campervans','Vans peints, petits prix, Ouest américain','https://www.escapecampervans.com/'],['Cruise America','Grands camping-cars (RV)','https://www.cruiseamerica.com/'],['Roadsurfer','Vans récents aux USA et au Canada','https://roadsurfer.com/fr-fr/'],['Indie Campers','USA et Canada','https://indiecampers.fr/'],['Outdoorsy','Entre particuliers','https://www.outdoorsy.com/']],
  oc:[['Jucy','Vans pas chers','https://www.jucy.com/'],['Britz','Camping-cars 4x4 et vans','https://www.britz.com/'],['Apollo','Grand choix','https://www.apollocamper.com/'],['Travellers Autobarn','Petits budgets','https://www.travellers-autobarn.com/']],
  any:[['Indie Campers','Europe, Amériques, Océanie','https://indiecampers.fr/'],['Yescapa','Entre particuliers','https://www.yescapa.fr/']]
};
const EU=['FR','BE','LU','DE','NL','CH','AT','IT','ES','PT','GB','IE','DK','NO','SE','FI','PL','CZ','SK','HU','SI','HR','BA','ME','AL','GR','RO','BG','RS','MK','EE','LV','LT','IS','MT','CY','AD','MC','LI','SM'];
const ROAD=['FR','BE','LU','DE','NL','CH','AT','IT','ES','PT','DK','NO','SE','FI','PL','CZ','SK','HU','SI','HR','BA','ME','AL','GR','RO','BG','RS','MK','EE','LV','LT','AD','MC','LI','SM','GB','IE'];
const vanList=cc=>EU.includes(cc)?VAN.eu:['US','CA'].includes(cc)?VAN.na:['AU','NZ'].includes(cc)?VAN.oc:VAN.any;
const SITE=(h,n,s)=>`<a class="site" href="${esc(h)}" target="_blank" rel="noopener"><b>${esc(n)}</b>${s?`<small>${esc(s)}</small>`:''}</a>`;

/* ---------- menu Réserver ---------- */
// ctx : {key, city, cc, lat, lon, iata, near, train, rooms, car:{need,txt,l}, n, onChange}
function bookUI(el,ctx){
  const s=ctx.s?Object.assign({},S,ctx.s):S,n=Math.max(1,days(s.dep,s.ret)),c=ctx.city,cms=cmIn(ctx.cc,ctx.lat,ctx.lon);
  const ap=ctx.iata?{iata:ctx.iata}:nearAirport(ctx.lat,ctx.lon);
  let tabs=[['vol','Vols'],ctx.train?['train','Train']:null,['log','Logement'],['car','Voiture'],['van','Van'],['act','Activités'],cms.length?['cm','Club Med']:null,['food','Restos et bars']].filter(Boolean);
  if(ctx.only){tabs=tabs.filter(t=>ctx.only.includes(t[0]));if(!tabs.length){el.innerHTML='';return}}
  let cur=tabs.some(t=>t[0]===el.dataset.tab)?el.dataset.tab:(S.tr==='train'&&ctx.train)||(ctx.near&&ctx.train&&S.tr!=='car')?'train':S.tr==='car'&&ctx.near?'car':'vol';if(!tabs.some(t=>t[0]===cur))cur=tabs[0][0];
  const P={};
  const A2=AIRS.some(a=>a[0]===s.air)?AIRS:[[s.air,s.air],...AIRS];
  P.vol=`<label class="fl">Partir de <select data-air>${A2.map(([k,v])=>`<option value="${k}"${k===s.air?' selected':''}>${esc(v)} (${k})</option>`).join('')}</select></label>
   ${ap?`<p class="pn">Arrivée : ${esc(ap.city||c)} (${ap.iata})${ap.km?` · à ${ap.km} km de ${esc(c)}`:''}. Comparez plusieurs sites, les prix changent d'un site à l'autre.</p>
   <div class="sites">${SITE(LK.gf(s.air,ap.iata,s),'Google Flights','Calendrier des prix, très complet')}${SITE(LK.sk(s.air,ap.iata,s),'Skyscanner','Souvent le moins cher')}${SITE(LK.ky(s.air,ap.iata,s),'Kayak','Compare des centaines de sites')}${SITE(LK.mo(s.air,ap.iata,s),'Momondo','Bons prix avec escales')}${s.air==='LUX'?SITE('https://www.luxair.lu/fr','Luxair','Vols directs depuis Luxembourg'):''}</div>`
   :`<p class="pn">Pas d'aéroport proche trouvé.</p><div class="sites">${SITE(LK.gf(s.air,c,s),'Google Flights','Recherche par ville')}</div>`}`;
  if(ctx.train){const f=s.from||'Thionville',b=s.back||f;
    P.train=`<p class="pn">${esc(f)} → ${esc(c)} le ${fmt(s.dep)}, retour ${esc(c)} → ${esc(b)} le ${fmt(s.ret)}. Changez les gares dans la recherche principale.</p>
    <div class="sites">${SITE('https://www.sncf-connect.com/','SNCF Connect','TGV, TER, Ouigo')}${SITE('https://www.thetrainline.com/fr','Trainline','Compare SNCF, Ouigo, Deutsche Bahn…')}${SITE('https://www.ouigo.com/','Ouigo','TGV petits prix')}${['DE','CH','AT'].includes(ctx.cc)?SITE('https://int.bahn.de/fr','Deutsche Bahn','Allemagne, Suisse, Autriche'):''}${SITE(`https://www.google.com/maps/dir/?api=1&origin=${E(f)}&destination=${E(c)}&travelmode=transit`,'Trajet aller','Horaires et correspondances')}${SITE(`https://www.google.com/maps/dir/?api=1&origin=${E(c)}&destination=${E(b)}&travelmode=transit`,'Trajet retour','Horaires et correspondances')}</div>`}
  P.log=`<p class="pn">Logements disponibles à vos dates, pour ${s.pax} voyageur${s.pax>1?'s':''}.</p>
   <div class="sites">${SITE(L.bk(c,s,ctx.rooms,true),'Booking','Hôtels 4-5★ notés 8+, du mieux noté au moins cher')}${SITE(L.bk(c,s,ctx.rooms)+'&nflt='+E('review_score=80')+'&order=price','Booking petits prix','Tous les hôtels notés 8+, du moins cher au plus cher')}${SITE('https://www.google.com/travel/search?hl=fr&q='+E('hôtels '+c),'Google Hôtels','Compare les prix entre les sites')}${SITE(L.ab(c,s,0,true),'Airbnb coups de cœur','Logements entiers très bien notés')}${SITE(L.ab(c,s,0,false),'Airbnb','Tous les logements entiers dispo')}${SITE(LK.hc(c,s),'Hotels.com','10 nuits = 1 nuit offerte')}${SITE(LK.ex(c,s),'Expedia','Hôtels, parfois moins chers en pack vol + hôtel')}${SITE(`https://www.abritel.fr/search?destination=${E(c)}&startDate=${s.dep}&endDate=${s.ret}&adults=${s.pax}`,'Abritel','Maisons et appartements entiers')}${SITE(L.map('hôtels '+c),'Carte des hôtels','Notes Google à jour')}</div>`;
  const cr=ctx.car||{};
  P.car=`${cr.need?`<p class="pn"><b>${esc(cr.need)}</b>${cr.txt?' · '+esc(cr.txt):''}</p>`:''}<div class="sites">${(cr.l||[]).filter(x=>!/discovercars/.test(x[1])).map(([nm,u])=>SITE(u,nm,'Conseillé ici')).join('')}${SITE(L.dc(),'DiscoverCars','Compare les loueurs, assurance complète pas chère')}${ap?SITE(LK.kyc(ap.iata,s),'Kayak voitures','Prise à l\'aéroport '+ap.iata+' à vos dates'):''}${SITE('https://www.rentalcars.com/fr/','Rentalcars','Grand choix de loueurs')}${SITE('https://www.sixt.fr/','Sixt','Voitures récentes, agences en aéroport')}${ctx.near?SITE(L.route(c),'Y aller en voiture','Itinéraire depuis '+(s.from||'Thionville')):''}</div>`;
  P.van=`<p class="pn">Louer un van ou un camping-car sur place, puis trouver où dormir.${ROAD.includes(ctx.cc)?' Avec votre propre van, ouvrez la page du pays et choisissez « Road trip » puis « Mon propre van ».':''}</p>
   <div class="sites">${vanList(ctx.cc).map(([nm,d,u])=>SITE(u,nm,d)).join('')}</div>
   <p class="pn" style="margin-top:12px"><b>Où dormir en van</b></p><div class="sites">${SITE(LK.p4n(ctx.lat??'',ctx.lon??''),'Park4Night','Aires, parkings et spots autour de '+c)}${SITE(LK.aires(c,ctx.lat,ctx.lon),'Aires sur Google Maps','Aires de camping-car proches')}${EU.includes(ctx.cc)?SITE('https://www.campercontact.com/fr','Campercontact','Aires notées en Europe'):SITE('https://www.ioverlander.com/','iOverlander','Spots partout dans le monde')}${ctx.cc==='FR'?SITE('https://www.france-passion.com/','France Passion','Dormir chez des vignerons et fermiers'):''}</div>`;
  P.act=`<p class="pn">Excursions, billets coupe-file et visites guidées.</p><div class="sites">${SITE(L.vi(c),'Viator','Excursions et visites, annulation gratuite')}${SITE(gyg(c),'GetYourGuide','Billets coupe-file et visites')}${SITE('https://www.tiqets.com/fr/','Tiqets','Billets de musées et monuments')}${SITE('https://www.civitatis.com/fr/','Civitatis','Visites guidées en français')}${['TH','ID','JP','CN','VN','MY','SG','KR','LK','PH','HK','TW'].includes(ctx.cc)?SITE('https://www.klook.com/fr/search/result/?query='+E(c),'Klook','Le spécialiste de l\'Asie'):''}${SITE(L.map('choses à faire '+c),'Google Maps','Horaires et fermetures à jour')}${SITE(L.ta('choses à faire '+c),'Tripadvisor','Avis des voyageurs')}</div>`;
  if(cms.length){const st=CMS[ctx.key]||{};
    P.cm=`<p class="pn">Cochez un village pour passer une partie du séjour en tout compris, et le reste en visite. L'estimation se met à jour.</p>
    <div class="cml">${cms.map(r=>`<label class="cmr"><input type="radio" name="cm-${esc(ctx.key)}" value="${esc(r.p)}" ${st.p===r.p?'checked':''}><span><b>Club Med ${esc(r.n)}</b><small>${r.ski?'Ski':'Soleil'}${r.km!=null?` · à ${r.km} km`:''} · ≈ ${r.pp} € par personne et par nuit</small></span><a class="btn sm" href="${esc(r.url)}" target="_blank" rel="noopener">Voir sur clubmed.fr</a></label>`).join('')}
    <label class="cmr"><input type="radio" name="cm-${esc(ctx.key)}" value="" ${!st.p?'checked':''}><span><b>Pas de Club Med</b></span></label></div>
    <label class="fl" style="margin-top:10px">Nuits au Club Med <input type="number" min="1" max="${n}" value="${Math.min(n,st.nights||Math.max(1,Math.round(n/2)))}" data-cmn style="width:80px"> sur ${n}</label>
    <p class="pn">Prix indicatif : vérifiez le tarif exact à vos dates sur clubmed.fr.</p>`}
  P.food=`<div class="sites">${SITE(L.map('meilleurs restaurants locaux '+c),'Restos locaux','Notes et horaires Google')}${SITE(L.map('bar '+c),'Bars','Notes et horaires Google')}${SITE(L.map('brunch café '+c),'Cafés et brunch','Notes et horaires Google')}${SITE(L.ta('restaurants '+c),'Tripadvisor','Classement des restaurants')}${SITE('https://www.thefork.fr/','TheFork','Réservation et réductions')}</div>`;
  el.dataset.tab=cur;
  el.innerHTML=`<div class="tabs" role="tablist"${ctx.only&&tabs.length===1&&tabs[0][0]!=='cm'?' hidden':''}>${tabs.map(([k,t])=>`<button type="button" role="tab" data-tab="${k}" aria-selected="${k===cur}">${t}</button>`).join('')}</div>${tabs.map(([k])=>`<div class="tp" data-p="${k}" ${k===cur?'':'hidden'}>${P[k]}</div>`).join('')}`;
  el.onclick=e=>{const b=e.target.closest('[data-tab]');if(!b||b.tagName!=='BUTTON')return;el.dataset.tab=b.dataset.tab;el.querySelectorAll('[role=tab]').forEach(x=>x.setAttribute('aria-selected',x===b));el.querySelectorAll('.tp').forEach(p=>p.hidden=p.dataset.p!==b.dataset.tab)};
  el.onchange=e=>{
    if(e.target.matches('[data-air]')){S.air=e.target.value;store.set('search',S);syncForm();bookUI(el,ctx);ctx.onChange&&ctx.onChange();return}
    if(e.target.type==='radio'||e.target.matches('[data-cmn]')){const p=el.querySelector('input[type=radio]:checked')?.value||'';const nn=Math.max(1,Math.min(n,+el.querySelector('[data-cmn]').value||n));
      if(p)CMS[ctx.key]={p,nights:nn};else delete CMS[ctx.key];store.set('cm',CMS);ctx.onChange&&ctx.onChange()}
  };
}

/* ---------- barre dates / voyageurs / budget sur les fiches ---------- */
function barHTML(){
  return `<div class="tbar"><label>Départ<input type="date" data-b="dep" value="${S.dep}"></label><label>Retour<input type="date" data-b="ret" value="${S.ret}"></label>
  <div class="tb-p"><span>Voyageurs</span><div><button type="button" data-b="m" aria-label="Un voyageur de moins">−</button><output>${S.pax}</output><button type="button" data-b="p" aria-label="Un voyageur de plus">+</button></div></div>
  <label>Budget (€)<span class="tb-b"><input type="number" min="0" step="100" data-b="bud" value="${S.noBud?'':S.budIn??S.bud}" placeholder="${S.bud?'':'Aucun'}"><select data-b="mode"><option value="total"${S.budMode!=='pers'?' selected':''}>au total</option><option value="pers"${S.budMode==='pers'?' selected':''}>par pers.</option></select></span></label><button type="button" class="nob" data-b="nob" aria-pressed="${!!S.noBud}">Sans budget</button></div>`;
}
function mountBar(id){
  const el=$(id);if(!el)return;el.innerHTML=barHTML();
  const done=()=>{setBud();store.set('search',S);syncForm();route(true)};
  el.onchange=e=>{const k=e.target.dataset.b;if(k==='dep'){S.dep=e.target.value;if(!S.ret||S.ret<=S.dep)S.ret=addDays(S.dep,7)}else if(k==='ret')S.ret=e.target.value;else if(k==='bud'){S.noBud=false;S.budIn=+e.target.value||0}else if(k==='mode')S.budMode=e.target.value;else return;if(S.dep&&S.ret>S.dep)done()};
  el.onclick=e=>{const k=e.target.dataset.b;if(k==='m')S.pax=Math.max(1,S.pax-1);else if(k==='p')S.pax=Math.min(12,S.pax+1);else if(k==='nob'){S.noBud=!S.noBud;if(!S.noBud&&!S.budIn)S.budIn=2000}else return;done()};
}
function syncForm(){
  $('dep').value=S.dep;$('ret').value=S.ret;$('paxO').textContent=S.pax;$('budMode').value=S.budMode||'total';budInfo();
  if($('air'))$('air').value=S.air;if($('skiRent'))$('skiRent').checked=!!S.skiRent;
}

/* ---------- incontournables (lieux les plus connus autour d'une ville) ---------- */
const SKIP=/championnat|championship|édition|edition|compétition|competition|tournoi|tournament|coupe du monde|world cup|jeux olympiques|olympic|grand prix|rallye|marathon|saison \d|season|match |communauté autonome|autonomous community|exposition universelle|expo \d|sommet|summit|attentat|attack|procès|trial|univers|province|empire|républi|royaume|état |ancien état|programme|convention|statut|année|mouvement|conclave|concours|bataille|radio|métro|réseau|ville métropolitaine|capitale|^ordre|institution|organi|incendie|civilisation|régime|juridiction|stade|phase|commune|quartier|district|aéroport|gare|station|club|équipe|entreprise|société|hôpital|école|lycée|parti |fresque|sculpture|peinture|tableau|groupe sculpté|bibliothèque|traité|siège|ambassade|ministère|tribunal|banque|journal|famille|dynastie|diocèse|archidiocèse|personne|humain|conseil|comité|festival|événement|élection|séisme|épidémie|liste|rue |avenue|boulevard|autoroute|ligne |pont ferroviaire|centrale|usine|prison|caserne|cimetière militaire|division|région|département|canton|municipalit|arrondissement|agglomération|aire urbaine|zone|colline|fleuve|rivière/i;
async function sights(lat,lon,city){
  const key='sights4:'+lat.toFixed(2)+','+lon.toFixed(2);
  try{const v=JSON.parse(localStorage.getItem(key));if(v&&Date.now()-v.t<30*864e5)return v.d}catch(e){}
  const q=`SELECT ?item ?itemLabel ?itemDescription ?sl ?loc WHERE { SERVICE wikibase:around { ?item wdt:P625 ?loc. bd:serviceParam wikibase:center "Point(${lon} ${lat})"^^geo:wktLiteral. bd:serviceParam wikibase:radius "12". } ?item wikibase:sitelinks ?sl. FILTER(?sl>9) FILTER NOT EXISTS{?item wdt:P585 ?pt} FILTER NOT EXISTS{?item wdt:P580 ?st} FILTER NOT EXISTS{?item wdt:P576 ?ds} FILTER NOT EXISTS{?item wdt:P31 wd:Q5} SERVICE wikibase:label { bd:serviceParam wikibase:language "fr,en". } } ORDER BY DESC(?sl) LIMIT 90`;
  const j=await (await fetch('https://query.wikidata.org/sparql?format=json&query='+E(q))).json();
  const nc=norm(city);const seen=new Set();
  const out=j.results.bindings.map(b=>{const m=b.loc&&b.loc.value.match(/Point\(([-\d.]+) ([-\d.]+)\)/);return {n:b.itemLabel.value,d:b.itemDescription?b.itemDescription.value:'',lat:m?+m[2]:null,lon:m?+m[1]:null}}).filter(x=>!/^Q\d+$/.test(x.n)&&!/\b(1[5-9]|20)\d\d\b/.test(x.n)&&norm(x.n)!==nc&&!SKIP.test(x.d)&&!SKIP.test(x.n)&&!seen.has(norm(x.n))&&seen.add(norm(x.n))).slice(0,14).map(x=>({n:x.n[0].toUpperCase()+x.n.slice(1),d:x.d,lat:x.lat,lon:x.lon}));
  try{localStorage.setItem(key,JSON.stringify({t:Date.now(),d:out}))}catch(e){}
  return out;
}
function sightsHTML(list,city){
  if(!list.length)return `<p class="mut">Rien trouvé. ${A(L.map('choses à faire '+city),'Voir sur Google Maps')}</p>`;
  return `<ul class="al">${list.map(x=>`<li><div><b>${esc(x.n)}</b>${x.d?`<small>${esc(x.d)}</small>`:''}</div><div class="lk">${ttLink(x.n,city,(curQ&&curQ.cc)||(curD&&curD.cc))}${A(L.yt(x.n+' '+city),'YouTube','yt')}${A(gyg(x.n+' '+city),'Billets GetYourGuide')}${A(L.vi(x.n+' '+city),'Viator')}${A(L.map(x.n+' '+city),'Horaires')}</div></li>`).join('')}</ul>
  <p style="font-size:13px;color:var(--mut);margin:10px 0 0">Les lieux les plus connus dans un rayon de 12 km, classés par notoriété (Wikipédia). Vérifiez horaires et fermetures avec « Horaires ».</p>`;
}
function loadSights(el,lat,lon,city){
  $(el).innerHTML='<p class="mut">Recherche des lieux incontournables…</p>';
  return sights(lat,lon,city).then(l=>{if($(el)){$(el).innerHTML=sightsHTML(l,city);const b=$(el).closest('.box');if(b)b.hidden=!l.length}return l}).catch(()=>{const b=$(el)&&$(el).closest('.box');if(b)b.hidden=true;return []});
}

/* ---------- gares et aéroport dans la recherche principale ---------- */
(function(){
  for(const id of ['from','back'])attachSug($(id),stationSug,x=>{S[id]=x.value||x.label;if(id==='from'&&!S.backSet){S.back=S.from;$('back').value=S.back}if(id==='back')S.backSet=true;store.set('search',S)});
  const sel=$('air');if(sel){sel.innerHTML=AIRS.map(([k,v])=>`<option value="${k}">${esc(v)} (${k})</option>`).join('');sel.value=S.air;sel.onchange=()=>{S.air=sel.value;store.set('search',S);$('direct').closest('label').classList.toggle('mhide',S.air!=='LUX');renderResults()}}
})();
