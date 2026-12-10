/* =========================================================
   SCIQUEST 7
   APPLICATION ROUTER

   Routing System:
- Single Page Application (SPA)
- History API & Query/Hash preservation
- Dynamic Page Imports with Preload support
- Browser Back / Forward
- Page Lifecycle Management & View Transitions
- Route & World Change Events
========================================================= */

/* =========================================================
   ROUTE CONFIGURATION
========================================================= */

const ROUTES = Object.freeze({
  home: {
    path: '/',
    title: 'Beranda',
    id: 'home',
    section: 'home',
    world: 'hub',
    worldLabel: 'Ruang Utama SciQuest 7',
    load: () => import('../pages/beranda.js'),
    exportName: 'renderLandingPage',
  },

  belajar: {
    path: '/belajar',
    title: 'Ruang Belajar',
    id: 'belajar',
    section: 'home',
    world: 'hub',
    worldLabel: 'Ruang Utama SciQuest 7',
    load: () => import('../pages/beranda.js'),
  },

  register: {
    path: '/register',
    title: 'Daftar Akun',
    id: 'register',
    section: 'auth',
    world: 'hub',
    worldLabel: 'Buat Akun SciQuest 7',
    load: () => import('../pages/register.js'),
  },

  login: {
    path: '/login',
    title: 'Login',
    id: 'login',
    section: 'auth',
    world: 'hub',
    worldLabel: 'Masuk ke SciQuest 7',
    load: () => import('../pages/login.js'),
  },

  dashboard: {
    path: '/dashboard',
    title: 'Dashboard',
    id: 'dashboard',
    section: 'dashboard',
    world: 'hub',
    worldLabel: 'Dashboard SciQuest 7',
    requiresAuth: true,
  },

  dashboardSiswa: {
    path: '/dashboard/siswa',
    title: 'Dashboard Siswa',
    id: 'dashboard-siswa',
    section: 'dashboard',
    world: 'hub',
    worldLabel: 'Dashboard Siswa SciQuest 7',
    requiresAuth: true,
    allowedRoles: ['student'],
    load: () => import('../pages/dashboard-siswa.js'),
  },

  tantangan: {
    path: '/tantangan',
    title: 'Peta Tantangan',
    id: 'tantangan',
    section: 'tantangan',
    world: 'hub',
    worldLabel: 'Peta Petualangan IPA',
    requiresAuth: true,
    allowedRoles: ['student'],
    load: () => import('../pages/tantangan.js'),
  },

  progres: {
    path: '/progres',
    title: 'Progres Belajar',
    id: 'progres',
    section: 'dashboard',
    world: 'hub',
    worldLabel: 'My Learning Journey',
    requiresAuth: true,
    allowedRoles: ['student'],
    load: () => import('../pages/progres.js'),
  },

  dashboardAdmin: {
    path: '/dashboard/admin',
    title: 'Dashboard Admin',
    id: 'dashboard-admin',
    section: 'dashboard',
    world: 'hub',
    worldLabel: 'Dashboard Admin SciQuest 7',
    requiresAuth: true,
    allowedRoles: ['admin'],
    load: () => import('../pages/dashboard-admin.js'),
  },

  materi: {
    path: '/materi',
    title: 'Materi Pembelajaran',
    id: 'materi',
    section: 'materi',
    world: 'hub',
    worldLabel: 'Peta Eksplorasi IPA',
    load: () => import('../pages/materi.js'),
  },

  zat: {
    path: '/materi/zat-dan-perubahannya',
    title: 'Zat dan Perubahannya',
    id: 'zat',
    section: 'materi',
    world: 'matter-lab',
    worldLabel: 'Laboratorium Zat & Wujud',
    load: () => import('../pages/materi/zat-dan-perubahannya.js'),
  },

  klasifikasi: {
    path: '/materi/klasifikasi-makhluk-hidup',
    title: 'Klasifikasi Makhluk Hidup',
    id: 'klasifikasi',
    section: 'materi',
    world: 'biology-archive',
    worldLabel: 'Arsip Taksonomi & Spesimen',
    load: () => import('../pages/materi/klasifikasi-makhluk-hidup.js'),
  },

  ekologi: {
    path: '/materi/ekologi-dan-keanekaragaman-hayati',
    title: 'Ekologi dan Keanekaragaman Hayati',
    id: 'ekologi',
    section: 'materi',
    world: 'ecology-universe',
    worldLabel: 'Semesta Ekosistem & Hayati',
    load: () => import('../pages/materi/ekologi-dan-keanekaragaman-hayati.js'),
  },

  pengalamanSubbab: {
    path: '/materi/pengalaman',
    title: 'Dunia Pembelajaran Subbab',
    id: 'materi-pengalaman-subbab',
    section: 'materi',
    world: 'learning-world',
    worldLabel: 'Eksplorasi Subbab SciQuest7',
    load: () => import('../pages/materi/pengalaman-subbab.js'),
  },

  quiz: {
    path: '/quiz',
    title: 'Quiz Interaktif',
    id: 'quiz',
    section: 'quiz',
    world: 'hub',
    worldLabel: 'Arena Uji Pemahaman',
    load: () => import('../pages/quiz.js'),
  },

  profil: {
    path: '/profil',
    title: 'Profil Pengguna',
    id: 'profil',
    section: 'profil',
    world: 'hub',
    worldLabel: 'Jurnal & Capaian Belajar',
    load: () => import('../pages/profil.js'),
    requiresAuth: true,
  },
});

/* =========================================================
   ROUTE ALIASES
========================================================= */

const ROUTE_ALIASES = Object.freeze({
  home: 'home',
  beranda: 'home',
  belajar: 'belajar',
  materials: 'materi',
  materi: 'materi',
  zat: 'zat',
  klasifikasi: 'klasifikasi',
  ekologi: 'ekologi',
  quiz: 'quiz',
  tantangan: 'tantangan',
  progres: 'progres',
  profile: 'profil',
  profil: 'profil',
});

/* =========================================================
   ROUTER CONFIGURATION
========================================================= */

const APP_TITLE = 'SciQuest 7';

const NOT_FOUND_ROUTE = {
  path: null,
  title: 'Halaman Tidak Ditemukan',
  id: 'not-found',
  section: 'error',
  world: 'hub',
  worldLabel: 'Jalur Di Luar Peta',
};

/* =========================================================
   PATH NORMALIZATION & RESOLUTION
========================================================= */

function normalizePath(path) {
  if (typeof path !== 'string') {
    return '/';
  }

  const cleanedPath = path.trim();

  if (!cleanedPath || cleanedPath === '/') {
    return '/';
  }

  const normalized = cleanedPath
    .split('?')[0]
    .split('#')[0]
    .replace(/\/+/g, '/')
    .replace(/\/$/, '');

  return normalized || '/';
}

function resolveRoute(pathname) {
  const currentPath = normalizePath(pathname);

  const matchedRoute = Object.values(ROUTES).find(
    (route) => route.path === currentPath
  );

  return matchedRoute || NOT_FOUND_ROUTE;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* =========================================================
   ANIMATED STATES: LOADING, 404 & ERROR
========================================================= */

function renderLoading(route) {
  const targetLabel = escapeHtml(route?.title || 'Halaman Belajar');
  const worldLabel = escapeHtml(route?.worldLabel || 'Ruang Eksplorasi');

  return `
    <section
      class="sq-loading-page py-5 d-flex align-items-center justify-content-center"
      style="min-height: 60vh;"
      aria-live="polite"
      aria-busy="true"
    >
      <div class="sq-panel p-4 p-md-5 text-center" style="max-width: 460px; width: 100%;">
        <div class="sq-atom-rig mx-auto mb-4" style="width: 96px; height: 96px;" aria-hidden="true">
          <div class="sq-orbit-ring sq-orbit-ring--a" style="inset: 4px;"></div>
          <div class="sq-orbit-ring sq-orbit-ring--b" style="inset: 4px;"></div>
          <div class="sq-orbit-ring sq-orbit-ring--c" style="inset: 0;"></div>
          <div class="sq-atom-core" style="width: 30px; height: 30px; font-size: 0.7rem;">SQ7</div>
        </div>
        <p class="font-mono-data small text-muted-custom text-uppercase mb-1">
          MEMASUKI · ${worldLabel}
        </p>
        <h2 class="h5 font-display fw-bold mb-2">${targetLabel}</h2>
        <p class="small text-secondary-custom mb-0">
          Menyiapkan lembaran visual, simulasi, dan interaksi dunia materi...
        </p>
      </div>
    </section>
  `;
}

function renderNotFound(pathname) {
  const safePath = escapeHtml(normalizePath(pathname));

  return `
    <section class="sq-error-page py-5 d-flex align-items-center justify-content-center" style="min-height: 62vh;">
      <div class="sq-panel sq-error-content p-4 p-md-5 text-center" data-tilt-3d data-tilt-max="6" style="max-width: 540px;">
        <span class="sq-error-code font-mono-data fw-bold d-inline-block px-3 py-1 rounded-pill mb-3" style="background: var(--accent-soft); color: var(--accent-primary);">
          404 · HALAMAN TIDAK DITEMUKAN
        </span>
        <h1 class="h2 font-display fw-bold mb-2">
          Halaman Tidak Ditemukan
        </h1>
        <p class="text-secondary-custom mb-3">
          Alamat <code class="font-mono-data small">${safePath}</code> belum tersedia atau tidak ditemukan dalam peta penjelajahan SciQuest 7.
        </p>
        <div class="d-flex flex-wrap justify-content-center gap-2 mt-4">
          <button
            type="button"
            class="sq-btn-primary"
            data-sq-go-home
          >
            Kembali ke Beranda
          </button>
          <button
            type="button"
            class="sq-btn-ghost"
            data-sq-go-materi
          >
            Lihat 3 Materi Inti
          </button>
        </div>
      </div>
    </section>
  `;
}

function renderAccessDenied() {
  return `<section class="sq-error-page py-5 d-flex align-items-center justify-content-center" style="min-height:62vh"><div class="sq-panel p-4 p-md-5 text-center" style="max-width:520px"><h1 class="h2 font-display">Akses tidak diizinkan</h1><p class="text-secondary-custom">Role akunmu tidak memiliki izin untuk membuka halaman ini.</p><a class="sq-btn-primary" href="/belajar" data-sq-go-learning>Kembali ke ruang belajar</a></div></section>`;
}

function renderRouteError(route, error) {
  const detail =
    error instanceof Error && error.message
      ? escapeHtml(error.message)
      : 'Kesalahan tak terduga saat memuat modul.';

  return `
    <section class="sq-error-page py-5 d-flex align-items-center justify-content-center" style="min-height: 62vh;">
      <div class="sq-panel sq-error-content p-4 p-md-5 text-center" style="max-width: 540px;">
        <p class="font-mono-data small text-muted-custom mb-1">
          MODUL · ${escapeHtml(route?.id || 'UNKNOWN')}
        </p>
        <h1 class="h2 font-display fw-bold mb-2">
          Halaman Belum Dapat Dibuka
        </h1>
        <p class="text-secondary-custom mb-3">
          Terjadi kendala saat menampilkan halaman. Coba muat ulang halaman ini atau kembali ke beranda.
        </p>
        <div class="d-flex flex-wrap justify-content-center gap-2 mt-4">
          <button
            type="button"
            class="sq-btn-primary"
            data-sq-retry
          >
            Coba Lagi
          </button>
          <button
            type="button"
            class="sq-btn-ghost"
            data-sq-go-home
          >
            Beranda
          </button>
        </div>
        <p class="mt-4 mb-0 font-mono-data small text-muted-custom">
          ${detail}
        </p>
      </div>
    </section>
  `;
}

/* =========================================================
   ROUTER FACTORY
========================================================= */

export function createRouter({ outlet, state }) {
  if (!outlet || typeof outlet.replaceChildren !== 'function') {
    throw new TypeError('SciQuest 7 Router: Elemen outlet tidak valid.');
  }

  const contentHost = outlet.querySelector('.sq-page-content') || outlet;

  let currentRoute = null;
  let currentPath = '/';
  let activeCleanup = null;

  let renderSequence = 0;
  let started = false;

  const listeners = new Set();

  function cleanupCurrentPage() {
    if (typeof activeCleanup === 'function') {
      try {
        activeCleanup();
      } catch (error) {
        console.error('SciQuest 7: Gagal membersihkan halaman.', error);
      }
    }

    activeCleanup = null;
  }

  function applyContentHtml(html) {
    contentHost.innerHTML = `<div class="sq-page-enter">${html}</div>`;
  }

  function applyContentNode(node) {
    const wrapper = document.createElement('div');
    wrapper.className = 'sq-page-enter';
    wrapper.appendChild(node);
    contentHost.replaceChildren(wrapper);
  }

  function syncStateAndWorld(route) {
    const worldKey = route.world || 'hub';

    const materialByRoute = {
      zat: 'zat-dan-perubahannya',
      klasifikasi: 'klasifikasi-makhluk-hidup',
      ekologi: 'ekologi-dan-keanekaragaman-hayati',
    };

    if (
      state &&
      typeof state.setActiveRoute === 'function'
    ) {
      state.setActiveRoute({
        id: route.id,
        path: route.path || currentPath,
        section: route.section,
        world: worldKey,
      });
    }

    if (state && typeof state.setActiveMaterial === 'function') {
      const materialId = materialByRoute[route.id] ?? null;
      state.setActiveMaterial(materialId);
    }

    document.documentElement.setAttribute(
      'data-world',
      worldKey
    );

    window.dispatchEvent(
      new CustomEvent('sciquest:world-change', {
        detail: {
          world: worldKey,
          routeId: route.id,
        },
      })
    );
  }

  function notifyRouteChange(route) {
    const routeDetail = {
      id: route.id,
      path: route.path,
      title: route.title,
      section: route.section,
      world: route.world || 'hub',
    };

    window.dispatchEvent(
      new CustomEvent('sciquest:routechange', {
        detail: routeDetail,
      })
    );

    listeners.forEach((callback) => {
      try {
        callback(routeDetail);
      } catch (error) {
        console.error('SciQuest 7: Route listener error.', error);
      }
    });
  }

  function updatePageTitle(route) {
    document.title =
      route.id === 'home'
        ? `${APP_TITLE} — Jelajahi Dunia IPA`
        : `${route.title} | ${APP_TITLE}`;
  }

  async function renderRoute(pathname, options = {}) {
    const { scroll = true } = options;
    const sequence = ++renderSequence;
    let normalized = normalizePath(pathname);
    let route = resolveRoute(normalized);
    const requestedUrl = new URL(pathname, window.location.origin);
    const auth = state?.getState?.().auth;

    if ((route.requiresAuth || route.allowedRoles) && auth?.status !== 'authenticated') {
      const returnTo = `${requestedUrl.pathname}${requestedUrl.search}${requestedUrl.hash}`;
      const loginUrl = `/login?returnTo=${encodeURIComponent(returnTo)}`;
      window.history.replaceState({ path: '/login' }, '', loginUrl);
      normalized = '/login';
      route = resolveRoute(normalized);
    }

    if (route.id === 'dashboard' && auth?.status === 'authenticated') {
      if (auth.user?.role === 'student') return navigate('/dashboard/siswa', { replace: true });
      if (auth.user?.role === 'admin') return navigate('/dashboard/admin', { replace: true });
      cleanupCurrentPage();
      currentRoute = route;
      currentPath = normalized;
      syncStateAndWorld(route);
      applyContentHtml(renderAccessDenied());
      return;
    }

    if (route.allowedRoles && (
      auth?.status !== 'authenticated' ||
      !route.allowedRoles.includes(auth.user?.role)
    )) {
      cleanupCurrentPage();
      currentRoute = route;
      currentPath = normalized;
      updatePageTitle({ ...route, title: 'Akses Ditolak', id: 'access-denied' });
      syncStateAndWorld(route);
      applyContentHtml(renderAccessDenied());
      return;
    }

    if ((route.id === 'login' || route.id === 'register') && auth?.status === 'authenticated') {
      const destination = requestedUrl.searchParams.get('returnTo');
      const safeDestination = destination?.startsWith('/') && !destination.startsWith('//')
        ? destination
        : '/dashboard';
      return navigate(safeDestination, { replace: true });
    }

    cleanupCurrentPage();

    currentRoute = route;
    currentPath = normalized;

    updatePageTitle(route);
    syncStateAndWorld(route);

    document.documentElement.dataset.sqPage = route.id;
    outlet.dataset.page = route.id;

    notifyRouteChange(route);

    if (route.id === 'not-found') {
      applyContentHtml(renderNotFound(normalized));
      return;
    }

    applyContentHtml(renderLoading(route));

    try {
      const pageModule = await route.load();

      if (sequence !== renderSequence) {
        return;
      }

      const renderPage = (route.exportName && pageModule[route.exportName]) ||
        pageModule.renderPage ||
        pageModule.default ||
        pageModule.render;

      if (typeof renderPage !== 'function') {
        throw new Error(
          `Halaman ${route.id} belum memiliki fungsi renderPage().`
        );
      }

      const context = {
        state,
        route: {
          id: route.id,
          path: route.path,
          title: route.title,
          section: route.section,
          world: route.world || 'hub',
        },
        navigate,
        outlet,
        contentHost,
      };

      const result = await renderPage(context);

      if (sequence !== renderSequence) {
        return;
      }

      if (typeof result === 'string') {
        applyContentHtml(result);
      } else if (result instanceof Node) {
        applyContentNode(result);
      } else if (result && typeof result === 'object') {
        if (typeof result.html === 'string') {
          applyContentHtml(result.html);
        } else if (result.node instanceof Node) {
          applyContentNode(result.node);
        } else {
          throw new Error(
            `Format hasil halaman ${route.id} tidak valid.`
          );
        }

        if (typeof result.destroy === 'function') {
          activeCleanup = result.destroy;
        }

        if (typeof result.mount === 'function') {
          const cleanup = await result.mount(context);

          if (sequence !== renderSequence) {
            if (typeof cleanup === 'function') {
              cleanup();
            }
            return;
          }

          if (typeof cleanup === 'function') {
            activeCleanup = cleanup;
          }
        }
      } else {
        throw new Error(
          `Format hasil halaman ${route.id} tidak valid.`
        );
      }

      outlet.setAttribute('aria-label', route.title);

      if (scroll && !window.location.hash) {
        const prefersReducedMotion =
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      }

      outlet.focus({
        preventScroll: true,
      });

      window.dispatchEvent(
        new CustomEvent('sciquest:page-rendered', {
          detail: {
            id: route.id,
            path: route.path,
            world: route.world || 'hub',
          },
        })
      );

      if (window.location.hash) {
        requestAnimationFrame(() => {
          const prefersReducedMotion =
            window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
          document.getElementById(decodeURIComponent(window.location.hash.slice(1)))
            ?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
        });
      }
    } catch (error) {
      if (sequence !== renderSequence) {
        return;
      }

      console.error(
        `SciQuest 7: Gagal membuka halaman ${route.id}.`,
        error
      );

      cleanupCurrentPage();
      applyContentHtml(renderRouteError(route, error));
    }
  }

  function navigate(targetPath, options = {}) {
    if (typeof targetPath !== 'string') {
      throw new TypeError(
        'SciQuest 7 Router: Alamat tujuan harus berupa string.'
      );
    }

    const input = targetPath.trim();

    if (!input) {
      throw new Error(
        'SciQuest 7 Router: Alamat tujuan tidak boleh kosong.'
      );
    }

    const {
      replace = false,
      scroll = true,
    } = options;

    const routeKey =
      ROUTE_ALIASES[input] ??
      (ROUTES[input] ? input : null);

    const targetUrl = routeKey
      ? new URL(
          ROUTES[routeKey].path,
          window.location.origin
        )
      : new URL(
          input,
          window.location.origin
        );

    if (targetUrl.origin !== window.location.origin) {
      throw new Error(
        'SciQuest 7 Router: Navigasi hanya mendukung halaman internal.'
      );
    }

    const target = normalizePath(
      targetUrl.pathname
    );

    const historyMethod = replace
      ? 'replaceState'
      : 'pushState';

    window.history[historyMethod](
      {
        path: target,
      },
      '',
      `${target}${targetUrl.search}${targetUrl.hash}`
    );

    return renderRoute(target, { scroll });
  }

  function preload(routeKeyOrPath) {
    const routeKey =
      ROUTE_ALIASES[routeKeyOrPath] ??
      routeKeyOrPath;

    const matched =
      ROUTES[routeKey] ||
      Object.values(ROUTES).find(
        (route) =>
          route.path === normalizePath(routeKeyOrPath)
      );

    if (
      matched &&
      typeof matched.load === 'function'
    ) {
      return matched.load().catch(() => null);
    }

    return Promise.resolve(null);
  }

  function handlePopState() {
    renderRoute(`${window.location.pathname}${window.location.search}${window.location.hash}`);
  }

  function handleOutletClick(event) {
    if (event.target.closest('[data-sq-go-learning]')) {
      navigate('/belajar');
      return;
    }
    if (event.target.closest('[data-sq-go-home]')) {
      navigate('/');
      return;
    }

    if (event.target.closest('[data-sq-go-materi]')) {
      navigate('/materi');
      return;
    }

    if (event.target.closest('[data-sq-retry]')) {
      renderRoute(currentRoute?.path || currentPath || '/');
    }
  }

  function start() {
    if (started) {
      return;
    }

    started = true;

    window.addEventListener('popstate', handlePopState);
    outlet.addEventListener('click', handleOutletClick);

    renderRoute(`${window.location.pathname}${window.location.search}${window.location.hash}`);
  }

  function subscribe(callback) {
    if (typeof callback !== 'function') {
      throw new TypeError('Router subscriber harus berupa function.');
    }

    listeners.add(callback);

    return () => {
      listeners.delete(callback);
    };
  }

  function getCurrentRoute() {
    if (!currentRoute) {
      return null;
    }

    return {
      id: currentRoute.id,
      path: currentRoute.path,
      title: currentRoute.title,
      section: currentRoute.section,
      world: currentRoute.world || 'hub',
    };
  }

  function destroy() {
    if (!started) {
      return;
    }

    window.removeEventListener('popstate', handlePopState);
    outlet.removeEventListener('click', handleOutletClick);

    cleanupCurrentPage();
    listeners.clear();

    started = false;
    currentRoute = null;
    currentPath = '/';
    renderSequence++;
  }

  return {
    start,
    navigate,
    preload,
    subscribe,
    getCurrentRoute,
    destroy,
  };
}
