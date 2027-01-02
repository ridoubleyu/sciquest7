const PREFERENCES_KEY = 'sciquest7:preferences';
const REGION_SOUND = Object.freeze({
  base: { filter: 520, ambient: 0.014, tone: 196 },
  living: { filter: 1450, ambient: 0.018, tone: 392 },
  matter: { filter: 820, ambient: 0.010, tone: 523 },
  eco: { filter: 360, ambient: 0.022, tone: 261 },
});
const STEP_FILTER = Object.freeze({ grass: 330, soil: 470, wood: 760, stone: 920 });

function audioPreferences() {
  try {
    const saved = JSON.parse(globalThis.localStorage?.getItem(PREFERENCES_KEY) || '{}');
    return {
      masterVolume: Math.max(0, Math.min(1, Number(saved.masterVolume ?? .7))),
      bgmEnabled: saved.bgmEnabled !== false,
      sfxEnabled: saved.sfxEnabled !== false,
    };
  } catch {
    return { masterVolume: .7, bgmEnabled: true, sfxEnabled: true };
  }
}

/** Small, original Web Audio ambience; no remote audio files or autoplay dependency. */
export function createExpeditionAudio() {
  let context = null, ambientSource = null, ambientFilter = null, ambientGain = null;
  let regionalTone = null, regionalToneGain = null, currentRegion = 'base';
  let disposed = false;
  const now = () => context?.currentTime || 0;
  const preferences = audioPreferences;
  const supportsAudio = () => typeof globalThis.AudioContext === 'function' || typeof globalThis.webkitAudioContext === 'function';

  function applyAmbient() {
    if (!context || !ambientGain || !ambientFilter) return;
    const pref = preferences(), profile = REGION_SOUND[currentRegion] || REGION_SOUND.base;
    ambientGain.gain.setTargetAtTime(pref.bgmEnabled ? pref.masterVolume * profile.ambient : 0, now(), .35);
    ambientFilter.frequency.setTargetAtTime(profile.filter, now(), .45);
    if (regionalTone && regionalToneGain) {
      regionalTone.frequency.setTargetAtTime(profile.tone, now(), .5);
      regionalToneGain.gain.setTargetAtTime(pref.bgmEnabled ? pref.masterVolume * .0018 : 0, now(), .5);
    }
  }

  function ensureContext() {
    if (disposed || context || !supportsAudio()) return context;
    const AudioContextClass = globalThis.AudioContext || globalThis.webkitAudioContext;
    try {
      context = new AudioContextClass();
      const length = Math.max(1, Math.floor(context.sampleRate * 2.5));
      const buffer = context.createBuffer(1, length, context.sampleRate);
      const channel = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        last = (last + .018 * white) / 1.018;
        channel[i] = last * 3.5;
      }
      ambientSource = context.createBufferSource();
      ambientSource.buffer = buffer; ambientSource.loop = true;
      ambientFilter = context.createBiquadFilter();
      ambientFilter.type = 'lowpass'; ambientFilter.frequency.value = 520;
      const gentle = context.createBiquadFilter();
      gentle.type = 'highpass'; gentle.frequency.value = 45;
      ambientGain = context.createGain(); ambientGain.gain.value = 0;
      ambientSource.connect(gentle); gentle.connect(ambientFilter); ambientFilter.connect(ambientGain); ambientGain.connect(context.destination);
      ambientSource.start();

      regionalTone = context.createOscillator(); regionalTone.type = 'sine'; regionalTone.frequency.value = 196;
      regionalToneGain = context.createGain(); regionalToneGain.gain.value = 0;
      regionalTone.connect(regionalToneGain); regionalToneGain.connect(context.destination); regionalTone.start();
      applyAmbient();
    } catch (error) {
      context?.close?.().catch?.(() => {});
      context = null;
    }
    return context;
  }

  function unlock() {
    if (disposed) return Promise.resolve(false);
    const ctx = ensureContext();
    if (!ctx) return Promise.resolve(false);
    return ctx.resume().then(() => { applyAmbient(); return true; }).catch(() => false);
  }

  function setRegion(regionId) {
    currentRegion = Object.hasOwn(REGION_SOUND, regionId) ? regionId : 'base';
    if (context) applyAmbient();
  }

  function playStep(surface = 'soil') {
    const pref = preferences();
    if (disposed || !pref.sfxEnabled || pref.masterVolume <= 0 || !context || context.state !== 'running') return;
    const duration = .095;
    const length = Math.max(1, Math.floor(context.sampleRate * duration));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      const envelope = Math.pow(1 - i / length, 2.8);
      data[i] = (Math.random() * 2 - 1) * envelope;
    }
    const source = context.createBufferSource(); source.buffer = buffer;
    const filter = context.createBiquadFilter(); filter.type = 'bandpass';
    filter.frequency.value = STEP_FILTER[surface] || STEP_FILTER.soil; filter.Q.value = .72;
    const gain = context.createGain();
    gain.gain.setValueAtTime(pref.masterVolume * .085, now());
    gain.gain.exponentialRampToValueAtTime(.0001, now() + duration);
    source.connect(filter); filter.connect(gain); gain.connect(context.destination);
    source.start(); source.stop(now() + duration + .015);
  }

  function playInteraction(kind = 'soft') {
    const pref = preferences();
    if (disposed || !pref.sfxEnabled || pref.masterVolume <= 0 || !context || context.state !== 'running') return;
    const duration = kind === 'discovery' ? .24 : .15;
    const oscillator = context.createOscillator(), gain = context.createGain();
    oscillator.type = kind === 'discovery' ? 'sine' : 'triangle';
    oscillator.frequency.setValueAtTime(kind === 'discovery' ? 520 : 310, now());
    oscillator.frequency.exponentialRampToValueAtTime(kind === 'discovery' ? 940 : 470, now() + duration);
    gain.gain.setValueAtTime(.0001, now());
    gain.gain.linearRampToValueAtTime(pref.masterVolume * .045, now() + .018);
    gain.gain.exponentialRampToValueAtTime(.0001, now() + duration);
    oscillator.connect(gain); gain.connect(context.destination);
    oscillator.start(); oscillator.stop(now() + duration + .02);
  }

  function onPreferencesChange() {
    if (!context) return;
    applyAmbient();
  }
  if (typeof window !== 'undefined') window.addEventListener('sciquest7:audio-preferences', onPreferencesChange);

  function suspend() {
    if (context?.state === 'running') context.suspend().catch(() => {});
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    if (typeof window !== 'undefined') window.removeEventListener('sciquest7:audio-preferences', onPreferencesChange);
    try { ambientSource?.stop(); } catch {}
    try { regionalTone?.stop(); } catch {}
    context?.close?.().catch?.(() => {});
    context = null;
  }

  return { unlock, setRegion, playStep, playInteraction, suspend, dispose };
}
