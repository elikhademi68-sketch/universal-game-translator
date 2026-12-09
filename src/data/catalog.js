/**
 * Static reference data for Universal Game Translator.
 *
 * Everything in this file is LOCAL reference data. No translation backend, no game
 * integration and no community service is connected. Values that would come from a
 * service are marked as reference/demo data wherever they are rendered.
 */

export const PLATFORMS = [
  { id: 'pc', label: 'PC' },
  { id: 'playstation', label: 'PlayStation' },
  { id: 'xbox', label: 'Xbox' },
  { id: 'switch', label: 'Nintendo Switch' },
  { id: 'android', label: 'Android' },
  { id: 'ios', label: 'iOS' },
  { id: 'other', label: 'Other' }
];

/**
 * Languages selectable in the UI.
 *
 * `direction` is the writing direction of the language itself and is used for
 * per-text `dir`/`lang` attributes, not for the application layout. The
 * application layout follows the application language (Settings → General).
 */
export const LANGUAGES = [
  { code: 'en', label: 'English', direction: 'ltr' },
  { code: 'fa', label: 'Persian', direction: 'rtl' },
  { code: 'ar', label: 'Arabic', direction: 'rtl' },
  { code: 'tr', label: 'Turkish', direction: 'ltr' },
  { code: 'ja', label: 'Japanese', direction: 'ltr' },
  { code: 'ko', label: 'Korean', direction: 'ltr' },
  { code: 'zh', label: 'Chinese (Simplified)', direction: 'ltr' },
  { code: 'es', label: 'Spanish', direction: 'ltr' },
  { code: 'fr', label: 'French', direction: 'ltr' },
  { code: 'de', label: 'German', direction: 'ltr' },
  { code: 'ru', label: 'Russian', direction: 'ltr' },
  { code: 'pt', label: 'Portuguese', direction: 'ltr' },
  { code: 'it', label: 'Italian', direction: 'ltr' }
];

/** Target languages with local demo translation fixtures available. */
export const DEMO_FIXTURE_TARGETS = ['fa'];

export function languageLabel(code) {
  if (code === 'auto') return 'Auto-detect';
  const found = LANGUAGES.find((language) => language.code === code);
  return found ? found.label : code;
}

/** Writing direction of a language, for `dir` on individual text blocks. */
export function languageDirection(code) {
  if (!code) return 'ltr';
  const found = LANGUAGES.find((language) => language.code === code);
  return found && found.direction === 'rtl' ? 'rtl' : 'ltr';
}

export function platformLabel(id) {
  const found = PLATFORMS.find((platform) => platform.id === id);
  return found ? found.label : 'Other';
}

export const TRANSLATION_MODES = [
  {
    id: 'subtitles',
    label: 'Subtitles only',
    description: 'Original audio plays, translated subtitles are displayed.'
  },
  {
    id: 'dubbing',
    label: 'AI dubbing only',
    description: 'Original voice is lowered and a generated voice reads the translation.'
  },
  {
    id: 'subtitles_dubbing',
    label: 'Subtitles + AI dubbing',
    description: 'Translated subtitles and generated voice together.'
  },
  {
    id: 'text',
    label: 'Text translation only',
    description: 'Dialogue is displayed as text; audio is left untouched.'
  }
];

export function modeLabel(id) {
  const found = TRANSLATION_MODES.find((mode) => mode.id === id);
  return found ? found.label : id;
}

export const VOICES = [
  { id: 'voice-narrator-f', label: 'Narrator (female)' },
  { id: 'voice-narrator-m', label: 'Narrator (male)' },
  { id: 'voice-young-f', label: 'Young character (female)' },
  { id: 'voice-young-m', label: 'Young character (male)' },
  { id: 'voice-deep-m', label: 'Deep / villain (male)' },
  { id: 'voice-soft-f', label: 'Soft / companion (female)' }
];

export function voiceLabel(id) {
  const found = VOICES.find((voice) => voice.id === id);
  return found ? found.label : id;
}

export const EMOTIONS = ['Neutral', 'Warm', 'Tense', 'Angry', 'Sad', 'Whisper'];

export const SUBTITLE_POSITIONS = [
  { id: 'top', label: 'Top of screen' },
  { id: 'middle', label: 'Middle of screen' },
  { id: 'bottom', label: 'Bottom of screen' }
];

export const FONT_SIZES = [
  { id: 'small', label: 'Small' },
  { id: 'medium', label: 'Medium' },
  { id: 'large', label: 'Large' }
];

export const SPOILER_LEVELS = [
  { id: 'none', label: 'No protection', description: 'All available context is shown.' },
  { id: 'mild', label: 'Mild', description: 'Late-game story reveals are hidden.' },
  { id: 'strict', label: 'Strict', description: 'Anything not already seen in this session is hidden.' }
];

/**
 * Game catalog.
 *
 * To add a game, add ONE entry to this array: `id` (unique), `title`, `platforms`
 * (ids from PLATFORMS), optional `version` and `profile`. Nothing else in the UI
 * needs to change — selection, search, duplicate prevention, platform options and
 * session labels all read from this catalog.
 */
export const SUPPORTED_GAMES = [
  {
    id: 'witcher3',
    title: 'The Witcher 3: Wild Hunt',
    platforms: ['pc', 'playstation', 'xbox', 'switch'],
    version: '4.04',
    profile: 'Reference profile',
    note: 'No game integration available.'
  },
  {
    id: 'cyberpunk2077',
    title: 'Cyberpunk 2077',
    platforms: ['pc', 'playstation', 'xbox'],
    version: '2.2',
    profile: 'Reference profile',
    note: 'No game integration available.'
  },
  {
    id: 'rdr2',
    title: 'Red Dead Redemption 2',
    platforms: ['pc', 'playstation', 'xbox'],
    version: '1.32',
    profile: 'Reference profile',
    note: 'No game integration available.'
  },
  {
    id: 'eldenring',
    title: 'Elden Ring',
    platforms: ['pc', 'playstation', 'xbox'],
    version: '1.16',
    profile: 'Reference profile',
    note: 'No game integration available.'
  },
  {
    id: 'baldursgate3',
    title: "Baldur's Gate 3",
    platforms: ['pc', 'playstation', 'xbox'],
    version: 'Patch 7',
    profile: 'Reference profile',
    note: 'No game integration available.'
  },
  {
    id: 'gowragnarok',
    title: 'God of War Ragnarök',
    platforms: ['pc', 'playstation'],
    version: '1.0.6',
    profile: 'Reference profile',
    note: 'No game integration available.'
  },
  {
    id: 'genshin',
    title: 'Genshin Impact',
    platforms: ['pc', 'playstation', 'android', 'ios'],
    version: '5.3',
    profile: 'Reference profile',
    note: 'No game integration available.'
  },
  {
    id: 'acvalhalla',
    title: "Assassin's Creed Valhalla",
    platforms: ['pc', 'playstation', 'xbox'],
    version: '1.7.0',
    profile: 'Reference profile',
    note: 'No game integration available.'
  },
  {
    id: 'tlou2',
    title: 'The Last of Us Part II',
    platforms: ['pc', 'playstation'],
    version: '1.1',
    profile: 'Reference profile',
    note: 'No game integration available.'
  },
  {
    id: 'horizonfw',
    title: 'Horizon Forbidden West',
    platforms: ['pc', 'playstation'],
    version: '1.3',
    profile: 'Reference profile',
    note: 'No game integration available.'
  }
];

/**
 * Normalized key used for duplicate prevention, independent of case and spacing.
 */
export function gameTitleKey(title) {
  return String(title || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export function findGameById(id) {
  return SUPPORTED_GAMES.find((game) => game.id === id) || null;
}

export function findGameByTitle(title) {
  const key = gameTitleKey(title);
  return SUPPORTED_GAMES.find((game) => gameTitleKey(game.title) === key) || null;
}

/**
 * Shape a manually entered game exactly like a catalog entry, so the rest of the
 * UI never has to know whether a game came from the catalog or was typed in.
 */
export function normalizeGame(entry) {
  const platforms =
    Array.isArray(entry.platforms) && entry.platforms.length
      ? [...entry.platforms]
      : entry.platform
        ? [entry.platform]
        : ['other'];
  return {
    id: entry.id,
    title: String(entry.title || '').trim(),
    platforms,
    platform: entry.platform || platforms[0],
    version: String(entry.version || '').trim(),
    profile: entry.profile || 'Manual entry — reference notes only',
    custom: entry.custom !== false
  };
}

/**
 * Catalog sanity check: unique ids, unique titles and at least one platform.
 * Call it from the console when adding games (`gameCatalogIssues()`).
 */
export function gameCatalogIssues() {
  const issues = [];
  const ids = new Set();
  const titles = new Set();
  for (const game of SUPPORTED_GAMES) {
    if (!game.id) issues.push(`${game.title}: missing id`);
    else if (ids.has(game.id)) issues.push(`${game.id}: duplicate id`);
    ids.add(game.id);

    const key = gameTitleKey(game.title);
    if (!key) issues.push(`${game.id}: missing title`);
    if (titles.has(key)) issues.push(`${game.title}: duplicate title`);
    titles.add(key);

    if (!Array.isArray(game.platforms) || !game.platforms.length) {
      issues.push(`${game.title}: no platform`);
    }
  }
  return issues;
}

/**
 * Demo dialogue used by the in-app demo engine while translation runs.
 * Translations exist only for Persian; other targets intentionally have none so
 * the UI shows an honest "not available in demo mode" state.
 */
export const DEMO_SCRIPT = [
  {
    speaker: 'Narrator',
    text: 'The bridge collapsed ten years ago. Nobody has crossed it since.',
    translations: { fa: 'پل ده سال پیش فرو ریخت. از آن زمان هیچ‌کس از آن عبور نکرده است.' }
  },
  {
    speaker: 'Mira',
    text: 'You are late. The convoy left at dawn.',
    translations: { fa: 'دیر رسیدی. کاروان سپیده‌دم رفت.' }
  },
  {
    speaker: 'Kael',
    text: "Then I'll find them on the old road.",
    translations: { fa: 'پس آن‌ها را در جادهٔ قدیمی پیدا می‌کنم.' }
  },
  {
    speaker: 'Mira',
    text: 'Take the eastern gate. The guards there still answer to me.',
    translations: { fa: 'از دروازهٔ شرقی برو. نگهبانان آنجا هنوز به من گوش می‌دهند.' }
  },
  {
    speaker: 'Kael',
    text: 'If Vetra is behind this, the road is a trap.',
    translations: { fa: 'اگر وترا پشت این ماجراست، جاده یک تله است.' }
  },
  {
    speaker: 'Mira',
    text: 'It always was. Walk it anyway.',
    translations: { fa: 'همیشه بوده. به هر حال برو.' }
  },
  {
    speaker: 'Narrator',
    text: 'New objective: reach the Eastern Gate before the second bell.',
    translations: { fa: 'هدف جدید: پیش از زنگ دوم به دروازهٔ شرقی برس.' }
  },
  {
    speaker: 'Kael',
    text: 'And if the gate is closed?',
    translations: { fa: 'و اگر دروازه بسته باشد؟' }
  },
  {
    speaker: 'Mira',
    text: 'Then you make it open. That is what you do.',
    translations: { fa: 'پس آن را باز می‌کنی. کار تو همین است.' }
  },
  {
    // Mixed direction and numbers on purpose: an LTR product name, Latin-style
    // digits in both scripts, and a Persian sentence with punctuation around them.
    speaker: 'Mira',
    text: 'Vetra takes 45% less fire damage in phase 2.',
    translations: { fa: '«Vetra» در فاز ۲، ۴۵٪ آسیب آتش کمتری می‌گیرد.' }
  }
];

export const COMPANION_PERSONALITIES = [
  { id: 'coach', label: 'Coach', description: 'Direct, instruction-first guidance.' },
  { id: 'friend', label: 'Friend', description: 'Relaxed conversation about the game.' },
  { id: 'story-guide', label: 'Story guide', description: 'Explains narrative context and characters.' },
  { id: 'tactical-analyst', label: 'Tactical analyst', description: 'Fights, loadouts and mechanics.' }
];

export const COMPANION_STYLES = [
  { id: 'short', label: 'Short answers' },
  { id: 'detailed', label: 'Detailed answers' },
  { id: 'bullets', label: 'Bullet points' }
];

export const COOP_ROLES = ['DPS', 'Support', 'Tank', 'Healer', 'Scout'];

export const DEFAULT_SETTINGS = {
  general: {
    appLanguage: 'en',
    defaultTargetLanguage: 'fa',
    startupBehavior: 'home',
    defaultPlatform: 'pc'
  },
  audio: {
    inputDevice: 'system-audio',
    outputDevice: 'speakers',
    microphone: 'default-microphone',
    speaker: 'default-speaker',
    captureMode: 'loopback',
    voicePreferences: 'voice-narrator-f'
  },
  subtitles: {
    defaultLanguage: 'fa',
    fontSize: 'medium',
    position: 'bottom',
    showOriginal: true,
    showTranslation: true
  },
  overlay: {
    enabled: false,
    position: 'bottom-right',
    visibility: 'while-translating',
    hotkey: 'Alt+T',
    alwaysOnTop: true
  },
  shortcuts: {
    startStop: 'Alt+S',
    pauseResume: 'Alt+P',
    toggleOverlay: 'Alt+T',
    openCompanion: 'Alt+C',
    screenshot: 'Alt+G',
    openStudio: 'Alt+L'
  },
  performance: {
    quality: 'balanced',
    lowLatency: false,
    resourceUsage: 'medium',
    backgroundProcessing: false
  },
  privacy: {
    audioCaptureAllowed: false,
    screenshotsAllowed: false,
    keepHistory: true,
    memoryRetention: '30-days'
  }
};

export const DEFAULT_CONFIG = {
  sourceLanguage: 'auto',
  targetLanguage: 'fa',
  autoDetectSource: true,
  mode: 'subtitles_dubbing',
  subtitlesEnabled: true,
  dubbingEnabled: true,
  originalVolume: 55,
  translatedVolume: 80,
  voiceId: 'voice-narrator-f',
  voiceEmotion: 'Neutral',
  speechSpeed: 1,
  voicePitch: 0,
  subtitlePrefs: {
    fontSize: 'medium',
    position: 'bottom',
    showOriginal: true,
    showTranslation: true
  }
};

export const SEED_DICTIONARY = [
  {
    id: 'seed-1',
    term: 'Conjunction of the Spheres',
    note: 'Local demo entry: the event that brought otherworldly creatures into this world.'
  },
  {
    id: 'seed-2',
    term: 'Vetra',
    note: 'Local demo entry: character name kept untranslated on purpose.'
  }
];


/**
 * Device roles that can receive translated subtitles through a local relay.
 * A relay server must run on a computer on the same network; this web build
 * cannot host one.
 */
export const DISPLAY_ROLES = [
  { id: 'tv', label: 'TV' },
  { id: 'monitor', label: 'Monitor' },
  { id: 'phone', label: 'Phone' },
  { id: 'tablet', label: 'Tablet' }
];

export function displayRoleLabel(id) {
  const found = DISPLAY_ROLES.find((role) => role.id === id);
  return found ? found.label : 'Display';
}

export const RELAY_DEFAULTS = {
  enabled: false,
  address: 'http://192.168.1.10:8787',
  channel: 'local-server',
  mirrorTv: true,
  mirrorPhone: true
};

/**
 * Game account links.
 *
 * None of these can be linked from a browser app today, and none of them would
 * deliver live dialogue audio even if they were linked: they expose profile or
 * library data at most.
 */
export const ACCOUNT_LINKS = [
  {
    id: 'steam',
    label: 'Steam',
    status: 'Unsupported',
    reason:
      'Steam Web API needs a server-held API key and a Steam ID. It returns profile and library data, not game dialogue or audio.'
  },
  {
    id: 'playstation',
    label: 'PlayStation Network',
    status: 'Unsupported',
    reason:
      'Sony offers no public API to third-party apps, so a PSN link cannot be built or verified here.'
  },
  {
    id: 'xbox',
    label: 'Xbox / Microsoft',
    status: 'Unsupported',
    reason:
      'Xbox services need a Microsoft developer account and approval. Linking gives profile data, not the console audio stream.'
  }
];
