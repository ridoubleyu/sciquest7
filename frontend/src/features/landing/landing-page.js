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

const FEATURES = [
  ['▤', 'Materi pembelajaran', 'Pelajari bab dan subbab IPA yang tersedia, lalu lanjutkan ke halaman topik terkait.', '/materi'],
  ['✳', 'Aktivitas interaktif', 'Gunakan simulasi dan eksplorasi visual yang tersedia pada modul pembelajaran.', '/materi'],
  ['✓', 'Quiz', 'Kerjakan quiz dan lihat hasil penilaian dari sistem.', '/quiz'],
  ['◇', 'Tantangan', 'Ikuti tantangan pada subbab yang memilikinya. Attempt dinilai dan dicatat oleh backend.', '/materi'],
  ['↗', 'Progres belajar', 'Tandai subbab selesai secara eksplisit dan lihat ringkasan progres akunmu.', '/register'],
  ['✧', 'XP pembelajaran', 'XP mengikuti aturan reward backend untuk aktivitas yang memenuhi syarat.', '/register']
];

const FAQ = [
  ['Apa itu SciQuest7?', 'SciQuest7 adalah platform pembelajaran IPA interaktif untuk siswa kelas VII. Materi, aktivitas, quiz, tantangan, serta progres belajar tersedia sesuai implementasi platform.'],
  ['SciQuest7 ditujukan untuk siapa?', 'Platform ini dirancang untuk membantu siswa SMP kelas VII menjelajahi konsep IPA.'],
  ['Materi apa yang tersedia?', 'Saat ini halaman materi mencakup Zat dan Perubahannya, Klasifikasi Makhluk Hidup, serta Ekologi dan Keanekaragaman Hayati. Isi bab dan subbab dari server dapat ditampilkan jika datanya tersedia.'],
  ['Bagaimana cara membuat akun?', 'Pilih tombol Daftar atau Mulai Belajar untuk membuka halaman register, lalu isi data yang diminta.'],
  ['Apakah harus login untuk membaca materi?', 'Halaman pengenalan dan materi interaktif dapat dibuka sebagai pengunjung. Login diperlukan untuk mengirim tantangan dan menyimpan progres atau aktivitas pada akun.'],
  ['Bagaimana cara mengerjakan quiz?', 'Buka menu Quiz, pilih quiz yang tersedia, lalu ikuti instruksi pada halaman. Pengiriman dan pencatatan hasil memerlukan backend aktif dan autentikasi jika diminta sistem.'],
  ['Apa fungsi XP?', 'XP merangkum reward dari aktivitas tertentu seperti quiz atau tantangan yang lulus. Nilai dan kelayakan reward ditentukan backend; tidak semua aktivitas memberi XP.'],
  ['Bagaimana melihat progres belajar?', 'Login lalu buka Dashboard Siswa atau Profil. Keduanya menampilkan data progres dan XP yang dibaca dari backend.'],
  ['Apakah SciQuest7 dapat digunakan melalui smartphone?', 'Ya. Antarmuka web dirancang responsif untuk layar ponsel, tablet, dan desktop.'],
  ['Apa yang harus dilakukan jika mengalami kendala?', 'Coba muat ulang halaman dan pastikan koneksi tersedia. Jika kendala terkait login atau data, coba masuk kembali dan pastikan layanan backend aktif.']
];

const STEPS = [
  ['01', 'Buat akun', 'Daftar untuk menyimpan progres dan aktivitas belajar di akunmu.'],
  ['02', 'Jelajahi materi', 'Pilih salah satu topik IPA yang tersedia dan buka halaman belajarnya.'],
  ['03', 'Belajar interaktif', 'Baca materi, amati ilustrasi, lalu coba simulasi atau aktivitas yang tersedia.'],
  ['04', 'Uji pemahaman', 'Kerjakan quiz atau tantangan pada materi yang menyediakannya.'],
  ['05', 'Lihat perkembangan', 'Periksa progres dan XP yang tercatat pada dashboard atau profilmu.']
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

function renderFeatureCards() {
  return FEATURES.map(([icon, title, description, path]) => `
    <a class="sq-lp-feature sq-lp-paper" href="${path}" data-landing-link="${path}">
      <span class="sq-lp-feature-icon" aria-hidden="true">${icon}</span>
      <span class="sq-lp-label">FITUR PEMBELAJARAN</span>
      <h3>${title}</h3><p>${description}</p>
      <span class="sq-lp-feature-arrow" aria-hidden="true">↗</span>
    </a>`).join('');
}

function renderSteps() {
  return STEPS.map(([number, title, text]) => `
    <article class="sq-lp-step">
      <span class="sq-lp-step-number">${number}</span>
      <div><h3>${title}</h3><p>${text}</p></div>
    </article>`).join('');
}

function renderFAQ() {
  return FAQ.map(([question, answer], index) => `
    <details class="sq-lp-faq-item" ${index === 0 ? 'open' : ''}>
      <summary><span>${question}</span><span class="sq-lp-faq-icon" aria-hidden="true">+</span></summary>
      <p>${answer}</p>
    </details>`).join('');
}

function renderPreview() {
  return `
    <div class="sq-lp-preview-stack" role="img" aria-label="Mockup ilustratif pengalaman belajar SciQuest7">
      <div class="sq-lp-preview-note"><span class="sq-lp-label">PREVIEW KONSEP · ILUSTRASI</span><strong>Belajar dengan rasa ingin tahu.</strong><p>Contoh komposisi materi, aktivitas, quiz, dan progres. Bukan tangkapan layar aplikasi.</p></div>
      <div class="sq-lp-preview-window">
        <div class="sq-lp-window-bar"><i></i><i></i><i></i><span>JURNAL BELAJAR / IPA VII</span></div>
        <div class="sq-lp-window-body">
          <div class="sq-lp-window-sidebar"><b>SQ<span>7</span></b><i>⌂</i><i>▤</i><i>✓</i></div>
          <div class="sq-lp-window-content"><p class="sq-lp-label">LEMBAR EKSPLORASI</p><h3>Ekologi dan<br/>Keanekaragaman Hayati</h3><p>Amati hubungan di dalam ekosistem.</p><div class="sq-lp-window-landscape"><span>☼</span><span>♧</span><span>♧</span><span>≈ ≈ ≈</span></div><div class="sq-lp-window-progress"><span><i></i></span><small>Contoh tampilan progres</small></div></div>
        </div>
      </div>
      <span class="sq-lp-preview-sticker">CATATAN<br/>PENGAMATAN</span>
      <span class="sq-lp-preview-tape" aria-hidden="true"></span>
    </div>`;
}

export function renderLandingPage({ navigate } = {}) {
  const html = `
    <div class="sq-landing" data-sq-landing>
      <section class="sq-lp-hero" id="hero" aria-labelledby="sq-lp-title">
        <div class="sq-lp-hero-paper" aria-hidden="true"></div>
        <div class="sq-lp-hero-inner sq-container">
          <div class="sq-lp-hero-copy">
            <p class="sq-lp-label sq-lp-eyebrow"><span></span> AN INTERACTIVE SCIENCE LEARNING PLATFORM</p>
            <h1 id="sq-lp-title">Jelajahi Sains,<br/><em>Temukan Keajaiban</em><br/>di Setiap Pembelajaran.</h1>
            <p class="sq-lp-hero-description">SciQuest7 adalah platform pembelajaran IPA interaktif untuk siswa kelas VII yang menghadirkan materi, aktivitas interaktif, quiz, dan tantangan dalam satu perjalanan belajar.</p>
            <div class="sq-lp-actions"><a class="sq-lp-button sq-lp-button-primary" href="/register" data-landing-link="/register">Mulai Belajar <span aria-hidden="true">↗</span></a><a class="sq-lp-button sq-lp-button-secondary" href="/#materi" data-landing-link="/#materi">Jelajahi Materi <span aria-hidden="true">↓</span></a></div>
            <div class="sq-lp-hero-caption"><span>CATATAN 01</span><span>Ruang eksplorasi IPA kelas VII</span></div>
          </div>
          <div class="sq-lp-hero-visual" aria-label="Ilustrasi jurnal sains dengan bumi, molekul, daun, dan alat eksperimen" role="img">
            <div class="sq-lp-orbit sq-lp-orbit-one"></div><div class="sq-lp-orbit sq-lp-orbit-two"></div>
            <div class="sq-lp-earth"><span class="sq-lp-earth-land"></span><span class="sq-lp-earth-shine"></span></div>
            <div class="sq-lp-atom"><i></i><i></i><b>e−</b></div>
            <div class="sq-lp-flask"><span></span><i></i></div>
            <div class="sq-lp-leaf"><i></i><i></i><i></i></div>
            <div class="sq-lp-hero-card sq-lp-paper"><span class="sq-lp-label">FIELD NOTE · 07</span><strong>Observe<br/>wonder<br/>understand.</strong><span class="sq-lp-hand">mulai dari bertanya</span></div>
            <span class="sq-lp-glass-bubble sq-lp-bubble-a" aria-hidden="true"></span><span class="sq-lp-glass-bubble sq-lp-bubble-b" aria-hidden="true"></span><span class="sq-lp-glass-bubble sq-lp-bubble-c" aria-hidden="true"></span>
            <span class="sq-lp-visual-caption">FIG. 01 <span>·</span> THE CURIOUS MIND</span>
          </div>
        </div>
        <a href="/#highlight" data-landing-link="/#highlight" class="sq-lp-scroll-cue"><span></span> Gulir untuk menjelajah</a>
      </section>

      <section class="sq-lp-highlights" id="highlight" aria-label="Ringkasan SciQuest7"><div class="sq-container sq-lp-highlights-inner">
        <p class="sq-lp-label">SEBUAH RUANG UNTUK BERTUMBUH</p>
        <article><span aria-hidden="true">◌</span><strong>IPA Kelas VII</strong><small>Topik sesuai ruang belajar</small></article>
        <article><span aria-hidden="true">▤</span><strong>Materi IPA</strong><small>Bab dan subbab belajar</small></article>
        <article><span aria-hidden="true">✳</span><strong>Belajar Interaktif</strong><small>Aktivitas dan quiz</small></article>
        <article><span aria-hidden="true">↗</span><strong>Progres & Tantangan</strong><small>Terhubung ke akun belajar</small></article>
      </div></section>

      <section class="sq-lp-about sq-lp-section" id="tentang" aria-labelledby="sq-lp-about-title"><div class="sq-container sq-lp-about-grid">
        <div class="sq-lp-about-visual"><div class="sq-lp-specimen-sheet sq-lp-paper"><span class="sq-lp-label">LEMBAR PENGAMATAN · 01</span><div class="sq-lp-sprout" aria-hidden="true"><i></i><i></i><i></i><b></b></div><p>“Sains dimulai dari hal yang kita amati.”</p><span class="sq-lp-hand">catat • amati • pahami</span></div><span class="sq-lp-about-stamp">SCIENCE<br/>JOURNAL</span><span class="sq-lp-glass-bubble sq-lp-about-bubble" aria-hidden="true"></span></div>
        <div class="sq-lp-about-copy"><p class="sq-lp-label">TENTANG SCIQUEST7 · 01</p><h2 id="sq-lp-about-title">Kenali SciQuest7<br/><em>Lebih Dekat</em></h2><p>SciQuest7 adalah ruang belajar digital untuk membantu siswa kelas VII memahami IPA melalui materi dan pengalaman belajar yang bisa dijelajahi.</p><div class="sq-lp-about-points"><article><span>01</span><div><h3>Untuk siapa?</h3><p>Siswa SMP kelas VII yang ingin mempelajari konsep IPA dengan cara yang lebih aktif.</p></div></article><article><span>02</span><div><h3>Untuk apa?</h3><p>Mendampingi kegiatan belajar dengan materi terstruktur, aktivitas interaktif, quiz, dan tantangan yang tersedia.</p></div></article><article><span>03</span><div><h3>Bagaimana caranya?</h3><p>Amati konsep, coba aktivitas, uji pemahaman, lalu lihat progres yang tersimpan pada akun.</p></div></article></div></div>
      </div></section>

      <section class="sq-lp-materials sq-lp-section" id="materi" aria-labelledby="sq-lp-materials-title"><div class="sq-container">
        <div class="sq-lp-section-heading"><div><p class="sq-lp-label">COLLECTION · IPA KELAS VII</p><h2 id="sq-lp-materials-title">Explore the World<br/><em>of Science</em></h2></div><p>Temukan konsep IPA melalui topik yang tersedia di SciQuest7. Pilih satu lembar eksplorasi dan mulai belajar.</p></div>
        <div class="sq-lp-material-grid">${renderMaterialCards()}</div>
        <div class="sq-lp-section-footnote"><span>03 TOPIK PADA HALAMAN BELAJAR</span><a href="/materi" data-landing-link="/materi">Lihat daftar materi <b aria-hidden="true">↗</b></a></div>
      </div></section>

      <section class="sq-lp-features sq-lp-section" id="fitur" aria-labelledby="sq-lp-features-title"><div class="sq-container">
        <div class="sq-lp-section-heading sq-lp-heading-center"><div><p class="sq-lp-label">TOOLS FOR THE CURIOUS</p><h2 id="sq-lp-features-title">Everything You Need<br/><em>to Explore Science</em></h2></div><p>Fitur yang membantu perjalanan belajar, dari membaca konsep hingga memeriksa perkembangan.</p></div>
        <div class="sq-lp-feature-grid">${renderFeatureCards()}</div>
      </div></section>

      <section class="sq-lp-journey sq-lp-section" id="cara-belajar" aria-labelledby="sq-lp-journey-title"><div class="sq-container sq-lp-journey-grid">
        <div class="sq-lp-journey-intro"><p class="sq-lp-label">YOUR LEARNING JOURNEY</p><h2 id="sq-lp-journey-title">Your Learning Journey<br/><em>Starts Here</em></h2><p>Ikuti langkah sederhana ini. Kamu bisa mulai membaca materi sebagai pengunjung; login diperlukan untuk menyimpan aktivitas pribadi.</p><a class="sq-lp-text-link" href="/register" data-landing-link="/register">Buat akun SciQuest7 <span aria-hidden="true">↗</span></a></div>
        <div class="sq-lp-timeline">${renderSteps()}</div>
      </div></section>

      <section class="sq-lp-preview sq-lp-section" id="preview" aria-labelledby="sq-lp-preview-title"><div class="sq-container sq-lp-preview-grid">
        <div class="sq-lp-preview-copy"><p class="sq-lp-label">A GLIMPSE INSIDE</p><h2 id="sq-lp-preview-title">See How Learning<br/><em>Comes to Life</em></h2><p>Halaman materi memadukan bacaan dan aktivitas. Quiz memberi ruang untuk menguji pemahaman, sementara dashboard merangkum progres serta XP akun.</p><ul><li>Materi dan aktivitas eksplorasi</li><li>Quiz dan tantangan yang tersedia</li><li>Ringkasan progres dari akun</li></ul><a class="sq-lp-text-link" href="/belajar" data-landing-link="/belajar">Lihat ruang belajar <span aria-hidden="true">↗</span></a></div>
        ${renderPreview()}
      </div></section>

      <section class="sq-lp-benefits sq-lp-section" id="manfaat" aria-labelledby="sq-lp-benefits-title"><div class="sq-container">
        <div class="sq-lp-section-heading"><div><p class="sq-lp-label">WHY SCIQUEST7?</p><h2 id="sq-lp-benefits-title">Belajar dengan<br/><em>lebih terarah</em></h2></div><p>Manfaat yang hadir dari materi dan alat belajar yang memang tersedia di platform.</p></div>
        <div class="sq-lp-benefit-grid"><article><span>01</span><h3>Mulai dari topik yang jelas</h3><p>Pilih materi IPA kelas VII dan temukan bab yang ingin dipelajari.</p></article><article><span>02</span><h3>Aktif saat memahami konsep</h3><p>Simulasi dan aktivitas visual tersedia di beberapa halaman materi.</p></article><article><span>03</span><h3>Periksa pemahamanmu</h3><p>Gunakan quiz atau tantangan yang tersedia untuk melihat hasil belajar.</p></article><article><span>04</span><h3>Lihat perjalanan belajar</h3><p>Progres materi dan XP akun dapat diperiksa kembali melalui dashboard atau profil.</p></article></div>
      </div></section>

      <section class="sq-lp-progress sq-lp-section" id="progres-xp" aria-labelledby="sq-lp-progress-title"><div class="sq-container sq-lp-progress-grid">
        <div class="sq-lp-progress-copy"><p class="sq-lp-label">SMALL STEPS, REAL LEARNING</p><h2 id="sq-lp-progress-title">Every Step of<br/><em>Learning Matters</em></h2><p>Progres menunjukkan subbab yang sudah kamu tandai selesai. XP berasal dari aktivitas tertentu yang memenuhi aturan reward. Nilai kelulusan dan reward dihitung oleh backend, bukan oleh tampilan ini.</p><p class="sq-lp-small-note">Kamu perlu login untuk menyimpan progres dan melihat ringkasan pada akun.</p><a class="sq-lp-button sq-lp-button-dark" href="/register" data-landing-link="/register">Mulai perjalananmu <span aria-hidden="true">↗</span></a></div>
        <div class="sq-lp-journal-card sq-lp-paper"><span class="sq-lp-label">CONTOH VISUAL · BUKAN DATA PENGGUNA</span><div class="sq-lp-xp-heading"><span class="sq-lp-xp-symbol">✧</span><div><small>XP PEMBELAJARAN</small><strong>— XP</strong></div><span class="sq-lp-xp-caption">nilai akun<br/>dimuat setelah login</span></div><div class="sq-lp-progress-line"><span></span></div><div class="sq-lp-progress-meta"><span>Progres subbab</span><span>Contoh visual</span></div><div class="sq-lp-journal-bottom"><span>✓</span><p>Reward mengikuti aktivitas yang memenuhi syarat di sistem.</p></div><span class="sq-lp-journal-tape" aria-hidden="true"></span></div>
      </div></section>

      <section class="sq-lp-faq sq-lp-section" id="faq" aria-labelledby="sq-lp-faq-title"><div class="sq-container sq-lp-faq-grid">
        <div><p class="sq-lp-label">QUESTIONS & NOTES</p><h2 id="sq-lp-faq-title">Hal yang sering<br/><em>ditanyakan</em></h2><p>Belum menemukan jawaban? Mulai dari materi yang tersedia atau masuk ke akunmu untuk melihat fitur belajar.</p><a class="sq-lp-text-link" href="/materi" data-landing-link="/materi">Jelajahi materi <span aria-hidden="true">↗</span></a></div>
        <div class="sq-lp-faq-list">${renderFAQ()}</div>
      </div></section>

      <section class="sq-lp-final-cta" id="cta" aria-labelledby="sq-lp-cta-title"><div class="sq-container"><div class="sq-lp-cta-paper"><span class="sq-lp-glass-bubble sq-lp-cta-bubble" aria-hidden="true"></span><p class="sq-lp-label">YOUR NEXT DISCOVERY AWAITS</p><h2 id="sq-lp-cta-title">Siap Memulai<br/><em>Petualangan Sainsmu?</em></h2><p>Jelajahi konsep IPA, ikuti aktivitas pembelajaran, dan temukan pengalaman belajar baru bersama SciQuest7.</p><div class="sq-lp-actions"><a class="sq-lp-button sq-lp-button-dark" href="/register" data-landing-link="/register">Mulai Belajar Sekarang <span aria-hidden="true">↗</span></a><a class="sq-lp-cta-login" href="/login" data-landing-link="/login">Sudah punya akun? Login</a></div><span class="sq-lp-cta-scribble" aria-hidden="true">stay curious!</span></div></div></section>

      <footer class="sq-lp-footer" id="footer"><div class="sq-container"><div class="sq-lp-footer-grid">
        <div class="sq-lp-footer-brand"><a href="/" data-landing-link="/" class="sq-lp-brand"><span class="sq-lp-brand-mark" aria-hidden="true">S<span>7</span></span><span>SciQuest<small>JURNAL EKSPLORASI IPA</small></span></a><p>Platform pembelajaran IPA interaktif untuk siswa kelas VII.</p><a class="sq-lp-footer-hub" href="/belajar" data-landing-link="/belajar">Ruang Belajar <span aria-hidden="true">↗</span></a></div>
        <nav aria-label="Tautan jelajah"><h2>Explore</h2><a href="/" data-landing-link="/#hero">Beranda</a><a href="/#tentang" data-landing-link="/#tentang">Tentang</a><a href="/#materi" data-landing-link="/#materi">Materi</a><a href="/#fitur" data-landing-link="/#fitur">Fitur</a><a href="/#faq" data-landing-link="/#faq">FAQ</a></nav>
        <nav aria-label="Tautan akun"><h2>Account</h2><a href="/login" data-landing-link="/login">Login</a><a href="/register" data-landing-link="/register">Daftar</a></nav>
        <div class="sq-lp-footer-info"><h2>About SciQuest7</h2><p>Ruang eksplorasi sains untuk mendampingi belajar IPA kelas VII.</p><span>Kontak dan kebijakan resmi belum tersedia pada aplikasi.</span></div>
      </div><div class="sq-lp-footer-bottom"><span>© ${new Date().getFullYear()} SciQuest7</span><span>Dibuat untuk para penjelajah sains muda.</span></div></div></footer>
    </div>`;

  return {
    html,
    mount({ outlet } = {}) {
      const page = outlet?.querySelector('[data-sq-landing]');
      if (!page) return;
      const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const revealItems = [...page.querySelectorAll('[data-lp-reveal]')];
      let observer = null;
      if (!prefersReducedMotion && 'IntersectionObserver' in window) {
        observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }), { threshold: 0.12 });
        revealItems.forEach((item) => observer.observe(item));
      } else revealItems.forEach((item) => item.classList.add('is-visible'));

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
        observer?.disconnect();
        page.removeEventListener('click', onClick);
        window.removeEventListener('scroll', syncActiveSection);
      };
    }
  };
}
