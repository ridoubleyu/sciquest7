/* =========================================================
   SCIQUEST 7
   REUSABLE SECTION HEADING COMPONENT

1. HTML Escaping
2. Configuration Validation
3. Eyebrow Renderer
4. Title Renderer
5. Description Renderer
6. Section Heading Renderer

   Used by:
- Homepage
- Material Pages
- Quiz
- Profile
========================================================= */


/* =========================================================
1. HTML ESCAPING
========================================================= */

function escapeHTML(value) {

  return String(value ?? '').replace(
    /[&<>"']/g,
    (character) => {

      const entities = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      };

      return entities[character];

    }
  );

}


/* =========================================================
02. CONFIGURATION VALIDATION
========================================================= */

const VALID_ALIGNMENTS = [
  'left',
  'center',
  'right',
];


const VALID_HEADING_LEVELS = [
  1,
  2,
  3,
  4,
  5,
];


function validateHeadingConfig(config) {

  if (!config || typeof config !== 'object') {

    throw new TypeError(
      'SciQuest 7: Konfigurasi section heading tidak valid.'
    );

  }


  if (
    typeof config.title !== 'string' ||
    !config.title.trim()
  ) {

    throw new Error(
      'SciQuest 7: Judul section wajib diisi.'
    );

  }


  const alignment = config.align ?? 'left';

  if (!VALID_ALIGNMENTS.includes(alignment)) {

    throw new Error(
      `SciQuest 7: Alignment "${alignment}" tidak tersedia.`
    );

  }


  const level = config.level ?? 2;

  if (!VALID_HEADING_LEVELS.includes(level)) {

    throw new Error(
      `SciQuest 7: Heading level "${level}" tidak didukung.`
    );

  }


  return true;

}


/* =========================================================
03. EYEBROW RENDERER
========================================================= */

function renderEyebrow(eyebrow) {

  if (
    typeof eyebrow !== 'string' ||
    !eyebrow.trim()
  ) {

    return '';

  }


  return `

    <span class="sq-eyebrow sq-section-eyebrow sq-animate-up">

      <span
        class="sq-section-eyebrow-mark sq-glow-beacon"
        aria-hidden="true"
      ></span>

      ${escapeHTML(eyebrow)}

    </span>

  `;

}


/* =========================================================
04. TITLE RENDERER
========================================================= */

function renderTitle({
  title,
  level,
  id,
  titleClass,
}) {

  const safeTitle = escapeHTML(title);

  const safeId = escapeHTML(id);

  const safeClass = escapeHTML(titleClass);


  return `

    <h${level}
      class="sq-section-heading-title sq-animate-up sq-3d-depth-1 ${safeClass}"
      id="${safeId}"
    >

      ${safeTitle}

    </h${level}>

  `;

}


/* =========================================================
05. DESCRIPTION RENDERER
========================================================= */

function renderDescription(description) {

  if (
    typeof description !== 'string' ||
    !description.trim()
  ) {

    return '';

  }


  return `

    <p class="sq-section-heading-description sq-animate-up">

      ${escapeHTML(description)}

    </p>

  `;

}


/* =========================================================
06. SECTION HEADING RENDERER
========================================================= */

/**
 * Membuat komponen section heading SciQuest 7.
 *
 * @param {Object} config
 * @param {string} config.eyebrow
 * @param {string} config.title
 * @param {string} config.description
 * @param {'left'|'center'|'right'} config.align
 * @param {number} config.level
 * @param {string} config.id
 * @param {string} config.className
 * @param {string} config.titleClass
 *
 * @returns {string} HTML section heading.
 */

export function createSectionHeading(config) {

  validateHeadingConfig(config);


  const {

    eyebrow = '',

    title,

    description = '',

    align = 'left',

    level = 2,

    id = 'sq-section-heading-title',

    className = '',

    titleClass = '',

  } = config;


  // Generate alignment class.
  const alignmentClass = align === 'center'
    ? 'sq-section-heading--center'
    : align === 'right'
      ? 'sq-section-heading--right'
      : 'sq-section-heading--left';


  // Generate additional class.
  const extraClass = escapeHTML(className);


  // Generate component parts.
  const eyebrowHTML = renderEyebrow(eyebrow);


  const titleHTML = renderTitle({

    title,

    level,

    id,

    titleClass,

  });


  const descriptionHTML = renderDescription(
    description
  );


  // Return complete section heading.
  return `

    <div
      class="
        sq-section-heading
        ${alignmentClass}
        sq-3d-scene
        sq-stagger
        ${extraClass}
      "
      data-sq-section-heading
    >

      ${eyebrowHTML}

      ${titleHTML}

      ${descriptionHTML}

    </div>

  `;

}


/* =========================================================
07. CONVENIENCE RENDERERS
========================================================= */

/**
 * Section heading centered.
 */

export function createCenteredSectionHeading(config) {

  return createSectionHeading({

    ...config,

    align: 'center',

  });

}


/**
 * Section heading aligned left.
 */

export function createLeftSectionHeading(config) {

  return createSectionHeading({

    ...config,

    align: 'left',

  });

}


/* =========================================================
   END OF SCIQUEST 7 SECTION HEADING COMPONENT
========================================================= */