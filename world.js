/* Recherche mondiale : suggestions (pays, fiches, villes), page pays et road trip */
let COUNTRIES=[];
fetch('countries.json?v=1798019434').then(r=>r.json()).then(j=>{COUNTRIES=j}).catch(()=>{});
const cName=cc=>{const c=COUNTRIES.find(x=>x[0]===cc);return c?c[1]:cc};

/* ---------- suggestions sous la barre de recherche ---------- */
(function(){
  const inp=$('q'),box=document.createElement('div');box.className='sug';box.id='sug';box.hidden=true;inp.parentNode.appendChild(box);
  inp.removeAttribute('list');
  let items=[],sel=-1,timer=null,seq=0;
  const show=()=>{box.hidden=!items.length;box.innerHTML=items.map((x,i)=>`<button type="button" role="option" data-i="${i}" class="${i===sel?'on':''}"><b>${esc(x.label)}</b><small>${esc(x.sub)}</small></button>`).join('')};
  const go=x=>{box.hidden=true;inp.value='';inp.blur();location.hash=x.href};
  async function update(){
    const v=inp.value.trim(),nv=norm(v);const my=++seq;
    if(nv.length<2){items=[];show();return}
    const cs=COUNTRIES.filter(c=>norm(c[1]).startsWith(nv)||norm(c[2]).startsWith(nv)).slice(0,4).map(c=>({label:c[1],sub:'Pays · toutes les destinations et road trip',href:'#c-'+c[0]}));
    const ds=D.filter(d=>norm(d.n).includes(nv)||norm(d.c).includes(nv)||norm(d.city).includes(nv)).slice(0,4).map(d=>({label:d.n,sub:'Fiche complète · '+d.c,href:'#d-'+d.id}));
    items=[...cs,...ds];sel=items.length?0:-1;show();
    clearTimeout(timer);timer=setTimeout(async()=>{
      try{const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${E(v)}&count=6&language=fr&format=json`);const j=await r.json();if(my!==seq)return;
        const cities=(j.results||[]).filter(g=>(g.population||0)>3000||/^PPLA|PPLC/.test(g.feature_code||'')).slice(0,5).map(g=>({label:g.name,sub:'Ville · '+[g.admin1,g.country].filter(Boolean).join(', '),href:'#q-'+E(g.name)+'~'+(g.country_code||'').toUpperCase()}));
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
  inp.addEventListener('focus',()=>{if(items.length)box.hidden=false});
})();

/* ---------- page pays ---------- */
async function countryPlaces(cc){
  const c=COUNTRIES.find(x=>x[0]===cc);if(!c)return [];
  const out=[];
  for(const [lang,title,heads] of [['fr',c[1],['Villes','Autres destinations']],['en',c[2],['Cities','Other destinations']]]){
    try{
      const key='wvc:'+lang+':'+title;let wt=null;try{const v=JSON.parse(localStorage.getItem(key));if(v&&Date.now()-v.t<7*864e5)wt=v.d}catch(e){}
      if(!wt){const r=await fetch(`https://${lang}.wikivoyage.org/w/api.php?action=parse&page=${E(title)}&prop=wikitext&redirects=1&format=json&origin=*`);const j=await r.json();wt=j.parse&&j.parse.wikitext&&j.parse.wikitext['*'];try{localStorage.setItem(key,JSON.stringify({t:Date.now(),d:wt}))}catch(e){}}
      if(!wt)continue;
      for(const h of heads){
        const m=wt.match(new RegExp('==\\s*'+h+'\\s*==([\\s\\S]*?)(\\n==[^=]|$)','i'));if(!m)continue;
        for(const line of m[1].split('\n')){
          if(!/^\s*[*#]/.test(line))continue;
          let name='';const n1=line.match(/(?:nom|name)\s*=\s*\[{0,2}([^|\]}\n]+)/i),n2=line.match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/);
          if(n1)name=n1[1];else if(n2)name=n2[2]||n2[1];
          name=name.replace(/\s*\(.*?\)\s*/g,' ').trim();if(!name||name.length>45||/:/.test(name)||/^[a-zàâéè]/.test(name))continue;
          let desc=(line.split(/\}\}|\]\]/).slice(-1)[0]||'').replace(/^[\s—–\-:,.]+/,'').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g,'$1').replace(/'{2,}|\{\{[^}]*\}\}/g,'').trim();
          const dm=line.match(/(?:description|content)\s*=\s*([^|}]+)/i);if(dm)desc=dm[1].replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g,'$1').trim();
          if(!out.some(x=>norm(x.name)===norm(name)))out.push({name,desc:desc.slice(0,180),kind:/autre|other/i.test(h)?'site':'ville'});
        }
      }
      if(out.length>=6)break;
    }catch(e){}
  }
  return out;
}
let curC=null;
async function renderCountry(cc){
  cc=cc.toUpperCase();const name=cName(cc);curC={cc,name,places:[]};
  $('cN').textContent=name;$('cT').textContent='Recherche des destinations…';$('cImg').hidden=true;$('cG').innerHTML='';$('cRT').innerHTML='';$('cRes').innerHTML='';
  const mine=D.filter(d=>d.cc===cc);
  LIVE.wiki(name).then(w=>{if(!w)return;$('cT').textContent=w.text.length>380?w.text.slice(0,380).replace(/\s\S*$/,'')+'…':w.text;if(w.img){$('cImg').src=w.img;$('cImg').alt=name;$('cImg').hidden=false}});
  const places=await countryPlaces(cc);if(!curC||curC.cc!==cc)return;
  const all=[...mine.map(d=>({name:d.n,desc:d.tag,kind:'fiche',id:d.id,city:d.city})),...places.filter(p=>!mine.some(d=>norm(d.n)===norm(p.name)||norm(d.city)===norm(p.name)))];
  curC.places=all;
  if(!places.length&&!mine.length)$('cT').textContent||( $('cT').textContent='');
  $('cG').innerHTML=all.length?all.map((p,i)=>`<label class="pc"><input type="checkbox" data-i="${i}" aria-label="Ajouter ${esc(p.name)} au road trip"><span><b>${esc(p.name)}</b><small>${p.kind==='fiche'?'Fiche complète':p.kind==='site'?'Site naturel ou excursion':'Ville'}${p.desc?' · '+esc(p.desc):''}</small></span><a class="btn sm" href="${p.kind==='fiche'?'#d-'+p.id:'#q-'+E(p.name)+'~'+cc}">Voir</a></label>`).join(''):`<div class="empty">Pas de liste de destinations trouvée pour ce pays. Tapez directement une ville dans la recherche.</div>`;
  $('cG').onchange=rtPanel;rtPanel();
}

/* ---------- road trip ---------- */
function rtPanel(){
  const picked=[...$('cG').querySelectorAll('input:checked')].map(x=>curC.places[+x.dataset.i]);
  const n=Math.max(1,days(S.dep,S.ret));
  if(!picked.length){$('cRT').innerHTML=`<p class="mut">Cochez les villes et sites que vous voulez enchaîner (au moins 2), puis construisez le parcours. Vos dates : ${fmt(S.dep)} → ${fmt(S.ret)}, ${n} nuits.</p>`;return}
  const base=Math.max(1,Math.floor(n/picked.length)),extra=n-base*picked.length;
  $('cRT').innerHTML=`<div class="rtl">${picked.map((p,i)=>`<div class="rti"><b>${esc(p.name)}</b><label>Nuits <input type="number" min="1" max="30" value="${base+(i<extra?1:0)}" data-n="${i}"></label></div>`).join('')}</div>
  <label class="tog" style="margin:10px 0"><input type="checkbox" id="rtOpt" checked> Optimiser l'ordre des étapes (le trajet le plus court)</label>
  <button class="btn pri" id="rtGo" ${picked.length<2?'disabled':''}>Construire le road trip</button>${picked.length<2?' <span class="mut">Choisissez au moins 2 étapes.</span>':''}`;
  $('rtGo').onclick=()=>buildRT(picked,[...$('cRT').querySelectorAll('[data-n]')].map(x=>Math.max(1,+x.value||1)),$('rtOpt').checked);
}
const hav=(a,b)=>{const R=6371,r=x=>x*Math.PI/180,dl=r(b.lat-a.lat),dn=r(b.lon-a.lon);return 2*R*Math.asin(Math.sqrt(Math.sin(dl/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dn/2)**2))};
async function geoIn(name,cc){
  try{const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${E(name)}&count=5&language=fr&format=json&countryCode=${cc}`);const j=await r.json();const g=(j.results||[])[0];return g?{lat:g.latitude,lon:g.longitude}:null}catch(e){return null}
}
let curRT=null;
async function buildRT(picked,nights,opt){
  $('cRes').innerHTML='<p class="mut">Calcul du parcours…</p>';$('cRes').scrollIntoView({behavior:'smooth'});
  const cc=curC.cc;
  let stops=await Promise.all(picked.map(async(p,i)=>({p,n:nights[i],g:await geoIn(p.city||p.name,cc)})));
  const miss=stops.filter(s=>!s.g).map(s=>s.p.name);stops=stops.filter(s=>s.g);
  if(stops.length<2){$('cRes').innerHTML='<div class="warn">Impossible de localiser assez d\'étapes. Essayez d\'autres villes.</div>';return}
  if(opt){const o=[stops.shift()];while(stops.length){const last=o[o.length-1];let bi=0,bd=1e9;stops.forEach((s,i)=>{const dd=hav(last.g,s.g);if(dd<bd){bd=dd;bi=i}});o.push(stops.splice(bi,1)[0])}stops=o}
  const pax=S.pax,rooms=Math.ceil(pax/2),m=pd(S.dep).getMonth()+1,peak=HOL.includes(m);
  let date=S.dep,html='',tot=0,drive=0,carDays=0,cFirst=-1,cLast=-1;const items=[];
  const lux={lat:49.63,lon:6.21};const dIn=hav(lux,stops[0].g),dOut=hav(lux,stops[stops.length-1].g);
  const intl=Math.round((Math.min(1400,70+dIn*0.085)+Math.min(1400,70+dOut*0.085))/2*(peak?1.3:1))*pax;tot+=intl;
  const end=addDays(S.dep,stops.reduce((s,x)=>s+x.n,0));
  html+=`<div class="leg"><span class="lt">✈</span><div><b>Aller : Luxembourg → ${esc(stops[0].p.name)}</b><small>${fmt(S.dep)} · retour depuis ${esc(stops[stops.length-1].p.name)} le ${fmt(end)} (vol « open jaw »)</small><div class="lk">${A(L.gf(stops[0].p.name,{dep:S.dep,ret:S.dep}).replace(/ through [^&"]*/,''),'Vol aller')}${A(`https://www.google.com/travel/flights?hl=fr&q=${E(`Flights from ${stops[stops.length-1].p.name} to LUX on ${end}`)}`,'Vol retour')}</div></div><div class="v">${eur(intl)}</div></div>`;
  items.push({t:'Vol',n:'Luxembourg → '+stops[0].p.name+' / retour depuis '+stops[stops.length-1].p.name});
  stops.forEach((s,i)=>{
    const out=addDays(date,s.n),hn=Math.round(115*(peak?1.3:1)),lodge=Math.min(rooms*s.n*hn,Math.round(s.n*hn*.65*(1+.35*(rooms-1)))),loc=55*pax*s.n;tot+=lodge+loc;
    const ss={dep:date,ret:out,pax,bud:S.bud};
    html+=`<div class="stop"><div class="sn">${i+1}</div><div><b>${esc(s.p.name)}</b><small>${fmt(date)} → ${fmt(out)} · ${s.n} nuit${s.n>1?'s':''}</small>
    <div class="lk">${A(L.bk(s.p.city||s.p.name,ss,rooms,true),'Hôtels 4-5★')}${A(L.ab(s.p.city||s.p.name,ss,Math.round(hn*1.1),true),'Airbnb')}${A(s.p.id?'#d-'+s.p.id:'#q-'+E(s.p.name)+'~'+cc,'Activités, météo, restos').replace(' target="_blank" rel="noopener"','')}${A(L.tag(s.p.name+' que faire'),'Vidéos TikTok','tt')}</div></div><div class="v">${eur(lodge+loc)}</div></div>`;
    items.push({t:'Hôtel',n:s.p.name+' · '+fmt(date)+' → '+fmt(out)});
    if(i<stops.length-1){
      const nx=stops[i+1],dk=hav(s.g,nx.g)*1.25,fly=dk>550;
      if(fly){const f=Math.round(90+dk*0.05)*pax;tot+=f;items.push({t:'Vol',n:s.p.name+' → '+nx.p.name+' · '+fmt(out)});
        html+=`<div class="leg"><span class="lt">✈</span><div><b>Vol intérieur ${esc(s.p.name)} → ${esc(nx.p.name)}</b><small>Environ ${Math.round(dk)} km · le ${fmt(out)}</small><div class="lk">${A(`https://www.google.com/travel/flights?hl=fr&q=${E(`Flights from ${s.p.name} to ${nx.p.name} on ${out}`)}`,'Vols')}${A(`https://www.google.com/maps/dir/?api=1&origin=${E(s.p.name)}&destination=${E(nx.p.name)}&travelmode=transit`,'Train ou bus')}</div></div><div class="v">${eur(f)}</div></div>`}
      else{drive++;if(cFirst<0)cFirst=i;cLast=i+1;const h=dk/70;html+=`<div class="leg"><span class="lt">🚗</span><div><b>Route ${esc(s.p.name)} → ${esc(nx.p.name)}</b><small>Environ ${Math.round(dk)} km · ${h<1?Math.round(h*60)+' min':Math.floor(h)+' h '+String(Math.round(h%1*60)).padStart(2,'0')} · le ${fmt(out)}</small><div class="lk">${A(`https://www.google.com/maps/dir/?api=1&origin=${E(s.p.name)}&destination=${E(nx.p.name)}&travelmode=driving`,'Itinéraire')}${A(`https://www.google.com/maps/dir/?api=1&origin=${E(s.p.name)}&destination=${E(nx.p.name)}&travelmode=transit`,'Train ou bus')}</div></div><div class="v">—</div></div>`}
    }
    date=out;
  });
  if(drive){carDays=stops.slice(cFirst,cLast+1).reduce((s,x)=>s+x.n,0)-(cLast<stops.length-1?stops[cLast].n:0)||1;const car=40*carDays*Math.ceil(pax/5);tot+=car;items.push({t:'Voiture',n:'Location '+stops[cFirst].p.name+' → '+stops[cLast].p.name});const a0=stops[cFirst].p.name,a1=stops[cLast].p.name;
    html+=`<div class="leg"><span class="lt">🔑</span><div><b>Voiture de location (${carDays} jours)</b><small>Prise à ${esc(a0)}${a0!==a1?', rendue à '+esc(a1)+' (frais d\'abandon possibles)':''}</small><div class="lk">${A(L.dc(),'DiscoverCars')}</div></div><div class="v">${eur(40*carDays*Math.ceil(pax/5))}</div></div>`}
  curRT={name:'Road trip '+curC.name,stops,end,tot,items};
  $('cRes').innerHTML=`<div class="box"><h2>Votre road trip : ${stops.length} étapes, ${stops.reduce((s,x)=>s+x.n,0)} nuits</h2>
  ${miss.length?`<div class="warn">Étapes non localisées, retirées : ${esc(miss.join(', '))}</div>`:''}
  ${end!==S.ret?`<p class="mut">Avec ces nuits, le retour tombe le ${fmt(end)} (au lieu du ${fmt(S.ret)}).</p>`:''}
  <div class="rt">${html}</div>
  <div class="tot"><span>Total estimé</span><span>${eur(tot)}</span></div>
  <p style="font-size:13px;color:var(--mut);margin:8px 0 12px">Estimation grossière pour ${pax} voyageur${pax>1?'s':''} : vols, hôtels 4★ ou Airbnb, voiture, repas et activités. Votre budget : ${eur(S.bud)}${tot<=S.bud?' ✓':' — dépassé'}.</p>
  <button class="btn pri" id="rtSave" style="width:100%">Choisir ce road trip</button></div>`;
  $('rtSave').onclick=()=>{if(fb&&!user){$('login').hidden=false;return}const t={id:uid(),status:'choisi',title:curRT.name,dest:'',place:curRT.stops[0].p.name,dep:S.dep,ret:curRT.end,pax:S.pax,bud:Math.round(curRT.tot),
    items:curRT.items.map(x=>({id:uid(),type:x.t,name:x.n,price:'',due:'',paid:false,ref:''})),acts:curRT.stops.map(s=>({t:'Découvrir '+s.p.name,on:true})),notes:'Étapes : '+curRT.stops.map(s=>s.p.name+' ('+s.n+' n.)').join(' → '),updated:Date.now()};save(t,true);location.hash='#t-'+t.id};
}
