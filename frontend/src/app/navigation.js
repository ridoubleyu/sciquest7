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

  if (path === '/tantangan' || path.startsWith('/tantangan/') || path === '/expedition') return 'tantangan';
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
      { id: 'home', label: 'Beranda', path: '/#hero', section: 'home', anchorSection: 'hero', indexLabel: '00' },
      { id: 'tentang', label: 'Tentang', path: '/tentang', section: 'home', indexLabel: '01' },
      { id: 'materi', label: 'Materi', path: '/materi', section: 'materi', indexLabel: '02' },
      { id: 'game-experience', label: 'Game Experience', path: '/#game-experience', section: 'home', anchorSection: 'game-experience', indexLabel: '03' },
      { id: 'login', label: 'Login', path: '/login', section: 'auth', indexLabel: 'IN' },
      { id: 'register', label: 'Daftar', path: '/register', section: 'auth', indexLabel: 'UP' },
    ];
  }

  const role = auth.user.role;
  const roleLabel = state.getUserRoleLabel?.() || role;
  const shared = role === 'teacher' ? [] : [{ id: 'dashboard', label: role === 'admin' ? 'Dashboard Admin' : 'Dashboard', path: role === 'student' ? '/dashboard/siswa' : '/dashboard/admin', section: 'dashboard', indexLabel: 'DB' }];
  const allowed = role === 'student'
    ? [...shared, NAVIGATION_ITEMS[1], NAVIGATION_ITEMS[2], NAVIGATION_ITEMS[3], NAVIGATION_ITEMS[4], NAVIGATION_ITEMS[5], NAVIGATION_ITEMS[6], NAVIGATION_ITEMS[7]]
    : role === 'admin'
      ? [...shared, NAVIGATION_ITEMS.find((item) => item.id === 'profil')]
      : [{ id: 'teacher-unavailable', label: 'Dashboard Guru belum tersedia', path: '#', section: 'account', indexLabel: '—', passive: true }, NAVIGATION_ITEMS.find((item) => item.id === 'profil')];

  return [
    { id: 'account-label', label: `${auth.user.name || 'Pengguna'} · ${roleLabel}`, path: '#', section: 'account', indexLabel: 'HI', passive: true },
    ...allowed,
    { id: 'logout', label: 'Logout', path: '#logout', section: 'account', indexLabel: '↗', action: 'logout' },
  ];
}

function createNavigationMarkup(state) {
  return `
    <nav
      class="sq-navbar sq-nav-root"
      aria-label="Navigasi utama"
      data-sq-nav-root
    >

      <!-- BRAND -->
      <a
        href="/"
        class="sq-brand"
        data-sq-link="/"
        data-tilt-3d
        data-tilt-max="6"
        aria-label="SciQuest 7 - Beranda"
      >

        <img class="sq-brand-wordmark" src="${wordmark}" alt="SciQuest 7" />
        <span class="sq-brand-explorer-pair" aria-hidden="true">
          <img src="${studentBoy}" alt="" />
          <img src="${studentGirl}" alt="" />
        </span>

      </a>

      <!-- ACTIVE WORLD / ROUTE PILL -->
      <span
        class="sq-nav-world-badge font-mono-data"
        data-sq-world-badge
        aria-live="polite"
      >
        IPA VII
      </span>

      <!-- DESKTOP AND MOBILE NAVIGATION -->
      <div
        class="sq-nav-panel"
        id="sq-primary-navigation"
        data-sq-nav-panel
      >

        <ul class="sq-nav-list">

          ${getNavigationItemsForState(state).map((item) => `
            <li class="sq-nav-item">
              ${item.passive ? `<span class="sq-nav-link" aria-label="Informasi akun"><span class="sq-nav-label">${escapeNavigationText(item.label)}</span></span>` : item.action === 'logout' ? `<button type="button" class="sq-nav-link sq-nav-logout" data-sq-logout style="border:0;background:transparent;font:inherit;cursor:pointer"><span class="sq-nav-label">${item.label}</span><span class="sq-nav-index font-mono-data" aria-hidden="true">${item.indexLabel}</span></button>` : `<a
                href="${item.path}"
                class="sq-nav-link"
                data-sq-link="${item.path}"
                data-sq-nav-id="${item.id}"
                ${item.anchorSection ? `data-sq-section="${item.anchorSection}"` : ''}
                aria-current="false"
              >

                <span class="sq-nav-label">
                  ${item.label}
                </span>

                <span
                  class="sq-nav-index font-mono-data"
                  aria-hidden="true"
                >
                  ${item.indexLabel}
                </span>

                <span
                  class="sq-nav-indicator"
                  aria-hidden="true"
                ></span>

              </a>`}

            </li>
          `).join('')}

        </ul>

      </div>

      <!-- MOBILE MENU BUTTON -->
      <button
        type="button"
        class="sq-menu-toggle"
        data-sq-nav-toggle
        aria-label="Buka menu navigasi"
        aria-expanded="false"
        aria-controls="sq-primary-navigation"
      >

        <span class="sq-menu-icon" aria-hidden="true">
          <span></span>
          <span></span>
          <span></span>
        </span>

      </button>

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
  const mobileMenu = createMobileMenuController(container, state);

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

    if (!route) {
      return;
    }

    updateActiveNavigation(container, route.path || resolveCurrentRoutePath());
    if (route.world) {
      container.dataset.world = route.world;
    }
    mobileMenu.close();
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

      container.replaceChildren();
    },
  };
}
import { logout } from '../services/auth-service.js';

