/* Paramètres : compte (mot de passe, double authentification), préférences, données */
(()=>{
  const dlg=$('acct');if(!dlg)return;
  const msg=(id,t,ok)=>{const e=$(id);e.textContent=t;e.className='amsg'+(ok?' ok':'')};
  const err=e=>{const c=(e&&e.code||'').replace('auth/','');return c==='wrong-password'||c==='invalid-credential'||c==='invalid-login-credentials'?'Mot de passe actuel incorrect.':c==='weak-password'||c==='password-does-not-meet-requirements'?'Mot de passe trop faible : suivez la liste sous le mot de passe.':c==='too-many-requests'?'Trop d\'essais, réessayez dans quelques minutes.':c==='invalid-verification-code'?'Code incorrect.':c==='operation-not-allowed'||c==='admin-restricted-operation'||c==='unsupported-first-factor'?'La double authentification n\'est pas encore activée sur le site.':c==='requires-recent-login'?'Par sécurité, retapez votre mot de passe actuel.':'Erreur ('+(c||'inconnue')+').'};
  const reauth=async pw=>{const u=fb.auth.currentUser;await fb.au.reauthenticateWithCredential(u,fb.au.EmailAuthProvider.credential(u.email,pw))};
  function open(){
    if(!fb||!user){$('login').hidden=false;return}
    $('aEmail').textContent=user.email||'';$('aLast').textContent=user.metadata&&user.metadata.lastSignInTime?new Date(user.metadata.lastSignInTime).toLocaleString('fr-FR',{dateStyle:'long',timeStyle:'short'}):'';
    ['aPw0','aPw1','aPw2','aMfaPw','aMfaCode'].forEach(i=>$(i).value='');['aPwMsg','aMfaMsg','aPrefMsg','aDataMsg'].forEach(i=>msg(i,''));
    $('aMfaSetup').hidden=true;mfaState();
    $('pAir').innerHTML=airOpts(S.air);$('pAir').value=S.air;$('pFrom').value=S.from||'';$('pPax').value=S.pax;$('pTr').value=S.tr||'avion';
    dlg.hidden=false;if(window.shareUI)shareUI();
  }
  function mfaState(){
    const f=fb.au.multiFactor(user).enrolledFactors||[];
    $('aMfaOn').hidden=!f.length;$('aMfaOff').hidden=!!f.length;
    $('aMfaList').textContent=f.map(x=>`${x.displayName||'Application'} · ajoutée le ${new Date(x.enrollmentTime).toLocaleDateString('fr-FR')}`).join(' — ');
  }
  $('gear').addEventListener('click',open);
  dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-close]'))dlg.hidden=true});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!dlg.hidden)dlg.hidden=true});
  dlg.querySelector('.atabs').addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(!b)return;dlg.querySelectorAll('.atabs button').forEach(x=>x.setAttribute('aria-selected',x===b));dlg.querySelectorAll('[data-p]').forEach(p=>p.hidden=p.dataset.p!==b.dataset.t)});

  /* mot de passe */
  $('aPwF').addEventListener('submit',async e=>{e.preventDefault();const a=$('aPw0').value,b=$('aPw1').value,c=$('aPw2').value;
    if(pwBad(b))return msg('aPwMsg',pwBad(b));if(b!==c)return msg('aPwMsg','Les deux nouveaux mots de passe ne sont pas identiques.');
    msg('aPwMsg','Modification…');try{await reauth(a);await fb.au.updatePassword(fb.auth.currentUser,b);['aPw0','aPw1','aPw2'].forEach(i=>$(i).value='');msg('aPwMsg','Mot de passe changé. Il servira à votre prochaine connexion, sur tous vos appareils.',true)}catch(x){msg('aPwMsg',err(x))}});
  $('aPwMail').addEventListener('click',async()=>{try{await fb.au.sendPasswordResetEmail(fb.auth,user.email);msg('aPwMsg','Email envoyé à '+user.email+' (pensez aux spams).',true)}catch(x){msg('aPwMsg',err(x))}});

  /* double authentification (application type Google Authenticator) */
  let secret=null;
  const qrLib=()=>window.QRCode?Promise.resolve():new Promise((ok,ko)=>{const s=document.createElement('script');s.src='lib/qrcode.min.js';s.onload=ok;s.onerror=ko;document.head.appendChild(s)});
  $('aMfaStart').addEventListener('click',async()=>{const pw=$('aMfaPw').value;if(!pw)return msg('aMfaMsg','Tapez votre mot de passe actuel pour commencer.');
    msg('aMfaMsg','Préparation…');try{await reauth(pw);const ses=await fb.au.multiFactor(fb.auth.currentUser).getSession();secret=await fb.au.TotpMultiFactorGenerator.generateSecret(ses);
      const url=secret.generateQrCodeUrl(user.email,'Ailleurs');await qrLib();$('aQr').innerHTML='';new QRCode($('aQr'),{text:url,width:180,height:180,correctLevel:QRCode.CorrectLevel.M});
      $('aKey').textContent=secret.secretKey.replace(/(.{4})/g,'$1 ').trim();$('aMfaSetup').hidden=false;$('aMfaPw').value='';msg('aMfaMsg','')}catch(x){msg('aMfaMsg',err(x))}});
  $('aMfaOk').addEventListener('click',async()=>{const code=$('aMfaCode').value.replace(/\D/g,'');if(code.length!==6)return msg('aMfaMsg','Le code fait 6 chiffres.');
    try{const as=fb.au.TotpMultiFactorGenerator.assertionForEnrollment(secret,code);await fb.au.multiFactor(fb.auth.currentUser).enroll(as,'Application d\'authentification');$('aMfaSetup').hidden=true;mfaState();msg('aMfaMsg','Double authentification activée. À chaque connexion, le site demandera le code de votre application.',true)}catch(x){msg('aMfaMsg',err(x))}});
  $('aMfaDel').addEventListener('click',async()=>{const pw=await ask({h:'Désactiver la double authentification ?',p:'Tapez votre mot de passe actuel pour confirmer.',ok:'Désactiver',no:'Annuler',danger:true,pass:true,icon:'🔒'});if(!pw)return;
    try{await reauth(pw);const m=fb.au.multiFactor(fb.auth.currentUser);for(const f of m.enrolledFactors)await m.unenroll(f);mfaState();msg('aMfaMsg','Double authentification désactivée.',true)}catch(x){msg('aMfaMsg',err(x))}});

  /* connexion quand la double authentification est active */
  window.mfaLogin=e=>{let r;try{r=fb.au.getMultiFactorResolver(fb.auth,e)}catch(x){$('lErr').textContent=err(x);return}
    $('lMfa').hidden=false;$('lErr').textContent='Tapez le code à 6 chiffres affiché dans votre application d\'authentification.';$('lCode').focus();
    $('lMfaGo').onclick=async()=>{const code=$('lCode').value.replace(/\D/g,'');const h=r.hints.find(x=>x.factorId==='totp')||r.hints[0];
      try{await r.resolveSignIn(fb.au.TotpMultiFactorGenerator.assertionForSignIn(h.uid,code));$('lMfa').hidden=true;$('lCode').value='';$('lPw').value=''}catch(x){$('lErr').textContent=err(x)}}};

  /* préférences de recherche */
  $('aPrefF').addEventListener('submit',e=>{e.preventDefault();S.air=$('pAir').value;const pf=$('pFrom').value.trim();if(pf!==S.from){if(!pf)setHome(null);else citySug(pf).then(L=>{if(L[0]){setHome({n:L[0].label,lat:L[0].lat,lon:L[0].lon});$('pFrom').value=S.from}else msg('aPrefMsg','Ville de départ introuvable.')})}S.pax=Math.max(1,Math.min(12,+$('pPax').value||2));S.tr=$('pTr').value;store.set('search',S);
    if($('air'))$('air').value=S.air;syncForm();document.querySelectorAll('#trm .chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.t===S.tr));route(true);msg('aPrefMsg','Enregistré.',true)});

  /* données */
  $('aClear').addEventListener('click',async()=>{let n=0;Object.keys(localStorage).filter(k=>/^(live:|sights|fc1:|fd\d:|fw\d:|ph\d:|todaySeen)/.test(k)).forEach(k=>{localStorage.removeItem(k);n++});try{for(const k of await caches.keys())await caches.delete(k)}catch(e){}msg('aDataMsg',`Cache vidé (${n} éléments). Les informations seront rechargées à jour.`,true)});
  /* suppression du compte */
  const delShow=on=>{$('aDelF').hidden=!on;$('aDel').hidden=on;$('aDelPw').value='';$('aDelCode').value='';$('aDelCodeL').hidden=true;$('aDelOk').checked=false;delMfa=null;msg('aDelMsg','')};
  let delMfa=null;
  $('aDel').addEventListener('click',()=>{delShow(true);$('aDelPw').focus()});$('aDelNo').addEventListener('click',()=>delShow(false));
  $('aDelF').addEventListener('submit',async e=>{e.preventDefault();const u=fb.auth.currentUser;if(!u||!$('aDelOk').checked||$('aDelGo').disabled)return;
    $('aDelGo').disabled=true;let wiped=false;
    try{
      if(!navigator.onLine)throw {code:'hors connexion'};
      msg('aDelMsg','Vérification…',true);
      try{
        if(delMfa){const h=delMfa.hints.find(x=>x.factorId==='totp')||delMfa.hints[0];await delMfa.resolveSignIn(fb.au.TotpMultiFactorGenerator.assertionForSignIn(h.uid,$('aDelCode').value.replace(/\D/g,'')))}
        else await reauth($('aDelPw').value);
      }catch(x){if(x&&x.code==='auth/multi-factor-auth-required'){delMfa=fb.au.getMultiFactorResolver(fb.auth,x);$('aDelCodeL').hidden=false;$('aDelCode').focus();msg('aDelMsg','Tapez le code à 6 chiffres de votre application, puis recommencez.');return}throw x}
      await u.getIdToken(true);
      msg('aDelMsg','Suppression en cours, ne fermez pas la page…',true);
      window._deleting=true;Object.values(timers).forEach(clearTimeout);if(fb.unsub){fb.unsub();fb.unsub=null}if(favUnsub){favUnsub();favUnsub=null}
      await SHARE.wipe(u,u.email);wiped=true;
      await fb.au.deleteUser(u);
      try{localStorage.clear();sessionStorage.clear();for(const k of await caches.keys())await caches.delete(k)}catch(x){}
      dlg.hidden=true;await ask({h:'Compte supprimé',p:'Votre compte et toutes vos données ont bien été effacés. Merci d\'avoir voyagé avec Ailleurs, et à bientôt !',ok:'Retour à l\'accueil',icon:'👋'});history.replaceState(null,'',location.pathname+'#recherche');location.reload();
    }catch(x){const c=x&&x.code||'';msg('aDelMsg',c.startsWith('auth/')&&!wiped?err(x):wiped?'Vos données sont effacées, mais pas encore le compte. Réessayez dans une minute.':'Suppression interrompue ('+(c||'erreur')+'). Rechargez la page et réessayez : une partie des données peut déjà être effacée.');delMfa=null;$('aDelCodeL').hidden=true;window._deleting=false}
    finally{$('aDelGo').disabled=false}});
  $('aOut').addEventListener('click',()=>{dlg.hidden=true;fb.au.signOut(fb.auth)});
  // bouton visible seulement une fois connecté
  const sync=()=>{$('gear').hidden=$('logout').hidden};new MutationObserver(sync).observe($('logout'),{attributes:true,attributeFilter:['hidden']});sync();
})();
/* ---- Lien d'invitation du site (compte principal) ---- */
(()=>{const say=(t,ok)=>{$('aSiteMsg').textContent=t;$('aSiteMsg').className='amsg'+(ok?' ok':'')},url=c=>c?siteUrl()+'#i-'+c:'';
  const put=c=>{$('aSiteU').value=url(c);$('aSiteCp').hidden=$('aSiteOff').hidden=!c;$('aSiteNew').textContent=c?'Remplacer le lien':'Créer un lien d\'invitation'};
  const err=e=>say(/permission-denied/.test(e&&e.code||'')?'Publiez d\'abord les nouvelles règles dans Firebase.':'Action impossible ('+((e&&e.code)||'erreur')+').');
  $('acct').querySelector('.atabs').addEventListener('click',async e=>{if(!e.target.closest('[data-t=partage]'))return;const a=await checkAdmin();$('aSite').hidden=!a;if(!a||!SHARE.profile)return;say('');put('');try{put(await SHARE.inviteLink())}catch(x){err(x)}});
  $('aSiteNew').addEventListener('click',async()=>{if($('aSiteU').value&&!await ask({h:'Remplacer le lien ?',p:'L\'ancien lien ne marchera plus. Les comptes déjà créés restent actifs.',ok:'Remplacer',no:'Annuler',icon:'🔑'}))return;try{put(await SHARE.inviteLink(true));say('Lien prêt : copiez-le et envoyez-le à vos proches.',true)}catch(x){err(x)}});
  $('aSiteOff').addEventListener('click',async()=>{if(!await ask({h:'Bloquer les inscriptions ?',p:'Plus personne ne pourra créer de compte. Les comptes existants restent actifs.',ok:'Bloquer',no:'Annuler',danger:true,icon:'🔒'}))return;try{await SHARE.inviteOff();put('');say('Inscriptions bloquées.',true)}catch(x){err(x)}});
  $('aSiteCp').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('aSiteU').value);say('Lien copié.',true)}catch(x){$('aSiteU').select()}});
})();
/* ---- Partage ---- */
(()=>{
  const msg=(t,ok)=>{const e=$('aInvMsg');e.textContent=t;e.className='amsg'+(ok?' ok':'')};
  window.shareUI=()=>{
    if(!window.SHARE||!SHARE.profile)return;const p=SHARE.profile,s=SHARE.shares;
    $('aCode').textContent=p.code||'…';if(document.activeElement!==$('aName'))$('aName').value=p.name||'';
    const ppl=Object.entries(s.people||{}).filter(([u])=>u!==SHARE.uid);
    const pend=Object.entries(s.pending||{});
    $('aPeople').innerHTML=(ppl.map(([u,x])=>`<div class="pp"><b>${esc(x.name||'Sans nom')}<small>${esc(x.email||'')}</small></b><select data-role="${esc(u)}" aria-label="Droits de ${esc(x.name)}"><option value="view"${x.role!=='edit'?' selected':''}>Voir seulement</option><option value="edit"${x.role==='edit'?' selected':''}>Voir et modifier</option></select><button type="button" class="lnk" data-rev="${esc(u)}">Retirer</button></div>`).join('')+
      pend.map(([e,r])=>`<div class="pp"><b>${esc(e)}<small>En attente : la personne doit créer son compte et valider son email</small></b><button type="button" class="lnk" data-cancel="${esc(e)}">Annuler</button></div>`).join(''))||'<p class="pn">Personne pour l\'instant.</p>';
    const w=SHARE.sharedWithMe,hid=store.get('hidden',[]);
    $('aWithMe').innerHTML=w.length?w.map(x=>`<div class="pp"><b>${esc(x.name)}<small>${x.edit?'Vous pouvez voir et modifier':'Vous pouvez voir'}${hid.includes(x.uid)?' · masqué':''}</small></b><button type="button" class="lnk" data-hide="${esc(x.uid)}">${hid.includes(x.uid)?'Afficher':'Masquer'}</button></div>`).join(''):'<p class="pn">Personne ne vous partage ses voyages pour l\'instant.</p>';
  };
  $('aCodeCp').addEventListener('click',()=>{navigator.clipboard&&navigator.clipboard.writeText(SHARE.profile.code);toast('Code copié : '+SHARE.profile.code)});
  $('aNameOk').addEventListener('click',async()=>{try{await SHARE.rename($('aName').value);toast('Prénom enregistré');shareUI()}catch(e){toast('Enregistrement impossible')}});
  $('aInvF').addEventListener('submit',async e=>{e.preventDefault();const v=$('aInv').value.trim();if(!v)return;msg('Recherche…');
    try{const r=await SHARE.invite(v,$('aInvR').value);$('aInv').value='';msg(r.pending?'Invitation en attente : dès que cette personne aura créé son compte avec cet email et l\'aura validé, elle aura accès (la prochaine fois que vous ouvrez le site).':`${r.name} a maintenant accès à vos voyages et favoris.`,true);shareUI()}
    catch(x){const m=x&&x.message;msg(m==='code'?'Un code ami fait 6 caractères (ex. K7Q2MX).':m==='introuvable'?'Aucun compte avec ce code.':m==='soi'?'C\'est votre propre compte.':'Invitation impossible ('+((x&&x.code)||m||'erreur')+').')}});
  $('acct').addEventListener('change',async e=>{const s=e.target.closest('[data-role]');if(!s)return;try{await SHARE.setRole(s.dataset.role,s.value);toast('Droits mis à jour')}catch(x){toast('Modification impossible')}});
  $('acct').addEventListener('click',async e=>{const r=e.target.closest('[data-rev]'),c=e.target.closest('[data-cancel]'),h=e.target.closest('[data-hide]');
    if(r){try{await SHARE.revoke(r.dataset.rev);toast('Accès retiré');shareUI()}catch(x){toast('Impossible de retirer l\'accès')}}
    if(c){await SHARE.cancelPending(c.dataset.cancel);shareUI()}
    if(h){const L=store.get('hidden',[]);const i=L.indexOf(h.dataset.hide);if(i>=0)L.splice(i,1);else L.push(h.dataset.hide);store.set('hidden',L);toast(i>=0?'Ses voyages sont de nouveau affichés':'Ses voyages sont masqués');setTimeout(()=>location.reload(),800)}});
  /* voyage partagé en lecture seule */
  const _rt=renderTrip;renderTrip=function(id){const r=_rt(id);const t=trips[id];const ro=!!(window.SHARE&&t&&!SHARE.canEdit(t));$('vT').classList.toggle('ro',ro);
    let b=$('roBar');if(!b){b=document.createElement('div');b.id='roBar';b.className='robar';const w=$('vT').querySelector('.tstrip');w&&w.parentNode.insertBefore(b,w)}
    b.hidden=!(t&&window.SHARE&&!SHARE.isMine(t));if(!b.hidden)b.textContent=`👥 Voyage partagé par ${t.ownerName||'un proche'} · ${ro?'lecture seule':'vous pouvez le modifier'}`;return r};
})();

/* ---- Sauvegardes, export, notifications ---- */
(()=>{
  const m=(t,ok)=>{const e=$('aBkMsg');e.textContent=t;e.className='amsg'+(ok?' ok':'')};
  async function list(){if(!window.EXTRA||!user)return;try{const L=await EXTRA.listBackups();$('aBk').innerHTML=L.length?L.map(b=>`<div class="bkr"><span>${new Date(b.t).toLocaleDateString('fr-FR',{dateStyle:'long'})} · ${b.n} voyage${b.n>1?'s':''}</span><button type="button" class="btn sm" data-restore="${esc(b.id)}">Restaurer</button></div>`).join(''):'<p class="pn">Première sauvegarde automatique à votre prochaine visite.</p>'}catch(e){$('aBk').innerHTML='<p class="pn">Sauvegardes indisponibles pour le moment.</p>'}}
  document.querySelector('#acct .atabs').addEventListener('click',e=>{if(e.target.closest('[data-t=data]'))list()});
  $('aExp').addEventListener('click',()=>EXTRA.exportFile());
  $('aImp').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{const n=await EXTRA.importFile(f);m(`${n} voyage${n>1?'s':''} importé${n>1?'s':''}.`,true)}catch(x){m('Fichier non reconnu : utilisez un export du site.')}e.target.value=''});
  $('aBkNow').addEventListener('click',async()=>{m('Sauvegarde…');try{await EXTRA.autoBackup(true);m('Sauvegarde faite.',true);list()}catch(x){m('Sauvegarde impossible ('+((x&&x.code)||'erreur')+').')}});
  $('aBk').addEventListener('click',async e=>{const b=e.target.closest('[data-restore]');if(!b)return;if(!await ask({h:'Restaurer cette sauvegarde ?',p:'Les voyages supprimés depuis seront recréés. Rien n\'est effacé.',ok:'Restaurer',no:'Annuler',icon:'💾'}))return;try{const n=await EXTRA.restore(b.dataset.restore);m(n?`${n} voyage${n>1?'s':''} recréé${n>1?'s':''}.`:'Aucun voyage manquant : tout est déjà là.',true)}catch(x){m('Restauration impossible.')}});
  $('aNotif').addEventListener('click',async()=>{const r=await EXTRA.askNotif();$('aNotifMsg').textContent=r==='granted'?'Notifications activées sur cet appareil.':r==='non'?'Ce navigateur ne gère pas les notifications. Sur iPhone : ajoutez le site à l\'écran d\'accueil, puis réessayez depuis l\'icône.':'Notifications refusées : autorisez-les dans les réglages du navigateur.';$('aNotifMsg').className='amsg'+(r==='granted'?' ok':'')});
})();

/* bouton « Se connecter » dans l'en-tête et fermeture de la fenêtre de connexion */
{const lb=$('loginBtn'),lo=$('logout'),lg=$('login');
  const sync=()=>{if(lb)lb.hidden=!lo.hidden||!authReady};
  if(lb&&lo){new MutationObserver(sync).observe(lo,{attributes:true,attributeFilter:['hidden']});{let n=0;const iv=setInterval(()=>{sync();if(authReady||++n>40){clearInterval(iv);if(!authReady&&lb)lb.hidden=!lo.hidden}},250)}sync();
    lb.addEventListener('click',()=>{lg.hidden=false;const v=$('lVerify');if(!(typeof user!=='undefined'&&user)){if(v)v.hidden=true;$('lf').hidden=false}setTimeout(()=>{const e=$('lEm')||lg.querySelector('input[type=email]');if(e)e.focus()},80)})}
  const close=()=>{lg.hidden=true};
  $('lClose')&&$('lClose').addEventListener('click',close);
  lg&&lg.addEventListener('click',e=>{if(e.target===lg)close()});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&lg&&!lg.hidden)close()});
}
