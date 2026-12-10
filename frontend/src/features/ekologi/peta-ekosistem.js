/* =========================================================
   SCIQUEST 7
   ECOSYSTEM EXPLORATION MAP
   File: src/features/ekologi/peta-ekosistem.js
========================================================= */


/* =========================================================
   UTILITIES
========================================================= */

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


function createSlug(value) {
  return String(value ?? 'ekosistem')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}


function getArray(value) {
  return Array.isArray(value) ? value : [];
}


function getDisplayName(value) {
  if (typeof value === 'string' || typeof value === 'number') {
    return String(value);
  }

  if (!value || typeof value !== 'object') {
    return '';
  }

  return (
    value.name ||
    value.commonName ||
    value.label ||
    value.title ||
    value.scientificName ||
    ''
  );
}


function normalizeList(value) {
  return getArray(value)
    .map(getDisplayName)
    .filter(Boolean);
}


function normalizeCoordinate(value, fallback) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return fallback;
  }

  return Math.min(92, Math.max(8, number));
}


/* =========================================================
   MAP COORDINATES
   Posisi penanda dalam satuan persen.
========================================================= */

const DEFAULT_COORDINATES = [
  { x: 20, y: 45 },
  { x: 43, y: 27 },
  { x: 66, y: 53 },
  { x: 83, y: 30 },
  { x: 34, y: 73 },
  { x: 75, y: 76 }
];


function getMapPosition(ecosystem, index) {
  const fallback =
    DEFAULT_COORDINATES[index % DEFAULT_COORDINATES.length];

  const position =
    ecosystem.mapPosition ||
    ecosystem.position ||
    ecosystem.coordinates ||
    {};

  const x = Array.isArray(position)
    ? position[0]
    : position.x ?? position.left;

  const y = Array.isArray(position)
    ? position[1]
    : position.y ?? position.top;

  return {
    x: normalizeCoordinate(x, fallback.x),
    y: normalizeCoordinate(y, fallback.y)
  };
}


/* =========================================================
   DATA NORMALIZATION
========================================================= */

function normalizeEcosystem(rawEcosystem, index) {
  const ecosystem = rawEcosystem || {};

  const name =
    ecosystem.name ||
    ecosystem.title ||
    ecosystem.label ||
    `Ekosistem ${index + 1}`;

  const id = String(
    ecosystem.id ||
    ecosystem.slug ||
    createSlug(name)
  );

  const description =
    ecosystem.description ||
    ecosystem.overview ||
    ecosystem.summary ||
    'Ekosistem ini memiliki hubungan antara makhluk hidup dan lingkungan fisiknya.';

  const ecosystemType =
    ecosystem.type ||
    ecosystem.biome ||
    ecosystem.ecosystemType ||
    ecosystem.category ||
    'Ekosistem';

  const organisms = normalizeList(
    ecosystem.organisms ||
    ecosystem.species ||
    ecosystem.organismList ||
    []
  );

  const characteristics = normalizeList(
    ecosystem.characteristics ||
    ecosystem.features ||
    ecosystem.highlights ||
    []
  );

  const location =
    ecosystem.location ||
    ecosystem.region ||
    ecosystem.area ||
    'Berbagai wilayah di alam';

  const climate =
    ecosystem.climate ||
    ecosystem.weather ||
    ecosystem.environment ||
    '';

  const visual =
    ecosystem.visual ||
    ecosystem.icon ||
    '';

  const position = getMapPosition(ecosystem, index);

  return {
    id,
    name,
    description,
    ecosystemType,
    location,
    climate,
    visual,
    organisms,
    characteristics,
    position,
    original: ecosystem
  };
}


/* =========================================================
   VISUAL MAP ARTWORK
========================================================= */

function createMapArtwork() {
  return `
    <svg
      class="sq-ekologi-map-artwork"
      viewBox="0 0 1000 560"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Ilustrasi lanskap pegunungan, hutan, sungai, dan lingkungan alami"
    >

      <defs>
        <linearGradient id="sq-map-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#BFD5C9"/>
          <stop offset="100%" stop-color="#DDE8D8"/>
        </linearGradient>

        <linearGradient id="sq-map-water" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#9BCBC0"/>
          <stop offset="100%" stop-color="#568F88"/>
        </linearGradient>

        <linearGradient id="sq-map-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#91AB81"/>
          <stop offset="100%" stop-color="#526F56"/>
        </linearGradient>

        <filter id="sq-map-soft-shadow">
          <feGaussianBlur stdDeviation="10"/>
        </filter>
      </defs>


      <!-- SKY -->

      <rect
        width="1000"
        height="560"
        fill="url(#sq-map-sky)"
      />

      <circle
        cx="800"
        cy="100"
        r="54"
        fill="#F1DFA8"
        opacity=".85"
      />

      <circle
        cx="800"
        cy="100"
        r="75"
        fill="#F1DFA8"
        opacity=".17"
        filter="url(#sq-map-soft-shadow)"
      />


      <!-- CLOUDS -->

      <g fill="#F5F5EA" opacity=".75">
        <ellipse cx="160" cy="105" rx="60" ry="18"/>
        <ellipse cx="195" cy="95" rx="35" ry="25"/>
        <ellipse cx="230" cy="108" rx="45" ry="16"/>

        <ellipse cx="590" cy="145" rx="53" ry="15"/>
        <ellipse cx="620" cy="133" rx="32" ry="23"/>
        <ellipse cx="650" cy="146" rx="39" ry="14"/>
      </g>


      <!-- DISTANT MOUNTAINS -->

      <path
        d="M0 300 L145 120 L260 270 L390 90 L570 295 L720 135 L900 285 L1000 190 L1000 560 L0 560Z"
        fill="#98AF9C"
        opacity=".8"
      />

      <path
        d="M390 90 L430 155 L395 140 L375 171 L350 142Z"
        fill="#EEF0E7"
      />

      <path
        d="M720 135 L765 194 L730 174 L708 205 L687 175Z"
        fill="#F1F1E8"
      />


      <!-- HILLS -->

      <path
        d="M0 320 Q180 230 350 310 T700 300 T1000 280 L1000 560 L0 560Z"
        fill="#8AA77F"
      />

      <path
        d="M0 385 Q190 300 420 375 T780 340 T1000 365 L1000 560 L0 560Z"
        fill="#658764"
      />

      <path
        d="M0 445 Q170 390 350 430 T710 410 T1000 430 L1000 560 L0 560Z"
        fill="url(#sq-map-ground)"
      />


      <!-- RIVER -->

      <path
        d="M520 560
           Q485 480 550 430
           Q620 380 565 320
           Q530 280 590 240
           Q670 205 700 180
           Q620 245 650 305
           Q700 370 620 425
           Q560 475 610 560Z"
        fill="url(#sq-map-water)"
      />

      <path
        d="M555 560
           Q525 480 580 430
           Q650 375 590 320"
        stroke="#D5E9D9"
        stroke-width="4"
        fill="none"
        opacity=".65"
      />


      <!-- FOREST -->

      <g>
        <path d="M55 435 L85 295 L115 435Z" fill="#426A52"/>
        <path d="M70 380 L85 250 L100 380Z" fill="#557B5B"/>

        <path d="M130 455 L170 275 L210 455Z" fill="#355F49"/>
        <path d="M145 380 L170 245 L195 380Z" fill="#5A825E"/>

        <path d="M850 430 L885 280 L920 430Z" fill="#416B51"/>
        <path d="M865 360 L885 235 L905 360Z" fill="#638765"/>

        <path d="M910 455 L950 300 L990 455Z" fill="#315A46"/>
        <path d="M925 380 L950 255 L975 380Z" fill="#557F5A"/>
      </g>


      <!-- FOREGROUND DETAILS -->

      <g fill="#C2D1A8" opacity=".9">
        <circle cx="260" cy="480" r="5"/>
        <circle cx="285" cy="493" r="4"/>
        <circle cx="305" cy="478" r="6"/>
        <circle cx="760" cy="480" r="5"/>
        <circle cx="790" cy="493" r="4"/>
        <circle cx="815" cy="480" r="6"/>
      </g>

      <g stroke="#E5E9D5" stroke-width="2" opacity=".45">
        <path d="M320 525 Q360 510 395 525"/>
        <path d="M710 510 Q745 495 775 510"/>
        <path d="M100 510 Q130 495 160 510"/>
      </g>

    </svg>
  `;
}


/* =========================================================
   ECOSYSTEM DETAIL PANEL
========================================================= */

function createEcosystemDetail(ecosystem, index, total) {
  if (!ecosystem) {
    return `
      <div class="sq-ekologi-map-detail sq-ekologi-map-detail--empty">
        <p>Pilih salah satu wilayah pada peta untuk melihat informasinya.</p>
      </div>
    `;
  }

  const organismHTML = ecosystem.organisms.length
    ? ecosystem.organisms.map((organism) => `
        <span class="sq-ekologi-organism-tag">
          ${escapeHTML(organism)}
        </span>
      `).join('')
    : `
        <span class="sq-ekologi-detail-muted">
          Informasi organisme belum tersedia.
        </span>
      `;

  const characteristicsHTML = ecosystem.characteristics.length
    ? ecosystem.characteristics.map((item) => `
        <li>${escapeHTML(item)}</li>
      `).join('')
    : '';

  return `
    <div class="sq-ekologi-map-detail-content">

      <div class="sq-ekologi-detail-topline">
        <span class="sq-ekologi-detail-category">
          ${escapeHTML(ecosystem.ecosystemType)}
        </span>

        <span class="sq-ekologi-detail-index">
          ${String(index + 1).padStart(2, '0')}
          /
          ${String(total).padStart(2, '0')}
        </span>
      </div>

      <div class="sq-ekologi-detail-heading">
        <span class="sq-ekologi-detail-symbol" aria-hidden="true">
          ${escapeHTML(ecosystem.visual || '✳')}
        </span>

        <h4>${escapeHTML(ecosystem.name)}</h4>
      </div>

      <p class="sq-ekologi-detail-description">
        ${escapeHTML(ecosystem.description)}
      </p>


      <div class="sq-ekologi-detail-information">

        <div class="sq-ekologi-detail-info-item">
          <span class="sq-ekologi-info-label">
            LOKASI / WILAYAH
          </span>

          <strong>
            ${escapeHTML(ecosystem.location)}
          </strong>
        </div>

        ${ecosystem.climate ? `
          <div class="sq-ekologi-detail-info-item">
            <span class="sq-ekologi-info-label">
              KONDISI LINGKUNGAN
            </span>

            <strong>
              ${escapeHTML(ecosystem.climate)}
            </strong>
          </div>
        ` : ''}

      </div>


      ${characteristicsHTML ? `
        <div class="sq-ekologi-detail-characteristics">
          <span class="sq-ekologi-info-label">
            KARAKTERISTIK
          </span>

          <ul>
            ${characteristicsHTML}
          </ul>
        </div>
      ` : ''}


      <div class="sq-ekologi-detail-organisms">
        <span class="sq-ekologi-info-label">
          ORGANISME YANG DAPAT DITEMUKAN
        </span>

        <div class="sq-ekologi-organism-list">
          ${organismHTML}
        </div>
      </div>

    </div>
  `;
}


/* =========================================================
   MAP MARKERS
========================================================= */

function createMapMarkers(ecosystems, selectedId) {
  if (!ecosystems.length) {
    return '';
  }

  return ecosystems.map((ecosystem, index) => {
    const { x, y } = ecosystem.position;

    const isSelected = ecosystem.id === selectedId;

    return `
      <button
        type="button"
        class="
          sq-ekologi-map-marker
          ${isSelected ? 'is-active' : ''}
        "
        style="left: ${x}%; top: ${y}%;"
        data-map-id="${escapeHTML(ecosystem.id)}"
        aria-label="Pilih ${escapeHTML(ecosystem.name)}"
        aria-pressed="${isSelected}"
        title="${escapeHTML(ecosystem.name)}"
      >

        <span class="sq-ekologi-marker-pulse"></span>

        <span class="sq-ekologi-marker-number">
          ${String(index + 1).padStart(2, '0')}
        </span>

        <span class="sq-ekologi-marker-label">
          ${escapeHTML(ecosystem.name)}
        </span>

      </button>
    `;
  }).join('');
}


/* =========================================================
   COMPLETE MAP HTML
========================================================= */

function createMapHTML(ecosystems, selectedId) {
  if (!ecosystems.length) {
    return `
      <div class="sq-ekologi-map-empty">
        <span aria-hidden="true">✳</span>
        <p>Belum ada data ekosistem untuk ditampilkan.</p>
      </div>
    `;
  }

  const selectedIndex = ecosystems.findIndex(
    (ecosystem) => ecosystem.id === selectedId
  );

  const selectedEcosystem = ecosystems[selectedIndex];

  return `
    <section class="sq-ekologi-map-widget">

      <header class="sq-ekologi-map-widget-header">

        <div>
          <span class="sq-ekologi-map-kicker">
            ATLAS EKOLOGI
          </span>

          <h3>Peta Eksplorasi</h3>

          <p>
            Pilih penanda pada peta untuk mengenal
            setiap ekosistem.
          </p>
        </div>

        <div
          class="sq-ekologi-map-counter"
          data-map-counter
        >
          <strong>
            ${String(selectedIndex + 1).padStart(2, '0')}
          </strong>

          <span>
            / ${String(ecosystems.length).padStart(2, '0')}
            WILAYAH
          </span>
        </div>

      </header>


      <div class="sq-ekologi-map-layout">

        <!-- MAP CANVAS -->

        <div class="sq-ekologi-map-canvas">

          <div class="sq-ekologi-map-top-label">
            <span class="sq-ekologi-map-status-dot"></span>
            PETA LINGKUNGAN
          </div>

          ${createMapArtwork()}

          <div class="sq-ekologi-map-markers" role="group" aria-label="Titik lokasi ekosistem">
            ${createMapMarkers(ecosystems, selectedId)}
          </div>

          <div class="sq-ekologi-map-compass" aria-hidden="true">
            <span>N</span>
            <span class="sq-ekologi-compass-arrow">↑</span>
          </div>

          <div class="sq-ekologi-map-bottom-label">
            <span>SCIQUEST 7</span>
            <span>•</span>
            <span>JELAJAHI KEHIDUPAN</span>
          </div>

        </div>


        <!-- DETAIL PANEL -->

        <aside
          class="sq-ekologi-map-detail"
          data-map-detail
          aria-live="polite"
          aria-atomic="true"
        >
          ${createEcosystemDetail(
            selectedEcosystem,
            selectedIndex,
            ecosystems.length
          )}
        </aside>

      </div>


      <!-- MAP LEGEND -->

      <footer class="sq-ekologi-map-footer">

        <div class="sq-ekologi-map-legend">
          <span class="sq-ekologi-legend-marker"></span>
          <span>Wilayah yang dapat dieksplorasi</span>
        </div>

        <p>
          Pilih salah satu titik untuk membuka informasi.
        </p>

      </footer>

    </section>
  `;
}


/* =========================================================
   MAIN COMPONENT
========================================================= */

export function createEcosystemMap({
  ecosystems = [],
  onSelect = () => {}
} = {}) {

  let normalizedEcosystems = getArray(ecosystems)
    .map(normalizeEcosystem);

  let selectedId = normalizedEcosystems[0]?.id || null;

  let mountedContainer = null;


  /* -------------------------------------------------------
     GETTERS
  ------------------------------------------------------- */

  function getEcosystems() {
    return [...normalizedEcosystems];
  }


  function getSelectedEcosystem() {
    return normalizedEcosystems.find(
      (ecosystem) => ecosystem.id === selectedId
    ) || null;
  }


  function getSelectedIndex() {
    return normalizedEcosystems.findIndex(
      (ecosystem) => ecosystem.id === selectedId
    );
  }


  /* -------------------------------------------------------
     RENDER
  ------------------------------------------------------- */

  function render() {
    if (!mountedContainer) return;

    mountedContainer.innerHTML = createMapHTML(
      normalizedEcosystems,
      selectedId
    );
  }


  function focusMarker(id) {
    if (!mountedContainer || !id) return;

    const targetButton = mountedContainer.querySelector(
      `[data-map-id="${CSS.escape(String(id))}"]`
    );

    if (targetButton instanceof HTMLElement) {
      targetButton.focus();
    }
  }


  /* -------------------------------------------------------
     SELECT ECOSYSTEM
  ------------------------------------------------------- */

  function selectEcosystem(id, { focus = false } = {}) {
    const ecosystem = normalizedEcosystems.find(
      (item) => item.id === String(id)
    );

    if (!ecosystem) {
      return null;
    }

    selectedId = ecosystem.id;

    render();

    if (focus) {
      focusMarker(ecosystem.id);
    }

    onSelect(ecosystem.original, ecosystem);

    return ecosystem;
  }


  /* -------------------------------------------------------
     UPDATE DATASET
  ------------------------------------------------------- */

  function setEcosystems(nextEcosystems = []) {
    const previousSelectedId = selectedId;

    normalizedEcosystems = getArray(nextEcosystems)
      .map(normalizeEcosystem);

    const previousStillExists = normalizedEcosystems.some(
      (item) => item.id === previousSelectedId
    );

    selectedId = previousStillExists
      ? previousSelectedId
      : normalizedEcosystems[0]?.id || null;

    render();

    return getEcosystems();
  }


  /* -------------------------------------------------------
     EVENT DELEGATION (MOUSE & KEYBOARD)
  ------------------------------------------------------- */

  function handleMapClick(event) {
    const marker = event.target.closest('[data-map-id]');

    if (!marker || !mountedContainer?.contains(marker)) {
      return;
    }

    const ecosystemId = marker.getAttribute('data-map-id');

    selectEcosystem(ecosystemId);
  }


  function handleMapKeyDown(event) {
    const marker = event.target.closest('[data-map-id]');

    if (!marker || !mountedContainer?.contains(marker)) {
      return;
    }

    if (!normalizedEcosystems.length) {
      return;
    }

    const currentId = marker.getAttribute('data-map-id');
    const currentIndex = normalizedEcosystems.findIndex(
      (item) => item.id === currentId
    );

    if (currentIndex === -1) {
      return;
    }

    let nextIndex = null;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        nextIndex = (currentIndex + 1) % normalizedEcosystems.length;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        nextIndex =
          (currentIndex - 1 + normalizedEcosystems.length) %
          normalizedEcosystems.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = normalizedEcosystems.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();

    const nextEcosystem = normalizedEcosystems[nextIndex];
    if (nextEcosystem) {
      selectEcosystem(nextEcosystem.id, { focus: true });
    }
  }


  /* -------------------------------------------------------
     MOUNT
  ------------------------------------------------------- */

  function mount(container) {
    if (!container || typeof container.innerHTML !== 'string') {
      throw new Error(
        'Ecosystem map membutuhkan elemen container yang valid.'
      );
    }

    if (mountedContainer) {
      mountedContainer.removeEventListener(
        'click',
        handleMapClick
      );
      mountedContainer.removeEventListener(
        'keydown',
        handleMapKeyDown
      );
    }

    mountedContainer = container;

    render();

    mountedContainer.addEventListener(
      'click',
      handleMapClick
    );
    mountedContainer.addEventListener(
      'keydown',
      handleMapKeyDown
    );

    return {
      container: mountedContainer,
      selectedEcosystem: getSelectedEcosystem()
    };
  }


  /* -------------------------------------------------------
     DESTROY & UNMOUNT
  ------------------------------------------------------- */

  function destroy() {
    if (mountedContainer) {
      mountedContainer.removeEventListener(
        'click',
        handleMapClick
      );
      mountedContainer.removeEventListener(
        'keydown',
        handleMapKeyDown
      );

      mountedContainer.innerHTML = '';
      mountedContainer = null;
    }
  }


  /* -------------------------------------------------------
     PUBLIC API
  ------------------------------------------------------- */

  return {
    get html() {
      return createMapHTML(
        normalizedEcosystems,
        selectedId
      );
    },

    mount,
    destroy,
    unmount: destroy,

    selectEcosystem,
    setEcosystems,

    getEcosystems,
    getSelectedEcosystem,
    getSelectedIndex
  };
}