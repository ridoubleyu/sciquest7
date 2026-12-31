import '../styles/dashboard-siswa.css';
import '../styles/full-width-layout.css';
import { gsap } from 'gsap';
import { getMyProfile } from '../services/profil-service.js';
import { getMyProgress, getXPTransactions, getLearningActivityHistory } from '../services/progres-service.js';
import { getAllChapters } from '../services/materi-service.js';
import { getChallengeBySubchapterId, getLatestChallengeAttempt } from '../services/tantangan-service.js';
import { logout } from '../services/auth-service.js';
import mascotImage from '../assets/images/brand/sciquest7-mascot.webp';

const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);

const escapeAttribute = (value) => escapeHTML(value).replace(/`/g, '&#96;');
const safeNumber = (value) => Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : 0;
const materialPath = (title = '') => {
  const normalized = String(title).toLowerCase();
  if (normalized.includes('zat') || normalized.includes('perubahan')) return '/materi/zat-dan-perubahannya';
  if (normalized.includes('klasifikasi')) return '/materi/klasifikasi-makhluk-hidup';
  if (normalized.includes('ekologi') || normalized.includes('keanekaragaman')) return '/materi/ekologi-dan-keanekaragaman-hayati';
  return '/materi';
};
const materialTheme = (title = '') => {
  const normalized = String(title).toLowerCase();
  if (normalized.includes('klasifikasi')) return 'organism';
  if (normalized.includes('ekologi') || normalized.includes('keanekaragaman')) return 'ecosystem';
  return 'molecule';
};

function renderMaterialArtwork(theme) {
  if (theme === "organism") return `<svg class="sq-student-art-svg sq-student-art-svg--organism" viewBox="0 0 360 190" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="sq-petri-glass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f5fff0" stop-opacity=".82"/><stop offset=".48" stop-color="#c8f1df" stop-opacity=".2"/><stop offset="1" stop-color="#e5fff3" stop-opacity=".58"/></linearGradient>
      <linearGradient id="sq-petri-base" x1="0" y1="0" x2="0.9" y2="1"><stop stop-color="#dfffea" stop-opacity=".48"/><stop offset=".55" stop-color="#86c6a2" stop-opacity=".2"/><stop offset="1" stop-color="#315f50" stop-opacity=".28"/></linearGradient>
      <radialGradient id="sq-cell-fill"><stop stop-color="#dbf6bd" stop-opacity=".92"/><stop offset=".7" stop-color="#8ec89a" stop-opacity=".58"/><stop offset="1" stop-color="#467b62" stop-opacity=".18"/></radialGradient>
      <filter id="sq-petri-glow"><feGaussianBlur stdDeviation="7"/></filter>
    </defs>
    <ellipse cx="185" cy="163" rx="123" ry="12" fill="#153e35" opacity=".22" filter="url(#sq-petri-glow)"/>
    <g class="sq-art-drift">
      <path d="M178 145 C173 119 176 92 188 60 C196 42 207 29 220 19" fill="none" stroke="#c9f4d8" stroke-width="2.1" stroke-linecap="round" opacity=".82"/>
      <path d="M184 119 C163 103 148 88 139 70" fill="none" stroke="#c9f4d8" stroke-width="1.5" opacity=".72"/>
      <path d="M190 94 C211 91 230 80 243 63" fill="none" stroke="#c9f4d8" stroke-width="1.5" opacity=".72"/>
      <g fill="#a9dcae" stroke="#e4ffe9" stroke-width="1.2">
        <path d="M180 112 C154 111 143 99 139 81 C158 81 177 91 180 112Z"/>
        <path d="M188 92 C189 68 201 53 222 48 C220 69 207 86 188 92Z"/>
        <path d="M174 133 C151 139 136 132 125 116 C146 108 164 116 174 133Z"/>
        <path d="M200 75 C215 51 232 46 252 51 C242 70 223 80 200 75Z"/>
        <path d="M184 120 C198 99 216 94 234 101 C222 119 203 127 184 120Z"/>
      </g>
      <g fill="none" stroke="#effff0" stroke-width="1" opacity=".85">
        <path d="M180 112 L145 86 M188 92 L215 57 M174 133 L132 120 M200 75 L245 54 M184 120 L227 105"/>
      </g>
    </g>
    <g opacity=".8">
      <circle cx="112" cy="69" r="18" fill="url(#sq-cell-fill)" stroke="#d8f7db" stroke-opacity=".65"/>
      <circle cx="112" cy="69" r="5.5" fill="#d9f4b7" opacity=".82"/>
      <circle cx="260" cy="72" r="13" fill="url(#sq-cell-fill)" stroke="#e5ffed" stroke-opacity=".55"/>
      <circle cx="260" cy="72" r="4" fill="#d8f1b8" opacity=".78"/>
      <circle cx="87" cy="116" r="7" fill="#c9f3d4" opacity=".36"/>
      <circle cx="278" cy="117" r="8" fill="#c9f3d4" opacity=".34"/>
    </g>
    <g>
      <ellipse cx="181" cy="133" rx="119" ry="34" fill="url(#sq-petri-base)" stroke="#e8fff2" stroke-width="2.5" stroke-opacity=".9"/>
      <ellipse cx="181" cy="128" rx="107" ry="26" fill="#b7e9c5" fill-opacity=".15" stroke="#dcffec" stroke-width="1.5" stroke-opacity=".68"/>
      <ellipse cx="181" cy="127" rx="96" ry="20" fill="#183f35" fill-opacity=".13"/>
      <g fill="url(#sq-cell-fill)" stroke="#e0ffe6" stroke-width="1.1" stroke-opacity=".72">
        <circle cx="125" cy="127" r="8"/><circle cx="151" cy="117" r="6"/>
        <circle cx="174" cy="137" r="9"/><circle cx="202" cy="119" r="7"/>
        <circle cx="225" cy="133" r="10"/><circle cx="248" cy="120" r="5"/>
        <circle cx="152" cy="143" r="4"/><circle cx="198" cy="146" r="4"/>
      </g>
      <g fill="#f2fff3" opacity=".7"><circle cx="122" cy="124" r="2"/><circle cx="199" cy="116" r="1.8"/><circle cx="221" cy="129" r="2.3"/></g>
      <path d="M76 125 C105 96 250 91 286 124" fill="none" stroke="#fbfff6" stroke-width="3" stroke-linecap="round" opacity=".62"/>
      <path d="M91 149 C135 169 229 169 270 148" fill="none" stroke="#d9fbe2" stroke-width="1.5" opacity=".58"/>
      <path d="M104 112 C143 95 224 96 258 111" fill="none" stroke="#fff" stroke-width="1.1" opacity=".35"/>
    </g>
    <circle cx="292" cy="52" r="2.5" fill="#edffcf" class="sq-art-firefly"/><circle cx="65" cy="90" r="2" fill="#edffcf" class="sq-art-firefly sq-art-firefly--delay"/>
  </svg>`;

  if (theme === "ecosystem") return `<svg class="sq-student-art-svg sq-student-art-svg--ecosystem" viewBox="0 0 360 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="sq-forest-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#719b9c"/><stop offset=".55" stop-color="#b8d0b8"/><stop offset="1" stop-color="#d9e5c7"/></linearGradient>
      <linearGradient id="sq-forest-back" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#9dbbad"/><stop offset="1" stop-color="#668c7c"/></linearGradient>
      <linearGradient id="sq-forest-front" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#315d50"/><stop offset="1" stop-color="#0b2b30"/></linearGradient>
      <filter id="sq-forest-mist"><feGaussianBlur stdDeviation="8"/></filter>
    </defs>
    <rect width="360" height="190" fill="url(#sq-forest-sky)" opacity=".8"/>
    <circle cx="268" cy="42" r="30" fill="#f3edc9" opacity=".24" filter="url(#sq-forest-mist)"/>
    <path d="M0 93 C42 61 74 74 112 91 C151 109 186 57 229 70 C273 83 310 49 360 72 L360 190 L0 190Z" fill="#b2cbb7" opacity=".72"/>
    <path d="M0 112 C49 82 88 91 123 108 C160 126 191 84 229 93 C281 105 309 81 360 98 L360 190 L0 190Z" fill="url(#sq-forest-back)"/>
    <g fill="#537e70" opacity=".72">
      <path d="M16 132 L32 84 L48 132Z M24 112 L32 68 L40 112Z M294 126 L313 70 L332 126Z M303 105 L313 55 L323 105Z"/>
      <path d="M56 139 C42 119 42 104 57 91 C73 105 73 121 56 139Z M68 139 C61 117 70 105 88 100 C91 119 82 132 68 139Z"/>
    </g>
    <path d="M0 137 C47 111 87 128 122 140 C164 154 194 119 229 125 C275 132 305 112 360 127 L360 190 L0 190Z" fill="#477465" opacity=".86"/>
    <g fill="#284f46" opacity=".9">
      <path d="M105 151 L126 87 L147 151Z M112 129 L126 67 L140 129Z M263 151 L284 81 L305 151Z M271 125 L284 61 L297 125Z"/>
      <path d="M177 151 C160 126 165 108 184 96 C202 110 200 132 177 151Z M190 150 C190 124 205 110 225 111 C220 135 207 148 190 150Z"/>
    </g>
    <ellipse cx="178" cy="116" rx="186" ry="17" fill="#e5f2d7" opacity=".23" filter="url(#sq-forest-mist)" class="sq-art-mist"/>
    <path d="M0 160 C41 143 84 157 120 162 C166 170 195 147 237 152 C283 159 324 144 360 153 L360 190 L0 190Z" fill="url(#sq-forest-front)"/>
    <g fill="#0b2b30">
      <path d="M0 190 L0 149 L13 190Z M9 190 L24 133 L39 190Z M28 190 L44 151 L59 190Z M310 190 L329 137 L348 190Z M339 190 L352 153 L365 190Z"/>
      <path d="M55 190 L68 157 L82 190Z M276 190 L292 151 L308 190Z"/>
    </g>
    <g fill="#f7f0cc">
      <circle cx="74" cy="62" r="2.2" class="sq-art-firefly"/><circle cx="74" cy="62" r="7" opacity=".2"/>
      <circle cx="245" cy="91" r="2.5" class="sq-art-firefly sq-art-firefly--delay"/><circle cx="245" cy="91" r="8" opacity=".18"/>
      <circle cx="319" cy="48" r="2" class="sq-art-firefly"/><circle cx="319" cy="48" r="6" opacity=".2"/>
    </g>
    <circle cx="154" cy="52" r="2" fill="#a9f4d3" class="sq-art-firefly sq-art-firefly--delay"/>
    <path d="M0 176 C55 168 82 179 132 173 C192 166 244 181 360 170" fill="none" stroke="#bde4c7" stroke-opacity=".35" stroke-width="1.2"/>
  </svg>`;

  return `<svg class="sq-student-art-svg sq-student-art-svg--molecule" viewBox="0 0 360 190" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="sq-lab-glass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f5ffff" stop-opacity=".78"/><stop offset=".46" stop-color="#c6fbf1" stop-opacity=".16"/><stop offset="1" stop-color="#7bd9d0" stop-opacity=".34"/></linearGradient>
      <linearGradient id="sq-lab-liquid" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#6ee7b7" stop-opacity=".76"/><stop offset="1" stop-color="#24a6b6" stop-opacity=".52"/></linearGradient>
      <radialGradient id="sq-lab-molecule"><stop stop-color="#fff" stop-opacity=".98"/><stop offset=".3" stop-color="#b8fff0" stop-opacity=".96"/><stop offset=".7" stop-color="#5ed6d2" stop-opacity=".76"/><stop offset="1" stop-color="#257e91" stop-opacity=".55"/></radialGradient>
      <filter id="sq-lab-glow"><feGaussianBlur stdDeviation="6"/></filter>
      <filter id="sq-lab-shadow"><feGaussianBlur stdDeviation="4"/></filter>
    </defs>
    <ellipse cx="181" cy="165" rx="73" ry="9" fill="#061e26" opacity=".34" filter="url(#sq-lab-shadow)"/>
    <g class="sq-art-vapor" fill="none" stroke="#d7fff5" stroke-width="2.2" stroke-linecap="round" opacity=".52">
      <path d="M158 39 C147 29 164 23 155 12"/><path d="M181 31 C172 20 190 14 181 4"/><path d="M205 38 C216 26 197 20 208 9"/>
    </g>
    <circle cx="182" cy="95" r="77" fill="#6ee7b7" opacity=".09" filter="url(#sq-lab-glow)"/>
    <g>
      <path d="M153 47 L153 72 L119 138 Q111 155 132 158 L230 158 Q251 155 243 138 L209 72 L209 47" fill="url(#sq-lab-glass)" stroke="#e3fffb" stroke-width="3" stroke-linejoin="round" stroke-opacity=".86"/>
      <path d="M159 48 L159 76 L128 137 Q124 146 137 148 L224 148 Q238 146 233 137 L203 76 L203 48" fill="none" stroke="#c3fff3" stroke-width="1.2" opacity=".65"/>
      <path d="M127 127 Q181 114 236 127 L244 143 Q248 153 229 154 L132 154 Q115 153 122 141Z" fill="url(#sq-lab-liquid)" opacity=".77"/>
      <path d="M128 127 Q181 114 236 127" fill="none" stroke="#c9fff0" stroke-width="2" opacity=".88"/>
      <path d="M147 45 L215 45" stroke="#e9fffb" stroke-width="5" stroke-linecap="round" opacity=".8"/>
      <path d="M163 83 L137 133" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".3"/>
      <path d="M214 95 L233 136" stroke="#d8fff6" stroke-width="2" stroke-linecap="round" opacity=".42"/>
    </g>
    <g stroke="#a9f9ec" stroke-width="1.7" stroke-linecap="round" opacity=".72">
      <path d="M157 121 L181 105 L204 125 L224 111"/><path d="M181 105 L176 82"/>
    </g>
    <g class="sq-art-drift">
      <circle cx="157" cy="121" r="11" fill="url(#sq-lab-molecule)"/><circle cx="157" cy="118" r="3.5" fill="#fff" opacity=".86"/>
      <circle cx="181" cy="105" r="13" fill="url(#sq-lab-molecule)"/><circle cx="177" cy="101" r="4" fill="#fff" opacity=".88"/>
      <circle cx="204" cy="125" r="9" fill="url(#sq-lab-molecule)"/><circle cx="201" cy="122" r="2.8" fill="#fff" opacity=".9"/>
      <circle cx="224" cy="111" r="7" fill="url(#sq-lab-molecule)"/><circle cx="222" cy="108" r="2.2" fill="#fff" opacity=".9"/>
      <circle cx="176" cy="82" r="6" fill="url(#sq-lab-molecule)"/>
    </g>
    <g fill="#cafff2" opacity=".68"><circle cx="139" cy="98" r="2.5"/><circle cx="227" cy="78" r="2"/><circle cx="242" cy="102" r="1.7"/><circle cx="119" cy="111" r="1.7"/></g>
    <g fill="none" stroke="#d8fff4" stroke-width="1.1" opacity=".58"><path d="M99 83 L109 73 L119 83 L109 93Z"/><path d="M246 58 L254 50 L262 58 L254 66Z"/></g>
  </svg>`;
}
function renderExplorationArtwork() {
  return `<svg class="sq-student-exploration-svg" viewBox="0 0 340 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="sq-explore-lens" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f1fffc" stop-opacity=".78"/><stop offset=".48" stop-color="#a8ebe4" stop-opacity=".2"/><stop offset="1" stop-color="#72c7c0" stop-opacity=".34"/></linearGradient>
      <linearGradient id="sq-explore-handle" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e5fff7"/><stop offset=".5" stop-color="#80c9b8"/><stop offset="1" stop-color="#286276"/></linearGradient>
      <radialGradient id="sq-explore-bead"><stop stop-color="#fff"/><stop offset=".42" stop-color="#c5fff0"/><stop offset="1" stop-color="#4db8bd"/></radialGradient>
      <filter id="sq-explore-glow"><feGaussianBlur stdDeviation="9"/></filter>
    </defs>
    <g opacity=".25" stroke="#c8fff0" stroke-width=".8">
      <path d="M0 33 H340 M0 73 H340 M0 113 H340 M0 153 H340 M0 193 H340"/>
      <path d="M30 0 V230 M70 0 V230 M110 0 V230 M150 0 V230 M190 0 V230 M230 0 V230 M270 0 V230 M310 0 V230"/>
      <path d="M10 150 L70 90 L130 150 L190 90 L250 150 L310 90"/>
    </g>
    <circle cx="174" cy="102" r="83" fill="#68e7c1" opacity=".18" filter="url(#sq-explore-glow)"/>
    <g opacity=".85" stroke="#d5fff1" stroke-width="1.5" fill="none">
      <path d="M71 63 L105 43 L139 63 L139 103 L105 123 L71 103Z"/><path d="M105 43 V123 M71 63 L139 103 M139 63 L71 103"/>
      <path d="M249 30 L275 15 L301 30 L301 60 L275 75 L249 60Z" opacity=".46"/>
    </g>
    <g class="sq-art-drift" stroke="#9ff4df" stroke-width="2" opacity=".82">
      <path d="M119 82 L148 67 L177 85 L204 66" fill="none"/>
      <circle cx="119" cy="82" r="8" fill="url(#sq-explore-bead)"/><circle cx="148" cy="67" r="11" fill="url(#sq-explore-bead)"/>
      <circle cx="177" cy="85" r="7" fill="url(#sq-explore-bead)"/><circle cx="204" cy="66" r="10" fill="url(#sq-explore-bead)"/>
      <circle cx="145" cy="108" r="5" fill="url(#sq-explore-bead)"/>
    </g>
    <g transform="rotate(-19 198 115)">
      <circle cx="198" cy="105" r="58" fill="url(#sq-explore-lens)" stroke="#effff8" stroke-width="8" stroke-opacity=".88"/>
      <circle cx="198" cy="105" r="48" fill="#d9fff3" fill-opacity=".07" stroke="#aef6e5" stroke-width="2" stroke-opacity=".78"/>
      <path d="M164 74 C181 56 207 51 226 66" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".58"/>
      <path d="M228 148 L271 198" stroke="#103e4c" stroke-width="22" stroke-linecap="round" opacity=".22"/>
      <path d="M228 148 L271 198" stroke="url(#sq-explore-handle)" stroke-width="16" stroke-linecap="round"/>
      <path d="M226 151 L265 194" stroke="#f0fff8" stroke-width="3" stroke-linecap="round" opacity=".62"/>
    </g>
    <g fill="#f4f3d6"><circle cx="45" cy="40" r="2.4" class="sq-art-firefly"/><circle cx="298" cy="113" r="2" class="sq-art-firefly sq-art-firefly--delay"/><circle cx="86" cy="177" r="1.7"/></g>
  </svg>`;
}

function renderCharacterForest(className = '') {
  return '<div class="sq-rpg-forest ' + className + '" aria-hidden="true">' +
    '<svg class="sq-rpg-forest-layer sq-rpg-forest-layer--back" viewBox="0 0 480 640" preserveAspectRatio="xMidYMid slice">' +
      '<path fill="#477B8B" opacity=".34" d="M0 250 74 184 145 238 220 145 288 221 364 164 480 238V640H0Z"/><path fill="#6B9BA0" opacity=".28" d="M0 330Q90 270 165 326T320 308T480 310V640H0Z"/>' +
      '<g fill="#37677A" opacity=".74"><path d="M12 410 56 185 100 410Z M31 314 56 100 81 314Z M115 410 155 206 195 410Z M139 310 155 125 171 310Z M300 415 344 190 388 415Z M321 316 344 92 367 316Z M390 430 438 205 486 430Z M412 322 438 102 464 322Z"/></g>' +
    '</svg>' +
    '<svg class="sq-rpg-forest-layer sq-rpg-forest-layer--mid" viewBox="0 0 480 640" preserveAspectRatio="xMidYMid slice">' +
      '<path fill="#214D62" opacity=".64" d="M0 380Q84 315 162 365T320 352T480 330V640H0Z"/><g fill="#193D53" opacity=".92"><path d="M-25 640V290L45 640Z M23 640 92 215 161 640Z M122 640 178 300 234 640Z M270 640 330 270 390 640Z M350 640 414 210 478 640Z M420 640 472 320 524 640Z"/></g>' +
      '<g fill="#477B78" opacity=".66"><path d="M55 350Q10 298 48 250Q95 282 55 350Z M80 355Q74 290 128 272Q140 329 80 355Z M360 355Q326 295 370 250Q412 296 360 355Z M385 365Q388 300 438 286Q442 346 385 365Z"/></g>' +
    '</svg>' +
    '<svg class="sq-rpg-forest-layer sq-rpg-forest-layer--front" viewBox="0 0 480 640" preserveAspectRatio="xMidYMid slice">' +
      '<path fill="#102A40" d="M0 500Q100 435 190 492T360 480T480 465V640H0Z"/><g fill="#0B2034"><path d="M-18 640V430L42 640Z M15 640 90 355 165 640Z M110 640 160 470 210 640Z M280 640 340 410 400 640Z M360 640 430 340 500 640Z"/></g><path fill="#234C57" opacity=".9" d="M0 590Q64 540 128 586T260 582T390 573T480 565V640H0Z"/>' +
    '</svg>' +
    '<span class="sq-rpg-forest-fog"></span>' +
    '<span class="sq-rpg-forest-firefly sq-rpg-forest-firefly--one"></span>' +
    '<span class="sq-rpg-forest-firefly sq-rpg-forest-firefly--two"></span>' +
    '<span class="sq-rpg-forest-firefly sq-rpg-forest-firefly--three"></span>' +
    '<span class="sq-rpg-forest-firefly sq-rpg-forest-firefly--four"></span>' +
    '<span class="sq-rpg-forest-firefly sq-rpg-forest-firefly--five"></span>' +
  '</div>';
}
const formatDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
};

function sectionMessage(label, state, key) {
  if (state.status === 'loading') return `<div class="sq-student-skeleton" role="status" aria-busy="true" aria-label="Memuat ${escapeAttribute(label)}"><i></i><i></i><i></i></div>`;
  if (state.status === 'error') return `<div class="sq-student-empty sq-student-empty--error" role="alert"><span aria-hidden="true">!</span><p>${escapeHTML(state.error || `${label} belum dapat dimuat.`)}</p><button type="button" class="sq-student-retry" data-dashboard-retry="${escapeAttribute(key)}">Coba lagi</button></div>`;
  return '';
}

function renderActivity(activities) {
  return (activities || []).slice(0, 5).map((activity) => ({
    id: activity.id,
    kind: activity.activityType === 'material' ? 'Materi selesai' : activity.activityType === 'quiz' ? (activity.status === 'passed' ? 'Kuis lulus' : 'Kuis dikerjakan') : (activity.status === 'passed' ? 'Tantangan lulus' : 'Tantangan dikerjakan'),
    title: activity.title || activity.relatedTitle || 'Aktivitas belajar',
    date: activity.occurredAt,
    xp: null,
    icon: activity.activityType === 'material' ? '✓' : activity.activityType === 'quiz' ? 'Q' : '✦'
  }));
}

function getContinueTarget(chapters, progress) {
  const chaptersById = new Map((chapters || []).map((chapter) => [Number(chapter.id), chapter]));
  const completed = [];
  for (const chapterProgress of progress?.materials || []) {
    for (const lesson of chapterProgress.subchapters || []) {
      if (lesson.isCompleted) completed.push({ chapterProgress, lesson });
    }
  }
  completed.sort((a, b) => (new Date(b.lesson.completedAt || 0).getTime() || 0) - (new Date(a.lesson.completedAt || 0).getTime() || 0));
  if (completed.length) {
    const latest = completed[0];
    const chapter = chaptersById.get(latest.chapterProgress.chapterId);
    return {
      chapter,
      chapterProgress: latest.chapterProgress,
      lesson: latest.lesson,
      label: 'Lanjutkan dari subbab terakhir yang kamu tandai selesai'
    };
  }
  const firstChapter = chapters?.[0];
  const firstProgress = progress?.materials?.find((item) => item.chapterId === Number(firstChapter?.id));
  return firstChapter ? {
    chapter: firstChapter,
    chapterProgress: firstProgress,
    lesson: firstProgress?.subchapters?.[0] || null,
    label: 'Mulai dari materi yang tersedia di katalog'
  } : null;
}

function renderChapterCard(chapter, progress) {
  const completed = safeNumber(progress?.completedLessons);
  const total = safeNumber(progress?.totalLessons);
  const percent = safeNumber(progress?.percentage);
  const progressText = progress
    ? `${completed} dari ${total} subbab selesai`
    : 'Progres belum tersedia';
  const percentMarkup = progress && total > 0
    ? `<div class="sq-student-mini-progress" role="progressbar" aria-label="Progres ${escapeAttribute(chapter.title)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><span style="width:${Math.min(percent, 100)}%"></span></div>`
    : '';
  const order = Number(chapter.chapterOrder) > 0 ? String(chapter.chapterOrder).padStart(2, '0') : '✧';
  return `<article class="sq-student-material-card" data-search-item data-search-group="materials" data-search-text="${escapeAttribute(`${chapter.title} ${chapter.description || ''}`.toLowerCase())}">
    <span class="sq-student-material-clip" aria-hidden="true"></span>
    <a class="sq-student-material-art sq-student-material-art--${materialTheme(chapter.title)}" href="${materialPath(chapter.title)}" data-dashboard-route aria-label="Buka materi ${escapeAttribute(chapter.title)}"><span>${order}</span>${renderMaterialArtwork(materialTheme(chapter.title))}</a>
    <div class="sq-student-material-copy"><span class="sq-student-eyebrow">${Number(chapter.chapterOrder) > 0 ? `BAB ${Number(chapter.chapterOrder)}` : 'MATERI IPA'}</span><h3>${escapeHTML(chapter.title)}</h3><p>${escapeHTML(chapter.description || 'Materi ini tersedia di katalog belajar SciQuest7.')}</p>${percentMarkup}<small>${progressText}</small><a class="sq-student-text-link" href="${materialPath(chapter.title)}" data-dashboard-route>Pelajari materi <span aria-hidden="true">↗</span></a></div>
  </article>`;
}

function renderActivityList(activity) {
  if (!activity.length) return `<div class="sq-student-empty"><span aria-hidden="true">✧</span><h3>Your exploration starts here!</h3><p>Belum ada aktivitas belajar yang tercatat. Mulai dari satu materi untuk membuka jurnal eksplorasimu.</p><a class="sq-student-text-link" href="/materi" data-dashboard-route>Jelajahi materi <span aria-hidden="true">↗</span></a></div>`;
  return `<ol class="sq-student-activity-list">${activity.map((item) => `<li><span class="sq-student-activity-icon" aria-hidden="true">${escapeHTML(item.icon)}</span><div class="sq-student-activity-copy"><strong>${escapeHTML(item.title)}</strong><span>${escapeHTML(item.kind)}${item.date ? ` · ${escapeHTML(formatDate(item.date))}` : ''}</span></div>${item.xp !== null ? `<b>+${item.xp} XP</b>` : ''}</li>`).join('')}</ol>`;
}

export function renderPage({ state, navigate }) {
  let root;
  let active = true;
  let drawerOpen = false;
  let query = '';
  let dashboardSplash = null;
  let splashExitTimeline = null;
  let splashDismissed = false;
  let welcomeIntroPlayed = false;
  const parts = {
    profile: { status: 'loading', value: null, error: '' },
    progress: { status: 'loading', value: null, error: '' },
    rewards: { status: 'loading', value: null, error: '' },
    materials: { status: 'loading', value: null, error: '' },
    challenge: { status: 'loading', value: null, error: '' },
    activities: { status: 'loading', value: null, error: '' }
  };

  const authUser = () => state?.getState?.().auth?.user || state?.getCurrentUser?.() || {};
  const challengeLoader = async () => {
    const progress = parts.progress.value;
    if (!progress) throw new Error('Progres belajar belum dapat dibaca.');
    const candidates = (progress.materials || [])
      .flatMap((chapter) => (chapter.subchapters || []).map((lesson) => ({ chapter, lesson })))
      .sort((a, b) => Number(a.lesson.isCompleted) - Number(b.lesson.isCompleted));
    let lastFailure = null;
    for (let index = 0; index < candidates.length; index += 4) {
      const batch = candidates.slice(index, index + 4);
      const results = await Promise.allSettled(batch.map(({ lesson }) => getChallengeBySubchapterId(lesson.subchapterId)));
      const found = results.find((result) => result.status === 'fulfilled' && result.value);
      if (found) {
        const challenge = found.value;
        const attempt = await getLatestChallengeAttempt(challenge.id);
        const candidate = candidates.find(({ lesson }) => Number(lesson.subchapterId) === Number(challenge.subchapterId));
        return { challenge, attempt, lesson: candidate?.lesson, chapter: candidate?.chapter };
      }
      const failure = results.find((result) => result.status === 'rejected');
      if (failure) lastFailure = failure.reason;
    }
    if (lastFailure) throw lastFailure;
    return null;
  };

  const loaders = {
    profile: () => getMyProfile(),
    progress: () => getMyProgress(),
    rewards: () => getXPTransactions({ limit: 5 }),
    materials: () => getAllChapters(),
    challenge: challengeLoader,
    activities: () => getLearningActivityHistory({ limit: 10 })
  };

  const renderSidebarItems = () => `
    <a class="sq-student-nav-link is-active" href="/dashboard/siswa" data-dashboard-route aria-current="page"><span>⌂</span><b>Dashboard</b></a>
    <a class="sq-student-nav-link" href="/materi" data-dashboard-route><span>◈</span><b>Materi Belajar</b></a>
    <a class="sq-student-nav-link" href="/tantangan" data-dashboard-route><span>✧</span><b>Ekspedisi Sains</b></a>
    <a class="sq-student-nav-link" href="/progres" data-dashboard-route><span>▤</span><b>Progres Belajar</b></a>
    <a class="sq-student-nav-link" href="/profil" data-dashboard-route><span>◎</span><b>Profil Saya</b></a>
    <button class="sq-student-nav-link sq-student-logout" type="button" data-dashboard-logout><span>↗</span><b>Logout</b></button>`;

  const prefersReducedMotion = () =>
    document.documentElement.dataset.sqMotion === 'off' ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

  const syncDashboardSplash = () => {
    if (!dashboardSplash) return;
    const stateUser = authUser();
    const profile = parts.profile.value?.user || parts.profile.value || {};
    const name = profile.name || stateUser.name || 'Explorer';
    const summary = parts.rewards.value?.summary;
    const progress = parts.progress.value;
    const hasRewards = parts.rewards.status === 'success';
    const level = hasRewards ? (safeNumber(summary?.level) || 1) : null;
    const totalXP = safeNumber(summary?.totalXP);
    const currentLevelXP = safeNumber(summary?.currentLevelXP);
    const nextLevelXP = Math.max(1, safeNumber(summary?.nextLevelXP) || 100);
    const xpPercent = Math.min(100, (currentLevelXP / nextLevelXP) * 100);
    const completed = safeNumber(progress?.completedLessons);
    const total = safeNumber(progress?.totalLessons);

    const nameNode = dashboardSplash.querySelector('[data-sq-splash-name]');
    const playerNameNode = dashboardSplash.querySelector('[data-sq-splash-player-name]');
    const levelNode = dashboardSplash.querySelector('[data-sq-splash-level]');
    const xpNode = dashboardSplash.querySelector('[data-sq-splash-xp]');
    const xpCaption = dashboardSplash.querySelector('[data-sq-splash-xp-caption]');
    const xpFill = dashboardSplash.querySelector('[data-sq-splash-ring]');
    const lessonsNode = dashboardSplash.querySelector('[data-sq-splash-lessons]');
    const statusNode = dashboardSplash.querySelector('[data-sq-splash-status]');
    const badgeNode = dashboardSplash.querySelector('[data-sq-splash-badges]');

    if (nameNode) nameNode.textContent = name;
    if (playerNameNode) playerNameNode.textContent = name;
    if (levelNode) levelNode.textContent = hasRewards ? 'LEVEL ' + String(level).padStart(2, '0') : parts.rewards.status === 'error' ? 'LEVEL —' : 'LEVEL …';
    if (xpNode) xpNode.textContent = parts.rewards.status === 'success' ? totalXP.toLocaleString('id-ID') + ' XP' : parts.rewards.status === 'error' ? 'XP belum tersedia' : 'Menyinkronkan…';
    if (xpCaption) xpCaption.textContent = parts.rewards.status === 'success' ? currentLevelXP.toLocaleString('id-ID') + ' / ' + nextLevelXP.toLocaleString('id-ID') + ' XP' : parts.rewards.status === 'error' ? 'Data XP belum tersedia' : 'Menghitung pengalaman…';
    if (xpFill) xpFill.style.setProperty('--sq-splash-xp-fill', (parts.rewards.status === 'success' ? xpPercent : 0) + '%');
    if (lessonsNode) lessonsNode.textContent = parts.progress.status === 'success' ? completed + ' / ' + total + ' subbab tuntas' : parts.progress.status === 'error' ? 'Progres belum tersedia' : 'Menyinkronkan…';
    if (badgeNode) {
      const filled = parts.progress.status === 'success' ? Math.min(5, completed) : 0;
      const stars = Array.from({ length: 5 }, (_, index) => '<span class="sq-student-splash-heart ' + (index < filled ? 'is-active' : 'is-muted') + '" aria-hidden="true">★</span>').join('');
      const caption = parts.progress.status === 'loading' ? 'Menyinkronkan subbab…' : parts.progress.status === 'error' ? 'Lencana belum tersedia' : completed + ' subbab tuntas';
      badgeNode.innerHTML = stars + '<small class="sq-student-splash-heart-count">' + caption + '</small>';
    }
    if (statusNode) statusNode.textContent = parts.rewards.status === 'success' ? 'PLAYER PROFILE · TERSINKRON' : parts.rewards.status === 'error' ? 'PLAYER PROFILE · XP OFFLINE' : 'MENYIAPKAN PLAYER PROFILE';
  };

  const playWelcomeEntrance = () => {
    if (!root || welcomeIntroPlayed) return;
    welcomeIntroPlayed = true;
    const steps = Array.from(root.querySelectorAll('[data-sq-welcome-step]'));
    const mascot = root.querySelector('.sq-student-hero-art .sq-student-mascot');
    const dialog = root.querySelector('.sq-student-hero-dialog');
    const xpFill = root.querySelector('.sq-student-hero-xp-fill');
    const characterProfile = root.querySelector('.sq-student-hero-card-profile');
    const characterHexes = root.querySelectorAll('.sq-student-hero-side-hexes a, .sq-student-hero-bottom-hexes a');
    if (prefersReducedMotion()) {
      gsap.set(steps, { clearProps: 'all' });
      if (mascot) gsap.set(mascot, { clearProps: 'all' });
      if (dialog) gsap.set(dialog, { clearProps: 'all' });
      if (xpFill) gsap.set(xpFill, { clearProps: 'all' });
      if (characterProfile) gsap.set(characterProfile, { clearProps: 'all' });
      if (characterHexes.length) gsap.set(characterHexes, { clearProps: 'all' });
      return;
    }

    gsap.killTweensOf(steps);
    gsap.set(steps, { autoAlpha: 0, y: -64, scale: 0.965, filter: 'blur(9px)' });
    const timeline = gsap.timeline({ defaults: { overwrite: 'auto' } });
    steps.forEach((step, index) => {
      const position = index === 0 ? 0 : '-=' + (index === 1 ? 0.3 : 0.32);
      timeline.to(step, {
        autoAlpha: 1, y: 0, scale: 1, filter: 'blur(0px)',
        duration: index === 1 ? 0.82 : 0.62,
        ease: index === 1 ? 'elastic.out(1, 0.62)' : 'back.out(1.75)',
        clearProps: 'filter,transform'
      }, position);
    });
    if (characterProfile) {
      timeline.fromTo(characterProfile, { autoAlpha: 0, y: 12 }, {
        autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out', clearProps: 'transform'
      }, 0.1);
    }
    if (mascot) {
      timeline.fromTo(mascot,
        { autoAlpha: 0, y: 34, scale: 0.78, rotation: 7 },
        { autoAlpha: 1, y: 0, scale: 1, rotation: 0, duration: 1.05, ease: 'elastic.out(1, 0.58)', clearProps: 'filter,transform' },
        0.16
      );
    }
    if (characterHexes.length) {
      timeline.fromTo(characterHexes, { autoAlpha: 0, y: 12, scale: 0.78 }, {
        autoAlpha: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.075, ease: 'back.out(1.7)', clearProps: 'transform'
      }, 0.45);
    }
    if (dialog) {
      timeline.fromTo(dialog, { autoAlpha: 0, x: 38, filter: 'blur(9px)' }, {
        autoAlpha: 1, x: 0, filter: 'blur(0px)', duration: 0.72, ease: 'power3.out', clearProps: 'filter,transform'
      }, 0.2);
    }
    if (xpFill) timeline.fromTo(xpFill, { scaleY: 0, transformOrigin: 'bottom center' }, {
      scaleY: 1, duration: 0.9, ease: 'power2.out', clearProps: 'transform'
    }, 0.48);
    if (mascot) gsap.to(mascot, { y: -7, duration: 3.1, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.1 });
  };

  const dismissDashboardSplash = ({ skip = false } = {}) => {
    if (!dashboardSplash || splashDismissed) return;
    splashDismissed = true;
    const splash = dashboardSplash;
    const focusTarget = root?.querySelector('#sq-student-title');
    if (prefersReducedMotion()) {
      splash.remove();
      dashboardSplash = null;
      document.documentElement.classList.remove('sq-student-splash-open');
      window.sqLenis?.start?.();
      playWelcomeEntrance();
      focusTarget?.setAttribute('tabindex', '-1');
      focusTarget?.focus({ preventScroll: true });
      return;
    }

    playWelcomeEntrance();
    splashExitTimeline?.kill();
    splashExitTimeline = gsap.timeline({
      defaults: { ease: 'power3.inOut' },
      onComplete: () => {
        splash.remove();
        if (dashboardSplash === splash) dashboardSplash = null;
        document.documentElement.classList.remove('sq-student-splash-open');
        window.sqLenis?.start?.();
        focusTarget?.setAttribute('tabindex', '-1');
        focusTarget?.focus({ preventScroll: true });
      }
    });
    splashExitTimeline.to(splash, {
      autoAlpha: 0,
      yPercent: skip ? -70 : -100,
      scale: skip ? 0.985 : 0.96,
      duration: skip ? 0.42 : 0.72
    });
  };


  const mountDashboardSplash = () => {
    if (dashboardSplash || !document.body) return;
    const splash = document.createElement('section');
    splash.className = 'sq-student-splash';
    splash.dataset.sqDashboardSplash = '';
    splash.setAttribute('role', 'dialog');
    splash.setAttribute('aria-modal', 'true');
    splash.setAttribute('aria-labelledby', 'sq-student-splash-title');
    splash.innerHTML = [
      '<div class="sq-student-splash-aurora" aria-hidden="true"></div>',
      '<div class="sq-student-splash-stars" aria-hidden="true"></div>',
      '<div class="sq-student-splash-card">',
        '<header class="sq-student-splash-topbar">',
          '<span class="sq-student-splash-brand"><b>S7</b><span>SCIQUEST <strong>7</strong><small>SCIENCE ADVENTURE</small></span></span>',
          '<span class="sq-student-splash-status"><i></i><span data-sq-splash-status>MENYIAPKAN PLAYER PROFILE</span></span>',
        '</header>',
        '<main class="sq-student-splash-main">',
          '<section class="sq-student-splash-copy" aria-label="Selamat datang kembali">',
            '<p class="sq-student-splash-kicker"><span>✦</span> YOUR NEXT DISCOVERY STARTS HERE</p>',
            '<p class="sq-student-splash-overline">MISSION CONTROL · PLAYER ENTRY</p>',
            '<div class="sq-rpg-scan-wrap sq-student-splash-title-wrap"><h2 id="sq-student-splash-title">Welcome back,<br><em data-sq-splash-name>Explorer</em>!</h2></div>',
            '<p class="sq-student-splash-description">Setiap rasa ingin tahu membuka dunia baru. Siapkan dirimu untuk menemukan, mencoba, dan mengumpulkan pengalaman sains.</p>',
            '<div class="sq-student-splash-mission-tags" aria-label="Area petualangan">',
              '<span><i>01</i> DISCOVER</span><span><i>02</i> EXPERIMENT</span><span><i>03</i> LEVEL UP</span>',
            '</div>',
            '<div class="sq-student-splash-actions">',
              '<button type="button" class="sq-student-splash-start" data-sq-splash-start><span class="sq-student-splash-start-icon" aria-hidden="true">▶</span><span>MULAI PETUALANGAN</span><b aria-hidden="true">↗</b></button>',
              '<button type="button" class="sq-student-splash-skip" data-sq-splash-skip>Lewati intro <span aria-hidden="true">↗</span></button>',
            '</div>',
          '</section>',
          '<section class="sq-student-splash-player" aria-label="Kartu karakter penjelajah">',
            renderCharacterForest('sq-student-splash-scene'),
            '<div class="sq-student-splash-player-vignette" aria-hidden="true"></div>',
            '<div class="sq-student-splash-xp-rail" aria-label="Progres XP menuju level berikutnya">',
              '<span class="sq-student-splash-xp-star" aria-hidden="true">★</span>',
              '<span class="sq-student-splash-xp-track"><i data-sq-splash-ring class="sq-student-splash-xp-fill" style="--sq-splash-xp-fill:0%"></i></span>',
              '<small>XP</small>',
            '</div>',
            '<div class="sq-student-splash-player-info">',
              '<div class="sq-student-splash-heart-row" data-sq-splash-badges aria-label="Bintang dari subbab yang tuntas">',
                '<span class="sq-student-splash-heart is-muted" aria-hidden="true">★</span><span class="sq-student-splash-heart is-muted" aria-hidden="true">★</span><span class="sq-student-splash-heart is-muted" aria-hidden="true">★</span><span class="sq-student-splash-heart is-muted" aria-hidden="true">★</span><span class="sq-student-splash-heart is-muted" aria-hidden="true">★</span><small class="sq-student-splash-heart-count">Menyinkronkan…</small>',
              '</div>',
              '<strong class="sq-student-splash-player-name" data-sq-splash-player-name>Explorer</strong>',
              '<div class="sq-student-splash-player-level"><span data-sq-splash-level>LEVEL …</span><b data-sq-splash-xp>Menyinkronkan…</b></div>',
              '<small class="sq-student-splash-xp-caption" data-sq-splash-xp-caption>Menyiapkan pengalaman…</small>',
              '<small class="sq-student-splash-lessons" data-sq-splash-lessons>Menyinkronkan…</small>',
            '</div>',
            '<div class="sq-student-splash-character-stage" data-sq-mascot-stage="splash">',
              '<span class="sq-student-splash-stage-platform" aria-hidden="true"></span>',
              '<img class="sq-student-splash-mascot sq-mascot-motion--float" src="' + escapeAttribute(mascotImage) + '" alt="Lumi, maskot SciQuest 7, siap menemanimu menjelajah dunia sains" data-sq-mascot-motion="float">',
              '<span class="sq-student-splash-character-caption">LUMI · YOUR GUIDE</span>',
            '</div>',
            '<nav class="sq-student-splash-side-hexes" aria-label="Shortcut dunia sains">',
              '<a class="sq-student-splash-mini-hex" href="/materi" data-dashboard-route data-sq-splash-hex aria-label="Buka Materi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5c3.1-.9 5.7-.6 8 1.1 2.3-1.7 4.9-2 8-1.1v13c-3.1-.9-5.7-.6-8 1.1-2.3-1.7-4.9-2-8-1.1zM12 6.6v13"/></svg><small>Materi</small></a>',
              '<a class="sq-student-splash-mini-hex" href="/tantangan" data-dashboard-route data-sq-splash-hex aria-label="Buka Tantangan"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.3 5.1L20 10l-5.7 1.9L12 17l-2.3-5.1L4 10l5.7-1.9zM18.5 16l1 2.1 2.1 1-2.1 1-1 2.1-1-2.1-2.1-1 2.1-1z"/></svg><small>Tantangan</small></a>',
              '<a class="sq-student-splash-mini-hex" href="/expedition" data-dashboard-route data-sq-splash-hex aria-label="Buka Ekspedisi"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="m15.8 8.2-2.4 5.2-5.2 2.4 2.4-5.2z"/></svg><small>Ekspedisi</small></a>',
            '</nav>',
            '<nav class="sq-student-splash-bottom-hexes" aria-label="Menu karakter">',
              '<a class="sq-student-splash-hex" href="/profil" data-dashboard-route data-sq-splash-hex aria-label="Buka Profil"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.3"/><path d="M5 20c.6-3.3 3-5 7-5s6.4 1.7 7 5"/></svg><small>Profil</small></a>',
              '<a class="sq-student-splash-hex" href="/materi" data-dashboard-route data-sq-splash-hex aria-label="Buka Koleksi Materi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5c3-.8 5.7-.5 8 1.2 2.3-1.7 5-2 8-1.2v13c-3-.8-5.7-.5-8 1.2-2.3-1.7-5-2-8-1.2zM12 6.7v13"/></svg><small>Koleksi</small></a>',
              '<button type="button" class="sq-student-splash-hex sq-student-splash-hex--feature" data-sq-splash-start data-sq-splash-hex aria-label="Mulai petualangan"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.2 2.8c.7 4.2-2.6 5.2-1.8 8.1.5 1.6 1.8 1.9 2.5 1 .8-1 .5-2.1.3-2.8 3.4 2.3 4.7 5 3.7 8.1-.8 2.6-3.1 4.1-6 4.1-3.5 0-6.1-2.3-6.1-5.6 0-2.1 1.2-4 3.2-5.6-.1 2.3.3 3.5 1.4 3.9-1-4.1.1-7.8 2.8-11.2z"/></svg><small>Mulai</small></button>',
              '<a class="sq-student-splash-hex" href="/progres" data-dashboard-route data-sq-splash-hex aria-label="Buka Progres"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5h16M6.5 16V10M12 16V5M17.5 16v-8"/></svg><small>Progres</small></a>',
              '<a class="sq-student-splash-hex" href="/progres" data-dashboard-route data-sq-splash-hex aria-label="Lihat penghargaan dan XP"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.4 5 5.5.8-4 3.9.9 5.5-4.8-2.6-4.8 2.6.9-5.5-4-3.9 5.5-.8z"/></svg><small>Reward</small></a>',
            '</nav>',
          '</section>',
        '</main>',
        '<footer class="sq-student-splash-footer"><span>SCIQUEST 7 · INTERACTIVE SCIENCE WORLD</span><span>STAY CURIOUS. KEEP DISCOVERING.</span></footer>',
      '</div>'
    ].join('');
    document.body.append(splash);
    dashboardSplash = splash;
    document.documentElement.classList.add('sq-student-splash-open');
    window.sqLenis?.stop?.();

    const startButtons = Array.from(splash.querySelectorAll('[data-sq-splash-start]'));
    const primaryStartButton = startButtons[0];
    const skipButton = splash.querySelector('[data-sq-splash-skip]');
    startButtons.forEach((button) => button.addEventListener('click', () => dismissDashboardSplash()));
    skipButton?.addEventListener('click', () => dismissDashboardSplash({ skip: true }));
    splash.addEventListener('click', (event) => {
      const route = event.target.closest('[data-dashboard-route]');
      if (!route) return;
      event.preventDefault();
      const destination = route.getAttribute('href');
      dismissDashboardSplash({ skip: true });
      if (typeof navigate === 'function') navigate(destination);
    });
    splash.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        dismissDashboardSplash({ skip: true });
        return;
      }
      if (event.key === 'Tab') {
        const hexControls = Array.from(splash.querySelectorAll('[data-sq-splash-hex]'));
        const focusOrder = [primaryStartButton, ...hexControls, skipButton].filter((item) => item && !item.disabled);
        if (!focusOrder.length) return;
        const currentIndex = focusOrder.indexOf(document.activeElement);
        const nextIndex = event.shiftKey
          ? (currentIndex <= 0 ? focusOrder.length - 1 : currentIndex - 1)
          : (currentIndex < 0 || currentIndex === focusOrder.length - 1 ? 0 : currentIndex + 1);
        event.preventDefault();
        focusOrder[nextIndex].focus();
      }
    });
    syncDashboardSplash();

    if (prefersReducedMotion()) {
      splash.classList.add('is-static');
    } else {
      const card = splash.querySelector('.sq-student-splash-card');
      const copy = splash.querySelector('.sq-student-splash-copy');
      const player = splash.querySelector('.sq-student-splash-player');
      const mascot = splash.querySelector('.sq-student-splash-mascot');
      const xpFill = splash.querySelector('.sq-student-splash-xp-fill');
      const stars = splash.querySelectorAll('.sq-student-splash-heart');
      const hexes = splash.querySelectorAll('.sq-student-splash-hex, .sq-student-splash-mini-hex');
      const timeline = gsap.timeline({ defaults: { overwrite: 'auto' } });
      timeline.fromTo(card, { autoAlpha: 0, filter: 'blur(12px)', scale: .985 }, {
        autoAlpha: 1, filter: 'blur(0px)', scale: 1, duration: .78, ease: 'power3.out', clearProps: 'filter,transform'
      });
      timeline.fromTo(copy, { autoAlpha: 0, x: -24, y: 16 }, {
        autoAlpha: 1, x: 0, y: 0, duration: .68, ease: 'power3.out', clearProps: 'transform'
      }, .12);
      timeline.fromTo(player, { autoAlpha: 0, y: 26, scale: .96, filter: 'blur(8px)' }, {
        autoAlpha: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: .82, ease: 'back.out(1.35)', clearProps: 'filter,transform'
      }, .18);
      timeline.fromTo(xpFill, { scaleY: 0, transformOrigin: 'bottom center' }, {
        scaleY: 1, duration: .95, ease: 'power2.out', clearProps: 'transform'
      }, .52);
      timeline.fromTo(mascot, { autoAlpha: 0, y: 42, scale: .88 }, {
        autoAlpha: 1, y: 0, scale: 1, duration: .9, ease: 'elastic.out(1,.58)', clearProps: 'transform'
      }, .36);
      timeline.fromTo(stars, { autoAlpha: .25, scale: .6 }, {
        autoAlpha: 1, scale: 1, duration: .35, stagger: .075, ease: 'back.out(2)', clearProps: 'transform'
      }, .62);
      timeline.fromTo(hexes, { autoAlpha: 0, y: 12, scale: .76 }, {
        autoAlpha: 1, y: 0, scale: 1, duration: .42, stagger: .065, ease: 'back.out(1.7)', clearProps: 'transform'
      }, .82);
      if (mascot) gsap.to(mascot, { y: -7, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.25 });
    }
    primaryStartButton?.focus({ preventScroll: true });
  };

  const render = () => {
    if (!root) return;
    const stateUser = authUser();
    const profileState = parts.profile;
    const profile = profileState.value?.user || profileState.value || null;
    const name = profile?.name || stateUser.name || 'Explorer';
    const email = profile?.email || stateUser.email || '';
    const initial = String(name).trim().charAt(0).toUpperCase() || 'S';
    const progressState = parts.progress;
    const progress = progressState.value;
    const materialsState = parts.materials;
    const materials = materialsState.value || [];
    const progressMap = new Map((progress?.materials || []).map((item) => [Number(item.chapterId), item]));
    const rewardsState = parts.rewards;
    const rewards = rewardsState.value;
    const xp = rewards?.summary;
    const xpProgressPercent = Math.min(100, (safeNumber(xp?.currentLevelXP) / Math.max(1, safeNumber(xp?.nextLevelXP) || 100)) * 100);
    const transactions = rewards?.transactions || [];
    const activity = renderActivity(parts.activities.value?.activities);
    const completedLessons = safeNumber(progress?.completedLessons);
    const totalLessons = safeNumber(progress?.totalLessons);
    const percentage = safeNumber(progress?.completionPercentage);
    const completedChapters = safeNumber(progress?.completedMaterials);
    const continueTarget = getContinueTarget(materials, progress);
    const challenge = parts.challenge.value;
    const challengeMarkup = sectionMessage('tantangan', parts.challenge, 'challenge') || (challenge
      ? `<article class="sq-student-challenge-card"><span class="sq-student-challenge-art" aria-hidden="true">✦</span><div><span class="sq-student-eyebrow">TANTANGAN DALAM MATERI</span><h3>${escapeHTML(challenge.challenge.title)}</h3><p>${escapeHTML(challenge.chapter?.title || '')}${challenge.lesson?.title ? ` · ${escapeHTML(challenge.lesson.title)}` : ''}</p><div class="sq-student-challenge-meta"><span>Reward dari sistem · ${safeNumber(challenge.challenge.xpReward)} XP</span><span>${challenge.attempt ? (challenge.attempt.passed ? 'Sudah lulus' : 'Pernah mencoba') : 'Belum dicoba'}</span></div><a class="sq-student-button sq-student-button--light" href="${materialPath(challenge.chapter?.title)}" data-dashboard-route>Buka materi tantangan <span aria-hidden="true">↗</span></a></div></article>`
      : `<div class="sq-student-empty"><span aria-hidden="true">✦</span><h3>Tantangan ada di dalam materi</h3><p>Belum ada tantangan yang dapat ditampilkan dari subbab akunmu. Buka katalog materi untuk melihat tantangan yang tersedia.</p><a class="sq-student-text-link" href="/materi" data-dashboard-route>Buka katalog materi <span aria-hidden="true">↗</span></a></div>`);

    root.innerHTML = `
      <div class="sq-student-layout sq-route-motion-target ${drawerOpen ? 'is-drawer-open' : ''}">
        <button class="sq-student-backdrop" type="button" data-dashboard-close aria-label="Tutup menu"></button>
        <aside class="sq-student-sidebar" aria-label="Menu dashboard siswa">
          <a class="sq-student-brand" href="/dashboard/siswa" data-dashboard-route><span class="sq-student-brand-mark">S7</span><span>SciQuest<span>7</span></span></a>
          <p class="sq-student-nav-caption">MY LEARNING SPACE</p>
          <nav class="sq-student-nav">${renderSidebarItems()}</nav>
          <div class="sq-student-sidebar-note"><span>✧</span><p>Stay curious.<br/><em>Keep discovering.</em></p></div>
          <div class="sq-student-sidebar-user"><span class="sq-student-avatar">${escapeHTML(initial)}</span><div><strong>${escapeHTML(name)}</strong><small>${escapeHTML(email || 'Akun siswa')}</small></div></div>
        </aside>
        <div class="sq-student-main">
          <header class="sq-student-topbar"><button class="sq-student-menu-toggle" type="button" data-dashboard-toggle aria-expanded="${drawerOpen}" aria-label="${drawerOpen ? 'Tutup' : 'Buka'} menu siswa"><span></span><span></span><span></span></button><div class="sq-student-breadcrumb"><span>MY LEARNING SPACE</span><b>/</b><strong>Dashboard</strong></div><label class="sq-student-search"><span aria-hidden="true">⌕</span><input type="search" data-dashboard-search placeholder="Cari materi atau ekspedisi…" value="${escapeAttribute(query)}" aria-label="Cari materi atau kuis"></label><div class="sq-student-top-user"><span class="sq-student-xp-pill">✦ <strong>${rewardsState.status === 'success' ? `${safeNumber(xp?.totalXP)} XP` : rewardsState.status === 'error' ? 'XP —' : 'XP …'}</strong></span><span class="sq-student-avatar">${escapeHTML(initial)}</span><div><strong>${escapeHTML(name)}</strong><small>Siswa</small></div><a href="/profil" data-dashboard-route class="sq-student-profile-chevron" aria-label="Buka profil">⌄</a></div></header>
          <div class="sq-student-content">
            <section class="sq-student-hero sq-student-hero--welcome" aria-labelledby="sq-student-title" data-sq-dashboard-welcome>
              <div class="sq-student-hero-art" data-sq-mascot-stage="primary">
                ${renderCharacterForest('sq-student-hero-scene')}
                <div class="sq-student-hero-card-vignette" aria-hidden="true"></div>
                <span class="sq-mascot-nameplate" aria-label="Lumi, maskot utama SciQuest 7">LUMI · PLAYER GUIDE</span>
                <div class="sq-student-hero-card-profile">
                  <div class="sq-student-hero-card-stars" aria-label="Bintang dari subbab tuntas">
                    ${Array.from({ length: 5 }, (_, index) => '<span class="' + (progressState.status === 'success' && index < Math.min(5, completedLessons) ? 'is-active' : 'is-muted') + '" aria-hidden="true">★</span>').join('')}
                  </div>
                  <strong>${escapeHTML(name)}</strong>
                  <small>${rewardsState.status === 'success' ? 'LEVEL ' + (safeNumber(xp?.level) || 1) : rewardsState.status === 'error' ? 'LEVEL —' : 'LEVEL …'}</small>
                </div>
                <div class="sq-student-hero-xp-rail" aria-label="Progres XP menuju level berikutnya">
                  <span class="sq-student-hero-xp-star" aria-hidden="true">★</span>
                  <span class="sq-student-hero-xp-track"><i class="sq-student-hero-xp-fill" style="height:${rewardsState.status === 'success' ? xpProgressPercent : 0}%"></i></span>
                  <small>XP</small>
                </div>
                <img class="sq-student-mascot sq-mascot-motion--float" src="${mascotImage}" alt="Lumi, maskot utama SciQuest 7, menyambut ${escapeAttribute(name)} untuk belajar hari ini" data-sq-mascot-motion="float">
                <span class="sq-student-bubble sq-student-bubble--one" aria-hidden="true"></span>
                <span class="sq-student-bubble sq-student-bubble--two" aria-hidden="true"></span>
                <span class="sq-student-bubble sq-student-bubble--three" aria-hidden="true"></span>
                <nav class="sq-student-hero-side-hexes" aria-label="Shortcut dunia sains">
                  <a href="/materi" data-dashboard-route aria-label="Buka Materi"><span aria-hidden="true">▤</span><small>Materi</small></a>
                  <a href="/tantangan" data-dashboard-route aria-label="Buka Tantangan"><span aria-hidden="true">✦</span><small>Tantangan</small></a>
                  <a href="/expedition" data-dashboard-route aria-label="Buka Ekspedisi"><span aria-hidden="true">⌖</span><small>Ekspedisi</small></a>
                </nav>
                <nav class="sq-student-hero-bottom-hexes" aria-label="Menu karakter">
                  <a href="/profil" data-dashboard-route aria-label="Buka Profil"><span aria-hidden="true">◎</span></a>
                  <a href="/materi" data-dashboard-route aria-label="Buka Koleksi Materi"><span aria-hidden="true">◈</span></a>
                  <a href="/progres" data-dashboard-route aria-label="Buka Progres"><span aria-hidden="true">▤</span></a>
                </nav>
                <span class="sq-student-hero-tag">SCIENCE EXPLORER · ${escapeHTML(String(profile?.role || stateUser.role || 'STUDENT').toUpperCase())}</span>
              </div>
              <div class="sq-student-hero-copy sq-student-hero-dialog">
                <p class="sq-student-eyebrow" data-sq-welcome-step="1">PLAYER PROFILE · WELCOME BACK</p>
                <div class="sq-rpg-scan-wrap sq-student-hero-title-wrap"><h1 id="sq-student-title" data-sq-welcome-step="2">Hello, <em>${escapeHTML(name)}</em>!</h1></div>
                <div class="sq-student-hero-chat">
                  <div class="sq-student-hero-chat-line"><span class="sq-student-hero-chat-avatar" aria-hidden="true">✦</span><p>Halo, ${escapeHTML(name)}! Siap menemukan sesuatu yang baru hari ini?</p></div>
                  <div class="sq-student-hero-chat-line sq-student-hero-chat-line--reply" data-sq-welcome-step="3"><p>${progressState.status === 'loading' ? 'Menyinkronkan progres belajarmu…' : progressState.status === 'error' ? 'Progres belajarmu belum dapat dimuat. Kamu tetap bisa menjelajahi katalog.' : completedLessons > 0 ? `Kamu sudah menuntaskan ${completedLessons} subbab. Lanjut ke ${escapeHTML(continueTarget?.lesson?.title || continueTarget?.chapter?.title || 'katalog materi')}?` : continueTarget ? `Belum ada subbab tuntas. Mulai dari ${escapeHTML(continueTarget.lesson?.title || continueTarget.chapter?.title || 'materi pertama')}?` : 'Materi belajarmu sedang disiapkan.'}</p></div>
                </div>
                <div class="sq-student-hero-progress-row">
                  <div class="sq-student-hero-achievements" aria-label="Lencana dari subbab yang selesai">
                    ${progressState.status === 'loading' ? '<span class="sq-student-hero-achievement-empty">Memuat lencana…</span>' : progressState.status === 'error' ? '<span class="sq-student-hero-achievement-empty">Lencana belum tersedia</span>' : completedLessons > 0 ? Array.from({ length: Math.min(5, completedLessons) }, () => '<span aria-hidden="true">★</span>').join('') + `<small>${completedLessons} subbab tuntas</small>` : '<span class="sq-student-hero-achievement-empty">Belum ada subbab tuntas</span>'}
                  </div>
                  <span class="sq-student-hero-xp-caption">${rewardsState.status === 'success' ? `${safeNumber(xp?.currentLevelXP).toLocaleString('id-ID')} / ${Math.max(1, safeNumber(xp?.nextLevelXP) || 100).toLocaleString('id-ID')} XP` : rewardsState.status === 'error' ? 'XP offline' : 'Menyinkronkan XP…'}</span>
                </div>
                <div class="sq-student-hero-preview">
                  <span class="sq-student-hero-preview-icon" aria-hidden="true">◈</span>
                  <span><small>${continueTarget ? 'LANJUTKAN PERJALANAN' : 'MATERI BERIKUTNYA'}</small><strong>${escapeHTML(continueTarget?.lesson?.title || continueTarget?.chapter?.title || (materialsState.status === 'loading' ? 'Menyinkronkan materi…' : 'Pilih materi dari katalog'))}</strong><em>${escapeHTML(continueTarget?.chapter?.title || (materialsState.status === 'error' ? 'Katalog belum dapat dimuat' : 'Koleksi belajar SciQuest 7'))}</em></span>
                </div>
                ${profileState.status === 'error' ? `<p class="sq-student-profile-alert" role="status">Detail profil belum dapat dimuat. Nama berasal dari sesi terverifikasi. <button type="button" data-dashboard-retry="profile">Coba lagi</button></p>` : ''}
                <div class="sq-student-hero-actions">
                  <a class="sq-student-button" href="${continueTarget?.chapter?.title ? materialPath(continueTarget.chapter.title) : '/materi'}" data-dashboard-route data-sq-welcome-step="4">Lanjutkan belajar <span aria-hidden="true">↗</span></a>
                  <a class="sq-student-hero-quick-link" href="/expedition" data-dashboard-route>Mulai ekspedisi <span aria-hidden="true">⌖</span></a>
                </div>
              </div>
              <span class="sq-student-hero-tape" aria-hidden="true"></span>
              <span class="sq-student-hero-orbit-glow" aria-hidden="true"></span>
            </section>

            <section class="sq-student-overview" id="sq-student-overview" aria-label="Ringkasan belajar">
              <article class="sq-student-stat sq-student-stat--xp"><span class="sq-student-stat-icon">✦</span><div><small>TOTAL EXPERIENCE</small>${rewardsState.status === 'loading' ? '<div class="sq-student-line-skeleton"></div>' : rewardsState.status === 'error' ? `<strong class="sq-student-stat-error">XP tidak tersedia</strong><button class="sq-student-inline-retry" data-dashboard-retry="rewards">Coba lagi</button>` : `<strong>${safeNumber(xp?.totalXP)} <span>XP</span></strong><p>${xp?.level ? `Level ${safeNumber(xp.level)}` : 'Tercatat di akunmu'}</p>`}</div><span class="sq-student-stat-decoration" aria-hidden="true">✧</span></article>
              <article class="sq-student-stat sq-student-stat--progress"><span class="sq-student-stat-icon">◌</span><div><small>LEARNING PROGRESS</small>${progressState.status === 'loading' ? '<div class="sq-student-line-skeleton"></div>' : progressState.status === 'error' ? `<strong class="sq-student-stat-error">Belum tersedia</strong><button class="sq-student-inline-retry" data-dashboard-retry="progress">Coba lagi</button>` : `<strong>${totalLessons > 0 ? `${percentage}%` : '—'}</strong><p>${totalLessons > 0 ? `${completedLessons} dari ${totalLessons} subbab selesai` : 'Materi belum tersedia'}</p>`}</div><span class="sq-student-stat-decoration" aria-hidden="true">◌</span></article>
              <article class="sq-student-stat sq-student-stat--chapters"><span class="sq-student-stat-icon">▤</span><div><small>COMPLETED WORLDS</small>${progressState.status === 'loading' ? '<div class="sq-student-line-skeleton"></div>' : progressState.status === 'error' ? `<strong class="sq-student-stat-error">Belum tersedia</strong><button class="sq-student-inline-retry" data-dashboard-retry="progress">Coba lagi</button>` : `<strong>${completedChapters}<span> / ${safeNumber(progress?.totalMaterials)}</span></strong><p>Bab yang telah diselesaikan</p>`}</div><span class="sq-student-stat-decoration" aria-hidden="true">✧</span></article>
            </section>

            <section class="sq-student-section sq-student-continue-section" aria-labelledby="sq-student-continue-title"><div class="sq-student-section-heading"><div><p class="sq-student-eyebrow">PICK UP YOUR JOURNEY</p><h2 id="sq-student-continue-title">Continue Your Exploration</h2></div><a href="/materi" data-dashboard-route class="sq-student-text-link">Semua materi <span aria-hidden="true">↗</span></a></div>
              ${materialsState.status === 'loading' || progressState.status === 'loading' ? '<div class="sq-student-skeleton sq-student-skeleton--feature" role="status" aria-busy="true"><i></i><i></i></div>' : materialsState.status === 'error' ? sectionMessage('materi', materialsState, 'materials') : progressState.status === 'error' ? sectionMessage('progres', progressState, 'progress') : continueTarget ? `<article class="sq-student-continue-card"><div class="sq-student-continue-art sq-student-continue-art--${materialTheme(continueTarget.chapter?.title)}"><span>SCIENCE JOURNEY</span>${renderExplorationArtwork()}</div><div class="sq-student-continue-copy"><span class="sq-student-eyebrow">${continueTarget.label === 'Mulai dari materi yang tersedia di katalog' ? 'YOUR FIRST DISCOVERY' : 'LAST COMPLETED SUBCHAPTER'}</span><h3>${escapeHTML(continueTarget.lesson?.title || continueTarget.chapter.title)}</h3><p>${escapeHTML(continueTarget.chapter?.title || '')}</p>${continueTarget.chapterProgress ? `<div class="sq-student-mini-progress" role="progressbar" aria-label="Progres ${escapeAttribute(continueTarget.chapter.title)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${safeNumber(continueTarget.chapterProgress.percentage)}"><span style="width:${Math.min(100, safeNumber(continueTarget.chapterProgress.percentage))}%"></span></div><small>${safeNumber(continueTarget.chapterProgress.completedLessons)} dari ${safeNumber(continueTarget.chapterProgress.totalLessons)} subbab selesai</small>` : ''}<a class="sq-student-button sq-student-button--dark" href="${materialPath(continueTarget.chapter.title)}" data-dashboard-route>${continueTarget.chapterProgress?.completedLessons ? 'Lanjutkan materi' : 'Mulai belajar'} <span aria-hidden="true">↗</span></a></div><span class="sq-student-paper-pin" aria-hidden="true">✦</span></article>` : `<div class="sq-student-empty"><span>◌</span><h3>Materi belum tersedia</h3><p>Katalog materi belum berisi bab yang dapat ditampilkan.</p></div>`}
            </section>

            <a href="/progres" data-dashboard-route class="sq-student-text-link">Lihat detail progres belajar ↗</a>

            <section class="sq-student-section sq-student-materials-section" aria-labelledby="sq-student-material-title"><div class="sq-student-section-heading"><div><p class="sq-student-eyebrow">DISCOVER SOMETHING NEW</p><h2 id="sq-student-material-title">Explore Materials</h2></div><a href="/materi" data-dashboard-route class="sq-student-text-link">Katalog materi <span aria-hidden="true">↗</span></a></div>${materialsState.status === 'loading' ? '<div class="sq-student-material-grid"><div class="sq-student-skeleton" role="status" aria-busy="true"><i></i><i></i></div><div class="sq-student-skeleton" aria-hidden="true"><i></i><i></i></div><div class="sq-student-skeleton" aria-hidden="true"><i></i><i></i></div></div>' : materialsState.status === 'error' ? sectionMessage('materi', materialsState, 'materials') : materials.length ? `<div class="sq-student-material-grid">${materials.map((chapter) => renderChapterCard(chapter, progressMap.get(Number(chapter.id)))).join('')}</div><p class="sq-student-filter-empty" data-search-empty="materials" hidden>Tidak ada materi yang cocok dengan pencarianmu.</p>` : '<div class="sq-student-empty"><span>✧</span><h3>Katalog masih kosong</h3><p>Materi akan muncul di sini setelah tersedia di katalog SciQuest7.</p></div>'}</section>

            <section class="sq-student-section sq-student-expedition-panel" aria-labelledby="sq-student-expedition-title">
              <div class="sq-student-section-heading">
                <div><p class="sq-student-eyebrow">ONE MAP · MANY DISCOVERIES</p><h2 id="sq-student-expedition-title">Ekspedisi Sains</h2></div>
                <a href="/tantangan" data-dashboard-route class="sq-student-text-link">Buka peta ekspedisi <span aria-hidden="true">↗</span></a>
              </div>
              <article class="sq-student-expedition-card">
                <div class="sq-student-expedition-art" aria-hidden="true"><span>SCIQUEST 7</span><img class="sq-mascot-motion--walk" src="${mascotImage}" alt="" data-sq-mascot-motion="walk"></div>
                <div class="sq-student-expedition-copy">
                  <p class="sq-student-eyebrow">3 DUNIA SAINS · MISI INTERAKTIF · KUIS PENJAGA ZONA</p>
                  <h3>Jelajahi dunia, selesaikan misi, buka perjalanan berikutnya.</h3>
                  <p>Pilih dunia berdasarkan bab IPA, mainkan misi eksplorasi, lalu hadapi kuis penjaga zona. Jawaban dinilai server dan hasilnya tercatat sebagai progres, bintang, serta XP.</p>
                  <ol><li><b>Jelajahi peta</b><span>Pilih zona sains.</span></li><li><b>Mainkan misi</b><span>Amati, susun, cocokkan, dan temukan.</span></li><li><b>Buka gerbang</b><span>Jawab kuis dan kumpulkan reward.</span></li></ol>
                  <div class="sq-student-expedition-actions">
                    <a class="sq-student-button sq-student-button--dark" href="/tantangan" data-dashboard-route>Mulai Ekspedisi Sains <span aria-hidden="true">↗</span></a>
                    <a class="sq-student-text-link" href="/expedition" data-dashboard-route>Mode jelajah bebas 2D</a>
                  </div>
                </div>
              </article>
              <div class="sq-student-expedition-next">
                <span class="sq-student-eyebrow">REKOMENDASI MISI</span>
                ${progressState.status === 'loading' && parts.challenge.status === 'loading' ? '<div class="sq-student-skeleton" role="status" aria-busy="true"><i></i><i></i></div>' : challengeMarkup}
              </div>
            </section>

            <section class="sq-student-section sq-student-activity-section" aria-labelledby="sq-student-activity-title"><div class="sq-student-section-heading"><div><p class="sq-student-eyebrow">A JOURNAL OF WHAT YOU DID</p><h2 id="sq-student-activity-title">Your Recent Activities</h2></div><a href="/progres" data-dashboard-route class="sq-student-text-link">Riwayat lengkap <span aria-hidden="true">↗</span></a></div>${parts.activities.status === 'loading' ? '<div class="sq-student-skeleton" role="status" aria-busy="true"><i></i><i></i></div>' : parts.activities.status === 'error' ? sectionMessage('aktivitas', parts.activities, 'activities') : renderActivityList(activity)}</section>

            <footer class="sq-student-footer"><span>SCIQUEST7 · MY SCIENCE EXPLORATION HUB</span><span>Keep asking good questions. ✧</span></footer>
          </div>
        </div>
      </div>`;

    if (query) applySearch(query);
    syncDashboardSplash();
  };

  const applySearch = (value) => {
    query = String(value || '').trim().toLowerCase();
    const counts = { materials: 0 };
    root?.querySelectorAll('[data-search-item]').forEach((item) => {
      const shown = !query || (item.dataset.searchText || '').includes(query);
      item.hidden = !shown;
      if (shown) {
        counts[item.dataset.searchGroup] = (counts[item.dataset.searchGroup] || 0) + 1;
      }
    });
    root?.querySelectorAll('[data-search-empty]').forEach((item) => {
      const group = item.dataset.searchEmpty;
      item.hidden = !query || (counts[group] || 0) > 0;
    });
  };

  const loadPart = async (key) => {
    if (!active || !loaders[key]) return;
    parts[key] = { status: 'loading', value: parts[key].value, error: '' };
    render();
    try {
      const value = await loaders[key]();
      if (!active) return;
      parts[key] = { status: 'success', value, error: '' };
      render();
      if (key === 'progress') loadPart('challenge');
    } catch (error) {
      if (!active) return;
      parts[key] = { status: 'error', value: null, error: error?.message || 'Data belum dapat dimuat. Periksa koneksi lalu coba lagi.' };
      render();
      if (key === 'progress') {
        parts.challenge = { status: 'error', value: null, error: 'Tantangan belum dapat dimuat karena progres subbab belum tersedia.' };
        render();
      }
    }
  };

  return {
    html: '<div data-sq-student-dashboard></div>',
    mount({ outlet }) {
      root = outlet.querySelector('[data-sq-student-dashboard]');
      if (!root) return;
      const onClick = (event) => {
        const route = event.target.closest('[data-dashboard-route]');
        if (route && typeof navigate === 'function') {
          event.preventDefault();
          drawerOpen = false;
          navigate(route.getAttribute('href'));
          return;
        }
        if (event.target.closest('[data-dashboard-anchor]')) {
          event.preventDefault();
          drawerOpen = false;
          render();
          root.querySelector('#sq-student-overview')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        if (event.target.closest('[data-dashboard-toggle]')) { drawerOpen = !drawerOpen; render(); return; }
        if (event.target.closest('[data-dashboard-close]')) { drawerOpen = false; render(); return; }
        if (event.target.closest('[data-dashboard-logout]')) {
          logout({ state });
          if (typeof navigate === 'function') navigate('/login', { replace: true });
          return;
        }
        const retry = event.target.closest('[data-dashboard-retry]');
        if (retry) loadPart(retry.dataset.dashboardRetry);
      };
      const onInput = (event) => {
        if (event.target.matches('[data-dashboard-search]')) applySearch(event.target.value);
      };
      root.addEventListener('click', onClick);
      root.addEventListener('input', onInput);
      render();
      mountDashboardSplash();
      ['profile', 'progress', 'rewards', 'materials', 'activities'].forEach(loadPart);
      return () => {
        active = false;
        splashExitTimeline?.kill();
        splashExitTimeline = null;
        dashboardSplash?.remove();
        dashboardSplash = null;
        document.documentElement.classList.remove('sq-student-splash-open');
        window.sqLenis?.start?.();
        root?.removeEventListener('click', onClick);
        root?.removeEventListener('input', onInput);
      };
    }
  };
}
