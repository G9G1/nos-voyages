/* Paramètres : compte (mot de passe, double authentification), préférences, données */
(()=>{
  const dlg=$('acct');if(!dlg)return;
  const msg=(id,t,ok)=>{const e=$(id);e.textContent=t;e.className='amsg'+(ok?' ok':'')};
  const err=e=>{const c=(e&&e.code||'').replace('auth/','');return c==='wrong-password'||c==='invalid-credential'||c==='invalid-login-credentials'?'Mot de passe actuel incorrect.':c==='weak-password'?'Mot de passe trop faible (8 caractères minimum conseillés).':c==='too-many-requests'?'Trop d\'essais, réessayez dans quelques minutes.':c==='invalid-verification-code'?'Code incorrect.':c==='operation-not-allowed'||c==='admin-restricted-operation'||c==='unsupported-first-factor'?'La double authentification n\'est pas encore activée sur le site.':c==='requires-recent-login'?'Par sécurité, retapez votre mot de passe actuel.':'Erreur ('+(c||'inconnue')+').'};
  const reauth=async pw=>{const u=fb.auth.currentUser;await fb.au.reauthenticateWithCredential(u,fb.au.EmailAuthProvider.credential(u.email,pw))};
  function open(){
    if(!fb||!user){$('login').hidden=false;return}
    $('aEmail').textContent=user.email||'';$('aLast').textContent=user.metadata&&user.metadata.lastSignInTime?new Date(user.metadata.lastSignInTime).toLocaleString('fr-FR',{dateStyle:'long',timeStyle:'short'}):'';
    ['aPw0','aPw1','aPw2','aMfaPw','aMfaCode'].forEach(i=>$(i).value='');['aPwMsg','aMfaMsg','aPrefMsg','aDataMsg'].forEach(i=>msg(i,''));
    $('aMfaSetup').hidden=true;mfaState();
    $('pAir').innerHTML=$('air').innerHTML;$('pAir').value=S.air||'LUX';$('pFrom').value=S.from||'';$('pPax').value=S.pax;$('pTr').value=S.tr||'avion';
    dlg.hidden=false;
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
    if(b.length<8)return msg('aPwMsg','Le nouveau mot de passe doit faire au moins 8 caractères.');if(b!==c)return msg('aPwMsg','Les deux nouveaux mots de passe ne sont pas identiques.');
    msg('aPwMsg','Modification…');try{await reauth(a);await fb.au.updatePassword(fb.auth.currentUser,b);['aPw0','aPw1','aPw2'].forEach(i=>$(i).value='');msg('aPwMsg','Mot de passe changé. Il servira à votre prochaine connexion, sur tous vos appareils.',true)}catch(x){msg('aPwMsg',err(x))}});
  $('aPwMail').addEventListener('click',async()=>{try{await fb.au.sendPasswordResetEmail(fb.auth,user.email);msg('aPwMsg','Email envoyé à '+user.email+' (pensez aux spams).',true)}catch(x){msg('aPwMsg',err(x))}});

  /* double authentification (application type Google Authenticator) */
  let secret=null;
  const qrLib=()=>window.QRCode?Promise.resolve():new Promise((ok,ko)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';s.onload=ok;s.onerror=ko;document.head.appendChild(s)});
  $('aMfaStart').addEventListener('click',async()=>{const pw=$('aMfaPw').value;if(!pw)return msg('aMfaMsg','Tapez votre mot de passe actuel pour commencer.');
    msg('aMfaMsg','Préparation…');try{await reauth(pw);const ses=await fb.au.multiFactor(fb.auth.currentUser).getSession();secret=await fb.au.TotpMultiFactorGenerator.generateSecret(ses);
      const url=secret.generateQrCodeUrl(user.email,'Ailleurs');await qrLib();$('aQr').innerHTML='';new QRCode($('aQr'),{text:url,width:180,height:180,correctLevel:QRCode.CorrectLevel.M});
      $('aKey').textContent=secret.secretKey.replace(/(.{4})/g,'$1 ').trim();$('aMfaSetup').hidden=false;$('aMfaPw').value='';msg('aMfaMsg','')}catch(x){msg('aMfaMsg',err(x))}});
  $('aMfaOk').addEventListener('click',async()=>{const code=$('aMfaCode').value.replace(/\D/g,'');if(code.length!==6)return msg('aMfaMsg','Le code fait 6 chiffres.');
    try{const as=fb.au.TotpMultiFactorGenerator.assertionForEnrollment(secret,code);await fb.au.multiFactor(fb.auth.currentUser).enroll(as,'Application d\'authentification');$('aMfaSetup').hidden=true;mfaState();msg('aMfaMsg','Double authentification activée. À chaque connexion, le site demandera le code de votre application.',true)}catch(x){msg('aMfaMsg',err(x))}});
  $('aMfaDel').addEventListener('click',async()=>{const pw=prompt('Pour désactiver la double authentification, tapez votre mot de passe actuel :');if(!pw)return;
    try{await reauth(pw);const m=fb.au.multiFactor(fb.auth.currentUser);for(const f of m.enrolledFactors)await m.unenroll(f);mfaState();msg('aMfaMsg','Double authentification désactivée.',true)}catch(x){msg('aMfaMsg',err(x))}});

  /* connexion quand la double authentification est active */
  window.mfaLogin=e=>{let r;try{r=fb.au.getMultiFactorResolver(fb.auth,e)}catch(x){$('lErr').textContent=err(x);return}
    $('lMfa').hidden=false;$('lErr').textContent='Tapez le code à 6 chiffres affiché dans votre application d\'authentification.';$('lCode').focus();
    $('lMfaGo').onclick=async()=>{const code=$('lCode').value.replace(/\D/g,'');const h=r.hints.find(x=>x.factorId==='totp')||r.hints[0];
      try{await r.resolveSignIn(fb.au.TotpMultiFactorGenerator.assertionForSignIn(h.uid,code));$('lMfa').hidden=true;$('lCode').value='';$('lPw').value=''}catch(x){$('lErr').textContent=err(x)}}};

  /* préférences de recherche */
  $('aPrefF').addEventListener('submit',e=>{e.preventDefault();S.air=$('pAir').value;S.from=$('pFrom').value.trim()||S.from;if(!S.backSet)S.back=S.from;S.pax=Math.max(1,Math.min(12,+$('pPax').value||2));S.tr=$('pTr').value;store.set('search',S);
    if($('air'))$('air').value=S.air;if($('from'))$('from').value=S.from||'';if($('back'))$('back').value=S.back||'';syncForm();document.querySelectorAll('#trm .chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.t===S.tr));route(true);msg('aPrefMsg','Enregistré.',true)});

  /* données */
  $('aClear').addEventListener('click',async()=>{let n=0;Object.keys(localStorage).filter(k=>/^(live:|sights|fc1:|fd\d:|fw\d:|ph\d:|todaySeen)/.test(k)).forEach(k=>{localStorage.removeItem(k);n++});try{for(const k of await caches.keys())await caches.delete(k)}catch(e){}msg('aDataMsg',`Cache vidé (${n} éléments). Les informations seront rechargées à jour.`,true)});
  $('aOut').addEventListener('click',()=>{dlg.hidden=true;fb.au.signOut(fb.auth)});
  // bouton visible seulement une fois connecté
  const sync=()=>{$('gear').hidden=$('logout').hidden};new MutationObserver(sync).observe($('logout'),{attributes:true,attributeFilter:['hidden']});sync();
})();
