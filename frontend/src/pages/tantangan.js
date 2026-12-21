import '../styles/tantangan-map.css';
import { getAllChapters, getChapterWithSubchapters } from '../services/materi-service.js';
import { getChallengeBySubchapterId, getChallengeQuestions, getChallengeAttempts, submitChallengeAttempt, startChallenge as authorizeChallengeStart, abandonChallengeSession } from '../services/tantangan-service.js';
import { getMyProfile } from '../services/profil-service.js';
import { getMyProgress, getXPTransactions, getXPOverview, getAdventureProgress } from '../services/progres-service.js';
import { gameDefinition } from '../features/game-engine/registry.js';
import { adventureAssets } from '../features/game-engine/assets.js';
import { playGameAudioEvent, playSfx } from '../services/audio-service.js';
import { pairMemoryCards } from '../features/game-engine/memory.js';
import { shuffleSequenceIds } from '../features/game-engine/sequence.js';
import { getLocalStorage, setLocalStorage } from '../utils/storage.js';

const EXPLORER_CHARACTERS = Object.freeze({
  boy: { name: 'Explorer Boy', ...adventureAssets.characters.boy, image: adventureAssets.characters.boy.idle },
  girl: { name: 'Explorer Girl', ...adventureAssets.characters.girl, image: adventureAssets.characters.girl.portrait },
});
const readExplorer = () => Object.hasOwn(EXPLORER_CHARACTERS, getLocalStorage('sciquest7:player-character', 'boy')) ? getLocalStorage('sciquest7:player-character', 'boy') : 'boy';

const matterArt=adventureAssets.worlds.matterLaboratory.background;
const lifeArt=adventureAssets.worlds.livingKingdom.background;
const ecoArt=adventureAssets.worlds.ecoAdventure.background;
const lumiArt=adventureAssets.mascot.lumi;
const matterCover=adventureAssets.worlds.matterLaboratory.cover;
const livingCover=adventureAssets.worlds.livingKingdom.cover;
const ecoCover=adventureAssets.worlds.ecoAdventure.cover;

const ADVENTURE_WORLDS = [
  { order: 1, name: 'The Matter Laboratory', tagline: 'Discover the Secrets of Matter.', description: 'Selamat datang di laboratorium sains! Amati berbagai wujud zat dan pecahkan misteri perubahan yang terjadi di sekitar kita.', image: matterCover, theme: 'matter', material: 'Zat dan Perubahannya', destination: '/materi/zat-dan-perubahannya', greeting: 'Hei, penjelajah! Siap menemukan rahasia dunia zat?', story: 'Di laboratorium ini, kamu akan mengamati sifat zat dan menyelidiki perubahan yang terjadi saat energi berpindah.', missionIdeas: [{ name: 'Ice Detective', type: 'Investigasi', description: 'Amati petunjuk pada materi tentang sifat dan ciri zat.' }, { name: 'State of Matter', type: 'Klasifikasi', description: 'Bandingkan sifat berbagai wujud zat dari materi pembelajaran.' }, { name: 'Heat Experiment', type: 'Eksperimen', description: 'Telusuri hubungan kalor dan perubahan yang diamati.' }, { name: 'Unlock the Lab', type: 'Tantangan materi', description: 'Uji pemahamanmu pada materi laboratorium.' }, { name: 'Melting Mystery', type: 'Misteri sains', description: 'Rangkum petunjuk perubahan zat dalam misi penutup.' }] },
  { order: 2, name: 'The Living Kingdom', tagline: 'Discover the Wonders of Living Things.', description: 'Masuki dunia kehidupan dan temukan keanekaragaman organisme. Amati ciri-cirinya dan pelajari dasar klasifikasi.', image: livingCover, theme: 'life', material: 'Klasifikasi Makhluk Hidup', destination: '/materi/klasifikasi-makhluk-hidup', greeting: 'Siap menjadi penjelajah dunia kehidupan?', story: 'Setiap makhluk hidup mempunyai karakteristik unik. Amati organisme dan temukan cara mengelompokkannya berdasarkan bukti.', missionIdeas: [{ name: 'Creature Detective', type: 'Observasi', description: 'Kenali ciri-ciri kehidupan dari materi dan organisme yang dipelajari.' }, { name: 'Classification Match', type: 'Klasifikasi', description: 'Pelajari dasar dan tujuan pengelompokan organisme.' }, { name: 'Sort the Species', type: 'Eksplorasi', description: 'Bandingkan kelompok organisme dan karakteristiknya.' }, { name: 'Biodiversity Puzzle', type: 'Teka-teki materi', description: 'Hubungkan informasi tentang kelompok dan keanekaragaman organisme.' }, { name: 'Kingdom Guardian', type: 'Tantangan materi', description: 'Tinjau kembali konsep klasifikasi makhluk hidup.' }] },
  { order: 3, name: 'The Eco Adventure', tagline: 'Explore and Protect Our Ecosystem.', description: 'Jelajahi lingkungan alam, temukan hubungan antara makhluk hidup dan lingkungannya, serta pelajari keseimbangan ekosistem.', image: ecoCover, theme: 'eco', material: 'Ekologi dan Keanekaragaman Hayati', destination: '/materi/ekologi-dan-keanekaragaman-hayati', greeting: 'Petualangan menjaga keseimbangan alam dimulai sekarang!', story: 'Setiap makhluk hidup memiliki peran. Jelajahi komponen ekosistem, interaksi organisme, dan upaya menjaga keanekaragaman.', missionIdeas: [{ name: 'Ecosystem Detective', type: 'Observasi', description: 'Kenali komponen biotik dan abiotik dalam suatu ekosistem.' }, { name: 'Food Chain Match', type: 'Hubungan ekosistem', description: 'Telusuri interaksi dan aliran energi antarorganisme.' }, { name: 'Save the Ecosystem', type: 'Tantangan materi', description: 'Pelajari keanekaragaman hayati dan pelestariannya.' }, { name: 'Build the Food Web', type: 'Eksplorasi', description: 'Tinjau kembali hubungan dalam jaring-jaring makanan.' }, { name: 'Nature Guardian', type: 'Misi penutup', description: 'Rangkum cara menjaga keseimbangan lingkungan.' }] },
];

const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const excerpt = (value, limit = 210) => {
  const plain = String(value ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return plain.length > limit ? `${plain.slice(0, limit).trim()}…` : plain;
};
const safeImageUrl = (value) => {
  if (typeof value !== 'string' || !value.trim()) return '';
  try { const url = new URL(value, window.location.origin); return ['http:', 'https:'].includes(url.protocol) ? url.href : ''; }
  catch { return ''; }
};
const optionList = (value) => Array.isArray(value)
  ? value.map((item, i) => typeof item === 'object' && item !== null
    ? { key: String(item.value ?? item.id ?? item.key ?? String.fromCharCode(65 + i)), label: String(item.label ?? item.text ?? item.value ?? item.id ?? '') }
    : { key: String.fromCharCode(65 + i), label: String(item) })
  : Object.entries(value ?? {}).map(([key, label]) => ({ key, label: String(label) }));

export function renderPage({ state, navigate, route }) {
  let root;
  let active = true;
  const model = { chapters: [], profile: null, progress: null, adventure:null, xpSummary: null, selected: null, playerCharacter: readExplorer(), explorer:{x:14,y:76,found:[],pose:'idle'}, sessionId:null, activeWorldId: Number(route?.params?.worldId) || null, introVisible: false, introClosing: false, workspace: false, gamePhase:'loading', questions: [], answers: {}, memoryOpenCards:[], questionIndex: 0, result: null, loading: true, error: '', submitting: false, syncWarning: '' };
  try { model.introVisible = Boolean(model.activeWorldId && sessionStorage.getItem(`sq-adventure-intro:${model.activeWorldId}`) !== 'seen'); } catch { model.introVisible = Boolean(model.activeWorldId); }

  const allSubChallenges = (sub) => sub.challenges || (sub.challenge ? [sub.challenge] : []);
  const challengeCount = (chapter) => chapter.subchapters.reduce((n, sub) => n + allSubChallenges(sub).length, 0);
  const chapterStats = (chapter) => {
    const world=model.adventure?.worlds?.find((item)=>Number(item.id)===Number(chapter.id));if(world)return {total:world.totalRequired,passed:world.completed,locked:world.locked,available:world.available,hasUnknown:false,percentage:world.percent};
    const challenges = chapter.subchapters.flatMap(allSubChallenges);
    return { total: challenges.length, passed: challenges.filter((c) => c.completed || c.latest?.passed).length, hasUnknown: challenges.some((c) => c.attemptStatus === 'error') };
  };
  const mapStats = () => {
    if(model.adventure?.adventure)return {...model.adventure.adventure,percentage:model.adventure.adventure.percent,completed:model.adventure.adventure.completed,available:Math.max(0,model.adventure.adventure.total-model.adventure.adventure.completed),hasUnknown:false};
    const challenges = model.chapters.flatMap((chapter) => chapter.subchapters.flatMap(allSubChallenges));
    const completed = challenges.filter((challenge) => challenge.completed || challenge.latest?.passed).length;
    const hasUnknown = challenges.some((challenge) => challenge.attemptStatus === 'error');
    return { total: challenges.length, completed, available: challenges.length - completed, percentage: challenges.length ? Math.round(completed / challenges.length * 100) : 0, hasUnknown };
  };
  const worldStats = (chapter) => {
    const stats = chapterStats(chapter);
    return { ...stats, percentage: stats.total ? Math.round(stats.passed / stats.total * 100) : 0 };
  };
  const renderAchievements = () => {
    const badges = Array.isArray(model.profile?.badges) ? model.profile.badges.filter((badge) => badge && (badge.unlocked === true || badge.isUnlocked === true || model.profile?.unlockedBadgeIds?.includes(String(badge.id)))) : [];
    return `<section class="sq-adventure-achievements" aria-label="Pencapaian siswa"><div><p class="sq-quest-kicker">YOUR FIELD JOURNAL</p><h2>Achievements</h2></div>${badges.length ? `<div class="sq-achievement-list">${badges.map((badge) => `<article><span aria-hidden="true">✦</span><div><b>${esc(badge.name || 'Lencana')}</b><small>${esc(badge.description || 'Pencapaian SciQuest7')}</small></div></article>`).join('')}</div>` : `<p>${Array.isArray(model.profile?.badges) ? 'Belum ada lencana yang tercatat.' : 'Pencapaian akan tampil di sini jika sudah tersedia pada akunmu.'}</p>`}</section>`;
  };
  const renderHeader = () => {
    const name = model.profile?.name || state?.getState?.().auth?.user?.name || 'Penjelajah';
    const totalXP = model.profile?.totalXP;
    const avatar = safeImageUrl(model.profile?.avatarUrl);
    return `<header class="sq-quest-topbar"><a href="/dashboard/siswa" data-route aria-label="Kembali ke dashboard">← <span>Dashboard</span></a><div class="sq-quest-brand"><span class="sq-quest-brand-mark">S7</span><span>SCIQUEST <b>FIELD MAP</b></span></div><div class="sq-quest-user"><span class="sq-quest-xp">✦ ${Number.isFinite(Number(totalXP)) ? `${Number(totalXP)} XP` : 'XP tercatat'}</span>${avatar ? `<img class="sq-quest-avatar" src="${esc(avatar)}" alt="Avatar ${esc(name)}">` : `<span class="sq-quest-avatar">${esc(String(name).trim().charAt(0).toUpperCase() || 'S')}</span>`}<span>${esc(name)} · Siswa</span></div></header>`;
  };

  const renderNode = (chapter, sub, index, selectedId, challenge = sub.challenge) => {
    const progressionStatus = challenge.progression?.status;
    const status = challenge.attemptStatus === 'error' || progressionStatus === 'unavailable'
      ? 'unknown'
      : progressionStatus === 'locked'
        ? 'locked'
        : progressionStatus === 'completed' || challenge.completed
          ? 'lulus'
          : progressionStatus === 'in_progress'
            ? 'dicoba'
            : challenge.latest
              ? (challenge.latest.passed ? 'lulus' : 'dicoba')
              : 'tersedia';
    const isSelected = selectedId === challenge.id;
    const statusLabel = status === 'lulus' ? 'lulus' : status === 'dicoba' ? 'pernah dicoba' : status === 'locked' ? 'terkunci · selesaikan prasyarat' : status === 'unknown' ? 'status belum tersedia' : 'tersedia';
    const pin = status === 'lulus' ? '✓' : status === 'locked' ? '🔒' : String(index + 1).padStart(2, '0');
    const badge = status === 'lulus' ? 'Tuntas' : status === 'dicoba' ? 'Coba lagi' : status === 'locked' ? 'Terkunci' : status === 'unknown' ? 'Status —' : 'Tantangan';
    return `<button type="button" class="sq-map-node sq-map-node--${status}${isSelected ? ' is-selected' : ''}" style="--node-index:${index}" data-select="${challenge.id}" aria-pressed="${isSelected}" aria-label="${esc(challenge.title)}. Status: ${statusLabel}"><span class="sq-map-node-pin">${pin}</span><span class="sq-map-node-label">${esc(sub.title)}${allSubChallenges(sub).length>1?` · ${esc(challenge.title)}`:''}</span><span class="sq-map-node-status">${badge}</span></button>`;
  };

  const renderMap = () => {
    if (model.loading) return `<div class="sq-quest-loading" role="status" aria-live="polite"><span class="sq-quest-spinner"></span><b>Menyiapkan peta lapangan…</b><small>Menghubungkan bab, tantangan, dan progresmu.</small></div>`;
    if (model.error) return `<div class="sq-quest-empty" role="alert"><span>!</span><h2>Peta belum dapat dimuat</h2><p>${esc(model.error)}</p><button class="sq-quest-button" type="button" data-retry>Muat ulang peta</button></div>`;
    if (model.activeWorldId) return renderWorldPage();
    if (!model.chapters.length) return `<div class="sq-quest-empty"><span>⌁</span><h2>Belum ada area belajar</h2><p>Bab dan tantangan akan muncul di sini saat tersedia.</p><a class="sq-quest-button" href="/materi" data-route>Buka materi</a></div>`;
    const stats = mapStats();
    const worlds = ADVENTURE_WORLDS.map((world) => {const chapter=model.chapters.find((item)=>Number(item.chapterOrder)===world.order)||null;const saved=model.adventure?.worlds?.find((item)=>Number(item.chapterId)===Number(chapter?.id));const cover=safeImageUrl(saved?.coverUrl)||world.image;return {...world,name:saved?.title||world.name,tagline:saved?.subtitle||world.tagline,description:saved?.description||world.description,image:cover,heroImage:safeImageUrl(saved?.backgroundUrl)||cover,illustrationImage:safeImageUrl(saved?.illustrationUrl)||lumiArt,theme:saved?.themeKey||world.theme,chapter};}).filter((world)=>!model.adventure||model.adventure.worlds?.some((item)=>Number(item.chapterId)===Number(world.chapter?.id)));
    if (model.activeWorldId) {
      const world = worlds.find((item) => item.chapter?.id === model.activeWorldId);
      if (!world) return `<div class="sq-quest-empty"><h2>Dunia belum tersedia</h2><p>Bab ini belum terhubung ke peta petualangan.</p><a class="sq-quest-button" href="/tantangan" data-route>Kembali ke peta</a></div>`;
      const progress = worldStats(world.chapter);
      return `<section class="sq-world-detail sq-world-detail--${world.theme}"><a class="sq-world-back" href="/tantangan" data-route>← Semua dunia</a><div class="sq-world-detail-hero"><img src="${world.image}" alt="Ilustrasi ${esc(world.name)}" fetchpriority="high"><div class="sq-world-detail-copy"><p class="sq-quest-kicker">WORLD 0${world.order} · ${esc(world.material)}</p><h1>${esc(world.name)}</h1><p class="sq-world-tagline">${esc(world.tagline)}</p><p>${esc(world.description)}</p><div class="sq-world-summary"><b>${progress.total}</b> misi <i></i><b>${progress.passed}</b> selesai <i></i><b>${progress.percentage}%</b> progres</div></div></div><div class="sq-world-missions"><div class="sq-world-missions-heading"><div><p class="sq-quest-kicker">JOURNEY PATH</p><h2>Misi di dunia ini</h2></div><a href="${world.destination}" data-route class="sq-quest-text-link">Buka materi ↗</a></div>${world.chapter.subchapters.length ? world.chapter.subchapters.map((sub) => { const missions = allSubChallenges(sub); return `<section class="sq-world-subchapter"><div><span class="sq-world-subchapter-index">${String(sub.subchapterOrder || 1).padStart(2,'0')}</span><h3>${esc(sub.title)}</h3></div>${missions.length ? missions.map((challenge) => { const progressionStatus=challenge.progression?.status; const status = challenge.attemptStatus === 'error' || progressionStatus === 'unavailable' ? 'unknown' : progressionStatus === 'locked' ? 'locked' : challenge.completed || challenge.latest?.passed ? 'completed' : challenge.latest || progressionStatus === 'in_progress' ? 'progress' : 'available'; const label = status === 'completed' ? 'Selesai' : status === 'progress' ? 'Lanjutkan' : status === 'locked' ? 'Terkunci · selesaikan prasyarat' : status === 'unknown' ? 'Status belum dimuat' : 'Tersedia'; return `<button type="button" class="sq-world-mission sq-world-mission--${status}" data-select="${challenge.id}"><span class="sq-world-mission-mark">${status === 'completed' ? '✓' : '✦'}</span><span><b>${esc(challenge.title)}</b><small>${label} · ${Number(challenge.xpReward)} XP</small></span><span aria-hidden="true">→</span></button>`; }).join('') : '<p class="sq-world-empty">Belum ada misi tersedia pada submateri ini.</p>'}</section>`; }).join('') : '<div class="sq-world-empty">Submateri untuk dunia ini belum tersedia.</div>'}</div></section>`;
    }
    if (!worlds.length) return `<div class="sq-quest-empty"><h2>Belum ada dunia petualangan</h2><p>Materi belum memiliki chapter yang dapat ditampilkan.</p></div>`;
    return `<section class="sq-world-selection" aria-labelledby="sq-world-heading"><div class="sq-world-section-heading"><div><p class="sq-quest-kicker">CHOOSE YOUR NEXT EXPEDITION</p><h2 id="sq-world-heading">Three Science Worlds</h2><p>Tiap dunia mengikuti materi dan misi yang tersedia di SciQuest7.</p></div><div class="sq-world-overall"><span>ADVENTURE PROGRESS</span><b>${stats.hasUnknown ? '—' : `${stats.percentage}%`}</b><div class="sq-world-progress-track"><i style="width:${stats.hasUnknown ? 0 : stats.percentage}%"></i></div><small>${stats.hasUnknown ? 'Riwayat belum lengkap' : `${stats.completed} dari ${stats.total} misi selesai`}</small></div></div><div class="sq-adventure-mode-guide" aria-label="Cara bermain SciQuest7"><article><p>ADVENTURE MAP · MINI-GAMES</p><h3>Tantangan per submateri</h3><p>Setiap misi memakai satu mini-game. Jawaban dinilai server; nilai lulus, bintang, dan XP mengikuti aturan misi.</p><ul class="sq-adventure-game-types"><li><b>Science Detective</b><span>Amati petunjuk, identifikasi spesimen.</span></li><li><b>True/False Arena</b><span>Nilai pernyataan IPA.</span></li><li><b>Unlock the Lab</b><span>Jawab soal untuk membuka lab.</span></li><li><b>Science Sorting Lab</b><span>Kelompokkan objek ke kategori.</span></li><li><b>Memory Match</b><span>Pasangkan kartu konsep.</span></li><li><b>Sequence Mission</b><span>Susun langkah sesuai urutan.</span></li><li><b>Science Escape Room</b><span>Pecahkan teka-teki tiap stage.</span></li><li><b>Science Boss Battle</b><span>Jawab ronde untuk menaklukkan penjaga sains.</span></li></ul></article><article><p>THE SCIENCE EXPEDITION · OPEN WORLD 2D</p><h3>Eksplorasi dunia bebas</h3><p>Pilih karakter, temukan spesimen, lakukan eksperimen perubahan wujud, lalu pulihkan habitat sungai. Progress dan achievement tersimpan di jurnal game; mode ini saat ini belum memberi XP atau badge resmi.</p><a href="/expedition" data-route>Buka The Science Expedition <span aria-hidden="true">→</span></a></article></div><div class="sq-world-grid">${worlds.map((world) => { const progress = world.chapter ? worldStats(world.chapter) : { total: 0, passed: 0, percentage: 0 }; return `<article class="sq-world-card sq-world-card--${world.theme}"><div class="sq-world-card-art"><img src="${world.image}" alt="" loading="lazy"><span>WORLD 0${world.order}</span><span class="sq-world-stamp">${world.chapter ? progress.total ? 'EXPEDITION OPEN' : 'NO MISSIONS YET' : 'MATERIAL UNAVAILABLE'}</span></div><div class="sq-world-card-content"><p class="sq-world-card-material">${esc(world.material)}</p><h3>${esc(world.name)}</h3><p class="sq-world-tagline">${esc(world.tagline)}</p><p class="sq-world-description">${esc(world.description)}</p><div class="sq-world-card-progress"><div><b>${progress.passed}</b> / ${progress.total} misi selesai</div><b>${progress.total ? `${progress.percentage}%` : '—'}</b></div><div class="sq-world-progress-track"><i style="width:${progress.percentage}%"></i></div>${world.chapter ? `<a href="/tantangan/dunia/${world.chapter.id}" data-route class="sq-quest-button">Explore World <span>→</span></a>` : '<span class="sq-world-unavailable">Materi dunia ini belum tersedia</span>'}</div></article>`; }).join('')}</div></section>`;
    /* Existing field map retained below as the mission selection visual. */
    return `<div class="sq-adventure-map" aria-label="Peta area tantangan IPA">
      <svg class="sq-map-landscape" viewBox="0 0 1100 510" role="img" aria-labelledby="sq-map-title sq-map-desc" preserveAspectRatio="xMidYMid slice"><title id="sq-map-title">Peta petualangan sains</title><desc id="sq-map-desc">Jalur berkelok menghubungkan tiga area belajar: laboratorium zat, arsip kehidupan, dan lembah ekologi.</desc>
        <defs><linearGradient id="sq-sky" x2="0" y2="1"><stop stop-color="#d8edf0"/><stop offset="1" stop-color="#f8f3d9"/></linearGradient><linearGradient id="sq-hill" x2="0" y2="1"><stop stop-color="#a7cda7"/><stop offset="1" stop-color="#6b9e80"/></linearGradient><linearGradient id="sq-river" x2="0" y2="1"><stop stop-color="#8bc8cf"/><stop offset="1" stop-color="#4c99a8"/></linearGradient></defs>
        <rect width="1100" height="510" fill="url(#sq-sky)"/><circle cx="906" cy="80" r="39" fill="#f5c86c" opacity=".9"/><path d="M0 238 112 133l76 73 116-127 117 141 126-114 132 133 111-92 153 123v240H0Z" fill="#cad9bc"/><path d="M0 292 148 194l116 108 121-95 123 99 132-115 147 111 133-105 180 109v204H0Z" fill="url(#sq-hill)"/><path d="M0 365c130-36 184 42 292 2s149-41 226 4 148 42 230 1 176-28 352 22v116H0Z" fill="#83b38c"/><path d="M0 425c163-67 235 18 333-1s156-88 263-28 170 70 277 17 154-39 227-24v121H0Z" fill="#d8e5b1"/><path d="M-20 364c169-44 180 29 296 21s176-80 259-45 151 59 241 21 177-47 254-22 121 36 101 73-133 16-236 55-174 17-263-8-166-38-257-12-212 47-289-4-86-54-106-79Z" fill="url(#sq-river)" opacity=".9"/><path d="M30 310c145-87 205 70 337-7s145-93 243 1 194 39 287-14" fill="none" stroke="#f8e7b4" stroke-width="17" stroke-linecap="round" stroke-dasharray="3 2"/><g fill="#4c8069"><path d="M79 285 96 222l18 63z"/><path d="M70 287h52v8H70z"/><path d="M394 300 412 232l18 68z"/><path d="M384 302h56v8h-56z"/><path d="M816 310 835 238l20 72z"/><path d="M806 312h58v8h-58z"/><path d="M967 345 983 286l18 59z"/><path d="M957 347h51v8h-51z"/></g><g aria-hidden="true"><path d="M519 366v-31h64v31Z" fill="#f3ddb0" stroke="#fff5dd" stroke-width="3"/><path d="m514 335 37-24 37 24Z" fill="#aa7150"/><path d="M543 349h15v17h-15Z" fill="#78a5a0"/><path d="M551 311v-15m-7 8h14" stroke="#fff6da" stroke-width="4" stroke-linecap="round"/><path d="M505 371h92" stroke="#e7cf9d" stroke-width="5" stroke-linecap="round"/><path d="M199 382v-22m-12 22h24m-18-20-8-12m16 12 9-13" stroke="#f3eed2" stroke-width="3" stroke-linecap="round"/><circle cx="188" cy="349" r="5" fill="#769a63"/><circle cx="213" cy="347" r="5" fill="#769a63"/><path d="M628 374c13-18 31-18 43 0m-36-3 4-13m14 12 6-15" fill="none" stroke="#fff5dc" stroke-width="3" stroke-linecap="round"/></g><g fill="#fff" opacity=".7"><ellipse cx="145" cy="87" rx="44" ry="12"/><ellipse cx="167" cy="81" rx="21" ry="17"/><ellipse cx="583" cy="69" rx="40" ry="10"/><ellipse cx="600" cy="61" rx="22" ry="17"/></g>
      </svg><div class="sq-map-overlay"><div class="sq-map-maplabel"><span>FIELD MAP · IPA KELAS 7</span><b>Jalur penemuan</b><small>Pilih satu titik untuk melihat misi.</small><div class="sq-map-progress" role="group" aria-label="Progres tantangan"><span><b>${stats.hasUnknown ? '—' : stats.completed}</b> lulus</span><i></i><span><b>${stats.hasUnknown ? '—' : stats.available}</b> tersedia</span>${stats.hasUnknown ? '<small>Status percobaan belum dapat dimuat</small>' : `<span class="sq-map-progress-bar" role="progressbar" aria-label="Progres penyelesaian tantangan" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${stats.percentage}"><i style="width:${stats.percentage}%"></i></span><small>${stats.percentage}% progres</small>`}<small>${Number(model.xpSummary?.breakdown?.challengeXP ?? 0)} XP tantangan tercatat</small></div></div>
      ${model.chapters.map((chapter, areaIndex) => { const stats = chapterStats(chapter); const nodes = chapter.subchapters.filter((s) => allSubChallenges(s).length); return `<section class="sq-map-area sq-map-area--${areaIndex % 3}" aria-label="${esc(chapter.title)}"><div class="sq-map-area-heading"><span>AREA ${String(areaIndex + 1).padStart(2, '0')}</span><h2>${esc(chapter.title)}</h2><small>${stats.hasUnknown ? 'Status percobaan belum lengkap' : `${stats.passed} dari ${stats.total} tantangan lulus`}</small></div><div class="sq-map-nodes">${nodes.flatMap((sub,i)=>allSubChallenges(sub).map((challenge,j)=>renderNode(chapter,sub,i+j,model.selected?.challenge.id,challenge))).join('') || '<p class="sq-map-no-challenge">Belum ada tantangan di area ini.</p>'}</div></section>`; }).join('')}
      <div class="sq-map-legend"><span><i class="sq-legend-dot"></i> Tersedia</span><span><i class="sq-legend-dot is-tried"></i> Pernah dicoba</span><span><i class="sq-legend-dot is-passed">✓</i> Lulus</span></div></div></div>`;
  };

  const renderWorldPage = () => {
    const chapter = model.chapters.find((item) => item.id === model.activeWorldId);
    const world = ADVENTURE_WORLDS.find((item) => item.order === Number(chapter?.chapterOrder));
    if (!chapter || !world) return `<div class="sq-quest-empty"><h2>Dunia belum tersedia</h2><p>Chapter untuk world ini belum ditemukan dalam data materi.</p><a class="sq-quest-button" href="/tantangan" data-route>Kembali ke peta</a></div>`;
    const missions = chapter.subchapters.flatMap((subchapter) => allSubChallenges(subchapter).map((challenge) => ({ challenge, subchapter })));
    const progress = worldStats(chapter);
    const xp = model.xpSummary;
    const requiredMissions=missions.filter(({challenge})=>challenge.progression?.required!==false&&challenge.progression?.status!=='unavailable');
    const earned = requiredMissions.filter(({ challenge }) => challenge.progression?.status==='completed'||challenge.completed||challenge.latest?.passed).length;
    const rewardXP = Number(model.adventure?.worlds?.find((item)=>Number(item.id)===Number(chapter.id))?.xpEarned||0);
    const missionStatus = (challenge) => challenge.attemptStatus === 'error' ? 'unknown' : challenge.progression?.status || (challenge.completed || challenge.latest?.passed ? 'completed' : 'available');
    const statusText = { unknown: 'Status belum termuat', completed: 'Selesai', progress: 'Progres tersimpan', available: 'Tersedia', locked:'Terkunci', unavailable:'Konten belum siap' };
    const slots = Math.max(5, missions.length);
    const worldIndex = ADVENTURE_WORLDS.findIndex((item) => item.order === world.order);
    const adjacent = (offset) => {
      const item = ADVENTURE_WORLDS[worldIndex + offset];
      const target = item && model.chapters.find((candidate) => candidate.chapterOrder === item.order);
      return target ? `<a href="/tantangan/dunia/${target.id}" data-route>${esc(item.name)} →</a>` : `<span aria-disabled="true">${esc(item?.name || '—')}</span>`;
    };
    return `<section class="sq-world-page sq-world-page--${world.theme}" aria-label="${esc(world.name)}">
      <div class="sq-world-hero"><img src="${world.heroImage||world.image}" alt="Lingkungan petualangan ${esc(world.name)}" fetchpriority="high"><div class="sq-world-hero-shade"></div><a class="sq-world-back sq-world-back--hero" href="/tantangan" data-route>← Science Adventure Map</a><div class="sq-world-hero-copy"><p class="sq-world-eyebrow">WORLD 0${world.order} · ${esc(world.material)}</p><h1>${esc(world.name)}</h1><p class="sq-world-hero-tagline">${esc(world.tagline)}</p><p>${esc(world.description)}</p><div class="sq-world-hero-facts"><span>✦ ${xp ? Number(xp.totalXP).toLocaleString('id-ID') : '—'} XP</span><span>${xp ? `Level ${Number(xp.level)}` : 'Level —'}</span><span>${progress.passed}/${progress.total} misi selesai</span></div></div><img class="sq-world-lumi" src="${world.illustrationImage||lumiArt}" alt="Ilustrasi ${esc(world.name)}"></div>
      ${model.introVisible ? `<section class="sq-world-story sq-world-story--intro${model.introClosing ? ' is-closing' : ''}" aria-labelledby="sq-world-story-title"><div class="sq-world-story-paper"><span class="sq-world-story-label">LUMI'S FIELD NOTE · WORLD 0${world.order}</span><div class="sq-world-story-copy"><p class="sq-world-greeting">${esc(world.greeting)}</p><h2 id="sq-world-story-title">Your expedition begins here</h2><p>${esc(world.story)}</p></div><img src="${lumiArt}" alt="" aria-hidden="true"><button type="button" class="sq-quest-button" data-start-exploration>${world.order === 2 ? 'EXPLORE THE KINGDOM' : world.order === 3 ? 'ENTER THE ECOSYSTEM' : 'START EXPLORATION'} <span>→</span></button></div></section>` : ''}
      <section class="sq-world-progress-panel" aria-label="Progres ${esc(world.name)}"><div class="sq-world-progress-copy"><p class="sq-quest-kicker">WORLD PROGRESS</p><h2>Your expedition log</h2><p>Progres dihitung dari riwayat challenge milik akunmu.</p></div><div class="sq-world-progress-metrics"><div><b>${progress.total}</b><span>Misi tersedia</span></div><div><b>${progress.hasUnknown ? '—' : progress.passed}</b><span>Selesai</span></div><div><b>${progress.hasUnknown ? '—' : progress.available}</b><span>Belum tuntas</span></div><div><b>—</b><span>Terkunci*</span></div></div><div class="sq-world-progress-meter"><span role="progressbar" aria-label="Progres world" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress.hasUnknown ? 0 : progress.percentage}"><i style="width:${progress.hasUnknown ? 0 : progress.percentage}%"></i></span><b>${progress.hasUnknown ? 'Status belum lengkap' : `${progress.percentage}%`}</b></div><p class="sq-world-reward-note">Reward yang tercatat pada challenge dunia ini: <b>${rewardXP} XP</b> total nilai reward challenge. XP diberikan oleh server setelah lulus.</p></section>
      <section class="sq-world-journey" id="sq-world-missions" aria-labelledby="sq-world-missions-title"><header><div><p class="sq-quest-kicker">MISSION EXPLORATION MAP</p><h2 id="sq-world-missions-title">Follow the discovery trail</h2><p>${missions.length} misi terpublikasi. Kunci misi mengikuti prasyarat yang tersimpan.</p></div><span class="sq-world-count">${String(progress.passed).padStart(2,'0')} / ${progress.total}<br><small>missions complete</small></span></header><div class="sq-mission-path sq-mission-path--${world.theme}"><svg class="sq-mission-trail" viewBox="0 0 1000 210" preserveAspectRatio="none" aria-hidden="true"><path d="M35 115 C130 115 110 45 220 45 S315 165 420 165 S515 55 620 55 S715 150 820 150 S900 92 970 92"/></svg>${Array.from({ length: slots }, (_, index) => { const mission = missions[index]; const idea = world.missionIdeas[index] || { name: `Mission ${String(index + 1).padStart(2,'0')}`, type: 'Challenge', description: '' }; if (!mission) return `<article class="sq-mission-node sq-mission-node--empty" style="--mission-index:${index}" aria-label="Mission slot ${index + 1} belum memiliki challenge"><span class="sq-mission-node-number">${String(index + 1).padStart(2,'0')}</span><div class="sq-mission-card"><p class="sq-quest-kicker">MISSION ${String(index + 1).padStart(2,'0')} · NOT AVAILABLE</p><h3>${esc(idea.name)}</h3><p>${esc(idea.description)}</p><span class="sq-mission-status">Belum ada challenge terpublikasi pada relasi submateri.</span></div></article>`; const { challenge, subchapter } = mission; const status = missionStatus(challenge); const kind = ({ guess_image: 'Tebak Gambar', true_false: 'Benar atau Salah', multiple_choice: 'Pilihan Ganda' })[challenge.type] || challenge.type || idea.type; return `<article class="sq-mission-node sq-mission-node--${status}" style="--mission-index:${index}"><span class="sq-mission-node-number">${status === 'completed' ? '✓' : status==='locked'?'🔒':String(index + 1).padStart(2,'0')}</span><div class="sq-mission-card"><p class="sq-quest-kicker">MISSION ${String(index + 1).padStart(2,'0')} · ${esc(kind)}</p><h3>${esc(challenge.title)}</h3><span class="sq-mission-theme">${esc(idea.name)} · ${esc(subchapter.title)}</span><p>${esc(challenge.progression?.requirement?.message||excerpt(challenge.description || `${idea.description} Tantangan ini terhubung dengan submateri ${subchapter.title}.`, 145))}</p><div class="sq-mission-card-footer"><span class="sq-mission-status"><i aria-hidden="true"></i>${statusText[status]}</span><b>✦ ${Number(challenge.xpReward)} XP · ${'★'.repeat(challenge.progression?.bestStars||0)}</b></div><button type="button" class="sq-quest-button" data-world-play="${challenge.id}" ${['unknown','locked','unavailable'].includes(status) ? 'disabled aria-disabled="true"' : ''}>${status === 'completed' ? 'Play again' : status === 'progress' ? 'Continue' : status === 'locked' ? 'Locked' : status === 'unknown' ? 'Status unavailable' : 'Play mission'} <span>→</span></button></div></article>`; }).join('')}</div></section>
      ${earned === requiredMissions.length && requiredMissions.length ? `<section class="sq-world-complete"><span>✦</span><div><p class="sq-quest-kicker">WORLD COMPLETE</p><h2>Expedition complete!</h2><p>Semua misi wajib yang tersedia di dunia ini telah lulus.</p></div></section>` : ''}
      <nav class="sq-world-footer" aria-label="Navigasi antar world"><a href="/tantangan" data-route>← Kembali ke Adventure Map</a><div>${adjacent(-1)}${adjacent(1)}</div></nav>
    </section>`;
  };

  const renderMission = () => {
    const found = model.selected;
    if (!found) return `<aside class="sq-quest-mission sq-quest-mission--empty"><span class="sq-quest-mission-icon">⌖</span><div><p class="sq-quest-kicker">MISSION BOARD</p><h2>Pilih titik di peta</h2><p>Setiap penanda menuju tantangan yang tersedia di materi. Detail nilai dan reward mengikuti data sistem.</p></div><a href="/materi" data-route class="sq-quest-text-link">Lihat materi ↗</a></aside>`;
    const { challenge, subchapter, chapter } = found;
    const latest = challenge.latest;
    const isCompleted = Boolean(challenge.completed || challenge.progression?.status === 'completed' || latest?.passed);
    const statusText = challenge.progression?.status === 'locked' ? challenge.progression.requirement?.message || 'Selesaikan prasyarat untuk membuka misi.' : challenge.progression?.status === 'unavailable' ? 'Konfigurasi misi belum siap dipublikasikan' : challenge.attemptStatus === 'error' ? 'Riwayat percobaan belum dapat dimuat' : isCompleted ? 'Tantangan lulus' : challenge.progression?.status === 'in_progress' ? 'Ada sesi aktif · mulai ulang untuk bermain' : latest ? 'Pernah dicoba · masih bisa mengulang' : 'Belum pernah dicoba';
    return `<aside class="sq-quest-mission" aria-live="polite"><div class="sq-quest-mission-head"><div><p class="sq-quest-kicker">MISSION BOARD · AREA ${String(chapter.chapterOrder || 1).padStart(2, '0')}</p><h2>${esc(challenge.title)}</h2><p>${esc(chapter.title)} <span>›</span> ${esc(subchapter.title)}</p></div><span class="sq-quest-mission-icon">✦</span></div><p class="sq-quest-description">${esc(excerpt(challenge.description || subchapter.content || chapter.description) || 'Tinjau materi pada subbab ini, lalu jawab pertanyaan tantangannya.')}</p><div class="sq-quest-meta"><div><small>PERTANYAAN</small><b>${Number(challenge.questionCount) > 0 ? challenge.questionCount : 'Lihat saat mulai'}</b></div><div><small>AMBANG LULUS</small><b>${Number(challenge.passingScore)}%</b></div><div><small>REWARD SISTEM</small><b>${Number(challenge.xpReward)} XP</b></div></div><div class="sq-quest-mission-status"><span class="sq-status-mark ${latest?.passed ? 'is-passed' : latest ? 'is-tried' : ''}">${challenge.progression?.status==='locked'?'🔒':isCompleted ? '✓' : latest ? '↻' : '•'}</span><span>${esc(statusText)}</span>${latest ? `<small>Nilai terbaik ${Number(latest.score)}%</small>` : ''}</div>${model.syncWarning ? `<p class="sq-quest-warning" role="status">${esc(model.syncWarning)}</p>` : ''}<div class="sq-quest-mission-actions"><button type="button" class="sq-quest-button" data-start ${['locked','unavailable'].includes(challenge.progression?.status)?'disabled':''}>${challenge.progression?.status==='locked'?'Terkunci':challenge.progression?.status==='in_progress'?'Mulai ulang sesi':isCompleted ? 'Ulangi tantangan' : latest ? 'Coba lagi' : 'Mulai tantangan'} <span>→</span></button><a href="/materi/pengalaman?subchapterId=${encodeURIComponent(subchapter.id)}" data-route class="sq-quest-text-link">Buka materi subbab ↗</a></div></aside>`;
  };

  const renderWorkspace = () => {
    if (!model.workspace || !model.selected) return '';
    const worldOrder=Number(model.selected.chapter.chapterOrder)||1;
    const sceneIndex=Math.max(0,(Number(model.selected.subchapter.subchapterOrder)||1)-1)%3;
    const sceneNames=[['matterExperiment','matterSorting','molecularPuzzle'],['forestExplorer','classificationGarden','organismDetective'],['ecosystemBuilder','foodChain','saveEcosystem']];
    const sceneKey=sceneNames[Math.min(2,Math.max(0,worldOrder-1))][sceneIndex];
    const sceneBackground=adventureAssets.missions[sceneKey];
    const forestScene=sceneKey==='forestExplorer'?`<section class="sq-forest-playfield" aria-label="Area hutan untuk eksplorasi"><p class="sq-forest-objective">Temukan tiga spesimen · ${model.explorer.found.length}/3</p><span class="sq-forest-obstacle sq-forest-obstacle--rock" aria-hidden="true"></span><span class="sq-forest-obstacle sq-forest-obstacle--bush" aria-hidden="true"></span>${[{id:'fern',name:'Pakis',x:75,y:30},{id:'mushroom',name:'Jamur',x:72,y:73},{id:'bird',name:'Burung',x:35,y:40}].filter(item=>!model.explorer.found.includes(item.id)).map(item=>`<button class="sq-forest-specimen" style="--x:${item.x}%;--y:${item.y}%" data-specimen="${item.id}" aria-label="Spesimen ${item.name}"><span aria-hidden="true"></span><small>${item.name}</small></button>`).join('')}<img class="sq-forest-player" style="--x:${model.explorer.x}%;--y:${model.explorer.y}%" src="${EXPLORER_CHARACTERS[model.playerCharacter][model.explorer.pose]||EXPLORER_CHARACTERS[model.playerCharacter].idle}" alt="${EXPLORER_CHARACTERS[model.playerCharacter].name}"><p class="sq-forest-message" aria-live="polite">${model.explorer.found.length===3?'Semua spesimen ditemukan! Lanjutkan misi di bawah.':'Bergerak dengan WASD atau tombol arah. Dekati spesimen lalu tekan E.'}</p></section><div class="sq-forest-controls" aria-label="Kontrol sentuh"><button type="button" data-explorer-move="up" aria-label="Bergerak ke atas">↑</button><button type="button" data-explorer-move="left" aria-label="Bergerak ke kiri">←</button><button type="button" data-explorer-interact>Periksa</button><button type="button" data-explorer-move="right" aria-label="Bergerak ke kanan">→</button><button type="button" data-explorer-move="down" aria-label="Bergerak ke bawah">↓</button></div>`:'';
    if(model.gamePhase==='intro'&&!model.result){const game=gameDefinition(model.selected.challenge.type);return `<section class="sq-quest-workspace sq-game-intro sq-game-workspace--${esc(model.selected.challenge.type)}"><img class="sq-game-intro-icon" src="${game.icon}" alt=""><p class="sq-quest-kicker">MISSION BRIEFING</p><h2>${esc(game.title)}</h2><p>${esc(model.selected.challenge.title)} · ${esc(game.instruction)}</p><fieldset class="sq-character-picker"><legend>Pilih penjelajahmu</legend>${Object.entries(EXPLORER_CHARACTERS).map(([id,character])=>`<label class="sq-character-card${model.playerCharacter===id?' is-selected':''}"><input type="radio" name="sq-player-character" value="${id}" ${model.playerCharacter===id?'checked':''}><img src="${character.image}" alt=""><span>${character.name}</span></label>`).join('')}</fieldset><div class="sq-quest-meta"><div><small>ROUNDS / STAGES</small><b>${model.questions.length}</b></div><div><small>XP REWARD</small><b>${Number(model.selected.challenge.xpReward)} XP</b></div><div><small>PASS SCORE</small><b>${Number(model.selected.challenge.passingScore)}%</b></div></div><button type="button" class="sq-quest-button" data-game-start>Mulai permainan →</button></section>`;}
    if (model.result) {
      const passed = model.result.passed;
      const requestedReturnTo=new URLSearchParams(window.location.search).get('returnTo');
      const returnTo=requestedReturnTo?.startsWith('/materi/pengalaman?subchapterId=')?requestedReturnTo:null;
      return `<section class="sq-quest-workspace sq-quest-result" aria-live="polite"><div class="sq-quest-result-mark ${passed ? 'is-passed' : 'is-failed'}">${passed ? '✓' : '↻'}</div><p class="sq-quest-kicker">HASIL TERCATAT · ATTEMPT #${Number(model.result.attemptNumber||1)}</p><h2>${passed ? 'Tantangan lulus!' : 'Lanjutkan latihanmu'}</h2><p>Nilai server: <b>${Number(model.result.score)}%</b> · ${Number(model.result.correctCount)} dari ${Number(model.result.totalQuestions)} jawaban benar.</p><div class="sq-result-stars" aria-label="${Number(model.result.stars||0)} bintang diperoleh">${'★'.repeat(Number(model.result.stars||0))}${'☆'.repeat(3-Number(model.result.stars||0))}</div><div class="sq-quest-result-reward">${passed ? `✦ ${Number(model.result.xpEarned)} XP tercatat` : `Ambang lulus ${Number(model.result.passingScore)}%`} · best ${Number(model.result.bestStars||model.result.stars||0)} ★</div>${(model.result.feedback||[]).map((item,i)=>item.explanation?`<p class="sq-quest-feedback"><b>Pembahasan ${i+1}:</b> ${esc(item.explanation)}</p>`:'').join('')}${model.syncWarning ? `<p class="sq-quest-warning" role="status">${esc(model.syncWarning)}</p>` : ''}<div class="sq-quest-workspace-nav"><button type="button" class="sq-quest-button sq-quest-button--quiet" data-close-workspace>Kembali ke peta</button>${returnTo?`<a class="sq-quest-button" href="${esc(returnTo)}" data-route>Kembali ke materi</a>`:''}<button type="button" class="sq-quest-button" data-start>Main lagi</button></div></section>`;
    }
    if (!model.questions.length && model.error) return `<section class="sq-quest-workspace" role="alert"><p class="sq-quest-kicker">TANTANGAN BELUM SIAP</p><h2>Belum dapat memuat pertanyaan</h2><p class="sq-quest-inline-error">${esc(model.error)}</p><div class="sq-quest-workspace-nav"><button type="button" class="sq-quest-button sq-quest-button--quiet" data-close-workspace>Kembali ke peta</button><button type="button" class="sq-quest-button" data-start>Coba lagi</button></div></section>`;
    if (!model.questions.length) return `<section class="sq-quest-workspace" role="status"><span class="sq-quest-spinner"></span><p>Memuat pertanyaan yang tersedia…</p></section>`;
    const q = model.questions[model.questionIndex];
    const game = gameDefinition(model.selected.challenge.type);
    const gameMode = game.mode;
    const gameOptions = Array.isArray(q.options?.choices) ? q.options.choices : q.options;
    const options = optionList(gameOptions);
    const chosen = model.answers[q.id];
    let interaction = '';
    if (gameMode === 'sorting') {
      const config = q.options || {}, categories = config.categories || [], items = config.items || [];
      interaction = `<div class="sq-game-board sq-game-board--sorting">${items.map((item) => `<label class="sq-game-piece">${esc(item.label || item.name || item.id)}<select data-sort-item="${esc(item.id)}"><option value="">Pilih kategori</option>${categories.map((cat) => `<option value="${esc(cat.id)}" ${chosen?.[item.id]===cat.id?'selected':''}>${esc(cat.label || cat.name || cat.id)}</option>`).join('')}</select></label>`).join('')}</div>`;
    } else if (gameMode === 'sequence') {
      const items = q.options?.items || options.map((item)=>({id:item.key,label:item.label}));
      const order = Array.isArray(chosen) ? chosen : items.map((item)=>String(item.id));
      interaction = `<ol class="sq-game-board sq-game-board--sequence">${order.map((id,index)=>{const item=items.find((entry)=>String(entry.id)===String(id));return `<li><span>${esc(item?.label || id)}</span><button type="button" data-move-sequence="${index}" data-direction="-1" ${index===0?'disabled':''} aria-label="Naikkan urutan">↑</button><button type="button" data-move-sequence="${index}" data-direction="1" ${index===order.length-1?'disabled':''} aria-label="Turunkan urutan">↓</button></li>`}).join('')}</ol>`;
    } else if (gameMode === 'matching') {
      const cards=q.options?.cards||[]; const mapping=chosen||{};
      interaction=`<div class="sq-game-board sq-game-board--memory">${cards.map((card,index)=>{const id=String(card.id), faceUp=model.memoryOpenCards.includes(id);return `<button type="button" class="sq-game-card${faceUp?' is-face-up':''}" data-memory-card="${esc(id)}" ${model.memoryOpenCards.length>=2?'disabled':''} aria-label="${faceUp?esc(card.label||card.name||id):`Balik kartu ${index+1}`}">${faceUp?esc(card.label||card.name||id):`🂠 Kartu ${index+1}`}</button>`}).join('')}</div><button type="button" class="sq-quest-button sq-quest-button--quiet" data-memory-reset>Atur ulang pasangan</button>`;
    } else if (gameMode === 'boolean') {
      interaction=`<fieldset class="sq-quest-options sq-game-arena"><legend class="sq-sr-only">Benar atau salah</legend>${[['true','BENAR'],['false','SALAH']].map(([value,label])=>`<label class="sq-quest-option${String(chosen)===value?' is-checked':''}"><input type="radio" name="sq-quest-answer" value="${value}" ${String(chosen)===value?'checked':''}><span class="sq-quest-option-key">${value==='true'?'✓':'×'}</span><span>${label}</span></label>`).join('')}</fieldset>`;
    } else {
      interaction=`<fieldset class="sq-quest-options"><legend class="sq-sr-only">Pilih satu jawaban</legend>${options.map((option) => `<label class="sq-quest-option${chosen === option.key ? ' is-checked' : ''}"><input type="radio" name="sq-quest-answer" value="${esc(option.key)}" ${chosen === option.key ? 'checked' : ''}><span class="sq-quest-option-key">${esc(option.key)}</span><span>${esc(option.label)}</span></label>`).join('')}</fieldset>`;
    }
    const clues=gameMode==='choice'&&Array.isArray(q.options?.clues)?q.options.clues:[];
    if(sceneKey==='forestExplorer') interaction=`${forestScene}${interaction}`;
    return `<section class="sq-quest-workspace sq-game-workspace sq-game-workspace--${esc(model.selected.challenge.type)} sq-mission-scene sq-mission-scene--${sceneKey}" style="--sq-mission-background:url('${sceneBackground}')" aria-labelledby="sq-quest-question-title"><div class="sq-quest-workspace-head"><div><p class="sq-quest-kicker"><img class="sq-game-type-icon" src="${game.icon}" alt=""> ${esc(game.title)} · ${esc(model.selected.chapter.title)}</p><h2>${esc(model.selected.challenge.title)}</h2><p>${esc(game.instruction)}</p></div><button type="button" class="sq-quest-close" data-close-workspace aria-label="Kembali ke peta">×</button></div><div class="sq-player-presence"><img src="${EXPLORER_CHARACTERS[model.playerCharacter].idle}" alt="${EXPLORER_CHARACTERS[model.playerCharacter].name}"><span><b>${EXPLORER_CHARACTERS[model.playerCharacter].name}</b><small>Penjelajah pilihanmu menemani misi ini</small></span><i aria-hidden="true"></i></div><div class="sq-quest-progressline"><span style="width:${Math.round((model.questionIndex + 1) / model.questions.length * 100)}%"></span></div><div class="sq-quest-question-top"><span>${gameMode==='choice'&&model.selected.challenge.type==='science_escape_room'?'STAGE':'RONDE'} ${model.questionIndex + 1} / ${model.questions.length}</span><span>${Object.keys(model.answers).length} dijawab</span></div>${q.imageUrl?`<img class="sq-quest-question-image" src="${esc(safeImageUrl(q.imageUrl))}" alt="Gambar pendukung pertanyaan">`:''}<h3 id="sq-quest-question-title">${esc(q.question)}</h3>${clues.length?`<details class="sq-game-clues"><summary>Buka petunjuk</summary><ol>${clues.map((clue)=>`<li>${esc(clue)}</li>`).join('')}</ol></details>`:''}${interaction}${model.error ? `<p class="sq-quest-inline-error" role="alert">${esc(model.error)}</p>` : ''}<div class="sq-quest-workspace-nav"><button type="button" class="sq-quest-button sq-quest-button--quiet" data-previous ${model.questionIndex === 0 ? 'disabled' : ''}>← Sebelumnya</button>${model.questionIndex < model.questions.length - 1 ? `<button type="button" class="sq-quest-button" data-next>Berikutnya →</button>` : `<button type="button" class="sq-quest-button" data-submit ${model.submitting ? 'disabled aria-busy="true"' : ''}>${model.submitting ? 'Menilai…' : 'Kirim jawaban'}</button>`}</div><p class="sq-quest-submit-note">Nilai, kelulusan, dan XP ditentukan oleh server.</p></section>`;
  };

  const render = () => {
    if (!root || !active) return;
    const selectedId = model.selected?.id;
    const name = model.profile?.name || state?.getState?.().auth?.user?.name || 'Penjelajah';
    const xp = model.xpSummary;
    const stats = mapStats();
    root.innerHTML = `${renderHeader()}<main class="sq-quest-page"><section class="sq-adventure-hero"><div class="sq-adventure-hero-copy"><p class="sq-quest-kicker">SCIQUEST7 · STUDENT EXPEDITION</p><h1>Welcome to<br><em>Science Adventure!</em></h1><p>Halo, ${esc(name)}! Jelajahi dunia sains, selesaikan misi, dan temukan hal menarik di setiap petualangan.</p><div class="sq-adventure-hero-stats"><div><span>YOUR XP</span><b>✦ ${xp ? Number(xp.totalXP).toLocaleString('id-ID') : '—'}</b></div><div><span>LEVEL</span><b>${xp ? `Level ${Number(xp.level)}` : '—'}</b></div><div><span>MISI SELESAI</span><b>${stats.hasUnknown ? '—' : stats.completed}</b></div></div>${xp ? `<div class="sq-adventure-xp-track"><span>Level ${Number(xp.level)} · ${Number(xp.currentLevelXP)}/${Number(xp.nextLevelXP)} XP</span><i><b style="width:${Math.min(100, Number(xp.currentLevelXP) / Math.max(1, Number(xp.nextLevelXP)) * 100)}%"></b></i></div>` : ''}</div><div class="sq-adventure-hero-art"><span class="sq-hero-note">Your next discovery<br>is waiting ✦</span><img class="sq-adventure-world-art" src="${matterArt}" alt="Laboratorium sains mini dengan tabung dan molekul" fetchpriority="high"><img class="sq-adventure-lumi" src="${lumiArt}" alt="Lumi, teman petualangan SciQuest7"><span class="sq-hero-orbit sq-hero-orbit--one" aria-hidden="true">✦</span><span class="sq-hero-orbit sq-hero-orbit--two" aria-hidden="true">◌</span></div></section>${renderMap()}${renderAchievements()}${model.activeWorldId ? `<div class="sq-quest-lower">${renderMission()}${renderWorkspace()}</div>` : ''}<nav class="sq-quest-shortcuts" aria-label="Navigasi belajar"><a href="/materi" data-route>◈ <span>Materi</span></a><a href="/quiz" data-route>Q <span>Kuis</span></a><a href="/profil" data-route>◎ <span>Profil</span></a><a href="/progres" data-route>↗ <span>Progres</span></a></nav></main>`;
    if (model.activeWorldId) root.querySelector('.sq-adventure-hero')?.remove();
    const lockedMetric=root.querySelector('.sq-world-progress-metrics div:last-child b');if(lockedMetric){const world=model.adventure?.worlds?.find((item)=>Number(item.id)===Number(model.activeWorldId));lockedMetric.textContent=world?String(world.locked):'—';}
    const collectionTarget=root.querySelector('.sq-world-progress-panel')||root.querySelector('.sq-world-selection');if(collectionTarget&&model.adventure?.collection){const summary=document.createElement('div');summary.className='sq-adventure-collection';for(const [label,value]of [['Missions selesai',`${Number(model.adventure.collection.completedMissions||0)}`],['Bintang terkumpul',`${Number(model.adventure.collection.stars||0)} ★`],['XP misi',`${Number(model.adventure.collection.xp||0)} XP`],['Streak · Asia/Jakarta',`${Number(model.adventure.streak?.current||0)} hari`]]){const card=document.createElement('article'),caption=document.createElement('span'),strong=document.createElement('b');caption.textContent=label;strong.textContent=value;card.append(caption,strong);summary.append(card);}collectionTarget.insertAdjacentElement('afterend',summary);}
    const rewardSection=root.querySelector('.sq-adventure-achievements');if(rewardSection&&model.adventure){rewardSection.replaceChildren();const heading=document.createElement('h2');heading.textContent='Badges & Achievements';rewardSection.append(heading);const list=document.createElement('div');list.className='sq-achievement-list';for(const badge of model.adventure.badges||[]){const card=document.createElement('article'),icon=document.createElement('span'),copy=document.createElement('div'),title=document.createElement('b'),note=document.createElement('small');card.className=badge.earned?'is-earned':'is-locked';icon.textContent=badge.earned?badge.icon:'🔒';title.textContent=badge.name;const requirement=badge.criteriaType==='world_complete'?`Selesaikan semua misi wajib World ${badge.worldOrder}`:badge.criteriaType==='all_worlds_complete'?'Selesaikan semua misi wajib di tiga dunia':badge.criteriaType==='perfect_mission'?'Dapatkan skor 100% pada satu misi':`Selesaikan ${badge.criteriaValue} misi wajib`;note.textContent=badge.earned?badge.description:`Terkunci · ${requirement}`;copy.append(title,note);card.append(icon,copy);list.append(card);}for(const achievement of model.adventure.achievements||[]){const card=document.createElement('article'),icon=document.createElement('span'),copy=document.createElement('div'),title=document.createElement('b'),note=document.createElement('small');card.className=achievement.completed?'is-earned':'is-locked';icon.textContent=achievement.icon;title.textContent=achievement.name;note.textContent=`${achievement.description} · ${achievement.progress}/${achievement.target}`;copy.append(title,note);card.append(icon,copy);list.append(card);}rewardSection.append(list);}
    const resultPanel=root.querySelector('.sq-quest-result'),newRewards=[...(model.result?.newlyUnlockedBadges||[]).map((item)=>({...item,kind:'Badge unlocked'})),...(model.result?.newlyCompletedAchievements||[]).map((item)=>({...item,kind:'Achievement completed'}))];if(resultPanel&&newRewards.length){const notice=document.createElement('section');notice.className='sq-result-rewards';notice.setAttribute('aria-live','polite');for(const reward of newRewards){const item=document.createElement('p');item.textContent=`${reward.kind} · ${reward.icon||'✦'} ${reward.name} — ${reward.description}`;notice.append(item);}resultPanel.append(notice);}
  };

  const loadMap = async () => {
    model.loading = true; model.error = ''; render();
    try {
      const [chapters, profile, progress, xp, xpOverview, adventure] = await Promise.all([getAllChapters(), getMyProfile().catch(() => null), getMyProgress().catch(() => null), getXPTransactions({ limit: 1, sourceType: 'challenge' }).catch(() => null), getXPOverview().catch(() => null), getAdventureProgress().catch(() => null)]);
      const progressionById = new Map((adventure?.missions || []).map((mission) => [Number(mission.id), mission]));
      const hasAdventureSummary = Array.isArray(adventure?.missions) && adventure.missions.length > 0;
      const missionsBySubchapter = new Map();
      if (hasAdventureSummary) {
        for (const mission of adventure.missions) {
          const subchapterId = Number(mission.subchapterId);
          if (!missionsBySubchapter.has(subchapterId)) missionsBySubchapter.set(subchapterId, []);
          missionsBySubchapter.get(subchapterId).push(mission);
        }
      }

      const grouped = await Promise.all(chapters.map(async (item) => {
        const fullChapter = await getChapterWithSubchapters(item.id);
        const subchapters = await Promise.all(fullChapter.subchapters.map(async (sub) => {
          if (hasAdventureSummary) {
            const withProgress = (missionsBySubchapter.get(Number(sub.id)) || []).map((mission) => {
              const attemptCount = Number(mission.attemptCount || 0);
              const completed = mission.status === 'completed';
              const latest = attemptCount > 0
                ? {
                    passed: completed,
                    score: Number(mission.bestScore || 0),
                    stars: Number(mission.bestStars || 0),
                    attemptNumber: attemptCount
                  }
                : null;
              return {
                id: Number(mission.id),
                subchapterId: Number(mission.subchapterId),
                title: mission.title,
                passingScore: Number(mission.passingScore || 70),
                xpReward: Number(mission.xpReward || 0),
                type: String(mission.type || 'multiple_choice'),
                questionCount: Number(mission.questionCount || 0),
                latest,
                completed,
                attemptStatus: 'loaded',
                progression: mission
              };
            });
            return { ...sub, challenge: withProgress[0] || null, challenges: withProgress };
          }

          // Compatibility fallback for installations where the adventure
          // summary has not been configured yet. History is fetched only here.
          const challenge = await getChallengeBySubchapterId(sub.id);
          if (!challenge) return { ...sub, challenge: null };
          const available = challenge?.challenges || (challenge ? [challenge] : []);
          const withHistory = await Promise.all(available.map(async (entry) => {
            let latest = null;
            let completed = false;
            let attemptStatus = 'loaded';
            try {
              const history = await getChallengeAttempts(entry.id);
              latest = history[0] ?? null;
              completed = history.some((attempt) => attempt.passed);
            } catch {
              attemptStatus = 'error';
            }
            return {
              ...entry,
              latest,
              completed,
              attemptStatus,
              progression: progressionById.get(Number(entry.id)) || null
            };
          }));
          return { ...sub, challenge: withHistory[0] || null, challenges: withHistory };
        }));
        return { ...fullChapter, subchapters };
      }));
      if (!active) return;
      model.chapters = grouped; model.profile = profile; model.progress = progress; model.adventure=adventure; model.xpSummary = xpOverview ?? xp?.summary ?? null; model.loading = false;
      const challengeTotal = grouped.reduce((sum, chapter) => sum + challengeCount(chapter), 0);
      if (challengeTotal > 0 && !model.selected) model.selected = (() => { const preferred = model.activeWorldId ? grouped.find((chapter) => chapter.id === model.activeWorldId) : null; const c=(preferred?.subchapters.some((sub)=>allSubChallenges(sub).length) ? preferred : null) || grouped.find((chapter)=>chapter.subchapters.some((sub)=>allSubChallenges(sub).length));const s=c?.subchapters.find((sub)=>allSubChallenges(sub).length);return c&&s?{challenge:allSubChallenges(s)[0],subchapter:s,chapter:c}:null;})();
      const requestedMission=Number(new URLSearchParams(window.location.search).get('missionId'));
      if(requestedMission && model.activeWorldId){selectChallenge(requestedMission);if(model.selected?.challenge.id===requestedMission&&Number(model.selected.chapter.id)===Number(model.activeWorldId)){startChallenge();return;}}
      render();
    } catch (error) {
      if (!active) return;
      model.loading = false; model.error = error?.message || 'Terjadi kendala saat mengambil data peta.'; render();
    }
  };

  const selectChallenge = (id) => {
    for (const chapter of model.chapters) for (const subchapter of chapter.subchapters) for (const challenge of allSubChallenges(subchapter)) if (challenge.id === Number(id)) {
      model.selected = { challenge, subchapter, chapter };
      model.workspace = false; model.questions = []; model.answers = {}; model.result = null; model.error = ''; model.syncWarning = ''; render(); return;
    }
  };

  const startChallenge = async () => {
    if (!model.selected) return;
    if(model.sessionId)await abandonChallengeSession(model.selected.challenge.id,model.sessionId).catch(()=>null);
    model.workspace = true; model.gamePhase='loading'; model.sessionId=null; model.questions = []; model.answers = {}; model.questionIndex = 0; model.result = null; model.error = ''; model.syncWarning = ''; render();
    try {
      const started=await authorizeChallengeStart(model.selected.challenge.id);model.sessionId=started?.session?.id??null;
      if(!model.sessionId)throw new Error('Backend tidak membuat sesi gameplay.');
      model.questions = await getChallengeQuestions(model.selected.challenge.id,model.sessionId);
      if (!model.questions.length) throw new Error('Belum ada pertanyaan pada tantangan ini.');
      if(model.selected.challenge.type==='sequence_mission') for(const q of model.questions){const items=q.options?.items||[];model.answers[q.id]=shuffleSequenceIds(items);}
      model.gamePhase='intro';
      if (active) { render(); root.querySelector('.sq-quest-workspace')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); }
    } catch (error) { model.error = error?.message || 'Pertanyaan belum dapat dimuat.'; model.questions = []; if (active) render(); }
  };

  const sendAnswers = async () => {
    const game = gameDefinition(model.selected.challenge.type);
    const missing = model.questions.findIndex((q) => {
      const answer=model.answers[q.id];
      if (game.mode==='sorting') return !answer || (q.options?.items||[]).some((item)=>!answer[item.id]);
      if (game.mode==='matching') return !answer || (q.options?.cards||[]).some((card)=>!answer[card.id]);
      return answer == null || answer === '';
    });
    if (missing >= 0) { model.questionIndex = missing; model.error = 'Jawab semua pertanyaan sebelum mengirim.'; render(); return; }
    model.submitting = true; model.gamePhase='submitting'; model.error = ''; render();
    const previousBestStars=Number(model.selected.challenge.progression?.bestStars||0);
    const badgesPreviouslyEarned=new Set((model.adventure?.badges||[]).filter((badge)=>badge.earned).map((badge)=>badge.id));
    try {
      const answers = model.questions.map((q) => ({ questionId: q.id, questionType:model.selected.challenge.type, answer: model.answers[q.id] }));
      model.result = await submitChallengeAttempt(model.selected.challenge.id, answers, model.sessionId);
      const correctCount=Number(model.result.correctCount),totalQuestions=Number(model.result.totalQuestions);
      if(Number.isFinite(correctCount)&&Number.isFinite(totalQuestions)&&totalQuestions>0)playGameAudioEvent(correctCount===totalQuestions?'answerCorrect':'answerIncorrect',{dedupeKey:`answer:${model.sessionId}`});
      if(model.result.passed&&Number(model.result.xpEarned)>0)playGameAudioEvent('missionComplete',{dedupeKey:`complete:${model.sessionId}`});
      if(model.result.passed&&Number(model.result.bestStars||model.result.stars)>previousBestStars)playGameAudioEvent('starAwarded',{dedupeKey:`stars:${model.sessionId}`});
      model.sessionId=null;
      model.gamePhase=model.result.passed?'completed':'failed';
      const history = await getChallengeAttempts(model.selected.challenge.id).catch(() => []);
      const liveSelected = model.selected;
      liveSelected.challenge.latest = history[0] ?? { passed: model.result.passed, score: model.result.score };
      liveSelected.challenge.completed = Boolean(liveSelected.challenge.completed || model.result.passed);
      liveSelected.challenge.attemptStatus = 'loaded';
      const [updatedProfile, updatedXP,updatedAdventure] = await Promise.all([getMyProfile().catch(() => null), getXPTransactions({ limit: 1, sourceType: 'challenge' }).catch(() => null),getAdventureProgress().catch(()=>null)]);
      if (updatedProfile) model.profile = updatedProfile;
      if (updatedXP) model.xpSummary = updatedXP.summary;
      if(updatedAdventure){model.adventure=updatedAdventure;const progress=updatedAdventure.missions?.find((item)=>Number(item.id)===Number(liveSelected.challenge.id));if(progress)liveSelected.challenge.progression=progress;}
      if(updatedAdventure?.badges?.some((badge)=>badge.earned&&!badgesPreviouslyEarned.has(badge.id)))playGameAudioEvent('badgeAwarded',{dedupeKey:`badge:${liveSelected.challenge.id}:${updatedAdventure.badges.filter((badge)=>badge.earned).map((badge)=>badge.id).join(',')}`});
      if (active) render();
    } catch (error) { model.gamePhase='error'; model.error = error?.message || 'Jawaban belum berhasil dikirim.'; }
    finally { model.submitting = false; if (active) render(); }
  };

  return {
    html: '<div data-sq-tantangan></div>',
    mount({ outlet }) {
      root = outlet.querySelector('[data-sq-tantangan]'); if (!root) return;
      const moveExplorer = (direction) => {
        if(model.gamePhase!=='playing'||model.selected?.chapter.chapterOrder!==2||Number(model.selected.subchapter.subchapterOrder)!==1)return;
        const delta={up:[0,-5],down:[0,5],left:[-5,0],right:[5,0]}[direction];if(!delta)return;
        const next={x:Math.max(5,Math.min(95,model.explorer.x+delta[0])),y:Math.max(12,Math.min(88,model.explorer.y+delta[1]))};
        const blocked=(next.x>49&&next.x<66&&next.y>34&&next.y<57)||(next.x>19&&next.x<36&&next.y>52&&next.y<69);
        if(!blocked)model.explorer={...next,found:model.explorer.found,pose:'walking'};render();
        window.setTimeout(()=>{if(!active||!model.explorer)return;if(model.explorer.pose==='walking'){model.explorer.pose='idle';render();}},260);
      };
      const collectNearby = () => {
        const targets={fern:{x:75,y:30},mushroom:{x:72,y:73},bird:{x:35,y:40}};
        const nearest=Object.entries(targets).filter(([id])=>!model.explorer.found.includes(id)).sort((a,b)=>Math.hypot(model.explorer.x-a[1].x,model.explorer.y-a[1].y)-Math.hypot(model.explorer.x-b[1].x,model.explorer.y-b[1].y))[0];
        if(nearest&&Math.hypot(model.explorer.x-nearest[1].x,model.explorer.y-nearest[1].y)<16){model.explorer.found.push(nearest[0]);model.explorer.pose=model.explorer.found.length===3?'celebrating':'interacting';playSfx('correct-answer');}else{model.explorer.pose='interacting';playSfx('wrong-answer');}render();
      };
      const onKeyDown=(event)=>{const key=event.key.toLowerCase();const direction=({w:'up',arrowup:'up',s:'down',arrowdown:'down',a:'left',arrowleft:'left',d:'right',arrowright:'right'})[key];if(direction){event.preventDefault();moveExplorer(direction);}else if(key==='e'||key===' '){if(model.gamePhase==='playing'&&model.selected?.chapter.chapterOrder===2&&Number(model.selected.subchapter.subchapterOrder)===1){event.preventDefault();collectNearby();}}};
      const onClick = async (event) => {
        if(event.target.closest('button,[role="button"]'))playSfx('button-click');
        const route = event.target.closest('[data-route]');
        if (route) { event.preventDefault(); navigate?.(route.getAttribute('href')); return; }
        if (event.target.closest('[data-start-exploration]')) {
          if (model.introClosing) return;
          try { sessionStorage.setItem(`sq-adventure-intro:${model.activeWorldId}`, 'seen'); } catch { /* Continue without persisted intro state. */ }
          model.introClosing = true;
          render();
          window.setTimeout(() => {
            model.introVisible = false;
            model.introClosing = false;
            render();
            root.querySelector('#sq-world-missions')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
          }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 250);
          return;
        }
        const playMission = event.target.closest('[data-world-play]');
        if (playMission) {
          if (playMission.disabled || playMission.getAttribute('aria-disabled') === 'true') return;
          selectChallenge(playMission.dataset.worldPlay);
          startChallenge();
          return;
        }
        const node = event.target.closest('[data-select]'); if (node) { selectChallenge(node.dataset.select); return; }
        if (event.target.closest('[data-start]')) { startChallenge(); return; }
        if (event.target.closest('[data-game-start]')) { playGameAudioEvent('gameStart'); model.gamePhase='playing'; render(); return; }
        const explorerMove=event.target.closest('[data-explorer-move]');if(explorerMove){moveExplorer(explorerMove.dataset.explorerMove);return;}
        if(event.target.closest('[data-explorer-interact]')){collectNearby();return;}
        if(event.target.closest('[data-specimen]')){collectNearby();return;}
        if (event.target.closest('[data-retry]')) { loadMap(); return; }
        if (event.target.closest('[data-close-workspace]')) { if(model.sessionId&&model.selected)await abandonChallengeSession(model.selected.challenge.id,model.sessionId).catch(()=>null);model.sessionId=null;model.workspace = false; model.result = null; model.error = ''; render(); return; }
        if (event.target.closest('[data-previous]')) { model.questionIndex = Math.max(0, model.questionIndex - 1); model.error = ''; render(); return; }
        if (event.target.closest('[data-next]')) { model.questionIndex = Math.min(model.questions.length - 1, model.questionIndex + 1); model.error = ''; render(); return; }
        const moveSequence=event.target.closest('[data-move-sequence]'); if(moveSequence){const q=model.questions[model.questionIndex];const items=q?.options?.items||optionList(q?.options).map((item)=>({id:item.key,label:item.label}));const order=Array.isArray(model.answers[q.id])?[...model.answers[q.id]]:items.map((item)=>String(item.id));const from=Number(moveSequence.dataset.moveSequence),to=from+Number(moveSequence.dataset.direction);if(to>=0&&to<order.length){[order[from],order[to]]=[order[to],order[from]];model.answers[q.id]=order;render();}return;}
        const memoryCard=event.target.closest('[data-memory-card]');if(memoryCard){const id=memoryCard.dataset.memoryCard;if(model.memoryOpenCards.length<2&&!model.memoryOpenCards.includes(id)){model.memoryOpenCards.push(id);if(model.memoryOpenCards.length===2){const [first,second]=model.memoryOpenCards;const questionId=model.questions[model.questionIndex].id;model.answers[questionId]=pairMemoryCards(model.answers[questionId],first,second);window.setTimeout(()=>{if(!active)return;if(model.memoryOpenCards.length===2)model.memoryOpenCards=[];render();},650);}}render();return;}
        if(event.target.closest('[data-memory-reset]')){const q=model.questions[model.questionIndex];if(q)delete model.answers[q.id];model.memoryOpenCards=[];render();return;}
        if (event.target.closest('[data-submit]') && !model.submitting) sendAnswers();
      };
      const onChange = (event) => { if(event.target.matches('input[name="sq-player-character"]')){if(Object.hasOwn(EXPLORER_CHARACTERS,event.target.value)){model.playerCharacter=event.target.value;setLocalStorage('sciquest7:player-character',model.playerCharacter);render();}return;} const q=model.questions[model.questionIndex]; if(!q)return; if(event.target.matches('input[name="sq-quest-answer"]')) model.answers[q.id]=event.target.value; else if(event.target.matches('[data-sort-item]')) model.answers[q.id]={...(model.answers[q.id]||{}),[event.target.dataset.sortItem]:event.target.value}; model.error=''; render(); };
      root.addEventListener('click', onClick); root.addEventListener('change', onChange); window.addEventListener('keydown',onKeyDown); render(); loadMap();
      return () => { active = false; root?.removeEventListener('click', onClick); root?.removeEventListener('change', onChange); window.removeEventListener('keydown',onKeyDown); };
    }
  };
}
