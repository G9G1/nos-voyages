/* Mêmes rubriques, dans le même ordre, sur la fiche écrite et la fiche automatique */
const FICHE6=(()=>{
  /* vraies vidéos TikTok de la fiche, puis recherches YouTube */
  function vids(d,name){
    const n=Math.max(1,days(S.dep,S.ret))+1,t=d?d.a.filter(a=>a[4]):[];
    return (t.length?`<p class="pn"><b>TikTok</b> : une vidéo par lieu</p><div class="sites">${t.map(a=>SITE(a[4],'▶ '+a[0],a[1])).join('')}</div>`:'')
      +`<p class="pn" style="margin-top:12px"><b>YouTube</b></p><div class="sites">${SITE(L.yt(d?d.vq:name+' vlog voyage'),'Vlogs','Le voyage filmé par des voyageurs')}${SITE(L.yt(name+' que faire'),'Que faire','Les idées de visites')}${SITE(L.yt(name+' itinéraire '+n+' jours'),'Itinéraire '+n+' jours','À la durée de votre voyage')}</div>`;
  }
  /* hôtels choisis de la fiche écrite */
  const picked=(d,rooms)=>d&&d.h.length?`<p class="pn"><b>Notre sélection</b> : les 5★ sont à la fin. Pour comparer les prix à vos dates, passez par « Hôtels 4★ les moins chers » plus bas.</p>${[...d.h].sort((a,b)=>(a[2]===5)-(b[2]===5)).map(([n,c,st,s])=>`<div class="ht"><b>${esc(n)}</b><small>${st?`<span class="stars">${'★'.repeat(st)}</span> · ${st===5?'pour se faire plaisir · ':''}`:''}${esc(c)} · ${esc(s)}</small><div class="lk">${A(L.bk(n+', '+c,S,rooms),'Booking')}${A(L.map(n+' '+c),'Carte')}</div></div>`).join('')}<p class="pn" style="margin-top:14px"><b>Tous les sites pour réserver</b></p>`:'';
  const gemFood=d=>{const l=d&&d.g?d.g.filter(x=>x.t==='r'):[];return l.length?`<p class="pn"><b>Adresses locales repérées</b></p><ul class="gems">${l.map(gemCard(d)).join('')}</ul>`:''};
  function fill(p,ctx,d,name){
    const box=(id,only,pre)=>{const e=$(p+id);if(!e)return;if(!e.firstElementChild)e.innerHTML='<div class="f6p"></div><div class="f6b"></div>';e.querySelector('.f6p').innerHTML=pre||'';bookUI(e.querySelector('.f6b'),Object.assign({},ctx,{only,onChange:()=>route(true)}))};
    box('Vol',['vol','train']);box('Hot',['log'],picked(d,ctx.rooms));box('Voi',['car','van']);box('Res',['food'],gemFood(d));box('Act',['act']);
    const v=$(p+'Vid');if(v)v.innerHTML=vids(d,name);
    const t=$(p+'Tip');if(t){t.hidden=!(d&&d.tip);t.innerHTML=d&&d.tip?`<b>Bon à savoir :</b> ${esc(d.tip)}`:''}
  }
  const ctxOf=(d,g)=>({key:'d-'+d.id,city:d.city,cc:d.cc,iata:d.iata,lat:g&&g.lat,lon:g&&g.lon,near:!d.iata||!!LAND[d.id]&&landKm(d)<1100,train:/France/.test(d.c)||!!LAND[d.id],rooms:Math.ceil(S.pax/2),car:d.carx});
  return {fill,ctxOf};
})();
/* une pépite proche des lieux de la journée, dans le programme */
function nearGem(d,x){
  if(!d.g||!x.slots||!x.slots.length)return '';
  const ex=new Set(norm(d.n+' '+d.c+' ville centre quartier pres route sortie nord cote plage port entre dans avec depuis retour diner matin soir journee ancien ancienne place vieille parc marche musee').split(/[^a-z0-9]+/));
  const T=s=>norm(s).split(/[^a-z0-9]+/).filter(w=>w.length>3&&!ex.has(w));
  const day=new Set(T(x.t+' '+x.slots.map(z=>z.t+' '+(z.i>=0&&d.a[z.i]?d.a[z.i][0]:'')).join(' ')));
  const U=nearGem.used||(nearGem.used=new Set());const out=[];
  for(const k of ['r','l']){const g=d.g.find(g=>g.t===k&&!U.has(g.n)&&T(g.z||'').some(w=>day.has(w)));if(g){U.add(g.n);out.push(g)}}
  return out.map(g=>`<div class="ps gemp"><span class="pl">${g.t==='r'?'🍽 Local':'💎 À côté'}</span><div class="pc2"><div class="pt"><span><b>${esc(g.n)}</b>${g.p?` · ${esc(g.p)}`:''}</span><small>${esc(String(g.w).split(/(?<=[.!?])\s/)[0])}</small></div><span class="lk">${A(L.map(g.n+' '+g.z),'Carte')}</span></div></div>`).join('');
}
{const _rd=renderDest;renderDest=function(id){const r=_rd(id);const d=D.find(x=>x.id===id);if(!d)return r;
  FICHE6.fill('d',FICHE6.ctxOf(d),d,d.n);$('dSkiBox').hidden=true;$('dMon').innerHTML=monthsHTML(d);
  LIVE.geo(d.city,d.cc).then(g=>{if(!g||curD!==d)return;FICHE6.fill('d',FICHE6.ctxOf(d,g),d,d.n);
    const sr=skiNear(g.lat,g.lon,d.city);$('dSkiBox').hidden=!sr;if(sr){$('dSki').innerHTML=skiPanel(sr,S);$('dSki').onchange=e=>{if(e.target.matches('[data-rent]')){S.skiRent=e.target.checked;store.set('search',S);syncForm()}}}}).catch(()=>{});
  return r}}
{const _rq=renderQuery;renderQuery=async function(q){const h=location.hash;const r=await _rq(q);if(!curQ||location.hash!==h)return r;const c=curQ,d=c.d;
  FICHE6.fill('q',d?FICHE6.ctxOf(d,c.lat!=null?c:null):{key:'q-'+norm(c.name),city:c.town||c.name,cc:c.cc,lat:c.lat,lon:c.lon,near:c.near,train:c.train,rooms:c.rooms,car:{need:c.near?'Venir avec sa voiture ou louer sur place':'',txt:''}},d,c.title||c.name);
  {const b=$('qMon').closest('.box');b.dataset.empty=d?'0':'1';b.hidden=!d||!!(STEP&&STEP.h===decodeURIComponent(location.hash));$('qMon').innerHTML=d?monthsHTML(d):''}
  natPanel(c);
  fillBox('qGem',d?gemsHTML(d):'');
  const bk=l=>{if(curQ!==c)return;const acts=(l||[]).map((x,i)=>({n:x.n,sub:x.d||'',q:x.n+' '+c.name,key:'q'+i}));const L2=bookList(null,acts,S.dep).filter(x=>x.lead>=7);fillBox('qBk',L2.length?`<p class="pn">Pour un départ le ${fmtDay(S.dep)}, ces visites sont à réserver bien avant :</p><ul class="bkls">${bookRows(L2,c.name)}</ul>`:'')};
  if(d)fillBox('qBk',destBookHTML(d));else{fillBox('qBk','');if(c.lat!=null)sights(c.lat,c.lon,c.name).then(bk).catch(()=>{})}
  return r}}


/* ---------- quand partir : les 12 mois expliqués ---------- */
const SOUTH=['AR','CL','NZ','AU','ZA'];
const RAINY='thailande sri-lanka mexique martinique guadeloupe cuba maldives bali vietnam cambodge costa-rica colombie zanzibar ile-maurice reunion perou cap-vert rajasthan coree-du-sud bresil-rio'.split(' ');
function whyOff(d,m){
  const t=d.t[m-1],c=d.cc;
  if(d.why&&d.why[m])return d.why[m];
  if(d.k.includes('ski'))return 'Pistes fermées';
  if(SOUTH.includes(c)&&m>=5&&m<=10)return 'Hiver là-bas';
  if(d.id==='islande-hiver')return 'Pas d\'aurores, nuits trop claires';
  if(['RE','MU'].includes(c))return 'Saison des cyclones';
  if(['MQ','GP','CU','MX'].includes(c)&&m>=8&&m<=10)return 'Saison des ouragans';
  if(c==='IN'&&m<=6)return 'Chaleur extrême';
  if(RAINY.includes(d.id))return 'Saison des pluies';
  if(t>=30)return 'Très forte chaleur';
  if(['dolomites','vosges','laponie'].includes(d.id))return 'Entre deux saisons';
  if((m>=11||m<=3)&&d.k.includes('soleil'))return 'Trop frais pour la plage, adresses fermées';
  return m>=10||m<=4?'Froid, jours courts':'Peu favorable';
}
function monthsHTML(d){
  const cur=pd(S.dep).getMonth()+1,y=new Date().getFullYear();
  const z=m=>{if(!HOLS||!HOLS.d)return '';const td=todayStr();let yy=y;if(`${y}-${String(m).padStart(2,'0')}-28`<td)yy++;const a=`${yy}-${String(m).padStart(2,'0')}-01`,b=`${yy}-${String(m).padStart(2,'0')}-28`;const o=[...new Set((holOver(a,b)||[]).filter(h=>days(h.s>a?h.s:a,h.e<b?h.e:b)>=5).map(h=>h.z))].sort();return o.length?`<span class="mz">${o.map(x=>`<i>${x}</i>`).join('')}</span>`:''};
  const off=[];for(let m=1;m<=12;m++)if(!d.best.includes(m)&&!d.ok.includes(m))off.push(m);
  const south=SOUTH.includes(d.cc)&&off.some(m=>m===7||m===8);
  return `<div class="mgrid">${MO.map((n,i)=>{const m=i+1,k=d.best.includes(m)?'b':d.ok.includes(m)?'o':'x';return `<div class="${k}${m===cur?' cur':''}"><b>${n[0].toUpperCase()+n.slice(1)}</b><span class="mdeg">${d.t[i]} °C</span><small>${k==='b'?'Idéal':k==='o'?(['MQ','GP','CU','MX'].includes(d.cc)&&m>=8&&m<=10?'Correct, risque d\'ouragan':'Correct'):esc(whyOff(d,m))}</small>${z(m)}</div>`}).join('')}</div>
  <p class="pn">Couleurs selon la météo et les ouvertures <b>sur place</b>. Les lettres A, B, C indiquent les vacances scolaires françaises : la période est alors plus chère, même si la météo est moins bonne.${south?` <b>Attention, les saisons sont inversées dans l'hémisphère sud</b> : juillet et août sont les grandes vacances en France, mais c'est l'hiver là-bas.`:''}</p>`;
}

/* ---------- étape d'un road trip : la fiche s'ouvre sur le programme, aux dates de l'étape ---------- */
let STEP=(()=>{try{return JSON.parse(sessionStorage.getItem('step'))}catch(e){return null}})();
const setStep=x=>{STEP=x;try{x?sessionStorage.setItem('step',JSON.stringify(x)):sessionStorage.removeItem('step')}catch(e){}};
let rtKeep=null;
document.addEventListener('click',e=>{const a=e.target.closest('a[data-step]');if(!a)return;const [dep,ret]=a.dataset.step.split('|');if(!dep||!ret)return;
  setStep({h:decodeURIComponent(new URL(a.href,location.href).hash),dep,ret,old:STEP?STEP.old:{dep:S.dep,ret:S.ret},back:location.hash,y:scrollY})},true);
{const _r=route;route=function(keep){
  const h=decodeURIComponent(location.hash);const on=!!(STEP&&STEP.h===h);
  if(STEP&&!on){const s=STEP;S.dep=s.old.dep;S.ret=s.old.ret;store.set('search',S);if(typeof syncForm==='function')syncForm();if(location.hash===s.back)rtKeep=s;setStep(null)}
  if(on&&!keep){S.dep=STEP.dep;S.ret=STEP.ret}
  document.querySelectorAll('#dSecs>[data-sec="Meilleures dates"],#qSecs>[data-sec="Meilleures dates"]').forEach(b=>{b.hidden=on||(b.dataset.empty==='1')});
  document.body.classList.toggle('instep',on);
  document.querySelectorAll('#vD .est,#vQ .est').forEach(b=>{b.hidden=on}); // tout est déjà compté dans le road trip
  document.querySelectorAll('#dSecs>[data-sec="Vols et train"],#qSecs>[data-sec="Vols et train"],#dSecs>[data-sec="Voiture"],#qSecs>[data-sec="Voiture"]').forEach(b=>{b.hidden=on});
  _r(keep);
  if(rtKeep){const y=rtKeep.y;rtKeep=null;requestAnimationFrame(()=>requestAnimationFrame(()=>scrollTo(0,y)))}
  document.querySelectorAll('.stepb').forEach(x=>x.remove());
  if(on){const m=/^#d-/.test(h)?'vD':'vQ',w=document.querySelector(`#${m} .back`);if(w)w.insertAdjacentHTML('afterend',`<div class="stepb"><span>🚗 Étape de votre road trip : ${fmt(S.dep)} → ${fmt(S.ret)}</span><a href="${esc(STEP.back)}">← Retour au road trip</a></div>`)}
}}
/* au retour, le road trip déjà construit reste affiché */
{const _rc=renderCountry;renderCountry=async function(cc){if(rtKeep&&curRT&&/^#c-/.test(rtKeep.back)&&String(cc).split('~')[0].toUpperCase()===curRT.cc)return;return _rc(cc)}}

/* ---------- carte du monde animée derrière « Mes voyages », « Favoris » et les autres pages ---------- */
(()=>{
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heads=[...document.querySelectorAll('.rh')];if(!heads.length)return;
  const byId={};WORLD.forEach(w=>{if(w[4])byId[w[4]]=w});
  const mine=()=>{const P=[];const add=(n,lat,lon)=>{if(lat!=null&&!P.some(p=>Math.abs(p.lat-lat)<.3&&Math.abs(p.lon-lon)<.3))P.push({n,lat,lon})};
    const w=id=>byId[id]&&add(byId[id][0],byId[id][2],byId[id][3]);
    if(!$('vF').hidden)Object.values(FAVS||{}).forEach(f=>{const h=String(f.h||'');if(h.startsWith('#d-'))w(h.slice(3));else{const x=WORLD.find(q=>norm(q[0])===norm(f.n||''));if(x)add(x[0],x[2],x[3])}});
    else Object.values(trips||{}).forEach(t=>{if(t.rt&&t.rt.stops)t.rt.stops.forEach(s=>add(s.name,s.lat,s.lon));else if(t.dest)w(t.dest)});
    return P};
  const M=heads.map(h=>{const c=document.createElement('canvas');c.className='rhmap';c.setAttribute('aria-hidden','true');h.prepend(c);return {h,c,x:c.getContext('2d'),W:0,H:0}});
  let geo=null,lam=-20,last=0,arcs=[],drawn=false;
  const newArc=t=>{const a=WORLD[Math.floor(Math.random()*WORLD.length)],b=WORLD[Math.floor(Math.random()*WORLD.length)];if(a===b||Math.abs(a[3]-b[3])>110)return;arcs.push({a,b,t0:t,d:4200+Math.random()*2600})};
  function draw(t){requestAnimationFrame(draw);if(!geo||document.hidden||t-last<33)return;
    const v=M.find(m=>m.h.offsetParent);if(!v)return;const dt=Math.min(100,t-last);last=t;const r=v.c.getBoundingClientRect();if(r.bottom<0)return;
    const dpr=Math.min(2,devicePixelRatio||1),W=Math.round(r.width),H=Math.round(r.height);if(!W||!H)return;let rs=false;if(v.W!==W||v.H!==H){v.W=W;v.H=H;v.c.width=W*dpr;v.c.height=H*dpr;rs=true}
    if(RM&&drawn&&!rs)return;drawn=true;if(!RM)lam+=dt*.004;
    const x=v.x;x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
    const sc=Math.max(W/(2*Math.PI),H/Math.PI*1.25),proj=d3.geoEquirectangular().scale(sc).translate([W/2,H/2+sc*.36]).rotate([lam,0]),path=d3.geoPath(proj,x);
    x.beginPath();path(d3.geoGraticule10());x.strokeStyle='rgba(255,200,150,.07)';x.lineWidth=1;x.stroke();
    x.beginPath();path(geo.land);x.fillStyle='rgba(240,164,74,.2)';x.fill();x.strokeStyle='rgba(240,164,74,.38)';x.lineWidth=.8;x.stroke();
    x.beginPath();path(geo.borders);x.strokeStyle='rgba(240,164,74,.12)';x.lineWidth=.5;x.stroke();
    for(const w of WORLD){const p=proj([w[3],w[2]]);const k=.35+.3*Math.sin(t/900+w[3]);x.beginPath();x.arc(p[0],p[1],1.6,0,7);x.fillStyle=`rgba(255,214,170,${k})`;x.fill()}
    if(!RM&&arcs.length<Math.min(7,3+W/260)&&Math.random()<.06)newArc(t);
    arcs=arcs.filter(a=>t-a.t0<a.d+900);
    for(const o of arcs){const p=proj([o.a[3],o.a[2]]),q=proj([o.b[3],o.b[2]]);if(Math.abs(p[0]-q[0])>W*.55)continue;
      const k=Math.min(1,(t-o.t0)/o.d),f=t-o.t0>o.d?1-(t-o.t0-o.d)/900:1,mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2-Math.abs(p[0]-q[0])*.28-12;
      const at=u=>[(1-u)**2*p[0]+2*(1-u)*u*mx+u*u*q[0],(1-u)**2*p[1]+2*(1-u)*u*my+u*u*q[1]];
      x.beginPath();x.moveTo(p[0],p[1]);for(let u=0;u<=k;u+=.04){const s=at(u);x.lineTo(s[0],s[1])}const e=at(k);x.lineTo(e[0],e[1]);x.strokeStyle=`rgba(255,190,120,${.55*f})`;x.lineWidth=1.3;x.stroke();
      const e0=at(Math.max(0,k-.02));x.save();x.translate(e[0],e[1]);x.rotate(Math.atan2(e[1]-e0[1],e[0]-e0[0]));x.beginPath();x.moveTo(7,0);x.lineTo(-5,-4);x.lineTo(-2.5,0);x.lineTo(-5,4);x.closePath();x.fillStyle=`rgba(255,255,255,${.95*f})`;x.fill();x.restore()}
    const P=mine(),lux=proj([origin(S).lon,origin(S).lat]);
    for(const m of P){const p=proj([m.lon,m.lat]),k=((t+m.lon*20+8000)%2000)/2000;
      if(Math.abs(p[0]-lux[0])<W*.6){x.beginPath();x.moveTo(lux[0],lux[1]);x.quadraticCurveTo((p[0]+lux[0])/2,Math.min(p[1],lux[1])-Math.abs(p[0]-lux[0])*.25,p[0],p[1]);x.setLineDash([4,5]);x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=1.2;x.stroke();x.setLineDash([])}
      x.beginPath();x.arc(p[0],p[1],4+k*18,0,7);x.strokeStyle=`rgba(240,120,60,${1-k})`;x.lineWidth=2;x.stroke();x.beginPath();x.arc(p[0],p[1],4.5,0,7);x.fillStyle='#f0783c';x.fill();x.strokeStyle='#fff';x.lineWidth=1.4;x.stroke()}
  }
  const go=()=>{if(geo||!M.some(m=>m.h.offsetParent))return;globeLibs().then(g=>{geo=g}).catch(()=>{})};
  addEventListener('hashchange',()=>setTimeout(go,50));setTimeout(go,400);requestAnimationFrame(draw);
})();

/* ---------- installer le site comme une application ---------- */
(()=>{
  let ev=null;const alone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const btn=$('install'),bar=$('instBar');
  const show=()=>{const a=alone();if(btn)btn.hidden=a;if(bar)bar.hidden=a||store.get('noInst',0)>Date.now()||!matchMedia('(max-width:900px)').matches};
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;show()});addEventListener('appinstalled',()=>{ev=null;if(btn)btn.hidden=true;if(bar)bar.hidden=true;toast('Application installée')});
  const open=async()=>{
    if(ev){ev.prompt();try{await ev.userChoice}catch(e){}ev=null;return}
    let d=$('instD');if(!d){d=document.createElement('div');d.id='instD';d.className='dlg';document.body.appendChild(d);d.addEventListener('click',e=>{if(e.target===d||e.target.closest('button'))d.hidden=true})}
    d.innerHTML=`<div><h2>Installer Ailleurs</h2>${ios?`<ol><li>Ouvrez cette page dans <b>Safari</b>.</li><li>Touchez <b>Partager</b> (le carré avec une flèche vers le haut).</li><li>Choisissez <b>Sur l'écran d'accueil</b>, puis <b>Ajouter</b>.</li></ol>`:/Android/.test(navigator.userAgent)?`<ol><li>Ouvrez cette page dans <b>Chrome</b>.</li><li>Touchez le menu <b>⋮</b> en haut à droite.</li><li>Choisissez <b>Installer l'application</b> ou <b>Ajouter à l'écran d'accueil</b>.</li></ol>`:`<ol><li>Ouvrez cette page dans <b>Chrome</b> ou <b>Edge</b>.</li><li>Cliquez sur l'icône d'installation à droite de la barre d'adresse (ou menu ⋮, puis « Installer »).</li></ol>`}<p class="pn">L'application s'ouvre en plein écran, se met à jour toute seule et garde vos voyages déjà ouverts sans connexion.</p><div class="acts2"><button type="button" class="btn pri">J'ai compris</button></div></div>`;d.hidden=false};
  if(btn)btn.onclick=open;
  if(bar)bar.onclick=e=>{if(e.target.closest('[data-no]')){store.set('noInst',Date.now()+30*864e5);bar.hidden=true}else if(e.target.closest('button'))open()};
  show();
})();
