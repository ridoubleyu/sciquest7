/* =========================================================
   SCIQUEST 7
   INTERACTIVE FOOD WEB
   File: src/features/ekologi/jaring-makanan.js

   Arah panah:
   organisme yang dimakan -> organisme yang memakan
   ========================================================= */

import { createEcoOrganismSVG } from './eco-svg-atlas.js';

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


function toArray(value) {
  return Array.isArray(value) ? value : [];
}


function normalizeText(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase();
}


function getDisplayName(value) {
  if (typeof value === 'string' || typeof value === 'number') {
    return String(value);
  }

  if (value && typeof value === 'object') {
    return (
      value.name ||
      value.commonName ||
      value.label ||
      value.title ||
      value.id ||
      ''
    );
  }

  return '';
}


function toSlug(value) {
  return String(value ?? 'organisme')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}


/* =========================================================
   ROLE NORMALIZATION
========================================================= */

function normalizeRole(rawRole, organism = {}) {
  const combined = normalizeText([
    rawRole,
    organism.category,
    organism.group,
    organism.type,
    organism.roleType
  ].filter(Boolean).join(' '));

  if (
    combined.includes('produsen') ||
    combined.includes('producer') ||
    combined.includes('autotroph') ||
    combined.includes('autotrof')
  ) {
    return 'produsen';
  }

  if (
    combined.includes('pengurai') ||
    combined.includes('dekomposer') ||
    combined.includes('decomposer') ||
    combined.includes('detritivor') ||
    combined.includes('detritivore')
  ) {
    return 'pengurai';
  }

  return 'konsumen';
}


function getRoleLabel(role) {
  const labels = {
    produsen: 'Produsen',
    konsumen: 'Konsumen',
    pengurai: 'Pengurai'
  };

  return labels[role] || 'Organisme';
}


function getRoleDescription(role) {
  const descriptions = {
    produsen:
      'Organisme yang dapat menghasilkan bahan organik sendiri, umumnya melalui fotosintesis.',

    konsumen:
      'Organisme yang memperoleh energi dengan memakan organisme lain.',

    pengurai:
      'Organisme yang menguraikan sisa makhluk hidup menjadi zat sederhana yang dapat kembali ke lingkungan.'
  };

  return descriptions[role] || '';
}


function getRoleClass(role) {
  const classes = {
    produsen: 'sq-food-node--producer',
    konsumen: 'sq-food-node--consumer',
    pengurai: 'sq-food-node--decomposer'
  };

  return classes[role] || 'sq-food-node--consumer';
}


function getDefaultIcon() {
  return '';
}


/* =========================================================
   ORGANISM POSITIONING
========================================================= */

const DEFAULT_POSITIONS = [
  { x: 15, y: 72 },
  { x: 37, y: 36 },
  { x: 60, y: 70 },
  { x: 82, y: 35 },
  { x: 25, y: 24 },
  { x: 72, y: 82 },
  { x: 49, y: 20 },
  { x: 90, y: 72 },
  { x: 12, y: 45 },
  { x: 60, y: 43 },
  { x: 38, y: 85 },
  { x: 87, y: 15 }
];


function normalizePosition(position, index, role) {
  const fallback = DEFAULT_POSITIONS[
    index % DEFAULT_POSITIONS.length
  ];

  let rawX;
  let rawY;

  if (Array.isArray(position)) {
    rawX = position[0];
    rawY = position[1];
  } else if (position && typeof position === 'object') {
    rawX = position.x ?? position.left;
    rawY = position.y ?? position.top;
  }

  const x = Number(rawX);
  const y = Number(rawY);

  return {
    x: Number.isFinite(x)
      ? Math.min(90, Math.max(10, x))
      : fallback.x,

    y: Number.isFinite(y)
      ? Math.min(86, Math.max(14, y))
      : role === 'produsen'
        ? Math.min(82, fallback.y + 10)
        : role === 'pengurai'
          ? Math.min(86, fallback.y + 12)
          : fallback.y
  };
}


/* =========================================================
   NORMALIZE ORGANISM DATA
========================================================= */

function normalizeOrganism(rawOrganism, index) {
  const organism = rawOrganism || {};

  const name =
    organism.name ||
    organism.commonName ||
    organism.title ||
    organism.label ||
    `Organisme ${index + 1}`;

  const id = String(
    organism.id ||
    organism.slug ||
    toSlug(name)
  );

  const role = normalizeRole(
    organism.role ||
    organism.roleType ||
    organism.category ||
    organism.type,
    organism
  );

  const scientificName =
    organism.scientificName ||
    organism.latinName ||
    '';

  const description =
    organism.description ||
    organism.overview ||
    organism.summary ||
    `${name} merupakan bagian dari hubungan makan dan dimakan dalam ekosistem.`;

  const diet = organism.diet ||
    organism.food ||
    organism.foodSource ||
    organism.makanan ||
    '';

  const position = normalizePosition(
    organism.position ||
    organism.mapPosition ||
    organism.coordinates,
    index,
    role
  );

  return {
    id,
    name,
    scientificName,
    role,
    roleLabel: getRoleLabel(role),
    roleDescription: getRoleDescription(role),
    description,
    diet: Array.isArray(diet)
      ? diet.map(getDisplayName).join(', ')
      : getDisplayName(diet),
    icon: getDefaultIcon(role),
    position,
    facts: Array.isArray(organism.facts)
      ? organism.facts
      : [],
    original: organism
  };
}


/* =========================================================
   NORMALIZE FOOD RELATIONSHIPS
========================================================= */

function resolveOrganismId(reference, organisms) {
  if (reference === null || reference === undefined) {
    return null;
  }

  const referenceValue =
    typeof reference === 'object'
      ? reference.id || reference.name || reference.label
      : reference;

  const normalizedReference = normalizeText(referenceValue);

  const organism = organisms.find((item) => {
    return (
      normalizeText(item.id) === normalizedReference ||
      normalizeText(item.name) === normalizedReference
    );
  });

  return organism?.id || null;
}


function normalizeRelationship(rawRelationship, organisms, index) {
  const relationship = rawRelationship || {};

  const fromReference =
    relationship.from ||
    relationship.source ||
    relationship.prey ||
    relationship.food ||
    relationship.dari;

  const toReference =
    relationship.to ||
    relationship.target ||
    relationship.predator ||
    relationship.consumer ||
    relationship.ke;

  const from = resolveOrganismId(
    fromReference,
    organisms
  );

  const to = resolveOrganismId(
    toReference,
    organisms
  );

  if (!from || !to || from === to) {
    return null;
  }

  return {
    id: String(relationship.id || `relasi-${index + 1}`),
    from,
    to,
    label:
      relationship.label ||
      relationship.description ||
      'menjadi sumber makanan bagi',
    original: relationship
  };
}


/* =========================================================
   NORMALIZE FOOD WEB DATA
========================================================= */

function normalizeFoodWeb(rawFoodWeb, index) {
  const foodWeb = rawFoodWeb || {};

  const name =
    foodWeb.name ||
    foodWeb.title ||
    foodWeb.label ||
    `Jaring Makanan ${index + 1}`;

  const id = String(
    foodWeb.id ||
    foodWeb.slug ||
    toSlug(name)
  );

  const rawOrganisms = toArray(
    foodWeb.organisms ||
    foodWeb.nodes ||
    foodWeb.species ||
    foodWeb.aktor
  );

  const organisms = rawOrganisms.map(
    normalizeOrganism
  );

  const rawRelationships = toArray(
    foodWeb.relationships ||
    foodWeb.connections ||
    foodWeb.links ||
    foodWeb.relations ||
    foodWeb.hubungan
  );

  const relationships = rawRelationships
    .map((item, relationshipIndex) => {
      return normalizeRelationship(
        item,
        organisms,
        relationshipIndex
      );
    })
    .filter(Boolean);

  return {
    id,
    name,
    description:
      foodWeb.description ||
      foodWeb.overview ||
      `Amati bagaimana energi berpindah di dalam ${name.toLowerCase()}.`,

    organisms,
    relationships,

    original: foodWeb
  };
}


/* =========================================================
   MAP SVG RELATIONSHIP LINES
========================================================= */

function createRelationshipLines(web, selectedId) {
  const organismMap = new Map(web.organisms.map((organism) => [organism.id, organism]));
  if (!web.relationships.length) return '';
  return web.relationships.map((relationship, index) => {
    const from = organismMap.get(relationship.from);
    const to = organismMap.get(relationship.to);
    if (!from || !to) return '';
    const x1 = from.position.x * 10, y1 = from.position.y * 5.5;
    const x2 = to.position.x * 10, y2 = to.position.y * 5.5;
    const bend = (x2 - x1) * .36;
    const c1x = x1 + bend, c2x = x2 - bend;
    const c1y = y1 + (y2 - y1) * .08 - 20;
    const c2y = y2 - (y2 - y1) * .08 + 20;
    const path = 'M ' + x1 + ' ' + y1 + ' C ' + c1x + ' ' + c1y + ', ' + c2x + ' ' + c2y + ', ' + x2 + ' ' + y2;
    const pathId = 'sq-food-route-' + toSlug(web.id + '-' + relationship.id + '-' + index);
    const isRelated = Boolean(selectedId && (relationship.from === selectedId || relationship.to === selectedId));
    const isDimmed = Boolean(selectedId && !isRelated);
    return '<path id="' + escapeHTML(pathId) + '" class="sq-food-relationship-line ' +
      (isRelated ? 'is-related ' : '') + (isDimmed ? 'is-dimmed' : '') +
      '" d="' + path + '" marker-end="url(#sq-food-arrow)"><title>' +
      escapeHTML(from.name) + ' ' + escapeHTML(relationship.label) + ' ' + escapeHTML(to.name) +
      '</title></path>' +
      '<circle class="sq-food-energy-dot ' + (isDimmed ? 'is-dimmed' : '') + '" r="' + (isRelated ? '5.2' : '3.6') + '">' +
      '<animateMotion dur="' + (3.1 + (index % 4) * .55) + 's" begin="' + (-index * .37) + 's" repeatCount="indefinite" rotate="auto"><mpath href="#' + escapeHTML(pathId) + '"/></animateMotion>' +
      '</circle>';
  }).join('');
}


/* =========================================================
   ORGANISM NODES
========================================================= */

function createOrganismNodes(web, selectedId) {
  return web.organisms.map((organism) => {
    const isSelected = organism.id === selectedId;
    return '<button type="button" class="sq-food-node ' + getRoleClass(organism.role) + (isSelected ? ' is-active' : '') +
      '" data-food-node="' + escapeHTML(organism.id) + '" style="left:' + organism.position.x + '%;top:' + organism.position.y + '%;" aria-pressed="' + isSelected + '" aria-label="Lihat informasi ' + escapeHTML(organism.name) + '">' +
      '<span class="sq-food-node-icon" aria-hidden="true">' + createEcoOrganismSVG(organism.id, organism.name, organism.role) + '</span>' +
      '<span class="sq-food-node-name">' + escapeHTML(organism.name) + '</span>' +
      '<span class="sq-food-node-role">' + escapeHTML(organism.roleLabel) + '</span>' +
    '</button>';
  }).join('');
}


/* =========================================================
   SELECTED ORGANISM DETAIL
========================================================= */

function createOrganismDetail(web, selectedId) {
  const organism = web.organisms.find(
    (item) => item.id === selectedId
  );

  if (!organism) {
    return `
      <div class="sq-food-detail-empty">
        <span aria-hidden="true">✳</span>

        <p>
          Pilih organisme pada diagram untuk mengenal
          perannya dalam jaring-jaring makanan.
        </p>
      </div>
    `;
  }

  const incoming = web.relationships
    .filter((relationship) => relationship.to === organism.id)
    .map((relationship) => {
      return web.organisms.find(
        (item) => item.id === relationship.from
      );
    })
    .filter(Boolean);

  const outgoing = web.relationships
    .filter((relationship) => relationship.from === organism.id)
    .map((relationship) => {
      return web.organisms.find(
        (item) => item.id === relationship.to
      );
    })
    .filter(Boolean);

  const incomingHTML = incoming.length
    ? incoming.map((item) => `
        <span class="sq-food-relation-tag">
          ${createEcoOrganismSVG(item.id, item.name, item.role)}
          <span>${escapeHTML(item.name)}</span>
        </span>
      `).join('')
    : '<span class="sq-food-no-relation">Belum ada data sumber makanan.</span>';

  const outgoingHTML = outgoing.length
    ? outgoing.map((item) => `
        <span class="sq-food-relation-tag">
          ${createEcoOrganismSVG(item.id, item.name, item.role)}
          <span>${escapeHTML(item.name)}</span>
        </span>
      `).join('')
    : '<span class="sq-food-no-relation">Belum ada data pemangsa.</span>';

  return `
    <article class="sq-food-detail-card">

      <div class="sq-food-detail-header">

        <span class="sq-food-detail-icon" aria-hidden="true">
          ${createEcoOrganismSVG(organism.id, organism.name, organism.role)}
        </span>

        <div class="sq-food-detail-title">

          <span class="sq-food-detail-role ${getRoleClass(organism.role)}">
            ${escapeHTML(organism.roleLabel)}
          </span>

          <h4>${escapeHTML(organism.name)}</h4>

          ${organism.scientificName
            ? `<span class="sq-food-scientific-name">${escapeHTML(organism.scientificName)}</span>`
            : ''
          }

        </div>

      </div>


      <div class="sq-food-detail-description">

        <span class="sq-food-detail-eyebrow">
          MENGENAL ORGANISME
        </span>

        <p>${escapeHTML(organism.description)}</p>

      </div>


      <div class="sq-food-detail-role-explanation">

        <span class="sq-food-detail-eyebrow">
          PERAN DALAM EKOSISTEM
        </span>

        <p>${escapeHTML(organism.roleDescription)}</p>

      </div>


      ${organism.diet ? `
        <div class="sq-food-detail-diet">

          <span class="sq-food-detail-eyebrow">
            SUMBER MAKANAN
          </span>

          <p>${escapeHTML(organism.diet)}</p>

        </div>
      ` : ''}


      <div class="sq-food-detail-relations">

        <section class="sq-food-detail-relation">

          <span class="sq-food-detail-eyebrow">
            SUMBER MAKANAN
          </span>

          <div class="sq-food-relation-list">
            ${incomingHTML}
          </div>

        </section>


        <section class="sq-food-detail-relation">

          <span class="sq-food-detail-eyebrow">
            MENJADI MAKANAN BAGI
          </span>

          <div class="sq-food-relation-list">
            ${outgoingHTML}
          </div>

        </section>

      </div>


      ${organism.facts.length ? `
        <div class="sq-food-detail-fact">
          <span aria-hidden="true">✧</span>

          <p>${escapeHTML(getDisplayName(organism.facts[0]))}</p>
        </div>
      ` : ''}

    </article>
  `;
}


/* =========================================================
   ROLE LEGEND
========================================================= */

function createRoleLegend() {
  const roles = [
    { id: 'produsen', label: 'Produsen', sample: 'padi' },
    { id: 'konsumen', label: 'Konsumen', sample: 'belalang-sawah' },
    { id: 'pengurai', label: 'Pengurai', sample: 'pengurai-sawah' }
  ];
  return '<div class="sq-food-legend">' + roles.map((role) =>
    '<div class="sq-food-legend-item"><span class="sq-food-legend-icon" aria-hidden="true">' +
      createEcoOrganismSVG(role.sample, role.label, role.id) +
    '</span><span>' + role.label + '</span></div>'
  ).join('') + '</div>';
}


/* =========================================================
   FOOD WEB SCENARIO SELECTOR
========================================================= */

function createScenarioSelector(foodWebs, selectedId) {
  if (foodWebs.length <= 1) {
    return '';
  }

  return `
    <div class="sq-food-scenario-selector">

      <span class="sq-food-scenario-label">
        PILIH EKOSISTEM
      </span>

      <div class="sq-food-scenario-list">

        ${foodWebs.map((web) => {
          const isActive = web.id === selectedId;

          return `
            <button
              type="button"
              class="sq-food-scenario-button ${isActive ? 'is-active' : ''}"
              data-food-scenario="${escapeHTML(web.id)}"
              aria-pressed="${isActive}"
            >
              ${escapeHTML(web.name)}
            </button>
          `;
        }).join('')}

      </div>

    </div>
  `;
}


/* =========================================================
   COMPLETE FOOD WEB HTML
========================================================= */

function createFoodWebHTML(
  foodWebs,
  selectedWebId,
  selectedOrganismId
) {
  if (!foodWebs.length) {
    return `
      <div class="sq-food-empty">
        <span aria-hidden="true">✳</span>

        <h4>Diagram belum tersedia</h4>

        <p>
          Data jaring-jaring makanan akan ditampilkan
          setelah tersedia.
        </p>
      </div>
    `;
  }

  const web = foodWebs.find(
    (item) => item.id === selectedWebId
  ) || foodWebs[0];

  const organismExists = web.organisms.some(
    (item) => item.id === selectedOrganismId
  );

  const activeOrganismId = organismExists
    ? selectedOrganismId
    : null;

  return `
    <section class="sq-ekologi-food-web-widget">

      <header class="sq-food-widget-header">

        <div>
          <span class="sq-food-widget-kicker">
            ENERGY FLOW EXPLORER
          </span>

          <h3>${escapeHTML(web.name)}</h3>

          <p>${escapeHTML(web.description)}</p>
        </div>

        <div class="sq-food-widget-count">
          <strong>${web.organisms.length}</strong>
          <span>ORGANISME</span>
        </div>

      </header>


      ${createScenarioSelector(foodWebs, web.id)}


      <div class="sq-food-map-instruction">
        <span aria-hidden="true">↗</span>

        <p>
          Pilih ekosistem di atas, lalu pilih organisme pada diagram.
          Arah panah menunjukkan perpindahan energi: dari organisme
          yang dimakan menuju organisme yang memakannya.
        </p>
      </div>


      <!-- DIAGRAM -->

      <div class="sq-food-diagram">

        <div class="sq-food-diagram-topline">
          <span>DIAGRAM HUBUNGAN MAKANAN</span>
          <span>ALIRAN ENERGI</span>
        </div>


        <div class="sq-food-diagram-canvas">

          <svg
            class="sq-food-connections"
            viewBox="0 0 1000 550"
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >

            <defs>

              <marker
                id="sq-food-arrow"
                markerWidth="10"
                markerHeight="10"
                refX="8"
                refY="5"
                orient="auto"
                markerUnits="userSpaceOnUse"
              >
                <path
                  d="M0 0 L10 5 L0 10 Z"
                  fill="currentColor"
                />
              </marker>

            </defs>

            ${createRelationshipLines(
              web,
              activeOrganismId
            )}

          </svg>


          <div class="sq-food-nodes" role="group" aria-label="Daftar organisme dalam jaring-jaring makanan">
            ${createOrganismNodes(
              web,
              activeOrganismId
            )}
          </div>

          ${web.organisms.length === 0 ? `
            <div class="sq-food-diagram-empty">
              Data organisme belum tersedia.
            </div>
          ` : ''}

        </div>


        <div class="sq-food-diagram-footer">
          <span class="sq-food-arrow-example">⟶</span>

          <p>
            Arah panah menunjukkan perpindahan energi
            dari organisme yang dimakan ke organisme pemakan.
          </p>
        </div>

      </div>


      <!-- LEGEND -->

      ${createRoleLegend()}


      <!-- SELECTED ORGANISM DETAIL -->

      <div
        class="sq-food-detail-container"
        data-food-detail
        aria-live="polite"
        aria-atomic="true"
      >
        ${createOrganismDetail(
          web,
          activeOrganismId
        )}
      </div>

    </section>
  `;
}


/* =========================================================
   MAIN COMPONENT
========================================================= */

export function createFoodWeb({
  foodWebs = [],
  onSelect = () => {}
} = {}) {

  let normalizedFoodWebs = toArray(foodWebs)
    .map(normalizeFoodWeb);

  let selectedWebId =
    normalizedFoodWebs[0]?.id || null;

  let selectedOrganismId = null;

  let mountedContainer = null;


  /* -------------------------------------------------------
     GETTERS
  ------------------------------------------------------- */

  function getFoodWebs() {
    return [...normalizedFoodWebs];
  }


  function getSelectedFoodWeb() {
    return normalizedFoodWebs.find(
      (web) => web.id === selectedWebId
    ) || null;
  }


  function getSelectedOrganism() {
    const web = getSelectedFoodWeb();

    return web?.organisms.find(
      (organism) => organism.id === selectedOrganismId
    ) || null;
  }


  /* -------------------------------------------------------
     RENDER
  ------------------------------------------------------- */

  function render() {
    if (!mountedContainer) return;

    mountedContainer.innerHTML = createFoodWebHTML(
      normalizedFoodWebs,
      selectedWebId,
      selectedOrganismId
    );
  }


  function focusOrganismNode(id) {
    if (!mountedContainer || !id) return;

    const nodeEl = mountedContainer.querySelector(
      `[data-food-node="${CSS.escape(String(id))}"]`
    );

    if (nodeEl instanceof HTMLElement) {
      nodeEl.focus();
    }
  }


  /* -------------------------------------------------------
     SELECT ORGANISM
  ------------------------------------------------------- */

  function selectOrganism(id, { focus = false } = {}) {
    const web = getSelectedFoodWeb();

    if (!web) return null;

    const organism = web.organisms.find(
      (item) => item.id === String(id)
    );

    if (!organism) return null;

    selectedOrganismId = organism.id;

    render();

    if (focus) {
      focusOrganismNode(organism.id);
    }

    onSelect(organism.original, organism, web.original);

    return organism;
  }


  /* -------------------------------------------------------
     SELECT FOOD WEB SCENARIO
  ------------------------------------------------------- */

  function selectFoodWeb(id) {
    const web = normalizedFoodWebs.find(
      (item) => item.id === String(id)
    );

    if (!web) return null;

    selectedWebId = web.id;
    selectedOrganismId = null;

    render();

    return web;
  }


  /* -------------------------------------------------------
     UPDATE FOOD WEB DATA
  ------------------------------------------------------- */

  function setFoodWebs(nextFoodWebs = []) {
    const previousWebId = selectedWebId;

    normalizedFoodWebs = toArray(nextFoodWebs)
      .map(normalizeFoodWeb);

    const existingWeb = normalizedFoodWebs.find(
      (web) => web.id === previousWebId
    );

    selectedWebId = existingWeb
      ? existingWeb.id
      : normalizedFoodWebs[0]?.id || null;

    const currentWeb = getSelectedFoodWeb();

    const organismStillExists = currentWeb?.organisms.some(
      (organism) => organism.id === selectedOrganismId
    );

    if (!organismStillExists) {
      selectedOrganismId = null;
    }

    render();

    return getFoodWebs();
  }


  /* -------------------------------------------------------
     CLICK & KEYBOARD HANDLERS
  ------------------------------------------------------- */

  function handleClick(event) {
    const scenarioButton = event.target.closest(
      '[data-food-scenario]'
    );

    if (
      scenarioButton &&
      mountedContainer?.contains(scenarioButton)
    ) {
      selectFoodWeb(
        scenarioButton.getAttribute('data-food-scenario')
      );

      return;
    }


    const organismButton = event.target.closest(
      '[data-food-node]'
    );

    if (
      organismButton &&
      mountedContainer?.contains(organismButton)
    ) {
      selectOrganism(
        organismButton.getAttribute('data-food-node')
      );
    }
  }


  function handleKeyDown(event) {
    const organismButton = event.target.closest(
      '[data-food-node]'
    );

    if (
      !organismButton ||
      !mountedContainer?.contains(organismButton)
    ) {
      return;
    }

    const web = getSelectedFoodWeb();
    const organisms = web?.organisms || [];

    if (!organisms.length) {
      return;
    }

    const currentId = organismButton.getAttribute('data-food-node');
    const currentIndex = organisms.findIndex(
      (item) => item.id === currentId
    );

    if (currentIndex === -1) {
      return;
    }

    let nextIndex = null;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        nextIndex = (currentIndex + 1) % organisms.length;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        nextIndex =
          (currentIndex - 1 + organisms.length) %
          organisms.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = organisms.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();

    const nextOrganism = organisms[nextIndex];
    if (nextOrganism) {
      selectOrganism(nextOrganism.id, { focus: true });
    }
  }


  /* -------------------------------------------------------
     MOUNT
  ------------------------------------------------------- */

  function mount(container) {
    if (!container || typeof container.innerHTML !== 'string') {
      throw new Error(
        'Food web membutuhkan elemen container yang valid.'
      );
    }

    if (mountedContainer) {
      mountedContainer.removeEventListener(
        'click',
        handleClick
      );
      mountedContainer.removeEventListener(
        'keydown',
        handleKeyDown
      );
    }

    mountedContainer = container;

    render();

    mountedContainer.addEventListener(
      'click',
      handleClick
    );
    mountedContainer.addEventListener(
      'keydown',
      handleKeyDown
    );

    return {
      container: mountedContainer,
      foodWeb: getSelectedFoodWeb()
    };
  }


  /* -------------------------------------------------------
     DESTROY & UNMOUNT
  ------------------------------------------------------- */

  function destroy() {
    if (!mountedContainer) return;

    mountedContainer.removeEventListener(
      'click',
      handleClick
    );
    mountedContainer.removeEventListener(
      'keydown',
      handleKeyDown
    );

    mountedContainer.innerHTML = '';

    mountedContainer = null;
  }


  /* -------------------------------------------------------
     PUBLIC API
  ------------------------------------------------------- */

  return {
    get html() {
      return createFoodWebHTML(
        normalizedFoodWebs,
        selectedWebId,
        selectedOrganismId
      );
    },

    mount,
    destroy,
    unmount: destroy,

    selectOrganism,
    selectFoodWeb,
    setFoodWebs,

    getFoodWebs,
    getSelectedFoodWeb,
    getSelectedOrganism
  };
}