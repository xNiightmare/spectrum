(() => {
 'use strict';
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const mobile=matchMedia('(max-width: 1023px)');
 const nav=document.querySelector('#site-navigation');
 const toggle=document.querySelector('.menu-toggle');
 const dropdowns=[...document.querySelectorAll('.nav-dropdown')];
 const closeMenu=()=>{nav?.classList.remove('is-open');toggle?.setAttribute('aria-expanded','false');document.body.classList.remove('menu-open');};
 if(nav&&toggle){
  toggle.hidden=false;
  toggle.addEventListener('click',()=>{const opening=toggle.getAttribute('aria-expanded')!=='true';closeMenu();if(opening){nav.classList.add('is-open');toggle.setAttribute('aria-expanded','true');document.body.classList.add('menu-open');nav.querySelector('a').focus();}});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{closeMenu();dropdowns.forEach(d=>d.open=false);}));
  mobile.addEventListener('change',closeMenu);
 }
 dropdowns.forEach(d=>d.addEventListener('toggle',()=>{d.querySelector('summary').setAttribute('aria-expanded',String(d.open));if(d.open)dropdowns.filter(x=>x!==d).forEach(x=>x.open=false);}));
 document.addEventListener('click',e=>{if(!e.target.closest('.site-header')){closeMenu();dropdowns.forEach(d=>d.open=false);}});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
   const opened=dropdowns.find(d=>d.open);
   if(opened){opened.open=false;opened.querySelector('summary').focus();}
   else if(nav?.classList.contains('is-open')){closeMenu();toggle.focus();}
  }
  if(e.key==='Tab'&&nav?.classList.contains('is-open')&&mobile.matches){
   const visible=[toggle,...nav.querySelectorAll('a,summary')].filter(x=>x.getClientRects().length);
   const first=visible[0],last=visible[visible.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }
 });
 const current=location.pathname.split('/').pop()||'index.html';
 document.querySelectorAll('.site-navigation a').forEach(a=>{if(a.getAttribute('href')===current)a.setAttribute('aria-current','page');});
 document.querySelectorAll('[data-year]').forEach(x=>x.textContent=String(new Date().getFullYear()));
 document.querySelectorAll('[data-carousel]').forEach(section=>{
  const track=section.querySelector('.carousel-track'),prev=section.querySelector('[data-prev]'),next=section.querySelector('[data-next]'),status=section.querySelector('.carousel-status');
  if(!track||!prev||!next)return;
  section.querySelector('.carousel-controls').hidden=false;
  const cards=[...track.children];
  const positions=()=>cards.map(x=>x.offsetLeft-cards[0].offsetLeft);
  const index=()=>positions().reduce((best,x,i,all)=>Math.abs(x-track.scrollLeft)<Math.abs(all[best]-track.scrollLeft)?i:best,0);
  const update=()=>{prev.disabled=track.scrollLeft<2;next.disabled=track.scrollLeft>=track.scrollWidth-track.clientWidth-2;status.textContent=`${index()+1} de ${cards.length}`;};
  const move=direction=>track.scrollTo({left:positions()[Math.max(0,Math.min(cards.length-1,index()+direction))],behavior:motion.matches?'instant':'smooth'});
  prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
  track.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}if(e.key==='Home'||e.key==='End'){e.preventDefault();track.scrollTo({left:e.key==='Home'?0:track.scrollWidth,behavior:'instant'});}});
  track.addEventListener('scroll',update,{passive:true});new ResizeObserver(update).observe(track);update();
 });
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){if(!motion.matches)entry.target.classList.add('reveal-animate');observer.unobserve(entry.target);}}),{threshold:.14});
  document.querySelectorAll('[data-reveal]').forEach(x=>observer.observe(x));
 }
 const hero=document.querySelector('.home-hero'),wave=document.querySelector('.hero-wave');
 if(hero&&wave&&matchMedia('(pointer:fine)').matches){let frame=0;hero.addEventListener('pointermove',e=>{if(motion.matches||frame)return;frame=requestAnimationFrame(()=>{wave.style.transform=`translateY(${(e.clientY/innerHeight-.5)*12}px)`;frame=0;});},{passive:true});hero.addEventListener('pointerleave',()=>wave.style.transform='');}
 const intro=document.querySelector('.brand-intro');
 if(intro&&!motion.matches){try{if(!sessionStorage.getItem('spectrum-intro')){intro.hidden=false;sessionStorage.setItem('spectrum-intro','1');intro.addEventListener('animationend',()=>intro.hidden=true,{once:true});setTimeout(()=>intro.hidden=true,650);}}catch{intro.hidden=true;}}
 const catalog=document.querySelector('[data-catalog]');
 if(catalog){
  const search=catalog.querySelector('input'),category=catalog.querySelector('select'),items=[...catalog.querySelectorAll('[data-category]')];
  const normalize=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const filter=()=>{let count=0;items.forEach(item=>{const show=(category.value==='all'||category.value===item.dataset.category)&&normalize(item.textContent).includes(normalize(search.value));item.hidden=!show;if(show)count++;});catalog.querySelector('[role="status"]').textContent=`${count} ${count===1?'solución':'soluciones'}`;catalog.querySelector('.catalog-empty').hidden=count!==0;};
  search.addEventListener('input',filter);category.addEventListener('change',filter);catalog.querySelector('[data-reset]').addEventListener('click',()=>{search.value='';category.value='all';filter();search.focus();});catalog.querySelector('.catalog-controls').hidden=false;filter();
  const reveal=()=>{if(location.hash==='#soluciones')catalog.querySelector('details').open=true;};reveal();addEventListener('hashchange',reveal);
 }

 document.querySelectorAll('.carousel').forEach(carousel=>{
  const items=[...carousel.querySelectorAll('.carousel-inner > .item')];if(!items.length)return;
  carousel.classList.add('native-carousel');let active=Math.max(0,items.findIndex(x=>x.classList.contains('active')));
  const indicators=[...carousel.querySelectorAll('[data-slide-to]')];
  const show=n=>{active=(n+items.length)%items.length;items.forEach((item,i)=>{item.classList.toggle('active',i===active);item.setAttribute('aria-hidden',String(i!==active));});indicators.forEach((item,i)=>{item.classList.toggle('active',i===active);item.setAttribute('aria-current',String(i===active));});};
  carousel.querySelectorAll('[data-slide]').forEach(control=>{control.addEventListener('click',e=>{e.preventDefault();show(active+(control.dataset.slide==='prev'?-1:1));});control.setAttribute('aria-label',control.dataset.slide==='prev'?'Imagen anterior':'Siguiente imagen');});
  indicators.forEach((indicator,i)=>{indicator.setAttribute('role','button');indicator.tabIndex=0;indicator.setAttribute('aria-label','Ver imagen '+(i+1));indicator.addEventListener('click',()=>show(i));indicator.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(i);}});});show(active);
 });
 const galleryLinks=[...document.querySelectorAll('a[data-fancybox]')];
 if(galleryLinks.length&&typeof HTMLDialogElement!=='undefined'){
  const dialog=document.createElement('dialog');dialog.className='photo-dialog';dialog.setAttribute('aria-label','Vista ampliada de fotografía');
  const close=document.createElement('button');close.type='button';close.textContent='Cerrar';close.className='photo-close';
  const photo=document.createElement('img');photo.alt='Fotografía técnica ampliada';dialog.append(close,photo);document.body.append(dialog);
  let source=null;close.addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener('close',()=>{document.body.classList.remove('photo-open');source?.focus();});
  galleryLinks.forEach(link=>link.addEventListener('click',e=>{const url=new URL(link.href,location.href);if(url.origin!==location.origin||!url.pathname.startsWith('/images/'))return;e.preventDefault();source=link;photo.src=url.href;photo.alt=(link.closest('.case-block')||link).querySelector('img')?.alt||'Fotografía técnica de Spectrum';dialog.showModal();document.body.classList.add('photo-open');}));
 }
 const formFrame=document.querySelector('.contact-form-frame');
 if(formFrame)addEventListener('message',event=>{if(event.origin!==location.origin||event.source!==formFrame.contentWindow||event.data?.type!=='spectrum-form-height')return;const height=event.data.height;if(Number.isFinite(height)&&height>=100&&height<=4000)formFrame.style.height=Math.ceil(height)+16+'px';});
})();
/* Photographic sequence and editorial motion; all content remains available without JS. */
(() => {
 const home=document.querySelector('.modern-home');if(!home)return;
 const preference=matchMedia('(prefers-reduced-motion: reduce)');
 const pause=document.querySelector('[data-motion-toggle]');let paused=preference.matches;
 const apply=()=>{home.classList.toggle('motion-enabled',!preference.matches);home.classList.toggle('motion-paused',paused);if(pause){pause.textContent=paused?'Activar movimiento':'Pausar movimiento';pause.setAttribute('aria-pressed',String(paused));}};
 pause?.addEventListener('click',()=>{paused=!paused;apply();});preference.addEventListener('change',()=>{paused=preference.matches;apply();});apply();
 const hero=document.querySelector('.home-hero'),scenes=[document.querySelector('.hero-image'),...document.querySelectorAll('.hero-scene')];
 const labels=['Medición industrial','Acústica arquitectónica','Control de ruido'];let scene=0,heroVisible=true;
 const showScene=()=>{scene=(scene+1)%scenes.length;scenes.forEach((img,i)=>{img.classList.toggle('is-active',i===scene);if(i===0)img.classList.toggle('is-inactive',scene!==0);});document.querySelector('.scene-caption').textContent=`0${scene+1} / 03 · ${labels[scene]}`;};
 document.querySelector('[data-scene-next]')?.addEventListener('click',showScene);
 if(!preference.matches)document.querySelector('.hero-playback').hidden=false;
 new IntersectionObserver(entries=>heroVisible=entries[0].isIntersecting).observe(hero);
 setInterval(()=>{if(!paused&&!preference.matches&&!document.hidden&&heroVisible&&!hero.matches(':focus-within'))showScene();},7500);
 const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('is-in-view');if(!paused&&!preference.matches)target.classList.add('reveal-animate');observer.unobserve(target);}}),{threshold:.15});
 document.querySelectorAll('.process-path li,.technology-item,.principles-grid article,.about-visual').forEach((item,i)=>{item.style.animationDelay=`${i%3*100}ms`;observer.observe(item);});
 document.querySelectorAll('[data-carousel]').forEach(section=>{
  const track=section.querySelector('.carousel-track'),controls=section.querySelector('.carousel-controls');if(!track||!controls)return;
  let visible=false,stopped=false,hover=false;const button=document.createElement('button');button.type='button';button.dataset.autoplay='';button.textContent='Pausar carrusel';button.setAttribute('aria-pressed','false');controls.append(button);
  const refresh=()=>{button.textContent=stopped?'Activar carrusel':'Pausar carrusel';button.setAttribute('aria-pressed',String(stopped));};
  button.addEventListener('click',()=>{stopped=!stopped;refresh();});
  track.addEventListener('pointerdown',()=>{stopped=true;refresh();},{passive:true});track.addEventListener('keydown',()=>{stopped=true;refresh();});
  section.querySelectorAll('[data-prev],[data-next]').forEach(b=>b.addEventListener('click',()=>{stopped=true;refresh();}));
  section.addEventListener('mouseenter',()=>hover=true);section.addEventListener('mouseleave',()=>hover=false);
  new IntersectionObserver(entries=>visible=entries[0].isIntersecting,{threshold:.2}).observe(section);
  setInterval(()=>{if(!visible||hover||stopped||paused||preference.matches||document.hidden||section.matches(':focus-within'))return;const distance=track.children[1].offsetLeft-track.children[0].offsetLeft;const atEnd=track.scrollLeft>=track.scrollWidth-track.clientWidth-4;track.scrollTo({left:atEnd?0:track.scrollLeft+distance,behavior:'smooth'});},section.classList.contains('clients-section')?2800:5200);
 });
})();
