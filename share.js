/* Comptes pour tous : profil, code ami, partage des voyages et favoris (lecture seule ou modification) */
const SHARE=(()=>{
  let me=null,prof=null,sh={viewers:[],editors:[],people:{},pending:{}},withMe=[],unsubs=[];
  const F=()=>fb.fs,DB=()=>fb.db;
  const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const newCode=()=>{const a=new Uint32Array(6);crypto.getRandomValues(a);return [...a].map(x=>ABC[x%ABC.length]).join('')};
  const normCode=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  const normEmail=s=>String(s||'').trim().toLowerCase();
  async function sha(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
  const ADMIN_H='88729811c099f57629e3801df394f344ad10dd22d4cfe7302b69fa87b6c0afea';

  /* « shares » est lisible par toutes les personnes invitées : jamais d'email dedans.
     Les emails et les invitations en attente vont dans « users », lisible par son seul propriétaire. */
  const pub=()=>({viewers:sh.viewers,editors:sh.editors,ownerName:prof.name,
    people:Object.fromEntries(Object.entries(sh.people).map(([k,p])=>{const o=Object.assign({},p);delete o.email;return [k,o]}))});
  async function saveShare(){const {doc,setDoc,updateDoc}=F();
    const contacts={};for(const k in sh.people)if(sh.people[k].email)contacts[k]=sh.people[k].email;
    await updateDoc(doc(DB(),'users',me.uid),{contacts,pending:sh.pending});prof.contacts=contacts;prof.pending=Object.assign({},sh.pending);
    await setDoc(doc(DB(),'shares',me.uid),pub())}

  async function start(u){
    stop();me=u;
    const {doc,getDoc,setDoc}=F();
    // profil + code ami
    const uref=doc(DB(),'users',u.uid);let s=await getDoc(uref);prof=s.exists()?s.data():null;
    /* nouveau compte : le profil n'est accepté par la base qu'avec une invitation valable */
    if(!prof){const inv=store.get('inv','')||((String(u.photoURL||'').match(/#i-([A-Za-z0-9]{12,40})$/)||[])[1]||'');
      const name=(u.displayName||u.email.split('@')[0].replace(/[._-]+/g,' ').replace(/\b\w/g,m=>m.toUpperCase())).slice(0,30);
      const p={name,created:Date.now()};if(inv)p.inv=inv;
      try{await setDoc(uref,p)}catch(e){if(/permission-denied/.test(e&&e.code||''))throw new Error('invitation');throw e}prof=p}
    if(!prof.code){
      let code='';for(let k=0;k<5;k++){const c=newCode();const cs=await getDoc(doc(DB(),'codes',c)).catch(()=>null);if(cs&&!cs.exists()){code=c;break}}
      const name=(prof&&prof.name)||(u.displayName)||u.email.split('@')[0].replace(/[._-]+/g,' ').replace(/\b\w/g,m=>m.toUpperCase()).slice(0,30);
      prof=Object.assign({},prof||{},{name,code,created:Date.now()});
      await setDoc(doc(DB(),'codes',code),{uid:u.uid,name});await setDoc(uref,prof,{merge:true});
    }
    if(u.emailVerified)await setDoc(doc(DB(),'emails',normEmail(u.email)),{uid:u.uid,name:prof.name}).catch(()=>{});
    // mes partages
    const sref=doc(DB(),'shares',u.uid);s=await getDoc(sref).catch(()=>null);
    sh=s&&s.exists()?Object.assign({viewers:[],editors:[],people:{},pending:{}},s.data()):{viewers:[],editors:[],people:{},pending:{}};
    /* anciens partages : les emails enregistrés au mauvais endroit sont déplacés, puis effacés de « shares » */
    const leak=Object.keys(sh.pending||{}).length>0||Object.values(sh.people).some(p=>p&&'email' in p);
    sh.pending=Object.assign({},prof.pending||{},sh.pending||{});for(const k in prof.contacts||{})if(sh.people[k]&&!sh.people[k].email)sh.people[k].email=prof.contacts[k];
    if(!sh.viewers.includes(u.uid)){sh.viewers.unshift(u.uid);sh.editors.unshift(u.uid);await saveShare()}
    else if(leak)await saveShare().catch(e=>console.warn('partage',e));
    await setDoc(doc(DB(),'favs',u.uid),{viewers:sh.viewers,editors:sh.editors},{merge:true});
    await migrate(u).catch(e=>console.warn('migration',e));
    await finishPending().catch(()=>{});
    unsubs.push(F().onSnapshot(F().query(F().collection(DB(),'shares'),F().where('viewers','array-contains',u.uid)),q=>{withMe=[];q.forEach(d=>{if(d.id!==u.uid)withMe.push({uid:d.id,name:(d.data().people||{})[d.id]&&d.data().people[d.id].name||d.data().ownerName||'Quelqu\'un',edit:(d.data().editors||[]).includes(u.uid)})});if(window.shareUI)shareUI()},()=>{}));
    if(window.shareUI)shareUI();
  }
  function stop(){unsubs.forEach(f=>f());unsubs=[];me=null;prof=null;withMe=[]}

  /* reprise des anciens voyages (avant les comptes) : seul le compte principal les récupère */
  async function migrate(u){
    if(await sha(normEmail(u.email))!==ADMIN_H||store.get('migr2:'+u.uid))return;
    const {collection,getDocs,doc,setDoc,getDoc,query,where}=F();
    let snap=null;try{snap=await getDocs(collection(DB(),'trips'))}catch(e){snap=null}
    if(snap){const jobs=[];snap.forEach(d=>{const v=d.data();if(!v.owner)jobs.push(setDoc(doc(DB(),'trips',d.id),Object.assign({},v,{owner:u.uid,ownerName:prof.name,viewers:sh.viewers,editors:sh.editors})))});await Promise.all(jobs)}
    try{const f=await getDoc(doc(DB(),'shared','favs'));if(f.exists()&&f.data().items){const it=f.data().items,out={};for(const k in it){const by=it[k].by||{};const keep=Object.keys(by).filter(x=>x===u.uid);if(keep.length)out[k]=Object.assign({},it[k],{by:{[u.uid]:by[u.uid]}})}
      if(Object.keys(out).length)await setDoc(doc(DB(),'favs',u.uid),{items:out},{merge:true})}}catch(e){}
    store.set('migr2:'+u.uid,1);
  }

  /* applique la liste de partage à tous mes voyages et à mes favoris */
  async function apply(){
    const {doc,setDoc,updateDoc,getDocs,query,where,collection}=F();
    await saveShare();
    const q=await getDocs(query(collection(DB(),'trips'),where('viewers','array-contains',me.uid)));
    const jobs=[];q.forEach(d=>{if(d.data().owner===me.uid)jobs.push(updateDoc(d.ref,{viewers:sh.viewers,editors:sh.editors,ownerName:prof.name}))});
    jobs.push(setDoc(doc(DB(),'favs',me.uid),{viewers:sh.viewers,editors:sh.editors},{merge:true}));
    try{const dq=await getDocs(query(collection(DB(),'docs'),where('viewers','array-contains',me.uid)));dq.forEach(d=>{if(d.data().owner===me.uid)jobs.push(updateDoc(d.ref,{viewers:sh.viewers,editors:sh.editors}))})}catch(e){}
    await Promise.all(jobs);
  }
  async function resolve(who){
    const {doc,getDoc}=F();who=String(who||'').trim();
    if(who.includes('@')){const s=await getDoc(doc(DB(),'emails',normEmail(who)));return s.exists()?Object.assign({email:normEmail(who)},s.data()):{pendingEmail:normEmail(who)}}
    const c=normCode(who);if(c.length!==6)throw new Error('code');const s=await getDoc(doc(DB(),'codes',c));if(!s.exists())throw new Error('introuvable');return s.data();
  }
  async function invite(who,role){
    const r=await resolve(who);
    if(r.pendingEmail){sh.pending[r.pendingEmail]=role;await saveShare();return {pending:true}}
    if(r.uid===me.uid)throw new Error('soi');
    grant(r.uid,r.name,role,r.email);await apply();return {name:r.name};
  }
  function grant(uid,name,role,email){
    sh.viewers=[...new Set([...sh.viewers,uid])];sh.editors=sh.editors.filter(x=>x!==uid);if(role==='edit')sh.editors.push(uid);
    sh.people[uid]=Object.assign({},sh.people[uid]||{},{name:name||'',role,email:email||((sh.people[uid]||{}).email)||'',since:(sh.people[uid]||{}).since||Date.now()});
  }
  async function finishPending(){
    const em=Object.keys(sh.pending||{});if(!em.length)return;let changed=false;
    for(const e of em){const s=await F().getDoc(F().doc(DB(),'emails',e)).catch(()=>null);if(s&&s.exists()){grant(s.data().uid,s.data().name,sh.pending[e],e);delete sh.pending[e];changed=true}}
    if(changed)await apply();
  }
  async function revoke(uid){sh.viewers=sh.viewers.filter(x=>x!==uid||x===me.uid);sh.editors=sh.editors.filter(x=>x!==uid||x===me.uid);delete sh.people[uid];await apply()}
  async function cancelPending(e){delete sh.pending[e];await saveShare()}
  async function setRole(uid,role){grant(uid,(sh.people[uid]||{}).name,role);await apply()}
  async function rename(name){name=String(name||'').trim().slice(0,30);if(!name)return;prof.name=name;await F().setDoc(F().doc(DB(),'users',me.uid),{name},{merge:true});await F().setDoc(F().doc(DB(),'codes',prof.code),{uid:me.uid,name});if(me.emailVerified)await F().setDoc(F().doc(DB(),'emails',normEmail(me.email)),{uid:me.uid,name});await apply()}
  /* lien d'invitation du site (compte principal seulement) : un seul lien valable à la fois */
  async function inviteLink(renew){const {doc,setDoc,getDoc,deleteDoc}=F(),old=prof.siteInv;
    if(old&&!renew){const s=await getDoc(doc(DB(),'invites',old));if(s.exists())return old}
    if(!renew)return '';
    const a=new Uint8Array(20);crypto.getRandomValues(a);const c=[...a].map(x=>ABC[x%ABC.length]).join('');
    await setDoc(doc(DB(),'invites',c),{by:me.uid,t:Date.now()});prof.siteInv=c;await setDoc(doc(DB(),'users',me.uid),{siteInv:c},{merge:true});
    if(old)await deleteDoc(doc(DB(),'invites',old));return c}
  async function inviteOff(){const {doc,setDoc,deleteDoc}=F();if(prof.siteInv)await deleteDoc(doc(DB(),'invites',prof.siteInv));prof.siteInv='';await setDoc(doc(DB(),'users',me.uid),{siteInv:''},{merge:true})}
  /* suppression du compte : toutes les données de la personne, le profil en dernier. S'arrête à la première erreur. */
  async function wipe(u,email){
    const {doc,deleteDoc,getDocs,getDoc,query,where,collection}=F(),db=DB(),id=u.uid;stop();const us=await getDoc(doc(db,'users',id)),code=us.exists()&&us.data().code;
    const all=l=>Promise.all(l.map(r=>deleteDoc(r)));
    const mine=async c=>(await getDocs(query(collection(db,c),where('viewers','array-contains',id)))).docs.filter(d=>d.data().owner===id);
    for(const d of await mine('docs')){await all(Array.from({length:Math.min(12,+d.data().n||0)},(_,i)=>doc(db,'docs',d.id,'parts',String(i))));await deleteDoc(d.ref)}
    await all((await mine('trips')).map(d=>d.ref));
    await all((await getDocs(query(collection(db,'backups'),where('owner','==',id)))).docs.map(d=>d.ref));
    /* sondages : seul le compte principal peut en créer */
    let P=[];try{P=(await getDocs(query(collection(db,'polls'),where('owner','==',id)))).docs}catch(e){if(!/permission/.test(e&&e.code||''))throw e}
    for(const p of P){await all((await getDocs(collection(db,'polls',p.id,'votes'))).docs.map(v=>v.ref));await deleteDoc(p.ref)}
    await all([doc(db,'favs',id),doc(db,'shares',id)]);
    if(code){const c=doc(db,'codes',code),s=await getDoc(c);if(s.exists()&&s.data().uid===id)await deleteDoc(c)}
    {const c=doc(db,'emails',normEmail(email)),s=await getDoc(c);if(s.exists()&&s.data().uid===id)await deleteDoc(c)}
    await deleteDoc(doc(db,'users',id));
  }
  async function leave(ownerUid){/* ne plus voir les voyages de quelqu'un : retire seulement de l'affichage local */const h=store.get('hidden',[]);if(!h.includes(ownerUid))h.push(ownerUid);store.set('hidden',h);if(window.refreshTrips)refreshTrips()}
  // champs de partage à mettre sur un voyage neuf
  function stamp(t){if(!me)return t;if(!t.owner){t.owner=me.uid;t.ownerName=prof?prof.name:'';t.viewers=sh.viewers.slice();t.editors=sh.editors.slice()}return t}
  const canEdit=t=>!me||!t||!t.owner||t.owner===me.uid||(t.editors||[]).includes(me.uid);
  const isMine=t=>!me||!t||!t.owner||t.owner===me.uid;
  return {inviteLink,inviteOff,wipe,start,stop,invite,revoke,setRole,cancelPending,rename,leave,stamp,canEdit,isMine,
    get profile(){return prof},get shares(){return sh},get sharedWithMe(){return withMe},get uid(){return me&&me.uid}};
})();
window.SHARE=SHARE;/* un const n'est pas visible sur window : sans cette ligne, les voyages partent sans propriétaire et sont refusés */
