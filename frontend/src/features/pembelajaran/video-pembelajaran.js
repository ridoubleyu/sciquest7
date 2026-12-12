import '../../styles/video-pembelajaran.css';

// Lazy URL modules keep the full video files out of the initial application download.
const videoAssets = import.meta.glob('../../assets/video/**/*.{mp4,mov}', {
  query: '?url',
  import: 'default',
});

const videoBySubchapter = Object.freeze({
  1: { title: 'Wujud Zat', asset: '../../assets/video/materi 01/vid-01–wujud-zat.mov' },
  2: { title: 'Perubahan Wujud Zat', asset: '../../assets/video/materi 01/video-02-perubahan-wujud.mp4' },
  3: { title: 'Perubahan Fisika dan Kimia', asset: '../../assets/video/materi 01/video-03-fisika-kimia.mp4' },
  4: { title: 'Ciri-Ciri Makhluk Hidup', asset: '../../assets/video/materi 02/video-04-ciri-makhluk-hidup.mp4' },
  5: { title: 'Dasar Klasifikasi', asset: '../../assets/video/materi 02/video-05-dasar-klasifikasi.mp4' },
  6: { title: 'Pengelompokan Makhluk Hidup', asset: '../../assets/video/materi 02/vid-06-pengelompokkan.mov' },
  7: { title: 'Komponen Ekosistem', asset: '../../assets/video/materi 03/vid-07-komponen-ekosistem.mov' },
  8: { title: 'Interaksi Makhluk Hidup', asset: '../../assets/video/materi 03/video-08-interaksi-makhluk-hidup.mp4' },
  9: { title: 'Keanekaragaman Hayati', asset: '../../assets/video/materi 03/vid-09-keanekaragaman-hayati.mov' },
});

const formatTime = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) return '--:--';
  const wholeSeconds = Math.floor(seconds);
  const minutes = Math.floor(wholeSeconds / 60);
  const remainder = String(wholeSeconds % 60).padStart(2, '0');
  return `${minutes}:${remainder}`;
};

export function mountLearningVideo({ container, subchapterId }) {
  if (!container) return () => {};

  const entry = videoBySubchapter[Number(subchapterId)];
  let disposed = false;
  let video = null;
  let videoListeners = [];
  let sourceUrl = '';

  const renderUnavailable = () => {
    container.innerHTML = `
      <section class="sq-learning-video" aria-labelledby="sq-learning-video-title">
        <header class="sq-learning-video-heading">
          <span class="sq-world-eyebrow">MEDIA PENDUKUNG</span>
          <h2 id="sq-learning-video-title">Video Pembelajaran</h2>
          <p>Tonton video berikut untuk membantu memahami konsep yang sedang kamu pelajari.</p>
        </header>
        <p class="sq-learning-video-empty" role="status">Video untuk submateri ini belum tersedia.</p>
      </section>`;
  };

  const renderLoading = () => {
    container.innerHTML = `
      <section class="sq-learning-video" aria-labelledby="sq-learning-video-title">
        <header class="sq-learning-video-heading">
          <span class="sq-world-eyebrow">MEDIA PENDUKUNG</span>
          <h2 id="sq-learning-video-title">Video Pembelajaran</h2>
          <p>Tonton video berikut untuk membantu memahami konsep yang sedang kamu pelajari.</p>
        </header>
        <div class="sq-learning-video-shell" data-video-shell>
          <div class="sq-learning-video-loading" role="status" aria-live="polite"><span class="sq-learning-video-spinner" aria-hidden="true"></span><span>Menyiapkan video ${entry ? `“${entry.title}”` : ''}…</span></div>
        </div>
        ${entry ? `<p class="sq-learning-video-caption">Video pembelajaran · ${entry.title}</p>` : ''}
      </section>`;
  };

  const renderError = () => {
    container.innerHTML = `
      <section class="sq-learning-video" aria-labelledby="sq-learning-video-title">
        <header class="sq-learning-video-heading">
          <span class="sq-world-eyebrow">MEDIA PENDUKUNG</span>
          <h2 id="sq-learning-video-title">Video Pembelajaran</h2>
          <p>Tonton video berikut untuk membantu memahami konsep yang sedang kamu pelajari.</p>
        </header>
        <div class="sq-learning-video-error" role="alert"><p>Video belum dapat diputar. Periksa koneksi atau coba muat ulang.</p><button type="button" data-video-retry>Coba lagi</button></div>
        ${entry ? `<p class="sq-learning-video-caption">Video pembelajaran · ${entry.title}</p>` : ''}
      </section>`;
  };

  const detachVideoListeners = () => {
    for (const [eventName, handler] of videoListeners) video?.removeEventListener(eventName, handler);
    videoListeners = [];
  };

  const loadSource = async () => {
    if (disposed) return;
    if (!entry) {
      renderUnavailable();
      return;
    }

    renderLoading();
    try {
      if (!sourceUrl) {
        const loadAsset = videoAssets[entry.asset];
        if (!loadAsset) throw new Error(`Aset video tidak ditemukan: ${entry.asset}`);
        sourceUrl = await loadAsset();
      }
      if (disposed) return;

      const shell = container.querySelector('[data-video-shell]');
      if (!shell) return;
      const isQuickTime = entry.asset.toLowerCase().endsWith('.mov');
      video = document.createElement('video');
      video.className = 'sq-learning-video-element';
      video.controls = true;
      video.preload = 'metadata';
      video.playsInline = true;
      video.setAttribute('aria-label', `Video pembelajaran: ${entry.title}`);
      video.innerHTML = `<source src="${sourceUrl}"${isQuickTime ? '' : ' type="video/mp4"'}>Browser ini tidak mendukung pemutar video HTML5.`;
      shell.replaceChildren(video);

      const onCanPlay = () => {
        if (video && video.videoWidth === 0) {
          onError();
          return;
        }
        const loading = container.querySelector('.sq-learning-video-loading');
        loading?.remove();
      };
      const onWaiting = () => {
        const shellNode = container.querySelector('[data-video-shell]');
        if (shellNode && !shellNode.querySelector('.sq-learning-video-loading')) {
          const status = document.createElement('div');
          status.className = 'sq-learning-video-loading sq-learning-video-loading--buffering';
          status.setAttribute('role', 'status');
          status.textContent = 'Menunggu video…';
          shellNode.append(status);
        }
      };
      const onTime = () => {
        if (video?.readyState >= HTMLMediaElement.HAVE_METADATA && video.videoWidth === 0) {
          onError();
          return;
        }
        const clock = container.querySelector('[data-video-clock]');
        if (clock) clock.value = `${formatTime(video.currentTime)} / ${formatTime(video.duration)}`;
      };
      const onError = () => {
        if (disposed) return;
        detachVideoListeners();
        video?.pause();
        video = null;
        renderError();
      };
      videoListeners = [
        ['canplay', onCanPlay],
        ['playing', onCanPlay],
        ['waiting', onWaiting],
        ['loadedmetadata', onTime],
        ['durationchange', onTime],
        ['timeupdate', onTime],
        ['error', onError],
      ];
      for (const [eventName, handler] of videoListeners) video.addEventListener(eventName, handler);

      const caption = document.createElement('div');
      caption.className = 'sq-learning-video-controls-note';
      caption.innerHTML = '<span>Waktu pemutaran</span><output data-video-clock aria-live="off">0:00 / --:--</output>';
      shell.after(caption);
    } catch {
      if (!disposed) renderError();
    }
  };

  const onRetry = (event) => {
    if (event.target.closest('[data-video-retry]')) loadSource();
  };
  container.addEventListener('click', onRetry);
  loadSource();

  return () => {
    disposed = true;
    container.removeEventListener('click', onRetry);
    detachVideoListeners();
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.querySelector('source')?.removeAttribute('src');
      video.load();
      video = null;
    }
    container.replaceChildren();
  };
}

