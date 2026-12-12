import '../../styles/admin/admin-quiz.css';
import {
  listAdminQuizzes, createAdminQuiz, getAdminQuiz, updateAdminQuiz, setAdminQuizStatus,
  addAdminQuestion, updateAdminQuestion, deleteAdminQuestion, reorderAdminQuestions,
  getAdminQuizPreview, listAdminQuizAttempts, getAdminQuizAttempt
} from '../../services/admin-quiz-service.js';
import { uploadAdminMedia } from '../../services/admin-material-service.js';
import { resolveMaterialMediaUrl } from '../../services/materi-service.js';
import { renderQuizStats, renderQuizEmpty } from '../../components/admin/quiz/quiz-list.js';
import { renderQuizCardActions } from '../../components/admin/quiz/quiz-card.js';
import { serializeQuizForm } from '../../components/admin/quiz/quiz-form.js';
import { serializeQuestionForm } from '../../components/admin/quiz/question-editor.js';
import { readAnswerOptions } from '../../components/admin/quiz/answer-option-editor.js';
import { questionNumber } from '../../components/admin/quiz/question-card.js';
import { quizSettingsSummary } from '../../components/admin/quiz/quiz-settings-form.js';
import { previewModeLabel } from '../../components/admin/quiz/quiz-preview.js';
import { formatAttemptDate } from '../../components/admin/quiz/quiz-result-table.js';
import { confirmQuizAction } from '../../components/admin/quiz/quiz-confirm-dialog.js';

const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[char]));
const statusLabel = (status) => ({ published:'Terbit', draft:'Draft', archived:'Arsip' }[status] || status);
const typeLabel = (type) => type === 'final' ? 'Final Quiz' : 'Quiz per Materi';
const pathBase = '/admin/kuis';
const link = (href, label, cls='sq-quiz-admin-btn') => `<a class="${cls}" href="${href}" data-quiz-nav>${label}</a>`;
const mediaSrc = (value) => esc(resolveMaterialMediaUrl(value));
const notice = (message, tone='') => `<div class="sq-quiz-admin-notice ${tone ? `is-${tone}` : ''}" role="status">${esc(message)}</div>`;

function pageHead(title, description, actions='') {
  return `<div class="sq-quiz-admin-head"><div><p class="sq-admin-eyebrow">SCIQUEST7 · ASSESSMENT DESK</p><h1>${esc(title)}</h1><p>${esc(description)}</p></div><div class="sq-quiz-admin-head-actions">${actions}</div></div>`;
}
function quizActions(quiz) {
  return renderQuizCardActions(quiz.id);
}
function renderList(data, filters={}) {
  return `${pageHead('Manajemen Kuis','Kelola quiz per materi, Final Quiz, soal, publikasi, dan riwayat attempt.',`${link(`${pathBase}/tambah`,'Tambah Quiz','sq-quiz-admin-btn is-primary')} ${link(`${pathBase}/tambah?type=final`,'Tambah Final Quiz','sq-quiz-admin-btn')}`)}
    <section class="sq-quiz-admin-stats">${renderQuizStats(data.stats||{})}</section>
    <section class="sq-quiz-admin-card"><form class="sq-quiz-admin-filters" data-quiz-filter><label class="is-search">Cari quiz<input name="search" value="${esc(filters.search||'')}" placeholder="Nama quiz"></label><label>Jenis<select name="type"><option value="">Semua jenis</option><option value="material" ${filters.type==='material'?'selected':''}>Quiz per Materi</option><option value="final" ${filters.type==='final'?'selected':''}>Final Quiz</option></select></label><label>Materi<select name="chapterId"><option value="">Semua materi</option>${(data.chapters||[]).map(ch=>`<option value="${ch.id}" ${String(filters.chapterId)===String(ch.id)?'selected':''}>${esc(ch.title)}</option>`).join('')}</select></label><label>Status<select name="status"><option value="">Semua status</option>${['published','draft','archived'].map(s=>`<option value="${s}" ${filters.status===s?'selected':''}>${statusLabel(s)}</option>`).join('')}</select></label><label>Urutkan<select name="sort"><option value="updated" ${filters.sort==='updated'?'selected':''}>Terakhir diperbarui</option><option value="title" ${filters.sort==='title'?'selected':''}>Nama</option><option value="created" ${filters.sort==='created'?'selected':''}>Tanggal dibuat</option><option value="questions" ${filters.sort==='questions'?'selected':''}>Jumlah soal</option></select></label><label>Arah<select name="direction"><option value="desc" ${filters.direction!=='asc'?'selected':''}>Menurun</option><option value="asc" ${filters.direction==='asc'?'selected':''}>Menaik</option></select></label><button class="sq-quiz-admin-btn is-primary">Terapkan</button><button type="button" class="sq-quiz-admin-btn" data-filter-reset>Reset</button></form>
    ${data.quizzes?.length?`<div class="sq-quiz-admin-table-wrap"><table class="sq-quiz-admin-table"><thead><tr><th>ID / Quiz</th><th>Jenis & materi</th><th>Soal</th><th>Attempt</th><th>Status</th><th>Diubah</th><th>Aksi</th></tr></thead><tbody>${data.quizzes.map(q=>`<tr><td><strong>#${q.id} · ${esc(q.title)}</strong><small>${esc(q.description||'')}</small></td><td>${typeLabel(q.type)}<small>${esc(q.type==='final'?'Gabungan materi':q.chapterTitle||'Materi belum ada')}</small></td><td>${q.questionCount}</td><td>${q.attemptCount}</td><td><span class="sq-quiz-admin-badge is-${q.status}">${statusLabel(q.status)}</span></td><td>${esc(q.updatedAt?new Date(q.updatedAt).toLocaleDateString('id-ID'):'—')}</td><td>${quizActions(q)}</td></tr>`).join('')}</tbody></table></div>`:renderQuizEmpty(filters.search)}</section>${data.total>data.limit?`<div class="sq-quiz-admin-pagination"><button class="sq-quiz-admin-btn" data-quiz-page="${Math.max(1,data.page-1)}" ${data.page<=1?'disabled':''}>Sebelumnya</button><span>Halaman ${data.page} · ${data.total} quiz</span><button class="sq-quiz-admin-btn" data-quiz-page="${data.page+1}" ${data.page*data.limit>=data.total?'disabled':''}>Berikutnya</button></div>`:''}`;
}

function renderQuizForm(quiz=null, chapters=[], final=false) {
  return `${pageHead(quiz?'Edit Quiz':final?'Tambah Final Quiz':'Tambah Quiz',quiz?'Perbarui informasi dan aturan penilaian.':'Buat quiz sebagai draft; tambahkan soal sebelum menerbitkan.',link(pathBase,'Kembali'))}
    <section class="sq-quiz-admin-card"><form class="sq-quiz-admin-form" data-quiz-form data-id="${quiz?.id||''}"><label>Nama quiz<input name="title" required maxlength="150" value="${esc(quiz?.title||'')}"></label><label>Jenis quiz<select name="type" ${quiz?'disabled':''}><option value="material" ${!final&&quiz?.type!=='final'?'selected':''}>Quiz per Materi</option><option value="final" ${final||quiz?.type==='final'?'selected':''}>Final Quiz (12 soal)</option></select></label><label data-material-selector>Materi<select name="chapterId" ${final||quiz?.type==='final'?'disabled':''}><option value="">Pilih materi</option>${chapters.map(ch=>`<option value="${ch.id}" ${Number(quiz?.chapterId)===Number(ch.id)?'selected':''}>${esc(ch.title)}</option>`).join('')}</select><small>Final Quiz mengaitkan materi pada setiap soal.</small></label><label class="is-wide">Deskripsi<textarea name="description" rows="4" maxlength="10000">${esc(quiz?.description||'')}</textarea></label><label>Passing grade (%)<input type="number" min="0" max="100" step="1" name="passingScore" value="${Number(quiz?.passingScore??70)}"></label><label>XP reward<input type="number" min="0" max="10000" name="xpReward" value="${Number(quiz?.xpReward??50)}"><small>Mengikuti aturan XP existing: sekali per quiz yang lulus.</small></label><label>Durasi (detik, opsional)<input type="number" min="60" max="86400" name="durationSeconds" value="${esc(quiz?.durationSeconds??'')}"></label><label>Batas percobaan (opsional)<input type="number" min="1" max="100" name="maxAttempts" value="${esc(quiz?.maxAttempts??'')}"></label><div class="sq-quiz-admin-form-feedback" data-feedback aria-live="polite"></div><div class="sq-quiz-admin-form-actions"><button type="button" class="sq-quiz-admin-btn" data-quiz-nav href="${pathBase}">Batal</button><button class="sq-quiz-admin-btn is-primary">${quiz?'Simpan pengaturan':'Buat sebagai draft'}</button></div></form></section>`;
}

function renderQuestionForm(quiz, question=null) {
  const q=question||{}; const opts=q.questionType==='true_false'?[['true','Benar'],['false','Salah']]:(Array.isArray(q.options)?q.options.map(option=>typeof option==='object'?[String(option.value??option.label??''),String(option.label??option.text??option.value??'')]:[String(option),String(option)]):[]);
  const optionRows=Array.from({length:4},(_,i)=>{const [value,label]=opts[i]||['',''];return `<div class="sq-quiz-admin-option-row"><label>Opsi ${String.fromCharCode(65+i)}<input data-option-value="${i}" value="${esc(value)}" placeholder="Nilai (A, B...)" ${i<2?'required':''}></label><label>Teks opsi<input data-option-label="${i}" value="${esc(label)}" placeholder="Teks jawaban" ${i<2?'required':''}></label><label class="sq-quiz-correct-choice"><input type="radio" name="correctAnswer" value="${esc(value)}" ${q.correctAnswer===value?'checked':''}> Kunci</label></div>`;});
  const correct=q.correctAnswer||'';
  return `<form class="sq-quiz-admin-question-form" data-question-form data-question-id="${q.id||''}"><h3>${q.id?'Edit pertanyaan':'Tambah pertanyaan'}</h3><label>Jenis soal<select name="questionType"><option value="single_select" ${q.questionType!=='true_false'?'selected':''}>Pilihan ganda</option><option value="true_false" ${q.questionType==='true_false'?'selected':''}>Benar / Salah</option></select></label>${quiz.type==='final'?`<label>Materi<select name="materialId" required><option value="">Pilih materi</option>${(quiz.chapters||[]).map(ch=>`<option value="${ch.id}" ${Number(q.materialId)===Number(ch.id)?'selected':''}>${esc(ch.title)}</option>`).join('')}</select></label>`:''}<label class="is-wide">Pertanyaan<textarea name="prompt" required rows="4">${esc(q.prompt||'')}</textarea></label><div class="sq-quiz-admin-options" data-options-wrap ${q.questionType==='true_false'?'hidden':''}>${optionRows.join('')}</div><label>Kunci jawaban<select name="correctAnswer" data-correct-select required>${opts.map(([value,label])=>`<option value="${esc(value)}" ${correct===value?'selected':''}>${esc(value)} · ${esc(label)}</option>`)}</select></label><label>Bobot nilai<input type="number" name="points" min="0.01" max="1000" step="0.01" value="${Number(q.points??1)}" required></label><label class="is-wide">Pembahasan<textarea name="explanation" rows="3">${esc(q.explanation||'')}</textarea></label><label>Gambar soal (opsional)<input name="imageUrl" value="${esc(q.imageUrl||'')}" placeholder="/media/materials/..." data-image-url></label><label>Unggah / ganti gambar<input type="file" accept="image/png,image/jpeg,image/webp" data-question-image><small>File gambar tersedia melalui library media SciQuest.</small></label><label class="is-wide">Caption gambar<input name="imageCaption" maxlength="255" value="${esc(q.imageCaption||'')}"></label><div class="sq-quiz-admin-image-preview" data-image-preview>${q.imageUrl?`<img src="${mediaSrc(q.imageUrl)}" alt="${esc(q.imageCaption||'Preview gambar soal')}">`:''}</div><div class="sq-quiz-admin-form-feedback" data-feedback aria-live="polite"></div><div class="sq-quiz-admin-form-actions"><button type="button" class="sq-quiz-admin-btn" data-question-cancel>Batal</button><button class="sq-quiz-admin-btn is-primary">Simpan pertanyaan</button></div></form>`;
}

function renderQuestionList(quiz) {
  return `${pageHead('Kelola Soal',`${quiz.title} · ${quiz.questionCount} soal`,`${link(`${pathBase}/${quiz.id}`,'Detail')} ${link(`${pathBase}/${quiz.id}/preview`,'Preview siswa')}`)}
    ${quiz.type==='final'?`<section class="sq-quiz-admin-coverage"><strong>Final Quiz: ${quiz.questionCount} / 12 soal</strong><div>${(quiz.chapters||[]).map(ch=>{const count=quiz.questions.filter(q=>Number(q.materialId)===Number(ch.id)).length;return `<span>${esc(ch.title)} <b>${count}</b></span>`;}).join('')}</div><small>Ketiga materi wajib terwakili sebelum publikasi.</small></section>`:''}
    <div class="sq-quiz-admin-editor-layout"><section class="sq-quiz-admin-card"><div class="sq-quiz-admin-section-head"><h2>Urutan pertanyaan</h2><span>Perubahan soal memindahkan quiz terbit kembali ke draft dan menyimpan versi lama.</span></div>${quiz.questions.length?quiz.questions.map((q,i)=>`<article class="sq-quiz-admin-question-card"><div class="sq-quiz-admin-question-number">${questionNumber(i)}</div><div class="sq-quiz-admin-question-body"><small>${q.questionType==='true_false'?'Benar / Salah':'Pilihan ganda'} · ${Number(q.points)} poin${quiz.type==='final'?` · ${esc(q.materialTitle||'Materi')}`:''}</small><h3>${esc(q.prompt)}</h3><p>${q.options.map(o=>typeof o==='object'?esc(o.label??o.text??o.value):esc(o)).join(' · ')}</p></div><div class="sq-quiz-admin-question-actions"><button type="button" data-q-edit="${q.id}">Edit</button><button type="button" data-q-move="${i}" data-dir="-1" ${i===0?'disabled':''}>↑</button><button type="button" data-q-move="${i}" data-dir="1" ${i===quiz.questions.length-1?'disabled':''}>↓</button><button type="button" class="is-danger" data-q-delete="${q.id}">Hapus</button></div></article>`).join(''):`<div class="sq-quiz-admin-empty"><strong>Belum ada pertanyaan.</strong><p>Tambahkan pertanyaan pertama di bawah.</p></div>`}</section><aside class="sq-quiz-admin-card" data-question-editor>${renderQuestionForm(quiz)}</aside></div>`;
}

function renderPreview(data) {
  const quiz=data.quiz; return `${pageHead('Preview Quiz',`${quiz.title} · ${previewModeLabel()}`,`${link(`${pathBase}/${quiz.id}/soal`,'Kembali ke editor')}`)}<section class="sq-quiz-admin-preview"><header><span>${typeLabel(quiz.type)}</span><h2>${esc(quiz.title)}</h2><p>${esc(quiz.description)}</p><small>${quiz.questions.length} soal · Preview aman untuk admin</small></header>${data.questions.map((q,i)=>`<article><small>PERTANYAAN ${questionNumber(i)} · ${Number(q.points)} poin</small><h3>${esc(q.prompt)}</h3>${q.imageUrl?`<figure><img src="${mediaSrc(q.imageUrl)}" alt="${esc(q.imageCaption)}"><figcaption>${esc(q.imageCaption)}</figcaption></figure>`:''}<ol type="A">${q.options.map(option=>`<li>${esc(typeof option==='object'?option.label??option.text??option.value:option)}</li>`).join('')}</ol><details><summary>Kunci dan pembahasan (admin)</summary><p><strong>Kunci:</strong> ${esc(q.correctAnswer)}</p><p>${esc(q.explanation||'Belum ada pembahasan.')}</p></details></article>`).join('')}</section>`;
}

function renderAttempts(data, query={}) {
  return `${pageHead('Hasil & Riwayat',data.quiz.title,link(`${pathBase}/${data.quiz.id}`,'Kembali ke quiz'))}<section class="sq-quiz-admin-card"><form class="sq-quiz-admin-filters" data-attempt-filter><label class="is-search">Cari siswa<input name="search" value="${esc(query.search||'')}" placeholder="Nama atau email"></label><label>Dari<input type="date" name="from" value="${esc(query.from||'')}"></label><label>Sampai<input type="date" name="to" value="${esc(query.to||'')}"></label><label>Skor minimal<input type="number" min="0" max="100" name="scoreMin" value="${esc(query.scoreMin||'')}"></label><button class="sq-quiz-admin-btn is-primary">Filter</button></form>${data.attempts.length?`<div class="sq-quiz-admin-table-wrap"><table class="sq-quiz-admin-table"><thead><tr><th>Siswa</th><th>Percobaan</th><th>Skor</th><th>Status</th><th>Tanggal</th><th>Durasi</th><th></th></tr></thead><tbody>${data.attempts.map(a=>`<tr><td><strong>${esc(a.studentName)}</strong><small>${esc(a.email)}</small></td><td>${a.attemptNumber} <small>v${a.quizVersion}</small></td><td>${a.score}%</td><td><span class="sq-quiz-admin-badge ${a.passed?'is-published':'is-draft'}">${a.passed?'Lulus':'Belum lulus'}</span></td><td>${formatAttemptDate(a.attemptedAt)}</td><td>${a.durationSeconds==null?'—':`${Math.floor(a.durationSeconds/60)}:${String(a.durationSeconds%60).padStart(2,'0')}`}</td><td>${link(`${pathBase}/${data.quiz.id}/hasil/${a.id}`,'Detail')}</td></tr>`).join('')}</tbody></table></div><div class="sq-quiz-admin-pagination"><button class="sq-quiz-admin-btn" data-page="${Math.max(1,data.page-1)}" ${data.page<=1?'disabled':''}>Sebelumnya</button><span>Halaman ${data.page} · ${data.total} attempt</span><button class="sq-quiz-admin-btn" data-page="${data.page+1}" ${data.page*data.limit>=data.total?'disabled':''}>Berikutnya</button></div>`:`<div class="sq-quiz-admin-empty"><strong>Belum ada riwayat attempt.</strong><p>Hasil siswa akan muncul di sini setelah mereka menyelesaikan quiz.</p></div>`}</section>`;
}

function renderAttemptDetail(data) {
  const a=data.attempt; return `${pageHead('Detail Attempt',`${a.student.name} · ${a.student.email}`,link(`${pathBase}/${a.quizId}/hasil`,'Kembali ke hasil'))}<section class="sq-quiz-admin-stats"><article><small>Skor</small><strong>${a.score}%</strong></article><article><small>Status</small><strong>${a.passed?'Lulus':'Belum lulus'}</strong></article><article><small>Percobaan</small><strong>${a.attemptNumber}</strong></article><article><small>Versi quiz</small><strong>${a.quizVersion}</strong></article><article><small>Durasi</small><strong>${a.durationSeconds==null?'Tidak tercatat':`${Math.floor(a.durationSeconds/60)}:${String(a.durationSeconds%60).padStart(2,'0')}`}</strong></article></section><section class="sq-quiz-admin-card"><p>Dikerjakan ${formatAttemptDate(a.attemptedAt)}. Jawaban diperiksa terhadap snapshot quiz versi ${a.quizVersion}.</p>${a.questions.map((q,i)=>`<article class="sq-quiz-admin-review ${q.isCorrect?'is-correct':q.isCorrect===false?'is-wrong':''}"><small>SOAL ${i+1} · ${Number(q.points)} poin · ${esc(q.materialTitle||'')}</small><h3>${esc(q.prompt)}</h3><p>Jawaban siswa: <strong>${esc(q.studentAnswer??'Tidak dijawab')}</strong></p><p>Kunci: <strong>${esc(q.correctAnswer)}</strong> · ${q.isCorrect?'Benar':q.isCorrect===false?'Salah':'Tidak dijawab'}</p><p>${esc(q.explanation||'Tidak ada pembahasan.')}</p></article>`).join('')}</section>`;
}

function renderDetail(data) {
  const q=data.quiz; const settingsSummary=quizSettingsSummary(q).map(item=>`${item.label}: ${item.value}`).join(' · '); const action=q.status==='published'?`<button class="sq-quiz-admin-btn" data-status="draft">Unpublish</button>`:`<button class="sq-quiz-admin-btn is-primary" data-status="published">Publish</button>`;
  return `${pageHead(q.title,`${typeLabel(q.type)} · ${q.type==='final'?'Gabungan materi':q.chapterTitle||'Materi'}`,`${link(`${pathBase}/${q.id}/edit`,'Edit')} ${link(`${pathBase}/${q.id}/soal`,'Kelola soal','sq-quiz-admin-btn is-primary')} ${link(`${pathBase}/${q.id}/preview`,'Preview')} ${link(`${pathBase}/${q.id}/hasil`,'Hasil')}`)}<section class="sq-quiz-admin-card"><div class="sq-quiz-admin-detail-grid"><p>${esc(q.description||'Belum ada deskripsi.')}</p><p class="sq-quiz-admin-small">${esc(settingsSummary)}</p><dl><div><dt>Status</dt><dd><span class="sq-quiz-admin-badge is-${q.status}">${statusLabel(q.status)}</span></dd></div><div><dt>Soal</dt><dd>${q.questionCount}${q.type==='final'?' / 12':''}</dd></div><div><dt>Passing grade</dt><dd>${q.passingScore}%</dd></div><div><dt>XP</dt><dd>${q.xpReward} XP (maksimal sekali per quiz)</dd></div><div><dt>Durasi</dt><dd>${q.durationSeconds?`${Math.ceil(q.durationSeconds/60)} menit`:'Tanpa batas'}</dd></div><div><dt>Batas attempt</dt><dd>${q.maxAttempts||'Tanpa batas'}</dd></div><div><dt>Versi aktif</dt><dd>${q.version}</dd></div><div><dt>Attempt</dt><dd>${q.attemptCount}</dd></div></dl><div class="sq-quiz-admin-form-actions">${action}<button class="sq-quiz-admin-btn is-danger" data-archive>Arsipkan</button></div><p class="sq-quiz-admin-small">${q.attemptCount?'Quiz ini memiliki riwayat; judul dan deskripsi terkunci. Setiap perubahan soal membuat versi baru, attempt lama tetap memakai snapshot versinya.':'Belum ada attempt pada quiz ini.'}</p></div></section>`;
}

export async function mountAdminQuizPage({ root, route, navigate }) {
  if (!root) return () => {};
  let disposed=false;
  let filters={};
  let quizData=null;
  let resultQuery={page:1,limit:20};
  let editingQuestion=null;
  const routeId=Number(route.params?.id);
  const feedback=(node,message,bad=false)=>{const target=node?.querySelector('[data-feedback]');if(target){target.textContent=message;target.className=`sq-quiz-admin-form-feedback ${bad?'is-error':'is-success'}`;}};
  const load=async()=>{
    try{
      root.innerHTML='<div class="sq-quiz-admin-loading" role="status">Memuat data quiz dari database…</div>';
      if(route.id==='admin-quizzes'){
        const data=await listAdminQuizzes(filters);
        if(disposed)return;
        root.innerHTML=renderList(data,filters);
      }else if(route.id==='admin-quiz-create'){
        const data=await listAdminQuizzes({limit:1}); if(disposed)return;
        const final=new URLSearchParams(location.search).get('type')==='final'; root.innerHTML=renderQuizForm(null,data.chapters||[],final);
      }else if(route.id==='admin-quiz-edit'||route.id==='admin-quiz-settings'){
        const data=await getAdminQuiz(routeId);if(disposed)return;quizData=data;root.innerHTML=renderQuizForm(data.quiz,data.chapters||[]);
      }else if(route.id==='admin-quiz-questions'){
        const data=await getAdminQuiz(routeId);if(disposed)return;quizData={...data.quiz,questions:data.questions,chapters:data.chapters};root.innerHTML=renderQuestionList(quizData);
      }else if(route.id==='admin-quiz-preview'){
        const data=await getAdminQuizPreview(routeId);if(disposed)return;root.innerHTML=renderPreview(data);
      }else if(route.id==='admin-quiz-results'){
        const data=await listAdminQuizAttempts(routeId,resultQuery);if(disposed)return;root.innerHTML=renderAttempts(data,resultQuery);
      }else if(route.id==='admin-quiz-attempt'){
        const data=await getAdminQuizAttempt(routeId,route.params.attemptId);if(disposed)return;root.innerHTML=renderAttemptDetail(data);
      }else{
        const data=await getAdminQuiz(routeId);if(disposed)return;root.innerHTML=renderDetail({quiz:data.quiz});
      }
    }catch(error){if(!disposed)root.innerHTML=`<div class="sq-quiz-admin-error" role="alert"><strong>Data quiz tidak dapat dimuat.</strong><p>${esc(error.message||'Kesalahan server.')}</p><button type="button" class="sq-quiz-admin-btn" data-retry>Coba lagi</button></div>`;}
  };
  const onClick=async(event)=>{
    const nav=event.target.closest('[data-quiz-nav]');if(nav){event.preventDefault();navigate(nav.getAttribute('href'));return;}
    if(event.target.closest('[data-retry]')){load();return;}
    if(event.target.closest('[data-filter-reset]')){filters={};load();return;}
    const quizPage=event.target.closest('[data-quiz-page]');if(quizPage){filters.page=Number(quizPage.dataset.quizPage);load();return;}
    if(event.target.closest('[data-question-cancel]')){editingQuestion=null;load();return;}
    if(event.target.closest('[data-q-edit]')){editingQuestion=quizData.questions.find(q=>q.id===Number(event.target.closest('[data-q-edit]').dataset.qEdit));const aside=root.querySelector('[data-question-editor]');if(aside)aside.innerHTML=renderQuestionForm(quizData,editingQuestion);return;}
    const move=event.target.closest('[data-q-move]');if(move){const ids=quizData.questions.map(q=>q.id);const index=Number(move.dataset.qMove);const next=index+Number(move.dataset.dir);[ids[index],ids[next]]=[ids[next],ids[index]];await reorderAdminQuestions(routeId,ids);load();return;}
    const del=event.target.closest('[data-q-delete]');if(del&&confirmQuizAction('Hapus soal dari versi aktif? Snapshot dan histori attempt tetap tersimpan.')){await deleteAdminQuestion(routeId,del.dataset.qDelete);load();return;}
    const status=event.target.closest('[data-status]');if(status){const value=status.dataset.status;if(value==='published'&&!confirmQuizAction('Terbitkan quiz ini untuk siswa?'))return;try{await setAdminQuizStatus(routeId,value);load();}catch(e){root.insertAdjacentHTML('afterbegin',notice(e.message,'error'));}return;}
    if(event.target.closest('[data-archive]')&&confirmQuizAction('Arsipkan quiz? Siswa tidak dapat memulai attempt baru; histori lama tetap tersimpan.')){await import('../../services/admin-quiz-service.js').then(m=>m.archiveAdminQuiz(routeId));navigate(pathBase);}
    const page=event.target.closest('[data-page]');if(page){resultQuery.page=Number(page.dataset.page);load();}
  };
  const onSubmit=async(event)=>{
    const filter=event.target.closest('[data-quiz-filter]');if(filter){event.preventDefault();filters={...Object.fromEntries(new FormData(filter)),page:1};load();return;}
    const attemptFilter=event.target.closest('[data-attempt-filter]');if(attemptFilter){event.preventDefault();resultQuery={...resultQuery,...Object.fromEntries(new FormData(attemptFilter)),page:1};load();return;}
    const form=event.target.closest('[data-quiz-form]');if(form){event.preventDefault();const data=serializeQuizForm(form);const feedbackNode=form;try{if(form.dataset.id){await updateAdminQuiz(form.dataset.id,data);feedback(feedbackNode,'Pengaturan tersimpan.');}else{const result=await createAdminQuiz(data);navigate(`${pathBase}/${result.id}/soal`);}}catch(error){feedback(feedbackNode,error.message,true);}return;}
    const qform=event.target.closest('[data-question-form]');if(qform){event.preventDefault();const fd=new FormData(qform);const serialized=serializeQuestionForm(qform);const type=fd.get('questionType');const opts=readAnswerOptions(qform,type);const data={questionType:type,prompt:fd.get('prompt'),options:opts,correctAnswer:serialized.correctAnswer,explanation:fd.get('explanation'),points:fd.get('points'),imageUrl:fd.get('imageUrl'),imageCaption:fd.get('imageCaption'),materialId:fd.get('materialId')};try{if(qform.dataset.questionId)await updateAdminQuestion(routeId,qform.dataset.questionId,data);else await addAdminQuestion(routeId,data);editingQuestion=null;load();}catch(error){feedback(qform,error.message,true);}}
  };
  const onChange=async(event)=>{
    if(event.target.matches('[data-question-image]')){const file=event.target.files?.[0];if(!file)return;const form=event.target.closest('form');try{const result=await uploadAdminMedia(file);const path=result.media?.url||result.data?.media?.url||'';const url=form.querySelector('[data-image-url]');if(url)url.value=path;const preview=form.querySelector('[data-image-preview]');if(preview)preview.innerHTML=`<img src="${mediaSrc(path)}" alt="Preview gambar soal">`;}catch(error){feedback(form,error.message,true);}return;}
    if(event.target.matches('[name="questionType"]')){const opts=event.target.closest('form')?.querySelector('[data-options-wrap]');const correct=event.target.closest('form')?.querySelector('[data-correct-select]');if(event.target.value==='true_false'){opts.hidden=true;correct.innerHTML='<option value="true">Benar</option><option value="false">Salah</option>';}else{opts.hidden=false;}}
  };
  root.addEventListener('click',onClick);root.addEventListener('submit',onSubmit);root.addEventListener('change',onChange);await load();
  return ()=>{disposed=true;root.removeEventListener('click',onClick);root.removeEventListener('submit',onSubmit);root.removeEventListener('change',onChange);};
}
