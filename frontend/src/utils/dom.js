/* =========================================================
   SCIQUEST 7
   REUSABLE DOM MANIPULATION UTILITIES
   File: frontend/src/utils/dom.js

   Fitur:
   - Selector aman satu & banyak elemen (qs, qsa) tanpa crash saat null/invalid
   - Pembuatan elemen dinamis (createElement) dengan perlindungan anti-XSS
   - Manipulasi teks aman (setText, getText, escapeHTML)
   - Pengelolaan class CSS, atribut, dataset, ARIA, dan inline style
   - Tampil/sembunyi elemen (showElement, hideElement, toggleElement) tanpa merusak layout
   - Manajemen event listener (on, off, once, delegate, createListenerRegistry) anti-memory leak
   - Kompatibel dengan components/modal.js, toast.js, loading.js, dan progress-bar.js
========================================================= */


/* =========================================================
   1. INTERNAL STATE & WEAKMAPS
========================================================= */

const previousDisplayMap = new WeakMap();
const elementListenerRegistry = new WeakMap();


/* =========================================================
   2. ENVIRONMENT & ELEMENT VALIDATION
========================================================= */

export function hasDOM() {
  return typeof document !== 'undefined' && Boolean(document.documentElement);
}

export function isElement(target) {
  if (!target || typeof target !== 'object') {
    return false;
  }

  if (typeof Element !== 'undefined' && target instanceof Element) {
    return true;
  }

  return target.nodeType === 1 && typeof target.tagName === 'string';
}

function isQueryRoot(target) {
  if (!target || typeof target !== 'object') {
    return false;
  }

  return (
    typeof target.querySelector === 'function' &&
    typeof target.querySelectorAll === 'function'
  );
}

function resolveRoot(root) {
  if (!hasDOM()) return null;
  if (!root) return document;
  if (isQueryRoot(root)) return root;

  const resolved = resolveElement(root, document);
  return isQueryRoot(resolved) ? resolved : document;
}

/**
 * Mengubah selector string atau referensi elemen menjadi satu Element DOM.
 * Mengembalikan null secara aman jika tidak ditemukan atau selector tidak valid.
 */
export function resolveElement(target, root = document) {
  if (!hasDOM() || !target) {
    return null;
  }

  if (isElement(target)) {
    return target;
  }

  if (typeof target === 'string') {
    const selector = target.trim();
    if (!selector) return null;

    const queryRoot = resolveRoot(root);
    if (!queryRoot) return null;

    try {
      return queryRoot.querySelector(selector);
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Mengubah selector string, Element, NodeList, HTMLCollection, atau Array
 * menjadi array Element[] yang bersih.
 */
export function resolveElements(targets, root = document) {
  if (!hasDOM() || !targets) {
    return [];
  }

  if (isElement(targets)) {
    return [targets];
  }

  if (typeof targets === 'string') {
    const selector = targets.trim();
    if (!selector) return [];

    const queryRoot = resolveRoot(root);
    if (!queryRoot) return [];

    try {
      return Array.from(queryRoot.querySelectorAll(selector)).filter(isElement);
    } catch {
      return [];
    }
  }

  if (
    (typeof NodeList !== 'undefined' && targets instanceof NodeList) ||
    (typeof HTMLCollection !== 'undefined' && targets instanceof HTMLCollection) ||
    Array.isArray(targets)
  ) {
    const results = [];
    Array.from(targets).forEach((item) => {
      if (isElement(item)) {
        results.push(item);
      } else if (typeof item === 'string') {
        const matched = resolveElements(item, root);
        results.push(...matched);
      }
    });
    return results;
  }

  return [];
}

/**
 * Memeriksa apakah elemen ditemukan dan masih terpasang di dokumen DOM.
 */
export function exists(target, root = document) {
  const el = resolveElement(target, root);
  if (!el || !hasDOM()) return false;
  return document.contains(el);
}


/* =========================================================
   3. SELECTOR HELPERS
========================================================= */

export function qs(selectorOrElement, root = document) {
  return resolveElement(selectorOrElement, root);
}

export function qsa(selectorOrElements, root = document) {
  return resolveElements(selectorOrElements, root);
}

export function closestElement(target, selector) {
  const el = resolveElement(target);
  if (!el || typeof selector !== 'string' || !selector.trim()) {
    return null;
  }

  try {
    return el.closest(selector.trim());
  } catch {
    return null;
  }
}


/* =========================================================
   4. SAFE TEXT & HTML ESCAPING
========================================================= */

export function escapeHTML(value) {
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

/**
 * Mengubah teks elemen menggunakan textContent (aman dari injeksi HTML/XSS).
 */
export function setText(target, text) {
  const elements = resolveElements(target);
  const normalizedText = text === null || text === undefined ? '' : String(text);

  elements.forEach((el) => {
    el.textContent = normalizedText;
  });

  if (isElement(target) || typeof target === 'string') {
    return elements[0] || null;
  }

  return elements;
}

export function getText(target, fallback = '') {
  const el = resolveElement(target);
  if (!el) return fallback;
  return typeof el.textContent === 'string' ? el.textContent : fallback;
}


/* =========================================================
   5. CLASS, ATTRIBUTE, DATASET & STYLE HELPERS
========================================================= */

function splitClassTokens(classNames) {
  const tokens = [];

  classNames.forEach((entry) => {
    if (!entry) return;
    if (Array.isArray(entry)) {
      tokens.push(...splitClassTokens(entry));
    } else if (typeof entry === 'string') {
      entry
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .forEach((token) => tokens.push(token));
    }
  });

  return tokens;
}

export function addClass(target, ...classNames) {
  const elements = resolveElements(target);
  const tokens = splitClassTokens(classNames);

  if (tokens.length > 0) {
    elements.forEach((el) => {
      el.classList.add(...tokens);
    });
  }

  return isElement(target) || typeof target === 'string'
    ? (elements[0] || null)
    : elements;
}

export function removeClass(target, ...classNames) {
  const elements = resolveElements(target);
  const tokens = splitClassTokens(classNames);

  if (tokens.length > 0) {
    elements.forEach((el) => {
      el.classList.remove(...tokens);
    });
  }

  return isElement(target) || typeof target === 'string'
    ? (elements[0] || null)
    : elements;
}

export function toggleClass(target, className, force = undefined) {
  const elements = resolveElements(target);
  const tokens = splitClassTokens([className]);

  if (tokens.length === 0) {
    return false;
  }

  let lastResult = false;
  elements.forEach((el) => {
    tokens.forEach((token) => {
      lastResult =
        typeof force === 'boolean'
          ? el.classList.toggle(token, force)
          : el.classList.toggle(token);
    });
  });

  return lastResult;
}

export function hasClass(target, className) {
  const el = resolveElement(target);
  if (!el || typeof className !== 'string' || !className.trim()) {
    return false;
  }

  return el.classList.contains(className.trim());
}

export function setAttributes(target, attrs = {}) {
  const elements = resolveElements(target);
  if (!attrs || typeof attrs !== 'object' || Array.isArray(attrs)) {
    return isElement(target) || typeof target === 'string'
      ? (elements[0] || null)
      : elements;
  }

  elements.forEach((el) => {
    Object.entries(attrs).forEach(([rawKey, value]) => {
      const key = String(rawKey ?? '').trim();
      if (!key) return;

      if (value === null || value === undefined || value === false) {
        el.removeAttribute(key);
      } else if (value === true) {
        el.setAttribute(key, '');
      } else {
        el.setAttribute(key, String(value));
      }
    });
  });

  return isElement(target) || typeof target === 'string'
    ? (elements[0] || null)
    : elements;
}

export function getAttribute(target, name, fallback = null) {
  const el = resolveElement(target);
  if (!el || typeof name !== 'string' || !name.trim()) {
    return fallback;
  }

  const value = el.getAttribute(name.trim());
  return value === null ? fallback : value;
}

export function removeAttribute(target, ...names) {
  const elements = resolveElements(target);

  elements.forEach((el) => {
    names.forEach((rawName) => {
      const name = String(rawName ?? '').trim();
      if (name) {
        el.removeAttribute(name);
      }
    });
  });

  return isElement(target) || typeof target === 'string'
    ? (elements[0] || null)
    : elements;
}

export function setDataset(target, data = {}) {
  const elements = resolveElements(target);
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return isElement(target) || typeof target === 'string'
      ? (elements[0] || null)
      : elements;
  }

  elements.forEach((el) => {
    Object.entries(data).forEach(([key, value]) => {
      if (!key) return;
      if (value === null || value === undefined) {
        delete el.dataset[key];
      } else {
        el.dataset[key] = String(value);
      }
    });
  });

  return isElement(target) || typeof target === 'string'
    ? (elements[0] || null)
    : elements;
}

export function setStyles(target, styles = {}) {
  const elements = resolveElements(target);
  if (!styles || typeof styles !== 'object' || Array.isArray(styles)) {
    return isElement(target) || typeof target === 'string'
      ? (elements[0] || null)
      : elements;
  }

  elements.forEach((el) => {
    Object.entries(styles).forEach(([prop, value]) => {
      if (!prop) return;

      if (prop.startsWith('--')) {
        if (value === null || value === undefined || value === '') {
          el.style.removeProperty(prop);
        } else {
          el.style.setProperty(prop, String(value));
        }
      } else {
        el.style[prop] = value === null || value === undefined ? '' : String(value);
      }
    });
  });

  return isElement(target) || typeof target === 'string'
    ? (elements[0] || null)
    : elements;
}


/* =========================================================
   6. DYNAMIC ELEMENT CREATION & NODE OPERATIONS
========================================================= */

function appendSingleChild(parent, child) {
  if (child === null || child === undefined || typeof child === 'boolean') {
    return;
  }

  if (Array.isArray(child)) {
    child.forEach((nested) => appendSingleChild(parent, nested));
    return;
  }

  if (typeof Node !== 'undefined' && child instanceof Node) {
    parent.appendChild(child);
    return;
  }

  // String dan number selalu disisipkan sebagai TextNode agar bebas XSS
  parent.appendChild(document.createTextNode(String(child)));
}

export function appendChildren(parentTarget, ...children) {
  const parent = resolveElement(parentTarget);
  if (!parent || !hasDOM()) {
    return null;
  }

  children.forEach((child) => appendSingleChild(parent, child));
  return parent;
}

/**
 * Membuat elemen HTML dinamis secara aman.
 * Mendukung konfigurasi: id, className / classes, attrs / attributes,
 * dataset, aria, style, text, children, dan events.
 */
export function createElement(tagName, options = {}, ...restChildren) {
  if (!hasDOM()) {
    return null;
  }

  const normalizedTag = String(tagName ?? 'div').trim() || 'div';
  const element = document.createElement(normalizedTag);

  const opts =
    options && typeof options === 'object' && !Array.isArray(options)
      ? options
      : {};

  if (opts.id) {
    element.id = String(opts.id).trim();
  }

  if (opts.className) {
    addClass(element, opts.className);
  }

  if (opts.classes) {
    addClass(element, opts.classes);
  }

  if (opts.attrs) {
    setAttributes(element, opts.attrs);
  }

  if (opts.attributes) {
    setAttributes(element, opts.attributes);
  }

  if (opts.aria && typeof opts.aria === 'object') {
    const ariaAttrs = {};
    Object.entries(opts.aria).forEach(([key, val]) => {
      const attrName = key.startsWith('aria-') ? key : `aria-${key}`;
      ariaAttrs[attrName] = val;
    });
    setAttributes(element, ariaAttrs);
  }

  if (opts.dataset) {
    setDataset(element, opts.dataset);
  }

  if (opts.style) {
    setStyles(element, opts.style);
  }

  if (opts.text !== undefined && opts.text !== null) {
    element.textContent = String(opts.text);
  } else if (typeof opts.trustedHTML === 'string') {
    element.innerHTML = opts.trustedHTML;
  }

  if (opts.children !== undefined) {
    appendSingleChild(element, opts.children);
  }

  if (restChildren.length > 0) {
    restChildren.forEach((child) => appendSingleChild(element, child));
  }

  if (opts.events && typeof opts.events === 'object') {
    Object.entries(opts.events).forEach(([eventName, handler]) => {
      if (typeof handler === 'function') {
        on(element, eventName, handler);
      }
    });
  }

  return element;
}

export function clearElement(target) {
  const elements = resolveElements(target);

  elements.forEach((el) => {
    while (el.firstChild) {
      el.removeChild(el.firstChild);
    }
  });

  return isElement(target) || typeof target === 'string'
    ? (elements[0] || null)
    : elements;
}

export function removeElement(target) {
  const elements = resolveElements(target);
  if (elements.length === 0) {
    return false;
  }

  let removedCount = 0;
  elements.forEach((el) => {
    if (el.parentNode) {
      el.parentNode.removeChild(el);
      removedCount += 1;
    }
  });

  return removedCount > 0;
}


/* =========================================================
   7. VISIBILITY HELPERS
========================================================= */

export function showElement(target, displayValue = '') {
  const elements = resolveElements(target);

  elements.forEach((el) => {
    el.hidden = false;
    el.removeAttribute('aria-hidden');

    if (displayValue) {
      el.style.display = displayValue;
    } else if (previousDisplayMap.has(el)) {
      el.style.display = previousDisplayMap.get(el);
      previousDisplayMap.delete(el);
    } else if (el.style.display === 'none') {
      el.style.display = '';
    }
  });

  return isElement(target) || typeof target === 'string'
    ? (elements[0] || null)
    : elements;
}

export function hideElement(target, { ariaHidden = true } = {}) {
  const elements = resolveElements(target);

  elements.forEach((el) => {
    if (el.style.display && el.style.display !== 'none' && !previousDisplayMap.has(el)) {
      previousDisplayMap.set(el, el.style.display);
    }

    el.style.display = 'none';
    el.hidden = true;

    if (ariaHidden) {
      el.setAttribute('aria-hidden', 'true');
    }
  });

  return isElement(target) || typeof target === 'string'
    ? (elements[0] || null)
    : elements;
}

export function toggleElement(target, force = undefined, displayValue = '') {
  const elements = resolveElements(target);

  elements.forEach((el) => {
    const currentlyHidden =
      el.hidden ||
      el.style.display === 'none' ||
      el.getAttribute('aria-hidden') === 'true';

    const shouldShow =
      typeof force === 'boolean' ? force : currentlyHidden;

    if (shouldShow) {
      showElement(el, displayValue);
    } else {
      hideElement(el);
    }
  });

  return isElement(target) || typeof target === 'string'
    ? (elements[0] || null)
    : elements;
}

export function isElementVisible(target) {
  const el = resolveElement(target);
  if (!el || !hasDOM() || !document.contains(el)) {
    return false;
  }

  if (el.hidden || el.getAttribute('aria-hidden') === 'true') {
    return false;
  }

  if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
    const computed = window.getComputedStyle(el);
    if (computed.display === 'none' || computed.visibility === 'hidden') {
      return false;
    }
  }

  return el.offsetParent !== null || el.getClientRects().length > 0;
}


/* =========================================================
   8. EVENT LISTENER & LIFECYCLE HELPERS
========================================================= */

function getCaptureFlag(options) {
  if (typeof options === 'boolean') return options;
  if (options && typeof options === 'object') return Boolean(options.capture);
  return false;
}

function getElementListeners(element) {
  let records = elementListenerRegistry.get(element);
  if (!records) {
    records = [];
    elementListenerRegistry.set(element, records);
  }
  return records;
}

/**
 * Memasang event listener pada satu atau beberapa elemen secara aman,
 * mencegah duplikasi listener identik, dan mengembalikan fungsi cleanup off().
 */
export function on(target, eventName, handler, options = undefined) {
  const normalizedEvent = String(eventName ?? '').trim();
  if (!normalizedEvent || typeof handler !== 'function') {
    return () => {};
  }

  const elements = resolveElements(target);
  if (elements.length === 0) {
    return () => {};
  }

  const capture = getCaptureFlag(options);
  const cleanups = [];

  elements.forEach((el) => {
    const records = getElementListeners(el);
    const alreadyBound = records.some(
      (rec) =>
        rec.eventName === normalizedEvent &&
        rec.handler === handler &&
        rec.capture === capture
    );

    if (!alreadyBound) {
      el.addEventListener(normalizedEvent, handler, options);
      records.push({
        eventName: normalizedEvent,
        handler,
        capture,
        options
      });
    }

    cleanups.push(() => {
      off(el, normalizedEvent, handler, options);
    });
  });

  return () => {
    cleanups.forEach((fn) => fn());
  };
}

/**
 * Melepas event listener secara aman pada elemen yang masih ada maupun sudah dilepas.
 */
export function off(target, eventName, handler, options = undefined) {
  const normalizedEvent = String(eventName ?? '').trim();
  if (!normalizedEvent || typeof handler !== 'function') {
    return false;
  }

  const elements = resolveElements(target);
  if (elements.length === 0) {
    return false;
  }

  const capture = getCaptureFlag(options);
  let removedAny = false;

  elements.forEach((el) => {
    el.removeEventListener(normalizedEvent, handler, options);

    const records = elementListenerRegistry.get(el);
    if (records) {
      const index = records.findIndex(
        (rec) =>
          rec.eventName === normalizedEvent &&
          rec.handler === handler &&
          rec.capture === capture
      );
      if (index !== -1) {
        records.splice(index, 1);
        removedAny = true;
      }
    }
  });

  return removedAny;
}

export function once(target, eventName, handler, options = undefined) {
  if (typeof handler !== 'function') {
    return () => {};
  }

  let unlisten = () => {};

  const wrappedHandler = function wrappedOnceHandler(event) {
    unlisten();
    handler.call(this, event);
  };

  unlisten = on(target, eventName, wrappedHandler, options);
  return unlisten;
}

/**
 * Event delegation aman untuk daftar item dinamis.
 */
export function delegate(rootTarget, eventName, selector, handler, options = undefined) {
  const rootEl = resolveElement(rootTarget);
  const normalizedSelector = String(selector ?? '').trim();

  if (!rootEl || !normalizedSelector || typeof handler !== 'function') {
    return () => {};
  }

  const delegatedHandler = (event) => {
    const eventTarget = event.target;
    if (!isElement(eventTarget)) return;

    const matchedTarget = closestElement(eventTarget, normalizedSelector);
    if (!matchedTarget || !rootEl.contains(matchedTarget)) {
      return;
    }

    handler.call(matchedTarget, event, matchedTarget);
  };

  return on(rootEl, eventName, delegatedHandler, options);
}

/**
 * Registri listener per halaman/komponen agar seluruh event dapat dilepas
 * secara serentak pada fase teardown/destroy().
 */
export function createListenerRegistry() {
  const subscriptions = new Set();

  function add(target, eventName, handler, options = undefined) {
    const unlisten = on(target, eventName, handler, options);
    subscriptions.add(unlisten);

    return () => {
      unlisten();
      subscriptions.delete(unlisten);
    };
  }

  function addDelegated(rootTarget, eventName, selector, handler, options = undefined) {
    const unlisten = delegate(rootTarget, eventName, selector, handler, options);
    subscriptions.add(unlisten);

    return () => {
      unlisten();
      subscriptions.delete(unlisten);
    };
  }

  function track(cleanupFn) {
    if (typeof cleanupFn === 'function') {
      subscriptions.add(cleanupFn);
    }
    return cleanupFn;
  }

  function clear() {
    subscriptions.forEach((cleanup) => {
      try {
        cleanup();
      } catch {
        // Abaikan error pembersihan pada elemen yang sudah tidak berada di DOM
      }
    });
    subscriptions.clear();
  }

  return {
    add,
    addDelegated,
    track,
    clear,
    size: () => subscriptions.size
  };
}


/* =========================================================
   9. DEFAULT EXPORT OBJECT
========================================================= */

export const dom = {
  hasDOM,
  isElement,
  resolveElement,
  resolveElements,
  exists,
  qs,
  qsa,
  closestElement,
  escapeHTML,
  setText,
  getText,
  addClass,
  removeClass,
  toggleClass,
  hasClass,
  setAttributes,
  getAttribute,
  removeAttribute,
  setDataset,
  setStyles,
  appendChildren,
  createElement,
  clearElement,
  removeElement,
  showElement,
  hideElement,
  toggleElement,
  isElementVisible,
  on,
  off,
  once,
  delegate,
  createListenerRegistry
};

export default dom;