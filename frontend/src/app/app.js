/* =========================================================
   SCIQUEST 7
   APPLICATION INITIALIZATION

   Main application controller:
- Application shell & ambient motion layer
- Navigation & world theme sync
- Router with smooth view transitions
- Global state & interactive notifications
- Authentication session restoration
- Backend profile, progress & XP synchronization
- Accessibility regions & clean teardown
========================================================= */

import { createAppState } from './state.js';
import { createRouter } from './router.js';
import { createMotionSystem } from './motion-system.js';
import { syncViewportShell } from './viewport-shell.js';
import { mountNavigation } from './navigation.js';
import { initializeAudioManager } from '../services/audio-service.js';

import {
  isAuthenticated,
  getCurrentUser
} from '../services/auth-service.js';

import {
  getMyProgress,
  getXPOverview
} from '../services/progres-service.js';


/* =========================================================
   APPLICATION CONFIGURATION
========================================================= */

const APP_CONFIG = {
  name: 'SciQuest 7',
  language: 'id',
  rootSelector: '#app',
  version: '2026.7'
};

const WORLD_MAP = {
  hub: {
    themeColor: '#e6dcc6',
    title: 'SciQuest 7 — Jelajahi Dunia IPA'
  },

  'matter-lab': {
    themeColor: '#d9e4ea',
    title: 'Zat dan Perubahannya — SciQuest 7'
  },

  'biology-archive': {
    themeColor: '#e3d8c1',
    title: 'Klasifikasi Makhluk Hidup — SciQuest 7'
  },

  'ecology-universe': {
    themeColor: '#d6e2dc',
    title: 'Ekologi dan Keanekaragaman Hayati — SciQuest 7'
  }
};

const MATERIAL_TO_WORLD = {
  'zat-dan-perubahannya': 'matter-lab',
  'klasifikasi-makhluk-hidup': 'biology-archive',
  'ekologi-dan-keanekaragaman-hayati': 'ecology-universe'
};

let worldTransitionTimer = null;


/* =========================================================
   APPLICATION SHELL
========================================================= */

function createAppShell() {
  return `
    <div class="sq-app sq-shell" data-sq-app>

      <!-- Skip Link untuk Navigasi Keyboard & Screen Reader -->
      <a class="sq-skip-link sq-sr-only" href="#sq-main">
        Langsung ke konten utama
      </a>

      <!-- Lapisan Gerak & Kedalaman Latar -->
      <div class="sq-ambient-layer" data-sq-ambient aria-hidden="true">
        <div class="sq-orb sq-orb--one"></div>
        <div class="sq-orb sq-orb--two"></div>
        <div class="sq-grid-overlay"></div>
      </div>

      <!-- Public pill navbar / authenticated global sidebar -->
      <header
        class="sq-header"
        data-sq-navigation
        id="sq-header"
        role="banner"
      ></header>

      <div class="sq-workspace" data-sq-workspace>
        <div class="sq-page-toolbar" data-sq-page-toolbar hidden>
          <button type="button" class="sq-sidebar-toggle" data-sq-sidebar-toggle aria-label="Buka menu navigasi" aria-expanded="false">
            <span aria-hidden="true">☰</span>
          </button>
          <button type="button" class="sq-global-back" data-sq-global-back aria-label="Kembali ke dashboard">
            <span class="sq-global-back-arrow" aria-hidden="true">←</span>
            <span>Kembali ke Dashboard</span>
          </button>
          <span class="sq-page-toolbar-caption">SCIQUEST 7 <i>·</i> RUANG EKSPLORASI</span>
        </div>

        <!-- Main Page Content -->
        <main
          class="sq-main"
          data-sq-outlet
          id="sq-main"
          role="main"
          tabindex="-1"
        >
          <div class="sq-page-content sq-page-enter"></div>
        </main>

        <!-- Global Footer -->
        <footer
          class="sq-footer"
          data-sq-footer
          id="sq-footer"
          role="contentinfo"
        >
        <div class="container py-4">
          <div class="sq-panel p-3 p-md-4 d-flex flex-wrap align-items-center justify-content-between gap-3">

            <div>
              <span class="font-display fw-bold">SciQuest 7</span>

              <span class="text-muted-custom small ms-2">
                Eksplorasi IPA Kelas VII · 3 Materi Inti Interaktif
              </span>
            </div>

            <div class="d-flex flex-wrap align-items-center gap-2">

              <button
                type="button"
                class="sq-chip"
                data-sq-quick-route="home"
                data-sq-world="hub"
              >
                Beranda
              </button>

              <button
                type="button"
                class="sq-chip"
                data-sq-quick-route="materials"
              >
                Materi
              </button>

              <button
                type="button"
                class="sq-chip"
                data-sq-quick-route="quiz"
              >
                Quiz
              </button>

              <button
                type="button"
                class="sq-chip"
                data-sq-quick-route="profile"
              >
                Profil
              </button>

            </div>
          </div>
        </div>
        </footer>
      </div>

      <!-- Notification Region -->
      <div
        class="sq-notification-region"
        data-sq-notifications
        id="sq-notifications"
        aria-live="polite"
        aria-atomic="false"
      ></div>

      <!-- Accessibility Announcements -->
      <div
        class="sq-sr-only"
        data-sq-announcements
        aria-live="polite"
        aria-atomic="true"
      ></div>

    </div>
  `;
}


/* =========================================================
   APPLICATION VALIDATION
========================================================= */

function validateApplicationRoot(root) {
  if (!(root instanceof HTMLElement)) {
    throw new TypeError(
      'SciQuest 7: Root aplikasi harus berupa elemen HTML.'
    );
  }

  return true;
}


/* =========================================================
   WORLD SYNC
========================================================= */

function resolveWorldFromState(state) {
  const snapshot =
    typeof state?.getState === 'function'
      ? state.getState()
      : state;

  const activeMaterial =
    snapshot?.learning?.activeMaterial ??
    snapshot?.activeMaterial ??
    null;

  if (
    activeMaterial &&
    MATERIAL_TO_WORLD[activeMaterial]
  ) {
    return MATERIAL_TO_WORLD[activeMaterial];
  }

  const declaredWorld =
    snapshot?.navigation?.world;

  if (
    declaredWorld &&
    WORLD_MAP[declaredWorld]
  ) {
    return declaredWorld;
  }

  const route = String(
    [
      snapshot?.navigation?.currentPath ?? '',
      snapshot?.navigation?.currentPage ?? '',
      window.location.hash ?? '',
      window.location.pathname ?? ''
    ].join(' ')
  ).toLowerCase();

  if (
    route.includes('matter') ||
    route.includes('zat')
  ) {
    return 'matter-lab';
  }

  if (
    route.includes('biology') ||
    route.includes('klasifikasi')
  ) {
    return 'biology-archive';
  }

  if (
    route.includes('ecology') ||
    route.includes('ekologi')
  ) {
    return 'ecology-universe';
  }

  return 'hub';
}


function applyWorldAtmosphere(worldKey, { emitEvent = false } = {}) {
  const key = WORLD_MAP[worldKey]
    ? worldKey
    : 'hub';

  const info = WORLD_MAP[key];
  const rootEl = document.documentElement;
  const previousWorld = rootEl.getAttribute('data-world');

  rootEl.setAttribute('data-world', key);
  rootEl.dataset.worldTransition = 'active';
  document.title = info.title;

  const themeMeta = document.getElementById('meta-theme-color');
  if (themeMeta) {
    themeMeta.setAttribute('content', info.themeColor);
  }

  try {
    sessionStorage.setItem('sciquest:world', key);
  } catch {
    // Abaikan jika penyimpanan dibatasi.
  }

  window.clearTimeout(worldTransitionTimer);
  worldTransitionTimer = window.setTimeout(() => {
    delete rootEl.dataset.worldTransition;
  }, 520);

  if (emitEvent && previousWorld !== key) {
    window.dispatchEvent(
      new CustomEvent('sciquest:world-change', {
        detail: { world: key }
      })
    );
  }
}


/* =========================================================
   NOTIFICATION & ACCESSIBILITY HELPERS
========================================================= */

function createNotifier(
  notificationRoot,
  announcementsRoot
) {
  let toastCounter = 0;
  const activeTimers = new Set();

  function announce(message) {
    if (!announcementsRoot || !message) {
      return;
    }

    announcementsRoot.textContent = '';

    requestAnimationFrame(() => {
      announcementsRoot.textContent = message;
    });
  }

  function notify(message, tone = 'info') {
    if (!message) {
      return;
    }

    announce(message);

    if (!notificationRoot) {
      return;
    }

    toastCounter += 1;

    const id = `sq-toast-${toastCounter}`;
    const toast = document.createElement('div');

    toast.id = id;
    toast.className = 'sq-panel px-3 py-2 mb-2 small fw-semibold sq-page-enter';
    toast.setAttribute('role', 'status');
    toast.style.cssText =
      'pointer-events:auto; border-left: 4px solid var(--accent-primary); max-width: 340px;';
    toast.dataset.tone = tone;
    toast.textContent = message;

    notificationRoot.appendChild(toast);

    const dismissTimer = window.setTimeout(() => {
      activeTimers.delete(dismissTimer);

      toast.style.opacity = '0';
      toast.style.transform = 'translateY(6px)';
      toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';

      const removeTimer = window.setTimeout(() => {
        activeTimers.delete(removeTimer);
        toast.remove();
      }, 260);

      activeTimers.add(removeTimer);
    }, 2800);

    activeTimers.add(dismissTimer);
  }

  function destroy() {
    activeTimers.forEach((timerId) => {
      window.clearTimeout(timerId);
    });

    activeTimers.clear();
    notificationRoot?.replaceChildren();
  }

  return {
    notify,
    announce,
    destroy
  };
}


import { mountMascotDecorations } from '../features/mascot/mascot-system.js';

/* =========================================================
   PAGE TRANSITION HELPER
========================================================= */

function attachOutletMotion(pageOutlet) {
  const contentContainer = pageOutlet.querySelector('.sq-page-content') || pageOutlet;
  const legacyEntranceClasses = [
    'sq-page-enter','sq-page-enter-soft','sq-page-enter-depth',
    'sq-page-enter--dashboard','sq-page-enter--materials','sq-page-enter--expedition',
    'sq-page-enter--progress','sq-page-enter--profile'
  ];
  let activeAnimation = null;
  let activeMascotCleanup = null;
  let viewportShellCleanup = null;

  /* Per-route entrance cues: subtle opacity/transform only, always 200 ms. */
  const routeTransitions = Object.freeze({
    home: { from: 'translate3d(0,5px,0)', easing: 'cubic-bezier(.2,.8,.2,1)' },
    register: { from: 'translate3d(-5px,0,0) scale(.998)', easing: 'cubic-bezier(.16,1,.3,1)' },
    login: { from: 'translate3d(5px,0,0) scale(.998)', easing: 'cubic-bezier(.22,.68,0,1)' },
    dashboard: { from: 'translate3d(0,2px,0) scale(.999)', easing: 'ease-out' },
    'dashboard-siswa': { from: 'translate3d(0,-3px,0)', easing: 'cubic-bezier(.2,.7,.2,1)' },
    tantangan: { from: 'translate3d(-4px,2px,0)', easing: 'cubic-bezier(.3,0,.2,1)' },
    expedition: { from: 'scale(.996)', easing: 'linear' },
    'tantangan-world': { from: 'translate3d(4px,0,0)', easing: 'cubic-bezier(.18,.7,.25,1)' },
    progres: { from: 'translate3d(0,-4px,0) scale(.999)', easing: 'ease-in-out' },
    'dashboard-admin': { from: 'translate3d(3px,0,0) scale(.999)', easing: 'cubic-bezier(.2,.75,.25,1)' },
    'admin-users': { from: 'translate3d(0,3px,0) scale(.998)', easing: 'ease-out' },
    'admin-users-create': { from: 'translate3d(-4px,2px,0)', easing: 'cubic-bezier(.2,.8,.2,1)' },
    'admin-user-detail': { from: 'translate3d(0,-3px,0) scale(.999)', easing: 'ease-in-out' },
    'admin-user-edit': { from: 'translate3d(4px,2px,0)', easing: 'cubic-bezier(.18,.72,.2,1)' },
    'admin-materials': { from: 'translate3d(0,4px,0) scale(.999)', easing: 'ease-out' },
    'admin-material-create': { from: 'translate3d(-5px,-2px,0)', easing: 'cubic-bezier(.2,.8,.2,1)' },
    'admin-material-detail': { from: 'translate3d(5px,-2px,0)', easing: 'cubic-bezier(.18,.72,.2,1)' },
    'admin-material-edit': { from: 'translate3d(0,-4px,0) scale(.998)', easing: 'ease-in-out' },
    'admin-submaterial-create': { from: 'translate3d(-4px,-2px,0) scale(.999)', easing: 'cubic-bezier(.2,.8,.2,1)' },
    'admin-submaterial-edit': { from: 'translate3d(4px,-2px,0) scale(.999)', easing: 'cubic-bezier(.18,.72,.2,1)' },
    'admin-submaterial-editor': { from: 'translate3d(0,2px,0) scale(.995)', easing: 'ease-out' },
    'admin-quizzes': { from: 'translate3d(-3px,3px,0)', easing: 'cubic-bezier(.2,.8,.2,1)' },
    'admin-quiz-create': { from: 'translate3d(3px,3px,0) scale(.998)', easing: 'cubic-bezier(.18,.72,.2,1)' },
    'admin-challenges': { from: 'translate3d(0,3px,0) scale(.997)', easing: 'ease-out' },
    'admin-challenge-create': { from: 'translate3d(-3px,-3px,0) scale(.999)', easing: 'cubic-bezier(.2,.8,.2,1)' },
    'admin-challenge-edit': { from: 'translate3d(3px,-3px,0) scale(.999)', easing: 'cubic-bezier(.18,.72,.2,1)' },
    'admin-challenge-detail': { from: 'translate3d(0,-2px,0) scale(.997)', easing: 'ease-in-out' },
    'admin-challenge-preview': { from: 'scale(.994)', easing: 'cubic-bezier(.2,.8,.2,1)' },
    'admin-monitoring': { from: 'translate3d(-2px,1px,0) scale(.998)', easing: 'ease-out' },
    'admin-monitoring-detail': { from: 'translate3d(2px,-1px,0) scale(.998)', easing: 'ease-in-out' },
    materi: { from: 'translate3d(0,4px,0)', easing: 'cubic-bezier(.2,.75,.25,1)' },
    zat: { from: 'translate3d(-3px,0,0) scale(.999)', easing: 'ease-in-out' },
    klasifikasi: { from: 'translate3d(3px,0,0) scale(.999)', easing: 'cubic-bezier(.2,.8,.2,1)' },
    ekologi: { from: 'translate3d(0,3px,0) scale(.998)', easing: 'ease-out' },
    'materi-pengalaman-subbab': { from: 'translate3d(0,-3px,0) scale(.999)', easing: 'cubic-bezier(.18,.72,.2,1)' },
    quiz: { from: 'translate3d(0,0,0) scale(.994)', easing: 'ease-out' },
    profil: { from: 'translate3d(-4px,0,0)', easing: 'cubic-bezier(.2,.8,.2,1)' },
    pengaturan: { from: 'translate3d(0,4px,0) scale(.998)', easing: 'ease-in-out' },
    tentang: { from: 'translate3d(0,-4px,0)', easing: 'ease-out' },
    'not-found': { from: 'translate3d(4px,2px,0) scale(.998)', easing: 'cubic-bezier(.2,.8,.2,1)' },
    'access-denied': { from: 'translate3d(-3px,2px,0) scale(.999)', easing: 'ease-in-out' },
    'route-error': { from: 'translate3d(2px,-3px,0) scale(.998)', easing: 'ease-out' }
  });

  const resolveMotionTarget = () =>
    contentContainer.querySelector('.sq-route-motion-target') ||
    contentContainer.firstElementChild ||
    contentContainer;

  const handlePageRendered = (event) => {
    const route = event.detail || {};
    const routeId = String(route.id || document.documentElement.dataset.sqPage || '').toLowerCase();
    const target = resolveMotionTarget();
    if (!(target instanceof HTMLElement)) return;

    activeAnimation?.cancel?.();
    activeAnimation = null;
    activeMascotCleanup?.();
    activeMascotCleanup = mountMascotDecorations(contentContainer);
    viewportShellCleanup?.();
    viewportShellCleanup = syncViewportShell(route);
    target.classList.remove(...legacyEntranceClasses);

    /* Decorative motion can be disabled independently; navigation feedback
       remains lightweight and respects the operating system reduce-motion flag. */
    const systemReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
    if (systemReducedMotion || typeof target.animate !== 'function') return;

    const preset = routeTransitions[routeId] || {
      from: 'translate3d(0,3px,0)',
      easing: 'ease-out'
    };
    const animation = target.animate(
      [
        { opacity: 0, transform: preset.from },
        { opacity: 1, transform: 'translate3d(0,0,0) scale(1)' }
      ],
      { duration: 200, easing: preset.easing, fill: 'both' }
    );
    activeAnimation = animation;

    animation.onfinish = () => {
      animation.cancel();
      if (activeAnimation === animation) activeAnimation = null;
    };
  };

  window.addEventListener('sciquest:page-rendered', handlePageRendered);
  return () => {
    window.removeEventListener('sciquest:page-rendered', handlePageRendered);
    activeAnimation?.cancel?.();
    activeAnimation = null;
    activeMascotCleanup?.();
    activeMascotCleanup = null;
    viewportShellCleanup?.();
    viewportShellCleanup = null;
  };
}


/* =========================================================
   AUTHENTICATION & BACKEND SYNCHRONIZATION
========================================================= */

async function restoreAuthenticatedSession({
  state,
  notify,
  announce
}) {
  if (!isAuthenticated()) {
    state.setGuest();
    return {
      authenticated: false,
      reason: 'no-token'
    };
  }

  let user;

  try {
    user = await getCurrentUser();
  } catch (error) {
    if (error?.status === 401) {
      state.setGuest();

      notify(
        'Sesi login sudah berakhir. Silakan login kembali.',
        'warning'
      );

      return {
        authenticated: false,
        reason: 'invalid-token'
      };
    }

    state.setAuthUnavailable?.('Sesi belum dapat diverifikasi karena server tidak tersedia.');

    console.warn(
      '[SciQuest 7] Gagal memverifikasi sesi:',
      error
    );

    notify(
      'Sesi belum dapat diverifikasi. Periksa koneksi backend.',
      'warning'
    );

    return {
      authenticated: false,
      reason: 'session-verification-failed'
    };
  }

  if (!user) {
    state.setGuest();

    return {
      authenticated: false,
      reason: 'user-not-found'
    };
  }

  const normalizedUserXp =
    user.totalXp ??
    user.totalXP ??
    user.total_xp ??
    0;

  try {
    state.setUser({
      ...user,
      totalXp: normalizedUserXp
    });
  } catch (error) {
    console.error(
      '[SciQuest 7] Gagal memasukkan data pengguna ke state:',
      error
    );

    notify(
      'Data akun tidak dapat dimuat dengan benar.',
      'error'
    );

    return {
      authenticated: false,
      reason: 'user-state-failed'
    };
  }

  const [
    progressResult,
    xpResult
  ] = await Promise.allSettled([
    getMyProgress(),
    getXPOverview()
  ]);

  if (progressResult.status === 'fulfilled') {
    try {
      state.setLearningProgress(
        progressResult.value
      );
    } catch (error) {
      console.error(
        '[SciQuest 7] Gagal menyinkronkan progres:',
        error
      );

      notify(
        'Data progres belajar belum dapat disinkronkan.',
        'warning'
      );
    }
  } else {
    console.warn(
      '[SciQuest 7] Pengambilan progres gagal:',
      progressResult.reason
    );

    notify(
      'Progres belajar belum dapat dimuat dari server.',
      'warning'
    );
  }

  if (xpResult.status === 'fulfilled') {
    try {
      const xpPayload = xpResult.value || {};
      const syncedXp =
        xpPayload.totalXP ??
        xpPayload.totalXp ??
        xpPayload.total_xp ??
        normalizedUserXp;

      state.setGamificationData({
        totalXp: syncedXp
      });
    } catch (error) {
      console.error(
        '[SciQuest 7] Gagal menyinkronkan XP:',
        error
      );
    }
  } else {
    console.warn(
      '[SciQuest 7] Pengambilan XP gagal:',
      xpResult.reason
    );

    notify(
      'Informasi XP belum dapat diperbarui.',
      'warning'
    );
  }

  announce(
    `Selamat datang kembali, ${user.name || 'Penjelajah SciQuest'}.`
  );

  console.info(
    '[SciQuest 7] Sesi pengguna berhasil dipulihkan.'
  );

  return {
    authenticated: true,
    user,
    progressLoaded:
      progressResult.status === 'fulfilled',
    xpLoaded:
      xpResult.status === 'fulfilled'
  };
}


/* =========================================================
   INITIALIZE APPLICATION
========================================================= */

export function initApp(root) {
  validateApplicationRoot(root);

  try {
    const preferences = JSON.parse(localStorage.getItem('sciquest7:preferences') || '{}');
    if (preferences.motion === false) document.documentElement.dataset.sqMotion = 'off';
  } catch {
    // Invalid or unavailable preferences fall back to the normal motion settings.
  }

  document.documentElement.lang = APP_CONFIG.language;
  document.documentElement.dataset.application = 'sciquest7';
  document.documentElement.dataset.appVersion = APP_CONFIG.version;

  root.innerHTML = createAppShell();

  const navigationRoot = root.querySelector('[data-sq-navigation]');
  const pageOutlet = root.querySelector('[data-sq-outlet]');
  const footerRoot = root.querySelector('[data-sq-footer]');
  const notificationsRoot = root.querySelector('[data-sq-notifications]');
  const announcementsRoot = root.querySelector('[data-sq-announcements]');

  if (
    !navigationRoot ||
    !pageOutlet ||
    !footerRoot
  ) {
    throw new Error(
      'SciQuest 7: Struktur aplikasi gagal dibuat.'
    );
  }

  const state = createAppState();
  const destroyAudio = initializeAudioManager();
  pageOutlet.innerHTML = `
    <div class="sq-page-content">
      <section class="sq-loading-page py-5 d-flex align-items-center justify-content-center" style="min-height:60vh" role="status" aria-live="polite" aria-busy="true">
        <div class="sq-panel p-4 text-center"><div class="sq-atom-rig mx-auto mb-3" style="width:72px;height:72px" aria-hidden="true"><div class="sq-orbit-ring sq-orbit-ring--a"></div><div class="sq-atom-core">SQ7</div></div><p class="mb-0">Memeriksa sesi SciQuest 7…</p></div>
      </section>
    </div>`;

  const motionSystem = createMotionSystem({ root, outlet: pageOutlet });
  const motionApi = motionSystem.mount();

  const {
    notify,
    announce,
    destroy: destroyNotifier
  } = createNotifier(
    notificationsRoot,
    announcementsRoot
  );

  applyWorldAtmosphere(
    resolveWorldFromState(state)
  );

  const router = createRouter({
    outlet: pageOutlet,
    state
  });

  const baseNavigate = router.navigate?.bind(router);

  if (typeof baseNavigate === 'function') {
    router.navigate = async (target, options) => {
      const result = await baseNavigate(target, options);

      applyWorldAtmosphere(
        resolveWorldFromState(state),
        { emitEvent: true }
      );

      announce(
        `Berpindah ke tampilan ${String(target || 'halaman')}`
      );

      return result;
    };
  }

  const navigation = mountNavigation({
    container: navigationRoot,
    navigate: router.navigate,
    state
  });

  const disconnectOutletMotion = attachOutletMotion(pageOutlet);

  const unsubscribeState =
    typeof state.subscribe === 'function'
      ? state.subscribe(() => {
          if (destroyed) {
            return;
          }

          applyWorldAtmosphere(
            resolveWorldFromState(state),
            { emitEvent: true }
          );
        })
      : null;

  const handleShellClick = (event) => {
    const target =
      event.target instanceof Element
        ? event.target
        : null;

    if (!target) {
      return;
    }

    const quickRouteBtn = target.closest('[data-sq-quick-route]');
    const worldTrigger = target.closest('[data-sq-world]');

    if (worldTrigger) {
      const worldKey = worldTrigger.getAttribute('data-sq-world');
      applyWorldAtmosphere(worldKey, { emitEvent: true });
    }

    if (
      quickRouteBtn &&
      typeof router.navigate === 'function'
    ) {
      const routeName = quickRouteBtn.getAttribute('data-sq-quick-route');
      router.navigate(routeName);
    }
  };

  const handleWorldEvent = (event) => {
    const nextWorld =
      event.detail?.world ||
      resolveWorldFromState(state);

    applyWorldAtmosphere(nextWorld);

    if (event.detail?.message) {
      notify(
        event.detail.message,
        event.detail.tone || 'info'
      );
    }
  };

  const handleHashChange = () => {
    applyWorldAtmosphere(
      resolveWorldFromState(state),
      { emitEvent: true }
    );
  };

  const handleMotionNavigation = (event) => {
    const target = event.target instanceof Element
      ? event.target.closest('[data-sq-motion-nav], [data-sq-motion-sheet-route]')
      : null;
    if (!target || !root.contains(target) || event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const destination = target.getAttribute('href');
    if (!destination || typeof router.navigate !== 'function') return;
    event.preventDefault();
    router.navigate(destination);
  };

  root.addEventListener('click', handleShellClick);
  root.addEventListener('click', handleMotionNavigation);
  window.addEventListener('sciquest:world-change', handleWorldEvent);
  window.addEventListener('hashchange', handleHashChange);

  const handleLogout = () => {
    state.setGuest();
    router.navigate('/', { replace: true });
    notify('Kamu sudah keluar dari akun SciQuest 7.', 'info');
  };

  const handleStorageChange = (event) => {
    if (event.key === 'sq_access_token' && event.newValue === null) {
      handleLogout();
    }
  };

  window.addEventListener('sciquest:logout', handleLogout);
  window.addEventListener('storage', handleStorageChange);

  let destroyed = false;

  const ready = restoreAuthenticatedSession({
    state,
    notify,
    announce
  })
    .catch((error) => {
      console.error(
        '[SciQuest 7] Application initialization error:',
        error
      );

      notify(
        'Terjadi kendala saat menyiapkan aplikasi.',
        'error'
      );

      return {
        authenticated: false,
        reason: 'initialization-error'
      };
    })
    .finally(() => {
      if (destroyed) {
        return;
      }

      router.start();

      applyWorldAtmosphere(
        resolveWorldFromState(state),
        { emitEvent: true }
      );
    });

  const application = {
    name: APP_CONFIG.name,
    root,
    state,
    router,
    navigation,
    notify,
    announce,
    setWorld: (worldKey) => applyWorldAtmosphere(worldKey, { emitEvent: true }),
    ready,

    destroy() {
      if (destroyed) {
        return;
      }

      destroyed = true;

      unsubscribeState?.();
      disconnectOutletMotion();
      motionApi?.destroy?.();

      root.removeEventListener('click', handleShellClick);
      root.removeEventListener('click', handleMotionNavigation);
      window.removeEventListener('sciquest:world-change', handleWorldEvent);
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('sciquest:logout', handleLogout);
      window.removeEventListener('storage', handleStorageChange);

      navigation.destroy?.();
      destroyAudio?.();
      router.destroy?.();
      state.destroy?.();
      destroyNotifier();

      window.clearTimeout(worldTransitionTimer);

      root.replaceChildren();

      delete document.documentElement.dataset.application;
      delete document.documentElement.dataset.appVersion;
      delete document.documentElement.dataset.world;
    }
  };

  console.info(
    `${APP_CONFIG.name}: Application initialization started.`
  );

  return application;
}
