import discoveryArt from '../assets/images/backgrounds/bg-matter-lab.webp';
import wordmark from '../assets/images/brand/sciquest7-wordmark.webp';
import { register } from '../services/auth-service.js';

const styles = `

  /* Register-only shell sizing: keep the document vertically scrollable. */
  body:has(.sq-register){height:auto!important;min-height:100svh!important;max-height:none!important;overflow-x:clip!important;overflow-y:auto!important}
  body:has(.sq-register) #app,body:has(.sq-register) .sq-app,body:has(.sq-register) .sq-workspace{height:auto!important;min-height:100svh!important;max-height:none!important;overflow:visible!important}
  body:has(.sq-register) .sq-header,body:has(.sq-register) [data-sq-footer],body:has(.sq-register) [data-sq-ambient]{display:none!important}
  body:has(.sq-register) .sq-main{display:flex;flex:1 0 auto;min-height:100svh;height:auto!important;max-height:none!important;padding:0;overflow:visible!important}
  body:has(.sq-register) .sq-page-content{display:flex;flex:1 0 auto;min-height:100svh;height:auto!important;overflow:visible!important}
  body:has(.sq-register) .sq-page-content>.sq-page-enter{display:flex;flex:1 0 auto;width:100%;min-width:0;min-height:100svh;height:auto!important;overflow:visible!important}

  .sq-register,.sq-register *{box-sizing:border-box}
  .sq-register{--reg-ink:#092f43;--reg-muted:#4c6e78;--reg-sage:#087f83;--reg-paper:#f2f8ef;--reg-line:rgba(7,82,104,.18);display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto 1fr;width:100%;min-width:0;min-height:100svh;flex:1 0 auto;color:var(--reg-ink);background:linear-gradient(135deg,#dcefe7,#d4edf1 56%,#edf4df);font-family:var(--sq-font-body,'DM Sans',sans-serif);font-size:16px;overflow:visible}

  /* Banner height follows its content rather than cropping the copy. */
  .sq-register-scene{position:relative;display:flex;min-width:0;min-height:clamp(248px,38svh,390px);flex-direction:column;justify-content:space-between;isolation:isolate;overflow:hidden;padding:clamp(1.15rem,3.5vw,2.6rem);color:#fffdf5;background:#06445f}
  .sq-register-scene::before{content:'';position:absolute;inset:0;z-index:-3;background:linear-gradient(180deg,rgba(4,41,63,.64) 0%,rgba(4,74,89,.16) 43%,rgba(3,45,64,.8) 100%),url('\${discoveryArt}') center 52%/cover no-repeat;transform:scale(1.02);animation:sq-register-image .9s ease-out both}
  .sq-register-scene::after{content:'';position:absolute;inset:10px;z-index:-1;border:1px dashed rgba(208,248,232,.56);border-radius:4px 22px 5px 18px;pointer-events:none}
  .sq-register-grain{position:absolute;inset:0;z-index:-2;opacity:.15;background-image:radial-gradient(rgba(255,247,220,.6) .55px,transparent .7px);background-size:7px 7px;mix-blend-mode:soft-light;pointer-events:none}
  .sq-register-brand{display:inline-flex;align-items:center;gap:.75rem;width:max-content;min-height:44px;max-width:100%;color:#fffdf4;text-decoration:none}
  .sq-register-wordmark{display:block;width:170px;max-width:min(45vw,170px);max-height:42px;object-fit:contain;object-position:left center;filter:brightness(0) invert(1)}
  .sq-register-brand-mark{display:grid;width:2.7rem;aspect-ratio:1;place-items:center;border:1px solid rgba(214,252,232,.72);border-radius:50% 50% 46% 54%;background:rgba(112,194,179,.2);box-shadow:inset 0 0 0 4px rgba(255,255,255,.08);font:600 1rem var(--sq-font-mono,'IBM Plex Mono',monospace)}
  .sq-register-brand-name{font:600 1.05rem var(--sq-font-editorial,'Cormorant Garamond',Georgia,serif);letter-spacing:.015em}
  .sq-register-mobile-brand{display:none!important}
  .sq-register-scene-copy{position:relative;z-index:2;max-width:560px;margin:auto 0;padding:clamp(1.1rem,4vh,2.2rem) 0;animation:sq-register-rise .65s .12s ease-out both}
  .sq-register-kicker{display:flex;align-items:center;gap:.65rem;margin:0 0 1.1rem;color:#a9e4c6;font:600 12px var(--sq-font-mono,'IBM Plex Mono',monospace);letter-spacing:.14em;text-transform:uppercase}
  .sq-register-kicker::before{content:'';width:1.65rem;height:1px;flex:0 0 auto;background:#7fd7bb}
  .sq-register-scene h1{max-width:540px;margin:0;color:#fffdf5;font:600 clamp(2.65rem,6vw,5.2rem)/.94 var(--sq-font-editorial,'Cormorant Garamond',Georgia,serif);letter-spacing:-.04em;text-wrap:balance}
  .sq-register-scene h1 em{color:#bde89d;font-weight:500}
  .sq-register-scene-description{max-width:430px;margin:1rem 0 0;color:#e1f4eb;font-size:16px;line-height:1.65}
  .sq-register-field-note{position:relative;z-index:2;display:flex;align-items:flex-end;justify-content:space-between;gap:1rem;color:rgba(255,253,245,.9)}
  .sq-register-field-note p{margin:0}
  .sq-register-note-label{font:600 12px var(--sq-font-mono,'IBM Plex Mono',monospace);letter-spacing:.12em;text-transform:uppercase}
  .sq-register-note-caption{margin-top:.35rem!important;font:italic 1rem var(--sq-font-editorial,'Cormorant Garamond',Georgia,serif)}
  .sq-register-sketch{display:flex;align-items:center;gap:9px;color:#f4dfac;transform:rotate(-8deg)}
  .sq-register-sketch i{display:block;width:35px;height:35px;border:1px solid rgba(255,245,214,.82);border-radius:50%}
  .sq-register-sketch i:nth-child(2){width:13px;height:13px;margin-left:-20px;background:#e2c986}
  .sq-register-sketch i:nth-child(3){width:7px;height:7px;margin-left:-5px;background:#fff7d9}
  .sq-register-bubble{position:absolute;z-index:1;display:block;border:1px solid rgba(190,245,230,.75);border-radius:50%;background:radial-gradient(circle at 32% 25%,rgba(255,255,255,.7),rgba(99,205,188,.2) 42%,rgba(255,255,255,.04) 70%);box-shadow:inset -5px -7px 12px rgba(207,229,232,.17),0 4px 16px rgba(22,45,55,.12);animation:sq-register-float 7s ease-in-out infinite;pointer-events:none}
  .sq-register-bubble--one{width:48px;height:48px;top:19%;right:15%}
  .sq-register-bubble--two{width:23px;height:23px;top:31%;right:8%;animation-delay:-2s}
  .sq-register-bubble--three{width:15px;height:15px;top:47%;left:10%;animation-delay:-4s}
  .sq-register-bubble--four{width:30px;height:30px;right:26%;bottom:24%;animation-delay:-1s}
  .sq-register-orbit{position:absolute;z-index:1;top:42%;right:13%;width:91px;height:56px;border:1px solid rgba(255,255,255,.66);border-radius:50%;transform:rotate(-27deg);pointer-events:none}
  .sq-register-orbit::before,.sq-register-orbit::after{content:'';position:absolute;inset:0;border:inherit;border-radius:inherit;transform:rotate(60deg)}
  .sq-register-orbit::after{inset:48% auto auto 48%;width:8px;height:8px;border:0;background:#e5ca8f;box-shadow:0 0 12px rgba(255,239,194,.8)}
  .sq-register-spark{position:absolute;z-index:1;color:#c4ef9f;font-size:16px;opacity:.9;pointer-events:none}
  .sq-register-spark--one{top:27%;left:14%;animation:sq-register-twinkle 4s ease-in-out infinite}
  .sq-register-spark--two{top:54%;right:18%;font-size:12px;animation:sq-register-twinkle 5s -1s ease-in-out infinite}
  .sq-register-spark--three{right:34%;bottom:18%;font-size:12px}

  /* Form panel grows naturally when validation messages are visible. */
  .sq-register-panel{position:relative;display:flex;align-items:center;justify-content:center;min-width:0;padding:clamp(1.35rem,4vw,3.5rem);background-color:#f4f8ef;background-image:radial-gradient(rgba(7,78,99,.08) .55px,transparent .7px),linear-gradient(135deg,rgba(255,255,255,.86),transparent 58%),repeating-linear-gradient(132deg,transparent 0 110px,rgba(12,126,132,.035) 111px 112px,transparent 113px 200px);container-type:inline-size;container-name:register-panel}
  .sq-register-form-wrap{width:100%;max-width:650px;min-width:0;margin:auto}
  .sq-register-panel-kicker{margin:0 0 .55rem;color:#087f83;font:600 12px var(--sq-font-mono,'IBM Plex Mono',monospace);letter-spacing:.14em;text-transform:uppercase}
  .sq-register-panel h2{margin:0;color:#07394f;font:600 clamp(2.3rem,4.2vw,3.35rem)/.98 var(--sq-font-editorial,'Cormorant Garamond',Georgia,serif);letter-spacing:-.035em}
  .sq-register-intro{margin:.65rem 0 1.25rem;color:var(--reg-muted);font-size:15px;line-height:1.55}
  .sq-register-form-wrap form{display:grid;grid-template-columns:minmax(0,1fr);min-width:0;column-gap:1rem;row-gap:.1rem}
  .sq-register-field{min-width:0;margin-top:.65rem}
  .sq-register-field label{display:block;margin-bottom:.38rem;color:#164d5f;font-size:14px;font-weight:700}
  .sq-register-field input{display:block;width:100%;min-width:0;min-height:48px;border:1px solid #b9d1ca;border-radius:7px 12px 7px 7px;padding:.7rem .9rem;color:#29372f;background:rgba(255,255,255,.87);font-family:var(--sq-font-body,'DM Sans',sans-serif);font-size:16px;line-height:1.35;transition:border-color .2s,box-shadow .2s,background .2s}
  .sq-register-field input::placeholder{color:#89918a;opacity:1}
  .sq-register-field input:focus{border-color:#087f83;outline:0;background:#fff;box-shadow:0 0 0 4px rgba(8,127,131,.14)}
  .sq-register-password{display:flex;min-width:0;gap:.5rem}
  .sq-register-password input{min-width:0;flex:1 1 auto}
  .sq-register-reveal{flex:0 0 auto;min-width:94px;min-height:48px;border:1px solid #b6d4d0;border-radius:7px 12px 7px 7px;padding:0 .7rem;color:#075c78;background:#e4f1e9;font:600 13px var(--sq-font-body,'DM Sans',sans-serif);white-space:nowrap;cursor:pointer;transition:background .2s,border-color .2s}
  .sq-register-reveal:hover{border-color:#087f83;background:#d6eee6}
  .sq-register-hint,.sq-register-error{margin:.3rem 0 0;font-size:12px;line-height:1.4;overflow-wrap:anywhere}
  .sq-register-hint{color:#748078}
  .sq-register-error{min-height:1em;color:#a03b37}
  .sq-register-strength{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin-top:.45rem}
  .sq-register-strength i{height:4px;border-radius:5px;background:#deded2;transition:background .2s}
  .sq-register-strength[data-strength='1'] i:nth-child(-n+1){background:#b66653}
  .sq-register-strength[data-strength='2'] i:nth-child(-n+2){background:#c59b57}
  .sq-register-strength[data-strength='3'] i:nth-child(-n+3){background:#81976d}
  .sq-register-strength[data-strength='4'] i{background:#466c56}
  .sq-register-strength-label{min-height:1em;margin:.22rem 0 0;color:#758078;font-size:12px;line-height:1.35}
  .sq-register-status{min-height:1.25rem;margin:.45rem 0 0;color:#47634e;font-size:13px;line-height:1.45;overflow-wrap:anywhere}
  .sq-register-status[data-error-state='true']{color:#a03b37}
  .sq-register-submit{position:relative;display:flex;width:100%;min-height:51px;align-items:center;justify-content:center;gap:.6rem;margin-top:.65rem;border:0;border-radius:999px 7px 999px 7px;color:#fffdf5;background:linear-gradient(115deg,#075b78,#087f83);box-shadow:0 4px 0 #06465f,0 9px 19px rgba(5,73,99,.18);font:700 15px var(--sq-font-body,'DM Sans',sans-serif);cursor:pointer;transition:transform .2s,background .2s,box-shadow .2s}
  .sq-register-submit:hover:not(:disabled){transform:translateY(-2px);background:linear-gradient(115deg,#064b69,#066b70);box-shadow:0 6px 0 #06465f,0 12px 22px rgba(5,73,99,.22)}
  .sq-register-submit:active:not(:disabled){transform:translateY(2px);box-shadow:0 2px 0 #06465f}
  .sq-register-submit:disabled{opacity:.76;cursor:wait}
  .sq-register-submit[data-loading='true']::before{content:'';width:14px;height:14px;border:2px solid rgba(255,255,255,.45);border-top-color:#fff;border-radius:50%;animation:sq-register-spin .7s linear infinite}
  .sq-register-divider{display:flex;align-items:center;gap:.75rem;margin:1rem 0 .75rem;color:#64868b;font:500 12px var(--sq-font-mono,'IBM Plex Mono',monospace);letter-spacing:.12em;text-transform:uppercase}
  .sq-register-divider::before,.sq-register-divider::after{content:'';height:1px;flex:1;background:rgba(8,91,115,.2)}
  .sq-register-links{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.5rem 1rem}
  .sq-register-links a,.sq-register-success-link{display:inline-flex;align-items:center;min-height:44px;color:#08777d;font-size:13px;font-weight:650;line-height:1.4;text-decoration-thickness:1px;text-underline-offset:3px}
  .sq-register-links a:hover,.sq-register-success-link:hover{color:#06465f}
  .sq-register-footnote{margin:1rem 0 0;color:#6b8c8c;font:500 12px/1.4 var(--sq-font-mono,'IBM Plex Mono',monospace);letter-spacing:.05em;text-align:center}
  .sq-register-success{padding:1rem 1.1rem;border:1px solid rgba(8,127,131,.28);border-radius:4px 15px 5px 13px;background:rgba(224,243,231,.8);box-shadow:4px 5px 0 rgba(70,108,86,.08)}
  .sq-register-success[hidden]{display:none}
  .sq-register-success-mark{display:grid;width:2rem;height:2rem;place-items:center;border-radius:50%;color:#fff;background:#087f83;font-size:16px}
  .sq-register-success h3{margin:.65rem 0 .3rem;color:#304536;font:600 1.35rem var(--sq-font-editorial,'Cormorant Garamond',Georgia,serif)}
  .sq-register-success p{margin:.25rem 0 .7rem;color:#58685b;font-size:14px;line-height:1.5}

  /* Two fields per row only when the form panel itself has at least 520px. */
  @container register-panel (min-width:520px){
    .sq-register-form-wrap form{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:1rem}
    .sq-register-status,.sq-register-submit,.sq-register-divider,.sq-register-links,.sq-register-footnote,.sq-register-success{grid-column:1/-1}
  }

  @keyframes sq-register-float{0%,100%{transform:translate3d(0,0,0)}50%{transform:translate3d(3px,-12px,0)}}
  @keyframes sq-register-twinkle{0%,100%{opacity:.45;transform:scale(.88)}50%{opacity:1;transform:scale(1.08)}}
  @keyframes sq-register-rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
  @keyframes sq-register-image{from{opacity:.65;transform:scale(1.06)}to{opacity:1;transform:scale(1.02)}}
  @keyframes sq-register-spin{to{transform:rotate(360deg)}}

  /* Stack banner above the form below 1024px, including landscape tablets. */
  @media(max-width:1023px){
    .sq-register{grid-template-columns:minmax(0,1fr);grid-template-rows:auto 1fr}
    .sq-register-scene{min-height:clamp(230px,38svh,360px);padding:clamp(1rem,3.2vw,2rem)}
    .sq-register-scene-copy{margin:auto 0 0;padding:1.2rem 0 .3rem}
    .sq-register-scene h1{font-size:clamp(2.3rem,7vw,4rem)}
    .sq-register-scene-description{max-width:52ch;margin:.65rem 0 0;font-size:15px;line-height:1.55}
    .sq-register-field-note{display:none}
    .sq-register-panel{justify-content:flex-start;padding:clamp(1.25rem,4vw,2.6rem)}
    .sq-register-form-wrap{margin:0 auto}
    .sq-register-panel h2{font-size:clamp(2.35rem,5.8vw,3.2rem)}
  }
  @media(max-width:600px){
    .sq-register-scene{min-height:clamp(230px,40svh,310px);padding:1rem 1.2rem 1.15rem}
    .sq-register-scene::after{inset:8px;border-radius:3px 13px 4px 12px}
    .sq-register-wordmark{width:150px;max-width:60vw;max-height:38px}
    .sq-register-scene-copy{padding:1rem 0 .15rem}
    .sq-register-kicker{margin-bottom:.55rem;font-size:12px;letter-spacing:.1em}
    .sq-register-scene h1{font-size:clamp(2.1rem,9vw,3.1rem)}
    .sq-register-scene-description{margin:.45rem 0 0;font-size:14px;line-height:1.45}
    .sq-register-orbit,.sq-register-spark--one{display:none}
    .sq-register-bubble--one{top:15%;right:17%;width:32px;height:32px}
    .sq-register-bubble--two{top:40%;right:8%;width:16px;height:16px}
    .sq-register-bubble--three{top:55%;left:auto;right:28%;width:12px;height:12px}
    .sq-register-bubble--four{display:none}
    .sq-register-panel{padding:1.35rem 1.2rem 2rem}
    .sq-register-panel-kicker{margin-bottom:.45rem}
    .sq-register-panel h2{font-size:clamp(2.15rem,9vw,2.75rem)}
    .sq-register-intro{margin:.5rem 0 .85rem;font-size:14px}
    .sq-register-field{margin-top:.55rem}
    .sq-register-field label{margin-bottom:.3rem;font-size:13px}
    .sq-register-divider{margin:.8rem 0 .55rem}
    .sq-register-links{align-items:flex-start;flex-direction:column;gap:.15rem}
    .sq-register-footnote{margin-top:.75rem}
  }
  @media(max-width:360px){
    .sq-register-scene{min-height:245px;padding-inline:1rem}
    .sq-register-scene h1{font-size:2.05rem}
    .sq-register-panel{padding-inline:1rem}
    .sq-register-password{gap:.35rem}
    .sq-register-reveal{min-width:88px;padding-inline:.45rem}
  }
  @media(max-height:460px) and (max-width:1023px){
    .sq-register-scene{min-height:210px}
    .sq-register-scene-copy{padding:.7rem 0 .1rem}
    .sq-register-scene h1{font-size:clamp(2rem,7vh,2.8rem)}
    .sq-register-scene-description{margin:.35rem 0 0;font-size:13px;line-height:1.4}
    .sq-register-panel{padding-top:1rem;padding-bottom:1.2rem}
  }

  /* Desktop split view starts at 1024px; the page and form can still grow. */
  @media(min-width:1024px){
    .sq-register{grid-template-columns:minmax(0,1.04fr) minmax(0,.96fr);grid-template-rows:minmax(0,1fr);min-height:100svh}
    .sq-register-scene{min-height:100svh;padding:clamp(1.35rem,3vw,3rem)}
    .sq-register-scene-copy{margin:auto 0;padding:1.4rem 0}
    .sq-register-scene h1{font-size:clamp(2.7rem,4.4vw,5rem)}
    .sq-register-panel{align-items:center;padding:clamp(1.4rem,3vw,3rem)}
    .sq-register-form-wrap{margin:auto}
  }
  @media(prefers-reduced-motion:reduce){
    .sq-register *, .sq-register *::before, .sq-register *::after{animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important;transition-duration:.01ms!important}
  }

`;

function emailMessage(email) {
  if (!email) return 'Email wajib diisi.';
  if (email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Masukkan alamat email yang valid.';
  return '';
}

function passwordStrength(password) {
  if (!password) return 0;
  const classes = [/[a-z]/.test(password), /[A-Z]/.test(password), /\d/.test(password), /[^A-Za-z0-9]/.test(password)].filter(Boolean).length;
  let strength = password.length >= 8 ? 1 : 0;
  if (password.length >= 12) strength++;
  if (classes >= 3) strength++;
  if (classes === 4 && password.length >= 12) strength++;
  return Math.min(strength, 4);
}

export function renderPage({ state, navigate }) {
  let root;
  let submitting = false;
  let completed = false;

  return {
    html: `
      <style>${styles}</style>
      <div class="sq-register" data-sq-register>
        <aside class="sq-register-scene" aria-label="Ilustrasi dunia eksplorasi sains">
          <span class="sq-register-grain" aria-hidden="true"></span>
          <span class="sq-register-bubble sq-register-bubble--one" aria-hidden="true"></span><span class="sq-register-bubble sq-register-bubble--two" aria-hidden="true"></span><span class="sq-register-bubble sq-register-bubble--three" aria-hidden="true"></span><span class="sq-register-bubble sq-register-bubble--four" aria-hidden="true"></span>
          <span class="sq-register-spark sq-register-spark--one" aria-hidden="true">✦</span><span class="sq-register-spark sq-register-spark--two" aria-hidden="true">✧</span><span class="sq-register-spark sq-register-spark--three" aria-hidden="true">✦</span><span class="sq-register-orbit" aria-hidden="true"></span>
          <a class="sq-register-brand" href="/" data-register-route aria-label="SciQuest 7, kembali ke beranda"><img class="sq-register-wordmark" src="${wordmark}" alt="SciQuest 7" style="width:170px;max-height:42px;object-fit:contain;object-position:left center;filter:brightness(0) invert(1)"></a>
          <div class="sq-register-scene-copy"><p class="sq-register-kicker">Begin your science journey</p><h1>Every Explorer<br/><em>Starts Somewhere.</em></h1><p class="sq-register-scene-description">Temukan hal baru, pelajari sesuatu yang menarik, dan mulai petualangan sainsmu bersama SciQuest7.</p></div>
          <div class="sq-register-field-note"><div><p class="sq-register-note-label">Discovery note · 01</p><p class="sq-register-note-caption">“Curiosity opens every door.”</p></div><span class="sq-register-sketch" aria-hidden="true"><i></i><i></i><i></i></span></div>
        </aside>
        <section class="sq-register-panel" aria-labelledby="sq-register-title">
          <div class="sq-register-form-wrap">
            <a class="sq-register-mobile-brand" href="/" data-register-route><span class="sq-register-mobile-brand-mark" aria-hidden="true">S7</span>SciQuest7</a>
            <p class="sq-register-panel-kicker">A new chapter begins here</p>
            <h2 id="sq-register-title">Join the Exploration!</h2>
            <p class="sq-register-intro">Buat akunmu dan mulai perjalanan belajar sains yang lebih seru.</p>
            <form data-register-form novalidate>
              <div class="sq-register-field"><label for="register-name">Full Name</label><input id="register-name" name="name" autocomplete="name" required maxlength="100" placeholder="Masukkan nama lengkap" aria-describedby="register-name-error"><p class="sq-register-error" id="register-name-error" data-error="name" aria-live="polite"></p></div>
              <div class="sq-register-field"><label for="register-email">Email Address</label><input id="register-email" name="email" type="email" autocomplete="email" required maxlength="150" placeholder="Masukkan email aktif" aria-describedby="register-email-error"><p class="sq-register-error" id="register-email-error" data-error="email" aria-live="polite"></p></div>
              <div class="sq-register-field"><label for="register-password">Password</label><div class="sq-register-password"><input id="register-password" name="password" type="password" autocomplete="new-password" required aria-describedby="register-password-hint register-password-strength register-password-error" placeholder="Buat password"><button class="sq-register-reveal" type="button" data-toggle-password="register-password" aria-pressed="false" aria-label="Tampilkan password">Tampilkan</button></div><div class="sq-register-strength" data-password-meter data-strength="0" role="progressbar" aria-label="Kekuatan password" aria-valuemin="0" aria-valuemax="4" aria-valuenow="0"><i></i><i></i><i></i><i></i></div><p class="sq-register-strength-label" id="register-password-strength" data-password-strength>Gunakan minimal 8 karakter.</p><p class="sq-register-hint" id="register-password-hint">Minimal 8 karakter dan maksimal 72 byte.</p><p class="sq-register-error" id="register-password-error" data-error="password" aria-live="polite"></p></div>
              <div class="sq-register-field"><label for="register-confirm">Confirm Password</label><div class="sq-register-password"><input id="register-confirm" name="confirmPassword" type="password" autocomplete="new-password" required aria-describedby="register-confirm-error" placeholder="Ulangi password"><button class="sq-register-reveal" type="button" data-toggle-password="register-confirm" aria-pressed="false" aria-label="Tampilkan konfirmasi password">Tampilkan</button></div><p class="sq-register-error" id="register-confirm-error" data-error="confirmPassword" aria-live="polite"></p></div>
              <p class="sq-register-status" data-register-status role="status" aria-live="polite"></p>
              <button class="sq-register-submit" type="submit" data-register-submit><span data-register-submit-label>Create My Account</span><span aria-hidden="true">↗</span></button>
            </form>
            <section class="sq-register-success" data-register-success role="status" aria-live="polite" hidden><span class="sq-register-success-mark" aria-hidden="true">✓</span><h3>Account created successfully!</h3><p>Selamat datang di SciQuest7. Akunmu siap digunakan dan sesi login sudah aktif.</p><a class="sq-register-success-link" href="/dashboard" data-register-route>Mulai petualangan belajar ↗</a></section>
            <div class="sq-register-divider">Continue your journey</div>
            <div class="sq-register-links"><a href="/login" data-register-route>Sudah punya akun? Login di sini.</a><a href="/" data-register-route>← Kembali ke landing page</a></div>
            <p class="sq-register-footnote">SCIQUEST7 · RUANG UNTUK RASA INGIN TAHU</p>
          </div>
        </section>
      </div>`,
    mount({ outlet }) {
      root = outlet.querySelector('[data-sq-register]');
      const form = root?.querySelector('[data-register-form]');
      if (!form) return;
      const status = root.querySelector('[data-register-status]');
      const submit = root.querySelector('[data-register-submit]');
      const submitLabel = root.querySelector('[data-register-submit-label]');
      const success = root.querySelector('[data-register-success]');
      const field = (name) => form.elements.namedItem(name);
      const setError = (name, message = '') => {
        const input = field(name);
        const error = root.querySelector(`[data-error="${name}"]`);
        if (error) error.textContent = message;
        input?.setAttribute('aria-invalid', message ? 'true' : 'false');
      };
      const updateStrength = () => {
        const strength = passwordStrength(String(field('password').value || ''));
        const meter = root.querySelector('[data-password-meter]');
        const label = root.querySelector('[data-password-strength]');
        const labels = ['Gunakan minimal 8 karakter.', 'Sangat lemah', 'Perlu diperkuat', 'Cukup kuat', 'Kuat'];
        meter.dataset.strength = String(strength);
        meter.setAttribute('aria-valuenow', String(strength));
        label.textContent = labels[strength];
      };
      const onToggle = (event) => {
        const button = event.target.closest('[data-toggle-password]');
        if (!button || !root.contains(button)) return;
        const input = root.querySelector(`#${button.dataset.togglePassword}`);
        if (!input) return;
        const visible = input.type === 'password';
        input.type = visible ? 'text' : 'password';
        button.textContent = visible ? 'Sembunyikan' : 'Tampilkan';
        button.setAttribute('aria-label', `${visible ? 'Sembunyikan' : 'Tampilkan'} ${input.name === 'confirmPassword' ? 'konfirmasi password' : 'password'}`);
        button.setAttribute('aria-pressed', String(visible));
      };
      const onInput = (event) => {
        const name = event.target.name;
        if (!['name', 'email', 'password', 'confirmPassword'].includes(name)) return;
        if (name === 'name' && String(field('name').value).trim()) setError('name');
        if (name === 'email') setError('email', emailMessage(String(field('email').value || '').trim()));
        if (name === 'password') {
          const password = String(field('password').value || '');
          setError('password', password && new TextEncoder().encode(password).length > 72 ? 'Password maksimal 72 byte.' : '');
          updateStrength();
          if (String(field('confirmPassword').value || '')) setError('confirmPassword', field('confirmPassword').value === password ? '' : 'Konfirmasi password belum sama.');
        }
        if (name === 'confirmPassword' && field('confirmPassword').value === field('password').value) setError('confirmPassword');
      };
      const onRoute = (event) => {
        const link = event.target.closest('[data-register-route]');
        if (!link || typeof navigate !== 'function') return;
        event.preventDefault();
        navigate(link.getAttribute('href'));
      };
      const onSubmit = async (event) => {
        event.preventDefault();
        if (submitting || completed) return;
        ['name', 'email', 'password', 'confirmPassword'].forEach((name) => setError(name));
        status.textContent = '';
        status.removeAttribute('data-error-state');
        const name = String(field('name').value || '').trim();
        const email = String(field('email').value || '').trim().toLowerCase();
        const password = String(field('password').value || '');
        const confirmPassword = String(field('confirmPassword').value || '');
        let valid = true;
        if (!name) { setError('name', 'Nama lengkap wajib diisi.'); valid = false; }
        else if (name.length > 100) { setError('name', 'Nama maksimal 100 karakter.'); valid = false; }
        const invalidEmail = emailMessage(email);
        if (invalidEmail) { setError('email', invalidEmail); valid = false; }
        if (!password) { setError('password', 'Password wajib diisi.'); valid = false; }
        else if (password.length < 8) { setError('password', 'Password minimal 8 karakter.'); valid = false; }
        else if (new TextEncoder().encode(password).length > 72) { setError('password', 'Password maksimal 72 byte.'); valid = false; }
        if (!confirmPassword) { setError('confirmPassword', 'Konfirmasi password wajib diisi.'); valid = false; }
        else if (password !== confirmPassword) { setError('confirmPassword', 'Konfirmasi password belum sama.'); valid = false; }
        if (!valid) {
          const firstInvalid = form.querySelector('[aria-invalid="true"]');
          firstInvalid?.focus();
          return;
        }
        field('name').value = name;
        field('email').value = email;
        submitting = true;
        submit.disabled = true;
        submit.dataset.loading = 'true';
        submitLabel.textContent = 'Creating your account…';
        status.textContent = 'Menghubungkan ke SciQuest7…';
        try {
          // Confirm password hanya untuk validasi lokal. Role ditetapkan database/backend.
          const result = await register({ name, email, password });
          if (!result.user || !result.token) throw new Error('Respons pendaftaran belum lengkap. Silakan coba kembali.');
          state?.setUser?.(result.user);
          completed = true;
          form.hidden = true;
          success.hidden = false;
          status.textContent = '';
        } catch (error) {
          status.dataset.errorState = 'true';
          if (error.status === 409) status.textContent = 'Email ini sudah terdaftar. Silakan Login.';
          else if (error.status === 0) status.textContent = 'Koneksi ke server bermasalah. Coba beberapa saat lagi.';
          else if (error.status >= 500) status.textContent = 'Pendaftaran belum berhasil. Silakan coba kembali.';
          else status.textContent = error.message || 'Pendaftaran belum berhasil. Silakan coba kembali.';
        } finally {
          submitting = false;
          if (!completed) {
            submit.disabled = false;
            submit.removeAttribute('data-loading');
            submitLabel.textContent = 'Create My Account';
          }
        }
      };
      form.addEventListener('submit', onSubmit);
      form.addEventListener('input', onInput);
      root.addEventListener('click', onToggle);
      root.addEventListener('click', onRoute);
      return () => {
        form.removeEventListener('submit', onSubmit);
        form.removeEventListener('input', onInput);
        root?.removeEventListener('click', onToggle);
        root?.removeEventListener('click', onRoute);
      };
    }
  };
}
