/* =========================================================
   SCIQUEST 7
   REUSABLE MODAL COMPONENT
   File: frontend/src/components/modal.js

   Fitur:
   - Dialog informasi, konfirmasi, peringatan, sukses, dan error
   - Lifecycle API (createModal) & Promise/Imperative API (openModal, confirmModal, dll.)
   - Focus trap, navigasi keyboard (Escape, Tab), atribut ARIA, & scroll lock
   - Manajemen multi-modal stack & pencegahan duplikasi dialog
   - Penanganan konten panjang & dukungan async callback
========================================================= */


/* =========================================================
   1. CONSTANTS & VARIANT CONFIGURATION
========================================================= */

const STYLE_ELEMENT_ID = 'sq-modal-component-styles';

const MODAL_VARIANTS = Object.freeze({
  info: {
    eyebrow: 'INFORMASI',
    icon: '◈',
    role: 'dialog',
    defaultConfirmText: 'Mengerti',
    defaultCancelText: 'Tutup',
    showConfirmByDefault: true,
    showCancelByDefault: false
  },
  confirm: {
    eyebrow: 'KONFIRMASI',
    icon: '✦',
    role: 'dialog',
    defaultConfirmText: 'Ya, Lanjutkan',
    defaultCancelText: 'Batal',
    showConfirmByDefault: true,
    showCancelByDefault: true
  },
  warning: {
    eyebrow: 'PERINGATAN',
    icon: '⚠',
    role: 'alertdialog',
    defaultConfirmText: 'Tetap Lanjutkan',
    defaultCancelText: 'Kembali',
    showConfirmByDefault: true,
    showCancelByDefault: true
  },
  success: {
    eyebrow: 'BERHASIL',
    icon: '✓',
    role: 'dialog',
    defaultConfirmText: 'Selesai',
    defaultCancelText: 'Tutup',
    showConfirmByDefault: true,
    showCancelByDefault: false
  },
  error: {
    eyebrow: 'TERJADI KESALAHAN',
    icon: '✕',
    role: 'alertdialog',
    defaultConfirmText: 'Tutup',
    defaultCancelText: 'Batal',
    showConfirmByDefault: true,
    showCancelByDefault: false
  }
});

const VALID_SIZES = Object.freeze(['sm', 'md', 'lg']);

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(', ');


/* =========================================================
   2. MODULE STATE (STACK & SCROLL LOCK)
========================================================= */

const activeModalStack = [];
let modalSequence = 0;
let previousBodyOverflow = '';
let previousBodyPaddingRight = '';
let isScrollLocked = false;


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
  const key = String(variant ?? 'info').trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(MODAL_VARIANTS, key)
    ? key
    : 'info';
}

function normalizeSize(size) {
  const key = String(size ?? 'md').trim().toLowerCase();
  return VALID_SIZES.includes(key) ? key : 'md';
}

function formatMessageHTML(message) {
  const raw = String(message ?? '').trim();
  if (!raw) return '';

  return raw
    .split(/\n{2,}/)
    .map((paragraph) => {
      const lines = paragraph
        .split('\n')
        .map((line) => escapeHTML(line))
        .join('<br />');
      return `<p class="sq-modal-paragraph">${lines}</p>`;
    })
    .join('');
}

function isElementVisible(element) {
  if (!element || typeof element.getClientRects !== 'function') {
    return false;
  }
  return element.offsetParent !== null || element.getClientRects().length > 0;
}

function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (el) => isElementVisible(el) && el.getAttribute('aria-hidden') !== 'true'
  );
}


/* =========================================================
   4. SCROLL LOCK MANAGEMENT
========================================================= */

function lockBackgroundScroll() {
  if (!hasDOM() || isScrollLocked) return;

  const scrollbarWidth =
    window.innerWidth - document.documentElement.clientWidth;

  previousBodyOverflow = document.body.style.overflow;
  previousBodyPaddingRight = document.body.style.paddingRight;

  document.body.style.overflow = 'hidden';

  if (scrollbarWidth > 0) {
    const computedPaddingRight =
      parseFloat(window.getComputedStyle(document.body).paddingRight) || 0;
    document.body.style.paddingRight = `${computedPaddingRight + scrollbarWidth}px`;
  }

  document.body.classList.add('sq-modal-open');
  isScrollLocked = true;
}

function unlockBackgroundScroll() {
  if (!hasDOM() || !isScrollLocked || activeModalStack.length > 0) return;

  document.body.style.overflow = previousBodyOverflow;
  document.body.style.paddingRight = previousBodyPaddingRight;
  document.body.classList.remove('sq-modal-open');
  isScrollLocked = false;
}


/* =========================================================
   5. STYLESHEET INJECTION (SCIQUEST 7 DESIGN TOKENS)
========================================================= */

function ensureModalStyles() {
  if (!hasDOM()) return;
  if (document.getElementById(STYLE_ELEMENT_ID)) return;

  const style = document.createElement('style');
  style.id = STYLE_ELEMENT_ID;
  style.textContent = `
    .sq-modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1200;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.25rem;
      background: rgba(20, 29, 26, 0.56);
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
      opacity: 0;
      visibility: hidden;
      transition:
        opacity 220ms cubic-bezier(0.22, 1, 0.36, 1),
        visibility 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .sq-modal-backdrop.is-open {
      opacity: 1;
      visibility: visible;
    }

    .sq-modal-dialog {
      position: relative;
      width: 100%;
      max-width: 480px;
      max-height: calc(100vh - 2.5rem);
      display: flex;
      flex-direction: column;
      border-radius: 20px;
      border: 1px solid rgba(31, 41, 55, 0.14);
      background: #faf8f5;
      color: #1f2937;
      box-shadow:
        0 24px 60px rgba(17, 24, 39, 0.22),
        0 4px 16px rgba(17, 24, 39, 0.08);
      overflow: hidden;
      outline: none;
      transform: translateY(14px) scale(0.97);
      opacity: 0;
      transition:
        transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .sq-modal-backdrop.is-open .sq-modal-dialog {
      transform: translateY(0) scale(1);
      opacity: 1;
    }

    .sq-modal-dialog--sm {
      max-width: 400px;
    }

    .sq-modal-dialog--md {
      max-width: 480px;
    }

    .sq-modal-dialog--lg {
      max-width: 640px;
    }

    .sq-modal-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;
      padding: 1.35rem 1.5rem 0.95rem;
      border-bottom: 1px solid rgba(31, 41, 55, 0.08);
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.78) 0%,
        rgba(250, 248, 245, 0.35) 100%
      );
    }

    .sq-modal-header-main {
      display: flex;
      align-items: flex-start;
      gap: 0.85rem;
      min-width: 0;
    }

    .sq-modal-badge-icon {
      flex-shrink: 0;
      width: 2.35rem;
      height: 2.35rem;
      border-radius: 12px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 1.05rem;
      font-weight: 700;
      border: 1px solid transparent;
    }

    .sq-modal-dialog--info .sq-modal-badge-icon {
      background: rgba(45, 90, 76, 0.1);
      color: #2d5a4c;
      border-color: rgba(45, 90, 76, 0.22);
    }

    .sq-modal-dialog--confirm .sq-modal-badge-icon {
      background: rgba(183, 156, 107, 0.16);
      color: #7c6233;
      border-color: rgba(183, 156, 107, 0.35);
    }

    .sq-modal-dialog--warning .sq-modal-badge-icon {
      background: rgba(217, 119, 6, 0.12);
      color: #b45309;
      border-color: rgba(217, 119, 6, 0.28);
    }

    .sq-modal-dialog--success .sq-modal-badge-icon {
      background: rgba(22, 163, 74, 0.12);
      color: #15803d;
      border-color: rgba(22, 163, 74, 0.26);
    }

    .sq-modal-dialog--error .sq-modal-badge-icon {
      background: rgba(201, 122, 99, 0.16);
      color: #a64429;
      border-color: rgba(201, 122, 99, 0.34);
    }

    .sq-modal-heading-group {
      min-width: 0;
    }

    .sq-modal-eyebrow {
      display: block;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #5b6770;
      margin-bottom: 0.22rem;
    }

    .sq-modal-title {
      margin: 0;
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.28rem;
      font-weight: 700;
      line-height: 1.3;
      color: #182226;
      word-break: break-word;
    }

    .sq-modal-close {
      flex-shrink: 0;
      width: 2rem;
      height: 2rem;
      border-radius: 10px;
      border: 1px solid rgba(31, 41, 55, 0.12);
      background: rgba(255, 255, 255, 0.85);
      color: #4b5563;
      font-size: 1.15rem;
      line-height: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background-color 160ms ease, color 160ms ease, border-color 160ms ease;
    }

    .sq-modal-close:hover:not(:disabled) {
      background: #ffffff;
      color: #111827;
      border-color: rgba(31, 41, 55, 0.28);
    }

    .sq-modal-close:focus-visible,
    .sq-modal-btn:focus-visible {
      outline: 2px solid #2d5a4c;
      outline-offset: 2px;
    }

    .sq-modal-body {
      padding: 1.15rem 1.5rem;
      overflow-y: auto;
      overscroll-behavior: contain;
      font-family: 'DM Sans', system-ui, -apple-system, sans-serif;
      font-size: 0.96rem;
      line-height: 1.62;
      color: #374151;
    }

    .sq-modal-paragraph {
      margin: 0;
    }

    .sq-modal-paragraph + .sq-modal-paragraph {
      margin-top: 0.75rem;
    }

    .sq-modal-custom-content {
      margin-top: 0.75rem;
    }

    .sq-modal-custom-content:first-child {
      margin-top: 0;
    }

    .sq-modal-footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: flex-end;
      gap: 0.65rem;
      padding: 0.95rem 1.5rem 1.3rem;
      border-top: 1px solid rgba(31, 41, 55, 0.08);
      background: rgba(255, 255, 255, 0.55);
    }

    .sq-modal-btn {
      appearance: none;
      border-radius: 12px;
      padding: 0.62rem 1.15rem;
      font-family: 'DM Sans', system-ui, -apple-system, sans-serif;
      font-size: 0.9rem;
      font-weight: 600;
      line-height: 1.2;
      cursor: pointer;
      border: 1px solid transparent;
      transition:
        background-color 160ms ease,
        border-color 160ms ease,
        transform 120ms ease,
        opacity 160ms ease;
    }

    .sq-modal-btn:active:not(:disabled) {
      transform: translateY(1px);
    }

    .sq-modal-btn:disabled {
      opacity: 0.62;
      cursor: not-allowed;
    }

    .sq-modal-btn--secondary {
      background: #ffffff;
      color: #374151;
      border-color: rgba(31, 41, 55, 0.18);
    }

    .sq-modal-btn--secondary:hover:not(:disabled) {
      background: #f3f4f6;
      border-color: rgba(31, 41, 55, 0.3);
    }

    .sq-modal-btn--primary {
      background: #2d5a4c;
      color: #ffffff;
      border-color: #2d5a4c;
    }

    .sq-modal-btn--primary:hover:not(:disabled) {
      background: #23473c;
      border-color: #23473c;
    }

    .sq-modal-dialog--warning .sq-modal-btn--primary {
      background: #b45309;
      border-color: #b45309;
    }

    .sq-modal-dialog--warning .sq-modal-btn--primary:hover:not(:disabled) {
      background: #92400e;
      border-color: #92400e;
    }

    .sq-modal-dialog--error .sq-modal-btn--primary {
      background: #a64429;
      border-color: #a64429;
    }

    .sq-modal-dialog--error .sq-modal-btn--primary:hover:not(:disabled) {
      background: #88351e;
      border-color: #88351e;
    }

    @media (max-width: 540px) {
      .sq-modal-backdrop {
        padding: 0.75rem;
        align-items: flex-end;
      }

      .sq-modal-dialog {
        max-height: calc(100vh - 1.5rem);
        border-radius: 18px;
      }

      .sq-modal-header {
        padding: 1.15rem 1.15rem 0.85rem;
      }

      .sq-modal-body {
        padding: 1rem 1.15rem;
      }

      .sq-modal-footer {
        padding: 0.85rem 1.15rem 1.1rem;
        flex-direction: column-reverse;
        align-items: stretch;
      }

      .sq-modal-btn {
        width: 100%;
        justify-content: center;
        text-align: center;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .sq-modal-backdrop,
      .sq-modal-dialog,
      .sq-modal-btn,
      .sq-modal-close {
        transition: none !important;
      }
    }
  `;

  document.head.appendChild(style);
}


/* =========================================================
   6. GLOBAL KEYBOARD HANDLER (ESCAPE & FOCUS TRAP)
========================================================= */

function handleGlobalKeydown(event) {
  if (activeModalStack.length === 0) return;

  const topModal = activeModalStack[activeModalStack.length - 1];
  if (!topModal) return;

  if (event.key === 'Escape') {
    if (topModal.canCloseOnEscape()) {
      event.preventDefault();
      event.stopPropagation();
      topModal.close({ reason: 'escape', confirmed: false });
    }
    return;
  }

  if (event.key === 'Tab') {
    const dialogEl = topModal.getDialogElement();
    if (!dialogEl) return;

    const focusables = getFocusableElements(dialogEl);

    if (focusables.length === 0) {
      event.preventDefault();
      dialogEl.focus();
      return;
    }

    const firstEl = focusables[0];
    const lastEl = focusables[focusables.length - 1];
    const activeEl = document.activeElement;

    if (!dialogEl.contains(activeEl)) {
      event.preventDefault();
      firstEl.focus();
      return;
    }

    if (event.shiftKey && activeEl === firstEl) {
      event.preventDefault();
      lastEl.focus();
    } else if (!event.shiftKey && activeEl === lastEl) {
      event.preventDefault();
      firstEl.focus();
    }
  }
}

let isKeydownBound = false;

function ensureGlobalKeydownListener() {
  if (!hasDOM() || isKeydownBound) return;
  document.addEventListener('keydown', handleGlobalKeydown, true);
  isKeydownBound = true;
}

function cleanupGlobalKeydownListener() {
  if (!hasDOM() || !isKeydownBound || activeModalStack.length > 0) return;
  document.removeEventListener('keydown', handleGlobalKeydown, true);
  isKeydownBound = false;
}


/* =========================================================
   7. NORMALIZE MODAL OPTIONS
========================================================= */

function normalizeModalOptions(rawOptions = {}, previousOptions = null) {
  const base = previousOptions || {};
  const merged = {
    ...base,
    ...(rawOptions && typeof rawOptions === 'object' ? rawOptions : {})
  };

  const variant = normalizeVariant(merged.variant ?? merged.type ?? 'info');
  const preset = MODAL_VARIANTS[variant];
  const persistent = Boolean(merged.persistent);

  const showConfirm =
    typeof merged.showConfirm === 'boolean'
      ? merged.showConfirm
      : merged.confirmText === null
        ? false
        : preset.showConfirmByDefault;

  const showCancel =
    typeof merged.showCancel === 'boolean'
      ? merged.showCancel
      : merged.cancelText === null
        ? false
        : preset.showCancelByDefault;

  const showClose =
    typeof merged.showClose === 'boolean'
      ? merged.showClose
      : true;

  const closeOnBackdrop = persistent
    ? false
    : typeof merged.closeOnBackdrop === 'boolean'
      ? merged.closeOnBackdrop
      : true;

  const closeOnEscape = persistent
    ? false
    : typeof merged.closeOnEscape === 'boolean'
      ? merged.closeOnEscape
      : true;

  return {
    id: merged.id ? String(merged.id) : null,
    variant,
    preset,
    size: normalizeSize(merged.size),
    eyebrow:
      merged.eyebrow !== undefined && merged.eyebrow !== null
        ? String(merged.eyebrow)
        : preset.eyebrow,
    icon:
      merged.icon !== undefined && merged.icon !== null
        ? String(merged.icon)
        : preset.icon,
    title: String(merged.title ?? 'Pemberitahuan'),
    message:
      merged.message !== undefined && merged.message !== null
        ? String(merged.message)
        : merged.description !== undefined && merged.description !== null
          ? String(merged.description)
          : '',
    content: merged.content ?? merged.html ?? null,
    confirmText: showConfirm
      ? String(merged.confirmText || preset.defaultConfirmText)
      : '',
    cancelText: showCancel
      ? String(merged.cancelText || preset.defaultCancelText)
      : '',
    loadingText: String(merged.loadingText || 'Memproses...'),
    showConfirm,
    showCancel,
    showClose,
    closeOnBackdrop,
    closeOnEscape,
    persistent,
    maxContentHeight: String(merged.maxContentHeight || 'min(58vh, 440px)'),
    className: merged.className ? String(merged.className).trim() : '',
    onOpen: typeof merged.onOpen === 'function' ? merged.onOpen : null,
    onConfirm: typeof merged.onConfirm === 'function' ? merged.onConfirm : null,
    onCancel: typeof merged.onCancel === 'function' ? merged.onCancel : null,
    onClose: typeof merged.onClose === 'function' ? merged.onClose : null
  };
}


/* =========================================================
   8. CREATE MODAL COMPONENT INSTANCE
========================================================= */

export function createModal(initialOptions = {}) {
  let config = normalizeModalOptions(initialOptions);
  const instanceUid = ++modalSequence;
  const titleId = `sq-modal-title-${instanceUid}`;
  const bodyId = `sq-modal-body-${instanceUid}`;

  let backdropEl = null;
  let dialogEl = null;
  let triggerElement = null;
  let openState = false;
  let closingState = false;
  let loadingState = false;
  let closeTimer = null;
  let pendingResolver = null;

  function renderDialogDOM() {
    if (!hasDOM()) return;

    ensureModalStyles();

    if (!backdropEl) {
      backdropEl = document.createElement('div');
      backdropEl.className = 'sq-modal-backdrop';
      backdropEl.dataset.sqModalUid = String(instanceUid);

      backdropEl.addEventListener('mousedown', (event) => {
        if (event.target !== backdropEl) return;
        if (loadingState || !config.closeOnBackdrop) return;
        close({ reason: 'backdrop', confirmed: false });
      });
    }

    if (config.id) {
      backdropEl.dataset.sqModalId = config.id;
    } else {
      delete backdropEl.dataset.sqModalId;
    }

    const extraClass = config.className ? ` ${escapeHTML(config.className)}` : '';
    const messageHTML = formatMessageHTML(config.message);
    const hasCustomContent = config.content !== null && config.content !== undefined && config.content !== '';
    const hasFooter = config.showCancel || config.showConfirm;

    backdropEl.innerHTML = `
      <div
        class="sq-modal-dialog sq-modal-dialog--${escapeHTML(config.variant)} sq-modal-dialog--${escapeHTML(config.size)}${extraClass}"
        role="${escapeHTML(config.preset.role)}"
        aria-modal="true"
        aria-labelledby="${titleId}"
        aria-describedby="${bodyId}"
        tabindex="-1"
      >
        <header class="sq-modal-header">
          <div class="sq-modal-header-main">
            <span class="sq-modal-badge-icon" aria-hidden="true">
              ${escapeHTML(config.icon)}
            </span>
            <div class="sq-modal-heading-group">
              ${config.eyebrow ? `<span class="sq-modal-eyebrow">${escapeHTML(config.eyebrow)}</span>` : ''}
              <h2 id="${titleId}" class="sq-modal-title">
                ${escapeHTML(config.title)}
              </h2>
            </div>
          </div>
          ${
            config.showClose
              ? `<button
                  type="button"
                  class="sq-modal-close"
                  data-sq-modal-close
                  aria-label="Tutup dialog"
                >&times;</button>`
              : ''
          }
        </header>

        <div
          id="${bodyId}"
          class="sq-modal-body"
          style="max-height: ${escapeHTML(config.maxContentHeight)};"
        >
          ${messageHTML}
          ${hasCustomContent ? '<div class="sq-modal-custom-content" data-sq-modal-custom></div>' : ''}
        </div>

        ${
          hasFooter
            ? `<footer class="sq-modal-footer">
                ${
                  config.showCancel
                    ? `<button
                        type="button"
                        class="sq-modal-btn sq-modal-btn--secondary"
                        data-sq-modal-cancel
                      >${escapeHTML(config.cancelText)}</button>`
                    : ''
                }
                ${
                  config.showConfirm
                    ? `<button
                        type="button"
                        class="sq-modal-btn sq-modal-btn--primary"
                        data-sq-modal-confirm
                      >${escapeHTML(config.confirmText)}</button>`
                    : ''
                }
              </footer>`
            : ''
        }
      </div>
    `;

    dialogEl = backdropEl.querySelector('.sq-modal-dialog');

    if (hasCustomContent) {
      const customHost = backdropEl.querySelector('[data-sq-modal-custom]');
      if (customHost) {
        if (typeof Node !== 'undefined' && config.content instanceof Node) {
          customHost.appendChild(config.content);
        } else {
          customHost.innerHTML = String(config.content);
        }
      }
    }

    const closeBtn = backdropEl.querySelector('[data-sq-modal-close]');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        if (loadingState) return;
        close({ reason: 'close-button', confirmed: false });
      });
    }

    const cancelBtn = backdropEl.querySelector('[data-sq-modal-cancel]');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        if (loadingState) return;
        close({ reason: 'cancel', confirmed: false });
      });
    }

    const confirmBtn = backdropEl.querySelector('[data-sq-modal-confirm]');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', () => {
        handleConfirmAction();
      });
    }
  }

  function setLoading(isLoading, customLabel = null) {
    loadingState = Boolean(isLoading);

    if (!backdropEl) return;

    const confirmBtn = backdropEl.querySelector('[data-sq-modal-confirm]');
    const cancelBtn = backdropEl.querySelector('[data-sq-modal-cancel]');
    const closeBtn = backdropEl.querySelector('[data-sq-modal-close]');

    if (confirmBtn) {
      confirmBtn.disabled = loadingState;
      confirmBtn.textContent = loadingState
        ? (customLabel || config.loadingText)
        : config.confirmText;
    }

    if (cancelBtn) {
      cancelBtn.disabled = loadingState;
    }

    if (closeBtn) {
      closeBtn.disabled = loadingState;
    }
  }

  async function handleConfirmAction() {
    if (loadingState) return;

    if (!config.onConfirm) {
      close({ reason: 'confirm', confirmed: true });
      return;
    }

    try {
      const result = config.onConfirm(instance);

      if (result && typeof result.then === 'function') {
        setLoading(true);
        const resolved = await result;
        setLoading(false);

        if (resolved === false) {
          return;
        }
      } else if (result === false) {
        return;
      }

      close({ reason: 'confirm', confirmed: true });
    } catch (error) {
      setLoading(false);
      throw error;
    }
  }

  function focusInitialElement() {
    if (!dialogEl) return;

    const confirmBtn = dialogEl.querySelector('[data-sq-modal-confirm]');
    const focusables = getFocusableElements(dialogEl);

    if (config.variant === 'error' || config.variant === 'info' || config.variant === 'success') {
      if (confirmBtn && isElementVisible(confirmBtn)) {
        confirmBtn.focus();
        return;
      }
    }

    if (focusables.length > 0) {
      focusables[0].focus();
    } else {
      dialogEl.focus();
    }
  }

  function open(overrideOptions = null) {
    if (!hasDOM()) {
      return Promise.resolve(false);
    }

    if (overrideOptions && typeof overrideOptions === 'object') {
      config = normalizeModalOptions(overrideOptions, config);
    }

    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
      closingState = false;
    }

    // Jika modal ini sudah terbuka, perbarui konten dan fokuskan tanpa duplikasi DOM
    if (openState && backdropEl && document.body.contains(backdropEl)) {
      renderDialogDOM();
      backdropEl.classList.add('is-open');
      focusInitialElement();
      return new Promise((resolve) => {
        if (pendingResolver) {
          pendingResolver(false);
        }
        pendingResolver = resolve;
      });
    }

    triggerElement =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    renderDialogDOM();

    backdropEl.style.zIndex = String(1200 + activeModalStack.length * 10);
    document.body.appendChild(backdropEl);

    openState = true;
    closingState = false;
    loadingState = false;

    activeModalStack.push(internalEntry);
    lockBackgroundScroll();
    ensureGlobalKeydownListener();

    // Paksa reflow sebelum menambahkan kelas .is-open agar animasi berjalan halus
    void backdropEl.offsetWidth;
    backdropEl.classList.add('is-open');

    focusInitialElement();

    if (config.onOpen) {
      config.onOpen(instance);
    }

    return new Promise((resolve) => {
      pendingResolver = resolve;
    });
  }

  function finalizeClose({ reason = 'close', confirmed = false } = {}) {
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }

    const stackIndex = activeModalStack.indexOf(internalEntry);
    if (stackIndex !== -1) {
      activeModalStack.splice(stackIndex, 1);
    }

    if (backdropEl && backdropEl.parentNode) {
      backdropEl.parentNode.removeChild(backdropEl);
    }

    openState = false;
    closingState = false;
    loadingState = false;

    unlockBackgroundScroll();
    cleanupGlobalKeydownListener();

    if (triggerElement && typeof triggerElement.focus === 'function' && document.contains(triggerElement)) {
      triggerElement.focus();
    }
    triggerElement = null;

    if (!confirmed && config.onCancel) {
      config.onCancel({ reason, instance });
    }

    if (config.onClose) {
      config.onClose({ reason, confirmed, instance });
    }

    if (pendingResolver) {
      const resolve = pendingResolver;
      pendingResolver = null;
      resolve(Boolean(confirmed));
    }
  }

  function close(meta = {}) {
    if (!openState || closingState) return;

    const reason = typeof meta === 'string' ? meta : (meta.reason || 'close');
    const confirmed = typeof meta === 'object' ? Boolean(meta.confirmed) : false;

    closingState = true;

    if (backdropEl) {
      backdropEl.classList.remove('is-open');
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !backdropEl) {
      finalizeClose({ reason, confirmed });
      return;
    }

    closeTimer = window.setTimeout(() => {
      finalizeClose({ reason, confirmed });
    }, 220);
  }

  function update(nextOptions = {}) {
    config = normalizeModalOptions(nextOptions, config);
    if (openState && backdropEl) {
      renderDialogDOM();
      backdropEl.classList.add('is-open');
    }
    return instance;
  }

  function destroy() {
    if (openState) {
      finalizeClose({ reason: 'destroy', confirmed: false });
    } else if (backdropEl && backdropEl.parentNode) {
      backdropEl.parentNode.removeChild(backdropEl);
    }
    backdropEl = null;
    dialogEl = null;
    triggerElement = null;
  }

  const internalEntry = {
    get id() {
      return config.id;
    },
    canCloseOnEscape() {
      return !loadingState && config.closeOnEscape;
    },
    getDialogElement() {
      return dialogEl;
    },
    update,
    open,
    close,
    destroy
  };

  const instance = {
    open,
    close,
    update,
    setLoading,
    destroy,
    isOpen: () => openState,
    getElement: () => dialogEl
  };

  return instance;
}


/* =========================================================
   9. IMPERATIVE & PROMISE HELPERS
========================================================= */

export function openModal(options = {}) {
  const normalizedId = options?.id ? String(options.id) : null;

  // Cegah duplikasi jika modal dengan ID yang sama sudah aktif
  if (normalizedId) {
    const existing = activeModalStack.find((entry) => entry.id === normalizedId);
    if (existing) {
      return existing.open(options);
    }
  }

  const userOnClose = typeof options?.onClose === 'function'
    ? options.onClose
    : null;

  const modalInstance = createModal({
    ...options,
    onClose(detail) {
      if (userOnClose) {
        userOnClose(detail);
      }
      modalInstance.destroy();
    }
  });

  return modalInstance.open();
}

export function confirmModal(options = {}) {
  return openModal({
    variant: 'confirm',
    showConfirm: true,
    showCancel: true,
    ...options
  });
}

export function alertModal(options = {}) {
  return openModal({
    variant: 'info',
    showConfirm: true,
    showCancel: false,
    ...options
  });
}

export function infoModal(options = {}) {
  return alertModal({
    variant: 'info',
    ...options
  });
}

export function successModal(options = {}) {
  return alertModal({
    variant: 'success',
    ...options
  });
}

export function warningModal(options = {}) {
  return openModal({
    variant: 'warning',
    showConfirm: true,
    showCancel: options.showCancel ?? true,
    ...options
  });
}

export function errorModal(options = {}) {
  return alertModal({
    variant: 'error',
    ...options
  });
}

export function closeModal(reason = 'programmatic') {
  if (activeModalStack.length === 0) return;
  const topModal = activeModalStack[activeModalStack.length - 1];
  topModal?.close({ reason, confirmed: false });
}

export function closeAllModals(reason = 'programmatic-all') {
  while (activeModalStack.length > 0) {
    const topModal = activeModalStack[activeModalStack.length - 1];
    topModal?.close({ reason, confirmed: false });
  }
}

export function getActiveModalCount() {
  return activeModalStack.length;
}


/* =========================================================
   10. EXPORT OBJECT
========================================================= */

export const modal = {
  createModal,
  openModal,
  confirmModal,
  alertModal,
  infoModal,
  successModal,
  warningModal,
  errorModal,
  closeModal,
  closeAllModals,
  getActiveModalCount
};

export default modal;