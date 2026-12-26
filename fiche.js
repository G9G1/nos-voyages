/* Fiche complète automatique pour n'importe quelle destination du monde :
   programme jour par jour, hôtels, spécialités, infos pratiques, vidéos. */
const FICHE=(()=>{
  const C={get(k,ttl){try{const v=JSON.parse(localStorage.getItem(k));if(v&&Date.now()-v.t<(ttl||30)*864e5)return v.d}catch(e){}return null},set(k,d){try{localStorage.setItem(k,JSON.stringify({t:Date.now(),d}))}catch(e){}}};
  const SP=async q=>{const r=await fetch('https://query.wikidata.org/sparql?format=json&query='+E(q));if(!r.ok)throw new Error(r.status);return (await r.json()).results.bindings};
  const V=(b,k)=>b[k]&&b[k].value;

  /* ---- prises électriques (norme IEC) ---- */
  const PL={};const grp=(t,l)=>l.split(' ').forEach(c=>PL[c]=t);
  grp('C et F (comme en France)','DE AT NL ES PT SE NO FI IS EE LV LT HU RO BG GR HR SI RS BA ME MK AL XK LU KR ID RU UA BY MD GE AM AZ TR UZ KZ KG TJ MN EG IR DZ CV MA ES LI');
  grp('C et E (comme en France)','FR BE PL CZ SK TN MC AD RE MQ GP GF YT NC PM BL MF WF SN CI CM BJ BF ML NE TG MR GA CG CD');
  grp('G (adaptateur anglais)','GB IE MT CY SC MY SG HK AE QA BH KW OM KE TZ UG ZW ZM NG GH BN MO MU RW MW SL GM LC GD DM KN AG VG KY BM BZ');
  grp('A et B (prises américaines)','US CA MX JP TW CO EC PA CR GT HN SV NI DO JM BS PR HT VE TT BB AW CW SX VI GU');
  grp('I (prises australiennes)','AU NZ FJ PG TO WS VU');
  Object.assign(PL,{CH:'J (la prise française fine passe)',IT:'F et L (la prise française passe souvent)',DK:'C, E, F et K',IL:'C et H',ZA:'M et N',BR:'N (et C)',IN:'C, D et M',LK:'D et G',NP:'C, D et M',MV:'D et G',TH:'A, B, C et O',VN:'A, C et F',CN:'A, C et I',AR:'C et I',CL:'C et L',UY:'C, F et L',PE:'A, B et C',BO:'A et C',PY:'C',PH:'A, B et C',KH:'A, C et G',LA:'A, B, C, E et F',MM:'C, D, F et G',PK:'C et D',BD:'C, D, G et K',JO:'C, D, F, G et J',LB:'C, D et G',SA:'G',CU:'A, B et C',MG:'C, D, E, J et K',MZ:'C, F et M',NA:'D et M',BW:'D, G et M',ET:'C, E, F et L',PF:'A, B et E',CK:'I',BT:'C, D, F, G et M'});
  const needAd=p=>p&&!/\b[CEF]\b/.test(p.split('(')[0]);

  /* ---- papiers pour un Français ---- */
  const EU='FR DE AT NL BE LU ES PT IT GR IE DK SE FI EE LV LT PL CZ SK HU SI HR RO BG MT CY IS NO CH LI MC AD SM VA RE MQ GP GF YT PF NC PM BL MF WF'.split(' ');
  const DOC2={AL:'Carte d\'identité ou passeport',ME:'Carte d\'identité ou passeport',MK:'Carte d\'identité ou passeport',RS:'Carte d\'identité ou passeport',BA:'Carte d\'identité ou passeport',XK:'Carte d\'identité ou passeport',MD:'Carte d\'identité ou passeport',TR:'Carte d\'identité ou passeport',GE:'Carte d\'identité ou passeport',
    AU:'Passeport + eVisitor (gratuit, en ligne avant le départ)',NZ:'Passeport + NZeTA (en ligne) et taxe touristique IVL',IN:'Passeport + e-Visa (en ligne)',KH:'Passeport + e-Visa ou visa à l\'arrivée',LA:'Passeport + e-Visa ou visa à l\'arrivée',NP:'Passeport + visa à l\'arrivée',TZ:'Passeport + e-Visa (en ligne)',KE:'Passeport + eTA (en ligne)',MG:'Passeport + visa (en ligne ou à l\'arrivée)',CU:'Passeport + carte touristique et formulaire D\'Viajeros',KR:'Passeport + e-Arrival Card en ligne (K-ETA non demandée jusqu\'à fin 2027)',IL:'Passeport + ETA-IL (en ligne)',SA:'Passeport + e-Visa (en ligne)',QA:'Passeport',SG:'Passeport + SG Arrival Card (en ligne)',MY:'Passeport + carte d\'arrivée MDAC (en ligne)',PH:'Passeport + eTravel (en ligne)',TW:'Passeport',HK:'Passeport',MO:'Passeport',
    PE:'Passeport',AR:'Passeport',CL:'Passeport',CO:'Passeport',CR:'Passeport',PA:'Passeport',EC:'Passeport',BO:'Passeport',UY:'Passeport',GT:'Passeport',AM:'Passeport',UZ:'Passeport',KZ:'Passeport',AZ:'Passeport + e-Visa (en ligne)',ZW:'Passeport + visa (en ligne ou à l\'arrivée)',NA:'Passeport',BW:'Passeport',RW:'Passeport + visa à l\'arrivée',UG:'Passeport + e-Visa',ET:'Passeport + e-Visa',GH:'Passeport + visa',CI:'Passeport + e-Visa',BJ:'Passeport + e-Visa',CM:'Passeport + visa',PF:'Carte d\'identité ou passeport',FJ:'Passeport',PY:'Passeport',BZ:'Passeport',HN:'Passeport',NI:'Passeport',SV:'Passeport',JM:'Passeport',LC:'Passeport',BB:'Passeport',TT:'Passeport',BH:'Passeport',KW:'Passeport + visa (en ligne)',LB:'Passeport',UA:'Déconseillé (guerre)',RU:'Déconseillé',BY:'Déconseillé'};
  const docOf=cc=>(typeof DOC!=='undefined'&&DOC[cc])||DOC2[cc]||(EU.includes(cc)?'Carte d\'identité ou passeport':'Passeport, visa éventuel à vérifier');
  const fd=()=>'https://www.diplomatie.gouv.fr/fr/conseils-aux-voyageurs/conseils-par-pays-destination/';

  /* ---- faits du pays (Wikidata, en français) ---- */
  async function country(cc){
    const k='fc1:'+cc;const c=C.get(k,60);if(c)return c;
    const rows=await SP(`SELECT ?capL ?curL ?code ?langL ?drv ?emL ?call ?pop WHERE{ ?c wdt:P297 "${cc}". FILTER NOT EXISTS{?c wdt:P31 wd:Q3024240}
      OPTIONAL{?c wdt:P36 ?cap. ?cap rdfs:label ?capL FILTER(lang(?capL)="fr")}
      OPTIONAL{?c wdt:P38 ?cur. ?cur rdfs:label ?curL FILTER(lang(?curL)="fr") OPTIONAL{?cur wdt:P498 ?code}}
      OPTIONAL{?c wdt:P37 ?l. ?l rdfs:label ?langL FILTER(lang(?langL)="fr")}
      OPTIONAL{?c wdt:P1622 ?dr. ?dr rdfs:label ?drv FILTER(lang(?drv)="en")}
      OPTIONAL{?c wdt:P2852 ?em. ?em rdfs:label ?emL FILTER(lang(?emL)="fr")}
      OPTIONAL{?c wdt:P474 ?call} OPTIONAL{?c wdt:P1082 ?pop} } LIMIT 400`);
    const u=key=>[...new Set(rows.map(r=>V(r,key)).filter(Boolean))];
    const drv=u('drv').join(' ');
    const d={cap:u('capL').slice(0,2),cur:u('curL').slice(0,2),code:u('code')[0]||'',lang:u('langL').slice(0,4),
      left:/left/i.test(drv),right:/right/i.test(drv),em:u('emL').filter(x=>/^\d{2,4}$/.test(x)).slice(0,3),call:u('call')[0]||''};
    C.set(k,d);return d;
  }
  /* ---- spécialités culinaires du pays ---- */
  const FT='wd:Q746549 wd:Q2095 wd:Q19861951 wd:Q182940 wd:Q41415 wd:Q10943';
  async function dishes(cc){
    const k='fd2:'+cc;const c=C.get(k,60);if(c)return c;
    const rows=await SP(`SELECT ?d ?dL ?ds ?sl WHERE{ ?c wdt:P297 "${cc}". ?d wdt:P495 ?c. VALUES ?t {${FT}} ?d wdt:P31|wdt:P279 ?t. ?d wikibase:sitelinks ?sl. ?d rdfs:label ?dL FILTER(lang(?dL)="fr") OPTIONAL{?d schema:description ?ds FILTER(lang(?ds)="fr")} } ORDER BY DESC(?sl) LIMIT 60`);
    const seen=new Set(),out=[];
    for(const r of rows){const n=V(r,'dL');const nn=norm(n);if(!n||seen.has(nn)||/^Q\d+$/.test(n)||/cuisine|gastronomie|liste/i.test(n))continue;seen.add(nn);out.push({n:n[0].toUpperCase()+n.slice(1),d:V(r,'ds')||''});if(out.length>=10)break}
    C.set(k,out);return out;
  }
  /* ---- décalage horaire avec la France aux dates du voyage ---- */
  function tzOff(tz,date){try{const d=new Date((date||todayStr())+'T12:00:00Z');const g=z=>{const s=new Intl.DateTimeFormat('en-US',{timeZone:z,timeZoneName:'shortOffset'}).formatToParts(d).find(p=>p.type==='timeZoneName').value;const m=s.match(/GMT([+-])(\d+)(?::(\d+))?/);return m?(m[1]==='-'?-1:1)*(+m[2]+(+m[3]||0)/60):0};return g(tz)-g('Europe/Paris')}catch(e){return null}}
  const offTxt=h=>h==null?'':h===0?'Même heure qu\'en France':`${h>0?'+':'−'}${String(Math.abs(h)).replace('.5',' h 30').replace('.75',' h 45')}${Number.isInteger(Math.abs(h))?' h':''} par rapport à la France`;

  const LEFT='GB IE MT CY JP AU NZ IN LK TH ID MY SG HK MO MU SC MV ZA KE TZ UG BS BB JM TT NP BD PK BT BN FJ ZW ZM BW NA MZ MW SZ LS GY SR AG DM GD KN LC VC TL PG WS TO KI SB KY VG VI BM AI MS TC FK'.split(' ');
  const WAT={};const wg=(t,l)=>l.split(' ').forEach(c=>WAT[c]=t);
  wg('y','FR BE NL LU DE AT CH IT ES PT GB IE DK SE NO FI IS PL CZ SK HU SI HR EE LV LT MT CY US CA AU NZ JP KR SG IL AD MC SM LI');
  wg('v','GR ME RO BG RS BA MK AE QA OM ZA CL UY AR CR HK TW SA KW BH PR CW AW RE GP MQ NC PF');
  wg('n','MA TN DZ EG TR JO LB MX CU DO HT JM GT HN NI SV PA CO VE EC PE BO PY BR TH VN LA KH MM ID MY PH IN LK NP BD PK MV MU SC MG KE TZ UG RW ET SN CI GH NG CM CN MN RU UA BY MD GE AM AZ KZ UZ KG TJ IR IQ AL XK BZ CV ZW ZM BW NA MZ MW FJ');
  const WTX={y:'Oui, potable partout',v:'Potable en ville, bouteille conseillée ailleurs et dans les îles',n:'Non : bouteille ou eau filtrée, aussi pour les glaçons et le brossage des dents'};
  const CTZ={FR:'Europe/Paris',GB:'Europe/London',IE:'Europe/Dublin',PT:'Europe/Lisbon',IS:'Atlantic/Reykjavik',ES:'Europe/Madrid',IT:'Europe/Rome',DE:'Europe/Berlin',BE:'Europe/Brussels',NL:'Europe/Amsterdam',LU:'Europe/Luxembourg',CH:'Europe/Zurich',AT:'Europe/Vienna',DK:'Europe/Copenhagen',SE:'Europe/Stockholm',NO:'Europe/Oslo',FI:'Europe/Helsinki',PL:'Europe/Warsaw',CZ:'Europe/Prague',SK:'Europe/Bratislava',HU:'Europe/Budapest',SI:'Europe/Ljubljana',HR:'Europe/Zagreb',BA:'Europe/Sarajevo',RS:'Europe/Belgrade',ME:'Europe/Podgorica',AL:'Europe/Tirane',MK:'Europe/Skopje',GR:'Europe/Athens',BG:'Europe/Sofia',RO:'Europe/Bucharest',MD:'Europe/Chisinau',UA:'Europe/Kyiv',EE:'Europe/Tallinn',LV:'Europe/Riga',LT:'Europe/Vilnius',MT:'Europe/Malta',CY:'Asia/Nicosia',TR:'Europe/Istanbul',GE:'Asia/Tbilisi',AM:'Asia/Yerevan',AZ:'Asia/Baku',MA:'Africa/Casablanca',TN:'Africa/Tunis',DZ:'Africa/Algiers',EG:'Africa/Cairo',JO:'Asia/Amman',LB:'Asia/Beirut',IL:'Asia/Jerusalem',AE:'Asia/Dubai',OM:'Asia/Muscat',QA:'Asia/Qatar',SA:'Asia/Riyadh',KW:'Asia/Kuwait',BH:'Asia/Bahrain',IR:'Asia/Tehran',UZ:'Asia/Tashkent',KZ:'Asia/Almaty',IN:'Asia/Kolkata',LK:'Asia/Colombo',NP:'Asia/Kathmandu',MV:'Indian/Maldives',BD:'Asia/Dhaka',TH:'Asia/Bangkok',VN:'Asia/Ho_Chi_Minh',LA:'Asia/Vientiane',KH:'Asia/Phnom_Penh',MM:'Asia/Yangon',MY:'Asia/Kuala_Lumpur',SG:'Asia/Singapore',ID:'Asia/Makassar',PH:'Asia/Manila',CN:'Asia/Shanghai',HK:'Asia/Hong_Kong',TW:'Asia/Taipei',KR:'Asia/Seoul',JP:'Asia/Tokyo',MN:'Asia/Ulaanbaatar',AU:'Australia/Sydney',NZ:'Pacific/Auckland',FJ:'Pacific/Fiji',PF:'Pacific/Tahiti',NC:'Pacific/Noumea',US:'America/New_York',CA:'America/Toronto',MX:'America/Mexico_City',CU:'America/Havana',DO:'America/Santo_Domingo',JM:'America/Jamaica',BS:'America/Nassau',PR:'America/Puerto_Rico',GP:'America/Guadeloupe',MQ:'America/Martinique',GT:'America/Guatemala',BZ:'America/Belize',CR:'America/Costa_Rica',PA:'America/Panama',CO:'America/Bogota',EC:'America/Guayaquil',PE:'America/Lima',BO:'America/La_Paz',CL:'America/Santiago',AR:'America/Argentina/Buenos_Aires',UY:'America/Montevideo',BR:'America/Sao_Paulo',ZA:'Africa/Johannesburg',NA:'Africa/Windhoek',BW:'Africa/Gaborone',KE:'Africa/Nairobi',TZ:'Africa/Dar_es_Salaam',RW:'Africa/Kigali',UG:'Africa/Kampala',ET:'Africa/Addis_Ababa',MG:'Indian/Antananarivo',MU:'Indian/Mauritius',SC:'Indian/Mahe',RE:'Indian/Reunion',SN:'Africa/Dakar',CV:'Atlantic/Cape_Verde',CI:'Africa/Abidjan',GH:'Africa/Accra',ZW:'Africa/Harare',ZM:'Africa/Lusaka',MZ:'Africa/Maputo',RU:'Europe/Moscow'};
  const MULTI='US CA AU BR RU MX ID KZ CL'.split(' ');
  async function infoHTML(cc,tz,date){
    const doc=docOf(cc);let f=null;try{f=await country(cc)}catch(e){}
    const plug=(typeof PLUG!=='undefined'&&PLUG[cc])||PL[cc]||'';
    const cur=(typeof CUR!=='undefined'&&CUR[cc])||(f&&f.cur[0])||'';const code=(typeof CURC!=='undefined'&&CURC[cc])||(f&&f.code)||'';
    const R=[['🛂','Papiers',doc],['💶','Monnaie',cur?cur+(code&&code!=='EUR'?` (${code})`:'')+(code==='EUR'?' · comme en France':''):''],['🔌','Prises',plug?plug+(needAd(plug)?' · adaptateur à prévoir':''):''],
      ['🗣','Langue',f&&f.lang.length?f.lang.join(', '):''],['🕒','Heure',(tz||CTZ[cc])?offTxt(tzOff(tz||CTZ[cc],date))+(!tz&&MULTI.includes(cc)?' (capitale ou côte est : plusieurs fuseaux)':''):''],['🚗','Conduite',LEFT.includes(cc)||(f&&f.left)?'À gauche ⚠ (volant à droite)':(f&&f.right)||cc?'À droite, comme en France':''],['🚰','Eau du robinet',WAT[cc]?WTX[WAT[cc]]:cc&&cc!=='FR'?'Pas d\'info fiable : bouteille conseillée':''],
      ['🏛','Capitale',f&&f.cap.length?f.cap.join(', '):''],['🚑','Urgences',f&&f.em.length?f.em.join(' · '):''],['📞','Indicatif',f&&f.call?'+'+f.call.replace(/^\+/,''):'']].filter(r=>r[2]);
    return `<div class="info">${R.map(([i,l,v])=>`<div><span>${i}</span><b>${esc(l)}</b><small>${esc(v)}</small></div>`).join('')}</div>
      <p class="pn" style="margin-top:10px">${cc==='FR'?'':`Formalités vérifiées en ${typeof DOCV!=='undefined'?DOCV:'2026'}. Elles changent souvent : revérifiez avant de réserver. `}${A(fd(),'Conseils aux voyageurs (France Diplomatie)')}${EU.includes(cc)?' · '+A('https://www.ameli.fr/assure/droits-demarches/europe-international/protection-sociale-europe/carte-europeenne-d-assurance-maladie','Carte européenne d\'assurance maladie'):''}</p>`;
  }
  async function foodHTML2(cc){
    let l=[];try{l=await dishes(cc)}catch(e){return ''}
    if(!l.length)return '';
    return `<p style="margin:0 0 6px;font-weight:600">À goûter</p><ul class="food">${l.map(x=>`<li><b>${esc(x.n)}</b>${x.d?` <small>${esc(x.d)}</small>`:''}</li>`).join('')}</ul>`;
  }

  /* ---- lieux à visiter dans un large rayon (îles, régions, pays) ---- */
  async function wide(lat,lon,r){
    const k='fw2:'+lat.toFixed(1)+','+lon.toFixed(1)+':'+r;const c=C.get(k,30);if(c)return c;
    const rows=await SP(`SELECT ?item ?itemLabel ?itemDescription ?sl ?loc WHERE { SERVICE wikibase:around { ?item wdt:P625 ?loc. bd:serviceParam wikibase:center "Point(${lon} ${lat})"^^geo:wktLiteral. bd:serviceParam wikibase:radius "${r}". } ?item wikibase:sitelinks ?sl. FILTER(?sl>4) FILTER NOT EXISTS{?item wdt:P585 ?pt} FILTER NOT EXISTS{?item wdt:P580 ?st} FILTER NOT EXISTS{?item wdt:P576 ?ds} FILTER NOT EXISTS{?item wdt:P31 wd:Q5} SERVICE wikibase:label { bd:serviceParam wikibase:language "fr,en". } } ORDER BY DESC(?sl) LIMIT 160`);
    const out=rows.map(b=>{const m=V(b,'loc')&&V(b,'loc').match(/Point\(([-\d.]+) ([-\d.]+)\)/);return {n:V(b,'itemLabel'),d:V(b,'itemDescription')||'',lat:m?+m[2]:null,lon:m?+m[1]:null}}).filter(x=>x.n&&!/^Q\d+$/.test(x.n)&&!/\b(1[5-9]|20)\d\d\b/.test(x.n));
    C.set(k,out);return out;
  }
  /* ---- programme jour par jour ---- */
  const km=(a,b)=>{const r=x=>x*Math.PI/180;return 12742*Math.asin(Math.sqrt(Math.sin(r(b.lat-a.lat)/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(r(b.lon-a.lon)/2)**2))};
  function plan(city,g,sg,vy,s,wd){
    const nights=Math.max(1,days(s.dep,s.ret));
    const seen=new Set();const pool=[];
    const add=x=>{const k=norm(x.n);if(!k||seen.has(k))return;seen.add(k);pool.push(x)};
    const ADM=/\b(ville|commune|préfecture|province|région|district|arrondissement|municipalit|comté|canton|état|pays|capitale|subdivision|agglomération|city|town|prefecture|county|village|gare|station|aéroport|université|école|lycée|hôpital|stade|club|équipe|entreprise|société|university|human settlement|bataille|guerre|pandémie|épidémie|marée noire|colonie|catastrophe|élection|cyclone|naufrage|accident|attentat|battle|war|pandemic|disaster|event|événement|organisation|parti|diocèse|circonscription|administrative|division|bibliothèque|library|archives|ministère|ambassade|tribunal|prison)\b/i;
    (sg||[]).filter(x=>!ADM.test(x.d||'')).forEach(x=>add({n:x.n,d:x.d,lat:x.lat,lon:x.lon}));
    (vy&&vy.items||[]).filter(x=>x.type==='voir'||x.type==='faire').sort((a,b)=>(b.lat!=null)-(a.lat!=null)).slice(0,25).forEach(x=>add({n:x.name,d:x.desc,lat:x.lat,lon:x.lon,price:x.price,hours:x.hours}));
    (wd||[]).filter(x=>!ADM.test(x.d||'')&&norm(x.n)!==norm(city)&&!/île|ile|island|océan|mer |archipel|aéroport|airport/i.test(x.d+' ')).forEach(x=>add(x));
    // ordre de visite : les plus connus d'abord, regroupés par quartier
    const geo=pool.filter(x=>x.lat!=null&&g&&km(g,x)<(wd?140:40)),nog=pool.filter(x=>!(x.lat!=null&&g&&km(g,x)<(wd?140:40)));
    const full=nights-1;const per=full>=6?2:3;const want=Math.min(pool.length,Math.max(0,full*per+1));
    let top=[...geo.slice(0,want)];top=top.concat(nog.slice(0,Math.max(0,want-top.length)));
    const groups=[];const rest=top.slice();
    while(rest.length){const seed=rest.shift();const gr=[seed];if(seed.lat!=null){rest.sort((a,b)=>(a.lat==null?1e9:km(seed,a))-(b.lat==null?1e9:km(seed,b)))}while(gr.length<per&&rest.length&&(seed.lat==null||rest[0].lat==null||km(seed,rest[0])<(wd?14:4)))gr.push(rest.shift());groups.push(gr)}
    // fusionner les petits groupes si on a trop de jours
    const L=[];const D=k=>addDays(s.dep,k);
    L.push({day:D(0),t:'Arrivée à '+city,s:'Installation, puis balade dans le centre pour prendre ses repères',acts:groups.length>full?groups.pop():[]});
    for(let i=1;i<nights;i++){
      const gr=groups.shift();
      if(gr)L.push({day:D(i),t:gr.map(x=>x.n).slice(0,3).join(' · '),acts:gr});
      else if(i%3===0||i===nights-1)L.push({day:D(i),t:'Journée libre',s:'Repos, shopping ou retour sur un coup de cœur',free:true});
      else L.push({day:D(i),t:'Excursion autour de '+city,s:'Une journée pour sortir de la ville : village, plage, parc ou site naturel à moins de 2 h',ex:true});
    }
    L.push({day:D(nights),t:'Départ',s:'Dernier petit-déjeuner et dernières emplettes avant de rentrer',free:true});
    const left=groups.flat();
    return {L,left};
  }
  function progHTML(P,city,cc){
    const lk=x=>`<span class="lk">${A(L.map(x.n+' '+city),'Carte et horaires')}${A(L.tag(x.n+' '+city),'TikTok','tt')}${A(ddg('getyourguide.fr',x.n+' '+city),'Billets')}</span>`;
    const TIX=/musée|museum|palais|palace|château|castle|tour |tower|observatoire|aquarium|cathédrale|basilique|site archéologique|archaeological|zoo|parc d'attractions|galerie|gallery/i;
    const BIG=/musée|museum|parc national|national park|site archéologique|archaeological|palais|palace|château|castle|zoo|aquarium|jardin botanique|parc|park|cité|ruines|ruins|forteresse|fortress/i;
    return P.L.map(x=>{
      const acts=(x.acts||[]);
      const slots=[];if(acts.length){const big=acts.filter(a=>BIG.test(a.n+' '+(a.d||''))),sm=acts.filter(a=>!big.includes(a));
        const m=big[0]?[big[0]]:sm.splice(0,Math.min(2,sm.length));const ap=[...big.slice(1),...sm.filter(a=>!m.includes(a))];
        const arv=x.t.startsWith('Arrivée');if(arv){slots.push(['Fin de journée',[...m,...ap].slice(0,2)])}else{slots.push(['Matin',m]);if(ap.length)slots.push(['Après-midi',ap])}slots.push(['Soir',null])}
      const body=slots.length?slots.map(([l,arr])=>`<div class="ps"><span class="pl">${l}</span><div>${arr?arr.map(a=>`<div class="pi"><b>${esc(a.n)}</b>${TIX.test(a.n+' '+(a.d||''))?' <span class="rv tix">Billet conseillé en ligne</span>':''}${a.d?`<small>${esc(a.d.slice(0,140))}</small>`:''}${lk(a)}</div>`).join(''):`<span>Dîner et balade dans le quartier</span><span class="lk">${A(L.map('restaurants '+(arr===null&&acts[0]?acts[0].n+' ':'')+city),'Restos autour')}${A(L.map('bar '+city),'Bars')}</span>`}</div></div>`).join(''):'';
      const ex=x.ex?`<span class="lk">${A(L.map('excursion autour de '+city),'Idées sur Google Maps')}${A(ddg('getyourguide.fr','excursion depuis '+city),'Excursions GetYourGuide')}${cc?`<a href="#c-${cc.toLowerCase()}">Autres lieux du pays</a>`:''}</span>`:'';
      return `<li class="${x.free||x.ex?'free':''}"><b class="d">${fmtDay(x.day)}</b><div><b>${esc(x.t.startsWith('Arrivée')||x.t.startsWith('Départ')||!acts.length?x.t:acts[0].n+(acts[1]?' et '+acts[1].n:''))}</b>${x.s?`<small>${esc(x.s)}</small>`:''}${body}${ex}</div></li>`}).join('')+
      (P.left.length?`<li class="free"><b class="d">En plus</b><div><b>Si vous avez le temps</b><small>${P.left.map(a=>esc(a.n)).join(' · ')}</small></div></li>`:'');
  }
  function hotelsHTML(city,vy,s){
    const rooms=Math.ceil(s.pax/2);
    const it=(vy&&vy.items||[]).filter(x=>x.type==='dormir').slice(-8).reverse();
    return `<div class="sites">
      ${[[L.bk(city,s,rooms,true),'Hôtels 4-5★ notés 8+','Booking, à vos dates'],[L.bk(city,s,rooms,false).replace('&group_children=0','&group_children=0&nflt='+E('class=5')),'Hôtels 5★','Le haut de gamme'],[L.ab(city,s,0,true),'Airbnb coups de cœur','Logements les mieux notés'],[L.map('meilleurs hôtels '+city),'Carte des hôtels','Notes Google à jour']].map(([u,t,x])=>`<a class="site" href="${esc(u)}" target="_blank" rel="noopener"><b>${esc(t)}</b><small>${esc(x)}</small></a>`).join('')}</div>
      ${it.length?`<p style="margin:14px 0 6px;font-weight:600">Adresses repérées par Wikivoyage</p><ul class="vl">${it.map(x=>`<li><b>${esc(x.name)}</b>${x.desc?`<small>${esc(x.desc)}</small>`:''}${x.price?`<small>Prix indicatif : ${esc(x.price)}</small>`:''}<br><span class="lk">${A(L.bk(x.name+' '+city,s,rooms),'Booking')}${A(L.map(x.name+' '+city),'Carte')}</span></li>`).join('')}</ul><p class="pn">Vérifiez les avis récents avant de réserver.</p>`:''}`;
  }
  function vidHTML(city,s){const n=Math.max(1,days(s.dep,s.ret))+1;
    return A(L.yt(city+' vlog voyage'),'Vlogs YouTube','btn sm')+A(L.tag(city+' voyage'),'TikTok '+esc(city),'btn sm')+A(L.yt(city+' itinéraire '+n+' jours'),'Itinéraires '+n+' jours','btn sm')+A(L.yt(city+' que faire'),'Que faire','btn sm')}

  let tok=0;
  async function fillQuery(){
    const my=++tok;const s=S;const name=curQ&&curQ.name;if(!name)return;const cc=curQ.cc||'';
    const still=()=>my===tok&&curQ&&curQ.name===name;
    $('qP').innerHTML='<li class="free"><div><small>Préparation du programme…</small></div></li>';$('qPH').textContent='Programme';
    $('qH').innerHTML=hotelsHTML(name,null,s);$('qVid').innerHTML=vidHTML(name,s);$('qI').innerHTML='<p class="mut">Chargement…</p>';$('qFood').innerHTML='';
    let g=null;try{g=await LIVE.geo(name,cc)}catch(e){}
    const cc2=cc||(g&&g.cc)||'';
    infoHTML(cc2,g&&g.tz,s.dep).then(h=>{if(still())$('qI').innerHTML=h}).catch(()=>{if(still())$('qI').innerHTML=`<p class="pn">${A(fd(),'Conseils aux voyageurs (France Diplomatie)')}</p>`});
    if(cc2)foodHTML2(cc2).then(h=>{if(still())$('qFood').innerHTML=h?h+'<hr class="sep">':''});
    const [sg,vy]=await Promise.all([g?sights(g.lat,g.lon,name).catch(()=>[]):[],LIVE.voyage(name).catch(()=>null)]);
    if(!still())return;
    let wd=null;const need=Math.max(4,(Math.max(1,days(s.dep,s.ret))-1)*2);
    const have=new Set([...(sg||[]).map(x=>norm(x.n)),...((vy&&vy.items)||[]).filter(x=>x.type==='voir'||x.type==='faire').map(x=>norm(x.name))]).size;
    if(g&&have<need){try{wd=await wide(g.lat,g.lon,60);if(wd.length<need)wd=await wide(g.lat,g.lon,150)}catch(e){}}
    if(!still())return;
    const P=plan(name,g,sg,vy,s,wd);
    $('qPH').textContent=`Programme sur ${P.L.length} jours`;
    $('qP').innerHTML=progHTML(P,name,cc2);
    $('qH').innerHTML=hotelsHTML(name,vy,s);
    curQ.prog=P.L.map(x=>({day:x.day,t:x.t,s:x.s||'',acts:(x.acts||[]).map(a=>a.n)}));
  }
  async function fillCountry(cc){
    const el=$('cI');if(!el)return;el.innerHTML='<p class="mut">Chargement…</p>';$('cFood').innerHTML='';
    let tz='';try{const f=await country(cc);if(f.cap[0]){const g=await LIVE.geo(f.cap[0],cc);tz=g&&g.tz||''}}catch(e){}
    if(!curC||curC.cc!==cc)return;
    el.innerHTML=await infoHTML(cc,tz,S.dep).catch(()=>'');
    const fh=await foodHTML2(cc);if(curC&&curC.cc===cc){$('cFood').innerHTML=fh;$('cFoodBox').hidden=!fh}
  }
  async function fillDest(d){
    const el=$('dI');if(!el)return;el.innerHTML='<p class="mut">Chargement…</p>';
    let tz='';try{const g=await LIVE.geo(d.city,d.cc);tz=g&&g.tz||''}catch(e){}
    if(curD!==d)return;el.innerHTML=await infoHTML(d.cc,tz,S.dep).catch(()=>'');
  }
  return {fillQuery,fillCountry,fillDest,infoHTML,docOf,plan};
})();
{const _rq=renderQuery;renderQuery=async function(q){const r=await _rq(q);FICHE.fillQuery();return r}}
{const _rc=renderCountry;renderCountry=async function(cc){const r=await _rc(cc);FICHE.fillCountry(cc.toUpperCase());return r}}
{const _rd=renderDest;renderDest=function(id){const r=_rd(id);if(curD)FICHE.fillDest(curD);return r}}
