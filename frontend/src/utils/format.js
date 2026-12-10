/* =========================================================
   SCIQUEST 7
   REUSABLE FORMATTING UTILITIES
   File: frontend/src/utils/format.js

   Fitur:
   - Format XP & angka umum standar Indonesia (id-ID) tanpa mutasi data asli
   - Format tanggal, tanggal-waktu, dan waktu relatif yang aman zona waktu
   - Format & normalisasi teks (capitalize, uppercase, lowercase, truncate, normalize)
   - Penanganan aman untuk null, undefined, string kosong, nol, negatif, desimal, & invalid
   - Murni lapisan presentasi: tidak mengambil alih perhitungan XP atau panggilan API
========================================================= */


/* =========================================================
   1. CONSTANTS & LOCALE CONFIGURATION
========================================================= */

export const DEFAULT_LOCALE = 'id-ID';
export const DEFAULT_EMPTY_FALLBACK = '—';

const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const SQL_DATETIME_PATTERN =
  /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/;

const DATE_STYLE_PRESETS = Object.freeze({
  full: {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  },
  long: {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  },
  medium: {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  },
  short: {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }
});


/* =========================================================
   2. INTERNAL NUMBER & DATE PARSING HELPERS
========================================================= */

function toFiniteNumber(value) {
  if (value === null || value === undefined || typeof value === 'boolean') {
    return null;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }

  return null;
}

function normalizeZero(num) {
  return Object.is(num, -0) || num === 0 ? 0 : num;
}

/**
 * Mengonversi Date, Unix timestamp (detik atau milidetik), string ISO 8601,
 * timestamp SQL, atau string tanggal YYYY-MM-DD menjadi objek Date valid.
 * Mengembalikan null apabila input kosong atau tidak valid.
 */
export function parseValidDate(input) {
  if (input === null || input === undefined || typeof input === 'boolean') {
    return null;
  }

  if (input instanceof Date) {
    return Number.isNaN(input.getTime()) ? null : new Date(input.getTime());
  }

  if (typeof input === 'number') {
    if (!Number.isFinite(input)) return null;
    // Dukung timestamp 10-digit (detik) maupun 13-digit (milidetik)
    const timestampMs = Math.abs(input) < 1e11 ? input * 1000 : input;
    const date = new Date(timestampMs);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return null;

    // 1. String numerik timestamp
    if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
      return parseValidDate(Number(trimmed));
    }

    // 2. Tanggal kalender tanpa jam (YYYY-MM-DD) -> konstruksi waktu lokal
    // agar tanggal tidak bergeser ke hari sebelumnya akibat konversi UTC midnight
    const dateOnlyMatch = DATE_ONLY_PATTERN.exec(trimmed);
    if (dateOnlyMatch) {
      const year = Number(dateOnlyMatch[1]);
      const monthIndex = Number(dateOnlyMatch[2]) - 1;
      const day = Number(dateOnlyMatch[3]);
      const localDate = new Date(year, monthIndex, day, 0, 0, 0, 0);

      if (
        localDate.getFullYear() === year &&
        localDate.getMonth() === monthIndex &&
        localDate.getDate() === day
      ) {
        return localDate;
      }
      return null;
    }

    // 3. Timestamp SQL tanpa zona waktu eksplisit (YYYY-MM-DD HH:mm:ss)
    const sqlMatch = SQL_DATETIME_PATTERN.exec(trimmed);
    if (sqlMatch) {
      const year = Number(sqlMatch[1]);
      const monthIndex = Number(sqlMatch[2]) - 1;
      const day = Number(sqlMatch[3]);
      const hour = Number(sqlMatch[4]);
      const minute = Number(sqlMatch[5]);
      const second = Number(sqlMatch[6] ?? 0);
      const ms = Number(String(sqlMatch[7] ?? '0').padEnd(3, '0'));

      const localDateTime = new Date(
        year,
        monthIndex,
        day,
        hour,
        minute,
        second,
        ms
      );

      if (
        localDateTime.getFullYear() === year &&
        localDateTime.getMonth() === monthIndex &&
        localDateTime.getDate() === day &&
        localDateTime.getHours() === hour &&
        localDateTime.getMinutes() === minute
      ) {
        return localDateTime;
      }
      return null;
    }

    // 4. String ISO 8601 atau format tanggal standar lainnya
    const parsedDate = new Date(trimmed);
    return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
  }

  return null;
}

function isDateOnlyString(input) {
  return typeof input === 'string' && DATE_ONLY_PATTERN.test(input.trim());
}


/* =========================================================
   3. NUMBER & XP FORMATTING
========================================================= */

/**
 * Memformat angka umum (bilangan bulat, desimal, nol, negatif)
 * menggunakan pemisah ribuan Indonesia tanpa mengubah nilai aslinya.
 */
export function formatNumber(value, options = {}) {
  const {
    locale = DEFAULT_LOCALE,
    minimumFractionDigits = 0,
    maximumFractionDigits = 2,
    useGrouping = true,
    showSign = false,
    prefix = '',
    suffix = '',
    fallback = DEFAULT_EMPTY_FALLBACK
  } = options && typeof options === 'object' && !Array.isArray(options)
    ? options
    : {};

  const parsed = toFiniteNumber(value);
  if (parsed === null) {
    return fallback;
  }

  const normalized = normalizeZero(parsed);
  const absValue = Math.abs(normalized);

  const safeMinDigits = Math.max(
    0,
    Math.min(20, Math.floor(Number(minimumFractionDigits) || 0))
  );
  const safeMaxDigits = Math.max(
    safeMinDigits,
    Math.min(20, Math.floor(Number(maximumFractionDigits) ?? 2))
  );

  let formattedCore = '';

  try {
    formattedCore = new Intl.NumberFormat(locale, {
      useGrouping: Boolean(useGrouping),
      minimumFractionDigits: safeMinDigits,
      maximumFractionDigits: safeMaxDigits
    }).format(absValue);
  } catch {
    formattedCore = absValue.toFixed(safeMinDigits);
  }

  let signPrefix = '';
  if (normalized < 0) {
    signPrefix = '-';
  } else if (normalized > 0 && showSign) {
    signPrefix = '+';
  }

  return `${signPrefix}${prefix}${formattedCore}${suffix}`;
}

/**
 * Memformat jumlah XP pengguna dengan pemisah ribuan yang konsisten.
 * Contoh:
 * - formatXP(0) => "0 XP"
 * - formatXP(1000) => "1.000 XP"
 * - formatXP(25, { showSign: true }) => "+25 XP"
 */
export function formatXP(xp, options = {}) {
  const {
    withUnit = true,
    unit = 'XP',
    showSign = false,
    allowDecimal = false,
    locale = DEFAULT_LOCALE,
    fallback = '0 XP'
  } = options && typeof options === 'object' && !Array.isArray(options)
    ? options
    : {};

  const parsed = toFiniteNumber(xp);
  if (parsed === null) {
    return fallback;
  }

  const normalized = normalizeZero(
    allowDecimal ? parsed : Math.trunc(parsed)
  );

  const unitSuffix = withUnit && unit
    ? ` ${String(unit).trim()}`
    : '';

  return formatNumber(normalized, {
    locale,
    minimumFractionDigits: 0,
    maximumFractionDigits: allowDecimal ? 2 : 0,
    useGrouping: true,
    showSign: Boolean(showSign),
    suffix: unitSuffix,
    fallback
  });
}

/**
 * Memformat nilai persentase (mis. akurasi kuis atau rasio penyelesaian).
 */
export function formatPercentage(value, options = {}) {
  const {
    maximumFractionDigits = 0,
    minimumFractionDigits = 0,
    locale = DEFAULT_LOCALE,
    fallback = DEFAULT_EMPTY_FALLBACK
  } = options && typeof options === 'object' && !Array.isArray(options)
    ? options
    : {};

  return formatNumber(value, {
    locale,
    minimumFractionDigits,
    maximumFractionDigits,
    suffix: '%',
    fallback
  });
}


/* =========================================================
   4. DATE & TIME FORMATTING
========================================================= */

/**
 * Memformat tanggal ke standar Indonesia (mis. "9 Desember 2026").
 * Menjaga tanggal kalender YYYY-MM-DD agar tidak bergeser zona waktu.
 */
export function formatDate(input, options = {}) {
  const {
    style = 'long',
    locale = DEFAULT_LOCALE,
    timeZone = undefined,
    fallback = DEFAULT_EMPTY_FALLBACK
  } = options && typeof options === 'object' && !Array.isArray(options)
    ? options
    : {};

  const date = parseValidDate(input);
  if (!date) {
    return fallback;
  }

  const preset = DATE_STYLE_PRESETS[style] || DATE_STYLE_PRESETS.long;
  const effectiveTimeZone = isDateOnlyString(input) ? undefined : timeZone;

  const formatOptions = {
    ...preset,
    ...(effectiveTimeZone ? { timeZone: effectiveTimeZone } : {})
  };

  try {
    return new Intl.DateTimeFormat(locale, formatOptions).format(date);
  } catch {
    const fallbackOptions = { ...preset };
    return new Intl.DateTimeFormat(DEFAULT_LOCALE, fallbackOptions).format(date);
  }
}

/**
 * Memformat tanggal dan waktu transaksi/aktivitas (mis. "9 Desember 2026, 19.19").
 */
export function formatDateTime(input, options = {}) {
  const {
    style = 'long',
    includeSeconds = false,
    showTimeZone = false,
    separator = ', ',
    locale = DEFAULT_LOCALE,
    timeZone = undefined,
    fallback = DEFAULT_EMPTY_FALLBACK
  } = options && typeof options === 'object' && !Array.isArray(options)
    ? options
    : {};

  const date = parseValidDate(input);
  if (!date) {
    return fallback;
  }

  const formattedDate = formatDate(date, {
    style,
    locale,
    timeZone,
    fallback
  });

  if (formattedDate === fallback) {
    return fallback;
  }

  const timeOptions = {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    ...(includeSeconds ? { second: '2-digit' } : {}),
    ...(showTimeZone ? { timeZoneName: 'short' } : {}),
    ...(timeZone ? { timeZone } : {})
  };

  let formattedTime = '';

  try {
    formattedTime = new Intl.DateTimeFormat(locale, timeOptions).format(date);
  } catch {
    const safeTimeOptions = { ...timeOptions };
    delete safeTimeOptions.timeZone;
    formattedTime = new Intl.DateTimeFormat(DEFAULT_LOCALE, safeTimeOptions).format(date);
  }

  return `${formattedDate}${separator}${formattedTime}`;
}

/**
 * Menampilkan waktu relatif berbahasa Indonesia:
 * - "Baru saja"
 * - "5 menit yang lalu"
 * - "3 jam yang lalu"
 * - "Kemarin" / "4 hari yang lalu"
 */
export function formatRelativeTime(input, options = {}) {
  const {
    now = new Date(),
    useYesterday = true,
    maxDaysBeforeDate = null,
    dateStyle = 'long',
    timeZone = undefined,
    fallback = DEFAULT_EMPTY_FALLBACK
  } = options && typeof options === 'object' && !Array.isArray(options)
    ? options
    : {};

  const targetDate = parseValidDate(input);
  if (!targetDate) {
    return fallback;
  }

  const referenceDate = parseValidDate(now) || new Date();
  const diffMs = referenceDate.getTime() - targetDate.getTime();
  const absSeconds = Math.floor(Math.abs(diffMs) / 1000);
  const isFuture = diffMs < 0;

  if (absSeconds < 45) {
    return isFuture ? 'Sebentar lagi' : 'Baru saja';
  }

  const absMinutes = Math.floor(absSeconds / 60);
  if (absMinutes < 60) {
    const count = Math.max(1, absMinutes);
    return isFuture
      ? `Dalam ${count} menit`
      : `${count} menit yang lalu`;
  }

  const absHours = Math.floor(absMinutes / 60);
  if (absHours < 24) {
    return isFuture
      ? `Dalam ${absHours} jam`
      : `${absHours} jam yang lalu`;
  }

  const absDays = Math.floor(absHours / 24);

  if (
    typeof maxDaysBeforeDate === 'number' &&
    maxDaysBeforeDate > 0 &&
    absDays > maxDaysBeforeDate
  ) {
    return formatDate(targetDate, {
      style: dateStyle,
      timeZone,
      fallback
    });
  }

  if (absDays === 1 && useYesterday) {
    return isFuture ? 'Besok' : 'Kemarin';
  }

  if (absDays < 7) {
    return isFuture
      ? `Dalam ${absDays} hari`
      : `${absDays} hari yang lalu`;
  }

  const absWeeks = Math.floor(absDays / 7);
  if (absDays < 30) {
    return isFuture
      ? `Dalam ${absWeeks} minggu`
      : `${absWeeks} minggu yang lalu`;
  }

  const absMonths = Math.floor(absDays / 30);
  if (absMonths < 12) {
    return isFuture
      ? `Dalam ${absMonths} bulan`
      : `${absMonths} bulan yang lalu`;
  }

  const absYears = Math.max(1, Math.floor(absDays / 365));
  return isFuture
    ? `Dalam ${absYears} tahun`
    : `${absYears} tahun yang lalu`;
}


/* =========================================================
   5. TEXT FORMATTING
========================================================= */

function coerceText(value) {
  if (value === null || value === undefined) {
    return '';
  }

  if (typeof value === 'string') {
    return value;
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  return '';
}

/**
 * Menghilangkan spasi berlebih di awal, akhir, dan tengah teks
 * tanpa mengubah string asli.
 */
export function normalizeText(text, options = {}) {
  const {
    preserveNewlines = false,
    fallback = ''
  } = options && typeof options === 'object' && !Array.isArray(options)
    ? options
    : {};

  const raw = coerceText(text);
  if (!raw) {
    return fallback;
  }

  const normalized = preserveNewlines
    ? raw
      .replace(/\r\n?/g, '\n')
      .split('\n')
      .map((line) => line.replace(/[ \t]+/g, ' ').trim())
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
    : raw.replace(/\s+/g, ' ').trim();

  return normalized || fallback;
}

/**
 * Mengubah huruf pertama teks menjadi huruf kapital.
 */
export function capitalize(text, options = {}) {
  const {
    lowercaseRest = false,
    normalize = true,
    fallback = ''
  } = options && typeof options === 'object' && !Array.isArray(options)
    ? options
    : {};

  const source = normalize ? normalizeText(text) : coerceText(text);
  if (!source) {
    return fallback;
  }

  const firstChar = source.charAt(0).toLocaleUpperCase(DEFAULT_LOCALE);
  const rest = lowercaseRest
    ? source.slice(1).toLocaleLowerCase(DEFAULT_LOCALE)
    : source.slice(1);

  return `${firstChar}${rest}`;
}

/**
 * Mengubah huruf pertama setiap kata menjadi kapital (Title Case).
 */
export function capitalizeWords(text, options = {}) {
  const {
    lowercaseRest = true,
    fallback = ''
  } = options && typeof options === 'object' && !Array.isArray(options)
    ? options
    : {};

  const source = normalizeText(text);
  if (!source) {
    return fallback;
  }

  return source
    .split(' ')
    .map((word) => capitalize(word, { lowercaseRest, normalize: false }))
    .join(' ');
}

/**
 * Mengubah seluruh huruf menjadi kapital secara aman.
 */
export function toUpperCase(text, options = {}) {
  const {
    normalize = false,
    locale = DEFAULT_LOCALE,
    fallback = ''
  } = options && typeof options === 'object' && !Array.isArray(options)
    ? options
    : {};

  const source = normalize ? normalizeText(text) : coerceText(text);
  if (!source) {
    return fallback;
  }

  try {
    return source.toLocaleUpperCase(locale);
  } catch {
    return source.toUpperCase();
  }
}

/**
 * Mengubah seluruh huruf menjadi huruf kecil secara aman.
 */
export function toLowerCase(text, options = {}) {
  const {
    normalize = false,
    locale = DEFAULT_LOCALE,
    fallback = ''
  } = options && typeof options === 'object' && !Array.isArray(options)
    ? options
    : {};

  const source = normalize ? normalizeText(text) : coerceText(text);
  if (!source) {
    return fallback;
  }

  try {
    return source.toLocaleLowerCase(locale);
  } catch {
    return source.toLowerCase();
  }
}

/**
 * Memotong teks panjang secara bersih tanpa memodifikasi isi asli.
 */
export function truncateText(text, maxLength = 100, options = {}) {
  const {
    ellipsis = '...',
    wordBoundary = true,
    normalize = true,
    fallback = ''
  } = options && typeof options === 'object' && !Array.isArray(options)
    ? options
    : {};

  const source = normalize ? normalizeText(text) : coerceText(text);
  if (!source) {
    return fallback;
  }

  const limit = Math.floor(Number(maxLength));
  if (!Number.isFinite(limit) || limit <= 0) {
    return '';
  }

  if (source.length <= limit) {
    return source;
  }

  const suffix = String(ellipsis ?? '...');
  if (limit <= suffix.length) {
    return suffix.slice(0, limit);
  }

  const availableLength = limit - suffix.length;
  let sliced = source.slice(0, availableLength);

  if (wordBoundary) {
    const lastSpaceIndex = sliced.lastIndexOf(' ');
    if (lastSpaceIndex >= Math.floor(availableLength * 0.5)) {
      sliced = sliced.slice(0, lastSpaceIndex);
    }
  }

  return `${sliced.trimEnd()}${suffix}`;
}


/* =========================================================
   6. EXPORT OBJECT
========================================================= */

export const format = {
  parseValidDate,
  formatNumber,
  formatXP,
  formatPercentage,
  formatDate,
  formatDateTime,
  formatRelativeTime,
  normalizeText,
  capitalize,
  capitalizeWords,
  toUpperCase,
  toLowerCase,
  truncateText
};

export default format;