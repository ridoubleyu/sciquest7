/* =========================================================
   SCIQUEST 7
   DATA SIMULASI ZAT DAN PERUBAHANNYA

1. Simulation Configuration
2. State Information
3. Particle Layouts
4. Temperature Levels
5. Phase Change Data
6. Daily Science Facts
7. Data Helper Functions
8. Data Validation

   Main topics:
- Wujud zat
- Suhu dan energi
- Perubahan wujud
- Fenomena sehari-hari
========================================================= */


/* =========================================================
1. SIMULATION CONFIGURATION
========================================================= */

export const ZAT_SIMULATION_CONFIG = {

  title: 'Simulasi Wujud Zat',

  description:
    'Simulasi perubahan susunan dan gerakan partikel berdasarkan wujud zat dan suhu.',

  initialState: 'cair',

  initialTemperature: 25,

  minimumTemperature: -20,

  maximumTemperature: 150,

  temperatureStep: 1,

  temperatureButtonStep: 5,

  pressure: {

    value: 1,

    unit: 'atm',

    description:
      'Model pembelajaran menggunakan tekanan sekitar satu atmosfer.',

  },

  phaseThresholds: {

    freezingPoint: 0,

    boilingPoint: 100,

    unit: '°C',

  },

  modelNote:
    'Model suhu digunakan sebagai penyederhanaan pembelajaran air murni pada tekanan sekitar 1 atm. Batas perubahan wujud tidak menggambarkan seluruh proses termodinamika.',

};


/* =========================================================
02. STATE INFORMATION
========================================================= */

export const ZAT_STATES = {

  padat: {

    id: 'padat',

    name: 'Zat Padat',

    shortName: 'PADAT',

    icon: '▦',

    description:
      'Partikel tersusun sangat rapat dan teratur. Partikel hanya bergetar di sekitar posisi tetap sehingga zat padat memiliki bentuk dan volume relatif tetap.',

    arrangement:
      'Rapat dan teratur',

    movement:
      'Bergetar di tempat',

    temperatureDescription:
      'Energi gerak partikel relatif rendah.',

    particleColor: '#9182CF',

    backgroundColor: '#F0EDFA',

    examples: [

      'Es batu',

      'Batu',

      'Besi',

      'Kayu',

    ],

  },


  cair: {

    id: 'cair',

    name: 'Zat Cair',

    shortName: 'CAIR',

    icon: '◌',

    description:
      'Partikel tersusun cukup rapat, tetapi dapat bergerak dan bergeser satu sama lain. Zat cair memiliki volume relatif tetap, tetapi bentuknya mengikuti wadah.',

    arrangement:
      'Rapat tidak teratur',

    movement:
      'Bergerak dan bergeser',

    temperatureDescription:
      'Partikel memiliki gerakan dan energi termal.',

    particleColor: '#6CAED8',

    backgroundColor: '#EAF3FA',

    examples: [

      'Air',

      'Minyak',

      'Susu',

      'Alkohol',

    ],

  },


  gas: {

    id: 'gas',

    name: 'Zat Gas',

    shortName: 'GAS',

    icon: '✧',

    description:
      'Partikel berada berjauhan dan bergerak bebas ke berbagai arah. Zat gas tidak memiliki bentuk dan volume tetap serta mengisi ruang yang ditempatinya.',

    arrangement:
      'Berjauhan',

    movement:
      'Bergerak bebas',

    temperatureDescription:
      'Partikel memiliki gerakan bebas dan energi kinetik.',

    particleColor: '#55BFC1',

    backgroundColor: '#E8F5F3',

    examples: [

      'Uap air',

      'Oksigen',

      'Karbon dioksida',

      'Nitrogen',

    ],

  },

};


/* =========================================================
03. PARTICLE LAYOUTS
========================================================= */

/*
  Koordinat berikut digunakan sebagai model visual.

  PADAT:
  Partikel rapat dan teratur.

  CAIR:
  Partikel cukup rapat tetapi tidak teratur.

  GAS:
  Partikel berjauhan dan tersebar.
*/

export const ZAT_PARTICLE_LAYOUTS = {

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
04. TEMPERATURE LEVELS
========================================================= */

export const ZAT_TEMPERATURE_LEVELS = {

  freezing: {

    id: 'freezing',

    label: 'Sangat Dingin',

    description:
      'Energi gerak partikel relatif rendah.',

    icon: '❄',

    className: 'is-freezing',

    minimum: -20,

    maximum: 0,

  },


  cold: {

    id: 'cold',

    label: 'Dingin',

    description:
      'Partikel memiliki gerakan relatif lebih lambat.',

    icon: '❄',

    className: 'is-cold',

    minimum: 0,

    maximum: 15,

  },


  normal: {

    id: 'normal',

    label: 'Suhu Normal',

    description:
      'Partikel bergerak dan memiliki energi termal.',

    icon: '◌',

    className: 'is-normal',

    minimum: 15,

    maximum: 35,

  },


  warm: {

    id: 'warm',

    label: 'Hangat',

    description:
      'Gerakan partikel semakin aktif.',

    icon: '♨',

    className: 'is-warm',

    minimum: 35,

    maximum: 60,

  },


  hot: {

    id: 'hot',

    label: 'Panas',

    description:
      'Energi gerak partikel semakin besar.',

    icon: '♨',

    className: 'is-hot',

    minimum: 60,

    maximum: 100,

  },


  boiling: {

    id: 'boiling',

    label: 'Sangat Panas',

    description:
      'Pada model air sekitar 1 atm, suhu mencapai atau melampaui titik didih.',

    icon: '♨',

    className: 'is-boiling',

    minimum: 100,

    maximum: 150,

  },

};


/* =========================================================
05. PHASE CHANGE DATA
========================================================= */

export const ZAT_PHASE_CHANGES = {

  mencair: {

    id: 'mencair',

    name: 'Mencair',

    fromState: 'padat',

    toState: 'cair',

    fromLabel: 'Padat',

    toLabel: 'Cair',

    direction: 'Padat → Cair',

    symbol: '◆',

    energyType: 'Menyerap kalor',

    energyClass: 'endothermic',

    energyDescription:
      'Zat menyerap kalor dari lingkungan sehingga energi partikel meningkat dan susunannya menjadi lebih bebas.',

    explanation:
      'Mencair adalah perubahan wujud zat dari padat menjadi cair karena menerima kalor. Partikel memperoleh energi sehingga dapat bergerak dan bergeser lebih bebas.',

    exampleTitle: 'Es batu menjadi air',

    example:
      'Es batu yang dibiarkan di luar lemari pendingin akan mencair menjadi air.',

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

    direction: 'Cair → Padat',

    symbol: '❄',

    energyType: 'Melepaskan kalor',

    energyClass: 'exothermic',

    energyDescription:
      'Zat melepaskan kalor ke lingkungan sehingga energi partikel berkurang dan gerakannya menjadi lebih terbatas.',

    explanation:
      'Membeku adalah perubahan wujud zat dari cair menjadi padat karena kehilangan kalor. Partikel menjadi kurang bebas bergerak dan membentuk susunan yang lebih teratur.',

    exampleTitle: 'Air menjadi es',

    example:
      'Air yang dimasukkan ke dalam freezer dapat berubah menjadi es.',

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

    direction: 'Cair → Gas',

    symbol: '♨',

    energyType: 'Menyerap kalor',

    energyClass: 'endothermic',

    energyDescription:
      'Zat menyerap kalor sehingga partikel memiliki energi cukup untuk meninggalkan fase cair dan menjadi gas.',

    explanation:
      'Menguap adalah perubahan wujud zat dari cair menjadi gas. Proses ini dapat berlangsung pada permukaan zat cair dan tidak harus menunggu zat mencapai titik didih.',

    exampleTitle: 'Air menguap saat dijemur',

    example:
      'Air pada pakaian basah perlahan berubah menjadi uap ketika dijemur.',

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

    direction: 'Gas → Cair',

    symbol: '◌',

    energyType: 'Melepaskan kalor',

    energyClass: 'exothermic',

    energyDescription:
      'Uap melepaskan kalor ke lingkungan sehingga energi partikel berkurang dan partikel menjadi lebih dekat.',

    explanation:
      'Mengembun adalah perubahan wujud zat dari gas menjadi cair. Proses ini terjadi ketika gas kehilangan kalor dan berubah menjadi titik-titik cairan.',

    exampleTitle: 'Titik air pada gelas dingin',

    example:
      'Permukaan luar gelas berisi air dingin dapat dipenuhi titik-titik air akibat uap air di udara mengembun.',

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

    direction: 'Padat → Gas',

    symbol: '✧',

    energyType: 'Menyerap kalor',

    energyClass: 'endothermic',

    energyDescription:
      'Zat menyerap kalor sehingga partikel dapat berpindah langsung dari susunan padat menjadi gas.',

    explanation:
      'Menyublim adalah perubahan wujud zat dari padat langsung menjadi gas tanpa melalui fase cair terlebih dahulu.',

    exampleTitle: 'Kapur barus mengecil',

    example:
      'Kapur barus yang disimpan di lemari lama-kelamaan mengecil karena berubah menjadi gas.',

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

    direction: 'Gas → Padat',

    symbol: '❖',

    energyType: 'Melepaskan kalor',

    energyClass: 'exothermic',

    energyDescription:
      'Gas melepaskan kalor sehingga partikel kehilangan energi dan membentuk susunan yang lebih rapat dan teratur.',

    explanation:
      'Mengkristal merupakan perubahan wujud zat dari gas langsung menjadi padat tanpa melalui fase cair terlebih dahulu. Proses ini juga dikenal sebagai deposisi atau desublimasi.',

    exampleTitle: 'Terbentuknya kristal es',

    example:
      'Uap air di udara dapat berubah langsung menjadi kristal es pada permukaan yang sangat dingin.',

    scienceFact:
      'Pembentukan kristal es pada kondisi tertentu dapat terjadi ketika uap air langsung berubah menjadi es.',

  },

};


/* =========================================================
06. DAILY SCIENCE FACTS
========================================================= */

export const ZAT_DAILY_FACTS = {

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

    color: '#9182CF',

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

    color: '#6CAED8',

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

    color: '#D0A66C',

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

    color: '#6FAFC5',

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

    color: '#8C9B83',

  },

};


/* =========================================================
07. DATA HELPER FUNCTIONS
========================================================= */

/**
 * Mengambil data wujud zat.
 *
 * @param {'padat'|'cair'|'gas'} stateId
 * @returns {Object|null}
 */

export function getZatState(stateId) {

  const state = ZAT_STATES[stateId];


  return state
    ? { ...state, examples: [...state.examples] }
    : null;

}


/**
 * Mengambil posisi partikel berdasarkan wujud zat.
 *
 * @param {'padat'|'cair'|'gas'} stateId
 * @returns {Array|null}
 */

export function getZatParticleLayout(stateId) {

  const layout = ZAT_PARTICLE_LAYOUTS[stateId];


  return layout
    ? layout.map((position) => [...position])
    : null;

}


/**
 * Mengubah suhu menjadi klasifikasi wujud zat.
 *
 * Model: air murni pada tekanan sekitar 1 atm.
 *
 * @param {number} temperature
 * @returns {'padat'|'cair'|'gas'|null}
 */

export function getZatStateFromTemperature(temperature) {

  const value = Number(temperature);


  if (!Number.isFinite(value)) {

    return null;

  }


  if (value <= 0) {

    return 'padat';

  }


  if (value >= 100) {

    return 'gas';

  }


  return 'cair';

}


/**
 * Mengambil klasifikasi suhu.
 *
 * @param {number} temperature
 * @returns {Object|null}
 */

export function getZatTemperatureLevel(temperature) {

  const value = Number(temperature);


  if (!Number.isFinite(value)) {

    return null;

  }


  let levelId;


  if (value <= 0) {

    levelId = 'freezing';

  } else if (value <= 15) {

    levelId = 'cold';

  } else if (value <= 35) {

    levelId = 'normal';

  } else if (value <= 60) {

    levelId = 'warm';

  } else if (value < 100) {

    levelId = 'hot';

  } else {

    levelId = 'boiling';

  }


  return {
    ...ZAT_TEMPERATURE_LEVELS[levelId],
  };

}


/**
 * Mengambil data perubahan wujud.
 *
 * @param {string} phaseId
 * @returns {Object|null}
 */

export function getZatPhaseChange(phaseId) {

  const phase = ZAT_PHASE_CHANGES[phaseId];


  return phase
    ? { ...phase }
    : null;

}


/**
 * Mengambil seluruh data perubahan wujud.
 *
 * @returns {Array}
 */

export function getAllZatPhaseChanges() {

  return Object.values(ZAT_PHASE_CHANGES).map(
    (phase) => ({ ...phase })
  );

}


/**
 * Mengambil ringkasan proses berdasarkan jenis perpindahan kalor.
 *
 * @param {'endothermic'|'exothermic'} energyClass
 * @returns {Array}
 */

export function getZatPhaseEnergySummary(energyClass) {

  return Object.values(ZAT_PHASE_CHANGES)
    .filter((phase) => phase.energyClass === energyClass)
    .map((phase) => ({ ...phase }));

}


/**
 * Mengambil metadata visual dan animasi untuk wujud zat.
 *
 * @param {'padat'|'cair'|'gas'} stateId
 * @returns {Object|null}
 */

export function getZatVisualMeta(stateId) {

  if (!isValidZatState(stateId)) {

    return null;

  }

  const visualMap = {

    padat: {

      motionClass: 'sq-zat-particle--padat',
      depthClass: 'sq-3d-depth-1',
      label: 'Getaran Terikat',

    },

    cair: {

      motionClass: 'sq-zat-particle--cair',
      depthClass: 'sq-3d-depth-2',
      label: 'Geseran Dinamis',

    },

    gas: {

      motionClass: 'sq-zat-particle--gas',
      depthClass: 'sq-3d-depth-3',
      label: 'Gerak Bebas',

    },

  };

  return {
    ...visualMap[stateId],
  };

}


/**
 * Mengambil fakta fenomena sehari-hari.
 *
 * @param {string} factId
 * @returns {Object|null}
 */

export function getZatDailyFact(factId) {

  const fact = ZAT_DAILY_FACTS[factId];


  return fact
    ? { ...fact }
    : null;

}


/**
 * Mengambil seluruh fakta sains.
 *
 * @returns {Array}
 */

export function getAllZatDailyFacts() {

  return Object.values(ZAT_DAILY_FACTS).map(
    (fact) => ({ ...fact })
  );

}


/**
 * Memeriksa apakah ID wujud zat valid.
 *
 * @param {string} stateId
 * @returns {boolean}
 */

export function isValidZatState(stateId) {

  return Object.prototype.hasOwnProperty.call(
    ZAT_STATES,
    stateId
  );

}


/**
 * Memeriksa apakah ID perubahan wujud valid.
 *
 * @param {string} phaseId
 * @returns {boolean}
 */

export function isValidZatPhase(phaseId) {

  return Object.prototype.hasOwnProperty.call(
    ZAT_PHASE_CHANGES,
    phaseId
  );

}


/* =========================================================
08. DATA VALIDATION
========================================================= */

export function validateZatSimulationData() {

  const validStates = ['padat', 'cair', 'gas'];


  const validPhaseIds = [

    'mencair',

    'membeku',

    'menguap',

    'mengembun',

    'menyublim',

    'mengkristal',

  ];


  const errors = [];


  /* Validate states */

  validStates.forEach((stateId) => {

    const state = ZAT_STATES[stateId];


    if (!state) {

      errors.push(
        `Data wujud zat "${stateId}" tidak ditemukan.`
      );

      return;

    }


    if (!Array.isArray(ZAT_PARTICLE_LAYOUTS[stateId])) {

      errors.push(
        `Layout partikel "${stateId}" tidak tersedia.`
      );

    }

  });


  /* Validate phase changes */

  validPhaseIds.forEach((phaseId) => {

    const phase = ZAT_PHASE_CHANGES[phaseId];


    if (!phase) {

      errors.push(
        `Data perubahan wujud "${phaseId}" tidak ditemukan.`
      );

      return;

    }


    if (
      !validStates.includes(phase.fromState) ||
      !validStates.includes(phase.toState)
    ) {

      errors.push(
        `Wujud awal atau akhir pada "${phaseId}" tidak valid.`
      );

    }


  });


  /* Validate daily facts */

  Object.entries(ZAT_DAILY_FACTS).forEach(
    ([factId, fact]) => {

      if (fact.id !== factId) {

        errors.push(
          `ID fakta "${factId}" tidak sesuai.`
        );

      }


      if (!fact.name || !fact.description) {

        errors.push(
          `Informasi fakta "${factId}" belum lengkap.`
        );

      }

    }

  );


  return {

    valid: errors.length === 0,

    totalStates: validStates.length,

    totalPhaseChanges: validPhaseIds.length,

    totalDailyFacts: Object.keys(
      ZAT_DAILY_FACTS
    ).length,

    errors,

  };

}


/* =========================================================
   END OF DATA SIMULASI ZAT
========================================================= */