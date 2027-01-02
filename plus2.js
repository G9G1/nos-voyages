/* Fiche écrite ou automatique (au choix, avec comparaison), comparateur de dates, mode « je suis sur place » */

/* ---------- fiche écrite / fiche automatique ---------- */
const findWritten=(name,cc)=>{const n=norm(String(name||'').split('~')[0]);if(SKI.some(x=>norm(x.n)===n&&!SKIFICHE[x.id]))return;/* station sans fiche à elle : prix et infos de ski */return D.find(x=>norm(x.city)===n||norm(x.n)===n||norm(x.n.split(/\s*[+–-]\s*/)[0])===n)};
/* lieu consulté sans fiche écrite : ajouté tout seul à la liste des prochaines fiches (une fois par lieu, sans identifiant de personne) */
function askFiche(name,cc){if(!fb||!user||!name)return;const k=norm(name).replace(/[^a-z0-9]+/g,'-').slice(0,60),D0=store.get('asked',{});if(D0[k])return;D0[k]=1;store.set('asked',D0);
  fb.fs.setDoc(fb.fs.doc(fb.db,'requests',k),{place:String(name).slice(0,60),cc:String(cc||'').slice(0,2),t:Date.now()}).catch(()=>{})}
function kindSwitch(id,cur,d,name,cc){
  const el=$(id);if(!el)return;el.parentNode.querySelectorAll('.ksw').forEach(x=>x.remove());
  if(!d){askFiche(name,cc);return} // pas de fiche écrite : on affiche simplement la fiche, et le lieu passe en tête des prochaines à écrire
  const auto='#q-'+E(d?d.city:name)+'~'+(d?d.cc+'~'+d.id:cc);
  const h=`<div class="ksw" role="group" aria-label="Type de fiche">
    <a href="${d?'#d-'+d.id:'#'}" class="${cur==='w'?'on':''}${!d?' off':''}" data-kw="${d?'':'ask'}">✍ Fiche écrite${d?'':' (à demander)'}</a>
    <a href="${auto}" class="${cur==='a'?'on':''}">✨ Fiche automatique</a>
    ${d?`<button type="button" class="kcmp" data-kc="${esc(d.id)}">⇄ Comparer les deux</button>`:''}
    <button type="button" class="itip" aria-label="Que veulent dire ces boutons ?" aria-expanded="false">i<span class="tipb" role="tooltip"><b>✍ Fiche écrite</b> : programme rédigé et vérifié à la main, jour par jour, avec les vraies durées, les réservations à faire et des hôtels choisis.${d?'':' Pas encore disponible pour ce lieu : cliquez pour la demander, elle sera ajoutée lors d\'une prochaine mise à jour.'}<br><b>✨ Fiche automatique</b> : construite automatiquement à partir des lieux les plus connus et des activités du coin. Plus d'idées, mais moins précise.${d?'<br><b>⇄ Comparer les deux</b> : affiche les deux programmes côte à côte, jour par jour, pour choisir.':''}</span></button></div>`;
  el.insertAdjacentHTML('beforebegin',h);
}
document.addEventListener('click',async e=>{
  const c=e.target.closest('[data-kc]');if(c)compareKinds(D.find(x=>x.id===c.dataset.kc));
});
async function compareKinds(d){
  let ov=$('kcOv');if(!ov){ov=document.createElement('div');ov.id='kcOv';ov.className='dlg';ov.innerHTML='<div class="kcbox"><button type="button" class="ax" aria-label="Fermer">×</button><h2 id="kcH"></h2><div id="kcB"></div></div>';document.body.appendChild(ov);ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('.ax'))ov.hidden=true})}
  ov.hidden=false;$('kcH').textContent=`${d.n} : fiche écrite ou automatique ?`;$('kcB').innerHTML='<p class="mut">Construction de la fiche automatique…</p>';
  const W=programme(d,S);
  let g=null,sg=[],vy=null;try{g=await LIVE.geo(d.city,d.cc);[sg,vy]=await Promise.all([g?sights(g.lat,g.lon,d.city).catch(()=>[]):[],LIVE.voyage(d.city).catch(()=>null)])}catch(x){}
  const A=FICHE.plan(d.city,g,sg,vy,S);
  const wr=x=>`<b>${esc(x.t)}</b>${x.slots&&x.slots.length?`<ul>${x.slots.map(z=>`<li><span>${esc(z.l)}</span>${esc(z.t)}</li>`).join('')}</ul>`:x.s?`<small>${esc(x.s)}</small>`:''}`;
  const au=x=>`<b>${esc(x.acts&&x.acts.length?x.acts.map(a=>a.n).join(', '):x.t)}</b>${x.s?`<small>${esc(x.s)}</small>`:''}`;
  const n=Math.max(W.list.length,A.L.length);let rows='';
  for(let i=0;i<n;i++){const w=W.list[i],a=A.L[i],dd=(w||a).day;rows+=`<div class="kcrow"><div class="kcd"><b>Jour ${i+1}</b><small>${fmtDay(dd)}</small></div><div class="kcw">${w?wr(w):'<span class="mut">—</span>'}</div><div class="kca">${a?au(a):'<span class="mut">—</span>'}</div></div>`}
  const e=estFor(d,S);
  $('kcB').innerHTML=`<div class="kchead"><span></span><div class="kcw">✍ Fiche écrite<small>Vérifiée à la main</small></div><div class="kca">✨ Fiche automatique<small>Idées selon les lieux connus</small></div></div><div class="kct">${rows}</div>
    <div class="kcn"><div><b>Fiche écrite</b><small>Programme vérifié à la main, durées réelles, réservations signalées, hôtels choisis. Budget estimé : ≈ ${eur(e.tot)}.</small></div>
    <div><b>Fiche automatique</b><small>Construite à partir des lieux les plus connus autour de ${esc(d.city)} : plus d'idées, moins de précision sur les durées et les réservations.</small></div></div>
    <div class="abtn" style="margin-top:12px"><a class="btn pri" href="#d-${d.id}">Garder la fiche écrite</a><a class="btn" href="#q-${E(d.city)}~${d.cc}~${d.id}">Ouvrir la fiche automatique</a></div>`;
  ov.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>ov.hidden=true));
}

/* ---------- comparateur de dates (fiches écrites) ---------- */
async function datesFill(id,estFn,d){
  const el=$(id);if(!el)return;const n=Math.max(1,days(S.dep,S.ret));const rows=[];const k=el.dataset.k=S.dep+S.ret+S.pax+S.bud+location.hash;
  for(const w of [-14,-7,0,7,14,21]){const dep=addDays(S.dep,w),ret=addDays(dep,n);if(dep<todayStr())continue;
    let r=null;try{r=await estFn(Object.assign({},S,{dep,ret}))}catch(x){}if(!r||!r.tot)continue;
    const m=pd(dep).getMonth()+1;rows.push({w,dep,ret,tot:Math.round(r.tot),h:holOver(dep,ret),seas:d?(d.best.includes(m)?'Idéale':d.ok.includes(m)?'Correcte':'⚠ '+whyOff(d,m)):'',temp:d?d.t[m-1]:null})}
  if(el.dataset.k!==k)return;
  if(!rows.length){el.innerHTML=holTable()||'<p class="mut">Comparaison indisponible pour le moment.</p>';return}
  const min=Math.min(...rows.map(r=>r.tot));const cur=rows.find(r=>r.w===0);
  el.innerHTML=`<div class="dcmp">${rows.map(r=>`<button type="button" class="dcr${r.w===0?' cur':''}${r.tot===min?' best':''}" data-dd="${r.dep}|${r.ret}">
    <b>${r.w===0?'Vos dates':r.w>0?'+'+r.w/7+' sem.':r.w/7+' sem.'}</b><small>${fmtDay(r.dep)} → ${fmtDay(r.ret)}</small>
    <span class="dp">≈ ${eur(r.tot)}</span>${cur&&r.w!==0?(r.tot===cur.tot?'<span class="dd">Même prix</span>':`<span class="dd ${r.tot<cur.tot?'dn':'up'}">${r.tot<cur.tot?'−':'+'}${eur(Math.abs(r.tot-cur.tot))}</span>`):''}
    <small>${r.h?(r.h.length?'🔴 Vacances '+zonesTxt(r.h.map(x=>x.z)):'🟢 Hors vacances (A, B, C)'):''}</small>${r.seas?`<small>${r.seas} · ${r.temp} °C</small>`:''}</button>`).join('')}</div>
    <p class="pn" style="margin-top:8px">Même durée (${n} nuits), même nombre de voyageurs, même calcul que l'estimation du haut de la page. Les vols et hôtels coûtent plus cher pendant les vacances scolaires et en haute saison. Cliquez sur une période pour l'appliquer.</p>${holTable()}`;
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-dd]');if(!b)return;const [dep,ret]=b.dataset.dd.split('|');S.dep=dep;S.ret=ret;store.set('search',S);if(typeof syncForm==='function')syncForm();route(true);toast('Dates appliquées : '+fmt(dep)+' → '+fmt(ret))});

/* ---------- mode « je suis sur place » ---------- */
const PHR={
 en:['Hello','Thank you','Please','How much is it?','Where are the toilets?','The bill, please','I don\'t speak English well','Help!','A pharmacy?','Water, please'],
 es:['Hola','Gracias','Por favor','¿Cuánto cuesta?','¿Dónde está el baño?','La cuenta, por favor','No hablo bien español','¡Ayuda!','¿Una farmacia?','Agua, por favor'],
 it:['Buongiorno','Grazie','Per favore','Quanto costa?','Dov\'è il bagno?','Il conto, per favore','Non parlo bene italiano','Aiuto!','Una farmacia?','Acqua, per favore'],
 pt:['Olá','Obrigado / Obrigada','Por favor','Quanto custa?','Onde fica a casa de banho?','A conta, por favor','Não falo bem português','Socorro!','Uma farmácia?','Água, por favor'],
 de:['Hallo','Danke','Bitte','Wie viel kostet das?','Wo ist die Toilette?','Die Rechnung, bitte','Ich spreche nicht gut Deutsch','Hilfe!','Eine Apotheke?','Wasser, bitte'],
 nl:['Hallo','Dank je','Alstublieft','Hoeveel kost het?','Waar is het toilet?','De rekening, alstublieft','Ik spreek geen Nederlands','Help!','Een apotheek?','Water, alstublieft'],
 el:['Γεια σας (yassas)','Ευχαριστώ (efcharistó)','Παρακαλώ (parakaló)','Πόσο κάνει; (póso káni)','Πού είναι η τουαλέτα; (pou íne i toualéta)','Τον λογαριασμό (ton logariasmó)','Δεν μιλάω ελληνικά (den miláo elliniká)','Βοήθεια! (voíthia)','Φαρμακείο; (farmakío)','Νερό (neró)'],
 hr:['Bok / Dobar dan','Hvala','Molim','Koliko košta?','Gdje je WC?','Račun, molim','Ne govorim hrvatski','Upomoć!','Ljekarna?','Voda, molim'],
 pl:['Dzień dobry','Dziękuję','Proszę','Ile to kosztuje?','Gdzie jest toaleta?','Rachunek, proszę','Nie mówię po polsku','Pomocy!','Apteka?','Woda, proszę'],
 cs:['Dobrý den','Děkuji','Prosím','Kolik to stojí?','Kde je toaleta?','Účet, prosím','Nemluvím česky','Pomoc!','Lékárna?','Voda, prosím'],
 hu:['Jó napot','Köszönöm','Kérem','Mennyibe kerül?','Hol van a mosdó?','A számlát, kérem','Nem beszélek magyarul','Segítség!','Gyógyszertár?','Vizet kérek'],
 tr:['Merhaba','Teşekkürler','Lütfen','Ne kadar?','Tuvalet nerede?','Hesap, lütfen','Türkçe bilmiyorum','İmdat!','Eczane?','Su, lütfen'],
 ar:['مرحبا (marhaba)','شكرا (choukran)','من فضلك (min fadlak)','بكم؟ (bikam)','أين الحمام؟ (ayna al-hammam)','الحساب (al-hisab)','لا أتكلم العربية (la atakallam al-arabiya)','النجدة! (an-najda)','صيدلية؟ (saydaliya)','ماء (ma\')'],
 ja:['こんにちは (konnichiwa)','ありがとう (arigatō)','お願いします (onegaishimasu)','いくらですか (ikura desu ka)','トイレはどこですか (toire wa doko desu ka)','お会計お願いします (o-kaikei onegaishimasu)','日本語が話せません (nihongo ga hanasemasen)','助けて！ (tasukete)','薬局は？ (yakkyoku wa)','お水をください (o-mizu o kudasai)'],
 ko:['안녕하세요 (annyeonghaseyo)','감사합니다 (gamsahamnida)','주세요 (juseyo)','얼마예요? (eolmayeyo)','화장실이 어디예요? (hwajangsil-i eodiyeyo)','계산서 주세요 (gyesanseo juseyo)','한국어 못해요 (hangugeo mothaeyo)','도와주세요! (dowajuseyo)','약국? (yakguk)','물 주세요 (mul juseyo)'],
 th:['สวัสดี (sawasdee)','ขอบคุณ (khop khun)','กรุณา (karuna)','เท่าไหร่ (tao rai)','ห้องน้ำอยู่ที่ไหน (hong nam yu tee nai)','เช็คบิล (check bin)','พูดไทยไม่ได้ (pood thai mai dai)','ช่วยด้วย (chuay duay)','ร้านขายยา (ran kai ya)','น้ำเปล่า (nam plao)'],
 vi:['Xin chào','Cảm ơn','Làm ơn','Bao nhiêu tiền?','Nhà vệ sinh ở đâu?','Tính tiền','Tôi không nói tiếng Việt','Cứu tôi!','Hiệu thuốc?','Nước, làm ơn'],
 id:['Halo','Terima kasih','Tolong','Berapa harganya?','Di mana toilet?','Minta bon','Saya tidak bisa bahasa Indonesia','Tolong!','Apotek?','Air, tolong'],
 zh:['你好 (nǐ hǎo)','谢谢 (xièxie)','请 (qǐng)','多少钱？ (duōshao qián)','厕所在哪里？ (cèsuǒ zài nǎlǐ)','买单 (mǎidān)','我不会说中文 (wǒ bú huì shuō zhōngwén)','救命！ (jiùmìng)','药店？ (yàodiàn)','水 (shuǐ)'],
 sw:['Jambo / Habari','Asante','Tafadhali','Bei gani?','Choo kiko wapi?','Bili, tafadhali','Sisemi Kiswahili','Msaada!','Duka la dawa?','Maji, tafadhali'],
 hi:['नमस्ते (namaste)','धन्यवाद (dhanyavaad)','कृपया (kripya)','कितने का है? (kitne ka hai)','शौचालय कहाँ है? (shauchalay kahan hai)','बिल दीजिए (bill dijiye)','मैं हिंदी नहीं बोलता (main hindi nahin bolta)','बचाओ! (bachao)','दवाखाना? (davakhana)','पानी (paani)'],
 is:['Halló','Takk','Vinsamlegast','Hvað kostar þetta?','Hvar er klósettið?','Reikninginn, takk','Ég tala ekki íslensku','Hjálp!','Apótek?','Vatn, takk']};
const PHFR=['Bonjour','Merci','S\'il vous plaît','Combien ça coûte ?','Où sont les toilettes ?','L\'addition, s\'il vous plaît','Je ne parle pas bien la langue','À l\'aide !','Une pharmacie ?','De l\'eau, s\'il vous plaît'];
const LANG={NI:'es',PY:'es',BB:'en',MN:'mn',CW:'nl',CI:'fr',GH:'en',RW:'en',BW:'en',ZM:'en',FJ:'en',ZW:'en',NA:'en',PR:'es',SV:'es',AW:'nl',MK:'mk',GB:'en',IE:'en',US:'en',CA:'en',AU:'en',NZ:'en',ZA:'en',MT:'en',IN:'hi',MU:'en',MV:'en',SC:'en',JM:'en',ES:'es',MX:'es',AR:'es',CL:'es',CO:'es',PE:'es',CR:'es',CU:'es',DO:'es',EC:'es',BO:'es',UY:'es',PA:'es',GT:'es',AD:'es',IT:'it',SM:'it',PT:'pt',BR:'pt',CV:'pt',DE:'de',AT:'de',CH:'de',NL:'nl',BE:'nl',GR:'el',CY:'el',HR:'hr',ME:'hr',BA:'hr',RS:'hr',SI:'hr',PL:'pl',CZ:'cs',SK:'cs',HU:'hu',TR:'tr',MA:'ar',TN:'ar',EG:'ar',JO:'ar',AE:'ar',OM:'ar',QA:'ar',SA:'ar',JP:'ja',KR:'ko',TH:'th',VN:'vi',ID:'id',CN:'zh',TW:'zh',HK:'zh',SG:'zh',TZ:'sw',KE:'sw',IS:'is',KH:'en',LK:'en',NP:'en'};
async function onsite(){
  let ov=$('osOv');if(!ov){ov=document.createElement('div');ov.id='osOv';ov.className='dlg';ov.innerHTML='<div class="osbox"><button type="button" class="ax" aria-label="Fermer">×</button><h2>📍 Je suis sur place</h2><div id="osB"></div></div>';document.body.appendChild(ov);ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('.ax'))ov.hidden=true})}
  ov.hidden=false;$('osB').innerHTML='<p class="mut">Localisation… autorisez l\'accès à votre position.</p>';
  let pos=null;try{pos=await new Promise((ok,ko)=>navigator.geolocation.getCurrentPosition(p=>ok(p.coords),ko,{enableHighAccuracy:true,timeout:12000,maximumAge:120000}))}catch(e){}
  const t=trips[location.hash.slice(3)];let cc=t&&(t.cc||(D.find(x=>x.id===t.dest)||{}).cc)||'';
  let here=null;if(pos){try{const r=await (await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=16&accept-language=fr&lat=${pos.latitude}&lon=${pos.longitude}`)).json();const a=r&&r.address;if(a){here=[a.road,a.city||a.town||a.village].filter(Boolean).join(', ');if(a.country_code)cc=a.country_code.toUpperCase()}}catch(e){}}
  const ll=pos?`${pos.latitude},${pos.longitude}`:'';
  const near=(q,ic,l)=>`<a class="osl" href="${pos?`https://www.google.com/maps/search/${E(q)}/@${ll},15z`:L.map(q)}" target="_blank" rel="noopener"><span>${ic}</span><b>${l}</b></a>`;
  let em='';try{if(cc){const f=await FICHE.infoHTML(cc,'',todayStr());const m=f.match(/Urgences<\/b><small>([^<]+)/);if(m)em=m[1]}}catch(e){}
  const lg=LANG[cc];const ph=lg&&PHR[lg];
  $('osB').innerHTML=`${pos?`<p class="pn">Vous êtes vers ${esc(here||'votre position')} · <a href="https://www.google.com/maps/@${ll},16z" target="_blank" rel="noopener">voir sur la carte</a></p>`:'<p class="warn">Position non disponible : les recherches se font sans localisation.</p>'}
    ${em?`<a class="osem" href="tel:${esc(em.split(' ')[0].replace(/[^0-9+]/g,''))}">🚑 Urgences : <b>${esc(em)}</b></a>`:'<a class="osem" href="tel:112">🚑 Urgences : <b>112</b> (Europe)</a>'}
    <div class="osg">${near('pharmacie','💊','Pharmacie')}${near('distributeur de billets','🏧','Distributeur')}${near('restaurant','🍽','Restos')}${near('café','☕','Café')}${near('supermarché','🛒','Supermarché')}${near('hôpital','🏥','Hôpital')}${near('toilettes publiques','🚻','Toilettes')}${near('station-service','⛽','Essence')}</div>
    ${cc?`<h3>Infos pratiques</h3><div id="osI"></div>`:''}
    ${ph?`<h3>Phrases utiles</h3><ul class="osp">${PHFR.map((f,i)=>`<li><small>${esc(f)}</small><b>${esc(ph[i])}</b></li>`).join('')}</ul>`:''}
    <p class="pn">Les adresses s'ouvrent dans Google Maps avec les horaires et notes à jour.</p>`;
  if(cc&&$('osI'))FICHE.infoHTML(cc,'',todayStr()).then(x=>{if($('osI'))$('osI').innerHTML=x.replace(/<p class="pn"[\s\S]*$/,'')}).catch(()=>{});
}
document.addEventListener('click',e=>{if(e.target.closest('[data-onsite]'))onsite()});

/* ---------- branchements ---------- */
{const _rd=renderDest;renderDest=function(id){const r=_rd(id);const d=D.find(x=>x.id===id);if(d){setTimeout(()=>kindSwitch('dFav','w',d),0)}return r}}
{const _rq=renderQuery;renderQuery=async function(q){const r=await _rq(q);if(curQ){const d=curQ.d;kindSwitch('qFav','a',d,curQ.name,curQ.cc)}return r}}
{const _rt=renderTrip;renderTrip=function(id){const r=_rt(id);const t=trips[id],el=$('tInfo');if(t&&el){const d=D.find(x=>x.id===t.dest);const cc=t.cc||(d&&d.cc)||'';if(cc&&el.dataset.cc!==cc+t.dep){el.dataset.cc=cc+t.dep;el.innerHTML='<p class="mut">Chargement…</p>';FICHE.infoHTML(cc,'',t.dep||todayStr()).then(x=>{if(el.dataset.cc===cc+t.dep)el.innerHTML=x}).catch(()=>el.innerHTML='')}else if(!cc)el.closest('.box').hidden=true}const s=$('vT').querySelector('.tstrip');if(s&&!s.querySelector('[data-onsite]'))s.insertAdjacentHTML('beforeend','<button type="button" class="btn sm" data-onsite>📍 Je suis sur place</button>');return r}}

/* ---------- bulles d'information (i) ---------- */
let tipEl=null,tipFor=null;
function tipShow(t){if(!tipEl){tipEl=document.createElement('div');tipEl.id='tipPortal';tipEl.setAttribute('role','tooltip');document.body.appendChild(tipEl)}
  tipEl.innerHTML=t.querySelector('.tipb').innerHTML;tipFor=t;const r=t.getBoundingClientRect(),w=Math.min(330,innerWidth-24);tipEl.style.width=w+'px';
  let l=Math.max(12,Math.min(r.left+r.width/2-w/2,innerWidth-w-12));let top=r.bottom+10;tipEl.classList.remove('up');
  tipEl.style.left=l+'px';tipEl.style.top=top+'px';tipEl.style.setProperty('--ax',(r.left+r.width/2-l-6)+'px');
  requestAnimationFrame(()=>{const h=tipEl.offsetHeight;if(top+h>innerHeight-8&&r.top-h-10>8){tipEl.style.top=(r.top-h-10)+'px';tipEl.classList.add('up')}tipEl.classList.add('on')});
  t.classList.add('open');t.setAttribute('aria-expanded','true')}
function tipHide(){if(tipEl)tipEl.classList.remove('on');if(tipFor){tipFor.classList.remove('open');tipFor.setAttribute('aria-expanded','false')}tipFor=null}
document.addEventListener('click',e=>{const t=e.target.closest('.itip');if(t){e.preventDefault();e.stopPropagation();if(tipFor===t&&!matchMedia('(hover:hover)').matches)tipHide();else tipShow(t);return}if(!e.target.closest('#tipPortal'))tipHide()},true);
document.addEventListener('mouseover',e=>{if(!matchMedia('(hover:hover)').matches)return;const t=e.target.closest('.itip');if(t&&t!==tipFor)tipShow(t)});
document.addEventListener('mouseout',e=>{if(!matchMedia('(hover:hover)').matches)return;const t=e.target.closest('.itip');if(t&&!t.contains(e.relatedTarget))tipHide()});
addEventListener('scroll',tipHide,{passive:true});addEventListener('keydown',e=>{if(e.key==='Escape')tipHide()});
