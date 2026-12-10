/* =========================================================
   SCIQUEST 7
   REUSABLE TOAST NOTIFICATION COMPONENT
   File: frontend/src/components/toast.js

   Fitur:
   - Notifikasi success, error, dan warning (serta info opsional)
   - Judul opsional & pesan dinamis ter-sanitasi (anti-XSS)
   - Tombol tutup manual, durasi otomatis terkonfigurasi, & mode persisten
   - Antrean multi-toast rapi dengan batas maksimum & pembaruan ID duplikat
   - Pause timer saat hover/fokus & pembersihan timer bebas memory leak
   - Kompatibel dengan components/modal.js (z-index & event isolation)
========================================================= */


/* =========================================================
   1. CONSTANTS & VARIANT PRESETS
========================================================= */

const STYLE_ELEMENT_ID = 'sq-toast-component-styles';

const TOAST_VARIANTS = Object.freeze({
  success: {
    label: 'Berhasil',
    icon: '✓',
    role: 'status',
    ariaLive: 'polite',
    defaultDuration: 4000
  },
  error: {
    label: 'Kesalahan',
    icon: '✕',
    role: 'alert',
    ariaLive: 'assertive',
    defaultDuration: 5500
  },
  warning: {
    label: 'Peringatan',
    icon: '⚠',
    role: 'status',
    ariaLive: 'polite',
    defaultDuration: 4800
  },
  info: {
    label: 'Informasi',
    icon: '◈',
    role: 'status',
    ariaLive: 'polite',
    defaultDuration: 4000
  }
});

const VALID_POSITIONS = Object.freeze([
  'top-right',
  'top-left',
  'top-center',
  'bottom-right',
  'bottom-left',
  'bottom-center'
]);


/* =========================================================
   2. MODULE STATE
========================================================= */

const globalConfig = {
  position: 'top-right',
  duration: null,
  maxVisible: 5,
  pauseOnHover: true,
  showProgress: true
};

const activeToasts = new Map();
const regionContainers = new Map();
let toastSequence = 0;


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
  const key = String(variant ?? 'success').trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(TOAST_VARIANTS, key)
    ? key
    : 'success';
}

function normalizePosition(position) {
  const key = String(position ?? globalConfig.position ?? 'top-right')
    .trim()
    .toLowerCase();

  return VALID_POSITIONS.includes(key)
    ? key
    : 'top-right';
}

function formatToastMessageHTML(message) {
  const raw = String(message ?? '').trim();
  if (!raw) return '';

  return raw
    .split('\n')
    .map((line) => escapeHTML(line))
    .join('<br />');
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

function ensureToastStyles() {
  if (!hasDOM()) return;
  if (document.getElementById(STYLE_ELEMENT_ID)) return;

  const style = document.createElement('style');
  style.id = STYLE_ELEMENT_ID;
  style.textContent = `
    .sq-toast-region {
      position: fixed;
      z-index: 1400;
      display: flex;
      flex-direction: column;
      gap: 0.7rem;
      width: min(400px, calc(100vw - 2rem));
      pointer-events: none;
    }

    .sq-toast-region--top-right {
      top: 1.15rem;
      right: 1.15rem;
      align-items: flex-end;
    }

    .sq-toast-region--top-left {
      top: 1.15rem;
      left: 1.15rem;
      align-items: flex-start;
    }

    .sq-toast-region--top-center {
      top: 1.15rem;
      left: 50%;
      transform: translateX(-50%);
      align-items: center;
    }

    .sq-toast-region--bottom-right {
      bottom: 1.15rem;
      right: 1.15rem;
      flex-direction: column-reverse;
      align-items: flex-end;
    }

    .sq-toast-region--bottom-left {
      bottom: 1.15rem;
      left: 1.15rem;
      flex-direction: column-reverse;
      align-items: flex-start;
    }

    .sq-toast-region--bottom-center {
      bottom: 1.15rem;
      left: 50%;
      transform: translateX(-50%);
      flex-direction: column-reverse;
      align-items: center;
    }

    .sq-toast {
      position: relative;
      width: 100%;
      pointer-events: auto;
      display: grid;
      grid-template-columns: auto 1fr auto;
      align-items: flex-start;
      gap: 0.8rem;
      padding: 0.92rem 1rem 0.98rem;
      border-radius: 16px;
      border: 1px solid rgba(31, 41, 55, 0.13);
      border-left-width: 4px;
      background: #faf8f5;
      color: #1f2937;
      box-shadow:
        0 16px 36px rgba(17, 24, 39, 0.15),
        0 3px 10px rgba(17, 24, 39, 0.06);
      overflow: hidden;
      opacity: 0;
      transform: translateY(-10px) scale(0.97);
      transition:
        opacity 220ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .sq-toast-region--bottom-right .sq-toast,
    .sq-toast-region--bottom-left .sq-toast,
    .sq-toast-region--bottom-center .sq-toast {
      transform: translateY(10px) scale(0.97);
    }

    .sq-toast.is-visible {
      opacity: 1;
      transform: translateY(0) scale(1);
    }

    .sq-toast.is-leaving {
      opacity: 0;
      transform: translateY(-8px) scale(0.96);
      pointer-events: none;
    }

    .sq-toast-region--bottom-right .sq-toast.is-leaving,
    .sq-toast-region--bottom-left .sq-toast.is-leaving,
    .sq-toast-region--bottom-center .sq-toast.is-leaving {
      transform: translateY(8px) scale(0.96);
    }

    .sq-toast--success {
      border-left-color: #2d5a4c;
      background: linear-gradient(
        135deg,
        rgba(45, 90, 76, 0.06) 0%,
        #faf8f5 38%
      );
    }

    .sq-toast--error {
      border-left-color: #a64429;
      background: linear-gradient(
        135deg,
        rgba(201, 122, 99, 0.1) 0%,
        #faf8f5 38%
      );
    }

    .sq-toast--warning {
      border-left-color: #b45309;
      background: linear-gradient(
        135deg,
        rgba(217, 119, 6, 0.09) 0%,
        #faf8f5 38%
      );
    }

    .sq-toast--info {
      border-left-color: #2d5a4c;
      background: linear-gradient(
        135deg,
        rgba(183, 156, 107, 0.12) 0%,
        #faf8f5 38%
      );
    }

    .sq-toast-icon {
      flex-shrink: 0;
      width: 1.95rem;
      height: 1.95rem;
      border-radius: 10px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.92rem;
      font-weight: 700;
      margin-top: 0.05rem;
      border: 1px solid transparent;
    }

    .sq-toast--success .sq-toast-icon {
      background: rgba(45, 90, 76, 0.12);
      color: #2d5a4c;
      border-color: rgba(45, 90, 76, 0.24);
    }

    .sq-toast--error .sq-toast-icon {
      background: rgba(201, 122, 99, 0.16);
      color: #a64429;
      border-color: rgba(201, 122, 99, 0.34);
    }

    .sq-toast--warning .sq-toast-icon {
      background: rgba(217, 119, 6, 0.13);
      color: #b45309;
      border-color: rgba(217, 119, 6, 0.28);
    }

    .sq-toast--info .sq-toast-icon {
      background: rgba(183, 156, 107, 0.18);
      color: #7c6233;
      border-color: rgba(183, 156, 107, 0.36);
    }

    .sq-toast-content {
      min-width: 0;
      font-family: 'DM Sans', system-ui, -apple-system, sans-serif;
    }

    .sq-toast-title {
      margin: 0 0 0.2rem;
      font-size: 0.92rem;
      font-weight: 700;
      line-height: 1.32;
      color: #182226;
      word-break: break-word;
    }

    .sq-toast-message {
      margin: 0;
      font-size: 0.88rem;
      line-height: 1.5;
      color: #374151;
      word-break: break-word;
    }

    .sq-toast-close {
      flex-shrink: 0;
      width: 1.75rem;
      height: 1.75rem;
      border-radius: 8px;
      border: 1px solid transparent;
      background: transparent;
      color: #5b6770;
      font-size: 1.05rem;
      line-height: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease;
    }

    .sq-toast-close:hover {
      background: rgba(31, 41, 55, 0.07);
      color: #111827;
      border-color: rgba(31, 41, 55, 0.14);
    }

    .sq-toast-close:focus-visible {
      outline: 2px solid #2d5a4c;
      outline-offset: 2px;
    }

    .sq-toast-progress {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 3px;
      transform-origin: left center;
      opacity: 0.72;
    }

    .sq-toast--success .sq-toast-progress {
      background: #2d5a4c;
    }

    .sq-toast--error .sq-toast-progress {
      background: #a64429;
    }

    .sq-toast--warning .sq-toast-progress {
      background: #b45309;
    }

    .sq-toast--info .sq-toast-progress {
      background: #7c6233;
    }

    @media (max-width: 540px) {
      .sq-toast-region {
        width: auto;
        left: 0.75rem;
        right: 0.75rem;
        transform: none;
        align-items: stretch;
      }

      .sq-toast-region--top-right,
      .sq-toast-region--top-left,
      .sq-toast-region--top-center {
        top: 0.75rem;
      }

      .sq-toast-region--bottom-right,
      .sq-toast-region--bottom-left,
      .sq-toast-region--bottom-center {
        bottom: 0.75rem;
      }

      .sq-toast {
        padding: 0.85rem 0.9rem 0.9rem;
        border-radius: 14px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .sq-toast,
      .sq-toast-close {
        transition: none !important;
      }
    }
  `;

  document.head.appendChild(style);
}


/* =========================================================
   5. REGION CONTAINER MANAGEMENT
========================================================= */

function getOrCreateRegion(position) {
  if (!hasDOM()) return null;

  ensureToastStyles();

  const normalizedPos = normalizePosition(position);
  let region = regionContainers.get(normalizedPos);

  if (region && document.body.contains(region)) {
    return region;
  }

  region = document.createElement('section');
  region.className = `sq-toast-region sq-toast-region--${normalizedPos}`;
  region.dataset.sqToastPosition = normalizedPos;
  region.setAttribute('aria-label', 'Notifikasi sistem');

  document.body.appendChild(region);
  regionContainers.set(normalizedPos, region);

  return region;
}

function cleanupEmptyRegion(position) {
  const region = regionContainers.get(position);
  if (!region) return;

  if (region.children.length === 0) {
    if (region.parentNode) {
      region.parentNode.removeChild(region);
    }
    regionContainers.delete(position);
  }
}


/* =========================================================
   6. TIMER & LIFECYCLE HELPERS
========================================================= */

function clearEntryTimers(entry) {
  if (!entry) return;

  if (entry.timerId !== null) {
    window.clearTimeout(entry.timerId);
    entry.timerId = null;
  }

  if (entry.removalTimerId !== null) {
    window.clearTimeout(entry.removalTimerId);
    entry.removalTimerId = null;
  }
}

function startEntryTimer(entry) {
  if (!entry || entry.isClosing || !entry.autoDismiss || entry.remainingMs <= 0) {
    return;
  }

  if (entry.timerId !== null) {
    window.clearTimeout(entry.timerId);
    entry.timerId = null;
  }

  entry.startedAt = Date.now();
  entry.isPaused = false;

  if (entry.progressEl && !prefersReducedMotion()) {
    entry.progressEl.style.transition = `transform ${entry.remainingMs}ms linear`;
    void entry.progressEl.offsetWidth;
    entry.progressEl.style.transform = 'scaleX(0)';
  }

  entry.timerId = window.setTimeout(() => {
    entry.timerId = null;
    dismissToast(entry.id, { reason: 'timeout' });
  }, entry.remainingMs);
}

function pauseEntryTimer(entry) {
  if (
    !entry ||
    entry.isClosing ||
    entry.isPaused ||
    !entry.autoDismiss ||
    entry.timerId === null
  ) {
    return;
  }

  window.clearTimeout(entry.timerId);
  entry.timerId = null;

  const elapsed = Date.now() - entry.startedAt;
  entry.remainingMs = Math.max(0, entry.remainingMs - elapsed);
  entry.isPaused = true;

  if (entry.progressEl && entry.totalDurationMs > 0) {
    const ratio = Math.max(
      0,
      Math.min(1, entry.remainingMs / entry.totalDurationMs)
    );
    entry.progressEl.style.transition = 'none';
    entry.progressEl.style.transform = `scaleX(${ratio})`;
  }
}

function resumeEntryTimer(entry) {
  if (!entry || entry.isClosing || !entry.isPaused || !entry.autoDismiss) {
    return;
  }

  if (entry.remainingMs <= 0) {
    dismissToast(entry.id, { reason: 'timeout' });
    return;
  }

  startEntryTimer(entry);
}


/* =========================================================
   7. NORMALIZE TOAST ARGUMENTS
========================================================= */

function parseToastInput(messageOrOptions, secondArg = {}, forcedVariant = null) {
  let raw = {};

  if (typeof messageOrOptions === 'string' || typeof messageOrOptions === 'number') {
    raw.message = String(messageOrOptions);

    if (typeof secondArg === 'string') {
      raw.title = secondArg;
    } else if (secondArg && typeof secondArg === 'object' && !Array.isArray(secondArg)) {
      raw = { ...secondArg, message: raw.message };
    }
  } else if (
    messageOrOptions &&
    typeof messageOrOptions === 'object' &&
    !Array.isArray(messageOrOptions)
  ) {
    raw = {
      ...messageOrOptions,
      ...(secondArg && typeof secondArg === 'object' && !Array.isArray(secondArg)
        ? secondArg
        : {})
    };
  }

  const variant = normalizeVariant(
    forcedVariant ?? raw.variant ?? raw.type ?? 'success'
  );
  const preset = TOAST_VARIANTS[variant];

  const title =
    raw.title !== undefined && raw.title !== null && String(raw.title).trim() !== ''
      ? String(raw.title).trim()
      : '';

  const message =
    raw.message !== undefined && raw.message !== null
      ? String(raw.message).trim()
      : raw.description !== undefined && raw.description !== null
        ? String(raw.description).trim()
        : '';

  let durationMs = globalConfig.duration !== null
    ? Number(globalConfig.duration)
    : preset.defaultDuration;

  if (
    raw.persistent === true ||
    raw.autoClose === false ||
    raw.duration === false ||
    raw.duration === 0
  ) {
    durationMs = 0;
  } else if (raw.duration !== undefined && raw.duration !== null) {
    const parsedDuration = Number(raw.duration);
    durationMs = Number.isFinite(parsedDuration) && parsedDuration > 0
      ? parsedDuration
      : 0;
  }

  const id =
    raw.id !== undefined && raw.id !== null && String(raw.id).trim() !== ''
      ? String(raw.id).trim()
      : `sq-toast-${++toastSequence}`;

  return {
    id,
    variant,
    preset,
    title,
    message,
    position: normalizePosition(raw.position),
    durationMs,
    autoDismiss: durationMs > 0,
    dismissible: raw.dismissible !== false,
    pauseOnHover:
      typeof raw.pauseOnHover === 'boolean'
        ? raw.pauseOnHover
        : globalConfig.pauseOnHover,
    showProgress:
      typeof raw.showProgress === 'boolean'
        ? raw.showProgress
        : globalConfig.showProgress,
    onClose: typeof raw.onClose === 'function' ? raw.onClose : null
  };
}


/* =========================================================
   8. RENDER & UPDATE TOAST ELEMENT
========================================================= */

function renderToastElementContent(element, config) {
  const safeMessageHTML = formatToastMessageHTML(
    config.message || config.preset.label
  );

  element.className = `sq-toast sq-toast--${config.variant}`;
  element.setAttribute('role', config.preset.role);
  element.setAttribute('aria-live', config.preset.ariaLive);
  element.setAttribute('aria-atomic', 'true');
  element.dataset.sqToastId = config.id;

  element.innerHTML = `
    <span class="sq-toast-icon" aria-hidden="true">
      ${escapeHTML(config.preset.icon)}
    </span>

    <div class="sq-toast-content">
      ${config.title ? `<p class="sq-toast-title">${escapeHTML(config.title)}</p>` : ''}
      <p class="sq-toast-message">${safeMessageHTML}</p>
    </div>

    ${
      config.dismissible
        ? `<button
            type="button"
            class="sq-toast-close"
            data-sq-toast-close
            aria-label="Tutup notifikasi"
          >&times;</button>`
        : '<span aria-hidden="true"></span>'
    }

    ${
      config.autoDismiss && config.showProgress
        ? '<span class="sq-toast-progress" data-sq-toast-progress aria-hidden="true"></span>'
        : ''
    }
  `;
}

function enforceMaxVisibleLimit(position) {
  const maxVisible = Math.max(1, Number(globalConfig.maxVisible) || 5);

  const sameRegionEntries = Array.from(activeToasts.values()).filter(
    (entry) => entry.position === position && !entry.isClosing
  );

  while (sameRegionEntries.length >= maxVisible) {
    const oldest = sameRegionEntries.shift();
    if (oldest) {
      dismissToast(oldest.id, { reason: 'overflow' });
    }
  }
}


/* =========================================================
   9. PUBLIC API FUNCTIONS
========================================================= */

export function configureToast(options = {}) {
  if (!options || typeof options !== 'object' || Array.isArray(options)) {
    return { ...globalConfig };
  }

  if (options.position !== undefined) {
    globalConfig.position = normalizePosition(options.position);
  }

  if (options.duration !== undefined) {
    if (options.duration === null) {
      globalConfig.duration = null;
    } else if (options.duration === false || options.duration === 0) {
      globalConfig.duration = 0;
    } else {
      const parsed = Number(options.duration);
      if (Number.isFinite(parsed) && parsed >= 0) {
        globalConfig.duration = parsed;
      }
    }
  }

  if (options.maxVisible !== undefined) {
    const parsedMax = Number(options.maxVisible);
    if (Number.isInteger(parsedMax) && parsedMax >= 1 && parsedMax <= 15) {
      globalConfig.maxVisible = parsedMax;
    }
  }

  if (typeof options.pauseOnHover === 'boolean') {
    globalConfig.pauseOnHover = options.pauseOnHover;
  }

  if (typeof options.showProgress === 'boolean') {
    globalConfig.showProgress = options.showProgress;
  }

  return { ...globalConfig };
}

export function showToast(messageOrOptions, overrideOptions = {}) {
  const config = parseToastInput(messageOrOptions, overrideOptions);

  if (!hasDOM()) {
    return config.id;
  }

  // Jika toast dengan ID yang sama masih aktif, perbarui konten & reset timernya
  const existingEntry = activeToasts.get(config.id);
  if (existingEntry && !existingEntry.isClosing && document.body.contains(existingEntry.element)) {
    clearEntryTimers(existingEntry);
    existingEntry.config = config;
    existingEntry.totalDurationMs = config.durationMs;
    existingEntry.remainingMs = config.durationMs;
    existingEntry.autoDismiss = config.autoDismiss;
    existingEntry.isPaused = false;

    renderToastElementContent(existingEntry.element, config);
    existingEntry.progressEl = existingEntry.element.querySelector('[data-sq-toast-progress]');
    bindToastElementEvents(existingEntry);

    existingEntry.element.classList.add('is-visible');
    startEntryTimer(existingEntry);
    return config.id;
  }

  enforceMaxVisibleLimit(config.position);

  const region = getOrCreateRegion(config.position);
  if (!region) {
    return config.id;
  }

  const element = document.createElement('div');
  renderToastElementContent(element, config);

  const entry = {
    id: config.id,
    position: config.position,
    config,
    element,
    progressEl: element.querySelector('[data-sq-toast-progress]'),
    totalDurationMs: config.durationMs,
    remainingMs: config.durationMs,
    autoDismiss: config.autoDismiss,
    startedAt: 0,
    timerId: null,
    removalTimerId: null,
    isPaused: false,
    isClosing: false
  };

  bindToastElementEvents(entry);
  activeToasts.set(config.id, entry);
  region.appendChild(element);

  void element.offsetWidth;
  element.classList.add('is-visible');

  startEntryTimer(entry);

  return config.id;
}

function bindToastElementEvents(entry) {
  const { element, config } = entry;

  const closeBtn = element.querySelector('[data-sq-toast-close]');
  if (closeBtn) {
    closeBtn.onclick = (event) => {
      event.preventDefault();
      event.stopPropagation();
      dismissToast(entry.id, { reason: 'manual' });
    };
  }

  element.onmouseenter = config.pauseOnHover
    ? () => pauseEntryTimer(entry)
    : null;

  element.onmouseleave = config.pauseOnHover
    ? () => resumeEntryTimer(entry)
    : null;

  element.onfocusin = config.pauseOnHover
    ? () => pauseEntryTimer(entry)
    : null;

  element.onfocusout = config.pauseOnHover
    ? (event) => {
        if (!element.contains(event.relatedTarget)) {
          resumeEntryTimer(entry);
        }
      }
    : null;
}

export function dismissToast(id, meta = {}) {
  const key = String(id ?? '').trim();
  if (!key) return false;

  const entry = activeToasts.get(key);
  if (!entry || entry.isClosing) {
    return false;
  }

  entry.isClosing = true;
  clearEntryTimers(entry);

  const reason = typeof meta === 'string' ? meta : (meta.reason || 'manual');

  const finalizeRemoval = () => {
    clearEntryTimers(entry);
    activeToasts.delete(key);

    if (entry.element && entry.element.parentNode) {
      entry.element.parentNode.removeChild(entry.element);
    }

    cleanupEmptyRegion(entry.position);

    if (entry.config.onClose) {
      entry.config.onClose({ id: key, reason });
    }
  };

  if (prefersReducedMotion() || !entry.element) {
    finalizeRemoval();
    return true;
  }

  entry.element.classList.remove('is-visible');
  entry.element.classList.add('is-leaving');

  entry.removalTimerId = window.setTimeout(finalizeRemoval, 220);
  return true;
}

export const closeToast = dismissToast;

export function clearToasts(reason = 'clear-all') {
  const ids = Array.from(activeToasts.keys());
  ids.forEach((id) => {
    dismissToast(id, { reason });
  });
}

export const closeAllToasts = clearToasts;

export function toastSuccess(messageOrOptions, titleOrOptions = {}) {
  return showToast(
    typeof messageOrOptions === 'object' && messageOrOptions !== null
      ? { ...messageOrOptions, variant: 'success' }
      : messageOrOptions,
    typeof titleOrOptions === 'string'
      ? { title: titleOrOptions, variant: 'success' }
      : { ...titleOrOptions, variant: 'success' }
  );
}

export function toastError(messageOrOptions, titleOrOptions = {}) {
  return showToast(
    typeof messageOrOptions === 'object' && messageOrOptions !== null
      ? { ...messageOrOptions, variant: 'error' }
      : messageOrOptions,
    typeof titleOrOptions === 'string'
      ? { title: titleOrOptions, variant: 'error' }
      : { ...titleOrOptions, variant: 'error' }
  );
}

export function toastWarning(messageOrOptions, titleOrOptions = {}) {
  return showToast(
    typeof messageOrOptions === 'object' && messageOrOptions !== null
      ? { ...messageOrOptions, variant: 'warning' }
      : messageOrOptions,
    typeof titleOrOptions === 'string'
      ? { title: titleOrOptions, variant: 'warning' }
      : { ...titleOrOptions, variant: 'warning' }
  );
}

export function toastInfo(messageOrOptions, titleOrOptions = {}) {
  return showToast(
    typeof messageOrOptions === 'object' && messageOrOptions !== null
      ? { ...messageOrOptions, variant: 'info' }
      : messageOrOptions,
    typeof titleOrOptions === 'string'
      ? { title: titleOrOptions, variant: 'info' }
      : { ...titleOrOptions, variant: 'info' }
  );
}

export function getActiveToastCount() {
  return activeToasts.size;
}


/* =========================================================
   10. EXPORT OBJECT
========================================================= */

export const toast = {
  show: showToast,
  success: toastSuccess,
  error: toastError,
  warning: toastWarning,
  info: toastInfo,
  dismiss: dismissToast,
  close: closeToast,
  clear: clearToasts,
  closeAll: closeAllToasts,
  configure: configureToast,
  getActiveCount: getActiveToastCount
};

export default toast;