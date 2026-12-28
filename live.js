/* Données en direct pour n'importe quelle ville : position, météo historique, Wikipédia, Wikivoyage */
const LIVE=(()=>{
  const cache={get(k){try{const v=JSON.parse(localStorage.getItem('live:'+k));if(v&&Date.now()-v.t<7*864e5)return v.d}catch(e){}return null},set(k,d){try{localStorage.setItem('live:'+k,JSON.stringify({t:Date.now(),d}))}catch(e){}}};
  const J=async(url,key)=>{const c=key&&cache.get(key);if(c)return c;const r=await fetch(url);if(!r.ok)throw new Error(r.status);const d=await r.json();if(key)cache.set(key,d);return d};

  async function geo(name,cc){
    const d=await J(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=5&language=fr&format=json${cc?'&countryCode='+cc:''}`,'geo:'+name.toLowerCase()+(cc||''));
    const r=(d.results||[]).sort((a,b)=>(b.population||0)-(a.population||0))[0];
    if(r)return cleanData({name:r.name,lat:r.latitude,lon:r.longitude,country:r.country||'',cc:(r.country_code||'').toUpperCase(),region:r.admin1||'',pop:r.population||0,tz:r.timezone||''});
    // îles, parcs, sites naturels… : nom simplifié, puis coordonnées de l'article Wikipédia
    const short=name.replace(/^(îles?|ile?s?|archipel|parc national|parc|chutes|lac|mont|côte|fjords?|désert|salar)\s+(de la |des |du |de |d'|d’)?/i,'').replace(/\s*\(.*?\)\s*/g,' ').trim();
    if(short&&short!==name){const g2=await geo(short,cc).catch(()=>null);if(g2)return Object.assign(g2,{name})}
    try{const w=await J(`https://fr.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(name)}`,'wpc:'+name);if(w&&w.coordinates){let tz='';try{const f=await J(`https://api.open-meteo.com/v1/forecast?latitude=${w.coordinates.lat}&longitude=${w.coordinates.lon}&timezone=auto&forecast_days=1&daily=temperature_2m_max`,'tz:'+w.coordinates.lat.toFixed(1)+','+w.coordinates.lon.toFixed(1));tz=f.timezone||''}catch(e){}
      return {name,lat:w.coordinates.lat,lon:w.coordinates.lon,country:'',cc:cc||'',region:'',pop:0,tz}}}catch(e){}
    return null;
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

  /* image utilisable comme photo : ni drapeau, ni carte, ni blason (Wikipédia en met souvent pour les pays) */
  const NOPIC=/\.svg|flag|flagge|drapeau|bandera|bandiera|(^|[^a-z])maps?([^a-z]|$)|cart[ea]([^a-z]|$)|karte|mapa|locat|orthographic|projection|globe|relief|topograph|blason|coat[_ ]of|(^|[^a-z])arms([^a-z]|$)|wappen|escudo|stemma|logo|emblem|satellite|administrative|provinces|districts|(in|on)[_ ]the[_ ](world|globe)|its[_ ]region/i;
  const isPhoto=u=>{let n=String(u||'').split('/').pop();try{n=decodeURIComponent(n)}catch(e){}return !!n&&!NOPIC.test(n)};
  async function wiki(title){
    try{const d=await J(`https://fr.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,'wp:'+title);return {text:d.extract||'',img:d.thumbnail&&isPhoto(d.thumbnail.source)?d.thumbnail.source:'',url:d.content_urls&&d.content_urls.desktop&&d.content_urls.desktop.page||''}}catch(e){return null}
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
      const la=parseFloat(f.lat),lo=parseFloat(f.long||f.lon||f.lng);out.push({type,name,lat:isFinite(la)?la:null,lon:isFinite(lo)?lo:null,year:le?+le[0]:0,desc:clean(f.description||f.content||'').slice(0,220),price:clean(f.prix||f.price||''),hours:clean(f.horaire||f.horaires||f.hours||''),url:/^https:\/\//.test(f.url||'')?f.url:'',addr:clean(f.adresse||f.address||'')});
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
  /* Vérifie sur OpenStreetMap (moteur Photon) que les restos et bars existent toujours près de la ville */
  async function osmCheck(names,lat,lon){
    const n2=x=>String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
    const core=n=>n2(n).replace(/^(restaurant|restaurante|ristorante|bar|cafe|le|la|les|el|il|the)\s+/,'');
    const km=(a,b,c,d)=>{const r=x=>x*Math.PI/180;return 12742*Math.asin(Math.sqrt(Math.sin(r(c-a)/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(r(d-b)/2)**2))};
    const one=async n=>{
      const key='ph:'+lat.toFixed(2)+','+lon.toFixed(2)+':'+n;const c=cache.get(key);if(c!==null&&c!==undefined)return c;
      const j=await J(`https://photon.komoot.io/api/?q=${encodeURIComponent(n)}&lat=${lat}&lon=${lon}&limit=6`);
      const a=core(n);
      const ok=(j.features||[]).some(f=>{const p=f.properties||{},g=f.geometry&&f.geometry.coordinates;if(!g||km(lat,lon,g[1],g[0])>15)return false;
        const b=core(p.name||'');return b&&(b===a||b.includes(a)&&a.length>=4||a.includes(b)&&b.length>=4)&&!/disused|abandoned|vacant/.test(p.osm_value||'')});
      cache.set(key,ok);return ok};
    const res={};let k=0;const list=[...new Set(names)];
    await Promise.all(Array.from({length:4},async()=>{while(k<list.length){const n=list[k++];try{res[n]=await one(n)}catch(e){res[n]=null}}}));
    if(Object.values(res).every(v=>v===null))throw new Error('photon');
    return new Set(list.filter(n=>res[n]));
  }
  /* Vraie prévision météo (jusqu'à 16 jours) */
  async function forecast(lat,lon,dep,ret){
    const d=await J(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=auto&start_date=${dep}&end_date=${ret}`);
    return d.daily.time.map((t,i)=>({t,mx:d.daily.temperature_2m_max[i],mn:d.daily.temperature_2m_min[i],p:d.daily.precipitation_probability_max[i],c:d.daily.weather_code[i]}));
  }
  /* Position d'un lieu proche (Photon / OpenStreetMap) */
  async function place(q,lat,lon){
    const j=await J(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&lat=${lat}&lon=${lon}&limit=3`,'pl:'+q+':'+lat.toFixed(1));
    const r=/[\u0300-\u036f]/g;const f=(j.features||[]).find(f=>{const g=f.geometry.coordinates;const k=Math.hypot((g[1]-lat)*111,(g[0]-lon)*111*Math.cos(lat*Math.PI/180));return k<60});
    return f?{lat:f.geometry.coordinates[1],lon:f.geometry.coordinates[0]}:null;
  }
  return {geo,climate,wiki,isPhoto,voyage,osmCheck,forecast,place};
})();
