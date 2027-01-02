/* =========================================
   SCIQUEST 7
   Main Application Entry Point
========================================= */

// 1. Bootstrap CSS
import 'bootstrap/dist/css/bootstrap.min.css';

// 2. Bootstrap JavaScript
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

// 3. Global stylesheet
import './style.css';
import './styles/editorial-universe.css';
import './styles/global-page-polish.css';
import './styles/responsive-device-contract.css';
import './styles/responsive-public-pages.css';
import './styles/responsive-dashboard-pages.css';
import './styles/responsive-learning-content.css';
import './styles/responsive-quiz-challenges.css';
import './styles/responsive-expedition.css';
import './styles/responsive-admin-pages.css';


// 4. Main application
import { initApp } from './app/app.js';

/* =========================================
   WORLD ATMOSPHERE & REALISTIC UI MOTION
========================================= */

const WORLD_THEMES = Object.freeze({
  hub: {
    themeColor: '#f5f1e8',
    bgPrimary: '#f5f1e8',
    bgSecondary: '#e5dcc9',
    surfaceStrong: '#fbf8f2',
    textPrimary: '#1a211e',
    textMuted: '#4c544f',
    accent: '#2c5e4f',
    gold: '#c69c53',
    glowSoft: 'rgba(44, 94, 79, 0.14)',
    grainOpacity: '0.045',
    label: 'SciQuest 7',
  },
  'matter-lab': {
    themeColor: '#eef3f7',
    bgPrimary: '#eef3f7',
    bgSecondary: '#d8e3ec',
    surfaceStrong: '#f8fbfd',
    textPrimary: '#132232',
    textMuted: '#3e5463',
    accent: '#2b6cb0',
    gold: '#c69c53',
    glowSoft: 'rgba(43, 108, 176, 0.15)',
    grainOpacity: '0.04',
    label: 'Zat dan Perubahannya',
  },
  'biology-archive': {
    themeColor: '#f4efe4',
    bgPrimary: '#f4efe4',
    bgSecondary: '#e2d7c2',
    surfaceStrong: '#fbf6eb',
    textPrimary: '#241d15',
    textMuted: '#52483b',
    accent: '#4c6444',
    gold: '#c69c53',
    glowSoft: 'rgba(76, 100, 68, 0.15)',
    grainOpacity: '0.05',
    label: 'Klasifikasi Makhluk Hidup',
  },
  'ecology-universe': {
    themeColor: '#121c18',
    bgPrimary: '#121c18',
    bgSecondary: '#1b2923',
    surfaceStrong: '#1c2b24',
    textPrimary: '#f3efe6',
    textMuted: '#b3c0b7',
    accent: '#74b48c',
    gold: '#d8b46c',
    glowSoft: 'rgba(116, 180, 140, 0.16)',
    grainOpacity: '0.055',
    label: 'Ekologi dan Keanekaragaman Hayati',
  },
});

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function applyAtmosphereStyles(container, meta) {
  container.style.setProperty('--sq-bg', meta.bgPrimary);
  container.style.setProperty('--sq-bg-primary', meta.bgPrimary);
  container.style.setProperty('--sq-bg-secondary', meta.bgSecondary);
  container.style.setProperty('--sq-surface-strong', meta.surfaceStrong);
  container.style.setProperty('--sq-ink', meta.textPrimary);
  container.style.setProperty('--sq-text-primary', meta.textPrimary);
  container.style.setProperty('--sq-text-muted', meta.textMuted);
  container.style.setProperty('--sq-accent', meta.accent);
  container.style.setProperty('--sq-gold', meta.gold);
  container.style.setProperty('--sq-glow-soft', meta.glowSoft);
  container.style.setProperty('--sq-grain-opacity', meta.grainOpacity);

  container.style.backgroundColor = meta.bgPrimary;
  container.style.color = meta.textPrimary;
  container.style.backgroundImage = `
    radial-gradient(circle at 18% 16%, ${meta.glowSoft}, transparent 46%),
    radial-gradient(circle at 82% 84%, ${meta.glowSoft}, transparent 52%),
    linear-gradient(165deg, ${meta.bgPrimary} 0%, ${meta.bgSecondary} 100%)
  `;
  container.style.backgroundAttachment = 'fixed';
}

function syncWorldTheme(worldKey = 'hub', container = document.getElementById('app')) {
  const normalized = Object.prototype.hasOwnProperty.call(WORLD_THEMES, worldKey)
    ? worldKey
    : 'hub';
  const meta = WORLD_THEMES[normalized];
  const root = document.documentElement;

  root.setAttribute('data-world', normalized);
  root.style.setProperty('--sq-bg', meta.bgPrimary);
  root.style.setProperty('--sq-ink', meta.textPrimary);
  root.style.setProperty('--sq-accent', meta.accent);
  root.style.setProperty('--sq-gold', meta.gold);
  root.dataset.worldTransition = 'active';

  if (container) {
    container.setAttribute('data-world', normalized);
    applyAtmosphereStyles(container, meta);
  }

  try {
    sessionStorage.setItem('sciquest:world', normalized);
  } catch {
    // Abaikan jika storage dibatasi browser
  }

  const themeMeta = document.getElementById('meta-theme-color');
  if (themeMeta) {
    themeMeta.setAttribute('content', meta.themeColor);
  }

  window.clearTimeout(syncWorldTheme._timer);
  syncWorldTheme._timer = window.setTimeout(() => {
    delete root.dataset.worldTransition;
  }, 450);
}

function initInteractiveDepth(container) {
  const prefersReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  const finePointer = window.matchMedia(
    '(hover: hover) and (pointer: fine)'
  ).matches;

  if (prefersReduced || !finePointer) {
    return () => {};
  }

  let activeCard = null;
  let rafId = null;
  let targetTiltX = 0;
  let targetTiltY = 0;
  let currentTiltX = 0;
  let currentTiltY = 0;
  let glareX = 50;
  let glareY = 50;

  const resetCardVars = (card) => {
    if (!card) return;
    card.style.setProperty('--sq-tilt-x', '0deg');
    card.style.setProperty('--sq-tilt-y', '0deg');
    card.style.setProperty('--sq-glare-x', '50%');
    card.style.setProperty('--sq-glare-y', '50%');
  };

  const stepPhysics = () => {
    const card = activeCard;
    if (!card) {
      rafId = null;
      return;
    }

    // Damping halus agar terasa seperti massa fisik yang nyata
    currentTiltX += (targetTiltX - currentTiltX) * 0.16;
    currentTiltY += (targetTiltY - currentTiltY) * 0.16;

    card.style.setProperty('--sq-tilt-x', `${currentTiltX.toFixed(2)}deg`);
    card.style.setProperty('--sq-tilt-y', `${currentTiltY.toFixed(2)}deg`);
    card.style.setProperty('--sq-glare-x', `${glareX.toFixed(1)}%`);
    card.style.setProperty('--sq-glare-y', `${glareY.toFixed(1)}%`);

    const settled =
      Math.abs(targetTiltX - currentTiltX) <= 0.02 &&
      Math.abs(targetTiltY - currentTiltY) <= 0.02;

    if (!settled) {
      rafId = window.requestAnimationFrame(stepPhysics);
    } else {
      currentTiltX = targetTiltX;
      currentTiltY = targetTiltY;
      card.style.setProperty('--sq-tilt-x', `${targetTiltX.toFixed(2)}deg`);
      card.style.setProperty('--sq-tilt-y', `${targetTiltY.toFixed(2)}deg`);

      if (targetTiltX === 0 && targetTiltY === 0) {
        resetCardVars(card);
        activeCard = null;
      }
      rafId = null;
    }
  };

  const handlePointerMove = (event) => {
    const card = event.target.closest('[data-tilt-3d]');
    if (!card || !container.contains(card)) return;

    // Keep text-bearing cards perfectly still; reserve pointer tilt for visual-only cards.
    if (card.querySelector('h1,h2,h3,h4,h5,p,li,label,button,a')) {
      if (activeCard) {
        targetTiltX = 0;
        targetTiltY = 0;
        if (!rafId) rafId = window.requestAnimationFrame(stepPhysics);
      }
      return;
    }

    if (activeCard && activeCard !== card) {
      resetCardVars(activeCard);
      currentTiltX = 0;
      currentTiltY = 0;
    }

    activeCard = card;
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const normX = Math.max(
      -0.5,
      Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5)
    );
    const normY = Math.max(
      -0.5,
      Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5)
    );
    const maxTilt = Number(card.getAttribute('data-tilt-max')) || 6;

    targetTiltY = normX * maxTilt * 1.6;
    targetTiltX = -normY * maxTilt * 1.6;
    glareX = (normX + 0.5) * 100;
    glareY = (normY + 0.5) * 100;

    if (!rafId) {
      rafId = window.requestAnimationFrame(stepPhysics);
    }
  };

  const handlePointerOut = (event) => {
    if (!activeCard) return;
    const leftCard = activeCard.contains(event.target);
    const enteredChildOrSame =
      event.relatedTarget instanceof Node && activeCard.contains(event.relatedTarget);

    if (leftCard && !enteredChildOrSame) {
      targetTiltX = 0;
      targetTiltY = 0;
      if (!rafId) {
        rafId = window.requestAnimationFrame(stepPhysics);
      }
    }
  };

  const handlePointerLeaveContainer = () => {
    if (!activeCard) return;
    targetTiltX = 0;
    targetTiltY = 0;
    if (!rafId) {
      rafId = window.requestAnimationFrame(stepPhysics);
    }
  };

  container.addEventListener('pointermove', handlePointerMove);
  container.addEventListener('pointerout', handlePointerOut);
  container.addEventListener('pointerleave', handlePointerLeaveContainer);

  return () => {
    container.removeEventListener('pointermove', handlePointerMove);
    container.removeEventListener('pointerout', handlePointerOut);
    container.removeEventListener('pointerleave', handlePointerLeaveContainer);
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };
}

function initScrollReveal(container) {
  const prefersReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const revealAll = () => {
    container.querySelectorAll('[data-reveal]').forEach((el) => {
      el.setAttribute('data-revealed', 'true');
    });
  };

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealAll();
    return () => {};
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.setAttribute('data-revealed', 'true');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
  );

  const observeNewTargets = () => {
    container.querySelectorAll('[data-reveal]:not([data-revealed])').forEach((el) => {
      observer.observe(el);
    });
  };

  observeNewTargets();

  // Pantau perubahan DOM jika halaman/komponen dirender ulang secara dinamis
  const mutationObserver = new MutationObserver(() => {
    observeNewTargets();
  });

  mutationObserver.observe(container, { childList: true, subtree: true });

  return () => {
    mutationObserver.disconnect();
    observer.disconnect();
  };
}

function resolveWorldFromHash(hash = window.location.hash) {
  const normalized = String(hash || '').toLowerCase();
  if (normalized.includes('matter') || normalized.includes('zat')) {
    return 'matter-lab';
  }
  if (normalized.includes('biology') || normalized.includes('klasifikasi')) {
    return 'biology-archive';
  }
  if (normalized.includes('ecology') || normalized.includes('ekologi')) {
    return 'ecology-universe';
  }
  return 'hub';
}

function bindGlobalUiEvents(container) {
  if (container.dataset.sqGlobalEventsBound === 'true') {
    return () => {};
  }
  container.dataset.sqGlobalEventsBound = 'true';

  const handleClick = (event) => {
    const trigger = event.target.closest('[data-world-select]');
    if (!trigger || !container.contains(trigger)) return;

    const nextWorld = trigger.getAttribute('data-world-select');
    syncWorldTheme(nextWorld, container);
  };

  const handleWorldChange = (event) => {
    syncWorldTheme(event.detail?.world, container);
  };

  const handleHashChange = () => {
    syncWorldTheme(resolveWorldFromHash(), container);
  };

  container.addEventListener('click', handleClick);
  window.addEventListener('sciquest:world-change', handleWorldChange);
  window.addEventListener('hashchange', handleHashChange);

  return () => {
    container.removeEventListener('click', handleClick);
    window.removeEventListener('sciquest:world-change', handleWorldChange);
    window.removeEventListener('hashchange', handleHashChange);
    delete container.dataset.sqGlobalEventsBound;
  };
}

function renderFallbackError(root, error) {
  const detail =
    error instanceof Error && error.message ? error.message : 'Kesalahan tak terduga';

  syncWorldTheme('hub', root);

  root.innerHTML = `
    <div class="sq-error-shell d-flex align-items-center justify-content-center min-vh-100 p-4">
      <div
        class="sq-error-card text-center p-4 p-md-5 rounded-4 shadow border"
        style="
          max-width: 520px;
          background: var(--sq-surface-strong, #fbf8f2);
          color: var(--sq-text-primary, #1a211e);
          border-color: rgba(26, 33, 30, 0.14) !important;
        "
      >
        <p class="text-uppercase small fw-semibold mb-2" style="letter-spacing: 0.14em; font-family: 'IBM Plex Mono', monospace; color: var(--sq-accent, #2c5e4f);">
          SciQuest 7
        </p>
        <h1 class="h2 mb-3" style="font-family: 'Playfair Display', Georgia, serif;">
          Halaman Belum Dapat Dimuat
        </h1>
        <p class="mb-4" style="font-family: 'DM Sans', sans-serif; color: var(--sq-text-muted, #4c544f);">
          Terjadi gangguan saat menyiapkan ruang belajar interaktif. Muat ulang halaman untuk mencoba kembali.
        </p>
        <div class="d-flex gap-2 justify-content-center flex-wrap">
          <button
            type="button"
            data-sq-retry
            class="btn px-4 py-2 rounded-pill fw-semibold"
            style="background-color: var(--sq-accent, #2c5e4f); color: #f8f5ee;"
          >
            Muat Ulang
          </button>
          <a
            href="#/hub"
            class="btn btn-outline-secondary px-4 py-2 rounded-pill fw-semibold"
          >
            Kembali ke Hub
          </a>
        </div>
        <p class="mt-4 mb-0 small" style="font-family: 'IBM Plex Mono', monospace; color: var(--sq-text-muted, #4c544f);">
          REF: ${escapeHtml(detail)}
        </p>
      </div>
    </div>
  `;

  const retryBtn = root.querySelector('[data-sq-retry]');
  if (retryBtn) {
    retryBtn.addEventListener('click', () => {
      window.location.reload();
    });
  }
}

/* =========================================
   INITIALIZE APPLICATION
========================================= */

const appRoot = document.getElementById('app');

if (!appRoot) {
  throw new Error('SciQuest 7: Elemen root #app tidak ditemukan.');
}

let savedWorld = null;
try {
  savedWorld = sessionStorage.getItem('sciquest:world');
} catch {
  savedWorld = null;
}

const initialWorld =
  document.documentElement.getAttribute('data-world') ||
  resolveWorldFromHash() ||
  savedWorld ||
  'hub';

syncWorldTheme(initialWorld, appRoot);

(async () => {
  try {
    await initApp(appRoot);
    bindGlobalUiEvents(appRoot);
    initInteractiveDepth(appRoot);
    initScrollReveal(appRoot);

    console.info('SciQuest 7 berhasil diinisialisasi.');
  } catch (error) {
    console.error('SciQuest 7 gagal diinisialisasi:', error);
    renderFallbackError(appRoot, error);
  }
})();