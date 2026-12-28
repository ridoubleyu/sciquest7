import discoveryArt from '../assets/images/backgrounds/bg-matter-lab.webp';
import wordmark from '../assets/images/brand/sciquest7-wordmark.webp';
import { register } from '../services/auth-service.js';

const styles = `
  body:has(.sq-register) .sq-header,body:has(.sq-register) [data-sq-footer],body:has(.sq-register) [data-sq-ambient] { display:none; }
  body:has(.sq-register) .sq-main { display:flex; flex:1 0 auto; min-height:0; padding:0; }
  body:has(.sq-register) .sq-page-content { display:flex; flex:1 0 auto; min-height:0; }
  body:has(.sq-register) .sq-page-content > .sq-page-enter { display:flex; width:100%; min-width:0; flex:1 0 100%; }
  body:has(.sq-register) .sq-app { min-height:100svh; }
  .sq-register,.sq-register * { box-sizing:border-box; }
  .sq-register { --reg-ink:#293832;--reg-muted:#68756c;--reg-sage:#466c56;--reg-paper:#faf7ed;--reg-line:rgba(48,64,53,.16); display:grid; grid-template-columns:minmax(0,1.04fr) minmax(470px,.96fr); width:100%;min-width:0;flex:1 0 auto;min-height:100svh;color:var(--reg-ink);background:var(--reg-paper);font-family:var(--sq-font-body,'DM Sans',sans-serif);overflow:hidden; }
  .sq-register-scene { position:relative;display:flex;min-height:100%;flex-direction:column;justify-content:space-between;isolation:isolate;overflow:hidden;padding:clamp(1.6rem,3.5vw,3.15rem);color:#fffdf5;background:#526d70; }
  .sq-register-scene::before { content:'';position:absolute;inset:0;z-index:-3;background:linear-gradient(180deg,rgba(32,55,65,.57),rgba(44,69,74,.05) 39%,rgba(33,53,52,.76)),url('${discoveryArt}') center 53%/cover no-repeat;transform:scale(1.02);animation:sq-register-image .9s ease-out both; }
  .sq-register-scene::after { content:'';position:absolute;inset:13px;z-index:-1;border:1px solid rgba(255,250,231,.4);border-radius:4px 19px 4px 16px;pointer-events:none; }
  .sq-register-grain { position:absolute;inset:0;z-index:-2;opacity:.15;background-image:radial-gradient(rgba(255,247,220,.6) .55px,transparent .7px);background-size:7px 7px;mix-blend-mode:soft-light;pointer-events:none; }
  .sq-register-brand { display:inline-flex;align-items:center;gap:.75rem;width:max-content;color:#fffdf4;text-decoration:none; }
  .sq-register-brand-mark { display:grid;width:2.7rem;aspect-ratio:1;place-items:center;border:1px solid rgba(255,255,255,.72);border-radius:50% 50% 46% 54%;background:rgba(245,239,216,.18);box-shadow:inset 0 0 0 4px rgba(255,255,255,.08);font:600 1rem var(--sq-font-mono,'IBM Plex Mono',monospace); }
  .sq-register-brand-name { font:600 1.05rem var(--sq-font-editorial,'Cormorant Garamond',Georgia,serif);letter-spacing:.015em; }
  .sq-register-scene-copy { position:relative;z-index:2;max-width:560px;margin:clamp(2rem,7vh,5.5rem) 0 auto;padding:2.2rem 0 2.3rem;animation:sq-register-rise .65s .12s ease-out both; }
  .sq-register-kicker { display:flex;align-items:center;gap:.65rem;margin:0 0 1.1rem;color:#f1dcaf;font:600 .67rem var(--sq-font-mono,'IBM Plex Mono',monospace);letter-spacing:.14em;text-transform:uppercase; }
  .sq-register-kicker::before { content:'';width:1.65rem;height:1px;background:#ddbd7b; }
  .sq-register-scene h1 { max-width:540px;margin:0;color:#fffdf5;font:600 clamp(3rem,5.15vw,5.2rem)/.91 var(--sq-font-editorial,'Cormorant Garamond',Georgia,serif);letter-spacing:-.04em;text-wrap:balance; }
  .sq-register-scene h1 em { color:#f0d9a7;font-weight:500; }
  .sq-register-scene-description { max-width:430px;margin:1.2rem 0 0;color:rgba(255,253,245,.94);font-size:clamp(.94rem,1.2vw,1.06rem);line-height:1.75; }
  .sq-register-field-note { position:relative;z-index:2;display:flex;align-items:flex-end;justify-content:space-between;gap:1rem;color:rgba(255,253,245,.9); }
  .sq-register-field-note p { margin:0; }.sq-register-note-label { font:600 .62rem var(--sq-font-mono,'IBM Plex Mono',monospace);letter-spacing:.12em;text-transform:uppercase; }
  .sq-register-note-caption { margin-top:.35rem!important;font:italic 1rem var(--sq-font-editorial,'Cormorant Garamond',Georgia,serif); }
  .sq-register-sketch { display:flex;align-items:center;gap:9px;color:#f4dfac;transform:rotate(-8deg); }.sq-register-sketch i { display:block;width:35px;height:35px;border:1px solid rgba(255,245,214,.82);border-radius:50%; }.sq-register-sketch i:nth-child(2) { width:13px;height:13px;margin-left:-20px;background:#e2c986; }.sq-register-sketch i:nth-child(3) { width:7px;height:7px;margin-left:-5px;background:#fff7d9; }
  .sq-register-bubble { position:absolute;z-index:1;display:block;border:1px solid rgba(255,255,255,.7);border-radius:50%;background:radial-gradient(circle at 32% 25%,rgba(255,255,255,.7),rgba(222,234,232,.12) 40%,rgba(255,255,255,.04) 70%);box-shadow:inset -5px -7px 12px rgba(207,229,232,.17),0 4px 16px rgba(22,45,55,.12);animation:sq-register-float 7s ease-in-out infinite;pointer-events:none; }
  .sq-register-bubble--one { width:48px;height:48px;top:19%;right:15%; }.sq-register-bubble--two { width:23px;height:23px;top:31%;right:8%;animation-delay:-2s; }.sq-register-bubble--three { width:15px;height:15px;top:47%;left:10%;animation-delay:-4s; }.sq-register-bubble--four { width:30px;height:30px;right:26%;bottom:24%;animation-delay:-1s; }
  .sq-register-orbit { position:absolute;z-index:1;top:42%;right:13%;width:91px;height:56px;border:1px solid rgba(255,255,255,.66);border-radius:50%;transform:rotate(-27deg);pointer-events:none; }.sq-register-orbit::before,.sq-register-orbit::after { content:'';position:absolute;inset:0;border:inherit;border-radius:inherit;transform:rotate(60deg); }.sq-register-orbit::after { inset:48% auto auto 48%;width:8px;height:8px;border:0;background:#e5ca8f;box-shadow:0 0 12px rgba(255,239,194,.8); }
  .sq-register-spark { position:absolute;z-index:1;color:#f2d99f;font-size:1.1rem;opacity:.9;pointer-events:none; }.sq-register-spark--one { top:27%;left:14%; }.sq-register-spark--two { top:54%;right:18%;font-size:.75rem; }.sq-register-spark--three { right:34%;bottom:18%;font-size:.7rem; }
  .sq-register-panel { position:relative;display:flex;align-items:center;justify-content:center;min-width:0;padding:clamp(1.8rem,4.5vw,4.1rem);background:var(--reg-paper);background-image:radial-gradient(rgba(91,78,48,.07) .55px,transparent .7px),linear-gradient(135deg,rgba(255,255,255,.55),transparent 60%);background-size:8px 8px,auto; }
  .sq-register-form-wrap { width:min(100%,480px);margin:auto;animation:sq-register-rise .62s .18s ease-out both; }
  .sq-register-mobile-brand { display:none; }
  .sq-register-panel-kicker { margin:0 0 .55rem;color:var(--reg-sage);font:600 .64rem var(--sq-font-mono,'IBM Plex Mono',monospace);letter-spacing:.14em;text-transform:uppercase; }
  .sq-register-panel h2 { margin:0;color:#283831;font:600 clamp(2.5rem,3.7vw,3.35rem)/.96 var(--sq-font-editorial,'Cormorant Garamond',Georgia,serif);letter-spacing:-.035em; }
  .sq-register-intro { margin:.65rem 0 1.25rem;color:var(--reg-muted);font-size:.89rem;line-height:1.55; }
  .sq-register-field { margin-top:.78rem; }.sq-register-field label { display:block;margin-bottom:.38rem;color:#34443a;font-size:.82rem;font-weight:700; }
  .sq-register-field input { width:100%;min-height:48px;border:1px solid #cbcbbd;border-radius:9px 13px 9px 11px;padding:.7rem .9rem;color:#29372f;background:rgba(255,255,255,.82);font:inherit;font-size:.9rem;transition:border-color .2s,box-shadow .2s,background .2s; }
  .sq-register-field input::placeholder { color:#89918a; }.sq-register-field input:focus { outline:0;border-color:#527660;background:#fffefa;box-shadow:0 0 0 4px rgba(82,118,96,.15); }
  .sq-register-password { display:flex;gap:.5rem; }.sq-register-password input { min-width:0;flex:1; }
  .sq-register-reveal { min-width:98px;min-height:48px;border:1px solid #cbcbbd;border-radius:9px 12px 8px 11px;padding:0 .7rem;color:#405a48;background:#f3f0e5;font:600 .77rem var(--sq-font-body,'DM Sans',sans-serif);transition:background .2s,border-color .2s; }.sq-register-reveal:hover { border-color:#849b86;background:#e9eddf; }
  .sq-register-hint,.sq-register-error { margin:.3rem 0 0;font-size:.74rem;line-height:1.4; }.sq-register-hint { color:#748078; }.sq-register-error { min-height:1em;color:#a03b37; }
  .sq-register-strength { display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:.45rem; }.sq-register-strength i { height:4px;border-radius:5px;background:#deded2;transition:background .2s; }.sq-register-strength[data-strength='1'] i:nth-child(-n+1) { background:#b66653; }.sq-register-strength[data-strength='2'] i:nth-child(-n+2) { background:#c59b57; }.sq-register-strength[data-strength='3'] i:nth-child(-n+3) { background:#81976d; }.sq-register-strength[data-strength='4'] i { background:#466c56; }
  .sq-register-strength-label { min-height:1em;margin:.22rem 0 0;color:#758078;font-size:.7rem; }
  .sq-register-status { min-height:1.25rem;margin:.35rem 0 0;color:#47634e;font-size:.78rem;line-height:1.45; }.sq-register-status[data-error-state='true'] { color:#a03b37; }
  .sq-register-submit { position:relative;display:flex;width:100%;min-height:51px;align-items:center;justify-content:center;gap:.6rem;margin-top:.55rem;border:0;border-radius:8px 15px 8px 13px;color:#fffdf5;background:#3f6652;box-shadow:0 4px 0 #2e503f,0 9px 19px rgba(43,72,54,.14);font:700 .9rem var(--sq-font-body,'DM Sans',sans-serif);transition:transform .2s,background .2s,box-shadow .2s;cursor:pointer; }
  .sq-register-submit:hover:not(:disabled) { transform:translateY(-2px);background:#345844;box-shadow:0 6px 0 #2e503f,0 12px 22px rgba(43,72,54,.2); }.sq-register-submit:active:not(:disabled) { transform:translateY(2px);box-shadow:0 2px 0 #2e503f; }.sq-register-submit:disabled { opacity:.76;cursor:wait; }
  .sq-register-submit[data-loading='true']::before { content:'';width:14px;height:14px;border:2px solid rgba(255,255,255,.45);border-top-color:#fff;border-radius:50%;animation:sq-register-spin .7s linear infinite; }
  .sq-register-divider { display:flex;align-items:center;gap:.75rem;margin:1rem 0 .75rem;color:#8b8e81;font:500 .58rem var(--sq-font-mono,'IBM Plex Mono',monospace);letter-spacing:.12em;text-transform:uppercase; }.sq-register-divider::before,.sq-register-divider::after { content:'';height:1px;flex:1;background:var(--reg-line); }
  .sq-register-links { display:flex;justify-content:space-between;flex-wrap:wrap;gap:.65rem 1rem; }.sq-register-links a,.sq-register-success-link { color:#3f6652;font-size:.78rem;font-weight:650;text-decoration-thickness:1px;text-underline-offset:3px; }.sq-register-links a:hover,.sq-register-success-link:hover { color:#263f32; }
  .sq-register-footnote { margin:1.2rem 0 0;color:#899087;font:500 .57rem var(--sq-font-mono,'IBM Plex Mono',monospace);letter-spacing:.05em;text-align:center; }
  .sq-register-success { padding:1rem 1.1rem;border:1px solid rgba(70,108,86,.24);border-radius:4px 15px 5px 13px;background:rgba(233,239,222,.72);box-shadow:4px 5px 0 rgba(70,108,86,.08); }.sq-register-success[hidden] { display:none; }.sq-register-success-mark { display:grid;width:2rem;height:2rem;place-items:center;border-radius:50%;color:#fff;background:#52745b;font-size:1rem; }.sq-register-success h3 { margin:.65rem 0 .3rem;color:#304536;font:600 1.35rem var(--sq-font-editorial,'Cormorant Garamond',Georgia,serif); }.sq-register-success p { margin:.25rem 0 .7rem;color:#58685b;font-size:.83rem;line-height:1.5; }
  @keyframes sq-register-float { 0%,100%{transform:translate3d(0,0,0)}50%{transform:translate3d(3px,-12px,0)} }.sq-register-spark--one { animation:sq-register-twinkle 4s ease-in-out infinite; }
  @keyframes sq-register-twinkle { 0%,100%{opacity:.45;transform:scale(.88)}50%{opacity:1;transform:scale(1.08)} }.sq-register-spark--two { animation:sq-register-twinkle 5s -1s ease-in-out infinite; }
  @keyframes sq-register-rise { from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)} }.sq-register-scene::before { animation:sq-register-image .9s ease-out both; }
  @keyframes sq-register-image { from{opacity:.65;transform:scale(1.06)}to{opacity:1;transform:scale(1.02)} }@keyframes sq-register-spin { to{transform:rotate(360deg)} }
  @media(max-width:980px) and (min-width:761px) { .sq-register { grid-template-columns:minmax(0,1fr) minmax(430px,1.05fr); }.sq-register-panel { padding:1.6rem 2rem; }.sq-register-scene { padding:2rem; }.sq-register-scene h1 { font-size:clamp(2.7rem,5.3vw,4rem); } }
  @media(max-width:760px) { body:has(.sq-register) .sq-app,body:has(.sq-register) .sq-main,body:has(.sq-register) .sq-page-content { min-height:100svh; }.sq-register { display:flex;min-height:100svh;flex-direction:column;overflow:visible; }.sq-register-scene { min-height:230px;flex:0 0 230px;padding:1.05rem 1.3rem 1.15rem; }.sq-register-scene::after { inset:8px;border-radius:3px 13px 4px 12px; }.sq-register-brand-mark { width:2.2rem; }.sq-register-brand-name { font-size:1rem; }.sq-register-scene-copy { margin:auto 0 0;padding:1.15rem 0 .1rem; }.sq-register-kicker { margin-bottom:.5rem;font-size:.57rem; }.sq-register-scene h1 { max-width:400px;font-size:clamp(2.15rem,8vw,3.1rem); }.sq-register-scene-description { max-width:440px;margin:.45rem 0 0;font-size:.76rem;line-height:1.45; }.sq-register-field-note,.sq-register-orbit,.sq-register-spark--one { display:none; }.sq-register-bubble--one { top:15%;right:17%;width:32px;height:32px; }.sq-register-bubble--two { top:40%;right:8%;width:16px;height:16px; }.sq-register-bubble--three { top:55%;left:auto;right:28%;width:12px;height:12px; }.sq-register-bubble--four { display:none; }.sq-register-panel { flex:1;align-items:flex-start;padding:1.5rem 1.3rem 2rem; }.sq-register-form-wrap { width:min(100%,500px);margin:auto; }.sq-register-mobile-brand { display:flex;align-items:center;gap:.5rem;margin:0 0 1rem;color:#3f6652;font:700 .7rem var(--sq-font-mono,'IBM Plex Mono',monospace);letter-spacing:.07em;text-transform:uppercase; }.sq-register-mobile-brand-mark { display:grid;width:1.75rem;aspect-ratio:1;place-items:center;border:1px solid #9aaa91;border-radius:50%;font-size:.62rem; }.sq-register-panel-kicker { font-size:.58rem; }.sq-register-panel h2 { font-size:2.55rem; }.sq-register-intro { margin:.5rem 0 .8rem;font-size:.83rem; }.sq-register-field { margin-top:.55rem; }.sq-register-field input,.sq-register-reveal { min-height:47px; }.sq-register-divider { margin:.85rem 0 .7rem; }.sq-register-footnote { margin-top:1rem; } }
  @media(max-width:380px) { .sq-register-scene { min-height:212px;flex-basis:212px; }.sq-register-panel { padding-inline:1.05rem; }.sq-register-scene h1 { font-size:2.05rem; }.sq-register-links { flex-direction:column;align-items:flex-start;gap:.75rem; } }
  @media(prefers-reduced-motion:reduce) { .sq-register *, .sq-register *::before,.sq-register *::after { animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important;transition-duration:.01ms!important; } }

/* SCRAPBOOK BLUE-GREEN THEME + LAPTOP FIT */
.sq-register{
  --reg-ink:#092f43;--reg-muted:#4c6e78;--reg-sage:#087f83;
  --reg-paper:#f2f8ef;--reg-line:rgba(7,82,104,.18);
  background:linear-gradient(135deg,#dcefe7,#d4edf1 56%,#edf4df);
}
.sq-register-scene{background:#06445f}
.sq-register-scene:before{
  background:linear-gradient(180deg,rgba(4,41,63,.64) 0%,rgba(4,74,89,.16) 43%,rgba(3,45,64,.8) 100%),
  url('${discoveryArt}') center 52%/cover no-repeat;
}
.sq-register-scene:after{border:1px dashed rgba(208,248,232,.56);border-radius:4px 22px 5px 18px}
.sq-register-kicker{color:#a9e4c6}
.sq-register-kicker:before{background:#7fd7bb}
.sq-register-scene h1 em{color:#bde89d}
.sq-register-scene-description{color:#e1f4eb}
.sq-register-brand-mark{border-color:rgba(214,252,232,.72);background:rgba(112,194,179,.2)}
.sq-register-bubble{border-color:rgba(190,245,230,.75);background:radial-gradient(circle at 32% 25%,rgba(255,255,255,.7),rgba(99,205,188,.2) 42%,rgba(255,255,255,.04) 70%)}
.sq-register-spark{color:#c4ef9f}
.sq-register-panel{
  background-color:#f4f8ef;
  background-image:radial-gradient(rgba(7,78,99,.08) .55px,transparent .7px),
    linear-gradient(135deg,rgba(255,255,255,.86),transparent 58%),
    repeating-linear-gradient(132deg,transparent 0 110px,rgba(12,126,132,.035) 111px 112px,transparent 113px 200px);
}
.sq-register-panel-kicker,.sq-register-mobile-brand{color:#087f83}
.sq-register-panel h2{color:#07394f}
.sq-register-field label{color:#164d5f}
.sq-register-field input{border-color:#b9d1ca;border-radius:7px 12px 7px 7px;background:rgba(255,255,255,.87)}
.sq-register-field input:focus{border-color:#087f83;background:#fff;box-shadow:0 0 0 4px rgba(8,127,131,.14);outline:0}
.sq-register-reveal{border-color:#b6d4d0;color:#075c78;background:#e4f1e9}
.sq-register-reveal:hover{border-color:#087f83;background:#d6eee6}
.sq-register-submit{
  border-radius:999px 7px 999px 7px;background:linear-gradient(115deg,#075b78,#087f83);
  box-shadow:0 4px 0 #06465f,0 9px 19px rgba(5,73,99,.18)
}
.sq-register-submit:hover:not(:disabled){background:linear-gradient(115deg,#064b69,#066b70);box-shadow:0 6px 0 #06465f,0 12px 22px rgba(5,73,99,.22)}
.sq-register-links a,.sq-register-success-link{color:#08777d}
.sq-register-links a:hover,.sq-register-success-link:hover{color:#06465f}
.sq-register-footnote{color:#6b8c8c}
.sq-register-divider{color:#64868b}
.sq-register-divider:before,.sq-register-divider:after{background:rgba(8,91,115,.2)}
.sq-register-success{border-color:rgba(8,127,131,.28);background:rgba(224,243,231,.8)}
.sq-register-success-mark{background:#087f83}
@media(min-width:761px){
  body:has(.sq-register){height:100svh;overflow:hidden}
  body:has(.sq-register) #app,body:has(.sq-register) .sq-app{
    height:100svh;min-height:0;max-height:100svh;overflow:hidden
  }
  body:has(.sq-register) .sq-workspace{height:100%;min-height:0;flex:1 1 auto}
  body:has(.sq-register) .sq-main,body:has(.sq-register) .sq-page-content,
  body:has(.sq-register) .sq-page-content>.sq-page-enter{
    display:flex;height:100%;min-height:0;flex:1 1 auto;overflow:hidden
  }
  .sq-register{height:100%;min-height:0;max-height:100svh;flex:1 1 100%;overflow:hidden}
  .sq-register-scene{height:100%;min-height:0;padding:clamp(1.1rem,2.5vh,2.2rem) clamp(1.2rem,2.8vw,2.7rem)}
  .sq-register-scene-copy{margin:auto 0;padding:.7rem 0 1rem}
  .sq-register-scene h1{font-size:clamp(2.45rem,4.1vw,4rem)}
  .sq-register-scene-description{font-size:clamp(.73rem,.95vw,.9rem);line-height:1.52}
  .sq-register-panel{min-height:0;padding:clamp(.55rem,1.5vh,1.1rem) clamp(1rem,2.2vw,2.1rem)}
  .sq-register-form-wrap{width:min(100%,650px);max-height:100%;margin:auto}
  .sq-register-panel-kicker{margin-bottom:.32rem;font-size:.55rem}
  .sq-register-panel h2{font-size:clamp(2rem,2.7vw,2.65rem)}
  .sq-register-intro{margin:.3rem 0 .5rem;font-size:.76rem;line-height:1.4}
  .sq-register-form-wrap form{
    display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:.85rem;row-gap:.05rem
  }
  .sq-register-field{min-width:0;margin-top:.44rem}
  .sq-register-field label{margin-bottom:.25rem;font-size:.72rem}
  .sq-register-field input,.sq-register-reveal{min-height:40px;padding:.5rem .7rem;font-size:.8rem}
  .sq-register-password{gap:.35rem}
  .sq-register-reveal{min-width:82px;padding:0 .5rem;font-size:.68rem}
  .sq-register-strength{margin-top:.27rem}
  .sq-register-strength-label,.sq-register-hint{margin:.12rem 0 0;font-size:.57rem;line-height:1.25}
  .sq-register-error{min-height:.48rem;margin:.08rem 0 0;font-size:.62rem}
  .sq-register-status,.sq-register-submit,.sq-register-divider,
  .sq-register-links,.sq-register-footnote,.sq-register-success{grid-column:1/-1}
  .sq-register-status{min-height:.75rem;margin:.18rem 0 0;font-size:.68rem;line-height:1.25}
  .sq-register-submit{min-height:43px;margin-top:.15rem;font-size:.8rem}
  .sq-register-divider{margin:.45rem 0 .35rem}
  .sq-register-links{gap:.4rem .8rem}
  .sq-register-links a{font-size:.69rem}
  .sq-register-footnote{margin:.55rem 0 0;font-size:.5rem}
}
@media(min-width:761px) and (max-height:690px){
  .sq-register-panel{padding:.35rem .9rem}
  .sq-register-form-wrap{width:min(100%,630px)}
  .sq-register-panel h2{font-size:1.9rem}
  .sq-register-intro{margin:.2rem 0 .35rem}
  .sq-register-field{margin-top:.28rem}
  .sq-register-field input,.sq-register-reveal{min-height:36px}
  .sq-register-strength-label,.sq-register-hint{font-size:.52rem}
  .sq-register-footnote{margin-top:.3rem}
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
