/* =========================================================
   SCIQUEST 7
   EKSPLORASI PERUBAHAN WUJUD ZAT

1. Phase Change Data
2. State Visual Configuration
3. Particle Illustration
4. Phase Card Renderer
5. Detail Information Renderer
6. Main Explorer Renderer
7. Phase Selection Controller
8. DOM Update
9. Mount and Cleanup

   Supported processes:
- Mencair
- Membeku
- Menguap
- Mengembun
- Menyublim
- Mengkristal
========================================================= */


/* =========================================================
1. PHASE CHANGE DATA
========================================================= */

const PHASE_CHANGES = {

  mencair: {

    id: 'mencair',

    name: 'Mencair',

    fromState: 'padat',

    toState: 'cair',

    fromLabel: 'Padat',

    toLabel: 'Cair',

    symbol: '◆',

    direction: 'Padat → Cair',

    energyType: 'Menyerap kalor',

    energyClass: 'endothermic',

    energyDescription:
      'Zat menyerap kalor dari lingkungan sehingga energi partikel meningkat dan susunannya menjadi lebih bebas.',

    explanation:
      'Mencair adalah perubahan wujud zat dari padat menjadi cair karena menerima kalor. Partikel memperoleh energi sehingga dapat bergerak dan bergeser lebih bebas.',

    example:
      'Es batu yang dibiarkan di luar lemari pendingin akan mencair menjadi air.',

    exampleTitle: 'Es batu menjadi air',

    scienceFact:
      'Selama proses mencair berlangsung pada tekanan tetap, suhu zat murni tetap berada di sekitar titik leburnya sampai seluruh zat berubah menjadi cair.',

  },


  membeku: {

    id: 'membeku',

    name: 'Membeku',

    fromState: 'cair',

    toState: 'padat',

    fromLabel: 'Cair',

    toLabel: 'Padat',

    symbol: '❄',

    direction: 'Cair → Padat',

    energyType: 'Melepaskan kalor',

    energyClass: 'exothermic',

    energyDescription:
      'Zat melepaskan kalor ke lingkungan sehingga energi partikel berkurang dan gerakannya menjadi lebih terbatas.',

    explanation:
      'Membeku adalah perubahan wujud zat dari cair menjadi padat karena kehilangan kalor. Partikel menjadi kurang bebas bergerak dan membentuk susunan yang lebih teratur.',

    example:
      'Air yang dimasukkan ke dalam freezer dapat berubah menjadi es.',

    exampleTitle: 'Air menjadi es',

    scienceFact:
      'Pada tekanan sekitar 1 atmosfer, air murni membeku pada suhu sekitar 0°C.',

  },


  menguap: {

    id: 'menguap',

    name: 'Menguap',

    fromState: 'cair',

    toState: 'gas',

    fromLabel: 'Cair',

    toLabel: 'Gas',

    symbol: '♨',

    direction: 'Cair → Gas',

    energyType: 'Menyerap kalor',

    energyClass: 'endothermic',

    energyDescription:
      'Zat menyerap kalor sehingga partikel memiliki energi cukup untuk meninggalkan fase cair dan menjadi gas.',

    explanation:
      'Menguap adalah perubahan wujud zat dari cair menjadi gas. Proses ini dapat berlangsung pada permukaan zat cair dan tidak harus menunggu zat mencapai titik didih.',

    example:
      'Air pada pakaian basah perlahan berubah menjadi uap ketika dijemur.',

    exampleTitle: 'Air menguap saat dijemur',

    scienceFact:
      'Penguapan dapat terjadi pada berbagai suhu. Semakin tinggi suhu, umumnya semakin cepat laju penguapan.',

  },


  mengembun: {

    id: 'mengembun',

    name: 'Mengembun',

    fromState: 'gas',

    toState: 'cair',

    fromLabel: 'Gas',

    toLabel: 'Cair',

    symbol: '◌',

    direction: 'Gas → Cair',

    energyType: 'Melepaskan kalor',

    energyClass: 'exothermic',

    energyDescription:
      'Uap melepaskan kalor ke lingkungan sehingga energi partikel berkurang dan partikel menjadi lebih dekat.',

    explanation:
      'Mengembun adalah perubahan wujud zat dari gas menjadi cair. Proses ini terjadi ketika gas kehilangan kalor dan berubah menjadi titik-titik cairan.',

    example:
      'Permukaan luar gelas berisi air dingin dapat dipenuhi titik-titik air akibat uap air di udara mengembun.',

    exampleTitle: 'Titik air pada gelas dingin',

    scienceFact:
      'Embun pada permukaan benda terbentuk ketika udara lembap bersentuhan dengan permukaan yang cukup dingin.',

  },


  menyublim: {

    id: 'menyublim',

    name: 'Menyublim',

    fromState: 'padat',

    toState: 'gas',

    fromLabel: 'Padat',

    toLabel: 'Gas',

    symbol: '✧',

    direction: 'Padat → Gas',

    energyType: 'Menyerap kalor',

    energyClass: 'endothermic',

    energyDescription:
      'Zat menyerap kalor sehingga partikel dapat berpindah langsung dari susunan padat menjadi gas.',

    explanation:
      'Menyublim adalah perubahan wujud zat dari padat langsung menjadi gas tanpa melalui fase cair terlebih dahulu.',

    example:
      'Kapur barus yang disimpan di lemari lama-kelamaan mengecil karena berubah menjadi gas.',

    exampleTitle: 'Kapur barus mengecil',

    scienceFact:
      'Beberapa zat padat dapat menyublim pada kondisi tertentu tanpa melewati fase cair yang terlihat.',

  },


  mengkristal: {

    id: 'mengkristal',

    name: 'Mengkristal',

    fromState: 'gas',

    toState: 'padat',

    fromLabel: 'Gas',

    toLabel: 'Padat',

    symbol: '❖',

    direction: 'Gas → Padat',

    energyType: 'Melepaskan kalor',

    energyClass: 'exothermic',

    energyDescription:
      'Gas melepaskan kalor sehingga partikel kehilangan energi dan membentuk susunan yang lebih rapat dan teratur.',

    explanation:
      'Mengkristal merupakan perubahan wujud zat dari gas langsung menjadi padat tanpa melalui fase cair terlebih dahulu. Proses ini juga dikenal sebagai deposisi atau desublimasi.',

    example:
      'Uap air di udara dapat berubah langsung menjadi kristal es pada permukaan yang sangat dingin.',

    exampleTitle: 'Terbentuknya kristal es',

    scienceFact:
      'Pembentukan kristal es pada kondisi tertentu dapat terjadi ketika uap air langsung berubah menjadi es.',

  },

};


/* =========================================================
02. STATE VISUAL CONFIGURATION
========================================================= */

const STATE_VISUALS = {

  padat: {

    label: 'PADAT',

    color: '#0284C7',
    light: '#BAE6FD',
    deep: '#0C4A6E',

    positions: [

      [8, 8], [23, 8], [38, 8], [53, 8],

      [8, 23], [23, 23], [38, 23], [53, 23],

    ],

  },


  cair: {

    label: 'CAIR',

    color: '#0D9488',
    light: '#99F6E4',
    deep: '#115E59',

    positions: [

      [2, 26], [18, 17], [31, 27], [47, 17],

      [11, 40], [27, 39], [42, 38], [57, 32],

    ],

  },


  gas: {

    label: 'GAS',

    color: '#38BDF8',
    light: '#CCFBF1',
    deep: '#075985',

    positions: [

      [0, 1], [24, 0], [52, 4], [8, 21],

      [40, 20], [62, 22], [22, 41], [52, 43],

    ],

  },

};


/* =========================================================
03. PARTICLE ILLUSTRATION
========================================================= */

function renderMiniParticleState(state, offset = 0, gradientId = '') {

  const visual = STATE_VISUALS[state];

  const motionClass =
    state === 'padat'
      ? 'sq-zat-particle--padat'
      : state === 'cair'
        ? 'sq-zat-particle--cair'
        : 'sq-zat-particle--gas';


  const particles = visual.positions.map(
    ([x, y], index) => {

      const cx = x + offset;
      const delay = (index % 6) * 0.14;

      return `

        <g class="sq-phase-mini-node">

          <circle cx="${cx}" cy="${y}" r="7" class="sq-phase-mini-aura" />
          <circle
            cx="${cx}" cy="${y}" r="5.05"
            fill="url(#${gradientId})"
            class="sq-phase-mini-particle ${motionClass}"
            style="--particle-delay: ${delay}s"
          />

          <ellipse cx="${cx - 1.55}" cy="${y - 1.9}" rx="1.9" ry="1.12"
            transform="rotate(-28 ${cx - 1.55} ${y - 1.9})" class="sq-phase-mini-highlight" />
          <circle cx="${cx + 1.75}" cy="${y - .5}" r=".72" class="sq-phase-mini-highlight-secondary" />
          <path d="M ${cx - 2.7} ${y + 2.9} Q ${cx} ${y + 4.1} ${cx + 2.7} ${y + 2.6}" class="sq-phase-mini-rim" />

        </g>

      `;

    }
  ).join('');


  return `

    <g class="sq-phase-mini-state sq-3d-depth-1">

      ${particles}

    </g>

  `;

}


/* =========================================================
04. PHASE DIAGRAM RENDERER
========================================================= */

function renderPhaseDiagram(phase) {

  const fromVisual = STATE_VISUALS[phase.fromState];

  const toVisual = STATE_VISUALS[phase.toState];
  const fromGradient = `sqPhaseParticle-${phase.id}-from`;
  const toGradient = `sqPhaseParticle-${phase.id}-to`;
  const arrowGradient = `sqPhaseArrow-${phase.id}`;


  return `

    <svg

      class="sq-phase-diagram sq-3d-scene ${phase.energyClass}"

      viewBox="0 0 250 78"

      role="img"

      aria-label="${phase.direction}"

      xmlns="http://www.w3.org/2000/svg"

    >
      <defs>
        <radialGradient id="${fromGradient}" cx="30%" cy="24%" r="78%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity=".98" />
          <stop offset="14%" stop-color="${fromVisual.light}" />
          <stop offset="50%" stop-color="${fromVisual.color}" />
          <stop offset="100%" stop-color="${fromVisual.deep}" />
        </radialGradient>
        <radialGradient id="${toGradient}" cx="30%" cy="24%" r="78%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity=".98" />
          <stop offset="14%" stop-color="${toVisual.light}" />
          <stop offset="50%" stop-color="${toVisual.color}" />
          <stop offset="100%" stop-color="${toVisual.deep}" />
        </radialGradient>
        <radialGradient id="${fromGradient}-aura">
          <stop offset="0%" stop-color="${fromVisual.color}" stop-opacity=".38" />
          <stop offset="100%" stop-color="${fromVisual.color}" stop-opacity="0" />
        </radialGradient>
        <radialGradient id="${toGradient}-aura">
          <stop offset="0%" stop-color="${toVisual.color}" stop-opacity=".38" />
          <stop offset="100%" stop-color="${toVisual.color}" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="${arrowGradient}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#2B6CB0" />
          <stop offset="100%" stop-color="#0D9488" />
        </linearGradient>
        <linearGradient id="${phase.id}-mini-glass" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity=".9" />
          <stop offset="100%" stop-color="#B9E6E2" stop-opacity=".24" />
        </linearGradient>
      </defs>

      <rect

        x="0"

        y="0"

        width="76"

        height="64"

        rx="13"

        fill="${fromVisual.color}"
        fill-opacity="0.13"
        class="sq-phase-chamber sq-phase-chamber--${phase.fromState}"

      />


      <rect

        x="174"

        y="0"

        width="76"

        height="64"

        rx="13"

        fill="${toVisual.color}"
        fill-opacity="0.13"
        class="sq-phase-chamber sq-phase-chamber--${phase.toState}"

      />


      ${renderMiniParticleState(phase.fromState, 7, fromGradient)}


      <path

        d="M84 32 H164 M155 23 L164 32 L155 41"

        fill="none"

        stroke="url(#${arrowGradient})"

        stroke-width="2.2"

        stroke-linecap="round"

        stroke-linejoin="round"

        class="sq-phase-flow-arrow"

      />


      ${renderMiniParticleState(phase.toState, 181, toGradient)}


      <text

        x="38"

        y="76"

        text-anchor="middle"

        class="sq-phase-diagram-label"

      >

        ${phase.fromLabel}

      </text>


      <text

        x="212"

        y="76"

        text-anchor="middle"

        class="sq-phase-diagram-label"

      >

        ${phase.toLabel}

      </text>


    </svg>

  `;

}


/* =========================================================
05. PHASE CARD RENDERER
========================================================= */

function renderPhaseCard(phase, selectedPhase) {

  const isActive = phase.id === selectedPhase;


  return `

    <button

      type="button"

      class="

        sq-phase-card

        sq-3d-card

        sq-interactive

        sq-interactive-ripple

        ${isActive ? 'is-active' : ''}

      "

      data-sq-phase="${phase.id}"
      data-energy="${phase.energyClass}"
      aria-pressed="${isActive}"

    >

      <div class="sq-phase-card-top sq-3d-depth-1">

        <span class="sq-phase-card-symbol sq-float-gentle" aria-hidden="true">

          ${phase.symbol}

        </span>


        <span class="sq-phase-card-number">

          ${String(
            Object.keys(PHASE_CHANGES).indexOf(phase.id) + 1
          ).padStart(2, '0')}

        </span>

      </div>


      <h3 class="sq-phase-card-title sq-3d-depth-1">

        ${phase.name}

      </h3>


      <p class="sq-phase-card-direction sq-3d-depth-1"><span class="sq-phase-direction-label">${phase.direction}</span></p>


      <div class="sq-phase-card-diagram sq-surface-3d sq-3d-depth-2">

        ${renderPhaseDiagram(phase)}

      </div>


      <div class="sq-phase-card-footer sq-3d-depth-1">

        <span class="sq-phase-card-energy ${phase.energyClass}">
          <span class="sq-phase-energy-icon" aria-hidden="true">${phase.energyClass === 'endothermic' ? '♨' : '❄'}</span>
          ${phase.energyType}
        </span>


        <span
          class="sq-phase-card-indicator"
          aria-hidden="true"
        >
          <span class="sq-phase-card-indicator-arrow" aria-hidden="true">→</span>
          <span class="sq-phase-card-indicator-label">Mulai</span>
        </span>

      </div>

    </button>

  `;

}


/* =========================================================
06. DETAIL INFORMATION RENDERER
========================================================= */

function renderPhaseDetails(phase) {

  const energyIcon = phase.energyClass === 'endothermic'

    ? '↑'

    : '↓';


  return `

    <div class="sq-phase-detail-panel sq-surface-3d sq-3d-depth-2">

      <div class="sq-phase-detail-header">

        <div>

          <span class="sq-phase-detail-eyebrow">

            PENJELASAN PROSES

          </span>


          <h3 data-sq-phase-detail-title>

            ${phase.name}

          </h3>

        </div>


        <span
          class="sq-phase-detail-symbol sq-float-gentle"
          aria-hidden="true"
        >

          ${phase.symbol}

        </span>

      </div>


      <div class="sq-phase-detail-direction sq-3d-depth-1">

        <div class="sq-phase-state">

          <span class="sq-phase-state-label">

            WUJUD AWAL

          </span>


          <strong>

            ${phase.fromLabel}

          </strong>

        </div>


        <span class="sq-phase-direction-arrow sq-float-gentle">

          →

        </span>


        <div class="sq-phase-state">

          <span class="sq-phase-state-label">

            WUJUD AKHIR

          </span>


          <strong>

            ${phase.toLabel}

          </strong>

        </div>

      </div>


      <div class="sq-phase-detail-description">

        <p data-sq-phase-description>

          ${phase.explanation}

        </p>

      </div>


      <div class="sq-phase-detail-energy ${phase.energyClass}">

        <div class="sq-phase-energy-icon sq-float-gentle" aria-hidden="true">

          ${energyIcon}

        </div>


        <div>

          <span class="sq-phase-energy-label">

            PERPINDAHAN KALOR

          </span>


          <strong data-sq-phase-energy>

            ${phase.energyType}

          </strong>


          <p data-sq-phase-energy-description>

            ${phase.energyDescription}

          </p>

        </div>

      </div>


      <div class="sq-phase-detail-example">

        <span class="sq-phase-example-label">

          CONTOH DALAM KEHIDUPAN SEHARI-HARI

        </span>


        <h4 data-sq-phase-example-title>

          ${phase.exampleTitle}

        </h4>


        <p data-sq-phase-example>

          ${phase.example}

        </p>

      </div>


      <div class="sq-phase-detail-fact">

        <span class="sq-star-sparkle" aria-hidden="true">✦</span>


        <p data-sq-phase-fact>

          ${phase.scienceFact}

        </p>

      </div>


    </div>

  `;

}


/* =========================================================
07. MAIN EXPLORER RENDERER
========================================================= */

function renderPhaseExplorer(selectedPhase) {

  const phase = PHASE_CHANGES[selectedPhase];


  const cards = Object.values(PHASE_CHANGES)

    .map((item) => renderPhaseCard(
      item,
      selectedPhase
    ))

    .join('');


  return `

    <div

      class="sq-zat-phase-explorer sq-3d-scene"

      data-sq-phase-explorer

      data-selected-phase="${selectedPhase}"

    >


      <!-- Exploration Instruction -->

      <div class="sq-phase-introduction sq-surface-3d">

        <span class="sq-phase-introduction-symbol sq-float-gentle" aria-hidden="true">

          ◈

        </span>


        <p>

          Pilih salah satu proses perubahan wujud

          untuk mengetahui arah perubahan, penjelasan,

          dan contoh dalam kehidupan sehari-hari.

        </p>


      </div>


      <!-- Phase Selection Cards -->

      <div

        class="sq-phase-card-grid sq-stagger"

        role="group"

        aria-label="Pilih perubahan wujud zat"

      >

        ${cards}

      </div>


      <!-- Selected Phase Details -->

      <div

        class="sq-phase-detail-container"

        data-sq-phase-detail

        aria-live="polite"

        aria-atomic="true"

      >

        ${renderPhaseDetails(phase)}

      </div>


      <!-- Learning Summary -->

      <div class="sq-phase-summary">

        <button
          type="button"
          class="sq-phase-summary-item sq-interactive"
          data-sq-summary-phase="mencair"
        >

          <span class="sq-phase-summary-marker endothermic sq-glow-beacon"></span>

          <div>

            <strong>Menyerap kalor</strong>

            <span>Mencair, menguap, menyublim</span>

          </div>

        </button>


        <button
          type="button"
          class="sq-phase-summary-item sq-interactive"
          data-sq-summary-phase="membeku"
        >

          <span class="sq-phase-summary-marker exothermic sq-glow-beacon"></span>

          <div>

            <strong>Melepaskan kalor</strong>

            <span>Membeku, mengembun, mengkristal</span>

          </div>

        </button>

      </div>


    </div>

  `;

}


/* =========================================================
08. PHASE CHANGE CONTROLLER
========================================================= */

/**
 * Membuat eksplorasi perubahan wujud zat.
 *
 * @param {Object} options
 * @param {Function} options.onSelect
 *
 * @returns {Object}
 */

export function createPhaseChangeExplorer({

  onSelect = () => {},

} = {}) {


  /* ================================================
     VALIDATION
  ================================================ */

  if (typeof onSelect !== 'function') {

    throw new TypeError(
      'SciQuest 7: onSelect harus berupa function.'
    );

  }


  /* ================================================
     INTERNAL STATE
  ================================================ */

  let selectedPhase = 'mencair';

  let mountedContainer = null;


  /* ================================================
     UPDATE DETAILS
  ================================================ */

  function updateDetails({ animateDetail = false } = {}) {

    if (!mountedContainer) {

      return;

    }


    const phase = PHASE_CHANGES[selectedPhase];


    /* Update selected card */

    const cards = mountedContainer.querySelectorAll(
      '[data-sq-phase]'
    );


    cards.forEach((card) => {

      const isActive =
        card.dataset.sqPhase === selectedPhase;


      card.classList.toggle(
        'is-active',
        isActive
      );


      card.setAttribute(
        'aria-pressed',
        String(isActive)
      );

    });


    /* Update detail panel */

    const detailContainer = mountedContainer.querySelector(
      '[data-sq-phase-detail]'
    );


    if (detailContainer) {

      detailContainer.innerHTML =
        renderPhaseDetails(phase);

      if (animateDetail) {
        detailContainer.classList.remove('sq-stage-transition');
        void detailContainer.offsetWidth;
        detailContainer.classList.add('sq-stage-transition');
      }

    }


    /* Update explorer state */

    mountedContainer.dataset.selectedPhase =
      selectedPhase;

  }


  /* ================================================
     SELECT PHASE
  ================================================ */

  function selectPhase(phaseId, { animateDetail = true } = {}) {

    const phase = PHASE_CHANGES[phaseId];


    if (!phase) {

      return false;

    }


    selectedPhase = phaseId;


    updateDetails({ animateDetail });


    /*
      Notify parent page so that the particle
      simulator can display the resulting state.
    */

    onSelect(phase.toState);


    return true;

  }


  /* ================================================
     GET SELECTED PHASE
  ================================================ */

  function getSelectedPhase() {

    return selectedPhase;

  }


  /* ================================================
     GET PHASE DATA
  ================================================ */

  function getPhaseData(phaseId) {

    const phase = PHASE_CHANGES[phaseId];


    if (!phase) {

      return null;

    }


    return {
      ...phase,
    };

  }


  /* ================================================
     GET ALL PHASE DATA
  ================================================ */

  function getAllPhases() {

    return Object.values(PHASE_CHANGES).map(
      (phase) => ({
        ...phase,
      })
    );

  }


  /* =================================================
09. INITIAL HTML
  ================================================= */

  const html = renderPhaseExplorer(
    selectedPhase
  );


  /* =================================================
10. MOUNT AND EVENT HANDLING
  ================================================= */

  function mount({ container } = {}) {

    if (!container) {

      return;

    }


    mountedContainer = container;


    updateDetails({ animateDetail: false });


    /* --------------------------------------------
       HANDLE PHASE SELECTION
    -------------------------------------------- */

    function handlePhaseSelection(event) {

      const button = event.target.closest?.(
        '[data-sq-phase]'
      );


      if (
        button &&
        mountedContainer.contains(button)
      ) {

        selectPhase(
          button.dataset.sqPhase,
          { animateDetail: true }
        );

        return;

      }


      const summaryButton = event.target.closest?.(
        '[data-sq-summary-phase]'
      );


      if (
        summaryButton &&
        mountedContainer.contains(summaryButton)
      ) {

        selectPhase(
          summaryButton.dataset.sqSummaryPhase,
          { animateDetail: true }
        );

      }

    }


    mountedContainer.addEventListener(
      'click',
      handlePhaseSelection
    );


    /* --------------------------------------------
       INITIAL SIMULATOR SYNCHRONIZATION
    -------------------------------------------- */

    const initialPhase = PHASE_CHANGES[selectedPhase];

    onSelect(initialPhase.toState);


    /* --------------------------------------------
       CLEANUP
    -------------------------------------------- */

    return () => {

      mountedContainer?.removeEventListener(
        'click',
        handlePhaseSelection
      );


      mountedContainer = null;

    };

  }


  /* =================================================
11. PUBLIC API
  ================================================= */

  return {

    html,

    mount,

    selectPhase,

    getSelectedPhase,

    getPhaseData,

    getAllPhases,

  };

}


/* =========================================================
   END OF PERUBAHAN WUJUD ZAT
========================================================= */