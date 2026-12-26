/* Animations et micro-interactions (désactivées si l'appareil demande moins d'animations) */
(function(){
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js-anim');

  /* apparition progressive des cartes et blocs quand ils entrent à l'écran */
  const SEL='.card,.box,.bkls li,.dcr,.osl,.ht,.hlt>div,.info>div,.flc,.chip,.grid>a';
  const io=!RM&&'IntersectionObserver' in window?new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -6% 0px'}):null;
  let stag=0,stT=null;
  function watch(root){if(!io)return;(root.matches&&root.matches(SEL)?[root]:[]).concat([...(root.querySelectorAll?root.querySelectorAll(SEL):[])]).forEach(el=>{
    if(el.dataset.av)return;el.dataset.av=1;const r=el.getBoundingClientRect();
    if(r.top<innerHeight&&r.bottom>0){el.style.setProperty('--d',Math.min(stag++,12)*35+'ms');clearTimeout(stT);stT=setTimeout(()=>stag=0,120);el.classList.add('av');requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('in')))}
    else{el.classList.add('av');io.observe(el)}})}
  new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1)watch(n)}).observe(document.body,{childList:true,subtree:true});
  watch(document.body);
  setInterval(()=>{document.querySelectorAll('.av:not(.in)').forEach(el=>{const r=el.getBoundingClientRect();if(r.width&&r.top<innerHeight&&r.bottom>0)el.classList.add('in')})},900);

  /* changement de page : transition douce */
  if(typeof route==='function'){const _r=route;let lastV='';route=function(keep){
    const vis=()=>['vS','vD','vR','vT','vQ','vC'].find(x=>$(x)&&!$(x).hidden);
    const before=vis();const run=()=>_r(keep);
    if(!RM&&document.startViewTransition&&lastV&&!keep){const tr=document.startViewTransition(run);tr.finished.finally(()=>{lastV=vis()});return}
    run();const v=vis();if(!RM&&v&&v!==before){const m=$(v);m.classList.remove('vin');void m.offsetWidth;m.classList.add('vin')}lastV=v||lastV}}

  /* onglets : pastille qui glisse sous l'onglet actif, contenu qui apparaît */
  function pills(){document.querySelectorAll('.grpnav,.secnav').forEach(nav=>{
    const on=nav.querySelector('[aria-selected=true],[aria-current],.on');let p=nav.querySelector(':scope>.pill');
    if(!on){if(p)p.style.opacity=0;return}
    if(!p){p=document.createElement('i');p.className='pill';p.setAttribute('aria-hidden','true');nav.prepend(p)}
    const fresh=!p.dataset.x;p.style.width=on.offsetWidth+'px';p.style.height=on.offsetHeight+'px';p.style.transform=`translate(${on.offsetLeft}px,${on.offsetTop}px)`;p.style.opacity=1;
    if(fresh){p.style.transition='none';requestAnimationFrame(()=>p.style.transition='')}p.dataset.x=1;
    if(nav.classList.contains('secnav')&&on.scrollIntoView&&nav.scrollWidth>nav.clientWidth){const l=on.offsetLeft-nav.clientWidth/2+on.offsetWidth/2;nav.scrollTo({left:l,behavior:RM?'auto':'smooth'})}})}
  if(typeof setupSecs==='function'){const _s=setupSecs;setupSecs=function(){const prev=new Map([...document.querySelectorAll('.secs>[data-sec]')].map(b=>[b,b.classList.contains('off')]));_s.apply(this,arguments);
    prev.forEach((off,b)=>{if(off&&!b.classList.contains('off')&&!RM){b.classList.remove('secin');void b.offsetWidth;b.classList.add('secin')}});requestAnimationFrame(pills)}}
  addEventListener('resize',()=>requestAnimationFrame(pills));setTimeout(pills,300);

  /* onde au toucher des boutons */
  document.addEventListener('pointerdown',e=>{if(RM)return;const b=e.target.closest('.btn,.grpnav button,.secnav button,.chip,.hbtn');if(!b||b.disabled)return;
    const r=b.getBoundingClientRect(),s=Math.max(r.width,r.height)*2,w=document.createElement('span');w.className='rip';w.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px`;
    if(getComputedStyle(b).position==='static')b.style.position='relative';b.style.overflow='hidden';b.appendChild(w);setTimeout(()=>w.remove(),600)},{passive:true});

  /* cœur des favoris qui « saute » */
  document.addEventListener('click',e=>{const b=e.target.closest('[data-fav],.fav,#dFav button,#qFav button,.hbtn');if(!b||RM)return;if(/♡|♥|❤|Favori/i.test(b.textContent)){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}});

  /* en-tête : ombre et flou quand on fait défiler */
  const top=document.querySelector('header.top');let tick=false;
  addEventListener('scroll',()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{if(top)top.classList.toggle('scrolled',scrollY>8);tick=false})},{passive:true});

  /* montants qui défilent jusqu'à leur valeur */
  function countUp(el){if(RM||el.dataset.cu)return;const t=el.textContent,m=t.match(/([\d\s  ]{2,})/);if(!m)return;const n=+m[1].replace(/\D/g,'');if(!n||n<20)return;el.dataset.cu=1;
    const fmt=v=>t.replace(m[1],Math.round(v).toLocaleString('fr-FR'));const t0=performance.now(),D=650;
    const step=now=>{const k=Math.min(1,(now-t0)/D),e=1-Math.pow(1-k,3);el.textContent=fmt(n*e);if(k<1)requestAnimationFrame(step);else el.textContent=t};requestAnimationFrame(step)}
  new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1&&n.querySelectorAll)n.querySelectorAll('.inm,.dcr .dp,.est b,.estb b').forEach(countUp)}).observe(document.body,{childList:true,subtree:true});
})();
