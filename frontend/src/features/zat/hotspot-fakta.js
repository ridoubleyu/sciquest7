/* =========================================================
   SCIQUEST 7
   HOTSPOT FAKTA SAINS

1. Science Fact Data
2. Illustration Renderer
3. Fact Card Renderer
4. Fact Detail Renderer
5. Main Explorer Renderer
6. Fact Selection Controller
7. DOM Update
8. Mount and Cleanup

   Interactive objects:
- Es batu
- Air dipanaskan
- Pakaian basah
- Gelas dingin
- Kapur barus
========================================================= */


/* =========================================================
1. SCIENCE FACT DATA
========================================================= */

const SCIENCE_FACTS = {

  'es-batu': {

    id: 'es-batu',

    name: 'Es Batu',

    category: 'PERUBAHAN WUJUD',

    phenomenon: 'Mencair',

    direction: 'Padat → Cair',

    energy: 'Menyerap kalor',

    energyType: 'endothermic',

    icon: '❄',

    subtitle: 'Mengapa es bisa berubah menjadi air?',

    description:
      'Es batu menerima kalor dari lingkungan sekitarnya. Energi partikel meningkat sehingga susunan partikel yang semula teratur menjadi lebih bebas bergerak. Akibatnya, es berubah menjadi air.',

    observation:
      'Letakkan es batu pada suhu ruang dan amati perubahan bentuknya. Lama-kelamaan, ukurannya berkurang dan terbentuk air.',

    scienceNote:
      'Pada tekanan sekitar 1 atmosfer, es murni mencair pada suhu sekitar 0°C.',

    connection:
      'Fenomena ini merupakan contoh perubahan wujud dari zat padat menjadi zat cair.',

    color: '#2B8D91',

  },


  'air-dipanaskan': {

    id: 'air-dipanaskan',

    name: 'Air Dipanaskan',

    category: 'PERUBAHAN WUJUD',

    phenomenon: 'Menguap dan Mendidih',

    direction: 'Cair → Gas',

    energy: 'Menyerap kalor',

    energyType: 'endothermic',

    icon: '♨',

    subtitle: 'Ke mana perginya air ketika dipanaskan?',

    description:
      'Ketika menerima kalor, partikel air memperoleh energi. Sebagian partikel dapat meninggalkan permukaan air sebagai uap. Jika air mencapai titik didih, penguapan berlangsung di seluruh bagian cairan dan terbentuk gelembung uap.',

    observation:
      'Amati air ketika dipanaskan. Kamu dapat melihat gelembung saat mendidih dan uap air di atas permukaannya.',

    scienceNote:
      'Pada tekanan sekitar 1 atmosfer, titik didih air murni adalah sekitar 100°C.',

    connection:
      'Penguapan dapat terjadi pada berbagai suhu, sedangkan mendidih terjadi ketika kondisi titik didih tercapai.',

    color: '#168F9E',

  },


  'pakaian-basah': {

    id: 'pakaian-basah',

    name: 'Pakaian Basah',

    category: 'FENOMENA SEHARI-HARI',

    phenomenon: 'Penguapan',

    direction: 'Cair → Gas',

    energy: 'Menyerap kalor',

    energyType: 'endothermic',

    icon: '☀',

    subtitle: 'Mengapa pakaian yang dijemur bisa kering?',

    description:
      'Air yang terdapat pada serat pakaian mengalami penguapan. Molekul air pada permukaan dapat memperoleh energi yang cukup untuk berubah menjadi uap dan bercampur dengan udara.',

    observation:
      'Bandingkan pakaian basah yang dijemur dengan pakaian basah yang diletakkan di tempat tertutup. Kondisi lingkungan seperti suhu, aliran udara, dan kelembapan dapat memengaruhi kecepatan pengeringan.',

    scienceNote:
      'Penguapan tidak harus mencapai suhu 100°C. Air dapat menguap pada suhu ruang.',

    connection:
      'Pengeringan pakaian merupakan contoh perubahan air dari fase cair menjadi gas melalui penguapan.',

    color: '#B9A16E',

  },


  'gelas-dingin': {

    id: 'gelas-dingin',

    name: 'Gelas Dingin',

    category: 'PERUBAHAN WUJUD',

    phenomenon: 'Mengembun',

    direction: 'Gas → Cair',

    energy: 'Melepaskan kalor',

    energyType: 'exothermic',

    icon: '◌',

    subtitle: 'Mengapa bagian luar gelas menjadi basah?',

    description:
      'Uap air yang terdapat di udara bersentuhan dengan permukaan gelas yang dingin. Uap air kehilangan energi dan berubah menjadi titik-titik air pada bagian luar gelas.',

    observation:
      'Isi gelas dengan air dingin atau es. Setelah beberapa saat, amati titik-titik air yang terbentuk pada bagian luar permukaan gelas.',

    scienceNote:
      'Air pada bagian luar gelas umumnya berasal dari uap air di udara, bukan dari air di dalam gelas yang menembus dinding gelas.',

    connection:
      'Fenomena ini merupakan contoh perubahan wujud dari gas menjadi cair.',

    color: '#4A9EAD',

  },


  'kapur-barus': {

    id: 'kapur-barus',

    name: 'Kapur Barus',

    category: 'PERUBAHAN WUJUD',

    phenomenon: 'Menyublim',

    direction: 'Padat → Gas',

    energy: 'Menyerap kalor',

    energyType: 'endothermic',

    icon: '✧',

    subtitle: 'Mengapa kapur barus lama-kelamaan mengecil?',

    description:
      'Kapur barus dapat berubah dari fase padat langsung menjadi gas tanpa melalui fase cair yang terlihat. Proses ini menyebabkan ukuran kapur barus semakin berkurang seiring waktu.',

    observation:
      'Perhatikan ukuran kapur barus yang disimpan dalam lemari selama beberapa waktu. Ukurannya dapat semakin mengecil.',

    scienceNote:
      'Menyublim merupakan perubahan wujud langsung dari padat menjadi gas.',

    connection:
      'Kapur barus merupakan contoh zat yang dapat mengalami proses menyublim dalam kondisi lingkungan tertentu.',

    color: '#4E8272',

  },

};


/* =========================================================
02. ILLUSTRATION RENDERER
========================================================= */

function renderFactArtwork(factId) {

  const illustrations = {


    /* --------------------------------------------
       ICE CUBE
    -------------------------------------------- */

    'es-batu': `

      <svg
        viewBox="0 0 180 145"
        class="sq-fact-artwork sq-fact-artwork--ice sq-ice-object"
        aria-hidden="true"
      >

        <defs>

          <linearGradient id="sqIceTop" x1="48" y1="26" x2="129" y2="67" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#E7F6FF" />
            <stop offset="100%" stop-color="#BCE0F5" />
          </linearGradient>

          <linearGradient id="sqIceLeft" x1="43" y1="47" x2="88" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#C4E3F7" />
            <stop offset="100%" stop-color="#9AC6E7" />
          </linearGradient>

          <linearGradient id="sqIceRight" x1="88" y1="41" x2="129" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#A6D1EF" />
            <stop offset="100%" stop-color="#7EB2DC" />
          </linearGradient>

        </defs>


        <ellipse
          cx="88"
          cy="121"
          rx="50"
          ry="9"
          fill="#438F98"
          opacity="0.16"
          class="sq-anim-breathe"
        />


        <path
          d="M48 47 L84 26 L129 41 L88 67 Z"
          fill="url(#sqIceTop)"
          stroke="#98C5E5"
          stroke-width="1.6"
        />


        <path
          d="M43 47 L88 67 L88 112 L43 94 Z"
          fill="url(#sqIceLeft)"
          stroke="#8CBDE0"
          stroke-width="1.8"
        />


        <path
          d="M88 67 L129 41 L126 91 L88 112 Z"
          fill="url(#sqIceRight)"
          stroke="#84B5DC"
          stroke-width="1.8"
        />


        <path
          d="M48 47 L88 67 L129 41"
          fill="none"
          stroke="#F5FCFF"
          stroke-width="3"
          stroke-linecap="round"
        />


        <path
          d="M88 67 L88 112"
          fill="none"
          stroke="#91BCE5"
          stroke-width="2"
        />


        <path
          d="M88 67 L126 91"
          fill="none"
          stroke="#EAF8FF"
          stroke-width="2"
        />


        <path
          d="M59 47 L82 35"
          fill="none"
          stroke="white"
          stroke-width="4"
          stroke-linecap="round"
        />


        <circle
          cx="143"
          cy="28"
          r="5"
          fill="#B4D7F1"
          class="sq-floating-particle"
        />


        <path
          d="M146 55 L146 72 M137 64 L155 64"
          stroke="#3B9C9C"
          stroke-width="2"
          stroke-linecap="round"
          class="sq-star-sparkle"
        />

      </svg>

    `,


    /* --------------------------------------------
       HEATED WATER
    -------------------------------------------- */

    'air-dipanaskan': `

      <svg
        viewBox="0 0 180 145"
        class="sq-fact-artwork sq-fact-artwork--water sq-water-object"
        aria-hidden="true"
      >

        <defs>

          <linearGradient id="sqBeakerGlass" x1="51" y1="49" x2="129" y2="118" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.82" />
            <stop offset="100%" stop-color="#CFE7FA" stop-opacity="0.58" />
          </linearGradient>

          <linearGradient id="sqHotWater" x1="90" y1="68" x2="90" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#9AD4EA" />
            <stop offset="100%" stop-color="#65B0D3" />
          </linearGradient>

        </defs>


        <ellipse
          cx="90"
          cy="126"
          rx="42"
          ry="7"
          fill="#7899C2"
          opacity="0.16"
        />


        <path
          d="M51 49 L129 49 L120 111 Q90 125 60 111 Z"
          fill="url(#sqBeakerGlass)"
          stroke="#83B7DB"
          stroke-width="2.5"
        />


        <path
          d="M56 76 Q71 68 89 76 T125 76 L120 109 Q90 120 60 109 Z"
          fill="url(#sqHotWater)"
          opacity="0.88"
          class="sq-water-flow"
        />


        <path
          d="M55 75 Q72 67 90 75 T125 75"
          fill="none"
          stroke="#F7FFFF"
          stroke-width="3"
          stroke-linecap="round"
        />


        <path
          d="M73 41 C60 25 85 20 74 7"
          stroke="#73BAC3"
          stroke-width="3"
          fill="none"
          stroke-linecap="round"
          class="sq-float-gentle"
        />


        <path
          d="M94 40 C82 25 106 19 96 5"
          stroke="#83B9D8"
          stroke-width="3"
          fill="none"
          stroke-linecap="round"
          class="sq-float-gentle sq-float-delay-1"
        />


        <path
          d="M113 41 C103 28 126 22 116 10"
          stroke="#73BAC3"
          stroke-width="3"
          fill="none"
          stroke-linecap="round"
          class="sq-float-gentle sq-float-delay-2"
        />


        <path
          d="M67 119 Q90 108 113 119"
          stroke="#DBA66B"
          stroke-width="4"
          fill="none"
          stroke-linecap="round"
          class="sq-anim-breathe"
        />

      </svg>

    `,


    /* --------------------------------------------
       WET CLOTHES
    -------------------------------------------- */

    'pakaian-basah': `

      <svg
        viewBox="0 0 180 145"
        class="sq-fact-artwork sq-fact-artwork--cloth sq-canopy-motion"
        aria-hidden="true"
      >

        <defs>

          <linearGradient id="sqClothBody" x1="62" y1="45" x2="117" y2="119" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#C2E8E8" />
            <stop offset="100%" stop-color="#81B9C7" />
          </linearGradient>

        </defs>


        <circle
          cx="135"
          cy="25"
          r="17"
          fill="#F2D28C"
          class="sq-sun sq-anim-breathe"
        />


        <path
          d="M135 0 V-4 M157 25 H168 M151 9 L160 0 M119 9 L110 0"
          stroke="#E2B968"
          stroke-width="2.5"
          stroke-linecap="round"
        />


        <path
          d="M18 44 H162"
          stroke="#9A88C9"
          stroke-width="3"
          stroke-linecap="round"
        />


        <path
          d="M65 45
             L77 57
             L90 52
             L103 57
             L115 45
             L135 56
             L124 74
             L117 68
             L117 119
             L62 119
             L62 68
             L55 74
             L44 56 Z"
          fill="url(#sqClothBody)"
          stroke="#70A7B9"
          stroke-width="2"
          stroke-linejoin="round"
        />


        <path
          d="M79 59 L90 67 L101 59"
          fill="none"
          stroke="#EAF3FF"
          stroke-width="3"
        />


        <path
          d="M72 85 C68 91 68 96 72 99"
          stroke="#75BBD8"
          stroke-width="2"
          fill="none"
          stroke-linecap="round"
          class="sq-water-droplet"
        />


        <path
          d="M105 84 C101 90 101 95 105 98"
          stroke="#75BBD8"
          stroke-width="2"
          fill="none"
          stroke-linecap="round"
          class="sq-water-droplet sq-float-delay-1"
        />


        <path
          d="M36 25 C28 16 43 11 36 3"
          stroke="#75BBD8"
          stroke-width="2.5"
          fill="none"
          stroke-linecap="round"
          class="sq-float-gentle"
        />


        <path
          d="M53 29 C45 20 60 15 53 7"
          stroke="#75BBD8"
          stroke-width="2.5"
          fill="none"
          stroke-linecap="round"
          class="sq-float-gentle sq-float-delay-2"
        />

      </svg>

    `,


    /* --------------------------------------------
       COLD GLASS
    -------------------------------------------- */

    'gelas-dingin': `

      <svg
        viewBox="0 0 180 145"
        class="sq-fact-artwork sq-water-object"
        aria-hidden="true"
      >

        <defs>

          <linearGradient id="sqColdLiquid" x1="90" y1="68" x2="90" y2="128" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#9BD4E8" />
            <stop offset="100%" stop-color="#6BB2CE" />
          </linearGradient>

        </defs>


        <ellipse
          cx="90"
          cy="128"
          rx="36"
          ry="6"
          fill="#6EA4BE"
          opacity="0.16"
        />


        <path
          d="M57 32 L123 32 L116 120 Q90 132 64 120 Z"
          fill="#D9EDF5"
          stroke="#80B7CA"
          stroke-width="2.5"
        />


        <path
          d="M62 70 L119 70 L116 119 Q90 129 65 119 Z"
          fill="url(#sqColdLiquid)"
          opacity="0.72"
        />


        <path
          d="M58 70 Q89 62 121 70"
          stroke="#F4FFFF"
          stroke-width="3"
          fill="none"
        />


        <path
          d="M73 48 L69 91"
          stroke="#FFFFFF"
          stroke-width="4"
          stroke-linecap="round"
          opacity="0.75"
        />


        <circle
          cx="45"
          cy="51"
          r="4"
          fill="#70B7D1"
          class="sq-water-droplet"
        />


        <circle
          cx="137"
          cy="56"
          r="5"
          fill="#70B7D1"
          class="sq-water-droplet sq-float-delay-1"
        />


        <circle
          cx="131"
          cy="95"
          r="3"
          fill="#70B7D1"
          class="sq-water-droplet sq-float-delay-2"
        />


        <path
          d="M42 76 L42 89 M36 82.5 H48"
          stroke="#57A9B9"
          stroke-width="2"
          stroke-linecap="round"
          class="sq-star-sparkle"
        />


        <path
          d="M143 22 L143 35 M137 28.5 H149"
          stroke="#57A9B9"
          stroke-width="2"
          stroke-linecap="round"
          class="sq-star-sparkle sq-float-delay-1"
        />

      </svg>

    `,


    /* --------------------------------------------
       CAMPHOR
    -------------------------------------------- */

    'kapur-barus': `

      <svg
        viewBox="0 0 180 145"
        class="sq-fact-artwork sq-ice-object"
        aria-hidden="true"
      >

        <defs>

          <linearGradient id="sqCamphorTop" x1="56" y1="50" x2="119" y2="84" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#F2F5EC" />
            <stop offset="100%" stop-color="#D4DEC9" />
          </linearGradient>

        </defs>


        <ellipse
          cx="88"
          cy="118"
          rx="48"
          ry="8"
          fill="#879B81"
          opacity="0.16"
        />


        <path
          d="M56 69 L90 50 L119 64 L85 84 Z"
          fill="url(#sqCamphorTop)"
          stroke="#72A9A0"
          stroke-width="2"
        />


        <path
          d="M56 69 L85 84 L85 112 L56 96 Z"
          fill="#A5D9C8"
          stroke="#72A9A0"
          stroke-width="2"
        />


        <path
          d="M85 84 L119 64 L119 91 L85 112 Z"
          fill="#78BBA9"
          stroke="#8B9C85"
          stroke-width="2"
        />


        <path
          d="M67 53 C53 40 74 34 65 21"
          stroke="#A5B6A0"
          stroke-width="2.5"
          fill="none"
          stroke-linecap="round"
          class="sq-float-gentle"
        />


        <path
          d="M91 40 C81 28 102 22 93 9"
          stroke="#A5B6A0"
          stroke-width="2.5"
          fill="none"
          stroke-linecap="round"
          class="sq-float-gentle sq-float-delay-1"
        />


        <path
          d="M113 48 C104 37 123 30 115 19"
          stroke="#A5B6A0"
          stroke-width="2.5"
          fill="none"
          stroke-linecap="round"
          class="sq-float-gentle sq-float-delay-2"
        />

      </svg>

    `,

  };


  return illustrations[factId] ?? '';

}


/* =========================================================
03. FACT CARD RENDERER
========================================================= */

function renderFactCard(fact, selectedFact) {

  const isActive = fact.id === selectedFact;


  return `

    <button

      type="button"

      class="

        sq-zat-fact-card

        sq-3d-card

        sq-interactive

        sq-interactive-ripple

        ${isActive ? 'is-active' : ''}

      "

      data-sq-fact="${fact.id}"
      data-energy="${fact.energyType === 'endothermic' ? 'endothermic' : 'exothermic'}"
      aria-pressed="${isActive}"

    >

      <span class="sq-zat-fact-card-number sq-3d-depth-1">

        ${String(
          Object.keys(SCIENCE_FACTS).indexOf(fact.id) + 1
        ).padStart(2, '0')}

      </span>


      <span class="sq-zat-fact-card-art sq-3d-depth-2">

        ${renderFactArtwork(fact.id)}

      </span>


      <span class="sq-zat-fact-card-content sq-3d-depth-1">

        <span class="sq-zat-fact-card-category">

          ${fact.category}

        </span>


        <span class="sq-zat-fact-card-name">

          ${fact.name}

        </span>


        <span class="sq-zat-fact-card-phenomenon">

          ${fact.phenomenon}

        </span>

      </span>


      <span
        class="sq-zat-fact-card-arrow sq-float-gentle"
        aria-hidden="true"
      >

        ↗

      </span>

    </button>

  `;

}


/* =========================================================
04. FACT DETAIL RENDERER
========================================================= */

function renderFactDetails(fact) {

  return `

    <article

      class="sq-zat-fact-detail sq-surface-3d sq-3d-depth-2"

      data-sq-fact-detail-content

    >


      <div class="sq-zat-fact-detail-visual sq-3d-depth-1">

        ${renderFactArtwork(fact.id)}


        <span class="sq-zat-fact-detail-visual-label">

          FENOMENA IPA

        </span>

      </div>


      <div class="sq-zat-fact-detail-content sq-3d-depth-1">


        <span class="sq-zat-fact-detail-category">

          ${fact.category}

        </span>


        <h3 data-sq-fact-detail-title>

          ${fact.name}

        </h3>


        <p class="sq-zat-fact-detail-subtitle">

          ${fact.subtitle}

        </p>


        <div class="sq-zat-fact-phenomenon">

          <div>

            <span>PROSES PERUBAHAN</span>

            <strong data-sq-fact-phenomenon>

              ${fact.phenomenon}

            </strong>

          </div>


          <div>

            <span>ARAH PERUBAHAN</span>

            <strong data-sq-fact-direction>

              ${fact.direction}

            </strong>

          </div>

        </div>


        <div class="sq-zat-fact-explanation">

          <span class="sq-zat-fact-section-label">

            MENGAPA HAL INI TERJADI?

          </span>


          <p data-sq-fact-description>

            ${fact.description}

          </p>

        </div>


        <div class="sq-zat-fact-energy ${fact.energyType}">

          <span class="sq-float-gentle" aria-hidden="true">

            ${fact.energyType === 'endothermic' ? '↑' : '↓'}

          </span>


          <div>

            <span>PERPINDAHAN KALOR</span>

            <strong data-sq-fact-energy>

              ${fact.energy}

            </strong>

          </div>

        </div>


        <div class="sq-zat-fact-observation">

          <span class="sq-zat-fact-section-label">

            COBA AMATI

          </span>


          <p data-sq-fact-observation>

            ${fact.observation}

          </p>

        </div>


        <div class="sq-zat-fact-science-note">

          <span class="sq-star-sparkle" aria-hidden="true">✦</span>


          <div>

            <strong>Fakta Sains</strong>


            <p data-sq-fact-science-note>

              ${fact.scienceNote}

            </p>

          </div>

        </div>


        <div class="sq-zat-fact-connection">

          <span class="sq-zat-fact-section-label">

            HUBUNGAN DENGAN MATERI

          </span>


          <p data-sq-fact-connection>

            ${fact.connection}

          </p>

        </div>


      </div>

    </article>

  `;

}


/* =========================================================
05. MAIN FACT EXPLORER RENDERER
========================================================= */

function renderFactExplorer(selectedFact) {

  const fact = SCIENCE_FACTS[selectedFact];


  const cards = Object.values(SCIENCE_FACTS)

    .map((item) => renderFactCard(
      item,
      selectedFact
    ))

    .join('');


  return `

    <div

      class="sq-zat-fact-explorer sq-3d-scene"

      data-sq-fact-explorer

      data-selected-fact="${selectedFact}"

    >


      <div class="sq-zat-fact-explorer-intro sq-surface-3d">

        <p>

          Pilih objek di bawah ini untuk melihat

          bagaimana perubahan zat terjadi di sekitar kita.

        </p>

      </div>


      <div

        class="sq-zat-fact-grid sq-stagger"

        role="group"

        aria-label="Pilih objek fenomena sains"

      >

        ${cards}

      </div>


      <div

        class="sq-zat-fact-detail-container"

        data-sq-fact-detail

        aria-live="polite"

        aria-atomic="true"

      >

        ${renderFactDetails(fact)}

      </div>


    </div>

  `;

}


/* =========================================================
06. FACT HOTSPOT CONTROLLER
========================================================= */

/**
 * Membuat fitur fakta sains interaktif.
 *
 * @returns {Object}
 */

export function createFactHotspots() {


  /* ================================================
     INTERNAL STATE
  ================================================ */

  let selectedFact = 'es-batu';

  let mountedContainer = null;


  /* ================================================
     UPDATE SELECTED FACT
  ================================================ */

  function updateDetails({ animateDetail = false } = {}) {

    if (!mountedContainer) {

      return;

    }


    const fact = SCIENCE_FACTS[selectedFact];


    /* --------------------------------------------
       UPDATE ACTIVE CARDS
    -------------------------------------------- */

    const cards = mountedContainer.querySelectorAll(
      '[data-sq-fact]'
    );


    cards.forEach((card) => {

      const isActive =
        card.dataset.sqFact === selectedFact;


      card.classList.toggle(
        'is-active',
        isActive
      );


      card.setAttribute(
        'aria-pressed',
        String(isActive)
      );

    });


    /* --------------------------------------------
       UPDATE DETAIL PANEL
    -------------------------------------------- */

    const detailContainer = mountedContainer.querySelector(
      '[data-sq-fact-detail]'
    );


    if (detailContainer) {

      detailContainer.innerHTML =
        renderFactDetails(fact);

      if (animateDetail) {
        detailContainer.classList.remove('sq-stage-transition');
        void detailContainer.offsetWidth;
        detailContainer.classList.add('sq-stage-transition');
      }

    }


    /* --------------------------------------------
       UPDATE EXPLORER DATA
    -------------------------------------------- */

    mountedContainer.dataset.selectedFact =
      selectedFact;

  }


  /* ================================================
     SELECT FACT
  ================================================ */

  function selectFact(factId, { animateDetail = true } = {}) {

    if (!SCIENCE_FACTS[factId]) {

      return false;

    }


    selectedFact = factId;


    updateDetails({ animateDetail });


    return true;

  }


  /* ================================================
     GET SELECTED FACT
  ================================================ */

  function getSelectedFact() {

    return selectedFact;

  }


  /* ================================================
     GET FACT DETAIL
  ================================================ */

  function getFactData(factId) {

    const fact = SCIENCE_FACTS[factId];


    if (!fact) {

      return null;

    }


    return {
      ...fact,
    };

  }


  /* ================================================
     GET ALL FACTS
  ================================================ */

  function getAllFacts() {

    return Object.values(SCIENCE_FACTS).map(
      (fact) => ({
        ...fact,
      })
    );

  }


  /* =================================================
07. INITIAL HTML
  ================================================= */

  const html = renderFactExplorer(
    selectedFact
  );


  /* =================================================
08. MOUNT AND EVENT HANDLING
  ================================================= */

  function mount({ container } = {}) {

    if (!container) {

      return;

    }


    mountedContainer = container;


    updateDetails({ animateDetail: false });


    /* --------------------------------------------
       HANDLE FACT CARD CLICK
    -------------------------------------------- */

    function handleFactSelection(event) {

      const button = event.target.closest?.(
        '[data-sq-fact]'
      );


      if (
        !button ||
        !mountedContainer.contains(button)
      ) {

        return;

      }


      selectFact(
        button.dataset.sqFact,
        { animateDetail: true }
      );

    }


    mountedContainer.addEventListener(
      'click',
      handleFactSelection
    );


    /* --------------------------------------------
       CLEANUP
    -------------------------------------------- */

    return () => {

      mountedContainer?.removeEventListener(
        'click',
        handleFactSelection
      );


      mountedContainer = null;

    };

  }


  /* =================================================
09. PUBLIC API
  ================================================= */

  return {

    html,

    mount,

    selectFact,

    getSelectedFact,

    getFactData,

    getAllFacts,

  };

}


/* =========================================================
   END OF HOTSPOT FAKTA SAINS
========================================================= */