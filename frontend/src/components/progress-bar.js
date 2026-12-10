/* =========================================================
   SCIQUEST 7
   REUSABLE PROGRESS BAR COMPONENT
   File: frontend/src/components/progress-bar.js

   Fitur:
   - Nilai progress dinamis (persentase langsung atau pasangan aktual/target)
   - Pembatasan persentase aman (0% - 100%) & penanganan nilai tidak valid
   - Variasi tampilan: horizontal, segmented (langkah), dan ring (lingkaran SVG)
   - Ukuran: sm (kecil), md (sedang), dan lg (besar)
   - Status kontekstual otomatis: empty (0%), normal, almost, dan completed (100%)
   - Pembaruan in-place (update / setValue / setProgress) dengan animasi halus
   - Murni lapisan presentasi: tidak memanggil API atau mengubah XP/progress pengguna
========================================================= */


/* =========================================================
   1. CONSTANTS & CONFIGURATION
========================================================= */

const STYLE_ELEMENT_ID = 'sq-progress-bar-component-styles';

const VALID_VARIANTS = Object.freeze(['horizontal', 'segmented', 'ring']);
const VALID_SIZES = Object.freeze(['sm', 'md', 'lg']);
const VALID_TONES = Object.freeze(['auto', 'emerald', 'gold', 'terracotta', 'neutral']);

const STATUS_LABELS = Object.freeze({
  empty: 'Belum dimulai',
  normal: 'Sedang berjalan',
  almost: 'Hampir selesai',
  completed: 'Selesai'
});

const RING_DIMENSIONS = Object.freeze({
  sm: { size: 44, stroke: 4.5 },
  md: { size: 64, stroke: 6 },
  lg: { size: 84, stroke: 7.5 }
});

let progressSequence = 0;


/* =========================================================
   2. UTILITIES & SAFE CALCULATION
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
  const key = String(variant ?? 'horizontal').trim().toLowerCase();
  return VALID_VARIANTS.includes(key) ? key : 'horizontal';
}

function normalizeSize(size) {
  const key = String(size ?? 'md').trim().toLowerCase();
  return VALID_SIZES.includes(key) ? key : 'md';
}

function normalizeTone(tone) {
  const key = String(tone ?? 'auto').trim().toLowerCase();
  return VALID_TONES.includes(key) ? key : 'auto';
}

function parseFiniteNumber(input) {
  if (input === null || input === undefined || input === '') {
    return null;
  }

  if (typeof input === 'boolean') {
    return null;
  }

  const parsed = Number(input);
  return Number.isFinite(parsed) ? parsed : null;
}

function clampPercentage(rawPercent) {
  const num = parseFiniteNumber(rawPercent);
  if (num === null) return 0;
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

/**
 * Menghitung state progress terstandarisasi dari data input
 * tanpa melakukan mutasi data ataupun panggilan API.
 */
function computeProgressState(config) {
  const rawTarget = parseFiniteNumber(config.target);
  const hasValidTarget = rawTarget !== null && rawTarget > 0;

  const rawValue = parseFiniteNumber(config.value);
  const safeValue = rawValue !== null ? Math.max(0, rawValue) : null;
  const displayValue =
    safeValue !== null && hasValidTarget && config.clampValueToTarget
      ? Math.min(rawTarget, safeValue)
      : safeValue;

  let percent = 0;

  if (hasValidTarget) {
    if (safeValue !== null) {
      percent = clampPercentage((safeValue / rawTarget) * 100);
    } else if (config.percent !== null) {
      percent = clampPercentage(config.percent);
    }
  } else if (config.percent !== null) {
    percent = clampPercentage(config.percent);
  } else if (safeValue !== null) {
    percent = clampPercentage(safeValue);
  }

  const almostThreshold = Math.min(
    99,
    Math.max(1, clampPercentage(config.almostThreshold ?? 70))
  );

  let status = 'normal';
  if (percent <= 0) {
    status = 'empty';
  } else if (percent >= 100) {
    status = 'completed';
  } else if (percent >= almostThreshold) {
    status = 'almost';
  }

  const statusLabel =
    status === 'empty' && config.emptyText
      ? config.emptyText
      : status === 'completed' && config.completedText
        ? config.completedText
        : STATUS_LABELS[status];

  let valueText = '';
  if (typeof config.valueFormatter === 'function') {
    valueText = String(
      config.valueFormatter({
        value: displayValue,
        rawValue: safeValue,
        target: hasValidTarget ? rawTarget : null,
        percent,
        status,
        unit: config.unit
      }) ?? ''
    );
  } else if (hasValidTarget && displayValue !== null) {
    const formattedValue = Number.isInteger(displayValue)
      ? displayValue
      : Number(displayValue.toFixed(1));
    const formattedTarget = Number.isInteger(rawTarget)
      ? rawTarget
      : Number(rawTarget.toFixed(1));
    const suffix = config.unit ? ` ${config.unit}` : '';
    valueText = `${formattedValue} / ${formattedTarget}${suffix}`;
  } else if (displayValue !== null && config.unit) {
    const formattedValue = Number.isInteger(displayValue)
      ? displayValue
      : Number(displayValue.toFixed(1));
    valueText = `${formattedValue} ${config.unit}`;
  }

  return {
    value: displayValue,
    rawValue: safeValue,
    target: hasValidTarget ? rawTarget : null,
    hasValidTarget,
    percent,
    status,
    statusLabel,
    valueText
  };
}

function resolveSegmentCount(config, state) {
  const explicitSegments = parseFiniteNumber(config.segments);
  if (explicitSegments !== null && explicitSegments >= 2 && explicitSegments <= 24) {
    return Math.round(explicitSegments);
  }

  if (
    state.hasValidTarget &&
    Number.isInteger(state.target) &&
    state.target >= 2 &&
    state.target <= 20
  ) {
    return state.target;
  }

  return 10;
}


/* =========================================================
   3. STYLESHEET INJECTION (SCIQUEST 7 DESIGN TOKENS)
========================================================= */

function ensureProgressBarStyles() {
  if (!hasDOM()) return;
  if (document.getElementById(STYLE_ELEMENT_ID)) return;

  const style = document.createElement('style');
  style.id = STYLE_ELEMENT_ID;
  style.textContent = `
    .sq-progress {
      box-sizing: border-box;
      width: 100%;
      font-family: 'DM Sans', system-ui, -apple-system, sans-serif;
      color: #1f2937;
    }

    .sq-progress--card {
      padding: 1rem 1.15rem;
      border-radius: 16px;
      border: 1px solid rgba(31, 41, 55, 0.12);
      background: #faf8f5;
      box-shadow: 0 4px 14px rgba(17, 24, 39, 0.04);
    }

    .sq-progress-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.75rem;
      margin-bottom: 0.5rem;
    }

    .sq-progress--sm .sq-progress-header {
      margin-bottom: 0.35rem;
    }

    .sq-progress--lg .sq-progress-header {
      margin-bottom: 0.65rem;
    }

    .sq-progress-heading {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 0.14rem;
    }

    .sq-progress-title {
      margin: 0;
      font-size: 0.92rem;
      font-weight: 700;
      line-height: 1.32;
      color: #182226;
      word-break: break-word;
    }

    .sq-progress--sm .sq-progress-title {
      font-size: 0.82rem;
    }

    .sq-progress--lg .sq-progress-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.08rem;
    }

    .sq-progress-subtitle {
      margin: 0;
      font-size: 0.8rem;
      line-height: 1.4;
      color: #5b6770;
      word-break: break-word;
    }

    .sq-progress--sm .sq-progress-subtitle {
      font-size: 0.75rem;
    }

    .sq-progress-metrics {
      flex-shrink: 0;
      display: inline-flex;
      align-items: baseline;
      justify-content: flex-end;
      flex-wrap: wrap;
      gap: 0.45rem;
      font-variant-numeric: tabular-nums;
      text-align: right;
    }

    .sq-progress-values {
      font-size: 0.82rem;
      font-weight: 600;
      color: #4b5563;
    }

    .sq-progress--sm .sq-progress-values {
      font-size: 0.76rem;
    }

    .sq-progress-percent {
      font-size: 0.9rem;
      font-weight: 700;
      color: #2d5a4c;
    }

    .sq-progress--sm .sq-progress-percent {
      font-size: 0.8rem;
    }

    .sq-progress--lg .sq-progress-percent {
      font-size: 1.02rem;
    }

    .sq-progress--status-empty .sq-progress-percent {
      color: #64748b;
    }

    .sq-progress--status-almost .sq-progress-percent {
      color: #8a6d36;
    }

    .sq-progress--status-completed .sq-progress-percent {
      color: #1f5c43;
    }

    /* Variant 1: Horizontal Progress Bar */
    .sq-progress-track {
      position: relative;
      width: 100%;
      height: 10px;
      border-radius: 999px;
      background: rgba(31, 41, 55, 0.09);
      overflow: hidden;
    }

    .sq-progress--sm .sq-progress-track {
      height: 6px;
    }

    .sq-progress--lg .sq-progress-track {
      height: 14px;
    }

    .sq-progress-fill {
      height: 100%;
      width: 0%;
      min-width: 0;
      border-radius: 999px;
      background: linear-gradient(90deg, #2d5a4c 0%, #487d6c 100%);
      transition:
        width 380ms cubic-bezier(0.22, 1, 0.36, 1),
        background-color 240ms ease;
      will-change: width;
    }

    /* Contextual Fill Colors */
    .sq-progress--status-empty .sq-progress-fill {
      background: #94a3b8;
    }

    .sq-progress--status-almost .sq-progress-fill {
      background: linear-gradient(90deg, #2d5a4c 0%, #6d8c63 58%, #b79c6b 100%);
    }

    .sq-progress--status-completed .sq-progress-fill {
      background: linear-gradient(90deg, #1f5c43 0%, #2d5a4c 55%, #b79c6b 100%);
    }

    /* Explicit Tone Overrides */
    .sq-progress--tone-emerald .sq-progress-fill {
      background: linear-gradient(90deg, #2d5a4c 0%, #487d6c 100%);
    }

    .sq-progress--tone-gold .sq-progress-fill {
      background: linear-gradient(90deg, #9a7d46 0%, #c6ab77 100%);
    }

    .sq-progress--tone-terracotta .sq-progress-fill {
      background: linear-gradient(90deg, #a64429 0%, #c97a63 100%);
    }

    .sq-progress--tone-neutral .sq-progress-fill {
      background: #64748b;
    }

    /* Variant 2: Segmented Step Progress */
    .sq-progress-segments {
      display: grid;
      grid-template-columns: repeat(var(--sq-segment-count, 10), minmax(0, 1fr));
      gap: 0.32rem;
      width: 100%;
    }

    .sq-progress--sm .sq-progress-segments {
      gap: 0.22rem;
    }

    .sq-progress-segment {
      height: 10px;
      border-radius: 999px;
      background: rgba(31, 41, 55, 0.1);
      transition:
        background-color 260ms ease,
        transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .sq-progress--sm .sq-progress-segment {
      height: 6px;
    }

    .sq-progress--lg .sq-progress-segment {
      height: 14px;
    }

    .sq-progress-segment.is-filled {
      background: #2d5a4c;
    }

    .sq-progress--status-almost .sq-progress-segment.is-filled {
      background: #477868;
    }

    .sq-progress--status-completed .sq-progress-segment.is-filled {
      background: linear-gradient(90deg, #235847 0%, #b79c6b 100%);
    }

    .sq-progress--tone-gold .sq-progress-segment.is-filled {
      background: #a5874f;
    }

    .sq-progress--tone-terracotta .sq-progress-segment.is-filled {
      background: #b55337;
    }

    /* Variant 3: Circular Ring Progress */
    .sq-progress--ring {
      display: flex;
      align-items: center;
      gap: 0.9rem;
    }

    .sq-progress-ring-box {
      position: relative;
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .sq-progress-ring-svg {
      display: block;
      transform: rotate(-90deg);
    }

    .sq-progress-ring-track {
      fill: none;
      stroke: rgba(31, 41, 55, 0.1);
    }

    .sq-progress-ring-arc {
      fill: none;
      stroke: #2d5a4c;
      stroke-linecap: round;
      transition:
        stroke-dashoffset 400ms cubic-bezier(0.22, 1, 0.36, 1),
        stroke 240ms ease;
    }

    .sq-progress--status-empty .sq-progress-ring-arc {
      stroke: #94a3b8;
    }

    .sq-progress--status-almost .sq-progress-ring-arc {
      stroke: #8a6d36;
    }

    .sq-progress--status-completed .sq-progress-ring-arc {
      stroke: #1f5c43;
    }

    .sq-progress--tone-gold .sq-progress-ring-arc {
      stroke: #a5874f;
    }

    .sq-progress--tone-terracotta .sq-progress-ring-arc {
      stroke: #b55337;
    }

    .sq-progress-ring-center {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.82rem;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: #182226;
    }

    .sq-progress--sm .sq-progress-ring-center {
      font-size: 0.7rem;
    }

    .sq-progress--lg .sq-progress-ring-center {
      font-size: 0.96rem;
    }

    .sq-progress-ring-details {
      min-width: 0;
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    /* Footer / Status Row */
    .sq-progress-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.6rem;
      margin-top: 0.45rem;
      font-size: 0.78rem;
      color: #5b6770;
    }

    .sq-progress-status-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.32rem;
      padding: 0.16rem 0.55rem;
      border-radius: 999px;
      font-size: 0.74rem;
      font-weight: 600;
      border: 1px solid rgba(31, 41, 55, 0.1);
      background: rgba(255, 255, 255, 0.75);
      color: #4b5563;
    }

    .sq-progress--status-normal .sq-progress-status-badge {
      background: rgba(45, 90, 76, 0.08);
      border-color: rgba(45, 90, 76, 0.2);
      color: #2d5a4c;
    }

    .sq-progress--status-almost .sq-progress-status-badge {
      background: rgba(183, 156, 107, 0.14);
      border-color: rgba(183, 156, 107, 0.32);
      color: #7c6233;
    }

    .sq-progress--status-completed .sq-progress-status-badge {
      background: rgba(31, 92, 67, 0.12);
      border-color: rgba(31, 92, 67, 0.28);
      color: #1f5c43;
    }

    @media (max-width: 540px) {
      .sq-progress--card {
        padding: 0.85rem 0.95rem;
        border-radius: 14px;
      }

      .sq-progress-header {
        flex-wrap: wrap;
        gap: 0.35rem 0.75rem;
      }

      .sq-progress-metrics {
        margin-left: auto;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .sq-progress-fill,
      .sq-progress-segment,
      .sq-progress-ring-arc {
        transition: none !important;
      }
    }
  `;

  document.head.appendChild(style);
}


/* =========================================================
   4. NORMALIZE OPTIONS & HTML RENDERING
========================================================= */

function normalizeProgressOptions(rawOptions = {}, previousOptions = null) {
  const input =
    typeof rawOptions === 'number'
      ? { percent: rawOptions }
      : (rawOptions && typeof rawOptions === 'object' && !Array.isArray(rawOptions)
        ? rawOptions
        : {});

  const base = previousOptions || {};
  const merged = { ...base, ...input };

  const valueCandidate =
    merged.value !== undefined
      ? merged.value
      : merged.current !== undefined
        ? merged.current
        : merged.completed !== undefined
          ? merged.completed
          : null;

  const targetCandidate =
    merged.target !== undefined
      ? merged.target
      : merged.max !== undefined
        ? merged.max
        : merged.total !== undefined
          ? merged.total
          : null;

  const percentCandidate =
    merged.percent !== undefined
      ? merged.percent
      : merged.percentage !== undefined
        ? merged.percentage
        : null;

  const parsedTarget = parseFiniteNumber(targetCandidate);
  const parsedValue = parseFiniteNumber(valueCandidate);
  const showValues =
    typeof merged.showValues === 'boolean'
      ? merged.showValues
      : (parsedTarget !== null && parsedTarget > 0 && parsedValue !== null);

  return {
    id: merged.id ? String(merged.id).trim() : null,
    variant: normalizeVariant(merged.variant),
    size: normalizeSize(merged.size),
    tone: normalizeTone(merged.tone),
    card: Boolean(merged.card),
    title:
      merged.title !== undefined && merged.title !== null
        ? String(merged.title).trim()
        : merged.label !== undefined && merged.label !== null
          ? String(merged.label).trim()
          : '',
    subtitle:
      merged.subtitle !== undefined && merged.subtitle !== null
        ? String(merged.subtitle).trim()
        : merged.description !== undefined && merged.description !== null
          ? String(merged.description).trim()
          : '',
    ariaLabel:
      merged.ariaLabel !== undefined && merged.ariaLabel !== null
        ? String(merged.ariaLabel).trim()
        : '',
    value: parsedValue,
    target: parsedTarget,
    percent: parseFiniteNumber(percentCandidate),
    unit:
      merged.unit !== undefined && merged.unit !== null
        ? String(merged.unit).trim()
        : '',
    segments: parseFiniteNumber(merged.segments),
    almostThreshold: parseFiniteNumber(merged.almostThreshold) ?? 70,
    clampValueToTarget: Boolean(merged.clampValueToTarget),
    showPercentage: merged.showPercentage !== false,
    showValues,
    showStatus: Boolean(merged.showStatus),
    emptyText:
      merged.emptyText !== undefined && merged.emptyText !== null
        ? String(merged.emptyText).trim()
        : '',
    completedText:
      merged.completedText !== undefined && merged.completedText !== null
        ? String(merged.completedText).trim()
        : '',
    valueFormatter:
      typeof merged.valueFormatter === 'function' ? merged.valueFormatter : null,
    className: merged.className ? String(merged.className).trim() : ''
  };
}

function buildRootClasses(config, state) {
  return [
    'sq-progress',
    `sq-progress--${config.variant}`,
    `sq-progress--${config.size}`,
    `sq-progress--status-${state.status}`,
    config.tone !== 'auto' ? `sq-progress--tone-${config.tone}` : '',
    config.card ? 'sq-progress--card' : '',
    config.className
  ].filter(Boolean).join(' ');
}

function buildAriaValueText(config, state) {
  if (state.valueText && config.showPercentage) {
    return `${state.percent}% (${state.valueText})`;
  }
  if (state.valueText) {
    return state.valueText;
  }
  return `${state.percent}%`;
}

function buildLinearBodyHTML(config, state) {
  const showHeader =
    Boolean(config.title) ||
    Boolean(config.subtitle) ||
    (config.showValues && Boolean(state.valueText)) ||
    config.showPercentage;

  const ariaLabel = config.ariaLabel || config.title || 'Kemajuan belajar';
  const ariaValueText = buildAriaValueText(config, state);

  let visualHTML = '';

  if (config.variant === 'segmented') {
    const segmentCount = resolveSegmentCount(config, state);
    const filledCount =
      state.hasValidTarget &&
      Number.isInteger(state.target) &&
      state.target === segmentCount &&
      state.rawValue !== null
        ? Math.min(segmentCount, Math.max(0, Math.round(state.rawValue)))
        : Math.round((state.percent / 100) * segmentCount);

    const segmentsMarkup = Array.from({ length: segmentCount }, (_, index) => {
      const filledClass = index < filledCount ? ' is-filled' : '';
      return `<span class="sq-progress-segment${filledClass}" data-sq-progress-segment="${index}"></span>`;
    }).join('');

    visualHTML = `
      <div
        class="sq-progress-segments"
        style="--sq-segment-count: ${segmentCount};"
        role="progressbar"
        aria-label="${escapeHTML(ariaLabel)}"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow="${state.percent}"
        aria-valuetext="${escapeHTML(ariaValueText)}"
        data-sq-progress-bar
      >
        ${segmentsMarkup}
      </div>
    `;
  } else {
    visualHTML = `
      <div
        class="sq-progress-track"
        role="progressbar"
        aria-label="${escapeHTML(ariaLabel)}"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow="${state.percent}"
        aria-valuetext="${escapeHTML(ariaValueText)}"
        data-sq-progress-bar
      >
        <div
          class="sq-progress-fill"
          data-sq-progress-fill
          style="width: ${state.percent}%;"
        ></div>
      </div>
    `;
  }

  return `
    ${
      showHeader
        ? `<div class="sq-progress-header">
            <div class="sq-progress-heading">
              ${config.title ? `<p class="sq-progress-title" data-sq-progress-title>${escapeHTML(config.title)}</p>` : ''}
              ${config.subtitle ? `<p class="sq-progress-subtitle" data-sq-progress-subtitle>${escapeHTML(config.subtitle)}</p>` : ''}
            </div>
            <div class="sq-progress-metrics">
              ${
                config.showValues && state.valueText
                  ? `<span class="sq-progress-values" data-sq-progress-values>${escapeHTML(state.valueText)}</span>`
                  : ''
              }
              ${
                config.showPercentage
                  ? `<span class="sq-progress-percent" data-sq-progress-percent>${state.percent}%</span>`
                  : ''
              }
            </div>
          </div>`
        : ''
    }

    ${visualHTML}

    ${
      config.showStatus
        ? `<div class="sq-progress-footer">
            <span class="sq-progress-status-badge" data-sq-progress-status>
              ${state.status === 'completed' ? '✓ ' : ''}${escapeHTML(state.statusLabel)}
            </span>
          </div>`
        : ''
    }
  `;
}

function buildRingBodyHTML(config, state) {
  const dim = RING_DIMENSIONS[config.size] || RING_DIMENSIONS.md;
  const radius = (dim.size - dim.stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - state.percent / 100);
  const centerCoord = dim.size / 2;

  const ariaLabel = config.ariaLabel || config.title || 'Kemajuan belajar';
  const ariaValueText = buildAriaValueText(config, state);
  const centerLabel = config.showPercentage
    ? `${state.percent}%`
    : (state.valueText || `${state.percent}%`);

  return `
    <div
      class="sq-progress-ring-box"
      style="width: ${dim.size}px; height: ${dim.size}px;"
      role="progressbar"
      aria-label="${escapeHTML(ariaLabel)}"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow="${state.percent}"
      aria-valuetext="${escapeHTML(ariaValueText)}"
      data-sq-progress-bar
    >
      <svg
        class="sq-progress-ring-svg"
        width="${dim.size}"
        height="${dim.size}"
        viewBox="0 0 ${dim.size} ${dim.size}"
        aria-hidden="true"
      >
        <circle
          class="sq-progress-ring-track"
          cx="${centerCoord}"
          cy="${centerCoord}"
          r="${radius.toFixed(2)}"
          stroke-width="${dim.stroke}"
        ></circle>
        <circle
          class="sq-progress-ring-arc"
          data-sq-progress-ring-arc
          cx="${centerCoord}"
          cy="${centerCoord}"
          r="${radius.toFixed(2)}"
          stroke-width="${dim.stroke}"
          stroke-dasharray="${circumference.toFixed(2)}"
          stroke-dashoffset="${dashOffset.toFixed(2)}"
        ></circle>
      </svg>
      <span class="sq-progress-ring-center" data-sq-progress-percent>
        ${escapeHTML(centerLabel)}
      </span>
    </div>

    ${
      config.title || config.subtitle || (config.showValues && state.valueText) || config.showStatus
        ? `<div class="sq-progress-ring-details">
            ${config.title ? `<p class="sq-progress-title" data-sq-progress-title>${escapeHTML(config.title)}</p>` : ''}
            ${config.subtitle ? `<p class="sq-progress-subtitle" data-sq-progress-subtitle>${escapeHTML(config.subtitle)}</p>` : ''}
            ${
              config.showValues && state.valueText
                ? `<span class="sq-progress-values" data-sq-progress-values>${escapeHTML(state.valueText)}</span>`
                : ''
            }
            ${
              config.showStatus
                ? `<div>
                    <span class="sq-progress-status-badge" data-sq-progress-status>
                      ${state.status === 'completed' ? '✓ ' : ''}${escapeHTML(state.statusLabel)}
                    </span>
                  </div>`
                : ''
            }
          </div>`
        : ''
    }
  `;
}

export function createProgressBarHTML(rawOptions = {}) {
  const config = normalizeProgressOptions(rawOptions);
  const state = computeProgressState(config);
  const rootClasses = buildRootClasses(config, state);
  const idAttr = config.id ? ` id="${escapeHTML(config.id)}"` : '';
  const innerHTML =
    config.variant === 'ring'
      ? buildRingBodyHTML(config, state)
      : buildLinearBodyHTML(config, state);

  return `
    <div${idAttr} class="${escapeHTML(rootClasses)}" data-sq-progress-root>
      ${innerHTML}
    </div>
  `;
}


/* =========================================================
   5. CREATE PROGRESS BAR COMPONENT INSTANCE
========================================================= */

export function createProgressBar(initialOptions = {}) {
  let config = normalizeProgressOptions(initialOptions);
  let state = computeProgressState(config);
  const uid = ++progressSequence;

  let element = null;
  let hostContainer = null;

  function renderFullElement() {
    ensureProgressBarStyles();

    if (!element) {
      element = document.createElement('div');
      element.dataset.sqProgressUid = String(uid);
    }

    if (config.id) {
      element.id = config.id;
    } else {
      element.removeAttribute('id');
    }

    element.className = buildRootClasses(config, state);
    element.innerHTML =
      config.variant === 'ring'
        ? buildRingBodyHTML(config, state)
        : buildLinearBodyHTML(config, state);
  }

  function patchElementInPlace() {
    if (!element) return;

    element.className = buildRootClasses(config, state);

    const ariaLabel = config.ariaLabel || config.title || 'Kemajuan belajar';
    const ariaValueText = buildAriaValueText(config, state);

    const barEl = element.querySelector('[data-sq-progress-bar]');
    if (barEl) {
      barEl.setAttribute('aria-label', ariaLabel);
      barEl.setAttribute('aria-valuenow', String(state.percent));
      barEl.setAttribute('aria-valuetext', ariaValueText);
    }

    const titleEl = element.querySelector('[data-sq-progress-title]');
    if (titleEl && config.title) {
      titleEl.textContent = config.title;
    }

    const subtitleEl = element.querySelector('[data-sq-progress-subtitle]');
    if (subtitleEl && config.subtitle) {
      subtitleEl.textContent = config.subtitle;
    }

    const valuesEl = element.querySelector('[data-sq-progress-values]');
    if (valuesEl) {
      valuesEl.textContent = state.valueText;
    }

    const percentEl = element.querySelector('[data-sq-progress-percent]');
    if (percentEl) {
      percentEl.textContent =
        config.variant === 'ring' && !config.showPercentage
          ? (state.valueText || `${state.percent}%`)
          : `${state.percent}%`;
    }

    const statusEl = element.querySelector('[data-sq-progress-status]');
    if (statusEl) {
      statusEl.textContent = `${state.status === 'completed' ? '✓ ' : ''}${state.statusLabel}`;
    }

    if (config.variant === 'horizontal') {
      const fillEl = element.querySelector('[data-sq-progress-fill]');
      if (fillEl) {
        fillEl.style.width = `${state.percent}%`;
      }
    } else if (config.variant === 'segmented') {
      const segments = element.querySelectorAll('[data-sq-progress-segment]');
      const segmentCount = segments.length;
      const filledCount =
        state.hasValidTarget &&
        Number.isInteger(state.target) &&
        state.target === segmentCount &&
        state.rawValue !== null
          ? Math.min(segmentCount, Math.max(0, Math.round(state.rawValue)))
          : Math.round((state.percent / 100) * segmentCount);

      segments.forEach((seg, index) => {
        seg.classList.toggle('is-filled', index < filledCount);
      });
    } else if (config.variant === 'ring') {
      const arcEl = element.querySelector('[data-sq-progress-ring-arc]');
      if (arcEl) {
        const dim = RING_DIMENSIONS[config.size] || RING_DIMENSIONS.md;
        const radius = (dim.size - dim.stroke) / 2;
        const circumference = 2 * Math.PI * radius;
        const dashOffset = circumference * (1 - state.percent / 100);
        arcEl.style.strokeDasharray = circumference.toFixed(2);
        arcEl.style.strokeDashoffset = dashOffset.toFixed(2);
      }
    }
  }

  function mount(targetContainer) {
    if (!hasDOM()) {
      return instance;
    }

    const resolved = resolveTargetElement(targetContainer);
    if (!resolved) {
      throw new Error('Target container untuk komponen progress bar tidak ditemukan.');
    }

    hostContainer = resolved;
    renderFullElement();

    if (element.parentNode !== hostContainer) {
      hostContainer.appendChild(element);
    }

    return instance;
  }

  function update(nextOptions = {}) {
    const prevVariant = config.variant;
    const prevSize = config.size;
    const prevTitle = Boolean(config.title);
    const prevSubtitle = Boolean(config.subtitle);
    const prevShowValues = config.showValues;
    const prevShowPercentage = config.showPercentage;
    const prevShowStatus = config.showStatus;
    const prevSegmentCount = resolveSegmentCount(config, state);

    config = normalizeProgressOptions(nextOptions, config);
    state = computeProgressState(config);

    if (!element) {
      return instance;
    }

    const nextSegmentCount = resolveSegmentCount(config, state);
    const structuralChange =
      prevVariant !== config.variant ||
      prevSize !== config.size ||
      prevTitle !== Boolean(config.title) ||
      prevSubtitle !== Boolean(config.subtitle) ||
      prevShowValues !== config.showValues ||
      prevShowPercentage !== config.showPercentage ||
      prevShowStatus !== config.showStatus ||
      (config.variant === 'segmented' && prevSegmentCount !== nextSegmentCount);

    if (structuralChange) {
      renderFullElement();
    } else {
      patchElementInPlace();
    }

    return instance;
  }

  function setValue(value, target = undefined) {
    return update({
      value,
      ...(target !== undefined ? { target } : {})
    });
  }

  function setProgress(percent) {
    return update({
      value: null,
      target: null,
      percent
    });
  }

  function reset() {
    return update({
      value: config.hasValidTarget || config.value !== null ? 0 : null,
      percent: 0
    });
  }

  function destroy() {
    if (element && element.parentNode) {
      element.parentNode.removeChild(element);
    }
    element = null;
    hostContainer = null;
  }

  const instance = {
    get html() {
      ensureProgressBarStyles();
      return createProgressBarHTML(config);
    },
    mount,
    update,
    setValue,
    setProgress,
    reset,
    destroy,
    getState: () => ({ ...state }),
    getElement: () => element
  };

  return instance;
}

export function renderProgressBar(targetContainer, options = {}) {
  const bar = createProgressBar(options);
  bar.mount(targetContainer);
  return bar;
}


/* =========================================================
   6. EXPORT OBJECT
========================================================= */

export const progressBar = {
  create: createProgressBar,
  html: createProgressBarHTML,
  render: renderProgressBar
};

export default progressBar;