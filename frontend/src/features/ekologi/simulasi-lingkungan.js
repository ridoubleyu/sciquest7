/* =========================================================
   SCIQUEST 7
   ENVIRONMENT SIMULATION
   File: src/features/ekologi/simulasi-lingkungan.js

   Simulasi konseptual untuk pembelajaran IPA.
   Indikator bukan hasil pengukuran lapangan.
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


function toArray(value) {
  return Array.isArray(value) ? value : [];
}


function normalizeText(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase();
}


function toSlug(value) {
  return String(value ?? 'skenario-lingkungan')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}


function clamp(value, min = 0, max = 100) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return min;
  }

  return Math.min(max, Math.max(min, number));
}


function getDisplayValue(value) {
  if (typeof value === 'string' || typeof value === 'number') {
    return String(value);
  }

  if (value && typeof value === 'object') {
    return (
      value.name ||
      value.label ||
      value.title ||
      value.description ||
      ''
    );
  }

  return '';
}


/* =========================================================
   SCENARIO CLASSIFICATION
========================================================= */

function getScenarioType(scenario) {
  const combined = normalizeText([
    scenario.type,
    scenario.category,
    scenario.kind,
    scenario.id,
    scenario.name,
    scenario.title
  ].filter(Boolean).join(' '));

  if (
    combined.includes('pencemaran') ||
    combined.includes('polusi') ||
    combined.includes('pollution')
  ) {
    return 'pencemaran-air';
  }

  if (
    combined.includes('kekeringan') ||
    combined.includes('drought') ||
    combined.includes('kemarau')
  ) {
    return 'kekeringan';
  }

  if (
    combined.includes('penebangan') ||
    combined.includes('deforestasi') ||
    combined.includes('deforestation') ||
    combined.includes('penggundulan')
  ) {
    return 'penebangan-hutan';
  }

  return 'perubahan-lingkungan';
}


/* =========================================================
   DEFAULT IMPACT PROFILES
   Nilai target merupakan indeks ilustratif pada gangguan 100%.
========================================================= */

const DEFAULT_IMPACT_PROFILES = {
  'pencemaran-air': [
    {
      id: 'water-quality',
      label: 'Kualitas air',
      icon: '💧',
      target: 20,
      description: 'Kondisi air semakin menurun akibat pencemaran.'
    },
    {
      id: 'aquatic-life',
      label: 'Kehidupan organisme air',
      icon: '🐟',
      target: 40,
      description: 'Organisme air dapat mengalami gangguan hidup.'
    },
    {
      id: 'biodiversity',
      label: 'Keanekaragaman hayati',
      icon: '🌿',
      target: 55,
      description: 'Jenis organisme yang mampu bertahan dapat berkurang.'
    }
  ],

  'kekeringan': [
    {
      id: 'water-availability',
      label: 'Ketersediaan air',
      icon: '💧',
      target: 15,
      description: 'Sumber air bagi organisme semakin terbatas.'
    },
    {
      id: 'vegetation',
      label: 'Kondisi tumbuhan',
      icon: '🌱',
      target: 40,
      description: 'Pertumbuhan tumbuhan dapat terhambat.'
    },
    {
      id: 'animal-population',
      label: 'Kehidupan satwa',
      icon: '🦌',
      target: 60,
      description: 'Organisme perlu beradaptasi atau berpindah mencari air.'
    }
  ],

  'penebangan-hutan': [
    {
      id: 'forest-cover',
      label: 'Tutupan hutan',
      icon: '🌳',
      target: 15,
      description: 'Luas vegetasi hutan mengalami penurunan.'
    },
    {
      id: 'animal-habitat',
      label: 'Ketersediaan habitat',
      icon: '🦋',
      target: 30,
      description: 'Tempat hidup dan berlindung satwa semakin berkurang.'
    },
    {
      id: 'biodiversity',
      label: 'Keanekaragaman hayati',
      icon: '🌿',
      target: 45,
      description: 'Keseimbangan populasi organisme dapat terganggu.'
    }
  ],

  'perubahan-lingkungan': [
    {
      id: 'environment-quality',
      label: 'Kondisi lingkungan',
      icon: '🌎',
      target: 35,
      description: 'Perubahan lingkungan dapat memengaruhi kualitas habitat.'
    },
    {
      id: 'organism-population',
      label: 'Populasi organisme',
      icon: '🦋',
      target: 55,
      description: 'Populasi organisme dapat berubah mengikuti kondisi habitat.'
    },
    {
      id: 'biodiversity',
      label: 'Keanekaragaman hayati',
      icon: '🌿',
      target: 50,
      description: 'Perubahan habitat dapat memengaruhi keberagaman organisme.'
    }
  ]
};


/* =========================================================
   DEFAULT IMPACT STAGES
========================================================= */

const DEFAULT_IMPACT_STAGES = {
  rendah: {
    title: 'Perubahan mulai terjadi',
    description:
      'Lingkungan mulai menunjukkan tanda perubahan. Beberapa organisme mungkin mulai merasakan dampaknya.',
    effects: [
      'Kondisi lingkungan mulai berubah.',
      'Organisme masih dapat menemukan sumber daya yang dibutuhkan.'
    ]
  },

  sedang: {
    title: 'Keseimbangan mulai terganggu',
    description:
      'Gangguan lingkungan semakin terasa dan dapat memengaruhi interaksi antarmakhluk hidup.',
    effects: [
      'Sebagian organisme mengalami kesulitan beradaptasi.',
      'Ketersediaan sumber daya mulai berubah.',
      'Hubungan dalam ekosistem dapat terganggu.'
    ]
  },

  tinggi: {
    title: 'Ekosistem mengalami tekanan berat',
    description:
      'Gangguan yang tinggi dapat menyebabkan perubahan besar pada habitat dan kehidupan organisme.',
    effects: [
      'Habitat dapat mengalami kerusakan.',
      'Populasi organisme tertentu dapat menurun.',
      'Keseimbangan ekosistem berisiko terganggu.'
    ]
  }
};


/* =========================================================
   NORMALIZE IMPACT METRICS
========================================================= */

function normalizeImpact(rawImpact, index, scenarioType) {
  const impact = rawImpact || {};

  const name =
    impact.label ||
    impact.name ||
    impact.title ||
    `Indikator ${index + 1}`;

  const target = clamp(
    impact.target ??
    impact.affectedValue ??
    impact.valueAt100 ??
    impact.atHighIntensity ??
    impact.minimum ??
    35
  );

  const description =
    impact.description ||
    impact.explanation ||
    'Perubahan kondisi lingkungan memengaruhi indikator ini.';

  return {
    id: String(
      impact.id ||
      toSlug(name)
    ),

    label: name,

    icon: impact.icon || impact.symbol || '◉',

    baseline: clamp(
      impact.baseline ??
      impact.healthyValue ??
      100
    ),

    target,

    description
  };
}


function normalizeImpacts(scenario, scenarioType) {
  const rawImpacts =
    scenario.impacts ||
    scenario.metrics ||
    scenario.indicators ||
    scenario.dampakIndikator;

  if (Array.isArray(rawImpacts)) {
    return rawImpacts.map((impact, index) => {
      return normalizeImpact(
        impact,
        index,
        scenarioType
      );
    });
  }

  if (rawImpacts && typeof rawImpacts === 'object') {
    return Object.entries(rawImpacts).map(
      ([key, value], index) => {
        const impact = typeof value === 'object'
          ? value
          : { target: value };

        return normalizeImpact(
          {
            id: key,
            ...impact,
            label: impact.label || impact.name || key
          },
          index,
          scenarioType
        );
      }
    );
  }

  return (
    DEFAULT_IMPACT_PROFILES[scenarioType] ||
    DEFAULT_IMPACT_PROFILES['perubahan-lingkungan']
  ).map((impact, index) => {
    return normalizeImpact(
      impact,
      index,
      scenarioType
    );
  });
}


/* =========================================================
   NORMALIZE EFFECT STAGES
========================================================= */

function normalizeEffectList(value, fallback) {
  if (!Array.isArray(value)) {
    return [...fallback];
  }

  return value
    .map(getDisplayValue)
    .filter(Boolean);
}


function normalizeStages(scenario) {
  const rawStages =
    scenario.stages ||
    scenario.impactStages ||
    scenario.effectsByLevel ||
    {};

  const stages = {};

  for (const level of ['rendah', 'sedang', 'tinggi']) {
    const rawStage = rawStages[level] || {};

    const fallback = DEFAULT_IMPACT_STAGES[level];

    stages[level] = {
      title:
        rawStage.title ||
        fallback.title,

      description:
        rawStage.description ||
        rawStage.explanation ||
        fallback.description,

      effects: normalizeEffectList(
        rawStage.effects,
        fallback.effects
      )
    };
  }

  return stages;
}


/* =========================================================
   NORMALIZE SCENARIO
========================================================= */

function normalizeScenario(rawScenario, index) {
  const scenario = rawScenario || {};

  const name =
    scenario.name ||
    scenario.title ||
    scenario.label ||
    `Skenario ${index + 1}`;

  const id = String(
    scenario.id ||
    scenario.slug ||
    toSlug(name)
  );

  const type = getScenarioType({
    ...scenario,
    name,
    id
  });

  return {
    id,
    name,
    type,

    category:
      scenario.category ||
      'Gangguan lingkungan',

    icon:
      scenario.icon ||
      scenario.emoji ||
      scenario.symbol ||
      (
        type === 'pencemaran-air' ? '💧' :
        type === 'kekeringan' ? '☀️' :
        type === 'penebangan-hutan' ? '🪓' :
        '🌎'
      ),

    description:
      scenario.description ||
      scenario.overview ||
      'Amati dampak perubahan kondisi lingkungan terhadap ekosistem.',

    explanation:
      scenario.explanation ||
      scenario.learningPoint ||
      scenario.learningObjective ||
      'Perubahan lingkungan dapat memengaruhi kelangsungan hidup organisme.',

    location:
      scenario.location ||
      scenario.environment ||
      'Lingkungan alami',

    impacts: normalizeImpacts(scenario, type),

    stages: normalizeStages(scenario),

    effects: normalizeEffectList(
      scenario.effects,
      []
    ),

    original: scenario
  };
}


/* =========================================================
   IMPACT LEVEL
========================================================= */

function resolveImpactLevel(intensity) {
  if (intensity < 30) {
    return 'rendah';
  }

  if (intensity < 70) {
    return 'sedang';
  }

  return 'tinggi';
}


function getImpactLevelLabel(level) {
  const labels = {
    rendah: 'Gangguan rendah',
    sedang: 'Gangguan sedang',
    tinggi: 'Gangguan tinggi'
  };

  return labels[level] || 'Kondisi lingkungan';
}


function getImpactLevelClass(level) {
  return `sq-environment-level--${level}`;
}


/* =========================================================
   COMPUTE METRIC VALUE
========================================================= */

function calculateImpactValue(metric, intensity) {
  const progress = clamp(intensity) / 100;

  const value =
    metric.baseline -
    (metric.baseline - metric.target) * progress;

  return Math.round(clamp(value));
}


function getMetricCondition(value) {
  if (value >= 75) {
    return 'Relatif baik';
  }

  if (value >= 45) {
    return 'Mulai menurun';
  }

  if (value >= 25) {
    return 'Terganggu';
  }

  return 'Sangat tertekan';
}


/* =========================================================
   IMPACT SUMMARY
========================================================= */

function createImpactSummary(scenario, intensity) {
  const level = resolveImpactLevel(intensity);
  const stage = scenario.stages[level];

  const additionalEffects = scenario.effects;

  const effects = [
    ...stage.effects,
    ...additionalEffects
  ].filter(Boolean);

  const uniqueEffects = [...new Set(effects)];

  return {
    level,
    title: stage.title,
    description: stage.description,
    effects: uniqueEffects
  };
}


/* =========================================================
   SCENARIO CARD
========================================================= */

function createScenarioCard(scenario, selectedId) {
  const isActive = scenario.id === selectedId;

  return `
    <button
      type="button"
      class="
        sq-environment-scenario-card
        ${isActive ? 'is-active' : ''}
      "
      data-environment-scenario="${escapeHTML(scenario.id)}"
      aria-pressed="${isActive}"
    >

      <span class="sq-environment-scenario-icon" aria-hidden="true">
        ${escapeHTML(scenario.icon)}
      </span>

      <span class="sq-environment-scenario-content">

        <span class="sq-environment-scenario-category">
          ${escapeHTML(scenario.category)}
        </span>

        <strong>
          ${escapeHTML(scenario.name)}
        </strong>

        <span class="sq-environment-scenario-description">
          ${escapeHTML(scenario.description)}
        </span>

      </span>

      <span
        class="sq-environment-scenario-arrow"
        aria-hidden="true"
      >
        ↗
      </span>

    </button>
  `;
}


/* =========================================================
   SCENARIO SELECTOR
========================================================= */

function createScenarioSelector(scenarios, selectedId) {
  return `
    <div class="sq-environment-scenario-grid">

      ${scenarios.map((scenario) => {
        return createScenarioCard(
          scenario,
          selectedId
        );
      }).join('')}

    </div>
  `;
}


/* =========================================================
   IMPACT METRIC CARD
========================================================= */

function createMetricCard(metric, intensity) {
  const value = calculateImpactValue(
    metric,
    intensity
  );

  const condition = getMetricCondition(value);

  return `
    <article class="sq-environment-metric-card">

      <div class="sq-environment-metric-heading">

        <span
          class="sq-environment-metric-icon"
          aria-hidden="true"
        >
          ${escapeHTML(metric.icon)}
        </span>

        <div>
          <h5>${escapeHTML(metric.label)}</h5>

          <span class="sq-environment-metric-condition">
            ${escapeHTML(condition)}
          </span>
        </div>

        <strong
          class="sq-environment-metric-value"
          data-impact-value="${escapeHTML(metric.id)}"
        >
          ${value}
        </strong>

      </div>

      <div class="sq-environment-meter">

        <div
          class="sq-environment-meter-fill"
          data-impact-bar="${escapeHTML(metric.id)}"
          style="width: ${value}%"
        ></div>

      </div>

      <p>${escapeHTML(metric.description)}</p>

      <span class="sq-environment-metric-scale">
        INDEKS SIMULASI · 0–100
      </span>

    </article>
  `;
}


/* =========================================================
   IMPACT METRICS
========================================================= */

function createImpactMetrics(scenario, intensity) {
  return `
    <div
      class="sq-environment-metrics"
      data-environment-metrics
    >
      ${scenario.impacts.map((metric) => {
        return createMetricCard(
          metric,
          intensity
        );
      }).join('')}
    </div>
  `;
}


/* =========================================================
   EFFECT LIST
========================================================= */

function createEffectList(effects) {
  if (!effects.length) {
    return `
      <p class="sq-environment-no-effects">
        Belum ada informasi dampak tambahan.
      </p>
    `;
  }

  return `
    <ul class="sq-environment-effect-list">
      ${effects.map((effect) => `
        <li>
          <span class="sq-environment-effect-check" aria-hidden="true">
            ↗
          </span>

          <span>${escapeHTML(effect)}</span>
        </li>
      `).join('')}
    </ul>
  `;
}


/* =========================================================
   IMPACT EXPLANATION
========================================================= */

function createImpactExplanation(scenario, intensity) {
  const summary = createImpactSummary(
    scenario,
    intensity
  );

  return `
    <section
      class="
        sq-environment-impact-explanation
        ${getImpactLevelClass(summary.level)}
      "
      data-environment-explanation
    >

      <div class="sq-environment-explanation-heading">

        <span class="sq-environment-explanation-icon" aria-hidden="true">
          ✧
        </span>

        <div>
          <span class="sq-environment-explanation-kicker">
            HASIL PENGAMATAN
          </span>

          <h4 data-environment-stage-title>
            ${escapeHTML(summary.title)}
          </h4>
        </div>

        <span
          class="sq-environment-level-badge"
          data-environment-level
        >
          ${escapeHTML(getImpactLevelLabel(summary.level))}
        </span>

      </div>


      <p
        class="sq-environment-explanation-description"
        data-environment-stage-description
      >
        ${escapeHTML(summary.description)}
      </p>


      <div class="sq-environment-effect-heading">
        Dampak yang mungkin terjadi
      </div>

      <div data-environment-effects>
        ${createEffectList(summary.effects)}
      </div>

      <div class="sq-environment-learning-point">
        <span aria-hidden="true">✳</span>

        <p>
          ${escapeHTML(scenario.explanation)}
        </p>
      </div>

    </section>
  `;
}


/* =========================================================
   SIMULATION CONTROL
========================================================= */

function createIntensityControl(intensity) {
  return `
    <section class="sq-environment-control">

      <div class="sq-environment-control-heading">

        <div>
          <span class="sq-environment-control-kicker">
            ATUR KONDISI LINGKUNGAN
          </span>

          <h4>Tingkat Gangguan</h4>

          <p>
            Geser pengatur untuk melihat perubahan
            kondisi ekosistem.
          </p>
        </div>

        <div class="sq-environment-intensity-display">

          <strong data-intensity-value>
            ${intensity}%
          </strong>

          <span>INTENSITAS</span>

        </div>

      </div>


      <input
        type="range"
        class="sq-environment-range"
        min="0"
        max="100"
        step="1"
        value="${intensity}"
        data-environment-intensity
        aria-label="Atur tingkat gangguan lingkungan"
      />


      <div class="sq-environment-range-labels">
        <span>
          <i class="sq-environment-range-dot sq-environment-range-dot--low"></i>
          Stabil
        </span>

        <span>
          <i class="sq-environment-range-dot sq-environment-range-dot--medium"></i>
          Mulai terganggu
        </span>

        <span>
          <i class="sq-environment-range-dot sq-environment-range-dot--high"></i>
          Gangguan tinggi
        </span>
      </div>


      <div class="sq-environment-control-footer">

        <span data-environment-level-text>
          ${escapeHTML(
            getImpactLevelLabel(resolveImpactLevel(intensity))
          )}
        </span>

        <button
          type="button"
          class="sq-environment-reset-button"
          data-environment-reset
        >
          <span aria-hidden="true">↺</span>
          Atur ulang
        </button>

      </div>

    </section>
  `;
}


/* =========================================================
   SIMULATION OVERVIEW
========================================================= */

function createSimulationOverview(scenario) {
  return `
    <div class="sq-environment-overview">

      <div class="sq-environment-overview-icon" aria-hidden="true">
        ${escapeHTML(scenario.icon)}
      </div>

      <div class="sq-environment-overview-content">

        <span class="sq-environment-overview-category">
          ${escapeHTML(scenario.category)}
        </span>

        <h4>${escapeHTML(scenario.name)}</h4>

        <p>${escapeHTML(scenario.description)}</p>

        <span class="sq-environment-location">
          LINGKUNGAN: ${escapeHTML(scenario.location)}
        </span>

      </div>

    </div>
  `;
}


/* =========================================================
   COMPLETE SIMULATION HTML
========================================================= */

function createSimulationHTML(
  scenarios,
  selectedScenarioId,
  intensity
) {
  if (!scenarios.length) {
    return `
      <div class="sq-environment-empty">

        <span aria-hidden="true">🌱</span>

        <h4>Simulasi belum tersedia</h4>

        <p>
          Data skenario perubahan lingkungan akan
          ditampilkan di bagian ini.
        </p>

      </div>
    `;
  }

  const scenario = scenarios.find(
    (item) => item.id === selectedScenarioId
  ) || scenarios[0];

  return `
    <section class="sq-ekologi-environment-widget">

      <header class="sq-environment-widget-header">

        <div>
          <span class="sq-environment-widget-kicker">
            INTERACTIVE ENVIRONMENT LAB
          </span>

          <h3>Eksperimen Perubahan Lingkungan</h3>

          <p>
            Pilih gangguan lingkungan, atur intensitasnya,
            dan amati kemungkinan dampaknya.
          </p>
        </div>

        <span class="sq-environment-widget-symbol" aria-hidden="true">
          ◉
        </span>

      </header>


      <!-- SCENARIO OPTIONS -->

      <section class="sq-environment-scenario-section">

        <div class="sq-environment-section-heading">

          <span>01</span>

          <div>
            <h4>Pilih Skenario</h4>
            <p>Perubahan apa yang ingin kamu amati?</p>
          </div>

        </div>

        ${createScenarioSelector(
          scenarios,
          selectedScenarioId
        )}

      </section>


      <!-- ACTIVE SCENARIO -->

      <section class="sq-environment-active-scenario">

        <div class="sq-environment-section-heading">

          <span>02</span>

          <div>
            <h4>Kondisi Lingkungan</h4>
            <p>Amati perubahan yang terjadi pada skenario pilihan.</p>
          </div>

        </div>

        ${createSimulationOverview(scenario)}

        ${createIntensityControl(intensity)}

      </section>


      <!-- IMPACT INDICATORS -->

      <section class="sq-environment-metric-section">

        <div class="sq-environment-section-heading">

          <span>03</span>

          <div>
            <h4>Indikator Ekosistem</h4>
            <p>
              Nilai ilustratif yang berubah berdasarkan
              tingkat gangguan.
            </p>
          </div>

        </div>

        ${createImpactMetrics(
          scenario,
          intensity
        )}

      </section>


      <!-- IMPACT EXPLANATION -->

      <section class="sq-environment-result-section">

        <div class="sq-environment-section-heading">

          <span>04</span>

          <div>
            <h4>Analisis Dampak</h4>
            <p>
              Pelajari pengaruh perubahan lingkungan
              terhadap keseimbangan ekosistem.
            </p>
          </div>

        </div>

        ${createImpactExplanation(
          scenario,
          intensity
        )}

      </section>


      <!-- EDUCATIONAL DISCLAIMER -->

      <div class="sq-environment-disclaimer">
        <span aria-hidden="true">ⓘ</span>

        <p>
          Hasil ini merupakan simulasi konseptual untuk
          pembelajaran. Kondisi dan dampak nyata dapat
          berbeda bergantung pada karakteristik ekosistem.
        </p>
      </div>

    </section>
  `;
}


/* =========================================================
   MAIN COMPONENT
========================================================= */

export function createEnvironmentSimulation({
  scenarios = [],
  onChange = () => {}
} = {}) {

  let normalizedScenarios = toArray(scenarios)
    .map(normalizeScenario);

  let selectedScenarioId =
    normalizedScenarios[0]?.id || null;

  let intensity = 0;

  let mountedContainer = null;


  /* -------------------------------------------------------
     GETTERS
  ------------------------------------------------------- */

  function getScenarios() {
    return [...normalizedScenarios];
  }


  function getSelectedScenario() {
    return normalizedScenarios.find(
      (scenario) => scenario.id === selectedScenarioId
    ) || null;
  }


  function getIntensity() {
    return intensity;
  }


  function getImpactLevel() {
    return resolveImpactLevel(intensity);
  }


  function getSimulationResults() {
    const scenario = getSelectedScenario();

    if (!scenario) {
      return [];
    }

    return scenario.impacts.map((metric) => ({
      id: metric.id,
      label: metric.label,
      value: calculateImpactValue(metric, intensity),
      condition: getMetricCondition(
        calculateImpactValue(metric, intensity)
      )
    }));
  }


  /* -------------------------------------------------------
     COMPLETE RENDER
  ------------------------------------------------------- */

  function render() {
    if (!mountedContainer) return;

    mountedContainer.innerHTML = createSimulationHTML(
      normalizedScenarios,
      selectedScenarioId,
      intensity
    );
  }


  /* -------------------------------------------------------
     UPDATE DYNAMIC VALUES
     Tidak mengganti seluruh HTML agar slider tetap fokus.
  ------------------------------------------------------- */

  function updateDynamicView() {
    if (!mountedContainer) return;

    const scenario = getSelectedScenario();

    if (!scenario) return;

    const level = resolveImpactLevel(intensity);

    const summary = createImpactSummary(
      scenario,
      intensity
    );


    // Update percentage display.

    const intensityDisplay = mountedContainer.querySelector(
      '[data-intensity-value]'
    );

    if (intensityDisplay) {
      intensityDisplay.textContent = `${intensity}%`;
    }


    // Update slider.

    const slider = mountedContainer.querySelector(
      '[data-environment-intensity]'
    );

    if (slider) {
      slider.value = String(intensity);
    }


    // Update level label.

    const levelText = mountedContainer.querySelector(
      '[data-environment-level-text]'
    );

    if (levelText) {
      levelText.textContent = getImpactLevelLabel(level);
    }


    // Update metric values and bars.

    scenario.impacts.forEach((metric) => {
      const value = calculateImpactValue(
        metric,
        intensity
      );

      const valueElement = mountedContainer.querySelector(
        `[data-impact-value="${metric.id}"]`
      );

      const barElement = mountedContainer.querySelector(
        `[data-impact-bar="${metric.id}"]`
      );

      if (valueElement) {
        valueElement.textContent = String(value);

        const card = valueElement.closest(
          '.sq-environment-metric-card'
        );

        const conditionElement = card?.querySelector(
          '.sq-environment-metric-condition'
        );

        if (conditionElement) {
          conditionElement.textContent =
            getMetricCondition(value);
        }
      }

      if (barElement) {
        barElement.style.width = `${value}%`;
      }
    });


    // Update explanation panel.

    const explanation = mountedContainer.querySelector(
      '[data-environment-explanation]'
    );

    if (explanation) {
      explanation.className = `
        sq-environment-impact-explanation
        ${getImpactLevelClass(summary.level)}
      `.trim();
    }


    const title = mountedContainer.querySelector(
      '[data-environment-stage-title]'
    );

    if (title) {
      title.textContent = summary.title;
    }


    const description = mountedContainer.querySelector(
      '[data-environment-stage-description]'
    );

    if (description) {
      description.textContent = summary.description;
    }


    const badge = mountedContainer.querySelector(
      '[data-environment-level]'
    );

    if (badge) {
      badge.textContent = getImpactLevelLabel(level);
    }


    const effects = mountedContainer.querySelector(
      '[data-environment-effects]'
    );

    if (effects) {
      effects.innerHTML = createEffectList(
        summary.effects
      );
    }
  }


  /* -------------------------------------------------------
     SELECT SCENARIO
  ------------------------------------------------------- */

  function selectScenario(id) {
    const scenario = normalizedScenarios.find(
      (item) => item.id === String(id)
    );

    if (!scenario) {
      return null;
    }

    selectedScenarioId = scenario.id;

    // Setiap skenario baru dimulai dari kondisi tanpa gangguan.
    intensity = 0;

    render();

    onChange({
      scenario: scenario.original,
      normalizedScenario: scenario,
      intensity,
      impactLevel: resolveImpactLevel(intensity),
      results: getSimulationResults()
    });

    return scenario;
  }


  /* -------------------------------------------------------
     CHANGE INTENSITY
  ------------------------------------------------------- */

  function setIntensity(value) {
    intensity = clamp(value);

    updateDynamicView();

    const scenario = getSelectedScenario();

    if (scenario) {
      onChange({
        scenario: scenario.original,
        normalizedScenario: scenario,
        intensity,
        impactLevel: resolveImpactLevel(intensity),
        results: getSimulationResults()
      });
    }

    return intensity;
  }


  /* -------------------------------------------------------
     RESET SIMULATION
  ------------------------------------------------------- */

  function resetSimulation() {
    intensity = 0;

    updateDynamicView();

    const scenario = getSelectedScenario();

    if (scenario) {
      onChange({
        scenario: scenario.original,
        normalizedScenario: scenario,
        intensity,
        impactLevel: resolveImpactLevel(intensity),
        results: getSimulationResults()
      });
    }

    return intensity;
  }


  /* -------------------------------------------------------
     REPLACE SCENARIO DATA
  ------------------------------------------------------- */

  function setScenarios(nextScenarios = []) {
    const previousSelectedId = selectedScenarioId;

    normalizedScenarios = toArray(nextScenarios)
      .map(normalizeScenario);

    const stillExists = normalizedScenarios.some(
      (scenario) => scenario.id === previousSelectedId
    );

    selectedScenarioId = stillExists
      ? previousSelectedId
      : normalizedScenarios[0]?.id || null;

    intensity = 0;

    render();

    return getScenarios();
  }


  /* -------------------------------------------------------
     CLICK HANDLER
  ------------------------------------------------------- */

  function handleClick(event) {
    const scenarioButton = event.target.closest(
      '[data-environment-scenario]'
    );

    if (
      scenarioButton &&
      mountedContainer?.contains(scenarioButton)
    ) {
      selectScenario(
        scenarioButton.getAttribute(
          'data-environment-scenario'
        )
      );

      return;
    }


    const resetButton = event.target.closest(
      '[data-environment-reset]'
    );

    if (
      resetButton &&
      mountedContainer?.contains(resetButton)
    ) {
      resetSimulation();
    }
  }


  /* -------------------------------------------------------
     INPUT HANDLER
  ------------------------------------------------------- */

  function handleInput(event) {
    if (
      event.target.matches('[data-environment-intensity]')
    ) {
      setIntensity(event.target.value);
    }
  }


  /* -------------------------------------------------------
     MOUNT
  ------------------------------------------------------- */

  function mount(container) {
    if (!container || typeof container.innerHTML !== 'string') {
      throw new Error(
        'Environment simulation membutuhkan elemen container yang valid.'
      );
    }

    if (mountedContainer) {
      mountedContainer.removeEventListener(
        'click',
        handleClick
      );

      mountedContainer.removeEventListener(
        'input',
        handleInput
      );
    }

    mountedContainer = container;

    render();

    mountedContainer.addEventListener(
      'click',
      handleClick
    );

    mountedContainer.addEventListener(
      'input',
      handleInput
    );

    return {
      container: mountedContainer,
      scenario: getSelectedScenario(),
      intensity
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
      'input',
      handleInput
    );

    mountedContainer.innerHTML = '';

    mountedContainer = null;
  }


  /* -------------------------------------------------------
     PUBLIC API
  ------------------------------------------------------- */

  return {
    get html() {
      return createSimulationHTML(
        normalizedScenarios,
        selectedScenarioId,
        intensity
      );
    },

    mount,
    destroy,
    unmount: destroy,

    selectScenario,
    setIntensity,
    resetSimulation,
    setScenarios,

    getScenarios,
    getSelectedScenario,
    getIntensity,
    getImpactLevel,
    getSimulationResults
  };
}