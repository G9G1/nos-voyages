/* Mêmes rubriques, dans le même ordre, sur la fiche écrite et la fiche automatique */
const FICHE6=(()=>{
  /* vraies vidéos TikTok de la fiche, puis recherches YouTube */
  function vids(d,name){
    const n=Math.max(1,days(S.dep,S.ret))+1,t=d?d.a.filter(a=>a[4]):[];
    return (t.length?`<p class="pn"><b>TikTok</b> : une vidéo par lieu</p><div class="sites">${t.map(a=>SITE(a[4],'▶ '+a[0],a[1])).join('')}</div>`:'')
      +`<p class="pn" style="margin-top:12px"><b>YouTube</b></p><div class="sites">${SITE(L.yt(d?d.vq:name+' vlog voyage'),'Vlogs','Le voyage filmé par des voyageurs')}${SITE(L.yt(name+' que faire'),'Que faire','Les idées de visites')}${SITE(L.yt(name+' itinéraire '+n+' jours'),'Itinéraire '+n+' jours','À la durée de votre voyage')}</div>`;
  }
  /* hôtels choisis de la fiche écrite */
  const picked=(d,rooms)=>d&&d.h.length?`<p class="pn"><b>Notre sélection</b></p>${d.h.map(([n,c,st,s])=>`<div class="ht"><b>${esc(n)}</b><small>${st?`<span class="stars">${'★'.repeat(st)}</span> · `:''}${esc(c)} · ${esc(s)}</small><div class="lk">${A(L.bk(n+', '+c,S,rooms),'Booking')}${A(L.map(n+' '+c),'Carte')}</div></div>`).join('')}<p class="pn" style="margin-top:14px"><b>Tous les sites pour réserver</b></p>`:'';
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
  return out.map(g=>`<div class="ps gemp"><span class="pl">${g.t==='r'?'🍽 Local':'💎 À côté'}</span><div><span><b>${esc(g.n)}</b>, ${esc(g.z)}${g.p?` · ${esc(g.p)}`:''}</span><small>${esc(String(g.w).split(/(?<=[.!?])\s/)[0])}</small><span class="lk">${A(L.map(g.n+' '+g.z),'Carte')}</span></div></div>`).join('');
}
{const _rd=renderDest;renderDest=function(id){const r=_rd(id);const d=D.find(x=>x.id===id);if(!d)return r;
  FICHE6.fill('d',FICHE6.ctxOf(d),d,d.n);$('dSkiBox').hidden=true;
  LIVE.geo(d.city,d.cc).then(g=>{if(!g||curD!==d)return;FICHE6.fill('d',FICHE6.ctxOf(d,g),d,d.n);
    const sr=skiNear(g.lat,g.lon,d.city);$('dSkiBox').hidden=!sr;if(sr){$('dSki').innerHTML=skiPanel(sr,S);$('dSki').onchange=e=>{if(e.target.matches('[data-rent]')){S.skiRent=e.target.checked;store.set('search',S);syncForm()}}}}).catch(()=>{});
  return r}}
{const _rq=renderQuery;renderQuery=async function(q){const h=location.hash;const r=await _rq(q);if(!curQ||location.hash!==h)return r;const c=curQ,d=c.d;
  FICHE6.fill('q',d?FICHE6.ctxOf(d,c.lat!=null?c:null):{key:'q-'+norm(c.name),city:c.name,cc:c.cc,lat:c.lat,lon:c.lon,near:c.near,train:c.train,rooms:c.rooms,car:{need:c.near?'Venir avec sa voiture ou louer sur place':'',txt:''}},d,c.title||c.name);
  fillBox('qGem',d?gemsHTML(d):'');
  const bk=l=>{if(curQ!==c)return;const acts=(l||[]).map((x,i)=>({n:x.n,sub:x.d||'',q:x.n+' '+c.name,key:'q'+i}));const L2=bookList(null,acts,S.dep).filter(x=>x.lead>=7);fillBox('qBk',L2.length?`<p class="pn">Pour un départ le ${fmtDay(S.dep)}, ces visites sont à réserver bien avant :</p><ul class="bkls">${bookRows(L2,c.name)}</ul>`:'')};
  if(d)fillBox('qBk',destBookHTML(d));else{fillBox('qBk','');if(c.lat!=null)sights(c.lat,c.lon,c.name).then(bk).catch(()=>{})}
  return r}}
