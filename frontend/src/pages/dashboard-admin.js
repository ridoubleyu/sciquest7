const css = `.sq-admin{max-width:1180px;margin:auto;padding:clamp(1rem,4vw,3rem)}.sq-admin-hero{padding:clamp(1.5rem,4vw,3rem);border-radius:24px;background:linear-gradient(125deg,#252638,#3c3d57);color:#fff}.sq-admin-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem;margin-top:1.25rem}.sq-admin-card{padding:1.25rem;border:1px solid rgba(112,101,165,.17);border-radius:18px;background:rgba(255,255,255,.8)}.sq-admin-tag{display:inline-block;padding:.25rem .65rem;border-radius:999px;background:#f0eff8;color:#6555a4;font-size:.8rem;font-weight:700}.sq-admin-muted{color:var(--sq-text-muted,#666)}@media(max-width:700px){.sq-admin-grid{grid-template-columns:1fr 1fr}}@media(max-width:460px){.sq-admin-grid{grid-template-columns:1fr}}`;
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function renderPage({ state, navigate }) {
  let root;
  return {
    html: '<div data-admin-dashboard></div>',
    mount({ outlet }) {
      root = outlet.querySelector('[data-admin-dashboard]');
      const user = state?.getCurrentUser?.() || state?.getState?.().auth?.user || {};
      root.innerHTML = `<style>${css}</style><main class="sq-admin"><section class="sq-admin-hero"><p class="small text-uppercase mb-2">Pusat Administrasi · SciQuest 7</p><h1 class="h2 font-display">Halo, ${esc(user.name || 'Admin')}.</h1><p class="mb-0">Ringkasan ruang administrasi. Fitur ditampilkan sesuai dukungan backend saat ini.</p></section><section><h2 class="h3 font-display mt-4">Ikhtisar sistem</h2><div class="sq-admin-card"><span class="sq-admin-tag">Belum tersedia</span><p class="sq-admin-muted mt-2 mb-0">API statistik admin belum tersedia. Jumlah pengguna, materi, quiz, dan tantangan belum dapat ditampilkan dari sumber yang terverifikasi.</p></div></section><section><h2 class="h3 font-display mt-4">Area administrasi</h2><div class="sq-admin-grid">${['Manajemen pengguna','Manajemen materi','Manajemen quiz','Manajemen tantangan','Monitoring aktivitas','Statistik pembelajaran'].map(label => `<article class="sq-admin-card"><span class="sq-admin-tag">Belum tersedia</span><h3 class="h5 mt-3">${label}</h3><p class="sq-admin-muted mb-0">Route dan endpoint administrasi untuk area ini belum tersedia.</p></article>`).join('')}</div></section><nav class="sq-admin-card mt-4" aria-label="Navigasi admin"><strong>Dashboard Admin</strong> · <a href="/profil" data-admin-profile>Profil akun</a> · <a href="/belajar" data-admin-learning>Ruang belajar publik</a></nav></main>`;
      const onClick = event => {
        const link = event.target.closest('[data-admin-profile], [data-admin-learning]');
        if (link && navigate) { event.preventDefault(); navigate(link.getAttribute('href')); }
      };
      root.addEventListener('click', onClick);
      return () => root?.removeEventListener('click', onClick);
    }
  };
}
