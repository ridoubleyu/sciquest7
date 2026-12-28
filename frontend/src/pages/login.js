import explorationArt from '../assets/images/backgrounds/bg-ecology-universe.webp';
import wordmark from '../assets/images/brand/sciquest7-wordmark.webp';
import { getCurrentUser, login, loginAdmin, logout } from '../services/auth-service.js';

const styles = `
  body:has(.sq-login) .sq-header,
  body:has(.sq-login) [data-sq-footer],
  body:has(.sq-login) [data-sq-ambient] { display:none; }
  body:has(.sq-login) .sq-main { display:flex; flex:1 0 auto; min-height:0; padding:0; }
  body:has(.sq-login) .sq-page-content { display:flex; flex:1 0 auto; min-height:0; }
  body:has(.sq-login) .sq-page-content > .sq-page-enter { display:flex; width:100%; min-width:0; flex:1 0 100%; }
  body:has(.sq-login) .sq-app { min-height:100svh; }
  .sq-login, .sq-login * { box-sizing:border-box; }
  .sq-login { --login-ink:#26352f; --login-muted:#637069; --login-sage:#486b58; --login-paper:#faf7ed; --login-line:rgba(48,64,53,.16); display:grid; grid-template-columns:minmax(0, .94fr) minmax(460px,1.06fr); width:100%; min-width:0; flex:1 0 auto; min-height:100svh; color:var(--login-ink); background:var(--login-paper); font-family:var(--sq-font-body,'DM Sans',sans-serif); overflow:hidden; }
  .sq-login-scene { position:relative; display:flex; min-height:100%; flex-direction:column; justify-content:space-between; isolation:isolate; overflow:hidden; padding:clamp(1.6rem,3.6vw,3.25rem); color:#fffdf4; background:#3c5644; }
  .sq-login-scene::before { content:''; position:absolute; inset:0; z-index:-3; background:linear-gradient(180deg,rgba(22,41,31,.61) 0%,rgba(24,42,33,.12) 36%,rgba(21,39,33,.76) 100%),url('${explorationArt}') center 52%/cover no-repeat; transform:scale(1.02); animation:sq-login-scene-in .9s ease-out both; }
  .sq-login-scene::after { content:''; position:absolute; inset:13px; z-index:-1; border:1px solid rgba(255,250,231,.38); border-radius:3px 20px 4px 18px; pointer-events:none; }
  .sq-login-paper-grain { position:absolute; inset:0; z-index:-2; opacity:.17; background-image:radial-gradient(rgba(255,247,220,.5) .55px,transparent .7px); background-size:7px 7px; mix-blend-mode:soft-light; pointer-events:none; }
  .sq-login-brand { display:inline-flex; align-items:center; gap:.75rem; width:max-content; color:#fffdf4; text-decoration:none; }
  .sq-login-brand-mark { display:grid; width:2.7rem; aspect-ratio:1; place-items:center; border:1px solid rgba(255,255,255,.72); border-radius:50% 50% 46% 54%; background:rgba(245,239,216,.18); box-shadow:inset 0 0 0 4px rgba(255,255,255,.08); font:600 1rem var(--sq-font-mono,'IBM Plex Mono',monospace); }
  .sq-login-brand-name { font:600 1.05rem var(--sq-font-editorial,'Cormorant Garamond',Georgia,serif); letter-spacing:.015em; }
  .sq-login-scene-copy { position:relative; z-index:2; max-width:540px; margin:clamp(3rem,10vh,7.5rem) 0 auto; padding:2.25rem 0 3rem; animation:sq-login-rise .65s .12s ease-out both; }
  .sq-login-kicker { display:flex; align-items:center; gap:.65rem; margin:0 0 1.1rem; color:#f4deb0; font:600 .68rem var(--sq-font-mono,'IBM Plex Mono',monospace); letter-spacing:.15em; text-transform:uppercase; }
  .sq-login-kicker::before { content:''; width:1.7rem; height:1px; background:#d8b976; }
  .sq-login-scene h1 { max-width:500px; margin:0; color:#fffdf4; font:600 clamp(3rem,5.2vw,5.2rem)/.91 var(--sq-font-editorial,'Cormorant Garamond',Georgia,serif); letter-spacing:-.035em; text-wrap:balance; }
  .sq-login-scene h1 em { color:#e4d3a6; font-weight:500; }
  .sq-login-scene-description { max-width:390px; margin:1.25rem 0 0; color:rgba(255,253,244,.9); font-size:clamp(.92rem,1.18vw,1.04rem); line-height:1.75; }
  .sq-login-field-note { position:relative; z-index:2; display:flex; align-items:flex-end; justify-content:space-between; gap:1rem; color:rgba(255,253,244,.83); }
  .sq-login-field-note p { margin:0; }
  .sq-login-field-note-label { font:600 .62rem var(--sq-font-mono,'IBM Plex Mono',monospace); letter-spacing:.12em; text-transform:uppercase; }
  .sq-login-field-note-caption { max-width:190px; margin-top:.4rem!important; font:italic 1rem var(--sq-font-editorial,'Cormorant Garamond',Georgia,serif); }
  .sq-login-specimen { display:flex; gap:.35rem; align-items:flex-end; opacity:.87; }
  .sq-login-specimen i { display:block; width:7px; height:clamp(22px,4vh,40px); border:1px solid rgba(255,255,255,.68); border-radius:6px 6px 4px 4px; background:linear-gradient(0deg,rgba(185,210,176,.5) 0 35%,rgba(255,255,255,.1) 36%); transform:rotate(var(--tilt,0deg)); }
  .sq-login-specimen i:nth-child(2) { height:clamp(30px,5vh,53px); --tilt:2deg; }
  .sq-login-specimen i:nth-child(3) { height:clamp(26px,4.5vh,46px); --tilt:-2deg; }
  .sq-login-orbit { position:absolute; z-index:1; width:90px; height:55px; top:39%; right:9%; border:1px solid rgba(255,255,255,.65); border-radius:50%; transform:rotate(-30deg); pointer-events:none; }
  .sq-login-orbit::before,.sq-login-orbit::after { content:''; position:absolute; border:inherit; border-radius:inherit; inset:0; transform:rotate(60deg); }
  .sq-login-orbit::after { inset:48% auto auto 48%; width:8px; height:8px; border:0; background:#e5ca8f; box-shadow:0 0 12px rgba(255,239,194,.8); }
  .sq-login-bubble { position:absolute; z-index:1; display:block; border:1px solid rgba(255,255,255,.67); border-radius:50%; background:radial-gradient(circle at 32% 25%,rgba(255,255,255,.66),rgba(222,234,207,.12) 39%,rgba(255,255,255,.04) 68%); box-shadow:inset -5px -7px 12px rgba(207,229,217,.16),0 4px 16px rgba(22,45,33,.12); animation:sq-login-float 7s ease-in-out infinite; pointer-events:none; }
  .sq-login-bubble--one { width:42px; height:42px; right:16%; top:19%; }
  .sq-login-bubble--two { width:21px; height:21px; right:8%; top:29%; animation-delay:-2s; }
  .sq-login-bubble--three { width:15px; height:15px; left:12%; top:44%; animation-delay:-4s; }
  .sq-login-bubble--four { width:28px; height:28px; right:25%; bottom:25%; animation-delay:-1s; }
  .sq-login-spark { position:absolute; z-index:1; color:#f2d99f; font-size:1.2rem; opacity:.85; pointer-events:none; }
  .sq-login-spark--one { top:28%; left:14%; }.sq-login-spark--two { top:50%; right:17%; font-size:.8rem; }.sq-login-spark--three { right:31%; bottom:18%; font-size:.7rem; }
  .sq-login-panel { position:relative; display:flex; align-items:center; justify-content:center; min-width:0; padding:clamp(2rem,6vw,6.4rem); background:var(--login-paper); background-image:radial-gradient(rgba(91,78,48,.07) .55px,transparent .7px),linear-gradient(135deg,rgba(255,255,255,.55),transparent 60%); background-size:8px 8px,auto; }
  .sq-login-form-wrap { width:min(100%,430px); animation:sq-login-rise .62s .18s ease-out both; }
  .sq-login-mobile-brand { display:none; }
  .sq-login-panel-kicker { margin:0 0 .65rem; color:var(--login-sage); font:600 .66rem var(--sq-font-mono,'IBM Plex Mono',monospace); letter-spacing:.15em; text-transform:uppercase; }
  .sq-login-panel h2 { margin:0; color:#283831; font:600 clamp(2.6rem,4vw,3.6rem)/.98 var(--sq-font-editorial,'Cormorant Garamond',Georgia,serif); letter-spacing:-.035em; }
  .sq-login-intro { margin:.75rem 0 2rem; color:var(--login-muted); font-size:.96rem; line-height:1.65; }
  .sq-login-field { margin-top:1.15rem; }
  .sq-login-field label { display:block; margin-bottom:.48rem; color:#34443a; font-size:.86rem; font-weight:700; }
  .sq-login-field input { width:100%; min-height:54px; border:1px solid #cbcbbd; border-radius:10px 14px 9px 12px; padding:.82rem .95rem; color:#29372f; background:rgba(255,255,255,.78); font:inherit; font-size:.94rem; transition:border-color .2s,box-shadow .2s,background .2s; }
  .sq-login-field input::placeholder { color:#89918a; }
  .sq-login-field input:focus { outline:0; border-color:#527660; background:#fffefa; box-shadow:0 0 0 4px rgba(82,118,96,.15); }
  .sq-login-password { display:flex; gap:.55rem; }
  .sq-login-password input { min-width:0; flex:1; }
  .sq-login-reveal { min-width:104px; min-height:54px; border:1px solid #cbcbbd; border-radius:10px 13px 9px 12px; padding:0 .8rem; color:#405a48; background:#f3f0e5; font:600 .8rem var(--sq-font-body,'DM Sans',sans-serif); transition:background .2s,border-color .2s; }
  .sq-login-reveal:hover { border-color:#849b86; background:#e9eddf; }
  .sq-login-error { min-height:1.2rem; margin:.32rem 0 0; color:#a03b37; font-size:.8rem; }
  .sq-login-status { min-height:1.4rem; margin:.45rem 0 0; color:#405a48; font-size:.84rem; line-height:1.5; }
  .sq-login-status[data-error-state='true'] { color:#a03b37; }
  .sq-login-submit { display:flex; width:100%; min-height:56px; align-items:center; justify-content:center; gap:.65rem; margin-top:.55rem; border:0; border-radius:8px 16px 8px 14px; color:#fffdf5; background:#3f6652; box-shadow:0 5px 0 #2e503f,0 10px 22px rgba(43,72,54,.15); font:700 .94rem var(--sq-font-body,'DM Sans',sans-serif); transition:transform .2s,background .2s,box-shadow .2s; cursor:pointer; }
  .sq-login-submit:hover:not(:disabled) { transform:translateY(-2px); background:#345844; box-shadow:0 7px 0 #2e503f,0 13px 24px rgba(43,72,54,.2); }
  .sq-login-submit:active:not(:disabled) { transform:translateY(2px); box-shadow:0 2px 0 #2e503f; }
  .sq-login-submit:disabled { opacity:.76; cursor:wait; }
  .sq-login-submit-mark { font-size:1.05rem; }
  .sq-login-divider { display:flex; align-items:center; gap:.8rem; margin:1.8rem 0 1rem; color:#8b8e81; font:500 .62rem var(--sq-font-mono,'IBM Plex Mono',monospace); letter-spacing:.13em; text-transform:uppercase; }
  .sq-login-divider::before,.sq-login-divider::after { content:''; height:1px; flex:1; background:var(--login-line); }
  .sq-login-links { display:flex; justify-content:space-between; flex-wrap:wrap; gap:.75rem 1rem; }
  .sq-login-links a { color:#3f6652; font-size:.84rem; font-weight:650; text-decoration-thickness:1px; text-underline-offset:3px; }
  .sq-login-links a:hover { color:#263f32; }
  .sq-login-footnote { margin:2.3rem 0 0; color:#899087; font:500 .63rem var(--sq-font-mono,'IBM Plex Mono',monospace); letter-spacing:.05em; text-align:center; }
  @keyframes sq-login-float { 0%,100%{transform:translate3d(0,0,0)} 50%{transform:translate3d(3px,-12px,0)} }
  @keyframes sq-login-rise { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
  @keyframes sq-login-scene-in { from{opacity:.65;transform:scale(1.06)} to{opacity:1;transform:scale(1.02)} }
  @media(max-width:900px) { .sq-login { grid-template-columns:minmax(0,.88fr) minmax(400px,1.12fr); }.sq-login-panel { padding:clamp(1.8rem,5vw,4rem); }.sq-login-scene { padding:2rem; }.sq-login-scene h1 { font-size:clamp(2.8rem,6.1vw,4.4rem); } }
  @media(max-width:700px) { body:has(.sq-login) .sq-app,body:has(.sq-login) .sq-main,body:has(.sq-login) .sq-page-content { min-height:100svh; }.sq-login { display:flex; min-height:100svh; flex-direction:column; overflow:visible; }.sq-login-scene { min-height:250px; flex:0 0 250px; padding:1.15rem 1.35rem 1.3rem; }.sq-login-scene::after { inset:8px; border-radius:3px 13px 4px 12px; }.sq-login-scene::before { background-position:center 50%; }.sq-login-brand-mark { width:2.25rem; }.sq-login-brand-name { font-size:1rem; }.sq-login-scene-copy { margin:auto 0 0; padding:1.35rem 0 .2rem; }.sq-login-kicker { margin-bottom:.55rem; font-size:.58rem; }.sq-login-scene h1 { max-width:350px; font-size:clamp(2.25rem,9vw,3.25rem); }.sq-login-scene-description { max-width:360px; margin:.45rem 0 0; font-size:.78rem; line-height:1.5; }.sq-login-field-note,.sq-login-orbit,.sq-login-spark--one { display:none; }.sq-login-bubble--one { top:18%; right:17%; width:31px; height:31px; }.sq-login-bubble--two { top:39%; right:8%; width:16px; height:16px; }.sq-login-bubble--three { top:54%; left:auto; right:28%; width:12px; height:12px; }.sq-login-bubble--four { display:none; }.sq-login-panel { flex:1; align-items:flex-start; padding:1.8rem 1.35rem 2.25rem; }.sq-login-form-wrap { width:min(100%,450px); margin:auto; }.sq-login-mobile-brand { display:flex; align-items:center; gap:.55rem; margin:0 0 1.4rem; color:#3f6652; font:700 .73rem var(--sq-font-mono,'IBM Plex Mono',monospace); letter-spacing:.07em; text-transform:uppercase; }.sq-login-mobile-brand-mark { display:grid; width:1.8rem; aspect-ratio:1; place-items:center; border:1px solid #9aaa91; border-radius:50%; font-size:.65rem; }.sq-login-panel-kicker { font-size:.6rem; }.sq-login-panel h2 { font-size:2.7rem; }.sq-login-intro { margin:.55rem 0 1.3rem; font-size:.88rem; }.sq-login-field { margin-top:.9rem; }.sq-login-field input,.sq-login-reveal { min-height:51px; }.sq-login-reveal { min-width:94px; }.sq-login-submit { min-height:54px; }.sq-login-divider { margin:1.4rem 0 1rem; }.sq-login-footnote { margin-top:1.7rem; } }
  @media(max-width:380px) { .sq-login-scene { min-height:225px; flex-basis:225px; }.sq-login-panel { padding-inline:1.1rem; }.sq-login-scene h1 { font-size:2.2rem; }.sq-login-links { flex-direction:column; align-items:flex-start; gap:.8rem; } }
  @media(prefers-reduced-motion:reduce) { .sq-login *, .sq-login *::before,.sq-login *::after { animation-duration:.01ms!important; animation-iteration-count:1!important; scroll-behavior:auto!important; transition-duration:.01ms!important; } }

/* SCRAPBOOK BLUE-GREEN THEME + LAPTOP FIT */
.sq-login{
  --login-ink:#092f43;--login-muted:#4c6e78;--login-sage:#087f83;
  --login-paper:#f2f8ef;--login-line:rgba(7,82,104,.18);
  background:linear-gradient(135deg,#dcefe7,#d4edf1 56%,#edf4df);
}
.sq-login-scene{background:#06445f}
.sq-login-scene:before{
  background:linear-gradient(180deg,rgba(4,41,63,.67) 0%,rgba(4,74,89,.18) 40%,rgba(3,45,64,.79) 100%),
  url('${explorationArt}') center 52%/cover no-repeat;
}
.sq-login-scene:after{border:1px dashed rgba(208,248,232,.56);border-radius:4px 22px 5px 18px}
.sq-login-kicker{color:#a9e4c6}
.sq-login-kicker:before{background:#7fd7bb}
.sq-login-scene h1 em{color:#bde89d}
.sq-login-scene-description{color:#e1f4eb}
.sq-login-brand-mark{border-color:rgba(214,252,232,.72);background:rgba(112,194,179,.2)}
.sq-login-bubble{border-color:rgba(190,245,230,.75);background:radial-gradient(circle at 32% 25%,rgba(255,255,255,.7),rgba(99,205,188,.2) 42%,rgba(255,255,255,.04) 70%)}
.sq-login-spark{color:#c4ef9f}
.sq-login-panel{
  background-color:#f4f8ef;
  background-image:radial-gradient(rgba(7,78,99,.08) .55px,transparent .7px),
    linear-gradient(135deg,rgba(255,255,255,.86),transparent 58%),
    repeating-linear-gradient(132deg,transparent 0 110px,rgba(12,126,132,.035) 111px 112px,transparent 113px 200px);
}
.sq-login-panel-kicker,.sq-login-mobile-brand{color:#087f83}
.sq-login-panel h2{color:#07394f}
.sq-login-field label{color:#164d5f}
.sq-login-field input{border-color:#b9d1ca;border-radius:7px 13px 7px 13px;background:rgba(255,255,255,.87)}
.sq-login-field input:focus{border-color:#087f83;background:#fff;box-shadow:0 0 0 4px rgba(8,127,131,.14)}
.sq-login-reveal{border-color:#b6d4d0;color:#075c78;background:#e4f1e9;border-radius:7px 12px}
.sq-login-reveal:hover{border-color:#087f83;background:#d6eee6}
.sq-login-status{color:#087f72}
.sq-login-submit{
  border-radius:999px 7px 999px 7px;
  background:linear-gradient(115deg,#075b78,#087f83);
  box-shadow:0 5px 0 #06465f,0 10px 22px rgba(5,73,99,.18)
}
.sq-login-submit:hover:not(:disabled){background:linear-gradient(115deg,#064b69,#066b70);box-shadow:0 7px 0 #06465f,0 13px 24px rgba(5,73,99,.22)}
.sq-login-links a{color:#08777d}
.sq-login-links a:hover{color:#06465f}
.sq-login-footnote{color:#6b8c8c}
.sq-login-divider{color:#64868b}
.sq-login-divider:before,.sq-login-divider:after{background:rgba(8,91,115,.2)}
@media(min-width:701px){
  body:has(.sq-login){height:100svh;overflow:hidden}
  body:has(.sq-login) #app,body:has(.sq-login) .sq-app{
    height:100svh;min-height:0;max-height:100svh;overflow:hidden
  }
  body:has(.sq-login) .sq-workspace{height:100%;min-height:0;flex:1 1 auto}
  body:has(.sq-login) .sq-main,body:has(.sq-login) .sq-page-content,
  body:has(.sq-login) .sq-page-content>.sq-page-enter{
    display:flex;height:100%;min-height:0;flex:1 1 auto;overflow:hidden
  }
  .sq-login{height:100%;min-height:0;max-height:100svh;flex:1 1 100%;overflow:hidden}
  .sq-login-scene{height:100%;min-height:0;padding:clamp(1.1rem,2.8vh,2.3rem) clamp(1.3rem,3vw,2.8rem)}
  .sq-login-scene-copy{margin:auto 0;padding:1rem 0 1.4rem}
  .sq-login-scene h1{font-size:clamp(2.7rem,4.5vw,4.4rem)}
  .sq-login-scene-description{font-size:clamp(.78rem,1vw,.95rem);line-height:1.58}
  .sq-login-panel{min-height:0;padding:clamp(.85rem,2.6vh,2rem) clamp(1.3rem,3.5vw,3.3rem)}
  .sq-login-form-wrap{width:min(100%,430px);max-height:100%;margin:auto}
  .sq-login-panel h2{font-size:clamp(2.25rem,3.2vw,3rem)}
  .sq-login-intro{margin:.45rem 0 .95rem;font-size:.86rem}
  .sq-login-field{margin-top:.72rem}
  .sq-login-field label{margin-bottom:.3rem;font-size:.78rem}
  .sq-login-field input,.sq-login-reveal{min-height:46px;padding:.62rem .8rem;font-size:.85rem}
  .sq-login-error{min-height:.65rem;margin:.15rem 0 0;font-size:.68rem}
  .sq-login-status{min-height:.8rem;margin:.25rem 0 0;font-size:.74rem}
  .sq-login-submit{min-height:47px;margin-top:.3rem;font-size:.86rem}
  .sq-login-divider{margin:1.05rem 0 .75rem}
  .sq-login-links a{font-size:.76rem}
  .sq-login-footnote{margin:1rem 0 0;font-size:.55rem}
}
@media(min-width:701px) and (max-height:690px){
  .sq-login-panel{padding:.65rem 1.2rem}
  .sq-login-scene-copy{padding:.5rem 0}
  .sq-login-scene h1{font-size:2.65rem}
  .sq-login-scene-description{margin:.65rem 0 0;font-size:.76rem}
  .sq-login-intro{margin:.3rem 0 .6rem}
  .sq-login-field{margin-top:.48rem}
  .sq-login-field input,.sq-login-reveal{min-height:41px}
  .sq-login-divider{margin:.7rem 0 .55rem}
  .sq-login-footnote{margin-top:.65rem}
}

`;

export function renderPage({ state, navigate }) {
  let root;
  let submitting = false;
  const adminLogin = new URLSearchParams(window.location.search)
    .get('returnTo')?.startsWith('/dashboard/admin');

  return {
    html: `
      <style>${styles}</style>
      <main class="sq-login" data-sq-login>
        <aside class="sq-login-scene" aria-label="Dunia eksplorasi alam SciQuest7">
          <span class="sq-login-paper-grain" aria-hidden="true"></span>
          <span class="sq-login-bubble sq-login-bubble--one" aria-hidden="true"></span><span class="sq-login-bubble sq-login-bubble--two" aria-hidden="true"></span><span class="sq-login-bubble sq-login-bubble--three" aria-hidden="true"></span><span class="sq-login-bubble sq-login-bubble--four" aria-hidden="true"></span>
          <span class="sq-login-spark sq-login-spark--one" aria-hidden="true">✦</span><span class="sq-login-spark sq-login-spark--two" aria-hidden="true">✧</span><span class="sq-login-spark sq-login-spark--three" aria-hidden="true">✦</span><span class="sq-login-orbit" aria-hidden="true"></span>
          <a class="sq-login-brand" href="/" data-login-home aria-label="SciQuest 7, kembali ke beranda"><img class="sq-login-wordmark" src="${wordmark}" alt="SciQuest 7" style="width:170px;max-height:42px;object-fit:contain;object-position:left center;filter:brightness(0) invert(1)"></a>
          <div class="sq-login-scene-copy"><p class="sq-login-kicker">The science explorer’s journal</p><h1>Welcome Back,<br/><em>Explorer!</em></h1><p class="sq-login-scene-description">Setiap sudut menyimpan pertanyaan baru. Masuk dan lanjutkan penjelajahan sainsmu.</p></div>
          <div class="sq-login-field-note"><div><p class="sq-login-field-note-label">Field note · 07</p><p class="sq-login-field-note-caption">“Stay curious. Keep discovering.”</p></div><span class="sq-login-specimen" aria-hidden="true"><i></i><i></i><i></i></span></div>
        </aside>
        <section class="sq-login-panel" aria-labelledby="sq-login-title">
          <div class="sq-login-form-wrap">
            <a class="sq-login-mobile-brand" href="/" data-login-home><span class="sq-login-mobile-brand-mark" aria-hidden="true">S7</span>SciQuest7</a>
            <p class="sq-login-panel-kicker">Your next discovery awaits</p>
            <h2 id="sq-login-title">Welcome Back!</h2>
            <p class="sq-login-intro">Lanjutkan petualangan belajarmu.</p>
            <form data-login-form novalidate>
              <div class="sq-login-field"><label for="login-email">Email</label><input id="login-email" name="email" type="email" autocomplete="email" required maxlength="150" placeholder="nama@email.com" aria-describedby="login-email-error"><p class="sq-login-error" id="login-email-error" data-login-error="email" aria-live="polite"></p></div>
              <div class="sq-login-field"><label for="login-password">Password</label><div class="sq-login-password"><input id="login-password" name="password" type="password" autocomplete="current-password" required aria-describedby="login-password-error"><button type="button" class="sq-login-reveal" data-login-toggle aria-pressed="false" aria-label="Tampilkan password">Tampilkan</button></div><p class="sq-login-error" id="login-password-error" data-login-error="password" aria-live="polite"></p></div>
              <p class="sq-login-status" data-login-status role="status" aria-live="polite"></p>
              <button class="sq-login-submit" type="submit" data-login-submit><span data-login-submit-label>Masuk ke SciQuest7</span><span class="sq-login-submit-mark" aria-hidden="true">↗</span></button>
            </form>
            <div class="sq-login-divider">Explore more</div>
            <div class="sq-login-links"><a href="/register" data-login-register>Belum punya akun? Daftar</a><a href="/" data-login-home-link>← Kembali ke beranda</a></div>
            <p class="sq-login-footnote">SCIQUEST7 · RUANG UNTUK RASA INGIN TAHU</p>
          </div>
        </section>
      </main>`,
    mount({ outlet }) {
      root = outlet.querySelector('[data-sq-login]');
      const form = root?.querySelector('[data-login-form]');
      if (!form) return;
      const status = root.querySelector('[data-login-status]');
      const submit = root.querySelector('[data-login-submit]');
      const submitLabel = root.querySelector('[data-login-submit-label]');
      const emailInput = form.elements.namedItem('email');
      const passwordInput = form.elements.namedItem('password');
      const setError = (name, message = '') => {
        const input = form.elements.namedItem(name);
        const error = root.querySelector(`[data-login-error="${name}"]`);
        if (error) error.textContent = message;
        input?.setAttribute('aria-invalid', String(Boolean(message)));
      };
      const onToggle = (event) => {
        const button = event.target.closest('[data-login-toggle]');
        if (!button || !root.contains(button)) return;
        const visible = passwordInput.type === 'password';
        passwordInput.type = visible ? 'text' : 'password';
        button.textContent = visible ? 'Sembunyikan' : 'Tampilkan';
        button.setAttribute('aria-label', `${visible ? 'Sembunyikan' : 'Tampilkan'} password`);
        button.setAttribute('aria-pressed', String(visible));
      };
      const onLocalNavigation = (event) => {
        const link = event.target.closest('[data-login-home], [data-login-home-link], [data-login-register]');
        if (!link || typeof navigate !== 'function') return;
        event.preventDefault();
        navigate(link.getAttribute('href'));
      };
      const onSubmit = async (event) => {
        event.preventDefault();
        if (submitting) return;
        setError('email'); setError('password'); status.textContent = ''; status.removeAttribute('data-error-state');
        const email = String(emailInput.value || '').trim().toLowerCase();
        const password = String(passwordInput.value || '');
        let valid = true;
        if (!email) { setError('email', 'Email wajib diisi.'); valid = false; }
        else if (email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('email', 'Masukkan alamat email yang valid.'); valid = false; }
        if (!password) { setError('password', 'Password wajib diisi.'); valid = false; }
        if (!valid) return;
        submitting = true; submit.disabled = true; submitLabel.textContent = 'Memeriksa akun…'; status.textContent = 'Menghubungkan ke SciQuest7…';
        try {
          if (adminLogin) await loginAdmin({ email, password });
          else await login({ email, password });
          const user = await getCurrentUser();
          if (!user) throw new Error('Sesi belum dapat diverifikasi. Silakan coba login kembali.');
          if (adminLogin && user.role !== 'admin') {
            logout({ state });
            throw new Error('Akun ini tidak memiliki akses administrator.');
          }
          state?.setUser?.(user);
          passwordInput.value = '';
          status.textContent = `Login berhasil. Selamat datang, ${user.name || 'Penjelajah SciQuest'}!`;
          submitLabel.textContent = 'Berhasil masuk';
          submit.disabled = true;
          window.setTimeout(() => {
            const returnTo = new URLSearchParams(window.location.search).get('returnTo');
            const destination = adminLogin
              ? '/dashboard/admin'
              : returnTo?.startsWith('/') && !returnTo.startsWith('//') ? returnTo : '/dashboard';
            if (typeof navigate === 'function') navigate(destination, { replace: true });
          }, 700);
        } catch (error) {
          status.dataset.errorState = 'true';
          if (adminLogin && error.status === 403) status.textContent = error.message || 'Akun ini tidak memiliki akses administrator.';
          else if (error.status === 401 || error.status === 403) status.textContent = 'Email atau password tidak sesuai. Periksa kembali lalu coba lagi.';
          else if (error.status === 0) status.textContent = 'Server belum dapat dihubungi. Periksa koneksi dan coba lagi.';
          else status.textContent = error.message || 'Login belum berhasil. Silakan coba lagi.';
          submit.disabled = false;
          submitLabel.textContent = 'Masuk ke SciQuest7';
          submitting = false;
        }
      };
      form.addEventListener('submit', onSubmit);
      root.addEventListener('click', onToggle);
      root.addEventListener('click', onLocalNavigation);
      return () => {
        form.removeEventListener('submit', onSubmit);
        root?.removeEventListener('click', onToggle);
        root?.removeEventListener('click', onLocalNavigation);
      };
    }
  };
}
