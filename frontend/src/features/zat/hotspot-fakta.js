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

let factArtworkInstance = 0;

/* ---------------------------------------------------------
   HYDRO-GLASS PHENOMENA ARTWORK
   Five bespoke translucent scientific object illustrations.
--------------------------------------------------------- */
function renderFactArtwork(factId) {
  const key = `sqFact${String(factId).replace(/[^a-z0-9]/gi, '')}${++factArtworkInstance}`;
  const ids = {
    ice: `${key}Ice`,
    glass: `${key}Glass`,
    water: `${key}Water`,
    cloth: `${key}Cloth`,
    crystal: `${key}Crystal`,
    vapor: `${key}Vapor`,
    shadow: `${key}Shadow`,
    glow: `${key}Glow`,
    blur: `${key}Blur`
  };

  const objects = {
    'es-batu': {
      className: 'sq-fact-artwork--ice',
      markup: `
        <ellipse cx="120" cy="170" rx="68" ry="13" class="sq-fact-object-shadow" />
        <g filter="url(#${ids.shadow})">
          <path d="M54 76 111 43 184 69 125 106Z" fill="url(#${ids.ice})" />
          <path d="M54 76 125 106 125 176 54 141Z" fill="url(#${ids.glass})" />
          <path d="M125 106 184 69 184 137 125 176Z" fill="#54AFCF" fill-opacity=".63" />
          <path d="M54 76 111 43 184 69 125 106Z" fill="none" stroke="#F6FFFF" stroke-opacity=".88" stroke-width="2" />
          <path d="M54 76 125 106 125 176 54 141Z" fill="none" stroke="#DFFAFF" stroke-opacity=".77" stroke-width="1.7" />
          <path d="M125 106 184 69 184 137 125 176Z" fill="none" stroke="#E2FBFF" stroke-opacity=".66" stroke-width="1.5" />
          <path d="m78 75 34-20 42 15-35 23Z" fill="#FFFFFF" fill-opacity=".18" />
          <path d="m68 83 49 26v49" fill="none" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="4" stroke-linecap="round" />
          <path d="m139 103 32-20v42" fill="none" stroke="#E6FCFF" stroke-opacity=".55" stroke-width="2.6" stroke-linecap="round" />
          <path d="m91 67 17-10m-6 16 18-10" stroke="#FFFFFF" stroke-opacity=".92" stroke-width="3.5" stroke-linecap="round" />
          <path d="m135 150 26-16" stroke="#C9F2FA" stroke-opacity=".52" stroke-width="2.1" stroke-linecap="round" />
          <path d="m115 113 7 4v10" fill="none" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="1.5" />
        </g>
        <circle cx="197" cy="48" r="5" class="sq-fact-glass-droplet" />
        <circle cx="40" cy="119" r="3" class="sq-fact-glass-droplet sq-fact-glass-droplet--delay" />
        <path d="M205 96v22m-11-11h22" class="sq-fact-glass-spark" />
        <path d="M42 54c8-13 18-16 28-18" class="sq-fact-reflection-arc" />
      `
    },
    'air-dipanaskan': {
      className: 'sq-fact-artwork--water',
      markup: `
        <ellipse cx="120" cy="174" rx="60" ry="11" class="sq-fact-object-shadow" />
        <path d="M70 49h100l-10 105q-40 23-80 0Z" fill="url(#${ids.glass})" class="sq-fact-glass-vessel" />
        <path d="M75 98q22-10 45 0t45 0l-8 52q-37 17-74 0Z" fill="url(#${ids.water})" opacity=".92" />
        <path d="M75 98q22-10 45 0t45 0" class="sq-fact-liquid-surface" />
        <path d="M82 56 87 145m70-88-7 83" class="sq-fact-vessel-reflection" />
        <path d="M70 49q50 9 100 0" fill="none" stroke="#FFFFFF" stroke-opacity=".92" stroke-width="4" stroke-linecap="round" />
        <ellipse cx="120" cy="49" rx="50" ry="6" fill="#FFFFFF" fill-opacity=".28" stroke="#C9F2EE" stroke-opacity=".7" />
        <circle cx="104" cy="126" r="5" class="sq-fact-boil-bubble" />
        <circle cx="133" cy="139" r="3.2" class="sq-fact-boil-bubble sq-fact-boil-bubble--delay" />
        <circle cx="143" cy="116" r="2.5" class="sq-fact-boil-bubble" />
        <path d="M93 43c-17-20 15-25-1-43m27 43c-16-21 17-25 1-44m25 44c-14-18 13-23 1-39" class="sq-fact-steam-line" />
        <path d="M84 163q36-11 72 0" class="sq-fact-heat-ripple" />
        <circle cx="183" cy="69" r="4" class="sq-fact-glass-droplet" />
      `
    },
    'pakaian-basah': {
      className: 'sq-fact-artwork--cloth',
      markup: `
        <ellipse cx="120" cy="176" rx="61" ry="10" class="sq-fact-object-shadow" />
        <path d="M38 51h164" class="sq-fact-clothesline" />
        <path d="M72 48 87 62l33-7 33 7 15-14 29 17-16 27-11-8v78H70V84l-11 8-16-27Z" fill="url(#${ids.cloth})" class="sq-fact-shirt-glass" />
        <path d="m87 62 33 17 33-17m-33 17v74m-48-55 20 9m73-9-20 9" class="sq-fact-shirt-fold" />
        <path d="M103 79q-10 15-4 28m33-23q-8 15-2 26" fill="none" stroke="#FFFFFF" stroke-opacity=".62" stroke-width="2" stroke-linecap="round" />
        <path d="M84 120q9 10 18 0m18 15q10 9 19-1" class="sq-fact-shirt-water" />
        <path d="M76 162q44 8 88 0" class="sq-fact-wet-hem" />
        <circle cx="187" cy="36" r="15" class="sq-fact-soft-sun" />
        <path d="M187 12v-8m23 32h8m-37-16-6-6m29 29 6 6" class="sq-fact-sun-ray" />
        <path d="M52 42c-11-14 9-20 0-33m22 31c-8-12 10-18 3-29" class="sq-fact-steam-line sq-fact-steam-line--soft" />
        <path d="M97 108c-8 12-8 18 0 22 7-3 7-10 0-22Zm47 8c-6 9-6 14 0 17 6-3 6-8 0-17Z" fill="#8BD4E0" fill-opacity=".55" stroke="#F3FFFF" stroke-opacity=".9" stroke-width="1.2" />
      `
    },
    'gelas-dingin': {
      className: 'sq-fact-artwork--cold-glass',
      markup: `
        <ellipse cx="120" cy="175" rx="56" ry="10" class="sq-fact-object-shadow" />
        <path d="M75 43h90l-11 115q-34 20-68 0Z" fill="url(#${ids.glass})" class="sq-fact-glass-vessel" />
        <path d="M81 91h78l-7 63q-31 16-62 0Z" fill="url(#${ids.water})" opacity=".63" />
        <path d="M80 91q39-10 79 0" class="sq-fact-liquid-surface" />
        <path d="M88 52 83 137m69-84-8 93" class="sq-fact-vessel-reflection" />
        <path d="M75 43q45 9 90 0" fill="none" stroke="#FFFFFF" stroke-opacity=".95" stroke-width="4" stroke-linecap="round" />
        <ellipse cx="120" cy="43" rx="45" ry="5" fill="#FFFFFF" fill-opacity=".22" stroke="#DDF8FA" stroke-opacity=".75" />
        <g class="sq-fact-condensation-drops">
          <circle cx="64" cy="76" r="5" class="sq-fact-glass-droplet" />
          <circle cx="171" cy="68" r="4.2" class="sq-fact-glass-droplet sq-fact-glass-droplet--delay" />
          <circle cx="169" cy="111" r="6" class="sq-fact-glass-droplet" />
          <circle cx="61" cy="126" r="3.4" class="sq-fact-glass-droplet sq-fact-glass-droplet--delay" />
          <circle cx="151" cy="144" r="2.5" class="sq-fact-glass-droplet" />
        </g>
        <path d="M53 52v17m-7-8.5h14m126 42v14m-6-7h12" class="sq-fact-glass-spark" />
        <path d="M67 86c-5-8-5-13 0-19m106 10c-5-8-5-13 0-19" class="sq-fact-condensation-trail" />
      `
    },
    'kapur-barus': {
      className: 'sq-fact-artwork--crystal',
      markup: `
        <ellipse cx="120" cy="174" rx="62" ry="11" class="sq-fact-object-shadow" />
        <g filter="url(#${ids.shadow})">
          <path d="M65 83 116 51 177 76 124 111Z" fill="url(#${ids.crystal})" />
          <path d="M65 83 124 111v62l-59-34Z" fill="#B9E6D6" fill-opacity=".78" />
          <path d="M124 111 177 76v63l-53 34Z" fill="#3D9B95" fill-opacity=".7" />
          <path d="M65 83 116 51 177 76 124 111Z" fill="none" stroke="#F5FFFA" stroke-opacity=".9" stroke-width="2" />
          <path d="M65 83 124 111v62l-59-34Z" fill="none" stroke="#E3FFF5" stroke-opacity=".72" stroke-width="1.5" />
          <path d="M124 111 177 76v63l-53 34Z" fill="none" stroke="#E3FFF5" stroke-opacity=".68" stroke-width="1.5" />
          <path d="m83 81 33-20 41 17-34 23Z" fill="#FFFFFF" fill-opacity=".19" />
          <path d="m78 91 43 23v44" fill="none" stroke="#FFFFFF" stroke-opacity=".76" stroke-width="3.4" stroke-linecap="round" />
          <path d="m139 107 28-19v39" fill="none" stroke="#ECFFF8" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round" />
          <path d="m97 71 18-11m20 51 20-13" fill="none" stroke="#FFFFFF" stroke-opacity=".78" stroke-width="2.5" stroke-linecap="round" />
        </g>
        <path d="M81 66c-12-16 12-23 2-39m39 21c-13-18 13-23 0-40m39 55c-10-14 10-18 1-31" class="sq-fact-steam-line sq-fact-steam-line--soft" />
        <circle cx="191" cy="52" r="4" class="sq-fact-glass-droplet" />
      `
    }
  };

  const selected = objects[factId];
  if (!selected) return '';

  return `
    <svg viewBox="0 0 240 205"
      class="sq-fact-artwork ${selected.className}"
      aria-hidden="true" focusable="false"
      xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${ids.ice}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity=".98"/>
          <stop offset="40%" stop-color="#BAE6FD" stop-opacity=".92"/>
          <stop offset="100%" stop-color="#0284C7" stop-opacity=".72"/>
        </linearGradient>
        <linearGradient id="${ids.glass}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity=".94"/>
          <stop offset="42%" stop-color="#D9F7F2" stop-opacity=".58"/>
          <stop offset="100%" stop-color="#5BAFC0" stop-opacity=".35"/>
        </linearGradient>
        <linearGradient id="${ids.water}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#99F6E4" stop-opacity=".88"/>
          <stop offset="48%" stop-color="#0D9488" stop-opacity=".8"/>
          <stop offset="100%" stop-color="#115E59" stop-opacity=".72"/>
        </linearGradient>
        <linearGradient id="${ids.cloth}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#F0FFFF" stop-opacity=".94"/>
          <stop offset="44%" stop-color="#A5DFE4" stop-opacity=".78"/>
          <stop offset="100%" stop-color="#3F93A7" stop-opacity=".7"/>
        </linearGradient>
        <linearGradient id="${ids.crystal}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity=".98"/>
          <stop offset="42%" stop-color="#B7E9D7" stop-opacity=".9"/>
          <stop offset="100%" stop-color="#308E87" stop-opacity=".7"/>
        </linearGradient>
        <linearGradient id="${ids.vapor}" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stop-color="#71C8D1" stop-opacity=".48"/>
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity=".04"/>
        </linearGradient>
        <radialGradient id="${ids.glow}">
          <stop offset="0%" stop-color="#5DBDC0" stop-opacity=".28"/>
          <stop offset="100%" stop-color="#5DBDC0" stop-opacity="0"/>
        </radialGradient>
        <filter id="${ids.shadow}" x="-35%" y="-35%" width="170%" height="180%">
          <feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#247B8C" flood-opacity=".22"/>
        </filter>
        <filter id="${ids.blur}" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="5"/>
        </filter>
      </defs>
      <ellipse cx="120" cy="172" rx="93" ry="24" fill="url(#${ids.glow})"/>
      ${selected.markup}
    </svg>
  `;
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