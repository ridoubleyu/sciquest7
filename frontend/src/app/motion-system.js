import Lenis from 'lenis';
import { animate } from 'motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';
const CARD_SELECTOR = [
  '.sq-student-stat', '.sq-student-material-card', '.sq-student-continue-card',
  '.sq-klasifikasi-objective-card', '.sq-specimen-tile', '.sq-world-card',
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

function createMotionSystem({ root, outlet }) {
  let curtain;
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
      duration: 0.28,
      ease: [0.76, 0, 0.24, 1]
    });
    await transitionAnimation.finished.catch(() => {});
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
    const exit = animate(panel, { y: [0, 36], opacity: [1, 0] }, {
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
        y: [64, 0], scale: [0.97, 1], opacity: [0.7, 1]
      }, { duration: 0.48, type: 'spring', stiffness: 290, damping: 25 });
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
    runMotion(card, { y: -5, scale: 1.018, rotateX: 1.2, rotateY: -1.1 }, {
      duration: 0.24, ease: 'easeOut'
    });
  }

  function handlePointerOut(event) {
    const target = event.target instanceof Element ? event.target : null;
    const card = target?.closest('.sq-motion-card');
    if (!card || card.contains(event.relatedTarget)) return;
    runMotion(card, { y: 0, scale: 1, rotateX: 0, rotateY: 0 }, {
      duration: 0.34, ease: [0.22, 1, 0.36, 1]
    });
  }

  function handlePointerDown(event) {
    const target = event.target instanceof Element ? event.target : null;
    const control = target?.closest('button, [role="button"], .sq-btn-primary, .sq-student-button');
    if (!control || control.disabled || prefersReducedMotion()) return;
    runMotion(control, { scale: 0.965 }, { duration: 0.1, ease: 'easeOut' });
  }

  function handlePointerUp(event) {
    const target = event.target instanceof Element ? event.target : null;
    const control = target?.closest('button, [role="button"], .sq-btn-primary, .sq-student-button');
    if (!control || prefersReducedMotion()) return;
    runMotion(control, { scale: 1 }, { duration: 0.22, ease: [0.22, 1, 0.36, 1] });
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
    if (!outlet || prefersReducedMotion()) {
      outlet?.querySelectorAll('[data-sq-motion-reveal]').forEach((element) => {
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
        const heading = hero.querySelector('h1, h2');
        const copy = hero.querySelector('[class*="copy"], [class*="content"]');
        const visual = hero.querySelector('[class*="visual"], [class*="art"], [class*="landscape"], img');
        const pageOwnsWelcomeMotion = pageId === 'dashboard-siswa';
        if (heading && !pageOwnsWelcomeMotion) {
          const titleLines = Array.from(heading.children)
            .filter((part) => part.tagName !== 'BR' && part.getClientRects().length > 0);
          if (titleLines.length > 1) {
            gsap.fromTo(titleLines,
              { autoAlpha: 0, y: 34, scale: 0.94, filter: 'blur(9px)' },
              {
                autoAlpha: 1, y: 0, scale: 1, filter: 'blur(0px)',
                duration: 0.84, delay: 0.06,
                stagger: { each: 0.085, from: 'start' },
                ease: 'power4.out', clearProps: 'filter'
              }
            );
          } else {
            gsap.fromTo(heading,
              { autoAlpha: 0, y: 34, scale: 0.9, filter: 'blur(11px)' },
              { autoAlpha: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.92, delay: 0.06, ease: 'power4.out', clearProps: 'filter' }
            );
          }
        }
        if (copy && copy !== heading && !pageOwnsWelcomeMotion) {
          gsap.fromTo(copy,
            { autoAlpha: 0, y: 24 },
            { autoAlpha: 1, y: 0, duration: 0.78, delay: 0.16, ease: 'power3.out' }
          );
        }
        if (visual) {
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
        if (window.innerWidth >= 1120 && heading && hero.offsetHeight > 480 && pageId !== 'expedition') {
          ScrollTrigger.create({
            trigger: hero,
            start: 'top top+=96',
            end: '+=112',
            pin: heading,
            pinSpacing: false,
            anticipatePin: 1,
            id: 'sq-motion-' + pageId + '-pinned-heading'
          });
        }
      }

      const sections = Array.from(outlet.querySelectorAll('section, [data-sq-motion-section]'))
        .filter((section) => !hero || section !== hero && !hero.contains(section));
      sections.forEach((section, index) => {
        const effect = getSectionEffect(section, index, effects);
        section.dataset.sqMotionSection = effect;
        const heading = section.querySelector('h2, h3');
        if (heading) {
          gsap.fromTo(heading,
            { autoAlpha: 0, y: 24, clipPath: 'inset(0 0 22% 0)' },
            {
              autoAlpha: 1, y: 0, clipPath: 'inset(0 0 0% 0)',
              duration: 0.7, ease: 'power3.out',
              scrollTrigger: {
                trigger: heading,
                start: 'top 88%',
                once: true,
                id: 'sq-motion-' + pageId + '-heading-' + index
              }
            }
          );
        }

        const cards = Array.from(section.querySelectorAll(CARD_SELECTOR))
          .filter((card) => card.closest('section') === section || !card.closest('section'));
        cards.forEach((card) => card.classList.add('sq-motion-card'));

        if (!cards.length) {
          const visual = section.querySelector('[class*="visual"], [class*="stage"], [class*="simulation"], [class*="map"]');
          if (visual && effect === 'zoom') {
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
            y: (cardIndex) => 54 + cardIndex * 17,
            scale: (cardIndex) => 0.91 + cardIndex * 0.012,
            autoAlpha: 0.35
          }, {
            y: 0, scale: 1, autoAlpha: 1,
            stagger: 0.08, ease: 'power2.out',
            scrollTrigger: {
              trigger: section, start: 'top 78%', end: 'bottom 48%',
              scrub: 0.75, id: 'sq-motion-' + pageId + '-stack-' + index
            }
          });
        } else if (effect === 'stamp') {
          gsap.fromTo(cards, {
            y: -22, rotation: (cardIndex) => cardIndex % 2 ? 8 : -8,
            scale: 1.28, autoAlpha: 0
          }, {
            x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1,
            duration: 0.86, stagger: 0.13, ease: 'elastic.out(1, 0.58)',
            clearProps: 'transform,filter,opacity,visibility',
            scrollTrigger: {
              trigger: section, start: 'top 84%', once: true,
              id: 'sq-motion-' + pageId + '-stamp-' + index
            }
          });
        } else if (effect === 'zoom') {
          gsap.fromTo(cards, {
            y: (cardIndex) => 46 + cardIndex * 7,
            scale: 0.82, autoAlpha: 0, filter: 'blur(12px)'
          }, {
            x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1, filter: 'blur(0px)',
            duration: 1.05, stagger: 0.105, ease: 'power4.out', clearProps: 'transform,filter,opacity,visibility',
            scrollTrigger: {
              trigger: section, start: 'top 82%', once: true,
              id: 'sq-motion-' + pageId + '-zoom-' + index
            }
          });
        } else if (effect === 'scatter') {
          gsap.fromTo(cards, {
            x: (cardIndex) => cardIndex % 2 ? 42 + cardIndex * 3 : -42 - cardIndex * 3,
            y: (cardIndex) => 36 + (cardIndex % 3) * 10,
            rotation: (cardIndex) => cardIndex % 2 ? 5 : -5,
            scale: 0.9, autoAlpha: 0, filter: 'blur(8px)'
          }, {
            x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1, filter: 'blur(0px)',
            duration: 0.88, stagger: { each: 0.105, from: 'edges' },
            ease: 'power3.out', clearProps: 'transform,filter,opacity,visibility',
            scrollTrigger: {
              trigger: section, start: 'top 86%', once: true,
              id: 'sq-motion-' + pageId + '-scatter-' + index
            }
          });
        } else {
          gsap.fromTo(cards, {
            y: (cardIndex) => 30 + cardIndex * 5,
            rotateX: 7, scale: 0.96, autoAlpha: 0, filter: 'blur(6px)'
          }, {
            x: 0, y: 0, rotateX: 0, scale: 1, autoAlpha: 1, filter: 'blur(0px)',
            duration: 0.88, stagger: 0.105, ease: 'power3.out', clearProps: 'transform,filter,opacity,visibility',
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
        gsap.fromTo(stamps, { scale: 1.65, rotation: -13, autoAlpha: 0, y: -16 }, {
          scale: 1, rotation: 0, autoAlpha: 1, y: 0,
          duration: 0.82, stagger: 0.12, ease: 'elastic.out(1, 0.48)',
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
      initialisePageScenes(route);
      return;
    }

    initialisePageScenes(route);
    if (outlet) {
      runMotion(outlet, { opacity: [0.72, 1], y: [12, 0], scale: [0.988, 1] }, {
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
