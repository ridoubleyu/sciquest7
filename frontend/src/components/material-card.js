/* =========================================================
   SCIQUEST 7
   MATERIAL CARD COMPONENT

1. Material Theme Configuration
2. HTML Escaping & Validation
3. Zat Illustration
4. Klasifikasi Illustration
5. Ekologi Illustration
6. Material Artwork Renderer
7. Material Card Renderer

   Designed for:
- Homepage material selection
- Material exploration
- SPA navigation
========================================================= */


/* =========================================================
1. MATERIAL THEME CONFIGURATION
========================================================= */

const MATERIAL_THEMES = Object.freeze({

  zat: {
    className: 'sq-material-card--zat',
    label: 'FISIKA DASAR',
  },

  klasifikasi: {
    className: 'sq-material-card--klasifikasi',
    label: 'KEANEKARAGAMAN HAYATI',
  },

  ekologi: {
    className: 'sq-material-card--ekologi',
    label: 'LINGKUNGAN DAN EKOSISTEM',
  },

});


/* =========================================================
02. HTML ESCAPING & VALIDATION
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


function validateMaterial(material) {

  if (!material || typeof material !== 'object') {
    throw new TypeError(
      'SciQuest 7: Data materi tidak valid.'
    );
  }


  const requiredFields = [
    'id',
    'title',
    'description',
    'path',
    'theme',
    'visual',
  ];


  for (const field of requiredFields) {

    if (
      typeof material[field] !== 'string' ||
      !material[field].trim()
    ) {

      throw new Error(
        `SciQuest 7: Field "${field}" wajib tersedia pada material card.`
      );

    }

  }


  if (!MATERIAL_THEMES[material.theme]) {

    throw new Error(
      `SciQuest 7: Tema materi "${material.theme}" tidak dikenali.`
    );

  }


  if (
    !material.path.startsWith('/') ||
    material.path.startsWith('//')
  ) {

    throw new Error(
      'SciQuest 7: URL materi harus berupa internal path.'
    );

  }


  const validVisuals = [
    'molecule',
    'organism',
    'ecosystem',
  ];


  if (!validVisuals.includes(material.visual)) {

    throw new Error(
      `SciQuest 7: Ilustrasi "${material.visual}" tidak tersedia.`
    );

  }


  return true;

}


/* =========================================================
03. MATERIAL 1
   ZAT DAN PERUBAHANNYA

   Visual:
- Glass molecular spheres
- Ice crystals
- Water droplets
- Molecular orbital
========================================================= */

function renderZatArtwork() {

  return `

    <svg
      class="sq-material-art sq-material-art--zat sq-molecule"
      viewBox="0 0 360 230"
      width="360"
      height="230"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >

      <defs>

        <radialGradient
          id="sqZatSphere"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(138 95) rotate(50) scale(110)"
        >

          <stop stop-color="#FFFFFF"/>

          <stop offset=".42" stop-color="#CFC3FF"/>

          <stop offset=".78" stop-color="#9D9BDF"/>

          <stop offset="1" stop-color="#7894CF"/>

        </radialGradient>


        <linearGradient
          id="sqZatCrystal"
          x1="220"
          y1="45"
          x2="310"
          y2="150"
          gradientUnits="userSpaceOnUse"
        >

          <stop stop-color="#FFFFFF"/>

          <stop offset=".48" stop-color="#BFE9F3"/>

          <stop offset="1" stop-color="#7EAEDC"/>

        </linearGradient>


        <linearGradient
          id="sqZatBond"
          x1="70"
          y1="50"
          x2="290"
          y2="190"
          gradientUnits="userSpaceOnUse"
        >

          <stop stop-color="#B9A9EB"/>

          <stop offset="1" stop-color="#84CFDE"/>

        </linearGradient>


        <filter
          id="sqZatGlow"
          x="20"
          y="10"
          width="320"
          height="215"
          filterUnits="userSpaceOnUse"
        >

          <feGaussianBlur stdDeviation="8"/>

        </filter>

      </defs>


      <!-- Ambient Light -->

      <circle
        class="sq-anim-breathe"
        cx="180"
        cy="116"
        r="95"
        fill="#B5A5ED"
        fill-opacity=".13"
        filter="url(#sqZatGlow)"
      />


      <!-- Orbital Rings -->

      <ellipse
        class="sq-rotate-slow"
        cx="180"
        cy="113"
        rx="140"
        ry="54"
        stroke="#9286D6"
        stroke-opacity=".33"
        stroke-width="1.2"
        transform="rotate(-25 180 113)"
      />

      <ellipse
        class="sq-rotate-counter"
        cx="180"
        cy="113"
        rx="125"
        ry="43"
        stroke="#80C5D9"
        stroke-opacity=".42"
        stroke-width="1"
        transform="rotate(42 180 113)"
      />


      <!-- Molecular Bonds -->

      <path
        d="M105 85L178 122L263 78"
        stroke="url(#sqZatBond)"
        stroke-width="11"
        stroke-linecap="round"
        opacity=".55"
      />

      <path
        d="M178 122L230 182"
        stroke="#8DBDDC"
        stroke-width="9"
        stroke-linecap="round"
        opacity=".5"
      />


      <!-- Main Molecular Sphere -->

      <circle
        class="sq-water-object"
        cx="178"
        cy="122"
        r="48"
        fill="url(#sqZatSphere)"
      />

      <ellipse
        cx="162"
        cy="105"
        rx="16"
        ry="10"
        fill="#FFFFFF"
        fill-opacity=".55"
        transform="rotate(-32 162 105)"
      />


      <!-- Water Sphere -->

      <circle
        class="sq-water-droplet"
        cx="105"
        cy="85"
        r="27"
        fill="#A6DCEF"
      />

      <circle
        cx="97"
        cy="77"
        r="9"
        fill="#FFFFFF"
        fill-opacity=".58"
      />


      <!-- Secondary Sphere -->

      <circle
        class="sq-water-droplet sq-float-delay-1"
        cx="263"
        cy="78"
        r="29"
        fill="#B9B2ED"
      />

      <circle
        cx="254"
        cy="68"
        r="9"
        fill="#FFFFFF"
        fill-opacity=".58"
      />


      <!-- Ice Crystal -->

      <path
        class="sq-ice-object"
        d="
          M284 132
          L302 148
          L291 175
          L270 181
          L252 162
          L260 139
          Z
        "
        fill="url(#sqZatCrystal)"
        fill-opacity=".83"
        stroke="#80BDD9"
        stroke-width="1.3"
      />

      <path
        d="M284 132L277 158L270 181"
        stroke="#FFFFFF"
        stroke-opacity=".75"
        stroke-width="1.5"
      />

      <path
        d="M260 139L277 158L302 148"
        stroke="#FFFFFF"
        stroke-opacity=".75"
        stroke-width="1.5"
      />


      <!-- Small Particles -->

      <circle class="sq-floating-particle" cx="62" cy="54" r="4" fill="#AFA2E6"/>

      <circle class="sq-floating-particle sq-float-delay-1" cx="320" cy="91" r="4" fill="#89CDE1"/>

      <circle class="sq-floating-particle sq-float-delay-2" cx="92" cy="191" r="3" fill="#AFA2E6"/>

      <circle class="sq-floating-particle sq-float-delay-3" cx="229" cy="36" r="4" fill="#9BCFDF"/>

      <circle class="sq-floating-particle sq-float-delay-1" cx="325" cy="192" r="3" fill="#B2A6E1"/>

      <circle class="sq-floating-particle sq-float-delay-2" cx="166" cy="202" r="3" fill="#96CDE0"/>


      <!-- Decorative Sparkles -->

      <path
        class="sq-star-sparkle"
        d="M57 128V142M50 135H64"
        stroke="#9B91D5"
        stroke-width="1.8"
        stroke-linecap="round"
      />

      <path
        class="sq-star-sparkle sq-float-delay-2"
        d="M314 32V44M308 38H320"
        stroke="#80BDD9"
        stroke-width="1.6"
        stroke-linecap="round"
      />

    </svg>

  `;

}


/* =========================================================
04. MATERIAL 2
   KLASIFIKASI MAKHLUK HIDUP

   Visual:
- Botanical specimen
- Leaves
- Butterfly
- Natural atlas composition
========================================================= */

function renderOrganismArtwork() {

  return `

    <svg
      class="sq-material-art sq-material-art--organism sq-organism-floating"
      viewBox="0 0 360 230"
      width="360"
      height="230"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >

      <defs>

        <linearGradient
          id="sqLeafGradient"
          x1="110"
          y1="45"
          x2="240"
          y2="190"
          gradientUnits="userSpaceOnUse"
        >

          <stop stop-color="#A9B991"/>

          <stop offset=".55" stop-color="#758D6A"/>

          <stop offset="1" stop-color="#4D6D55"/>

        </linearGradient>


        <linearGradient
          id="sqButterflyGradient"
          x1="228"
          y1="40"
          x2="305"
          y2="118"
          gradientUnits="userSpaceOnUse"
        >

          <stop stop-color="#E5C79B"/>

          <stop offset=".55" stop-color="#BF9870"/>

          <stop offset="1" stop-color="#8D7359"/>

        </linearGradient>

      </defs>


      <!-- Botanical Atlas Circle -->

      <circle
        cx="180"
        cy="115"
        r="100"
        fill="#DCE2CF"
        fill-opacity=".42"
      />

      <circle
        class="sq-rotate-slow"
        cx="180"
        cy="115"
        r="87"
        stroke="#879477"
        stroke-opacity=".36"
        stroke-dasharray="2 6"
      />


      <!-- Main Plant Stem -->

      <path
        d="M174 210C167 161 159 113 177 46"
        stroke="#728566"
        stroke-width="4"
        stroke-linecap="round"
      />


      <!-- Left Leaf -->

      <path
        class="sq-leaf"
        d="
          M171 143
          C121 146 91 117 83 82
          C127 79 162 98 171 143Z
        "
        fill="url(#sqLeafGradient)"
      />

      <path
        d="M95 88C123 107 146 125 171 143"
        stroke="#E7E7CC"
        stroke-opacity=".75"
        stroke-width="1.5"
      />


      <!-- Upper Left Leaf -->

      <path
        class="sq-leaf sq-float-delay-1"
        d="
          M176 105
          C143 72 149 37 174 21
          C203 52 200 81 176 105Z
        "
        fill="#A6B58C"
      />

      <path
        d="M174 34L176 105"
        stroke="#F4F0DF"
        stroke-opacity=".7"
        stroke-width="1.4"
      />


      <!-- Right Leaf -->

      <path
        class="sq-leaf sq-float-delay-2"
        d="
          M177 164
          C198 117 234 108 268 125
          C250 166 216 184 177 164Z
        "
        fill="#879B75"
      />

      <path
        d="M260 131L177 164"
        stroke="#EEEBD9"
        stroke-opacity=".7"
        stroke-width="1.4"
      />


      <!-- Botanical Bud -->

      <path
        class="sq-float-gentle"
        d="
          M170 47
          C156 27 165 9 180 12
          C195 15 197 34 180 47Z
        "
        fill="#D9B89B"
      />


      <!-- Butterfly Left Wing -->

      <path
        class="sq-butterfly"
        d="
          M244 67
          C221 39 214 17 232 22
          C253 28 257 48 253 66
          C240 44 232 47 229 62
          C227 77 241 81 253 74
          Z
        "
        fill="url(#sqButterflyGradient)"
      />


      <!-- Butterfly Right Wing -->

      <path
        class="sq-butterfly"
        d="
          M256 67
          C276 37 296 30 296 48
          C295 65 276 79 256 75
          C273 84 284 93 274 104
          C261 113 253 87 253 73
          Z
        "
        fill="#C8A17C"
      />


      <!-- Butterfly Body -->

      <path
        d="M253 62C255 75 256 86 253 96"
        stroke="#5B5848"
        stroke-width="3"
        stroke-linecap="round"
      />

      <path
        d="M253 63C247 54 245 50 242 48"
        stroke="#5B5848"
        stroke-width="1.3"
        stroke-linecap="round"
      />

      <path
        d="M255 63C260 53 266 51 270 50"
        stroke="#5B5848"
        stroke-width="1.3"
        stroke-linecap="round"
      />


      <!-- Tiny Flower -->

      <circle cx="78" cy="174" r="7" fill="#D8AF83"/>

      <circle cx="68" cy="174" r="5" fill="#E8CC9D"/>

      <circle cx="88" cy="174" r="5" fill="#E8CC9D"/>

      <circle cx="78" cy="164" r="5" fill="#E8CC9D"/>

      <circle cx="78" cy="184" r="5" fill="#E8CC9D"/>

      <circle cx="78" cy="174" r="3" fill="#90714E"/>


      <!-- Floating Botanical Particles -->

      <circle class="sq-pollen" cx="60" cy="47" r="3" fill="#B4A37C"/>

      <circle class="sq-pollen sq-float-delay-1" cx="307" cy="143" r="4" fill="#A2AD83"/>

      <circle class="sq-pollen sq-float-delay-2" cx="118" cy="24" r="3" fill="#B99A75"/>

      <circle class="sq-pollen sq-float-delay-3" cx="301" cy="202" r="3" fill="#849879"/>


      <!-- Decorative Atlas Markers -->

      <circle
        cx="315"
        cy="61"
        r="10"
        stroke="#A28F6A"
        stroke-opacity=".55"
      />

      <path
        d="M315 56V66M310 61H320"
        stroke="#A28F6A"
        stroke-width="1.2"
        stroke-linecap="round"
      />

      <path
        d="M47 119L54 112L61 119"
        stroke="#82916D"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />

    </svg>

  `;

}


/* =========================================================
05. MATERIAL 3
   EKOLOGI DAN KEANEKARAGAMAN HAYATI

   Visual:
- Layered ecosystem
- Mountains
- Forest
- River
- Sunlight and clouds
========================================================= */

function renderEcosystemArtwork() {

  return `

    <svg
      class="sq-material-art sq-material-art--ecosystem sq-canopy-motion"
      viewBox="0 0 360 230"
      width="360"
      height="230"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >

      <defs>

        <linearGradient
          id="sqEcoSky"
          x1="180"
          y1="10"
          x2="180"
          y2="190"
          gradientUnits="userSpaceOnUse"
        >

          <stop stop-color="#C4E0EA"/>

          <stop offset="1" stop-color="#F0F3E5"/>

        </linearGradient>


        <linearGradient
          id="sqEcoMountain"
          x1="140"
          y1="35"
          x2="220"
          y2="165"
          gradientUnits="userSpaceOnUse"
        >

          <stop stop-color="#C4D5C6"/>

          <stop offset="1" stop-color="#91AF9A"/>

        </linearGradient>


        <linearGradient
          id="sqEcoWater"
          x1="180"
          y1="135"
          x2="180"
          y2="225"
          gradientUnits="userSpaceOnUse"
        >

          <stop stop-color="#8CC5CF"/>

          <stop offset="1" stop-color="#4E9DA5"/>

        </linearGradient>

      </defs>


      <!-- Sky Background -->

      <rect
        x="20"
        y="16"
        width="320"
        height="194"
        rx="78"
        fill="url(#sqEcoSky)"
      />


      <!-- Sun -->

      <circle
        class="sq-sun sq-anim-breathe"
        cx="273"
        cy="65"
        r="29"
        fill="#F1D9A1"
        fill-opacity=".95"
      />

      <circle
        cx="273"
        cy="65"
        r="39"
        fill="#F3DDAE"
        fill-opacity=".15"
      />


      <!-- Clouds -->

      <path
        class="sq-cloud"
        d="
          M70 68
          C70 59 78 54 87 57
          C91 43 110 40 120 53
          C133 52 142 59 142 68
          Z
        "
        fill="#FFFFFF"
        fill-opacity=".78"
      />

      <path
        class="sq-cloud sq-float-delay-2"
        d="
          M205 49
          C205 43 212 39 218 42
          C223 32 237 31 243 42
          C252 42 258 46 258 51
          Z
        "
        fill="#FFFFFF"
        fill-opacity=".7"
      />


      <!-- Distant Mountain -->

      <path
        d="
          M31 140
          L105 58
          L159 121
          L211 67
          L328 154
          L328 199
          L31 199
          Z
        "
        fill="url(#sqEcoMountain)"
      />


      <!-- Mountain Snow -->

      <path
        d="M105 58L122 91L108 86L96 96Z"
        fill="#FFFFFF"
        fill-opacity=".72"
      />

      <path
        d="M211 67L229 96L212 88L199 101Z"
        fill="#FFFFFF"
        fill-opacity=".65"
      />


      <!-- Forest Layer -->

      <path
        d="
          M22 139
          C70 118 94 134 130 125
          C165 114 185 137 222 130
          C266 118 304 132 338 141
          L338 204
          L22 204
          Z
        "
        fill="#83A58B"
      />


      <!-- Tree Left -->

      <rect
        x="62"
        y="134"
        width="7"
        height="41"
        rx="3"
        fill="#8D7559"
      />

      <path
        class="sq-grass"
        d="
          M65 94
          L41 143
          H56
          L33 155
          H97
          L75 143
          H90
          Z
        "
        fill="#557C62"
      />


      <!-- Tree Right -->

      <rect
        x="286"
        y="139"
        width="7"
        height="35"
        rx="3"
        fill="#8D7559"
      />

      <path
        class="sq-grass sq-float-delay-1"
        d="
          M289 103
          L264 145
          H279
          L256 159
          H322
          L299 145
          H314
          Z
        "
        fill="#4F765F"
      />


      <!-- Foreground Land -->

      <path
        d="
          M22 165
          C82 150 127 170 176 158
          C231 146 286 166 338 153
          L338 198
          Q338 210 326 210
          H34
          Q22 210 22 198
          Z
        "
        fill="#789E80"
      />


      <!-- River -->

      <path
        class="sq-water-flow"
        d="
          M143 210
          C157 194 169 186 178 171
          C187 159 190 153 192 150
          C208 159 216 179 208 192
          C203 202 193 207 188 210
          Z
        "
        fill="url(#sqEcoWater)"
      />


      <!-- River Highlights -->

      <path
        d="M171 199C184 187 187 178 195 171"
        stroke="#D7F2EC"
        stroke-opacity=".75"
        stroke-width="2"
        stroke-linecap="round"
      />

      <path
        d="M182 205C196 194 199 188 205 181"
        stroke="#D7F2EC"
        stroke-opacity=".58"
        stroke-width="1.5"
        stroke-linecap="round"
      />


      <!-- Small Vegetation -->

      <path
        class="sq-grass"
        d="M112 190L105 179L113 184L117 171L120 185L128 179L121 194Z"
        fill="#D1D7A0"
      />

      <path
        class="sq-grass sq-float-delay-2"
        d="M247 190L240 179L248 184L252 171L255 185L263 179L256 194Z"
        fill="#D1D7A0"
      />


      <!-- Birds -->

      <path
        class="sq-float-gentle"
        d="M144 70Q153 60 162 70Q171 60 180 70"
        stroke="#648D87"
        stroke-width="1.8"
        stroke-linecap="round"
        fill="none"
      />

      <path
        class="sq-float-gentle sq-float-delay-1"
        d="M195 91Q202 84 209 91Q216 84 223 91"
        stroke="#648D87"
        stroke-width="1.5"
        stroke-linecap="round"
        fill="none"
      />


      <!-- Natural Particles -->

      <circle class="sq-pollen" cx="43" cy="83" r="3" fill="#FFFFFF"/>

      <circle class="sq-pollen sq-float-delay-1" cx="301" cy="104" r="3" fill="#FFFFFF"/>

      <circle class="sq-pollen sq-float-delay-2" cx="225" cy="36" r="2.5" fill="#FFFFFF"/>

    </svg>

  `;

}


/* =========================================================
06. MATERIAL ARTWORK RENDERER
========================================================= */

/**
 * Memilih ilustrasi berdasarkan jenis materi.
 *
 * @param {string} visual
 * @returns {string}
 */

function renderMaterialArtwork(visual) {

  const artworkRenderers = {

    molecule: renderZatArtwork,

    organism: renderOrganismArtwork,

    ecosystem: renderEcosystemArtwork,

  };


  const renderer = artworkRenderers[visual];


  if (!renderer) {

    throw new Error(
      `SciQuest 7: Visual "${visual}" tidak tersedia.`
    );

  }


  return renderer();

}


/* =========================================================
07. MATERIAL CARD RENDERER
========================================================= */

/**
 * Membuat satu kartu materi SciQuest 7.
 *
 * @param {Object} material
 *
 * @returns {string}
 */

export function createMaterialCard(material) {

  validateMaterial(material);


  // Escape all dynamic text.
  const id = escapeHTML(material.id);

  const number = escapeHTML(material.number || '');

  const title = escapeHTML(material.title);

  const subtitle = escapeHTML(
    material.subtitle || ''
  );

  const description = escapeHTML(
    material.description
  );

  const path = escapeHTML(material.path);

  const category = escapeHTML(
    material.category ||
    MATERIAL_THEMES[material.theme].label
  );


  // Resolve card theme.
  const theme = MATERIAL_THEMES[material.theme];


  // Generate specific science illustration.
  const artwork = renderMaterialArtwork(
    material.visual
  );


  return `

    <a
      href="${path}"
      class="
        sq-material-card
        ${theme.className}
        sq-material-card--interactive
        sq-3d-card
        sq-interactive
        sq-interactive-ripple
      "
      data-sq-material-link="${path}"
      data-sq-material-id="${id}"
      aria-label="${title}. ${subtitle}. Jelajahi materi ini."
    >

      <!-- Material Preview -->

      <div class="sq-material-card-visual sq-card-visual-3d">


        <!-- Material Number -->

        <span
          class="sq-material-card-number sq-3d-depth-1"
          aria-hidden="true"
        >
          ${number}
        </span>


        <!-- Science Artwork -->

        <div class="sq-material-art-wrapper sq-3d-depth-2">

          ${artwork}

        </div>


        <!-- Decorative Background -->

        <span
          class="sq-material-art-decoration sq-anim-breathe"
          aria-hidden="true"
        ></span>


      </div>


      <!-- Material Information -->

      <div class="sq-material-card-body sq-3d-depth-1">


        <!-- Category -->

        <span class="sq-material-card-category">

          ${category}

        </span>


        <!-- Title -->

        <h3 class="sq-material-card-title">

          ${title}

        </h3>


        <!-- Subtitle -->

        <p class="sq-material-card-subtitle">

          ${subtitle}

        </p>


        <!-- Description -->

        <p class="sq-material-card-description">

          ${description}

        </p>


        <!-- Card Footer -->

        <div class="sq-material-card-footer">


          <span class="sq-material-card-action">

            Jelajahi materi

            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >

              <path
                d="M5 12H19M12 5L19 12L12 19"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              />

            </svg>

          </span>


          <span
            class="sq-material-card-arrow sq-float-gentle"
            aria-hidden="true"
          >

            ↗

          </span>


        </div>


      </div>

    </a>

  `;

}


/* =========================================================
08. MULTIPLE MATERIAL CARDS
========================================================= */

/**
 * Membuat sekumpulan kartu materi.
 *
 * @param {Array} materials
 * @returns {string}
 */

export function createMaterialCards(materials = []) {

  if (!Array.isArray(materials)) {

    throw new TypeError(
      'SciQuest 7: Daftar materi harus berupa array.'
    );

  }


  return materials
    .map((material) => createMaterialCard(material))
    .join('');

}


/* =========================================================
   END OF SCIQUEST 7 MATERIAL CARD COMPONENT
========================================================= */