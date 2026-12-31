/* =========================================================
   SCIQUEST 7
   DETAIL ORGANISME — SPECIMEN INFORMATION

1. Configuration
2. HTML Escaping
3. Organism Normalization
4. Specimen Artwork
5. Taxonomy Information
6. Characteristics Renderer
7. Organism Detail Renderer
8. Empty State
9. Detail Controller
10. Selection and Updates
11. Mount and Cleanup

   Displays:
- Nama organisme
- Nama ilmiah
- Ilustrasi spesimen
- Kingdom dan kelompok
- Habitat
- Karakteristik
- Klasifikasi taksonomi
- Informasi tambahan
========================================================= */


/* =========================================================
1. CONFIGURATION
========================================================= */

const DEFAULT_VISUAL = 'plant';


const VISUAL_THEMES = {

  plant: {
    background: '#E8EDDF',
    accent: '#829875',
    label: 'BOTANICAL SPECIMEN',
    symbol: '✿',
  },

  butterfly: {
    background: '#F0E8D9',
    accent: '#A98C68',
    label: 'INSECT SPECIMEN',
    symbol: '✧',
  },

  mushroom: {
    background: '#EAE8DE',
    accent: '#9A9075',
    label: 'FUNGI SPECIMEN',
    symbol: '❋',
  },

  fish: {
    background: '#DFEBE9',
    accent: '#6E9F9B',
    label: 'AQUATIC SPECIMEN',
    symbol: '◈',
  },

  bird: {
    background: '#E7EBDD',
    accent: '#849777',
    label: 'AVIAN SPECIMEN',
    symbol: '✧',
  },

  mammal: {
    background: '#EFE7DC',
    accent: '#A58C70',
    label: 'ANIMAL SPECIMEN',
    symbol: '◉',
  },

  bacteria: {
    background: '#E0ECE9',
    accent: '#69958D',
    label: 'MICROSCOPIC SPECIMEN',
    symbol: '◌',
  },

  fern: {
    background: '#E7EDDF',
    accent: '#78946D',
    label: 'BOTANICAL SPECIMEN',
    symbol: '❋',
  },

};


const TAXONOMY_LABELS = {

  domain: 'Domain',

  kingdom: 'Kingdom',

  phylum: 'Filum',

  division: 'Divisi',

  class: 'Kelas',

  order: 'Ordo',

  family: 'Famili',

  genus: 'Genus',

  species: 'Spesies',

};


/* =========================================================
02. HTML ESCAPING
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
03. ORGANISM NORMALIZATION
========================================================= */

function normalizeOrganisms(organisms) {

  if (!Array.isArray(organisms)) {

    return [];

  }


  return organisms.filter((organism) => {

    return (

      organism &&

      typeof organism === 'object' &&

      organism.id !== undefined &&

      organism.id !== null &&

      String(organism.id).trim() !== '' &&

      typeof organism.name === 'string' &&

      organism.name.trim() !== ''

    );

  });

}


function normalizeVisual(visual) {

  if (
    typeof visual === 'string' &&
    Object.prototype.hasOwnProperty.call(
      VISUAL_THEMES,
      visual
    )
  ) {

    return visual;

  }


  return DEFAULT_VISUAL;

}


function normalizeList(value) {

  if (Array.isArray(value)) {

    return value

      .filter((item) => item !== null && item !== undefined)

      .map((item) => String(item).trim())

      .filter(Boolean);

  }


  if (typeof value === 'string' && value.trim()) {

    return [value.trim()];

  }


  return [];

}


function getOrganismCharacteristics(organism) {

  return normalizeList(

    organism.characteristics ??

    organism.features ??

    organism.ciriCiri ??

    organism.ciri ??

    []

  );

}


/* =========================================================
04. SPECIMEN ARTWORK
========================================================= */

function renderPlantArtwork() {

  return `

    <svg viewBox="0 0 280 300"

      class="sq-organism-detail-artwork sq-3d-depth-2"

      xmlns="http://www.w3.org/2000/svg"

      aria-hidden="true"

    >

      <defs>

        <linearGradient id="sqDetailPlantLeaf1" x1="88" y1="103" x2="140" y2="188" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#A8C097" />
          <stop offset="100%" stop-color="#76936B" />
        </linearGradient>

        <linearGradient id="sqDetailPlantLeaf2" x1="141" y1="83" x2="191" y2="159" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#C0D3AE" />
          <stop offset="100%" stop-color="#8DA87D" />
        </linearGradient>

      </defs>


      <ellipse
        cx="140"
        cy="264"
        rx="76"
        ry="11"
        fill="#718A70"
        opacity=".16"
        class="sq-anim-breathe"
      />


      <path
        d="M140 255 C137 187 143 111 140 42"
        stroke="#6E8B6C"
        stroke-width="5"
        stroke-linecap="round"
        fill="none"
      />


      <path
        d="M140 188 C94 164 74 132 88 103 C121 111 151 145 140 188Z"
        fill="url(#sqDetailPlantLeaf1)"
        class="sq-float-gentle"
      />


      <path
        d="M141 159 C181 145 205 111 191 83 C156 93 128 126 141 159Z"
        fill="url(#sqDetailPlantLeaf2)"
        class="sq-float-gentle sq-float-delay-1"
      />


      <path
        d="M140 105 C105 86 106 51 140 34 C169 65 158 94 140 105Z"
        fill="#839D78"
        class="sq-float-gentle sq-float-delay-2"
      />


      <path
        d="M141 84 C161 59 189 57 207 74 C184 96 158 100 141 84Z"
        fill="#AFC49B"
        class="sq-float-gentle"
      />


      <g
        stroke="#EDF4E7"
        stroke-width="2"
        fill="none"
        opacity=".85"
      >

        <path d="M91 108 L138 177"/>

        <path d="M190 89 L143 151"/>

        <path d="M140 43 L140 97"/>

        <path d="M202 78 L145 91"/>

      </g>


      <path
        d="M140 255 L108 277 M140 255 L171 277 M140 255 L140 285"
        stroke="#95836B"
        stroke-width="3"
        stroke-linecap="round"
        fill="none"
      />

    </svg>

  `;

}


function renderButterflyArtwork() {

  return `

    <svg viewBox="0 0 280 300"

      class="sq-organism-detail-artwork sq-3d-depth-2"

      xmlns="http://www.w3.org/2000/svg"

      aria-hidden="true"

    >

      <defs>

        <linearGradient id="sqDetailWingLeft" x1="43" y1="59" x2="136" y2="146" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#E4CAA0" />
          <stop offset="100%" stop-color="#C1A172" />
        </linearGradient>

        <linearGradient id="sqDetailWingRight" x1="144" y1="59" x2="237" y2="146" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#B0C4A1" />
          <stop offset="100%" stop-color="#829876" />
        </linearGradient>

      </defs>


      <ellipse
        cx="140"
        cy="267"
        rx="76"
        ry="10"
        fill="#897E69"
        opacity=".15"
        class="sq-anim-breathe"
      />


      <path
        d="M136 137
           C91 43 28 59 43 140
           C59 192 106 181 136 146Z"
        fill="url(#sqDetailWingLeft)"
        stroke="#A58C68"
        stroke-width="2.5"
        class="sq-anim-breathe"
      />


      <path
        d="M144 137
           C189 43 252 59 237 140
           C221 192 174 181 144 146Z"
        fill="url(#sqDetailWingRight)"
        stroke="#829777"
        stroke-width="2.5"
        class="sq-anim-breathe"
      />


      <path
        d="M137 145
           C87 152 90 232 137 212
           L140 153Z"
        fill="#B9C8A8"
        class="sq-float-gentle"
      />


      <path
        d="M143 145
           C193 152 190 232 143 212
           L140 153Z"
        fill="#D8C6A2"
        class="sq-float-gentle sq-float-delay-1"
      />


      <path
        d="M140 116 L140 213"
        stroke="#706E5A"
        stroke-width="10"
        stroke-linecap="round"
      />


      <path
        d="M140 117 Q110 73 92 76 M140 117 Q170 73 188 76"
        stroke="#796D60"
        stroke-width="2.5"
        fill="none"
        stroke-linecap="round"
      />


      <g
        stroke="#F7F1E3"
        stroke-width="2.5"
        fill="none"
      >

        <path d="M137 138 L63 107"/>

        <path d="M143 138 L217 107"/>

        <path d="M137 166 L95 203"/>

        <path d="M143 166 L185 203"/>

      </g>

    </svg>

  `;

}


function renderMushroomArtwork() {

  return `

    <svg viewBox="0 0 280 300"

      class="sq-organism-detail-artwork sq-3d-depth-2"

      xmlns="http://www.w3.org/2000/svg"

      aria-hidden="true"

    >

      <defs>

        <linearGradient id="sqDetailMushroomCap" x1="140" y1="51" x2="140" y2="185" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#BE9677" />
          <stop offset="100%" stop-color="#8F6B50" />
        </linearGradient>

        <linearGradient id="sqDetailMushroomStem" x1="140" y1="153" x2="140" y2="262" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F2ECDC" />
          <stop offset="100%" stop-color="#D2C5AA" />
        </linearGradient>

      </defs>


      <ellipse
        cx="140"
        cy="266"
        rx="78"
        ry="10"
        fill="#84765F"
        opacity=".15"
      />


      <path
        d="M113 153
           C113 188 98 220 104 255
           Q140 273 176 255
           C182 220 167 188 167 153Z"
        fill="url(#sqDetailMushroomStem)"
        stroke="#A89B80"
        stroke-width="2.5"
      />


      <path
        d="M42 166
           C49 93 87 54 140 51
           C193 54 231 93 238 166
           C182 195 98 195 42 166Z"
        fill="url(#sqDetailMushroomCap)"
        stroke="#8B705A"
        stroke-width="2.5"
        class="sq-float-gentle"
      />


      <path
        d="M51 166 Q140 211 229 166"
        stroke="#F1E7D5"
        stroke-width="7"
        fill="none"
      />


      <g fill="#EEE1C6" class="sq-star-sparkle">

        <circle cx="92" cy="133" r="8"/>

        <circle cx="137" cy="93" r="7"/>

        <circle cx="179" cy="124" r="8"/>

        <circle cx="208" cy="157" r="5"/>

        <circle cx="74" cy="160" r="6"/>

      </g>


      <path
        d="M117 217 Q140 227 164 217"
        stroke="#BCAF95"
        stroke-width="2"
        fill="none"
      />

    </svg>

  `;

}


function renderFishArtwork() {

  return `

    <svg viewBox="0 0 280 300"

      class="sq-organism-detail-artwork sq-3d-depth-2"

      xmlns="http://www.w3.org/2000/svg"

      aria-hidden="true"

    >

      <defs>

        <linearGradient id="sqDetailFishBody" x1="67" y1="83" x2="243" y2="225" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#A3CEC2" />
          <stop offset="100%" stop-color="#6FA297" />
        </linearGradient>

      </defs>


      <ellipse
        cx="140"
        cy="265"
        rx="81"
        ry="9"
        fill="#648C89"
        opacity=".15"
      />


      <path
        d="M76 154 L25 107 L30 202Z"
        fill="#87B2A7"
        stroke="#648F87"
        stroke-width="2.5"
        class="sq-float-gentle"
      />


      <path
        d="M67 154
           C100 83 205 78 243 154
           C205 230 100 225 67 154Z"
        fill="url(#sqDetailFishBody)"
        stroke="#628F85"
        stroke-width="2.5"
        class="sq-water-flow"
      />


      <path
        d="M142 100 L169 69 L193 105"
        fill="#A4C6B9"
        stroke="#628F85"
        stroke-width="2.5"
      />


      <path
        d="M142 208 L170 238 L194 205"
        fill="#A4C6B9"
        stroke="#628F85"
        stroke-width="2.5"
      />


      <path
        d="M112 119 L153 154 L112 190"
        fill="#D8E8D8"
        opacity=".85"
      />


      <circle
        cx="214"
        cy="139"
        r="6"
        fill="#4A6F66"
      />


      <circle
        cx="216"
        cy="137"
        r="2"
        fill="#FFFFFF"
      />


      <path
        d="M235 172 Q248 179 254 167"
        stroke="#5B847D"
        stroke-width="2.5"
        fill="none"
      />

    </svg>

  `;

}


function renderBirdArtwork() {

  return `

    <svg viewBox="0 0 280 300"

      class="sq-organism-detail-artwork sq-3d-depth-2"

      xmlns="http://www.w3.org/2000/svg"

      aria-hidden="true"

    >

      <defs>

        <linearGradient id="sqDetailBirdBody" x1="73" y1="85" x2="205" y2="225" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#B9C9AC" />
          <stop offset="100%" stop-color="#8CA080" />
        </linearGradient>

      </defs>


      <ellipse
        cx="140"
        cy="267"
        rx="70"
        ry="10"
        fill="#7E8C75"
        opacity=".14"
      />


      <path
        d="M73 173
           C57 115 100 70 150 91
           C200 91 224 148 194 199
           C164 242 94 218 73 173Z"
        fill="url(#sqDetailBirdBody)"
        stroke="#7C9075"
        stroke-width="2.5"
        class="sq-float-gentle"
      />


      <path
        d="M116 154
           C143 100 187 119 203 160
           C175 199 140 196 116 154Z"
        fill="#718D75"
        class="sq-anim-breathe"
      />


      <path
        d="M194 119 L250 104 L214 157Z"
        fill="#BD9B6B"
      />


      <circle
        cx="188"
        cy="110"
        r="5"
        fill="#4E5F4B"
      />


      <path
        d="M124 205 L121 250 M162 205 L166 250"
        stroke="#977C61"
        stroke-width="4"
        stroke-linecap="round"
      />


      <path
        d="M104 251 H134 M151 251 H182"
        stroke="#977C61"
        stroke-width="3"
        stroke-linecap="round"
      />

    </svg>

  `;

}


function renderMammalArtwork() {

  return `

    <svg viewBox="0 0 280 300"

      class="sq-organism-detail-artwork sq-3d-depth-2"

      xmlns="http://www.w3.org/2000/svg"

      aria-hidden="true"

    >

      <defs>

        <linearGradient id="sqDetailMammalCoat" x1="69" y1="55" x2="235" y2="228" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#D7C4A8" />
          <stop offset="100%" stop-color="#A89378" />
        </linearGradient>

      </defs>


      <ellipse
        cx="140"
        cy="263"
        rx="78"
        ry="10"
        fill="#927D65"
        opacity=".14"
      />


      <path
        d="M69 154
           C57 112 76 73 104 72
           L120 35
           L144 66
           Q187 58 205 95
           L230 64
           L231 117
           C260 163 221 220 174 228
           L100 224
           C67 216 48 182 69 154Z"
        fill="url(#sqDetailMammalCoat)"
        stroke="#A28D72"
        stroke-width="2.5"
        class="sq-float-gentle"
      />


      <path
        d="M86 91 L113 51 L125 105Z"
        fill="#B38D80"
      />


      <path
        d="M181 87 L215 58 L214 111Z"
        fill="#B38D80"
      />


      <circle cx="117" cy="134" r="5" fill="#514B42"/>

      <circle cx="184" cy="132" r="5" fill="#514B42"/>


      <path
        d="M144 160 Q155 174 167 160"
        stroke="#7F665D"
        stroke-width="3"
        fill="none"
      />


      <path
        d="M103 184 Q144 167 185 184"
        stroke="#F1E7D5"
        stroke-width="4"
        fill="none"
        opacity=".8"
      />

    </svg>

  `;

}


function renderBacteriaArtwork() {

  return `

    <svg viewBox="0 0 280 300"

      class="sq-organism-detail-artwork sq-3d-depth-2"

      xmlns="http://www.w3.org/2000/svg"

      aria-hidden="true"

    >

      <defs>

        <linearGradient id="sqDetailBacteriaCapsule" x1="-93" y1="-48" x2="93" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#BEE0D3" />
          <stop offset="100%" stop-color="#8BB5A7" />
        </linearGradient>

      </defs>


      <g transform="translate(140 150) rotate(-25)" class="sq-float-gentle">

        <rect
          x="-93"
          y="-48"
          width="186"
          height="96"
          rx="48"
          fill="url(#sqDetailBacteriaCapsule)"
          stroke="#658F83"
          stroke-width="3"
        />


        <path
          d="M-48 -22 Q-17 13 9 -16 T52 17"
          stroke="#648C7E"
          stroke-width="4"
          fill="none"
          stroke-linecap="round"
        />


        <g fill="#6D9D8D" class="sq-star-sparkle">

          <circle cx="-59" cy="0" r="7"/>

          <circle cx="0" cy="-30" r="6"/>

          <circle cx="52" cy="23" r="7"/>

          <circle cx="-7" cy="27" r="6"/>

        </g>


        <g stroke="#7BA697" stroke-width="3" fill="none" class="sq-anim-breathe">

          <path d="M-73 -38 L-100 -67"/>

          <path d="M-35 -47 L-34 -75"/>

          <path d="M35 -44 L57 -73"/>

          <path d="M78 -20 L109 -31"/>

          <path d="M77 34 L105 59"/>

          <path d="M-67 34 L-87 65"/>

        </g>

      </g>

    </svg>

  `;

}


function renderFernArtwork() {

  return `

    <svg viewBox="0 0 280 300"

      class="sq-organism-detail-artwork sq-3d-depth-2"

      xmlns="http://www.w3.org/2000/svg"

      aria-hidden="true"

    >

      <defs>

        <linearGradient id="sqDetailFernFrond" x1="66" y1="32" x2="214" y2="235" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#A6C196" />
          <stop offset="100%" stop-color="#76946B" />
        </linearGradient>

      </defs>


      <path
        d="M140 255 Q139 145 144 30"
        stroke="#668669"
        stroke-width="4"
        fill="none"
      />


      <g fill="url(#sqDetailFernFrond)" class="sq-float-gentle">

        <path d="M140 220 Q88 188 66 199 Q88 230 140 235Z"/>

        <path d="M140 220 Q190 188 214 199 Q191 230 140 235Z"/>

        <path d="M140 180 Q91 149 69 160 Q93 190 140 195Z"/>

        <path d="M140 180 Q189 149 211 160 Q187 190 140 195Z"/>

        <path d="M141 140 Q103 109 86 119 Q105 151 141 155Z"/>

        <path d="M141 140 Q179 109 196 119 Q177 151 141 155Z"/>

        <path d="M142 98 Q110 67 99 79 Q114 108 142 112Z"/>

        <path d="M142 98 Q174 67 185 79 Q170 108 142 112Z"/>

        <path d="M143 60 Q119 32 114 41 Q126 63 143 69Z"/>

      </g>


      <path
        d="M140 255 L108 281 M140 255 L171 281"
        stroke="#927B5F"
        stroke-width="3"
        fill="none"
      />

    </svg>

  `;

}


/* =========================================================
05. ARTWORK RENDERER
========================================================= */

function renderOrganismArtwork(visual) {

  const artwork = {

    plant: renderPlantArtwork(),

    butterfly: renderButterflyArtwork(),

    mushroom: renderMushroomArtwork(),

    fish: renderFishArtwork(),

    bird: renderBirdArtwork(),

    mammal: renderMammalArtwork(),

    bacteria: renderBacteriaArtwork(),

    fern: renderFernArtwork(),

  };


  return artwork[visual] ?? renderPlantArtwork();

}


/* =========================================================
06. TAXONOMY INFORMATION
========================================================= */

function formatTaxonomyKey(key) {

  return TAXONOMY_LABELS[key] ??

    key.charAt(0).toUpperCase() + key.slice(1);

}


function getTaxonomyEntries(organism) {

  const entries = [];


  const taxonomy =

    organism.taxonomy ??

    organism.classification;


  /* --------------------------------------------
     TAXONOMY OBJECT
  -------------------------------------------- */

  if (
    taxonomy &&
    typeof taxonomy === 'object' &&
    !Array.isArray(taxonomy)
  ) {

    Object.entries(taxonomy).forEach(([key, value]) => {

      if (
        value !== null &&
        value !== undefined &&
        String(value).trim() !== ''
      ) {

        entries.push({

          label: formatTaxonomyKey(key),

          value: String(value),

        });

      }

    });

  }


  /* --------------------------------------------
     DIRECT TAXONOMY FIELDS
  -------------------------------------------- */

  const directFields = [

    'domain',

    'kingdom',

    'phylum',

    'division',

    'class',

    'order',

    'family',

    'genus',

    'species',

  ];


  directFields.forEach((key) => {

    const value = organism[key];


    if (
      value === null ||
      value === undefined ||
      String(value).trim() === ''
    ) {

      return;

    }


    const duplicate = entries.some((entry) => {

      return (

        entry.label.toLowerCase() ===

        formatTaxonomyKey(key).toLowerCase()

      );

    });


    if (!duplicate) {

      entries.push({

        label: formatTaxonomyKey(key),

        value: String(value),

      });

    }

  });


  return entries;

}


/* =========================================================
07. TAXONOMY RENDERER
========================================================= */

function renderTaxonomy(organism) {

  const entries = getTaxonomyEntries(organism);


  if (entries.length === 0) {

    return `

      <div class="sq-organism-detail-empty-note">

        Informasi klasifikasi taksonomi belum tersedia.

      </div>

    `;

  }


  return `

    <div class="sq-organism-taxonomy-grid sq-stagger">

      ${entries.map((entry) => `

        <div class="sq-organism-taxonomy-item sq-surface-3d sq-interactive">

          <span>

            ${escapeHTML(entry.label)}

          </span>


          <strong>

            ${escapeHTML(entry.value)}

          </strong>

        </div>

      `).join('')}

    </div>

  `;

}


/* =========================================================
08. CHARACTERISTICS RENDERER
========================================================= */

function renderCharacteristics(organism) {

  const characteristics = getOrganismCharacteristics(
    organism
  );


  if (characteristics.length === 0) {

    return `

      <p class="sq-organism-detail-empty-note">

        Karakteristik organisme belum dicantumkan.

      </p>

    `;

  }


  return `

    <ul class="sq-organism-characteristics-list sq-stagger">

      ${characteristics.map((characteristic) => `

        <li class="sq-surface-3d sq-interactive">

          <span class="sq-star-sparkle" aria-hidden="true">✦</span>

          ${escapeHTML(characteristic)}

        </li>

      `).join('')}

    </ul>

  `;

}


/* =========================================================
09. EXTRA INFORMATION RENDERER
========================================================= */

function renderAdditionalInformation(organism) {

  const fields = [

    {

      key: 'reproduction',

      label: 'Perkembangbiakan',

    },

    {

      key: 'nutrition',

      label: 'Cara Memperoleh Nutrisi',

    },

    {

      key: 'ecologicalRole',

      label: 'Peran dalam Ekosistem',

    },

  ];


  const information = fields.filter((field) => {

    const value = organism[field.key];


    return (

      value !== null &&

      value !== undefined &&

      String(value).trim() !== ''

    );

  });


  if (information.length === 0) {

    return '';

  }


  return `

    <div class="sq-organism-additional-info sq-stagger">

      ${information.map((field) => `

        <div class="sq-organism-additional-item sq-surface-3d sq-interactive">

          <span>

            ${escapeHTML(field.label)}

          </span>


          <p>

            ${escapeHTML(organism[field.key])}

          </p>

        </div>

      `).join('')}

    </div>

  `;

}


/* =========================================================
10. EMPTY STATE
========================================================= */

function renderEmptyDetails() {

  return `

    <div class="sq-organism-detail-empty sq-surface-3d">

      <span class="sq-star-sparkle" aria-hidden="true">✧</span>


      <h3>Belum ada spesimen yang dipilih.</h3>


      <p>

        Pilih salah satu organisme dari koleksi

        untuk melihat informasi lengkapnya.

      </p>

    </div>

  `;

}


/* =========================================================
11. ORGANISM DETAIL RENDERER
========================================================= */

function renderOrganismDetails(

  organism,

  specimenIndex = 0

) {

  if (!organism) {

    return renderEmptyDetails();

  }


  const visual = normalizeVisual(
    organism.visual
  );


  const theme = VISUAL_THEMES[visual];


  const name = escapeHTML(organism.name);

  const scientificName = escapeHTML(
    organism.scientificName ?? ''
  );

  const category = escapeHTML(

    organism.category ??

    organism.group ??

    'Organisme'

  );


  const kingdom = escapeHTML(

    organism.kingdom ??

    'Belum dicantumkan'

  );


  const habitat = escapeHTML(

    organism.habitat ??

    'Belum dicantumkan'

  );


  const description = escapeHTML(

    organism.description ??

    'Informasi deskripsi organisme belum tersedia.'

  );


  return `

    <article class="sq-organism-detail-panel sq-3d-scene sq-stage-transition museum-placard placard--panel">


      <!-- SPECIMEN VISUAL -->

      <div

        class="sq-organism-detail-visual sq-3d-card sq-surface-3d"

        style="--organism-detail-background: ${theme.background}; --organism-detail-accent: ${theme.accent}"

      >


        <div class="sq-organism-detail-visual-header sq-3d-depth-1">

          <span>

            ${escapeHTML(theme.label)}

          </span>


          <strong class="sq-glow-beacon">

            NO. ${String(specimenIndex + 1).padStart(3, '0')}

          </strong>

        </div>


        <div class="sq-organism-detail-art-frame sq-3d-depth-2">

          ${renderOrganismArtwork(visual)}

        </div>


        <div class="sq-organism-detail-visual-footer sq-3d-depth-1">

          <span>

            SCIQUEST 7 · ORGANISM ARCHIVE

          </span>


          <span class="sq-float-gentle" aria-hidden="true">

            ${theme.symbol}

          </span>

        </div>


      </div>


      <!-- SPECIMEN INFORMATION -->

      <div class="sq-organism-detail-content">
        <header class="museum-placard-header">
          <span class="museum-placard-catalog">CAT. NO. ${String(specimenIndex + 1).padStart(3, '0')}</span>
          <span class="museum-placard-category">${category}</span>
        </header>

        <div class="sq-organism-detail-heading">


          <span class="sq-organism-detail-category">

            ${category}

          </span>


          <h3 data-sq-organism-detail-name>

            ${name}

          </h3>


          ${scientificName ? `

            <p class="sq-organism-detail-scientific">

              <em>${scientificName}</em>

            </p>

          ` : ''}


          <p class="sq-organism-detail-description">

            ${description}

          </p>


        </div>


        <!-- BASIC INFORMATION -->

        <div class="sq-organism-detail-meta">


          <div class="sq-organism-meta-item sq-surface-3d sq-interactive">

            <span>Kingdom</span>

            <strong>${kingdom}</strong>

          </div>


          <div class="sq-organism-meta-item sq-surface-3d sq-interactive">

            <span>Habitat</span>

            <strong>${habitat}</strong>

          </div>


        </div>


        <!-- CHARACTERISTICS -->

        <section class="sq-organism-detail-section-inner">


          <div class="sq-organism-detail-section-heading">

            <span class="sq-organism-detail-section-number">

              01

            </span>


            <h4>Karakteristik Organisme</h4>

          </div>


          ${renderCharacteristics(organism)}


        </section>


        <!-- TAXONOMY -->

        <section class="sq-organism-detail-section-inner">


          <div class="sq-organism-detail-section-heading">

            <span class="sq-organism-detail-section-number">

              02

            </span>


            <h4>Klasifikasi Taksonomi</h4>

          </div>


          ${renderTaxonomy(organism)}


        </section>


        <!-- ADDITIONAL INFORMATION -->

        ${renderAdditionalInformation(organism)}


        <!-- SPECIMEN FOOTER -->

        <div class="sq-organism-detail-footer">


          <span>

            CATATAN SPESIMEN

          </span>


          <strong>

            ${name}

          </strong>


        </div>


      </div>


    </article>

  `;

}


/* =========================================================
12. DETAIL CONTROLLER
========================================================= */

/**
 * Membuat panel detail organisme.
 *
 * @param {Object} options
 * @param {Array} options.organisms
 *
 * @returns {Object}
 */

export function createOrganismDetail({

  organisms = [],

} = {}) {


  /* ================================================
     VALIDATE DATA
  ================================================ */

  let organismCollection = normalizeOrganisms(
    organisms
  );


  /* ================================================
     INTERNAL STATE
  ================================================ */

  let selectedId = organismCollection[0]

    ? String(organismCollection[0].id)

    : null;


  let mountedContainer = null;
  let mountedDialog = null;
  let dialogClickHandler = null;


  /* ================================================
     GET ORGANISM INDEX
  ================================================ */

  function getOrganismIndex(organismId) {

    return organismCollection.findIndex(

      (organism) =>

        String(organism.id) === String(organismId)

    );

  }


  /* ================================================
     GET ORGANISM BY ID
  ================================================ */

  function getOrganismById(organismId) {

    return organismCollection.find(

      (organism) =>

        String(organism.id) === String(organismId)

    ) ?? null;

  }


  /* ================================================
     GET SELECTED ORGANISM
  ================================================ */

  function getSelectedOrganism() {

    if (!selectedId) {

      return null;

    }


    const organism = getOrganismById(selectedId);


    return organism
      ? { ...organism }
      : null;

  }


  /* ================================================
     UPDATE DETAIL DOM
  ================================================ */

  function updateDetails() {

    if (!mountedContainer) {

      return;

    }


    const organism = selectedId

      ? getOrganismById(selectedId)

      : null;


    const organismIndex = selectedId

      ? getOrganismIndex(selectedId)

      : 0;


    mountedContainer.innerHTML =

      renderOrganismDetails(

        organism,

        organismIndex

      );

  }


  function openDialog() {
    if (!mountedDialog || mountedDialog.open) return;
    if (typeof mountedDialog.showModal === 'function') {
      mountedDialog.showModal();
    } else {
      mountedDialog.setAttribute('open', '');
    }
    mountedDialog.querySelector('[data-sq-organism-dialog-close]')?.focus({ preventScroll: true });
  }

  function closeDialog() {
    if (!mountedDialog) return;
    if (mountedDialog.open && typeof mountedDialog.close === 'function') {
      mountedDialog.close();
    } else {
      mountedDialog.removeAttribute('open');
    }
  }


  /* ================================================
     SELECT ORGANISM
  ================================================ */

  function selectOrganism(organismId) {

    const organism = getOrganismById(organismId);


    if (!organism) {

      return false;

    }


    selectedId = String(organism.id);


    updateDetails();


    return true;

  }


  /* ================================================
     SET ORGANISM COLLECTION
  ================================================ */

  function setOrganisms(nextOrganisms) {

    organismCollection = normalizeOrganisms(
      nextOrganisms
    );


    const selectedStillExists =

      selectedId !== null &&

      Boolean(getOrganismById(selectedId));


    if (!selectedStillExists) {

      selectedId = organismCollection[0]

        ? String(organismCollection[0].id)

        : null;

    }


    updateDetails();


    return organismCollection.length;

  }


  /* ================================================
     GET ALL ORGANISMS
  ================================================ */

  function getOrganisms() {

    return organismCollection.map(

      (organism) => ({ ...organism })

    );

  }


  /* ================================================
     GET SELECTED ID
  ================================================ */

  function getSelectedId() {

    return selectedId;

  }


  /* =================================================
     INITIAL HTML
  ================================================= */

  const initialOrganism = selectedId

    ? getOrganismById(selectedId)

    : null;


  const html = `
    <dialog
      class="sq-organism-detail-dialog"
      data-sq-organism-dialog
      aria-labelledby="sq-organism-dialog-title"
    >
      <div class="sq-organism-detail-dialog-shell">
        <header class="sq-organism-detail-dialog-header">
          <div>
            <span>CATATAN SPESIMEN · SCIQUEST 7</span>
            <h2 id="sq-organism-dialog-title">Lihat lebih dekat</h2>
          </div>
          <button
            type="button"
            class="sq-organism-detail-dialog-close"
            data-sq-organism-dialog-close
            aria-label="Tutup detail spesimen"
          >×</button>
        </header>
        <div class="sq-organism-detail-dialog-body">
          <div
            class="sq-organism-detail-container"
            data-sq-organism-detail
          >
            ${renderOrganismDetails(initialOrganism, 0)}
          </div>
        </div>
      </div>
    </dialog>
  `;


  /* =================================================
13. MOUNT AND CLEANUP
  ================================================= */

  function mount({ container } = {}) {

    if (!container) {

      return;

    }


    mountedContainer = container;
    mountedDialog = container.closest('[data-sq-organism-dialog]') || null;

    updateDetails();

    dialogClickHandler = (event) => {
      if (
        event.target.closest?.('[data-sq-organism-dialog-close]') ||
        event.target === mountedDialog
      ) {
        closeDialog();
      }
    };
    mountedDialog?.addEventListener('click', dialogClickHandler);

    return () => {
      mountedDialog?.removeEventListener('click', dialogClickHandler);
      mountedContainer = null;
      mountedDialog = null;
      dialogClickHandler = null;
    };

  }


  /* =================================================
14. PUBLIC API
  ================================================= */

  return {

    html,

    mount,

    selectOrganism,

    setOrganisms,

    open: openDialog,

    close: closeDialog,

    getSelectedOrganism,

    getSelectedId,

    getOrganisms,

  };

}


/* =========================================================
   END OF DETAIL ORGANISME
========================================================= */