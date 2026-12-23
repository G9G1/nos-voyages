/* Données en direct pour n'importe quelle ville : position, météo historique, Wikipédia, Wikivoyage */
const LIVE=(()=>{
  const cache={get(k){try{const v=JSON.parse(localStorage.getItem('live:'+k));if(v&&Date.now()-v.t<7*864e5)return v.d}catch(e){}return null},set(k,d){try{localStorage.setItem('live:'+k,JSON.stringify({t:Date.now(),d}))}catch(e){}}};
  const J=async(url,key)=>{const c=key&&cache.get(key);if(c)return c;const r=await fetch(url);if(!r.ok)throw new Error(r.status);const d=await r.json();if(key)cache.set(key,d);return d};

  async function geo(name,cc){
    const d=await J(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=5&language=fr&format=json${cc?'&countryCode='+cc:''}`,'geo:'+name.toLowerCase()+(cc||''));
    const r=(d.results||[]).sort((a,b)=>(b.population||0)-(a.population||0))[0];
    return r?{name:r.name,lat:r.latitude,lon:r.longitude,country:r.country||'',cc:(r.country_code||'').toUpperCase(),region:r.admin1||'',pop:r.population||0}:null;
  }

  /* Climat : 5 dernières années complètes, statistiques par mois et sur les dates choisies */
  async function climate(lat,lon,dep,ret){
    const y=new Date().getFullYear()-1, y0=y-4;
    const key=`clim:${lat.toFixed(2)},${lon.toFixed(2)}:${y}`;
    const d=await J(`https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&start_date=${y0}-01-01&end_date=${y}-12-31&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,sunshine_duration&timezone=auto`,key);
    const t=d.daily.time,mx=d.daily.temperature_2m_max,mn=d.daily.temperature_2m_min,pr=d.daily.precipitation_sum,su=d.daily.sunshine_duration||[];
    const M=Array.from({length:12},()=>({mx:0,mn:0,pr:0,rd:0,su:0,n:0}));
    const W={mx:0,mn:0,pr:0,rd:0,su:0,n:0};
    const md=s=>s.slice(5);const a=md(dep),b=md(ret);const inWin=x=>a<=b?(x>=a&&x<=b):(x>=a||x<=b);
    for(let i=0;i<t.length;i++){
      if(mx[i]==null)continue;const m=+t[i].slice(5,7)-1,o=M[m];
      o.mx+=mx[i];o.mn+=mn[i];o.pr+=pr[i]||0;o.rd+=(pr[i]||0)>=1?1:0;o.su+=(su[i]||0)/3600;o.n++;
      if(inWin(md(t[i]))){W.mx+=mx[i];W.mn+=mn[i];W.pr+=pr[i]||0;W.rd+=(pr[i]||0)>=1?1:0;W.su+=(su[i]||0)/3600;W.n++}
    }
    const months=M.map(o=>({mx:o.mx/o.n,mn:o.mn/o.n,rain:o.pr/5,rdays:o.rd/5,sun:o.su/o.n}));
    const yrs=5;const win=W.n?{mx:W.mx/W.n,mn:W.mn/W.n,rainDay:W.rd/W.n,rain:W.pr/yrs,sun:W.su/W.n}:null;
    // note de confort par mois (0-10) : chaleur agréable, peu de pluie, du soleil
    const score=m=>{const tt=m.mx;let s=10-Math.abs(tt-26)*0.45;if(tt<14)s-=(14-tt)*0.3;s-=Math.max(0,m.rdays-6)*0.35;s+=Math.min(2,(m.sun-6)*0.3);return Math.max(0,Math.min(10,s))};
    months.forEach(m=>m.score=score(m));
    const avgRain=months.reduce((s,m)=>s+m.rain,0)/12;
    const wet=months.map((m,i)=>m.rain>Math.max(100,avgRain*1.6)?i:-1).filter(i=>i>=0);
    const best=months.map((m,i)=>[i,m.score]).sort((p,q)=>q[1]-p[1]);
    const top=best.filter(([,s])=>s>=best[0][1]-1.2).map(([i])=>i).sort((p,q)=>p-q);
    return {months,win,wet,top,years:`${y0}–${y}`};
  }

  async function wiki(title){
    try{const d=await J(`https://fr.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,'wp:'+title);return {text:d.extract||'',img:d.thumbnail&&d.thumbnail.source||'',url:d.content_urls&&d.content_urls.desktop&&d.content_urls.desktop.page||''}}catch(e){return null}
  }

  /* Wikivoyage : adresses Voir / Faire / Manger / Boire (français, sinon anglais) */
  const TYPE={voir:'voir',see:'voir',faire:'faire',do:'faire',manger:'manger',eat:'manger',boire:'boire',sortir:'boire',drink:'boire',acheter:'acheter',buy:'acheter',dormir:'dormir',sleep:'dormir'};
  function parse(wt){
    const out=[];const re=/\{\{\s*(listing|marker|voir|faire|manger|boire|sortir|acheter|dormir|see|do|eat|drink|buy|sleep)\s*\|([\s\S]*?)\}\}/gi;let m;
    while((m=re.exec(wt))){
      let kind=m[1].toLowerCase();const f={};
      m[2].split(/\n?\s*\|\s*/).forEach(p=>{const i=p.indexOf('=');if(i>0)f[p.slice(0,i).trim().toLowerCase()]=p.slice(i+1).trim()});
      if(kind==='listing'||kind==='marker')kind=(f.type||'').toLowerCase();
      const type=TYPE[kind];const name=clean(f.nom||f.name||'');if(!type||!name)continue;
      const txt=[name,f.description,f.content,f.horaire,f.horaires,f.hours,f.alt].join(' ');
      if(/définitivement fermé|fermé définitivement|a fermé|fermé depuis|n'existe plus|permanently closed|closed permanently|has closed|now closed|\bclosed down\b|\(closed\)|no longer (?:open|exists|operat)/i.test(txt))continue;
      const le=String(f.lastedit||f['dernière mise à jour']||f['mise à jour']||'').match(/(19|20)\d\d/);
      out.push({type,name,year:le?+le[0]:0,desc:clean(f.description||f.content||'').slice(0,220),price:clean(f.prix||f.price||''),hours:clean(f.horaire||f.horaires||f.hours||''),url:/^https:\/\//.test(f.url||'')?f.url:'',addr:clean(f.adresse||f.address||'')});
    }
    return out;
  }
  function clean(s){return String(s).replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g,'$1').replace(/\[https?:\/\/\S+\s([^\]]*)\]/g,'$1').replace(/'{2,}/g,'').replace(/<[^>]+>/g,'').replace(/\{\{[^}]*\}\}/g,'').replace(/\{\{.*$/s,'').replace(/[{}|]+/g,' ').replace(/\s+/g,' ').trim()}
  async function voyage(title){
    for(const lang of ['fr','en']){
      try{
        const d=await J(`https://${lang}.wikivoyage.org/w/api.php?action=parse&page=${encodeURIComponent(title)}&prop=wikitext&redirects=1&format=json&origin=*`,`wv:${lang}:${title}`);
        const wt=d.parse&&d.parse.wikitext&&d.parse.wikitext['*'];if(!wt)continue;
        const L=parse(wt);if(L.length>=4)return {lang,items:L,url:`https://${lang}.wikivoyage.org/wiki/${encodeURIComponent(d.parse.title)}`};
      }catch(e){}
    }
    return null;
  }
  /* Vérifie sur OpenStreetMap que les restos et bars existent toujours près de la ville */
  async function osmCheck(names,lat,lon){
    const key='osm:'+lat.toFixed(2)+','+lon.toFixed(2)+':'+names.length+':'+names.join('|').length;const c=cache.get(key);if(c)return new Set(c);
    const core=n=>n.replace(/^(restaurant|restaurante|ristorante|bar|café|cafe|le|la|les|el|il|the)\s+/i,'').replace(/[.*+?^${}()|[\]\\"]/g,'').trim();
    const parts=[...new Set(names.map(core).filter(x=>x.length>=3))];if(!parts.length)return new Set();
    const q=`[out:json][timeout:25];nwr["name"~"${parts.join('|')}",i](around:12000,${lat},${lon});out tags 400;`;
    const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:'data='+encodeURIComponent(q),headers:{'Content-Type':'application/x-www-form-urlencoded'}});
    if(!r.ok)throw new Error(r.status);const j=await r.json();
    const n2=x=>String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
    const osm=j.elements.filter(e=>e.tags&&e.tags.name&&!e.tags['disused:amenity']&&!e.tags['was:amenity']&&!e.tags['disused:shop']&&e.tags.opening_hours!=='closed').map(e=>n2(e.tags.name));
    const ok=names.filter(n=>{const a=n2(core(n));return a&&osm.some(o=>o.includes(a)||a.includes(o)&&o.length>=4)});
    cache.set(key,ok);return new Set(ok);
  }
  return {geo,climate,wiki,voyage,osmCheck};
})();
