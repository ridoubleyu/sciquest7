/* =========================================================
   SCIQUEST 7 — WORLD 03 SVG FIELD ATLAS
   All ecosystem artwork is authored inline. No bitmap or
   external image dependency is used by these illustrations.
========================================================= */
let svgSequence = 0;

function nextSvgId(label) {
  svgSequence += 1;
  return 'sq-eco-' + String(label || 'art').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + svgSequence;
}
function safeText(value) {
  return String(value || '').replace(/[&<>"']/g, function (c) {
    return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c];
  });
}

function treeLayer(x, baseY, scale, variant) {
  const v = variant || 0;
  const bark = ['#77513a','#684832','#805a3c','#5c4533'][v % 4];
  const barkLight = ['#bd8a59','#a97549','#c2945d','#967052'][v % 4];
  const crown = ['#0c3928','#105039','#155d3f','#1c6b48'][v % 4];
  const crownLight = ['#26764d','#2d8554','#35945c','#438e59'][v % 4];
  const crownBright = ['#75ad65','#8bbc70','#9cc47a','#6da968'][v % 4];
  return '<g class="sq-eco-tree-layer" transform="translate(' + x + ' ' + baseY + ') scale(' + scale + ')">' +
    '<path d="M-4 0 C-12 -42 -13 -87 -5 -151 L-19 -191 L-1 -174 L7 -213 L13 -171 L29 -190 L17 -148 C24 -92 20 -39 15 0Z" fill="' + bark + '"/>' +
    '<path d="M1 -5 C-1 -54 2 -112 8 -169" stroke="' + barkLight + '" stroke-width="4" opacity=".58" fill="none"/>' +
    '<path d="M-7 -33 Q-34 -18 -45 -2 M13 -39 Q36 -19 46 0 M-4 -21 Q-24 -9 -34 7 M13 -18 Q29 -7 37 9" fill="none" stroke="' + bark + '" stroke-width="8" stroke-linecap="round"/>' +
    '<path d="M-3 -145 Q-40 -174 -62 -159 M6 -157 Q38 -188 62 -169 M7 -128 Q43 -148 73 -130 M-7 -129 Q-45 -144 -72 -126" fill="none" stroke="' + bark + '" stroke-width="8" stroke-linecap="round"/>' +
    '<path d="M-70 -129 C-83 -166 -49 -204 -13 -198 C-15 -231 31 -244 54 -214 C94 -221 112 -181 88 -151 C70 -123 14 -112 -30 -118Z" fill="' + crown + '"/>' +
    '<path d="M-65 -152 C-65 -186 -31 -208 -3 -191 C3 -219 41 -222 56 -195 C90 -205 106 -171 85 -146 C54 -122 -23 -127 -65 -152Z" fill="' + crownLight + '" opacity=".78"/>' +
    '<path d="M-46 -174 C-29 -205 1 -204 14 -184 C31 -212 61 -204 69 -179 C42 -159 -15 -150 -46 -174Z" fill="' + crownBright + '" opacity=".36"/>' +
    '<g fill="none" stroke="#b5d58a" stroke-width="2" opacity=".34">' +
      '<path d="M-43 -166 Q-24 -184 -4 -175 M17 -187 Q39 -199 57 -181 M-18 -145 Q6 -164 34 -151 M43 -158 Q61 -171 76 -157"/>' +
    '</g>' +
    '<path d="M-3 -1 Q-33 8 -57 23 M2 -2 Q-22 13 -28 27 M14 -2 Q37 7 55 24 M12 -1 Q24 13 29 28" stroke="' + bark + '" stroke-width="7" fill="none" stroke-linecap="round"/>' +
    '<g stroke="#a4c879" stroke-width="2" fill="none" opacity=".55">' +
      '<path d="M-51 -122 q-7 -19 4 -28 M49 -137 q8 -20 -2 -28 M-13 -191 q-6 -14 1 -21"/>' +
    '</g>' +
  '</g>';
}

function fernLayer(x, y, scale, tone) {
  const c = tone || '#4f9a67';
  return '<g class="sq-eco-fern" transform="translate(' + x + ' ' + y + ') scale(' + scale + ')">' +
    '<path d="M0 0 Q-3 -48 8 -91" fill="none" stroke="#b2cc79" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M5 -21 Q-20 -26 -35 -45 Q-15 -49 5 -35 M6 -35 Q27 -41 39 -61 Q19 -62 6 -48 M6 -50 Q-17 -59 -24 -77 Q-7 -78 8 -63 M8 -64 Q24 -77 29 -94 Q13 -92 8 -76 M0 -13 Q-18 -17 -28 -28" fill="' + c + '" stroke="#1d6847" stroke-width="1.5"/>' +
    '<path d="M5 -35 L-31 -44 M6 -48 L35 -60 M8 -63 L-20 -75 M8 -76 L26 -92" stroke="#c7df91" stroke-width="1.2" opacity=".8"/>' +
  '</g>';
}

function butterfly(x, y, scale, delay) {
  return '<g class="sq-eco-butterfly" transform="translate(' + x + ' ' + y + ') scale(' + scale + ')" style="animation-delay:' + delay + 's">' +
    '<g class="sq-eco-butterfly-wings"><path d="M0 0 C-8 -19 -31 -35 -35 -14 C-38 5 -18 16 -1 6Z" fill="#f3c86c" stroke="#fff0ba" stroke-width="1.5"/><path d="M1 0 C12 -20 32 -30 35 -13 C38 5 18 17 2 7Z" fill="#c7e29b" stroke="#e8f5cb" stroke-width="1.5"/><path d="M-2 2 Q-26 -7 -29 -21 M3 2 Q28 -6 31 -19" fill="none" stroke="#537b48" stroke-width="1.1"/></g>' +
    '<path d="M0 -5 Q-5 -18 -13 -19 M1 -5 Q6 -18 14 -19" stroke="#354d35" stroke-width="1" fill="none"/><ellipse cx="0" cy="3" rx="2.8" ry="8" fill="#263d2a"/>' +
  '</g>';
}

function createRainforestScene(prefix, className, label, mapMode) {
  const p = prefix;
  const scene = [
    '<svg class="' + className + '" viewBox="0 0 1000 560" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + safeText(label) + '">',
    '<defs>',
      '<linearGradient id="' + p + '-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b8d6c4"/><stop offset=".44" stop-color="#d6e8ce"/><stop offset="1" stop-color="#9ebc9f"/></linearGradient>',
      '<linearGradient id="' + p + '-ray" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff2b2" stop-opacity=".7"/><stop offset="1" stop-color="#f4dc8a" stop-opacity="0"/></linearGradient>',
      '<linearGradient id="' + p + '-ridge" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#6b987f"/><stop offset="1" stop-color="#315e49"/></linearGradient>',
      '<linearGradient id="' + p + '-mid" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#33774f"/><stop offset="1" stop-color="#0c3928"/></linearGradient>',
      '<linearGradient id="' + p + '-deep" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1b6945"/><stop offset="1" stop-color="#051a13"/></linearGradient>',
      '<linearGradient id="' + p + '-water" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#38bdf8"/><stop offset=".3" stop-color="#0e7490"/><stop offset=".68" stop-color="#075269"/><stop offset="1" stop-color="#0b3441"/></linearGradient>',
      '<linearGradient id="' + p + '-bark" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#3b3024"/><stop offset=".42" stop-color="#8b6544"/><stop offset=".7" stop-color="#493727"/><stop offset="1" stop-color="#211e18"/></linearGradient>',
      '<filter id="' + p + '-mist"><feGaussianBlur stdDeviation="13"/></filter>',
      '<filter id="' + p + '-grain"><feTurbulence type="fractalNoise" baseFrequency=".72" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 .12"/></feComponentTransfer><feBlend in="SourceGraphic" mode="soft-light"/></filter>',
      '<filter id="' + p + '-glow"><feGaussianBlur stdDeviation="18"/></filter>',
    '</defs>',
    '<rect width="1000" height="560" fill="url(#' + p + '-sky)"/>',
    '<circle cx="790" cy="92" r="59" fill="#fde68a" opacity=".76"/>',
    '<circle cx="790" cy="92" r="96" fill="#f59e0b" opacity=".22" filter="url(#' + p + '-glow)"/>',
    '<g class="sq-eco-rays" opacity=".62">',
      '<path d="M736 92 L535 560 L602 560 L766 96Z" fill="url(#' + p + '-ray)"/>',
      '<path d="M788 91 L690 560 L756 560 L806 91Z" fill="url(#' + p + '-ray)" opacity=".72"/>',
      '<path d="M823 94 L858 560 L920 560 L840 94Z" fill="url(#' + p + '-ray)" opacity=".42"/>',
      '<path d="M700 100 L390 420 L438 439 L735 106Z" fill="url(#' + p + '-ray)" opacity=".45"/>',
    '</g>',
    '<g fill="#f4fff0" opacity=".45" filter="url(#' + p + '-mist)"><path d="M-30 250 Q160 194 340 246 T680 238 T1040 219 L1040 333 L-30 333Z"/><path d="M-20 320 Q160 281 340 318 T710 303 T1030 306 L1030 392 L-20 392Z"/></g>',
    '<g class="sq-eco-distant-ridge">',
      '<path d="M0 292 C115 236 193 248 285 210 C390 167 490 238 570 204 C691 151 765 222 851 203 C919 186 954 205 1000 181 L1000 560 L0 560Z" fill="#8eb09a" opacity=".76"/>',
      '<path d="M0 318 C119 269 228 284 322 251 C432 213 501 282 615 246 C722 214 814 261 1000 225 L1000 560 L0 560Z" fill="url(#' + p + '-ridge)" opacity=".82"/>',
    '</g>',
    '<path d="M0 350 C135 275 267 315 381 278 C500 240 592 311 715 268 C820 232 903 269 1000 248 L1000 560 L0 560Z" fill="#4f8a66"/>',
    '<path d="M0 406 C138 338 253 361 368 330 C496 294 618 365 732 326 C830 292 909 326 1000 301 L1000 560 L0 560Z" fill="url(#' + p + '-mid)"/>',
    '<path d="M0 459 C148 402 277 428 393 394 C513 361 622 418 748 382 C852 354 932 386 1000 357 L1000 560 L0 560Z" fill="url(#' + p + '-deep)"/>',
    '<path d="M0 338 Q190 290 377 343 T756 321 T1000 309" fill="none" stroke="#d8f0cf" stroke-width="13" opacity=".2" filter="url(#' + p + '-mist)"/>',
    '<g class="sq-eco-river">',
      '<path d="M510 560 C492 501 548 468 576 431 C623 368 554 329 582 278 C612 226 707 211 739 164 C714 219 657 258 655 303 C652 362 716 392 665 452 C632 492 621 528 642 560Z" fill="#062e39" opacity=".5"/>',
      '<path d="M523 560 C507 504 557 473 589 432 C630 378 568 329 599 276 C627 228 708 215 747 164 C734 222 678 258 673 304 C667 362 730 395 680 454 C645 497 637 531 661 560Z" fill="url(#' + p + '-water)"/>',
      '<path d="M545 560 C527 508 576 476 608 437 C649 387 595 334 624 285 C647 248 694 237 724 205" fill="none" stroke="#b8f4ee" stroke-width="4" opacity=".74" stroke-dasharray="20 25" class="sq-eco-water-shimmer"/>',
      '<path d="M584 491 Q608 477 632 488 M594 456 Q618 441 637 453 M628 362 Q652 350 675 363 M635 328 Q658 317 677 329" fill="none" stroke="#d9fbf5" stroke-width="3" stroke-linecap="round" opacity=".48" class="sq-eco-water-ripple"/>',
    '</g>',
    '<g class="sq-eco-canopy-back">',
      treeLayer(65, 482, 1.15, 0),
      treeLayer(220, 470, .94, 1),
      treeLayer(855, 485, 1.18, 2),
      treeLayer(958, 468, .9, 3),
    '</g>',
    '<g class="sq-eco-canopy-front">',
      treeLayer(10, 560, 1.7, 1),
      treeLayer(176, 560, 1.38, 2),
      treeLayer(884, 560, 1.48, 0),
      treeLayer(1010, 560, 1.7, 3),
    '</g>',
    '<g class="sq-eco-vines" fill="none" stroke="#315d35" stroke-width="4" stroke-linecap="round">',
      '<path d="M260 0 C240 96 287 131 250 216 C224 275 247 312 221 365"/>',
      '<path d="M300 0 C332 88 292 123 323 193 C344 239 309 281 335 320"/>',
      '<path d="M764 0 C734 82 776 132 746 203 C731 243 754 285 725 329"/>',
    '</g>',
    '<g class="sq-eco-fern-bank">',
      fernLayer(92, 540, 1.3, '#267c51'),
      fernLayer(280, 542, .92, '#3d925b'),
      fernLayer(755, 542, 1.12, '#2b7e51'),
      fernLayer(915, 541, 1.4, '#1c6945'),
    '</g>',
    '<g class="sq-eco-ground-cover">',
      '<path d="M0 527 Q99 492 193 526 T404 528 T665 515 T1000 511 L1000 560 L0 560Z" fill="#061e16"/>',
      '<path d="M0 538 Q117 517 233 544 T497 541 T779 528 T1000 537" stroke="#7db56b" stroke-width="8" fill="none" opacity=".5"/>',
      '<g fill="#d4a86a"><path d="M125 529 q-15 -29 -4 -41 q22 7 17 41Z"/><path d="M146 536 q-5 -22 9 -34 q18 15 8 36Z"/></g>',
      '<g fill="#e8c68b" stroke="#684c31" stroke-width="2"><path d="M813 546 q-9 -22 4 -32 q17 9 13 32Z"/><path d="M841 550 q-1 -19 13 -23 q14 14 5 25Z"/></g>',
    '</g>',
    '<g class="sq-eco-birds" fill="#173629">',
      '<path d="M0 0 Q15 -12 29 0 Q44 -13 58 0 Q39 -6 29 7 Q15 -5 0 0Z" transform="translate(478 115) scale(1.15)"/>',
      '<path d="M0 0 Q12 -10 24 0 Q36 -10 48 0 Q34 -5 24 7 Q12 -5 0 0Z" transform="translate(540 142) scale(.74)"/>',
    '</g>',
    butterfly(690, 220, .62, -1.8),
    butterfly(340, 270, .47, -4.2),
    '<g class="sq-eco-fireflies">',
      '<circle cx="128" cy="366" r="3.8" class="sq-eco-firefly"/><circle cx="238" cy="414" r="3" class="sq-eco-firefly sq-eco-firefly--delay1"/>',
      '<circle cx="357" cy="337" r="3.4" class="sq-eco-firefly sq-eco-firefly--delay2"/><circle cx="700" cy="402" r="3.2" class="sq-eco-firefly sq-eco-firefly--delay3"/>',
      '<circle cx="822" cy="353" r="3.8" class="sq-eco-firefly sq-eco-firefly--delay1"/><circle cx="907" cy="439" r="3" class="sq-eco-firefly sq-eco-firefly--delay2"/>',
      '<circle cx="580" cy="244" r="2.8" class="sq-eco-firefly sq-eco-firefly--delay3"/><circle cx="450" cy="455" r="3.1" class="sq-eco-firefly"/>',
    '</g>',
    '<g class="sq-eco-pollen" fill="#fff0ae">',
      '<circle cx="175" cy="190" r="2.4"/><circle cx="230" cy="245" r="1.8"/><circle cx="390" cy="188" r="2.2"/>',
      '<circle cx="448" cy="264" r="1.5"/><circle cx="595" cy="170" r="2.1"/><circle cx="660" cy="235" r="1.7"/>',
      '<circle cx="760" cy="285" r="2.4"/><circle cx="870" cy="180" r="1.6"/><circle cx="916" cy="255" r="2.1"/>',
      '<circle cx="518" cy="209" r="1.5"/><circle cx="307" cy="166" r="1.8"/><circle cx="705" cy="116" r="1.6"/>',
    '</g>',
    '<rect width="1000" height="560" fill="#fff" opacity=".095" filter="url(#' + p + '-grain)" pointer-events="none"/>',
    '<rect width="1000" height="560" fill="none" stroke="#d9f0d4" stroke-opacity=".28" stroke-width="3"/>',
    '</svg>'
  ];
  return scene.join('');
}

export function createRainforestHeroSVG() {
  return createRainforestScene(nextSvgId('hero'), 'sq-eco-landscape-svg sq-eco-hero-scene', 'Pemandangan hutan hujan tropis bertingkat dengan sungai, kabut, dan cahaya matahari pagi', false);
}
export function createRainforestMapSVG() {
  return createRainforestScene(nextSvgId('map'), 'sq-ekologi-map-artwork sq-eco-map-scene', 'Peta lanskap hutan hujan tropis dengan sungai, bukit, kanopi, dan keanekaragaman habitat', true);
}

export function createEcoMapIconSVG(id) {
  const key = String(id || '').toLowerCase();
  if (key.includes('sawah')) return '<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M5 32 Q15 26 24 30 T40 28 L40 38 H5Z" fill="#4d9b6e"/><path d="M9 29 Q19 18 39 23 L39 27 Q21 25 11 33Z" fill="#70bc79"/><g stroke="#e8c56e" stroke-width="2" fill="none"><path d="M13 28 Q12 18 17 10 M22 28 Q20 14 25 6 M30 27 Q30 15 34 11"/></g><g fill="#e8c56e"><ellipse cx="15" cy="13" rx="2" ry="4"/><ellipse cx="24" cy="9" rx="2" ry="4"/><ellipse cx="33" cy="14" rx="2" ry="4"/></g></svg>';
  if (key.includes('sungai')) return '<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M3 8 Q18 15 11 26 T14 42 H30 Q22 30 33 21 T41 5Z" fill="#0e7490"/><path d="M8 8 Q22 16 15 27 T18 40" stroke="#9de8ee" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
  if (key.includes('danau')) return '<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M4 22 Q22 14 40 22 L40 37 H4Z" fill="#0e7490"/><path d="M4 22 Q22 16 40 22" stroke="#b8ebee" stroke-width="2" fill="none"/><path d="M21 22 Q19 14 25 10 Q31 14 28 21" fill="#4d9b6e"/><path d="M26 13 Q30 6 33 12 Q31 17 26 16Z" fill="#f1c879"/></svg>';
  if (key.includes('pantai')) return '<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M3 24 Q13 17 22 24 T41 24 V41 H3Z" fill="#0e7490"/><path d="M3 30 Q13 23 22 30 T41 30" fill="none" stroke="#8ce1e6" stroke-width="2"/><path d="M3 20 Q18 15 41 19 L41 26 Q22 21 3 27Z" fill="#e4c68c"/></svg>';
  if (key.includes('padang')) return '<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M3 31 Q16 20 24 29 T41 26 V41 H3Z" fill="#4d9b6e"/><g stroke="#a9ca79" stroke-width="2.2" stroke-linecap="round"><path d="M10 31 Q7 18 4 14 M18 29 Q18 16 22 9 M27 30 Q31 18 36 16 M34 29 Q36 20 41 18"/></g></svg>';
  return '<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M22 38 C18 29 8 25 10 15 C18 14 21 20 22 23 C25 12 32 9 38 12 C39 25 31 31 22 38Z" fill="#4d9b6e"/><path d="M22 36 Q24 24 34 15" stroke="#d2e9a0" stroke-width="2" fill="none"/></svg>';
}

function organismIllustration(kind, name, role, className) {
  const id = nextSvgId(kind || name || 'organism');
  const outer = '<svg class="' + (className || 'sq-eco-organism-art') + '" viewBox="0 0 140 100" role="img" aria-label="' + safeText(name || kind || 'Organisme') + '" xmlns="http://www.w3.org/2000/svg">';
  const close = '</svg>';
  const defs = '<defs><linearGradient id="' + id + '-leaf" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#a7cf78"/><stop offset=".58" stop-color="#4d9b6e"/><stop offset="1" stop-color="#155236"/></linearGradient><linearGradient id="' + id + '-gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fbe8a1"/><stop offset=".55" stop-color="#d6a74d"/><stop offset="1" stop-color="#8b5d2c"/></linearGradient><linearGradient id="' + id + '-body" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d4e89b"/><stop offset=".48" stop-color="#6d9d58"/><stop offset="1" stop-color="#244b34"/></linearGradient><filter id="' + id + '-shadow"><feGaussianBlur stdDeviation="2"/></filter></defs>';
  const key = String(kind || name || '').toLowerCase();
  let art = '';
  if (/padi|rice|produsen|tumbuhan|daun-pohon|rumput/.test(key)) {
    art = '<ellipse cx="68" cy="90" rx="36" ry="5" fill="#123b2b" opacity=".18"/><path d="M66 89 Q52 50 30 18 M68 89 Q61 42 67 12 M70 89 Q83 45 104 20 M64 87 Q31 63 17 52 M71 86 Q96 63 119 54" stroke="#3c8150" stroke-width="3" fill="none" stroke-linecap="round"/><g fill="url(#' + id + '-gold)" stroke="#896331" stroke-width=".7"><ellipse cx="25" cy="20" rx="4" ry="8" transform="rotate(-35 25 20)"/><ellipse cx="34" cy="28" rx="4" ry="8" transform="rotate(-30 34 28)"/><ellipse cx="65" cy="18" rx="4" ry="8"/><ellipse cx="67" cy="30" rx="4" ry="8"/><ellipse cx="100" cy="27" rx="4" ry="8" transform="rotate(32 100 27)"/><ellipse cx="109" cy="38" rx="4" ry="8" transform="rotate(38 109 38)"/></g><g stroke="#c9e6a0" stroke-width="1.2" fill="none"><path d="M67 88 Q44 60 31 22 M68 88 Q67 50 67 14 M71 88 Q89 48 105 22"/></g>';
  } else if (/belalang|grasshopper|serangga|insect|ulat/.test(key)) {
    art = '<ellipse cx="72" cy="86" rx="35" ry="5" fill="#143723" opacity=".2"/><g stroke="#765b32" stroke-width="2.8" stroke-linecap="round" fill="none"><path d="M65 58 Q43 78 24 91 L12 92 M73 58 Q94 77 111 89 L128 89 M68 57 Q57 77 51 94 M78 53 Q91 65 99 80"/></g><path d="M45 47 Q66 25 100 41 Q91 62 59 66Z" fill="#b4cc80" opacity=".8" stroke="#65854a"/><path d="M53 52 Q76 34 98 43" stroke="#e3e9aa" stroke-width="2" fill="none"/><ellipse cx="69" cy="56" rx="25" ry="10" transform="rotate(-9 69 56)" fill="url(#' + id + '-body)"/><circle cx="94" cy="46" r="9" fill="#7da75e"/><circle cx="97" cy="43" r="2.2" fill="#192d1d"/><path d="M96 38 Q106 21 114 18 M91 38 Q91 19 86 15" stroke="#6a7542" stroke-width="1.4" fill="none"/>';
  } else if (/tikus|rat|mouse/.test(key)) {
    art = '<ellipse cx="70" cy="86" rx="38" ry="5" fill="#173629" opacity=".18"/><path d="M83 69 C109 72 118 85 131 79 C137 75 136 67 130 65" stroke="#a46c69" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="70" cy="61" rx="36" ry="23" fill="url(#' + id + '-body)"/><circle cx="97" cy="49" r="18" fill="#8fa77a"/><circle cx="89" cy="34" r="9" fill="#9c776d"/><circle cx="89" cy="34" r="5" fill="#dfb6a6"/><circle cx="108" cy="53" r="2.8" fill="#1c2c20"/><path d="M112 62 Q126 60 130 64 M108 66 L124 70" stroke="#dec4a9" stroke-width="1.4" fill="none"/><path d="M55 78 L48 91 M79 79 L84 92" stroke="#665d48" stroke-width="4" stroke-linecap="round"/>';
  } else if (/katak|frog|amfibi/.test(key)) {
    art = '<path d="M7 79 Q36 58 68 72 T134 70 Q112 91 76 90 T7 79Z" fill="#246c4d"/><path d="M24 78 Q42 59 67 63 Q98 58 116 78 Q92 92 61 89Z" fill="#7caf57"/><ellipse cx="72" cy="61" rx="31" ry="19" fill="url(#' + id + '-body)"/><circle cx="51" cy="47" r="11" fill="#85b65d"/><circle cx="91" cy="47" r="11" fill="#85b65d"/><circle cx="52" cy="46" r="4" fill="#f5eecb"/><circle cx="91" cy="46" r="4" fill="#f5eecb"/><circle cx="52" cy="46" r="2" fill="#172d20"/><circle cx="91" cy="46" r="2" fill="#172d20"/><path d="M42 70 Q25 70 18 85 M97 70 Q118 72 127 86 M45 76 L36 86 M94 76 L106 86" stroke="#477a43" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M60 65 Q72 73 84 65" stroke="#294a32" stroke-width="2" fill="none"/>';
  } else if (/pipit|sparrow|burung|bird/.test(key) && !/elang|eagle/.test(key)) {
    art = '<path d="M24 61 Q39 29 83 41 Q105 45 116 66 Q94 85 60 77 Q40 75 24 61Z" fill="url(#' + id + '-body)"/><path d="M54 48 Q80 33 102 56 Q85 72 58 71 Q43 61 54 48Z" fill="#4c7650"/><path d="M60 50 Q83 47 95 59 M64 54 Q83 53 91 64 M65 59 Q79 60 87 69" stroke="#c1d69b" stroke-width="2" fill="none"/><path d="M114 56 L133 62 L114 66Z" fill="#d5a34b"/><circle cx="104" cy="49" r="3" fill="#13241a"/><path d="M51 75 L46 88 M69 77 L68 89" stroke="#a17b46" stroke-width="2.4" fill="none"/><path d="M34 57 Q18 51 13 42" stroke="#274c36" stroke-width="4" fill="none"/>';
  } else if (/ular|snake|serpentes/.test(key)) {
    art = '<path d="M8 78 C18 40 46 35 60 64 C72 91 98 87 99 57 C100 34 121 29 132 44" fill="none" stroke="#1c4b31" stroke-width="17" stroke-linecap="round"/><path d="M8 75 C18 40 46 37 60 64 C72 89 96 84 99 57 C102 36 120 32 132 44" fill="none" stroke="url(#' + id + '-body)" stroke-width="12" stroke-linecap="round"/><path d="M14 68 Q20 55 29 52 M35 47 Q44 44 50 51 M60 67 Q70 78 79 77 M91 71 Q100 66 101 55 M112 43 Q120 38 127 46" stroke="#d7e39c" stroke-width="2" fill="none" opacity=".85"/><path d="M130 44 L139 38 L137 51Z" fill="#9caf67"/><circle cx="133" cy="44" r="1.7" fill="#172719"/>';
  } else if (/elang|eagle|raptor/.test(key)) {
    art = '<path d="M70 48 C49 25 21 16 4 28 C20 42 29 56 49 63 C24 58 12 65 6 75 C34 78 54 70 68 60 C82 70 106 78 134 75 C128 62 116 57 91 63 C112 55 123 42 136 28 C116 16 89 26 70 48Z" fill="#6c5137"/><path d="M68 50 Q34 17 9 31 Q29 37 53 60 Q30 53 18 65 Q43 70 68 59Z" fill="#b28b58"/><path d="M72 50 Q106 17 131 31 Q111 37 87 60 Q110 53 122 65 Q97 70 72 59Z" fill="#d0ae73"/><path d="M66 44 Q71 30 79 31 L88 51 L77 68 L65 57Z" fill="#f1e2ba"/><path d="M80 34 L93 37 L84 45Z" fill="#d5a045"/><path d="M70 68 L64 82 M79 68 L85 82" stroke="#6e542e" stroke-width="3" fill="none"/>';
  } else if (/jamur|mushroom|fung|bakteri|dekomposer|pengurai|spora/.test(key) || role === 'pengurai') {
    art = '<path d="M13 85 Q70 80 127 85" stroke="#8e6a49" stroke-width="3" fill="none"/><path d="M29 81 Q46 65 54 81 M85 83 Q100 64 116 81" stroke="#c59a68" stroke-width="2" fill="none"/><path d="M30 54 Q32 29 57 27 Q81 29 83 54 Q58 63 30 54Z" fill="#c67952"/><path d="M78 65 Q81 42 101 42 Q121 45 122 65 Q101 73 78 65Z" fill="#b66b4d"/><path d="M51 53 L51 81 M98 64 L98 83" stroke="#e8d7b1" stroke-width="8" stroke-linecap="round"/><g fill="#f0e4c6"><circle cx="47" cy="39" r="3"/><circle cx="62" cy="34" r="2.4"/><circle cx="102" cy="51" r="2.4"/><circle cx="113" cy="57" r="2"/></g><g fill="#8db36a"><circle cx="17" cy="35" r="4"/><circle cx="21" cy="27" r="2.5"/><circle cx="132" cy="23" r="3"/><circle cx="125" cy="16" r="2"/></g>';
  } else {
    art = '<path d="M13 75 Q31 37 70 41 Q102 43 126 72 Q99 92 64 89 Q34 88 13 75Z" fill="url(#' + id + '-leaf)"/><path d="M17 75 Q71 69 122 72 M68 72 Q55 55 51 45 M77 72 Q93 55 105 49" stroke="#dbefae" stroke-width="2" fill="none"/>';
  }
  return outer + defs + '<ellipse cx="70" cy="92" rx="50" ry="5" fill="#071b13" opacity=".12" filter="url(#' + id + '-shadow)"/>' + art + close;
}

function createEcoOrganismSVG(id, name, role) {
  const key = String(id || name || '').toLowerCase();
  return organismIllustration(key, name || id, role || '', 'sq-eco-organism-art');
}

export function createEcoDioramaSVG(typeId) {
  const id = nextSvgId(typeId || 'diorama');
  const start = '<svg class="sq-eko-svg sq-eco-diorama" viewBox="0 0 900 360" role="img" xmlns="http://www.w3.org/2000/svg">';
  const end = '</svg>';
  const defs = '<defs>' +
    '<linearGradient id="' + id + '-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c9e3d3"/><stop offset="1" stop-color="#f3e7c9"/></linearGradient>' +
    '<linearGradient id="' + id + '-soil" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#754d31"/><stop offset="1" stop-color="#171e16"/></linearGradient>' +
    '<linearGradient id="' + id + '-water" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#8de4df"/><stop offset=".45" stop-color="#18859a"/><stop offset="1" stop-color="#063c4c"/></linearGradient>' +
    '<linearGradient id="' + id + '-leaf" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b4d67c"/><stop offset=".48" stop-color="#3f985b"/><stop offset="1" stop-color="#0b3827"/></linearGradient>' +
    '<linearGradient id="' + id + '-bark" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#30251c"/><stop offset=".48" stop-color="#9a6b43"/><stop offset="1" stop-color="#35251a"/></linearGradient>' +
    '<filter id="' + id + '-blur"><feGaussianBlur stdDeviation="8"/></filter>' +
    '</defs>';
  let art = '';
  if (typeId === 'hutan') {
    art = '<rect width="900" height="360" fill="url(#' + id + '-sky)"/>' +
      '<circle cx="690" cy="52" r="42" fill="#fde68a" opacity=".85"/><path d="M690 52 L490 360 L585 360 L710 55Z" fill="#fde68a" opacity=".22"/><path d="M0 177 Q180 111 330 162 T640 130 T900 162 V360 H0Z" fill="#5c9874"/>' +
      '<g opacity=".36" filter="url(#' + id + '-blur)" fill="#e8f6dc"><path d="M0 215 Q190 180 370 210 T900 194 V266 H0Z"/></g>' +
      '<path d="M0 255 Q180 214 330 245 T610 240 T900 216 V360 H0Z" fill="#164d35"/>' +
      '<path d="M0 307 Q200 281 390 302 T900 285 V360 H0Z" fill="url(#' + id + '-soil)"/>' +
      '<g><path d="M220 315 Q212 211 222 82 L250 82 Q257 209 251 315Z" fill="url(#' + id + '-bark)"/><path d="M231 107 Q142 57 90 86 M239 142 Q312 73 368 82 M236 180 Q158 137 104 165" stroke="#6b4a31" stroke-width="19" fill="none" stroke-linecap="round"/><path d="M232 80 Q125 16 42 70 Q85 98 163 99 Q202 112 232 80Z" fill="#10452f"/><path d="M235 72 Q293 2 398 52 Q359 105 235 86Z" fill="#1d6842"/><path d="M236 61 Q181 0 129 27 Q165 72 236 79Z" fill="#3c8c55"/><path d="M231 101 Q141 66 94 109 Q147 130 229 116Z" fill="#2a7a4b"/><path d="M238 90 Q336 49 395 103 Q332 139 238 111Z" fill="#4c9b5b"/></g>' +
      '<g><path d="M630 318 Q627 236 640 140 L658 140 Q672 238 666 318Z" fill="#745039"/><path d="M649 157 Q584 104 540 121 M654 178 Q730 104 789 119" stroke="#80583a" stroke-width="13" fill="none"/><path d="M642 141 Q565 74 516 95 Q548 137 642 155Z" fill="#145236"/><path d="M655 141 Q718 65 812 97 Q782 147 655 157Z" fill="#27784b"/><path d="M645 118 Q630 55 681 28 Q718 69 655 143Z" fill="#458e58"/></g>' +
      '<path d="M222 312 Q185 327 151 351 M248 314 Q282 325 314 351 M642 318 Q601 336 576 358 M660 316 Q698 338 724 358" stroke="#c29462" stroke-width="11" fill="none" stroke-linecap="round"/>' +
      '<g stroke="#b7d38a" fill="none" stroke-width="3"><path d="M409 0 C390 85 427 122 410 195 S432 261 420 302"/><path d="M453 0 C472 89 438 135 463 197"/></g>' +
      '<g fill="#3c985e"><path d="M0 320 Q30 275 55 317 Q79 272 101 326 Q139 278 159 337Z"/><path d="M748 330 Q771 270 805 326 Q837 270 858 331 Q879 291 900 330Z"/></g>' +
      '<g class="sq-eco-mushroom"><path d="M103 325 L103 347 M124 329 L124 348" stroke="#eadbb8" stroke-width="7" stroke-linecap="round"/><path d="M83 326 Q85 302 112 303 Q132 302 139 326Z" fill="#c77751"/><path d="M120 330 Q124 311 143 313 Q160 314 165 331Z" fill="#b66b4d"/><g fill="#f4e6c8"><circle cx="103" cy="314" r="3"/><circle cx="127" cy="320" r="2.5"/><circle cx="145" cy="322" r="2"/></g></g>' +
      '<g class="sq-eco-mist-layer"><path d="M0 220 Q140 201 280 223 T560 219 T900 207" fill="none" stroke="#e7f6e5" stroke-width="28" opacity=".25"/></g>' +
      '<g fill="#fff1b3"><circle cx="180" cy="178" r="3" class="sq-eco-firefly"/><circle cx="390" cy="145" r="2.5" class="sq-eco-firefly sq-eco-firefly--delay1"/><circle cx="500" cy="236" r="3" class="sq-eco-firefly sq-eco-firefly--delay2"/><circle cx="756" cy="190" r="2.7" class="sq-eco-firefly sq-eco-firefly--delay3"/><circle cx="820" cy="270" r="2.5" class="sq-eco-firefly sq-eco-firefly--delay1"/><circle cx="300" cy="275" r="2.5" class="sq-eco-firefly sq-eco-firefly--delay2"/><circle cx="700" cy="310" r="2.8" class="sq-eco-firefly sq-eco-firefly--delay3"/></g>';
  } else if (typeId === 'sawah') {
    art = '<rect width="900" height="360" fill="url(#' + id + '-sky)"/><circle cx="740" cy="55" r="39" fill="#fde68a"/>' +
      '<path d="M0 165 L170 111 L365 156 L585 92 L900 156 V360 H0Z" fill="#8dad7b"/><path d="M0 202 L180 152 L362 190 L600 128 L900 190 V360 H0Z" fill="#437d4c"/>' +
      '<path d="M0 219 Q200 195 425 219 T900 206 V360 H0Z" fill="#286642"/>' +
      '<g fill="#0e7490" stroke="#a6e7db" stroke-width="4"><path d="M0 229 Q205 213 420 233 L420 270 Q204 250 0 270Z"/><path d="M150 275 Q370 255 610 277 L610 313 Q368 291 150 313Z"/><path d="M390 318 Q610 292 900 322 V360 H390Z"/></g>' +
      '<g fill="none" stroke="#d7f8ed" stroke-width="3" opacity=".75"><path d="M35 241 Q190 228 355 242 M185 287 Q365 271 565 290 M430 333 Q655 310 860 333" stroke-dasharray="26 17" class="sq-eco-water-shimmer"/></g>' +
      '<g stroke="#c4a64e" stroke-width="4" fill="none" stroke-linecap="round"><path d="M105 224 Q96 169 112 139 M112 191 Q84 165 68 157 M111 181 Q138 156 150 146 M315 218 Q311 167 326 142 M326 184 Q300 168 288 153 M326 178 Q350 158 365 149 M700 218 Q694 163 710 132 M710 181 Q683 163 670 151 M710 177 Q735 149 752 142"/></g>' +
      '<g fill="#dbbf66"><ellipse cx="69" cy="158" rx="5" ry="11" transform="rotate(-38 69 158)"/><ellipse cx="150" cy="146" rx="5" ry="10" transform="rotate(35 150 146)"/><ellipse cx="288" cy="153" rx="5" ry="10" transform="rotate(-38 288 153)"/><ellipse cx="365" cy="149" rx="5" ry="10" transform="rotate(36 365 149)"/><ellipse cx="670" cy="151" rx="5" ry="10" transform="rotate(-36 670 151)"/><ellipse cx="752" cy="142" rx="5" ry="10" transform="rotate(36 752 142)"/></g>';
  } else if (typeId === 'sungai') {
    art = '<rect width="900" height="360" fill="#bad8ca"/><path d="M0 121 Q170 75 335 121 T650 94 T900 105 V360 H0Z" fill="#5b8c66"/><path d="M0 177 Q150 126 295 166 T600 142 T900 151 V360 H0Z" fill="#164e35"/>' +
      '<path d="M350 90 C425 131 260 194 356 237 C453 283 355 309 455 360 L716 360 C616 301 742 257 640 210 C549 166 721 128 623 83Z" fill="url(#' + id + '-water)"/>' +
      '<path d="M387 108 C447 155 310 190 393 234 C478 280 385 311 483 360" stroke="#c4fbf5" stroke-width="6" fill="none" stroke-dasharray="24 26" class="sq-eco-water-shimmer"/>' +
      '<g fill="#8b978b" stroke="#d4d8c8" stroke-width="3"><path d="M240 211 Q263 180 290 202 L307 230 L263 245Z"/><path d="M657 175 Q681 149 709 170 L724 197 L681 211Z"/><path d="M530 280 Q557 252 584 274 L596 301 L548 313Z"/><path d="M145 281 Q169 257 194 274 L207 300 L160 314Z"/></g>' +
      '<g stroke="#a9c979" stroke-width="5" fill="none"><path d="M45 232 Q34 196 49 164 M49 194 Q25 177 18 163 M48 190 Q70 165 83 163 M823 235 Q817 189 838 159 M837 194 Q861 173 879 174"/></g>' +
      '<g stroke="#d9fbf2" stroke-width="3" fill="none" stroke-linecap="round"><path d="M420 145 Q455 135 489 145 M447 192 Q485 182 526 193 M477 258 Q515 248 552 260"/></g>';
  } else if (typeId === 'danau') {
    art = '<rect width="900" height="360" fill="#bbd8d2"/><circle cx="690" cy="63" r="35" fill="#fde68a" opacity=".85"/>' +
      '<path d="M0 208 L145 79 L262 197 L395 67 L565 209 L715 110 L900 209 V360 H0Z" fill="#6c8e78"/><path d="M0 238 L145 111 L262 229 L395 99 L565 240 L715 143 L900 240 V360 H0Z" fill="#295a45"/>' +
      '<path d="M0 231 Q235 203 445 234 T900 224 V360 H0Z" fill="url(#' + id + '-water)"/>' +
      '<path d="M395 100 L420 141 L394 128 L378 150 L363 130Z" fill="#eef7ec"/><path d="M715 143 L743 180 L715 168 L699 184 L685 165Z" fill="#eef7ec"/>' +
      '<path d="M0 277 Q220 260 450 280 T900 269" stroke="#d3faf1" stroke-width="4" fill="none" opacity=".65"/><path d="M0 319 Q210 300 440 320 T900 311" stroke="#a3e7e6" stroke-width="3" fill="none" opacity=".48"/>' +
      '<g fill="#3a965e"><path d="M120 276 Q138 248 160 273 Q180 248 199 278 Q159 293 120 276Z"/><path d="M740 288 Q763 258 782 285 Q800 260 823 291 Q780 304 740 288Z"/></g>' +
      '<g fill="#e9c88b"><path d="M159 269 Q162 249 178 257 Q176 273 159 269Z"/><path d="M782 281 Q790 260 803 269 Q801 286 782 281Z"/></g>';
  } else {
    art = '<rect width="900" height="360" fill="#9ed9db"/><path d="M0 96 Q100 72 200 96 T400 96 T600 96 T900 96 V360 H0Z" fill="#0e7490"/>' +
      '<path d="M0 138 Q110 116 220 138 T440 138 T660 138 T900 138" stroke="#baf6ec" stroke-width="5" fill="none" opacity=".62"/>' +
      '<g class="sq-eco-caustics" fill="none" stroke="#d7fff0" stroke-width="4" opacity=".38"><path d="M110 166 Q140 140 172 166 T234 166 M390 180 Q425 146 460 180 T528 180 M645 165 Q680 133 712 165 T780 165"/></g>' +
      '<path d="M0 298 Q180 260 330 296 T620 285 T900 297 V360 H0Z" fill="#b99466"/>' +
      '<g fill="#b86d56" stroke="#e6ab7c" stroke-width="3"><path d="M130 302 Q127 264 139 239 Q155 257 154 302 M141 280 Q112 265 105 241 Q134 246 141 263 M148 270 Q164 240 185 241 Q175 267 148 280Z"/><path d="M736 307 Q722 268 744 238 Q766 266 755 307 M748 276 Q777 253 792 264 Q773 285 748 289Z"/></g>' +
      '<g fill="#286b62"><path d="M300 306 Q285 272 302 240 Q326 268 321 308Z"/><path d="M315 301 Q329 261 350 253 Q354 286 315 301Z"/></g>' +
      '<g stroke="#fff2b8" stroke-width="3" fill="none" opacity=".8"><path d="M80 181 Q110 170 140 181 M520 209 Q550 196 580 209 M685 190 Q715 177 745 190"/></g>';
  }
  return start + defs + art + end;
}

export function createEcoOrganismSVG(id, name, role) {
  return organismIllustration(id || name || 'organism', name || id || 'Organisme', role || '', 'sq-food-node-art');
}

export function createEcoChainNodeSVG(id, name, role) {
  return organismIllustration(id || name || 'organism', name || id || 'Organisme', role || '', 'sq-eko-chain-art');
}
