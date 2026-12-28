/* Accueil : carte du monde qui défile + une idée de voyage qui apparaît de temps en temps */
(()=>{
  const cv=$('heroMap'),pop=$('hpop');if(!cv)return;
  const ctx=cv.getContext('2d');let geo=null,W=0,H=0,dpr=1,lam=-10,cur=null,curAt=0,raf=0,last=0;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const size=()=>{const r=cv.getBoundingClientRect();dpr=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)};
  const onHome=()=>!$('vS').hidden&&!document.hidden;
  function draw(t){
    raf=requestAnimationFrame(draw);if(!geo||!onHome())return;if(cv.clientWidth!==Math.round(W)||cv.clientHeight!==Math.round(H)||!cv.width)size();
    if(t-last<33)return;const dt=Math.min(100,t-last);last=t;
    if(!reduce)lam+=dt*0.0035;
    const sc=Math.max(W/(2*Math.PI),H/Math.PI*1.15);
    const proj=d3.geoEquirectangular().scale(sc).translate([W/2,H/2+sc*0.32]).rotate([lam,0]);
    const path=d3.geoPath(proj,ctx);
    ctx.clearRect(0,0,W,H);
    ctx.beginPath();path(d3.geoGraticule10());ctx.strokeStyle='rgba(255,200,150,.06)';ctx.lineWidth=1;ctx.stroke();
    ctx.beginPath();path(geo.land);ctx.fillStyle='rgba(240,164,74,.17)';ctx.fill();ctx.strokeStyle='rgba(240,164,74,.28)';ctx.lineWidth=.8;ctx.stroke();
    ctx.beginPath();path(geo.borders);ctx.strokeStyle='rgba(240,164,74,.1)';ctx.lineWidth=.5;ctx.stroke();
    const lux=proj([6.21,49.63]);
    for(const w of WORLD){const p=proj([w[3],w[2]]);if(!p)continue;ctx.beginPath();ctx.arc(p[0],p[1],1.6,0,7);ctx.fillStyle='rgba(255,214,170,.45)';ctx.fill()}
    if(cur){const p=proj([cur[3],cur[2]]);const k=((t-curAt)%1800)/1800;
      if(p&&lux&&Math.abs(p[0]-lux[0])<W*0.6){const mx=(p[0]+lux[0])/2,my=Math.min(p[1],lux[1])-Math.abs(p[0]-lux[0])*0.25;ctx.beginPath();ctx.moveTo(lux[0],lux[1]);ctx.quadraticCurveTo(mx,my,p[0],p[1]);ctx.setLineDash([4,5]);ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=1.3;ctx.stroke();ctx.setLineDash([])}
      if(p){ctx.beginPath();ctx.arc(p[0],p[1],4+k*22,0,7);ctx.strokeStyle=`rgba(240,120,60,${1-k})`;ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.arc(p[0],p[1],5,0,7);ctx.fillStyle='#f0783c';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke()}}
    if(lux){ctx.beginPath();ctx.arc(lux[0],lux[1],3.5,0,7);ctx.fillStyle='#fff';ctx.fill()}
  }
  // idées qui apparaissent : de préférence des destinations qui ont une fiche détaillée
  let order=[],busy=false;
  async function next(){
    if(busy||!onHome())return;busy=true;
    try{
      if(!order.length)order=WORLD.slice().sort(()=>Math.random()-.5);
      const w=order.pop();const [name,cc,,,id]=w;
      const d=id&&typeof D!=='undefined'?D.find(x=>x.id===id):null;
      let img='';try{const r=await LIVE.wiki(d?d.city:name);img=r&&r.img||''}catch(e){}
      if(!img){try{const l=await LOOK.photos([d?d.city:name]);img=(l[0]||'').replace(/\/1280px-/,'/500px-')}catch(e){}}
      if(!img){busy=false;setTimeout(next,1500);return}
      let price='';if(d&&typeof estFor==='function'){try{price=`≈ ${eur(estFor(d,S).tot)} pour ${S.pax}`}catch(e){}}
      const country=(typeof cName==='function'&&cName(cc)!==cc)?cName(cc):'';
      const html=`<img src="${esc(img)}" alt=""><span><small>Idée de voyage</small><b>${esc(name)}</b><small>${esc(d?d.tag||country:country)}</small>${price?`<span class="pr">${esc(price)}</span>`:'<span class="pr">Voir la fiche →</span>'}</span>`;
      const im=new Image();im.src=img;await new Promise(r=>{im.onload=im.onerror=r;setTimeout(r,3000)});
      if(!pop.hidden){pop.classList.add('out');await new Promise(r=>setTimeout(r,430))}
      pop.classList.remove('out');pop.innerHTML=html;pop.href=id?'#d-'+id:'#q-'+E(name)+'~'+cc;pop.hidden=false;
      pop.style.animation='none';void pop.offsetWidth;pop.style.animation='';
      cur=w;curAt=performance.now();
      // amène doucement la carte vers la destination si elle est hors champ
      const target=-w[3]+40;let diff=((target-lam)%360+540)%360-180;if(Math.abs(diff)>70&&!reduce){const st=lam,t0=performance.now();const go=n=>{const k=Math.min(1,(n-t0)/1600);lam=st+diff*(1-Math.pow(1-k,3));if(k<1)requestAnimationFrame(go)};requestAnimationFrame(go)}
    }finally{busy=false}
  }
  window.heroLam=()=>lam;
  globeLibs().then(g=>{geo=g;size();raf=requestAnimationFrame(draw);next();setInterval(next,7000)}).catch(()=>{});
  addEventListener('resize',()=>{if(geo)size()});
  // résumé des options repliées
  const sum=()=>{const a=$('air'),bits=[];if(a&&S.tr==='avion'&&a.selectedOptions[0])bits.push(a.selectedOptions[0].textContent);if(S.direct)bits.push('vols directs');if($('off')&&$('off').checked)bits.push('hors saison inclus');if($('cheap')&&$('cheap').checked)bits.push('moins chers inclus');$('moreSum').textContent=bits.length?'· '+bits.join(' · '):''};
  $('sf').addEventListener('change',sum);$('trm').addEventListener('click',()=>setTimeout(sum,0));setTimeout(sum,300);
  // compteurs à zéro masqués
  const zc=()=>['nF','nR'].forEach(i=>{const e=$(i);if(e)e.toggleAttribute('data-z',e.textContent.trim()==='0')});
  new MutationObserver(zc).observe($('nF'),{childList:true,characterData:true,subtree:true});new MutationObserver(zc).observe($('nR'),{childList:true,characterData:true,subtree:true});zc();
})();
