/* =========================================================
   SCIQUEST 7
   DATA EKOSISTEM DAN KEANEKARAGAMAN HAYATI

   File: src/data/data-ekosistem.js

   Berisi:
1. Data peta ekosistem
2. Data komponen biotik dan abiotik
3. Data jaring-jaring makanan
4. Data simulasi perubahan lingkungan

========================================================= */


/* =========================================================
1. DATASET INFORMATION
========================================================= */

export const ECOSYSTEM_DATASET_INFO = {
  title: 'Ekologi dan Keanekaragaman Hayati',

  description:
    'Kumpulan data pembelajaran tentang ekosistem, komponen penyusun lingkungan, interaksi antarmakhluk hidup, dan perubahan lingkungan.',

  subject: 'Ilmu Pengetahuan Alam',

  grade: 'VII SMP',

  language: 'Indonesia',

  version: '1.0.0',

  lastUpdated: '2026-12-06',

  totalEcosystems: 6,

  totalComponents: 16,

  totalFoodWebs: 3,

  totalEnvironmentScenarios: 3
};


/* =========================================================
2. ECOSYSTEM MAP DATA

   Digunakan oleh:
   src/features/ekologi/peta-ekosistem.js

   mapPosition menggunakan koordinat persentase:
   x = posisi horizontal
   y = posisi vertikal
========================================================= */

export const ECOSYSTEMS = [

  /* -------------------------------------------------------
1. HUTAN HUJAN TROPIS
  ------------------------------------------------------- */

  {
    id: 'hutan-hujan-tropis',

    name: 'Hutan Hujan Tropis',

    type: 'Ekosistem Darat',

    visual: '🌳',

    description:
      'Hutan hujan tropis merupakan ekosistem darat yang memiliki curah hujan tinggi, suhu relatif hangat, dan keanekaragaman organisme yang sangat beragam. Vegetasi yang rapat membentuk berbagai lapisan tempat hidup bagi tumbuhan, hewan, dan organisme lainnya.',

    location:
      'Wilayah tropis, termasuk Indonesia',

    climate:
      'Hangat, lembap, dan memiliki curah hujan tinggi',

    organisms: [
      'Pohon meranti',
      'Orangutan',
      'Burung rangkong',
      'Harimau',
      'Kupu-kupu',
      'Jamur'
    ],

    characteristics: [
      'Memiliki pepohonan yang lebat dan berlapis.',
      'Mendapatkan curah hujan relatif tinggi sepanjang tahun.',
      'Memiliki banyak jenis flora dan fauna.',
      'Memiliki interaksi organisme yang kompleks.'
    ],

    mapPosition: {
      x: 19,
      y: 40
    }
  },


  /* -------------------------------------------------------
2. EKOSISTEM SAWAH
  ------------------------------------------------------- */

  {
    id: 'ekosistem-sawah',

    name: 'Ekosistem Sawah',

    type: 'Ekosistem Buatan',

    visual: '🌾',

    description:
      'Sawah merupakan ekosistem buatan yang dikelola manusia untuk kegiatan pertanian, terutama budidaya padi. Di dalamnya terdapat tanaman padi, hewan, mikroorganisme, air, tanah, dan berbagai organisme yang saling berinteraksi.',

    location:
      'Wilayah pertanian dan pedesaan',

    climate:
      'Umumnya mendapat sinar matahari dan pasokan air untuk pertumbuhan padi',

    organisms: [
      'Padi',
      'Belalang',
      'Katak',
      'Tikus',
      'Burung pipit',
      'Ular',
      'Jamur'
    ],

    characteristics: [
      'Dikelola manusia untuk kegiatan pertanian.',
      'Memiliki tanaman utama berupa padi.',
      'Membutuhkan air, tanah, cahaya matahari, dan udara.',
      'Memiliki hubungan makan dan dimakan antarmakhluk hidup.'
    ],

    mapPosition: {
      x: 43,
      y: 57
    }
  },


  /* -------------------------------------------------------
3. EKOSISTEM SUNGAI
  ------------------------------------------------------- */

  {
    id: 'ekosistem-sungai',

    name: 'Ekosistem Sungai',

    type: 'Ekosistem Air Tawar',

    visual: '🏞️',

    description:
      'Sungai merupakan ekosistem perairan mengalir yang menjadi tempat hidup berbagai organisme. Kondisi air, arus, kedalaman, cahaya, dan ketersediaan oksigen dapat memengaruhi jenis organisme yang hidup di dalamnya.',

    location:
      'Aliran air tawar di wilayah daratan',

    climate:
      'Dipengaruhi curah hujan, suhu, dan kondisi wilayah aliran sungai',

    organisms: [
      'Ikan air tawar',
      'Udang sungai',
      'Larva serangga',
      'Tumbuhan air',
      'Alga',
      'Bakteri'
    ],

    characteristics: [
      'Air mengalir dari bagian hulu menuju hilir.',
      'Memiliki arus dan kedalaman yang bervariasi.',
      'Menjadi habitat organisme air tawar.',
      'Dipengaruhi kondisi daerah aliran sungai.'
    ],

    mapPosition: {
      x: 72,
      y: 48
    }
  },


  /* -------------------------------------------------------
4. EKOSISTEM DANAU
  ------------------------------------------------------- */

  {
    id: 'ekosistem-danau',

    name: 'Ekosistem Danau',

    type: 'Ekosistem Air Tawar',

    visual: '🦆',

    description:
      'Danau merupakan ekosistem perairan tawar yang relatif tenang dan dikelilingi daratan. Danau menjadi habitat bagi berbagai organisme, seperti ikan, plankton, tumbuhan air, dan burung air.',

    location:
      'Cekungan daratan yang terisi air',

    climate:
      'Dipengaruhi suhu, kedalaman air, cahaya, dan kondisi wilayah sekitarnya',

    organisms: [
      'Ikan',
      'Fitoplankton',
      'Zooplankton',
      'Teratai',
      'Burung air',
      'Bakteri pengurai'
    ],

    characteristics: [
      'Memiliki air yang relatif tidak mengalir.',
      'Kedalaman dan luas permukaan bervariasi.',
      'Menjadi habitat organisme air tawar.',
      'Memiliki zona dengan intensitas cahaya berbeda.'
    ],

    mapPosition: {
      x: 84,
      y: 70
    }
  },


  /* -------------------------------------------------------
5. EKOSISTEM PANTAI
  ------------------------------------------------------- */

  {
    id: 'ekosistem-pantai',

    name: 'Ekosistem Pantai',

    type: 'Ekosistem Pesisir',

    visual: '🏖️',

    description:
      'Pantai merupakan wilayah pertemuan antara daratan dan laut. Ekosistem pantai memiliki kondisi lingkungan yang dipengaruhi pasang surut, gelombang, angin, cahaya matahari, dan kadar garam.',

    location:
      'Wilayah perbatasan daratan dan laut',

    climate:
      'Dipengaruhi kondisi pesisir, angin laut, dan pasang surut',

    organisms: [
      'Kepiting',
      'Kerang',
      'Burung pantai',
      'Ganggang',
      'Ikan kecil',
      'Mangrove'
    ],

    characteristics: [
      'Dipengaruhi gelombang dan pasang surut air laut.',
      'Memiliki organisme yang beradaptasi dengan lingkungan pesisir.',
      'Kadar garam air dapat memengaruhi jenis organisme.',
      'Menjadi habitat berbagai organisme pesisir.'
    ],

    mapPosition: {
      x: 26,
      y: 79
    }
  },


  /* -------------------------------------------------------
6. EKOSISTEM PADANG RUMPUT
  ------------------------------------------------------- */

  {
    id: 'ekosistem-padang-rumput',

    name: 'Padang Rumput',

    type: 'Ekosistem Darat',

    visual: '🦌',

    description:
      'Padang rumput merupakan ekosistem darat yang didominasi tumbuhan rumput dan memiliki pepohonan yang relatif jarang. Ekosistem ini menjadi habitat bagi hewan pemakan tumbuhan serta berbagai predator.',

    location:
      'Wilayah daratan dengan dominasi vegetasi rumput',

    climate:
      'Bervariasi, bergantung pada jenis padang rumput dan wilayah geografis',

    organisms: [
      'Rumput',
      'Rusa',
      'Zebra',
      'Belalang',
      'Singa',
      'Elang'
    ],

    characteristics: [
      'Didominasi oleh tumbuhan rumput.',
      'Memiliki pepohonan yang relatif jarang.',
      'Menjadi habitat hewan herbivor dan karnivor.',
      'Kondisi curah hujan memengaruhi pertumbuhan vegetasi.'
    ],

    mapPosition: {
      x: 57,
      y: 20
    }
  }

];


/* =========================================================
3. ECOSYSTEM COMPONENTS DATA

   Digunakan oleh:
   src/features/ekologi/komponen-ekosistem.js

   type:
- biotik
- abiotik
========================================================= */

export const ECOSYSTEM_COMPONENTS = [

  /* =======================================================
     KOMPONEN BIOTIK
  ======================================================= */

  {
    id: 'tumbuhan',

    name: 'Tumbuhan',

    type: 'biotik',

    category: 'Produsen',

    icon: '🌿',

    description:
      'Tumbuhan merupakan organisme hidup yang umumnya dapat membuat makanan sendiri melalui proses fotosintesis.',

    role:
      'Berperan sebagai produsen dalam ekosistem karena mampu menghasilkan bahan organik yang menjadi sumber energi bagi organisme lain.',

    characteristics: [
      'Memiliki struktur sel.',
      'Tumbuh dan berkembang.',
      'Membutuhkan air, cahaya, dan unsur hara.',
      'Sebagian besar memiliki klorofil untuk fotosintesis.'
    ],

    examples: [
      'Padi',
      'Rumput',
      'Pohon mangga',
      'Teratai',
      'Pohon meranti'
    ],

    facts: [
      'Melalui fotosintesis, tumbuhan mengubah energi cahaya menjadi energi kimia yang tersimpan dalam bahan organik.'
    ]
  },


  {
    id: 'hewan',

    name: 'Hewan',

    type: 'biotik',

    category: 'Konsumen',

    icon: '🦋',

    description:
      'Hewan merupakan organisme hidup yang memperoleh energi dengan memakan organisme lain atau bahan organik.',

    role:
      'Berperan sebagai konsumen dalam rantai makanan dan membantu menjaga hubungan populasi organisme dalam ekosistem.',

    characteristics: [
      'Memerlukan makanan dari sumber lain.',
      'Dapat tumbuh dan berkembang.',
      'Memiliki kemampuan merespons rangsangan.',
      'Sebagian besar dapat bergerak aktif.'
    ],

    examples: [
      'Katak',
      'Burung',
      'Ikan',
      'Kupu-kupu',
      'Rusa',
      'Harimau'
    ],

    facts: [
      'Hewan dapat menempati tingkat konsumen yang berbeda bergantung pada jenis makanan yang dikonsumsinya.'
    ]
  },


  {
    id: 'manusia',

    name: 'Manusia',

    type: 'biotik',

    category: 'Konsumen dan pengelola lingkungan',

    icon: '🧑',

    description:
      'Manusia merupakan makhluk hidup yang berinteraksi dengan lingkungan dan organisme lain untuk memenuhi kebutuhan hidup.',

    role:
      'Memanfaatkan sumber daya alam, memengaruhi keseimbangan ekosistem, serta dapat melakukan upaya pelestarian lingkungan.',

    characteristics: [
      'Memerlukan makanan, air, dan udara.',
      'Tumbuh dan berkembang.',
      'Dapat berpikir dan mengambil keputusan.',
      'Berinteraksi dengan berbagai komponen lingkungan.'
    ],

    examples: [
      'Petani',
      'Nelayan',
      'Peneliti lingkungan',
      'Masyarakat sekitar hutan'
    ],

    facts: [
      'Aktivitas manusia dapat memberikan dampak positif maupun negatif terhadap keseimbangan ekosistem.'
    ]
  },


  {
    id: 'jamur',

    name: 'Jamur',

    type: 'biotik',

    category: 'Pengurai',

    icon: '🍄',

    description:
      'Jamur merupakan organisme yang tidak memiliki klorofil dan memperoleh nutrisi dengan menyerap zat organik dari lingkungannya.',

    role:
      'Sebagian jamur berperan sebagai pengurai yang membantu memecah bahan organik dari sisa organisme.',

    characteristics: [
      'Tidak memiliki klorofil.',
      'Memperoleh nutrisi melalui penyerapan.',
      'Dapat berkembang biak menggunakan spora.',
      'Hidup pada berbagai jenis habitat.'
    ],

    examples: [
      'Jamur tiram',
      'Jamur merang',
      'Rhizopus',
      'Agaricus'
    ],

    facts: [
      'Jamur pengurai membantu mengembalikan unsur hara ke lingkungan melalui proses penguraian bahan organik.'
    ]
  },


  {
    id: 'bakteri',

    name: 'Bakteri',

    type: 'biotik',

    category: 'Mikroorganisme',

    icon: '🦠',

    description:
      'Bakteri merupakan organisme mikroskopis bersel satu yang dapat ditemukan di tanah, air, tubuh organisme, dan berbagai lingkungan lainnya.',

    role:
      'Sebagian bakteri berperan dalam penguraian bahan organik dan daur ulang unsur hara.',

    characteristics: [
      'Umumnya berukuran mikroskopis.',
      'Tersusun atas satu sel.',
      'Memiliki bentuk sel yang beragam.',
      'Dapat ditemukan di berbagai habitat.'
    ],

    examples: [
      'Bacillus subtilis',
      'Bakteri pengurai tanah',
      'Bakteri pengurai bahan organik'
    ],

    facts: [
      'Tidak semua bakteri merugikan. Banyak bakteri memiliki peran penting dalam proses alami ekosistem.'
    ]
  },


  {
    id: 'alga',

    name: 'Alga',

    type: 'biotik',

    category: 'Produsen',

    icon: '🌱',

    description:
      'Alga merupakan organisme yang umumnya hidup di lingkungan perairan dan memiliki kemampuan fotosintesis.',

    role:
      'Menjadi produsen dalam ekosistem perairan dan dapat menjadi sumber makanan bagi berbagai organisme air.',

    characteristics: [
      'Banyak jenis hidup di air.',
      'Memiliki pigmen untuk fotosintesis.',
      'Dapat berupa organisme bersel satu maupun multiseluler.',
      'Menjadi bagian dari komunitas organisme perairan.'
    ],

    examples: [
      'Alga hijau',
      'Fitoplankton fotosintetik',
      'Spirogyra'
    ],

    facts: [
      'Fitoplankton fotosintetik merupakan salah satu produsen penting dalam banyak ekosistem perairan.'
    ]
  },


  {
    id: 'lumut',

    name: 'Lumut',

    type: 'biotik',

    category: 'Produsen',

    icon: '🌱',

    description:
      'Lumut merupakan tumbuhan sederhana yang umumnya tumbuh di tempat lembap dan dapat ditemukan pada permukaan tanah, batu, maupun batang pohon.',

    role:
      'Berperan sebagai produsen dan dapat membantu menjaga kelembapan serta mendukung pembentukan lingkungan mikro bagi organisme lain.',

    characteristics: [
      'Umumnya berukuran kecil.',
      'Sering ditemukan di tempat lembap.',
      'Tidak memiliki akar, batang, dan daun sejati.',
      'Berkembang biak menggunakan spora.'
    ],

    examples: [
      'Lumut daun',
      'Lumut hati',
      'Lumut tanduk'
    ],

    facts: [
      'Lumut dapat menjadi salah satu organisme pionir yang tumbuh pada permukaan baru dalam kondisi lingkungan tertentu.'
    ]
  },


  {
    id: 'serangga',

    name: 'Serangga',

    type: 'biotik',

    category: 'Konsumen',

    icon: '🦗',

    description:
      'Serangga merupakan kelompok hewan yang memiliki tubuh terbagi menjadi kepala, dada, dan perut serta tiga pasang kaki.',

    role:
      'Berperan dalam rantai makanan, penyerbukan, penguraian bahan organik, dan berbagai interaksi ekologi lainnya.',

    characteristics: [
      'Memiliki tiga pasang kaki.',
      'Tubuh terbagi menjadi tiga bagian utama.',
      'Sebagian memiliki sayap.',
      'Memiliki jenis makanan yang beragam.'
    ],

    examples: [
      'Belalang',
      'Kupu-kupu',
      'Lebah',
      'Kumbang',
      'Capung'
    ],

    facts: [
      'Sebagian serangga membantu proses penyerbukan tumbuhan berbunga.'
    ]
  },


  /* =======================================================
     KOMPONEN ABIOTIK
  ======================================================= */

  {
    id: 'air',

    name: 'Air',

    type: 'abiotik',

    category: 'Unsur lingkungan',

    icon: '💧',

    description:
      'Air merupakan komponen tak hidup yang sangat dibutuhkan organisme untuk menjalankan berbagai proses kehidupan.',

    role:
      'Menyediakan kebutuhan air bagi organisme, menjadi habitat organisme perairan, serta membantu berbagai proses biologis.',

    characteristics: [
      'Merupakan senyawa H₂O.',
      'Dapat ditemukan dalam bentuk cair, padat, dan gas.',
      'Menjadi bagian penting dari tubuh organisme.',
      'Memengaruhi kondisi habitat.'
    ],

    examples: [
      'Air sungai',
      'Air danau',
      'Air hujan',
      'Air tanah',
      'Air laut'
    ],

    facts: [
      'Ketersediaan dan kualitas air dapat memengaruhi kelangsungan hidup organisme dalam ekosistem.'
    ]
  },


  {
    id: 'cahaya-matahari',

    name: 'Cahaya Matahari',

    type: 'abiotik',

    category: 'Sumber energi',

    icon: '☀️',

    description:
      'Cahaya matahari merupakan sumber energi utama bagi banyak ekosistem dan berperan penting dalam proses fotosintesis.',

    role:
      'Menyediakan energi untuk fotosintesis serta memengaruhi suhu dan berbagai proses lingkungan.',

    characteristics: [
      'Merupakan sumber energi alami.',
      'Mendukung proses fotosintesis.',
      'Memengaruhi suhu lingkungan.',
      'Intensitasnya dapat berbeda di setiap habitat.'
    ],

    examples: [
      'Cahaya matahari pada hutan',
      'Cahaya matahari di sawah',
      'Cahaya matahari di permukaan danau'
    ],

    facts: [
      'Energi matahari menjadi sumber energi awal bagi sebagian besar rantai makanan melalui proses fotosintesis.'
    ]
  },


  {
    id: 'tanah',

    name: 'Tanah',

    type: 'abiotik',

    category: 'Media lingkungan',

    icon: '🟤',

    description:
      'Tanah merupakan lapisan permukaan bumi yang tersusun atas mineral, bahan organik, air, udara, dan organisme tanah.',

    role:
      'Menjadi media tumbuh tumbuhan, tempat hidup berbagai organisme, serta menyediakan unsur hara.',

    characteristics: [
      'Memiliki tekstur dan struktur yang beragam.',
      'Mengandung mineral dan bahan organik.',
      'Dapat menyimpan air.',
      'Menjadi habitat organisme tanah.'
    ],

    examples: [
      'Tanah humus',
      'Tanah berpasir',
      'Tanah liat',
      'Tanah kebun'
    ],

    facts: [
      'Kesuburan tanah berkaitan dengan kandungan unsur hara, bahan organik, struktur, dan kondisi lingkungan lainnya.'
    ]
  },


  {
    id: 'udara',

    name: 'Udara',

    type: 'abiotik',

    category: 'Campuran gas',

    icon: '💨',

    description:
      'Udara merupakan campuran berbagai gas yang menyelimuti bumi dan menjadi komponen penting bagi kehidupan.',

    role:
      'Menyediakan oksigen untuk respirasi organisme tertentu dan karbon dioksida untuk fotosintesis tumbuhan serta alga.',

    characteristics: [
      'Tersusun atas berbagai jenis gas.',
      'Mengandung nitrogen dan oksigen.',
      'Mengandung karbon dioksida dalam jumlah lebih kecil.',
      'Berperan dalam proses biologis dan cuaca.'
    ],

    examples: [
      'Udara di hutan',
      'Udara di pegunungan',
      'Udara di sekitar danau'
    ],

    facts: [
      'Komposisi udara dan kualitasnya dapat memengaruhi kehidupan organisme.'
    ]
  },


  {
    id: 'suhu',

    name: 'Suhu',

    type: 'abiotik',

    category: 'Faktor fisik',

    icon: '🌡️',

    description:
      'Suhu merupakan ukuran derajat panas atau dinginnya suatu lingkungan yang dapat memengaruhi aktivitas organisme.',

    role:
      'Memengaruhi metabolisme, pertumbuhan, aktivitas, dan persebaran organisme.',

    characteristics: [
      'Dapat diukur menggunakan termometer.',
      'Berbeda antara satu habitat dan habitat lainnya.',
      'Dapat berubah sepanjang hari.',
      'Memengaruhi proses kehidupan organisme.'
    ],

    examples: [
      'Suhu air sungai',
      'Suhu tanah',
      'Suhu udara hutan',
      'Suhu permukaan danau'
    ],

    facts: [
      'Setiap organisme memiliki rentang toleransi suhu tertentu untuk menjalankan proses kehidupannya.'
    ]
  },


  {
    id: 'kelembapan',

    name: 'Kelembapan',

    type: 'abiotik',

    category: 'Faktor fisik',

    icon: '🌫️',

    description:
      'Kelembapan merupakan banyaknya kandungan uap air di udara atau kondisi kadar air pada suatu lingkungan.',

    role:
      'Memengaruhi pertumbuhan tumbuhan, aktivitas organisme, dan kondisi habitat.',

    characteristics: [
      'Berkaitan dengan kandungan uap air.',
      'Dapat berubah akibat suhu dan kondisi cuaca.',
      'Berpengaruh terhadap penguapan.',
      'Memengaruhi organisme yang membutuhkan lingkungan lembap.'
    ],

    examples: [
      'Kelembapan hutan hujan',
      'Kelembapan tanah',
      'Kelembapan udara'
    ],

    facts: [
      'Lingkungan dengan kelembapan tinggi dapat mendukung kehidupan beberapa jenis jamur dan lumut.'
    ]
  },


  {
    id: 'mineral',

    name: 'Mineral dan Unsur Hara',

    type: 'abiotik',

    category: 'Zat anorganik',

    icon: '🪨',

    description:
      'Mineral dan unsur hara merupakan zat anorganik yang terdapat di tanah maupun air dan dibutuhkan organisme dalam jumlah tertentu.',

    role:
      'Mendukung pertumbuhan tumbuhan dan menjadi bagian dari proses daur materi dalam ekosistem.',

    characteristics: [
      'Berasal dari berbagai proses alami.',
      'Dapat ditemukan dalam tanah dan air.',
      'Diperlukan dalam jumlah dan bentuk tertentu.',
      'Ketersediaannya memengaruhi kesuburan lingkungan.'
    ],

    examples: [
      'Nitrogen',
      'Fosfor',
      'Kalium',
      'Kalsium',
      'Magnesium'
    ],

    facts: [
      'Unsur hara dapat kembali ke lingkungan melalui penguraian sisa organisme dan proses daur materi.'
    ]
  },


  {
    id: 'salinitas',

    name: 'Salinitas',

    type: 'abiotik',

    category: 'Faktor kimia',

    icon: '🌊',

    description:
      'Salinitas merupakan kadar garam terlarut dalam air yang menjadi salah satu faktor penting bagi organisme perairan.',

    role:
      'Memengaruhi keseimbangan cairan organisme serta menentukan jenis organisme yang dapat hidup pada lingkungan perairan.',

    characteristics: [
      'Berkaitan dengan konsentrasi garam terlarut.',
      'Berbeda antara perairan tawar, payau, dan laut.',
      'Memengaruhi persebaran organisme perairan.',
      'Dapat berubah karena kondisi lingkungan.'
    ],

    examples: [
      'Air laut',
      'Air payau di muara',
      'Air tawar'
    ],

    facts: [
      'Organisme air tawar dan air laut memiliki cara adaptasi yang berbeda terhadap kadar garam lingkungannya.'
    ]
  }

];


/* =========================================================
4. FOOD WEB DATA

   Digunakan oleh:
   src/features/ekologi/jaring-makanan.js

   PENTING:
   relationships.from = organisme yang menjadi makanan
   relationships.to   = organisme yang memakan

   Artinya arah panah menunjukkan aliran energi.
========================================================= */

export const FOOD_WEBS = [

  /* =======================================================
     FOOD WEB 1: EKOSISTEM SAWAH
  ======================================================= */

  {
    id: 'jaring-makanan-sawah',

    name: 'Jaring-Jaring Makanan Ekosistem Sawah',

    description:
      'Sawah memiliki hubungan makan dan dimakan yang melibatkan tumbuhan padi, serangga, katak, burung, ular, dan organisme pengurai.',

    organisms: [

      {
        id: 'padi',
        name: 'Padi',
        scientificName: 'Oryza sativa',
        role: 'produsen',
        icon: '🌾',

        position: {
          x: 16,
          y: 76
        },

        description:
          'Padi merupakan tumbuhan yang melakukan fotosintesis dan menjadi sumber makanan bagi beberapa organisme di sawah.',

        diet: 'Membuat makanan melalui fotosintesis.',

        facts: [
          'Padi menjadi sumber energi bagi beberapa konsumen tingkat pertama.'
        ]
      },


      {
        id: 'belalang-sawah',
        name: 'Belalang',
        scientificName: 'Orthoptera',

        role: 'konsumen',
        icon: '🦗',

        position: {
          x: 37,
          y: 43
        },

        description:
          'Belalang merupakan konsumen yang dapat memakan bagian tumbuhan seperti daun dan menjadi makanan bagi beberapa predator.',

        diet: 'Daun dan bagian tumbuhan lainnya.',

        facts: [
          'Belalang merupakan contoh konsumen tingkat pertama ketika memakan tumbuhan.'
        ]
      },


      {
        id: 'tikus-sawah',
        name: 'Tikus Sawah',
        scientificName: 'Rattus argentiventer',

        role: 'konsumen',
        icon: '🐀',

        position: {
          x: 37,
          y: 79
        },

        description:
          'Tikus sawah merupakan salah satu konsumen yang dapat memakan padi dan biji-bijian.',

        diet: 'Biji, padi, dan bagian tumbuhan.',

        facts: [
          'Populasi tikus sawah dapat memengaruhi hasil pertanian.'
        ]
      },


      {
        id: 'katak-sawah',
        name: 'Katak',
        scientificName: 'Anura',

        role: 'konsumen',
        icon: '🐸',

        position: {
          x: 61,
          y: 28
        },

        description:
          'Katak merupakan hewan pemakan berbagai hewan kecil, termasuk serangga.',

        diet: 'Serangga dan hewan kecil lainnya.',

        facts: [
          'Katak dapat membantu mengendalikan populasi serangga di lingkungan sawah.'
        ]
      },


      {
        id: 'burung-pipit',
        name: 'Burung Pipit',
        scientificName: 'Lonchura',

        role: 'konsumen',
        icon: '🐦',

        position: {
          x: 63,
          y: 66
        },

        description:
          'Burung pipit merupakan konsumen yang dapat memakan biji-bijian dan bagian tumbuhan tertentu.',

        diet: 'Biji-bijian dan bahan makanan lainnya.',

        facts: [
          'Burung pipit termasuk organisme yang dapat memanfaatkan biji padi sebagai sumber makanan.'
        ]
      },


      {
        id: 'ular-sawah',
        name: 'Ular Sawah',
        scientificName: 'Serpentes',

        role: 'konsumen',
        icon: '🐍',

        position: {
          x: 84,
          y: 38
        },

        description:
          'Ular merupakan predator yang dapat memangsa katak dan tikus bergantung pada jenis serta ukuran tubuhnya.',

        diet: 'Katak dan beberapa hewan kecil.',

        facts: [
          'Ular dapat berperan dalam mengendalikan populasi hewan yang menjadi mangsanya.'
        ]
      },


      {
        id: 'elang-sawah',
        name: 'Elang',
        scientificName: 'Accipitridae',

        role: 'konsumen',
        icon: '🦅',

        position: {
          x: 85,
          y: 77
        },

        description:
          'Elang merupakan burung pemangsa yang dapat memangsa berbagai hewan kecil, termasuk tikus dan ular tertentu.',

        diet: 'Tikus, ular, dan hewan kecil lainnya.',

        facts: [
          'Elang dapat berperan sebagai predator tingkat tinggi dalam suatu jaring-jaring makanan.'
        ]
      },


      {
        id: 'pengurai-sawah',
        name: 'Jamur dan Bakteri',
        scientificName: 'Berbagai kelompok pengurai',

        role: 'pengurai',
        icon: '🍄',

        position: {
          x: 52,
          y: 91
        },

        description:
          'Jamur dan bakteri pengurai memecah sisa organisme dan bahan organik yang telah mati.',

        diet: 'Bahan organik dan sisa organisme.',

        facts: [
          'Hasil penguraian membantu mengembalikan unsur hara ke lingkungan.'
        ]
      }

    ],


    relationships: [

      {
        from: 'padi',
        to: 'belalang-sawah',
        label: 'dimakan oleh'
      },

      {
        from: 'padi',
        to: 'tikus-sawah',
        label: 'dimakan oleh'
      },

      {
        from: 'padi',
        to: 'burung-pipit',
        label: 'bijinya dimakan oleh'
      },

      {
        from: 'belalang-sawah',
        to: 'katak-sawah',
        label: 'dimakan oleh'
      },

      {
        from: 'belalang-sawah',
        to: 'burung-pipit',
        label: 'dapat dimakan oleh'
      },

      {
        from: 'katak-sawah',
        to: 'ular-sawah',
        label: 'dimakan oleh'
      },

      {
        from: 'tikus-sawah',
        to: 'ular-sawah',
        label: 'dapat dimakan oleh'
      },

      {
        from: 'tikus-sawah',
        to: 'elang-sawah',
        label: 'dimakan oleh'
      },

      {
        from: 'ular-sawah',
        to: 'elang-sawah',
        label: 'dapat dimakan oleh'
      },

      {
        from: 'padi',
        to: 'pengurai-sawah',
        label: 'sisa organiknya diuraikan oleh'
      },

      {
        from: 'belalang-sawah',
        to: 'pengurai-sawah',
        label: 'sisa tubuhnya diuraikan oleh'
      },

      {
        from: 'katak-sawah',
        to: 'pengurai-sawah',
        label: 'sisa tubuhnya diuraikan oleh'
      },

      {
        from: 'tikus-sawah',
        to: 'pengurai-sawah',
        label: 'sisa tubuhnya diuraikan oleh'
      }

    ]
  },


  /* =======================================================
     FOOD WEB 2: EKOSISTEM HUTAN
  ======================================================= */

  {
    id: 'jaring-makanan-hutan',

    name: 'Jaring-Jaring Makanan Ekosistem Hutan',

    description:
      'Hutan memiliki hubungan makanan yang melibatkan tumbuhan, herbivor, karnivor, dan pengurai. Setiap organisme berperan dalam menjaga keseimbangan ekosistem.',

    organisms: [

      {
        id: 'daun-pohon',
        name: 'Daun Pohon',
        scientificName: 'Vegetasi hutan',

        role: 'produsen',
        icon: '🌳',

        position: {
          x: 15,
          y: 40
        },

        description:
          'Daun pohon merupakan bagian tumbuhan yang dapat melakukan fotosintesis dan menjadi sumber makanan bagi beberapa herbivor.',

        diet: 'Membuat makanan melalui fotosintesis.',

        facts: [
          'Tumbuhan merupakan dasar aliran energi pada jaring-jaring makanan.'
        ]
      },


      {
        id: 'rumput-hutan',
        name: 'Rumput Hutan',
        scientificName: 'Vegetasi rumput',

        role: 'produsen',
        icon: '🌱',

        position: {
          x: 15,
          y: 78
        },

        description:
          'Rumput merupakan tumbuhan produsen yang dapat menjadi sumber makanan bagi hewan herbivor.',

        diet: 'Membuat makanan melalui fotosintesis.',

        facts: [
          'Rumput dapat menjadi sumber pakan bagi berbagai herbivor.'
        ]
      },


      {
        id: 'ulat-hutan',
        name: 'Ulat',
        scientificName: 'Larva Lepidoptera',

        role: 'konsumen',
        icon: '🐛',

        position: {
          x: 39,
          y: 27
        },

        description:
          'Ulat merupakan tahap larva dari beberapa jenis serangga dan dapat memakan daun tumbuhan.',

        diet: 'Daun dan bagian tumbuhan.',

        facts: [
          'Ulat dapat menjadi makanan bagi burung pemakan serangga.'
        ]
      },


      {
        id: 'rusa-hutan',
        name: 'Rusa',
        scientificName: 'Cervidae',

        role: 'konsumen',
        icon: '🦌',

        position: {
          x: 39,
          y: 75
        },

        description:
          'Rusa merupakan herbivor yang memakan rumput, daun, dan bagian tumbuhan lainnya.',

        diet: 'Rumput, daun, dan tumbuhan.',

        facts: [
          'Rusa merupakan contoh konsumen tingkat pertama.'
        ]
      },


      {
        id: 'burung-hutan',
        name: 'Burung Pemakan Serangga',
        scientificName: 'Insectivorous birds',

        role: 'konsumen',
        icon: '🐦',

        position: {
          x: 63,
          y: 27
        },

        description:
          'Burung pemakan serangga dapat memanfaatkan ulat dan serangga lainnya sebagai sumber makanan.',

        diet: 'Ulat dan serangga kecil.',

        facts: [
          'Burung pemakan serangga membantu mengendalikan populasi serangga.'
        ]
      },


      {
        id: 'ular-hutan',
        name: 'Ular',
        scientificName: 'Serpentes',

        role: 'konsumen',
        icon: '🐍',

        position: {
          x: 82,
          y: 42
        },

        description:
          'Beberapa jenis ular dapat memangsa burung kecil dan hewan lainnya di habitat hutan.',

        diet: 'Burung kecil dan hewan lainnya.',

        facts: [
          'Ular berperan sebagai predator dalam hubungan makan dan dimakan.'
        ]
      },


      {
        id: 'elang-hutan',
        name: 'Elang',
        scientificName: 'Accipitridae',

        role: 'konsumen',
        icon: '🦅',

        position: {
          x: 82,
          y: 76
        },

        description:
          'Elang merupakan burung pemangsa yang dapat memangsa beberapa jenis hewan di ekosistem hutan.',

        diet: 'Berbagai hewan kecil sesuai jenis elang.',

        facts: [
          'Elang dapat berada pada tingkat konsumen tinggi dalam jaring-jaring makanan.'
        ]
      },


      {
        id: 'pengurai-hutan',
        name: 'Jamur dan Bakteri Tanah',
        scientificName: 'Berbagai kelompok pengurai',

        role: 'pengurai',
        icon: '🍄',

        position: {
          x: 53,
          y: 91
        },

        description:
          'Pengurai memecah daun gugur, sisa tumbuhan, dan sisa organisme lain menjadi zat yang lebih sederhana.',

        diet: 'Bahan organik dan sisa organisme.',

        facts: [
          'Penguraian membantu berlangsungnya daur ulang unsur hara dalam hutan.'
        ]
      }

    ],


    relationships: [

      {
        from: 'daun-pohon',
        to: 'ulat-hutan',
        label: 'dimakan oleh'
      },

      {
        from: 'daun-pohon',
        to: 'rusa-hutan',
        label: 'dapat dimakan oleh'
      },

      {
        from: 'rumput-hutan',
        to: 'rusa-hutan',
        label: 'dimakan oleh'
      },

      {
        from: 'ulat-hutan',
        to: 'burung-hutan',
        label: 'dimakan oleh'
      },

      {
        from: 'burung-hutan',
        to: 'ular-hutan',
        label: 'dapat dimakan oleh'
      },

      {
        from: 'burung-hutan',
        to: 'elang-hutan',
        label: 'dapat dimakan oleh'
      },

      {
        from: 'ular-hutan',
        to: 'elang-hutan',
        label: 'dapat dimakan oleh'
      },

      {
        from: 'daun-pohon',
        to: 'pengurai-hutan',
        label: 'sisa organiknya diuraikan oleh'
      },

      {
        from: 'rumput-hutan',
        to: 'pengurai-hutan',
        label: 'sisa organiknya diuraikan oleh'
      },

      {
        from: 'ulat-hutan',
        to: 'pengurai-hutan',
        label: 'sisa tubuhnya diuraikan oleh'
      },

      {
        from: 'rusa-hutan',
        to: 'pengurai-hutan',
        label: 'sisa tubuhnya diuraikan oleh'
      }

    ]
  },


  /* =======================================================
     FOOD WEB 3: EKOSISTEM KOLAM
  ======================================================= */

  {
    id: 'jaring-makanan-kolam',

    name: 'Jaring-Jaring Makanan Ekosistem Kolam',

    description:
      'Kolam merupakan ekosistem air tawar yang memiliki produsen seperti fitoplankton dan tumbuhan air, serta berbagai konsumen yang saling berhubungan.',

    organisms: [

      {
        id: 'fitoplankton',
        name: 'Fitoplankton',
        scientificName: 'Phytoplankton',

        role: 'produsen',
        icon: '🟢',

        position: {
          x: 14,
          y: 40
        },

        description:
          'Fitoplankton merupakan organisme fotosintetik mikroskopis yang hidup melayang di perairan.',

        diet: 'Membuat makanan melalui fotosintesis.',

        facts: [
          'Fitoplankton menjadi produsen penting dalam ekosistem perairan.'
        ]
      },


      {
        id: 'tumbuhan-air',
        name: 'Tumbuhan Air',
        scientificName: 'Aquatic plants',

        role: 'produsen',
        icon: '🪷',

        position: {
          x: 14,
          y: 77
        },

        description:
          'Tumbuhan air merupakan organisme fotosintetik yang hidup di dalam atau sekitar perairan.',

        diet: 'Membuat makanan melalui fotosintesis.',

        facts: [
          'Tumbuhan air dapat menyediakan tempat berlindung bagi organisme kecil.'
        ]
      },


      {
        id: 'zooplankton',
        name: 'Zooplankton',
        scientificName: 'Zooplankton',

        role: 'konsumen',
        icon: '🦠',

        position: {
          x: 39,
          y: 27
        },

        description:
          'Zooplankton merupakan organisme kecil yang melayang di perairan dan sebagian memakan fitoplankton.',

        diet: 'Fitoplankton dan organisme mikroskopis.',

        facts: [
          'Zooplankton menjadi sumber makanan bagi beberapa jenis ikan kecil.'
        ]
      },


      {
        id: 'ikan-kecil',
        name: 'Ikan Kecil',
        scientificName: 'Small freshwater fish',

        role: 'konsumen',
        icon: '🐟',

        position: {
          x: 61,
          y: 44
        },

        description:
          'Ikan kecil dapat memakan zooplankton dan organisme air berukuran kecil lainnya.',

        diet: 'Zooplankton dan organisme kecil.',

        facts: [
          'Ikan kecil dapat menjadi mangsa ikan berukuran lebih besar.'
        ]
      },


      {
        id: 'ikan-besar',
        name: 'Ikan Besar',
        scientificName: 'Large freshwater fish',

        role: 'konsumen',
        icon: '🐠',

        position: {
          x: 83,
          y: 29
        },

        description:
          'Ikan besar dapat memangsa ikan kecil dan organisme perairan lainnya.',

        diet: 'Ikan kecil dan hewan air lainnya.',

        facts: [
          'Ikan besar dapat berperan sebagai predator dalam ekosistem kolam.'
        ]
      },


      {
        id: 'burung-air',
        name: 'Burung Air',
        scientificName: 'Water birds',

        role: 'konsumen',
        icon: '🦆',

        position: {
          x: 83,
          y: 68
        },

        description:
          'Burung air tertentu dapat memakan ikan dan organisme kecil yang ditemukan di perairan.',

        diet: 'Ikan dan hewan air kecil.',

        facts: [
          'Burung air dapat menjadi konsumen tingkat tinggi dalam ekosistem perairan tertentu.'
        ]
      },


      {
        id: 'pengurai-kolam',
        name: 'Bakteri dan Jamur',
        scientificName: 'Aquatic decomposers',

        role: 'pengurai',
        icon: '🍄',

        position: {
          x: 48,
          y: 90
        },

        description:
          'Bakteri dan jamur menguraikan sisa organisme serta bahan organik yang terdapat di lingkungan kolam.',

        diet: 'Bahan organik dan sisa organisme.',

        facts: [
          'Pengurai membantu mengembalikan unsur hara ke lingkungan perairan.'
        ]
      }

    ],


    relationships: [

      {
        from: 'fitoplankton',
        to: 'zooplankton',
        label: 'dimakan oleh'
      },

      {
        from: 'zooplankton',
        to: 'ikan-kecil',
        label: 'dimakan oleh'
      },

      {
        from: 'ikan-kecil',
        to: 'ikan-besar',
        label: 'dimakan oleh'
      },

      {
        from: 'ikan-kecil',
        to: 'burung-air',
        label: 'dapat dimakan oleh'
      },

      {
        from: 'ikan-besar',
        to: 'burung-air',
        label: 'dapat dimakan oleh'
      },

      {
        from: 'tumbuhan-air',
        to: 'pengurai-kolam',
        label: 'sisa organiknya diuraikan oleh'
      },

      {
        from: 'fitoplankton',
        to: 'pengurai-kolam',
        label: 'sisa organiknya diuraikan oleh'
      },

      {
        from: 'zooplankton',
        to: 'pengurai-kolam',
        label: 'sisa tubuhnya diuraikan oleh'
      },

      {
        from: 'ikan-kecil',
        to: 'pengurai-kolam',
        label: 'sisa tubuhnya diuraikan oleh'
      }

    ]
  }

];


/* =========================================================
5. ENVIRONMENT SIMULATION DATA

   Digunakan oleh:
   src/features/ekologi/simulasi-lingkungan.js

   baseline:
   Nilai kondisi awal.

   target:
   Nilai ilustratif ketika intensitas gangguan mencapai 100%.

   Nilai indikator bukan hasil pengukuran lapangan.
========================================================= */

export const ENVIRONMENT_SCENARIOS = [

  /* =======================================================
     SCENARIO 1: WATER POLLUTION
  ======================================================= */

  {
    id: 'pencemaran-air',

    name: 'Pencemaran Air',

    type: 'pencemaran-air',

    category: 'Pencemaran Lingkungan',

    icon: '💧',

    location: 'Sungai dan perairan air tawar',

    description:
      'Pencemaran air terjadi ketika zat atau bahan tertentu masuk ke perairan sehingga dapat menurunkan kualitas air dan mengganggu kehidupan organisme.',

    explanation:
      'Kualitas air sangat penting bagi organisme perairan. Pengelolaan limbah dan pencegahan pencemaran membantu menjaga keseimbangan ekosistem air.',


    impacts: [

      {
        id: 'water-quality',
        label: 'Kualitas air',
        icon: '💧',
        baseline: 100,
        target: 20,
        description:
          'Kualitas air dapat menurun akibat masuknya bahan pencemar.'
      },

      {
        id: 'aquatic-life',
        label: 'Kondisi organisme air',
        icon: '🐟',
        baseline: 100,
        target: 35,
        description:
          'Organisme perairan dapat mengalami tekanan akibat perubahan kualitas habitat.'
      },

      {
        id: 'biodiversity',
        label: 'Keanekaragaman hayati',
        icon: '🌿',
        baseline: 100,
        target: 55,
        description:
          'Perubahan kualitas habitat dapat memengaruhi jenis organisme yang mampu bertahan.'
      }

    ],


    stages: {

      rendah: {
        title: 'Kualitas air mulai berubah',

        description:
          'Gangguan masih relatif rendah, tetapi tanda perubahan kualitas air dapat mulai muncul.',

        effects: [
          'Sebagian parameter kualitas air dapat mengalami perubahan.',
          'Organisme mulai terpapar kondisi lingkungan yang berbeda.'
        ]
      },

      sedang: {
        title: 'Kehidupan perairan mulai terganggu',

        description:
          'Pencemaran yang lebih tinggi dapat memengaruhi habitat serta kelangsungan hidup organisme perairan.',

        effects: [
          'Habitat organisme air dapat mengalami penurunan kualitas.',
          'Organisme yang sensitif dapat mengalami tekanan.',
          'Hubungan dalam rantai makanan dapat berubah.'
        ]
      },

      tinggi: {
        title: 'Ekosistem perairan mengalami tekanan berat',

        description:
          'Pencemaran yang tinggi dapat menyebabkan kerusakan habitat dan mengganggu keseimbangan ekosistem perairan.',

        effects: [
          'Kualitas habitat dapat menurun secara signifikan.',
          'Sebagian organisme dapat mengalami kematian atau berpindah.',
          'Keseimbangan komunitas organisme dapat terganggu.',
          'Pengelolaan dan pemulihan lingkungan menjadi semakin penting.'
        ]
      }

    },

    effects: [
      'Pencegahan pembuangan limbah sembarangan dapat membantu melindungi perairan.'
    ]
  },


  /* =======================================================
     SCENARIO 2: DROUGHT
  ======================================================= */

  {
    id: 'kekeringan',

    name: 'Kekeringan',

    type: 'kekeringan',

    category: 'Perubahan Iklim dan Lingkungan',

    icon: '☀️',

    location: 'Hutan, sawah, dan wilayah daratan',

    description:
      'Kekeringan merupakan kondisi ketika ketersediaan air berkurang dalam jangka waktu tertentu sehingga memengaruhi tanah, tumbuhan, hewan, dan aktivitas manusia.',

    explanation:
      'Air berperan penting dalam kehidupan organisme. Penggunaan air yang bijak, perlindungan sumber air, dan pengelolaan lingkungan dapat membantu mengurangi risiko dampak kekeringan.',


    impacts: [

      {
        id: 'water-availability',
        label: 'Ketersediaan air',
        icon: '💧',
        baseline: 100,
        target: 15,
        description:
          'Sumber air untuk kebutuhan organisme semakin terbatas.'
      },

      {
        id: 'vegetation',
        label: 'Kondisi tumbuhan',
        icon: '🌱',
        baseline: 100,
        target: 40,
        description:
          'Kekurangan air dapat menghambat pertumbuhan tumbuhan.'
      },

      {
        id: 'animal-population',
        label: 'Kondisi satwa',
        icon: '🦌',
        baseline: 100,
        target: 60,
        description:
          'Organisme hewan dapat kesulitan mendapatkan air dan makanan.'
      }

    ],


    stages: {

      rendah: {
        title: 'Ketersediaan air mulai berkurang',

        description:
          'Sebagian sumber air mulai mengalami penurunan, tetapi organisme masih dapat menemukan sumber daya yang dibutuhkan.',

        effects: [
          'Kelembapan tanah dapat mulai menurun.',
          'Ketersediaan air pada beberapa lokasi mulai berubah.'
        ]
      },

      sedang: {
        title: 'Aktivitas organisme mulai terpengaruh',

        description:
          'Kekurangan air mulai memengaruhi kondisi tumbuhan dan hewan di lingkungan.',

        effects: [
          'Pertumbuhan tumbuhan dapat melambat.',
          'Organisme perlu mencari sumber air tambahan.',
          'Ketersediaan pakan dapat mengalami perubahan.'
        ]
      },

      tinggi: {
        title: 'Ekosistem mengalami tekanan akibat kekurangan air',

        description:
          'Kekeringan yang tinggi dapat menyebabkan perubahan besar pada habitat dan kelangsungan hidup organisme.',

        effects: [
          'Sumber air dapat menjadi sangat terbatas.',
          'Tumbuhan tertentu dapat mengalami kekeringan.',
          'Organisme dapat berpindah mencari air dan makanan.',
          'Hubungan antarmakhluk hidup dapat berubah.'
        ]
      }

    },

    effects: [
      'Konservasi air dan perlindungan vegetasi membantu menjaga kondisi lingkungan.'
    ]
  },


  /* =======================================================
     SCENARIO 3: DEFORESTATION
  ======================================================= */

  {
    id: 'penebangan-hutan',

    name: 'Penebangan Hutan',

    type: 'penebangan-hutan',

    category: 'Kerusakan Habitat',

    icon: '🌳',

    location: 'Hutan dan wilayah vegetasi alami',

    description:
      'Penebangan hutan yang tidak dikelola secara berkelanjutan dapat mengurangi tutupan vegetasi, merusak habitat, dan memengaruhi interaksi berbagai organisme.',

    explanation:
      'Hutan merupakan habitat bagi beragam organisme dan berperan dalam menjaga keseimbangan lingkungan. Pelestarian hutan serta pengelolaan sumber daya secara berkelanjutan penting untuk mempertahankan keanekaragaman hayati.',


    impacts: [

      {
        id: 'forest-cover',
        label: 'Tutupan hutan',
        icon: '🌳',
        baseline: 100,
        target: 15,
        description:
          'Luas vegetasi hutan berkurang ketika terjadi penebangan.'
      },

      {
        id: 'animal-habitat',
        label: 'Ketersediaan habitat',
        icon: '🦋',
        baseline: 100,
        target: 30,
        description:
          'Tempat hidup, berlindung, dan berkembang biak organisme dapat berkurang.'
      },

      {
        id: 'biodiversity',
        label: 'Keanekaragaman hayati',
        icon: '🌿',
        baseline: 100,
        target: 45,
        description:
          'Perubahan habitat dapat memengaruhi keberagaman dan persebaran organisme.'
      }

    ],


    stages: {

      rendah: {
        title: 'Tutupan vegetasi mulai berkurang',

        description:
          'Perubahan pada kawasan hutan mulai terlihat, tetapi sebagian habitat masih dapat dipertahankan.',

        effects: [
          'Sebagian tutupan pohon mengalami pengurangan.',
          'Kondisi habitat mulai berubah.'
        ]
      },

      sedang: {
        title: 'Habitat organisme mulai terganggu',

        description:
          'Pengurangan vegetasi dapat memengaruhi tempat tinggal serta ketersediaan sumber makanan organisme.',

        effects: [
          'Tempat berlindung organisme dapat berkurang.',
          'Sebagian hewan dapat berpindah habitat.',
          'Hubungan makan dan dimakan dapat berubah.'
        ]
      },

      tinggi: {
        title: 'Kerusakan habitat semakin besar',

        description:
          'Penebangan hutan dengan intensitas tinggi dapat menyebabkan hilangnya habitat dan mengganggu keseimbangan ekosistem.',

        effects: [
          'Tutupan hutan dapat mengalami penurunan besar.',
          'Habitat sejumlah organisme dapat hilang.',
          'Populasi organisme tertentu dapat menurun.',
          'Risiko erosi tanah dapat meningkat pada kondisi tertentu.'
        ]
      }

    },

    effects: [
      'Reboisasi, perlindungan kawasan hutan, dan pemanfaatan hutan secara berkelanjutan merupakan upaya pelestarian.'
    ]
  }

];


/* =========================================================
6. DATA ACCESS HELPERS
========================================================= */


/* ---------------------------------------------------------
   ECOSYSTEM HELPERS
--------------------------------------------------------- */

export function getAllEcosystems() {
  return [...ECOSYSTEMS];
}


export function getEcosystemById(id) {
  return ECOSYSTEMS.find(
    (ecosystem) => ecosystem.id === id
  ) || null;
}


export function searchEcosystems(query) {
  const keyword = String(query ?? '').toLowerCase().trim();

  if (!keyword) {
    return getAllEcosystems();
  }

  return ECOSYSTEMS.filter((ecosystem) => {
    const searchable = [
      ecosystem.name,
      ecosystem.type,
      ecosystem.description,
      ecosystem.location,
      ecosystem.climate,
      ...ecosystem.organisms,
      ...ecosystem.characteristics
    ].join(' ').toLowerCase();

    return searchable.includes(keyword);
  });
}


export function getEcosystemsByType(type) {
  return ECOSYSTEMS.filter(
    (ecosystem) =>
      ecosystem.type.toLowerCase() ===
      String(type).toLowerCase()
  );
}


/* ---------------------------------------------------------
   COMPONENT HELPERS
--------------------------------------------------------- */

export function getAllEcosystemComponents() {
  return [...ECOSYSTEM_COMPONENTS];
}


export function getEcosystemComponentById(id) {
  return ECOSYSTEM_COMPONENTS.find(
    (component) => component.id === id
  ) || null;
}


export function getComponentsByType(type) {
  return ECOSYSTEM_COMPONENTS.filter(
    (component) => component.type === type
  );
}


export function getBioticComponents() {
  return getComponentsByType('biotik');
}


export function getAbioticComponents() {
  return getComponentsByType('abiotik');
}


export function searchEcosystemComponents(query) {
  const keyword = String(query ?? '').toLowerCase().trim();

  if (!keyword) {
    return getAllEcosystemComponents();
  }

  return ECOSYSTEM_COMPONENTS.filter((component) => {
    const searchable = [
      component.name,
      component.category,
      component.description,
      component.role,
      ...component.characteristics,
      ...component.examples
    ].join(' ').toLowerCase();

    return searchable.includes(keyword);
  });
}


export function getEcosystemComponentStatistics() {
  const biotik = getBioticComponents().length;
  const abiotik = getAbioticComponents().length;

  return {
    total: ECOSYSTEM_COMPONENTS.length,
    biotik,
    abiotik
  };
}


/* ---------------------------------------------------------
   FOOD WEB HELPERS
--------------------------------------------------------- */

export function getAllFoodWebs() {
  return [...FOOD_WEBS];
}


export function getFoodWebById(id) {
  return FOOD_WEBS.find(
    (foodWeb) => foodWeb.id === id
  ) || null;
}


export function getFoodWebOrganisms(foodWebId) {
  const foodWeb = getFoodWebById(foodWebId);

  return foodWeb
    ? [...foodWeb.organisms]
    : [];
}


export function getFoodWebRelationships(foodWebId) {
  const foodWeb = getFoodWebById(foodWebId);

  return foodWeb
    ? [...foodWeb.relationships]
    : [];
}


export function getFoodWebOrganism(foodWebId, organismId) {
  const foodWeb = getFoodWebById(foodWebId);

  if (!foodWeb) {
    return null;
  }

  return foodWeb.organisms.find(
    (organism) => organism.id === organismId
  ) || null;
}


export function getFoodWebOrganismsByRole(foodWebId, role) {
  const foodWeb = getFoodWebById(foodWebId);

  if (!foodWeb) {
    return [];
  }

  return foodWeb.organisms.filter(
    (organism) => organism.role === role
  );
}


export function getFoodWebStatistics(foodWebId) {
  const foodWeb = getFoodWebById(foodWebId);

  if (!foodWeb) {
    return null;
  }

  return {
    totalOrganisms: foodWeb.organisms.length,

    producers: foodWeb.organisms.filter(
      (organism) => organism.role === 'produsen'
    ).length,

    consumers: foodWeb.organisms.filter(
      (organism) => organism.role === 'konsumen'
    ).length,

    decomposers: foodWeb.organisms.filter(
      (organism) => organism.role === 'pengurai'
    ).length,

    totalRelationships: foodWeb.relationships.length
  };
}


/* ---------------------------------------------------------
   ENVIRONMENT SCENARIO HELPERS
--------------------------------------------------------- */

export function getAllEnvironmentScenarios() {
  return [...ENVIRONMENT_SCENARIOS];
}


export function getEnvironmentScenarioById(id) {
  return ENVIRONMENT_SCENARIOS.find(
    (scenario) => scenario.id === id
  ) || null;
}


export function searchEnvironmentScenarios(query) {
  const keyword = String(query ?? '').toLowerCase().trim();

  if (!keyword) {
    return getAllEnvironmentScenarios();
  }

  return ENVIRONMENT_SCENARIOS.filter((scenario) => {
    const searchable = [
      scenario.name,
      scenario.category,
      scenario.description,
      scenario.explanation,
      scenario.location
    ].join(' ').toLowerCase();

    return searchable.includes(keyword);
  });
}


/* =========================================================
7. DATA VALIDATION
   Membantu memeriksa konsistensi dataset.
========================================================= */

export function validateEcosystemData() {
  const errors = [];
  const warnings = [];


  // Check ecosystem IDs.

  const ecosystemIds = new Set();

  ECOSYSTEMS.forEach((ecosystem) => {
    if (ecosystemIds.has(ecosystem.id)) {
      errors.push(
        `ID ekosistem duplikat: ${ecosystem.id}`
      );
    }

    ecosystemIds.add(ecosystem.id);

    if (!ecosystem.name || !ecosystem.description) {
      errors.push(
        `Data ekosistem tidak lengkap: ${ecosystem.id}`
      );
    }

    if (!Array.isArray(ecosystem.organisms)) {
      errors.push(
        `Daftar organisme tidak valid: ${ecosystem.id}`
      );
    }
  });


  // Check component types.

  const componentIds = new Set();

  ECOSYSTEM_COMPONENTS.forEach((component) => {
    if (componentIds.has(component.id)) {
      errors.push(
        `ID komponen duplikat: ${component.id}`
      );
    }

    componentIds.add(component.id);

    if (!['biotik', 'abiotik'].includes(component.type)) {
      errors.push(
        `Jenis komponen tidak valid: ${component.id}`
      );
    }
  });


  // Check food web IDs and relationships.

  const foodWebIds = new Set();

  FOOD_WEBS.forEach((foodWeb) => {
    if (foodWebIds.has(foodWeb.id)) {
      errors.push(
        `ID jaring makanan duplikat: ${foodWeb.id}`
      );
    }

    foodWebIds.add(foodWeb.id);

    const organismIds = new Set(
      foodWeb.organisms.map((organism) => organism.id)
    );

    foodWeb.relationships.forEach((relationship) => {
      if (!organismIds.has(relationship.from)) {
        errors.push(
          `${foodWeb.id}: organisme asal tidak ditemukan (${relationship.from})`
        );
      }

      if (!organismIds.has(relationship.to)) {
        errors.push(
          `${foodWeb.id}: organisme tujuan tidak ditemukan (${relationship.to})`
        );
      }

      if (relationship.from === relationship.to) {
        errors.push(
          `${foodWeb.id}: relasi organisme tidak boleh menuju dirinya sendiri`
        );
      }
    });

    foodWeb.organisms.forEach((organism) => {
      if (
        !['produsen', 'konsumen', 'pengurai'].includes(
          organism.role
        )
      ) {
        errors.push(
          `${foodWeb.id}: peran organisme tidak valid (${organism.id})`
        );
      }
    });
  });


  // Check environment scenarios.

  const scenarioIds = new Set();

  ENVIRONMENT_SCENARIOS.forEach((scenario) => {
    if (scenarioIds.has(scenario.id)) {
      errors.push(
        `ID skenario duplikat: ${scenario.id}`
      );
    }

    scenarioIds.add(scenario.id);

    if (!Array.isArray(scenario.impacts)) {
      errors.push(
        `Indikator dampak tidak valid: ${scenario.id}`
      );
    }

    scenario.impacts.forEach((impact) => {
      if (
        impact.baseline < 0 ||
        impact.baseline > 100 ||
        impact.target < 0 ||
        impact.target > 100
      ) {
        errors.push(
          `${scenario.id}: nilai indikator harus berada pada rentang 0–100.`
        );
      }
    });
  });


  if (ECOSYSTEMS.length === 0) {
    warnings.push('Dataset ekosistem masih kosong.');
  }

  if (FOOD_WEBS.length === 0) {
    warnings.push('Dataset jaring-jaring makanan masih kosong.');
  }

  return {
    valid: errors.length === 0,

    summary: {
      ecosystems: ECOSYSTEMS.length,
      components: ECOSYSTEM_COMPONENTS.length,
      foodWebs: FOOD_WEBS.length,
      environmentScenarios: ENVIRONMENT_SCENARIOS.length
    },

    errors,
    warnings
  };
}


/* =========================================================
8. DATASET SUMMARY
========================================================= */

export function getEcosystemDatasetSummary() {
  return {
    ...ECOSYSTEM_DATASET_INFO,

    componentStatistics:
      getEcosystemComponentStatistics(),

    foodWebStatistics:
      FOOD_WEBS.map((foodWeb) => ({
        id: foodWeb.id,
        name: foodWeb.name,
        ...getFoodWebStatistics(foodWeb.id)
      })),

    environmentScenarios:
      ENVIRONMENT_SCENARIOS.map((scenario) => ({
        id: scenario.id,
        name: scenario.name,
        totalIndicators: scenario.impacts.length
      }))
  };
}