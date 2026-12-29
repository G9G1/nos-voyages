/* Visuel : photos qui défilent en haut des fiches, photos sur les cartes, note vacances près des dates */
const LOOK=(()=>{
  const C={get(k){try{const v=JSON.parse(localStorage.getItem(k));if(v&&Date.now()-v.t<30*864e5)return v.d}catch(e){}return null},set(k,d){try{localStorage.setItem(k,JSON.stringify({t:Date.now(),d}))}catch(e){}}};
  const OLD=/\b(1[89][0-4]\d|agence rol|meurisse|bain news|red cross|croix rouge|ambulance|war|guerre)\b/i;
  const BAD=/\b(map|maps|carte|karte|flag|drapeau|locator|orthographic|projection|topographic|relief map|coat of arms|blason|logo|diagram|plan|interior|intérieur|altar|autel|portrait|fody|gecko|heron|bird|oiseau|insect|beetle|butterfly|male|female|museum specimen|radar|antenna|antenne|pylon|inside|indoor|elevator|lift|screen|display|exhibit|exhibition|showcase|lobby|vitrine|room|chambre|bedroom|restaurant interior|protest|demonstration|manifestation|rally|riot|police|military|soldier|bratwurst|kiosk|snack|imbiss|sign|poster|advert|parking|car park|traffic|bus|truck|construction|scaffold|crowd|queue|toilet|shop|store|menu|ticket|selfie|wedding|funeral|accident|fire|flood|damage|ruined car|fish|poisson|eel|moray|lizard|snake|spider|frog|flower|fleur|mushroom|stamp|coin|banknote|aerial view of runway|signature|sculpture detail|ceiling|plafond|organ|orgue|stained glass|vitrail|document|manuscript|grave|tomb|cemetery|flags|fahne|flagge|bandera|bandiera|wappen|emblem|globe|satellite|sentinel|nasa|blue marble|administrative|provinces)\b/i;
  async function commons(q,cat){
    const u=`https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${E(q+(cat?' incategory:'+cat:''))}&gsrnamespace=6&gsrlimit=40&prop=imageinfo&iiprop=url|size&iiurlwidth=1280&format=json&origin=*`;
    const j=await (await fetch(u)).json();
    return Object.values(j.query&&j.query.pages||{}).sort((a,b)=>a.index-b.index).filter(p=>{const i=p.imageinfo&&p.imageinfo[0];return i&&i.width>i.height*1.3&&i.width>=1800&&!BAD.test(p.title)&&!OLD.test(p.title.replace(/_/g,' '))&&!/\.(svg|gif|tiff?)$/i.test(p.title)}).map(p=>({t:p.title,u:p.imageinfo[0].thumburl}));
  }
  async function enName(t){try{const j=await (await fetch(`https://fr.wikipedia.org/w/api.php?action=query&titles=${E(t)}&prop=langlinks&lllang=en&redirects=1&format=json&origin=*`)).json();const p=Object.values(j.query.pages)[0];return p.langlinks&&p.langlinks[0]['*']||''}catch(e){return ''}}
  const split=ns=>{const o=[];ns.forEach(n=>String(n||'').split(/\s*[+&,]\s*|\s+et\s+/).map(x=>x.replace(/\s*\(.*?\)/,'').trim()).filter(Boolean).forEach(x=>{if(!o.includes(x))o.push(x)}));return o};
  async function photos(names){names=split(names);
    const key='ph9:'+names.join('|');const c=C.get(key);if(c)return c;
    const kw=[...names];const ens=await Promise.all(names.map(n=>enName(n)));ens.forEach(e=>{if(e)kw.push(e.replace(/\s*\(.*\)/,''))});
    const nk=kw.map(x=>norm(x)).filter(x=>x.length>2);
    const rel=t=>{const n=norm(t.replace(/^File:/,''));return nk.some(k=>n.includes(k))};
    const good=[],other=[];const add=l=>{for(const x of l){if(/\([A-Z][a-z]+ [a-z]+\)/.test(x.t)||[...good,...other].some(y=>y.u===x.u))continue;(rel(x.t)?good:other).push(x)}};
    for(const k of [...new Set(kw)]){if(good.length>=6)break;try{add(await commons('"'+k+'"','Quality_images'))}catch(e){}}
    if(good.length<3)for(const k of [...new Set(kw)]){if(good.length>=4)break;try{add(await commons(k,'Featured_pictures_on_Wikimedia_Commons'))}catch(e){}}
    if(good.length<3)for(const k of [...new Set(kw)]){if(good.length>=4)break;try{add(await commons(k+' landscape',''))}catch(e){}}
    const r=[...good,...(good.length?[]:other)].slice(0,7).map(x=>x.u);if(r.length)C.set(key,r);return r;
  }
  /* photos mythiques : une photo par lieu emblématique */
  const GEN=new Set(['grand','grande','palais','palace','temple','temples','old','town','vieille','ville','plage','beach','lake','lago','lac','mont','mount','parc','park','city','centre','center','port','castle','chateau','museum','musee','market','marche','island','ile','cathedral','cathedrale','church','eglise','tower','tour','bridge','pont','street','rue','square','place','garden','jardin','national','royal','fort','sunset','coucher','soleil','dans','avec','safari','desert','croisiere','cruise','boat','bateau','nuit','night','sentier','trail','rando','hike','cascades','cascade','falls','waterfall','gorges','canyon','plongee','snorkeling','spa','bains','thermes','quartier','district','vue','view','point','grotte','cave','volcan','volcano','valley','vallee','route','road','train','voiture','voitures','americaine','american','classic','soiree','musique','music']);
  const STOP=new Set(['the','and','de','du','des','la','le','les','et','of','at','in','a','au','aux','sur','top','view','tour','visit']);
  async function iconic(queries,ctx){
    const clean=q=>String(q||'').replace(/\b(at the top|tickets?|tour|vlog|night|by night)\b/gi,'').replace(/\s+/g,' ').trim();
    queries=queries.filter(Boolean).map(q=>(Array.isArray(q)?q:[q]).map(clean).filter(Boolean)).filter(x=>x.length).slice(0,6);
    const cw=norm((ctx||[]).join(' ')).split(/[^a-z0-9]+/).filter(w=>w.length>3);
    const key='ic7:'+queries.map(x=>x[0]).join('|');const c=C.get(key);if(c)return c;
    const pick1=async q=>{const words=norm(q).split(/[^a-z0-9]+/).filter(w=>w.length>3&&!STOP.has(w));if(!words.length)return null;
      const dist=words.filter(w=>!GEN.has(w)).length;const ok=t=>{const n=norm(t);const m=words.filter(w=>n.includes(w)).length;return m>=Math.min(2,words.length)&&(dist>=2||cw.some(w=>n.includes(w)))};
      for(const cat of ['Quality_images','']){
        let l=[];try{l=await commons(q,cat)}catch(e){}
        const h=l.find(x=>ok(x.t)&&!/\([A-Z][a-z]+ [a-z]+\)/.test(x.t));if(h)return h.u}
      return null};
    const pick=async alts=>{for(const q of alts){const u=await pick1(q);if(u)return u}return null};
    const r=[...new Set((await Promise.all(queries.map(pick))).filter(Boolean))];if(r.length)C.set(key,r);return r;
  }
  const timers=new Map();
  async function slides(sec,names,queries){
    if(!sec)return;const tok=names.join('|');sec.dataset.ph=tok;
    let box=sec.querySelector('.slides');if(!box){box=document.createElement('div');box.className='slides';box.setAttribute('aria-hidden','true');sec.prepend(box)}
    clearInterval(timers.get(sec));box.innerHTML='';sec.classList.remove('hasph');
    let list=[],started=false,k=0,show=()=>{};
    const icP=(async()=>{try{const q=typeof queries==='function'?await queries():queries;return q&&q.length?await iconic(q,names):[]}catch(e){return []}})();
    const phP=photos(names).catch(()=>[]);
    // la première série prête s'affiche tout de suite ; les photos des lieux emblématiques passent devant dès qu'elles arrivent
    const first=await Promise.race([icP.then(l=>l.length?l:phP),phP.then(l=>l.length?l:icP)]);
    if(sec.dataset.ph!==tok)return;list=first.slice();
    icP.then(ic=>{if(sec.dataset.ph!==tok||!ic.length)return;list=[...ic,...list.filter(u=>!ic.includes(u))];if(!started){started=true;begin();return}k=0;show()});
    phP.then(ph=>{if(sec.dataset.ph!==tok)return;ph.forEach(u=>{if(!list.includes(u))list.push(u)});if(!started&&list.length){started=true;begin()}});
    if(!list.length)return;started=true;
    function begin(){
    const small=u=>u.replace(/\/1280px-/,'/500px-');
    {const i=document.createElement('i');i.className='lo on';i.style.backgroundImage=`url("${small(list[0])}")`;box.appendChild(i);sec.classList.add('hasph')}
    k=0;show=()=>{const url=list[k%list.length];const im=new Image();im.onload=()=>{if(sec.dataset.ph!==tok)return;const i=document.createElement('i');i.style.backgroundImage=`url("${url}")`;i.className=(k%2?'kb2':'kb1');box.appendChild(i);requestAnimationFrame(()=>requestAnimationFrame(()=>i.classList.add('on')));sec.classList.add('hasph');setTimeout(()=>{while(box.children.length>2)box.firstChild.remove()},1700);k++};im.onerror=()=>{list.splice(k%list.length,1);if(list.length)show()};im.src=url};
    show();timers.set(sec,setInterval(()=>{if(list.length>1&&!sec.closest('main').hidden&&!document.hidden)show()},6500));
    }
    begin();
  }
  /* photos sur les cartes de résultats */
  const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);fillCard(e.target)}),{rootMargin:'200px'}):null;
  async function fillCard(el){const n=el.dataset.img;if(!n)return;
    let l=[];try{if(el.dataset.q)l=await iconic([JSON.parse(el.dataset.q)],[n,el.dataset.img2]);if(!l.length)l=await photos([n,el.dataset.img2].filter(Boolean))}catch(e){}
    if(l.length){const u=l[0].replace(/\/1280px-/,'/500px-');const im=new Image();im.onload=()=>{el.style.backgroundImage=`url("${u}")`;el.classList.add('ok')};im.onerror=()=>{el.style.backgroundImage=`url("${l[0]}")`;el.classList.add('ok')};im.src=u;return}
    let w=null;try{w=await LIVE.wiki(n)}catch(e){}
    if(!w||!w.img){const n2=el.dataset.img2;if(n2){try{w=await LIVE.wiki(n2)}catch(e){}}}
    if(w&&w.img){const u=w.img.replace(/\/\d+px-/,'/500px-');const im=new Image();im.onload=()=>{el.style.backgroundImage=`url("${u}")`;el.classList.add('ok')};im.onerror=()=>{el.style.backgroundImage=`url("${w.img}")`;el.classList.add('ok')};im.src=u}}
  function cards(){document.querySelectorAll('#res a.card,#favL a.card').forEach(a=>{if(a.querySelector('.cimg'))return;const h=decodeURIComponent(a.getAttribute('href')||'');let n='',n2='';
    let q='';if(h.startsWith('#d-')){const d=D.find(x=>x.id===h.slice(3));if(d){n=d.n;n2=d.city;q=d.a[0]?JSON.stringify([d.a[0][0].split(/[,:]/)[0],d.a[0][2]]):''}}else if(h.startsWith('#q-')){n=h.slice(3).split('~')[0]}else if(h.startsWith('#c-')){n=cName(h.slice(3).toUpperCase())}
    if(!n)return;const c=document.createElement('div');c.className='cimg';c.dataset.img=n;if(n2)c.dataset.img2=n2;if(q)c.dataset.q=q;a.prepend(c);io?io.observe(c):fillCard(c)})}
  /* photo d'une vignette : l'image de l'article si c'est une vraie photo, sinon une photo du lieu, sinon rien */
  async function thumb(id,img,names,still){const el=$(id);if(!el)return;let u=img||'';
    if(!u){try{const l=await photos(names.filter(Boolean));u=(l[0]||'').replace(/\/1280px-/,'/500px-')}catch(e){}}
    if(!u||!still())return;el.onerror=()=>{el.hidden=true};el.src=u;el.alt=names[0];el.hidden=false}
  return {slides,cards,photos,iconic,thumb};
})();
{const _rd=renderDest;renderDest=function(id){const r=_rd(id);const d=D.find(x=>x.id===id);if(d)LOOK.slides(document.querySelector('#vD .dh'),[d.n,d.city],d.a.map(a=>[a[0].split(/[,:]/)[0],a[2]]));return r}}
{const _rq=renderQuery;renderQuery=async function(q){const p=_rq(q);const n=decodeURIComponent(q).split('~')[0];LOOK.slides(document.querySelector('#vQ .dh'),[n],async()=>{try{const g=await LIVE.geo(n.split('~')[0]);if(!g)return [];const l=await sights(g.lat,g.lon,n);return l.slice(0,6).map(x=>x.n)}catch(e){return []}});return p}}
{const _rt=renderTrip;renderTrip=function(id){const r=_rt(id);const t=trips[id];if(t){const d=t.dest&&D.find(x=>x.id===t.dest);const names=d?[d.n,d.city]:[t.place||t.title];LOOK.slides(document.querySelector('#vT .dh'),names,d?d.a.map(a=>[a[0].split(/[,:]/)[0],a[2]]):null)}return r}}
{const _rc=renderCountry;renderCountry=async function(cc){const p=_rc(cc);LOOK.slides(document.querySelector('#vC .dh'),[cName(cc.toUpperCase())],async()=>{try{const r=await fetch('https://query.wikidata.org/sparql?format=json&query='+E(`SELECT ?l (MAX(?s) AS ?sl) WHERE{?c wdt:P297 "${cc.toUpperCase()}". ?i wdt:P17 ?c; wdt:P1435 wd:Q9259; wikibase:sitelinks ?s. ?i rdfs:label ?l FILTER(lang(?l)="en")} GROUP BY ?l ORDER BY DESC(?sl) LIMIT 6`));const j=await r.json();return j.results.bindings.map(b=>b.l.value)}catch(e){return []}});return p}}
{const _rr=renderResults;renderResults=function(){_rr();LOOK.cards();
  const b=typeof holBadge==='function'?holBadge(S.dep,S.ret):'';if($('rs'))$('rs').querySelectorAll('.bd').forEach(x=>x.remove());if($('holNote'))$('holNote').innerHTML=b}}
new MutationObserver(()=>LOOK.cards()).observe(document.body,{childList:true,subtree:true});
/* note vacances scolaires dans la barre de dates des fiches (au lieu des badges) */
{const _mb=mountBar;mountBar=function(id){_mb(id);const el=$(id);if(!el)return;const b=typeof holBadge==='function'?holBadge(S.dep,S.ret):'';if(b)el.insertAdjacentHTML('beforeend',`<div class="holn">${b}</div>`)}}
{const clean=()=>['dB','qB'].forEach(i=>{const e=$(i);if(e)e.querySelectorAll('.bd').forEach(x=>{if(/Vacances|vacances/.test(x.textContent))x.remove()})});
 new MutationObserver(clean).observe(document.body,{childList:true,subtree:true})}
/* bouton Réinitialiser */
$('reset')&&$('reset').addEventListener('click',()=>{
  const dep=addDays(todayStr(),14+((6-new Date().getDay()+7)%7));
  Object.assign(S,{dep,ret:addDays(dep,7),pax:2,bud:2000,budIn:2000,budMode:'total',noBud:false,food:'std',tags:[],tr:'avion',direct:false,off:false,cheap:false,sort:'price'});store.set('search',S);
  ['direct','off','cheap'].forEach(i=>{if($(i))$(i).checked=false});if($('sort'))$('sort').value='price';
  syncForm();document.querySelectorAll('#tags .chip').forEach(c=>c.setAttribute('aria-pressed','false'));const av=document.querySelector('#trm [data-t=avion]');if(av)av.click();
  $('sf').dispatchEvent(new Event('change'));renderResults();
});

/* bouton road trip sur chaque fiche */
function rtBtn(id,cc){const el=$(id);if(!el||!cc)return;el.querySelectorAll('.rtb').forEach(x=>x.remove());if(['MC','AD','SM','VA','MT','SG','MV','BH','LI'].includes(cc))return;el.insertAdjacentHTML('beforeend',`<a class="btn sm rtb" href="#c-${cc.toLowerCase()}~rt">🚗 Road trip en ${esc(cName(cc))}</a>`)}
{const _rd2=renderDest;renderDest=function(id){const r=_rd2(id);const d=D.find(x=>x.id===id);if(d)setTimeout(()=>rtBtn('dFav',d.cc),0);return r}}
{const _rq2=renderQuery;renderQuery=async function(q){const r=await _rq2(q);if(curQ&&curQ.cc)rtBtn('qFav',curQ.cc);return r}}
