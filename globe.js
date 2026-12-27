/* « Surprends-nous » : globe qui tourne et s'arrête sur une destination qui vaut le voyage, n'importe où dans le monde */
// [nom, pays, lat, lon, fiche complète éventuelle]
const WORLD=[
['Paris','FR',48.86,2.35,'paris'],['Rome','IT',41.9,12.5,'rome'],['Florence','IT',43.77,11.25,'florence-toscane'],['Venise','IT',45.44,12.33,'venise'],['Côte amalfitaine','IT',40.63,14.6,'naples-amalfi'],['Sicile','IT',37.5,15.09,'sicile'],
['Barcelone','ES',41.39,2.17,'barcelone'],['Séville','ES',37.39,-5.98,'andalousie'],['Madrid','ES',40.42,-3.7,'madrid'],['Lisbonne','PT',38.72,-9.14,'algarve-lisbonne'],['Porto','PT',41.15,-8.61,'porto'],['Madère','PT',32.65,-16.91,'madere'],['Açores','PT',37.74,-25.67,'acores'],
['Amsterdam','NL',52.37,4.9,'amsterdam'],['Bruges','BE',51.21,3.22],['Londres','GB',51.51,-0.13,'londres'],['Écosse','GB',55.95,-3.19,'ecosse'],['Dublin','IE',53.35,-6.26,'irlande'],['Islande','IS',64.15,-21.94,'islande'],['Copenhague','DK',55.68,12.57,'copenhague'],['Stockholm','SE',59.33,18.07,'stockholm'],['Fjords de Norvège','NO',60.39,5.32,'norvege'],['Laponie','FI',66.5,25.73,'laponie'],
['Berlin','DE',52.52,13.4,'berlin'],['Munich','DE',48.14,11.58,'munich-baviere'],['Vienne','AT',48.21,16.37,'vienne'],['Hallstatt','AT',47.56,13.65],['Prague','CZ',50.08,14.43,'prague'],['Budapest','HU',47.5,19.04,'budapest'],['Cracovie','PL',50.06,19.94,'cracovie-zakopane'],['Slovénie','SI',46.05,14.51,'slovenie'],['Dolomites','IT',46.55,11.85,'dolomites'],
['Dubrovnik','HR',42.65,18.09,'croatie'],['Monténégro','ME',42.42,18.77,'montenegro'],['Athènes','GR',37.98,23.73,'athenes'],['Santorin','GR',36.39,25.46,'santorin'],['Crète','GR',35.24,24.81,'crete'],['Malte','MT',35.9,14.51,'malte'],['Corse','FR',42.04,9.01,'corse'],['Sardaigne','IT',40.12,9.01,'sardaigne'],
['Istanbul','TR',41.01,28.98,'istanbul'],['Cappadoce','TR',38.64,34.83,'turquie'],['Chypre','CY',34.92,33.62,'chypre'],['Marrakech','MA',31.63,-8.01,'maroc'],['Chefchaouen','MA',35.17,-5.27],['Tunisie','TN',36.81,10.18,'tunisie'],['Louxor','EG',25.69,32.64,'egypte'],['Pétra et Wadi Rum','JO',30.33,35.44,'jordanie'],
['Dubaï','AE',25.2,55.27,'dubai'],['Oman','OM',23.59,58.41,'oman'],['Le Cap','ZA',-33.92,18.42,'afrique-du-sud'],['Zanzibar','TZ',-6.16,39.2,'zanzibar'],['Serengeti','TZ',-2.33,34.83],['Chutes Victoria','ZW',-17.92,25.86],['Île Maurice','MU',-20.16,57.5,'ile-maurice'],['Seychelles','SC',-4.62,55.45,'seychelles'],['La Réunion','RE',-21.12,55.53,'reunion'],['Cap-Vert','CV',16.0,-24.0,'cap-vert'],['Madagascar','MG',-13.32,48.27],
['New York','US',40.71,-74.0,'new-york'],['San Francisco','US',37.77,-122.42,'californie'],['Los Angeles','US',34.05,-118.24],['Las Vegas','US',36.17,-115.14],['Grand Canyon','US',36.1,-112.1,'ouest-americain'],['Miami','US',25.76,-80.19,'floride'],['La Nouvelle-Orléans','US',29.95,-90.07],['Hawaï','US',21.31,-157.86],
['Banff','CA',51.18,-115.57,'canada-rocheuses'],['Montréal','CA',45.5,-73.57],['Québec','CA',46.81,-71.21,'quebec-montreal'],['Vancouver','CA',49.28,-123.12],['Mexico','MX',19.43,-99.13],['Yucatán','MX',21.04,-86.85,'mexique'],['Oaxaca','MX',17.07,-96.72],['La Havane','CU',23.11,-82.37,'cuba'],['Costa Rica','CR',10.46,-84.7,'costa-rica'],['Panama','PA',8.98,-79.52],
['Carthagène','CO',10.39,-75.48,'colombie'],['Medellín','CO',6.24,-75.58],['Machu Picchu','PE',-13.16,-72.55,'perou'],['Salar d\'Uyuni','BO',-20.13,-67.49,'bolivie-atacama'],['Rio de Janeiro','BR',-22.91,-43.17,'bresil-rio'],['Chutes d\'Iguazú','AR',-25.69,-54.44],['Buenos Aires','AR',-34.6,-58.38,'buenos-aires-iguazu'],['Patagonie','AR',-50.34,-72.26,'patagonie'],['Torres del Paine','CL',-50.94,-73.41],['Galápagos','EC',-0.74,-90.31],['Martinique','MQ',14.64,-61.02,'martinique'],['Guadeloupe','GP',16.24,-61.53,'guadeloupe'],
['Japon','JP',35.68,139.69,'japon'],['Séoul','KR',37.57,126.98,'coree-du-sud'],['Pékin','CN',39.9,116.4,'chine'],['Shanghai','CN',31.23,121.47],['Hong Kong','HK',22.32,114.17],['Taipei','TW',25.03,121.57],['Vietnam','VN',21.03,105.85,'vietnam'],['Thaïlande','TH',13.76,100.5,'thailande'],['Chiang Mai','TH',18.79,98.98],
['Angkor','KH',13.41,103.87,'cambodge'],['Luang Prabang','LA',19.89,102.13],['Bali','ID',-8.41,115.19,'bali'],['Singapour','SG',1.35,103.82,'singapour'],['Kuala Lumpur','MY',3.14,101.69],['Palawan','PH',10.0,118.9,'philippines'],['Sri Lanka','LK',7.29,80.63,'sri-lanka'],['Maldives','MV',4.18,73.51,'maldives'],['Jaipur','IN',26.91,75.79,'rajasthan'],['Agra (Taj Mahal)','IN',27.17,78.04],['Katmandou','NP',27.72,85.32],
['Sydney','AU',-33.87,151.21,'australie'],['Melbourne','AU',-37.81,144.96],['Uluru','AU',-25.34,131.04],['Queenstown','NZ',-45.03,168.66,'nouvelle-zelande'],['Auckland','NZ',-36.85,174.76],['Bora Bora','PF',-16.5,-151.74,'polynesie'],['Tbilissi','GE',41.72,44.79],['Samarcande','UZ',39.65,66.96]
];
let GEO=null;
function loadScript(u){return new Promise((ok,ko)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=ko;document.head.appendChild(s)})}
async function globeLibs(){if(GEO)return GEO;if(!window.d3)await loadScript('https://cdn.jsdelivr.net/npm/d3@7/dist/d3.min.js');if(!window.topojson)await loadScript('https://cdn.jsdelivr.net/npm/topojson-client@3/dist/topojson-client.min.js');
  const w=await (await fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')).json();GEO={land:topojson.feature(w,w.objects.land),borders:topojson.mesh(w,w.objects.countries,(a,b)=>a!==b)};return GEO}
async function surprise(){
  let ov=$('globeOv');if(!ov){ov=document.createElement('div');ov.id='globeOv';ov.innerHTML=`<div class="gbox"><button type="button" class="gx" aria-label="Fermer">×</button><canvas id="globeC"></canvas><div id="globeR" class="gres"><p class="mut">Le globe tourne…</p></div></div>`;document.body.appendChild(ov);
    ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('.gx'))ov.hidden=true})}
  ov.hidden=false;$('globeR').innerHTML='<p class="gtxt">On tourne le globe…</p>';
  const pick=WORLD[Math.floor(Math.random()*WORLD.length)];const [name,cc,lat,lon,id]=pick;
  let geo;try{geo=await globeLibs()}catch(e){geo=null}
  const cv=$('globeC'),size=Math.min(440,innerWidth-48),dpr=devicePixelRatio||1;cv.width=size*dpr;cv.height=size*dpr;cv.style.width=cv.style.height=size+'px';const ctx=cv.getContext('2d');ctx.scale(dpr,dpr);
  const href=id?'#d-'+id:'#q-'+E(name)+'~'+cc;
  const done=()=>{const lbl=(typeof cName==='function'&&cName(cc)!==cc)?cName(cc):'';
    $('globeR').innerHTML=`<p class="gtxt">🎉 Direction <b>${esc(name)}</b>${lbl&&lbl!==name?`, ${esc(lbl)}`:''} !</p><div class="gbtn"><a class="btn pri" href="${href}" id="gGo">Voir la fiche</a><button type="button" class="btn" id="gAgain">🎲 Relancer</button></div>`;
    $('gGo').onclick=()=>{ov.hidden=true};$('gAgain').onclick=surprise};
  if(!geo){done();return}
  const proj=d3.geoOrthographic().scale(size/2-8).translate([size/2,size/2]).clipAngle(90),path=d3.geoPath(proj,ctx),grat=d3.geoGraticule10();
  const dark=matchMedia('(prefers-color-scheme: dark)').matches;
  const draw=(r,pin)=>{proj.rotate(r);ctx.clearRect(0,0,size,size);
    ctx.beginPath();path({type:'Sphere'});ctx.fillStyle=dark?'#173049':'#bfe2f5';ctx.fill();
    ctx.beginPath();path(grat);ctx.strokeStyle=dark?'rgba(255,255,255,.08)':'rgba(0,60,100,.12)';ctx.lineWidth=.6;ctx.stroke();
    ctx.beginPath();path(geo.land);ctx.fillStyle=dark?'#e0a55e':'#e9b46a';ctx.fill();
    ctx.beginPath();path(geo.borders);ctx.strokeStyle='rgba(120,60,20,.45)';ctx.lineWidth=.5;ctx.stroke();
    if(pin){const p=proj([lon,lat]);if(p){ctx.beginPath();ctx.arc(p[0],p[1],pin*14,0,7);ctx.fillStyle='rgba(201,81,44,.25)';ctx.fill();ctx.beginPath();ctx.arc(p[0],p[1],6,0,7);ctx.fillStyle='#c9512c';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()}}};
  const start=performance.now(),spin=2200,land=1600,lam0=Math.random()*360,turns=720+Math.random()*180;
  const tgt=[-lon,-lat*0.85,0];const endLam=Math.ceil((lam0+turns-tgt[0])/360)*360+tgt[0];
  const ease=t=>1-Math.pow(1-t,3);
  const frame=now=>{const t=now-start;if(ov.hidden)return;
    if(t<spin+land){const k=ease(Math.min(1,t/(spin+land)));const lam=lam0+(endLam-lam0)*k;const phi=-15+(tgt[1]+15)*Math.min(1,Math.max(0,(t-spin*0.6)/(land+spin*0.4)));draw([lam,phi,0],0);requestAnimationFrame(frame)}
    else{const p=Math.min(1,(t-spin-land)/600);draw([endLam,tgt[1],0],p);if(p<1)requestAnimationFrame(frame);else done()}};
  requestAnimationFrame(frame);
}
{const b=$('surprise');const nb=b.cloneNode(true);b.replaceWith(nb);nb.addEventListener('click',surprise)}
