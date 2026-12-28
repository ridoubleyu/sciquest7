import matterParticles from '../assets/images/backgrounds/bg-science-lab.webp';
import matterChanges from '../assets/images/backgrounds/bg-matter-lab.webp';
import heatLab from '../assets/images/backgrounds/bg-hub-expedition.webp';
import livingThings from '../assets/images/backgrounds/bg-mountain-meadow.webp';
import classification from '../assets/images/backgrounds/bg-biology-archive.webp';
import organisms from '../assets/images/organisms/spec-fungi-micro.webp';
import ecosystem from '../assets/images/backgrounds/bg-rainforest-mist.webp';
import foodWeb from '../assets/images/backgrounds/bg-tropical-canopy.webp';
import biodiversity from '../assets/images/backgrounds/bg-ecology-universe.webp';

/*
 * Experience profiles are keyed to the real subchapter IDs in the learning API.
 * All lesson text, illustrations and videos are supplied by the material service.
 * This file only defines visual direction, companion context and learning goals.
 */
export const LEARNING_WORLDS = Object.freeze({
  1: {
    title: 'Ruang Partikel',
    objective: 'Menjelaskan pengertian zat dan membandingkan sifat wujud padat, cair, dan gas.',
    layout: 'microscope tray',
    companion: 'Mika Molekul',
    companionRole: 'teman observasi partikel',
    personality: 'tenang dan teliti',
    companionMark: '•••',
    story: 'Di meja pengamatan, tiga sampel tampak berbeda. Ikuti jejak partikelnya untuk mengenali sifat zat.',
    format: 'Microscopic discovery',
    atmosphere: 'hening · dekat · ingin tahu',
    colors: ['#dce8e2', '#769a91', '#344d54'],
    background: matterParticles,
    environment: 'meja mikroskop dan lembar catatan',
    visualType: 'particles'
  },
  2: {
    title: 'Laboratorium Perubahan',
    objective: 'Mengenali perubahan wujud dan menghubungkannya dengan penerimaan atau pelepasan kalor.',
    layout: 'phase lab',
    companion: 'Lumi Termo',
    companionRole: 'pemandu jejak perubahan wujud',
    personality: 'aktif dan suka mencoba',
    companionMark: '◒',
    story: 'Sebuah bongkah es mulai menerima kalor. Telusuri perubahan yang bisa diamati sebelum dan sesudahnya.',
    format: 'Interactive laboratory',
    atmosphere: 'hangat · bergerak · eksperimental',
    colors: ['#f2e4d7', '#ca8e63', '#684c45'],
    background: matterChanges,
    environment: 'laboratorium perubahan fase',
    visualType: 'phase'
  },
  3: {
    title: 'Stasiun Aliran Kalor',
    objective: 'Membedakan suhu dan kalor serta menjelaskan arah perpindahan kalor.',
    layout: 'measurement station',
    companion: 'Tera Termometer',
    companionRole: 'pencatat suhu dan arah energi',
    personality: 'cermat dan sistematis',
    companionMark: '♨',
    story: 'Dua benda memiliki suhu berbeda. Baca petunjuk pengukuran, lalu tentukan arah perpindahan energinya.',
    format: 'Thermal observation station',
    atmosphere: 'terukur · fokus · analitis',
    colors: ['#e8e5d4', '#bd9a5d', '#435c63'],
    background: heatLab,
    environment: 'stasiun pengamatan suhu',
    visualType: 'heat'
  },
  4: {
    title: 'Jurnal Pengamatan Kehidupan',
    objective: 'Mengidentifikasi ciri makhluk hidup melalui proses kehidupan yang disebutkan pada materi.',
    layout: 'field journal',
    companion: 'Nara Pengamat',
    companionRole: 'penyusun catatan lapangan',
    personality: 'sabar dan jeli mengamati',
    companionMark: '⌕',
    story: 'Di padang pengamatan, gerak saja belum cukup untuk mengenali kehidupan. Periksa ciri pada catatan dengan teliti.',
    format: 'Field observation journal',
    atmosphere: 'terbuka · teliti · penuh pengamatan',
    colors: ['#e5eadb', '#84986c', '#425447'],
    background: livingThings,
    environment: 'padang pengamatan organisme',
    visualType: 'life-signs'
  },
  5: {
    title: 'Arsip Kekerabatan',
    objective: 'Menjelaskan tujuan klasifikasi dan mengenali karakteristik yang dapat menjadi dasar pengelompokan.',
    layout: 'specimen archive',
    companion: 'Sena Sistematik',
    companionRole: 'kurator kartu pembanding',
    personality: 'runtut dan tekun',
    companionMark: '▤',
    story: 'Rak arsip berisi organisme yang beragam. Bandingkan ciri yang relevan agar pengelompokan menjadi bermakna.',
    format: 'Story-based investigation',
    atmosphere: 'tenang · berlapis · investigatif',
    colors: ['#e8e3d5', '#a38968', '#4f5650'],
    background: classification,
    environment: 'arsip spesimen dan catatan taksonomi',
    visualType: 'compare'
  },
  6: {
    title: 'Galeri Keanekaragaman',
    objective: 'Membandingkan kelompok organisme melalui ciri sel, struktur tubuh, dan cara hidup.',
    layout: 'specimen gallery',
    companion: 'Bima Biolog',
    companionRole: 'penjaga ruang koleksi organisme',
    personality: 'penasaran dan terbuka pada bukti',
    companionMark: '✳',
    story: 'Spesimen memiliki cara hidup dan struktur yang berbeda. Temukan ciri yang membantu menempatkan satu kelompok organisme.',
    format: 'Specimen investigation',
    atmosphere: 'rinci · hidup · penuh kontras',
    colors: ['#e6e9e3', '#78907b', '#394d4c'],
    background: organisms,
    environment: 'galeri mikroorganisme dan spesimen',
    visualType: 'kingdom'
  },
  7: {
    title: 'Lantai Hutan Ekosistem',
    objective: 'Membedakan komponen biotik dan abiotik serta peran produsen, konsumen, dan pengurai.',
    layout: 'habitat survey',
    companion: 'Kira Kumbang',
    companionRole: 'pemandu survei komponen habitat',
    personality: 'berani menjelajah dan cermat',
    companionMark: '⌘',
    story: 'Sebuah petak hutan memuat kehidupan dan kondisi fisik. Pisahkan keduanya untuk melihat bagaimana ekosistem tersusun.',
    format: 'Exploration journey',
    atmosphere: 'rimbun · organik · menjelajah',
    colors: ['#dfe8d7', '#69876a', '#3d5647'],
    background: ecosystem,
    environment: 'lantai hutan lembap',
    visualType: 'ecosystem'
  },
  8: {
    title: 'Arus Relasi Kehidupan',
    objective: 'Membedakan jenis interaksi organisme dan menelusuri hubungan dalam jaring-jaring makanan.',
    layout: 'relationship map',
    companion: 'Lila Lebah',
    companionRole: 'pemandu hubungan antarorganisme',
    personality: 'kooperatif dan peka terhadap hubungan',
    companionMark: '✺',
    story: 'Ikuti satu hubungan pada jaring kehidupan. Amati siapa yang memperoleh manfaat dan bagaimana energi mengalir.',
    format: 'Interactive food-web exploration',
    atmosphere: 'mengalir · saling terhubung · dinamis',
    colors: ['#dce8e7', '#639697', '#344f60'],
    background: foodWeb,
    environment: 'tepi terumbu dan jalur relasi organisme',
    visualType: 'reciprocity'
  },
  9: {
    title: 'Koridor Keanekaragaman',
    objective: 'Membedakan tingkat keanekaragaman gen, jenis, dan ekosistem serta mengaitkannya dengan pelestarian.',
    layout: 'conservation field notes',
    companion: 'Aru Penjaga Habitat',
    companionRole: 'teman observasi keanekaragaman dan pelestarian',
    personality: 'reflektif dan peduli habitat',
    companionMark: '❋',
    story: 'Dari variasi dalam satu jenis hingga ragam ekosistem, susun skala keanekaragaman dan pikirkan cara menjaga habitat.',
    format: 'Conservation expedition',
    atmosphere: 'luas · reflektif · penuh harapan',
    colors: ['#e4e8d7', '#879d65', '#3f5948'],
    background: biodiversity,
    environment: 'koridor habitat dan catatan konservasi',
    visualType: 'diversity-map'
  }
});

export function getLearningWorld(subchapterId) {
  const id = Number(subchapterId);
  const world = LEARNING_WORLDS[id];
  return world ? { id, ...world } : null;
}
