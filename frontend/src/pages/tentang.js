import '../styles/pengaturan.css';
import wordmark from '../assets/images/brand/sciquest7-wordmark.webp';
import heroArt from '../assets/images/brand/sciquest7-hero-art.webp';

export function renderPage({ navigate }) {
  return {
    html: `<main class="sq-settings sq-about"><header class="sq-about-hero"><img src="${wordmark}" alt="SciQuest 7"><p class="sq-settings-kicker">RUANG EKSPLORASI IPA</p><h1>Belajar sains dengan rasa ingin tahu.</h1><p>SciQuest 7 adalah platform pembelajaran IPA interaktif untuk membantu siswa kelas VII memahami konsep melalui materi, eksplorasi, tantangan, dan kuis.</p></header><img class="sq-about-art" src="${heroArt}" alt="Ilustrasi ruang eksplorasi sains SciQuest 7"><section class="sq-about-facts"><article><span>VERSI</span><strong>2026.7</strong></article><article><span>MATA PELAJARAN</span><strong>Ilmu Pengetahuan Alam</strong></article><article><span>RUANG MATERI</span><strong>Zat dan Perubahannya · Klasifikasi Makhluk Hidup · Ekologi dan Keanekaragaman Hayati</strong></article></section><div class="sq-settings-actions"><a href="/" data-about-route>Kembali ke beranda</a><a href="/materi" data-about-route>Jelajahi materi</a></div></main>`,
    mount() {
      const root = document.querySelector('.sq-about');
      const onClick = (event) => {
        const link = event.target.closest('[data-about-route]');
        if (!link) return;
        event.preventDefault();
        navigate(link.getAttribute('href'));
      };
      root?.addEventListener('click', onClick);
      return () => root?.removeEventListener('click', onClick);
    }
  };
}

export default renderPage;
