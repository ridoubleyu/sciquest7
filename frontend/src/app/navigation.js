import wordmark from '../assets/images/brand/sciquest7-wordmark.webp';
import studentBoy from '../assets/images/landing/siswa_seragam-landing.webp';
import studentGirl from '../assets/images/landing/siswi_seragam-landing.webp';

/* =========================================================
   SCIQUEST 7
   GLOBAL NAVIGATION SYSTEM

   Features:
- Main navigation with world-aware indicators
- Active page indicator & scroll state
- SPA navigation & route preload hint
- Responsive mobile menu with keyboard & focus support
- Navigation lifecycle & clean teardown
========================================================= */

/* =========================================================
   NAVIGATION CONFIGURATION
========================================================= */

const NAVIGATION_ITEMS = [
  {
    id: 'home',
    label: 'Beranda',
    path: '/',
    section: 'home',
    indexLabel: '00',
  },
  {
    id: 'materi',
    label: 'Materi',
    path: '/materi',
    section: 'materi',
    indexLabel: '03',
  },
  { id: 'tantangan', label: 'Tantangan', path: '/tantangan', section: 'tantangan', indexLabel: 'TQ' },
  { id: 'expedition', label: 'Expedition Game', path: '/expedition', section: 'tantangan', indexLabel: 'EX' },
  {
    id: 'quiz',
    label: 'Quiz',
    path: '/quiz',
    section: 'quiz',
    indexLabel: 'QZ',
  },
  { id: 'progres', label: 'Progres', path: '/progres', section: 'dashboard', indexLabel: 'PG' },
  {
    id: 'profil',
    label: 'Profil',
    path: '/profil',
    section: 'profil',
    indexLabel: 'PR',
  },
  { id: 'tentang', label: 'Tentang', path: '/tentang', section: 'home', indexLabel: 'AB' },
];

const MATERIAL_WORLD_BADGES = {
  '/materi/zat-dan-perubahannya': '01 · Zat',
  '/materi/klasifikasi-makhluk-hidup': '02 · Klasifikasi',
  '/materi/ekologi-dan-keanekaragaman-hayati': '03 · Ekologi',
};

/* =========================================================
   NAVIGATION HELPERS
========================================================= */

function normalizePath(rawPath) {
  let candidate = typeof rawPath === 'string' ? rawPath.trim() : '';

  if (!candidate && typeof window !== 'undefined') {
    const hash = window.location.hash || '';
    if (hash.startsWith('#/')) {
      candidate = hash.slice(1);
    } else if (hash.startsWith('#') && hash.length > 1) {
      candidate = `/${hash.slice(1)}`;
    } else {
      candidate = window.location.pathname || '/';
    }
  }

  if (candidate.startsWith('#/')) {
    candidate = candidate.slice(1);
  }

  const normalized = candidate
    .split('?')[0]
    .split('#')[0]
    .replace(/\/+/g, '/')
    .replace(/\/$/, '');

  return normalized || '/';
}

function getActiveNavigation(pathname) {
  const path = normalizePath(pathname);

  if (path === '/' || path === '/home' || path === '/beranda') {
    return 'home';
  }

  if (
    path === '/materi' ||
    path.startsWith('/materi/') ||
    path === '/materials' ||
    path.startsWith('/materials/')
  ) {
    return 'materi';
  }

  if (path === '/quiz' || path.startsWith('/quiz/')) {
    return 'quiz';
  }

  if (path === '/expedition' || path.startsWith('/expedition/')) return 'expedition';
  if (path === '/tantangan' || path.startsWith('/tantangan/')) return 'tantangan';
  if (path.startsWith('/admin/pengguna')) return 'admin-users';
  if (path.startsWith('/admin/materi') || path.startsWith('/admin/submateri')) return 'admin-materials';
  if (path.startsWith('/admin/kuis')) return 'admin-quizzes';
  if (path.startsWith('/admin/tantangan')) return 'admin-challenges';
  if (path.startsWith('/admin/monitoring')) return 'admin-monitoring';
  if (path === '/dashboard/admin' || path === '/dashboard' || path === '/dashboard/siswa') return 'dashboard';
  if (path === '/progres') return 'progres';
  if (path === '/pengaturan') return 'profil';
  if (path === '/tentang') return 'tentang';

  if (path === '/profil' || path === '/profile' || path.startsWith('/profil/')) {
    return 'profil';
  }

  return null;
}

/* =========================================================
   NAVIGATION MARKUP
========================================================= */

function escapeNavigationText(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function getNavigationItemsForState(state) {
  const auth = state?.getState?.().auth;
  if (auth?.status !== 'authenticated' || !auth.user) {
    return [
      { id: 'home', label: 'Beranda', path: '/#hero', indexLabel: '00' },
      { id: 'tentang', label: 'Tentang', path: '/tentang', indexLabel: '01' },
      { id: 'materi', label: 'Materi', path: '/materi', indexLabel: '02' },
      { id: 'game-experience', label: 'Game Experience', path: '/#game-experience', indexLabel: '03' },
      { id: 'login', label: 'Login', path: '/login', indexLabel: 'IN' },
      { id: 'register', label: 'Daftar', path: '/register', indexLabel: 'UP' },
    ];
  }

  const role = auth.user.role;
  const studentItems = [
    { id: 'dashboard', label: 'Dashboard', path: '/dashboard/siswa', indexLabel: 'DB' },
    { id: 'materi', label: 'Materi Belajar', path: '/materi', indexLabel: '01' },
    { id: 'quiz', label: 'Kuis', path: '/quiz', indexLabel: '02' },
    { id: 'tantangan', label: 'Peta Tantangan', path: '/tantangan', indexLabel: '03' },
    { id: 'expedition', label: 'Expedition Game', path: '/expedition', indexLabel: '04' },
    { id: 'progres', label: 'Progres Belajar', path: '/progres', indexLabel: '05' },
    { id: 'profil', label: 'Profil Saya', path: '/profil', indexLabel: '06' },
  ];
  const adminItems = [
    { id: 'dashboard', label: 'Dashboard Admin', path: '/dashboard/admin', indexLabel: 'DB' },
    { id: 'admin-users', label: 'Manajemen Pengguna', path: '/admin/pengguna', indexLabel: '01' },
    { id: 'admin-materials', label: 'Manajemen Materi', path: '/admin/materi', indexLabel: '02' },
    { id: 'admin-quizzes', label: 'Manajemen Kuis', path: '/admin/kuis', indexLabel: '03' },
    { id: 'admin-challenges', label: 'Manajemen Tantangan', path: '/admin/tantangan', indexLabel: '04' },
    { id: 'admin-monitoring', label: 'Monitoring Siswa', path: '/admin/monitoring', indexLabel: '05' },
    { id: 'profil', label: 'Profil Saya', path: '/profil', indexLabel: '06' },
  ];
  const teacherItems = [
    { id: 'teacher-unavailable', label: 'Dashboard Guru belum tersedia', path: '#', indexLabel: '—', passive: true },
    { id: 'profil', label: 'Profil Saya', path: '/profil', indexLabel: '01' },
  ];
  const selected = role === 'admin' ? adminItems : role === 'teacher' ? teacherItems : studentItems;
  return [...selected, { id: 'logout', label: 'Logout', path: '#logout', indexLabel: '↗', action: 'logout' }];
}


function createNavigationMarkup(state) {
  const auth = state?.getState?.().auth;
  const authenticated = auth?.status === 'authenticated' && Boolean(auth.user);
  const user = auth?.user || {};
  const roleLabel = state?.getUserRoleLabel?.() || user.role || 'Penjelajah';
  const firstLetter = String(user.name || 'S').trim().charAt(0).toUpperCase() || 'S';

  return `
    <nav class="sq-navbar sq-nav-root" aria-label="Navigasi utama" data-sq-nav-root>
      <div class="sq-nav-top">
        <a href="/" class="sq-brand" data-sq-link="/" aria-label="SciQuest 7 - Beranda" data-tilt-3d data-tilt-max="4">
          <img class="sq-brand-wordmark" src="${wordmark}" alt="SciQuest 7" />
          <span class="sq-brand-explorer-pair" aria-hidden="true">
            <img src="${studentBoy}" alt="" />
            <img src="${studentGirl}" alt="" />
          </span>
        </a>
        <span class="sq-nav-world-badge font-mono-data" data-sq-world-badge aria-live="polite">IPA VII</span>
        <button type="button" class="sq-menu-toggle" data-sq-nav-toggle data-sq-sidebar-collapse-toggle aria-label="Ciutkan sidebar" aria-pressed="false" title="Ciutkan sidebar" aria-expanded="false" aria-controls="sq-primary-navigation">
          <span class="sq-menu-icon" aria-hidden="true"><span></span><span></span><span></span></span>
        </button>
      </div>

      <div class="sq-nav-user-card" data-sq-nav-user-card>
        <span class="sq-nav-user-avatar" data-sq-nav-user-initial aria-hidden="true">${escapeNavigationText(firstLetter)}</span>
        <span class="sq-nav-user-copy">
          <strong data-sq-nav-user-name>${escapeNavigationText(user.name || 'Penjelajah Sains')}</strong>
          <small data-sq-nav-user-role>${escapeNavigationText(roleLabel)}</small>
        </span>
        <span class="sq-nav-online-dot" aria-label="Sesi aktif"></span>
      </div>

      <div class="sq-nav-panel" id="sq-primary-navigation" data-sq-nav-panel>
        <p class="sq-nav-section-label" data-sq-nav-section-label>${authenticated ? 'RUANG KERJA' : 'JELAJAHI SCIQUEST'}</p>
        <ul class="sq-nav-list">
          ${getNavigationItemsForState(state).map((item) => `
            <li class="sq-nav-item">
              ${item.passive
                ? `<span class="sq-nav-link sq-nav-link--passive" aria-label="${escapeNavigationText(item.label)}" title="${escapeNavigationText(item.label)}"><span class="sq-nav-icon" aria-hidden="true">◌</span><span class="sq-nav-label">${escapeNavigationText(item.label)}</span></span>`
                : item.action === 'logout'
                  ? `<button type="button" class="sq-nav-link sq-nav-logout" data-sq-logout aria-label="Logout" title="Logout"><span class="sq-nav-icon" aria-hidden="true">↗</span><span class="sq-nav-label">${escapeNavigationText(item.label)}</span></button>`
                  : `<a href="${item.path}" class="sq-nav-link" data-sq-link="${item.path}" data-sq-nav-id="${item.id}" aria-label="${escapeNavigationText(item.label)}" title="${escapeNavigationText(item.label)}" aria-current="false">
                      <span class="sq-nav-icon" aria-hidden="true"></span>
                      <span class="sq-nav-label">${escapeNavigationText(item.label)}</span>
                      <span class="sq-nav-index font-mono-data" aria-hidden="true">${escapeNavigationText(item.indexLabel)}</span>
                      <span class="sq-nav-indicator" aria-hidden="true"></span>
                    </a>`}
            </li>
          `).join('')}
        </ul>
      </div>

      <div class="sq-nav-bottom">
        <span class="sq-nav-bottom-mark" aria-hidden="true">✳</span>
        <span><strong>SCIQUEST 7</strong><small>AMATI · PELAJARI · TEMUKAN</small></span>
      </div>
    </nav>
  `;
}


/* =========================================================
   NAVIGATION ACTIVE STATE & WORLD BADGE
========================================================= */

function updateActiveNavigation(container, pathname) {
  const normalized = normalizePath(pathname);
  const activeId = getActiveNavigation(normalized);

  const navigationLinks = container.querySelectorAll('[data-sq-nav-id]');

  navigationLinks.forEach((link) => {
    const isActive = link.dataset.sqNavId === activeId;

    link.classList.toggle('is-active', isActive);

    if (isActive) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.setAttribute('aria-current', 'false');
    }
  });

  container.dataset.activeSection = activeId || '';
  container.dataset.activePath = normalized;

  const badgeEl = container.querySelector('[data-sq-world-badge]');
  if (badgeEl) {
    if (MATERIAL_WORLD_BADGES[normalized]) {
      badgeEl.textContent = MATERIAL_WORLD_BADGES[normalized];
    } else if (activeId === 'materi') {
      badgeEl.textContent = '3 MATERI';
    } else if (activeId === 'quiz') {
      badgeEl.textContent = 'KUIS';
    } else if (activeId === 'profil') {
      badgeEl.textContent = 'PROFIL';
    } else if (activeId === 'tantangan') {
      badgeEl.textContent = 'TANTANGAN';
    } else if (activeId === 'expedition') {
      badgeEl.textContent = 'EXPEDITION';
    } else if (activeId === 'progres') {
      badgeEl.textContent = 'PROGRES';
    } else if (activeId === 'pengaturan') {
      badgeEl.textContent = 'PENGATURAN';
    } else if (activeId === 'tentang') {
      badgeEl.textContent = 'TENTANG';
    } else {
      badgeEl.textContent = 'IPA VII';
    }
  }
}

/* =========================================================
   MOBILE MENU CONTROLLER
========================================================= */

function createMobileMenuController(container, state) {
  const toggleButton = container.querySelector('[data-sq-nav-toggle]');
  const navigationPanel = container.querySelector('[data-sq-nav-panel]');

  if (!toggleButton || !navigationPanel) {
    throw new Error('SciQuest 7: Komponen menu mobile tidak ditemukan.');
  }

  let isOpen = false;
  let isDestroyed = false;

  function getFocusableLinks() {
    return Array.from(
      navigationPanel.querySelectorAll('a[href], button:not([disabled])')
    );
  }

  function setMenuState(open, { restoreFocus = false, syncState = true } = {}) {
    const nextOpen = isDestroyed ? false : Boolean(open);
    const changed = nextOpen !== isOpen;
    isOpen = nextOpen;

    navigationPanel.classList.toggle('is-open', isOpen);
    toggleButton.classList.toggle('is-open', isOpen);

    toggleButton.setAttribute(
      'aria-expanded',
      String(isOpen)
    );

    toggleButton.setAttribute(
      'aria-label',
      isOpen
        ? 'Tutup menu navigasi'
        : 'Buka menu navigasi'
    );

    document.body.classList.toggle(
      'sq-menu-open',
      isOpen
    );

    if (syncState && changed && typeof state?.setMobileMenuOpen === 'function') {
      state.setMobileMenuOpen(isOpen);
    }

    if (isDestroyed) {
      return;
    }

    if (isOpen && changed) {
      const focusables = getFocusableLinks();
      focusables[0]?.focus({
        preventScroll: true
      });
    } else if (!isOpen && restoreFocus) {
      toggleButton.focus({
        preventScroll: true
      });
    }
  }

  function toggleMenu() {
    setMenuState(!isOpen);
  }

  function closeMenu({ restoreFocus = false } = {}) {
    if (isOpen) {
      setMenuState(false, { restoreFocus });
    }
  }

  function syncFromExternalState() {
    if (isDestroyed || typeof state?.getState !== 'function') {
      return;
    }

    const snapshot = state.getState();
    const externalOpen = Boolean(snapshot?.ui?.isMobileMenuOpen);

    if (externalOpen !== isOpen) {
      setMenuState(externalOpen, { syncState: false });
    }
  }

  function handleToggleClick(event) {
    const clickedToggle = event.target.closest('[data-sq-nav-toggle]');
    if (!clickedToggle || !container.contains(clickedToggle)) return;
    event.stopPropagation();
    toggleMenu();
  }

  function handleKeyDown(event) {
    if (!isOpen) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu({ restoreFocus: true });
      return;
    }

    if (event.key === 'Tab') {
      const focusables = [toggleButton, ...getFocusableLinks()];
      if (!focusables.length) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  function handleOutsideClick(event) {
    if (isOpen && !container.contains(event.target)) {
      closeMenu();
    }
  }

  function handleResize() {
    if (window.innerWidth > 900) {
      closeMenu();
    }
  }

  container.addEventListener('click', handleToggleClick);
  document.addEventListener('keydown', handleKeyDown);
  document.addEventListener('click', handleOutsideClick);
  window.addEventListener('resize', handleResize);

  return {
    close: closeMenu,
    toggle: toggleMenu,
    isOpen: () => isOpen,
    syncFromExternalState,
    destroy() {
      isDestroyed = true;
      setMenuState(false, { restoreFocus: false, syncState: false });

      if (typeof state?.setMobileMenuOpen === 'function') {
        state.setMobileMenuOpen(false);
      }

      container.removeEventListener('click', handleToggleClick);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('click', handleOutsideClick);
      window.removeEventListener('resize', handleResize);

      document.body.classList.remove('sq-menu-open');
    },
  };
}

/* =========================================================
   MOUNT NAVIGATION
========================================================= */

export function mountNavigation({ container, navigate, state }) {
  if (!container) {
    throw new Error('SciQuest 7: Container navigasi tidak ditemukan.');
  }

  if (typeof navigate !== 'function') {
    throw new TypeError('SciQuest 7: Fungsi navigasi router tidak valid.');
  }

  container.innerHTML = createNavigationMarkup(state);

  const navRoot = container.querySelector('[data-sq-nav-root]') || container;
  const appRoot = document.querySelector('[data-sq-app]');
  const pageToolbar = document.querySelector('[data-sq-page-toolbar]');
  const backButton = document.querySelector('[data-sq-global-back]');
  const sidebarToggle = document.querySelector('[data-sq-sidebar-toggle]');
  const workspace = document.querySelector('[data-sq-workspace]');
  const mobileMenu = createMobileMenuController(container, state);
  const collapseToggle = navRoot.querySelector('[data-sq-sidebar-collapse-toggle]');
  const SIDEBAR_COLLAPSE_STORAGE_KEY = 'sciquest7.sidebar.collapsed';

  function readSavedSidebarState() {
    try {
      return window.localStorage.getItem(SIDEBAR_COLLAPSE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  }

  function setSidebarCollapsed(collapsed, { persist = true } = {}) {
    const authenticated = state?.getState?.().auth?.status === 'authenticated';
    const canCollapse = authenticated && window.innerWidth > 900;
    const next = canCollapse && Boolean(collapsed);
    container.classList.toggle('is-collapsed', next);
    appRoot?.classList.toggle('is-sidebar-collapsed', next);
    collapseToggle?.setAttribute('aria-pressed', String(next));
    collapseToggle?.setAttribute('aria-label', next ? 'Perluas sidebar' : 'Ciutkan sidebar');
    if (collapseToggle) collapseToggle.title = next ? 'Perluas sidebar' : 'Ciutkan sidebar';

    if (persist) {
      try {
        window.localStorage.setItem(SIDEBAR_COLLAPSE_STORAGE_KEY, String(next));
      } catch {
        // Sidebar still works for this session when storage is unavailable.
      }
    }
  }

  function handleCollapseToggle(event) {
    const authenticated = state?.getState?.().auth?.status === 'authenticated';
    if (!authenticated || window.innerWidth <= 900) return;
    event.preventDefault();
    event.stopPropagation();
    setSidebarCollapsed(!appRoot?.classList.contains('is-sidebar-collapsed'));
  }

  let currentTrailPath = normalizePath(
    window.location.pathname || state?.getState?.().navigation?.currentPath || '/'
  );
  const routeTrail = [];
  let ignoreNextTrailChange = false;

  function syncAuthenticatedLayout() {
    const auth = state?.getState?.().auth;
    const authenticated = auth?.status === 'authenticated' && Boolean(auth.user);
    const user = auth?.user || {};
    const roleLabel = state?.getUserRoleLabel?.() || user.role || 'Penjelajah';
    const name = user.name || 'Penjelajah Sains';
    const initial = String(name).trim().charAt(0).toUpperCase() || 'S';

    container.classList.toggle('is-authenticated', authenticated);
    navRoot.classList.toggle('is-sidebar', authenticated);
    appRoot?.classList.toggle('is-authenticated', authenticated);
    workspace?.classList.toggle('is-authenticated', authenticated);
    setSidebarCollapsed(authenticated && readSavedSidebarState(), { persist: false });
    const isDashboardRoute = currentTrailPath === '/dashboard' || currentTrailPath.startsWith('/dashboard/');
    if (pageToolbar) pageToolbar.hidden = !authenticated;
    if (backButton) backButton.hidden = !authenticated || isDashboardRoute;
    if (sidebarToggle) sidebarToggle.hidden = !authenticated;

    const initialEl = navRoot.querySelector('[data-sq-nav-user-initial]');
    const nameEl = navRoot.querySelector('[data-sq-nav-user-name]');
    const roleEl = navRoot.querySelector('[data-sq-nav-user-role]');
    const labelEl = navRoot.querySelector('[data-sq-nav-section-label]');
    if (initialEl) initialEl.textContent = initial;
    if (nameEl) nameEl.textContent = name;
    if (roleEl) roleEl.textContent = roleLabel;
    if (labelEl) labelEl.textContent = authenticated ? 'RUANG KERJA' : 'JELAJAHI SCIQUEST';
    if (authenticated) {
      navRoot.querySelector('[data-sq-nav-panel]')?.classList.remove('is-open');
      const publicToggle = navRoot.querySelector('[data-sq-nav-toggle]');
      publicToggle?.classList.remove('is-open');
      publicToggle?.setAttribute('aria-expanded', 'false');
      container.classList.remove('is-mobile-open');
      document.body.classList.remove('sq-menu-open');
    } else {
      container.classList.remove('is-mobile-open');
      document.body.classList.remove('sq-menu-open');
    }
  }

  function getBackFallback() {
    const role = state?.getState?.().auth?.user?.role;
    if (role === 'admin') return '/dashboard/admin';
    if (role === 'teacher') return '/profil';
    return '/dashboard/siswa';
  }

  function handleGlobalBack() {
    const destination = getBackFallback();
    if (normalizePath(destination) === currentTrailPath) return;
    routeTrail.length = 0;
    ignoreNextTrailChange = false;
    navigate(destination, { replace: true });
  }

  function handleSidebarToggle() {
    const opening = !container.classList.contains('is-mobile-open');
    container.classList.toggle('is-mobile-open', opening);
    document.body.classList.toggle('sq-menu-open', opening);
    sidebarToggle?.setAttribute('aria-expanded', String(opening));
    sidebarToggle?.setAttribute('aria-label', opening ? 'Tutup menu navigasi' : 'Buka menu navigasi');
  }

  function handleOutsideSidebarClick(event) {
    if (!container.classList.contains('is-mobile-open')) return;
    if (container.contains(event.target) || sidebarToggle?.contains(event.target)) return;
    container.classList.remove('is-mobile-open');
    document.body.classList.remove('sq-menu-open');
    sidebarToggle?.setAttribute('aria-expanded', 'false');
  }

  function handleSidebarKeyDown(event) {
    if (event.key === 'Escape' && container.classList.contains('is-mobile-open')) {
      container.classList.remove('is-mobile-open');
      document.body.classList.remove('sq-menu-open');
      sidebarToggle?.setAttribute('aria-expanded', 'false');
      sidebarToggle?.focus({ preventScroll: true });
    }
  }

  backButton?.addEventListener('click', handleGlobalBack);
  sidebarToggle?.addEventListener('click', handleSidebarToggle);
  collapseToggle?.addEventListener('click', handleCollapseToggle);
  document.addEventListener('click', handleOutsideSidebarClick);
  document.addEventListener('keydown', handleSidebarKeyDown);
  syncAuthenticatedLayout();

  function syncScrollState() {
    const scrolled = window.scrollY > 12;
    navRoot.classList.toggle('is-scrolled', scrolled);
    container.classList.toggle('is-scrolled', scrolled);
  }

  function resolveCurrentRoutePath() {
    const snapshot = typeof state?.getState === 'function' ? state.getState() : null;
    return (
      snapshot?.navigation?.currentPath ||
      window.location.hash ||
      window.location.pathname ||
      '/'
    );
  }

  syncScrollState();

  function handleNavigationClick(event) {
    const logoutButton = event.target.closest('[data-sq-logout]');
    if (logoutButton && container.contains(logoutButton)) {
      event.preventDefault();
      if (!window.confirm('Apakah kamu yakin ingin keluar dari akun SciQuest7?')) return;
      logoutButton.disabled = true;
      logoutButton.querySelector('.sq-nav-label').textContent = 'Keluar…';
      logout({ state });
      mobileMenu.close();
      return;
    }
    const link = event.target.closest('[data-sq-link]');

    if (!link || !container.contains(link)) {
      return;
    }

    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const targetPath = link.dataset.sqLink;

    if (!targetPath) {
      return;
    }

    event.preventDefault();
    mobileMenu.close();
    navigate(targetPath);
  }

  function handleRouteChange(event) {
    const route = event.detail;
    if (!route) return;

    const nextPath = normalizePath(route.path || resolveCurrentRoutePath());
    if (nextPath !== currentTrailPath) {
      if (ignoreNextTrailChange) {
        ignoreNextTrailChange = false;
      } else {
        const authenticated = state?.getState?.().auth?.status === 'authenticated';
        const publicEntryPaths = ['/', '/login', '/register'];
        if (authenticated && !publicEntryPaths.includes(currentTrailPath)) {
          routeTrail.push(currentTrailPath);
          if (routeTrail.length > 60) routeTrail.shift();
        }
      }
      currentTrailPath = nextPath;
    }

    syncAuthenticatedLayout();
    updateActiveNavigation(container, nextPath);
    if (route.world) container.dataset.world = route.world;
    mobileMenu.close();
    container.classList.remove('is-mobile-open');
    document.body.classList.remove('sq-menu-open');
    sidebarToggle?.setAttribute('aria-expanded', 'false');
  }

  function handleWorldChange(event) {
    const world = event.detail?.world;
    if (world) {
      container.dataset.world = world;
    }
  }

  const unsubscribeState =
    typeof state?.subscribe === 'function'
      ? state.subscribe(() => {
          mobileMenu.syncFromExternalState();
          syncAuthenticatedLayout();
          const snapshot = typeof state.getState === 'function' ? state.getState() : null;
          const list = container.querySelector('.sq-nav-list');
          if (list) {
            const fresh = document.createElement('div');
            fresh.innerHTML = createNavigationMarkup(state);
            const nextList = fresh.querySelector('.sq-nav-list');
            if (nextList) list.replaceWith(nextList);
          }
          if (snapshot?.navigation?.currentPath) {
            updateActiveNavigation(container, snapshot.navigation.currentPath);
          }
          if (snapshot?.navigation?.world) {
            container.dataset.world = snapshot.navigation.world;
          }
        })
      : null;

  updateActiveNavigation(container, resolveCurrentRoutePath());
  container.dataset.world =
    document.documentElement.getAttribute('data-world') || 'hub';

  container.addEventListener('click', handleNavigationClick);
  window.addEventListener('sciquest:routechange', handleRouteChange);
  window.addEventListener('sciquest:world-change', handleWorldChange);
  window.addEventListener('scroll', syncScrollState, { passive: true });

  return {
    container,
    state,
    close: mobileMenu.close,
    refresh: () => updateActiveNavigation(container, resolveCurrentRoutePath()),

    destroy() {
      unsubscribeState?.();
      container.removeEventListener('click', handleNavigationClick);
      window.removeEventListener('sciquest:routechange', handleRouteChange);
      window.removeEventListener('sciquest:world-change', handleWorldChange);
      window.removeEventListener('scroll', syncScrollState);

      mobileMenu.destroy();
      backButton?.removeEventListener('click', handleGlobalBack);
      sidebarToggle?.removeEventListener('click', handleSidebarToggle);
      collapseToggle?.removeEventListener('click', handleCollapseToggle);
      container.classList.remove('is-collapsed');
      appRoot?.classList.remove('is-sidebar-collapsed');
      document.removeEventListener('click', handleOutsideSidebarClick);
      document.removeEventListener('keydown', handleSidebarKeyDown);
      appRoot?.classList.remove('is-authenticated');
      workspace?.classList.remove('is-authenticated');

      container.replaceChildren();
    },
  };
}
import { logout } from '../services/auth-service.js';

