/* =========================================================
   SCIQUEST 7
   REUSABLE NAVBAR COMPONENT

1. Navigation Configuration
2. Active Route Detection
3. Brand Identity
4. Navigation Links
5. Desktop Navigation
6. Mobile Menu Toggle
7. Navbar Renderer

   Navigation behavior remains controlled by:
   src/app/navigation.js
========================================================= */


/* =========================================================
1. NAVIGATION CONFIGURATION
========================================================= */

const NAVIGATION_ITEMS = Object.freeze([
  { id: 'home', label: 'Beranda', path: '/' },
  { id: 'tentang', label: 'Tentang', path: '/tentang' },
  { id: 'materi', label: 'Materi', path: '/materi' },
  { id: 'belajar', label: 'Ruang Belajar', path: '/belajar' },
  { id: 'tantangan', label: 'Tantangan', path: '/tantangan' },
  { id: 'expedition', label: 'Expedition Game', path: '/expedition' },
  { id: 'quiz', label: 'Quiz', path: '/quiz' },
  { id: 'login', label: 'Login', path: '/login' },
  { id: 'register', label: 'Daftar', path: '/register' },
]);


/* =========================================================
02. ACTIVE ROUTE DETECTION
========================================================= */

function normalizePath(pathname) {
  if (typeof pathname !== 'string') {
    return '/';
  }

  const path = pathname
    .split('?')[0]
    .split('#')[0]
    .replace(/\/+/g, '/')
    .replace(/\/$/, '');

  return path || '/';
}


function getActiveNavigation(pathname) {
  const path = normalizePath(pathname);

  if (path === '/') return 'home';
  if (path === '/belajar') return 'belajar';
  if (path === '/tentang') return 'tentang';
  if (path === '/materi' || path.startsWith('/materi/')) return 'materi';
  if (path === '/tantangan' || path.startsWith('/tantangan/')) return 'tantangan';
  if (path === '/expedition') return 'expedition';
  if (path === '/quiz' || path.startsWith('/quiz/')) return 'quiz';
  if (path === '/login') return 'login';
  if (path === '/register') return 'register';
  return null;
}


/* =========================================================
03. BRAND IDENTITY
========================================================= */

function createBrandMarkup() {
  return `
    <a
      href="/"
      class="sq-brand sq-3d-scene sq-interactive"
      data-sq-link="/"
      aria-label="SciQuest 7, kembali ke Beranda"
    >

      <span
        class="sq-brand-symbol sq-float-gentle"
        aria-hidden="true"
      >

        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >

          <!-- Molecular orbital -->
          <ellipse
            class="sq-rotate-slow"
            cx="24"
            cy="24"
            rx="19"
            ry="8"
            stroke="currentColor"
            stroke-width="1.6"
            transform="rotate(-45 24 24)"
          />

          <ellipse
            class="sq-rotate-counter"
            cx="24"
            cy="24"
            rx="19"
            ry="8"
            stroke="currentColor"
            stroke-width="1.6"
            transform="rotate(45 24 24)"
          />

          <!-- Central atom -->
          <circle
            class="sq-anim-breathe"
            cx="24"
            cy="24"
            r="3.5"
            fill="currentColor"
          />

          <!-- Orbiting particle -->
          <circle
            class="sq-star-sparkle"
            cx="37"
            cy="11"
            r="2.8"
            fill="currentColor"
          />

        </svg>

      </span>


      <span class="sq-brand-text sq-3d-depth-1">

        <span class="sq-brand-name">
          SciQuest
        </span>

        <span class="sq-brand-number">7</span>

      </span>

    </a>
  `;
}


/* =========================================================
04. NAVIGATION LINK COMPONENT
========================================================= */

function createNavigationLink(item, activeId) {

  const isActive = item.id === activeId;

  return `
    <li class="sq-nav-item sq-animate-down">

      <a
        href="${item.path}"
        class="sq-nav-link sq-interactive sq-interactive-ripple ${item.id === 'register' ? 'sq-nav-link-register' : ''} ${isActive ? 'is-active' : ''}"
        data-sq-link="${item.path}"
        data-sq-nav-id="${item.id}"
        aria-current="${isActive ? 'page' : 'false'}"
      >

        <span class="sq-nav-label">
          ${item.label}
        </span>

        <span
          class="sq-nav-indicator ${isActive ? 'sq-glow-beacon' : ''}"
          aria-hidden="true"
        ></span>

      </a>

    </li>
  `;
}


/* =========================================================
05. DESKTOP & MOBILE NAVIGATION
========================================================= */

function createNavigationPanel(activeId) {

  const navigationLinks = NAVIGATION_ITEMS
    .map((item) => createNavigationLink(item, activeId))
    .join('');


  return `
    <div
      class="sq-nav-panel"
      id="sq-primary-navigation"
      data-sq-nav-panel
    >

      <ul class="sq-nav-list sq-stagger">

        ${navigationLinks}

      </ul>

    </div>
  `;
}


/* =========================================================
06. MOBILE MENU TOGGLE
========================================================= */

function createMobileToggleMarkup() {

  return `
    <button
      type="button"
      class="sq-menu-toggle sq-interactive sq-interactive-ripple"
      data-sq-nav-toggle
      aria-label="Buka menu navigasi"
      aria-expanded="false"
      aria-controls="sq-primary-navigation"
    >

      <span
        class="sq-menu-icon"
        aria-hidden="true"
      >

        <span></span>
        <span></span>
        <span></span>

      </span>

    </button>
  `;
}


/* =========================================================
07. NAVBAR RENDERER
========================================================= */

/**
 * Membuat markup navbar SciQuest 7.
 *
 * @param {Object} options
 * @param {string} options.activePath - URL halaman aktif.
 *
 * @returns {string} HTML navbar.
 */

export function createNavbar({
  activePath = '/',
} = {}) {

  const activeId = getActiveNavigation(activePath);


  return `
    <nav
      class="sq-navbar sq-page-enter"
      aria-label="Navigasi utama"
      data-sq-navbar
    >

      <!-- SciQuest Brand -->
      ${createBrandMarkup()}


      <!-- Main Navigation -->
      ${createNavigationPanel(activeId)}


      <!-- Responsive Mobile Toggle -->
      ${createMobileToggleMarkup()}

    </nav>
  `;

}


/* =========================================================
   OPTIONAL NAVIGATION CONFIGURATION
========================================================= */

export function getNavigationItems() {
  return NAVIGATION_ITEMS.map((item) => ({
    ...item,
  }));
}


export function getActiveNavigationId(pathname) {
  return getActiveNavigation(pathname);
}


/* =========================================================
   END OF SCIQUEST 7 NAVBAR COMPONENT
========================================================= */
