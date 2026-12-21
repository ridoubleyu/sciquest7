import '../../styles/landing.css';

const MATERIALS = [
  {
    number: '01',
    title: 'Zat dan Perubahannya',
    category: 'FISIKA DASAR',
    description: 'Kenali wujud zat, susunan partikel, dan perubahan yang terjadi saat suhu atau lingkungan berubah.',
    icon: '◉',
    theme: 'matter',
    path: '/materi/zat-dan-perubahannya'
  },
  {
    number: '02',
    title: 'Klasifikasi Makhluk Hidup',
    category: 'KEANEKARAGAMAN HAYATI',
    description: 'Amati ciri organisme dan pelajari cara mengelompokkan makhluk hidup berdasarkan persamaan serta perbedaannya.',
    icon: '✿',
    theme: 'life',
    path: '/materi/klasifikasi-makhluk-hidup'
  },
  {
    number: '03',
    title: 'Ekologi dan Keanekaragaman Hayati',
    category: 'LINGKUNGAN DAN EKOSISTEM',
    description: 'Jelajahi komponen ekosistem, hubungan antarmakhluk hidup, dan keseimbangan lingkungan.',
    icon: '❋',
    theme: 'ecology',
    path: '/materi/ekologi-dan-keanekaragaman-hayati'
  }
];

function renderMaterialCards() {
  return MATERIALS.map((item) => `
    <article class="sq-lp-material sq-lp-paper sq-lp-material--${item.theme}">
      <div class="sq-lp-specimen" aria-hidden="true"><span>${item.icon}</span><small>SPESIMEN ${item.number}</small></div>
      <div class="sq-lp-material-copy">
        <p class="sq-lp-label">${item.category}</p>
        <h3>${item.title}</h3>
        <p>${item.description}</p>
        <a href="${item.path}" data-landing-link="${item.path}" class="sq-lp-text-link">Lihat materi <span aria-hidden="true">↗</span></a>
      </div>
      <span class="sq-lp-material-number" aria-hidden="true">${item.number}</span>
    </article>`).join('');
}


export function renderLandingPage({ navigate } = {}) {
  const html = `
    <div class="sq-landing" data-sq-landing>
      <section class="sq-lp-hero" id="hero" aria-labelledby="sq-lp-title">
        <div class="sq-lp-hero-paper" aria-hidden="true"></div>
        <div class="sq-container sq-lp-hero-inner">
          <div class="sq-lp-hero-copy">
            <p class="sq-lp-label sq-lp-eyebrow"><span></span> AN INTERACTIVE SCIENCE LEARNING PLATFORM</p>
            <h1 id="sq-lp-title">Jelajahi Sains,<br/><em>Temukan Keajaiban</em><br/>di Setiap Pembelajaran.</h1>
            <p class="sq-lp-hero-description">SciQuest7 adalah ruang belajar IPA kelas VII untuk menjelajahi materi, memahami konsep, dan menguji rasa ingin tahu.</p>
            <div class="sq-lp-actions">
              <a class="sq-lp-button sq-lp-button-primary" href="/register" data-landing-link="/register">Mulai Belajar <span aria-hidden="true">↗</span></a>
              <a class="sq-lp-button sq-lp-button-secondary" href="/#materi" data-landing-link="/#materi">Lihat Materi <span aria-hidden="true">↓</span></a>
            </div>
          </div>
          <div class="sq-lp-hero-visual" aria-label="Ilustrasi bumi, molekul, daun, dan alat eksperimen" role="img">
            <div class="sq-lp-orbit sq-lp-orbit-one"></div><div class="sq-lp-orbit sq-lp-orbit-two"></div>
            <div class="sq-lp-earth"><span class="sq-lp-earth-land"></span><span class="sq-lp-earth-shine"></span></div>
            <div class="sq-lp-atom"><i></i><i></i><b>e−</b></div>
            <div class="sq-lp-flask"><span></span><i></i></div>
            <div class="sq-lp-leaf"><i></i><i></i><i></i></div>
            <div class="sq-lp-hero-card sq-lp-paper"><span class="sq-lp-label">FIELD NOTE · 07</span><strong>Observe<br/>wonder<br/>understand.</strong><span class="sq-lp-hand">mulai dari bertanya</span></div>
            <span class="sq-lp-glass-bubble sq-lp-bubble-a" aria-hidden="true"></span>
            <span class="sq-lp-glass-bubble sq-lp-bubble-b" aria-hidden="true"></span>
          </div>
        </div>
      </section>

      <section class="sq-lp-materials sq-lp-section" id="materi" aria-labelledby="sq-lp-materials-title">
        <div class="sq-container">
          <div class="sq-lp-section-heading">
            <div><p class="sq-lp-label">COLLECTION · IPA KELAS VII</p><h2 id="sq-lp-materials-title">Explore the World<br/><em>of Science</em></h2></div>
            <p>Pilih topik IPA yang ingin kamu pelajari dan mulai eksplorasi.</p>
          </div>
          <div class="sq-lp-material-grid">${renderMaterialCards()}</div>
          <div class="sq-lp-section-footnote"><span>03 TOPIK IPA KELAS VII</span><a href="/materi" data-landing-link="/materi">Lihat semua materi <b aria-hidden="true">↗</b></a></div>
        </div>
      </section>

      <section class="sq-lp-game-experience sq-lp-section" id="game-experience" aria-labelledby="sq-lp-game-title">
        <div class="sq-container">
          <div class="sq-lp-section-heading">
            <div><p class="sq-lp-label">LEARN BY PLAYING · GAME EXPERIENCE</p><h2 id="sq-lp-game-title">Belajar Sains<br/><em>Lewat Petualangan</em></h2></div>
            <p>SciQuest7 menyediakan dua cara bermain. Keduanya saling melengkapi, tetapi memiliki tujuan dan sistem progres yang berbeda.</p>
          </div>
          <div class="sq-lp-game-grid">
            <article class="sq-lp-game-card sq-lp-game-card--missions">
              <p class="sq-lp-label">01 · MISSION-BASED GAME</p>
              <h3>Science Adventure Map</h3>
              <p>Pilih dunia sesuai materi, ikuti jalur misi, lalu mainkan delapan format: Science Detective, True or False Arena, Unlock the Lab, Science Sorting Lab, Memory Match, Sequence Mission, Science Escape Room, dan Science Boss Battle.</p>
              <ul><li>Nilai dan kelulusan diperiksa server.</li><li>Misi membuka progres berikutnya.</li><li>XP, bintang, dan pencapaian tercatat pada akun.</li></ul>
              <a href="/login?returnTo=%2Ftantangan" data-landing-link="/login?returnTo=%2Ftantangan" class="sq-lp-game-link">Masuk ke Adventure Map <span aria-hidden="true">↗</span></a>
            </article>
            <article class="sq-lp-game-card sq-lp-game-card--expedition">
              <p class="sq-lp-label">02 · FREE-ROAM EXPLORATION</p>
              <h3>The Science Expedition</h3>
              <p>Jelajahi dunia 2D, temui mentor, kumpulkan spesimen, lakukan eksperimen perubahan wujud, dan pulihkan habitat sungai.</p>
              <ul><li>Gunakan kontrol keyboard atau joystick.</li><li>Inventory, jurnal, dan objektif membantu perjalanan.</li><li>Progres ekspedisi disimpan agar bisa dilanjutkan.</li></ul>
              <a href="/login?returnTo=%2Fexpedition" data-landing-link="/login?returnTo=%2Fexpedition" class="sq-lp-game-link">Masuk ke Expedition Game <span aria-hidden="true">↗</span></a>
            </article>
          </div>
          <p class="sq-lp-game-note">Catatan: XP dan bintang saat ini berasal dari tantangan pada Science Adventure Map. The Science Expedition menyimpan penyelesaian dan laporan ekspedisi, tetapi belum memberikan XP.</p>
        </div>
      </section>

      <footer class="sq-lp-footer" id="footer">
        <div class="sq-container">
          <div class="sq-lp-footer-grid">
            <div class="sq-lp-footer-brand">
              <a href="/" data-landing-link="/" class="sq-lp-brand"><span class="sq-lp-brand-mark" aria-hidden="true">S<span>7</span></span><span>SciQuest<small>JURNAL EKSPLORASI IPA</small></span></a>
              <p>Platform pembelajaran IPA interaktif untuk siswa kelas VII.</p>
            </div>
            <nav aria-label="Tautan jelajah"><h2>Explore</h2><a href="/" data-landing-link="/">Beranda</a><a href="/materi" data-landing-link="/materi">Materi</a><a href="/login?returnTo=%2Ftantangan" data-landing-link="/login?returnTo=%2Ftantangan">Tantangan</a><a href="/login?returnTo=%2Fexpedition" data-landing-link="/login?returnTo=%2Fexpedition">Expedition Game</a><a href="/quiz" data-landing-link="/quiz">Quiz</a></nav>
            <nav aria-label="Tautan akun"><h2>Account</h2><a href="/login" data-landing-link="/login">Login</a><a href="/register" data-landing-link="/register">Daftar</a></nav>
          </div>
          <div class="sq-lp-footer-bottom"><span>© ${new Date().getFullYear()} SciQuest7</span><span>Dibuat untuk para penjelajah sains muda.</span></div>
        </div>
      </footer>
    </div>`;

  return {
    html,
    mount({ outlet } = {}) {
      const page = outlet?.querySelector('[data-sq-landing]');
      if (!page) return;
      const syncActiveSection = () => {
        const marker = window.innerHeight * 0.34;
        let activeId = 'hero';
        for (const section of page.querySelectorAll('section[id]')) {
          if (section.getBoundingClientRect().top <= marker) activeId = section.id;
        }
        document.querySelectorAll('[data-sq-nav-id][data-sq-section]').forEach((link) => {
          const active = link.dataset.sqSection === activeId;
          link.classList.toggle('is-active', active);
          link.setAttribute('aria-current', active ? 'location' : 'false');
        });
      };
      const onClick = (event) => {
        const link = event.target.closest('[data-landing-link]');
        if (!link || !page.contains(link) || typeof navigate !== 'function') return;
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate(link.dataset.landingLink);
      };
      page.addEventListener('click', onClick);
      window.addEventListener('scroll', syncActiveSection, { passive: true });
      syncActiveSection();
      return () => {
        page.removeEventListener('click', onClick);
        window.removeEventListener('scroll', syncActiveSection);
      };
    }
  };
}
