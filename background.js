'use strict';

const ALARM_NAME = 'wamda-salawat-reminder';
const OFFSCREEN_DOCUMENT_PATH = 'offscreen.html';
const SALAWAT_AUDIO_PATH = 'audio/salawat.mp3';
const VALID_INTERVALS = new Set([5, 10, 15, 30, 60]);

const DEFAULT_SETTINGS = Object.freeze({
  enabled: true,
  salawatEnabled: true,
  soundEnabled: true,
  intervalMinutes: 15,
});

/**
 * Normalize and validate persisted settings.
 * @param {Record<string, unknown>} raw
 * @returns {{ enabled: boolean, salawatEnabled: boolean, soundEnabled: boolean, intervalMinutes: number }}
 */
function normalizeSettings(raw = {}) {
  const enabled =
    typeof raw.enabled === 'boolean' ? raw.enabled : DEFAULT_SETTINGS.enabled;
  const salawatEnabled =
    typeof raw.salawatEnabled === 'boolean'
      ? raw.salawatEnabled
      : DEFAULT_SETTINGS.salawatEnabled;
  const soundEnabled =
    typeof raw.soundEnabled === 'boolean'
      ? raw.soundEnabled
      : DEFAULT_SETTINGS.soundEnabled;
  const parsedInterval = Number(raw.intervalMinutes);
  const intervalMinutes = VALID_INTERVALS.has(parsedInterval)
    ? parsedInterval
    : DEFAULT_SETTINGS.intervalMinutes;

  return { enabled, salawatEnabled, soundEnabled, intervalMinutes };
}

/**
 * Read current settings from chrome.storage.local.
 */
async function getSettings() {
  const stored = await chrome.storage.local.get(DEFAULT_SETTINGS);
  return normalizeSettings(stored);
}

/**
 * Check whether the offscreen audio document is already open.
 * @returns {Promise<boolean>}
 */
async function hasOffscreenDocument() {
  const offscreenUrl = chrome.runtime.getURL(OFFSCREEN_DOCUMENT_PATH);
  if (typeof chrome.runtime.getContexts === 'function') {
    const contexts = await chrome.runtime.getContexts({
      contextTypes: ['OFFSCREEN_DOCUMENT'],
      documentUrls: [offscreenUrl],
    });
    return contexts.length > 0;
  }
  return false;
}

/**
 * Ensure the single MV3 offscreen document exists for autoplay-safe audio playback.
 */
async function ensureOffscreenDocument() {
  if (await hasOffscreenDocument()) {
    return;
  }

  try {
    await chrome.offscreen.createDocument({
      url: OFFSCREEN_DOCUMENT_PATH,
      reasons: ['AUDIO_PLAYBACK'],
      justification: 'Play the dedicated Salawat upon Prophet Muhammad ﷺ voice reminder audio.',
    });
  } catch (error) {
    // Guard against concurrent createDocument calls.
    if (!String(error?.message || '').includes('single offscreen document')) {
      throw error;
    }
  }
}

/**
 * Play the bundled Salawat MP3 audio via the offscreen document.
 * @returns {Promise<boolean>}
 */
async function playSalawatAudio() {
  try {
    await ensureOffscreenDocument();
    const response = await chrome.runtime.sendMessage({
      target: 'offscreen',
      type: 'OFFSCREEN_PLAY_SALAWAT',
      src: chrome.runtime.getURL(SALAWAT_AUDIO_PATH),
      volume: 0.9,
    });
    return Boolean(response?.ok);
  } catch (error) {
    console.warn('[Wamda] Unable to play Salawat audio:', error);
    return false;
  }
}

/**
 * Stop Salawat audio if currently playing.
 */
async function stopSalawatAudio() {
  try {
    if (!(await hasOffscreenDocument())) return;
    await chrome.runtime.sendMessage({
      target: 'offscreen',
      type: 'OFFSCREEN_STOP_SALAWAT',
    });
  } catch {
    // Offscreen document may already be closed.
  }
}

/**
 * Synchronize the periodic chrome.alarms schedule with current Salawat settings.
 * @param {{ salawatEnabled: boolean, intervalMinutes: number }} settings
 */
async function syncAlarm(settings) {
  await chrome.alarms.clear(ALARM_NAME);

  if (!settings.salawatEnabled) {
    return;
  }

  await chrome.alarms.create(ALARM_NAME, {
    delayInMinutes: settings.intervalMinutes,
    periodInMinutes: settings.intervalMinutes,
  });
}

/**
 * Inject content.js programmatically into a tab if it is a regular webpage.
 * @param {number} tabId
 * @returns {Promise<boolean>}
 */
async function ensureContentScript(tabId) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ['content.js'],
    });
    return true;
  } catch {
    // Restricted pages (chrome://, edge://, Chrome Web Store, etc.) cannot be scripted.
    return false;
  }
}

/**
 * Send a message to a tab, injecting content.js on demand if the tab was already open
 * prior to extension installation or reload.
 * @param {number} tabId
 * @param {Record<string, unknown>} message
 * @returns {Promise<unknown | null>}
 */
async function sendToTab(tabId, message) {
  try {
    return await chrome.tabs.sendMessage(tabId, message);
  } catch {
    const injected = await ensureContentScript(tabId);
    if (!injected) return null;
    try {
      return await chrome.tabs.sendMessage(tabId, message);
    } catch {
      return null;
    }
  }
}

/**
 * Inject the floating island into all currently open tabs across all windows.
 */
async function injectIntoAllOpenTabs() {
  let tabs = [];
  try {
    tabs = await chrome.tabs.query({});
  } catch {
    return;
  }

  await Promise.allSettled(
    tabs.map(async (tab) => {
      if (typeof tab.id !== 'number') return;
      await ensureContentScript(tab.id);
    })
  );
}

/**
 * Broadcast updated settings to all open tabs.
 * @param {{ enabled: boolean, salawatEnabled: boolean, soundEnabled: boolean, intervalMinutes: number }} settings
 */
async function broadcastSettings(settings) {
  let tabs = [];
  try {
    tabs = await chrome.tabs.query({});
  } catch (error) {
    console.warn('[Wamda] Unable to query tabs for broadcast:', error);
    return;
  }

  const message = {
    type: 'WAMDA_SETTINGS_UPDATED',
    settings,
  };

  await Promise.allSettled(
    tabs.map(async (tab) => {
      if (typeof tab.id !== 'number') return;
      await sendToTab(tab.id, message);
    })
  );
}

/**
 * Trigger the dedicated Salawat reminder (visual island + optional voice audio) on the active tab.
 * @param {{ isTest?: boolean }} [options]
 * @returns {Promise<{ ok: boolean, audioPlayed: boolean, reason?: string }>}
 */
async function triggerSalawatReminder({ isTest = false } = {}) {
  const settings = await getSettings();
  const shouldPlayAudio = Boolean(settings.soundEnabled);
  let audioPlayed = false;

  if (shouldPlayAudio) {
    audioPlayed = await playSalawatAudio();
  }

  try {
    let candidateTabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });

    if (!candidateTabs.length) {
      candidateTabs = await chrome.tabs.query({ active: true });
    }

    if (!candidateTabs.length) {
      return { ok: false, audioPlayed, reason: 'NO_ACTIVE_TAB' };
    }

    for (const tab of candidateTabs) {
      if (typeof tab.id !== 'number') continue;
      const response = await sendToTab(tab.id, {
        type: 'WAMDA_TRIGGER_REMINDER',
        isTest,
        forceOverlay: isTest || settings.salawatEnabled,
        withAudio: audioPlayed,
      });
      if (response && response.ok !== false) {
        return { ok: true, audioPlayed };
      }
    }

    return { ok: false, audioPlayed, reason: 'TAB_UNREACHABLE' };
  } catch (error) {
    console.warn('[Wamda] Failed to trigger Salawat reminder:', error);
    return { ok: false, audioPlayed, reason: 'UNEXPECTED_ERROR' };
  }
}

/**
 * Initialize default storage, alarm schedule, and inject into already-open tabs.
 */
async function initializeExtension() {
  try {
    const existing = await chrome.storage.local.get(null);
    const settings = normalizeSettings(existing);
    const needsWrite =
      existing.enabled !== settings.enabled ||
      existing.salawatEnabled !== settings.salawatEnabled ||
      existing.soundEnabled !== settings.soundEnabled ||
      existing.intervalMinutes !== settings.intervalMinutes;

    if (needsWrite) {
      await chrome.storage.local.set(settings);
    } else {
      await syncAlarm(settings);
    }

    await injectIntoAllOpenTabs();
  } catch (error) {
    console.error('[Wamda] Initialization failed:', error);
  }
}

// Register all MV3 event listeners synchronously at the top level.

chrome.runtime.onInstalled.addListener(() => {
  void initializeExtension();
});

chrome.runtime.onStartup.addListener(async () => {
  try {
    const settings = await getSettings();
    await syncAlarm(settings);
    await injectIntoAllOpenTabs();
  } catch (error) {
    console.error('[Wamda] Startup alarm sync failed:', error);
  }
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== ALARM_NAME) return;

  try {
    const settings = await getSettings();
    if (!settings.salawatEnabled) return;

    await triggerSalawatReminder({ isTest: false });
  } catch (error) {
    console.error('[Wamda] Alarm handler error:', error);
  }
});

chrome.storage.onChanged.addListener(async (changes, areaName) => {
  if (areaName !== 'local') return;
  const relevantKeys = ['enabled', 'salawatEnabled', 'soundEnabled', 'intervalMinutes'];
  if (!relevantKeys.some((key) => key in changes)) return;

  try {
    const settings = await getSettings();
    await syncAlarm(settings);
    await broadcastSettings(settings);
  } catch (error) {
    console.error('[Wamda] Storage change sync failed:', error);
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message.type !== 'string' || message.target === 'offscreen') {
    return undefined;
  }

  if (message.type === 'WAMDA_GET_SETTINGS') {
    (async () => {
      try {
        const settings = await getSettings();
        sendResponse({ ok: true, settings });
      } catch (error) {
        sendResponse({ ok: false, error: error.message });
      }
    })();
    return true;
  }

  if (message.type === 'WAMDA_UPDATE_SETTINGS') {
    (async () => {
      try {
        const current = await getSettings();
        const next = normalizeSettings({
          ...current,
          ...(message.settings || {}),
        });
        const changed =
          current.enabled !== next.enabled ||
          current.salawatEnabled !== next.salawatEnabled ||
          current.soundEnabled !== next.soundEnabled ||
          current.intervalMinutes !== next.intervalMinutes;

        if (changed) {
          await chrome.storage.local.set(next);
        }
        sendResponse({ ok: true, settings: next });
      } catch (error) {
        sendResponse({ ok: false, error: error.message });
      }
    })();
    return true;
  }

  if (message.type === 'WAMDA_TEST_REMINDER') {
    (async () => {
      const result = await triggerSalawatReminder({ isTest: true });
      sendResponse(result);
    })();
    return true;
  }

  if (message.type === 'WAMDA_STOP_SALAWAT_AUDIO') {
    (async () => {
      await stopSalawatAudio();
      sendResponse({ ok: true });
    })();
    return true;
  }

  return undefined;
});
