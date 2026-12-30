/* =========================================================
   SCIQUEST 7
   KONTROL SUHU INTERAKTIF

1. Temperature Configuration
2. Temperature Information
3. Temperature Classification
4. Temperature Renderer
5. Temperature Controller
6. Temperature Update
7. Mount and Event Handling
8. Cleanup

   Integration:
   simulator-wujud.js
========================================================= */


/* =========================================================
1. TEMPERATURE CONFIGURATION
========================================================= */

const DEFAULT_TEMPERATURE = 25;

const DEFAULT_MINIMUM = -20;

const DEFAULT_MAXIMUM = 150;

const DEFAULT_STEP = 1;


/* =========================================================
02. TEMPERATURE INFORMATION
========================================================= */

const TEMPERATURE_LEVELS = {

  freezing: {

    label: 'Sangat Dingin',

    description: 'Energi gerak partikel relatif rendah.',

    icon: '❄',

    className: 'is-freezing',

  },


  cold: {

    label: 'Dingin',

    description: 'Partikel memiliki gerakan relatif lebih lambat.',

    icon: '❄',

    className: 'is-cold',

  },


  normal: {

    label: 'Suhu Normal',

    description: 'Partikel bergerak dan memiliki energi termal.',

    icon: '◌',

    className: 'is-normal',

  },


  warm: {

    label: 'Hangat',

    description: 'Gerakan partikel semakin aktif.',

    icon: '♨',

    className: 'is-warm',

  },


  hot: {

    label: 'Panas',

    description: 'Energi gerak partikel semakin besar.',

    icon: '♨',

    className: 'is-hot',

  },


  boiling: {

    label: 'Sangat Panas',

    description: 'Pada model air sekitar 1 atm, suhu mencapai atau melampaui titik didih.',

    icon: '♨',

    className: 'is-boiling',

  },

};


/* =========================================================
03. TEMPERATURE CLASSIFICATION
========================================================= */

function getTemperatureInformation(temperature) {

  if (temperature <= 0) {

    return TEMPERATURE_LEVELS.freezing;

  }


  if (temperature <= 15) {

    return TEMPERATURE_LEVELS.cold;

  }


  if (temperature <= 35) {

    return TEMPERATURE_LEVELS.normal;

  }


  if (temperature <= 60) {

    return TEMPERATURE_LEVELS.warm;

  }


  if (temperature < 100) {

    return TEMPERATURE_LEVELS.hot;

  }


  return TEMPERATURE_LEVELS.boiling;

}


/* =========================================================
04. TEMPERATURE FORMATTER
========================================================= */

function formatTemperature(temperature) {

  const roundedTemperature = Number(
    temperature.toFixed(1)
  );


  return `${roundedTemperature}°C`;

}


/* =========================================================
05. TEMPERATURE RENDERER
========================================================= */

function renderTemperatureControl({

  temperature,

  minimum,

  maximum,

  step,

}) {

  const information = getTemperatureInformation(
    temperature
  );


  const span = Math.max(1, maximum - minimum);

  const percentage = Math.min(
    100,
    Math.max(0, ((temperature - minimum) / span) * 100)
  );

  const freezeMarkerPos = Math.min(
    100,
    Math.max(0, ((0 - minimum) / span) * 100)
  );

  const boilMarkerPos = Math.min(
    100,
    Math.max(0, ((100 - minimum) / span) * 100)
  );


  return `

    <div

      class="sq-zat-temperature-control sq-3d-scene"

      data-sq-temperature-control
      data-temperature-level="${information.className}"
      data-energy="${temperature >= 35 ? 'endothermic' : temperature <= 15 ? 'exothermic' : 'neutral'}"

    >


      <!-- Temperature Display -->

      <div class="sq-zat-temperature-display sq-surface-3d">

        <div class="sq-zat-temperature-main">

          <span class="sq-zat-temperature-caption">

            SUHU SAAT INI

          </span>


          <output

            class="sq-zat-temperature-value sq-3d-depth-1"

            data-sq-temperature-value

            aria-live="polite"

            aria-atomic="true"

          >

            ${formatTemperature(temperature)}

          </output>

        </div>


        <div

          class="
            sq-zat-temperature-indicator
            sq-3d-depth-2
            ${information.className}
          "

          data-sq-temperature-indicator

        >

          <span
            class="sq-zat-temperature-indicator-icon sq-float-gentle"
            data-sq-temperature-icon
            aria-hidden="true"
          >

            ${information.icon}

          </span>


          <span data-sq-temperature-label>

            ${information.label}

          </span>

        </div>

      </div>


      <!-- Temperature Explanation -->

      <p

        class="sq-zat-temperature-description"

        data-sq-temperature-description

      >

        ${information.description}

      </p>


      <!-- Temperature Range -->

      <div class="sq-zat-temperature-range-wrapper sq-surface-3d">


        <div class="sq-zat-temperature-range-heading">

          <label
            for="sq-zat-temperature-range"
            class="sq-zat-temperature-range-label"
          >

            ATUR TEMPERATUR

          </label>


          <span class="sq-zat-temperature-range-limit">

            ${minimum}°C — ${maximum}°C

          </span>

        </div>


        <input

          id="sq-zat-temperature-range"

          type="range"

          class="sq-zat-temperature-range"

          min="${minimum}"

          max="${maximum}"

          step="${step}"

          value="${temperature}"

          data-sq-temperature-range

          aria-label="Pengaturan suhu zat"

          aria-valuetext="${formatTemperature(temperature)}"

          style="
            --temperature-progress: ${percentage}%;
            --freeze-point: ${freezeMarkerPos}%;
            --boil-point: ${boilMarkerPos}%;
          "

        />


        <div class="sq-zat-temperature-range-labels">

          <button
            type="button"
            class="sq-zat-temp-preset"
            data-sq-temp-preset="${minimum}"
          >
            ${minimum}°C
          </button>

          <button
            type="button"
            class="sq-zat-temp-preset"
            data-sq-temp-preset="25"
          >
            25°C
          </button>

          <button
            type="button"
            class="sq-zat-temp-preset"
            data-sq-temp-preset="100"
          >
            100°C
          </button>

          <button
            type="button"
            class="sq-zat-temp-preset"
            data-sq-temp-preset="${maximum}"
          >
            ${maximum}°C
          </button>

        </div>

      </div>


      <!-- Temperature Buttons -->

      <div class="sq-zat-temperature-actions">


        <button

          type="button"

          class="sq-zat-temperature-button sq-zat-temperature-button--decrease sq-interactive sq-interactive-ripple"

          data-sq-temperature-decrease

          aria-label="Turunkan suhu 5 derajat Celsius"

          ${temperature <= minimum ? 'disabled' : ''}

        >

          <span aria-hidden="true">−</span>

          <span>Turunkan</span>

        </button>


        <button

          type="button"

          class="sq-zat-temperature-button sq-zat-temperature-button--increase sq-interactive sq-interactive-ripple"

          data-sq-temperature-increase

          aria-label="Naikkan suhu 5 derajat Celsius"

          ${temperature >= maximum ? 'disabled' : ''}

        >

          <span aria-hidden="true">+</span>

          <span>Naikkan</span>

        </button>


      </div>


      <!-- Reset Button -->

      <button

        type="button"

        class="sq-zat-temperature-reset sq-interactive"

        data-sq-temperature-reset

      >

        <span aria-hidden="true">↺</span>

        Kembalikan ke 25°C

      </button>


      <!-- Temperature Scale -->

      <div class="sq-zat-temperature-scale">

        <button
          type="button"
          class="sq-zat-scale-cold"
          data-sq-temp-preset="-10"
        >

          <span></span>

          DINGIN

        </button>


        <button
          type="button"
          class="sq-zat-scale-normal"
          data-sq-temp-preset="25"
        >

          <span></span>

          NORMAL

        </button>


        <button
          type="button"
          class="sq-zat-scale-hot"
          data-sq-temp-preset="115"
        >

          <span></span>

          PANAS

        </button>

      </div>


      <!-- Temperature Note -->

      <div class="sq-zat-temperature-tip">

        <span class="sq-star-sparkle" aria-hidden="true">✦</span>

        Geser pengatur suhu untuk mengamati perubahan

        gerakan dan susunan partikel.

      </div>


    </div>

  `;

}


/* =========================================================
06. TEMPERATURE CONTROLLER
========================================================= */

/**
 * Membuat kontrol suhu interaktif.
 *
 * @param {Object} options
 * @param {number} options.initialTemperature
 * @param {number} options.min
 * @param {number} options.max
 * @param {number} options.step
 * @param {Function} options.onChange
 *
 * @returns {Object}
 */

export function createTemperatureControl({

  initialTemperature = DEFAULT_TEMPERATURE,

  min = DEFAULT_MINIMUM,

  max = DEFAULT_MAXIMUM,

  step = DEFAULT_STEP,

  onChange = () => {},

} = {}) {


  /* ================================================
     VALIDATE CONFIGURATION
  ================================================ */

  const minimum = Number(min);

  const maximum = Number(max);

  const temperatureStep = Number(step);


  if (
    !Number.isFinite(minimum) ||
    !Number.isFinite(maximum) ||
    minimum >= maximum
  ) {

    throw new Error(
      'SciQuest 7: Rentang suhu tidak valid.'
    );

  }


  if (
    !Number.isFinite(temperatureStep) ||
    temperatureStep <= 0
  ) {

    throw new Error(
      'SciQuest 7: Step suhu harus lebih besar dari 0.'
    );

  }


  if (typeof onChange !== 'function') {

    throw new TypeError(
      'SciQuest 7: onChange harus berupa function.'
    );

  }


  /* ================================================
     INTERNAL STATE
  ================================================ */

  let currentTemperature = Number.isFinite(
    Number(initialTemperature)
  )

    ? Math.min(
        maximum,
        Math.max(minimum, Number(initialTemperature))
      )

    : DEFAULT_TEMPERATURE;


  let mountedContainer = null;


  /* ================================================
     TEMPERATURE NORMALIZATION
  ================================================ */

  function normalizeTemperature(value) {

    const numericValue = Number(value);


    if (!Number.isFinite(numericValue)) {

      return currentTemperature;

    }


    const boundedValue = Math.min(

      maximum,

      Math.max(minimum, numericValue)

    );


    const steppedValue =

      minimum +

      Math.round(
        (boundedValue - minimum) / temperatureStep
      ) * temperatureStep;


    return Number(
      Math.min(
        maximum,
        Math.max(minimum, steppedValue)
      ).toFixed(2)
    );

  }


  /* ================================================
     UPDATE HTML DISPLAY
  ================================================ */

  function updateDisplay({ animateValue = false } = {}) {

    if (!mountedContainer) {

      return;

    }


    const information = getTemperatureInformation(
      currentTemperature
    );


    const span = Math.max(1, maximum - minimum);

    const percentage = Math.min(
      100,
      Math.max(0, ((currentTemperature - minimum) / span) * 100)
    );


    /* Update main temperature value */

    const valueElement = mountedContainer.querySelector(
      '[data-sq-temperature-value]'
    );


    if (valueElement) {

      valueElement.textContent = formatTemperature(
        currentTemperature
      );

      if (animateValue) {
        valueElement.classList.remove('sq-button-pulse');
        void valueElement.offsetWidth;
        valueElement.classList.add('sq-button-pulse');
      }

    }


    /* Update slider */

    const slider = mountedContainer.querySelector(
      '[data-sq-temperature-range]'
    );


    if (slider) {

      slider.value = String(currentTemperature);

      slider.setAttribute(
        'aria-valuetext',
        formatTemperature(currentTemperature)
      );


      slider.style.setProperty(
        '--temperature-progress',
        `${percentage}%`
      );

    }


    /* Update temperature indicator */

    const indicator = mountedContainer.querySelector(
      '[data-sq-temperature-indicator]'
    );


    if (indicator) {

      indicator.className =

        `sq-zat-temperature-indicator sq-3d-depth-2 ${information.className}`;

    }


    /* Update temperature label */

    const label = mountedContainer.querySelector(
      '[data-sq-temperature-label]'
    );


    if (label) {

      label.textContent = information.label;

    }


    /* Update icon */

    const icon = mountedContainer.querySelector(
      '[data-sq-temperature-icon]'
    );


    if (icon) {

      icon.textContent = information.icon;

    }


    /* Update explanation */

    const description = mountedContainer.querySelector(
      '[data-sq-temperature-description]'
    );


    if (description) {

      description.textContent = information.description;

    }


    /* Update control class */

    const control = mountedContainer.querySelector(
      '[data-sq-temperature-control]'
    );


    if (control) {

      control.dataset.temperatureLevel =
        information.className;
      control.dataset.energy = currentTemperature >= 35 ? 'endothermic' : currentTemperature <= 15 ? 'exothermic' : 'neutral';

    }


    /* Update button availability */

    const decreaseButton = mountedContainer.querySelector(
      '[data-sq-temperature-decrease]'
    );


    const increaseButton = mountedContainer.querySelector(
      '[data-sq-temperature-increase]'
    );


    if (decreaseButton) {

      decreaseButton.disabled =
        currentTemperature <= minimum;

    }


    if (increaseButton) {

      increaseButton.disabled =
        currentTemperature >= maximum;

    }

  }


  /* ================================================
     SET TEMPERATURE
  ================================================ */

  function setTemperature(value, {

    notify = true,

    animateValue = false,

  } = {}) {

    const nextTemperature = normalizeTemperature(value);


    if (nextTemperature === currentTemperature) {

      updateDisplay({ animateValue });

      return currentTemperature;

    }


    currentTemperature = nextTemperature;


    updateDisplay({ animateValue });


    if (notify) {

      onChange(currentTemperature);

    }


    return currentTemperature;

  }


  /* ================================================
     INCREASE TEMPERATURE
  ================================================ */

  function increaseTemperature() {

    return setTemperature(

      currentTemperature + 5,

      { animateValue: true }

    );

  }


  /* ================================================
     DECREASE TEMPERATURE
  ================================================ */

  function decreaseTemperature() {

    return setTemperature(

      currentTemperature - 5,

      { animateValue: true }

    );

  }


  /* ================================================
     RESET TEMPERATURE
  ================================================ */

  function resetTemperature() {

    return setTemperature(

      DEFAULT_TEMPERATURE,

      { animateValue: true }

    );

  }


  /* ================================================
     GET CURRENT TEMPERATURE
  ================================================ */

  function getTemperature() {

    return currentTemperature;

  }


  /* =================================================
07. INITIAL HTML
  ================================================= */

  const html = renderTemperatureControl({

    temperature: currentTemperature,

    minimum,

    maximum,

    step: temperatureStep,

  });


  /* =================================================
08. MOUNT AND EVENT HANDLING
  ================================================= */

  function mount({ container } = {}) {

    if (!container) {

      return;

    }


    mountedContainer = container;


    updateDisplay();


    /* --------------------------------------------
       INPUT EVENT
    -------------------------------------------- */

    function handleTemperatureInput(event) {

      if (
        event.target.matches?.(
          '[data-sq-temperature-range]'
        )
      ) {

        setTemperature(event.target.value);

      }

    }


    /* --------------------------------------------
       CLICK EVENT
    -------------------------------------------- */

    function handleTemperatureButtons(event) {

      const decreaseButton = event.target.closest?.(
        '[data-sq-temperature-decrease]'
      );


      const increaseButton = event.target.closest?.(
        '[data-sq-temperature-increase]'
      );


      const resetButton = event.target.closest?.(
        '[data-sq-temperature-reset]'
      );


      const presetButton = event.target.closest?.(
        '[data-sq-temp-preset]'
      );


      if (
        decreaseButton &&
        !decreaseButton.disabled
      ) {

        decreaseTemperature();

        return;

      }


      if (
        increaseButton &&
        !increaseButton.disabled
      ) {

        increaseTemperature();

        return;

      }


      if (resetButton) {

        resetTemperature();

        return;

      }


      if (presetButton) {

        const presetValue = Number(
          presetButton.dataset.sqTempPreset
        );

        if (Number.isFinite(presetValue)) {

          setTemperature(presetValue, { animateValue: true });

        }

      }

    }


    mountedContainer.addEventListener(
      'input',
      handleTemperatureInput
    );


    mountedContainer.addEventListener(
      'click',
      handleTemperatureButtons
    );


    /* --------------------------------------------
       INITIAL SYNCHRONIZATION
    -------------------------------------------- */

    onChange(currentTemperature);


    /* --------------------------------------------
       CLEANUP
    -------------------------------------------- */

    return () => {

      mountedContainer?.removeEventListener(
        'input',
        handleTemperatureInput
      );


      mountedContainer?.removeEventListener(
        'click',
        handleTemperatureButtons
      );


      mountedContainer = null;

    };

  }


  /* =================================================
09. PUBLIC TEMPERATURE CONTROL API
  ================================================= */

  return {

    html,

    mount,

    setTemperature,

    increaseTemperature,

    decreaseTemperature,

    resetTemperature,

    getTemperature,

  };

}


/* =========================================================
   END OF KONTROL SUHU
========================================================= */