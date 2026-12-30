/* =========================================================
   SCIQUEST 7
   SIMULATOR WUJUD ZAT

1. State Configuration
2. Particle Coordinates
3. Particle Connections
4. Particle Renderer
5. Simulator Renderer
6. State Information
7. Simulator Controller
8. Temperature Integration
9. Mount and Cleanup

   Supported states:
- Padat
- Cair
- Gas
========================================================= */


/* =========================================================
1. STATE CONFIGURATION
========================================================= */

const VALID_STATES = [
  'padat',
  'cair',
  'gas',
];


const STATE_INFORMATION = {

  padat: {

    name: 'Zat Padat',

    shortName: 'PADAT',

    description:
      'Partikel tersusun sangat rapat dan teratur. Partikel hanya bergetar di sekitar posisi tetap sehingga zat padat memiliki bentuk dan volume relatif tetap.',

    temperatureLabel: 'Suhu rendah',

    movementLabel: 'Bergetar di tempat',

    arrangementLabel: 'Rapat dan teratur',

    icon: '▦',

    color: '#9A8BD4',

  },


  cair: {

    name: 'Zat Cair',

    shortName: 'CAIR',

    description:
      'Partikel tersusun cukup rapat, tetapi dapat bergerak dan bergeser satu sama lain. Zat cair memiliki volume relatif tetap, tetapi bentuknya mengikuti wadah.',

    temperatureLabel: 'Suhu sedang',

    movementLabel: 'Bergerak dan bergeser',

    arrangementLabel: 'Rapat tidak teratur',

    icon: '◌',

    color: '#6CAED8',

  },


  gas: {

    name: 'Zat Gas',

    shortName: 'GAS',

    description:
      'Partikel berada berjauhan dan bergerak bebas ke berbagai arah. Zat gas tidak memiliki bentuk dan volume tetap serta mengisi ruang yang ditempatinya.',

    temperatureLabel: 'Suhu tinggi',

    movementLabel: 'Bergerak bebas',

    arrangementLabel: 'Berjauhan',

    icon: '✧',

    color: '#55BFC1',

  },

};


/* =========================================================
02. PARTICLE COORDINATES
========================================================= */

/*
  Posisi partikel dibuat terpisah untuk setiap wujud.

  PADAT:
  Susunan teratur dan berdekatan.

  CAIR:
  Susunan berkumpul pada bagian bawah,
  tetapi tidak membentuk pola teratur.

  GAS:
  Susunan menyebar ke seluruh ruang.
*/


const PARTICLE_LAYOUTS = {

  padat: [

    [168, 103], [192, 103], [216, 103], [240, 103],

    [168, 127], [192, 127], [216, 127], [240, 127],

    [168, 151], [192, 151], [216, 151], [240, 151],

    [168, 175], [192, 175], [216, 175], [240, 175],

  ],


  cair: [

    [127, 174], [153, 162], [180, 181], [205, 165],

    [231, 183], [255, 165], [281, 178], [301, 161],

    [143, 205], [171, 216], [197, 198], [220, 216],

    [246, 203], [270, 218], [291, 201], [319, 215],

  ],


  gas: [

    [75, 65], [155, 48], [245, 73], [338, 55],

    [112, 119], [218, 112], [313, 128], [365, 151],

    [55, 192], [151, 170], [245, 205], [344, 192],

    [95, 245], [190, 248], [285, 245], [365, 242],

  ],

};


/* =========================================================
03. PARTICLE CONNECTIONS
========================================================= */

function renderParticleConnections(state) {

  const particles = PARTICLE_LAYOUTS[state];


  if (state === 'gas') {

    return '';

  }


  const connections = [];


  particles.forEach((particle, index) => {

    const [x, y] = particle;


    if (state === 'padat') {

      const rightParticle = particles[index + 1];

      const bottomParticle = particles[index + 4];


      if (
        rightParticle &&
        index % 4 !== 3
      ) {

        connections.push(`
          <line
            x1="${x}"
            y1="${y}"
            x2="${rightParticle[0]}"
            y2="${rightParticle[1]}"
            class="sq-zat-particle-bond sq-3d-depth-1"
          />
        `);

      }


      if (bottomParticle) {

        connections.push(`
          <line
            x1="${x}"
            y1="${y}"
            x2="${bottomParticle[0]}"
            y2="${bottomParticle[1]}"
            class="sq-zat-particle-bond sq-3d-depth-1"
          />
        `);

      }

    }


    if (state === 'cair' && index % 3 === 0) {

      const nextParticle = particles[index + 1];


      if (nextParticle) {

        connections.push(`
          <line
            x1="${x}"
            y1="${y}"
            x2="${nextParticle[0]}"
            y2="${nextParticle[1]}"
            class="sq-zat-particle-bond sq-zat-particle-bond--liquid sq-3d-depth-1"
          />
        `);

      }

    }

  });


  return connections.join('');

}


/* =========================================================
04. PARTICLE RENDERER
========================================================= */

function renderParticles(state) {

  const particles = PARTICLE_LAYOUTS[state];


  return particles.map((particle, index) => {

    const [x, y] = particle;

    const animationDelay = (index % 8) * 0.12;


    return `

      <g
        class="
          sq-zat-particle-unit
          sq-zat-particle-unit--${state}
          sq-3d-depth-2
        "
        style="--particle-delay: ${animationDelay}s"
        data-sq-particle="${index}"
      >

        <circle
          cx="${x + 1.5}"
          cy="${y + 3}"
          r="8.5"
          class="sq-zat-particle-shadow"
        />

        <circle
          cx="${x}"
          cy="${y}"
          r="8.5"
          class="
            sq-zat-particle
            sq-zat-particle--${state}
          "
          fill="url(#sqZatParticleGradient)"
          style="--particle-delay: ${animationDelay}s"
        />

        <ellipse
          cx="${x - 2.6}"
          cy="${y - 2.8}"
          rx="3.1"
          ry="1.8"
          transform="rotate(-28 ${x - 2.6} ${y - 2.8})"
          class="sq-zat-particle-highlight"
        />

      </g>

    `;

  }).join('');

}


/* =========================================================
05. PARTICLE SCENE
========================================================= */

function renderParticleScene(state) {

  const information = STATE_INFORMATION[state];


  return `

    <svg

      class="sq-zat-particle-scene sq-3d-scene"

      viewBox="0 0 420 300"

      role="img"

      aria-label="Visual susunan partikel ${information.name}"

      xmlns="http://www.w3.org/2000/svg"

    >

      <defs>

        <linearGradient
          id="sqZatParticleBackground"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >

          <stop
            offset="0%"
            stop-color="#F4F0FF"
          />

          <stop
            offset="55%"
            stop-color="#EAF3FC"
          />

          <stop
            offset="100%"
            stop-color="#E3F5F4"
          />

        </linearGradient>


        <linearGradient
          id="sqZatChamberGlass"
          x1="0%"
          y1="0%"
          x2="0%"
          y2="100%"
        >

          <stop
            offset="0%"
            stop-color="#FFFFFF"
            stop-opacity=".72"
          />

          <stop
            offset="100%"
            stop-color="#DCE8F8"
            stop-opacity=".35"
          />

        </linearGradient>


        <radialGradient
          id="sqZatParticleGradient"
          cx="35%"
          cy="30%"
          r="75%"
        >

          <stop
            offset="0%"
            stop-color="#FFFFFF"
          />

          <stop
            offset="45%"
            stop-color="#B5A8EA"
          />

          <stop
            offset="100%"
            stop-color="#8174C2"
          />

        </radialGradient>

      </defs>


      <!-- Laboratory Background -->

      <rect

        x="8"

        y="8"

        width="404"

        height="284"

        rx="24"

        fill="url(#sqZatParticleBackground)"

      />


      <!-- Subtle Laboratory Grid -->

      <g class="sq-zat-particle-grid">

        ${Array.from(
          { length: 9 },
          (_, index) => {

            const x = 50 + index * 40;

            return `
              <line
                x1="${x}"
                y1="28"
                x2="${x}"
                y2="272"
              />
            `;

          }
        ).join('')}


        ${Array.from(
          { length: 6 },
          (_, index) => {

            const y = 45 + index * 42;

            return `
              <line
                x1="28"
                y1="${y}"
                x2="392"
                y2="${y}"
              />
            `;

          }
        ).join('')}

      </g>


      <!-- Realistic Containment Chamber -->

      <rect
        x="26"
        y="46"
        width="368"
        height="210"
        rx="18"
        fill="url(#sqZatChamberGlass)"
        class="sq-zat-chamber-frame"
      />


      <!-- Particle Connections -->

      <g class="sq-zat-particle-connections">

        ${renderParticleConnections(state)}

      </g>


      <!-- Particles -->

      <g class="sq-zat-particle-group">

        ${renderParticles(state)}

      </g>


      <!-- Stage Label -->

      <text

        x="28"

        y="34"

        class="sq-zat-scene-label"

      >

        STRUKTUR PARTIKEL

      </text>


      <!-- Particle Count -->

      <text

        x="28"

        y="272"

        class="sq-zat-scene-counter"

      >

        16 PARTIKEL · MODEL ILUSTRASI

      </text>

    </svg>

  `;

}


/* =========================================================
06. SIMULATOR RENDERER
========================================================= */

function renderSimulator(initialState, initialTemperature) {

  const information = STATE_INFORMATION[initialState];


  return `

    <div

      class="sq-zat-simulator sq-3d-scene"

      data-sq-state-simulator
      data-current-state="${initialState}"
      data-energy="neutral"

    >


      <!-- Simulator Status -->

      <div class="sq-zat-simulator-status">

        <div class="sq-zat-simulator-status-indicator">

          <span class="sq-glow-beacon"></span>

          SIMULASI PARTIKEL AKTIF

        </div>


        <span
          class="sq-zat-simulator-temperature sq-3d-depth-1"
          data-sq-simulator-temperature
        >

          ${initialTemperature} °C

        </span>

      </div>


      <!-- Particle Visualization -->

      <div
        class="sq-zat-particle-stage sq-surface-3d sq-3d-depth-2"
        data-energy="neutral"
        data-sq-particle-scene
      >

        ${renderParticleScene(initialState)}

      </div>


      <!-- State Description -->

      <div class="sq-zat-state-information sq-surface-3d sq-3d-depth-1">

        <div class="sq-zat-state-heading">

          <span
            class="sq-zat-state-symbol sq-float-gentle"
            data-sq-state-symbol
          >

            ${information.icon}

          </span>


          <div>

            <span class="sq-zat-state-label">

              WUJUD ZAT

            </span>


            <h4 data-sq-state-name>

              ${information.name}

            </h4>

          </div>

        </div>


        <p data-sq-state-description>

          ${information.description}

        </p>


        <div class="sq-zat-state-properties">

          <div>

            <span>Susunan</span>

            <strong data-sq-state-arrangement>

              ${information.arrangementLabel}

            </strong>

          </div>


          <div>

            <span>Gerakan</span>

            <strong data-sq-state-movement>

              ${information.movementLabel}

            </strong>

          </div>

        </div>

      </div>


      <!-- State Selection -->

      <div class="sq-zat-state-controls">

        <span class="sq-zat-controls-label">

          PILIH WUJUD ZAT

        </span>


        <div
          class="sq-zat-state-buttons"
          role="group"
          aria-label="Pilih wujud zat"
          data-sq-state-controls
        >


          <button

            type="button"

            class="sq-zat-state-button sq-interactive sq-interactive-ripple"

            data-sq-state="padat"

            aria-pressed="${initialState === 'padat'}"

          >

            <span aria-hidden="true">▦</span>

            Padat

          </button>


          <button

            type="button"

            class="sq-zat-state-button sq-interactive sq-interactive-ripple"

            data-sq-state="cair"

            aria-pressed="${initialState === 'cair'}"

          >

            <span aria-hidden="true">◌</span>

            Cair

          </button>


          <button

            type="button"

            class="sq-zat-state-button sq-interactive sq-interactive-ripple"

            data-sq-state="gas"

            aria-pressed="${initialState === 'gas'}"

          >

            <span aria-hidden="true">✧</span>

            Gas

          </button>


        </div>

      </div>


      <p class="sq-zat-simulator-disclaimer">

        Simulasi konseptual air pada tekanan sekitar 1 atm.

        Batas suhu digunakan sebagai model pembelajaran sederhana.

      </p>


    </div>

  `;

}


/* =========================================================
07. SIMULATOR CONTROLLER
========================================================= */

/**
 * Membuat simulator wujud zat.
 *
 * @param {Object} options
 * @param {'padat'|'cair'|'gas'} options.initialState
 * @param {number} options.initialTemperature
 *
 * @returns {Object}
 */

export function createStateSimulator({

  initialState = 'cair',

  initialTemperature = 25,

} = {}) {


  /* ================================================
     INITIAL VALIDATION
  ================================================ */

  let currentState = VALID_STATES.includes(initialState)

    ? initialState

    : 'cair';


  let currentTemperature = Number.isFinite(
    Number(initialTemperature)
  )

    ? Number(initialTemperature)

    : 25;


  let mountedContainer = null;


  /* ================================================
     UPDATE TEMPERATURE DISPLAY
  ================================================ */

  function updateTemperatureDisplay() {

    if (!mountedContainer) {

      return;

    }

    const temperatureLabel = mountedContainer.querySelector(
      '[data-sq-simulator-temperature]'
    );

    if (temperatureLabel) {

      temperatureLabel.textContent =
        `${currentTemperature} °C`;

      temperatureLabel.classList.remove('sq-button-pulse');
      void temperatureLabel.offsetWidth;
      temperatureLabel.classList.add('sq-button-pulse');

    }

  }


  /* ================================================
     UPDATE DOM
  ================================================ */

  function updateDOM() {

    if (!mountedContainer) {

      return;

    }


    const information = STATE_INFORMATION[currentState];


    mountedContainer.dataset.currentState = currentState;
    const energyMode = currentTemperature >= 35 ? 'endothermic' : currentTemperature <= 15 ? 'exothermic' : 'neutral';
    mountedContainer.dataset.energy = energyMode;


    /* Update particle scene */

    const particleScene = mountedContainer.querySelector(
      '[data-sq-particle-scene]'
    );


    if (particleScene) {
      particleScene.dataset.energy = energyMode;
      particleScene.innerHTML = renderParticleScene(
        currentState
      );

      particleScene.classList.remove('sq-stage-transition');
      void particleScene.offsetWidth;
      particleScene.classList.add('sq-stage-transition');

    }


    /* Update state name */

    const stateName = mountedContainer.querySelector(
      '[data-sq-state-name]'
    );


    if (stateName) {

      stateName.textContent = information.name;

    }


    /* Update state symbol */

    const stateSymbol = mountedContainer.querySelector(
      '[data-sq-state-symbol]'
    );


    if (stateSymbol) {

      stateSymbol.textContent = information.icon;

    }


    /* Update description */

    const description = mountedContainer.querySelector(
      '[data-sq-state-description]'
    );


    if (description) {

      description.textContent = information.description;

    }


    /* Update arrangement */

    const arrangement = mountedContainer.querySelector(
      '[data-sq-state-arrangement]'
    );


    if (arrangement) {

      arrangement.textContent = information.arrangementLabel;

    }


    /* Update movement */

    const movement = mountedContainer.querySelector(
      '[data-sq-state-movement]'
    );


    if (movement) {

      movement.textContent = information.movementLabel;

    }


    /* Update temperature */

    updateTemperatureDisplay();


    /* Update active buttons */

    const buttons = mountedContainer.querySelectorAll(
      '[data-sq-state]'
    );


    buttons.forEach((button) => {

      const isActive =
        button.dataset.sqState === currentState;


      button.setAttribute(
        'aria-pressed',
        String(isActive)
      );


      button.classList.toggle(
        'is-active',
        isActive
      );

    });

  }


  /* ================================================
     SET STATE
  ================================================ */

  function setState(nextState) {

    if (!VALID_STATES.includes(nextState)) {

      return false;

    }


    const hasChanged = nextState !== currentState;
    currentState = nextState;


    if (hasChanged) {

      updateDOM();

    } else if (mountedContainer) {

      mountedContainer.dataset.currentState = currentState;

    }


    return true;

  }


  /* ================================================
     TEMPERATURE TO STATE MAPPING
  ================================================ */

  /*
    Model pembelajaran menggunakan air pada tekanan
    sekitar 1 atmosfer.

    Di bawah atau sama dengan 0°C:
    Ditampilkan sebagai zat padat.

    Di antara 0°C dan 100°C:
    Ditampilkan sebagai zat cair.

    Di atas atau sama dengan 100°C:
    Ditampilkan sebagai zat gas.

    Ini merupakan penyederhanaan visual untuk pembelajaran.
  */


  function getStateFromTemperature(temperature) {

    if (temperature <= 0) {

      return 'padat';

    }


    if (temperature >= 100) {

      return 'gas';

    }


    return 'cair';

  }


  /* ================================================
     SET TEMPERATURE
  ================================================ */

  function setTemperature(temperature) {

    const numericTemperature = Number(temperature);


    if (!Number.isFinite(numericTemperature)) {

      return false;

    }


    currentTemperature = Number(
      numericTemperature.toFixed(1)
    );


    const nextState = getStateFromTemperature(
      currentTemperature
    );


    if (nextState !== currentState) {

      setState(nextState);

    } else {

      updateTemperatureDisplay();

    }


    return true;

  }


  /* ================================================
     GET CURRENT STATE
  ================================================ */

  function getState() {

    return currentState;

  }


  /* ================================================
     GET CURRENT TEMPERATURE
  ================================================ */

  function getTemperature() {

    return currentTemperature;

  }


  /* =================================================
08. INITIAL HTML
  ================================================= */

  const html = renderSimulator(

    currentState,

    currentTemperature

  );


  /* =================================================
09. MOUNT AND CLEANUP
  ================================================= */

  function mount({ container } = {}) {

    if (!container) {

      return;

    }


    mountedContainer = container;


    /* Set initial appearance */

    updateDOM();


    /* Handle state button clicks */

    function handleStateSelection(event) {

      const button = event.target.closest?.(
        '[data-sq-state]'
      );


      if (!button || !mountedContainer.contains(button)) {

        return;

      }


      const nextState = button.dataset.sqState;


      setState(nextState);

    }


    /* Handle particle click excitement */

    function handleParticleClick(event) {

      const particleUnit = event.target.closest?.(
        '[data-sq-particle]'
      );


      if (!particleUnit || !mountedContainer.contains(particleUnit)) {

        return;

      }


      particleUnit.classList.remove('is-excited');
      void particleUnit.offsetWidth;
      particleUnit.classList.add('is-excited');

    }


    mountedContainer.addEventListener(
      'click',
      handleStateSelection
    );

    mountedContainer.addEventListener(
      'click',
      handleParticleClick
    );


    /* Cleanup */

    return () => {

      mountedContainer?.removeEventListener(
        'click',
        handleStateSelection
      );

      mountedContainer?.removeEventListener(
        'click',
        handleParticleClick
      );


      mountedContainer = null;

    };

  }


  /* =================================================
10. PUBLIC SIMULATOR API
  ================================================= */

  return {

    html,

    mount,

    setState,

    setTemperature,

    getState,

    getTemperature,

  };

}


/* =========================================================
   END OF SIMULATOR WUJUD ZAT
========================================================= */