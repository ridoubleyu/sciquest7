import '../styles/pengaturan.css';
import { readAudioPreferences, saveAudioPreferences } from '../services/audio-service.js';

function readPreferences() {
  try {
    return readAudioPreferences();
  } catch {
    return readAudioPreferences();
  }
}

function applyPreferences(preferences) {
  document.documentElement.dataset.sqMotion = preferences.motion ? 'on' : 'off';
  saveAudioPreferences(preferences);
}

export function renderPage({ navigate }) {
  const preferences = readPreferences();
  applyPreferences(preferences);
  return {
    html: `<main class="sq-settings"><header><p class="sq-settings-kicker">AKUN & PREFERENSI</p><h1>Pengaturan</h1><p>Atur pengalaman SciQuest 7 di perangkat ini.</p></header><section class="sq-settings-card" aria-labelledby="sq-setting-motion-title"><div><h2 id="sq-setting-motion-title">Efek animasi dekoratif</h2><p>Atur gerakan dekoratif dan micro-motion antarmuka. Transisi perpindahan halaman tetap ringan selama 0,2 detik.</p></div><label class="sq-settings-switch"><span class="sq-sr-only">Aktifkan efek animasi dekoratif</span><input type="checkbox" data-motion-toggle ${preferences.motion ? 'checked' : ''}><span aria-hidden="true"></span></label></section><section class="sq-settings-audio" aria-labelledby="sq-setting-audio-title"><div><h2 id="sq-setting-audio-title">Audio</h2><p>Atur musik latar dan efek suara SciQuest7.</p></div><label class="sq-settings-range">Volume utama <output data-volume-label>${Math.round(preferences.masterVolume*100)}%</output><input type="range" min="0" max="100" step="1" value="${Math.round(preferences.masterVolume*100)}" data-volume-toggle></label><div class="sq-settings-audio-switches"><label><span>Musik latar</span><input type="checkbox" data-bgm-toggle ${preferences.bgmEnabled ? 'checked' : ''}></label><label><span>Efek suara</span><input type="checkbox" data-sfx-toggle ${preferences.sfxEnabled ? 'checked' : ''}></label></div></section><div class="sq-settings-actions"><a href="/dashboard/siswa" data-settings-route>Kembali ke dashboard</a><a href="/tentang" data-settings-route>Tentang SciQuest 7</a></div><p class="sq-settings-saved" role="status" aria-live="polite" data-preference-status></p></main>`,
    mount() {
      const toggle = document.querySelector('[data-motion-toggle]');
      const volume = document.querySelector('[data-volume-toggle]');
      const bgmToggle = document.querySelector('[data-bgm-toggle]');
      const sfxToggle = document.querySelector('[data-sfx-toggle]');
      const status = document.querySelector('[data-preference-status]');
      const onChange = (event) => {
        const next = { ...readPreferences() };
        if (event.target === toggle) next.motion = toggle.checked;
        if (event.target === volume) next.masterVolume = Number(volume.value) / 100;
        if (event.target === bgmToggle) next.bgmEnabled = bgmToggle.checked;
        if (event.target === sfxToggle) next.sfxEnabled = sfxToggle.checked;
        applyPreferences(next);
        document.querySelector('[data-volume-label]').textContent = `${Math.round(next.masterVolume*100)}%`;
        status.textContent = 'Preferensi tersimpan di perangkat ini.';
      };
      const onClick = (event) => {
        const link = event.target.closest('[data-settings-route]');
        if (!link) return;
        event.preventDefault();
        navigate(link.getAttribute('href'));
      };
      toggle?.addEventListener('change', onChange);
      volume?.addEventListener('input', onChange);
      bgmToggle?.addEventListener('change', onChange);
      sfxToggle?.addEventListener('change', onChange);
      document.querySelector('.sq-settings')?.addEventListener('click', onClick);
      return () => {
        toggle?.removeEventListener('change', onChange);
        volume?.removeEventListener('input', onChange);
        bgmToggle?.removeEventListener('change', onChange);
        sfxToggle?.removeEventListener('change', onChange);
        document.querySelector('.sq-settings')?.removeEventListener('click', onClick);
      };
    }
  };
}

export default renderPage;
