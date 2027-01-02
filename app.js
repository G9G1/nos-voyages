/* Nos voyages — application (GitHub Pages + Firebase, ou stockage local) */
const $=i=>document.getElementById(i);
const E=encodeURIComponent;
/* données venant de liens ou d'autres comptes : ni balises, ni liens exécutables */
const cleanStr=s=>/^[\s\u0000-\u001f]*(j\s*a\s*v\s*a|v\s*b)\s*s\s*c\s*r\s*i\s*p\s*t\s*:|^\s*data\s*:\s*[a-z]+\//i.test(s)?'':s.replace(/<(?=[a-z\/!?])/gi,'‹');
const cleanData=(v,n=0)=>typeof v==='string'?cleanStr(v):!v||typeof v!=='object'||n>12?v:Array.isArray(v)?v.map(x=>cleanData(x,n+1)):Object.getPrototypeOf(v)===Object.prototype?Object.fromEntries(Object.entries(v).map(([k,x])=>[cleanStr(k),cleanData(x,n+1)])):v;
const okId=s=>typeof s==='string'&&/^[\w-]{1,80}$/.test(s);
const okHash=h=>typeof h==='string'&&/^#[a-z]/i.test(h);
const cleanTrip=v=>{if(!v||!okId(v.id))return null;const t=cleanData(v);t.items=(Array.isArray(t.items)?t.items:[]).filter(i=>i&&typeof i==='object').map(i=>okId(i.id)?i:Object.assign(i,{id:uid()}));t.acts=(Array.isArray(t.acts)?t.acts:[]).filter(a=>a&&typeof a==='object');return t};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MO=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const HOL=[2,4,7,8,12];
/* Vacances scolaires françaises (calendrier officiel, toutes zones) ; sinon approximation par mois */
let HOLS=(()=>{try{return JSON.parse(localStorage.getItem('hols3'))}catch(e){return null}})();
const holOver=(dep,ret)=>HOLS&&HOLS.d?HOLS.d.filter(h=>h.s<ret&&h.e>=dep&&!/Pont|Début/.test(h.n)):null;
function isHol(dep,ret){const o=holOver(dep,ret);return o?o.length>0:HOL.includes(pd(dep).getMonth()+1)}
/* Coût de la vie par pays : hôtel 4★ et dépenses du quotidien, base France = 1 */
const COST={NI:[0.45,0.45],PY:[0.55,0.45],BB:[1.4,1.3],MN:[0.6,0.65],CW:[1.3,1.2],CI:[0.65,0.55],GH:[0.65,0.5],RW:[0.8,0.55],BW:[0.9,0.7],ZM:[0.9,0.65],ZW:[1,.7],FJ:[.9,.75],NA:[.6,.6],PR:[1.3,1.2],SV:[.6,.5],AW:[1.5,1.3],DZ:[.45,.4],UY:[.85,.8],KZ:[.55,.45],CH:[1.6,1.6],NO:[1.4,1.5],IS:[1.5,1.5],DK:[1.3,1.3],SE:[1.15,1.2],FI:[1.1,1.15],GB:[1.3,1.25],IE:[1.3,1.25],LU:[1.3,1.3],BE:[1.05,1.05],NL:[1.2,1.15],DE:[1,1],AT:[1.05,1.05],FR:[1,1],IT:[1.05,1],ES:[.9,.85],PT:[.8,.75],GR:[.85,.8],MT:[.9,.85],CY:[.9,.85],HR:[.85,.8],SI:[.8,.8],CZ:[.75,.65],SK:[.65,.6],PL:[.65,.6],HU:[.65,.6],RO:[.55,.5],BG:[.5,.45],RS:[.55,.5],ME:[.65,.6],AL:[.5,.45],BA:[.5,.45],MK:[.45,.45],EE:[.75,.7],LV:[.65,.6],LT:[.65,.6],TR:[.6,.5],MA:[.55,.45],TN:[.45,.4],EG:[.5,.4],JO:[.8,.65],IL:[1.3,1.3],AE:[1.2,1.1],QA:[1.2,1.1],OM:[1,.8],SA:[1,.9],US:[1.5,1.4],CA:[1.3,1.2],MX:[.7,.55],CU:[.7,.6],DO:[.8,.7],CR:[.85,.75],PA:[.8,.7],CO:[.5,.4],PE:[.55,.45],BR:[.6,.5],AR:[.55,.45],CL:[.7,.6],BO:[.4,.35],EC:[.5,.45],GT:[.5,.45],JP:[1,.85],KR:[.9,.8],CN:[.7,.55],HK:[1.3,1.1],SG:[1.5,1.1],TW:[.8,.65],TH:[.45,.35],VN:[.4,.3],KH:[.4,.3],LA:[.35,.3],MY:[.45,.4],ID:[.45,.35],PH:[.5,.4],IN:[.45,.3],LK:[.5,.4],NP:[.35,.3],MV:[2,1.3],AU:[1.3,1.3],NZ:[1.3,1.25],ZA:[.6,.5],KE:[.9,.7],TZ:[1,.7],MU:[.9,.7],SC:[1.6,1.2],MG:[.5,.4],SN:[.6,.5],CV:[.7,.6],MQ:[1.1,1.1],GP:[1.1,1.1],RE:[1,1.05],PF:[1.8,1.6],NC:[1.3,1.3],BS:[1.6,1.4],JM:[1,.9],GE:[.5,.45],AM:[.5,.45],AZ:[.6,.5],MC:[2,1.8],AD:[.9,.9]};
const costIdx=cc=>COST[(cc||'').toUpperCase()]||[.8,.75];
const eur=x=>Math.round(x).toLocaleString('fr-FR')+' €';
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const todayStr=()=>iso(new Date());
const pd=s=>{const [y,m,d]=String(s).split('-').map(Number);return new Date(y,(m||1)-1,d||1)};
const days=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const addDays=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return iso(d)};
const fmt=s=>s?pd(s).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'}):'';
const fmtDay=s=>pd(s).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'});
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();

let D=[];
const TAGS=[['ski','⛷ Ski'],['soleil','Soleil'],['rando','Rando'],['visites','Visites'],['hiver','Neige / hiver'],['monde','Hors Europe']];
const S=Object.assign({from:'',back:'',home:null,air:'',dep:'2027-02-20',ret:'2027-02-27',pax:2,bud:2700,budIn:2700,budMode:'total',tags:[],tr:'avion',direct:false,off:false,sort:'price'},store.get('search',{}));

/* ---------- invitation : lien secret #i-CODE, nécessaire pour créer un compte (vérifié par les règles Firestore) ---------- */
const INV_RE=/^#i-([A-Za-z0-9]{12,40})$/;let invOpen=false;
function takeInvite(){const m=location.hash.match(INV_RE);if(!m)return;store.set('inv',m[1]);try{sessionStorage.removeItem('pollOnly')}catch(e){}history.replaceState(null,'',location.pathname+'#recherche');invOpen=true;setTimeout(openInvite,0)}
/* ouvre la création de compte dès que l'on sait que la personne n'est pas connectée */
function openInvite(n=0){if(!invOpen)return;if(!fb||!authReady){if(n<60)setTimeout(()=>openInvite(n+1),250);return}invOpen=false;if(user)return;
  $('login').hidden=false;$('lVerify').hidden=true;$('lf').hidden=false;if(!$('lf').classList.contains('signup'))$('lMode').click();$('lIntro').textContent='Vous êtes invité sur Ailleurs 🎉 Créez votre compte pour enregistrer vos voyages et les partager.'}
/* true : valable, false : non, null : impossible à vérifier (la base décidera) */
async function checkInvite(c){if(!okId(c)||c.length<12)return false;try{const s=await fb.fs.getDoc(fb.fs.doc(fb.db,'invites',c));return s.exists()}catch(e){return null}}
takeInvite();
const invCode=v=>{const m=String(v||'').trim().match(/(?:#i-)?([A-Za-z0-9]{12,40})$/);return m?m[1]:''};

/* ---------- d'où l'on part ---------- */
/* rien par défaut : S.home = {n,lat,lon} (ville tapée ou position de l'appareil), S.air = aéroport choisi. Les anciens réglages (Thionville, Luxembourg) sont remis à zéro une fois. */
if(S.dv!==2){Object.assign(S,{dv:2,from:'',back:'',backSet:false,home:null,air:'',direct:false});store.set('search',S)}
/* point de départ des calculs : la ville, sinon l'aéroport choisi, sinon Paris en attendant */
const airPos=c=>{const a=c&&(AIRS.find(x=>x[0]===c)||null);if(a)return {n:a[1],lat:a[2],lon:a[3]};const b=c&&AP.find(x=>x[0]===c);return b?{n:b[4],lat:b[1],lon:b[2]}:null};
const origin=s=>s.home||airPos(s.air)||{n:'Paris',lat:48.86,lon:2.35,def:true};
/* aéroport : écart de prix des vols (Europe / long-courrier) et coût pour y aller depuis chez soi */
function airOf(s){const x=AIRX[s.air]||(s.air?[1.1,1.2]:[1,1]),p=s.home&&airPos(s.air),km=p?kmBetween(s.home.lat,s.home.lon,p.lat,p.lon)*1.25:0;
  return {eu:x[0],far:x[1],km:Math.round(km),acc:km>40?Math.min(160,Math.round(km*.18)):0}}
const flightTxt=(d,s)=>{if(s.air==='LUX')return d.dt;if(s.home&&d.fx&&LAND[d.id])return `En voiture : ≈ ${hhm(landKm(d,s)/85)} depuis ${s.home.n}`;const o=airPos(s.air),i=String(d.iata||'').match(/[A-Z]{3}/),t=i&&airPos(i[0]);if(!o||!t)return '';const k=kmBetween(o.lat,o.lon,t.lat,t.lon);return k<150?'':`≈ ${hhm(k/780+.5)} de vol depuis ${airName(s.air)}, sans compter les escales`};

/* ---------- saisons : chaque nuit est comptée à son vrai tarif ---------- */
/* part des zones françaises en vacances un jour donné : 0 à 1 */
let holM=new Map(),holRef=null;
function holDay(day){if(holRef!==HOLS){holM=new Map();holRef=HOLS}let v=holM.get(day);if(v!==undefined)return v;
  const m=pd(day).getMonth()+1,o=holOver(day,addDays(day,1)),big=m===7||m===8||day.slice(5)>='12-19'||day.slice(5)<='01-03';
  const z=o?new Set(o.map(h=>h.z)).size:0;v=o&&o.length?[0,.6,.8,1][Math.min(3,z)]||1:big?1:o?0:HOL.includes(m)?.8:0;holM.set(day,v);return v}
/* 2 = haute saison sur place, 1 = mois voisin, 0 = basse saison */
const seasCls=(pk,m)=>pk.includes(m)?2:pk.includes(m%12+1)||pk.includes((m+10)%12+1)?1:0;
const isSkiD=d=>d.k.includes('ski')&&d.pk.length<=3&&d.pk.includes(2);
function nightLvl(d,day){const c=seasCls(d.pk,pd(day).getMonth()+1),h=holDay(day);if(d.k.includes('monde'))return [0,.35,1][c];
  const [lo,hi]=isSkiD(d)?[[0,.2,.45],[.5,.65,1]]:[[0,.3,.85],[.2,.5,1]];return lo[c]+(hi[c]-lo[c])*h}
/* vols : été et Noël au plus cher, petites vacances ensuite, puis haute saison sur place */
function flyLvl(pk,day){const m=pd(day).getMonth()+1,c=pk?seasCls(pk,m):0,h=holDay(day),big=m===7||m===8||m===12||day.slice(5)<='01-05';return Math.max([0,.2,.5][c],h*(big||c===2?1:.7))}
const avgN=(s,n,f)=>{let t=0;for(let i=0;i<n;i++)t+=f(addDays(s.dep,i));return t/n};
const flyAvg=(s,pk)=>(flyLvl(pk,s.dep)+flyLvl(pk,s.ret))/2,mix=(a,k)=>a[0]+(a[1]-a[0])*k;

/* ---------- estimation ---------- */
/* repas et activités séparés ; le visiteur choisit comment il mange (S.food). Lieu de nature : la balade est gratuite, donc peu d'activités payantes */
const FOODM={eco:[.55,'courses et pique-niques, un resto de temps en temps','🧺 Petit budget'],std:[1,'petit-déjeuner simple, pique-nique le midi, resto le soir','🍽 Normal'],resto:[1.5,'au restaurant midi et soir','🥂 Restos']};
const foodOf=s=>FOODM[s&&s.food]||FOODM.std;
function dayCost(dly,cc,s,nat){const meal=Math.min(Math.round(dly*.65),Math.round(40*costIdx(cc)[1])),act=Math.round((dly-meal)*(nat?.4:1)),m=Math.round(meal*foodOf(s)[0]);return {meal:m,act,sum:m+act}}
/* hôtel 4★ « bon prix » : un des moins chers parmi les hôtels 4★ notés 8+ (relevés Booking, décembre 2026). HN0 = prix par nuit de base (France = 1), HNV = hausse en vacances, ABF = logement entier Airbnb par rapport à cet hôtel */
const HN0=90,HNV=.6,ABF=.8;
/* hôtels plus chics quand le budget est large : 4★ supérieur puis 5★ */
const hnLux=(h,lux)=>Math.round(lux===.5?h*1.2+45:lux?h*1.6+110:h);
/* estimation d'un lieu sans fiche écrite : la même sur sa fiche, dans le comparateur et dans le calendrier */
function roughEst(g,qcc,s){
  const n=Math.max(1,days(s.dep,s.ret)),rooms=Math.ceil(s.pax/2),o=origin(s),dist=g?kmBetween(o.lat,o.lon,g.lat,g.lon):0,cc=g&&g.cc||qcc;
  const hv=avgN(s,n,holDay),fv=flyAvg(s,null),CI=costIdx(cc),land=s.tr!=='avion'&&dist&&dist<1900,near=dist&&dist<700||land,rk=Math.round(dist*1.25),ax=airOf(s);
  const fl=land?(s.tr==='train'?Math.round(s.pax*2*Math.max(40,rk*0.11)*(1+.25*fv)):Math.round(2*rk*0.2*Math.ceil(s.pax/5))):near?Math.round(90*(1+.3*fv))*s.pax:Math.round(Math.min(1400,70+dist*0.085)*(1+.3*fv)*(dist>3500?ax.far:ax.eu))*s.pax+ax.acc*s.pax;
  const hn=Math.round(HN0*CI[0]*(1+HNV*hv)),hotel=rooms*n*hn,abnb=Math.round(n*hn*ABF*(1+.35*(rooms-1))),lodge=Math.min(hotel,abnb),dc=dayCost(Math.round(55*CI[1]),cc,s,!!(g&&g.nat)),loc=dc.sum*s.pax*n;
  return {n,rooms,dist,land,near,rk,fl,hn,hotel,abnb,lodge,dc,loc,tot:fl+lodge+loc}}
/* S.bud = 0 : pas de limite de budget (bouton « Sans budget ») */
const budOk=(t,b=S.bud)=>!b||t<=b;
const setBud=()=>{S.bud=S.noBud?0:Math.round((+S.budIn||0)*(S.budMode==='pers'?S.pax:1))};
const budTxt=t=>S.bud?` Votre budget : ${eur(S.bud)}${t<=S.bud?' ✓':' — dépassé'}.`:'';
const budInfo=()=>{const none=!S.bud;$('budInfo').textContent=none?'Aucune limite':S.budMode==='pers'?`Soit ${eur(S.bud)} pour ${S.pax}`:(S.pax>1?`Soit ${eur(S.bud/S.pax)} par personne`:'');
  $('bud').value=S.noBud?'':(S.budIn||'');$('bud').placeholder=none?'Sans limite':'';$('noBud').setAttribute('aria-pressed',!!S.noBud)};
function est(d,s,lux){
  const n=Math.max(1,days(s.dep,s.ret));const m=pd(s.dep).getMonth()+1;const pax=Math.max(1,+s.pax||1);
  const fv=flyAvg(s,d.pk),nl=avgN(s,n,x=>nightLvl(d,x)),fl1=mix(d.fl,fv);
  const ax=airOf(s),far=d.k.includes('monde');
  let fl=d.fx?Math.round(fl1)*pax+(d.fx||0):Math.round(fl1*(far?ax.far:ax.eu))*pax+ax.acc*pax,land=null;
  if(s.home&&LAND[d.id]&&(d.fx||s.tr&&s.tr!=='avion')&&landKm(d,s)<2300){const km=landKm(d,s);land={km,h:km/(s.tr==='train'?105:85)};fl=s.tr==='train'?Math.round(pax*2*Math.max(40,km*0.11)*(1+.25*fv)):Math.round(2*km*0.2*Math.ceil(pax/5))}
  const rooms=Math.ceil(pax/2), hn=hnLux(mix(d.hn,nl),lux);
  const hotel=rooms*n*hn, abnb=Math.round(n*hn*ABF*(1+.35*(rooms-1)));
  const lodge=lux||d.nab?hotel:Math.min(hotel,abnb);
  const car=d.car?d.car*Math.ceil(n*(d.cf||1))*Math.ceil(pax/5):0;
  const lm=lux===.5?1.3:lux?1.6:1,dc=dayCost(d.dly,d.cc,s);if(isSkiD(d)&&!d.best.includes(m)&&!d.ok.includes(m))dc.act=Math.min(dc.act,20);/* pistes fermées : pas de forfait */dc.meal=Math.round(dc.meal*lm);dc.act=Math.round(dc.act*lm);dc.sum=dc.meal+dc.act;const loc=dc.sum*pax*n;
  const xt=d.xt?d.xt[1]*pax:0,tot=fl+lodge+car+loc+xt;
  const abMax=s.bud?Math.max(Math.round(hn*.8),Math.round((s.bud-fl-car-loc-xt)/n)):0;
  const season=d.best.includes(m)?'best':d.ok.includes(m)?'ok':'off';
  return {n,m,pax,rooms,fl,hn,hotel,abnb,abMax,lodge,car,loc,xt,dc,tot,season,temp:d.t[m-1],direct:s.air==='LUX'&&d.dm.includes(m),ax,fits:budOk(tot,s.bud),cheapAb:!lux&&!d.nab&&abnb<hotel,lux:!!lux,mid:lux===.5,land};
}
/* écart de prix des vols selon l'aéroport de départ, par rapport à Paris (les prix des fiches sont relevés surtout au départ de Paris) : [Europe, long-courrier] */
const AIRX={CDG:[1,1],ORY:[1,1.05],BVA:[.75,1.2],LUX:[1.05,1.2],FRA:[1,1.03],HHN:[.75,1.2],SCN:[1.1,1.25],ETZ:[1.1,1.25],BRU:[.95,1.06],CRL:[.75,1.2],SXB:[1.05,1.2],BSL:[.9,1.2],CGN:[.9,1.15],DUS:[.95,1.06],AMS:[.97,1.03],LYS:[1,1.12],MRS:[.95,1.15],NCE:[.95,1.15],TLS:[1,1.15],BOD:[.95,1.15],NTE:[1,1.15],GVA:[.95,1.1],ZRH:[1.05,1.1],EIN:[.75,1.2],STR:[1,1.15]};
/* Destinations accessibles en train ou en voiture (coordonnées) */
const LAND={prague:[50.08,14.43],londres:[51.51,-0.13],amsterdam:[52.37,4.9],rome:[41.9,12.5],budapest:[47.5,19.04],'val-thorens':[45.3,6.58],chamonix:[45.92,6.87],'tignes-val-disere':[45.45,6.98],'les-arcs':[45.57,6.83],avoriaz:[46.19,6.77],zermatt:[46.02,7.75],'st-anton':[47.13,10.27],cervinia:[45.93,7.63],courchevel:[45.41,6.63],barcelone:[41.39,2.17],vosges:[48.07,6.87],dolomites:[46.55,11.85],slovenie:[46.05,14.51],'naples-amalfi':[40.85,14.27],sicile:[37.5,15.09],andalousie:[37.39,-5.98],'cracovie-zakopane':[50.06,19.94],ecosse:[55.95,-3.19],'algarve-lisbonne':[38.72,-9.14],croatie:[43.51,16.44],montenegro:[42.42,18.77],paris:[48.86,2.35],venise:[45.44,12.33],berlin:[52.52,13.4],'munich-baviere':[48.14,11.58],copenhague:[55.68,12.57],madrid:[40.42,-3.7],'oberland-bernois':[46.69,7.86],vienne:[48.21,16.37],'florence-toscane':[43.77,11.25],verbier:[46.1,7.23],'saas-fee':[46.11,7.93],megeve:[45.86,6.62],'la-clusaz':[45.9,6.42],meribel:[45.4,6.57],'alpe-d-huez':[45.09,6.07],'les-2-alpes':[45.01,6.12],'serre-chevalier':[44.94,6.56],ischgl:[47.01,10.29],kitzbuhel:[47.45,12.39],livigno:[46.54,10.14]};
const landKm=(d,s=S)=>Math.round(kmBetween(origin(s).lat,origin(s).lon,LAND[d.id][0],LAND[d.id][1])*1.25);
const hhm=h=>Math.floor(h)+' h'+(h%1>.25?' '+String(Math.round(h%1*60)).padStart(2,'0'):'');
/* Niveau adapté au budget : si le budget est large, on passe en 5★ et sorties haut de gamme */
const bigBud=s=>s.bud/(Math.max(1,s.pax)*Math.max(1,days(s.dep,s.ret)))>=250;
function estFor(d,s){const e=est(d,s);if(bigBud(s)&&e.tot<0.75*s.bud){for(const x of [true,.5]){const l=est(d,s,x);if(l.fits)return l}}return e}
/* Meilleure façon d'utiliser le budget sur une destination : d'abord rester plus longtemps (jusqu'à la durée idéale), puis des hôtels 5★ */
function bigTrip(d,s){
  const n=Math.max(1,days(s.dep,s.ret)),du=typeof durFor==='function'&&durFor(d.id)||null;if(!du)return null;
  let best=null;for(let k=du[1]-1;k>=n+2;k--)for(const lux of [false,.5,true]){const e=est(d,Object.assign({},s,{ret:addDays(s.dep,k)}),lux);
    if(e.tot<=s.bud&&e.season!=='off'&&(!best||(k===best.k&&e.tot>best.e.tot)))best={k,e}}
  return best}
const seasonTxt={best:'Idéal en ',ok:'Correct en ',off:'Déconseillé en '};

/* ---------- réservation des activités ---------- */
const ADV=/bateau|catamaran|kayak|sortie|safari|montgolfi|rafting|croisi|felouque|plong|snorkel|motoneige|chiens|traîneau|traineau|husky|4x4|hélico|helico|raies|dauphins|baleines|via ferrata|guide|nuit dans|nuit d'étoiles|camp|aurores|éléphant|elephant|rennes|tortues|kitesurf|flamenco|fado|hammam|requins/i;
const TIX=/alhambra|alcázar|alcazar|majorelle|auschwitz|wieliczka|caminito|pompéi|herculanum|vallée des|abou simbel|knossos|sigiriya|chichén|petra|postojna|predjama|wawel|grand palais|kasprowy|train|grotte|temple|palais|musée|mémorial|mine |château|citadelle|jardin|distillerie|habitation|souterraine|lagoon|thermaux|spa |théâtre|teleph|téléph|luge|skywalk|arktikum|père noël|gorges de samaria|vintgar|plitvice|krka|mosquée|terra nostra|médersa|mdina|co-cathédrale|remparts|ruines|pyramide|cenote|forêt des singes|arènes|parc/i;
function rv(a){const t=a[0]+' '+a[1];if(ADV.test(t))return ['adv','Excursion : réserver à l\'avance'];if(TIX.test(t))return ['tix','Billet : réserver en ligne conseillé'];return ['free','Accès libre ou sur place']}

/* ---------- liens ---------- */
const yymmdd=s=>s.slice(2,4)+s.slice(5,7)+s.slice(8,10);
/* recherche de vidéos d'un lieu : toujours avec la destination et le mot « voyage ». Un nom seul tombe sur autre chose (« Vegueta » donnait Vegeta de Dragon Ball) */
const vidQ=(q,d)=>{const n=norm(q),w=norm(d.n).split(/[^a-z0-9]+/).filter(x=>x.length>3);return q+(w.length&&w.every(x=>n.includes(x))?'':' '+d.n)+' voyage'};
const L={
  tt:q=>`https://www.tiktok.com/search?q=${E(q)}`,
  yt:q=>`https://www.youtube.com/results?search_query=${E(q)}`,
  /* filt : 'eco' = vrais hôtels 4★ notés 8+, du moins cher au plus cher ; 'centre' = pareil à moins de 3 km ; 'tous' = toutes étoiles ; 'luxe' = 4-5★ les mieux notés. ht_id=204 = hôtels seulement (sans lui, Booking mélange chambres d'hôtes et appartements) */
  bk:(ss,s,rooms,filt)=>`https://www.booking.com/searchresults.fr.html?ss=${E(ss)}&checkin=${s.dep}&checkout=${s.ret}&group_adults=${s.pax}&no_rooms=${rooms}&group_children=0`+(filt?`&nflt=${E('ht_id=204;review_score=80'+{eco:';class=4',centre:';class=4;distance=3000',tous:'',luxe:';class=4;class=5'}[filt])}&order=${filt==='luxe'?'review_score_and_price':'price'}`:''),
  ab:(city,s,max,fav)=>`https://www.airbnb.fr/s/${E(city)}/homes?checkin=${s.dep}&checkout=${s.ret}&adults=${s.pax}&room_types%5B%5D=${E('Entire home/apt')}&price_filter_num_nights=${Math.max(1,days(s.dep,s.ret))}`+(max?`&price_max=${max}`:'')+(fav?'&guest_favorite=true':''),
  map:q=>`https://www.google.com/maps/search/?api=1&query=${E(q)}`,
  route:to=>`https://www.google.com/maps/dir/?api=1${S.from?'&origin='+E(S.from):''}&destination=${E(to)}`,
  vi:q=>`https://www.viator.com/fr-FR/searchResults/all?text=${E(q)}`,
  ta:q=>`https://www.tripadvisor.fr/Search?q=${E(q)}`,
  dc:()=>'https://www.discovercars.com/fr'
};
const A=(h,t,c='')=>`<a ${c?`class="${c}" `:''}href="${esc(h)}" target="_blank" rel="noopener">${t}</a>`;

/* ---------- programme selon la durée ---------- */
const SLOTL=['Matin','Après-midi','Soir'];
const RESA={R:['adv','À réserver à l\'avance'],C:['tix','Réservation conseillée'],E:['adv','Excursion à réserver']};
function programme(d,s){
  const n=Math.max(1,days(s.dep,s.ret));const mid=Math.max(0,n-1);
  if(!d.pj){ // ancien format
    const acts=d.a,used=acts.slice(0,Math.min(mid,acts.length)),free=mid-used.length,seq=used.map(a=>({a,t:a[0],s:a[1]}));
    for(let k=1;k<=free;k++){const pos=Math.round(k*(used.length+free)/(free+1));seq.splice(Math.min(pos,seq.length),0,{t:'Journée libre',s:'Repos ou retour sur un coup de cœur',free:true})}
    const list=[{day:s.dep,t:'Arrivée et installation',s:`Balade dans ${d.city}`,free:true}];seq.forEach((x,i)=>list.push(Object.assign({day:addDays(s.dep,i+1)},x)));list.push({day:s.ret,t:'Départ',s:'Route vers l\'aéroport',free:true});
    return {list,left:acts.slice(used.length),used:new Set(used.map((_,i)=>i))};
  }
  const D=d.pj.days,take=D.slice(0,Math.min(mid,D.length)),free=mid-take.length;
  const mk=x=>{const slots=[x[1],x[2],x[3]].map((v,k)=>v?{l:k===0&&!x[2]?'Journée':SLOTL[k],t:v[0],i:v[1],c:v[2]}:null).filter(Boolean);const ai=slots.find(z=>z.i>=0);
    return {t:x[0],slots,note:x[4]||'',a:ai?d.a[ai.i]:null,s:slots.map(z=>z.l+' : '+z.t).join(' · ')}};
  const seq=take.map(mk);
  const FREE=[{t:'Journée libre',s:'Plage, piscine ou spa : une pause dans le voyage',free:true},{t:'Journée libre',s:'Retour sur un coup de cœur, shopping et marchés',free:true}];
  for(let k=1;k<=free;k++){const pos=Math.round(k*(take.length+free)/(free+1));seq.splice(Math.min(pos,seq.length),0,Object.assign({},FREE[k%2]))}
  const arr=d.pj.arr;
  const list=[{day:s.dep,t:'Arrivée et installation',slots:arr?[{l:'Soir',t:arr[0],i:arr[1],c:arr[2]}]:[],s:arr?arr[0]:'',free:true}];
  seq.forEach((x,i)=>list.push(Object.assign({day:addDays(s.dep,i+1)},x)));
  if(n>=1)list.push({day:s.ret,t:'Départ',s:'Dernier petit-déjeuner, souvenirs, route vers l\'aéroport',free:true});
  const used=new Set();list.forEach(x=>(x.slots||[]).forEach(z=>{if(z.i>=0)used.add(z.i)}));
  return {list,left:d.a.filter((_,i)=>!used.has(i)),used,more:D.slice(take.length).map(x=>x[0])};
}
function progLi(d,x){
  if(!x.slots||!x.slots.length)return `<li class="free"><b class="d">${fmtDay(x.day)}</b><div><b>${esc(x.t)}</b><small>${esc(x.s||'')}</small></div></li>`;
  const sl=x.slots.map(z=>{const a=z.i>=0?d.a[z.i]:null;const r=RESA[z.c];
    const yt=a?a[2]:/dîner|déjeuner|retour|repas|repos|nuit |nuit$|départ|installation|détente|libre/i.test(z.t)?'':z.t;
    const lk=[a&&a[4]?A(a[4],'▶ TikTok','tt'):'',yt?A(L.yt(vidQ(yt,d)),'▶ YouTube','yt'):'',r?A(L.vi((a?a[2]:z.t)+' '+d.city),'Réserver'):'',A(L.map((a?a[2]:z.t)+' '+d.city),'Carte')].join('');
    return `<div class="ps"><span class="pl">${z.l}</span><div class="pc2"><div class="pt"><span>${esc(z.t)}</span>${r?` <span class="rv ${r[0]}">${r[1]}</span>`:''}</div><span class="lk">${lk}</span></div></div>`}).join('');
  return `<li class="${x.free?'free':''}"><b class="d">${fmtDay(x.day)}</b><div><b>${esc(x.t)}</b>${sl}${x.note?`<p class="pnote">ⓘ ${esc(x.note)}</p>`:''}${typeof nearGem==='function'?nearGem(d,x):''}</div></li>`;
}

/* ---------- recherche ---------- */
function bindSearch(){
  $('from').value=S.from||'';$('back').value=S.back||'';$('dep').value=S.dep;$('ret').value=S.ret;$('paxO').textContent=S.pax;if(S.budIn==null)S.budIn=S.bud;$('budMode').value=S.budMode||'total';const budCalc=()=>{setBud();budInfo()};budCalc();$('direct').checked=S.direct;$('off').checked=S.off;$('cheap').checked=!!S.cheap;$('sort').value=S.sort;
  $('tags').innerHTML=TAGS.map(([k,l])=>`<button type="button" class="chip" data-k="${k}" aria-pressed="${S.tags.includes(k)}">${l}</button>`).join('');
  const up=()=>{store.set('search',S);renderResults()};
  $('dep').addEventListener('change',e=>{S.dep=e.target.value;if(!S.ret||S.ret<=S.dep){S.ret=addDays(S.dep,7);$('ret').value=S.ret}up()});
  $('ret').addEventListener('change',e=>{S.ret=e.target.value;up()});
  $('paxM').addEventListener('click',()=>{S.pax=Math.max(1,S.pax-1);$('paxO').textContent=S.pax;budCalc();up()});
  $('paxP').addEventListener('click',()=>{S.pax=Math.min(12,S.pax+1);$('paxO').textContent=S.pax;budCalc();up()});
  $('bud').addEventListener('input',e=>{S.noBud=false;S.budIn=+e.target.value||0;budCalc();up()});
  $('noBud').addEventListener('click',()=>{S.noBud=!S.noBud;if(!S.noBud&&!S.budIn)S.budIn=2000;budCalc();up()});
  $('budMode').addEventListener('change',e=>{S.budMode=e.target.value;budCalc();up()});
  $('direct').addEventListener('change',e=>{S.direct=e.target.checked;up()});
  $('off').addEventListener('change',e=>{S.off=e.target.checked;up()});
  $('cheap').addEventListener('change',e=>{S.cheap=e.target.checked;up()});
  $('skiRent').checked=!!S.skiRent;$('skiRent').addEventListener('change',e=>{S.skiRent=e.target.checked;up()});
  const trm=()=>{if(!['avion','train','car'].includes(S.tr))S.tr='avion';$('trm').querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===S.tr));
    document.querySelectorAll('.m-air').forEach(x=>x.classList.toggle('mhide',S.tr!=='avion'));$('direct').closest('label').classList.toggle('mhide',S.tr!=='avion'||S.air!=='LUX');document.querySelectorAll('.m-sol').forEach(x=>x.classList.toggle('mhide',S.tr==='avion'));
    $('backL').textContent='Retour vers (si différent)'};
  trm();$('trm').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;S.tr=b.dataset.t;trm();up()});
  $('sort').addEventListener('change',e=>{S.sort=e.target.value;up()});
  $('tags').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;const k=b.dataset.k;S.tags=S.tags.includes(k)?S.tags.filter(x=>x!==k):[...S.tags,k];b.setAttribute('aria-pressed',S.tags.includes(k));up()});
  const go=()=>{const v=$('q').value.trim();if(!v)return;const nv=norm(v);
    const d=D.find(x=>norm(x.n)===nv)||D.find(x=>norm(x.n).includes(nv)||norm(x.c).includes(nv)||norm(x.city).includes(nv)||nv.includes(norm(x.n)));
    location.hash=d?'#d-'+d.id:'#q-'+E(v);$('q').value='';$('q').blur()};

}
function renderResults(){
  if(!D.length)return;
  if(!(S.dep&&S.ret&&S.ret>S.dep)){$('rt').textContent='Choisissez des dates valides';$('res').innerHTML='';$('rs').textContent='';return}
  document.querySelectorAll('.m-ski').forEach(x=>x.classList.toggle('mhide',!S.tags.includes('ski')));
  if(S.tr!=='avion'&&!S.home){$('rt').textContent='D\'où partez-vous ?';$('rs').textContent='';$('res').innerHTML=`<div class="empty">Pour calculer vos trajets en ${S.tr==='train'?'train':'voiture'}, indiquez votre ville de départ.<br><button type="button" class="btn pri" data-loc style="margin-top:12px">📍 Me localiser</button></div>`;return}
  if(S.tags.includes('ski')){renderSki();return}
  let list=D.map(d=>({d,e:estFor(d,S)}));
  if(S.tags.length)list=list.filter(x=>S.tags.every(t=>t==='monde'?x.d.k.includes('monde'):x.d.k.includes(t)));
  if(S.tr==='avion'&&S.direct&&S.air==='LUX')list=list.filter(x=>x.e.direct);
  if(S.tr!=='avion')list=list.filter(x=>x.e.land);
  const inB=x=>x.e.fits&&x.e.season!=='off',MIN=.55*S.bud,all=list.filter(inB);
  // budget large : séjours plus longs ou plus haut de gamme d'abord, sans répéter une destination
  let long=[];if(bigBud(S)&&!S.cheap&&S.sort==='price'){long=list.map(x=>({d:x.d,b:bigTrip(x.d,S),t:x.e.tot})).filter(x=>x.b&&x.b.e.tot>=MIN&&x.b.e.tot>x.t*1.1).map(x=>({d:x.d,e:x.b.e,k:x.b.k})).sort((a,b)=>b.e.tot-a.e.tot)}
  const inLong=new Set(long.map(x=>x.d.id));
  const nn=Math.max(1,days(S.dep,S.ret)),tooLong=d=>{const u=typeof durFor==='function'&&durFor(d.id);return u&&nn+1>u[1]*1.5&&!d.k.includes('ski')};
  const fitting=all.filter(x=>!inLong.has(x.d.id)&&(S.cheap||!bigBud(S)||(x.e.tot>=MIN&&!tooLong(x.d)))),low=all.length-fitting.length-all.filter(x=>inLong.has(x.d.id)).length;
  list=S.off?list.filter(x=>!inLong.has(x.d.id)):fitting;
  const rk={best:0,ok:1,off:2};
  list.sort({price:(a,b)=>(b.e.fits-a.e.fits)||b.e.tot-a.e.tot,cheap:(a,b)=>a.e.tot-b.e.tot,season:(a,b)=>(rk[a.e.season]-rk[b.e.season])||a.e.tot-b.e.tot,temp:(a,b)=>b.e.temp-a.e.temp}[S.sort]);
  const n=Math.max(1,days(S.dep,S.ret)),m=pd(S.dep).getMonth()+1,pers=S.budMode==='pers'&&S.pax>1,N=fitting.length+long.length;
  $('rt').textContent=`${N} destination${N>1?'s':''} ${S.bud?'dans votre budget':'à ces dates'}`;
  $('rs').innerHTML=`${n} nuit${n>1?'s':''} en ${MO[m-1]} · ${S.pax} voyageur${S.pax>1?'s':''} · ${!S.bud?'sans limite de budget':pers?eur(S.bud/S.pax)+' max par personne':eur(S.bud)+' max au total'}${low>0?` · ${low} destination${low>1?'s':''} moins adaptée${low>1?'s':''} (moins chère${low>1?'s':''} ou faite${low>1?'s':''} pour un séjour plus court) masquée${low>1?'s':''} <button type="button" class="lnk" id="showLow">Les afficher</button>`:''}`;
  if($('showLow'))$('showLow').onclick=()=>{S.cheap=true;$('cheap').checked=true;store.set('search',S);renderResults()};
  if(!list.length&&!long.length){$('res').innerHTML=`<div class="empty">Aucune destination ne rentre. Augmentez le budget, raccourcissez le séjour, ou cochez « Inclure hors saison et hors budget ».</div>`;return}
  const card=({d,e,k})=>`
  <a class="card" href="#d-${d.id}"${k?` data-ln="${k}"`:''}>
    <div class="hd"><div><h3>${esc(d.n)}</h3><div class="c">${esc(d.c)}</div></div>
    <div class="price">${eur(pers?e.tot/S.pax:e.tot)}<small>${pers?`par personne · ${eur(e.tot)} à ${S.pax}`:S.pax>1?`au total · ${eur(e.tot/S.pax)} / pers.`:'estimation'}</small></div></div>
    ${S.bud?`<div class="meter"><i class="${e.fits?'':'over'}" style="width:${Math.min(100,e.tot/S.bud*100)}%"></i></div>`:''}
    <div class="badges">${k?`<span class="bd lgr">${k} nuits · jusqu'au ${fmtDay(addDays(S.dep,k))}</span>`:''}${e.lux?`<span class="bd lux">Hôtels ${e.mid?'4★ supérieurs':'5★'}</span>`:''}<span class="bd ${e.season==='best'?'best':e.season==='off'?'off':''}">${seasonTxt[e.season]}${MO[e.m-1]} · ${e.temp} °C</span>${e.land?`<span class="bd lux">${S.tr==='train'?'🚆':'🚗'} ≈ ${hhm(e.land.h)} depuis ${esc(S.from)}</span>`:e.direct?'<span class="bd lux">Direct Luxembourg</span>':''}${!e.fits?'<span class="bd off">Hors budget</span>':''}</div>
    <p>${esc(d.tag)}</p>
  </a>`;
  const head=(t,x)=>`<div class="gsec"><h3>${t}</h3><p>${x}</p></div>`;
  $('res').innerHTML=long.length?head('✨ De plus grands voyages avec votre budget','Un séjour plus long que vos dates, du plus cher au moins cher. En ouvrant la fiche, la date de retour est ajustée.')+long.map(card).join('')+(list.length?head(`À vos dates exactes : ${n} nuits`,'Du plus cher au moins cher, sans dépasser votre budget.')+list.map(card).join(''):''):list.map(card).join('');
}

const SKIFICHE={'val-thorens':'val-thorens','tignes':'tignes-val-disere','val-d-isere':'tignes-val-disere','les-arcs':'les-arcs','la-plagne':'les-arcs','courchevel':'courchevel','chamonix':'chamonix','avoriaz':'avoriaz','zermatt':'zermatt','st-anton':'st-anton','cervinia':'cervinia','grandvalira':'grandvalira','verbier':'verbier','saas-fee':'saas-fee','megeve':'megeve','la-clusaz':'la-clusaz','meribel':'meribel','alpe-d-huez':'alpe-d-huez','les-2-alpes':'les-2-alpes','serre-chevalier':'serre-chevalier','ischgl':'ischgl','kitzbuehel':'kitzbuhel','livigno':'livigno'};
/* station avec fiche écrite : même prix dans la liste, les sondages et la fiche */
function skiView(r,s){const e=skiEst(r,s),d=SKIFICHE[r.id]&&D.find(x=>x.id===SKIFICHE[r.id]);if(!d)return e;const f=estFor(d,s);
  return Object.assign(e,{tot:f.tot,fits:f.fits,how:f.land?`${s.tr==='train'?'Train':'Voiture'} · ≈ ${hhm(f.land.h)} par trajet depuis ${s.from}`:'Vol aller-retour'+(s.air?' depuis '+airName(s.air):'')})}
function renderSki(){
  let list=SKI.map(r=>({r,e:skiView(r,S)}));
  if(S.tags.includes('monde'))list=list.filter(x=>!EU.includes(x.r.cc));
  if(S.tr==='train')list=list.filter(x=>x.r.gare&&SKI_EU.includes(x.r.cc));if(S.tr==='car')list=list.filter(x=>SKI_EU.includes(x.r.cc));
  const summer=!list.some(x=>x.e.open);
  const fitting=list.filter(x=>x.e.fits&&(summer||x.e.open));const closed=list.filter(x=>!x.e.open).length;
  if(!S.off)list=fitting;
  list.sort({price:(a,b)=>b.e.tot-a.e.tot,cheap:(a,b)=>a.e.tot-b.e.tot,season:(a,b)=>b.r.km-a.r.km,temp:(a,b)=>b.r.alt-a.r.alt}[S.sort]||((a,b)=>a.e.tot-b.e.tot));
  const n=Math.max(1,days(S.dep,S.ret));
  // conseil : vacances scolaires = prix élevés
  let tip='';const any=SKI.find(r=>skiOpen(r,S.dep,S.ret));const P=any&&skiPeriod(any,S.dep);
  if(S.bud&&P&&(P.k==='fev'||P.k==='noel')){const md0=S.dep.slice(0,4)-(-(S.dep.slice(5,7)==='12'))+'-03-13',s2=Object.assign({},S,{dep:md0,ret:addDays(md0,Math.max(1,days(S.dep,S.ret)))}),alt=SKI.filter(r=>{const e=skiView(r,s2);return e.open&&e.fits}).length;
    tip=`<div class="warn" style="margin:0 0 14px">${P.label} : le logement coûte ${P.k==='noel'?'environ 60 %':'environ 40 à 50 %'} plus cher qu'en mars. Hors vacances scolaires (par exemple mi-mars), environ ${alt} station${alt>1?'s':''} rentreraient dans ce budget.</div>`}
  if(summer)tip=`<div class="warn" style="margin:0 0 14px">Les pistes sont fermées à ces dates (la saison de ski va en gros de fin novembre à mi-avril). Voici les stations pour la montagne ${pd(S.dep).getMonth()>=5&&pd(S.dep).getMonth()<=8?'en été : randonnée, VTT, via ferrata, lacs':'hors saison'}.</div>`;
  $('rt').textContent=`${fitting.length} station${fitting.length>1?'s':''} de ${summer?'montagne':'ski'} ${S.bud?'dans votre budget':'à ces dates'}`;
  $('rs').textContent=`${n} nuits · ${S.pax} voyageur${S.pax>1?'s':''} · ${S.bud?eur(S.bud)+' max':'sans limite de budget'}${!summer&&closed&&!S.off?` · ${closed} station${closed>1?'s':''} fermée${closed>1?'s':''} à ces dates`:''}`;
  if(!list.length){$('res').innerHTML=tip+`<div class="empty">Aucune station ne rentre dans ce budget. Augmentez-le, raccourcissez le séjour ou changez de dates.</div>`;return}
  $('res').innerHTML=tip+list.map(({r,e})=>`<a class="card" href="${SKIFICHE[r.id]?'#d-'+SKIFICHE[r.id]:'#q-'+E(r.n.split(' (')[0])+'~'+r.cc}">
    <div class="hd"><div><h3>${esc(r.n)}</h3><div class="c">${esc(cName(r.cc))} · ${r.alt.toLocaleString('fr-FR')} m</div></div><div class="price">≈ ${eur(e.tot)}<small>${S.pax>1?eur(e.tot/S.pax)+' / pers.':'estimation'}</small></div></div>
    ${S.bud?`<div class="meter"><i class="${e.fits?'':'over'}" style="width:${Math.min(100,e.tot/S.bud*100)}%"></i></div>`:''}
    <div class="badges">${SKIFICHE[r.id]?'<span class="bd lux">★ Fiche complète</span>':''}${e.open?'<span class="bd best">⛷ Pistes ouvertes</span>':e.P.k==='ete'?'<span class="bd best">☀ Rando, VTT, lacs</span>':`<span class="bd off">Intersaison</span>`}${e.open?`<span class="bd">${r.km} km de pistes</span><span class="bd">Forfait ≈ ${r.pass} €/jour</span>`:''}</div>
    <p>${esc(e.how)} · logement pour ${S.pax} (${esc(e.P.label.toLowerCase())})${e.open?` · forfaits ${e.sd} jours`:''}${e.rent?' · location matériel':''}</p></a>`).join('');
}

/* ---------- blocs réutilisés ---------- */
function actHTML(d,a,s,withBadge=true){
  const [t,sub,q,,vid]=a;const [k,lab]=rv(a);
  const vq=vidQ(q,d);
  const links=[vid?A(vid,'▶ Vidéo TikTok','tt'):'',vid?'':A(L.tt(vq),'Chercher sur TikTok','tt'),A(L.yt(vq),'YouTube','yt')];
  if(k!=='free')links.push(A(L.vi(q),'Réserver'));
  links.push(A(L.map(q+' '+d.city),'Horaires'));
  return {t,sub,lab,k,links:links.join('')};
}
function foodHTML(d){
  return `<p style="margin:0 0 6px;font-weight:600">À goûter</p><ul class="food">${(d.food||[]).map(f=>`<li>${esc(f)}</li>`).join('')}</ul>
`;
}

/* ---------- destination ---------- */
function destRows(d,e,cm){
  const airTxt=e=>S.air?`${e.direct?'Direct depuis Luxembourg':`Depuis ${airName(S.air)} (${S.air})`}${e.ax.acc?` · accès compris : ≈ ${hhm(e.ax.km/90)} de route, ≈ ${e.ax.acc} € par personne`:''}`:'Prix moyen : choisissez votre aéroport de départ pour l\'affiner';
  const rows=[[e.land?(S.tr==='train'?'Train aller-retour':'Voiture aller-retour'):'Vols aller-retour',e.fl,e.land?`Environ ${e.land.km.toLocaleString('fr-FR')} km · ≈ ${hhm(e.land.h)} par trajet depuis ${S.from}${S.tr==='train'?'':' (essence et péages)'}`:d.fx?'Trajet en voiture (essence, péages)':airTxt(e)],
    [e.lux?e.mid?'Logement (hôtel 4★ supérieur)':'Logement (hôtel 5★)':e.cheapAb?'Logement (Airbnb)':'Logement (hôtel 4★ à bon prix)',e.lodge,e.lux?`Votre budget permet ${e.mid?'un hôtel plus confortable':'le haut de gamme'} · ${e.rooms} chambre${e.rooms>1?'s':''}`:`${d.nab?'':`Airbnb ≈ ${eur(e.abnb)} · `}hôtel 4★ à bon prix ≈ ${eur(e.hotel)} (${e.rooms} chambre${e.rooms>1?'s':''}, ≈ ${eur(e.hn)} la nuit${e.rooms>1?' par chambre':''})`],
    ['Voiture',e.car,d.carx.need],
    ...locRows(e.dc,e.loc,e.n*e.pax,S,d.k.includes('ski'))];
  let tot=e.tot;if(cm){rows[1][1]=cm.lodge;rows[1][2]+=` · ${e.n-cm.k} nuit${e.n-cm.k>1?'s':''} hors Club Med`;{const k=e.loc?cm.loc/e.loc:0;rows[3][1]=Math.round(rows[3][1]*k);rows[4][1]=cm.loc-rows[3][1]}rows.splice(2,0,[`Club Med ${cm.r.n}`,cm.cost,`${cm.k} nuit${cm.k>1?'s':''} tout compris (repas, activités) · ≈ ${cm.r.pp} €/pers./nuit`]);tot=rows.reduce((a,r)=>a+r[1],0)+(e.xt||0)}
  if(e.xt)rows.splice(1,0,[d.xt[0],e.xt,`≈ ${d.xt[1]} € par personne : ${d.xt[2]}`]);
  return {rows,tot};
}
function locRows(dc,loc,k,s,ski){const meal=dc.meal*k;return [['Repas',meal,`≈ ${dc.meal} € par personne et par jour : ${foodOf(s)[1]}`],[ski?'Activités et forfaits':'Activités et sorties',loc-meal,`≈ ${dc.act} € par personne et par jour en moyenne`]]}
/* choix du style de repas, sous la ligne « Repas » */
function foodSel(id){const r=[...$(id).querySelectorAll('.row')].find(x=>/^Repas/.test(x.querySelector('.l').textContent));if(!r||r.querySelector('.fsel'))return;
  r.insertAdjacentHTML('beforeend',`<div class="fsel" role="group" aria-label="Comment mangez-vous ?">${Object.entries(FOODM).map(([k,v])=>`<button type="button" class="nob" data-food="${k}" aria-pressed="${(S.food||'std')===k}">${v[2]}</button>`).join('')}</div>`)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-food]');if(!b)return;S.food=b.dataset.food;store.set('search',S);route(true)});
let curD=null;
function renderDest(id){
  const d=D.find(x=>x.id===id);if(!d){location.hash='#recherche';return}
  curD=d;const e=estFor(d,S);
  $('dN').textContent=d.n;$('dC').textContent=d.c;$('dT').textContent=d.tag;
  $('dB').innerHTML=`<span class="bd">${seasonTxt[e.season]}${MO[e.m-1]} · ${e.temp} °C</span>${flightTxt(d,S)?`<span class="bd">${esc(flightTxt(d,S))}</span>`:''}`;mountBar('dBar');
  const cm=cmApply('d-'+d.id,e.n,e.pax,e.lodge,e.loc);
  $('eH').textContent=`Estimation : ${e.n} nuits, ${e.pax} voyageur${e.pax>1?'s':''}`;
  const {rows,tot}=destRows(d,e,cm);
  curD.tot=tot;
  $('eR').innerHTML=rows.map(([l,v,s])=>`<div class="row"><div class="l">${esc(l)}<small>${esc(s)}</small></div><div class="v">≈ ${eur(v)}</div><div class="bar"><i style="width:${tot?v/tot*100:0}%"></i></div></div>`).join('');
  foodSel('eR');$('eT').textContent='≈ '+eur(tot);
  $('eN').textContent=`Fourchette réaliste : ${eur(tot*.9)} – ${eur(tot*1.15)}.${budTxt(tot)}`;
  bookUI($('bk'),{only:['cm'],key:'d-'+d.id,city:d.city,cc:d.cc,iata:d.iata,near:!d.iata||!!e.land,train:/France/.test(d.c)||!!LAND[d.id],rooms:e.rooms,car:d.carx,onChange:()=>renderDest(d.id)});
  LIVE.geo(d.city,d.cc).then(g=>{if(!g||curD!==d)return;const el=$('bk');bookUI(el,{only:['cm'],key:'d-'+d.id,city:d.city,cc:d.cc,iata:d.iata,lat:g.lat,lon:g.lon,near:!d.iata||!!e.land,train:/France/.test(d.c)||!!LAND[d.id],rooms:e.rooms,car:d.carx,onChange:()=>renderDest(d.id)});loadSights('dS',g.lat,g.lon,d.city)}).catch(()=>{const b=$('dS').closest('.box');if(b)b.hidden=true});
  const P=programme(d,cm&&cm.k<e.n?Object.assign({},S,{ret:addDays(S.ret,-cm.k)}):S);
  if(cm){const dep=P.list.pop();if(cm.k>=e.n)P.list.length=0;const st=cm.k>=e.n?S.dep:addDays(S.ret,-cm.k);P.list.push({day:st,t:`Club Med ${cm.r.n} : ${cm.k} nuit${cm.k>1?'s':''}`,s:`Tout compris jusqu'au ${fmt(S.ret)} : repas, bar, activités et animations`,free:true});P.list.push(Object.assign(dep,{day:S.ret}))}
  $('pH').textContent=`Programme sur ${P.list.length} jours`;
  if(typeof nearGem==='function')nearGem.used=new Set();
  $('dP').innerHTML=P.list.map(x=>d.pj?progLi(d,x):x.a?(()=>{const h=actHTML(d,x.a,S);return `<li><b class="d">${fmtDay(x.day)}</b><div><b>${esc(h.t)}</b><small>${esc(h.sub)}</small><span class="rv ${h.k}">${h.lab}</span></div></li>`})():`<li class="free"><b class="d">${fmtDay(x.day)}</b><div><b>${esc(x.t)}</b><small>${esc(x.s)}</small></div></li>`).join('')+
    ((P.more&&P.more.length)?`<li class="free"><b class="d">Plus de jours ?</b><div><b>À ajouter si vous restez plus longtemps</b><small>${P.more.map(esc).join(' · ')}</small></div></li>`:'');
  $('dA').innerHTML=d.a.map(a=>{const h=actHTML(d,a,S);return `<li><div><b>${esc(h.t)}</b><small>${esc(h.sub)}</small><br><span class="rv ${h.k}">${h.lab}</span></div><div class="lk">${h.links}</div></li>`}).join('');
  $('dF').innerHTML=foodHTML(d)+'<div id="dF2" style="margin-top:14px"></div>';
  $('dW').innerHTML='<p class="mut">Chargement de l\'historique météo…</p>';loadWeather('dW',d.city,null,null,S);
  LIVE.voyage(d.city).then(async v=>{if(!$('dF2'))return;let ok=null;try{const g=await LIVE.geo(d.city,d.cc);if(g&&v)ok=await LIVE.osmCheck(v.items.filter(x=>x.type==='manger'||x.type==='boire').map(x=>x.name),g.lat,g.lon)}catch(e){}if(!$('dF2')||curD!==d)return;
    const it=v?v.items.filter(x=>(x.type==='manger'||x.type==='boire')&&(!ok||ok.has(x.name))).slice(0,8):[];$('dF2').innerHTML=it.length?`<p style="margin:0 0 6px;font-weight:600">Adresses (Wikivoyage, vérifiées sur OpenStreetMap)</p><ul class="vl">${it.map(x=>`<li><b>${esc(x.name)}</b>${x.desc?`<small>${esc(x.desc)}</small><br>`:''}<span class="lk">${A(L.map(x.name+' '+d.city),'Carte et horaires')}</span></li>`).join('')}</ul>`:''}).catch(()=>{});
  $('dTip').innerHTML=`<b>Bon à savoir :</b> ${esc(d.tip)}`;
}

/* ---------- météo historique (partagée) ---------- */
const MO3=['jan','fév','mar','avr','mai','juin','juil','août','sep','oct','nov','déc'];
function weatherHTML(c,s){
  const m=pd(s.dep).getMonth();const maxT=Math.max(...c.months.map(x=>x.mx),1),maxR=Math.max(...c.months.map(x=>x.rain),1);
  const lst=a=>a.map(i=>MO[i]).join(', ');
  let h='';
  if(c.win){const r=c.win.rainDay;h+=`<p style="margin:0">Sur vos dates (${fmt(s.dep)} → ${fmt(s.ret)}), d'après la météo réelle des années ${c.years} :</p>
  <div class="facts2"><div><b>${Math.round(c.win.mx)} °C</b>en journée</div><div><b>${Math.round(c.win.mn)} °C</b>la nuit</div><div><b>${r<.1?'Rare':'1 j / '+Math.max(1,Math.round(1/r))}</b>jours de pluie</div><div><b>${Math.round(c.win.sun)} h</b>de soleil par jour</div></div>`}
  h+=`<p style="margin:0"><b>Meilleure période :</b> ${lst(c.top)}.</p>`;
  if(c.wet.length)h+=`<div class="warn">Saison des pluies : ${lst(c.wet)}${c.wet.includes(m)?' (vos dates tombent dedans)':''}.</div>`;
  if(!c.top.includes(m)&&c.months[m].score<5)h+=`<div class="warn">${MO[m][0].toUpperCase()+MO[m].slice(1)} n'est pas la période idéale ici.</div>`;
  h+=`<div class="wx" aria-label="Température et pluie par mois">${c.months.map((x,i)=>`<div class="${i===m?'sel':''} ${c.top.includes(i)?'top':''}" title="${MO[i]} : ${Math.round(x.mx)} °C, ${Math.round(x.rain)} mm"><span>${Math.round(x.mx)}°</span><i style="height:${Math.max(4,x.mx/maxT*95)}px"></i><b style="height:${Math.max(1,x.rain/maxR*40)}px"></b></div>`).join('')}</div>
  <div class="wxl">${MO3.map((n,i)=>`<span style="${i===m?'font-weight:700;color:var(--ink)':''}">${n}</span>`).join('')}</div>
  <div class="wkey"><span>Température max moyenne</span><span class="r">Pluie (mm par mois)</span><span>En vert : meilleurs mois</span></div>
  <p style="font-size:13px;color:var(--mut);margin:8px 0 0">Estimation à partir de l'historique (Open-Meteo), pas une prévision.</p>`;
  return h;
}
function listingsHTML(v,city,ok,only){
  if(!v)return `<p class="mut">Pas d'adresses trouvées sur Wikivoyage. ${A(L.map('choses à faire '+city),'Voir sur Google Maps')}</p>`;
  const G=[['voir','À voir'],['faire','À faire'],['manger','Où manger'],['boire','Sortir et boire un verre']].filter(([k])=>!only||(only==='see')===(k==='voir'||k==='faire'));const yr=new Date().getFullYear();
  const li=(x,k)=>`<li><b>${esc(x.name)}</b>${ok&&(k==='manger'||k==='boire')?(ok.has(x.name)?' <span class="okb">✓ toujours référencé</span>':''):''}${x.desc?`<small>${esc(x.desc.length>150&&!/[.!?)]$/.test(x.desc)?x.desc.replace(/\s+\S*$/,'')+'…':x.desc)}</small><br>`:''}${x.year&&x.year<yr-3?`<small class="old">Info de ${x.year}, vérifiez qu'il est ouvert</small><br>`:''}<span class="lk" style="margin-top:4px">${A(L.map(x.name+' '+city),'Carte et horaires')}${x.url?A(x.url,'Site'):''}</span></li>`;
  return `<div class="vgrid">${G.map(([k,t])=>{let it=v.items.filter(x=>x.type===k);const food=k==='manger'||k==='boire';
    let doubt=[];if(food&&ok){doubt=it.filter(x=>!ok.has(x.name));it=it.filter(x=>ok.has(x.name))}
    it=it.slice(0,10);if(!it.length&&!doubt.length)return '';
    return `<div><h3>${t}</h3><ul class="vl">${it.map(x=>li(x,k)).join('')||`<li class="mut">Aucune adresse confirmée ici. <span class="lk">${A(L.map((k==='boire'?'bar ':'meilleurs restaurants ')+city),k==='boire'?'Bars ouverts sur Google Maps':'Restos ouverts sur Google Maps')}</span></li>`}</ul>${doubt.length?`<details class="doubt"><summary>${doubt.length} adresse${doubt.length>1?'s':''} non confirmée${doubt.length>1?'s':''} (peut-être fermée${doubt.length>1?'s':''})</summary><ul class="vl">${doubt.slice(0,10).map(x=>li(x,k)).join('')}</ul></details>`:''}</div>`}).join('')}</div>
  <p style="font-size:13px;color:var(--mut);margin:10px 0 0">Adresses issues de ${A(v.url,'Wikivoyage')}${v.lang==='en'?' (en anglais)':''}. ${ok?'Restos et bars vérifiés sur OpenStreetMap : ceux qui n\'y figurent plus sont rangés à part.':ok===false?'Vérification des restos et bars impossible pour le moment : certains peuvent être fermés.':'Vérification des restos et bars en cours…'} Avant d'y aller, « Carte et horaires » indique s'il est fermé.</p>`;
}
async function verifyListings(el,v,city,lat,lon){
  if(!v||lat==null)return;const names=v.items.filter(x=>x.type==='manger'||x.type==='boire').map(x=>x.name);if(!names.length)return;
  let ok;try{ok=await LIVE.osmCheck(names,lat,lon)}catch(e){ok=false}if($(el)&&$(el).dataset.city===city){$(el).innerHTML=listingsHTML(v,city,ok,'see');$('qVF').innerHTML=listingsHTML(v,city,ok,'food')}
}
const TRAIN=['FR','BE','LU','DE','CH','IT','ES','NL'];
async function loadWeather(el,place,lat,lon,s){
  try{let g=lat!=null?{lat,lon}:await LIVE.geo(place);if(!g)throw 0;const c=await LIVE.climate(g.lat,g.lon,s.dep,s.ret);if($(el))$(el).innerHTML=weatherHTML(c,s)}
  catch(e){if($(el))$(el).innerHTML='<p class="mut">Historique météo indisponible pour le moment.</p>'}
}

/* ---------- recherche libre : n'importe quelle ville du monde ---------- */
let curQ=null;
/* #q-Ville~PAYS~idFiche : l'identifiant est présent quand on vient d'une fiche écrite, pour garder son nom */
function parseQ(h){let u=String(h).replace(/^#?q-/,'');try{u=decodeURIComponent(u)}catch(e){}let [q,cc,id]=u.replace(/[<>"`]/g,'').split('~');cc=/^[a-z]{2}$/i.test(cc||'')?cc:'';if(id&&id[0]==='@'){const [la,lo,...t]=id.slice(1).split(',');if(isFinite(la)&&isFinite(lo)&&!GEOFIX[norm(q)])natFix(q,cc||'',+la,+lo,t.join(','));return {q,cc:cc||'',from:null}}return {q,cc:cc||'',from:id?D.find(x=>x.id===id)||null:null}}
async function renderQuery(q){
  const pq=parseQ(q),F=pq.from,qcc=pq.cc;q=pq.q;curQ=null;
  $('qN').textContent=F?F.n:q;$('qC').textContent='';$('qT').textContent='Recherche des informations…';$('qB').innerHTML='';$('qImg').hidden=true;mountBar('qBar');$('qS').innerHTML='<p class="mut">Recherche des lieux incontournables…</p>';
  $('qW').innerHTML='<p class="mut">Chargement de l\'historique météo…</p>';$('qV').innerHTML='<p class="mut">Recherche des adresses…</p>';
  const s=S,rooms=Math.ceil(s.pax/2),n=Math.max(1,days(s.dep,s.ret)),m=pd(s.dep).getMonth()+1;
  let g=null;try{g=await LIVE.geo(q,qcc)}catch(e){}
  const city=g?g.name:q;
  if(!decodeURIComponent(location.hash.slice(3)).startsWith(q))return;
  const W=F||(typeof findWritten==='function'&&!(g&&g.nat)?findWritten(city,g?g.cc:qcc):null)||null;
  $('qN').textContent=F?F.n:city;$('qC').textContent=F?F.c:g&&g.nat?[g.region,g.country].filter(Boolean).join(' · '):g?[g.region,g.country].filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i).join(' · '):'';
  $('qB').innerHTML=W?(e=>`<span class="bd">${seasonTxt[e.season]}${MO[e.m-1]} · ${e.temp} °C</span>${flightTxt(W,s)?`<span class="bd">${esc(flightTxt(W,s))}</span>`:''}`)(estFor(W,s)):'';
  const {dist,land,near,rk,fl,hn,hotel,abnb,lodge,dc,loc,tot}=roughEst(g,qcc,s);
  const we=W?estFor(W,s):null;const key=W?'d-'+W.id:'q-'+norm(city);const cm=W?cmApply(key,n,s.pax,we.lodge,we.loc):cmApply(key,n,s.pax,lodge,loc);
  $('qEH').textContent=`Estimation : ${n} nuits, ${s.pax} voyageur${s.pax>1?'s':''}`;
  let rws=[[land?(s.tr==='train'?'Train aller-retour':'Voiture aller-retour'):near?'Trajet (train ou voiture)':'Vols aller-retour',fl,land?`Environ ${rk.toLocaleString('fr-FR')} km · ≈ ${hhm(rk/(s.tr==='train'?105:85))} par trajet`:dist?`Environ ${Math.round(dist).toLocaleString('fr-FR')} km depuis ${origin(s).n}${origin(s).def?' (indiquez votre ville pour un calcul exact)':''}`:''],['Logement',cm?cm.lodge:lodge,`Airbnb ≈ ${eur(abnb)} · hôtel 4★ à bon prix ≈ ${eur(hotel)} (≈ ${eur(hn)} la nuit par chambre)`+(cm?` · ${n-cm.k} nuit(s) hors Club Med`:'')],...locRows(cm?{meal:dc.meal*cm.loc/(loc||1),act:dc.act*cm.loc/(loc||1)}:dc,cm?cm.loc:loc,n*s.pax,s).map(r=>[r[0],Math.round(r[1]),r[2].replace(/≈ [\d.]+/,'≈ '+(r[0]==='Repas'?dc.meal:dc.act))])];
  if(g&&g.nat)rws[rws.length-1][2]+=' : la balade est gratuite, comptez surtout parking, télécabine ou barque';
  if(cm)rws.splice(2,0,[`Club Med ${cm.r.n}`,cm.cost,`${cm.k} nuit${cm.k>1?'s':''} tout compris · ≈ ${cm.r.pp} €/pers./nuit`]);
  let tot2=rws.reduce((a,r)=>a+r[1],0);
  if(W){const dr=destRows(W,we,cm);rws=dr.rows.map(([l,v,x])=>[l,v,x]);tot2=dr.tot}
  $('qER').innerHTML=rws.map(([l,v,x])=>`<div class="row"><div class="l">${esc(l)}<small>${esc(x)}</small></div><div class="v">≈ ${eur(v)}</div><div class="bar"><i style="width:${tot2?v/tot2*100:0}%"></i></div></div>`).join('');foodSel('qER');
  $('qET').textContent='≈ '+eur(tot2);$('qEN').textContent=`${W?`Fourchette réaliste : ${eur(tot2*.9)} – ${eur(tot2*1.15)}.`:'Estimation grossière (destination sans fiche détaillée).'}${budTxt(tot2)}`;
  bookUI($('qL'),{only:['cm'],key,city,cc:g?g.cc:qcc,lat:g&&g.lat,lon:g&&g.lon,near,train:!!(g&&TRAIN.includes(g.cc)&&dist<1300),rooms,car:{need:near?'Venir avec sa voiture ou louer sur place':'',txt:''},onChange:()=>renderQuery(location.hash.slice(3))});
  curQ={name:city,title:F?F.n:city,d:W,from:F,est:tot2,cc:g?g.cc:qcc,lat:g&&g.lat,lon:g&&g.lon,nat:!!(g&&g.nat),town:g&&g.town||'',near,rooms,train:!!(g&&TRAIN.includes(g.cc)&&dist<1300)};
  const sr=g&&skiNear(g.lat,g.lon,city);$('qSkiBox').hidden=!sr;
  if(sr){const se=skiEst(sr,s);$('qSki').innerHTML=skiPanel(sr,s);$('qSkiBox').querySelector('h2').textContent=se.open?'Ski':'Montagne hors saison de ski';
    if(!W){const R=[['Trajet aller-retour',se.trans,se.how],[se.open?'Chalet ou appartement':'Appartement ou hôtel',se.lodge,`${n} nuits pour ${s.pax} · ${se.P.label}`]];
      if(se.open)R.push([`Forfaits (${se.sd} jours)`,se.pass,`≈ ${sr.pass} € par jour, moins cher en forfait ${se.sd} jours`]);else R.push(['Activités de montagne',se.act,'Remontées d\'été, via ferrata, VTT, parapente…']);
      if(se.rent)R.push(['Location du matériel',se.rent,'≈ 30 € par personne et par jour']);R.push([se.open?'Repas et après-ski':'Repas',se.food,'Courses au chalet et quelques restos']);
      $('qER').innerHTML=R.map(([l,v,x])=>`<div class="row"><div class="l">${esc(l)}<small>${esc(x)}</small></div><div class="v">≈ ${eur(v)}</div></div>`).join('');foodSel('qER');$('qET').textContent='≈ '+eur(se.tot);curQ.est=se.tot;
      $('qEN').textContent=`Estimation pour un séjour ${se.open?'ski':'à la montagne'}, selon la période.${budTxt(se.tot)}`}
    $('qSki').onchange=e=>{if(e.target.matches('[data-rent]')){S.skiRent=e.target.checked;store.set('search',S);syncForm();renderQuery(location.hash.slice(3))}}}
  if(g){loadWeather('qW',city,g.lat,g.lon,s);loadSights('qS',g.lat,g.lon,city).then(l=>{if(curQ&&curQ.name===city)curQ.sights=l})}else{$('qS').innerHTML='';$('qW').innerHTML='<p class="mut">Lieu introuvable pour la météo. Essayez le nom de la ville seul.</p>'}
  if(F)$('qT').textContent=F.tag;
  LIVE.wiki(city).then(w=>{if(!w){if(!F)$('qT').textContent='';return}if(!F)$('qT').textContent=w.text.length>420?w.text.slice(0,420).replace(/\s\S*$/,'')+'…':w.text;const h0=location.hash;LOOK.thumb('qImg',w.img,[city],()=>location.hash===h0)});
  LIVE.voyage(city).then(v=>{$('qV').dataset.city=city;$('qV').innerHTML=listingsHTML(v,city,undefined,'see');$('qVF').innerHTML=listingsHTML(v,city,undefined,'food');if(g)verifyListings('qV',v,city,g.lat,g.lon)}).catch(()=>{$('qV').innerHTML=listingsHTML(null,city);$('qVF').innerHTML=''});
}

/* ---------- stockage : Firebase, sinon local ---------- */
let trips=store.get('trips',{});let fb=null;let user=null;let authReady=false;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function setSync(t){$('syncTxt').textContent=t;$('tSync').textContent=t}
async function initStorage(){
  refreshTrips();
  const cfg=window.FIREBASE_CONFIG;
  if(!cfg||!cfg.apiKey){setSync('Enregistré sur cet appareil.');return}
  try{
    const V='10.12.2';
    const [{initializeApp},au,fs]=await Promise.all([import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`),import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`)]);
    const app=initializeApp(cfg);const auth=au.getAuth(app);let db;try{db=fs.initializeFirestore(app,{localCache:fs.persistentLocalCache({tabManager:fs.persistentMultipleTabManager()})})}catch(e){db=fs.getFirestore(app)}
    auth.languageCode='fr';fb={au,fs,auth,db,unsub:null};mailAction(au,auth);
    $('lf').addEventListener('submit',async()=>{$('lErr').textContent='';try{await au.signInWithEmailAndPassword(auth,$('lEm').value.trim(),$('lPw').value);$('lPw').value=''}catch(e){const c=e&&e.code||'';if(c==='auth/multi-factor-auth-required'&&window.mfaLogin){window.mfaLogin(e);return}$('lErr').textContent=c==='auth/too-many-requests'?'Trop d\'essais : compte bloqué quelques minutes par sécurité. Réessayez plus tard ou utilisez « Mot de passe oublié ».':c==='auth/network-request-failed'?'Pas de connexion internet.':c==='auth/user-disabled'?'Ce compte est désactivé.':c==='auth/invalid-email'?'Adresse email invalide.':'Email ou mot de passe incorrect ('+(c.replace('auth/','')||'erreur')+'). Attention aux majuscules et au clavier.'}});
    $('lSkip').addEventListener('click',()=>{$('login').hidden=true});
    $('lForgot').addEventListener('click',async()=>{const em=$('lEm').value.trim();if(!em){$('lErr').textContent='Tapez d\'abord votre email.';return}try{await au.sendPasswordResetEmail(auth,em);$('lErr').textContent='Email envoyé à '+em+' : cliquez sur le lien pour choisir un nouveau mot de passe (pensez aux spams).'}catch(e){$('lErr').textContent='Envoi impossible ('+((e&&e.code)||'erreur').replace('auth/','')+').'}});
    $('logout').addEventListener('click',()=>au.signOut(auth));
    $('lMode').addEventListener('click',()=>{const su=$('lf').classList.toggle('signup');$('lMode').textContent=su?'J\'ai déjà un compte : me connecter':'Pas encore de compte ? En créer un';$('lGo').textContent=su?'Créer mon compte':'Se connecter';$('lPw').autocomplete=su?'new-password':'current-password';$('lErr').textContent=''});
    $('lf').addEventListener('submit',async e=>{e.preventDefault();/* sinon la page se recharge et coupe la création */if(!$('lf').classList.contains('signup'))return;e.stopImmediatePropagation();if($('lGo').disabled)return;$('lErr').textContent='';
      const name=$('lName').value.trim(),em=$('lEm').value.trim(),pw=$('lPw').value,pw2=$('lPw2').value;
      if(name.length<2)return $('lErr').textContent='Indiquez votre prénom.';
      if(pwBad(pw))return $('lErr').textContent=pwBad(pw);
      if(pw!==pw2)return $('lErr').textContent='Les deux mots de passe ne sont pas identiques.';
      const inv=$('lInv').value.trim()?invCode($('lInv').value):store.get('inv','');
      $('lGo').disabled=true;$('lGo').textContent='Création du compte…';
      if(await checkInvite(inv)===false){$('lInvL').hidden=false;$('lErr').textContent=inv?'Ce lien d\'invitation n\'est plus valable : demandez le nouveau à la personne qui vous a invité.':'Ailleurs est un site privé : il faut un lien d\'invitation pour créer un compte.';$('lGo').disabled=false;$('lGo').textContent='Créer mon compte';return}
      if(inv)store.set('inv',inv);
      try{const c=await au.createUserWithEmailAndPassword(auth,em,pw);$('lPw').value='';$('lPw2').value='';showVerify(c.user);$('lVMsg').textContent='Envoi de l\'email…';
        await au.updateProfile(c.user,{displayName:name,photoURL:inv?siteUrl()+'#i-'+inv:null}).catch(()=>{});/* l'invitation suit le compte si l'email est validé sur un autre appareil */
        try{await sendVerif(au,c.user);$('lVMsg').textContent=''}catch(x){$('lVMsg').textContent='Compte créé, mais l\'email n\'est pas parti : touchez « Renvoyer l\'email » dans une minute.'}}
      catch(x){const c=(x&&x.code)||'';$('lErr').textContent=c==='auth/email-already-in-use'?'Un compte existe déjà avec cet email : connectez-vous.':c==='auth/invalid-email'?'Email invalide.':c==='auth/weak-password'||c==='auth/password-does-not-meet-requirements'?'Mot de passe trop faible : suivez la liste sous le mot de passe.':'Création impossible ('+c.replace('auth/','')+').'}
      finally{$('lGo').disabled=false;$('lGo').textContent=$('lf').classList.contains('signup')?'Créer mon compte':'Se connecter'}},true);
    $('lResend').addEventListener('click',async()=>{try{await sendVerif(au,auth.currentUser);$('lVMsg').textContent='Email renvoyé. Pensez à regarder dans les spams.'}catch(x){$('lVMsg').textContent=x&&x.code==='auth/too-many-requests'?'Patientez quelques minutes avant de renvoyer.':'Envoi impossible.'}});
    $('lVDone').addEventListener('click',async()=>{$('lVMsg').textContent='Vérification…';try{await auth.currentUser.reload();const u=auth.currentUser;if(u.emailVerified){$('lVMsg').textContent='Email validé ✓ Ouverture…';await u.getIdToken(true);location.reload()}else $('lVMsg').textContent='Email pas encore validé : cliquez sur le lien reçu, puis réessayez.'}catch(e){$('lVMsg').textContent='Vérification impossible : regardez votre connexion internet et réessayez.'}});
    $('lVOut').addEventListener('click',()=>au.signOut(auth));
    au.onAuthStateChanged(auth,u=>{
      authReady=true;window.anonUser=u&&u.isAnonymous?u:null;if(u&&u.isAnonymous)u=null;
      user=u;$('logout').hidden=!u;
      if(fb.unsub){fb.unsub();fb.unsub=null}
      if(!u){trips={};refreshTrips();setSync('Connectez-vous pour voir vos voyages.');$('login').hidden=!(location.hash.startsWith('#reserve')||location.hash.startsWith('#t-'));return}
      if(!u.emailVerified){showVerify(u);clearInterval(window._vt);window._vt=setInterval(async()=>{const c=auth.currentUser;if(!c||document.hidden)return;try{await c.reload()}catch(e){return}if(auth.currentUser&&auth.currentUser.emailVerified){clearInterval(window._vt);await auth.currentUser.getIdToken(true).catch(()=>{});location.reload()}},5000);return}
      $('lVerify').hidden=true;$('lf').hidden=false;
      (async()=>{
        /* le jeton doit indiquer que l'email est validé (les règles Firestore le vérifient) */
        try{const k=await u.getIdTokenResult();if(!k.claims.email_verified)await u.getIdToken(true)}catch(e){}
        for(;;){let need=false;try{await SHARE.start(u)}catch(e){if(e&&e.message==='invitation')need=true;else console.warn('profil',e)}
          if(!need)break;const v=await ask({h:'Site privé',p:'Votre compte n\'est pas encore activé : collez ici le lien d\'invitation que vous avez reçu.',ok:'Activer',no:'Se déconnecter',text:'Lien d\'invitation',icon:'🔑'});
          if(v===null){await au.signOut(auth);return}store.set('inv',invCode(v))}
        if(!auth.currentUser||auth.currentUser.uid!==u.uid)return;
        $('login').hidden=true;
        setSync('Synchronisé entre vos appareils.');setTimeout(()=>route(true),0);
        fb.unsub=fs.onSnapshot(fs.query(fs.collection(db,'trips'),fs.where('viewers','array-contains',u.uid)),snap=>{const hid=store.get('hidden',[]);const next={};snap.forEach(doc=>{const v=cleanTrip(doc.data());if(v&&(v.id===doc.id||v.owner===u.uid)&&!hid.includes(v.owner))next[v.id]=v});{const F=store.get('unsaved',{});for(const k in F)if(!next[k]&&(!F[k].owner||F[k].owner===u.uid)){next[k]=F[k];if(!failN[k]){failN[k]=1;setTimeout(()=>trips[k]&&save(trips[k],true),1500)}}}trips=next;refreshTrips()},e=>setSync('Accès aux voyages impossible ('+((e&&e.code)||'erreur')+').'));
        if(window.favListen)favListen();
      })();
    });
  }catch(e){setSync('Connexion à la base impossible, enregistré sur cet appareil.');fb=null}
}
/* règle unique des mots de passe : inscription, changement et réinitialisation */
const PWR=[[v=>v.length>=8,'8 caractères minimum'],[v=>/[A-Z]/.test(v),'une majuscule'],[v=>/[a-z]/.test(v),'une minuscule'],[v=>/[0-9]/.test(v),'un chiffre'],[v=>/[^A-Za-z0-9\s]/.test(v),'un caractère spécial (! ? @ # …)']];
const pwBad=v=>{const m=PWR.filter(r=>!r[0](v)).map(r=>r[1]);return m.length?'Mot de passe : il manque '+m.join(', ')+'.':''};
/* liste qui se coche pendant la saisie */
function pwHint(id){const i=$(id);if(!i||i._pw)return;i._pw=1;const u=document.createElement('ul');u.className='pwr';u.setAttribute('aria-label','Règles du mot de passe');(i.closest('label')||i).after(u);
  const d=()=>{u.innerHTML=PWR.map(([f,t])=>{const ok=f(i.value);return `<li class="${ok?'ok':''}">${ok?'✓':'○'} ${t}</li>`}).join('')};i.addEventListener('input',d);d()}
pwHint('aPw1');pwHint('lPw');
/* fenêtre du site à la place de alert, confirm et prompt : renvoie true/false, ou le texte tapé si pass */
function ask({h,p='',ok='OK',no='',danger=false,pass=false,text='',icon=''}){return new Promise(res=>{const o=document.createElement('div'),prev=document.activeElement;o.className='dlg askd';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',h);
  o.innerHTML=`<form class="mab">${icon?`<div class="aski" aria-hidden="true">${icon}</div>`:'<img src="icon-192.png" width="56" height="56" alt="">'}<h1>${esc(h)}</h1>${p?`<p>${esc(p)}</p>`:''}${pass?'<input type="password" autocomplete="current-password" aria-label="Mot de passe" required>':text?`<input type="text" autocomplete="off" placeholder="${esc(text)}" aria-label="${esc(text)}" required>`:''}<div class="askb">${no?`<button type="button" class="btn" data-no>${esc(no)}</button>`:''}<button type="submit" class="btn pri${danger?' dngr':''}">${esc(ok)}</button></div></form>`;
  const i=o.querySelector('input'),end=v=>{o.remove();removeEventListener('keydown',key,true);if(prev&&prev.focus)prev.focus();res(v)},inp=pass||!!text,key=e=>{if(e.key==='Escape'){e.stopPropagation();end(no?(inp?null:false):true)}};
  o.addEventListener('submit',e=>{e.preventDefault();end(inp?i.value:true)});o.addEventListener('click',e=>{if(e.target.closest('[data-no]')||(no&&!text&&e.target===o))end(inp?null:false)});
  addEventListener('keydown',key,true);document.body.appendChild(o);(i||o.querySelector('[type=submit]')).focus()})}
function toast(t){let b=$('toast');if(!b){b=document.createElement('div');b.id='toast';b.setAttribute('role','status');document.body.appendChild(b)}b.textContent=t;b.className='on';clearTimeout(b._t);b._t=setTimeout(()=>b.className='',4500)}
/* email de validation : en français, avec retour automatique sur le site */
const siteUrl=()=>location.origin+location.pathname;
async function sendVerif(au,u){try{await au.sendEmailVerification(u,{url:siteUrl()})}catch(e){if(/continue-uri|unauthorized-domain/.test(e&&e.code||''))await au.sendEmailVerification(u);else throw e}}
/* page ouverte depuis le lien reçu par email (validation, mot de passe, changement d'adresse) */
async function mailAction(au,auth){
  const q=new URLSearchParams(location.search),mode=q.get('mode'),code=q.get('oobCode');if(!mode||!code)return;
  history.replaceState(null,'',location.pathname+location.hash);
  let o=$('mailA');if(!o){o=document.createElement('div');o.id='mailA';o.innerHTML='<div class="mab"><img src="icon-192.png" width="64" height="64" alt=""><h1 id="maH"></h1><p id="maP"></p><div id="maC"></div></div>';document.body.appendChild(o)}
  const show=(h,p,c)=>{$('maH').textContent=h;$('maP').textContent=p;$('maC').innerHTML=c||''};
  const go=()=>{location.href=siteUrl()+'#recherche';location.reload()};const btn=t=>`<button type="button" class="btn pri" id="maGo">${t}</button>`;
  const bad='Ce lien a déjà servi ou a expiré. Connectez-vous sur Ailleurs, puis demandez un nouvel email.';
  if(mode==='resetPassword'){
    try{const em=await au.verifyPasswordResetCode(auth,code);show('Nouveau mot de passe','Pour le compte '+em,`<form id="maF" class="aform"><input type="password" id="maN" autocomplete="new-password" placeholder="Nouveau mot de passe" aria-label="Nouveau mot de passe" required>${btn('Enregistrer')}<p id="maE" class="amsg"></p></form>`);
      pwHint('maN');$('maF').onsubmit=async e=>{e.preventDefault();const v=$('maN').value;if(pwBad(v)){$('maE').textContent=pwBad(v);return}
        try{await au.confirmPasswordReset(auth,code,v);show('Mot de passe changé ✓','Vous pouvez vous connecter.',btn('Ouvrir Ailleurs'));$('maGo').onclick=go}catch(x){$('maE').textContent=bad}}}
    catch(e){show('Lien expiré',bad,btn('Ouvrir Ailleurs'));$('maGo').onclick=go}return}
  show('Validation en cours…','Un instant.');
  try{await au.applyActionCode(auth,code);if(auth.currentUser){await auth.currentUser.reload().catch(()=>{});await auth.currentUser.getIdToken(true).catch(()=>{})}
    show(mode==='recoverEmail'?'Adresse rétablie ✓':'Email validé ✓','Bienvenue sur Ailleurs. Vous allez être redirigé dans quelques secondes.',btn('Ouvrir Ailleurs'));$('maGo').onclick=go;setTimeout(go,4000)}
  catch(e){show('Lien expiré',bad,btn('Ouvrir Ailleurs'));$('maGo').onclick=go}
}
function showVerify(u){$('login').hidden=false;$('lf').hidden=true;$('lVerify').hidden=false;$('lVEm').textContent=u.email;setSync('Validez votre email pour continuer.');
  const old=u.metadata&&Date.now()-new Date(u.metadata.creationTime).getTime()>10*60*1000;
  $('lVTxt').innerHTML=old?'Nouveauté sécurité : chaque compte doit maintenant valider son adresse email. Cliquez sur « Envoyer l\'email de validation », puis sur le lien reçu à <b>'+esc(u.email)+'</b>.':'Un email de validation a été envoyé à <b>'+esc(u.email)+'</b>. Cliquez sur le lien reçu, puis revenez ici : la page s\'ouvre toute seule. Pas d\'email ? Regardez dans les spams (indésirables).';
  $('lResend').textContent=old?'Envoyer l\'email de validation':'Renvoyer l\'email';$('lResend').className=old?'btn pri':'btn';}
const timers={};
function save(t,now){
  if(window._deleting)return;
  t.updated=Date.now();trips[t.id]=t;updCount();
  if(!fb){store.set('trips',trips);return}
  if(!user){$('login').hidden=false;return}
  if(window.SHARE){if(!SHARE.canEdit(t)){setSync('Lecture seule : ce voyage est partagé sans droit de modification.');return}SHARE.stamp(t)}
  clearTimeout(timers[t.id]);
  const go=()=>fb.fs.setDoc(fb.fs.doc(fb.db,'trips',t.id),JSON.parse(JSON.stringify(t))).then(()=>{setSync('Synchronisé entre vos appareils.');saveFail(t.id,false)}).catch(e=>saveFail(t.id,true,e));
  if(now)go();else timers[t.id]=setTimeout(go,700);
}
/* échec d'enregistrement : on garde une copie sur l'appareil et on réessaie, rien n'est perdu */
const failN={};
function saveFail(id,bad,e){const F=store.get('unsaved',{});
  if(!bad){delete failN[id];if(F[id]){delete F[id];store.set('unsaved',F)}return}
  console.warn('enregistrement',e);const c=((e&&e.code)||'erreur').replace('firestore/','');if(trips[id]){F[id]=trips[id];store.set('unsaved',F)}
  setSync(`Voyage gardé sur cet appareil, pas encore en ligne (${c==='permission-denied'?'accès refusé : déconnectez-vous puis reconnectez-vous':c==='unavailable'?'pas de connexion':c}).`);
  failN[id]=(failN[id]||0)+1;if(failN[id]<4)setTimeout(()=>{const t=trips[id]||F[id];if(t&&user){trips[id]=t;save(t,true)}},failN[id]*8000)}
function removeTrip(id){
  if(window.SHARE&&!SHARE.isMine(trips[id])){toast('Seule la personne qui a créé ce voyage peut le supprimer.');return}
  delete trips[id];updCount();
  if(!fb){store.set('trips',trips);return}
  fb.fs.deleteDoc(fb.fs.doc(fb.db,'trips',id)).catch(()=>{});
}
function newTrip(d){
  if(fb&&!user){$('login').hidden=false;return}
  const e=d?estFor(d,S):null;const P=d?programme(d,S):null;
  const cm=d&&cmApply('d-'+d.id,e.n,e.pax,e.lodge,e.loc);
  const t={id:uid(),status:'choisi',title:d?d.n:'Nouveau voyage',dest:d?d.id:'',place:d?d.city:'',cc:d?d.cc:'',dep:S.dep,ret:S.ret,pax:S.pax,bud:d?Math.round(d.tot||e.tot):S.bud,
    items:[{id:uid(),type:'Vol',name:'',price:'',due:'',paid:false,ref:''},{id:uid(),type:d&&e.cheapAb?'Airbnb':'Hôtel',name:'',price:'',due:'',paid:false,ref:''}].concat(d&&d.car?[{id:uid(),type:'Voiture',name:'',price:'',due:'',paid:false,ref:''}]:[]),
    acts:d?d.a.map((a,i)=>({t:a[0],on:P.used.has(i),i})):[],notes:'',updated:Date.now()};
  if(cm)t.items.push({id:uid(),type:'Hôtel',name:`Club Med ${cm.r.n} · ${cm.k} nuit${cm.k>1?'s':''} (${cm.r.url})`,price:'',due:'',paid:false,ref:''});
  save(t,true);location.hash='#t-'+t.id;
}
function updCount(){$('nR').textContent=Object.keys(trips).length}
function refreshTrips(){
  updCount();
  if(!$('vR').hidden)renderReserved();
  if(!$('vT').hidden){const a=document.activeElement;if(!a||!$('vT').contains(a)||a.type==='checkbox'||a.tagName==='BUTTON')renderTrip(location.hash.slice(3))}
}
const ST={choisi:'En préparation',reserve:'Réservé',fini:'Terminé'};
function renderReserved(){
  if(fb&&!authReady){$('dls').innerHTML='';$('trips').innerHTML='<p class="mut">Chargement de vos voyages…</p>';return}
  if(fb&&!user){$('dls').innerHTML='';$('trips').innerHTML=`<div class="empty">Connectez-vous pour voir vos voyages. <button class="btn pri" onclick="document.getElementById('login').hidden=false">Se connecter</button></div>`;return}
  const arr=Object.values(trips).sort((a,b)=>(a.dep||'').localeCompare(b.dep||''));
  const td=todayStr();
  const dues=[];for(const t of arr)for(const it of t.items||[])if(it.due&&!it.paid&&it.due>=td)dues.push({t,it});
  dues.sort((a,b)=>a.it.due.localeCompare(b.it.due));
  $('dls').innerHTML=dues.length?dues.slice(0,8).map(({t,it})=>{const n=days(td,it.due);return `<a class="dli ${n<=14?'soon':''}" href="#t-${esc(t.id)}"><div class="d">${n===0?'Auj.':'J-'+n}</div><div><b>${esc(it.type)}${it.name?' · '+esc(it.name):''}</b><br><small>${esc(t.title)} · avant le ${fmt(it.due)}</small></div><div>${it.price?eur(+it.price):''}</div></a>`}).join(''):`<div class="empty" style="padding:18px">Aucune échéance à venir. Ajoutez une date limite de paiement ou d'annulation sur vos réservations.</div>`;
  $('trips').innerHTML=arr.length?arr.map(t=>{const spent=(t.items||[]).reduce((s,i)=>s+(+i.price||0),0);const n=t.dep?days(td,t.dep):null;const on=(t.acts||[]).filter(a=>a.on).length;return `
    <a class="card" href="#t-${esc(t.id)}"><div class="hd"><div><h3>${esc(t.title)}</h3><div class="c">${fmt(t.dep)} → ${fmt(t.ret)} · ${esc(t.pax)} voyageur${t.pax>1?'s':''}</div></div>
    <div class="price">${n!==null&&n>=0?'J-'+n:n!==null?'Passé':''}<small>${eur(spent)} réservé</small></div></div>
    ${t.bud?`<div class="meter"><i class="${spent>t.bud?'over':''}" style="width:${Math.min(100,spent/t.bud*100)}%"></i></div>`:''}
    <div class="badges">${window.SHARE&&!SHARE.isMine(t)?`<span class="bd shb">👥 Partagé par ${esc(t.ownerName||'un proche')}${SHARE.canEdit(t)?'':' · lecture seule'}</span>`:''}<span class="bd ${t.status==='reserve'?'best':''}">${ST[t.status]||'En préparation'}</span><span class="bd">${on} activité${on>1?'s':''}</span><span class="bd">${(t.items||[]).filter(i=>i.paid).length}/${(t.items||[]).length} payé</span></div></a>`}).join(''):`<div class="empty">Aucun voyage pour l'instant. Ouvrez une destination et cliquez sur « Choisir cette destination », ou créez-en un avec « + Nouveau voyage ».</div>`;
}
const TYPES=['Vol','Hôtel','Airbnb','Voiture','Activité','Train','Assurance','Autre'];
function renderTrip(id){
  const t=trips[id];if(!t){$('tTitle').value=fb&&!user?'Connectez-vous':'Voyage introuvable';$('tItems').innerHTML='';$('tActs').innerHTML='';$('tFood').innerHTML='';return}
  const d=D.find(x=>x.id===t.dest);
  $('tTitle').value=t.title||'';$('tDep').value=t.dep||'';$('tRet').value=t.ret||'';$('tPax').value=t.pax||1;$('tBud').value=t.bud||'';$('tNotes').value=t.notes||'';$('tStat').value=t.status||'choisi';
  $('tItems').innerHTML=(t.items||[]).map(it=>`<tr data-i="${esc(it.id)}" class="${it.paid?'paid':''}">
    <td data-l="Type"><select data-f="type" aria-label="Type">${TYPES.map(x=>`<option${x===it.type?' selected':''}>${x}</option>`).join('')}</select></td>
    <td class="n" data-l="Nom ou détail"><input data-f="name" value="${esc(it.name)}" placeholder="Ex. vol Luxair LG123, Hôtel Le Lagon" aria-label="Nom"></td>
    <td data-l="Prix total (€)"><input data-f="price" type="number" inputmode="decimal" value="${esc(it.price)}" placeholder="0" aria-label="Prix"></td>
    <td data-l="À payer avant le"><input data-f="due" type="date" value="${esc(it.due)}" aria-label="Échéance"></td>
    <td class="pd" data-l="Payé"><label class="paidl"><input data-f="paid" type="checkbox" ${it.paid?'checked':''} aria-label="Payé"><span>${it.paid?'Payé':'Pas encore payé'}</span></label></td>
    <td class="rf" data-l="Référence ou lien"><input data-f="ref" value="${esc(it.ref)}" placeholder="N° de réservation ou lien" aria-label="Référence"></td>
    <td class="dl"><button class="x" data-del="${esc(it.id)}" aria-label="Supprimer la ligne"><span class="xi">×</span><span class="xt">Supprimer</span></button></td></tr>`).join('')||'<tr><td colspan="7" class="mut" style="padding:12px 0">Aucune réservation pour l\'instant. Ajoutez votre vol, votre logement…</td></tr>';
  const s={dep:t.dep||S.dep,ret:t.ret||S.ret,pax:t.pax||S.pax,bud:t.bud||S.bud};
  $('tActs').innerHTML=(t.acts||[]).map((a,i)=>{const da=d&&a.i!==undefined?d.a[a.i]:null;const h=da?actHTML(d,da,s):null;
    return `<li class="${a.on?'':'done'}"><input type="checkbox" data-a="${i}" ${a.on?'checked':''} aria-label="${esc(a.t)}"><span>${esc(a.t)}${h?`<br><span class="rv ${h.k}">${h.lab}</span>`:''}</span>${h?`<div class="lk">${h.links}</div>`:''}<button class="x" data-ad="${i}" aria-label="Retirer" style="background:none;border:0;font-size:20px;color:var(--mut);cursor:pointer">×</button></li>`}).join('')||'<li style="color:var(--mut)">Aucune activité pour l\'instant.</li>';
  $('tFoodBox').hidden=!(d||t.place);if(d)$('tFood').innerHTML=foodHTML(d);else if(t.place)$('tFood').innerHTML=`<div class="lk">${A(L.map('meilleurs restaurants locaux '+t.place),'Restos locaux')}${A(L.map('bar '+t.place),'Bars')}${A(L.map('brunch café '+t.place),'Cafés et brunch')}${A(L.ta('restaurants '+t.place),'Tripadvisor')}</div><p class="pn" style="margin-top:10px">Google Maps montre les notes, horaires et fermetures à jour.</p>`;
  const ts={dep:t.dep||S.dep,ret:t.ret||S.ret,pax:+t.pax||S.pax,bud:t.bud||S.bud};
  $('tRtBox').hidden=!t.rt;if(t.rt)$('tRt').innerHTML=rtSheetHTML(t);
  const place=d?d.city:t.place;$('tBookBox').hidden=!place||!!t.rt;
  if(place&&!t.rt){const ctx={key:'t-'+t.id,s:ts,city:place,cc:d?d.cc:(t.cc||''),iata:d&&d.iata,near:d?!d.iata:false,train:d?/France/.test(d.c):TRAIN.includes(t.cc),rooms:Math.ceil(ts.pax/2),car:d?d.carx:null};bookUI($('tBook'),ctx);
    LIVE.geo(place,ctx.cc).then(g=>{if(g&&location.hash==='#t-'+t.id){ctx.lat=g.lat;ctx.lon=g.lon;bookUI($('tBook'),ctx);const sr=skiNear(g.lat,g.lon,place);$('tSkiBox').hidden=!sr;if(sr){const ss=Object.assign({},S,ts);$('tSki').innerHTML=skiPanel(sr,ss);$('tSkiBox').querySelector('h2').textContent=skiOpen(sr,ss.dep,ss.ret)?'Ski':'Montagne hors saison de ski'}}}).catch(()=>{})}
  else $('tSkiBox').hidden=true;
  tripSums(t);
}
function tripSums(t){
  const spent=(t.items||[]).reduce((s,i)=>s+(+i.price||0),0),paid=(t.items||[]).filter(i=>i.paid).reduce((s,i)=>s+(+i.price||0),0);
  $('tSum').innerHTML=`<div>Total réservé<b>${eur(spent)}</b></div><div>Déjà payé<b>${eur(paid)}</b></div><div>Reste à payer<b>${eur(spent-paid)}</b></div>${t.bud?`<div>Budget restant<b style="color:${t.bud-spent<0?'var(--coral)':'inherit'}">${eur(t.bud-spent)}</b></div>`:''}${t.pax>1?`<div>Par personne<b>${eur(spent/t.pax)}</b></div>`:''}`;
  const n=t.dep?days(todayStr(),t.dep):null;
  $('tCd').textContent=n===null?'—':n>0?n+' jour'+(n>1?'s':''):n===0?'Aujourd\'hui !':'Voyage passé';
  const d=D.find(x=>x.id===t.dest);
  if(d){const s={dep:t.dep||S.dep,ret:t.ret||S.ret,pax:t.pax||S.pax,bud:t.bud||S.bud};const e=est(d,s);
    $('tDestLink').innerHTML=`<a class="btn sm" href="#d-${d.id}">Fiche complète ${esc(d.n)}</a>`}
  else $('tDestLink').innerHTML=t.place?`<a class="btn sm" href="#q-${E(t.place)}">Fiche ${esc(t.place)} : météo, adresses, liens</a>`:'';
}
function bindTrip(){
  const cur=()=>trips[location.hash.slice(3)];
  const f=(id,k,num)=>$(id).addEventListener('input',e=>{const t=cur();if(!t)return;t[k]=num?(+e.target.value||0):e.target.value;save(t);tripSums(t)});
  f('tTitle','title');
  $('tRen').addEventListener('click',()=>{const i=$('tTitle');if(i.readOnly){i.readOnly=false;i.focus();i.select();$('tRen').textContent='OK'}else{i.readOnly=true;$('tRen').textContent='Renommer'}});
  $('tTitle').addEventListener('keydown',e=>{if(e.key==='Enter'){$('tTitle').readOnly=true;$('tRen').textContent='Renommer';$('tTitle').blur()}});f('tDep','dep');f('tRet','ret');f('tPax','pax',1);f('tBud','bud',1);f('tNotes','notes');
  $('tStat').addEventListener('change',e=>{const t=cur();if(!t)return;t.status=e.target.value;save(t,true)});
  $('tItems').addEventListener('input',e=>{const tr=e.target.closest('tr');const t=cur();if(!tr||!t)return;const it=t.items.find(x=>x.id===tr.dataset.i);if(!it)return;const k=e.target.dataset.f;if(!k||k==='type')return;it[k]=k==='paid'?e.target.checked:e.target.value;if(k==='paid'){tr.classList.toggle('paid',it.paid);const sp=tr.querySelector('.paidl span');if(sp)sp.textContent=it.paid?'Payé':'Pas encore payé'}save(t,k==='paid');tripSums(t)});
  $('tItems').addEventListener('change',e=>{if(e.target.dataset.f!=='type')return;const tr=e.target.closest('tr');const t=cur();const it=t&&t.items.find(x=>x.id===tr.dataset.i);if(it){it.type=e.target.value;save(t,true)}});
  $('tItems').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(!b)return;const t=cur();t.items=t.items.filter(x=>x.id!==b.dataset.del);save(t,true);renderTrip(t.id)});
  $('addItem').addEventListener('click',()=>{const t=cur();if(!t)return;t.items=t.items||[];t.items.push({id:uid(),type:'Autre',name:'',price:'',due:'',paid:false,ref:''});save(t,true);renderTrip(t.id);const ins=$('tItems').querySelectorAll('input[data-f=name]');ins[ins.length-1]?.focus()});
  $('tActs').addEventListener('change',e=>{const i=e.target.dataset.a;if(i===undefined)return;const t=cur();t.acts[i].on=e.target.checked;e.target.closest('li').className=e.target.checked?'':'done';save(t,true)});
  $('tActs').addEventListener('click',e=>{const b=e.target.closest('[data-ad]');if(!b)return;const t=cur();t.acts.splice(+b.dataset.ad,1);save(t,true);renderTrip(t.id)});
  $('addAct').addEventListener('submit',()=>{const v=$('newAct').value.trim();const t=cur();if(!v||!t)return;t.acts=t.acts||[];t.acts.push({t:v,on:true});$('newAct').value='';save(t,true);renderTrip(t.id)});
  $('delTrip').addEventListener('click',()=>{const t=cur();if(!t)return;$('dlgT').textContent=`Supprimer « ${t.title} » et toutes ses réservations ? C'est définitif, y compris pour les personnes avec qui vous le partagez.`;$('dlg').hidden=false;$('dlgY').onclick=()=>{$('dlg').hidden=true;removeTrip(t.id);location.hash='#reserve'}});
  $('dlgN').addEventListener('click',()=>{$('dlg').hidden=true});
  $('newTrip').addEventListener('click',()=>newTrip(null));
  $('addTrip').addEventListener('click',()=>curD&&newTrip(curD));
  $('qAdd').addEventListener('click',()=>{if(!curQ)return;if(fb&&!user){$('login').hidden=false;return}const n=Math.max(1,days(S.dep,S.ret)),cm=cmApply('q-'+norm(curQ.name),n,S.pax,0,0);const t={id:uid(),status:'choisi',title:curQ.title||curQ.name,dest:'',place:curQ.name,prog:curQ.prog||null,cc:curQ.cc||'',dep:S.dep,ret:S.ret,pax:S.pax,bud:Math.round(curQ.est),items:[{id:uid(),type:'Vol',name:'',price:'',due:'',paid:false,ref:''},{id:uid(),type:'Hôtel',name:'',price:'',due:'',paid:false,ref:''}].concat(cm?[{id:uid(),type:'Hôtel',name:`Club Med ${cm.r.n} · ${cm.k} nuit${cm.k>1?'s':''} (${cm.r.url})`,price:'',due:'',paid:false,ref:''}]:[]),acts:(curQ.sights||[]).map(x=>({t:x.n,on:true})),notes:'',updated:Date.now()};save(t,true);location.hash='#t-'+t.id});
}

/* ---------- navigation ---------- */
function route(keep){
  takeInvite();
  const h=location.hash.slice(1)||'recherche';
  const v=h.startsWith('d-')?'vD':h.startsWith('t-')?'vT':h.startsWith('q-')?'vQ':h.startsWith('c-')?'vC':h==='reserve'?'vR':'vS';
  for(const x of ['vS','vD','vR','vT','vQ','vC'])$(x).hidden=x!==v;
  const exp=v==='vS'||v==='vD'||v==='vQ'||v==='vC';
  $('navS').toggleAttribute('aria-current',exp);if(exp)$('navS').setAttribute('aria-current','page');
  $('navR').toggleAttribute('aria-current',!exp);if(!exp)$('navR').setAttribute('aria-current','page');
  if(fb&&authReady&&!user&&!exp)$('login').hidden=false;
  if(v==='vD'&&D.length)renderDest(h.slice(2));
  if(v==='vQ')renderQuery(h.slice(2));
  if(v==='vC'){const go=()=>COUNTRIES.length?renderCountry(h.slice(2)):setTimeout(go,200);go()}
  if(v==='vR')renderReserved();
  if(v==='vT'&&D.length)renderTrip(h.slice(2));
  if(v==='vS')renderResults();
  if(!keep)window.scrollTo(0,0);
}
addEventListener('hashchange',route);
bindSearch();bindTrip();
fetch('dest.json?v=1798710001').then(r=>r.json()).then(j=>{D=j;$('ql').innerHTML=D.map(d=>`<option value="${esc(d.n)}">`).join('');if(document.readyState!=='loading')route()}).catch(()=>{$('rt').textContent='Impossible de charger les destinations.'});
document.addEventListener('DOMContentLoaded',()=>route());
initStorage();

/* carte « plus long » : on applique la durée proposée */
document.addEventListener('click',e=>{if(e.target.closest('[data-fav],[data-cmp]'))return;const a=e.target.closest('a[data-ln]');if(!a)return;S.ret=addDays(S.dep,+a.dataset.ln);store.set('search',S);if(typeof syncForm==='function')syncForm();if(typeof toast==='function')toast(`Dates ajustées : ${a.dataset.ln} nuits, retour le ${fmt(S.ret)}`)},true);
