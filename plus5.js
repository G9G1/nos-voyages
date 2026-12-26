/* Vol en direct (AirLabs, clé gratuite de l'utilisateur) */
const FLK='airlabsKey';
const flNums=t=>{const o=[];for(const it of (t.items||[]).filter(i=>i.type==='Vol')){const s=((it.name||'')+' '+(it.ref||'')).toUpperCase();const m=s.match(/\b([A-Z][A-Z0-9]|[0-9][A-Z])\s?(\d{1,4})\b/);if(m&&!o.includes(m[1]+m[2]))o.push(m[1]+m[2])}return o};
const FST={scheduled:['Prévu','#9aa'],active:['En vol','#3c8de0'],'en-route':['En vol','#3c8de0'],landed:['Atterri','#3fbf73'],cancelled:['Annulé','#e0664a'],diverted:['Dérouté','#e0664a'],incident:['Incident','#e0664a']};
const flHm=s=>s?String(s).slice(11,16):'';const flMins=(a,b)=>a&&b?Math.round((new Date(a.replace(' ','T'))-new Date(b.replace(' ','T')))/60000):null;
let flTimer=null;
function pickFlight(t){const L=flNums(t);if(!L.length)return null;const td=todayStr();
  if(t.ret&&L.length>1&&td>=addDays(t.ret,-1))return {f:L[L.length-1],d:t.ret,k:'retour'};return {f:L[0],d:t.dep,k:'aller'}}
async function flFetch(f){const key=store.get(FLK,'');if(!key)return {err:'key'};
  try{const j=await (await fetch(`https://airlabs.co/api/v9/flight?flight_iata=${E(f)}&api_key=${E(key)}`)).json();if(j.error)return {err:j.error.code==='unknown_api_key'?'badkey':j.error.message||'err'};return {r:j.response}}catch(e){return {err:'net'}}}
async function renderFlight(id,force){
  const t=trips[id],el=$('tFl');if(!t||!el)return;const box=el.closest('.box');
  const L=flNums(t);const p=pickFlight(t);const key=store.get(FLK,'');
  const sel=store.get('flSel:'+id,'')||(p&&p.f)||'';
  if(!L.length&&!sel){box.hidden=false;el.innerHTML=`<p class="pn">Ajoutez votre vol dans Réservations (type « Vol », avec le numéro, ex. « Luxair LG 4721 ») ou tapez-le ici :</p><div class="flin"><input id="flIn" placeholder="Ex. LG4721" maxlength="8"><button class="btn sm" id="flGo">Suivre</button></div>`;return}
  box.hidden=false;const links=`<div class="lk">${A('https://www.flightradar24.com/data/flights/'+sel.toLowerCase(),'Flightradar24')}${A('https://www.flightaware.com/live/flight/'+sel,'FlightAware')}</div>`;
  const keyForm=`<details class="flk"${key?'':' open'}><summary>${key?'Clé AirLabs enregistrée sur cet appareil':'Activer l\'heure, la porte et le retard en direct (gratuit)'}</summary>
    <ol><li>Créez un compte gratuit sur ${A('https://airlabs.co/signup','airlabs.co')} (plan Free).</li><li>Dans votre tableau de bord, copiez votre « API Key ».</li><li>Collez-la ici. Elle reste uniquement sur cet appareil.</li></ol>
    <div class="flin"><input id="flKey" type="password" autocomplete="off" placeholder="Votre clé API AirLabs" value=""><button class="btn sm" id="flKs">Enregistrer</button>${key?'<button class="btn sm" id="flKx">Retirer</button>':''}</div></details>`;
  const head=`<div class="flh"><b>✈ ${esc(sel)}</b>${p&&p.f===sel?`<small>Vol ${p.k} · ${fmtDay(p.d)}</small>`:''}<span class="flsp"></span><div class="flin"><input id="flIn" value="${esc(sel)}" maxlength="8" aria-label="Numéro de vol"><button class="btn sm" id="flGo">↻</button></div></div>`;
  if(!key){el.innerHTML=head+'<p class="pn">Sans clé, ouvrez le suivi en direct avec ces liens :</p>'+links+keyForm;return}
  const near=p&&Math.abs(days(todayStr(),p.d))<=1;
  if(!near&&!force){el.innerHTML=head+`<p class="pn">Le suivi en direct démarre la veille du vol et se met à jour toutes les 5 minutes quand la page est ouverte.</p><button class="btn sm" id="flNow">Vérifier maintenant</button>`+links+keyForm;return}
  el.innerHTML=head+'<p class="mut">Recherche du vol…</p>';
  const {r,err}=await flFetch(sel);
  if(err){el.innerHTML=head+`<p class="warn">${err==='badkey'?'Clé AirLabs refusée : vérifiez-la.':err==='net'?'Pas de réseau : utilisez les liens ci-dessous.':'Vol introuvable pour le moment (il apparaît en général 1 à 2 jours avant).'}</p>`+links+keyForm;return}
  if(!r||!r.flight_iata){el.innerHTML=head+'<p class="warn">Vol introuvable pour le moment (il apparaît en général 1 à 2 jours avant).</p>'+links+keyForm;return}
  const s=FST[r.status]||[r.status||'—','#9aa'];
  const depD=r.dep_delayed??flMins(r.dep_actual||r.dep_estimated,r.dep_time),arrD=r.arr_delayed??r.delayed??flMins(r.arr_actual||r.arr_estimated,r.arr_time);
  const dly=arrD!=null?arrD:depD;const wrongDay=p&&r.dep_time&&r.dep_time.slice(0,10)!==p.d&&Math.abs(days(r.dep_time.slice(0,10),p.d))>1;
  const tm=(sch,est,act)=>`<b>${flHm(act||est||sch)||'—'}</b>${(act||est)&&flHm(act||est)!==flHm(sch)?`<s>${flHm(sch)}</s>`:''}`;
  const comp=r.status==='cancelled'||(arrD!=null&&arrD>=180);
  el.innerHTML=head+`<div class="flc">
    <div class="fls" style="background:${s[1]}">${s[0]}${dly>=15&&r.status!=='cancelled'?` · ${dly>=60?Math.floor(dly/60)+' h '+String(dly%60).padStart(2,'0'):dly+' min'} de retard`:dly!=null&&dly<15&&r.status!=='cancelled'?' · à l\'heure':''}</div>
    <div class="flr"><div><small>Départ ${esc(r.dep_iata||'')}</small>${tm(r.dep_time,r.dep_estimated,r.dep_actual)}<small>${r.dep_terminal?'Terminal '+esc(r.dep_terminal):''}${r.dep_gate?' · Porte <b>'+esc(r.dep_gate)+'</b>':''}</small></div><span>→</span>
    <div><small>Arrivée ${esc(r.arr_iata||'')}</small>${tm(r.arr_time,r.arr_estimated,r.arr_actual)}<small>${r.arr_terminal?'Terminal '+esc(r.arr_terminal):''}${r.arr_baggage?' · Bagages tapis '+esc(r.arr_baggage):''}</small></div></div>
    <small class="mut">Heures locales de chaque aéroport · mis à jour à ${new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}${r.dep_gate?'':' · porte pas encore annoncée'}</small>
    ${wrongDay?`<p class="warn">Ces informations concernent le vol du ${fmtDay(r.dep_time.slice(0,10))}, pas celui de votre voyage.</p>`:''}
    ${comp?`<div class="flcomp"><b>${r.status==='cancelled'?'Vol annulé':'Plus de 3 h de retard à l\'arrivée'}</b> : vous avez peut-être droit à 250 à 600 € par personne.<button class="btn pri sm" id="flInd">Calculer mon indemnisation</button></div>`:''}</div>`+links+keyForm;
  el.dataset.r=JSON.stringify({dep:r.dep_iata,arr:r.arr_iata,st:r.status,arrD,d:(r.dep_time||'').slice(0,10),f:sel});
  const prev=store.get('flLast:'+sel,null),now={st:r.status,gate:r.dep_gate||'',d:dly>=15?Math.round(dly/15):0};
  if(prev&&(prev.st!==now.st||prev.gate!==now.gate||prev.d!==now.d)&&'Notification' in window&&Notification.permission==='granted'){
    const msg=`${sel} : ${s[0]}${now.gate&&prev.gate!==now.gate?' · porte '+now.gate:''}${dly>=15?' · '+dly+' min de retard':''}`;try{navigator.serviceWorker.ready.then(g=>g.showNotification('Ailleurs',{body:msg,icon:'icon-192.png',tag:'fl'+sel,data:{h:'#t-'+id}}))}catch(e){}}
  store.set('flLast:'+sel,now);
  clearTimeout(flTimer);if(near&&r.status!=='landed'&&r.status!=='cancelled')flTimer=setTimeout(()=>{if(location.hash==='#t-'+id&&!document.hidden)renderFlight(id,true)},5*60*1000);
}
document.addEventListener('click',e=>{const id=location.hash.slice(3);if(!/^#t-/.test(location.hash))return;
  if(e.target.closest('#flGo')){const v=($('flIn').value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(v){store.set('flSel:'+id,v);renderFlight(id,true)}}
  if(e.target.closest('#flNow'))renderFlight(id,true);
  if(e.target.closest('#flKs')){const v=($('flKey').value||'').trim();if(v.length<10){toast('Clé trop courte.');return}store.set(FLK,v);toast('Clé enregistrée sur cet appareil.');renderFlight(id,true)}
  if(e.target.closest('#flKx')){localStorage.removeItem(FLK);renderFlight(id)}
  if(e.target.closest('#flInd')){const r=JSON.parse($('tFl').dataset.r||'{}');indemOpen(id);const F=$('inF');if(r.dep)F.from.value=r.dep;if(r.arr)F.to.value=r.arr;F.fl.value=r.f||'';if(r.d)F.dt.value=r.d;
    if(r.st==='cancelled'){F.pb.value='a'}else{F.pb.value='r';F.del.value=r.arrD>=240?'4':'3'}F.pb.dispatchEvent(new Event('change'))}
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&/^#t-/.test(location.hash)){const id=location.hash.slice(3),t=trips[id],p=t&&pickFlight(t);if(p&&Math.abs(days(todayStr(),p.d))<=1)renderFlight(id,true)}});
{const _rt=renderTrip;let last='';renderTrip=function(id){const r=_rt(id);const t=trips[id];if(t){const k=id+JSON.stringify(flNums(t))+t.dep+t.ret;if(k!==last){last=k;renderFlight(id)}}return r}}
