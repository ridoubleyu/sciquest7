/* =========================================================
   SCIQUEST 7
   GLOBAL FOOTER COMPONENT

1. Footer Configuration
2. Brand Identity
3. Main Navigation
4. Material Navigation
5. Footer Information
6. Copyright
7. Footer Renderer

   Designed for:
- Homepage
- Learning Materials
- Quiz
- User Profile
========================================================= */


/* =========================================================
1. FOOTER CONFIGURATION
========================================================= */

const FOOTER_NAVIGATION = Object.freeze([

  {
    label: 'Beranda',
    path: '/',
  },

  {
    label: 'Materi',
    path: '/materi',
  },

  {
    label: 'Quiz',
    path: '/quiz',
  },

  {
    label: 'Profil',
    path: '/profil',
  },

]);


const FOOTER_MATERIALS = Object.freeze([

  {
    label: 'Zat dan Perubahannya',
    path: '/materi/zat-dan-perubahannya',
  },

  {
    label: 'Klasifikasi Makhluk Hidup',
    path: '/materi/klasifikasi-makhluk-hidup',
  },

  {
    label: 'Ekologi dan Keanekaragaman Hayati',
    path: '/materi/ekologi-dan-keanekaragaman-hayati',
  },

]);


/* =========================================================
02. BRAND IDENTITY
========================================================= */

function renderFooterBrand() {

  return `

    <div class="sq-footer-brand sq-3d-scene">

      <a
        href="/"
        class="sq-footer-brand-link sq-interactive"
        data-sq-footer-link="/"
        aria-label="SciQuest 7, kembali ke Beranda"
      >

        <span
          class="sq-footer-brand-symbol sq-float-gentle"
          aria-hidden="true"
        >

          <svg
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >

            <ellipse
              class="sq-rotate-slow"
              cx="24"
              cy="24"
              rx="19"
              ry="8"
              stroke="currentColor"
              stroke-width="1.6"
              transform="rotate(-45 24 24)"
            />

            <ellipse
              class="sq-rotate-counter"
              cx="24"
              cy="24"
              rx="19"
              ry="8"
              stroke="currentColor"
              stroke-width="1.6"
              transform="rotate(45 24 24)"
            />

            <circle
              class="sq-anim-breathe"
              cx="24"
              cy="24"
              r="3.5"
              fill="currentColor"
            />

            <circle
              class="sq-star-sparkle"
              cx="37"
              cy="11"
              r="2.8"
              fill="currentColor"
            />

          </svg>

        </span>


        <span class="sq-footer-brand-text sq-3d-depth-1">

          <span class="sq-footer-brand-name">
            SciQuest
          </span>

          <span class="sq-footer-brand-number">
            7
          </span>

        </span>

      </a>


      <p class="sq-footer-description">

        Ruang eksplorasi IPA untuk mengenal,
        memahami, dan menemukan berbagai fenomena
        menarik di sekitar kita.

      </p>


      <span class="sq-footer-identity">

        MEDIA PEMBELAJARAN IPA · KELAS VII

      </span>

    </div>

  `;

}


/* =========================================================
03. MAIN NAVIGATION
========================================================= */

function renderFooterNavigation() {

  const links = FOOTER_NAVIGATION.map((item) => {

    return `

      <li>

        <a
          href="${item.path}"
          data-sq-footer-link="${item.path}"
          class="sq-footer-link sq-interactive"
        >

          ${item.label}

        </a>

      </li>

    `;

  }).join('');


  return `

    <div class="sq-footer-column sq-animate-up">

      <h3 class="sq-footer-heading">
        Jelajahi
      </h3>

      <ul class="sq-footer-list sq-stagger">

        ${links}

      </ul>

    </div>

  `;

}


/* =========================================================
04. MATERIAL NAVIGATION
========================================================= */

function renderFooterMaterials() {

  const links = FOOTER_MATERIALS.map((item) => {

    return `

      <li>

        <a
          href="${item.path}"
          data-sq-footer-link="${item.path}"
          class="sq-footer-link sq-interactive"
        >

          ${item.label}

        </a>

      </li>

    `;

  }).join('');


  return `

    <div class="sq-footer-column sq-footer-material-column sq-animate-up">

      <h3 class="sq-footer-heading">
        Materi Pembelajaran
      </h3>

      <ul class="sq-footer-list sq-stagger">

        ${links}

      </ul>

    </div>

  `;

}


/* =========================================================
05. FOOTER INFORMATION
========================================================= */

function renderFooterInformation() {

  return `

    <div class="sq-footer-information sq-3d-card">

      <span class="sq-footer-information-symbol sq-star-sparkle"
        aria-hidden="true"
      >

        ✦

      </span>


      <p class="sq-footer-information-text">

        Setiap rasa ingin tahu adalah awal
        dari sebuah penemuan.

      </p>


      <span class="sq-footer-information-caption">

        TERUS AMATI · TERUS EKSPLORASI

      </span>

    </div>

  `;

}


/* =========================================================
06. FOOTER COPYRIGHT
========================================================= */

function renderFooterBottom(year) {

  return `

    <div class="sq-footer-bottom">

      <span class="sq-footer-copyright">

        © ${year} SciQuest 7.

        Hak cipta dilindungi.

      </span>


      <span class="sq-footer-bottom-note">

        Belajar IPA, temukan keajaibannya.

      </span>

    </div>

  `;

}


/* =========================================================
07. FOOTER RENDERER
========================================================= */

/**
 * Membuat footer utama SciQuest 7.
 *
 * @param {Object} options
 * @param {number} options.year - Tahun copyright.
 *
 * @returns {string} HTML footer.
 */

export function createFooter({
  year = new Date().getFullYear(),
} = {}) {

  const currentYear = Number.isInteger(year)
    ? year
    : new Date().getFullYear();


  return `

    <div
      class="sq-footer-inner sq-page-enter"
      id="sq-footer-inner"
      data-sq-footer
    >

      <!-- Footer Main Content -->

      <div class="sq-footer-main">


        <!-- Brand -->

        ${renderFooterBrand()}


        <!-- Main Navigation -->

        ${renderFooterNavigation()}


        <!-- Learning Materials -->

        ${renderFooterMaterials()}


        <!-- Editorial Quote -->

        ${renderFooterInformation()}


      </div>


      <!-- Footer Bottom -->

      ${renderFooterBottom(currentYear)}


    </div>

  `;

}


/* =========================================================
08. EXPORT FOOTER CONFIGURATION
========================================================= */

export function getFooterNavigation() {

  return FOOTER_NAVIGATION.map((item) => ({
    ...item,
  }));

}


export function getFooterMaterials() {

  return FOOTER_MATERIALS.map((item) => ({
    ...item,
  }));

}


/* =========================================================
   END OF SCIQUEST 7 FOOTER COMPONENT
========================================================= */