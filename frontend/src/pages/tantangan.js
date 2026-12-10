import '../styles/tantangan-map.css';
import { getAllChapters, getChapterWithSubchapters } from '../services/materi-service.js';
import { getChallengeBySubchapterId, getChallengeQuestions, getChallengeAttempts, submitChallengeAttempt } from '../services/tantangan-service.js';
import { getMyProfile } from '../services/profil-service.js';
import { getMyProgress, getXPTransactions, markSubchapterCompleted } from '../services/progres-service.js';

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

export function renderPage({ state, navigate }) {
  let root;
  let active = true;
  const model = { chapters: [], profile: null, progress: null, xpSummary: null, selected: null, workspace: false, questions: [], answers: {}, questionIndex: 0, result: null, loading: true, error: '', submitting: false, syncWarning: '' };

  const challengeCount = (chapter) => chapter.subchapters.reduce((n, sub) => n + Boolean(sub.challenge), 0);
  const chapterStats = (chapter) => {
    const challenges = chapter.subchapters.map((sub) => sub.challenge).filter(Boolean);
    return { total: challenges.length, passed: challenges.filter((c) => c.latest?.passed).length, hasUnknown: challenges.some((c) => c.attemptStatus === 'error') };
  };
  const mapStats = () => {
    const challenges = model.chapters.flatMap((chapter) => chapter.subchapters.map((sub) => sub.challenge).filter(Boolean));
    const completed = challenges.filter((challenge) => challenge.latest?.passed).length;
    const hasUnknown = challenges.some((challenge) => challenge.attemptStatus === 'error');
    return { total: challenges.length, completed, available: challenges.length - completed, percentage: challenges.length ? Math.round(completed / challenges.length * 100) : 0, hasUnknown };
  };
  const renderHeader = () => {
    const name = model.profile?.name || state?.getState?.().auth?.user?.name || 'Penjelajah';
    const totalXP = model.profile?.totalXP;
    const avatar = safeImageUrl(model.profile?.avatarUrl);
    return `<header class="sq-quest-topbar"><a href="/dashboard/siswa" data-route aria-label="Kembali ke dashboard">← <span>Dashboard</span></a><div class="sq-quest-brand"><span class="sq-quest-brand-mark">S7</span><span>SCIQUEST <b>FIELD MAP</b></span></div><div class="sq-quest-user"><span class="sq-quest-xp">✦ ${Number.isFinite(Number(totalXP)) ? `${Number(totalXP)} XP` : 'XP tercatat'}</span>${avatar ? `<img class="sq-quest-avatar" src="${esc(avatar)}" alt="Avatar ${esc(name)}">` : `<span class="sq-quest-avatar">${esc(String(name).trim().charAt(0).toUpperCase() || 'S')}</span>`}<span>${esc(name)} · Siswa</span></div></header>`;
  };

  const renderNode = (chapter, sub, index, selectedId) => {
    const challenge = sub.challenge;
    const status = challenge.attemptStatus === 'error' ? 'unknown' : challenge.latest ? (challenge.latest.passed ? 'lulus' : 'dicoba') : 'tersedia';
    const isSelected = selectedId === challenge.id;
    return `<button type="button" class="sq-map-node sq-map-node--${status}${isSelected ? ' is-selected' : ''}" style="--node-index:${index}" data-select="${challenge.id}" aria-pressed="${isSelected}" aria-label="${esc(challenge.title)}. Status: ${status === 'lulus' ? 'lulus' : status === 'dicoba' ? 'pernah dicoba' : status === 'unknown' ? 'belum dapat dimuat' : 'tersedia'}"><span class="sq-map-node-pin">${status === 'lulus' ? '✓' : String(index + 1).padStart(2, '0')}</span><span class="sq-map-node-label">${esc(sub.title)}</span><span class="sq-map-node-status">${status === 'lulus' ? 'Tuntas' : status === 'dicoba' ? 'Coba lagi' : status === 'unknown' ? 'Status —' : 'Tantangan'}</span></button>`;
  };

  const renderMap = () => {
    if (model.loading) return `<div class="sq-quest-loading" role="status" aria-live="polite"><span class="sq-quest-spinner"></span><b>Menyiapkan peta lapangan…</b><small>Menghubungkan bab, tantangan, dan progresmu.</small></div>`;
    if (model.error) return `<div class="sq-quest-empty" role="alert"><span>!</span><h2>Peta belum dapat dimuat</h2><p>${esc(model.error)}</p><button class="sq-quest-button" type="button" data-retry>Muat ulang peta</button></div>`;
    if (!model.chapters.length) return `<div class="sq-quest-empty"><span>⌁</span><h2>Belum ada area belajar</h2><p>Bab dan tantangan akan muncul di sini saat tersedia.</p><a class="sq-quest-button" href="/materi" data-route>Buka materi</a></div>`;
    const stats = mapStats();
    return `<div class="sq-adventure-map" aria-label="Peta area tantangan IPA">
      <svg class="sq-map-landscape" viewBox="0 0 1100 510" role="img" aria-labelledby="sq-map-title sq-map-desc" preserveAspectRatio="xMidYMid slice"><title id="sq-map-title">Peta petualangan sains</title><desc id="sq-map-desc">Jalur berkelok menghubungkan tiga area belajar: laboratorium zat, arsip kehidupan, dan lembah ekologi.</desc>
        <defs><linearGradient id="sq-sky" x2="0" y2="1"><stop stop-color="#d8edf0"/><stop offset="1" stop-color="#f8f3d9"/></linearGradient><linearGradient id="sq-hill" x2="0" y2="1"><stop stop-color="#a7cda7"/><stop offset="1" stop-color="#6b9e80"/></linearGradient><linearGradient id="sq-river" x2="0" y2="1"><stop stop-color="#8bc8cf"/><stop offset="1" stop-color="#4c99a8"/></linearGradient></defs>
        <rect width="1100" height="510" fill="url(#sq-sky)"/><circle cx="906" cy="80" r="39" fill="#f5c86c" opacity=".9"/><path d="M0 238 112 133l76 73 116-127 117 141 126-114 132 133 111-92 153 123v240H0Z" fill="#cad9bc"/><path d="M0 292 148 194l116 108 121-95 123 99 132-115 147 111 133-105 180 109v204H0Z" fill="url(#sq-hill)"/><path d="M0 365c130-36 184 42 292 2s149-41 226 4 148 42 230 1 176-28 352 22v116H0Z" fill="#83b38c"/><path d="M0 425c163-67 235 18 333-1s156-88 263-28 170 70 277 17 154-39 227-24v121H0Z" fill="#d8e5b1"/><path d="M-20 364c169-44 180 29 296 21s176-80 259-45 151 59 241 21 177-47 254-22 121 36 101 73-133 16-236 55-174 17-263-8-166-38-257-12-212 47-289-4-86-54-106-79Z" fill="url(#sq-river)" opacity=".9"/><path d="M30 310c145-87 205 70 337-7s145-93 243 1 194 39 287-14" fill="none" stroke="#f8e7b4" stroke-width="17" stroke-linecap="round" stroke-dasharray="3 2"/><g fill="#4c8069"><path d="M79 285 96 222l18 63z"/><path d="M70 287h52v8H70z"/><path d="M394 300 412 232l18 68z"/><path d="M384 302h56v8h-56z"/><path d="M816 310 835 238l20 72z"/><path d="M806 312h58v8h-58z"/><path d="M967 345 983 286l18 59z"/><path d="M957 347h51v8h-51z"/></g><g aria-hidden="true"><path d="M519 366v-31h64v31Z" fill="#f3ddb0" stroke="#fff5dd" stroke-width="3"/><path d="m514 335 37-24 37 24Z" fill="#aa7150"/><path d="M543 349h15v17h-15Z" fill="#78a5a0"/><path d="M551 311v-15m-7 8h14" stroke="#fff6da" stroke-width="4" stroke-linecap="round"/><path d="M505 371h92" stroke="#e7cf9d" stroke-width="5" stroke-linecap="round"/><path d="M199 382v-22m-12 22h24m-18-20-8-12m16 12 9-13" stroke="#f3eed2" stroke-width="3" stroke-linecap="round"/><circle cx="188" cy="349" r="5" fill="#769a63"/><circle cx="213" cy="347" r="5" fill="#769a63"/><path d="M628 374c13-18 31-18 43 0m-36-3 4-13m14 12 6-15" fill="none" stroke="#fff5dc" stroke-width="3" stroke-linecap="round"/></g><g fill="#fff" opacity=".7"><ellipse cx="145" cy="87" rx="44" ry="12"/><ellipse cx="167" cy="81" rx="21" ry="17"/><ellipse cx="583" cy="69" rx="40" ry="10"/><ellipse cx="600" cy="61" rx="22" ry="17"/></g>
      </svg><div class="sq-map-overlay"><div class="sq-map-maplabel"><span>FIELD MAP · IPA KELAS 7</span><b>Jalur penemuan</b><small>Pilih satu titik untuk melihat misi.</small><div class="sq-map-progress" role="group" aria-label="Progres tantangan"><span><b>${stats.hasUnknown ? '—' : stats.completed}</b> lulus</span><i></i><span><b>${stats.hasUnknown ? '—' : stats.available}</b> tersedia</span>${stats.hasUnknown ? '<small>Status percobaan belum dapat dimuat</small>' : `<span class="sq-map-progress-bar" role="progressbar" aria-label="Progres penyelesaian tantangan" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${stats.percentage}"><i style="width:${stats.percentage}%"></i></span><small>${stats.percentage}% progres</small>`}<small>${Number(model.xpSummary?.breakdown?.challengeXP ?? 0)} XP tantangan tercatat</small></div></div>
      ${model.chapters.map((chapter, areaIndex) => { const stats = chapterStats(chapter); const nodes = chapter.subchapters.filter((s) => s.challenge); return `<section class="sq-map-area sq-map-area--${areaIndex % 3}" aria-label="${esc(chapter.title)}"><div class="sq-map-area-heading"><span>AREA ${String(areaIndex + 1).padStart(2, '0')}</span><h2>${esc(chapter.title)}</h2><small>${stats.hasUnknown ? 'Status percobaan belum lengkap' : `${stats.passed} dari ${stats.total} tantangan lulus`}</small></div><div class="sq-map-nodes">${nodes.map((sub, i) => renderNode(chapter, sub, i, model.selected?.id)).join('') || '<p class="sq-map-no-challenge">Belum ada tantangan di area ini.</p>'}</div></section>`; }).join('')}
      <div class="sq-map-legend"><span><i class="sq-legend-dot"></i> Tersedia</span><span><i class="sq-legend-dot is-tried"></i> Pernah dicoba</span><span><i class="sq-legend-dot is-passed">✓</i> Lulus</span></div></div></div>`;
  };

  const renderMission = () => {
    const found = model.selected;
    if (!found) return `<aside class="sq-quest-mission sq-quest-mission--empty"><span class="sq-quest-mission-icon">⌖</span><div><p class="sq-quest-kicker">MISSION BOARD</p><h2>Pilih titik di peta</h2><p>Setiap penanda menuju tantangan yang tersedia di materi. Detail nilai dan reward mengikuti data sistem.</p></div><a href="/materi" data-route class="sq-quest-text-link">Lihat materi ↗</a></aside>`;
    const { challenge, subchapter, chapter } = found;
    const latest = challenge.latest;
    const statusText = challenge.attemptStatus === 'error' ? 'Riwayat percobaan belum dapat dimuat' : latest ? (latest.passed ? 'Tantangan lulus' : 'Pernah dicoba · masih bisa mengulang') : 'Belum pernah dicoba';
    return `<aside class="sq-quest-mission" aria-live="polite"><div class="sq-quest-mission-head"><div><p class="sq-quest-kicker">MISSION BOARD · AREA ${String(chapter.chapterOrder || 1).padStart(2, '0')}</p><h2>${esc(challenge.title)}</h2><p>${esc(chapter.title)} <span>›</span> ${esc(subchapter.title)}</p></div><span class="sq-quest-mission-icon">✦</span></div><p class="sq-quest-description">${esc(excerpt(challenge.description || subchapter.content || chapter.description) || 'Tinjau materi pada subbab ini, lalu jawab pertanyaan tantangannya.')}</p><div class="sq-quest-meta"><div><small>PERTANYAAN</small><b>${Number(challenge.questionCount) > 0 ? challenge.questionCount : 'Lihat saat mulai'}</b></div><div><small>AMBANG LULUS</small><b>${Number(challenge.passingScore)}%</b></div><div><small>REWARD SISTEM</small><b>${Number(challenge.xpReward)} XP</b></div></div><div class="sq-quest-mission-status"><span class="sq-status-mark ${latest?.passed ? 'is-passed' : latest ? 'is-tried' : ''}">${latest?.passed ? '✓' : latest ? '↻' : '•'}</span><span>${statusText}</span>${latest ? `<small>Nilai terakhir ${Number(latest.score)}%</small>` : ''}</div>${model.syncWarning ? `<p class="sq-quest-warning" role="status">${esc(model.syncWarning)}</p>` : ''}<div class="sq-quest-mission-actions"><button type="button" class="sq-quest-button" data-start>${latest?.passed ? 'Ulangi tantangan' : latest ? 'Coba lagi' : 'Mulai tantangan'} <span>→</span></button><a href="/materi/pengalaman?subchapterId=${encodeURIComponent(subchapter.id)}" data-route class="sq-quest-text-link">Buka materi subbab ↗</a></div></aside>`;
  };

  const renderWorkspace = () => {
    if (!model.workspace || !model.selected) return '';
    if (model.result) {
      const passed = model.result.passed;
      return `<section class="sq-quest-workspace sq-quest-result" aria-live="polite"><div class="sq-quest-result-mark ${passed ? 'is-passed' : 'is-failed'}">${passed ? '✓' : '↻'}</div><p class="sq-quest-kicker">HASIL TERCATAT</p><h2>${passed ? 'Tantangan lulus!' : 'Lanjutkan latihanmu'}</h2><p>Nilai dari server: <b>${Number(model.result.score)}%</b> · ${Number(model.result.correctCount)} dari ${Number(model.result.totalQuestions)} jawaban benar.</p><div class="sq-quest-result-reward">${passed ? `✦ ${Number(model.result.xpEarned)} XP tercatat` : `Ambang lulus ${Number(model.result.passingScore)}%`}</div>${model.syncWarning ? `<p class="sq-quest-warning" role="status">${esc(model.syncWarning)}</p>` : ''}<button type="button" class="sq-quest-button" data-close-workspace>Kembali ke peta</button></section>`;
    }
    if (!model.questions.length && model.error) return `<section class="sq-quest-workspace" role="alert"><p class="sq-quest-kicker">TANTANGAN BELUM SIAP</p><h2>Belum dapat memuat pertanyaan</h2><p class="sq-quest-inline-error">${esc(model.error)}</p><div class="sq-quest-workspace-nav"><button type="button" class="sq-quest-button sq-quest-button--quiet" data-close-workspace>Kembali ke peta</button><button type="button" class="sq-quest-button" data-start>Coba lagi</button></div></section>`;
    if (!model.questions.length) return `<section class="sq-quest-workspace" role="status"><span class="sq-quest-spinner"></span><p>Memuat pertanyaan yang tersedia…</p></section>`;
    const q = model.questions[model.questionIndex];
    const options = optionList(q.options);
    const chosen = model.answers[q.id];
    return `<section class="sq-quest-workspace" aria-labelledby="sq-quest-question-title"><div class="sq-quest-workspace-head"><div><p class="sq-quest-kicker">FIELD CHALLENGE · ${esc(model.selected.chapter.title)}</p><h2>${esc(model.selected.challenge.title)}</h2></div><button type="button" class="sq-quest-close" data-close-workspace aria-label="Kembali ke peta">×</button></div><div class="sq-quest-progressline"><span style="width:${Math.round((model.questionIndex + 1) / model.questions.length * 100)}%"></span></div><div class="sq-quest-question-top"><span>PERTANYAAN ${model.questionIndex + 1} / ${model.questions.length}</span><span>${Object.keys(model.answers).length} dijawab</span></div><h3 id="sq-quest-question-title">${esc(q.question)}</h3><fieldset class="sq-quest-options"><legend class="sq-sr-only">Pilih satu jawaban</legend>${options.map((option) => `<label class="sq-quest-option${chosen === option.key ? ' is-checked' : ''}"><input type="radio" name="sq-quest-answer" value="${esc(option.key)}" ${chosen === option.key ? 'checked' : ''}><span class="sq-quest-option-key">${esc(option.key)}</span><span>${esc(option.label)}</span></label>`).join('')}</fieldset>${model.error ? `<p class="sq-quest-inline-error" role="alert">${esc(model.error)}</p>` : ''}<div class="sq-quest-workspace-nav"><button type="button" class="sq-quest-button sq-quest-button--quiet" data-previous ${model.questionIndex === 0 ? 'disabled' : ''}>← Sebelumnya</button>${model.questionIndex < model.questions.length - 1 ? `<button type="button" class="sq-quest-button" data-next>Berikutnya →</button>` : `<button type="button" class="sq-quest-button" data-submit ${model.submitting ? 'disabled aria-busy="true"' : ''}>${model.submitting ? 'Menilai…' : 'Kirim jawaban'}</button>`}</div><p class="sq-quest-submit-note">Nilai dan kelulusan ditentukan oleh sistem setelah jawaban dikirim.</p></section>`;
  };

  const render = () => {
    if (!root || !active) return;
    const selectedId = model.selected?.id;
    root.innerHTML = `${renderHeader()}<main class="sq-quest-page"><section class="sq-quest-intro"><div><p class="sq-quest-kicker">SCIENCE ADVENTURE · KELAS 7</p><h1>Jelajahi. Temukan. <em>Buktikan.</em></h1><p>Ikuti jalur ilmu pengetahuan, buka misi dari materi, lalu lihat progres yang tercatat di akunmu.</p></div><div class="sq-quest-intro-stats"><span><b>${model.chapters.length || '—'}</b> area</span><i></i><span><b>${model.chapters.reduce((sum, c) => sum + challengeCount(c), 0) || '—'}</b> tantangan</span></div></section>${renderMap()}<div class="sq-quest-lower">${renderMission()}${renderWorkspace()}</div><nav class="sq-quest-shortcuts" aria-label="Navigasi belajar"><a href="/materi" data-route>◈ <span>Materi</span></a><a href="/quiz" data-route>Q <span>Kuis</span></a><a href="/profil" data-route>◎ <span>Profil</span></a></nav></main>`;
  };

  const loadMap = async () => {
    model.loading = true; model.error = ''; render();
    try {
      const [chapters, profile, progress, xp] = await Promise.all([getAllChapters(), getMyProfile().catch(() => null), getMyProgress().catch(() => null), getXPTransactions({ limit: 1, sourceType: 'challenge' }).catch(() => null)]);
      const grouped = await Promise.all(chapters.map(async (item) => {
        const fullChapter = await getChapterWithSubchapters(item.id);
        const subchapters = await Promise.all(fullChapter.subchapters.map(async (sub) => {
          const challenge = await getChallengeBySubchapterId(sub.id);
          if (!challenge) return { ...sub, challenge: null };
          let latest = null; let attemptStatus = 'loaded';
          try { const history = await getChallengeAttempts(challenge.id); latest = history[0] ?? null; } catch { attemptStatus = 'error'; }
          return { ...sub, challenge: { ...challenge, latest, attemptStatus } };
        }));
        return { ...fullChapter, subchapters };
      }));
      if (!active) return;
      model.chapters = grouped; model.profile = profile; model.progress = progress; model.xpSummary = xp?.summary ?? null; model.loading = false;
      const challengeTotal = grouped.reduce((sum, chapter) => sum + challengeCount(chapter), 0);
      model.chapters.forEach((chapter) => chapter.subchapters = chapter.subchapters.filter((sub) => sub.challenge));
      if (challengeTotal > 0 && !model.selected) model.selected = grouped.find((c) => c.subchapters.length)?.subchapters[0]?.challenge ? (() => { const c = grouped.find((x) => x.subchapters.length); const s = c.subchapters[0]; return { challenge: s.challenge, subchapter: s, chapter: c }; })() : null;
      render();
    } catch (error) {
      if (!active) return;
      model.loading = false; model.error = error?.message || 'Terjadi kendala saat mengambil data peta.'; render();
    }
  };

  const selectChallenge = (id) => {
    for (const chapter of model.chapters) for (const subchapter of chapter.subchapters) if (subchapter.challenge?.id === Number(id)) {
      model.selected = { challenge: subchapter.challenge, subchapter, chapter };
      model.workspace = false; model.questions = []; model.answers = {}; model.result = null; model.error = ''; model.syncWarning = ''; render(); return;
    }
  };

  const startChallenge = async () => {
    if (!model.selected) return;
    model.workspace = true; model.questions = []; model.answers = {}; model.questionIndex = 0; model.result = null; model.error = ''; model.syncWarning = ''; render();
    try {
      model.questions = await getChallengeQuestions(model.selected.challenge.id);
      if (!model.questions.length) throw new Error('Belum ada pertanyaan pada tantangan ini.');
      if (active) render();
    } catch (error) { model.error = error?.message || 'Pertanyaan belum dapat dimuat.'; model.questions = []; if (active) render(); }
  };

  const sendAnswers = async () => {
    const missing = model.questions.findIndex((q) => model.answers[q.id] == null || model.answers[q.id] === '');
    if (missing >= 0) { model.questionIndex = missing; model.error = 'Jawab semua pertanyaan sebelum mengirim.'; render(); return; }
    model.submitting = true; model.error = ''; render();
    try {
      const answers = model.questions.map((q) => ({ questionId: q.id, answer: model.answers[q.id] }));
      model.result = await submitChallengeAttempt(model.selected.challenge.id, answers);
      const subId = model.selected.subchapter.id;
      if (model.result.passed) {
        try { await markSubchapterCompleted(subId); }
        catch { model.syncWarning = 'Hasil tantangan tersimpan, tetapi sinkronisasi progres subbab belum berhasil. Muat ulang dashboard atau coba lagi nanti.'; }
      }
      const history = await getChallengeAttempts(model.selected.challenge.id).catch(() => []);
      const liveSelected = model.selected;
      liveSelected.challenge.latest = history[0] ?? { passed: model.result.passed, score: model.result.score };
      liveSelected.challenge.attemptStatus = 'loaded';
      const [updatedProfile, updatedXP] = await Promise.all([getMyProfile().catch(() => null), getXPTransactions({ limit: 1, sourceType: 'challenge' }).catch(() => null)]);
      if (updatedProfile) model.profile = updatedProfile;
      if (updatedXP) model.xpSummary = updatedXP.summary;
      if (active) render();
    } catch (error) { model.error = error?.message || 'Jawaban belum berhasil dikirim.'; }
    finally { model.submitting = false; if (active) render(); }
  };

  return {
    html: '<div data-sq-tantangan></div>',
    mount({ outlet }) {
      root = outlet.querySelector('[data-sq-tantangan]'); if (!root) return;
      const onClick = (event) => {
        const route = event.target.closest('[data-route]');
        if (route) { event.preventDefault(); navigate?.(route.getAttribute('href')); return; }
        const node = event.target.closest('[data-select]'); if (node) { selectChallenge(node.dataset.select); return; }
        if (event.target.closest('[data-start]')) { startChallenge(); return; }
        if (event.target.closest('[data-retry]')) { loadMap(); return; }
        if (event.target.closest('[data-close-workspace]')) { model.workspace = false; model.result = null; model.error = ''; render(); return; }
        if (event.target.closest('[data-previous]')) { model.questionIndex = Math.max(0, model.questionIndex - 1); model.error = ''; render(); return; }
        if (event.target.closest('[data-next]')) { model.questionIndex = Math.min(model.questions.length - 1, model.questionIndex + 1); model.error = ''; render(); return; }
        if (event.target.closest('[data-submit]') && !model.submitting) sendAnswers();
      };
      const onChange = (event) => { if (event.target.matches('input[name="sq-quest-answer"]')) { const q = model.questions[model.questionIndex]; if (q) model.answers[q.id] = event.target.value; model.error = ''; render(); } };
      root.addEventListener('click', onClick); root.addEventListener('change', onChange); render(); loadMap();
      return () => { active = false; root?.removeEventListener('click', onClick); root?.removeEventListener('change', onChange); };
    }
  };
}
