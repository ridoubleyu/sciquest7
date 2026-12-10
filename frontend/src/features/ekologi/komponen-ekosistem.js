/* =========================================================
   SCIQUEST 7
   INTERACTIVE ECOLOGY MODULE — KOMPONEN EKOSISTEM
   File: frontend/src/features/ekologi/komponen-ekosistem.js

   Materi IPA Kelas VII — Ekologi dan Keanekaragaman Hayati:
   1. Pengertian Ekosistem & Tingkat Organisasi Kehidupan
   2. Komponen Ekosistem (Biotik & Abiotik) + Inspeksi Detail
   3. Interaksi dalam Ekosistem (Rantai Makanan, Jaring-Jaring Makanan,
      Hubungan Produsen-Konsumen-Pengurai, & Simbiosis)
   4. Jenis Ekosistem (Hutan, Sawah, Sungai, Danau, Laut) + Ilustrasi SVG

   Catatan Arsitektur:
   - Murni komponen pembelajaran interaktif frontend (Vanilla ESM)
   - Tidak menghitung XP atau memodifikasi database secara sepihak
   - Menggunakan utils/dom.js, utils/storage.js, components/progress-bar.js,
     dan components/toast.js secara aman
========================================================= */

import {
  resolveElement,
  delegate,
  createListenerRegistry,
  escapeHTML
} from '../../utils/dom.js';
import {
  getSessionStorage,
  setSessionStorage,
  removeSessionStorage
} from '../../utils/storage.js';
import { createProgressBar } from '../../components/progress-bar.js';
import { toastSuccess } from '../../components/toast.js';


/* =========================================================
   1. CONSTANTS & STORAGE KEY
========================================================= */

const STYLE_ELEMENT_ID = 'sq-ekologi-komponen-styles';
const EXPLORATION_STORAGE_KEY = 'sciquest7_ekologi_explored_v1';

const CHAPTER_META = Object.freeze({
  chapterId: 3,
  slug: 'ekologi-dan-keanekaragaman-hayati',
  world: 'ecology-universe',
  title: 'Ekologi dan Keanekaragaman Hayati'
});


/* =========================================================
   2. DATA MATERI EKOSISTEM (IPA KELAS VII)
========================================================= */

const ORGANIZATION_LEVELS = Object.freeze([
  {
    id: 'individu',
    order: 1,
    name: 'Individu',
    summary: 'Satu makhluk hidup tunggal yang berdiri sendiri dalam suatu lingkungan.',
    example: 'Seekor katak sawah, sebatang pohon mangga, atau seekor ikan nila.',
    note: 'Setiap individu beradaptasi terhadap suhu, air, dan ketersediaan makanan di habitatnya.'
  },
  {
    id: 'populasi',
    order: 2,
    name: 'Populasi',
    summary: 'Kumpulan individu sejenis (satu spesies) yang hidup di tempat dan waktu yang sama.',
    example: 'Sekelompok tanaman padi di satu petak sawah atau kawanan rusa di padang rumput.',
    note: 'Ukuran populasi dapat bertambah karena kelahiran/imigrasi dan berkurang karena kematian/emigrasi.'
  },
  {
    id: 'komunitas',
    order: 3,
    name: 'Komunitas',
    summary: 'Kumpulan berbagai populasi makhluk hidup berbeda jenis yang saling berinteraksi di satu wilayah.',
    example: 'Populasi padi, belalang, katak, ular, dan mikroorganisme tanah di area persawahan.',
    note: 'Komunitas mencakup seluruh unsur hidup (biotik) yang membentuk jaring interaksi.'
  },
  {
    id: 'ekosistem',
    order: 4,
    name: 'Ekosistem',
    summary: 'Kesatuan hubungan timbal balik antara komunitas makhluk hidup (biotik) dan lingkungan fisiknya (abiotik).',
    example: 'Ekosistem sawah, hutan hujan tropis, sungai, danau, hingga terumbu karang laut.',
    note: 'Perubahan pada satu komponen abiotik (mis. pencemaran air) memengaruhi seluruh komunitas di dalamnya.'
  },
  {
    id: 'biosfer',
    order: 5,
    name: 'Biosfer',
    summary: 'Lapisan kehidupan di permukaan Bumi yang mencakup seluruh ekosistem darat, perairan, dan atmosfer.',
    example: 'Seluruh wilayah kehidupan di planet Bumi tempat organisme dapat bertahan hidup.',
    note: 'Biosfer merupakan tingkat organisasi ekologi paling luas.'
  }
]);

const SURROUNDING_EXAMPLES = Object.freeze([
  {
    id: 'taman-sekolah',
    title: 'Taman & Pekarangan Sekolah',
    biotik: 'Pohon peneduh, rumput, kupu-kupu, semut, cacing tanah',
    abiotik: 'Tanah gembur, cahaya matahari pagi, udara, air siraman',
    relation: 'Cacing tanah menggemburkan tanah sehingga akar tumbuhan mudah menyerap air dan mineral.'
  },
  {
    id: 'kolam-ikan',
    title: 'Kolam Ikan Halaman',
    biotik: 'Ikan mas, lumut, tanaman teratai, bakteri pengurai',
    abiotik: 'Air kolam, oksigen terlarut, cahaya matahari, suhu air',
    relation: 'Tanaman air berfotosintesis menghasilkan oksigen terlarut yang dibutuhkan ikan untuk bernapas.'
  },
  {
    id: 'sawah-desa',
    title: 'Area Persawahan Sekitar',
    biotik: 'Tanaman padi, belalang, katak, burung pemakan serangga',
    abiotik: 'Air irigasi, lumpur subur, kelembapan udara, sinar matahari',
    relation: 'Ketersediaan air irigasi dan cahaya matahari menentukan pertumbuhan padi sebagai produsen utama.'
  }
]);

const ECOSYSTEM_COMPONENTS = Object.freeze([
  {
    id: 'biotik-produsen',
    group: 'biotik',
    badge: 'Biotik • Autotrof',
    icon: '🌿',
    name: 'Produsen',
    shortDesc: 'Makhluk hidup yang mampu membuat makanannya sendiri melalui fotosintesis.',
    role: 'Mengubah energi cahaya matahari, air, dan karbon dioksida menjadi energi kimia (glukosa) serta melepaskan oksigen.',
    examples: 'Padi, rumput, pohon beringin, lumut, alga hijau, dan fitoplankton di perairan.',
    impact: 'Jika populasi produsen menurun drastis, pasokan energi bagi seluruh konsumen akan terputus.'
  },
  {
    id: 'biotik-konsumen',
    group: 'biotik',
    badge: 'Biotik • Heterotrof',
    icon: '🦗',
    name: 'Konsumen',
    shortDesc: 'Makhluk hidup yang memperoleh energi dengan memakan organisme lain.',
    role: 'Menyalurkan energi secara bertingkat dari Konsumen I (herbivora) ke Konsumen II & III (karnivora/omnivora).',
    examples: 'Belalang, kelinci, ikan kecil (Konsumen I); katak, ular, burung elang (Konsumen II/III).',
    impact: 'Berkurangnya predator puncak dapat memicu ledakan populasi hama pemakan tumbuhan.'
  },
  {
    id: 'biotik-pengurai',
    group: 'biotik',
    badge: 'Biotik • Dekomposer',
    icon: '🍄',
    name: 'Pengurai (Dekomposer)',
    shortDesc: 'Organisme yang menguraikan sisa makhluk hidup yang telah mati menjadi zat anorganik.',
    role: 'Mengembalikan unsur hara dan mineral penting ke tanah dan air agar dapat diserap kembali oleh produsen.',
    examples: 'Bakteri saprofit, jamur pelapuk kayu, serta organisme detritivor seperti cacing tanah.',
    impact: 'Tanpa pengurai, sampah organik menumpuk dan siklus nutrisi tanah akan terhenti.'
  },
  {
    id: 'abiotik-air',
    group: 'abiotik',
    badge: 'Abiotik • Hidrologi',
    icon: '💧',
    name: 'Air',
    shortDesc: 'Komponen utama penyusun tubuh makhluk hidup dan pelarut zat hara.',
    role: 'Menjadi medium reaksi metabolisme sel, mengangkut mineral pada tumbuhan, serta menjadi habitat organisme akuatik.',
    examples: 'Air sungai, air hujan, air tanah, dan perairan laut.',
    impact: 'Kekeringan atau pencemaran air langsung menurunkan kelangsungan hidup seluruh organisme.'
  },
  {
    id: 'abiotik-tanah',
    group: 'abiotik',
    badge: 'Abiotik • Litosfer',
    icon: '🪨',
    name: 'Tanah',
    shortDesc: 'Lapisan permukaan Bumi yang menyediakan mineral anorganik dan tempat berpijak.',
    role: 'Menopang perakaran tumbuhan, menyimpan cadangan air, dan menyediakan unsur hara (N, P, K).',
    examples: 'Tanah humus subur di hutan, tanah aluvial di sawah, dan pasir pantai.',
    impact: 'Erosi dan hilangnya lapisan humus menyebabkan kesuburan lahan menurun.'
  },
  {
    id: 'abiotik-cahaya',
    group: 'abiotik',
    badge: 'Abiotik • Energi',
    icon: '☀️',
    name: 'Cahaya Matahari',
    shortDesc: 'Sumber energi utama bagi kehidupan dan proses fotosintesis di Bumi.',
    role: 'Menggerakkan fotosintesis produsen, menghangatkan permukaan Bumi, serta mengatur ritme siang-malam organisme.',
    examples: 'Intensitas cahaya di kanopi hutan vs. lantai hutan yang teduh.',
    impact: 'Kekurangan cahaya menghambat pertumbuhan tanaman hijau dan fitoplankton.'
  },
  {
    id: 'abiotik-udara',
    group: 'abiotik',
    badge: 'Abiotik • Atmosfer',
    icon: '🌬️',
    name: 'Udara',
    shortDesc: 'Campuran gas di atmosfer yang menopang respirasi dan fotosintesis.',
    role: 'Menyediakan oksigen (O₂) untuk bernapas, karbon dioksida (CO₂) untuk fotosintesis, serta nitrogen bagi siklus hara.',
    examples: 'Udara bersih pegunungan dan oksigen terlarut dalam air.',
    impact: 'Polusi udara berlebih mengganggu sistem pernapasan hewan dan stomata daun.'
  },
  {
    id: 'abiotik-suhu',
    group: 'abiotik',
    badge: 'Abiotik • Termal',
    icon: '🌡️',
    name: 'Suhu',
    shortDesc: 'Derajat panas lingkungan yang menentukan laju reaksi metabolisme organisme.',
    role: 'Mengatur kerja enzim tubuh dan menentukan zona persebaran flora serta fauna (adaptasi fisiologis & perilaku).',
    examples: 'Suhu sejuk dataran tinggi (16–22°C) vs. suhu pesisir pantai (28–33°C).',
    impact: 'Kenaikan suhu ekstrem memicu pemutihan terumbu karang dan stres panas pada tumbuhan.'
  },
  {
    id: 'abiotik-kelembapan',
    group: 'abiotik',
    badge: 'Abiotik • Uap Air',
    icon: '🌫️',
    name: 'Kelembapan',
    shortDesc: 'Kandungan uap air di udara maupun di dalam pori-pori tanah.',
    role: 'Mengendalikan laju penguapan air (transpirasi) tumbuhan serta menjaga kondisi hidup jamur, lumut, dan amfibi.',
    examples: 'Kelembapan tinggi di hutan hujan tropis vs. kelembapan rendah di daerah kering.',
    impact: 'Kelembapan yang terlalu rendah mempercepat dehidrasi pada organisme berpermukaan lembap.'
  }
]);

const FOOD_CHAINS = Object.freeze({
  sawah: {
    id: 'sawah',
    label: 'Rantai Makanan Sawah',
    subtitle: 'Aliran energi dari tanaman padi hingga predator puncak dan pengurai.',
    nodes: [
      {
        id: 'padi',
        icon: '🌾',
        name: 'Tanaman Padi',
        trophic: 'Produsen (Tingkat Trofik I)',
        energySource: 'Cahaya matahari, air, dan CO₂ (Fotosintesis)',
        explanation: 'Padi menangkap energi cahaya matahari dan menyimpannya dalam bentuk karbohidrat pada bulir dan daun.'
      },
      {
        id: 'belalang',
        icon: '🦗',
        name: 'Belalang',
        trophic: 'Konsumen I • Herbivora (Trofik II)',
        energySource: 'Daun dan batang tanaman padi',
        explanation: 'Belalang memakan bagian tumbuhan padi sehingga sebagian energi kimia berpindah ke tubuh belalang.'
      },
      {
        id: 'katak',
        icon: '🐸',
        name: 'Katak Sawah',
        trophic: 'Konsumen II • Karnivora (Trofik III)',
        energySource: 'Belalang dan serangga kecil',
        explanation: 'Katak memangsa belalang dan berperan penting mengendalikan populasi serangga pemakan padi.'
      },
      {
        id: 'ular',
        icon: '🐍',
        name: 'Ular Sawah',
        trophic: 'Konsumen III • Karnivora (Trofik IV)',
        energySource: 'Katak dan tikus sawah',
        explanation: 'Ular memperoleh energi dengan memangsa katak pada tingkat trofik keempat.'
      },
      {
        id: 'elang',
        icon: '🦅',
        name: 'Burung Elang',
        trophic: 'Konsumen Puncak (Trofik V)',
        energySource: 'Ular sawah',
        explanation: 'Elang menempati puncak rantai makanan sawah dan menjaga keseimbangan populasi konsumen di bawahnya.'
      },
      {
        id: 'dekomposer-sawah',
        icon: '🍄',
        name: 'Jamur & Bakteri',
        trophic: 'Pengurai (Dekomposer)',
        energySource: 'Sisa organisme mati di seluruh tingkat trofik',
        explanation: 'Menguraikan bangkai elang, ular, maupun jerami padi menjadi zat hara tanah untuk diserap kembali oleh padi.'
      }
    ]
  },
  hutan: {
    id: 'hutan',
    label: 'Rantai Makanan Hutan',
    subtitle: 'Perpindahan energi pada ekosistem darat berkanopi lebat.',
    nodes: [
      {
        id: 'tumbuhan-hutan',
        icon: '🌳',
        name: 'Tumbuhan Hutan',
        trophic: 'Produsen (Tingkat Trofik I)',
        energySource: 'Cahaya matahari dan mineral tanah humus',
        explanation: 'Dedaunan dan buah tumbuhan hutan menyediakan sumber energi primer bagi fauna herbivora.'
      },
      {
        id: 'rusa',
        icon: '🦌',
        name: 'Rusa',
        trophic: 'Konsumen I • Herbivora (Trofik II)',
        energySource: 'Dedaunan muda dan tunas tumbuhan',
        explanation: 'Rusa mengubah energi tumbuhan menjadi biomassa tubuh yang menjadi sumber makanan predator hutan.'
      },
      {
        id: 'harimau',
        icon: '🐅',
        name: 'Harimau',
        trophic: 'Konsumen II / Puncak (Trofik III)',
        energySource: 'Rusa dan herbivora hutan lainnya',
        explanation: 'Sebagai predator puncak, harimau mencegah populasi herbivora merusak vegetasi hutan secara berlebihan.'
      },
      {
        id: 'dekomposer-hutan',
        icon: '🦠',
        name: 'Bakteri & Jamur Hutan',
        trophic: 'Pengurai (Dekomposer)',
        energySource: 'Serasah daun dan sisa makhluk hidup mati',
        explanation: 'Menguraikan bahan organik menjadi humus subur yang mendukung pertumbuhan pohon-pohon hutan.'
      }
    ]
  },
  danau: {
    id: 'danau',
    label: 'Rantai Makanan Danau',
    subtitle: 'Aliran energi ekosistem perairan tawar dari organisme mikroskopis hingga burung pemangsa.',
    nodes: [
      {
        id: 'fitoplankton',
        icon: '🟢',
        name: 'Fitoplankton',
        trophic: 'Produsen Akuatik (Trofik I)',
        energySource: 'Cahaya matahari yang menembus permukaan air',
        explanation: 'Mikroalga fotosintetik ini menjadi fondasi utama rantai makanan di ekosistem danau dan laut.'
      },
      {
        id: 'zooplankton',
        icon: '🦐',
        name: 'Zooplankton',
        trophic: 'Konsumen I (Trofik II)',
        energySource: 'Fitoplankton',
        explanation: 'Organisme hewani kecil yang melayang di air dan memakan fitoplankton.'
      },
      {
        id: 'ikan-kecil',
        icon: '🐟',
        name: 'Ikan Kecil',
        trophic: 'Konsumen II (Trofik III)',
        energySource: 'Zooplankton dan larva serangga air',
        explanation: 'Ikan-ikan kecil memangsa zooplankton sebagai sumber energi pertumbuhan.'
      },
      {
        id: 'ikan-besar',
        icon: '🐠',
        name: 'Ikan Predator / Bangau',
        trophic: 'Konsumen III / Puncak (Trofik IV)',
        energySource: 'Ikan kecil',
        explanation: 'Memangsa ikan kecil dan meneruskan aliran energi hingga ke puncak piramida makanan perairan.'
      },
      {
        id: 'dekomposer-danau',
        icon: '🧫',
        name: 'Bakteri Dasar Danau',
        trophic: 'Pengurai (Dekomposer)',
        energySource: 'Sisa organisme yang mengendap di dasar danau',
        explanation: 'Menguraikan sisa organik di sedimen dasar menjadi nutrien terlarut bagi fitoplankton.'
      }
    ]
  }
});

const INTERACTION_PATTERNS = Object.freeze([
  {
    id: 'mutualisme',
    name: 'Simbiosis Mutualisme',
    sign: '+ / +',
    desc: 'Hubungan antara dua makhluk hidup berbeda jenis yang saling menguntungkan kedua belah pihak.',
    example: 'Kupu-kupu mendapatkan nektar dari bunga, sementara bunga terbantu proses penyerbukannya.'
  },
  {
    id: 'komensalisme',
    name: 'Simbiosis Komensalisme',
    sign: '+ / 0',
    desc: 'Satu pihak memperoleh keuntungan, sedangkan pihak lainnya tidak diuntungkan maupun dirugikan.',
    example: 'Tanaman anggrek menempel pada batang pohon tinggi untuk memperoleh cahaya matahari tanpa mengambil makanan inang.'
  },
  {
    id: 'parasitisme',
    name: 'Simbiosis Parasitisme',
    sign: '+ / −',
    desc: 'Satu pihak (parasit) memperoleh keuntungan dengan mengambil nutrisi, sedangkan pihak lain (inang) dirugikan.',
    example: 'Benalu menyerap air dan zat hara dari pohon inangnya sehingga pertumbuhan pohon inang terhambat.'
  },
  {
    id: 'predasi',
    name: 'Predasi',
    sign: 'Pemangsa − Mangsa',
    desc: 'Interaksi antara pemangsa (predator) yang memburu dan memakan makhluk hidup lain (mangsa).',
    example: 'Burung hantu memangsa tikus di area persawahan sehingga populasi hama tikus tetap terkendali.'
  },
  {
    id: 'kompetisi',
    name: 'Kompetisi',
    sign: 'Persaingan Sumber Daya',
    desc: 'Persaingan antarorganisme untuk memperebutkan sumber daya terbatas seperti makanan, air, cahaya, atau wilayah.',
    example: 'Gulma dan tanaman padi bersaing memperebutkan unsur hara tanah dan cahaya matahari.'
  },
  {
    id: 'netralisme',
    name: 'Netralisme',
    sign: '0 / 0',
    desc: 'Hubungan makhluk hidup dalam satu habitat yang tidak saling memengaruhi atau mengganggu satu sama lain.',
    example: 'Capung yang hinggap di daun dan cacing tanah yang hidup di dalam tanah pada taman yang sama.'
  }
]);

const ECOSYSTEM_TYPES = Object.freeze([
  {
    id: 'hutan',
    name: 'Ekosistem Hutan',
    category: 'Ekosistem Darat Alami',
    tagline: 'Keanekaragaman hayati tertinggi dengan lapisan kanopi pohon yang rapat.',
    description:
      'Ekosistem hutan didominasi oleh pepohonan tinggi yang membentuk tajuk berlapis, menjaga tata air tanah, menyerap karbon dioksida, serta menjadi habitat bagi ribuan spesies flora dan fauna.',
    bioticExamples: [
      'Produsen: Pohon meranti, beringin, pakis, lumut, dan anggrek epifit',
      'Konsumen: Orangutan, rusa, burung enggang, kupu-kupu, ular pohon',
      'Pengurai: Jamur pelapuk kayu, bakteri tanah, rayap, dan cacing tanah'
    ],
    abioticExamples: [
      'Curah hujan dan kelembapan udara tinggi sepanjang tahun',
      'Tanah humus yang kaya bahan organik hasil pelapukan serasah',
      'Intensitas cahaya matahari yang bervariasi dari kanopi hingga lantai hutan'
    ],
    conservationTip: 'Mencegah penebangan liar (deforestasi) dan menjaga kawasan hutan lindung.'
  },
  {
    id: 'sawah',
    name: 'Ekosistem Sawah',
    category: 'Ekosistem Buatan (Agroekosistem)',
    tagline: 'Ekosistem yang dikelola manusia untuk budidaya tanaman pangan utama.',
    description:
      'Ekosistem sawah merupakan ekosistem buatan yang memiliki keanekaragaman spesies lebih sederhana daripada hutan sehingga memerlukan pengelolaan air dan pengendalian hama secara seimbang.',
    bioticExamples: [
      'Produsen: Tanaman padi, azolla, rumput pematang sawah',
      'Konsumen: Belalang, wereng, tikus sawah, katak, ular sawah, burung bangau',
      'Pengurai: Bakteri pengikat nitrogen, mikroorganisme lumpur, cacing tanah'
    ],
    abioticExamples: [
      'Air irigasi teratur untuk menggenangi petak sawah',
      'Tanah lumpur aluvial yang subur dan kaya mineral',
      'Cahaya matahari penuh tanpa naungan kanopi pohon'
    ],
    conservationTip: 'Menerapkan pengendalian hama terpadu dengan menjaga predator alami seperti burung hantu dan katak.'
  },
  {
    id: 'sungai',
    name: 'Ekosistem Sungai',
    category: 'Ekosistem Air Tawar Mengalir (Lotik)',
    tagline: 'Perairan tawar dengan arus air searah dari hulu ke hilir yang kaya oksigen.',
    description:
      'Aliran air sungai yang terus bergerak membuat kadar oksigen terlarut relatif tinggi. Organisme sungai memiliki adaptasi khusus untuk bertahan terhadap arus, seperti tubuh ramping atau alat pelekat pada batu.',
    bioticExamples: [
      'Produsen: Lumut kerak batu, alga hijau, ganggang air, tumbuhan tepi sungai',
      'Konsumen: Ikan wader, ikan baung, udang sungai, kepiting air tawar, capung',
      'Pengurai: Bakteri akuatik dan jamur air pengurai serasah daun'
    ],
    abioticExamples: [
      'Arus air tawar yang mengalir terus-menerus',
      'Bebatuan dasar sungai, pasir, dan kerikil',
      'Kadar oksigen terlarut tinggi serta suhu air yang sejuk di bagian hulu'
    ],
    conservationTip: 'Tidak membuang sampah atau limbah cair ke aliran sungai dan menjaga vegetasi sempadan sungai.'
  },
  {
    id: 'danau',
    name: 'Ekosistem Danau',
    category: 'Ekosistem Air Tawar Tergenang (Lentik)',
    tagline: 'Cekungan perairan tawar luas dengan pembagian zona cahaya dari tepi hingga dasar.',
    description:
      'Ekosistem danau memiliki air yang relatif tenang sehingga terbagi menjadi zona litoral (tepi dangkal bervegetasi), zona limnetik (perairan terbuka bercahaya), dan zona profundal (dasar dalam yang gelap).',
    bioticExamples: [
      'Produsen: Fitoplankton, teratai, eceng gondok, hydrilla',
      'Konsumen: Zooplankton, ikan nila, ikan mujair, keong air, burung belibis',
      'Pengurai: Bakteri pembusuk di lapisan sedimen dasar danau'
    ],
    abioticExamples: [
      'Air tawar tenang dengan perbedaan suhu berdasarkan kedalaman',
      'Penetrasi cahaya matahari yang menentukan batas zona fotosintesis',
      'Sedimen lumpur dan mineral terlarut di dasar cekungan'
    ],
    conservationTip: 'Mencegah limpasan pupuk berlebih yang dapat memicu ledakan alga (eutrofikasi).'
  },
  {
    id: 'laut',
    name: 'Ekosistem Laut',
    category: 'Ekosistem Air Asin (Bahari)',
    tagline: 'Ekosistem terluas di Bumi dengan kadar garam tinggi dan terumbu karang.',
    description:
      'Mencakup lebih dari 70% permukaan Bumi, ekosistem laut memiliki kadar salinitas tinggi, gelombang, pasang surut, serta zona fotik yang kaya akan fitoplankton dan terumbu karang.',
    bioticExamples: [
      'Produsen: Fitoplankton, rumput laut (makroalga), lamun, zooxanthellae karang',
      'Konsumen: Ikan badut, ikan tuna, penyu, bintang laut, ubur-ubur, paus',
      'Pengurai: Bakteri laut dan cacing polikaeta pengurai bahan organik dasar laut'
    ],
    abioticExamples: [
      'Air asin dengan kadar garam (salinitas) sekitar 3,5%',
      'Gelombang laut, arus samudra, dan pasang surut air laut',
      'Tekanan hidrostatik serta intensitas cahaya matahari yang berkurang seiring kedalaman'
    ],
    conservationTip: 'Melindungi terumbu karang dan hutan mangrove pesisir serta mengurangi sampah plastik laut.'
  }
]);


/* =========================================================
   3. SVG ILLUSTRATIONS FOR 5 ECOSYSTEM TYPES
========================================================= */

function renderEcosystemIllustrationSVG(typeId) {
  switch (typeId) {
    case 'hutan':
      return `
        <svg viewBox="0 0 360 170" class="sq-eko-svg" role="img" aria-label="Ilustrasi ekosistem hutan dengan pepohonan lebat dan sinar matahari">
          <defs>
            <linearGradient id="sq-sky-hutan" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#e8f1ec" />
              <stop offset="100%" stop-color="#f7f4ed" />
            </linearGradient>
          </defs>
          <rect width="360" height="170" rx="14" fill="url(#sq-sky-hutan)" />
          <circle cx="295" cy="38" r="20" fill="#e5c57b" opacity="0.75" />
          <path d="M0 132 Q90 118 180 128 T360 124 L360 170 L0 170 Z" fill="#4f7c66" opacity="0.28" />
          <rect x="66" y="88" width="12" height="58" rx="4" fill="#6b4f3a" />
          <circle cx="72" cy="74" r="34" fill="#2d5a4c" />
          <circle cx="52" cy="84" r="22" fill="#3b705f" />
          <circle cx="94" cy="84" r="22" fill="#23483c" />
          <rect x="168" y="76" width="14" height="72" rx="4" fill="#5e4431" />
          <circle cx="175" cy="58" r="40" fill="#23483c" />
          <circle cx="148" cy="70" r="26" fill="#2d5a4c" />
          <circle cx="202" cy="72" r="25" fill="#3f7866" />
          <rect x="262" y="96" width="10" height="50" rx="4" fill="#6b4f3a" />
          <circle cx="267" cy="84" r="27" fill="#356858" />
          <path d="M0 142 Q120 134 240 142 T360 138 L360 170 L0 170 Z" fill="#2d5a4c" />
          <ellipse cx="122" cy="143" rx="14" ry="5" fill="#b79c6b" opacity="0.7" />
        </svg>
      `;

    case 'sawah':
      return `
        <svg viewBox="0 0 360 170" class="sq-eko-svg" role="img" aria-label="Ilustrasi ekosistem sawah berteras dengan irigasi dan padi">
          <defs>
            <linearGradient id="sq-sky-sawah" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#f3efe4" />
              <stop offset="100%" stop-color="#faf8f5" />
            </linearGradient>
          </defs>
          <rect width="360" height="170" rx="14" fill="url(#sq-sky-sawah)" />
          <circle cx="64" cy="38" r="19" fill="#d9b466" opacity="0.85" />
          <path d="M0 95 L135 66 L255 88 L360 72 L360 170 L0 170 Z" fill="#89a87a" opacity="0.42" />
          <path d="M0 108 Q120 96 240 108 T360 104 L360 170 L0 170 Z" fill="#699362" />
          <path d="M0 128 Q140 118 260 130 T360 124 L360 170 L0 170 Z" fill="#4f7c52" />
          <path d="M24 148 Q180 138 340 150 L360 170 L0 170 Z" fill="#5e96ad" opacity="0.65" />
          <g stroke="#d4b15f" stroke-width="2.2" fill="none" stroke-linecap="round">
            <path d="M48 126 Q46 114 54 108" />
            <path d="M84 124 Q82 112 90 106" />
            <path d="M126 125 Q124 113 132 107" />
            <path d="M174 127 Q172 115 180 109" />
            <path d="M222 126 Q220 114 228 108" />
            <path d="M276 124 Q274 112 282 106" />
          </g>
        </svg>
      `;

    case 'sungai':
      return `
        <svg viewBox="0 0 360 170" class="sq-eko-svg" role="img" aria-label="Ilustrasi ekosistem sungai mengalir di antara bebatuan dan tepian hijau">
          <rect width="360" height="170" rx="14" fill="#edf4f2" />
          <path d="M0 78 L115 54 L225 74 L360 52 L360 170 L0 170 Z" fill="#7aa38e" opacity="0.35" />
          <path d="M0 95 L145 95 L95 170 L0 170 Z" fill="#3a6e5c" />
          <path d="M225 95 L360 95 L360 170 L265 170 Z" fill="#2d5a4c" />
          <path d="M145 95 L225 95 L265 170 L95 170 Z" fill="#4f8da8" />
          <path d="M168 110 Q185 114 198 110" stroke="#e0f2fe" stroke-width="2.5" fill="none" stroke-linecap="round" />
          <path d="M154 134 Q182 140 212 134" stroke="#e0f2fe" stroke-width="2.5" fill="none" stroke-linecap="round" />
          <path d="M142 154 Q180 160 224 154" stroke="#e0f2fe" stroke-width="2.5" fill="none" stroke-linecap="round" />
          <ellipse cx="122" cy="116" rx="14" ry="8" fill="#78828a" />
          <ellipse cx="242" cy="128" rx="16" ry="9" fill="#68727a" />
        </svg>
      `;

    case 'danau':
      return `
        <svg viewBox="0 0 360 170" class="sq-eko-svg" role="img" aria-label="Ilustrasi ekosistem danau tenang dengan zona perairan dan tumbuhan air">
          <rect width="360" height="170" rx="14" fill="#eef3f6" />
          <path d="M0 84 Q95 54 185 78 T360 66 L360 170 L0 170 Z" fill="#89a79a" opacity="0.34" />
          <path d="M0 98 Q180 90 360 98 L360 170 L0 170 Z" fill="#3b6e5c" />
          <ellipse cx="180" cy="126" rx="146" ry="30" fill="#4c88a3" />
          <ellipse cx="180" cy="128" rx="112" ry="18" fill="#67a3bd" opacity="0.65" />
          <ellipse cx="82" cy="126" rx="16" ry="6" fill="#4f8a58" />
          <circle cx="84" cy="122" r="4" fill="#e6a493" />
          <ellipse cx="274" cy="130" rx="18" ry="6" fill="#4f8a58" />
          <path d="M156 126 Q180 129 204 126" stroke="#e0f2fe" stroke-width="2" fill="none" stroke-linecap="round" />
        </svg>
      `;

    case 'laut':
    default:
      return `
        <svg viewBox="0 0 360 170" class="sq-eko-svg" role="img" aria-label="Ilustrasi ekosistem laut dengan gelombang permukaan dan terumbu karang">
          <defs>
            <linearGradient id="sq-sea-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#4e8ca8" />
              <stop offset="100%" stop-color="#27566e" />
            </linearGradient>
          </defs>
          <rect width="360" height="170" rx="14" fill="#f1f5f7" />
          <circle cx="294" cy="34" r="17" fill="#e2be72" opacity="0.8" />
          <path d="M0 64 Q45 56 90 64 T180 64 T270 64 T360 64 L360 170 L0 170 Z" fill="url(#sq-sea-grad)" />
          <path d="M26 88 Q62 82 98 88" stroke="#bae6fd" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.7" />
          <path d="M210 96 Q252 90 294 96" stroke="#bae6fd" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.7" />
          <path d="M0 144 Q120 136 240 144 T360 140 L360 170 L0 170 Z" fill="#c9b084" />
          <path d="M68 144 L68 120 M68 132 L58 124 M68 128 L78 121" stroke="#c97a63" stroke-width="4" stroke-linecap="round" />
          <path d="M276 144 Q272 126 278 114 M286 144 Q290 124 284 112" stroke="#3f826d" stroke-width="4" fill="none" stroke-linecap="round" />
          <ellipse cx="164" cy="112" rx="11" ry="6" fill="#e0a958" />
          <polygon points="151,112 143,107 143,117" fill="#e0a958" />
        </svg>
      `;
  }
}


/* =========================================================
   4. STYLESHEET INJECTION (SCIQUEST 7 DESIGN TOKENS)
========================================================= */

function ensureEkologiStyles() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.getElementById(STYLE_ELEMENT_ID)) return;

  const style = document.createElement('style');
  style.id = STYLE_ELEMENT_ID;
  style.textContent = `
    .sq-eko-module {
      box-sizing: border-box;
      width: 100%;
      font-family: 'DM Sans', system-ui, -apple-system, sans-serif;
      color: #1f2937;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .sq-eko-module *,
    .sq-eko-module *::before,
    .sq-eko-module *::after {
      box-sizing: border-box;
    }

    .sq-eko-card {
      border-radius: 20px;
      border: 1px solid rgba(31, 41, 55, 0.12);
      background: #faf8f5;
      padding: 1.4rem 1.5rem;
      box-shadow: 0 8px 24px rgba(17, 24, 39, 0.04);
    }

    .sq-eko-hero {
      background: linear-gradient(
        135deg,
        rgba(45, 90, 76, 0.08) 0%,
        #faf8f5 52%,
        rgba(183, 156, 107, 0.11) 100%
      );
    }

    .sq-eko-eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.74rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #2d5a4c;
      margin-bottom: 0.45rem;
    }

    .sq-eko-heading {
      margin: 0;
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.45rem;
      font-weight: 700;
      line-height: 1.28;
      color: #182226;
    }

    .sq-eko-section-title {
      margin: 0;
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.22rem;
      font-weight: 700;
      line-height: 1.32;
      color: #182226;
    }

    .sq-eko-lead {
      margin: 0.55rem 0 0;
      font-size: 0.95rem;
      line-height: 1.65;
      color: #374151;
    }

    .sq-eko-hero-top {
      display: grid;
      grid-template-columns: minmax(0, 1.4fr) minmax(240px, 0.9fr);
      gap: 1.25rem;
      align-items: start;
    }

    .sq-eko-progress-box {
      padding: 1rem 1.1rem;
      border-radius: 16px;
      border: 1px solid rgba(45, 90, 76, 0.18);
      background: rgba(255, 255, 255, 0.85);
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
    }

    .sq-eko-progress-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
    }

    .sq-eko-reset-btn {
      appearance: none;
      border: 1px solid rgba(31, 41, 55, 0.16);
      background: #ffffff;
      color: #4b5563;
      border-radius: 999px;
      padding: 0.3rem 0.72rem;
      font-size: 0.75rem;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 160ms ease, color 160ms ease;
    }

    .sq-eko-reset-btn:hover {
      background: #f3f4f6;
      color: #111827;
    }

    /* Relation Diagram (Biotik <-> Abiotik) */
    .sq-eko-relation-strip {
      margin-top: 1.15rem;
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      gap: 0.85rem;
      padding: 0.95rem 1.1rem;
      border-radius: 16px;
      border: 1px dashed rgba(45, 90, 76, 0.28);
      background: rgba(255, 255, 255, 0.78);
    }

    .sq-eko-pillar {
      padding: 0.7rem 0.85rem;
      border-radius: 12px;
    }

    .sq-eko-pillar--biotik {
      background: rgba(45, 90, 76, 0.09);
      border: 1px solid rgba(45, 90, 76, 0.22);
    }

    .sq-eko-pillar--abiotik {
      background: rgba(54, 99, 125, 0.09);
      border: 1px solid rgba(54, 99, 125, 0.22);
    }

    .sq-eko-pillar-title {
      margin: 0 0 0.2rem;
      font-size: 0.86rem;
      font-weight: 700;
      color: #182226;
    }

    .sq-eko-pillar-desc {
      margin: 0;
      font-size: 0.81rem;
      line-height: 1.45;
      color: #4b5563;
    }

    .sq-eko-relation-arrows {
      text-align: center;
      font-size: 0.76rem;
      font-weight: 700;
      color: #7c6233;
      padding: 0.35rem 0.65rem;
      border-radius: 999px;
      background: rgba(183, 156, 107, 0.16);
      border: 1px solid rgba(183, 156, 107, 0.32);
      white-space: nowrap;
    }

    /* Organization Levels & Surrounding Examples */
    .sq-eko-subblock {
      margin-top: 1.2rem;
    }

    .sq-eko-subblock-label {
      margin: 0 0 0.6rem;
      font-size: 0.82rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: #5b6770;
    }

    .sq-eko-level-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.45rem;
    }

    .sq-eko-level-btn {
      appearance: none;
      border-radius: 999px;
      border: 1px solid rgba(31, 41, 55, 0.16);
      background: #ffffff;
      color: #374151;
      padding: 0.45rem 0.9rem;
      font-size: 0.84rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 180ms ease;
    }

    .sq-eko-level-btn:hover {
      border-color: #2d5a4c;
      color: #2d5a4c;
    }

    .sq-eko-level-btn.is-active {
      background: #2d5a4c;
      border-color: #2d5a4c;
      color: #ffffff;
    }

    .sq-eko-level-sep {
      color: #9ca3af;
      font-weight: 700;
      user-select: none;
    }

    .sq-eko-level-detail {
      margin-top: 0.75rem;
      padding: 0.9rem 1.05rem;
      border-radius: 14px;
      border: 1px solid rgba(31, 41, 55, 0.1);
      background: #ffffff;
      font-size: 0.88rem;
      line-height: 1.55;
      color: #374151;
    }

    .sq-eko-examples-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.85rem;
    }

    .sq-eko-example-item {
      padding: 0.9rem 1rem;
      border-radius: 14px;
      border: 1px solid rgba(31, 41, 55, 0.1);
      background: #ffffff;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }

    .sq-eko-example-item h4 {
      margin: 0;
      font-size: 0.92rem;
      font-weight: 700;
      color: #182226;
    }

    .sq-eko-example-item p {
      margin: 0;
      font-size: 0.81rem;
      line-height: 1.48;
      color: #4b5563;
    }

    /* Section Header & Filter Tabs */
    .sq-eko-section-header {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 0.85rem;
      margin-bottom: 1.1rem;
    }

    .sq-eko-filter-group {
      display: inline-flex;
      flex-wrap: wrap;
      gap: 0.45rem;
    }

    .sq-eko-tab-btn {
      appearance: none;
      border-radius: 999px;
      border: 1px solid rgba(31, 41, 55, 0.16);
      background: #ffffff;
      color: #374151;
      padding: 0.46rem 0.95rem;
      font-size: 0.83rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 170ms ease;
    }

    .sq-eko-tab-btn:hover {
      border-color: rgba(45, 90, 76, 0.45);
      color: #182226;
    }

    .sq-eko-tab-btn.is-active {
      background: #2d5a4c;
      border-color: #2d5a4c;
      color: #ffffff;
    }

    .sq-eko-tab-btn--abiotik.is-active {
      background: #36637d;
      border-color: #36637d;
      color: #ffffff;
    }

    /* Biotik & Abiotik Component Cards */
    .sq-eko-comp-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.85rem;
    }

    .sq-eko-comp-btn {
      appearance: none;
      text-align: left;
      width: 100%;
      padding: 0.95rem 1rem;
      border-radius: 16px;
      border: 1.5px solid rgba(31, 41, 55, 0.12);
      background: #ffffff;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
      transition:
        transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 180ms ease,
        box-shadow 180ms ease,
        background-color 180ms ease;
    }

    .sq-eko-comp-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 10px 22px rgba(17, 24, 39, 0.07);
    }

    .sq-eko-comp-btn--biotik {
      border-left: 4px solid #2d5a4c;
    }

    .sq-eko-comp-btn--abiotik {
      border-left: 4px solid #36637d;
    }

    .sq-eko-comp-btn--biotik.is-selected {
      background: rgba(45, 90, 76, 0.08);
      border-color: #2d5a4c;
      box-shadow: 0 8px 20px rgba(45, 90, 76, 0.14);
    }

    .sq-eko-comp-btn--abiotik.is-selected {
      background: rgba(54, 99, 125, 0.08);
      border-color: #36637d;
      box-shadow: 0 8px 20px rgba(54, 99, 125, 0.14);
    }

    .sq-eko-comp-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
    }

    .sq-eko-comp-icon {
      font-size: 1.35rem;
      line-height: 1;
    }

    .sq-eko-comp-pill {
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      padding: 0.18rem 0.55rem;
      border-radius: 999px;
    }

    .sq-eko-comp-pill--biotik {
      background: rgba(45, 90, 76, 0.12);
      color: #23483c;
    }

    .sq-eko-comp-pill--abiotik {
      background: rgba(54, 99, 125, 0.12);
      color: #294e63;
    }

    .sq-eko-comp-name {
      margin: 0;
      font-size: 0.98rem;
      font-weight: 700;
      color: #182226;
    }

    .sq-eko-comp-short {
      margin: 0;
      font-size: 0.82rem;
      line-height: 1.48;
      color: #4b5563;
    }

    /* Inspection Panel (with Empty State) */
    .sq-eko-inspector {
      margin-top: 1.1rem;
      padding: 1.15rem 1.25rem;
      border-radius: 16px;
      border: 1px solid rgba(31, 41, 55, 0.14);
      background: #ffffff;
      transition: border-color 200ms ease, background-color 200ms ease;
    }

    .sq-eko-inspector--biotik {
      border-color: rgba(45, 90, 76, 0.35);
      background: linear-gradient(180deg, rgba(45, 90, 76, 0.04) 0%, #ffffff 100%);
    }

    .sq-eko-inspector--abiotik {
      border-color: rgba(54, 99, 125, 0.35);
      background: linear-gradient(180deg, rgba(54, 99, 125, 0.04) 0%, #ffffff 100%);
    }

    .sq-eko-empty-hint {
      margin: 0;
      font-size: 0.88rem;
      color: #5b6770;
      display: flex;
      align-items: center;
      gap: 0.55rem;
    }

    .sq-eko-inspector-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.85rem;
      margin-top: 0.85rem;
    }

    .sq-eko-inspector-box {
      padding: 0.78rem 0.9rem;
      border-radius: 12px;
      background: #faf8f5;
      border: 1px solid rgba(31, 41, 55, 0.08);
    }

    .sq-eko-inspector-box strong {
      display: block;
      font-size: 0.76rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #5b6770;
      margin-bottom: 0.25rem;
    }

    .sq-eko-inspector-box p {
      margin: 0;
      font-size: 0.84rem;
      line-height: 1.5;
      color: #1f2937;
    }

    /* Food Chain Interactive Flow */
    .sq-eko-chain-track {
      display: flex;
      flex-wrap: wrap;
      align-items: stretch;
      gap: 0.55rem;
      margin: 0.95rem 0;
    }

    .sq-eko-chain-step {
      display: flex;
      align-items: center;
      gap: 0.55rem;
      flex: 1 1 135px;
    }

    .sq-eko-node-btn {
      appearance: none;
      width: 100%;
      height: 100%;
      padding: 0.85rem 0.75rem;
      border-radius: 14px;
      border: 1.5px solid rgba(31, 41, 55, 0.14);
      background: #ffffff;
      text-align: center;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.3rem;
      transition: all 180ms ease;
    }

    .sq-eko-node-btn:hover {
      border-color: #2d5a4c;
      transform: translateY(-2px);
    }

    .sq-eko-node-btn.is-selected {
      background: #2d5a4c;
      border-color: #2d5a4c;
      color: #ffffff;
      box-shadow: 0 8px 18px rgba(45, 90, 76, 0.2);
    }

    .sq-eko-node-icon {
      font-size: 1.45rem;
      line-height: 1;
    }

    .sq-eko-node-name {
      font-size: 0.85rem;
      font-weight: 700;
      line-height: 1.25;
    }

    .sq-eko-node-role {
      font-size: 0.72rem;
      opacity: 0.82;
      line-height: 1.25;
    }

    .sq-eko-energy-arrow {
      flex-shrink: 0;
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      font-size: 0.68rem;
      font-weight: 700;
      color: #8a6d36;
      user-select: none;
    }

    .sq-eko-energy-arrow span:first-child {
      font-size: 1.15rem;
      line-height: 1;
    }

    /* Food Web & Symbiosis Grid */
    .sq-eko-web-layout {
      margin-top: 1.25rem;
      display: grid;
      grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
      gap: 1rem;
      align-items: start;
    }

    .sq-eko-web-panel {
      padding: 1rem 1.1rem;
      border-radius: 16px;
      border: 1px solid rgba(31, 41, 55, 0.11);
      background: #ffffff;
    }

    .sq-eko-web-panel h4 {
      margin: 0 0 0.4rem;
      font-size: 0.96rem;
      font-weight: 700;
      color: #182226;
    }

    .sq-eko-web-svg {
      width: 100%;
      height: auto;
      display: block;
      margin: 0.65rem 0;
    }

    .sq-eko-symbiosis-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.65rem;
      margin-top: 0.65rem;
    }

    .sq-eko-symbiosis-card {
      padding: 0.75rem 0.85rem;
      border-radius: 12px;
      border: 1px solid rgba(31, 41, 55, 0.1);
      background: #faf8f5;
    }

    .sq-eko-symbiosis-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.4rem;
      margin-bottom: 0.25rem;
    }

    .sq-eko-symbiosis-head strong {
      font-size: 0.83rem;
      color: #182226;
    }

    .sq-eko-symbiosis-sign {
      font-size: 0.7rem;
      font-weight: 700;
      padding: 0.12rem 0.45rem;
      border-radius: 999px;
      background: rgba(183, 156, 107, 0.18);
      color: #7c6233;
    }

    .sq-eko-symbiosis-card p {
      margin: 0;
      font-size: 0.78rem;
      line-height: 1.45;
      color: #4b5563;
    }

    /* Ecosystem Types Showcase */
    .sq-eko-type-showcase {
      margin-top: 1rem;
      display: grid;
      grid-template-columns: minmax(260px, 0.95fr) minmax(0, 1.35fr);
      gap: 1.15rem;
      align-items: start;
      padding: 1.1rem;
      border-radius: 16px;
      border: 1px solid rgba(31, 41, 55, 0.11);
      background: #ffffff;
    }

    .sq-eko-svg {
      width: 100%;
      height: auto;
      display: block;
      border-radius: 14px;
      border: 1px solid rgba(31, 41, 55, 0.08);
    }

    .sq-eko-type-lists {
      margin-top: 0.85rem;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.8rem;
    }

    .sq-eko-type-box {
      padding: 0.8rem 0.9rem;
      border-radius: 12px;
    }

    .sq-eko-type-box--biotik {
      background: rgba(45, 90, 76, 0.07);
      border: 1px solid rgba(45, 90, 76, 0.2);
    }

    .sq-eko-type-box--abiotik {
      background: rgba(54, 99, 125, 0.07);
      border: 1px solid rgba(54, 99, 125, 0.2);
    }

    .sq-eko-type-box h5 {
      margin: 0 0 0.4rem;
      font-size: 0.82rem;
      font-weight: 700;
      color: #182226;
    }

    .sq-eko-type-box ul {
      margin: 0;
      padding-left: 1.1rem;
      font-size: 0.81rem;
      line-height: 1.5;
      color: #374151;
    }

    .sq-eko-conservation-note {
      margin-top: 0.8rem;
      padding: 0.65rem 0.85rem;
      border-radius: 10px;
      background: rgba(183, 156, 107, 0.14);
      border: 1px solid rgba(183, 156, 107, 0.3);
      font-size: 0.82rem;
      color: #5c4824;
    }

    .sq-eko-tab-btn:focus-visible,
    .sq-eko-level-btn:focus-visible,
    .sq-eko-comp-btn:focus-visible,
    .sq-eko-node-btn:focus-visible,
    .sq-eko-reset-btn:focus-visible {
      outline: 2px solid #2d5a4c;
      outline-offset: 2px;
    }

    @media (max-width: 900px) {
      .sq-eko-hero-top,
      .sq-eko-web-layout,
      .sq-eko-type-showcase {
        grid-template-columns: 1fr;
      }

      .sq-eko-comp-grid,
      .sq-eko-examples-grid,
      .sq-eko-inspector-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 600px) {
      .sq-eko-card {
        padding: 1.1rem 1rem;
        border-radius: 16px;
      }

      .sq-eko-relation-strip {
        grid-template-columns: 1fr;
      }

      .sq-eko-relation-arrows {
        justify-self: center;
      }

      .sq-eko-comp-grid,
      .sq-eko-examples-grid,
      .sq-eko-inspector-grid,
      .sq-eko-symbiosis-grid,
      .sq-eko-type-lists {
        grid-template-columns: 1fr;
      }

      .sq-eko-chain-step {
        flex: 1 1 100%;
        flex-direction: column;
      }

      .sq-eko-energy-arrow span:first-child {
        transform: rotate(90deg);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .sq-eko-comp-btn,
      .sq-eko-node-btn,
      .sq-eko-tab-btn,
      .sq-eko-level-btn,
      .sq-eko-inspector {
        transition: none !important;
      }
    }
  `;

  document.head.appendChild(style);
}


/* =========================================================
   5. STATE PERSISTENCE HELPERS (SESSION ONLY)
========================================================= */

const TOTAL_EXPLORABLE_ITEMS =
  ECOSYSTEM_COMPONENTS.length + ECOSYSTEM_TYPES.length;

function loadExploredIds() {
  const saved = getSessionStorage(EXPLORATION_STORAGE_KEY, []);
  if (!Array.isArray(saved)) {
    return new Set();
  }

  const validIds = new Set([
    ...ECOSYSTEM_COMPONENTS.map((item) => item.id),
    ...ECOSYSTEM_TYPES.map((item) => item.id)
  ]);

  return new Set(saved.filter((id) => validIds.has(id)));
}

function saveExploredIds(exploredSet) {
  setSessionStorage(EXPLORATION_STORAGE_KEY, Array.from(exploredSet));
}


/* =========================================================
   6. MAIN COMPONENT FACTORY
========================================================= */

export function createKomponenEkosistem(options = {}) {
  const config = {
    persistProgress: options.persistProgress !== false,
    notifyOnComplete: Boolean(options.notifyOnComplete),
    onComponentSelect:
      typeof options.onComponentSelect === 'function'
        ? options.onComponentSelect
        : null,
    onEcosystemSelect:
      typeof options.onEcosystemSelect === 'function'
        ? options.onEcosystemSelect
        : null,
    onExploreComplete:
      typeof options.onExploreComplete === 'function'
        ? options.onExploreComplete
        : null
  };

  const listeners = createListenerRegistry();
  const exploredIds = config.persistProgress ? loadExploredIds() : new Set();

  let hostContainer = null;
  let rootElement = null;
  let progressBarInstance = null;
  let completionTriggered = exploredIds.size >= TOTAL_EXPLORABLE_ITEMS;

  // State interaksi UI (memiliki kondisi awal yang jelas)
  let state = {
    selectedLevelId: 'ekosistem',
    componentFilter: 'all',
    selectedComponentId: null,
    selectedChainId: 'sawah',
    selectedNodeId: 'padi',
    selectedEcosystemId: 'hutan'
  };

  function markExplored(itemId) {
    if (!itemId || exploredIds.has(itemId)) {
      return;
    }

    exploredIds.add(itemId);

    if (config.persistProgress) {
      saveExploredIds(exploredIds);
    }

    if (progressBarInstance) {
      progressBarInstance.setValue(exploredIds.size, TOTAL_EXPLORABLE_ITEMS);
    }

    if (!completionTriggered && exploredIds.size >= TOTAL_EXPLORABLE_ITEMS) {
      completionTriggered = true;

      if (config.notifyOnComplete) {
        toastSuccess(
          'Seluruh komponen biotik, abiotik, dan jenis ekosistem telah kamu jelajahi.',
          'Eksplorasi Materi Selesai'
        );
      }

      if (config.onExploreComplete) {
        config.onExploreComplete({
          chapterId: CHAPTER_META.chapterId,
          slug: CHAPTER_META.slug,
          exploredCount: exploredIds.size,
          totalCount: TOTAL_EXPLORABLE_ITEMS
        });
      }
    }
  }

  function renderOrganizationSectionHTML() {
    const activeLevel =
      ORGANIZATION_LEVELS.find((lvl) => lvl.id === state.selectedLevelId) ||
      ORGANIZATION_LEVELS[3];

    const buttonsMarkup = ORGANIZATION_LEVELS.map((lvl, index) => {
      const isActive = lvl.id === activeLevel.id;
      const sep = index < ORGANIZATION_LEVELS.length - 1
        ? '<span class="sq-eko-level-sep" aria-hidden="true">→</span>'
        : '';

      return `
        <button
          type="button"
          class="sq-eko-level-btn${isActive ? ' is-active' : ''}"
          data-action="select-level"
          data-level-id="${escapeHTML(lvl.id)}"
          aria-pressed="${isActive ? 'true' : 'false'}"
        >
          ${lvl.order}. ${escapeHTML(lvl.name)}
        </button>
        ${sep}
      `;
    }).join('');

    const examplesMarkup = SURROUNDING_EXAMPLES.map((item) => `
      <article class="sq-eko-example-item">
        <h4>${escapeHTML(item.title)}</h4>
        <p><strong>Biotik:</strong> ${escapeHTML(item.biotik)}</p>
        <p><strong>Abiotik:</strong> ${escapeHTML(item.abiotik)}</p>
        <p><strong>Hubungan:</strong> ${escapeHTML(item.relation)}</p>
      </article>
    `).join('');

    return `
      <section class="sq-eko-card sq-eko-hero" aria-labelledby="sq-eko-title-pengertian">
        <div class="sq-eko-hero-top">
          <div>
            <span class="sq-eko-eyebrow">BAB 3 • EKOLOGI & KEANEKARAGAMAN HAYATI</span>
            <h2 id="sq-eko-title-pengertian" class="sq-eko-heading">
              Pengertian Ekosistem & Interaksi Lingkungan
            </h2>
            <p class="sq-eko-lead">
              <strong>Ekosistem</strong> adalah suatu sistem ekologi yang terbentuk oleh hubungan timbal balik
              yang tidak terpisahkan antara <strong>makhluk hidup (komponen biotik)</strong> dengan
              <strong>lingkungan fisiknya (komponen abiotik)</strong>.
            </p>
          </div>

          <div class="sq-eko-progress-box">
            <div data-sq-eko-progress-slot></div>
            <div class="sq-eko-progress-actions">
              <span style="font-size: 0.76rem; color: #5b6770;">
                Klik kartu komponen & ekosistem untuk mengeksplorasi
              </span>
              <button
                type="button"
                class="sq-eko-reset-btn"
                data-action="reset-exploration"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        <div class="sq-eko-relation-strip" aria-label="Diagram hubungan timbal balik biotik dan abiotik">
          <div class="sq-eko-pillar sq-eko-pillar--biotik">
            <p class="sq-eko-pillar-title">🌱 Komponen Biotik (Makhluk Hidup)</p>
            <p class="sq-eko-pillar-desc">
              Produsen, konsumen, dan pengurai yang memengaruhi kesuburan tanah serta kadar oksigen-karbon dioksida.
            </p>
          </div>
          <div class="sq-eko-relation-arrows">
            ⇄ Hubungan Timbal Balik ⇄
          </div>
          <div class="sq-eko-pillar sq-eko-pillar--abiotik">
            <p class="sq-eko-pillar-title">☀️ Komponen Abiotik (Lingkungan Fisik)</p>
            <p class="sq-eko-pillar-desc">
              Air, tanah, cahaya matahari, udara, suhu, dan kelembapan yang menopang kehidupan organisme.
            </p>
          </div>
        </div>

        <div class="sq-eko-subblock">
          <p class="sq-eko-subblock-label">Urutan Satuan Makhluk Hidup dalam Ekosistem (Klik untuk detail)</p>
          <div class="sq-eko-level-bar" role="group" aria-label="Tingkat organisasi ekologi">
            ${buttonsMarkup}
          </div>
          <div class="sq-eko-level-detail" aria-live="polite">
            <strong>${escapeHTML(activeLevel.name)}:</strong> ${escapeHTML(activeLevel.summary)}
            <br />
            <span><strong>Contoh:</strong> ${escapeHTML(activeLevel.example)}</span>
            <br />
            <span style="color: #5b6770;">${escapeHTML(activeLevel.note)}</span>
          </div>
        </div>

        <div class="sq-eko-subblock">
          <p class="sq-eko-subblock-label">Contoh Ekosistem di Sekitar Kita</p>
          <div class="sq-eko-examples-grid">
            ${examplesMarkup}
          </div>
        </div>
      </section>
    `;
  }

  function renderComponentsSectionHTML() {
    const visibleComponents = ECOSYSTEM_COMPONENTS.filter((comp) => {
      if (state.componentFilter === 'all') return true;
      return comp.group === state.componentFilter;
    });

    const selectedComponent = state.selectedComponentId
      ? ECOSYSTEM_COMPONENTS.find((comp) => comp.id === state.selectedComponentId) || null
      : null;

    const cardsMarkup = visibleComponents.map((comp) => {
      const isSelected = selectedComponent?.id === comp.id;
      const isExplored = exploredIds.has(comp.id);

      return `
        <button
          type="button"
          class="sq-eko-comp-btn sq-eko-comp-btn--${comp.group}${isSelected ? ' is-selected' : ''}"
          data-action="select-component"
          data-component-id="${escapeHTML(comp.id)}"
          aria-pressed="${isSelected ? 'true' : 'false'}"
        >
          <div class="sq-eko-comp-top">
            <span class="sq-eko-comp-icon" aria-hidden="true">${escapeHTML(comp.icon)}</span>
            <span class="sq-eko-comp-pill sq-eko-comp-pill--${comp.group}">
              ${isExplored ? '✓ ' : ''}${escapeHTML(comp.badge)}
            </span>
          </div>
          <h4 class="sq-eko-comp-name">${escapeHTML(comp.name)}</h4>
          <p class="sq-eko-comp-short">${escapeHTML(comp.shortDesc)}</p>
        </button>
      `;
    }).join('');

    const inspectorToneClass = selectedComponent
      ? ` sq-eko-inspector--${selectedComponent.group}`
      : '';

    const inspectorHTML = selectedComponent
      ? `
        <div>
          <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem;">
            <h4 style="margin: 0; font-size: 1.05rem; color: #182226;">
              ${escapeHTML(selectedComponent.icon)} ${escapeHTML(selectedComponent.name)}
            </h4>
            <span class="sq-eko-comp-pill sq-eko-comp-pill--${selectedComponent.group}">
              ${escapeHTML(selectedComponent.badge)}
            </span>
          </div>
          <p style="margin: 0.4rem 0 0; font-size: 0.9rem; color: #374151; line-height: 1.55;">
            ${escapeHTML(selectedComponent.shortDesc)}
          </p>
          <div class="sq-eko-inspector-grid">
            <div class="sq-eko-inspector-box">
              <strong>Peran dalam Ekosistem</strong>
              <p>${escapeHTML(selectedComponent.role)}</p>
            </div>
            <div class="sq-eko-inspector-box">
              <strong>Contoh Nyata</strong>
              <p>${escapeHTML(selectedComponent.examples)}</p>
            </div>
            <div class="sq-eko-inspector-box">
              <strong>Dampak Jika Terganggu</strong>
              <p>${escapeHTML(selectedComponent.impact)}</p>
            </div>
          </div>
        </div>
      `
      : `
        <p class="sq-eko-empty-hint">
          <span aria-hidden="true">◈</span>
          <span>
            Belum ada komponen yang dipilih. Klik salah satu kartu <strong>komponen biotik</strong> (hijau)
            atau <strong>komponen abiotik</strong> (biru) di atas untuk melihat peran dan contohnya.
          </span>
        </p>
      `;

    return `
      <section class="sq-eko-card" aria-labelledby="sq-eko-title-komponen">
        <div class="sq-eko-section-header">
          <div>
            <span class="sq-eko-eyebrow">KOMPONEN PENYUSUN EKOSISTEM</span>
            <h3 id="sq-eko-title-komponen" class="sq-eko-section-title">
              Komponen Biotik & Komponen Abiotik
            </h3>
          </div>

          <div class="sq-eko-filter-group" role="tablist" aria-label="Filter kelompok komponen ekosistem">
            <button
              type="button"
              role="tab"
              class="sq-eko-tab-btn${state.componentFilter === 'all' ? ' is-active' : ''}"
              data-action="filter-component"
              data-filter="all"
              aria-selected="${state.componentFilter === 'all' ? 'true' : 'false'}"
            >
              Semua (${ECOSYSTEM_COMPONENTS.length})
            </button>
            <button
              type="button"
              role="tab"
              class="sq-eko-tab-btn${state.componentFilter === 'biotik' ? ' is-active' : ''}"
              data-action="filter-component"
              data-filter="biotik"
              aria-selected="${state.componentFilter === 'biotik' ? 'true' : 'false'}"
            >
              🌱 Biotik (3)
            </button>
            <button
              type="button"
              role="tab"
              class="sq-eko-tab-btn sq-eko-tab-btn--abiotik${state.componentFilter === 'abiotik' ? ' is-active' : ''}"
              data-action="filter-component"
              data-filter="abiotik"
              aria-selected="${state.componentFilter === 'abiotik' ? 'true' : 'false'}"
            >
              💧 Abiotik (6)
            </button>
          </div>
        </div>

        <div class="sq-eko-comp-grid">
          ${cardsMarkup}
        </div>

        <div class="sq-eko-inspector${inspectorToneClass}" aria-live="polite">
          ${inspectorHTML}
        </div>
      </section>
    `;
  }

  function renderInteractionsSectionHTML() {
    const activeChain =
      FOOD_CHAINS[state.selectedChainId] || FOOD_CHAINS.sawah;

    const selectedNode =
      activeChain.nodes.find((node) => node.id === state.selectedNodeId) ||
      activeChain.nodes[0];

    const chainTabsMarkup = Object.values(FOOD_CHAINS).map((chain) => {
      const isSelected = chain.id === activeChain.id;
      return `
        <button
          type="button"
          role="tab"
          class="sq-eko-tab-btn${isSelected ? ' is-active' : ''}"
          data-action="select-chain"
          data-chain-id="${escapeHTML(chain.id)}"
          aria-selected="${isSelected ? 'true' : 'false'}"
        >
          ${escapeHTML(chain.label)}
        </button>
      `;
    }).join('');

    const chainStepsMarkup = activeChain.nodes.map((node, index) => {
      const isSelected = node.id === selectedNode.id;
      const hasArrow = index < activeChain.nodes.length - 1;

      return `
        <div class="sq-eko-chain-step">
          <button
            type="button"
            class="sq-eko-node-btn${isSelected ? ' is-selected' : ''}"
            data-action="select-chain-node"
            data-node-id="${escapeHTML(node.id)}"
            aria-pressed="${isSelected ? 'true' : 'false'}"
          >
            <span class="sq-eko-node-icon" aria-hidden="true">${escapeHTML(node.icon)}</span>
            <span class="sq-eko-node-name">${escapeHTML(node.name)}</span>
            <span class="sq-eko-node-role">${escapeHTML(node.trophic)}</span>
          </button>
          ${
            hasArrow
              ? `<div class="sq-eko-energy-arrow" aria-label="Perpindahan energi ke">
                  <span>→</span>
                  <span>Energi</span>
                </div>`
              : ''
          }
        </div>
      `;
    }).join('');

    const symbiosisMarkup = INTERACTION_PATTERNS.map((pattern) => `
      <article class="sq-eko-symbiosis-card">
        <div class="sq-eko-symbiosis-head">
          <strong>${escapeHTML(pattern.name)}</strong>
          <span class="sq-eko-symbiosis-sign">${escapeHTML(pattern.sign)}</span>
        </div>
        <p>${escapeHTML(pattern.desc)}</p>
        <p style="margin-top: 0.3rem; color: #2d5a4c;">
          <strong>Contoh:</strong> ${escapeHTML(pattern.example)}
        </p>
      </article>
    `).join('');

    return `
      <section class="sq-eko-card" aria-labelledby="sq-eko-title-interaksi">
        <div class="sq-eko-section-header">
          <div>
            <span class="sq-eko-eyebrow">ALIRAN ENERGI & INTERAKSI BIOTIK</span>
            <h3 id="sq-eko-title-interaksi" class="sq-eko-section-title">
              Rantai Makanan, Jaring-Jaring Makanan & Simbiosis
            </h3>
          </div>

          <div class="sq-eko-filter-group" role="tablist" aria-label="Pilih contoh rantai makanan">
            ${chainTabsMarkup}
          </div>
        </div>

        <p style="margin: 0; font-size: 0.88rem; color: #4b5563;">
          ${escapeHTML(activeChain.subtitle)} Klik setiap organisme untuk melihat peran trofiknya:
        </p>

        <div class="sq-eko-chain-track" role="group" aria-label="Urutan rantai makanan">
          ${chainStepsMarkup}
        </div>

        <div class="sq-eko-inspector sq-eko-inspector--biotik" aria-live="polite">
          <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem;">
            <h4 style="margin: 0; font-size: 1rem; color: #182226;">
              ${escapeHTML(selectedNode.icon)} ${escapeHTML(selectedNode.name)}
            </h4>
            <span class="sq-eko-comp-pill sq-eko-comp-pill--biotik">
              ${escapeHTML(selectedNode.trophic)}
            </span>
          </div>
          <p style="margin: 0.45rem 0 0.25rem; font-size: 0.86rem; color: #374151;">
            <strong>Sumber Energi:</strong> ${escapeHTML(selectedNode.energySource)}
          </p>
          <p style="margin: 0; font-size: 0.86rem; color: #374151; line-height: 1.55;">
            ${escapeHTML(selectedNode.explanation)}
          </p>
        </div>

        <div class="sq-eko-web-layout">
          <div class="sq-eko-web-panel">
            <h4>Jaring-Jaring Makanan & Siklus Materi</h4>
            <p style="margin: 0; font-size: 0.83rem; line-height: 1.52; color: #4b5563;">
              Di alam, beberapa rantai makanan saling bertaut membentuk <strong>jaring-jaring makanan</strong>.
              Zat hara dari <strong>pengurai</strong> kembali dimanfaatkan oleh <strong>produsen</strong>.
            </p>
            <svg viewBox="0 0 360 185" class="sq-eko-web-svg" role="img" aria-label="Diagram jaring-jaring makanan ekosistem sawah">
              <rect width="360" height="185" rx="12" fill="#faf8f5" />
              <g stroke="#8a6d36" stroke-width="1.6" fill="none" opacity="0.78">
                <line x1="72" y1="145" x2="55" y2="96" />
                <line x1="72" y1="145" x2="145" y2="96" />
                <line x1="55" y1="96" x2="96" y2="48" />
                <line x1="145" y1="96" x2="96" y2="48" />
                <line x1="145" y1="96" x2="215" y2="48" />
                <line x1="96" y1="48" x2="215" y2="48" />
                <line x1="215" y1="48" x2="300" y2="28" />
                <line x1="145" y1="96" x2="300" y2="28" />
                <path d="M300 44 Q326 115 288 148" stroke="#2d5a4c" stroke-dasharray="4 3" />
                <path d="M245 154 L118 154" stroke="#2d5a4c" stroke-dasharray="4 3" />
              </g>
              <g font-family="DM Sans, sans-serif" font-size="11" font-weight="700" text-anchor="middle">
                <rect x="26" y="138" width="92" height="26" rx="8" fill="#2d5a4c" />
                <text x="72" y="155" fill="#ffffff">🌾 Padi (Produsen)</text>

                <rect x="14" y="80" width="82" height="24" rx="8" fill="#e6f0ec" stroke="#2d5a4c" />
                <text x="55" y="96" fill="#182226">🦗 Belalang</text>

                <rect x="108" y="80" width="76" height="24" rx="8" fill="#e6f0ec" stroke="#2d5a4c" />
                <text x="146" y="96" fill="#182226">🐀 Tikus</text>

                <rect x="58" y="34" width="76" height="24" rx="8" fill="#f3ebd9" stroke="#b79c6b" />
                <text x="96" y="50" fill="#182226">🐸 Katak</text>

                <rect x="178" y="34" width="74" height="24" rx="8" fill="#f3ebd9" stroke="#b79c6b" />
                <text x="215" y="50" fill="#182226">🐍 Ular</text>

                <rect x="262" y="14" width="78" height="24" rx="8" fill="#f7e4df" stroke="#c97a63" />
                <text x="301" y="30" fill="#182226">🦅 Elang</text>

                <rect x="242" y="138" width="102" height="26" rx="8" fill="#36637d" />
                <text x="293" y="155" fill="#ffffff">🍄 Pengurai (Hara)</text>
              </g>
            </svg>
            <p style="margin: 0; font-size: 0.78rem; color: #5b6770;">
              Garis penuh menunjukkan aliran energi makanan; garis putus-putus menunjukkan siklus zat hara melalui pengurai.
            </p>
          </div>

          <div class="sq-eko-web-panel">
            <h4>Pola Interaksi Antarmakhluk Hidup</h4>
            <p style="margin: 0; font-size: 0.83rem; line-height: 1.5; color: #4b5563;">
              Selain makan-dimakan, makhluk hidup berinteraksi melalui simbiosis, predasi, kompetisi, dan netralisme:
            </p>
            <div class="sq-eko-symbiosis-grid">
              ${symbiosisMarkup}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderEcosystemTypesSectionHTML() {
    const activeType =
      ECOSYSTEM_TYPES.find((item) => item.id === state.selectedEcosystemId) ||
      ECOSYSTEM_TYPES[0];

    const typeTabsMarkup = ECOSYSTEM_TYPES.map((item) => {
      const isSelected = item.id === activeType.id;
      const isExplored = exploredIds.has(item.id);
      const shortName = item.name.replace(/^Ekosistem\s+/i, '');

      return `
        <button
          type="button"
          role="tab"
          class="sq-eko-tab-btn${isSelected ? ' is-active' : ''}"
          data-action="select-ecosystem"
          data-ecosystem-id="${escapeHTML(item.id)}"
          aria-selected="${isSelected ? 'true' : 'false'}"
        >
          ${isExplored ? '✓ ' : ''}${escapeHTML(shortName)}
        </button>
      `;
    }).join('');

    const bioticListMarkup = activeType.bioticExamples
      .map((entry) => `<li>${escapeHTML(entry)}</li>`)
      .join('');

    const abioticListMarkup = activeType.abioticExamples
      .map((entry) => `<li>${escapeHTML(entry)}</li>`)
      .join('');

    return `
      <section class="sq-eko-card" aria-labelledby="sq-eko-title-jenis">
        <div class="sq-eko-section-header">
          <div>
            <span class="sq-eko-eyebrow">KEANEKARAGAMAN EKOSISTEM</span>
            <h3 id="sq-eko-title-jenis" class="sq-eko-section-title">
              Jenis-Jenis Ekosistem (Darat, Perairan Tawar & Laut)
            </h3>
          </div>

          <div class="sq-eko-filter-group" role="tablist" aria-label="Pilih jenis ekosistem">
            ${typeTabsMarkup}
          </div>
        </div>

        <div class="sq-eko-type-showcase" aria-live="polite">
          <div>
            ${renderEcosystemIllustrationSVG(activeType.id)}
            <div class="sq-eko-conservation-note">
              <strong>Upaya Pelestarian:</strong> ${escapeHTML(activeType.conservationTip)}
            </div>
          </div>

          <div>
            <span class="sq-eko-comp-pill sq-eko-comp-pill--biotik">
              ${escapeHTML(activeType.category)}
            </span>
            <h4 style="margin: 0.45rem 0 0.25rem; font-family: 'Playfair Display', Georgia, serif; font-size: 1.25rem; color: #182226;">
              ${escapeHTML(activeType.name)}
            </h4>
            <p style="margin: 0 0 0.45rem; font-size: 0.86rem; font-weight: 600; color: #2d5a4c;">
              ${escapeHTML(activeType.tagline)}
            </p>
            <p style="margin: 0; font-size: 0.9rem; line-height: 1.6; color: #374151;">
              ${escapeHTML(activeType.description)}
            </p>

            <div class="sq-eko-type-lists">
              <div class="sq-eko-type-box sq-eko-type-box--biotik">
                <h5>🌱 Contoh Komponen Biotik</h5>
                <ul>${bioticListMarkup}</ul>
              </div>
              <div class="sq-eko-type-box sq-eko-type-box--abiotik">
                <h5>💧 Contoh Komponen Abiotik</h5>
                <ul>${abioticListMarkup}</ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderFullView() {
    if (!rootElement) return;

    rootElement.innerHTML = `
      ${renderOrganizationSectionHTML()}
      ${renderComponentsSectionHTML()}
      ${renderInteractionsSectionHTML()}
      ${renderEcosystemTypesSectionHTML()}
    `;

    const progressSlot = rootElement.querySelector('[data-sq-eko-progress-slot]');
    if (progressSlot) {
      if (progressBarInstance) {
        progressBarInstance.destroy();
      }
      progressBarInstance = createProgressBar({
        title: 'Eksplorasi Kartu Materi',
        size: 'sm',
        value: exploredIds.size,
        target: TOTAL_EXPLORABLE_ITEMS,
        unit: 'konsep'
      });
      progressBarInstance.mount(progressSlot);
    }
  }

  function bindEvents() {
    if (!rootElement) return;

    listeners.clear();

    listeners.addDelegated(rootElement, 'click', '[data-action]', (_event, targetBtn) => {
      const action = targetBtn.dataset.action;

      if (action === 'select-level') {
        const levelId = targetBtn.dataset.levelId;
        if (levelId && levelId !== state.selectedLevelId) {
          state.selectedLevelId = levelId;
          renderFullView();
        }
        return;
      }

      if (action === 'filter-component') {
        const filter = targetBtn.dataset.filter || 'all';
        state.componentFilter = filter;
        if (state.selectedComponentId && filter !== 'all') {
          const currentComp = ECOSYSTEM_COMPONENTS.find(
            (c) => c.id === state.selectedComponentId
          );
          if (currentComp && currentComp.group !== filter) {
            state.selectedComponentId = null;
          }
        }
        renderFullView();
        return;
      }

      if (action === 'select-component') {
        const componentId = targetBtn.dataset.componentId;
        const component = ECOSYSTEM_COMPONENTS.find((c) => c.id === componentId);
        if (!component) return;

        state.selectedComponentId = component.id;
        markExplored(component.id);
        renderFullView();

        if (config.onComponentSelect) {
          config.onComponentSelect({ ...component });
        }
        return;
      }

      if (action === 'select-chain') {
        const chainId = targetBtn.dataset.chainId;
        const chain = FOOD_CHAINS[chainId];
        if (!chain) return;

        state.selectedChainId = chain.id;
        state.selectedNodeId = chain.nodes[0]?.id || null;
        renderFullView();
        return;
      }

      if (action === 'select-chain-node') {
        const nodeId = targetBtn.dataset.nodeId;
        if (nodeId && nodeId !== state.selectedNodeId) {
          state.selectedNodeId = nodeId;
          renderFullView();
        }
        return;
      }

      if (action === 'select-ecosystem') {
        const ecosystemId = targetBtn.dataset.ecosystemId;
        const ecosystem = ECOSYSTEM_TYPES.find((item) => item.id === ecosystemId);
        if (!ecosystem) return;

        state.selectedEcosystemId = ecosystem.id;
        markExplored(ecosystem.id);
        renderFullView();

        if (config.onEcosystemSelect) {
          config.onEcosystemSelect({ ...ecosystem });
        }
        return;
      }

      if (action === 'reset-exploration') {
        exploredIds.clear();
        completionTriggered = false;
        state.selectedComponentId = null;
        if (config.persistProgress) {
          removeSessionStorage(EXPLORATION_STORAGE_KEY);
        }
        renderFullView();
      }
    });
  }

  function mount(targetContainer) {
    const resolved = resolveElement(targetContainer);
    if (!resolved) {
      throw new Error('Target container untuk komponen ekosistem tidak ditemukan.');
    }

    ensureEkologiStyles();

    // Tandai ekosistem awal ('hutan') sebagai dieksplorasi saat pertama kali dibuka
    exploredIds.add(state.selectedEcosystemId);
    if (config.persistProgress) {
      saveExploredIds(exploredIds);
    }

    hostContainer = resolved;
    rootElement = document.createElement('div');
    rootElement.className = 'sq-eko-module';
    rootElement.dataset.sqChapterId = String(CHAPTER_META.chapterId);
    rootElement.dataset.sqWorld = CHAPTER_META.world;

    hostContainer.innerHTML = '';
    hostContainer.appendChild(rootElement);

    renderFullView();
    bindEvents();

    return instance;
  }

  function update(nextState = {}) {
    if (!nextState || typeof nextState !== 'object') {
      return instance;
    }

    state = {
      ...state,
      ...nextState
    };

    if (rootElement) {
      renderFullView();
    }

    return instance;
  }

  function reset() {
    exploredIds.clear();
    completionTriggered = false;
    state = {
      selectedLevelId: 'ekosistem',
      componentFilter: 'all',
      selectedComponentId: null,
      selectedChainId: 'sawah',
      selectedNodeId: 'padi',
      selectedEcosystemId: 'hutan'
    };

    if (config.persistProgress) {
      removeSessionStorage(EXPLORATION_STORAGE_KEY);
    }

    if (rootElement) {
      renderFullView();
    }

    return instance;
  }

  function destroy() {
    listeners.clear();

    if (progressBarInstance) {
      progressBarInstance.destroy();
      progressBarInstance = null;
    }

    if (rootElement && rootElement.parentNode) {
      rootElement.parentNode.removeChild(rootElement);
    }

    rootElement = null;
    hostContainer = null;
  }

  const instance = {
    meta: CHAPTER_META,
    mount,
    update,
    reset,
    destroy,
    getState: () => ({
      ...state,
      exploredCount: exploredIds.size,
      totalExplorable: TOTAL_EXPLORABLE_ITEMS
    }),
    getElement: () => rootElement
  };

  return instance;
}

export function renderKomponenEkosistem(targetContainer, options = {}) {
  const widget = createKomponenEkosistem(options);
  widget.mount(targetContainer);
  return widget;
}

export default {
  CHAPTER_META,
  ECOSYSTEM_COMPONENTS,
  FOOD_CHAINS,
  ECOSYSTEM_TYPES,
  createKomponenEkosistem,
  renderKomponenEkosistem
};