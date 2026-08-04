(() => {
  'use strict';

  // Smooth scrolling — gracefully degrades if the CDN is unavailable.
  if (window.Lenis) {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    window.__portfolioLenis = lenis;
    const frame = (time) => {
      lenis.raf(time);
      window.requestAnimationFrame(frame);
    };
    window.requestAnimationFrame(frame);
  }

  // Scroll reveal — disabled animation still leaves content visible.
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.utils.toArray('.reveal').forEach((element, index) => {
      gsap.to(element, {
        opacity: 1,
        y: 0,
        duration: 0.85,
        delay: index < 4 ? index * 0.08 : 0,
        ease: 'power3.out',
        scrollTrigger: { trigger: element, start: 'top 88%', once: true }
      });
    });
  } else {
    document.querySelectorAll('.reveal').forEach((element) => {
      element.style.opacity = '1';
      element.style.transform = 'none';
    });
  }

  // Mobile navigation.
  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.nav-links');
  const closeMenu = () => {
    menu?.classList.remove('is-open');
    menuButton?.setAttribute('aria-expanded', 'false');
  };
  menuButton?.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
  });
  menu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

  document.querySelectorAll('.hero a[href="#sobre"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = document.querySelector('#sobre');
      if (!target) return;
      event.preventDefault();
      const contactTitle = target.querySelector('.contact-title');
      const focusTarget = contactTitle || target;
      // Posiciona o título na faixa superior central, deixando ícones e redes visíveis abaixo.
      const titlePosition = Math.round(window.innerHeight * (window.innerWidth < 700 ? 0.20 : 0.25));
      const destination = Math.max(0, window.scrollY + focusTarget.getBoundingClientRect().top - titlePosition);
      if (window.__portfolioLenis) window.__portfolioLenis.scrollTo(destination, { lock: true });
      else window.scrollTo({ top: destination, behavior: 'smooth' });
      setTimeout(() => target.classList.add('contact-focused'), 650);
      history.pushState(null, '', '#sobre');
    });
  });

  const aboutSection = document.querySelector('#sobre');
  if (aboutSection && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry], instance) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
        aboutSection.classList.add('is-highlighted');
        instance.disconnect();
      }
    }, { threshold: [0.6] });
    observer.observe(aboutSection);
  }

  // Reusable arrow-only carousels.
  document.querySelectorAll('[data-carousel]').forEach((carousel) => {
    const track = carousel.querySelector('.carousel-track');
    const slides = [...carousel.querySelectorAll('.carousel-slide')];
    const previous = carousel.querySelector('.prev');
    const next = carousel.querySelector('.next');
    if (!track || slides.length < 2 || !previous || !next) return;

    let activeIndex = 0;
    const render = () => {
      track.style.transform = `translate3d(-${activeIndex * 100}%, 0, 0)`;
      slides.forEach((slide, index) => slide.setAttribute('aria-hidden', String(index !== activeIndex)));
    };
    previous.addEventListener('click', () => {
      activeIndex = (activeIndex - 1 + slides.length) % slides.length;
      render();
    });
    next.addEventListener('click', () => {
      activeIndex = (activeIndex + 1) % slides.length;
      render();
    });
    render();
  });

  // Isolated image viewer: controls the image only, never the carousel.
  const lightbox = document.querySelector('.lightbox');
  const lightboxImage = lightbox?.querySelector('img');
  const galleryImages = [...document.querySelectorAll('.project-screenshot')];
  let viewerImages = [], viewerIndex = 0, zoom = 1, offsetX = 0, offsetY = 0, dragging = false, startX = 0, startY = 0;
  const renderZoom = () => { if (lightboxImage) lightboxImage.style.transform = `translate3d(${offsetX}px,${offsetY}px,0) scale(${zoom})`; };
  const resetZoom = () => { zoom = 1; offsetX = 0; offsetY = 0; renderZoom(); };
  const showImage = (index) => { viewerIndex = Math.max(0, Math.min(index, viewerImages.length - 1)); const source = viewerImages[viewerIndex]; if (!source || !lightboxImage) return;
    lightbox?.querySelector('[data-viewer=prev]')?.toggleAttribute('disabled', viewerIndex === 0); lightbox?.querySelector('[data-viewer=next]')?.toggleAttribute('disabled', viewerIndex === viewerImages.length - 1); lightboxImage.src = source.currentSrc || source.src; lightboxImage.alt = source.alt; resetZoom(); };
  const closeLightbox = () => { lightbox?.classList.remove('is-open','cinema-mode'); lightbox?.setAttribute('aria-hidden','true'); document.body.style.overflow=''; resetZoom(); };
  const openLightbox = (image) => { const scope = image.closest('[data-carousel]') || image.closest('.project'); viewerImages = [...(scope ? scope.querySelectorAll('.project-screenshot') : [image])]; const index = viewerImages.indexOf(image); showImage(index < 0 ? 0 : index); lightbox?.classList.add('is-open'); lightbox?.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; lightbox?.querySelector('.lightbox-close')?.focus(); };
  galleryImages.forEach((image) => image.addEventListener('click', () => openLightbox(image)));
  const setZoom = (value) => { zoom = Math.min(4, Math.max(1, value)); if (zoom === 1) { offsetX=0; offsetY=0; } renderZoom(); };
  lightbox?.querySelectorAll('[data-viewer]').forEach((control) => control.addEventListener('click', () => { const action=control.dataset.viewer; if(action==='zoom-in')setZoom(zoom+.25); if(action==='zoom-out')setZoom(zoom-.25); if(action==='fit')resetZoom(); if(action==='original')setZoom(1); if(action==='prev')showImage(viewerIndex-1); if(action==='next')showImage(viewerIndex+1); if(action==='fullscreen'){ lightbox.classList.toggle('cinema-mode'); resetZoom(); } }));
  lightboxImage?.addEventListener('wheel', (event) => { event.preventDefault(); setZoom(zoom+(event.deltaY<0?.25:-.25)); }, {passive:false});
  lightboxImage?.addEventListener('dblclick', () => setZoom(zoom>1?1:2));
  lightboxImage?.addEventListener('pointerdown', (event) => { if(zoom<=1)return; dragging=true; startX=event.clientX-offsetX; startY=event.clientY-offsetY; lightboxImage.setPointerCapture(event.pointerId); });
  lightboxImage?.addEventListener('pointermove', (event) => { if(!dragging)return; offsetX=event.clientX-startX; offsetY=event.clientY-startY; renderZoom(); });
  lightboxImage?.addEventListener('pointerup', () => { dragging=false; });
  let pinchStart=0, pinchZoom=1;
  lightboxImage?.addEventListener('touchstart', (event) => { if(event.touches.length===2){ pinchStart=Math.hypot(event.touches[0].clientX-event.touches[1].clientX,event.touches[0].clientY-event.touches[1].clientY); pinchZoom=zoom; } }, {passive:true});
  lightboxImage?.addEventListener('touchmove', (event) => { if(event.touches.length!==2||!pinchStart)return; event.preventDefault(); const distance=Math.hypot(event.touches[0].clientX-event.touches[1].clientX,event.touches[0].clientY-event.touches[1].clientY); setZoom(pinchZoom*distance/pinchStart); }, {passive:false});
  lightboxImage?.addEventListener('touchend', () => { pinchStart=0; });
  lightbox?.addEventListener('click', (event) => { if(event.target===lightbox || event.target.closest('.lightbox-close'))closeLightbox(); });
  document.addEventListener('keydown', (event) => { if(!lightbox?.classList.contains('is-open'))return; if(event.key==='Escape')closeLightbox(); if(event.key==='ArrowLeft' && viewerIndex>0)showImage(viewerIndex-1); if(event.key==='ArrowRight' && viewerIndex<viewerImages.length-1)showImage(viewerIndex+1); });

  const year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();
