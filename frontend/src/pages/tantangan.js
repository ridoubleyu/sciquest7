import '../styles/tantangan-map.css';
import '../styles/full-width-layout.css';
import { getAllChapters, getChapterWithSubchapters } from '../services/materi-service.js';
import { getChallengeBySubchapterId, getChallengeQuestions, getChallengeAttempts, submitChallengeAttempt, checkChallengeAnswer, startChallenge as authorizeChallengeStart, abandonChallengeSession } from '../services/tantangan-service.js';
import { getMyProfile } from '../services/profil-service.js';
import { getMyProgress, getXPTransactions, getXPOverview, getAdventureProgress } from '../services/progres-service.js';
import { gameDefinition } from '../features/game-engine/registry.js';
import { shuffleSequenceIds } from '../features/game-engine/sequence.js';
import { adventureAssets } from '../features/game-engine/assets.js';
import { playGameAudioEvent, playSfx } from '../services/audio-service.js';
import { pairMemoryCards } from '../features/game-engine/memory.js';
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

const parseStructuredAnswer=(raw)=>{
  if(typeof raw!=='string')return raw;
  const value=raw.trim();
  if(!value||!['{','['].includes(value[0]))return raw;
  try{return JSON.parse(value)}catch{return raw}
};
const formatCorrectAnswer=(question,challengeType,raw)=>{
  const answer=parseStructuredAnswer(raw),mode=gameDefinition(challengeType).mode;
  if(mode==='boolean')return answer===true||String(answer).toLowerCase()==='true'?'BENAR':'SALAH';
  if(mode==='matching'&&answer&&typeof answer==='object'&&!Array.isArray(answer)){
    const cards=question?.options?.cards||[];
    return Object.entries(answer).filter(([a,b])=>String(a).localeCompare(String(b))<0).map(([a,b])=>{
      const left=cards.find(x=>String(x.id)===String(a)),right=cards.find(x=>String(x.id)===String(b));
      return `${left?.label||left?.name||a} ↔ ${right?.label||right?.name||b}`;
    }).join(' · ');
  }
  if(mode==='sorting'&&answer&&typeof answer==='object'&&!Array.isArray(answer)){
    const items=question?.options?.items||[],categories=question?.options?.categories||[];
    return items.map(item=>{const cat=categories.find(x=>String(x.id)===String(answer[item.id]));return `${item.label||item.name||item.id}: ${cat?.label||cat?.name||answer[item.id]||'—'}`;}).join(' · ');
  }
  if(mode==='sequence'&&Array.isArray(answer)){
    const items=question?.options?.items||[];
    return answer.map(id=>items.find(x=>String(x.id)===String(id))?.label||String(id)).join(' → ');
  }
  const options=optionList(Array.isArray(question?.options?.choices)?question.options.choices:question?.options);
  return options.find(x=>String(x.key)===String(answer))?.label||String(answer??'');
};

export function renderPage({ state, navigate, route }) {
  let root;
  let active = true;
  const model = { chapters: [], profile: null, progress: null, adventure:null, xpSummary: null, selected: null, playerCharacter: readExplorer(), explorer:{x:14,y:76,found:[],pose:'idle'}, sessionId:null, activeWorldId: Number(route?.params?.worldId) || null, introVisible: false, introClosing: false, workspace: false, gamePhase:'loading', questions: [], answers: {}, memoryOpenCards:[], questionIndex: 0, result: null, loading: true, error: '', submitting: false, syncWarning: '', flowEnabled:false, flowStage:'map', flowItems:[], flowIndex:0, simulationChoice:'', instantFeedback:null, miniGameAnswers:{}, flowBadge:null, expeditionCleanup:null, expeditionMountToken:0, expeditionMounting:false, flowGameSnapshot:null };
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
    return `<header class="sq-quest-topbar"><a href="/dashboard/siswa" data-route aria-label="Kembali ke dashboard">← <span>Dashboard</span></a><div class="sq-quest-brand"><span class="sq-quest-brand-mark">S7</span><span>SCIQUEST <b>EXPEDITION MAP</b></span></div><div class="sq-quest-user"><span class="sq-quest-xp">✦ ${Number.isFinite(Number(totalXP)) ? `${Number(totalXP)} XP` : 'XP tercatat'}</span>${avatar ? `<img class="sq-quest-avatar" src="${esc(avatar)}" alt="Avatar ${esc(name)}">` : `<span class="sq-quest-avatar">${esc(String(name).trim().charAt(0).toUpperCase() || 'S')}</span>`}<span>${esc(name)} · Siswa</span></div></header>`;
  };

  const renderMap = () => {
    if (model.loading) return `<div class="sq-quest-loading" role="status" aria-live="polite"><span class="sq-quest-spinner"></span><b>Menyiapkan peta lapangan…</b><small>Menghubungkan bab, tantangan, dan progresmu.</small></div>`;
    if (model.error) return `<div class="sq-quest-empty" role="alert"><span>!</span><h2>Peta belum dapat dimuat</h2><p>${esc(model.error)}</p><button class="sq-quest-button" type="button" data-retry>Muat ulang peta</button></div>`;
    if (model.activeWorldId && model.flowEnabled) return renderFlowPage();
    if (model.activeWorldId) return renderWorldPage();
    if (!model.chapters.length) return `<div class="sq-quest-empty"><span>⌁</span><h2>Belum ada area belajar</h2><p>Bab dan tantangan akan muncul di sini saat tersedia.</p><a class="sq-quest-button" href="/materi" data-route>Buka materi</a></div>`;
    const stats = mapStats();
    const worlds = ADVENTURE_WORLDS.map((world) => {const chapter=model.chapters.find((item)=>Number(item.chapterOrder)===world.order)||null;const saved=model.adventure?.worlds?.find((item)=>Number(item.chapterId)===Number(chapter?.id));const cover=safeImageUrl(saved?.coverUrl)||world.image;return {...world,name:saved?.title||world.name,tagline:saved?.subtitle||world.tagline,description:saved?.description||world.description,image:cover,heroImage:safeImageUrl(saved?.backgroundUrl)||cover,illustrationImage:safeImageUrl(saved?.illustrationUrl)||lumiArt,theme:saved?.themeKey||world.theme,chapter};}).filter((world)=>!model.adventure||model.adventure.worlds?.some((item)=>Number(item.chapterId)===Number(world.chapter?.id)));
    if (!worlds.length) return `<div class="sq-quest-empty"><h2>Belum ada dunia petualangan</h2><p>Materi belum memiliki chapter yang dapat ditampilkan.</p></div>`;
    return `<section class="sq-world-selection" aria-labelledby="sq-world-heading"><div class="sq-world-section-heading"><div><p class="sq-quest-kicker">CHOOSE YOUR NEXT EXPEDITION</p><h2 id="sq-world-heading">Pilih Dunia Ekspedisi</h2><p>Tiga zona sains, misi interaktif, dan kuis penjaga gerbang dalam satu perjalanan.</p></div><div class="sq-world-overall"><span>ADVENTURE PROGRESS</span><b>${stats.hasUnknown ? '—' : `${stats.percentage}%`}</b><div class="sq-world-progress-track"><i style="width:${stats.hasUnknown ? 0 : stats.percentage}%"></i></div><small>${stats.hasUnknown ? 'Riwayat belum lengkap' : `${stats.completed} dari ${stats.total} misi selesai`}</small></div></div><div class="sq-world-grid">${worlds.map((world) => { const progress = world.chapter ? worldStats(world.chapter) : { total: 0, passed: 0, percentage: 0 }; return `<article class="sq-world-card sq-world-card--${world.theme}"><div class="sq-world-card-art"><img src="${world.image}" alt="" loading="lazy"><span>WORLD 0${world.order}</span><span class="sq-world-stamp">${world.chapter ? progress.total ? 'EXPEDITION OPEN' : 'NO MISSIONS YET' : 'MATERIAL UNAVAILABLE'}</span></div><div class="sq-world-card-content"><p class="sq-world-card-material">${esc(world.material)}</p><h3>${esc(world.name)}</h3><p class="sq-world-tagline">${esc(world.tagline)}</p><p class="sq-world-description">${esc(world.description)}</p><div class="sq-world-card-progress"><div><b>${progress.passed}</b> / ${progress.total} misi selesai</div><b>${progress.total ? `${progress.percentage}%` : '—'}</b></div><div class="sq-world-progress-track"><i style="width:${progress.percentage}%"></i></div>${world.chapter ? `<a href="/tantangan/dunia/${world.chapter.id}" data-route class="sq-quest-button">Explore World <span>→</span></a>` : '<span class="sq-world-unavailable">Materi dunia ini belum tersedia</span>'}</div></article>`; }).join('')}</div></section>`;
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
    const missionStatus = (challenge) => {
      if (challenge.attemptStatus === 'error') return 'unknown';
      const status = challenge.progression?.status;
      if (status === 'in_progress') return 'progress';
      if (status === 'locked') return 'available';
      if (status === 'unavailable') return 'unavailable';
      if (status === 'completed' || challenge.completed || challenge.latest?.passed) return 'completed';
      return challenge.latest ? 'progress' : 'available';
    };
    const statusText = { unknown: 'Status belum termuat', completed: 'Selesai', progress: 'Sesi aktif', available: 'Tersedia', unavailable: 'Belum siap' };
    const slots = Math.max(8, missions.length);
    const worldIndex = ADVENTURE_WORLDS.findIndex((item) => item.order === world.order);
    const expeditionAccess=model.adventure?.expeditionAccess||null;
    const expeditionKnown=Boolean(expeditionAccess&&Number.isFinite(Number(expeditionAccess.totalSubchapters)));
    const expeditionUnlocked=expeditionAccess?.unlocked===true;
    const expeditionDone=Number(expeditionAccess?.completedSubchapters||0),expeditionTotal=Number(expeditionAccess?.totalSubchapters||0);
    const expeditionPercent=Number(expeditionAccess?.progressPercentage||0),expeditionMissing=Number(expeditionAccess?.missingChallengeSubchapters||0);
    const expeditionCard=`<section class="sq-expedition-access-card ${expeditionUnlocked?'is-unlocked':'is-locked'}" aria-label="Akses Expedition Game 2D">
      <div class="sq-expedition-access-emblem" aria-hidden="true">${expeditionUnlocked?'✦':'🔒'}</div>
      <div class="sq-expedition-access-copy"><p class="sq-quest-kicker">OPEN-WORLD ADVENTURE · 2D</p><h2>Expedition Game</h2>
        <p>Jelajahi dunia SciQuest7 dengan karakter pilihanmu, temui mentor, kumpulkan spesimen, dan selesaikan misi di lingkungan 2D.</p>
        <div class="sq-expedition-access-progress"><span><i style="width:${expeditionKnown?Math.min(100,Math.max(0,expeditionPercent)):0}%"></i></span><b>${expeditionKnown?`${expeditionDone}/${expeditionTotal} subbab selesai`:'Memuat progres subbab…'}</b></div>
        ${expeditionMissing?`<small class="sq-expedition-access-note">${expeditionMissing} subbab belum memiliki tantangan terpublikasi.</small>`:''}
        ${expeditionUnlocked?'<a class="sq-quest-button" href="/expedition" data-route>Masuk ke Expedition Game 2D →</a>':`<button class="sq-quest-button" type="button" disabled aria-disabled="true">🔒 Expedition Game Terkunci</button><small class="sq-expedition-access-note">Selesaikan minimal satu tantangan di setiap subbab pada ketiga dunia untuk membuka game ini.</small>`}
      </div><div class="sq-expedition-access-art" aria-hidden="true"><span>EXPLORE</span><b>THE<br>WORLD</b><i>↗</i></div></section>`;
    const adjacent = (offset) => {
      const item = ADVENTURE_WORLDS[worldIndex + offset];
      const target = item && model.chapters.find((candidate) => candidate.chapterOrder === item.order);
      return target ? `<a href="/tantangan/dunia/${target.id}" data-route>${esc(item.name)} →</a>` : `<span aria-disabled="true">${esc(item?.name || '—')}</span>`;
    };
    return `<section class="sq-world-page sq-world-page--${world.theme}" aria-label="${esc(world.name)}">
      <div class="sq-world-hero"><img src="${world.heroImage||world.image}" alt="Lingkungan petualangan ${esc(world.name)}" fetchpriority="high"><div class="sq-world-hero-shade"></div><a class="sq-world-back sq-world-back--hero" href="/tantangan" data-route>← Science Adventure Map</a><div class="sq-world-hero-copy"><p class="sq-world-eyebrow">WORLD 0${world.order} · ${esc(world.material)}</p><h1>${esc(world.name)}</h1><p class="sq-world-hero-tagline">${esc(world.tagline)}</p><p>${esc(world.description)}</p><div class="sq-world-hero-facts"><span>✦ ${xp ? Number(xp.totalXP).toLocaleString('id-ID') : '—'} XP</span><span>${xp ? `Level ${Number(xp.level)}` : 'Level —'}</span><span>${progress.passed}/${progress.total} misi selesai</span></div></div><img class="sq-world-lumi" src="${world.illustrationImage||lumiArt}" alt="Ilustrasi ${esc(world.name)}"></div>
      ${model.introVisible ? `<section class="sq-world-story sq-world-story--intro${model.introClosing ? ' is-closing' : ''}" aria-labelledby="sq-world-story-title"><div class="sq-world-story-paper"><span class="sq-world-story-label">LUMI'S FIELD NOTE · WORLD 0${world.order}</span><div class="sq-world-story-copy"><p class="sq-world-greeting">${esc(world.greeting)}</p><h2 id="sq-world-story-title">Your expedition begins here</h2><p>${esc(world.story)}</p></div><img src="${lumiArt}" alt="" aria-hidden="true"><button type="button" class="sq-quest-button" data-start-exploration>${world.order === 2 ? 'EXPLORE THE KINGDOM' : world.order === 3 ? 'ENTER THE ECOSYSTEM' : 'START EXPLORATION'} <span>→</span></button></div></section>` : ''}
      <section class="sq-world-progress-panel" aria-label="Progres ${esc(world.name)}"><div class="sq-world-progress-copy"><p class="sq-quest-kicker">WORLD PROGRESS</p><h2>Your expedition log</h2><p>Progres dihitung dari riwayat challenge milik akunmu.</p></div><div class="sq-world-progress-metrics"><div><b>${progress.total}</b><span>Misi tersedia</span></div><div><b>${progress.hasUnknown ? '—' : progress.passed}</b><span>Selesai</span></div><div><b>${progress.hasUnknown ? '—' : progress.available}</b><span>Belum tuntas</span></div><div><b>${progress.hasUnknown ? '—' : Number(progress.locked || 0)}</b><span>Terkunci</span></div></div><div class="sq-world-progress-meter"><span role="progressbar" aria-label="Progres world" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress.hasUnknown ? 0 : progress.percentage}"><i style="width:${progress.hasUnknown ? 0 : progress.percentage}%"></i></span><b>${progress.hasUnknown ? 'Status belum lengkap' : `${progress.percentage}%`}</b></div><p class="sq-world-reward-note">Reward yang tercatat pada challenge dunia ini: <b>${rewardXP} XP</b> total nilai reward challenge. XP diberikan oleh server setelah lulus.</p></section>
      <section class="sq-world-journey" id="sq-world-missions" aria-labelledby="sq-world-missions-title"><header><div><p class="sq-quest-kicker">MISSION EXPLORATION MAP</p><h2 id="sq-world-missions-title">Follow the discovery trail</h2><p>${missions.length} tantangan terpublikasi. Semua tantangan yang sudah dipublikasikan dapat dijelajahi.</p></div><span class="sq-world-count">${String(progress.passed).padStart(2,'0')} / ${progress.total}<br><small>missions complete</small></span></header><div class="sq-mission-path sq-mission-path--${world.theme}">${Array.from({ length: slots }, (_, index) => {
        const mission = missions[index];
        const missionNumber = String(index + 1).padStart(2, '0');
        const idea = world.missionIdeas[index] || { name: `Mission ${missionNumber}`, type: 'Challenge', description: '' };
        if (!mission) {
          return `<article class="sq-mission-node sq-mission-node--empty" aria-label="Mission slot ${index + 1} belum memiliki challenge">
            <span class="sq-mission-node-number">${missionNumber}</span>
            <div class="sq-mission-card sq-mission-card--empty" title="Belum ada challenge terpublikasi pada relasi submateri.">
              <p class="sq-quest-kicker">MISSION ${missionNumber} · EMPTY SLOT</p>
              <h3>${esc(idea.name)}</h3>
              <span class="sq-mission-empty-status">Belum tersedia</span>
            </div>
          </article>`;
        }

        const { challenge, subchapter } = mission;
        const status = missionStatus(challenge);
        const kind = ({ guess_image: 'Tebak Gambar', true_false: 'Benar atau Salah', true_false_arena: 'Benar atau Salah', memory_match: 'Mencocokkan', multiple_choice: 'Pilihan Ganda' })[challenge.type] || challenge.type || idea.type;
        const detail = challenge.progression?.requirement?.message || excerpt(challenge.description || `${idea.description} Tantangan ini terhubung dengan submateri ${subchapter.title}.`, 145);
        const stars = Math.max(0, Number(challenge.progression?.bestStars) || 0);
        const xpReward = Math.max(0, Number(challenge.xpReward) || 0);
        const playLabel = status === 'completed' ? 'Main lagi' : status === 'progress' ? 'Lanjutkan' : status === 'unknown' ? 'Status belum siap' : status === 'unavailable' ? 'Belum tersedia' : 'Main misi';

        return `<article class="sq-mission-node sq-mission-node--${status}" aria-label="Mission ${missionNumber}: ${esc(challenge.title)}">
          <span class="sq-mission-node-number">${status === 'completed' ? '✓' : status === 'locked' ? '🔒' : missionNumber}</span>
          <div class="sq-mission-card" title="${esc(detail)}">
            <p class="sq-quest-kicker" title="MISSION ${missionNumber} · ${esc(kind)}">MISSION ${missionNumber} · ${esc(kind)}</p>
            <h3 title="${esc(challenge.title)}">${esc(challenge.title)}</h3>
            <span class="sq-mission-theme" title="${esc(idea.name)} · ${esc(subchapter.title)}">${esc(idea.name)} · ${esc(subchapter.title)}</span>
            <div class="sq-mission-card-footer">
              <span class="sq-mission-status"><i aria-hidden="true"></i><span>${statusText[status] || 'Tersedia'}</span></span>
              <b title="${xpReward} XP · ${stars} bintang">✦ ${xpReward} XP · ${stars}★</b>
            </div>
            <button type="button" class="sq-quest-button" data-world-play="${challenge.id}" ${['unknown','unavailable'].includes(status) ? 'disabled aria-disabled="true"' : ''}>${playLabel} <span>→</span></button>
          </div>
        </article>`;
      }).join('')}</div></section>
      ${expeditionCard}
      ${earned === requiredMissions.length && requiredMissions.length ? `<section class="sq-world-complete"><span>✦</span><div><p class="sq-quest-kicker">WORLD COMPLETE</p><h2>Expedition complete!</h2><p>Semua misi wajib yang tersedia di dunia ini telah lulus.</p></div></section>` : ''}
      <nav class="sq-world-footer" aria-label="Navigasi antar world"><a href="/tantangan" data-route>← Kembali ke Adventure Map</a><div>${adjacent(-1)}${adjacent(1)}</div></nav>
    </section>`;
  };



  const flowSimulationProfiles = {
    1: { title:'Laboratorium Perubahan Wujud', intro:'Amati hubungan energi panas dengan gerak partikel dan perubahan wujud zat.', instruction:'Pilih wujud zat untuk mengamati susunan partikelnya.', options:[
      {id:'padat',label:'Padat',detail:'Partikel tersusun rapat dan hanya bergetar di sekitar posisi masing-masing.'},
      {id:'cair',label:'Cair',detail:'Partikel dapat bergeser dan mengikuti bentuk wadah.'},
      {id:'gas',label:'Gas',detail:'Partikel bergerak bebas dan berjauhan mengisi ruang.'}
    ]},
    2: { title:'Laboratorium Observasi Organisme', intro:'Amati ciri-ciri organisme untuk memahami dasar klasifikasi makhluk hidup.', instruction:'Pilih kelompok organisme untuk mempelajari karakteristiknya.', options:[
      {id:'tumbuhan',label:'Tumbuhan',detail:'Sebagian besar memiliki klorofil dan mampu berfotosintesis.'},
      {id:'hewan',label:'Hewan',detail:'Memperoleh energi dengan memakan organisme lain.'},
      {id:'jamur',label:'Jamur',detail:'Tidak berklorofil dan menyerap nutrisi dari bahan organik.'}
    ]},
    3: { title:'Simulasi Keseimbangan Ekosistem', intro:'Amati peran produsen, konsumen, dan pengurai dalam aliran energi.', instruction:'Pilih komponen ekosistem untuk melihat peran utamanya.', options:[
      {id:'produsen',label:'Produsen',detail:'Mengubah energi matahari menjadi bahan organik.'},
      {id:'konsumen',label:'Konsumen',detail:'Mendapatkan energi dari organisme lain.'},
      {id:'pengurai',label:'Pengurai',detail:'Menguraikan sisa organisme dan mengembalikan unsur hara.'}
    ]}
  };

  const disposeFlowExpedition=()=>{
    model.expeditionMountToken+=1;
    model.expeditionCleanup?.();
    model.expeditionCleanup=null;
    model.expeditionMounting=false;
  };

  const flowItemsForChapter = (chapter) => chapter.subchapters
    .flatMap((subchapter) => allSubChallenges(subchapter).map((challenge) => ({challenge,subchapter,chapter})))
    .filter(({challenge}) => challenge.progression?.required !== false && challenge.progression?.status !== 'unavailable');

  const beginSequentialMission = (challengeId) => {
    disposeFlowExpedition();
    const found=model.chapters.flatMap((chapter)=>chapter.subchapters.flatMap((subchapter)=>allSubChallenges(subchapter).map((challenge)=>({challenge,subchapter,chapter})))).find((item)=>Number(item.challenge.id)===Number(challengeId));
    if(!found)return;
    model.selected=found;
    model.activeWorldId=Number(found.chapter.id);
    model.flowItems=flowItemsForChapter(found.chapter);
    model.flowIndex=model.flowItems.findIndex((item)=>Number(item.challenge.id)===Number(challengeId));
    model.flowEnabled=true;
    model.flowStage='simulation';
    model.simulationChoice='';
    model.instantFeedback=null;
    model.miniGameAnswers={};
    model.flowBadge=null;
    model.workspace=false;
    model.questions=[];
    model.answers={};
    model.questionIndex=0;
    model.result=null;
    model.sessionId=null;
    model.error='';
    render();
    root.querySelector('[data-flow-stage]')?.scrollIntoView({behavior:'smooth',block:'start'});
  };

  const renderFlowStepper = () => {
    const stages=[['simulation','Simulasi'],['quiz','Kuis'],['game','Expedition Game'],['badge','Badge']];
    const current=['feedback','quizResult'].includes(model.flowStage)?1:stages.findIndex(([id])=>id===model.flowStage);
    const world=Number(model.selected?.chapter?.chapterOrder||1);
    const missionTotal=Math.max(1,model.flowItems.length);
    const missionNumber=Math.min(missionTotal,Math.max(1,model.flowIndex+1));
    const label=model.selected?.subchapter?.title||'Ekspedisi Sains';
    return '<nav class="sq-expedition-flow-stepper" aria-label="Tahapan ekspedisi">'
      + '<div class="sq-expedition-flow-stepper-top"><div><p>WORLD 0'+world+' · '+esc(label)+'</p><small>MISSION '+String(missionNumber).padStart(2,'0')+' / '+String(missionTotal).padStart(2,'0')+'</small></div>'
      + '<button type="button" class="sq-expedition-flow-back" data-flow-back-map>← Peta ekspedisi</button></div>'
      + '<ol>'+stages.map(([id,name],index)=>'<li class="'+(index<current?'is-complete':index===current?'is-active':'')+'"><span>'+(index<current?'✓':index+1)+'</span><b>'+name+'</b></li>').join('')+'</ol>'
      + '</nav>';
  };

  const renderFlowSimulation = () => {
    const world=Number(model.selected?.chapter?.chapterOrder)||1;
    const sim=flowSimulationProfiles[world]||flowSimulationProfiles[1];
    const chosen=sim.options.find((item)=>item.id===model.simulationChoice);
    return `<section class="sq-expedition-flow-stage sq-expedition-simulation"><p class="sq-quest-kicker">TAHAP 1 · SIMULASI MATERI</p><h2>${esc(sim.title)}</h2><p>${esc(sim.intro)}</p>
      <div class="sq-expedition-sim-board"><div class="sq-expedition-sim-art sq-expedition-sim-art--world-${world}" data-sim-world="${world}" aria-hidden="true"><span class="sq-expedition-sim-orbit"></span><b>${world===1?"⚛":world===2?"♧":"☀"}</b><small>${world===1?"MATTER LAB":world===2?"LIFE LAB":"ECO LAB"}</small><span class="sq-expedition-sim-particles"><i></i><i></i><i></i></span></div>
      <div class="sq-expedition-sim-copy"><strong>${esc(model.selected?.subchapter?.title||'Materi IPA')}</strong><p>${esc(sim.instruction)}</p>
      <div class="sq-expedition-sim-options">${sim.options.map((item)=>`<button type="button" data-flow-simulation-choice="${item.id}" class="${model.simulationChoice===item.id?'is-selected':''}">${esc(item.label)}</button>`).join('')}</div>
      ${chosen?`<aside class="sq-expedition-sim-explanation"><b>${esc(chosen.label)}</b><p>${esc(chosen.detail)}</p></aside>`:'<p class="sq-expedition-flow-hint">Pilih salah satu objek untuk memulai pengamatan.</p>'}</div></div>
      <div class="sq-expedition-flow-actions"><button type="button" class="sq-quest-button" data-flow-start-quiz ${chosen?'':'disabled'}>Lanjut ke kuis →</button></div></section>`;
  };

  const renderFlowFeedback = () => {
    const item=model.instantFeedback;
    if(!item)return '';
    const question=model.questions[model.questionIndex];
    const game=gameDefinition(model.selected.challenge.type);
    const answer=formatCorrectAnswer(question,model.selected.challenge.type,item.correctAnswer);
    return '<section class="sq-expedition-flow-stage sq-expedition-feedback '+(item.isCorrect?'is-correct':'is-incorrect')+'" role="status" aria-live="polite">'
      + '<div class="sq-expedition-feedback-icon">'+(item.isCorrect?'✓':'×')+'</div>'
      + '<p class="sq-quest-kicker">HASIL SOAL '+(model.questionIndex+1)+'</p>'
      + '<h2>'+(item.isCorrect?'Jawaban Benar!':'Jawaban Belum Tepat')+'</h2>'
      + '<p class="sq-expedition-correct-answer"><b>Jawaban yang benar:</b> '+esc(answer)+'</p>'
      + '<p>'+esc(item.explanation||'Baca kembali materi untuk memahami konsep pada soal ini.')+'</p>'
      + '<button class="sq-quest-button" type="button" data-flow-feedback-next>'+(model.questionIndex<model.questions.length-1?'Soal berikutnya →':'Kirim jawaban & lihat hasil →')+'</button></section>';
  };

  const renderFlowResult = () => {
    const result=model.result||{};
    const review=(result.feedback||[]).map((item,index)=>{
      const question=model.questions.find((entry)=>String(entry.id)===String(item.questionId));
      const answer=formatCorrectAnswer(question,model.selected?.challenge?.type,item.correctAnswer);
      return `<article class="sq-quest-answer-review ${item.isCorrect?'is-correct':'is-incorrect'}"><header><span>SOAL ${index+1}</span><b>${item.isCorrect?'✓ BENAR':'× SALAH'}</b></header><p><b>Jawaban benar:</b> ${esc(answer)}</p><p>${esc(item.explanation||'')}</p></article>`;
    }).join('');
    return `<section class="sq-expedition-flow-stage"><p class="sq-quest-kicker">HASIL KUIS</p><h2>${result.passed?'Gerbang zona terbuka!':'Belum lulus, coba lagi!'}</h2>
    <p>Nilai: <b>${Number(result.score||0)}%</b> · ${Number(result.correctCount||0)} dari ${Number(result.totalQuestions||0)} jawaban benar.</p><div class="sq-result-stars">${'★'.repeat(Number(result.stars||0))}${'☆'.repeat(Math.max(0,3-Number(result.stars||0)))}</div>
    <div class="sq-quest-answer-review-list"><h3>Review jawaban</h3>${review}</div>
    ${result.passed?'<button class="sq-quest-button" type="button" data-flow-to-game>Lanjut ke mini-game →</button>':'<button class="sq-quest-button" type="button" data-flow-retry-quiz>Ulangi kuis →</button>'}
    </section>`;
  };

  const renderFlowExpeditionGame = () => {
    const order=Number(model.selected?.chapter?.chapterOrder)||1;
    const worlds={1:{title:'The Matter Laboratory',objective:'Ambil sampel es, operasikan pemanas, dan amati perubahan wujud.'},2:{title:'The Living Kingdom',objective:'Temui mentor, gunakan kaca pembesar, lalu temukan tiga spesimen.'},3:{title:'The Eco Adventure',objective:'Ambil peralatan, kumpulkan sampah dan bibit, lalu pulihkan habitat sungai.'}};
    const world=worlds[order]||worlds[1];
    return `<section class="sq-expedition-flow-stage sq-expedition-flow-game"><div class="sq-expedition-game-heading"><div><p class="sq-quest-kicker">TAHAP 3 · EXPEDITION GAME 2D</p><h2>${esc(world.title)}</h2><p>${esc(world.objective)}</p></div><span class="sq-expedition-game-mark">✦ OPEN WORLD</span></div><div class="sq-expedition-embed-host" data-expedition-embed-host><div class="sq-quest-loading" role="status"><span class="sq-quest-spinner"></span><b>Menyiapkan dunia ekspedisi…</b><small>Memuat karakter, peta, dan save game.</small></div></div></section>`;
  };

  const mountFlowExpeditionGame = async () => {
    if(!root||!model.flowEnabled||model.flowStage!=='game'||model.expeditionMounting||model.expeditionCleanup)return;
    const host=root.querySelector('[data-expedition-embed-host]');if(!host)return;
    const token=++model.expeditionMountToken;model.expeditionMounting=true;
    try{
      const expeditionModule=await import('./expedition.js');
      if(!active||token!==model.expeditionMountToken||model.flowStage!=='game'||!host.isConnected)return;
      const moduleOrder=Number(model.selected?.chapter?.chapterOrder)||1;
      const embeddedPage=expeditionModule.renderPage({navigate,state,embedded:true,moduleOrder,missionId:Number(model.selected?.challenge?.id)||0,onModuleComplete:(snapshot)=>{
        if(!active||token!==model.expeditionMountToken||model.flowStage!=='game')return;
        model.flowGameSnapshot=snapshot;
        const rewards={1:{name:'Matter Explorer',icon:'⚛',description:'Eksperimen perubahan wujud berhasil diselesaikan.'},2:{name:'Living Kingdom Observer',icon:'🌿',description:'Tiga spesimen berhasil ditemukan dan dicatat.'},3:{name:'Eco Guardian',icon:'🌎',description:'Habitat sungai berhasil dipulihkan.'}};
        model.flowBadge=model.flowBadge||rewards[moduleOrder]||{name:'Science Explorer',icon:'✦',description:'Misi ekspedisi berhasil diselesaikan.'};
        disposeFlowExpedition();model.flowStage='badge';render();
        root.querySelector('[data-flow-stage]')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
      }});
      host.innerHTML=embeddedPage.html;
      const cleanup=embeddedPage.mount({outlet:host});if(typeof cleanup==='function')model.expeditionCleanup=cleanup;
    }catch(error){
      if(host.isConnected)host.innerHTML=`<div class="sq-quest-empty" role="alert"><h2>Expedition Game belum dapat dimuat</h2><p>${esc(error?.message||'Game engine tidak dapat dipasang.')}</p><button type="button" class="sq-quest-button" data-flow-retry-game>Coba muat lagi</button></div>`;
    }finally{if(token===model.expeditionMountToken)model.expeditionMounting=false;}
  };

  const renderFlowBadge = () => {
    const result=model.result||{},badge=model.flowBadge||{};
    return `<section class="sq-expedition-flow-stage sq-expedition-badge-stage"><p class="sq-quest-kicker">TAHAP 4 · BADGE & REWARD</p><div class="sq-expedition-badge-icon">${esc(badge.icon||'✦')}</div>
    <h2>${esc(badge.name||'Checkpoint Ekspedisi')}</h2><p>${esc(badge.description||'Satu misi sains berhasil diselesaikan!')}</p>
    <div class="sq-result-stars">${'★'.repeat(Number(result.stars||0))}${'☆'.repeat(Math.max(0,3-Number(result.stars||0)))}</div><p class="sq-expedition-flow-reward">+${Number(result.xpEarned||0)} XP · Nilai ${Number(result.score||0)}%</p>
    <button class="sq-quest-button" type="button" data-flow-next-module>Lanjut ke materi berikutnya →</button></section>`;
  };

  const renderFlowVictory = () => `<section class="sq-expedition-flow-stage sq-expedition-victory"><div class="sq-expedition-badge-icon">🏆</div><p class="sq-quest-kicker">SCIQUEST7 · FINAL VICTORY</p><h2>SELAMAT, PENJELAJAH SAINS!</h2><p>Kamu menyelesaikan tiga dunia: zat, makhluk hidup, serta ekologi dan keanekaragaman hayati.</p><p class="sq-expedition-flow-reward">${Number(model.adventure?.adventure?.xpEarned||0)} XP · Ekspedisi selesai</p><button class="sq-quest-button" type="button" data-flow-back-map>Kembali ke peta ekspedisi</button></section>`;

  const renderFlowPage = () => {
    let content='';
    if(model.flowStage==='simulation')content=renderFlowSimulation();
    else if(model.flowStage==='quiz')content=renderWorkspace();
    else if(model.flowStage==='feedback')content=renderFlowFeedback();
    else if(model.flowStage==='quizResult')content=renderFlowResult();
    else if(model.flowStage==='game')content=renderFlowExpeditionGame();
    else if(model.flowStage==='badge')content=renderFlowBadge();
    else if(model.flowStage==='victory')content=renderFlowVictory();
    const stages=[['simulation','Simulasi'],['quiz','Kuis'],['game','Expedition Game'],['badge','Badge']];
    const current=stages.findIndex(([id])=>id===model.flowStage);
    const order=Number(model.selected?.chapter?.chapterOrder||1);
    return `<section class="sq-expedition-flow-shell"><nav class="sq-expedition-flow-stepper" aria-label="Tahapan ekspedisi"><p>WORLD 0${order} · ${esc(model.selected?.subchapter?.title||'Ekspedisi Sains')}</p><ol>${stages.map(([id,label],i)=>`<li class="${i<current?'is-complete':i===current?'is-active':''}"><span>${i<current?'✓':i+1}</span><b>${label}</b></li>`).join('')}</ol></nav><div class="sq-expedition-flow-stage-host" data-flow-stage>${content}</div></section>`;
  };

  const startSequentialQuiz = async () => {
    if(!model.selected)return;
    if(model.sessionId)await abandonChallengeSession(model.selected.challenge.id,model.sessionId).catch(()=>null);
    model.flowStage='quiz';model.workspace=true;model.gamePhase='playing';model.questions=[];model.answers={};model.questionIndex=0;model.instantFeedback=null;model.result=null;model.error='';render();
    try{
      const started=await authorizeChallengeStart(model.selected.challenge.id);model.sessionId=started?.session?.id??null;
      if(!model.sessionId)throw new Error('Sesi kuis tidak tersedia dari server.');
      model.questions=await getChallengeQuestions(model.selected.challenge.id,model.sessionId);
      if(!model.questions.length)throw new Error('Kuis untuk materi ini belum tersedia.');
      if(model.selected.challenge.type==='sequence_mission')for(const q of model.questions)model.answers[q.id]=shuffleSequenceIds(q.options?.items||[]);
      if(active)render();
    }catch(error){model.error=error?.message||'Kuis belum dapat dimuat.';model.questions=[];if(active)render();}
  };

  const checkSequentialAnswer = async () => {
    const question=model.questions[model.questionIndex];if(!question||model.submitting)return;
    const answer=model.answers[question.id];
    const game=gameDefinition(model.selected.challenge.type);
    const incompleteSorting=game.mode==='sorting'&&(!answer||(question.options?.items||[]).some((entry)=>!answer[entry.id]));
    const incompleteSequence=game.mode==='sequence'&&(!Array.isArray(answer)||answer.length!==(question.options?.items||[]).length);
    const incompleteMatching=game.mode==='matching'&&(!answer||typeof answer!=='object'||(question.options?.cards||[]).some((card)=>!answer[card.id]));
    if(answer===undefined||answer===null||answer===''||incompleteSorting||incompleteSequence||incompleteMatching){model.error='Lengkapi jawaban terlebih dahulu.';render();return;}
    model.submitting=true;model.error='';render();
    try{
      model.instantFeedback=await checkChallengeAnswer(model.selected.challenge.id,model.sessionId,question.id,answer);
      model.flowStage='feedback';playSfx(model.instantFeedback.isCorrect?'correct-answer':'wrong-answer');
    }catch(error){model.error=error?.message||'Jawaban belum dapat diperiksa.';}
    finally{model.submitting=false;if(active)render();}
  };

  const advanceSequentialFlow = () => {
    const next=model.flowItems[model.flowIndex+1];if(next){beginSequentialMission(next.challenge.id);return;}
    const worlds=model.chapters.slice().sort((a,b)=>Number(a.chapterOrder)-Number(b.chapterOrder));
    const current=worlds.findIndex((chapter)=>Number(chapter.id)===Number(model.activeWorldId));
    const nextWorld=worlds[current+1];
    const nextMission=nextWorld?.subchapters.flatMap((subchapter)=>allSubChallenges(subchapter).map((challenge)=>({challenge,subchapter,chapter:nextWorld}))).find((item)=>item.challenge.progression?.status!=='locked'&&item.challenge.progression?.status!=='unavailable');
    if(nextMission){beginSequentialMission(nextMission.challenge.id);return;}
    if(nextWorld){model.activeWorldId=Number(nextWorld.id);model.selected=null;model.flowEnabled=false;model.flowStage='map';render();return;}
    model.flowStage='victory';render();
  };


  const renderWorkspace = () => {
    if (!model.workspace || !model.selected) return '';
    const worldOrder=Number(model.selected.chapter.chapterOrder)||1;
    const sceneIndex=Math.max(0,(Number(model.selected.subchapter.subchapterOrder)||1)-1)%3;
    const sceneNames=[['matterExperiment','matterSorting','molecularPuzzle'],['forestExplorer','classificationGarden','organismDetective'],['ecosystemBuilder','foodChain','saveEcosystem']];
    const sceneKey=sceneNames[Math.min(2,Math.max(0,worldOrder-1))][sceneIndex];
    const forestScene=sceneKey==='forestExplorer'?`<section class="sq-forest-playfield" aria-label="Area hutan untuk eksplorasi"><p class="sq-forest-objective">Temukan tiga spesimen · ${model.explorer.found.length}/3</p><span class="sq-forest-obstacle sq-forest-obstacle--rock" aria-hidden="true"></span><span class="sq-forest-obstacle sq-forest-obstacle--bush" aria-hidden="true"></span>${[{id:'fern',name:'Pakis',x:75,y:30},{id:'mushroom',name:'Jamur',x:72,y:73},{id:'bird',name:'Burung',x:35,y:40}].filter(item=>!model.explorer.found.includes(item.id)).map(item=>`<button class="sq-forest-specimen" style="--x:${item.x}%;--y:${item.y}%" data-specimen="${item.id}" aria-label="Spesimen ${item.name}"><span aria-hidden="true"></span><small>${item.name}</small></button>`).join('')}<img class="sq-forest-player" style="--x:${model.explorer.x}%;--y:${model.explorer.y}%" src="${EXPLORER_CHARACTERS[model.playerCharacter][model.explorer.pose]||EXPLORER_CHARACTERS[model.playerCharacter].idle}" alt="${EXPLORER_CHARACTERS[model.playerCharacter].name}"><p class="sq-forest-message" aria-live="polite">${model.explorer.found.length===3?'Semua spesimen ditemukan! Lanjutkan misi di bawah.':'Bergerak dengan WASD atau tombol arah. Dekati spesimen lalu tekan E.'}</p></section><div class="sq-forest-controls" aria-label="Kontrol sentuh"><button type="button" data-explorer-move="up" aria-label="Bergerak ke atas">↑</button><button type="button" data-explorer-move="left" aria-label="Bergerak ke kiri">←</button><button type="button" data-explorer-interact>Periksa</button><button type="button" data-explorer-move="right" aria-label="Bergerak ke kanan">→</button><button type="button" data-explorer-move="down" aria-label="Bergerak ke bawah">↓</button></div>`:'';
    if(model.gamePhase==='intro'&&!model.result){const game=gameDefinition(model.selected.challenge.type);return `<section class="sq-quest-workspace sq-game-intro sq-game-workspace--${esc(model.selected.challenge.type)}"><img class="sq-game-intro-icon" src="${game.icon}" alt=""><p class="sq-quest-kicker">MISI EKSPLORASI · TAHAP 1</p><h2>${esc(game.title)}</h2><p>${esc(model.selected.challenge.title)} · ${esc(game.instruction)}</p><fieldset class="sq-character-picker"><legend>Pilih penjelajahmu</legend>${Object.entries(EXPLORER_CHARACTERS).map(([id,character])=>`<label class="sq-character-card${model.playerCharacter===id?' is-selected':''}"><input type="radio" name="sq-player-character" value="${id}" ${model.playerCharacter===id?'checked':''}><img src="${character.image}" alt=""><span>${character.name}</span></label>`).join('')}</fieldset><div class="sq-quest-meta"><div><small>ROUNDS / STAGES</small><b>${model.questions.length}</b></div><div><small>XP REWARD</small><b>${Number(model.selected.challenge.xpReward)} XP</b></div><div><small>PASS SCORE</small><b>${Number(model.selected.challenge.passingScore)}%</b></div></div><button type="button" class="sq-quest-button" data-game-start>Mulai permainan →</button></section>`;}
    if (model.result) {
      const passed = model.result.passed;
      const requestedReturnTo=new URLSearchParams(window.location.search).get('returnTo');
      const returnTo=requestedReturnTo?.startsWith('/materi/pengalaman?subchapterId=')?requestedReturnTo:null;
      const reviewItems = Array.isArray(model.result.feedback) ? model.result.feedback : [];
      const questionById = new Map(model.questions.map((question) => [String(question.id), question]));
      const reviewMarkup = reviewItems.map((item, index) => {
        const question = questionById.get(String(item.questionId));
        const isCorrect = item.isCorrect === true;
        const explanation = item.explanation || (isCorrect ? 'Jawabanmu tepat. Pertahankan pemahamanmu!' : 'Jawabanmu belum tepat. Baca kembali materi dan coba lagi pada misi berikutnya.');
        return `<article class="sq-quest-answer-review ${isCorrect ? 'is-correct' : 'is-incorrect'}">
          <header><span>SOAL ${index + 1}</span><b>${isCorrect ? '✓ BENAR' : '× SALAH'}</b></header>
          <h3>${esc(question?.question || 'Pertanyaan misi')}</h3>
          <p><b>Jawaban benar:</b> ${esc(formatCorrectAnswer(question,model.selected.challenge.type,item.correctAnswer))}</p><p>${esc(explanation)}</p>
        </article>`;
      }).join('');
      return `<section class="sq-quest-workspace sq-quest-result" aria-live="polite"><div class="sq-quest-result-mark ${passed ? 'is-passed' : 'is-failed'}">${passed ? '✓' : '↻'}</div><p class="sq-quest-kicker">HASIL KUIS PENJAGA ZONA · ATTEMPT #${Number(model.result.attemptNumber||1)}</p><h2>${passed ? 'Gerbang zona terbuka!' : 'Coba lagi, penjelajah!'}</h2><p>Nilai server: <b>${Number(model.result.score)}%</b> · ${Number(model.result.correctCount)} dari ${Number(model.result.totalQuestions)} jawaban benar.</p><div class="sq-result-stars" aria-label="${Number(model.result.stars||0)} bintang diperoleh">${'★'.repeat(Number(model.result.stars||0))}${'☆'.repeat(3-Number(model.result.stars||0))}</div><div class="sq-quest-result-reward">${passed ? `✦ ${Number(model.result.xpEarned)} XP tercatat` : `Ambang lulus ${Number(model.result.passingScore)}%`} · best ${Number(model.result.bestStars||model.result.stars||0)} ★</div><section class="sq-quest-answer-review-list" aria-label="Hasil setiap soal"><h3>Jawaban dan pembahasan</h3>${reviewMarkup || '<p class="sq-quest-feedback">Ringkasan benar/salah belum disediakan oleh server untuk percobaan ini.</p>'}</section>${model.syncWarning ? `<p class="sq-quest-warning" role="status">${esc(model.syncWarning)}</p>` : ''}<div class="sq-quest-workspace-nav"><button type="button" class="sq-quest-button sq-quest-button--quiet" data-close-workspace>Kembali ke peta</button>${returnTo?`<a class="sq-quest-button" href="${esc(returnTo)}" data-route>Kembali ke materi</a>`:''}<button type="button" class="sq-quest-button" data-start>Main lagi</button></div></section>`;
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
    return `<section class="sq-quest-workspace sq-game-workspace sq-game-workspace--${esc(model.selected.challenge.type)}" aria-labelledby="sq-quest-question-title"><div class="sq-quest-workspace-head"><div><p class="sq-quest-kicker"><img class="sq-game-type-icon" src="${game.icon}" alt=""> KUIS PENJAGA ZONA · ${esc(game.title)}</p><h2>${esc(model.selected.challenge.title)}</h2><p>${esc(game.instruction)}</p></div><button type="button" class="sq-quest-close" data-close-workspace aria-label="Kembali ke peta">×</button></div><div class="sq-player-presence"><img src="${EXPLORER_CHARACTERS[model.playerCharacter].idle}" alt="${EXPLORER_CHARACTERS[model.playerCharacter].name}"><span><b>${EXPLORER_CHARACTERS[model.playerCharacter].name}</b><small>Penjelajah pilihanmu menemani misi ini</small></span><i aria-hidden="true"></i></div><div class="sq-quest-progressline"><span style="width:${Math.round((model.questionIndex + 1) / model.questions.length * 100)}%"></span></div><div class="sq-quest-question-top"><span>${gameMode==='choice'&&model.selected.challenge.type==='science_escape_room'?'STAGE':'RONDE'} ${model.questionIndex + 1} / ${model.questions.length}</span><span>${Object.keys(model.answers).length} dijawab</span></div>${q.imageUrl?`<img class="sq-quest-question-image" src="${esc(safeImageUrl(q.imageUrl))}" alt="Gambar pendukung pertanyaan">`:''}<h3 id="sq-quest-question-title">${esc(q.question)}</h3>${clues.length?`<details class="sq-game-clues"><summary>Buka petunjuk</summary><ol>${clues.map((clue)=>`<li>${esc(clue)}</li>`).join('')}</ol></details>`:''}${interaction}${model.error ? `<p class="sq-quest-inline-error" role="alert">${esc(model.error)}</p>` : ''}<div class="sq-quest-workspace-nav"><button type="button" class="sq-quest-button" data-flow-check-answer ${model.submitting ? 'disabled aria-busy="true"' : ''}>${model.submitting ? 'Memeriksa…' : 'Cek jawaban →'}</button></div><p class="sq-quest-submit-note">Setiap soal diperiksa sebelum kamu lanjut ke nomor berikutnya.</p></section>`;
  };

  const render = () => {
    if (!root || !active) return;
    const isOverview = !model.activeWorldId;
    const pageMode = isOverview ? 'overview' : model.flowEnabled ? 'flow' : 'world';
    const name = model.profile?.name || state?.getState?.().auth?.user?.name || 'Penjelajah';
    const xp = model.xpSummary;
    const stats = mapStats();
    const heroMarkup = isOverview ? `<section class="sq-adventure-hero" aria-labelledby="sq-expedition-title">
      <div class="sq-adventure-hero-copy">
        <p class="sq-quest-kicker">SCIQUEST7 · STUDENT EXPEDITION</p>
        <h1 id="sq-expedition-title">Ekspedisi<br><em>Sains!</em></h1>
        <p>Halo, ${esc(name)}! Pilih dunia IPA, lakukan simulasi, jawab kuis, lalu jelajahi game 2D untuk menyelesaikan misi dan mengumpulkan badge.</p>
        <div class="sq-adventure-hero-stats">
          <div><span>YOUR XP</span><b>✦ ${xp ? Number(xp.totalXP).toLocaleString('id-ID') : '—'}</b></div>
          <div><span>LEVEL</span><b>${xp ? `Level ${Number(xp.level)}` : '—'}</b></div>
          <div><span>MISI SELESAI</span><b>${stats.hasUnknown ? '—' : stats.completed}</b></div>
        </div>
        ${xp ? `<div class="sq-adventure-xp-track"><span>Level ${Number(xp.level)} · ${Number(xp.currentLevelXP)}/${Number(xp.nextLevelXP)} XP</span><i><b style="width:${Math.min(100, Number(xp.currentLevelXP) / Math.max(1, Number(xp.nextLevelXP)) * 100)}%"></b></i></div>` : ''}
      </div>
      <div class="sq-adventure-hero-art">
        <span class="sq-hero-note">Your next discovery<br>is waiting ✦</span>
        <img class="sq-adventure-world-art" src="${matterArt}" alt="Laboratorium sains mini dengan tabung dan molekul" fetchpriority="high">
        <img class="sq-adventure-lumi" src="${lumiArt}" alt="Lumi, teman petualangan SciQuest7">
        <span class="sq-hero-orbit sq-hero-orbit--one" aria-hidden="true">✦</span>
        <span class="sq-hero-orbit sq-hero-orbit--two" aria-hidden="true">◌</span>
      </div>
    </section>` : '';
    const guideMarkup = isOverview ? `<section class="sq-adventure-howto sq-adventure-howto--unified" aria-labelledby="sq-adventure-howto-title">
      <div>
        <p class="sq-quest-kicker">ONE MAP · FOUR STEPS</p>
        <h2 id="sq-adventure-howto-title">Satu ekspedisi, tiga dunia sains.</h2>
        <p>Pilih zona, ikuti simulasi, jawab kuis dengan feedback langsung, lalu selesaikan objektif di game petualangan 2D. Badge dan progres akan tercatat setelah misi selesai.</p>
        <ol class="sq-adventure-flow">
          <li><b>Peta dunia</b><span>Pilih salah satu dari tiga bab IPA.</span></li>
          <li><b>Simulasi materi</b><span>Amati konsep sains sebelum menghadapi tantangan.</span></li>
          <li><b>Kuis penjaga zona</b><span>Setiap jawaban menampilkan hasil benar atau salah beserta pembahasan.</span></li>
          <li><b>Expedition Game 2D</b><span>Jelajahi dunia, tuntaskan objektif, dan raih badge.</span></li>
        </ol>
      </div>
    </section>` : '';
    const achievementsMarkup = isOverview ? renderAchievements() : '';
    const shortcutsMarkup = isOverview ? `<nav class="sq-quest-shortcuts" aria-label="Navigasi belajar">
      <a href="/materi" data-route>◈ <span>Materi</span></a>
      <a href="/profil" data-route>◎ <span>Profil</span></a>
      <a href="/progres" data-route>↗ <span>Progres</span></a>
    </nav>` : '';
    root.innerHTML = `${renderHeader()}<main class="sq-quest-page sq-quest-page--${pageMode}">${heroMarkup}${guideMarkup}<div class="sq-quest-main-content">${renderMap()}</div>${achievementsMarkup}${shortcutsMarkup}</main>`;
    if(model.flowEnabled&&model.flowStage==='game')mountFlowExpeditionGame();
    const lockedMetric=root.querySelector('.sq-world-progress-metrics div:last-child b');
    if(lockedMetric){const world=model.adventure?.worlds?.find((item)=>Number(item.id)===Number(model.activeWorldId));lockedMetric.textContent=world?String(world.locked):'—';}
    const collectionTarget=root.querySelector('.sq-world-progress-panel')||root.querySelector('.sq-world-selection');
    if(collectionTarget&&model.adventure?.collection){
      const summary=document.createElement('div');summary.className='sq-adventure-collection';
      for(const [label,value] of [['Missions selesai',`${Number(model.adventure.collection.completedMissions||0)}`],['Bintang terkumpul',`${Number(model.adventure.collection.stars||0)} ★`],['XP misi',`${Number(model.adventure.collection.xp||0)} XP`],['Streak · Asia/Jakarta',`${Number(model.adventure.streak?.current||0)} hari`]]){
        const card=document.createElement('article'),caption=document.createElement('span'),strong=document.createElement('b');caption.textContent=label;strong.textContent=value;card.append(caption,strong);summary.append(card);
      }
      collectionTarget.insertAdjacentElement('afterend',summary);
    }
    const rewardSection=root.querySelector('.sq-adventure-achievements');
    if(rewardSection&&model.adventure){
      rewardSection.replaceChildren();
      const heading=document.createElement('h2');heading.textContent='Badges & Achievements';rewardSection.append(heading);
      const list=document.createElement('div');list.className='sq-achievement-list';
      for(const badge of model.adventure.badges||[]){
        const card=document.createElement('article'),icon=document.createElement('span'),copy=document.createElement('div'),title=document.createElement('b'),note=document.createElement('small');
        card.className=badge.earned?'is-earned':'is-locked';icon.textContent=badge.earned?badge.icon:'🔒';title.textContent=badge.name;
        const requirement=badge.criteriaType==='world_complete'?`Selesaikan semua misi wajib World ${badge.worldOrder}`:badge.criteriaType==='all_worlds_complete'?'Selesaikan semua misi wajib di tiga dunia':badge.criteriaType==='perfect_mission'?'Dapatkan skor 100% pada satu misi':`Selesaikan ${badge.criteriaValue} misi wajib`;
        note.textContent=badge.earned?badge.description:`Terkunci · ${requirement}`;copy.append(title,note);card.append(icon,copy);list.append(card);
      }
      for(const achievement of model.adventure.achievements||[]){
        const card=document.createElement('article'),icon=document.createElement('span'),copy=document.createElement('div'),title=document.createElement('b'),note=document.createElement('small');
        card.className=achievement.completed?'is-earned':'is-locked';icon.textContent=achievement.icon;title.textContent=achievement.name;note.textContent=`${achievement.description} · ${achievement.progress}/${achievement.target}`;copy.append(title,note);card.append(icon,copy);list.append(card);
      }
      rewardSection.append(list);
    }
    const resultPanel=root.querySelector('.sq-quest-result');
    const newRewards=[...(model.result?.newlyUnlockedBadges||[]).map((item)=>({...item,kind:'Badge unlocked'})),...(model.result?.newlyCompletedAchievements||[]).map((item)=>({...item,kind:'Achievement completed'}))];
    if(resultPanel&&newRewards.length){
      const notice=document.createElement('section');notice.className='sq-result-rewards';notice.setAttribute('aria-live','polite');
      for(const reward of newRewards){const item=document.createElement('p');item.textContent=`${reward.kind} · ${reward.icon||'✦'} ${reward.name} — ${reward.description}`;notice.append(item);}
      resultPanel.append(notice);
    }
  };

  const loadMap = async () => {
    model.loading = true; model.error = ''; render();
    try {
      const [chapters, profile, progress, xp, xpOverview, adventure] = await Promise.all([getAllChapters(), getMyProfile().catch(() => null), getMyProgress().catch(() => null), getXPTransactions({ limit: 1, sourceType: 'challenge' }).catch(() => null), getXPOverview().catch(() => null), getAdventureProgress().catch(() => null)]);
      const progressionById=new Map((adventure?.missions||[]).map((mission)=>[Number(mission.id),mission]));
      const grouped = await Promise.all(chapters.map(async (item) => {
        const fullChapter = await getChapterWithSubchapters(item.id);
        const subchapters = await Promise.all(fullChapter.subchapters.map(async (sub) => {
          const challenge = await getChallengeBySubchapterId(sub.id);
          if (!challenge) return { ...sub, challenge: null };
          const available = challenge?.challenges || (challenge ? [challenge] : []);
          const withHistory = await Promise.all(available.map(async (item) => { let latest=null,completed=false,attemptStatus='loaded';try{const history=await getChallengeAttempts(item.id);latest=history[0]??null;completed=history.some((attempt)=>attempt.passed);}catch{attemptStatus='error';}return {...item,latest,completed,attemptStatus,progression:progressionById.get(Number(item.id))||null}; }));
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
    model.workspace = true; model.gamePhase='loading'; model.sessionId=null; model.questions = []; model.answers = {}; model.memoryOpenCards=[]; model.questionIndex = 0; model.result = null; model.error = ''; model.syncWarning = ''; render();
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
      if(model.flowEnabled)model.flowStage='quizResult';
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
      if(model.flowEnabled && model.result.passed){model.flowBadge=(model.result.newlyUnlockedBadges||[])[0]||updatedAdventure?.badges?.find((badge)=>badge.earned)||{name:'Checkpoint Ekspedisi',icon:'✦'};}
      if(updatedAdventure?.badges?.some((badge)=>badge.earned&&!badgesPreviouslyEarned.has(badge.id)))playGameAudioEvent('badgeAwarded',{dedupeKey:`badge:${liveSelected.challenge.id}:${updatedAdventure.badges.filter((badge)=>badge.earned).map((badge)=>badge.id).join(',')}`});
      if (active) render();
    } catch (error) { model.gamePhase='playing'; if(model.flowEnabled)model.flowStage='quiz'; model.error = error?.message || 'Jawaban belum berhasil dikirim.'; }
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
      const onKeyDown=(event)=>{if(model.flowEnabled&&model.flowStage==='game')return;const key=event.key.toLowerCase();const direction=({w:'up',arrowup:'up',s:'down',arrowdown:'down',a:'left',arrowleft:'left',d:'right',arrowright:'right'})[key];if(direction){event.preventDefault();moveExplorer(direction);}else if(key==='e'||key===' '){if(model.gamePhase==='playing'&&model.selected?.chapter.chapterOrder===2&&Number(model.selected.subchapter.subchapterOrder)===1){event.preventDefault();collectNearby();}}};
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
          beginSequentialMission(playMission.dataset.worldPlay);
          return;
        }
        const node = event.target.closest('[data-select]'); if (node) { beginSequentialMission(node.dataset.select); return; }
        if (event.target.closest('[data-start]')) { if(model.selected)beginSequentialMission(model.selected.challenge.id); return; }
        if (event.target.closest('[data-game-start]')) { playGameAudioEvent('gameStart'); model.gamePhase='playing'; render(); return; }
        if(event.target.closest('[data-flow-simulation-choice]')){model.simulationChoice=event.target.closest('[data-flow-simulation-choice]').dataset.flowSimulationChoice;render();return;}
        if(event.target.closest('[data-flow-start-quiz]')){startSequentialQuiz();return;}
        if(event.target.closest('[data-flow-check-answer]')){checkSequentialAnswer();return;}
        if(event.target.closest('[data-flow-feedback-next]')){if(model.questionIndex<model.questions.length-1){model.questionIndex++;model.instantFeedback=null;model.flowStage='quiz';render();}else{sendAnswers();}return;}
        if(event.target.closest('[data-flow-to-game]')){disposeFlowExpedition();model.flowStage='game';render();root.querySelector('[data-flow-stage]')?.scrollIntoView({behavior:'smooth',block:'start'});return;}
        if(event.target.closest('[data-flow-retry-quiz]')){startSequentialQuiz();return;}
        if(event.target.closest('[data-flow-retry-game]')){disposeFlowExpedition();render();return;}
        if(event.target.closest('[data-flow-next-module]')){advanceSequentialFlow();return;}
        if(event.target.closest('[data-flow-back-map]')){disposeFlowExpedition();model.flowEnabled=false;model.flowStage='map';model.selected=null;model.activeWorldId=null;model.workspace=false;model.result=null;loadMap();return;}
        const explorerMove=event.target.closest('[data-explorer-move]');if(explorerMove){moveExplorer(explorerMove.dataset.explorerMove);return;}
        if(event.target.closest('[data-explorer-interact]')){collectNearby();return;}
        if(event.target.closest('[data-specimen]')){collectNearby();return;}
        if (event.target.closest('[data-retry]')) { loadMap(); return; }
        if (event.target.closest('[data-close-workspace]')) { if(model.sessionId&&model.selected)await abandonChallengeSession(model.selected.challenge.id,model.sessionId).catch(()=>null);model.sessionId=null;model.workspace = false; model.result = null; model.error = ''; render(); return; }
        if (event.target.closest('[data-previous]')) { model.questionIndex = Math.max(0, model.questionIndex - 1); model.memoryOpenCards=[]; model.error = ''; render(); return; }
        if (event.target.closest('[data-next]')) { model.questionIndex = Math.min(model.questions.length - 1, model.questionIndex + 1); model.memoryOpenCards=[]; model.error = ''; render(); return; }
        const moveSequence=event.target.closest('[data-move-sequence]'); if(moveSequence){const q=model.questions[model.questionIndex];const items=q?.options?.items||optionList(q?.options).map((item)=>({id:item.key,label:item.label}));const order=Array.isArray(model.answers[q.id])?[...model.answers[q.id]]:items.map((item)=>String(item.id));const from=Number(moveSequence.dataset.moveSequence),to=from+Number(moveSequence.dataset.direction);if(to>=0&&to<order.length){[order[from],order[to]]=[order[to],order[from]];model.answers[q.id]=order;render();}return;}
        const memoryCard=event.target.closest('[data-memory-card]');if(memoryCard){const id=memoryCard.dataset.memoryCard;if(model.memoryOpenCards.length<2&&!model.memoryOpenCards.includes(id)){model.memoryOpenCards.push(id);if(model.memoryOpenCards.length===2){const [first,second]=model.memoryOpenCards;const questionId=model.questions[model.questionIndex].id;model.answers[questionId]=pairMemoryCards(model.answers[questionId],first,second);window.setTimeout(()=>{if(!active)return;if(model.memoryOpenCards.length===2)model.memoryOpenCards=[];render();},650);}}render();return;}
        if(event.target.closest('[data-memory-reset]')){const q=model.questions[model.questionIndex];if(q)delete model.answers[q.id];model.memoryOpenCards=[];render();return;}
        if (event.target.closest('[data-submit]') && !model.submitting) sendAnswers();
      };
      const onChange = (event) => { if(model.flowEnabled && model.flowStage==='quiz' && event.target.matches('input[name="sq-quest-answer"]')){const q=model.questions[model.questionIndex];if(q)model.answers[q.id]=event.target.value;model.error='';render();return;} if(model.flowEnabled && model.flowStage==='quiz' && event.target.matches('[data-sort-item]')){const q=model.questions[model.questionIndex];if(q)model.answers[q.id]={...(model.answers[q.id]||{}),[event.target.dataset.sortItem]:event.target.value};model.error='';render();return;} if(event.target.matches('input[name="sq-player-character"]')){if(Object.hasOwn(EXPLORER_CHARACTERS,event.target.value)){model.playerCharacter=event.target.value;setLocalStorage('sciquest7:player-character',model.playerCharacter);render();}return;} const q=model.questions[model.questionIndex]; if(!q)return; if(event.target.matches('input[name="sq-quest-answer"]')) model.answers[q.id]=event.target.value; else if(event.target.matches('[data-sort-item]')) model.answers[q.id]={...(model.answers[q.id]||{}),[event.target.dataset.sortItem]:event.target.value}; model.error=''; render(); };
      root.addEventListener('click', onClick); root.addEventListener('change', onChange); window.addEventListener('keydown',onKeyDown); render(); loadMap();
      return () => { active = false; disposeFlowExpedition(); root?.removeEventListener('click', onClick); root?.removeEventListener('change', onChange); window.removeEventListener('keydown',onKeyDown); };
    }
  };
}
