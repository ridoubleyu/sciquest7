import Lenis from 'lenis';
import { animate } from 'motion';
import robotMascot from '../assets/images/Aset SciQuest 7/01 Karakter dan Maskot/maskot robot jempol.webp';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';
const CARD_SELECTOR = [
  '.sq-student-stat', '.sq-student-material-card', '.sq-student-continue-card',
  '.sq-specimen-tile', '.sq-world-card',
  '.sq-mission-card', '.sq-quiz-card', '.sq-quiz-answer-option',
  '.sq-ekologi-objective-card', '.sq-ekologi-component-type',
  '.sq-progress-card', '.sq-progress-stat', '.sq-profile-badge-card',
  '.sq-material-card', '.sq-zat-feature-card', '.sq-zat-stage-card',
  '.sq-process-card', '.sq-field-note-photo', '[data-sq-motion-card]'
].join(',');

const HERO_SELECTOR = [
  '.sq-student-hero', '.sq-zat-hero', '.sq-klasifikasi-hero',
  '.sq-ekologi-hero', '.sq-world-hero', '.sq-quiz-hero',
  '.sq-home-hero', '.sq-landing-hero', '.sq-journal-hero',
  '.sq-login-hero', '.sq-register-hero', '[data-sq-motion-hero]'
].join(',');

const PAGE_EFFECTS = Object.freeze({
  home: ['scatter', 'depth', 'stack', 'stamp'],
  'dashboard-siswa': ['depth', 'scatter', 'zoom', 'stamp'],
  'dashboard-admin': ['depth', 'scatter', 'stamp', 'stack'],
  materi: ['scatter', 'depth', 'stack', 'zoom'],
  zat: ['zoom', 'stack', 'stamp', 'scatter'],
  klasifikasi: ['scatter', 'depth', 'stamp', 'stack'],
  ekologi: ['parallax', 'stack', 'depth', 'stamp'],
  expedition: ['stack', 'scatter', 'depth', 'stamp'],
  tantangan: ['scatter', 'stack', 'depth', 'stamp'],
  progres: ['depth', 'stamp', 'scatter', 'stack'],
  profil: ['stamp', 'depth', 'stack', 'scatter'],
  quiz: ['depth', 'scatter', 'stamp', 'stack']
});

function prefersReducedMotion() {
  return document.documentElement.dataset.sqMotion === 'off' ||
    window.matchMedia?.(REDUCED_QUERY).matches === true;
}

function transitionKind(route = {}) {
  const key = (route.id || route.path || '').toLowerCase();
  const world = String(route.world || '').toLowerCase();
  if (world === 'matter-lab' || key.includes('zat')) return 'iris';
  if (world === 'biology-archive' || key.includes('klasifikasi')) return 'scatter';
  if (world === 'ecology-universe' || key.includes('ekologi')) return 'forest';
  if (world === 'learning-world') return 'dissolve';
  if (key.includes('expedition') || key.includes('tantangan')) return 'curtain';
  if (key.includes('profil') || key.includes('register')) return 'dissolve';
  if (key.includes('progres') || key.includes('dashboard')) return 'sweep';
  if (key.includes('materi')) return 'iris';
  return 'sweep';
}

function createRouteCurtain(root) {
  const curtain = document.createElement('div');
  curtain.className = 'sq-motion-curtain';
  curtain.dataset.kind = 'sweep';
  curtain.setAttribute('aria-hidden', 'true');
  curtain.hidden = true;
  root.append(curtain);
  return curtain;
}

function createRouteMascot(root) {
  const mascot = document.createElement('div');
  mascot.className = 'sq-route-mascot';
  mascot.setAttribute('aria-hidden', 'true');
  mascot.hidden = true;

  const image = document.createElement('img');
  image.src = robotMascot;
  image.alt = '';
  image.draggable = false;
  image.decoding = 'async';
  image.loading = 'eager';

  const speech = document.createElement('span');
  speech.className = 'sq-route-mascot-speech';
  speech.textContent = 'GAS, EKSPLORASI!';

  mascot.append(image, speech);
  root.append(mascot);
  return mascot;
}

function createMobileNavigation(root) {
  const nav = document.createElement('nav');
  nav.className = 'sq-motion-bottom-nav';
  nav.setAttribute('aria-label', 'Navigasi cepat SciQuest 7');
  nav.innerHTML = [
    ['home', '/', '⌂', 'Beranda'],
    ['materi', '/materi', '▤', 'Materi'],
    ['tantangan', '/tantangan', '✦', 'Ekspedisi'],
    ['progres', '/progres', '◌', 'Progres'],
    ['profil', '/profil', '◎', 'Profil']
  ].map((item) => '<a href="' + item[1] + '" data-sq-motion-nav="' + item[0] + '" aria-label="' + item[3] + '">' +
    '<span class="sq-motion-bottom-nav-icon" aria-hidden="true">' + item[2] + '</span>' +
    '<span class="sq-motion-bottom-nav-label">' + item[3] + '</span></a>').join('');
  root.append(nav);
  return nav;
}

function createLumiSheet(root) {
  const sheet = document.createElement('div');
  sheet.className = 'sq-motion-sheet';
  sheet.hidden = true;
  sheet.innerHTML = '<button class="sq-motion-sheet-backdrop" type="button" data-sq-sheet-close aria-label="Tutup panduan"></button>' +
    '<section class="sq-motion-sheet-panel" role="dialog" aria-modal="true" aria-labelledby="sq-motion-sheet-title">' +
      '<div class="sq-motion-sheet-grabber" aria-hidden="true"></div>' +
      '<div class="sq-motion-sheet-heading"><span class="sq-motion-sheet-orb" aria-hidden="true">✦</span>' +
        '<div><p class="sq-motion-sheet-eyebrow">LUMI QUICK GUIDE</p><h2 id="sq-motion-sheet-title">Temukan langkah berikutnya</h2></div>' +
      '</div>' +
      '<p class="sq-motion-sheet-copy">Pilih dunia materi untuk belajar, lanjutkan perjalanan dari progres terakhirmu, atau buka Peta Tantangan untuk memulai misi sains.</p>' +
      '<div class="sq-motion-sheet-actions">' +
        '<a href="/materi" data-sq-motion-sheet-route>Jelajahi materi <span aria-hidden="true">↗</span></a>' +
        '<a href="/tantangan" data-sq-motion-sheet-route>Masuk ke ekspedisi <span aria-hidden="true">↗</span></a>' +
      '</div>' +
      '<button class="sq-motion-sheet-close" type="button" data-sq-sheet-close>Tutup panduan</button>' +
    '</section>';
  root.append(sheet);
  return sheet;
}

function pageEffectList(routeId = '') {
  const key = String(routeId).toLowerCase();
  if (PAGE_EFFECTS[key]) return PAGE_EFFECTS[key];
  if (key.includes('zat')) return PAGE_EFFECTS.zat;
  if (key.includes('klasifikasi')) return PAGE_EFFECTS.klasifikasi;
  if (key.includes('ekologi')) return PAGE_EFFECTS.ekologi;
  if (key.includes('expedition')) return PAGE_EFFECTS.expedition;
  if (key.includes('tantangan')) return PAGE_EFFECTS.tantangan;
  if (key.includes('progres')) return PAGE_EFFECTS.progres;
  if (key.includes('profil')) return PAGE_EFFECTS.profil;
  if (key.includes('materi')) return PAGE_EFFECTS.materi;
  return PAGE_EFFECTS.home;
}

function getSectionEffect(section, index, effects) {
  const signature = (section.className || '').toString().toLowerCase();
  if (/simulasi|simulation|simulator|laboratorium|laboratory|lab-stage|glass-stage/.test(signature)) return 'zoom';
  if (/proses|journey|mission|timeline|sequence|chapter-flow/.test(signature)) return 'stack';
  if (/fakta|fact|did-you-know|field-notes|achievement|badge|insight/.test(signature)) return 'stamp';
  if (/landscape|ecosystem-map|parallax/.test(signature)) return 'parallax';
  return effects[index % effects.length] || 'depth';
}


function applyPrimaryTitleScan(root) {
  if (!root || prefersReducedMotion()) return;
  const titles = new Set();
  const firstMainTitle = root.querySelector('h1');
  if (firstMainTitle) titles.add(firstMainTitle);
  root.querySelectorAll('.sq-book-cover-title').forEach((title) => titles.add(title));
  document.querySelectorAll('.sq-student-splash-copy h2').forEach((title) => titles.add(title));

  titles.forEach((title) => {
    if (title.dataset.sqTitleScanReady === 'true') return;
    const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.nodeValue?.trim()) continue;
      if (node.parentElement?.closest('svg,script,style,.sq-title-scan-run')) continue;
      textNodes.push(node);
    }
    if (!textNodes.length) return;

    title.classList.add('sq-title-scan');
    title.dataset.sqTitleScanReady = 'true';
    textNodes.forEach((node) => {
      const parent = node.parentElement || title;
      const ink = getComputedStyle(parent).color || getComputedStyle(title).color;
      const run = document.createElement('span');
      run.className = 'sq-title-scan-run';
      run.style.setProperty('--sq-title-ink', ink);
      run.textContent = node.nodeValue;
      node.replaceWith(run);
    });
  });
}

function createMotionSystem({ root, outlet }) {
  let curtain;
  let routeMascot;
  let routeMascotAnimation = null;
  let routeMascotSequence = 0;
  let mobileNav;
  let lumiSheet;
  let lenis = null;
  let activeContext = null;
  let hasRendered = false;
  let destroyed = false;
  let lastRouteId = '';
  let transitionAnimation = null;
  const motionControls = new WeakMap();
  const cleanups = [];

  const runMotion = (element, keyframes, options) => {
    if (!element || prefersReducedMotion()) return null;
    const previous = motionControls.get(element);
    previous?.stop?.();
    const next = animate(element, keyframes, options);
    motionControls.set(element, next);
    return next;
  };

  function setNavigationActive(route = {}) {
    if (!mobileNav) return;
    const path = route.path || window.location.pathname || '/';
    const activeKey = path.startsWith('/materi') ? 'materi'
      : path.startsWith('/tantangan') || path.startsWith('/expedition') ? 'tantangan'
      : path.startsWith('/progres') ? 'progres'
      : path.startsWith('/profil') ? 'profil'
      : 'home';
    const adminRoute = path.startsWith('/admin') || route.id === 'dashboard-admin';
    const publicRoute = ['home', 'login', 'register', 'tentang'].includes(route.id);
    mobileNav.hidden = adminRoute || publicRoute || route.id === 'not-found';
    mobileNav.querySelectorAll('[data-sq-motion-nav]').forEach((link) => {
      const active = link.dataset.sqMotionNav === activeKey;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function playRouteMascotArrival() {
    if (!routeMascot) return Promise.resolve();
    routeMascotSequence += 1;
    routeMascotAnimation?.stop?.();
    routeMascot.hidden = false;

    const image = routeMascot.querySelector('img');
    const arrival = animate(routeMascot, {
      opacity: [0, 1, 1, 1],
      transform: [
        'translate(-50%, -50%) translate3d(112vw, 62vh, 0) rotate(26deg) scale(.42)',
        'translate(-50%, -50%) translate3d(54vw, 25vh, 0) rotate(-19deg) scale(.9)',
        'translate(-50%, -50%) translate3d(8vw, -5vh, 0) rotate(13deg) scale(1.12)',
        'translate(-50%, -50%) translate3d(0, 0, 0) rotate(-5deg) scale(1)'
      ]
    }, {
      duration: 760,
      ease: [0.18, 0.8, 0.22, 1]
    });
    const bounce = image ? animate(image, {
      transform: [
        'translateY(0) rotate(0deg)',
        'translateY(-15px) rotate(-12deg)',
        'translateY(3px) rotate(10deg)',
        'translateY(-5px) rotate(-5deg)'
      ]
    }, {
      duration: 760,
      ease: [0.2, 0.8, 0.25, 1]
    }) : null;

    routeMascotAnimation = arrival;
    return Promise.all([
      arrival.finished.catch(() => {}),
      bounce?.finished?.catch(() => {})
    ]);
  }

  function playRouteMascotDeparture() {
    if (!routeMascot || routeMascot.hidden) return;
    const sequence = ++routeMascotSequence;
    routeMascotAnimation?.stop?.();

    const image = routeMascot.querySelector('img');
    const departure = animate(routeMascot, {
      opacity: [1, 1, 0],
      transform: [
        'translate(-50%, -50%) translate3d(0, 0, 0) rotate(-5deg) scale(1)',
        'translate(-50%, -50%) translate3d(-28vw, -14vh, 0) rotate(17deg) scale(1.08)',
        'translate(-50%, -50%) translate3d(-116vw, -52vh, 0) rotate(-28deg) scale(.45)'
      ]
    }, {
      duration: 680,
      ease: [0.72, 0, 0.25, 1]
    });
    if (image) {
      animate(image, {
        transform: [
          'translateY(-5px) rotate(-5deg)',
          'translateY(-20px) rotate(16deg)',
          'translateY(8px) rotate(-13deg)'
        ]
      }, { duration: 680, ease: 'easeInOut' });
    }

    routeMascotAnimation = departure;
    departure.finished.catch(() => {}).finally(() => {
      if (sequence === routeMascotSequence && routeMascot) {
        routeMascot.hidden = true;
      }
    });
  }

  async function beforeRouteChange(nextRoute = {}) {
    if (destroyed || !hasRendered || prefersReducedMotion() || !curtain) return;
    transitionAnimation?.stop?.();
    const kind = transitionKind(nextRoute);
    curtain.hidden = false;
    curtain.dataset.kind = kind;
    const opening = kind === 'iris'
      ? { clipPath: ['circle(0% at 52% 48%)', 'circle(150% at 52% 48%)'], opacity: [0, 1] }
      : kind === 'scatter'
        ? { clipPath: ['polygon(0 0, 0 0, 0 100%, 0 100%)', 'polygon(0 0, 100% 0, 86% 100%, 0 100%)'], opacity: [0, 1] }
        : kind === 'forest'
          ? { clipPath: ['inset(0 0 100% 0)', 'inset(0 0 0 0)'], opacity: [0, 1] }
          : kind === 'curtain'
            ? { clipPath: ['polygon(0 0, 0 0, 0 100%, 0 100%)', 'polygon(0 0, 100% 0, 100% 100%, 0 100%)'], opacity: [0, 1] }
            : kind === 'dissolve'
              ? { opacity: [0, 0.96], scale: [0.96, 1.025], filter: ['blur(0px)', 'blur(10px)'] }
              : { clipPath: ['inset(0 100% 0 0)', 'inset(0 0 0 0)'], opacity: [0, 1] };

    transitionAnimation = animate(curtain, opening, {
      duration: 0.34,
      ease: [0.76, 0, 0.24, 1]
    });

    await Promise.all([
      transitionAnimation.finished.catch(() => {}),
      playRouteMascotArrival()
    ]);
  }

  function closeLumiSheet() {
    if (!lumiSheet || lumiSheet.hidden) return;
    const panel = lumiSheet.querySelector('.sq-motion-sheet-panel');
    if (prefersReducedMotion()) {
      lumiSheet.hidden = true;
      lenis?.start?.();
      document.querySelector('[data-sq-lumi-help]')?.setAttribute('aria-expanded', 'false');
      return;
    }
    const exit = animate(panel, { opacity: [1, 0] }, {
      duration: 0.2,
      ease: 'easeIn'
    });
    animate(lumiSheet, { opacity: [1, 0] }, { duration: 0.2, ease: 'easeIn' });
    exit.finished.finally(() => {
      lumiSheet.hidden = true;
      lenis?.start?.();
      document.querySelector('[data-sq-lumi-help]')?.setAttribute('aria-expanded', 'false');
    });
  }

  function openLumiSheet() {
    if (!lumiSheet) return;
    lumiSheet.hidden = false;
    lenis?.stop?.();
    document.querySelector('[data-sq-lumi-help]')?.setAttribute('aria-expanded', 'true');
    if (!prefersReducedMotion()) {
      animate(lumiSheet, { opacity: [0, 1] }, { duration: 0.22, ease: 'easeOut' });
      animate(lumiSheet.querySelector('.sq-motion-sheet-panel'), {
        opacity: [0, 1]
      }, { duration: 0.32, ease: 'easeOut' });
    }
    lumiSheet.querySelector('[data-sq-sheet-close]')?.focus({ preventScroll: true });
  }

  function handleRootClick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest('[data-sq-lumi-help]')) {
      event.preventDefault();
      openLumiSheet();
      return;
    }
    if (target.closest('[data-sq-sheet-close]') || target.classList.contains('sq-motion-sheet')) {
      event.preventDefault();
      closeLumiSheet();
      return;
    }
    if (target.closest('[data-sq-motion-sheet-route]')) closeLumiSheet();
  }

  function handleKeydown(event) {
    if (event.key === 'Escape') closeLumiSheet();
  }

  function handlePointerOver(event) {
    if (!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches || prefersReducedMotion()) return;
    const target = event.target instanceof Element ? event.target : null;
    const card = target?.closest('.sq-motion-card');
    if (!card || card.contains(event.relatedTarget)) return;
    card.classList.add('sq-motion-hover');

  }

  function handlePointerOut(event) {
    const target = event.target instanceof Element ? event.target : null;
    const card = target?.closest('.sq-motion-card');
    if (!card || card.contains(event.relatedTarget)) return;
    card.classList.remove('sq-motion-hover', 'sq-motion-pressed');

  }

  function handlePointerDown(event) {
    const target = event.target instanceof Element ? event.target : null;
    const control = target?.closest('button, [role="button"], .sq-btn-primary, .sq-student-button');
    if (!control || control.disabled || prefersReducedMotion()) return;
    control.classList.add('sq-motion-pressed');
  }

  function handlePointerUp(event) {
    const target = event.target instanceof Element ? event.target : null;
    const control = target?.closest('button, [role="button"], .sq-btn-primary, .sq-student-button');
    if (!control) return;
    control.classList.remove('sq-motion-pressed');
  }

  function handleScroll() {
    const scrolled = window.scrollY > 18;
    root.classList.toggle('sq-is-scrolled', scrolled);
    document.documentElement.dataset.sqScroll = scrolled ? 'active' : 'rest';
  }

  function initialiseLenis() {
    if (prefersReducedMotion() || lenis) return;
    lenis = new Lenis({
      autoRaf: false,
      duration: 1.08,
      easing: (value) => 1 - Math.pow(1 - value, 3),
      smoothWheel: true,
      syncTouch: false,
      anchors: true,
      allowNestedScroll: true,
      wheelMultiplier: 0.92
    });
    lenis.on('scroll', ScrollTrigger.update);
    const ticker = (time) => lenis?.raf(time * 1000);
    gsap.ticker.add(ticker);
    gsap.ticker.lagSmoothing(0);
    cleanups.push(() => gsap.ticker.remove(ticker));
    window.sqLenis = lenis;
  }

  function killPageScenes() {
    activeContext?.revert();
    activeContext = null;
  }

  function initialisePageScenes(route = {}) {
    killPageScenes();
    if (!outlet) return;
    applyPrimaryTitleScan(outlet);
    if (prefersReducedMotion()) {
      outlet.querySelectorAll('[data-sq-motion-reveal]').forEach((element) => {
        element.style.opacity = '1';
        element.style.transform = 'none';
      });
      return;
    }

    const pageId = route.id || document.documentElement.dataset.sqPage || 'page';
    const effects = pageEffectList(pageId);
    activeContext = gsap.context(() => {
      const hero = outlet.querySelector(HERO_SELECTOR) || outlet.querySelector('[class*="hero"]');
      if (hero) {
        const visual = hero.querySelector('[class*="visual"], [class*="art"], [class*="landscape"], img');
        if (visual && !visual.querySelector('h1,h2,h3,h4,h5,p,li,label,button,a')) {
          gsap.to(visual, {
            yPercent: -8,
            rotate: 1.1,
            ease: 'none',
            scrollTrigger: {
              trigger: hero,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.8,
              id: 'sq-motion-' + pageId + '-hero-parallax'
            }
          });
        }
      }

      const sections = Array.from(outlet.querySelectorAll('section, [data-sq-motion-section]'))
        .filter((section) => !hero || section !== hero && !hero.contains(section));
      sections.forEach((section, index) => {
        const effect = getSectionEffect(section, index, effects);
        section.dataset.sqMotionSection = effect;
        const cards = Array.from(section.querySelectorAll(CARD_SELECTOR))
          .filter((card) => card.closest('section') === section || !card.closest('section'));
        cards.forEach((card) => card.classList.add('sq-motion-card'));

        if (!cards.length) {
          const visual = section.querySelector('[class*="visual"], [class*="stage"], [class*="simulation"], [class*="map"]');
          if (visual && effect === 'zoom' && !visual.querySelector('h1,h2,h3,h4,h5,p,li,label,button,a')) {
            gsap.fromTo(visual,
              { autoAlpha: 0, scale: 0.84, y: 36, filter: 'blur(12px)' },
              {
                autoAlpha: 1, scale: 1, y: 0, filter: 'blur(0px)',
                duration: 0.9, ease: 'power3.out',
                scrollTrigger: {
                  trigger: visual, start: 'top 83%', once: true,
                  id: 'sq-motion-' + pageId + '-visual-' + index
                }
              }
            );
          }
          return;
        }

        if (effect === 'stack') {
          gsap.fromTo(cards, {
            autoAlpha: 0.35,
            filter: 'blur(5px)'
          }, {
            autoAlpha: 1,
            filter: 'blur(0px)',
            clearProps: 'filter',
            stagger: 0.08, ease: 'power2.out',
            scrollTrigger: {
              trigger: section, start: 'top 78%', end: 'bottom 48%',
              scrub: 0.75, id: 'sq-motion-' + pageId + '-stack-' + index
            }
          });
        } else if (effect === 'stamp') {
          gsap.fromTo(cards, {
            autoAlpha: 0,
            filter: 'blur(5px)'
          }, {
            autoAlpha: 1,
            filter: 'blur(0px)',
            duration: 0.86, stagger: 0.13, ease: 'power2.out',
            clearProps: 'filter,opacity,visibility',
            scrollTrigger: {
              trigger: section, start: 'top 84%', once: true,
              id: 'sq-motion-' + pageId + '-stamp-' + index
            }
          });
        } else if (effect === 'zoom') {
          gsap.fromTo(cards, {
            autoAlpha: 0, filter: 'blur(8px)'
          }, {
            autoAlpha: 1, filter: 'blur(0px)',
            duration: 1.05, stagger: 0.105, ease: 'power2.out', clearProps: 'filter,opacity,visibility',
            scrollTrigger: {
              trigger: section, start: 'top 82%', once: true,
              id: 'sq-motion-' + pageId + '-zoom-' + index
            }
          });
        } else if (effect === 'scatter') {
          gsap.fromTo(cards, {
            autoAlpha: 0, filter: 'blur(7px)'
          }, {
            autoAlpha: 1, filter: 'blur(0px)',
            duration: 0.88, stagger: { each: 0.105, from: 'edges' },
            ease: 'power2.out', clearProps: 'filter,opacity,visibility',
            scrollTrigger: {
              trigger: section, start: 'top 86%', once: true,
              id: 'sq-motion-' + pageId + '-scatter-' + index
            }
          });
        } else {
          gsap.fromTo(cards, {
            autoAlpha: 0, filter: 'blur(5px)'
          }, {
            autoAlpha: 1, filter: 'blur(0px)',
            duration: 0.88, stagger: 0.105, ease: 'power2.out', clearProps: 'filter,opacity,visibility',
            scrollTrigger: {
              trigger: section, start: 'top 86%', once: true,
              id: 'sq-motion-' + pageId + '-depth-' + index
            }
          });
        }
      });

      const progressBars = outlet.querySelectorAll(
        '.sq-student-mini-progress span, .sq-progress-fill, .sq-profile-progress-fill, .sq-xp-bar-fill, [role="progressbar"] > span'
      );
      progressBars.forEach((bar, index) => {
        gsap.fromTo(bar, { scaleX: 0, transformOrigin: 'left center' }, {
          scaleX: 1, duration: 1.05, delay: Math.min(index * 0.035, 0.28),
          ease: 'power3.out',
          scrollTrigger: {
            trigger: bar, start: 'top 92%', once: true,
            id: 'sq-motion-' + pageId + '-progress-' + index
          }
        });
      });

      const stamps = outlet.querySelectorAll(
        '.sq-field-note-stamp, .sq-profile-badge, .sq-achievement-badge, .sq-quiz-progress-stamp, [data-sq-stamp]'
      );
      if (stamps.length) {
        gsap.fromTo(stamps, { autoAlpha: 0, filter: 'blur(5px)' }, {
          autoAlpha: 1, filter: 'blur(0px)',
          duration: 0.82, stagger: 0.12, ease: 'power2.out', clearProps: 'filter',
          scrollTrigger: {
            trigger: stamps[0].parentElement || outlet,
            start: 'top 86%', once: true,
            id: 'sq-motion-' + pageId + '-achievement-stamps'
          }
        });
      }
    }, outlet);

    requestAnimationFrame(() => requestAnimationFrame(() => ScrollTrigger.refresh()));
  }

  function finishRouteChange(event) {
    const route = event.detail || {};
    lastRouteId = route.id || lastRouteId;
    hasRendered = true;
    setNavigationActive(route);
    closeLumiSheet();
    if (prefersReducedMotion()) {
      if (curtain) curtain.hidden = true;
      if (routeMascot) routeMascot.hidden = true;
      initialisePageScenes(route);
      return;
    }

    playRouteMascotDeparture();
    initialisePageScenes(route);
    if (outlet) {
      runMotion(outlet, { opacity: [0.82, 1], filter: ['blur(3px)', 'blur(0px)'] }, {
        duration: 0.68, ease: [0.22, 1, 0.36, 1]
      });
    }
    if (curtain && !curtain.hidden) {
      const kind = curtain.dataset.kind || transitionKind(route);
      const closing = kind === 'iris'
        ? { clipPath: ['circle(150% at 52% 48%)', 'circle(0% at 52% 48%)'], opacity: [1, 0] }
        : kind === 'scatter'
          ? { clipPath: ['polygon(0 0, 100% 0, 86% 100%, 0 100%)', 'polygon(100% 0, 100% 0, 100% 100%, 100% 100%)'], opacity: [1, 0] }
          : kind === 'forest'
            ? { clipPath: ['inset(0 0 0 0)', 'inset(0 0 100% 0)'], opacity: [1, 0] }
            : kind === 'curtain'
              ? { clipPath: ['polygon(0 0, 100% 0, 100% 100%, 0 100%)', 'polygon(100% 0, 100% 0, 100% 100%, 100% 100%)'], opacity: [1, 0] }
              : kind === 'dissolve'
                ? { opacity: [0.96, 0], scale: [1.025, 1.04], filter: ['blur(10px)', 'blur(0px)'] }
                : { clipPath: ['inset(0 0 0 0)', 'inset(0 0 0 100%)'], opacity: [1, 0] };
      transitionAnimation = animate(curtain, closing, {
        duration: 0.52, ease: [0.76, 0, 0.24, 1]
      });
      transitionAnimation.finished.catch(() => {}).finally(() => {
        if (curtain) curtain.hidden = true;
      });
    }
  }

  function handleRouteChange(event) {
    setNavigationActive(event.detail || {});
  }

  function mount() {
    if (destroyed || !root || !outlet) return null;
    curtain = createRouteCurtain(root);
    routeMascot = createRouteMascot(root);
    mobileNav = createMobileNavigation(root);
    lumiSheet = createLumiSheet(root);
    initialiseLenis();

    root.addEventListener('click', handleRootClick);
    root.addEventListener('pointerover', handlePointerOver, { passive: true });
    root.addEventListener('pointerout', handlePointerOut, { passive: true });
    root.addEventListener('pointerdown', handlePointerDown, { passive: true });
    root.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('keydown', handleKeydown);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('sciquest:routechange', handleRouteChange);
    window.addEventListener('sciquest:page-rendered', finishRouteChange);
    handleScroll();

    const api = {
      beforeRouteChange,
      refresh: () => {
        initialisePageScenes({ id: lastRouteId });
        ScrollTrigger.refresh();
        lenis?.resize?.();
      },
      scrollTo: (target, options = {}) => lenis?.scrollTo(target, options),
      destroy: () => {
        if (destroyed) return;
        destroyed = true;
        killPageScenes();
        transitionAnimation?.stop?.();
        routeMascotAnimation?.stop?.();
        routeMascotSequence += 1;
        lenis?.destroy?.();
        lenis = null;
        delete window.sqLenis;
        cleanups.splice(0).forEach((cleanup) => cleanup());
        root.removeEventListener('click', handleRootClick);
        root.removeEventListener('pointerover', handlePointerOver);
        root.removeEventListener('pointerout', handlePointerOut);
        root.removeEventListener('pointerdown', handlePointerDown);
        root.removeEventListener('pointerup', handlePointerUp);
        window.removeEventListener('keydown', handleKeydown);
        window.removeEventListener('scroll', handleScroll);
        window.removeEventListener('sciquest:routechange', handleRouteChange);
        window.removeEventListener('sciquest:page-rendered', finishRouteChange);
        curtain?.remove();
        routeMascot?.remove();
        routeMascot = null;
        mobileNav?.remove();
        lumiSheet?.remove();
        root.classList.remove('sq-is-scrolled');
        delete document.documentElement.dataset.sqScroll;
        if (window.sqMotionSystem === api) delete window.sqMotionSystem;
      }
    };
    window.sqMotionSystem = api;
    return api;
  }

  return { mount };
}

export { createMotionSystem };
