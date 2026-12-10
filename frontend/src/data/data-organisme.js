/* =========================================================
   SCIQUEST 7
   DATABASE ORGANISME — KLASIFIKASI MAKHLUK HIDUP

1. Dataset Configuration
2. Classification Categories
3. Organism Collection
4. Data Access Functions
5. Category Filter Functions
6. Data Validation
7. Dataset Statistics

   Total sample organisms: 12

   Categories:
- Hewan
- Tumbuhan
- Jamur
- Mikroorganisme
========================================================= */


/* =========================================================
1. DATASET CONFIGURATION
========================================================= */

export const ORGANISM_DATASET_INFO = {

  title: 'Koleksi Organisme SciQuest 7',

  description:
    'Kumpulan contoh organisme untuk pembelajaran ciri-ciri dan klasifikasi makhluk hidup kelas VII.',

  totalOrganisms: 12,

  taxonomyNote:
    'Klasifikasi disusun sebagai materi pengenalan. Beberapa nama peringkat taksonomi dapat mengikuti sistem klasifikasi yang berbeda.',

  visualSystem:
    'Illustrated specimen archive',

  version: '1.0.0',

};


/* =========================================================
02. CLASSIFICATION CATEGORIES
========================================================= */

export const ORGANISM_CATEGORIES = [

  {

    id: 'hewan',

    name: 'Hewan',

    kingdom: 'Animalia',

    description:
      'Organisme yang termasuk dalam Kingdom Animalia.',

    icon: '✧',

    visual: 'butterfly',

    color: '#A58C70',

    motionClass: 'sq-anim-breathe',

  },


  {

    id: 'tumbuhan',

    name: 'Tumbuhan',

    kingdom: 'Plantae',

    description:
      'Organisme yang termasuk dalam Kingdom Plantae.',

    icon: '✿',

    visual: 'plant',

    color: '#829875',

    motionClass: 'sq-float-gentle',

  },


  {

    id: 'jamur',

    name: 'Jamur',

    kingdom: 'Fungi',

    description:
      'Organisme yang termasuk dalam Kingdom Fungi.',

    icon: '❋',

    visual: 'mushroom',

    color: '#9A9075',

    motionClass: 'sq-star-sparkle',

  },


  {

    id: 'mikroorganisme',

    name: 'Mikroorganisme',

    kingdom: 'Beragam kelompok',

    description:
      'Organisme berukuran mikroskopis yang tidak semuanya berada dalam satu kingdom.',

    icon: '◌',

    visual: 'bacteria',

    color: '#69958D',

    motionClass: 'sq-water-flow',

  },

];


/* =========================================================
03. ORGANISM COLLECTION
========================================================= */

export const ORGANISMS = [


  /* =======================================================
01. HEWAN — KUPU-KUPU JERUK
  ======================================================= */

  {

    id: 'kupu-kupu-jeruk',

    name: 'Kupu-Kupu Jeruk',

    scientificName: 'Papilio demoleus',

    category: 'Hewan',

    kingdom: 'Animalia',

    visual: 'butterfly',

    specimenMeta: {
      code: 'SPECIMEN · LEP-001',
      depthClass: 'sq-3d-depth-2',
      motionClass: 'sq-float-gentle',
      wingMotionClass: 'sq-anim-breathe',
    },

    description:
      'Kupu-kupu yang memiliki dua pasang sayap. Pada fase larva, ulatnya dapat memakan daun tumbuhan dari kelompok jeruk.',

    habitat:
      'Kebun, taman, dan area yang memiliki tumbuhan inang.',

    characteristics: [

      'Memiliki tiga pasang kaki.',

      'Tubuh terbagi menjadi kepala, dada, dan perut.',

      'Memiliki dua pasang sayap.',

      'Mengalami metamorfosis lengkap.',

      'Berkembang biak dengan bertelur.',

    ],

    reproduction:
      'Berkembang biak secara seksual dan bertelur (ovipar).',

    nutrition:
      'Ulat memakan daun tumbuhan inang, sedangkan kupu-kupu dewasa mengisap nektar bunga.',

    ecologicalRole:
      'Kupu-kupu dewasa dapat membantu proses penyerbukan ketika mengunjungi bunga.',

    classificationReason:
      'Kupu-kupu jeruk termasuk hewan karena merupakan organisme multiseluler yang memperoleh makanan dari organisme lain, dapat bergerak, dan memiliki ciri khas kelompok Animalia.',

    taxonomy: {

      domain: 'Eukaryota',

      kingdom: 'Animalia',

      phylum: 'Arthropoda',

      class: 'Insecta',

      order: 'Lepidoptera',

      family: 'Papilionidae',

      genus: 'Papilio',

      species: 'Papilio demoleus',

    },

  },


  /* =======================================================
02. TUMBUHAN — PADI
  ======================================================= */

  {

    id: 'padi',

    name: 'Padi',

    scientificName: 'Oryza sativa',

    category: 'Tumbuhan',

    kingdom: 'Plantae',

    visual: 'plant',

    specimenMeta: {
      code: 'SPECIMEN · POA-002',
      depthClass: 'sq-3d-depth-2',
      motionClass: 'sq-float-gentle',
      leafMotionClass: 'sq-float-gentle sq-float-delay-1',
    },

    description:
      'Padi merupakan tumbuhan penghasil beras yang menjadi salah satu sumber makanan pokok. Tumbuhan ini memiliki akar, batang, daun, dan bunga.',

    habitat:
      'Sawah dan lahan pertanian dengan kondisi air yang sesuai.',

    characteristics: [

      'Memiliki klorofil untuk fotosintesis.',

      'Memiliki akar, batang, dan daun.',

      'Termasuk tumbuhan berbiji.',

      'Memiliki satu keping biji (monokotil).',

      'Menghasilkan bulir padi sebagai buah yang mengandung biji.',

    ],

    reproduction:
      'Berkembang biak secara generatif melalui bunga dan biji.',

    nutrition:
      'Membuat makanan sendiri melalui proses fotosintesis.',

    ecologicalRole:
      'Menjadi produsen dalam ekosistem sawah dan menyediakan bahan pangan.',

    classificationReason:
      'Padi termasuk tumbuhan karena memiliki klorofil dan dapat membuat makanan sendiri melalui fotosintesis. Padi juga memiliki ciri tumbuhan monokotil.',

    taxonomy: {

      domain: 'Eukaryota',

      kingdom: 'Plantae',

      division: 'Magnoliophyta',

      class: 'Liliopsida',

      order: 'Poales',

      family: 'Poaceae',

      genus: 'Oryza',

      species: 'Oryza sativa',

    },

  },


  /* =======================================================
03. JAMUR — JAMUR TIRAM
  ======================================================= */

  {

    id: 'jamur-tiram',

    name: 'Jamur Tiram',

    scientificName: 'Pleurotus ostreatus',

    category: 'Jamur',

    kingdom: 'Fungi',

    visual: 'mushroom',

    specimenMeta: {
      code: 'SPECIMEN · FUN-003',
      depthClass: 'sq-3d-depth-2',
      motionClass: 'sq-float-gentle',
      sporeMotionClass: 'sq-star-sparkle',
    },

    description:
      'Jamur tiram merupakan jamur yang sering ditemukan tumbuh berkelompok pada kayu yang telah mati atau lapuk. Tubuh buahnya memiliki tudung berbentuk menyerupai cangkang tiram.',

    habitat:
      'Kayu lapuk dan lingkungan lembap.',

    characteristics: [

      'Tidak memiliki klorofil.',

      'Memperoleh nutrisi dari bahan organik.',

      'Dinding selnya mengandung kitin.',

      'Memiliki struktur benang halus yang disebut hifa.',

      'Berkembang biak dengan spora.',

    ],

    reproduction:
      'Berkembang biak melalui spora.',

    nutrition:
      'Memperoleh nutrisi dengan menguraikan bahan organik.',

    ecologicalRole:
      'Berperan sebagai pengurai bahan organik di lingkungan.',

    classificationReason:
      'Jamur tiram termasuk Kingdom Fungi karena tidak memiliki klorofil, memperoleh nutrisi dari bahan organik, dan memiliki karakteristik dinding sel serta struktur tubuh khas jamur.',

    taxonomy: {

      domain: 'Eukaryota',

      kingdom: 'Fungi',

      division: 'Basidiomycota',

      class: 'Agaricomycetes',

      order: 'Agaricales',

      family: 'Pleurotaceae',

      genus: 'Pleurotus',

      species: 'Pleurotus ostreatus',

    },

  },


  /* =======================================================
04. MIKROORGANISME — ESCHERICHIA COLI
  ======================================================= */

  {

    id: 'escherichia-coli',

    name: 'Bakteri Escherichia coli',

    scientificName: 'Escherichia coli',

    category: 'Mikroorganisme',

    kingdom: 'Bacteria',

    visual: 'bacteria',

    specimenMeta: {
      code: 'SPECIMEN · MIC-004',
      depthClass: 'sq-3d-depth-2',
      motionClass: 'sq-float-gentle',
      cellMotionClass: 'sq-anim-breathe',
    },

    description:
      'Escherichia coli merupakan bakteri berbentuk batang yang banyak dikenal hidup di saluran pencernaan manusia dan hewan. Sifatnya dapat berbeda antarstrain; sebagian merupakan penghuni normal usus, sedangkan strain tertentu dapat menyebabkan penyakit.',

    habitat:
      'Saluran pencernaan manusia dan hewan serta lingkungan tertentu.',

    characteristics: [

      'Berukuran mikroskopis.',

      'Umumnya berbentuk batang.',

      'Termasuk organisme prokariotik.',

      'Tidak memiliki inti sel bermembran.',

      'Umumnya berkembang biak melalui pembelahan biner.',

    ],

    reproduction:
      'Berkembang biak secara aseksual melalui pembelahan biner.',

    nutrition:
      'Memperoleh nutrisi dari bahan organik di lingkungannya.',

    ecologicalRole:
      'Beberapa strain merupakan bagian dari komunitas mikroba usus, sementara strain tertentu dapat bersifat patogen.',

    classificationReason:
      'Escherichia coli termasuk mikroorganisme kelompok Bacteria karena merupakan organisme prokariotik bersel satu yang berukuran mikroskopis.',

    taxonomy: {

      domain: 'Bacteria',

      kingdom: 'Bacteria',

      phylum: 'Pseudomonadota (Proteobacteria)',

      class: 'Gammaproteobacteria',

      order: 'Enterobacterales',

      family: 'Enterobacteriaceae',

      genus: 'Escherichia',

      species: 'Escherichia coli',

    },

  },


  /* =======================================================
05. HEWAN — IKAN MAS
  ======================================================= */

  {

    id: 'ikan-mas',

    name: 'Ikan Mas',

    scientificName: 'Cyprinus carpio',

    category: 'Hewan',

    kingdom: 'Animalia',

    visual: 'fish',

    specimenMeta: {
      code: 'SPECIMEN · PIS-005',
      depthClass: 'sq-3d-depth-2',
      motionClass: 'sq-water-flow',
      finMotionClass: 'sq-float-gentle',
    },

    description:
      'Ikan mas merupakan ikan air tawar yang memiliki tubuh bersisik dan bergerak menggunakan sirip. Ikan ini banyak ditemukan di perairan tawar dan dibudidayakan sebagai ikan konsumsi.',

    habitat:
      'Sungai, danau, kolam, dan perairan tawar lainnya.',

    characteristics: [

      'Bernapas menggunakan insang.',

      'Memiliki sirip untuk berenang.',

      'Tubuh dilapisi sisik.',

      'Termasuk hewan vertebrata.',

      'Berkembang biak dengan bertelur.',

    ],

    reproduction:
      'Berkembang biak secara seksual dan umumnya bertelur (ovipar).',

    nutrition:
      'Memakan berbagai bahan organik, tumbuhan air, dan organisme kecil.',

    ecologicalRole:
      'Menjadi bagian dari rantai makanan di ekosistem perairan tawar.',

    classificationReason:
      'Ikan mas termasuk Animalia karena merupakan organisme multiseluler yang memperoleh makanan dari organisme lain, dapat bergerak, dan memiliki struktur organ tubuh hewan.',

    taxonomy: {

      domain: 'Eukaryota',

      kingdom: 'Animalia',

      phylum: 'Chordata',

      class: 'Actinopterygii',

      order: 'Cypriniformes',

      family: 'Cyprinidae',

      genus: 'Cyprinus',

      species: 'Cyprinus carpio',

    },

  },


  /* =======================================================
06. TUMBUHAN — POHON MANGGA
  ======================================================= */

  {

    id: 'pohon-mangga',

    name: 'Pohon Mangga',

    scientificName: 'Mangifera indica',

    category: 'Tumbuhan',

    kingdom: 'Plantae',

    visual: 'plant',

    specimenMeta: {
      code: 'SPECIMEN · ANA-006',
      depthClass: 'sq-3d-depth-2',
      motionClass: 'sq-float-gentle',
      leafMotionClass: 'sq-float-gentle sq-float-delay-2',
    },

    description:
      'Pohon mangga merupakan tumbuhan berbiji yang menghasilkan buah mangga. Pohon ini memiliki batang berkayu, akar, daun, bunga, dan buah.',

    habitat:
      'Kebun, pekarangan, dan daerah beriklim tropis.',

    characteristics: [

      'Memiliki klorofil.',

      'Memiliki akar, batang, dan daun.',

      'Batangnya berkayu.',

      'Termasuk tumbuhan berbiji tertutup.',

      'Menghasilkan bunga dan buah.',

    ],

    reproduction:
      'Berkembang biak melalui bunga, penyerbukan, dan pembentukan biji.',

    nutrition:
      'Membuat makanan sendiri melalui fotosintesis.',

    ecologicalRole:
      'Menjadi produsen serta menyediakan makanan dan tempat berlindung bagi berbagai organisme.',

    classificationReason:
      'Pohon mangga termasuk Kingdom Plantae karena memiliki klorofil, melakukan fotosintesis, dan memiliki struktur tubuh tumbuhan.',

    taxonomy: {

      domain: 'Eukaryota',

      kingdom: 'Plantae',

      division: 'Magnoliophyta',

      class: 'Magnoliopsida',

      order: 'Sapindales',

      family: 'Anacardiaceae',

      genus: 'Mangifera',

      species: 'Mangifera indica',

    },

  },


  /* =======================================================
07. JAMUR — JAMUR KANCING
  ======================================================= */

  {

    id: 'jamur-kancing',

    name: 'Jamur Kancing',

    scientificName: 'Agaricus bisporus',

    category: 'Jamur',

    kingdom: 'Fungi',

    visual: 'mushroom',

    specimenMeta: {
      code: 'SPECIMEN · FUN-007',
      depthClass: 'sq-3d-depth-2',
      motionClass: 'sq-float-gentle',
      sporeMotionClass: 'sq-star-sparkle',
    },

    description:
      'Jamur kancing merupakan jamur yang memiliki tudung berbentuk bulat menyerupai kancing. Jamur ini banyak dibudidayakan sebagai bahan pangan.',

    habitat:
      'Media tanam kaya bahan organik dengan kelembapan dan kondisi lingkungan yang sesuai.',

    characteristics: [

      'Tidak memiliki klorofil.',

      'Tidak melakukan fotosintesis.',

      'Memiliki struktur hifa dan miselium.',

      'Memperoleh nutrisi dengan cara absorpsi.',

      'Menghasilkan spora untuk perkembangbiakan.',

    ],

    reproduction:
      'Berkembang biak menggunakan spora.',

    nutrition:
      'Memperoleh nutrisi dengan menguraikan bahan organik.',

    ecologicalRole:
      'Berperan dalam penguraian bahan organik.',

    classificationReason:
      'Jamur kancing termasuk Kingdom Fungi karena tidak memiliki klorofil, memiliki struktur hifa, dan memperoleh nutrisi melalui penyerapan bahan organik.',

    taxonomy: {

      domain: 'Eukaryota',

      kingdom: 'Fungi',

      division: 'Basidiomycota',

      class: 'Agaricomycetes',

      order: 'Agaricales',

      family: 'Agaricaceae',

      genus: 'Agaricus',

      species: 'Agaricus bisporus',

    },

  },


  /* =======================================================
08. MIKROORGANISME — BACILLUS SUBTILIS
  ======================================================= */

  {

    id: 'bacillus-subtilis',

    name: 'Bakteri Bacillus subtilis',

    scientificName: 'Bacillus subtilis',

    category: 'Mikroorganisme',

    kingdom: 'Bacteria',

    visual: 'bacteria',

    specimenMeta: {
      code: 'SPECIMEN · MIC-008',
      depthClass: 'sq-3d-depth-2',
      motionClass: 'sq-float-gentle',
      cellMotionClass: 'sq-anim-breathe',
    },

    description:
      'Bacillus subtilis merupakan bakteri berbentuk batang yang dapat ditemukan di tanah dan lingkungan. Bakteri ini mampu membentuk endospora untuk membantu bertahan dalam kondisi lingkungan yang kurang menguntungkan.',

    habitat:
      'Tanah, bahan organik, dan lingkungan alami lainnya.',

    characteristics: [

      'Berukuran mikroskopis.',

      'Berbentuk batang.',

      'Termasuk organisme prokariotik.',

      'Dapat membentuk endospora.',

      'Umumnya berkembang biak dengan pembelahan biner.',

    ],

    reproduction:
      'Berkembang biak secara aseksual melalui pembelahan biner.',

    nutrition:
      'Memperoleh nutrisi dari bahan organik di lingkungan.',

    ecologicalRole:
      'Beberapa strain berperan dalam penguraian bahan organik dan siklus unsur hara.',

    classificationReason:
      'Bacillus subtilis termasuk kelompok Bacteria karena merupakan organisme prokariotik bersel satu yang berukuran mikroskopis.',

    taxonomy: {

      domain: 'Bacteria',

      kingdom: 'Bacteria',

      phylum: 'Bacillota',

      class: 'Bacilli',

      order: 'Bacillales',

      family: 'Bacillaceae',

      genus: 'Bacillus',

      species: 'Bacillus subtilis',

    },

  },


  /* =======================================================
09. HEWAN — KUCING
  ======================================================= */

  {

    id: 'kucing',

    name: 'Kucing Domestik',

    scientificName: 'Felis catus',

    category: 'Hewan',

    kingdom: 'Animalia',

    visual: 'mammal',

    specimenMeta: {
      code: 'SPECIMEN · MAM-009',
      depthClass: 'sq-3d-depth-2',
      motionClass: 'sq-float-gentle',
      coatMotionClass: 'sq-anim-breathe',
    },

    description:
      'Kucing merupakan hewan mamalia yang banyak hidup berdampingan dengan manusia. Kucing memiliki rambut, bernapas dengan paru-paru, dan menyusui anaknya.',

    habitat:
      'Rumah, permukiman manusia, dan lingkungan lainnya.',

    characteristics: [

      'Memiliki tulang belakang.',

      'Tubuh ditutupi rambut.',

      'Bernapas menggunakan paru-paru.',

      'Betina memiliki kelenjar susu.',

      'Termasuk hewan berdarah panas.',

    ],

    reproduction:
      'Berkembang biak secara seksual dan melahirkan (vivipar).',

    nutrition:
      'Termasuk karnivora obligat yang membutuhkan nutrisi dari jaringan hewan.',

    ecologicalRole:
      'Menjadi predator bagi beberapa hewan kecil dan bagian dari hubungan makan dalam ekosistem.',

    classificationReason:
      'Kucing termasuk Animalia dan kelas Mammalia karena memiliki tulang belakang, rambut, bernapas dengan paru-paru, serta menyusui anaknya.',

    taxonomy: {

      domain: 'Eukaryota',

      kingdom: 'Animalia',

      phylum: 'Chordata',

      class: 'Mammalia',

      order: 'Carnivora',

      family: 'Felidae',

      genus: 'Felis',

      species: 'Felis catus',

    },

  },


  /* =======================================================
10. TUMBUHAN — BUNGA MATAHARI
  ======================================================= */

  {

    id: 'bunga-matahari',

    name: 'Bunga Matahari',

    scientificName: 'Helianthus annuus',

    category: 'Tumbuhan',

    kingdom: 'Plantae',

    visual: 'plant',

    specimenMeta: {
      code: 'SPECIMEN · AST-010',
      depthClass: 'sq-3d-depth-2',
      motionClass: 'sq-float-gentle',
      leafMotionClass: 'sq-float-gentle sq-float-delay-1',
    },

    description:
      'Bunga matahari merupakan tumbuhan berbunga yang memiliki bunga majemuk dengan bagian tengah berbentuk cakram dan bagian luar berupa bunga pita berwarna kuning.',

    habitat:
      'Kebun, ladang, dan area terbuka yang mendapatkan cahaya matahari.',

    characteristics: [

      'Memiliki akar, batang, dan daun.',

      'Memiliki klorofil.',

      'Menghasilkan bunga.',

      'Termasuk tumbuhan berbiji tertutup.',

      'Memiliki biji yang dapat dimanfaatkan sebagai bahan pangan.',

    ],

    reproduction:
      'Berkembang biak secara generatif melalui bunga dan biji.',

    nutrition:
      'Membuat makanan sendiri melalui fotosintesis.',

    ecologicalRole:
      'Menghasilkan nektar dan serbuk sari yang dapat dimanfaatkan oleh beberapa serangga penyerbuk.',

    classificationReason:
      'Bunga matahari termasuk Kingdom Plantae karena memiliki klorofil dan dapat menghasilkan makanan melalui fotosintesis.',

    taxonomy: {

      domain: 'Eukaryota',

      kingdom: 'Plantae',

      division: 'Magnoliophyta',

      class: 'Magnoliopsida',

      order: 'Asterales',

      family: 'Asteraceae',

      genus: 'Helianthus',

      species: 'Helianthus annuus',

    },

  },


  /* =======================================================
11. HEWAN — BURUNG MERPATI
  ======================================================= */

  {

    id: 'burung-merpati',

    name: 'Burung Merpati',

    scientificName: 'Columba livia',

    category: 'Hewan',

    kingdom: 'Animalia',

    visual: 'bird',

    specimenMeta: {
      code: 'SPECIMEN · AVE-011',
      depthClass: 'sq-3d-depth-2',
      motionClass: 'sq-float-gentle',
      wingMotionClass: 'sq-anim-breathe',
    },

    description:
      'Burung merpati merupakan hewan vertebrata yang memiliki bulu, sayap, dan paruh. Burung ini dapat terbang dan sering dijumpai di berbagai lingkungan yang berdekatan dengan manusia.',

    habitat:
      'Perkotaan, taman, permukiman, dan daerah berbatu.',

    characteristics: [

      'Tubuh ditutupi bulu.',

      'Memiliki sepasang sayap.',

      'Memiliki paruh dan dua kaki.',

      'Bernapas menggunakan paru-paru.',

      'Berkembang biak dengan bertelur.',

    ],

    reproduction:
      'Berkembang biak secara seksual dan bertelur (ovipar).',

    nutrition:
      'Memakan biji-bijian dan bahan makanan lainnya.',

    ecologicalRole:
      'Menjadi bagian dari rantai makanan dan dapat membantu penyebaran biji pada kondisi tertentu.',

    classificationReason:
      'Burung merpati termasuk Animalia dan kelas Aves karena memiliki bulu, sayap, paruh, dan berkembang biak dengan bertelur.',

    taxonomy: {

      domain: 'Eukaryota',

      kingdom: 'Animalia',

      phylum: 'Chordata',

      class: 'Aves',

      order: 'Columbiformes',

      family: 'Columbidae',

      genus: 'Columba',

      species: 'Columba livia',

    },

  },


  /* =======================================================
12. TUMBUHAN — SUPLIR
  ======================================================= */

  {

    id: 'suplir',

    name: 'Tumbuhan Suplir',

    scientificName: 'Adiantum capillus-veneris',

    category: 'Tumbuhan',

    kingdom: 'Plantae',

    visual: 'fern',

    specimenMeta: {
      code: 'SPECIMEN · PTE-012',
      depthClass: 'sq-3d-depth-2',
      motionClass: 'sq-float-gentle',
      frondMotionClass: 'sq-float-gentle sq-float-delay-2',
    },

    description:
      'Suplir merupakan tumbuhan paku yang memiliki daun berbentuk khas dan berkembang biak menggunakan spora. Tumbuhan ini sering ditemukan di tempat yang lembap dan teduh.',

    habitat:
      'Tempat lembap, celah batu, dan lingkungan yang relatif teduh.',

    characteristics: [

      'Memiliki akar, batang, dan daun.',

      'Tidak menghasilkan bunga dan biji.',

      'Berkembang biak menggunakan spora.',

      'Memiliki jaringan pembuluh.',

      'Bagian penghasil spora terdapat pada bagian bawah daun.',

    ],

    reproduction:
      'Berkembang biak menggunakan spora dan mengalami pergiliran keturunan.',

    nutrition:
      'Membuat makanan sendiri melalui fotosintesis.',

    ecologicalRole:
      'Menjadi bagian dari vegetasi bawah dan membantu menjaga kondisi lingkungan mikro pada habitat lembap.',

    classificationReason:
      'Suplir termasuk Kingdom Plantae karena melakukan fotosintesis dan memiliki struktur tubuh tumbuhan. Suplir dikelompokkan ke dalam tumbuhan paku karena berkembang biak menggunakan spora.',

    taxonomy: {

      domain: 'Eukaryota',

      kingdom: 'Plantae',

      division: 'Pteridophyta',

      class: 'Polypodiopsida',

      order: 'Polypodiales',

      family: 'Pteridaceae',

      genus: 'Adiantum',

      species: 'Adiantum capillus-veneris',

    },

  },


];


/* =========================================================
04. INTERNAL DATA UTILITIES
========================================================= */

function normalizeText(value) {

  return String(value ?? '')

    .normalize('NFD')

    .replace(/[\u0300-\u036f]/g, '')

    .trim()

    .toLowerCase();

}


function cloneOrganism(organism) {

  if (!organism) {

    return null;

  }


  return {

    ...organism,

    specimenMeta: organism.specimenMeta
      ? { ...organism.specimenMeta }
      : null,

    characteristics: [

      ...(organism.characteristics ?? []),

    ],


    taxonomy: {

      ...(organism.taxonomy ?? {}),

    },

  };

}


/* =========================================================
05. GET ORGANISM BY ID
========================================================= */

/**
 * Mengambil satu organisme berdasarkan ID.
 *
 * @param {string} organismId
 * @returns {Object|null}
 */

export function getOrganismById(organismId) {

  const organism = ORGANISMS.find(

    (item) => item.id === organismId

  );


  return cloneOrganism(organism);

}


/* =========================================================
06. GET ALL ORGANISMS
========================================================= */

/**
 * Mengambil seluruh koleksi organisme.
 *
 * @returns {Array}
 */

export function getAllOrganisms() {

  return ORGANISMS.map(cloneOrganism);

}


/* =========================================================
07. GET ORGANISMS BY CATEGORY
========================================================= */

/**
 * Mengambil organisme berdasarkan kelompok.
 *
 * Category:
 * Hewan
 * Tumbuhan
 * Jamur
 * Mikroorganisme
 *
 * @param {string} category
 * @returns {Array}
 */

export function getOrganismsByCategory(category) {

  const normalizedCategory = normalizeText(category);


  if (

    !normalizedCategory ||

    normalizedCategory === 'semua'

  ) {

    return getAllOrganisms();

  }


  return ORGANISMS

    .filter((organism) => {

      return (

        normalizeText(organism.category) ===

        normalizedCategory

      );

    })

    .map(cloneOrganism);

}


/* =========================================================
08. SEARCH ORGANISMS
========================================================= */

/**
 * Mencari organisme berdasarkan:
 * Nama Indonesia
 * Nama ilmiah
 * Kategori
 * Kingdom
 * Habitat
 *
 * @param {string} query
 * @returns {Array}
 */

export function searchOrganisms(query) {

  const searchQuery = normalizeText(query);


  if (!searchQuery) {

    return getAllOrganisms();

  }


  return ORGANISMS

    .filter((organism) => {

      const searchableFields = [

        organism.name,

        organism.scientificName,

        organism.category,

        organism.kingdom,

        organism.habitat,

      ];


      return searchableFields.some((field) => {

        return normalizeText(field).includes(

          searchQuery

        );

      });

    })

    .map(cloneOrganism);

}


/* =========================================================
09. GET ORGANISM TAXONOMY
========================================================= */

/**
 * Mengambil informasi klasifikasi taksonomi.
 *
 * @param {string} organismId
 * @returns {Object|null}
 */

export function getOrganismTaxonomy(organismId) {

  const organism = ORGANISMS.find(

    (item) => item.id === organismId

  );


  if (!organism) {

    return null;

  }


  return {

    ...organism.taxonomy,

  };

}


/* =========================================================
10. GET ORGANISM CHARACTERISTICS
========================================================= */

/**
 * Mengambil karakteristik organisme.
 *
 * @param {string} organismId
 * @returns {Array}
 */

export function getOrganismCharacteristics(organismId) {

  const organism = ORGANISMS.find(

    (item) => item.id === organismId

  );


  return organism

    ? [...organism.characteristics]

    : [];

}


/* =========================================================
11. GET CATEGORY STATISTICS
========================================================= */

/**
 * Menghitung jumlah organisme setiap kategori.
 *
 * @returns {Array}
 */

export function getOrganismCategoryStatistics() {

  return ORGANISM_CATEGORIES.map((category) => {

    const total = ORGANISMS.filter(

      (organism) => {

        return organism.category === category.name;

      }

    ).length;


    return {

      id: category.id,

      name: category.name,

      total,

    };

  });

}


/* =========================================================
12. GET DATASET STATISTICS
========================================================= */

/**
 * Menghitung ringkasan koleksi organisme.
 *
 * @returns {Object}
 */

export function getOrganismStatistics() {

  return {

    totalOrganisms: ORGANISMS.length,

    totalCategories: ORGANISM_CATEGORIES.length,

    categories: getOrganismCategoryStatistics(),

  };

}


/* =========================================================
13. DATA VALIDATION
========================================================= */

/**
 * Memeriksa kelengkapan dan konsistensi data.
 *
 * @returns {Object}
 */

export function validateOrganismData() {

  const errors = [];

  const warnings = [];


  const validCategories = ORGANISM_CATEGORIES.map(

    (category) => category.name

  );


  const validVisuals = [

    'plant',

    'butterfly',

    'mushroom',

    'fish',

    'bird',

    'mammal',

    'bacteria',

    'fern',

  ];


  const usedIds = new Set();


  ORGANISMS.forEach((organism, index) => {

    const itemNumber = index + 1;


    /* Unique ID */

    if (usedIds.has(organism.id)) {

      errors.push(

        `ID organisme "${organism.id}" digunakan lebih dari sekali.`

      );

    }


    usedIds.add(organism.id);


    /* Required fields */

    const requiredFields = [

      'id',

      'name',

      'scientificName',

      'category',

      'kingdom',

      'visual',

      'description',

      'habitat',

    ];


    requiredFields.forEach((field) => {

      if (

        !organism[field] ||

        String(organism[field]).trim() === ''

      ) {

        errors.push(

          `Data nomor ${itemNumber} belum memiliki ${field}.`

        );

      }

    });


    /* Category validation */

    if (

      !validCategories.includes(organism.category)

    ) {

      errors.push(

        `Kategori "${organism.category}" pada ${organism.id} tidak valid.`

      );

    }


    /* Visual validation */

    if (

      !validVisuals.includes(organism.visual)

    ) {

      errors.push(

        `Visual "${organism.visual}" pada ${organism.id} tidak didukung.`

      );

    }


    /* Characteristics validation */

    if (

      !Array.isArray(organism.characteristics) ||

      organism.characteristics.length === 0

    ) {

      warnings.push(

        `Karakteristik ${organism.name} belum lengkap.`

      );

    }


    /* Taxonomy validation */

    if (

      !organism.taxonomy ||

      typeof organism.taxonomy !== 'object'

    ) {

      warnings.push(

        `Taksonomi ${organism.name} belum tersedia.`

      );

    }

    else if (!organism.taxonomy.kingdom) {

      warnings.push(

        `Kingdom ${organism.name} belum tersedia di data taksonomi.`

      );

    }

  });


  return {

    valid: errors.length === 0,

    totalOrganisms: ORGANISMS.length,

    totalCategories: ORGANISM_CATEGORIES.length,

    errors,

    warnings,

  };

}


/* =========================================================
14. END OF ORGANISM DATABASE
========================================================= */