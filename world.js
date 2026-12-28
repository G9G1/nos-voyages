/* Recherche mondiale : suggestions (pays, fiches, villes), page pays et road trip */
let COUNTRIES=[];
fetch('countries.json?v=1798019434').then(r=>r.json()).then(j=>{COUNTRIES=j}).catch(()=>{});
const cName=cc=>{const c=COUNTRIES.find(x=>x[0]===cc);return c?c[1]:cc};

/* ---------- suggestions sous la barre de recherche ---------- */
(function(){
  const inp=$('q'),box=document.createElement('div');box.className='sug';box.id='sug';box.hidden=true;inp.parentNode.appendChild(box);
  inp.removeAttribute('list');
  let items=[],sel=-1,timer=null,seq=0;
  const show=()=>{const vv=inp.value.trim();box.hidden=document.activeElement!==inp||(!items.length&&vv.length<3);box.innerHTML=(items.length?'':`<p class="sugn">Recherche en cours… Tapez au moins le début du nom, même approximatif.</p>`)+items.map((x,i)=>`<button type="button" role="option" data-i="${i}" class="${i===sel?'on':''}"><b>${esc(x.label)}</b><small>${esc(x.sub)}</small></button>`).join('')};
  /* un choix est fait : on oublie la liste et les recherches encore en route, sinon elle se rouvre toute seule */
  const reset=()=>{seq++;clearTimeout(timer);items=[];sel=-1;box.hidden=true;box.innerHTML=''};
  const go=x=>{reset();inp.value='';inp.blur();location.hash=x.href};
  addEventListener('hashchange',reset);
  async function update(){
    const v=inp.value.trim(),nv=norm(v);const my=++seq;
    if(nv.length<2){items=[];show();return}
    const cs=COUNTRIES.filter(c=>norm(c[1]).startsWith(nv)||norm(c[2]).startsWith(nv)).slice(0,4).map(c=>({label:c[1],sub:'Pays · toutes les destinations et road trip',href:'#c-'+c[0]}));
    const ds=D.filter(d=>norm(d.n).includes(nv)||norm(d.c).includes(nv)||norm(d.city).includes(nv)).slice(0,4).map(d=>({label:d.n,sub:'Fiche complète · '+d.c,href:'#d-'+d.id}));
    const base=()=>{const nat=natureLocal(v),typ=NATQ.test(nv);items=typ?[...cs,...nat,...ds]:[...cs,...ds,...nat]};base();sel=items.length?0:-1;show();
    natAll().then(()=>{if(my!==seq)return;const n0=items;base();const s=new Set(items.map(x=>norm(x.label)));items=[...items,...n0.filter(x=>!s.has(norm(x.label)))].slice(0,14);if(sel<0&&items.length)sel=0;show()});
    clearTimeout(timer);timer=setTimeout(async()=>{
      if(nv.length>=4)natureOnline(v).then(L=>{if(my!==seq||!L.length)return;const s=new Set(items.map(x=>norm(x.label)));items=[...items,...L.filter(x=>!s.has(norm(x.label)))].slice(0,16);if(sel<0)sel=0;show()}).catch(()=>{});
      try{const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${E(v)}&count=6&language=fr&format=json`);const j=await r.json();if(my!==seq)return;
        const cities=(j.results||[]).filter(g=>norm(g.name)!==norm(g.country||'')).filter(g=>(g.population||0)>3000||/^PPLA|PPLC/.test(g.feature_code||'')).slice(0,5).map(g=>({label:g.name,sub:'Ville · '+[g.admin1,g.country].filter(Boolean).join(', '),href:'#q-'+E(g.name)+'~'+(g.country_code||'').toUpperCase()}));
        const seen=new Set(items.map(x=>norm(x.label)));items=[...items,...cities.filter(c=>!seen.has(norm(c.label))||c.sub)];if(sel<0&&items.length)sel=0;show()}catch(e){}
    },250);
  }
  inp.addEventListener('input',update);
  inp.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'){sel=Math.min(items.length-1,sel+1);show();e.preventDefault()}
    else if(e.key==='ArrowUp'){sel=Math.max(0,sel-1);show();e.preventDefault()}
    else if(e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();if(items[sel])go(items[sel]);else if(inp.value.trim())go({href:'#q-'+E(inp.value.trim())})}
    else if(e.key==='Escape'){box.hidden=true}
  },true);
  box.addEventListener('mousedown',e=>{const b=e.target.closest('button');if(b){e.preventDefault();go(items[+b.dataset.i])}});
  inp.addEventListener('blur',()=>setTimeout(()=>{box.hidden=true},150));
  inp.addEventListener('focus',()=>{natAll();if(items.length)box.hidden=false});
})();


/* ---------- page pays : destinations (pays + régions Wikivoyage) ---------- */
async function wvText(lang,title){
  const key='wvc:'+lang+':'+title;try{const v=JSON.parse(localStorage.getItem(key));if(v&&Date.now()-v.t<7*864e5)return v.d}catch(e){}
  const r=await fetch(`https://${lang}.wikivoyage.org/w/api.php?action=parse&page=${E(title)}&prop=wikitext&redirects=1&format=json&origin=*`);const j=await r.json();
  const wt=j.parse&&j.parse.wikitext&&j.parse.wikitext['*']||'';try{localStorage.setItem(key,JSON.stringify({t:Date.now(),d:wt}))}catch(e){}return wt;
}
function parseList(wt,heads){
  const out=[];
  for(const h of heads){
    const m=wt.match(new RegExp('==\\s*'+h+'\\s*==([\\s\\S]*?)(\\n==[^=]|$)','i'));if(!m)continue;
    for(const line of m[1].split('\n')){
      if(!/^\s*[*#]/.test(line))continue;
      let name='';const n1=line.match(/(?:nom|name)\s*=\s*\[{0,2}([^|\]}\n]+)/i),n2=line.match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/);
      if(n1)name=n1[1];else if(n2)name=n2[2]||n2[1];
      name=name.replace(/\s*\(.*?\)\s*/g,' ').trim();if(!name||name.length>45||/:/.test(name)||/^[a-zàâéè]/.test(name))continue;
      let desc='';const dm=line.match(/(?:description|content)\s*=\s*([^|}]+)/i);desc=(dm?dm[1]:(line.split(/\}\}|\]\]/).slice(-1)[0]||'')).replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g,'$1').replace(/'{2,}|\{\{[^}]*\}\}/g,'').replace(/^[\s—–\-:,.]+/,'').trim();
      out.push({name,desc:desc.slice(0,200),kind:/autre|other/i.test(h)?'site':'ville'});
    }
  }
  return out;
}
function regionsOf(wt){const r=[];for(const m of (wt||'').matchAll(/region\d+name\s*=\s*\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/gi)){const t=m[1].trim();if(!r.some(x=>x.t===t))r.push({t,l:(m[2]||m[1]).replace(/\s*\(.*?\)/,'').trim()})}return r}
async function countryPlaces(cc){
  const c=COUNTRIES.find(x=>x[0]===cc);if(!c)return [];
  const out=[];const add=(arr,region)=>{for(const p of arr){const k=norm(p.name);const ex=out.find(x=>norm(x.name)===k);if(ex){if(!ex.region&&region)ex.region=region;if(!ex.desc&&p.desc)ex.desc=p.desc}else out.push(Object.assign(p,{region}))}};
  let en='';
  await Promise.all([
    wvText('fr',c[1]).then(wt=>add(parseList(wt,['Villes','Autres destinations']),'')).catch(()=>{}),
    wvText('en',c[2]).then(wt=>{en=wt}).catch(()=>{})]);
  add(parseList(en,['Cities','Other destinations']),'');
  const regs=regionsOf(en);
  const res=await Promise.all(regs.slice(0,18).map(r=>wvText('en',r.t).then(wt=>({r,wt})).catch(()=>({r,wt:''}))));
  const sub={};
  for(const {r,wt} of res){add(parseList(wt,['Cities','Other destinations']),r.l);sub[r.l]=regionsOf(wt).filter(x=>!regs.some(y=>y.t===x.t)).slice(0,12)}
  out.sub=sub;out.add=add;
  if(regs.length<=8){const all=Object.entries(sub).flatMap(([l,a])=>a.map(x=>[l,x])).slice(0,30);
    await Promise.all(all.map(([l,x])=>wvText('en',x.t).then(wt=>add(parseList(wt,['Cities','Other destinations']),l)).catch(()=>{})));out.done=new Set(Object.keys(sub))}
  return out;
}

let curC=null;
const KIND={fiche:'Fiche complète',ville:'Ville',site:'Site, nature ou excursion',cm:'Club Med'};
async function renderCountry(cc){
  const wantRT=/~rt$/i.test(cc);cc=cc.replace(/~rt$/i,'').toUpperCase();const name=cName(cc);
  const same=curC&&curC.cc===cc;
  if(!same)curC={cc,name,places:[],picked:[],mode:'list',filter:'',region:'',kind:'',all:false,mt:'car'};
  if(wantRT)curC.mode='rt';
  $('cN').textContent=name;mountBar('cBar');renderMode();
  if(same&&curC.places.length){renderPlaces();rtPanel();return}
  $('cT').textContent='Recherche des destinations…';$('cImg').hidden=true;$('cG').innerHTML='<p class="mut">Chargement de toutes les villes et sites, région par région…</p>';$('cRT').innerHTML='';$('cRes').innerHTML='';
  LIVE.wiki(name).then(w=>{if(!w||curC.cc!==cc)return;$('cT').textContent=w.text.length>380?w.text.slice(0,380).replace(/\s\S*$/,'')+'…':w.text;LOOK.thumb('cImg',w.img,[name],()=>curC.cc===cc)});
  const mine=D.filter(d=>d.cc===cc);const cms=CLUBMED.filter(r=>r.cc===cc);
  const places=await countryPlaces(cc);if(!curC||curC.cc!==cc)return;
  curC.sub=places.sub||{};curC.done=places.done||new Set();
  curC.places=[...mine.map(d=>({name:d.n,desc:d.tag,kind:'fiche',id:d.id,city:d.city,region:''})),
    ...cms.map(r=>({name:'Club Med '+r.n,kind:'cm',cm:r,region:'',g:{lat:r.lat,lon:r.lon}})),
    ...places.filter(p=>!mine.some(d=>norm(d.n)===norm(p.name)))];
  if(!$('cT').textContent||$('cT').textContent.startsWith('Recherche'))$('cT').textContent='';
  const regs=[...new Set(curC.places.map(p=>p.region).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr'));
  $('cReg').innerHTML='<option value="">Toutes les régions</option>'+regs.map(r=>`<option>${esc(r)}</option>`).join('');$('cReg').hidden=!regs.length;
  $('cCM').hidden=!cms.length;$('cCMl').innerHTML=cms.map(r=>`<div class="cmr"><span></span><span><b>Club Med ${esc(r.n)}</b><small>${r.ski?'Ski':'Soleil'} · ≈ ${r.pp} € par personne et par nuit, tout compris</small></span><a class="btn sm" href="${esc(r.url)}" target="_blank" rel="noopener">clubmed.fr</a></div>`).join('')+'<p class="pn" style="margin-top:8px">Pour mélanger Club Med et visites : en road trip, cochez le village comme une étape et choisissez son nombre de nuits. Sur une fiche ville, utilisez l\'onglet « Club Med » de « Réserver ».</p>';
  renderPlaces();rtPanel();
}
function renderMode(){
  const rt=curC.mode==='rt';
  $('cMode').querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',b.dataset.m===curC.mode));
  $('cRTbox').hidden=!rt;$('cLH').textContent=rt?'Choisissez vos étapes':'Toutes les destinations';
  $('cLS').textContent=rt?'Cochez les villes, sites ou Club Med à enchaîner. Le parcours se construit en haut.':'Ouvrez une destination pour ses activités, sa météo, ses restos et les réservations.';
  if(!rt)$('cRes').innerHTML='';
}
const pkey=p=>norm(p.name);
function renderPlaces(){
  const f=norm(curC.filter);const rt=curC.mode==='rt';
  const kinds=[['','Tout'],['ville','Villes'],['site','Sites et nature'],['fiche','Fiches complètes'],['cm','Club Med']].filter(([k])=>!k||curC.places.some(p=>p.kind===k));
  $('cK').innerHTML=kinds.map(([k,l])=>`<button type="button" data-k="${k}" aria-selected="${curC.kind===k}">${l} <small>${k?curC.places.filter(p=>p.kind===k).length:curC.places.length}</small></button>`).join('');
  let list=curC.places.filter(p=>(!curC.kind||p.kind===curC.kind)&&(!curC.region||p.region===curC.region)&&(!f||norm(p.name).includes(f)||norm(p.desc||'').includes(f)));
  const total=list.length;if(!curC.all&&!f)list=list.slice(0,45);
  const exact=f&&curC.places.some(p=>norm(p.name)===f);
  let h=f&&!exact?`<button type="button" class="pc add" id="cAddBtn"><span class="pl">+</span><span><b>Ajouter « ${esc(curC.filter)} »</b><small>Chercher cette ville dans ${esc(curC.name)}</small></span></button>`:'';
  h+=list.map(p=>{const i=curC.places.indexOf(p);const sub=`${KIND[p.kind]}${p.kind==='fiche'&&p.city?' · base : '+esc(p.city):''}${p.region?' · '+esc(p.region):''}`;const on=curC.picked.includes(pkey(p));
    return rt?`<label class="pc${on?' on':''}" title="${esc(p.desc||'')}"><input type="checkbox" data-i="${i}" ${on?'checked':''} aria-label="Ajouter ${esc(p.name)} au road trip"><span><b>${esc(p.name)}</b><small>${sub}</small></span></label>`
      :`<a class="pc" href="${p.kind==='fiche'?'#d-'+p.id:p.kind==='cm'?esc(p.cm.url):'#q-'+E(p.name)+'~'+curC.cc}"${p.kind==='cm'?' target="_blank" rel="noopener"':''} title="${esc(p.desc||'')}"><span class="pl">${p.kind==='fiche'?'★':p.kind==='cm'?'☀':p.kind==='site'?'▲':'●'}</span><span><b>${esc(p.name)}</b><small>${sub}</small></span><span class="go">›</span></a>`}).join('');
  $('cG').innerHTML=h||`<div class="empty">Aucune destination trouvée. Tapez une ville dans le champ au-dessus pour l'ajouter.</div>`;
  $('cMore').innerHTML=!curC.all&&!f&&total>45?`<button class="btn" id="cAll" style="margin-top:12px;width:100%">Afficher les ${total} destinations</button>`:'';
}
async function addPlace(){
  const v=curC.filter.trim();if(!v)return;const g=await LIVE.geo(v,curC.cc).catch(()=>null);
  if(!g){$('cG').insertAdjacentHTML('afterbegin',`<div class="warn">« ${esc(v)} » introuvable dans ${esc(curC.name)}.</div>`);return}
  let p=curC.places.find(x=>norm(x.name)===norm(g.name));if(!p){p={name:g.name,kind:'ville',region:g.region,g:{lat:g.lat,lon:g.lon},desc:''};curC.places.unshift(p)}
  if(curC.mode==='rt'){if(!curC.picked.includes(pkey(p)))curC.picked.push(pkey(p));curC.filter='';$('cF').value='';renderPlaces();rtPanel()}
  else location.hash='#q-'+E(g.name)+'~'+curC.cc;
}
(function(){
  $('cMode').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!curC)return;curC.mode=b.dataset.m;renderMode();renderPlaces();rtPanel()});
  $('cF').addEventListener('input',e=>{curC.filter=e.target.value;renderPlaces()});
  $('cF').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const f=norm(curC.filter);const m=curC.places.filter(p=>norm(p.name).includes(f));if(m.length===1&&curC.mode==='list'){const a=$('cG').querySelector('a.pc');if(a)a.click()}else if(!m.some(p=>norm(p.name)===f))addPlace()}});
  $('cReg').addEventListener('change',async e=>{const r=curC.region=e.target.value;renderPlaces();
    if(r&&!curC.done.has(r)&&(curC.sub[r]||[]).length){curC.done.add(r);$('cMore').innerHTML='<p class="mut">Chargement des autres villes de la région…</p>';
      const before=curC.places.length;const ex=new Set(curC.places.map(p=>norm(p.name)));
      await Promise.all(curC.sub[r].map(x=>wvText('en',x.t).then(wt=>{for(const p of parseList(wt,['Cities','Other destinations']))if(!ex.has(norm(p.name))){ex.add(norm(p.name));curC.places.push(Object.assign(p,{region:r}))}}).catch(()=>{})));
      if(curC.region===r){renderPlaces();if(curC.places.length>before)$('cK').insertAdjacentHTML('afterend','')}}});
  $('cK').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;curC.kind=b.dataset.k;renderPlaces()});
  $('cG').addEventListener('click',e=>{if(e.target.closest('#cAddBtn'))addPlace()});
  $('cG').addEventListener('change',e=>{const i=e.target.dataset.i;if(i===undefined)return;const k=pkey(curC.places[+i]);curC.picked=e.target.checked?[...curC.picked,k]:curC.picked.filter(x=>x!==k);e.target.closest('.pc').classList.toggle('on',e.target.checked);rtPanel()});
  $('cMore').addEventListener('click',e=>{if(e.target.id==='cAll'){curC.all=true;renderPlaces()}});
})();

/* ---------- road trip ---------- */
const MODES=[['car','Voiture de location','Vol aller-retour, voiture sur place'],['vanrent','Van loué sur place','Vol, puis van ou camping-car, nuits sur des aires'],['ownvan','Mon propre van','Départ de chez vous, route et aires de nuit']];
function rtPanel(){
  if(!curC||curC.mode!=='rt')return;
  const picked=curC.picked.map(k=>curC.places.find(p=>pkey(p)===k)).filter(Boolean);
  const n=Math.max(1,days(S.dep,S.ret));const modes=MODES.filter(m=>m[0]!=='ownvan'||ROAD.includes(curC.cc));if(!modes.some(m=>m[0]===curC.mt))curC.mt='car';
  curC.nights=curC.nights||{};
  const base=Math.max(1,Math.floor(n/Math.max(1,picked.length))),extra=n-base*picked.length;
  $('cRT').innerHTML=`<div class="fl" style="margin-bottom:4px">Comment voyager ?</div><div class="mt">${modes.map(([k,t,d])=>`<label class="mto${curC.mt===k?' on':''}"><input type="radio" name="mt" value="${k}" ${curC.mt===k?'checked':''}><b>${t}</b><small>${d}</small></label>`).join('')}</div>
  ${picked.length?`<div class="rtl">${picked.map((p,i)=>`<div class="rti"><span class="sn">${i+1}</span><b>${esc(p.name)}</b><label>Nuits <input type="number" min="1" max="60" value="${curC.nights[pkey(p)]||base+(i<extra?1:0)}" data-n="${esc(pkey(p))}"></label><button type="button" class="x" data-rm="${esc(pkey(p))}" aria-label="Retirer ${esc(p.name)}">×</button></div>`).join('')}</div>
  <label class="tog" style="margin:10px 0"><input type="checkbox" id="rtOpt" ${curC.opt===false?'':'checked'}> Optimiser l'ordre des étapes (le trajet le plus court)</label>
  <button class="btn pri" id="rtGo" ${picked.length<2?'disabled':''} style="width:100%">Construire le road trip</button>${picked.length<2?'<p class="pn" style="margin-top:6px">Choisissez au moins 2 étapes dans la liste ci-dessous.</p>':''}`
  :`<p class="pn" style="margin-top:12px">Cochez vos étapes dans la liste ci-dessous (villes, sites, Club Med), ou laissez-nous proposer un parcours. Vos dates : ${fmt(S.dep)} → ${fmt(S.ret)}, ${n} nuits.</p>`}
  <button type="button" class="btn" id="rtSug" style="width:100%;margin-top:8px" ${curC.places.length?'':'disabled'}>✨ ${picked.length?'Remplacer par un itinéraire conseillé':'Proposer un itinéraire conseillé'} (${Math.min(8,Math.max(2,Math.round(n/2.5)))} étapes)</button>`;
  $('cRT').onchange=e=>{if(e.target.name==='mt'){curC.mt=e.target.value;rtPanel()}else if(e.target.dataset.n){curC.nights[e.target.dataset.n]=Math.max(1,+e.target.value||1)}else if(e.target.id==='rtOpt')curC.opt=e.target.checked};
  $('cRT').onclick=e=>{const r=e.target.closest('[data-rm]');if(r){curC.picked=curC.picked.filter(x=>x!==r.dataset.rm);renderPlaces();rtPanel();return}
    if(e.target.id==='rtSug'){suggestRT();return}
    if(e.target.id==='rtGo'){$('cRT').querySelectorAll('[data-n]').forEach(x=>curC.nights[x.dataset.n]=Math.max(1,+x.value||1));buildRT(picked,picked.map(p=>curC.nights[pkey(p)]),$('rtOpt').checked,curC.mt)}};
}
/* itinéraire conseillé : les incontournables du pays (fiches, puis grandes villes et sites mis en avant par Wikivoyage), répartis selon la durée */
async function suggestRT(){
  const n=Math.max(1,days(S.dep,S.ret));const k=Math.min(8,Math.max(2,Math.round(n/2.5)));
  const JUNK=/patrimoine|liste|list of|world heritage|unesco|région|region|province|district|costa |côte |coast|archipel|archipelago|\bîles?\b|\bisland|islands|madère|madeira|açores|azores|canaries|canary|baléares|balearic/i;
  const P=curC.places.filter(p=>p.kind!=='cm'&&p.kind!=='fiche'&&!JUNK.test(p.name)&&!/\b(île|island|archipel)\b/i.test(p.desc||''));
  let cand=[...P.filter(p=>!p.region),...P.filter(p=>p.region)].slice(0,18);
  const b=$('rtSug');if(b){b.disabled=true;b.textContent='Recherche du meilleur parcours…'}
  await Promise.all(cand.map(async p=>{if(!p.g){const r=await LIVE.geo(p.name,curC.cc).catch(()=>null);if(r&&(!r.cc||r.cc===curC.cc))p.g={lat:r.lat,lon:r.lon}}}));
  cand=cand.filter(p=>p.g);
  if(cand.length>2){const med=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
    const c={lat:med(cand.map(p=>p.g.lat)),lon:med(cand.map(p=>p.g.lon))};const d=cand.map(p=>kmBetween(c.lat,c.lon,p.g.lat,p.g.lon));const md=med(d);
    cand=cand.filter((p,i)=>d[i]<=Math.max(700,md*2.5))}
  // parcours faisable en voiture : on reste autour de la première grande étape
  if(cand.length){const seed=cand.find(p=>p.kind!=='site')||cand[0];const R=Math.max(400,150*n);const near=cand.filter(p=>kmBetween(seed.g.lat,seed.g.lon,p.g.lat,p.g.lon)<=R);if(near.length>=Math.min(k,cand.length))cand=near}
  const cities=cand.filter(p=>p.kind!=='site'),sites=cand.filter(p=>p.kind==='site');
  const pick=[];let i=0,j=0,guard=0;while(pick.length<k&&(i<cities.length||j<sites.length)&&guard++<100){const wantSite=pick.length%2===1&&j<sites.length;if(wantSite||i>=cities.length)pick.push(sites[j++]);else pick.push(cities[i++])}
  curC.picked=pick.map(pkey);curC.nights={};curC.opt=true;renderPlaces();rtPanel();
  if(window.toast)toast(pick.length?`${pick.length} étapes proposées : ajustez les nuits ou cochez d'autres lieux, puis construisez le road trip.`:'Pas assez de lieux trouvés : cochez vos étapes dans la liste.');
}
const hav=(a,b)=>kmBetween(a.lat,a.lon,b.lat,b.lon);
const hm=h=>h<1?Math.round(h*60)+' min':Math.floor(h)+' h '+String(Math.round(h%1*60)).padStart(2,'0');
let curRT=null;
async function buildRT(picked,nights,opt,mode){
  $('cRes').innerHTML='<div class="box"><p class="mut">Calcul du parcours…</p></div>';
  const cc=curC.cc;
  let stops=await Promise.all(picked.map(async(p,i)=>{let g=p.g;if(!g){const r=await LIVE.geo(p.city||p.name,cc).catch(()=>null);g=r&&{lat:r.lat,lon:r.lon}}return {p,n:nights[i]||1,g}}));
  const miss=stops.filter(s=>!s.g).map(s=>s.p.name);stops=stops.filter(s=>s.g);
  if(stops.length<2){$('cRes').innerHTML='<div class="warn">Impossible de localiser assez d\'étapes. Essayez d\'autres villes.</div>';return}
  let home=null,back=null;
  if(mode==='ownvan'){if(!S.home){$('cRes').innerHTML='<div class="warn">Avec votre propre van, il faut votre ville de départ. <button type="button" class="btn sm pri" data-loc>📍 Me localiser</button> ou tapez-la dans la recherche de l\'accueil.</div>';return}
    const b=S.backSet?await LIVE.geo(S.back).catch(()=>null):null;home={name:S.from,lat:S.home.lat,lon:S.home.lon};back={name:S.back||home.name,lat:b?b.lat:home.lat,lon:b?b.lon:home.lon}}
  if(opt){const start=home||stops[0].g;const o=[];let last=start;const rest=[...stops];if(!home){o.push(rest.shift());last=o[0].g}
    while(rest.length){let bi=0,bd=1e9;rest.forEach((s,i)=>{const dd=hav(last,s.g);if(dd<bd){bd=dd;bi=i}});const nx=rest.splice(bi,1)[0];o.push(nx);last=nx.g}stops=o}
  const pax=S.pax,rooms=Math.ceil(pax/2),m=pd(S.dep).getMonth()+1,peak=isHol(S.dep,S.ret),van=mode!=='car',CI=costIdx(cc);
  const ap=s=>nearAirport(s.g.lat,s.g.lon);
  let date=S.dep,rows=[],tot=0;const legs=[];
  const lux=airPos(S.air)||origin(S);
  const totalN=stops.reduce((s,x)=>s+x.n,0),end=addDays(S.dep,totalN);
  if(mode!=='ownvan'){const dIn=hav(lux,stops[0].g),dOut=hav(lux,stops[stops.length-1].g);const intl=Math.round((Math.min(1400,70+dIn*0.085)+Math.min(1400,70+dOut*0.085))/2*(peak?1.3:1))*pax;tot+=intl;
    const a0=ap(stops[0]),a1=ap(stops[stops.length-1]);
    rows.push({ic:'✈',t:`Vol ${airName(S.air)} → ${stops[0].p.name}${a0?' ('+a0.iata+')':''}`,s:`Aller le ${fmt(S.dep)}, retour depuis ${stops[stops.length-1].p.name}${a1?' ('+a1.iata+')':''} le ${fmt(end)}`,v:intl});
    legs.push({type:'fly',from:S.air,to:a0?a0.iata:stops[0].p.name,back:a1?a1.iata:stops[stops.length-1].p.name,dep:S.dep,ret:end})}
  else{const d0=hav(home,stops[0].g)*1.25;const c0=Math.round(d0*0.18);tot+=c0;rows.push({ic:'🚐',t:`Route ${home.name} → ${stops[0].p.name}`,s:`Environ ${Math.round(d0)} km · ${hm(d0/75)}${d0>800?' · prévoir une nuit en route':''}`,v:c0});legs.push({type:'drive',from:home.name,to:stops[0].p.name})}
  let drive=0,cFirst=-1,cLast=-1;
  stops.forEach((s,i)=>{
    const out=addDays(date,s.n),hn=Math.round(115*(peak?1.3:1));
    let lodge,loc,how;
    if(s.p.kind==='cm'){lodge=s.n*pax*s.p.cm.pp;loc=0;how='Tout compris'}
    else if(van){lodge=Math.round(s.n*25*CI[0]);loc=dayCost(Math.round(40*CI[1]),cc,S).sum*pax*s.n;how='Nuits en van sur aires ou campings'}
    else{const h2=Math.round(hn*CI[0]);lodge=Math.min(rooms*s.n*h2,Math.round(s.n*h2*.65*(1+.35*(rooms-1))));loc=dayCost(Math.round(55*CI[1]),cc,S).sum*pax*s.n;how='Hôtel 4★ ou Airbnb, repas et activités'}
    tot+=lodge+loc;s.dep=date;s.ret=out;
    rows.push({stop:i+1,t:s.p.name,s:`${fmt(date)} → ${fmt(out)} · ${s.n} nuit${s.n>1?'s':''} · ${how}`,v:lodge+loc,d1:date,d2:out,href:s.p.kind==='fiche'?'#d-'+s.p.id:s.p.kind==='cm'?'':'#q-'+E(s.p.name)+'~'+cc});
    if(i<stops.length-1){
      const nx=stops[i+1],dk=hav(s.g,nx.g)*1.25,fly=!van&&dk>550||van&&mode==='vanrent'&&dk>1500;
      if(fly){const f=Math.round(90+dk*0.05)*pax;tot+=f;rows.push({ic:'✈',t:`Vol intérieur ${s.p.name} → ${nx.p.name}`,s:`Environ ${Math.round(dk)} km · le ${fmt(out)}`,v:f});legs.push({type:'fly1',from:s.p.name,to:nx.p.name,dep:out})}
      else{drive++;if(cFirst<0)cFirst=i;cLast=i+1;const fuel=mode==='ownvan'?Math.round(dk*0.18):0;tot+=fuel;rows.push({ic:van?'🚐':'🚗',t:`Route ${s.p.name} → ${nx.p.name}`,s:`Environ ${Math.round(dk)} km · ${hm(dk/(van?65:70))} · le ${fmt(out)}${dk>700?' · longue étape, prévoir une pause':''}`,v:fuel||null});legs.push({type:'drive',from:s.p.name,to:nx.p.name})}
    }
    date=out;
  });
  if(mode==='ownvan'){const l=stops[stops.length-1];const d1=hav(l.g,back)*1.25;const c1=Math.round(d1*0.18);tot+=c1;rows.push({ic:'🚐',t:`Retour ${l.p.name} → ${back.name}`,s:`Environ ${Math.round(d1)} km · ${hm(d1/75)} · le ${fmt(end)}`,v:c1});legs.push({type:'drive',from:l.p.name,to:back.name})}
  let rent=null;
  if(mode==='car'&&drive){const cd=Math.max(1,stops.slice(cFirst,cLast+1).reduce((s,x)=>s+x.n,0)-(cLast<stops.length-1?stops[cLast].n:0));const car=40*cd*Math.ceil(pax/5);tot+=car;rent={kind:'car',days:cd,from:stops[cFirst].p.name,to:stops[cLast].p.name};rows.push({ic:'🔑',t:`Voiture de location, ${cd} jours`,s:`Prise à ${stops[cFirst].p.name}${cFirst!==cLast?', rendue à '+stops[cLast].p.name:''}`,v:car})}
  if(mode==='vanrent'){const vd=totalN;const v=110*vd*Math.ceil(pax/4);tot+=v;rent={kind:'van',days:vd,from:stops[0].p.name,to:stops[stops.length-1].p.name};rows.push({ic:'🔑',t:`Van de location, ${vd} jours`,s:`Prise à ${stops[0].p.name}, rendu à ${stops[stops.length-1].p.name} (sinon revenir au point de départ)`,v})}
  const way=[...(home?[home.name]:[]),...stops.map(s=>s.p.name+', '+curC.name),...(back?[back.name]:[])];
  const gm=`https://www.google.com/maps/dir/?api=1&origin=${E(way[0])}&destination=${E(way[way.length-1])}&waypoints=${E(way.slice(1,-1).slice(0,9).join('|'))}&travelmode=driving`;
  curRT={name:(mode==='car'?'Road trip ':'Road trip en van ')+curC.name,mode,cc,stops,end,tot,legs,rent,gm,home,back};
  $('cRes').innerHTML=`<div class="box"><h2>Votre parcours : ${stops.length} étapes, ${totalN} nuits</h2>
  ${miss.length?`<div class="warn">Étapes non localisées, retirées : ${esc(miss.join(', '))}</div>`:''}
  ${end!==S.ret?`<p class="pn">Avec ces nuits, le retour tombe le ${fmt(end)} (au lieu du ${fmt(S.ret)}).</p>`:''}
  <div id="rtMap" class="rtmap"></div><div class="rt">${rows.map(r=>`<div class="${r.stop?'stop':'leg'}">${r.stop?`<div class="sn">${r.stop}</div>`:`<span class="lt">${r.ic}</span>`}<div><b>${esc(r.t)}</b><small>${esc(r.s)}</small>${r.stop?`<div class="rth" data-hl="${r.stop-1}"></div>`:''}${r.href?`<a class="rtq" href="${r.href}" data-step="${r.d1}|${r.d2}">Programme à ${esc(r.t)} →</a>`:''}</div><div class="v">${r.v?'≈ '+eur(r.v):'—'}</div></div>`).join('')}</div>
  <div class="tot"><span>Total <span class="estb">estimation</span></span><span>≈ ${eur(tot)}</span></div>
  <p class="pn" style="margin:8px 0 12px">Estimation pour ${pax} voyageur${pax>1?'s':''}, jamais exacte à l'euro près.${budTxt(tot)} ${A(gm,'Voir tout le trajet sur Google Maps')}</p>
  <button class="btn pri" id="rtSave" style="width:100%">Choisir ce road trip</button>
  <p class="pn" style="margin-top:8px">Les liens pour réserver chaque étape (vols, hôtels, ${van?'van, aires de nuit, ':'voiture, '}activités) sont dans la fiche du road trip, dans « Mes voyages ».</p></div>`;
  $('cRes').scrollIntoView({behavior:'smooth'});enrichRT(stops,mode);
  $('rtSave').onclick=()=>{if(fb&&!user){$('login').hidden=false;return}const R=curRT;
    const items=[];R.legs.filter(l=>l.type!=='drive').forEach(l=>items.push(l.type==='fly'?`Vol ${l.from} → ${l.to} / retour depuis ${l.back}`:`Vol ${l.from} → ${l.to} · ${fmt(l.dep)}`));
    R.stops.forEach(s=>items.push((s.p.kind==='cm'?'':van?'Aire ou camping · ':'Hôtel · ')+s.p.name+' · '+fmt(s.dep)+' → '+fmt(s.ret)));if(R.rent)items.push((R.rent.kind==='van'?'Van ':'Voiture ')+R.rent.from+' → '+R.rent.to);
    const t={id:uid(),status:'choisi',title:R.name,dest:'',place:R.stops[0].p.name,cc:R.cc,dep:S.dep,ret:R.end,pax:S.pax,bud:Math.round(R.tot),
      items:items.map(n=>({id:uid(),type:/^Vol/.test(n)?'Vol':/^(Voiture|Van)/.test(n)?'Voiture':'Hôtel',name:n,price:'',due:'',paid:false,ref:''})),
      acts:R.stops.map(s=>({t:'Découvrir '+s.p.name,on:true})),notes:'',updated:Date.now(),
      rt:{mode:R.mode,gm:R.gm,rent:R.rent,legs:R.legs,from:R.home&&R.home.name,stops:R.stops.map(s=>({name:s.p.name,n:s.n,dep:s.dep,ret:s.ret,lat:+s.g.lat.toFixed(3),lon:+s.g.lon.toFixed(3),id:s.p.id||'',cm:s.p.kind==='cm'?s.p.cm.url:''}))}};
    save(t,true);location.hash='#t-'+t.id};
}

/* ---------- fiche road trip : tous les liens de réservation, étape par étape ---------- */
function rtSheetHTML(t){
  const r=t.rt,pax=+t.pax||S.pax,rooms=Math.ceil(pax/2),van=r.mode!=='car',cc=t.cc||'';let h='';
  h+=`<p class="pn">${r.mode==='car'?'Voiture de location':r.mode==='vanrent'?'Van loué sur place':'Avec votre propre van'} · ${r.stops.length} étapes · ${A(r.gm,'Tout le trajet sur Google Maps')}</p><div class="rt">`;
  for(const l0 of r.legs.filter(l=>l.type==='fly')){const l=Object.assign({},l0,{from:l0.from||S.air||''}),fr=l.from?'from '+l.from+' ':'',has=!!l.from;const s={dep:l.dep,ret:l.ret,pax};const ok=/^[A-Z]{3}$/.test(l.to);
    h+=`<div class="leg"><span class="lt">✈</span><div><b>Vols ${esc(airName(l.from))} → ${esc(l.to)}, retour depuis ${esc(l.back)}</b><small>${fmt(l.dep)} → ${fmt(l.ret)}</small><div class="lk">${A(`https://www.google.com/travel/flights?hl=fr&q=${E(`Flights ${fr}to ${l.to} on ${l.dep}`)}`,'Aller Google Flights')}${A(`https://www.google.com/travel/flights?hl=fr&q=${E(`Flights from ${l.back}${has?' to '+l.from:''} on ${l.ret}`)}`,'Retour Google Flights')}${ok&&has?A(`https://www.kayak.fr/flights/${l.from}-${l.to}/${l.dep}`,'Aller Kayak'):''}${has&&/^[A-Z]{3}$/.test(l.back)?A(`https://www.kayak.fr/flights/${l.back}-${l.from}/${l.ret}`,'Retour Kayak'):''}${ok&&has?A(`https://www.skyscanner.fr/transport/vols/${l.from.toLowerCase()}/${l.to.toLowerCase()}/${yymmdd(l.dep)}/?adultsv2=${pax}`,'Aller Skyscanner'):''}</div></div></div>`}
  if(r.rent)h+=`<div class="leg"><span class="lt">🔑</span><div><b>${r.rent.kind==='van'?'Van':'Voiture'} : prise à ${esc(r.rent.from)}, rendu à ${esc(r.rent.to)}</b><small>${r.rent.days} jours</small><div class="lk">${r.rent.kind==='van'?vanList(cc).map(([n,,u])=>A(u,esc(n))).join(''):A(L.dc(),'DiscoverCars')+A('https://www.rentalcars.com/fr/','Rentalcars')+A('https://www.sixt.fr/','Sixt')}</div></div></div>`;
  r.stops.forEach((s,i)=>{const ss={dep:s.dep,ret:s.ret,pax};
    const book=s.cm?A(s.cm,'Réserver le Club Med'):van?A(LK.p4n(s.lat,s.lon),'Park4Night')+A(LK.aires(s.name,s.lat,s.lon),'Aires proches')+A(L.map('camping '+s.name),'Campings'):A(L.bk(s.name,ss,rooms,true),'Hôtels 4-5★')+A(L.ab(s.name,ss,0,true),'Airbnb');
    h+=`<div class="stop"><div class="sn">${i+1}</div><div><b>${esc(s.name)}</b><small>${fmt(s.dep)} → ${fmt(s.ret)} · ${s.n} nuit${s.n>1?'s':''}</small><div class="lk">${book}${A(s.id?'#d-'+s.id:'#q-'+E(s.name)+'~'+cc,'Programme, météo, restos').replace(' target="_blank" rel="noopener"',` data-step="${s.dep}|${s.ret}"`)}${A(L.vi(s.name),'Viator')}</div></div></div>`;
    const nx=r.stops[i+1];if(nx){const fl=r.legs.find(l=>l.type==='fly1'&&l.from===s.name);
      h+=fl?`<div class="leg"><span class="lt">✈</span><div><b>Vol ${esc(s.name)} → ${esc(nx.name)}</b><small>${fmt(fl.dep)}</small><div class="lk">${A(`https://www.google.com/travel/flights?hl=fr&q=${E(`Flights from ${s.name} to ${nx.name} on ${fl.dep}`)}`,'Vols')}</div></div></div>`
        :`<div class="leg"><span class="lt">${van?'🚐':'🚗'}</span><div><b>Route ${esc(s.name)} → ${esc(nx.name)}</b><small>le ${fmt(s.ret)}</small><div class="lk">${A(`https://www.google.com/maps/dir/?api=1&origin=${E(s.name)}&destination=${E(nx.name)}&travelmode=driving`,'Itinéraire')}</div></div></div>`}
  });
  return h+'</div>';
}

/* road trip : carte du parcours et incontournables de chaque étape */
async function enrichRT(stops,mode){
  const tok=curRT;
  stops.forEach((s,i)=>{if(typeof sights!=='function')return;sights(s.g.lat,s.g.lon,s.p.name).then(l=>{if(curRT!==tok)return;const el=document.querySelector(`[data-hl="${i}"]`);if(!el||!l||!l.length)return;
    l=l.filter(x=>norm(x.n)!==norm(s.p.name)&&norm(x.n)!==norm(curC.name)&&!/langue|language|cours d'eau|rivière|fleuve|river|ville|commune|city|municipalit|province|région|pays/i.test(x.d||''));if(!l.length)return;
    el.innerHTML=`<span class="rthl">À ne pas manquer</span> ${l.slice(0,4).map(x=>A(L.map(x.n+' '+s.p.name),esc(x.n))).join(' · ')}`}).catch(()=>{})});
  try{await leaflet()}catch(e){return}
  if(curRT!==tok||!$('rtMap'))return;const Lf=window.L;
  const m=Lf.map($('rtMap'),{scrollWheelZoom:false});Lf.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© OpenStreetMap'}).addTo(m);
  const pts=stops.map(s=>[s.g.lat,s.g.lon]);if(curRT.home)pts.unshift([curRT.home.lat,curRT.home.lon]);if(curRT.back)pts.push([curRT.back.lat,curRT.back.lon]);
  Lf.polyline(pts,{color:'#e07a3c',weight:4,opacity:.85,dashArray:mode==='car'?null:'8 6'}).addTo(m);
  stops.forEach((s,i)=>Lf.marker([s.g.lat,s.g.lon],{icon:Lf.divIcon({className:'rtpin',html:`<span>${i+1}</span>`,iconSize:[28,28],iconAnchor:[14,14]})}).addTo(m).bindPopup(`<b>${i+1}. ${esc(s.p.name)}</b><br>${s.n} nuit${s.n>1?'s':''}`));
  m.fitBounds(pts,{padding:[30,30]});
}
