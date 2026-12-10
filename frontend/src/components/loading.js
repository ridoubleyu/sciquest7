/* =========================================================
   SCIQUEST 7
   REUSABLE LOADING INDICATOR COMPONENT
   File: frontend/src/components/loading.js

   Fitur:
   - Variasi tampilan: spinner, dots, dan progress indicator
   - Ukuran: sm (kecil), md (sedang), lg (besar)
   - Mode tampilan: inline, overlay (area komponen), dan fullscreen (full-page)
   - Pesan & nilai progres dinamis tanpa mereset animasi CSS
   - Wrapper asinkron withLoading() & dukungan AbortSignal anti-stuck
   - Kompatibel dengan components/modal.js (z-index 1200) & components/toast.js (z-index 1400)
========================================================= */


/* =========================================================
   1. CONSTANTS & CONFIGURATION
========================================================= */

const STYLE_ELEMENT_ID = 'sq-loading-component-styles';

const VALID_VARIANTS = Object.freeze(['spinner', 'dots', 'progress']);
const VALID_SIZES = Object.freeze(['sm', 'md', 'lg']);
const VALID_MODES = Object.freeze(['inline', 'overlay', 'fullscreen']);

const DEFAULT_MESSAGES = Object.freeze({
  spinner: 'Memuat data...',
  dots: 'Sedang memproses...',
  progress: 'Menyiapkan konten...'
});


/* =========================================================
   2. MODULE STATE
========================================================= */

const activeLoadings = new Map();
const containerOverlayCounts = new WeakMap();
const containerOriginalPosition = new WeakMap();
let loadingSequence = 0;


/* =========================================================
   3. UTILITIES
========================================================= */

function hasDOM() {
  return typeof document !== 'undefined' && Boolean(document.body);
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };

    return entities[character];
  });
}

function normalizeVariant(variant) {
  const key = String(variant ?? 'spinner').trim().toLowerCase();
  return VALID_VARIANTS.includes(key) ? key : 'spinner';
}

function normalizeSize(size) {
  const key = String(size ?? 'md').trim().toLowerCase();
  return VALID_SIZES.includes(key) ? key : 'md';
}

function normalizeMode(mode, options = {}) {
  if (options.fullscreen === true || options.fullPage === true) {
    return 'fullscreen';
  }
  if (options.overlay === true) {
    return 'overlay';
  }

  const key = String(mode ?? 'inline').trim().toLowerCase();
  if (key === 'page' || key === 'full-page') {
    return 'fullscreen';
  }

  return VALID_MODES.includes(key) ? key : 'inline';
}

function normalizeProgress(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const num = Number(value);
  if (!Number.isFinite(num)) {
    return null;
  }

  return Math.min(100, Math.max(0, Math.round(num)));
}

function resolveTargetElement(target) {
  if (!hasDOM() || !target) return null;

  if (typeof HTMLElement !== 'undefined' && target instanceof HTMLElement) {
    return target;
  }

  if (typeof target === 'string') {
    const selector = target.trim();
    if (!selector) return null;
    try {
      return document.querySelector(selector);
    } catch {
      return null;
    }
  }

  return null;
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}


/* =========================================================
   4. STYLESHEET INJECTION (SCIQUEST 7 DESIGN TOKENS)
========================================================= */

function ensureLoadingStyles() {
  if (!hasDOM()) return;
  if (document.getElementById(STYLE_ELEMENT_ID)) return;

  const style = document.createElement('style');
  style.id = STYLE_ELEMENT_ID;
  style.textContent = `
    @keyframes sq-loading-spin {
      to {
        transform: rotate(360deg);
      }
    }

    @keyframes sq-loading-spin-reverse {
      to {
        transform: rotate(-360deg);
      }
    }

    @keyframes sq-loading-dot-pulse {
      0%, 80%, 100% {
        transform: scale(0.68);
        opacity: 0.38;
      }
      40% {
        transform: scale(1);
        opacity: 1;
      }
    }

    @keyframes sq-loading-indeterminate {
      0% {
        transform: translateX(-100%) scaleX(0.35);
      }
      50% {
        transform: translateX(35%) scaleX(0.65);
      }
      100% {
        transform: translateX(130%) scaleX(0.35);
      }
    }

    .sq-loading {
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'DM Sans', system-ui, -apple-system, sans-serif;
      color: #1f2937;
      opacity: 0;
      transition: opacity 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .sq-loading.is-visible {
      opacity: 1;
    }

    .sq-loading.is-leaving {
      opacity: 0;
      pointer-events: none;
    }

    /* Mode: Inline */
    .sq-loading--inline {
      width: 100%;
      padding: 1.15rem 1rem;
    }

    .sq-loading--inline.sq-loading--sm {
      padding: 0.5rem 0.65rem;
    }

    /* Mode: Overlay (Area Komponen) */
    .sq-loading--overlay {
      position: absolute;
      inset: 0;
      z-index: 25;
      padding: 1.25rem;
      border-radius: inherit;
      background: rgba(250, 248, 245, 0.84);
      backdrop-filter: blur(3px);
      -webkit-backdrop-filter: blur(3px);
    }

    /* Mode: Fullscreen (Halaman Penuh — di bawah modal 1200 & toast 1400) */
    .sq-loading--fullscreen {
      position: fixed;
      inset: 0;
      z-index: 1100;
      padding: 1.5rem;
      background: rgba(250, 248, 245, 0.9);
      backdrop-filter: blur(5px);
      -webkit-backdrop-filter: blur(5px);
    }

    .sq-loading-surface {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 0.72rem;
      max-width: 360px;
      width: 100%;
    }

    .sq-loading--sm .sq-loading-surface {
      flex-direction: row;
      text-align: left;
      gap: 0.55rem;
      max-width: 100%;
    }

    .sq-loading--fullscreen .sq-loading-surface,
    .sq-loading--card .sq-loading-surface {
      padding: 1.35rem 1.5rem;
      border-radius: 18px;
      border: 1px solid rgba(31, 41, 55, 0.12);
      background: #faf8f5;
      box-shadow:
        0 18px 40px rgba(17, 24, 39, 0.1),
        0 2px 8px rgba(17, 24, 39, 0.04);
    }

    /* Visual 1: Double-Ring Orbital Spinner */
    .sq-loading-spinner {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .sq-loading--sm .sq-loading-spinner {
      width: 1.15rem;
      height: 1.15rem;
    }

    .sq-loading--md .sq-loading-spinner {
      width: 2.25rem;
      height: 2.25rem;
    }

    .sq-loading--lg .sq-loading-spinner {
      width: 3.15rem;
      height: 3.15rem;
    }

    .sq-loading-spinner-outer {
      position: absolute;
      inset: 0;
      border-radius: 50%;
      border: 2.5px solid rgba(45, 90, 76, 0.16);
      border-top-color: #2d5a4c;
      animation: sq-loading-spin 0.85s linear infinite;
      will-change: transform;
    }

    .sq-loading--lg .sq-loading-spinner-outer {
      border-width: 3px;
    }

    .sq-loading-spinner-inner {
      position: absolute;
      inset: 24%;
      border-radius: 50%;
      border: 2px solid transparent;
      border-bottom-color: #b79c6b;
      animation: sq-loading-spin-reverse 1.25s linear infinite;
      will-change: transform;
    }

    .sq-loading--sm .sq-loading-spinner-inner {
      display: none;
    }

    /* Visual 2: Pulsing Dots */
    .sq-loading-dots {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.4rem;
      flex-shrink: 0;
    }

    .sq-loading--sm .sq-loading-dots {
      gap: 0.28rem;
    }

    .sq-loading-dot {
      border-radius: 50%;
      background: #2d5a4c;
      animation: sq-loading-dot-pulse 1.2s ease-in-out infinite both;
      will-change: transform, opacity;
    }

    .sq-loading-dot:nth-child(2) {
      background: #477868;
      animation-delay: 0.16s;
    }

    .sq-loading-dot:nth-child(3) {
      background: #b79c6b;
      animation-delay: 0.32s;
    }

    .sq-loading--sm .sq-loading-dot {
      width: 0.38rem;
      height: 0.38rem;
    }

    .sq-loading--md .sq-loading-dot {
      width: 0.56rem;
      height: 0.56rem;
    }

    .sq-loading--lg .sq-loading-dot {
      width: 0.75rem;
      height: 0.75rem;
    }

    /* Visual 3: Progress Indicator */
    .sq-loading-progress-wrap {
      width: 100%;
      min-width: 160px;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }

    .sq-loading-progress-track {
      position: relative;
      width: 100%;
      height: 7px;
      border-radius: 999px;
      background: rgba(45, 90, 76, 0.14);
      overflow: hidden;
    }

    .sq-loading--sm .sq-loading-progress-track {
      height: 5px;
    }

    .sq-loading--lg .sq-loading-progress-track {
      height: 9px;
    }

    .sq-loading-progress-bar {
      height: 100%;
      width: 0%;
      border-radius: 999px;
      background: linear-gradient(90deg, #2d5a4c 0%, #4b8270 65%, #b79c6b 100%);
      transition: width 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .sq-loading-progress-bar.is-indeterminate {
      width: 55%;
      animation: sq-loading-indeterminate 1.35s ease-in-out infinite;
      will-change: transform;
    }

    .sq-loading-progress-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 0.76rem;
      font-weight: 600;
      color: #5b6770;
    }

    /* Text Copy */
    .sq-loading-copy {
      display: flex;
      flex-direction: column;
      gap: 0.18rem;
      min-width: 0;
    }

    .sq-loading-title {
      margin: 0;
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.05rem;
      font-weight: 700;
      line-height: 1.3;
      color: #182226;
    }

    .sq-loading--lg .sq-loading-title {
      font-size: 1.2rem;
    }

    .sq-loading-message {
      margin: 0;
      font-size: 0.9rem;
      font-weight: 500;
      line-height: 1.45;
      color: #374151;
      word-break: break-word;
    }

    .sq-loading--sm .sq-loading-message {
      font-size: 0.83rem;
    }

    .sq-loading--lg .sq-loading-message {
      font-size: 0.96rem;
    }

    .sq-loading-submessage {
      margin: 0;
      font-size: 0.8rem;
      line-height: 1.4;
      color: #5b6770;
    }

    @media (max-width: 540px) {
      .sq-loading--fullscreen {
        padding: 1rem;
      }

      .sq-loading--fullscreen .sq-loading-surface,
      .sq-loading--card .sq-loading-surface {
        padding: 1.15rem 1.15rem;
        border-radius: 16px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .sq-loading,
      .sq-loading-progress-bar {
        transition: none !important;
      }

      .sq-loading-spinner-outer,
      .sq-loading-spinner-inner,
      .sq-loading-dot,
      .sq-loading-progress-bar.is-indeterminate {
        animation: none !important;
      }

      .sq-loading-progress-bar.is-indeterminate {
        width: 100%;
        opacity: 0.65;
      }
    }
  `;

  document.head.appendChild(style);
}


/* =========================================================
   5. CONTAINER OVERLAY POSITION & ARIA-BUSY HELPERS
========================================================= */

function acquireContainerOverlay(container) {
  if (!hasDOM() || !container || container === document.body) return;

  const currentCount = containerOverlayCounts.get(container) || 0;

  if (currentCount === 0) {
    containerOriginalPosition.set(container, container.style.position || '');
    const computedPos = window.getComputedStyle(container).position;
    if (!computedPos || computedPos === 'static') {
      container.style.position = 'relative';
    }
    container.setAttribute('aria-busy', 'true');
  }

  containerOverlayCounts.set(container, currentCount + 1);
}

function releaseContainerOverlay(container) {
  if (!hasDOM() || !container || container === document.body) return;

  const currentCount = containerOverlayCounts.get(container) || 0;
  const nextCount = Math.max(0, currentCount - 1);

  if (nextCount === 0) {
    containerOverlayCounts.delete(container);
    const prevPos = containerOriginalPosition.get(container);
    if (prevPos !== undefined) {
      container.style.position = prevPos;
      containerOriginalPosition.delete(container);
    }
    container.removeAttribute('aria-busy');
  } else {
    containerOverlayCounts.set(container, nextCount);
  }
}


/* =========================================================
   6. NORMALIZE OPTIONS & HTML BUILDERS
========================================================= */

function normalizeLoadingOptions(rawOptions = {}, previousOptions = null) {
  const input =
    typeof rawOptions === 'string'
      ? { message: rawOptions }
      : (rawOptions && typeof rawOptions === 'object' ? rawOptions : {});

  const base = previousOptions || {};
  const merged = { ...base, ...input };

  const variant = normalizeVariant(merged.variant ?? merged.type ?? 'spinner');
  const size = normalizeSize(merged.size ?? 'md');
  const mode = normalizeMode(merged.mode, merged);
  const progress = normalizeProgress(merged.progress);

  const hasExplicitMessage =
    input.message !== undefined ||
    previousOptions?.message !== undefined;

  const message = hasExplicitMessage
    ? String(merged.message ?? '')
    : DEFAULT_MESSAGES[variant];

  return {
    id: merged.id ? String(merged.id).trim() : null,
    variant,
    size,
    mode,
    card: Boolean(merged.card ?? (mode === 'fullscreen')),
    title: merged.title !== undefined && merged.title !== null
      ? String(merged.title).trim()
      : '',
    message,
    submessage: merged.submessage !== undefined && merged.submessage !== null
      ? String(merged.submessage).trim()
      : '',
    progress,
    showPercentage: merged.showPercentage !== false,
    minHeight: merged.minHeight ? String(merged.minHeight).trim() : '',
    className: merged.className ? String(merged.className).trim() : '',
    target: merged.target ?? merged.container ?? null
  };
}

function buildIndicatorVisualHTML(config) {
  if (config.variant === 'dots') {
    return `
      <span class="sq-loading-dots" aria-hidden="true">
        <span class="sq-loading-dot"></span>
        <span class="sq-loading-dot"></span>
        <span class="sq-loading-dot"></span>
      </span>
    `;
  }

  if (config.variant === 'progress') {
    const isDeterminate = config.progress !== null;
    const widthPercent = isDeterminate ? `${config.progress}%` : '';
    const barClass = isDeterminate
      ? 'sq-loading-progress-bar'
      : 'sq-loading-progress-bar is-indeterminate';

    return `
      <div class="sq-loading-progress-wrap">
        <div
          class="sq-loading-progress-track"
          role="progressbar"
          aria-valuemin="0"
          aria-valuemax="100"
          ${isDeterminate ? `aria-valuenow="${config.progress}"` : ''}
        >
          <div
            class="${barClass}"
            data-sq-loading-bar
            ${isDeterminate ? `style="width: ${widthPercent};"` : ''}
          ></div>
        </div>
        ${
          isDeterminate && config.showPercentage
            ? `<div class="sq-loading-progress-meta">
                <span>Progres</span>
                <span data-sq-loading-percent>${config.progress}%</span>
              </div>`
            : ''
        }
      </div>
    `;
  }

  return `
    <span class="sq-loading-spinner" aria-hidden="true">
      <span class="sq-loading-spinner-outer"></span>
      <span class="sq-loading-spinner-inner"></span>
    </span>
  `;
}

export function createLoadingHTML(rawOptions = {}) {
  const config = normalizeLoadingOptions(rawOptions);
  const classes = [
    'sq-loading',
    `sq-loading--${config.mode}`,
    `sq-loading--${config.size}`,
    `sq-loading--${config.variant}`,
    config.card ? 'sq-loading--card' : '',
    'is-visible',
    config.className
  ].filter(Boolean).join(' ');

  const inlineStyle = config.minHeight && config.mode === 'inline'
    ? ` style="min-height: ${escapeHTML(config.minHeight)};"`
    : '';

  return `
    <div
      class="${escapeHTML(classes)}"
      role="status"
      aria-live="polite"
      aria-busy="true"${inlineStyle}
    >
      <div class="sq-loading-surface">
        ${buildIndicatorVisualHTML(config)}
        ${
          config.title || config.message || config.submessage
            ? `<div class="sq-loading-copy">
                ${config.title ? `<p class="sq-loading-title" data-sq-loading-title>${escapeHTML(config.title)}</p>` : ''}
                ${config.message ? `<p class="sq-loading-message" data-sq-loading-message>${escapeHTML(config.message)}</p>` : ''}
                ${config.submessage ? `<p class="sq-loading-submessage" data-sq-loading-submessage>${escapeHTML(config.submessage)}</p>` : ''}
              </div>`
            : ''
        }
      </div>
    </div>
  `;
}


/* =========================================================
   7. CREATE LOADING COMPONENT INSTANCE
========================================================= */

export function createLoading(initialOptions = {}) {
  let config = normalizeLoadingOptions(initialOptions);
  const instanceUid = ++loadingSequence;
  const entryKey = config.id || `sq-loading-${instanceUid}`;

  let element = null;
  let hostContainer = null;
  let visibleState = false;
  let leavingState = false;
  let removalTimerId = null;
  let refCount = 0;

  function applyClassesAndStyle() {
    if (!element) return;

    const wasVisible = element.classList.contains('is-visible');
    const classes = [
      'sq-loading',
      `sq-loading--${config.mode}`,
      `sq-loading--${config.size}`,
      `sq-loading--${config.variant}`,
      config.card ? 'sq-loading--card' : '',
      wasVisible ? 'is-visible' : '',
      config.className
    ].filter(Boolean).join(' ');

    element.className = classes;
    element.dataset.sqLoadingId = entryKey;
    element.setAttribute('role', 'status');
    element.setAttribute('aria-live', 'polite');
    element.setAttribute('aria-busy', 'true');

    if (config.minHeight && config.mode === 'inline') {
      element.style.minHeight = config.minHeight;
    } else {
      element.style.minHeight = '';
    }
  }

  function renderFullInnerDOM() {
    if (!element) return;

    applyClassesAndStyle();

    element.innerHTML = `
      <div class="sq-loading-surface">
        ${buildIndicatorVisualHTML(config)}
        <div class="sq-loading-copy">
          <p class="sq-loading-title" data-sq-loading-title ${config.title ? '' : 'hidden'}>${escapeHTML(config.title)}</p>
          <p class="sq-loading-message" data-sq-loading-message ${config.message ? '' : 'hidden'}>${escapeHTML(config.message)}</p>
          <p class="sq-loading-submessage" data-sq-loading-submessage ${config.submessage ? '' : 'hidden'}>${escapeHTML(config.submessage)}</p>
        </div>
      </div>
    `;
  }

  function patchDynamicNodes() {
    if (!element) return;

    const titleEl = element.querySelector('[data-sq-loading-title]');
    if (titleEl) {
      titleEl.textContent = config.title;
      titleEl.hidden = !config.title;
    }

    const messageEl = element.querySelector('[data-sq-loading-message]');
    if (messageEl) {
      messageEl.textContent = config.message;
      messageEl.hidden = !config.message;
    }

    const submessageEl = element.querySelector('[data-sq-loading-submessage]');
    if (submessageEl) {
      submessageEl.textContent = config.submessage;
      submessageEl.hidden = !config.submessage;
    }

    if (config.variant === 'progress') {
      const barEl = element.querySelector('[data-sq-loading-bar]');
      const trackEl = element.querySelector('.sq-loading-progress-track');
      const percentEl = element.querySelector('[data-sq-loading-percent]');

      if (barEl && trackEl) {
        if (config.progress !== null) {
          barEl.classList.remove('is-indeterminate');
          barEl.style.width = `${config.progress}%`;
          trackEl.setAttribute('aria-valuenow', String(config.progress));
          if (percentEl) {
            percentEl.textContent = `${config.progress}%`;
          }
        } else {
          barEl.classList.add('is-indeterminate');
          barEl.style.width = '';
          trackEl.removeAttribute('aria-valuenow');
        }
      }
    }
  }

  function resolveMountHost(overrideTarget = null) {
    if (!hasDOM()) return null;

    if (config.mode === 'fullscreen') {
      return document.body;
    }

    return (
      resolveTargetElement(overrideTarget) ||
      resolveTargetElement(config.target) ||
      hostContainer ||
      document.body
    );
  }

  function show(overrideOptions = null) {
    if (!hasDOM()) {
      return instance;
    }

    if (overrideOptions) {
      const prevVariant = config.variant;
      const prevProgressNull = config.progress === null;
      config = normalizeLoadingOptions(overrideOptions, config);
      const nextProgressNull = config.progress === null;

      if (element && (prevVariant !== config.variant || prevProgressNull !== nextProgressNull)) {
        renderFullInnerDOM();
      } else if (element) {
        applyClassesAndStyle();
        patchDynamicNodes();
      }
    }

    if (removalTimerId !== null) {
      window.clearTimeout(removalTimerId);
      removalTimerId = null;
      leavingState = false;
    }

    refCount += 1;

    if (visibleState && element && document.body.contains(element)) {
      element.classList.remove('is-leaving');
      element.classList.add('is-visible');
      return instance;
    }

    ensureLoadingStyles();

    const nextHost = resolveMountHost(
      typeof overrideOptions === 'object' ? overrideOptions?.target : null
    );

    if (!nextHost) {
      return instance;
    }

    hostContainer = nextHost;

    if (!element) {
      element = document.createElement('div');
      renderFullInnerDOM();
    } else {
      applyClassesAndStyle();
    }

    if (config.mode === 'overlay' && hostContainer !== document.body) {
      acquireContainerOverlay(hostContainer);
    }

    if (element.parentNode !== hostContainer) {
      hostContainer.appendChild(element);
    }

    visibleState = true;
    leavingState = false;
    activeLoadings.set(entryKey, internalEntry);

    void element.offsetWidth;
    element.classList.add('is-visible');

    return instance;
  }

  function mount(targetContainer) {
    const resolved = resolveTargetElement(targetContainer);
    if (!resolved) {
      throw new Error('Target container untuk komponen loading tidak ditemukan.');
    }
    config = normalizeLoadingOptions({ target: resolved }, config);
    return show({ target: resolved });
  }

  function finalizeHide() {
    if (removalTimerId !== null) {
      window.clearTimeout(removalTimerId);
      removalTimerId = null;
    }

    if (config.mode === 'overlay' && hostContainer) {
      releaseContainerOverlay(hostContainer);
    }

    if (element && element.parentNode) {
      element.parentNode.removeChild(element);
    }

    activeLoadings.delete(entryKey);
    visibleState = false;
    leavingState = false;
    refCount = 0;
  }

  function hide({ force = false } = {}) {
    if (!visibleState && !leavingState) {
      return;
    }

    if (!force && refCount > 1) {
      refCount -= 1;
      return;
    }

    refCount = 0;

    if (leavingState) {
      return;
    }

    leavingState = true;

    if (element) {
      element.classList.remove('is-visible');
      element.classList.add('is-leaving');
    }

    if (prefersReducedMotion() || !element) {
      finalizeHide();
      return;
    }

    removalTimerId = window.setTimeout(finalizeHide, 180);
  }

  function update(nextOptions = {}) {
    const prevVariant = config.variant;
    const prevMode = config.mode;
    const prevProgressNull = config.progress === null;

    config = normalizeLoadingOptions(nextOptions, config);
    const nextProgressNull = config.progress === null;

    if (!element) {
      return instance;
    }

    if (
      prevVariant !== config.variant ||
      prevMode !== config.mode ||
      prevProgressNull !== nextProgressNull
    ) {
      renderFullInnerDOM();
    } else {
      applyClassesAndStyle();
      patchDynamicNodes();
    }

    return instance;
  }

  function setMessage(message, submessage = undefined) {
    return update({
      message,
      ...(submessage !== undefined ? { submessage } : {})
    });
  }

  function setProgress(progress, message = undefined) {
    return update({
      variant: 'progress',
      progress,
      ...(message !== undefined ? { message } : {})
    });
  }

  function destroy() {
    finalizeHide();
    element = null;
    hostContainer = null;
  }

  const internalEntry = {
    key: entryKey,
    get mode() {
      return config.mode;
    },
    get target() {
      return hostContainer;
    },
    show,
    hide,
    update,
    destroy
  };

  const instance = {
    id: entryKey,
    get html() {
      return createLoadingHTML(config);
    },
    mount,
    show,
    hide,
    update,
    setMessage,
    setProgress,
    destroy,
    isVisible: () => visibleState,
    getElement: () => element
  };

  return instance;
}


/* =========================================================
   8. IMPERATIVE & ASYNC HELPER FUNCTIONS
========================================================= */

export function showLoading(options = {}) {
  const normalized = normalizeLoadingOptions(options);
  const explicitId = normalized.id;

  if (explicitId && activeLoadings.has(explicitId)) {
    const existing = activeLoadings.get(explicitId);
    existing.show(normalized);
    return existing.key;
  }

  // Cegah penumpukan layar penuh ganda bila dipanggil tanpa ID eksplisit
  if (!explicitId && normalized.mode === 'fullscreen') {
    const existingFullscreen = Array.from(activeLoadings.values()).find(
      (entry) => entry.mode === 'fullscreen'
    );
    if (existingFullscreen) {
      existingFullscreen.show(normalized);
      return existingFullscreen.key;
    }
  }

  const instance = createLoading(normalized);
  instance.show();
  return instance.id;
}

export function updateLoading(idOrTarget, nextOptions = {}) {
  if (!idOrTarget) return false;

  const key = typeof idOrTarget === 'string' ? idOrTarget.trim() : null;
  if (key && activeLoadings.has(key)) {
    activeLoadings.get(key).update(nextOptions);
    return true;
  }

  const targetEl = resolveTargetElement(idOrTarget);
  if (targetEl) {
    const matched = Array.from(activeLoadings.values()).find(
      (entry) => entry.target === targetEl
    );
    if (matched) {
      matched.update(nextOptions);
      return true;
    }
  }

  return false;
}

export function hideLoading(idOrTarget = null, options = {}) {
  if (!idOrTarget) {
    const entries = Array.from(activeLoadings.values());
    const lastEntry = entries[entries.length - 1];
    if (lastEntry) {
      lastEntry.hide(options);
      return true;
    }
    return false;
  }

  const key = typeof idOrTarget === 'string' ? idOrTarget.trim() : null;
  if (key && activeLoadings.has(key)) {
    activeLoadings.get(key).hide(options);
    return true;
  }

  const targetEl = resolveTargetElement(idOrTarget);
  if (targetEl) {
    let hiddenAny = false;
    activeLoadings.forEach((entry) => {
      if (entry.target === targetEl) {
        entry.hide(options);
        hiddenAny = true;
      }
    });
    return hiddenAny;
  }

  return false;
}

export function showPageLoading(messageOrOptions = 'Memuat halaman...') {
  const opts = typeof messageOrOptions === 'string'
    ? { message: messageOrOptions }
    : messageOrOptions;

  return showLoading({
    id: 'sq-page-loading',
    size: 'lg',
    ...opts,
    mode: 'fullscreen'
  });
}

export function hidePageLoading(options = {}) {
  return hideLoading('sq-page-loading', options);
}

export function showContainerLoading(target, messageOrOptions = 'Memuat data...') {
  const opts = typeof messageOrOptions === 'string'
    ? { message: messageOrOptions }
    : messageOrOptions;

  return showLoading({
    ...opts,
    target,
    mode: 'overlay'
  });
}

export function hideContainerLoading(target, options = {}) {
  return hideLoading(target, options);
}

export function clearAllLoadings() {
  const entries = Array.from(activeLoadings.values());
  entries.forEach((entry) => {
    entry.destroy();
  });
  activeLoadings.clear();
}

/**
 * Menjalankan tugas asinkron (fungsi atau Promise) sambil menampilkan loading
 * dan menjamin indikator ditutup kembali pada blok finally (sukses, gagal, atau abort).
 */
export async function withLoading(taskOrPromise, options = {}) {
  const { signal, ...loadingOptions } =
    options && typeof options === 'object' && !Array.isArray(options)
      ? options
      : { message: String(options ?? 'Memuat data...') };

  if (signal?.aborted) {
    throw signal.reason || new DOMException('Operasi dibatalkan.', 'AbortError');
  }

  const loadingId = showLoading(loadingOptions);

  const onAbort = () => {
    hideLoading(loadingId, { force: true });
  };

  if (signal && typeof signal.addEventListener === 'function') {
    signal.addEventListener('abort', onAbort, { once: true });
  }

  try {
    const controller = {
      id: loadingId,
      update: (next) => updateLoading(loadingId, next),
      setMessage: (message, submessage) =>
        updateLoading(loadingId, {
          message,
          ...(submessage !== undefined ? { submessage } : {})
        }),
      setProgress: (progress, message) =>
        updateLoading(loadingId, {
          variant: 'progress',
          progress,
          ...(message !== undefined ? { message } : {})
        })
    };

    const result = typeof taskOrPromise === 'function'
      ? await taskOrPromise(controller)
      : await taskOrPromise;

    return result;
  } finally {
    if (signal && typeof signal.removeEventListener === 'function') {
      signal.removeEventListener('abort', onAbort);
    }
    hideLoading(loadingId, { force: true });
  }
}

export function getActiveLoadingCount() {
  return activeLoadings.size;
}


/* =========================================================
   9. EXPORT OBJECT
========================================================= */

export const loading = {
  create: createLoading,
  html: createLoadingHTML,
  show: showLoading,
  update: updateLoading,
  hide: hideLoading,
  showPage: showPageLoading,
  hidePage: hidePageLoading,
  showContainer: showContainerLoading,
  hideContainer: hideContainerLoading,
  withLoading,
  clearAll: clearAllLoadings,
  getActiveCount: getActiveLoadingCount
};

export default loading;