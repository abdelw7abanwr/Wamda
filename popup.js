'use strict';

const DEFAULT_SETTINGS = Object.freeze({
  enabled: true,
  salawatEnabled: true,
  soundEnabled: true,
  intervalMinutes: 15,
});

const VALID_INTERVALS = new Set([5, 10, 15, 30, 60]);

// Detect browser UI language automatically (Arabic RTL vs English LTR).
const UI_LANG = (
  (typeof chrome !== 'undefined' && chrome.i18n && typeof chrome.i18n.getUILanguage === 'function'
    ? chrome.i18n.getUILanguage()
    : navigator.language) || 'ar'
).toLowerCase();
const IS_ARABIC = UI_LANG.startsWith('ar');

const STRINGS = IS_ARABIC
  ? Object.freeze({
      lang: 'ar',
      dir: 'rtl',
      cardAria: 'إعدادات ومضة',
      brandPrimary: 'ومضة',
      brandSecondary: 'Wamda',
      subtitle: 'جزيرة الذكر العائمة • 500 ذكر',
      islandLabel: 'تفعيل الجزيرة العائمة',
      salawatHeading: 'تذكير الصلاة على النبي ﷺ',
      soundLabel: 'صوت الصلاة على النبي ﷺ',
      intervalHeading: 'تكرار التذكير',
      intervalHint: 'بالدقائق — يظهر التذكير أعلى الصفحة مع الصوت',
      testButton: 'تجربة الومضة الآن',
      statusDeliveredWithAudio: 'تم عرض تذكير الصلاة على النبي ﷺ مع الصوت',
      statusDeliveredSilent: 'تم عرض تذكير الصلاة على النبي ﷺ في الصفحة الحالية',
      statusAudioOnly: 'تم تشغيل الصوت — افتح موقعًا أو حدّث الصفحة لمعاينة الجزيرة',
      statusTabUnreachable: 'افتح موقعًا إلكترونيًا أو حدّث الصفحة لمعاينة الومضة',
      statusError: 'حدث خطأ غير متوقع، حاول مجددًا',
    })
  : Object.freeze({
      lang: 'en',
      dir: 'ltr',
      cardAria: 'Wamda Settings',
      brandPrimary: 'Wamda',
      brandSecondary: 'ومضة',
      subtitle: 'Floating Dhikr Island • 500 Adhkar',
      islandLabel: 'Enable Floating Island',
      salawatHeading: 'Salawat Reminder ﷺ',
      soundLabel: 'Salawat Voice Audio',
      intervalHeading: 'Reminder Interval',
      intervalHint: 'Minutes — expands softly at top with voice audio',
      testButton: 'Preview Salawat Reminder',
      statusDeliveredWithAudio: 'Salawat reminder shown with voice audio',
      statusDeliveredSilent: 'Salawat reminder shown on the active tab',
      statusAudioOnly: 'Voice played — open or refresh a website to preview the island',
      statusTabUnreachable: 'Open or refresh a webpage to preview the floating island',
      statusError: 'Something went wrong. Please try again.',
    });

const popupCard = document.getElementById('popup-card');
const brandTitle = document.getElementById('brand-title');
const subtitleEl = document.getElementById('subtitle');
const labelIsland = document.getElementById('label-island');
const salawatHeading = document.getElementById('salawat-heading');
const labelSound = document.getElementById('label-sound');
const intervalHeading = document.getElementById('interval-heading');
const intervalHint = document.getElementById('interval-hint');
const testBtnLabel = document.getElementById('test-btn-label');

const toggleEnabled = document.getElementById('toggle-enabled');
const toggleSalawat = document.getElementById('toggle-salawat');
const toggleSound = document.getElementById('toggle-sound');
const salawatDetails = document.getElementById('salawat-details');
const intervalReadout = document.getElementById('interval-readout');
const intervalSelector = document.getElementById('interval-selector');
const segmentButtons = Array.from(intervalSelector.querySelectorAll('.segment-btn'));
const testReminderBtn = document.getElementById('test-reminder-btn');
const statusMessageEl = document.getElementById('status-message');

let statusTimerId = null;

/**
 * Apply browser-detected locale & direction across the popup DOM.
 */
function applyLocalization() {
  document.documentElement.lang = STRINGS.lang;
  document.documentElement.dir = STRINGS.dir;
  popupCard.setAttribute('aria-label', STRINGS.cardAria);

  brandTitle.textContent = '';
  const primarySpan = document.createElement('span');
  primarySpan.textContent = STRINGS.brandPrimary;
  const sepSpan = document.createElement('span');
  sepSpan.className = 'brand-sep';
  sepSpan.setAttribute('aria-hidden', 'true');
  sepSpan.textContent = '—';
  const secondarySpan = document.createElement('span');
  secondarySpan.className = 'brand-latin';
  secondarySpan.dir = IS_ARABIC ? 'ltr' : 'rtl';
  secondarySpan.textContent = STRINGS.brandSecondary;
  brandTitle.append(primarySpan, sepSpan, secondarySpan);

  subtitleEl.textContent = STRINGS.subtitle;
  labelIsland.textContent = STRINGS.islandLabel;
  salawatHeading.textContent = STRINGS.salawatHeading;
  labelSound.textContent = STRINGS.soundLabel;
  intervalHeading.textContent = STRINGS.intervalHeading;
  intervalHint.textContent = STRINGS.intervalHint;
  testBtnLabel.textContent = STRINGS.testButton;
}

/**
 * Format interval label according to browser language.
 * @param {number} minutes
 * @returns {string}
 */
function formatIntervalLabel(minutes) {
  if (IS_ARABIC) {
    if (minutes === 60) return 'كل ساعة';
    if (minutes <= 10) return `كل ${minutes} دقائق`;
    return `كل ${minutes} دقيقة`;
  }
  if (minutes === 60) return 'Every 1 hour';
  return `Every ${minutes} min`;
}

/**
 * Show a temporary inline status feedback message.
 * @param {string} message
 * @param {'success' | 'warning'} [tone]
 */
function showStatus(message, tone = 'success') {
  clearTimeout(statusTimerId);
  statusMessageEl.textContent = message;
  statusMessageEl.className = `status-message is-visible is-${tone}`;

  statusTimerId = setTimeout(() => {
    statusMessageEl.classList.remove('is-visible');
  }, 3600);
}

/**
 * Render settings into all popup controls.
 * @param {{ enabled: boolean, salawatEnabled: boolean, soundEnabled: boolean, intervalMinutes: number }} settings
 */
function renderSettings(settings) {
  const enabled = Boolean(settings.enabled);
  const salawatEnabled = Boolean(settings.salawatEnabled);
  const soundEnabled = Boolean(settings.soundEnabled);
  const intervalMinutes = VALID_INTERVALS.has(Number(settings.intervalMinutes))
    ? Number(settings.intervalMinutes)
    : DEFAULT_SETTINGS.intervalMinutes;

  toggleEnabled.checked = enabled;
  toggleEnabled.setAttribute('aria-checked', String(enabled));

  toggleSalawat.checked = salawatEnabled;
  toggleSalawat.setAttribute('aria-checked', String(salawatEnabled));
  salawatDetails.classList.toggle('is-muted', !salawatEnabled);

  toggleSound.checked = soundEnabled;
  toggleSound.setAttribute('aria-checked', String(soundEnabled));

  intervalReadout.textContent = formatIntervalLabel(intervalMinutes);

  for (const button of segmentButtons) {
    const value = Number(button.dataset.interval);
    const isActive = value === intervalMinutes;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-checked', String(isActive));
  }
}

/**
 * Persist settings via the background service worker (falling back to direct storage).
 * @param {Partial<{ enabled: boolean, salawatEnabled: boolean, soundEnabled: boolean, intervalMinutes: number }>} patch
 */
async function updateSettings(patch) {
  try {
    const response = await chrome.runtime.sendMessage({
      type: 'WAMDA_UPDATE_SETTINGS',
      settings: patch,
    });

    if (response?.ok && response.settings) {
      renderSettings(response.settings);
      return;
    }
  } catch (error) {
    console.warn('[Wamda] Service worker update fallback:', error);
  }

  const current = await chrome.storage.local.get(DEFAULT_SETTINGS);
  const next = { ...current, ...patch };
  await chrome.storage.local.set(next);
  renderSettings(next);
}

async function loadSettings() {
  try {
    const stored = await chrome.storage.local.get(DEFAULT_SETTINGS);
    renderSettings(stored);
  } catch (error) {
    console.error('[Wamda] Failed to load settings:', error);
    renderSettings(DEFAULT_SETTINGS);
  }
}

// Event Listeners (external script, strict MV3 CSP)
toggleEnabled.addEventListener('change', async () => {
  const enabled = toggleEnabled.checked;
  toggleEnabled.setAttribute('aria-checked', String(enabled));
  await updateSettings({ enabled });
});

toggleSalawat.addEventListener('change', async () => {
  const salawatEnabled = toggleSalawat.checked;
  toggleSalawat.setAttribute('aria-checked', String(salawatEnabled));
  salawatDetails.classList.toggle('is-muted', !salawatEnabled);
  await updateSettings({ salawatEnabled });
});

toggleSound.addEventListener('change', async () => {
  const soundEnabled = toggleSound.checked;
  toggleSound.setAttribute('aria-checked', String(soundEnabled));
  await updateSettings({ soundEnabled });
});

intervalSelector.addEventListener('click', async (event) => {
  const target = event.target.closest('.segment-btn');
  if (!target) return;

  const intervalMinutes = Number(target.dataset.interval);
  if (!VALID_INTERVALS.has(intervalMinutes)) return;

  await updateSettings({ intervalMinutes });
});

testReminderBtn.addEventListener('click', async () => {
  testReminderBtn.disabled = true;

  try {
    const response = await chrome.runtime.sendMessage({
      type: 'WAMDA_TEST_REMINDER',
    });

    if (response?.ok) {
      showStatus(
        response.audioPlayed
          ? STRINGS.statusDeliveredWithAudio
          : STRINGS.statusDeliveredSilent,
        'success'
      );
    } else if (response?.audioPlayed) {
      showStatus(STRINGS.statusAudioOnly, 'success');
    } else if (response?.reason === 'TAB_UNREACHABLE') {
      showStatus(STRINGS.statusTabUnreachable, 'warning');
    } else {
      showStatus(STRINGS.statusError, 'warning');
    }
  } catch (error) {
    console.error('[Wamda] Test reminder failed:', error);
    showStatus(STRINGS.statusError, 'warning');
  } finally {
    testReminderBtn.disabled = false;
  }
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== 'local') return;
  const relevant = ['enabled', 'salawatEnabled', 'soundEnabled', 'intervalMinutes'];
  if (relevant.some((key) => key in changes)) {
    void loadSettings();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  applyLocalization();
  void loadSettings();
});
