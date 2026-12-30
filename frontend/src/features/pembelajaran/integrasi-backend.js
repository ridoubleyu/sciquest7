import { isAuthenticated } from '../../services/auth-service.js';
import {
  getAllChapters,
  getChapterWithSubchapters,
  resolveMaterialMediaUrl
} from '../../services/materi-service.js';
import { getMyProgress } from '../../services/progres-service.js';

function renderZatMoleculeArt() {
  return [
    '<svg class="sq-api-zat-illustration sq-api-zat-illustration--molecule" viewBox="0 0 420 160" width="420" height="160" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">',
    '<defs>',
    '<linearGradient id="sqZatLensMetal" x1="204" y1="20" x2="322" y2="121"><stop stop-color="#F2F7F6"/><stop offset=".2" stop-color="#A9D6D2"/><stop offset=".52" stop-color="#527F88"/><stop offset=".78" stop-color="#D9F2EC"/><stop offset="1" stop-color="#6EE7B7"/></linearGradient>',
    '<radialGradient id="sqZatGlassSphere" cx="0" cy="0" r="1" gradientTransform="translate(253 57) rotate(47) scale(21)"><stop stop-color="#FFFFFF"/><stop offset=".25" stop-color="#D9FBF8"/><stop offset=".57" stop-color="#6EE7E0"/><stop offset=".82" stop-color="#168EAB"/><stop offset="1" stop-color="#0B506C"/></radialGradient>',
    '<radialGradient id="sqZatGlassSphere2" cx="0" cy="0" r="1" gradientTransform="translate(294 87) rotate(45) scale(15)"><stop stop-color="#FFFFFF"/><stop offset=".34" stop-color="#C9F7F3"/><stop offset=".72" stop-color="#38B8C5"/><stop offset="1" stop-color="#155A70"/></radialGradient>',
    '<linearGradient id="sqZatMoleculeBond" x1="203" y1="43" x2="314" y2="100"><stop stop-color="#DDFBF2" stop-opacity=".28"/><stop offset=".52" stop-color="#9AF5E6"/><stop offset="1" stop-color="#E7FFFA" stop-opacity=".35"/></linearGradient>',
    '<radialGradient id="sqZatLensGlass" cx="0" cy="0" r="1" gradientTransform="translate(253 42) rotate(72) scale(86 90)"><stop stop-color="#FFFFFF" stop-opacity=".37"/><stop offset=".52" stop-color="#8AE9E5" stop-opacity=".13"/><stop offset="1" stop-color="#C5FBF0" stop-opacity=".035"/></radialGradient>',
    '<filter id="sqZatLensGlow"><feGaussianBlur stdDeviation="5"/></filter>',
    '</defs>',
    '<g class="sq-api-zat-orbit" fill="none" stroke="#B9F2E7" stroke-opacity=".22"><ellipse cx="258" cy="78" rx="111" ry="56" transform="rotate(-17 258 78)"/><ellipse cx="258" cy="78" rx="91" ry="40" transform="rotate(24 258 78)" stroke-dasharray="3 8"/><path d="M195 25 330 120M197 119 319 28" stroke-opacity=".12"/></g>',
    '<g class="sq-api-zat-molecule-network" fill="none" stroke="url(#sqZatMoleculeBond)" stroke-width="2.2" stroke-linecap="round"><path d="m221 46 31 25 39-15 24 35-34 24-43-20-17-49Z"/><path d="m252 71 5 44m34-59 20-30m4 65 32 5" stroke-opacity=".58"/></g>',
    '<g class="sq-api-zat-molecules"><circle cx="221" cy="46" r="9" fill="url(#sqZatGlassSphere2)"/><circle cx="252" cy="71" r="15" fill="url(#sqZatGlassSphere)"/><circle cx="291" cy="56" r="10" fill="url(#sqZatGlassSphere2)"/><circle cx="315" cy="91" r="12" fill="url(#sqZatGlassSphere)"/><circle cx="281" cy="115" r="8" fill="url(#sqZatGlassSphere2)"/><circle cx="238" cy="91" r="7" fill="url(#sqZatGlassSphere2)"/><circle cx="252" cy="66" r="3.5" fill="#FFFFFF" fill-opacity=".96"/><circle cx="217" cy="43" r="2.4" fill="#FFFFFF" fill-opacity=".9"/><circle cx="288" cy="53" r="2.4" fill="#FFFFFF" fill-opacity=".88"/></g>',
    '<circle cx="264" cy="70" r="61" fill="#6EE7B7" fill-opacity=".13" filter="url(#sqZatLensGlow)"/><circle cx="264" cy="70" r="51" fill="url(#sqZatLensGlass)" stroke="url(#sqZatLensMetal)" stroke-width="7"/><circle cx="264" cy="70" r="45" stroke="#F2FFFC" stroke-opacity=".55" stroke-width="1.1"/>',
    '<path d="M230 40c14-17 40-24 62-13" stroke="#FFFFFF" stroke-opacity=".83" stroke-width="4" stroke-linecap="round" fill="none"/>',
    '<path d="m301 108 46 43" stroke="#0B2B30" stroke-opacity=".42" stroke-width="17" stroke-linecap="round"/><path d="m301 108 46 43" stroke="url(#sqZatLensMetal)" stroke-width="12" stroke-linecap="round"/><path d="m305 111 38 35" stroke="#FFFFFF" stroke-opacity=".62" stroke-width="2" stroke-linecap="round"/><circle cx="347" cy="151" r="6" fill="#B6E9DC" fill-opacity=".72"/>',
    '<path d="M193 132h49" stroke="#6EE7B7" stroke-opacity=".42" stroke-width="1.2" stroke-linecap="round"/><circle cx="187" cy="132" r="3" fill="#6EE7B7" fill-opacity=".82"/>',
    '</svg>'
  ].join('');
}

function renderZatPhaseArt() {
  return [
    '<svg class="sq-api-zat-illustration sq-api-zat-illustration--phases" viewBox="0 0 420 160" width="420" height="160" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">',
    '<defs>',
    '<linearGradient id="sqPhaseIce" x1="75" y1="28" x2="129" y2="112"><stop stop-color="#FFFFFF" stop-opacity=".95"/><stop offset=".3" stop-color="#C6F5FF" stop-opacity=".9"/><stop offset=".72" stop-color="#6CC9E4" stop-opacity=".58"/><stop offset="1" stop-color="#2B87A4" stop-opacity=".68"/></linearGradient>',
    '<linearGradient id="sqPhaseWater" x1="180" y1="48" x2="235" y2="123"><stop stop-color="#FFFFFF"/><stop offset=".25" stop-color="#9FF7EC"/><stop offset=".7" stop-color="#35C5BB"/><stop offset="1" stop-color="#147D83"/></linearGradient>',
    '<linearGradient id="sqPhaseArrow" x1="128" y1="78" x2="294" y2="78"><stop stop-color="#B7F5EC" stop-opacity=".1"/><stop offset=".5" stop-color="#B7F5EC" stop-opacity=".9"/><stop offset="1" stop-color="#DDFBF1" stop-opacity=".25"/></linearGradient>',
    '<radialGradient id="sqPhaseVapor" cx="0" cy="0" r="1" gradientTransform="translate(334 47) rotate(90) scale(39 47)"><stop stop-color="#F2FFFB" stop-opacity=".72"/><stop offset="1" stop-color="#B8E9D9" stop-opacity="0"/></radialGradient>',
    '<filter id="sqPhaseGlow"><feGaussianBlur stdDeviation="5"/></filter>',
    '</defs>',
    '<path d="M55 126h310" stroke="#C9F5E7" stroke-opacity=".18"/>',
    '<g class="sq-api-zat-phase-arrows" fill="none" stroke="url(#sqPhaseArrow)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M135 76h43m-8-6 8 6-8 6"/><path d="M241 76h43m-8-6 8 6-8 6"/></g>',
    '<g class="sq-api-zat-phase-solid"><path d="m78 46 26-15 27 15v34l-27 16-26-16V46Z" fill="url(#sqPhaseIce)" fill-opacity=".8" stroke="#E7FCFF" stroke-width="2"/><path d="m78 46 26 15 27-15M104 61v35M78 46v34l26 16 27-16V46" fill="none" stroke="#E9FFFF" stroke-opacity=".82" stroke-width="1.5"/><path d="m88 48 16-9 17 10-17 10-16-11Z" fill="#FFFFFF" fill-opacity=".45"/><path d="m86 79 18 10 18-10" fill="none" stroke="#FFFFFF" stroke-opacity=".48" stroke-width="1.2"/><circle cx="88" cy="42" r="3" fill="#FFFFFF"/></g>',
    '<g class="sq-api-zat-phase-liquid"><ellipse cx="210" cy="113" rx="34" ry="8" fill="#6EE7B7" fill-opacity=".13" filter="url(#sqPhaseGlow)"/><path d="M210 39c-11 18-26 31-26 49a26 26 0 0 0 52 0c0-18-15-31-26-49Z" fill="url(#sqPhaseWater)" stroke="#D9FFF7" stroke-width="2"/><path d="M195 80c4-8 10-15 15-23" stroke="#FFFFFF" stroke-opacity=".86" stroke-width="4" stroke-linecap="round"/><path d="M190 91c0 12 9 21 20 21" stroke="#E3FFFA" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/><ellipse cx="211" cy="118" rx="39" ry="5" fill="none" stroke="#A4F8E8" stroke-opacity=".58" stroke-width="1.5" class="sq-api-zat-ripple"/><ellipse cx="211" cy="118" rx="27" ry="3" fill="none" stroke="#D9FFF7" stroke-opacity=".4" stroke-width="1"/></g>',
    '<g class="sq-api-zat-phase-gas"><ellipse cx="329" cy="75" rx="49" ry="55" fill="url(#sqPhaseVapor)"/><path d="M310 102c-9-12 8-19 0-30-6-8 2-15 9-19m13 60c-8-12 8-18 2-29-5-8 3-15 9-20" fill="none" stroke="#E8FFF7" stroke-opacity=".65" stroke-width="4" stroke-linecap="round"/><circle cx="306" cy="35" r="4" fill="#D8FFF3" fill-opacity=".85"/><circle cx="340" cy="25" r="3.5" fill="#FFFFFF" fill-opacity=".85"/><circle cx="358" cy="57" r="3" fill="#B8F7E7" fill-opacity=".8"/><circle cx="320" cy="13" r="2.5" fill="#FFFFFF" fill-opacity=".7"/></g>',
    '<g fill="#D8FFF3" font-family="monospace" font-size="10" font-weight="700" letter-spacing="1.2" opacity=".82"><text x="104" y="145" text-anchor="middle">PADAT</text><text x="210" y="145" text-anchor="middle">CAIR</text><text x="330" y="145" text-anchor="middle">GAS</text></g>',
    '</svg>'
  ].join('');
}

function renderZatThermometerArt() {
  return [
    '<svg class="sq-api-zat-illustration sq-api-zat-illustration--thermometer" viewBox="0 0 420 160" width="420" height="160" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">',
    '<defs>',
    '<linearGradient id="sqThermoMetal" x1="246" y1="15" x2="312" y2="144"><stop stop-color="#F6FFF9"/><stop offset=".3" stop-color="#ABD7D4"/><stop offset=".65" stop-color="#557C83"/><stop offset="1" stop-color="#D6F4E8"/></linearGradient>',
    '<linearGradient id="sqThermoFluid" x1="0" y1="125" x2="0" y2="27" gradientUnits="userSpaceOnUse"><stop stop-color="#43BDEB"/><stop offset=".38" stop-color="#6EE7B7"/><stop offset=".7" stop-color="#FBBF65"/><stop offset="1" stop-color="#FB923C"/></linearGradient>',
    '<radialGradient id="sqThermoBulb" cx="0" cy="0" r="1" gradientTransform="translate(275 118) rotate(55) scale(29)"><stop stop-color="#FFF4D6"/><stop offset=".45" stop-color="#FBBF65"/><stop offset="1" stop-color="#D85D37"/></radialGradient>',
    '<radialGradient id="sqThermoWarmGlow" cx="0" cy="0" r="1" gradientTransform="translate(304 108) rotate(90) scale(66 86)"><stop stop-color="#FB923C" stop-opacity=".31"/><stop offset="1" stop-color="#FB923C" stop-opacity="0"/></radialGradient>',
    '</defs>',
    '<circle cx="300" cy="101" r="66" fill="url(#sqThermoWarmGlow)"/>',
    '<g class="sq-api-zat-thermo-orbit" fill="none" stroke="#A7EBD8" stroke-opacity=".22"><ellipse cx="278" cy="78" rx="94" ry="49" transform="rotate(-17 278 78)"/><ellipse cx="278" cy="78" rx="76" ry="34" transform="rotate(23 278 78)" stroke-dasharray="3 7"/></g>',
    '<g class="sq-api-zat-thermometer" transform="rotate(13 276 78)"><rect x="261" y="12" width="30" height="112" rx="15" fill="#E9FFFA" fill-opacity=".13" stroke="url(#sqThermoMetal)" stroke-width="4"/><rect x="269" y="25" width="14" height="89" rx="7" fill="#FFFFFF" fill-opacity=".12" stroke="#DDFBF2" stroke-opacity=".58"/><rect x="272" y="43" width="8" height="68" rx="4" fill="url(#sqThermoFluid)"/><circle cx="276" cy="123" r="20" fill="#E5FFF5" fill-opacity=".25" stroke="url(#sqThermoMetal)" stroke-width="4"/><circle cx="276" cy="123" r="13.5" fill="url(#sqThermoBulb)"/><path d="M268 24c3-6 10-7 14-3" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity=".9"/><path d="M294 38h8m-8 12h5m-5 12h8m-8 12h5m-5 12h8m-8 12h5" stroke="#E8FFF7" stroke-opacity=".76" stroke-width="1.6" stroke-linecap="round"/><path d="M269 45h4" stroke="#FFFFFF" stroke-opacity=".9" stroke-width="1.5" stroke-linecap="round"/></g>',
    '<g class="sq-api-zat-thermal-particles"><circle cx="228" cy="104" r="3.5" fill="#FFCA78"/><circle cx="213" cy="78" r="2.4" fill="#FBA76A"/><circle cx="330" cy="47" r="3" fill="#FBBF65"/><circle cx="346" cy="81" r="2" fill="#FFE5B5"/><circle cx="315" cy="21" r="2.5" fill="#6EE7B7"/><path d="M226 91c-7-8-4-14 0-18m105-9c-6-8-3-13 1-17m-28 79c-5-8-2-12 2-17" fill="none" stroke="#FFC77B" stroke-opacity=".68" stroke-width="1.5" stroke-linecap="round"/></g>',
    '<path d="M190 133h41" stroke="#6EE7B7" stroke-opacity=".55" stroke-width="1.2" stroke-linecap="round"/><circle cx="184" cy="133" r="3" fill="#FB923C"/>',
    '</svg>'
  ].join('');
}

function renderZatSubchapterArtwork(number) {
  if (number === 1) return renderZatMoleculeArt();
  if (number === 2) return renderZatPhaseArt();
  if (number === 3) return renderZatThermometerArt();
  return '';
}

const styles = `
  .sq-api-learning{max-width:1080px;margin:2rem auto;padding:1.25rem;border:1px solid rgba(112,101,165,.18);border-radius:22px;background:rgba(255,255,255,.82);color:inherit}
  .sq-api-learning h2,.sq-api-learning h3{margin-top:0}
  .sq-api-learning-muted{color:var(--sq-text-muted,#667085)}
  .sq-api-learning-status{padding:.85rem 1rem;border-radius:12px;background:rgba(145,130,207,.1)}
  .sq-api-learning-grid{display:grid;grid-template-columns:minmax(180px,260px) minmax(0,1fr);gap:1rem}
  .sq-api-learning select,.sq-api-learning button{font:inherit}
  .sq-api-learning select{width:100%;padding:.7rem;border:1px solid #d9d5e5;border-radius:10px;background:white}
  .sq-api-learning-content{padding:1rem;border-radius:14px;background:#f7f6fa;white-space:pre-wrap;line-height:1.7}
  .sq-api-learning-action{display:inline-flex;align-items:center;padding:.7rem 1rem;border:0;border-radius:999px;background:#7666b7;color:white;font-weight:700;cursor:pointer}
  .sq-api-learning-action:disabled{opacity:.65;cursor:wait}
  .sq-api-learning-link{color:#6555a4;font-weight:700}
  .sq-api-learning-catalog{margin-top:1.5rem}
  .sq-api-learning-catalog-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:.8rem}
  .sq-api-learning-catalog-item{padding:1rem;border:1px solid #e5e1ed;border-radius:14px;background:white}
  .sq-api-learning-catalog-item h3{margin-bottom:.35rem}
  .sq-api-learning-subchapter-list{display:grid;gap:.45rem;margin:.9rem 0 0;padding:0;list-style:none}
  .sq-api-learning-subchapter-link{display:flex;justify-content:space-between;gap:.7rem;padding:.7rem .75rem;border-radius:10px;background:#f7f6fa;color:#344b3c;text-decoration:none}
  .sq-api-learning-subchapter-link:hover,.sq-api-learning-subchapter-link:focus-visible{background:#edf1e8;outline:2px solid #78966b;outline-offset:2px}
  .sq-api-learning-subchapter-link small{flex:none;color:#667085}
  .sq-api-experience-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:.65rem;margin:1rem 0}
  .sq-api-experience-link{display:grid;gap:.3rem;padding:.85rem;border:1px solid rgba(72,98,77,.2);border-radius:12px;background:#fbfaf4;color:#344b3c;text-decoration:none;transition:transform .18s,box-shadow .18s}
  .sq-api-experience-link:hover,.sq-api-experience-link:focus-visible{transform:translateY(-2px);box-shadow:0 8px 18px rgba(38,57,43,.1)}
  .sq-api-experience-link small{color:#748176}
  @media(max-width:640px){.sq-api-learning-grid{grid-template-columns:1fr}}
  .sq-api-learning--journey{max-width:none;margin:0 auto;padding:clamp(1.1rem,3vw,2.3rem);border:0;border-radius:0;background:linear-gradient(145deg,#fffdf8 0%,#f4f0fb 58%,#eef7f8 100%);box-shadow:none;color:#39354d}
  .sq-api-journey-heading{max-width:1120px;margin:0 auto 1.4rem}
  .sq-api-journey-kicker{margin:0 0 .45rem;color:#70649f;font:700 .68rem/1.4 var(--sq-font-mono,monospace);letter-spacing:.14em;text-transform:uppercase}
  .sq-api-journey-heading h2{margin:0;color:#39354d;font:600 clamp(2rem,4vw,3rem)/1.08 var(--sq-font-display,serif)}
  .sq-api-journey-heading p{max-width:650px;margin:.6rem 0 0;color:#6f6c7f;line-height:1.7}
  .sq-api-journey-count{display:inline-flex;margin-top:.85rem;padding:.4rem .7rem;border:1px solid #e3dcef;border-radius:999px;background:rgba(255,255,255,.75);color:#62578f;font-size:.78rem;font-weight:700}
  .sq-api-experience-list{max-width:1120px;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem;margin:1.25rem auto 2rem}
  .sq-api-experience-link{position:relative;overflow:hidden;min-width:0;min-height:270px;grid-template-rows:120px auto 1fr auto;gap:.55rem;padding:0;border:1px solid #e9e4f1;border-radius:20px;background:#fffdfb;color:#39354d;box-shadow:0 12px 28px rgba(72,63,112,.07);transition:transform .22s,box-shadow .22s,border-color .22s}
  .sq-api-experience-link:hover,.sq-api-experience-link:focus-visible{transform:translateY(-5px);border-color:#c8bee3;box-shadow:0 20px 36px rgba(72,63,112,.14)}
  .sq-api-experience-art{position:relative;display:grid;place-items:center;overflow:hidden;background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.7),transparent 52%),linear-gradient(135deg,#e9e3f7,#e5f2f5)}
  .sq-api-experience-link:nth-child(3n+2) .sq-api-experience-art{background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.7),transparent 52%),linear-gradient(135deg,#e0eee2,#e8f2f2)}
  .sq-api-experience-link:nth-child(3n) .sq-api-experience-art{background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.7),transparent 52%),linear-gradient(135deg,#f6edcf,#e9e8f4)}
  .sq-api-experience-art::before,.sq-api-experience-art::after{position:absolute;content:"";width:140px;height:54px;border:1px solid rgba(98,87,143,.2);border-radius:50%;transform:rotate(-28deg)}
  .sq-api-experience-art::after{width:110px;height:43px;transform:rotate(42deg);border-color:rgba(74,159,165,.25)}
  .sq-api-experience-art>span:not(.sq-api-experience-number){position:relative;z-index:1;width:17px;height:17px;border:2px solid rgba(98,87,143,.55);border-radius:50%;background:#fff;box-shadow:0 0 0 8px rgba(255,255,255,.35)}
  .sq-api-experience-art>span:not(.sq-api-experience-number):nth-child(2){width:10px;height:10px;transform:translate(-39px,-14px);background:#84c9cf}
  .sq-api-experience-art>span:not(.sq-api-experience-number):nth-child(3){width:13px;height:13px;transform:translate(42px,13px);background:#aa9bdd}
  .sq-api-experience-image{width:100%;height:100%;object-fit:cover}
  .sq-api-experience-number{position:absolute;z-index:2;top:.75rem;left:.85rem;color:#62578f;font:700 .7rem var(--sq-font-mono,monospace);letter-spacing:.1em}
  .sq-api-experience-art--zat{isolation:isolate;border-bottom:1px solid rgba(235,255,249,.18);background:#0B2B30}
  .sq-api-experience-link .sq-api-experience-art--zat--01{background:radial-gradient(ellipse at 86% 62%,rgba(110,231,183,.23),transparent 42%),radial-gradient(ellipse at 14% 7%,rgba(2,132,199,.18),transparent 42%),linear-gradient(116deg,#0B2B30 0%,#123E51 56%,#1E4E5F 100%)}
  .sq-api-experience-link .sq-api-experience-art--zat--02{background:radial-gradient(ellipse at 50% 50%,rgba(110,231,183,.2),transparent 46%),linear-gradient(120deg,#0B3640 0%,#145B61 53%,#315F58 100%)}
  .sq-api-experience-link .sq-api-experience-art--zat--03{background:radial-gradient(ellipse at 80% 86%,rgba(251,146,60,.28),transparent 41%),radial-gradient(ellipse at 12% 8%,rgba(2,132,199,.2),transparent 38%),linear-gradient(120deg,#071E2B 0%,#0B2B30 55%,#244B51 100%)}
  .sq-api-experience-art--zat::before{z-index:0;width:100%;height:100%;inset:0;border:0;border-radius:0;transform:none;background-image:linear-gradient(rgba(221,255,247,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(221,255,247,.08) 1px,transparent 1px);background-size:22px 22px;mask-image:radial-gradient(ellipse at 80% 50%,#000 4%,transparent 78%);opacity:.65;pointer-events:none}
  .sq-api-experience-art--zat::after{z-index:0;inset:auto 2% -55% auto;width:54%;height:115%;border:0;border-radius:50%;transform:none;background:radial-gradient(circle,rgba(110,231,183,.17),transparent 68%);filter:blur(15px);opacity:.65;pointer-events:none}
  .sq-api-experience-art--zat--03::after{background:radial-gradient(circle,rgba(251,146,60,.25),transparent 68%)}
  .sq-api-experience-art--zat .sq-api-experience-number{top:.72rem;left:.8rem;display:grid;min-width:42px;height:39px;place-items:center;padding:0 .5rem;border:1px solid rgba(235,255,249,.54);border-radius:11px;color:#F2F7F6;background:rgba(242,247,246,.16);box-shadow:0 5px 16px rgba(4,24,33,.24),inset 0 1px 0 rgba(255,255,255,.35);backdrop-filter:blur(13px) saturate(1.25);-webkit-backdrop-filter:blur(13px) saturate(1.25);font-size:.9rem;text-shadow:0 1px 9px rgba(3,22,30,.35)}
  .sq-api-zat-illustration{position:absolute;z-index:1;inset:0;display:block;width:100%;height:100%;max-width:100%;overflow:visible;transform:translateZ(0) scale(1);transform-origin:68% 50%;transition:transform .5s cubic-bezier(.2,.7,.2,1),filter .5s ease;filter:drop-shadow(0 7px 10px rgba(3,20,28,.23));pointer-events:none}
  .sq-api-experience-link.group:hover .sq-api-zat-illustration,.sq-api-experience-link.group:focus-visible .sq-api-zat-illustration{transform:translateZ(0) scale(1.05);filter:drop-shadow(0 10px 15px rgba(3,20,28,.32)) drop-shadow(0 0 9px rgba(110,231,183,.16))}
  .sq-api-experience-art--zat--03 .sq-api-zat-illustration{transform-origin:70% 50%}
  .sq-api-experience-link.group:hover .sq-api-experience-art--zat--03 .sq-api-zat-illustration{filter:drop-shadow(0 10px 15px rgba(3,20,28,.32)) drop-shadow(0 0 11px rgba(251,146,60,.2))}
  .sq-api-zat-molecule-network,.sq-api-zat-molecules,.sq-api-zat-thermo-orbit{transform-box:fill-box;transform-origin:center;animation:sq-api-zat-micro-float 6.5s ease-in-out infinite}
  .sq-api-zat-molecules{animation-delay:-2.1s}
  .sq-api-zat-phase-gas{transform-box:fill-box;transform-origin:center;animation:sq-api-zat-vapor-drift 5.5s ease-in-out infinite}
  .sq-api-zat-ripple{transform-box:fill-box;transform-origin:center;animation:sq-api-zat-ripple 3.2s ease-out infinite}
  .sq-api-zat-thermal-particles{animation:sq-api-zat-heat-rise 4.4s ease-in-out infinite}
  @keyframes sq-api-zat-micro-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
  @keyframes sq-api-zat-vapor-drift{0%,100%{transform:translateY(3px);opacity:.78}50%{transform:translateY(-6px);opacity:1}}
  @keyframes sq-api-zat-ripple{0%,100%{transform:scaleX(.92);opacity:.46}50%{transform:scaleX(1.08);opacity:.82}}
  @keyframes sq-api-zat-heat-rise{0%,100%{transform:translateY(3px);opacity:.7}50%{transform:translateY(-5px);opacity:1}}
  @media(max-width:760px){.sq-api-experience-art--zat .sq-api-zat-illustration{transform-origin:70% 50%}.sq-api-experience-link.group:hover .sq-api-zat-illustration{transform:scale(1.035)}}
  @media(prefers-reduced-motion:reduce){.sq-api-experience-art--zat .sq-api-zat-illustration,.sq-api-zat-molecule-network,.sq-api-zat-molecules,.sq-api-zat-thermo-orbit,.sq-api-zat-phase-gas,.sq-api-zat-ripple,.sq-api-zat-thermal-particles{animation:none!important;transition:none!important}}

  .sq-api-experience-copy{display:grid;gap:.35rem;padding:0 1rem}
  .sq-api-experience-copy strong{color:#39354d;font-size:1.05rem;line-height:1.3}
  .sq-api-experience-copy small{color:#77748a;line-height:1.55}
  .sq-api-experience-footer{display:flex;align-items:center;justify-content:space-between;gap:.6rem;padding:.75rem 1rem 1rem;color:#62578f;font-size:.77rem;font-weight:700}
  .sq-api-experience-status{padding:.3rem .55rem;border-radius:999px;background:#f0ecfa;color:#62578f}
  .sq-api-journey-details{max-width:1120px;margin:0 auto}
  .sq-api-journey-details summary{width:max-content;max-width:100%;padding:.5rem 0;color:#62578f;font-weight:700;cursor:pointer}
`;

const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

function normalizeTitle(value) {
  return String(value ?? '').trim().toLocaleLowerCase('id').replace(/\s+/g, ' ');
}

function putMessage(container, message, kind = 'status', action = '') {
  container.innerHTML = `<p class="sq-api-learning-status" role="${kind === 'error' ? 'alert' : 'status'}">${escapeHTML(message)}${action}</p>`;
}

export function renderStructuredContent(blocks, legacyContent) {
  const esc = escapeHTML;
  if (!Array.isArray(blocks) || !blocks.length) return esc(legacyContent || 'Isi subbab belum tersedia di server.');
  const safeUrl = (value) => /^(https:\/\/|\/media\/materials\/|\/assets\/)/i.test(String(value || '')) ? esc(value) : '';
  const inline = (text) => esc(text || '')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');
  const textMarkup = (value) => String(value || '').split(/\n\s*\n/).map((paragraph) => { const lines=paragraph.split('\n'); if(lines.every(line=>/^\s*[-*]\s+/.test(line)))return `<ul>${lines.map(line=>`<li>${inline(line.replace(/^\s*[-*]\s+/,''))}</li>`).join('')}</ul>`; if(lines.every(line=>/^\s*\d+[.)]\s+/.test(line)))return `<ol>${lines.map(line=>`<li>${inline(line.replace(/^\s*\d+[.)]\s+/,''))}</li>`).join('')}</ol>`; return `<p>${inline(paragraph).replace(/\n/g,'<br>')}</p>`; }).join('');
  return blocks.map(({ type, content = {} }) => {
    const title = esc(content.title || '');
    const body = textMarkup(content.body || content.text || content.description || '');
    if (type === 'opening') return `<header class="sq-content-opening">${title ? `<h3>${title}</h3>` : ''}${body}${content.objective ? `<p><strong>Tujuan pembelajaran:</strong> ${esc(content.objective)}</p>` : ''}</header>`;
    if (type === 'heading') return `<h3>${esc(content.text || content.title || '')}</h3>`;
    if (type === 'text') return `<div class="sq-content-text">${body}</div>`;
    if (type === 'image') { const src=safeUrl(content.src); return src ? `<figure class="sq-content-figure"><img src="${src}" alt="${esc(content.alt||'')}" loading="lazy"><figcaption>${esc(content.caption||'')}</figcaption></figure>` : ''; }
    if (type === 'example') return `<aside class="sq-content-example"><strong>${title || 'Contoh di sekitar kita'}</strong>${body}${content.src && safeUrl(content.src) ? `<img src="${safeUrl(content.src)}" alt="${esc(content.alt||'')}" loading="lazy">` : ''}</aside>`;
    if (type === 'video') { const src=safeUrl(content.src); return src ? `<figure class="sq-content-video"><video controls preload="metadata"${content.poster && safeUrl(content.poster) ? ` poster="${safeUrl(content.poster)}"` : ''}>${content.subtitleUrl && safeUrl(content.subtitleUrl) ? `<track kind="captions" src="${safeUrl(content.subtitleUrl)}" srclang="id" label="Bahasa Indonesia">` : ''}<source src="${src}" type="video/mp4">Browser tidak mendukung pemutar video.</video><figcaption>${esc(content.caption||content.title||'Video pembelajaran')}</figcaption></figure>` : ''; }
    if (type === 'simulation') return `<aside class="sq-content-simulation"><strong>${title || 'Referensi simulasi'}</strong>${body}${content.url && safeUrl(content.url) ? `<a href="${safeUrl(content.url)}" target="_blank" rel="noopener noreferrer">Buka referensi</a>` : ''}</aside>`;
    if (type === 'note') return `<aside class="sq-content-note"><strong>${title || 'Catatan penting'}</strong>${body}</aside>`;
    if (type === 'summary') return `<section class="sq-content-summary"><h3>${title || 'Rangkuman'}</h3>${body}</section>`;
    return '';
  }).join('');
}

export function mountMaterialsCatalog(container, _localMaterials = [], navigate) {
  if (!container) return () => {};
  let disposed = false;
  const load = async () => {
    putMessage(container, 'Memuat daftar bab dari server…');
    try {
      const chapters = await getAllChapters();
      if (disposed) return;
      if (!chapters.length) {
        putMessage(container, 'Belum ada bab materi yang tersedia di server.');
        return;
      }
      const expandedChapters = await Promise.all(
        chapters.map((chapter) => getChapterWithSubchapters(chapter.id))
      );
      if (disposed) return;
      let completedIds = new Set();
      let progressNotice = '';
      if (isAuthenticated()) {
        try {
          const progress = await getMyProgress();
          completedIds = new Set(
            (progress.materials || [])
              .flatMap((material) => material.subchapters || [])
              .filter((item) => item.isCompleted)
              .map((item) => Number(item.subchapterId))
          );
        } catch (error) {
          progressNotice = `<p class="sq-api-learning-status" role="alert">${escapeHTML(error?.message || 'Status progres belum dapat dimuat.')}</p>`;
        }
      }
      container.innerHTML = `
        ${progressNotice}
        <div class="sq-api-learning-catalog-list">
              ${expandedChapters.map((chapter) => {
            const subchapters = chapter.subchapters || [];
            const chapterCover = chapter.coverUrl ? resolveMaterialMediaUrl(chapter.coverUrl) : '';
            return `<article class="sq-api-learning-catalog-item">
              <h3>${escapeHTML(chapter.title || 'Bab tanpa judul')}</h3>
              ${chapterCover ? `<img class="sq-api-material-cover" src="${escapeHTML(chapterCover)}" alt="${escapeHTML(chapter.coverAlt || '')}" loading="lazy">` : ''}
              ${chapter.description ? `<p class="sq-api-learning-muted">${escapeHTML(chapter.description)}</p>` : ''}
              <p class="small sq-api-learning-muted">Bab ${Number(chapter.chapterOrder || chapter.chapter_order || 0)} · ${subchapters.length} subbab</p>
              ${subchapters.length ? `<ol class="sq-api-learning-subchapter-list">${subchapters.map((item, index) => {
                const id = Number(item.id);
                const path = `/materi/pengalaman?subchapterId=${encodeURIComponent(id)}`;
                const completeLabel = completedIds.has(id) ? 'Selesai' : 'Belum selesai';
                return `<li><a class="sq-api-learning-subchapter-link" href="${path}" data-api-catalog-link="${path}"><span>${index + 1}. ${escapeHTML(item.title || `Subbab ${index + 1}`)}</span><small>${isAuthenticated() ? completeLabel : 'Buka eksplorasi'} · ↗</small></a></li>`;
              }).join('')}</ol>` : '<p class="sq-api-learning-muted">Bab ini belum memiliki subbab.</p>'}
            </article>`;
          }).join('')}
        </div>`;
    } catch (error) {
      if (disposed) return;
      putMessage(container, error?.message || 'Daftar bab gagal dimuat.', 'error', ' <button class="sq-api-learning-action" type="button" data-api-catalog-retry>Coba lagi</button>');
    }
  };
  const onClick = (event) => {
    if (event.target.closest('[data-api-catalog-retry]')) load();
    const link = event.target.closest('[data-api-catalog-link]');
    if (link && typeof navigate === 'function') {
      event.preventDefault();
      navigate(link.getAttribute('data-api-catalog-link'));
    }
  };
  container.addEventListener('click', onClick);
  load();
  return () => { disposed = true; container.removeEventListener('click', onClick); };
}

export function mountChapterLearning({ container, chapterTitle, navigate, closingCTA }) {
  if (!container) return () => {};
  let disposed = false;
  let chapter = null;
  let subchapters = [];
  let completedIds = new Set();
  let progressError = '';

  const updateClosingCTA = () => {
    const action = closingCTA?.querySelector('[data-api-continue-learning]');
    if (!action) return;
    const next = subchapters.find((item) => !completedIds.has(Number(item.id))) || subchapters[0];
    const path = next
      ? (isAuthenticated()
        ? `/materi/pengalaman?subchapterId=${encodeURIComponent(next.id)}`
        : `/login?returnTo=${encodeURIComponent(`/materi/pengalaman?subchapterId=${next.id}`)}`)
      : '/materi';
    action.href = path;
    action.textContent = next
      ? (isAuthenticated() ? 'Lanjutkan membaca materi' : 'Masuk dan mulai membaca')
      : 'Jelajahi koleksi materi lainnya';
  };

  const render = () => {
    if (disposed) return;
    if (!chapter) {
      putMessage(container, 'Memuat daftar submateri dari server…');
      return;
    }

    const cards = subchapters.map((item, index) => {
      const id = Number(item.id);
      const path = `/materi/pengalaman?subchapterId=${encodeURIComponent(id)}`;
      const done = completedIds.has(id);
      const number = String(Number(item.subchapterOrder) || index + 1).padStart(2, '0');
      const isZatChapter = /zat dan perubahannya/i.test(chapter.title || chapterTitle || '');
      const zatIllustration = isZatChapter ? renderZatSubchapterArtwork(Number(number)) : '';
      const cover = item.coverUrl ? resolveMaterialMediaUrl(item.coverUrl) : '';
      const artModifier = zatIllustration ? ` sq-api-experience-art--zat sq-api-experience-art--zat--${number}` : '';
      const cardGroup = zatIllustration ? ' group' : '';
      const artContent = zatIllustration || (cover
        ? `<img class="sq-api-experience-image" src="${escapeHTML(cover)}" alt="" loading="lazy">`
        : '<span></span><span></span><span></span>');
      const duration = Number(item.durationMinutes ?? item.duration);
      return `<a class="sq-api-experience-link${cardGroup}" href="${path}" data-api-experience-link aria-label="Baca ${escapeHTML(item.title || `Submateri ${number}`)}">
        <span class="sq-api-experience-art${artModifier}" aria-hidden="true"><span class="sq-api-experience-number">${number}</span>${artContent}</span>
        <span class="sq-api-experience-copy"><strong>${escapeHTML(item.title || `Submateri ${number}`)}</strong><small>${escapeHTML(item.summary || 'Baca catatan dan penjelasan pada submateri ini.')}</small></span>
        <span class="sq-api-experience-footer"><span class="sq-api-experience-status">${done ? 'Sudah dibaca' : 'Materi tersedia'}</span><span>${Number.isFinite(duration) && duration > 0 ? `${duration} menit · ` : ''}Buka materi →</span></span>
      </a>`;
    }).join('');

    container.innerHTML = `
      <section class="sq-api-learning sq-api-learning--journey" aria-labelledby="sq-api-learning-title">
        <header class="sq-api-journey-heading">
          <p class="sq-api-journey-kicker">SCIQUEST7 · JURNAL EKSPLORASI</p>
          <h2 id="sq-api-learning-title">Jelajahi Materi</h2>
          <p>Baca setiap submateri tentang ${escapeHTML(chapter.title || chapterTitle || 'materi IPA')}. Penjelasan, ilustrasi, dan video pembelajaran tersusun dalam catatan masing-masing.</p>
          <span class="sq-api-journey-count">${subchapters.length} submateri tersedia</span>
        </header>
        ${progressError ? `<p class="sq-api-learning-status" role="status">${escapeHTML(progressError)} Daftar materi tetap dapat dibuka.</p>` : ''}
        <nav class="sq-api-experience-list" id="sq-api-experience-list" aria-label="Daftar submateri">
          ${cards || '<p class="sq-api-learning-status">Submateri untuk bab ini sedang disiapkan.</p>'}
        </nav>
      </section>`;
    updateClosingCTA();
  };

  const onClick = (event) => {
    const experienceLink = event.target.closest('[data-api-experience-link]');
    if (experienceLink && typeof navigate === 'function' && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      navigate(experienceLink.getAttribute('href'));
      return;
    }
    if (event.target.closest('[data-api-material-retry]')) init();
    const continueLink = event.target.closest('[data-api-continue-learning]');
    if (continueLink && typeof navigate === 'function' && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      navigate(continueLink.getAttribute('href'));
    }
  };

  const init = async () => {
    try {
      const chapters = await getAllChapters();
      if (disposed) return;
      chapter = chapters.find((item) => normalizeTitle(item.title) === normalizeTitle(chapterTitle)) || null;
      if (!chapter) {
        putMessage(container, `Bab “${chapterTitle}” belum ditemukan di server.`, 'error', ' <button class="sq-api-learning-action" type="button" data-api-material-retry>Coba lagi</button>');
        return;
      }
      const completeChapter = await getChapterWithSubchapters(chapter.id);
      if (disposed) return;
      chapter = completeChapter;
      subchapters = completeChapter.subchapters || [];
      completedIds = new Set();
      progressError = '';
      if (isAuthenticated()) {
        try {
          const progress = await getMyProgress();
          const chapterProgress = (progress.materials || []).find((item) => Number(item.chapterId) === Number(chapter.id));
          completedIds = new Set((chapterProgress?.subchapters || [])
            .filter((item) => item.isCompleted)
            .map((item) => Number(item.subchapterId)));
        } catch (error) {
          progressError = error?.message || 'Status baca belum dapat dimuat.';
        }
      }
      render();
    } catch (error) {
      if (!disposed) putMessage(container, error?.message || 'Daftar materi gagal dimuat.', 'error', ' <button class="sq-api-learning-action" type="button" data-api-material-retry>Coba lagi</button>');
    }
  };

  container.addEventListener('click', onClick);
  closingCTA?.addEventListener('click', onClick);
  init();
  return () => {
    disposed = true;
    container.removeEventListener('click', onClick);
    closingCTA?.removeEventListener('click', onClick);
  };
}

export function renderCatalogContainer() {
  return `<section class="sq-api-learning sq-api-learning-catalog" aria-labelledby="sq-api-catalog-title"><style>${styles}</style><h2 id="sq-api-catalog-title">Daftar bab di server</h2><div data-sq-material-api-catalog><p class="sq-api-learning-status" role="status">Memuat daftar materi…</p></div></section>`;
}

export function renderChapterContainer() {
  return `<section id="sq-chapter-learning" class="sq-api-learning sq-api-learning--journey"><style>${styles}</style><div data-sq-chapter-api-learning><p class="sq-api-learning-status" role="status">Memuat materi dari server…</p></div></section>`;
}
