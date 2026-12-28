/* Sauvegardes, export, billets et documents hors ligne, alertes (échéances, départ, prix) */
const EXTRA=(()=>{
  const F=()=>fb.fs,DB=()=>fb.db;
  const mine=()=>Object.values(trips).filter(t=>window.SHARE?SHARE.isMine(t):true);
  const dl=(name,blob)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)};

  /* ---------- export / import ---------- */
  function exportFile(){
    const data={app:'Ailleurs',version:1,exported:new Date().toISOString(),trips:mine(),favs:Object.fromEntries(Object.entries(FAVS).filter(([k,v])=>v.by&&v.by[myId()]))};
    dl(`ailleurs-voyages-${todayStr()}.json`,new Blob([JSON.stringify(data,null,1)],{type:'application/json'}));
  }
  async function importFile(file){
    const j=JSON.parse(await file.text());if(!j||j.app!=='Ailleurs'||!Array.isArray(j.trips))throw new Error('format');
    let n=0;for(const t of j.trips){if(!t||!t.id)continue;const c=cleanTrip(t);if(!c)continue;delete c.owner;delete c.viewers;delete c.editors;if(trips[c.id]&&!SHARE.isMine(trips[c.id]))c.id=uid();save(c,true);n++}
    return n;
  }
  /* ---------- sauvegarde automatique chaque semaine (en ligne, 8 dernières gardées) ---------- */
  async function autoBackup(force){
    if(!fb||!user||!window.SHARE||!SHARE.uid||window._deleting)return;
    const k='bk:'+user.uid;const last=store.get(k,0);if(!force&&Date.now()-last<7*864e5)return;
    const T=mine();if(!T.length&&!force)return;
    const id=`${user.uid}_${todayStr()}`;
    await F().setDoc(F().doc(DB(),'backups',id),{owner:user.uid,t:Date.now(),n:T.length,data:JSON.stringify({trips:T,favs:FAVS})});
    store.set(k,Date.now());
    const L=await listBackups();for(const b of L.slice(8))await F().deleteDoc(F().doc(DB(),'backups',b.id)).catch(()=>{});
  }
  async function listBackups(){
    const q=await F().getDocs(F().query(F().collection(DB(),'backups'),F().where('owner','==',user.uid)));
    const L=[];q.forEach(d=>L.push({id:d.id,t:d.data().t,n:d.data().n}));return L.sort((a,b)=>b.t-a.t);
  }
  async function restore(id){
    const s=await F().getDoc(F().doc(DB(),'backups',id));if(!s.exists())throw new Error('absente');
    const j=JSON.parse(s.data().data);let n=0;
    for(const t of j.trips||[]){const c=cleanTrip(t);if(c&&!trips[c.id]){save(c,true);n++}}
    return n;
  }

  /* ---------- billets et documents (gardés sur l'appareil pour le hors ligne) ---------- */
  /* seuls les PDF et les photos s'ouvrent : un fichier d'un autre type est seulement téléchargé */
  const docType=t=>/^(application\/pdf|image\/(jpeg|png|gif|webp|heic|heif|avif|bmp))$/i.test(t||'')?t:'application/octet-stream';
  const CH=650000,MAX=5*1024*1024;
  const cacheKey=id=>new Request(location.origin+location.pathname.replace(/[^/]*$/,'')+'__doc/'+id);
  async function cached(id){try{const c=await caches.open('nv-docs');const r=await c.match(cacheKey(id));return r?await r.blob():null}catch(e){return null}}
  async function putCache(id,blob,type){try{const c=await caches.open('nv-docs');await c.put(cacheKey(id),new Response(blob,{headers:{'Content-Type':type}}))}catch(e){}}
  async function upload(t,file){
    if(file.size>MAX)throw new Error('taille');
    const b64=await new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=ko;r.readAsDataURL(file)});
    const parts=[];for(let i=0;i<b64.length;i+=CH)parts.push(b64.slice(i,i+CH));
    const id=uid();const meta={owner:user.uid,trip:t.id,viewers:(t.viewers||[user.uid]).slice(),editors:(t.editors||[user.uid]).slice(),name:file.name.slice(0,120),type:file.type||'application/pdf',size:file.size,n:parts.length,t:Date.now()};
    if(t.owner&&t.owner!==user.uid)throw new Error('proprio');
    await F().setDoc(F().doc(DB(),'docs',id),meta);
    for(let i=0;i<parts.length;i++)await F().setDoc(F().doc(DB(),'docs',id,'parts',String(i)),{d:parts[i]});
    await putCache(id,file,meta.type);return id;
  }
  async function getBlob(d){
    const c=await cached(d.id);if(c)return c.type===docType(c.type)?c:new Blob([c],{type:'application/octet-stream'});
    const parts=[];for(let i=0;i<d.n;i++){const s=await F().getDoc(F().doc(DB(),'docs',d.id,'parts',String(i)));parts.push(s.data().d)}
    const bin=atob(parts.join(''));const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    const blob=new Blob([u],{type:docType(d.type)});await putCache(d.id,blob,d.type);return blob;
  }
  async function listDocs(tripId){
    const q=await F().getDocs(F().query(F().collection(DB(),'docs'),F().where('viewers','array-contains',user.uid)));
    const L=[];q.forEach(s=>{const v=s.data();if(v.trip===tripId)L.push(Object.assign({id:s.id},v))});return L.sort((a,b)=>a.t-b.t);
  }
  async function removeDoc(d){for(let i=0;i<d.n;i++)await F().deleteDoc(F().doc(DB(),'docs',d.id,'parts',String(i))).catch(()=>{});await F().deleteDoc(F().doc(DB(),'docs',d.id));try{(await caches.open('nv-docs')).delete(cacheKey(d.id))}catch(e){}}
  let docTok=0;
  async function renderDocs(t){
    const box=$('tDocs');if(!box)return;const my=++docTok;
    if(!fb||!user){box.innerHTML='<p class="pn">Connectez-vous pour ajouter vos billets.</p>';return}
    box.innerHTML='<p class="mut">Chargement…</p>';
    let L=[];try{L=await listDocs(t.id)}catch(e){box.innerHTML='<p class="pn">Documents indisponibles hors connexion (ceux déjà ouverts restent lisibles).</p>'}
    if(my!==docTok)return;
    const off=await Promise.all(L.map(d=>cached(d.id).then(b=>!!b)));
    const own=!window.SHARE||SHARE.isMine(t);
    box.innerHTML=`${L.length?`<ul class="docs">${L.map((d,i)=>`<li><span class="di">${/pdf/.test(d.type)?'📄':'🖼'}</span><span class="dn"><b>${esc(d.name)}</b><small>${Math.round(d.size/1024)} Ko${off[i]?' · ✓ disponible hors ligne':''}</small></span><button type="button" class="btn sm" data-dopen="${esc(d.id)}">Ouvrir</button>${d.owner===user.uid?`<button type="button" class="lnk" data-ddel="${esc(d.id)}">Supprimer</button>`:''}</li>`).join('')}</ul>`:'<p class="pn">Aucun document. Ajoutez vos billets d\'avion, réservations d\'hôtel, assurance…</p>'}
      ${own?`<label class="btn pri sm upl">+ Ajouter un PDF ou une photo<input type="file" id="tDocIn" accept="application/pdf,image/*" multiple hidden></label>`:''}
      ${L.length?`<button type="button" class="btn sm" id="tDocOff">Tout garder hors ligne sur cet appareil</button>`:''}
      <p class="pn" style="margin-top:8px">5 Mo maximum par fichier. Les documents ouverts une fois restent lisibles sans connexion, sur cet appareil.</p>`;
    box._L=L;
  }
  document.addEventListener('change',async e=>{if(e.target.id!=='tDocIn')return;const t=trips[location.hash.slice(3)];if(!t)return;const files=[...e.target.files];
    for(const f of files){toast('Envoi de '+f.name+'…');try{await upload(t,f)}catch(x){toast(x.message==='taille'?f.name+' dépasse 5 Mo':'Envoi impossible : '+f.name);}}renderDocs(t)});
  document.addEventListener('click',async e=>{const o=e.target.closest('[data-dopen]'),d=e.target.closest('[data-ddel]');const box=$('tDocs');
    if(o){const doc=box._L.find(x=>x.id===o.dataset.dopen);o.textContent='…';try{const b=await getBlob(doc);const url=URL.createObjectURL(b);window.open(url,'_blank')||location.assign(url)}catch(x){toast('Ouverture impossible hors connexion : ouvrez-le une fois avec Internet.')}o.textContent='Ouvrir';renderDocs(trips[location.hash.slice(3)])}
    if(d){const doc=box._L.find(x=>x.id===d.dataset.ddel);if(!await ask({h:'Supprimer ce document ?',p:doc.name,ok:'Supprimer',no:'Annuler',danger:true,icon:'🗑'}))return;await removeDoc(doc);renderDocs(trips[location.hash.slice(3)])}
    if(e.target.id==='tDocOff'){e.target.textContent='Téléchargement…';for(const doc of box._L)await getBlob(doc).catch(()=>{});toast('Documents gardés sur cet appareil');renderDocs(trips[location.hash.slice(3)])}});

  /* ---------- alertes ---------- */
  function alerts(){
    const td=todayStr(),A=[];
    for(const t of Object.values(trips)){
      if(t.dep){const n=days(td,t.dep);if(n>=0&&n<=7)A.push({k:'dep'+t.id+t.dep,txt:n===0?`Départ aujourd'hui : ${t.title}`:`Départ dans ${n} jour${n>1?'s':''} : ${t.title}`,h:'#t-'+t.id})}
      for(const it of t.items||[])if(it.due&&!it.paid){const n=days(td,it.due);if(n>=0&&n<=7)A.push({k:'due'+t.id+it.id+it.due,txt:`${it.type}${it.name?' '+it.name:''} à payer ${n===0?"aujourd'hui":'dans '+n+' jour'+(n>1?'s':'')} (${t.title})`,h:'#t-'+t.id})}
    }
    for(const f of window.ALERT_HOOKS||[]){try{A.push(...f(td))}catch(e){}}
    return A;
  }
  let shown=new Set();
  function checkAlerts(){
    if(!user)return;const A=alerts();const bar=$('alertBar');
    if(bar){bar.hidden=!A.length;bar.innerHTML=A.slice(0,4).map(a=>`<a href="${esc(a.h)}">🔔 ${esc(a.txt)}</a>`).join('')+(A.length>4?`<small>+ ${A.length-4} autres</small>`:'')}
    const seen=store.get('notified',{});
    for(const a of A){if(seen[a.k]||shown.has(a.k))continue;shown.add(a.k);
      if('Notification' in window&&Notification.permission==='granted'){try{navigator.serviceWorker&&navigator.serviceWorker.ready.then(r=>r.showNotification('Ailleurs',{body:a.txt,icon:'icon-192.png',tag:a.k,data:{h:a.h}})).catch(()=>new Notification('Ailleurs',{body:a.txt}))}catch(e){}}
      seen[a.k]=Date.now()}
    store.set('notified',seen);
  }
  async function askNotif(){if(!('Notification' in window))return 'non';const p=await Notification.requestPermission();if(p==='granted')checkAlerts();return p}

  /* ---------- alerte prix sur les destinations suivies (favoris) ---------- */
  function priceOf(href,s){const m=String(href).match(/#d-(.+)$/);if(!m)return null;const d=D.find(x=>x.id===m[1]);if(!d)return null;try{return Math.round(estFor(d,s).tot)}catch(e){return null}}
  function priceDrops(){const out=[];for(const [k,v] of Object.entries(FAVS)){const me=v.by&&v.by[myId()];if(!me)continue;const snap=store.get('pz:'+k);if(!snap||!('home' in snap.s))continue;/* anciens suivis : point de départ inconnu, comparaison impossible */const now=priceOf(v.h,snap.s);if(now!=null&&now<snap.p-20)out.push({k,n:v.n,h:v.h,was:snap.p,now})}return out}
  function snapPrice(href){const p=priceOf(href,S);if(p!=null)store.set('pz:'+favKey(href),{p,s:{dep:S.dep,ret:S.ret,pax:S.pax,bud:S.bud,tags:S.tags,tr:S.tr,air:S.air,direct:S.direct,from:S.from,back:S.back,budMode:S.budMode,budIn:S.budIn,noBud:S.noBud,food:S.food||'std',home:S.home||null}})}
  return {exportFile,importFile,autoBackup,listBackups,restore,renderDocs,checkAlerts,askNotif,priceDrops,priceOf,snapPrice};
})();
window.EXTRA=EXTRA;

/* branchements */
{const _ft=favToggle;favToggle=function(href,name,sub){const was=favState(href).me;_ft(href,name,sub);if(!was)EXTRA.snapPrice(href)}}
{const _rt=renderTrip;renderTrip=function(id){const r=_rt(id);const t=trips[id];if(t)EXTRA.renderDocs(t);return r}}
{const _rf=renderFavs;renderFavs=async function(){await _rf();const dr=EXTRA.priceDrops();const el=$('fBody');if(!el||!dr.length)return;
  el.insertAdjacentHTML('afterbegin',`<div class="pdrop"><b>📉 Prix en baisse</b>${dr.map(x=>`<a href="${esc(x.h)}">${esc(x.n)} : ${eur(x.now)} au lieu de ${eur(x.was)} (−${eur(x.was-x.now)})</a>`).join('')}<small>Aux mêmes dates et conditions qu'au moment où vous l'avez ajouté en favori.</small></div>`)}}
setInterval(()=>{if((typeof user!=='undefined'&&user)){EXTRA.checkAlerts();EXTRA.autoBackup().catch(()=>{})}},60000);
setTimeout(()=>{if((typeof user!=='undefined'&&user)){EXTRA.checkAlerts();EXTRA.autoBackup().catch(()=>{})}},8000);
{const _rr=renderReserved;renderReserved=function(){_rr();EXTRA.checkAlerts();const dr=EXTRA.priceDrops();if(dr.length&&!sessionStorage.getItem('pdToast')){sessionStorage.setItem('pdToast',1);toast(`📉 ${dr.length} destination${dr.length>1?'s':''} suivie${dr.length>1?'s':''} moins chère${dr.length>1?'s':''} : voir vos favoris`)}}}
