'use strict';

/** @type {HTMLAudioElement | null} */
let activeAudio = null;

function stopAudio() {
  if (!activeAudio) return;
  try {
    activeAudio.pause();
    activeAudio.currentTime = 0;
  } catch {
    // Ignore cleanup errors.
  }
  activeAudio = null;
}

/**
 * Play the bundled Salawat MP3 audio inside the offscreen document
 * (exempt from webpage autoplay restrictions in Manifest V3).
 * @param {string} src
 * @param {number} volume
 */
async function playAudio(src, volume = 0.9) {
  stopAudio();

  const audio = new Audio(src);
  audio.volume = Math.min(1, Math.max(0, Number(volume) || 0.9));
  activeAudio = audio;

  audio.addEventListener('ended', () => {
    if (activeAudio === audio) {
      activeAudio = null;
    }
  });

  await audio.play();
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || message.target !== 'offscreen') {
    return undefined;
  }

  if (message.type === 'OFFSCREEN_PLAY_SALAWAT') {
    (async () => {
      try {
        const src = message.src || chrome.runtime.getURL('audio/salawat.mp3');
        await playAudio(src, message.volume);
        sendResponse({ ok: true });
      } catch (error) {
        console.warn('[Wamda Offscreen] Audio playback failed:', error);
        sendResponse({ ok: false, error: error.message });
      }
    })();
    return true;
  }

  if (message.type === 'OFFSCREEN_STOP_SALAWAT') {
    stopAudio();
    sendResponse({ ok: true });
    return undefined;
  }

  return undefined;
});
