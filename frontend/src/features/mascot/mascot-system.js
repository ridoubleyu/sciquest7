/* =========================================================
   SCIQUEST 7 — SELECTIVE ROUTE MASCOTS
   Lumi is the primary robot mascot. Small bee stickers are
   reserved for selected summary / collection cards only.
========================================================= */

const BEE_SVG = '<svg viewBox="0 0 64 56" role="presentation" focusable="false"><g class="sq-mascot-bee__wings"><ellipse class="sq-mascot-bee__wing" cx="23" cy="18" rx="9" ry="12" fill="#f8fbf3" fill-opacity=".94" stroke="#b8d5c6" stroke-width="1.5" transform="rotate(-30 23 18)"/><ellipse class="sq-mascot-bee__wing" cx="40" cy="17" rx="8" ry="11" fill="#f8fbf3" fill-opacity=".94" stroke="#b8d5c6" stroke-width="1.5" transform="rotate(28 40 17)"/></g><g class="sq-mascot-bee__body"><ellipse cx="33" cy="32" rx="17" ry="12.5" fill="#f4c84e" stroke="#8d6827" stroke-width="1.6"/><path d="M25 21.5 Q19 32 25 42 M34 19.5 Q28 32 34 44 M43 22 Q38 32 43 41" fill="none" stroke="#3b3730" stroke-width="4.4" stroke-linecap="round"/></g><g class="sq-mascot-bee__head"><circle cx="16.5" cy="29" r="9.1" fill="#f4c84e" stroke="#8d6827" stroke-width="1.5"/><circle cx="14" cy="27.5" r="1.25" fill="#283a35"/><circle cx="20" cy="27.5" r="1.25" fill="#283a35"/><path d="M15.3 32 Q17.2 34 19 32" fill="none" stroke="#7b5130" stroke-width="1.2" stroke-linecap="round"/><path d="M12 20 Q8 12 12 10 M20 20 Q23 12 20 10" fill="none" stroke="#8d6827" stroke-width="1.4" stroke-linecap="round"/><circle cx="12" cy="10" r="1.8" fill="#8d6827"/><circle cx="20" cy="10" r="1.8" fill="#8d6827"/></g><path d="M49 33 Q56 31 58 36" fill="none" stroke="#8d6827" stroke-width="1.6" stroke-linecap="round"/><circle cx="59" cy="37" r="2.2" fill="#f4c84e"/></svg>';

const BEE_PLACEMENTS = Object.freeze([
  ['.sq-student-stat--xp', 'hop'],
  ['.sq-student-stat--chapters', 'look'],
  ['.sq-student-continue-card', 'walk'],
  ['.journal-world:nth-child(2) .journal-world-art', 'hover'],
  ['.sq-progress-hero-art', 'hop'],
  ['.sq-progress-achievement:nth-child(2)', 'look'],
  ['.sq-klasifikasi-hero-visual', 'hover'],
  ['.sq-ekologi-hero-visual', 'walk']
]);

const ROBOT_MOTIONS = Object.freeze([
  ['.sq-student-mascot', 'float'],
  ['.sq-student-expedition-art img', 'walk'],
  ['.sq-profile-about-art img', 'look']
]);

export function mountMascotDecorations(root) {
  if (!root || typeof root.querySelector !== 'function') return () => {};

  const insertedBees = [];
  const motionClasses = [];
  const addedHostClasses = new Set();

  for (const [selector, motion] of BEE_PLACEMENTS) {
    const host = root.querySelector(selector);
    if (!host || host.querySelector('.sq-mascot-bee')) continue;

    if (!host.classList.contains('sq-mascot-host')) {
      host.classList.add('sq-mascot-host');
      addedHostClasses.add(host);
    }

    const bee = document.createElement('span');
    bee.className = 'sq-mascot-bee sq-mascot-bee--' + motion;
    bee.setAttribute('aria-hidden', 'true');
    bee.innerHTML = BEE_SVG;
    bee.dataset.sqMascotSticker = 'bee';
    host.append(bee);
    insertedBees.push(bee);
  }

  for (const [selector, motion] of ROBOT_MOTIONS) {
    root.querySelectorAll(selector).forEach((image) => {
      const className = 'sq-mascot-motion--' + motion;
      if (image.classList.contains(className)) return;
      image.classList.add(className);
      image.dataset.sqMascotMotion = motion;
      motionClasses.push({ image, className });
    });
  }

  const nameplateHost = root.querySelector('.sq-student-hero-art');
  let nameplate = null;
  if (nameplateHost && !nameplateHost.querySelector('.sq-mascot-nameplate')) {
    nameplate = document.createElement('span');
    nameplate.className = 'sq-mascot-nameplate';
    nameplate.textContent = 'LUMI · MASKOT UTAMA';
    nameplate.setAttribute('aria-label', 'Lumi, maskot utama SciQuest 7');
    nameplateHost.prepend(nameplate);
  }

  return () => {
    insertedBees.forEach((bee) => bee.remove());
    addedHostClasses.forEach((host) => host.classList.remove('sq-mascot-host'));
    motionClasses.forEach(({ image, className }) => {
      image.classList.remove(className);
      if (image.dataset.sqMascotMotion) delete image.dataset.sqMascotMotion;
    });
    nameplate?.remove();
  };
}
