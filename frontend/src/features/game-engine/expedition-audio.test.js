import test from 'node:test';
import assert from 'node:assert/strict';
import { createExpeditionAudio } from './expedition-audio.js';

test('Expedition audio module degrades safely when Web Audio is unavailable', async () => {
  const previousAudioContext = globalThis.AudioContext;
  const previousWebkitAudioContext = globalThis.webkitAudioContext;
  try {
    delete globalThis.AudioContext;
    delete globalThis.webkitAudioContext;
    const audio = createExpeditionAudio();
    assert.equal(await audio.unlock(), false);
    assert.doesNotThrow(() => audio.setRegion('living'));
    assert.doesNotThrow(() => audio.playStep('grass'));
    assert.doesNotThrow(() => audio.playInteraction('discovery'));
    assert.doesNotThrow(() => audio.suspend());
    assert.doesNotThrow(() => audio.dispose());
    assert.doesNotThrow(() => audio.dispose());
  } finally {
    if (previousAudioContext === undefined) delete globalThis.AudioContext;
    else globalThis.AudioContext = previousAudioContext;
    if (previousWebkitAudioContext === undefined) delete globalThis.webkitAudioContext;
    else globalThis.webkitAudioContext = previousWebkitAudioContext;
  }
});
