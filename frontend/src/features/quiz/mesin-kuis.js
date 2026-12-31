import { kuisService } from '../../services/kuis-service.js';

/* =========================================================
   SCIQUEST 7
   QUIZ ENGINE (API-DRIVEN)
   File: frontend/src/features/quiz/mesin-kuis.js

   Features:
   1. Fetch quiz metadata & questions from backend via kuisService
   2. Single-select and multi-select temporary answer management
   3. Forward, backward, and direct question navigation without losing answers
   4. Completion validation before submission
   5. Single-flight backend submission guard (anti double-submit)
   6. Backend-authoritative score, pass status, and XP result handling
========================================================= */


/* =========================================================
   1. VISUAL THEME METADATA (NON-QUESTION / NON-ANSWER)
========================================================= */

/**
 * Metadata presentasi UI per bab/dunia belajar.
 * Tidak menyimpan soal maupun kunci jawaban.
 */
const CHAPTER_QUIZ_THEMES = Object.freeze({
  1: {
    materialId: 'zat-dan-perubahannya',
    materialName: 'Zat dan Perubahannya',
    theme: 'zat',
    icon: '❄',
    plateCode: 'PLATE 01',
    badgeLabel: 'MATERIAL WORLD 01',
    accentTone: 'frost-sage'
  },
  2: {
    materialId: 'klasifikasi-makhluk-hidup',
    materialName: 'Klasifikasi Makhluk Hidup',
    theme: 'klasifikasi',
    icon: '🌿',
    plateCode: 'PLATE 02',
    badgeLabel: 'NATURE ARCHIVE 02',
    accentTone: 'botanical-olive'
  },
  3: {
    materialId: 'ekologi-dan-keanekaragaman-hayati',
    materialName: 'Ekologi dan Keanekaragaman Hayati',
    theme: 'ekologi',
    icon: '🌳',
    plateCode: 'PLATE 03',
    badgeLabel: 'ECOLOGY WORLD 03',
    accentTone: 'forest-moss'
  }
});

function getThemeMetadata(quiz = {}, fallbackIndex = 0) {
  const chapterId = Number(quiz.chapterId ?? quiz.chapter_id ?? 0);
  const byChapter = CHAPTER_QUIZ_THEMES[chapterId];

  if (byChapter) {
    return {
      ...byChapter,
      materialName: quiz.chapterTitle || byChapter.materialName
    };
  }

  const normalizedSlug = String(
    quiz.chapterSlug ?? quiz.materialId ?? quiz.title ?? ''
  ).toLowerCase();

  if (normalizedSlug.includes('zat')) {
    return {
      ...CHAPTER_QUIZ_THEMES[1],
      materialName: quiz.chapterTitle || CHAPTER_QUIZ_THEMES[1].materialName
    };
  }

  if (normalizedSlug.includes('klasifikasi')) {
    return {
      ...CHAPTER_QUIZ_THEMES[2],
      materialName: quiz.chapterTitle || CHAPTER_QUIZ_THEMES[2].materialName
    };
  }

  if (normalizedSlug.includes('ekologi')) {
    return {
      ...CHAPTER_QUIZ_THEMES[3],
      materialName: quiz.chapterTitle || CHAPTER_QUIZ_THEMES[3].materialName
    };
  }

  const plateNumber = String(fallbackIndex + 1).padStart(2, '0');

  return {
    materialId: chapterId > 0 ? `chapter-${chapterId}` : 'general',
    materialName: quiz.chapterTitle || quiz.title || 'Materi IPA Kelas VII',
    theme: 'general',
    icon: '🔬',
    plateCode: `PLATE ${plateNumber}`,
    badgeLabel: `SCIENCE MODULE ${plateNumber}`,
    accentTone: 'frost-sage'
  };
}

function enrichQuizMetadata(quiz, index = 0) {
  const visual = getThemeMetadata(quiz, index);
  const questions = Array.isArray(quiz.questions)
    ? quiz.questions
    : null;

  return {
    ...quiz,
    materialId: quiz.materialId || visual.materialId,
    materialName: quiz.type === 'final' ? 'Final Quiz · seluruh materi' : (quiz.materialName || quiz.chapterTitle || visual.materialName),
    chapterTitle: quiz.chapterTitle || quiz.chapter_title || null,
    chapterDescription: quiz.chapterDescription || quiz.chapter_description || null,
    description: quiz.description || quiz.chapterDescription || '',
    theme: quiz.theme || visual.theme,
    icon: quiz.icon || visual.icon,
    plateCode: quiz.plateCode || visual.plateCode,
    badgeLabel: quiz.type === 'final' ? 'FINAL ASSESSMENT · 12 SOAL' : (quiz.badgeLabel || visual.badgeLabel),
    accentTone: quiz.accentTone || visual.accentTone,
    difficulty: quiz.difficulty ?? null,
    duration: quiz.duration == null ? null : Number(quiz.duration),
    durationSeconds: quiz.durationSeconds == null ? null : Number(quiz.durationSeconds),
    maxAttempts: quiz.maxAttempts == null ? null : Number(quiz.maxAttempts),
    type: quiz.type || 'material',
    questionCount: questions
      ? questions.length
      : (quiz.questionCount == null ? null : Number(quiz.questionCount))
  };
}


/* =========================================================
   2. BACKEND QUIZ DATA HELPERS (VIA KUIS SERVICE)
========================================================= */

export async function fetchAllQuizzes(
  options = {},
  service = kuisService
) {
  const quizzes = await service.getAllQuizzes(options);

  return quizzes.map((quiz, index) =>
    enrichQuizMetadata(quiz, index)
  );
}

export async function fetchQuizById(
  quizId,
  service = kuisService
) {
  const quiz = await service.getQuizById(quizId);

  return enrichQuizMetadata(quiz);
}

export async function fetchQuizQuestions(
  quizId,
  service = kuisService
) {
  const questions = await service.getQuizQuestions(quizId);
  const total = questions.length;

  return questions.map((question, index) =>
    normalizeEngineQuestion(question, index, total)
  );
}

export async function fetchQuizWithQuestions(
  quizId,
  service = kuisService
) {
  const rawQuiz = await service.getQuizWithQuestions(quizId);
  const enrichedQuiz = enrichQuizMetadata(rawQuiz);
  const rawQuestions = Array.isArray(rawQuiz.questions)
    ? rawQuiz.questions
    : [];

  const total = rawQuestions.length;
  const questions = rawQuestions.map((question, index) =>
    normalizeEngineQuestion(question, index, total)
  );

  return {
    ...enrichedQuiz,
    questionCount: questions.length,
    questions
  };
}

// Alias kompatibilitas dengan nama fungsi sebelumnya (kini berbasis API backend)
export const getAllQuizzes = fetchAllQuizzes;
export const getQuizById = fetchQuizById;
export const getQuestionsByQuizId = fetchQuizQuestions;

export async function getQuizCatalogSummary(
  options = {},
  service = kuisService
) {
  const quizzes = await fetchAllQuizzes(options, service);

  return quizzes.map((quiz, index) => ({
    id: quiz.id,
    chapterId: quiz.chapterId,
    title: quiz.title,
    materialName: quiz.materialName,
    plateCode: quiz.plateCode || `PLATE ${String(index + 1).padStart(2, '0')}`,
    badgeLabel: quiz.badgeLabel || quiz.materialName,
    theme: quiz.theme || 'general',
    questionCount: Number(quiz.questionCount ?? 0),
    passingScore: Number(quiz.passingScore ?? 70),
    xpReward: Number(quiz.xpReward ?? 50),
    difficulty: quiz.difficulty ?? null,
    duration: quiz.duration == null ? null : Number(quiz.duration)
  }));
}


/* =========================================================
   3. QUESTION & OPTION NORMALIZATION
========================================================= */

function normalizeQuestionType(rawType) {
  const normalized = String(rawType ?? '')
    .trim()
    .toLowerCase();

  if (
    normalized === 'multi_select' ||
    normalized === 'multiselect' ||
    normalized === 'multiple' ||
    normalized === 'multiple_choice_multiple'
  ) {
    return 'multi_select';
  }

  return 'single_select';
}

function normalizeQuestionOptions(rawOptions) {
  if (Array.isArray(rawOptions)) {
    return rawOptions
      .map((option, index) => {
        const fallbackLetter = String.fromCharCode(65 + index);

        if (typeof option === 'string' || typeof option === 'number') {
          const text = String(option).trim();
          return {
            value: fallbackLetter,
            label: text
          };
        }

        if (option && typeof option === 'object') {
          const value = String(
            option.value ??
            option.key ??
            option.id ??
            option.code ??
            fallbackLetter
          ).trim();

          const label = String(
            option.label ??
            option.text ??
            option.title ??
            option.content ??
            value
          ).trim();

          return {
            value,
            label
          };
        }

        return null;
      })
      .filter((option) => option && option.value !== '');
  }

  if (rawOptions && typeof rawOptions === 'object') {
    return Object.entries(rawOptions)
      .map(([key, val]) => {
        const value = String(key).trim();
        const label =
          val && typeof val === 'object'
            ? String(val.label ?? val.text ?? val.value ?? value).trim()
            : String(val ?? value).trim();

        return {
          value,
          label
        };
      })
      .filter((option) => option.value !== '');
  }

  return [];
}

/**
 * Menyusun objek soal yang aman untuk UI.
 * Tidak menyertakan kunci jawaban (correct_answer / correctValues).
 */
function normalizeEngineQuestion(question, index, total) {
  const options = normalizeQuestionOptions(question?.options);
  const type = normalizeQuestionType(
    question?.questionType ?? question?.type
  );

  return {
    id: Number(question.id),
    quizId: question.quizId != null ? Number(question.quizId) : null,
    type,
    question: String(question.question ?? ''),
    description: question.description ? String(question.description) : '',
    options,
    hint: question.hint ? String(question.hint) : '',
    imageUrl: question.imageUrl ? String(question.imageUrl) : '',
    imageCaption: question.imageCaption ? String(question.imageCaption) : '',
    points: question.points == null ? null : Number(question.points),
    reference: question.reference ? String(question.reference) : '',
    questionOrder: Number(question.questionOrder ?? index + 1),
    questionNumber: index + 1,
    totalQuestions: total
  };
}

function normalizeSelectedValues(answer) {
  if (Array.isArray(answer)) {
    return answer
      .map((value) => String(value ?? '').trim())
      .filter((value) => value !== '');
  }

  if (typeof answer === 'string' || typeof answer === 'number') {
    const normalized = String(answer).trim();
    return normalized === '' ? [] : [normalized];
  }

  return [];
}


/* =========================================================
   4. PRESENTATION & FORMAT HELPERS
========================================================= */

function formatDurationLabel(durationMs) {
  const totalSeconds = Math.max(0, Math.floor(Number(durationMs || 0) / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes <= 0) {
    return `${seconds} detik`;
  }

  return `${minutes} menit ${String(seconds).padStart(2, '0')} detik`;
}

function getQuizGrade(score, passed, passingScore = 70) {
  const numericScore = Number(score ?? 0);

  if (numericScore >= 90) {
    return {
      label: 'Sangat Baik',
      message:
        'Luar biasa! Kamu sudah memahami sebagian besar konsep materi ini.',
      level: 'excellent'
    };
  }

  if (numericScore >= 80) {
    return {
      label: 'Baik',
      message:
        'Bagus! Pemahamanmu sudah kuat. Terus pertahankan hasil belajarmu.',
      level: 'good'
    };
  }

  if (passed || numericScore >= passingScore) {
    return {
      label: 'Lulus',
      message:
        'Selamat! Kamu telah melampaui batas nilai kelulusan kuis ini.',
      level: 'fair'
    };
  }

  return {
    label: 'Perlu Belajar Lagi',
    message:
      'Jangan menyerah! Pelajari kembali materi terkait, lalu coba kerjakan ulang.',
    level: 'practice'
  };
}

function validateBackendSubmissionResult(result) {
  if (!result || typeof result !== 'object' || Array.isArray(result)) {
    throw new Error(
      'Server mengembalikan format hasil penilaian kuis yang tidak valid.'
    );
  }

  const score = Number(result.score);

  if (!Number.isFinite(score) || score < 0) {
    throw new Error(
      'Data skor penilaian dari server tidak valid.'
    );
  }

  if (typeof result.passed !== 'boolean') {
    throw new Error(
      'Status kelulusan kuis dari server tidak valid.'
    );
  }

  return result;
}


/* =========================================================
   5. QUIZ ENGINE
========================================================= */

export function createQuizEngine({
  service = kuisService,
  shuffleQuestions = false,
  requireAllAnswered = true,
  onStateChange = null
} = {}) {

  /* -------------------------------------------------------
     SESSION STATE
  ------------------------------------------------------- */

  let activeQuiz = null;

  let activeQuestions = [];

  let currentIndex = 0;

  // Menyimpan jawaban sementara berdasarkan questionId:
  // Map<number, string | string[]>
  const draftAnswers = new Map();

  let startedAt = null;

  let completedAt = null;

  // 'idle' | 'loading' | 'in_progress' | 'submitting' | 'completed' | 'error'
  let status = 'idle';

  let lastError = null;

  let backendResult = null;

  // Kunci promise untuk mencegah request ganda saat load / submit
  let activeLoadPromise = null;
  let activeSubmitPromise = null;


  /* -------------------------------------------------------
     INTERNAL HELPERS
  ------------------------------------------------------- */

  function emitStateChange() {
    if (typeof onStateChange === 'function') {
      try {
        onStateChange(getState());
      } catch {
        // Jangan biarkan error listener merusak state engine
      }
    }
  }

  function getInternalCurrentQuestion() {
    if (
      !activeQuestions.length ||
      currentIndex < 0 ||
      currentIndex >= activeQuestions.length
    ) {
      return null;
    }

    return activeQuestions[currentIndex];
  }

  function resolveQuestionById(questionId) {
    if (questionId === undefined || questionId === null) {
      return getInternalCurrentQuestion();
    }

    const numericId = Number(questionId);
    return activeQuestions.find((q) => q.id === numericId) || null;
  }

  function isQuestionAnswered(questionId) {
    const value = draftAnswers.get(Number(questionId));

    if (Array.isArray(value)) {
      return value.length > 0;
    }

    return typeof value === 'string' && value.trim() !== '';
  }

  function getAnsweredCount() {
    return activeQuestions.filter((q) => isQuestionAnswered(q.id)).length;
  }

  function cloneDraftAnswer(value) {
    if (Array.isArray(value)) {
      return [...value];
    }

    return value ?? null;
  }


  /* -------------------------------------------------------
     PUBLIC GETTERS
  ------------------------------------------------------- */

  function getActiveQuiz() {
    if (!activeQuiz) {
      return null;
    }

    return {
      id: activeQuiz.id,
      chapterId: activeQuiz.chapterId,
      title: activeQuiz.title,
      materialId: activeQuiz.materialId,
      materialName: activeQuiz.materialName,
      description: activeQuiz.description,
      plateCode: activeQuiz.plateCode || '',
      badgeLabel: activeQuiz.badgeLabel || '',
      theme: activeQuiz.theme || 'general',
      icon: activeQuiz.icon || '🔬',
      accentTone: activeQuiz.accentTone || 'frost-sage',
      difficulty: activeQuiz.difficulty ?? null,
      duration: activeQuiz.duration == null ? null : Number(activeQuiz.duration),
      durationSeconds: activeQuiz.durationSeconds == null ? null : Number(activeQuiz.durationSeconds),
      maxAttempts: activeQuiz.maxAttempts == null ? null : Number(activeQuiz.maxAttempts),
      type: activeQuiz.type || 'material',
      passingScore: Number(activeQuiz.passingScore ?? 70),
      xpReward: Number(activeQuiz.xpReward ?? 50),
      questionCount: activeQuestions.length
    };
  }

  function getCurrentQuestion() {
    const question = getInternalCurrentQuestion();

    if (!question) {
      return null;
    }

    const selected = draftAnswers.get(question.id);
    const selectedValues = normalizeSelectedValues(selected);

    return {
      ...question,
      options: question.options.map((option) => ({
        ...option,
        selected: selectedValues.includes(option.value)
      })),
      questionNumber: currentIndex + 1,
      totalQuestions: activeQuestions.length,
      selectedAnswer: cloneDraftAnswer(selected),
      selectedValues,
      isAnswered: isQuestionAnswered(question.id)
    };
  }

  function getSelectedAnswer(questionId = null) {
    const question = resolveQuestionById(questionId);
    if (!question) {
      return null;
    }

    return cloneDraftAnswer(draftAnswers.get(question.id));
  }

  function getDraftAnswers() {
    return activeQuestions
      .filter((question) => isQuestionAnswered(question.id))
      .map((question) => ({
        questionId: question.id,
        answer: cloneDraftAnswer(draftAnswers.get(question.id))
      }));
  }

  function getQuestionListStatus() {
    return activeQuestions.map((question, index) => {
      const selected = draftAnswers.get(question.id);
      return {
        index,
        questionNumber: index + 1,
        questionId: question.id,
        isCurrent: index === currentIndex,
        isAnswered: isQuestionAnswered(question.id),
        selectedAnswer: cloneDraftAnswer(selected),
        selectedValues: normalizeSelectedValues(selected)
      };
    });
  }

  function getError() {
    return lastError
      ? { ...lastError }
      : null;
  }


  /* -------------------------------------------------------
     PROGRESS
  ------------------------------------------------------- */

  function getProgress() {
    const total = activeQuestions.length;
    const answered = getAnsweredCount();
    const remaining = Math.max(0, total - answered);
    const current = total > 0
      ? Math.min(currentIndex + 1, total)
      : 0;
    const percentage = total > 0
      ? Math.round((answered / total) * 100)
      : 0;
    const currentQuestion = getInternalCurrentQuestion();

    return {
      current,
      currentIndex,
      total,
      answered,
      remaining,
      percentage,
      isCurrentAnswered: currentQuestion
        ? isQuestionAnswered(currentQuestion.id)
        : false,
      canGoPrevious:
        status === 'in_progress' &&
        currentIndex > 0,
      canGoNext:
        status === 'in_progress' &&
        currentIndex < total - 1,
      canSubmit:
        status === 'in_progress' &&
        total > 0 &&
        (requireAllAnswered ? remaining === 0 : answered > 0),
      isLoading: status === 'loading',
      isSubmitting: status === 'submitting',
      status
    };
  }


  /* -------------------------------------------------------
     INITIALIZE & LOAD QUIZ FROM BACKEND API
  ------------------------------------------------------- */

  async function startQuiz(quizIdOrParams) {
    if (status === 'submitting') {
      throw new Error(
        'Sedang mengirim jawaban kuis. Tunggu hingga proses selesai.'
      );
    }

    if (activeLoadPromise) {
      return activeLoadPromise;
    }

    activeLoadPromise = (async () => {
      status = 'loading';
      lastError = null;
      backendResult = null;
      activeQuiz = null;
      activeQuestions = [];
      currentIndex = 0;
      draftAnswers.clear();
      startedAt = null;
      completedAt = null;
      emitStateChange();

      try {
        let loadedQuiz = null;

        if (
          quizIdOrParams &&
          typeof quizIdOrParams === 'object' &&
          quizIdOrParams.chapterId != null
        ) {
          const quizByChapter = await service.getQuizByChapterId(
            quizIdOrParams.chapterId
          );

          if (!quizByChapter) {
            throw new Error(
              'Kuis untuk bab ini belum tersedia.'
            );
          }

          loadedQuiz = await fetchQuizWithQuestions(
            quizByChapter.id,
            service
          );
        } else {
          loadedQuiz = await fetchQuizWithQuestions(
            quizIdOrParams,
            service
          );
        }

        const questions = Array.isArray(loadedQuiz?.questions)
          ? [...loadedQuiz.questions]
          : [];

        if (!questions.length) {
          throw new Error(
            'Kuis ini belum memiliki daftar pertanyaan.'
          );
        }

        if (shuffleQuestions) {
          for (let i = questions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [questions[i], questions[j]] = [questions[j], questions[i]];
          }
        }

        activeQuiz = {
          ...loadedQuiz,
          questionCount: questions.length
        };

        activeQuestions = questions.map((question, index) => ({
          ...question,
          questionNumber: index + 1,
          totalQuestions: questions.length
        }));

        currentIndex = 0;
        startedAt = Date.now();
        completedAt = null;
        status = 'in_progress';
        lastError = null;
        emitStateChange();

        return getCurrentQuestion();
      } catch (error) {
        status = 'error';
        lastError = {
          message:
            error?.message ||
            'Gagal memuat kuis dari server.',
          status: error?.status ?? null,
          phase: 'load'
        };
        emitStateChange();
        throw error;
      } finally {
        activeLoadPromise = null;
      }
    })();

    return activeLoadPromise;
  }


  /* -------------------------------------------------------
     TEMPORARY ANSWER SELECTION & REVISION
  ------------------------------------------------------- */

  /**
   * Memilih atau memperbarui jawaban sementara tanpa menghitung skor di browser.
   */
  function selectAnswer(answer, questionId = null) {
    if (status !== 'in_progress') {
      return null;
    }

    const question = resolveQuestionById(questionId);

    if (!question) {
      return null;
    }

    const selectedValues = normalizeSelectedValues(answer);
    const availableValues = question.options.map((opt) => opt.value);

    // Kosongkan jawaban jika array kosong diberikan pada multi_select
    if (!selectedValues.length) {
      draftAnswers.delete(question.id);
      if (lastError?.phase === 'validation') {
        lastError = null;
      }
      emitStateChange();
      return getCurrentQuestion();
    }

    const hasInvalidOption = selectedValues.some(
      (value) => !availableValues.includes(value)
    );

    if (hasInvalidOption) {
      return null;
    }

    const uniqueValues = [...new Set(selectedValues)];

    if (question.type === 'multi_select') {
      draftAnswers.set(question.id, uniqueValues);
    } else {
      if (uniqueValues.length !== 1) {
        return null;
      }
      draftAnswers.set(question.id, uniqueValues[0]);
    }

    if (lastError?.phase === 'validation') {
      lastError = null;
    }

    emitStateChange();

    return {
      questionId: question.id,
      questionNumber: question.questionNumber,
      type: question.type,
      selectedAnswer: cloneDraftAnswer(draftAnswers.get(question.id)),
      selectedValues: [...uniqueValues],
      isAnswered: true,
      progress: getProgress()
    };
  }

  /**
   * Toggle pilihan untuk soal multi_select (atau set langsung untuk single_select).
   */
  function toggleOption(optionValue, questionId = null) {
    if (status !== 'in_progress') {
      return null;
    }

    const question = resolveQuestionById(questionId);
    if (!question) {
      return null;
    }

    const normalizedValue = String(optionValue ?? '').trim();
    if (!normalizedValue) {
      return null;
    }

    if (question.type !== 'multi_select') {
      return selectAnswer(normalizedValue, question.id);
    }

    const currentValues = normalizeSelectedValues(
      draftAnswers.get(question.id)
    );

    const nextValues = currentValues.includes(normalizedValue)
      ? currentValues.filter((val) => val !== normalizedValue)
      : [...currentValues, normalizedValue];

    return selectAnswer(nextValues, question.id);
  }

  function clearAnswer(questionId = null) {
    if (status !== 'in_progress') {
      return false;
    }

    const question = resolveQuestionById(questionId);
    if (!question) {
      return false;
    }

    draftAnswers.delete(question.id);
    emitStateChange();
    return true;
  }

  // Alias kompatibilitas dengan pemanggil lama yang menyimpan jawaban per soal
  function submitAnswer(answer, questionId = null) {
    return selectAnswer(answer, questionId);
  }


  /* -------------------------------------------------------
     QUESTION NAVIGATION (PRESERVES DRAFT ANSWERS)
  ------------------------------------------------------- */

  function goToQuestion(targetIndex) {
    if (status !== 'in_progress') {
      return null;
    }

    const index = Number(targetIndex);

    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= activeQuestions.length
    ) {
      return null;
    }

    currentIndex = index;
    emitStateChange();

    return getCurrentQuestion();
  }

  function nextQuestion() {
    if (status !== 'in_progress') {
      return null;
    }

    if (currentIndex >= activeQuestions.length - 1) {
      return null;
    }

    currentIndex += 1;
    emitStateChange();

    return getCurrentQuestion();
  }

  function previousQuestion() {
    if (status !== 'in_progress') {
      return null;
    }

    if (currentIndex <= 0) {
      return null;
    }

    currentIndex -= 1;
    emitStateChange();

    return getCurrentQuestion();
  }

  const prevQuestion = previousQuestion;


  /* -------------------------------------------------------
     COMPLETION VALIDATION
  ------------------------------------------------------- */

  function validateCompletion() {
    const totalQuestions = activeQuestions.length;

    if (!activeQuiz || totalQuestions === 0) {
      return {
        valid: false,
        totalQuestions: 0,
        answeredCount: 0,
        unansweredCount: 0,
        unansweredQuestionNumbers: [],
        firstUnansweredIndex: -1,
        message: 'Kuis belum dimuat.'
      };
    }

    const unansweredIndices = [];

    activeQuestions.forEach((question, index) => {
      if (!isQuestionAnswered(question.id)) {
        unansweredIndices.push(index);
      }
    });

    const answeredCount = totalQuestions - unansweredIndices.length;
    const unansweredQuestionNumbers = unansweredIndices.map((idx) => idx + 1);
    const firstUnansweredIndex = unansweredIndices.length > 0
      ? unansweredIndices[0]
      : -1;

    if (requireAllAnswered && unansweredIndices.length > 0) {
      return {
        valid: false,
        totalQuestions,
        answeredCount,
        unansweredCount: unansweredIndices.length,
        unansweredQuestionNumbers,
        firstUnansweredIndex,
        message:
          `Masih ada ${unansweredIndices.length} pertanyaan yang belum dijawab ` +
          `(nomor ${unansweredQuestionNumbers.join(', ')}).`
      };
    }

    if (!requireAllAnswered && answeredCount === 0) {
      return {
        valid: false,
        totalQuestions,
        answeredCount: 0,
        unansweredCount: totalQuestions,
        unansweredQuestionNumbers,
        firstUnansweredIndex: 0,
        message: 'Pilih minimal satu jawaban sebelum menyelesaikan kuis.'
      };
    }

    return {
      valid: true,
      totalQuestions,
      answeredCount,
      unansweredCount: unansweredIndices.length,
      unansweredQuestionNumbers,
      firstUnansweredIndex,
      message: ''
    };
  }


  /* -------------------------------------------------------
     FINAL SUBMISSION TO BACKEND (SINGLE-FLIGHT GUARD)
  ------------------------------------------------------- */

  async function finishQuiz() {
    // 1. Jika sedang mengirim, kembalikan promise aktif (cegah double-submit)
    if (activeSubmitPromise) {
      return activeSubmitPromise;
    }

    // 2. Jika sudah selesai, jangan kirim attempt ulang
    if (status === 'completed' && backendResult) {
      return getResults();
    }

    if (status !== 'in_progress' || !activeQuiz) {
      throw new Error(
        'Kuis tidak dalam status aktif untuk diselesaikan.'
      );
    }

    // 3. Validasi kelengkapan jawaban sesuai aturan aplikasi
    const validation = validateCompletion();

    if (!validation.valid) {
      lastError = {
        message: validation.message,
        phase: 'validation',
        unansweredQuestionNumbers: validation.unansweredQuestionNumbers,
        firstUnansweredIndex: validation.firstUnansweredIndex
      };
      emitStateChange();

      const validationError = new Error(validation.message);
      validationError.code = 'INCOMPLETE_ANSWERS';
      validationError.validation = validation;
      throw validationError;
    }

    const answersPayload = getDraftAnswers();

    activeSubmitPromise = (async () => {
      status = 'submitting';
      lastError = null;
      emitStateChange();

      try {
        // Kirim hanya jawaban peserta ke backend; skor & XP dihitung server
        const rawResponse = await service.submitQuizAttempt(
          activeQuiz.id,
          answersPayload
        );

        const validatedResult = validateBackendSubmissionResult(
          rawResponse
        );

        completedAt = Date.now();
        backendResult = validatedResult;
        status = 'completed';
        lastError = null;
        emitStateChange();

        return getResults();
      } catch (error) {
        // Kembalikan ke in_progress agar jawaban sementara tidak hilang & user bisa coba kirim ulang
        status = 'in_progress';
        lastError = {
          message:
            error?.message ||
            'Gagal mengirim jawaban kuis ke server. Jawabanmu tetap tersimpan, silakan coba lagi.',
          status: error?.status ?? null,
          phase: 'submit'
        };
        emitStateChange();
        throw error;
      } finally {
        activeSubmitPromise = null;
      }
    })();

    return activeSubmitPromise;
  }

  const submitQuiz = finishQuiz;


  /* -------------------------------------------------------
     FINAL RESULTS (FROM BACKEND RESPONSE ONLY)
  ------------------------------------------------------- */

  function getResults() {
    if (
      status !== 'completed' ||
      !activeQuiz ||
      !backendResult
    ) {
      return null;
    }

    const totalQuestions = Number(
      backendResult.totalQuestions || activeQuestions.length
    );

    const correctAnswers = Number(
      backendResult.correctCount ?? 0
    );

    const answeredQuestions = getAnsweredCount();
    const wrongAnswers = Math.max(
      0,
      Number(backendResult.wrongCount ?? backendResult.wrong_count ?? (answeredQuestions - correctAnswers))
    );

    const score = Number(backendResult.score ?? 0);
    const passingScore = Number(
      backendResult.passingScore ?? activeQuiz.passingScore ?? 70
    );
    const passed = Boolean(backendResult.passed);

    const xpEarned = Number(backendResult.xpEarned ?? 0);
    const xpAwarded = Boolean(backendResult.xpAwarded);
    const totalXp = backendResult.totalXp != null
      ? Number(backendResult.totalXp)
      : null;

    const grade = getQuizGrade(score, passed, passingScore);

    const durationMs = startedAt
      ? Math.max(0, (completedAt || Date.now()) - startedAt)
      : 0;

    // Peta feedback/pembahasan opsional dari backend pasca-submit
    const feedbackByQuestionId = new Map();
    if (Array.isArray(backendResult.feedback)) {
      backendResult.feedback.forEach((item) => {
        const qId = Number(item?.questionId ?? item?.question_id ?? 0);
        if (qId > 0) {
          feedbackByQuestionId.set(qId, item);
        }
      });
    }

    const questionReviews = activeQuestions.map((question, index) => {
      const selected = draftAnswers.get(question.id);
      const selectedValues = normalizeSelectedValues(selected);
      const selectedOptions = question.options.filter((opt) =>
        selectedValues.includes(opt.value)
      );

      const serverItem = feedbackByQuestionId.get(question.id) || null;
      const serverCorrectValues = serverItem
        ? normalizeSelectedValues(
            serverItem.correctValues ??
            serverItem.correct_answer ??
            serverItem.correctAnswer
          )
        : [];

      const correctOptions = serverCorrectValues.length > 0
        ? question.options.filter((opt) =>
            serverCorrectValues.includes(opt.value)
          )
        : [];

      const rawJudgement = serverItem?.isCorrect ?? serverItem?.is_correct;
      const isCorrect = typeof rawJudgement === 'boolean'
        ? rawJudgement
        : rawJudgement == null ? null : Boolean(rawJudgement);

      return {
        questionNumber: index + 1,
        question: {
          ...question,
          options: question.options.map((opt) => ({ ...opt }))
        },
        selectedValues,
        selectedOptions,
        correctValues: serverCorrectValues,
        correctOptions,
        isCorrect,
        isAnswered: selectedValues.length > 0,
        explanation: serverItem?.explanation
          ? String(serverItem.explanation)
          : '',
        hint: String(serverItem?.hint ?? question.hint ?? ''),
        pointsAwarded: serverItem?.pointsAwarded != null || serverItem?.points_awarded != null
          ? Number(serverItem.pointsAwarded ?? serverItem.points_awarded)
          : null,
        xpEarned: serverItem?.xpEarned != null || serverItem?.xp_earned != null
          ? Number(serverItem.xpEarned ?? serverItem.xp_earned)
          : null,
        maxPoints: serverItem?.maxPoints != null || serverItem?.max_points != null
          ? Number(serverItem.maxPoints ?? serverItem.max_points)
          : (question.points != null ? Number(question.points) : null),
        currentScore: serverItem?.currentScore != null || serverItem?.current_score != null
          ? Number(serverItem.currentScore ?? serverItem.current_score)
          : null,
        optionFeedback: Array.isArray(serverItem?.optionFeedback)
          ? serverItem.optionFeedback
          : Array.isArray(serverItem?.option_feedback) ? serverItem.option_feedback : [],
        reference: String(serverItem?.reference ?? serverItem?.questionReference ?? serverItem?.question_reference ?? question.reference ?? '')
      };
    });

    return {
      attemptId: backendResult.attemptId ?? null,
      attemptNumber: Number(backendResult.attemptNumber ?? 1),
      quizId: activeQuiz.id,
      quizTitle: activeQuiz.title,
      materialName: activeQuiz.materialName,
      plateCode: activeQuiz.plateCode || '',
      badgeLabel: activeQuiz.badgeLabel || '',
      theme: activeQuiz.theme || 'general',
      difficulty: activeQuiz.difficulty ?? null,
      totalQuestions,
      answeredQuestions,
      unansweredQuestions: Math.max(0, totalQuestions - getAnsweredCount()),
      correctAnswers,
      wrongAnswers,
      score,
      maxScore: 100,
      percentage: score,
      accuracyRate: score,
      passingScore,
      passed,
      xpEarned,
      xpAwarded,
      totalXp,
      grade: grade.label,
      gradeMessage: grade.message,
      gradeLevel: grade.level,
      durationMs,
      durationFormatted: formatDurationLabel(durationMs),
      startedAt,
      completedAt,
      status,
      answers: questionReviews,
      progress: getProgress()
    };
  }


  /* -------------------------------------------------------
     STATE SNAPSHOT & RESET
  ------------------------------------------------------- */

  function getState() {
    return {
      status,
      quiz: getActiveQuiz(),
      currentQuestion: getCurrentQuestion(),
      questionListStatus: getQuestionListStatus(),
      progress: getProgress(),
      results: getResults(),
      error: getError()
    };
  }

  function reset() {
    if (status === 'submitting') {
      return false;
    }

    activeQuiz = null;
    activeQuestions = [];
    currentIndex = 0;
    draftAnswers.clear();
    startedAt = null;
    completedAt = null;
    status = 'idle';
    lastError = null;
    backendResult = null;
    activeLoadPromise = null;
    activeSubmitPromise = null;
    emitStateChange();

    return true;
  }


  /* -------------------------------------------------------
     PUBLIC API
  ------------------------------------------------------- */

  return {
    startQuiz,
    selectAnswer,
    toggleOption,
    clearAnswer,
    submitAnswer,
    goToQuestion,
    nextQuestion,
    previousQuestion,
    prevQuestion,
    validateCompletion,
    finishQuiz,
    submitQuiz,
    getCurrentQuestion,
    getSelectedAnswer,
    getDraftAnswers,
    getQuestionListStatus,
    getProgress,
    getResults,
    getActiveQuiz,
    getError,
    getState,
    reset,

    get status() {
      return status;
    },

    get isLoading() {
      return status === 'loading';
    },

    get isSubmitting() {
      return status === 'submitting';
    }
  };
}
