import dashboardBgm from '../assets/audio/background/bgm-dashboard.mp3';
import learningBgm from '../assets/audio/background/bgm-learning.mp3';
import clickSfx from '../assets/audio/sfx/button-click.mp3';
import correctSfx from '../assets/audio/sfx/correct-answer.mp3';
import wrongSfx from '../assets/audio/sfx/wrong-answer.mp3';
import achievementSfx from '../assets/audio/sfx/achievement.mp3';
import celebrationSfx from '../assets/audio/sfx/celebration.mp3';
import xpSfx from '../assets/audio/sfx/xp-earned.mp3';

export const AUDIO_PREFERENCES_KEY = 'sciquest7:preferences';
export const AUDIO_ASSETS = Object.freeze({
  dashboardBgm, learningBgm,
  'button-click': clickSfx,
  'correct-answer': correctSfx,
  'wrong-answer': wrongSfx,
  'mission-complete': celebrationSfx,
  'star-reward': xpSfx,
  'badge-unlocked': achievementSfx,
});

export const GAME_AUDIO_EVENTS = Object.freeze({
  gameStart: null,
  answerCorrect: 'correct-answer',
  answerIncorrect: 'wrong-answer',
  cardFlip: null,
  objectDropped: null,
  missionUnlocked: null,
  missionComplete: 'mission-complete',
  starAwarded: 'star-reward',
  badgeAwarded: 'badge-unlocked',
});

export function readAudioPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(AUDIO_PREFERENCES_KEY) || '{}');
    return {
      masterVolume: Math.max(0, Math.min(1, Number(saved.masterVolume ?? 0.7))),
      bgmEnabled: saved.bgmEnabled !== false,
      sfxEnabled: saved.sfxEnabled !== false,
      motion: saved.motion !== false,
    };
  } catch {
    return { masterVolume: 0.7, bgmEnabled: true, sfxEnabled: true, motion: true };
  }
}

export function applyMotionPreference(preferences = readAudioPreferences()) {
  if (typeof document === 'undefined') return;
  if (preferences.motion === false) {
    document.documentElement.dataset.sqMotion = 'off';
  } else {
    delete document.documentElement.dataset.sqMotion;
  }
}

export function saveAudioPreferences(patch) {
  const next = { ...readAudioPreferences(), ...patch };
  try { localStorage.setItem(AUDIO_PREFERENCES_KEY, JSON.stringify(next)); } catch { /* Local preferences are optional. */ }
  applyMotionPreference(next);
  window.dispatchEvent(new CustomEvent('sciquest7:audio-preferences', { detail: next }));
  return next;
}

let bgm;
const activeVideos = new Set();
let wasPlayingBeforeVideo = false;
let listenersAttached = false;
const recentEvents = new Map();

function getBgm() {
  if (!bgm) {
    bgm = new Audio();
    bgm.loop = true;
    bgm.preload = 'none';
    bgm.dataset.sqAudio = 'bgm';
    bgm.volume = readAudioPreferences().masterVolume * 0.18;
  }
  return bgm;
}

function pageMusic() {
  const world = document.documentElement.dataset.world || 'hub';
  return world === 'hub' ? AUDIO_ASSETS.dashboardBgm : AUDIO_ASSETS.learningBgm;
}

export async function syncBackgroundMusic() {
  const prefs = readAudioPreferences();
  const player = getBgm();
  player.volume = prefs.masterVolume * 0.18;
  if (!prefs.bgmEnabled || prefs.masterVolume <= 0 || activeVideos.size > 0 || document.hidden) {
    player.pause();
    return false;
  }
  const src = pageMusic();
  if (player.src !== new URL(src, document.baseURI).href) player.src = src;
  try { await player.play(); return true; } catch { return false; }
}

export function playSfx(name, { dedupeKey = name } = {}) {
  const asset = AUDIO_ASSETS[name];
  const prefs = readAudioPreferences();
  if (!asset || !prefs.sfxEnabled || prefs.masterVolume <= 0) return false;
  const now = Date.now();
  if (now - (recentEvents.get(dedupeKey) || 0) < 250) return false;
  recentEvents.set(dedupeKey, now);
  const player = new Audio(asset);
  player.volume = prefs.masterVolume * 0.62;
  player.preload = 'auto';
  player.play().catch(() => {});
  return true;
}

export function playGameAudioEvent(event, options) {
  const asset = GAME_AUDIO_EVENTS[event];
  if (!asset) return false;
  return playSfx(asset, options);
}

export function initializeAudioManager() {
  if (listenersAttached || typeof document === 'undefined') return () => {};
  listenersAttached = true;
  applyMotionPreference();
  const resumeOnce = () => { syncBackgroundMusic(); };
  const onWorldChange = () => { syncBackgroundMusic(); };
  const onPreferences = () => {
    applyMotionPreference();
    syncBackgroundMusic();
  };
  const onVisibility = () => { if (document.hidden) getBgm().pause(); else syncBackgroundMusic(); };
  const onVideoPlay = (event) => {
    if (!(event.target instanceof HTMLVideoElement)) return;
    if (activeVideos.has(event.target)) return;
    if (activeVideos.size === 0) wasPlayingBeforeVideo = !getBgm().paused;
    activeVideos.add(event.target);
    getBgm().pause();
  };
  const onVideoStop = (event) => {
    if (!activeVideos.delete(event.target) || activeVideos.size > 0) return;
    if (wasPlayingBeforeVideo) syncBackgroundMusic();
    wasPlayingBeforeVideo = false;
  };
  document.addEventListener('pointerdown', resumeOnce, { once: true, passive: true });
  document.addEventListener('keydown', resumeOnce, { once: true });
  document.addEventListener('play', onVideoPlay, true);
  document.addEventListener('pause', onVideoStop, true);
  document.addEventListener('ended', onVideoStop, true);
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('sciquest:world-change', onWorldChange);
  window.addEventListener('sciquest7:audio-preferences', onPreferences);
  return () => {
    listenersAttached = false;
    document.removeEventListener('pointerdown', resumeOnce);
    document.removeEventListener('keydown', resumeOnce);
    document.removeEventListener('play', onVideoPlay, true);
    document.removeEventListener('pause', onVideoStop, true);
    document.removeEventListener('ended', onVideoStop, true);
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('sciquest:world-change', onWorldChange);
    window.removeEventListener('sciquest7:audio-preferences', onPreferences);
    bgm?.pause();
  };
}
