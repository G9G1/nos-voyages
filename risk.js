/* Sécurité : avis officiels de France Diplomatie, pays par pays.
   n : 3 = formellement déconseillé (tout ou presque tout le pays), 2 = déconseillé sauf raison impérative (tout ou grande partie),
       1 = certaines zones seulement, ou contexte régional à surveiller.
   s : adresse de la fiche officielle, t : résumé avec nos mots, v : date de vérification.
   Un pays absent de la liste n'est pas « sans risque » : il n'a simplement pas d'alerte ici. */
const RISK=(()=>{
  const V='28 décembre 2026';
  const L={
    CU:{n:3,s:'cuba',t:'Frappes aériennes américaines sur La Havane le 28 décembre 2026 : la situation est très instable et peut vite se dégrader. Tout voyage à Cuba est formellement déconseillé, et le trafic aérien peut être perturbé. Le pays connaît aussi une grave crise de l\'énergie.',v:'2 janvier 2027'},
    UA:{n:3,s:'ukraine',t:'Guerre en cours sur tout le territoire.',v:'31 décembre 2026'},
    RU:{n:3,s:'russie',t:'Tout le pays est déconseillé en raison de la guerre menée en Ukraine.',v:'31 décembre 2026'},
    BY:{n:3,s:'bielorussie',t:'Tout le pays est formellement déconseillé.',v:'2 janvier 2027'},
    IR:{n:3,s:'iran',t:'Risque d\'arrestation et de détention arbitraires, même pour de simples touristes. Tout voyage est déconseillé, quel que soit le motif.',v:'31 décembre 2026'},
    AF:{n:3,s:'afghanistan',t:'Tout le pays est formellement déconseillé.',v:'31 décembre 2026'},
    SY:{n:3,s:'syrie',t:'Tout le pays est formellement déconseillé.',v:'1er janvier 2027'},
    YE:{n:3,s:'yemen',t:'Tout le pays est formellement déconseillé.',v:'31 décembre 2026'},
    KP:{n:3,s:'coree-du-nord',t:'Tout le pays est formellement déconseillé.',v:'31 décembre 2026'},
    HT:{n:3,s:'haiti',t:'Gangs armés et risque d\'enlèvement très élevé dans tout le pays.',v:'2 janvier 2027'},
    ML:{n:3,s:'mali',t:'Tout le pays est formellement déconseillé.',v:'1er janvier 2027'},
    BF:{n:3,s:'burkina-faso',t:'Tout le pays est formellement déconseillé.',v:'1er janvier 2027'},
    NE:{n:3,s:'niger',t:'Tout le pays est formellement déconseillé.',v:'1er janvier 2027'},
    SD:{n:3,s:'soudan',t:'Tout le pays est formellement déconseillé.',v:'1er janvier 2027'},
    LY:{n:3,s:'libye',t:'Presque tout le pays est formellement déconseillé, Tripoli compris.',v:'1er janvier 2027'},
    CF:{n:3,s:'republique-centrafricaine',t:'Presque tout le pays est formellement déconseillé.'},
    SS:{n:3,s:'soudan-du-sud',t:'Presque tout le pays est formellement déconseillé.',v:'2 janvier 2027'},
    SO:{n:3,s:'somalie',t:'Presque tout le pays est formellement déconseillé.',v:'2 janvier 2027'},
    IL:{n:2,s:'israel-palestine',t:'Tout le pays est déconseillé sauf raison impérative. Les abords de Gaza, la frontière avec le Liban et le Golan sont formellement déconseillés.',v:'2 janvier 2027'},
    PS:{n:2,s:'israel-palestine',t:'Cisjordanie déconseillée sauf raison impérative, bande de Gaza formellement déconseillée.',v:'2 janvier 2027'},
    LB:{n:2,s:'liban',t:'Le sud, la plaine de la Bekaa et l\'extrême nord sont formellement déconseillés ; tout le reste du pays l\'est sauf raison impérative. Des manifestations peuvent bloquer la route de l\'aéroport de Beyrouth.',v:'30 décembre 2026'},
    IQ:{n:2,s:'irak',t:'Une grande partie du pays est formellement déconseillée, le reste l\'est en grande partie sauf raison impérative.',v:'2 janvier 2027'},
    SA:{n:2,s:'arabie-saoudite',t:'Tout le pays est déconseillé sauf raison impérative. La zone proche du Yémen et les aéroports de Riyad et de Dammam, même en escale, sont formellement déconseillés (missiles et drones). Évitez aussi le centre financier de Riyad et les abords des ports de la mer Rouge.',v:'1er janvier 2027'},
    BH:{n:2,s:'bahrein',t:'Tout le pays est déconseillé sauf raison impérative, à cause de la crise au Moyen-Orient.',v:'1er janvier 2027'},
    KW:{n:2,s:'koweit',t:'Tout le pays est déconseillé sauf raison impérative. La frontière avec l\'Irak est formellement déconseillée.',v:'1er janvier 2027'},
    AZ:{n:2,s:'azerbaidjan',t:'Risque d\'arrestation et de détention arbitraires pour les Français. Le Haut-Karabagh et les frontières avec l\'Arménie sont formellement déconseillés (mines).',v:'2 janvier 2027'},
    PK:{n:2,s:'pakistan',t:'Plusieurs régions sont formellement déconseillées (terrorisme, frontières), le reste l\'est sauf raison impérative.'},
    BD:{n:2,s:'bangladesh',t:'Tout le pays est déconseillé sauf raison impérative (risque terroriste). La frontière birmane est formellement déconseillée.'},
    MM:{n:2,s:'birmanie',t:'Conflit armé : de nombreuses régions sont formellement déconseillées, le reste du pays l\'est sauf raison impérative.'},
    NG:{n:2,s:'nigeria',t:'Terrorisme et enlèvements : plusieurs régions sont formellement déconseillées, beaucoup d\'autres le sont sauf raison impérative.'},
    ET:{n:2,s:'ethiopie',t:'Conflits armés : le Tigré, la région Amhara et plusieurs frontières sont formellement déconseillés.'},
    VE:{n:2,s:'venezuela',t:'Caracas et les grandes villes sont déconseillées sauf raison impérative (criminalité violente). Les zones frontalières sont formellement déconseillées.'},
    HN:{n:2,s:'honduras',t:'Une grande partie du pays est déconseillée sauf raison impérative (gangs, criminalité très élevée).'},
    TD:{n:2,s:'tchad',t:'Le nord, la région du lac Tchad et les frontières sont formellement déconseillés ; d\'autres régions le sont sauf raison impérative.'},
    CD:{n:2,s:'republique-democratique-du-congo',t:'L\'est du pays (Goma, Bukavu, Virunga) et plusieurs provinces sont formellement déconseillés ; le reste l\'est en grande partie sauf raison impérative.'},
    ER:{n:2,s:'erythree',t:'Tout déplacement hors d\'Asmara est déconseillé sauf raison impérative. Les frontières avec l\'Éthiopie et le Soudan sont formellement déconseillées.'},
    PY:{n:1,s:'paraguay',t:'Vigilance renforcée dans tout le pays ; déconseillées sauf raison impérative : la zone frontalière entre les départements de San Pedro et de Concepción (groupe armé EPP), la ville de Pedro Juan Caballero (Amambay) et les zones non peuplées du Canindeyú (narcotrafic). Ne conduisez pas de nuit, et tenez compte de la crue historique des fleuves de fin 2026.',v:'2 janvier 2027'},
    NI:{n:1,s:'nicaragua',t:'Bluefields et ses environs sont déconseillés sauf raison impérative (insécurité, narcotrafic) ; vigilance renforcée dans le reste du pays, avec une prudence particulière sur la côte caraïbe, dans les montagnes du nord et le triangle minier. Ne circulez pas de nuit, partez en volcan avec un guide et surveillez votre verre dans les bars.',v:'4 décembre 2026'},
    MN:{n:1,s:'mongolie',t:'Aucune zone déconseillée mais vigilance renforcée dans tout le pays ; après une attaque mortelle d\'ours en octobre 2026 près d\'Oulan-Bator, randonnées en forêt et en montagne à éviter temporairement, et permis spécial exigé dans les zones frontalières.',v:'2 janvier 2027'},
    BS:{n:1,s:'bahamas',t:'Vigilance renforcée dans tout l\'archipel : les violences contre les personnes augmentent à Nassau et à Freeport. Restez dans les quartiers touristiques et évitez de circuler seul la nuit.',v:'30 décembre 2026'},
    GT:{n:1,s:'guatemala',t:'Une bande de 20 km le long des frontières mexicaine (San Marcos, Huehuetenango) et hondurienne, les zones 6, 7, 12 et 18 de la capitale et Villa Nueva sont déconseillées sauf raison impérative ; vigilance renforcée dans le reste du pays (agressions, faux taxis). L\'INGUAT recommande de ne pas gravir l\'Acatenango, et l\'ascension du Fuego est interdite.',v:'30 décembre 2026'},
    PA:{n:1,s:'panama',t:'La frontière avec la Colombie dans le Darién est formellement déconseillée ; le reste du Darién, l\'est de Guna Yala, la ville de Colón et plusieurs quartiers périphériques de Panama le sont sauf raison impérative. Vigilance renforcée dans la capitale, où vols et agressions augmentent : ne prenez que des taxis jaunes.'},
    CI:{n:1,s:'cote-d-ivoire',t:'Formellement déconseillés : toute la zone frontalière du Mali et du Burkina Faso, le nord du Zanzan, l\'est des Savanes et le parc national de la Comoé. Déconseillée sauf raison impérative : la frontière du Liberia (Tabou, Taï, Grabo). Vigilance renforcée ailleurs, sans aucun trajet de nuit.',v:'2 janvier 2027'},
    GH:{n:1,s:'ghana',t:'La frontière nord avec le Burkina Faso (Bawku, Navrongo, Tumu) est formellement déconseillée ; le parc de Gbelé, la frontière ouest avec le Burkina Faso, le nord-ouest de la frontière ivoirienne et des bandes frontalières avec le Togo au nord-est sont déconseillés sauf raison impérative, et des couvre-feux visent plusieurs localités en conflit du nord et de la région d\'Oti. Ailleurs, vigilance renforcée : évitez de marcher la nuit à Accra (Jamestown, Nima), de rouler de nuit et de traverser le lac Volta.',v:'1er janvier 2027'},
    ZM:{n:1,s:'zambie',t:'La frontière nord avec la RDC (restes explosifs possibles dans la province du Nord-Ouest) et le secteur entre Livingstone et les chutes Victoria, où des touristes ont été agressés, sont déconseillés sauf raison impérative ; le site des chutes et les grands hôtels voisins restent sûrs. Évitez de marcher et de rouler entre les villes la nuit, prenez un taxi en ville.',v:'1er janvier 2027'},
    JM:{n:1,s:'jamaique',t:'Spanish Town est formellement déconseillée, même en transit. Ailleurs, vigilance renforcée : plusieurs quartiers de Kingston et de Montego Bay sont à éviter, et il vaut mieux ne pas circuler de nuit.',v:'30 décembre 2026'},
    AE:{n:1,k:'Contexte régional tendu',s:'emirats-arabes-unis',t:'Vigilance renforcée dans tout le pays à cause des tensions avec l\'Iran. Le voyage n\'est pas déconseillé, sauf aux abords des îles d\'Abou Moussa et de Tomb.',v:'2 janvier 2027'},
    QA:{n:1,k:'Contexte régional tendu',s:'qatar',t:'La situation régionale reste instable. Le voyage n\'est pas déconseillé, mais il faut rester vigilant et suivre les consignes locales.',v:'2 janvier 2027'},
    OM:{n:1,s:'oman',t:'Salalah, Douqm, Moussandam et la frontière avec le Yémen sont déconseillés sauf raison impérative.',v:'2 janvier 2027'},
    JO:{n:1,s:'jordanie',t:'Les frontières avec la Syrie et l\'Irak sont formellement déconseillées. Le nord-est (Azraq, Mafraq), Ma\'an, Aqaba et ses environs et la frontière avec les territoires palestiniens sont déconseillés sauf raison impérative (tirs de missiles et de drones, débris).',v:'2 janvier 2027'},
    EG:{n:1,s:'egypte',t:'Le nord du Sinaï, le désert vers la Libye et la frontière avec le Soudan sont formellement déconseillés. L\'ouest du Fayoum et d\'Abou Simbel et les environs sud et ouest de Marsa Matrouh le sont sauf raison impérative.',v:'2 janvier 2027'},
    TR:{n:1,s:'turquie',t:'Les abords des frontières avec la Syrie et l\'Irak sont formellement déconseillés ; plusieurs provinces du sud-est (Gaziantep, Şanlıurfa, Diyarbakır…) le sont sauf raison impérative.',v:'2 janvier 2027'},
    TN:{n:1,s:'tunisie',t:'L\'extrême sud saharien et les montagnes proches de l\'Algérie (Chambi…) sont formellement déconseillés ; une partie du sud désertique et la bande de 5 km le long de l\'Algérie au nord-ouest le sont sauf raison impérative.',v:'30 décembre 2026'},
    DZ:{n:1,s:'algerie',t:'Les zones proches des frontières (Libye, Mali, Niger, Tunisie, Maroc) sont formellement déconseillées ; certaines montagnes et régions le sont sauf raison impérative.'},
    MA:{n:1,s:'maroc',t:'Seule la bande le long de la frontière mauritanienne est formellement déconseillée. Vigilance au Sahara occidental et au sud de la frontière algérienne.',v:'30 décembre 2026'},
    MR:{n:1,s:'mauritanie',t:'L\'est et le nord du pays sont formellement déconseillés.'},
    KE:{n:1,s:'kenya',t:'Les frontières avec la Somalie, l\'Éthiopie et le Soudan du Sud et la partie continentale de Lamu sont formellement déconseillées ; la côte au nord de Malindi, une partie du nord et quelques quartiers de Nairobi le sont sauf raison impérative.',v:'30 décembre 2026'},
    TZ:{n:1,s:'tanzanie',t:'La frontière avec le Mozambique et la région de Mtwara sont formellement déconseillées ; Lindi, Ruvuma, Kagera et Kigoma le sont sauf raison impérative.',v:'30 décembre 2026'},
    IN:{n:1,s:'inde',t:'La vallée du Cachemire, les abords de la frontière pakistanaise et la route Srinagar–Ladakh sont formellement déconseillés.',v:'30 décembre 2026'},
    TH:{n:1,s:'thailande',t:'L\'extrême sud (Pattani, Yala, Narathiwat, Songkhla), la frontière birmane (sauf Mae Sot) et 20 km le long du Cambodge sont formellement déconseillés ; Satun et Phatthalung le sont sauf raison impérative.',v:'2 janvier 2027'},
    KH:{n:1,s:'cambodge',t:'La bande de 20 km le long de la frontière thaïlandaise est formellement déconseillée : la trêve reste fragile.',v:'2 janvier 2027'},
    LA:{n:1,s:'laos',t:'La zone frontalière avec la Birmanie est déconseillée sauf raison impérative.'},
    MY:{n:1,s:'malaisie',t:'La côte est de Sabah et ses îles (Semporna, Sandakan, Tawau) sont formellement déconseillées : risque d\'enlèvement.'},
    ID:{n:1,s:'indonesie',t:'Les montagnes de Papouasie centrale et certaines zones maritimes au nord sont déconseillées sauf raison impérative.'},
    PH:{n:1,s:'philippines',t:'L\'ouest de Mindanao et la mer entre le sud de Palawan et l\'archipel de Sulu sont formellement déconseillés ; une grande partie du reste de Mindanao l\'est sauf raison impérative.',v:'30 décembre 2026'},
    UZ:{n:1,s:'ouzbekistan',t:'La bande frontalière avec l\'Afghanistan est formellement déconseillée ; Termez l\'est sauf raison impérative.'},
    AM:{n:1,s:'armenie',t:'Les zones frontalières avec l\'Azerbaïdjan et la route M16 entre Idjevan et Noyemberian sont formellement déconseillées ; le Syunik (sud) l\'est sauf raison impérative.'},
    GE:{n:1,s:'georgie',t:'L\'Abkhazie, l\'Ossétie du Sud et leurs abords sont formellement déconseillés.'},
    CO:{n:1,s:'colombie',t:'Les frontières, la côte Pacifique et le sud-ouest (Cali, Popayán, Pasto) sont en grande partie formellement déconseillés ; d\'autres régions le sont sauf raison impérative.'},
    PE:{n:1,s:'perou',t:'La vallée du VRAEM (centre) et la frontière avec la Colombie sont formellement déconseillées ; Abancay et la région de Huánuco le sont sauf raison impérative.',v:'30 décembre 2026'},
    EC:{n:1,s:'equateur',t:'La frontière avec la Colombie jusqu\'à Esmeraldas est formellement déconseillée ; les provinces côtières d\'Esmeraldas, Manabí, Santa Elena, Guayas (Guayaquil), El Oro, Los Ríos et Santo Domingo le sont sauf raison impérative, sous état d\'exception depuis le 15 décembre 2026. Vigilance à Quito (agressions en taxi).',v:'30 décembre 2026'},
    MX:{n:1,s:'mexique',t:'Tamaulipas, Colima, Tijuana, Culiacán, le sud du Michoacán et une grande partie du Guerrero sont formellement déconseillés ; plusieurs États du nord et une partie du Chiapas le sont sauf raison impérative.',v:'30 décembre 2026'},
    BO:{n:1,s:'bolivie',t:'La zone frontalière avec le Brésil est déconseillée sauf raison impérative (trafics, armes). Vigilance renforcée dans le reste du pays : restez à l\'écart des manifestations.',v:'2 janvier 2027'},
    BR:{n:1,s:'bresil',t:'La frontière avec le Venezuela est formellement déconseillée ; d\'autres zones frontalières le sont sauf raison impérative.'}
  };
  const T={3:['⛔','Voyage formellement déconseillé'],2:['⚠️','Voyage déconseillé sauf raison impérative'],1:['ℹ️','Certaines zones sont déconseillées']};
  const get=cc=>L[String(cc||'').toUpperCase()]||null;
  const lvl=cc=>{const r=get(cc);return r?r.n:0};
  function html(cc){const r=get(cc);if(!r)return '';
    const u='https://www.diplomatie.gouv.fr/fr/information-par-pays/'+r.s+'/';
    return `<div class="risk r${r.n}" role="note"><span class="ri" aria-hidden="true">${T[r.n][0]}</span><div><b>${esc(r.k||T[r.n][1])}</b><p>${esc(r.t)}</p>${r.n>1?'<p>Avant de réserver, lisez l\'avis officiel et vérifiez ce que couvre votre assurance : beaucoup de contrats excluent les zones déconseillées.</p>':''}<small>${A(u+'dernieres-minutes-et-alertes','Dernières alertes')} · ${A(u+'conseils-aux-voyageurs-securite','Carte des zones')} · France Diplomatie, vérifié le ${esc(r.v||V)}</small></div></div>`}
  /* rappel sous le titre, visible dès l'ouverture sur téléphone */
  function pill(view,cc){const h=document.querySelector('#'+view+' .dh h1,#'+view+' .dh .ttl');if(!h)return;const r=get(cc);let p=h.parentNode.querySelector('.rkp');if(p)p.remove();
    if(r&&r.n>1){p=document.createElement('button');p.type='button';p.className='rkp r'+r.n;p.textContent=T[r.n][0]+' '+T[r.n][1];p.onclick=()=>{const b=document.querySelector('#'+view+' .riskw');if(b)b.scrollIntoView({block:'center',behavior:'smooth'})};h.after(p)}}
  /* bandeau tout en haut de la page, avant l'estimation */
  function put(view,cc){const w=document.querySelector('#'+view+' > .wrap');if(!w)return;pill(view,cc);let b=w.querySelector(':scope > .riskw');const h=html(cc);
    if(!h){if(b)b.remove();return}
    if(!b){b=document.createElement('div');b.className='riskw';w.prepend(b)}
    if(b.dataset.cc!==String(cc)){b.dataset.cc=cc;b.innerHTML=h}}
  const ccOf=href=>{let h=String(href||'').replace(/^#/,'');try{h=decodeURIComponent(h)}catch(e){}
    if(h.startsWith('d-')){const d=D.find(x=>x.id===h.slice(2));return d?d.cc:''}
    if(h.startsWith('q-'))return h.split('~')[1]||'';if(h.startsWith('c-'))return h.slice(2).split('~')[0];return ''};
  /* étiquette sur les cartes de résultats et de favoris */
  function cards(){if(!D.length)return;document.querySelectorAll('#res a.card:not([data-rk]),#favL a.card:not([data-rk])').forEach(a=>{a.dataset.rk='1';const n=lvl(ccOf(a.getAttribute('href')));
    if(n>1)a.insertAdjacentHTML('beforeend',`<span class="rkb r${n}">${T[n][0]} ${n===3?'Voyage déconseillé':'Déconseillé sauf urgence'}</span>`)})}
  return {get,lvl,html,put,cards,ccOf};
})();
{const _r=renderDest;renderDest=function(id){const r=_r(id);const d=D.find(x=>x.id===id);RISK.put('vD',d&&d.cc);return r}}
{const _r=renderQuery;renderQuery=async function(q){const h=location.hash;RISK.put('vQ',RISK.ccOf(h));const r=await _r(q);if(location.hash===h&&curQ&&curQ.cc)RISK.put('vQ',curQ.cc);return r}}
{const _r=renderCountry;renderCountry=async function(cc){RISK.put('vC',String(cc).split('~')[0].toUpperCase());return _r(cc)}}
{const _r=renderTrip;renderTrip=function(id){const r=_r(id);const t=trips[id];if(t){const d=t.dest&&D.find(x=>x.id===t.dest);RISK.put('vT',t.status==='fini'?'':t.cc||(d&&d.cc)||(t.rt&&t.rt.cc)||'')}return r}}
new MutationObserver(()=>RISK.cards()).observe(document.body,{childList:true,subtree:true});
