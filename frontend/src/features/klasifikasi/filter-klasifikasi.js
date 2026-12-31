/* =========================================================
   SCIQUEST 7
   FILTER KLASIFIKASI ORGANISME

1. Filter Configuration
2. Category Definitions
3. HTML Escaping
4. Organism Category Detection
5. Search Matching
6. Filter Calculation
7. Filter Button Renderer
8. Search Renderer
9. Filter Component Renderer
10. Filter Controller
11. DOM Updates
12. Mount and Cleanup

   Categories:
- Semua
- Hewan
- Tumbuhan
- Jamur
- Mikroorganisme
========================================================= */


/* =========================================================
1. FILTER CONFIGURATION
========================================================= */

const DEFAULT_CATEGORY = 'semua';

const VALID_CATEGORIES = [

  'semua',

  'hewan',

  'tumbuhan',

  'jamur',

  'mikroorganisme',

];


/* =========================================================
02. CATEGORY DEFINITIONS
========================================================= */

const CATEGORY_DEFINITIONS = {

  semua: {

    id: 'semua',

    label: 'Semua Koleksi',

    shortLabel: 'Semua',

    description: 'Tampilkan seluruh koleksi organisme.',

    icon: '◈',

  },


  hewan: {

    id: 'hewan',

    label: 'Sayap Animalia',

    shortLabel: 'Animalia',

    description:
      'Organisme dari kelompok Animalia.',

    icon: '✧',

  },


  tumbuhan: {

    id: 'tumbuhan',

    label: 'Sayap Plantae',

    shortLabel: 'Plantae',

    description:
      'Organisme dari kelompok Plantae.',

    icon: '✿',

  },


  jamur: {

    id: 'jamur',

    label: 'Sayap Fungi',

    shortLabel: 'Fungi',

    description:
      'Organisme dari kelompok Fungi.',

    icon: '❋',

  },


  mikroorganisme: {

    id: 'mikroorganisme',

    label: 'Sayap Bacteria',

    shortLabel: 'Bacteria',

    description:
      'Organisme prokariotik dari kingdom Bacteria.',

    icon: '◌',

  },

};


/* =========================================================
03. HTML ESCAPING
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
04. TEXT NORMALIZATION
========================================================= */

function normalizeText(value) {

  return String(value ?? '')

    .normalize('NFD')

    .replace(/[\u0300-\u036f]/g, '')

    .trim()

    .toLowerCase();

}


/* =========================================================
05. ORGANISM CATEGORY DETECTION
========================================================= */

/*
  Kategori dapat dikenali melalui:

- category
- group
- kingdom
- classification
- organismGroup

  Contoh:

  category: 'Hewan'
  kingdom: 'Animalia'

  Akan masuk kelompok HEWAN.
*/


function getOrganismClassificationValues(organism) {

  if (!organism || typeof organism !== 'object') {

    return [];

  }


  const fields = [

    organism.category,

    organism.group,

    organism.kingdom,

    organism.classification,

    organism.organismGroup,

  ];


  return fields

    .filter(Boolean)

    .map(normalizeText);

}


function matchesCategory(organism, categoryId) {

  if (categoryId === 'semua') {

    return true;

  }


  if (!VALID_CATEGORIES.includes(categoryId)) {

    return false;

  }


  const values = getOrganismClassificationValues(
    organism
  );


  const categoryKeywords = {

    hewan: [

      'hewan',

      'fauna',

      'animal',

      'animalia',

    ],


    tumbuhan: [

      'tumbuhan',

      'flora',

      'plant',

      'plantae',

    ],


    jamur: [

      'jamur',

      'fungi',

      'fungus',

    ],


    mikroorganisme: [

      'mikroorganisme',

      'mikroba',

      'microorganism',

      'microorganisms',

      'bakteri',

      'bacteria',

      'bacterium',

      'monera',

      'archaea',

      'protista',

      'protist',

      'protozoa',

      'mikroskopis',

    ],

  };


  const keywords = categoryKeywords[categoryId];


  return keywords.some((keyword) => {

    return values.some((value) => {

      return (

        value === keyword ||

        value.includes(keyword)

      );

    });

  });

}


/* =========================================================
06. SEARCH MATCHING
========================================================= */

function matchesSearch(organism, query) {

  if (!query) {

    return true;

  }


  const searchableFields = [

    organism.name,

    organism.scientificName,

    organism.category,

    organism.kingdom,

    organism.group,

    organism.habitat,

    organism.description,

  ];


  const searchableText = searchableFields

    .filter(Boolean)

    .map(normalizeText)

    .join(' ');


  const queryWords = normalizeText(query)

    .split(/\s+/)

    .filter(Boolean);


  /*
    Setiap kata pencarian harus ditemukan
    pada informasi organisme.
  */

  return queryWords.every((word) => {

    return searchableText.includes(word);

  });

}


/* =========================================================
07. FILTER CALCULATION
========================================================= */

function filterOrganisms(

  organisms,

  categoryId,

  searchQuery

) {

  if (!Array.isArray(organisms)) {

    return [];

  }


  return organisms.filter((organism) => {

    const categoryMatch = matchesCategory(

      organism,

      categoryId

    );


    const searchMatch = matchesSearch(

      organism,

      searchQuery

    );


    return categoryMatch && searchMatch;

  });

}


/* =========================================================
08. FILTER BUTTON RENDERER
========================================================= */

function renderCategoryButton(

  categoryId,

  count,

  activeCategory

) {

  const category = CATEGORY_DEFINITIONS[categoryId];

  const isActive = categoryId === activeCategory;


  return `

    <button

      type="button"

      class="

        sq-klasifikasi-filter-button

        sq-3d-card

        sq-surface-3d

        sq-interactive

        sq-interactive-ripple

        ${isActive ? 'is-active' : ''}

       museum-placard placard--note"

      data-sq-filter-category="${category.id}"

      aria-pressed="${isActive}"

      title="${escapeHTML(category.description)}"

    >

      <span

        class="sq-klasifikasi-filter-icon sq-3d-depth-1 sq-float-gentle"

        aria-hidden="true"

      >

        ${category.icon}

      </span>


      <span class="sq-klasifikasi-filter-label sq-3d-depth-1">

        ${escapeHTML(category.label)}

      </span>


      <span class="sq-klasifikasi-filter-count sq-3d-depth-2">

        ${count}

      </span>

    </button>

  `;

}


/* =========================================================
09. SEARCH RENDERER
========================================================= */

function renderSearch() {

  return `

    <div class="sq-klasifikasi-search sq-surface-3d sq-interactive">

      <span

        class="sq-klasifikasi-search-icon sq-float-gentle"

        aria-hidden="true"

      >

        <svg

          viewBox="0 0 24 24"

          width="19"

          height="19"

          fill="none"

          stroke="currentColor"

          stroke-width="1.8"

          stroke-linecap="round"

        >

          <circle cx="10.8" cy="10.8" r="6.8"/>

          <path d="M16 16 L21 21"/>

        </svg>

      </span>


      <input

        type="search"

        class="sq-klasifikasi-search-input"

        data-sq-organism-search

        placeholder="Cari nama organisme atau nama ilmiah..."

        aria-label="Cari organisme berdasarkan nama"

        autocomplete="off"

      />


      <button

        type="button"

        class="sq-klasifikasi-search-clear sq-interactive"

        data-sq-search-clear

        aria-label="Hapus pencarian"

        hidden

      >

        ×

      </button>

    </div>

  `;

}


/* =========================================================
10. FILTER COMPONENT RENDERER
========================================================= */

function renderFilterComponent(

  organisms,

  activeCategory

) {

  const categories = VALID_CATEGORIES.map(

    (categoryId) => {

      const count = categoryId === 'semua'

        ? organisms.length

        : filterOrganisms(

            organisms,

            categoryId,

            ''

          ).length;


      return renderCategoryButton(

        categoryId,

        count,

        activeCategory

      );

    }

  ).join('');


  return `

    <div

      class="sq-klasifikasi-filter sq-3d-scene sq-surface-3d"

      data-sq-classification-filter

    >


      <div class="sq-klasifikasi-filter-heading">


        <div>

          <span class="sq-klasifikasi-filter-eyebrow">

            FILTER MENURUT KINGDOM

          </span>


          <h3>

            Kingdom Organisme

          </h3>

        </div>


        <span class="sq-klasifikasi-filter-total sq-glow-beacon">

          <strong>

            ${organisms.length}

          </strong>

          <span>SPESIMEN</span>

        </span>


      </div>


      <!-- Search -->

      ${renderSearch()}


      <!-- Category Buttons -->

      <div

        class="sq-klasifikasi-filter-list sq-3d-scene sq-stagger"

        role="group"

        aria-label="Filter berdasarkan kelompok organisme"

      >

        ${categories}

      </div>


      <!-- Result Information -->

      <div

        class="sq-klasifikasi-filter-result sq-stage-transition"

        data-sq-filter-result

        aria-live="polite"

        aria-atomic="true"

      >

        Menampilkan ${organisms.length} spesimen.

      </div>


    </div>

  `;

}


/* =========================================================
11. FILTER CONTROLLER
========================================================= */

/**
 * Membuat filter klasifikasi organisme.
 *
 * @param {Object} options
 * @param {Array} options.organisms
 * @param {Function} options.onFilter
 *
 * @returns {Object}
 */

export function createClassificationFilter({

  organisms = [],

  onFilter = () => {},

} = {}) {


  /* ================================================
     VALIDATE CONFIGURATION
  ================================================ */

  if (!Array.isArray(organisms)) {

    throw new TypeError(

      'SciQuest 7: Organisms harus berupa array.'

    );

  }


  if (typeof onFilter !== 'function') {

    throw new TypeError(

      'SciQuest 7: onFilter harus berupa function.'

    );

  }


  /* ================================================
     INTERNAL STATE
  ================================================ */

  const originalOrganisms = [...organisms];


  let activeCategory = DEFAULT_CATEGORY;


  let searchQuery = '';


  let mountedContainer = null;


  /* ================================================
     GET FILTERED DATA
  ================================================ */

  function getFilteredOrganisms() {

    return filterOrganisms(

      originalOrganisms,

      activeCategory,

      searchQuery

    );

  }


  /* ================================================
     UPDATE CATEGORY COUNTS
  ================================================ */

  function updateCategoryCounts() {

    if (!mountedContainer) {

      return;

    }


    VALID_CATEGORIES.forEach((categoryId) => {

      const button = mountedContainer.querySelector(

        `[data-sq-filter-category="${categoryId}"]`

      );


      if (!button) {

        return;

      }


      const count = categoryId === 'semua'

        ? originalOrganisms.length

        : filterOrganisms(

            originalOrganisms,

            categoryId,

            ''

          ).length;


      const countElement = button.querySelector(

        '.sq-klasifikasi-filter-count'

      );


      if (countElement) {

        countElement.textContent = String(count);

      }

    });

  }


  /* ================================================
     UPDATE RESULT INFORMATION
  ================================================ */

  function updateResultInformation() {

    if (!mountedContainer) {

      return;

    }


    const resultElement = mountedContainer.querySelector(

      '[data-sq-filter-result]'

    );


    if (!resultElement) {

      return;

    }


    const total = getFilteredOrganisms().length;


    resultElement.textContent =

      `Menampilkan ${total} dari ` +

      `${originalOrganisms.length} spesimen.`;

  }


  /* ================================================
     UPDATE ACTIVE CATEGORY
  ================================================ */

  function updateActiveCategory() {

    if (!mountedContainer) {

      return;

    }


    const buttons = mountedContainer.querySelectorAll(

      '[data-sq-filter-category]'

    );


    buttons.forEach((button) => {

      const isActive =

        button.dataset.sqFilterCategory === activeCategory;


      button.classList.toggle(

        'is-active',

        isActive

      );


      button.setAttribute(

        'aria-pressed',

        String(isActive)

      );

    });

  }


  /* ================================================
     UPDATE SEARCH CLEAR BUTTON
  ================================================ */

  function updateSearchClearButton() {

    if (!mountedContainer) {

      return;

    }


    const clearButton = mountedContainer.querySelector(

      '[data-sq-search-clear]'

    );


    if (clearButton) {

      clearButton.hidden = !searchQuery;

    }

  }


  /* ================================================
     APPLY FILTER
  ================================================ */

  function applyFilter() {

    const filteredOrganisms = getFilteredOrganisms();


    updateActiveCategory();

    updateSearchClearButton();

    updateResultInformation();

    updateCategoryCounts();


    /*
      Send filtered data to the organism card component.
    */

    onFilter(filteredOrganisms);


    return filteredOrganisms;

  }


  /* ================================================
     SET CATEGORY
  ================================================ */

  function setCategory(categoryId) {

    if (!VALID_CATEGORIES.includes(categoryId)) {

      return false;

    }


    activeCategory = categoryId;


    applyFilter();


    return true;

  }


  /* ================================================
     SET SEARCH QUERY
  ================================================ */

  function setSearch(query) {

    searchQuery = String(query ?? '').trimStart();


    applyFilter();


    return getFilteredOrganisms().length;

  }


  /* ================================================
     CLEAR SEARCH
  ================================================ */

  function clearSearch() {

    searchQuery = '';


    const input = mountedContainer?.querySelector(

      '[data-sq-organism-search]'

    );


    if (input) {

      input.value = '';

    }


    applyFilter();


    return true;

  }


  /* ================================================
     RESET FILTER
  ================================================ */

  function resetFilter() {

    activeCategory = DEFAULT_CATEGORY;

    searchQuery = '';


    const input = mountedContainer?.querySelector(

      '[data-sq-organism-search]'

    );


    if (input) {

      input.value = '';

    }


    applyFilter();


    return true;

  }


  /* ================================================
     GET ACTIVE CATEGORY
  ================================================ */

  function getActiveCategory() {

    return activeCategory;

  }


  /* ================================================
     GET SEARCH QUERY
  ================================================ */

  function getSearchQuery() {

    return searchQuery;

  }


  /* =================================================
12. INITIAL HTML
  ================================================= */

  const html = renderFilterComponent(

    originalOrganisms,

    activeCategory

  );


  /* =================================================
13. MOUNT AND EVENT HANDLING
  ================================================= */

  function mount({ container } = {}) {

    if (!container) {

      return;

    }


    mountedContainer = container;


    /* --------------------------------------------
       HANDLE CATEGORY BUTTONS
    -------------------------------------------- */

    function handleCategorySelection(event) {

      const button = event.target.closest?.(

        '[data-sq-filter-category]'

      );


      if (

        !button ||

        !mountedContainer.contains(button)

      ) {

        return;

      }


      setCategory(

        button.dataset.sqFilterCategory

      );

    }


    /* --------------------------------------------
       HANDLE SEARCH
    -------------------------------------------- */

    function handleSearchInput(event) {

      if (

        !event.target.matches?.(

          '[data-sq-organism-search]'

        )

      ) {

        return;

      }


      searchQuery = event.target.value.trimStart();


      applyFilter();

    }


    /* --------------------------------------------
       HANDLE SEARCH CLEAR
    -------------------------------------------- */

    function handleSearchClear(event) {

      const button = event.target.closest?.(

        '[data-sq-search-clear]'

      );


      if (

        !button ||

        !mountedContainer.contains(button)

      ) {

        return;

      }


      clearSearch();


      const input = mountedContainer.querySelector(

        '[data-sq-organism-search]'

      );


      input?.focus();

    }


    /* --------------------------------------------
       REGISTER EVENTS
    -------------------------------------------- */

    mountedContainer.addEventListener(

      'click',

      handleCategorySelection

    );


    mountedContainer.addEventListener(

      'input',

      handleSearchInput

    );


    mountedContainer.addEventListener(

      'click',

      handleSearchClear

    );


    updateActiveCategory();

    updateSearchClearButton();

    updateResultInformation();


    /* --------------------------------------------
       CLEANUP
    -------------------------------------------- */

    return () => {

      mountedContainer?.removeEventListener(

        'click',

        handleCategorySelection

      );


      mountedContainer?.removeEventListener(

        'input',

        handleSearchInput

      );


      mountedContainer?.removeEventListener(

        'click',

        handleSearchClear

      );


      mountedContainer = null;

    };

  }


  /* =================================================
14. PUBLIC API
  ================================================= */

  return {

    html,

    mount,

    setCategory,

    setSearch,

    clearSearch,

    resetFilter,

    getActiveCategory,

    getSearchQuery,

    getFilteredOrganisms,

  };

}


/* =========================================================
   END OF FILTER KLASIFIKASI
========================================================= */