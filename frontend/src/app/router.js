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

  expedition: {
    path: '/expedition',
    title: 'The Science Expedition',
    id: 'expedition',
    section: 'tantangan',
    world: 'hub',
    worldLabel: 'The Science Expedition',
    requiresAuth: true,
    allowedRoles: ['student'],
    load: () => import('../pages/expedition.js'),
  },

  tantanganWorld: {
    path: '/tantangan/dunia/:worldId',
    title: 'Science Adventure World',
    id: 'tantangan-world',
    section: 'tantangan',
    world: 'hub',
    worldLabel: 'Science Adventure',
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

  adminUsers: { path: '/admin/pengguna', title: 'Manajemen Pengguna', id: 'admin-users', section: 'admin', world: 'hub', requiresAuth: true, allowedRoles: ['admin'], load: () => import('../pages/dashboard-admin.js') },
  adminUsersCreate: { path: '/admin/pengguna/tambah', title: 'Tambah Pengguna', id: 'admin-users-create', section: 'admin', world: 'hub', requiresAuth: true, allowedRoles: ['admin'], load: () => import('../pages/dashboard-admin.js') },
  adminUserDetail: { path: '/admin/pengguna/:id', title: 'Detail Pengguna', id: 'admin-user-detail', section: 'admin', world: 'hub', requiresAuth: true, allowedRoles: ['admin'], load: () => import('../pages/dashboard-admin.js') },
  adminUserEdit: { path: '/admin/pengguna/:id/edit', title: 'Edit Pengguna', id: 'admin-user-edit', section: 'admin', world: 'hub', requiresAuth: true, allowedRoles: ['admin'], load: () => import('../pages/dashboard-admin.js') },
  adminMaterials: { path: '/admin/materi', title: 'Manajemen Materi', id: 'admin-materials', section: 'admin', world: 'hub', requiresAuth: true, allowedRoles: ['admin'], load: () => import('../pages/dashboard-admin.js') },
  adminMaterialsCreate: { path: '/admin/materi/tambah', title: 'Tambah Materi', id: 'admin-material-create', section: 'admin', world: 'hub', requiresAuth: true, allowedRoles: ['admin'], load: () => import('../pages/dashboard-admin.js') },
  adminMaterialDetail: { path: '/admin/materi/:id', title: 'Detail Materi', id: 'admin-material-detail', section: 'admin', world: 'hub', requiresAuth: true, allowedRoles: ['admin'], load: () => import('../pages/dashboard-admin.js') },
  adminMaterialEdit: { path: '/admin/materi/:id/edit', title: 'Edit Materi', id: 'admin-material-edit', section: 'admin', world: 'hub', requiresAuth: true, allowedRoles: ['admin'], load: () => import('../pages/dashboard-admin.js') },
  adminSubmaterialCreate: { path: '/admin/materi/:id/submateri/tambah', title: 'Tambah Submateri', id: 'admin-submaterial-create', section: 'admin', world: 'hub', requiresAuth: true, allowedRoles: ['admin'], load: () => import('../pages/dashboard-admin.js') },
  adminSubmaterialEdit: { path: '/admin/submateri/:id/edit', title: 'Edit Submateri', id: 'admin-submaterial-edit', section: 'admin', world: 'hub', requiresAuth: true, allowedRoles: ['admin'], load: () => import('../pages/dashboard-admin.js') },
  adminSubmaterialEditor: { path: '/admin/submateri/:id/editor', title: 'Editor Konten', id: 'admin-submaterial-editor', section: 'admin', world: 'hub', requiresAuth: true, allowedRoles: ['admin'], load: () => import('../pages/dashboard-admin.js') },
  adminQuizzes: { path: '/admin/kuis', title: 'Manajemen Kuis', id: 'admin-quizzes', section: 'admin', world: 'hub', requiresAuth: true, allowedRoles: ['admin'], load: () => import('../pages/dashboard-admin.js') },
  adminQuizCreate: { path: '/admin/kuis/tambah', title: 'Tambah Quiz', id: 'admin-quiz-create', section: 'admin', world: 'hub', requiresAuth: true, allowedRoles: ['admin'], load: () => import('../pages/dashboard-admin.js') },
  adminChallenges: { path: '/admin/tantangan', title: 'Manajemen Tantangan', id: 'admin-challenges', section: 'admin', world: 'hub', requiresAuth: true, allowedRoles: ['admin'], load: () => import('../pages/dashboard-admin.js') },
  adminChallengeCreate: { path: '/admin/tantangan/tambah', title: 'Tambah Challenge', id: 'admin-challenge-create', section: 'admin', world: 'hub', requiresAuth: true, allowedRoles: ['admin'], load: () => import('../pages/dashboard-admin.js') },
  adminChallengeEdit: { path: '/admin/tantangan/:id/edit', title: 'Edit Challenge', id: 'admin-challenge-edit', section: 'admin', world: 'hub', requiresAuth: true, allowedRoles: ['admin'], load: () => import('../pages/dashboard-admin.js') },
  adminChallengeDetail: { path: '/admin/tantangan/:id', title: 'Detail Challenge', id: 'admin-challenge-detail', section: 'admin', world: 'hub', requiresAuth: true, allowedRoles: ['admin'], load: () => import('../pages/dashboard-admin.js') },
  adminChallengePreview: { path: '/admin/tantangan/:id/preview', title: 'Preview Challenge', id: 'admin-challenge-preview', section: 'admin', world: 'hub', requiresAuth: true, allowedRoles: ['admin'], load: () => import('../pages/dashboard-admin.js') },
  adminMonitoring: { path: '/admin/monitoring', title: 'Monitoring Siswa', id: 'admin-monitoring', section: 'admin', world: 'hub', requiresAuth: true, allowedRoles: ['admin'], load: () => import('../pages/dashboard-admin.js') },
  adminMonitoringDetail: { path: '/admin/monitoring/:studentId', title: 'Detail Monitoring Siswa', id: 'admin-monitoring-detail', section: 'admin', world: 'hub', requiresAuth: true, allowedRoles: ['admin'], load: () => import('../pages/dashboard-admin.js') },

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

  pengaturan: {
    path: '/pengaturan',
    title: 'Pengaturan',
    id: 'pengaturan',
    section: 'account',
    world: 'hub',
    worldLabel: 'Preferensi SciQuest 7',
    requiresAuth: true,
    allowedRoles: ['student'],
    load: () => import('../pages/pengaturan.js'),
  },

  tentang: {
    path: '/tentang',
    title: 'Tentang Aplikasi',
    id: 'tentang',
    section: 'home',
    world: 'hub',
    worldLabel: 'Tentang SciQuest 7',
    load: () => import('../pages/tentang.js'),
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
  pengaturan: 'pengaturan',
  tentang: 'tentang',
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

  if (matchedRoute) return { ...matchedRoute, params: {} };
  const adventureWorldMatch = currentPath.match(/^\/tantangan\/dunia\/(\d+)$/);
  if (adventureWorldMatch) {
    return { ...ROUTES.tantanganWorld, path: currentPath, params: { worldId: adventureWorldMatch[1] } };
  }
  const monitoringMatch = currentPath.match(/^\/admin\/monitoring\/(\d+)$/);
  if (monitoringMatch) {
    return { ...ROUTES.adminMonitoringDetail, path: currentPath, params: { studentId: monitoringMatch[1] } };
  }
  const userMatch = currentPath.match(/^\/admin\/pengguna\/(\d+)(?:\/(edit))?$/);
  if (userMatch) {
    const base = userMatch[2] ? ROUTES.adminUserEdit : ROUTES.adminUserDetail;
    return { ...base, path: currentPath, params: { id: userMatch[1] } };
  }
  const materialMatch = currentPath.match(/^\/admin\/materi\/(\d+)(?:\/(edit|submateri\/tambah))?$/);
  if (materialMatch) {
    const base = materialMatch[2] === 'edit' ? ROUTES.adminMaterialEdit : materialMatch[2] ? ROUTES.adminSubmaterialCreate : ROUTES.adminMaterialDetail;
    return { ...base, path: currentPath, params: { id: materialMatch[1] } };
  }
  const submaterialMatch = currentPath.match(/^\/admin\/submateri\/(\d+)\/(edit|editor)$/);
  if (submaterialMatch) {
    const base = submaterialMatch[2] === 'editor' ? ROUTES.adminSubmaterialEditor : ROUTES.adminSubmaterialEdit;
    return { ...base, path: currentPath, params: { id: submaterialMatch[1] } };
  }
  const quizMatch = currentPath.match(/^\/admin\/kuis\/(\d+)(?:\/(edit|soal|pengaturan|preview|hasil)(?:\/(\d+))?)?$/);
  if (quizMatch) {
    const ids = { edit: 'admin-quiz-edit', soal: 'admin-quiz-questions', pengaturan: 'admin-quiz-settings', preview: 'admin-quiz-preview', hasil: quizMatch[3] ? 'admin-quiz-attempt' : 'admin-quiz-results' };
    const id = ids[quizMatch[2]] || 'admin-quiz-detail';
    const titles = { 'admin-quiz-detail': 'Detail Quiz', 'admin-quiz-edit': 'Pengaturan Quiz', 'admin-quiz-settings': 'Pengaturan Quiz', 'admin-quiz-questions': 'Kelola Soal', 'admin-quiz-preview': 'Preview Quiz', 'admin-quiz-results': 'Hasil Quiz', 'admin-quiz-attempt': 'Detail Attempt' };
    return { ...ROUTES.adminQuizzes, id, title: titles[id], path: currentPath, params: { id: quizMatch[1], attemptId: quizMatch[3] || null } };
  }
  return NOT_FOUND_ROUTE;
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
  return `<section class="sq-error-page py-5 d-flex align-items-center justify-content-center" style="min-height:62vh"><div class="sq-panel p-4 p-md-5 text-center" style="max-width:520px"><h1 class="h2 font-display">Akses tidak diizinkan</h1><p class="text-secondary-custom">Role akunmu tidak memiliki izin untuk membuka halaman ini.</p><a class="sq-btn-primary" href="/" data-sq-go-home>Kembali ke beranda</a></div></section>`;
}

function renderRouteError(route, error) {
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
          Halaman ${escapeHtml(route?.title || 'ini')} belum dapat dimuat. Coba lagi atau kembali ke beranda.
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

  function combineCleanups(...callbacks) {
    const cleanups = callbacks.filter((callback) => typeof callback === 'function');
    if (cleanups.length === 0) return null;

    let cleaned = false;
    return () => {
      if (cleaned) return;
      cleaned = true;
      cleanups.forEach((cleanup) => {
        try {
          cleanup();
        } catch (error) {
          console.error('SciQuest 7: Gagal membersihkan halaman.', error);
        }
      });
    };
  }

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

  function notifyPageRendered(route) {
    window.dispatchEvent(
      new CustomEvent('sciquest:page-rendered', {
        detail: {
          id: route.id,
          path: route.path,
          world: route.world || 'hub',
        },
      })
    );
  }

  async function prepareMotionTransition(route, sequence) {
    try {
      await window.sqMotionSystem?.beforeRouteChange?.(route, currentRoute);
    } catch (error) {
      console.warn('SciQuest 7: Route transition fallback.', error);
    }
    return sequence === renderSequence;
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
    if (normalized === '/quiz' || normalized.startsWith('/quiz/')) {
      return navigate('/tantangan', { replace: true });
    }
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
      if (!(await prepareMotionTransition(route, sequence))) return;
      cleanupCurrentPage();
      currentRoute = route;
      currentPath = normalized;
      syncStateAndWorld(route);
      applyContentHtml(renderAccessDenied());
      notifyPageRendered({ ...route, id: 'access-denied', title: 'Akses Ditolak' });
      return;
    }

    if (route.allowedRoles && (
      auth?.status !== 'authenticated' ||
      !route.allowedRoles.includes(auth.user?.role)
    )) {
      if (!(await prepareMotionTransition(route, sequence))) return;
      cleanupCurrentPage();
      currentRoute = route;
      currentPath = normalized;
      updatePageTitle({ ...route, title: 'Akses Ditolak', id: 'access-denied' });
      syncStateAndWorld(route);
      applyContentHtml(renderAccessDenied());
      notifyPageRendered({ ...route, id: 'access-denied', title: 'Akses Ditolak' });
      return;
    }

    if ((route.id === 'login' || route.id === 'register') && auth?.status === 'authenticated') {
      const destination = requestedUrl.searchParams.get('returnTo');
      const safeDestination = destination?.startsWith('/') && !destination.startsWith('//')
        ? destination
        : '/dashboard';
      return navigate(safeDestination, { replace: true });
    }

    if (!(await prepareMotionTransition(route, sequence))) return;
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
      notifyPageRendered(route);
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
          params: route.params || {},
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

        const pageDestroy = typeof result.destroy === 'function'
          ? result.destroy.bind(result)
          : null;
        activeCleanup = combineCleanups(pageDestroy);

        if (typeof result.mount === 'function') {
          const cleanup = await result.mount(context);

          if (sequence !== renderSequence) {
            if (typeof cleanup === 'function') {
              cleanup();
            }
            pageDestroy?.();
            return;
          }

          activeCleanup = combineCleanups(pageDestroy, cleanup);
        } else {
          activeCleanup = combineCleanups(pageDestroy);
        }
      } else {
        throw new Error(
          `Format hasil halaman ${route.id} tidak valid.`
        );
      }

      const robotCompanion = document.querySelector('[data-sq-robot-companion]');
      robotCompanion?.classList.toggle(
        'sq-robot-companion--expedition',
        route.id === 'expedition'
      );
      robotCompanion?.classList.toggle(
        'sq-robot-companion--visible',
        route.id !== 'not-found'
      );

      outlet.setAttribute('aria-label', route.title);

      if (scroll && !window.location.hash) {
        const prefersReducedMotion =
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

        if (window.sqLenis && !prefersReducedMotion) {
          window.sqLenis.scrollTo(0, { duration: 0.82, force: true });
        } else {
          window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
          });
        }
      }

      outlet.focus({
        preventScroll: true,
      });

      notifyPageRendered(route);

      if (window.location.hash) {
        // Wait for the route DOM and its first layout pass before resolving a deep link.
        requestAnimationFrame(() => requestAnimationFrame(() => {
          const prefersReducedMotion =
            window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
          let targetId = window.location.hash.slice(1);
          try { targetId = decodeURIComponent(targetId); } catch { /* keep the raw hash */ }
          const target = document.getElementById(targetId);
          if (target) {
            if (window.sqLenis && !prefersReducedMotion) {
              window.sqLenis.scrollTo(target, { duration: 0.9, offset: -72, force: true });
            } else {
              target.scrollIntoView({
                behavior: prefersReducedMotion ? 'auto' : 'smooth',
                block: 'start'
              });
            }
          }
        }));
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
      notifyPageRendered({ ...route, id: 'route-error', title: 'Halaman gagal dimuat' });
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

    return renderRoute(
      `${target}${targetUrl.search}${targetUrl.hash}`,
      { scroll }
    );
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
