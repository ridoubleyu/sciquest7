/* =========================================================
   SCIQUEST 7
   KARTU ORGANISME — SPECIMEN COLLECTION

1. Configuration
2. HTML Escaping
3. Organism Visual Illustrations
4. Artwork Renderer
5. Organism Card Renderer
6. Collection Renderer
7. Organism Card Controller
8. Collection Update
9. Mount and Cleanup

   Expected organism fields:
- id
- name
- scientificName
- category
- kingdom
- habitat
- description
- visual
========================================================= */


/* =========================================================
1. CONFIGURATION
========================================================= */

const VALID_VISUALS = [

  'plant',

  'butterfly',

  'mushroom',

  'fish',

  'bird',

  'mammal',

  'bacteria',

  'fern',

];


const VISUAL_THEMES = {

  plant: {

    background: '#E8EDDF',

    accent: '#829875',

    label: 'BOTANICAL SPECIMEN',

  },


  butterfly: {

    background: '#F0E8D9',

    accent: '#A98C68',

    label: 'INSECT SPECIMEN',

  },


  mushroom: {

    background: '#EAE8DE',

    accent: '#9A9075',

    label: 'FUNGI SPECIMEN',

  },


  fish: {

    background: '#DFEBE9',

    accent: '#6E9F9B',

    label: 'AQUATIC SPECIMEN',

  },


  bird: {

    background: '#E7EBDD',

    accent: '#849777',

    label: 'AVIAN SPECIMEN',

  },


  mammal: {

    background: '#EFE7DC',

    accent: '#A58C70',

    label: 'ANIMAL SPECIMEN',

  },


  bacteria: {

    background: '#E0ECE9',

    accent: '#69958D',

    label: 'MICROSCOPIC SPECIMEN',

  },


  fern: {

    background: '#E7EDDF',

    accent: '#78946D',

    label: 'BOTANICAL SPECIMEN',

  },

};


/* =========================================================
   REAL-WORLD SPECIMEN PHOTOGRAPHS
   Photo attribution and license links are shown below the grid.
========================================================= */
const SPECIMEN_PHOTOS = Object.freeze({
  'kupu-kupu-jeruk': {
    specimenNumber: '001',
    file: 'Lime butterfly (Papilio demoleus) resting on a leaf.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lime_butterfly_(Papilio_demoleus)_resting_on_a_leaf.jpg',
    credit: 'AntanO',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    alt: 'Papilio demoleus resting on a green leaf'
  },
  padi: {
    specimenNumber: '002',
    file: 'Oryza sativa L.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Oryza_sativa_L.jpg',
    credit: 'Syariful Msth',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    alt: 'Oryza sativa growing in a rice paddy in Central Java'
  },
  'jamur-tiram': {
    specimenNumber: '003',
    file: 'Pleurotus ostreatus, (26156491568).jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Pleurotus_ostreatus,_(26156491568).jpg',
    credit: 'Bernard Spragg. NZ',
    license: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    alt: 'Pleurotus ostreatus growing in layered clusters on wood'
  },
  'escherichia-coli': {
    specimenNumber: '004',
    file: 'Escherichia coli (SEM).jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Escherichia_coli_(SEM).jpg',
    credit: 'CDC / Evangeline Sowers, Janice Carr',
    license: 'Public domain (U.S. CDC)',
    licenseUrl: 'https://commons.wikimedia.org/wiki/Commons:Licensing#Material_in_the_public_domain',
    alt: 'Scanning electron micrograph of Escherichia coli bacteria'
  },
  'ikan-mas': {
    specimenNumber: '005',
    file: 'Cyprinus carpio, Sunshine Aquarium.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cyprinus_carpio,_Sunshine_Aquarium.jpg',
    credit: 'Motokoka',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    alt: 'Common carp swimming in an aquarium'
  },
  'pohon-mangga': {
    specimenNumber: '006',
    file: 'Mango tree with mangoes.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mango_tree_with_mangoes.jpg',
    credit: 'Muralikrishna m',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    alt: 'Mangifera indica tree with mango fruits and green leaves'
  },
  'jamur-kancing': {
    specimenNumber: '007',
    file: 'Button mushroom.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Button_mushroom.jpg',
    credit: 'Pavimps',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    alt: 'Fresh white Agaricus bisporus button mushrooms'
  },
  'bacillus-subtilis': {
    specimenNumber: '008',
    src: 'https://media.springernature.com/lw1200/springer-static/image/art%3A10.1186%2F1475-2859-7-10/MediaObjects/12934_2007_Article_292_Fig1_HTML.jpg',
    sourceUrl: 'https://link.springer.com/article/10.1186/1475-2859-7-10',
    credit: 'Zweers et al. (2008), Figure 1',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    alt: 'Scanning electron micrograph of rod-shaped Bacillus subtilis 168'
  },
  kucing: {
    specimenNumber: '009',
    file: 'Felis catus.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Felis_catus.jpg',
    credit: 'Elucidate',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    alt: 'Domestic cat Felis catus'
  },
  'bunga-matahari': {
    specimenNumber: '010',
    file: 'Common sunflower Helianthus annuus.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Common_sunflower_Helianthus_annuus.jpg',
    credit: 'Dcrjsr',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    alt: 'Sunlit Helianthus annuus flower'
  },
  'burung-merpati': {
    specimenNumber: '011',
    file: 'Feral pigeon (Columba livia domestica) perched on a tree stump.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Feral_pigeon_(Columba_livia_domestica)_perched_on_a_tree_stump.jpg',
    credit: 'Godwin Borg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    alt: 'Columba livia perched naturally on a tree stump'
  },
  suplir: {
    specimenNumber: '012',
    file: 'Adiantum capillus-veneris.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Adiantum_capillus-veneris.jpg',
    credit: 'Júlio Reis',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    alt: 'Fresh green Adiantum capillus-veneris maidenhair fern'
  }
});

function getSpecimenPhotoSource(photo) {
  if (photo.src) return photo.src;
  return 'https://commons.wikimedia.org/wiki/Special:Redirect/file/' +
    encodeURIComponent(photo.file) + '?width=1200';
}

function renderSpecimenPhoto(organism) {
  const photo = SPECIMEN_PHOTOS[organism.id];
  if (!photo) return renderOrganismArtwork(organism.visual);

  const alt = photo.alt || (organism.name + ' (' + organism.scientificName + ')');
  const source = getSpecimenPhotoSource(photo);
  return [
    '<span class="sq-organism-art-frame sq-3d-depth-2 sq-organism-photo-frame" aria-busy="true">',
    '<img class="sq-organism-photo w-full h-full object-cover" src="' + escapeHTML(source) + '" alt="' + escapeHTML(alt) + '" loading="lazy" decoding="async" data-sq-specimen-photo>',
    '<span class="sq-organism-photo-skeleton" aria-hidden="true"></span>',
    '<span class="sq-organism-photo-overlay" aria-hidden="true"></span>',
    '<span class="sq-organism-photo-error" aria-hidden="true">FOTO BELUM DAPAT DIMUAT</span>',
    '</span>'
  ].join('');
}

function renderSpecimenPhotoCredits(organisms) {
  const credits = organisms
    .map((organism, index) => ({ organism, photo: SPECIMEN_PHOTOS[organism.id], index }))
    .filter((entry) => entry.photo);

  if (!credits.length) return '';

  const items = credits.map(({ organism, photo, index }) => {
    return '<li>' +
      '<span class="sq-specimen-credit-number">' + photo.specimenNumber + '</span>' +
      '<span class="sq-specimen-credit-species"><strong>' + escapeHTML(organism.name) + '</strong><em>' + escapeHTML(organism.scientificName) + '</em></span>' +
      '<span class="sq-specimen-credit-source">' +
        '<a href="' + escapeHTML(photo.sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHTML(photo.credit) + '</a>' +
        '<a class="sq-specimen-credit-license" href="' + escapeHTML(photo.licenseUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHTML(photo.license) + '</a>' +
      '</span>' +
    '</li>';
  }).join('');

  return '<details class="sq-specimen-photo-credits">' +
    '<summary>Foto spesimen · kredit & lisensi</summary>' +
    '<ol>' + items + '</ol>' +
  '</details>';
}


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
03. ORGANISM VISUAL ILLUSTRATIONS
========================================================= */

/*
  Ilustrasi dibuat menggunakan SVG.

  Tujuannya agar katalog tetap bisa ditampilkan
  tanpa bergantung pada file gambar eksternal.
*/


function renderPlantIllustration() {

  return `

    <svg viewBox="0 0 220 180"

      class="sq-organism-artwork sq-3d-depth-2"

      xmlns="http://www.w3.org/2000/svg"

      aria-hidden="true"

    >

      <defs>

        <linearGradient id="sqPlantLeafLeft" x1="65" y1="53" x2="109" y2="116" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#A5BD94" />
          <stop offset="100%" stop-color="#76936B" />
        </linearGradient>

        <linearGradient id="sqPlantLeafRight" x1="111" y1="42" x2="143" y2="95" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#BDD0AA" />
          <stop offset="100%" stop-color="#89A47A" />
        </linearGradient>

      </defs>


      <ellipse
        cx="110"
        cy="159"
        rx="56"
        ry="8"
        fill="#718A70"
        opacity=".16"
        class="sq-anim-breathe"
      />


      <path
        d="M110 154 C109 119 112 85 108 34"
        stroke="#6E8B6C"
        stroke-width="4"
        stroke-linecap="round"
        fill="none"
      />


      <path
        d="M109 116 C72 102 56 76 65 53 C91 57 113 83 109 116Z"
        fill="url(#sqPlantLeafLeft)"
        class="sq-float-gentle"
      />


      <path
        d="M111 95 C139 85 152 61 143 42 C121 48 108 69 111 95Z"
        fill="url(#sqPlantLeafRight)"
        class="sq-float-gentle sq-float-delay-1"
      />


      <path
        d="M108 66 C84 50 88 27 108 17 C125 35 122 55 108 66Z"
        fill="#78966E"
        class="sq-float-gentle sq-float-delay-2"
      />


      <path
        d="M88 66 L108 108 M140 48 L111 90 M108 25 L109 60"
        stroke="#EFF5E8"
        stroke-width="2"
        fill="none"
        opacity=".8"
      />


      <path
        d="M110 153 L82 167 M110 153 L136 168 M110 153 L110 173"
        stroke="#95836B"
        stroke-width="2.5"
        fill="none"
        stroke-linecap="round"
      />

    </svg>

  `;

}


function renderButterflyIllustration() {

  return `

    <svg viewBox="0 0 220 180"

      class="sq-organism-artwork sq-3d-depth-2"

      xmlns="http://www.w3.org/2000/svg"

      aria-hidden="true"

    >

      <defs>

        <linearGradient id="sqWingLeftTop" x1="42" y1="35" x2="107" y2="93" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#E4CAA0" />
          <stop offset="100%" stop-color="#C1A172" />
        </linearGradient>

        <linearGradient id="sqWingRightTop" x1="113" y1="35" x2="178" y2="93" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#B0C4A1" />
          <stop offset="100%" stop-color="#829876" />
        </linearGradient>

      </defs>


      <ellipse
        cx="110"
        cy="153"
        rx="55"
        ry="8"
        fill="#897E69"
        opacity=".15"
        class="sq-anim-breathe"
      />


      <path
        d="M107 85
           C72 20 26 35 42 91
           C54 124 87 121 107 93Z"
        fill="url(#sqWingLeftTop)"
        stroke="#A58C68"
        stroke-width="2"
        class="sq-anim-breathe"
      />


      <path
        d="M113 85
           C148 20 194 35 178 91
           C166 124 133 121 113 93Z"
        fill="url(#sqWingRightTop)"
        stroke="#829777"
        stroke-width="2"
        class="sq-anim-breathe"
      />


      <path
        d="M106 93
           C72 95 74 143 105 133
           L110 100Z"
        fill="#B9C8A8"
        class="sq-float-gentle"
      />


      <path
        d="M114 93
           C148 95 146 143 115 133
           L110 100Z"
        fill="#D8C6A2"
        class="sq-float-gentle sq-float-delay-1"
      />


      <path
        d="M110 67 Q94 41 86 39 M110 67 Q126 41 134 39"
        stroke="#796D60"
        stroke-width="2"
        fill="none"
        stroke-linecap="round"
      />


      <path
        d="M110 68 L110 131"
        stroke="#706E5A"
        stroke-width="7"
        stroke-linecap="round"
      />


      <path
        d="M110 85 L56 67 M110 85 L164 67"
        stroke="#F7F1E3"
        stroke-width="2"
        opacity=".85"
      />

    </svg>

  `;

}


function renderMushroomIllustration() {

  return `

    <svg viewBox="0 0 220 180"

      class="sq-organism-artwork sq-3d-depth-2"

      xmlns="http://www.w3.org/2000/svg"

      aria-hidden="true"

    >

      <defs>

        <linearGradient id="sqMushroomCap" x1="110" y1="29" x2="110" y2="105" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#BE9677" />
          <stop offset="100%" stop-color="#8F6B50" />
        </linearGradient>

        <linearGradient id="sqMushroomStem" x1="110" y1="88" x2="110" y2="148" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F2ECDC" />
          <stop offset="100%" stop-color="#D2C5AA" />
        </linearGradient>

      </defs>


      <ellipse
        cx="110"
        cy="155"
        rx="59"
        ry="8"
        fill="#84765F"
        opacity=".15"
      />


      <path
        d="M91 88
           C90 106 81 123 83 142
           Q110 152 137 142
           C139 123 130 106 129 88Z"
        fill="url(#sqMushroomStem)"
        stroke="#A89B80"
        stroke-width="2"
      />


      <path
        d="M39 91
           C44 55 72 31 110 29
           C148 31 176 55 181 91
           C141 107 79 107 39 91Z"
        fill="url(#sqMushroomCap)"
        stroke="#8B705A"
        stroke-width="2"
        class="sq-float-gentle"
      />


      <path
        d="M47 91 Q110 117 173 91"
        stroke="#F1E7D5"
        stroke-width="5"
        fill="none"
      />


      <g fill="#EEE1C6" opacity=".95" class="sq-star-sparkle">

        <circle cx="73" cy="76" r="5"/>

        <circle cx="103" cy="53" r="5"/>

        <circle cx="137" cy="69" r="6"/>

        <circle cx="158" cy="85" r="4"/>

      </g>


      <path
        d="M91 118 Q110 125 130 118"
        stroke="#BCAF95"
        stroke-width="2"
        fill="none"
      />

    </svg>

  `;

}


function renderFishIllustration() {

  return `

    <svg viewBox="0 0 220 180"

      class="sq-organism-artwork sq-3d-depth-2"

      xmlns="http://www.w3.org/2000/svg"

      aria-hidden="true"

    >

      <defs>

        <linearGradient id="sqFishBody" x1="53" y1="55" x2="177" y2="125" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#A3CEC2" />
          <stop offset="100%" stop-color="#6FA297" />
        </linearGradient>

      </defs>


      <ellipse
        cx="110"
        cy="151"
        rx="66"
        ry="8"
        fill="#648C89"
        opacity=".15"
      />


      <path
        d="M57 89 L25 61 L28 114 Z"
        fill="#87B2A7"
        stroke="#648F87"
        stroke-width="2"
        class="sq-float-gentle"
      />


      <path
        d="M53 89
           C78 47 143 43 177 89
           C143 135 78 131 53 89Z"
        fill="url(#sqFishBody)"
        stroke="#628F85"
        stroke-width="2"
        class="sq-water-flow"
      />


      <path
        d="M111 55 L130 35 L150 54"
        fill="#A4C6B9"
        stroke="#628F85"
        stroke-width="2"
      />


      <path
        d="M112 122 L134 143 L151 119"
        fill="#A4C6B9"
        stroke="#628F85"
        stroke-width="2"
      />


      <path
        d="M101 68 L124 89 L101 110"
        fill="#D8E8D8"
        opacity=".85"
      />


      <circle
        cx="159"
        cy="80"
        r="5"
        fill="#4A6F66"
      />


      <circle
        cx="161"
        cy="78"
        r="1.5"
        fill="#FFFFFF"
      />


      <path
        d="M172 99 Q181 103 186 97"
        stroke="#5B847D"
        stroke-width="2"
        fill="none"
      />

    </svg>

  `;

}


function renderBirdIllustration() {

  return `

    <svg viewBox="0 0 220 180"

      class="sq-organism-artwork sq-3d-depth-2"

      xmlns="http://www.w3.org/2000/svg"

      aria-hidden="true"

    >

      <defs>

        <linearGradient id="sqBirdBody" x1="54" y1="58" x2="155" y2="135" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#B9C9AC" />
          <stop offset="100%" stop-color="#8CA080" />
        </linearGradient>

      </defs>


      <ellipse
        cx="111"
        cy="151"
        rx="57"
        ry="8"
        fill="#7E8C75"
        opacity=".14"
      />


      <path
        d="M54 101
           C49 66 86 46 123 58
           C153 67 167 99 147 124
           C119 155 70 137 54 101Z"
        fill="url(#sqBirdBody)"
        stroke="#7C9075"
        stroke-width="2"
        class="sq-float-gentle"
      />


      <path
        d="M91 101
           C113 69 142 77 153 102
           C130 127 109 125 91 101Z"
        fill="#718D75"
        class="sq-anim-breathe"
      />


      <path
        d="M145 79 L181 67 L158 98Z"
        fill="#BD9B6B"
      />


      <circle
        cx="139"
        cy="74"
        r="3.5"
        fill="#4E5F4B"
      />


      <path
        d="M94 128 L92 148 M119 128 L123 148"
        stroke="#977C61"
        stroke-width="3"
        stroke-linecap="round"
      />


      <path
        d="M80 148 H101 M114 148 H134"
        stroke="#977C61"
        stroke-width="2"
        stroke-linecap="round"
      />

    </svg>

  `;

}


function renderMammalIllustration() {

  return `

    <svg viewBox="0 0 220 180"

      class="sq-organism-artwork sq-3d-depth-2"

      xmlns="http://www.w3.org/2000/svg"

      aria-hidden="true"

    >

      <defs>

        <linearGradient id="sqMammalCoat" x1="65" y1="45" x2="174" y2="138" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#D7C4A8" />
          <stop offset="100%" stop-color="#A89378" />
        </linearGradient>

      </defs>


      <ellipse
        cx="110"
        cy="153"
        rx="59"
        ry="8"
        fill="#927D65"
        opacity=".14"
      />


      <path
        d="M65 99
           C54 73 63 54 82 51
           L93 29
           L109 47
           Q135 39 149 59
           L165 42
           L174 71
           C192 94 173 133 140 138
           L83 135
           C64 128 56 112 65 99Z"
        fill="url(#sqMammalCoat)"
        stroke="#A28D72"
        stroke-width="2"
        class="sq-float-gentle"
      />


      <path
        d="M70 76 L90 47 L100 77Z"
        fill="#B38D80"
      />


      <path
        d="M146 71 L164 51 L166 80Z"
        fill="#B38D80"
      />


      <circle
        cx="97"
        cy="83"
        r="3.5"
        fill="#514B42"
      />


      <circle
        cx="145"
        cy="83"
        r="3.5"
        fill="#514B42"
      />


      <path
        d="M111 102 Q119 111 127 102"
        stroke="#7F665D"
        stroke-width="2.5"
        fill="none"
      />


      <path
        d="M84 104 Q102 96 112 106"
        stroke="#F1E7D5"
        stroke-width="3"
        fill="none"
        opacity=".8"
      />

    </svg>

  `;

}


function renderBacteriaIllustration() {

  return `

    <svg viewBox="0 0 220 180"

      class="sq-organism-artwork sq-3d-depth-2"

      xmlns="http://www.w3.org/2000/svg"

      aria-hidden="true"

    >

      <defs>

        <linearGradient id="sqBacteriaCapsule" x1="-53" y1="-29" x2="53" y2="29" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#BEE0D3" />
          <stop offset="100%" stop-color="#8BB5A7" />
        </linearGradient>

      </defs>


      <ellipse
        cx="110"
        cy="151"
        rx="58"
        ry="8"
        fill="#638F86"
        opacity=".14"
      />


      <g
        transform="translate(110 88) rotate(-25)"
        class="sq-float-gentle"
      >

        <rect
          x="-53"
          y="-29"
          width="106"
          height="58"
          rx="29"
          fill="url(#sqBacteriaCapsule)"
          stroke="#658F83"
          stroke-width="2"
        />


        <path
          d="M-25 -14 Q-8 2 8 -12 T32 11"
          stroke="#648C7E"
          stroke-width="3"
          fill="none"
          stroke-linecap="round"
        />


        <g fill="#6D9D8D" class="sq-star-sparkle">

          <circle cx="-33" cy="0" r="4"/>

          <circle cx="0" cy="-18" r="3"/>

          <circle cx="28" cy="14" r="4"/>

          <circle cx="-7" cy="15" r="3"/>

        </g>


        <g stroke="#7BA697" stroke-width="2" fill="none" class="sq-anim-breathe">

          <path d="M-40 -24 L-54 -40"/>

          <path d="M-20 -29 L-19 -45"/>

          <path d="M20 -28 L31 -44"/>

          <path d="M43 -13 L59 -19"/>

          <path d="M43 18 L57 32"/>

          <path d="M-36 22 L-47 37"/>

        </g>

      </g>

    </svg>

  `;

}


function renderFernIllustration() {

  return `

    <svg viewBox="0 0 220 180"

      class="sq-organism-artwork sq-3d-depth-2"

      xmlns="http://www.w3.org/2000/svg"

      aria-hidden="true"

    >

      <defs>

        <linearGradient id="sqFernFrond" x1="64" y1="26" x2="158" y2="143" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#A6C196" />
          <stop offset="100%" stop-color="#76946B" />
        </linearGradient>

      </defs>


      <path
        d="M109 155 Q108 92 112 24"
        stroke="#668669"
        stroke-width="3"
        fill="none"
      />


      <g fill="url(#sqFernFrond)" class="sq-float-gentle">

        <path d="M110 132 Q78 116 64 122 Q75 143 110 141Z"/>

        <path d="M110 132 Q144 116 158 122 Q146 143 110 141Z"/>

        <path d="M110 112 Q81 91 67 98 Q78 119 110 121Z"/>

        <path d="M110 112 Q140 91 155 98 Q144 119 110 121Z"/>

        <path d="M111 90 Q87 71 76 77 Q86 98 111 99Z"/>

        <path d="M111 90 Q137 71 149 77 Q138 98 111 99Z"/>

        <path d="M111 66 Q91 48 83 55 Q94 74 111 77Z"/>

        <path d="M111 66 Q133 48 140 55 Q128 74 111 77Z"/>

        <path d="M112 43 Q98 26 96 32 Q100 47 112 51Z"/>

      </g>


      <path
        d="M109 155 L80 168 M109 155 L134 169"
        stroke="#927B5F"
        stroke-width="2.5"
        fill="none"
      />

    </svg>

  `;

}


/* =========================================================
04. ARTWORK RENDERER
========================================================= */

function renderOrganismArtwork(visual) {

  const illustrations = {

    plant: renderPlantIllustration(),

    butterfly: renderButterflyIllustration(),

    mushroom: renderMushroomIllustration(),

    fish: renderFishIllustration(),

    bird: renderBirdIllustration(),

    mammal: renderMammalIllustration(),

    bacteria: renderBacteriaIllustration(),

    fern: renderFernIllustration(),

  };


  return illustrations[visual] ?? renderPlantIllustration();

}


/* =========================================================
05. ORGANISM NORMALIZATION
========================================================= */

function normalizeOrganism(organism) {

  if (
    !organism ||
    typeof organism !== 'object' ||
    typeof organism.id !== 'string' ||
    !organism.id.trim() ||
    typeof organism.name !== 'string' ||
    !organism.name.trim()
  ) {

    return null;

  }


  const visual = VALID_VISUALS.includes(
    organism.visual
  )

    ? organism.visual

    : 'plant';


  const theme = VISUAL_THEMES[visual];


  return {

    id: organism.id,

    name: organism.name,

    scientificName:
      organism.scientificName ?? '',

    category:
      organism.category ??
      organism.group ??
      'Organisme',

    kingdom:
      organism.kingdom ?? '',

    habitat:
      organism.habitat ?? 'Belum dicantumkan',

    description:
      organism.description ?? 'Amati karakteristik organisme ini untuk mengenalinya lebih jauh.',

    visual,

    theme,

  };

}


function normalizeOrganisms(organisms) {

  if (!Array.isArray(organisms)) {

    return [];

  }


  return organisms

    .map(normalizeOrganism)

    .filter(Boolean);

}


/* =========================================================
06. ORGANISM CARD RENDERER
========================================================= */

function renderOrganismCard(

  organism,

  index,

  selectedId

) {

  const isActive = organism.id === selectedId;
  const specimenNumber = SPECIMEN_PHOTOS[organism.id]?.specimenNumber || String(index + 1).padStart(3, '0');


  const id = escapeHTML(organism.id);

  const name = escapeHTML(organism.name);

  const scientificName = escapeHTML(
    organism.scientificName
  );

  const category = escapeHTML(
    organism.category
  );

  const kingdom = escapeHTML(
    organism.kingdom
  );

  const habitat = escapeHTML(
    organism.habitat
  );

  const description = escapeHTML(
    organism.description
  );


  return `

    <button

      type="button"

      class="

        sq-organism-card

        museum-placard placard--label

        group

        sq-3d-card

        sq-surface-3d

        sq-interactive

        sq-interactive-ripple

        ${isActive ? 'is-active' : ''}

      "

      data-sq-organism="${id}"
      data-sq-kingdom="${kingdom}"
      style="--specimen-index:${index}"

      aria-pressed="${isActive}"

      aria-label="Amati spesimen ${name}"

    >


      <!-- Specimen Number -->

      <span class="sq-organism-card-stamp museum-placard-header sq-3d-depth-1">

        <span>CAT. NO.</span>

        <strong>

          ${specimenNumber}

        </strong>

      </span>


      <!-- Organism Illustration -->

      <span

        class="sq-organism-card-art sq-3d-depth-1"

        style="--organism-art-background: ${organism.theme.background}"

      >

        <span class="sq-organism-art-label">

          ${escapeHTML(organism.theme.label)}

        </span>


        ${renderSpecimenPhoto(organism)}


        <span
          class="sq-organism-art-decoration"
          aria-hidden="true"
        ></span>

      </span>


      <!-- Organism Information -->

      <span class="sq-organism-card-content sq-3d-depth-1">


        <span class="sq-organism-card-category museum-placard-category">

          ${category}

        </span>


        <span class="sq-organism-card-name">

          ${name}

        </span>


        ${scientificName ? `

          <span class="sq-organism-card-scientific">

            <em>${scientificName}</em>

          </span>

        ` : ''}


        <span class="sq-organism-card-description">

          ${description}

        </span>


        <span class="sq-organism-card-meta">


          ${kingdom ? `

            <span>

              <span class="sq-organism-meta-label">
                Kingdom
              </span>

              <strong>${kingdom}</strong>

            </span>

          ` : ''}


          <span>

            <span class="sq-organism-meta-label">
              Habitat
            </span>

            <strong>${habitat}</strong>

          </span>


        </span>


      </span>


      <!-- Card Action -->

      <span class="sq-organism-card-footer sq-3d-depth-1">

        <span class="sq-organism-card-action">

          Amati Spesimen

        </span>


        <span
          class="sq-organism-card-arrow sq-float-gentle"
          aria-hidden="true"
        >

          ↗

        </span>

      </span>


    </button>

  `;

}


/* =========================================================
07. COLLECTION RENDERER
========================================================= */

function renderOrganismCollection(

  organisms,

  selectedId

) {

  if (organisms.length === 0) {

    return `

      <div class="sq-organism-empty sq-surface-3d">

        <span class="sq-star-sparkle" aria-hidden="true">✧</span>


        <h3>Belum ada spesimen ditemukan.</h3>


        <p>

          Coba pilih kelompok organisme lainnya

          untuk melihat koleksi yang tersedia.

        </p>


      </div>

    `;

  }


  const cards = organisms.map(

    (organism, index) => renderOrganismCard(

      organism,

      index,

      selectedId

    )

  ).join('');


  return `

    <div class="sq-organism-card-grid sq-3d-scene sq-stagger">

      ${cards}

    </div>

    ${renderSpecimenPhotoCredits(organisms)}

  `;

}


/* =========================================================
08. ORGANISM CARD CONTROLLER
========================================================= */

/**
 * Membuat koleksi kartu organisme.
 *
 * @param {Object} options
 * @param {Array} options.organisms
 * @param {Function} options.onSelect
 *
 * @returns {Object}
 */

export function createOrganismCards({

  organisms = [],

  onSelect = () => {},

} = {}) {


  /* ================================================
     VALIDATE CALLBACK
  ================================================ */

  if (typeof onSelect !== 'function') {

    throw new TypeError(

      'SciQuest 7: onSelect harus berupa function.'

    );

  }


  /* ================================================
     INTERNAL DATA
  ================================================ */

  let organismCollection = normalizeOrganisms(
    organisms
  );


  let selectedId = organismCollection[0]?.id ?? null;


  let mountedContainer = null;

  function setSpecimenPhotoState(image, state) {
    const frame = image?.closest?.('.sq-organism-photo-frame');
    if (!frame) return;
    frame.classList.toggle('is-loaded', state === 'loaded');
    frame.classList.toggle('is-error', state === 'error');
    frame.setAttribute('aria-busy', state === 'loading' ? 'true' : 'false');
  }

  function syncSpecimenPhotoStates() {
    if (!mountedContainer) return;
    mountedContainer.querySelectorAll('[data-sq-specimen-photo]').forEach((image) => {
      if (!image.complete) {
        setSpecimenPhotoState(image, 'loading');
      } else if (image.naturalWidth > 0) {
        setSpecimenPhotoState(image, 'loaded');
      } else {
        setSpecimenPhotoState(image, 'error');
      }
    });
  }

  function handleSpecimenPhotoLoad(event) {
    const image = event.target;
    if (!image?.matches?.('[data-sq-specimen-photo]')) return;
    setSpecimenPhotoState(image, 'loaded');
  }

  function handleSpecimenPhotoError(event) {
    const image = event.target;
    if (!image?.matches?.('[data-sq-specimen-photo]')) return;
    setSpecimenPhotoState(image, 'error');
  }


  /* ================================================
     UPDATE ACTIVE CARD
  ================================================ */

  function updateActiveCard() {

    if (!mountedContainer) {

      return;

    }


    const cards = mountedContainer.querySelectorAll(

      '[data-sq-organism]'

    );


    cards.forEach((card) => {

      const isActive =

        card.dataset.sqOrganism === selectedId;


      card.classList.toggle(

        'is-active',

        isActive

      );


      card.setAttribute(

        'aria-pressed',

        String(isActive)

      );

    });

  }


  /* ================================================
     SELECT ORGANISM
  ================================================ */

  function selectOrganism(organismId) {

    const organism = organismCollection.find(

      (item) => item.id === organismId

    );


    if (!organism) {

      return false;

    }


    selectedId = organismId;


    updateActiveCard();


    onSelect(organismId);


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

      organismCollection.some(

        (organism) => organism.id === selectedId

      );


    if (!selectedStillExists) {

      selectedId = organismCollection[0]?.id ?? null;

    }


    if (mountedContainer) {

      mountedContainer.innerHTML =

        renderOrganismCollection(

          organismCollection,

          selectedId

        );

      syncSpecimenPhotoStates();

    }


    if (selectedId) {

      onSelect(selectedId);

    }

    else {

      onSelect(null);

    }


    return organismCollection.length;

  }


  /* ================================================
     GET SELECTED ORGANISM
  ================================================ */

  function getSelectedOrganism() {

    if (!selectedId) {

      return null;

    }


    const organism = organismCollection.find(

      (item) => item.id === selectedId

    );


    return organism
      ? { ...organism }
      : null;

  }


  /* ================================================
     GET ORGANISM COLLECTION
  ================================================ */

  function getOrganisms() {

    return organismCollection.map(

      (organism) => ({ ...organism })

    );

  }


  /* =================================================
     INITIAL HTML
  ================================================= */

  const html = renderOrganismCollection(

    organismCollection,

    selectedId

  );


  /* =================================================
09. MOUNT AND EVENT HANDLING
  ================================================= */

  function mount({ container } = {}) {

    if (!container) {

      return;

    }


    mountedContainer = container;


    mountedContainer.innerHTML =

      renderOrganismCollection(

        organismCollection,

        selectedId

      );

    mountedContainer.addEventListener('load', handleSpecimenPhotoLoad, true);
    mountedContainer.addEventListener('error', handleSpecimenPhotoError, true);
    syncSpecimenPhotoStates();


    /* --------------------------------------------
       HANDLE ORGANISM SELECTION
    -------------------------------------------- */

    function handleOrganismSelection(event) {

      const card = event.target.closest?.(

        '[data-sq-organism]'

      );


      if (

        !card ||

        !mountedContainer.contains(card)

      ) {

        return;

      }


      selectOrganism(

        card.dataset.sqOrganism

      );

    }


    mountedContainer.addEventListener(

      'click',

      handleOrganismSelection

    );


    /* --------------------------------------------
       CLEANUP
    -------------------------------------------- */

    return () => {

      mountedContainer?.removeEventListener(

        'click',

        handleOrganismSelection

      );

      mountedContainer?.removeEventListener('load', handleSpecimenPhotoLoad, true);
      mountedContainer?.removeEventListener('error', handleSpecimenPhotoError, true);

      mountedContainer = null;

    };

  }


  /* =================================================
10. PUBLIC API
  ================================================= */

  return {

    html,

    mount,

    selectOrganism,

    setOrganisms,

    getSelectedOrganism,

    getOrganisms,

  };

}


/* =========================================================
   END OF KARTU ORGANISME
========================================================= */