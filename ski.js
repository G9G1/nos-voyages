/* Ski : stations, saison d'ouverture des pistes, forfaits, plans, location, chalets */
// [id, nom, pays, lat, lon, altitude max, km de pistes, ouverture MM-JJ, fermeture MM-JJ, forfait €/jour, niveau de prix 1-3, site officiel, aéroport, gare]
const SKI=[
['val-thorens','Val Thorens','FR',45.298,6.580,3230,600,'11-21','05-03',79,2,'https://www.valthorens.com/','GVA','Moûtiers'],
['tignes','Tignes','FR',45.468,6.906,3456,300,'11-28','05-03',72,2,'https://www.tignes.net/','GVA','Bourg-Saint-Maurice'],
['val-d-isere','Val d\'Isère','FR',45.448,6.980,3456,300,'11-28','05-03',72,3,'https://www.valdisere.com/','GVA','Bourg-Saint-Maurice'],
['les-arcs','Les Arcs','FR',45.572,6.829,3226,425,'12-12','04-25',68,2,'https://www.lesarcs.com/','GVA','Bourg-Saint-Maurice'],
['la-plagne','La Plagne','FR',45.507,6.677,3250,425,'12-12','04-25',68,2,'https://www.la-plagne.com/','GVA','Aime-la-Plagne'],
['courchevel','Courchevel','FR',45.415,6.634,2738,600,'12-05','04-19',79,3,'https://www.courchevel.com/','GVA','Moûtiers'],
['meribel','Méribel','FR',45.396,6.566,2952,600,'12-05','04-19',79,3,'https://www.meribel.net/','GVA','Moûtiers'],
['les-menuires','Les Menuires','FR',45.324,6.537,2850,600,'11-28','04-26',79,2,'https://www.lesmenuires.com/','GVA','Moûtiers'],
['alpe-d-huez','L\'Alpe d\'Huez','FR',45.092,6.068,3330,250,'12-05','04-26',66,2,'https://www.alpedhuez.com/','LYS','Grenoble'],
['les-2-alpes','Les 2 Alpes','FR',45.006,6.123,3600,200,'11-28','04-26',64,1,'https://www.les2alpes.com/','LYS','Grenoble'],
['chamonix','Chamonix-Mont-Blanc','FR',45.924,6.869,3842,170,'12-12','05-10',75,2,'https://www.chamonix.com/','GVA','Chamonix-Mont-Blanc'],
['avoriaz','Avoriaz (Portes du Soleil)','FR',46.191,6.774,2466,600,'12-12','04-19',72,2,'https://www.avoriaz.com/','GVA','Cluses'],
['la-clusaz','La Clusaz','FR',45.904,6.424,2600,125,'12-12','04-19',52,1,'https://www.laclusaz.com/','GVA','Annecy'],
['megeve','Megève','FR',45.857,6.617,2353,445,'12-19','04-04',66,3,'https://www.megeve.com/','GVA','Sallanches'],
['serre-chevalier','Serre Chevalier','FR',44.944,6.558,2800,250,'12-12','04-19',62,1,'https://www.serre-chevalier.com/','TRN','Briançon'],
['la-rosiere','La Rosière','FR',45.627,6.849,2800,160,'12-12','04-19',58,2,'https://www.larosiere.net/','GVA','Bourg-Saint-Maurice'],
['font-romeu','Font-Romeu','FR',42.505,2.040,2213,43,'12-05','04-06',45,1,'https://www.font-romeu.fr/','PGF','Font-Romeu-Odeillo-Via'],
['la-bresse','La Bresse (Vosges)','FR',48.004,6.877,1350,40,'12-19','03-22',35,1,'https://www.labresse.net/','','Remiremont'],
['zermatt','Zermatt','CH',46.020,7.749,3883,360,'11-14','05-03',95,3,'https://www.zermatt.ch/','GVA','Zermatt'],
['verbier','Verbier','CH',46.096,7.228,3330,410,'12-05','04-19',85,3,'https://www.verbier.ch/','GVA','Le Châble'],
['saint-moritz','Saint-Moritz','CH',46.498,9.839,3303,350,'11-21','04-12',90,3,'https://www.stmoritz.com/','ZRH','St. Moritz'],
['davos','Davos Klosters','CH',46.802,9.836,2844,300,'11-21','04-12',85,3,'https://www.davos.ch/','ZRH','Davos Platz'],
['crans-montana','Crans-Montana','CH',46.311,7.481,3000,140,'12-05','04-12',80,2,'https://www.crans-montana.ch/','GVA','Sierre'],
['saas-fee','Saas-Fee','CH',46.108,7.927,3600,150,'10-31','04-26',80,2,'https://www.saas-fee.ch/','GVA','Visp'],
['st-anton','St. Anton am Arlberg','AT',47.129,10.268,2811,305,'12-04','04-26',75,3,'https://www.stantonamarlberg.com/','INN','St. Anton am Arlberg'],
['ischgl','Ischgl','AT',47.012,10.292,2872,239,'11-26','05-02',83,3,'https://www.ischgl.com/','INN','Landeck-Zams'],
['kitzbuehel','Kitzbühel','AT',47.446,12.392,2000,233,'11-21','04-04',80,3,'https://www.kitzbuehel.com/','MUC','Kitzbühel'],
['soelden','Sölden','AT',46.966,11.004,3340,144,'11-05','05-03',74,2,'https://www.soelden.com/','INN','Ötztal'],
['mayrhofen','Mayrhofen','AT',47.167,11.865,2500,142,'12-04','04-19',70,2,'https://www.mayrhofen.at/','INN','Mayrhofen'],
['saalbach','Saalbach Hinterglemm','AT',47.391,12.637,2096,270,'12-04','04-19',74,2,'https://www.saalbach.com/','SZG','Zell am See'],
['cervinia','Breuil-Cervinia','IT',45.934,7.629,3480,360,'10-31','05-03',64,2,'https://www.cervinia.it/','TRN','Châtillon'],
['cortina','Cortina d\'Ampezzo','IT',46.537,12.136,2939,120,'11-27','04-06',82,3,'https://www.dolomitisuperski.com/','VCE','Calalzo'],
['val-gardena','Val Gardena','IT',46.557,11.676,2518,175,'12-04','04-06',82,2,'https://www.valgardena.it/','VRN','Bolzano'],
['livigno','Livigno','IT',46.538,10.136,2798,115,'11-28','05-03',63,1,'https://www.livigno.eu/','BGY','Tirano'],
['madonna','Madonna di Campiglio','IT',46.229,10.826,2504,150,'12-04','04-06',72,3,'https://www.campigliodolomiti.it/','VRN','Trento'],
['courmayeur','Courmayeur','IT',45.796,6.969,2755,100,'12-04','04-19',62,2,'https://www.courmayeur-montblanc.com/','GVA','Pré-Saint-Didier'],
['grandvalira','Grandvalira','AD',42.539,1.733,2640,210,'12-01','04-12',70,1,'https://www.grandvalira.com/','TLS','L\'Hospitalet-près-l\'Andorre'],
['baqueira','Baqueira-Beret','ES',42.699,0.935,2610,170,'12-01','04-06',75,2,'https://www.baqueira.es/','TLS','Toulouse-Matabiau'],
['garmisch','Garmisch-Partenkirchen','DE',47.492,11.096,2720,60,'12-12','04-06',63,2,'https://zugspitze.de/','MUC','Garmisch-Partenkirchen'],
['hemsedal','Hemsedal','NO',60.864,8.554,1450,50,'11-20','05-01',60,2,'https://www.skistar.com/','OSL',''],
['are','Åre','SE',63.399,13.082,1274,90,'11-27','05-03',65,2,'https://www.skistar.com/','OSD',''],
['levi','Levi (Laponie)','FI',67.805,24.808,531,43,'10-24','05-03',55,2,'https://www.levi.fi/','KTT',''],
['niseko','Niseko','JP',42.861,140.699,1200,50,'12-01','05-06',70,2,'https://www.niseko.ne.jp/','CTS',''],
['whistler','Whistler','CA',50.116,-122.957,2284,200,'11-21','05-18',140,3,'https://www.whistlerblackcomb.com/','YVR',''],
['vail','Vail','US',39.640,-106.374,3527,195,'11-14','04-19',230,3,'https://www.vail.com/','DEN','']
].map(([id,n,cc,lat,lon,alt,km,o,c,pass,lv,site,iata,gare])=>({id,n,cc,lat,lon,alt,km,o,c,pass,lv,site,iata,gare}));
const SKI_EU=['FR','CH','AT','IT','AD','ES','DE'];
const md=s=>s.slice(5);
function skiOpen(r,dep,ret){const a=md(dep),b=md(ret),inS=x=>r.o<=r.c?(x>=r.o&&x<=r.c):(x>=r.o||x<=r.c);return inS(a)&&inS(b)}
const skiSeason=r=>{const f=x=>{const [m,d]=x.split('-').map(Number);return d+' '+MO[m-1]};return `du ${f(r.o)} au ${f(r.c)}`};
function skiNear(lat,lon,name){
  const nn=norm(name||'');let r=SKI.find(x=>norm(x.n)===nn)||SKI.find(x=>nn.length>=4&&(norm(x.n).startsWith(nn)||nn.startsWith(norm(x.n).split(' (')[0])));
  if(r)return r;if(lat==null)return null;let best=null,bd=20;for(const x of SKI){const k=kmBetween(lat,lon,x.lat,x.lon);if(k<bd){bd=k;best=x}}return best;
}
/* Périodes : les prix des stations suivent les vacances scolaires */
function skiPeriod(r,dep){
  const x=md(dep),m=+x.slice(0,2);
  if(!skiOpen(r,dep,dep))return m>=6&&m<=9?{k:'ete',mult:.6,label:'Saison d\'été'}:{k:'inter',mult:.5,label:'Intersaison (beaucoup de choses fermées)'};
  const o=holOver(dep,addDays(dep,6));
  if(o){const z=[...new Set(o.map(h=>h.z))].sort().join(', ');const n=o[0]&&o[0].n||'';
    if(/Noël/.test(n))return {k:'noel',mult:1.6,label:`Vacances de Noël (zones ${z}), période la plus chère`};
    if(/Hiver/.test(n))return {k:'fev',mult:r.cc==='FR'?(o.length>1?1.55:1.4):1.25,label:`Vacances d'hiver zone${o.length>1?'s':''} ${z} (prix élevés)`};
    if(/Printemps/.test(n))return {k:'paq',mult:.95,label:`Vacances de printemps zone${o.length>1?'s':''} ${z}`};}
  else{
  if(x>='12-19'||x<='01-03')return {k:'noel',mult:1.6,label:'Vacances de Noël (période la plus chère)'};
  if(x>='02-06'&&x<='03-07')return {k:'fev',mult:r.cc==='FR'?1.5:1.3,label:'Vacances de février (prix élevés)'};
  if(x>='04-03'&&x<='04-30')return {k:'paq',mult:.95,label:'Vacances de Pâques'};}
  if(x>='01-04'&&x<='02-05')return {k:'jan',mult:.85,label:'Janvier, hors vacances (prix bas)'};
  if(x>='03-08')return {k:'mars',mult:.9,label:'Mars, hors vacances (bonne neige, prix moyens)'};
  return {k:'deb',mult:.8,label:'Début de saison (prix bas)'};
}
/* Estimation d'un séjour ski, ou montagne l'été si les pistes sont fermées */
const skiMultM=new Map();let skiMultRef=null;
function skiMult(r,x){if(skiMultRef!==HOLS){skiMultM.clear();skiMultRef=HOLS}const k=r.id+x;let v=skiMultM.get(k);if(v===undefined)skiMultM.set(k,v=skiPeriod(r,x).mult);return v}
function skiEst(r,s){
  const n=Math.max(1,days(s.dep,s.ret)),pax=Math.max(1,+s.pax||1),P=skiPeriod(r,s.dep);
  /* chaque nuit à son tarif ; forfait compté seulement les jours où les pistes sont ouvertes */
  let od=0,ml=0;for(let i=0;i<n;i++){const x=addDays(s.dep,i);ml+=skiMult(r,x);if(skiOpen(r,x,x))od++}ml/=n;const open=od>=Math.max(1,n/2),fv=flyAvg(s,null);
  const o=origin(s),dist=kmBetween(o.lat,o.lon,r.lat,r.lon),rk=Math.round(dist*1.25),hi=P.k==='noel'||P.k==='fev';/* pour le prix du forfait */
  const tr=s.tr||'avion';let trans,how;
  if(tr==='car'||(tr==='avion'&&rk<1000&&SKI_EU.includes(r.cc))){trans=Math.round(2*rk*0.2*Math.ceil(pax/5))+(od?60:20);how=`Voiture · ≈ ${hhm(rk/92)} par trajet depuis ${o.n}`}
  else if(tr==='train'&&r.gare&&dist<1300){trans=Math.round(pax*2*Math.max(45,rk*0.12)*(1+.25*fv));how=`Train jusqu'à ${r.gare} · ≈ ${hhm(rk/95)}`}
  else{const ax=airOf(s);trans=Math.round(Math.min(1500,90+dist*0.09)*(1+.3*fv)*(dist>3500?ax.far:ax.eu))*pax+ax.acc*pax+40*pax;how=`Vol ${s.air||'depuis votre aéroport'} → ${r.iata||'aéroport proche'} + transfert`}
  // logement : appartement ou chalet pour 4 personnes max par logement, prix par nuit en période normale
  const unit=[190,270,480][r.lv-1],units=Math.ceil(pax/4),small=pax<=2?.75:1;
  const lodge=Math.round(unit*units*small*ml*n);
  const sd=od?Math.max(1,Math.min(od,n-1)):0,pd6=sd>=5?.85:sd>=3?.92:1;
  const pass=sd?Math.round(r.pass*pd6*(hi?1.05:1)*pax*sd):0,rent=sd&&s.skiRent?Math.round(30*pax*sd):0;
  const act=Math.round(25*pax*(n-od));
  const food=Math.round(35*pax*n*(r.lv===3?1.4:1)*foodOf(s)[0]);
  const tot=trans+lodge+pass+rent+act+food;
  return {n,sd,open,P,trans,how,lodge,pass,rent,act,food,tot,fits:budOk(tot,s.bud)};
}
const mapNear=(q,r)=>`https://www.google.com/maps/search/${E(q)}/@${r.lat},${r.lon},12z`;
function skiPanel(r,s,elId){
  const open=skiOpen(r,s.dep,s.ret),sd=Math.max(1,days(s.dep,s.ret)-1),pax=+s.pax||1;
  const map=`https://openskimap.org/#13/${r.lat}/${r.lon}`,terr=`https://www.google.com/maps/@${r.lat},${r.lon},13z/data=!5m1!1e4`;
  let h=`<p style="margin:0 0 8px">${open?'✅':'⛔'} <b>Saison de ski : ${skiSeason(r)}</b> (dates habituelles, vérifiez l'ouverture sur le site de la station). ${open?'Vos dates sont en pleine saison : '+skiPeriod(r,s.dep).label.toLowerCase()+'.':'Les pistes sont fermées à vos dates.'}</p>
  <div class="facts2"><div><b>${r.alt.toLocaleString('fr-FR')} m</b>altitude max</div><div><b>${r.km} km</b>de pistes</div><div><b>≈ ${r.pass} €</b>forfait / jour</div><div><b>${r.gare||r.iata}</b>${r.gare?'gare la plus proche':'aéroport'}</div></div>`;
  if(open){
    h+=`<p class="pn" style="margin-top:12px"><b>Forfaits et pistes</b></p><div class="sites">${SITE(r.site,'Forfaits : site officiel','Achat en ligne souvent moins cher')}${SITE(map,'Plan des pistes interactif','Toutes les pistes et remontées (OpenSkiMap)')}${SITE(terr,'Carte de la montagne','Relief, villages et accès')}${SITE('https://www.skiinfo.fr/','Enneigement','Hauteur de neige et pistes ouvertes')}</div>
    <p class="pn" style="margin-top:12px"><b>Location de matériel</b></p><div class="sites">${SITE('https://www.skiset.com/','Skiset','Réservation en ligne, jusqu\'à -50 %')}${SITE('https://www.skirepublic.com/','Ski Republic','Skis et snowboards')}${SITE('https://www.intersport-rent.fr/','Intersport Rent','Magasins en station')}${r.cc==='FR'?SITE('https://www.esf.net/','Cours ESF','Cours de ski et snowboard'):''}</div>
    <label class="tog" style="margin-top:10px"><input type="checkbox" data-rent ${s.skiRent?'checked':''}> Compter la location de matériel dans l'estimation (${sd} jours)</label>`;
  }else{const P=skiPeriod(r,s.dep);h+=`<div class="warn" style="margin-top:10px">Pistes fermées à vos dates (saison de ski ${skiSeason(r)}) : pas de forfait ni de location de skis. ${P.k==='ete'?'En été, la montagne se visite autrement :':'Intersaison : beaucoup de remontées, hôtels et restos sont fermés. Il reste :'}</div>
    <p class="pn" style="margin-top:12px"><b>Activités de montagne ${P.k==='ete'?'en été':'hors saison'}</b></p><div class="sites">${SITE(r.site,'Site de la station','Remontées et activités ouvertes')}${SITE(mapNear('randonnée',r),'Randonnées','Sentiers et départs autour de la station')}${SITE(mapNear('via ferrata',r),'Via ferrata','Parcours équipés')}${SITE(mapNear('VTT bike park',r),'VTT et bike park','Location et descentes')}${SITE(mapNear('lac',r),'Lacs','Baignade et balades')}${SITE(mapNear('parapente',r),'Parapente','Vols biplace')}${SITE(mapNear('luge d\'été',r),'Luge d\'été','Pour s\'amuser')}${SITE(mapNear('refuge',r),'Refuges','Repas et nuits en altitude')}</div>`}
  h+=`<p class="pn" style="margin-top:12px"><b>Chalets et appartements pour ${pax} personne${pax>1?'s':''}</b></p><div class="sites">${SITE(`https://www.booking.com/searchresults.fr.html?ss=${E(r.n)}&checkin=${s.dep}&checkout=${s.ret}&group_adults=${pax}&no_rooms=${Math.ceil(pax/2)}&nflt=${E('ht_id=228;review_score=80')}&order=price`,'Chalets Booking','Chalets entiers bien notés, du moins cher au plus cher')}${SITE(`https://www.airbnb.fr/s/${E(r.n)}/homes?checkin=${s.dep}&checkout=${s.ret}&adults=${pax}&room_types%5B%5D=${E('Entire home/apt')}&min_bedrooms=${Math.max(1,Math.ceil(pax/2))}`,'Airbnb','Logements entiers, '+Math.max(1,Math.ceil(pax/2))+' chambre(s) minimum')}${r.cc==='FR'?SITE('https://www.pierreetvacances.com/','Pierre & Vacances','Appartements au pied des pistes'):''}${SITE(`https://www.booking.com/searchresults.fr.html?ss=${E(r.n)}&checkin=${s.dep}&checkout=${s.ret}&group_adults=${pax}&no_rooms=${Math.ceil(pax/2)}&nflt=${E('ht_id=204;class=4;review_score=80')}&order=price`,'Hôtels 4★','Notés 8 et plus, du moins cher au plus cher')}</div>`;
  return h;
}
